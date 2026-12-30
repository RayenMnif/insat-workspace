(function () {
  const key = 'insat-color-theme';
  const root = document.documentElement;
  let theme = 'light';
  let button;

  function updateControl() {
    if (!button) return;
    const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  // Cross-fades the whole page where the browser can, and switches at once otherwise.
  function animate(update) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }
    // Clicking again, or leaving the tab, skips the animation. That is not an error.
    document.startViewTransition(update).ready.catch(() => {});
  }

  function applyTheme(value) {
    theme = value === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#14191d' : '#830709';
    updateControl();
  }

  try {
    applyTheme(localStorage.getItem(key));
  } catch {
    applyTheme('light');
  }

  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.hidden = false;
    updateControl();
    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      animate(() => applyTheme(theme));
      // The study character's window follows.
      document.dispatchEvent(new CustomEvent('insat-theme-switch', { detail: theme }));
      try {
        localStorage.setItem(key, theme);
      } catch {
        // The selected theme still applies for this page if storage is unavailable.
      }
    });
    const resync = () => {
      try {
        applyTheme(localStorage.getItem(key));
      } catch {
        applyTheme(theme);
      }
    };
    window.addEventListener('storage', (event) => {
      if (event.key === key) applyTheme(event.newValue);
      else if (event.key === null) resync();
    });
    window.addEventListener('pageshow', resync);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) resync();
    });
  });
})();
