import { esc, newIssueUrl, NEW_TAB } from './components.mjs';
import { ICON_SPRITE, icon } from './icons.mjs';

const NAV = [
  { key: 'home', label: 'Home', href: 'index.html' },
  { key: 'workspaces', label: 'Workspaces', href: 'index.html#workspaces' },
  { key: 'timer', label: 'Study timer', href: 'timer.html' },
  { key: 'average', label: 'Calculator', href: 'average.html' },
];

const MPI_NAV = [
  { key: 'mpi', label: 'MPI workspace', href: 'mpi.html' },
  { key: 'resources', label: 'Resources', href: 'resources.html' },
  { key: 'videos', label: 'Videos', href: 'videos.html' },
  { key: 'drives', label: 'Drives', href: 'drives.html' },
];

const FOOTER_NAV = [
  { label: 'Home', href: 'index.html' },
  { label: 'Workspaces', href: 'index.html#workspaces' },
  { label: 'Study timer', href: 'timer.html' },
  { label: 'Calculator', href: 'average.html' },
  { label: 'MPI resources', href: 'resources.html' },
  { label: 'Videos', href: 'videos.html' },
  { label: 'Shared drives', href: 'drives.html' },
];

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
    const current = item.key === active ? ' aria-current="page"' : '';
    return `<li><a href="${root}${item.href}"${current}>${item.label}</a></li>`;
  }).join('');

  const footerNav = FOOTER_NAV.map((item) => `<li><a href="${root}${item.href}">${item.label}</a></li>`).join('');

  const pageTitle = title ? `${title} · ${site.name}` : `${site.name} — Student resource hub`;
  const canonical = path === 'index.html' ? new URL('', baseUrl).href : new URL(path, baseUrl).href;
  const ogImage = new URL('assets/img/og-image.png', baseUrl).href;
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const mpiSection = /^(mpi|resources|videos|drives)\.html$|^subjects\//.test(path);
  const mpiNav = mpiSection
    ? `<nav class="workspace-nav" aria-label="MPI workspace"><div class="container"><ul>${MPI_NAV.map(
        (item) => `<li><a href="${root}${item.href}"${active === item.key ? ' aria-current="page"' : ''}>${item.label}</a></li>`
      ).join('')}</ul></div></nav>`
    : '';
  const jsonLdTags = jsonLd
    .map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const headerSearch = showHeaderSearch
    ? `<a class="search-toggle" href="${root}search.html" aria-label="Search" aria-controls="site-search-panel" aria-expanded="false" data-search-toggle>${icon('search')}</a>
    <form class="site-search" id="site-search-panel" action="${root}search.html" method="get" role="search" data-search-panel data-search-root="${root}" hidden>
      <div class="site-search-bar">
        <label class="visually-hidden" for="site-search">Search subjects, resources, videos and drives</label>
        <span class="search-field">
          ${icon('search')}
          <input id="site-search" type="search" name="q" placeholder="Search the library…" autocomplete="off" data-site-search-input>
        </span>
        <button type="submit">${icon('search')}<span>Search</span></button>
      </div>
      <div class="site-search-results" data-site-search-results hidden>
        <p class="site-search-status" role="status" aria-live="polite" data-site-search-status></p>
        <ul class="site-search-list" data-site-search-list></ul>
        <a class="site-search-more" href="${root}search.html" data-site-search-more hidden></a>
      </div>
    </form>`
    : '';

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
<meta property="og:image:alt" content="${esc(site.name)} — INSAT student resource hub">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="icon" href="${root}assets/img/favicon.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="${root}assets/img/apple-touch-icon.png">
<script src="${root}assets/js/theme.js"></script>
<link rel="stylesheet" href="${root}assets/css/main.css">
${jsonLdTags}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${ICON_SPRITE}
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${root}index.html">
      <img src="${root}assets/img/insat-logo.jpg" alt="" width="46" height="46">
      <span class="brand-text">
        <span class="brand-name">${esc(site.name)}</span>
        <span class="brand-tag">${esc(site.tagline)}</span>
      </span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>${nav}</ul>
    </nav>
    <div class="header-tools">
      <button class="theme-toggle" type="button" hidden data-theme-toggle aria-label="Switch to dark theme" title="Switch to dark theme">
        <span class="theme-icon theme-icon-sun">${icon('sun')}</span>
        <span class="theme-icon theme-icon-moon">${icon('moon')}</span>
      </button>
      ${headerSearch}
    </div>
  </div>
</header>
${mpiNav}
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <img src="${root}assets/img/insat-logo.jpg" alt="" width="48" height="48" loading="lazy">
      <div>
        <strong>${esc(site.name)}</strong>
        <p>${esc(site.description)}</p>
      </div>
    </div>
    <nav aria-label="Footer">
      <h2>Explore</h2>
      <ul>
        ${footerNav}
        <li><a href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub repository${NEW_TAB}</a></li>
      </ul>
    </nav>
    <div>
      <h2>Contact</h2>
      <ul>
        <li><a href="${esc(newIssueUrl(site.repoUrl, 'contact.yml', 'Contact / issue'))}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>Open a GitHub issue</span>${NEW_TAB}</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>${esc(site.thanks)}</p>
    <p>${esc(site.footerNote)}</p>
  </div>
</footer>
<script type="module" src="${root}assets/js/site.js"></script>
${scripts}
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
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${new URL('search.html', baseUrl).href}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function collectionLd(site, baseUrl, path, name, description) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: new URL(path, baseUrl).href,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: site.name, url: siteUrl(baseUrl) },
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
