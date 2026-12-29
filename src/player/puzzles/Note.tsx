import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { NotePuzzle } from '../../types/level.schema';
import { audio } from '../../audio/AudioManager';
import type { AssetStore } from '../../engine/assets';
import { Glyph } from '../../ui/Glyph';
import { stains } from '../../ui/stains';

export function Note({ puzzle, assets, onDone }: { puzzle: NotePuzzle; assets: AssetStore; onDone: () => void }) {
  const [[page, dir], setPage] = useState([0, 1]);
  const last = puzzle.pages.length - 1;
  const go = (d: number) => setPage(([p]) => { const n = Math.min(last, Math.max(0, p + d)); if (n !== p) audio.ui('page'); return [n, d]; });
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });
  const p = puzzle.pages[page], typed = puzzle.style === 'typewriter';
  return (
    <div className="flex flex-col items-center gap-4 phone:gap-2">
      <div className="relative h-[min(620px,calc(100vh-150px))] w-[min(500px,90vw)] wide:h-[calc(100dvh-72px)] wide:w-[min(640px,calc(100vw-130px))]" style={{ perspective: 1800 }}>
        <div className="paper absolute inset-0 translate-x-2 translate-y-2 rotate-[.8deg] rounded-r-md brightness-75" />
        <div className="paper absolute inset-0 translate-x-1 translate-y-1 rounded-r-md brightness-90" />
        <AnimatePresence initial={false} custom={dir}>
          <motion.article key={page} custom={dir}
            variants={{
              enter: (d: number) => (d > 0 ? { rotateY: 0, zIndex: 0 } : { rotateY: -165, zIndex: 2 }),
              show: { rotateY: 0, zIndex: 1 },
              exit: (d: number) => (d > 0 ? { rotateY: -165, zIndex: 2 } : { rotateY: 0, zIndex: 0 }),
            }}
            initial="enter" animate="show" exit="exit" transition={{ duration: 0.62, ease: [0.45, 0.05, 0.3, 1] }}
            style={stains(`${puzzle.id}-${page}`, p.body.length < 260 && !p.image)} className={`paper absolute inset-0 origin-left overflow-y-auto rounded-r-md px-11 py-9 phone:px-6 phone:py-6 [backface-visibility:hidden] ${typed ? 'font-mono text-sm' : 'font-hand text-[19.5px]'}`}>
            {p.heading && <h2 className={`mb-3 text-[#3b2110] ${typed ? 'text-base font-semibold' : 'text-[27px] leading-tight'}`}>{p.heading}</h2>}
            {p.image && <img src={assets.resolve(p.image)} alt="" className="mb-3 max-h-52 w-full rounded-sm object-cover sepia-[.5]" />}
            <div className={`${typed ? 'leading-[1.62]' : 'leading-[1.3]'} whitespace-pre-wrap text-[#40281a]`}>{p.body}</div>
            {p.glyph && <div className="mt-6 flex justify-center gap-7 text-[#6d3a1c]">{p.glyph.split(',').map((g) => <Glyph key={g} name={g.trim()} size={46} />)}</div>}
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="glass flex items-center gap-1 rounded-lg p-1">
        <button className="icon-btn" onClick={() => go(-1)} disabled={page === 0} aria-label="Previous page"><ChevronLeft size={18} /></button>
        <span className="min-w-20 text-center text-[13px] text-mist tabular-nums">Page {page + 1} of {last + 1}</span>
        <button className="icon-btn" onClick={() => go(1)} disabled={page === last} aria-label="Next page"><ChevronRight size={18} /></button>
        <button className="btn-quiet" onClick={onDone}>Put it down</button>
      </div>
    </div>
  );
}
