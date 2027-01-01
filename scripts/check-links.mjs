// Asks every external site in src/data whether its link still works. Exits 1 if any link is dead.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson } from './lib/data.mjs';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const PER_HOST = 4;
const DEAD = new Set([404, 410, 'ENOTFOUND']);

const byHost = new Map();
const collect = (value, file) => {
  if (!value || typeof value !== 'object') return;
  if (typeof value.url === 'string' && value.title) {
    const { host } = new URL(value.url);
    byHost.set(host, [...(byHost.get(host) || []), { title: value.title, url: value.url, file }]);
  }
  for (const child of Object.values(value)) collect(child, file);
};
for (const file of ['subjects.json', 'links.json', 'videos.json', 'drives.json', 'fields.json']) {
  collect(await readJson(SRC, file), file);
}

// YouTube answers 200 even for a removed video or playlist. Its oEmbed service does not, but knows no channels.
const YOUTUBE = /^https:\/\/(www\.youtube\.com\/(watch|playlist)\?|youtu\.be\/)/;

async function check(url) {
  const address = YOUTUBE.test(url) ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
  try {
    const response = await fetch(address, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' },
      signal: AbortSignal.timeout(20_000),
    });
    await response.body?.cancel();
    return response.ok ? null : response.status;
  } catch (error) {
    return error.cause?.code || error.name;
  }
}

const dead = [];
const unsure = [];
let total = 0;
await Promise.all(
  [...byHost.values()].map(async (links) => {
    for (let i = 0; i < links.length; i += PER_HOST) {
      await Promise.all(
        links.slice(i, i + PER_HOST).map(async (link) => {
          total += 1;
          const problem = await check(link.url);
          if (problem) (DEAD.has(problem) ? dead : unsure).push(`  ${problem}  ${link.title} (${link.file})\n       ${link.url}`);
        })
      );
    }
  })
);

console.log(`Checked ${total} links.`);
if (unsure.length) console.log(`\n${unsure.length} could not be checked (blocked, slow or limited). Open them by hand:\n${unsure.sort().join('\n')}`);
console.log(dead.length ? `\n${dead.length} dead:\n${dead.sort().join('\n')}` : '\nNo dead links.');
if (dead.length) process.exitCode = 1;
