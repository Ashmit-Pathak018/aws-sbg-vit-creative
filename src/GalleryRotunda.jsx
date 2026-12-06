import React,{useMemo,useRef,useEffect,useLayoutEffect,Suspense} from 'react'
import {Canvas,useFrame,useLoader,useThree} from '@react-three/fiber'
import * as THREE from 'three'

// The photo gallery as a rotunda: a well lined with event photos. Scrolling falls down the shaft
// while it rolls, lands behind a lone figure who stands in amber light watching the wall, and then
// turns the wall through one full revolution. Picking a photo pulls that tile off the wall,
// flattens it and brings it forward, swapping in a sharper copy once it has loaded.
// The idea follows the public preview of Scrolltide's "The Rotunda" template; this is an
// independent implementation with no code or assets from it (see public/notices).
const RW=7.2,COLS=12,ROWS=12,COLANG=Math.PI*2/COLS            // wall radius, tiles around and up
const TW=3.45,TH=TW/1.6,ARC=TW/RW,PITCHY=2.4,Y0=1.45,HERO_ROW=1 // tile size, row pitch, eye-level row
const YTOP=27,FIGURE_Z=-2.2
export const FALL=.42                                          // share of the scroll spent falling
const clamp=THREE.MathUtils.clamp,damp=THREE.MathUtils.damp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep
// Photos run along the rows, starting at the eye-level row, and repeat up the wall.
export const photoAt=(id,count)=>((((id-HERO_ROW*COLS)%count)+count)%count)
export const tileOf=photo=>HERO_ROW*COLS+photo                 // the first tile showing that photo
const accents=['#b497ff','#ffab50','#8bcbff','#ef8eaa','#9de5c6','#d1a6ff']

// One wall tile, centred on its own origin: an arc of the cylinder whose middle touches z=0 and
// whose edges curve toward +z (the axis). Flattened, it is a TW x TH plane facing +z.
function tileGeometry(segments){
 const positions=[],uvs=[],indices=[]
 for(let row=0;row<=1;row++)for(let col=0;col<=segments;col++){
  const u=col/segments,a=(u-.5)*ARC
  positions.push(Math.sin(a)*RW,(row-.5)*TH,RW-Math.cos(a)*RW);uvs.push(u,row)
 }
 for(let col=0;col<segments;col++){const a=col,b=a+segments+1;indices.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);return g
}
const shared=`
 uniform sampler2D uAtlas;uniform vec2 uGrid;uniform vec3 uFog,uCam;uniform float uTime;
 vec3 photo(vec2 uv,float index,float smear){
  float col=mod(index,uGrid.x),row=floor(index/uGrid.x+.001);vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
   vec2 q=vec2(uv.x,clamp(uv.y+(float(i)/7.-.5)*smear,0.,1.));
   sum+=texture2D(uAtlas,vec2((col+mix(.006,.994,q.x))/uGrid.x,((uGrid.y-1.-row)+mix(.008,.992,q.y))/uGrid.y)).rgb;
  }
  return sum*.125;
 }
 vec3 shade(vec3 tex,vec2 uv,vec3 accent,float lift,float seed,vec3 world,float fogAmount){
  float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float light=pow(.5+.5*sin(uv.x*5.5+uv.y*2.2-uTime*1.5+seed),5.);
  vec3 c=tex*(.9+lift*.2);
  c=mix(c,accent,(1.-smoothstep(.002,.012,edge))*(.16+.5*lift+.3*light));
  return mix(c,uFog,smoothstep(9.,34.,distance(uCam,world))*.5*fogAmount);
 }`
