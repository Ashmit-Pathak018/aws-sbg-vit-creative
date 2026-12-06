import React,{useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import './builder-philosophy.css'

const worlds=[
 {word:'LEARN',number:'01',caption:'Curiosity is the starting point.',description:'Explore cloud computing, AI and emerging technologies through shared learning and technical sessions.',image:1,secondary:4,tag:'KNOWLEDGE / DISCOVERY',accent:'#c6a8ff'},
 {word:'BUILD',number:'02',caption:'Ideas become infrastructure.',description:'Put knowledge into practice through workshops, hands-on projects and experimentation.',image:3,secondary:4,tag:'EXPERIMENT / CREATE',accent:'#ffab4c'},
 {word:'CONNECT',number:'03',caption:'Better, together.',description:'Exchange ideas and grow alongside a community of curious student developers.',image:2,secondary:0,tag:'COMMUNITY / COLLABORATION',accent:'#9dded5'}
]
const nodes=[[18,58],[42,24],[72,35],[96,15],[111,66],[75,86],[35,95]]
function Diagram({index}){
 return <svg className="world-diagram" viewBox="0 0 130 110" aria-hidden="true">
  {index===0?<g className="diagram-learn">
   {Array.from({length:5},(_,i)=><path key={i} d={'M12 '+(15+i*20)+'H118 M'+(15+i*25)+' 8V103'} opacity=".25"/>)}
   {[15,40,65,90,115].map((x,i)=><circle key={x} cx={x} cy={[75,35,55,15,35][i]} r="3" className="diagram-point"/>)}
   <path d="M15 75L40 35 65 55 90 15 115 35" className="diagram-trace"/>
   <path d="M12 55H118" className="diagram-scan"/>
  </g>:index===1?<g className="diagram-build">
   {[0,1,2].map(i=><g key={i} style={{'--layer':i}} className="diagram-block"><path d={'M25 '+(23+i*23)+'L65 '+(7+i*23)+' 105 '+(23+i*23)+' 65 '+(39+i*23)+'Z M25 '+(23+i*23)+'v12l40 16 40-16v-12 M65 '+(39+i*23)+'v12'}/></g>)}
  </g>:<g className="diagram-connect">
   {nodes.map((a,i)=>nodes.slice(i+1).map((b,j)=>Math.hypot(a[0]-b[0],a[1]-b[1])<65?<path key={i+'-'+j} d={'M'+a.join(' ')+'L'+b.join(' ')} opacity=".44"/>:null))}
   {nodes.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===4?5:3} className="diagram-point" style={{'--layer':i}}/>)}
  </g>}
 </svg>
}
export default function BuilderPhilosophy({still,montage,review}){
 const root=useRef(),visual=useRef(),transition=useRef(),buttons=useRef([]),[active,setActive]=useState(1)
 const selected=useRef(1),previous=useRef(1),initialized=useRef(false)
 function choose(i,focus=false){
  if(i===selected.current){if(focus)buttons.current[i]?.focus({preventScroll:true});return}
  selected.current=i;setActive(i);if(focus)buttons.current[i]?.focus({preventScroll:true})
 }
 useLayoutEffect(()=>{
  const el=root.current,panels=Array.from(el.querySelectorAll('.world-state'))
  transition.current?.kill()
  const prior=previous.current;previous.current=active
  if(still||!initialized.current){initialized.current=true;panels.forEach((p,i)=>gsap.set(p,{autoAlpha:i===active?1:0,clipPath:'inset(0%)',zIndex:i===active?3:1}));return}
  const panel=panels[active],other=panels.filter((_,i)=>i!==active)
  // Retain the outgoing surface until the incoming image opens over it.
  gsap.set(panel,{zIndex:3,autoAlpha:1})
  gsap.set(other,{zIndex:1,autoAlpha:0});const outgoing=panels[prior];if(outgoing&&outgoing!==panel){gsap.set(outgoing,{zIndex:2,autoAlpha:1,clipPath:"inset(0%)"});gsap.set(outgoing.querySelectorAll(".world-glyph,.world-reveal,.world-primary,.world-secondary,.world-diagram"),{clearProps:"transform,opacity"})}
  const title=panel.querySelectorAll('.world-glyph'),photo=panel.querySelector('.world-primary'),detail=panel.querySelector('.world-secondary'),copy=panel.querySelectorAll('.world-reveal'),diagram=panel.querySelector('.world-diagram')
  const origin=active===0?'inset(0 100% 0 0)':active===1?'inset(100% 0 0 0)':'inset(0 50% 0 50%)'
  const from=active===0?{yPercent:100,rotationX:-60,opacity:0}:active===1?{scaleY:.05,yPercent:65,opacity:0}:{xPercent:i=>(i-(title.length-1)/2)*36,opacity:0}
  const tl=gsap.timeline({onComplete:()=>gsap.set(other,{autoAlpha:0})})
  tl.fromTo(panel,{clipPath:origin},{clipPath:'inset(0% 0% 0% 0%)',duration:.72,ease:'power3.inOut'},0)
    .fromTo(photo,{scale:1.17},{scale:1,duration:.95,ease:'power3.out'},0)
    .fromTo(detail,{y:35,opacity:0},{y:0,opacity:1,duration:.6,ease:'power3.out'},.19)
    .fromTo(title,from,{xPercent:0,yPercent:0,rotationX:0,scaleY:1,opacity:1,duration:.59,stagger:{each:.037,from:active===2?'center':'start'},ease:'power3.out'},.13)
    .fromTo(copy,{y:16,opacity:0},{y:0,opacity:1,duration:.45,stagger:.06,ease:'power2.out'},.37)
    .fromTo(diagram,{scale:.7,opacity:0},{scale:1,opacity:1,duration:.65,ease:'power3.out'},.24)
  transition.current=tl
  return()=>tl.kill()
 },[active,still])
 function pointer(e){
  if(still||e.pointerType==='touch'||root.current.inert)return
  const rect=visual.current.getBoundingClientRect()
  visual.current.style.setProperty('--world-x',((e.clientX-rect.left)/rect.width-.5)*12+'px')
  visual.current.style.setProperty('--world-y',((e.clientY-rect.top)/rect.height-.5)*12+'px')
 }
 function reset(){visual.current.style.setProperty('--world-x','0px');visual.current.style.setProperty('--world-y','0px')}
 return <div ref={root} className="about-philosophy about-panel philosophy-v4" data-world={worlds[active].word.toLowerCase()}>
  <div className="statement-kicker"><span>02 / OUR PHILOSOPHY</span><span>THREE PILLARS. ONE COMMUNITY.</span></div>
  <div className="world-visual" ref={visual} onPointerMove={pointer} onPointerLeave={reset}>
   {worlds.map((w,i)=><div className="world-state" id={'philosophy-panel-'+i} role="tabpanel" aria-labelledby={'philosophy-tab-'+i} aria-hidden={active!==i} inert={active!==i?true:undefined} key={w.word} style={{'--world-accent':w.accent}}>
    <div className="world-photo-area" aria-hidden="true">
     <div className="world-photo-frame"><img className="world-primary" src={montage[w.image].image} alt="" draggable="false"/></div>
     <div className="world-secondary"><img src={montage[w.secondary].image} alt="" draggable="false"/></div>
     <div className="world-photo-shade"/>
     <Diagram index={i}/>
     <span className="world-image-index">{w.tag}</span>
    </div>
    <div className="world-content">
     <div className="world-index world-reveal"><i/>{w.number} / 03</div>
     <h3 className="world-title" aria-label={w.word}>{Array.from(w.word).map((c,j)=><span key={j} className="world-glyph" aria-hidden="true">{c}</span>)}</h3>
     <div className="world-copy"><p className="world-caption world-reveal">{w.caption}</p><p className="world-description world-reveal">{w.description}</p></div>
    </div>
   </div>)}
  </div>
  <div className="world-footer">
   <div className="world-tabs" role="tablist" aria-label="Explore the club philosophy" onKeyDown={e=>{let i=selected.current;if(e.key==='ArrowRight')i=(i+1)%3;else if(e.key==='ArrowLeft')i=(i+2)%3;else if(e.key==='Home')i=0;else if(e.key==='End')i=2;else return;e.preventDefault();choose(i,true)}}>
    {worlds.map((w,i)=><button ref={el=>buttons.current[i]=el} id={'philosophy-tab-'+i} key={w.word} type="button" role="tab" aria-selected={active===i} aria-controls={'philosophy-panel-'+i} tabIndex={active===i?0:-1} onClick={()=>choose(i)} style={{'--tab-accent':w.accent}}><span>{w.number}</span>{w.word}<b aria-hidden="true">↗</b></button>)}
   </div>
   <span className="world-hint">{review?'REAL CLUB MOMENTS':'EXPLORE OUR PHILOSOPHY'}</span>
  </div>
 </div>
}
