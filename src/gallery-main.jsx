import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import GalleryRotunda,{FALL,tileOf} from './GalleryRotunda'
import {hasWebGL} from './webgl'
import atlasUrl from './assets/gallery/atlas.webp'
import club from './vendor/club-mark.svg?url'
import './gallery.css'
gsap.registerPlugin(ScrollTrigger)

// Event photos: one atlas for the wall (8 across, in file order) and a larger copy of each,
// loaded only when a photo is opened. Regenerate both together if the set changes.
const files=import.meta.glob('./assets/gallery/full/*.webp',{eager:true,import:'default',query:'?url'})
const photos=Object.keys(files).sort().map(key=>files[key])
const GRID=[8,Math.ceil(photos.length/8)]
const pad=n=>String(n).padStart(2,'0')

function GalleryPage(){
 const [still,setStill]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [selected,setSelected]=useState(null),[landed,setLanded]=useState(false)
 const webgl=useMemo(()=>hasWebGL(),[])
 const page=useRef(),track=useRef(),progress=useRef(0),selection=useRef({amount:0,photo:null,id:-1}),tween=useRef(),closeButton=useRef(),lastFocus=useRef()
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setStill(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[])
 // Scroll drives the fall and the turn of the wall; the scene eases toward it.
 useLayoutEffect(()=>{
  if(!webgl)return
  if(still){progress.current=0;setLanded(true);return}
  const trigger=ScrollTrigger.create({trigger:track.current,start:'top top',end:'bottom bottom',onUpdate:self=>{
   progress.current=self.progress;page.current.style.setProperty('--p',self.progress)
   const down=self.progress>FALL*.9;setLanded(was=>was===down?was:down)
  }})
  progress.current=trigger.progress;page.current.style.setProperty('--p',trigger.progress);setLanded(trigger.progress>FALL*.9)
  return()=>trigger.kill()
 },[still,webgl])
 const open=(photo,id)=>{
  if(selection.current.photo!==null)return
  // Bring the rotunda fully into view before locking the scroll, so the viewer is never cut off.
  const box=track.current.getBoundingClientRect();if(box.top>0)window.scrollBy(0,box.top);else if(box.bottom<window.innerHeight)window.scrollBy(0,box.bottom-window.innerHeight)
  lastFocus.current=document.activeElement;selection.current.photo=photo;selection.current.id=id;setSelected(photo)
  document.documentElement.style.overflow='hidden';tween.current?.kill()
  tween.current=gsap.to(selection.current,{amount:1,duration:still?0:1.1,ease:'power3.inOut'})
 }
 const close=()=>{
  if(selection.current.photo===null)return
  tween.current?.kill()
  tween.current=gsap.to(selection.current,{amount:0,duration:still?0:.8,ease:'power3.inOut',onComplete:()=>{
   selection.current.photo=null;selection.current.id=-1;setSelected(null);document.documentElement.style.overflow='';lastFocus.current?.focus?.({preventScroll:true})
  }})
 }
 // Flip to a neighbouring photo without hanging the current one back first.
 const step=n=>{if(selection.current.photo===null)return;const next=(selection.current.photo+n+photos.length)%photos.length;selection.current.photo=next;selection.current.id=tileOf(next);setSelected(next)}
 const turn=n=>{progress.current=(progress.current+n/12+1)%1}
 useEffect(()=>{
  const key=e=>{if(selection.current.photo===null)return;if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}}
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[still])
 useEffect(()=>{if(selected!==null)closeButton.current?.focus({preventScroll:true})},[selected===null])
 useEffect(()=>()=>{tween.current?.kill();document.documentElement.style.overflow=''},[])

 return <div ref={page} className={'gallery-page'+(still?' gallery-still':'')+(landed?' gallery-landed':'')+(selected!==null?' gallery-open':'')}>
  <header className="gallery-header"><a className="gallery-home" href="/" aria-label="AWS Student Builder Group, VIT Vellore: back to the home page"><img src={club} alt="" width="34" height="34"/><span>AWS SBG <i>/</i> VIT Vellore</span></a><nav aria-label="Site"><a href="/">Home</a><a href="/team.html">Team</a><a href="/gallery.html" aria-current="page">Gallery</a></nav></header>
  <main>
   {webgl?<section ref={track} className="gallery-track" aria-label="Event photo gallery">
    <div className="gallery-pin">
     <GalleryRotunda atlasUrl={atlasUrl} grid={GRID} fullUrls={photos} count={photos.length} progressRef={progress} selection={selection} still={still} onPick={open}/>
     <div className="gallery-intro"><p>AWS SBG · VIT Vellore</p><h1>Gallery<span>.</span></h1><p className="gallery-cue">{photos.length} photos from our events · scroll to drop in</p></div>
     <p className="gallery-hint"><span className="hint-desktop">Click a photo to pull it off the wall</span><span className="hint-touch">Tap a photo to pull it off the wall</span></p>
     {still&&selected===null&&<div className="gallery-turn"><button type="button" onClick={()=>turn(-1)} aria-label="Turn the wall left">←</button><span>Turn the wall</span><button type="button" onClick={()=>turn(1)} aria-label="Turn the wall right">→</button></div>}
     {selected!==null&&<div className="gallery-viewer" role="dialog" aria-modal="true" aria-label={'Event photo '+(selected+1)+' of '+photos.length}>
      <button type="button" className="gallery-backdrop" tabIndex={-1} aria-hidden="true" onClick={close}/>
      <p className="gallery-caption" aria-hidden="true"><b>{pad(selected+1)}</b><i/>{pad(photos.length)}<span>Event photo · AWS SBG VIT Vellore</span></p>
      <div className="gallery-controls"><button type="button" onClick={()=>step(-1)} aria-label="Previous photo">←</button><button type="button" ref={closeButton} className="gallery-close" onClick={close}>Hang it back</button><button type="button" onClick={()=>step(1)} aria-label="Next photo">→</button></div>
     </div>}
    </div>
   </section>:<section className="gallery-flat" aria-label="Event photo gallery">
    <h1>Gallery<span>.</span></h1>
    <ul>{photos.map((src,i)=><li key={src}><img src={src} alt={'Event photo '+(i+1)+' of '+photos.length} width="1280" height="800" loading="lazy" decoding="async"/></li>)}</ul>
   </section>}
  </main>
  <footer className="gallery-footer"><span>AWS Student Builder Group · VIT Vellore</span><a href="/">← Back to the main site</a></footer>
 </div>
}
createRoot(document.getElementById('root')).render(<GalleryPage/>)
