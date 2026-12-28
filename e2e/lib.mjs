import fs from 'node:fs';
import { chromium } from 'playwright-core';

export const URL_ = process.env.APP_URL ?? 'http://localhost:5199/';
export const SHOTS = new URL('./shots/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });

export async function open(name, { width = 1920, height = 1080 } = {}) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  page.setDefaultTimeout(8000);
  const shot = (n) => page.screenshot({ path: `${SHOTS}${name}-${n}.png` });
  const expect = (cond, msg) => { if (!cond) throw new Error(`Expected: ${msg}`); };
  return { browser, page, problems, shot, expect };
}

/** Wait until a shape has stopped moving (camera transition or parallax). */
export async function settle(page, selector) {
  await page.evaluate(async (sel) => {
    let last = '', same = 0;
    for (let i = 0; i < 60 && same < 3; i++) {
      const r = document.querySelector(sel)?.getBoundingClientRect(), now = r ? `${r.x.toFixed(0)},${r.y.toFixed(0)},${r.width.toFixed(0)}` : '';
      same = now && now === last ? same + 1 : 0; last = now;
      await new Promise((f) => setTimeout(f, 50));
    }
  }, selector);
}

/** Real mouse click on the middle of an SVG shape, so hit testing and overlaps are exercised too. */
export async function clickShape(page, selector) {
  await page.waitForSelector(selector, { state: 'attached' });
  await settle(page, selector);
  const pt = await page.$eval(selector, (el) => {
    const svg = el.ownerSVGElement, m = el.getScreenCTM(), pts = [...el.points];
    const at = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(m); };
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (const [fx, fy] of [[.5, .5], [.5, .35], [.35, .5], [.65, .5], [.5, .65], [.3, .3], [.7, .7], [.25, .6], [.75, .3]]) {
      const p = at(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy);
      if (document.elementFromPoint(p.x, p.y) === el) return { x: p.x, y: p.y };
    }
    return null;
  });
  if (!pt) throw new Error(`${selector} is covered by something else`);
  await page.mouse.move(pt.x, pt.y, { steps: 4 });
  await settle(page, selector); // parallax follows the pointer
  await page.mouse.click(pt.x, pt.y);
}
export const hot = (page, id) => clickShape(page, `[data-hotspot="${id}"]`);

/** The full solution, using only what a player can do. */
export async function solveStudy(page, shot = async () => {}) {
  await hot(page, 'door');
  await page.getByTestId('dialogue').waitFor();
  await hot(page, 'ledger');
  await page.waitForTimeout(500); await shot('ledger');
  await page.getByLabel('Next page').click(); await page.waitForTimeout(800); await shot('ledger-2');
  await page.getByText('Put it down').click();
  await hot(page, 'bookshelf');
  await page.waitForTimeout(500);
  for (const t of ['watch', 'compass', 'knight', 'spectacles']) await clickShape(page, `[data-target="${t}"]`);
  await page.waitForTimeout(600); await shot('clutter');
  for (const t of ['magnifier', 'goblet', 'bow']) await clickShape(page, `[data-target="${t}"]`);
  await page.locator('[data-item="brass-bow"]').waitFor({ timeout: 5000 });
  await page.waitForTimeout(700); await shot('got-bow');
  await page.getByTestId('nav-right').click();
  await hot(page, 'bench');
  await page.waitForTimeout(900); await shot('bench');
  await hot(page, 'steel-bit');
  await page.locator('[data-item="steel-bit"]').waitFor();
  await page.waitForTimeout(3400);
  const a = await page.locator('[data-item="brass-bow"]').boundingBox(), b = await page.locator('[data-item="steel-bit"]').boundingBox();
  await page.mouse.move(a.x + 30, a.y + 35); await page.mouse.down();
  await page.mouse.move(a.x + 50, a.y + 30, { steps: 5 }); await page.mouse.move(b.x + 30, b.y + 32, { steps: 10 }); await page.mouse.up();
  await page.locator('[data-item="winding-key"]').waitFor();
  await page.getByTestId('step-back').click();
  await page.waitForTimeout(900); await shot('workshop');
  await hot(page, 'clock');
  await page.getByLabel('Hold Winding key').click();
  await hot(page, 'case-door');
  await page.waitForTimeout(1700); await shot('clock-open');
  await hot(page, 'cryptex');
  await page.waitForTimeout(500);
  for (const [i, want] of ['sun', 'hourglass', 'eye'].entries()) {
    for (let n = 0; n < 6 && (await page.locator(`[data-ring="${i}"]`).getAttribute('data-symbol')) !== want; n++) { await page.locator(`[data-ring-up="${i}"]`).click(); await page.waitForTimeout(120); }
  }
  await page.waitForTimeout(700); await shot('cryptex');
  await page.getByText('Pull the cylinder').click();
  await page.locator('[data-item="cipher-slip"]').waitFor();
  await page.waitForTimeout(500);
  await page.locator('[data-item="cipher-slip"]').hover();
  await page.getByLabel('Inspect Slip of paper').click();
  await page.waitForTimeout(700); await shot('inspect');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await page.getByTestId('step-back').click(); await page.waitForTimeout(900);
  await page.getByTestId('nav-left').click();
  await hot(page, 'painting');
  await hot(page, 'safe-door');
  await page.waitForTimeout(500);
  await page.locator('[data-key="9"]').click(); await page.locator('[data-key="enter"]').click(); // wrong on purpose
  await page.waitForTimeout(1000);
  for (const k of ['1', '8', '5', '3']) await page.locator(`[data-key="${k}"]`).click();
  await page.waitForTimeout(200); await shot('keypad');
  await page.locator('[data-key="enter"]').click();
  await page.waitForTimeout(2200); await shot('safe-open');
  await hot(page, 'front-door-key');
  await page.locator('[data-item="master-key"]').waitFor();
  await page.getByTestId('step-back').click();
  await page.getByLabel('Hold Front door key').click();
  await hot(page, 'door');
  await page.waitForTimeout(1300); await shot('door-open');
  await page.getByTestId('victory').waitFor();
  await page.waitForTimeout(1500); await shot('victory');
}
