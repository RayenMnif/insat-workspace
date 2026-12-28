import { esc, favoritesSection, NEW_TAB, pluralize } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout, websiteLd } from '../layout.mjs';
import { contentYears, fieldYears, sectionCount } from './workspace.mjs';

const fieldHref = (field) => (field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`);

export function homePage({ site, fields, drives }) {
  const mpiDrives = [...drives.groups, ...drives.archive.groups].reduce((sum, group) => sum + group.items.length, 0);
  const status = (field) => {
    const count = field.id === 'mpi' ? mpiDrives : fieldYears(field).reduce((sum, year) => sum + sectionCount(field, year, 'drives'), 0);
    if (count) return pluralize(count, 'drive');
    return contentYears(field).length ? 'Library available' : '';
  };
  const cards = (group) =>
    fields
      .filter((field) => field.group === group)
      .map(
        (field) => `
    <li><a class="field-link" href="${fieldHref(field)}">
      <div class="field-head">
        <h3>${esc(field.name)}</h3>
        <span class="field-status ${status(field) ? 'is-ready' : ''}">${status(field) || 'Coming soon'}</span>
      </div>
      <p class="field-description"><span class="field-name-fr" lang="fr">${esc(field.nameFr)}</span>${esc(field.description)}</p>
      <span class="field-action">Open workspace ${icon('arrow-right')}</span>
    </a></li>`
      )
      .join('\n');

  const body = `<section class="portal-hero">
    <div class="container portal-hero-inner">
      <p class="eyebrow">INSAT · Student resource hub</p>
      <h1>INSAT Workspaces</h1>
      <p class="lead">Google Drive and MEGA folders shared by INSAT students, with courses, past exams and videos for your program.</p>
      <div class="actions">
        <a class="btn" href="#workspaces">Explore workspaces ${icon('arrow-right')}</a>
        <a class="btn btn-secondary" href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')} View on GitHub${NEW_TAB}</a>
      </div>
    </div>
  </section>
  <div class="container home-favorites">${favoritesSection()}</div>
  <section class="section" id="workspaces">
    <div class="container">
      <div class="section-head"><p class="eyebrow">Programs</p><h2>Choose your workspace</h2><p>Select your field to open its drives, subjects and videos.</p></div>
      <div class="field-group">
        <div class="field-group-head"><h3>First year</h3><span>MPI · CBA</span></div>
        <ul class="field-grid first-year">${cards('preparatory')}</ul>
      </div>
      <div class="field-group">
        <div class="field-group-head"><h3>Engineering cycle</h3><span>2nd–5th year</span></div>
        <ul class="field-grid">${cards('engineering')}</ul>
      </div>
    </div>
  </section>`;

  return layout({
    site,
    baseUrl: site.url,
    path: 'index.html',
    title: 'INSAT shared drives, courses and past exams',
    description: site.description,
    active: 'home',
    body,
    scripts: '<script type="module" src="assets/js/favorites.js"></script>',
    jsonLd: [websiteLd(site, site.url)],
  });
}
