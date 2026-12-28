import { breadcrumb, driveLinkList, esc, externalLinkList, favoritesSection, pluralize, tagList } from '../components.mjs';
import { icon } from '../icons.mjs';
import { breadcrumbLd, collectionLd, layout } from '../layout.mjs';

export const fieldYears = (field) => field.group === 'preparatory' ? [1] : [2, 3, 4, 5];
export const fieldSections = ['drives', 'resources', 'videos'];

export const sectionCount = (field, year, section) =>
  section === 'resources'
    ? (field.subjects || []).filter((subject) => subject.year === year).reduce((sum, subject) => sum + (subject.links?.length || 0), 0)
    : field.libraries?.[year]?.[section]?.length || 0;
// Years and sections with something in them. Pages for the others are noindex and not in the sitemap.
export const yearSections = (field, year) => fieldSections.filter((section) => sectionCount(field, year, section));
export const contentYears = (field) =>
  fieldYears(field).filter((year) => field.subjects?.some((subject) => subject.year === year) || yearSections(field, year).length);

const pageLd = (site, path, title, description, crumbs) => [
  collectionLd(site, site.url, path, title, description),
  breadcrumbLd([['Home', ''], ...crumbs].map(([name, href]) => ({ name, url: new URL(href, site.url).href }))),
];

export const fieldYearPath = (field, year) => `fields/${field.id}/year-${year}.html`;

export function fieldPage({ site, field }) {
  const cards = fieldYears(field).map((year) => {
    const drives = sectionCount(field, year, 'drives');
    const subjects = (field.subjects || []).filter((subject) => subject.year === year).length;
    const counts = [drives && pluralize(drives, 'drive'), subjects && pluralize(subjects, 'subject')].filter(Boolean).join(' · ');
    return `<li><a class="field-link" href="${esc(field.id)}/year-${year}.html">
      <span class="feature-icon">${icon('book')}</span>
      <h3>Year ${year}</h3>
      <p>${counts || 'Drives and subjects coming soon'}</p>
      <span class="field-action">Open Year ${year} workspace ${icon('arrow-right')}</span>
    </a></li>`;
  }).join('\n');
  const path = `fields/${field.id}.html`;
  const body = `<div class="container">
    ${breadcrumb('../', [{ label: 'Home', href: 'index.html' }, { label: 'Workspaces', href: 'index.html#workspaces' }, { label: field.name }])}
    <header class="page-header">
      <p class="eyebrow">${field.group === 'preparatory' ? 'First year' : 'Engineering cycle'}</p>
      <h1>${esc(field.name)} Workspace</h1>
      <p class="lead"><span lang="fr">${esc(field.nameFr)}</span> (${esc(field.description)}). Choose your year to open its drives and subjects.</p>
    </header>
  </div>
  <div class="container page-body">
    <section><div class="section-head"><h2>Choose your year</h2></div>
      <ul class="field-grid">${cards}</ul>
    </section>
    <p class="back-link"><a href="../index.html#workspaces">${icon('arrow-left')} Back to workspaces</a></p>
  </div>`;
  const title = `${field.name} – ${field.nameFr}`;
  const description = `${field.nameFr} (${field.description}) at INSAT: drives shared by ${field.name} students, subjects and video playlists, by year.`;
  return layout({ site, baseUrl: site.url, path, root: '../', title, description, noindex: !contentYears(field).length,
    active: 'workspaces', body, jsonLd: pageLd(site, path, title, description, [[field.name, path]]) });
}

export const fieldSectionPath = (field, year, section) => `fields/${field.id}/year-${year}/${section}.html`;

const sectionDetails = {
  resources: { seoTitle: 'courses and past exams', unit: 'link', title: 'Files, exams & resources', icon: 'file', text: 'Course files, tutorials, exercises and past exams organized by subject.', cta: 'Browse resources' },
  videos: { seoTitle: 'videos and playlists', unit: 'playlist', title: 'YouTube library', icon: 'video', text: 'Videos and playlists to help you revise your subjects.', cta: 'Watch videos' },
  drives: { seoTitle: 'shared drives', unit: 'drive', title: 'Shared drives', icon: 'folder', text: 'Shared folders and study documents from students.', cta: 'Open drives' },
};

