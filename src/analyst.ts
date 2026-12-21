// Only the portrait patch is animated. The rug, chair and desk remain stationary.
export function portrait(root: HTMLElement, ending = false) {
  const img = root.querySelector("img")!,
    canvas = root.querySelector("canvas")!;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
  });
  if (!gl) return null;
  canvas.width = ending ? 800 : 560;
  canvas.height = ending ? 800 : 506;
  const program = gl.createProgram()!;
  function attach(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  attach(
    gl.VERTEX_SHADER,
    `#version 300 es
 out vec2 pt;
 void main(){
 vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 pt=vec2(xy.x,1.-xy.y)*${ending ? "vec2(1254.)" : "vec2(560.,506.)+vec2(512.,0.)"};
 gl_Position=vec4(xy*2.-1.,0.,1.);
 }`,
  );
  attach(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 in vec2 pt;
 out vec4 color;
 uniform sampler2D scene;
 uniform vec4 pose;
 float zone(vec2 p,vec2 center,vec2 radius){
 return 1.-smoothstep(.25,1.,length((p-center)/radius));
 }
 void main(){
 vec2 p=pt;
 float t=pose.x;
 float breath=pose.y;
 float glance=pose.z;
 float typing=pose.w;
 ${
   ending
     ? `
 // She holds her hand above the floor, then dips to meet the cat.
 float bow=zone(p,vec2(618.,209.),vec2(359.,426.));
 vec2 neck=p-vec2(708.,369.);
 p+=vec2(neck.y,-neck.x)*(-.07*glance+.011*sin(t*1.28))*bow;
 p.y+=breath*(3.*bow+4.*zone(p,vec2(820.,339.),vec2(244.,236.)));
 p.x+=sin(t*2.16-.008*p.y)*3.2*zone(p,vec2(478.,365.),vec2(98.,247.));
 float hand=1.-smoothstep(0.,624.,length(p-vec2(48.,1052.)));
 p.y+=hand*(54.*(1.-glance)+3.*sin(2.9*t));
 p.x+=hand*(11.*(1.-glance)+4.*sin(2.2*t));
 float blink=1.-smoothstep(.016,.106,abs(mod(t+.32*sin(t*1.24),4.6)-2.6));
 float eyes=zone(p,vec2(515.,261.),vec2(16.,10.))+zone(p,vec2(572.,254.),vec2(23.,13.));
 p.y+=eyes*blink*clamp((p.y-258.+.12*(p.x-544.))*4.,-8.,8.);
 color=texture(scene,p/1254.);`
     : `
 float crown=zone(p,vec2(850.,122.),vec2(211.,265.));
 vec2 neck=p-vec2(859.,217.);
 p+=vec2(neck.y,-neck.x)*(-.115*glance+.016*sin(t*1.36)+.018*(1.-typing))*crown;
 p.x+=crown*(4.*sin(.92*t)+3.*(1.-typing));
 p.y+=breath*(3.1*crown+3.4*zone(p,vec2(875.,280.),vec2(148.,141.)));
 p.x+=sin(t*2.1-.009*p.y)*2.4*zone(p,vec2(971.,249.),vec2(53.,166.));
 p.y+=typing*(sin(27.*t)*3.*zone(p,vec2(589.,426.),vec2(49.,27.))+sin(21.*t)*3.6*zone(p,vec2(689.,431.),vec2(61.,26.)));
 p.y+=typing*sin(6.*t)*1.6*zone(p,vec2(767.,439.),vec2(125.,53.));
 float blink=1.-smoothstep(.013,.092,abs(mod(t+.38*sin(t*1.8),4.38)-2.1));
 for(int i=0;i<2;i++){
 vec2 eye=i==0?vec2(781.,132.):vec2(819.,130.);
 float mask=zone(p,eye,vec2(i==0?10.:17.,10.));
 p.y+=mask*blink*clamp((p.y-eye.y-1.)*5.,-6.,6.);
 p.y-=glance*mask*2.65;
 p.x+=mask*(1.55*sin(t*1.6)+.85*sin(t*3.2)-glance*3.);
 }
 color=texture(scene,p/vec2(1536.,1024.));`
 }
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const uni = gl.getUniformLocation(program, "pose"),
    tex = gl.createTexture();
  let ready = false,
    alive = true,
    last = -1,
    nod = 0;
  const reset = () => {
    ready = false;
    root.classList.remove("live");
  };
  canvas.addEventListener("webglcontextlost", reset);
  void img
    .decode()
    .then(() => {
      if (!alive) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      ready = true;
    })
    .catch(reset);
  return {
    draw(t: number, awake: boolean) {
      if (!ready || t - last < 0.015) return;
      const dt = Math.min(0.05, t - last);
      last = t;
      nod += ((awake ? 1 : 0) - nod) * -Math.expm1(-dt * (ending ? 6 : 8));
      gl.uniform4f(
        uni,
        t,
        Math.sin(t * 2.06),
        nod,
        (1 - nod) *
          Math.min(
            1,
            Math.max(0, Math.sin(t * 1.7 + 0.7 * Math.sin(t * 0.83)) * 3 + 1),
          ),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.classList.add("live");
    },
    destroy() {
      alive = false;
      reset();
      canvas.removeEventListener("webglcontextlost", reset);
      gl.deleteTexture(tex);
      gl.deleteProgram(program);
    },
  };
}
