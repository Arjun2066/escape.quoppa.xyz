# Project: Quoppa Escape Studio — 2.5D Escape Room Engine & Visual Level Builder

## 0. Product Vision & Quality Bar (Product Hunt Launch Standard)
Build a flagship, portfolio-grade web application that feels like a cross between *Rusty Lake*, *Mystery Case Files*, and a modern creative SaaS tool (like Figma/Linear).
- **Zero Amateur UI:** Use a cohesive dark atmospheric theme (`#0B0D12` obsidian surfaces, warm brass/amber `#D99B26` interactive highlights, subtle glassmorphism panels, crisp typography via Google Fonts `Cinzel` for mystery headers + `Inter`/`JetBrains Mono` for UI & codes).
- **Tactile Micro-Interactions:** Every hotspot hover, inventory pickup, dial turn, and drawer open must have subtle sound feedback, smooth Framer Motion spring physics, and custom cursor states (magnifying glass, hand grab, locked gear).
- **Landing / Level Hub:** Boot into an impressive **Level Launcher Modal/Screen** featuring the built-in flagship room (*"The Clockmaker's Study"*), drag-and-drop `.zip` level loading, an **"AI Level Architect"** prompt-to-JSON importer, and a **"Create New Room"** button.

---

## 1. Tech Stack & Dependencies
- **Framework:** React 18+ + TypeScript + Vite
- **Styling & Motion:** Tailwind CSS + Framer Motion
- **State Management:** Zustand (clean separation between static `LevelDefinition`, active `PlaySession`, and `EditorState`)
- **Validation & Packaging:** Zod (`src/types/level.schema.ts`) + JSZip (import/export self-contained `.zip` level bundles)
- **Icons & Audio:** Lucide React + Web Audio API / Howler.js (`AudioManager`)

---

## 2. Core Architectural Rules
- **100% Data-Driven Engine:** Zero hardcoded puzzle or room logic inside player components. All views, parallax layers, polygon hotspots, puzzles, items, item-combination recipes, progressive hints, and audio cues are driven by a validated `LevelDefinition` schema.
- **Normalized Coordinates (`0–100%`):** All polygon vertices and item positions use percentage coordinates so rooms scale identically across ultrawide, 1080p, and 720p displays.
- **Unified Asset Resolver:** Seamlessly resolve relative `.zip` asset paths (`assets/images/...`, `assets/audio/...`), `/public/` paths, and Data URLs (`data:image/...`).

---

## 3. Core Gameplay & Studio Features

### A. 2.5D Stage Renderer (`src/player/Stage.tsx`)
- **Multi-Layer Parallax Depth:** Render ordered layers (`background`, `midground`, `foreground`) with mouse-driven spring parallax offsets.
- **Reactive State Layers:** Layers dynamically swap textures, animate opacity, or toggle visibility based on game flags (e.g., `clock_wound == true` reveals a secret compartment).
- **Smooth Camera Transitions:** Directional room navigation arrows (Left/Right/Turn Around) and smooth zoom-in close-up inspection views with a tactile "Step Back" breadcrumb button.
- **Atmospheric Shaders/Overlays:** Canvas particle system for floating dust motes, warm vignette lighting, and optional dynamic cursor lantern/spotlight mode.

### B. Inventory, Puzzles & Player Progression (`src/player/`)
- **Interactive Inventory Dock:**
  - Click to equip an item (shows equipped badge on cursor/HUD) to use on room hotspots.
  - **3D-Style Inspect Modal:** Examine items up close with rich lore text.
  - **Item Combining:** Drag-and-drop or click-combine two inventory items using recipes in `level.combinations`.
- **4 Reusable JSON-Configured Puzzle Modals (`src/player/puzzles/`):**
  1. `keypad`: Tactile brass/steel numeric or alphanumeric keypad with LED/mechanical feedback.
  2. `dial`: Rotating 3-to-5 ring Cryptex symbol/number lock with click detents.
  3. `note`: Multi-page parchment/typewriter lore document with page-flip animations.
  4. `clutter`: *Mystery Case Files*-style close-up search overlay where players locate hidden target objects inside a detailed scene.
- **Progressive Hint System:**
  - Each level defines an ordered list of state-aware hints (`requiredFlagNotSet`, `nudgeText`, `explicitSolutionText`).
  - Clicking the **"Hint"** button reveals a gentle nudge first, then the direct answer on a second click (tracking hints used for the final scorecard).
- **Speedrun Timer & Escape Scorecard:**
  - Live toggleable HUD timer (`MM:SS`) that pauses during modals/editor mode.
  - Escaping triggers a celebratory **Victory Scorecard** displaying completion time, hints used, puzzles solved, and a shareable summary card.

