// node tools/pack-room.mjs <room-folder>   writes public/levels/<room-folder>.zip, ready to drop on the Level Hub
import fs from 'node:fs';
import JSZip from 'jszip';

const slug = process.argv[2], dir = `public/levels/${slug}`;
if (!slug || !fs.existsSync(`${dir}/level.json`)) { console.error('Usage: node tools/pack-room.mjs <a folder in public/levels>'); process.exit(1); }
const zip = new JSZip(), date = new Date('2026-01-01T00:00:00Z'); // a fixed date, so packing the same room twice gives the same file
zip.file('level.json', JSON.stringify({ generator: 'Quoppa Escape Studio', ...JSON.parse(fs.readFileSync(`${dir}/level.json`, 'utf8')) }, null, 2), { date });
for (const f of fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((x) => x.isFile() && x.name !== '.DS_Store' && x.name !== 'level.json')) {
  const file = `${f.parentPath}/${f.name}`;
  zip.file(file.slice(dir.length + 1), fs.readFileSync(file), { date, createFolders: false });
}
fs.writeFileSync(`${dir}.zip`, await zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' }));
console.log(`${dir}.zip  ${(fs.statSync(`${dir}.zip`).size / 1048576).toFixed(1)} MB  ${Object.keys(zip.files).length} files`);
