import * as THREE from 'three';
import { MatchEnd, type GameStateModel } from '../core/GameState';

export function drawPlayingHud(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: GameStateModel,
    playbackSec: number,
    trackDurationSec: number,
): void {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4,2,10,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00fff0';
    ctx.font = 'bold 34px system-ui,sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${state.hp}`, 28, h * 0.32);
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE ${state.stats.score}`, w * 0.38, h * 0.32);
    ctx.fillText(`×${state.stats.combo}`, w * 0.58, h * 0.32);
    ctx.textAlign = 'right';
    ctx.fillText(`${playbackSec.toFixed(1)}s`, w - 28, h * 0.32);
    const p = Math.min(1, Math.max(0, playbackSec / trackDurationSec));
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(28, h * 0.52, w - 56, 6);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(28, h * 0.52, (w - 56) * p, 6);
    ctx.fillStyle = 'rgba(200,200,220,0.85)';
    ctx.font = '22px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bright ring = fire on beat (marker 1)', w * 0.5, h * 0.78);
}

export function applyTimingRingVisual(
    timingMat: THREE.MeshBasicMaterial,
    timingRing: THREE.Mesh,
    innerRing: THREE.Mesh,
    secUntilSpawn: number | null,
    timingHintWindowSec: number,
    colDim: THREE.Color,
    colBright: THREE.Color,
): void {
    const win = Math.max(0.2, timingHintWindowSec);
    let urgency = 0;

    if (secUntilSpawn !== null && secUntilSpawn > -0.15) {
        urgency = 1 - THREE.MathUtils.clamp(secUntilSpawn / win, 0, 1);
    }

    timingMat.color.copy(colDim).lerp(colBright, urgency);
    timingMat.opacity = 0.28 + urgency * 0.62;
    const sc = 1 + urgency * 0.45;
    timingRing.scale.set(sc, sc, 1);
    const inner = innerRing.material as THREE.MeshBasicMaterial;
    inner.opacity = 0.4 + urgency * 0.45;
}

export function drawCountdownHud(ctx: CanvasRenderingContext2D, w: number, h: number, secondsLeft: number, extraVrLine: boolean): void {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4,2,10,0.72)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00fff0';
    ctx.font = 'bold 120px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, secondsLeft)), w * 0.5, h * 0.42);
    ctx.fillStyle = 'rgba(230,225,255,0.9)';
    ctx.font = '28px system-ui,sans-serif';
    ctx.fillText('Get ready', w * 0.5, h * 0.2);

    if (extraVrLine) {
        ctx.font = '22px system-ui,sans-serif';
        ctx.fillStyle = 'rgba(180,175,210,0.95)';
        ctx.fillText('Adjust headset; music starts after countdown', w * 0.5, h * 0.72);
    }
}

export function drawResultHud(ctx: CanvasRenderingContext2D, w: number, h: number, phase: MatchEnd, state: GameStateModel): void {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4,2,10,0.78)';
    ctx.fillRect(0, 0, w, h);
    const win = phase === MatchEnd.Victory;
    ctx.fillStyle = win ? '#00fff0' : '#ff4466';
    ctx.font = 'bold 56px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(win ? 'Victory' : 'Defeat', w * 0.5, h * 0.22);
    ctx.fillStyle = 'rgba(230,225,255,0.92)';
    ctx.font = '26px system-ui,sans-serif';
    ctx.fillText(`Score ${state.stats.score}   ·   Max ×${state.stats.maxCombo}`, w * 0.5, h * 0.42);
    ctx.font = '22px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(180,175,210,0.95)';
    ctx.fillText(`Destroyed ${state.stats.kills}   ·   Missed ${state.stats.misses}`, w * 0.5, h * 0.58);
    ctx.fillStyle = '#c4b5fd';
    ctx.font = '24px system-ui,sans-serif';
    ctx.fillText('Pull trigger to play again', w * 0.5, h * 0.82);
    ctx.font = '18px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(150,145,180,0.9)';
    ctx.fillText('Exit VR anytime from the browser / system menu', w * 0.5, h * 0.93);
}
