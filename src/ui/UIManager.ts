import './UIManager.css';
import type * as THREE from 'three';
import { GamePhase, MatchEnd, type GameStateModel } from '../core/GameState';
import type { BeatmapEntry } from '../gameplay/Beatmap';
import { LevelId } from '../gameplay/levels';
import { BeatGuidance } from './BeatGuidance';
import { bindLevelPersistence, bindUIManagerUiEvents } from './UIManager.events';
import { buildUIManagerLayout } from './UIManager.layout';
import { refreshVRAvailability } from './UIManager.vr';
export class UIManager {
    private root: HTMLElement;
    private panelMenu: HTMLElement;
    private panelHud: HTMLElement;
    private panelPause: HTMLElement;
    private panelResult: HTMLElement;
    private panelCountdown: HTMLElement;
    private elCountdownNum: HTMLElement;
    private elCountdownHint: HTMLElement;
    private audioNote: HTMLElement;
    private elHp: HTMLElement;
    private elScore: HTMLElement;
    private elCombo: HTMLElement;
    private elTime: HTMLElement;
    private elProgress: HTMLElement;
    private elTrackTotal: HTMLElement;
    private crosshair: HTMLElement;
    private elResultTitle: HTMLElement;
    private elResultScore: HTMLElement;
    private elResultMaxCombo: HTMLElement;
    private elResultKills: HTMLElement;
    private elResultMiss: HTMLElement;
    private guidance: BeatGuidance;
    private vrImmersiveBtn: HTMLButtonElement;
    private levelInputs: HTMLInputElement[] = [];

    onStart?: () => void;
    onRestart?: () => void;
    onRestartInVR?: () => void;
    onResume?: () => void;
    onEnterVRFromPause?: () => void;
    onRequestVRFromMenu?: () => void;

    constructor(root: HTMLElement) {
        this.root = root;
        const d = buildUIManagerLayout(root);
        this.panelMenu = d.panelMenu;
        this.panelHud = d.panelHud;
        this.panelPause = d.panelPause;
        this.panelResult = d.panelResult;
        this.panelCountdown = d.panelCountdown;
        this.audioNote = d.audioNote;
        this.elHp = d.elHp;
        this.elScore = d.elScore;
        this.elCombo = d.elCombo;
        this.elTime = d.elTime;
        this.elProgress = d.elProgress;
        this.elTrackTotal = d.elTrackTotal;
        this.crosshair = d.crosshair;
        this.elResultTitle = d.elResultTitle;
        this.elResultScore = d.elResultScore;
        this.elResultMaxCombo = d.elResultMaxCombo;
        this.elResultKills = d.elResultKills;
        this.elResultMiss = d.elResultMiss;
        this.elCountdownNum = d.elCountdownNum;
        this.elCountdownHint = d.elCountdownHint;
        this.vrImmersiveBtn = d.vrImmersiveBtn;
        this.levelInputs = d.levelInputs;

        this.guidance = new BeatGuidance(this.root);

        bindLevelPersistence(this.levelInputs);
        bindUIManagerUiEvents(this.root, this.vrImmersiveBtn, this);

        void refreshVRAvailability(this.root.querySelector('#vr-status') as HTMLElement, this.vrImmersiveBtn);

        this.setPhase(GamePhase.Menu);
    }

    getSelectedLevelId(): LevelId {
        const v = this.levelInputs.find((i) => i.checked)?.value;

        if (v === LevelId.Tutorial || v === LevelId.Custom) {
            return v as LevelId;
        }

        return LevelId.Standard;
    }

    setVRStatusMessage(text: string): void {
        const el = this.root.querySelector('#vr-status');

        if (el) {
            el.textContent = text;
        }
    }

    setAudioNote(text: string): void {
        this.audioNote.textContent = text;
    }

    setPhase(phase: GamePhase): void {
        this.panelMenu.classList.toggle('hidden', phase !== GamePhase.Menu);
        const playingOrPause = phase === GamePhase.Playing || phase === GamePhase.Paused;
        const showHud = playingOrPause || phase === GamePhase.Countdown;
        this.panelHud.classList.toggle('hidden', !showHud);
        this.crosshair.classList.toggle('hidden', phase !== GamePhase.Playing);
        this.panelPause.classList.toggle('hidden', phase !== GamePhase.Paused);
        const end = phase === GamePhase.Victory || phase === GamePhase.Defeat;
        this.panelResult.classList.toggle('hidden', !end);
        this.panelCountdown.classList.toggle('hidden', phase !== GamePhase.Countdown);
    }

    syncCountdown(secondsLeft: number, vrExtraHint: boolean): void {
        this.elCountdownNum.textContent = String(Math.max(0, secondsLeft));
        this.elCountdownHint.textContent = vrExtraHint
            ? 'VR prep: settle the headset — music starts after this countdown.'
            : 'Aim at marker 1 — fire when the ring is brightest (or when it shows NOW).';
    }

    syncHud(state: GameStateModel, playbackSec: number, trackDurationSec: number): void {
        this.elHp.textContent = String(state.hp);
        this.elScore.textContent = String(state.stats.score);
        this.elCombo.textContent = String(state.stats.combo);
        this.elTime.textContent = `${playbackSec.toFixed(1)}s / ${trackDurationSec}s`;
        this.elTrackTotal.textContent = `${trackDurationSec}s`;
        const p = Math.min(1, Math.max(0, playbackSec / trackDurationSec));
        this.elProgress.style.transform = `scaleX(${p})`;
    }

    syncGuidance(camera: THREE.PerspectiveCamera, upcoming: BeatmapEntry[], playbackSec: number): void {
        this.guidance.update(camera, upcoming, playbackSec);
    }

    showResult(phase: MatchEnd, state: GameStateModel): void {
        this.elResultTitle.textContent = phase === MatchEnd.Victory ? 'Victory' : 'Defeat';
        this.elResultTitle.classList.toggle('glow-win', phase === MatchEnd.Victory);
        this.elResultTitle.classList.toggle('glow-lose', phase === MatchEnd.Defeat);
        this.elResultScore.textContent = String(state.stats.score);
        this.elResultMaxCombo.textContent = String(state.stats.maxCombo);
        this.elResultKills.textContent = String(state.stats.kills);
        this.elResultMiss.textContent = String(state.stats.misses);
    }
}
