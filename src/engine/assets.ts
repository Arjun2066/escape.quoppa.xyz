import { small } from 'virtual:rooms';

const SMALL = new Set(small);
/** A phone in either direction. It never needs the full pictures. */
const onPhone = () => typeof window !== 'undefined' && Math.max(window.screen.width, window.screen.height) <= 1000;

/**
 * One place that turns any asset reference into something the browser can load.
 *   data:, blob:, http(s):  used as they are
 *   /absolute               served from /public
 *   assets/...              a file from an opened .zip or an upload, else relative to the level's base folder
 */
export class AssetStore {
  private urls = new Map<string, string>();
  readonly files = new Map<string, Blob>();
  constructor(public base = '') {}

  resolve = (src: string): string => {
    if (!src || /^(data:|blob:|https?:)/i.test(src) || src.startsWith('/')) return src;
    const key = src.replace(/^\.\//, '');
    return this.urls.get(key) ?? (this.base ? `${this.base.replace(/\/$/, '')}/${key}` : key);
  };
  /** For showing a scene only. Exporting and editing use resolve, so a small copy never replaces the original. */
  picture = (src: string): string => {
    const url = this.resolve(src);
    return SMALL.has(url) && onPhone() ? `/small${url.replace(/\.\w+$/, '.webp')}` : url;
  };
  add(path: string, blob: Blob) {
    const old = this.urls.get(path);
    if (old) URL.revokeObjectURL(old);
    this.files.set(path, blob);
    this.urls.set(path, URL.createObjectURL(blob));
  }
  has = (path: string) => this.files.has(path);
  dispose() {
    this.urls.forEach((u) => URL.revokeObjectURL(u));
    this.urls.clear();
    this.files.clear();
  }
}

const MIME: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4',
};
export const extOf = (p: string) => p.split(/[?#]/)[0].split('.').pop()?.toLowerCase() ?? '';
export const mimeOf = (p: string) => MIME[extOf(p)];
export const isAudio = (p: string) => /^audio\//.test(mimeOf(p) ?? '');
