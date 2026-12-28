import { FAVORITES_KEY, parseFavorites, refreshTitles, sourceName, toggleFavorite } from './favorites-core.js';
import { makeIcon } from './search-ui.js';

(function () {
  const rows = document.querySelectorAll('[data-favorite-url]');
  const section = document.querySelector('[data-favorites-section]');
  if (!rows.length && !section) return;
  const list = document.querySelector('[data-favorites-list]');
  const count = document.querySelector('[data-favorites-count]');
  const titles = Object.fromEntries([...rows].map((row) => [row.dataset.favoriteUrl, row.dataset.favoriteTitle]));
  let favorites = refreshTitles(load(), titles);

  function load() {
    try {
      return parseFavorites(localStorage.getItem(FAVORITES_KEY));
    } catch {
      return {};
    }
  }

  function save() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Favorites still apply for this page if storage is unavailable.
    }
  }

  function makeStarButton(url, title, active) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'star-toggle';
    button.dataset.favoriteToggle = '';
    button.dataset.favoriteUrl = url;
    button.dataset.favoriteTitle = title;
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', `${active ? 'Remove' : 'Add'} ${title} ${active ? 'from' : 'to'} favorites`);
    button.title = active ? 'Remove from favorites' : 'Add to favorites';
    button.append(makeIcon('star'));
    return button;
  }

  function renderRows() {
    for (const row of rows) {
      const button = row.querySelector('[data-favorite-toggle]');
      if (!button) continue;
      const url = row.dataset.favoriteUrl;
      const title = row.dataset.favoriteTitle || 'drive';
      const active = Boolean(favorites[url]);
      button.hidden = false;
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', `${active ? 'Remove' : 'Add'} ${title} ${active ? 'from' : 'to'} favorites`);
      button.title = active ? 'Remove from favorites' : 'Add to favorites';
    }
  }

  function renderList() {
    if (!section || !list) return;
    const entries = Object.entries(favorites);
    section.hidden = entries.length === 0;
    if (count) count.textContent = `${entries.length} ${entries.length === 1 ? 'drive' : 'drives'}`;
    list.replaceChildren();
    for (const [url, title] of entries) {
      const li = document.createElement('li');
      li.className = 'drive-item';
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const text = document.createElement('span');
      text.textContent = title;
      const source = document.createElement('span');
      source.className = 'link-source';
      source.textContent = sourceName(url);
      const hint = document.createElement('span');
      hint.className = 'visually-hidden';
      hint.textContent = ' (opens in new tab)';
      link.append(text, source, hint);
      li.append(link, makeStarButton(url, title, true));
      list.append(li);
    }
  }

  function render() {
    renderRows();
    renderList();
  }

  function toggle(url, title) {
    favorites = toggleFavorite(favorites, url, title);
    save();
    render();
  }

  for (const row of rows) {
    const button = row.querySelector('[data-favorite-toggle]');
    if (!button) continue;
    button.addEventListener('click', () => toggle(row.dataset.favoriteUrl, row.dataset.favoriteTitle || 'drive'));
  }

  if (list) {
    list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-favorite-toggle]');
      if (!button) return;
      const index = [...list.children].indexOf(button.closest('li'));
      toggle(button.dataset.favoriteUrl, button.dataset.favoriteTitle || 'drive');
      const remaining = list.children[Math.min(index, list.children.length - 1)] || rows[0];
      remaining?.querySelector('[data-favorite-toggle]')?.focus();
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== FAVORITES_KEY && event.key !== null) return;
    favorites = refreshTitles(load(), titles);
    render();
  });

  render();
})();
