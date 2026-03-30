import * as THREE from 'three';
import { EnemyBeatmapType, type BeatmapEntry } from '../gameplay/Beatmap';
import { createBeatGuidancePool, type GuidanceSpriteSlot } from './BeatGuidanceVR.pool';

const MAX = 6;

/** Sprite markers around view for upcoming spawns (immersive VR). */
export class BeatGuidanceVR {
    readonly group: THREE.Group;
    private pool: GuidanceSpriteSlot[];

    constructor(camera: THREE.Camera) {
        const { group, pool } = createBeatGuidancePool(camera, MAX);
        this.group = group;
        this.pool = pool;
    }

    setVisible(visible: boolean): void {
        this.group.visible = visible;
    }

    update(camera: THREE.PerspectiveCamera, upcoming: BeatmapEntry[], playbackSec: number, timingHintWindowSec = 0.45): void {
        if (!upcoming.length) {
            this.group.visible = false;
            this.pool.forEach((p) => {
                p.sprite.visible = false;
            });
            return;
        }

        this.group.visible = true;
        const fwd = new THREE.Vector3();
        camera.getWorldDirection(fwd);
        const fxz = new THREE.Vector3(fwd.x, 0, fwd.z);

        if (fxz.lengthSq() < 1e-8) {
            fxz.set(0, 0, -1);
        } else {
            fxz.normalize();
        }

        const R = 0.38;
        const n = Math.min(upcoming.length, MAX);

        for (let i = 0; i < MAX; i += 1) {
            const slot = this.pool[i];

            if (!slot) {
                continue;
            }

            if (i >= n) {
                slot.sprite.visible = false;
                continue;
            }

            const e = upcoming[i]!;
            const rad = THREE.MathUtils.degToRad(e.angle);
            const txz = new THREE.Vector3(Math.cos(rad), 0, Math.sin(rad)).normalize();
            const crossY = fxz.x * txz.z - fxz.z * txz.x;
            const dot = fxz.x * txz.x + fxz.z * txz.z;
            const delta = Math.atan2(crossY, dot);

            const lx = Math.sin(delta) * R;
            const lz = -Math.cos(delta) * R;
            const ly = e.height * 0.12;
            slot.sprite.position.set(lx, ly, lz);
            slot.sprite.visible = true;

            let vHint = '';

            if (e.height > 0.12) {
                vHint = '▲';
            } else if (e.height < -0.12) {
                vHint = '▼';
            }

            const { ctx } = slot;
            const w = 128;
            ctx.clearRect(0, 0, w, w);
            const col = e.type === EnemyBeatmapType.Heavy ? '#ff4d8d' : '#00fff0';
            const until = e.time - playbackSec;
            const win = Math.max(0.2, timingHintWindowSec);
            const pulse = i === 0 && until > -0.1 && until < win ? 1 - Math.min(1, Math.max(0, until / win)) : 0;

            if (pulse > 0.5) {
                ctx.fillStyle = `rgba(0,255,240,${pulse * 0.35})`;
                ctx.fillRect(0, 0, w, w);
            }

            ctx.strokeStyle = col;
            ctx.lineWidth = 6 + pulse * 6;
            ctx.strokeRect(10, 10, w - 20, w - 20);
            ctx.fillStyle = col;
            ctx.font = 'bold 52px system-ui,sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const numLift = vHint || (i === 0 && until > -0.2) ? 10 : 0;
            ctx.fillText(String(i + 1), w / 2, w / 2 - numLift);

            if (i === 0 && until > -0.2) {
                ctx.font = 'bold 20px system-ui,sans-serif';
                const tlab = until <= 0.35 && until > -0.2 ? 'NOW' : `${Math.max(0, until).toFixed(1)}s`;
                ctx.fillText(tlab, w / 2, w / 2 + 28);
            }

            if (vHint) {
                ctx.font = '22px system-ui,sans-serif';
                ctx.fillText(vHint, w / 2, w / 2 + (i === 0 && until > -0.2 ? 50 : 34));
            }

            slot.tex.needsUpdate = true;

            const mat = slot.sprite.material as THREE.SpriteMaterial;
            mat.color.set(e.type === EnemyBeatmapType.Heavy ? 0xff66aa : 0xffffff);
            const fade = Math.max(0.55, 1 - i * 0.12);
            mat.opacity = fade;
        }
    }
}
