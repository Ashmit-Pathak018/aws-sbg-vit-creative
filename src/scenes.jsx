import {useEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {Float,MeshDistortMaterial} from '@react-three/drei'
import * as THREE from 'three'
import {Gallery} from './vendor/DepthGallery'
import {prints} from './art'
import v from './vendor/depth/vertex.glsl?raw'
import f from './vendor/depth/fragment.glsl?raw'
function usePrints(){const maps=useMemo(()=>prints.map(p=>{const t=new THREE.CanvasTexture(p.canvas);t.colorSpace=THREE.SRGBColorSpace;return t}),[]);useEffect(()=>()=>maps.forEach(t=>t.dispose()),[maps]);return maps}
export function Helix({phase,still,speed}){
 const group=useRef(),maps=usePrints(),rot=useRef(0)
 useFrame((_,dt)=>{if(!still)rot.current+=dt*.12*speed;group.current.rotation.y=rot.current+phase*.055})
 return <group ref={group} rotation={[.1,0,-.14]}>{Array.from({length:20},(_,i)=>{const level=Math.floor(i/2),a=level*.72+(i%2)*Math.PI;return <mesh key={i} position={[1.62*Math.sin(a),(level-4.5)*.43,1.62*Math.cos(a)]} rotation={[0,a,0]}><planeGeometry args={[.84,.91]}/><meshBasicMaterial map={maps[i%6]} side={THREE.DoubleSide}/></mesh>})}</group>
}
export function Depth({phase,still,speed}){
 const maps=usePrints(),ref=useRef(),{camera}=useThree(),gallery=useMemo(()=>new Gallery(),[])
 const mood=useMemo(()=>Object.fromEntries(Object.entries({uBackgroundColor:new THREE.Color('#1c2528'),uBlob1Color:new THREE.Color('#65797b'),uBlob2Color:new THREE.Color('#ad7659'),uNoiseStrength:.023,uBlobRadius:.68,uBlobRadiusSecondary:.53,uBlobStrength:.8,uTime:0,uVelocityIntensity:0}).map(([k,value])=>[k,{value}])),[])
 useEffect(()=>{const group=ref.current;gallery.planeConfig=prints.map((p,i)=>({textureSrc:i,position:{x:i%2?.24:-.24,y:0},fallbackColor:'#ffffff'}));gallery.setPreloadedTextures(new Map(maps.map((m,i)=>[i,m])));gallery.init(group);return()=>{gallery.dispose();for(const p of gallery.planes){p.material.dispose();p.geometry.dispose();group.remove(p)}gallery.planes=[];gallery.isInitialized=false}},[gallery,maps])
 useFrame((_,dt)=>{const target=5-phase*.25;const velocity=target-camera.position.z;camera.position.z=still?target:THREE.MathUtils.damp(camera.position.z,target,8*speed,dt);gallery.parallaxEnabled=!still;gallery.update(camera,{velocity:still?0:velocity,velocityMax:1});if(!still)mood.uTime.value+=dt*1000;mood.uVelocityIntensity.value=Math.min(1,Math.abs(velocity));})
 return <><mesh frustumCulled={false} renderOrder={-9}><planeGeometry args={[2,2]}/><shaderMaterial vertexShader={v} fragmentShader={f} uniforms={mood} depthWrite={false} depthTest={false}/></mesh><group ref={ref}/></>
}
export function Alloy({phase,speed,still}){
 return <><ambientLight intensity={1.25}/><directionalLight position={[3,4,5]} intensity={3}/><pointLight position={[-4,-2,2]} color="#ff7436" intensity={48}/><Float speed={still?0:speed*1.6} rotationIntensity={.6}><mesh rotation={[.35,phase*.05,.45]}><torusKnotGeometry args={[1.16,.35,180,32]}/><MeshDistortMaterial color="#ff925c" distort={.16+phase*.0025} roughness={.24} metalness={.48} speed={still?0:speed}/></mesh></Float></>
}


