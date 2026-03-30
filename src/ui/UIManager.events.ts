import { LEVEL_STORAGE_KEY } from './UIManager.storage';

export type UIManagerHandlers = {
    onStart?: () => void;
    onRestart?: () => void;
    onRestartInVR?: () => void;
    onResume?: () => void;
    onEnterVRFromPause?: () => void;
    onRequestVRFromMenu?: () => void;
};

export function bindLevelPersistence(levelInputs: HTMLInputElement[]): void {
    for (const inp of levelInputs) {
        inp.addEventListener('change', () => {
            if (inp.checked) {
                sessionStorage.setItem(LEVEL_STORAGE_KEY, inp.value);
            }
        });
    }
}

export function bindUIManagerUiEvents(root: HTMLElement, vrImmersiveBtn: HTMLButtonElement, h: UIManagerHandlers): void {
    root.querySelector('#btn-start')!.addEventListener('click', () => h.onStart?.());
    root.querySelector('#btn-restart')!.addEventListener('click', () => h.onRestart?.());
    root.querySelector('#btn-restart-vr')!.addEventListener('click', () => h.onRestartInVR?.());
    root.querySelector('#btn-resume')!.addEventListener('click', () => h.onResume?.());
    root.querySelector('#btn-enter-vr')!.addEventListener('click', () => h.onEnterVRFromPause?.());

    vrImmersiveBtn.addEventListener('click', () => h.onRequestVRFromMenu?.());
}
