# Agent & contributor guide — Neon Pulse Arena

This document is for **AI coding agents** and **humans** working on the repo. Read it before making non-trivial changes.

## What this project is

**Neon Pulse Arena** is a browser **rhythm FPS** prototype: **Three.js** renders a 3D arena; **beatmap-driven spawns** send enemies toward the player; **WebXR** supports optional VR (e.g. Quest). Desktop UI (menus, HUD) is **HTML/CSS** layered over the canvas; in-headset UI for results uses **canvas textures** on the camera (`VRHUD`).

## Stack

| Area       | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Language   | **TypeScript** (strict)                                      |
| Bundler    | **Vite** 8                                                   |
| 3D         | **Three.js** (~r183)                                         |
| XR         | **WebXR** (`immersive-vr`), see `src/xr/vrSession.ts`        |
| State / UI | **Vanilla DOM** (`UIManager`, `BeatGuidance`), not React/Vue |

## Commands

```bash
npm install
npm run dev              # HTTP dev server (WebXR often unavailable on Quest over HTTP)
npm run dev:https        # HTTPS — use for Quest / headset testing on LAN
npm run build            # tsc + vite build (must pass before merge)
npm run preview          # serve production build locally
```

Entry HTML: **`index.html`** (game), **`editor.html`** (beatmap editor).

## Repository layout (mental map)

```
src/
  main.ts              # Boot: global CSS, optional HTTPS banner, new Game(#app)
  app/Game.ts          # Composition root: DOM shell, systems, XR wiring, rAF loop
  game/                # Game rules & tick (no Three scene graph setup beyond what’s injected)
  gameplay/            # Beatmaps, levels, spawner, weapons, scoring
  rendering/           # Three.js: SceneManager, camera, VR HUD, beat sprites
  ui/                  # DOM UI + colocated *.css (UIManager.css, BeatGuidance.css)
  entities/            # Enemy + factory
  audio/               # AudioManager (file or procedural ticks)
  core/                # GameState, constants, thin re-exports (e.g. Game)
  styles/              # tokens.css, base.css, neo.css, global.css (import from main)
  xr/                  # VR session helpers
  editor/              # Beatmap editor page (separate bundle via editor.html)
```

## Architectural boundaries (keep these)

1. **`app/Game.ts`** — Wires **GameSystems**, registers XR/listeners, runs **`tickGameFrame`**. Avoid stuffing new rules here; call into `game/` or `gameplay/`.
2. **`game/`** — **Run lifecycle**: countdown, playing/paused tick, victory/defeat, pause, combat helpers, XR navigation. Depends on **`GameRuntime`** + **`GameSystems`** types.
3. **`gameplay/`** — Data and mechanics: beatmaps, levels, spawner, weapon raycasts, score. Should not import **`UIManager`**.
4. **`rendering/`** — Three.js scene, renderer, VR-only visuals. No business rules about “when is victory”.
5. **`ui/`** — DOM only. Synced from the game loop via `UIManager` methods; keep it **presentation**, not simulation.

**Canvas vs DOM:** The **world** is WebGL on **`<canvas>`** (required for 3D + XR). **Menus/HUD** are DOM on top. Do not try to replace the arena with pure HTML for this project.

## Imports

- Prefer the **`@/`** alias for `src` paths (configured in `tsconfig.json` and `vite.config.ts`), e.g. `@/game/frameTick`, `@/core/GameState`.
- Legacy relative imports are fine but new code should use `@/` for stability when folders move.

## TypeScript conventions

- **`const enum`** is used for phases and labels (`GamePhase`, `MatchEnd`, `LevelId`, `EnemyBeatmapType`, `AudioEndReason`, etc.) in `GameState`, `Beatmap`, `levels`, `AudioManager`.
- **`erasableSyntaxOnly`** is **disabled** in `tsconfig.json` because it forbids `const enum`.
- **`verbatimModuleSyntax`**: use `import type { … }` for type-only imports where needed.

