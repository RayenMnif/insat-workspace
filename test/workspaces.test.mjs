import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homePage, fieldPage, fieldYearPage, fieldYears, fieldSectionPage } from '../src/templates/index.mjs';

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
    if ((field.subjects || []).some((subject) => subject.year === year)) {
      assert.match(page, /Browse GL subjects/);
    } else {
      assert.match(page, /Subjects coming soon/);
    }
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
  const resources = fieldSectionPage({ site, field, year: 3, section: 'resources' });
  assert.match(resources, /https:\/\/example\.test\/course/);
  assert.match(page, /href="year-3\/resources.html#subject-0"/);
  assert.match(page, /href="year-3\/videos.html"/);
  assert.match(page, /href="year-3\/drives.html"/);
  assert.match(page, /Everything for your semester/);
  assert.doesNotMatch(page, /Other subject/);
});
test('year libraries display their own videos and drives', () => {
  const field = { ...fields.find((item) => item.id === 'gl'), libraries: {
    3: { videos: [{ title: 'Lecture', url: 'https://example.test/video' }], drives: [{ title: 'Folder', url: 'https://example.test/drive' }] },
  } };
  assert.match(fieldSectionPage({ site, field, year: 3, section: 'videos' }), /https:\/\/example\.test\/video/);
  assert.match(fieldSectionPage({ site, field, year: 3, section: 'drives' }), /https:\/\/example\.test\/drive/);
  assert.match(fieldSectionPage({ site, field, year: 4, section: 'videos' }), /Coming soon/);
});
test('GL year 2 subjects are grouped by semester', () => {
  const field = fields.find((item) => item.id === 'gl');
  const page = fieldYearPage({ site, field, year: 2 });
  const resources = fieldSectionPage({ site, field, year: 2, section: 'resources' });
  assert.equal(field.subjects.filter((subject) => subject.year === 2 && subject.semester === 1).length, 12);
  assert.equal(field.subjects.filter((subject) => subject.year === 2 && subject.semester === 2).length, 11);
  for (const html of [page, resources]) {
    assert.match(html, /Semester 1/);
    assert.match(html, /Semester 2/);
  }
});