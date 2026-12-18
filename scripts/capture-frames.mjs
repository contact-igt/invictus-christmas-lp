// Tear-free walkthrough capture of a public client page.
// Screen recordings taken during a continuous scroll can composite two scroll positions into one
// frame (sections appear cut or doubled). This script instead scrolls one step at a time, waits for
// the page to paint, and screenshots each settled frame. CSS and Web Animations are slowed to the
// capture rate, so reveal effects keep their natural pace in the finished clip.
//
// usage: node scripts/capture-frames.mjs <id> <url> <outdir> <desktop|mobile|reel> [seconds=6] [distance]
// Writes <outdir>/<id>-<mode>/f0000.jpg … at 30 fps; encode them with scripts/encode-frames.sh.
import {chromium} from 'playwright';
import {mkdir, rm} from 'node:fs/promises';

const [id, url, outdir, mode='desktop', seconds='6', distanceArg] = process.argv.slice(2);
if (!id || !url || !outdir) throw new Error('usage: capture-frames.mjs <id> <url> <outdir> <desktop|mobile|reel> [seconds] [distance]');
const fps = 30;
const total = Math.round(Number(seconds) * fps);
const mobile = mode !== 'desktop';
const viewport = mobile ? {width:390, height:844} : {width:1440, height:900};
const distance = Number(distanceArg ?? (mobile ? 2600 : 2200));
const dir = `${outdir}/${id}-${mode}`;
await rm(dir, {recursive:true, force:true});
await mkdir(dir, {recursive:true});

const browser = await chromium.launch({channel:'chrome'});
const context = await browser.newContext({viewport, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:mobile ? 2 : 1});
await context.route(/google-analytics|googletagmanager|facebook\.com\/tr|clarity\.ms|doubleclick|hotjar/i, r => r.abort());
const page = await context.newPage();
await page.goto(url, {waitUntil:'load', timeout:60000});
await page.evaluate(async () => { await document.fonts.ready; });
await page.waitForTimeout(2500);

// Close a promotional popup if the site opens one.
const close = page.locator('button[aria-label="Close" i], [aria-modal=true] button[aria-label*="close" i]').first();
if (await close.waitFor({state:'visible', timeout:4000}).then(() => true, () => false)) {
  await close.click().catch(() => {});
  await page.waitForTimeout(800);
}
await page.evaluate(() => {
  for (const node of [document.documentElement, document.body]) node.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
});
// Let lazy media above the fold load before the first frame.
await page.waitForTimeout(2000);

const cdp = await context.newCDPSession(page);
await cdp.send('Animation.enable');

const hold = Math.round(fps * .45);               // still frames at each end
const moving = Math.max(1, total - hold * 2);
const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));

let started = Date.now();
for (let frame = 0; frame < total; frame++) {
  const p = Math.min(1, Math.max(0, (frame - hold) / moving));
  await page.evaluate(y => window.scrollTo(0, y), Math.round(distance * ease(p)));
  await settle();
  await page.screenshot({path:`${dir}/f${String(frame).padStart(4, '0')}.jpg`, type:'jpeg', quality:92});
  if (frame === 11) {
    // Match animation speed to the real time each captured frame takes.
    const perFrame = (Date.now() - started) / 12;
    const rate = Math.min(1, Math.max(.05, (1000 / fps) / perFrame));
    await cdp.send('Animation.setPlaybackRate', {playbackRate:rate});
    console.error(`${id}-${mode}: ${perFrame.toFixed(0)} ms per frame, animation rate ${rate.toFixed(2)}`);
  }
}
const scrolled = await page.evaluate(() => window.scrollY);
await browser.close();
console.log(JSON.stringify({id, mode, dir, frames:total, scrolled}));
