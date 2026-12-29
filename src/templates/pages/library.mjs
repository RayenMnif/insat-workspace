import { driveLinkList, directoryRow, esc, externalLinkList, favoritesSection, group, pageHeader, pluralize, videoCard } from '../components.mjs';
import { icon } from '../icons.mjs';
import { breadcrumbLd, collectionLd, layout, subjectLd } from '../layout.mjs';
import { cleanUrl } from '../url.mjs';
import { mpiHeader, subjectSemester } from './workspace.mjs';

const subjectVideos = (videos, subject) => videos.filter((video) => video.subjects?.includes(subject.slug));
const semesterName = (subject) => (subjectSemester(subject) ? `Semester ${subjectSemester(subject)}` : '');
const mpiCrumbs = (baseUrl, items) =>
  breadcrumbLd([['Home', ''], ['MPI', 'mpi.html'], ...items].map(([name, href]) => ({ name, url: new URL(cleanUrl(href), baseUrl).href })));

export function resourcesPage({ site, categories, subjects, links, videos = [] }) {
  const baseUrl = site.url;
  const path = 'resources.html';
  const description =
    'Cours, TD and past exams (examens) for each first-year MPI subject at INSAT: maths, computer science, physics, languages and law.';
  const toc = [...categories.map((cat) => [cat.id, cat.title]), ['external-resources', 'Other websites']]
    .map(([id, title]) => `<li><a href="#${esc(id)}">${esc(title)}</a></li>`)
    .join('');

  const sections = categories
    .map((cat) => {
      const list = subjects.filter((s) => s.category === cat.id);
      const rows = list
        .map((subject) => {
          const videoCount = subjectVideos(videos, subject).length;
          return directoryRow({
            href: `subjects/${subject.slug}`,
            title: subject.title,
            text: subject.summary,
            meta: [semesterName(subject), pluralize(subject.links.length, 'link'), videoCount && pluralize(videoCount, 'video')],
          });
        })
        .join('\n');
      return group({ id: cat.id, title: cat.title, note: pluralize(list.length, 'subject'), body: `<ul class="directory">${rows}</ul>` });
    })
    .join('\n');

  const body = `${mpiHeader({ section: 'resources', title: 'MPI resources', lead: 'Cours, TD, past exams and links for each MPI subject.' })}
<div class="container page-body">
  <nav aria-label="On this page"><ul class="toc">${toc}</ul></nav>
${sections}
${group({ id: 'external-resources', title: links.title, note: pluralize(links.items.length, 'link'), body: externalLinkList(links.items) })}
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'MPI subjects: cours, TD and past exams (examens)',
    description,
    active: 'workspaces',
    body,
    jsonLd: [collectionLd(site, baseUrl, path, 'INSAT MPI resources and past exams', description), mpiCrumbs(baseUrl, [['Resources', path]])],
  });
}

const DOC_TYPES = {
  cours: /\bcours\b/i,
  TD: /\bTD\b/i,
  examens: /\bexam/i,
  corrigés: /corrig|solution/i,
};

export function subjectPage({ site, subject, category, related = [], videos = [] }) {
  const baseUrl = site.url;
  const path = `subjects/${subject.slug}.html`;
  const semester = semesterName(subject);
  const ownVideos = subjectVideos(videos, subject);
  // Search titles only name document types that the links mention, at most 3 to stay within the build's 70 characters.
  const types = Object.keys(DOC_TYPES).filter((type) => subject.links.some((link) => DOC_TYPES[type].test(link.title)));
  const title = `${subject.title} MPI${types.length ? `: ${types.slice(0, 3).join(', ')}` : semester ? `, ${semester.toLowerCase()}` : ''}`;
  const description = `${subject.title}, MPI at INSAT. ${subject.summary}`;
  const body = `${pageHeader({
    root: '../',
    crumbs: [{ label: 'Workspaces', href: 'index.html' }, { label: 'MPI', href: 'mpi.html' }, { label: 'Resources', href: 'resources.html' }],
    title: subject.title,
    lang: 'fr',
    lead: esc(subject.summary),
  })}
<div class="container page-body">
${group({ title: 'Files and links', note: [semester, pluralize(subject.links.length, 'link')].filter(Boolean).join(', '), body: externalLinkList(subject.links) })}
${ownVideos.length
    ? group({
        id: 'videos',
        title: 'Videos',
        note: pluralize(ownVideos.length, 'video'),
        body: `<ul class="video-grid">${ownVideos.map((video) => videoCard(video, { root: '../' })).join('\n')}</ul>`,
      })
    : ''}
${related.length
    ? group({
        title: `More ${category.title} subjects`,
        body: `<ul class="toc">${related.map((item) => `<li><a href="../subjects/${esc(item.slug)}">${esc(item.title)}</a></li>`).join('')}</ul>`,
      })
    : ''}
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title,
    description,
    root: '../',
    active: 'workspaces',
    body,
    jsonLd: [
      subjectLd(site, path, { title, description, name: subject.title, program: 'MPI', types }),
      mpiCrumbs(baseUrl, [['Resources', 'resources.html'], [subject.title, path]]),
    ],
  });
}