function renderSemesterGroups(subjects, render, headingLevel) {
  if (!subjects.some((subject) => subject.semester)) return render(subjects, false);
  const groups = [1, 2].map((semester) => {
    const items = subjects.filter((subject) => subject.semester === semester);
    return items.length ? `<section class="semester-group"><h${headingLevel}>Semester ${semester}</h${headingLevel}>
      ${render(items, true)}
    </section>` : '';
  });
  const ungrouped = subjects.filter((subject) => !subject.semester);
  if (ungrouped.length) groups.push(render(ungrouped, true));
  return groups.join('\n');
}
export function fieldYearPage({ site, field, year }) {
  const subjects = (field.subjects || []).map((subject, id) => ({ ...subject, id })).filter((subject) => subject.year === year);
  const features = fieldSections.map((section) => {
    const detail = sectionDetails[section];
    return `<a class="feature" href="year-${year}/${section}.html">
      <span class="feature-icon">${icon(detail.icon)}</span>
      <h3>${esc(detail.title)}</h3><p>${esc(detail.text)}</p>
      <span class="more">${esc(detail.cta)} ${icon('arrow-right')}</span>
    </a>`;
  }).join('\n');
  const hasFiles = sectionCount(field, year, 'resources') > 0;
  const others = yearSections(field, year);
  const renderCards = (items) => `<ul class="subject-grid">${items.map((subject) => !subject.links?.length ? `<li>
    <div class="subject-card" id="subject-${subject.id}">
      <h4>${esc(subject.title)}</h4>${hasFiles ? '<span class="meta">No files yet</span>' : ''}
      ${tagList(subject.tags)}
    </div>
  </li>` : `<li>
    <a class="subject-card" id="subject-${subject.id}" href="year-${year}/resources.html#subject-${subject.id}">
      <h4>${esc(subject.title)}</h4><span class="meta">${pluralize(subject.links.length, 'resource')}</span>
      ${tagList(subject.tags)}
      <span class="go">Open resources ${icon('arrow-right')}</span>
    </a>
  </li>`).join('\n')}</ul>`;
  const content = subjects.length ? renderSemesterGroups(subjects, renderCards, 3) : `<div class="placeholder-panel">
    <div><h3>Subjects coming soon</h3><p>Year ${year} subjects and resources will appear here when they are added.</p></div>
  </div>`;
  const path = fieldYearPath(field, year);
  const body = `<section class="hero"><div class="container">
    ${breadcrumb('../../', [{ label: 'Home', href: 'index.html' }, { label: field.name, href: `fields/${field.id}.html` }, { label: `Year ${year}` }])}
    <p class="eyebrow" lang="fr">${esc(field.nameFr)}</p>
    <h1 class="workspace-title">${esc(field.name)} Year ${year} Workspace</h1>
    <p class="lead">Shared drives, courses, tutorials and past exams for ${esc(field.name)} year ${year}.</p>
    <div class="actions">
      <a class="btn" href="year-${year}/drives.html">${icon('folder')} Open drives</a>
      ${sectionCount(field, year, 'videos') && !sectionCount(field, year, 'resources')
        ? `<a class="btn btn-secondary" href="year-${year}/videos.html">${icon('video')} Watch videos</a>`
        : `<a class="btn btn-secondary" href="year-${year}/resources.html">${icon('book')} Browse resources</a>`}
    </div>
  </div></section>
  <section class="section"><div class="container">
    <div class="section-head"><h2>Everything for your semester</h2><p>Three ways to find what you need: shared drives, course resources and videos.</p></div>
    <div class="feature-grid">${features}</div>
  </div></section>
  <section class="section section-alt"><div class="container">
    <div class="section-head"><h2>Browse ${esc(field.name)} subjects</h2><p>${!subjects.length || hasFiles ? `Explore the subjects for year ${year}.` : `No files have been added for these subjects yet.${others.length ? ` Try instead: ${others.map((section) => `<a href="year-${year}/${section}.html">${esc(sectionDetails[section].title)}</a>`).join(' · ')}.` : ''}`}</p></div>
    ${content}
    <p class="back-link"><a href="../${esc(field.id)}.html">${icon('arrow-left')} Back to ${esc(field.name)} years</a></p>
  </div></section>`;
  const title = `${field.name}${year} – ${field.nameFr}`;
  const counts = [[sectionCount(field, year, 'drives'), 'shared drive'], [subjects.length, 'subject'], [sectionCount(field, year, 'videos'), 'playlist']]
    .filter(([count]) => count).map(([count, unit]) => pluralize(count, unit)).join(', ');
  const description = `${field.name} year ${year} at INSAT (${field.nameFr}): ${counts || 'no drives or subjects have been added yet'}.`;
  return layout({ site, baseUrl: site.url, path, root: '../../', title, description, noindex: !contentYears(field).includes(year),
    active: 'workspaces', body,
    jsonLd: pageLd(site, path, title, description, [[field.name, `fields/${field.id}.html`], [`Year ${year}`, path]]) });
}

