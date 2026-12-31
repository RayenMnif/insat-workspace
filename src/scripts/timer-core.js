export const STATS_KEY = 'insat-study-stats';
export const TIMER_KEY = 'insat-timer-state';

export const POMODORO_MODES = {
  work: { label: 'Focus session', seconds: 25 * 60 },
  short: { label: 'Short break', seconds: 5 * 60 },
  long: { label: 'Long break', seconds: 15 * 60 },
};

// Every fourth focus session of the day earns the long break.
export function nextPomodoroMode(mode, sessionsToday) {
  if (mode !== 'work') return 'work';
  return sessionsToday > 0 && sessionsToday % 4 === 0 ? 'long' : 'short';
}

export function formatTime(totalSeconds, forceHours = false) {
  const safe = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 || forceHours ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return `${safe}s`;
}

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function emptyStats() {
  return { days: {} };
}

const count = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Math.floor(Number(value)) : 0);

export function normalizeStats(raw) {
  const stats = emptyStats();
  if (!raw || typeof raw !== 'object' || !raw.days || typeof raw.days !== 'object') return stats;
  for (const [key, day] of Object.entries(raw.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !day || typeof day !== 'object') continue;
    stats.days[key] = {
      sessions: count(day.sessions),
      focusSeconds: count(day.focusSeconds),
      countdowns: count(day.countdowns),
      countdownSeconds: count(day.countdownSeconds),
    };
  }
  return stats;
}

export function dayStats(stats, date = new Date()) {
  return stats.days[dateKey(date)] || { sessions: 0, focusSeconds: 0, countdowns: 0, countdownSeconds: 0 };
}

export function addStudyTime(stats, { date = new Date(), sessions = 0, focusSeconds = 0, countdowns = 0, countdownSeconds = 0 } = {}) {
  const key = dateKey(date);
  const current = dayStats(stats, date);
  stats.days[key] = {
    sessions: current.sessions + count(sessions),
    focusSeconds: current.focusSeconds + count(focusSeconds),
    countdowns: current.countdowns + count(countdowns),
    countdownSeconds: current.countdownSeconds + count(countdownSeconds),
  };
  return stats;
}

// Everything studied, whichever timer it was. The free timer is stored with the focus time.
export function studySeconds(day) {
  return day.focusSeconds + day.countdownSeconds;
}

export function totalStats(stats) {
  return Object.values(stats.days).reduce(
    (sum, day) => ({
      sessions: sum.sessions + day.sessions,
      focusSeconds: sum.focusSeconds + day.focusSeconds,
      countdowns: sum.countdowns + day.countdowns,
      countdownSeconds: sum.countdownSeconds + day.countdownSeconds,
    }),
    { sessions: 0, focusSeconds: 0, countdowns: 0, countdownSeconds: 0 }
  );
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function recentDays(stats, count = 7, now = new Date()) {
  const days = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    days.push({
      key: dateKey(date),
      label: DAY_LABELS[date.getDay()],
      isToday: offset === 0,
      ...dayStats(stats, date),
    });
  }
  return days;
}

const MAX_COUNTDOWN = 99 * 3600 + 59 * 60 + 59;

// 90 minutes is a normal way to write 1 h 30, so only the total is capped.
export function countdownSeconds(hours, minutes, seconds) {
  return Math.min(MAX_COUNTDOWN, count(hours) * 3600 + count(minutes) * 60 + count(seconds));
}

const within = (value, max, fallback) => (Number.isFinite(value) && value >= 0 && value <= max ? value : fallback);

// Seconds studied out of the session's length, for the running timer or else the one in the open tab.
export function studyProgress({ tab, pomodoro, countdown, free }, now = Date.now()) {
  const name = pomodoro.endAt ? 'pomodoro' : countdown.endAt ? 'countdown' : free.startAt ? 'free' : tab;
  const left = ({ remaining, endAt }) => (endAt ? (endAt - now) / 1000 : remaining);
  const session = POMODORO_MODES.work.seconds;
  if (name === 'free') return [(free.elapsedMs + (free.startAt ? now - free.startAt : 0)) / 1000, session];
  // A finished countdown has nothing left, and is not a paused one.
  if (name === 'countdown') return [left(countdown) > 0 ? countdown.total - left(countdown) : 0, countdown.total];
  return [pomodoro.mode === 'work' ? session - left(pomodoro) : 0, session];
}

// Times are epoch milliseconds; 0 means the timer is not running.
export function normalizeTimerState(raw, now = Date.now()) {
  const pomodoro = raw?.pomodoro;
  const countdown = raw?.countdown;
  const free = raw?.free;
  const mode = Object.hasOwn(POMODORO_MODES, String(pomodoro?.mode)) ? pomodoro.mode : 'work';
  const seconds = POMODORO_MODES[mode].seconds;
  const total = Math.floor(within(countdown?.total, MAX_COUNTDOWN, 25 * 60));
  return {
    tab: typeof raw?.tab === 'string' ? raw.tab : '',
    pomodoro: { mode, remaining: within(pomodoro?.remaining, seconds, seconds), endAt: within(pomodoro?.endAt, now + seconds * 1000, 0) },
    countdown: { total, remaining: within(countdown?.remaining, total, total), endAt: within(countdown?.endAt, now + total * 1000, 0) },
    free: { elapsedMs: within(free?.elapsedMs, Number.MAX_SAFE_INTEGER, 0), startAt: within(free?.startAt, now, 0) },
  };
}
