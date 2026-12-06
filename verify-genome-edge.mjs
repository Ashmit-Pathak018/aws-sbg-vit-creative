import {chromium} from 'playwright-core';
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,500))});
await p.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell').dataset.phase==='landing');await p.waitForTimeout(1000);
const move=async n=>{await p.locator('.loader-shell').evaluate((e,n)=>e.scrollTop=(document.querySelector('.hero-scroll-stage').offsetHeight-e.clientHeight)*n,n);await p.waitForTimeout(1400)};
await move(.30);console.log('mid',await p.locator('#events').evaluate(e=>({inert:e.inert,pointer:getComputedStyle(e).pointerEvents})));await p.mouse.click(720,450);await p.waitForTimeout(500);console.log('mid click opened',await p.locator('.event-world').count());
await move(.34);await p.waitForFunction(()=>!document.querySelector('#events').inert);console.log('ready',await p.locator('#events').evaluate(e=>({inert:e.inert,pointer:getComputedStyle(e).pointerEvents})));
console.log('scrollbar',await p.locator('.loader-shell').evaluate(e=>({width:getComputedStyle(e).scrollbarWidth,overflow:getComputedStyle(e).overflowY,gutter:e.offsetWidth-e.clientWidth,scrollable:e.scrollHeight>e.clientHeight})));
await p.locator('.genome-image-hint').click();await p.waitForTimeout(1800);console.log('ready click opened',await p.locator('.event-world').count());await p.keyboard.press('Escape');await p.waitForTimeout(1600);console.log('closed',await p.locator('.event-world').count()===0,'errors',JSON.stringify(errs));
}finally{await b.close()}
