import type * as THREE from 'three';
import type { BeatmapEntry } from './Beatmap';
import type { Enemy } from '../entities/Enemy';
import type { EnemyFactory } from '../entities/EnemyFactory';

export class EnemySpawner {
    private scene: THREE.Scene;
    private factory: EnemyFactory;
    readonly active: Enemy[] = [];

    constructor(scene: THREE.Scene, factory: EnemyFactory) {
        this.scene = scene;
        this.factory = factory;
    }

    spawnFromBeat(entry: BeatmapEntry): Enemy {
        const speedScale = entry.speedScale ?? 1;
        const enemy = this.factory.create(entry.type, entry.angle, entry.height, speedScale);
        this.scene.add(enemy.mesh);
        this.active.push(enemy);
        return enemy;
    }

    removeEnemy(enemy: Enemy): void {
        const i = this.active.indexOf(enemy);

        if (i >= 0) {
            this.active.splice(i, 1);
        }

        enemy.dispose(this.scene);
    }

    clearAll(): void {
        for (const e of [...this.active]) {
            e.dispose(this.scene);
        }
        this.active.length = 0;
    }
}
