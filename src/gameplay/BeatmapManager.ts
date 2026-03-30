import { BEATMAP_LOOKAHEAD_SEC } from '../core/constants';
import type { BeatmapEntry } from './Beatmap';

export class BeatmapManager {
    private entries: BeatmapEntry[];
    private nextIndex = 0;

    constructor(entries: BeatmapEntry[]) {
        this.entries = [...entries].sort((a, b) => a.time - b.time);
    }

    /** Replace notes (e.g. after editing in /editor) and rewind spawn cursor. */
    replaceSource(entries: BeatmapEntry[]): void {
        this.entries = [...entries].sort((a, b) => a.time - b.time);
        this.nextIndex = 0;
    }

    reset(): void {
        this.nextIndex = 0;
    }

    /** Returns entries that should spawn for this playback time (each once). */
    consumeDue(playbackTimeSec: number): BeatmapEntry[] {
        const due: BeatmapEntry[] = [];
        const threshold = playbackTimeSec + BEATMAP_LOOKAHEAD_SEC;
        while (this.nextIndex < this.entries.length && this.entries[this.nextIndex]!.time <= threshold) {
            due.push(this.entries[this.nextIndex]!);
            this.nextIndex += 1;
        }
        return due;
    }

    get totalCount(): number {
        return this.entries.length;
    }

    /** Next spawns in chronological order (not yet consumed), at most `max`. */
    getUpcoming(max: number): BeatmapEntry[] {
        if (max <= 0) {
            return [];
        }

        const from = this.nextIndex;
        const to = Math.min(this.entries.length, from + max);
        return this.entries.slice(from, to);
    }
}
