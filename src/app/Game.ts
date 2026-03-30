import * as THREE from 'three';
import { bindDesktopGameInput } from '@/app/Game.input';
import { onXrSelect, onXrSessionEnd, onXrSessionStart } from '@/app/Game.xr';
import { createGameSystems } from '@/app/createGameSystems';
import { GamePhase } from '@/core/GameState';
import { createGameRuntime } from '@/game/gameRuntime';
import type { GameSystems } from '@/game/gameSystems';
import { tickGameFrame } from '@/game/frameTick';
import { beginRun, restartIntoCountdown } from '@/game/runFlow';
import { pauseFromXRGrip, resume } from '@/game/pauseFlow';
import { attachXrControllers, attachXrSessionListeners } from '@/game/xrBindings';
import { issueVictory } from '@/game/matchOutcome';
import { enterVRFromPause, restartRunThenEnterVR as restartThenVr, startVRFromMenu } from '@/game/xrNavigation';

/**
 * Application entry for the 3D game: builds the DOM shell, wires systems, delegates logic to `src/game/*`.
 */
export class Game {
    private readonly host: HTMLElement;
    private readonly viewport: HTMLElement;
    private readonly rt = createGameRuntime();
    private readonly sys: GameSystems;

    constructor(host: HTMLElement) {
        this.host = host;
        this.viewport = document.createElement('div');
        this.viewport.className = 'viewport';
        const uiMount = document.createElement('div');
        uiMount.className = 'ui-layer';
        this.host.append(this.viewport, uiMount);

        const camera = new THREE.PerspectiveCamera(72, 1, 0.12, 220);
        camera.position.set(0, 1.6, 0);

        this.sys = createGameSystems(this.viewport, uiMount, camera);

        this.sys.ui.onStart = () => beginRun(this.rt, this.sys);
        this.sys.ui.onRestart = () => void this.restartRun();
        this.sys.ui.onRestartInVR = () => void this.restartRunThenEnterVR();
        this.sys.ui.onResume = () => resume(this.rt, this.sys);
        this.sys.ui.onEnterVRFromPause = () => void enterVRFromPause(this.rt, this.sys);
        this.sys.ui.onRequestVRFromMenu = () => void startVRFromMenu(this.sys);

        attachXrSessionListeners(
            this.sys.sceneManager,
            () => onXrSessionStart(this.rt, this.sys),
            () => onXrSessionEnd(this.rt, this.sys),
        );
        attachXrControllers(
            this.sys.sceneManager,
            (c) => onXrSelect(this.rt, this.sys, c, () => this.restartRun()),
            () => pauseFromXRGrip(this.rt, this.sys),
        );

        this.sys.audio.onEnded(() => {
            if (this.rt.state.phase === GamePhase.Playing && this.rt.state.hp > 0) {
                issueVictory(this.rt, this.sys);
            }
        });
    }

    async init(): Promise<void> {
        this.sys.camControl.attach();
        bindDesktopGameInput(this.rt, this.sys, () => this.restartRun());
        await this.sys.audio.preload();
        const msg = this.sys.audio.getLoadMessage();

        if (msg) {
            this.sys.ui.setAudioNote(msg);
        }

        this.sys.ui.setPhase(GamePhase.Menu);
        this.sys.sceneManager.renderer.setAnimationLoop(this.animationLoop);
    }

    private async restartRun(): Promise<void> {
        if (this.rt.restartBusy) {
            return;
        }

        this.rt.restartBusy = true;

        try {
            restartIntoCountdown(this.rt, this.sys);
        } finally {
            this.rt.restartBusy = false;
        }
    }

    private async restartRunThenEnterVR(): Promise<void> {
        if (this.rt.restartBusy) {
            return;
        }

        this.rt.restartBusy = true;

        try {
            await restartThenVr(this.rt, this.sys);
        } finally {
            this.rt.restartBusy = false;
        }
    }

    private animationLoop = (time: number): void => {
        if (this.rt.lastNs <= 0) {
            this.rt.lastNs = time;
        }

        let dt = (time - this.rt.lastNs) / 1000;
        this.rt.lastNs = time;
        dt = Math.min(0.05, Math.max(0, dt));

        tickGameFrame(this.rt, this.sys, dt);
        this.sys.sceneManager.render();
    };
}
