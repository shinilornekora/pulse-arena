import * as THREE from 'three';

export type VrHudMeshes = {
    group: THREE.Group;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    texture: THREE.CanvasTexture;
    hudPlane: THREE.Mesh;
    dot: THREE.Mesh;
    innerRing: THREE.Mesh;
    timingRing: THREE.Mesh;
    timingMat: THREE.MeshBasicMaterial;
};

export function buildVrHudMeshes(camera: THREE.Camera): VrHudMeshes {
    const group = new THREE.Group();
    camera.add(group);

    const canvas = document.createElement('canvas');
    canvas.width = 1536;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('2d context');
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const hudMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        depthTest: false,
    });
    const hudPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), hudMat);
    hudPlane.renderOrder = 998;
    hudPlane.position.set(0, -0.42, -1.28);
    group.add(hudPlane);

    const dot = new THREE.Mesh(
        new THREE.CircleGeometry(0.0018, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, depthTest: false }),
    );
    dot.renderOrder = 1000;
    dot.position.set(0, 0, -0.48);
    group.add(dot);

    const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.006, 0.0085, 32),
        new THREE.MeshBasicMaterial({
            color: 0x00fff0,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
            depthTest: false,
        }),
    );
    innerRing.renderOrder = 1000;
    innerRing.position.set(0, 0, -0.475);
    group.add(innerRing);

    const colDim = new THREE.Color(0x114444);
    const timingMat = new THREE.MeshBasicMaterial({
        color: colDim.clone(),
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        depthTest: false,
    });
    const timingRing = new THREE.Mesh(new THREE.RingGeometry(0.028, 0.034, 48), timingMat);
    timingRing.renderOrder = 999;
    timingRing.position.set(0, 0, -0.465);
    group.add(timingRing);

    group.visible = false;

    return {
        group,
        canvas,
        ctx,
        texture,
        hudPlane,
        dot,
        innerRing,
        timingRing,
        timingMat,
    };
}
