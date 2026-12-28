const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);

const ICON_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" class="icon-sprite" aria-hidden="true">
  <symbol id="icon-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></symbol>
  <symbol id="icon-home" viewBox="0 0 24 24"><path d="M3.5 11 12 3.5 20.5 11"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></symbol>
  <symbol id="icon-book" viewBox="0 0 24 24"><path d="M4 5.5c2.7-.9 5.4-.6 8 1 2.6-1.6 5.3-1.9 8-1V19c-2.7-.9-5.4-.6-8 1-2.6-1.6-5.3-1.9-8-1z"/><path d="M12 6.5V20"/></symbol>
  <symbol id="icon-video" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5 15 12l-5 2.5z" fill="currentColor" stroke="none"/></symbol>
  <symbol id="icon-folder" viewBox="0 0 24 24"><path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></symbol>
  <symbol id="icon-external" viewBox="0 0 24 24"><path d="M8 16 16 8"/><path d="M9 8h7v7"/></symbol>
  <symbol id="icon-arrow-right" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></symbol>
  <symbol id="icon-arrow-left" viewBox="0 0 24 24"><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></symbol>
  <symbol id="icon-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
  <symbol id="icon-file" viewBox="0 0 24 24"><path d="M6 3.5h7l5 5V20H6z"/><path d="M13 3.5V9h5"/><path d="M9 13h6M9 16.5h6"/></symbol>
  <symbol id="icon-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7.5 8 5.5 8-5.5"/></symbol>
  <symbol id="icon-sigma" viewBox="0 0 24 24"><path d="M17 5.5H7.5L13 12l-5.5 6.5H17"/></symbol>
  <symbol id="icon-code" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13.5 5.5-3 13"/></symbol>
  <symbol id="icon-atom" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/></symbol>
  <symbol id="icon-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/></symbol>
  <symbol id="icon-github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></symbol>
  <symbol id="icon-play-fill" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M8.5 6 18 12l-9.5 6z"/></symbol>
</svg>`;

function icon(name, className = '') {
  return `<svg class="icon${className ? ` ${className}` : ''}" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
}

const NAV = [
  { key: 'home', label: 'Home', href: 'index.html', icon: 'home' },
  { key: 'workspaces', label: 'Workspaces', href: 'index.html#workspaces', icon: 'folder' },
];

const MPI_NAV = [
  { key: 'mpi', label: 'MPI workspace', href: 'mpi.html', icon: 'home' },
  { key: 'resources', label: 'Resources', href: 'resources.html', icon: 'book' },
  { key: 'videos', label: 'Videos', href: 'videos.html', icon: 'video' },
  { key: 'drives', label: 'Drives', href: 'drives.html', icon: 'folder' },
];

