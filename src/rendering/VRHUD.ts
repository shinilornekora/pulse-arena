import * as THREE from 'three';
import { TRACK_DURATION_SEC } from '../core/constants';
import type { GameStateModel } from '../core/GameState';

/**
 * VR HUD: статы внизу поля зрения (как «у горизонта»), прицел по центру без плашки.
 * Большое кольцо ярче за ~0.4 с до ближайшего спавна — ориентир «когда жать триггер».
 */
export class VRHUD {
  readonly group: THREE.Group;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private texture: THREE.CanvasTexture;
  /** Узкая полоска внизу, далеко от глаз */
  private hudPlane: THREE.Mesh;
  private dot: THREE.Mesh;
  private innerRing: THREE.Mesh;
  /** Крупное мягкое кольцо — ритм / окно выстрела */
  private timingRing: THREE.Mesh;
  private timingMat: THREE.MeshBasicMaterial;
  private colDim = new THREE.Color(0x114444);
  private colBright = new THREE.Color(0x66ffff);

  constructor(camera: THREE.Camera) {
    this.group = new THREE.Group();
    camera.add(this.group);

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1536;
    this.canvas.height = 160;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2d context');
    this.ctx = ctx;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    const hudMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      depthTest: false,
    });
    /* Низ экрана, далеко — не перекрывает обзор */
    this.hudPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.1), hudMat);
    this.hudPlane.renderOrder = 998;
    this.hudPlane.position.set(0, -0.48, -1.35);
    this.group.add(this.hudPlane);

    this.dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.0018, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, depthTest: false }),
    );
    this.dot.renderOrder = 1000;
    this.dot.position.set(0, 0, -0.48);
    this.group.add(this.dot);

    this.innerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.006, 0.0085, 32),
      new THREE.MeshBasicMaterial({
        color: 0x00fff0,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        depthTest: false,
      }),
    );
    this.innerRing.renderOrder = 1000;
    this.innerRing.position.set(0, 0, -0.475);
    this.group.add(this.innerRing);

    this.timingMat = new THREE.MeshBasicMaterial({
      color: this.colDim.clone(),
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      depthTest: false,
    });
    this.timingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.028, 0.034, 48),
      this.timingMat,
    );
    this.timingRing.renderOrder = 999;
    this.timingRing.position.set(0, 0, -0.465);
    this.group.add(this.timingRing);

    this.group.visible = false;
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  /**
   * @param secUntilSpawn сек до `time` ближайшей ноты; null если очередь пуста
   */
  sync(state: GameStateModel, playbackSec: number, secUntilSpawn: number | null): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4,2,10,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00fff0';
    ctx.font = 'bold 34px system-ui,sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${state.hp}`, 28, h * 0.5);
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE ${state.stats.score}`, w * 0.38, h * 0.5);
    ctx.fillText(`×${state.stats.combo}`, w * 0.58, h * 0.5);
    ctx.textAlign = 'right';
    ctx.fillText(`${playbackSec.toFixed(1)}s`, w - 28, h * 0.5);
    const p = Math.min(1, Math.max(0, playbackSec / TRACK_DURATION_SEC));
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(28, h - 18, w - 56, 6);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(28, h - 18, (w - 56) * p, 6);
    this.texture.needsUpdate = true;

    let urgency = 0;
    if (secUntilSpawn !== null && secUntilSpawn > -0.15) {
      urgency = 1 - THREE.MathUtils.clamp(secUntilSpawn / 0.4, 0, 1);
    }
    this.timingMat.color.copy(this.colDim).lerp(this.colBright, urgency);
    this.timingMat.opacity = 0.28 + urgency * 0.62;
    const sc = 1 + urgency * 0.45;
    this.timingRing.scale.set(sc, sc, 1);
    const inner = this.innerRing.material as THREE.MeshBasicMaterial;
    inner.opacity = 0.4 + urgency * 0.45;
  }
}
