import type * as THREE from 'three';
import type { AudioManager } from '../audio/AudioManager';
import type { BeatmapManager } from '../gameplay/BeatmapManager';
import type { EnemySpawner } from '../gameplay/EnemySpawner';
import type { WeaponSystem } from '../gameplay/WeaponSystem';
import type { BeatGuidanceVR } from '../rendering/BeatGuidanceVR';
import type { CameraController } from '../rendering/CameraController';
import type { SceneManager } from '../rendering/SceneManager';
import type { VRHUD } from '../rendering/VRHUD';
import type { UIManager } from '../ui/UIManager';

/** Engine + UI services owned for the lifetime of a `Game` instance. */
export interface GameSystems {
    sceneManager: SceneManager;
    audio: AudioManager;
    beatmap: BeatmapManager;
    spawner: EnemySpawner;
    weapon: WeaponSystem;
    ui: UIManager;
    vrHud: VRHUD;
    beatGuidanceVR: BeatGuidanceVR;
    camControl: CameraController;
    camera: THREE.PerspectiveCamera;
}
