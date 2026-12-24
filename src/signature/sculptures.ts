import { stockGLSL } from './paperStock';
import { riffleGLSL } from './riffle';

// Original eight paths. The pitch changes with the radius of each binding,
// while the same flexible stock and lighting carry through all chapters.
export const sculptures = {
  crown: {
    count: 90,
    geometry: `
      float theta = tau * k + t*.15;
      float twist = theta*1.5 + .52*sin(t*.64) + signal*1.52;
      vec2 section = turn(twist) * (uv * vec2(.32, .226));
      vec3 p = vec3(.816 + section.x,.42*bend,section.y);
      p.xy = turn(theta)*p.xy;
      p.xz = turn(.52+orbit+.14*sin(t*.53)) * p.xz;
      p.yz = turn(-.43+tilt)*p.yz;
      p.xy = turn(-.28+.18*sin(t*.36)) * p.xy;
      p *= 1.21;
    `
  },
  rhythm: {
    count: 69,
    geometry: `
      float rise = .48 + .42*cos(8.*k - .86*t) + .125*sin(13.*k + t);
      float y = .24 + .36*k + rise*.38 + .29*signal;
      vec3 p=vec3((k-.5)*3.1+bend,-1.11+(uv.x+1.)*y, uv.y*.42);
      p.y+=.21*p.z*p.z+.15*p.z;
      p.xz=turn(.14*sin(.42*t)+.50+orbit)*p.xz;
      p.yz=turn(.32+.08*cos(t*.44)+tilt)*p.yz;
      p.xy=turn(.18)*p.xy;
      p.y+=.18;
    `
  },
  pulse: {
    count: 76,
    geometry: `
      float a = k*8.15 + t*.75 + signal*2.;
      vec2 section = turn(a*.52) * (uv * vec2(.568,.401));
      vec3 p = vec3((k-.5)*3.7+.78*bend,section.x+.304*sin(a),section.y+.31*cos(a));
      p.xz = turn(.48+tilt+.10*sin(.8*t))*p.xz;
      p.yz = turn(.36+orbit)*p.yz;
      p.xy = turn(.32+.20*sin(t*.4))*p.xy;
      p *= 1.08;
    `
  },
  iris: {
    count: 69,
    geometry: `
      float theta=tau*k-t*.13;
      float aperture=.707+.084*sin(.68*t+signal*4.);
      vec3 p=vec3(aperture+.427*uv.x,.54*bend,.302*uv.y);
      p.yz=turn(.74)*p.yz;
      p.xy=turn(theta)*p.xy;
      p.z+=.13*sin(3.*theta+t);
      p.xz=turn(-.31+orbit)*p.xz;
      p.yz=turn(.4+tilt)*p.yz;
      p.xy=turn(-.25)*p.xy;
      p*=1.18;
    `
  },
  binding: {
    count: 57,
    geometry:`
      float d=(k-.5);
      float s=(uv.x+1.)*.5;
      float spread = d*(2.49+.44*sin(.57*t)) + .29*sin(5.*k+t*.71) + signal*.55;
      vec3 p=vec3(d*.52+bend+1.43*s*sin(spread),-.82+1.82*s*cos(spread*.76),uv.y*.65);
      p.x += .47*s*s*cos(2.8*k+.71*t) + .21*p.z*p.z;
      p.y += .14*p.z*p.z;
      p.xz = turn(.59+orbit)*p.xz;
      p.yz = turn(.43+tilt)*p.yz;
      p.xy = turn(-.31)*p.xy;
    `
  },
  dial: {
    count:72,
    geometry:`
      float theta=tau*k;
      float mark=step(.99,cos(tau*leaf*12.));
      float phase=.5+.5*cos(t*1.35-theta*2.);
      vec3 p=vec3(.895+uv.x*(.21+.135*mark+.067*phase),.37*bend,uv.y*.21);
      p.yz=turn(.17+.235*phase)*p.yz;
      p.xy=turn(theta)*p.xy;
      p.z+=.29*phase;
      p.xz=turn(.34+.19*sin(t*.49)+orbit)*p.xz;
      p.yz=turn(.21+tilt)*p.yz;
      p.xy=turn(-.42+.04*sin(t))*p.xy;
      p*=1.04;
    `
  },
  bridge: {
    count: 78,
    geometry:`
      float a=5.8*k+ .46*sin(.59*t) + signal;
      vec2 section=turn(a*.73)* (uv * vec2(.51,.36));
      vec3 p=vec3((k-.5)*3.2+.65*bend,section.x-.53*cos(a),section.y+.1*sin(a));
      p.xz=turn(-.38+orbit)*p.xz;
      p.yz=turn(-.22+tilt+.3*sin(t*.58))*p.yz;
      p.xy=turn(.54)*p.xy;
      p*=1.09;
    `
  },
  spring: {
    count:78,
    geometry:`
      float theta=1.8*tau*k+.44*t;
      float r=.245+.41*k+.12*sin(5.1*k-.75*t);
      vec3 p=vec3(r+uv.x*(.18+.16*k),.37*bend,(k-.5)*1.44+uv.y*.20);
      p.xy=turn(theta)*p.xy;
      p.yz=turn(-.92+tilt)*p.yz;
      p.xz=turn(.35+orbit+signal)*p.xz;
      p.xy=turn(-.5)*p.xy;
      p*=1.15;
    `
  },
} as const;
export type Shape = keyof typeof sculptures;

