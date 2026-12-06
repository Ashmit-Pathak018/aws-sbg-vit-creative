import {useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import {Canvas,useThree} from '@react-three/fiber'
import {CanvasTexture,SRGBColorSpace} from 'three'
import gsap from 'gsap'
import {prints} from '../art'
const vertex='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
const fragment=`varying vec2 st;uniform sampler2D firstPrint,secondPrint;uniform float progress;
void main(){
 float ridge=st.x+.07*sin(st.y*11.)+.025*cos(st.y*28.);
 float wipe=smoothstep(ridge-.08,ridge+.08,progress*1.4-.2);
 float distortion=sin(3.14159*wipe)*.075;
 vec4 a=texture2D(firstPrint,clamp(st+vec2(distortion,0.),0.,1.));
 vec4 b=texture2D(secondPrint,clamp(st-vec2(distortion,0.),0.,1.));
 gl_FragColor=mix(a,b,wipe);
 #include <colorspace_fragment>
}`
function Plate({index}){
 const textures=useMemo(()=>prints.map(p=>{const t=new CanvasTexture(p.canvas);t.colorSpace=SRGBColorSpace;return t}),[])
 const previous=useRef(index),invalidate=useThree(s=>s.invalidate)
 const u=useMemo(()=>({firstPrint:{value:textures[0]},secondPrint:{value:textures[0]},progress:{value:1}}),[textures])
 useLayoutEffect(()=>{u.firstPrint.value=textures[previous.current];u.secondPrint.value=textures[index];previous.current=index;const tween=gsap.fromTo(u.progress,{value:0},{value:1,duration:.62,ease:'power2.inOut',onUpdate:invalidate});return()=>tween.kill()},[index,textures,u,invalidate])
 useEffect(()=>()=>textures.forEach(t=>t.dispose()),[textures])
 return <mesh frustumCulled={false}><planeGeometry args={[2,2]}/><shaderMaterial uniforms={u} vertexShader={vertex} fragmentShader={fragment}/></mesh>
}
export function PrintTransition({index,still}){
 const img=<img src={prints[index].image} alt={prints[index].alt}/>
 return still?img:<div className="shaderprint" role="img" aria-label={prints[index].alt}><Canvas flat frameloop="demand" dpr={[1,1.5]} fallback={img}><Plate index={index}/></Canvas></div>
}
