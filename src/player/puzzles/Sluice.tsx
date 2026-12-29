import { motion } from 'framer-motion';
import { useState } from 'react';
import { audio } from '../../audio/AudioManager';
import { turnGate } from '../../engine/solve';
import type { SluicePuzzle } from '../../types/level.schema';
import { Glyph, isGlyph } from '../../ui/Glyph';

const steps = (n: number) => `${n} ${n === 1 ? 'step' : 'steps'}`;

/** A stepped tank and the wheels that fill and empty it. */
export function Sluice({ puzzle, onSolve }: { puzzle: SluicePuzzle; onSolve: () => void }) {
  const [level, setLevel] = useState(puzzle.start), [say, setSay] = useState(''), [turns, setTurns] = useState<Record<string, number>>({}), [done, setDone] = useState(false);
  const turn = (id: string, label: string, change: number) => {
    if (done) return;
    audio.unlock();
    const next = turnGate(puzzle, level, change);
    if (next === null) { audio.ui('error'); setSay(change > 0 ? `${label} will not turn. The tank would overflow.` : `${label} will not turn. There is not enough water left.`); return; }
    audio.ui('drawer'); setTurns({ ...turns, [id]: (turns[id] ?? 0) + (change > 0 ? 1 : -1) }); setLevel(next);
    setSay(change > 0 ? `${label} lets ${steps(change)} of water in.` : `${label} lets ${steps(-change)} of water out.`);
    if (next === puzzle.goal) { setDone(true); window.setTimeout(() => audio.ui('success'), 900); window.setTimeout(onSolve, 1900); }
  };
  const pct = (n: number) => `${(n / puzzle.max) * 100}%`;
  return (
    <div className="glass w-[min(860px,calc(100vw-120px))] overflow-hidden rounded-2xl p-7 phone:w-[calc(100vw-16px)] phone:p-4 wide:w-[min(760px,calc(100vw-90px))]" data-testid="sluice-puzzle" data-level={level}>
      <h2 className="pr-10 font-display text-2xl font-bold text-ivory phone:text-xl">{puzzle.title}</h2>
      {puzzle.prompt && <p className="mt-1 pr-8 text-mist wide:text-[13px]">{puzzle.prompt}</p>}
      <div className="mt-5 grid grid-cols-[1fr_1fr] items-stretch gap-8 tall:grid-cols-1 tall:gap-4 wide:mt-2 wide:gap-5">
        <div className="relative h-[330px] overflow-hidden rounded-lg border border-line bg-[#0b0d0e] tall:h-[260px] wide:h-[calc(100dvh-150px)]" role="img" aria-label={`The water is at ${level}. It has to be at ${puzzle.goal}.`}>
          <div className="absolute inset-x-0 top-6 bottom-3">
            {Array.from({ length: puzzle.max }, (_, i) => { const w = 9 + ((puzzle.max - i) / puzzle.max) * 24; return <span key={i} className="absolute inset-x-0 flex justify-between" style={{ bottom: pct(i), height: pct(1) }}>{[0, 1].map((s) => <i key={s} className="h-full border-t border-[#a3957c]/50 bg-linear-to-b from-[#6f6554] to-[#4b4438]" style={{ width: `${w}%` }} />)}</span>; })}
            <motion.div className="absolute inset-x-0 bottom-0 border-t-2 border-[#9fd4cc] bg-linear-to-b from-[#2f7f82cc] to-[#0c3338e6]" initial={false} animate={{ height: pct(level) }} transition={{ type: 'spring', stiffness: 40, damping: 14 }} />
            <span className="absolute inset-x-0 border-t-2 border-dashed border-brass-lit" style={{ bottom: pct(puzzle.goal) }}><b className={`absolute left-1/2 -translate-x-1/2 rounded bg-obsidian/85 px-2 text-[13px] font-medium whitespace-nowrap text-brass-lit ${puzzle.goal === 0 ? 'bottom-1' : 'top-1'}`}>Bring it to {puzzle.goal}</b></span>
          </div>
          <span className="absolute top-2 left-3 rounded bg-obsidian/85 px-2 font-mono text-lg text-ivory">{level}<span className="text-[13px] text-mist"> of {puzzle.max}</span></span>
        </div>
        <div className="flex flex-col justify-between gap-4 wide:gap-2">
          <div className="flex justify-around gap-2">
            {puzzle.gates.map((g) => (
              <button key={g.id} data-gate={g.id} disabled={done} onClick={() => turn(g.id, g.label, g.change)} aria-label={`${g.label}: ${steps(Math.abs(g.change))} ${g.change > 0 ? 'in' : 'out'}`} className="group flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-lg p-1 text-center !opacity-100">
                <motion.span animate={{ rotate: (turns[g.id] ?? 0) * 90 }} transition={{ type: 'spring', stiffness: 90, damping: 13 }} className="relative grid aspect-square w-full max-w-24 place-items-center rounded-full border-[7px] border-[#a8792f] bg-[#3a2c18] shadow-[0_8px_18px_-8px_#000,inset_0_2px_8px_#000a] transition-[filter] group-hover:brightness-125 phone:max-w-18 wide:max-w-16">
                  {[0, 90, 180, 270].map((a) => <i key={a} className="absolute size-3 -translate-1/2 rounded-full bg-[#d8a654]" style={{ left: `${50 + 58 * Math.cos((a * Math.PI) / 180)}%`, top: `${50 + 58 * Math.sin((a * Math.PI) / 180)}%` }} />)}
                  <motion.span animate={{ rotate: (turns[g.id] ?? 0) * -90 }} transition={{ type: 'spring', stiffness: 90, damping: 13 }} className="text-[#f0cf8c]">{g.glyph && isGlyph(g.glyph) ? <Glyph name={g.glyph} size={40} /> : <b className="text-lg">{g.label[0]}</b>}</motion.span>
                </motion.span>
                <span className="mt-1 text-[14px] leading-tight font-medium text-ivory">{g.label}</span>
                <span className={`text-[13px] leading-tight ${g.change > 0 ? 'text-[#8fd0c8]' : 'text-[#e3b877]'}`}>{Math.abs(g.change)} {g.change > 0 ? 'in' : 'out'}</span>
              </button>
            ))}
          </div>
          <p className="min-h-11 text-center text-[14px] leading-snug text-ivory/85 wide:min-h-5 wide:text-[13px]" role="status">{done ? 'The water stops. Something opens.' : say || 'Turn a wheel and watch the water.'}</p>
          <button className="btn-line mx-auto" disabled={done || level === puzzle.start} onClick={() => { audio.ui('click'); setLevel(puzzle.start); setSay(`Back to ${puzzle.start}.`); }}>Put the water back</button>
        </div>
      </div>
    </div>
  );
}
