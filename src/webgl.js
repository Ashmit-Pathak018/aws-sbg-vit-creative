// Canvas initialization can reject asynchronously before a React error boundary mounts.
let supported
export function hasWebGL(){
 if(supported!==undefined)return supported
 try{
   const gl=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'})
   supported=Boolean(gl)
   gl?.getExtension('WEBGL_lose_context')?.loseContext()
 }catch{supported=false}
 return supported
}
