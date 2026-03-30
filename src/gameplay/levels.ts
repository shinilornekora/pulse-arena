import { EnemyBeatmapType, type BeatmapEntry } from './Beatmap';
import { DEFAULT_BEATMAP } from './beatmapData';
import { loadBeatmapFromStorage } from './beatmapStorage';

/** ~48s: wide spacing, mostly basics — learn bearing + “fire when ring peaks”. */
export const EDUCATIONAL_BEATMAP: BeatmapEntry[] = [
    { time: 5.0, type: EnemyBeatmapType.Basic, angle: 0, height: 0 },
    { time: 7.2, type: EnemyBeatmapType.Basic, angle: 90, height: 0 },
    { time: 9.4, type: EnemyBeatmapType.Basic, angle: 180, height: 0 },
    { time: 11.6, type: EnemyBeatmapType.Basic, angle: 270, height: 0 },
    { time: 14.0, type: EnemyBeatmapType.Basic, angle: 45, height: 0.15 },
    { time: 16.2, type: EnemyBeatmapType.Basic, angle: 225, height: -0.1 },
    { time: 18.5, type: EnemyBeatmapType.Basic, angle: 135, height: 0 },
    { time: 20.8, type: EnemyBeatmapType.Heavy, angle: 315, height: 0 },
    { time: 23.2, type: EnemyBeatmapType.Basic, angle: 0, height: 0 },
    { time: 25.0, type: EnemyBeatmapType.Basic, angle: 120, height: 0.2 },
    { time: 26.8, type: EnemyBeatmapType.Basic, angle: 240, height: 0 },
    { time: 28.6, type: EnemyBeatmapType.Basic, angle: 60, height: 0 },
    { time: 30.5, type: EnemyBeatmapType.Heavy, angle: 300, height: -0.15 },
    { time: 32.4, type: EnemyBeatmapType.Basic, angle: 180, height: 0.1 },
    { time: 34.2, type: EnemyBeatmapType.Basic, angle: 30, height: 0 },
    { time: 36.0, type: EnemyBeatmapType.Basic, angle: 200, height: 0 },
    { time: 37.8, type: EnemyBeatmapType.Basic, angle: 340, height: 0.12 },
    { time: 39.6, type: EnemyBeatmapType.Heavy, angle: 160, height: 0 },
    { time: 41.5, type: EnemyBeatmapType.Basic, angle: 280, height: -0.1 },
    { time: 43.5, type: EnemyBeatmapType.Basic, angle: 100, height: 0 },
    { time: 45.5, type: EnemyBeatmapType.Basic, angle: 250, height: 0.15 },
];

export const enum LevelId {
    Tutorial = 'tutorial',
    Standard = 'standard',
    Custom = 'custom',
}

export interface LevelConfig {
    id: LevelId;
    label: string;
    blurb: string;
    trackDurationSec: number;
    /** Larger = timing ring / hints ramp earlier (easier to anticipate). */
    timingHintWindowSec: number;
    beatmap: BeatmapEntry[];
}

const STANDARD_DURATION = 42;

function sorted(entries: BeatmapEntry[]): BeatmapEntry[] {
    return [...entries].sort((a, b) => a.time - b.time);
}

export function getLevelConfig(levelId: LevelId): LevelConfig {
    if (levelId === LevelId.Tutorial) {
        return {
            id: LevelId.Tutorial,
            label: 'Tutorial',
            blurb: 'Slow spawns, wide timing hints. Marker 1 shows seconds until orb; shoot when the ring is brightest.',
            trackDurationSec: 48,
            timingHintWindowSec: 0.85,
            beatmap: sorted(EDUCATIONAL_BEATMAP),
        };
    }

    if (levelId === LevelId.Custom) {
        const stored = loadBeatmapFromStorage();
        const beats = stored && stored.length > 0 ? sorted(stored) : sorted(DEFAULT_BEATMAP);
        return {
            id: LevelId.Custom,
            label: 'Custom (editor)',
            blurb: 'Beatmap from the editor (local save). If empty, the default chart is used.',
            trackDurationSec: STANDARD_DURATION,
            timingHintWindowSec: 0.55,
            beatmap: beats,
        };
    }

    return {
        id: LevelId.Standard,
        label: 'Arena',
        blurb: 'Full-speed chart. Use marker 1 and the pulsing ring to time shots.',
        trackDurationSec: STANDARD_DURATION,
        timingHintWindowSec: 0.45,
        beatmap: sorted(DEFAULT_BEATMAP),
    };
}
