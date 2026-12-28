import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { Player } from './player/Player';
import { FLAGSHIP, loadBundledLevel } from './engine/library';

export default function App() {
  const mode = useGameStore((s) => s.mode);
  useEffect(() => { void loadBundledLevel(FLAGSHIP).then(({ level, assets }) => useGameStore.getState().loadLevel(level, assets)); }, []);
  return mode === 'hub' ? null : <Player />;
}