const EXT = icon('external');
const NEW_TAB = '<span class="visually-hidden"> (opens in new tab)</span>';
const pluralize = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`;

function newIssueUrl(repoUrl, template, title) {
  const url = new URL(`${repoUrl.replace(/\/$/, '')}/issues/new`);
  if (template) url.searchParams.set('template', template);
  if (title) url.searchParams.set('title', title);
  return url.href;
}

export function externalLinkList(items) {
  const rows = items
    .map(
      (item) =>
        `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(item.title)}</span>${EXT}${NEW_TAB}</a></li>`
    )
    .join('\n');
  return `<ul class="link-list">\n${rows}\n</ul>`;
}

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
    return `<li><a href="${root}${item.href}"${current}>${icon(item.icon)}<span>${item.label}</span></a></li>`;
  }).join('');

  const footerNav = NAV.slice(1)
    .map((item) => `<li><a href="${root}${item.href}">${icon(item.icon)}<span>${item.label}</span></a></li>`)
    .join('');

  const pageTitle = title ? `${title} · ${site.name}` : `${site.name} — Student resource hub`;
  const canonical = path === 'index.html' ? new URL('', baseUrl).href : new URL(path, baseUrl).href;
  const ogImage = new URL('assets/img/og-image.png', baseUrl).href;
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const mpiSection = /^(mpi|resources|videos|drives)\.html$|^subjects\//.test(path);
  const mpiNav = mpiSection ? `<nav class="workspace-nav" aria-label="MPI workspace"><div class="container"><ul>${MPI_NAV.map((item) => `<li><a href="${root}${item.href}"${active === item.key ? ' aria-current="page"' : ''}>${icon(item.icon)} ${item.label}</a></li>`).join('')}</ul></div></nav>` : '';
  const jsonLdTags = jsonLd
    .map(
      (data) =>
        `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n');
  const headerSearch = showHeaderSearch
    ? `<a class="search-toggle" href="${root}search.html" aria-label="Search" aria-controls="site-search-panel" aria-expanded="false" data-search-toggle>${icon('search')}</a>
    <form class="site-search" id="site-search-panel" action="${root}search.html" method="get" role="search" data-search-panel hidden>
      <label class="visually-hidden" for="site-search">Search subjects, resources, videos and drives</label>
      <span class="search-field">
        ${icon('search')}
        <input id="site-search" type="search" name="q" placeholder="Search the library…" autocomplete="off">
      </span>
      <button type="submit">${icon('search')}<span>Search</span></button>
    </form>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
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
<link rel="stylesheet" href="${root}assets/css/main.css">
${jsonLdTags}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${ICON_SPRITE}
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${root}index.html">
      <img src="${root}assets/img/insat-logo.jpg" alt="" width="48" height="48">
      <span class="brand-text">
        <span class="brand-name">${esc(site.name)}</span>
        <span class="brand-tag">${esc(site.tagline)}</span>
      </span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>${nav}</ul>
    </nav>
    ${headerSearch}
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
        <li><a href="${root}index.html">${icon('home')}<span>Home</span></a></li>
        ${footerNav}
        <li><a href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>GitHub repository</span>${NEW_TAB}</a></li>
      </ul>
    </nav>
    <div>
      <h2>Contact</h2>
      <ul>
        <li><a href="mailto:${esc(site.contactEmail)}">${icon('mail')}<span>${esc(site.contactEmail)}</span></a></li>
        <li><a href="${esc(newIssueUrl(site.repoUrl, 'contact.yml', 'Contact / issue'))}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>Open a GitHub issue</span>${NEW_TAB}</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>${esc(site.thanks)}</p>
    <p>${esc(site.footerNote)}</p>
  </div>
</footer>
<script src="${root}assets/js/site.js" defer></script>
${scripts}
</body>
</html>
`;
}

const siteUrl = (baseUrl) => new URL('', baseUrl).href;

