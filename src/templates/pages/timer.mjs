import { breadcrumb } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout } from '../layout.mjs';

export function timerPage({ site }) {
  const body = `<div class="container">
  ${breadcrumb('', [{ label: 'Home', href: 'index.html' }, { label: 'Study timer' }])}
  <header class="page-header">
    <p class="eyebrow">Focus</p>
    <h1>Study timer</h1>
    <p class="lead">Use the Pomodoro technique or a custom countdown, then track your focus sessions and study stats. Timers keep their time if you reload or leave the page.</p>
  </header>
</div>
<div class="container page-body">
  <div class="timer-layout">
    <section class="timer-shell" aria-label="Timers">
      <div class="timer-tabs" role="tablist" aria-label="Timer type">
        <button class="timer-tab" type="button" id="timer-tab-pomodoro" role="tab" aria-selected="true" aria-controls="timer-panel-pomodoro" data-timer-tab="pomodoro">${icon('timer')} Pomodoro</button>
        <button class="timer-tab" type="button" id="timer-tab-countdown" role="tab" aria-selected="false" aria-controls="timer-panel-countdown" data-timer-tab="countdown" tabindex="-1">${icon('hourglass')} Countdown</button>
        <button class="timer-tab" type="button" id="timer-tab-free" role="tab" aria-selected="false" aria-controls="timer-panel-free" data-timer-tab="free" tabindex="-1">${icon('stopwatch')} Free timer</button>
      </div>

      <div class="timer-panel" id="timer-panel-pomodoro" role="tabpanel" aria-labelledby="timer-tab-pomodoro" data-timer-panel="pomodoro">
        <div class="timer-modes" role="group" aria-label="Pomodoro mode">
          <button class="timer-mode" type="button" data-pomodoro-mode="work" aria-pressed="true">Focus · 25 min</button>
          <button class="timer-mode" type="button" data-pomodoro-mode="short" aria-pressed="false">Short break · 5 min</button>
          <button class="timer-mode" type="button" data-pomodoro-mode="long" aria-pressed="false">Long break · 15 min</button>
        </div>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-pomodoro-time>25:00</div>
          <div class="timer-progress" aria-hidden="true"><span data-pomodoro-progress></span></div>
          <p class="timer-label" data-pomodoro-label>Focus session</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-pomodoro-start>Start focus</button>
          <button class="btn btn-secondary" type="button" data-pomodoro-reset>Reset</button>
        </div>
        <p class="timer-message" role="status" aria-live="polite" data-pomodoro-message></p>
      </div>

      <div class="timer-panel" id="timer-panel-countdown" role="tabpanel" aria-labelledby="timer-tab-countdown" data-timer-panel="countdown" hidden>
        <div class="countdown-inputs">
          <label class="countdown-field"><span>Hours</span><input type="number" min="0" max="99" value="0" inputmode="numeric" data-countdown-hours></label>
          <label class="countdown-field"><span>Minutes</span><input type="number" min="0" max="59" value="25" inputmode="numeric" data-countdown-minutes></label>
          <label class="countdown-field"><span>Seconds</span><input type="number" min="0" max="59" value="0" inputmode="numeric" data-countdown-seconds></label>
        </div>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-countdown-time>25:00</div>
          <div class="timer-progress" aria-hidden="true"><span data-countdown-progress></span></div>
          <p class="timer-label" data-countdown-label>Countdown timer</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-countdown-start>Start countdown</button>
          <button class="btn btn-secondary" type="button" data-countdown-reset>Reset</button>
        </div>
        <p class="timer-message" role="status" aria-live="polite" data-countdown-message></p>
      </div>

      <div class="timer-panel" id="timer-panel-free" role="tabpanel" aria-labelledby="timer-tab-free" data-timer-panel="free" hidden>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-free-time>00:00</div>
          <p class="timer-label" data-free-label>Free timer</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-free-start>Start timer</button>
          <button class="btn btn-secondary" type="button" data-free-reset>Reset</button>
        </div>
        <p class="timer-message" data-free-message>Counts up freely — no preset duration.</p>
      </div>
    </section>

    <aside class="timer-stats" aria-labelledby="timer-stats-title">
      <h2 id="timer-stats-title">Your study stats</h2>
      <dl class="timer-stat-grid">
        <div class="timer-stat"><dt>Focus sessions today</dt><dd data-stat-today-sessions>0</dd></div>
        <div class="timer-stat"><dt>Focus time today</dt><dd data-stat-today-focus>0s</dd></div>
        <div class="timer-stat"><dt>Countdowns today</dt><dd data-stat-today-countdowns>0</dd></div>
        <div class="timer-stat"><dt>Total focus time</dt><dd data-stat-total-focus>0s</dd></div>
      </dl>
      <p class="stats-history-title">Last 7 days · focus time</p>
      <ol class="stats-chart" data-stats-chart></ol>
    </aside>
  </div>
  <noscript><p class="placeholder-panel">The study timer needs JavaScript to run.</p></noscript>
</div>`;

  return layout({
    site,
    baseUrl: site.url,
    path: 'timer.html',
    title: 'Pomodoro study timer',
    description: 'Pomodoro timer (25/5/15 minutes), countdown and stopwatch for studying, with your focus time for the last 7 days saved in your browser.',
    active: 'timer',
    body,
    scripts: '<script type="module" src="assets/js/timer.js"></script>',
  });
}
