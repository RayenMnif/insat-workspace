import { findMatches, highlightSegments, indexEntry } from './search-core.js';

const toggle = document.querySelector('[data-search-toggle]');
const panel = document.querySelector('[data-search-panel]');
if (toggle && panel) initHeaderSearch();

function initHeaderSearch() {
  const input = panel.querySelector('[data-site-search-input]');
  const resultsEl = panel.querySelector('[data-site-search-results]');
  const statusEl = panel.querySelector('[data-site-search-status]');
  const listEl = panel.querySelector('[data-site-search-list]');
  const moreEl = panel.querySelector('[data-site-search-more]');
  const root = panel.dataset.searchRoot || '';
  const TYPE_ICON = { Workspace: 'folder', Subject: 'book', Resource: 'file', Video: 'video', Drive: 'folder' };
  const MAX_RESULTS = 6;
  let entries = null;
  let loading = false;
  let loadError = false;

  function prefetchIndex() {
    if (entries || loading || loadError) return;
    loading = true;
    fetch(`${root}assets/search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        entries = data.map(indexEntry);
      })
      .catch(() => {
        loadError = true;
      })
      .finally(() => {
        loading = false;
        if (!panel.hidden) renderResults();
      });
  }

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      prefetchIndex();
      if (input) input.focus();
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

  function addResult(entry, query) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'search-result search-result-compact';
    link.href = entry.external ? entry.url : `${root}${entry.url}`;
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
    li.append(link);
    return li;
  }

  function renderResults() {
    const query = input.value.trim();
    if (!query) {
      resultsEl.hidden = true;
      return;
    }
    resultsEl.hidden = false;
    if (loadError) {
      statusEl.textContent = 'Search is unavailable right now. Press Enter to try the search page.';
      listEl.replaceChildren();
      moreEl.hidden = true;
      return;
    }
    if (!entries) {
      statusEl.textContent = 'Loading search…';
      listEl.replaceChildren();
      moreEl.hidden = true;
      return;
    }
    const matches = findMatches(entries, query);
    listEl.replaceChildren();
    if (matches.length === 0) {
      statusEl.textContent = `No results for “${query}”.`;
      moreEl.hidden = true;
      return;
    }
    statusEl.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} for “${query}”`;
    const fragment = document.createDocumentFragment();
    for (const { entry } of matches.slice(0, MAX_RESULTS)) fragment.append(addResult(entry, query));
    listEl.append(fragment);
    moreEl.hidden = false;
    moreEl.href = `${root}search.html?q=${encodeURIComponent(query)}`;
    moreEl.textContent =
      matches.length > MAX_RESULTS
        ? `View all ${matches.length} results`
        : 'Open the full search page';
  }

  toggle.addEventListener('click', (event) => {
    event.preventDefault();
    setOpen(panel.hidden);
  });

  if (input) input.addEventListener('input', renderResults);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggle.focus();
      return;
    }
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if ((event.key === '/' && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      setOpen(true);
    }
  });

  document.addEventListener('click', (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) {
      setOpen(false);
    }
  });
}
