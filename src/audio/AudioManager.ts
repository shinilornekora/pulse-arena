import { TRACK_DURATION_SEC } from '../core/constants';

export type AudioEndReason = 'completed' | 'error';

/**
 * Loads `/audio/track.ogg` when present; otherwise runs a silent timeline
 * with optional procedural click track via Web Audio (no external file needed).
 */
export class AudioManager {
  private audioEl: HTMLAudioElement | null = null;
  private proceduralTime = 0;
  private mode: 'file' | 'silent' | 'procedural' = 'silent';
  private ctx: AudioContext | null = null;
  private oscNodes: OscillatorNode[] = [];
  private loadError: string | null = null;
  private onEndedCb: ((reason: AudioEndReason) => void) | null = null;
  private started = false;
  private endSignalSent = false;

  async preload(): Promise<void> {
    try {
      const res = await fetch('/audio/track.ogg', { method: 'GET' });
      if (!res.ok) {
        this.loadError = `track.ogg missing (${res.status})`;
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const el = new Audio();
      el.src = url;
      el.preload = 'auto';
      await new Promise<void>((resolve, reject) => {
        el.oncanplaythrough = () => resolve();
        el.onerror = () => reject(new Error('decode'));
        el.load();
      });
      this.audioEl = el;
      this.mode = 'file';
      this.loadError = null;
    } catch {
      this.loadError = 'Could not load /audio/track.ogg — using built-in tick audio.';
    }
  }

  getLoadMessage(): string | null {
    return this.loadError;
  }

  onEnded(cb: (reason: AudioEndReason) => void): void {
    this.onEndedCb = cb;
  }

  isUsingFile(): boolean {
    return this.mode === 'file' && this.audioEl !== null;
  }

  private fireEnded(reason: AudioEndReason): void {
    if (this.endSignalSent) return;
    this.endSignalSent = true;
    this.started = false;
    this.onEndedCb?.(reason);
  }

  async start(playbackAllowed: boolean): Promise<void> {
    this.stopInternal(); /* fresh ctx / element position */
    this.started = true;
    this.endSignalSent = false;
    this.proceduralTime = 0;

    if (this.mode === 'file' && this.audioEl && playbackAllowed) {
      const el = this.audioEl;
      el.currentTime = 0;
      el.onended = () => this.fireEnded('completed');
      el.volume = 0.55;
      try {
        await el.play();
      } catch (e) {
        this.loadError = String(e);
        await this.startProceduralTicks();
      }
      return;
    }

    await this.startProceduralTicks();
  }

  private async startProceduralTicks(): Promise<void> {
    this.mode = 'procedural';
    const Ctx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    await this.ctx.resume();

    const ctx = this.ctx;
    const bpm = 128;
    const spb = 60 / bpm;
    const until = Math.min(TRACK_DURATION_SEC, 90);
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
      this.oscNodes.push(o);
      t += spb;
      step += 1;
    }
  }

  pause(): void {
    if (this.audioEl) {
      void this.audioEl.pause();
    }
    void this.ctx?.suspend();
  }

  resume(): void {
    if (this.audioEl) {
      void this.audioEl.play();
    }
    void this.ctx?.resume();
  }

  /** Advance silent timeline when not using decoded file (procedural has its own clock via audio ctx — we mirror with dt). */
  update(dt: number, isPlaying: boolean): void {
    if (!isPlaying || !this.started) return;

    if (this.mode === 'file' && this.audioEl) {
      const t = this.audioEl.currentTime;
      if (!this.audioEl.paused && t >= TRACK_DURATION_SEC - 0.04 && !this.audioEl.ended) {
        /* long files: clamp victory to design length */
      }
      return;
    }

    if (this.mode === 'procedural' || this.mode === 'silent') {
      this.proceduralTime += dt;
      if (this.proceduralTime >= TRACK_DURATION_SEC) {
        this.fireEnded('completed');
      }
    }
  }

  getPlaybackTime(): number {
    if (this.mode === 'file' && this.audioEl) {
      return Math.min(this.audioEl.currentTime, TRACK_DURATION_SEC);
    }
    return Math.min(this.proceduralTime, TRACK_DURATION_SEC);
  }

  /** Stop playback and reset timers; call before a new run. */
  resetPlayback(): void {
    this.stopInternal();
  }

  private stopInternal(): void {
    this.started = false;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl.onended = null;
    }
    for (const o of this.oscNodes) {
      try {
        o.stop();
        o.disconnect();
      } catch {
        /* ignore */
      }
    }
    this.oscNodes = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.proceduralTime = 0;
    this.mode = this.audioEl ? 'file' : 'silent';
  }

  dispose(): void {
    this.stopInternal();
    if (this.audioEl?.src.startsWith('blob:')) {
      URL.revokeObjectURL(this.audioEl.src);
    }
    this.audioEl = null;
  }
}
