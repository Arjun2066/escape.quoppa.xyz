import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ClutterPuzzle } from '../../types/level.schema';
import type { AssetStore } from '../../engine/assets';
import { audio } from '../../audio/AudioManager';

export function Clutter({ puzzle, assets, found, onFind, onSolve }: { puzzle: ClutterPuzzle; assets: AssetStore; found: string[]; onFind: (id: string) => void; onSolve: () => void }) {
  const [miss, setMiss] = useState<{ x: number; y: number; k: number } | null>(null);
  const done = puzzle.targets.every((t) => found.includes(t.id));
  const solve = useRef(onSolve);
  solve.current = onSolve;
  useEffect(() => {
    if (!done) return;
    audio.ui('success');
    const t = window.setTimeout(() => solve.current(), 1100);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <div className="glass w-[min(1180px,calc(100vw-48px),calc((100vh-190px)*16/9))] overflow-hidden rounded-xl">
      <div className="relative aspect-video cursor-crosshair overflow-hidden"
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); audio.ui('click'); setMiss({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, k: Date.now() }); }}>
        <img src={assets.resolve(puzzle.image)} alt={puzzle.title} draggable={false} className="absolute inset-0 size-full object-cover" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {puzzle.targets.filter((t) => !found.includes(t.id)).map((t) => (
            <polygon key={t.id} data-target={t.id} points={t.polygon.map((p) => `${p.x},${p.y}`).join(' ')} fill="transparent"
              onClick={(e) => { e.stopPropagation(); audio.ui('pickup'); onFind(t.id); }} />
          ))}
        </svg>
        {puzzle.targets.filter((t) => found.includes(t.id)).map((t) => {
          const xs = t.polygon.map((p) => p.x), ys = t.polygon.map((p) => p.y), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
          return (
            <svg key={t.id} viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute overflow-visible" style={{ left: `${Math.min(...xs) - w * 0.15}%`, top: `${Math.min(...ys) - h * 0.15}%`, width: `${w * 1.3}%`, height: `${h * 1.3}%` }}>
              <motion.ellipse cx="50" cy="50" rx="49" ry="49" fill="rgba(217,155,38,.14)" stroke="#f3c871" strokeWidth="3" vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.55 }} />
            </svg>
          );
        })}
        {miss && <motion.i key={miss.k} className="pointer-events-none absolute size-8 -translate-1/2 rounded-full border border-white/60" style={{ left: `${miss.x}%`, top: `${miss.y}%` }} initial={{ scale: 0.3, opacity: 0.9 }} animate={{ scale: 1.4, opacity: 0 }} transition={{ duration: 0.5 }} />}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5">
        <p className="max-w-64 text-[13px] text-mist">{puzzle.prompt || `Find ${puzzle.targets.length} objects.`}</p>
        <ul className="flex flex-1 flex-wrap justify-end gap-x-5 gap-y-1.5">
          {puzzle.targets.map((t) => {
            const got = found.includes(t.id);
            return <li key={t.id} className={`flex items-center gap-1.5 text-[15px] transition-colors ${got ? 'text-brass/70 line-through' : 'text-ivory'}`}>{got && <Check size={15} />}{t.label}</li>;
          })}
        </ul>
      </div>
    </div>
  );
}
