import { LevelId } from '../gameplay/levels';

export function makePanel(className: string, html: string): HTMLElement {
    const el = document.createElement('div');
    el.className = className;
    el.innerHTML = html;

    return el;
}

export function menuHtml(savedLevel: LevelId): string {
    return `
      <h1 class="title">Neon Pulse Arena</h1>
      <p class="tag">Rhythm FPS — aim, read marker 1, fire when the ring peaks.</p>
      <section class="level-section" aria-label="Level">
        <h2 class="section-title">Level</h2>
        <div class="level-grid">
          <label class="level-card neo-inset">
            <input type="radio" name="level" value="${LevelId.Tutorial}" ${savedLevel === LevelId.Tutorial ? 'checked' : ''} />
            <span class="level-card__name">Tutorial</span>
            <span class="level-card__desc">Slow spawns, long timing hints, on-screen countdown to each orb.</span>
          </label>
          <label class="level-card neo-inset">
            <input type="radio" name="level" value="${LevelId.Standard}" ${savedLevel === LevelId.Standard ? 'checked' : ''} />
            <span class="level-card__name">Arena</span>
            <span class="level-card__desc">Full chart. Marker 1 shows seconds until hit; VR ring widens with level.</span>
          </label>
          <label class="level-card neo-inset">
            <input type="radio" name="level" value="${LevelId.Custom}" ${savedLevel === LevelId.Custom ? 'checked' : ''} />
            <span class="level-card__name">Custom</span>
            <span class="level-card__desc">Beatmap from the editor (saved in this browser).</span>
          </label>
        </div>
      </section>
      <ul class="help">
        <li>Mouse — look (pointer lock after countdown)</li>
        <li>Left click — fire</li>
        <li>Esc — pause</li>
        <li>Space — resume when paused</li>
        <li>R — restart run</li>
        <li><strong>VR:</strong> extra seconds before the track; stats + ring at bottom; trigger — fire; grip — pause</li>
      </ul>
      <button type="button" class="btn primary neo-press" id="btn-start">Start</button>
      <div class="vr-block neo-inset">
        <p class="vr-status" id="vr-status">Checking WebXR…</p>
        <button type="button" class="btn primary vr-cta neo-press" id="btn-vr-immersive">Enter VR (Quest / PCVR)</button>
      </div>
      <p class="fine fine--mt"><a href="/editor.html" class="link-editor">Beatmap editor →</a></p>
      <p class="fine" id="audio-note"></p>
    `;
}

export function hudHtml(): string {
    return `
      <div class="hud-row">
        <span class="label">HP</span><span id="hud-hp" class="value">5</span>
        <span class="label">SCORE</span><span id="hud-score" class="value">0</span>
        <span class="label">COMBO</span><span id="hud-combo" class="value">0</span>
      </div>
      <div class="track-row">
        <span id="hud-time" class="mono">0.0s</span>
        <div class="bar neo-inset"><div id="hud-progress" class="bar-fill"></div></div>
        <span id="hud-total" class="mono dim">42s</span>
      </div>
    `;
}

export function countdownHtml(): string {
    return `
      <div class="countdown-wrap neo-raised">
        <p class="countdown-label">Get ready</p>
        <p class="countdown-num" id="countdown-num">3</p>
        <p class="countdown-hint" id="countdown-hint"></p>
      </div>
    `;
}

export function pauseHtml(): string {
    return `
      <div class="card neo-raised">
        <h2>Paused</h2>
        <p>Esc unlocks the cursor. Space resumes on desktop. Enter VR continues in the headset.</p>
        <button type="button" class="btn primary neo-press" id="btn-resume">Resume</button>
        <button type="button" class="btn neo-press" id="btn-enter-vr">Enter VR</button>
      </div>
    `;
}

export function resultHtml(): string {
    return `
      <div class="card neo-raised">
        <h2 id="result-title">Victory</h2>
        <p class="result-vr-hint">In VR, results stay in the headset — use the trigger to play again, or exit VR from the system menu when you want.</p>
        <dl class="stats">
          <dt> Score </dt><dd id="result-score">0</dd>
          <dt> Max combo </dt><dd id="result-maxcombo">0</dd>
          <dt> Destroyed </dt><dd id="result-kills">0</dd>
          <dt> Missed </dt><dd id="result-miss">0</dd>
        </dl>
        <button type="button" class="btn neo-press" id="btn-restart">Again (desktop)</button>
        <button type="button" class="btn primary neo-press" id="btn-restart-vr">Again in VR</button>
      </div>
    `;
}
