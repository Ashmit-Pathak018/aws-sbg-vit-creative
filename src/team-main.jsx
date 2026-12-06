import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import BoardShowcase from './BoardShowcase'
import club from './vendor/club-mark.svg?url'

function TeamPage(){
 const [still,setStill]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setStill(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[])
 return <div className="team-page">
  <header className="team-header"><a className="team-home" href="/" aria-label="AWS Student Builder Group, VIT Vellore: back to the home page"><img src={club} alt="" width="34" height="34"/><span>AWS SBG <i>/</i> VIT Vellore</span></a><nav aria-label="Site"><a href="/">Home</a><a href="/team.html" aria-current="page">Team</a><a href="/gallery.html">Gallery</a></nav></header>
  <main><BoardShowcase still={still} standalone/></main>
  <footer className="team-footer"><span>AWS Student Builder Group · VIT Vellore</span><a href="/">← Back to the main site</a></footer>
 </div>
}
createRoot(document.getElementById('root')).render(<TeamPage/>)
