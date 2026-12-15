import {O,add,sub,mul,cos,sin,PI,min,max,abs,tau} from './engine.js'
import {layout} from './mechanics.js'
const clamp=t=>max(0,min(1,t))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const spin=(axis,r)=>{
 const c=cos(r),s=sin(r)
 return axis===0?[1,0,0,0,c,s,0,-s,c]:axis===1?[c,0,-s,0,1,0,s,0,c]:[c,s,0,-s,c,0,0,0,1]
}
const apply=(m,[x,y,z])=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z]
function rotate(entry,pivot,axis,angle,scale=1){
 const matrix=spin(axis,angle).map(n=>n*scale)
 entry.matrix=matrix;entry.offset=add(entry.offset,sub(pivot,apply(matrix,pivot)))
}
export function viewList(scene,p,ops,count,cam,gesture={},isolated=null,spread=0){
 const kit=layout(p),{P,z,pga,amd,air}=kit,active=ops[count],id=active?.id
 const index=new Map(ops.map((op,i)=>[op.id,i]))
 const val=k=>!index.has(k)?0:index.get(k)<count?1:id===k?(gesture.t||0):0
 const done=k=>index.get(k)<count
 const boardIn=done('board'),inCase=count>=index.get(kit.d?'hex2':'psu')
 const prewire=active?.phase==='PSU cabling'
 const boardVisible=!prewire&&(!inCase||boardIn||id==='board'&&gesture.hover)
 const caseVisible=!prewire&&inCase&&!isolated||isolated==='case'
 const list=[],stage=active?.part
 const mechanism={lever:1,cap:1,lid:1,catch:1,retainer:1,shield0:1,shield1:1,shield:1,ramTop:1,ramBase:1,ram2Top:1,ram2Base:1}
 const bucket=k=>k==='ram2'?'ram':k==='fans'||k==='rad'||k==='hoses'||/^cold\d/.test(k)?'cool':mechanism[k]?'board':/^hex\d|^cover\d|^slot\d|^back$|^glass$|^front$/.test(k)?'case':k
 const wireIds=new Set([...kit.cables.map(c=>c[0]),...kit.gpuLeads.map((v,i)=>'power'+i)])
 const shifts={board:[0,12,256],cpu:[-70,65,400],ssd:[-80,-20,390],cool:[-50,222,450],gpu:[-65,-70,451],ram:[48,32,390],ram2:[68,32,390],psu:[-216,-50,-210]}
 const grouped=new Set(['board','cpu','ram','ram2','ssd','plate','bars','paste','cool','fans','shield','retainer','cap','lid','lever','catch'])
 const loose=k=>stage===k&&!!gesture.hover
 const present=k=>done(k)||loose(k)
 const entry=(name,offset=O,fade=1)=>{
  if(!scene.has(name))return null
  const o={g:scene.get(name),offset,fade};list.push(o);return o
 }
 const turn=(k,op,pivot,axis=2,base=O,drop=[0,0,5],reverse=false)=>{
  const t=val(op)
  if(!reverse&&!t&&id!==op)return
  if(reverse&&done(op))return
  const g=entry(k,add(base,mul(drop,reverse?t:1-t)))
  if(g&&id===op)rotate(g,pivot,axis,(reverse?1:-1)*t*active.turns*tau)
 }
 const lift=val('lift')-val('lower'),open=val('open')-val('close')
 for(const [k] of scene){
  const b=bucket(k),n=Number(k.match(/\d+$/)?.[0])
  const belongs=grouped.has(k)||mechanism[k]||/^(bracket|stock|post|bar|cold)\d/.test(k)
  if(isolated){
   if(b!==isolated||k==='cap'||(isolated==='board'&&['shield','shield0','shield1','retainer'].includes(k)))continue
   if(isolated==='case'&&/^cover|^slot/.test(k)){entry(k);continue}
   entry(k);continue
  }
  if(prewire&&k!=='psu'&&!k.startsWith('loom'))continue
  if(k.startsWith('loom')){
   if(spread>.01||!prewire&&!present('psu'))continue
   if(loose(k))entry(k,gesture.offset)
   else if(done(k))entry(k,add(loose('psu')?gesture.offset:O,[8*(1-val(k+'Lock')),0,0]))
   continue
  }
  if(prewire&&k==='psu'){entry(k);continue}
  if(spread>.01){
   if(wireIds.has(k)||['glass','back','bars','paste','plate'].includes(k)||/^(bar|post|roof|board|psuBolt|gpuBolt)\d/.test(k))continue
  }
  if((k==='case'||k==='front'||/^cover|^slot|^hex/.test(k))&&!caseVisible)continue
  if(belongs&&!boardVisible&&!(k==='cpu'&&id==='rotate'))continue
  const slideOrigin=stage==='board'&&belongs&&gesture.hover?gesture.offset:O
  const offset=add(slideOrigin||O,mul(shifts[k]||shifts[b]||O,spread))
  const put=(extra=O,fade=1)=>entry(k,add(offset,extra),fade)
  if(k==='board'||k==='case'||k==='front'){put();continue}
  if(k==='lever'){
   const o=put([5*(val('release')-val('lock')),0,0])
   rotate(o,P(-54,104,14),0,-lift*1.65);continue
  }
  if(k==='lid'||k==='cap'){
   if(k==='cap'&&(done('lower')||val('lower')>.86))continue
   rotate(put(),P(-86,100,15),0,-open*1.87);continue
  }
  if(k==='cpu'){
   if(id==='rotate'||id==='cpu'){
    const start=id==='rotate'?active.at:active.source
    const o=put(gesture.offset||sub(start,kit.cpu))
    rotate(o,kit.cpu,2,(1-val('rotate'))*PI/2)
   }else if(done(k))put()
   continue
  }
  if(/^ram2?(Top|Base)$/.test(k)){
   const top=k.endsWith('Top'),r=k.includes('2')?'ram2':'ram',t=val(k)*(1-val(r+'Press'))
   const x=r==='ram'?-18:4
   rotate(put(),P(x,top?145:3,11),0,(top?-1:1)*t*1.25)
   continue
  }
  if(k==='ram'||k==='ram2'){
   if(loose(k))put(gesture.offset)
   else if(done(k))put([0,0,8*(1-val(k+'Press'))])
   continue
  }
  if(k==='shield'||k==='shield0'||k==='shield1'){
   const base=k==='shield',was=!done('uncover'),now=present('shield')
   if(!was&&!now&&id!=='film')continue
   let extra=loose('shield')?gesture.offset:id==='film'?[0,0,18]:was?[0,0,34*val('uncover')]:O
   if(!base){
    const op=(was?'loose':'tight')+n,t=val(op)
    const o=put(add(extra,[0,0,4*(was?t:1-t)]))
    if(id===op)rotate(o,P(n?-40:-149,9,19),2,(was?1:-1)*t*tau)
   }else put(extra)
   continue
  }
  if(k==='liner'){if(id==='film')put([val('film')*85,0,14*val('film')]);continue}
  if(k==='ssd'){
   if(present(k)){
    const o=put(loose(k)?gesture.offset:O)
    rotate(o,P(-53,9,9),1,(1-val('flat'))*PI/6)
   }
   continue
  }
  if(k==='retainer'){
   if(kit.clip)rotate(put(),P(-134,9,13),2,(val('clipOpen')-val('secure'))*PI/2)
   else turn(k,done('ssdOut')?'secure':'ssdOut',P(-134,9,13),2,offset,[0,0,6],!done('ssdOut'))
   continue
  }
  if(k==='sataEnd'){if(done('cool')&&spread<.01)put();continue}
  if(k==='plate'){if(!amd&&present(k))put(loose(k)?gesture.offset:O);continue}
  if(/^bracket/.test(k)){if(amd&&!done(k))put([0,0,val(k)*38]);continue}
  if(/^stock/.test(k)){if(amd)turn(k,k,kit.posts[n],2,offset,[0,0,8],true);continue}
  if(/^post|^bar\d/.test(k)){if(index.has(k))turn(k,k,kit.posts[n],2,offset);continue}
  if(k==='coldplate'||k==='protector'){if(id==='peel')put(k==='protector'?[val('peel')*70,0,val('peel')*12]:O);continue}
  if(k==='paste'){if(val(k)>0&&!done('cool'))rotate(put(),P(-86,74,17),2,0,max(.01,Math.sqrt(val(k))));continue}
  if(k==='cool'||k==='hoses'||k==='fans'||k==='bars'||k==='rad'){
   const op=k==='hoses'?'cool':k
   if(present(op)){
    const access=air&&(k==='cool'||k==='fans')&&/^(cold|board\d|eps|fan)/.test(id||'')
    const fade=access?.16:1
    if(fade===1)put(loose(op)?gesture.offset:O)
    else put(O,fade)
   }
   continue
  }
  if(/^cold\d/.test(k)){
   const op='cold0'+n,op2='cold1'+n,at=ops[index.get(op)]?.at
   if(at&&present('cool')){
    const t=val(op)+val(op2)
    const o=put(add(loose('cool')?gesture.offset:O,[0,0,(2-t)*3]))
    rotate(o,at,2,-t*tau*.75)
   }
   continue
  }
  if(/^hex/.test(k)){
   if(!index.has(k))put()
   else if(present(k)){
    const o=put(loose(k)?gesture.offset:[0,0,5*(1-val('hexSeat'+n))])
    if(id==='hexSeat'+n)rotate(o,kit.holes[n],2,-val(id)*tau)
   }
   continue
  }
  if(/^board\d/.test(k)){turn(k,k,kit.holes[n]);continue}
  if(/^roof/.test(k)){turn(k,k,kit.rad[n],1,O,[0,6,0]);continue}
  if(/^psuBolt/.test(k)){turn(k,'rear'+n,kit.rear[n],0,O,[-7,0,0]);continue}
  if(/^slot/.test(k)){turn(k,k,kit.covers[n],0,O,[7,0,0],true);continue}
  if(/^cover/.test(k)){if(!done('remove'+n))put([65*val('remove'+n),0,0]);continue}
  if(k==='catch'){rotate(put(),P(-65,-20,12),1,(val('pcie')-val('gpuPress'))*.9);continue}
  if(/^gpuBolt/.test(k)){turn(k,k,kit.covers[n],0,O,[7,0,0]);continue}
  if(!present(k))continue
  if(loose(k))put(gesture.offset)
  else if(wireIds.has(k))put([0,0,8*(1-val(k.startsWith('power')?'powerSeat'+n:k+'Lock'))])
  else if(k==='gpu')put([0,0,10*(1-val('gpuPress'))])
  else put()
 }
 list.sort((a,b)=>drawRank(a)-drawRank(b))
 function drawRank(o){return o.fade<1?3:o.g.id==='glass'?2:o.g.id==='front'?1:0}
 return list
}
// The same projected anchors are used for the guides and hit tests.
export function targets(a,cam){
 const point=cam.project(a.at),source=a.source?cam.project(a.source):point
 const radius=max(26,min(44,min(cam.w,cam.h)*.067))
 const reach=max(46,min(98,min(cam.w,cam.h)*.155))
 const other=a.other?cam.project(a.other):a.dir?[point[0]+a.dir[0]*reach,point[1]+a.dir[1]*reach]:null
 return {point,source,radius,reach,other}
}
export function begin(a,cam,xy,item,last=0,now=performance.now()){
 const {point,source,radius,reach,other}=targets(a,cam)
 let start=source,end=other
 if(a.kind==='place'){
  if(a.source?dist(xy,source)>max(28,24*cam.scale):!item)return
 }else if(a.kind==='pair'){
  if(dist(xy,other)<dist(xy,point)){start=other;end=point}
  if(dist(xy,start)>radius)return
 }else if(dist(xy,point)>radius*(a.kind==='turn'?1.65:a.kind==='orient'?2:1))return
 const angle=Math.atan2(xy[1]-point[1],xy[0]-point[0])
 return {a,start,end,point,xy,origin:xy,t:last,radius,reach,began:now,angle:dist(xy,point)>10?angle:null,held:null,settled:null,hover:false,moved:0,contact:false}
}
export function advance(g,cam,xy,now=performance.now()){
 const {a,start,end,point,radius}=g,x=xy[0],y=xy[1]
 g.moved+=dist(xy,g.xy);g.xy=xy
 if(a.kind==='place'){
  const near=dist(xy,point)<=max(14,min(49,(a.precision||21)*cam.scale))
  g.hover=true
  if(near){
   g.settled??=now
   g.t=clamp((now-g.settled)/270)
  }else {g.settled=null;g.t=0}
  const normal=mul(cam.f,(1-g.t)*(a.id==='cpu'?24:35))
  const target=add(a.at,normal)
  g.offset=near?normal:sub(cam.unproject(x,y,target),a.at)
  if(a.id.startsWith("loom")&&near)g.offset=[22*(1-g.t),0,0]
  if(a.axis&&near&&g.t<1)g.offset=[-16*(1-g.t),0,0]
  g.contact=near
 }else if(a.kind==='slide'){
  const delta=sub(end,start),dx=x-g.origin[0],dy=y-g.origin[1]
  g.t=clamp((dx*delta[0]+dy*delta[1])/(delta[0]**2+delta[1]**2))
  if(abs(dx*delta[1]-dy*delta[0])>g.reach**2*.72)g.t=min(g.t,.55)
 }else if(a.kind==='pair'){
  if(dist(xy,end)<radius){
   g.held??=now;g.t=clamp((now-g.held)/a.ms)
  }else{g.held=null;g.t=0}
 }else if(a.kind==='turn'||a.kind==='orient'){
  const d=dist(xy,point),angle=Math.atan2(y-point[1],x-point[0])
  if(d>10&&d<radius*3.6&&g.angle!==null){
   let diff=Math.atan2(sin(angle-g.angle),cos(angle-g.angle))*a.sign
   if(abs(diff)<1.1){g.t=clamp(g.t+diff/(tau*a.turns));g.reverse=diff<-.07}
  }
  g.angle=d>10&&d<radius*3.6?angle:null
 }else{
  const inPlace=dist(xy,point)<(a.kind==='paste'?radius*.65:radius)
  if(!inPlace){g.began=null;g.t=0}
  else{g.began??=now;g.t=clamp((now-g.began)/a.ms)}
 }
 return g
}
export function verdict(g){
 const {a,t}=g
 if(a.kind==='paste')return t<.5?'Too little paste. Hold until the meter enters green.':t>.8?'Too much paste. The surface has been cleaned. Try a shorter squeeze.':''
 if(a.kind==='place')return !g.contact?'Line up the part with the marked contact point.':t<.93?'Keep the part steady over the mount until the ring fills.':''
 if(a.kind==='pair'&&t<.96)return 'Drag between the two ends and keep holding until both latches engage.'
 if(a.kind==='turn'||a.kind==='orient')return t<.985?(g.reverse?'Turn the other way.':t>0?'Turn again to finish. Your progress is retained.':'Trace a circle around the center of the ring.'):''
 if(a.kind==='slide'&&t<.91)return 'Start on the ring and follow the guide to the end.'
 return t<.91?'Keep steady pressure until the ring fills.':''
}
