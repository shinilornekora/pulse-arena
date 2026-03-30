import type { BeatmapEntry } from '../gameplay/Beatmap';
import { DEFAULT_BEATMAP } from '../gameplay/beatmapData';
import {
  BEATMAP_STORAGE_KEY,
  loadBeatmapFromStorage,
  parseBeatmapJson,
  saveBeatmapToStorage,
  clearBeatmapStorage,
} from '../gameplay/beatmapStorage';
import { TRACK_DURATION_SEC } from '../core/constants';

let entries: BeatmapEntry[] = [];
let selectedRow = -1;
let message = '';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function loadInitial(): void {
  const stored = loadBeatmapFromStorage();
  entries = stored && stored.length ? [...stored] : [...DEFAULT_BEATMAP];
  selectedRow = entries.length ? 0 : -1;
}

function sortByTime(): void {
  entries.sort((a, b) => a.time - b.time);
  message = 'Sorted by time.';
}

function setMsg(text: string, err = false): void {
  message = text;
  const m = document.getElementById('editor-msg');
  if (m) {
    m.textContent = text;
    m.classList.toggle('err', err);
  }
}

function persist(): void {
  saveBeatmapToStorage(entries);
  setMsg(`Saved ${entries.length} notes to localStorage (${BEATMAP_STORAGE_KEY}). Play from main page loads this map.`);
}

function clearStored(): void {
  clearBeatmapStorage();
  entries = [...DEFAULT_BEATMAP];
  selectedRow = entries.length ? 0 : -1;
  setMsg('Storage cleared. Game will use built-in default until you Save again.');
  render();
}

function addRow(): void {
  const lastT = entries.length ? entries[entries.length - 1]!.time : 0;
  entries.push({
    time: Number((lastT + 0.5).toFixed(2)),
    type: 'basic',
    angle: 0,
    height: 0,
  });
  selectedRow = entries.length - 1;
  setMsg('Row added.');
  render();
}

function duplicateRow(): void {
  if (selectedRow < 0 || selectedRow >= entries.length) {
    setMsg('Select a row first.', true);
    return;
  }
  const e = entries[selectedRow]!;
  const copy: BeatmapEntry = {
    time: e.time + 0.25,
    type: e.type,
    angle: e.angle,
    height: e.height,
    ...(e.speedScale !== undefined ? { speedScale: e.speedScale } : {}),
  };
  entries.splice(selectedRow + 1, 0, copy);
  selectedRow += 1;
  setMsg('Duplicated.');
  render();
}

function deleteRow(): void {
  if (selectedRow < 0 || selectedRow >= entries.length) {
    setMsg('Select a row first.', true);
    return;
  }
  entries.splice(selectedRow, 1);
  if (selectedRow >= entries.length) selectedRow = entries.length - 1;
  setMsg('Row deleted.');
  render();
}

function exportJson(): void {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'beatmap.json';
  a.click();
  URL.revokeObjectURL(a.href);
  setMsg('Downloaded beatmap.json');
}

function importFromText(raw: string): void {
  const parsed = parseBeatmapJson(raw);
  if (!parsed || !parsed.length) {
    setMsg('Invalid JSON or empty beatmap.', true);
    return;
  }
  entries = parsed;
  sortByTime();
  selectedRow = 0;
  setMsg(`Imported ${entries.length} notes.`);
  render();
}

