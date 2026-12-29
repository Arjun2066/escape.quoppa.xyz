import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ID = 'virtual:rooms', FIRST = 'clockmakers-study', SITE = 'https://escape.quoppa.xyz/';

/** Every folder in public/levels with a level.json becomes a cartridge on the shelf. */
function rooms(): Plugin {
  let dir = '';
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
    configResolved(c) { dir = path.join(c.publicDir, 'levels'); },
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load: (id) => (id === `\0${ID}` ? `export default ${JSON.stringify(read())}` : undefined),
    /** Search engines get the home page and a link to every room. */
    generateBundle() {
      const urls = [SITE, ...read().map((r) => `${SITE}?room=${r.slug}`)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n` });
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
