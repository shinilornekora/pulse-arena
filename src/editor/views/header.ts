import { createEl } from '../dom';

export function buildEditorHeader(trackDurationSec: number): HTMLElement {
    const head = createEl('header', 'editor-header');
    const titleRow = createEl('div', 'editor-header__title-row');
    titleRow.appendChild(createEl('h1', 'editor-header__title', 'Beatmap editor'));
    const back = createEl('a', 'editor-header__back', '← Game');
    back.href = '/index.html';
    titleRow.appendChild(back);
    head.appendChild(titleRow);

    const sub = createEl('p', 'editor-header__lede');
    sub.textContent = `Spawn notes keyed to track time (default chart length ≈ ${trackDurationSec}s). Save loads this list in the main app when you pick the Custom level.`;
    head.appendChild(sub);

    return head;
}
