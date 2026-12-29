import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { computeAverage, computeFieldScores, LEGACY_MATH_KEY, migrateMpiScoreMarks, parseCoefficient, parseGrade, parseSavedGrades } from '../src/scripts/average-core.js';
import { mpiCalculatorSubjects } from '../src/templates/pages/average.mjs';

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
    algo1: 1, algo2: 2, cel: 1, en: 2, sl: 1, mec: 1, the: 2,
  };
  for (const [key, semester] of Object.entries(expected)) {
    const matches = rows.filter((row) => row.scoreKey === key);
    assert.equal(matches.length, 1, key);
    assert.equal(matches[0].semester, semester, key);
  }
  assert.equal(rows.find((row) => row.scoreKey === 'cel').title, 'Circuits électriques');
  assert.ok(!rows.some((row) => row.title === 'Math Semester 1'));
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
