import * as THREE from 'three';

export type GuidanceSpriteSlot = {
    sprite: THREE.Sprite;
    tex: THREE.CanvasTexture;
    ctx: CanvasRenderingContext2D;
};

export function createBeatGuidancePool(camera: THREE.Camera, max: number): { group: THREE.Group; pool: GuidanceSpriteSlot[] } {
    const group = new THREE.Group();
    camera.add(group);
    const pool: GuidanceSpriteSlot[] = [];

    for (let i = 0; i < max; i += 1) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');

        if (!ctx) {
            throw new Error('Canvas 2D unavailable');
        }

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.SpriteMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
            depthTest: false,
        });
        mat.toneMapped = false;
        const sprite = new THREE.Sprite(mat);
        sprite.renderOrder = 998;
        sprite.scale.set(0.055, 0.055, 1);
        group.add(sprite);
        pool.push({ sprite, tex, ctx });
    }

    group.visible = false;

    return { group, pool };
}
