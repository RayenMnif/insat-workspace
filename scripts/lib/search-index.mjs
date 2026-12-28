import { fieldYears, fieldYearPath } from '../../src/templates/index.mjs';
export function buildSearchIndex({ categories, subjects, links, videos, drives, fields = [] }) {
  const categoryTitle = new Map(categories.map((category) => [category.id, category.title]));
  const entries = [];
  for (const field of fields) {
    const url = field.id === 'mpi' ? 'mpi.html' : `fields/${field.id}.html`;
    entries.push({
      type: 'Workspace',
      title: `${field.name} Workspace`,
      meta: field.group === 'preparatory' ? 'First year' : 'Engineering cycle',
      url,
      external: false,
    });
    if (field.id !== 'mpi') {
      for (const year of fieldYears(field)) {
        entries.push({ type: 'Workspace', title: `${field.name} Year ${year} Workspace`, meta: `${field.name} · Year ${year}`, url: fieldYearPath(field, year), external: false });
      }
      for (const [year, library] of Object.entries(field.libraries || {})) {
        for (const item of library.videos || []) entries.push({ type: 'Video', title: item.title, meta: `${field.name} · Year ${year}${item.semester ? ` · Semester ${item.semester}` : ''}`, url: item.url, external: true });
        for (const item of library.drives || []) entries.push({ type: 'Drive', title: item.title, meta: `${field.name} · Year ${year}${item.semester ? ` · Semester ${item.semester}` : ''}`, url: item.url, external: true });
      }
      for (const [index, subject] of (field.subjects || []).entries()) {
        entries.push({
          type: 'Subject',
          title: subject.title,
          meta: `${field.name} · Year ${subject.year}${subject.semester ? ` · Semester ${subject.semester}` : ''}`,
          tags: subject.tags || [],
          url: `fields/${field.id}/year-${subject.year}.html#subject-${index}`,
          external: false,
        });
        for (const link of subject.links || []) {
          entries.push({ type: 'Resource', title: link.title, meta: `${field.name} · ${subject.title}`, url: link.url, external: true });
        }
      }
    }
  }
  for (const subject of subjects) {
    const category = categoryTitle.get(subject.category);
    entries.push({
      type: 'Subject',
      title: subject.title,
      meta: `${category} · ${subject.links.length} ${subject.links.length === 1 ? 'resource' : 'resources'}`,
      tags: subject.tags || [],
      url: `subjects/${subject.slug}.html`,
      external: false,
    });
    for (const link of subject.links) {
      entries.push({ type: 'Resource', title: link.title, meta: `${subject.title} · ${category}`, url: link.url, external: true });
    }
  }
  for (const link of links.items) {
    entries.push({ type: 'Resource', title: link.title, meta: 'Useful website', url: link.url, external: true });
  }
  for (const video of videos) {
    entries.push({ type: 'Video', title: video.title, meta: `YouTube video · ${video.subject}`, url: video.url, external: true });
  }
  for (const group of [...drives.groups, ...drives.archive.groups]) {
    for (const item of group.items) {
      entries.push({ type: 'Drive', title: item.title, meta: `Shared drives · ${group.title}`, url: item.url, external: true });
    }
  }
  return entries;
}
