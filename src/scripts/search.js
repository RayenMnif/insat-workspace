import { findCloseMatches, findMatches } from './search-core.js';
import { isSearchShortcut, loadIndex, resultItem } from './search-ui.js';

(function () {
  const form = document.querySelector('[data-search-form]');
  const input = document.querySelector('[data-search-input]');
  const statusEl = document.querySelector('[data-search-status]');
  const listEl = document.querySelector('[data-search-results]');
  const clearBtn = document.querySelector('[data-search-clear]');
  const suggestionsEl = document.querySelector('[data-search-suggestions]');
  const filtersEl = document.querySelector('[data-search-filters]');
  if (!form || !input || !statusEl || !listEl) return;

  const UNAVAILABLE = 'Search is unavailable right now. Please try again later or browse the resources pages.';
  let entries = null;
  let loading = false;
  let loadError = false;
  let activeFilter = 'all';
  let urlTimer;

  function load() {
    if (entries || loading) return;
    loading = true;
    loadError = false;
    loadIndex()
      .then((data) => {
        entries = data;
      })
      .catch(() => {
        loadError = true;
      })
      .finally(() => {
        loading = false;
        render();
      });
  }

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

  function render() {
    const query = input.value.trim();
    listEl.replaceChildren();
    if (clearBtn) clearBtn.hidden = !input.value;
    if (suggestionsEl) suggestionsEl.hidden = true;
    if (filtersEl) filtersEl.hidden = true;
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
    if (filtersEl) {
      filtersEl.hidden = false;
      for (const button of filtersEl.querySelectorAll('[data-search-filter]')) {
        button.setAttribute('aria-pressed', String(button.dataset.searchFilter === activeFilter));
      }
    }
    const exact = findMatches(entries, query);
    const allMatches = exact.length ? exact : findCloseMatches(entries, query);
    const matches = activeFilter === 'all' ? allMatches : allMatches.filter(({ entry }) => entry.type === activeFilter);
    if (matches.length === 0) {
      statusEl.textContent =
        allMatches.length > 0
          ? `No ${activeFilter.toLowerCase()} results for “${query}”. Choose All to see ${allMatches.length} ${allMatches.length === 1 ? 'result' : 'results'}.`
          : `No results for “${query}”. Try a simpler word or one of these:`;
      if (allMatches.length === 0 && suggestionsEl) suggestionsEl.hidden = false;
      return;
    }
    const total = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
    const scope = activeFilter === 'all' ? '' : ` in ${activeFilter.toLowerCase()}s`;
    statusEl.textContent = exact.length
      ? `${total} for “${query}”${scope}`
      : `Nothing matches “${query}” exactly. ${total} with a similar spelling${scope}:`;
    const fragment = document.createDocumentFragment();
    for (const { entry } of matches) fragment.append(resultItem(entry, query));
    listEl.append(fragment);
  }

  function runQuery(query) {
    input.value = query;
    render();
    updateUrl(query);
  }

  input.addEventListener('input', () => {
    load();
    render();
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => updateUrl(input.value.trim()), 300);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(urlTimer);
    updateUrl(input.value.trim());
    load();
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
      activeFilter = 'all';
      runQuery(button.dataset.searchSuggestion);
      input.focus();
    });
  }

  if (filtersEl) {
    filtersEl.addEventListener('click', (event) => {
      const button = event.target.closest('[data-search-filter]');
      if (!button) return;
      activeFilter = button.dataset.searchFilter;
      render();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!isSearchShortcut(event)) return;
    event.preventDefault();
    input.focus();
  });

  const initial = new URLSearchParams(window.location.search).get('q') || '';
  input.value = initial;
  render();

  load();
})();
