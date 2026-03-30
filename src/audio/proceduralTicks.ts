/** Schedule simple click-like oscillators on the beat grid for procedural audio. */
export function scheduleBeatOscillators(ctx: AudioContext, trackDurationSec: number, oscNodes: OscillatorNode[]): void {
    const bpm = 128;
    const spb = 60 / bpm;
    const until = Math.min(trackDurationSec, 90);
    let t = 0;
    let step = 0;

    while (t < until) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = step % 4 === 0 ? 'square' : 'triangle';
        o.frequency.value = step % 4 === 0 ? 65 : 130;
        g.gain.value = 0.0001;
        o.connect(g);
        g.connect(ctx.destination);
        const start = ctx.currentTime + t;
        g.gain.setValueAtTime(0.08, start);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);
        o.start(start);
        o.stop(start + 0.07);
        oscNodes.push(o);
        t += spb;
        step += 1;
    }
}
