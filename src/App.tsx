import { useGameStore } from './store/useGameStore';
import { Hub } from './hub/Hub';
import { Player } from './player/Player';

export default function App() {
  const mode = useGameStore((s) => s.mode);
  return mode === 'hub' ? <Hub /> : <Player />;
}
