import { icon } from './icons.mjs';

const LOOKS = {
  female: {
    sleeve: '#e0d3ba',
    farSleeve: '#bfb08f',
    body: `<path d="M57 147C51 124 54 92 77 88 99 88 104 112 102 146 102 154 97 158 89 158H69C62 158 58 154 57 147z" fill="#cdbd9f"/>
      <path d="M58 149c12 4 31 4 43 0" fill="none" stroke="#b3a283" stroke-width="2" stroke-linecap="round"/>`,
    hair: `<path d="M103 51C99 37 82 35 71 42 56 51 56 77 61 92 68 98 79 95 82 86L82 60C90 60 98 57 103 51z" fill="#7a4e3a"/>
      <path d="M90 50l7-4" stroke="#d8b981" stroke-width="3.5" stroke-linecap="round"/>`,
    neck: `<rect x="68" y="85" width="29" height="13" rx="6" fill="#e9dfcc"/>`,
  },
  male: {
    sleeve: '#6b8898',
    farSleeve: '#4a6574',
    body: `<path d="M60 148C55 124 57 92 78 88 97 88 101 112 99 146 99 153 95 157 88 157H70C64 157 61 154 60 148z" fill="#54707f"/>`,
    hair: `<path d="M104 56C104 51 100 53 97 52 93 57 87 55 83 60L81 72 76 77C69 75 65 67 65 59 62 53 66 49 68 47 67 41 74 41 76 41 78 35 84 38 86 39 90 34 95 38 95 41 102 39 103 44 102 46 107 48 106 53 104 56z" fill="#5a3f31"/>
      <path class="scene-brow-calm" d="M95.5 58.5l6-.5" stroke="#5a3f31" stroke-width="2" stroke-linecap="round"/>`,
    neck: `<path d="M60 99C56 86 66 81 75 86L94 90C93 98 86 97 82 97 76 104 65 106 60 99z" fill="#456070"/>
      <path d="M93 96l1 10" stroke="#e9dfcc" stroke-width="1.8" stroke-linecap="round"/>`,
  },
};

// One colour for each light of the day: night, blue hour, sunset, golden hour, day. main.css blends them as the sun moves.
const lit = (...colors) => `class="scene-lit" style="${colors.map((color, i) => `--light-${i}:${color}`).join(';')}"`;

// Drawn around 0,0 in the bubble. study-character.js picks one by name.
const EMOTE_ART = {
  heart: '<path d="M0 7C-9 1-8-6-4-6-2-6 0-4 0-3 0-4 2-6 4-6 8-6 9 1 0 7z" fill="#d8433b"/>',
  star: '<path d="M0-8 2.3-2.6 8-2 3.7 1.9 5 7.6 0 4.6-5 7.6-3.7 1.9-8-2-2.3-2.6z" fill="#f0b429"/>',
  note: '<path d="M-2 5V-5L6-7V3" fill="none" stroke="#263a48" stroke-width="2" stroke-linejoin="round"/><ellipse cx="-4" cy="5" rx="3" ry="2.3" fill="#263a48"/><ellipse cx="4" cy="3" rx="3" ry="2.3" fill="#263a48"/>',
  flame: '<path d="M0-8C1-4 6-2 6 2A6 6 0 0 1-6 2C-6-1-4-2-3-4-2-2-1-2 0-8z" fill="#ee6a2c"/><path d="M0 0C1 2 3 3 3 5A3 3 0 0 1-3 5C-3 3-1 2 0 0z" fill="#ffc857"/>',
  bulb: '<path d="M-2.5 2.3A5 5 0 1 1 2.5 2.3V4h-5z" fill="#f0b429"/><path d="M-2 6.5h4" stroke="#55616b" stroke-width="2" stroke-linecap="round"/>',
  zzz: '<path d="M-7-1h6L-7 6h6M1-7h5L1-1h5" fill="none" stroke="#4c6b86" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  drop: '<path d="M0-8C4-2 6 0 6 3A6 6 0 0 1-6 3C-6 0-4-2 0-8z" fill="#5aa5d6"/><path d="M-3 3a3 3 0 0 0 2 3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>',
  dizzy: '<path d="M0 0a2 2 0 0 1 3 1.5 3.8 3.8 0 0 1-7 0A5.5 5.5 0 0 1 6-1.5 7 7 0 0 1-1 7.5" fill="none" stroke="#8a5fb0" stroke-width="2" stroke-linecap="round"/>',
  angry: '<path d="M-7-2.5h4.5V-7M2.5-7v4.5H7M7 2.5H2.5V7M-2.5 7V2.5H-7" fill="none" stroke="#d8433b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  trophy: '<path d="M-5-5h-3c0 4 2 5 4 5M5-5h3c0 4-2 5-4 5" fill="none" stroke="#d89a1c" stroke-width="1.5"/><path d="M-5-7H5v4a5 5 0 0 1-10 0z" fill="#f0b429"/><path d="M0 1v4M-3.5 6.5h7" stroke="#d89a1c" stroke-width="2.4" stroke-linecap="round"/>',
};

