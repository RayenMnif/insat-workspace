import { esc } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout } from '../layout.mjs';

export function notFoundPage({ site }) {
  const baseUrl = site.url;
  const root = new URL(baseUrl).pathname;
  const body = `<div class="container">
  <header class="page-header">
    <p class="eyebrow">Error 404</p>
    <h1>Page not found</h1>
    <p class="lead">The page you were looking for does not exist or may have moved. Try one of the library sections below.</p>
    <div class="actions">
      <a class="btn" href="${root}resources.html">${icon('book')} Browse resources</a>
      <a class="btn btn-secondary" href="${root}videos.html">${icon('video')} Watch videos</a>
      <a class="btn btn-secondary" href="${root}drives.html">${icon('folder')} Open drives</a>
    </div>
  </header>
</div>`;

  return layout({
    site,
    baseUrl,
    path: '404.html',
    title: 'Page not found',
    description: 'The requested page could not be found. Browse INSAT MPI resources, videos and shared drives instead.',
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
