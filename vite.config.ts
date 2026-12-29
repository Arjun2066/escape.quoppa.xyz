import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ID = 'virtual:rooms', FIRST = 'clockmakers-study', SITE = 'https://escape.quoppa.xyz/';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Every folder in public/levels with a level.json becomes a cartridge on the shelf. */
function rooms(): Plugin {
  let dir = '', out = '';
  const read = () => fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'level.json')))
    .map((d) => {
      const file = path.join(dir, d.name, 'level.json');
      let l;
      try { l = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new Error(`${file} is not valid JSON: ${(e as Error).message}`); }
      const cover = l.cover ?? l.views?.[0]?.layers?.[0]?.src ?? '';
      return { slug: d.name, title: l.title ?? d.name, description: l.description ?? '', author: l.author ?? '', difficulty: l.difficulty ?? 'medium', minutes: l.estimatedMinutes ?? 10, cover: cover.startsWith('/') ? cover : `/levels/${d.name}/${cover}` };
    })
    .sort((a, b) => Number(b.slug === FIRST) - Number(a.slug === FIRST) || a.title.localeCompare(b.title));
  return {
    name: 'quoppa-rooms',
    configResolved(c) { dir = path.join(c.publicDir, 'levels'); out = path.resolve(c.root, c.build.outDir); },
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load: (id) => (id === `\0${ID}` ? `export default ${JSON.stringify(read())}` : undefined),
    /** Search engines get the home page and a link to every room. */
    generateBundle() {
      const urls = [SITE, ...read().map((r) => `${SITE}room/${r.slug}/`)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n` });
    },
    /** Chat apps read a page without running it, so every room gets a page of its own with its name and picture. */
    async writeBundle() {
      const home = fs.readFileSync(path.join(out, 'index.html'), 'utf8'), { default: sharp } = await import('sharp');
      await Promise.all(read().map(async (r) => {
        const folder = path.join(out, 'room', r.slug), url = `${SITE}room/${r.slug}/`;
        const text: Record<string, string> = { 'og:title': r.title, 'og:description': r.description, description: r.description, 'og:url': url, 'og:image:alt': `The cover of ${r.title}` };
        fs.mkdirSync(folder, { recursive: true });
        try {
          await sharp(path.join(dir, '..', r.cover)).resize(1200, 630, { fit: 'cover' }).flatten({ background: '#0B0D12' }).jpeg({ quality: 82 }).toFile(path.join(folder, 'preview.jpg'));
          text['og:image'] = `${url}preview.jpg`;
        } catch (e) { this.warn(`${r.slug} has no preview picture of its own: ${(e as Error).message}`); }
        const page = home
          .replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]*/g, (all, start: string, name: string) => (text[name] ? start + escape(text[name]) : all))
          .replace(/<title>[^<]*/, () => `<title>${escape(r.title)} | Quoppa Escape Studio`)
          .replace(/(<link rel="canonical" href=")[^"]*/, (_, start: string) => start + url);
        fs.writeFileSync(path.join(folder, 'index.html'), page);
      }));
    },
    configureServer(server) {
      server.watcher.on('all', (_, file) => {
        if (!file.startsWith(dir) || path.basename(file) !== 'level.json') return;
        const mod = server.moduleGraph.getModuleById(`\0${ID}`);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), rooms()],
  build: {
    rollupOptions: {
      output: { manualChunks: { motion: ['framer-motion'], react: ['react', 'react-dom'], data: ['zod', 'jszip', 'zustand'] } },
    },
  },
});
