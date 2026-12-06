import {chromium} from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const dir=path.resolve('_demo');await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try {
const gpu=await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo');console.log('GPU',JSON.stringify({devices:gpu.gpu.devices,webgl:gpu.gpu.featureStatus?.webgl}));
const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,recordVideo:{dir,size:{width:1920,height:1080}},reducedMotion:'no-preference'});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
const wait=ms=>page.waitForTimeout(ms);
await page.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='cloud',{},{timeout:20000});await wait(2200);
console.log('Portrait ready');await page.screenshot({path:path.join(dir,'01-intro.png')});
await page.mouse.move(960,480,{steps:12});await page.mouse.click(960,480);
await page.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='landing',{},{timeout:20000});
console.log('Hero ready');await wait(1900);await page.mouse.move(1480,350,{steps:18});await wait(950);await page.screenshot({path:path.join(dir,'02-hero.png')});await wait(3200);
async function scrollToFraction(fraction,duration){await page.evaluate(({fraction,duration})=>new Promise(resolve=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),from=host.scrollTop,to=stage.offsetTop+(stage.offsetHeight-host.clientHeight)*fraction,t0=performance.now();function tick(now){const t=Math.min(1,(now-t0)/duration),k=t*t*(3-2*t);host.scrollTop=from+(to-from)*k;if(t<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)}),{fraction,duration});}
await scrollToFraction(.34,3600);await page.waitForFunction(()=>!document.querySelector('#events').inert,{},{timeout:12000});await wait(1500);console.log('Events ready');
await scrollToFraction(.34+.66*2/5,3400);await wait(1500);await page.screenshot({path:path.join(dir,'03-events.png')});
await page.mouse.move(960,540,{steps:20});await wait(750);await page.mouse.click(960,540);await wait(550);
if(await page.locator('.event-world').count()===0){console.log('Using accessible event action');await page.locator('.genome-image-hint').click();}
await page.locator('.event-world').waitFor({state:'visible',timeout:10000});await wait(1900);console.log('Detail',await page.locator('#event-detail-title').getAttribute('aria-label'));await page.screenshot({path:path.join(dir,'04-detail.png')});await wait(2500);
await page.keyboard.press('Escape');await page.locator('.event-world').waitFor({state:'detached',timeout:12000});await wait(1800);await scrollToFraction(.34+.66*3/5,1800);await wait(1500);
console.log('Errors',JSON.stringify(errors));const video=page.video();await context.close();const raw=await video.path();const out=path.join(dir,'AWS-SBG-Demo.mp4');
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:'inherit'});
await fs.copyFile(out,'C:/Users/ASMIT/Downloads/AWS-SBG-Demo.mp4');console.log('Video',out);console.log(execFileSync('ffprobe',['-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,avg_frame_rate','-of','json',out],{encoding:'utf8'}));
}finally{await browser.close()}