const wallVertex=`
 attribute vec3 aInfo,aAccent;uniform float uHoverId,uHoverAmount,uHide;
 varying vec2 vUv;varying float vPhoto,vHover,vSeed;varying vec3 vWorld,vAccent;
 void main(){
  vUv=uv;vPhoto=aInfo.x;vSeed=aInfo.z;vAccent=aAccent;
  vHover=uHoverAmount*(1.-step(.5,abs(aInfo.y-uHoverId)));
  vec3 p=position;p.z+=vHover*.24;p*=step(.5,abs(aInfo.y-uHide));
  vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);vWorld=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const wallFragment=shared+`
 uniform float uVelocity,uDim;
 varying vec2 vUv;varying float vPhoto,vHover,vSeed;varying vec3 vWorld,vAccent;
 void main(){
  vec3 c=shade(photo(vUv,floor(vPhoto+.5),uVelocity*uVelocity*.2),vUv,vAccent,vHover,vSeed,vWorld,1.)*(1.+uVelocity*.22);
  gl_FragColor=vec4(mix(c,uFog*.2,uDim*.95),1.);
  #include <colorspace_fragment>
 }`
const actorVertex=`
 uniform float uFlatten;varying vec2 vUv;varying vec3 vWorld;
 void main(){
  vUv=uv;vec3 p=mix(position,vec3((uv.x-.5)*${TW.toFixed(4)},(uv.y-.5)*${TH.toFixed(4)},0.),uFlatten);
  vec4 world=modelMatrix*vec4(p,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;
 }`
const actorFragment=shared+`
 uniform sampler2D uFull;uniform vec3 uAccent;uniform float uPhoto,uFlatten,uSharp;varying vec2 vUv;varying vec3 vWorld;
 void main(){
  vec3 tex=mix(photo(vUv,uPhoto,0.),texture2D(uFull,vUv).rgb,uSharp);
  gl_FragColor=vec4(shade(tex,vUv,uAccent,uFlatten*.4,0.,vWorld,1.-uFlatten),1.);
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
 uniform float uDim,uTime;uniform vec2 uFigure;varying vec2 vUv;
 void main(){
  float r=length(vUv-.5)*2.;
  vec3 c=mix(vec3(1.,.78,.47),vec3(.36,.19,.06),smoothstep(0.,.8,r))*(1.-.6*smoothstep(.55,1.,r));
  c*=.94+.06*sin(uTime*.8);
  c*=1.-.8*exp(-pow(length((vUv-uFigure)*vec2(${(2*RW).toFixed(2)},${(2*RW*.75).toFixed(2)})),2.)*2.6);
  gl_FragColor=vec4(mix(c,c*.16,uDim),1.);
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

// progressRef.current: scroll progress 0..1. selection.current: {amount 0..1, photo, id} while a
// photo is pulled off the wall (photo null otherwise). onPick(photo, tileId) reports a click.
function Rotunda({atlasUrl,grid,fullUrls,count,progressRef,selection,still,onPick}){
 const atlas=useLoader(THREE.TextureLoader,atlasUrl),{camera,gl,size,pointer,invalidate}=useThree()
 useLayoutEffect(()=>{atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());atlas.needsUpdate=true},[atlas,gl])
 const base=useMemo(()=>({uAtlas:{value:atlas},uGrid:{value:new THREE.Vector2(grid[0],grid[1])},uFog:{value:new THREE.Color('#120e18')},uCam:{value:new THREE.Vector3()},uTime:{value:0}}),[atlas,grid])
 const wall=useMemo(()=>{
  const geometry=tileGeometry(8),total=COLS*ROWS,info=new Float32Array(total*3),tint=new Float32Array(total*3),color=new THREE.Color()
  for(let i=0;i<total;i++){
   const photo=photoAt(i,count);info.set([photo,i,(i*2.399)%6.283],i*3)
   color.set(accents[photo%accents.length]);tint.set([color.r,color.g,color.b],i*3)
  }
  geometry.setAttribute('aInfo',new THREE.InstancedBufferAttribute(info,3));geometry.setAttribute('aAccent',new THREE.InstancedBufferAttribute(tint,3))
  const material=new THREE.ShaderMaterial({vertexShader:wallVertex,fragmentShader:wallFragment,side:THREE.DoubleSide,uniforms:{...base,uVelocity:{value:0},uDim:{value:0},uHoverId:{value:-1},uHoverAmount:{value:0},uHide:{value:-1}}})
  return {geometry,material,total}
 },[base,count])
 // The "actor": a real mesh that takes over from a wall tile when it leaves the wall.
 const actor=useMemo(()=>({
  geometry:tileGeometry(28),halo:new THREE.PlaneGeometry(TW*1.7,TH*2),blank:new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1),
  material:new THREE.ShaderMaterial({vertexShader:actorVertex,fragmentShader:actorFragment,side:THREE.DoubleSide,uniforms:{...base,uFull:{value:null},uAccent:{value:new THREE.Color(accents[0])},uPhoto:{value:0},uFlatten:{value:0},uSharp:{value:0}}}),
  glow:new THREE.ShaderMaterial({vertexShader:plainVertex,fragmentShader:glowFragment,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uColor:{value:new THREE.Color(accents[0])},uAmount:{value:0}}})
 }),[base])
 const floor=useMemo(()=>new THREE.ShaderMaterial({vertexShader:plainVertex,fragmentShader:floorFragment,uniforms:{uDim:{value:0},uTime:{value:0},uFigure:{value:new THREE.Vector2(.5,.5-FIGURE_Z/(2*RW))}}}),[])
 const figureMaterial=useMemo(()=>new THREE.MeshStandardMaterial({color:'#17130f',roughness:.92,metalness:0}),[])
 const shaft=useMemo(()=>new THREE.MeshBasicMaterial({color:'#040506',side:THREE.BackSide}),[])
 // Sharper copies are fetched only for photos that are opened; a few are kept.
 const sharp=useRef(new Map())
 const sharpen=photo=>{
  const cache=sharp.current;if(cache.has(photo))return cache.get(photo)
  const entry={texture:null};cache.set(photo,entry)
  new THREE.TextureLoader().load(fullUrls[photo],texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());entry.texture=texture;invalidate()})
  if(cache.size>8){const [oldest,old]=cache.entries().next().value;if(oldest!==photo){old.texture?.dispose();cache.delete(oldest)}}
  return entry
 }
 useEffect(()=>()=>{wall.geometry.dispose();wall.material.dispose()},[wall])
 useEffect(()=>()=>{actor.geometry.dispose();actor.halo.dispose();actor.blank.dispose();actor.material.dispose();actor.glow.dispose()},[actor])
 useEffect(()=>()=>{floor.dispose();figureMaterial.dispose();shaft.dispose();sharp.current.forEach(e=>e.texture?.dispose());sharp.current.clear()},[floor,figureMaterial,shaft])

 const group=useRef(),instances=useRef(),actorRef=useRef(),glowRef=useRef()
 const current=useRef(0),prev=useRef(0),vel=useRef(0),hover=useRef(-1),hoverAmount=useRef(0),sway=useRef({x:0,y:0}),shown=useRef(-1)
 const tmp=useMemo(()=>({look:new THREE.Vector3(),home:new THREE.Vector3(),homeQ:new THREE.Quaternion(),slot:new THREE.Vector3(),slotQ:new THREE.Quaternion(),groupQ:new THREE.Quaternion(),up:new THREE.Vector3(0,1,0),matrix:new THREE.Matrix4(),one:new THREE.Vector3(1,1,1)}),[])
 const place=(id,position,quaternion)=>{const angle=(id%COLS)*COLANG;position.set(Math.sin(angle)*RW,Y0+Math.floor(id/COLS)*PITCHY,-Math.cos(angle)*RW);quaternion.setFromAxisAngle(tmp.up,-angle)}
 useLayoutEffect(()=>{
  const mesh=instances.current;if(!mesh)return
  for(let i=0;i<wall.total;i++){place(i,tmp.home,tmp.homeQ);mesh.setMatrixAt(i,tmp.matrix.compose(tmp.home,tmp.homeQ,tmp.one))}
  mesh.instanceMatrix.needsUpdate=true
 },[wall])

 useFrame(({clock},delta)=>{
  const g=group.current;if(!g)return
  const dt=Math.min(delta,.05),sel=selection.current,amount=sel.amount||0,open=sel.photo!==null&&sel.photo!==undefined
  const target=clamp(progressRef.current||0,0,1)
  const f=current.current=still?target:damp(current.current,target,4.5,dt)
  vel.current=still?0:damp(vel.current,clamp((f-prev.current)/Math.max(dt,.001),-.9,.9),5,dt);prev.current=f
  const t=still?0:clock.elapsedTime,speed=vel.current*(1-amount)
  // d: how far down the shaft; k: how far the view has tilted from straight down to the wall.
  const d=still?1:clamp(f/FALL,0,1),fall=d*d*(3-2*d),k=still?1:smooth(d,.5,1)
  const turn=still?f:clamp((f-FALL)/(1-FALL),0,1)
  g.rotation.y=turn*Math.PI*2+(1-fall)*2.4;g.updateMatrixWorld()

  const aspect=size.width/Math.max(1,size.height),portrait=aspect<.9,mobile=size.width<=700
  const fov=lerp(portrait?104:96,portrait?54:42,k)
  if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
  const free=still?0:k*(1-amount)
  sway.current.x=damp(sway.current.x,pointer.x*.38*free,4,dt);sway.current.y=damp(sway.current.y,pointer.y*.16*free,4,dt)
  camera.position.set(sway.current.x,lerp(YTOP,2.6,fall)+sway.current.y,lerp(.5,6.3,k))
  camera.lookAt(tmp.look.set(sway.current.x*.3,lerp(0,3,k),lerp(-.6,-RW,k)))
  camera.rotateZ(speed*.07*(1-k));camera.updateMatrixWorld()

  hoverAmount.current=damp(hoverAmount.current,hover.current>=0&&!open?1:0,8,dt)
  const u=wall.material.uniforms
  u.uTime.value=t;u.uCam.value.copy(camera.position);u.uVelocity.value=clamp(Math.abs(speed)/.55,0,1)*(1-k)   // vertical blur belongs to the fall only
  u.uDim.value=amount;u.uHoverId.value=hover.current;u.uHoverAmount.value=hoverAmount.current
  floor.uniforms.uDim.value=amount;floor.uniforms.uTime.value=t

  const mesh=actorRef.current,out=open&&amount>.0005
  mesh.visible=out;glowRef.current.visible=out;u.uHide.value=out?sel.id:-1
  if(!out){shown.current=-1;return}
  const a=actor.material.uniforms
  if(shown.current!==sel.photo){shown.current=sel.photo;a.uPhoto.value=sel.photo;a.uSharp.value=0;a.uAccent.value.set(accents[sel.photo%accents.length]);actor.glow.uniforms.uColor.value.set(accents[sel.photo%accents.length])}
  const full=sharpen(sel.photo).texture
  a.uFull.value=full||actor.blank;a.uSharp.value=full?damp(a.uSharp.value,1,9,dt):0
  // The slot is defined on screen, so it holds at any camera pose and field of view.
  const depth=3.1,worldH=2*depth*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),worldW=worldH*aspect
  const width=mobile?size.width*.9:Math.min(size.width*.6,size.height*.62*1.6)
  place(sel.id,tmp.home,tmp.homeQ)
  tmp.slot.set(0,(.5-(mobile?.4:.45))*worldH,-depth);camera.localToWorld(tmp.slot);g.worldToLocal(tmp.slot)
  camera.getWorldQuaternion(tmp.slotQ);g.getWorldQuaternion(tmp.groupQ);tmp.slotQ.premultiply(tmp.groupQ.invert())
  mesh.position.lerpVectors(tmp.home,tmp.slot,amount);mesh.quaternion.slerpQuaternions(tmp.homeQ,tmp.slotQ,amount)
  mesh.scale.setScalar(lerp(1,width/size.width*worldW/TW,amount))
  a.uFlatten.value=amount;a.uTime.value=t;a.uCam.value.copy(camera.position);actor.glow.uniforms.uAmount.value=amount
 })
 const idle=()=>selection.current.photo===null||selection.current.photo===undefined
 return <>
  <ambientLight intensity={.22}/>
  <pointLight position={[0,3.4,-5.6]} color="#ffb060" intensity={70} distance={16} decay={2}/>
  <pointLight position={[0,.35,FIGURE_Z-.9]} color="#ffc27a" intensity={5} distance={5} decay={2}/>
  <mesh rotation={[-Math.PI/2,0,0]} material={floor}><circleGeometry args={[RW+.1,64]}/></mesh>
  <mesh position={[0,(YTOP+6)/2-1,0]} material={shaft}><cylinderGeometry args={[RW+.2,RW+.2,YTOP+8,48,1,true]}/></mesh>
  <group position={[0,0,FIGURE_Z]}><Figure material={figureMaterial}/></group>
  <group ref={group}>
   <instancedMesh ref={instances} args={[wall.geometry,wall.material,wall.total]} frustumCulled={false} onPointerMove={e=>{e.stopPropagation();if(!idle())return;hover.current=e.instanceId;gl.domElement.style.cursor='pointer'}} onPointerOut={()=>{hover.current=-1;gl.domElement.style.cursor=''}} onClick={e=>{e.stopPropagation();if(idle())onPick(photoAt(e.instanceId,count),e.instanceId)}}/>
   <mesh ref={actorRef} geometry={actor.geometry} material={actor.material} visible={false} frustumCulled={false} renderOrder={2}>
    <mesh ref={glowRef} geometry={actor.halo} material={actor.glow} position={[0,0,-.06]} visible={false} renderOrder={1}/>
   </mesh>
  </group>
 </>
}
// Reduced motion renders on demand: redraw for a short while after anything changes.
function StillInvalidator({progressRef,selection}){
 const {invalidate,gl,size}=useThree()
 useEffect(()=>{
  let frame,settle=60,last=''
  const kick=()=>{settle=Math.max(settle,30)}
  const el=gl.domElement;el.addEventListener('pointermove',kick);el.addEventListener('pointerdown',kick)
  function tick(){
   const sel=selection.current,sig=progressRef.current+'|'+sel.photo+'|'+sel.amount
   if(sig!==last){last=sig;settle=60}
   if(settle>0){settle--;invalidate()}
   frame=requestAnimationFrame(tick)
  }
  tick();return()=>{cancelAnimationFrame(frame);el.removeEventListener('pointermove',kick);el.removeEventListener('pointerdown',kick)}
 },[invalidate,gl,size,progressRef,selection])
 return null
}
export default function GalleryRotunda({fallback,...props}){
 return <Canvas frameloop={props.still?'demand':'always'} className="gallery-webgl" dpr={[1,1.5]} camera={{position:[0,YTOP,.5],fov:96,near:.1,far:90}} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} fallback={fallback}>
  <color attach="background" args={['#07080a']}/>
  {props.still&&<StillInvalidator progressRef={props.progressRef} selection={props.selection}/>}
  <Suspense fallback={null}><Rotunda {...props}/></Suspense>
 </Canvas>
}
