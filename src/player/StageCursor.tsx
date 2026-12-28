import { AnimatePresence, motion, type MotionValue } from 'framer-motion';
import { Cog, Footprints, Hand, MessageCircle, Search } from 'lucide-react';
import type { Hotspot } from '../types/level.schema';

const ICONS = { inspect: Search, grab: Hand, gear: Cog, navigate: Footprints, talk: MessageCircle };

export function StageCursor({ x, y, hotspot, itemIcon }: { x: MotionValue<number>; y: MotionValue<number>; hotspot: Hotspot | null; itemIcon?: string }) {
  const Icon = hotspot ? ICONS[hotspot.cursor] : null;
  return (
    <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-20 hidden [@media(pointer:fine)]:block" style={{ x, y }}>
      <motion.div className="absolute grid -translate-1/2 place-items-center rounded-full border"
        animate={{ width: hotspot ? 46 : 12, height: hotspot ? 46 : 12, backgroundColor: hotspot ? 'rgba(13,15,21,.72)' : 'rgba(243,200,113,.55)', borderColor: hotspot ? '#d99b26' : 'rgba(255,235,190,.9)' }}
        transition={{ type: 'spring', stiffness: 520, damping: 30 }}>
        {Icon && (
          <motion.span key={hotspot!.cursor} initial={{ scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}>
            <Icon size={20} className={`text-brass-lit ${hotspot!.cursor === 'gear' ? 'animate-[spin_4s_linear_infinite]' : ''}`} />
          </motion.span>
        )}
      </motion.div>
      <AnimatePresence>
        {hotspot && (
          <motion.span key={hotspot.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="glass absolute top-8 left-0 -translate-x-1/2 rounded-md px-2.5 py-1 text-[13px] whitespace-nowrap text-ivory">{hotspot.label}</motion.span>
        )}
      </AnimatePresence>
      {itemIcon && <img src={itemIcon} alt="" className="absolute -top-14 left-3 size-12 drop-shadow-[0_4px_8px_rgba(0,0,0,.8)]" />}
    </motion.div>
  );
}
