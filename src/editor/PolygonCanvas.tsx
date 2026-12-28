import { useEffect, useRef, useState } from 'react';
import type { Point } from '../types/level.schema';

export interface Shape { id: string; label: string; polygon: Point[]; dimmed?: boolean }
interface Props {
  shapes: Shape[];
  selected: string | null;
  drawing: boolean;
  onSelect: (id: string | null) => void;
  onChange: (id: string, polygon: Point[]) => void;
  onDrawn: (polygon: Point[]) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}
const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 100) / 100;
const near = (a: Point, b: Point, d: number) => Math.abs(a.x - b.x) < d && Math.abs(a.y - b.y) < d * 1.7;

/** Click to plot points, drag handles to refine, click an edge dot to add a point. All in stage percentages. */
export function PolygonCanvas({ shapes, selected, drawing, onSelect, onChange, onDrawn, onCancel, onDelete }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<Point[]>([]), [cursor, setCursor] = useState<Point | null>(null);
  const drag = useRef<{ id: string; index: number | 'all'; from: Point; start: Point[] } | null>(null);
  const live = shapes.find((s) => s.id === selected);

  const at = (e: { clientX: number; clientY: number }): Point => { const r = root.current!.getBoundingClientRect(); return { x: round(((e.clientX - r.left) / r.width) * 100), y: round(((e.clientY - r.top) / r.height) * 100) }; };
  const finish = (pts: Point[]) => {
    const clean = pts.filter((p, i) => i === 0 || !near(p, pts[i - 1], 0.35));
    if (clean.length < 3) return;
    setDraft([]); setCursor(null); onDrawn(clean);
  };
  useEffect(() => { if (!drawing) { setDraft([]); setCursor(null); } }, [drawing]);

  const latest = useRef({ draft, finish, onCancel, onDelete, selected, drawing });
  latest.current = { draft, finish, onCancel, onDelete, selected, drawing };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = latest.current;
      if ((e.target as HTMLElement).closest('input,textarea,select,[role=dialog]')) return;
      if (s.drawing) {
        if (e.key === 'Enter') { e.preventDefault(); s.finish(s.draft); }
        if (e.key === 'Escape') { if (s.draft.length) setDraft([]); else s.onCancel(); }
        if (e.key === 'Backspace') { e.preventDefault(); setDraft((d) => d.slice(0, -1)); }
      } else if (s.selected && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); s.onDelete(s.selected); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const begin = (e: React.PointerEvent, id: string, index: number | 'all', start: Point[]) => {
    if (drawing || e.button !== 0) return;
    e.stopPropagation();
    root.current!.setPointerCapture(e.pointerId);
    drag.current = { id, index, from: at(e), start };
  };
  const move = (e: React.PointerEvent) => {
    const p = at(e);
    if (drawing) return setCursor(p);
    const d = drag.current;
    if (!d) return;
    if (d.index === 'all') {
      const xs = d.start.map((q) => q.x), ys = d.start.map((q) => q.y);
      const dx = Math.min(100 - Math.max(...xs), Math.max(-Math.min(...xs), p.x - d.from.x)), dy = Math.min(100 - Math.max(...ys), Math.max(-Math.min(...ys), p.y - d.from.y));
      if (Math.abs(p.x - d.from.x) + Math.abs(p.y - d.from.y) < 0.4) return;
      onChange(d.id, d.start.map((q) => ({ x: round(q.x + dx), y: round(q.y + dy) })));
    } else onChange(d.id, d.start.map((q, i) => (i === d.index ? p : q)));
  };
  const closing = draft.length > 2 && cursor && near(cursor, draft[0], 1.1);
  const pts = (l: Point[]) => l.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div ref={root} data-testid="polygon-canvas" className={`absolute inset-0 touch-none ${drawing ? 'cursor-crosshair' : ''}`} onPointerMove={move}
      onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
      onPointerDown={(e) => { if (!drawing && e.button === 0) onSelect(null); }}
      onClick={(e) => { if (!drawing) return; const p = at(e); if (draft.length > 2 && near(p, draft[0], 1.1)) finish(draft); else setDraft([...draft, p]); }}
      onDoubleClick={() => drawing && finish(draft)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {shapes.map((s) => {
          const on = s.id === selected;
          return <polygon key={s.id} data-shape={s.id} points={pts(s.polygon)} vectorEffect="non-scaling-stroke" strokeDasharray={s.dimmed ? '5 5' : undefined}
            className={`${drawing ? 'pointer-events-none' : 'cursor-move'} ${on ? 'fill-brass/25 stroke-brass-lit' : 'fill-verdigris/10 stroke-verdigris/80 hover:fill-verdigris/25'}`} strokeWidth={on ? 2.5 : 1.5}
            onPointerDown={(e) => { if (drawing) return; onSelect(s.id); begin(e, s.id, 'all', s.polygon); }} />;
        })}
        {draft.length > 0 && <polyline points={pts([...draft, ...(cursor ? [closing ? draft[0] : cursor] : [])])} className={`pointer-events-none stroke-brass-lit ${closing ? 'fill-brass/25' : 'fill-brass/10'}`} strokeWidth={2} vectorEffect="non-scaling-stroke" />}
      </svg>
      {!drawing && shapes.filter((s) => s.id !== selected).map((s) => <Tag key={s.id} shape={s} />)}
      {draft.map((p, i) => <i key={i} className={`pointer-events-none absolute -translate-1/2 rounded-full border-2 border-brass-lit bg-obsidian ${i === 0 ? 'size-4' : 'size-2.5'} ${i === 0 && closing ? '!bg-brass-lit' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
      {live && !drawing && live.polygon.map((p, i) => {
        const q = live.polygon[(i + 1) % live.polygon.length], mid = { x: round((p.x + q.x) / 2), y: round((p.y + q.y) / 2) };
        return (
          <span key={i}>
            <button aria-label={`Add a point after point ${i + 1}`} className="absolute size-2.5 -translate-1/2 cursor-copy rounded-full border border-brass-lit bg-obsidian/70 opacity-60 hover:scale-150 hover:opacity-100" style={{ left: `${mid.x}%`, top: `${mid.y}%` }}
              onPointerDown={(e) => { const next = [...live.polygon.slice(0, i + 1), mid, ...live.polygon.slice(i + 1)]; onChange(live.id, next); begin(e, live.id, i + 1, next); }} />
            <button data-handle={i} aria-label={`Point ${i + 1}. Double-click to remove`} title="Drag to move, double-click to remove" className="absolute size-3.5 -translate-1/2 cursor-grab rounded-full border-2 border-obsidian bg-brass-lit shadow hover:scale-125 active:cursor-grabbing" style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onPointerDown={(e) => begin(e, live.id, i, live.polygon)} onDoubleClick={(e) => { e.stopPropagation(); if (live.polygon.length > 3) onChange(live.id, live.polygon.filter((_, k) => k !== i)); }} />
          </span>
        );
      })}
    </div>
  );
}

function Tag({ shape }: { shape: Shape }) {
  const xs = shape.polygon.map((p) => p.x), ys = shape.polygon.map((p) => p.y);
  return <span className="pointer-events-none absolute max-w-40 -translate-x-1/2 truncate rounded bg-obsidian/85 px-1.5 py-0.5 text-[11px] text-ivory" style={{ left: `${(Math.min(...xs) + Math.max(...xs)) / 2}%`, top: `${Math.max(0, Math.min(...ys)) + 0.6}%` }}>{shape.label}</span>;
}
