import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as THREE from 'three'

const smooth=THREE.MathUtils.smoothstep
const lerp=THREE.MathUtils.lerp
// The entrance lettering is an actual transparent plane in the gallery's depth buffer.
// Its apparent size/position is calculated from the camera projection, not a DOM overlay.
export default function EventTitle({entranceRef,still}){
 const mesh=useRef(),{camera,size}=useThree()
 const texture=useMemo(()=>{
  const c=document.createElement('canvas');c.width=2048;c.height=500
  const g=c.getContext('2d');g.font='900 440px Arial, Helvetica, sans-serif';g.textBaseline='alphabetic'
  const glyphs=Array.from('EVENTS.'),tracking=-26
  const widths=glyphs.map(ch=>g.measureText(ch).width)
  const total=widths.reduce((a,b)=>a+b,0)+tracking*(glyphs.length-1)
  const scale=Math.min(1,1990/total)
  g.translate((2048-total*scale)/2,0);g.scale(scale,1)
  const ink=g.createLinearGradient(0,85,0,440);ink.addColorStop(0,'#f0e9ff');ink.addColorStop(.55,'#d2baff');ink.addColorStop(1,'#9569ed')
  let x=0;glyphs.forEach((ch,i)=>{g.fillStyle=ch==='.'?'#ff9900':ink;g.fillText(ch,x,414);x+=widths[i]+tracking})
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t
 },[])
 const uniforms=useMemo(()=>({uMap:{value:texture},uReveal:{value:0},uAlpha:{value:0}}),[texture])
 const local=useMemo(()=>new THREE.Vector3(),[]),q=useMemo(()=>new THREE.Quaternion(),[])
 useEffect(()=>()=>texture.dispose(),[texture])
 useFrame(()=>{
  const m=mesh.current;if(!m)return
  const e=still?1:entranceRef?.current??1
  const reveal=smooth(e,.12,.48),settle=smooth(e,.62,.98),handoff=smooth(e,.85,1)
  m.visible=!still&&e>.12&&e<.999
  uniforms.uReveal.value=reveal;uniforms.uAlpha.value=(1-handoff)*smooth(e,.12,.24)
  if(!m.visible)return
  const aspect=size.width/Math.max(1,size.height),mobile=size.width<=700
  const finalW=mobile?size.width*.59:Math.min(size.width*.34,490)
  const w=lerp(Math.min(size.width*.94,size.height*2.8),finalW,settle)
  const cx=lerp(size.width*.5,size.width*(mobile?.05:.044)+finalW/2,settle)
  const cy=lerp(size.height*.49,size.height*(mobile?.075:.09)+finalW/8.192,settle)
  // At the reveal, nearby posters occlude the text while rear posters sit behind it.
  // As the text docks into the corner, move it towards the camera for a clean handoff.
  const depth=Math.max(1,lerp(camera.position.z-1.55,3.1,settle))
  const hWorld=2*depth*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))
  const wWorld=hWorld*aspect,ww=w/size.width*wWorld
  local.set((cx/size.width-.5)*wWorld,(.5-cy/size.height)*hWorld,-depth)
  camera.updateMatrixWorld();m.position.copy(camera.localToWorld(local));m.quaternion.copy(camera.getWorldQuaternion(q))
  m.scale.set(ww,ww/4.096,1)
 })
 return <mesh ref={mesh} frustumCulled={false} renderOrder={3}>
  <planeGeometry args={[1,1]}/>
  <shaderMaterial uniforms={uniforms} transparent depthTest depthWrite={false} toneMapped={false} vertexShader={`
   varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `} fragmentShader={`
   uniform sampler2D uMap;uniform float uReveal,uAlpha;varying vec2 vUv;
   void main(){
    float column=floor(clamp(vUv.x,0.,.9999)*7.);
    float k=smoothstep(column*.075,column*.075+.50,uReveal);
    vec2 p=vUv-vec2(0.,(1.-k)*.62);
    if(p.y<0.||p.y>1.)discard;
    vec4 ink=texture2D(uMap,p);
    float a=ink.a*uAlpha*k;if(a<.008)discard;
    gl_FragColor=vec4(ink.rgb,a);
    #include <colorspace_fragment>
   }
  `}/>
 </mesh>
}
