// A4 dimensions in millimetres. Coordinates span [-1,1] on each axis.
// The distance between successive sheets is independent of the caliper.
export const leafCount = 63;
export const stockGLSL = `
const float mm=.79/297.;
const vec3 halfSheet=vec3(297.,210.,.106)*mm;
// A small, coherent deflection of unsupported corners. Neighbours move
// together and the central axis stays registered as the paper flexes.
// Very small registration differences at the cut, fixed to each sheet.
vec2 trimEdge(vec2 uv) {
  float row=float(gl_InstanceID);
  vec2 lip=uv*uv;
  lip*=lip;
  return uv+.0011*lip*vec2(sin(uv.y*5.2+row*2.39),cos(uv.x*6.8+row*1.52));
}
uniform vec2 sway;
// Both free ends trail the turn of the stack. The binding does not move.
float drift(vec2 uv, float k){
  float limp=.5+.42*sin(k*8.3+1.1)+.08*sin(float(gl_InstanceID)*2.39);
  return mix(sway.x,sway.y,limp)*uv.x*abs(uv.x)*(1.+.22*uv.y);
}
float curl(vec2 uv, float k, float t) {
  float row=float(gl_InstanceID);
  float tip=pow(abs(uv.x),4.);
  float rim=pow(abs(uv.y),3.);
  return (.016*tip+.006*rim)*sin(.215*row+uv.y*2.+t*.67)
        +tip*rim*(.014*sin(k*7.8+uv.x*3.1+.45*t)+.0027*sin(row*1.14+t*.38))
        +.0015*tip*sin(uv.y*6.3+row*1.35+t*.74)
        +.002*rim*sin(row*.57+uv.x*5.-.59*t)
        +drift(uv,k);
}
`;
