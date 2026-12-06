attribute vec3 target,scatter,clubTarget,faceTarget; attribute float faceTone;
attribute vec4 detail; attribute float lighting;
uniform float age,travel,still,sizePx,density,turbulence,noisePower,burst,attraction,variant,zoom,story;
uniform vec3 extent,origin,lightInk,darkInk;
uniform vec2 pointer,viewportExtent; uniform float introMode,sequenceMode,clubMorph,portraitMode,portraitScale;
varying vec3 ink;
varying float alpha;
// Curl of a vector potential with sinusoidal components at two spatial scales.
vec3 curl(vec3 p){return vec3(-sin(p.y)-cos(p.z),-sin(p.z)-cos(p.x),-sin(p.x)-cos(p.y));}
mat2 rotate(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void main(){
 float motion=1.-still;
 float t=age*motion;
 vec3 p=position;
 if(portraitMode<.5){
 float fill=1.-density*pow(detail.y,3.)*.75;
 p*=fill;
 p+=curl(p*2.7+t*.29)*.045*noisePower;
 p+=motion*curl(p*6.1-t*.2)*.013*turbulence;
 if(variant>3.5){
   float band=floor(p.y*27.)/27.;
   p.y=mix(p.y,band,.87);
   p.xz=rotate(.21*sin(5.*band+t*.46))*p.xz;
 }
 p*=extent*(1.+.012*sin(t*1.2)*motion);
 vec2 tilt=length(pointer)>10.?vec2(0.):pointer; p.xz=rotate(.2+motion*(.075*sin(t*.25)+tilt.x*.055))*p.xz;
 p.yz=rotate(-.10+tilt.y*.028*motion)*p.yz;
 }
  vec3 facePoint=faceTarget*(.77*portraitScale)+vec3(0.,.23,0.);
 facePoint.z+=.018*sin(t*.9+faceTarget.y*4.)*motion;
 if(portraitMode>.5)p=facePoint;
 float gather=still>.5?1.:smoothstep(detail.x*.72,1.85+detail.z*.65,age*attraction);
 vec3 entry=scatter; if(introMode>.5){ entry=vec3(scatter.x/8.*viewportExtent.x*1.10,scatter.y/5.*viewportExtent.y*1.10,scatter.z*.24); entry.xy=rotate((1.-gather)*.35*detail.y)*entry.xy; }
 if(introMode<.5)entry.xz=rotate((1.-gather)*(.7+detail.x))*entry.xz;
 p=mix(entry,p,gather)+curl(entry*.52+t*.34)*(1.-gather)*gather*noisePower;
 vec2 diff=p.xy-pointer;p.xy+=diff*exp(-dot(diff,diff)*3.)*.28*motion*(1.-travel);
 vec3 radial=p-origin;
 float phase=clamp((travel-.072*length(radial)/(1.+length(radial)))/.927,0.,1.);
 float settle=0.;
 if(sequenceMode<.5){
 float impulse=(1.-exp(-phase*23.))*pow(1.-phase,3.);
 vec3 velocity=normalize(radial+.0001)+scatter*.058;
 settle=smoothstep(.16,.97,phase);
 vec3 end=target;
 p=mix(p,end,settle)+velocity*impulse*burst*(1.65+1.55*detail.z);
 p+=curl(scatter*.8+phase*4.)*impulse*.40*turbulence;
 }else{
   // Start with one shockwave, then send each independent group to its SVG coordinates.
   float sec=travel*1.90;
   float groupId=detail.w>.5?3.:(target.x<(-125./140.)?0.:(target.x<(146./140.)?1.:2.));
   float startAt=groupId<.5?.20:(groupId<1.5?.57:(groupId<2.5?.94:1.31));
   float arrowSweep=clamp((target.x+2.29)/4.58,0.,1.);
   float delay=groupId>2.5?arrowSweep*.21+detail.x*.025:detail.x*.075;
   float span=groupId>2.5?.32:.30;
   settle=smoothstep(startAt+delay,startAt+delay+span,sec);
   vec3 burstPoint=position*extent+normalize(position*extent-origin+vec3(.001))*2.3*burst*(.55+.45*detail.z);
   burstPoint+=vec3(scatter.x*.27,scatter.y*.22,scatter.z*.20);
      if(portraitMode>.5)burstPoint=facePoint+normalize(facePoint-origin+vec3(.001))*2.3*burst*(.55+.45*detail.z)+scatter*.18;
   float fly=smoothstep(0.,.19,sec);
   float drift=(1.-settle)*fly;
   vec3 cloudPoint=position*extent*(1.-density*pow(detail.y,3.)*.75);
   cloudPoint.xz=rotate(.2)*cloudPoint.xz;
   cloudPoint.yz=rotate(-.10)*cloudPoint.yz; if(portraitMode>.5)cloudPoint=facePoint;
   // The regular gather path remains untouched until the click.
   if(travel>0.){
     p=mix(cloudPoint,burstPoint,fly);
     p+=curl(scatter*.5+t*.35)*.17*drift;
     p=mix(p,target,settle);
   }
 }
 // Once the chapter is revealed, scroll folds the same points into twin helices.
 if(story>0.){
 float theta=detail.x*14.+(detail.y>.5?3.14159:0.)+story;
 vec3 helix=vec3(cos(theta)*.88,(detail.x-.5)*4.4,sin(theta)*.88)+.09*scatter;
 helix.xy=rotate(.48)*helix.xy;p=mix(p,helix,smoothstep(0.,1.,story));
 }
 float light=clamp(.10+.72*lighting+.16*position.z+.10*position.y,0.,1.);
 ink=mix(darkInk*.65,lightInk,pow(light,1.12));
 if(variant>3.5)ink=mix(darkInk*.42,lightInk,pow(.5+.5*cos(position.y*78.+3.*sin(position.x*3.+t*.32)+2.*position.z),3.));
 if(portraitMode>.5){light=faceTone;ink=mix(vec3(.19,.20,.23),vec3(.98,.96,.91),pow(faceTone,.78));} ink=mix(ink,detail.w>.5?vec3(1.,.318,.009):vec3(.91,.94,.96),settle*(1.-story));
 alpha=mix(.40+.52*light,.94,settle)*(.65+.35*detail.x); if(introMode>.5){ink=mix(vec3(.46,.57,.66),ink,gather);alpha=mix(.38+.42*detail.z,alpha,gather);}
  // The same particles leave the AWS mark and settle on the club emblem.
 if(clubMorph>0.){
   float m=smoothstep(detail.x*.14,.86+detail.x*.14,clubMorph);
   float arc=sin(m*3.14159265);
   p=mix(p,clubTarget,m)+vec3(scatter.x*.035,scatter.y*.035,scatter.z*.10)*arc;
   ink=mix(ink,vec3(1.,.318,.009),m);
   alpha=mix(alpha,.91*(.82+.18*detail.z),m);
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(sizePx*(.5+.92*detail.z)*zoom/max(2.,-mv.z),1.,9.);
}


