import React,{useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Canvas} from '@react-three/fiber'
import gsap from 'gsap'
import Field from './Field'
import {PrintTransition} from './PrintTransition'
import {variants,defaults,ranges} from './presets'
import {prints,events} from '../art'
import './atlas.css'

class RenderBoundary extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
function Insignia(){return <svg viewBox="0 0 40 34" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6">{[0,1,2].map(i=><path key={i} d={`M3 ${18+i*5} 20 ${6+i*5} 37 ${18+i*5}`}/>)}</svg>}
function Chapter({still}){
 const [selected,set]=useState(0),choice=events[selected],[topic,setTopic]=useState('All sessions')
 return <section className="chapter" id="sessions"><div className="chapterhead"><small>VIT VELLORE / SESSION ARCHIVE</small><h2>The cloud <em>series.</em></h2><p>Explore six sessions from the AWS Student Builder Group.</p></div><div className="focusdoors" aria-label="Explore by topic">{Object.entries({"All sessions":[0,1,2,3,4,5],"Cloud":[0,1,4],"AI":[2,5],"Data":[3]}).map(([name,indices])=><button key={name} aria-pressed={topic===name} onClick={()=>{setTopic(name);set(indices[0])}}>{name} ↗</button>)}</div><div className="archgrid"><div className="sessionlist">{events.map(([n,title],i)=>(topic==="All sessions"||({Cloud:[0,1,4],AI:[2,5],Data:[3]}[topic]||[]).includes(i))&&<button key={n} aria-pressed={selected===i} onClick={()=>set(i)}><span>AWS {n}</span>{title}<b>↗</b></button>)}</div><figure><PrintTransition index={selected} still={still}/><figcaption>Illustration study / AWS {choice[0]}</figcaption></figure></div><div className="chapterlinks"><a href="?lab=story">Enter the event helix ↗</a><a href="https://www.linkedin.com/company/awsbuilder-vit">Meet the group ↗</a></div><details className="people"><summary>Faculty coordinators <span>+</span></summary><div><h3>Kalyanaraman P</h3><h3>Dr. Aarthy S L</h3></div><p>Faculty credits from the chapter research in Website Overhaul Plan.</p></details></section>
}
export default function ParticleAtlas(){
 const initial=Math.max(0,variants.findIndex(v=>v.slug===new URLSearchParams(location.search).get('variant')))
 const [id,idSet]=useState(initial),[settings,change]=useState(()=>defaults(initial)),[drawer,open]=useState(false),[phase,setPhase]=useState('cloud'),[muted,mute]=useState(false),[system,os]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[metric,setMetric]=useState('Measuring'),[full,setFull]=useState(false)
 const still=muted||system,variant=variants[id],stage=useRef(),page=useRef(),timeline=useRef(),copy=useRef(),button=useRef(),closeControl=useRef()
 const transport=useRef({start:performance.now(),progress:0,scroll:0,impact:{x:0,y:0},pointer:{x:0,y:0},over:false})
 const report=useCallback((fps,dpr)=>setMetric(fps+' FPS · '+dpr.toFixed(2)+'× DPR'),[])
 const reset=()=>{timeline.current?.kill();Object.assign(transport.current,{start:performance.now(),progress:0,scroll:0,impact:{x:0,y:0}});setPhase('cloud');window.scrollTo(0,0)}
 const select=i=>{reset();idSet(i);change(defaults(i));const url=new URL(location.href);url.searchParams.set('variant',variants[i].slug);history.replaceState(null,'',url)}
 const set=(k,v)=>change(prev=>({...prev,[k]:v}))
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>os(mq.matches);mq.addEventListener('change',update);const screen=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',screen);return()=>{mq.removeEventListener('change',update);document.removeEventListener('fullscreenchange',screen);timeline.current?.kill()}},[])
 useEffect(()=>{if(still&&phase==='burst')timeline.current?.progress(1)},[still,phase])
 useEffect(()=>{const listener=()=>{transport.current.scroll=phase==='revealed'?Math.max(0,Math.min(1,window.scrollY/(innerHeight*.72))):0};listener();window.addEventListener('scroll',listener,{passive:true});return()=>window.removeEventListener('scroll',listener)},[phase])
 useLayoutEffect(()=>{if(phase!=='revealed'||still)return;const ctx=gsap.context(()=>{gsap.from('.arrive',{opacity:0,y:16,stagger:.07,duration:.62,ease:'power3.out'})},page);return()=>ctx.revert()},[phase,still])
 useEffect(()=>{if(!drawer)return;closeControl.current?.focus();const key=e=>{if(e.key==='Escape'){open(false);button.current?.focus()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[drawer])
 const point=e=>{const rect=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2}}
 const reveal=impact=>{
   if(phase!=='cloud')return
   const a=transport.current;a.impact=settings.origin==='pointer'&&impact?impact:{x:0,y:0}
   if(still){a.progress=1;setPhase('revealed');return}
   setPhase('burst');timeline.current=gsap.timeline({onComplete:()=>setPhase('revealed')})
   timeline.current.to(a,{progress:1,duration:settings.duration,ease:'none'}).to({},{duration:.48})
 }
 const revealed=phase==='revealed'
 const fallback=<div className="lost"><p>3D rendering is unavailable in this browser.</p><a href="?lab=playground">Open the creative lab ↗</a></div>
 return <div className={'atlas '+(revealed?'landed':'')} ref={page}>
 <div className="atlasframe" ref={stage}>
 <div className="atop"><a href="?variant=organic" className="wordmark"><Insignia/><strong>AWS SBG</strong><span>VIT Vellore</span></a><div className="atnav">{revealed&&<a className="arrive" href="#sessions">Sessions ↓</a>}<a href="?lab=playground">Creative lab ↗</a><button ref={button} aria-expanded={drawer} onClick={()=>open(!drawer)}>Adjust <span>☷</span></button></div></div>
 <div className="atlasbody"><div className="atlastext" ref={copy}><small>{revealed?'AWS STUDENT BUILDER GROUP':'PARTICLE STUDIES  /  '+String.fromCharCode(65+id)}</small>
 {revealed?<><h1 className="arrive">Student<br/><em>builders.</em></h1><p className="arrive">Cloud computing, AI and hands-on development at VIT Vellore.</p><a className="atlascta arrive" href="#sessions">Explore the sessions <span>↓</span></a></>:<><h1>{variant.title}<br/><em>{variant.italic}</em></h1><p>{variant.note}</p><button className="atlascta" disabled={phase==='burst'} onClick={()=>reveal(null)}>{phase==='burst'?'Reconstructing':'Release the cloud'} <span>↗</span></button></>}
 </div><div className="fieldbox" onPointerMove={e=>{transport.current.pointer=point(e);transport.current.over=true}} onPointerLeave={()=>{transport.current.over=false;transport.current.pointer={x:0,y:0}}} onClick={e=>reveal(point(e))}>
 <RenderBoundary fallback={fallback}><Canvas flat dpr={Math.min(devicePixelRatio,1.5)} gl={{antialias:false,alpha:false}} camera={{position:[0,0,7.5],fov:37}} fallback={fallback}><color attach="background" args={['#131b20']}/><Field {...{settings,variant:id,transport,still,report}}/></Canvas></RenderBoundary>
 <span className="fieldcap">{revealed?'AWS / ASSEMBLED':phase==='burst'?'FIELD / IMPULSE':'FIELD / VOLUMETRIC'}</span></div></div>
 <div className="variants" aria-label="Particle variants">{variants.map((v,i)=><button aria-pressed={id===i} key={v.slug} onClick={()=>select(i)}><small>{String.fromCharCode(65+i)}</small><span>{v.name}</span></button>)}</div>
 <div className="atlasfoot"><span>{settings.count.toLocaleString()} points <i>·</i> {metric}</span><div><button onClick={reset}>↺ Replay</button><button onClick={()=>document.fullscreenElement?document.exitFullscreen():page.current.requestFullscreen().catch(()=>{})}>{full?'Exit fullscreen':'Fullscreen'} ⛶</button><a href="/research.html">Field notes ↗</a></div></div>
 {drawer&&<section className="tuning" aria-label="Study controls"><div className="tunehead"><h2>Study controls</h2><button ref={closeControl} aria-label="Close controls" onClick={()=>{open(false);button.current.focus()}}>×</button></div><small>{variant.name.toUpperCase()}</small>
 {ranges.map(([key,title,min,max,step])=><label key={key}>{title}<output>{settings[key].toLocaleString()}</output><input aria-label={title} type="range" {...{min,max,step}} value={settings[key]} onChange={e=>set(key,+e.target.value)}/></label>)}
 <div className="swatches">{[['color','Highlights'],['shadow','Shadows']].map(([key,title])=><label key={key}>{title}<input type="color" value={settings[key]} onChange={e=>set(key,e.target.value)}/></label>)}</div>
 <label>Shockwave origin<select value={settings.origin} onChange={e=>set('origin',e.target.value)}><option value="pointer">Point of contact</option><option value="center">Center</option></select></label>
 <label><input type="checkbox" checked={settings.mouse} onChange={e=>set('mouse',e.target.checked)}/> Pointer interaction</label><label><input type="checkbox" checked={still} disabled={system} onChange={e=>mute(e.target.checked)}/> Reduced motion</label>
 <button className="restore" onClick={()=>{change(defaults(id));reset()}}>Restore preset & replay</button></section>}
 </div>{revealed&&<Chapter still={still}/>}
 </div>
}


