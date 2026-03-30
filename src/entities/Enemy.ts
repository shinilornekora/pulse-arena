import type * as THREE from 'three';
import type { EnemyBeatmapType } from '../gameplay/Beatmap';

export interface EnemyOptions {
    type: EnemyBeatmapType;
    mesh: THREE.Mesh;
    direction: THREE.Vector3;
    speed: number;
    maxHp: number;
    playerDamage: number;
    hitRadius: number;
}

export class Enemy {
    readonly type: EnemyBeatmapType;
    readonly mesh: THREE.Mesh;
    readonly direction: THREE.Vector3;
    readonly speed: number;
    readonly maxHp: number;
    readonly playerDamage: number;
    readonly hitRadius: number;
    hp: number;
    dead = false;
    private hitFlashT = 0;
    private baseEmissive: number;
    private baseEmissiveIntensity: number;

    constructor(opts: EnemyOptions) {
        this.type = opts.type;
        this.mesh = opts.mesh;
        this.direction = opts.direction;
        this.speed = opts.speed;
        this.maxHp = opts.maxHp;
        this.playerDamage = opts.playerDamage;
        this.hitRadius = opts.hitRadius;
        this.hp = opts.maxHp;
        const mat = opts.mesh.material as THREE.MeshStandardMaterial;
        this.baseEmissive = mat.emissive.getHex();
        this.baseEmissiveIntensity = mat.emissiveIntensity;
    }

    update(dt: number): void {
        if (this.dead) {
            return;
        }

        if (this.hitFlashT > 0) {
            this.hitFlashT -= dt;
            const mat = this.mesh.material as THREE.MeshStandardMaterial;

            if (this.hitFlashT <= 0) {
                mat.emissive.setHex(this.baseEmissive);
                mat.emissiveIntensity = this.baseEmissiveIntensity;
            }
        }

        this.mesh.position.addScaledVector(this.direction, this.speed * dt);
        this.mesh.lookAt(0, 0, 0);
    }

    distanceToPlayer(): number {
        return this.mesh.position.length();
    }

    applyHit(): void {
        if (this.dead) {
            return;
        }

        this.hp -= 1;
        const mat = this.mesh.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 2.4;
        this.hitFlashT = 0.09;
    }

    markDestroyedVisual(): void {
        const mat = this.mesh.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 3.5;
    }

    dispose(scene: THREE.Scene): void {
        scene.remove(this.mesh);

        if (Array.isArray(this.mesh.material)) {
            this.mesh.material.forEach((m: THREE.Material) => m.dispose());
        } else {
            this.mesh.material.dispose();
        }
    }
}
