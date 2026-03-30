import { STARTING_HP } from './constants';

export type GamePhase = 'menu' | 'playing' | 'paused' | 'victory' | 'defeat';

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
    phase: 'menu',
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
