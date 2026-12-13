import { riffleGLSL } from './riffle';

// Distinct spines share the same duplex paper and studio illumination.
// Only the spine currently in view is compiled.
export const sculptures = {
  crown: {
    count: 94,
    geometry: `
      float theta=tau*k+.44*sin(t*.32);
      float twist=k*1.5*tau+(.52*sin(t*.64)+signal*1.52);
      vec2 section=turn(twist)*(uv*vec2(.354,.237));
      vec3 p=ring(section,theta,.816,.025);
      p.xz=turn(.47+orbit*.74+.14*sin(t*.53))*p.xz;
      p.yz=turn(-.43+tilt)*p.yz;
      p.xy=turn(-.28+.18*sin(t*.36))*p.xy;
      p*=1.057;
    `
  },
  rhythm: {
    count: 69,
    geometry: `
      float rise = .48 + .42*cos(8.*k - .86*t) + .125*sin(13.*k + t);
      float y=.49+.124*k+rise*.145+.175*signal;
      vec3 p=vec3((k-.5)*2.86,-.24+.16*k+.46*(rise-.35)+uv.x*y,uv.y*.446);
      p.y+=.24*p.z*p.z+.13*p.z;
      p.x+=.12*p.y*p.y+.078*sin(4.*p.z+1.6*k+.48*t);
      p.xz=turn(.105*sin(2.45*k-.42*t)+.46+orbit*.67)*p.xz;
      p.yz=turn(.23+.08*cos(t*.44)+tilt)*p.yz;
      p.xy=turn(.18)*p.xy;
      p.y+=.028;
    `
  },
  pulse: {
    count: 90,
    geometry: `
      float a = k*8.15 + 1.5*sin(t*.44) + signal*2.;
      vec2 section = turn(a*.52) * (uv * vec2(.563,.37));
      vec3 p = vec3((k-.5)*3.18,section.x+.304*sin(a),section.y+.31*cos(a));
      p.xz = turn(.41+tilt*.61+.11*sin(.8*t))*p.xz;
      p.yz = turn(.24+orbit*.62)*p.yz;
      p.xy = turn((.32+.20*sin(t*.4)))*p.xy;
      p *= 1.02;
    `
  },
  iris: {
    count: 69,
    geometry: `
      float theta=tau*k-.39*sin(t*.32);
      float aperture=.55+.105*sin(.68*t+signal*4.);
      vec3 p=ring(uv*vec2(.426,.291),theta,aperture,.64);
      p.z+=.13*sin(3.*theta+t);
      p.xz=turn(-.32+.67*orbit)*p.xz;
      p.yz=turn(.4+tilt)*p.yz;
      p.xy=turn(-.25)*p.xy;
      p*=1.17;
    `
  },
  binding: {
    count: 57,
    geometry:`
      float d=(k-.5);
      float s=(uv.x+1.)*.5;
      float spread = d*(2.23+.24*sin(.57*t)) + .13*sin(5.*k+t*.71) + signal*.27;
      vec3 p=vec3(d*.46+1.23*s*sin(spread),-.785+1.67*s*cos(spread*.76),uv.y*.563);
      p.x += .31*s*s*cos(2.8*k+.71*t) + .21*p.z*p.z;
      p.y += .14*p.z*p.z;
      p.xz = turn(.51+orbit*.46)*p.xz;
      p.yz = turn(.43+tilt)*p.yz;
      p.xy = turn(-.34)*p.xy;
    `
  },
  dial: {
    count:60,
    geometry:`
      float theta=tau*k;
      float mark=step(.99,cos(tau*float(gl_InstanceID)/flow.x*12.));
      float phase=.5+.5*cos(t*1.35-theta*2.);
      vec3 p=ring(uv*vec2(.303+.094*mark+.066*phase,.218),theta,.803,.24+.235*phase);
      p.z+=.24*(phase-.38);
      p.xz=turn(.34+.18*sin(t*.49)+orbit*.55)*p.xz;
      p.yz=turn(.21+tilt)*p.yz;
      p.xy=turn(-.42+.04*sin(t))*p.xy;
      p*=.98;
    `
  },
  bridge: {
    count: 78,
    geometry:`
      float a=5.8*k+ .46*sin(.59*t) + signal;
      vec2 section=turn(a*.7)* (uv * vec2(.538,.36));
      vec3 p=vec3((k-.5)*2.94,section.x-.395*cos(a)*(1.),section.y+.1*sin(a));
      p.xz=turn(.39+orbit*.41)*p.xz;
      p.yz=turn(-.14+tilt+.19*sin(t*.58))*p.yz;
      p.xy=turn(.36)*p.xy;
      p*=1.06;
    `
  },
  spring: {
    count:76,
    geometry:`
      float theta=1.28*tau*k+.48*sin(.39*t)+signal*.68;
      float r=.645+.07*sin(5.1*k-.75*t);
      vec3 p=vec3(r+uv.x*.348,0.,(k-.5)*1.28+uv.y*.226);
      p.y+=.075*uv.x*uv.x+.085*sin(uv.y*1.41+theta*.84);
      p.xy=turn(theta)*p.xy;
      p.yz=turn(-.71+tilt*.72)*p.yz;
      p.xz=turn(.29+orbit*.7+signal*.28)*p.xz;
      p.xy=turn(-.63+.13*sin(.35*t))*p.xy;
      p*=1.055;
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

export function vertexFor(name: Shape) {
  const close = closedSpine(name);
  return `#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
uniform vec4 view;
uniform vec4 flow;
${close?"#define LOOP_SPINE":""}
${riffleGLSL}
flat out vec2 printInfo;
out vec3 pos;
out vec3 normal;
out vec3 edge;
out vec3 uvw;
out vec2 sheetUV;
flat out float separation;
flat out float side;
const float tau=6.28318530718;
mat2 turn(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
vec3 ring(vec2 section,float theta,float r,float pitch){
  vec3 p=vec3(r+section.x,0.,section.y);
  p.yz=turn(pitch)*p.yz;
  p.xy=turn(theta)*p.xy;
  return p;
}
vec3 model(vec2 uv, float k) {
  float t=view.y;
  float orbit=.57*sin(1.35*view.z);
  float tilt=.26*sin(3.2*view.w);
  float signal=flow.y;
  k=partLeaves(k,uv);
  float sheetId=float(gl_InstanceID);
  float fibre=sin(sheetId*26.693);
  uv+=vec2(.0029*fibre,.0027*sin(sheetId*11.52));
  uv.x+=.025*uv.y*uv.y*(.53+.47*sin(k*7.31+.62*t));
  uv.y+=.019*uv.x*uv.x*sin(k*6.28+.47*t);
  ${sculptures[name].geometry}
  p.z+=.019*uv.y*uv.y*sin(3.1*uv.x+.7*t+6.283*k);
  return p;
}
void main() {
  float k=float(gl_InstanceID)/(flow.x-${close?'0.':'1.'});
  vec3 p = model(shape.xy,k);
  vec3 dx=normalize(model(shape.xy+vec2(.001,0),k)-p);
  vec3 dz=normalize(model(shape.xy+vec2(0,.001),k)-p);
  normal=normalize(cross(dz,dx));
  edge=shape.w==1.?normalize(cross(normal,dz))*shape.x:normalize(cross(dx,normal))*shape.y;
  side=shape.w;
  sheetUV=shape.xy;
  separation=sheetDistance();
  vec2 st=vec2(shape.y,-shape.x);
  // Orientation belongs to a whole leaf, even where an edge curls over.
  vec3 axis=model(vec2(0.),k);
  if(model(vec2(1.,0.),k).y<axis.y)st.y=-st.y;
  if(model(vec2(0.,1.),k).x<axis.x)st.x=-st.x;
  uvw=vec3(st,${close?'.04+.92*k':'k'});
  printInfo=vec2(mod(float(gl_InstanceID),3.),0.);
  p+=normal*shape.z*.0034;
  pos=p;
  float w=1.-p.z*.17;
  float scale=clamp(view.x*.63,.65,1.105);
  vec2 perspective=p.xy*scale/vec2(view.x,1.);
  gl_Position=vec4(perspective+vec2(.112,-.072)*w,-p.z*.24,w);
}`;
}
