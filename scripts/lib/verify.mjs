import { fieldYears, fieldYearPath, fieldSections, fieldSectionPath } from '../../src/templates/index.mjs';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);

export async function listHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? listHtmlFiles(full) : Promise.resolve(entry.name.endsWith('.html') ? [full] : []);
    })
  );
  return files.flat();
}

export async function verifyInternalLinks(dist, baseUrl) {
  const htmlFiles = await listHtmlFiles(dist);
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
            errors.push(`${path.relative(dist, file)}: ${raw} is outside the site base path`);
            continue;
          }
          const rel = decodeURIComponent(pathPart.slice(basePath.length) || 'index.html');
          resolved = path.resolve(dist, rel);
        } else {
          const decoded = decodeURIComponent(pathPart);
          resolved = pathPart ? path.resolve(path.dirname(file), decoded) : file;
        }
      } catch {
        errors.push(`${path.relative(dist, file)}: invalid URL encoding in "${raw}"`);
        continue;
      }

      if (resolved !== dist && !resolved.startsWith(dist + path.sep)) {
        errors.push(`${path.relative(dist, file)}: ${raw} points outside dist`);
        continue;
      }
      try {
        await access(resolved);
      } catch {
        errors.push(`${path.relative(dist, file)}: broken link "${raw}"`);
        continue;
      }
      if (fragment && resolved.endsWith('.html')) {
        const target = pages.get(resolved);
        let decodedFragment;
        try {
          decodedFragment = decodeURIComponent(fragment);
        } catch {
          errors.push(`${path.relative(dist, file)}: invalid URL encoding in "${raw}"`);
          continue;
        }
        if (target && !target.ids.has(fragment) && !target.ids.has(decodedFragment)) {
          errors.push(`${path.relative(dist, file)}: missing anchor "#${fragment}" in "${raw}"`);
        }
      }
    }
  }

  if (errors.length) {
    throw new Error(`Internal link check failed:\n  ${errors.join('\n  ')}`);
  }
}

export async function verifySeo(dist, baseUrl, site, subjects, fields) {
  const errors = [];
  const sitemapPath = path.join(dist, 'sitemap.xml');
  const robotsPath = path.join(dist, 'robots.txt');
  let sitemap = '';
  let robots = '';
  try {
    sitemap = await readFile(sitemapPath, 'utf8');
    robots = await readFile(robotsPath, 'utf8');
  } catch (error) {
    throw new Error(`SEO check failed: ${error.message}`);
  }

  const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expectedPaths = [
    'index.html',
    'mpi.html',
    ...fields.filter((f) => f.id !== 'mpi').map((f) => `fields/${f.id}.html`),
    ...fields.filter((f) => f.id !== 'mpi').flatMap((f) => fieldYears(f).map((year) => fieldYearPath(f, year))),
    ...fields.filter((f) => f.id !== 'mpi').flatMap((f) =>
      fieldYears(f).flatMap((year) => fieldSections.map((section) => fieldSectionPath(f, year, section)))
    ),
    'resources.html',
    'videos.html',
    'drives.html',
    'timer.html',
    'average.html',
    ...subjects.map((s) => `subjects/${s.slug}.html`),
  ];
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

  const htmlFiles = await listHtmlFiles(dist);
  const titles = new Map();
  const descriptions = new Map();
  let indexable = 0;
  for (const file of htmlFiles) {
    const rel = path.relative(dist, file).split(path.sep).join('/');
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
  if (!/noindex/.test(await readFile(path.join(dist, '404.html'), 'utf8'))) errors.push('404.html must be noindex');
  if (!/noindex/.test(await readFile(path.join(dist, 'search.html'), 'utf8'))) errors.push('search.html must be noindex');

  if (errors.length) {
    throw new Error(`SEO check failed:\n  ${errors.join('\n  ')}`);
  }
}
