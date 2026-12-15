// Compact mesh and material pipeline. World axes: X forward, Y up, Z toward glass.
export const {sin,cos,PI,sqrt,min,max,abs}=Math, tau=2*PI
export const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(Math.hypot(...a)||1))
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],neg=a=>mul(a,-1)
export function rgb(c){if(Array.isArray(c))return c;let n=typeof c==='number'?c:parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255]}
export const mix=(a,b,t)=>add(mul(rgb(a),1-t),mul(rgb(b),t))
export const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
export function atlas(){
 const a=canvas(4096,4096),ctx=a.getContext('2d'),rects={}
 let x=0,y=0,line=0
 function paint(id,w,h,fn){
  if(rects[id])return rects[id]
  if(x+w+8>4096){x=0;y+=line;line=0}
  if(y+h+8>4096)throw Error('texture limit')
  const t=canvas(w,h),g=t.getContext('2d');fn(g,w,h)
  ctx.drawImage(t,x+4,y+4)
  rects[id]=[x+4.6,y+4.6,w-1.2,h-1.2].map(v=>v/4096)
  line=max(line,h+8);x+=w+8;return rects[id]
 }
 return {a,paint}
}
export function mesh(atlas,light){
 const groups=new Map()
 let current
 function group(id){if(!groups.has(id))groups.set(id,{id,vertices:[]});current=groups.get(id)}
 function face(points,c,n,uv=null,shine=.16,alpha=1,lit=true){
  const a=current.vertices
  const [x,y,w,h]=uv||[-1,-1,0,0],col=rgb(c)
  if(uv?.rotor){n=[x+w/2,y+h/2,0];shine=-1}
  const colors=lit?points.map(p=>light(p,n,col)):points.map(()=>col)
  for(let i of points.length===4?[0,1,2,0,2,3]:[0,1,2]){
   const b=colors[i],p=points[i]
   a.push(...p,b[0]/255,b[1]/255,b[2]/255,x+((i===2||i===1)?w:0),y+(i<2?h:0),...n,shine,alpha)
  }
 }
 function plane(p,w,h,u,v,...attrs){
  const a=mul(u,w/2),b=mul(v,h/2)
  const [c,...other]=attrs
  face([sub(sub(p,a),b),sub(add(p,a),b),add(add(p,a),b),add(sub(p,a),b)],c,cross(u,v),...other)
 }
 function box(p,w,h,d,c,b=0,shine=.15,axes=[X,Y,Z]){
  const dims=[w/2,h/2,d/2];b=min(...dims,b)
  for(let i=0;i<3;i++){
   const j=(i+1)%3,k=(i+2)%3
   for(const s of [-1,1]){
    const n=mul(axes[i],s),u=axes[j],v=mul(axes[k],s)
    plane(add(p,mul(n,dims[i])),2*(dims[j]-b),2*(dims[k]-b),u,v,c,null,shine)
    if(b)for(const t of [-1,1]){
     const m=mul(u,t),o=add(add(p,mul(n,dims[i]-b)),mul(m,dims[j]-b)),e=mul(v,dims[k]-b)
     const f=add(o,mul(n,b)),g=add(o,mul(m,b))
     face([sub(f,e),sub(g,e),add(g,e),add(f,e)],mix(c,0xc8d0ec,.115),unit(add(n,m)),null,.55)
     if(i===0)for(const r of [-1,1]){
      const l=mul(v,r),q=add(o,mul(e,r))
      face([n,m,l].map(dir=>add(q,mul(dir,b))),c,unit(add(add(n,m),l)))
     }
    }
   }
  }
 }
 function cylinder(p,r,h,c,u=X,v=Y,segments=32,edge=c){
  const n=cross(u,v),a=add(p,mul(n,h/2)),b=sub(p,mul(n,h/2))
  const f=i=>add(mul(u,r*cos(i*tau/segments)),mul(v,r*sin(i*tau/segments)))
  let last=f(0)
  for(let i=1;i<=segments;i++){
   const next=f(i)
   face([a,add(a,last),add(a,next)],c,n)
   face([b,add(b,last),add(b,next)],c,neg(n))
   face([add(b,last),add(b,next),add(a,next),add(a,last)],edge,unit(add(last,next)),null,.36)
   last=next
  }
 }
 function tube(path,r,c,sides=10,shine=.22){
  let prev,normal=abs(unit(sub(path[1],path[0]))[0])<.92?X:Z
  path.forEach((p,i)=>{
   const tangent=unit(sub(path[min(i+1,path.length-1)],path[max(i-1,0)]))
   const binormal=unit(cross(tangent,normal));normal=cross(binormal,tangent)
   const ns=Array.from({length:sides},(_,j)=>add(mul(normal,cos(j*tau/sides)),mul(binormal,sin(j*tau/sides))))
   const pts=ns.map(n=>add(p,mul(n,r)))
   if(prev)for(let j=0;j<sides;j++){
    const l=(j+1)%sides
    face([prev[j],prev[l],pts[l],pts[j]],c,unit(add(ns[j],ns[l])),null,shine)
   }
   prev=pts
  })
 }
 function finish(){for(let g of groups.values()){g.data=new Float32Array(g.vertices);delete g.vertices}
 return {groups,atlas:atlas.a}}
 return {group,box,plane,cylinder,tube,face,finish}
}
export function bezier(a,b,c,d,n=22){
 return Array.from({length:n+1},(_,i)=>{let t=i/n,s=1-t;return a.map((v,j)=>v*s*s*s+3*b[j]*t*s*s+3*c[j]*t*t*s+d[j]*t*t*t)})
}
export function camera(w,h,{yaw,pitch,center=O,span=760,zoom=1,distance=0}){
 const r=[cos(yaw),0,-sin(yaw)],f=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],u=cross(f,r),scale=min(h,w)/span*zoom,dist=max(distance,span*1.85)
 function project(pt){const p=sub(pt,center),z=dot(p,f),s=scale/(1-z/dist);return [w/2+s*dot(p,r),h/2-s*dot(p,u),z]}
 function unproject(x,y,pt){const z=dot(sub(pt,center),f),s=(1-z/dist)/scale;return add(add(mul(r,(x-w/2)*s),mul(u,(h/2-y)*s)),add(center,mul(f,z)))}
 return {r,u,f,center,scale,dist,project,unproject,w,h}
}
const identity=[1,0,0,0,1,0,0,0,1]
const vs=`precision highp float;
attribute vec3 pos,col,norm;
attribute vec2 uv,mat;
uniform vec3 r,u,f,center,offset;
uniform vec4 projection;uniform mat3 basis;
varying vec2 tex,rotor;varying vec4 color;varying float spec;
void main(){
 vec3 p=basis*pos+offset-center;vec3 normal=basis*norm;
 float z=dot(p,f);
 gl_Position=vec4(dot(p,r)*projection.x,dot(p,u)*projection.y,-z*projection.z,1.-z*projection.w);
 vec3 view=normalize(f/projection.w-p);
 vec3 ref=reflect(-view,normal);
 float a=pow(max(0.,dot(ref,vec3(-.48,.8,.36))),12.);
 float b=pow(max(0.,dot(ref,vec3(.67,.37,.64))),22.);
 rotor=mat.x<0.?norm.xy:vec2(-1.);
 spec=max(0.,mat.x)*(a*.61+b*.48+.14*pow(max(0.,1.-abs(dot(normal,view))),3.));
 color=vec4(col,mat.y);tex=uv;
}`
const fs=`precision highp float;
varying vec2 tex,rotor;varying vec4 color;varying float spec;
uniform sampler2D atlasSampler;uniform float fade;uniform vec2 spin;
void main(){
 vec2 q=tex;
 if(rotor.x>0.){
  vec2 delta=tex-rotor;
  float radius=length(delta);
  if(radius>.019 && radius<.054) q=rotor+mat2(spin.x,spin.y,-spin.y,spin.x)*delta;
 }
 vec4 t=tex.x<0.?vec4(1.):texture2D(atlasSampler,q);
 if(t.a<.035) discard;
 vec3 c=color.rgb*t.rgb+vec3(.8,.86,1.)*spec;
 gl_FragColor=vec4(c,t.a*color.a*fade);
}`
export function renderer(target,cpuOnly=false){
 if(cpuOnly)return software(target)
 const gl=target.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true})
 if(!gl)return software(target)
 const prog=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(prog,sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)
 const loc=Object.fromEntries('r u f center offset projection fade spin basis'.split(' ').map(k=>[k,gl.getUniformLocation(prog,k)]))
 const tx=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tx)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 const ext=gl.getExtension('EXT_texture_filter_anisotropic')
 if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4)
 const buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 let i=0
 for(const [key,n] of [['pos',3],['col',3],['uv',2],['norm',3],['mat',2]]){
  let a=gl.getAttribLocation(prog,key);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,52,i*4);i+=n
 }
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 function upload(m){
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.atlas);gl.generateMipmap(gl.TEXTURE_2D)
  let count=0;for(const g of m.groups.values()){g.start=count;count+=g.data.length/13}
  gl.bufferData(gl.ARRAY_BUFFER,count*52,gl.STATIC_DRAW)
  for(const g of m.groups.values())gl.bufferSubData(gl.ARRAY_BUFFER,g.start*52,g.data)
 }
 function render(cam,list,angle=0){
  gl.uniform2f(loc.spin,cos(angle),sin(angle))
  const {scale,dist,w,h}=cam
  gl.viewport(0,0,target.width,target.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  for(const n of ['r','u','f','center'])gl.uniform3fv(loc[n],cam[n])
  gl.uniform4f(loc.projection,scale*2/w,scale*2/h,1/(dist*.9),1/dist)
  for(const {g,offset=O,fade=1,matrix=identity} of list){
   gl.uniformMatrix3fv(loc.basis,false,matrix);gl.uniform3fv(loc.offset,offset);gl.uniform1f(loc.fade,fade)
   gl.drawArrays(gl.TRIANGLES,g.start,g.data.length/13)
  }
 }
 return {render,upload,gpu:true}
}
// Software rasterizer for devices without a WebGL context.
function software(target){
 const ctx=target.getContext('2d')
 let tex
 function upload(m){tex=m.atlas.getContext('2d').getImageData(0,0,4096,4096).data}
 function render(cam,list){
  const W=target.width,H=target.height,img=ctx.createImageData(W,H),pixels=img.data,depth=new Float32Array(W*H).fill(-1e6),sx=W/cam.w,sy=H/cam.h
  for(const {g,offset=O,fade=1,matrix=identity} of list){
   const v=g.data,cen=sub(cam.center,offset),a=new Float64Array(24)
   for(let i=0;i<v.length;i+=39){
    for(let j=0;j<3;j++){
     const base=i+j*13
     let x=v[base],y=v[base+1],z=v[base+2]
     if(matrix!==identity){
      const a=x,b=y,k=z
      x=matrix[0]*a+matrix[3]*b+matrix[6]*k
      y=matrix[1]*a+matrix[4]*b+matrix[7]*k
      z=matrix[2]*a+matrix[5]*b+matrix[8]*k
     }
     x-=cen[0];y-=cen[1];z-=cen[2]
     const d=x*cam.f[0]+y*cam.f[1]+z*cam.f[2],s=cam.scale/(1-d/cam.dist),k=j*8
     a[k]=W*.5+sx*s*(cam.r[0]*x+cam.r[1]*y+cam.r[2]*z)
     a[k+1]=H*.5-sy*s*(cam.u[0]*x+cam.u[1]*y+cam.u[2]*z)
     a[k+2]=1/(1-d/cam.dist)
     for(let l=3;l<8;l++)a[k+l]=v[base+l]
    }
    const x0=a[0],y0=a[1],bx=a[8]-x0,by=a[9]-y0,cx=a[16]-x0,cy=a[17]-y0,det=bx*cy-by*cx
    if(abs(det)<.001)continue
    const lowX=max(0,min(x0,a[8],a[16])|0),highX=min(W-1,max(x0,a[8],a[16])|0),lowY=max(0,min(y0,a[9],a[17])|0),highY=min(H-1,max(y0,a[9],a[17])|0)
    for(let y=lowY;y<=highY;y++)for(let x=lowX;x<=highX;x++){
     const dx=x+.5-x0,dy=y+.5-y0;let b=(dx*cy-dy*cx)/det,c=(dy*bx-dx*by)/det,u=1-b-c
     if(b<-.00001||c<-.00001||u<-.00001)continue
     const d=u*a[2]+b*a[10]+c*a[18],ii=y*W+x
     if(depth[ii]>=d)continue
     u*=a[2]/d;b*=a[10]/d;c*=a[18]/d
     const k=ii*4,uv=a[6]>=0,ti=uv?4*(((a[6]*u+a[14]*b+a[22]*c)*4096|0)+4096*((a[7]*u+a[15]*b+a[23]*c)*4096|0)):0
     const alpha=fade*v[i+12]*(uv?tex[ti+3]/255:1)
     if(alpha<.02)continue
     depth[ii]=d
     const src=pixels[k+3]*(1-alpha)/255,op=src+alpha
     for(let j=0;j<3;j++)pixels[k+j]=(pixels[k+j]*src+alpha*(uv?tex[ti+j]:255)*(a[3+j]*u+a[11+j]*b+a[19+j]*c))/op
     pixels[k+3]=255*op
    }
   }
  }
  ctx.putImageData(img,0,0)
 }
 return {render,upload,gpu:false}
}
