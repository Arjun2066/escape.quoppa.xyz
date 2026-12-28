import { levelSchema, type LevelDefinition } from '../types/level.schema';
import { AssetStore } from './assets';
import { fillMissingArt } from './placeholders';

export function createBlankRoom(): { level: LevelDefinition; assets: AssetStore } {
  const assets = new AssetStore();
  const draft = levelSchema.parse({
    schemaVersion: 1, id: 'my-room', title: 'Untitled room', startView: 'room-1', flags: { door_open: false },
    views: [{
      id: 'room-1', name: 'First room',
      layers: [{ id: 'backdrop', name: 'Backdrop', depth: 'background', src: 'assets/images/backdrop.svg', parallax: 10 }],
      hotspots: [{
        id: 'door', label: 'Door', cursor: 'gear', layerId: 'backdrop', polygon: [{ x: 42, y: 30 }, { x: 58, y: 30 }, { x: 58, y: 79 }, { x: 42, y: 79 }],
        rules: [{ id: 'rule-1', when: [], then: [{ type: 'setFlag', flag: 'door_open', value: true }, { type: 'winGame' }] }],
      }],
    }],
    hints: [{ id: 'hint-1', requiredFlagNotSet: 'door_open', nudgeText: 'It is not locked yet.', explicitSolutionText: 'Click the door.' }],
  });
  return { level: fillMissingArt(draft, assets, () => true).level, assets };
}
