import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']})
const mode=process.argv[2]||'v5'
try{for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,false],['reduced',390,844,true]]){
 const p=await browser.newPage({viewport:{width:w,height:h},reducedMotion:still?'reduce':'no-preference'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto('http://127.0.0.1:4208/');await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='landing');await p.waitForTimeout(800)
 const seek=async (a,g=1)=>{await p.evaluate(({a,g})=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),span=4.2*document.querySelector('.experience-pin').offsetHeight;host.scrollTop=stage.offsetTop+g*(stage.offsetHeight-host.clientHeight-span)+a*span},{a,g});await p.waitForTimeout(850)}
 const read=()=>p.evaluate(()=>{const e=document.querySelector('.philosophy-v4'),v=document.querySelector('.world-state[aria-hidden=false]'),video=document.querySelector('.about-window video');return {phase:document.querySelector('#about').dataset.phase,world:e.dataset.world,visible:v&&getComputedStyle(v).visibility,height:v?.clientHeight,width:v?.clientWidth,videoPaused:video?.paused,scrollbar:getComputedStyle(document.querySelector('.loader-shell')).scrollbarWidth}})
 if(still){await p.locator('.philosophy-v4').scrollIntoViewIfNeeded()}else{
  await seek(0,.30);console.log(name,'entry gated',await p.locator('#events').evaluate(e=>e.inert));await seek(0,.34+.66*2/5);await p.locator('.genome-image-hint').click();await p.waitForTimeout(1700);console.log('event open',await p.locator('.event-world').count());await p.keyboard.press('Escape');await p.waitForTimeout(1500);console.log('event closed',await p.locator('.event-world').count()===0)
  await seek(.25);await p.screenshot({path:'screenshots/about-'+mode+'-'+name+'-statement.png'})
  await seek(.51);console.log('media',await read());await p.screenshot({path:'screenshots/about-'+mode+'-'+name+'-media.png'})
  await seek(.72)
 }
 const tabs=p.getByRole('tablist',{name:'Explore the club philosophy'});for(const word of ['LEARN','CONNECT','BUILD']){await tabs.getByRole('tab',{name:new RegExp(word)}).click();await p.waitForTimeout(1050);console.log(name,word,await read())}
 await tabs.getByRole('tab',{name:/LEARN/}).click();await tabs.getByRole('tab',{name:/BUILD/}).click();await tabs.getByRole('tab',{name:/CONNECT/}).click();await p.waitForTimeout(1050);console.log('rapid',await read());await p.screenshot({path:'screenshots/about-'+mode+'-'+name+'-connect.png'})
 if(!still){
  const perf=await p.evaluate(()=>new Promise(resolve=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),span=4.2*document.querySelector('.experience-pin').offsetHeight,base=stage.offsetTop+stage.offsetHeight-host.clientHeight-span;let start=0,last=0,frames=[];function tick(t){if(!start){start=t;last=t}const f=Math.min(1,(t-start)/2000);host.scrollTop=base+span*(.23+.72*f);if(t>last)frames.push(t-last);last=t;if(f<1)requestAnimationFrame(tick);else{frames.sort((a,b)=>a-b);resolve({frames:frames.length,medianMs:Math.round(frames[Math.floor(frames.length*.5)]*10)/10,p95Ms:Math.round(frames[Math.floor(frames.length*.95)]*10)/10})}}requestAnimationFrame(tick)}));console.log('scroll benchmark',name,perf)
  await seek(.97);await p.screenshot({path:'screenshots/about-'+mode+'-'+name+'-identity.png'});await seek(.51);await seek(.72);console.log('reverse',await read());await seek(0,.34+.66*3/5);console.log('events returned',await p.locator('#events').evaluate(e=>!e.inert))
 }
 console.log('errors',JSON.stringify(errors));await p.close()
 if(mode==='baseline')break
}}finally{await browser.close()}
