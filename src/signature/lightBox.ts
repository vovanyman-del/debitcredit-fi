// A real second view, from a strip light high over the left shoulder.
// The depth pass follows the paper through every bend and drag.
export const lightCamera = `
const vec3 lamp=vec3(-.498,.664,.557763);
vec3 lightSpace(vec3 p){
  vec3 right=normalize(cross(vec3(0.,1.,0.),lamp));
  vec3 up=cross(lamp,right);
  return vec3(dot(right,p),dot(up,p),-dot(lamp,p))*.437;
}
`;

export function link(gl:WebGL2RenderingContext, vertex:string, fragment:string) {
  const program=gl.createProgram()!;
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'');
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'');
  return program;
}

export function depthPass(gl:WebGL2RenderingContext,vertex:string,resolution:number){
  const program=link(gl,vertex.replace('void main()', 'void compose()')+lightCamera+`
    void main(){compose();gl_Position=vec4(lightSpace(pos),1.);}
  `, '#version 300 es\n precision highp float; void main(){}');
  const target=gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.activeTexture(gl.TEXTURE1);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,resolution,resolution);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE0);
  return {
    program,ready,resolution,
    begin(){
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(0,0,resolution,resolution);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.45,3);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    },
    end(){
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    },
    dispose(){
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(target);
      gl.deleteProgram(program);
    }
  };
}
