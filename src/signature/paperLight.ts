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
out vec4 color;
uniform float reveal;
uniform vec4 view;
uniform vec4 flow;
${lightCamera}
float grain(vec2 uv) { return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715)))); }
float band(float x, float center, float width) { float d=(x-center)/width; return exp(-d*d); }
float contact(vec3 p, vec3 n) {
  if(texel==0.)return 1.;
  vec3 coord=lightSpace(p+n*sign(dot(n,lamp))*texel*4.)*.5+.5;
  coord.z-=texel*.215;
  vec2 h=vec2(texel*2.95,texel*1.68);
  vec2 u=vec2(-h.y,h.x);
  vec2 d=.82*(h+u), b=.82*(h-u);
  return (texture(depthAtlas,coord)*2.+
    texture(depthAtlas,coord+vec3(h,0.))+
    texture(depthAtlas,coord-vec3(h,0.))+
    texture(depthAtlas,coord+vec3(u,0.))+
    texture(depthAtlas,coord-vec3(u,0.))+
    texture(depthAtlas,coord+vec3(d,0.))+
    texture(depthAtlas,coord-vec3(d,0.))+
    texture(depthAtlas,coord+vec3(b,0.))+
    texture(depthAtlas,coord-vec3(b,0.)))*.1;
}
void main(){
  float open=printInfo.y*reveal;
  float screen=step(1.5,roll.w)*open;
  float slot=mix(printInfo.x,3.,step(.5,roll.w)*printInfo.y);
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
  float title=float(!inner && (row==28.||row==43.));
  outside=max(outside,.73*title);

  float focus=max(open,max(outside,exposure));
  float fibre=grain(floor(st*vec2(808.,2432.)))-.5;
  float g=grain(gl_FragCoord.xy)-.5;
  // Diffuse warm skylight falls off rapidly under the next sheet. Light
  // transmitted through the cut fibres traces a very fine, uncoated edge.
  float scatter=exp(-nearEdge*36.);
  float contactShade=(1.-visibility)*(1.-focus);
  float occlusion=exp(-nearEdge*20.);
  float age=.5+.5*sin(k*13.+pos.x*2.+view.y*.17);
  float batch=sin(row*2.39996+.61);
  float golden=smoothstep(.12,.98,age+.052*batch);
  vec3 stock=mix(vec3(1.,.945,.84),vec3(1.,.81,.535),golden);
  vec3 shadow=mix(vec3(.265,.228,.201),vec3(.35,.235,.133),golden);
  float slope=dot(n,normalize(vec3(.58,.68,.39)));
  // Broad grazing light from a warm window, strongest on a curl.
  float veil=band(n.x-.29*n.y+.54*pos.x,-.4,.33)*(1.-facing);
  float wrap=.64+.29*key+.094*slope+.071*n.z;
  float brightness=mix(.112+.168*visibility,.97,.88*occlusion);
  float through=max(-dot(lamp,n),0.)*(.46+.54*visibility);
  // Cover sub-pixel cut edges continuously, including diagonal contours.
  float rim=1.-smoothstep(.0,clamp(fwidth(nearEdge)*.56,.0028,.016),nearEdge);
  float soft=band(pos.x+pos.y*.68,-.34,.42)+.52*band(slope,.66,.28);
  vec3 base=stock*(wrap*brightness+.076*scatter+.155*rim+.075*soft);
  base=mix(base,shadow*(.42+.41*occlusion)+stock*(.32*scatter+.105*rim+.045*soft),.69*contactShade);
  base+=stock*(.084+soft*.079)*scatter;
  base+=stock*(.09+.13*soft)*veil*occlusion;
  base*=.91+.12*smoothstep(-.8,.85,pos.z);
  base+=.011*batch+.02*fibre+.011*g;
  base*=1.-.065*contactShade*(1.-occlusion);
  base+=stock*through*(.024+.065*scatter);
  base=mix(base,mix(stock,vec3(1.,.965,.893),.76)*(.55+.35*visibility+.095*key),focus*.91);
  base=mix(base,vec3(.975,.966,.947)+.016*st.x+.018*fibre,open);
  float fold=st.y-.615+.025*st.x+.003*sin(st.x*14.);
  float crease=band(fold,.0035,.006)-band(fold,-.004,.007);
  base+=.010*crease+.006*sin(13.*st.x+23.*st.y);
  if(inner){
    float sideLight=band(pos.y-.29*pos.x,.12,.43);
    base+=stock*(.068+.107*soft+.058*sideLight)*(.58+.42*visibility)*(1.-focus);
  }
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
    vec3 text=texture(letterpress,vec3(clamp(h.x,.003,.997),(slot+clamp(h.y,.008,.989))/3.,4.),-.35).rgb;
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
    vec3 text=texture(letterpress,vec3(clamp(page.x,.003,.997),(slot+clamp(page.y,.01,.98))/3.,inner?3.:4.),-.35).rgb;
    ink=mix(ink,text,smoothstep(.03,.76,exposure)*(1.-smoothstep(.85,.96,page.y)));
  }
  vec3 ghost=texture(letterpress,vec3(1.-imprint.x,imprint.y,slot),1.25).rgb;
  float back=step(dot(normal,v),0.)*(1.-open)*(1.-title)*(1.-exposure);
  float opacity=mix(.94,inner?.64:.20,back);
  vec3 col=base*mix(vec3(1.),ink,opacity)*mix(vec3(1.),ghost,(.019+.061*through)*(1.-open));
  if(side>.5)col=stock*(.69+.14*key+.1*visibility);
  if(roll.w==1. && open>.5){
    float scan=st.y-fx.x*1.33+.14;
    col+=vec3(.10,.19,.15)*exp(-scan*scan*470.);
  }
  col=mix(col,ink,screen*.98);
  color=vec4(col*(1.-reveal*(1.-printInfo.y)*.79),1.);
}`;
