import { AudioEndReason } from './AudioEndReason';
import { AudioPlaybackMode } from './AudioPlaybackMode';
import { beginProceduralContext } from './beginProceduralContext';
import { stopOscillatorNodes } from './audioTeardown';
import { pausePlayback, readPlaybackSeconds, resumePlayback, tickPlayback } from './playbackRealtime';
import { tryPlayHtmlAudio } from './tryPlayHtmlAudio';

export class PlaybackController {
    audioEl: HTMLAudioElement | null = null;
    readonly proceduralClock = { sec: 0 };
    private mode: AudioPlaybackMode = AudioPlaybackMode.Silent;
    private ctx: AudioContext | null = null;
    readonly oscNodes: OscillatorNode[] = [];
    private onEndedCb: ((reason: AudioEndReason) => void) | null = null;
    private started = false;
    private endSignalSent = false;
    private trackDurationSec: number;

    constructor(initialTrackDurationSec: number) {
        this.trackDurationSec = initialTrackDurationSec;
    }
    setTrackDurationSec(sec: number): void {
        this.trackDurationSec = Math.max(8, Math.min(120, sec));
    }
    getTrackDurationSec(): number {
        return this.trackDurationSec;
    }
    isUsingFile(): boolean {
        return this.mode === AudioPlaybackMode.File && this.audioEl !== null;
    }
    onEnded(cb: (reason: AudioEndReason) => void): void {
        this.onEndedCb = cb;
    }
    setFromPreload(ok: boolean, element: HTMLAudioElement | null): void {
        if (ok && element) {
            this.audioEl = element;
            this.mode = AudioPlaybackMode.File;
        } else if (!ok) {
            this.audioEl = null;
            this.mode = AudioPlaybackMode.Silent;
        }
    }
    private fireEnded(reason: AudioEndReason): void {
        if (this.endSignalSent) {
            return;
        }

        this.endSignalSent = true;
        this.started = false;
        this.onEndedCb?.(reason);
    }
    async start(playbackAllowed: boolean): Promise<{ playError?: string }> {
        this.stopInternal();
        this.started = true;
        this.endSignalSent = false;
        this.proceduralClock.sec = 0;

        if (this.mode === AudioPlaybackMode.File && this.audioEl && playbackAllowed) {
            const play = await tryPlayHtmlAudio(this.audioEl, () => this.fireEnded(AudioEndReason.Completed));

            if (play.ok) {
                return {};
            }

            await this.startProceduralTicks();

            return { playError: play.error };
        }

        await this.startProceduralTicks();

        return {};
    }
    private async startProceduralTicks(): Promise<void> {
        this.mode = AudioPlaybackMode.Procedural;
        this.ctx = await beginProceduralContext(this.trackDurationSec, this.oscNodes);
    }
    pause(): void {
        pausePlayback(this.audioEl, this.ctx);
    }
    resume(): void {
        resumePlayback(this.audioEl, this.ctx);
    }
    update(dt: number, isPlaying: boolean): void {
        tickPlayback(
            {
                mode: this.mode,
                audioEl: this.audioEl,
                proceduralClock: this.proceduralClock,
                trackDurationSec: this.trackDurationSec,
                started: this.started,
                fireEnded: (r) => this.fireEnded(r),
            },
            dt,
            isPlaying,
        );
    }
    getPlaybackTime(): number {
        return readPlaybackSeconds(this.mode, this.audioEl, this.proceduralClock.sec, this.trackDurationSec);
    }
    stopInternal(): void {
        this.started = false;

        if (this.audioEl) {
            this.audioEl.pause();
            this.audioEl.currentTime = 0;
            this.audioEl.onended = null;
        }

        stopOscillatorNodes(this.oscNodes);
        this.oscNodes.length = 0;

        if (this.ctx) {
            void this.ctx.close();
            this.ctx = null;
        }

        this.proceduralClock.sec = 0;
        this.mode = this.audioEl ? AudioPlaybackMode.File : AudioPlaybackMode.Silent;
    }
    disposeAudioElements(): void {
        this.stopInternal();

        if (this.audioEl?.src.startsWith('blob:')) {
            URL.revokeObjectURL(this.audioEl.src);
        }

        this.audioEl = null;
    }
}
