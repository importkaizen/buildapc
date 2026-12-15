import {cue} from './guides.js'
import {catalog,names,keys,fromIds,total,load,issues,palettes,steps,ready,powerLead} from './data.js'
import {icon} from './icons.js'
import {workbench} from './studio.js'
const $=s=>document.querySelector(s)
const panel=$('#panel'),modal=$('#modal')
const money=v=>'$'+v.toLocaleString('en-US')
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const pic=tag=>'<img alt="" draggable="false" src="images/'+tag+'.webp">'
const btn=(a,t,css='',title='')=>'<button type="button" class="'+css+'" data-do="'+a+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+t+'</button>'
const ib=(a,k,t,cl='')=>btn(a,icon(k,19),'icon '+cl,t)
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('riglab.'+key))||fallback}catch{return fallback}}
const write=(key,data)=>{try{localStorage.setItem('riglab.'+key,JSON.stringify(data));return true}catch{return false}}
const fresh=()=>({mechanics:3,name:'Untitled build',ids:keys.map(()=>null),light:0,stage:0,n:0,boot:0})
let state=read('pickerV2',fresh()),saved=read('saved',[]),p,errors,bench,timer,run=0,audio,muted=read('muted',false)
if(!Array.isArray(state.ids)||state.ids.length!==8||!palettes[state.light])state=fresh()
const order=['cpu','board','gpu','ram','ssd','cool','psu','case']
const plural={cpu:'Processors',gpu:'Graphics cards',board:'Motherboards',ram:'Memory kits',ssd:'Storage drives',cool:'CPU coolers',psu:'Power supplies',case:'Cases'}
let category='cpu',browsing=true,preview=null,filter=true,sort='featured',query='',brand='',type=''
const count=()=>keys.filter(k=>p[k]).length
const property=q=>({cpu:q.socket,board:q.socket,gpu:q.vram+' GB',ram:'DDR'+q.mem,ssd:q.tb+' TB',cool:q.air?'Air':q.rad+' mm AIO',psu:q.w+' W',case:q.white?'White':'Black'})[q.k]
const filterLabel={cpu:'All sockets',board:'All sockets',gpu:'All VRAM',ram:'All types',ssd:'All sizes',cool:'All types',psu:'All wattages',case:'All colors'}
const shortSpecs=q=>({cpu:[q.socket,q.cores+' cores',q.threads+' threads',q.spec[3]],gpu:[q.spec[1],q.len+' mm',q.pins?q.pins+' × 8-pin':'16-pin'],ram:q.spec,board:q.spec.slice(0,3),psu:q.spec.slice(1),ssd:q.spec.slice(1),cool:q.spec,case:q.spec.slice(-3)})[q.k]
const displayName=q=>q.k==='gpu'&&q.custom?q.name+' · '+q.edition:q.name
function pick(k){
 category=k;preview=null;state.stage=0;run=0;browsing=true
 query=brand=type='';update()
}
function summarize(){
 const n=count()
 $('#summary').innerHTML='<div class="sumhead"><div>'+btn('rename','<h2>'+esc(state.name)+'</h2>'+icon('edit',15),'title','Rename build')+btn('new',icon('plus',15)+'New','outline small','New empty build')+ib('mobile','x','Close build list','buildToggle')+'</div><div class="meter"><div class="progress"><div style="width:'+12.5*n+'%"></div></div><span>'+n+' / 8 parts</span></div></div>'+
 '<div class="slots">'+order.map(k=>{
  const q=p[k],bad=errors.some(e=>e.keys.includes(k))
  return '<div class="slot'+(category===k?' active':'')+(q?' filled':'')+(bad?' bad':'')+'">'+btn('pick:'+k,'<span class="tile">'+(q?pic(k+q.i):icon(k,21))+'</span><span class="copy">'+(q?'<span class="category">'+names[k]+'</span><strong>'+displayName(q)+'</strong>':'<strong>'+names[k]+'</strong>')+'</span>'+(q?'<span class="price">'+money(q.price)+'</span>':icon('plus',17)),'slotpick','Choose '+names[k]+(q?' · '+displayName(q):''))+(q?ib('remove:'+k,'x','Remove '+displayName(q)):'')+'</div>'
 }).join('')+'</div><div class="summaryFoot"><div class="ministats">'+(errors.length?status():n?btn('status',icon('shield',16)+(n===8?'Compatible':'No conflicts'),'ok'):btn('status',icon('shield',16)+'Compatibility','quiet'))+btn('status',icon('bolt',15)+load(p)+' W','watts','Estimated power draw')+'</div><div class="sum"><span>Estimated total '+ib('cost','info','About pricing')+'</span><b><small>USD</small>'+money(total(p))+'</b></div>'+
 (n===8?btn(errors.length?'status':'review',icon(errors.length?'warn':'cube')+(errors.length?'Review conflicts':'Preview build in 3D'),'mainbtn'):'<button class="mainbtn" disabled>'+icon('wrench')+'Start assembly</button>')+'</div>'
}
function dropdown(id,label,items,val){
 return '<label class="select">'+(id==='sorting'?icon('sort',16):'')+'<select id="'+id+'" aria-label="'+label+'">'+items.map(([v,t])=>'<option value="'+esc(v)+'" '+(val===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+icon('down',14)+'</label>'
}
function filterOptions(values,title){
 return [['',title],...[...new Set(values)].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(t=>[t,t])]
}
function planner(){
 const k=category,all=catalog[k]
 $('#catalogHead').innerHTML='<div class="catheading"><div class="headingicon">'+icon(k,26)+'</div><h1>'+plural[k]+'</h1><span id="hits"></span><span class="inspectHint">'+icon('cube',16)+'Select a model to inspect in 3D</span>'+btn('mobile',icon('layers',16)+'Build · '+count()+'/8','outline small buildToggle')+'</div>'+
 '<div class="chips">'+order.map(id=>btn('pick:'+id,names[id]+(p[id]?icon('check',13):''),k===id?'active':'' )).join('')+'</div>'+
 '<div class="filters"><label class="search">'+icon('search',18)+'<input id="search" type="search" aria-label="Search '+plural[k]+'" value="'+esc(query)+'" placeholder="Search '+plural[k].toLowerCase()+'"></label>'+
 dropdown('brands','Manufacturer',filterOptions(all.map(q=>q.brand),'All brands'),brand)+dropdown('types',filterLabel[k],filterOptions(all.map(property),filterLabel[k]),type)+'</div>'+
 '<div class="subfilters"><button id="compatible" role="switch" data-do="compatible" aria-checked="'+filter+'"><span></span>Compatible only</button>'+dropdown('sorting','Sort results',[['featured','Featured'],['low','Price low to high'],['high','Price high to low'],['name','Name A to Z']],sort)+'</div>'
 results()
 const active=$('.chips .active');active?.scrollIntoView?.({block:'nearest',inline:'center'})
}
function results(){
 const k=category
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const words=query.toLowerCase().trim().split(/\s+/).map(norm)
 const all=catalog[k].map(q=>({q,err:issues({...p,[k]:q}).find(e=>e.keys.includes(k))})).filter(({q,err})=>{
  const hay=norm([q.name,q.brand,...q.spec].join(' '))
  return (!brand||brand===q.brand)&&(!type||type===property(q))&&words.every(word=>hay.includes(word))&&(!filter||!err)
 })
 if(sort!=='featured')all.sort(({q:a},{q:b})=>sort==='name'?a.name.localeCompare(b.name):(a.price-b.price)*(sort==='low'?1:-1))
 $('#hits').textContent=all.length===catalog[k].length?all.length:all.length+' of '+catalog[k].length
 $('#compatible').setAttribute('aria-checked',String(filter))
 $('#results').innerHTML=all.length?'<div class="tablelabels"><span>Component</span><span>Specifications</span><span>Price</span><span></span></div>'+all.map(({q,err})=>{
  const selected=p[k]===q
  const specs=shortSpecs(q)
  const second=k==='gpu'?q.edition:k==='cpu'?q.spec[4]:k==='psu'?q.w+' W':k==='ram'?q.spec[1]:k==='ssd'?q.tb+' TB':k==='board'?q.chip:k==='case'?q.brand:q.air?'Air cooler':'Liquid cooler'
  return '<div class="result'+(selected?' selected':'')+'">'+btn('inspect:'+q.i,'<span class="productImage">'+pic(k+q.i)+'</span><span class="productName"><strong>'+q.name+'</strong><span>'+second+'</span></span><span class="details"><span class="mobileSpec">'+second+' · </span>'+specs.filter(t=>t!==second).join(' · ')+'</span><b>'+money(q.price)+'</b>','productInfo','Inspect '+displayName(q)+' in 3D')+
  (selected?btn('remove:'+k,icon('check',16)+'Added','added','Remove '+displayName(q)):btn('add:'+q.i,icon(err?'warn':'plus',15)+'Add','addbtn'+(err?' risky':''),'Add '+displayName(q)))+
  (err?'<div class="reason">'+icon('warn',14)+esc(err.text)+'</div>':'')+'</div>'
 }).join(''):'<div class="empty">'+icon('search',28)+'<h2>No matching parts</h2><p>Try another search or show all options to check for conflicts.</p>'+btn('clear','Show all options','outline')+'</div>'
 $('#results').scrollTop=0
}
function viewPart(i){
 preview=catalog[category][i];browsing=false
 update(true)
}
function previewPanel(){
 const q=preview,k=category
 const err=issues({...p,[k]:q}).find(e=>e.keys.includes(k))
 bench.inspect(k)
 $('#hud').innerHTML='<h1>'+names[k]+'</h1>'
 $('#mode').innerHTML=btn('catalog',icon('back',17)+'Back to list','outline')
 panel.innerHTML='<div class="panelTop"><h2>Part details</h2>'+ib('catalog','x','Close preview')+'</div><div class="scroll guide"><h2>'+displayName(q)+'</h2><div class="facts">'+q.spec.map(v=>'<div>'+v+'</div>').join('')+'</div>'+(err?'<p class="danger">'+err.text+'</p>':'<p>Drag to rotate the model. Scroll or pinch to zoom.</p>')+'</div><div class="checkout"><div class="sum">Estimated price<b>'+money(q.price)+'</b></div>'+ (p[k]===q?btn('catalog','Back to parts','mainbtn'):btn('add:'+q.i,icon('plus')+'Add to build','mainbtn'))+'</div>'
}
function applyPart(k,i){
 if(i===state.ids[keys.indexOf(k)])return
 function commit(){
  state.ids[keys.indexOf(k)]=i;state.n=0;state.boot=0;state.stage=0
  preview=null;browsing=true
  const picked=fromIds(state.ids),bad=issues(picked)
  const next=order.find(id=>!picked[id])
  category=i===null?k:bad.length?k:next||k
  query=brand=type=''
  if(!next&&!bad.length&&i!==null)browsing=false
  update(true)
  if(bad.length&&i!==null)report()
 }
 if(state.n)confirmChange('Change the hardware?','This restarts assembly. Your saved builds will stay unchanged.',commit)
 else commit()
}
function review(){
 if(!ready(p)){pick(order.find(k=>!p[k]));return}
 browsing=false;preview=null;state.stage=0;run=0;update(true)
}
function startEmpty(){
 const reset=()=>{state=fresh();sort='featured';filter=true;pick('cpu')}
 if(count()&&!saved.some(s=>JSON.stringify(s)===JSON.stringify(state)))confirmChange('Start a new build?','Your unsaved selections will be cleared. Saved builds will stay available.',reset)
 else reset()
}
function partialReport(){
 const pending=order.filter(k=>!p[k]).map(k=>names[k].toLowerCase())
 dialog('Compatibility check','<div class="report">'+(errors.length?errors.map(e=>'<article><strong>'+icon('warn')+'Check these parts</strong><p>'+e.text+'</p><div class="fix">'+e.keys.map(k=>btn('fix:'+k,names[k],'outline small')).join('')+'</div></article>').join(''):'<div class="pass">'+icon('shield')+(count()?'No conflicts among selected parts':'Select your first part to begin')+'</div>')+'<p>Still needed — '+pending.join(', ')+'.</p><p>The current '+load(p)+' W estimate counts selected parts only. Socket, memory, cooling, GPU length and PSU checks update as you choose.</p></div>')
}
document.addEventListener('input',e=>{
 if(e.target.id==='search'){query=e.target.value;results()}
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='brands')brand=el.value
 else if(el.id==='types')type=el.value
 else if(el.id==='sorting')sort=el.value
 else return
 results()
})


if(!ready(fromIds(state.ids))){state.n=state.stage=state.boot=0;category=order.find(k=>!fromIds(state.ids)[k])}
else browsing=false
function migrate(s){
 if(s.mechanics!==3){s.n=0;s.stage=0;s.boot=0;s.mechanics=3}
 return s
}
migrate(state);saved=saved.map(migrate);browsing=!ready(fromIds(state.ids))
function notify(msg){
 $('#toast').textContent=msg;$('#toast').classList.add('shown')
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('shown'),2450)
}
function sound(freq=465,duration=.105){
 if(muted)return
 try{
  audio=audio||new AudioContext()
  let t=audio.currentTime,g=audio.createGain(),osc=audio.createOscillator()
  osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*.76,t+duration)
  g.gain.setValueAtTime(.047,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(g).connect(audio.destination);osc.start();osc.stop(t+duration)
 }catch{}
}
function dialog(title,body){
 modal.innerHTML='<div class="dialogtitle"><h2 id="modalTitle">'+esc(title)+'</h2>'+ib('close','x','Close')+'</div>'+body
 if(!modal.open)modal.showModal()
}
function persist(){write('pickerV2',state)}
function status(){
 return errors.length?btn('status',icon('warn',16)+errors.length+' conflict'+(errors.length>1?'s':''),'badge danger'):btn('status',icon('good',16)+'Compatible','badge ok')
}
function chrome(){
 $('#actions').innerHTML=btn('saved',icon('folder')+'<span>My builds</span>','quiet','My builds')+btn('save',icon('save',17)+'<span>Save build</span>','outline','Save build')
 $('nav').innerHTML=['Choose parts','Assemble','Power on'].map((name,i)=> (i?'<i></i>':'')+btn('stage:'+i,'<b>'+(i<state.stage?icon('check',14):i+1)+'</b>'+name,(i===state.stage?'active':i<state.stage?'done':''))).join('')
 if(browsing){summarize();return}
 $('#hud').innerHTML=btn('rename','<h1>'+esc(state.name)+'</h1>'+icon('edit',16),'title','Rename build')+'<div class="metrics">'+status()+'<i></i>'+btn('status',icon('bolt',16)+load(p)+' W','watts','Estimated power draw')+'</div>'
 viewTools();if(preview)previewPanel()
}
function viewTools(){
 if(state.stage===1){assemblyTools();return}
 const explode=bench.expanded(),full=document.body.classList.contains('full')
 $('#mode').innerHTML=(preview?btn('catalog',icon('back',17)+'Back to list','outline'):state.stage===0?btn('spread',icon(explode?'cube':'layers',17)+'<span>'+(explode?'Assembled view':'Exploded view')+'</span>','outline'+(explode?' on':''),explode?'Assembled view':'Exploded view'):'')+(preview?'':ib('full',full?'exit':'focus',full?'Exit full view':'Full view','outline'))
 $('#tools').innerHTML='<div class="toolgroup">'+ib('minus','minus','Zoom out')+ib('plus','plus','Zoom in')+'<i></i>'+ib('reset','reset','Reset view')+btn('orbit',icon('orbit',21),'icon','Auto-rotate').replace('<button','<button id="orbit"')+'</div>'+btn('lights','<span class="wheel"></span>Lighting','toolgroup lightbtn')+ib('help','help','Controls and about','help')
 $('#lighting').innerHTML='<div class="lightrow"><b>Lighting</b><span>'+palettes[state.light][0]+'</span></div><div class="swatches">'+palettes.map(([name,a,b,c],i)=>btn('light:'+i,'<span style="background:linear-gradient(130deg,'+b+','+a+','+c+')"></span>',i===state.light?'selected':'',name)).join('')+'</div>'
}
function update(initial=false){
 p=fromIds(state.ids);errors=issues(p)
 document.body.classList.remove('full','showSlots');document.body.classList.toggle('manualMode',state.stage===1&&!browsing)
 $('#planner').hidden=!browsing;$('main').hidden=browsing
 if(browsing){
  bench?.clearMotion();bench?.halt();bench?.fans(false);$('#lighting').hidden=true
  chrome();planner();persist();return
 }
 const show=preview?fromIds(state.ids.map((id,j)=>keys[j]===category?preview.i:id??0)):p
 if(!bench){bench=workbench(install,notify,sound);initial=true}
 bench.update(preview?{...state,ids:keys.map(k=>show[k].i)}:state,show,initial)
 chrome()
 $('#studio').classList.toggle('dim',state.stage===2&&!state.boot&&!run)
 panel.className=''
 if(preview){persist();return}
 if(state.stage===0)parts()
 else if(state.stage===1)assembly()
 else boot()
 persist()
}
function parts(){
 
 panel.innerHTML='<div class="panelTop"><h2>Components</h2>'+btn('new',icon('plus',15)+'New build','outline small')+'</div>'+
 '<div class="rows">'+keys.map(k=>{
  const q=p[k],bad=errors.some(x=>x.keys.includes(k))
  return btn('pick:'+k,'<span class="thumb">'+pic(k+q.i)+'</span><span class="copy"><span class="category">'+names[k]+(bad?icon('warn',14):'')+'</span><strong>'+esc(displayName(q))+'</strong></span><span class="price">'+money(q.price)+'</span>'+icon('next',15),'part'+(bad?' bad':''),'Choose '+names[k].toLowerCase()+' · '+q.name)
 }).join('')+'</div><div class="checkout"><div class="sum"><span>Estimated total '+ib('cost','info','Price information')+'</span><b><small>USD</small>'+money(total(p))+'</b></div>'+btn(errors.length?'status':'stage:1',icon(errors.length?'warn':'wrench',20)+(errors.length?'Review compatibility':state.n?'Resume assembly':'Start assembly'),'mainbtn')+'</div>'
}
function report(){
 if(!ready(p)){partialReport();return}
 dialog('Compatibility check','<div class="report">'+(errors.length?errors.map(e=>'<article><strong>'+icon('warn',18)+'Check '+e.keys.map(k=>names[k].toLowerCase()).join(' and ')+'</strong><p>'+e.text+'</p><div class="fix">'+e.keys.map(k=>btn('fix:'+k,names[k],'outline')).join('')+'</div></article>').join(''):'<div class="pass">'+icon('shield',21)+'All modeled checks passed</div>')+
 '<div class="facts">'+[
 ['CPU socket',p.cpu.socket+' / '+p.board.socket],
 ['Memory / board','DDR'+p.ram.mem+' / DDR'+p.board.mem],
 ['GPU / clearance',p.gpu.len+' / '+p.case.clearance+' mm'],
 p.cool.air?['Air cooler / limit',p.cool.size+' / '+p.case.maxAir+' mm']:['Top radiator / limit',p.cool.rad+' / '+p.case.top+' mm'],
 ['GPU minimum PSU',p.gpu.min+' W'],
 ['Estimated load / PSU',load(p)+' / '+p.psu.w+' W']
 ].map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div><p>Load combines CPU rated power, GPU board power and an allowance for other parts. This simulation assumes a compatible BIOS and a preinstalled RGB fan kit. Verify real parts, mounting hardware and clearances before buying.</p></div>')
}
function phaseList(all){
 const phases=[]
 for(const item of all){
  const last=phases.at(-1)
  if(last&&last.name===item.phase)last.count++
  else phases.push({name:item.phase,count:1,start:phases.reduce((n,s)=>n+s.count,0)})
 }
 return phases
}
function assemblyTools(){
 const guides=state.guides!==false,ops=steps(p),a=ops[state.n]
 $('#hud').innerHTML='<div class="benchLabel">'+icon('wrench',17)+'<span>'+(a?a.phase:'Build complete')+'</span></div>'
 $('#mode').innerHTML=btn('hints',icon('focus',16)+(guides?'Guides on':'Guides off'),'outline '+(guides?'on':''))+ib('help','help','Controls and realism','outline')
 $('#tools').innerHTML='<div class="toolgroup">'+ib('minus','minus','Zoom out')+ib('plus','plus','Zoom in')+'<i></i>'+btn('reset',icon('reset',17)+'Refocus','refocus')+'</div>'
}
function harnessTray(step){
 const plugs={
  ATX:['24-pin',12,2,'Main power for the motherboard.'],EPS:['CPU 4+4',4,2,'The split EPS plug supplies the processor.'],PCIe:['PCIe 6+2',4,2,'This 6+2 connector goes to a graphics card.'],GPU:['16-pin',6,2,'This power connector goes to a 16-pin graphics card.'],SATA:['Power',8,1,'This flat lead supplies accessory power.'],
  Switch:['PWR SW',2,1,'This pair goes to the front-panel switch header.'],Audio:['HD AUDIO',5,2,'The audio cable goes to the front audio header.'],USB:['Front USB',10,2,'This wide cable goes to the front USB header.'],'USB 2':['Internal',5,2,'This plug carries the pump USB signal.'],
  'CPU fan':['CPU_FAN',4,1,'This cable belongs to CPU_FAN.'],'Case fan':['SYS_FAN',4,1,'This is the case fan lead.'],Pump:['Tach',3,1,'This lead carries the pump tach signal.']
 }
 let options=step.plug==='ATX'||step.plug==='EPS'?['PCIe','ATX','EPS']:step.plug==='GPU'||step.plug==='PCIe'||step.plug==='SATA'?['EPS','SATA',p.gpu.pins?'PCIe':'GPU']:step.plug==='USB 2'?['Audio','USB 2','USB']:['Switch','USB','Audio'].includes(step.plug)?['Audio','USB','Switch']:['Case fan','Pump','CPU fan']
 const cut=step.id.length%3;options=options.slice(cut).concat(options.slice(0,cut))
 return '<div class="cableTray">'+options.map(k=>{
  const [label,n,h,why]=plugs[k],w=n*5+3,x=36-w/2,y=25-h*5
  let pins=''
  for(let j=0;j<n;j++){
   const u=x+3+j*5
   pins+='<path d="M'+u+' '+y+' Q'+u+' 5 '+(36+(u-36)*.42)+' -4" stroke="#858295" stroke-width="2.5" fill="none"/>'
   for(let row=0;row<h;row++)if(!(k==='Audio'&&j===3&&row===0)&&!(k==='USB 2'&&j===4&&row===0))pins+='<rect x="'+u+'" y="'+(y+2+row*5)+'" width="3.4" height="3.4" rx=".7" fill="#11121a"/>'
  }
  const split=k==='EPS'?2:k==='PCIe'?3:0
  const draw='<svg viewBox="0 0 72 31"><rect x="'+x+'" y="'+(y-1)+'" width="'+w+'" height="'+(h*5+4)+'" rx="2" fill="#c2bed0"/>'+pins+(split?'<rect x="'+(x+2+split*5)+'" y="'+(y-2)+'" width="1.2" height="15" fill="#282433"/>':'')+(k==='GPU'?'<rect x="29" y="11" width="14" height="4" rx="1" fill="#c2bed0"/>':'')+'</svg>'
  return '<div class="plug" '+(k===step.plug?'id="grab"':'data-mismatch="'+esc(why)+'"')+'>'+draw+'<strong>'+k+'</strong><small>'+label+'</small></div>'
 }).join('')+'</div>'
}
function assembly(){
 const all=steps(p),step=all[state.n],phases=phaseList(all),phase=phases.find(a=>state.n>=a.start&&state.n<a.start+a.count)
 const top='<div class="panelTop"><h2>Assembly</h2>'+btn('undo',icon('undo',16)+'Undo','outline small'+(state.n?'':' disabled'))+'</div>'
 const progress='<div class="pLine"><div class="progress"><div style="width:'+state.n/all.length*100+'%"></div></div><span>'+state.n+' / '+all.length+'</span></div>'
 if(!step){
  panel.innerHTML=top+'<div class="scroll guide">'+progress+'<div class="booticon ok">'+icon('good',40)+'</div><h2>Ready for first boot</h2><p>The case is closed. Run the simulated power-on self-test to check your build.</p></div><div class="checkout">'+btn('stage:2',icon('power')+'Continue to power on','mainbtn')+btn('restart','Restart assembly','secondary')+'</div>'
  return
 }
 const part=p[step.component],tool=step.kind==='turn'?'wrench':step.kind==='paste'?'cpu':'hand'
 const tray=step.kind==='place'&&!step.source
 const lead=step.phase==='Wiring'||step.phase==='GPU power'
 const special=step.id.startsWith('hex')?'Brass standoff':step.id==='bars'?'Mounting bars':step.id==='plate'?'Backplate':step.id==='fans'?'Tower fan assembly':step.id==='shield'?'M.2 heat spreader':step.id==='glass'?'Side glass':step.id==='back'?'Rear panel':step.id==='rad'?'Radiator and fans':step.id==='cool'&&!p.cool.air?'Pump block':null
 const tag=lead?(step.phase==='GPU power'?powerLead(p):step.title.replace('Route ','')):special||part.name
 const grab=step.plug?harnessTray(step):tray?'<div id="grab" role="group" aria-label="Drag '+esc(tag)+' onto the model">'+icon('grip',21)+(lead?icon('cable',44):special&&step.id!=='rad'?icon(step.component,42):pic(step.component+part.i))+'<span class="grabtext"><strong>'+esc(tag)+'</strong><span>Drag onto the model</span></span></div>':''
 const meter='<div class="taskMeter"><div><span>'+icon(tool,17)+cue(step)+'</span><b id="reading">0%</b></div><div class="gauge '+(step.kind==='paste'?'dose':'')+'"><div id="fraction"></div></div></div>'
 const sequence=all.slice(phase.start,phase.start+phase.count).map((op,i)=>{
  const n=phase.start+i
  if(n<state.n-1||n>state.n+3)return ''
  return '<div class="'+(n===state.n?'current':n<state.n?'past':'')+'"><b>'+(n<state.n?icon('check',13):i+1)+'</b><span>'+op.title+'</span></div>'
 }).join('')
 const technique=step.plug?'Drag the correct cable from the tray. Hold over its socket until the ring fills.':step.kind==='turn'||step.kind==='orient'?'Trace the circular guide around the center. Lift and regrip if needed.':step.kind==='slide'?'Start at the solid dot and drag toward the empty ring.':step.kind==='place'?'Keep the contact point inside the ring until it fills. Release to seat.':step.kind==='paste'?'Release between 50% and 80%. Excess paste resets the surface.':step.kind==='pair'?'Keep holding at the second end until the ring fills.':'Press on the ring and keep holding until it fills.'
 panel.innerHTML=top+'<div class="scroll guide manual">'+progress+'<div class="stepno">'+step.phase+' · '+(state.n-phase.start+1)+' of '+phase.count+'</div><h2>'+step.title+'</h2><p>'+step.desc+'</p>'+grab+meter+'<div class="technique">'+technique+'</div><div class="hardware">'+pic(step.component+part.i)+'<span>'+names[step.component]+'<strong>'+esc(displayName(part))+'</strong></span></div><div class="sequence">'+sequence+'</div></div><div class="taskFooter">'+btn('restart',icon('reset',16)+'Restart','quiet')+btn('mute',muted?'Sound off':'Sound on','quiet')+'</div>'
}
function install(id){
 if(state.stage!==1)return
 const all=steps(p),a=all[state.n]
 if(!a||a.id!==id)return
 sound(a.kind==='turn'?282:a.kind==='paste'?126:620,.09)
 state.n++;state.boot=0
 if(state.n===all.length){notify('Assembly complete');setTimeout(()=>sound(880,.25),130)}
 update()
}
function saveProgress(s){
 const q=fromIds(s.ids)
 return ready(q)?s.n+' / '+steps(q).length+' actions':keys.filter(k=>q[k]).length+' / 8 parts'
}

function boot(){
 const list=[['CPU',p.cpu.name],['Memory',p.ram.size+' GB DDR'+p.ram.mem+' · Dual channel'],['Graphics',p.gpu.name],['Storage',p.ssd.name],['Cooling',p.cool.air?'Tower fan connected':p.cool.rad+' mm · Pump connected'],['Power',p.psu.w+' W · '+(p.psu.w-load(p))+' W headroom']]
 const on=!!state.boot
 panel.innerHTML='<div class="panelTop"><h2>Power on</h2><span class="tag">Simulation</span></div><div class="scroll guide boot"><div class="booticon '+(on?'ok':'')+'">'+icon(on?'good':'power',47)+'</div><h2>'+(on?'POST successful':run?'Running self-test…':'Ready to power on')+'</h2><p>'+(on?'Your build passed the simulated hardware checks. The system is ready for an OS.':'Check that your virtual PC recognizes each component during startup.')+'</p><div class="sequence">'+list.map(([k,v],i)=>'<div class="'+(on||run>i+1?'past':run===i+1?'current':'')+'"><b>'+(on||run>i+1?icon('check',15):'')+'</b><span>'+k+'<strong>'+(on||run>i+1?v:run===i+1?'Checking…':'Waiting')+'</strong></span></div>').join('')+'</div></div><div class="checkout">'+btn(on?'off':'boot',icon('power')+(on?'Shut down':run?'Starting…':'Power on PC'),'mainbtn'+(run?' disabled':''))+btn('save','Save build','secondary')+'</div>'
}
function startBoot(){
 if(run)return
 run=1;bench.fans(true);sound(220,.19);$('#studio').classList.remove('dim');boot()
 function tick(){
  if(!run||state.stage!==2)return
  if(++run>6){run=0;state.boot=1;persist();sound(880,.26)}
  else setTimeout(tick,430)
  boot()
 }
 setTimeout(tick,450)
}
let pending=null
function confirmChange(title,desc,fn){
 pending=fn
 dialog(title,'<p>'+desc+'</p><div class="buttons">'+btn('close','Cancel','outline')+btn('confirm','Continue','mainbtn')+'</div>')
}
function naming(save){
 dialog(save?'Save build':'Rename build','<form id="nameform"><label for="buildname">Build name</label><input id="buildname" maxlength="36" required value="'+esc(state.name)+'">'+(save?'<p>Saved on this device, including assembly progress. Use a new name to keep another version.</p>':'')+'<button class="mainbtn">'+(save?'Save build':'Rename')+'</button></form>')
 const input=$('#buildname');input.focus();input.select()
 $('#nameform').onsubmit=e=>{
  e.preventDefault();let name=input.value.trim()
  if(!name){input.focus();return}
  function commit(){
   state.name=name
   if(save){
    const next=[structuredClone(state),...saved.filter(q=>q.name!==name)]
    if(!write('saved',next)){notify('Device storage is unavailable.');return}
    saved=next;notify('Build saved')
   }
   modal.close();persist();chrome()
  }
  if(save&&saved.some(q=>q.name===name))confirmChange('Replace saved build?','This name is already in use. Continuing will replace the saved version.',commit)
  else commit()
 }
}
function myBuilds(){
 dialog('My builds',btn('new',icon('plus')+'New build','outline')+(saved.length?'<div class="saved">'+saved.map((s,i)=>'<div>'+btn('load:'+i,(s.ids[7]==null?icon('layers',25):pic('case'+s.ids[7]))+'<span class="copy"><strong>'+esc(s.name)+'</strong><span class="spec">'+money(total(fromIds(s.ids)))+' · '+saveProgress(s)+'</span></span>','savedrow')+ib('delete:'+i,'trash','Delete '+s.name)+'</div>').join('')+'</div>':'<p>Save your current build to pick up where you left off on this device.</p>'+btn('save','Save current build','mainbtn')))
}
function switchTo(next){
 function commit(){state=structuredClone(next);run=0;modal.close();preview=null;browsing=!ready(fromIds(state.ids));category=order.find(k=>!fromIds(state.ids)[k])||'cpu';query=brand=type='';update(true)}
 if(count()&&!saved.some(s=>JSON.stringify(s)===JSON.stringify(state)))confirmChange('Load another build?','Your current unsaved configuration will be replaced.',commit)
 else commit()
}
function changeStage(i){
 if(i===0){pick(category);return}
 if(!ready(p)){notify('Choose all eight components before assembly.');return}
 if(i>0&&errors.length){report();return}
 if(i===2&&state.n<steps(p).length){notify('Finish assembly before powering on.');return}
 if(state.stage===i)return
 run=0;preview=null;browsing=false;state.stage=i;update()
}
function help(){
 dialog('Workbench controls','<div class="hints">'+[['mouse','Drag the model to rotate. Scroll or pinch to zoom.'],['layers','Use exploded view to separate the components.'],['hand','Manipulate the hardware on the model. Drag loose parts from the tray and hold them in position. Trace circles to work screws.'],['reset','Refocus centers the current hardware. Turn guides off to practice from memory.']].map(([k,t])=>'<div>'+icon(k,22)+'<span>'+t+'</span></div>').join('')+'</div>'+btn('mute','Sound effects '+(muted?'off':'on'),'outline')+'<p>RigLab is a simulation. Mounts, screw counts, socket orientation and header positions are representative. Modular connectors use a simplified training layout. Use only cables approved for your specific PSU. Pressure and paste quantities are game controls. Follow the actual component manuals for a physical build.</p>')
}
function fullView(){
 document.body.classList.toggle('full');viewTools()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]'),[a,i]=(button?.dataset.do||'').split(':'),num=Number(i)
 if(!e.target.closest('#lighting')&&a!=='lights')$('#lighting').hidden=true
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
 
 if(!button)return
 switch(a){
  case 'stage':changeStage(num);break
  case 'pick':pick(i);break
  case 'catalog':preview=null;browsing=true;update();break
  case 'review':review();break
  case 'new':modal.close();startEmpty();break
  case 'compatible':filter=!filter;results();break
  case 'clear':query=type=brand='';filter=false;planner();break
  case 'mobile':document.body.classList.toggle('showSlots');break
  case 'remove':applyPart(i,null);break
  case 'inspect':viewPart(num);break
  case 'add':applyPart(category,num);break
  case 'fix':modal.close();pick(i);break
  case 'status':report();break
  case 'close':modal.close();break
  case 'confirm':modal.close();pending?.();break
  case 'save':naming(true);break
  case 'saved':myBuilds();break
  case 'rename':naming(false);break
  case 'load':switchTo(saved[num]);break
  case 'delete':confirmChange('Delete saved build?','This removes the saved version of '+esc(saved[num].name)+' from this device.',()=>{saved.splice(num,1);write('saved',saved);myBuilds()});break
  case 'cost':dialog('Estimated total','<p>All prices are illustrative US dollar amounts for the eight selected parts. Taxes, shipping, accessories, the RGB fan kit and an operating system are excluded.</p>');break
  case 'full':fullView();break
  case 'lights':$('#lighting').hidden=!$('#lighting').hidden;break
  case 'light':state.light=num;update(true);$('#lighting').hidden=false;break
  case 'help':help();break
  case 'mute':muted=!muted;write('muted',muted);if(!muted)sound();if(modal.open)help();else if(state.stage===1)assembly();break
  case 'hints':state.guides=state.guides===false;bench.control('hints');persist();assemblyTools();break
  case 'undo':if(state.n){state.n--;state.boot=0;update()}break
  case 'restart':confirmChange('Restart assembly?','All selected parts stay in your list. You will start again at the bare motherboard.',()=>{state.n=state.boot=0;update()});break
  case 'boot':startBoot();break
  case 'off':state.boot=0;update();break
  default:bench.control(a);if(['reset','spread'].includes(a))viewTools()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open){
  if(!$('#lighting').hidden)$('#lighting').hidden=true
  else if(document.body.classList.contains('full'))fullView()
  else if(preview){preview=null;browsing=true;update()}
  else document.body.classList.remove('showSlots')
 }
})
update(true)

