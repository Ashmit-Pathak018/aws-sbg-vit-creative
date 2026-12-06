import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,true]]){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:still?'reduce':'no-preference'}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,500))});
 await p.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await p.waitForTimeout(1300);await p.locator('.hero-scroll').click();await p.waitForTimeout(1800);
 if(!still){await p.locator('.loader-shell').evaluate(el=>el.scrollTop=(document.querySelector('.hero-scroll-stage').offsetHeight-el.clientHeight)*(.34+.66*2/5));await p.waitForTimeout(1500)}else{await p.locator('#events').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);await p.keyboard.press('ArrowRight');await p.waitForTimeout(300)}
 const before=await p.locator('.loader-shell').evaluate(e=>e.scrollTop);
 console.log(name,'before',before,'active',await p.locator('.genome-image-hint').getAttribute('aria-label'));
 await p.getByRole('button',{name:'Open Applied intelligence event details'}).click();
 await p.waitForTimeout(still?200:670);await p.screenshot({path:'screenshots/genome-v34-'+name+'-transition.png'});await p.waitForTimeout(1300);
 await p.screenshot({path:'screenshots/genome-v34-'+name+'-detail.png'});
 console.log('detail',await p.locator('.event-world').isVisible(),'modal count',await p.locator('dialog').count(),'focus',await p.locator('#events').evaluate(e=>e.style.getPropertyValue('--event-focus')));
 await p.mouse.wheel(0,650);await p.waitForTimeout(250);console.log('locked scroll',await p.locator('.loader-shell').evaluate(e=>e.scrollTop));
 await p.keyboard.press('Escape');await p.waitForTimeout(1700);console.log('closed',await p.locator('.event-world').count()===0,'restored',await p.locator('.loader-shell').evaluate(e=>e.scrollTop),'errors',JSON.stringify(errs));await p.screenshot({path:'screenshots/genome-v34-'+name+'-returned.png'});await p.close()
}
await browser.close();
