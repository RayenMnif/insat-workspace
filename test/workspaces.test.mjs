import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { averagePage, contentYears, yearSections, homePage, fieldPage, fieldYearPage, fieldYears, fieldSectionPage, subjectPage } from '../src/templates/index.mjs';
import { SCRIPT_IMPORTS } from '../src/templates/layout.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const [site, fields, drives, { subjects }] = await Promise.all([read('site'), read('fields'), read('drives'), read('subjects')]);

test('directory links to every requested workspace', () => {
  const html = homePage({ site, fields, drives });
  assert.deepEqual(fields.map((field) => field.id), ['mpi', 'cba', 'gl', 'rt', 'iia', 'imi', 'ch', 'bio']);
  assert.match(html, /href="mpi"/);
  for (const field of fields.slice(1)) assert.ok(html.includes(`href="fields/${field.id}"`));
});

test('field selectors link to separate year workspaces', () => {
  const field = fields.find((item) => item.id === 'gl');
  const selector = fieldPage({ site, field });
  assert.deepEqual(fieldYears(field), [2, 3, 4, 5]);
  assert.deepEqual(fieldYears(fields.find((item) => item.id === 'cba')), [1]);
  for (const year of fieldYears(field)) {
    assert.ok(selector.includes(`href="gl/year-${year}"`));
    const page = fieldYearPage({ site, field, year });
    assert.ok(page.includes(`GL${year} Workspace`));
    if ((field.subjects || []).some((subject) => subject.year === year)) {
      assert.ok(page.includes(`GL${year} subjects`));
    } else {
      assert.ok(page.includes(`Nothing shared for GL${year} yet`));
      assert.match(page, /issues\/new\?template=add-drive\.yml/);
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
  assert.match(page, /href="year-3\/resources#subject-0"/);
  assert.match(page, /href="[^"]*year-3\/videos"/);
  assert.match(page, /href="[^"]*year-3\/drives"/);
  assert.doesNotMatch(page, /Other subject/);
});
test('year libraries display their own videos and drives', () => {
  const field = { ...fields.find((item) => item.id === 'gl'), libraries: {
    3: { videos: [{ title: 'Lecture', url: 'https://example.test/video' }], drives: [{ title: 'Folder', url: 'https://example.test/drive' }] },
  } };
  assert.match(fieldSectionPage({ site, field, year: 3, section: 'videos' }), /https:\/\/example\.test\/video/);
  assert.match(fieldSectionPage({ site, field, year: 3, section: 'drives' }), /https:\/\/example\.test\/drive/);
  assert.match(fieldSectionPage({ site, field, year: 4, section: 'videos' }), /No GL4 videos yet/);
});
test('GL2 subjects are grouped by semester', () => {
  const gl = fields.find((item) => item.id === 'gl');
  const field = { ...gl, subjects: gl.subjects.map((subject) => ({ ...subject, links: [{ title: 'Course', url: 'https://example.test/course' }] })) };
  const page = fieldYearPage({ site, field, year: 2 });
  const resources = fieldSectionPage({ site, field, year: 2, section: 'resources' });
  assert.equal(field.subjects.filter((subject) => subject.year === 2 && subject.semester === 1).length, 12);
  assert.equal(field.subjects.filter((subject) => subject.year === 2 && subject.semester === 2).length, 11);
  for (const html of [page, resources]) {
    assert.match(html, /Semester 1/);
    assert.match(html, /Semester 2/);
  }
});

test('pages without content are not indexed', () => {
  const gl = fields.find((item) => item.id === 'gl');
  const empty = { ...gl, subjects: undefined, libraries: undefined };
  assert.deepEqual(contentYears(gl), [2]);
  assert.deepEqual(yearSections(gl, 2), ['drives', 'videos']);
  assert.deepEqual(contentYears(empty), []);
  const indexed = /content="index, follow/;
  const hidden = /content="noindex, follow"/;
  assert.match(fieldPage({ site, field: gl }), indexed);
  assert.match(fieldYearPage({ site, field: gl, year: 2 }), indexed);
  assert.match(fieldSectionPage({ site, field: gl, year: 2, section: 'drives' }), indexed);
  assert.match(fieldPage({ site, field: empty }), hidden);
  assert.match(fieldYearPage({ site, field: gl, year: 3 }), hidden);
  assert.match(fieldSectionPage({ site, field: gl, year: 2, section: 'resources' }), hidden);
});

test('CBA lasts one year, so its workspace has no year level', () => {
  const cba = fields.find((item) => item.id === 'cba');
  const page = fieldYearPage({ site, field: cba, year: 1 });
  assert.match(page, /<h1>CBA Workspace<\/h1>/);
  assert.match(page, /href="cba\/drives"/);
  const pages = [page, fieldSectionPage({ site, field: cba, year: 1, section: 'drives' })];
  for (const html of pages) assert.doesNotMatch(html, /CBA1|year-1|year 1/i);
  assert.doesNotMatch(averagePage({ site, fields: [cba] }), /CBA1/);
});

test('drives belong to each program, not the homepage', () => {
  const html = homePage({ site, fields, drives });
  assert.doesNotMatch(html, /href="[^"]*drives/);
  assert.match(html, /33 drives/);
  assert.match(html, /11 drives/);
  assert.match(fieldPage({ site, field: fields.find((item) => item.id === 'gl') }), /11 drives/);
});

test('calculator shows GL2, keeps the keys that saved marks use, and locks the coefficients', () => {
  const html = averagePage({ site, fields });
  assert.match(html, /average-group-title">GL2 Semester 1 /);
  assert.match(html, /data-average-key="gl\|Year 2 · Semester 1\|/);
  assert.match(html, /data-average-year-button="5">GL5</);
  // Each year is its own panel; MPI and CBA last one year and have no switch.
  assert.equal(html.match(/data-average-panel="iia" data-average-year=/g).length, 4);
  assert.doesNotMatch(html, /data-average-years="(mpi|cba)"/);
  assert.doesNotMatch(html, /<input[^>]*data-average-coef/);
  assert.match(html, /issues\/new\?template=coefficient\.yml/);
});

test('subject titles fit in 70 characters whatever the links mention', () => {
  const links = ['Cours', 'TD', 'Examens', 'Corrigés'].map((title) => ({ title, url: 'https://example.test/' }));
  for (const subject of subjects) {
    const [, title] = subjectPage({ site, subject: { ...subject, links } }).match(/<title>([^<]*)</);
    assert.ok(title.length <= 70, `${title} (${title.length})`);
  }
});

test('every page has exactly one back to top button', () => {
  for (const html of [averagePage({ site, fields }), fieldPage({ site, field: fields.find((field) => field.id === 'iia') })]) assert.equal(html.match(/data-to-top/g).length, 1);
});

test('page scripts preload exactly the files they import', async () => {
  const importsOf = async (name) => {
    const source = await readFile(new URL(`../src/scripts/${name}`, import.meta.url), 'utf8');
    const direct = [...source.matchAll(/from '\.\/([\w-]+\.js)'/g)].map(([, file]) => file);
    return [...new Set([...direct, ...(await Promise.all(direct.map(importsOf))).flat()])];
  };
  for (const [name, files] of Object.entries(SCRIPT_IMPORTS)) assert.deepEqual([...files].sort(), (await importsOf(name)).sort(), name);
});
