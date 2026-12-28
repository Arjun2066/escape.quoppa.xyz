import { parseLevel, type LevelDefinition } from '../types/level.schema';
import { AssetStore } from './assets';

export const FLAGSHIP = '/levels/clockmakers-study';

export async function loadBundledLevel(base: string): Promise<{ level: LevelDefinition; assets: AssetStore }> {
  const res = await fetch(`${base}/level.json`);
  if (!res.ok) throw new Error(`Could not load this room (${res.status}). Check your connection and try again.`);
  const parsed = parseLevel(await res.json());
  if (!parsed.ok) throw new Error(parsed.errors.map((e) => `${e.path}: ${e.message}`).join('\n'));
  return { level: parsed.level, assets: new AssetStore(base) };
}
