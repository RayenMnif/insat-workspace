import { sourceName } from '../scripts/favorites-core.js';
import { icon } from './icons.mjs';
import { cleanUrl } from './url.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);

export const NEW_TAB = '<span class="visually-hidden"> (opens in new tab)</span>';

export const pluralize = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`;

export function newIssueUrl(repoUrl, template) {
  const url = new URL(`${repoUrl.replace(/\/$/, '')}/issues/new`);
  url.searchParams.set('template', template);
  return url.href;
}

// The top of every page: where you are, what it is, and the pages beside it. `lead` is HTML.
export function pageHeader({ root = '', crumbs = [], title, lang = '', lead = '', tabs = [], tabsLabel = '' }) {
  const path = crumbs.map((item) => `<li><a href="${esc(root + cleanUrl(item.href))}">${esc(item.label)}</a></li>`).join('');
  const links = tabs
    .map((tab) => `<li><a href="${esc(root + cleanUrl(tab.href))}"${tab.current ? ' aria-current="page"' : ''}>${esc(tab.label)}</a></li>`)
    .join('');
  return `<div class="page-header${links ? ' has-tabs' : ''}"><div class="container">
  ${path ? `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${path}</ol></nav>` : ''}
  <h1${lang ? ` lang="${lang}"` : ''}>${esc(title)}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  ${links ? `<nav class="tabs" aria-label="${esc(tabsLabel)}"><ul>${links}</ul></nav>` : ''}
</div></div>`;
}

// One block of a page: its heading and count on the left, its content on the right.
export function group({ id = '', title, heading = 2, note = '', body }) {
  return `<section class="group"${id ? ` id="${esc(id)}"` : ''}>
  <div class="group-head"><h${heading}>${esc(title)}</h${heading}>${note ? `<p class="meta">${esc(note)}</p>` : ''}</div>
  <div class="group-body">
${body}
  </div>
</section>`;
}

const linkRow = (item, source) =>
  `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(item.title)}</span>${source ? `<span class="link-source">${esc(sourceName(item.url))}</span>` : ''}${NEW_TAB}</a>`;

export function externalLinkList(items, { source = true } = {}) {
  return `<ul class="link-list">\n${items.map((item) => `<li>${linkRow(item, source)}</li>`).join('\n')}\n</ul>`;
}

export function driveLinkList(items) {
  const rows = items
    .map(
      (item) =>
        `<li class="drive-item" data-favorite-url="${esc(item.url)}" data-favorite-title="${esc(item.title)}">${linkRow(item, true)}<button class="star-toggle" type="button" aria-pressed="false" hidden data-favorite-toggle>${icon('star')}</button></li>`
    )
    .join('\n');
  return `<ul class="link-list">\n${rows}\n</ul>`;
}

// One line of a directory: optional icon (in a circle when it stands for a program) and short code, name with details under it, and what is inside.
export function directoryRow({ href, icon: name = '', code = '', title, lang = '', text = '', meta = [], empty = false, green = false }) {
  return `<li><a class="directory-row${empty ? ' is-empty' : ''}${green ? ' is-green' : ''}" href="${esc(href)}">
  ${name && code ? `<span class="directory-badge">${icon(name)}</span>` : name ? icon(name, 'directory-icon') : ''}
  ${code ? `<span class="directory-code">${esc(code)}</span>` : ''}
  <span class="directory-main"><strong${lang ? ` lang="${lang}"` : ''}>${esc(title)}</strong>${text ? `<span>${esc(text)}</span>` : ''}</span>
  <span class="directory-meta">${meta.filter(Boolean).map((line) => `<span>${esc(line)}</span>`).join('')}</span>
</a></li>`;
}

export function videoCard(video, { root = '', heading = 3, label = '', loading = 'lazy' } = {}) {
  return `<li>
  <a class="video-card" href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">
    <img src="${esc(root + video.thumb)}" alt="" width="480" height="270" loading="${loading}" decoding="async" draggable="false">
    <span class="video-text"><h${heading}>${esc(video.title)}${NEW_TAB}</h${heading}>${label ? `<p class="meta">${esc(label)}</p>` : ''}</span>
  </a>
</li>`;
}

export function favoritesSection() {
  return `<section class="group" data-favorites-section hidden aria-labelledby="favorites-title">
  <div class="group-head"><h2 id="favorites-title">Favorites</h2><p class="meta" data-favorites-count></p></div>
  <div class="group-body"><ul class="link-list" data-favorites-list></ul></div>
</section>`;
}

export function emptyState({ title, text, href, action }) {
  return `<div class="empty-state">
  <h2>${esc(title)}</h2>
  <p>${esc(text)}</p>
  <a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(action)}${NEW_TAB}</a>
</div>`;
}

// site.js fills the results as you type; without it the form opens the search page.
export function siteSearchForm(root, { hidden = false } = {}) {
  return `<form class="site-search" id="site-search-panel" action="${root}search" method="get" role="search" data-search-panel data-search-root="${root}"${hidden ? ' hidden' : ''}>
  <div class="search-box">
    <label class="visually-hidden" for="site-search">Search subjects, resources, videos and drives</label>
    <span class="search-field">
      ${icon('search')}
      <input id="site-search" type="search" name="q" placeholder="Subject, exam, drive…" autocomplete="off" data-site-search-input>
    </span>
    <button class="btn" type="submit">Search</button>
  </div>
  <div class="site-search-results" data-site-search-results hidden>
    <p class="site-search-status" role="status" aria-live="polite" data-site-search-status></p>
    <ul class="site-search-list" data-site-search-list></ul>
    <a class="site-search-more" href="${root}search" data-site-search-more hidden></a>
  </div>
</form>`;
}
