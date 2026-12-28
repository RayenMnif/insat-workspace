import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAverage, parseCoefficient, parseGrade, parseSavedGrades } from '../src/scripts/average-core.js';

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
