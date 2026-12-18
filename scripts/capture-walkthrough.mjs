// Records a clean, signed-out walkthrough of a public client homepage.
// usage: node scripts/capture-walkthrough.mjs <id> <url> <outdir> [desktop,mobile]
// Writes <outdir>/<id>-desktop.webm (1440 × 900) and <outdir>/<id>-mobile.webm (390 × 844).
import {chromium} from 'playwright';
import {mkdir, rename} from 'node:fs/promises';

const [id, url, outdir, only='desktop,mobile'] = process.argv.slice(2);
const modes = only.split(',');
if (!id || !url || !outdir) throw new Error('usage: capture-walkthrough.mjs <id> <url> <outdir>');
await mkdir(outdir, {recursive:true});
const browser = await chromium.launch({channel:'chrome'});

async function record(mode) {
  const mobile = mode === 'mobile';
  const viewport = mobile ? {width:390, height:844} : {width:1440, height:900};
  const context = await browser.newContext({
    viewport, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:1,
    recordVideo:{dir:outdir, size:viewport},
  });
  // Keep trackers out of the recording session.
  await context.route(/google-analytics|googletagmanager|facebook\.com\/tr|clarity\.ms|doubleclick|hotjar/i, r => r.abort());
  const page = await context.newPage();
  const started = Date.now();
  await page.goto(url, {waitUntil:'load', timeout:45000});
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(2500);
  // Close a promotional popup if the site opens one, then let entrance animations settle.
  const close = page.locator('button[aria-label="Close" i], [aria-modal=true] button[aria-label*="close" i]').first();
  if (await close.waitFor({state:'visible', timeout:4000}).then(() => true, () => false)) {
    await close.click().catch(() => {});
    await page.waitForTimeout(800);
  }
  // CSS smooth scrolling would cancel each scripted frame, so record with instant scrolling.
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.body.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); });
  await page.waitForTimeout(1500);
  const lead = (Date.now() - started) / 1000;
  // Slow, even scroll so the footage reads like a guided walkthrough.
  const distance = mobile ? 2600 : 2200;
  await page.evaluate(async total => {
    const duration = 6500; const t0 = performance.now();
    await new Promise(done => {
      const step = now => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        window.scrollTo(0, total * eased);
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }, distance);
  await page.waitForTimeout(600);
  const video = page.video();
  await context.close();
  const target = `${outdir}/${id}-${mode}.webm`;
  await rename(await video.path(), target);
  console.log(JSON.stringify({id, mode, target, trimStart:lead.toFixed(2)}));
}

for (const mode of modes) await record(mode);
await browser.close();