const PARTY_COLORS = ['#d8433b', '#f0b429', '#4f9cc4', '#7f9b6d', '#e88aa0', '#f7f4ec'];

// The first 18 pieces fall after any session, all of them after the fourth.
const CONFETTI = Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 67) % 300}" y="2" width="4" height="7" rx="1" fill="${PARTY_COLORS[i % 6]}" style="--wait:${((i * 37) % 100) / 80}s;--spin:${300 + ((i * 97) % 500)}deg"/>`).join('');

const EID_FLAGS = Array.from({ length: 12 }, (_, i) => {
  const along = ((i % 3) + 1) / 4;
  const x = -10 + Math.floor(i / 3) * 81 + along * 81;
  return `<path d="M${(x - 4).toFixed(1)} ${(14 + along * (1 - along) * 28).toFixed(1)}h8l-4 8z" fill="${PARTY_COLORS[i % 5]}"/>`;
}).join('');

// Days in a row, scratched into the wall like a prisoner's count: four lines, and the fifth across them. Room for 30.
const TALLY = Array.from({ length: 30 }, (_, i) => {
  const line = i % 5;
  const group = Math.floor(i / 5);
  const x = 1 + (group % 2) * 22 + line * 4;
  const y = 32 + Math.floor(group / 2) * 18;
  // Uneven on purpose, as if made by hand.
  const wobble = ((i * 7) % 5) / 2 - 1;
  const path = line < 4 ? `M${x + wobble / 2} ${y + wobble}L${x - wobble / 2} ${y + 12 - wobble / 2}` : `M${x - 19} ${y + 9 + wobble}L${x - 1} ${y + 2 - wobble}`;
  return `<path class="scene-tally" style="--day:${i + 1}" d="${path}" pathLength="1"/>`;
}).join('');

const PAGES = Array.from({ length: 5 }, (_, i) => `<rect class="scene-page" style="--page:${i + 1}" x="${225 + [0, 1.5, -0.5, 1, 0][i]}" y="${123 - i * 3}" width="22" height="3" rx="0.5" fill="#f7f4ec" stroke="#9fb0bb" stroke-width="0.6"/>`).join('');

// Hung on the wall for part of the year. study-character.js picks one by date.
const SEASON_ART = {
  ramadan: `<path d="M245 12v12" stroke="#b08a45" stroke-width="1.5"/>
        <circle class="scene-lantern-glow" cx="245" cy="38" r="30" fill="url(#scene-halo)"/>
        <path d="M239 31l6-8 6 8zM239 46h12v3h-12z" fill="#c79a4b"/>
        <path d="M239 31h12l2 7.5-2 7.5h-12l-2-7.5z" fill="#a63a34"/>
        <path d="M242 42v-5.5a3 3 0 0 1 6 0V42z" fill="#ffd98a"/>`,
  eid: `<path d="M-10 14${'q40.5 14 81 0'.repeat(4)}" fill="none" stroke="#b08a45" stroke-width="1.2"/>${EID_FLAGS}`,
  exams: `<rect x="231" y="28" width="26" height="27" rx="2" fill="#f7f4ec"/>
        <path d="M231 35v-5a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v5z" fill="#a63a34"/>
        <path d="M236 40h16M236 45h16M236 50h16" stroke="#9fb0bb" stroke-width="2" stroke-dasharray="2 2.67"/>
        <circle cx="246.3" cy="45" r="3.6" fill="none" stroke="#d8433b" stroke-width="1.5"/>`,
};

const variants = (attribute, art) => Object.entries(art).map(([name, drawing]) => `<g ${attribute}="${name}">${drawing}</g>`).join('');

