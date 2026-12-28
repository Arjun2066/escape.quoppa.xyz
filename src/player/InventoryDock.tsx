import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { findCombination } from '../engine/logic';
import { useGameStore } from '../store/useGameStore';

export function InventoryDock() {
  const { level, assets, play, equip, inspect, combine, clickHotspot } = useGameStore();
  const [dragging, setDragging] = useState<string | null>(null);
  if (!level) return null;
  const items = play.inventory.map((i) => level.items.find((x) => x.id === i)!).filter(Boolean);
  const held = level.items.find((i) => i.id === play.equipped);

  const click = (id: string) => {
    // Holding one half of a recipe and clicking the other half joins them.
    if (play.equipped && play.equipped !== id && findCombination(level, play.equipped, id)) combine(play.equipped, id);
    else equip(id);
  };
  const drop = (id: string, x: number, y: number) => {
    setDragging(null);
    const under = document.elementsFromPoint(x, y);
    const other = under.map((e) => e.closest<HTMLElement>('[data-item]')?.dataset.item).find((o) => o && o !== id);
    if (other) return void combine(id, other);
    const hot = under.find((e) => e.hasAttribute('data-hotspot'));
    if (hot) {
      if (play.equipped !== id) equip(id);
      clickHotspot(hot.getAttribute('data-hotspot')!, { x: 50, y: 50 });
    }
  };
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2">
      <div className="glass pointer-events-auto flex min-h-[74px] items-center gap-2 rounded-xl p-2" data-testid="dock" role="toolbar" aria-label="Inventory">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((it) => {
            const on = play.equipped === it.id;
            return (
              <motion.div key={it.id} layout initial={{ scale: 0, y: -40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                className="group relative" data-item={it.id} style={{ zIndex: dragging === it.id ? 20 : 1 }}>
                <div className={`absolute inset-0 rounded-lg border transition-colors ${on ? 'border-brass bg-brass/18 shadow-[0_0_22px_-4px_#d99b26]' : 'border-line bg-raised/70 group-hover:border-brass/50'}`} />
                <motion.button drag dragSnapToOrigin dragElastic={1} dragMomentum={false} whileDrag={{ scale: 1.18, pointerEvents: 'none' }} whileHover={{ y: -2 }}
                  onDragStart={() => setDragging(it.id)}
                  onDragEnd={(e) => { const p = e as PointerEvent; drop(it.id, p.clientX, p.clientY); }}
                  onTap={() => dragging === null && click(it.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(it.id); } }}
                  aria-pressed={on} aria-label={on ? `Put away ${it.name}` : `Hold ${it.name}`} className="relative block size-[58px] cursor-grab touch-none rounded-lg p-1 active:cursor-grabbing">
                  <img src={assets.resolve(it.icon)} alt="" draggable={false} className="size-full object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,.7)]" />
                </motion.button>
                <button onClick={() => inspect(it.id)} aria-label={`Inspect ${it.name}`}
                  className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full border border-line bg-panel text-mist opacity-0 transition-opacity group-hover:opacity-100 hover:text-brass-lit focus-visible:opacity-100"><Search size={12} /></button>
                <span className="glass pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md px-2 py-1 text-xs whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100">{it.name}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {items.length === 0 && <span className="px-5 text-[13px] text-mist">Things you pick up are kept here</span>}
        {held && <span className="border-l border-line pr-3 pl-4 text-[13px] text-mist">Holding <b className="font-medium text-brass-lit">{held.name}</b></span>}
      </div>
    </div>
  );
}
