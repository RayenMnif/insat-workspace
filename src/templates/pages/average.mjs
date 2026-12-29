import { esc, pageHeader } from '../components.mjs';
import { layout, webAppLd } from '../layout.mjs';
import { singleYear, subjectSemester, yearName } from './workspace.mjs';

const THEORY = { DS: 0.3, Exam: 0.7 };
const WITH_TP = { DS: 0.25, TP: 0.25, Exam: 0.5 };
const PRACTICAL = { TP: 0.5, Exam: 0.5 };

// Coefficients and weights come from https://github.com/taherdk10/calculmpi
const MPI_GRADING = {
  algebre2: { scoreKey: 'algebre2', coefficient: 3, weights: THEORY },
  analyse2: { scoreKey: 'analyse2', coefficient: 3, weights: THEORY },
  algo1: { scoreKey: 'algo1', coefficient: 3, weights: THEORY },
  algo2: { scoreKey: 'algo2', coefficient: 3.5, weights: THEORY },
  prog1: { scoreKey: 'prog1', coefficient: 2.5, weights: PRACTICAL },
  sl: { scoreKey: 'sl', coefficient: 3.5, weights: WITH_TP },
  electrostat: { coefficient: 3, weights: THEORY },
  circuit: { scoreKey: 'cel', coefficient: 4, weights: WITH_TP },
  meca: { scoreKey: 'mec', coefficient: 4, weights: THEORY },
  optique: { coefficient: 3, weights: WITH_TP },
  electromag: { coefficient: 3.5, weights: THEORY },
  electronique: { scoreKey: 'en', coefficient: 3.5, weights: WITH_TP },
  thermo: { scoreKey: 'the', coefficient: 3.5, weights: THEORY },
  fr1: { coefficient: 1.5, weights: THEORY },
  eng1: { coefficient: 1.5, weights: THEORY },
  droit: { coefficient: 1.5, weights: THEORY },
  eco: { coefficient: 1.5, weights: THEORY },
};

// Subjects whose TP can be switched on or off; `weights` above decides how each one starts.
const TP_OPTIONAL = new Set(['sl', 'circuit', 'optique', 'electrostat', 'meca', 'thermo']);

// Second-semester subjects that have no page of their own.
const MPI_FOLLOW_UPS = {
  prog1: { title: 'Prog 2', semester: 2, scoreKey: 'prog2', coefficient: 2, weights: PRACTICAL },
  fr1: { title: 'Français 2', semester: 2, coefficient: 1.5, weights: THEORY },
  eng1: { title: 'Anglais 2', semester: 2, coefficient: 1.5, weights: THEORY },
};

export function mpiCalculatorSubjects(mpiSubjects) {
  return mpiSubjects.flatMap((subject) => {
    if (subject.slug === 'math-s1') return [
      { title: 'Analyse 1', semester: 1, scoreKey: 'analyse1', coefficient: 3, weights: THEORY },
      { title: 'Algèbre 1', semester: 1, scoreKey: 'algebre1', coefficient: 3, weights: THEORY },
    ];
    const row = {
      title: subject.title,
      semester: subjectSemester(subject),
      ...MPI_GRADING[subject.slug],
      ...(TP_OPTIONAL.has(subject.slug) && { tpOptional: true }),
    };
    return MPI_FOLLOW_UPS[subject.slug] ? [row, MPI_FOLLOW_UPS[subject.slug]] : [row];
  });
}

const partInput = (subject, name, weight, attributes = '') =>
  `<label><span>${name} <span data-average-weight>${weight ? `${weight * 100}%` : 'off'}</span><span class="visually-hidden"> mark for ${esc(subject.title)}</span></span><input type="text" inputmode="decimal" autocomplete="off" data-average-part="${weight}"${attributes}></label>`;

