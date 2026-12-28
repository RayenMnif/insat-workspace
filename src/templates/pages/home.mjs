import { esc, NEW_TAB } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout, websiteLd } from '../layout.mjs';

const fieldHref = (field) => (field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`);

export function homePage({ site, fields }) {
  const cards = (group) =>
    fields
      .filter((field) => field.group === group)
      .map(
        (field) => `
    <li><a class="field-link" href="${fieldHref(field)}">
      <div class="field-head">
        <h3>${esc(field.name)}</h3>
        <span class="field-status ${field.available ? 'is-ready' : ''}">${field.available ? 'Library available' : 'Coming soon'}</span>
      </div>
      <p class="field-description">${esc(field.description)}</p>
      <span class="field-action">Open workspace ${icon('arrow-right')}</span>
    </a></li>`
      )
      .join('\n');

  const body = `<section class="portal-hero">
    <div class="container portal-hero-inner">
      <p class="eyebrow">INSAT · Student resource hub</p>
      <h1>INSAT Workspaces</h1>
      <p class="lead">Find your field, explore your subjects and keep your study resources together. A student-built workspace for every INSAT program.</p>
      <div class="actions">
        <a class="btn" href="#workspaces">Explore workspaces ${icon('arrow-right')}</a>
        <a class="btn btn-secondary" href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')} View on GitHub${NEW_TAB}</a>
      </div>
    </div>
  </section>
  <section class="section" id="workspaces">
    <div class="container">
      <div class="section-head"><p class="eyebrow">Programs</p><h2>Choose your workspace</h2><p>Select your field to explore its subjects and resources.</p></div>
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
    title: '',
    description: site.description,
    active: 'home',
    body,
    jsonLd: [websiteLd(site, site.url)],
  });
}
