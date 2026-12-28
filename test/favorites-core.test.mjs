import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseFavorites, refreshTitles, sourceName, toggleFavorite, FAVORITES_KEY } from '../src/scripts/favorites-core.js';
import { drivesPage } from '../src/templates/index.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));

test('favorites parse safely and ignore invalid entries', () => {
  assert.deepEqual(parseFavorites(null), {});
  assert.deepEqual(parseFavorites('not json'), {});
  assert.deepEqual(parseFavorites('[]'), {});
  assert.deepEqual(
    parseFavorites(JSON.stringify({ 'https://example.test/drive': 'Drive', 'javascript:alert(1)': 'Bad', 'https://example.test/empty': ' ' })),
    { 'https://example.test/drive': 'Drive' }
  );
});

test('toggling adds and removes a favorite', () => {
  const url = 'https://example.test/drive';
  const added = toggleFavorite({}, url, 'Drive');
  assert.deepEqual(added, { [url]: 'Drive' });
  assert.deepEqual(toggleFavorite(added, url, 'Drive'), {});
  assert.equal(FAVORITES_KEY, 'insat-favorite-drives');
});

test('saved titles follow renamed drives', () => {
  const saved = { 'https://example.test/a': 'Old', 'https://example.test/b': 'Kept' };
  assert.deepEqual(refreshTitles(saved, { 'https://example.test/a': 'New', 'https://example.test/c': 'Not starred' }), {
    'https://example.test/a': 'New',
    'https://example.test/b': 'Kept',
  });
});

test('drives page renders star controls, favorites section and script', async () => {
  const [site, drives] = await Promise.all([read('site'), read('drives')]);
  const html = drivesPage({ site, drives });
  assert.match(html, /data-favorites-section hidden/);
  assert.match(html, /data-favorite-url="https:\/\/drive\.google\.com\/drive\/folders\/1QfDH6X3kf3qOl4LtL71GcwqwO3MaRIQb"/);
  assert.match(html, /data-favorite-toggle/);
  assert.match(html, /assets\/js\/favorites\.js/);
});

test('link sources are named and broken saved addresses do not throw', () => {
  assert.equal(sourceName('https://drive.google.com/drive/folders/x'), 'Google Drive');
  assert.equal(sourceName('https://www.bibmath.net/a'), 'bibmath.net');
  assert.equal(sourceName('https://'), '');
});
