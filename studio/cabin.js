// Project each photograph onto a five-sided cabin. The inner rectangle is
// the rear wall in source pixels. Moving the eye shifts near and far edges
// by different amounts, with continuous UVs across the joins.
const rear = [[356,385,720,1097],[258,370,745,1102],[330,367,712,1170],[382,440,638,1022]];
export function cabin(canvas, photo, hint) {
  const gl = canvas.getContext("webgl",{alpha:false,antialias:true});
  if (!gl) return null;
  const program = gl.createProgram();
  function shader(type,code){
    const s=gl.createShader(type);
    gl.shaderSource(s,code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 position;
    uniform float eye;
    varying vec2 uv;
    void main(){
      uv=position.xy;
      float z=position.z;
      float scale=1.0/(1.0+z);
      float world=(uv.x-.5)/scale;
      gl_Position=vec4(2.0*((world-eye)*scale+eye*.72),1.0-2.0*uv.y,0.,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    uniform sampler2D picture;
    uniform vec4 rug;
    uniform float tone, floorTone;
    varying vec2 uv;
    void main(){
      vec3 c=texture2D(picture,uv).rgb;
      float y=(uv.y-rug.y)/(rug.w-rug.y);
      float halfWidth=mix(rug.x,rug.z,y);
      if(floorTone!=0.0 && y>0.0 && y<1.0 && abs(uv.x-.5)<halfWidth){
        float l=dot(c,vec3(.3,.6,.1));
        c=floorTone>0.0 ? vec3(.92,.87,.80)*(.66+.4*l) : vec3(.33,.31,.29)*(.3+.8*l);
        c+=.035*sin(uv.y*23.+uv.x*45.+sin(uv.x*77.));
      }
      if(tone>0.) c*=vec3(1.04,.99,.88);
      if(tone<0.) c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.24)*vec3(.95,1.02,1.16);
      gl_FragColor=vec4(c,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error("WebGL unavailable");
  gl.useProgram(program);
  canvas.width=1024; canvas.height=1536;
  gl.viewport(0,0,1024,1536);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const attr=gl.getAttribLocation(program,"position");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  let eye=0, start, current=-1;
  const loc=name=>gl.getUniformLocation(program,name);
  function draw(x=eye){
    eye=Math.max(-.26,Math.min(.26,x));
    gl.uniform1f(loc("eye"),eye);
    gl.drawArrays(gl.TRIANGLES,0,30);
  }
  canvas.onpointerdown=e=>{
    start=eye-e.clientX/canvas.clientWidth;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))draw(start+e.clientX/canvas.clientWidth)};
  canvas.onkeydown=e=>{
    if(e.key==="ArrowLeft") draw(eye-.06);
    if(e.key==="ArrowRight") draw(eye+.06);
    if(e.key==="Home") draw(0);
  };
  canvas.ondblclick=()=>draw(0);
  canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;photo.hidden=false;hint.textContent="Cabin preview"});
  return function render(i,light,floor){
    if(current!==i){
      const [l,t,r,b]=rear[i];
      const rect=(x,y,u,v,z)=>[[x,y],[u,y],[u,v],[x,v]].map(([a,b])=>[a/1024,b/1536,z]);
      const out=rect(-100,-20,1124,1556,0), inner=rect(l,t,r,b,1);
      const vertices=[];
      function quad(a,b,c,d){vertices.push(...a,...b,...c,...c,...d,...a)}
      quad(...inner);
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        quad(out[k],out[j],inner[j],inner[k]);
      }
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo);
      gl.uniform4f(loc("rug"),(r-l)/2048,b/1536,[.25,.31,.29,.24][i],[.888,.89,.908,.863][i]);
      current=i;
    }
    gl.uniform1f(loc("tone"),[0,1,-1][light]);
    gl.uniform1f(loc("floorTone"),[0,1,-1][floor]);
    draw();
    canvas.hidden=false;
    photo.hidden=true;
    hint.textContent="3D view · Drag left or right";
  };
}
