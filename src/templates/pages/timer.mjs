import { pageHeader } from '../components.mjs';
import { icon } from '../icons.mjs';
import { layout, pageScript, webAppLd } from '../layout.mjs';
import { STUDY_CHARACTER } from '../study-character.mjs';

export function timerPage({ site }) {
  const body = `${pageHeader({ title: 'Study timer', lead: 'A Pomodoro timer, a countdown and a stopwatch. They keep running if you reload or leave the page.' })}
<div class="container page-body">
  <div class="timer-layout">
    <section class="timer-shell" aria-label="Timers">
      <div class="timer-tabs" role="tablist" aria-label="Timer type">
        <button class="timer-tab" type="button" id="timer-tab-pomodoro" role="tab" aria-selected="true" aria-controls="timer-panel-pomodoro" data-timer-tab="pomodoro">Pomodoro</button>
        <button class="timer-tab" type="button" id="timer-tab-countdown" role="tab" aria-selected="false" aria-controls="timer-panel-countdown" data-timer-tab="countdown" tabindex="-1">Countdown</button>
        <button class="timer-tab" type="button" id="timer-tab-free" role="tab" aria-selected="false" aria-controls="timer-panel-free" data-timer-tab="free" tabindex="-1">Free timer</button>
      </div>

      <div class="timer-panel" id="timer-panel-pomodoro" role="tabpanel" aria-labelledby="timer-tab-pomodoro" data-timer-panel="pomodoro">
        <div class="timer-modes" role="group" aria-label="Pomodoro mode">
          <button class="timer-mode" type="button" data-pomodoro-mode="work" aria-pressed="true"><span>Focus</span> <span>25 min</span></button>
          <button class="timer-mode" type="button" data-pomodoro-mode="short" aria-pressed="false"><span>Short break</span> <span>5 min</span></button>
          <button class="timer-mode" type="button" data-pomodoro-mode="long" aria-pressed="false"><span>Long break</span> <span>15 min</span></button>
        </div>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-pomodoro-time>25:00</div>
          <div class="timer-progress" aria-hidden="true"><span data-pomodoro-progress></span></div>
          <p class="timer-label" data-pomodoro-label>Focus session</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-pomodoro-start>${icon('play-fill')}Start focus</button>
          <button class="btn btn-secondary" type="button" data-pomodoro-reset>${icon('refresh')}Reset</button>
        </div>
        <p class="timer-message" role="status" aria-live="polite" data-pomodoro-message></p>
      </div>

      <div class="timer-panel" id="timer-panel-countdown" role="tabpanel" aria-labelledby="timer-tab-countdown" data-timer-panel="countdown" hidden>
        <div class="countdown-inputs">
          <label class="countdown-field"><span>Hours</span><input type="number" min="0" max="99" value="0" inputmode="numeric" data-countdown-hours></label>
          <label class="countdown-field"><span>Minutes</span><input type="number" min="0" value="25" inputmode="numeric" data-countdown-minutes></label>
          <label class="countdown-field"><span>Seconds</span><input type="number" min="0" value="0" inputmode="numeric" data-countdown-seconds></label>
        </div>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-countdown-time>25:00</div>
          <div class="timer-progress" aria-hidden="true"><span data-countdown-progress></span></div>
          <p class="timer-label" data-countdown-label>Countdown timer</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-countdown-start>${icon('play-fill')}Start countdown</button>
          <button class="btn btn-secondary" type="button" data-countdown-reset>${icon('refresh')}Reset</button>
        </div>
        <p class="timer-message" role="status" aria-live="polite" data-countdown-message></p>
      </div>

      <div class="timer-panel" id="timer-panel-free" role="tabpanel" aria-labelledby="timer-tab-free" data-timer-panel="free" hidden>
        <div class="timer-display-wrap">
          <div class="timer-time" role="timer" aria-atomic="true" data-free-time>00:00</div>
          <p class="timer-label" data-free-label>Free timer</p>
        </div>
        <div class="timer-actions">
          <button class="btn" type="button" data-free-start>${icon('play-fill')}Start timer</button>
          <button class="btn btn-secondary" type="button" data-free-reset>${icon('refresh')}Reset</button>
        </div>
        <p class="timer-message" data-free-message>Counts up until you stop it.</p>
      </div>

      <div class="timer-notify">
        <button class="btn btn-secondary" type="button" data-timer-notify hidden>Notify me when a timer ends</button>
        <p class="meta" role="status" data-timer-notify-message></p>
      </div>
    </section>

    <aside class="timer-stats" aria-labelledby="timer-stats-title">
      <h2 id="timer-stats-title">Your focus time</h2>
      <dl class="timer-stat-grid">
        <div class="timer-stat"><dt>Focus sessions today</dt><dd data-stat-today-sessions>0</dd></div>
        <div class="timer-stat"><dt>Focus time today</dt><dd data-stat-today-focus>0s</dd></div>
        <div class="timer-stat"><dt>Countdowns today</dt><dd data-stat-today-countdowns>0</dd></div>
        <div class="timer-stat"><dt>Days in a row</dt><dd data-stat-streak>0</dd></div>
        <div class="timer-stat"><dt>Total focus time</dt><dd data-stat-total-focus>0s</dd></div>
      </dl>
      <h3>Focus time, last 7 days</h3>
      <ol class="stats-chart" data-stats-chart></ol>
      <p class="meta" data-stats-empty>Time from all three timers shows here once you pause, reset or finish. Breaks don’t count. Your stats stay in this browser.</p>
      ${STUDY_CHARACTER}
    </aside>
  </div>
  <noscript><p class="meta">The study timer needs JavaScript to run.</p></noscript>
</div>`;

  const description = 'Pomodoro timer (25/5/15 minutes), countdown and stopwatch for studying, with your focus time for the last 7 days saved in your browser.';
  return layout({
    site,
    baseUrl: site.url,
    path: 'timer.html',
    title: 'Pomodoro study timer',
    description,
    active: 'timer',
    body,
    jsonLd: [webAppLd(site, 'timer.html', 'Pomodoro study timer', description)],
    scripts: pageScript('timer.js'),
  });
}
