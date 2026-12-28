import { access, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  drivesPage,
  fieldPage,
  homePage,
  mpiPage,
  notFoundPage,
  redirectPage,
  resourcesPage,
  searchPage,
  subjectPage,
  videosPage,
} from '../src/templates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

// Legacy paths from the original static site, kept as redirects.
const LEGACY_REDIRECTS = {
  'files.html': 'resources.html',
  'yt.html': 'videos.html',
  'old drives.html': 'drives.html',
};

async function readJson(relPath) {
  const full = path.join(SRC, 'data', relPath);
  try {
    return JSON.parse(await readFile(full, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to read data file src/data/${relPath}: ${error.message}`);
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidBaseUrl(value) {
  if (typeof value !== 'string' || !value.endsWith('/')) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.search && !parsed.hash;
  } catch {
    return false;
  }
}

export const getBaseUrl = (site) => {
  const raw = process.env.SITE_URL || site.url;
  if (!isValidBaseUrl(raw)) {
    throw new Error('SITE_URL (or site.json "url") must be an absolute http(s) URL ending with "/"');
  }
  return raw;
};

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);

export function validate(site, data) {
  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    throw new Error('src/data/site.json must contain a JSON object');
  }
  const required = ['name', 'url', 'tagline', 'description', 'contactEmail', 'thanks', 'footerNote', 'repoUrl', 'home'];
  for (const key of required) {
    if (!site[key]) throw new Error(`src/data/site.json is missing "${key}"`);
  }
  if (!/^https?:\/\//.test(site.repoUrl)) {
    throw new Error('src/data/site.json "repoUrl" must start with http:// or https://');
  }
  if (!isValidBaseUrl(site.url)) {
    throw new Error('src/data/site.json "url" must be an absolute http(s) URL ending with "/"');
  }
  if (!site.home || typeof site.home !== 'object' || Array.isArray(site.home)) {
    throw new Error('src/data/site.json "home" must be an object');
  }
  for (const key of ['eyebrow', 'title', 'lead']) {
    if (typeof site.home[key] !== 'string' || !site.home[key].trim()) {
      throw new Error(`src/data/site.json is missing "home.${key}"`);
    }
  }
  if (!Array.isArray(site.home.features) || site.home.features.length === 0) {
    throw new Error('src/data/site.json must have a non-empty "home.features" array');
  }
  for (const feature of site.home.features) {
    if (!feature || typeof feature !== 'object') {
      throw new Error('Every home feature in site.json must be an object');
    }
    for (const key of ['title', 'text', 'href', 'cta']) {
      if (!feature[key]) throw new Error(`A home feature in site.json is missing "${key}"`);
    }
  }
  if (!Array.isArray(data.categories) || !Array.isArray(data.subjects)) {
    throw new Error('src/data/subjects.json must contain "categories" and "subjects" arrays');
  }
  const categoryIds = new Set();
  for (const category of data.categories) {
    if (!SLUG.test(category.id)) throw new Error(`Invalid category id in subjects.json: ${category.id}`);
    if (categoryIds.has(category.id)) throw new Error(`Duplicate category id in subjects.json: ${category.id}`);
    if (!category.title) throw new Error(`Category ${category.id} has no title`);
    categoryIds.add(category.id);
  }
  const checkItems = (items, label) => {
    if (!Array.isArray(items)) throw new Error(`${label} must be an array of links`);
    for (const item of items) {
      if (
        !item ||
        typeof item.title !== 'string' ||
        !item.title.trim() ||
        typeof item.url !== 'string' ||
        !/^https?:\/\//.test(item.url)
      ) {
        throw new Error(`Invalid link in ${label}: ${JSON.stringify(item)}`);
      }
    }
  };
  const slugs = new Set();
  for (const subject of data.subjects) {
    if (!SLUG.test(subject.slug)) throw new Error(`Invalid subject slug in subjects.json: ${subject.slug}`);
    if (slugs.has(subject.slug)) throw new Error(`Duplicate subject slug: ${subject.slug}`);
    slugs.add(subject.slug);
    if (!subject.title) throw new Error(`Subject ${subject.slug} has no title`);
    if (!categoryIds.has(subject.category)) {
      throw new Error(`Subject ${subject.slug} has unknown category ${subject.category}`);
    }
    if (!Array.isArray(subject.links) || subject.links.length === 0) {
      throw new Error(`Subject ${subject.slug} has no links`);
    }
    checkItems(subject.links, `subject ${subject.slug}`);
  }
  if (!data.links || typeof data.links !== 'object' || !data.links.title) {
    throw new Error('src/data/links.json is missing "title"');
  }
  checkItems(data.links.items, 'src/data/links.json "items"');
  if (!data.videos || !Array.isArray(data.videos.items)) {
    throw new Error('src/data/videos.json must contain an "items" array');
  }
  checkItems(data.videos.items, 'src/data/videos.json "items"');
  for (const video of data.videos.items) {
    if (typeof video.subject !== 'string' || !video.subject.trim() || typeof video.thumb !== 'string' || !video.thumb.trim()) {
      throw new Error(`Video in videos.json is missing "subject" or "thumb": ${JSON.stringify(video)}`);
    }
  }
  if (!data.drives || typeof data.drives !== 'object' || !Array.isArray(data.drives.groups)) {
    throw new Error('src/data/drives.json must contain a "groups" array');
  }
  if (!data.drives.archive || typeof data.drives.archive !== 'object') {
    throw new Error('src/data/drives.json is missing "archive"');
  }
  if (!Array.isArray(data.drives.archive.groups)) {
    throw new Error('src/data/drives.json is missing "archive.groups"');
  }
  if (typeof data.drives.archive.title !== 'string' || !data.drives.archive.title.trim()) {
    throw new Error('src/data/drives.json is missing "archive.title"');
  }
  if (typeof data.drives.archive.note !== 'string' || !data.drives.archive.note.trim()) {
    throw new Error('src/data/drives.json is missing "archive.note"');
  }
  const groups = [...data.drives.groups, ...data.drives.archive.groups];
  if (groups.length === 0) throw new Error('src/data/drives.json must contain drive groups');
  for (const group of groups) {
    if (!group || typeof group.id !== 'string' || !group.id.trim() || typeof group.title !== 'string' || !group.title.trim()) {
      throw new Error('Every drive group in drives.json needs an "id" and "title"');
    }
    checkItems(group.items, `drives.json group ${group.id}`);
  }
}

export function buildSearchIndex({ categories, subjects, links, videos, drives, fields = [] }) {
  const categoryTitle = new Map(categories.map((category) => [category.id, category.title]));
  const entries = [];
  for (const field of fields) {
    const url = field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`;
    entries.push({ type: 'Workspace', title: `${field.name} Workspace`, meta: field.group === 'preparatory' ? 'First year' : 'Engineering cycle', url, external: false });
    if (field.id !== 'mpi') {
      for (const [index, subject] of (field.subjects || []).entries()) {
        entries.push({ type: 'Subject', title: subject.title, meta: `${field.name} · Year ${subject.year}`, url: `${url}#subject-${index}`, external: false });
        for (const link of subject.links || []) {
          entries.push({ type: 'Resource', title: link.title, meta: `${field.name} · ${subject.title}`, url: link.url, external: true });
        }
      }
    }
  }
  for (const subject of subjects) {
    const category = categoryTitle.get(subject.category);
    entries.push({
      type: 'Subject',
      title: subject.title,
      meta: `${category} · ${subject.links.length} ${subject.links.length === 1 ? 'resource' : 'resources'}`,
      url: `subjects/${subject.slug}.html`,
      external: false,
    });
    for (const link of subject.links) {
      entries.push({ type: 'Resource', title: link.title, meta: `${subject.title} · ${category}`, url: link.url, external: true });
    }
  }
  for (const link of links.items) {
    entries.push({ type: 'Resource', title: link.title, meta: 'Useful website', url: link.url, external: true });
  }
  for (const video of videos) {
    entries.push({ type: 'Video', title: video.title, meta: `YouTube video · ${video.subject}`, url: video.url, external: true });
  }
  for (const group of [...drives.groups, ...drives.archive.groups]) {
    for (const item of group.items) {
      entries.push({ type: 'Drive', title: item.title, meta: `Shared drives · ${group.title}`, url: item.url, external: true });
    }
  }
  return entries;
}

async function writePage(relPath, html) {
  const full = path.join(DIST, relPath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, html, 'utf8');
}

async function listHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? listHtmlFiles(full) : Promise.resolve(entry.name.endsWith('.html') ? [full] : []);
    })
  );
  return files.flat();
}

