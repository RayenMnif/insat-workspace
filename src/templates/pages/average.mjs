import { esc, pageHeader } from '../components.mjs';
import { layout } from '../layout.mjs';
import { yearName } from './workspace.mjs';

export function averagePage({ site, fields = [], mpiSubjects = [] }) {
  const programs = fields.map((field) => ({
    ...field,
    subjects: field.id === 'mpi' && !(field.subjects?.length)
      ? mpiSubjects.map((subject) => ({
          title: subject.title,
          semester: Number(subject.tags?.find((tag) => /^semester [12]$/.test(tag))?.slice(-1)) || undefined,
        }))
      : field.subjects || [],
  }));
  const defaultId = programs.find((field) => field.subjects.length > 0)?.id || programs[0]?.id || '';
  const options = programs
    .map(
      (field) =>
        `<option value="${esc(field.id)}"${field.subjects.length === 0 ? ' disabled' : ''}${field.id === defaultId ? ' selected' : ''}>${esc(field.name)}, ${esc(field.nameFr)}${field.subjects.length === 0 ? ' (no subjects yet)' : ''}</option>`
    )
    .join('\n');

  const panels = programs
    .map((field) => {
      const groups = new Map();
      for (const subject of field.subjects) {
        // Saved marks are keyed by this label, so it keeps its original wording; only the heading shows GL2.
        const label = [subject.year ? `Year ${subject.year}` : '', subject.semester ? `Semester ${subject.semester}` : ''].filter(Boolean).join(' · ');
        groups.set(label, [...(groups.get(label) || []), subject]);
      }
      const renderRows = (label, subjects) => subjects
        .map((subject) => {
          return `<li class="average-row" data-average-row data-average-key="${esc([field.id, label, subject.title].join('|'))}">
          <span class="average-subject"><strong>${esc(subject.title)}</strong></span>
          <label class="average-input"><span class="visually-hidden">Mark out of 20 for ${esc(subject.title)}</span><input type="text" inputmode="decimal" autocomplete="off" data-average-note></label>
          <label class="average-input"><span class="visually-hidden">Coefficient for ${esc(subject.title)}</span><input type="text" inputmode="decimal" value="${esc(String(subject.coefficient ?? 1))}" autocomplete="off" data-average-coef></label>
        </li>`;
        })
        .join('\n');
      const content = field.subjects.length
        ? `<div class="average-row average-head" aria-hidden="true"><span>Subject</span><span>Mark /20</span><span>Coef.</span></div>
        ${[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([label, subjects]) => `<section data-average-group>
          ${label ? `<h2 class="average-group-title">${esc(label.replace(/^Year (\d) · /, (_, year) => `${yearName(field, year)} `))} <span data-average-group-value></span></h2>` : ''}
          <ol class="average-rows">${renderRows(label, subjects)}</ol>
        </section>`).join('\n')}`
        : '';
      return `<div class="average-panel" data-average-panel="${esc(field.id)}"${field.id === defaultId ? '' : ' hidden'}>
        ${content}
      </div>`;
    })
    .join('\n');

  const body = `${pageHeader({ title: 'Grade calculator', lead: 'Enter your marks and coefficients to get your weighted average out of 20.' })}
<div class="container page-body">
  <div class="average-layout">
    <section class="average-form" aria-label="Marks">
      <label class="field" for="average-program">
        <span>Program</span>
        <select id="average-program" data-average-program>
          ${options}
        </select>
      </label>
      <p class="meta">Coefficients start at 1, so enter the ones from your program. Subjects without a mark are ignored. Your marks are saved in this browser only.</p>
      ${panels}
      <button class="btn btn-secondary" type="button" data-average-reset>Reset marks</button>
    </section>

    <aside class="average-result" aria-labelledby="average-result-title">
      <h2 id="average-result-title">Weighted average</h2>
      <p class="average-value is-empty"><span data-average-value>–</span><span class="average-out">/20</span></p>
      <p class="meta" data-average-meta>Enter a mark to see your average.</p>
      <p class="average-message" role="status" aria-live="polite" data-average-message></p>
    </aside>
  </div>
  <noscript><p class="meta">The calculator needs JavaScript to run.</p></noscript>
</div>`;

  return layout({
    site,
    baseUrl: site.url,
    path: 'average.html',
    title: 'Grade calculator (calcul de moyenne)',
    description: 'Calculate your weighted average out of 20 for MPI or GL at INSAT (calcul de moyenne): enter each mark and its coefficient.',
    active: 'average',
    body,
    scripts: '<script type="module" src="assets/js/average.js"></script>',
  });
}
