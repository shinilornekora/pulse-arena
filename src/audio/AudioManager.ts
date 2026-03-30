import { TRACK_DURATION_SEC } from '../core/constants';
import { AudioEndReason } from './AudioEndReason';
import { PlaybackController } from './PlaybackController';
import { tryLoadTrackOgg } from './loadTrackOgg';

export { AudioEndReason };

/**
 * Loads `/audio/track.ogg` when present; otherwise runs a silent timeline
 * with optional procedural click track via Web Audio (no external file needed).
 */
export class AudioManager {
    private loadError: string | null = null;
    private readonly ctrl = new PlaybackController(TRACK_DURATION_SEC);

    async preload(): Promise<void> {
        const r = await tryLoadTrackOgg();

        if (r.ok) {
            this.ctrl.setFromPreload(true, r.element);
            this.loadError = null;
        } else {
            this.ctrl.setFromPreload(false, null);
            this.loadError = r.message;
        }
    }

    getLoadMessage(): string | null {
        return this.loadError;
    }

    onEnded(cb: (reason: AudioEndReason) => void): void {
        this.ctrl.onEnded(cb);
    }

    setTrackDurationSec(sec: number): void {
        this.ctrl.setTrackDurationSec(sec);
    }

    getTrackDurationSec(): number {
        return this.ctrl.getTrackDurationSec();
    }

    isUsingFile(): boolean {
        return this.ctrl.isUsingFile();
    }

    async start(playbackAllowed: boolean): Promise<void> {
        const { playError } = await this.ctrl.start(playbackAllowed);

        if (playError !== undefined) {
            this.loadError = playError;
        }
    }

    pause(): void {
        this.ctrl.pause();
    }

    resume(): void {
        this.ctrl.resume();
    }

    update(dt: number, isPlaying: boolean): void {
        this.ctrl.update(dt, isPlaying);
    }

    getPlaybackTime(): number {
        return this.ctrl.getPlaybackTime();
    }

    resetPlayback(): void {
        this.ctrl.stopInternal();
    }

    dispose(): void {
        this.ctrl.disposeAudioElements();
    }
}
