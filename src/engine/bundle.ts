import JSZip from 'jszip';
import { parseLevel, type Diagnostic, type LevelDefinition } from '../types/level.schema';
import { AssetStore, extOf, mimeOf } from './assets';
import { fillMissingArt } from './placeholders';
import { mapAssets } from './refs';

const MAX_FILES = 600, MAX_BYTES = 400 * 1024 * 1024;

export class ImportError extends Error {
  constructor(message: string, readonly details: Diagnostic[] = []) { super(message); }
}
export interface Imported { level: LevelDefinition; assets: AssetStore; notes: string[] }

function notesFor(r: { drawn: string[]; dropped: string[] }): string[] {
  const n: string[] = [];
  if (r.drawn.length) n.push(`Drew ${r.drawn.length} placeholder ${r.drawn.length === 1 ? 'image' : 'images'} for missing art.`);
  if (r.dropped.length) n.push(`Left out ${r.dropped.length} missing ${r.dropped.length === 1 ? 'sound' : 'sounds'}.`);
  return n;
}

/** Accepts raw JSON or a chat reply with the JSON somewhere inside it. */
export function importJson(text: string): Imported {
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new ImportError('There is no JSON here. Paste the whole reply, including the curly braces.');
  let raw: unknown;
  try { raw = JSON.parse(text.slice(start, end + 1)); }
  catch (e) { throw new ImportError('This JSON is not complete or has a typo in it.', [{ path: 'JSON', message: (e as Error).message }]); }
  const parsed = parseLevel(raw);
  if (!parsed.ok) throw new ImportError(`${parsed.errors.length} ${parsed.errors.length === 1 ? 'thing needs' : 'things need'} fixing before this room can open.`, parsed.errors);
  const assets = new AssetStore();
  // Web addresses in generated rooms are usually invented, so anything that is not embedded gets drawn instead.
  const { level, report } = fillMissingArt(parsed.level, assets, (s) => !s.startsWith('data:'));
  return { level, assets, notes: notesFor(report) };
}

export async function importZip(file: Blob): Promise<Imported> {
  let zip: JSZip;
  try { zip = await JSZip.loadAsync(file); }
  catch { throw new ImportError('This file is not a readable .zip. Export the room again and retry.'); }
  const entries = Object.values(zip.files).filter((f) => !f.dir && !f.name.startsWith('__MACOSX/'));
  if (entries.length > MAX_FILES) throw new ImportError(`This .zip has ${entries.length} files. Rooms can have up to ${MAX_FILES}.`);
  const manifest = entries.filter((f) => /(^|\/)level\.json$/.test(f.name)).sort((a, b) => a.name.length - b.name.length)[0];
  if (!manifest) throw new ImportError('There is no level.json in this .zip, so it is not a Quoppa Escape Studio room.');
  const root = manifest.name.slice(0, -'level.json'.length);

  let raw: unknown;
  try { raw = JSON.parse(await manifest.async('string')); }
  catch (e) { throw new ImportError('level.json is not valid JSON.', [{ path: 'level.json', message: (e as Error).message }]); }
  const parsed = parseLevel(raw);
  if (!parsed.ok) throw new ImportError(`level.json has ${parsed.errors.length} ${parsed.errors.length === 1 ? 'problem' : 'problems'}.`, parsed.errors);

  const assets = new AssetStore();
  let bytes = 0;
  for (const f of entries) {
    const path = f.name.slice(root.length), mime = mimeOf(path);
    if (!f.name.startsWith(root) || f === manifest || !mime) continue;
    const data = await f.async('uint8array');
    bytes += data.byteLength;
    if (bytes > MAX_BYTES) { assets.dispose(); throw new ImportError('This room is larger than 400 MB once unpacked.'); }
    assets.add(path, new Blob([data as BlobPart], { type: mime }));
  }
  const { level, report } = fillMissingArt(parsed.level, assets, (s) => !s.startsWith('data:') && !assets.has(s.replace(/^\.\//, '')));
  return { level, assets, notes: notesFor(report) };
}

/** Everything the room uses, in one self-contained file: level.json plus assets/images and assets/audio. */
export async function exportZip(level: LevelDefinition, assets: AssetStore): Promise<Blob> {
  const check = parseLevel(level);
  if (!check.ok) throw new ImportError('Fix these before exporting.', check.errors);
  const names = new Map<string, string>(), taken = new Set<string>();
  const packed = mapAssets(check.level, (src, kind) => {
    const known = names.get(src);
    if (known) return known;
    const folder = kind === 'audio' ? 'assets/audio' : 'assets/images';
    let path: string;
    if (src.startsWith('data:')) path = `${folder}/embedded-${names.size + 1}.${/^data:[a-z]+\/([a-z0-9]+)/i.exec(src)?.[1].replace('jpeg', 'jpg').replace('svg', 'svg').replace('mpeg', 'mp3') ?? 'bin'}`;
    else if (/^assets\/(images|audio)\/[^?#]+$/.test(src) && !src.includes('..')) path = src;
    else path = `${folder}/${src.split(/[?#]/)[0].split('/').pop() || `file-${names.size + 1}`}`;
    while (taken.has(path)) path = path.replace(/(\.[^.]+)?$/, (e) => `-2${e}`);
    taken.add(path); names.set(src, path);
    return path;
  });
  const zip = new JSZip();
  zip.file('level.json', JSON.stringify({ generator: 'Quoppa Escape Studio', ...packed }, null, 2));
  const lost: Diagnostic[] = [];
  await Promise.all([...names].map(async ([src, path]) => {
    const local = assets.files.get(src);
    if (local) return void zip.file(path, local);
    try {
      const r = await fetch(assets.resolve(src));
      // Dev servers answer unknown paths with index.html, which is not art.
      if (!r.ok || (/html/.test(r.headers.get('content-type') ?? '') && extOf(path) !== 'html')) throw new Error();
      zip.file(path, await r.blob());
    } catch { lost.push({ path: src, message: 'This file could not be read' }); }
  }));
  if (lost.length) throw new ImportError('Some files are missing. Upload them again, then export.', lost);
  // Images and audio are already compressed, so storing them keeps exports fast.
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}
