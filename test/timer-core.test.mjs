import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addStudyTime,
  countdownSeconds,
  dateKey,
  dayStats,
  emptyStats,
  formatDuration,
  formatTime,
  normalizeStats,
  recentDays,
  totalStats,
} from '../src/scripts/timer-core.js';

test('formatTime handles minutes and hours', () => {
  assert.equal(formatTime(1500), '25:00');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(3661), '1:01:01');
  assert.equal(formatTime(1500, true), '0:25:00');
  assert.equal(formatTime(-5), '00:00');
});

test('formatDuration shows compact durations', () => {
  assert.equal(formatDuration(0), '0s');
  assert.equal(formatDuration(1500), '25m');
  assert.equal(formatDuration(5400), '1h 30m');
  assert.equal(formatDuration(7200), '2h');
});

test('countdownSeconds clamps inputs', () => {
  assert.equal(countdownSeconds(1, 2, 3), 3723);
  assert.equal(countdownSeconds(-2, 75, 99), 59 * 60 + 59);
});

test('stats record and total study time per day', () => {
  const now = new Date(2026, 11, 28, 12, 0, 0);
  const stats = emptyStats();
  addStudyTime(stats, { date: now, sessions: 1, focusSeconds: 1500 });
  addStudyTime(stats, { date: now, countdowns: 1, countdownSeconds: 600 });
  assert.equal(dateKey(now), '2026-12-28');
  assert.deepEqual(dayStats(stats, now), { sessions: 1, focusSeconds: 1500, countdowns: 1, countdownSeconds: 600 });
  assert.deepEqual(totalStats(stats), { sessions: 1, focusSeconds: 1500, countdowns: 1, countdownSeconds: 600 });
});

test('normalizeStats drops malformed data', () => {
  assert.deepEqual(normalizeStats(null), { days: {} });
  assert.deepEqual(
    normalizeStats({
      days: {
        '2026-12-28': { sessions: 2, focusSeconds: 3000, countdowns: -1, countdownSeconds: 'x' },
        bad: { sessions: 5 },
      },
    }),
    { days: { '2026-12-28': { sessions: 2, focusSeconds: 3000, countdowns: 0, countdownSeconds: 0 } } }
  );
});

test('recentDays returns seven days ending today', () => {
  const now = new Date(2026, 11, 28, 12, 0, 0);
  const stats = emptyStats();
  addStudyTime(stats, { date: now, sessions: 1, focusSeconds: 1500 });
  const days = recentDays(stats, 7, now);
  assert.equal(days.length, 7);
  assert.equal(days.at(-1).isToday, true);
  assert.equal(days.at(-1).label, 'Mon');
  assert.equal(days.at(-1).focusSeconds, 1500);
  assert.equal(days[0].key, '2026-12-22');
});
