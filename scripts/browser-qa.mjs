import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
const origin=process.env.QA_ORIGIN || 'http://127.0.0.1:3066';
const waitingOrigin=process.env.QA_WAITING_ORIGIN || 'http://127.0.0.1:3068';
const campaign='/hospital-website-christmas';
const chrome=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
const safari=await webkit.launch();
const errors=[];
const watch=page=>page.on('pageerror',error=>errors.push(error.message));
const title='Your hospital deserves a better digital front door.';
const widths=[320,360,390,430,768,1024,1280,1440,1920];

async function ready(page,base=origin){
  const response=await page.goto(base+campaign,{waitUntil:'load'});
  assert.equal(response.status(),200);
  await page.evaluate(async()=>{await document.fonts.ready});
  await page.waitForFunction(()=>Array.isArray(window.dataLayer));
  assert.equal((await page.locator('h1').innerText()).replace(/\s+/g,' '),title);
}
async function activate(page,locator){
  await locator.click();
  await page.locator('dialog[open]').waitFor();
}
async function close(page){
  await page.getByRole('button',{name:'Close dialog'}).click();
  await page.locator('dialog[open]').waitFor({state:'detached'});
}
async function prepareLead(page){
  const dialog=page.locator('dialog');
  await dialog.getByRole('button',{name:'Continue'}).click();
  await dialog.getByText('Enter the hospital or clinic name.').waitFor();
  await dialog.getByLabel('Hospital or clinic name').fill('Browser QA Clinic '+Date.now());
  await dialog.getByLabel('City or location').fill('Test City');
  await dialog.getByLabel('Type of healthcare business').selectOption('Specialty hospital');
  await dialog.getByRole('button',{name:'Continue'}).click();
  await dialog.getByLabel('Do you currently have a website?').selectOption('No');
  await dialog.getByLabel('Existing website URL').fill('malformed URL');
  await dialog.getByRole('button',{name:'Back'}).click();
  assert.match(await dialog.getByLabel('Hospital or clinic name').inputValue(),/^Browser QA Clinic/);
  await dialog.getByRole('button',{name:'Continue'}).click();
  assert.equal(await dialog.getByLabel('Do you currently have a website?').inputValue(),'No');
  await dialog.getByRole('button',{name:'Continue'}).click();
  await dialog.getByLabel('Contact person').fill('Campaign QA');
  await dialog.getByLabel('Mobile or WhatsApp',{exact:false}).fill('+91 90000 00567');
  await dialog.getByLabel('Preferred callback time').selectOption('Morning (9 am–12 pm IST)');
  await dialog.getByRole('checkbox',{name:/I agree/}).check();
  await dialog.getByRole('checkbox',{name:/optional campaign analytics/}).check();
  return dialog;
}

const showcaseSelectors=['.showcase','.project-namokar','.project-birthwave','.project-rio'];
const scrollTo=async locator=>locator.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
const currentTime=video=>video.evaluate(node=>node.currentTime);
const paused=video=>video.evaluate(node=>node.paused);

async function moves(page,video) {
  await page.waitForFunction(node=>!node.paused,await video.elementHandle(),{timeout:10000});
  const start=await currentTime(video);
  await page.waitForFunction(({node,start})=>Math.abs(node.currentTime-start)>.16,{
    node:await video.elementHandle(),start
  },{timeout:10000});
}

async function verifyMotion(page,selectors=showcaseSelectors){
  for(const selector of selectors){
    const video=page.locator(selector+' video');
    await scrollTo(page.locator('footer'));
    await scrollTo(video);
    await moves(page,video);
    assert.equal(await video.evaluate(node=>node.muted&&node.loop&&node.playsInline),true);
    assert.equal(await page.locator('.project-film video').evaluateAll(nodes=>nodes.filter(node=>!node.paused).length),1);
    await scrollTo(page.locator('footer'));
    await page.waitForFunction(node=>node.paused,await video.elementHandle(),{timeout:6000});
    const still=await currentTime(video);
    await page.waitForTimeout(180);
    assert.ok(Math.abs(await currentTime(video)-still)<.055,'offscreen playhead remains still '+selector);
    await scrollTo(video);
    await moves(page,video);
    const toggle=page.locator(selector+' .inline-play');
    await toggle.click();
    await page.waitForFunction(node=>node.paused,await video.elementHandle(),{timeout:6000});
    await scrollTo(page.locator('footer'));
    await scrollTo(video);
    await page.waitForTimeout(350);
    assert.equal(await paused(video),true,'manual pause survives return '+selector);
    await toggle.click();
    await moves(page,video);
    await scrollTo(page.locator('footer'));
    await page.waitForFunction(node=>node.paused,await video.elementHandle(),{timeout:6000});
  }
}

