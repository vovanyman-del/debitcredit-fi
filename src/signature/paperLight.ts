import { lightCamera } from './lightBox';

export const ledgerFragment=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
uniform sampler2DArray letterpress;
uniform sampler2DShadow depthAtlas;
uniform float texel;
uniform vec4 roll;
uniform vec2 fx;
uniform vec4 riffle;
flat in vec2 printInfo;
in vec3 pos;
in vec3 normal;
in vec3 edge;
in vec3 uvw;
in vec2 sheetUV;
flat in float separation;
flat in float side;
in vec2 frame;
flat in vec4 opened;
layout(location=0) out vec4 color;
layout(location=1) out vec4 lens;
uniform float reveal;
uniform vec3 focal;
uniform vec4 view;
uniform vec4 flow;
${lightCamera}
float grain(vec2 uv) { return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715)))); }
float band(float x, float center, float width) { float d=(x-center)/width; return exp(-d*d); }
// A rotated disc over the strip light. Its penumbra is several sheets wide.
float contact(vec3 p, vec3 n) {
  if(texel==0.)return 1.;
  vec3 coord=lightSpace(p+n*sign(dot(n,lamp))*texel*4.)*.5+.5;
  coord.z-=texel*.3;
  float spin=6.2831853*grain(gl_FragCoord.xy), sum=0.;
  for(int i=0;i<16;i++){
    float r=sqrt((float(i)+.5)/16.)*5.2*texel, a=float(i)*2.3999632+spin;
    sum+=texture(depthAtlas,coord+vec3(vec2(cos(a)*1.5,sin(a))*r,0.));
  }
  return sum/16.;
}
vec3 film(vec3 x){
  x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
  return pow(clamp(x,0.,1.),vec3(1./2.2));
}
void main(){
  float open=printInfo.y*reveal;
  float screen=step(1.5,roll.w)*open;
  float slot=mix(printInfo.x,6.,step(.5,roll.w)*printInfo.y);
  vec2 st=uvw.xy*.5+.5;
  float row=floor(uvw.z*(flow.x-1.)+.5);
  vec3 v=normalize(vec3(0.,0.,5.88)-pos);
  vec3 n=normalize(side>.5?edge:normal);
  if(dot(n,v)<0.)n=-n;
  float key=clamp(dot(lamp,n),0.,1.);
  float facing=clamp(dot(n,v),0.,1.);
  float visibility=mix(contact(pos,n),1.,open);
  float nearEdge=min(1.-abs(uvw.x),1.-abs(uvw.y));
  float k=uvw.z;
  float exposure=riffle.y*(1.-smoothstep(.42,1.7,abs(separation)));
  float outside=smoothstep(.987,1.,abs(2.*k-1.));
  bool inner=roll.z<0.;
  // Printed heads sit three to a layer, after the six faces.
  float headLayer=(inner?6.:7.)+floor(slot/3.), headRow=mod(slot,3.);
  float title=float(!inner && (row==28.||row==43.))*(1.-step(.01,open));
  outside=max(outside,.73*title);

  float focus=max(open,max(outside,exposure));
  float fibre=grain(floor(st*vec2(808.,2432.)))-.5;
  float g=grain(gl_FragCoord.xy)-.5;
  // Everything below is linear light. The stock is one white, uncoated paper
  // with small differences between batches; colour comes from the lamps.
  float batch=fract(row*.61803+.17);
  vec3 stock=mix(vec3(.86,.835,.785),vec3(.84,.785,.675),batch*batch);
  // Thermal rolls are whiter, an agreement is on heavier cream stock and the
  // working papers of the bureau have a trace of green.
  vec3 tint=printInfo.x<.5?vec3(1.03,1.045,1.075):printInfo.x==4.?vec3(1.01,.985,.925):printInfo.x==5.?vec3(.955,.995,.93):printInfo.x==3.?vec3(.975,.99,1.015):vec3(1.);
  stock*=tint*(1.+.045*fibre);

  // A gap between two sheets only sees the room through its open edge.
  float gap=mix(exp(-nearEdge*7.5),1.,.13);
  float ao=mix(gap,1.,focus);
  // Light that bounced between the pages has picked up their colour.
  vec3 deep=pow(vec3(ao),vec3(.93,1.06,1.27));

  const vec3 lampColor=vec3(1.,.87,.70)*3.1;
  const vec3 skyColor=vec3(.60,.66,.70)*.36;
  const vec3 amberColor=vec3(1.,.63,.28)*2.3;
  const vec3 amber=vec3(.6172,-.3086,-.7238);
  float d=dot(lamp,n), e=dot(amber,n);
  float lit=visibility*mix(.45+.55*ao,1.,focus);
  vec3 light=lampColor*max(d,0.)*lit;
  light+=skyColor*(.62+.38*n.y+.3*n.x)*deep;
  light+=amberColor*max(e,0.)*deep*ao*.55;
  // One sheet passes about a quarter of the light, scattered and warmer.
  vec3 glow=lampColor*vec3(1.,.83,.60)*max(-d,0.)*visibility*(.25+.75*ao)*.36;
  glow+=amberColor*max(-e,0.)*deep*ao*.42;
  // A grazing sheen, seen only along a curl that faces the strip light.
  vec3 halfway=normalize(lamp+v);
  float sheen=pow(max(dot(n,halfway),0.),22.)*pow(1.-facing,2.)*lit;
  vec2 imprint=st;
  if(inner && determinant(mat2(dFdx(st),dFdy(st)))>0.)imprint.x=1.-st.x;
  vec3 ink=texture(letterpress,vec3(imprint,slot),-.39).rgb;
  if(title>.5){
    vec2 h=st;
    vec2 gx=vec2(dFdx(h.x),dFdy(h.x)), gy=vec2(dFdx(h.y),dFdy(h.y));
    float slant=clamp(dot(gx,gy)/max(1.e-9,dot(gy,gy)),-.5,.5);
    h.x-=slant*(st.y-.10)*.58;
    h.x=row==28. ? (h.x-.125)*1.34 : (h.x-.39)*1.48;
    h.y=(h.y-(row==28.?.115:.022))*(row==28.?1.055:1.55);
    vec3 text=texture(letterpress,vec3(clamp(h.x,.003,.997),(headRow+clamp(h.y,.008,.989))/3.,headLayer),-.35).rgb;
    ink=mix(ink,text,(1.-smoothstep(.88,.994,h.y))*(1.-smoothstep(.0,.63,flow.y)));
  }
  if(exposure>.015 && title<.5 && open<.01){
    // Apply the same specimen to a leaf near the opening. The printing
    // remains registered in page space as the edge curls up to the light.
    vec2 axis=abs(riffle.z)>abs(riffle.w)?vec2(sign(riffle.z),0.):vec2(0.,sign(riffle.w));
    vec2 page=vec2(dot(sheetUV,vec2(-axis.y,axis.x)),-dot(sheetUV,axis))*.5+.5;
    if(determinant(mat2(dFdx(page),dFdy(page)))>0.)page.x=1.-page.x;
    vec2 gx=vec2(dFdx(page.x),dFdy(page.x)), gy=vec2(dFdx(page.y),dFdy(page.y));
    float slant=clamp(dot(gx,gy)/max(1.e-9,dot(gy,gy)),-.5,.5);
    page.x-=slant*(page.y-.09)*.59;
    page.y*=inner?2.54:1.66;
    vec3 text=texture(letterpress,vec3(clamp(page.x,.003,.997),(headRow+clamp(page.y,.01,.98))/3.,headLayer),-.35).rgb;
    ink=mix(ink,text,smoothstep(.03,.76,exposure)*(1.-smoothstep(.85,.96,page.y)));
  }
  vec3 ghost=texture(letterpress,vec3(1.-imprint.x,imprint.y,slot),1.25).rgb;
  float back=step(dot(normal,v),0.)*(1.-open)*(1.-title)*(1.-exposure);
  float opacity=mix(.95,inner?.7:.2,back);
  vec3 pigment=mix(vec3(1.),pow(ink,vec3(2.2)),opacity);
  float through=clamp(dot(glow,vec3(.6)),0.,1.);
  pigment*=mix(vec3(1.),ghost,(.03+.4*through)*(1.-open));
  vec3 col=stock*pigment*(light+glow)+lampColor*sheen*.05;
  // A gilded cut, as on a bound ledger. It is metal, so it stays dark until
  // it reflects one of the lamps, and the gleam travels as the stack turns.
  vec2 lip=1.-abs(sheetUV);
  // One pixel of foil with a soft inner side, so that a thin line never beads.
  float across=length(vec2(dFdx(nearEdge),dFdy(nearEdge)));
  float foil=1.-smoothstep(0.,1.,nearEdge/clamp(across*2.3,.009,.042));
  foil=max(foil,step(.5,side))*(1.-open);
  if(foil>0.){
    vec3 leaf=normalize(normal);
    vec3 cut=normalize(edge+leaf*.55*sign(dot(leaf,v)));
    vec3 mirror=reflect(-v,cut);
    float gleam=pow(max(dot(mirror,lamp),0.),5.)*2.6*(.35+.65*visibility)+pow(max(dot(mirror,amber),0.),3.)*1.5;
    float room=.22+.34*smoothstep(-.5,.9,mirror.y);
    vec3 gold=vec3(1.,.56,.135)*(room+gleam)*(.93+.5*fibre*step(.001,lip.x+lip.y));
    col=mix(col,gold,foil*.88);
  }
  if(reveal>0. && printInfo.y<.5){
    // The page held up in front darkens and softens the stack behind it.
    vec2 q=(abs(frame-opened.xy-vec2(.045,-.075))-opened.zw)*vec2(view.x,1.);
    float distanceTo=length(max(q,0.))+min(max(q.x,q.y),0.);
    col*=1.-reveal*.86*(1.-smoothstep(-.09,.24,distanceTo));
    col*=1.-reveal*.70;
  }
  col=film(col*.80);
  float fold=st.y-.615+.025*st.x+.003*sin(st.x*14.);
  float crease=band(fold,.0035,.006)-band(fold,-.004,.007);
  vec3 page=(vec3(.985,.970,.940)-vec3(.10,.115,.14)*smoothstep(.15,1.3,st.x*.55+st.y*.75)+.012*fibre+.012*crease)*mix(vec3(1.),tint,.55)*mix(vec3(1.),ink,.95);
  col=mix(col,page,open);
  if(roll.w==1. && open>.5){
    float scan=st.y-fx.x*1.33+.14;
    col+=vec3(.10,.19,.15)*exp(-scan*scan*470.);
  }
  col=mix(col,ink,screen*.98);
  color=vec4(col+.012*g,1.);
  // Radius of the circle of confusion. A page being read is always sharp.
  float z=1./gl_FragCoord.w;
  float blur=clamp(abs(z-focal.x)*focal.y-focal.z,0.,1.);
  lens=vec4(mix(max(blur,.8*reveal),0.,printInfo.y*reveal),0.,0.,1.);
}`;
