import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Hotspot, Layer, View } from '../types/level.schema';
import { isHotspotActive, resolveLayer, type PlayState } from '../engine/logic';
import type { AssetStore } from '../engine/assets';
import { audio } from '../audio/AudioManager';
import { Dust } from './Dust';
import { StageCursor } from './StageCursor';

const DEPTH = { background: 0, midground: 1, foreground: 2 } as const;
/** The camera overscans slightly so parallax never exposes an edge. */
const OVERSCAN = 1.045;

export interface StageProps {
  view: View;
  play: PlayState;
  assets: AssetStore;
  zoom?: { x: number; y: number; dir: 'in' | 'out' | 'pan-left' | 'pan-right' | 'turn' };
  onHotspot?: (id: string, origin: { x: number; y: number }) => void;
  /** Editing freezes the camera so coordinates under the pointer are exact. */
  frozen?: boolean;
  /** Fill the container and crop, instead of fitting inside it. For backdrops only. */
  cover?: boolean;
  lantern?: boolean;
  equippedIcon?: string;
  hiddenLayers?: Set<string>;
  children?: ReactNode;
}

export function useStageBox(cover = false) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { clientWidth: W, clientHeight: H } = el;
      const w = (cover ? Math.max : Math.min)(W, (H * 16) / 9);
      setBox({ w, h: (w * 9) / 16 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cover]);
  return { ref, box };
}

const transition = { duration: 0.75, ease: [0.22, 0.8, 0.26, 1] as const };
type Zoom = NonNullable<StageProps['zoom']>;
const variants = {
  enter: (z: Zoom) => ({ opacity: 0, x: z.dir === 'pan-left' ? '-7%' : z.dir === 'pan-right' ? '7%' : 0, scale: z.dir === 'in' ? 0.9 : z.dir === 'out' ? 1.3 : 1 }),
  show: { opacity: 1, x: 0, scale: 1 },
  exit: (z: Zoom) => ({ opacity: 0, x: z.dir === 'pan-left' ? '7%' : z.dir === 'pan-right' ? '-7%' : 0, scale: z.dir === 'in' ? 1.7 : z.dir === 'out' ? 0.88 : 1 }),
};

export function Stage({ view, play, assets, zoom = { x: 50, y: 50, dir: 'turn' }, onHotspot, frozen, cover, lantern, equippedIcon, hiddenLayers, children }: StageProps) {
  const { ref, box } = useStageBox(cover);
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 }), sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 });
  const mx = useMotionValue(-999), my = useMotionValue(-999);
  const [hover, setHover] = useState<Hotspot | null>(null);

  useEffect(() => { if (frozen) { px.set(0); py.set(0); } }, [frozen, px, py]);
  useEffect(() => setHover(null), [view.id]);
  // A hotspot can vanish under the pointer (an item gets picked up); drop its cursor too.
  const live = hover && view.hotspots.some((h) => h.id === hover.id && isHotspotActive(h, play)) ? hover : null;

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    mx.set(e.clientX - r.left); my.set(e.clientY - r.top);
    if (!frozen && e.pointerType === 'mouse') { px.set(((e.clientX - r.left) / r.width) * 2 - 1); py.set(((e.clientY - r.top) / r.height) * 2 - 1); }
  };
  const backdrop = view.layers.find((l) => l.depth === 'background') ?? view.layers[0];

  return (
    <div ref={ref} data-testid="stage" onPointerMove={onMove} onPointerLeave={() => { mx.set(-999); px.set(0); py.set(0); }}
      className={`absolute inset-0 flex items-center justify-center overflow-hidden bg-black select-none ${frozen ? '' : 'stage-cursor'}`}>
      <img src={assets.picture(resolveLayer(backdrop, play).src)} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-35 blur-3xl" />
      <div className="relative shrink-0 overflow-hidden" style={{ width: box.w, height: box.h }}>
        <AnimatePresence custom={zoom} initial={false}>
          <motion.div key={view.id} custom={zoom} variants={variants} initial="enter" animate="show" exit="exit" transition={transition}
            className="absolute inset-0" style={{ transformOrigin: `${zoom.x}% ${zoom.y}%` }}>
            <div className="absolute inset-0" style={{ transform: frozen ? undefined : `scale(${OVERSCAN})` }}>
              <ViewContents {...{ view, play, assets, box, sx, sy, frozen, hiddenLayers, onHotspot }} hoverId={live?.id} onHover={setHover} />
            </div>
          </motion.div>
        </AnimatePresence>
        <Atmosphere view={view} box={box} mx={mx} my={my} lantern={!!lantern} offset={ref} />
        {children}
      </div>
      {!frozen && <StageCursor x={mx} y={my} hotspot={live} itemIcon={equippedIcon} />}
    </div>
  );
}