async function verifyInternalLinks(baseUrl) {
  const htmlFiles = await listHtmlFiles(DIST);
  const errors = [];
  const attrPattern = /(?:href|src|action)="([^"]*)"/g;
  const pages = new Map();
  const basePath = new URL(baseUrl).pathname;

  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
    pages.set(file, { html, ids });
  }

  for (const [file, { html }] of pages) {
    for (const match of html.matchAll(attrPattern)) {
      const raw = match[1];
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(raw)) continue;
      if (!raw || raw === '#') continue;

      const hashAt = raw.indexOf('#');
      const fragment = hashAt === -1 ? '' : raw.slice(hashAt + 1);
      const pathPart = (hashAt === -1 ? raw : raw.slice(0, hashAt)).split('?')[0];
      let resolved;
      try {
        if (raw.startsWith('/')) {
          if (!pathPart.startsWith(basePath)) {
            errors.push(`${path.relative(DIST, file)}: ${raw} is outside the site base path`);
            continue;
          }
          const rel = decodeURIComponent(pathPart.slice(basePath.length) || 'index.html');
          resolved = path.resolve(DIST, rel);
        } else {
          const decoded = decodeURIComponent(pathPart);
          resolved = pathPart ? path.resolve(path.dirname(file), decoded) : file;
        }
      } catch {
        errors.push(`${path.relative(DIST, file)}: invalid URL encoding in "${raw}"`);
        continue;
      }

      if (resolved !== DIST && !resolved.startsWith(DIST + path.sep)) {
        errors.push(`${path.relative(DIST, file)}: ${raw} points outside dist`);
        continue;
      }
      try {
        await access(resolved);
      } catch {
        errors.push(`${path.relative(DIST, file)}: broken link "${raw}"`);
        continue;
      }
      if (fragment && resolved.endsWith('.html')) {
        const target = pages.get(resolved);
        let decodedFragment;
        try {
          decodedFragment = decodeURIComponent(fragment);
        } catch {
          errors.push(`${path.relative(DIST, file)}: invalid URL encoding in "${raw}"`);
          continue;
        }
        if (target && !target.ids.has(fragment) && !target.ids.has(decodedFragment)) {
          errors.push(`${path.relative(DIST, file)}: missing anchor "#${fragment}" in "${raw}"`);
        }
      }
    }
  }

  if (errors.length) {
    throw new Error(`Internal link check failed:\n  ${errors.join('\n  ')}`);
  }
}

