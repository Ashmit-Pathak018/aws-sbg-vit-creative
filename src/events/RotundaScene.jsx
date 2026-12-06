import React,{useMemo,useRef,useEffect,useLayoutEffect,Suspense} from 'react'
import {Canvas,useFrame,useLoader,useThree} from '@react-three/fiber'
import * as THREE from 'three'
import EventTitle from './EventTitle'

// Events as a rotunda: a well lined with event posters. Scrolling falls down the shaft while it
// rolls, lands behind a lone figure who stands in amber light watching the wall, and then turns the
// wall one poster at a time. Selecting a poster pulls that tile off the wall, flattens it and
// brings it to the detail slot; the About handoff gathers one poster per event into the same grid
// the previous gallery used. Same props as HelixScene, so EventWorld drives either.
// The idea follows the preview of Scrolltide's "The Rotunda" template; this is an independent
// implementation with no code or assets from it. The curve-to-flat tile follows the approach of the
// previous gallery (see public/notices/event-gallery-sources.txt).
const RW=7.2,COLS=12,ROWS=12,COLANG=Math.PI*2/COLS            // wall radius, tiles around and up
const TW=3.45,TH=TW/1.6,ARC=TW/RW,PITCHY=2.4,Y0=1.45,HERO_ROW=1 // tile size, row pitch, eye-level row
const YTOP=27,FIGURE_Z=-2.2
// Scroll index runs 0..MAX (see HeroExperience). 0..LAND is the fall, LAND..MAX turns the wall.
const LAND=2.2,MAX=5
const clamp=THREE.MathUtils.clamp,damp=THREE.MathUtils.damp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep
export const eventToScroll=(n,count)=>LAND+n*(MAX-LAND)/Math.max(1,count-1)
export const scrollToEvent=(index,count)=>clamp((index-LAND)/(MAX-LAND),0,1)*(count-1)
const posterAt=(col,row,count)=>(((col+2*(row-HERO_ROW))%count)+count)%count
const moods=['#b497ff','#ffab50','#8bcbff','#ef8eaa','#9de5c6','#d1a6ff']

// One wall tile, centred on its own origin: an arc of the cylinder whose middle touches z=0 and
// whose edges curve toward +z (the axis). Flattened, it is a TW x TH plane facing +z.
function tileGeometry(segments,rows){
 const positions=[],uvs=[],indices=[]
 for(let row=0;row<=rows;row++)for(let col=0;col<=segments;col++){
  const u=col/segments,v=row/rows,a=(u-.5)*ARC
  positions.push(Math.sin(a)*RW,(v-.5)*TH,RW-Math.cos(a)*RW);uvs.push(u,v)
 }
 for(let row=0;row<rows;row++)for(let col=0;col<segments;col++){
  const a=row*(segments+1)+col,b=a+segments+1;indices.push(a,a+1,b,b,a+1,b+1)
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);return g
}
const shared=`
 uniform sampler2D uAtlas;uniform vec2 uGrid;uniform vec3 uFog,uCam;uniform float uTime;
 vec3 poster(vec2 uv,float index,float smear){
  float col=mod(index,uGrid.x),row=floor(index/uGrid.x+.001);vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
   vec2 q=vec2(uv.x,clamp(uv.y+(float(i)/7.-.5)*smear,0.,1.));
   sum+=texture2D(uAtlas,vec2((col+mix(.004,.996,q.x))/uGrid.x,((uGrid.y-1.-row)+mix(.006,.994,q.y))/uGrid.y)).rgb;
  }
  return sum*.125;
 }
 vec3 shade(vec3 tex,vec2 uv,vec3 accent,float lift,float seed,vec3 world,float fogAmount){
  float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float light=pow(.5+.5*sin(uv.x*5.5+uv.y*2.2-uTime*1.5+seed),5.);
  vec3 c=tex*(.88+lift*.24);
  c=mix(c,accent,(1.-smoothstep(.002,.012,edge))*(.2+.5*lift+.4*light));
  return mix(c,uFog,smoothstep(9.,34.,distance(uCam,world))*.5*fogAmount);
 }`
