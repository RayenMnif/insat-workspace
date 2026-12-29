// Loaded in the head, before the first paint: tells main.css which way a page change moves.
// The browser animates the change itself (see the view transition rules in main.css). Without support, pages just switch.
(function () {
  // A page loaded in the background may have missed changes made since: reread everything saved when it is shown.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => window.dispatchEvent(new StorageEvent('storage', { key: null })), { once: true });
  }

  // The order of the menu. The search and 404 pages belong to none of its items.
  function section(url) {
    const path = new URL(url, location.href).pathname.replace(/\.html$/, '');
    if (/\/timer$/.test(path)) return 1;
    if (/\/average$/.test(path)) return 2;
    return /\/(search|404)$/.test(path) ? -1 : 0;
  }

  window.addEventListener('pagereveal', (event) => {
    if (!event.viewTransition?.types) return;
    // Moving on before the animation starts skips it. That is not an error.
    event.viewTransition.ready.catch(() => {});
    event.viewTransition.types.add('page');
    const from = window.navigation?.activation?.from?.url || document.referrer;
    if (!from) return;
    const before = section(from);
    const now = section(location.href);
    if (before < 0 || now < 0 || before === now) return;
    event.viewTransition.types.add(now > before ? 'forward' : 'back');
  });
})();
