// Clean URLs: /resources.html -> /resources, and index.html points at its directory.
export function cleanUrl(href) {
  const [, file, rest] = href.match(/^([^?#]*)(.*)$/);
  if (file === 'index.html' || file.endsWith('/index.html')) {
    return `${file.slice(0, -'index.html'.length) || './'}${rest}`;
  }
  return `${file.replace(/\.html$/, '')}${rest}`;
}
