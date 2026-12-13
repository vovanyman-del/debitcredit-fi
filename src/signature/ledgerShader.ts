import { riffleGLSL } from './riffle';

// The same bound sheets form the idle fan, the riffle and the reading view.
export const ledgerVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
uniform vec4 view; // aspect ratio, clock, x and y orbit
uniform vec4 flow; // leaf count, page, scroll, portrait
uniform vec4 roll; // turn, light, selected document, inspection stage
uniform float reveal;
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
mat2 rot(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}

// Flat stock is A4. UPM Office Multifunction 80 g/m² is 106 micrometres thick.
// The mesh uses signed coordinates on both faces, so each extent is a half length.
const float mm=.79/297.;
const vec3 halfSheet=vec3(297.,210.,.106)*mm;

vec3 leaf(vec2 uv, float k, float kind) {
  float exposed=roll.y;
  float jitter=sin(float(gl_InstanceID)*37.045);
  float outside=pow(abs(k-.5)*2.,9.);
  float receipt=1.-step(.5,kind);
  float width=1.-receipt*.284*outside*smoothstep(.0,.89,roll.y);
  uv.y*=width;
  uv.x+=.011*jitter;
  uv.y+=.010*cos(k*321.);
  float curl=(.024+.038*roll.y)*outside;
  float t=view.y,index=partLeaves(k,uv)-.5;
  // Three slightly wider intervals in the binding leave the printed heads visible at rest.
  float guide=1.-roll.y;
  float row=float(gl_InstanceID);
  float breaks=step(15.5,row)+1.48*step(37.5,row)+1.18*step(57.5,row);
  float parted=(breaks-3.66*k)*.102*(1.-.24*flow.y);
  index+=parted*guide*mix(.075,1.,smoothstep(-.25,.84,uv.y));
  index+=guide*(.003*sin(.91*row+.3)+.0058*sin(.47*row))*smoothstep(-.55,1.,uv.y)*smoothstep(.0,4.,abs(row-58.));
  float a=1.-abs(flow.y-1.), b=max(0.,flow.y-1.);
  float flip=sin(t*.43+k*3.1);
  float spin=cos(roll.x*3.14159265);
  float phase=view.z+.92*sin((roll.x-flow.y)*2.0943951)+.128*sin(t*.4)+flow.z*1.6;
  vec3 p=vec3(uv.x*halfSheet.x,index*1.64,uv.y*halfSheet.y);
  float yaw=.18+mix(k-.5,index,.29)*(3.72+.57*flip)+phase+a*.31-b*.15;
  float reading=index*3.26+.082*sin(.59*t)+view.z*.72-.24*sin(roll.x*3.14159265);
  p.y+=curl*(k-.5)*(1.36*pow(abs(uv.y),3.)*sin(uv.x*3.1+t*.39)+
    .9*pow(abs(uv.x),4.)*(.75+uv.y)+receipt*.32*sin(11.*uv.x+2.7*uv.y));
  p.y+=.0019*jitter*(.63+.34*sin(uv.y*5.2));
  // Gentle individual deflection near an unsupported edge. Leave the spine registered.
  float tip=pow(abs(uv.x),3.)*(.54+.46*uv.y);
  float freeEdge=pow(abs(uv.y),3.);
  p.y+=guide*(.013*tip*sin(row*.57+uv.y*3.4+.84*t)+.005*freeEdge*sin(.39*row+uv.x*4.8+.51*t)+.002*tip*jitter);
  p.y+=guide*.014*(uv.x*uv.x)*freeEdge*sin(.335*row+2.7*uv.x+2.1*uv.y+.32*t);
  p.xz=rot(mix(yaw,reading,exposed))*p.xz;
  p.x+=.12*sin(5.*(k-.5)+t*.4)+a*(k-.5)*.35*(1.-exposed);
  p.y+=(.23*p.x*p.x+.13*p.z*p.x-.15*p.z*p.z)*(1.-.56*outside*exposed);
  p.y+=exposed*.051*sin(4.5*p.x+2.1*p.z+.54*t);
  float tilt=-.34+.1*cos(t*.27)+view.w-a*.062+b*.024;
  p.yz=rot(mix(tilt,-spin*1.02+.063*cos(.54*t)+view.w,exposed))*p.yz;
  float lean=-.72+flow.w*.224+.055*flip+a*.50+b*1.12+flow.z*.45;
  p.xy=rot(mix(lean,-.28+.09*sin(.56*t)+view.z*.26,exposed))*p.xy;
  return p;
}
void main(){
  float k=float(gl_InstanceID)/(flow.x-1.);
  float farSide=step(.5,k);
  float pile=farSide+2.*floor(.5*(roll.x-farSide)+.5);
  float order=min(float(gl_InstanceID),flow.x-1.-float(gl_InstanceID));
  float kind=mod(pile+order,3.);
  float activeLeaf=(1.-step(.25,order))*(1.-step(.25,abs(pile-floor(roll.x+.5))));
  float lift=activeLeaf*reveal;
  vec3 p=leaf(shape.xy,k,kind);
  vec3 dx=normalize(leaf(shape.xy+vec2(.001,0),k,kind)-p);
  vec3 dz=normalize(leaf(shape.xy+vec2(0,.001),k,kind)-p);
  normal=normalize(cross(dz,dx));
  edge=shape.w==1.?normalize(cross(normal,dz))*shape.x:normalize(cross(dx,normal))*shape.y;
  side=shape.w;
  sheetUV=shape.xy;
  separation=sheetDistance();
  vec2 st=vec2(shape.y*(1.-2.*farSide),shape.x);
  uvw=vec3(st,k);
  printInfo=vec2(mix(kind,roll.z,step(.01,lift)),activeLeaf);
  p+=normal*shape.z*halfSheet.z;
  float m=flow.w;
  float fit=min(1.,view.x/1.53);
  p*=mix(mix(1.09,.55,m),mix(.76*fit,min(.29,view.x*.6),m),roll.y);
  pos=p;
  float w=1.-p.z*.17;
  vec2 center=vec2(mix(.665+flow.y*.033,.0,m),mix(-.07,.413,m));
  vec2 projection=p.xy/vec2(mix(1.63,max(view.x,.52)*1.04,m),1.);
  projection.x*=mix(min(1.,view.x/1.63*1.24),1.,m);
  if(m==0.)projection.x*=min(1.2,1.63/view.x);
  projection=mix(projection,p.xy/vec2(view.x,1.),roll.y);
  center=mix(center,mix(vec2(.54,.04),vec2(.31,.56),m)+vec2(0.,.225)*cos(roll.x*3.14159265)*mix(1.,.32,m),roll.y);
  vec4 base=vec4(projection+(center+vec2(.31,-.08)*reveal)*w,-p.z*.28,w);
  float screen=step(1.5,roll.w);
  float width=mix(.233,.35,step(.5,roll.z));
  vec3 openPage=vec3(st.x*width*1.12,-st.y*.556,.017*sin(st.x*3.+view.y*.5)*(1.-screen));
  openPage.z+=(1.-screen)*(.028*st.x*st.x+.014*st.x*st.y+
    .027*pow(abs(st.y),5.)*(st.x+.38)+.009*(1.-step(.5,roll.z))*sin(st.y*9.+st.x*2.));
  openPage.y+=.006*st.x*st.x*(1.-screen);
  openPage.xz=rot(-.035+view.z*.13+fx.y)*openPage.xz;
  openPage.xy=rot(-.033*(1.-screen))*openPage.xy;
  openPage.z+=.81;
  float depth=1.-openPage.z*.17;
  float h=mix(fit,min(.53,view.x*1.10),m);
  vec2 target=mix(vec2(.455,0.),vec2(0.,.46),m);
  vec4 openPos=vec4(target*depth+openPage.xy*vec2(h/view.x,h),-.80*depth,depth);
  pos=mix(p,openPage,lift);
  normal=mix(normal,normalize(vec3(-.14*st.x,.092*st.y,1.)),lift);
  gl_Position=mix(base,openPos,lift);
}`;
