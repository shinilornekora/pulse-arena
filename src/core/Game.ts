import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getBeatmapForRun } from '../gameplay/beatmapData';
import { BeatmapManager } from '../gameplay/BeatmapManager';
import { EnemySpawner } from '../gameplay/EnemySpawner';
import { registerKill, registerMiss } from '../gameplay/ScoreSystem';
import { WeaponSystem } from '../gameplay/WeaponSystem';
import { EnemyFactory } from '../entities/EnemyFactory';
import type { Enemy } from '../entities/Enemy';
import { BeatGuidanceVR } from '../rendering/BeatGuidanceVR';
import { CameraController } from '../rendering/CameraController';
import { SceneManager } from '../rendering/SceneManager';
import { VRHUD } from '../rendering/VRHUD';
import { UIManager } from '../ui/UIManager';
import { requestImmersiveVRSession } from '../xr/vrSession';
import { TRACK_DURATION_SEC } from './constants';
import { createInitialState } from './GameState';

export class Game {
  private host: HTMLElement;
  private viewport: HTMLElement;
  private state: ReturnType<typeof createInitialState>;
  private camera: THREE.PerspectiveCamera;
  private sceneManager: SceneManager;
  private camControl: CameraController;
  private audio: AudioManager;
  private beatmap: BeatmapManager;
  private factory: EnemyFactory;
  private spawner: EnemySpawner;
  private weapon: WeaponSystem;
  private ui: UIManager;
  private vrHud: VRHUD;
  private beatGuidanceVR: BeatGuidanceVR;
  private lastNs = 0;
  private victoryIssued = false;
  private xrTmpOrigin = new THREE.Vector3();
  private xrTmpQuat = new THREE.Quaternion();
  private xrTmpDir = new THREE.Vector3();

  constructor(host: HTMLElement) {
    this.host = host;
    this.state = createInitialState();
    this.viewport = document.createElement('div');
    this.viewport.className = 'viewport';
    const uiMount = document.createElement('div');
    uiMount.className = 'ui-layer';
    this.host.append(this.viewport, uiMount);

    this.camera = new THREE.PerspectiveCamera(72, 1, 0.12, 220);
    this.camera.position.set(0, 1.6, 0);

    this.sceneManager = new SceneManager(this.viewport, this.camera);
    this.camControl = new CameraController(
      this.camera,
      this.sceneManager.renderer.domElement,
      undefined,
      () => this.sceneManager.renderer.xr.isPresenting,
    );
    this.audio = new AudioManager();
    this.beatmap = new BeatmapManager([]);
    this.factory = new EnemyFactory();
    this.spawner = new EnemySpawner(this.sceneManager.scene, this.factory);
    this.weapon = new WeaponSystem(this.camera);
    this.ui = new UIManager(uiMount);
    this.vrHud = new VRHUD(this.camera);
    this.beatGuidanceVR = new BeatGuidanceVR(this.camera);

    this.ui.onStart = () => void this.beginRun();
    this.ui.onRestart = () => void this.restartRun();
    this.ui.onRestartInVR = () => void this.restartRunThenEnterVR();
    this.ui.onResume = () => this.resume();
    this.ui.onEnterVRFromPause = () => void this.enterVRFromPause();
    this.ui.onRequestVRFromMenu = () => void this.startVRFromMenu();

    this.sceneManager.renderer.xr.addEventListener('sessionstart', () => {
      if (this.state.phase === 'menu') {
        this.beginRun();
      }
      this.syncVrOverlayVisibility();
    });

    this.sceneManager.renderer.xr.addEventListener('sessionend', () => {
      this.vrHud.setVisible(false);
      this.beatGuidanceVR.setVisible(false);
      if (this.state.phase === 'playing') {
        this.state.phase = 'paused';
        this.audio.pause();
        this.ui.setPhase('paused');
      }
    });

    const c0 = this.sceneManager.renderer.xr.getController(0);
    const c1 = this.sceneManager.renderer.xr.getController(1);
    this.sceneManager.scene.add(c0, c1);
    c0.addEventListener('selectstart', () => this.shootFromXRController(c0));
    c1.addEventListener('selectstart', () => this.shootFromXRController(c1));

    const grip0 = this.sceneManager.renderer.xr.getControllerGrip(0);
    this.sceneManager.scene.add(grip0);
    grip0.addEventListener('squeezestart', () => this.pauseFromXRGrip());

    this.audio.onEnded(() => {
      if (this.state.phase === 'playing' && this.state.hp > 0) {
        this.issueVictory();
      }
    });
  }

  private syncVrOverlayVisibility(): void {
    const xr = this.sceneManager.renderer.xr.isPresenting;
    const hud = this.state.phase === 'playing' || this.state.phase === 'paused';
    this.vrHud.setVisible(xr && hud);
    this.beatGuidanceVR.setVisible(xr && hud);
  }

  private endXRSessionIfAny(): void {
    const s = this.sceneManager.renderer.xr.getSession();
    if (s) void s.end();
  }

