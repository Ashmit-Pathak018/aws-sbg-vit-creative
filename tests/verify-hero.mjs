import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,...(name==='mobile'?{reducedMotion:'reduce'}:{})});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 await page.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');
 await page.locator('.loader-interaction').click();await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await page.waitForTimeout(1700);
 await page.screenshot({path:'screenshots/hero-'+name+'.png'});
 console.log(name,await page.locator('.loader-shell').evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight,overflow:el.scrollWidth-el.clientWidth})),await page.locator('.hero-frame').evaluate(el=>getComputedStyle(el).position));
 if(name==='desktop'){await page.mouse.move(width/2,height/2);await page.waitForTimeout(800);await page.screenshot({path:'screenshots/hero-hover.png'});await page.mouse.move(100,100);await page.locator('.loader-shell').evaluate(el=>el.scrollTop=350);await page.waitForTimeout(750);await page.screenshot({path:'screenshots/hero-scroll.png'});console.log('progress',await page.locator('.hero-frame').evaluate(el=>el.style.getPropertyValue('--journey')));await page.locator('.loader-shell').evaluate(el=>el.scrollTop=0);await page.waitForTimeout(400)}
 else {await page.locator('.hero-menu-toggle').click();console.log('menu',await page.locator('.hero-menu-toggle').getAttribute('aria-expanded'))}
 await page.locator('.hero-nav a[href="#about"]').click();await page.waitForTimeout(1800);await page.screenshot({path:'screenshots/about-'+name+'.png'});console.log('about',await page.locator('#about').evaluate(el=>Math.round(el.getBoundingClientRect().top)),'errors',JSON.stringify(errors));
 await page.close()
}
await browser.close();
