import { stockGLSL } from './paperStock';
import { riffleGLSL } from './riffle';

// The same bound sheets form the idle fan, the riffle and the reading view.
export const ledgerVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
uniform vec4 view; // aspect ratio, clock, x and y orbit
uniform vec4 flow; // leaf count, page, scroll, portrait
uniform vec4 roll; // turn, light, selected document, inspection stage
uniform float reveal;
uniform float drawn; // the leaf that was picked from the stack
uniform vec2 fx;
${riffleGLSL}
out vec3 pos;
out vec3 normal;
out vec3 edge;
out vec3 uvw;
out vec2 sheetUV;
flat out float separation;
flat out float side;
flat out vec2 printInfo;
out vec2 frame;
flat out vec4 opened;
mat2 rot(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}

${stockGLSL}

vec3 leaf(vec2 uv, float k) {
  uv=trimEdge(uv);
  float t=view.y, m=flow.w;
  float index=partLeaves(k,uv)-.5;
  float a=1.-abs(flow.y-1.), b=max(0.,flow.y-1.);
  float flip=sin(t*.43+k*3.1);
  float phase=view.z+.16*sin(t*.4)+flow.z*1.6+.93*sin(roll.x*2.0943951);
  vec3 p=vec3(uv.x*halfSheet.x,index*1.64,uv.y*halfSheet.y);
  p.y+=curl(uv,k,t)+.012*sin(14.*k+.52*t)+.004*sin(29.*k-.36*t);
  // A gradual bow along the free edge keeps the binding itself aligned.
  p.y+=.028*uv.x*uv.x*uv.y*sin(t*.51+8.*k+uv.y);
  p.z+=.0026*sin(float(gl_InstanceID)*1.17);

  float row=float(gl_InstanceID);
  // Two slightly open intervals follow the curve, reaching their full
  // width only at the exposed lip. Their total pitch stays constant.
  float relief=step(27.5,row)*.067+step(42.5,row)*.054-k*.121;

  p.xz=rot(.18+index*(3.72+.57*flip)+phase+a*1.6-b*.72)*p.xz;
  p.x+=.12*sin(5.*index+t*.4)+a*index*.35;
  p.y+=relief*1.64*(1.-.44*flow.y)*smoothstep(-.15,.42,p.z);
  p.y+=.23*p.x*p.x+.13*p.z*p.x-.15*p.z*p.z;
  p.yz=rot(-.34+.1*cos(t*.27)+view.w+b*.49)*p.yz;
  p.xy=rot(-.75+.055*flip+a*.66+b*1.48+flow.z*.45-.15*m)*p.xy;
  return p;
}
void main(){
  float k=float(gl_InstanceID)/(flow.x-1.);
  float activeLeaf=float(gl_InstanceID==int(drawn+.5));
  float kind=mod(float(gl_InstanceID)+floor(roll.x+.5),6.);
  if(gl_InstanceID==28)kind=1.;
  if(gl_InstanceID==43)kind=2.;
  float lift=activeLeaf*reveal;
  vec3 p=leaf(shape.xy,k);
  vec3 dx=normalize(leaf(shape.xy+vec2(.001,0),k)-p);
  vec3 dz=normalize(leaf(shape.xy+vec2(0,.001),k)-p);
  normal=normalize(cross(dx,dz));
  edge=shape.w==1.?normalize(cross(dz,normal))*shape.x:normalize(cross(normal,dx))*shape.y;
  side=shape.w;
  sheetUV=shape.xy;
  separation=sheetDistance();
  vec2 st=shape.yx*mix(-1.,1.,step(.47,k));
  if(gl_InstanceID==28 || gl_InstanceID==43)st=vec2(shape.x,-shape.y);
  uvw=vec3(st,k);
  printInfo=vec2(mix(kind,roll.z,step(.01,lift)),activeLeaf);
  p+=normal*shape.z*halfSheet.z;
  float m=flow.w;
  float fit=min(1.,view.x/1.53);
  float compact=m*step(1.37,view.x);
  float sizing=mix(min(1.09,.70*view.x),mix(.53,1.13,compact),m);
  p*=sizing;
  pos=p;
  float w=1.-p.z*.17;
  vec2 center=mix(vec2(.632+.025*flow.y,-.067),vec2(.071,.51-.57*compact),m);
  vec2 projection=p.xy/vec2(view.x,1.);
  vec4 base=vec4(projection+center*w,-p.z*.28,w);
  float screen=step(1.5,roll.w);
  float width=mix(.233,.35,step(.5,roll.z));
  vec3 openPage=vec3(st.x*width*1.12,-st.y*.556,.017*sin(st.x*3.+view.y*.5)*(1.-screen));
  openPage.z+=(1.-screen)*(.028*st.x*st.x+.014*st.x*st.y+
    .027*pow(abs(st.y),5.)*(st.x+.38)+.009*(1.-step(.5,roll.z))*sin(st.y*9.+st.x*2.));
  openPage.y+=.006*st.x*st.x*(1.-screen);
  // In flight the sheet bows against the air, then swings to rest.
  float flight=4.*lift*(1.-lift);
  openPage.z+=flight*(.15*st.y*st.y+.07*st.x*st.y);
  openPage.xz=rot(-.035+view.z*.13+fx.y+sway.x*1.3)*openPage.xz;
  openPage.xy=rot(-.033*(1.-screen))*openPage.xy;
  openPage.z+=.81;
  float depth=1.-openPage.z*.17;
  float h=mix(fit,min(.53,view.x*1.10),m);
  vec2 target=mix(vec2(.455,0.),vec2(0.,.46),m);
  vec4 openPos=vec4(target*depth+openPage.xy*vec2(h/view.x,h),-.80*depth,depth);
  pos=mix(p,openPage,lift);
  normal=mix(normal,normalize(vec3(-.14*st.x,.092*st.y,1.)),lift);
  gl_Position=mix(base,openPos,lift);
  // Clear the neighbouring sheets first, then travel to the reader.
  gl_Position.z=mix(base.z/base.w,openPos.z/openPos.w,min(1.,lift*6.))*gl_Position.w;
  frame=gl_Position.xy/gl_Position.w;
  opened=vec4(target,vec2(width*1.12/view.x,.556)*h/depth);
}`;
