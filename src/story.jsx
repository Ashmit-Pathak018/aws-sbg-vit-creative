import {useEffect,useRef} from 'react'
import {GlobalCanvas,SmoothScrollbar,UseCanvas,ScrollScene} from '@14islands/r3f-scroll-rig'
import {Canvas,useFrame} from '@react-three/fiber'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {Helix} from './scenes'
import {prints} from './art'
function Form({scale,scrollState}){
 const ref=useRef();useFrame(()=>{if(ref.current)ref.current.rotation.z=(scrollState?.progress||0)*1.6+.3})
 return <mesh ref={ref} scale={[scale.x*.35,scale.x*.35,scale.x*.35]}><torusKnotGeometry args={[.82,.21,110,9]}/><meshBasicMaterial wireframe color="#fd9564"/></mesh>
}
export default function Story({still,back}){
 const anchor=useRef()
 useEffect(()=>{
   if(still)return
   gsap.registerPlugin(ScrollTrigger)
   const context=gsap.context(()=>{
     for(const article of document.querySelectorAll('.story article')){
       gsap.fromTo(article.querySelector('img'),{rotation:-4,scale:.88},{rotation:0,scale:1,ease:'none',scrollTrigger:{trigger:article,start:'top bottom',end:'center center',scrub:true}})
     }
   })
   return ()=>context.revert()
 },[still])
 useEffect(()=>{window.scrollTo(0,0);return()=>window.scrollTo(0,0)},[])
 return <main className="story"><button className="outline" onClick={back}>← Back to the lab</button><section className="storyIntro"><div><small>VIT VELLORE / SCROLL STUDY</small><h1>The builder<br/><i>genome.</i></h1><p>Cloud computing, AI and practical development at the AWS Student Builder Group, VIT Vellore.</p><a href="#chapters">Explore the sessions ↓</a></div><div className="rigAnchor" ref={anchor}>{still&&<img src={prints[0].image} alt="Architecture study print"/>}</div></section>{!still&&<><GlobalCanvas style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:2}}/><SmoothScrollbar/><UseCanvas><ScrollScene track={anchor}>{props=><Form {...props}/>}</ScrollScene></UseCanvas></>}<section id="chapters"><div className="storyHelix"><div><small>EVENT HELIX</small><h2>The cloud series</h2><p>Six sessions, from architecture to agentic AI.</p></div><div>{still?<img src={prints[0].image} alt={prints[0].alt}/>:<Canvas dpr={[1,1.5]} camera={{position:[0,0,6.5],fov:42}}><Helix speed={1} phase={0} still={false}/></Canvas>}</div></div>{prints.slice(0,3).map((p,i)=><article key={p.text}><img src={p.image} alt={p.alt}/><div><small>SESSION ARCHIVE / AWS {101+i}</small><h2>{p.text}</h2><p>{['Cloud architecture','Cloud fundamentals','Artificial intelligence'][i]}</p></div></article>)}</section><button className="outline" onClick={back}>Return to playground ↗</button></main>
}

