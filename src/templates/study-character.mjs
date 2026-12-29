import { icon } from './icons.mjs';

const LOOKS = {
  female: {
    sleeve: '#e0d3ba',
    body: `<path d="M57 147C51 124 54 92 77 88 99 88 104 112 102 146 102 154 97 158 89 158H69C62 158 58 154 57 147z" fill="#cdbd9f"/>
      <path d="M58 149c12 4 31 4 43 0" fill="none" stroke="#b3a283" stroke-width="2" stroke-linecap="round"/>`,
    hair: `<path d="M103 51C99 37 82 35 71 42 56 51 56 77 61 92 68 98 79 95 82 86L82 60C90 60 98 57 103 51z" fill="#7a4e3a"/>
      <path d="M90 50l7-4" stroke="#d8b981" stroke-width="3.5" stroke-linecap="round"/>`,
    neck: `<rect x="68" y="85" width="29" height="13" rx="6" fill="#e9dfcc"/>`,
  },
  male: {
    sleeve: '#6b8898',
    body: `<path d="M60 148C55 124 57 92 78 88 97 88 101 112 99 146 99 153 95 157 88 157H70C64 157 61 154 60 148z" fill="#54707f"/>`,
    hair: `<path d="M104 56C104 51 100 53 97 52 93 57 87 55 83 60L81 72 76 77C69 75 65 67 65 59 62 53 66 49 68 47 67 41 74 41 76 41 78 35 84 38 86 39 90 34 95 38 95 41 102 39 103 44 102 46 107 48 106 53 104 56z" fill="#5a3f31"/>
      <path d="M95.5 58.5l6-.5" stroke="#5a3f31" stroke-width="2" stroke-linecap="round"/>`,
    neck: `<path d="M60 99C56 86 66 81 75 86L94 90C93 98 86 97 82 97 76 104 65 106 60 99z" fill="#456070"/>
      <path d="M93 96l1 10" stroke="#e9dfcc" stroke-width="1.8" stroke-linecap="round"/>`,
  },
};

// One whole character. Both are always in the page, one on top of the other, so switching only fades between them.
function person(look) {
  const { sleeve, body, hair, neck } = LOOKS[look];
  return `<g class="scene-look scene-look-${look}" data-look-layer="${look}">
        <g class="scene-bounce"><g class="scene-lean"><g class="scene-breathe">
          ${body}
          <g class="scene-head">
            <path d="M76 76h14v14a7 7 0 0 1-14 0z" fill="#cf9d7a"/>
            <circle cx="87" cy="64" r="20" fill="#e3b591"/>
            <path d="M105 63c4 3 4 6 0 7z" fill="#e3b591"/>
            ${hair}
            <circle cx="97" cy="72" r="3.5" fill="#c4574a" opacity="0.35"/>
            <ellipse class="scene-eye-open" cx="99" cy="64" rx="1.9" ry="2.6" fill="#2b1d18"/>
            <path class="scene-eye-closed" d="M95.5 64.5c1.5 2 5 2 6.5 0" fill="none" stroke="#2b1d18" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M98 77c2 1 4 .5 5-1" fill="none" stroke="#8c4a3a" stroke-width="1.6" stroke-linecap="round"/>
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
                <g class="scene-steam" fill="none" stroke="#f0e6d2" stroke-width="2" stroke-linecap="round"><path d="M145 97c-3-4 3-6 0-10"/><path d="M151 96c-3-4 3-6 0-10"/></g>
                <path d="M141 101h14v11a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#a63a34"/>
              </g>
              <path d="M100 122 134 112" stroke="${sleeve}" stroke-width="12" stroke-linecap="round"/>
              <circle class="scene-hand-near" cx="142" cy="110" r="5.5" fill="#e3b591"/>
            </g>
          </g>
        </g></g></g>
      </g>`;
}

