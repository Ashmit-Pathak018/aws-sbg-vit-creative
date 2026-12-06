import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']})
try{
for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,false],['reduced',390,844,true]]){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:still?'reduce':'no-preference'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.goto('http://127.0.0.1:4208/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='landing');await p.waitForTimeout(1000)
 const read=()=>p.evaluate(()=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),pin=document.querySelector('.experience-pin'),a=document.querySelector('#about');return {scroll:host.scrollTop,distance:stage.offsetHeight-host.clientHeight-4.2*pin.offsetHeight,phase:a.dataset.phase,visibility:getComputedStyle(a).visibility,opacity:getComputedStyle(a).opacity,scrollbar:getComputedStyle(host).scrollbarWidth,width:host.scrollWidth,client:host.clientWidth,inert:document.querySelector('#events').inert}})
 const seek=async (gallery,about=0)=>{await p.evaluate(({gallery,about})=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),span=4.2*document.querySelector('.experience-pin').offsetHeight,distance=stage.offsetHeight-host.clientHeight-span;host.scrollTop=stage.offsetTop+gallery*distance+about*span},{gallery,about});await p.waitForTimeout(1150)}
 if(still){await p.locator('#about').scrollIntoViewIfNeeded();await p.locator('.about-pillar-button').nth(0).click();console.log(name,await read(),'pillar',await p.locator('.about-pillar.is-active').innerText(),'errors',errors);await p.close();continue}
 await seek(.34+.66*2/5);console.log(name,'events',await read());await p.locator('.genome-image-hint').click();await p.waitForTimeout(1700);console.log('opened',await p.locator('.event-world').count());await p.keyboard.press('Escape');await p.waitForTimeout(1500);console.log('closed',await p.locator('.event-world').count())
 for(const [label,f] of [['collage',.105],['statement',.25],['window',.355],['full',.50],['pillars',.72],['identity',.99]]){await seek(1,f);console.log(label,await read());await p.screenshot({path:'screenshots/about-'+name+'-'+label+'.png'})}
 await seek(1,.72);await p.locator('.about-pillar-button').nth(0).click();console.log('pillar',await p.locator('.about-pillar.is-active').innerText());await seek(.34+.66*4/5);console.log('reverse',await read(),'errors',JSON.stringify(errors));await p.close()
}
}finally{await browser.close()}
