import { GamePhase, createInitialState } from '../core/GameState';
import { getLevelConfig } from '../gameplay/levels';
import { PREMATCH_COUNTDOWN_SEC, VR_PREMATCH_EXTRA_SEC } from '../core/constants';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';
import { syncVrOverlayVisibility } from './vrOverlaySync';

export function prepareRun(rt: GameRuntime, sys: GameSystems): void {
    sys.audio.resetPlayback();
    sys.spawner.clearAll();
    rt.runLevel = getLevelConfig(sys.ui.getSelectedLevelId());
    sys.audio.setTrackDurationSec(rt.runLevel.trackDurationSec);
    sys.beatmap.replaceSource(rt.runLevel.beatmap);
    rt.state = createInitialState();
    rt.victoryIssued = false;

    if (!sys.sceneManager.renderer.xr.isPresenting) {
        sys.camControl.resetOrientation();
    }
}

export function armCountdown(rt: GameRuntime, xrPresenting: boolean): void {
    rt.state.phase = GamePhase.Countdown;
    rt.countdownRemain = PREMATCH_COUNTDOWN_SEC + (xrPresenting ? VR_PREMATCH_EXTRA_SEC : 0);
}

export function beginRun(rt: GameRuntime, sys: GameSystems): void {
    prepareRun(rt, sys);
    armCountdown(rt, sys.sceneManager.renderer.xr.isPresenting);
    sys.ui.setPhase(GamePhase.Countdown);
    syncVrOverlayVisibility(rt, sys);
}

/** New run from pause/result: same as `beginRun` but skips redundant menu transition. */
export function restartIntoCountdown(rt: GameRuntime, sys: GameSystems): void {
    prepareRun(rt, sys);
    armCountdown(rt, sys.sceneManager.renderer.xr.isPresenting);
    sys.ui.setPhase(GamePhase.Countdown);
    syncVrOverlayVisibility(rt, sys);
}

export function finishCountdownAndStartPlaying(rt: GameRuntime, sys: GameSystems): void {
    rt.state.phase = GamePhase.Playing;
    sys.vrHud.enterPlayingMode();
    sys.ui.setPhase(GamePhase.Playing);

    if (!sys.sceneManager.renderer.xr.isPresenting) {
        sys.camControl.requestPointerLock();
    }

    void sys.audio.start(true);
    syncVrOverlayVisibility(rt, sys);
}
