export const common = {count:26000,size:2.15,density:.64,width:1,height:1,depth:1, turbulence:.3,noise:.75,burst:1.1,attraction:1,duration:1.05,bloom:.18,camera:7.5,mouse:true,origin:'pointer',color:'#e9d9be',shadow:'#558899'}
export const variants = [
 {slug:'organic',name:'Organic Cloud',title:'Cloud',italic:'atlas.',note:'A breathing volume of mist and mineral light.',params:{}},
 {slug:'dense',name:'High-Density GPU',title:'Fine',italic:'matter.',note:'A cloud resolved into fine grains of silver.',params:{count:68000,size:1.22,density:.85,color:'#d9e9ff',shadow:'#597db3',bloom:.09}},
 {slug:'burst',name:'Explosive Reconstruction',title:'Shock',italic:'front.',note:'A pressure wave travels from the point of contact.',params:{count:32000,size:2.2,burst:2.25,duration:.87,color:'#f4c7a4',shadow:'#a36655',turbulence:.45}},
 {slug:'minimal',name:'Minimal Premium',title:'Quiet',italic:'form.',note:'A restrained silhouette in chalk and slate.',params:{count:15500,size:1.7,density:.31,turbulence:.08,noise:.4,bloom:0,burst:.55,color:'#efeee6',shadow:'#869193'}},
 {slug:'experimental',name:'Experimental',title:'Tidal',italic:'lines.',note:'A cloud threaded with circulating ribbons of light.',params:{count:38000,size:1.7,noise:1.1,turbulence:.55,color:'#edd0ad',shadow:'#789da8',bloom:.22}}
]
export function defaults(i){const s={...common,...variants[i].params};if(matchMedia('(max-width: 700px)').matches)s.count=Math.min(12000,s.count);return s}
export const ranges=[
 ['count','Particle count',2000,100000,1000],['size','Particle size',.6,4,.05],['density','Interior density',0,1,.01],['width','Cloud width',.55,1.45,.01],['height','Cloud height',.55,1.5,.01],['depth','Cloud depth',.3,1.8,.01],['turbulence','Turbulence',0,1.5,.01],['noise','Noise strength',0,2,.02],['burst','Explosion intensity',.1,3,.05],['attraction','Attraction strength',.4,2.4,.05],['duration','Morph duration (s)',.45,2.4,.05],['bloom','Bloom intensity',0,1,.02],['camera','Camera distance',6,11,.1]
]
