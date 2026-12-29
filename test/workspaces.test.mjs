import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateFields } from '../scripts/lib/data.mjs';
import { averagePage, contentYears, yearSections, homePage, fieldPage, fieldYearPage, fieldYears, fieldSectionPage, fieldSubjectPage } from '../src/templates/index.mjs';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const [site, fields, drives] = await Promise.all([read('site'), read('fields'), read('drives')]);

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
  const rt = fields.find((item) => item.id === 'rt');
  assert.deepEqual(contentYears(gl), [2]);
  assert.deepEqual(yearSections(gl, 2), ['drives', 'resources', 'videos']);
  assert.deepEqual(contentYears(rt), []);
  const indexed = /content="index, follow/;
  const hidden = /content="noindex, follow"/;
  assert.match(fieldPage({ site, field: gl }), indexed);
  assert.match(fieldYearPage({ site, field: gl, year: 2 }), indexed);
  assert.match(fieldSectionPage({ site, field: gl, year: 2, section: 'drives' }), indexed);
  assert.match(fieldPage({ site, field: rt }), hidden);
  assert.match(fieldYearPage({ site, field: gl, year: 3 }), hidden);
  assert.match(fieldSectionPage({ site, field: gl, year: 3, section: 'resources' }), hidden);
});

test('a subject with a slug gets its own page, linked from its year', () => {
  const gl = fields.find((item) => item.id === 'gl');
  const subject = gl.subjects.find((item) => item.slug === 'base-de-donnees');
  assert.match(fieldYearPage({ site, field: gl, year: 2 }), /href="year-2\/base-de-donnees"/);
  assert.match(fieldSectionPage({ site, field: gl, year: 2, section: 'resources' }), /href="base-de-donnees"/);
  const page = fieldSubjectPage({ site, field: gl, subject });
  assert.match(page, /<title>Base de données GL2: cours, TD, TP, examens · /);
  assert.match(page, /"@type":"LearningResource"/);
  assert.ok(page.includes(subject.links[0].url));
  assert.match(page, /Base de données \(BD\)/);
  assert.doesNotMatch(page, /href="base-de-donnees"/);
});

test('subject pages need a free slug and enough content', () => {
  const link = { title: 'Cours', url: 'https://example.test/course' };
  const check = (subjects, libraries) => () =>
    validateFields([fields.find((item) => item.id === 'mpi'), { ...fields.find((item) => item.id === 'rt'), subjects, libraries }]);
  const subject = { title: 'Réseaux', year: 2, slug: 'reseaux', links: [link, link, link] };
  assert.doesNotThrow(check([subject]));
  assert.doesNotThrow(check([{ ...subject, links: [link, link] }], { 2: { videos: [{ ...link, subjects: ['reseaux'] }] } }));
  assert.throws(check([{ ...subject, links: [link] }]), /at least 3 links or videos/);
  assert.throws(check([{ ...subject, slug: 'videos' }]), /Invalid subject/);
  assert.throws(check([subject, subject]), /Duplicate subject slug/);
  assert.throws(check([subject], { 3: { videos: [{ ...link, subjects: ['reseaux'] }] } }), /unknown "subjects"/);
});

test('drives belong to each program, not the homepage', () => {
  const html = homePage({ site, fields, drives });
  assert.doesNotMatch(html, /href="[^"]*drives/);
  assert.match(html, /33 drives/);
  assert.match(html, /11 drives/);
  assert.match(fieldPage({ site, field: fields.find((item) => item.id === 'gl') }), /11 drives/);
});

test('calculator shows GL2 but keeps the keys that saved marks use', () => {
  const html = averagePage({ site, fields });
  assert.match(html, /average-group-title">GL2 Semester 1 /);
  assert.match(html, /data-average-key="gl\|Year 2 · Semester 1\|/);
});
