import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { computeAverage, computeFieldScores, LEGACY_MATH_KEY, migrateMpiScoreMarks, parseCoefficient, parseGrade, parseSavedGrades, restoreTpMarks } from '../src/scripts/average-core.js';
import { averagePage, mpiCalculatorSubjects } from '../src/templates/pages/average.mjs';

test('parseGrade accepts decimal marks and rejects invalid values', () => {
  assert.equal(parseGrade('12,5'), 12.5);
  assert.equal(parseGrade('0'), 0);
  assert.equal(parseGrade('20'), 20);
  assert.equal(parseGrade(''), null);
  assert.ok(Number.isNaN(parseGrade('21')));
  assert.ok(Number.isNaN(parseGrade('-1')));
  assert.ok(Number.isNaN(parseGrade('abc')));
});

test('parseCoefficient requires a positive number', () => {
  assert.equal(parseCoefficient('1,5'), 1.5);
  assert.equal(parseCoefficient('2'), 2);
  assert.ok(Number.isNaN(parseCoefficient('0')));
  assert.ok(Number.isNaN(parseCoefficient('')));
});

test('computeAverage returns the weighted average and ignores empty marks', () => {
  assert.deepEqual(
    computeAverage([
      { grade: '12', coefficient: '2' },
      { grade: '16', coefficient: '1' },
      { grade: '', coefficient: '3' },
    ]),
    { average: 13.33, totalCoef: 3, count: 2, invalid: false }
  );
});

test('computeAverage flags malformed entries and handles empty input', () => {
  assert.deepEqual(computeAverage([]), { average: null, totalCoef: 0, count: 0, invalid: false });
  assert.equal(computeAverage([{ grade: '15', coefficient: '0' }]).invalid, true);
  assert.equal(computeAverage([{ grade: '25', coefficient: '1' }]).invalid, true);
});

test('parseSavedGrades keeps valid rows and drops malformed data', () => {
  const rows = { 'gl|Year 2 · Semester 1|Réseaux': { grade: '12,5', coefficient: '2' } };
  assert.deepEqual(parseSavedGrades(JSON.stringify({ program: 'gl', rows: { ...rows, bad: { grade: 5 }, worse: null } })), { program: 'gl', rows });
  for (const raw of [null, 'not json', '[]', '5', '{"rows":"x"}']) assert.deepEqual(parseSavedGrades(raw), { program: '', rows: {} });
});

test('MPI field scores follow the four weighted formulas', () => {
  const marks = {
    analyse1: 8, algebre1: 10, analyse2: 12, algebre2: 10,
    algo1: 11, algo2: 14, prog1: 9, prog2: 17,
    en: 13, sl: 15, cel: 11, mec: 9, the: 15,
  };
  const scores = computeFieldScores(12, marks);
  assert.equal(scores.imi, 59);
  assert.ok(Math.abs(scores.iia - 71.6666666667) < 1e-8);
  assert.ok(Math.abs(scores.rt - 61.6666666667) < 1e-8);
  assert.ok(Math.abs(scores.gl - 74.3333333333) < 1e-8);
  assert.equal(computeFieldScores(12, { ...marks, cel: null }).imi, null);
  assert.equal(computeFieldScores(12, { ...marks, cel: null }).rt, scores.rt);
  assert.equal(computeFieldScores(null, marks).gl, null);
  assert.equal(computeFieldScores(12, { ...marks, prog2: NaN }).gl, null);
});

test('unrounded average is available for field score calculations', () => {
  const result = computeAverage([{ grade: 10, coefficient: 2 }, { grade: 11, coefficient: 1 }], { round: false });
  assert.equal(result.average, 31 / 3);
});

test('MPI score components use the semester subject rows', async () => {
  const { subjects } = JSON.parse(await readFile(new URL('../src/data/subjects.json', import.meta.url), 'utf8'));
  const rows = mpiCalculatorSubjects(subjects);
  const expected = {
    analyse1: 1, algebre1: 1, analyse2: 2, algebre2: 2, prog1: 1, prog2: 2,
    algo1: 1, algo2: 2, cel: 1, en: 2, sl: 2, mec: 1, the: 2,
  };
  for (const [key, semester] of Object.entries(expected)) {
    const matches = rows.filter((row) => row.scoreKey === key);
    assert.equal(matches.length, 1, key);
    assert.equal(matches[0].semester, semester, key);
  }
  assert.equal(rows.find((row) => row.scoreKey === 'cel').title, 'Circuits électriques');
  assert.ok(!rows.some((row) => row.title === 'Math Semester 1'));
});

test('MPI rows carry coefficients totalling 30 per semester and exam weights totalling 1', async () => {
  const { subjects } = JSON.parse(await readFile(new URL('../src/data/subjects.json', import.meta.url), 'utf8'));
  const rows = mpiCalculatorSubjects(subjects);
  assert.equal(rows.length, 22);
  for (const semester of [1, 2]) {
    assert.equal(rows.filter((row) => row.semester === semester).reduce((sum, row) => sum + row.coefficient, 0), 30);
  }
  for (const row of rows) assert.equal(Object.values(row.weights).reduce((sum, weight) => sum + weight, 0), 1, row.title);
});

test('parseSavedGrades keeps DS/TP/exam marks', () => {
  const rows = { 'mpi|Semester 1|Analyse 1': { grade: '12.8', coefficient: '3', parts: ['10', '14'] } };
  assert.deepEqual(parseSavedGrades(JSON.stringify({ program: 'mpi', rows })).rows, rows);
});

