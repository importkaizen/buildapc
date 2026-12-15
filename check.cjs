const assert=require('node:assert/strict'),fs=require('node:fs')
const {keys,fromIds,catalog,presets,steps,issues,load}=require('./dist/data.js')
const {camera,add,sub}=require('./dist/engine.js')
const {ready}=require('./dist/data.js')
const empty=fromIds(keys.map(()=>null))
assert(!ready(empty));assert.equal(load(empty),0)
assert.equal(require('./dist/data.js').total(empty),0)
assert.equal(issues(empty).length,0)
let cases=0
for(const k of keys)for(let item of catalog[k]){
 assert(!issues({...empty,[k]:item}).length,item.name)
 assert(fs.statSync('dist/images/'+k+item.i+'.webp').size>500)
 for(const other of keys)if(k!==other)for(const q of catalog[other]){
  const p={...empty,[k]:item,[other]:q}
  const errs=issues(p)
  if(p.cpu&&p.board)assert.equal(!!errs.length,p.cpu.socket!==p.board.socket)
  if(p.board&&p.ram)assert.equal(!!errs.length,p.ram.mem!==p.board.mem)
  if(p.case&&p.gpu)assert.equal(!!errs.length,p.gpu.len>p.case.clearance)
  if(p.gpu&&p.psu)assert.equal(!!errs.length,p.gpu.min>p.psu.w)
  if(p.case&&p.cool)assert.equal(!!errs.length,p.cool.rad>p.case.top)
  cases++
 }
}
let allowed=0
for(const cpu of catalog.cpu)for(const board of catalog.board)for(const ram of catalog.ram){
 const valid=cpu.socket===board.socket&&board.mem===ram.mem
 assert.equal(issues({...empty,cpu,board,ram}).length===0,valid)
 allowed+=valid
}
console.log('Checked',cases,'ordered component pairs and',allowed,'valid CPU / board / RAM combinations')

