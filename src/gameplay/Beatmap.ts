export const enum EnemyBeatmapType {
    Basic = 'basic',
    Heavy = 'heavy',
}

export interface BeatmapEntry {
    /** Seconds from track start */
    time: number;
    type: EnemyBeatmapType;
    /** Degrees around player (0 = +X axis, CCW when viewed from above) */
    angle: number;
    /** Vertical offset at spawn */
    height: number;
    /** Optional per-spawn speed scale */
    speedScale?: number;
}
