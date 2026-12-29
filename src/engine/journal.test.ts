import { describe, expect, it } from 'vitest';
import { levelSchema, parseLevel } from '../types/level.schema';
import { pruneReferences } from './edit';
import { applyActions, check, hasJournal, initialPlay, knownPeople } from './logic';
import { mapAssets } from './refs';

const raw = {
  schemaVersion: 1, id: 'j', title: 'J', startView: 'a',
  views: [{ id: 'a', name: 'A', layers: [{ id: 'bg', name: 'bg', depth: 'background', src: 'a.png' }], hotspots: [{ id: 'h', label: 'H', polygon: [{ x: 0, y: 0 }, { x: 9, y: 0 }, { x: 9, y: 9 }], rules: [
    { id: '1', when: [{ type: 'clueFound', clueId: 'alibi' }], then: [{ type: 'winGame' }] }, { id: '2', when: [], then: [{ type: 'addClue', clueId: 'alibi' }, { type: 'addClue', clueId: 'mud', quiet: true }] }] }] }],
  journal: { people: [{ id: 'cook', name: 'The cook', portrait: 'c.png' }, { id: 'guest', name: 'The guest', known: false }], clues: [{ id: 'alibi', title: 'An alibi', text: 'I was asleep.', personId: 'guest', said: true }, { id: 'mud', title: 'Mud', text: 'On the stairs.', image: 'm.png' }] },
};
const level = levelSchema.parse(raw);

describe('journal', () => {
  it('writes each clue once, in order, without touching the old state', () => {
    const from = initialPlay(level), one = applyActions(level.views[0].hotspots[0].rules[1].then, from), two = applyActions(level.views[0].hotspots[0].rules[1].then, one.state);
    expect(from.journal).toEqual([]);
    expect(one.state.journal).toEqual(['alibi', 'mud']);
    expect(one.effects.clues).toEqual([{ id: 'alibi', quiet: false }, { id: 'mud', quiet: true }]);
    expect([two.state.journal, two.effects.clues]).toEqual([['alibi', 'mud'], []]);
    expect([from, one.state].map((s) => check({ type: 'clueFound', clueId: 'alibi' }, s))).toEqual([false, true]);
  });
  it('introduces people when a clue about them turns up', () => {
    const p = initialPlay(level);
    expect(knownPeople(level, p).map((x) => x.id)).toEqual(['cook']);
    expect(knownPeople(level, { ...p, journal: ['alibi'] }).map((x) => x.id)).toEqual(['cook', 'guest']);
  });
  it('is absent from rooms that do not use it', () => {
    const { journal: _, ...plain } = raw;
    expect([hasJournal(level), hasJournal(levelSchema.parse({ ...plain, views: [{ ...raw.views[0], hotspots: [] }] }))]).toEqual([true, false]);
  });
  it('explains broken references', () => {
    const r = parseLevel({ ...raw, journal: { people: [], clues: [raw.journal.clues[0], { id: 'x', title: 'X', text: 'x', said: true }] } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.map((e) => e.message)).toEqual(expect.arrayContaining(['No person called "guest"', 'Choose who said this', 'No clue called "mud"']));
  });
  it('stays valid when clues and people are deleted', () => {
    const l = structuredClone(level);
    l.journal.people = []; l.journal.clues = l.journal.clues.filter((c) => c.id !== 'mud');
    pruneReferences(l);
    expect(l.journal.clues[0]).toMatchObject({ said: false }); expect(l.journal.clues[0].personId).toBeUndefined();
    l.journal.clues = []; pruneReferences(l);
    expect(l.views[0].hotspots[0].rules).toEqual([{ id: '2', when: [], then: [] }]);
    expect(parseLevel(l).ok).toBe(true);
  });
  it('carries its pictures in the export', () => { const seen: string[] = []; mapAssets(level, (s) => { seen.push(s); return s; }); expect(seen).toEqual(expect.arrayContaining(['c.png', 'm.png'])); });
});
