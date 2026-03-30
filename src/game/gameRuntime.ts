import * as THREE from 'three';
import type { LevelConfig } from '../gameplay/levels';
import { getLevelConfig, LevelId } from '../gameplay/levels';
import type { GameStateModel } from '../core/GameState';
import { createInitialState } from '../core/GameState';

/** Mutable per-session fields used by the frame loop and flow actions. */
export interface GameRuntime {
    state: GameStateModel;
    runLevel: LevelConfig;
    countdownRemain: number;
    victoryIssued: boolean;
    restartBusy: boolean;
    lastNs: number;
    xrTmpOrigin: THREE.Vector3;
    xrTmpQuat: THREE.Quaternion;
    xrTmpDir: THREE.Vector3;
}

export function createGameRuntime(): GameRuntime {
    return {
        state: createInitialState(),
        runLevel: getLevelConfig(LevelId.Standard),
        countdownRemain: 0,
        victoryIssued: false,
        restartBusy: false,
        lastNs: 0,
        xrTmpOrigin: new THREE.Vector3(),
        xrTmpQuat: new THREE.Quaternion(),
        xrTmpDir: new THREE.Vector3(),
    };
}
