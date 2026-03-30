import * as THREE from 'three';
import type { Enemy } from '../entities/Enemy';

const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();

export class WeaponSystem {
    private raycaster = new THREE.Raycaster();
    private camera: THREE.PerspectiveCamera;
    private maxDistance = 120;

    constructor(camera: THREE.PerspectiveCamera) {
        this.camera = camera;
    }

    /** Ray in world space (`direction` should be normalized). */
    shootAlongWorldRay(origin: THREE.Vector3, direction: THREE.Vector3, enemies: readonly Enemy[]): Enemy | null {
        _rayDir.copy(direction).normalize();
        _rayOrigin.copy(origin);
        this.raycaster.set(_rayOrigin, _rayDir);
        this.raycaster.far = this.maxDistance;
        const meshes = enemies.filter((e) => !e.dead).map((e) => e.mesh);

        if (meshes.length === 0) {
            return null;
        }

        const hits = this.raycaster.intersectObjects(meshes, false);

        if (hits.length === 0) {
            return null;
        }

        const obj = hits[0]!.object as THREE.Mesh;
        return (obj.userData.enemy as Enemy | undefined) ?? null;
    }

    /**
     * Ray from camera center into world. Returns closest enemy hit or null.
     */
    shoot(enemies: readonly Enemy[]): Enemy | null {
        this.camera.getWorldPosition(_rayOrigin);
        this.camera.getWorldDirection(_rayDir);
        this.raycaster.set(_rayOrigin, _rayDir);
        this.raycaster.far = this.maxDistance;
        const meshes = enemies.filter((e) => !e.dead).map((e) => e.mesh);

        if (meshes.length === 0) {
            return null;
        }

        const hits = this.raycaster.intersectObjects(meshes, false);

        if (hits.length === 0) {
            return null;
        }

        const first = hits[0]!;
        const obj = first.object as THREE.Mesh;
        const enemy = obj.userData.enemy as Enemy | undefined;
        return enemy ?? null;
    }
}
