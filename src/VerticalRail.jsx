import React,{useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'

// Independent recreation of the public vertical word-reveal pattern.
// No Motion+ source or package is used.
export default function VerticalRail({side,phrases,still}){
 const root=useRef()
 useLayoutEffect(()=>{
  if(still)return
  const el=root.current,columns=Array.from(el.querySelectorAll('.vr-column'))
  const ctx=gsap.context(()=>{
   const ordered=side==='left'?[...columns].reverse():columns
   const intro=gsap.timeline({delay:.65+(side==='right'?.18:0)})
   ordered.forEach((column,i)=>{
    intro.fromTo(column.querySelectorAll('.vr-letter'),{yPercent:-120,opacity:0},{yPercent:0,opacity:1,duration:.58,ease:'power3.out',stagger:.085},i*.23)
    if(column.querySelector('.vr-rule'))intro.fromTo(column.querySelector('.vr-rule'),{scaleY:0},{scaleY:1,duration:.65,ease:'power3.inOut'},i*.19+.2)
   })
   // A small staggered wave keeps each column alive without erasing the words.
   ordered.forEach((column,i)=>{
    gsap.to(column.querySelector('.vr-flow'),{y:side==='left'?7:-7,duration:2.7+i*.25,delay:2.7+i*.24,repeat:-1,yoyo:true,ease:'sine.inOut'})
   })
  },el)
  return()=>ctx.revert()
 },[side,still])
 return <div ref={root} className={'hero-rail vertical-rail rail-'+side} aria-label={phrases.join(', ')}>
  <div className="vr-columns" aria-hidden="true">{phrases.map((phrase,i)=><div className="vr-column" key={phrase}><div className="vr-flow"><div className="vr-mask">{Array.from(phrase).map((letter,j)=><span className="vr-letter-slot" key={j}><span className="vr-letter">{letter==='-'?'–':letter}</span></span>)}</div></div>{i===0&&<i className="vr-rule"/>}</div>)}</div>
 </div>
}
