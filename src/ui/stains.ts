import type { CSSProperties } from 'react';
import arc from '../assets/paper/arc.webp';
import blot from '../assets/paper/blot.webp';
import damp from '../assets/paper/damp.webp';
import foxing from '../assets/paper/foxing.webp';
import ring from '../assets/paper/ring.webp';

const on = (src: string, size: number, x: string, y: string) => `url("${src}") ${x} ${y} / ${size}px no-repeat`;
/** Mostly off the edge or low on the page, so they stay clear of the writing. */
const PAGES = [
  [on(ring, 240, 'right -70px', 'bottom -56px'), on(blot, 130, 'left 6px', 'bottom 24px')],
  [on(arc, 250, 'right -112px', 'top -96px'), on(damp, 320, 'left -100px', 'bottom -120px')],
  [on(blot, 190, 'right 14px', 'bottom 10px'), on(arc, 230, 'left -120px', 'bottom -64px')],
  [on(damp, 330, 'right -120px', 'top -130px'), on(ring, 200, 'right 28px', 'bottom 22px')],
  [on(ring, 220, 'left -96px', 'bottom -84px'), on(blot, 110, 'right 26px', 'bottom 70px')],
  [on(arc, 240, 'right -60px', 'bottom -90px'), on(damp, 260, 'left -110px', 'top -110px')],
];

/** Tea rings, ink and damp for a sheet of paper. The same name always gives the same stains. Leave out the ink where writing fills the page. */
export function stains(name: string, ink = true): CSSProperties {
  const pages = ink ? PAGES : PAGES.filter((p) => !p.some((s) => s.includes(blot)));
  let n = 0;
  for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return { '--stains': [...pages[n % pages.length], `url("${foxing}") 0 0 / 100% 100% no-repeat`].join(', ') } as CSSProperties;
}
