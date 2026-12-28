import { esc, pageHeader } from '../components.mjs';
import { layout } from '../layout.mjs';

export function notFoundPage({ site }) {
  const baseUrl = site.url;
  const root = new URL(baseUrl).pathname;
  const body = `${pageHeader({ title: 'Page not found', lead: 'This address does not exist, or the page has moved.' })}
<div class="container page-body">
  <div class="actions">
    <a class="btn" href="${root}index.html">Browse workspaces</a>
    <a class="btn btn-secondary" href="${root}resources.html">MPI resources</a>
    <a class="btn btn-secondary" href="${root}search.html">Search</a>
  </div>
</div>`;

  return layout({
    site,
    baseUrl,
    path: '404.html',
    title: 'Page not found',
    description: 'The requested page could not be found. Browse the workspaces or search the library instead.',
    root,
    noindex: true,
    body,
  });
}

export function redirectPage(target, baseUrl = 'https://example.invalid/') {
  const canonical = new URL(target, baseUrl).href;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting…</title>
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="canonical" href="${esc(canonical)}">
</head>
<body>
<p>This page has moved. <a href="${esc(target)}">Continue</a>.</p>
</body>
</html>
`;
}
