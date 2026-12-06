import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {Color,Vector2,Vector3,MathUtils} from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {makeField} from './geometry'
import vertexShader from './field.vert?raw'
import fragmentShader from './field.frag?raw'

export default function Field({settings:s,variant,transport,still,report}){
 const geometry=useMemo(()=>makeField(s.count,s.portrait),[s.count,s.portrait])
 const uniforms=useMemo(()=>{
  const values={age:0,travel:0,still:0,sizePx:1,density:0,turbulence:0,noisePower:1,burst:1,attraction:1,variant:0,zoom:7,story:0,introMode:0,sequenceMode:0,clubMorph:0,portraitMode:0,portraitScale:1,viewportExtent:new Vector2(6,4),extent:new Vector3(1,1,1),origin:new Vector3(),lightInk:new Color(),darkInk:new Color(),pointer:new Vector2(8,8)}
  return Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{value}]))
 },[])
 const {gl,scene,camera,size,setDpr}=useThree()
 const meter=useRef({elapsed:0,frames:0,slow:0,fast:0,warm:0}),rig=useRef(),effects=useRef(),inks=useRef({light:null,dark:null})
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useEffect(()=>{
   const chain=new EffectComposer(gl),base=new RenderPass(scene,camera)
   const bloom=new UnrealBloomPass(new Vector2(1,1),0,.32,.58),output=new OutputPass()
   chain.addPass(base);chain.addPass(bloom);chain.addPass(output)
   effects.current={chain,bloom};return()=>{base.dispose();bloom.dispose();output.dispose();chain.dispose();effects.current=null}
 },[gl,scene,camera])
 useEffect(()=>{effects.current?.chain.setSize(size.width,size.height)},[size])
 useFrame((state,dt)=>{
   const u=uniforms,dpr=gl.getPixelRatio(),mobile=size.width<580
   const width=2*Math.tan(camera.fov*Math.PI/360)*camera.position.z*size.width/size.height
   const scale=Math.min(width/(mobile?5.65:5.45),1.34)
   rig.current.scale.setScalar(scale)
   const active=transport.current,p=active.pointer; if(active.start===null)active.start=performance.now(); const elapsed=(performance.now()-active.start)/1000; if(s.loader&&!active.ready&&(still||elapsed*s.attraction>=2.53)){active.ready=true;active.onGathered?.()}
   const pointerX=s.mouse&&!still?p.x*(1-(active.clubMorph||0)):0,pointerY=s.mouse&&!still?p.y*(1-(active.clubMorph||0)):0
   camera.position.x=MathUtils.damp(camera.position.x,pointerX*.35,4,dt)
   camera.position.y=MathUtils.damp(camera.position.y,pointerY*.19,4,dt)
   camera.position.z=MathUtils.damp(camera.position.z,s.camera-.42*active.progress,5,dt)
   camera.lookAt(0,0,0)
   u.age.value=(performance.now()-active.start)/1000;u.travel.value=active.progress;u.still.value=Number(still);u.turbulence.value=s.turbulence;u.noisePower.value=s.noise;u.sizePx.value=s.size*dpr*(mobile?.85:1);u.zoom.value=7.5;u.burst.value=s.burst;u.density.value=s.density;u.attraction.value=s.attraction;u.variant.value=variant;u.extent.value.set(s.width,s.height,s.depth);if(inks.current.light!==s.color){inks.current.light=s.color;u.lightInk.value.set(s.color)}if(inks.current.dark!==s.shadow){inks.current.dark=s.shadow;u.darkInk.value.set(s.shadow)}
   const halfX=width/(2*scale),halfY=halfX*size.height/size.width
   u.origin.value.set(active.impact.x*halfX,active.impact.y*halfY,0)
   u.pointer.value.set(s.mouse&&active.over?pointerX*halfX:90,s.mouse&&active.over?pointerY*halfY:90)
   u.story.value=still?0:active.scroll;u.introMode.value=s.loader?1:0;u.sequenceMode.value=s.sequence?1:0;u.clubMorph.value=active.clubMorph||0;u.portraitMode.value=s.portrait?1:0;u.portraitScale.value=1+.43*(1-MathUtils.smoothstep(size.width/size.height,.6,1.05));u.viewportExtent.value.set(halfX,halfY)
   // Skip the first second (shader compile, texture upload) so start-up hitches do not lower the DPR.
   const meterState=meter.current;if(meterState.warm<1){meterState.warm+=dt}else{meterState.frames++;meterState.elapsed+=dt}
   if(!still&&meterState.elapsed>=1){
    const fps=Math.round(meterState.frames/meterState.elapsed)
    report(fps,dpr)
    meterState.slow=fps<34?meterState.slow+1:0;meterState.fast=fps>55?meterState.fast+1:0
    let next=dpr
    if(meterState.slow>=2)next=Math.max(.75,dpr-.25)
    else if(meterState.fast>=6)next=Math.min(mobile?1.35:1.5,devicePixelRatio,dpr+.15)
    if(next!==dpr){setDpr(next);effects.current?.chain.setPixelRatio(next);meterState.fast=0;meterState.slow=0}
    meterState.frames=0;meterState.elapsed=0
   }
   if(s.bloom>.01&&effects.current){effects.current.bloom.strength=s.bloom;effects.current.chain.render()}else gl.render(scene,camera)
 },1)
 return <points ref={rig} geometry={geometry} frustumCulled={false}><shaderMaterial {...{uniforms,vertexShader,fragmentShader}} transparent depthWrite={false}/></points>
}
