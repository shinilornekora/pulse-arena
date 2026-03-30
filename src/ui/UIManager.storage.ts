import { LevelId } from '../gameplay/levels';

export const LEVEL_STORAGE_KEY = 'neon-pulse-level-v1';

export function readSavedLevel(): LevelId {
    try {
        const v = sessionStorage.getItem(LEVEL_STORAGE_KEY);

        if (v === LevelId.Tutorial || v === LevelId.Standard || v === LevelId.Custom) {
            return v as LevelId;
        }
    } catch {
        /* ignore */
    }

    return LevelId.Standard;
}
