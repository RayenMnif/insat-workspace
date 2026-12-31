import { makeIcon } from './search-ui.js';

const HIDDEN_KEY = 'insat-study-character';
const LOOK_KEY = 'insat-study-character-look';
const WINDOW_KEY = 'insat-study-character-window';
const CHEER_MS = { '': 2400, session: 3600, big: 6000 };
const EMOTE_MS = 1800;

// What a touch brings out in each state, in turn. The drawings are in study-character.mjs.
export const EMOTES = {
  idle: ['heart', 'star', 'note'],
  focus: ['flame', 'bulb', 'star'],
  paused: ['bulb', 'note', 'heart'],
  break: ['note', 'zzz', 'heart'],
  nap: ['zzz', 'heart'],
  tired: ['zzz', 'drop'],
  pestered: ['dizzy', 'angry'],
  big: ['trophy'],
};

// Two touches this close together count as quick.
const QUICK_MS = 700;

export function touchEmote(mood, touches, quickTouches) {
  if (quickTouches >= 10) return 'angry';
  if (quickTouches >= 5) return 'dizzy';
  return EMOTES[mood][touches % EMOTES[mood].length];
}

const TIRED_MS = 50 * 60_000;
// A little under the short break, so taking one always counts as rest.
const REST_MS = 4 * 60_000;

// Study runs with no real rest between them count as one stretch.
// shortcut: after a reload only the timer that is running counts. Save the stretch if that is ever noticed.
export function studyStretch({ start, end }, runStartedAt, now) {
  return { start: runStartedAt - end >= REST_MS ? runStartedAt : start, end: now };
}

export const isTired = ({ start, end }) => end - start >= TIRED_MS;

const hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' });
// A browser without this calendar would answer with the usual months instead.
const hasHijri = hijri.resolvedOptions().calendar.startsWith('islamic');

// shortcut: Ramadan and Eid follow the computed calendar, which can be a day off the announced one.
// Exam weeks are a guess: all of January, and 15 May to 15 June. Change them here when INSAT's dates differ.
export function season(date) {
  if (hasHijri) {
    const parts = Object.fromEntries(hijri.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
    if (parts.month === 9) return 'ramadan';
    if ((parts.month === 10 && parts.day <= 3) || (parts.month === 12 && parts.day >= 10 && parts.day <= 12)) return 'eid';
  }
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return day < 200 || (day >= 515 && day <= 615) ? 'exams' : '';
}

// shortcut: made-up weather, the same all day for everyone, and never in summer. Real weather needs an outside service.
export function isRainy(date) {
  const month = date.getMonth();
  if (month >= 5 && month <= 7) return false;
  const roll = Math.abs(Math.sin(date.getFullYear() * 372 + month * 31 + date.getDate()) * 10_000) % 1;
  return roll < 0.25;
}

// What the character does while the timers are in this state. Only one timer runs at a time.
export function characterState({ pomodoro = false, mode = 'work', countdown = false, free = false, paused = false }) {
  if (pomodoro) return { work: 'focus', short: 'break', long: 'nap' }[mode];
  if (countdown || free) return 'focus';
  return paused ? 'paused' : 'idle';
}

// The written pages on the desk: one from the start of a session, five in its last fifth.
export const pageCount = (done, total) => (done > 0 ? Math.min(5, Math.ceil((done / total) * 5)) : 0);

// shortcut: sunrise and sunset are for Tunis, within about 20 minutes, read on the device's clock. Use real coordinates if that ever matters.
export function isDay(date) {
  const month = date.getMonth() + date.getDate() / 31;
  const hoursFromNoon = Math.abs(date.getHours() + date.getMinutes() / 60 - 12.3);
  // Half the day's length: 4.85 hours at the winter solstice, 7.35 at the summer one.
  return hoursFromNoon < 6.1 - 1.25 * Math.cos(((month + 0.32) / 12) * 2 * Math.PI);
}

// The views a click on the window goes through, in the order of a real evening.
export const VIEWS = ['day', 'sunset', 'night'];

export const nextView = (view) => VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length];

// How long each object moves after a click. A little over its animation in main.css.
const PLAY_MS = { sip: 2700, steam: 2700, laptop: 1500, plant: 1700, book: 1000, face: 2100 };

function load(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // The choice still holds until the page closes.
  }
}