### C. In-Game Visual Level Editor & AI Level Hook (`src/editor/`)
- **Seamless Play / Edit Toggle:** Instant switch in the top bar (plus a "Reset Playtest State" button).
- **Visual Polygon Hotspot Drawer:** Click directly on the 2.5D stage to plot polygon vertices, drag handles to refine edges, and double-click/close shape to create interactive hotspots.
- **Layer & View Manager:** Add/remove room views, link directional navigation, upload local PNG/JPG/WebP layers and MP3/OGG audio files, and adjust parallax depth sliders.
- **No-Code Logic Inspector:** Visual forms to wire `Conditions` (`hasItem`, `flagEquals`) -> `Actions` (`giveItem`, `consumeItem`, `setFlag`, `navigateToView`, `openPuzzle`, `showDialogue`, `winGame`).
- **AI Level Architect Hook:**
  - Includes a **"Copy AI Level Prompt + Schema"** button in the Level Hub that copies the exact `LevelDefinition` JSON specification and instructions to the user's clipboard so they can generate new playable levels with any LLM, plus a **"Paste / Upload JSON"** validator that auto-generates clean placeholder vector art for any missing image paths so AI-generated levels are immediately playable!
- **One-Click `.zip` Bundler:** Exports `level.json` + `/assets/images/` + `/assets/audio/` into a clean `.zip` file, and validates uploaded `.zip` bundles with helpful Zod error diagnostics.

---

## 4. Online Asset Sourcing & Flagship Demo Room ("The Clockmaker's Study")
You have full internet access. Do **not** rely solely on crude geometric placeholders:
1. **Source Real CC0 Assets Online:**
   - Search and download genuine CC0 / public-domain textures, Victorian/steampunk prop graphics, parchment textures, and high-quality mechanical/ambient audio files (from open repositories such as Kenney.nl, OpenGameArt.org, Wikimedia Commons, or Poly Haven) into `public/levels/clockmakers-study/assets/`.
   - Combine sourced high-res textures/overlays with bespoke, layered SVG/Canvas illustrated scenes so **"The Clockmaker's Study"** looks rich, moody, and atmospheric.
   - Verify every downloaded asset is non-corrupted and properly licensed (CC0 / Public Domain).
2. **Complete Multi-Step Demo Puzzle Chain:**
   - **View 1 (Main Study):** Inspect the bookshelf (clutter puzzle) to find the *Brass Bow*, and read the *Clockmaker's Ledger* (note puzzle) for maintenance clues.
   - **View 2 (Grandfather Clock & Workbench):** Find the *Steel Bit* on the workbench, combine *Brass Bow + Steel Bit* in inventory to forge the *Winding Key*, and use it on the Grandfather Clock.
   - **Reactive State Reveal:** Winding the clock swings open its pendulum door (swapping the midground layer + playing chime SFX), revealing a *Cryptex Cylinder* (dial puzzle) whose 3-symbol combination comes from the Ledger.
   - **View 3 (Close-Up Wall Safe):** Enter the 4-digit master code discovered inside the Cryptex into the brass `keypad` safe to unlock the *Master Front Door Key* and escape.

---

## 5. Implementation Phases & Autonomous Headless Browser QA
Execute in strict phases and make a clean `git commit` after each phase passes verification:

1. **Phase 1 — Foundation & Schema:** Scaffold Vite + React + TS + Tailwind, install dependencies, build `src/types/level.schema.ts` (Zod), `useGameStore.ts` (Zustand), and `AudioManager.ts`.
2. **Phase 2 — 2.5D Player & Puzzle Suite:** Build `Stage.tsx` (parallax, layers, dust particles, zoom transitions), polygon hotspot interaction, Inventory Dock (with item combining), the 4 puzzle modals, Progressive Hint drawer, and Speedrun Timer + Victory Scorecard.
3. **Phase 3 — Online Assets & Flagship Demo Level:** Fetch CC0 audio & textures online, craft the layered artwork and complete `level.json` for *"The Clockmaker's Study"*, and build the Level Hub + AI Level Architect importer.
4. **Phase 4 — In-Game Visual Editor & `.zip` Bundler:** Build the polygon drawing tool, layer/parallax inspector, rule builder, and `JSZip` export/import pipeline.
5. **Phase 5 — Autonomous Headless Browser Playtest & Polish:**
   - Launch the Vite dev server and open the app in your headless browser at both `1920x1080` and `1280x720`.
   - Verify zero console errors, zero 404 assets, and clean visual layout with no overlapping HUD elements.
   - Script an end-to-end playthrough of *"The Clockmaker's Study"* from Level Hub -> solving all puzzles -> Victory Scorecard.
   - Test switching to **Edit Mode**, drawing a hotspot, exporting a `.zip`, reloading, importing the `.zip`, and verifying the edited room works.
   - Run `npm run build` to confirm a clean production bundle.
