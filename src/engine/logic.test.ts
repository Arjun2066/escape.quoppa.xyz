import { describe, expect, it } from 'vitest';
import { applyActions, check, currentHint, findCombination, formatTime, initialPlay, matchRule, resolveLayer } from './logic';
import { parseLevel, type LevelDefinition } from '../types/level.schema';

const raw = {
  schemaVersion: 1, id: 't', title: 'T', startView: 'a',
  items: ['x', 'y', 'z'].map((id) => ({ id, name: id, icon: 'i.png' })),
  combinations: [{ id: 'c', ingredients: ['x', 'y'], result: 'z' }],
  views: [{ id: 'a', name: 'A', layers: [{ id: 'bg', name: 'bg', depth: 'background', src: 'a.png', states: [{ when: [{ type: 'flagEquals', flag: 'open', value: true }], src: 'b.png' }] }] }],
  hints: [
    { id: 'h1', requiredFlagNotSet: 'one', nudgeText: 'n', explicitSolutionText: 's' },
    { id: 'h2', requiredFlagNotSet: 'two', nudgeText: 'n', explicitSolutionText: 's' },
  ],
};
const parsed = parseLevel(raw);
const level = (parsed as { level: LevelDefinition }).level;

describe('level schema', () => {
  it('fills in defaults', () => { expect(parsed.ok).toBe(true); expect(level.views[0].layers[0].parallax).toBe(8); });
  it('names the broken reference', () => {
    const r = parseLevel({ ...raw, startView: 'nope', combinations: [{ id: 'c', ingredients: ['x', 'ghost'], result: 'z' }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.map((e) => e.message)).toEqual(expect.arrayContaining(['No view called "nope"', 'No item called "ghost"']));
  });
  it('rejects a dial whose answer is not on the ring', () => {
    const r = parseLevel({ ...raw, puzzles: [{ id: 'd', type: 'dial', title: 'd', rings: [['a', 'b'], ['a', 'b'], ['a', 'b']], solution: ['a', 'b', 'q'] }] });
    expect(r.ok).toBe(false);
  });
});
describe('logic', () => {
  const s = initialPlay(level);
  it('treats unset flags as false', () => expect(check({ type: 'flagEquals', flag: 'new', value: false }, s)).toBe(true));
  it('applies actions without mutating', () => {
    const r = applyActions([{ type: 'giveItem', itemId: 'x' }, { type: 'giveItem', itemId: 'x' }, { type: 'setFlag', flag: 'open', value: true }], s);
    expect(r.state.inventory).toEqual(['x']); expect(r.effects.gained).toEqual(['x']); expect(s.inventory).toEqual([]);
    expect(resolveLayer(level.views[0].layers[0], r.state).src).toBe('b.png');
  });
  it('drops an equipped item when it is consumed', () =>
    expect(applyActions([{ type: 'consumeItem', itemId: 'x' }], { ...s, inventory: ['x'], equipped: 'x' }).state.equipped).toBeNull());
  it('takes the first matching rule', () =>
    expect(matchRule([{ id: '1', when: [{ type: 'hasItem', itemId: 'x' }], then: [] }, { id: '2', when: [], then: [] }], s)?.id).toBe('2'));
  it('combines in either order', () => { expect(findCombination(level, 'y', 'x')?.result).toBe('z'); expect(findCombination(level, 'x', 'z')).toBeUndefined(); });
  it('offers the first unmet hint', () => expect(currentHint(level, { ...s, flags: { one: true } })?.id).toBe('h2'));
  it('formats time', () => expect(formatTime(125_900)).toBe('02:05'));
});