export function fieldSectionPage({ site, field, year, section }) {
  const detail = sectionDetails[section];
  const subjects = (field.subjects || []).map((subject, id) => ({ ...subject, id })).filter((subject) => subject.year === year);
  let content;
  if (section === 'resources' && subjects.length) {
    content = renderSemesterGroups(subjects, (items, grouped) => {
      const missing = items.filter((subject) => !subject.links?.length);
      return items.filter((subject) => subject.links?.length).map((subject) => `<section class="resource-section" id="subject-${subject.id}">
      <div class="section-title-row"><h${grouped ? 3 : 2}>${esc(subject.title)}</h${grouped ? 3 : 2}></div>
      ${tagList(subject.tags)}
      <div class="panel">${externalLinkList(subject.links)}</div>
    </section>`).join('\n') + (missing.length ? `<p class="meta">No files yet for: ${missing.map((subject) => esc(subject.title)).join(', ')}.</p>` : '');
    }, 2);
    const others = yearSections(field, year).map((other) => `<a href="${other}.html">${esc(sectionDetails[other].title)}</a>`);
    if (!sectionCount(field, year, 'resources')) content = `<div class="placeholder-panel">
      <div><h2>Coming soon</h2><p>No files have been added for these subjects yet.${others.length ? ` Try instead: ${others.join(' · ')}.` : ''}</p></div>
    </div>${content}`;
  } else {
    const items = field.libraries?.[year]?.[section] || [];
    const renderLibrary = (entries) => section === 'drives'
      ? `<div class="panel">${driveLinkList(entries)}</div>`
      : `<div class="panel">${externalLinkList(entries)}</div>`;
    content = items.length ? renderSemesterGroups(items, renderLibrary, 2) : `<div class="placeholder-panel">
      <div><h2>Coming soon</h2><p>${esc(detail.title)} for ${esc(field.name)} year ${year} will appear here when added.</p></div>
    </div>`;
  }
  const path = fieldSectionPath(field, year, section);
  const body = `<div class="container">
    ${breadcrumb('../../../', [{ label: 'Home', href: 'index.html' }, { label: field.name, href: `fields/${field.id}.html` },
      { label: `Year ${year}`, href: fieldYearPath(field, year) }, { label: detail.title }])}
    <header class="page-header"><p class="eyebrow">${esc(field.name)} · Year ${year}</p>
      <h1>${esc(detail.title)}</h1><p class="lead">${esc(detail.text)}</p>
    </header>
  </div>
  <div class="container page-body">${section === 'drives' ? favoritesSection() : ''}${content}
    <p class="back-link"><a href="../year-${year}.html">${icon('arrow-left')} Back to ${esc(field.name)} year ${year}</a></p>
  </div>`;
  const count = sectionCount(field, year, section);
  const title = `${field.name}${year} ${detail.seoTitle}`;
  const description = `${count ? pluralize(count, detail.unit) : `No ${detail.unit}s yet`} for ${field.name}${year} at INSAT (${field.nameFr}, year ${year}). ${detail.text}`;
  return layout({ site, baseUrl: site.url, path, root: '../../../', title, description, noindex: !count,
    active: 'workspaces', body,
    jsonLd: pageLd(site, path, title, description, [[field.name, `fields/${field.id}.html`], [`Year ${year}`, fieldYearPath(field, year)], [detail.title, path]]),
    scripts: section === 'drives' ? '<script type="module" src="../../../assets/js/favorites.js"></script>' : '' });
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
      return `<a class="category-link" href="resources.html#${esc(cat.id)}"><span class="category-name">${esc(cat.title)}</span><span class="count">${pluralize(count, 'subject')}</span></a>`;
    })
    .join('\n');

  const body = `<section class="hero">
  <div class="container">
    <p class="eyebrow">${esc(site.home.eyebrow)}</p>
    <h1>${esc(site.home.title)}</h1>
    <p class="lead">${esc(site.home.lead)}</p>
    <div class="actions">
      <a class="btn" href="drives.html">${icon('folder')} Open drives</a>
      <a class="btn btn-secondary" href="resources.html">${icon('book')} Browse resources</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <h2>Everything for your semester</h2>
      <p>Three ways to find what you need: shared drives, course resources and videos.</p>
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
      <div class="stat"><dt>Shared drives</dt><dd><strong>${stats.drives}</strong></dd></div>
      <div class="stat"><dt>Subjects</dt><dd><strong>${stats.subjects}</strong></dd></div>
      <div class="stat"><dt>Curated resources</dt><dd><strong>${stats.links}</strong></dd></div>
      <div class="stat"><dt>Videos &amp; playlists</dt><dd><strong>${videos.length}</strong></dd></div>
    </dl>
  </div>
</section>`;

  const title = 'MPI – Mathématiques, physique et informatique';
  const description = `First-year MPI at INSAT: ${stats.drives} shared drives, ${stats.subjects} subjects with courses, exercises (TD) and past exams, and ${videos.length} videos.`;
  return layout({
    site,
    baseUrl,
    path: 'mpi.html',
    title,
    description,
    active: 'mpi',
    body,
    jsonLd: pageLd(site, 'mpi.html', title, description, [['MPI', 'mpi.html']]),
  });
}