const {targets,begin,advance,verdict,viewList}=require('./dist/motion.js')
const {model}=require('./dist/model.js')
function path(a,c,event,bad=false){
 const {point,source,other,radius}=targets(a,c)
 const [x,y]=point,at=u=>[x+radius*Math.cos(u),y+radius*Math.sin(u)]
 const tray=a.kind==='place'&&!a.source
 const circle=['turn','orient'].includes(a.kind)
 event('down',circle?at(0):tray?[510,154]:source,0,tray)
 let end=point,t=40
 if(circle){
  for(let i=1;i<=24;i++){
   end=at(Math.PI*2*a.turns*a.sign*i/24*(bad?-1:1))
   event('move',end,12)
  }
 }else if(a.kind==='place'){
  if(bad)end=[22,22]
  event('move',end,100);t=340
 }else if(a.kind==='pair'||a.kind==='slide'){
  end=bad?point:other;event('move',end,80);t=(a.ms||0)+80
 }else if(a.kind==='paste')t=(bad?1.1:.68)*a.ms
 else if(a.kind==='press')t=bad?10:a.ms+60
 event('up',end,t)
}
const variants=[...presets,['AM4 air',[11,12,3,4,5,4,1,4]],['Arrow Lake',[21,11,13,15,8,10,5,0]],['AM5 air',[9,11,6,9,2,4,2,4]],['AM4 fixed cables',[11,9,5,3,2,6,3,2]]]
let checks=0
for(let [name,ids] of variants){
 const p=fromIds(ids),ops=steps(p)
 assert(!issues(p).length,name+JSON.stringify(issues(p)))
 assert.equal(new Set(ops.map(o=>o.id)).size,ops.length)
 console.log(name,ops.length,'actions')
 const has=id=>ops.some(o=>o.id===id)
 assert.equal(has('open'),p.cpu.socket!=='AM4')
 assert.equal(has('loomMain'),p.psu.spec[3]==='Modular')
 assert.equal(has('paste'),!!(p.cool.air||p.cool.arctic))
 assert.equal(has('rad'),!p.cool.air)
 assert.equal(has('power1'),p.gpu.pins>1)
 assert.equal(ops.findIndex(o=>o.id==='psu')>ops.findIndex(o=>o.id==='board'),!!p.case.dual)
 assert.equal(has('ramBase'),p.board.brand!=='ASUS')
 for(let a of ops)for(let [w,h] of [[750,600],[360,310],[560,225],[1250,900]]){
  const cam=camera(w,h,{...a.view,distance:1480}),q=add(a.at,[52,30,9])
  assert(Math.hypot(...sub(q,cam.unproject(...cam.project(q).slice(0,2),q)))<.001)
  const {point,source,other,radius}=targets(a,cam)
  for(let [x,y] of [point,source,other].filter(Boolean)){
   let m=['orient','turn'].includes(a.kind)?radius+1:4
   assert(x>m&&y>m&&x<w-m&&y<h-m,[name,w,h,a.id,x,y,m].join(' '))
  }
  for(let bad of [true,false]){
   let g,time=0
   path(a,cam,(type,xy,dt,item)=>{
    time+=dt
    if(type==='down')g=begin(a,cam,xy,item,0,time)
    else advance(g,cam,xy,time)
   },bad)
   assert.equal(!!verdict(g),bad,a.id+' '+verdict(g));checks++
  }
 }
}
console.log(checks,'correct and incorrect gestures across four viewport sizes')
if(!process.argv.includes('--app'))process.exit()
const {createCanvas}=require('@napi-rs/canvas')
const registry={},events={},data=new Map()
global.matchMedia=()=>({matches:true});global.devicePixelRatio=1
global.ResizeObserver=class {observe(){}}
let clock=0,seq=0
const frames=new Map()
Object.defineProperty(global,'performance',{value:{now:()=>clock}})
global.requestAnimationFrame=fn=>{frames.set(++seq,fn);return seq}
global.cancelAnimationFrame=n=>frames.delete(n)
function flush(){clock+=600;const f=[...frames.values()];frames.clear();for(const fn of f)fn(clock)}
global.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)}
const noop=()=>{}
class Element {
 constructor(key){
  this.classList={add:noop,remove:noop,toggle:noop,contains:()=>false};this.style={setProperty:noop};this.clientWidth=400;this.clientHeight=340;this.innerHTML='';this.dataset={};this.key=key;this.listeners={};this.setPointerCapture=noop
  if(key==='#scene'||key==='#bloom'){
   this.c=createCanvas(720,615)
   this.getContext=t=>t==='2d'?this.c.getContext(t):null
   if(key==='#bloom')this.getContext=()=>({clearRect:noop,drawImage:noop})
  }
 }
 closest(k){return k===this.key?this:null}
 addEventListener(k,fn){this.listeners[k]=fn}
 getBoundingClientRect(){return {left:0,top:0}}
 showModal(){this.open=true}
 close(){this.open=false}
 setAttribute(){} focus(){} select(){}
}
const $=k=>registry[k]??=new Element(k)
global.document={createElement:()=>createCanvas(1,1),querySelector:$,addEventListener:(k,cb)=>events[k]=cb,body:$('body')}
function click(a){
 const target=new Element('[data-do]');target.dataset.do=a
 events.click({target})
}
const current=()=>JSON.parse(data.get('riglab.pickerV2'))
if(process.argv.includes('--liquid')){
 const hw={mechanics:3,stage:1,n:0,name:'Coolant',ids:presets[0][1],light:0,boot:0}
 data.set('riglab.pickerV2',JSON.stringify(hw))
}
const bundle=fs.readFileSync('../outputs/RigLab.html','utf8').split('<script type="module">')[1].split('</script>')[0]
new Function(bundle)()
const panel=$('#panel')
const page=k=>$(k).innerHTML
if(!process.argv.includes('--liquid')){
assert(current().ids.every(q=>q===null))
assert(page('#summary').includes('0 / 8 parts'))
assert(page('#summary').includes('$0'))
assert(page('#results').includes('AMD Ryzen 7 9800X3D'))
click('stage:1');assert.equal(current().stage,0)
click('stage:2');assert.equal(current().stage,0)
events.input({target:{id:'search',value:'i5 14400F'}})
assert(page('#results').includes('i5-14400F')&&!page('#results').includes('AMD Ryzen'))
click('inspect:17');assert(page('#panel').includes('Part details'));click('catalog')
assert(current().ids.every(q=>q===null))
click('add:17')
assert(page('#results').includes('Z790')&&!page('#results').includes('B650'))
click('compatible')
assert(page('#results').includes('B650')&&page('#results').includes('LGA1700'))
click('add:0');assert(page('#modal').includes('LGA1700'))
click('fix:board');click('add:1')
click('compatible')
click('pick:gpu')
events.change({target:{id:'brands',value:'AMD'}})
assert(page('#results').includes('Radeon')&&!page('#results').includes('GeForce'))
click('add:12')
click('pick:ram')
assert(!page('#results').includes('DDR4'))
click('add:13')
click('save');$('#buildname').value='Partial test';$('#nameform').onsubmit({preventDefault:noop})
click('new');if($('#modal').open)click('confirm')
assert(current().ids.every(q=>q===null))
click('saved');click('load:0')
assert.equal(current().ids.filter(q=>q!==null).length,4)
click('pick:ssd');click('add:6')
click('pick:cool');click('add:4')
click('pick:psu');click('add:1')
click('pick:case');click('add:4')
assert(panel.innerHTML.includes('Start assembly'))
assert(ready(fromIds(current().ids)))
click('stage:0');click('remove:ssd')
assert.equal(current().ids[4],null)
click('stage:1');assert.equal(current().stage,0)
click('add:6');click('stage:1')

}
assert.equal(current().stage,1)
const actions=steps(fromIds(current().ids))
flush()
function play(i,bad=false){
 const a=actions[i]
 assert(panel.innerHTML.includes(a.title),a.id+' missing in panel')
 const cam=camera(400,340,{...a.view,distance:1480})
 let target
 path(a,cam,(type,[clientX,clientY],dt,item)=>{
  clock+=dt
  if(type==='down')target=item?$('#grab'):$('#scene')
  events['pointer'+type]({type:'pointer'+type,button:0,pointerId:i+1,target,clientX,clientY,preventDefault:noop})
 },bad)
 flush()
 assert.equal(current().n,i+(bad?0:1),a.id+' '+page('#toast'))
}
for(let i=0;i<actions.length;i++){
 const action=actions[i]
 if(action.plug){
  assert.equal((page('#panel').match(/id="grab"/g)||[]).length,1)
  assert.equal((page('#panel').match(/data-mismatch=/g)||[]).length,2)
  const target=new Element('[data-mismatch]');target.dataset.mismatch='Wrong lead'
  events.pointerdown({target,button:0,preventDefault:noop})
  assert.equal(current().n,i)
  assert($('#toast').textContent.includes('Wrong lead'))
 }
 if(i===7){
  click('hints');assert.equal(current().guides,false)
  click('hints');assert.equal(current().guides,true)
  click('save');$('#buildname').value='Resume test';$('#nameform').onsubmit({preventDefault:noop})
  click('new');if($('#modal').open)click('confirm')
  click('saved');click('load:0');flush()
  assert.equal(current().n,7)
 }
 if(['release','rotate','ram','ramPress','loose0','paste'].includes(actions[i].id))play(i,true)
 play(i)
}
console.log(actions.length,'actions completed via pointer events, including save and resume')
assert(panel.innerHTML.includes('Ready for first boot'))
click('undo');assert.equal(current().n,actions.length-1)
flush();play(actions.length-1);click('stage:2');click('boot')
setTimeout(()=>{
 assert(panel.innerHTML.includes('POST successful'))
 click('save');$('#buildname').value='QA Build';$('#nameform').onsubmit({preventDefault:noop})
 assert.equal(JSON.parse(data.get('riglab.saved'))[0].name,'QA Build')
 click('off');click('stage:0');click('review');click('spread');click('reset')
 click('new');if($('#modal').open)click('confirm')
 assert(current().ids.every(q=>q===null))
 console.log('Standalone app smoke test passed. Software render, compatibility repair, all manual actions, undo, boot, save, reset and empty build reset.')
},3000)
