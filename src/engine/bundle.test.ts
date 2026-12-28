import { beforeAll, describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { createBlankRoom } from './blank';
import { exportZip, importJson, importZip } from './bundle';
import { buildAiPrompt } from './aiPrompt';
import { mapAssets } from './refs';

beforeAll(() => { let n = 0; URL.createObjectURL = () => `blob:test/${++n}`; URL.revokeObjectURL = () => {}; });

describe('bundles', () => {
  it('round-trips a room through .zip', async () => {
    const { level, assets } = createBlankRoom();
    const back = await importZip(await exportZip(level, assets).then((b) => b.arrayBuffer()) as unknown as Blob);
    expect(back.level).toEqual(level); expect(back.notes).toEqual([]);
  });
  it('stamps the export with the studio name', async () => {
    const { level, assets } = createBlankRoom();
    const zip = await JSZip.loadAsync(await (await exportZip(level, assets)).arrayBuffer());
    expect(JSON.parse(await zip.file('level.json')!.async('string')).generator).toBe('Quoppa Escape Studio');
  });
  it('explains a .zip without a level', async () => {
    const z = new JSZip(); z.file('a.txt', 'x');
    await expect(importZip(await z.generateAsync({ type: 'arraybuffer' }) as unknown as Blob)).rejects.toThrow('no level.json');
  });
  it('reads JSON out of a chat reply and draws the missing art', () => {
    const src = mapAssets(createBlankRoom().level, (s) => s.replace('placeholder-', 'https://made.up/'));
    const r = importJson(`Here you go!\n\`\`\`json\n${JSON.stringify(src)}\n\`\`\`\nEnjoy.`);
    expect(r.assets.files.get(r.level.views[0].layers[0].src)!.size).toBeGreaterThan(2000); expect(r.notes[0]).toMatch(/Drew/);
  });
  it('puts the full schema in the prompt', () => { const p = buildAiPrompt('A lighthouse'); expect(p).toContain('A lighthouse'); expect(p).toContain('explicitSolutionText'); });
});
