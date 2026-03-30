import { createEl } from '../dom';

export function buildImportPanel(
    visible: boolean,
    draft: string,
    onDraft: (v: string) => void,
    onApply: () => void,
    onClose: () => void,
): HTMLElement {
    const panel = createEl('div', 'editor-import neo-raised');
    panel.classList.toggle('editor-import--hidden', !visible);
    panel.setAttribute('aria-hidden', visible ? 'false' : 'true');

    const title = createEl('h2', 'editor-import__title', 'Import JSON');
    panel.appendChild(title);

    const hint = createEl('p', 'editor-import__hint');
    hint.textContent = 'Paste an array of objects with time, type (basic | heavy), angle, height, optional speedScale.';
    panel.appendChild(hint);

    const ta = document.createElement('textarea');
    ta.className = 'editor-import__textarea neo-inset';
    ta.rows = 10;
    ta.value = draft;
    ta.placeholder = '[{ "time": 0.5, "type": "basic", "angle": 0, "height": 0 }, …]';
    ta.addEventListener('input', () => onDraft(ta.value));
    panel.appendChild(ta);

    const row = createEl('div', 'editor-import__actions');
    const apply = createEl('button', 'editor-toolbar__btn editor-toolbar__btn--accent neo-press', 'Apply') as HTMLButtonElement;
    apply.type = 'button';
    apply.addEventListener('click', onApply);
    const cancel = createEl('button', 'editor-toolbar__btn neo-press', 'Cancel') as HTMLButtonElement;
    cancel.type = 'button';
    cancel.addEventListener('click', onClose);
    row.append(apply, cancel);
    panel.appendChild(row);

    return panel;
}
