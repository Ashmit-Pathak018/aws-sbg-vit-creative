import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import EventGenome from './EventGenome'
import {OUTRO_SELECT_LIMIT} from './events/EventWorld'
// Share of the hero exit spent flying the emblem's four pieces off the screen edges.
// Events only starts opening after that, so the two never overlap.
const EMBLEM_FLY_END=.6
// Extra scroll at the end of the stage, in viewport heights, where the About identity screen holds
// still while the board section wipes in over it. Keep in step with the stage heights in
// about-manifesto.css and the board's overlap in board-showcase.css.
const BOARD_HOLD=.6
import AboutManifesto from './AboutManifesto'
import BoardShowcase from './BoardShowcase'
gsap.registerPlugin(ScrollTrigger)
import SolidClubLogo from './SolidClubLogo'
import OrbitalTitle from './OrbitalTitle'
import VerticalRail from './VerticalRail'
import {Manifesto,Hologram} from './HeroCorners'
import club from './vendor/club-mark.svg?url'
import './hero-experience.css'

function Roll({children}){return <span className="roll-label"><span>{children}</span><span aria-hidden="true">{children}</span></span>}
function Magnetic({children,href,onClick,still,extra=''}){const ref=useRef();useLayoutEffect(()=>{if(still||!matchMedia('(hover:hover)').matches)return;const el=ref.current,x=gsap.quickTo(el,'x',{duration:.45,ease:'power3.out'}),y=gsap.quickTo(el,'y',{duration:.45,ease:'power3.out'});const move=e=>{const b=el.getBoundingClientRect();x((e.clientX-b.left-b.width/2)*.20);y((e.clientY-b.top-b.height/2)*.25)};const reset=()=>{x(0);y(0)};el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset);return()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);x.tween.kill();y.tween.kill()}},[still]);return <a ref={ref} className={'hero-magnetic '+extra} href={href} onClick={onClick}><Roll>{children}</Roll><span className="magnetic-arrow" aria-hidden="true">↗</span></a>}
function ScrollCue({onClick}){return <a className="hero-scroll" href="#events" onClick={onClick} aria-label="Scroll to Events"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="hero-scroll-path" d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0"/></defs><g className="scroll-wheel"><text><textPath href="#hero-scroll-path" textLength="218">SCROLL TO EXPLORE • SCROLL TO EXPLORE • </textPath></text></g><circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" opacity=".28"/><path className="scroll-arrow" d="M50 39v19m-7-7 7 7 7-7" fill="none" stroke="#ff9900" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></a>}
export default function HeroExperience({still,transition,Boundary}){
 const root=useRef(),stage=useRef(),frame=useRef(),title=useRef(),motion=useRef({scroll:0,hover:0}),genome=useRef({index:0}),entrance=useRef(still?1:0),aboutApi=useRef(null),[menu,setMenu]=useState(false)
 const [layers,setLayers]=useState({hero:true,events:still})
 const [onScreen,setOnScreen]=useState(true)
 useEffect(()=>{
   const obs=new IntersectionObserver(([entry])=>setOnScreen(entry.isIntersecting),{root:root.current.closest('.loader-shell')})
   obs.observe(stage.current);return()=>obs.disconnect()
 },[])
 const focusEvents=useRef(false)
 const galleryDistance=host=>{const pin=stage.current.querySelector('.experience-pin').offsetHeight;return Math.max(1,stage.current.offsetHeight-host.clientHeight-(4.2+BOARD_HOLD)*pin)}
 const seek=index=>{const host=root.current.closest('.loader-shell');if(!host)return;const distance=galleryDistance(host);host.scrollTo({top:stage.current.offsetTop+distance*(.34+.66*index/5),behavior:'instant'})}
 const go=id=>e=>{e.preventDefault();setMenu(false);const host=root.current?.closest('.loader-shell');if(id==='events'&&!still){focusEvents.current=true;host?.scrollTo({top:stage.current.offsetTop+galleryDistance(host)*.34,behavior:'smooth'});return}if(id==='about'&&!still&&host){host.scrollTo({top:stage.current.offsetTop+galleryDistance(host)+.23*4.2*stage.current.querySelector('.experience-pin').offsetHeight,behavior:'smooth'});return}const el=root.current?.querySelector('#'+id);if(id==='board'&&!still&&host&&el){host.scrollTo({top:el.getBoundingClientRect().top-host.getBoundingClientRect().top+host.scrollTop+(BOARD_HOLD+.1)*host.clientHeight,behavior:'smooth'});return}el?.scrollIntoView({behavior:still?'instant':'smooth',block:'start'});if(id==='events'&&still)el?.focus({preventScroll:true})}
 useLayoutEffect(()=>{
  const host=root.current.closest('.loader-shell'),hero=frame.current,scene=root.current.querySelector('.genome-scene'),about=root.current.querySelector('.about-manifesto')
  if(!host||!scene)return
  if(still){hero.inert=false;scene.inert=false;entrance.current=1;setLayers({hero:true,events:true});return}
  const clock={p:0},clamp=gsap.utils.clamp(0,1)
  const chrome=hero.querySelectorAll('.hero-header,.hero-bottom'),rails=hero.querySelectorAll('.vertical-rail'),hint=scene.querySelector('.genome-copy')
  let previousHero,previousEvents
  // Layout is read once per refresh (resize, intro handoff), not on every scroll frame after style writes.
  const pin=stage.current.querySelector('.experience-pin'),dims={travel:1,distance:1,about:1}
  function measure(){const travel=stage.current.offsetHeight-host.clientHeight,about=4.2*pin.offsetHeight;dims.travel=travel;dims.about=Math.max(1,about);dims.distance=Math.max(1,travel-about-BOARD_HOLD*pin.offsetHeight)}
  measure()
  function render(){
   const distance=dims.distance,position=clock.p*dims.travel,p=clamp(position/distance),a=clamp((position-distance)/dims.about),exit=clamp(p/.34),enter=clamp((exit-EMBLEM_FLY_END)/(1-EMBLEM_FLY_END)),outro=clamp(a/.12)
   const visibleHero=exit<.999,visibleEvents=enter>.005&&a<.22
   if(visibleHero!==previousHero||visibleEvents!==previousEvents){previousHero=visibleHero;previousEvents=visibleEvents;setLayers({hero:visibleHero,events:visibleEvents})}
   motion.current.scroll=exit;entrance.current=enter;genome.current.index=clamp((p-.34)/.66)*5;genome.current.outro=outro;scene.style.setProperty('--archive-outro',outro)
   hero.style.setProperty('--journey',exit);title.current.style.setProperty('--journey',exit)
   gsap.set(chrome,{opacity:1-clamp(exit*1.7),y:-exit*25}); gsap.set(rails,{opacity:1-clamp(exit*1.7)}); title.current.style.opacity=1-clamp((exit-.06)/.59)
   gsap.set(scene,{autoAlpha:enter>.005&&a<.23?1-clamp((a-.18)/.05):0,scale:1});const reveal=clamp((a-.12)/.085);gsap.set(about,{autoAlpha:reveal});about.inert=a<.18;about.style.pointerEvents=a>=.18?'auto':'none';aboutApi.current?.(a);scene.style.maskImage=enter>=.999?'none':'radial-gradient(circle at 50% 50%, #000 '+Math.max(0,enter*138-14)+'%, transparent '+Math.max(.01,enter*138)+'%)'
   const copy=clamp((enter-.94)/.06); gsap.set(hint,{y:28*(1-copy),opacity:copy}); const dock=gsap.utils.clamp(0,1,(enter-.85)/.15); scene.style.setProperty('--title-dock',dock*dock*(3-2*dock));
   const selectable=enter>=.999&&outro<OUTRO_SELECT_LIMIT
   hero.inert=exit>.7;scene.inert=!selectable;scene.style.pointerEvents=selectable?'auto':'none'
   hero.style.visibility=exit>=.999?'hidden':'visible'
   if(focusEvents.current&&!scene.inert){focusEvents.current=false;scene.focus({preventScroll:true})}
  }
  const tween=gsap.to(clock,{p:1,ease:'none',onUpdate:render,scrollTrigger:{trigger:stage.current,scroller:host,start:'top top',end:'bottom bottom',scrub:.55,invalidateOnRefresh:true,onRefresh:()=>{measure();render()}}})
  render();return()=>{tween.scrollTrigger?.kill();tween.kill();hero.inert=false;scene.inert=false;about.inert=false;genome.current.outro=0;gsap.set([hero,scene,about],{clearProps:'visibility,opacity,transform,pointerEvents'})}
 },[still])
 useEffect(()=>{if(!transition){ScrollTrigger.refresh()}},[transition])
 useLayoutEffect(()=>{if(still)return;const host=root.current.closest('.loader-shell');const ctx=gsap.context(()=>{gsap.fromTo('.hero-chrome-reveal',{opacity:0,y:14},{opacity:1,y:0,duration:1.15,delay:.38,stagger:.09,ease:'power3.out'})},root);const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{root:host,threshold:.13});root.current.querySelectorAll('.story-rise').forEach(el=>observer.observe(el));return()=>{observer.disconnect();ctx.revert()}},[still])
 const fallback=<img className="solid-logo-fallback" src={club} alt="AWS Student Builder Group emblem"/>
 return <main ref={root} className="hero-experience" aria-label="AWS Student Builder Group landing page">
 <section ref={stage} className="hero-scroll-stage" id="home"><div className="experience-pin">
 <div ref={frame} className={'loader-destination hero-frame '+(transition?'destination-enter':'destination-ready')}>
  <div className="hero-grid" aria-hidden="true"/><div className="hero-glow" aria-hidden="true"/>
  <div className="hero-header hero-chrome-reveal">
   <div className="campus-lockup" aria-label="AWS Student Builder Group at Vellore Institute of Technology"><img className="campus-club" src={club} alt="AWS SBG"/><span className="campus-cross" aria-hidden="true"/><img className="campus-vit" src="/vit-crest.png" alt="VIT crest"/></div>
   <button className="hero-menu-toggle" aria-expanded={menu} aria-controls="hero-navigation" onClick={()=>setMenu(v=>!v)}>{menu?'CLOSE':'MENU'} <span>{menu?'×':'+'}</span></button>
   <nav id="hero-navigation" className={'hero-nav '+(menu?'menu-open':'')} aria-label="Main navigation">
    <a href="#about" onClick={go('about')}><Roll>About</Roll></a><a href="#events" onClick={go('events')}><Roll>Events</Roll></a><a href="#board" onClick={go('board')}><Roll>Team</Roll></a><a href="/gallery.html"><Roll>Gallery</Roll></a><a href="#community" onClick={go('community')}><Roll>Community</Roll></a>
    <Magnetic href="#community" onClick={go('community')} still={still} extra="nav-cta">Join us</Magnetic>
   </nav>
  </div>
  <div ref={title} className="hero-title-motion"><OrbitalTitle active={!still && layers.hero && onScreen}/></div>
  <Boundary fallback={fallback}><SolidClubLogo active={layers.hero&&onScreen} still={still} motion={motion} flyEnd={EMBLEM_FLY_END}/></Boundary>
  <div className="hero-logo-target" aria-hidden="true" onPointerEnter={e=>{if(e.pointerType!=='touch')motion.current.hover=1}} onPointerLeave={()=>{motion.current.hover=0}}/>
  <VerticalRail side="left" phrases={["STUDENT-LED","CLOUD-POWERED"]} still={still}/>
  <VerticalRail side="right" phrases={["LEARN","BUILD","CONNECT"]} still={still}/>
  <div className="hero-bottom hero-chrome-reveal">
   <Manifesto still={still} onExplore={go('events')}/>
   <ScrollCue onClick={go('events')}/>
   <Hologram visible={layers.hero&&onScreen} still={still}/>
  </div>
  <div className="journey-meter" aria-hidden="true"><i/></div>
 </div>
 <EventGenome rendering={layers.events&&onScreen} still={still} progressRef={genome} onSeek={seek} entranceRef={entrance}/>
 <AboutManifesto still={still} api={aboutApi}/>
 </div></section>
 <BoardShowcase still={still} intro={BOARD_HOLD}/>
 <section id="community" className="hero-story community-story"><div className="story-index story-rise"><span>03 / COMMUNITY</span><span>BUILD TOGETHER</span></div><h2 className="story-title story-rise">Your next<br/><em>chapter.</em></h2><div className="story-intro story-rise"><span>AWS SBG / VIT VELLORE</span><p>Connect with the community, discover what we're building and learn how to get involved.</p></div><Magnetic href="https://www.linkedin.com/company/awsbuilder-vit" still={still}>Connect with us</Magnetic><a className="story-back" href="#home" onClick={go('home')}>Back to top ↑</a><a className="story-back" href="/notices/andy-jassy.txt" target="_blank" rel="noreferrer">Portrait credit · Lisi Mezistrano Wolf / CC BY-SA 4.0 ↗</a></section>
 </main>
}