function websiteLd(site, baseUrl) {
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

function collectionLd(site, baseUrl, path, name, description) {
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

function breadcrumbLd(items) {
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

const fieldHref = (field) => field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`;

function campusIllustration() {
  return `<svg class="campus-art" viewBox="0 0 320 230" aria-hidden="true" focusable="false">
    <defs><pattern id="art-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-width=".5" opacity=".35"/></pattern></defs>
    <rect width="320" height="230" fill="url(#art-grid)"/>
    <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
      <path d="M36 176 154 215 285 166 168 132z M36 176v9l118 39 131-49v-9 M154 215v9"/>
      <path d="M57 164 159 197 260 160V88l-101 34L57 89z M57 89l102 33 101-34-103-34z M159 122v75"/>
      <path d="m48 88 111 37 111-37-112-38z M76 77V63l82-28 81 27v15 M76 63l82 27 81-28 M158 90v19"/>
      <path d="m65 108 86 28 M65 127l86 28 M65 146l86 28 M168 136l83-28 M168 155l83-28 M168 174l83-28"/>
      <path d="M78 112v42m16-37v42m16-37v42m16-37v42m16-37v42m38-37v42m16-47v42m16-47v42m16-47v42m16-47v42"/>
      <path d="M158 35V18m0 0 20 5-20 5 M28 154l20 6m224-16 22-8" />
    </g>
    <g fill="currentColor"><circle cx="36" cy="176" r="2.5"/><circle cx="285" cy="166" r="2.5"/><circle cx="158" cy="35" r="2.5"/></g>
  </svg>`;
}

export function homePage({ site, fields }) {
  const cards = (group) => fields.filter((field) => field.group === group).map((field) => `
    <li><a class="field-card" href="${fieldHref(field)}">
      <span class="field-icon">${icon(field.icon)}</span>
      <span class="field-status ${field.available ? 'is-ready' : ''}">${field.available ? 'Library available' : 'Coming soon'}</span>
      <h3>${esc(field.name)}</h3>
      <p>${esc(field.description)}</p>
      <span class="field-action">Open workspace ${icon('arrow-right')}</span>
    </a></li>`).join('\n');
  const body = `<section class="portal-hero">
    <div class="container portal-hero-inner">
      <div>
        <p class="eyebrow">INSAT · Student resource hub</p>
        <h1>INSAT Workspaces</h1>
        <p class="lead">Find your field, explore your subjects and keep your study resources together. A student-built workspace for every INSAT program.</p>
        <a class="btn" href="#workspaces">Explore workspaces ${icon('arrow-right')}</a>
      </div>
      <div class="portal-art">${campusIllustration()}</div>
    </div>
  </section>
  <section class="section" id="workspaces">
    <div class="container">
      <div class="section-head"><p class="eyebrow">Programs</p><h2>Choose your workspace</h2><p>Select your field to explore its subjects and resources.</p></div>
      <div class="field-group"><div class="field-group-head"><h3>First year</h3><span>MPI · CBA</span></div>
      <ul class="field-grid first-year">${cards('preparatory')}</ul></div>
      <div class="field-group"><div class="field-group-head"><h3>Engineering cycle</h3><span>2nd–5th year</span></div>
      <ul class="field-grid">${cards('engineering')}</ul></div>
    </div>
  </section>`;
  return layout({ site, baseUrl: site.url, path: 'index.html', title: '', description: site.description, active: 'home', body, jsonLd: [websiteLd(site, site.url)] });
}

export function fieldPage({ site, field }) {
  const years = field.group === 'preparatory' ? ['First year'] : ['Second year', 'Third year', 'Fourth year', 'Fifth year'];
  const firstYear = field.group === 'preparatory' ? 1 : 2;
  const sections = years.map((year, index) => {
    const subjects = (field.subjects || []).map((subject, id) => ({ ...subject, id })).filter((subject) => subject.year === index + firstYear);
    const content = subjects.length ? `<ul class="subject-grid">${subjects.map((subject) => `<li class="panel" id="subject-${subject.id}">
      <h3>${esc(subject.title)}</h3>
      ${subject.links?.length ? externalLinkList(subject.links) : '<p class="meta">Resources coming soon.</p>'}
    </li>`).join('\n')}</ul>` : `<div class="placeholder-panel">
      <span class="field-icon">${icon('book')}</span>
      <div><h3>Subjects coming soon</h3><p>Subject pages will be added here when the ${esc(field.name)} curriculum is available.</p></div>
    </div>`;
    return `<section class="resource-section" id="year-${index + firstYear}">
      <div class="section-title-row"><h2>${year}</h2><span class="count-badge">${subjects.length ? pluralize(subjects.length, 'subject') : 'Subject list pending'}</span></div>
      ${content}
    </section>`;
  }).join('\n');
  const path = `fields/${field.id}.html`;
  const body = `<div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li><a href="../index.html#workspaces">Workspaces</a></li><li aria-current="page">${esc(field.name)}</li></ol></nav>
    <header class="page-header"><p class="eyebrow">${field.group === 'preparatory' ? 'First year' : 'Engineering cycle'}</p>
      <h1>${esc(field.name)} Workspace</h1><p class="lead">Your ${esc(field.name)} subject library. Courses, tutorials, practical work and past exams will appear as resources are added.</p>
    </header>
  </div>
  <div class="container page-body">
    <nav aria-label="Years"><ul class="toc">${years.map((year, index) => `<li><a href="#year-${index + firstYear}">${year}</a></li>`).join('')}</ul></nav>
    ${sections}
    <p class="back-link"><a href="../index.html#workspaces">${icon('arrow-left')} Back to workspaces</a></p>
  </div>`;
  return layout({ site, baseUrl: site.url, path, root: '../', title: `${field.name} Workspace`, description: `Explore the INSAT ${field.name} workspace for subject lists, course materials, tutorials and past exam resources as the library grows.`, active: 'workspaces', body });
}

export function mpiPage({ site, categories, subjects, videos, stats }) {
  const baseUrl = site.url;
  const features = site.home.features
    .map(
      (feature) => `<a class="feature" href="${esc(feature.href)}">
  <span class="feature-icon">${icon(feature.icon || 'book')}</span>
  <h3>${esc(feature.title)}</h3>
  <p>${esc(feature.text)}</p>
  <span class="more">${esc(feature.cta)} ${icon('arrow-right')}</span>
</a>`
    )
    .join('\n');

  const categoryLinks = categories
    .map((cat) => {
      const count = subjects.filter((s) => s.category === cat.id).length;
      const label = pluralize(count, 'subject');
      return `<a class="category-link" href="resources.html#${esc(cat.id)}"><span class="category-name">${icon(cat.icon || 'book')}<span>${esc(cat.title)}</span></span><span class="count">${label}</span></a>`;
    })
    .join('\n');

  const body = `<section class="hero">
  <div class="container">
    <p class="eyebrow">${esc(site.home.eyebrow)}</p>
    <h1>${esc(site.home.title)}</h1>
    <p class="lead">${esc(site.home.lead)}</p>
    <div class="actions">
      <a class="btn" href="resources.html">${icon('book')} Browse resources</a>
      <a class="btn btn-secondary" href="videos.html">${icon('video')} Watch videos</a>
      <a class="btn btn-secondary" href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')} View on GitHub${NEW_TAB}</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <h2>Everything for your semester</h2>
      <p>Three ways to find what you need: course resources, videos and shared drives.</p>
    </div>
    <div class="feature-grid">
${features}
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <h2>Browse MPI subjects</h2>
      <p>Jump straight to the subjects in your program.</p>
    </div>
    <div class="category-grid">
${categoryLinks}
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <h2>The library in numbers</h2>
      <p>A growing collection maintained by MPI students.</p>
    </div>
    <dl class="stats">
      <div class="stat"><dt>${icon('book')} Subjects</dt><dd><strong>${stats.subjects}</strong></dd></div>
      <div class="stat"><dt>${icon('file')} Curated resources</dt><dd><strong>${stats.links}</strong></dd></div>
      <div class="stat"><dt>${icon('video')} Videos &amp; playlists</dt><dd><strong>${videos.length}</strong></dd></div>
      <div class="stat"><dt>${icon('folder')} Shared drives</dt><dd><strong>${stats.drives}</strong></dd></div>
    </dl>
  </div>
</section>`;

  return layout({
    site,
    baseUrl,
    path: 'mpi.html',
    title: 'MPI Workspace',
    description: 'Explore the INSAT MPI workspace for course resources, past exams, videos and shared drives organized by subject.',
    active: 'mpi',
    body,
    jsonLd: [websiteLd(site, baseUrl)],
  });
}

export function resourcesPage({ site, categories, subjects, links }) {
  const baseUrl = site.url;
  const path = 'resources.html';
  const description =
    'Browse INSAT MPI course resources by subject: exercises, past exams, courses and study links for mathematics, computer science, physics and languages.';
  const toc = categories
    .map((cat) => `<li><a href="#${esc(cat.id)}">${esc(cat.title)}</a></li>`)
    .join('\n');
  const tocExtra = `<li><a href="#external-resources">Other resources</a></li>`;

  const sections = categories
    .map((cat) => {
      const list = subjects.filter((s) => s.category === cat.id);
      const cards = list
        .map(
          (subject) => `<li>
  <a class="subject-card" href="subjects/${esc(subject.slug)}.html">
    <h3>${esc(subject.title)}</h3>
    <span class="meta">${pluralize(subject.links.length, 'resource')}</span>
    <span class="go">Open resources ${icon('arrow-right')}</span>
  </a>
</li>`
        )
        .join('\n');
      return `<section class="resource-section" id="${esc(cat.id)}">
  <div class="section-title-row">
    <h2>${icon(cat.icon || 'book')} ${esc(cat.title)}</h2>
    <span class="count-badge">${pluralize(list.length, 'subject')}</span>
  </div>
  <ul class="subject-grid">
${cards}
  </ul>
</section>`;
    })
    .join('\n');

  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="index.html">Home</a></li>
      <li aria-current="page">Resources</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow">Library</p>
    <h1>INSAT MPI resources</h1>
    <p class="lead">All MPI course resources in one place: exercises, past papers, courses and study links organised by subject.</p>
  </header>
</div>
<div class="container page-body">
  <nav aria-label="Resource categories">
    <ul class="toc">
      ${toc}
      ${tocExtra}
    </ul>
  </nav>
${sections}
  <section class="resource-section" id="external-resources">
    <div class="section-title-row">
      <h2>${icon('globe')} ${esc(links.title)}</h2>
      <span class="count-badge">${links.items.length} links</span>
    </div>
    <div class="panel">
${externalLinkList(links.items)}
    </div>
  </section>
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'INSAT MPI Resources & Past Exams',
    description,
    active: 'resources',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI resources and past exams', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'Resources', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function subjectPage({ site, subject, category, related = [] }) {
  const baseUrl = site.url;
  const path = `subjects/${subject.slug}.html`;
  const count = subject.links.length;
  const plural = count === 1 ? 'resource' : 'resources';
  const description = `${subject.title} (${category.title}) resources for INSAT MPI students: ${count} curated ${plural} with courses, exercises and past exams.`;
  const relatedList = related.length
    ? `<section class="resource-section">
    <div class="section-title-row">
      <h2>More ${esc(category.title)} subjects</h2>
    </div>
    <ul class="toc">
${related.map((item) => `      <li><a href="../subjects/${esc(item.slug)}.html">${esc(item.title)}</a></li>`).join('\n')}
    </ul>
  </section>`
    : '';
  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="../index.html">Home</a></li>
      <li><a href="../resources.html">Resources</a></li>
      <li aria-current="page">${esc(subject.title)}</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow"><a href="../resources.html#${esc(category.id)}">${esc(category.title)}</a></p>
    <h1>${esc(subject.title)}</h1>
    <p class="lead">${count} curated ${plural} for ${esc(subject.title)} in the ${esc(category.title)} category of the INSAT MPI program.</p>
  </header>
</div>
<div class="container page-body">
  <div class="panel">
${externalLinkList(subject.links)}
  </div>
  <p class="back-link"><a href="../resources.html">${icon('arrow-left')} Back to all resources</a></p>
${relatedList}
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: subject.title,
    description,
    root: '../',
    active: 'resources',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, `${subject.title} resources`, description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'Resources', url: new URL('resources.html', baseUrl).href },
        { name: subject.title, url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function videosPage({ site, videos }) {
  const baseUrl = site.url;
  const path = 'videos.html';
  const description = `A curated library of ${videos.length} YouTube videos and playlists for revising INSAT MPI subjects: algebra, analysis, algorithms, electronics, mechanics, electromagnetism and more.`;
  const cards = videos
    .map((video, index) => {
      const loading = index < 3 ? 'eager' : 'lazy';
      return `<li>
  <a class="video-card" href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">
    <span class="video-media">
      <img src="${esc(video.thumb)}" alt="${esc(video.title)} video thumbnail" width="480" height="270" loading="${loading}" decoding="async">
      <span class="play-badge">${icon('play-fill')}</span>
    </span>
    <div class="video-body">
      <p class="video-tag">${esc(video.subject)}</p>
      <h2>${esc(video.title)}</h2>
      <span class="video-watch">Watch on YouTube ${EXT}${NEW_TAB}</span>
    </div>
  </a>
</li>`;
    })
    .join('\n');

  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="index.html">Home</a></li>
      <li aria-current="page">Videos</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow">Videos</p>
    <h1>INSAT MPI YouTube library</h1>
    <p class="lead">${videos.length} videos and playlists collected from across the web to help you revise most MPI subjects at INSAT.</p>
  </header>
</div>
<div class="container">
  <ul class="video-grid">
${cards}
  </ul>
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'INSAT MPI Video Library',
    description,
    active: 'videos',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI YouTube video library', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'Videos', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function searchPage({ site }) {
  const baseUrl = site.url;
  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="index.html">Home</a></li>
      <li aria-current="page">Search</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow">Search</p>
    <h1>Search the library</h1>
    <p class="lead">Find a workspace, subject, resource, video or shared drive across INSAT Workspace.</p>
  </header>
</div>
<div class="container page-body">
  <form class="search-box" action="search.html" method="get" role="search" data-search-form>
    <label class="visually-hidden" for="search-page-q">Search subjects, resources, videos and drives</label>
    <span class="search-field">
      ${icon('search')}
      <input id="search-page-q" type="search" name="q" placeholder="Try “analyse” or “Gauss”…" autocomplete="off" data-search-input>
      <button class="search-clear" type="button" aria-label="Clear search" data-search-clear hidden>${icon('x')}</button>
    </span>
    <button class="btn" type="submit" aria-label="Search">${icon('search')}<span>Search</span></button>
  </form>
  <noscript>
    <p class="search-status">Search needs JavaScript. You can <a href="index.html#workspaces">browse workspaces</a>, <a href="resources.html">MPI resources</a>, <a href="videos.html">videos</a> or <a href="drives.html">drives</a> instead.</p>
  </noscript>
  <p class="search-status" role="status" aria-live="polite" data-search-status></p>
  <div class="search-suggestions" data-search-suggestions hidden>
    <span class="search-suggestions-label">Try</span>
    <button type="button" class="search-suggestion" data-search-suggestion="analyse">analyse</button>
    <button type="button" class="search-suggestion" data-search-suggestion="électrostatique">électrostatique</button>
    <button type="button" class="search-suggestion" data-search-suggestion="2025">2025</button>
    <button type="button" class="search-suggestion" data-search-suggestion="Gauss">Gauss</button>
  </div>
  <ul class="search-results" data-search-results></ul>
</div>`;

  return layout({
    site,
    baseUrl,
    path: 'search.html',
    title: 'Search',
    description: 'Search INSAT workspaces, subjects, course resources, videos and shared student drives in the library.',
    noindex: true,
    body,
    scripts: '<script type="module" src="assets/js/search.js"></script>',
    showHeaderSearch: false,
  });
}

export function drivesPage({ site, drives }) {
  const baseUrl = site.url;
  const path = 'drives.html';
  const description =
    'Google Drive and MEGA folders shared by INSAT MPI cohorts from 2018 to 2026, including course notes, study documents and exam preparation material.';
  const groups = drives.groups
    .map(
      (group) => `<section class="drive-group" id="drives-${esc(group.id)}">
  <div class="section-title-row">
    <h2>${icon('folder')} ${esc(group.title)}</h2>
    <span class="count-badge">${pluralize(group.items.length, 'drive')}</span>
  </div>
  <div class="panel">
${externalLinkList(group.items)}
  </div>
</section>`
    )
    .join('\n');

  const archiveGroups = drives.archive.groups
    .map(
      (group) => `<section id="archive-${esc(group.id)}">
  <div class="section-title-row">
    <h3>${esc(group.title)}</h3>
    <span class="count-badge">${pluralize(group.items.length, 'link')}</span>
  </div>
  <div class="panel">
${externalLinkList(group.items)}
  </div>
</section>`
    )
    .join('\n');

  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="index.html">Home</a></li>
      <li aria-current="page">Drives</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow">Cohorts &amp; archive</p>
    <h1>INSAT MPI shared drives</h1>
    <p class="lead">Google Drive and MEGA folders shared by MPI students over the years.</p>
  </header>
</div>
<div class="container page-body">
${groups}
  <section class="resource-section" id="archive">
    <div class="section-title-row">
      <h2>${icon('folder')} ${esc(drives.archive.title)}</h2>
    </div>
    <p class="archive-note">${esc(drives.archive.note)}</p>
    <div class="archive-grid">
${archiveGroups}
    </div>
  </section>
  <div class="callout">
    <p><strong>Have a drive to add or a link to fix?</strong> Suggest it by opening an issue on GitHub or email the maintainer.</p>
    <div class="actions">
      <a class="btn" href="${esc(newIssueUrl(site.repoUrl, 'add-drive.yml', 'New MPI drive suggestion'))}" target="_blank" rel="noopener noreferrer">${icon('github')} Suggest a drive${NEW_TAB}</a>
      <a class="btn btn-secondary" href="${esc(newIssueUrl(site.repoUrl, 'contact.yml', 'Contact / issue'))}" target="_blank" rel="noopener noreferrer">${icon('github')} Report an issue${NEW_TAB}</a>
      <a class="btn btn-secondary" href="mailto:${esc(site.contactEmail)}">${icon('mail')} Email us</a>
    </div>
  </div>
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'INSAT MPI Shared Drives',
    description,
    active: 'drives',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI shared drives', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'Drives', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function notFoundPage({ site }) {
  const baseUrl = site.url;
  const root = new URL(baseUrl).pathname;
  const body = `<div class="container">
  <header class="page-header">
    <p class="eyebrow">Error 404</p>
    <h1>Page not found</h1>
    <p class="lead">The page you were looking for does not exist or may have moved. Try one of the library sections below.</p>
    <div class="actions">
      <a class="btn" href="${root}resources.html">${icon('book')} Browse resources</a>
      <a class="btn btn-secondary" href="${root}videos.html">${icon('video')} Watch videos</a>
      <a class="btn btn-secondary" href="${root}drives.html">${icon('folder')} Open drives</a>
    </div>
  </header>
</div>`;

  return layout({
    site,
    baseUrl,
    path: '404.html',
    title: 'Page not found',
    description: 'The requested page could not be found. Browse INSAT MPI resources, videos and shared drives instead.',
    root,
    noindex: true,
    body,
  });
}

export function redirectPage(target, baseUrl = 'https://example.invalid/') {
  const canonical = new URL(target, baseUrl).href;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting…</title>
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="canonical" href="${esc(canonical)}">
</head>
<body>
<p>This page has moved. <a href="${esc(target)}">Continue</a>.</p>
</body>
</html>
`;
}
