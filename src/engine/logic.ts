import type { Action, Condition, FlagValue, Hint, Hotspot, Layer, LevelDefinition, Person, Rule } from '../types/level.schema';

/** Everything a playthrough changes. The level definition itself is never mutated. */
export interface PlayState {
  viewId: string;
  inventory: string[];
  equipped: string | null;
  flags: Record<string, FlagValue>;
  solved: string[];
  found: Record<string, string[]>;
  /** Clues in the order they were found. */
  journal: string[];
}

export interface Effects {
  dialogue: { text: string; speaker?: string }[];
  sounds: { src: string; volume?: number }[];
  gained: string[];
  clues: { id: string; quiet: boolean }[];
  openPuzzle: string | null;
  won: boolean;
}

export const initialPlay = (level: LevelDefinition): PlayState => ({
  viewId: level.startView, inventory: [], equipped: null, flags: { ...level.flags }, solved: [], found: {}, journal: [],
});

export function check(c: Condition, s: PlayState): boolean {
  switch (c.type) {
    case 'hasItem': return s.inventory.includes(c.itemId);
    case 'notHasItem': return !s.inventory.includes(c.itemId);
    case 'itemEquipped': return s.equipped === c.itemId && s.inventory.includes(c.itemId);
    // A flag nobody has set yet counts as false, so "is false" works without declaring it.
    case 'flagEquals': return (s.flags[c.flag] ?? false) === c.value;
    case 'puzzleSolved': return s.solved.includes(c.puzzleId);
    case 'clueFound': return s.journal.includes(c.clueId);
  }
}
export const checkAll = (list: Condition[], s: PlayState) => list.every((c) => check(c, s));
export const matchRule = (rules: Rule[], s: PlayState) => rules.find((r) => checkAll(r.when, s));
export const isHotspotActive = (h: Hotspot, s: PlayState) => checkAll(h.visibleWhen, s);

export function resolveLayer(layer: Layer, s: PlayState) {
  const st = layer.states.find((x) => checkAll(x.when, s));
  return { src: st?.src ?? layer.src, opacity: st?.opacity ?? layer.opacity, visible: st?.visible ?? layer.visible };
}

export function applyActions(actions: Action[], state: PlayState): { state: PlayState; effects: Effects } {
  const s: PlayState = { ...state, inventory: [...state.inventory], flags: { ...state.flags }, journal: [...state.journal] };
  const effects: Effects = { dialogue: [], sounds: [], gained: [], clues: [], openPuzzle: null, won: false };
  for (const a of actions) {
    switch (a.type) {
      case 'giveItem':
        if (!s.inventory.includes(a.itemId)) { s.inventory.push(a.itemId); effects.gained.push(a.itemId); }
        break;
      case 'consumeItem':
        s.inventory = s.inventory.filter((i) => i !== a.itemId);
        if (s.equipped === a.itemId) s.equipped = null;
        break;
      case 'setFlag': s.flags[a.flag] = a.value; break;
      case 'navigateToView': s.viewId = a.viewId; break;
      case 'openPuzzle': effects.openPuzzle = a.puzzleId; break;
      case 'showDialogue': effects.dialogue.push({ text: a.text, speaker: a.speaker }); break;
      case 'playSound': effects.sounds.push({ src: a.src, volume: a.volume }); break;
      case 'addClue':
        if (!s.journal.includes(a.clueId)) { s.journal.push(a.clueId); effects.clues.push({ id: a.clueId, quiet: !!a.quiet }); }
        break;
      case 'winGame': effects.won = true; break;
    }
  }
  return { state: s, effects };
}

export const findCombination = (level: LevelDefinition, a: string, b: string) =>
  level.combinations.find(({ ingredients: [x, y] }) => (x === a && y === b) || (x === b && y === a));

export const currentHint = (level: LevelDefinition, s: PlayState): Hint | undefined =>
  level.hints.find((h) => !s.flags[h.requiredFlagNotSet] && checkAll(h.when, s));

/** Everyone the journal should list by now. */
export const knownPeople = (level: LevelDefinition, s: PlayState): Person[] =>
  level.journal.people.filter((p) => p.known || level.journal.clues.some((c) => c.personId === p.id && s.journal.includes(c.id)));
export const hasJournal = (level: LevelDefinition) => level.journal.people.length + level.journal.clues.length > 0;

export const formatTime = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
