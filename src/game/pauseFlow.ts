import { GamePhase } from '../core/GameState';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';
import { syncVrOverlayVisibility } from './vrOverlaySync';

export function pause(rt: GameRuntime, sys: GameSystems): void {
    if (rt.state.phase !== GamePhase.Playing) {
        return;
    }

    rt.state.phase = GamePhase.Paused;
    sys.audio.pause();

    if (!sys.sceneManager.renderer.xr.isPresenting) {
        sys.camControl.exitPointerLock();
    }

    sys.ui.setPhase(GamePhase.Paused);
}

export function pauseFromXRGrip(rt: GameRuntime, sys: GameSystems): void {
    if (!sys.sceneManager.renderer.xr.isPresenting) {
        return;
    }

    if (rt.state.phase !== GamePhase.Playing) {
        return;
    }

    rt.state.phase = GamePhase.Paused;
    sys.audio.pause();
    sys.ui.setPhase(GamePhase.Paused);
    syncVrOverlayVisibility(rt, sys);
}

export function resume(rt: GameRuntime, sys: GameSystems): void {
    if (rt.state.phase !== GamePhase.Paused) {
        return;
    }

    rt.state.phase = GamePhase.Playing;
    void sys.audio.resume();

    if (!sys.sceneManager.renderer.xr.isPresenting) {
        sys.camControl.requestPointerLock();
    }

    sys.ui.setPhase(GamePhase.Playing);
    syncVrOverlayVisibility(rt, sys);
}
