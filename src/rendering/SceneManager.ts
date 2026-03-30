import * as THREE from 'three';
import { ARENA_SIZE } from '../core/constants';

export class SceneManager {
    readonly scene: THREE.Scene;
    readonly renderer: THREE.WebGLRenderer;
    private camera: THREE.PerspectiveCamera;
    private muzzleLight: THREE.PointLight;
    private muzzleUntil = 0;
    private resizeObserver: ResizeObserver | null = null;

    constructor(container: HTMLElement, camera: THREE.PerspectiveCamera) {
        this.camera = camera;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x05040a);
        this.scene.fog = new THREE.FogExp2(0x05040a, 0.012);

        const amb = new THREE.AmbientLight(0x1a1030, 0.35);
        this.scene.add(amb);

        const key1 = new THREE.PointLight(0xff3366, 22, ARENA_SIZE, 2);
        key1.position.set(18, 10, 12);
        this.scene.add(key1);

        const key2 = new THREE.PointLight(0x8844ff, 18, ARENA_SIZE, 2);
        key2.position.set(-16, 8, -14);
        this.scene.add(key2);

        const rim = new THREE.PointLight(0x00ffee, 12, ARENA_SIZE * 0.8, 2);
        rim.position.set(0, 22, 0);
        this.scene.add(rim);

        const grid = new THREE.GridHelper(ARENA_SIZE, 40, 0x331a44, 0x120816);
        grid.traverse((obj: THREE.Object3D) => {
            const m = (obj as THREE.LineSegments).material;

            if (m && !Array.isArray(m) && 'opacity' in m) {
                const lm = m as THREE.LineBasicMaterial;
                lm.transparent = true;
                lm.opacity = 0.2;
            }
        });
        this.scene.add(grid);

        const floorGeo = new THREE.PlaneGeometry(ARENA_SIZE, ARENA_SIZE);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x08050c,
            metalness: 0.15,
            roughness: 0.92,
            emissive: 0x120018,
            emissiveIntensity: 0.2,
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.01;
        this.scene.add(floor);

        this.muzzleLight = new THREE.PointLight(0xffffff, 0, 25, 1.5);
        this.muzzleLight.position.set(0, 0, 0);
        this.camera.add(this.muzzleLight);
        this.scene.add(this.camera);

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance',
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(container.clientWidth, container.clientHeight, false);
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.xr.enabled = true;
        this.renderer.xr.setReferenceSpaceType('local-floor');
        container.appendChild(this.renderer.domElement);

        this.resizeObserver = new ResizeObserver(() => this.fitToContainer(container));
        this.resizeObserver.observe(container);
        window.addEventListener('resize', () => this.fitToContainer(container));
    }

    private fitToContainer(container: HTMLElement): void {
        const w = container.clientWidth;
        const h = container.clientHeight;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / Math.max(1, h);
        this.camera.updateProjectionMatrix();
    }

    pulseMuzzle(): void {
        this.muzzleLight.intensity = 32;
        this.muzzleUntil = performance.now() + 55;
    }

    tickMuzzle(): void {
        if (performance.now() > this.muzzleUntil && this.muzzleLight.intensity > 0) {
            this.muzzleLight.intensity *= 0.72;

            if (this.muzzleLight.intensity < 0.5) {
                this.muzzleLight.intensity = 0;
            }
        }
    }

    render(): void {
        this.tickMuzzle();
        this.renderer.render(this.scene, this.camera);
    }

    dispose(): void {
        this.resizeObserver?.disconnect();
        this.renderer.dispose();

        if (this.renderer.domElement.parentNode) {
            this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
    }
}
