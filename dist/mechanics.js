// Coordinates are in the chassis frame. Z points out of the board.
export function layout(p){
 const d=p.case.dual,z=d?-30:-75,W=d?233:227,H=d?232:249,D=d?145:111,cz=d?52:6
 const amd=p.cpu.socket.startsWith('AM'),pga=p.cpu.socket==='AM4',air=!!p.cool.air
 const clip=p.board.chip!=='B550'&&p.board.chip!=='B760',single=p.board.brand==='ASUS'
 const P=(x,y,h=0)=>[x,y,z+h],cpu=P(-86,74,16),psu=d?[-134,6,-92]:[-137,-198,0]
 const holes=[[-52,-7],[-202,144],[23,-133],[23,144],[-202,-133],[-52,144],[-202,-7],[23,-7],[-52,-133]].map(([x,y])=>P(x,y,4))
 const corners=[[-1,1],[1,-1],[1,1],[-1,-1]]
 const posts=corners.map(([x,y])=>P(-86+x*(amd?45:39),74+y*(amd?27:39),17))
 const rear=corners.map(([x,y])=>[-W-9,psu[1]+y*(d?67:34),psu[2]+x*(d?34:67)])
 const rad=corners.map(([x,y])=>[-7+x*(p.cool.rad/2-9),H+1,cz+y*52])
 const slots=p.gpu.height>62?4:p.gpu.height>50?3:2
 const covers=Array.from({length:slots},(_,i)=>[-W+7,-21-i*19,cz+51])
 const pins=p.gpu.pins||1
 const gpuLeads=Array.from({length:pins},(_,i)=>P(-32+(i-(pins-1)/2)*21,-12-p.gpu.height/2,p.gpu.depth+9))
 const cables=[
  ['eps','CPU EPS',P(-157,143,18)],['atx','24-pin ATX',P(23,51,18)],
  ['frontIO','Front-panel switch',P(0,-144,12)],['usb','Front USB',P(24,-41,16)],
  ['audio','HD audio',P(-165,-144,13)],['fan','CPU_FAN',P(-40,131,18)],
  ['caseFan','SYS_FAN',P(-128,-144,13)]
 ]
 if(!air&&!p.cool.arctic)cables.push(['pump','Pump tach',P(-40,144,18)],['usbPump','Pump USB',P(-76,-144,12)],['sataPump','SATA power',P(53,104,45)])
 const modular=p.psu.spec[3]==='Modular'
 const port=(u,v)=>[psu[0]+78,psu[1]+(d?u:v),psu[2]+(d?-v:u)]
 const harness=modular?[
  ['loomMain','ATX',port(29,17),12],['loomCPU','EPS',port(-38,17),4],
  ...gpuLeads.map((_,i)=>['loomGPU'+i,p.gpu.pins?'PCIe':'GPU',port(-49+32*i,-14),p.gpu.pins?4:6]),
  ...(!air&&!p.cool.arctic?[['loomAux','SATA',port(51,-14),3]]:[])
 ]:[]
 return {harness,d,z,W,H,D,cz,amd,pga,air,clip,single,P,cpu,psu,holes,posts,rear,rad,covers,gpuLeads,cables}
}
export function operations(p){
 const {harness,d,z,W,H,D,cz,amd,pga,air,clip,single,P,cpu,psu,holes,posts,rear,rad,covers,gpuLeads,cables}=layout(p)
 const ops=[]
 let phase,view,component
 function focus(name,part,center,span,yaw=.16,pitch=-.23){
  phase=name;component=part;view={center,span,yaw,pitch}
 }
 function action(id,kind,title,desc,at,extra={}){
  ops.push({id,kind,title,desc,at,phase,component,view,...extra})
 }
 function turn(id,title,desc,at,remove=false,turns=1){
  action(id,'turn',title,desc,at,{sign:remove?-1:1,turns})
 }
 function move(id,title,desc,at,part,extra={}){
  action(id,'place',title,desc,at,{part,...extra})
 }
 function slide(id,title,desc,at,dir,extra={}){
  action(id,'slide',title,desc,at,{dir,...extra})
 }
 function press(id,title,desc,at,ms=650){action(id,'press',title,desc,at,{ms})}
 const socket=p.cpu.socket,unlocked=P(-48,44,15)
 focus('Processor','cpu',P(-85,82,11),134,.26,-.37)
 slide('release','Free the socket lever','Push the metal tip down and out past its hook on the right of the '+socket+' socket.',P(-54,44,16),[1,.26])
 slide('lift','Raise the lever','Lift the released arm all the way to its upright stop.',unlocked,[0,-1])
 if(!pga)slide('open','Swing the load plate up','Lift the lower lip. Leave the protective cap attached for now.',P(-86,48,18),[0,-1])
 focus('Processor','cpu',P(-123,79,25),197,.08,-.19)
 action('rotate','orient','Match pin one','Turn the loose CPU by its edges until its gold triangle matches the lower-left triangle on the socket.',P(-163,74,44),{turns:.25,sign:1})
 move('cpu','Lower the processor',pga?'Align the pins and lower the CPU into the open socket without pressing.':'Line up the corner marks and side notches. Hold the chip level over the socket until it settles.',cpu,'cpu',{source:P(-163,74,44),precision:5})
 focus('Processor','cpu',P(-85,84,18),146,.32,-.42)
 if(!pga)slide('close','Lower the load plate','Swing the frame down over the edges of the CPU. The front tongue slides beneath the keeper.',P(-86,116,65),[0,1])
 slide('lower','Bring the lever down',pga?'Lower the arm to lock the pin grid.':'Lower the arm against the spring. The socket protector releases as the frame clamps down.',P(-50,108,74),[0,1])
 slide('lock','Catch the lever','Slip the arm inward beneath the hook to hold it closed.',unlocked,[-1,.18])
 for(const [i,slot] of ['A2','B2'].entries()){
  const x=i?4:-18,k=i?'ram2':'ram'
  focus('Memory','ram',P(-10,122,17),152,.24,-.14)
  slide(k+'Top','Open '+slot,'Spread the top retaining clip on the '+(i?'fourth':'second')+' slot from the CPU.',P(x,142,17),[0,-1])
  if(!single)focus('Memory','ram',P(-10,25,17),152,.24,.12)
  if(!single)slide(k+'Base','Open the lower clip','Push the lower latch away from the same slot.',P(x,6,17),[0,1])
  focus('Memory','ram',P(-10,74,17),232,.23,-.1)
  move(k,'Align the '+slot+' module','Bring the contact edge to '+slot+'. The off-center notch must meet the key in the slot.',P(x,74,19),k,{precision:4.8})
  action(k+'Press','pair','Seat both ends','Start at one end of the heat spreader. Drag to the other end and hold to press both sides evenly until the latch closes.',P(x,127,53),{other:P(x,21,53),ms:620})
 }
 focus('M.2 storage','ssd',P(-94,8,12),172,.08,-.38)
 const shield=[P(-149,9,19),P(-40,9,19)]
 for(let i=0;i<2;i++)turn('loose'+i,'Release the M.2 shield','Back out captive screw '+(i+1)+' of 2. The screw stays in the cover.',shield[i],true)
 slide('uncover','Lift the heat spreader','Lift the cover away from the top M.2 slot.',P(-95,9,19),[0,-1])
 if(clip)turn('clipOpen','Open the M.2 retainer','Turn the tab away from the 2280 mounting post.',P(-134,9,10),true,.25)
 else turn('ssdOut','Remove the retaining screw','Back the tiny M.2 screw out of the 2280 standoff.',P(-134,9,10),true)
 move('ssd','Insert at 30°','Keep the free end raised. Slide the keyed gold edge into the connector on the right until the contacts disappear.',P(-53,9,9),'ssd',{axis:[1,0],precision:6})
 press('flat','Lower the free end','Hold the raised end down until the semicircular cutout sits around the post.',P(-123,9,49))
 turn('secure',clip?'Lock the M.2 clip':'Secure the M.2 screw',clip?'Rotate the latch over the notch to retain the drive.':'Thread the small screw through the notch. Stop once the drive is flat.',P(-134,9,13),false,clip?.25:1)
 slide('film','Remove the thermal-pad liner','Pull the blue tab across the underside of the loose shield. Leave the thermal pad in place.',P(-132,11,37),[1,0])
 move('shield','Replace the heat spreader','Match the cover to its two threaded posts.',P(-94,9,19),'shield')
 for(let i=0;i<2;i++)turn('tight'+i,'Secure the heat spreader','Tighten captive screw '+(i+1)+' of 2 until snug.',shield[i])
 const prep=()=>{
  focus('Cooler hardware','cool',P(-86,74,17),188,.22,-.33)
  if(amd){
   posts.forEach((v,i)=>turn('stock'+i,'Unbolt the stock brackets','Keep the backplate supported. Loosen fastener '+(i+1)+' of 4 in the indicated diagonal sequence.',v,true))
   for(let j=0;j<2;j++)slide('bracket'+j,'Remove the '+(j?'lower':'upper')+' bracket','Lift the plastic rail clear. Keep the original backplate in place.',P(-86,j?47:101,18),[0,-1])
  }else{
   focus('Cooler hardware','cool',P(-86,74,-5),192,Math.PI-.24,.16)
   move('plate','Align the rear backplate','Line up the four cooler holes on the underside. Keep the socket hardware clear.',P(-86,74,-6),'plate')
   focus('Cooler hardware','cool',P(-86,74,17),188,.22,-.33)
  }
  posts.forEach((v,i)=>turn('post'+i,'Fit the mounting posts','Thread the cooler kit’s '+socket+' mounting hardware onto post '+(i+1)+' of 4.',v))
  if(air)move('bars','Position the mounting bars','Align both mounting bars over the four spacers. The raised threads face the cooler.',P(-86,74,20),'bars')
  if(air)posts.forEach((v,i)=>turn('bar'+i,'Fasten the mounting bars','Snug the four fasteners diagonally. This is fastener '+(i+1)+' of 4.',v))
 }
 const cooler=()=>{
  focus('CPU cooling','cool',P(-86,74,22),145,.16,-.28)
  const factory=!air&&!p.cool.arctic
  slide('peel',factory?'Remove the cold-plate cap':'Peel the contact film',factory?'Slide the shipping protector off the pump base. Its factory compound is already applied.':'Pull the protective liner away from the copper contact surface.',P(-109,74,39),[1,0])
  if(!factory)action('paste','paste','Dispense thermal compound','Hold the syringe steady at the CPU center. Release inside the green band to leave one small, measured dot.',P(-86,74,17),{ms:1550})
  focus('CPU cooling','cool',P(-86,74,33),air?325:212,.32,-.22)
  move('cool',air?'Lower the heat sink':'Seat the pump block',air?'Align the spring screws with the bridge. Lower the fin stack straight down onto the CPU.':'Center the cold plate and bring the bracket holes over the mounting hardware.',P(-86,74,22),'cool')
  const bolts=air||p.cool.arctic?[P(-86,105,28),P(-86,43,28)]:posts.map(([x,y])=>[x,y,z+33])
  focus('CPU cooling','cool',P(-86,74,27),205,.06,-.08)
  for(let pass=0;pass<2;pass++)bolts.forEach((v,i)=>turn('cold'+pass+i,pass?'Finish tightening':'Start each screw',(pass?'Finish':'Start')+' fastener '+(i+1)+' of '+bolts.length+'. Alternate sides to distribute pressure across the CPU.',v,false,.75))
  if(air){
   focus('CPU cooling','cool',P(-76,74,81),305,.64,-.22)
   move('fans','Clip on the cooler fan assembly','Hook the fan clips over the fin stack with airflow toward the rear I/O.',P(-64,74,p.cool.size-48),'fans')
  }
 }
 prep()
 if(air)cooler()
 const powerSupply=()=>{
  if(harness.length){
   focus('PSU cabling','psu',[psu[0]+78,psu[1],psu[2]],213,Math.PI/2-.19,.12)
   harness.forEach(([id,plug,at],i)=>{
    const label=plug==='GPU'?'GPU power':plug==='ATX'?'motherboard':plug==='EPS'?'CPU':plug==='SATA'?'cooler power':'PCIe '+(i-1)
    move(id,'Connect the '+label+' harness','Use the '+plug+' lead supplied with this modular PSU. Line up the PSU end with the matching port before fitting the supply.',at,id,{plug,precision:8})
    press(id+'Lock','Latch the power lead','Press the '+plug+' housing into the power supply until the clip engages.',[at[0]+15,at[1],at[2]],450)
   })
  }
  focus('Power supply','psu',d?[-50,0,-70]:[-61,-152,0],d?611:490,d?Math.PI-.43:.41,.15)
  move('psu',d?'Use the rear chamber':'Slide into the bottom bay',d?'Orient the fan toward the vented rear panel. Align the inlet with the rear cutout.':'Face the fan toward the floor vent and line the inlet up with the rear opening.',psu,'psu')
  focus('Power supply','psu',[-W,psu[1],psu[2]],270,-Math.PI/2,.06)
  rear.forEach((v,i)=>turn('rear'+i,'Secure the power supply','Fasten rear screw '+(i+1)+' of 4. Keep the power switch off.',v))
 }
 if(!d)powerSupply()
 focus('Case preparation','case',P(-84,0,-4),460,.12,-.1)
 for(const i of [2,3,7]){
  focus('Case preparation','case',P(-39,holes[i][1]*.72,-4),339,.08,.03)
  move('hex'+i,'Locate an ATX standoff','Six posts are fitted on this training tray. Drag a brass post to the highlighted empty ATX hole on the right rail.',holes[i],'hex'+i,{precision:9})
  turn('hexSeat'+i,'Tighten the brass standoff','Use the hex driver to seat the post in the tray. The board must rest on all nine mounting points.',holes[i])
 }
 focus('Motherboard','board',P(-54,0,23),621,.33,.15)
 move('board','Lower the populated board','Align the rear I/O on the left with the chassis cutout. Match the mounting holes to the nine brass posts.',P(-89,0,3),'board')
 focus('Motherboard','board',P(-86,0,3),466,.06,.04)
 holes.forEach((v,i)=>{
  focus('Motherboard','board',P(-86,v[1]*.74,4),342,.025,.03)
  turn('board'+i,'Secure the motherboard','Seat screw '+(i+1)+' of 9. Start near the center, then work across the board to avoid flexing it.',v)})
 if(d)powerSupply()
 function wire(i){
  const [id,label,at]=cables[i]
  focus('Wiring',i<2?'psu':i===6?'case':i>=5?'cool':'case',at,146,i===0?-.035:.06,at[1]<-115?.24:at[1]>100?.11:-.15)
  move(id,'Route '+label,i===9?'Mate the wide, L-shaped SATA power connector on the pump breakout with the PSU lead at the cable channel.':'Match the connector to its keyed header. '+(i===0?'Use the CPU lead, not a PCIe plug.':i===2?'Follow the PWR SW pin pair on the front-panel header.':'Keep the lead clear of the fans.'),at,id,{precision:7,plug:['EPS','ATX','Switch','USB','Audio','CPU fan','Case fan','Pump','USB 2','SATA'][i]})
  press(id+'Lock','Seat '+label,'Push the plug straight in until the housing is flush.',[at[0],at[1],at[2]+9],500)
 }
 wire(0);wire(1);wire(2);wire(3);wire(4);wire(6)
 if(!air){
  focus('Radiator','cool',[0,H-43,cz],571,.21,-.43)
  move('rad','Align the roof radiator','Line up the '+p.cool.rad+' mm radiator and fan assembly with the top exhaust rails.',[-7,H-33,cz],'rad')
  focus('Radiator','cool',[-7,H,cz],p.cool.rad*1.44,.08,1.38)
  rad.forEach((v,i)=>turn('roof'+i,'Fasten the radiator','Secure corner '+(i+1)+' of 4 in a cross pattern with the short case screws.',v))
  cooler()
 }
 wire(5)
 if(cables.length>7){wire(7);wire(8);wire(9)}
 focus('Graphics card','gpu',[-W+16,-46,cz+20],215,1.18,-.12)
 covers.forEach((v,i)=>{
  turn('slot'+i,'Release the expansion cover','Remove bracket screw '+(i+1)+' of '+covers.length+' for the upper x16 slot.',v,true)
  slide('remove'+i,'Pull out the slot cover','Slide this cover inward and out of its rail.',[-W+6,v[1],cz],[1,0])
 })
 focus('Graphics card','gpu',P(-84,-20,17),181,.18,-.19)
 slide('pcie','Open the PCIe catch','Push the lock at the right end of the upper reinforced x16 slot outward.',P(-61,-20,15),[1,0])
 focus('Graphics card','gpu',P(-56,-36,62),560,.3,.3)
 move('gpu','Align the graphics card','Bring the gold edge over the upper PCIe slot while guiding the bracket into the open rear slots.',P(-119,-20,18),'gpu')
 press('gpuPress','Engage the PCIe catch','Press the card into the slot until the retaining clip springs back.',P(-85,-20,p.gpu.depth+17))
 focus('Graphics card','gpu',[-W+14,-43,cz+54],185,1.16,-.11)
 covers.slice(0,2).forEach((v,i)=>turn('gpuBolt'+i,'Secure the GPU bracket','Anchor the card to the rear frame. Tighten bracket screw '+(i+1)+' of 2.',v))
 gpuLeads.forEach((at,i)=>{
  focus('GPU power','psu',at,169,.3,.16)
  move('power'+i,'Align GPU power',p.gpu.pins?'Fit PCIe 8-pin plug '+(i+1)+' of '+gpuLeads.length+'. Match the clip with the socket ridge.':'Align the 16-pin plug with the card. Keep the lead straight at the connector.',at,'power'+i,{precision:7,plug:p.gpu.pins?'PCIe':'GPU'})
  press('powerSeat'+i,'Check the plug is flush','Press until the latch engages. Leave no exposed gap between the plug and socket.',at)
 })
 focus('Finish','case',[0,-8,0],780,2.63,.2)
 move('back','Close the rear chamber','Fit the rear panel over the cable space and align its rails.',[0,0,-D],'back')
 focus('Finish','case',[0,-8,0],780,.55,.2)
 move('glass','Refit the side glass','Guide the side panel onto the chassis rails and align its top edge.',[0,0,D],'glass')
 return ops
}
