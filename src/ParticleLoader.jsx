import React,{useEffect,useMemo,useRef,useState} from 'react'
import {Canvas} from '@react-three/fiber'
import gsap from 'gsap'
import Field from './rd/Field'
import {hasWebGL} from './webgl'
const loadLanding=()=>import('./HeroExperience')
const HeroExperience=React.lazy(loadLanding)
import {common} from './rd/presets'
import aws from './vendor/aws.svg?url'
import club from './vendor/club-mark.svg?url'
import './loader.css'

const ignore=()=>{}
// These are the stage boundaries consumed by the vertex shader, in seconds.
const TOTAL=1.90, CLUB_MORPH=.85, CLUB_HOLD=.30, PORTAL=.90
const EXIT=TOTAL+CLUB_MORPH+CLUB_HOLD
const initial=()=>({start:null,progress:0,clubMorph:0,scroll:0,impact:{x:0,y:0},pointer:{x:0,y:0},over:false,ready:false})
class Boundary extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed||!hasWebGL()?this.props.fallback:this.props.children}
}
export default function ParticleLoader(){
 const [still,setStill]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [phase,setPhase]=useState(()=>still||!hasWebGL()?'cloud':'gather')
 const phaseRef=useRef(phase),timeline=useRef(),transport=useRef(initial())
 const changePhase=value=>{phaseRef.current=value;setPhase(value)}
 const settings=useMemo(()=>({...common,loader:true,sequence:true,portrait:new URLSearchParams(location.search).get("intro")!=="cloud",count:matchMedia('(max-width: 700px)').matches?18000:42000,size:1.58,density:.69,color:'#f3eee5',shadow:'#777c84',turbulence:.48,noise:.8,attraction:.78,burst:1.55,bloom:.14,camera:7.5}),[])
 transport.current.onGathered=()=>{if(phaseRef.current==='gather')changePhase('cloud')}
 useEffect(()=>{if(phase==="cloud"||phase==="burst")void loadLanding()},[phase])
 const replay=()=>{timeline.current?.kill();Object.assign(transport.current,initial());changePhase(still||!hasWebGL()?'cloud':'gather')}
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>{setStill(q.matches);if(q.matches&&phaseRef.current==='gather')changePhase('cloud');else if(q.matches&&['burst','a','w','s','arrow','club-morph','club','transition'].includes(phaseRef.current)){timeline.current?.kill();transport.current.progress=1;transport.current.clubMorph=1;changePhase('landing')}};q.addEventListener('change',change);return()=>{q.removeEventListener('change',change);timeline.current?.kill()}},[])
 useEffect(()=>{if(phase!=='gather')return;const timeout=setTimeout(()=>{if(phaseRef.current==='gather')changePhase('cloud')},6000);return()=>clearTimeout(timeout)},[phase])
 useEffect(()=>{const key=e=>{if(e.key.toLowerCase()==='r'&&phaseRef.current==='landing')replay()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[still])
 const point=e=>{const b=e.currentTarget.getBoundingClientRect();return{x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height}}
 const reveal=e=>{
   if(phaseRef.current!=='cloud')return
   const a=transport.current;a.impact=e.detail?point(e):{x:0,y:0}
   if(still){a.progress=1;a.clubMorph=1;changePhase('landing');return}
   changePhase('burst')
   const tl=gsap.timeline();timeline.current=tl
   tl.to(a,{progress:1,duration:TOTAL,ease:'none'},0)
     .call(()=>changePhase('a'),[],.20)
     .call(()=>changePhase('w'),[],.57)
     .call(()=>changePhase('s'),[],.94)
     .call(()=>changePhase('arrow'),[],1.31)
     .call(()=>changePhase('club-morph'),[],TOTAL)
     .to(a,{clubMorph:1,duration:CLUB_MORPH,ease:'none'},TOTAL)
     .call(()=>changePhase('club'),[],TOTAL+CLUB_MORPH)
     .call(()=>changePhase('transition'),[],EXIT)
     .call(()=>changePhase('landing'),[],EXIT+PORTAL)
 }
 const fallback=<div className="loader-fallback">{['club-morph','club','transition','landing'].includes(phase)?<img className="club-fallback" src={club} alt="AWS SBG emblem"/>:['a','w','s','arrow'].includes(phase)?<img src={aws} alt="AWS" style={{clipPath:"inset(0 "+({a:68,w:29,s:0,arrow:0}[phase])+"% 0 0)"}}/>:settings.portrait?<img className="portrait-fallback" src="/jassy-particle-mask.png" alt="Andy Jassy"/>:<svg viewBox="0 0 240 150" aria-label="Cloud" role="img"><path d="M50 125C8 125 1 69 40 52c8-25 32-35 53-24 22-40 89-26 101 14 46-1 57 83 1 83Z" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round"/></svg>}</div>
 const landing=phase==='landing',transition=phase==='transition'

 return <div className="loader-shell" data-phase={phase}>
 {!landing&&<main className={'particle-loader '+(transition?'loader-exit':'')} data-phase={phase} aria-label="AWS particle loading animation" onPointerMove={e=>{transport.current.pointer=point(e);transport.current.over=true}} onPointerLeave={()=>{transport.current.over=false;transport.current.pointer={x:0,y:0}}}>
  <Boundary fallback={fallback}><Canvas flat frameloop={still?'demand':'always'} dpr={[1,1.5]} gl={{antialias:false,alpha:true}} camera={{position:[0,0,7.5],fov:37}} fallback={fallback}>{!landing&&<color attach="background" args={['#0b0c0e']}/>}<Field settings={settings} variant={0} transport={transport} still={still} report={ignore}/></Canvas></Boundary>
  {settings.portrait&&<div className={'portrait-nameplate '+(phase==='cloud'?'is-visible':'is-hidden')} aria-hidden={phase!=='cloud'}><div className="portrait-name-mask"><strong>ANDY JASSY</strong></div><div className="portrait-role-mask"><span>Founding CEO of AWS</span></div></div>}
  {phase==='cloud'&&<div className="loader-enter-hint" aria-hidden="true"><span className="hint-desktop">Click to enter</span><span className="hint-touch">Tap to enter</span></div>}
  {!landing&&<button className="loader-interaction" type="button" disabled={!['gather','cloud'].includes(phase)} aria-label={phase==='gather'?'Wait for particle formation':'Reveal AWS logo'} onClick={phase==='gather'?()=>{transport.current.ready=true;transport.current.start=performance.now()-4000;changePhase('cloud')}:reveal}/>}
  {!landing&&<span className="loader-sr" role="status">{phase==='gather'?(settings.portrait?'Particles gathering into a portrait of Andy Jassy':'Particles gathering into a cloud'):phase==='cloud'?(settings.portrait?'Portrait formed. Click to reveal AWS.':'Cloud formed. Click to reveal AWS.'):['club-morph','club','transition'].includes(phase)?'Forming the student builder group emblem':'Reconstructing AWS logo'}</span>}
 </main>}
 {(transition||landing)&&<React.Suspense fallback={<div className="loader-fallback"><img src={club} alt="AWS SBG emblem"/></div>}><HeroExperience still={still} transition={transition} Boundary={Boundary}/></React.Suspense>}
 </div>
}
