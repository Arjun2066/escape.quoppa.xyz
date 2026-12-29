import { animate, motion, useAnimationControls, useMotionValue, useTransform } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DialPuzzle } from '../../types/level.schema';
import { audio } from '../../audio/AudioManager';
import { Glyph } from '../../ui/Glyph';

const FACE = 92;
const mod = (n: number, m: number) => ((n % m) + m) % m;

export function Dial({ puzzle, onSolve }: { puzzle: DialPuzzle; onSolve: () => void }) {
  // Unbounded step counts, so rings always roll the short way round.
  const [steps, setSteps] = useState(() => puzzle.rings.map((ring, i) => {
    const start = (i * 2 + 1) % ring.length;
    return ring[start] === puzzle.solution[i] ? start + 1 : start;
  }));
  const [open, setOpen] = useState(false);
  const shake = useAnimationControls();
  const turn = (i: number, by: number) => { if (open) return; audio.ui('detent'); setSteps((s) => s.map((v, k) => (k === i ? v + by : v))); };
  const pull = () => {
    if (puzzle.rings.every((ring, i) => ring[mod(steps[i], ring.length)] === puzzle.solution[i])) {
      setOpen(true); audio.ui('success'); window.setTimeout(onSolve, 1300);
    } else { audio.ui('error'); void shake.start({ x: [0, 14, -10, 6, 0], transition: { duration: 0.4 } }); }
  };
  return (
    <div className="flex flex-col items-center px-4 py-2 phone:py-4">
      <h2 className="font-display text-2xl font-bold text-ivory">{puzzle.title}</h2>
      {puzzle.prompt && <p className="mt-1 max-w-md text-center text-mist">{puzzle.prompt}</p>}
      <motion.div animate={shake} className="mt-7 flex items-center phone:mt-3">
        <motion.div animate={{ x: open ? -46 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}><Cap /></motion.div>
        <div className="relative z-10 flex">
          {puzzle.rings.map((ring, i) => <Ring key={i} index={i} ring={ring} step={steps[i]} onTurn={(by) => turn(i, by)} lit={open} />)}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[92px] -translate-y-1/2 border-y-2 border-brass-lit/70 shadow-[0_0_24px_#d99b2633]" />
        </div>
        <motion.div animate={{ x: open ? 46 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}><Cap flip /></motion.div>
      </motion.div>
      <button className="btn-brass mt-7 h-11 px-6 text-sm phone:mt-3" onClick={pull} disabled={open}>{open ? 'It slides apart' : 'Pull the cylinder'}</button>
      <p className="mt-3 text-[13px] text-mist wide:hidden">Drag or scroll a ring to turn it. Line the symbols up between the two bars.</p>
    </div>
  );
}

function Ring({ index, ring, step, onTurn, lit }: { index: number; ring: string[]; step: number; onTurn: (by: number) => void; lit: boolean }) {
  // Repeat short rings so the drum always closes into a full cylinder.
  const reps = Math.max(1, Math.ceil(8 / ring.length)), n = ring.length * reps, ang = 360 / n, radius = FACE / 2 / Math.tan(Math.PI / n);
  const rot = useMotionValue(step * ang);
  useEffect(() => { const c = animate(rot, step * ang, { type: 'spring', stiffness: 260, damping: 20 }); return () => c.stop(); }, [step, ang, rot]);
  const el = useRef<HTMLDivElement>(null), turnRef = useRef(onTurn), drag = useRef<number | null>(null), wheelAt = useRef(0);
  turnRef.current = onTurn;
  useEffect(() => {
    const node = el.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); if (e.timeStamp - wheelAt.current < 110 || Math.abs(e.deltaY) < 4) return; wheelAt.current = e.timeStamp; turnRef.current(e.deltaY > 0 ? 1 : -1); };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, []);
  const symbol = ring[mod(step, ring.length)];
  return (
    <div className="flex flex-col items-center gap-2">
      <button className="icon-btn" aria-label={`Ring ${index + 1} up`} data-ring-up={index} onClick={() => onTurn(1)}><ChevronUp size={20} /></button>
      <div ref={el} role="spinbutton" tabIndex={0} aria-label={`Ring ${index + 1}`} aria-valuenow={mod(step, ring.length)} aria-valuetext={symbol} data-ring={index} data-symbol={symbol}
        onKeyDown={(e) => { if (e.key === 'ArrowUp') { e.preventDefault(); onTurn(1); } if (e.key === 'ArrowDown') { e.preventDefault(); onTurn(-1); } }}
        onPointerDown={(e) => { drag.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current === null) return; const d = drag.current - e.clientY; if (Math.abs(d) > 46) { onTurn(d > 0 ? 1 : -1); drag.current = e.clientY; } }}
        onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
        className="relative h-[250px] w-[104px] cursor-ns-resize touch-none overflow-hidden border-x-[5px] border-[#8f641f] bg-[#1c1006]" style={{ perspective: 900 }}>
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ z: -radius, rotateX: rot }}>
          {Array.from({ length: n }, (_, i) => <Face key={i} i={i} ang={ang} radius={radius} symbol={ring[i % ring.length]} lit={lit && i === mod(step, n)} rot={rot} />)}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0a0502f2,transparent_32%,#ffdf9a14_48%,transparent_62%,#0a0502f2)]" />
      </div>
      <button className="icon-btn" aria-label={`Ring ${index + 1} down`} data-ring-down={index} onClick={() => onTurn(-1)}><ChevronDown size={20} /></button>
    </div>
  );
}

function Face({ i, ang, radius, symbol, lit, rot }: { i: number; ang: number; radius: number; symbol: string; lit: boolean; rot: ReturnType<typeof useMotionValue<number>> }) {
  const opacity = useTransform(rot, (r: number) => Math.max(0, Math.cos(((r - i * ang) * Math.PI) / 180)));
  return (
    <motion.div className="absolute inset-x-0 grid place-items-center border-y border-black/70 bg-[linear-gradient(90deg,#5c3d15,#b17d31_45%,#6b4718)] [backface-visibility:hidden]"
      style={{ height: FACE, top: `calc(50% - ${FACE / 2}px)`, transform: `rotateX(${-i * ang}deg) translateZ(${radius}px)`, opacity }}>
      <span className={lit ? 'text-[#fff3cf] drop-shadow-[0_0_12px_#ffc65c]' : 'text-[#241304] drop-shadow-[0_1px_0_#e9bd6c]'}><Glyph name={symbol} size={50} /></span>
    </motion.div>
  );
}

function Cap({ flip }: { flip?: boolean }) {
  return (
    <div className={`flex items-center tall:hidden ${flip ? 'flex-row-reverse' : ''}`}>
      <i className="brass-tube h-12 w-4 rounded-l-full" /><i className="brass-tube h-40 w-5 rounded-sm" /><i className="brass-tube h-[190px] w-12 opacity-90 brightness-75" /><i className="brass-tube h-[236px] w-5 rounded-sm" />
    </div>
  );
}