function partInputs(subject) {
  if (!subject.tpOptional) return Object.entries(subject.weights || {}).map(([name, weight]) => partInput(subject, name, weight)).join('');
  return Object.keys(WITH_TP)
    .map((name) => partInput(subject, name, subject.weights[name] || 0,
      ` data-weight-tp="${WITH_TP[name]}" data-weight-no-tp="${THEORY[name] || 0}"${subject.weights[name] ? '' : ' disabled'}`))
    .join('');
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
          const parts = partInputs(subject);
          const tpToggle = subject.tpOptional
            ? `<label class="average-tp"><input type="checkbox" data-average-tp${subject.weights.TP ? ' checked' : ''}> TP<span class="visually-hidden"> included for ${esc(subject.title)}</span></label><small class="average-missing" data-average-missing></small>`
            : '';
          return `<li class="average-row" data-average-row data-average-key="${esc([field.id, label, subject.title].join('|'))}">
          <span class="average-subject">${tpToggle ? `<span class="average-title"><strong>${esc(subject.title)}</strong>${tpToggle}</span>` : `<strong>${esc(subject.title)}</strong>`}${parts ? `<span class="average-parts">${parts}</span>` : ''}</span>
          <label class="average-input"><span class="visually-hidden">Mark out of 20 for ${esc(subject.title)}</span><input type="text" inputmode="decimal" autocomplete="off" data-average-note${field.id === 'mpi' && subject.scoreKey ? ` data-score-key="${esc(subject.scoreKey)}"` : ''}></label>
          <label class="average-input"><span class="visually-hidden">Coefficient for ${esc(subject.title)}</span><input type="text" inputmode="decimal" value="${esc(String(subject.coefficient ?? 1))}" autocomplete="off" data-average-coef></label>
        </li>`;
        })
        .join('\n');
      const content = field.subjects.length
        ? `<div class="average-row average-head" aria-hidden="true"><span>Subject</span><span>Mark /20</span><span>Coef.</span></div>
        ${[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([label, subjects]) => `<section data-average-group>
          ${label ? `<h2 class="average-group-title">${esc(label.replace(/^Year (\d) · /, (_, year) => (singleYear(field) ? '' : `${yearName(field, year)} `)))} <span data-average-group-value></span></h2>` : ''}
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
      <p class="meta">MPI coefficients are filled in: enter your DS, TP and exam marks, or type the subject mark directly. Tick TP if the subject has one. For other programs, coefficients start at 1, so enter your own. Subjects without a mark are ignored. Your marks are saved in this browser only.</p>
      ${panels}
      <button class="btn btn-secondary" type="button" data-average-reset>Reset marks</button>
    </section>

    <aside class="average-result" data-bottom-bar aria-labelledby="average-result-title">
      <h2 id="average-result-title">Weighted average</h2>
      <p class="average-value is-empty"><span data-average-value>–</span><span class="average-out">/20</span></p>
      <p class="meta" data-average-meta>Enter a mark to see your average.</p>
      <details class="field-scores" data-field-scores hidden>
        <summary>MPI field scores</summary>
        <dl class="field-score-list">${[['imi', 'IMI'], ['iia', 'IIA'], ['rt', 'RT'], ['gl', 'GL']].map(([key, name]) =>
          `<div><dt>${name}</dt><dd><span data-field-score="${key}">–</span></dd></div>`
        ).join('')}</dl>
        <p class="meta">Scores use the current weighted average and are provisional while marks are missing. Each score appears once its required marks are entered.</p>
      </details>
      <p class="average-message" role="status" aria-live="polite" data-average-message></p>
    </aside>
  </div>
  <noscript><p class="meta">The calculator needs JavaScript to run.</p></noscript>
</div>`;

  const description = 'Calculate your weighted average out of 20 at INSAT (calcul de moyenne), for MPI, CBA, GL, IIA, IMI or BIO: enter each mark and its coefficient.';
  return layout({
    site,
    baseUrl: site.url,
    path: 'average.html',
    title: 'Grade calculator (calcul de moyenne)',
    description,
    active: 'average',
    body,
    jsonLd: [webAppLd(site, 'average.html', 'INSAT grade calculator', description)],
    scripts: '<script type="module" src="assets/js/average.js"></script>',
  });
}
