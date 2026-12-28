export function isValidBaseUrl(value) {
  if (typeof value !== 'string' || !value.endsWith('/')) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.search && !parsed.hash;
  } catch {
    return false;
  }
}

export const getBaseUrl = (site) => {
  const raw = process.env.SITE_URL || site.url;
  if (!isValidBaseUrl(raw)) {
    throw new Error('SITE_URL (or site.json "url") must be an absolute http(s) URL ending with "/"');
  }
  return raw;
};
