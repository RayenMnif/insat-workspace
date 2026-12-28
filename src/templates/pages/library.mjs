import { breadcrumb, driveLinkList, esc, externalLinkList, favoritesSection, newIssueUrl, NEW_TAB, pluralize, tagList, videoCard } from '../components.mjs';
import { icon } from '../icons.mjs';
import { breadcrumbLd, collectionLd, layout } from '../layout.mjs';

const siteUrl = (baseUrl) => new URL('', baseUrl).href;
const subjectVideos = (videos, subject) => videos.filter((video) => video.subjects?.includes(subject.slug));

export function resourcesPage({ site, categories, subjects, links, videos = [] }) {
  const baseUrl = site.url;
  const path = 'resources.html';
  const description =
    'Courses, exercises (TD) and past exams (examens) for each first-year MPI subject at INSAT: maths, computer science, physics, languages and law.';
  const toc = categories
    .map((cat) => `<li><a href="#${esc(cat.id)}">${esc(cat.title)}</a></li>`)
    .join('\n');
  const tocExtra = `<li><a href="#external-resources">Other resources</a></li>`;

  const sections = categories
    .map((cat) => {
      const list = subjects.filter((s) => s.category === cat.id);
      const cards = list
        .map((subject) => {
          const videoCount = subjectVideos(videos, subject).length;
          return `<li>
  <a class="subject-card" href="subjects/${esc(subject.slug)}.html">
    <h3>${esc(subject.title)}</h3>
    <span class="meta">${pluralize(subject.links.length, 'resource')}${videoCount ? ` · ${pluralize(videoCount, 'video')}` : ''}</span>
    ${tagList(subject.tags)}
    <span class="go">Open resources ${icon('arrow-right')}</span>
  </a>
</li>`;
        })
        .join('\n');
      return `<section class="resource-section" id="${esc(cat.id)}">
  <div class="section-title-row">
    <h2>${esc(cat.title)}</h2>
    <span class="count-badge">${pluralize(list.length, 'subject')}</span>
  </div>
  <ul class="subject-grid">
${cards}
  </ul>
</section>`;
    })
    .join('\n');

  const body = `<div class="container">
  ${breadcrumb('', [{ label: 'Home', href: 'index.html' }, { label: 'MPI', href: 'mpi.html' }, { label: 'Resources' }])}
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
      <h2>${esc(links.title)}</h2>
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
    title: 'MPI subjects: courses, TD and past exams',
    description,
    active: 'resources',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI resources and past exams', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'MPI', url: new URL('mpi.html', baseUrl).href },
        { name: 'Resources', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function subjectPage({ site, subject, category, related = [], videos = [] }) {
  const baseUrl = site.url;
  const path = `subjects/${subject.slug}.html`;
  const semester = subject.tags?.find((tag) => tag.startsWith('semester ') && !subject.title.toLowerCase().includes(tag));
  const description = `${subject.title}, MPI at INSAT. ${subject.summary}`;
  const ownVideos = subjectVideos(videos, subject);
  const videoList = ownVideos.length
    ? `<section class="resource-section" id="videos">
    <div class="section-title-row">
      <h2>Videos</h2>
      <span class="count-badge">${pluralize(ownVideos.length, 'video')}</span>
    </div>
    <ul class="video-grid">
${ownVideos.map((video) => videoCard(video, { root: '../', heading: 3 })).join('\n')}
    </ul>
  </section>`
    : '';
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
  ${breadcrumb('../', [{ label: 'Home', href: 'index.html' }, { label: 'MPI', href: 'mpi.html' }, { label: 'Resources', href: 'resources.html' }, { label: subject.title }])}
  <header class="page-header">
    <p class="eyebrow"><a href="../resources.html#${esc(category.id)}">${esc(category.title)}</a></p>
    <h1 lang="fr">${esc(subject.title)}</h1>
    <p class="lead">${esc(subject.summary)}</p>
    ${tagList(subject.tags)}
  </header>
</div>
<div class="container page-body">
  <div class="panel">
${externalLinkList(subject.links)}
  </div>
${videoList}
  <p class="back-link"><a href="../resources.html">${icon('arrow-left')} Back to all resources</a></p>
${relatedList}
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: `${subject.title} – MPI${semester ? ` ${semester}` : ''}`,
    description,
    root: '../',
    active: 'resources',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, `${subject.title} resources`, description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'MPI', url: new URL('mpi.html', baseUrl).href },
        { name: 'Resources', url: new URL('resources.html', baseUrl).href },
        { name: subject.title, url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function videosPage({ site, videos }) {
  const baseUrl = site.url;
  const path = 'videos.html';
  const description = `${videos.length} YouTube videos and playlists for first-year MPI subjects at INSAT, including algebra, analysis, algorithms, electronics, mechanics and electromagnetism.`;
  const cards = videos.map((video, index) => videoCard(video, { loading: index < 3 ? 'eager' : 'lazy' })).join('\n');

  const body = `<div class="container">
  ${breadcrumb('', [{ label: 'Home', href: 'index.html' }, { label: 'MPI', href: 'mpi.html' }, { label: 'Videos' }])}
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
    title: 'MPI videos and playlists by subject',
    description,
    active: 'videos',
    body,
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI YouTube video library', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'MPI', url: new URL('mpi.html', baseUrl).href },
        { name: 'Videos', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}

export function searchPage({ site }) {
  const baseUrl = site.url;
  const body = `<div class="container">
  ${breadcrumb('', [{ label: 'Home', href: 'index.html' }, { label: 'Search' }])}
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
  <div class="search-filters" role="group" aria-label="Filter results by type" data-search-filters hidden>
    <button type="button" class="search-filter" data-search-filter="all" aria-pressed="true">All</button>
    <button type="button" class="search-filter" data-search-filter="Workspace" aria-pressed="false">Workspaces</button>
    <button type="button" class="search-filter" data-search-filter="Subject" aria-pressed="false">Subjects</button>
    <button type="button" class="search-filter" data-search-filter="Resource" aria-pressed="false">Resources</button>
    <button type="button" class="search-filter" data-search-filter="Video" aria-pressed="false">Videos</button>
    <button type="button" class="search-filter" data-search-filter="Drive" aria-pressed="false">Drives</button>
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
    <h2>${esc(group.title)}</h2>
    <span class="count-badge">${pluralize(group.items.length, 'drive')}</span>
  </div>
  <div class="panel">
${driveLinkList(group.items)}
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
${driveLinkList(group.items)}
  </div>
</section>`
    )
    .join('\n');

  const body = `<div class="container">
  ${breadcrumb('', [{ label: 'Home', href: 'index.html' }, { label: 'MPI', href: 'mpi.html' }, { label: 'Drives' }])}
  <header class="page-header">
    <p class="eyebrow">Cohorts &amp; archive</p>
    <h1>INSAT MPI shared drives</h1>
    <p class="lead">Google Drive and MEGA folders shared by MPI students over the years.</p>
  </header>
</div>
<div class="container page-body">
${favoritesSection()}
${groups}
  <section class="resource-section" id="archive">
    <div class="section-title-row">
      <h2>${esc(drives.archive.title)}</h2>
    </div>
    <p class="archive-note">${esc(drives.archive.note)}</p>
    <div class="archive-grid">
${archiveGroups}
    </div>
  </section>
  <div class="callout">
    <p><strong>Have a drive to add or a link to fix?</strong> Open an issue on GitHub and we’ll take a look.</p>
    <div class="actions">
      <a class="btn" href="${esc(newIssueUrl(site.repoUrl, 'add-drive.yml', 'New MPI drive suggestion'))}" target="_blank" rel="noopener noreferrer">${icon('github')} Suggest a drive${NEW_TAB}</a>
      <a class="btn btn-secondary" href="${esc(newIssueUrl(site.repoUrl, 'contact.yml', 'Contact / issue'))}" target="_blank" rel="noopener noreferrer">${icon('github')} Report an issue${NEW_TAB}</a>
    </div>
  </div>
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'MPI shared drives, 2018 to 2026',
    description,
    active: 'drives',
    body,
    scripts: '<script type="module" src="assets/js/favorites.js"></script>',
    jsonLd: [
      collectionLd(site, baseUrl, path, 'INSAT MPI shared drives', description),
      breadcrumbLd([
        { name: 'Home', url: siteUrl(baseUrl) },
        { name: 'MPI', url: new URL('mpi.html', baseUrl).href },
        { name: 'Drives', url: new URL(path, baseUrl).href },
      ]),
    ],
  });
}