  async init(): Promise<void> {
    this.camControl.attach();
    this.bindInput();
    await this.audio.preload();
    const msg = this.audio.getLoadMessage();
    if (msg) this.ui.setAudioNote(msg);
    this.ui.setPhase('menu');
    this.sceneManager.renderer.setAnimationLoop(this.animationLoop);
  }

  private beginRun(): void {
    this.audio.resetPlayback();
    this.resetWorld();
    this.state = createInitialState();
    this.state.phase = 'playing';
    this.victoryIssued = false;
    this.ui.setPhase('playing');
    if (!this.sceneManager.renderer.xr.isPresenting) {
      this.camControl.requestPointerLock();
    }
    void this.audio.start(true);
    this.syncVrOverlayVisibility();
  }

  private async restartRun(): Promise<void> {
    this.audio.resetPlayback();
    this.resetWorld();
    this.state = createInitialState();
    this.state.phase = 'playing';
    this.victoryIssued = false;
    this.ui.setPhase('playing');
    if (!this.sceneManager.renderer.xr.isPresenting) {
      this.camControl.resetOrientation();
      this.camControl.requestPointerLock();
    }
    await this.audio.start(true);
    this.syncVrOverlayVisibility();
  }

  /** Новый забег из экрана результата + запрос immersive (клик = user gesture для XR). */
  private async restartRunThenEnterVR(): Promise<void> {
    this.audio.resetPlayback();
    this.resetWorld();
    this.state = createInitialState();
    this.state.phase = 'playing';
    this.victoryIssued = false;
    this.ui.setPhase('playing');
    await this.audio.start(true);
    this.vrHud.setVisible(false);
    this.beatGuidanceVR.setVisible(false);
    if (!window.isSecureContext || !('xr' in navigator) || !navigator.xr) {
      this.syncVrOverlayVisibility();
      return;
    }
    try {
      const ok = await navigator.xr.isSessionSupported('immersive-vr');
      if (!ok) {
        this.syncVrOverlayVisibility();
        return;
      }
    } catch {
      this.syncVrOverlayVisibility();
      return;
    }
    const session = await requestImmersiveVRSession();
    if (session) {
      try {
        await this.sceneManager.renderer.xr.setSession(session);
      } catch {
        /* остаёмся в 2D */
      }
    }
    this.syncVrOverlayVisibility();
  }

  private resetWorld(): void {
    this.spawner.clearAll();
    this.beatmap.replaceSource(getBeatmapForRun());
    if (!this.sceneManager.renderer.xr.isPresenting) {
      this.camControl.resetOrientation();
    }
  }

  private async startVRFromMenu(): Promise<void> {
    if (!window.isSecureContext) {
      const hint = `https://${location.host}${location.pathname}`;
      this.ui.setVRStatusMessage(
        `Нужен HTTPS (сейчас небезопасный контекст). ПК: npm run dev:https → в шлеме: ${hint}`,
      );
      return;
    }
    if (!('xr' in navigator) || !navigator.xr) {
      this.ui.setVRStatusMessage('WebXR не найден. Используйте Meta Quest Browser в шлеме.');
      return;
    }
    try {
      const supported = await navigator.xr.isSessionSupported('immersive-vr');
      if (!supported) {
        this.ui.setVRStatusMessage('immersive-vr не поддерживается в этом окружении.');
        return;
      }
    } catch {
      this.ui.setVRStatusMessage('Ошибка проверки WebXR.');
      return;
    }
    const session = await requestImmersiveVRSession();
    if (!session) {
      this.ui.setVRStatusMessage('Сессию VR не удалось создать. Разрешите запрос в шлеме или проверьте HTTPS.');
      return;
    }
    try {
      await this.sceneManager.renderer.xr.setSession(session);
    } catch (e) {
      this.ui.setVRStatusMessage(e instanceof Error ? e.message : String(e));
    }
  }

  private async enterVRFromPause(): Promise<void> {
    const session = await requestImmersiveVRSession();
    if (!session) return;
    await this.sceneManager.renderer.xr.setSession(session);
    if (this.state.phase === 'paused') {
      this.state.phase = 'playing';
      void this.audio.resume();
      this.ui.setPhase('playing');
    }
    this.syncVrOverlayVisibility();
  }

  private pause(): void {
    if (this.state.phase !== 'playing') return;
    this.state.phase = 'paused';
    this.audio.pause();
    if (!this.sceneManager.renderer.xr.isPresenting) {
      this.camControl.exitPointerLock();
    }
    this.ui.setPhase('paused');
  }

  private pauseFromXRGrip(): void {
    if (!this.sceneManager.renderer.xr.isPresenting) return;
    if (this.state.phase !== 'playing') return;
    this.state.phase = 'paused';
    this.audio.pause();
    this.ui.setPhase('paused');
    this.syncVrOverlayVisibility();
  }

  private resume(): void {
    if (this.state.phase !== 'paused') return;
    this.state.phase = 'playing';
    void this.audio.resume();
    if (!this.sceneManager.renderer.xr.isPresenting) {
      this.camControl.requestPointerLock();
    }
    this.ui.setPhase('playing');
    this.syncVrOverlayVisibility();
  }

