import { readSavedLevel } from './UIManager.storage';
import { countdownHtml, hudHtml, makePanel, menuHtml, pauseHtml, resultHtml } from './UIManager.markup';

export type UIManagerLayout = {
    panelMenu: HTMLElement;
    panelHud: HTMLElement;
    panelPause: HTMLElement;
    panelResult: HTMLElement;
    panelCountdown: HTMLElement;
    crosshair: HTMLElement;
    audioNote: HTMLElement;
    elHp: HTMLElement;
    elScore: HTMLElement;
    elCombo: HTMLElement;
    elTime: HTMLElement;
    elProgress: HTMLElement;
    elTrackTotal: HTMLElement;
    elResultTitle: HTMLElement;
    elResultScore: HTMLElement;
    elResultMaxCombo: HTMLElement;
    elResultKills: HTMLElement;
    elResultMiss: HTMLElement;
    elCountdownNum: HTMLElement;
    elCountdownHint: HTMLElement;
    vrImmersiveBtn: HTMLButtonElement;
    levelInputs: HTMLInputElement[];
};

function q(root: HTMLElement, sel: string): HTMLElement {
    return root.querySelector(sel) as HTMLElement;
}

export function buildUIManagerLayout(root: HTMLElement): UIManagerLayout {
    root.classList.add('ui-root');
    const savedLevel = readSavedLevel();

    const panelMenu = makePanel('panel panel-menu neo-surface', menuHtml(savedLevel));
    const panelHud = makePanel('panel panel-hud neo-surface--flat', hudHtml());

    const crosshair = document.createElement('div');
    crosshair.id = 'crosshair';
    crosshair.className = 'crosshair';
    crosshair.setAttribute('aria-hidden', 'true');

    const panelCountdown = makePanel('panel panel-countdown overlay neo-surface', countdownHtml());
    const panelPause = makePanel('panel panel-pause overlay', pauseHtml());
    const panelResult = makePanel('panel panel-result overlay', resultHtml());

    root.append(panelMenu, panelHud, crosshair, panelCountdown, panelPause, panelResult);

    return {
        panelMenu,
        panelHud,
        panelPause,
        panelResult,
        panelCountdown,
        crosshair,
        audioNote: q(root, '#audio-note'),
        elHp: q(root, '#hud-hp'),
        elScore: q(root, '#hud-score'),
        elCombo: q(root, '#hud-combo'),
        elTime: q(root, '#hud-time'),
        elProgress: q(root, '#hud-progress'),
        elTrackTotal: q(root, '#hud-total'),
        elResultTitle: q(root, '#result-title'),
        elResultScore: q(root, '#result-score'),
        elResultMaxCombo: q(root, '#result-maxcombo'),
        elResultKills: q(root, '#result-kills'),
        elResultMiss: q(root, '#result-miss'),
        elCountdownNum: q(root, '#countdown-num'),
        elCountdownHint: q(root, '#countdown-hint'),
        vrImmersiveBtn: q(root, '#btn-vr-immersive') as HTMLButtonElement,
        levelInputs: Array.from(root.querySelectorAll<HTMLInputElement>('input[name="level"]')),
    };
}
