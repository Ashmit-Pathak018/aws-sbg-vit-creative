import React,{useMemo,useRef,useEffect,Suspense} from 'react'
import {Canvas,useFrame,useLoader,useThree} from '@react-three/fiber'
import * as THREE from 'three'
import atmosphere from './atmosphere.frag?raw'
import EventTitle from './EventTitle'

// Curved tile construction adapted from Thakuma07/StudioDialect-WEBGLAnimation
// js/spiral.js, MIT (README), commit ed31c12d4c5840987cd905b3d579781fbaa0777d.
// Atmospheric fragment shader from Houmahani Kane / Codrops, MIT.
// See public/notices/event-gallery-sources.txt.
const R=3.65, STEP=1.04, PITCH=1.42, ARC=.98, HEIGHT=2.25
const clamp=THREE.MathUtils.clamp
const damp=THREE.MathUtils.damp
function curvedTile(radius,arc,height,slope,segments=56,rows=14){
 const positions=[],uvs=[],indices=[]
 for(let row=0;row<=rows;row++)for(let col=0;col<=segments;col++){
  const u=col/segments,v=row/rows,angle=(u-.5)*arc
  const r=radius+.075*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)
  positions.push(Math.sin(angle)*r,(v-.5)*height+(u-.5)*slope,Math.cos(angle)*r)
  uvs.push(u,v)
 }
 for(let row=0;row<rows;row++)for(let col=0;col<segments;col++){
  const a=row*(segments+1)+col,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1)
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals()
 return g
}
const cardVertex=`
 varying vec2 vUv; varying vec3 vWorldNormal,vWorldPosition;
 uniform float uVelocity,uTime,uHover,uActive,uPhase,uFlatten;
 void main(){
  vUv=uv;vec3 p=position;
  float envelope=sin(uv.x*3.14159)*sin(uv.y*3.14159);
  float wave=sin(uv.x*5.5+uv.y*3.2-uTime*1.05+uPhase);
  p.y+=sin(uv.x*3.14159)*uVelocity*.13*(uv.y-.5);
  p.z+=envelope*(.045*wave+.16*uHover+.12*abs(uVelocity)*sin(uv.x*6.-uTime*2.));
  p=mix(p,vec3((uv.x-.5)*3.577,(uv.y-.5)*2.25,3.65),uFlatten);
  vWorldNormal=normalize(mat3(modelMatrix)*mix(normal,vec3(0.,0.,-1.),uFlatten));
  vWorldPosition=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorldPosition,1.);
 }`
const cardFragment=`
 uniform sampler2D uMap;uniform vec3 uCameraPosition;
 uniform float uActive,uVelocity,uHover,uTime,uPhase,uDismiss,uFlatten;uniform vec3 uAccent,uFog;
 varying vec2 vUv;varying vec3 vWorldNormal,vWorldPosition;
 void main(){
  vec3 viewDir=normalize(uCameraPosition-vWorldPosition);
  float facing=abs(dot(normalize(vWorldNormal),viewDir));
  vec2 p=vUv;
  // Winding points inward: outside faces are back-facing. Flip only the inside.
  if(gl_FrontFacing)p.x=1.-p.x;
  float shift=uVelocity*.0025*sin(p.y*13.);
  vec3 tex=texture2D(uMap,p).rgb;
  tex.r=texture2D(uMap,clamp(p+vec2(shift,0.),0.,1.)).r;
  tex.b=texture2D(uMap,clamp(p-vec2(shift,0.),0.,1.)).b;
  float falloff=mix(.62,1.02,smoothstep(.05,.85,facing));
  vec3 c=tex*falloff*(.92+uActive*.17+uHover*.10);
  float edge=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
  float light=pow(.5+.5*sin(p.x*5.5+p.y*2.2-uTime*1.5+uPhase),5.);
  float rim=(1.-smoothstep(.001,.007,edge))*(.22+.25*uActive+.45*light);
  c=mix(c,uAccent,rim);
  c+=uAccent*exp(-edge*75.)*light*.07;
  float fog=smoothstep(9.,24.,distance(uCameraPosition,vWorldPosition))*.64;
  c=mix(c,uFog,fog*(1.-uFlatten));
  c=mix(c,uFog*.36,smoothstep(0.,.88,uDismiss)*.985);
  gl_FragColor=vec4(c,1.-.82*smoothstep(.48,1.,uDismiss));
  #include <colorspace_fragment>
 }`
