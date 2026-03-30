import { scheduleBeatOscillators } from './proceduralTicks';

/** Creates AudioContext, resumes it, and schedules beat oscillators. Returns null if API missing. */
export async function beginProceduralContext(trackDurationSec: number, oscNodes: OscillatorNode[]): Promise<AudioContext | null> {
    const Ctx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!Ctx) {
        return null;
    }

    const ctx = new Ctx();
    await ctx.resume();
    scheduleBeatOscillators(ctx, trackDurationSec, oscNodes);

    return ctx;
}
