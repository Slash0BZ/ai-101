// Draws the paper form. Needs caveat.woff2 (from the npm package @fontsource/caveat) next to form.html. Then run scan.py to make it look scanned.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 900, height: 1080 } });
await p.goto(new URL('form.html', import.meta.url).href);
await p.waitForTimeout(400);
await p.screenshot({ path: 'out/form-clean.png' });
await b.close();
