import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyActions, checkAll, findCombination, initialPlay, matchRule, type PlayState } from './logic';
import { extOf, mimeOf } from './assets';
import { mapAssets } from './refs';
import { importZip } from './bundle';
import { parseLevel, type Action } from '../types/level.schema';

/** Every room in public/levels must pass these, so a contributed room is checked just by being there. */
const ROOT = 'public/levels', MAX_STATES = 100_000;
const slugs = fs.readdirSync(ROOT).filter((d) => fs.existsSync(`${ROOT}/${d}/level.json`));

describe.each(slugs)('%s', (slug) => {
  const parsed = parseLevel(JSON.parse(fs.readFileSync(`${ROOT}/${slug}/level.json`, 'utf8')));
  const dir = `${ROOT}/${slug}`, files = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => !f.isDirectory() && f.name !== '.DS_Store').map((f) => `${f.parentPath}/${f.name}`);
  it('has a tidy folder name', () => expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  it('says where its art and sound came from', () => expect(fs.existsSync(`${dir}/CREDITS.txt`) && fs.readFileSync(`${dir}/CREDITS.txt`, 'utf8').trim().length > 0, 'CREDITS.txt').toBe(true));
  it('is under 30 MB', () => expect(files.reduce((n, f) => n + fs.statSync(f).size, 0)).toBeLessThan(30 * 1024 * 1024));
  it('holds only room files', () => expect(files.filter((f) => ![`${dir}/level.json`, `${dir}/CREDITS.txt`].includes(f) && !mimeOf(f))).toEqual([]));
  // Opened directly, an SVG is a page on our own site, so it must not be able to run anything.
  it('has no scripts in its SVG files', () => expect(files.filter((f) => extOf(f) === 'svg' && /<script|<foreignObject|\son\w+\s*=|javascript:|<!ENTITY/i.test(fs.readFileSync(f, 'utf8')))).toEqual([]));
  it('is a valid room', () => expect(parsed.ok ? [] : parsed.errors).toEqual([]));
  if (!parsed.ok) return;
  const level = parsed.level;

  it('has every file it refers to', () => mapAssets(level, (s) => { expect(fs.existsSync(s.startsWith('/') ? `public${s}` : `${ROOT}/${slug}/${s}`), s).toBe(true); return s; }));

  /** Tries every action a player could take: the room must be winnable, and never able to get stuck. */
  it('can be finished from every reachable state', (ctx) => {
    // A clue or door nothing depends on cannot change what is possible, so it need not multiply the states.
    const used = new Set([...JSON.stringify(level.views).matchAll(/"clueFound","clueId":"([^"]+)"/g)].map((m) => m[1]));
    const text = JSON.stringify(level.views), count = (s: PlayState) => (text.includes('"doorsFound"') ? s.doors.length : 0);
    const doors = new Set([...text.matchAll(/"doorFound","doorId":"([^"]+)"/g)].map((m) => m[1]));
    const key = (s: PlayState) => JSON.stringify([count(s), s.doors.filter((d) => doors.has(d)).sort(), s.journal.filter((c) => used.has(c)).sort(), s.viewId, [...s.inventory].sort(), s.equipped, s.flags, [...s.solved].sort()]);
    const start = initialPlay(level), nodes = new Map([[key(start), start]]), parents = new Map<string, Set<string>>(), wins = new Set<string>();
    const queue = [start];
    while (queue.length) {
      if (nodes.size > MAX_STATES) ctx.skip(`more than ${MAX_STATES} states, so this room needs a playtest by hand`);
      const s = queue.pop()!, from = key(s), view = level.views.find((v) => v.id === s.viewId)!;
      const reach = (n: PlayState) => { const k = key(n); if (!nodes.has(k)) { nodes.set(k, n); queue.push(n); } if (!parents.has(k)) parents.set(k, new Set()); parents.get(k)!.add(from); };
      const act = (actions: Action[], base: PlayState) => {
        const { state, effects } = applyActions(actions, base);
        if (effects.won) return void wins.add(from);
        const p = level.puzzles.find((x) => x.id === effects.openPuzzle);
        if (p && !state.solved.includes(p.id)) act(p.onSolve, { ...state, solved: [...state.solved, p.id] });
        reach(state);
      };
      for (const v of [view.nav.left, view.nav.right, view.nav.back, view.parentId]) if (v) reach({ ...s, viewId: v });
      for (const i of s.inventory) {
        reach({ ...s, equipped: s.equipped === i ? null : i });
        for (const j of s.inventory) { const c = i < j && findCombination(level, i, j); if (c) act([{ type: 'consumeItem', itemId: i }, { type: 'consumeItem', itemId: j }, { type: 'giveItem', itemId: c.result }, ...c.actions], s); }
      }
      for (const h of view.hotspots.filter((x) => checkAll(x.visibleWhen, s))) { const rule = matchRule(h.rules, s); if (rule) act(rule.then, s); }
    }
    const ok = new Set(wins), walk = [...wins];
    while (walk.length) for (const p of parents.get(walk.pop()!) ?? []) if (!ok.has(p)) { ok.add(p); walk.push(p); }
    expect(wins.size, 'ways to win').toBeGreaterThan(0);
    expect([...nodes.keys()].filter((k) => !ok.has(k)).slice(0, 3), 'states with no way out').toEqual([]);
  });
});

/** A packed room next to its folder must open cleanly and hold exactly the same room. */
const zips = fs.readdirSync(ROOT).filter((f) => f.endsWith('.zip'));
describe.each(zips)('%s', (name) => {
  const slug = name.slice(0, -4), dir = `${ROOT}/${slug}`;
  it('imports with nothing missing and matches its folder', async () => {
    const { level, assets, notes } = await importZip(new Blob([fs.readFileSync(`${ROOT}/${name}`)]));
    const source = parseLevel(JSON.parse(fs.readFileSync(`${dir}/level.json`, 'utf8')));
    expect(notes).toEqual([]);
    expect(level).toEqual(source.ok && source.level);
    for (const [path, blob] of assets.files) expect(Buffer.from(await blob.arrayBuffer()).equals(fs.readFileSync(`${dir}/${path}`)), path).toBe(true);
  });
});