function renderTable(): HTMLElement {
  const wrap = el('div', 'table-wrap');
  const table = el('table', 'beat-table');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['#', 'time', 'type', 'angle', 'height', 'speed']) {
    hr.appendChild(el('th', '', h));
  }
  thead.appendChild(hr);
  table.appendChild(thead);
  const tb = el('tbody');

  entries.forEach((e, i) => {
    const tr = el('tr');
    if (i === selectedRow) tr.classList.add('selected');
    tr.addEventListener('click', () => {
      selectedRow = i;
      render();
    });

    const tdN = el('td', '', String(i + 1));
    tr.appendChild(tdN);

    const tdTime = el('td');
    const inTime = document.createElement('input');
    inTime.type = 'number';
    inTime.step = '0.05';
    inTime.value = String(e.time);
    inTime.addEventListener('change', () => {
      entries[i]!.time = Number(inTime.value);
    });
    tdTime.appendChild(inTime);
    tr.appendChild(tdTime);

    const tdType = el('td');
    const sel = document.createElement('select');
    for (const t of ['basic', 'heavy'] as const) {
      const o = document.createElement('option');
      o.value = t;
      o.textContent = t;
      sel.appendChild(o);
    }
    sel.value = e.type;
    sel.addEventListener('change', () => {
      entries[i]!.type = sel.value as BeatmapEntry['type'];
      render();
    });
    tdType.appendChild(sel);
    tr.appendChild(tdType);

    const tdAng = el('td');
    const inAng = document.createElement('input');
    inAng.type = 'number';
    inAng.step = '1';
    inAng.value = String(e.angle);
    inAng.addEventListener('change', () => {
      entries[i]!.angle = Number(inAng.value);
    });
    tdAng.appendChild(inAng);
    tr.appendChild(tdAng);

    const tdH = el('td');
    const inH = document.createElement('input');
    inH.type = 'number';
    inH.step = '0.05';
    inH.value = String(e.height);
    inH.addEventListener('change', () => {
      entries[i]!.height = Number(inH.value);
    });
    tdH.appendChild(inH);
    tr.appendChild(tdH);

    const tdS = el('td');
    const inS = document.createElement('input');
    inS.type = 'number';
    inS.step = '0.1';
    inS.placeholder = '1';
    inS.value = e.speedScale !== undefined ? String(e.speedScale) : '';
    inS.addEventListener('change', () => {
      const v = inS.value.trim();
      const cur = entries[i]!;
      if (v === '') {
        entries[i] = { time: cur.time, type: cur.type, angle: cur.angle, height: cur.height };
      } else {
        entries[i] = { ...cur, speedScale: Number(v) };
      }
    });
    tdS.appendChild(inS);
    tr.appendChild(tdS);

    tb.appendChild(tr);
  });

  table.appendChild(tb);
  wrap.appendChild(table);
  return wrap;
}

function render(): void {
  const root = document.getElementById('editor-root');
  if (!root) return;
  root.replaceChildren();

  const shell = el('div', 'editor-shell');
  const head = el('div', 'editor-head');
  head.appendChild(el('h1', '', 'Beatmap editor'));
  const sub = el('span', 'sub');
  sub.innerHTML = `Notes define spawns synced to track time (0–${TRACK_DURATION_SEC}s default). <a class="back" href="/index.html">← Back to game</a>`;
  head.appendChild(sub);
  shell.appendChild(head);

  const bar = el('div', 'toolbar');
  const addBtn = el('button', 'btn btn--primary', 'Add row');
  addBtn.type = 'button';
  addBtn.addEventListener('click', addRow);

  const dupBtn = el('button', 'btn', 'Duplicate');
  dupBtn.type = 'button';
  dupBtn.addEventListener('click', duplicateRow);

  const delBtn = el('button', 'btn btn--danger', 'Delete');
  delBtn.type = 'button';
  delBtn.addEventListener('click', deleteRow);

  const sortBtn = el('button', 'btn', 'Sort by time');
  sortBtn.type = 'button';
  sortBtn.addEventListener('click', () => {
    sortByTime();
    render();
  });

  const saveBtn = el('button', 'btn btn--primary', 'Save to browser');
  saveBtn.type = 'button';
  saveBtn.addEventListener('click', () => {
    persist();
  });

  const clearBtn = el('button', 'btn btn--danger', 'Clear storage');
  clearBtn.type = 'button';
  clearBtn.addEventListener('click', () => {
    if (confirm('Remove custom beatmap from localStorage and reset table to file default?')) clearStored();
  });

  const expBtn = el('button', 'btn', 'Export JSON');
  expBtn.type = 'button';
  expBtn.addEventListener('click', exportJson);

  const impBtn = el('button', 'btn', 'Import JSON');
  impBtn.type = 'button';
  impBtn.addEventListener('click', () => {
    const raw = prompt('Paste JSON array of beatmap entries:');
    if (raw) importFromText(raw);
  });

  const fileIn = el('input') as HTMLInputElement;
  fileIn.type = 'file';
  fileIn.accept = 'application/json,.json';
  fileIn.style.display = 'none';
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files?.[0];
    if (!f) return;
    const raw = await f.text();
    importFromText(raw);
    fileIn.value = '';
  });

  const fileBtn = el('button', 'btn', 'Load file…');
  fileBtn.type = 'button';
  fileBtn.addEventListener('click', () => fileIn.click());

  bar.append(addBtn, dupBtn, delBtn, sortBtn, saveBtn, clearBtn, expBtn, impBtn, fileBtn, fileIn);

  shell.appendChild(bar);

  const msg = el('div', 'msg', message);
  msg.id = 'editor-msg';
  shell.appendChild(msg);

  shell.appendChild(renderTable());

  const note = el('div', 'note');
  note.innerHTML =
    '<strong>Angle</strong> — degrees around you (0° = +X). <strong>Height</strong> — spawn Y offset. After <strong>Save</strong>, start the game: it loads this list from localStorage. <strong>Clear storage</strong> reverts to <code>beatmapData.ts</code> default.';
  shell.appendChild(note);

  root.appendChild(shell);
}

loadInitial();
render();
