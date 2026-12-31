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
  nextPomodoroMode,
  normalizeStats,
  normalizeTimerState,
  recentDays,
  studyProgress,
  studySeconds,
  totalStats,
} from '../src/scripts/timer-core.js';
import { EMOTES, VIEWS, characterState, isDay, isRainy, isTired, nextView, pageCount, season, studyStretch, touchEmote } from '../src/scripts/study-character.js';
import { STUDY_CHARACTER } from '../src/templates/study-character.mjs';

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

test('countdownSeconds accepts 90 minutes and caps the total', () => {
  assert.equal(countdownSeconds(1, 2, 3), 3723);
  assert.equal(countdownSeconds(0, 90, 0), 5400);
  assert.equal(countdownSeconds(-2, 'x', 99), 99);
  assert.equal(countdownSeconds(500, 0, 0), 99 * 3600 + 59 * 60 + 59);
});

test('stats record and total study time per day', () => {
  const now = new Date(2026, 11, 28, 12, 0, 0);
  const stats = emptyStats();
  addStudyTime(stats, { date: now, sessions: 1, focusSeconds: 1500 });
  addStudyTime(stats, { date: now, countdowns: 1, countdownSeconds: 600 });
  assert.equal(dateKey(now), '2026-12-28');
  assert.deepEqual(dayStats(stats, now), { sessions: 1, focusSeconds: 1500, countdowns: 1, countdownSeconds: 600 });
  assert.equal(studySeconds(dayStats(stats, now)), 2100);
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

test('every fourth focus session leads to a long break', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 8].map((sessions) => nextPomodoroMode('work', sessions)), ['short', 'short', 'short', 'long', 'short', 'long']);
  assert.equal(nextPomodoroMode('short'), 'work');
  assert.equal(nextPomodoroMode('long'), 'work');
});

test('normalizeTimerState keeps valid timers, including ones that ended while away', () => {
  const now = 1_800_000_000_000;
  const state = {
    tab: 'countdown',
    pomodoro: { mode: 'short', remaining: 120.5, endAt: 0 },
    countdown: { total: 600, remaining: 600, endAt: now - 5000 },
    free: { elapsedMs: 900, startAt: now - 1000 },
  };
  assert.deepEqual(normalizeTimerState(state, now), state);
});

test('normalizeTimerState falls back on missing or impossible values', () => {
  const now = 1_800_000_000_000;
  const fresh = {
    tab: '',
    pomodoro: { mode: 'work', remaining: 1500, endAt: 0 },
    countdown: { total: 1500, remaining: 1500, endAt: 0 },
    free: { elapsedMs: 0, startAt: 0 },
  };
  assert.deepEqual(normalizeTimerState(null, now), fresh);
  assert.deepEqual(
    normalizeTimerState(
      {
        tab: 3,
        pomodoro: { mode: 'toString', remaining: 'x', endAt: now + 9_999_999 },
        countdown: { total: -1, remaining: 1e9, endAt: now + 9_999_999 },
        free: { elapsedMs: null, startAt: now + 1 },
      },
      now
    ),
    fresh
  );
});

test('the study character works while time counts, rests on breaks and idles otherwise', () => {
  assert.equal(characterState({}), 'idle');
  assert.equal(characterState({ mode: 'short' }), 'idle');
  assert.equal(characterState({ pomodoro: true, mode: 'work' }), 'focus');
  assert.equal(characterState({ pomodoro: true, mode: 'short' }), 'break');
  assert.equal(characterState({ pomodoro: true, mode: 'long' }), 'nap');
  assert.equal(characterState({ countdown: true, mode: 'short' }), 'focus');
  assert.equal(characterState({ free: true, mode: 'long' }), 'focus');
  assert.equal(characterState({ paused: true }), 'paused');
  assert.equal(characterState({ free: true, paused: true }), 'focus');
});

test('pages pile up from the start of a session to its last fifth', () => {
  assert.deepEqual([0, 1, 300, 301, 1499, 9000].map((done) => pageCount(done, 1500)), [0, 1, 1, 2, 5, 5]);
  assert.equal(pageCount(0, 0), 0);
});

