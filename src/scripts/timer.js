import {
  POMODORO_MODES,
  STATS_KEY,
  TIMER_KEY,
  addStudyTime,
  countdownSeconds,
  dayStats,
  emptyStats,
  formatDuration,
  formatTime,
  nextPomodoroMode,
  normalizeStats,
  normalizeTimerState,
  recentDays,
  studySeconds,
  studyStreak,
  totalStats,
} from './timer-core.js';
import { makeIcon } from './search-ui.js';
import { slideIn } from './slide.js';
import { characterState, initStudyCharacter, pageCount } from './study-character.js';

const tabs = [...document.querySelectorAll('[data-timer-tab]')];
const panels = [...document.querySelectorAll('[data-timer-panel]')];

const pomoTime = document.querySelector('[data-pomodoro-time]');
const pomoProgress = document.querySelector('[data-pomodoro-progress]');
const pomoLabel = document.querySelector('[data-pomodoro-label]');
const pomoStart = document.querySelector('[data-pomodoro-start]');
const pomoReset = document.querySelector('[data-pomodoro-reset]');
const pomoMessage = document.querySelector('[data-pomodoro-message]');
const pomoModeButtons = [...document.querySelectorAll('[data-pomodoro-mode]')];

const countdownHours = document.querySelector('[data-countdown-hours]');
const countdownMinutes = document.querySelector('[data-countdown-minutes]');
const countdownSecondsInput = document.querySelector('[data-countdown-seconds]');
const countdownInputs = [countdownHours, countdownMinutes, countdownSecondsInput];
const countdownTime = document.querySelector('[data-countdown-time]');
const countdownProgress = document.querySelector('[data-countdown-progress]');
const countdownLabel = document.querySelector('[data-countdown-label]');
const countdownStart = document.querySelector('[data-countdown-start]');
const countdownReset = document.querySelector('[data-countdown-reset]');
const countdownMessage = document.querySelector('[data-countdown-message]');

const freeTime = document.querySelector('[data-free-time]');
const freeLabel = document.querySelector('[data-free-label]');
const freeStart = document.querySelector('[data-free-start]');
const freeReset = document.querySelector('[data-free-reset]');

const notifyButton = document.querySelector('[data-timer-notify]');
const notifyMessage = document.querySelector('[data-timer-notify-message]');

const statTodaySessions = document.querySelector('[data-stat-today-sessions]');
const statTodayFocus = document.querySelector('[data-stat-today-focus]');
const statTodayCountdowns = document.querySelector('[data-stat-today-countdowns]');
const statStreak = document.querySelector('[data-stat-streak]');
const statTotalFocus = document.querySelector('[data-stat-total-focus]');
const statsChart = document.querySelector('[data-stats-chart]');
const statsEmpty = document.querySelector('[data-stats-empty]');

const baseTitle = document.title;

if (pomoTime && countdownTime) initTimer();