// What can be clicked in the scene, as [name, label, x, y, width, height] in the drawing's own units.
// The buttons lie over the drawing, so the keyboard and screen readers reach them too.
const OBJECTS = [
  ['window', 'Change the view outside the window', 130, 24, 84, 62],
  ['lamp', 'Desk lamp', 222, 62, 48, 62],
  ['laptop', 'Laptop', 150, 88, 44, 38],
  ['mug', 'Take a sip', 108, 80, 30, 32],
  ['plant', 'Plant', 272, 92, 30, 26],
  ['book', 'Book', 268, 118, 36, 22],
];

const objectButton = ([name, label, x, y, width, height]) => `<button class="study-object" type="button" aria-label="${label}" style="--x:${x};--y:${y};--w:${width};--h:${height}" data-study-object="${name}"></button>`;

// One whole character. Both are always in the page, one on top of the other, so switching only fades between them.
function person(look) {
  const { sleeve, farSleeve, body, hair, neck } = LOOKS[look];
  return `<g class="scene-look scene-look-${look}" data-look-layer="${look}">
        <g class="scene-bounce"><g class="scene-lean"><g class="scene-breathe">
          <g class="scene-arm-far">
            <path d="M84 102 113 92 128 60" fill="none" stroke="${farSleeve}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="131" cy="52" r="5" fill="#cf9d7a"/>
          </g>
          ${body}
          <g class="scene-head">
            <path d="M76 76h14v14a7 7 0 0 1-14 0z" fill="#cf9d7a"/>
            <circle cx="87" cy="64" r="20" fill="#e3b591"/>
            <path class="scene-nose" d="M105 63c4 3 4 6 0 7z" fill="#e3b591"/>
            ${hair}
            <circle class="scene-blush" cx="97" cy="72" r="3.5" fill="#c4574a" opacity="0.35"/>
            <g class="scene-eye-open" fill="#2b1d18"><ellipse class="scene-eye-front" cx="99" cy="64" rx="1.9" ry="2.6"/><ellipse class="scene-eye-side" cx="91.5" cy="64" rx="1.9" ry="2.6"/></g>
            <path class="scene-eye-closed" d="M95.5 64.5c1.5 2 5 2 6.5 0" fill="none" stroke="#2b1d18" stroke-width="1.8" stroke-linecap="round"/>
            <path class="scene-eye-dizzy" d="M96.5 61.5l5 5M101.5 61.5l-5 5" stroke="#2b1d18" stroke-width="1.8" stroke-linecap="round"/>
            <path class="scene-brow-angry" d="M94.5 57l7.5 3.5" stroke="#2b1d18" stroke-width="2" stroke-linecap="round"/>
            <path class="scene-mouth" d="M98 77c2 1 4 .5 5-1" fill="none" stroke="#8c4a3a" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse class="scene-mouth-open" cx="101" cy="77" rx="2.2" ry="2.8" fill="#8c4a3a"/>
            <path d="M81 64C76 50 76 44 82 40" fill="none" stroke="#e9dfcc" stroke-width="4" stroke-linecap="round"/>
            <rect x="74" y="56" width="13" height="19" rx="6" fill="#a63a34"/>
            <rect x="78" y="60.5" width="5" height="10" rx="2.5" fill="#c9605a"/>
          </g>
          ${neck}
          <circle class="scene-hand-far" cx="149" cy="108" r="4.5" fill="#cf9d7a"/>
          <g class="scene-arm">
            <path d="M80 102 100 122" stroke="${sleeve}" stroke-width="12" stroke-linecap="round"/>
            <g class="scene-forearm">
              <g class="scene-held-mug">
                <g class="scene-drink" data-cue="mug">
                  <g class="scene-steam" fill="none" stroke="#f0e6d2" stroke-width="2" stroke-linecap="round"><path d="M145 97c-3-4 3-6 0-10"/><path d="M151 96c-3-4 3-6 0-10"/></g>
                  <path d="M141 101h14v11a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#a63a34"/>
                </g>
                <g class="scene-held-book"><rect x="139" y="92" width="16" height="22" rx="1.5" fill="#3f6f8f"/><path d="M143 97h8M143 101h5" stroke="#e9dfcc" stroke-width="1.5" stroke-linecap="round"/></g>
              </g>
              <path d="M100 122 134 112" stroke="${sleeve}" stroke-width="12" stroke-linecap="round"/>
              <circle class="scene-hand-near" cx="142" cy="110" r="5.5" fill="#e3b591"/>
            </g>
          </g>
        </g></g></g>
      </g>`;
}

