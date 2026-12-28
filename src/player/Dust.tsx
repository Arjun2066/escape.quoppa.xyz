import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

/** Slow dust motes that catch the lamplight. */
export function Dust({ density, width, height }: { density: number; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d');
    if (!c || !g || !width) return;
    const dpr = Math.min(devicePixelRatio, 1.5);
    c.width = width * dpr; c.height = height * dpr;
    const motes = Array.from({ length: Math.round(density * 90) }, () => ({
      x: Math.random(), y: Math.random(), z: 0.3 + Math.random() ** 2, p: Math.random() * 6.28, s: 0.4 + Math.random() * 0.6,
    }));
    let raf = 0;
    const draw = (t: number) => {
      g.clearRect(0, 0, c.width, c.height);
      for (const m of motes) {
        const a = t / 1000;
        const x = (m.x + Math.sin(a * 0.11 * m.s + m.p) * 0.02 + a * 0.0025 * m.z) % 1;
        const y = (((m.y - a * 0.004 * m.z + Math.cos(a * 0.17 * m.s + m.p) * 0.012) % 1) + 1) % 1;
        const alpha = (0.12 + 0.3 * (0.5 + 0.5 * Math.sin(a * 0.7 * m.s + m.p))) * Math.min(1, m.z + 0.2);
        const r = (0.5 + m.z * 1.5) * dpr * (width / 1400);
        g.fillStyle = `rgba(255,214,150,${alpha})`;
        g.beginPath(); g.arc(x * c.width, y * c.height, r, 0, 6.29); g.fill();
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [density, width, height, still]);
  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}
