export const events=[
 ['101','The Architecture Sandbox','#fa7848'],['102','Cloud Genesis','#bfcbae'],['103','The AI Cloud Stack','#a6b8db'],['104','Data Nexus','#f4be69'],['110','The Green Cloud','#b8d6a4'],['112','Agents AI','#dab6d4']
]
// Local study prints. These illustrations are not chapter event posters.
export const prints=events.map(([number,title,color],i)=>{
 const canvas=document.createElement('canvas');canvas.width=600;canvas.height=680
 const c=canvas.getContext('2d');c.fillStyle=color;c.fillRect(0,0,600,680)
 c.fillStyle='#182022';c.font='20px monospace';c.fillText('VIT VELLORE  /  CLOUD SERIES',30,49)
 c.save();c.translate(300,323);c.rotate(-.32+i*.11);c.strokeStyle='#202829';c.lineWidth=2.3
 for(let j=0;j<52;j++){c.beginPath();const t=j/51;c.ellipse(64*Math.sin(t*4+i),170*(t-.5),85+78*Math.sin(t*3.14),40+30*Math.cos(t*4),i*.11+t*.58,0,Math.PI*2);c.stroke()}
 c.restore();c.fillStyle='#172022';c.font='bold 77px Arial';c.fillText('AWS '+number,26,583);c.font='26px Arial';c.fillText(title,31,638)
 return {canvas,image:canvas.toDataURL(),text:title,alt:'Illustrated study for AWS '+number,description:'AWS '+number+' — '+title}
})