async function verifySeo(baseUrl, site, subjects, fields) {
  const errors = [];
  const sitemapPath = path.join(DIST, 'sitemap.xml');
  const robotsPath = path.join(DIST, 'robots.txt');
  let sitemap = '';
  let robots = '';
  try {
    sitemap = await readFile(sitemapPath, 'utf8');
    robots = await readFile(robotsPath, 'utf8');
  } catch (error) {
    throw new Error(`SEO check failed: ${error.message}`);
  }

  const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expectedPaths = ['index.html', 'mpi.html', ...fields.filter((f) => f.id !== 'mpi').map((f) => `fields/${f.id}.html`), 'resources.html', 'videos.html', 'drives.html', ...subjects.map((s) => `subjects/${s.slug}.html`)];
  const expectedLocs = expectedPaths.map((p) => (p === 'index.html' ? new URL('', baseUrl).href : new URL(p, baseUrl).href));
  const locSet = new Set(sitemapLocs);
  for (const loc of expectedLocs) {
    if (!locSet.has(loc)) errors.push(`sitemap.xml is missing ${loc}`);
  }
  for (const loc of sitemapLocs) {
    if (!expectedLocs.includes(loc)) errors.push(`sitemap.xml contains unexpected URL ${loc}`);
  }
  if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) errors.push('sitemap.xml is missing its XML declaration');
  const sitemapUrl = new URL('sitemap.xml', baseUrl).href;
  if (!robots.includes(`Sitemap: ${sitemapUrl}`)) errors.push('robots.txt does not reference the sitemap');
  const searchPath = `${new URL(baseUrl).pathname}search.html`;
  if (!robots.includes(`Disallow: ${searchPath}`)) errors.push('robots.txt does not disallow search.html');
  if (!robots.includes('Allow: /')) errors.push('robots.txt is missing Allow: /');

  const htmlFiles = await listHtmlFiles(DIST);
  const titles = new Map();
  const descriptions = new Map();
  let indexable = 0;
  for (const file of htmlFiles) {
    const rel = path.relative(DIST, file).split(path.sep).join('/');
    const html = await readFile(file, 'utf8');
    const pick = (re) => (html.match(re) || [])[1] || '';
    const title = pick(/<title>([^<]*)<\/title>/);
    const description = pick(/<meta name="description" content="([^"]*)">/);
    const canonical = pick(/<link rel="canonical" href="([^"]+)">/);
    const robotsMeta = pick(/<meta name="robots" content="([^"]+)">/);
    const lang = pick(/<html lang="([^"]+)">/);
    const charset = pick(/<meta charset="([^"]+)">/);
    const viewport = /<meta name="viewport" content="[^"]+">/.test(html);
    const isRedirect = /http-equiv="refresh"/.test(html);

    if (!lang) errors.push(`${rel}: missing html lang`);
    if (charset !== 'utf-8') errors.push(`${rel}: missing UTF-8 charset`);
    if (!viewport) errors.push(`${rel}: missing viewport meta`);
    if (!canonical) errors.push(`${rel}: missing canonical`);
    else if (!canonical.startsWith(baseUrl)) errors.push(`${rel}: canonical "${canonical}" is not under ${baseUrl}`);
    if (isRedirect) {
      if (!title) errors.push(`${rel}: missing title`);
      if (!/noindex/.test(robotsMeta)) errors.push(`${rel}: redirect page must be noindex`);
    } else {
      if (!title || title.length > 70) errors.push(`${rel}: title is missing or longer than 70 characters`);
      if (!description || description.length < 50 || description.length > 170) {
        errors.push(`${rel}: meta description is missing or outside 50-170 characters (${description.length})`);
      }
      if (!robotsMeta) errors.push(`${rel}: missing meta robots`);
      for (const tag of ['og:title', 'og:description', 'og:url', 'og:image']) {
        if (!html.includes(`property="${tag}"`)) errors.push(`${rel}: missing ${tag}`);
      }
      if (!html.includes('name="twitter:card"')) errors.push(`${rel}: missing twitter:card`);
      if (html.includes('type="application/ld+json"')) {
        for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
          try {
            JSON.parse(match[1]);
          } catch {
            errors.push(`${rel}: invalid JSON-LD`);
          }
        }
      }
      if (!/noindex/.test(robotsMeta)) {
        indexable += 1;
        const h1Count = (html.match(/<h1[\s>]/g) || []).length;
        if (h1Count !== 1) errors.push(`${rel}: expected exactly one h1, found ${h1Count}`);
        const expectedCanonical = rel === 'index.html' ? new URL('', baseUrl).href : new URL(rel, baseUrl).href;
        if (canonical !== expectedCanonical) errors.push(`${rel}: canonical is ${canonical}, expected ${expectedCanonical}`);
        if (!locSet.has(canonical)) errors.push(`${rel}: indexable page is not in sitemap.xml`);
        if (titles.has(title)) errors.push(`${rel}: duplicate title with ${titles.get(title)}`);
        titles.set(title, rel);
        if (descriptions.has(description)) errors.push(`${rel}: duplicate description with ${descriptions.get(description)}`);
        descriptions.set(description, rel);
      }
    }
  }
  if (indexable !== expectedPaths.length) {
    errors.push(`Expected ${expectedPaths.length} indexable pages, found ${indexable}`);
  }
  if (!/noindex/.test(await readFile(path.join(DIST, '404.html'), 'utf8'))) errors.push('404.html must be noindex');
  if (!/noindex/.test(await readFile(path.join(DIST, 'search.html'), 'utf8'))) errors.push('search.html must be noindex');

  if (errors.length) {
    throw new Error(`SEO check failed:\n  ${errors.join('\n  ')}`);
  }
}

