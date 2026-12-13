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
  if(roll.z>=0.){
    vec2 h=vec2(texel*2.50,texel*1.18);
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
  vec2 step0=vec2(texel*.97,texel*.47);
  vec2 step1=vec2(-step0.y,step0.x);
  return (texture(depthAtlas,coord)*1.6+
    texture(depthAtlas,coord+vec3(step0,0.))+
    texture(depthAtlas,coord-vec3(step0,0.))+
    texture(depthAtlas,coord+vec3(step1,0.))+
    texture(depthAtlas,coord-vec3(step1,0.)))/5.6;
}
void main(){
  float d=abs(separation);
  float exposed=riffle.y*(1.-smoothstep(.65,1.68,d));
  vec2 uv=uvw.xy;
  vec2 st=uv*.5+.5;
  float k=uvw.z;
  float open=printInfo.y*reveal;
  float screen=step(1.5,roll.w)*open;
  float slot=mix(printInfo.x,3.,step(.5,roll.w)*printInfo.y);
  float thermal=(1.-step(.4,printInfo.x))*(1.-screen);
  float nearEdge=min(1.-abs(uv.x),1.-abs(uv.y));
  vec3 v=normalize(vec3(0.,0.,5.88)-pos);
  vec3 n=normalize(side>.5?edge:normal);
  if(dot(n,v)<0.)n=-n;
  float facing=clamp(dot(n,v),0.,1.);
  float key=clamp(dot(lamp,n),0.,1.);
  vec3 r=reflect(-v,n);
  float contour=dot(r,vec3(-.6,.68,.39));
  float rim=dot(r,vec3(.3,-.93,-.2));
  float h=r.x+.25*r.z+pos.y*.34;
  float line=band(contour,.95,.09)+.82*band(h,-.44,.053)+.42*band(h,.28,.068);
  float glint=.56*band(contour,.86,.27)+.51*band(rim,.89,.16)+.44*band(h,-.38,.21)+line;
  float tint=.5+.5*sin(k*13.+pos.x*2.+view.y*.17);
  float g=grain(gl_FragCoord.xy)-.5;
  float fibre=grain(floor(st*vec2(460.,1760.)))-.5;
  float visibility=mix(contact(pos,n),1.,open);
  float lit=visibility*(.2+.8*key);
  vec3 gilt=mix(vec3(.72,.64,.53),vec3(1.,.705,.359),tint);
  float paper=step(0.,roll.z);
  vec3 col;
  if(side>.5){
    float flash=glint*.58+.76*band(h,.5,.26)+1.2*band(h,-.54,.21)+.59*band(rim,.46,.34);
    col=1.-exp(-gilt*(.28+.40*lit+1.35*flash)*(.71+.29*visibility));
    col+=vec3(.07,.08,.096)*min(1.,flash);
    col=mix(col,vec3(1.,.925,.792)*(.706+.11*key+.19*visibility+.056*min(1.,flash)),paper);
  }else{
    float rimWidth=max(fwidth(nearEdge)*.6,.0019);
    float bevel=1.-smoothstep(.0,rimWidth,nearEdge);
    float outside=smoothstep(.949,1.,abs(k-.5)*2.);
    float i=floor(k*(flow.x-1.)+.5);
    // These three sheets sit at the gaps in the fan. Keep the same print
    // under the cursor throughout the riffle, even as the light changes.
    float cover=paper*float(i==16.||i==38.||i==58.);
    float headWeight=cover*(1.-smoothstep(.0,.54,roll.y));
    outside=max(outside,cover*.99*(1.-roll.y));
    outside=max(outside,exposed*(.44+.38*visibility));
    float edgeLight=exp(-nearEdge*mix(14.,21.,roll.y));
    float bounce=mix(.054+.35*edgeLight,.21+.275*edgeLight,paper)+.068*roll.y;
    float ambient=mix(bounce,.99,outside);
    float transmit=mix(.137,.063,paper)*max(0.,dot(-n,lamp));
    float room=mix(ambient,.83,visibility*.31);
    // The falloff depends on the distance from the open edge to the spine.
    // Paper reflects diffuse light back into the pocket between two pages.
    float foldDepth=1.-exp(-4.4*nearEdge);
    float cavity=paper*(1.-open)*(1.-visibility)*foldDepth;
    float faceLight=room*(.72+.1*n.y+.09*n.z+transmit)+.18*lit;
    float turn=smoothstep(.17,.8,facing)*roll.y;
    float focus=max(max(turn*outside,open),exposed*.41);
    vec3 sheet=mix(mix(vec3(.99,.901,.753),vec3(1.,.959,.857),paper),vec3(1.,.985,.942),focus);
    sheet*=mix(mix(vec3(.95,.86,.745),vec3(.99,.93,.845),paper),vec3(1.),.29+.71*max(visibility,focus));
    vec3 base=sheet*mix(faceLight,.95+.036*uv.y,.95*open);
    base+=paper*vec3(.103,.086,.061)*(1.-outside)*(.8+.20*key);
    float falloff=.91+.085*smoothstep(-1.,1.,pos.z);
    base*=mix(falloff,1.,focus);
    base+=paper*vec3(.077,.071,.061)*outside*(1.-focus);
    float softSpecular=(.06+.55*pow(1.-facing,2.))*glint;
    softSpecular*=mix(1.,.32,paper);
    base+=gilt*softSpecular*(.34+.66*visibility)*(1.-open);
    base*=1.-mix(.21,.045,paper)*(1.-outside)*(1.-roll.y);
    base=mix(base,vec3(.984,.971,.947)*(.85+.093*key+.048*uv.x-.044*uv.y),.56*focus*(1.-open));
    // Warm transmitted light at the cut edge and a matte, fibrous face.
    base+=paper*vec3(.092,.066,.038)*edgeLight*(1.-outside);
    base*=1.-cavity*(.46-.18*outside);
    base*=1.+paper*.036*sin(2.84*i+.76)*(1.-open);
    base+=paper*vec3(.052,.058,.068)*(.6+.4*visibility)*(1.-open);
    base+=paper*.031*vec3(1.,.992,.952)*(1.-facing)*visibility*(1.-open);
    base+=bevel*mix(1.,.11,paper)*gilt*(.245+.14*key)*(1.-open);
    base+=thermal*.011*sin(st.y*804.);
    // Paper curl, cross grain and a shallow crease catch the grazing light.
    float fold=st.y-.615+.025*st.x+.003*sin(st.x*14.);
    float crease=band(fold,.0035,.006)-band(fold,-.004,.007);
    float ripple=sin(st.x*17.+sin(st.y*13.))*.53+sin(st.y*26.+st.x*9.)*.29;
    base+=max(open,.5*focus)*(thermal*.028+.014)*(crease*1.36+ripple);
    vec3 ink=texture(letterpress,vec3(st,slot),-.34).rgb;
    if(exposed>.01 && cover<.5){
      vec2 axis=abs(riffle.z)>abs(riffle.w)?vec2(sign(riffle.z),0.):vec2(0.,sign(riffle.w));
      vec2 page=vec2(dot(sheetUV,vec2(-axis.y,axis.x)),-dot(sheetUV,axis))*.5+.5;
      if(determinant(mat2(dFdx(page),dFdy(page)))>0.)page.x=1.-page.x;
      vec2 gx=vec2(dFdx(page.x),dFdy(page.x));
      vec2 gy=vec2(dFdx(page.y),dFdy(page.y));
      float skew=dot(gx,gy)/max(1.e-9,dot(gy,gy));
      page.x-=clamp(skew,-.70,.70)*page.y*(1.-smoothstep(.0,.45,page.y));
      page.y*=.53;
      vec3 header=texture(letterpress,vec3(page,slot),-1.05).rgb;
      ink=mix(ink,header,smoothstep(.04,.67,exposed));
    }
    if(cover>.5){
      vec2 page=vec2(sheetUV.x,-sheetUV.y)*.5+.5;
      if(determinant(mat2(dFdx(page),dFdy(page)))>0.)page.x=1.-page.x;
      float type=i==16. ? 0. : i==38. ? 1. : 2.;
      vec2 gX=vec2(dFdx(page.x),dFdy(page.x)),gY=vec2(dFdx(page.y),dFdy(page.y));
      float slant=clamp(dot(gX,gY)/max(1.e-9,dot(gY,gY)),-.71,.71);
      page.x-=slant*(page.y-.16)*.36;
      if(i==58.)page.x+=.049*smoothstep(.35,.91,page.x);
      if(i==38.)page.x+=.184*smoothstep(.35,.91,page.x);
      if(i==16.)page.x=(page.x-.265)*.85;
      page.y=page.y*(i==58. ? 1.52 : 1.18)-(i==16. ? .07 : i==38. ? .155 : .018);
      vec3 head=texture(letterpress,vec3(clamp(page.x,.01,.99),(type+clamp(page.y,.01,.98))/3.,4.),-.84).rgb;
      ink=mix(ink,head,(1.-smoothstep(.85,1.,page.y))*headWeight);
    }
    vec3 printThrough=texture(letterpress,vec3(1.-st.x,st.y,mod(slot+1.,3.)),1.).rgb;
    base*=mix(vec3(1.),printThrough,.028*(1.-thermal)*(1.-screen));
    col=base*mix(vec3(1.),ink,clamp(.65+.26*turn+.09*open+.34*exposed,.65,.985));
    col=mix(col,base*ink,headWeight);
    col+=.022*fibre+.006*sin(uv.y*731.);
    if(roll.w==1. && open>.5){
      float scan=st.y-fx.x*1.33+.14;
      col+=vec3(.10,.19,.15)*exp(-scan*scan*470.);
    }
    col=mix(col,ink,screen*.95);
  }
  col+=g*.025;
  color=vec4(col*(1.-reveal*(1.-printInfo.y)*.79),1.);
}`;
