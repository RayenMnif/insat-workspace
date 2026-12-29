import { findCloseMatches, findMatches } from './search-core.js';
import { loadIndex, resultItem } from './search-ui.js';

const toggle = document.querySelector('[data-search-toggle]');
const panel = document.querySelector('[data-search-panel]');
if (panel) initSiteSearch();

const toTop = document.querySelector('[data-to-top]');
if (toTop) initToTop();

function initToTop() {
  // An invisible marker at the top of the page tells when the reader has scrolled past it, without a scroll listener.
  const marker = document.createElement('div');
  marker.className = 'to-top-marker';
  marker.setAttribute('aria-hidden', 'true');
  document.body.prepend(marker);
  new IntersectionObserver(([entry]) => toTop.classList.toggle('is-visible', !entry.isIntersecting)).observe(marker);

  toTop.addEventListener('click', () => {
    // The style sheet decides between smooth and instant, following the reduced motion setting.
    window.scrollTo({ top: 0 });
    document.querySelector('.brand')?.focus({ preventScroll: true });
  });

  // Keep clear of a result bar that sticks to the bottom of small screens.
  const bar = document.querySelector('[data-bottom-bar]');
  if (bar) new ResizeObserver(() => toTop.style.setProperty('--bottom-bar', `${bar.offsetHeight}px`)).observe(bar);
}

function initSiteSearch() {
  // The home page has no toggle: its search field is always visible.
  const inline = !toggle;
  const input = panel.querySelector('[data-site-search-input]');
  const resultsEl = panel.querySelector('[data-site-search-results]');
  const statusEl = panel.querySelector('[data-site-search-status]');
  const listEl = panel.querySelector('[data-site-search-list]');
  const moreEl = panel.querySelector('[data-site-search-more]');
  const root = panel.dataset.searchRoot || '';
  const MAX_RESULTS = 6;
  let entries = null;
  let loading = false;
  let loadError = false;

  function prefetchIndex() {
    if (entries || loading) return;
    loading = true;
    loadError = false;
    loadIndex(root)
      .then((data) => {
        entries = data;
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
    if (inline) {
      if (open) input.focus();
      else resultsEl.hidden = true;
      return;
    }
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      prefetchIndex();
      input.focus();
    }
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
    const exact = findMatches(entries, query);
    const matches = exact.length ? exact : findCloseMatches(entries, query);
    listEl.replaceChildren();
    if (matches.length === 0) {
      statusEl.textContent = `No results for “${query}”.`;
      moreEl.hidden = true;
      return;
    }
    const total = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
    statusEl.textContent = exact.length ? `${total} for “${query}”` : `Nothing matches “${query}” exactly. ${total} with a similar spelling:`;
    const fragment = document.createDocumentFragment();
    for (const { entry } of matches.slice(0, MAX_RESULTS)) fragment.append(resultItem(entry, query, root));
    listEl.append(fragment);
    moreEl.hidden = false;
    moreEl.href = `${root}search?q=${encodeURIComponent(query)}`;
    moreEl.textContent =
      matches.length > MAX_RESULTS
        ? `View all ${matches.length} results`
        : 'Open the full search page';
  }

  toggle?.addEventListener('click', (event) => {
    event.preventDefault();
    setOpen(panel.hidden);
  });

  const refresh = () => {
    prefetchIndex();
    renderResults();
  };
  input.addEventListener('input', refresh);
  if (inline) input.addEventListener('focus', refresh);

  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const stops = [input, ...resultsEl.querySelectorAll('a[href]')].filter((el) => el.offsetParent);
    const next = stops[stops.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!next || !stops.includes(document.activeElement)) return;
    event.preventDefault();
    next.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      // Focus first: focusing the inline field shows its results again.
      if (!inline) toggle.focus();
      else if (panel.contains(document.activeElement)) input.focus();
      setOpen(false);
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
    if (!panel.hidden && !panel.contains(event.target) && !toggle?.contains(event.target)) {
      setOpen(false);
    }
  });
}
