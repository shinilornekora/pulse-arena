import { EnemyBeatmapType, type BeatmapEntry } from '@/gameplay/Beatmap';
import type { BeatmapEditorModel } from '../model';
import { createEl } from '../dom';

export function buildBeatTable(model: BeatmapEditorModel, onSelectRow: (i: number) => void, scheduleRender: () => void): HTMLElement {
    const wrap = createEl('div', 'editor-table-wrap neo-inset');
    const table = createEl('table', 'editor-table');
    const thead = createEl('thead');
    const hr = createEl('tr');
    for (const h of ['#', 'Time (s)', 'Type', 'Angle °', 'Height', 'Speed ×']) {
        hr.appendChild(createEl('th', 'editor-table__th', h));
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    const tb = createEl('tbody');
    model.entries.forEach((e, i) => {
        const tr = createEl('tr', 'editor-table__row');
        tr.classList.toggle('editor-table__row--heavy', e.type === EnemyBeatmapType.Heavy);

        if (i === model.selectedRow) {
            tr.classList.add('editor-table__row--selected');
        }

        tr.addEventListener('click', () => onSelectRow(i));

        tr.appendChild(createEl('td', 'editor-table__idx', String(i + 1)));

        tr.appendChild(
            numCell(e, i, 'time', model, (entry, v) => {
                entry.time = v;
            }),
        );

        tr.appendChild(typeCell(e, i, model, scheduleRender));

        tr.appendChild(
            numCell(
                e,
                i,
                'angle',
                model,
                (entry, v) => {
                    entry.angle = v;
                },
                '1',
            ),
        );

        tr.appendChild(
            numCell(
                e,
                i,
                'height',
                model,
                (entry, v) => {
                    entry.height = v;
                },
                '0.05',
            ),
        );

        tr.appendChild(speedCell(e, i, model));

        tb.appendChild(tr);
    });

    table.appendChild(tb);
    wrap.appendChild(table);
    return wrap;
}

function numCell(
    e: BeatmapEntry,
    i: number,
    key: 'time' | 'angle' | 'height',
    model: BeatmapEditorModel,
    apply: (entry: BeatmapEntry, v: number) => void,
    step = '0.05',
): HTMLElement {
    const td = createEl('td', 'editor-table__cell');
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'editor-input';
    input.step = step;
    input.value = String(e[key]);
    input.addEventListener('click', (ev) => ev.stopPropagation());
    input.addEventListener('change', () => {
        apply(model.entries[i]!, Number(input.value));
    });
    td.appendChild(input);
    return td;
}

function typeCell(e: BeatmapEntry, i: number, model: BeatmapEditorModel, scheduleRender: () => void): HTMLElement {
    const td = createEl('td', 'editor-table__cell');
    const sel = document.createElement('select');
    sel.className = 'editor-input editor-input--select';
    for (const t of [EnemyBeatmapType.Basic, EnemyBeatmapType.Heavy]) {
        const o = document.createElement('option');
        o.value = t;
        o.textContent = t;
        sel.appendChild(o);
    }
    sel.value = e.type;
    sel.addEventListener('click', (ev) => ev.stopPropagation());
    sel.addEventListener('change', () => {
        model.entries[i]!.type = sel.value as EnemyBeatmapType;
        scheduleRender();
    });
    td.appendChild(sel);
    return td;
}

function speedCell(e: BeatmapEntry, i: number, model: BeatmapEditorModel): HTMLElement {
    const td = createEl('td', 'editor-table__cell');
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'editor-input';
    input.step = '0.1';
    input.placeholder = '1';
    input.value = e.speedScale !== undefined ? String(e.speedScale) : '';
    input.addEventListener('click', (ev) => ev.stopPropagation());
    input.addEventListener('change', () => {
        const v = input.value.trim();
        const cur = model.entries[i]!;

        if (v === '') {
            model.entries[i] = { time: cur.time, type: cur.type, angle: cur.angle, height: cur.height };
        } else {
            model.entries[i] = { ...cur, speedScale: Number(v) };
        }
    });
    td.appendChild(input);
    return td;
}