async function build() {
  const [siteData, subjectsData, links, videosData, drives, fields] = await Promise.all([
    readJson('site.json'),
    readJson('subjects.json'),
    readJson('links.json'),
    readJson('videos.json'),
    readJson('drives.json'),
    readJson('fields.json'),
  ]);
  if (!Array.isArray(fields) || !fields.some((f) => f.id === 'mpi')) throw new Error('fields.json must contain MPI and the other workspaces');
  const fieldIds = new Set();
  for (const field of fields) {
    if (!field || !SLUG.test(field.id) || fieldIds.has(field.id) || !field.name || !field.description ||
        !['preparatory', 'engineering'].includes(field.group) || typeof field.available !== 'boolean') {
      throw new Error(`Invalid field in fields.json: ${JSON.stringify(field)}`);
    }
    fieldIds.add(field.id);
    if (field.subjects !== undefined && !Array.isArray(field.subjects)) throw new Error(`Invalid subjects for ${field.id}`);
    for (const subject of field.subjects || []) {
      const validYear = field.group === 'preparatory' ? subject?.year === 1 : [2, 3, 4, 5].includes(subject?.year);
      if (!subject || typeof subject.title !== 'string' || !subject.title.trim() || !validYear ||
          (subject.links !== undefined && (!Array.isArray(subject.links) || subject.links.some((link) =>
            !link || typeof link.title !== 'string' || !link.title.trim() || typeof link.url !== 'string' || !/^https?:\/\//.test(link.url))))) {
        throw new Error(`Invalid subject in ${field.id}: ${JSON.stringify(subject)}`);
      }
    }
  }
  const videos = videosData.items;
  validate(siteData, { ...subjectsData, links, videos: videosData, drives });
  const baseUrl = getBaseUrl(siteData);
  const site = { ...siteData, url: baseUrl };
  const { categories, subjects } = subjectsData;

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  await cp(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await mkdir(path.join(DIST, 'assets', 'css'), { recursive: true });
  await cp(path.join(SRC, 'styles', 'main.css'), path.join(DIST, 'assets', 'css', 'main.css'));
  await mkdir(path.join(DIST, 'assets', 'js'), { recursive: true });
  await cp(path.join(SRC, 'scripts', 'site.js'), path.join(DIST, 'assets', 'js', 'site.js'));
  await cp(path.join(SRC, 'scripts', 'search.js'), path.join(DIST, 'assets', 'js', 'search.js'));
  await cp(path.join(SRC, 'scripts', 'search-core.js'), path.join(DIST, 'assets', 'js', 'search-core.js'));
  const searchIndex = buildSearchIndex({ categories, subjects, links, videos, drives, fields });
  await writeFile(path.join(DIST, 'assets', 'search-index.json'), JSON.stringify(searchIndex));
  await writeFile(path.join(DIST, '.nojekyll'), '');

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const subjectLinks = subjects.reduce((sum, subject) => sum + subject.links.length, 0);
  const driveCount =
    drives.groups.reduce((sum, group) => sum + group.items.length, 0) +
    drives.archive.groups.reduce((sum, group) => sum + group.items.length, 0);

  await writePage(
    'index.html',
    homePage({ site, fields })
  );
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
  }
  await writePage('resources.html', resourcesPage({ site, categories, subjects, links }));
  await writePage('videos.html', videosPage({ site, videos }));
  await writePage('drives.html', drivesPage({ site, drives }));
  await writePage('search.html', searchPage({ site }));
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
  const homeUrl = new URL('', baseUrl).href;
  const sitemapLocs = [
    homeUrl,
    new URL('mpi.html', baseUrl).href,
    ...fields.filter((field) => field.id !== 'mpi').map((field) => new URL(`fields/${field.id}.html`, baseUrl).href),
    new URL('resources.html', baseUrl).href,
    new URL('videos.html', baseUrl).href,
    new URL('drives.html', baseUrl).href,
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

  await verifyInternalLinks(baseUrl);
  await verifySeo(baseUrl, site, subjects, fields);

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
