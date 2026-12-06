import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import RotundaScene,{eventToScroll,scrollToEvent} from './RotundaScene'
import {hasWebGL} from '../webgl'
class SceneBoundary extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed||!hasWebGL()?this.props.fallback:this.props.children}
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Posters stay selectable until the outro has converged them this far. A click during the
// outro first scrolls back to the end of the gallery, then opens once the cards have settled.
export const OUTRO_SELECT_LIMIT=.6
export default function EventWorld({events,rendering,still,progressRef,onSeek,entranceRef}){
 const root=useRef(),detail=useRef(),back=useRef(),openButton=useRef(),timeline=useRef(),lock=useRef(null),drag=useRef(null),suppress=useRef(false),selectedRef=useRef(null),activeRef=useRef(0),selection=useRef({amount:0,index:null,scrollIndex:0}),[active,setActive]=useState(0),[selected,setSelected]=useState(null)
 const [failed,setFailed]=useState(()=>!hasWebGL())
 const chrome=useRef()
 useLayoutEffect(()=>{if(chrome.current)chrome.current.inert=selected!==null},[selected])
 const seek=i=>{if(selectedRef.current!==null)return;const n=clamp(i,0,events.length-1);if(still){progressRef.current.index=n;updateActive(Math.round(n))}else onSeek(n)}
 // Keyboard steps move one event at a time. The scroll index also covers the fall into the rotunda,
 // so an event number is converted to its place on the scroll (in reduced motion they are the same).
 const seekEvent=i=>seek(still?i:eventToScroll(clamp(i,0,events.length-1),events.length))
 const updateActive=i=>{activeRef.current=i;setActive(i)}
 useEffect(()=>{
  if(!failed||still||!rendering)return
  let frame
  function sync(){
    const next=Math.round(scrollToEvent(progressRef.current.index||0,events.length))
    if(selectedRef.current===null&&next!==activeRef.current)updateActive(next)
    frame=requestAnimationFrame(sync)
  }
  sync();return()=>cancelAnimationFrame(frame)
 },[failed,still,rendering,progressRef])
 function unlock(){
  const l=lock.current;if(!l)return
  l.host.style.overflowY=l.overflow;l.host.scrollTop=l.top;l.host.removeEventListener('wheel',l.guard);l.host.removeEventListener('touchmove',l.guard);lock.current=null
 }
 const pendingOpen=useRef(0)
 useEffect(()=>()=>cancelAnimationFrame(pendingOpen.current),[])
 function open(i){
  if(suppress.current||selectedRef.current!==null||(!still&&(entranceRef?.current??1)<.999))return
  cancelAnimationFrame(pendingOpen.current)
  const outro=still?0:progressRef.current.outro||0
  if(outro>.005){
   if(outro>=OUTRO_SELECT_LIMIT)return
   // Aim slightly inside the gallery so the scrubbed outro reaches zero instead of easing toward it.
   onSeek(events.length-1.1)
   const started=performance.now()
   const wait=()=>{if((progressRef.current.outro||0)<=.005)open(i);else if(performance.now()-started<3000)pendingOpen.current=requestAnimationFrame(wait)}
   pendingOpen.current=requestAnimationFrame(wait);return
  }
  const host=root.current.closest('.loader-shell')
  if(host){const guard=e=>{if(!detail.current?.contains(e.target))e.preventDefault()};lock.current={host,top:host.scrollTop,overflow:host.style.overflowY,guard};host.style.overflowY='hidden';host.addEventListener('wheel',guard,{passive:false});host.addEventListener('touchmove',guard,{passive:false})}
  selectedRef.current=i;selection.current.index=i;selection.current.scrollIndex=progressRef.current.index||0;selection.current.amount=0;setSelected(i)
 }
 useLayoutEffect(()=>{
  if(selected===null||!detail.current)return
  const el=detail.current,words=el.querySelectorAll('.event-detail-letter'),rows=el.querySelectorAll('.event-detail-rise')
  el.focus({preventScroll:true})
  const tl=gsap.timeline({paused:true,onComplete:()=>{back.current?.focus({preventScroll:true})}})
  tl.to(selection.current,{amount:1,duration:1.32,ease:'power3.inOut',onUpdate:()=>root.current?.style.setProperty('--event-focus',selection.current.amount)},0)
    .fromTo(el,{autoAlpha:0},{autoAlpha:1,duration:.25},.76)
    .fromTo(words,{yPercent:110,rotationX:-55,opacity:0},{yPercent:0,rotationX:0,opacity:1,stagger:.025,duration:.58,ease:'power3.out'},.82)
    .fromTo(rows,{y:24,opacity:0},{y:0,opacity:1,stagger:.07,duration:.48,ease:'power3.out'},.96)
  timeline.current=tl
  if(still)tl.progress(1);else tl.play()
  return()=>tl.kill()
 },[selected,still])
 function close(){
  if(selectedRef.current===null)return
  const finish=()=>{selection.current.amount=0;selection.current.index=null;selectedRef.current=null;root.current?.style.setProperty('--event-focus',0);setSelected(null);unlock();requestAnimationFrame(()=>openButton.current?.focus({preventScroll:true}))}
  if(still||!timeline.current||timeline.current.time()===0){finish();return}
  timeline.current.eventCallback('onReverseComplete',finish);timeline.current.timeScale(1.35).reverse()
 }
 useEffect(()=>()=>unlock(),[])
 useEffect(()=>{
  const handler=e=>{if(e.key==='Escape'&&selectedRef.current!==null){e.preventDefault();close()}}
  window.addEventListener('keydown',handler);return()=>{window.removeEventListener('keydown',handler)}
 },[still])
 return <section ref={root} id="events" className={'genome-scene genome-v2 genome-v33 genome-v34 '+(selected!==null?'event-is-open':'')} aria-label="Events archive" tabIndex={0} aria-describedby="genome-keyboard-help" onKeyDown={e=>{if(selectedRef.current!==null)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();seekEvent(activeRef.current+(e.key==="ArrowRight"?1:-1))}}}>
  <div className="genome-visual" onPointerDown={e=>{if(e.button!==0||selectedRef.current!==null)return;drag.current={x:e.clientX,y:e.clientY,start:progressRef.current.index||0};suppress.current=false}} onPointerMove={e=>{if(!drag.current||selectedRef.current!==null)return;const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;if(Math.abs(dx)+Math.abs(dy)>12){suppress.current=true;seek(drag.current.start-(dy+dx*.6)/190)}}} onPointerUp={()=>{drag.current=null;requestAnimationFrame(()=>{suppress.current=false})}} onPointerCancel={()=>{drag.current=null;suppress.current=false}} onPointerLeave={()=>{drag.current=null}}>
   <SceneBoundary onFailure={()=>setFailed(true)} fallback={<button type="button" className="event-flat-poster" aria-label={'Open '+events[active].title} onClick={()=>open(active)}><img src={events[selected??active].image} alt={events[selected??active].title}/></button>}><RotundaScene rendering={rendering} events={events} progressRef={progressRef} still={still} selectedRef={selectedRef} selection={selection} selected={selected} onActive={updateActive} onSelect={open} entranceRef={entranceRef}/></SceneBoundary>
  </div>
  <div className="genome-browse-chrome" ref={chrome}>
   <header className="genome-top"><div><span>01 / THE ARCHIVE</span><h2 className="genome-docked-title">EVENTS<span>.</span></h2></div><span className="genome-archive-id">AWS SBG<br/>VIT VELLORE</span></header>
   <div className="genome-crosshair" aria-hidden="true"><i/><i/><i/><i/></div>
   <div className="genome-copy genome-hint"><button ref={openButton} className="genome-image-hint" onClick={()=>open(active)} aria-label={'Open '+events[active].title+' event details'}><span className="hint-desktop">Click an image to explore</span><span className="hint-touch">Tap an image to explore</span></button></div>
  </div>
  <p id="genome-keyboard-help" className="genome-sr-only">Scroll or drag to browse events. Use left and right arrow keys when this section is focused.</p>
  {selected!==null&&<article ref={detail} tabIndex={-1} className="event-world" aria-labelledby="event-detail-title">
   <button ref={back} className="event-back event-detail-rise" onClick={close} aria-label="Back to events"><span>←</span> Back to events</button>
   <div className="event-world-copy">
    <div className="event-detail-rise event-world-kicker">{String(selected+1).padStart(2,'0')} / {events[selected].type}</div>
    <h3 id="event-detail-title" aria-label={events[selected].title}>{events[selected].title.split(' ').map((word,i)=><span className="event-detail-word" key={i} aria-hidden="true">{Array.from(word).map((ch,j)=><span className="event-detail-letter" key={j}>{ch}</span>)}</span>)}</h3>
    <p className="event-detail-rise">This is a concept event card. Official event information will be added later.</p>
    <dl className="event-world-meta">{['DATE','VENUE','SPEAKERS','REGISTRATION'].map(v=><div className="event-detail-rise" key={v}><dt>{v}</dt><dd>To be added</dd></div>)}</dl>
   </div>
   <span className="event-world-mark event-detail-rise">AWS SBG / VIT VELLORE</span>
  </article>}
 </section>
}
