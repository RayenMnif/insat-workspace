import { access, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  drivesPage,
  homePage,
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

export function validate(site, data) {
  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    throw new Error('src/data/site.json must contain a JSON object');
  }
  const required = ['name', 'tagline', 'description', 'contactEmail', 'thanks', 'footerNote', 'repoUrl', 'home'];
  for (const key of required) {
    if (!site[key]) throw new Error(`src/data/site.json is missing "${key}"`);
  }
  if (!/^https?:\/\//.test(site.repoUrl)) {
    throw new Error('src/data/site.json "repoUrl" must start with http:// or https://');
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
  for (const subject of data.subjects) checkItems(subject.links, `subject ${subject.slug}`);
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

export function buildSearchIndex({ categories, subjects, links, videos, drives }) {
  const categoryTitle = new Map(categories.map((category) => [category.id, category.title]));
  const entries = [];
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

async function verifyInternalLinks() {
  const htmlFiles = await listHtmlFiles(DIST);
  const errors = [];
  const attrPattern = /(?:href|src|action)="([^"]*)"/g;
  const pages = new Map();

  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
    pages.set(file, ids);
  }

  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(attrPattern)) {
      const raw = match[1];
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(raw)) continue;
      if (!raw || raw === '#') continue;

      const hashAt = raw.indexOf('#');
      const fragment = hashAt === -1 ? '' : raw.slice(hashAt + 1);
      const pathPart = (hashAt === -1 ? raw : raw.slice(0, hashAt)).split('?')[0];
      let decoded;
      try {
        decoded = decodeURIComponent(pathPart);
      } catch {
        errors.push(`${path.relative(DIST, file)}: invalid URL encoding in "${raw}"`);
        continue;
      }
      const resolved = pathPart ? path.resolve(path.dirname(file), decoded) : file;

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
        const ids = pages.get(resolved);
        let decodedFragment;
        try {
          decodedFragment = decodeURIComponent(fragment);
        } catch {
          errors.push(`${path.relative(DIST, file)}: invalid URL encoding in "${raw}"`);
          continue;
        }
        if (ids && !ids.has(fragment) && !ids.has(decodedFragment)) {
          errors.push(`${path.relative(DIST, file)}: missing anchor "#${fragment}" in "${raw}"`);
        }
      }
    }
  }

  if (errors.length) {
    throw new Error(`Internal link check failed:\n  ${errors.join('\n  ')}`);
  }
}

async function build() {
  const [site, subjectsData, links, videosData, drives] = await Promise.all([
    readJson('site.json'),
    readJson('subjects.json'),
    readJson('links.json'),
    readJson('videos.json'),
    readJson('drives.json'),
  ]);
  const videos = videosData.items;
  validate(site, { ...subjectsData, links, videos: videosData, drives });

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  await cp(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });
  await mkdir(path.join(DIST, 'assets', 'css'), { recursive: true });
  await cp(path.join(SRC, 'styles', 'main.css'), path.join(DIST, 'assets', 'css', 'main.css'));
  await mkdir(path.join(DIST, 'assets', 'js'), { recursive: true });
  await cp(path.join(SRC, 'scripts', 'site.js'), path.join(DIST, 'assets', 'js', 'site.js'));
  await cp(path.join(SRC, 'scripts', 'search.js'), path.join(DIST, 'assets', 'js', 'search.js'));
  await cp(path.join(SRC, 'scripts', 'search-core.js'), path.join(DIST, 'assets', 'js', 'search-core.js'));
  const searchIndex = buildSearchIndex({ categories: subjectsData.categories, subjects: subjectsData.subjects, links, videos, drives });
  await writeFile(path.join(DIST, 'assets', 'search-index.json'), JSON.stringify(searchIndex));
  await writeFile(path.join(DIST, '.nojekyll'), '');

  const categories = subjectsData.categories;
  const subjects = subjectsData.subjects;
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const subjectLinks = subjects.reduce((sum, subject) => sum + subject.links.length, 0);
  const driveCount =
    drives.groups.reduce((sum, group) => sum + group.items.length, 0) +
    drives.archive.groups.reduce((sum, group) => sum + group.items.length, 0);

  await writePage(
    'index.html',
    homePage({
      site,
      categories,
      subjects,
      videos,
      stats: { subjects: subjects.length, links: subjectLinks + links.items.length, drives: driveCount },
    })
  );
  await writePage('resources.html', resourcesPage({ site, categories, subjects, links }));
  await writePage('videos.html', videosPage({ site, videos }));
  await writePage('drives.html', drivesPage({ site, drives }));
  await writePage('search.html', searchPage({ site }));

  for (const subject of subjects) {
    await writePage(
      `subjects/${subject.slug}.html`,
      subjectPage({ site, subject, category: categoryById.get(subject.category) })
    );
  }

  for (const [legacyPath, target] of Object.entries(LEGACY_REDIRECTS)) {
    await writePage(legacyPath, redirectPage(target));
  }
  // Every legacy subject lived at /<slug>.html; the one exception used a space.
  for (const subject of subjects) {
    await writePage(`${subject.slug}.html`, redirectPage(`subjects/${subject.slug}.html`));
  }
  await writePage('math s1.html', redirectPage('subjects/math-s1.html'));

  await verifyInternalLinks();

  const html = await listHtmlFiles(DIST);
  console.log(
    `Built ${html.length} HTML files (${subjects.length} subjects, ${videos.length} videos, ${driveCount} drives, ${searchIndex.length} search entries) into dist/`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  build().catch((error) => {
    console.error(`\nBuild failed: ${error.message}\n`);
    process.exit(1);
  });
}
