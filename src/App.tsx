import { lazy, Suspense, useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { useEditorStore } from './store/useEditorStore';
import { Hub } from './hub/Hub';
import { AskHost } from './ui/Ask';
import { Player } from './player/Player';

const Editor = lazy(() => import('./editor/Editor').then((m) => ({ default: m.Editor })));

export default function App() {
  const mode = useGameStore((s) => s.mode);
  const dirty = useEditorStore((s) => s.dirty);
  useEffect(() => {
    if (!dirty || mode === 'hub') return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, mode]);
  return (
    <>
      {mode === 'hub' ? <Hub /> : mode === 'play' ? <Player /> : <Suspense fallback={<div className="h-full bg-obsidian" />}><Editor /></Suspense>}
      <AskHost />
    </>
  );
}
