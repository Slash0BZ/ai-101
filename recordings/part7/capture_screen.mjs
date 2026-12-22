// Lesson 31: photograph the portal page and list what each view of it contains.
// Usage: node capture_screen.mjs <folder with playwright> ../../src/data/part7/portal.png ../out/part7/screen.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.argv[2])('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 620 } });
await page.goto(new URL('screen.html', import.meta.url).href);
fs.mkdirSync(process.argv[3].replace(/[^/]*$/, ''), { recursive: true });
await page.screenshot({ path: process.argv[3] });
const boxes = await page.$$eval('a, button, input', (els) => els.map((e, i) => {
  const r = e.getBoundingClientRect();
  const row = e.closest('tr')?.cells[0].textContent;
  const label = e.getAttribute('aria-label') || e.placeholder || e.closest('label')?.textContent.trim() || e.textContent.trim();
  return { ref: i + 1, role: e.tagName === 'A' ? 'link' : e.tagName === 'BUTTON' ? 'button' : e.type === 'checkbox' ? 'checkbox' : 'textbox', label, row, x: r.x, y: r.y, w: r.width, h: r.height, checked: e.checked };
}));
const tree = [...(await page.$$eval('h1, h2, header a, header input, header button, tr, main input, main button', (els) => els.map((e) => e.tagName === 'TR' ? { t: [...e.cells].map((c) => c.textContent.trim()).filter((x) => x && x !== 'Drop').join(' | ') } : { h: /^H\d/.test(e.tagName) ? e.textContent : null, i: [...document.querySelectorAll('a, button, input')].indexOf(e) + 1 })))]
  .map((n) => n.t ? `row "${n.t}"` : n.h ? `heading "${n.h}"` : ((b) => `[${b.ref}] ${b.role} "${b.label}"${b.checked ? ' (checked)' : ''}`)(boxes[n.i - 1])).join('\n');
fs.writeFileSync(process.argv[4], JSON.stringify({ boxes, tree, html: fs.readFileSync(new URL('screen.html', import.meta.url), 'utf8') }, null, 1));
await browser.close();
