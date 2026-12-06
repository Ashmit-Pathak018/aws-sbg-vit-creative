import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,700))});
await page.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await page.waitForTimeout(500);
await page.screenshot({path:'screenshots/jassy-particles.png'});
await page.locator('.loader-interaction').click();await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');console.log('landing',await page.locator('h1').getAttribute('aria-label'),'errors',JSON.stringify(errors));
await page.goto('http://127.0.0.1:4208/?intro=cloud',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await page.screenshot({path:'screenshots/jassy-cloud-option.png'});console.log('cloud mode',await page.locator('[role=status]').innerText());await browser.close();
