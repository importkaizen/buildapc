import {viewList,begin,advance,verdict} from './motion.js'
import {guides} from './guides.js'
import {model} from './model.js'
import {renderer,camera,add,mul,sub,O,min,max} from './engine.js'
import {palettes,steps} from './data.js'
const $=s=>document.querySelector(s),clamp=(x,a,b)=>max(a,min(x,b)),lerp=(a,b,t)=>a+(b-a)*t
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
export function workbench(install,notify,feedback){
 let c=$('#scene');const b=$('#bloom'),ctx=b.getContext('2d'),overlay=$('#guides'),shade=$('#shadow'),stage=$('#studio')
 let draw
 try{draw=renderer(c)}
 catch{
  const clean=c.cloneNode(false);c.replaceWith(clean);c=clean
  draw=renderer(c,true)
 }
 const base={yaw:.64,pitch:.24,zoom:1,center:[0,-31,0],spread:0}
 let gesture=null,partial=0,handFrame=0,hints=true
 let inspected=null,parts,motor=0,fanFrame=0
 let cfg={...base},cam,scene,lit,partList,stageIdx,count,active,drag,raf,sig='',currentTween=null,spread=false,spinning=false,frameTime=0,queued=false
 function fans(enabled){
  cancelAnimationFrame(fanFrame)
  motor=0
  if(enabled&&draw.gpu&&!reduce.matches){
   const start=performance.now()
   let last=0
   function tick(now){
    fanFrame=requestAnimationFrame(tick)
    if(now-last<38||drag||currentTween||spinning)return
    motor=(now-start)*.0025;last=now;render()
   }
   fanFrame=requestAnimationFrame(tick)
  }
 }
 function inspect(k){
  inspected=k;spread=false;halt()
  const z=parts.case.dual?-30:-75,g=parts.gpu
  if(!k){cfg={...base};render();return}
  const [center,span,yaw,pitch]={
   cpu:[[-86,74,z+14],84,.4,.31],
   gpu:[[-215+g.len/2,-12-g.height/2,z+7+g.depth/2],g.len*1.47,.51,-.86],
   ram:[[-7,74,z+24],224,1.05,.56],
   ssd:[[-93,9,z+10],123,.4,.35],
   board:[[-89,0,z+6],487,-.36,.21],
   cool:parts.cool.air?[[-86,74,z+90],248,.86,.34]:[[0,124,z+55],parts.cool.rad+210,.42,-.48],
   psu:[parts.case.dual?[-134,6,-92]:[-137,-198,0],342,.72,parts.case.dual?-.41:-.47],
   case:[[0,-31,0],766,.61,.22]
  }[k]
  cfg={...base,yaw,pitch,center,span}
  render()
 }
 function target(){
  if(active){
   return {...base,...active.view,distance:1480}
  }
  if(spread)return {...base,yaw:-.63,pitch:.35,zoom:.52,center:[0,6,137],spread:1}
  return base
 }
 function update(state,p,initial=false){
  const prior=active;halt();clearMotion()
  if(inspected){cfg={...base};inspected=null}
  parts=p
  fans(state.stage===2&&state.boot)
  const mode=state.stage===1?6:state.light
  let key=state.ids.join('-')+'_'+mode
  if(key!==sig){
   const m=model(p,mode)
   draw.upload(m);scene=m.groups;m.atlas.width=1;sig=key
   lit=mode!==6
   stage.style.setProperty('--glow',palettes[mode][1])
  }
  count=state.n;stageIdx=state.stage;partList=steps(p)
  active=stageIdx===1?partList[count]:null
  hints=state.guides!==false
  if(stageIdx!==0)spread=false
  overlay.hidden=!active
  if(!prior&&active?.id==='release'&&!reduce.matches&&draw.gpu){
   cfg={...base,span:399,distance:1480,center:[-87,0,parts.case.dual?-30:-75],pitch:.26,yaw:.39}
   render();$('#ready').hidden=true;fly(target(),1100)
  }else if(initial||!prior||!active||prior.view.center.join()===active.view.center.join()&&prior.phase===active.phase){
   cfg={...target()};render();$('#ready').hidden=true
  }else fly(target())
 }
 function render(fast=false){
  if(!scene)return
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return
  let ratio=draw.gpu?min(2,max(1.45,devicePixelRatio),1950/max(w,h)):fast?min(1,470/max(w,h)):min(1.65,1510/max(w,h))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;b.width=Math.ceil(w*.48);b.height=Math.ceil(h*.48)}
  cam=camera(w,h,{span:h<420?874:h<650?793:760,...cfg})
  const motion=gesture||{t:partial}
  const list=viewList(scene,parts,partList,stageIdx===1?count:partList.length,cam,motion,inspected,cfg.spread)
  draw.render(cam,list,motor)
  guides(overlay,active,cam,motion.t||gesture?motion:null,hints,partial)
  const meter=$('#fraction')
  if(meter){meter.style.width=(100*motion.t)+'%';meter.style.background=active?.kind==='paste'&&motion.t>.8?'#ff906e':motion.t>.96?'#62deb5':'#b098ff'}
  const reading=$('#reading')
  if(reading)reading.textContent=Math.round(motion.t*100)+'%'
  b.hidden=!lit||fast&&!draw.gpu
  if(!b.hidden){ctx.clearRect(0,0,b.width,b.height);ctx.drawImage(c,0,0,b.width,b.height)}
  const [x,y]=cam.project([0,-254,0])
  shade.style.cssText='width:'+cam.scale*640+'px;left:'+x+'px;top:'+y+'px;opacity:'+(active||inspected||cfg.pitch<0||cfg.zoom>1.3?0:.93)
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;render(!!drag||!!gesture)})}}
 function animate(now){
  raf=0
  if(currentTween){
   let {start,stop,time,duration}=currentTween
   let t=clamp((now-time)/(reduce.matches?1:duration||(draw.gpu?480:340)),0,1)
   t=t*t*(3-2*t)
   for(const k of ['yaw','pitch','zoom','spread','span'])cfg[k]=lerp(start[k],stop[k],t)
   cfg.center=add(mul(start.center,1-t),mul(stop.center,t))
   if(t===1)currentTween=null
  }else if(spinning)cfg.yaw+=min(now-frameTime,60)*.00039
  frameTime=now
  render(!!currentTween||spinning)
  if(currentTween||spinning)raf=requestAnimationFrame(animate)
 }
 function fly(stop,duration){
  if(raf)cancelAnimationFrame(raf)
  spinning=false
  let start={...cfg,span:cfg.span||760};stop={...stop,span:stop.span||760};cfg.distance=1480;start.yaw-=Math.round((start.yaw-stop.yaw)/(Math.PI*2))*Math.PI*2
  currentTween={start,stop,duration,time:performance.now()}
  raf=requestAnimationFrame(animate)
 }
 function halt(){
  spinning=false;currentTween=null;cancelAnimationFrame(raf);raf=0
  $('#orbit')?.classList.remove('on')
 }
 function control(action){
  if(action==='hints'){hints=!hints;render();return}
  if(action==='orbit'){
   let was=spinning;halt();spinning=!was
   $('#orbit')?.classList.toggle('on',spinning)
   if(spinning)raf=requestAnimationFrame(animate);else render()
   return
  }
  halt()
  if(action==='spread'){spread=!spread;fly(target())}
  if(action==='reset'){if(inspected)inspect(inspected);else {spread=false;fly(target())}}
  if(action==='plus'||action==='minus'){cfg.zoom=clamp(cfg.zoom*(action==='plus'?1.19:.84),.34,3.5);render()}
 }
 const point=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const pointers=new Map()
 let distance=0
 function down(e){
  if(e.button>0||!cam)return
  const wrong=e.target.closest('[data-mismatch]')
  if(wrong&&active?.plug){
   e.preventDefault();feedback(115,.14)
   notify('Wrong lead. '+wrong.dataset.mismatch)
   return
  }
  const item=e.target.closest('#grab')
  if(!item&&e.target!==c||item&&!active||gesture)return
  e.preventDefault()
  if(currentTween&&active){
   halt();cfg={...target()};render()
  }else halt()
  const [x,y]=point(e)
  pointers.set(e.pointerId,[x,y])
  if(pointers.size===2){const [a,b]=pointers.values();distance=Math.hypot(...sub(a,b));c.setPointerCapture(e.pointerId);return}
  ;(item||c).setPointerCapture(e.pointerId)
  gesture=active?begin(active,cam,[x,y],!!item,partial):null
  if(gesture){
   gesture.pid=e.pointerId
   $('#studio').classList.add('handling')
   function tick(){
    if(!gesture)return
    const before=gesture.t
    advance(gesture,cam,gesture.xy)
    if(before!==gesture.t)schedule()
    if(gesture.t>=1&&!gesture.notified){
     gesture.notified=true
     if(active.kind!=='paste')feedback(590,.06)
    }
    handFrame=requestAnimationFrame(tick)
   }
   if(['pair','place','press','paste'].includes(active.kind))handFrame=requestAnimationFrame(tick)
   schedule();return
  }
  drag={x,y,yaw:cfg.yaw,pitch:cfg.pitch}
 }
 function move(e){
  if(!pointers.has(e.pointerId))return
  const [x,y]=point(e);pointers.set(e.pointerId,[x,y])
  if(gesture){
   if(gesture.pid!==e.pointerId)return
   const old=gesture.t
   advance(gesture,cam,[x,y])
   if(active.kind==='turn'&&Math.floor(old*8)<Math.floor(gesture.t*8))feedback(230,.035)
   schedule();return
  }
  if(!drag)return
  if(pointers.size===2){
   let [a,b]=pointers.values(),d=Math.hypot(...sub(a,b))
   cfg.zoom=clamp(cfg.zoom*d/max(distance,1),.34,3.5);distance=d
  }else{
   cfg.yaw=drag.yaw-.007*(x-drag.x);cfg.pitch=clamp(drag.pitch+.007*(y-drag.y),-1.48,1.48)
  }
  schedule()
 }
 function up(e){
  pointers.delete(e.pointerId)
  if(gesture&&gesture.pid===e.pointerId){
   const g=gesture
   cancelAnimationFrame(handFrame)
   $('#studio').classList.remove('handling')
   gesture=null;drag=null
   if(e.type==='pointercancel'){render();return}
   advance(g,cam,point(e))
   const error=verdict(g)
   if(error){
    if(g.a.kind==='turn'||g.a.kind==='orient')partial=g.t
    notify(error);render();return
   }
   partial=0;install(g.a.id);return
  }
  if(!drag)return
  if(pointers.size===1){
   const [x,y]=pointers.values().next().value;drag={x,y,yaw:cfg.yaw,pitch:cfg.pitch}
  }else drag=null
  render()
 }
 function clearMotion(){
  pointers.clear();cancelAnimationFrame(handFrame)
  gesture=null;partial=0;drag=null
  $('#studio').classList.remove('handling')
 }

 document.addEventListener('pointerdown',down)
 document.addEventListener('pointermove',move)
 document.addEventListener('pointerup',up)
 document.addEventListener('pointercancel',up)
 c.addEventListener('wheel',e=>{e.preventDefault();if(gesture)return;halt();cfg.zoom=clamp(cfg.zoom*Math.exp(-e.deltaY*.001),.34,3.5);schedule()},{passive:false})
 c.addEventListener('keydown',e=>{
  if(['+','=','-'].includes(e.key))control(e.key==='-'?'minus':'plus')
  else if(e.key.startsWith('Arrow')){
   e.preventDefault();halt()
   cfg.yaw+=e.key==='ArrowLeft'?.16:e.key==='ArrowRight'?-.16:0
   cfg.pitch=clamp(cfg.pitch+(e.key==='ArrowUp'?.14:e.key==='ArrowDown'?-.14:0),-1.48,1.48);schedule()
  }
 })
 new ResizeObserver(schedule).observe(stage)
 return {update,control,inspect,fans,halt,expanded:()=>spread,redraw:schedule,clearMotion}
}