// The study character on the timer page. study-character.js sets data-state to idle, focus, paused, break or nap (the long break),
// data-look to female or male, is-day while the sun is up, --done to today's focus sessions, --pages to how far the session is, --streak to the days in a row, data-window and data-lamp once someone picks a view or switches the lamp, and is-playing-<object> while a clicked object moves; main.css poses and animates each part. Seen from the side, so leaning in and sitting back both read clearly.
export const STUDY_CHARACTER = `<div class="study-character" data-study-character data-state="idle" data-look="female">
  <svg class="study-scene" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="scene-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c27a" stop-opacity="0.5"/><stop offset="1" stop-color="#e9c27a" stop-opacity="0.06"/></linearGradient>
      <radialGradient id="scene-halo"><stop offset="0" stop-color="#e9c27a" stop-opacity="0.32"/><stop offset="1" stop-color="#e9c27a" stop-opacity="0"/></radialGradient>
      <linearGradient id="scene-screen" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfe0ea" stop-opacity="0.3"/><stop offset="0.9" stop-color="#cfe0ea" stop-opacity="0"/></linearGradient>
      <linearGradient id="scene-glow" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#eaf8ff" stop-opacity="0.45"/><stop offset="0.9" stop-color="#eaf8ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${lit('#0b1522', '#1d2a5c', '#51579a', '#7fb0d2', '#64aadb')}/><stop offset="0.55" ${lit('#14253a', '#54467f', '#d0647c', '#f0d6a8', '#9dcdea')}/><stop offset="1" ${lit('#1d3449', '#c0697a', '#ffb14e', '#ffc56e', '#dceff7')}/></linearGradient>
      <radialGradient id="scene-sun-halo"><stop offset="0" stop-color="#fff0b8" stop-opacity="0.95"/><stop offset="0.3" stop-color="#ffc868" stop-opacity="0.5"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
      <radialGradient id="scene-sunlight" gradientUnits="userSpaceOnUse" cx="172" cy="62" r="150"><stop offset="0" stop-color="#ffc27a" stop-opacity="0.75"/><stop offset="0.45" stop-color="#ff9d5c" stop-opacity="0.3"/><stop offset="1" stop-color="#ff8a4a" stop-opacity="0"/></radialGradient>
      <linearGradient id="scene-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c1f45" stop-opacity="0.45"/><stop offset="0.5" stop-color="#1c1f45" stop-opacity="0.2"/><stop offset="1" stop-color="#1c1f45" stop-opacity="0.45"/></linearGradient>
      <clipPath id="scene-pane"><rect x="130" y="24" width="84" height="62" rx="4"/></clipPath>
      <clipPath id="scene-above-sea"><path d="M130 24h84v46h-84z"/></clipPath>
    </defs>
    <rect width="320" height="180" fill="#1b2a36"/>
    <g transform="translate(8 -14)">
      <path d="M-10 12H314V202H-10z" ${lit('#1b2a36', '#454a69', '#b98579', '#e6d0b0', '#cfdde4')}/>
      <path d="M-10 182H314V202H-10z" ${lit('#15212b', '#343752', '#8c6262', '#bfa688', '#aebfc9')}/>
      <path class="scene-sunlight" d="M-10 12H314V182H-10z" fill="url(#scene-sunlight)"/>

      <g class="scene-window" data-cue="window">
        <g clip-path="url(#scene-pane)">
          <path d="M130 24h84v47h-84z" fill="url(#scene-sky)"/>
          <g clip-path="url(#scene-above-sea)">
            <g fill="none" stroke="#f0e6d2" stroke-width="1.8" stroke-linecap="round"><path class="scene-star" d="M168 34h.01"/><path class="scene-star" d="M141 38h.01"/><path class="scene-star" d="M156 51h.01"/><path class="scene-star" d="M205 57h.01"/><path class="scene-star" d="M144 60h.01"/></g>
            <path class="scene-moon" d="M190 34a9 9 0 1 0 6 13 8 8 0 0 1-6-13z" fill="#f0e6d2"/>
            <g class="scene-sun">
              <circle class="scene-sun-halo" cx="186" cy="40" r="38" fill="url(#scene-sun-halo)"/>
              <path d="M177 40a9 9 0 1 0 18 0a9 9 0 1 0-18 0z" ${lit('#f2452e', '#f2452e', '#ff7138', '#ffc14d', '#ffdc74')}/>
            </g>
          </g>
          <g class="scene-clouds">
            <g class="scene-cloud"><path d="M136 55a4 4 0 0 1 1-8 7 7 0 0 1 13-2 5 5 0 0 1 8 3 3.5 3.5 0 0 1 1 7z" ${lit('#25304a', '#5d4a7a', '#f0826f', '#ffe3b5', '#ffffff')}/></g>
            <g class="scene-cloud"><path d="M166 34a2.5 2.5 0 0 1 0-5h5a5 5 0 0 1 9-1 3 3 0 0 1 4 1h3a2.5 2.5 0 0 1 0 5z" ${lit('#25304a', '#544a80', '#e2748a', '#ffecc9', '#ffffff')}/></g>
          </g>
          <path d="M130 70h84v17h-84z" ${lit('#0c1927', '#2c3260', '#96566f', '#94aeb0', '#4f9cc4')}/>
          <g class="scene-glitter" fill="none" stroke="#ffd48a" stroke-width="1.6" stroke-linecap="round"><path d="M178 72.5h22"/><path d="M182 76h15"/><path d="M178 79.5h19"/><path d="M185 83h11"/></g>
          <path d="M130 73c8-7 15-9 22-6 5 2 8 3 11 4v3h-33z" ${lit('#0a121c', '#1f1c3a', '#3a2b4c', '#7d8f6a', '#7f9f6c')}/>
          <g class="scene-rain">
            <g opacity="0.7"><path d="M130 24h84v62h-84z" ${lit('#131f2c', '#3a4560', '#7f7686', '#9aa0a4', '#93a4b1')}/></g>
            <g transform="translate(0 24) skewX(-12)"><path class="scene-raindrops" d="M136-18V66M145-27V66M154-14V66M163-24V66M172-20V66M181-29V66M190-16V66M199-25V66M208-19V66M217-28V66M226-15V66" fill="none" stroke="#dbe7ef" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="5 13" opacity="0.7"/></g>
          </g>
        </g>
        <rect x="130" y="24" width="84" height="62" rx="4" fill="none" stroke-width="3" ${lit('#3b5161', '#77718f', '#e3b9a4', '#f7ecd8', '#f7f4ec')}/>
      </g>

      ${variants('data-season-art', SEASON_ART)}
      <g fill="none" stroke-width="1.6" stroke-linecap="round">${TALLY}</g>

      <circle class="scene-pulse" cx="86" cy="72" r="34" fill="none" stroke="#d8b981" stroke-width="2"/>

      <g class="scene-lamp-switch"><g class="scene-lamp-light">
        <circle cx="236" cy="92" r="56" fill="url(#scene-halo)"/>
        <path d="M226 80 250 88 262 126H156z" fill="url(#scene-light)"/>
        <ellipse cx="238" cy="85" rx="11" ry="3.5" transform="rotate(18 238 85)" fill="#fff0bd"/>
      </g></g>

      <g fill="none" stroke="#3b5161" stroke-linecap="round" stroke-linejoin="round">
        <path d="M46 94 54 152H98" stroke-width="7"/>
        <path d="M76 154V174M58 182 76 174 94 182" stroke-width="4"/>
      </g>
      <path d="M80 146H122V172" fill="none" stroke="#2f4150" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M113 175h17a7 7 0 0 1 7 7h-24z" fill="#e9dfcc"/>

      <path d="M144 130V182M292 130V182" stroke="#6b4f3a" stroke-width="5"/>
      <rect x="126" y="126" width="178" height="6" rx="2" fill="#8a6748"/>

      <g data-cue="book"><g class="scene-red-book">
        <path class="scene-bookmark" d="M273 120.5h-7l1.8 1.7-1.8 1.7h7z" fill="#d8b981"/>
        <rect x="272" y="118" width="30" height="8" rx="1.5" fill="#8f2a28"/>
      </g></g>
      <rect class="scene-book" style="--book:1" x="275" y="111" width="25" height="7" rx="1.5" fill="#e9dfcc"/>
      <rect class="scene-book" style="--book:2" x="273" y="104" width="27" height="7" rx="1.5" fill="#ad9261"/>
      <rect class="scene-book" style="--book:3" x="276" y="97" width="24" height="7" rx="1.5" fill="#4f7f9b"/>
      <rect class="scene-book" style="--book:4" x="274" y="90" width="26" height="7" rx="1.5" fill="#7f9b6d"/>
      <g class="scene-plant"><g data-cue="plant">
        <g class="scene-leaves">
          <path d="M287 109C287 101 282 98 278 98 278 104 282 109 287 109zM287 109C287 100 292 95 297 95 297 102 293 109 287 109z" fill="#7f9b6d"/>
          <g class="scene-flower"><path d="M287 109V94" stroke="#7f9b6d" stroke-width="1.5"/><path d="M287 89v6M284 92h6" stroke="#e88aa0" stroke-width="3.5" stroke-linecap="round"/><circle cx="287" cy="92" r="1.5" fill="#ffd98a"/></g>
        </g>
        <path d="M281 118V109h12v9z" fill="#b5654a"/>
      </g></g>

      <g data-cue="lamp">
        <path d="M252 125h16M260 124 268 96 246 74" fill="none" stroke="#d8b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M238 66 254 72 252 89 224 80z" fill="#d8b981"/>
      </g>

      ${PAGES}

      <g class="scene-desk-mug"><g data-cue="mug">
        <g class="scene-puff" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M207 107c-4-5 4-8 0-13"/><path d="M212 105c-4-5 4-8 0-13"/><path d="M217 107c-4-5 4-8 0-13"/></g>
        <g class="scene-steam" fill="none" stroke="#f0e6d2" stroke-width="2" stroke-linecap="round"><path d="M209 108c-3-4 3-6 0-10"/><path d="M215 107c-3-4 3-6 0-10"/></g>
        <path d="M218 115h3a3.5 3.5 0 0 1 0 7h-3" fill="none" stroke="#a63a34" stroke-width="2.5"/>
        <path d="M205 112h14v10a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#a63a34"/>
      </g></g>

      <path class="scene-screen-light" d="M181 98 176 121 112 100 118 74z" fill="url(#scene-screen)"/>
      <path class="scene-screen-glow" d="M181 98 176 121 112 100 118 74z" fill="url(#scene-glow)"/>
      <g data-cue="laptop">
        <path d="M146 124h32" stroke="#9fb0bb" stroke-width="4" stroke-linecap="round"/>
        <path class="scene-laptop-lid" d="M178 123 187 93" stroke="#c3d0d8" stroke-width="4" stroke-linecap="round"/>
        <path class="scene-screen-edge" d="M176.5 119 184 94" stroke="#eaf8ff" stroke-width="2" stroke-linecap="round"/>
      </g>

      ${person('female')}
      ${person('male')}
      <g class="scene-lean"><g class="scene-bubble">
        <path d="M67 40 73 50 60 45z" fill="#fff"/>
        <circle cx="56" cy="34" r="14" fill="#fff"/>
        <g transform="translate(56 34)">${variants('data-emote-art', EMOTE_ART)}</g>
      </g>
      <g class="scene-notes">
        <path d="M92 36v-8l7-1.6v7.6M92 30.6l7-1.6" fill="none" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M108 40v-8l4 2.6" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M80 34v-8l4 2.6" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g></g>
      <g class="scene-snore" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M152 78h5l-5 6h5"/><path d="M161 65h6l-6 7h6"/><path d="M172 50h7l-7 8h7"/></g>
      <g class="scene-confetti">${CONFETTI}</g>
      <path class="scene-shade" d="M-10 12H314V202H-10z" fill="url(#scene-shade)"/>
    </g>
  </svg>
  <button class="study-touch" type="button" aria-label="Say hi to the study character" data-study-touch></button>
  <div class="study-objects">${OBJECTS.map(objectButton).join('')}</div>
  <button class="study-character-toggle" type="button" data-study-toggle>${icon('eye-off')}<span class="visually-hidden">Hide study character</span></button>
  <div class="study-looks" role="group" aria-label="Study character">
    <button type="button" data-study-look="male" aria-pressed="false"><span aria-hidden="true">♂\uFE0E</span> Male</button>
    <button type="button" data-study-look="female" aria-pressed="true"><span aria-hidden="true">♀\uFE0E</span> Female</button>
  </div>
</div>`;
