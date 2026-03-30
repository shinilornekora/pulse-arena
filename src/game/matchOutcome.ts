import { GamePhase, MatchEnd } from '../core/GameState';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';

export function endXRSessionIfAny(sys: GameSystems): void {
    const s = sys.sceneManager.renderer.xr.getSession();

    if (s) {
        void s.end();
    }
}

export function issueDefeat(rt: GameRuntime, sys: GameSystems): void {
    if (rt.state.phase !== GamePhase.Playing) {
        return;
    }

    rt.state.phase = GamePhase.Defeat;
    sys.audio.pause();
    const xr = sys.sceneManager.renderer.xr.isPresenting;

    if (!xr) {
        sys.camControl.exitPointerLock();
        endXRSessionIfAny(sys);
    }

    sys.ui.showResult(MatchEnd.Defeat, rt.state);
    sys.ui.setPhase(GamePhase.Defeat);

    if (xr) {
        sys.vrHud.syncResult(MatchEnd.Defeat, rt.state);
        sys.vrHud.setVisible(true);
    } else {
        sys.vrHud.setVisible(false);
    }

    sys.beatGuidanceVR.setVisible(false);
}

export function issueVictory(rt: GameRuntime, sys: GameSystems): void {
    if (rt.victoryIssued || rt.state.phase !== GamePhase.Playing) {
        return;
    }

    if (rt.state.hp <= 0) {
        return;
    }

    rt.victoryIssued = true;
    rt.state.phase = GamePhase.Victory;
    sys.audio.pause();
    const xr = sys.sceneManager.renderer.xr.isPresenting;

    if (!xr) {
        sys.camControl.exitPointerLock();
        endXRSessionIfAny(sys);
    }

    sys.ui.showResult(MatchEnd.Victory, rt.state);
    sys.ui.setPhase(GamePhase.Victory);

    if (xr) {
        sys.vrHud.syncResult(MatchEnd.Victory, rt.state);
        sys.vrHud.setVisible(true);
    } else {
        sys.vrHud.setVisible(false);
    }

    sys.beatGuidanceVR.setVisible(false);
}