test('studyProgress follows the running timer, or else the one in the open tab', () => {
  const now = 1_800_000_000_000;
  const progress = (raw) => studyProgress(normalizeTimerState(raw, now), now);
  const paused = { mode: 'work', remaining: 1200 };
  assert.deepEqual(progress({ tab: 'pomodoro' }), [0, 1500]);
  assert.deepEqual(progress({ tab: 'pomodoro', pomodoro: paused }), [300, 1500]);
  assert.deepEqual(progress({ tab: 'free', pomodoro: paused }), [0, 1500]);
  assert.deepEqual(progress({ tab: 'free', pomodoro: { ...paused, endAt: now + 600_000 } }), [900, 1500]);
  assert.deepEqual(progress({ tab: 'pomodoro', pomodoro: { mode: 'short', remaining: 100 } }), [0, 1500]);
  assert.deepEqual(progress({ tab: 'countdown', countdown: { total: 60, remaining: 20 } }), [40, 60]);
  assert.deepEqual(progress({ tab: 'countdown', countdown: { total: 60, remaining: 0 } }), [0, 60], 'finished, not paused');
  assert.deepEqual(progress({ tab: 'pomodoro', free: { elapsedMs: 5000, startAt: now - 5000 } }), [10, 1500]);
});

test('the study scene turns to night at sunset, earlier in winter than in summer', () => {
  assert.equal(isDay(new Date(2026, 11, 21, 6, 45)), false);
  assert.equal(isDay(new Date(2026, 11, 21, 8, 0)), true);
  assert.equal(isDay(new Date(2026, 11, 21, 16, 45)), true);
  assert.equal(isDay(new Date(2026, 11, 21, 17, 30)), false);
  assert.equal(isDay(new Date(2026, 5, 21, 5, 30)), true);
  assert.equal(isDay(new Date(2026, 5, 21, 19, 15)), true);
  assert.equal(isDay(new Date(2026, 5, 21, 20, 0)), false);
  assert.equal(isDay(new Date(2026, 5, 21, 0, 0)), false);
});

test('every emote of the study character is drawn', () => {
  for (const name of Object.values(EMOTES).flat()) assert.ok(STUDY_CHARACTER.includes(`data-emote-art="${name}"`), name);
});

test('the window goes from day to sunset to night, and round again', () => {
  assert.deepEqual(VIEWS.map(nextView), ['sunset', 'night', 'day']);
});

test('every object of the study scene that can be clicked has a labelled button and a hover cue', () => {
  const buttons = [...STUDY_CHARACTER.matchAll(/aria-label="([^"]+)" style="[^"]+" data-study-object="([^"]+)"/g)];
  assert.deepEqual(buttons.map((match) => match[2]), ['window', 'lamp', 'laptop', 'mug', 'plant', 'book']);
  for (const [, , name] of buttons) assert.ok(STUDY_CHARACTER.includes(`data-cue="${name}"`), name);
});

test('touching the study character quickly many times makes it dizzy, then angry', () => {
  assert.equal(touchEmote('idle', 0, 1), 'heart');
  assert.equal(touchEmote('idle', 4, 4), 'star');
  assert.equal(touchEmote('idle', 5, 5), 'dizzy');
  assert.equal(touchEmote('focus', 12, 10), 'angry');
});

test('the study character gets tired after 50 minutes without a real rest', () => {
  const minute = 60_000;
  const none = { start: 0, end: 0 };
  const at = (n) => 1_800_000_000_000 + n * minute;
  assert.equal(isTired(studyStretch(none, at(0), at(49))), false);
  assert.equal(isTired(studyStretch(none, at(0), at(50))), true);
  const session = studyStretch(none, at(0), at(25));
  assert.equal(isTired(studyStretch(session, at(26), at(51))), true, 'a skipped break is not a rest');
  assert.equal(isTired(studyStretch(session, at(30), at(55))), false, 'a short break is');
});

test('the study scene knows Ramadan, both Eids and the exam weeks', () => {
  assert.equal(season(new Date(2027, 1, 20)), 'ramadan');
  assert.equal(season(new Date(2027, 2, 10)), 'eid');
  assert.equal(season(new Date(2027, 4, 17)), 'eid');
  assert.equal(season(new Date(2027, 0, 10)), 'exams');
  assert.equal(season(new Date(2027, 5, 15)), 'exams');
  assert.equal(season(new Date(2027, 8, 20)), '');
});

test('it rains on some days of the study scene, but never in summer', () => {
  const days = Array.from({ length: 365 }, (_, i) => new Date(2027, 0, 1 + i)).filter(isRainy);
  assert.ok(days.length > 40 && days.length < 100, String(days.length));
  assert.ok(days.every((day) => day.getMonth() < 5 || day.getMonth() > 7));
});
