import { motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { Cartridge } from '../store/useLibrary';

const SHELLS = ['#5b3a22', '#2f5a50', '#6b2f2c', '#34435e', '#5a5233', '#4a3557'];
const shellOf = (c: Cartridge, i: number) => SHELLS[c.kind === 'built-in' ? i % SHELLS.length : [...c.key].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % SHELLS.length];

interface Props { rooms: Cartridge[]; selected: string; inserting: boolean; onSelect: (key: string) => void; onPlay: () => void; onCreate: () => void }

/** Cartridges standing in a console. The chosen one is pulled up; playing it pushes it home. */
export function Shelf({ rooms, selected, inserting, onSelect, onPlay, onCreate }: Props) {
  const still = useReducedMotion(), list = useRef<HTMLUListElement>(null);
  useEffect(() => { list.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }, [selected, rooms.length, still]);
  const arrows = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const all = [...list.current!.querySelectorAll<HTMLButtonElement>('button')], next = all[all.indexOf(document.activeElement as HTMLButtonElement) + step];
    if (!next) return;
    e.preventDefault(); next.focus();
    if (next.dataset.cart) onSelect(next.dataset.cart);
  };
  return (
    <div className="deck">
      <ul ref={list} onKeyDown={arrows} onWheel={(e) => { if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY; }} aria-label="Rooms" className="deck-row">
        {rooms.map((c, i) => {
          const on = c.key === selected;
          return (
            <motion.li key={c.key} className="shrink-0" initial={still ? false : { y: '-40%', opacity: 0 }} animate={{ y: on ? (inserting ? '92%' : '0%') : '13%', opacity: 1 }} whileHover={on || still ? undefined : { y: '7%' }}
              transition={inserting && on ? { duration: 0.42, ease: [0.5, 0, 0.8, 0.4] } : { type: 'spring', stiffness: 340, damping: 26 }}>
              <button data-cart={c.key} aria-pressed={on} aria-label={`${c.title}${c.kind === 'copy' ? ', your copy' : ''}`} className="cart" style={{ '--shell': shellOf(c, i) } as CSSProperties} onClick={() => onSelect(c.key)} onDoubleClick={onPlay}>
                <span className="cart-grip" />
                <span className="cart-label">
                  <img src={c.cover} alt="" draggable={false} />
                  <span className="cart-title"><b>{c.title}</b>{c.kind === 'copy' ? <small>Your copy</small> : c.author && <small>{c.author}</small>}</span>
                </span>
              </button>
            </motion.li>
          );
        })}
        <motion.li className="sticky -right-9 z-[1] shrink-0" initial={false} animate={{ y: '13%' }} whileHover={still ? undefined : { y: '7%' }}>
          <button className="cart cart-blank" onClick={onCreate}><Plus size={26} /><span>Create New Room</span></button>
        </motion.li>
      </ul>
      <div className="deck-front" aria-hidden />
    </div>
  );
}
