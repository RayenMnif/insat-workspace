import { GRADES_KEY, computeAverage, parseCoefficient, parseGrade, parseSavedGrades } from './average-core.js';

const select = document.querySelector('[data-average-program]');
const panels = [...document.querySelectorAll('[data-average-panel]')];
const valueEl = document.querySelector('[data-average-value]');
const metaEl = document.querySelector('[data-average-meta]');
const messageEl = document.querySelector('[data-average-message]');
const resetBtn = document.querySelector('[data-average-reset]');

if (select && panels.length) {
  const activePanel = () => panels.find((panel) => panel.dataset.averagePanel === select.value && !panel.hidden) || panels.find((panel) => !panel.hidden);

  const fields = (row) => ({ note: row.querySelector('[data-average-note]'), coef: row.querySelector('[data-average-coef]') });
  const allRows = [...document.querySelectorAll('[data-average-row]')];

  function showEmpty() {
    valueEl.textContent = '–';
    valueEl.parentElement.classList.add('is-empty');
  }

  function load() {
    let saved;
    try {
      saved = parseSavedGrades(localStorage.getItem(GRADES_KEY));
    } catch {
      return;
    }
    for (const row of allRows) {
      const { note, coef } = fields(row);
      const values = saved.rows[row.dataset.averageKey];
      note.value = values ? values.grade : '';
      coef.value = values ? values.coefficient : coef.defaultValue;
    }
    if (panels.some((panel) => panel.dataset.averagePanel === saved.program && panel.querySelector('[data-average-row]'))) select.value = saved.program;
  }

  function save() {
    const rows = {};
    for (const row of allRows) {
      const { note, coef } = fields(row);
      if (note.value || coef.value !== coef.defaultValue) rows[row.dataset.averageKey] = { grade: note.value, coefficient: coef.value };
    }
    try {
      localStorage.setItem(GRADES_KEY, JSON.stringify({ program: select.value, rows }));
    } catch {
      // The calculator still works for this visit if storage is unavailable.
    }
  }

  const averageOf = (container) =>
    computeAverage([...container.querySelectorAll('[data-average-row]')].map((row) => ({ grade: fields(row).note.value, coefficient: fields(row).coef.value })));

  function showPanel(id) {
    for (const panel of panels) panel.hidden = panel.dataset.averagePanel !== id;
    update();
  }

  function formatCoef(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  }

  function update() {
    const panel = activePanel();
    if (!panel || !valueEl || !metaEl || !messageEl) return;
    if (!panel.querySelector('[data-average-row]')) {
      showEmpty();
      metaEl.textContent = 'No subjects added for this program yet.';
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
    if (result.invalid) {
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

  document.addEventListener('input', (event) => {
    if (!event.target.matches('[data-average-note], [data-average-coef]')) return;
    update();
    save();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const panel = activePanel();
      if (!panel) return;
      const notes = [...panel.querySelectorAll('[data-average-note]')];
      if (notes.some((note) => note.value) && !window.confirm('Clear your marks for this program? Your coefficients are kept.')) return;
      for (const note of notes) note.value = '';
      update();
      save();
      panel.querySelector('[data-average-note]')?.focus();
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
