import * as THREE from 'three';
import type { GamePhase, GameStateModel } from '../core/GameState';
import { TRACK_DURATION_SEC } from '../core/constants';
import type { BeatmapEntry } from '../gameplay/Beatmap';
import { BeatGuidance } from './BeatGuidance';
export class UIManager {
  private root: HTMLElement;
  private panelMenu: HTMLElement;
  private panelHud: HTMLElement;
  private panelPause: HTMLElement;
  private panelResult: HTMLElement;
  private audioNote: HTMLElement;
  private elHp: HTMLElement;
  private elScore: HTMLElement;
  private elCombo: HTMLElement;
  private elTime: HTMLElement;
  private elProgress: HTMLElement;
  private crosshair: HTMLElement;
  private elResultTitle: HTMLElement;
  private elResultScore: HTMLElement;
  private elResultMaxCombo: HTMLElement;
  private elResultKills: HTMLElement;
  private elResultMiss: HTMLElement;
  private guidance: BeatGuidance;
  private vrImmersiveBtn: HTMLButtonElement;

  onStart?: () => void;
  onRestart?: () => void;
  /** После результата: новый забег и сразу запрос VR (Quest). */
  onRestartInVR?: () => void;
  onResume?: () => void;
  /** Continue flat session in immersive VR (WebXR). */
  onEnterVRFromPause?: () => void;
  /** Start immersive VR from main menu (custom button; reliable on Quest). */
  onRequestVRFromMenu?: () => void;

  constructor(root: HTMLElement) {
    this.root = root;
    this.root.classList.add('ui-root');

    this.panelMenu = this.makePanel('panel panel-menu', `
      <h1 class="title">NEON PULSE ARENA</h1>
      <p class="tag">Rhythm FPS prototype — pointer aim, shoot on beat.</p>
      <ul class="help">
        <li>Mouse — look (pointer lock after Start)</li>
        <li>Left click — fire</li>
        <li>Esc — pause / unlock cursor</li>
        <li>Space — resume (when paused)</li>
        <li>R — restart run</li>
        <li>Numbered ring — next spawns by time (1 = soonest); ▲/▼ = height</li>
        <li><strong>VR:</strong> статы внизу; большое кольцо ярче = скоро спавн (стреляй по метке 1); триггер — выстрел; левый grip — пауза</li>
      </ul>
      <button type="button" class="btn primary" id="btn-start">Start</button>
      <div class="vr-block">
        <p class="vr-status" id="vr-status">Проверка WebXR…</p>
        <button type="button" class="btn primary vr-cta" id="btn-vr-immersive">Войти в VR (Quest / PCVR)</button>
      </div>
      <p class="fine fine--mt"><a href="/editor.html" class="link-editor">Beatmap editor →</a></p>
      <p class="fine" id="audio-note"></p>
    `);
    this.panelHud = this.makePanel('panel panel-hud', `
      <div class="hud-row">
        <span class="label">HP</span><span id="hud-hp" class="value">5</span>
        <span class="label">SCORE</span><span id="hud-score" class="value">0</span>
        <span class="label">COMBO</span><span id="hud-combo" class="value">0</span>
      </div>
      <div class="track-row">
        <span id="hud-time" class="mono">0.0s</span>
        <div class="bar"><div id="hud-progress" class="bar-fill"></div></div>
        <span class="mono dim">${TRACK_DURATION_SEC}s</span>
      </div>
    `);

    const cross = document.createElement('div');
    cross.id = 'crosshair';
    cross.className = 'crosshair';
    cross.setAttribute('aria-hidden', 'true');

    this.panelPause = this.makePanel('panel panel-pause overlay', `
      <div class="card">
        <h2>Paused</h2>
        <p>Esc / unlock cursor. Space — resume flat. Enter VR — continue in headset.</p>
        <button type="button" class="btn primary" id="btn-resume">Resume</button>
        <button type="button" class="btn" id="btn-enter-vr">Enter VR</button>
      </div>
    `);

    this.panelResult = this.makePanel('panel panel-result overlay', `
      <div class="card">
        <h2 id="result-title">Victory</h2>
        <dl class="stats">
          <dt> Score </dt><dd id="result-score">0</dd>
          <dt> Max combo </dt><dd id="result-maxcombo">0</dd>
          <dt> Destroyed </dt><dd id="result-kills">0</dd>
          <dt> Missed </dt><dd id="result-miss">0</dd>
        </dl>
        <button type="button" class="btn" id="btn-restart">Заново (2D)</button>
        <button type="button" class="btn primary" id="btn-restart-vr">Снова в VR</button>
      </div>
    `);

    this.root.append(
      this.panelMenu,
      this.panelHud,
      cross,
      this.panelPause,
      this.panelResult,
    );

    this.audioNote = this.q('#audio-note');
    this.elHp = this.q('#hud-hp');
    this.elScore = this.q('#hud-score');
    this.elCombo = this.q('#hud-combo');
    this.elTime = this.q('#hud-time');
    this.elProgress = this.q('#hud-progress');
    this.crosshair = cross;
    this.elResultTitle = this.q('#result-title');
    this.elResultScore = this.q('#result-score');
    this.elResultMaxCombo = this.q('#result-maxcombo');
    this.elResultKills = this.q('#result-kills');
    this.elResultMiss = this.q('#result-miss');

    this.guidance = new BeatGuidance(this.root);

    this.q('#btn-start').addEventListener('click', () => this.onStart?.());
    this.q('#btn-restart').addEventListener('click', () => this.onRestart?.());
    this.q('#btn-restart-vr').addEventListener('click', () => this.onRestartInVR?.());
    this.q('#btn-resume').addEventListener('click', () => this.onResume?.());
    this.q('#btn-enter-vr').addEventListener('click', () => this.onEnterVRFromPause?.());

    this.vrImmersiveBtn = this.q('#btn-vr-immersive') as HTMLButtonElement;
    this.vrImmersiveBtn.addEventListener('click', () => this.onRequestVRFromMenu?.());

    void this.refreshVRAvailability();

    this.setPhase('menu');
  }

