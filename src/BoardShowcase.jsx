import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {board} from './board-data'
import './board-showcase.css'
gsap.registerPlugin(ScrollTrigger)

// Scroll-driven board sequence. On the home page it scrolls inside `.loader-shell`; on the
// standalone Team page (`standalone`) it uses the window. Each member gets a full-screen
// "set": a cut-out figure standing in front of a giant word, with an outlined copy of the word
// passing in front. The figure steps through its poses as you scroll, a glass pane wipes in the
// next set from the right, and the sequence ends with a lineup that tracks sideways.
// One unit of scroll per member, then LINEUP units for the lineup. The last WIPE share of each
// unit is the wipe into the next layer; the poses play out before it.
const LINEUP=2.4,WIPE=.38,UNIT=85
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const ease=t=>t*t*(3-2*t)
const pad=n=>String(n).padStart(2,'0')

function LinkedIn({member,className}){return member.linkedin?<a className={className} href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={member.name+' on LinkedIn (opens in a new tab)'}><span>LinkedIn</span><span aria-hidden="true">↗</span></a>:null}

// `intro` (viewport heights, home page only): the section overlaps the end of the previous one by
// that much scroll, and the first member wipes in over it before the sequence starts.
export default function BoardShowcase({still,standalone=false,intro=0}){
 const lead=still?0:intro*100/UNIT,count=board.length,total=lead+count+LINEUP
 const root=useRef(),track=useRef(),pin=useRef(),pane=useRef(),row=useRef(),layers=useRef([]),activeRef=useRef(0),[active,setActive]=useState(0)
 // Scroll so that layer i (a member, or `count` for the lineup) is settled on screen.
 const host=()=>root.current?.closest('.loader-shell')||null
 const seek=i=>{if(still)return;const h=host(),rect=track.current.getBoundingClientRect(),top=h?rect.top-h.getBoundingClientRect().top+h.scrollTop:rect.top+window.scrollY,travel=track.current.offsetHeight-(h?h.clientHeight:window.innerHeight);(h||window).scrollTo({top:top+travel*(lead+i+.12)/total,behavior:'smooth'})}

 useLayoutEffect(()=>{
  if(still)return
  const els=layers.current,shown=els.map(()=>null),posed=els.map(()=>-1),figures=els.map(el=>el?[...el.querySelectorAll('.board-figure img')]:[]);let maxShift=0
  const measure=()=>{maxShift=Math.max(0,row.current.scrollWidth-pin.current.clientWidth)}
  const pose=(k,index)=>{if(posed[k]===index)return;posed[k]=index;figures[k].forEach((img,j)=>img.classList.toggle('is-on',j===index))}
  function render(p){
   const raw=clamp(p)*total-lead,enter=lead?ease(clamp(1+raw/lead)):1,u=Math.max(0,raw),cur=Math.min(count,Math.floor(u)),f=u-cur
   const w=cur<count?ease(clamp((f-(1-WIPE))/WIPE)):0
   els.forEach((el,k)=>{const on=k===cur||(k===cur+1&&w>0);if(on!==shown[k]){shown[k]=on;el.style.visibility=on?'visible':'hidden'}})
   const current=els[cur],next=els[cur+1]
   current.style.clipPath=enter<1?'inset(0 0 0 '+(1-enter)*100+'%)':'none';current.style.setProperty('--shift',enter<1?1-enter:cur<count?-f*.34:0)
   if(lead)pin.current.style.setProperty('--enter',enter)
   if(cur<count)pose(cur,Math.min(figures[cur].length-1,Math.floor(clamp(f/(1-WIPE*.6))*figures[cur].length)))
   if(next){next.style.clipPath='inset(0 0 0 '+(1-w)*100+'%)';next.style.setProperty('--shift',1-w);if(cur+1<count)pose(cur+1,0)}
   const sweep=enter<1?enter:w;pane.current.style.transform='translate3d('+(1-sweep)*100+'vw,0,0)';pane.current.style.opacity=sweep>0&&sweep<1?1:0
   row.current.style.transform='translate3d('+(cur===count?-maxShift*ease(clamp(f/LINEUP)):0)+'px,0,0)'
   const focus=w>.5?cur+1:cur
   if(focus!==activeRef.current){activeRef.current=focus;setActive(focus)}
  }
  measure()
  const trigger=ScrollTrigger.create({trigger:track.current,scroller:host()||window,start:'top top',end:'bottom bottom',scrub:.5,onUpdate:self=>render(self.progress),onRefresh:self=>{measure();render(self.progress)}})
  render(trigger.progress)
  return()=>{trigger.kill();els.forEach(el=>{if(el){el.style.visibility='';el.style.clipPath='';el.style.removeProperty('--shift')}});if(row.current)row.current.style.transform=''}
 },[still,count,total,lead])
 // Only the layer on screen is reachable by keyboard and screen readers.
 useEffect(()=>{layers.current.forEach((el,k)=>{if(el)el.inert=!still&&k!==active})},[active,still])

 const Title=standalone?'h1':'h2',Name=standalone?'h2':'h3'
 return <section ref={root} id="board" className={'board '+(still?'board-still ':'')+(standalone?'board-standalone':'')+(lead?' board-overlap':'')} style={lead?{'--intro':intro}:undefined} aria-labelledby="board-title">
  <div ref={track} className="board-track" style={still?undefined:{height:'calc('+total*UNIT+'svh + 100svh)'}}>
   <div ref={pin} className="board-pin">
    <div className="board-top"><span>THE BUILDERS</span><Title id="board-title">Meet the board</Title><span className="board-year">2026</span></div>
    {board.map((member,i)=><article key={member.key} ref={el=>{layers.current[i]=el}} className="board-set" style={{'--accent':member.accent,'--chars':member.word.length}} aria-label={member.name+', '+member.role}>
     <div className="board-set-light" aria-hidden="true"/>
     <div className="board-word board-word-back" aria-hidden="true">{member.word}</div>
     <figure className={'board-figure '+(member.framed?'is-framed':'')}>{member.poses.map((src,j)=><img key={src} className={j===0?'is-on':''} src={src} alt={j===0?'Portrait of '+member.name:''} aria-hidden={j===0?undefined:'true'} loading={i===0?'eager':'lazy'} decoding="async"/>)}</figure>
     <div className="board-word board-word-front" aria-hidden="true">{member.word}</div>
     <div className="board-copy"><span className="board-role">{member.role}</span><Name className="board-name">{member.name}</Name>{member.about&&<p>{member.about}</p>}<LinkedIn member={member} className="board-link"/></div>
    </article>)}
    <div ref={el=>{layers.current[count]=el}} className="board-lineup">
     <p className="board-lineup-title">The board, <em>together.</em></p>
     <ul ref={row} className="board-row">{board.map((member,i)=><li key={member.key} style={{'--accent':member.accent}}>
      <figure className={member.framed?'is-framed':''}><img src={member.poses[0]} alt={'Portrait of '+member.name} loading="lazy" decoding="async"/></figure>
      <span className="board-row-index" aria-hidden="true">{pad(i+1)}</span><strong>{member.name}</strong><span className="board-row-role">{member.role}</span><LinkedIn member={member} className="board-row-link"/>
     </li>)}</ul>
    </div>
    <div ref={pane} className="board-pane" aria-hidden="true"/>
    {!still&&<div className="board-meter"><span className="board-count" aria-hidden="true"><b>{active<count?pad(active+1):'All'}</b><i/>{pad(count)}</span>
     <nav className="board-dots" aria-label="Board members">{board.map((member,i)=><button key={member.key} type="button" className={i===active?'is-active':''} style={{'--accent':member.accent}} aria-label={'Show '+member.name+', '+member.role} aria-current={i===active?'true':undefined} onClick={()=>seek(i)}/>)}<button type="button" className={'board-dot-all '+(active===count?'is-active':'')} aria-label="Show the whole board" aria-current={active===count?'true':undefined} onClick={()=>seek(count+LINEUP*.5)}/></nav></div>}
   </div>
  </div>
 </section>
}
