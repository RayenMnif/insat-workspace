export const GRADES_KEY = 'insat-grades';

export function parseGrade(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 && value <= 20 ? value : NaN;
  const text = String(value ?? '').trim().replace(',', '.');
  if (!text) return null;
  const number = Number(text);
  return Number.isFinite(number) && number >= 0 && number <= 20 ? number : NaN;
}

export function parseCoefficient(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : NaN;
  const text = String(value ?? '').trim().replace(',', '.');
  if (!text) return NaN;
  const number = Number(text);
  return Number.isFinite(number) && number > 0 ? number : NaN;
}

export function computeAverage(entries) {
  let weighted = 0;
  let totalCoef = 0;
  let count = 0;
  let invalid = false;
  for (const entry of entries || []) {
    const grade = parseGrade(entry?.grade);
    if (grade === null) continue;
    const coef = parseCoefficient(entry?.coefficient ?? 1);
    if (Number.isNaN(grade) || Number.isNaN(coef)) {
      invalid = true;
      continue;
    }
    weighted += grade * coef;
    totalCoef += coef;
    count += 1;
  }
  if (invalid) return { average: null, totalCoef, count, invalid: true };
  if (!count) return { average: null, totalCoef: 0, count: 0, invalid: false };
  return { average: Number((weighted / totalCoef).toFixed(2)), totalCoef, count, invalid: false };
}

export function parseSavedGrades(raw) {
  const saved = { program: '', rows: {} };
  try {
    const value = JSON.parse(raw);
    if (typeof value?.program === 'string') saved.program = value.program;
    for (const [key, row] of Object.entries(value?.rows ?? {})) {
      if (typeof row?.grade === 'string' && typeof row?.coefficient === 'string') {
        saved.rows[key] = { grade: row.grade, coefficient: row.coefficient };
      }
    }
  } catch {
    // Unreadable data starts an empty calculator.
  }
  return saved;
}
