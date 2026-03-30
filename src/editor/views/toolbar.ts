import { createEl } from '../dom';

export type EditorToolbarActions = {
    addRow: () => void;
    duplicateRow: () => void;
    deleteRow: () => void;
    sortByTime: () => void;
    save: () => void;
    clearStorage: () => void;
    exportJson: () => void;
    toggleImportPanel: () => void;
    pickFile: () => void;
};

export function buildToolbar(actions: EditorToolbarActions, fileInput: HTMLInputElement): HTMLElement {
    const bar = createEl('div', 'editor-toolbar');

    bar.appendChild(
        group('Notes', [
            btn('Add row', 'editor-toolbar__btn editor-toolbar__btn--accent neo-press', actions.addRow),
            btn('Duplicate', 'editor-toolbar__btn neo-press', actions.duplicateRow),
            btn('Delete', 'editor-toolbar__btn editor-toolbar__btn--danger neo-press', actions.deleteRow),
            btn('Sort by time', 'editor-toolbar__btn neo-press', actions.sortByTime),
        ]),
    );

    bar.appendChild(
        group('Browser', [
            btn('Save', 'editor-toolbar__btn editor-toolbar__btn--accent neo-press', actions.save),
            btn('Clear saved', 'editor-toolbar__btn editor-toolbar__btn--danger neo-press', actions.clearStorage),
        ]),
    );

    bar.appendChild(
        group('JSON', [
            btn('Export', 'editor-toolbar__btn neo-press', actions.exportJson),
            btn('Paste JSON…', 'editor-toolbar__btn neo-press', actions.toggleImportPanel),
            btn('Load file…', 'editor-toolbar__btn neo-press', actions.pickFile),
        ]),
    );

    fileInput.className = 'editor-file-input';
    bar.appendChild(fileInput);

    return bar;
}

function group(label: string, nodes: HTMLElement[]): HTMLElement {
    const g = createEl('div', 'editor-toolbar__group neo-inset');
    g.appendChild(createEl('span', 'editor-toolbar__label', label));
    const row = createEl('div', 'editor-toolbar__buttons');
    for (const n of nodes) {
        row.appendChild(n);
    }
    g.appendChild(row);
    return g;
}

function btn(text: string, className: string, onClick: () => void): HTMLButtonElement {
    const b = createEl('button', className, text) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
}
