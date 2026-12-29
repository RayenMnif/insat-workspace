import { directoryRow, driveLinkList, emptyState, esc, externalLinkList, favoritesSection, group, newIssueUrl, pageHeader, pluralize } from '../components.mjs';
import { SECTION_ICONS } from '../icons.mjs';
import { breadcrumbLd, collectionLd, layout, subjectLd } from '../layout.mjs';
import { cleanUrl } from '../url.mjs';

export const fieldYears = (field) => field.group === 'preparatory' ? [1] : [2, 3, 4, 5];
// Students name a program and year together: GL2, IIA3.
export const yearName = (field, year) => `${field.name}${year}`;
export const fieldSections = ['drives', 'resources', 'videos'];

export const sectionCount = (field, year, section) =>
  section === 'resources'
    ? (field.subjects || []).filter((subject) => subject.year === year).reduce((sum, subject) => sum + (subject.links?.length || 0), 0)
    : field.libraries?.[year]?.[section]?.length || 0;
// Years and sections with something in them. Pages for the others are noindex and not in the sitemap.
export const yearSections = (field, year) => fieldSections.filter((section) => sectionCount(field, year, section));
export const contentYears = (field) =>
  fieldYears(field).filter((year) => field.subjects?.some((subject) => subject.year === year) || yearSections(field, year).length);

const crumbsLd = (site, crumbs) =>
  breadcrumbLd([['Home', ''], ...crumbs].map(([name, href]) => ({ name, url: new URL(cleanUrl(href), site.url).href })));
const pageLd = (site, path, title, description, crumbs) => [collectionLd(site, site.url, path, title, description), crumbsLd(site, crumbs)];

export const fieldYearPath = (field, year) => `fields/${field.id}/year-${year}.html`;
export const fieldSubjectPath = (field, subject) => `fields/${field.id}/year-${subject.year}/${subject.slug}.html`;
export const fieldSectionPath = (field, year, section) => `fields/${field.id}/year-${year}/${section}.html`;

// `title` also keys saved calculator marks, so a clearer name goes in `fullTitle`.
export const subjectName = (subject) => subject.fullTitle || subject.title;
export const subjectPlaylists = (field, subject) =>
  subject.slug ? (field.libraries?.[subject.year]?.videos || []).filter((video) => video.subjects?.includes(subject.slug)) : [];

const DOC_TYPES = {
  cours: /\bcours\b/i,
  TD: /\bTD\b/i,
  TP: /\bTP\b/i,
  DS: /\bDS\b/,
  examens: /\bexam/i,
  corrigés: /corrig|solution/i,
  résumés: /résumé/i,
};
const andList = new Intl.ListFormat('en-GB');

// Search titles and descriptions only name the document types that the links mention.
export function subjectSeo({ site, name, also = '', program, semester, links, videos }) {
  const types = Object.keys(DOC_TYPES).filter((type) => links.some((link) => DOC_TYPES[type].test(link.title)));
  const shown = ['cours', 'TD', 'TP', 'examens'].filter((type) => types.includes(type));
  const title = () => `${name} ${program}${shown.length ? `: ${shown.join(', ')}` : ''}`;
  while (shown.length && `${title()} · ${site.name}`.length > 70) shown.pop();
  const counts = [links.length && pluralize(links.length, 'link'), videos.length && pluralize(videos.length, 'video')].filter(Boolean).join(', ');
  return {
    types,
    title: title(),
    description: `${name}${also ? ` (${also})` : ''} for ${program} at INSAT${semester ? `, semester ${semester}` : ''}: ${types.length ? andList.format(types) : 'links'} shared by students (${counts}).`,
  };
}

const sectionDetails = {
  drives: { seoTitle: 'shared drives', unit: 'drive', title: 'Shared drives', text: 'Google Drive and MEGA folders shared by students.' },
  resources: { seoTitle: 'cours, TD and past exams', unit: 'link', title: 'Resources', text: 'Cours, TD, TP, DS and examens organized by subject.' },
  videos: { seoTitle: 'videos and playlists', unit: 'playlist', title: 'Videos', text: 'Videos and playlists sorted by semester.' },
};

const HOME_CRUMB = { label: 'Workspaces', href: 'index.html' };
const TABS = { overview: 'Overview', drives: 'Drives', resources: 'Resources', videos: 'Videos' };
const tabList = (current, href) => Object.entries(TABS).map(([key, label]) => ({ label, href: href(key), current: key === current }));

