import { esc, newIssueUrl, NEW_TAB, siteSearchForm } from './components.mjs';
import { ICON_SPRITE, icon } from './icons.mjs';
import { cleanUrl } from './url.mjs';

const NAV = [
  { key: 'workspaces', label: 'Workspaces', href: 'index.html' },
  { key: 'timer', label: 'Study timer', href: 'timer.html' },
  { key: 'average', label: 'Calculator', href: 'average.html' },
];

// What each page script imports, so the browser fetches it all at once instead of file by file.
export const SCRIPT_IMPORTS = {
  'average.js': ['average-core.js', 'slide.js'],
  'favorites.js': ['favorites-core.js', 'search-core.js', 'search-ui.js'],
  'search.js': ['search-core.js', 'search-ui.js'],
  'timer.js': ['timer-core.js', 'study-character.js', 'search-core.js', 'search-ui.js', 'slide.js'],
};

// Page scripts go in the head and hold the first paint, so saved marks or a running timer never flash their empty state.
export const pageScript = (name, root = '') =>
  `${SCRIPT_IMPORTS[name].map((file) => `<link rel="modulepreload" href="${root}assets/js/${file}">\n`).join('')}<script type="module" blocking="render" src="${root}assets/js/${name}"></script>`;

// Menu pages load in the background so they open at once: straight away from another menu page, and when pointed at from the rest.
// Browsers without support ignore this.
const prerender = (path) => JSON.stringify({ prerender: [{
  where: { selector_matches: '.site-nav a:not([aria-current="page"])' },
  eagerness: NAV.some((item) => item.href === path) ? 'immediate' : 'eager',
}] });

export function layout({
  site,
  baseUrl,
  path,
  title,
  description,
  root = '',
  active = '',
  body,
  scripts = '',
  showHeaderSearch = true,
  noindex = false,
  jsonLd = [],
}) {
  const nav = NAV.map((item) => {
    const current = item.key === active ? ` aria-current="${item.href === path ? 'page' : 'true'}"` : '';
    return `<li><a href="${root}${cleanUrl(item.href)}"${current}>${item.label}</a></li>`;
  }).join('');

  const pageTitle = `${title} · ${site.name}`;
  const canonical = new URL(cleanUrl(path), baseUrl).href;
  const ogImage = new URL('assets/img/og-image.png', baseUrl).href;
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const jsonLdTags = jsonLd
    .map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const headerSearch = showHeaderSearch
    ? `<a class="icon-button" href="${root}search" aria-label="Search" title="Search" aria-controls="site-search-panel" aria-expanded="false" data-search-toggle>${icon('search')}</a>
    ${siteSearchForm(root, { hidden: true })}`
    : '';
  const footerLinks = [
    ['folder', 'Suggest a drive', newIssueUrl(site.repoUrl, 'add-drive.yml')],
    ['flag', 'Report an issue', newIssueUrl(site.repoUrl, 'contact.yml')],
    ['github', 'Source on GitHub', site.repoUrl],
  ]
    .map(([name, label, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${icon(name)}${label}${NEW_TAB}</a></li>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#830709">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="INSAT Workspace: courses, past exams, videos and shared drives">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="icon" href="${root}assets/img/favicon.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
<script src="${root}assets/js/theme.js"></script>
<script src="${root}assets/js/page-transition.js"></script>
<link rel="preload" href="${root}assets/fonts/montserrat-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/main.css">
${scripts}
<script type="speculationrules">${prerender(path)}</script>
${jsonLdTags}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${ICON_SPRITE}
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${root}${cleanUrl('index.html')}">
      <img src="${root}assets/img/insat-logo.jpg" alt="" width="48" height="48" draggable="false">
      <span class="brand-text">
        <span class="brand-name">${esc(site.name)}</span>
        <span class="brand-tag">${esc(site.tagline)}</span>
      </span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>${nav}</ul>
    </nav>
    <div class="header-tools">
      <button class="icon-button theme-toggle" type="button" hidden data-theme-toggle aria-label="Switch to dark theme" title="Switch to dark theme">
        ${icon('sun', 'theme-icon-sun')}
        ${icon('moon', 'theme-icon-moon')}
      </button>
      ${headerSearch}
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-brand">
      <img src="${root}assets/img/insat-logo.jpg" alt="" width="64" height="64" loading="lazy" draggable="false">
      <div>
        <p class="footer-name">${esc(site.name)}</p>
        <p>${esc(site.footerNote)}</p>
      </div>
    </div>
    <ul>${footerLinks}</ul>
  </div>
</footer>
<button class="to-top" type="button" aria-label="Back to top" title="Back to top" data-to-top>${icon('arrow-up')}</button>
<script type="module" src="${root}assets/js/site.js"></script>
</body>
</html>
`;
}

const siteUrl = (baseUrl) => new URL('', baseUrl).href;

export function websiteLd(site, baseUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: siteUrl(baseUrl),
    description: site.description,
    inLanguage: 'en',
    about: {
      '@type': 'CollegeOrUniversity',
      name: 'Institut National des Sciences Appliquées et de Technologie',
      alternateName: ['INSAT', 'المعهد الوطني للعلوم التطبيقية والتكنولوجيا'],
      sameAs: 'https://insat.rnu.tn',
      address: { '@type': 'PostalAddress', addressLocality: 'Tunis', addressCountry: 'TN' },
    },
  };
}

export function collectionLd(site, baseUrl, path, name, description) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: new URL(cleanUrl(path), baseUrl).href,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: site.name, url: siteUrl(baseUrl) },
  };
}

export function subjectLd(site, path, { title, description, name, program, types }) {
  return {
    ...collectionLd(site, site.url, path, title, description),
    mainEntity: {
      '@type': 'LearningResource',
      name: `${name} (${program})`,
      about: name,
      educationalLevel: `${program}, INSAT`,
      ...(types.length && { learningResourceType: types }),
      inLanguage: 'fr',
      isAccessibleForFree: true,
    },
  };
}

export function webAppLd(site, path, name, description) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: new URL(cleanUrl(path), site.url).href,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en',
    isAccessibleForFree: true,
  };
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
