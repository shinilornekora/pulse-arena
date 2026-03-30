import { GamePhase } from '../core/GameState';
import { registerMiss } from '../gameplay/ScoreSystem';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';
import { finishCountdownAndStartPlaying } from './runFlow';
import { issueDefeat, issueVictory } from './matchOutcome';

/**
 * One simulation + presentation step. Keeps `Game` free of phase-branch clutter.
 */
export function tickGameFrame(rt: GameRuntime, sys: GameSystems, dt: number): void {
    const xr = sys.sceneManager.renderer.xr.isPresenting;
    const trackDur = sys.audio.getTrackDurationSec();
    const hintWin = rt.runLevel.timingHintWindowSec;

    if (rt.state.phase === GamePhase.Countdown) {
        sys.audio.update(0, false);
        rt.countdownRemain -= dt;

        if (rt.countdownRemain <= 0) {
            finishCountdownAndStartPlaying(rt, sys);
        } else {
            const shown = Math.max(1, Math.ceil(rt.countdownRemain));
            sys.ui.syncCountdown(shown, xr);

            if (xr) {
                sys.vrHud.syncCountdown(shown, true);
            }

            const t0 = 0;
            const upcoming0 = sys.beatmap.getUpcoming(6);

            if (!xr) {
                sys.ui.syncHud(rt.state, t0, rt.runLevel.trackDurationSec);
                sys.ui.syncGuidance(sys.camera, upcoming0, t0);
            } else {
                sys.beatGuidanceVR.update(sys.camera, upcoming0, t0, hintWin);
            }
        }

        return;
    }

    if (rt.state.phase === GamePhase.Playing) {
        sys.audio.update(dt, true);
        const playT = sys.audio.getPlaybackTime();
        const due = sys.beatmap.consumeDue(playT);
        for (const ev of due) {
            sys.spawner.spawnFromBeat(ev);
        }

        for (const en of [...sys.spawner.active]) {
            if (rt.state.phase !== GamePhase.Playing) {
                break;
            }

            if (en.dead) {
                continue;
            }

            en.update(dt);

            if (en.distanceToPlayer() <= en.hitRadius) {
                rt.state.hp -= en.playerDamage;
                registerMiss(rt.state);
                en.dead = true;
                sys.spawner.removeEnemy(en);

                if (rt.state.hp <= 0) {
                    rt.state.hp = 0;
                    issueDefeat(rt, sys);
                    break;
                }
            }
        }

        if (!rt.victoryIssued && playT >= trackDur - 0.02 && rt.state.hp > 0) {
            issueVictory(rt, sys);
        }

        const upcoming = sys.beatmap.getUpcoming(6);
        const first = upcoming[0];
        const secUntilSpawn = first !== undefined ? first.time - playT : null;

        if (!xr) {
            sys.ui.syncHud(rt.state, playT, rt.runLevel.trackDurationSec);
            sys.ui.syncGuidance(sys.camera, upcoming, playT);
        } else {
            sys.vrHud.sync(rt.state, playT, secUntilSpawn, rt.runLevel.trackDurationSec, hintWin);
            sys.beatGuidanceVR.update(sys.camera, upcoming, playT, hintWin);
        }

        return;
    }

    if (rt.state.phase === GamePhase.Paused) {
        sys.audio.update(0, false);
        const playT = sys.audio.getPlaybackTime();
        const upcoming = sys.beatmap.getUpcoming(6);
        const first = upcoming[0];
        const secUntilSpawn = first !== undefined ? first.time - playT : null;

        if (!xr) {
            sys.ui.syncHud(rt.state, playT, rt.runLevel.trackDurationSec);
            sys.ui.syncGuidance(sys.camera, upcoming, playT);
        } else {
            sys.vrHud.sync(rt.state, playT, secUntilSpawn, rt.runLevel.trackDurationSec, hintWin);
            sys.beatGuidanceVR.update(sys.camera, upcoming, playT, hintWin);
        }

        return;
    }

    sys.audio.update(0, false);

    if (!xr) {
        sys.ui.syncGuidance(sys.camera, [], 0);
    } else {
        sys.beatGuidanceVR.update(sys.camera, [], 0, hintWin);
    }
}
