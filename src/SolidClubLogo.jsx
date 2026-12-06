import React,{useEffect,useMemo,useRef} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import * as THREE from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import club from './vendor/club-mark.svg?url'

function Emblem({still,motion,flyEnd=.6}){
 const group=useRef(),pieces=useRef([]),spin=useRef(-.18),hover=useRef(0),journey=useRef(0),{gl,scene,camera,size}=useThree()

 const geometry=useMemo(()=>{
  const outline=[[-2.5,4.5],[-1.5,4.5],[-1.5,3.5],[-.5,3.5],[-.5,4.5],[.5,4.5],[.5,3.5],[1.5,3.5],[1.5,4.5],[2.5,4.5],[2.5,2.5],[-2.5,2.5]]
  const shape=new THREE.Shape();outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath()
  const g=new THREE.ExtrudeGeometry(shape,{depth:.66,bevelEnabled:true,bevelThickness:.065,bevelSize:.055,bevelSegments:4,steps:1,curveSegments:1})
  g.translate(0,0,-.33);g.computeVertexNormals();return g
 },[])

 const materials=useMemo(()=>[
   new THREE.MeshStandardMaterial({color:'#ff8208',metalness:.42,roughness:.26,envMapIntensity:.78}),
   new THREE.MeshStandardMaterial({color:'#963d05',metalness:.48,roughness:.32,envMapIntensity:.82})
 ],[])
 useEffect(()=>()=>{geometry.dispose();materials.forEach(m=>m.dispose())},[geometry,materials])
 useEffect(()=>{
   const pmrem=new THREE.PMREMGenerator(gl),room=new RoomEnvironment()
   const target=pmrem.fromScene(room,.04);scene.environment=target.texture
   return()=>{scene.environment=null;target.dispose();room.dispose();pmrem.dispose()}
 },[gl,scene])
 useEffect(()=>{camera.zoom=Math.min(size.width*.064,size.height*.052);camera.updateProjectionMatrix()},[camera,size])
 useFrame(({clock},dt)=>{
   if(!group.current)return
   const t=clock.elapsedTime
   const d=Math.min(dt,.05),j=journey.current=THREE.MathUtils.damp(journey.current,still?0:motion?.current?.scroll||0,5,d),h=hover.current=THREE.MathUtils.damp(hover.current,still?0:motion?.current?.hover||0,5,d)
   const align=Math.max(h,Math.min(1,j*3.6))
   if(align>.025){const facing=Math.round(spin.current/(Math.PI*2))*Math.PI*2;spin.current=THREE.MathUtils.damp(spin.current,facing,3.4*align,d)}
   spin.current+=still?0:d*.32*(1-align)
   group.current.rotation.set(.10+.085*Math.sin(t*.53)*(1-align),still?-.18:spin.current,-.025+.025*Math.sin(t*.36)*(1-align))
   group.current.scale.setScalar(1+j*.42)
   // Each piece flies outward along its own axis and has fully left the viewport by `flyEnd`
   // of the hero exit, sized from the visible half-width/height so it works at any aspect ratio.
   // Piece 0 points up, 1 left, 2 down, 3 right; its inner edge sits 2.5 units from the centre.
   const endScale=1+flyEnd*.42,halfW=size.width/2/camera.zoom,halfH=size.height/2/camera.zoom
   const k=Math.min(1,j/flyEnd),fly=k*k+Math.max(0,j-flyEnd)*2
   pieces.current.forEach((mesh,i)=>{if(!mesh)return;const a=i*Math.PI/2,reach=((i%2?halfW:halfH)*1.12+.6)/endScale-2.5,spread=h*.32+fly*reach;mesh.position.set(-Math.sin(a)*spread,Math.cos(a)*spread,Math.sin(j*Math.PI)*.42*(i%2?1:-1));mesh.rotation.z=a+(i%2?1:-1)*j*.12})
   group.current.position.y=still?0:Math.sin(t*.73)*.10
 })
 return <group ref={group} rotation={[.1,-.18,-.025]}>{[0,1,2,3].map(i=><mesh key={i} ref={el=>{pieces.current[i]=el}} rotation={[0,0,i*Math.PI/2]} geometry={geometry} material={materials}/>)}</group>
}
export default function SolidClubLogo({still,motion,active=true,flyEnd}){


 const fallback=<img className="solid-logo-fallback" src={club} alt="AWS Student Builder Group emblem"/>
 return <div className="solid-hero" role="img" aria-label="Rotating solid orange AWS Student Builder Group emblem">
   <Canvas orthographic dpr={[1,1.75]} gl={{alpha:true,antialias:true}} camera={{position:[0,0,20],zoom:55,near:.1,far:100}} frameloop={still||!active?'demand':'always'} fallback={fallback}>
    <ambientLight intensity={.30}/>
    <directionalLight color="#fff4db" position={[-6,8,10]} intensity={1.65}/>
    <directionalLight color="#fba14c" position={[7,-3,5]} intensity={.75}/>
    <directionalLight color="#d2e5ff" position={[4,4,-7]} intensity={1.65}/>
    <Emblem still={still} motion={motion} flyEnd={flyEnd}/>
   </Canvas>
 </div>
}
