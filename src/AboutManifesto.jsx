import React,{useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import BuilderPhilosophy from './BuilderPhilosophy'
import {events} from './EventGenome'
import './about-manifesto.css'

const review=import.meta.env.MODE==='club-review'
const photoTiles=[
 {title:'Club team',image:'/club-review/team.webp'},
 {title:'Workshop speaker',image:'/club-review/speaker.webp'},
 {title:'HackQuest',image:'/club-review/hackquest-team.webp'},
 {title:'HackQuest venue',image:'/club-review/hackquest-hall.webp'},
 {title:'AWS 106 bootcamp',image:'/club-review/bootcamp.webp'},
 {title:"Quanta ’26",image:'/club-review/quanta.webp',video:'/club-review/quanta.mp4'}
]
const montage=review?photoTiles:events
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const ramp=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
function Letters({word,trail=false}){return <span className="about-letters" aria-hidden="true">{Array.from(word).map((c,i)=><span className="about-letter" key={i}>{trail&&c!==' '&&<><span className="type-echo echo-back" data-char={c}/><span className="type-echo echo-front" data-char={c}/></>}{c===' '?'\u00a0':c}</span>)}</span>}
function MediaPortal({clip,still}){
 return <div className="about-window about-panel" aria-hidden="true">
  <svg className="about-window-svg" width="0" height="0" aria-hidden="true"><defs>
   <mask id="about-v3-mask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" style={{maskType:'luminance'}}>
    <rect className="portal-fill" x="0" y="0" width="100%" height="100%" fill="white" opacity="0"/>
    <text className="portal-mask-type" fill="white" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" textAnchor="middle" dominantBaseline="central" lengthAdjust="spacingAndGlyphs">BUILD</text>
   </mask>
  </defs></svg>
  <div className="about-portal-surface">
   <div className={"about-montage-full "+(review?"about-real-media":"")}>{montage.map((e,i)=><div key={e.title} className="about-media-tile" style={{'--tile-i':i}}><img src={e.image} alt=""/>{e.video&&!still&&<video ref={clip} src={e.video} poster={e.image} muted loop playsInline preload="none" aria-hidden="true"/>}</div>)}</div>
   <div className="portal-tone"/>
  </div>
  <div className="about-window-label"><span>FROM CURIOSITY TO CREATION</span><strong>Ideas in motion.</strong><small>{review?'AWS SBG / VIT VELLORE — real club moments':'Concept imagery / replaceable with club photography'}</small></div>
 </div>
}
export default function AboutManifesto({still,api}){
 const root=useRef(),clip=useRef()
 useLayoutEffect(()=>{
  const el=root.current
  if(still){api.current=()=>{};return()=>{api.current=null}}
  const q=gsap.utils.selector(el)
  const ctx=gsap.context(()=>{
   const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
   // Shared word origin technique adapted from Antoine Wodniack / Codrops-GSAP-Scroll.
   const measure=()=>q('.about-word').forEach(word=>{const rect=word.getBoundingClientRect();word.querySelectorAll('.about-letter').forEach(char=>{const r=char.getBoundingClientRect();char.style.transformOrigin=(rect.left+rect.width*.5-r.left)+'px 50%'})})
   measure()
   const statement=q(".about-statement")[0],philosophy=q(".about-philosophy")[0],identity=q(".about-identity")[0],portal=q(".about-window")[0],surface=q(".about-portal-surface")[0],mask=q(".portal-mask-type")[0],fill=q(".portal-fill")[0],anchor=q(".build-anchor")[0],tiles=q(".about-media-tile"),echoes=q(".type-echo"),build=q(".build-anchor .about-letters")[0],label=q(".about-window-label")[0];
   let bounds=null,lastProgress=-1,raf=0,previousPortal=-1,previousPhase="",videoWanted=false,disposed=false
   const syncVideo=()=>{const video=clip.current;if(!video)return;const wanted=!disposed&&lastProgress>=.335&&lastProgress<.60&&!document.hidden;if(wanted===videoWanted)return;videoWanted=wanted;if(wanted)video.play().then(()=>{if(!videoWanted||disposed)video.pause()}).catch(()=>{videoWanted=false});else video.pause()}
   function readBounds(){
    const r=el.getBoundingClientRect(),a=anchor.getBoundingClientRect(),style=getComputedStyle(anchor);
    // Read untransformed layout through offsets; the anchor is never itself translated.
    let x=0,y=0,node=anchor;while(node&&node!==el){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent}
    if(node!==el){x=a.left-r.left;y=a.top-r.top}
    bounds={w:r.width,h:r.height,x:x+anchor.offsetWidth/2,y:y+anchor.offsetHeight/2,width:anchor.offsetWidth,font:parseFloat(style.fontSize)||100};
    const maskRoot=mask.parentElement;maskRoot.setAttribute("width",r.width);maskRoot.setAttribute("height",r.height);fill.setAttribute("width",r.width);fill.setAttribute("height",r.height);previousPortal=-1;
   }
   function renderPortal(p){
    if(!bounds)return;p=clamp(p,0,.61);if(previousPortal===p)return;previousPortal=p;const {w,h,x,y,width,font}=bounds;
    const appear=ramp(p,.265,.315),zoom=ramp(p,.345,.46),open=ramp(p,.415,.495),end=ramp(p,.53,.61);
    const travel=ramp(p,.295,.345),cx=mix(x,w*.5,travel),cy=mix(y,h*.5,travel);
    const wordWidth=mix(width,w*.86,travel)*(1+zoom*5.2),fs=mix(font,Math.min(w*.24,h*.38),travel)*(1+zoom*5.2);
    mask.setAttribute("x",cx);mask.setAttribute("y",cy);mask.setAttribute("font-size",fs);mask.setAttribute("textLength",Math.max(1,wordWidth));fill.setAttribute("opacity",open);
    portal.style.opacity=appear*(1-end);portal.style.visibility=appear>0&&end<1?"visible":"hidden";
    // Mask and montage share one surface, so the moving footage never swaps layers.
    surface.style.transform="scale("+(1+.065*end)+")";
    const spread=(1-open)*.045;tiles.forEach((tile,i)=>{const col=i%3-1,row=Math.floor(i/3)-.5;tile.style.transform="translate3d("+(col*spread*w)+"px,"+(row*spread*h)+"px,0) scale("+(1+.08*(1-open))+")"});
    label.style.opacity=ramp(p,.465,.505)*(1-end);label.style.transform="translateY("+(20*(1-ramp(p,.465,.505))-24*end)+"px)";
    build.style.opacity=1-appear;
    const kick=Math.sin(Math.PI*ramp(p,.13,.27)),release=Math.sin(Math.PI*ramp(p,.25,.37));
    echoes.forEach((echo,i)=>{const layer=i%2?1:2,sign=i%4<2?1:-1;echo.style.transform="translate3d("+(sign*layer*(kick*6+release*12))+"px,"+(layer*(kick*12-release*20))+"px,0)";echo.style.opacity=(kick*.36+release*.32)/layer});
   }
   readBounds();const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{readBounds();renderPortal(lastProgress)})});ro.observe(el);
   tl.set(q('.about-statement'),{autoAlpha:0},0).set(q('.about-philosophy'),{autoAlpha:0},0).set(q('.about-identity'),{autoAlpha:0},0)
   tl.fromTo(q('.about-statement'),{autoAlpha:0},{autoAlpha:1,duration:.065},.105)
   // The staggered ghosts inherit a shared word centre, adapted from the researched kinetic-type method.
   tl.fromTo(q('.statement-line .about-letter'),{yPercent:i=>i%2?95:-95,rotationX:i=>i%2?-55:55,scale:.72,opacity:0},{yPercent:0,rotationX:0,scale:1,opacity:1,stagger:{each:.0024,from:'center'},duration:.085,ease:'power3.out'},.125)
   tl.fromTo(q('.statement-kicker,.statement-aside'),{y:20,opacity:0},{y:0,opacity:1,duration:.055},.18)
   tl.to(q('.statement-line:nth-child(1) .about-letter'),{yPercent:-145,xPercent:i=>i%2?20:-20,rotationX:60,opacity:0,stagger:.003,duration:.08},.265)
   tl.to(q('.statement-line:nth-child(2) .about-letter'),{yPercent:145,rotationX:-55,opacity:0,stagger:{each:.003,from:'end'},duration:.085},.275)
   tl.to(q('.build-prefix,.build-period'),{yPercent:110,opacity:0,duration:.065},.27)
   tl.to(q('.about-statement .statement-kicker,.about-statement .statement-aside'),{opacity:0,y:-15,duration:.07},.285)
   tl.to(q('.about-statement'),{autoAlpha:0,duration:.035},.35)
   // Keep the philosophy composition intact, but reveal it through an expanding central aperture.
   tl.fromTo(q('.about-philosophy'),{autoAlpha:1,clipPath:'inset(50% 0 50% 0)'},{autoAlpha:1,clipPath:'inset(0% 0 0% 0)',duration:.09},.535)
   tl.fromTo(q('.world-visual,.world-footer'),{y:25,opacity:0},{y:0,opacity:1,stagger:.012,duration:.065,ease:'power3.out'},.555)
   tl.to(q('.about-philosophy'),{clipPath:'inset(0% 0 100% 0)',duration:.065},.80)
   tl.fromTo(q('.about-identity'),{autoAlpha:1,clipPath:'inset(100% 0 0% 0)'},{autoAlpha:1,clipPath:'inset(0% 0 0% 0)',duration:.075},.80)
   tl.fromTo(q('.about-identity .about-letter'),{yPercent:105,rotationX:-45,opacity:0},{yPercent:0,rotationX:0,opacity:1,stagger:{each:.0015,from:'start'},duration:.075,ease:'power3.out'},.835)
   tl.fromTo(q('.identity-copy'),{opacity:0,y:25},{opacity:1,y:0,duration:.075},.91)
   // Explicit end marker: progress remains normalized to the shared sticky stage.
   tl.to({}, {duration:1},0)
   api.current=p=>{
    if(p===lastProgress)return;lastProgress=p;tl.progress(p);renderPortal(p);syncVideo()
    const phase=p<.12?"converging":p<.31?"statement":p<.55?"expansion":p<.81?"pillars":"identity";if(phase!==previousPhase){el.dataset.phase=phase;previousPhase=phase}
    const a=p<.17||p>=.31,b=p<.59||p>=.80,c=p<.86;if(statement.inert!==a)statement.inert=a;if(philosophy.inert!==b)philosophy.inert=b;if(identity.inert!==c)identity.inert=c
   }
   api.current(0)
   document.addEventListener("visibilitychange",syncVideo)
   return()=>{disposed=true;videoWanted=false;clip.current?.pause();document.removeEventListener("visibilitychange",syncVideo);ro.disconnect();cancelAnimationFrame(raf)}
  },el)
  return()=>{clip.current?.pause();ctx.revert();api.current=null}
 },[still,api])
 return <section ref={root} id="about" className={'about-manifesto '+(still?'about-still':'')} aria-label="About AWS Student Builder Group">
  <div className="about-statement about-panel">
   <div className="statement-kicker"><span>02 / WHO WE ARE</span><span>THE BUILDER MANIFESTO</span></div>
   <h2 aria-label="We don't just learn. We build." className="statement-heading">
    <span className="statement-line about-word"><Letters word="WE DON'T" trail/></span>
    <span className="statement-line about-word statement-outline"><Letters word="JUST LEARN." trail/></span>
    <span className="statement-line about-word statement-accent"><span className="build-prefix"><Letters word="WE "/></span><span className="build-anchor"><Letters word="BUILD" trail/></span><span className="build-period">.</span></span>
   </h2>
   <div className="statement-aside"><span>STUDENT-LED. CLOUD-POWERED.</span><span>Ideas into reality <b>↘</b></span></div>
  </div>
  <MediaPortal clip={clip} still={still}/>
  <BuilderPhilosophy still={still} montage={montage} review={review}/>
  <div className="about-identity about-panel">
   <div className="statement-kicker"><span>02 / OUR IDENTITY</span><span>AWS SBG × VIT VELLORE</span></div>
   <h2 aria-label="Built by students. For the builders of tomorrow."><span className="about-word"><Letters word="Built by students."/></span><span className="about-word"><Letters word="For the builders"/></span><span className="about-word"><Letters word="of tomorrow."/></span></h2>
   <div className="identity-copy"><span>STUDENT-LED.<br/>CLOUD-POWERED.</span><p>A community at VIT Vellore exploring cloud computing, artificial intelligence and emerging technologies through hands-on experiences and collaborative projects.</p></div>
  </div>
 </section>
}
