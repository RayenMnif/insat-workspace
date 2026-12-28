export const FAVORITES_KEY = 'insat-favorite-drives';

export function parseFavorites(raw) {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const favorites = {};
    for (const [url, title] of Object.entries(value)) {
      if (/^https?:\/\//.test(url) && typeof title === 'string' && title.trim()) favorites[url] = title;
    }
    return favorites;
  } catch {
    return {};
  }
}

export function refreshTitles(favorites, titles) {
  return Object.fromEntries(Object.entries(favorites).map(([url, title]) => [url, titles[url] || title]));
}

export function toggleFavorite(favorites, url, title) {
  const next = { ...favorites };
  if (next[url]) delete next[url];
  else next[url] = title;
  return next;
}
