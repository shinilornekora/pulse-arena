import * as THREE from 'three';
import type { MatchEnd } from '../core/GameState';
import { type GameStateModel } from '../core/GameState';
import { buildVrHudMeshes } from './VRHUD.build';
import { applyTimingRingVisual, drawCountdownHud, drawPlayingHud, drawResultHud } from './VRHUD.draw';

const enum VrHudDrawMode {
    Playing,
    Countdown,
    Result,
}

/**
 * VR HUD: bottom stats bar, center dot, timing ring (when to fire on beat).
 * Countdown + end-of-run screens stay inside VR so the session is not ended for the user.
 */
export class VRHUD {
    readonly group: THREE.Group;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private texture: THREE.CanvasTexture;
    private dot: THREE.Mesh;
    private innerRing: THREE.Mesh;
    private timingRing: THREE.Mesh;
    private timingMat: THREE.MeshBasicMaterial;
    private colDim = new THREE.Color(0x114444);
    private colBright = new THREE.Color(0x66ffff);
    private mode: VrHudDrawMode = VrHudDrawMode.Playing;

    constructor(camera: THREE.Camera) {
        const m = buildVrHudMeshes(camera);
        this.group = m.group;
        this.canvas = m.canvas;
        this.ctx = m.ctx;
        this.texture = m.texture;
        this.dot = m.dot;
        this.innerRing = m.innerRing;
        this.timingRing = m.timingRing;
        this.timingMat = m.timingMat;
    }

    setVisible(visible: boolean): void {
        this.group.visible = visible;
    }

    /**
     * @param secUntilSpawn seconds until `time` of nearest note; null if queue empty
     * @param timingHintWindowSec ring ramps to bright over this window before spawn
     */
    sync(state: GameStateModel, playbackSec: number, secUntilSpawn: number | null, trackDurationSec: number, timingHintWindowSec: number): void {
        if (this.mode !== VrHudDrawMode.Playing) {
            return;
        }

        const w = this.canvas.width;
        const h = this.canvas.height;
        drawPlayingHud(this.ctx, w, h, state, playbackSec, trackDurationSec);
        this.texture.needsUpdate = true;

        applyTimingRingVisual(this.timingMat, this.timingRing, this.innerRing, secUntilSpawn, timingHintWindowSec, this.colDim, this.colBright);
    }

    syncCountdown(secondsLeft: number, extraVrLine: boolean): void {
        this.mode = VrHudDrawMode.Countdown;
        const w = this.canvas.width;
        const h = this.canvas.height;
        drawCountdownHud(this.ctx, w, h, secondsLeft, extraVrLine);
        this.texture.needsUpdate = true;
        this.timingRing.visible = false;
        this.innerRing.visible = false;
        this.dot.visible = false;
    }

    syncResult(phase: MatchEnd, state: GameStateModel): void {
        this.mode = VrHudDrawMode.Result;
        const w = this.canvas.width;
        const h = this.canvas.height;
        drawResultHud(this.ctx, w, h, phase, state);
        this.texture.needsUpdate = true;
        this.timingRing.visible = false;
        this.innerRing.visible = false;
        this.dot.visible = false;
    }

    /** Call when returning to playing HUD after countdown. */
    enterPlayingMode(): void {
        this.mode = VrHudDrawMode.Playing;
        this.timingRing.visible = true;
        this.innerRing.visible = true;
        this.dot.visible = true;
    }
}
