// Local preview of dist/ with the same clean URLs Vercel serves.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findFile } from './lib/find-file.mjs';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const target = path.join(DIST, decodeURIComponent(pathname));
    const file = target.startsWith(DIST + path.sep) ? await findFile(target) : null;
    const body = await readFile(file ?? path.join(DIST, '404.html'));
    res.writeHead(file ? 200 : 404, { 'content-type': TYPES[path.extname(file ?? '404.html')] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
}).listen(8080, () => console.log('Serving dist/ at http://localhost:8080'));