const backgroundVertex='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.999,1.);}'
const moods=['#5c407d','#86522d','#345779','#72506a','#3b6c63','#68426d']
const accent=['#b497ff','#ffab50','#8bcbff','#ef8eaa','#9de5c6','#d1a6ff']
const moodColors=moods.map(value=>new THREE.Color(value))
function Atmosphere({drive,still}){
 const uniforms=useMemo(()=>({
  uBackgroundColor:{value:new THREE.Color('#0b0c0e').convertLinearToSRGB()},
  uBlob1Color:{value:new THREE.Color(moods[0]).convertLinearToSRGB()},
  uBlob2Color:{value:new THREE.Color('#22182d').convertLinearToSRGB()},
  uNoiseStrength:{value:.019},uBlobRadius:{value:.62},uBlobRadiusSecondary:{value:.75},
  uBlobStrength:{value:.67},uTime:{value:0},uVelocityIntensity:{value:0}
 }),[])
 const c=useMemo(()=>new THREE.Color(),[])
 useFrame(({clock},dt)=>{
  const d=drive.current,i=Math.max(0,Math.min(5,Math.floor(d.index))),j=Math.min(5,i+1)
  c.copy(moodColors[i]).lerp(moodColors[j],d.index-i).convertLinearToSRGB()
  uniforms.uBlob1Color.value.lerp(c,1-Math.exp(-dt*3))
  uniforms.uTime.value=still?0:clock.elapsedTime*1000
  uniforms.uVelocityIntensity.value=Math.min(.28,Math.abs(d.velocity)*.08)
 })
 return <mesh frustumCulled={false} renderOrder={-100}><planeGeometry args={[2,2]}/><shaderMaterial uniforms={uniforms} vertexShader={backgroundVertex} fragmentShader={atmosphere} depthTest={false} depthWrite={false} toneMapped={false}/></mesh>
}
// Dispersed dust moving through a broad volume, never a visible helix rail.
function FloatingDust({drive,still}){
 const geo=useMemo(()=>{
  let seed=51;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const p=[],phase=[],sizes=[]
  for(let i=0;i<1150;i++){
   const a=rand()*Math.PI*2,r=2.3+rand()*10
   p.push(Math.cos(a)*r,-18+rand()*29,Math.sin(a)*r)
   phase.push(rand()*Math.PI*2);sizes.push(.6+rand()*1.5)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('aPhase',new THREE.Float32BufferAttribute(phase,1))
  g.setAttribute('aSize',new THREE.Float32BufferAttribute(sizes,1));return g
 },[])
 const uniforms=useMemo(()=>({uTime:{value:0},uVelocity:{value:0},uPixelRatio:{value:1}}),[])
 const {gl}=useThree()
 useEffect(()=>()=>geo.dispose(),[geo])
 useFrame(({clock})=>{uniforms.uTime.value=still?0:clock.elapsedTime;uniforms.uVelocity.value=drive.current.velocity;uniforms.uPixelRatio.value=gl.getPixelRatio()})
 return <points geometry={geo} frustumCulled={false}><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms} vertexShader={`
 attribute float aPhase,aSize;uniform float uTime,uVelocity,uPixelRatio;varying float vGlow,vTint;
 void main(){
  vec3 p=position;float a=uTime*.085+aPhase*.05;
  p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  p.y+=.28*sin(uTime*.45+aPhase)+uVelocity*.12;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(aSize*18./max(1.,-mv.z),.8,3.8)*uPixelRatio;
  vGlow=(.3+.7*pow(.5+.5*sin(uTime*.7+aPhase),3.))*(1.-smoothstep(11.,30.,-mv.z));
  vTint=step(4.7,aPhase);
 }`} fragmentShader={`
 varying float vGlow,vTint;
 void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*5.)*(1.-smoothstep(.55,1.,r))*vGlow*.6;gl_FragColor=vec4(mix(vec3(.56,.40,.93),vec3(1.,.51,.15),vTint),a);}
 `}/></points>
}
function Gallery({events,progressRef,still,selectedRef,onActive,onSelect,drive,entranceRef,selection}){
 const textures=useLoader(THREE.TextureLoader,events.map(e=>e.image)),{camera,gl,size,pointer}=useThree()
 const geometry=useMemo(()=>curvedTile(R,ARC,HEIGHT,-.32),[])
 const refs=useRef([]),hover=useRef(-1),current=useRef(0),prev=useRef(0),vel=useRef(0),active=useRef(-1),group=useRef(),bank=useRef(0),yaw=useRef(0),pitchLag=useRef(0),offsets=useRef([]),tmp=useMemo(()=>({p:new THREE.Vector3(),offset:new THREE.Vector3(),q:new THREE.Quaternion(),parentQ:new THREE.Quaternion()}),[])
 const materials=useMemo(()=>textures.map((t,i)=>{
  const canvas=document.createElement("canvas");canvas.width=640;canvas.height=400;canvas.getContext("2d").drawImage(t.image,0,0,640,400);const raster=new THREE.CanvasTexture(canvas);raster.colorSpace=THREE.SRGBColorSpace;raster.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());raster.needsUpdate=true
  return new THREE.ShaderMaterial({vertexShader:cardVertex,fragmentShader:cardFragment,side:THREE.DoubleSide,uniforms:{uMap:{value:raster},uCameraPosition:{value:new THREE.Vector3()},uActive:{value:0},uVelocity:{value:0},uTime:{value:0},uHover:{value:0},uAccent:{value:new THREE.Color(accent[i])},uFog:{value:new THREE.Color('#191321')},uPhase:{value:i*1.7},uFlatten:{value:0},uDismiss:{value:0}}})
 }),[textures,gl])
 useEffect(()=>()=>{geometry.dispose();materials.forEach(m=>{m.uniforms.uMap.value.dispose();m.dispose()})},[geometry,materials])
 useFrame(({clock},delta)=>{
  if(!group.current)return
  const dt=Math.min(delta,.05),sel=selection?.current,amount=sel?.amount||0,chosen=sel?.index??null,locked=chosen!==null,outro=locked?0:clamp(progressRef.current.outro||0,0,1),converge=outro*outro*(3-2*outro),target=clamp(locked?sel.scrollIndex:progressRef.current.index||0,0,events.length-1)
  const f=current.current=still?target:damp(current.current,target,4.5,dt)
  vel.current=still?0:damp(vel.current,clamp((f-prev.current)/Math.max(dt,.001),-3.5,3.5),5,dt);prev.current=f
  drive.current.index=locked?THREE.MathUtils.lerp(f,chosen,amount):f;drive.current.velocity=vel.current*(1-amount)
  const k=Math.round(f);if(k!==active.current){active.current=k;onActive(k)}
  const entry=entranceRef?.current??1,travel=1-entry
  const speed=vel.current*(1-amount),t=still?0:clock.elapsedTime,energy=Math.min(1,Math.abs(speed)/3)
  const idle=still?0:Math.sin(t*.43)*.075
  yaw.current=still?0:damp(yaw.current,-speed*.11,4.5,dt)
  pitchLag.current=still?0:damp(pitchLag.current,speed*.23,5,dt)
  bank.current=still?0:damp(bank.current,-.075+speed*.065+pointer.x*.025,4,dt)
  group.current.rotation.set(0,-f*STEP+idle*(1-amount)+travel*.8+yaw.current-(locked?(chosen-f)*STEP*Math.sin(amount*Math.PI/2)*.5:0),0)
  const cy=-f*PITCH,aspect=size.width/Math.max(1,size.height)
  const base=aspect<.9?R+4.65/(2*Math.tan(Math.PI/180*camera.fov/2)*aspect):11.8
  const orbit=still?0:Math.sin(t*.31)*.17+pointer.x*.42
  camera.position.x=damp(camera.position.x,(orbit+speed*.32)*(1-amount)+Math.sin(amount*Math.PI)*.65,4,dt)
  camera.position.y=damp(camera.position.y,cy+(still?0:pointer.y*.22)*(1-amount)+pitchLag.current-(locked?(chosen-f)*PITCH*amount*.35:0),6,dt)
  camera.position.z=damp(camera.position.z,base+travel*6.4-energy*.65+(still?0:Math.sin(t*.47)*.13)*(1-amount)-amount*1.35,4.5,dt)
  camera.lookAt(still?0:pointer.x*.1*(1-amount),cy+pitchLag.current*.25-(locked?(chosen-f)*PITCH*amount*.35:0),0)
  camera.rotateZ(bank.current*(1-amount));camera.updateMatrixWorld()
  
  refs.current.forEach((mesh,i)=>{
   if(!mesh)return;const m=materials[i],u=m.uniforms,h=hover.current===i?1:0
   const focus=locked&&chosen===i?amount:converge,dismiss=locked&&chosen!==i?amount:0
   offsets.current[i]=still?0:damp(offsets.current[i]||0,(h*.48+Math.sin(t*.65+i*1.6)*.055)*(1-amount),5,dt)
   mesh.visible=true;mesh.position.set(0,0,offsets.current[i]);mesh.quaternion.identity();mesh.scale.setScalar(1)
   if(dismiss>0){mesh.position.x=(i%2?1:-1)*dismiss*1.15;mesh.position.y=Math.sign(i-chosen)*dismiss*1.7;mesh.position.z-=dismiss*.9;mesh.scale.setScalar(1-dismiss*.16)}
   if(focus>0){
    const mobile=size.width<=700,depth=locked?3.1:4.2
    const worldH=2*depth*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),worldW=worldH*aspect
    const cols=mobile?2:3,rows=mobile?3:2;const px=locked?(mobile?.5:.265):.5+(i%cols-(cols-1)/2)*(.86/cols),py=locked?(mobile?.285:.48):.5+(Math.floor(i/cols)-(rows-1)/2)*(.65/rows)
    const width=locked?(mobile?size.width*.88:Math.min(size.width*.43,size.height*.70*1.59)):Math.min(size.width*.84/cols,size.height*.61/rows*1.59)
    const scale=width/size.width*worldW/3.577
    tmp.p.set((px-.5)*worldW,(.5-py)*worldH,-depth)
    camera.localToWorld(tmp.p);mesh.parent.updateWorldMatrix(true,false);mesh.parent.worldToLocal(tmp.p)
    camera.getWorldQuaternion(tmp.q);mesh.parent.getWorldQuaternion(tmp.parentQ);tmp.q.premultiply(tmp.parentQ.invert())
    tmp.offset.set(0,0,R*scale).applyQuaternion(tmp.q);tmp.p.sub(tmp.offset)
    mesh.position.lerp(tmp.p,focus);mesh.quaternion.slerp(tmp.q,focus);mesh.scale.setScalar(THREE.MathUtils.lerp(1,scale,focus))
   }
   m.transparent=dismiss>0;m.depthWrite=dismiss===0;
   u.uFlatten.value=focus;u.uDismiss.value=dismiss;mesh.renderOrder=focus>.8?2:0
   u.uActive.value=damp(u.uActive.value,Math.max(0,1-Math.abs(i-f)),6,dt)
   u.uHover.value=damp(u.uHover.value,h*(1-amount)*(1-outro),7,dt);u.uVelocity.value=speed;u.uTime.value=t;u.uCameraPosition.value.copy(camera.position)

  })
 })
 return <group ref={group}>
  <FloatingDust drive={drive} still={still}/>
  {events.map((e,i)=><group key={i} rotation={[0,i*STEP,0]} position={[0,-i*PITCH,0]}><mesh frustumCulled={false} ref={el=>refs.current[i]=el} geometry={geometry} material={materials[i]} onPointerOver={e=>{e.stopPropagation();if(selectedRef.current!==null)return;hover.current=i;gl.domElement.style.cursor='pointer'}} onPointerOut={()=>{hover.current=-1;gl.domElement.style.cursor='grab'}} onClick={e=>{e.stopPropagation();if(selectedRef.current===null)onSelect(i)}}/></group>)}
 </group>
}
// Reduced motion renders on demand. The camera and uniforms still ease toward their targets,
// so after any change (seek, selection, pointer, resize) keep drawing for a short settle window.
function StillInvalidator({progressRef,selection}){
 const {invalidate,gl,size}=useThree()
 useEffect(()=>{
  let frame,settle=60,last=''
  const kick=()=>{settle=Math.max(settle,30)}
  const el=gl.domElement;el.addEventListener('pointermove',kick);el.addEventListener('pointerdown',kick)
  function tick(){
   const sel=selection.current,sig=(progressRef.current.index||0)+'|'+sel.index+'|'+sel.amount
   if(sig!==last){last=sig;settle=60}
   if(settle>0){settle--;invalidate()}
   frame=requestAnimationFrame(tick)
  }
  tick();return()=>{cancelAnimationFrame(frame);el.removeEventListener('pointermove',kick);el.removeEventListener('pointerdown',kick)}
 },[invalidate,gl,size,progressRef,selection])
 return null
}
export default function HelixScene(props){
 const drive=useRef({index:0,velocity:0})
 const live=props.rendering&&!props.still
 return <Canvas frameloop={live?"always":"demand"} className="genome-webgl" dpr={[1,1.5]} camera={{position:[0,0,12],fov:42,near:.1,far:80}} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} fallback={<div className="genome-fallback">{props.selected!==null?<img src={props.events[props.selected].image} alt={props.events[props.selected].title}/>: "3D rendering unavailable. Browse with arrow keys."}</div>}>
  {props.still&&props.rendering&&<StillInvalidator progressRef={props.progressRef} selection={props.selection}/>}
  <Atmosphere drive={drive} still={props.still}/><Suspense fallback={null}><Gallery {...props} drive={drive}/>{props.selected===null&&<EventTitle entranceRef={props.entranceRef} still={props.still}/>}</Suspense>
 </Canvas>
}