export function mpiHeader({ section, title, lead }) {
  return pageHeader({
    crumbs: [HOME_CRUMB],
    title,
    lead: esc(lead),
    tabs: tabList(section, (key) => (key === 'overview' ? 'mpi.html' : `${key}.html`)),
    tabsLabel: 'MPI workspace',
  });
}

function yearHeader({ field, year, section, root }) {
  const name = yearName(field, year);
  return pageHeader({
    root,
    crumbs: [HOME_CRUMB, { label: field.name, href: `fields/${field.id}.html` }],
    title: section === 'overview' ? `${name} Workspace` : `${name} ${sectionDetails[section].title.toLowerCase()}`,
    lead: `<span lang="fr">${esc(field.nameFr)}</span>, year ${year}`,
    tabs: tabList(section, (key) => (key === 'overview' ? fieldYearPath(field, year) : fieldSectionPath(field, year, key))),
    tabsLabel: `${name} workspace`,
  });
}

const shareDrive = (site, title, text) =>
  emptyState({ title, text, href: newIssueUrl(site.repoUrl, 'add-drive.yml'), action: 'Share a drive' });

// Subjects side by side by semester, or one list when no semester is known.
function semesterColumns(subjects, renderItem) {
  const column = (semester) => {
    const items = subjects.filter((subject) => subject.semester === semester);
    if (!items.length) return '';
    return `<div>${semester ? `<h3>Semester ${semester}</h3>` : ''}<ul class="subject-list">${items.map(renderItem).join('\n')}</ul></div>`;
  };
  return `<div class="semester-columns">${[1, 2, undefined].map(column).join('')}</div>`;
}

const subjectItem = ({ id = '', href = '', title, links = 0 }) =>
  `<li${id ? ` id="${id}"` : ''}>${href
    ? `<a href="${esc(href)}"><span>${esc(title)}</span><span class="link-source">${pluralize(links, 'link')}</span></a>`
    : `<span>${esc(title)}</span>`}</li>`;

export function fieldPage({ site, field }) {
  const rows = fieldYears(field).map((year) => {
    const count = (section, unit) => sectionCount(field, year, section) && pluralize(sectionCount(field, year, section), unit);
    const subjects = (field.subjects || []).filter((subject) => subject.year === year).length;
    const meta = [count('drives', 'drive'), subjects && pluralize(subjects, 'subject'), count('videos', 'playlist')].filter(Boolean);
    return directoryRow({
      href: cleanUrl(`${field.id}/year-${year}.html`),
      title: yearName(field, year),
      text: `Year ${year}`,
      meta: meta.length ? meta : ['Nothing shared yet'],
      empty: !contentYears(field).includes(year),
    });
  }).join('\n');
  const path = `fields/${field.id}.html`;
  const empty = !contentYears(field).length;
  const body = `${pageHeader({
    root: '../',
    crumbs: [HOME_CRUMB],
    title: `${field.name} Workspace`,
    lead: `<span lang="fr">${esc(field.nameFr)}</span> (${esc(field.description)})`,
  })}
  <div class="container page-body">
    ${empty ? shareDrive(site, `No ${field.name} drives yet`, `If you study ${field.name}, share a Google Drive or MEGA folder and it will be listed here.`) : ''}
    ${group({ title: 'Years', body: `<ul class="directory">${rows}</ul>` })}
  </div>`;
  const title = `${field.name} – ${field.nameFr}`;
  const description = `${field.nameFr} (${field.description}) at INSAT: cours, TD, examens and drives shared by students, by year and subject.`;
  return layout({ site, baseUrl: site.url, path, root: '../', title, description, noindex: empty,
    active: 'workspaces', body, jsonLd: pageLd(site, path, title, description, [[field.name, path]]) });
}

function renderSemesterGroups(items, render) {
  if (!items.some((item) => item.semester)) return render(items);
  return [1, 2, undefined].map((semester) => {
    const own = items.filter((item) => item.semester === semester);
    return own.length ? render(own, semester ? `Semester ${semester}` : 'Other') : '';
  }).join('\n');
}

const yearSubjects = (field, year) =>
  (field.subjects || []).map((subject, id) => ({ ...subject, id })).filter((subject) => subject.year === year);

