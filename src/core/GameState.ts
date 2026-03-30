import { STARTING_HP } from './constants';

export const enum GamePhase {
    Menu = 'menu',
    Countdown = 'countdown',
    Playing = 'playing',
    Paused = 'paused',
    Victory = 'victory',
    Defeat = 'defeat',
}

/** End-of-run result shown in DOM / VR HUD (subset of flow phases). */
export const enum MatchEnd {
    Victory = 'victory',
    Defeat = 'defeat',
}

export interface RunStats {
    score: number;
    combo: number;
    maxCombo: number;
    kills: number;
    misses: number;
}

export interface GameStateModel {
    phase: GamePhase;
    hp: number;
    stats: RunStats;
}

export function createInitialState(): GameStateModel {
    return {
        phase: GamePhase.Menu,
        hp: STARTING_HP,
        stats: {
            score: 0,
            combo: 0,
            maxCombo: 0,
            kills: 0,
            misses: 0,
        },
    };
}
