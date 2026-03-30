import { BASIC_SCORE, HEAVY_SCORE } from '../core/constants';
import type { GameStateModel } from '../core/GameState';
import { EnemyBeatmapType } from './Beatmap';

export function scoreForKill(type: EnemyBeatmapType): number {
    return type === EnemyBeatmapType.Heavy ? HEAVY_SCORE : BASIC_SCORE;
}

export function registerKill(state: GameStateModel, type: EnemyBeatmapType): void {
    const add = scoreForKill(type);
    const mult = 1 + Math.floor(state.stats.combo / 5) * 0.1;
    state.stats.score += Math.floor(add * mult);
    state.stats.combo += 1;
    state.stats.maxCombo = Math.max(state.stats.maxCombo, state.stats.combo);
    state.stats.kills += 1;
}

export function registerMiss(state: GameStateModel): void {
    state.stats.combo = 0;
    state.stats.misses += 1;
}
