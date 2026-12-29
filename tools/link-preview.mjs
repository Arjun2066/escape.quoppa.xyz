// node tools/link-preview.mjs   draws public/link-preview.jpg (1200×630) and public/apple-touch-icon.png. Needs Google Chrome.
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const uri = (f, type) => `data:${type};base64,${fs.readFileSync(f).toString('base64')}`;
const room = 'public/levels/clockmakers-study/assets/images';
const layers = ['workshop-room', 'workshop-clock', 'workshop-bench'].map((n) => uri(`${room}/${n}.webp`, 'image/webp'));
const font = (w) => `@font-face{font-family:Cinzel;font-weight:${w};src:url(${uri(`node_modules/@fontsource/cinzel/files/cinzel-latin-${w}-normal.woff2`, 'font/woff2')})}`;
const sans = uri('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2');
const logo = fs.readFileSync('public/favicon.svg', 'utf8').replace(/<rect[^>]*>/, '');
const keyhole = 'M930 38a176 176 0 0 1 84 330.700L1072 592H788l58-223.300A176 176 0 0 1 930 38z';
const view = { x: 660, y: -28, w: 1300 }; // where the room sits behind the keyhole
const html = `<style>${font(500)}${font(700)}@font-face{font-family:Inter;font-weight:100 900;src:url(${sans})}
*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0b0d12;position:relative;color:#efe6d3}svg.art{position:absolute;inset:0}
.copy{position:absolute;left:76px;top:0;height:630px;width:640px;display:flex;flex-direction:column;justify-content:center}
.logo svg{width:84px;height:84px;margin-left:-14px}h1{font:700 88px/1 Cinzel;letter-spacing:-.01em;margin:18px 0 28px}p{font:500 31px/1.38 Inter;color:#c9c3b6;width:520px}</style>
<svg class="art" width="1200" height="630"><defs>
<clipPath id="k"><path d="${keyhole}"/></clipPath>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".35" stop-color="#d99b26"/><stop offset=".7" stop-color="#7a4d12"/><stop offset="1" stop-color="#e8b250"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="#d98a26" stop-opacity=".5"/><stop offset="1" stop-color="#d98a26" stop-opacity="0"/></radialGradient>
<radialGradient id="v" cx=".5" cy=".42" r=".62"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".62"/></radialGradient></defs>
<ellipse cx="930" cy="330" rx="560" ry="470" fill="url(#g)"/>
<path d="${keyhole}" fill="none" stroke="#050608" stroke-width="44" stroke-linejoin="round"/><path d="${keyhole}" fill="none" stroke="url(#b)" stroke-width="30" stroke-linejoin="round"/><path d="${keyhole}" fill="#0b0d12" stroke="#1b1006" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#k)">${layers.map((l) => `<image style="filter:brightness(1.3)" href="${l}" x="${view.x}" y="${view.y}" width="${view.w}" height="${view.w * 9 / 16}"/>`).join('')}<rect x="740" width="380" height="630" fill="url(#v)"/></g></svg>
<div class="copy"><div class="logo">${logo}</div><h1>Quoppa<br>Escape<br>Studio</h1><p>Play, build and share escape rooms in your browser</p></div>`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
await page.screenshot({ path: 'public/link-preview.jpg', type: 'jpeg', quality: 88 });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>*{margin:0}svg{display:block;width:180px;height:180px}</style>${fs.readFileSync('public/favicon.svg', 'utf8').replace('rx="14"', '')}`);
await page.screenshot({ path: 'public/apple-touch-icon.png' });
await browser.close();
console.log(`public/link-preview.jpg  ${(fs.statSync('public/link-preview.jpg').size / 1024).toFixed(0)} KB`);
