import type * as THREE from 'three';
import type { SceneManager } from '../rendering/SceneManager';

export function attachXrSessionListeners(sceneManager: SceneManager, onSessionStart: () => void, onSessionEnd: () => void): void {
    sceneManager.renderer.xr.addEventListener('sessionstart', () => {
        onSessionStart();
    });
    sceneManager.renderer.xr.addEventListener('sessionend', () => {
        onSessionEnd();
    });
}

export function attachXrControllers(sceneManager: SceneManager, onSelect: (controller: THREE.Group) => void, onGripPause: () => void): void {
    const c0 = sceneManager.renderer.xr.getController(0);
    const c1 = sceneManager.renderer.xr.getController(1);
    sceneManager.scene.add(c0, c1);
    c0.addEventListener('selectstart', () => onSelect(c0));
    c1.addEventListener('selectstart', () => onSelect(c1));

    const grip0 = sceneManager.renderer.xr.getControllerGrip(0);
    sceneManager.scene.add(grip0);
    grip0.addEventListener('squeezestart', onGripPause);
}
