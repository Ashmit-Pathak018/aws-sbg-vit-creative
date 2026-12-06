import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import './hero-corners.css'

const domains=[['CLOUD INFRASTRUCTURE','Architect / Deploy / Scale'],['APPLIED AI','Explore intelligent systems'],['HANDS-ON DEVELOPMENT','Turn ideas into projects'],['BUILDER COMMUNITY','Learn / Share / Connect']]
const edge=(a,b)=>[...a,...b]
function cube(x,y,z,w,h,d){
 const p=[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(([a,b,c])=>[x+a*w/2,y+b*h/2,z+c*d/2])
 return [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>edge(p[a],p[b]))
}
const stack=[-.65,0,.65].flatMap(y=>cube(0,y,0,1.75,.32,1.32))
const neural=Array.from({length:3},(_,layer)=>Array.from({length:4},(_,i)=>[(layer-1)*.9,(i-1.5)*.48,Math.sin(i*1.7+layer)*.38]))
const network=[...neural[0].flatMap(a=>neural[1].map(b=>edge(a,b))),...neural[1].flatMap(a=>neural[2].map(b=>edge(a,b)))]
const code=[...cube(0,0,0,1.7,1.7,1.7),...cube(0,0,0,1.02,1.02,1.02),...[[[-.18,.42,.88],[-.6,0,.88]],[[-.6,0,.88],[-.18,-.42,.88]],[[.18,.42,.88],[.6,0,.88]],[[.6,0,.88],[.18,-.42,.88]],[[.12,.5,.88],[-.12,-.5,.88]]].map(([a,b])=>edge(a,b))]
const ring=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*.94,Math.sin(i*Math.PI/4)*.78,Math.sin(i*2)*.42])
const community=ring.flatMap((p,i)=>[edge([0,0,0],p),edge(p,ring[(i+1)%8]),...cube(...p,.15,.15,.15).slice(0,3)])
const shapes=[stack,network,code,community].map(a=>Array.from({length:40},(_,i)=>a[i%a.length]))
export function Manifesto({still,onExplore}){
 const ref=useRef(),link=useRef()
 useLayoutEffect(()=>{
  if(still)return
  const ctx=gsap.context(()=>{
   gsap.fromTo('.manifest-word',{yPercent:115,rotationX:-75,opacity:0},{yPercent:0,rotationX:0,opacity:1,stagger:.115,duration:.95,delay:.70,ease:'power4.out'})
   gsap.to('.manifest-word',{x:4,stagger:.22,duration:2.6,repeat:-1,yoyo:true,ease:'sine.inOut',delay:2})
  },ref)
  const el=link.current,x=gsap.quickTo(el,'x',{duration:.4}),y=gsap.quickTo(el,'y',{duration:.4})
  const move=e=>{if(e.pointerType==='touch')return;const b=el.getBoundingClientRect();x((e.clientX-b.left-b.width/2)*.14);y((e.clientY-b.top-b.height/2)*.22)}
  const reset=()=>{x(0);y(0)}
  el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset)
  return()=>{ctx.revert();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);x.tween.kill();y.tween.kill()}
 },[still])
 return <div ref={ref} className="corner-manifest"><p className="manifest-lines" aria-label="Dream it. Build it. Deploy it.">{['Dream it.','Build it.','Deploy it.'].map((w,i)=><span className={'manifest-mask manifest-'+i} key={w} aria-hidden="true"><span className="manifest-word">{w}</span></span>)}</p><a ref={link} href="#events" onClick={onExplore} className="manifest-cta"><span>Explore the club</span><span className="manifest-circle" aria-hidden="true">↗</span></a></div>
}
export function Hologram({still,visible=true}){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false)
 const svg=useRef(),lines=useRef([]),target=useRef(0),blend=useRef({v:1}),from=useRef(shapes[0].map(a=>a.slice())),current=useRef(shapes[0].map(a=>a.slice())),angle=useRef(.42),tween=useRef()
 useEffect(()=>{if(still||paused||!visible)return;const id=setInterval(()=>setActive(v=>(v+1)%domains.length),4200);return()=>clearInterval(id)},[still,paused,visible])
 useLayoutEffect(()=>{
  target.current=active;from.current=current.current.map(a=>a.slice());tween.current?.kill();blend.current.v=still?1:0
  if(!still)tween.current=gsap.to(blend.current,{v:1,duration:1.05,ease:'power3.inOut'})
  return()=>tween.current?.kill()
 },[active,still])
 useLayoutEffect(()=>{
  function draw(_,dt=16){
   if(!still)angle.current+=Math.min(dt,40)*.00038
   const a=angle.current,ca=Math.cos(a),sa=Math.sin(a),tilt=.42,ct=Math.cos(tilt),st=Math.sin(tilt)
   // Mutates the existing arrays in place: this runs on every ticker frame.
   const px=(x,z)=>100+(x*ca+z*sa)*39,py=(x,y,z)=>62-(y*ct-(-x*sa+z*ca)*st)*39
   const dest=shapes[target.current],k=blend.current.v,cur=current.current,src=from.current
   for(let i=0;i<cur.length;i++){
    const v=cur[i],f=src[i],d=dest[i];for(let j=0;j<6;j++)v[j]=f[j]+(d[j]-f[j])*k
    const el=lines.current[i];if(!el)continue
    el.setAttribute('x1',px(v[0],v[2]));el.setAttribute('y1',py(v[0],v[1],v[2]));el.setAttribute('x2',px(v[3],v[5]));el.setAttribute('y2',py(v[3],v[4],v[5]))
   }
  }
  if(!visible)return;draw(0,0);if(!still)gsap.ticker.add(draw)
  return()=>gsap.ticker.remove(draw)
 },[still,active,visible])
 return <div className="corner-holo" onPointerEnter={()=>setPaused(true)} onPointerLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}>
  
  <svg ref={svg} className="holo-graphic" viewBox="0 0 200 132" aria-hidden="true"><ellipse cx="100" cy="116" rx="57" ry="10" fill="none" stroke="#b99aff" strokeOpacity=".27" strokeDasharray="3 4"/><ellipse cx="100" cy="116" rx="38" ry="6" fill="none" stroke="#b99aff" strokeOpacity=".16"/><path d="M100 106v20M40 116h120" stroke="#b99aff" strokeOpacity=".13"/><g className="holo-object">{shapes[0].map((_,i)=><line key={i} ref={el=>lines.current[i]=el} stroke={i%7===0?'#ffad48':'#c6a8ff'} strokeWidth={i%7===0?1.4:.85} opacity={i%7===0?.92:.62} strokeLinecap="round"/>)}</g><path className="holo-scan" d="M38 62H162" stroke="#c6a8ff" strokeOpacity=".22" strokeDasharray="2 4"/></svg>
  <div className="holo-label"><span key={active}>{domains[active][0]}</span></div><div className="holo-sub">{domains[active][1]}</div>
  <div className="holo-controls" aria-label="Explore technical domains">{domains.map(([name],i)=><button type="button" key={name} aria-label={name} aria-pressed={active===i} onClick={()=>setActive(i)}><i/></button>)}</div>
 </div>
}
