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

  function applyTheme(value) {
    theme = value === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#121a21' : '#830709';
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
      applyTheme(theme === 'dark' ? 'light' : 'dark');
      try {
        localStorage.setItem(key, theme);
      } catch {
        // The selected theme still applies for this page if storage is unavailable.
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) applyTheme(event.newValue);
    });
    const resync = () => {
      try {
        applyTheme(localStorage.getItem(key));
      } catch {
        applyTheme(theme);
      }
    };
    window.addEventListener('pageshow', resync);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) resync();
    });
  });
})();
