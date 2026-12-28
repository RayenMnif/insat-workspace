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

const SOURCES = {
  'drive.google.com': 'Google Drive',
  'docs.google.com': 'Google Docs',
  'mega.nz': 'MEGA',
  'www.youtube.com': 'YouTube',
  'youtu.be': 'YouTube',
};

// Where a link leads, in words. Favorites come from localStorage, so the address may be broken.
export function sourceName(url) {
  try {
    const { hostname } = new URL(url);
    if (hostname.endsWith('.notion.site')) return 'Notion';
    return SOURCES[hostname] || hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