function initTimer() {
  let stats = loadStats();
  const character = initStudyCharacter(document.querySelector('[data-study-character]'));

  function loadStats() {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      return raw ? normalizeStats(JSON.parse(raw)) : emptyStats();
    } catch {
      return emptyStats();
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // Stats still display for this session if storage is unavailable.
    }
  }

  function record(entry) {
    addStudyTime(stats, entry);
    saveStats();
    renderStats();
  }

  function loadTimers() {
    try {
      const raw = localStorage.getItem(TIMER_KEY);
      return raw ? normalizeTimerState(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  function saveTimers() {
    const state = {
      tab: openTab(),
      pomodoro: { mode: pomoMode, remaining: pomoRemaining, endAt: pomoRunning ? pomoEndAt : 0 },
      countdown: { total: countdownTotal, remaining: countdownRemaining, endAt: countdownRunning ? countdownEndAt : 0 },
      free: { elapsedMs: freeElapsedMs, startAt: freeRunning ? freeStartAt : 0 },
    };
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(state));
    } catch {
      // Timers still run on this page if storage is unavailable.
    }
  }

  function applyTimers(state) {
    stopPomoInterval();
    stopCountdownInterval();
    stopFreeInterval();

    pomoMode = state.pomodoro.mode;
    pomoRemaining = state.pomodoro.remaining;
    pomoEndAt = state.pomodoro.endAt;
    pomoRunning = pomoEndAt > 0;

    countdownTotal = state.countdown.total;
    countdownHours.value = String(Math.floor(countdownTotal / 3600));
    countdownMinutes.value = String(Math.floor((countdownTotal % 3600) / 60));
    countdownSecondsInput.value = String(countdownTotal % 60);
    countdownRemaining = state.countdown.remaining;
    countdownEndAt = state.countdown.endAt;
    countdownRunning = countdownEndAt > 0;

    freeElapsedMs = state.free.elapsedMs;
    freeStartAt = state.free.startAt;
    freeRunning = freeStartAt > 0;

    if (pomoRunning) {
      pomoMessage.textContent = '';
      pomoInterval = setInterval(pomoTick, 250);
    }
    if (countdownRunning) {
      countdownMessage.textContent = '';
      countdownInterval = setInterval(countdownTick, 250);
    }
    if (freeRunning) freeInterval = setInterval(freeTick, 250);
    renderPomodoro();
    renderCountdown();
    renderFree();
  }

  // With the page open in two tabs, a finished timer must be recorded once. saveTimers() always runs before
  // record(), so a tab that already sees the new stats also sees that the timer has ended.
  function finishedElsewhere(name, endAt) {
    const stored = loadTimers();
    if (!stored || stored[name].endAt === endAt) return false;
    stats = loadStats();
    renderStats();
    applyTimers(stored);
    return true;
  }

  function flash(el, party) {
    el.classList.remove('is-complete');
    void el.offsetWidth;
    el.classList.add('is-complete');
    character.cheer(party);
  }

  const openTab = () => tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.dataset.timerTab;

  // Seconds studied out of the session's length, for the running timer or else the one in the open tab.
  function studyProgress() {
    const name = pomoRunning ? 'pomodoro' : countdownRunning ? 'countdown' : freeRunning ? 'free' : openTab();
    if (name === 'free') return [(freeElapsedMs + (freeRunning ? Date.now() - freeStartAt : 0)) / 1000, POMODORO_MODES.work.seconds];
    if (name === 'countdown') {
      const left = countdownRunning ? (countdownEndAt - Date.now()) / 1000 : countdownRemaining;
      return [left > 0 ? countdownTotal - left : 0, countdownTotal];
    }
    const total = POMODORO_MODES.work.seconds;
    if (pomoMode !== 'work') return [0, total];
    return [total - (pomoRunning ? (pomoEndAt - Date.now()) / 1000 : pomoRemaining), total];
  }

  function updateTitle() {
    const [done, total] = studyProgress();
    const runStartedAt = pomoRunning
      ? pomoEndAt - pomoRemaining * 1000
      : countdownRunning
        ? countdownEndAt - countdownRemaining * 1000
        : freeStartAt;
    const state = characterState({ pomodoro: pomoRunning, mode: pomoMode, countdown: countdownRunning, free: freeRunning, paused: done > 0 });
    character.setState(state, runStartedAt, pageCount(done, total));
    if (pomoRunning) {
      const seconds = Math.ceil(Math.max(0, pomoEndAt - Date.now()) / 1000);
      document.title = `${formatTime(seconds)} · ${POMODORO_MODES[pomoMode].label} · ${baseTitle}`;
    } else if (countdownRunning) {
      const seconds = Math.ceil(Math.max(0, countdownEndAt - Date.now()) / 1000);
      document.title = `${formatTime(seconds, Number(countdownHours?.value) > 0)} · Countdown · ${baseTitle}`;
    } else if (freeRunning) {
      const seconds = Math.floor((freeElapsedMs + Date.now() - freeStartAt) / 1000);
      document.title = `${formatTime(seconds)} · Free timer · ${baseTitle}`;
    } else {
      document.title = baseTitle;
    }
  }

  // Runs on every tick, so the button is only touched when its label changes.
  function setStart(button, running, label) {
    if (button.textContent === label) return;
    button.replaceChildren(makeIcon(running ? 'pause' : 'play-fill'), label);
  }

  function renderStats() {
    const now = new Date();
    const today = dayStats(stats, now);
    const total = totalStats(stats);
    const streak = studyStreak(stats, now);
    character.setSessions(today.sessions);
    character.setStreak(streak);
    statStreak.textContent = String(streak);
    statTodaySessions.textContent = String(today.sessions);
    statTodayFocus.textContent = formatDuration(studySeconds(today));
    statTodayCountdowns.textContent = String(today.countdowns);
    statTotalFocus.textContent = formatDuration(studySeconds(total));

    const days = recentDays(stats, 7, now);
    const max = Math.max(1, ...days.map(studySeconds));
    const fragment = document.createDocumentFragment();
    for (const day of days) {
      const seconds = studySeconds(day);
      const column = document.createElement('li');
      column.className = `stats-day${day.isToday ? ' is-today' : ''}`;
      column.title = `${day.label}: ${day.sessions} focus ${day.sessions === 1 ? 'session' : 'sessions'}, ${formatDuration(seconds)}, ${day.countdowns} ${day.countdowns === 1 ? 'countdown' : 'countdowns'}`;
      const text = document.createElement('span');
      text.className = 'visually-hidden';
      text.textContent = column.title;
      const bar = document.createElement('span');
      bar.className = 'stats-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.style.height = seconds > 0 ? `${Math.max(6, Math.round((seconds / max) * 100))}%` : '0%';
      bar.append(fill);
      const label = document.createElement('span');
      label.className = 'stats-day-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = day.label.slice(0, 3);
      column.append(text, bar, label);
      fragment.append(column);
    }
    statsChart.replaceChildren(fragment);
    const hasHistory = days.some((day) => studySeconds(day) > 0);
    statsChart.hidden = !hasHistory;
    statsEmpty.hidden = hasHistory;
  }

  let audio = null;

  async function unlockAudio() {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      await audio.resume();
    } catch {
      // Sound is optional.
    }
  }

  // Browsers only allow sound after a click, so any click, including the one on Start, readies the chime.
  document.addEventListener('click', unlockAudio);

  async function playChime() {
    const askedAt = Date.now();
    await unlockAudio();
    // Sound that was blocked until a later click must not play then.
    if (audio?.state !== 'running' || Date.now() - askedAt > 2000) return;
    for (let note = 0; note < 6; note += 1) {
      const at = audio.currentTime + Math.floor(note / 2) * 1.2 + (note % 2) * 0.3;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = note % 2 ? 880 : 660;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.4, at + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.75);
    }
  }

  function alertEnd(message, endedAt) {
    // A sleeping phone or laptop reports the end late, but after ten minutes it is old news.
    if (Date.now() - endedAt > 10 * 60_000) return;
    playChime();
    if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      const notification = new Notification(message, { tag: 'insat-timer' });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch {
      // Chrome on Android has no page notifications.
    }
  }

  function canAskToNotify() {
    if (!('Notification' in window) || Notification.permission !== 'default') return false;
    try {
      // Shows nothing without permission, and throws where pages cannot send notifications (Chrome on Android).
      new Notification('');
      return true;
    } catch {
      return false;
    }
  }

  notifyButton.hidden = !canAskToNotify();
  notifyButton.addEventListener('click', async () => {
    const permission = await Notification.requestPermission();
    if (permission === 'default') return;
    notifyButton.hidden = true;
    notifyMessage.textContent = permission === 'granted'
      ? 'You’ll get a notification when a timer ends in a background tab.'
      : 'Notifications are blocked. You can allow them in your browser’s site settings.';
  });

  // Tabs
  function selectTab(name, animate = true) {
    const before = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    const now = tabs.findIndex((tab) => tab.dataset.timerTab === name);
    tabs[now].parentElement.style.setProperty('--tab-index', now);
    for (const tab of tabs) {
      const selected = tab.dataset.timerTab === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) panel.hidden = panel.dataset.timerPanel !== name;
    if (animate) slideIn(panels.find((panel) => !panel.hidden), Math.sign(now - before));
    updateTitle();
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      selectTab(tab.dataset.timerTab);
      saveTimers();
    });
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      selectTab(next.dataset.timerTab);
      saveTimers();
    });
  }

  // Pomodoro
  let pomoMode = 'work';
  let pomoRemaining = POMODORO_MODES.work.seconds;
  let pomoRunning = false;
  let pomoEndAt = 0;
  let pomoInterval = null;

  function stopPomoInterval() {
    clearInterval(pomoInterval);
    pomoInterval = null;
  }

  function renderPomodoro() {
    const total = POMODORO_MODES[pomoMode].seconds;
    const ms = pomoRunning ? Math.max(0, pomoEndAt - Date.now()) : pomoRemaining * 1000;
    const seconds = Math.ceil(ms / 1000);
    pomoTime.textContent = formatTime(seconds);
    const ratio = Math.max(0, Math.min(1, 1 - ms / (total * 1000)));
    pomoProgress.style.transform = `scaleX(${ratio})`;
    pomoLabel.textContent = POMODORO_MODES[pomoMode].label;
    setStart(pomoStart, pomoRunning, pomoRunning
      ? 'Pause'
      : seconds < total
        ? 'Resume'
        : pomoMode === 'work'
          ? 'Start focus'
          : 'Start break');
    for (const button of pomoModeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.pomodoroMode === pomoMode));
    }
    updateTitle();
  }

  function pausePomodoro() {
    if (!pomoRunning) return;
    const before = pomoRemaining;
    pomoRemaining = Math.max(0, Math.ceil((pomoEndAt - Date.now()) / 1000));
    pomoRunning = false;
    stopPomoInterval();
    renderPomodoro();
    saveTimers();
    if (pomoMode === 'work') record({ focusSeconds: before - pomoRemaining });
  }

  function selectPomodoroMode(mode) {
    pausePomodoro();
    pomoMode = mode;
    pomoRemaining = POMODORO_MODES[mode].seconds;
    pomoMessage.textContent = '';
    flashCleanup(pomoTime);
    renderPomodoro();
    saveTimers();
  }

  function flashCleanup(el) {
    el.classList.remove('is-complete');
  }

  function completePomodoro() {
    if (finishedElsewhere('pomodoro', pomoEndAt)) return;
    stopPomoInterval();
    pomoRunning = false;
    const finishedMode = pomoMode;
    const focusSeconds = pomoRemaining;
    const date = new Date(pomoEndAt);
    if (finishedMode === 'work') {
      pomoMode = nextPomodoroMode(finishedMode, dayStats(stats, date).sessions + 1);
      pomoMessage.textContent = `Focus session complete! Time for a ${POMODORO_MODES[pomoMode].label.toLowerCase()}.`;
    } else {
      pomoMessage.textContent = finishedMode === 'long' ? 'Long break over. Ready for another focus session?' : 'Break over. Ready for another focus session?';
      pomoMode = nextPomodoroMode(finishedMode);
    }
    pomoRemaining = POMODORO_MODES[pomoMode].seconds;
    saveTimers();
    if (finishedMode === 'work') record({ date, sessions: 1, focusSeconds });
    flash(pomoTime, finishedMode !== 'work' ? '' : pomoMode === 'long' ? 'big' : 'session');
    alertEnd(pomoMessage.textContent, pomoEndAt);
    renderPomodoro();
  }

  function pomoTick() {
    if (pomoEndAt - Date.now() <= 0) {
      // A page loaded in the background waits until it is shown to end the timer, so the alert is not lost.
      if (document.prerendering) return;
      completePomodoro();
      return;
    }
    renderPomodoro();
  }

  pomoStart.addEventListener('click', () => {
    if (pomoRunning) {
      pausePomodoro();
      return;
    }
    if (pomoRemaining <= 0) pomoRemaining = POMODORO_MODES[pomoMode].seconds;
    pauseCountdown();
    pauseFree();
    pomoEndAt = Date.now() + pomoRemaining * 1000;
    pomoRunning = true;
    pomoMessage.textContent = '';
    flashCleanup(pomoTime);
    pomoInterval = setInterval(pomoTick, 250);
    renderPomodoro();
    saveTimers();
  });

  pomoReset.addEventListener('click', () => selectPomodoroMode(pomoMode));

  for (const button of pomoModeButtons) {
    button.addEventListener('click', () => {
      const mode = button.dataset.pomodoroMode;
      if (mode === pomoMode) return;
      const midFocus = pomoMode === 'work' && (pomoRunning || pomoRemaining < POMODORO_MODES.work.seconds);
      if (midFocus && !window.confirm('Leave this focus session? Your time so far is kept, but it won’t count as a finished session.')) return;
      selectPomodoroMode(mode);
    });
  }

  // Countdown
  let countdownTotal = countdownSeconds(countdownHours.value, countdownMinutes.value, countdownSecondsInput.value);
  let countdownRemaining = countdownTotal;
  let countdownRunning = false;
  let countdownEndAt = 0;
  let countdownInterval = null;

  function stopCountdownInterval() {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  function readCountdownInputs() {
    countdownTotal = countdownSeconds(countdownHours.value, countdownMinutes.value, countdownSecondsInput.value);
    return countdownTotal;
  }

  function renderCountdown() {
    const ms = countdownRunning ? Math.max(0, countdownEndAt - Date.now()) : countdownRemaining * 1000;
    const seconds = Math.ceil(ms / 1000);
    const showHours = countdownTotal >= 3600 || Number(countdownHours.value) > 0;
    countdownTime.textContent = formatTime(seconds, showHours);
    const ratio = countdownTotal > 0 ? Math.max(0, Math.min(1, 1 - ms / (countdownTotal * 1000))) : 0;
    countdownProgress.style.transform = `scaleX(${ratio})`;
    countdownLabel.textContent = countdownRunning
      ? 'Counting down'
      : countdownTotal > 0 && seconds === 0
        ? 'Countdown complete'
        : 'Countdown timer';
    setStart(countdownStart, countdownRunning, countdownRunning
      ? 'Pause'
      : countdownRemaining > 0 && countdownRemaining < countdownTotal
        ? 'Resume'
        : 'Start countdown');
    for (const input of countdownInputs) input.disabled = countdownRunning;
    updateTitle();
  }

  function pauseCountdown() {
    if (!countdownRunning) return;
    const before = countdownRemaining;
    countdownRemaining = Math.max(0, Math.ceil((countdownEndAt - Date.now()) / 1000));
    countdownRunning = false;
    stopCountdownInterval();
    renderCountdown();
    saveTimers();
    record({ countdownSeconds: before - countdownRemaining });
  }

  function completeCountdown() {
    if (finishedElsewhere('countdown', countdownEndAt)) return;
    stopCountdownInterval();
    countdownRunning = false;
    const seconds = countdownRemaining;
    countdownRemaining = 0;
    saveTimers();
    record({ date: new Date(countdownEndAt), countdowns: 1, countdownSeconds: seconds });
    countdownMessage.textContent = 'Time’s up!';
    flash(countdownTime, 'session');
    alertEnd(countdownMessage.textContent, countdownEndAt);
    renderCountdown();
  }

  function countdownTick() {
    if (countdownEndAt - Date.now() <= 0) {
      if (document.prerendering) return;
      completeCountdown();
      return;
    }
    renderCountdown();
  }

  for (const input of countdownInputs) {
    input.addEventListener('input', () => {
      if (countdownRunning) return;
      readCountdownInputs();
      countdownRemaining = countdownTotal;
      countdownMessage.textContent = '';
      flashCleanup(countdownTime);
      renderCountdown();
      saveTimers();
    });
  }

  countdownStart.addEventListener('click', () => {
    if (countdownRunning) {
      pauseCountdown();
      return;
    }
    if (countdownRemaining <= 0) {
      readCountdownInputs();
      countdownRemaining = countdownTotal;
    }
    if (countdownTotal <= 0) {
      countdownMessage.textContent = 'Set a duration greater than zero.';
      return;
    }
    pausePomodoro();
    pauseFree();
    countdownEndAt = Date.now() + countdownRemaining * 1000;
    countdownRunning = true;
    countdownMessage.textContent = '';
    flashCleanup(countdownTime);
    countdownInterval = setInterval(countdownTick, 250);
    renderCountdown();
    saveTimers();
  });

  countdownReset.addEventListener('click', () => {
    pauseCountdown();
    readCountdownInputs();
    countdownRemaining = countdownTotal;
    countdownMessage.textContent = '';
    flashCleanup(countdownTime);
    renderCountdown();
    saveTimers();
  });

  // Free timer (counts up)
  let freeElapsedMs = 0;
  let freeRunning = false;
  let freeStartAt = 0;
  let freeInterval = null;

  function renderFree() {
    const ms = freeElapsedMs + (freeRunning ? Date.now() - freeStartAt : 0);
    freeTime.textContent = formatTime(Math.floor(ms / 1000));
    freeLabel.textContent = freeRunning ? 'Counting up' : ms > 0 ? 'Paused' : 'Free timer';
    setStart(freeStart, freeRunning, freeRunning ? 'Pause' : ms > 0 ? 'Resume' : 'Start timer');
    updateTitle();
  }

  function stopFreeInterval() {
    clearInterval(freeInterval);
    freeInterval = null;
  }

  function pauseFree() {
    if (!freeRunning) return;
    const before = Math.floor(freeElapsedMs / 1000);
    freeElapsedMs += Date.now() - freeStartAt;
    freeRunning = false;
    stopFreeInterval();
    renderFree();
    saveTimers();
    record({ focusSeconds: Math.floor(freeElapsedMs / 1000) - before });
  }

  function freeTick() {
    renderFree();
  }

  if (freeTime && freeLabel && freeStart && freeReset) {
    freeStart.addEventListener('click', () => {
      if (freeRunning) {
        pauseFree();
        return;
      }
      pausePomodoro();
      pauseCountdown();
      freeStartAt = Date.now();
      freeRunning = true;
      freeInterval = setInterval(freeTick, 250);
      renderFree();
      saveTimers();
    });

    freeReset.addEventListener('click', () => {
      pauseFree();
      freeElapsedMs = 0;
      renderFree();
      saveTimers();
    });
  }

  try {
    new Worker(new URL('./timer-clock.js', import.meta.url)).onmessage = () => {
      if (!document.hidden) return;
      if (pomoRunning) pomoTick();
      if (countdownRunning) countdownTick();
    };
  } catch {
    // Without a worker, a timer in a background tab may end up to a minute late.
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STATS_KEY || event.key === null) {
      stats = loadStats();
      renderStats();
    }
    if (event.key === TIMER_KEY || event.key === null) applyTimers(loadTimers() || normalizeTimerState(null));
  });

  const saved = loadTimers();
  if (tabs.some((tab) => tab.dataset.timerTab === saved?.tab)) selectTab(saved.tab, false);
  applyTimers(saved || normalizeTimerState(null));
  renderStats();
  // A page left open past midnight starts the new day.
  setInterval(renderStats, 60_000);
}
