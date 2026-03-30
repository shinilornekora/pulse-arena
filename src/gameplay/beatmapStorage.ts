import { EnemyBeatmapType, type BeatmapEntry } from './Beatmap';

export const BEATMAP_STORAGE_KEY = 'neon-pulse-beatmap-v1';

function isBeatmapEntry(x: unknown): x is BeatmapEntry {
    if (!x || typeof x !== 'object') {
        return false;
    }

    const o = x as Record<string, unknown>;

    if (typeof o.time !== 'number' || typeof o.angle !== 'number' || typeof o.height !== 'number') {
        return false;
    }

    if (o.type !== EnemyBeatmapType.Basic && o.type !== EnemyBeatmapType.Heavy) {
        return false;
    }

    if (o.speedScale !== undefined && typeof o.speedScale !== 'number') {
        return false;
    }

    return true;
}

export function parseBeatmapJson(raw: string): BeatmapEntry[] | null {
    try {
        const data = JSON.parse(raw) as unknown;

        if (!Array.isArray(data)) {
            return null;
        }

        const out: BeatmapEntry[] = [];
        for (const item of data) {
            if (isBeatmapEntry(item)) {
                out.push({
                    time: item.time,
                    type: item.type,
                    angle: item.angle,
                    height: item.height,
                    ...(typeof item.speedScale === 'number' ? { speedScale: item.speedScale } : {}),
                });
            }
        }
        return out.length ? out : null;
    } catch {
        return null;
    }
}

export function loadBeatmapFromStorage(): BeatmapEntry[] | null {
    try {
        const raw = localStorage.getItem(BEATMAP_STORAGE_KEY);

        if (!raw) {
            return null;
        }

        return parseBeatmapJson(raw);
    } catch {
        return null;
    }
}

export function saveBeatmapToStorage(entries: BeatmapEntry[]): void {
    localStorage.setItem(BEATMAP_STORAGE_KEY, JSON.stringify(entries));
}

export function clearBeatmapStorage(): void {
    localStorage.removeItem(BEATMAP_STORAGE_KEY);
}
