import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,...(name==='mobile'?{reducedMotion:'reduce'}:{})});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 await page.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');
 await page.locator('button').click({position:{x:Math.floor(width/2),y:Math.floor(height/2)}});
 await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await page.waitForTimeout(650);
 await page.screenshot({path:'screenshots/solid-'+name+'.png'});
 if(name==='desktop'){await page.waitForTimeout(1900);await page.screenshot({path:'screenshots/solid-desktop-rotated.png'})}
 console.log(name,await page.locator('h1').innerText(),'canvas',await page.locator('.solid-hero canvas').count(),'intro',await page.locator('.particle-loader').count(),'overflow',await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'errors',JSON.stringify(errors));
 await page.keyboard.press('r');console.log('replay',await page.locator('.loader-shell').getAttribute('data-phase'));await page.close();
}
await browser.close();
