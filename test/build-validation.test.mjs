import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildSearchIndex } from '../scripts/lib/search-index.mjs';
import { validate, validateFields } from '../scripts/lib/data.mjs';
import { isValidBaseUrl } from '../scripts/lib/url.mjs';
import { drivesPage, notFoundPage, redirectPage, resourcesPage, subjectPage } from '../src/templates/index.mjs';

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

test('permanent redirects for old addresses lead to existing pages', async () => {
  const { redirects } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const slugs = redirects.flatMap(({ source }) => source.match(/^\/:slug\((.+)\)$/)?.[1].split('|') || []);
  assert.ok(slugs.length);
  for (const slug of slugs) assert.ok(subjectsData.subjects.some((subject) => subject.slug === slug), slug);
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

test('subject tags must be unique non-empty strings', () => {
  const valid = structuredClone(data);
  valid.subjects[0].tags = ['mathematics', 'semester 1'];
  assert.doesNotThrow(() => validate(site, valid));

  const duplicate = structuredClone(data);
  duplicate.subjects[0].tags = ['Physics', 'physics'];
  assert.throws(() => validate(site, duplicate), /duplicate tag/);

  const malformed = structuredClone(data);
  malformed.subjects[0].tags = ['ok', ''];
  assert.throws(() => validate(site, malformed), /invalid tags/);
});

test('counts use singular labels for single items', () => {
  const url = 'https://example.test/resource';
  const drivesHtml = drivesPage({
    site,
    drives: {
      groups: [{ id: 'g', title: 'Group', items: [{ title: 'Drive', url }] }],
      archive: { title: 'Archive', note: 'Old drives', groups: [{ id: 'a', title: 'Old', items: [{ title: 'Drive', url }] }] },
    },
  });
  assert.match(drivesHtml, /1 drive</);
  assert.match(drivesHtml, /1 link</);
  assert.match(drivesHtml, /issues\/new\?template=add-drive\.yml/);
  assert.match(drivesHtml, /issues\/new\?template=contact\.yml/);

  const resourcesHtml = resourcesPage({
    site,
    categories: [subjectsData.categories[0]],
    subjects: [{ slug: 'test', title: 'Test', category: subjectsData.categories[0].id, links: [{ title: 'Link', url }] }],
    links: { title: 'Other', items: [{ title: 'Link', url }] },
  });
  assert.match(resourcesHtml, /1 subject</);
});

test('production URL validation requires an absolute URL ending in a slash', () => {
  assert.equal(isValidBaseUrl('https://rayenmnif.github.io/insat-workspace/'), true);
  assert.equal(isValidBaseUrl('https://example.com/'), true);
  assert.equal(isValidBaseUrl('https://example.com'), false);
  assert.equal(isValidBaseUrl('/insat-workspace/'), false);
  assert.equal(isValidBaseUrl('javascript:alert(1)'), false);
});

test('pages emit absolute canonicals, shared metadata and JSON-LD', () => {
  const subjectHtml = subjectPage({
    site,
    subject: subjectsData.subjects[0],
    category: subjectsData.categories[0],
    related: [subjectsData.subjects[1]],
  });
  assert.match(subjectHtml, /<link rel="canonical" href="https:\/\/insat-workspace\.vercel\.app\/subjects\/math-s1">/);
  assert.match(subjectHtml, /property="og:image"/);
  assert.match(subjectHtml, /application\/ld\+json/);
  assert.match(subjectHtml, /More Mathématiques subjects/);

  const notFoundHtml = notFoundPage({ site });
  assert.match(notFoundHtml, /content="noindex, follow"/);
  assert.match(notFoundHtml, /href="\/resources"/);

  const redirectHtml = redirectPage('subjects/math-s1.html', site.url);
  assert.match(redirectHtml, /content="noindex, follow"/);
  assert.match(redirectHtml, /rel="canonical" href="https:\/\/insat-workspace\.vercel\.app\/subjects\/math-s1"/);
  assert.match(redirectHtml, /content="0; url=subjects\/math-s1"/);
});

test('videos appear on the subjects they name, and unknown subjects are rejected', () => {
  const subject = subjectsData.subjects.find((item) => videos.items.some((video) => video.subjects?.includes(item.slug)));
  const own = videos.items.filter((video) => video.subjects?.includes(subject.slug));
  const html = subjectPage({ site, subject, category: subjectsData.categories[0], videos: videos.items });
  assert.equal(html.match(/class="video-card"/g).length, own.length);
  assert.match(html, /src="\.\.\/assets\/img\/videos\//);
  assert.doesNotMatch(subjectPage({ site, subject, category: subjectsData.categories[0] }), /id="videos"/);

  const broken = structuredClone(data);
  broken.videos.items[0].subjects = ['no-such-subject'];
  assert.throws(() => validate(site, broken), /unknown "subjects"/);
});

test('invalid links in the other workspaces are rejected', async () => {
  const fields = await read('fields.json');
  assert.doesNotThrow(() => validateFields(fields));
  for (const link of [null, { title: ' ', url: 'https://example.test/' }, { title: 'Course', url: 'javascript:alert(1)' }]) {
    const withLibrary = structuredClone(fields);
    withLibrary.find((field) => field.id === 'gl').libraries = { 2: { drives: [link] } };
    assert.throws(() => validateFields(withLibrary), /Invalid drives library for gl/);
    const withSubject = structuredClone(fields);
    withSubject.find((field) => field.id === 'gl').subjects = [{ title: 'Subject', year: 2, links: [link] }];
    assert.throws(() => validateFields(withSubject), /Invalid subject in gl/);
  }
});
