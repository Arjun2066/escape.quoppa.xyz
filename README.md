# Quoppa Escape Studio

Play, build and share atmospheric 2.5D escape rooms in the browser. It ships with **The Clockmaker's Study**, a complete room with path-traced art, and the editor that can take it apart.

```sh
npm install
npm run dev
```

## What you can do

- **Play.** Parallax rooms, close-ups, an inventory you can drag and combine, 360° item inspection, four puzzle types, two-step hints, a lantern mode, a pausing timer and a shareable scorecard.
- **Edit.** Switch between Play and Edit at any time. Draw hotspots on the stage, stack layers, wire conditions to actions, and preview any story state by flipping flags.
- **Generate.** The AI Level Architect copies a prompt with the full JSON schema. Paste the reply back and the studio draws placeholder art, so the room is playable at once.
- **Keep.** Edits save themselves in your browser and appear as cartridges on the home shelf. Editing a built-in room makes your own copy.
- **Share.** Export one `.zip` with `level.json`, `assets/images` and `assets/audio`. Drop it on the home screen to add it to the shelf. Nothing is uploaded.

Shortcuts while playing: arrow keys turn, `Esc` steps back, `1`–`9` hold an item, `H` opens a hint.

## How it fits together

| Path | Role |
| --- | --- |
| `src/types/level.schema.ts` | The Zod schema. Every room is data that passes it, including cross-references |
| `src/engine/` | Pure rules, asset resolving, zip and JSON import, export, placeholder art |
| `src/store/` | `useGameStore` holds the level and the playthrough, `useEditorStore` holds selection and undo history, `useLibrary` holds the shelf and autosave |
| `src/player/`, `src/editor/`, `src/hub/` | The three screens |
| `public/levels/clockmakers-study/` | The flagship room. No component knows anything about it |
| `public/levels/hogwarts-office/` | *The Headmaster's Office at Hogwarts*, an unofficial fan room, with a ready-made `.zip` beside it |
| `tools/pack-room.mjs` | Packs a room folder into a `.zip`: `node tools/pack-room.mjs hogwarts-office` |
| `tools/room-renderer/` | Offline path tracer that made the rooms' art |

All coordinates are percentages of a 16:9 stage, so rooms look the same at any size.

## Adding a built-in room

1. Make the room in the editor and choose **Export .zip**.
2. Unzip it into `public/levels/your-room-name/`, so that `level.json` sits directly in that folder.
3. Add a `CREDITS.txt` that says where the art and sound came from.
4. Run `npm test`. It checks the room is valid, has all its files, and can be finished without getting stuck.

The shelf finds the folder by itself. No code changes are needed. To submit your room to this project, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Checks

```sh
npm test                    # rules, bundles, and a search proving no built-in room can get stuck
npm run build
npm run dev -- --port 5199  # then, in another terminal:
npm run test:e2e            # needs Google Chrome
```

The browser suite plays the whole room at 1920×1080 and 1280×720, does an edit, export, reload, import round trip, builds a new room from nothing, checks autosave, and fails on any console message or missing file.

## Licence and credits

The code is under the [MIT licence](LICENSE). Art and sound contributed with rooms is CC0. All third-party art and audio is CC0. See [public/credits.txt](public/credits.txt).
