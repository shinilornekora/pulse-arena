import { GamePhase } from '@/core/GameState';
import type { GameRuntime } from '@/game/gameRuntime';
import type { GameSystems } from '@/game/gameSystems';
import { shootFlat } from '@/game/combat';
import { beginRun } from '@/game/runFlow';
import { pause, resume } from '@/game/pauseFlow';

export function bindDesktopGameInput(rt: GameRuntime, sys: GameSystems, restartRun: () => void | Promise<void>): void {
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Escape') {
            pause(rt, sys);
        }

        if (e.code === 'KeyR') {
            if (rt.state.phase === GamePhase.Menu) {
                beginRun(rt, sys);
            } else {
                void restartRun();
            }
        }

        if (e.code === 'Space') {
            if (rt.state.phase === GamePhase.Paused) {
                e.preventDefault();
                resume(rt, sys);
            } else if (rt.state.phase === GamePhase.Menu) {
                e.preventDefault();
                beginRun(rt, sys);
            }
        }
    });

    sys.sceneManager.renderer.domElement.addEventListener('mousedown', () => {
        shootFlat(rt, sys);
    });
}
