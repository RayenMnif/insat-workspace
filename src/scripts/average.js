import { computeAverage } from './average-core.js';

const select = document.querySelector('[data-average-program]');
const panels = [...document.querySelectorAll('[data-average-panel]')];
const valueEl = document.querySelector('[data-average-value]');
const metaEl = document.querySelector('[data-average-meta]');
const messageEl = document.querySelector('[data-average-message]');
const resetBtn = document.querySelector('[data-average-reset]');

if (select && panels.length) {
  const activePanel = () => panels.find((panel) => panel.dataset.averagePanel === select.value && !panel.hidden) || panels.find((panel) => !panel.hidden);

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
    const rows = [...panel.querySelectorAll('[data-average-note]')];
    if (rows.length === 0) {
      valueEl.textContent = '—';
      metaEl.textContent = 'No subjects added for this program yet.';
      messageEl.textContent = '';
      return;
    }
    const entries = rows.map((input) => {
      const row = input.closest('[data-average-row]');
      return { grade: input.value, coefficient: row?.querySelector('[data-average-coef]')?.value };
    });
    const result = computeAverage(entries);
    if (result.invalid) {
      valueEl.textContent = '—';
      metaEl.textContent = '—';
      messageEl.textContent = 'Check your marks (0–20) and coefficients (greater than 0).';
      return;
    }
    if (!result.count) {
      valueEl.textContent = '—';
      metaEl.textContent = 'Enter a mark to see your average.';
      messageEl.textContent = '';
      return;
    }
    valueEl.textContent = result.average.toFixed(2);
    metaEl.textContent = `${result.count} ${result.count === 1 ? 'subject' : 'subjects'} graded · total coefficient ${formatCoef(result.totalCoef)}`;
    messageEl.textContent = '';
  }

  select.addEventListener('change', () => showPanel(select.value));

  document.addEventListener('input', (event) => {
    if (event.target.matches('[data-average-note], [data-average-coef]')) update();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const panel = activePanel();
      if (!panel) return;
      for (const row of panel.querySelectorAll('[data-average-row]')) {
        const note = row.querySelector('[data-average-note]');
        const coef = row.querySelector('[data-average-coef]');
        if (note) note.value = '';
        if (coef) coef.value = '1';
      }
      update();
      panel.querySelector('[data-average-note]')?.focus();
    });
  }

  showPanel(select.value);
}
