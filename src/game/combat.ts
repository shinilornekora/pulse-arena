import type * as THREE from 'three';
import { GamePhase } from '../core/GameState';
import type { Enemy } from '../entities/Enemy';
import { registerKill } from '../gameplay/ScoreSystem';
import type { GameRuntime } from './gameRuntime';
import type { GameSystems } from './gameSystems';

export function applyShot(rt: GameRuntime, sys: GameSystems, hit: Enemy | null): void {
    sys.sceneManager.pulseMuzzle();

    if (!hit) {
        return;
    }

    hit.applyHit();

    if (hit.hp <= 0) {
        hit.dead = true;
        hit.markDestroyedVisual();
        registerKill(rt.state, hit.type);
        sys.spawner.removeEnemy(hit);
    }
}

export function shootFlat(rt: GameRuntime, sys: GameSystems): void {
    if (rt.state.phase !== GamePhase.Playing) {
        return;
    }

    if (sys.sceneManager.renderer.xr.isPresenting) {
        return;
    }

    const hit = sys.weapon.shoot(sys.spawner.active);
    applyShot(rt, sys, hit);
}

export function shootFromXRController(rt: GameRuntime, sys: GameSystems, controller: THREE.Group): void {
    if (rt.state.phase !== GamePhase.Playing) {
        return;
    }

    if (!sys.sceneManager.renderer.xr.isPresenting) {
        return;
    }

    controller.getWorldPosition(rt.xrTmpOrigin);
    controller.getWorldQuaternion(rt.xrTmpQuat);
    rt.xrTmpDir.set(0, 0, -1).applyQuaternion(rt.xrTmpQuat);
    const hit = sys.weapon.shootAlongWorldRay(rt.xrTmpOrigin, rt.xrTmpDir, sys.spawner.active);
    applyShot(rt, sys, hit);
}
