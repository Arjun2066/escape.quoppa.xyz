import { useSyncExternalStore } from 'react';

// The same limits as the phone, wide and tall variants in index.css.
const phone = matchMedia('(max-width: 767px), (max-height: 500px)'), tall = matchMedia('(max-width: 767px) and (min-height: 501px)');
const listen = (q: MediaQueryList) => (fn: () => void) => { q.addEventListener('change', fn); return () => q.removeEventListener('change', fn); };
const listenPhone = listen(phone), listenTall = listen(tall);

/** A phone-sized screen, held either way. */
export const usePhone = () => useSyncExternalStore(listenPhone, () => phone.matches);
/** A phone held upright, where the scene is wider than the screen. */
export const useTall = () => useSyncExternalStore(listenTall, () => tall.matches);
export const isTouch = () => matchMedia('(pointer: coarse)').matches;

/** The shape closest to a finger that just missed, so small things can still be tapped. */
export function nearest(shapes: Iterable<Element>, x: number, y: number, reach: number): Element | null {
  let best: Element | null = null, least = reach;
  for (const s of shapes) {
    const r = s.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (d < least) { least = d; best = s; }
  }
  return best;
}
