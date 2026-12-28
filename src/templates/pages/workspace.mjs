import { breadcrumb, esc, externalLinkList, pluralize } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout, websiteLd } from '../layout.mjs';

const fieldHref = (field) => (field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`);

export const fieldYears = (field) => field.group === 'preparatory' ? [1] : [2, 3, 4, 5];
export const fieldYearPath = (field, year) => `fields/${field.id}/year-${year}.html`;

export function fieldPage({ site, field }) {
  const cards = fieldYears(field).map((year) => {
    const count = (field.subjects || []).filter((subject) => subject.year === year).length;
    return `<li><a class="field-card" href="${esc(field.id)}/year-${year}.html">
      <span class="field-icon">${icon('book')}</span>
      <h3>Year ${year}</h3>
      <p>${count ? pluralize(count, 'subject') : 'Subject list coming soon'}</p>
      <span class="field-action">Open Year ${year} workspace ${icon('arrow-right')}</span>
    </a></li>`;
  }).join('\n');
  const path = `fields/${field.id}.html`;
  const body = `<div class="container">
    ${breadcrumb('../', [{ label: 'Home', href: 'index.html' }, { label: 'Workspaces', href: 'index.html#workspaces' }, { label: field.name }])}
    <header class="page-header">
      <p class="eyebrow">${field.group === 'preparatory' ? 'First year' : 'Engineering cycle'}</p>
      <h1>${esc(field.name)} Workspace</h1>
      <p class="lead">Choose your year to open its subject library.</p>
    </header>
  </div>
  <div class="container page-body">
    <section><div class="section-head"><h2>Choose your year</h2></div>
      <ul class="field-grid">${cards}</ul>
    </section>
    <p class="back-link"><a href="../index.html#workspaces">${icon('arrow-left')} Back to workspaces</a></p>
  </div>`;
  return layout({ site, baseUrl: site.url, path, root: '../', title: `${field.name} Workspace`,
    description: `Choose a year in the INSAT ${field.name} workspace to explore subject lists, course materials, tutorials and past exam resources.`,
    active: 'workspaces', body });
}

export function fieldYearPage({ site, field, year }) {
  const subjects = (field.subjects || []).map((subject, id) => ({ ...subject, id })).filter((subject) => subject.year === year);
  const content = subjects.length ? `<ul class="subject-grid">${subjects.map((subject) => `<li class="panel" id="subject-${subject.id}">
    <h3>${esc(subject.title)}</h3>
    ${subject.links?.length ? externalLinkList(subject.links) : '<p class="meta">Resources coming soon.</p>'}
  </li>`).join('\n')}</ul>` : `<div class="placeholder-panel">
    <div><h3>Subjects coming soon</h3><p>Year ${year} subjects and resources will appear here when they are added.</p></div>
  </div>`;
  const path = fieldYearPath(field, year);
  const body = `<div class="container">
    ${breadcrumb('../../', [{ label: 'Home', href: 'index.html' }, { label: field.name, href: `fields/${field.id}.html` }, { label: `Year ${year}` }])}
    <header class="page-header"><p class="eyebrow">${esc(field.description)}</p>
      <h1>${esc(field.name)} Year ${year} Workspace</h1>
      <p class="lead">Courses, tutorials, practical work and past exams for ${esc(field.name)} year ${year}.</p>
    </header>
  </div>
  <div class="container page-body">
    <nav aria-label="Switch year"><ul class="toc">${fieldYears(field).map((item) => `<li><a href="year-${item}.html"${item === year ? ' aria-current="page"' : ''}>Year ${item}</a></li>`).join('')}</ul></nav>
    <section class="resource-section"><div class="section-title-row"><h2>Subjects</h2>
      <span class="count-badge">${subjects.length ? pluralize(subjects.length, 'subject') : 'Subject list pending'}</span>
    </div>${content}</section>
    <p class="back-link"><a href="../${esc(field.id)}.html">${icon('arrow-left')} Back to ${esc(field.name)} years</a></p>
  </div>`;
  return layout({ site, baseUrl: site.url, path, root: '../../', title: `${field.name} Year ${year} Workspace`,
    description: `Explore the INSAT ${field.name} year ${year} workspace for subjects, course materials, tutorials and past exam resources.`,
    active: 'workspaces', body });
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
      <a class="btn" href="resources.html">${icon('book')} Browse resources</a>
      <a class="btn btn-secondary" href="videos.html">${icon('video')} Watch videos</a>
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
      <div class="stat"><dt>Subjects</dt><dd><strong>${stats.subjects}</strong></dd></div>
      <div class="stat"><dt>Curated resources</dt><dd><strong>${stats.links}</strong></dd></div>
      <div class="stat"><dt>Videos &amp; playlists</dt><dd><strong>${videos.length}</strong></dd></div>
      <div class="stat"><dt>Shared drives</dt><dd><strong>${stats.drives}</strong></dd></div>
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
