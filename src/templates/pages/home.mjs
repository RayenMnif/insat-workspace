import { directoryRow, esc, favoritesSection, group, pluralize, siteSearchForm } from '../components.mjs';
import { PROGRAM_ICONS } from '../icons.mjs';
import { layout, websiteLd } from '../layout.mjs';
import { contentYears, fieldYears, sectionCount } from './workspace.mjs';

// These programs share one colour in the list; the others share the site accent.
const CHEMISTRY_BIOLOGY = ['cba', 'ch', 'bio'];

const fieldHref = (field) => (field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`);

export function homePage({ site, fields, drives }) {
  const mpiDrives = [...drives.groups, ...drives.archive.groups].reduce((sum, item) => sum + item.items.length, 0);
  const status = (field) => {
    const count = field.id === 'mpi' ? mpiDrives : fieldYears(field).reduce((sum, year) => sum + sectionCount(field, year, 'drives'), 0);
    if (count) return pluralize(count, 'drive');
    return contentYears(field).length ? 'Library available' : 'No drives yet';
  };
  const rows = (cycle) =>
    `<ul class="directory">${fields
      .filter((field) => field.group === cycle)
      .map((field) =>
        directoryRow({
          href: fieldHref(field),
          icon: PROGRAM_ICONS[field.id],
          code: field.name,
          title: field.nameFr,
          lang: 'fr',
          text: field.description,
          meta: [status(field)],
          green: CHEMISTRY_BIOLOGY.includes(field.id),
        })
      )
      .join('\n')}</ul>`;

  const body = `<div class="masthead">
    <div class="container">
      <div class="masthead-text">
        <h1>Shared drives, courses and past exams for INSAT students</h1>
        <p class="lead">${esc(site.home.intro)}</p>
        ${siteSearchForm('')}
      </div>
      <img class="masthead-logo" src="assets/img/insat-logo-large.webp" alt="" width="440" height="440" loading="lazy" draggable="false">
    </div>
  </div>
  <div class="container page-body" id="workspaces">
    ${favoritesSection()}
    ${group({ title: 'First year', note: 'Preparatory cycle', body: rows('preparatory') })}
    ${group({ title: 'Years 2 to 5', note: 'Engineering cycle', body: rows('engineering') })}
  </div>`;

  return layout({
    site,
    baseUrl: site.url,
    path: 'index.html',
    title: 'INSAT shared drives, courses and past exams',
    description: site.description,
    active: 'workspaces',
    body,
    scripts: '<script type="module" src="assets/js/favorites.js"></script>',
    showHeaderSearch: false,
    jsonLd: [websiteLd(site, site.url)],
  });
}
