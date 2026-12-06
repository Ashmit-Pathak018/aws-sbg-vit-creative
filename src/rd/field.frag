varying vec3 ink;varying float alpha;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(ink,alpha*(1.-smoothstep(.17,.5,d)));
#include <colorspace_fragment>
}
