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
  { key: 'resources', label: 'Resources', href: 'resources.html', icon: 'book' },
  { key: 'videos', label: 'Videos', href: 'videos.html', icon: 'video' },
  { key: 'drives', label: 'Drives', href: 'drives.html', icon: 'folder' },
];

const EXT = icon('external');
const NEW_TAB = '<span class="visually-hidden"> (opens in new tab)</span>';

export function externalLinkList(items) {
  const rows = items
    .map(
      (item) =>
        `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(item.title)}</span>${EXT}${NEW_TAB}</a></li>`
    )
    .join('\n');
  return `<ul class="link-list">\n${rows}\n</ul>`;
}

export function layout({ site, title, description, root = '', active = '', body, scripts = '', showHeaderSearch = true }) {
  const nav = NAV.map((item) => {
    const current = item.key === active ? ' aria-current="page"' : '';
    return `<li><a href="${root}${item.href}"${current}>${icon(item.icon)}<span>${item.label}</span></a></li>`;
  }).join('');

  const footerNav = NAV.slice(1)
    .map((item) => `<li><a href="${root}${item.href}">${icon(item.icon)}<span>${item.label}</span></a></li>`)
    .join('');

  const pageTitle = title ? `${title} · ${site.name}` : `${site.name} — INSAT MPI student resource hub`;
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
<link rel="icon" href="${root}assets/img/favicon.png" type="image/png">
<link rel="stylesheet" href="${root}assets/css/main.css">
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

export function homePage({ site, categories, subjects, videos, stats }) {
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
      const label = `${count} ${count === 1 ? 'subject' : 'subjects'}`;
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
      <h2>Browse by field</h2>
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
    title: '',
    description: site.description,
    active: 'home',
    body,
  });
}

export function resourcesPage({ site, categories, subjects, links }) {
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
    <span class="meta">${subject.links.length} ${subject.links.length === 1 ? 'resource' : 'resources'}</span>
    <span class="go">Open resources ${icon('arrow-right')}</span>
  </a>
</li>`
        )
        .join('\n');
      return `<section class="resource-section" id="${esc(cat.id)}">
  <div class="section-title-row">
    <h2>${icon(cat.icon || 'book')} ${esc(cat.title)}</h2>
    <span class="count-badge">${list.length} subjects</span>
  </div>
  <ul class="subject-grid">
${cards}
  </ul>
</section>`;
    })
    .join('\n');

  const body = `<div class="container">
  <header class="page-header">
    <p class="eyebrow">Library</p>
    <h1>Resources</h1>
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
    title: 'Resources',
    description: 'Course resources, exercises and past papers for INSAT MPI subjects.',
    active: 'resources',
    body,
  });
}

export function subjectPage({ site, subject, category }) {
  const plural = subject.links.length === 1 ? 'resource' : 'resources';
  const body = `<div class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="../resources.html">Resources</a></li>
      <li aria-current="page">${esc(subject.title)}</li>
    </ol>
  </nav>
  <header class="page-header">
    <p class="eyebrow">${esc(category.title)}</p>
    <h1>${esc(subject.title)}</h1>
    <p class="lead">${subject.links.length} curated ${plural} for this subject.</p>
  </header>
</div>
<div class="container page-body">
  <div class="panel">
${externalLinkList(subject.links)}
  </div>
  <p class="back-link"><a href="../resources.html">${icon('arrow-left')} Back to all resources</a></p>
</div>`;

  return layout({
    site,
    title: subject.title,
    description: `${subject.title} resources for INSAT MPI students: ${subject.links.length} curated links, exercises and courses.`,
    root: '../',
    active: 'resources',
    body,
  });
}

export function videosPage({ site, videos }) {
  const cards = videos
    .map((video, index) => {
      const loading = index < 3 ? 'eager' : 'lazy';
      return `<li>
  <a class="video-card" href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">
    <span class="video-media">
      <img src="${esc(video.thumb)}" alt="" width="480" height="270" loading="${loading}" decoding="async">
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
  <header class="page-header">
    <p class="eyebrow">Videos</p>
    <h1>YouTube library</h1>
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
    title: 'Videos',
    description: 'Curated YouTube videos and playlists for INSAT MPI students.',
    active: 'videos',
    body,
  });
}

export function searchPage({ site }) {
  const body = `<div class="container">
  <header class="page-header">
    <p class="eyebrow">Search</p>
    <h1>Search the library</h1>
    <p class="lead">Find a subject, resource, video or shared drive across MPI Workspace.</p>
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
    <p class="search-status">Search needs JavaScript. You can <a href="resources.html">browse all resources</a>, <a href="videos.html">videos</a> or <a href="drives.html">drives</a> instead.</p>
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
    title: 'Search',
    description: 'Search INSAT MPI resources, subjects, videos and shared drives.',
    body,
    scripts: '<script type="module" src="assets/js/search.js"></script>',
    showHeaderSearch: false,
  });
}

export function drivesPage({ site, drives }) {
  const groups = drives.groups
    .map(
      (group) => `<section class="drive-group" id="drives-${esc(group.id)}">
  <div class="section-title-row">
    <h2>${icon('folder')} ${esc(group.title)}</h2>
    <span class="count-badge">${group.items.length} drives</span>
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
    <span class="count-badge">${group.items.length} ${group.items.length === 1 ? 'link' : 'links'}</span>
  </div>
  <div class="panel">
${externalLinkList(group.items)}
  </div>
</section>`
    )
    .join('\n');

  const body = `<div class="container">
  <header class="page-header">
    <p class="eyebrow">Cohorts &amp; archive</p>
    <h1>Shared drives</h1>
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
    <p><strong>Have a drive to add?</strong>Send it to the MPI Workspace maintainer.</p>
    <a class="btn btn-secondary" href="mailto:${esc(site.contactEmail)}">${icon('mail')} Contact us</a>
  </div>
</div>`;

  return layout({
    site,
    title: 'Shared drives',
    description: 'Google Drive and MEGA folders shared by INSAT MPI cohorts over the years.',
    active: 'drives',
    body,
  });
}

export function redirectPage(target) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="canonical" href="${esc(target)}">
</head>
<body>
<p>This page has moved. <a href="${esc(target)}">Continue</a>.</p>
</body>
</html>
`;
}