async function verifyMarquee(page,canHover=false){
  const logos=page.locator('.logos');
  await scrollTo(logos);
  const read=()=>page.locator('.logo-set').first().locator('li').first().evaluate(node=>node.getBoundingClientRect().left);
  assert.equal(await page.locator('.logo-set').evaluateAll(sets=>Math.abs(sets[0].getBoundingClientRect().width-sets[1].getBoundingClientRect().width)<1),true);
  const x1=await read();
  await page.waitForTimeout(650);
  const x2=await read();
  assert.ok(Math.abs(x2-x1)>8,'logo must actually move');
  if(canHover){
    await logos.hover();
    const hovered=await read();
    await page.waitForTimeout(260);
    assert.ok(Math.abs(await read()-hovered)<1,'hover pauses movement');
    await page.mouse.move(5,5);
  }
  await logos.focus();
  const focused=await read();
  await page.waitForTimeout(260);
  assert.ok(Math.abs(await read()-focused)<1,'keyboard focus pauses movement');
  await logos.evaluate(node=>node.blur());
  const button=page.locator('.logo-motion');
  await button.click();
  await page.waitForFunction(()=>document.querySelector('.logo-motion')?.getAttribute('aria-pressed')==='true'&&getComputedStyle(document.querySelector('.logo-track')).animationPlayState==='paused');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const p1=await read();
  await page.waitForTimeout(330);
  assert.ok(Math.abs(await read()-p1)<1,'accessible control pauses movement');
  await button.click();
  await page.waitForFunction(()=>document.querySelector('.logo-motion')?.getAttribute('aria-pressed')==='false'&&getComputedStyle(document.querySelector('.logo-track')).animationPlayState==='running');
  const r1=await read();
  await page.waitForTimeout(400);
  assert.ok(Math.abs(await read()-r1)>5,'accessible control resumes movement');
  const seam=await page.locator('.logo-track').evaluate(async track=>{
    const [first,second]=track.querySelectorAll('.logo-set');
    const motion=track.getAnimations()[0];
    const period=Number(motion.effect.getTiming().duration);
    motion.pause();
    motion.currentTime=period-16;
    const justBefore=second.firstElementChild.getBoundingClientRect().left;
    motion.currentTime=period+16;
    const justAfter=first.firstElementChild.getBoundingClientRect().left;
    motion.play();
    return Math.abs(justBefore-justAfter);
  });
  assert.ok(seam<3,'no jump at the repeated seam');
}

async function verifyBlockedAutoplay(){
  const page=await chrome.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  watch(page);
  await page.addInitScript(()=>{
    window.blockedPreviewPlays=0;
    let tapped=false;
    addEventListener('pointerdown',()=>{tapped=true;},{once:true});
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if (!tapped) {
        window.blockedPreviewPlays++;
        return Promise.reject(new DOMException('Synthetic autoplay restriction','NotAllowedError'));
      }
      return original.call(this);
    };
  });
  await ready(page);
  const film=page.locator('.project-namokar video');
  await scrollTo(film);
  await page.waitForFunction(()=>window.blockedPreviewPlays>0&&document.querySelector('.project-namokar video')?.currentSrc);
  assert.equal(await paused(film),true);
  await page.locator('.project-namokar .inline-play').click();
  await moves(page,film);
  await page.close();
}

