import { AnimatePresence } from 'framer-motion';
import { CircleAlert, CircleCheck, Download, FolderOpen, Redo2, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ImportError, exportZip, importJson, importZip } from '../engine/bundle';
import { isHotspotActive } from '../engine/logic';
import { uniqueId } from '../engine/edit';
import { PuzzleHost } from '../player/puzzles/PuzzleHost';
import { Stage, useStageBox } from '../player/Stage';
import { useEditorStore, type Tab } from '../store/useEditorStore';
import { readyToLeave, useLibrary } from '../store/useLibrary';
import { useGameStore } from '../store/useGameStore';
import { parseLevel, type Point } from '../types/level.schema';
import { Diagnostics, type Problem } from '../ui/Diagnostics';
import { Modal } from '../ui/Modal';
import { TopBar } from '../ui/TopBar';
import { JournalInspector, JournalList } from './JournalTab';
import { MapCanvas, MapInspector, MapList } from './MapTab';
import { ItemsInspector, PlaceCanvas, ItemsList, PuzzlesInspector, PuzzlesList, RoomInspector, RoomList } from './OtherTabs';
import { PolygonCanvas } from './PolygonCanvas';
import { SceneInspector, SceneList } from './SceneTab';

const TABS: [Tab, string][] = [['scene', 'Scene'], ['items', 'Items'], ['puzzles', 'Puzzles'], ['journal', 'Journal'], ['map', 'Map'], ['room', 'Room']];
const LISTS = { scene: SceneList, items: ItemsList, puzzles: PuzzlesList, journal: JournalList, map: MapList, room: RoomList };
const INSPECTORS = { scene: SceneInspector, items: ItemsInspector, puzzles: PuzzlesInspector, journal: JournalInspector, map: MapInspector, room: RoomInspector };

