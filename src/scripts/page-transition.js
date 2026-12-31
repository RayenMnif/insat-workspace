// Loaded in the head, before the first paint: tells main.css which way a page change moves.
// The browser animates the change itself (see the view transition rules in main.css). Without support, pages just switch.
(function () {
  // A page loaded in the background may have missed changes made since: reread everything saved when it is shown.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => window.dispatchEvent(new StorageEvent('storage', { key: null })), { once: true });
  }

  const pathOf = (url) => new URL(url, location.href).pathname.replace(/\.html$/, '');

  // The order of the menu. The search and 404 pages belong to none of its items.
  function section(url) {
    const path = pathOf(url);
    if (/\/timer$/.test(path)) return 1;
    if (/\/average$/.test(path)) return 2;
    return /\/(search|404)$/.test(path) ? -1 : 0;
  }

  // The tabs of a workspace share a base: /fields/gl/year-2 and /fields/gl/year-2/drives. The MPI tabs sit at the top level.
  function tab(url) {
    const path = pathOf(url);
    const [, base, name] = path.match(/^(.*)\/(mpi|drives|resources|videos)$/) || [path, path, ''];
    return { base, order: ['drives', 'resources', 'videos'].indexOf(name) };
  }

  function addTypes(types, from, to) {
    const isTab = from && to && tab(from).base === tab(to).base && tab(from).order !== tab(to).order;
    types.add(isTab ? 'tab' : 'page');
    if (!from || !to) return;
    const before = isTab ? tab(from).order : section(from);
    const now = isTab ? tab(to).order : section(to);
    if (before === now || (!isTab && (before < 0 || now < 0))) return;
    types.add(now > before ? 'forward' : 'back');
  }

  // The page being left needs the types too, so that main.css names the same parts on both sides.
  window.addEventListener('pageswap', (event) => {
    if (event.viewTransition?.types) addTypes(event.viewTransition.types, location.href, event.activation?.entry?.url);
  });

  window.addEventListener('pagereveal', (event) => {
    if (!event.viewTransition?.types) return;
    // Moving on before the animation starts skips it. That is not an error.
    event.viewTransition.ready.catch(() => {});
    addTypes(event.viewTransition.types, window.navigation?.activation?.from?.url || document.referrer, location.href);
  });
})();
