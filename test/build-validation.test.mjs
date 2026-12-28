import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildSearchIndex, validate } from '../scripts/build.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}`, import.meta.url), 'utf8'));
const [site, subjectsData, links, videos, drives] = await Promise.all([
  read('site.json'),
  read('subjects.json'),
  read('links.json'),
  read('videos.json'),
  read('drives.json'),
]);
const data = { ...subjectsData, links, videos, drives };

test('current data passes validation and builds a search index', () => {
  assert.doesNotThrow(() => validate(site, data));
  const index = buildSearchIndex({
    categories: subjectsData.categories,
    subjects: subjectsData.subjects,
    links,
    videos: videos.items,
    drives,
  });
  assert.ok(index.some((entry) => entry.type === 'Subject' && entry.url.startsWith('subjects/')));
  assert.ok(index.some((entry) => entry.type === 'Resource' && entry.external));
  assert.ok(index.some((entry) => entry.type === 'Video'));
  assert.ok(index.some((entry) => entry.type === 'Drive'));
});

test('missing site home fields are rejected with a clear error', () => {
  const brokenSite = structuredClone(site);
  delete brokenSite.home.title;
  assert.throws(() => validate(brokenSite, data), /home\.title/);
});

test('missing links title is rejected with a clear error', () => {
  const brokenData = structuredClone(data);
  delete brokenData.links.title;
  assert.throws(() => validate(site, brokenData), /links\.json.*title/);
});

test('missing drives archive is rejected with a clear error', () => {
  const brokenData = structuredClone(data);
  delete brokenData.drives.archive;
  assert.throws(() => validate(site, brokenData), /drives\.json.*archive/);
});

test('invalid URLs are rejected', () => {
  const brokenData = structuredClone(data);
  brokenData.links.items[0].url = 'javascript:alert(1)';
  assert.throws(() => validate(site, brokenData), /Invalid link/);
});
