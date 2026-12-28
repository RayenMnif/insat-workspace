(function () {
  const key = 'insat-color-theme';
  const root = document.documentElement;
  let preference = 'system';

  function applyTheme(value) {
    preference = ['light', 'dark'].includes(value) ? value : 'system';
    if (preference === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', preference);
  }

  try {
    applyTheme(localStorage.getItem(key));
  } catch {
    applyTheme('system');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('[data-theme-control]');
    const select = document.querySelector('[data-theme-select]');
    if (!control || !select) return;
    select.value = preference;
    control.hidden = false;
    select.addEventListener('change', () => {
      applyTheme(select.value);
      try {
        if (preference === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, preference);
      } catch {
        // The selected theme still applies for this page if storage is unavailable.
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) {
        applyTheme(event.newValue);
        select.value = preference;
      }
    });
  });
})();