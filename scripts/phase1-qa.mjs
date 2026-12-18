// Playback and interaction QA for the redesigned hero, marquee, portfolio and reels.
// usage: node scripts/phase1-qa.mjs [origin] [recordDir]
import assert from 'node:assert/strict';
import {chromium, webkit} from 'playwright';
const origin = process.argv[2] || 'http://127.0.0.1:3067';
const record = process.argv[3];
const url = origin + '/hospital-website-christmas';
const results = [];
const ok = (name, detail='') => { results.push(['PASS', name, detail]); console.log('PASS', name, detail); };

const t = (page, sel) => page.$eval(sel, v => ({t:v.currentTime, paused:v.paused, src:v.currentSrc}));
const heroVideo = '.hero-laptop-wrap video.is-on';

async function run(browserType, label, viewport, opts={}) {
  const browser = await browserType.launch(browserType === chromium ? {channel:'chrome'} : {});
  const mobile = viewport.width < 700;
  const context = await browser.newContext({viewport, isMobile: mobile && browserType === chromium, hasTouch: mobile,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
    ...(record && !opts.reduced ? {recordVideo:{dir:record, size:viewport}} : {})});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, {waitUntil:'load'});
  await page.evaluate(() => document.fonts.ready);
  const tag = `${label} ${viewport.width}${opts.reduced ? ' reduced-motion' : ''}`;

  if (opts.reduced) {
    await page.waitForTimeout(2500);
    const v = await t(page, '.hero-laptop-wrap video');
    assert.ok(v.paused, 'hero should not autoplay under reduced motion');
    const track = await page.$eval('.logo-track', n => getComputedStyle(n).animationName);
    assert.equal(track, 'none');
    ok(tag, 'no autoplay, static logos');
    await context.close(); await browser.close(); return;
  }

  // Hero autoplay and real advance
  await page.waitForFunction(s => { const v = document.querySelector(s); return v && !v.paused && v.currentTime > .3; }, heroVideo, {timeout:15000});
  const a = await t(page, heroVideo); await page.waitForTimeout(600); const b = await t(page, heroVideo);
  assert.ok(b.t > a.t, 'hero playhead advances');
  const firstSrc = b.src;
  await page.waitForFunction(src => { const v = document.querySelector('.hero-laptop-wrap video.is-on'); return v && v.currentSrc && v.currentSrc !== src && !v.paused; }, firstSrc, {timeout:15000});
  const switched = await t(page, heroVideo);
  ok(tag+' hero', `playing ${b.t.toFixed(2)}s, auto-switched ${firstSrc.split('/').pop()} → ${switched.src.split('/').pop()}`);

  // Manual project switch
  await page.locator('.hero-reel li button').nth(3).click();
  await page.waitForFunction(() => document.querySelector('.hero-laptop-wrap video.is-on')?.currentSrc.includes('rio'), null, {timeout:10000});
  ok(tag+' hero manual', 'Rio selected');

  // Logo marquee moves
  const x1 = await page.$eval('.logo-track', n => new DOMMatrix(getComputedStyle(n).transform).m41);
  await page.waitForTimeout(1200);
  const x2 = await page.$eval('.logo-track', n => new DOMMatrix(getComputedStyle(n).transform).m41);
  assert.ok(Math.abs(x2 - x1) > 5, 'logos move');
  ok(tag+' marquee', `moved ${Math.abs(x2-x1).toFixed(1)}px in 1.2s`);

  // Portfolio plays when visible, hero pauses
  await page.locator('#gallery-stage').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('#gallery-stage').scrollIntoView({block:'center'}));
  await page.waitForFunction(() => { const v = document.querySelector('.slide.is-active video'); return v && !v.paused && v.currentTime > .2; }, null, {timeout:12000});
  const heroPaused = await page.$eval(heroVideo, v => v.paused);
  assert.ok(heroPaused, 'hero pauses off-screen');
  const mode = await page.$eval('.gallery', n => n.dataset.mode);
  assert.equal(mode, 'mobile', 'portfolio opens on the mobile walkthrough');
  ok(tag+' portfolio', `playing in ${mode} mode first, hero paused off-screen`);

  // Auto sequence: mobile → desktop on the same project → next project on mobile
  const first = await page.locator('.gallery-copy h3').innerText();
  await page.waitForFunction(() => document.querySelector('.gallery')?.dataset.mode === 'desktop', null, {timeout:15000});
  await page.waitForFunction(() => { const v = document.querySelector('.slide.is-active video'); return v && v.currentSrc.includes('-d') && !v.paused; }, null, {timeout:8000});
  assert.equal(await page.locator('.gallery-copy h3').innerText(), first);
  await page.waitForFunction(n => document.querySelector('.gallery-copy h3')?.textContent !== n, first, {timeout:15000});
  assert.equal(await page.$eval('.gallery', n => n.dataset.mode), 'mobile');
  ok(tag+' sequence', `${first}: mobile → desktop → ${await page.locator('.gallery-copy h3').innerText()} (mobile)`);

  // Arrows
  const name0 = await page.locator('.gallery-copy h3').innerText();
  await page.getByRole('button', {name:'Next project'}).click();
  await page.waitForFunction(n => document.querySelector('.gallery-copy h3')?.textContent !== n, name0);
  const name1 = await page.locator('.gallery-copy h3').innerText();
  ok(tag+' arrows', `${name0} → ${name1}`);

  // Swipe / drag
  const box = await page.locator('#gallery-stage').boundingBox();
  const y = box.y + box.height/2, x = box.x + box.width*.7;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i=1;i<=8;i++) await page.mouse.move(x - i*28, y + i, {steps:2});
  await page.mouse.up();
  await page.waitForFunction(n => document.querySelector('.gallery-copy h3')?.textContent !== n, name1, {timeout:4000});
  ok(tag+' swipe', `${name1} → ${await page.locator('.gallery-copy h3').innerText()}`);

  // Keyboard
  await page.locator('#gallery-stage').focus();
  const before = await page.locator('.gallery-copy h3').innerText();
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(n => document.querySelector('.gallery-copy h3')?.textContent !== n, before);
  ok(tag+' keyboard', 'ArrowLeft changes project');

  // Device toggle keeps project and swaps to the genuine recording
  const project = await page.locator('.gallery-copy h3').innerText();
  for (const target of ['Desktop','Mobile']) {
    await page.getByRole('button', {name:target, exact:true}).click();
    const suffix = target === 'Mobile' ? '-m.mp4' : '-d';
    await page.waitForFunction(s => { const v = document.querySelector('.slide.is-active video'); return v && v.currentSrc.includes(s) && !v.paused && v.currentTime > .15; }, suffix, {timeout:12000});
    assert.equal(await page.locator('.gallery-copy h3').innerText(), project);
    ok(tag+' toggle '+target, (await t(page, '.slide.is-active video')).src.split('/').pop()+' · '+project);
  }

  // A manual device choice is respected: auto-advance keeps the phone view
  const chosen = await page.locator('.gallery-copy h3').innerText();
  await page.waitForFunction(n => document.querySelector('.gallery-copy h3')?.textContent !== n, chosen, {timeout:15000});
  assert.equal(await page.$eval('.gallery', n => n.dataset.mode), 'mobile');
  ok(tag+' manual choice', `stayed on mobile while advancing from ${chosen}`);

  // Reels: active reel plays, others stay paused
  await page.evaluate(() => document.querySelector('.reels-track').scrollIntoView({block:'center'}));
  await page.waitForFunction(() => { const v = document.querySelector('.reel.is-active video'); return v && !v.paused && v.currentTime > .2; }, null, {timeout:12000});
  const playingReels = await page.$$eval('.reel video', vs => vs.filter(v => !v.paused).length);
  assert.equal(playingReels, 1);
  const galleryPaused = await page.$eval('.slide.is-active video', v => v.paused);
  assert.ok(galleryPaused, 'gallery pauses when reels take over');
  await page.getByRole('button', {name:'Next landing page'}).click();
  await page.waitForFunction(() => document.querySelectorAll('.reel')[1]?.classList.contains('is-active'));
  const reelSet = await page.$$eval('.reel', rs => rs.map(r => r.querySelector('.reel-caption')?.textContent));
  assert.equal(new Set(reelSet).size, reelSet.length, 'no repeated landing page');
  const clients = await page.$$eval('.reel-caption>span', ss => new Set(ss.map(s => s.textContent)).size);
  assert.equal(clients, reelSet.length, 'one landing page per client');
  ok(tag+' reels', `${reelSet.length} distinct pages from ${clients} clients, one playing, gallery paused, next works`);

  // Search proof tabs
  await page.locator('.proof-tabs').scrollIntoViewIfNeeded();
  await page.locator('#proof-tab-birthwave').click();
  await page.waitForFunction(() => document.querySelector('.proof-shot img')?.getAttribute('src').includes('birthwave'));
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('.proof-shot img')?.getAttribute('src').includes('namokar'));
  assert.ok(await page.locator('.proof-note').innerText().then(t => t.includes('Search results may vary')));
  ok(tag+' search proof', 'tabs switch by click and arrow key; caveat shown');

  // Hidden tab pauses
  if (browserType === chromium) {
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', {value:true, configurable:true}); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(300);
    assert.equal(await page.$$eval('video', vs => vs.filter(v => !v.paused).length), 0);
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', {value:false, configurable:true}); document.dispatchEvent(new Event('visibilitychange')); });
    ok(tag+' hidden tab', 'all video paused');
  }

  // Enquiry dialog still opens from the hero CTA
  await page.evaluate(() => scrollTo(0,0));
  await page.locator('.hero-actions .button').click();
  await page.locator('dialog[open]').waitFor();
  await page.getByRole('button', {name:'Close dialog'}).click();
  ok(tag+' enquiry', 'hero CTA opens the qualification form');
  await page.locator('.landing-offer .button').click();
  await page.locator('dialog[open]').waitFor();
  assert.match(await page.locator('dialog[open] .eyebrow').first().innerText(), /landing page enquiry/i);
  await page.getByRole('button', {name:'Close dialog'}).click();
  ok(tag+' landing enquiry', 'landing-page CTA opens a landing-page enquiry');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(overflow, 0);
  assert.deepEqual(errors, []);
  ok(tag+' layout', 'no horizontal overflow, no console errors');
  await context.close(); await browser.close();
}

for (const [type,label] of [[chromium,'chromium'],[webkit,'webkit']]) {
  for (const width of [390, 1440]) await run(type, label, {width, height: width < 700 ? 844 : 900});
}
await run(chromium, 'chromium', {width:1440, height:900}, {reduced:true});
console.log(`\n${results.length} checks passed`);
