import { icon } from './icons.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);

export const EXT = icon('external');
export const NEW_TAB = '<span class="visually-hidden"> (opens in new tab)</span>';

export const pluralize = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`;

export function newIssueUrl(repoUrl, template, title) {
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

export function driveLinkList(items) {
  const rows = items
    .map(
      (item) =>
        `<li class="drive-item" data-favorite-url="${esc(item.url)}" data-favorite-title="${esc(item.title)}"><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(item.title)}</span>${EXT}${NEW_TAB}</a><button class="star-toggle" type="button" aria-pressed="false" hidden data-favorite-toggle>${icon('star')}</button></li>`
    )
    .join('\n');
  return `<ul class="link-list">\n${rows}\n</ul>`;
}

export function videoCard(video, { root = '', heading = 2, loading = 'lazy' } = {}) {
  return `<li>
  <a class="video-card" href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">
    <span class="video-media">
      <img src="${esc(root + video.thumb)}" alt="" width="480" height="270" loading="${loading}" decoding="async" draggable="false">
      <span class="play-badge">${icon('play-fill')}</span>
    </span>
    <div class="video-body">
      <p class="video-tag">${esc(video.subject)}</p>
      <h${heading}>${esc(video.title)}</h${heading}>
      <span class="video-watch">Watch on YouTube ${icon('external')}${NEW_TAB}</span>
    </div>
  </a>
</li>`;
}

export function favoritesSection() {
  return `<section class="favorites-section" data-favorites-section hidden aria-labelledby="favorites-title">
  <div class="section-title-row">
    <h2 id="favorites-title">Favorites</h2>
    <span class="count-badge" data-favorites-count></span>
  </div>
  <div class="panel">
    <ul class="link-list" data-favorites-list></ul>
  </div>
</section>`;
}

export function tagList(tags, className = '') {
  if (!Array.isArray(tags) || tags.length === 0) return '';
  const items = tags.map((tag) => `<li class="tag">${esc(tag)}</li>`).join('');
  return `<ul class="tag-list${className ? ` ${className}` : ''}" aria-label="Subject tags">${items}</ul>`;
}

export function breadcrumb(root, items) {
  const rows = items
    .map((item) =>
      item.href
        ? `<li><a href="${esc(root + item.href)}">${esc(item.label)}</a></li>`
        : `<li aria-current="page">${esc(item.label)}</li>`
    )
    .join('');
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${rows}</ol></nav>`;
}
