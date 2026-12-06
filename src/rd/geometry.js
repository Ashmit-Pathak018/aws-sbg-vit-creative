import {BufferGeometry,Float32BufferAttribute} from 'three'
import svg from '../vendor/aws.svg?raw'
import {portraitWidth,portraitHeight,portraitBase64} from './portrait-data'

let mask,clubMask
// Four rotated crenellated bars, traced from the supplied club emblem.
// Sample their filled area in a 9 x 9 coordinate system; keep the center empty.
function sampleClub(){
 if(clubMask)return clubMask
 const c=document.createElement('canvas');c.width=c.height=720
 const ctx=c.getContext('2d')
 const edge=new Path2D('M200 0H300V100H400V0H500V100H600V0H700V200H200Z')
 for(let i=0;i<4;i++){ctx.save();ctx.scale(.8,.8);ctx.translate(450,450);ctx.rotate(i*Math.PI/2);ctx.translate(-450,-450);ctx.fill(edge);ctx.restore()}
 const pixels=ctx.getImageData(0,0,720,720).data,points=new Uint32Array(720*720);let length=0
 for(let x=0;x<720;x++)for(let y=0;y<720;y++)if(pixels[(y*720+x)*4+3]>127)points[length++]=y*720+x
 return clubMask=points.slice(0,length)
}
// Filled-area scan adapted from fytseng/canvas-particle-morphing, particle.js.
// See public/notices/canvas-particle-morphing.txt. Sample the SVG at full resolution.
function sampleMark(){
 if(mask)return mask
 const c=document.createElement('canvas');c.width=640;c.height=512
 const ctx=c.getContext('2d');const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
 for(const path of doc.querySelectorAll('path'))ctx.fill(new Path2D(path.getAttribute('d')))
 const pixels=ctx.getImageData(0,0,640,512).data,points=[]
 let priorRow=-1,firstRow=-1,gap=-1
 for(let y=0;y<512;y++){
   let occupied=false
   for(let x=0;x<640;x++){if(pixels[(640*y+x)*4+3]>110){occupied=true}}
   if(occupied){if(firstRow<0)firstRow=y;if(priorRow>=0&&y-priorRow>4)gap=y;priorRow=y}
 }
 for(let x=0;x<640;x++)for(let y=0;y<512;y++)if(pixels[(640*y+x)*4+3]>110)points.push(y*640+x)
 return mask={points:Uint32Array.from(points),gap,mid:(firstRow+priorRow)/2}
}
const lobes=[[-1.56,-.31,-.03,.73,.63,.68],[-.99,-.02,.14,.85,.86,.74],[-.37,.27,-.18,.82,.95,.83],[.22,.40,.07,.95,1.02,.91],[.91,.14,-.12,.78,.79,.74],[1.52,-.24,.04,.78,.69,.66],[.7,-.38,.28,1.05,.57,.70],[-.5,-.44,.31,1.14,.53,.62]]
let portraitCDF
function portraitPoints(count){
 const bytes=Uint8Array.from(atob(portraitBase64),c=>c.charCodeAt(0))
 if(!portraitCDF){let sum=0;portraitCDF=Float64Array.from(bytes,v=>sum+=Math.pow(v/255,1.5))}
 let seed=54123;const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const sum=portraitCDF[portraitCDF.length-1]
 return Array.from({length:count},(_,sample)=>{
  const value=(sample+rand())*sum/count;let lo=0,hi=portraitCDF.length-1
  while(lo<hi){const m=(lo+hi)>>>1;if(portraitCDF[m]>value)hi=m;else lo=m+1}
  const tone=bytes[lo]/255, x=lo%portraitWidth+rand(),y=Math.floor(lo/portraitWidth)+rand()
  return [(x-portraitWidth/2)/portraitHeight*3.45,(portraitHeight/2-y)/portraitHeight*3.45,(rand()-.5)*.025,tone]
 }).sort((a,b)=>a[0]-b[0])
}
export function makeField(count,portraitOnly=false){
 let seed=793
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const cloud=[]
 while(!portraitOnly&&cloud.length<count){
  const idx=Math.floor(rand()*lobes.length),[cx,cy,cz,rx,ry,rz]=lobes[idx]
  const y=rand()*2-1,a=rand()*6.283185,r=Math.sqrt(1-y*y)
  let x=cx+r*Math.cos(a)*rx,h=cy+y*ry,z=cz+r*Math.sin(a)*rz
  if(lobes.some(([u,v,w,s,t,k],j)=>j!==idx&&((x-u)/s)**2+((h-v)/t)**2+((z-w)/k)**2<.975))continue
  const ripple=.044*Math.sin(x*6+h*5)*Math.sin(z*5-h*3)+.018*Math.cos(x*15+z*8)
  x+=ripple*r*Math.cos(a);h+=ripple*y;z+=ripple*r*Math.sin(a)
  const normal=[(x-cx)/rx**2,(h-cy)/ry**2,(z-cz)/rz**2]
  const norm=Math.hypot(...normal)
  const sun=Math.max(0,(-.49*normal[0]+.72*normal[1]+.49*normal[2])/norm)
  const occluded=lobes.some(([u,v,w,s,t,k],j)=>j!==idx&&((x-.24-u)/s)**2+((h+.37-v)/t)**2+((z+.24-w)/k)**2<1)
  cloud.push([x,h,z,(.16+.84*sun)*(occluded?.36:1)])
 }
 cloud.sort((a,b)=>a[0]-b[0])
 const logo=sampleMark(),club=sampleClub(),attrs={position:[],target:[],clubTarget:[],faceTarget:[],faceTone:[],scatter:[],detail:[],lighting:[]}
  // Independent seeded random sampling avoids the moire patterns of a regular scan.
 let clubSeed=3817
 const clubRand=()=> (clubSeed=(Math.imul(clubSeed,1664525)+1013904223)>>>0)/4294967296
 const clubPoints=Array.from({length:count},()=>{const pixel=club[Math.floor(clubRand()*club.length)],x=pixel%720,y=Math.floor(pixel/720);return [x+clubRand()-.5,y+clubRand()-.5]}).sort((a,b)=>a[0]-b[0])
 const face=portraitPoints(count)
 for(let i=0;i<count;i++){
  attrs.faceTarget.push(face[i][0],face[i][1],face[i][2]);attrs.faceTone.push(face[i][3]);const p=portraitOnly?face[i]:cloud[i], pixel=logo.points[Math.floor((i+rand())/count*logo.points.length)],x=pixel%640,y=Math.floor(pixel/640)
  attrs.position.push(p[0],p[1],p[2]);attrs.lighting.push(p[3]);attrs.target.push((x-320)/140,(logo.mid-y)/140,0)
  const [cx,cy]=clubPoints[i]
  attrs.clubTarget.push((cx-359.5)/720*3.15,(359.5-cy)/720*3.15,0)
  attrs.scatter.push((rand()-.5)*16,(rand()-.5)*10,(rand()-.5)*10)
  attrs.detail.push(rand(),rand(),rand(),y>=logo.gap?1:0)
 }
 const geometry=new BufferGeometry()
 for(const [key,arr] of Object.entries(attrs))geometry.setAttribute(key,new Float32BufferAttribute(arr,key==='detail'?4:(key==='lighting'||key==='faceTone')?1:3))
 return geometry
}

