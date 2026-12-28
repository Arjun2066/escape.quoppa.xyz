import { describe, expect, it } from 'vitest';
import { levelSchema, parseLevel } from '../types/level.schema';
import { pruneReferences, uniqueId } from './edit';

describe('editing', () => {
  it('makes readable unique ids', () => { expect(uniqueId('Brass Key!', ['brass-key'])).toBe('brass-key-2'); expect(uniqueId('???', [])).toBe('item'); });
  it('keeps a room valid after an item is deleted', () => {
    const level = levelSchema.parse({
      schemaVersion: 1, id: 'l', title: 'L', startView: 'a', items: ['k', 'm', 'n'].map((id) => ({ id, name: id, icon: 'x' })),
      combinations: [{ id: 'c', ingredients: ['k', 'm'], result: 'n' }],
      views: [{ id: 'a', name: 'A', layers: [{ id: 'b', name: 'b', depth: 'background', src: 'x' }], hotspots: [{ id: 'h', label: 'H', polygon: [{ x: 0, y: 0 }, { x: 9, y: 0 }, { x: 9, y: 9 }], rules: [
        { id: '1', when: [{ type: 'itemEquipped', itemId: 'k' }], then: [{ type: 'winGame' }] }, { id: '2', when: [], then: [{ type: 'giveItem', itemId: 'k' }, { type: 'giveItem', itemId: 'm' }] }] }] }],
    });
    level.items = level.items.filter((i) => i.id !== 'k');
    const out = pruneReferences(level);
    expect(out.combinations).toEqual([]);
    // The guarded win must go, never become unconditional.
    expect(out.views[0].hotspots[0].rules).toEqual([{ id: '2', when: [], then: [{ type: 'giveItem', itemId: 'm' }] }]);
    expect(parseLevel(out).ok).toBe(true);
  });
});