export function fieldYearPage({ site, field, year }) {
  const name = yearName(field, year);
  const subjects = yearSubjects(field, year);
  const sections = yearSections(field, year);
  const rows = sections.map((section) => {
    const { title, text, unit } = sectionDetails[section];
    return directoryRow({ href: cleanUrl(`year-${year}/${section}.html`), icon: SECTION_ICONS[section], title, text, meta: [pluralize(sectionCount(field, year, section), unit)] });
  }).join('\n');
  const subjectGroup = subjects.length
    ? group({
        title: `${name} subjects`,
        note: sections.includes('resources') ? pluralize(subjects.length, 'subject') : `${pluralize(subjects.length, 'subject')}, no files yet`,
        body: semesterColumns(subjects, (subject) => subjectItem({
          id: `subject-${subject.id}`,
          href: subject.slug ? `year-${year}/${subject.slug}` : subject.links?.length ? cleanUrl(`year-${year}/resources.html#subject-${subject.id}`) : '',
          title: subjectName(subject),
          links: subject.links?.length,
        })),
      })
    : '';
  const path = fieldYearPath(field, year);
  const body = `${yearHeader({ field, year, section: 'overview', root: '../../' })}
  <div class="container page-body">
    ${rows ? group({ title: 'Library', body: `<ul class="directory">${rows}</ul>` }) : ''}
    ${subjectGroup}
    ${rows ? '' : shareDrive(site, `Nothing shared for ${name} yet`, `Share a Google Drive or MEGA folder from ${name} and it will be listed here.`)}
  </div>`;
  const title = `${name} – ${field.nameFr}`;
  const counts = [[sectionCount(field, year, 'drives'), 'shared drive'], [subjects.length, 'subject'], [sectionCount(field, year, 'videos'), 'playlist']]
    .filter(([count]) => count).map(([count, unit]) => pluralize(count, unit)).join(', ');
  const description = `${name} at INSAT (${field.nameFr}, year ${year}): ${counts || 'no drives or subjects have been added yet'}.`;
  return layout({ site, baseUrl: site.url, path, root: '../../', title, description, noindex: !contentYears(field).includes(year),
    active: 'workspaces', body,
    jsonLd: pageLd(site, path, title, description, [[field.name, `fields/${field.id}.html`], [name, path]]) });
}

export function fieldSectionPage({ site, field, year, section }) {
  const detail = sectionDetails[section];
  const name = yearName(field, year);
  const count = sectionCount(field, year, section);
  let content;
  if (!count) {
    content = section === 'drives'
      ? shareDrive(site, `No ${name} drives yet`, `Share a Google Drive or MEGA folder from ${name} and it will be listed here.`)
      : emptyState({
          title: `No ${name} ${section} yet`,
          text: `Know a good ${section === 'videos' ? 'playlist' : 'course, exercise sheet or past exam'} for ${name}? Send the link and it will be listed here.`,
          href: newIssueUrl(site.repoUrl, 'contact.yml'),
          action: 'Send a link',
        });
  } else if (section === 'resources') {
    content = renderSemesterGroups(yearSubjects(field, year), (items, semester = '') => {
      const paged = items.filter((subject) => subject.slug);
      const missing = items.filter((subject) => !subject.slug && !subject.links?.length);
      const rows = paged.map((subject) => directoryRow({
        href: subject.slug,
        title: subjectName(subject),
        lang: 'fr',
        text: subjectSeo({ site, name: subject.title, program: name, links: subject.links || [], videos: [] }).types.join(', '),
        meta: [pluralize(subject.links?.length || 0, 'link'), subjectPlaylists(field, subject).length && pluralize(subjectPlaylists(field, subject).length, 'playlist')],
      })).join('\n');
      return (rows ? group({ title: semester || `${name} subjects`, note: pluralize(paged.length, 'subject'), body: `<ul class="directory">${rows}</ul>` }) : '')
        + items.filter((subject) => !subject.slug && subject.links?.length).map((subject) => group({
        id: `subject-${subject.id}`,
        title: subjectName(subject),
        note: [semester, pluralize(subject.links.length, 'link')].filter(Boolean).join(', '),
        body: externalLinkList(subject.links),
      })).join('\n') + (missing.length ? `<p class="meta">No files yet for ${missing.map((subject) => esc(subjectName(subject))).join(', ')}.</p>` : '');
    });
  } else {
    content = renderSemesterGroups(field.libraries[year][section], (items, semester = detail.title) => group({
      title: semester,
      note: pluralize(items.length, detail.unit),
      body: section === 'drives' ? driveLinkList(items) : externalLinkList(items, { source: false }),
    }));
  }
  const path = fieldSectionPath(field, year, section);
  const body = `${yearHeader({ field, year, section, root: '../../../' })}
  <div class="container page-body">${section === 'drives' ? favoritesSection() : ''}${content}
  </div>`;
  const title = `${name} ${detail.seoTitle}`;
  const description = `${count ? pluralize(count, detail.unit) : `No ${detail.unit}s yet`} for ${name} at INSAT (${field.nameFr}, year ${year}). ${detail.text}`;
  return layout({ site, baseUrl: site.url, path, root: '../../../', title, description, noindex: !count,
    active: 'workspaces', body,
    jsonLd: pageLd(site, path, title, description, [[field.name, `fields/${field.id}.html`], [name, fieldYearPath(field, year)], [detail.title, path]]),
    scripts: section === 'drives' ? '<script type="module" src="../../../assets/js/favorites.js"></script>' : '' });
}

