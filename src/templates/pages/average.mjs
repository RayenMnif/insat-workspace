import { esc, pageHeader } from '../components.mjs';
import { layout } from '../layout.mjs';
import { yearName } from './workspace.mjs';

export function mpiCalculatorSubjects(mpiSubjects) {
  const scoreKeys = {
    algebre2: 'algebre2', analyse2: 'analyse2', algo1: 'algo1', algo2: 'algo2', prog1: 'prog1',
    sl: 'sl', circuit: 'cel', electronique: 'en', meca: 'mec', thermo: 'the',
  };
  return mpiSubjects.flatMap((subject) => {
    if (subject.slug === 'math-s1') return [
      { title: 'Analyse 1', semester: 1, scoreKey: 'analyse1' },
      { title: 'Algèbre 1', semester: 1, scoreKey: 'algebre1' },
    ];
    const row = {
      title: subject.title,
      scoreKey: scoreKeys[subject.slug],
      semester: Number(subject.tags?.find((tag) => /^semester [12]$/.test(tag))?.slice(-1)) || undefined,
    };
    return subject.slug === 'prog1' ? [row, { title: 'Prog 2', semester: 2, scoreKey: 'prog2' }] : [row];
  });
}

export function averagePage({ site, fields = [], mpiSubjects = [] }) {
  const programs = fields.map((field) => ({
    ...field,
    subjects: field.id === 'mpi' && !(field.subjects?.length)
      ? mpiCalculatorSubjects(mpiSubjects)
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
          <label class="average-input"><span class="visually-hidden">Mark out of 20 for ${esc(subject.title)}</span><input type="text" inputmode="decimal" autocomplete="off" data-average-note${field.id === 'mpi' && subject.scoreKey ? ` data-score-key="${esc(subject.scoreKey)}"` : ''}></label>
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
        ${field.id === 'mpi' ? '<p class="meta" data-legacy-math hidden>Your saved Math Semester 1 mark cannot be split automatically. Enter Analyse 1 and Algèbre 1 to replace it.</p>' : ''}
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
      <section class="field-scores" data-field-scores hidden aria-labelledby="field-scores-title">
        <h3 id="field-scores-title">MPI field scores</h3>
        <dl class="field-score-list">${[['imi', 'IMI', 100], ['iia', 'IIA', 120], ['rt', 'RT', 100], ['gl', 'GL', 120]].map(([key, name, max]) =>
          `<div><dt>${name}</dt><dd><span data-field-score="${key}">–</span><small>/${max}</small></dd></div>`
        ).join('')}</dl>
        <p class="meta">Scores use the current weighted average and are provisional while marks are missing. Each score appears once its required marks are entered.</p>
      </section>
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
