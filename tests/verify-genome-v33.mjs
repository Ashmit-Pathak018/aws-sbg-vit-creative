import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,true]]){
const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:still?'reduce':'no-preference'});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,500))});
await p.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await p.waitForTimeout(1300);
if(!still){
 for(const [tag,v] of [['entry',.208],['dock',.29]]){await p.locator('.loader-shell').evaluate((el,n)=>el.scrollTop=(document.querySelector('.hero-scroll-stage').offsetHeight-el.clientHeight)*n,v);await p.waitForTimeout(1200);await p.screenshot({path:'screenshots/genome-v33-'+tag+'.png'});}
 await p.locator('.loader-shell').evaluate(el=>el.scrollTop=0);await p.waitForTimeout(900);
}
await p.locator('.hero-scroll').click();await p.waitForTimeout(1900);
console.log(name,'controls removed',await p.locator('.genome-navigation,.genome-footer').count(),'title',await p.locator('.genome-docked-title').evaluate(e=>getComputedStyle(e).opacity));await p.screenshot({path:'screenshots/genome-v33-'+name+'.png'});
if(still){await p.locator('#events').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);await p.keyboard.press('ArrowRight');}else{await p.locator('.loader-shell').evaluate(el=>el.scrollTop=(document.querySelector('.hero-scroll-stage').offsetHeight-el.clientHeight)*(.34+.66*2/5));}
await p.waitForTimeout(1500);console.log('active',await p.locator('.genome-current').innerText());await p.getByRole('button',{name:'Open Applied intelligence event details'}).click();await p.waitForTimeout(900);console.log('dialog',await p.locator('dialog').evaluate(e=>e.open));await p.keyboard.press('Escape');await p.waitForTimeout(800);console.log('closed',!(await p.locator('dialog').evaluate(e=>e.open)),'errors',JSON.stringify(errs));await p.close()
}
await browser.close();
