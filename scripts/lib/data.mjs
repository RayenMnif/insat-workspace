import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { subjectPlaylists } from '../../src/templates/index.mjs';
import { isValidBaseUrl } from './url.mjs';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function readJson(srcDir, relPath) {
  const full = path.join(srcDir, 'data', relPath);
  try {
    return JSON.parse(await readFile(full, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to read data file src/data/${relPath}: ${error.message}`);
  }
}

const isHttpUrl = (value) => typeof value === 'string' && /^https?:\/\//.test(value);

const checkTags = (tags, label) => {
  if (tags === undefined) return;
  if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string' || !tag.trim())) {
    throw new Error(`${label} has invalid tags (expected an array of non-empty strings)`);
  }
  const seen = new Set();
  for (const tag of tags) {
    const key = tag.trim().toLowerCase();
    if (seen.has(key)) throw new Error(`${label} has duplicate tag "${tag}"`);
    seen.add(key);
  }
};

export function validate(site, data) {
  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    throw new Error('src/data/site.json must contain a JSON object');
  }
  const required = ['name', 'url', 'tagline', 'description', 'thanks', 'footerNote', 'repoUrl', 'home'];
  for (const key of required) {
    if (!site[key]) throw new Error(`src/data/site.json is missing "${key}"`);
  }
  if (!isHttpUrl(site.repoUrl)) {
    throw new Error('src/data/site.json "repoUrl" must start with http:// or https://');
  }
  if (!isValidBaseUrl(site.url)) {
    throw new Error('src/data/site.json "url" must be an absolute http(s) URL ending with "/"');
  }
  if (!site.home || typeof site.home !== 'object' || Array.isArray(site.home)) {
    throw new Error('src/data/site.json "home" must be an object');
  }
  for (const key of ['intro', 'title', 'lead']) {
    if (typeof site.home[key] !== 'string' || !site.home[key].trim()) {
      throw new Error(`src/data/site.json is missing "home.${key}"`);
    }
  }
  if (!Array.isArray(site.home.features) || site.home.features.length === 0) {
    throw new Error('src/data/site.json must have a non-empty "home.features" array');
  }
  for (const feature of site.home.features) {
    if (!feature || typeof feature !== 'object') {
      throw new Error('Every home feature in site.json must be an object');
    }
    for (const key of ['title', 'text', 'href']) {
      if (!feature[key]) throw new Error(`A home feature in site.json is missing "${key}"`);
    }
  }
  if (!Array.isArray(data.categories) || !Array.isArray(data.subjects)) {
    throw new Error('src/data/subjects.json must contain "categories" and "subjects" arrays');
  }
  const categoryIds = new Set();
  for (const category of data.categories) {
    if (!SLUG.test(category.id)) throw new Error(`Invalid category id in subjects.json: ${category.id}`);
    if (categoryIds.has(category.id)) throw new Error(`Duplicate category id in subjects.json: ${category.id}`);
    if (!category.title) throw new Error(`Category ${category.id} has no title`);
    categoryIds.add(category.id);
  }
  const checkItems = (items, label) => {
    if (!Array.isArray(items)) throw new Error(`${label} must be an array of links`);
    for (const item of items) {
      if (
        !item ||
        typeof item.title !== 'string' ||
        !item.title.trim() ||
        typeof item.url !== 'string' ||
        !/^https?:\/\//.test(item.url)
      ) {
        throw new Error(`Invalid link in ${label}: ${JSON.stringify(item)}`);
      }
    }
  };
  const slugs = new Set();
  for (const subject of data.subjects) {
    if (!SLUG.test(subject.slug)) throw new Error(`Invalid subject slug in subjects.json: ${subject.slug}`);
    if (slugs.has(subject.slug)) throw new Error(`Duplicate subject slug: ${subject.slug}`);
    slugs.add(subject.slug);
    if (!subject.title) throw new Error(`Subject ${subject.slug} has no title`);
    if (typeof subject.summary !== 'string' || !subject.summary.trim()) {
      throw new Error(`Subject ${subject.slug} has no summary`);
    }
    if (!categoryIds.has(subject.category)) {
      throw new Error(`Subject ${subject.slug} has unknown category ${subject.category}`);
    }
    if (!Array.isArray(subject.links) || subject.links.length === 0) {
      throw new Error(`Subject ${subject.slug} has no links`);
    }
    checkItems(subject.links, `subject ${subject.slug}`);
    checkTags(subject.tags, `Subject ${subject.slug}`);
  }
  if (!data.links || typeof data.links !== 'object' || !data.links.title) {
    throw new Error('src/data/links.json is missing "title"');
  }
  checkItems(data.links.items, 'src/data/links.json "items"');
  if (!data.videos || !Array.isArray(data.videos.items)) {
    throw new Error('src/data/videos.json must contain an "items" array');
  }
  checkItems(data.videos.items, 'src/data/videos.json "items"');
  for (const video of data.videos.items) {
    if (typeof video.subject !== 'string' || !video.subject.trim() || typeof video.thumb !== 'string' || !video.thumb.trim()) {
      throw new Error(`Video in videos.json is missing "subject" or "thumb": ${JSON.stringify(video)}`);
    }
    if (video.subjects !== undefined && (!Array.isArray(video.subjects) || video.subjects.some((slug) => !slugs.has(slug)))) {
      throw new Error(`Video "${video.title}" in videos.json has unknown "subjects": ${JSON.stringify(video.subjects)}`);
    }
  }
  if (!data.drives || typeof data.drives !== 'object' || !Array.isArray(data.drives.groups)) {
    throw new Error('src/data/drives.json must contain a "groups" array');
  }
  if (!data.drives.archive || typeof data.drives.archive !== 'object') {
    throw new Error('src/data/drives.json is missing "archive"');
  }
  if (!Array.isArray(data.drives.archive.groups)) {
    throw new Error('src/data/drives.json is missing "archive.groups"');
  }
  if (typeof data.drives.archive.title !== 'string' || !data.drives.archive.title.trim()) {
    throw new Error('src/data/drives.json is missing "archive.title"');
  }
  if (typeof data.drives.archive.note !== 'string' || !data.drives.archive.note.trim()) {
    throw new Error('src/data/drives.json is missing "archive.note"');
  }
  const groups = [...data.drives.groups, ...data.drives.archive.groups];
  if (groups.length === 0) throw new Error('src/data/drives.json must contain drive groups');
  for (const group of groups) {
    if (!group || typeof group.id !== 'string' || !group.id.trim() || typeof group.title !== 'string' || !group.title.trim()) {
      throw new Error('Every drive group in drives.json needs an "id" and "title"');
    }
    checkItems(group.items, `drives.json group ${group.id}`);
  }
}

// Section pages live beside subject pages.
const RESERVED_SLUGS = ['drives', 'resources', 'videos'];

export function validateFields(fields) {
  if (!Array.isArray(fields) || !fields.some((f) => f.id === 'mpi')) {
    throw new Error('fields.json must contain MPI and the other workspaces');
  }
  const fieldIds = new Set();
  for (const field of fields) {
    if (
      !field ||
      !SLUG.test(field.id) ||
      fieldIds.has(field.id) ||
      !field.name ||
      !field.nameFr ||
      !field.description ||
      !['preparatory', 'engineering'].includes(field.group)
    ) {
      throw new Error(`Invalid field in fields.json: ${JSON.stringify(field)}`);
    }
    fieldIds.add(field.id);
    if (field.libraries !== undefined) {
      if (!field.libraries || typeof field.libraries !== 'object' || Array.isArray(field.libraries)) throw new Error(`Invalid libraries for ${field.id}`);
      for (const [year, library] of Object.entries(field.libraries)) {
        const validYear = field.group === 'preparatory' ? year === '1' : ['2', '3', '4', '5'].includes(year);
        if (!validYear || !library || typeof library !== 'object' || Array.isArray(library)) throw new Error(`Invalid library year for ${field.id}`);
        for (const [type, items] of Object.entries(library)) {
          if (!['videos', 'drives'].includes(type) || !Array.isArray(items) || items.some((item) =>
            !item || typeof item.title !== 'string' || !item.title.trim() || typeof item.url !== 'string' || !/^https?:\/\//.test(item.url) || (item.semester !== undefined && ![1, 2].includes(item.semester)))) {
            throw new Error(`Invalid ${type} library for ${field.id} year ${year}`);
          }
        }
      }
    }
    const pages = new Set();
    if (field.subjects !== undefined && !Array.isArray(field.subjects)) throw new Error(`Invalid subjects for ${field.id}`);
    for (const subject of field.subjects || []) {
      const validYear = field.group === 'preparatory' ? subject?.year === 1 : [2, 3, 4, 5].includes(subject?.year);
      if (
        !subject ||
        typeof subject.title !== 'string' ||
        !subject.title.trim() ||
        !validYear ||
        (subject.semester !== undefined && ![1, 2].includes(subject.semester)) ||
        (subject.fullTitle !== undefined && (typeof subject.fullTitle !== 'string' || !subject.fullTitle.trim())) ||
        (subject.slug !== undefined && (typeof subject.slug !== 'string' || !SLUG.test(subject.slug) || RESERVED_SLUGS.includes(subject.slug))) ||
        (subject.links !== undefined &&
          (!Array.isArray(subject.links) ||
            subject.links.some(
              (link) =>
                !link ||
                typeof link.title !== 'string' ||
                !link.title.trim() ||
                typeof link.url !== 'string' ||
                !/^https?:\/\//.test(link.url)
            )))
      ) {
        throw new Error(`Invalid subject in ${field.id}: ${JSON.stringify(subject)}`);
      }
      checkTags(subject.tags, `Subject ${subject.title} in ${field.id}`);
      if (!subject.slug) continue;
      const page = `${subject.year}/${subject.slug}`;
      if (pages.has(page)) throw new Error(`Duplicate subject slug in ${field.id} year ${subject.year}: ${subject.slug}`);
      pages.add(page);
      if ((subject.links?.length || 0) + subjectPlaylists(field, subject).length < 3) {
        throw new Error(`Subject ${subject.title} in ${field.id} needs at least 3 links or videos to have its own page; remove its "slug" until then`);
      }
    }
    for (const [year, library] of Object.entries(field.libraries || {})) {
      for (const video of library.videos || []) {
        if (video.subjects !== undefined && (!Array.isArray(video.subjects) || video.subjects.some((slug) => !pages.has(`${year}/${slug}`)))) {
          throw new Error(`Video "${video.title}" in ${field.id} year ${year} has unknown "subjects": ${JSON.stringify(video.subjects)}`);
        }
      }
    }
  }
}