export function initStudyCharacter(root) {
  if (!root) return { setState() {}, setSessions() {}, setStreak() {}, cheer() {} };
  const toggle = root.querySelector('[data-study-toggle]');
  const looks = [...root.querySelectorAll('[data-study-look]')];
  const touch = root.querySelector('[data-study-touch]');
  let cheerTimeout = null;
  let emoteTimeout = null;
  let touches = 0;
  let quickTouches = 0;
  let touchedAt = 0;
  let shownPages = 0;
  let stretch = { start: 0, end: 0 };
  const playing = new Map();

  function show(visible) {
    root.classList.toggle('is-off', !visible);
    const label = document.createElement('span');
    label.textContent = visible ? 'Hide study character' : 'Show study character';
    if (visible) label.className = 'visually-hidden';
    toggle.title = visible ? label.textContent : '';
    toggle.replaceChildren(makeIcon(visible ? 'eye-off' : 'eye'), label);
  }

  function setLook(look) {
    root.dataset.look = look;
    for (const button of looks) button.setAttribute('aria-pressed', String(button.dataset.studyLook === look));
  }

  for (const button of looks) {
    button.addEventListener('click', () => {
      const look = button.dataset.studyLook;
      if (look === root.dataset.look) return;
      // Moves only when someone switches, so the saved look does not fade in on every visit.
      root.classList.add('is-switching');
      const layer = root.querySelector(`[data-look-layer="${look}"]`);
      // A fully hidden character settles in from above. One still fading out turns back from where it is.
      if (getComputedStyle(layer).visibility === 'hidden') {
        layer.classList.add('is-entering');
        layer.getBoundingClientRect();
        layer.classList.remove('is-entering');
      }
      setLook(look);
      save(LOOK_KEY, look);
    });
  }

  toggle.addEventListener('click', () => {
    const visible = root.classList.contains('is-off');
    show(visible);
    save(HIDDEN_KEY, visible ? '' : 'hidden');
  });

  function react(emote, ms) {
    delete root.dataset.emote;
    // Lets a quick second touch start the animation again.
    void touch.offsetWidth;
    root.dataset.emote = emote;
    clearTimeout(emoteTimeout);
    emoteTimeout = setTimeout(() => delete root.dataset.emote, ms);
  }

  touch.addEventListener('click', () => {
    const now = Date.now();
    quickTouches = now - touchedAt < QUICK_MS ? quickTouches + 1 : 1;
    touchedAt = now;
    react(touchEmote(root.classList.contains('is-tired') ? 'tired' : root.dataset.state, touches, quickTouches), EMOTE_MS);
    touches += 1;
  });

  // Moves one object once. Objects do not wait for each other, and none of this touches the timer.
  function play(name, restart = true) {
    const moving = `is-playing-${name}`;
    if (playing.has(name)) {
      if (!restart) return;
      clearTimeout(playing.get(name));
      root.classList.remove(moving);
      void touch.offsetWidth;
    }
    root.classList.add(moving);
    playing.set(name, setTimeout(() => {
      root.classList.remove(moving);
      playing.delete(name);
    }, PLAY_MS[name]));
  }

  const objects = Object.fromEntries([...root.querySelectorAll('[data-study-object]')].map((button) => [button.dataset.studyObject, button]));
  const view = () => root.dataset.window || (root.classList.contains('is-day') ? 'day' : 'night');
  // Until someone switches it, the lamp is on at night.
  const isLampOn = () => (root.dataset.lamp ? root.dataset.lamp === 'on' : view() === 'night');
  const showLamp = () => objects.lamp.setAttribute('aria-pressed', String(isLampOn()));

  function setView(next) {
    root.classList.add('is-window-moving');
    root.dataset.window = next;
    // A chosen view is always clear, so the sun or the stars can be seen.
    root.classList.remove('is-raining');
    save(WINDOW_KEY, next);
    showLamp();
  }

  objects.window.addEventListener('click', () => setView(nextView(view())));
  objects.lamp.addEventListener('click', () => {
    root.dataset.lamp = isLampOn() ? 'off' : 'on';
    showLamp();
  });
  // The mug is in the hand when idle or on a short break. Otherwise it stands on the desk and only steams.
  objects.mug.addEventListener('click', () => play(['idle', 'break'].includes(root.dataset.state) ? 'sip' : 'steam'));
  objects.laptop.addEventListener('click', () => play('laptop'));
  objects.book.addEventListener('click', () => play('book'));
  objects.plant.addEventListener('click', () => play('plant'));
  touch.addEventListener('click', () => play('face'));
  // A mouse passing over is enough for these two. A finger only ever taps.
  for (const [element, name] of [[objects.plant, 'plant'], [touch, 'face']]) {
    element.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') play(name, false);
    });
  }

  // theme.js says when someone switches the theme. Loading a page in the dark theme does not change the view.
  document.addEventListener('insat-theme-switch', (event) => setView(event.detail === 'dark' ? 'night' : 'day'));

  if (VIEWS.includes(load(WINDOW_KEY))) root.dataset.window = load(WINDOW_KEY);
  if (load(LOOK_KEY) === 'male') setLook('male');
  show(load(HIDDEN_KEY) !== 'hidden');

  function followDate() {
    const now = new Date();
    root.classList.toggle('is-day', isDay(now));
    root.classList.toggle('is-raining', !root.dataset.window && isRainy(now));
    root.dataset.season = season(now);
    showLamp();
  }
  followDate();
  setInterval(() => {
    root.classList.add('is-sun-moving');
    followDate();
  }, 60_000);

  // party: '' for a small bounce, 'session' for arms up and confetti, 'big' for the fourth session.
  function cheer(party = '') {
    // A timer often ends in a background tab: wait until someone can see it.
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => cheer(party), { once: true });
      return;
    }
    clearTimeout(cheerTimeout);
    root.classList.add('is-cheering');
    root.dataset.party = party;
    if (party === 'big') react(EMOTES.big[0], CHEER_MS.big);
    cheerTimeout = setTimeout(() => {
      root.classList.remove('is-cheering');
      root.dataset.party = '';
    }, CHEER_MS[party]);
  }

  return {
    // Runs on every tick, so the page is only touched when the state changes.
    setState(state, runStartedAt, pages) {
      if (root.dataset.state !== state) root.dataset.state = state;
      if (state === 'focus') stretch = studyStretch(stretch, runStartedAt, Date.now());
      const tired = state === 'focus' && isTired(stretch);
      if (root.classList.contains('is-tired') !== tired) root.classList.toggle('is-tired', tired);
      if (shownPages !== pages) root.style.setProperty('--pages', pages);
      shownPages = pages;
    },
    // Each of today's focus sessions puts a book on the desk, up to a full pile of four.
    setSessions(sessions) {
      root.style.setProperty('--done', Math.min(sessions, 4));
    },
    // Each day in a row adds a tally mark on the wall. There is room for 30.
    setStreak(days) {
      root.style.setProperty('--streak', Math.min(days, 30));
    },
    cheer,
  };
}
