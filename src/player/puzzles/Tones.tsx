import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { audio } from '../../audio/AudioManager';
import { strike } from '../../engine/logic';
import type { TonesPuzzle } from '../../types/level.schema';

/** Stones to strike in order. A low note spreads a few wide ripples in the water, a high one many close together. */
export function Tones({ puzzle, onSolve }: { puzzle: TonesPuzzle; onSolve: () => void }) {
  const [struck, setStruck] = useState<string[]>([]), [rings, setRings] = useState<{ key: number; id: string }>(), [done, setDone] = useState(false), [lost, setLost] = useState(false);
  const count = useRef(0);
  const order = [...puzzle.pillars].sort((a, b) => a.hz - b.hz).map((p) => p.id);
  const hit = (id: string, hz: number) => {
    if (done) return;
    audio.unlock(); audio.tone(hz);
    const next = strike(puzzle.solution, struck, id);
    setRings({ key: ++count.current, id }); setStruck(next); setLost(next.length <= struck.length);
    if (next.length === puzzle.solution.length) { setDone(true); window.setTimeout(() => audio.ui('success'), 700); window.setTimeout(onSolve, 1700); }
  };
  return (
    <div className="glass w-[min(860px,calc(100vw-120px))] overflow-hidden rounded-2xl phone:w-[calc(100vw-16px)] wide:w-[min(760px,calc(100vw-90px))]" data-testid="tones-puzzle">
      <div className="px-8 pt-6 text-center phone:px-4 phone:pt-4 wide:pt-2">
        <h2 className="font-display text-2xl font-bold text-ivory phone:text-xl">{puzzle.title}</h2>
        {puzzle.prompt && <p className="mx-auto mt-1 max-w-lg text-mist wide:text-[13px]">{puzzle.prompt}</p>}
      </div>
      <div className="relative mt-4 flex h-[340px] items-end justify-evenly px-6 pb-16 phone:px-1 tall:h-[320px] wide:mt-1 wide:h-[calc(100dvh-150px)] wide:pb-12" style={{ background: 'linear-gradient(#0a0d11, #12171a 62%, #0b1c1d 62%, #061011)' }}>
        {puzzle.pillars.map((p) => {
          const rank = order.indexOf(p.id), lit = rings?.id === p.id, many = 2 + rank;
          return (
            <button key={p.id} data-pillar={p.id} aria-label={`Strike ${p.label}`} onClick={() => hit(p.id, p.hz)} className="group relative flex h-full min-w-11 flex-1 flex-col items-center justify-end outline-offset-4">
              <motion.span key={lit ? `s${rings.key}` : 's'} animate={lit ? { x: [0, 2.5, -2, 1, 0] } : {}} transition={{ duration: 0.35 }} className="relative z-10 block h-[94%] rounded-t-sm border-x border-black/60 transition-[filter] group-hover:brightness-125"
                style={{ width: `${26 + p.size * 46}%`, maxWidth: 22 + p.size * 74, background: `linear-gradient(90deg, #1b1a18, ${lit ? '#a68a5e' : '#6d6455'} 38%, #3a352d 72%, #141210)`, boxShadow: lit ? '0 0 34px #ffc46a55' : 'none' }}>
                <i className="absolute inset-x-[-9%] top-0 h-4 rounded-sm bg-[#4a4439]" /><i className="absolute inset-x-[-9%] bottom-0 h-3 rounded-sm bg-[#38332b]" /><i className="absolute inset-x-0 top-1/3 h-1 bg-black/40" /><i className="absolute inset-x-0 top-1/2 h-1 bg-black/40" />
              </motion.span>
              <AnimatePresence>
                {lit && Array.from({ length: many }, (_, i) => (
                  <motion.span key={`${rings.key}-${i}`} aria-hidden className="pointer-events-none absolute bottom-[-14px] left-1/2 h-7 rounded-[50%] border border-[#bfe0d8]" style={{ x: '-50%' }}
                    initial={{ width: 10, opacity: 0.9 }} animate={{ width: 190 - rank * 14, opacity: 0 }} transition={{ duration: 2.1 - rank * 0.22, delay: i * (0.34 - rank * 0.05), ease: 'easeOut' }} />
                ))}
              </AnimatePresence>
              <span className="absolute bottom-[-44px] text-center text-[13px] leading-tight text-ivory/80 phone:text-[12px] wide:bottom-[-34px]">{p.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-2.5 py-4 wide:py-2" role="status" aria-label={done ? 'The stones answer' : `${struck.length} of ${puzzle.solution.length} right so far`}>
        {puzzle.solution.map((_, i) => <i key={i} className={`size-3 rounded-full border border-brass/60 transition-colors ${i < struck.length ? 'bg-brass-lit' : ''}`} />)}
        <span className="ml-3 text-[13px] text-mist">{done ? 'The stone goes on humming.' : lost ? 'The hum stops. Not that one.' : 'Strike a stone and watch the water.'}</span>
      </div>
    </div>
  );
}
