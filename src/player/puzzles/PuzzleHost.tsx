import { AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { Modal } from '../../ui/Modal';
import { Clutter } from './Clutter';
import { Dial } from './Dial';
import { Keypad } from './Keypad';
import { Note } from './Note';

export function PuzzleHost() {
  const { level, activePuzzle, assets, play, solvePuzzle, closePuzzle, markFound } = useGameStore();
  const p = level?.puzzles.find((x) => x.id === activePuzzle);
  const solve = () => p && solvePuzzle(p.id);
  return (
    <AnimatePresence>
      {p && (
        // Reading a note to the end is what "solves" it, so closing one counts.
        <Modal key={p.id} label={p.title} bare={p.type !== 'dial'} className={p.type === 'dial' ? 'px-8 py-7' : ''} onClose={p.type === 'note' ? solve : closePuzzle}>
          {p.type === 'keypad' && <Keypad puzzle={p} onSolve={solve} />}
          {p.type === 'dial' && <Dial puzzle={p} onSolve={solve} />}
          {p.type === 'note' && <Note puzzle={p} assets={assets} onDone={solve} />}
          {p.type === 'clutter' && <Clutter puzzle={p} assets={assets} found={play.found[p.id] ?? []} onFind={(t) => markFound(p.id, t)} onSolve={solve} />}
        </Modal>
      )}
    </AnimatePresence>
  );
}