export function Editor() {
  const { level, assets, play, loadLevel } = useGameStore();
  const e = useEditorStore();
  const [problem, setProblem] = useState<(Problem & { title: string }) | null>(null), [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const issues = useMemo(() => { const r = parseLevel(level); return r.ok ? [] : r.errors; }, [level]);

  useEffect(() => {
    const key = (k: KeyboardEvent) => {
      if (!(k.metaKey || k.ctrlKey) || k.key.toLowerCase() !== 'z' || (k.target as HTMLElement).closest('input,textarea')) return;
      k.preventDefault();
      if (k.shiftKey) useEditorStore.getState().redo(); else useEditorStore.getState().undo();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  if (!level) return null;
  const view = level.views.find((v) => v.id === play.viewId) ?? level.views[0];
  const List = LISTS[e.tab], Inspector = INSPECTORS[e.tab];
  const puzzle = e.tab === 'puzzles' ? level.puzzles.find((p) => p.id === e.puzzleId) : undefined;
  const sel = e.selection;

  const save = async () => {
    setBusy(true);
    try {
      const url = URL.createObjectURL(await exportZip(level, assets)), a = document.createElement('a');
      a.href = url; a.download = `${uniqueId(level.title, [])}-quoppa-escape-studio.zip`; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (x) { setProblem({ title: 'This room is not ready to export', message: (x as Error).message, details: x instanceof ImportError ? x.details : [] }); }
    finally { setBusy(false); }
  };
  const openFile = async (f?: File) => {
    if (!f || !(await readyToLeave())) return;
    setBusy(true);
    try { const r = /\.json$/i.test(f.name) ? importJson(await f.text()) : await importZip(f); const id = await useLibrary.getState().add(r.level, r.assets); useLibrary.getState().select(id); loadLevel(r.level, r.assets, 'edit', id); }
    catch (x) { setProblem({ title: 'This room could not be opened', message: (x as Error).message, details: x instanceof ImportError ? x.details : [] }); }
    finally { setBusy(false); }
  };
  const addHotspot = (polygon: Point[]) => {
    const id = uniqueId('hotspot', view.hotspots.map((h) => h.id));
    e.editView((v) => { v.hotspots.push({ id, label: 'New hotspot', polygon, cursor: 'inspect', layerId: v.layers.find((l) => l.depth === 'background')?.id, visibleWhen: [], rules: [{ id: 'rule-1', when: [], then: [{ type: 'showDialogue', text: 'Something catches your eye.' }] }] }); });
    e.select({ kind: 'hotspot', id });
  };
  const editTargets = (fn: (t: { id: string; label: string; polygon: Point[] }[]) => void, key?: string) => e.edit((l) => { const p = l.puzzles.find((x) => x.id === puzzle?.id); if (p?.type === 'clutter') fn(p.targets); }, key);

  return (
    <div className="flex h-full flex-col">
      <TopBar>
        <button className="icon-btn" onClick={e.undo} disabled={!e.past.length} aria-label="Undo" title="Undo"><Undo2 size={17} /></button>
        <button className="icon-btn" onClick={e.redo} disabled={!e.future.length} aria-label="Redo" title="Redo"><Redo2 size={17} /></button>
        <button className="btn-quiet px-2.5 text-xs text-mist" onClick={() => issues.length && setProblem({ title: 'Problems in this room', message: `${issues.length} to fix before you can export.`, details: issues })} data-testid="issues">
          {issues.length ? <><CircleAlert size={15} className="text-oxblood" />{issues.length} {issues.length === 1 ? 'problem' : 'problems'}</> : <><CircleCheck size={15} className="text-verdigris" />No problems</>}
        </button>
        <button className="btn-line" onClick={() => picker.current?.click()} disabled={busy}><FolderOpen size={15} />Open</button>
        <button className="btn-brass" onClick={save} disabled={busy}><Download size={15} />{busy ? 'Working…' : 'Export .zip'}</button>
        <input ref={picker} type="file" hidden accept=".zip,.json" data-testid="editor-zip" onChange={(x) => { const f = x.target.files?.[0]; x.target.value = ''; void openFile(f); }} />
      </TopBar>
      <div className="grid min-h-0 flex-1 grid-cols-[264px_1fr_316px]">
        <aside className="flex min-h-0 flex-col border-r border-line bg-panel">
          <div className="grid grid-cols-3 gap-1 border-b border-line p-2" role="tablist" aria-label="Editor sections">{TABS.map(([t, l]) => <button key={t} role="tab" aria-selected={e.tab === t} className={`btn h-8 px-2 text-xs ${e.tab === t ? 'bg-raised text-brass-lit' : 'text-mist hover:text-ivory'}`} onClick={() => e.setTab(t)}>{l}</button>)}</div>
          <div className="min-h-0 flex-1 overflow-y-auto"><List /></div>
        </aside>
        <section className="relative min-w-0 bg-[#07080b]">
          <div className="absolute inset-x-4 top-4 bottom-14">
            {e.tab === 'map' ? <MapCanvas /> : puzzle?.type === 'place' ? <div className="grid h-full place-items-center"><PlaceCanvas puzzle={puzzle} /></div> : puzzle?.type === 'clutter' ? (
              <SceneCanvas src={assets.resolve(puzzle.image)}>
                <PolygonCanvas shapes={puzzle.targets} selected={sel?.kind === 'target' ? sel.id : null} drawing={e.drawing}
                  onSelect={(id) => e.select(id ? { kind: 'target', id } : null)} onCancel={() => e.setDrawing(false)}
                  onChange={(id, polygon) => editTargets((t) => { const x = t.find((y) => y.id === id); if (x) x.polygon = polygon; }, `poly-${id}`)}
                  onDrawn={(polygon) => { const id = uniqueId('target', puzzle.targets.map((t) => t.id)); editTargets((t) => t.push({ id, label: 'New object', polygon })); e.select({ kind: 'target', id }); }}
                  onDelete={(id) => { if (puzzle.targets.length > 1) { editTargets((t) => t.splice(t.findIndex((x) => x.id === id), 1)); e.select(null); } }} />
              </SceneCanvas>
            ) : (
              <Stage view={view} play={play} assets={assets} frozen hiddenLayers={e.hidden}>
                {e.tab === 'scene' && (
                  <PolygonCanvas shapes={view.hotspots.map((h) => ({ ...h, dimmed: !isHotspotActive(h, play) }))} selected={sel?.kind === 'hotspot' ? sel.id : null} drawing={e.drawing}
                    onSelect={(id) => e.select(id ? { kind: 'hotspot', id } : null)} onCancel={() => e.setDrawing(false)}
                    onChange={(id, polygon) => e.editView((v) => { const h = v.hotspots.find((x) => x.id === id); if (h) h.polygon = polygon; }, `poly-${id}`)}
                    onDrawn={addHotspot} onDelete={(id) => { e.editView((v) => { v.hotspots = v.hotspots.filter((h) => h.id !== id); }); e.select(null); }} />
                )}
              </Stage>
            )}
          </div>
          <p className="absolute inset-x-4 bottom-4 text-center text-[13px] text-mist" data-testid="editor-help">
            {e.drawing ? 'Click around the object. Close the shape by double-clicking or clicking the first point. Escape cancels.'
              : sel?.kind === 'hotspot' || sel?.kind === 'target' || sel?.kind === 'map-room' ? 'Drag the shape or its points. Click a small dot to add a point, double-click a point to remove it.'
              : puzzle?.type === 'place' ? (sel?.kind === 'place' ? 'Click the board to move this place.' : 'Choose a place, then click where it goes.')
              : e.tab === 'map' ? (sel?.kind === 'door' ? 'Click the plan to place this door.' : level.map ? 'Every door is shown here. Players only see the ones they have found.' : '')
              : e.tab === 'scene' ? `Editing "${view.name}". Dashed shapes are not active at this point in the playtest.` : `Showing "${puzzle?.type === 'clutter' ? puzzle.title : view.name}".`}
          </p>
        </section>
        <aside className="min-h-0 overflow-y-auto border-l border-line bg-panel" aria-label="Inspector"><Inspector /></aside>
      </div>
      <PuzzleHost />
      <AnimatePresence>
        {problem && <Modal key="p" label={problem.title} onClose={() => setProblem(null)} className="w-[560px] max-w-full p-8"><h2 className="mb-4 pr-8 font-display text-xl font-bold">{problem.title}</h2><Diagnostics problem={problem} /></Modal>}
      </AnimatePresence>
    </div>
  );
}

function SceneCanvas({ src, children }: { src: string; children: React.ReactNode }) {
  const { ref, box } = useStageBox();
  return <div ref={ref} className="absolute inset-0 grid place-items-center"><div className="relative" style={{ width: box.w, height: box.h }}><img src={src} alt="" className="size-full object-cover" draggable={false} />{children}</div></div>;
}
