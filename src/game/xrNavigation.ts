import { GamePhase } from '../core/GameState';
import { PREMATCH_COUNTDOWN_SEC, VR_PREMATCH_EXTRA_SEC } from '../core/constants';
import { requestImmersiveVRSession } from '../xr/vrSession';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';
import { prepareRun } from './runFlow';
import { syncVrOverlayVisibility } from './vrOverlaySync';

export async function startVRFromMenu(sys: GameSystems): Promise<void> {
    if (!window.isSecureContext) {
        const hint = `https://${location.host}${location.pathname}`;
        sys.ui.setVRStatusMessage(`HTTPS required. On PC: npm run dev:https — in headset open ${hint}`);
        return;
    }

    if (!('xr' in navigator) || !navigator.xr) {
        sys.ui.setVRStatusMessage('WebXR not found. Use Meta Quest Browser in the headset.');
        return;
    }

    try {
        const supported = await navigator.xr.isSessionSupported('immersive-vr');

        if (!supported) {
            sys.ui.setVRStatusMessage('immersive-vr is not supported here.');
            return;
        }
    } catch {
        sys.ui.setVRStatusMessage('WebXR check failed.');
        return;
    }
    const session = await requestImmersiveVRSession();

    if (!session) {
        sys.ui.setVRStatusMessage('Could not start VR session. Allow the prompt or check HTTPS.');
        return;
    }

    try {
        await sys.sceneManager.renderer.xr.setSession(session);
    } catch (e) {
        sys.ui.setVRStatusMessage(e instanceof Error ? e.message : String(e));
    }
}

export async function enterVRFromPause(rt: GameRuntime, sys: GameSystems): Promise<void> {
    const session = await requestImmersiveVRSession();

    if (!session) {
        return;
    }

    await sys.sceneManager.renderer.xr.setSession(session);

    if (rt.state.phase === GamePhase.Paused) {
        rt.state.phase = GamePhase.Playing;
        void sys.audio.resume();
        sys.ui.setPhase(GamePhase.Playing);
    }

    syncVrOverlayVisibility(rt, sys);
}

export async function restartRunThenEnterVR(rt: GameRuntime, sys: GameSystems): Promise<boolean> {
    let vrOk = false;

    if (window.isSecureContext && 'xr' in navigator && navigator.xr) {
        try {
            const supported = await navigator.xr.isSessionSupported('immersive-vr');

            if (supported) {
                const session = await requestImmersiveVRSession();

                if (session) {
                    await sys.sceneManager.renderer.xr.setSession(session);
                    vrOk = true;
                }
            }
        } catch {
            /* stay flat */
        }
    }

    prepareRun(rt, sys);
    rt.state.phase = GamePhase.Countdown;
    rt.countdownRemain = PREMATCH_COUNTDOWN_SEC + (vrOk ? VR_PREMATCH_EXTRA_SEC : 0);
    sys.ui.setPhase(GamePhase.Countdown);
    syncVrOverlayVisibility(rt, sys);
    return vrOk;
}
