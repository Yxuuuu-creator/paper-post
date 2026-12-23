// Render the same camera and millimetre scale used by the CSS pages into one depth buffer.
function volumeRenderer(make){
 const cache=new Map(),surface=document.createElement('canvas');
 let gl=surface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false});
 const loc={};
 function start(){
  const vert=`#version 300 es
  precision highp float;
  layout(location=0)in vec3 point;
  layout(location=1)in vec3 normal;
  layout(location=2)in vec3 dye;
  layout(location=3)in float printed;
  uniform vec2 scale;
  uniform vec2 pan;
  uniform mat4 model;
  uniform float aspect;
  out vec3 N;
  out vec3 color;
  out vec3 local;
  out vec3 textureCoord;
  void main(){
    vec4 p=model*vec4(point,1.);
    gl_Position=vec4(p.x*scale.x,-p.y*scale.y,-p.z/1700.,1.-p.z/2370.);
    gl_Position.xy+=pan*gl_Position.w;
    N=normalize(mat3(model)*normal); color=dye;
    local=point;
    textureCoord=vec3(point.x/(100.*aspect)+.5,1.-point.y*.01,printed);
  }`;
  const frag=`#version 300 es
  precision highp float;
  in vec3 N;in vec3 color;in vec3 local;in vec3 textureCoord;
  uniform sampler2D picture;
  uniform float hit;
  out vec4 outColor;
  float noise(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
  void main(){
   vec4 art=texture(picture,textureCoord.xy);
   if(art.a<.36)discard;
   if(hit>0.){outColor=vec4(hit/255.,0.,0.,1.);return;}
   vec3 n=normalize(N);
   float light=dot(n,normalize(vec3(-.68,-.6,.83)));
   float grain=noise(gl_FragCoord.xy)-.5;
   vec3 paint=art.rgb*(.923+.135*light);
   if(textureCoord.z<-.5)paint*=vec3(.78,.79,.74);
   else if(textureCoord.z<.5)paint=vec3(.94,.87,.75);
   paint+=.028*grain;
   outColor=vec4(paint,1.);
  }`;
  const program=gl.createProgram();
  for(const [type,text] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,text);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.DITHER);
  for(const name of ['scale','model','hit','aspect','pan'])loc[name]=gl.getUniformLocation(program,name);
  loc.empty=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,loc.empty);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 }
 if(gl)try{start()}catch(e){console.warn(e);gl=null}
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;cache.clear()});
 function get(id,image){
  if(cache.has(id))return cache.get(id);
  if(!image.complete||!image.naturalWidth)return null;
  const m=make(id,image,!!gl);
  if(gl){
   m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao);
   m.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);
   for(let a=0;a<4;a++){
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,a===3?1:3,gl.FLOAT,false,40,a*12)
   }
   m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);
   {
    m.texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,m.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D)
   }
  }
  cache.set(id,m);return m
 }
 function trim(items){
  for(const [k,m] of cache)if(k.startsWith('data:')&&!items.some(p=>p.id===k)){
   if(gl){gl.deleteTexture(m.texture);gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib)}
   cache.delete(k)
  }
 }
 function render(canvas,items,images,camera,pick){
  const {width,height}=canvas;
  if(!width||!height)return;
  const {x,y,scale,tilt,yaw,p,dx=0,dy=0}=camera;
  if(gl){
   if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height}
   gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform2f(loc.pan,dx*2/width,-dy*2/height);
   gl.uniform2f(loc.scale,scale*2/width,scale*2/height);
  }
  const world=new DOMMatrix().translate(x,y,0).rotateAxisAngle(1,0,0,tilt).rotateAxisAngle(0,1,0,yaw);
  const cpu=gl?null:portable(canvas,scale,dx,dy);

  for(let j=0;j<items.length;j++){
   const item=items[j];
   if(item.mode&&item.mode!=='pop')continue;
   const mesh=get(item.id,images[j]);
   if(!mesh)continue;
   const progress=Math.min(1,Math.max(0,(p-.51-.045*(j%3))/.40));
   if(!progress)continue;
   const lift=progress*progress*(3-2*progress);
   const size=item.h/100;
   const mat=world.translate(item.x,-item.y*lift,item.z)
     .rotateAxisAngle(1,0,0,-(1-lift)*64+lift*6)
     .translate(0,-item.h*lift/2,0).rotateAxisAngle(0,0,1,item.a)
     .rotateAxisAngle(0,1,0,item.spin||0)
     .scale(size,-size*lift,size*lift).translate(0,-50,0);
   if(gl){
    gl.uniformMatrix4fv(loc.model,false,mat.toFloat32Array());
    gl.uniform1f(loc.hit,pick?j+1:0);
    gl.uniform1f(loc.aspect,item.r);
    gl.bindVertexArray(mesh.vao);gl.bindTexture(gl.TEXTURE_2D,mesh.texture||loc.empty);
    gl.drawElements(gl.TRIANGLES,mesh.i.length,gl.UNSIGNED_INT,0)
   }else cpu.put(mesh,mat.toFloat32Array(),j)
  }
  if(pick){
   const col=Math.floor(pick[0]*width),row=Math.floor(pick[1]*height);
   if(!gl)return cpu.hit(col,row);
   const px=new Uint8Array(4);
   gl.readPixels(col,height-1-row,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return px[0]-1
  }
  const c=canvas.getContext('2d');
  c.clearRect(0,0,width,height);
  if(gl)c.drawImage(surface,0,0);else cpu.flush(c)
 }
 // Software rasterisation for browser profiles without WebGL. Uses the same vertices and depth test.
 function portable(canvas,scale,dx,dy){
  const W=canvas.width,H=canvas.height,frame=new ImageData(W,H),pixels=frame.data;
  const z=new Float32Array(W*H).fill(-Infinity),owner=new Uint8Array(W*H);
  function put({v,i},m,id){
   const q=new Float32Array(v.length/10*6);
   for(let k=0,n=0;k<v.length;k+=10,n+=6){
    const x=v[k],y=v[k+1],h=v[k+2],d=m[2]*x+m[6]*y+m[10]*h+m[14],f=scale/(1-d/2370);
    q[n]=W*.5+dx+f*(m[0]*x+m[4]*y+m[8]*h+m[12]);q[n+1]=H*.5+dy+f*(m[1]*x+m[5]*y+m[9]*h+m[13]);q[n+2]=d;
    const a=v[k+3],b=v[k+4],c=v[k+5];
    const nx=m[0]*a+m[4]*b+m[8]*c,ny=m[1]*a+m[5]*b+m[9]*c,nz=m[2]*a+m[6]*b+m[10]*c;
    const light=255*(.91+.14*(-.4*nx-.7*ny+.59*nz)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1));
    q[n+3]=v[k+6]*light;q[n+4]=v[k+7]*light;q[n+5]=v[k+8]*light
   }
   for(let j=0;j<i.length;j+=3){
    const a=i[j]*6,b=i[j+1]*6,c=i[j+2]*6,ax=q[a],ay=q[a+1],bx=q[b],by=q[b+1],cx=q[c],cy=q[c+1];
    const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(W-1,Math.max(ax,bx,cx));
    const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bot=Math.min(H-1,Math.max(ay,by,cy));
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(!det)continue;
    for(let y=t;y<=bot;y++)for(let x=l;x<=r;x++){
     const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,w=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,k=1-u-w;
     if(u<0||w<0||k<0)continue;
     const d=u*q[a+2]+w*q[b+2]+k*q[c+2],n=y*W+x;
     if(d<z[n])continue;
     z[n]=d;owner[n]=id+1;
     for(let chan=0;chan<3;chan++)pixels[n*4+chan]=u*q[a+3+chan]+w*q[b+3+chan]+k*q[c+3+chan];
     pixels[n*4+3]=255
    }
   }
  }
  return {put,hit:(x,y)=>owner[y*W+x]-1,flush:ctx=>ctx.putImageData(frame,0,0)}
 }
 return {render,trim,accelerated:()=>Boolean(gl)}
}