interface ContentsProps {
  view: View; play: PlayState; assets: AssetStore; box: { w: number; h: number };
  sx: MotionValue<number>; sy: MotionValue<number>; frozen?: boolean; hiddenLayers?: Set<string>;
  hoverId?: string; onHover: (h: Hotspot | null) => void; onHotspot?: StageProps['onHotspot'];
}

function ViewContents({ view, play, assets, box, sx, sy, frozen, hiddenLayers, hoverId, onHover, onHotspot }: ContentsProps) {
  const layers = useMemo(() => [...view.layers].sort((a, b) => DEPTH[a.depth] - DEPTH[b.depth]), [view.layers]);
  const scale = box.w / 1920;
  return (
    <>
      {layers.map((l) => (
        <ParallaxGroup key={l.id} amount={frozen ? 0 : l.parallax * scale} sx={sx} sy={sy}>
          {!hiddenLayers?.has(l.id) && <LayerImage layer={l} play={play} assets={assets} />}
        </ParallaxGroup>
      ))}
      {!frozen && view.hotspots.filter((h) => isHotspotActive(h, play)).map((h) => {
        const layer = view.layers.find((l) => l.id === h.layerId) ?? layers[0];
        const act = (origin: { x: number; y: number }) => { audio.unlock(); onHotspot?.(h.id, origin); };
        const cx = h.polygon.reduce((s, p) => s + p.x, 0) / h.polygon.length, cy = h.polygon.reduce((s, p) => s + p.y, 0) / h.polygon.length;
        return (
          <ParallaxGroup key={h.id} amount={layer.parallax * scale} sx={sx} sy={sy} passThrough>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible">
              <polygon
                data-hotspot={h.id} role="button" tabIndex={0} aria-label={h.label}
                points={h.polygon.map((p) => `${p.x},${p.y}`).join(' ')} vectorEffect="non-scaling-stroke"
                className={`hotspot ${hoverId === h.id ? 'is-hover' : ''}`}
                onPointerEnter={() => { onHover(h); audio.ui('hover'); }} onPointerLeave={() => onHover(null)}
                onClick={() => act({ x: cx, y: cy })}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act({ x: cx, y: cy }); } }}
              />
            </svg>
          </ParallaxGroup>
        );
      })}
    </>
  );
}

function ParallaxGroup({ amount, sx, sy, passThrough, children }: { amount: number; sx: MotionValue<number>; sy: MotionValue<number>; passThrough?: boolean; children: ReactNode }) {
  const x = useTransform(sx, (v) => -v * amount), y = useTransform(sy, (v) => -v * amount * 0.45);
  return <motion.div className={`absolute inset-0 ${passThrough ? 'pointer-events-none' : ''}`} style={{ x, y }}>{children}</motion.div>;
}

function LayerImage({ layer, play, assets }: { layer: Layer; play: PlayState; assets: AssetStore }) {
  const { src, opacity, visible } = resolveLayer(layer, play);
  const r = layer.rect;
  const style = r ? { left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` } : { inset: 0, width: '100%', height: '100%' };
  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.img key={src} src={assets.picture(src)} alt="" draggable={false} data-layer={layer.id}
          initial={{ opacity: 0 }} animate={{ opacity }} exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.25 } }} transition={{ duration: 0.7 }}
          className="pointer-events-none absolute object-fill" style={style} />
      )}
    </AnimatePresence>
  );
}

function Atmosphere({ view, box, mx, my, lantern, offset }: { view: View; box: { w: number; h: number }; mx: MotionValue<number>; my: MotionValue<number>; lantern: boolean; offset: React.RefObject<HTMLDivElement | null> }) {
  const { vignette, warmth, dust } = view.lighting;
  const r = box.w * 0.17;
  const mask = useTransform([mx, my], ([x, y]: number[]) => {
    const el = offset.current;
    const ox = el ? (el.clientWidth - box.w) / 2 : 0, oy = el ? (el.clientHeight - box.h) / 2 : 0;
    return `radial-gradient(circle at ${x - ox}px ${y - oy}px, rgba(255,170,70,.10) 0, rgba(20,10,2,.12) ${r * 0.5}px, rgba(3,4,8,.955) ${r * 1.55}px)`;
  });
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="flicker absolute inset-0 mix-blend-soft-light" style={{ opacity: warmth, background: 'radial-gradient(90% 80% at 50% 35%, #ffb04d, transparent 75%)' }} />
      {dust > 0 && <Dust density={dust} width={box.w} height={box.h} />}
      <div className="absolute inset-0" style={{ background: `radial-gradient(120% 105% at 50% 45%, transparent 48%, rgba(4,5,8,${vignette}) 100%)` }} />
      <AnimatePresence>{lantern && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0" style={{ background: mask }} />}</AnimatePresence>
    </div>
  );
}