  private issueDefeat(): void {
    if (this.state.phase !== 'playing') return;
    this.state.phase = 'defeat';
    this.audio.pause();
    this.camControl.exitPointerLock();
    this.endXRSessionIfAny();
    this.ui.showResult('defeat', this.state);
    this.ui.setPhase('defeat');
    this.vrHud.setVisible(false);
    this.beatGuidanceVR.setVisible(false);
  }

  private issueVictory(): void {
    if (this.victoryIssued || this.state.phase !== 'playing') return;
    if (this.state.hp <= 0) return;
    this.victoryIssued = true;
    this.state.phase = 'victory';
    this.audio.pause();
    this.camControl.exitPointerLock();
    this.endXRSessionIfAny();
    this.ui.showResult('victory', this.state);
    this.ui.setPhase('victory');
    this.vrHud.setVisible(false);
    this.beatGuidanceVR.setVisible(false);
  }

  private shoot(): void {
    if (this.state.phase !== 'playing') return;
    if (this.sceneManager.renderer.xr.isPresenting) return;
    const hit = this.weapon.shoot(this.spawner.active);
    this.applyShot(hit);
  }

  private shootFromXRController(controller: THREE.Group): void {
    if (this.state.phase !== 'playing') return;
    if (!this.sceneManager.renderer.xr.isPresenting) return;
    controller.getWorldPosition(this.xrTmpOrigin);
    controller.getWorldQuaternion(this.xrTmpQuat);
    this.xrTmpDir.set(0, 0, -1).applyQuaternion(this.xrTmpQuat);
    const hit = this.weapon.shootAlongWorldRay(this.xrTmpOrigin, this.xrTmpDir, this.spawner.active);
    this.applyShot(hit);
  }

  private applyShot(hit: Enemy | null): void {
    this.sceneManager.pulseMuzzle();
    if (!hit) return;
    hit.applyHit();
    if (hit.hp <= 0) {
      hit.dead = true;
      hit.markDestroyedVisual();
      registerKill(this.state, hit.type);
      this.spawner.removeEnemy(hit);
    }
  }

  private bindInput(): void {
    window.addEventListener('keydown', this.onKey);
    this.sceneManager.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
  }

  private onKey = (e: KeyboardEvent): void => {
    if (e.code === 'Escape') {
      this.pause();
    }
    if (e.code === 'KeyR') {
      if (this.state.phase === 'menu') {
        void this.beginRun();
      } else {
        void this.restartRun();
      }
    }
    if (e.code === 'Space') {
      if (this.state.phase === 'paused') {
        e.preventDefault();
        this.resume();
      } else if (this.state.phase === 'menu') {
        e.preventDefault();
        void this.beginRun();
      }
    }
  };

  private onMouseDown = (): void => {
    this.shoot();
  };

  private animationLoop = (time: number): void => {
    if (this.lastNs <= 0) {
      this.lastNs = time;
    }
    let dt = (time - this.lastNs) / 1000;
    this.lastNs = time;
    dt = Math.min(0.05, Math.max(0, dt));

    if (this.state.phase === 'playing') {
      this.audio.update(dt, true);
      const playT = this.audio.getPlaybackTime();
      const due = this.beatmap.consumeDue(playT);
      for (const ev of due) {
        this.spawner.spawnFromBeat(ev);
      }

      for (const en of [...this.spawner.active]) {
        if (this.state.phase !== 'playing') break;
        if (en.dead) continue;
        en.update(dt);
        if (en.distanceToPlayer() <= en.hitRadius) {
          this.state.hp -= en.playerDamage;
          registerMiss(this.state);
          en.dead = true;
          this.spawner.removeEnemy(en);
          if (this.state.hp <= 0) {
            this.state.hp = 0;
            this.issueDefeat();
            break;
          }
        }
      }

      if (!this.victoryIssued && playT >= TRACK_DURATION_SEC - 0.02 && this.state.hp > 0) {
        this.issueVictory();
      }
    } else if (this.state.phase === 'paused') {
      this.audio.update(0, false);
    }

    const xr = this.sceneManager.renderer.xr.isPresenting;
    if (this.state.phase === 'playing' || this.state.phase === 'paused') {
      const t = this.audio.getPlaybackTime();
      const upcoming = this.beatmap.getUpcoming(6);
      const first = upcoming[0];
      const secUntilSpawn = first !== undefined ? first.time - t : null;
      if (!xr) {
        this.ui.syncHud(this.state, t);
        this.ui.syncGuidance(this.camera, upcoming);
      } else {
        this.vrHud.sync(this.state, t, secUntilSpawn);
        this.beatGuidanceVR.update(this.camera, upcoming, t);
      }
    } else {
      if (!xr) {
        this.ui.syncGuidance(this.camera, []);
      } else {
        this.beatGuidanceVR.update(this.camera, [], 0);
      }
    }

    this.sceneManager.render();
  };
}
