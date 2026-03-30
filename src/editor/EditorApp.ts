import { TRACK_DURATION_SEC } from '@/core/constants';
import { createEl } from './dom';
import { BeatmapEditorModel } from './model';
import { buildEditorHeader } from './views/header';
import { buildImportPanel } from './views/importPanel';
import { buildBeatTable } from './views/table';
import { buildToolbar, type EditorToolbarActions } from './views/toolbar';

/**
 * Mounts the beatmap editor: model (data) + imperative DOM views.
 * Full re-render on model changes; import panel visibility lives on the app.
 */
export class BeatmapEditorApp {
    private readonly model = new BeatmapEditorModel();
    private importPanelOpen = false;
    private importDraft = '';

    constructor(private readonly root: HTMLElement) {
        this.model.setRequestRender(() => this.render());
    }

    start(): void {
        this.model.loadInitial();
        this.render();
    }

    private render(): void {
        this.root.replaceChildren();

        const shell = createEl('div', 'editor-shell');
        shell.appendChild(buildEditorHeader(TRACK_DURATION_SEC));

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'application/json,.json';
        fileInput.addEventListener('change', async () => {
            const f = fileInput.files?.[0];

            if (!f) {
                return;
            }

            const raw = await f.text();
            this.model.importFromJsonText(raw);
            fileInput.value = '';
            this.render();
        });

        const actions: EditorToolbarActions = {
            addRow: () => this.model.addRow(),
            duplicateRow: () => this.model.duplicateRow(),
            deleteRow: () => this.model.deleteRow(),
            sortByTime: () => this.model.sortByTime(),
            save: () => this.model.saveToBrowser(),
            clearStorage: () => {
                if (confirm('Remove the custom beatmap from localStorage and reset the table to the built-in default?')) {
                    this.model.clearStorage();
                }
            },
            exportJson: () => this.model.exportJson(),
            toggleImportPanel: () => {
                this.importPanelOpen = !this.importPanelOpen;

                if (this.importPanelOpen && !this.importDraft.trim()) {
                    this.importDraft = '[\n  \n]';
                }

                this.render();
            },
            pickFile: () => fileInput.click(),
        };

        shell.appendChild(buildToolbar(actions, fileInput));

        const msg = createEl('div', 'editor-msg');
        msg.id = 'editor-msg';
        msg.textContent = this.model.message.text;
        msg.classList.toggle('editor-msg--err', this.model.message.isError);
        shell.appendChild(msg);

        shell.appendChild(
            buildImportPanel(
                this.importPanelOpen,
                this.importDraft,
                (v) => {
                    this.importDraft = v;
                },
                () => {
                    const ok = this.model.importFromJsonText(this.importDraft);

                    if (ok) {
                        this.importPanelOpen = false;
                        this.importDraft = '';
                    }

                    this.render();
                },
                () => {
                    this.importPanelOpen = false;
                    this.render();
                },
            ),
        );

        shell.appendChild(
            buildBeatTable(
                this.model,
                (i) => this.model.selectRow(i),
                () => this.render(),
            ),
        );

        const foot = createEl('footer', 'editor-foot neo-inset');
        foot.innerHTML =
            '<strong>Angle</strong> — horizontal bearing in degrees (0° = +X). <strong>Height</strong> — vertical spawn offset. <strong>Speed ×</strong> — optional multiplier; leave empty for default.';
        shell.appendChild(foot);

        this.root.appendChild(shell);
    }
}
