import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homePage, fieldPage } from '../src/templates/index.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const [site, fields] = await Promise.all([read('site'), read('fields')]);

test('directory links to every requested workspace', () => {
  const html = homePage({ site, fields });
  assert.deepEqual(fields.map((field) => field.id), ['mpi', 'cba', 'gl', 'rt', 'iia', 'imi', 'ch', 'bio']);
  assert.match(html, /href="mpi\.html"/);
  for (const field of fields.slice(1)) assert.ok(html.includes(`href="fields/${field.id}.html"`));
});

test('field pages show year placeholders and render supplied subjects', () => {
  const field = fields.find((item) => item.id === 'gl');
  const empty = fieldPage({ site, field });
  assert.match(empty, /id="year-2"/);
  assert.match(empty, /id="year-5"/);
  assert.match(empty, /Subjects coming soon/);
  const populated = fieldPage({ site, field: { ...field, subjects: [
    { title: 'Example subject', year: 3, links: [{ title: 'Course', url: 'https://example.test/course' }] },
  ] } });
  assert.match(populated, /id="subject-0"/);
  assert.match(populated, /Example subject/);
  assert.match(populated, /https:\/\/example\.test\/course/);
});