export function fieldSubjectPage({ site, field, subject }) {
  const { year, semester, links = [], tags = [] } = subject;
  const program = yearName(field, year);
  const name = subjectName(subject);
  const videos = subjectPlaylists(field, subject);
  const also = tags.join(', ');
  const { types, title, description } = subjectSeo({ site, name, also, program, semester, links, videos });
  const related = field.subjects.filter((item) => item.slug && item.slug !== subject.slug && item.year === year && item.semester === semester);
  const path = fieldSubjectPath(field, subject);
  const section = fieldSectionPath(field, year, 'resources');
  const body = `${pageHeader({
    root: '../../../',
    crumbs: [HOME_CRUMB, { label: field.name, href: `fields/${field.id}.html` }, { label: program, href: fieldYearPath(field, year) }, { label: 'Resources', href: section }],
    title: name,
    lang: 'fr',
    lead: esc(`${program}${semester ? `, semester ${semester}` : ''}.${types.length ? ` Student folders with ${andList.format(types)}.` : ''}${also ? ` Also called ${also}.` : ''}`),
  })}
  <div class="container page-body">
    ${links.length ? group({ title: 'Files and links', note: pluralize(links.length, 'link'), body: externalLinkList(links) }) : ''}
    ${videos.length ? group({ title: 'Videos', note: pluralize(videos.length, 'playlist'), body: externalLinkList(videos, { source: false }) }) : ''}
    ${related.length ? group({ title: `More ${program} subjects`, note: semester ? `Semester ${semester}` : '', body: `<ul class="toc">${related.map((item) => `<li><a href="${item.slug}" lang="fr">${esc(subjectName(item))}</a></li>`).join('')}</ul>` }) : ''}
  </div>`;
  return layout({ site, baseUrl: site.url, path, root: '../../../', title, description, active: 'workspaces', body,
    jsonLd: [
      subjectLd(site, path, { title, description, name, program, types }),
      crumbsLd(site, [[field.name, `fields/${field.id}.html`], [program, fieldYearPath(field, year)], ['Resources', section], [name, path]]),
    ] });
}

// MPI subjects carry their semester as a tag.
export const subjectSemester = (subject) => Number(subject.tags?.find((tag) => /^semester [12]$/.test(tag))?.slice(-1)) || undefined;

export function mpiPage({ site, subjects, videos, stats }) {
  const baseUrl = site.url;
  const counts = {
    drives: pluralize(stats.drives, 'drive'),
    resources: pluralize(stats.links, 'link'),
    videos: pluralize(videos.length, 'video'),
  };
  const rows = site.home.features
    .map((feature) => directoryRow({ href: feature.href, icon: SECTION_ICONS[feature.href], title: feature.title, text: feature.text, meta: [counts[feature.href]] }))
    .join('\n');
  const bySemester = subjects.map((subject) => ({ ...subject, semester: subjectSemester(subject) }));

  const body = `${mpiHeader({ section: 'overview', title: site.home.title, lead: site.home.lead })}
<div class="container page-body">
  ${group({ title: 'Library', body: `<ul class="directory">${rows}</ul>` })}
  ${group({
    title: 'MPI subjects',
    note: pluralize(subjects.length, 'subject'),
    body: semesterColumns(bySemester, (subject) => subjectItem({ href: cleanUrl(`subjects/${subject.slug}.html`), title: subject.title, links: subject.links.length })),
  })}
</div>`;

  const title = 'MPI – Mathématiques, physique et informatique';
  const description = `First-year MPI at INSAT: ${stats.drives} shared drives, ${stats.subjects} subjects with cours, TD, TP and past exams (examens), and ${videos.length} videos.`;
  return layout({
    site,
    baseUrl,
    path: 'mpi.html',
    title,
    description,
    active: 'workspaces',
    body,
    jsonLd: pageLd(site, 'mpi.html', title, description, [['MPI', 'mpi.html']]),
  });
}