// The study character on the timer page. study-character.js sets data-state to idle, focus or break,
// and data-look to female or male; main.css poses and animates each part. Seen from the side, so leaning in and sitting back both read clearly.
export const STUDY_CHARACTER = `<div class="study-character" data-study-character data-state="idle" data-look="female">
  <svg class="study-scene" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="scene-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c27a" stop-opacity="0.5"/><stop offset="1" stop-color="#e9c27a" stop-opacity="0.06"/></linearGradient>
      <radialGradient id="scene-halo"><stop offset="0" stop-color="#e9c27a" stop-opacity="0.32"/><stop offset="1" stop-color="#e9c27a" stop-opacity="0"/></radialGradient>
      <linearGradient id="scene-screen" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfe0ea" stop-opacity="0.3"/><stop offset="0.9" stop-color="#cfe0ea" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="320" height="180" fill="#1b2a36"/>
    <g transform="translate(8 -14)">
      <path d="M-8 182H312V200H-8z" fill="#15212b"/>

      <g class="scene-window">
        <rect x="134" y="32" width="58" height="50" rx="4" fill="#121c25" stroke="#3b5161" stroke-width="3"/>
        <path d="M175 45a9 9 0 1 0 6 13 8 8 0 0 1-6-13z" fill="#f0e6d2" opacity="0.85"/>
        <path d="M145 46h.01M153 62h.01M147 71h.01M161 42h.01" stroke="#f0e6d2" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      </g>

      <circle class="scene-pulse" cx="86" cy="72" r="34" fill="none" stroke="#d8b981" stroke-width="2"/>

      <g class="scene-lamp-light">
        <circle cx="236" cy="92" r="56" fill="url(#scene-halo)"/>
        <path d="M226 80 250 88 262 126H188z" fill="url(#scene-light)"/>
      </g>

      <g fill="none" stroke="#3b5161" stroke-linecap="round" stroke-linejoin="round">
        <path d="M46 94 54 152H98" stroke-width="7"/>
        <path d="M76 154V174M58 182 76 174 94 182" stroke-width="4"/>
      </g>
      <path d="M80 146H122V172" fill="none" stroke="#2f4150" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M113 175h17a7 7 0 0 1 7 7h-24z" fill="#e9dfcc"/>

      <path d="M144 130V182M292 130V182" stroke="#6b4f3a" stroke-width="5"/>
      <rect x="126" y="126" width="178" height="6" rx="2" fill="#8a6748"/>

      <rect x="272" y="118" width="30" height="8" rx="1.5" fill="#8f2a28"/>
      <rect x="275" y="111" width="25" height="7" rx="1.5" fill="#e9dfcc"/>
      <rect x="273" y="104" width="27" height="7" rx="1.5" fill="#ad9261"/>
      <path d="M281 104V95h12v9z" fill="#b5654a"/>
      <path d="M287 95C287 87 282 84 278 84 278 90 282 95 287 95zM287 95C287 86 292 81 297 81 297 88 293 95 287 95z" fill="#7f9b6d"/>

      <g fill="none" stroke="#d8b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M252 125h16M260 124 268 96 246 74"/></g>
      <path d="M238 66 254 72 252 89 224 80z" fill="#d8b981"/>

      <g class="scene-desk-mug">
        <g class="scene-steam" fill="none" stroke="#f0e6d2" stroke-width="2" stroke-linecap="round"><path d="M209 108c-3-4 3-6 0-10"/><path d="M215 107c-3-4 3-6 0-10"/></g>
        <path d="M218 115h3a3.5 3.5 0 0 1 0 7h-3" fill="none" stroke="#a63a34" stroke-width="2.5"/>
        <path d="M205 112h14v10a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#a63a34"/>
      </g>

      <path class="scene-screen-light" d="M181 98 176 121 112 100 118 74z" fill="url(#scene-screen)"/>
      <path d="M146 124h32" stroke="#9fb0bb" stroke-width="4" stroke-linecap="round"/>
      <path d="M178 123 187 93" stroke="#c3d0d8" stroke-width="4" stroke-linecap="round"/>

      ${person('female')}
      ${person('male')}
    </g>
  </svg>
  <button class="study-character-toggle" type="button" data-study-toggle>${icon('eye-off')}<span class="visually-hidden">Hide study character</span></button>
  <div class="study-looks" role="group" aria-label="Study character">
    <button type="button" data-study-look="male" aria-pressed="false"><span aria-hidden="true">♂\uFE0E</span> Male</button>
    <button type="button" data-study-look="female" aria-pressed="true"><span aria-hidden="true">♀\uFE0E</span> Female</button>
  </div>
</div>`;
