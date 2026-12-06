// Board roster, roles, descriptions and LinkedIn profiles as published on awsvit.in
// (source: AWS-Student-Builder-Group-VIT/AWS_official, src/components/TheBuilders.jsx).
const roster={
 'Ankit Subedi':{role:'Chairperson',about:'Leads the club vision and drives the AWS community forward.',linkedin:'https://www.linkedin.com/in/npankitsubedi/'},
 'Aesha Singh':{role:'Vice Chairperson',about:'Orchestrates operations and strategic community growth.',linkedin:'https://www.linkedin.com/in/aesha-singh-b2b497353'},
 'Vidhi Prashant Jain':{role:'Secretary',about:'Manages documentation, communication and club coordination.',linkedin:'https://www.linkedin.com/in/vidhi-jain0606/'},
 'Tanishi Raj':{role:'Co-Secretary',about:'Supports administrative operations and event logistics.',linkedin:'https://www.linkedin.com/in/tanishiraj/'},
 'Pihu Gupta':{role:'Design Head',about:'Creates the visual identity and design language of the club.',linkedin:'https://www.linkedin.com/in/pihu-gupta-676514353/'},
 'Arshi Saxena':{role:'Events Head',about:'Plans and executes large-scale bootcamps and hackathons.',linkedin:'https://www.linkedin.com/in/arshi-saxena-59268130a'},
 'Ayush Naugariya':{role:'Finance Head',about:'Manages budgets, sponsorships and financial planning.',linkedin:'https://www.linkedin.com/in/ayushnaugariya'},
 'Jaanya Bagdi':{role:'Outreach Head',about:'Builds partnerships and expands the club network.',linkedin:'https://www.linkedin.com/in/jaanya-bagdi-929228222'},
 'Vivek Kashyap':{role:'Publicity Head',about:'Drives social media presence and campus outreach.',linkedin:'https://www.linkedin.com/in/vivek-kashyap-402101325'},
 'Abhishek Kumar':{role:'Technical Head',about:'Architects hands-on cloud workshops and technical infrastructure.',linkedin:'https://www.linkedin.com/in/abhishek-kumar-740171345/'},
}

// Cut-out poses from the "AWS Boards 2026" photoshoot, one set per person: p01-1.webp, p01-2.webp, ...
// The first pose of each set is the photo picked for that person; the others are from the same
// run of the shoot (p01: IMG_0913, 0919, 0921 · p03: 0905, 0897, 0907 · p04: 0462, 0455, 0490 ·
// p05: 0589, 0596, 0608 · p06: 0532, 0530, 0536 · p07: 0496, 0493, 0499 · p08: 0612, 0617, 0615 ·
// p09: 0440, 0442, 0517 · p10: 0505, 0446, 0451).
import ankit from './assets/board-ankit.jpg'
const files=import.meta.glob('./assets/board/*.webp',{eager:true,import:'default'})
const poses=key=>Object.keys(files).filter(path=>path.includes('/'+key+'-')).sort().map(path=>files[path])

// Which photo set belongs to which board member (confirmed by the club), in page order:
// chairpersons and secretaries first, then the domain heads with Publicity and Technical leading.
// `framed` is a plain portrait (not from the shoot) shown as a standing panel instead of a cut-out.
const shoot=[
 {key:'p02',name:'Ankit Subedi',framed:ankit},
 {key:'p03',name:'Aesha Singh'},
 {key:'p04',name:'Vidhi Prashant Jain'},
 {key:'p05',name:'Tanishi Raj'},
 {key:'p09',name:'Vivek Kashyap'},
 {key:'p07',name:'Abhishek Kumar'},
 {key:'p08',name:'Pihu Gupta'},
 {key:'p01',name:'Arshi Saxena'},
 {key:'p06',name:'Ayush Naugariya'},
 {key:'p10',name:'Jaanya Bagdi'},
]

const pad=n=>String(n).padStart(2,'0')
const accents=['#ff9900','#b99aff','#8ee0cf','#ff7a59','#f3d27a']
export const board=shoot.map(({key,name,framed},i)=>{
 const member=name&&roster[name]
 return {key,accent:accents[i%accents.length],poses:framed?[framed]:poses(key),framed:!!framed,pending:!member,
  name:member?name:'Board member '+pad(i+1),word:member?name.split(' ')[0]:'Builder',
  role:member?member.role:'Name to be confirmed',about:member?member.about:'',linkedin:member?member.linkedin:null}
}).filter(member=>member.poses.length)