const wallVertex=`
 attribute vec3 aInfo,aAccent;uniform float uHoverId,uHoverAmount,uHide[6];
 varying vec2 vUv;varying float vPoster,vHover,vSeed;varying vec3 vWorld,vAccent;
 void main(){
  vUv=uv;vPoster=aInfo.x;vSeed=aInfo.z;vAccent=aAccent;
  float hide=0.;for(int i=0;i<6;i++)hide=max(hide,1.-step(.5,abs(aInfo.y-uHide[i])));
  vHover=uHoverAmount*(1.-step(.5,abs(aInfo.y-uHoverId)));
  vec3 p=position;p.z+=vHover*.24;p*=1.-hide;
  vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);vWorld=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const wallFragment=shared+`
 uniform vec3 uBackground;uniform float uVelocity,uDim,uFade;
 varying vec2 vUv;varying float vPoster,vHover,vSeed;varying vec3 vWorld,vAccent;
 void main(){
  vec3 c=shade(poster(vUv,floor(vPoster+.5),uVelocity*uVelocity*.2),vUv,vAccent,vHover,vSeed,vWorld,1.)*(1.+uVelocity*.22);
  c=mix(c,uFog*.22,uDim*.95);c=mix(c,uBackground,uFade);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
const actorVertex=`
 uniform float uFlatten;varying vec2 vUv;varying vec3 vWorld;
 void main(){
  vUv=uv;vec3 p=mix(position,vec3((uv.x-.5)*${TW.toFixed(4)},(uv.y-.5)*${TH.toFixed(4)},0.),uFlatten);
  vec4 world=modelMatrix*vec4(p,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;
 }`
const actorFragment=shared+`
 uniform vec3 uAccent;uniform float uPoster,uSeed,uFlatten;varying vec2 vUv;varying vec3 vWorld;
 void main(){
  vec3 c=shade(poster(vUv,uPoster,0.),vUv,uAccent,uFlatten*.5,uSeed,vWorld,1.-uFlatten);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
const plainVertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const glowFragment=`
 uniform vec3 uColor;uniform float uAmount;varying vec2 vUv;
 void main(){
  float gap=length(max(abs((vUv-.5)*vec2(1.7,2.))-.5,0.));
  gl_FragColor=vec4(uColor,exp(-gap*8.)*step(.0001,gap)*uAmount*.8);
  #include <colorspace_fragment>
 }`
const floorFragment=`
 uniform float uDim,uFade,uTime;uniform vec2 uFigure;uniform vec3 uBackground;varying vec2 vUv;
 void main(){
  float r=length(vUv-.5)*2.;
  vec3 c=mix(vec3(1.,.78,.47),vec3(.36,.19,.06),smoothstep(0.,.8,r))*(1.-.6*smoothstep(.55,1.,r));
  c*=.94+.06*sin(uTime*.8);
  c*=1.-.8*exp(-pow(length((vUv-uFigure)*vec2(${(2*RW).toFixed(2)},${(2*RW*.75).toFixed(2)})),2.)*2.6);
  c=mix(c,c*.16,uDim);c=mix(c,uBackground,uFade);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`

// The lone watcher: a simple long-coated figure, seen from behind and lit from the wall.
function Figure({material}){
 return <>
  <mesh material={material} position={[-.11,.3,0]}><boxGeometry args={[.15,.6,.19]}/></mesh>
  <mesh material={material} position={[.11,.3,0]}><boxGeometry args={[.15,.6,.19]}/></mesh>
  <mesh material={material} position={[0,1.13,0]}><cylinderGeometry args={[.235,.35,1.12,20]}/></mesh>
  <mesh material={material} position={[0,1.66,0]} scale={[1,.42,.62]}><sphereGeometry args={[.31,20,12]}/></mesh>
  <mesh material={material} position={[-.33,1.22,0]} rotation={[0,0,-.1]}><cylinderGeometry args={[.07,.065,.82,10]}/></mesh>
  <mesh material={material} position={[.33,1.22,0]} rotation={[0,0,.1]}><cylinderGeometry args={[.07,.065,.82,10]}/></mesh>
  <mesh material={material} position={[0,1.8,0]}><cylinderGeometry args={[.055,.07,.1,10]}/></mesh>
  <mesh material={material} position={[0,1.94,0]} scale={[1,1.12,1]}><sphereGeometry args={[.125,18,14]}/></mesh>
 </>
}

function Rotunda({events,progressRef,still,selectedRef,onActive,onSelect,entranceRef,selection}){
 const textures=useLoader(THREE.TextureLoader,events.map(e=>e.image)),{camera,gl,size,pointer}=useThree()
 const count=events.length,grid=useMemo(()=>[3,Math.ceil(count/3)],[count])
 // All posters in one texture, so the whole wall is a single instanced draw.
 const atlas=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=640*grid[0];canvas.height=400*grid[1]
  const context=canvas.getContext('2d');textures.forEach((t,i)=>context.drawImage(t.image,(i%grid[0])*640,Math.floor(i/grid[0])*400,640,400))
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());texture.needsUpdate=true;return texture
 },[textures,gl,grid])
 const base=useMemo(()=>({uAtlas:{value:atlas},uGrid:{value:new THREE.Vector2(grid[0],grid[1])},uFog:{value:new THREE.Color('#120e18')},uCam:{value:new THREE.Vector3()},uTime:{value:0}}),[atlas,grid])
 const background=useMemo(()=>new THREE.Color('#07080a'),[])
 const wall=useMemo(()=>{
  const geometry=tileGeometry(8,1),total=COLS*ROWS,info=new Float32Array(total*3),tint=new Float32Array(total*3),color=new THREE.Color()
  for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
   const i=row*COLS+col,poster=posterAt(col,row,count);info.set([poster,i,(i*2.399)%6.283],i*3)
   color.set(moods[poster%moods.length]);tint.set([color.r,color.g,color.b],i*3)
  }
  geometry.setAttribute('aInfo',new THREE.InstancedBufferAttribute(info,3));geometry.setAttribute('aAccent',new THREE.InstancedBufferAttribute(tint,3))
  const material=new THREE.ShaderMaterial({vertexShader:wallVertex,fragmentShader:wallFragment,side:THREE.DoubleSide,uniforms:{...base,uBackground:{value:background},uVelocity:{value:0},uDim:{value:0},uFade:{value:0},uHoverId:{value:-1},uHoverAmount:{value:0},uHide:{value:[-1,-1,-1,-1,-1,-1]}}})
  return {geometry,material,total}
 },[base,background,count])
 // One "actor" per event: a real mesh that takes over from a wall tile when it leaves the wall.
 const actors=useMemo(()=>{
  const geometry=tileGeometry(28,1),halo=new THREE.PlaneGeometry(TW*1.7,TH*2)
  const list=events.slice(0,6).map((_,i)=>({
   material:new THREE.ShaderMaterial({vertexShader:actorVertex,fragmentShader:actorFragment,side:THREE.DoubleSide,uniforms:{...base,uAccent:{value:new THREE.Color(moods[i%moods.length])},uPoster:{value:i},uSeed:{value:i*1.7},uFlatten:{value:0}}}),
   glow:new THREE.ShaderMaterial({vertexShader:plainVertex,fragmentShader:glowFragment,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uColor:{value:new THREE.Color(moods[i%moods.length])},uAmount:{value:0}}})
  }))
  return {geometry,halo,list}
 },[base,events])
 const floor=useMemo(()=>new THREE.ShaderMaterial({vertexShader:plainVertex,fragmentShader:floorFragment,uniforms:{uDim:{value:0},uFade:{value:0},uTime:{value:0},uFigure:{value:new THREE.Vector2(.5,.5-FIGURE_Z/(2*RW))},uBackground:{value:background}}}),[background])
 const figureMaterial=useMemo(()=>new THREE.MeshStandardMaterial({color:'#17130f',roughness:.92,metalness:0,transparent:true}),[])
 const shaft=useMemo(()=>new THREE.MeshBasicMaterial({color:'#040506',side:THREE.BackSide}),[])
 useEffect(()=>()=>{atlas.dispose()},[atlas])
 useEffect(()=>()=>{wall.geometry.dispose();wall.material.dispose()},[wall])
 useEffect(()=>()=>{actors.geometry.dispose();actors.halo.dispose();actors.list.forEach(a=>{a.material.dispose();a.glow.dispose()})},[actors])
 useEffect(()=>()=>{floor.dispose();figureMaterial.dispose();shaft.dispose()},[floor,figureMaterial,shaft])

 const group=useRef(),instances=useRef(),actorRefs=useRef([]),glowRefs=useRef([]),figure=useRef()
 const current=useRef(0),prev=useRef(0),vel=useRef(0),active=useRef(-1),hover=useRef(-1),hoverAmount=useRef(0),picked=useRef(null),sway=useRef({x:0,y:0})
 const tmp=useMemo(()=>({look:new THREE.Vector3(),home:new THREE.Vector3(),homeQ:new THREE.Quaternion(),slot:new THREE.Vector3(),slotQ:new THREE.Quaternion(),groupQ:new THREE.Quaternion(),up:new THREE.Vector3(0,1,0),matrix:new THREE.Matrix4(),one:new THREE.Vector3(1,1,1)}),[])
 const place=(id,position,quaternion)=>{const angle=(id%COLS)*COLANG;position.set(Math.sin(angle)*RW,Y0+Math.floor(id/COLS)*PITCHY,-Math.cos(angle)*RW);quaternion.setFromAxisAngle(tmp.up,-angle)}
 useLayoutEffect(()=>{
  const mesh=instances.current;if(!mesh)return
  for(let i=0;i<wall.total;i++){place(i,tmp.home,tmp.homeQ);mesh.setMatrixAt(i,tmp.matrix.compose(tmp.home,tmp.homeQ,tmp.one))}
  mesh.instanceMatrix.needsUpdate=true
 },[wall])

 useFrame(({clock},delta)=>{
  const g=group.current;if(!g)return
  const dt=Math.min(delta,.05),sel=selection?.current,amount=sel?.amount||0,chosen=sel?.index??null,locked=chosen!==null
  if(!locked)picked.current=null
  const outro=locked?0:clamp(progressRef.current.outro||0,0,1),converge=outro*outro*(3-2*outro)
  const target=clamp(locked?sel.scrollIndex:progressRef.current.index||0,0,MAX)
  const f=current.current=still?target:damp(current.current,target,4.5,dt)
  vel.current=still?0:damp(vel.current,clamp((f-prev.current)/Math.max(dt,.001),-3.5,3.5),5,dt);prev.current=f
  const t=still?0:clock.elapsedTime,speed=vel.current*(1-amount),entry=still?1:entranceRef?.current??1
  // d: how far down the shaft; k: how far the view has tilted from straight down to the wall.
  const d=still?1:clamp(f/LAND,0,1),fall=d*d*(3-2*d),k=still?1:smooth(d,.5,1)
  const event=still?clamp(f,0,count-1):scrollToEvent(f,count),nearest=Math.round(event)
  if(nearest!==active.current){active.current=nearest;onActive(nearest)}
  g.rotation.y=event*COLANG+(1-fall)*2.4+(1-entry)*.6;g.updateMatrixWorld()

  const aspect=size.width/Math.max(1,size.height),portrait=aspect<.9,mobile=size.width<=700
  const fov=lerp(portrait?104:96,portrait?54:42,k)
  if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
  const free=still?0:k*(1-amount)
  sway.current.x=damp(sway.current.x,pointer.x*.38*free,4,dt);sway.current.y=damp(sway.current.y,pointer.y*.16*free,4,dt)
  camera.position.set(sway.current.x,lerp(YTOP+(1-entry)*3,2.6,fall)+sway.current.y,lerp(.5,6.3,k))
  camera.lookAt(tmp.look.set(sway.current.x*.3,lerp(0,3,k),lerp(-.6,-RW,k)))
  camera.rotateZ(speed*.02*(1-k));camera.updateMatrixWorld()

  hoverAmount.current=damp(hoverAmount.current,hover.current>=0&&!locked?1:0,8,dt)
  const u=wall.material.uniforms
  u.uTime.value=t;u.uCam.value.copy(camera.position);u.uVelocity.value=clamp(Math.abs(speed)/3,0,1)*(1-k)   // vertical blur belongs to the fall only
  u.uDim.value=amount;u.uFade.value=converge;u.uHoverId.value=hover.current;u.uHoverAmount.value=hoverAmount.current
  floor.uniforms.uDim.value=amount;floor.uniforms.uFade.value=converge;floor.uniforms.uTime.value=t
  figureMaterial.opacity=1-converge
  if(figure.current){figure.current.visible=converge<.98;figure.current.rotation.y=damp(figure.current.rotation.y,mobile?0:amount*.34,5,dt)}

  // Slots are defined on screen, so they hold at any camera pose and field of view.
  const depth=locked?3.1:4.2,worldH=2*depth*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),worldW=worldH*aspect
  const cols=mobile?2:3,rows=mobile?3:2
  camera.getWorldQuaternion(tmp.slotQ);g.getWorldQuaternion(tmp.groupQ);tmp.slotQ.premultiply(tmp.groupQ.invert())
  actors.list.forEach((actor,i)=>{
   const mesh=actorRefs.current[i];if(!mesh)return
   const focus=locked?(i===chosen?amount:0):converge,out=focus>.0005
   mesh.visible=out;u.uHide.value[i]=-1
   const glow=glowRefs.current[i];if(glow){glow.visible=locked&&out;actor.glow.uniforms.uAmount.value=locked?amount:0}
   if(!out)return
   const id=locked&&picked.current!==null?picked.current:HERO_ROW*COLS+i
   u.uHide.value[i]=id;place(id,tmp.home,tmp.homeQ)
   const px=locked?(mobile?.5:.265):.5+(i%cols-(cols-1)/2)*(.86/cols),py=locked?(mobile?.285:.48):.5+(Math.floor(i/cols)-(rows-1)/2)*(.65/rows)
   const width=locked?(mobile?size.width*.88:Math.min(size.width*.43,size.height*.70*1.59)):Math.min(size.width*.84/cols,size.height*.61/rows*1.59)
   tmp.slot.set((px-.5)*worldW,(.5-py)*worldH,-depth);camera.localToWorld(tmp.slot);g.worldToLocal(tmp.slot)
   mesh.position.lerpVectors(tmp.home,tmp.slot,focus);mesh.quaternion.slerpQuaternions(tmp.homeQ,tmp.slotQ,focus)
   mesh.scale.setScalar(lerp(1,width/size.width*worldW/TW,focus))
   const a=actor.material.uniforms;a.uFlatten.value=focus;a.uTime.value=t;a.uCam.value.copy(camera.position)
  })
 })
 const over=e=>{e.stopPropagation();if(selectedRef.current!==null)return;hover.current=e.instanceId;gl.domElement.style.cursor='pointer'}
 return <>
  <ambientLight intensity={.22}/>
  <pointLight position={[0,3.4,-5.6]} color="#ffb060" intensity={70} distance={16} decay={2}/>
  <pointLight position={[0,.35,FIGURE_Z-.9]} color="#ffc27a" intensity={5} distance={5} decay={2}/>
  <mesh rotation={[-Math.PI/2,0,0]} material={floor}><circleGeometry args={[RW+.1,64]}/></mesh>
  <mesh position={[0,(YTOP+6)/2-1,0]} material={shaft}><cylinderGeometry args={[RW+.2,RW+.2,YTOP+8,48,1,true]}/></mesh>
  <group ref={figure} position={[0,0,FIGURE_Z]}><Figure material={figureMaterial}/></group>
  <group ref={group}>
   <instancedMesh ref={instances} args={[wall.geometry,wall.material,wall.total]} frustumCulled={false} onPointerMove={over} onPointerOut={()=>{hover.current=-1;gl.domElement.style.cursor='grab'}} onClick={e=>{e.stopPropagation();if(selectedRef.current!==null)return;picked.current=e.instanceId;onSelect(posterAt(e.instanceId%COLS,Math.floor(e.instanceId/COLS),count))}}/>
   {actors.list.map((actor,i)=><mesh key={i} ref={el=>{actorRefs.current[i]=el}} geometry={actors.geometry} material={actor.material} visible={false} frustumCulled={false} renderOrder={2}>
    <mesh ref={el=>{glowRefs.current[i]=el}} geometry={actors.halo} material={actor.glow} position={[0,0,-.06]} visible={false} renderOrder={1}/>
   </mesh>)}
  </group>
 </>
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
export default function RotundaScene(props){
 const live=props.rendering&&!props.still
 return <Canvas frameloop={live?'always':'demand'} className="genome-webgl" dpr={[1,1.5]} camera={{position:[0,YTOP,.5],fov:96,near:.1,far:90}} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} fallback={<div className="genome-fallback">{props.selected!==null?<img src={props.events[props.selected].image} alt={props.events[props.selected].title}/>:'3D rendering unavailable. Browse with arrow keys.'}</div>}>
  <color attach="background" args={['#07080a']}/>
  {props.still&&props.rendering&&<StillInvalidator progressRef={props.progressRef} selection={props.selection}/>}
  <Suspense fallback={null}><Rotunda {...props}/>{props.selected===null&&<EventTitle entranceRef={props.entranceRef} still={props.still}/>}</Suspense>
 </Canvas>
}
