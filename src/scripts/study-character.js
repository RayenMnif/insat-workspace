import { makeIcon } from './search-ui.js';

const HIDDEN_KEY = 'insat-study-character';
const LOOK_KEY = 'insat-study-character-look';
const CHEER_MS = 2400;
const EMOTE_MS = 1800;

// What a touch brings out in each state, in turn. The drawings are in study-character.mjs.
export const EMOTES = {
  idle: ['heart', 'star', 'note'],
  focus: ['flame', 'bulb', 'star'],
  break: ['note', 'zzz', 'heart'],
};

// What the character does while the timers are in this state. Only one timer runs at a time.
export function characterState({ pomodoro = false, mode = 'work', countdown = false, free = false }) {
  if (pomodoro) return mode === 'work' ? 'focus' : 'break';
  return countdown || free ? 'focus' : 'idle';
}

// shortcut: sunrise and sunset are for Tunis, within about 20 minutes, read on the device's clock. Use real coordinates if that ever matters.
export function isDay(date) {
  const month = date.getMonth() + date.getDate() / 31;
  const hoursFromNoon = Math.abs(date.getHours() + date.getMinutes() / 60 - 12.3);
  // Half the day's length: 4.85 hours at the winter solstice, 7.35 at the summer one.
  return hoursFromNoon < 6.1 - 1.25 * Math.cos(((month + 0.32) / 12) * 2 * Math.PI);
}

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
  if (!root) return { setState() {}, cheer() {} };
  const toggle = root.querySelector('[data-study-toggle]');
  const looks = [...root.querySelectorAll('[data-study-look]')];
  const touch = root.querySelector('[data-study-touch]');
  let cheerTimeout = null;
  let emoteTimeout = null;
  let touches = 0;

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

  touch.addEventListener('click', () => {
    const emotes = EMOTES[root.dataset.state];
    delete root.dataset.emote;
    // Lets a quick second touch start the animation again.
    void touch.offsetWidth;
    root.dataset.emote = emotes[touches % emotes.length];
    touches += 1;
    clearTimeout(emoteTimeout);
    emoteTimeout = setTimeout(() => delete root.dataset.emote, EMOTE_MS);
  });

  if (load(LOOK_KEY) === 'male') setLook('male');
  show(load(HIDDEN_KEY) !== 'hidden');

  const followSun = () => root.classList.toggle('is-day', isDay(new Date()));
  followSun();
  setInterval(() => {
    root.classList.add('is-sun-moving');
    followSun();
  }, 60_000);

  function cheer() {
    // A timer often ends in a background tab: wait until someone can see it.
    if (document.hidden) {
      document.addEventListener('visibilitychange', cheer, { once: true });
      return;
    }
    clearTimeout(cheerTimeout);
    root.classList.add('is-cheering');
    cheerTimeout = setTimeout(() => root.classList.remove('is-cheering'), CHEER_MS);
  }

  return {
    // Runs on every tick, so the page is only touched when the state changes.
    setState(state) {
      if (root.dataset.state !== state) root.dataset.state = state;
    },
    cheer,
  };
}
