// Brings in the panel of a newly chosen tab, from the side of that tab: 1 for the right, -1 for the left.
export function slideIn(panel, direction) {
  if (!panel?.animate || !direction || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  panel.animate(
    [{ opacity: 0, transform: `translateX(${direction * 12}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );
}
