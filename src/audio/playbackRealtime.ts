import { AudioEndReason } from './AudioEndReason';
import { AudioPlaybackMode } from './AudioPlaybackMode';

export type PlaybackTickTarget = {
    mode: AudioPlaybackMode;
    audioEl: HTMLAudioElement | null;
    /** Mutated when advancing procedural / silent timeline. */
    proceduralClock: { sec: number };
    trackDurationSec: number;
    started: boolean;
    fireEnded: (reason: AudioEndReason) => void;
};

export function pausePlayback(audioEl: HTMLAudioElement | null, ctx: AudioContext | null): void {
    if (audioEl) {
        void audioEl.pause();
    }

    void ctx?.suspend();
}

export function resumePlayback(audioEl: HTMLAudioElement | null, ctx: AudioContext | null): void {
    if (audioEl) {
        void audioEl.play();
    }

    void ctx?.resume();
}

export function tickPlayback(t: PlaybackTickTarget, dt: number, isPlaying: boolean): void {
    if (!isPlaying || !t.started) {
        return;
    }

    if (t.mode === AudioPlaybackMode.File && t.audioEl) {
        const cur = t.audioEl.currentTime;

        if (!t.audioEl.paused && cur >= t.trackDurationSec - 0.04 && !t.audioEl.ended) {
            /* long files: clamp victory to design length */
        }

        return;
    }

    if (t.mode === AudioPlaybackMode.Procedural || t.mode === AudioPlaybackMode.Silent) {
        t.proceduralClock.sec += dt;

        if (t.proceduralClock.sec >= t.trackDurationSec) {
            t.fireEnded(AudioEndReason.Completed);
        }
    }
}

export function readPlaybackSeconds(
    mode: AudioPlaybackMode,
    audioEl: HTMLAudioElement | null,
    proceduralSec: number,
    trackDurationSec: number,
): number {
    if (mode === AudioPlaybackMode.File && audioEl) {
        return Math.min(audioEl.currentTime, trackDurationSec);
    }

    return Math.min(proceduralSec, trackDurationSec);
}
