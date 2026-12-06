import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import {Particles} from './particles'
import {Alloy,Depth,Helix} from './scenes'
import CircularGallery from './vendor/CircularGallery'
import Story from './story'
import {prints} from './art'
import aws from './vendor/aws.svg?url'
import './style.css'
import ParticleAtlas from './rd/ParticleAtlas'
import Experience from './Experience'
const labs=[
 ['Cloud formation','Particle morph','Gather thousands of points into a cloud. Release them and watch the same points find the AWS mark.','https://threejs.org/examples/webgl_gpgpu_birds.html'],
 ['Event helix','Spatial gallery','Turn a spiral of study prints drawn from the chapterâ€™s cloud sessions.','https://github.com/cortiz2894/showcase-images'],
 ['Atmospheric depth','Depth gallery','Travel between session prints as parallax and depth bring each one into focus.','https://github.com/houmahani/codrops-depth-gallery'],
 ['Circular archive','Circular gallery','Drag the curved filmstrip. Select a print to take a closer look.','https://github.com/DavidHDev/react-bits'],
 ['Liquid alloy','Material study','Rotate a continuous knot and tune its surface distortion.','https://github.com/pmndrs/drei']
]
const credits=['Original shader Â· Three.js research','Original helix Â· Cortiz reference','Houmahani Kane / Codrops Â· MIT','David Haz Â· MIT + Commons Clause','pmndrs / Drei Â· MIT']
function useMotion(){const q=window.matchMedia('(prefers-reduced-motion: reduce)');const [reduced,set]=useState(q.matches);useEffect(()=>{const update=()=>set(q.matches);q.addEventListener('change',update);return()=>q.removeEventListener('change',update)},[]);return reduced}
function art(i){
 const paths=Array.from({length:32},(_,j)=>{const t=j/31;return Array.from({length:120},(_,k)=>{const a=k/119*Math.PI*2;let x,y
 if(i===0){x=65*Math.cos(a)*(1+.14*Math.sin(3*a))*(.7+.3*Math.sin(t*Math.PI));y=24*Math.sin(a)-32*t+14+10*Math.cos(3*a)}
 if(i===1){x=47*Math.cos(7*t+a*.30);y=80*t-39+5*Math.sin(a)}
 if(i===2){x=(20+t*50)*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.22+22*t;y=(13+t*29)*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.22-7*t}
 if(i===3){x=64*Math.cos(a)+13*Math.sin(t*4);y=17*Math.sin(a)+33*t-13+11*Math.cos(2*a)}
 if(i===4){x=(44+17*Math.cos(3*a+t))*Math.cos(2*a);y=(28+13*Math.cos(3*a+t))*Math.sin(2*a)+13*Math.sin(3*a+t)}
 return (k?'L':'M')+(105+x).toFixed(1)+' '+(54+y).toFixed(1)}).join(' ')});return <svg viewBox="0 0 210 110" aria-hidden="true">{paths.map((d,k)=><path key={k} d={d} fill="none" stroke="currentColor" strokeWidth=".8" opacity={.42+k*.014}/>)}</svg>
}
const thumbs=labs.map((_,i)=>art(i))
class Guard extends React.Component{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?this.props.fallback:this.props.children}}
function Lab(){
 const [id,select]=useState(0),[logo,setLogo]=useState(false),[count,density]=useState(10800),[speed,pace]=useState(1),[phase,setPhase]=useState(0),[settings,adjust]=useState(false),[story,compose]=useState(new URLSearchParams(location.search).get('lab')==='story'),[paused,pause]=useState(false),[expanded,expand]=useState(false)
 const panel=useRef(),stage=useRef(),system=useMotion(),still=paused||system
 useEffect(()=>{const change=()=>expand(!!document.fullscreenElement);document.addEventListener('fullscreenchange',change);return()=>document.removeEventListener('fullscreenchange',change)},[])
 const choose=i=>{select(i);setPhase(0);setLogo(false);adjust(false);stage.current?.scrollIntoView({block:'start',behavior:'instant'})}
 const sampler=<div className="staticArt">{id===0?(logo?<img className="aws" src={aws} alt="AWS mark"/>:thumbs[0]):<img src={prints[Math.min(5,Math.floor(phase/20))].image} alt="Session study print"/>}</div>
 const action=()=>id===0?setLogo(!logo):setPhase(p=>(p+20)%120)
 return <><header><a className="brand" href="#" onClick={e=>{e.preventDefault();compose(false);choose(0);window.scrollTo(0,0)}}><span className="brandmark">âŒ</span>AWS SBG <span className="divider"></span><span className="campus">VIT Vellore</span></a><nav><a className="rdlink" href="/">Particle studies â†—</a><button className={!story?'current':''} onClick={()=>compose(false)}>Playground</button><button className={story?'current':''} onClick={()=>compose(true)}>Scroll story</button><a href="https://www.awsvit.in/" target="_blank" rel="noreferrer">Club site â†—</a></nav></header>
 {story?<Guard fallback={<Story still back={()=>compose(false)}/>}><Story still={still} back={()=>compose(false)}/></Guard>:<main ref={stage}><div className="mast"><div><small><b className="dot"/> AWS STUDENT BUILDER GROUP</small><h1>Creative <i>Lab.</i></h1></div><p>A collection of interactive studies<br/>in particles, space and motion.</p></div>
 <section className="instrument" ref={panel}><div className="bar"><small><b className="dot"/> LIVE PLAYGROUND</small><div><button onClick={()=>adjust(!settings)} aria-expanded={settings}>â˜· &nbsp; Settings</button><button aria-label="Toggle fullscreen" onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await panel.current.requestFullscreen()}catch{expand(!expanded)}}}>{expanded?'â†™':'â›¶'}</button></div></div>
 <div className={'stage '+(expanded?'expanded':'')}><div className="copy"><small>STUDY {String(id+1).padStart(2,'0')} / 05</small><h2>{labs[id][0].split(' ').slice(0,-1).join(' ')}<br/><i>{labs[id][0].split(' ').at(-1)}.</i></h2><p>{labs[id][2]}</p>{id!==3&&<button className="cta" onClick={action}>{id===0?(logo?'Reform cloud':'Disperse cloud'):id===4?'Turn sculpture':'Advance study'} <span>â†—</span></button>}{id===3&&<label>{still?"Session":"Bend"} <input type="range" min="0" max="100" value={phase} onChange={e=>setPhase(+e.target.value)}/></label>}</div>
 <div className={'visual v'+id} onClick={id===0?action:undefined}><div className="reticle"/><Guard key={id} fallback={sampler}>{id===3?(still?sampler:<CircularGallery items={prints} bend={1+phase*.06} font="bold 26px Arial" scrollSpeed={speed*2} intro={!still}/>):
 <Canvas key={id} dpr={[1,1.7]} camera={{position:[0,0,id===0?6.5:6.4],fov:42}} fallback={sampler}>{id===0?<Particles {...{speed,count,logo,still}}/>:id===1?<Helix {...{speed,phase,still}}/>:id===2?<Depth {...{phase,still,speed}}/>:<Alloy {...{speed,phase,still}}/>}</Canvas>}</Guard><span className="readout">{id===0?(logo?'TARGET / AWS':'TARGET / CLOUD'):labs[id][1].toUpperCase()}</span></div>
 {settings&&<aside><strong>Study settings</strong><label>Motion speed Â· {speed}Ã—<input type="range" min=".5" max="2" step=".25" value={speed} onChange={e=>pace(+e.target.value)}/></label>{id===0?<label>Particles Â· {count.toLocaleString()}<input type="range" min="3600" max="18000" step="1800" value={count} onChange={e=>density(+e.target.value)}/></label>:<label>Study position Â· {phase}<input type="range" min="0" max="100" value={phase} onChange={e=>setPhase(+e.target.value)}/></label>}<label><input type="checkbox" checked={still} disabled={system} onChange={()=>pause(!paused)}/> Reduce motion</label><button onClick={()=>adjust(false)}>Done</button></aside>}</div>
 <div className="foot"><span>{credits[id]}</span><a href={labs[id][3]} target="_blank" rel="noreferrer">{id<2?'View reference':'View source'} â†—</a></div></section>
 <section className="library"><div className="sectionTitle"><h3>Study index</h3><small>05 EXPERIMENTS</small></div><div className="cards">{labs.map(([title,tag],i)=><button key={title} className={i===id?'selected':''} onClick={()=>choose(i)} aria-pressed={i===id}><div className={'thumb t'+i}>{thumbs[i]}</div><small>0{i+1} / {tag}</small><strong>{title}</strong></button>)}</div></section><footer>VIT Vellore Â· Creative Lab <a href="/sources.html">Sources & credits â†—</a></footer></main>}</>
}
createRoot(document.getElementById('root')).render(new URLSearchParams(location.search).has('lab')?<Lab/>:new URLSearchParams(location.search).has('variant')?<ParticleAtlas/>:<Experience/>)


