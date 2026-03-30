import './BeatGuidance.css';
import * as THREE from 'three';
import { EnemyBeatmapType, type BeatmapEntry } from '../gameplay/Beatmap';

const MAX_MARKERS = 6;
const RING_FR = 0.36; /* fraction of half the smaller viewport side */

/**
 * On-screen ring hints: numbered markers show bearing to upcoming spawns (order by time).
 */
export class BeatGuidance {
    private root: HTMLElement;
    private markers: HTMLElement[] = [];

    constructor(parent: HTMLElement) {
        this.root = document.createElement('div');
        this.root.className = 'beat-guidance';
        this.root.setAttribute('aria-hidden', 'true');
        parent.appendChild(this.root);
        for (let i = 0; i < MAX_MARKERS; i += 1) {
            const m = document.createElement('div');
            m.className = 'beat-marker';
            m.style.display = 'none';
            const badge = document.createElement('span');
            badge.className = 'beat-marker__n';
            m.appendChild(badge);
            const vhint = document.createElement('span');
            vhint.className = 'beat-marker__v';
            m.appendChild(vhint);
            const tlab = document.createElement('span');
            tlab.className = 'beat-marker__t';
            m.appendChild(tlab);
            this.markers.push(m);
            this.root.appendChild(m);
        }
    }

    update(camera: THREE.PerspectiveCamera, upcoming: BeatmapEntry[], playbackSec: number): void {
        const visible = upcoming.length > 0;
        this.root.classList.toggle('hidden', !visible);

        if (!visible) {
            this.markers.forEach((m) => {
                m.style.display = 'none';
            });
            return;
        }

        const w = window.innerWidth;
        const h = window.innerHeight;
        const half = Math.min(w, h) * 0.5;
        const r = half * RING_FR;

        const fwd = new THREE.Vector3();
        camera.getWorldDirection(fwd);
        const fxz = new THREE.Vector3(fwd.x, 0, fwd.z);

        if (fxz.lengthSq() < 1e-8) {
            fxz.set(0, 0, -1);
        } else {
            fxz.normalize();
        }

        const n = Math.min(upcoming.length, MAX_MARKERS);
        for (let i = 0; i < MAX_MARKERS; i += 1) {
            const el = this.markers[i]!;

            if (i >= n) {
                el.style.display = 'none';
                continue;
            }

            const e = upcoming[i]!;
            const rad = THREE.MathUtils.degToRad(e.angle);
            const txz = new THREE.Vector3(Math.cos(rad), 0, Math.sin(rad)).normalize();
            const crossY = fxz.x * txz.z - fxz.z * txz.x;
            const dot = fxz.x * txz.x + fxz.z * txz.z;
            const delta = Math.atan2(crossY, dot);

            const sx = Math.sin(delta) * r;
            const sy = -Math.cos(delta) * r;

            el.style.display = 'flex';
            el.style.left = `calc(50% + ${sx}px)`;
            el.style.top = `calc(50% + ${sy}px)`;

            el.classList.toggle('beat-marker--heavy', e.type === EnemyBeatmapType.Heavy);
            el.classList.toggle('beat-marker--basic', e.type === EnemyBeatmapType.Basic);

            const badge = el.querySelector('.beat-marker__n');

            if (badge) {
                badge.textContent = String(i + 1);
            }

            let vlabel = '';

            if (e.height > 0.12) {
                vlabel = '▲';
            } else if (e.height < -0.12) {
                vlabel = '▼';
            }

            const vh = el.querySelector('.beat-marker__v') as HTMLElement | null;

            if (vh) {
                vh.textContent = vlabel;
                vh.style.display = vlabel ? 'block' : 'none';
            }

            const dt = e.time - playbackSec;
            const timeEl = el.querySelector('.beat-marker__t') as HTMLElement | null;

            if (timeEl) {
                if (i === 0 && dt > -0.2) {
                    const label = dt <= 0.35 && dt > -0.2 ? 'NOW' : `${Math.max(0, dt).toFixed(1)}s`;
                    timeEl.textContent = label;
                    timeEl.style.display = 'block';
                } else {
                    timeEl.textContent = '';
                    timeEl.style.display = 'none';
                }
            }

            const orderFade = 1 - i * 0.12;
            el.style.opacity = String(Math.max(0.45, Math.min(1, orderFade)));
        }
    }
}