export const byPage: Record<string,Shape> = {
  'kirjanpidon-tarkistus':'iris', palvelut:'crown', hinnasto:'rhythm', vaavo:'pulse', meista:'iris', opas:'binding',
  yhteystiedot:'dial', 'vaihda-tilitoimistoa':'bridge', yrittajaksi:'spring',
  'nain-toimimme':'bridge', 'toiminimen-verolaskuri':'rhythm', kayttoehdot:'pulse', tietosuoja:'iris',
};

export const closedSpine = (name:Shape)=>['crown','iris','dial'].includes(name);

// Where a sheet is held up to the reader, in the coordinates of the canvas.
// The header covers the top, and a receipt is narrower than A4.
export const heldSheet={x:.13,y:-.17,height:.735};
export const heldWidth=(kind:number)=>heldSheet.height*(kind===0?512:768)/1088;

export function vertexFor(name: Shape) {
  const close=closedSpine(name);
  return `#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
uniform vec4 view;
uniform vec4 flow;
uniform float reveal;
uniform float drawn;
${close?"#define LOOP_SPINE":""}
${riffleGLSL}
flat out vec2 printInfo;
out vec2 frame;
flat out vec4 opened;
out vec3 pos;
out vec3 normal;
out vec3 edge;
out vec3 uvw;
out vec2 sheetUV;
flat out float separation;
flat out float side;
const float tau=6.28318530718;
mat2 turn(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
${stockGLSL}
vec3 model(vec2 uv, float leaf) {
  uv=trimEdge(uv);
  float k=partLeaves(leaf,uv);
  float t=view.y*.77;
  float orbit=.48*sin(1.35*view.z);
  float tilt=.19*sin(3.2*view.w);
  float signal=flow.y;
  float bend=curl(uv,leaf,t)+.105*uv.x*uv.x-.046*uv.y*uv.x+.064*uv.y*uv.y;
  bend+=.028*sin(2.4*uv.y+1.6*uv.x+tau*leaf+t*.48);
  ${sculptures[name].geometry}
  return p;
}
void main() {
  float k=float(gl_InstanceID)/(flow.x-${close?'0.':'1.'});
  vec3 p=model(shape.xy,k);
  vec3 dx=normalize(model(shape.xy+vec2(.001,0),k)-p);
  vec3 dz=normalize(model(shape.xy+vec2(0,.001),k)-p);
  normal=normalize(cross(dx,dz));
  edge=shape.w==1.?normalize(cross(dz,normal))*shape.x:normalize(cross(normal,dx))*shape.y;
  side=shape.w;
  sheetUV=shape.xy;
  separation=sheetDistance();
  uvw=vec3(shape.y,-shape.x,${close?'.04+.92*k':'k'});
  float kind=mod(float(gl_InstanceID),6.);
  float held=float(gl_InstanceID==int(drawn+.5));
  printInfo=vec2(kind,held);
  p+=normal*shape.z*halfSheet.z;
  pos=p;
  float w=1.-p.z*.17;
  float scale=${({crown:'.524',rhythm:'.536',pulse:'.473',iris:'.467',binding:'.53',dial:'.478',bridge:'.535',spring:'.555'})[name]}*clamp(view.x,1.,1.83);
  vec2 perspective=(p.xy+vec2(.142,-.045)*w)*scale/vec2(view.x,1.);
  vec4 base=vec4(perspective,-p.z*.24,w);
  // The sheet that was picked straightens and comes up to the reader.
  float lift=held*reveal;
  vec2 st=uvw.xy;
  vec2 size=vec2(kind<.5?${heldWidth(0).toFixed(4)}:${heldWidth(1).toFixed(4)},${heldSheet.height});
  vec2 target=vec2(${heldSheet.x},${heldSheet.y});
  vec3 page=vec3(st.x*size.x,-st.y*size.y,.02*sin(st.x*3.+view.y*.5)+.03*st.x*st.x+.018*st.x*st.y);
  float flight=4.*lift*(1.-lift);
  page.z+=flight*(.15*st.y*st.y+.07*st.x*st.y);
  page.xz=turn(-.035+view.z*.13+sway.x*1.3)*page.xz;
  page.xy=turn(-.03)*page.xy;
  float depth=1.-page.z*.17;
  vec4 front=vec4(target*depth+page.xy*vec2(1./view.x,1.),-.8*depth,depth);
  pos=mix(p,page,lift);
  gl_Position=mix(base,front,lift);
  gl_Position.z=mix(base.z/base.w,front.z/front.w,min(1.,lift*6.))*gl_Position.w;
  frame=gl_Position.xy/gl_Position.w;
  opened=vec4(target,size/vec2(view.x,1.));
}`;
}
