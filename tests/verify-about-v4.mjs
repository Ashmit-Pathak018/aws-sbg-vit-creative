import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']})
try{for(const [name,w,h,still] of [['desktop',1440,900,false],['mobile',390,844,false],['reduced',390,844,true]]){
 const p=await browser.newPage({viewport:{width:w,height:h},reducedMotion:still?'reduce':'no-preference'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto('http://127.0.0.1:4208/');await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='cloud');await p.locator('.loader-interaction').click();await p.waitForFunction(()=>document.querySelector('.loader-shell')?.dataset.phase==='landing');await p.waitForTimeout(800)
 const seek=async a=>{await p.evaluate(a=>{const host=document.querySelector('.loader-shell'),stage=document.querySelector('.hero-scroll-stage'),span=4.2*document.querySelector('.experience-pin').offsetHeight;host.scrollTop=stage.offsetTop+stage.offsetHeight-host.clientHeight-span+a*span},a);await p.waitForTimeout(1000)}
 if(still)await p.locator('.philosophy-v4').scrollIntoViewIfNeeded();else await seek(.72)
 const tabs=p.getByRole('tablist',{name:'Explore the club philosophy'})
 for(const word of ['LEARN','BUILD','CONNECT']){
  const tab=tabs.getByRole('tab',{name:new RegExp(word)});await tab.click();await p.waitForTimeout(1100)
  const data=await p.locator('.world-state[aria-hidden=false]').evaluate(e=>({word:e.querySelector('h3').getAttribute('aria-label'),image:e.querySelector('img').naturalWidth,visible:getComputedStyle(e).visibility,titleWidth:e.querySelector('h3').getBoundingClientRect().width,stageWidth:e.clientWidth,stageHeight:e.clientHeight,clip:getComputedStyle(e).clipPath}))
  console.log(name,word,JSON.stringify(data));if(data.word!==word||!data.image||data.stageHeight<200||data.titleWidth>data.stageWidth+2)throw Error('bad layout '+JSON.stringify(data))
  if(!still)await p.screenshot({path:'screenshots/about-v4-'+name+'-'+word.toLowerCase()+'.png'})
 }
 await p.getByRole('tab',{name:/CONNECT/}).focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(1100);console.log('keyboard',await p.locator('.philosophy-v4').getAttribute('data-world'))
 await tabs.getByRole('tab',{name:/BUILD/}).click();await tabs.getByRole('tab',{name:/CONNECT/}).click();await tabs.getByRole('tab',{name:/LEARN/}).click();await p.waitForTimeout(1100);console.log('rapid',await p.locator('.philosophy-v4').getAttribute('data-world'),'visible',await p.locator('.world-state').evaluateAll(es=>es.filter(e=>getComputedStyle(e).visibility==='visible'&&Number(getComputedStyle(e).opacity)>.5).length))
 if(!still){await seek(.94);console.log('identity',await p.locator('#about').getAttribute('data-phase'));await seek(.51);console.log('portal',await p.locator('#about').getAttribute('data-phase'));await seek(.72);console.log('return',await p.locator('.philosophy-v4').getAttribute('data-world'))}
 console.log('errors',JSON.stringify(errors));await p.close()
}}finally{await browser.close()}
