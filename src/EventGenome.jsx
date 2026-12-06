import React from 'react'
import EventWorld from './events/EventWorld'
import './event-genome.css'

const themes=[['Cloud architecture','WORKSHOP','#9773ff','#ffb254'],['Build weekend','HACKATHON','#ffad4a','#8e6cf0'],['Applied intelligence','TECH TALK','#ae8bff','#6ed8e7'],['Developer lab','WORKSHOP','#ff8352','#f8c46f'],['Infrastructure','SESSION','#70b8e5','#a98bff'],['Builder collective','COMMUNITY','#c4a2ff','#ff994c']]
function poster(i){
 const [name,type,a,b]=themes[i],n=String(i+1).padStart(2,'0')
 const geometry=Array.from({length:12},(_,j)=>{const r=25+j*11;return i%3===0?`<rect x="${320-r}" y="${170-r}" width="${r*2}" height="${r*2}" rx="8" transform="rotate(${j*9} 320 170)" fill="none" stroke="${j%3?a:b}" stroke-opacity=".55"/>`:i%3===1?`<ellipse cx="320" cy="170" rx="${r*1.6}" ry="${r*.52}" transform="rotate(${j*15} 320 170)" fill="none" stroke="${j%3?a:b}" stroke-opacity=".55"/>`:`<path d="M320 ${170-r}L${320+r} 170L320 ${170+r}L${320-r} 170Z" transform="rotate(${j*6} 320 170)" fill="none" stroke="${j%3?a:b}" stroke-opacity=".6"/>`}).join('')
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><defs><radialGradient id="g"><stop stop-color="${a}" stop-opacity=".24"/><stop offset="1" stop-color="#111116"/></radialGradient><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#fff" stroke-opacity=".065" fill="none"/></pattern></defs><rect width="640" height="400" fill="#111116"/><rect width="640" height="400" fill="url(#g)"/><rect width="640" height="400" fill="url(#grid)"/><g>${geometry}</g><circle cx="320" cy="170" r="8" fill="${b}"/><text x="28" y="34" fill="${b}" font-family="monospace" font-size="12" letter-spacing="3">AWS SBG / CONCEPT ${n}</text><text x="28" y="318" fill="#f4eee7" font-family="Arial" font-size="35" font-weight="700">${name.toUpperCase()}</text><text x="29" y="351" fill="${a}" font-family="monospace" font-size="13" letter-spacing="2">${type} / PLACEHOLDER</text><path d="M29 371H611" stroke="#ffffff" stroke-opacity=".25"/><text x="611" y="34" text-anchor="end" fill="#ccc" font-family="monospace" font-size="12">${n}</text></svg>`
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
export const events=themes.map(([title,type],i)=>({title,type,image:poster(i)}))
export default function EventGenome(props){return <EventWorld {...props} events={events}/>}