## Styling

- **Global shell:** `src/styles/global.css` → tokens, base layout, shared **neo-\*** primitives.
- **Component CSS:** `src/ui/UIManager.css`, `src/ui/BeatGuidance.css` — imported from the matching `.ts` file.

## Gameplay flow (short)

1. **Level** chosen in menu → `getLevelConfig` (`src/gameplay/levels.ts`): Tutorial / Arena / Custom (editor storage).
2. **Countdown** → then **audio** starts; **`frameTick`** advances **`BeatmapManager.consumeDue`**, spawns via **`EnemySpawner`**, updates enemies, HUD/VR overlays.
3. **Victory** — track ends with HP &gt; 0; **defeat** — HP ≤ 0. In **VR**, immersive session is **not** ended on victory/defeat; user can exit via system UI or **trigger** to restart.

## WebXR / Quest

- **HTTPS** (or localhost) is required for WebXR in practice. Use **`npm run dev:https`** and open the **https** URL in the headset browser.
- Session helpers live in **`src/xr/vrSession.ts`**; binding in **`src/game/xrBindings.ts`** and **`src/game/xrNavigation.ts`**.

## Beatmaps

- Default chart: **`src/gameplay/beatmapData.ts`**.
- **Editor:** `/editor.html` — saves to **`localStorage`** key in **`beatmapStorage.ts`**. **Custom** level in the main game reads that storage.

### Editor architecture (`src/editor/`)

- **`main.ts`** — boot only (imports `editor.css`, mounts **`BeatmapEditorApp`**).
- **`EditorApp.ts`** — composition: wires **`BeatmapEditorModel`**, owns import-panel UI state, full re-render on `requestRender`.
- **`model.ts`** — document + selection + messages + persistence (no DOM).
- **`dom.ts`** — `createEl` helper.
- **`views/`** — **`header.ts`**, **`toolbar.ts`**, **`table.ts`**, **`importPanel.ts`** (pure view builders).
- **`editor.css`** — `@import` game **`tokens`** + **`neo`**, then editor-specific layout (scoped class prefix **`editor-`**).

## Audio

- **`public/audio/track.ogg`** if present; otherwise **procedural** tick bed + internal timeline length from **`AudioManager.setTrackDurationSec`** (per level).

## How to extend safely

| Goal                           | Where to work                                              |
| ------------------------------ | ---------------------------------------------------------- |
| New run phase or tick behavior | `src/game/frameTick.ts`, possibly new module under `game/` |
| New level / duration / hints   | `src/gameplay/levels.ts`, maybe new beatmap array          |
| New enemy or spawn rule        | `entities/`, `gameplay/EnemySpawner.ts`, `Beatmap` types   |
| DOM menu / HUD                 | `ui/UIManager.ts` + `UIManager.css`                        |
| VR-only HUD                    | `rendering/VRHUD.ts`, `vrOverlaySync.ts`                   |
| Tuning constants               | `src/core/constants.ts`                                    |

For **large vertical features** (e.g. metagame), consider a new folder **`src/features/<name>/`** with a small public API instead of scattering across `core/`.

## Performance note

Simulation uses **delta time** (`dt`) in the animation loop; refresh rate (60 vs 120 Hz, XR headset rate) is **not** hardcoded. Heavy work belongs in **GPU-friendly** Three code, not in per-frame DOM reflows.

## Checklist before finishing a task

1. **`npm run build`** succeeds.
2. Respect **layer boundaries** (no gameplay → `UIManager` dependency).
3. Match existing **naming and import style** (`@/` preferred).
4. Keep **UI CSS** colocated when touching **`ui/`** components.
5. Do **not** add unsolicited **frameworks** or rewrite **canvas → DOM** for the 3D view unless the user explicitly requests it.

## Human-oriented docs

See **`README.md`** for player-facing setup and beatmap format details.
