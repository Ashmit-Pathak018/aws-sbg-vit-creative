import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {BufferGeometry,Float32BufferAttribute,Vector2} from 'three'
import gsap from 'gsap'
import aws from './vendor/aws.svg?raw'

// Sample horizontal sections through a union of ellipsoids. Ridges along each
// section make the volume legible even on a small screen.
const lobes=[[-1.38,-.26,.77,.63,.70],[-.68,.08,.88,.81,.78],[.15,.31,1.03,1.03,.92],[1.02,-.04,.82,.78,.72],[1.65,-.35,.58,.53,.55],[0,-.38,1.65,.58,.78]]
function sampleCloud(i,n){
 const band=i%76,y=-.95+(band+.2)/76*2.29
 const angle=(Math.floor(i/76)*2.399963+band*.071)% (Math.PI*2)
 const dx=Math.cos(angle),dz=Math.sin(angle)
 let radius=0
 for(const [x,cy,rx,ry,rz] of lobes){
   const a=(dx/rx)**2+(dz/rz)**2,b=-2*x*dx/rx**2,c=(x/rx)**2+((y-cy)/ry)**2-1
   const d=b*b-4*a*c
   if(d>=0)radius=Math.max(radius,(-b+Math.sqrt(d))/(2*a))
 }
 // Upper slices are centered on the tallest lobe.
 const ripple=1+.014*Math.sin(angle*7+y*5)+.009*Math.cos(angle*11-y*8)
 return [dx*radius*ripple,y+.035*Math.sin(angle*3)*radius,dz*radius*ripple]
}
function buildGeometry(count){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=512
 const ctx=canvas.getContext('2d');const svg=new DOMParser().parseFromString(aws,'image/svg+xml')
 for(const p of svg.querySelectorAll('path'))ctx.fill(new Path2D(p.getAttribute('d')))
 const mask=ctx.getImageData(0,0,640,512).data,pixels=[]
 for(let y=0;y<512;y+=2)for(let x=0;x<640;x+=2)if(mask[(640*y+x)*4+3]>160)pixels.push([x,y])
 pixels.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const cloud=Array.from({length:count},(_,i)=>sampleCloud(i,count)).sort((a,b)=>a[0]-b[0])
 const pos=[],target=[],scatter=[],random=[]
 let seed=4921;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 cloud.forEach((v,i)=>{
   const [x,y]=pixels[Math.floor((i+rand())/count*pixels.length)]
   pos.push(...v);target.push((x-320)/145,(256-y)/145,0)
   scatter.push((rand()-.5)*13,(rand()-.5)*8,(rand()-.5)*6);random.push(rand())
 })
 const g=new BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['target',target,3],['scatter',scatter,3],['seed',random,1]])g.setAttribute(name,new Float32BufferAttribute(data,size))
 return g
}
const vertex=`
attribute vec3 target,scatter;attribute float seed;
uniform float intro,morph,time,pointSize;uniform vec2 pointer;
varying vec3 ink;varying float opacity;
void main(){
vec3 p=position;float a=.24+.09*sin(time*.42);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
p.y+=p.z*.18;float depth=clamp(.5+p.z*.57,0.,1.);
vec3 hot=mix(vec3(.95,.24,.045),vec3(1.,.73,.35),depth);
ink=mix(hot,vec3(.89,.93,.88),smoothstep(-.22,.56,p.y+p.z*.23+sin(p.x*2.)*.07));opacity=.32+.68*depth;
p=mix(scatter,p,intro);p=mix(p,target,smoothstep(.10,1.,morph))+scatter*sin(3.14159265*morph)*.58;
vec2 d=p.xy-pointer;p.xy+=normalize(d+vec2(.00001))*.13*exp(-dot(d,d)*4.)*(1.-morph);
ink=mix(ink,target.y<-.62?vec3(1.,.57,.12):vec3(.94,.96,.91),morph);
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=pointSize*(.65+seed*.8);}`
const fragment=`varying vec3 ink;varying float opacity;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(ink,(1.-smoothstep(.22,.5,d))*opacity);}`
export function Particles({logo,count,speed,still}){
 const g=useMemo(()=>buildGeometry(count),[count]);useEffect(()=>()=>g.dispose(),[g])
 const {viewport,size,gl}=useThree()
 const uniforms=useMemo(()=>Object.fromEntries(Object.entries({intro:0,morph:0,time:0,pointSize:2,pointer:new Vector2(100,100)}).map(([k,value])=>[k,{value}])),[])
 useEffect(()=>{const tween=gsap.to(uniforms.intro,{value:1,duration:still?0:1.25,ease:'power3.out'});return()=>tween.kill()},[still,uniforms])
 useEffect(()=>{const tween=gsap.to(uniforms.morph,{value:+logo,duration:still?0:.78/speed,ease:'power2.inOut'});return()=>tween.kill()},[logo,speed,still,uniforms])
 useFrame(({pointer},dt)=>{if(!still)uniforms.time.value+=dt*speed
 uniforms.pointSize.value=Math.max(1.5,Math.min(size.width/295,3))*gl.getPixelRatio()
 uniforms.pointer.value.set(still?100:pointer.x*viewport.width/2,still?100:pointer.y*viewport.height/2)})
 return <points geometry={g} scale={Math.min(viewport.width/5.25,viewport.height/3.45)} frustumCulled={false}><shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false}/></points>
}
