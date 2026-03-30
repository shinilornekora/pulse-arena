import { EnemyBeatmapType, type BeatmapEntry } from '@/gameplay/Beatmap';
import { DEFAULT_BEATMAP } from '@/gameplay/beatmapData';
import { BEATMAP_STORAGE_KEY, clearBeatmapStorage, loadBeatmapFromStorage, parseBeatmapJson, saveBeatmapToStorage } from '@/gameplay/beatmapStorage';

export type EditorMessage = { text: string; isError: boolean };

/**
 * Beatmap document + selection + status. All mutations go through here.
 * Call `requestRender` after operations that should refresh the UI.
 */
export class BeatmapEditorModel {
    entries: BeatmapEntry[] = [];
    selectedRow = -1;
    message: EditorMessage = { text: '', isError: false };

    private requestRender: () => void = () => {};

    setRequestRender(fn: () => void): void {
        this.requestRender = fn;
    }

    private notify(): void {
        this.requestRender();
    }

    loadInitial(): void {
        const stored = loadBeatmapFromStorage();
        this.entries = stored && stored.length ? [...stored] : [...DEFAULT_BEATMAP];
        this.selectedRow = this.entries.length ? 0 : -1;
        this.setMessage('', false);
    }

    setMessage(text: string, isError = false): void {
        this.message = { text, isError };
    }

    selectRow(index: number): void {
        if (index >= 0 && index < this.entries.length) {
            this.selectedRow = index;
            this.notify();
        }
    }

    sortByTime(): void {
        this.entries.sort((a, b) => a.time - b.time);
        this.setMessage('Sorted by time.', false);
        this.notify();
    }

    saveToBrowser(): void {
        saveBeatmapToStorage(this.entries);
        this.setMessage(
            `Saved ${this.entries.length} notes to localStorage (${BEATMAP_STORAGE_KEY}). Open the main game with Custom level to play this chart.`,
            false,
        );
        this.notify();
    }

    clearStorage(): void {
        clearBeatmapStorage();
        this.entries = [...DEFAULT_BEATMAP];
        this.selectedRow = this.entries.length ? 0 : -1;
        this.setMessage('Storage cleared. Game uses built-in default until you Save again.', false);
        this.notify();
    }

    addRow(): void {
        const lastT = this.entries.length ? this.entries[this.entries.length - 1]!.time : 0;
        this.entries.push({
            time: Number((lastT + 0.5).toFixed(2)),
            type: EnemyBeatmapType.Basic,
            angle: 0,
            height: 0,
        });
        this.selectedRow = this.entries.length - 1;
        this.setMessage('Row added.', false);
        this.notify();
    }

    duplicateRow(): boolean {
        if (this.selectedRow < 0 || this.selectedRow >= this.entries.length) {
            this.setMessage('Select a row first.', true);
            this.notify();
            return false;
        }

        const e = this.entries[this.selectedRow]!;
        const copy: BeatmapEntry = {
            time: e.time + 0.25,
            type: e.type,
            angle: e.angle,
            height: e.height,
            ...(e.speedScale !== undefined ? { speedScale: e.speedScale } : {}),
        };
        this.entries.splice(this.selectedRow + 1, 0, copy);
        this.selectedRow += 1;
        this.setMessage('Duplicated.', false);
        this.notify();
        return true;
    }

    deleteRow(): boolean {
        if (this.selectedRow < 0 || this.selectedRow >= this.entries.length) {
            this.setMessage('Select a row first.', true);
            this.notify();
            return false;
        }

        this.entries.splice(this.selectedRow, 1);

        if (this.selectedRow >= this.entries.length) {
            this.selectedRow = this.entries.length - 1;
        }

        this.setMessage('Row deleted.', false);
        this.notify();
        return true;
    }

    exportJson(): void {
        const blob = new Blob([JSON.stringify(this.entries, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'beatmap.json';
        a.click();
        URL.revokeObjectURL(a.href);
        this.setMessage('Downloaded beatmap.json', false);
        this.notify();
    }

    /** Mutates entries/message; does not refresh UI — caller should `render()`. */
    importFromJsonText(raw: string): boolean {
        const parsed = parseBeatmapJson(raw);

        if (!parsed || !parsed.length) {
            this.setMessage('Invalid JSON or empty beatmap.', true);
            return false;
        }

        this.entries = parsed;
        this.entries.sort((a, b) => a.time - b.time);
        this.selectedRow = 0;
        this.setMessage(`Imported ${this.entries.length} notes.`, false);
        return true;
    }
}
