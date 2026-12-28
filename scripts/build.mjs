import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  drivesPage,
  fieldPage,
  fieldYearPage,
  fieldYears,
  fieldYearPath,
  fieldSections,
  fieldSectionPath,
  fieldSectionPage,
  homePage,
  averagePage,
  mpiPage,
  notFoundPage,
  redirectPage,
  resourcesPage,
  searchPage,
  subjectPage,
  timerPage,
  videosPage,
} from '../src/templates/index.mjs';
import { readJson, validate, validateFields } from './lib/data.mjs';
import { buildSearchIndex } from './lib/search-index.mjs';
import { getBaseUrl } from './lib/url.mjs';
import { listHtmlFiles, verifyInternalLinks, verifySeo } from './lib/verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

// Legacy paths from the original static site, kept as redirects.
const LEGACY_REDIRECTS = {
  'files.html': 'resources.html',
  'yt.html': 'videos.html',
  'old drives.html': 'drives.html',
};

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);

async function writePage(relPath, html) {
  const full = path.join(DIST, relPath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, html, 'utf8');
}

async function copyAssets() {
  await cp(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await mkdir(path.join(DIST, 'assets', 'css'), { recursive: true });
  await cp(path.join(SRC, 'styles', 'main.css'), path.join(DIST, 'assets', 'css', 'main.css'));
  await mkdir(path.join(DIST, 'assets', 'js'), { recursive: true });
  for (const name of ['site.js', 'theme.js', 'search.js', 'search-core.js', 'timer.js', 'timer-core.js', 'average.js', 'average-core.js', 'favorites.js', 'favorites-core.js']) {
    await cp(path.join(SRC, 'scripts', name), path.join(DIST, 'assets', 'js', name));
  }
}

async function build() {
  const [siteData, subjectsData, links, videosData, drives, fields] = await Promise.all([
    readJson(SRC, 'site.json'),
    readJson(SRC, 'subjects.json'),
    readJson(SRC, 'links.json'),
    readJson(SRC, 'videos.json'),
    readJson(SRC, 'drives.json'),
    readJson(SRC, 'fields.json'),
  ]);
  validateFields(fields);
  const videos = videosData.items;
  validate(siteData, { ...subjectsData, links, videos: videosData, drives });
  const baseUrl = getBaseUrl(siteData);
  const site = { ...siteData, url: baseUrl };
  const { categories, subjects } = subjectsData;

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  await copyAssets();
  const searchIndex = buildSearchIndex({ categories, subjects, links, videos, drives, fields });
  await writeFile(path.join(DIST, 'assets', 'search-index.json'), JSON.stringify(searchIndex));
  await writeFile(path.join(DIST, '.nojekyll'), '');

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const subjectLinks = subjects.reduce((sum, subject) => sum + subject.links.length, 0);
  const driveCount =
    drives.groups.reduce((sum, group) => sum + group.items.length, 0) +
    drives.archive.groups.reduce((sum, group) => sum + group.items.length, 0);

  await writePage('index.html', homePage({ site, fields }));
  await writePage(
    'mpi.html',
    mpiPage({
      site,
      categories,
      subjects,
      videos,
      stats: { subjects: subjects.length, links: subjectLinks + links.items.length, drives: driveCount },
    })
  );
  for (const field of fields.filter((f) => f.id !== 'mpi')) {
    await writePage(`fields/${field.id}.html`, fieldPage({ site, field }));
    for (const year of fieldYears(field)) {
      await writePage(fieldYearPath(field, year), fieldYearPage({ site, field, year }));
      for (const section of fieldSections) {
        await writePage(fieldSectionPath(field, year, section), fieldSectionPage({ site, field, year, section }));
      }
    }
  }
  await writePage('resources.html', resourcesPage({ site, categories, subjects, links }));
  await writePage('videos.html', videosPage({ site, videos }));
  await writePage('drives.html', drivesPage({ site, drives }));
  await writePage('search.html', searchPage({ site }));
  await writePage('timer.html', timerPage({ site }));
  await writePage('average.html', averagePage({ site, fields, mpiSubjects: subjects }));
  await writePage('404.html', notFoundPage({ site }));

  for (const subject of subjects) {
    await writePage(
      `subjects/${subject.slug}.html`,
      subjectPage({
        site,
        subject,
        category: categoryById.get(subject.category),
        related: subjects.filter((s) => s.category === subject.category && s.slug !== subject.slug),
      })
    );
  }

  for (const [legacyPath, target] of Object.entries(LEGACY_REDIRECTS)) {
    await writePage(legacyPath, redirectPage(target, baseUrl));
  }
  // Every legacy subject lived at /<slug>.html; the one exception used a space.
  for (const subject of subjects) {
    await writePage(`${subject.slug}.html`, redirectPage(`subjects/${subject.slug}.html`, baseUrl));
  }
  await writePage('math s1.html', redirectPage('subjects/math-s1.html', baseUrl));

  const baseRoot = new URL(baseUrl);
  const sitemapLocs = [
    new URL('', baseUrl).href,
    new URL('mpi.html', baseUrl).href,
    ...fields.filter((field) => field.id !== 'mpi').map((field) => new URL(`fields/${field.id}.html`, baseUrl).href),
    ...fields.filter((field) => field.id !== 'mpi').flatMap((field) => fieldYears(field).map((year) => new URL(fieldYearPath(field, year), baseUrl).href)),
    ...fields.filter((field) => field.id !== 'mpi').flatMap((field) =>
      fieldYears(field).flatMap((year) => fieldSections.map((section) => new URL(fieldSectionPath(field, year, section), baseUrl).href))
    ),
    new URL('resources.html', baseUrl).href,
    new URL('videos.html', baseUrl).href,
    new URL('drives.html', baseUrl).href,
    new URL('timer.html', baseUrl).href,
    new URL('average.html', baseUrl).href,
    ...subjects.map((subject) => new URL(`subjects/${subject.slug}.html`, baseUrl).href),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapLocs.map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`).join('\n')}
</urlset>
`;
  await writePage('sitemap.xml', sitemap);
  const robots = `User-agent: *
Allow: /
Disallow: ${baseRoot.pathname}search.html

Sitemap: ${new URL('sitemap.xml', baseUrl).href}
`;
  await writePage('robots.txt', robots);

  await verifyInternalLinks(DIST, baseUrl);
  await verifySeo(DIST, baseUrl, site, subjects, fields);

  const html = await listHtmlFiles(DIST);
  console.log(
    `Built ${html.length} HTML files (${subjects.length} subjects, ${videos.length} videos, ${driveCount} drives, ${searchIndex.length} search entries) into dist/ (base URL: ${baseUrl})`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  build().catch((error) => {
    console.error(`\nBuild failed: ${error.message}\n`);
    process.exit(1);
  });
}
