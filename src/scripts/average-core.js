export const GRADES_KEY = 'insat-grades';
export const LEGACY_MATH_KEY = 'mpi|Semester 1|Math Semester 1';

// Subjects once listed in the wrong semester; saved marks still use the old key.
const MOVED_ROWS = {
  'mpi|Semester 1|Systèmes logiques': 'mpi|Semester 2|Systèmes logiques',
  'mpi|Semester 2|Optique': 'mpi|Semester 1|Optique',
  'mpi|Semester 2|Droit': 'mpi|Semester 1|Droit',
};

// Move marks saved under earlier keys to their current subject rows.
export function migrateMpiScoreMarks(saved) {
  const rows = { ...saved.rows };
  const targets = {
    analyse1: 'mpi|Semester 1|Analyse 1',
    algebre1: 'mpi|Semester 1|Algèbre 1',
    prog2: 'mpi|Semester 2|Prog 2',
    cel: 'mpi|Semester 1|Circuits électriques',
  };
  for (const [key, target] of Object.entries(targets)) {
    const oldKey = `mpi|score|${key}`;
    if (rows[oldKey]?.grade && !rows[target]?.grade) rows[target] = { ...rows[oldKey], coefficient: rows[target]?.coefficient || '1' };
    delete rows[oldKey];
  }
  for (const [oldKey, target] of Object.entries(MOVED_ROWS)) {
    if (rows[oldKey] && !rows[target]) rows[target] = rows[oldKey];
    delete rows[oldKey];
  }
  return { ...saved, rows };
}

// DS, TP and exam marks of a subject whose TP is optional. Marks saved before the TP choice existed have DS and exam only.
export function restoreTpMarks(row, defaultHasTp) {
  const parts = row?.parts || [];
  const [ds = '', tp = '', exam = ''] = parts.length === 2 ? [parts[0], '', parts[1]] : parts;
  return { hasTp: row?.hasTp ?? defaultHasTp, parts: [ds, tp, exam] };
}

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

export function computeAverage(entries, { round = true } = {}) {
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
  const average = weighted / totalCoef;
  return { average: round ? Number(average.toFixed(2)) : average, totalCoef, count, invalid: false };
}

// Scores use the unrounded overall average and require every component of each formula.
export function computeFieldScores(mg, marks = {}) {
  const valid = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 20;
  const calculate = (keys, formula) => valid(mg) && keys.every((key) => valid(marks[key])) ? formula() : null;
  const mathKeys = ['analyse1', 'algebre1', 'analyse2', 'algebre2'];
  const infKeys = ['algo1', 'algo2', 'prog1', 'prog2'];
  const math = () => mathKeys.reduce((sum, key) => sum + marks[key], 0) / 4;
  const inf = () => (2 * marks.algo1 + 2 * marks.algo2 + marks.prog1 + marks.prog2) / 6;
  const electronicsKeys = ['en', 'sl', 'cel', 'mec', 'the'];
  const electronics = () => (marks.en + marks.sl + marks.cel) / 3 + (marks.mec + marks.the) / 2;
  return {
    imi: calculate([...mathKeys, ...electronicsKeys], () => 2 * mg + math() + electronics()),
    iia: calculate([...mathKeys, ...infKeys, ...electronicsKeys], () => 2 * mg + math() + inf() + electronics()),
    rt: calculate([...mathKeys, ...infKeys, 'sl'], () => 2 * mg + math() + inf() + marks.sl),
    gl: calculate([...mathKeys, ...infKeys, 'sl'], () => 2 * mg + math() + 2 * inf() + marks.sl),
  };
}

export function parseSavedGrades(raw) {
  const saved = { program: '', rows: {} };
  try {
    const value = JSON.parse(raw);
    if (typeof value?.program === 'string') saved.program = value.program;
    if (value?.years && typeof value.years === 'object') saved.years = value.years;
    for (const [key, row] of Object.entries(value?.rows ?? {})) {
      if (typeof row?.grade === 'string' && typeof row?.coefficient === 'string') {
        saved.rows[key] = { grade: row.grade, coefficient: row.coefficient };
        if (Array.isArray(row.parts)) saved.rows[key].parts = row.parts.map(String);
        if (typeof row.hasTp === 'boolean') saved.rows[key].hasTp = row.hasTp;
        if (row.official === true) saved.rows[key].official = true;
      }
    }
  } catch {
    // Unreadable data starts an empty calculator.
  }
  return saved;
}
