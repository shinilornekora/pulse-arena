# Neon Pulse Arena

Minimal **browser rhythm FPS** prototype: you stand at the center of a dark neon arena, music drives a hand-authored beatmap, and geometric enemies spawn in a circle and rush inward. Destroy them with raycast shots; let them through and you lose HP and combo.

Stack: **TypeScript**, **Vite**, **Three.js**, **Web Audio** (optional file + procedural fallback). No backend, no database.

## Install

```bash
npm install
```

## Development

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

## Controls

### Desktop

- **Mouse** — look (pointer lock after **Start**)
- **Left click** — shoot (raycast from camera)
- **Esc** — pause and unlock cursor
- **Space** — resume when paused (also starts from menu)
- **R** — restart run (from menu, acts as **Start**)

### VR (WebXR — Meta Quest, PCVR, etc.)

- Menu: **Войти в VR** starts immersive session; if you were on the menu it also **starts the run** (audio + beatmap).
- **Trigger** (either controller) — shoot along controller aim (`-Z`).
- **Left grip** — pause. **Enter VR** on pause sheet resumes immersive mode.
- **HUD**: thin strip at the **bottom** of view (score, HP, time). Center: small dot + **large ring** that **brightens ~0.4s before** the next beatmap spawn — cue to aim at marker **1** and shoot.
- Numbered sprites = spawn order; marker **1** also flashes when the spawn is near.
- After win/lose the session **ends** (flat result screen). Use **Снова в VR** to restart **and** re-enter immersive mode in one click; **Заново (2D)** = flat run only.
- Host with **HTTPS** for WebXR outside `localhost` (Quest Browser: use `https://` or tunnel).

Development on **Quest** (WebXR почти всегда требует **HTTPS**):

```bash
npm run dev:https
```

(Vite 8 больше не поддерживает флаг `--https` в CLI; в проекте используется `@vitejs/plugin-basic-ssl` и режим `--mode https`.)

На шлеме откройте `https://ВАШ_IP:5173` и примите предупреждение о самоподписанном сертификате. Если открывать по `http://`, VR-кнопка будет неактивна и текстом объяснит причину.

Обычный режим без SSL: `npm run dev -- --host`.

## Audio

- Optional file: `public/audio/track.ogg` — if present and decodable, it becomes the run soundtrack.
- If the file is missing, the game still runs using a **procedural rhythm bed** and an internal timeline of length `TRACK_DURATION_SEC` (see `src/core/constants.ts`).

Only use audio you have rights to use. The repo does not ship licensed commercial music.

## Beatmap

### In-browser editor

Open **`/editor.html`** in dev (`http://localhost:5173/editor.html`) or use the link on the start screen. Edit rows, **Save to browser** (localStorage). The main game loads the stored map automatically on each run. **Clear storage** falls back to the file default. You can **Export / Import JSON** for backups.

### File authoring

Default data lives in **`src/gameplay/beatmapData.ts`**. Format:

```ts
{ time: number; type: 'basic' | 'heavy'; angle: number; height: number; speedScale?: number }
```

- `time` — seconds from the start of the run (aligned with playback time).
- `angle` — degrees around the player (0° along +X, CCW from above).
- `height` — vertical offset at spawn.
- Events fire **once**, with a small lookahead (`BEATMAP_LOOKAHEAD_SEC` in constants).

Keep the last event before `TRACK_DURATION_SEC` or adjust the constant to match your track.

### In-game compass

During a run, a **numbered ring** around the crosshair points toward the next spawns in chronological order (**1** = soonest). **Heavy** notes use a pink marker; **▲ / ▼** hint vertical offset when relevant.

## Tunables & enemy design

- Global tuning: **`src/core/constants.ts`** (HP, speeds, spawn radius, track length, score values).
- Enemy visuals and stats: **`src/entities/EnemyFactory.ts`** (meshes, colors, speed, HP).
- To add a **new enemy type**:
  1. Extend `EnemyBeatmapType` in `src/gameplay/Beatmap.ts`.
  2. Handle it in `EnemyFactory.create` (geometry, material, `maxHp`, `playerDamage`, speed).
  3. Add score rules in `src/gameplay/ScoreSystem.ts` if needed.

## MVP limitations

- Desktop-first; no mobile layout.
- Single-player, local only; no accounts or cloud saves.
- One authored beatmap file; no editor or auto-generated maps.
- Lightweight visuals (primitives, no heavy post-processing).

## Project layout

- `src/core/` — game loop, constants, state
- `src/rendering/` — Three.js scene, camera / pointer lock
- `src/audio/` — load `track.ogg` or procedural fallback
- `src/gameplay/` — beatmap, spawner, weapon, scoring
- `src/entities/` — enemy model + factory
- `src/ui/` — HTML/CSS UI layers
