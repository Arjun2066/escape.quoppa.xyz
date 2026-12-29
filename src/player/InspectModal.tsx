import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Item } from '../types/level.schema';
import type { AssetStore } from '../engine/assets';
import { useGameStore } from '../store/useGameStore';
import { Modal } from '../ui/Modal';

export function InspectModal() {
  const { level, inspecting, inspect, assets, play, combine, equip } = useGameStore();
  const item = level?.items.find((i) => i.id === inspecting);
  const others = level?.items.filter((i) => i.id !== inspecting && play.inventory.includes(i.id)) ?? [];
  return (
    <AnimatePresence>
      {item && (
        <Modal key={item.id} label={item.name} onClose={() => inspect(null)} className="grid w-[820px] max-w-full overflow-hidden md:grid-cols-[1.1fr_1fr] wide:grid-cols-[1fr_1.3fr]">
          <Turntable item={item} assets={assets} />
          <div className="flex flex-col p-7 phone:p-5">
            <h2 className="pr-8 font-display text-2xl font-bold text-ivory">{item.name}</h2>
            <p className="mt-2 text-[15px] text-ivory/90">{item.description}</p>
            {item.lore && <p className="mt-4 border-t border-line pt-4 font-note text-[17px] leading-relaxed text-mist">{item.lore}</p>}
            <div className="mt-auto pt-6">
              <button className="btn-brass" onClick={() => { if (play.equipped !== item.id) equip(item.id); inspect(null); }}>Hold it</button>
              {others.length > 0 && (
                <div className="mt-5">
                  <p className="text-[13px] text-mist">Try joining it with</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {others.map((o) => (
                      <button key={o.id} aria-label={`Combine with ${o.name}`} title={o.name} onClick={() => { combine(item.id, o.id); inspect(null); }}
                        className="size-14 rounded-lg border border-line bg-raised p-1 transition-colors hover:border-brass"><img src={assets.resolve(o.icon)} alt="" className="size-full object-contain" /></button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </AnimatePresence>
  );
}

/** Drag to rotate. Items with a sprite sheet spin a full 360°, the rest tilt. */
function Turntable({ item, assets }: { item: Item; assets: AssetStore }) {
  const [frame, setFrame] = useState(1);
  const pos = useRef(1), drag = useRef<number | null>(null);
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const rx = useSpring(useTransform(ty, [-0.5, 0.5], [16, -16])), ry = useSpring(useTransform(tx, [-0.5, 0.5], [-22, 22]));
  const spin = item.spin;
  useEffect(() => {
    if (!spin) return;
    const t = window.setInterval(() => { if (drag.current === null) { pos.current += 0.25; setFrame(Math.floor(pos.current)); } }, 40);
    return () => clearInterval(t);
  }, [spin]);
  const f = spin ? ((frame % spin.frames) + spin.frames) % spin.frames : 0;
  const rows = spin ? Math.ceil(spin.frames / spin.columns) : 1;
  return (
    <div className="relative grid aspect-square cursor-grab touch-none tall:aspect-[5/4] wide:sticky wide:top-0 wide:self-start place-items-center bg-[radial-gradient(circle_at_50%_42%,#3b2a14,#12100f_68%)] active:cursor-grabbing"
      onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        tx.set((e.clientX - r.left) / r.width - 0.5); ty.set((e.clientY - r.top) / r.height - 0.5);
        if (drag.current !== null) { pos.current += (e.clientX - drag.current) / 14; drag.current = e.clientX; setFrame(Math.floor(pos.current)); }
      }}
      onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} onPointerLeave={() => { tx.set(0); ty.set(0); }} style={{ perspective: 900 }}>
      {spin ? (
        <motion.div style={{ rotateX: rx }} className="size-[88%] drop-shadow-[0_26px_22px_rgba(0,0,0,.75)]">
          <div className="size-full" style={{
            backgroundImage: `url("${assets.resolve(spin.src)}")`, backgroundSize: `${spin.columns * 100}% ${rows * 100}%`,
            backgroundPosition: `${((f % spin.columns) / Math.max(1, spin.columns - 1)) * 100}% ${(Math.floor(f / spin.columns) / Math.max(1, rows - 1)) * 100}%`,
          }} />
        </motion.div>
      ) : <motion.img src={assets.resolve(item.icon)} alt="" draggable={false} style={{ rotateX: rx, rotateY: ry }} className="size-3/4 object-contain drop-shadow-[0_26px_22px_rgba(0,0,0,.75)]" />}
      {spin && <span className="absolute bottom-3 text-xs text-mist">Drag to turn it</span>}
    </div>
  );
}