try {
  for(const width of widths){
    const page=await chrome.newPage({viewport:{width,height:width<=430?844:1000},reducedMotion:'reduce'});
    watch(page);
    await ready(page);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow '+width);
    assert.equal(await page.locator('.logo-track').evaluate(node=>getComputedStyle(node).animationName),'none');
    assert.equal(await page.locator('.project-film video').count(),4);
    assert.equal(await page.locator('.project-film video').evaluateAll(nodes=>nodes.every(v=>v.paused&&!v.currentSrc)),true);
    if(width<=430){
      await page.locator('.sticky button').waitFor({state:'hidden'});
      await scrollTo(page.locator('#included'));
      await activate(page,page.locator('.sticky button'));
      assert.equal(await page.locator('.sticky button').isVisible(),false);
      assert.equal(await page.locator('dialog').evaluate(node=>node.clientWidth),width);
      await close(page);
    }
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    if(width<=430) await page.locator('.sticky button').waitFor({state:'hidden'});
    if(process.env.QA_ALL_WIDTHS||width===1440||width===390){
      const out=process.env.QA_SCREENSHOTS;
      if(out){
        const base=width===1440?'desktop':width===390?'mobile':'width-'+width;
        await page.evaluate(async()=>{
          const pictures=Array.from(document.images);
          pictures.forEach(image=>{image.loading='eager'});
          await Promise.allSettled(pictures.map(image=>image.decode()));
        });
        await page.screenshot({path:resolve(out,base+'.png'),fullPage:true,animations:'disabled'});
        await page.screenshot({path:resolve(out,base+'-viewport.png'),animations:'disabled'});
      }
    }
    console.log('Chrome layout, assets and reduced motion:',width);
    await page.close();
  }

  const page=await chrome.newPage({viewport:{width:1280,height:900}});
  watch(page);
  await ready(page);
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x.event).length),0);
  await verifyMarquee(page,true);
  await verifyMotion(page);
  const visibilityVideo=page.locator('.project-rio video');
  await scrollTo(visibilityVideo);
  await moves(page,visibilityVideo);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(node=>node.paused,await visibilityVideo.elementHandle());
  await page.evaluate(()=>{
    Reflect.deleteProperty(document,'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await moves(page,visibilityVideo);
  console.log('Chrome simulated document visibility change pauses and resumes the active preview: passed');
  const comparison=page.locator('.comparison-frame img');
  assert.equal(await comparison.count(),2);
  for(const image of await comparison.all()){
    await scrollTo(image);
    assert.deepEqual(await image.evaluate(async node=>{await node.decode();return [node.naturalWidth,node.naturalHeight];}),[1280,800]);
  }
  const slider=page.getByRole('slider',{name:/Compare the August/});
  await slider.focus();
  await slider.press('End');
  assert.equal(await slider.inputValue(),'100');
  assert.equal(await page.locator('.comparison-frame').evaluate(node=>node.style.getPropertyValue('--split')),'100%');
  await slider.press('Home');
  assert.equal(await slider.inputValue(),'0');
  assert.equal(await page.locator('.comparison-frame').evaluate(node=>node.style.getPropertyValue('--split')),'0%');
  await page.getByRole('link',{name:/^Our work$/i}).click();
  assert.equal(new URL(page.url()).hash,'#work');
  await page.getByText('Who is eligible for the Christmas offer?',{exact:true}).click();
  assert.equal(await page.locator('.faq-list details[open]').count(),1);
  console.log('Chrome desktop measured logo motion, seam, hover, focus and pause; single playback, offscreen pause, return and manual override; accessible comparison: passed');
  for(const placement of ['header','bonus','closing']){
    await activate(page,page.locator(placement==='header'?'.nav-row button':placement==='bonus'?'.assessment .button':'.'+placement+' .button'));
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'detached'});
    await page.waitForFunction(()=>!document.querySelector('.dialog-inner'));
  }
  for(const project of ['The Birthwave','Namokar Eye & Oculoplasty Centre','Rio Children’s Hospital']){
    await activate(page,page.locator('.project-grid').getByRole('button',{name:'Open '+project+' full walkthrough'}));
    const video=page.locator('dialog video');
    await video.evaluate(node=>node.play());
    await page.waitForFunction(()=>document.querySelector('dialog video')?.currentTime > .2);
    await video.evaluate(node=>node.pause());
    assert.equal(await video.evaluate(node=>node.paused),true);
    await close(page);
  }

  const hero=page.locator('.hero .button');
  await hero.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('dialog[open]').count(),1);
  await page.waitForFunction(()=>document.querySelector('dialog[open]')?.contains(document.activeElement));
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement===document.querySelector('.hero .button'));
  await activate(page,hero);
  const dialog=await prepareLead(page);
  await page.route('**/api/campaign/lead',async route=>{
    await new Promise(resolve=>setTimeout(resolve,400));
    await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'QA storage outage. Please retry.'})});
  },{times:1});
  const submit=dialog.getByRole('button',{name:'Unlock My Christmas Offer'});
  await submit.click();
  await dialog.getByRole('button',{name:'Saving your enquiry…'}).waitFor();
  await dialog.getByRole('alert').filter({hasText:'QA storage outage'}).waitFor();
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x.event==='generate_lead').length),0);
  const [response]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/campaign/lead')),submit.click()]);
  assert.equal(response.status(),201);
  const saved=await response.json();
  assert.ok(saved.receipt);
  await dialog.getByRole('heading',{name:'You’re one step closer to a stronger digital presence.'}).waitFor();
  await dialog.getByText('Your website maintenance bonus eligibility will be assessed by our team.').waitFor();
  const events=await page.evaluate(()=>window.dataLayer.filter(x=>x.event).map(x=>x.event));
  assert.equal(events.filter(e=>e==='generate_lead').length,1);
  assert.ok(events.indexOf('lead_submit_attempt')<events.indexOf('generate_lead'));
  assert.ok(events.includes('callback_request'));
  const same = await page.request.post(origin+'/api/campaign/lead', {
    headers:{origin,'Idempotency-Key':response.request().headers()['idempotency-key']}, data:response.request().postDataJSON(),
  });
  assert.equal(same.status(),200);
  assert.deepEqual(await same.json(),{receipt:saved.receipt,duplicate:true,waiting:false});
  const status=await page.request.get(origin+'/api/campaign/lead/'+saved.receipt);
  assert.equal(status.status(),200);
  assert.deepEqual(Object.keys(await status.json()).sort(),['bonusConfirmed','status']);
  await dialog.getByRole('status').filter({hasText:'Manual review required'}).waitFor({timeout:14000});
  const openPrivacy=page.getByRole('button',{name:'Privacy choices'});
  await close(page);
  await activate(page,openPrivacy);
  await page.getByRole('button',{name:'Use essential features only'}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('igt-campaign-analytics')),'no');
  for(const slug of ['privacy','terms']){
    const legal=await page.request.get(origin+campaign+'/'+slug);
    assert.equal(legal.status(),200);
  }
  const invalid=await page.request.post(origin+'/api/campaign/lead',{headers:{origin,'Idempotency-Key':randomUUID()},data:{lead:{}}});
  assert.equal(invalid.status(),422);
  console.log('Chrome navigation, FAQs, CTAs, three video controls, keyboard, lead retry, persistence, consent, analytics and worker status: passed');

  const webkitLayout=await safari.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  watch(webkitLayout);
  await ready(webkitLayout);
  for(const width of widths){
    await webkitLayout.setViewportSize({width,height:width<=430?844:1000});
    assert.equal(await webkitLayout.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'WebKit overflow '+width);
    assert.equal(await webkitLayout.locator('.logo-track').evaluate(node=>getComputedStyle(node).animationName),'none');
    if(process.env.QA_ALL_WIDTHS && process.env.QA_SCREENSHOTS)
      await webkitLayout.screenshot({path:resolve(process.env.QA_SCREENSHOTS,'webkit-width-'+width+'.png'),fullPage:true,animations:'disabled'});
  }
  await webkitLayout.close();
  console.log('WebKit layout and reduced motion at widths:',widths.join(', '));
  const webkitPage=await safari.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  watch(webkitPage);
  await ready(webkitPage,waitingOrigin);
  const menu=webkitPage.locator('.mobile-nav summary');
  await menu.click();
  await webkitPage.getByRole('link',{name:/^Our work$/i}).click();
  assert.equal(new URL(webkitPage.url()).hash,'#work');
  await activate(webkitPage,webkitPage.locator('.sticky button'));
  const waitDialog=await prepareLead(webkitPage);
  const [waitResponse]=await Promise.all([webkitPage.waitForResponse(r=>r.url().endsWith('/api/campaign/lead')),waitDialog.getByRole('button',{name:'Join the waiting list'}).click()]);
  assert.equal(waitResponse.status(),201);
  assert.equal((await waitResponse.json()).waiting,true);
  await waitDialog.getByText('Waiting list enquiry received').waitFor();
  await close(webkitPage);
  assert.equal(await webkitPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await activate(webkitPage,webkitPage.locator('.hero').getByRole('button',{name:/Open The Birthwave full walkthrough/}));
  await webkitPage.locator('dialog video').evaluate(node=>node.play());
  await webkitPage.waitForFunction(()=>document.querySelector('dialog video')?.currentTime > .2);
  await close(webkitPage);
  const motionPage=await safari.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  watch(motionPage);
  await ready(motionPage);
  await verifyMarquee(motionPage);
  await verifyMotion(motionPage);
  const mobileChrome=await chrome.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  watch(mobileChrome);
  await ready(mobileChrome);
  await verifyMarquee(mobileChrome);
  await verifyMotion(mobileChrome,['.project-namokar','.project-birthwave','.project-rio']);
  await mobileChrome.close();
  await verifyBlockedAutoplay();
  assert.deepEqual(errors,[]);
  console.log('Mobile Chrome and WebKit measured logo movement and seam, automatic playback, return and manual override: passed');
  console.log('WebKit mobile navigation, waiting-list, expanded walkthrough and reduced motion; Chrome rejected autoplay manual fallback: passed');
} finally {
  await chrome.close();
  await safari.close();
}
