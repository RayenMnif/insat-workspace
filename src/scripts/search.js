import { findMatches, highlightSegments, indexEntry } from './search-core.js';

(function () {
  const form = document.querySelector('[data-search-form]');
  const input = document.querySelector('[data-search-input]');
  const statusEl = document.querySelector('[data-search-status]');
  const listEl = document.querySelector('[data-search-results]');
  const clearBtn = document.querySelector('[data-search-clear]');
  const suggestionsEl = document.querySelector('[data-search-suggestions]');
  if (!form || !input || !statusEl || !listEl) return;

  const TYPE_ICON = { Workspace: 'folder', Subject: 'book', Resource: 'file', Video: 'video', Drive: 'folder' };
  const UNAVAILABLE = 'Search is unavailable right now. Please try again later or browse the resources pages.';
  const indexUrl = 'assets/search-index.json';
  let entries = null;
  let loadError = false;
  let urlTimer;

  function updateUrl(query) {
    try {
      const url = new URL(window.location.href);
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    } catch {
      // Ignore history errors (for example when opened from file://).
    }
  }

  function setHighlighted(el, text, query) {
    for (const segment of highlightSegments(text, query)) {
      if (segment.match) {
        const mark = document.createElement('mark');
        mark.textContent = segment.text;
        el.append(mark);
      } else {
        el.append(segment.text);
      }
    }
  }

  function makeIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function addResult(entry, query) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'search-result';
    link.href = entry.url;
    if (entry.external) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }

    const icon = document.createElement('span');
    icon.className = 'result-icon';
    icon.append(makeIcon(TYPE_ICON[entry.type] || 'file'));

    const content = document.createElement('span');
    content.className = 'result-content';
    const title = document.createElement('span');
    title.className = 'result-title';
    setHighlighted(title, entry.title, query);
    const meta = document.createElement('span');
    meta.className = 'result-meta';
    const type = document.createElement('span');
    type.className = 'result-type';
    type.textContent = entry.type;
    meta.append(type);
    const metaText = document.createElement('span');
    setHighlighted(metaText, entry.meta, query);
    meta.append(metaText);
    content.append(title, meta);

    const arrow = makeIcon(entry.external ? 'external' : 'arrow-right');
    arrow.classList.add('result-arrow');
    link.append(icon, content, arrow);

    if (entry.external) {
      const hint = document.createElement('span');
      hint.className = 'visually-hidden';
      hint.textContent = ' (opens in new tab)';
      link.append(hint);
    }
    li.append(link);
    return li;
  }

  function render() {
    const query = input.value.trim();
    listEl.replaceChildren();
    if (clearBtn) clearBtn.hidden = !input.value;
    if (suggestionsEl) suggestionsEl.hidden = true;
    if (!query) {
      statusEl.textContent = loadError
        ? UNAVAILABLE
        : entries
          ? `Search ${entries.length} workspaces, subjects, resources, videos and drives.`
          : 'Loading search…';
      if (suggestionsEl && entries) suggestionsEl.hidden = false;
      return;
    }
    if (!entries) {
      statusEl.textContent = loadError ? UNAVAILABLE : 'Loading search…';
      return;
    }
    const matches = findMatches(entries, query);
    if (matches.length === 0) {
      statusEl.textContent = `No results for “${query}”. Try a simpler word or one of these:`;
      if (suggestionsEl) suggestionsEl.hidden = false;
      return;
    }
    statusEl.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} for “${query}”`;
    const fragment = document.createDocumentFragment();
    for (const { entry } of matches) fragment.append(addResult(entry, query));
    listEl.append(fragment);
  }

  function runQuery(query) {
    input.value = query;
    render();
    updateUrl(query);
  }

  input.addEventListener('input', () => {
    render();
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => updateUrl(input.value.trim()), 300);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(urlTimer);
    updateUrl(input.value.trim());
    render();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearTimeout(urlTimer);
      runQuery('');
      input.focus();
    });
  }

  if (suggestionsEl) {
    suggestionsEl.addEventListener('click', (event) => {
      const button = event.target.closest('[data-search-suggestion]');
      if (!button) return;
      clearTimeout(urlTimer);
      runQuery(button.dataset.searchSuggestion);
      input.focus();
    });
  }

  const initial = new URLSearchParams(window.location.search).get('q') || '';
  input.value = initial;
  render();

  fetch(indexUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      entries = data.map(indexEntry);
      render();
    })
    .catch(() => {
      loadError = true;
      render();
    });
})();
