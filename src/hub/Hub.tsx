import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, FolderOpen, PencilRuler, Play, WandSparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { audio } from '../audio/AudioManager';
import { createBlankRoom } from '../engine/blank';
import { ImportError, importJson, importZip, type Imported } from '../engine/bundle';
import { FLAGSHIP, loadBundledLevel } from '../engine/library';
import { initialPlay } from '../engine/logic';
import type { AssetStore } from '../engine/assets';
import type { LevelDefinition } from '../types/level.schema';
import { Stage } from '../player/Stage';
import { useGameStore } from '../store/useGameStore';
import { Diagnostics, type Problem } from '../ui/Diagnostics';
import { Modal } from '../ui/Modal';
import { Architect } from './Architect';

type Loaded = { level: LevelDefinition; assets: AssetStore };

export function Hub() {
  const loadLevel = useGameStore((s) => s.loadLevel);
  const [flagship, setFlagship] = useState<Loaded | null>(null);
  const [architect, setArchitect] = useState(false);
  const [ready, setReady] = useState<Imported | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null), depth = useRef(0);

  const fail = (e: unknown) => setProblem({ message: (e as Error).message, details: e instanceof ImportError ? e.details : [] });
  useEffect(() => { loadBundledLevel(FLAGSHIP).then(setFlagship, fail); }, []);

  const enter = ({ level, assets }: Loaded, mode: 'play' | 'edit') => { audio.unlock(); audio.ui('drawer'); loadLevel(level, assets, mode); };
  const openFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { setReady(/\.json$/i.test(f.name) ? importJson(await f.text()) : await importZip(f)); } catch (e) { fail(e); } finally { setBusy(false); }
  };

  const backdrop = useMemo(() => {
    const v = flagship?.level.views[0];
    return v && { ...v, hotspots: [], lighting: { ...v.lighting, vignette: 0.35, dust: 1 } };
  }, [flagship]);
  const play = useMemo(() => (flagship ? initialPlay(flagship.level) : null), [flagship]);

  return (
    <main className="relative h-full overflow-y-auto overflow-x-hidden bg-obsidian"
      onDragEnter={(e) => { e.preventDefault(); depth.current++; setOver(true); }} onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } }}
      onDrop={(e) => { e.preventDefault(); depth.current = 0; setOver(false); void openFile(e.dataTransfer.files[0]); }}>
      <motion.div className="hub-stage fixed inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: flagship ? 1 : 0, scale: flagship ? 1 : 1.06 }} transition={{ duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}>
        {flagship && backdrop && play && <Stage cover view={backdrop} play={play} assets={flagship.assets} />}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#07080bf2_0%,#07080bc7_30%,#07080b33_62%,#07080b8c),linear-gradient(0deg,#07080bf5_0%,transparent_46%)]" />
      </motion.div>

      <div className="pointer-events-none relative z-10 flex min-h-full flex-col justify-between gap-10 p-8 lg:px-14 lg:py-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <header className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-9" />
          <span className="font-display text-lg font-bold">EscapeCraft Studio</span>
        </header>

        <section className="max-w-[640px]">
          <h1 className="font-display text-[clamp(44px,5.4vw,92px)] leading-[1.02] font-bold text-ivory [text-shadow:0_4px_40px_#000]">The Clockmaker's Study</h1>
          <p className="mt-6 max-w-[500px] font-note text-[clamp(18px,1.35vw,23px)] leading-[1.5] text-ivory/85">{flagship?.level.description ?? 'Lighting the lamps…'}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button className="btn-brass h-12 px-6 text-[15px]" disabled={!flagship} onClick={() => flagship && enter(flagship, 'play')}><Play size={17} fill="currentColor" />Enter the study</button>
            <button className="btn h-12 border border-ivory/20 bg-black/35 px-5 text-[15px] backdrop-blur hover:border-brass hover:text-brass-lit" disabled={!flagship} onClick={() => flagship && enter(flagship, 'edit')}>See how it's built</button>
            <span className="ml-2 text-ivory/70">About {flagship?.level.estimatedMinutes ?? 10} minutes, best with sound</span>
          </div>
        </section>

        <footer>
          <nav aria-label="Make or open a room" className="glass pointer-events-auto grid overflow-hidden rounded-xl md:grid-cols-3 md:divide-x md:divide-line/70">
            <Tool icon={<PencilRuler />} title="Create New Room" text="Start with four walls and a door. Draw the rest." onClick={() => enter(createBlankRoom(), 'edit')} />
            <Tool icon={<WandSparkles />} title="AI Level Architect" text="Turn an idea into a playable room with any chat assistant." onClick={() => setArchitect(true)} />
            <Tool icon={<FolderOpen />} title={busy ? 'Unpacking…' : 'Open a Room'} text="Drop a .zip anywhere on this page, or choose a file." onClick={() => picker.current?.click()} />
          </nav>
          <input ref={picker} data-testid="zip-input" type="file" hidden accept=".zip,.json,application/zip,application/json" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void openFile(f); }} />
          <p className="mt-4 text-[13px] text-mist">Everything runs in your browser. Rooms you open are never uploaded. <a href="/credits.txt" target="_blank" rel="noreferrer" className="text-ivory underline decoration-line underline-offset-4 hover:decoration-brass">Art and sound credits</a></p>
        </footer>
      </div>

      <AnimatePresence>
        {over && <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-sm"><p className="rounded-2xl border-2 border-dashed border-brass px-16 py-14 font-display text-3xl font-bold text-brass-lit">Drop the room here</p></motion.div>}
        {architect && <Architect key="ai" onClose={() => setArchitect(false)} onReady={(r) => { setArchitect(false); setReady(r); }} />}
        {problem && (
          <Modal key="err" label="This room could not be opened" onClose={() => setProblem(null)} className="w-[560px] max-w-full p-8">
            <h2 className="mb-4 font-display text-xl font-bold">This room could not be opened</h2>
            <Diagnostics problem={problem} />
          </Modal>
        )}
        {ready && (
          <Modal key="ready" label={ready.level.title} onClose={() => { ready.assets.dispose(); setReady(null); }} className="w-[560px] max-w-full overflow-hidden">
            <img src={ready.assets.resolve(ready.level.cover ?? ready.level.views[0].layers[0].src)} alt="" className="h-52 w-full object-cover" />
            <div className="p-7">
              <h2 className="font-display text-2xl font-bold">{ready.level.title}</h2>
              {ready.level.description && <p className="mt-2 line-clamp-4 text-ivory/80">{ready.level.description}</p>}
              <p className="mt-3 text-[13px] text-mist">{count(ready.level.views.length, 'view')}, {count(ready.level.puzzles.length, 'puzzle')}, {count(ready.level.items.length, 'item')}. {ready.notes.join(' ')}</p>
              <div className="mt-6 flex gap-2"><button className="btn-brass h-10" onClick={() => enter(ready, 'play')}><Play size={16} fill="currentColor" />Play</button><button className="btn-line h-10" onClick={() => enter(ready, 'edit')}>Open in the editor</button></div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Tool({ icon, title, text, onClick }: { icon: ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group flex items-start gap-4 px-6 py-5 text-left transition-colors hover:bg-brass/10 focus-visible:-outline-offset-2 max-md:border-b max-md:border-line/70">
      <span className="mt-0.5 text-brass [&>svg]:size-6">{icon}</span>
      <span className="flex-1"><b className="block text-[15px] font-semibold text-ivory">{title}</b><span className="mt-0.5 block text-[13px] text-mist">{text}</span></span>
      <ArrowUpRight size={18} className="text-mist transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brass-lit" />
    </button>
  );
}
