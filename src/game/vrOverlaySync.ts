import { GamePhase } from '../core/GameState';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';

export function syncVrOverlayVisibility(rt: GameRuntime, sys: GameSystems): void {
    const xr = sys.sceneManager.renderer.xr.isPresenting;
    const hudOn =
        rt.state.phase === GamePhase.Playing ||
        rt.state.phase === GamePhase.Paused ||
        rt.state.phase === GamePhase.Countdown ||
        rt.state.phase === GamePhase.Victory ||
        rt.state.phase === GamePhase.Defeat;
    sys.vrHud.setVisible(xr && hudOn);
    const guidanceOn = xr && (rt.state.phase === GamePhase.Playing || rt.state.phase === GamePhase.Paused || rt.state.phase === GamePhase.Countdown);
    sys.beatGuidanceVR.setVisible(guidanceOn);
}
