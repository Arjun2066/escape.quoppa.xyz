import { describe, expect, it } from 'vitest';
import { parseLevel, type LevelDefinition } from '../types/level.schema';
import { applyActions, hasScares, initialPlay, strike } from './logic';
import { allFlags, pruneReferences } from './edit';
import { mapAssets } from './refs';

const view = (id: string, extra = {}) => ({ id, name: id, layers: [{ id: 'bg', name: 'Wall', depth: 'background', src: 'assets/images/a.svg' }], ...extra });
const raw = {
  schemaVersion: 1, id: 'house', title: 'House', startView: 'hall',
  views: [view('hall'), view('gate', { onEnter: [
    { id: 'r1', when: [{ type: 'flagEquals', flag: 'seen', value: true }], then: [{ type: 'setFlag', flag: 'turned', value: true }, { type: 'scare', image: 'assets/images/b.webp', sound: 'assets/audio/c.mp3' }] },
    { id: 'r2', then: [{ type: 'setFlag', flag: 'seen', value: true }] }] })],
  puzzles: [{ id: 'stones', type: 'tones', title: 'Stones', pillars: [{ id: 'a', label: 'A', hz: 200 }, { id: 'b', label: 'B', hz: 300 }, { id: 'c', label: 'C', hz: 400 }], solution: ['a', 'b', 'c'] }],
};
const level = (() => { const r = parseLevel(raw); if (!r.ok) throw new Error(JSON.stringify(r.errors)); return r.level as LevelDefinition; })();
const go = (viewId: string) => [{ type: 'navigateToView' as const, viewId }];

describe('coming into a view', () => {
  it('changes things when the player comes back, and not at the start', () => {
    const start = initialPlay(level);
    expect(start.flags).toEqual({});
    const once = applyActions(go('gate'), start, level).state, away = applyActions(go('hall'), once, level).state;
    expect(once.flags).toEqual({ seen: true });
    const again = applyActions(go('gate'), away, level);
    expect(again.state.flags.turned).toBe(true);
    expect(again.effects.scare).toEqual({ image: 'assets/images/b.webp', sound: 'assets/audio/c.mp3', seconds: 1.6 });
  });
  it('does not run for somebody already standing there', () => {
    const once = applyActions(go('gate'), initialPlay(level), level).state;
    expect(applyActions(go('gate'), once, level).state.flags.turned).toBeUndefined();
  });
  it('is checked, listed and packed like any other rule', () => {
    expect(allFlags(level)).toEqual(['seen', 'turned']);
    expect(hasScares(level)).toBe(true);
    const seen: string[] = [];
    mapAssets(level, (s) => { seen.push(s); return s; });
    expect(seen).toEqual(expect.arrayContaining(['assets/images/b.webp', 'assets/audio/c.mp3']));
    const bad = structuredClone(raw); (bad.views[1] as unknown as { onEnter: unknown[] }).onEnter.push({ id: 'r3', then: go('nowhere') });
    expect(parseLevel(bad).ok).toBe(false);
    const cut = structuredClone(level); cut.views[1].onEnter.push({ id: 'r3', when: [{ type: 'hasItem', itemId: 'gone' }], then: [] });
    expect(pruneReferences(cut).views[1].onEnter).toHaveLength(2);
  });
});
describe('striking stones in order', () => {
  const tune = ['a', 'b', 'a', 'c'], play = (s: string) => [...s].reduce<string[]>((x, id) => strike(tune, x, id), []);
  it('counts what is right so far', () => { expect(play('ab')).toEqual(['a', 'b']); expect(play('abac')).toEqual(tune); });
  it('starts again after a wrong one, keeping what still fits', () => { expect(play('abb')).toEqual([]); expect(play('aa')).toEqual(['a']); expect(play('ababac')).toEqual(tune); });
  it('needs every stone in the tune to exist', () => { const bad = structuredClone(raw); bad.puzzles[0].solution = ['a', 'b', 'z']; expect(parseLevel(bad).ok).toBe(false); });
});
