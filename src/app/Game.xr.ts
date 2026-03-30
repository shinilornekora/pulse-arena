import type * as THREE from 'three';
import { GamePhase } from '@/core/GameState';
import type { GameRuntime } from '@/game/gameRuntime';
import type { GameSystems } from '@/game/gameSystems';
import { shootFromXRController } from '@/game/combat';
import { beginRun } from '@/game/runFlow';
import { syncVrOverlayVisibility } from '@/game/vrOverlaySync';

export function onXrSessionStart(rt: GameRuntime, sys: GameSystems): void {
    if (rt.state.phase === GamePhase.Menu) {
        beginRun(rt, sys);
    }

    syncVrOverlayVisibility(rt, sys);
}

export function onXrSessionEnd(rt: GameRuntime, sys: GameSystems): void {
    sys.vrHud.setVisible(false);
    sys.beatGuidanceVR.setVisible(false);

    if (rt.state.phase === GamePhase.Playing || rt.state.phase === GamePhase.Countdown) {
        rt.state.phase = GamePhase.Paused;
        sys.audio.pause();
        sys.ui.setPhase(GamePhase.Paused);
    }
}

export function onXrSelect(rt: GameRuntime, sys: GameSystems, controller: THREE.Group, restartRun: () => void | Promise<void>): void {
    if (rt.state.phase === GamePhase.Victory || rt.state.phase === GamePhase.Defeat) {
        void restartRun();

        return;
    }

    shootFromXRController(rt, sys, controller);
}