  /** Сообщение под блоком VR (ошибка или подсказка). */
  setVRStatusMessage(text: string): void {
    const el = this.root.querySelector('#vr-status');
    if (el) el.textContent = text;
  }

  private async refreshVRAvailability(): Promise<void> {
    const status = this.q('#vr-status');
    /**
     * Важно: проверять ДО navigator.xr. По http://192.168… браузер часто убирает WebXR —
     * кажется, что «API нет», хотя причина — небезопасный контекст.
     */
    if (!window.isSecureContext) {
      const httpsHint = `https://${location.host}${location.pathname}${location.search}`;
      status.textContent =
        `Открыто по HTTP (${location.host}). На Quest WebXR без HTTPS обычно выключен — браузер может скрыть navigator.xr. На ПК остановите dev-сервер и запустите: npm run dev:https — в шлеме откройте ${httpsHint} (тот же адрес, но https) и примите предупреждение о сертификате.`;
      this.vrImmersiveBtn.disabled = true;
      return;
    }
    if (!('xr' in navigator) || !navigator.xr) {
      status.textContent =
        'WebXR API не найден. Откройте страницу в Meta Quest Browser внутри шлема (не «трансляция» с телефона без XR).';
      this.vrImmersiveBtn.disabled = true;
      return;
    }
    try {
      const ok = await navigator.xr.isSessionSupported('immersive-vr');
      if (ok) {
        status.textContent =
          'VR доступен. Нажмите «Войти в VR» — должен появиться системный запрос (разрешите доступ к гарнитуре).';
        this.vrImmersiveBtn.disabled = false;
      } else {
        status.textContent = 'Этот браузер/режим не объявляет поддержку immersive-vr.';
        this.vrImmersiveBtn.disabled = true;
      }
    } catch {
      status.textContent = 'Не удалось проверить WebXR (исключение от браузера).';
      this.vrImmersiveBtn.disabled = true;
    }
  }

  private makePanel(className: string, html: string): HTMLElement {
    const el = document.createElement('div');
    el.className = className;
    el.innerHTML = html;
    return el;
  }

  private q(sel: string): HTMLElement {
    return this.root.querySelector(sel) as HTMLElement;
  }

  setAudioNote(text: string): void {
    this.audioNote.textContent = text;
  }

  setPhase(phase: GamePhase): void {
    this.panelMenu.classList.toggle('hidden', phase !== 'menu');
    const playingOrPause = phase === 'playing' || phase === 'paused';
    this.panelHud.classList.toggle('hidden', !playingOrPause);
    this.crosshair.classList.toggle('hidden', phase !== 'playing');
    this.panelPause.classList.toggle('hidden', phase !== 'paused');
    const end = phase === 'victory' || phase === 'defeat';
    this.panelResult.classList.toggle('hidden', !end);
  }

  syncHud(state: GameStateModel, playbackSec: number): void {
    this.elHp.textContent = String(state.hp);
    this.elScore.textContent = String(state.stats.score);
    this.elCombo.textContent = String(state.stats.combo);
    this.elTime.textContent = `${playbackSec.toFixed(1)}s / ${TRACK_DURATION_SEC}s`;
    const p = Math.min(1, Math.max(0, playbackSec / TRACK_DURATION_SEC));
    this.elProgress.style.transform = `scaleX(${p})`;
  }

  syncGuidance(camera: THREE.PerspectiveCamera, upcoming: BeatmapEntry[]): void {
    this.guidance.update(camera, upcoming);
  }

  showResult(phase: 'victory' | 'defeat', state: GameStateModel): void {
    this.elResultTitle.textContent = phase === 'victory' ? 'Victory' : 'Defeat';
    this.elResultTitle.classList.toggle('glow-win', phase === 'victory');
    this.elResultTitle.classList.toggle('glow-lose', phase === 'defeat');
    this.elResultScore.textContent = String(state.stats.score);
    this.elResultMaxCombo.textContent = String(state.stats.maxCombo);
    this.elResultKills.textContent = String(state.stats.kills);
    this.elResultMiss.textContent = String(state.stats.misses);
  }
}
