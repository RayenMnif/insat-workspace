import { GRADES_KEY, LEGACY_MATH_KEY, computeAverage, computeFieldScores, migrateMpiScoreMarks, parseCoefficient, parseGrade, parseSavedGrades, restoreTpMarks } from './average-core.js';
import { slideIn } from './slide.js';

const select = document.querySelector('[data-average-program]');
const panels = [...document.querySelectorAll('[data-average-panel]')];
const valueEl = document.querySelector('[data-average-value]');
const metaEl = document.querySelector('[data-average-meta]');
const messageEl = document.querySelector('[data-average-message]');
const resetBtn = document.querySelector('[data-average-reset]');
const scorePanel = document.querySelector('[data-field-scores]');
if (scorePanel && window.matchMedia('(min-width: 860px)').matches) scorePanel.open = true;
const legacyNotice = document.querySelector('[data-legacy-math]');

if (select && panels.length) {
  const yearBars = [...document.querySelectorAll('[data-average-years]')];
  const years = Object.fromEntries(yearBars.map((bar) => [bar.dataset.averageYears, bar.querySelector('[aria-pressed="true"]').dataset.averageYearButton]));
  const activePanel = () => panels.find((panel) => !panel.hidden);

  const fields = (row) => ({ note: row.querySelector('[data-average-note]'), coef: row.querySelector('[data-average-coef]'), parts: [...row.querySelectorAll('[data-average-part]')], tp: row.querySelector('[data-average-tp]') });
  const allRows = [...document.querySelectorAll('[data-average-row]')];
  let legacyMath = null;

  function showEmpty() {
    valueEl.textContent = '–';
    valueEl.parentElement.classList.add('is-empty');
  }

  function load() {
    let saved;
    try {
      saved = migrateMpiScoreMarks(parseSavedGrades(localStorage.getItem(GRADES_KEY)));
    } catch {
      return;
    }
    for (const row of allRows) {
      const { note, coef, parts, tp } = fields(row);
      const values = saved.rows[row.dataset.averageKey];
      const marks = tp ? restoreTpMarks(values, tp.defaultChecked) : values;
      if (tp) tp.checked = marks.hasTp;
      note.value = values ? values.grade : '';
      note.readOnly = false;
      // Rows saved before the official coefficients were added have no marks in parts, and their coefficient 1 was only the old default.
      coef.value = values && (values.official || values.parts?.length || values.coefficient !== '1') ? values.coefficient : coef.defaultValue;
      parts.forEach((part, index) => { part.value = marks?.parts?.[index] ?? ''; });
    }
    legacyMath = saved.rows[LEGACY_MATH_KEY] || null;
    for (const bar of yearBars) {
      const id = bar.dataset.averageYears;
      const year = saved.years?.[id];
      if ([...bar.children].some((button) => button.dataset.averageYearButton === year)) years[id] = year;
    }
    if (panels.some((panel) => panel.dataset.averagePanel === saved.program && panel.querySelector('[data-average-row]'))) select.value = saved.program;
  }

  function save() {
    const rows = {};
    for (const row of allRows) {
      const { note, coef, parts, tp } = fields(row);
      if (note.value || coef.value !== coef.defaultValue || parts.some((part) => part.value) || (tp && tp.checked !== tp.defaultChecked)) {
        rows[row.dataset.averageKey] = { grade: note.value, coefficient: coef.value, parts: parts.map((part) => part.value), ...(tp && { hasTp: tp.checked }), ...(coef.defaultValue !== '1' && { official: true }) };
      }
    }
    if (legacyMath) rows[LEGACY_MATH_KEY] = legacyMath;
    try {
      localStorage.setItem(GRADES_KEY, JSON.stringify({ program: select.value, years, rows }));
    } catch {
      // The calculator still works for this visit if storage is unavailable.
    }
  }

  const averageOf = (container, options) =>
    computeAverage([...container.querySelectorAll('[data-average-row]')].map((row) => ({ grade: fields(row).note.value, coefficient: fields(row).coef.value })), options);

  // Without TP, its mark is kept but greyed out and left out of the calculation.
  function applyTp(row) {
    const { parts, tp } = fields(row);
    if (!tp) return;
    for (const part of parts) {
      const weight = Number(tp.checked ? part.dataset.weightTp : part.dataset.weightNoTp);
      part.dataset.averagePart = weight;
      part.disabled = !weight;
      part.parentElement.querySelector('[data-average-weight]').textContent = weight ? `${weight * 100}%` : 'off';
    }
  }

  function showMissing(row, parts) {
    const missingEl = row.querySelector('[data-average-missing]');
    if (!missingEl) return;
    const missing = parts.filter((part) => !part.value.trim());
    const names = missing.map((part) => part.parentElement.textContent.trim().split(' ')[0]);
    missingEl.textContent = missing.length && missing.length < parts.length ? `Missing: ${names.join(', ')}` : '';
  }

  // The subject mark is filled in, and locked, once all its DS/TP/exam marks are valid.
  function fillMark(row) {
    applyTp(row);
    const { note, parts: allParts } = fields(row);
    if (!allParts.length) return;
    const parts = allParts.filter((part) => !part.disabled);
    showMissing(row, parts);
    const { average, count, invalid } = computeAverage(parts.map((part) => ({ grade: part.value, coefficient: part.dataset.averagePart })), { round: false });
    const complete = !invalid && count === parts.length;
    if (complete) note.value = String(Number(average.toFixed(4)));
    else if (note.readOnly) note.value = '';
    note.readOnly = complete;
    for (const part of allParts) part.setAttribute('aria-invalid', String(!part.disabled && Number.isNaN(parseGrade(part.value))));
  }

  function updateScores(panel) {
    if (!scorePanel) return;
    const isMpi = panel.dataset.averagePanel === 'mpi';
    scorePanel.hidden = !isMpi;
    scorePanel.parentElement.classList.toggle('has-field-scores', isMpi);
    if (!isMpi) return;
    const marks = {};
    for (const input of panel.querySelectorAll('[data-score-key]')) {
      const grade = parseGrade(input.value);
      marks[input.dataset.scoreKey] = grade;
    }
    if (legacyNotice) legacyNotice.hidden = !legacyMath;
    if (legacyMath && Number.isFinite(marks.analyse1) && Number.isFinite(marks.algebre1)) {
      legacyMath = null;
      if (legacyNotice) legacyNotice.hidden = true;
    }
    const average = averageOf(panel, { round: false }).average;
    const scores = computeFieldScores(average, marks);
    for (const output of scorePanel.querySelectorAll('[data-field-score]')) {
      const score = scores[output.dataset.fieldScore];
      output.textContent = score === null ? '–' : score.toFixed(2);
    }
  }

  function showPanel(id) {
    for (const panel of panels) panel.hidden = panel.dataset.averagePanel !== id || (panel.dataset.averageYear || '') !== (years[id] || '');
    for (const bar of yearBars) {
      bar.hidden = bar.dataset.averageYears !== id;
      const buttons = [...bar.children];
      const index = buttons.findIndex((button) => button.dataset.averageYearButton === years[bar.dataset.averageYears]);
      bar.style.setProperty('--year-index', index);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    update();
  }

  function formatCoef(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  }

  function update() {
    const panel = activePanel();
    if (!panel || !valueEl || !metaEl || !messageEl) return;
    panel.querySelectorAll('[data-average-row]').forEach(fillMark);
    updateScores(panel);
    if (!panel.querySelector('[data-average-row]')) {
      showEmpty();
      metaEl.textContent = 'No subjects added for this year yet.';
      messageEl.textContent = '';
      return;
    }
    for (const group of panel.querySelectorAll('[data-average-group]')) {
      const value = group.querySelector('[data-average-group-value]');
      const { average } = averageOf(group);
      if (value) value.textContent = average === null ? '' : `${average.toFixed(2)}/20`;
    }
    for (const row of panel.querySelectorAll('[data-average-row]')) {
      const { note, coef } = fields(row);
      const grade = parseGrade(note.value);
      note.setAttribute('aria-invalid', String(Number.isNaN(grade)));
      // A coefficient only counts once its subject has a mark.
      coef.setAttribute('aria-invalid', String(grade !== null && Number.isNaN(parseCoefficient(coef.value))));
    }
    const result = averageOf(panel);
    if (result.invalid || panel.querySelector('[data-average-part][aria-invalid="true"]')) {
      showEmpty();
      metaEl.textContent = '';
      messageEl.textContent = 'Check your marks (0–20) and coefficients (greater than 0).';
      return;
    }
    if (!result.count) {
      showEmpty();
      metaEl.textContent = 'Enter a mark to see your average.';
      messageEl.textContent = '';
      return;
    }
    valueEl.textContent = result.average.toFixed(2);
    valueEl.parentElement.classList.remove('is-empty');
    metaEl.textContent = `${result.count} ${result.count === 1 ? 'subject' : 'subjects'} graded, total coefficient ${formatCoef(result.totalCoef)}`;
    messageEl.textContent = '';
  }

  select.addEventListener('change', () => {
    showPanel(select.value);
    save();
  });

  for (const bar of yearBars) {
    bar.addEventListener('click', (event) => {
      const button = event.target.closest('[data-average-year-button]');
      if (!button) return;
      const direction = Math.sign(button.dataset.averageYearButton - years[select.value]);
      years[select.value] = button.dataset.averageYearButton;
      showPanel(select.value);
      slideIn(activePanel(), direction);
      save();
    });
  }

  document.addEventListener('input', (event) => {
    if (!event.target.matches('[data-average-note], [data-average-coef], [data-average-part], [data-average-tp]')) return;
    update();
    save();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const panel = activePanel();
      if (!panel) return;
      const notes = [...panel.querySelectorAll('[data-average-note], [data-average-part]')];
      if ((notes.some((note) => note.value) || (panel.dataset.averagePanel === 'mpi' && legacyMath)) && !window.confirm('Clear the marks shown here? Your coefficients are kept.')) return;
      for (const note of notes) note.value = '';
      if (panel.dataset.averagePanel === 'mpi') legacyMath = null;
      update();
      save();
      notes[0]?.focus();
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== GRADES_KEY && event.key !== null) return;
    load();
    showPanel(select.value);
  });

  load();
  showPanel(select.value);
}
