import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,true]]){
const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:still?'reduce':'no-preference'});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
await p.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await p.waitForTimeout(1200);
if(!still){await p.locator('.loader-shell').evaluate(e=>e.scrollTop=(document.querySelector('.hero-scroll-stage').offsetHeight-e.clientHeight)*.17);await p.waitForTimeout(950);await p.screenshot({path:'screenshots/genome-transition.png'});await p.locator('.loader-shell').evaluate(e=>e.scrollTop=0);await p.waitForTimeout(800)}
await p.locator('.hero-scroll').click();await p.waitForTimeout(1800);
console.log(name,'scene',await p.locator('#events').evaluate(e=>({opacity:getComputedStyle(e).opacity,inert:e.inert,top:e.getBoundingClientRect().top})));
await p.screenshot({path:'screenshots/genome-'+name+'.png'});
await p.getByRole('button',{name:'Focus Applied intelligence'}).click();await p.waitForTimeout(1200);console.log('focus',await p.locator('.genome-counter strong').innerText());
await p.getByRole('button',{name:'Open Applied intelligence event details'}).click();await p.waitForTimeout(900);console.log('dialog',await p.locator('dialog').evaluate(e=>e.open));await p.screenshot({path:'screenshots/genome-detail-'+name+'.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(800);console.log('closed',!(await p.locator('dialog').evaluate(e=>e.open)),'errors',JSON.stringify(errs));
await p.close()
}
await browser.close();