test('marks follow subjects that moved to the other semester', () => {
  const sl = { grade: '13', coefficient: '3.5', parts: ['12', '14', '13'] };
  const { rows } = migrateMpiScoreMarks({ program: 'mpi', rows: {
    'mpi|Semester 1|Systèmes logiques': sl,
    'mpi|Semester 2|Droit': { grade: '9', coefficient: '1' },
    'mpi|Semester 1|Droit': { grade: '15', coefficient: '1.5' },
  } });
  assert.deepEqual(rows, { 'mpi|Semester 2|Systèmes logiques': sl, 'mpi|Semester 1|Droit': { grade: '15', coefficient: '1.5' } });
});

test('previous score-only marks move to subject rows without overwriting existing marks', () => {
  const old = {
    program: 'mpi',
    rows: {
      [LEGACY_MATH_KEY]: { grade: '12', coefficient: '1' },
      'mpi|score|analyse1': { grade: '14', coefficient: '1' },
      'mpi|score|cel': { grade: '11', coefficient: '1' },
      'mpi|Semester 1|Circuits électriques': { grade: '16', coefficient: '2' },
    },
  };
  const migrated = migrateMpiScoreMarks(old);
  assert.equal(migrated.rows['mpi|Semester 1|Analyse 1'].grade, '14');
  assert.equal(migrated.rows['mpi|Semester 1|Circuits électriques'].grade, '16');
  assert.equal(migrated.rows['mpi|score|analyse1'], undefined);
  assert.equal(migrated.rows[LEGACY_MATH_KEY].grade, '12');
});

test('optional TP marks are restored, including marks saved before the TP choice existed', () => {
  assert.deepEqual(restoreTpMarks(undefined, true), { hasTp: true, parts: ['', '', ''] });
  assert.deepEqual(restoreTpMarks({ parts: ['12', '14'] }, false), { hasTp: false, parts: ['12', '', '14'] });
  assert.deepEqual(restoreTpMarks({ parts: ['12', '16', '14'] }, true), { hasTp: true, parts: ['12', '16', '14'] });
  const row = { grade: '13.4', coefficient: '4', parts: ['12', '16', '14'], hasTp: false };
  const saved = parseSavedGrades(JSON.stringify({ program: 'mpi', rows: { row } })).rows.row;
  assert.deepEqual(saved, row);
  assert.deepEqual(restoreTpMarks(saved, true), { hasTp: false, parts: ['12', '16', '14'] });
});

test('six MPI subjects have a TP checkbox and the others keep fixed weights', async () => {
  const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
  const { subjects } = await read('subjects');
  const rows = mpiCalculatorSubjects(subjects).filter((row) => row.tpOptional);
  assert.deepEqual(rows.map((row) => row.title).sort(), ['Circuits électriques', 'Mécanique', 'Optique', 'Systèmes logiques', 'Thermodynamique', 'Électrostatique'].sort());
  const html = averagePage({ site: await read('site'), fields: await read('fields'), mpiSubjects: subjects });
  assert.equal(html.match(/type="checkbox"/g).length, 6);
  assert.equal(html.match(/data-average-tp checked/g).length, 3);
});

test('official programs total 30 per semester, with complete weights and known saved names', async () => {
  const read = async (name) => JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
  const [grading, fields] = [await read('grading'), await read('fields')];
  // Subjects per semester. Fifth years have no second-semester subjects.
  const counts = {
    gl: { 2: [12, 12], 3: [15, 13], 4: [14, 13], 5: [15, 0] },
    rt: { 2: [13, 13], 3: [14, 15], 4: [14, 14], 5: [12, 0] },
    imi: { 2: [12, 12], 3: [14, 14], 4: [14, 13], 5: [13, 0] },
    iia: { 2: [12, 12], 3: [13, 14], 4: [14, 13], 5: [14, 0] },
    ch: { 2: [10, 9], 3: [11, 14], 4: [11, 9], 5: [12, 0] },
    cba: { 1: [10, 11] },
    bio: { 2: [11, 11], 3: [14, 14], 4: [13, 13], 5: [12, 0] },
  };
  // The plans themselves total 31.5 for the second semester of RT3 (2023–2024) and 29 for RT4, and Français has moved to the first semester of CH2 and BIO2 since it was published.
  const totals = { rt3: [30, 31.5], rt4: [30, 29], ch2: [31.5, 28.5], bio2: [31.5, 28.5] };
  assert.deepEqual(Object.keys(grading), Object.keys(counts));
  for (const [id, subjects] of Object.entries(grading)) {
    const known = fields.find((field) => field.id === id).subjects || [];
    assert.deepEqual([...new Set(subjects.map((subject) => String(subject.year)))], Object.keys(counts[id]));
    for (const [year, semester] of Object.keys(counts[id]).flatMap((year) => [[Number(year), 1], [Number(year), 2]])) {
      const rows = subjects.filter((subject) => subject.year === year && subject.semester === semester);
      assert.equal(rows.length, counts[id][year][semester - 1]);
      if (rows.length) assert.equal(rows.reduce((sum, subject) => sum + subject.coefficient, 0), totals[`${id}${year}`]?.[semester - 1] ?? 30, `${id}${year} semester ${semester}`);
      assert.equal(new Set(rows.map((subject) => subject.savedAs || subject.title)).size, rows.length);
      // Every subject the calculator listed before must still find its saved marks.
      const keys = rows.map((subject) => subject.savedAs || subject.title);
      for (const old of known.filter((subject) => subject.year === year && subject.semester === semester)) assert.ok(keys.includes(old.title), `${id}: ${old.title}`);
    }
    for (const { weights } of subjects.filter((subject) => subject.weights)) assert.equal(Object.values(weights).reduce((sum, weight) => sum + weight, 0), 1);
  }
});
