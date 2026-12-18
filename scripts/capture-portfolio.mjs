import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const urls = {birthwave:'https://www.thebirthwave.in/',namokar:'https://www.namokareyecare.com/',rio:'https://www.riochildrenshospital.com/'};
await mkdir('../captures',{recursive:true});
const browser = await chromium.launch({channel:'chrome',args:['--no-sandbox']});
const visit = async (id,url,mobile=false) => {
  const viewport = mobile ? {width:390,height:820} : {width:1280,height:800};
  const context = await browser.newContext({viewport,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,...(!mobile && {recordVideo:{dir:'../captures',size:{width:960,height:600}}})});
  await context.route(/google-analytics|googletagmanager|facebook\.com\/tr|clarity\.ms|doubleclick|hotjar/i,r=>r.abort());
  const page = await context.newPage();
  const started=performance.now();
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
  await page.evaluate(async()=>{await document.fonts.ready});
  await page.waitForTimeout(2300);
  if(id==='rio'){
    const close=page.getByRole('button',{name:'Close',exact:true});
    if(await close.isVisible()) await close.click();
    await page.waitForTimeout(350);
  }
  const trim=((performance.now()-started)/1000).toFixed(2);
  const name=id+(mobile?'-mobile':'');
  console.log(name, await page.title(), await page.locator('header img').evaluateAll(nodes=>nodes.map(n=>[n.alt,n.currentSrc]).slice(0,7)));
  await page.screenshot({path:'../captures/'+name+'.png',animations:'disabled',timeout:12000});
  if(!mobile) {
    for(const y of [590,1170,1900,2460]) {
      await page.evaluate((offset)=>window.scrollTo({top:offset,behavior:'smooth'}),y);
      await page.waitForTimeout(2100);
    }
    await page.waitForTimeout(2000);
  }
  const recording=page.video();
  await context.close();
  const dest='public/media/'+name;
  execFileSync('cwebp',['-quiet','-q','82','../captures/'+name+'.png','-o',dest+'.webp']);
  if(recording) {
    const path=await recording.path();
    for(const [ext, args] of [['mp4',['-c:v','libx264','-crf','24','-movflags','+faststart']],['webm',['-c:v','libvpx-vp9','-crf','32','-b:v','0']]]) {
      execFileSync('ffmpeg',['-loglevel','error','-y','-ss',trim,'-i',path,'-t','10','-an','-pix_fmt','yuv420p', ...args,dest+'.'+ext]);
    }
  }
};
const selected=process.argv.slice(2);
const captures=Object.entries(urls).filter(([id])=>!selected.length||selected.includes(id)).map(([id,url])=>visit(id,url));
if(!selected.length||selected.includes('birthwave')) captures.push(visit('birthwave',urls.birthwave,true));
for(const result of await Promise.allSettled(captures)) if(result.status==='rejected') console.error(result.reason);
await browser.close();
