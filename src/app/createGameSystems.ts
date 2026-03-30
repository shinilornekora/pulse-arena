import type * as THREE from 'three';
import { AudioManager } from '@/audio/AudioManager';
import { BeatmapManager } from '@/gameplay/BeatmapManager';
import { EnemySpawner } from '@/gameplay/EnemySpawner';
import { WeaponSystem } from '@/gameplay/WeaponSystem';
import { EnemyFactory } from '@/entities/EnemyFactory';
import { BeatGuidanceVR } from '@/rendering/BeatGuidanceVR';
import { CameraController } from '@/rendering/CameraController';
import { SceneManager } from '@/rendering/SceneManager';
import { VRHUD } from '@/rendering/VRHUD';
import { UIManager } from '@/ui/UIManager';
import type { GameSystems } from '@/game/gameSystems';

export function createGameSystems(viewport: HTMLElement, uiMount: HTMLElement, camera: THREE.PerspectiveCamera): GameSystems {
    const sceneManager = new SceneManager(viewport, camera);
    const camControl = new CameraController(camera, sceneManager.renderer.domElement, undefined, () => sceneManager.renderer.xr.isPresenting);
    const audio = new AudioManager();
    const beatmap = new BeatmapManager([]);
    const factory = new EnemyFactory();
    const spawner = new EnemySpawner(sceneManager.scene, factory);
    const weapon = new WeaponSystem(camera);
    const ui = new UIManager(uiMount);
    const vrHud = new VRHUD(camera);
    const beatGuidanceVR = new BeatGuidanceVR(camera);

    return {
        sceneManager,
        audio,
        beatmap,
        spawner,
        weapon,
        ui,
        vrHud,
        beatGuidanceVR,
        camControl,
        camera,
    };
}