export function videosPage({ site, videos, categories = [], subjects = [] }) {
  const baseUrl = site.url;
  const path = 'videos.html';
  const description = `${videos.length} YouTube videos and playlists for first-year MPI subjects at INSAT, including algebra, analysis, algorithms, electronics, mechanics and electromagnetism.`;
  const entries = videos.map((video) => {
    const own = subjects.filter((subject) => video.subjects?.includes(subject.slug));
    const ids = new Set(own.map((subject) => subject.category));
    return { video, label: own.map((subject) => subject.title).join(', '), category: ids.size === 1 ? [...ids][0] : '' };
  });
  let shown = 0;
  const sections = [...categories, { id: '', title: 'Several subjects' }]
    .map((cat) => {
      const own = entries.filter((entry) => entry.category === cat.id);
      if (!own.length) return '';
      const cards = own.map(({ video, label }) => videoCard(video, { label, loading: shown++ < 3 ? 'eager' : 'lazy' })).join('\n');
      return group({ title: cat.title, note: pluralize(own.length, 'video'), body: `<ul class="video-grid">${cards}</ul>` });
    })
    .join('\n');

  const body = `${mpiHeader({ section: 'videos', title: 'MPI videos', lead: 'YouTube videos and playlists for MPI subjects.' })}
<div class="container page-body">
${sections}
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'MPI videos and playlists by subject',
    description,
    active: 'workspaces',
    body,
    jsonLd: [collectionLd(site, baseUrl, path, 'INSAT MPI YouTube video library', description), mpiCrumbs(baseUrl, [['Videos', path]])],
  });
}

export function searchPage({ site }) {
  const baseUrl = site.url;
  const body = `${pageHeader({ title: 'Search the library', lead: 'Subjects, course files, videos and shared drives for every program.' })}
<div class="container page-body">
  <form class="search-box search-page" action="search" method="get" role="search" data-search-form>
    <label class="visually-hidden" for="search-page-q">Search subjects, resources, videos and drives</label>
    <span class="search-field">
      ${icon('search')}
      <input id="search-page-q" type="search" name="q" placeholder="Subject, exam, drive…" autocomplete="off" data-search-input>
      <button class="search-clear" type="button" aria-label="Clear search" data-search-clear hidden>${icon('x')}</button>
    </span>
    <button class="btn" type="submit">Search</button>
  </form>
  <noscript>
    <p class="search-status">Search needs JavaScript. You can <a href="${cleanUrl('index.html')}#workspaces">browse workspaces</a>, <a href="resources">MPI resources</a>, <a href="videos">videos</a> or <a href="drives">drives</a> instead.</p>
  </noscript>
  <p class="search-status" role="status" aria-live="polite" data-search-status></p>
  <div class="search-options" data-search-suggestions hidden>
    <span class="meta">Try</span>
    <button type="button" class="search-chip" data-search-suggestion="analyse">analyse</button>
    <button type="button" class="search-chip" data-search-suggestion="électrostatique">électrostatique</button>
    <button type="button" class="search-chip" data-search-suggestion="2025">2025</button>
    <button type="button" class="search-chip" data-search-suggestion="Gauss">Gauss</button>
  </div>
  <div class="search-options" role="group" aria-label="Filter results by type" data-search-filters hidden>
    <button type="button" class="search-chip" data-search-filter="all" aria-pressed="true">All</button>
    <button type="button" class="search-chip" data-search-filter="Workspace" aria-pressed="false">Workspaces</button>
    <button type="button" class="search-chip" data-search-filter="Subject" aria-pressed="false">Subjects</button>
    <button type="button" class="search-chip" data-search-filter="Resource" aria-pressed="false">Resources</button>
    <button type="button" class="search-chip" data-search-filter="Video" aria-pressed="false">Videos</button>
    <button type="button" class="search-chip" data-search-filter="Drive" aria-pressed="false">Drives</button>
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
    .map((item) => group({ id: `drives-${item.id}`, title: item.title, note: pluralize(item.items.length, 'drive'), body: driveLinkList(item.items) }))
    .join('\n');
  const archiveGroups = drives.archive.groups
    .map((item) => group({ id: `archive-${item.id}`, title: item.title, heading: 3, note: pluralize(item.items.length, 'link'), body: driveLinkList(item.items) }))
    .join('\n');

  const body = `${mpiHeader({ section: 'drives', title: 'MPI shared drives', lead: 'Google Drive and MEGA folders shared by MPI students over the years.' })}
<div class="container page-body">
${favoritesSection()}
${groups}
  <section class="archive" id="archive">
    <h2>${esc(drives.archive.title)}</h2>
    <p class="meta">${esc(drives.archive.note)}</p>
${archiveGroups}
  </section>
</div>`;

  return layout({
    site,
    baseUrl,
    path,
    title: 'MPI shared drives, 2018 to 2026',
    description,
    active: 'workspaces',
    body,
    scripts: '<script type="module" src="assets/js/favorites.js"></script>',
    jsonLd: [collectionLd(site, baseUrl, path, 'INSAT MPI shared drives', description), mpiCrumbs(baseUrl, [['Drives', path]])],
  });
}
