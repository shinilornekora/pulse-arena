import * as THREE from 'three';
import { BASIC_PLAYER_DAMAGE, BASIC_SPEED, HEAVY_PLAYER_DAMAGE, HEAVY_SPEED, PLAYER_HIT_RADIUS, SPAWN_RADIUS } from '../core/constants';
import { EnemyBeatmapType } from '../gameplay/Beatmap';
import { Enemy } from './Enemy';
import { angleToSpawnDirection, directionToCenter } from '../utils/math';

const BASIC_COLOR = 0x00fff2;
const BASIC_EMISSIVE = 0x6b21ff;
const HEAVY_COLOR = 0xff2d5c;
const HEAVY_EMISSIVE = 0xc415ff;

export class EnemyFactory {
    private basicGeo: THREE.BufferGeometry;
    private heavyGeo: THREE.BufferGeometry;

    constructor() {
        this.basicGeo = new THREE.OctahedronGeometry(0.55, 0);
        this.heavyGeo = new THREE.IcosahedronGeometry(0.85, 0);
    }

    dispose(): void {
        this.basicGeo.dispose();
        this.heavyGeo.dispose();
    }

    create(type: EnemyBeatmapType, angle: number, height: number, speedScale = 1): Enemy {
        const pos = angleToSpawnDirection(angle, height, SPAWN_RADIUS);
        const dir = directionToCenter(pos);

        if (type === EnemyBeatmapType.Basic) {
            const mat = new THREE.MeshStandardMaterial({
                color: BASIC_COLOR,
                emissive: BASIC_EMISSIVE,
                emissiveIntensity: 0.85,
                metalness: 0.2,
                roughness: 0.35,
            });
            const mesh = new THREE.Mesh(this.basicGeo, mat);
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            const speed = BASIC_SPEED * speedScale;
            mesh.position.copy(pos);
            mesh.lookAt(0, 0, 0);
            const enemy = new Enemy({
                type: EnemyBeatmapType.Basic,
                mesh,
                direction: dir.clone(),
                speed,
                maxHp: 1,
                playerDamage: BASIC_PLAYER_DAMAGE,
                hitRadius: PLAYER_HIT_RADIUS,
            });
            mesh.userData.enemy = enemy;
            return enemy;
        }

        const mat = new THREE.MeshStandardMaterial({
            color: HEAVY_COLOR,
            emissive: HEAVY_EMISSIVE,
            emissiveIntensity: 0.9,
            metalness: 0.35,
            roughness: 0.28,
        });
        const mesh = new THREE.Mesh(this.heavyGeo, mat);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        const speed = HEAVY_SPEED * speedScale;
        mesh.position.copy(pos);
        mesh.lookAt(0, 0, 0);
        const enemy = new Enemy({
            type: EnemyBeatmapType.Heavy,
            mesh,
            direction: dir.clone(),
            speed,
            maxHp: 2,
            playerDamage: HEAVY_PLAYER_DAMAGE,
            hitRadius: PLAYER_HIT_RADIUS,
        });
        mesh.userData.enemy = enemy;
        return enemy;
    }
}
