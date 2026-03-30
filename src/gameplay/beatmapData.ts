import { EnemyBeatmapType, type BeatmapEntry } from './Beatmap';
import { loadBeatmapFromStorage } from './beatmapStorage';

/**
 * Hand-authored beatmap for TRACK_DURATION_SEC (~42s).
 * Edit this file to change rhythm patterns, or use `./editor.html` + Save (stored in localStorage).
 */
export const DEFAULT_BEATMAP: BeatmapEntry[] = [
    { time: 0.4, type: EnemyBeatmapType.Basic, angle: 0, height: 0 },
    { time: 0.9, type: EnemyBeatmapType.Basic, angle: 120, height: 0.15 },
    { time: 1.4, type: EnemyBeatmapType.Basic, angle: 240, height: -0.1 },
    { time: 1.9, type: EnemyBeatmapType.Heavy, angle: 60, height: 0 },
    { time: 2.4, type: EnemyBeatmapType.Basic, angle: 200, height: 0.2 },
    { time: 2.9, type: EnemyBeatmapType.Basic, angle: 320, height: 0 },
    { time: 3.4, type: EnemyBeatmapType.Basic, angle: 180, height: -0.15 },
    { time: 3.9, type: EnemyBeatmapType.Heavy, angle: 270, height: 0.1 },
    { time: 4.4, type: EnemyBeatmapType.Basic, angle: 30, height: 0 },
    { time: 4.9, type: EnemyBeatmapType.Basic, angle: 150, height: 0 },
    { time: 5.4, type: EnemyBeatmapType.Basic, angle: 300, height: 0.25 },
    { time: 5.9, type: EnemyBeatmapType.Basic, angle: 210, height: -0.2 },
    { time: 6.5, type: EnemyBeatmapType.Heavy, angle: 90, height: 0 },
    { time: 7.0, type: EnemyBeatmapType.Basic, angle: 330, height: 0.1 },
    { time: 7.5, type: EnemyBeatmapType.Basic, angle: 45, height: 0 },
    { time: 8.0, type: EnemyBeatmapType.Basic, angle: 135, height: 0 },
    { time: 8.5, type: EnemyBeatmapType.Heavy, angle: 225, height: -0.1 },
    { time: 9.0, type: EnemyBeatmapType.Basic, angle: 315, height: 0.15 },
    { time: 9.6, type: EnemyBeatmapType.Basic, angle: 0, height: 0 },
    { time: 10.1, type: EnemyBeatmapType.Basic, angle: 72, height: 0 },
    { time: 10.6, type: EnemyBeatmapType.Basic, angle: 144, height: 0.2 },
    { time: 11.1, type: EnemyBeatmapType.Basic, angle: 216, height: 0 },
    { time: 11.6, type: EnemyBeatmapType.Heavy, angle: 288, height: -0.15 },
    { time: 12.2, type: EnemyBeatmapType.Basic, angle: 18, height: 0 },
    { time: 12.7, type: EnemyBeatmapType.Basic, angle: 190, height: 0.1 },
    { time: 13.2, type: EnemyBeatmapType.Basic, angle: 300, height: 0 },
    { time: 13.8, type: EnemyBeatmapType.Basic, angle: 100, height: -0.2 },
    { time: 14.3, type: EnemyBeatmapType.Heavy, angle: 250, height: 0 },
    { time: 14.8, type: EnemyBeatmapType.Basic, angle: 10, height: 0.2 },
    { time: 15.4, type: EnemyBeatmapType.Basic, angle: 170, height: 0 },
    { time: 15.9, type: EnemyBeatmapType.Basic, angle: 350, height: 0 },
    { time: 16.4, type: EnemyBeatmapType.Basic, angle: 80, height: 0.15 },
    { time: 16.9, type: EnemyBeatmapType.Heavy, angle: 200, height: -0.1 },
    { time: 17.5, type: EnemyBeatmapType.Basic, angle: 290, height: 0 },
    { time: 18.0, type: EnemyBeatmapType.Basic, angle: 40, height: 0.25 },
    { time: 18.6, type: EnemyBeatmapType.Basic, angle: 130, height: 0 },
    { time: 19.1, type: EnemyBeatmapType.Basic, angle: 260, height: -0.15 },
    { time: 19.6, type: EnemyBeatmapType.Heavy, angle: 340, height: 0.1 },
    { time: 20.2, type: EnemyBeatmapType.Basic, angle: 55, height: 0 },
    { time: 20.7, type: EnemyBeatmapType.Basic, angle: 155, height: 0 },
    { time: 21.2, type: EnemyBeatmapType.Basic, angle: 235, height: 0.2 },
    { time: 21.8, type: EnemyBeatmapType.Basic, angle: 305, height: 0 },
    { time: 22.3, type: EnemyBeatmapType.Heavy, angle: 20, height: -0.2 },
    { time: 22.8, type: EnemyBeatmapType.Basic, angle: 110, height: 0 },
    { time: 23.4, type: EnemyBeatmapType.Basic, angle: 200, height: 0.1 },
    { time: 23.9, type: EnemyBeatmapType.Basic, angle: 275, height: 0 },
    { time: 24.5, type: EnemyBeatmapType.Basic, angle: 5, height: 0 },
    { time: 25.0, type: EnemyBeatmapType.Heavy, angle: 95, height: 0.15 },
    { time: 25.5, type: EnemyBeatmapType.Basic, angle: 185, height: -0.1 },
    { time: 26.0, type: EnemyBeatmapType.Basic, angle: 320, height: 0 },
    { time: 26.6, type: EnemyBeatmapType.Basic, angle: 28, height: 0.3 },
    { time: 27.1, type: EnemyBeatmapType.Basic, angle: 160, height: 0 },
    { time: 27.6, type: EnemyBeatmapType.Heavy, angle: 265, height: -0.15 },
    { time: 28.2, type: EnemyBeatmapType.Basic, angle: 340, height: 0 },
    { time: 28.7, type: EnemyBeatmapType.Basic, angle: 75, height: 0.1 },
    { time: 29.2, type: EnemyBeatmapType.Basic, angle: 195, height: 0 },
    { time: 29.8, type: EnemyBeatmapType.Basic, angle: 310, height: -0.25 },
    { time: 30.3, type: EnemyBeatmapType.Heavy, angle: 125, height: 0 },
    { time: 30.8, type: EnemyBeatmapType.Basic, angle: 240, height: 0.2 },
    { time: 31.4, type: EnemyBeatmapType.Basic, angle: 12, height: 0 },
    { time: 31.9, type: EnemyBeatmapType.Basic, angle: 292, height: 0 },
    { time: 32.4, type: EnemyBeatmapType.Basic, angle: 50, height: 0.15 },
    { time: 33.0, type: EnemyBeatmapType.Heavy, angle: 215, height: -0.1 },
    { time: 33.5, type: EnemyBeatmapType.Basic, angle: 335, height: 0 },
    { time: 34.0, type: EnemyBeatmapType.Basic, angle: 140, height: 0 },
    { time: 34.6, type: EnemyBeatmapType.Basic, angle: 22, height: 0.2 },
    { time: 35.1, type: EnemyBeatmapType.Basic, angle: 298, height: 0 },
    { time: 35.6, type: EnemyBeatmapType.Heavy, angle: 175, height: 0.1 },
    { time: 36.2, type: EnemyBeatmapType.Basic, angle: 88, height: -0.2 },
    { time: 36.7, type: EnemyBeatmapType.Basic, angle: 208, height: 0 },
    { time: 37.2, type: EnemyBeatmapType.Basic, angle: 328, height: 0 },
    { time: 37.8, type: EnemyBeatmapType.Basic, angle: 38, height: 0.25 },
    { time: 38.3, type: EnemyBeatmapType.Heavy, angle: 152, height: 0 },
    { time: 38.8, type: EnemyBeatmapType.Basic, angle: 268, height: -0.15 },
    { time: 39.4, type: EnemyBeatmapType.Basic, angle: 332, height: 0.1 },
    { time: 39.9, type: EnemyBeatmapType.Basic, angle: 62, height: 0 },
    { time: 40.5, type: EnemyBeatmapType.Basic, angle: 182, height: 0 },
    { time: 41.0, type: EnemyBeatmapType.Heavy, angle: 302, height: 0.15 },
    { time: 41.6, type: EnemyBeatmapType.Basic, angle: 112, height: -0.1 },
];

/** In-game beatmap: localStorage (from editor) if present, else `DEFAULT_BEATMAP`. */
export function getBeatmapForRun(): BeatmapEntry[] {
    const stored = loadBeatmapFromStorage();

    if (stored && stored.length > 0) {
        return [...stored].sort((a, b) => a.time - b.time);
    }

    return DEFAULT_BEATMAP;
}
