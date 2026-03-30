import type * as THREE from 'three';
import { MOUSE_SENSITIVITY } from '../core/constants';

export class CameraController {
    readonly camera: THREE.PerspectiveCamera;
    private domElement: HTMLElement;
    private yaw = 0;
    private pitch = 0;
    private sensitivity: number;
    private boundMove: (e: MouseEvent) => void;
    private pointerLocked = false;
    /** When true, headset drives rotation (WebXR); mouse-look is skipped. */
    private suppressMouseLook: () => boolean;

    constructor(
        camera: THREE.PerspectiveCamera,
        domElement: HTMLElement,
        sensitivity = MOUSE_SENSITIVITY,
        suppressMouseLook: () => boolean = () => false,
    ) {
        this.camera = camera;
        this.domElement = domElement;
        this.sensitivity = sensitivity;
        this.suppressMouseLook = suppressMouseLook;
        this.boundMove = this.onMouseMove.bind(this);
    }

    get isPointerLocked(): boolean {
        return this.pointerLocked;
    }

    attach(): void {
        document.addEventListener('mousemove', this.boundMove);
        document.addEventListener('pointerlockchange', this.onLockChange);
    }

    detach(): void {
        document.removeEventListener('mousemove', this.boundMove);
        document.removeEventListener('pointerlockchange', this.onLockChange);
    }

    requestPointerLock(): void {
        this.domElement.requestPointerLock?.();
    }

    exitPointerLock(): void {
        document.exitPointerLock?.();
    }

    private onLockChange = (): void => {
        this.pointerLocked = document.pointerLockElement === this.domElement;
    };

    private onMouseMove(e: MouseEvent): void {
        if (this.suppressMouseLook()) {
            return;
        }

        if (!this.pointerLocked) {
            return;
        }

        this.yaw -= e.movementX * this.sensitivity;
        this.pitch -= e.movementY * this.sensitivity;
        const limit = Math.PI / 2 - 0.08;
        this.pitch = Math.max(-limit, Math.min(limit, this.pitch));
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;
    }

    resetOrientation(): void {
        this.yaw = 0;
        this.pitch = 0;
        this.camera.rotation.set(0, 0, 0);
    }
}
