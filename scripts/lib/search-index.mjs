import { contentYears, fieldSubjectPath, fieldYearPath, pluralize, subjectName, yearName } from '../../src/templates/index.mjs';
import { cleanUrl } from '../../src/templates/url.mjs';

export function buildSearchIndex({ categories, subjects, links, videos, drives, fields = [] }) {
  const categoryTitle = new Map(categories.map((category) => [category.id, category.title]));
  const subjectTitle = new Map(subjects.map((subject) => [subject.slug, subject.title]));
  const entries = [];
  for (const field of fields) {
    const url = cleanUrl(field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`);
    entries.push({
      type: 'Workspace',
      title: `${field.name} Workspace`,
      meta: field.nameFr,
      url,
      external: false,
    });
    if (field.id !== 'mpi') {
      for (const year of contentYears(field)) {
        entries.push({ type: 'Workspace', title: `${yearName(field, year)} Workspace`, meta: field.nameFr, tags: [`year ${year}`], url: cleanUrl(fieldYearPath(field, year)), external: false });
      }
      for (const [year, library] of Object.entries(field.libraries || {})) {
        for (const item of library.videos || []) entries.push({ type: 'Video', title: item.title, meta: `${yearName(field, year)}${item.semester ? `, semester ${item.semester}` : ''}`, url: item.url, external: true });
        for (const item of library.drives || []) entries.push({ type: 'Drive', title: item.title, meta: `${yearName(field, year)}${item.semester ? `, semester ${item.semester}` : ''}`, url: item.url, external: true });
      }
      for (const [index, subject] of (field.subjects || []).entries()) {
        entries.push({
          type: 'Subject',
          title: subjectName(subject),
          meta: `${yearName(field, subject.year)}${subject.semester ? `, semester ${subject.semester}` : ''}`,
          tags: subject.tags || [],
          url: cleanUrl(subject.slug ? fieldSubjectPath(field, subject) : `${fieldYearPath(field, subject.year)}#subject-${index}`),
          external: false,
        });
        for (const link of subject.links || []) {
          entries.push({ type: 'Resource', title: link.title, meta: `${yearName(field, subject.year)}, ${subjectName(subject)}`, url: link.url, external: true });
        }
      }
    }
  }
  for (const subject of subjects) {
    const category = categoryTitle.get(subject.category);
    entries.push({
      type: 'Subject',
      title: subject.title,
      meta: `${category}, ${pluralize(subject.links.length, 'link')}`,
      tags: subject.tags || [],
      url: cleanUrl(`subjects/${subject.slug}.html`),
      external: false,
    });
    for (const link of subject.links) {
      entries.push({ type: 'Resource', title: link.title, meta: `${subject.title}, ${category}`, url: link.url, external: true });
    }
  }
  for (const link of links.items) {
    entries.push({ type: 'Resource', title: link.title, meta: 'Useful website', url: link.url, external: true });
  }
  for (const video of videos) {
    entries.push({ type: 'Video', title: video.title, meta: video.subjects?.map((slug) => subjectTitle.get(slug)).join(', ') || 'MPI', tags: [video.subject], url: video.url, external: true });
  }
  for (const group of [...drives.groups, ...drives.archive.groups]) {
    for (const item of group.items) {
      entries.push({ type: 'Drive', title: item.title, meta: `Shared drives, ${group.title}`, url: item.url, external: true });
    }
  }
  return entries;
}
