import { esc, NEW_TAB, newIssueUrl, pageHeader } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout, pageScript, webAppLd } from '../layout.mjs';
import { fieldYears, singleYear, subjectSemester, yearName } from './workspace.mjs';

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

// `grading` holds the official subjects of a program's year, and replaces the workspace subjects of that year here.
export function averagePage({ site, fields = [], mpiSubjects = [], grading = {} }) {
  const programs = fields.map((field) => ({
    ...field,
    subjects: field.id === 'mpi' && !(field.subjects?.length)
      ? mpiCalculatorSubjects(mpiSubjects)
      : [...(grading[field.id] || []), ...(field.subjects || []).filter((subject) => !grading[field.id]?.some(({ year }) => year === subject.year))],
  }));
  const defaultId = programs.find((field) => field.subjects.length > 0)?.id || programs[0]?.id || '';
  const options = programs
    .map(
      (field) =>
        `<option value="${esc(field.id)}"${field.subjects.length === 0 ? ' disabled' : ''}${field.id === defaultId ? ' selected' : ''}>${esc(field.name)}, ${esc(field.nameFr)}${field.subjects.length === 0 ? ' (no subjects yet)' : ''}</option>`
    )
    .join('\n');

  const firstYear = (field) => fieldYears(field).find((year) => field.subjects.some((subject) => subject.year === year)) || fieldYears(field)[0];
  const yearBars = programs
    .filter((field) => !singleYear(field) && field.subjects.length)
    .map((field) => `<div class="average-years" role="group" aria-label="${esc(field.name)} year" data-average-years="${esc(field.id)}" hidden>${fieldYears(field)
      .map((year) => `<button type="button" aria-pressed="${year === firstYear(field)}" data-average-year-button="${year}">${esc(yearName(field, year))}</button>`).join('')}</div>`)
    .join('\n');

  // One panel per year, so each year has its own average.
  const panels = programs
    .flatMap((field) => (singleYear(field) ? [field] : fieldYears(field).map((year) => ({ ...field, year, subjects: field.subjects.filter((subject) => subject.year === year) }))))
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
          return `<li class="average-row" data-average-row data-average-key="${esc([field.id, label, subject.savedAs || subject.title].join('|'))}">
          <span class="average-subject">${tpToggle ? `<span class="average-title"><strong>${esc(subject.title)}</strong>${tpToggle}</span>` : `<strong>${esc(subject.title)}</strong>`}${parts ? `<span class="average-parts">${parts}</span>` : ''}</span>
          <label class="average-input"><span class="visually-hidden">Mark out of 20 for ${esc(subject.title)}</span><input type="text" inputmode="decimal" autocomplete="off" data-average-note${field.id === 'mpi' && subject.scoreKey ? ` data-score-key="${esc(subject.scoreKey)}"` : ''}></label>
          <span class="average-coef"><span class="visually-hidden">Coefficient for ${esc(subject.title)}: </span><span data-average-coef>${subject.coefficient ?? 1}</span></span>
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
      return `<div class="average-panel" data-average-panel="${esc(field.id)}"${field.year ? ` data-average-year="${field.year}"` : ''}${field.id === defaultId ? '' : ' hidden'}>
        ${field.id === 'mpi' ? '<p class="meta" data-legacy-math hidden>Your saved Math Semester 1 mark cannot be split automatically. Enter Analyse 1 and Algèbre 1 to replace it.</p>' : ''}
        ${content}
      </div>`;
    })
    .join('\n');

  const body = `${pageHeader({ title: 'Grade calculator', lead: 'Enter your marks to get your weighted average out of 20.' })}
<div class="container page-body">
  <div class="average-layout">
    <section class="average-form" aria-label="Marks">
      <label class="field" for="average-program">
        <span>Program</span>
        <select id="average-program" data-average-program>
          ${options}
        </select>
      </label>
      ${yearBars}
      <p class="meta">Coefficients are filled in for every program. Some years follow the 2022–2023 plan d’études, so check them against your current one and report any that changed with the button at the bottom. Enter your DS, TP and exam marks where they are shown, or type the subject mark directly. Tick TP if the subject has one. Subjects without a mark are ignored. Your marks are saved in this browser only.</p>
      ${panels}
      <div class="actions">
        <button class="btn btn-secondary" type="button" data-average-reset>${icon('refresh')}Reset marks</button>
        <a class="btn btn-secondary" href="${esc(newIssueUrl(site.repoUrl, 'coefficient.yml'))}" target="_blank" rel="noopener noreferrer">${icon('flag')}Report a changed coefficient${NEW_TAB}</a>
      </div>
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

  const description = 'Calculate your weighted average out of 20 at INSAT (calcul de moyenne), for MPI, CBA, GL, RT, IIA, IMI, CH or BIO: enter your marks, the coefficients are filled in.';
  return layout({
    site,
    baseUrl: site.url,
    path: 'average.html',
    title: 'Grade calculator (calcul de moyenne)',
    description,
    active: 'average',
    body,
    jsonLd: [webAppLd(site, 'average.html', 'INSAT grade calculator', description)],
    scripts: pageScript('average.js'),
  });
}
