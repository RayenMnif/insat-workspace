import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homePage, fieldPage, fieldYearPage, fieldYears } from '../src/templates/index.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const [site, fields] = await Promise.all([read('site'), read('fields')]);

test('directory links to every requested workspace', () => {
  const html = homePage({ site, fields });
  assert.deepEqual(fields.map((field) => field.id), ['mpi', 'cba', 'gl', 'rt', 'iia', 'imi', 'ch', 'bio']);
  assert.match(html, /href="mpi\.html"/);
  for (const field of fields.slice(1)) assert.ok(html.includes(`href="fields/${field.id}.html"`));
});

test('field selectors link to separate year workspaces', () => {
  const field = fields.find((item) => item.id === 'gl');
  const selector = fieldPage({ site, field });
  assert.deepEqual(fieldYears(field), [2, 3, 4, 5]);
  assert.deepEqual(fieldYears(fields.find((item) => item.id === 'cba')), [1]);
  for (const year of fieldYears(field)) {
    assert.ok(selector.includes(`href="gl/year-${year}.html"`));
    const page = fieldYearPage({ site, field, year });
    assert.ok(page.includes(`GL Year ${year} Workspace`));
    assert.match(page, /Subjects coming soon/);
    assert.doesNotMatch(page, /aria-label="Switch year"/);
  }
});

test('year workspaces only render subjects for their year', () => {
  const field = { ...fields.find((item) => item.id === 'gl'), subjects: [
    { title: 'Example subject', year: 3, links: [{ title: 'Course', url: 'https://example.test/course' }] },
    { title: 'Other subject', year: 4 },
  ] };
  const page = fieldYearPage({ site, field, year: 3 });
  assert.match(page, /id="subject-0"/);
  assert.match(page, /Example subject/);
  assert.match(page, /https:\/\/example\.test\/course/);
  assert.doesNotMatch(page, /Other subject/);
});