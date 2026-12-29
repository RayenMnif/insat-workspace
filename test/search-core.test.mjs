import test from 'node:test';
import assert from 'node:assert/strict';
import { findCloseMatches, findMatches, highlightSegments, indexEntry, normalize } from '../src/scripts/search-core.js';

const entries = [
  {
    type: 'Resource',
    title: 'Cours et exercices d’électrostatique',
    meta: 'Électrostatique · Physique',
    url: 'https://example.test/cours',
    external: true,
  },
  {
    type: 'Subject',
    title: 'Électrostatique',
    meta: 'Physique · 4 resources',
    url: 'subjects/electrostat.html',
    external: false,
  },
  {
    type: 'Video',
    title: 'Théorème de Gauss',
    meta: 'YouTube video · Électrostatique',
    url: 'https://example.test/video',
    external: true,
  },
].map(indexEntry);

test('normalize folds case and accents', () => {
  assert.equal(normalize('Électrostatique'), 'electrostatique');
  assert.equal(normalize('Algèbre 2'), 'algebre 2');
  assert.equal(normalize('Système d’exploitation'), "systeme d'exploitation");
});

test('findMatches ignores accents and puts the subject title first', () => {
  const titles = findMatches(entries, 'electrostatique').map((result) => result.entry.title);
  assert.deepEqual(titles, ['Électrostatique', 'Cours et exercices d’électrostatique', 'Théorème de Gauss']);
});

test('findMatches requires every word and handles empty or missing queries', () => {
  assert.deepEqual(
    findMatches(entries, 'theoreme gauss').map((result) => result.entry.title),
    ['Théorème de Gauss']
  );
  assert.equal(findMatches(entries, 'electrostatique gauss').length, 1);
  assert.equal(findMatches(entries, 'zzznotfound').length, 0);
  assert.equal(findMatches(entries, '   ').length, 0);
});

test('findCloseMatches forgives small typos but not unrelated words', () => {
  const titles = (query) => findCloseMatches(entries, query).map((result) => result.entry.title);
  assert.equal(titles('electrostatiqe')[0], 'Électrostatique');
  assert.deepEqual(titles('theorme guass'), ['Théorème de Gauss']);
  assert.deepEqual(titles('zzznotfound'), []);
  assert.deepEqual(titles('dx'), []);
  assert.deepEqual(titles(' '), []);
});

test('findMatches searches subject tags', () => {
  const tagged = [indexEntry({ type: 'Subject', title: 'Algèbre 2', meta: 'Mathématiques', tags: ['semester 2'], url: 'subjects/algebre2.html' })];
  assert.equal(findMatches(tagged, 'semester 2').length, 1);
});

test('highlightSegments marks accent-insensitive query words', () => {
  assert.deepEqual(highlightSegments('Théorème de Gauss', 'theoreme gauss'), [
    { text: 'Théorème', match: true },
    { text: ' de ', match: false },
    { text: 'Gauss', match: true },
  ]);
  assert.deepEqual(highlightSegments('Électrostatique', 'electrostatique'), [
    { text: 'Électrostatique', match: true },
  ]);
  assert.deepEqual(highlightSegments('Analyse 2', 'zzz'), [{ text: 'Analyse 2', match: false }]);
  assert.deepEqual(highlightSegments('Analyse 2', '  '), [{ text: 'Analyse 2', match: false }]);
});
