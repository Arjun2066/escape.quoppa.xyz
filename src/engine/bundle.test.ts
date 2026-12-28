import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { createBlankRoom } from './blank';
import { exportZip, importJson, importZip } from './bundle';
import { buildAiPrompt } from './aiPrompt';
import { applyActions, checkAll, findCombination, initialPlay, matchRule, type PlayState } from './logic';
import { mapAssets } from './refs';
import { parseLevel, type LevelDefinition } from '../types/level.schema';

const DIR = 'public/levels/clockmakers-study/';
beforeAll(() => { let n = 0; URL.createObjectURL = () => `blob:test/${++n}`; URL.revokeObjectURL = () => {}; });
const flagship = () => { const r = parseLevel(JSON.parse(fs.readFileSync(`${DIR}level.json`, 'utf8'))); if (!r.ok) throw new Error(JSON.stringify(r.errors)); return r.level; };

describe('bundles', () => {
  it('round-trips a room through .zip', async () => {
    const { level, assets } = createBlankRoom();
    const back = await importZip(await exportZip(level, assets).then((b) => b.arrayBuffer()) as unknown as Blob);
    expect(back.level).toEqual(level); expect(back.notes).toEqual([]);
  });
  it('explains a .zip without a level', async () => {
    const z = new JSZip(); z.file('a.txt', 'x');
    await expect(importZip(await z.generateAsync({ type: 'arraybuffer' }) as unknown as Blob)).rejects.toThrow('no level.json');
  });
  it('reads JSON out of a chat reply and draws the missing art', () => {
    const src = mapAssets(createBlankRoom().level, (s) => s.replace('placeholder-', 'https://made.up/'));
    const r = importJson(`Here you go!\n\`\`\`json\n${JSON.stringify(src)}\n\`\`\`\nEnjoy.`);
    expect(r.assets.files.get(r.level.views[0].layers[0].src)!.size).toBeGreaterThan(2000); expect(r.notes[0]).toMatch(/Drew/);
  });
  it('puts the full schema in the prompt', () => { const p = buildAiPrompt('A lighthouse'); expect(p).toContain('A lighthouse'); expect(p).toContain('explicitSolutionText'); });
});

describe("The Clockmaker's Study", () => {
  it('has every file it refers to', () => mapAssets(flagship(), (s) => { expect(fs.existsSync(DIR + s), s).toBe(true); return s; }));

  /** Breadth-first over every action a player could take: the room must be winnable, and never able to get stuck. */
  it('can be finished from every reachable state', () => {
    const level: LevelDefinition = flagship();
    const key = (s: PlayState) => JSON.stringify([s.viewId, [...s.inventory].sort(), s.equipped, s.flags, [...s.solved].sort()]);
    const start = initialPlay(level), nodes = new Map([[key(start), start]]), parents = new Map<string, Set<string>>(), wins = new Set<string>();
    const queue = [start];
    while (queue.length) {
      const s = queue.pop()!, from = key(s), view = level.views.find((v) => v.id === s.viewId)!;
      const next: PlayState[] = [];
      for (const v of [view.nav.left, view.nav.right, view.nav.back, view.parentId]) if (v) next.push({ ...s, viewId: v });
      for (const i of s.inventory) {
        next.push({ ...s, equipped: s.equipped === i ? null : i });
        for (const j of s.inventory) { const c = i < j && findCombination(level, i, j); if (c) next.push(applyActions([{ type: 'consumeItem', itemId: i }, { type: 'consumeItem', itemId: j }, { type: 'giveItem', itemId: c.result }, ...c.actions], s).state); }
      }
      for (const h of view.hotspots.filter((x) => checkAll(x.visibleWhen, s))) {
        const rule = matchRule(h.rules, s);
        expect(rule, `${h.id} always answers`).toBeTruthy();
        const { state, effects } = applyActions(rule!.then, s);
        if (effects.won) wins.add(from);
        const p = level.puzzles.find((x) => x.id === effects.openPuzzle);
        next.push(p && !state.solved.includes(p.id) ? applyActions(p.onSolve, { ...state, solved: [...state.solved, p.id] }).state : state);
      }
      for (const n of next) { const k = key(n); if (!nodes.has(k)) { nodes.set(k, n); queue.push(n); } if (!parents.has(k)) parents.set(k, new Set()); parents.get(k)!.add(from); }
    }
    const ok = new Set(wins), walk = [...wins];
    while (walk.length) for (const p of parents.get(walk.pop()!) ?? []) if (!ok.has(p)) { ok.add(p); walk.push(p); }
    expect(wins.size).toBeGreaterThan(0);
    const wonAlready = [...nodes.values()].filter((s) => !s.flags.door_open);
    expect(wonAlready.filter((s) => !ok.has(key(s))).length).toBe(0);
  });
});
