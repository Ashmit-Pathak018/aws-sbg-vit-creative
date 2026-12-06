import React,{useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'

// Motion's public split-text guide: stagger independent glyphs inside clipped lines.
// Original implementation using our existing GSAP dependency, plus opposing drift.
export default function KineticTitle({still}){
 const root=useRef()
 useLayoutEffect(()=>{
  if(still)return
  const node=root.current
  const ctx=gsap.context(()=>{
   const rows=node.querySelectorAll('.kinetic-row')
   rows.forEach((row,i)=>{
    gsap.fromTo(row.querySelectorAll('.kinetic-glyph'),{yPercent:i? -118:118,opacity:0},{yPercent:0,opacity:1,duration:1.12,delay:.26+i*.13,ease:'power4.out',stagger:{each:.045,from:'center'}})
    gsap.fromTo(row.querySelector('.kinetic-track'),{xPercent:i?4:-4},{xPercent:i?-4:4,duration:6.5,repeat:-1,yoyo:true,ease:'sine.inOut'})
   })
  },node)
  return()=>ctx.revert()
 },[still])
 useLayoutEffect(()=>{
  if(still)return
  const node=root.current,rows=node.querySelectorAll('.kinetic-row')
  const setters=Array.from(rows).map((r,i)=>({x:gsap.quickTo(r,'x',{duration:.8,ease:'power3.out'}),y:gsap.quickTo(r,'y',{duration:.8,ease:'power3.out'}),sign:i?-1:1}))
  const move=e=>{const x=e.clientX/window.innerWidth-.5,y=e.clientY/window.innerHeight-.5;setters.forEach(s=>{s.x(x*44*s.sign);s.y(y*22*s.sign)})}
  const reset=()=>setters.forEach(s=>{s.x(0);s.y(0)})
  window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',reset)
  return()=>{window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',reset);setters.forEach(s=>{s.x.tween.kill();s.y.tween.kill()});gsap.set(rows,{clearProps:'transform'})}
 },[still])
 return <h1 ref={root} className="landing-title kinetic-title" aria-label="AWS SBG VIT VELLORE">
  {['AWS SBG','VIT VELLORE'].map((line,i)=><span className={'kinetic-row row-'+i} key={line} aria-hidden="true"><span className="kinetic-clip"><span className="kinetic-track">{[...line].map((letter,j)=><span className={'kinetic-glyph'+(letter===' '?' kinetic-space':'')} key={j}>{letter===' '?'\u00a0':letter}</span>)}</span></span></span>)}
 </h1>
}
