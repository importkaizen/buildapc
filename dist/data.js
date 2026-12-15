import {operations} from './mechanics.js'
// Reference dimensions are millimetres. Prices are illustrative USD estimates.
export const names = {cpu:"Processor",gpu:"Graphics card",board:"Motherboard",ram:"Memory",ssd:"Storage",cool:"CPU cooler",psu:"Power supply",case:"Case"}
export const keys=Object.keys(names)
const part=(name,price,spec,props={})=>({name,price,spec,...props})
const cpu=(name,price,cores,threads,clock,watts,socket='AM5')=>part(name,price,[socket,cores+' cores',threads+' threads',clock+' GHz boost',watts+' W '+(socket.startsWith('AM')?'TDP':'max turbo')],{socket,watts,cores,threads})
const gpu=(model,price,vram,watts,min,len,depth,height)=>part('GeForce RTX '+model,price,['NVIDIA Founders Edition',vram+' GB GDDR6X',len+' mm',watts+' W TGP',min+' W PSU'],{model,vram,watts,min,len,depth,height})
const board=(chip,price,socket,mem)=>part('MSI MAG '+chip+' Tomahawk'+(mem===4?' D4':''),price,[socket,'DDR'+mem,'ATX','Wi-Fi','PCIe 4.0 NVMe'],{chip,socket,mem})
const ram=(size,speed,mem,price,white=false)=>part('Corsair Vengeance RGB '+size+'GB'+(white?' White':''),price,['2 × '+size/2+' GB','DDR'+mem+'-'+speed,mem===4?'PRO SL':'RGB',white?'White':'Black'],{size,speed,mem,white})
const cool=(rad,price,white=false)=>part('NZXT Kraken Elite '+rad+' RGB'+(white?' White':''),price,[rad+' mm AIO','AM5','LGA1700',white?'White':'Black'],{rad,white})
const chassis=(model,white=false)=>part('NZXT H'+model+' Flow'+(white?' White':' Black'),model===9?160:95,[model===9?'2023':'2024','ATX',model===9?'Dual chamber':'Mid tower',(model===9?435:410)+' mm GPU',(model===9?360:240)+' mm top radiator'],{dual:model===9,white,clearance:model===9?435:410,top:model===9?360:240})
export const catalog={
 cpu:[cpu('AMD Ryzen 7 9800X3D',399,8,16,5.2,120),cpu('AMD Ryzen 7 7800X3D',339,8,16,5,120),cpu('AMD Ryzen 5 7600',189,6,12,5.1,65),cpu('Intel Core i5-13600K',249,14,20,5.1,181,'LGA1700')],
 gpu:[gpu('4080 SUPER',999,16,320,750,304,137,61),gpu('4090',1599,24,450,850,304,137,61),gpu('4070 SUPER',599,12,220,650,244,112,35)],
 board:[board('B650',209,'AM5',5),board('Z790',259,'LGA1700',5),board('Z790',219,'LGA1700',4)],
 ram:[ram(32,6000,5,119),ram(64,6000,5,219),ram(32,6000,5,129,true),ram(32,3600,4,89)],
 ssd:[1,2,4].map((tb,i)=>part('Samsung 990 PRO '+tb+'TB',[109,169,309][i],[tb+' TB','M.2 2280','PCIe 4.0 x4','NVMe'],{tb})),
 cool:[cool(360,279),cool(240,229),cool(360,289,true),cool(240,239,true)],
 psu:[750,850,1000].map((w,i)=>part('Corsair RM'+w+'e',[109,129,179][i],[w+' W','80 PLUS Gold','ATX','Modular'],{w})),
 case:[chassis(9),chassis(9,true),chassis(5),chassis(5,true)]
}
// New entries are appended to retain the indices used by saved builds.
for(const [name,price,cores,threads,boost,power,socket] of [
 ['AMD Ryzen 5 9600X',179,6,12,5.4,65],
 ['AMD Ryzen 7 9700X',269,8,16,5.5,65],
 ['AMD Ryzen 5 7600X',159,6,12,5.3,105],
 ['AMD Ryzen 7 7700X',229,8,16,5.4,105],
 ['AMD Ryzen 9 9900X',359,12,24,5.6,120],
 ['AMD Ryzen 9 9950X',529,16,32,5.7,170],
 ['AMD Ryzen 9 9950X3D',579,16,32,5.7,170],
 ['AMD Ryzen 5 5500',99,6,12,4.2,65,'AM4'],
 ['AMD Ryzen 5 5600',129,6,12,4.4,65,'AM4'],
 ['AMD Ryzen 5 5600X',135,6,12,4.6,65,'AM4'],
 ['AMD Ryzen 7 5700X',169,8,16,4.6,65,'AM4'],
 ['AMD Ryzen 7 5800X',179,8,16,4.7,105,'AM4'],
 ['Intel Core i5-12400F',119,6,12,4.4,117,'LGA1700'],
 ['Intel Core i5-14400F',159,10,16,4.7,148,'LGA1700'],
 ['Intel Core i5-14600K',219,14,20,5.3,181,'LGA1700'],
 ['Intel Core i7-14700K',329,20,28,5.6,253,'LGA1700'],
 ['Intel Core i9-14900K',429,24,32,6,253,'LGA1700'],
 ['Intel Core Ultra 5 245K',209,14,14,5.2,159,'LGA1851'],
 ['Intel Core Ultra 7 265K',299,20,20,5.5,250,'LGA1851'],
 ['Intel Core Ultra 9 285K',499,24,24,5.7,250,'LGA1851']
])catalog.cpu.push(cpu(name,price,cores,threads,boost,power,socket))
for(const [model,edition,price,vram,watts,min,len,depth,height,pins,fans] of [
 ['5090','NVIDIA Founders Edition',1999,32,575,1000,304,137,40,0,2],
 ['5080','NVIDIA Founders Edition',999,16,360,850,304,137,40,0,2],
 ['5070','NVIDIA Founders Edition',549,12,250,650,242,112,40,0,2],
 ['5090','ASUS ROG Astral OC',2799,32,575,1000,358,149,76,0,3],
 ['5070 Ti','ASUS PRIME OC',819,16,300,750,304,126,50,0,3],
 ['5060 Ti','ASUS Dual OC',449,16,180,550,229,120,50,1,2],
 ['5060','Gigabyte WINDFORCE OC',299,8,145,550,199,116,40,1,2],
 ['3060','MSI Ventus 2X OC',259,12,170,550,235,124,42,1,2],
 ['9070 XT','Gigabyte Gaming OC',679,16,304,850,288,132,56,3,3],
 ['9060 XT','Sapphire Pulse',359,16,170,450,240,124,46,1,2],
 ['7900 XTX','AMD Reference',899,24,355,800,287,123,51,2,3],
 ['7900 XT','AMD Reference',699,20,315,750,276,113,51,2,3],
 ['7800 XT','AMD Reference',479,16,263,700,267,111,50,2,2],
 ['7600','AMD Reference',249,8,165,550,204,111,40,1,2]
]){
 const amd=Number(model[0])>=7,mem=amd||model==='3060'?'GDDR6':'GDDR7'
 catalog.gpu.push(part((amd?'Radeon RX ':'GeForce RTX ')+model,price,[edition,vram+' GB '+mem,len+' mm',watts+' W',min+' W PSU'],{model,vram,watts,min,len,depth,height,pins,fans,amd,custom:!edition.startsWith('NVIDIA')}))
}
for(const [name,price,chip,socket,mem,mark,white] of [
 ['MSI MAG B550 Tomahawk',135,'B550','AM4',4,'TOMAHAWK'],
 ['Gigabyte B550 Eagle WIFI6',125,'B550','AM4',4,'EAGLE'],
 ['ASUS TUF Gaming B550-Plus',149,'B550','AM4',4,'TUF'],
 ['Gigabyte B650 Eagle AX',159,'B650','AM5',5,'EAGLE'],
 ['Gigabyte B850 AORUS Elite WIFI7',219,'B850','AM5',5,'AORUS'],
 ['MSI MAG B850 Tomahawk MAX WIFI',229,'B850','AM5',5,'TOMAHAWK'],
 ['ASUS ROG Strix B850-A Gaming WIFI',269,'B850','AM5',5,'STRIX',true],
 ['ASUS Prime Z790-P WIFI',199,'Z790','LGA1700',5,'PRIME',true],
 ['MSI PRO B760-P WIFI DDR4',135,'B760','LGA1700',4,'PRO'],
 ['MSI MAG Z890 Tomahawk WIFI',269,'Z890','LGA1851',5,'TOMAHAWK'],
 ['ASUS TUF Gaming Z890-Plus WIFI',279,'Z890','LGA1851',5,'TUF']
])catalog.board.push(part(name,price,[socket,'DDR'+mem,'ATX',chip,'M.2 NVMe'],{socket,mem,chip,mark,white}))
for(const [line,size,speed,mem,price,led,white] of [
 ['Corsair Vengeance LPX',16,3200,4,42],['Corsair Vengeance LPX',32,3200,4,69],
 ['Corsair Vengeance LPX',64,3200,4,129],['G.Skill Ripjaws V',16,3200,4,45],
 ['G.Skill Ripjaws V',32,3600,4,75],['Corsair Vengeance RGB',16,5200,5,82,true],
 ['G.Skill Flare X5',32,6000,5,109],['G.Skill Flare X5',64,6000,5,205],
 ['G.Skill Trident Z5 RGB',32,6400,5,139,true],['G.Skill Trident Z5 RGB',64,6400,5,249,true,true],
 ['Kingston FURY Beast',32,5600,5,95],['Kingston FURY Beast',64,5600,5,189]
])catalog.ram.push({...ram(size,speed,mem,price,white),name:line+' '+size+'GB',spec:['2 × '+size/2+' GB','DDR'+mem+'-'+speed,led?'RGB':'Non-RGB',white?'White':'Black'],led:!!led,mark:line.split(' ')[1]})
for(const [series,prices] of [['Kingston NV3',[62,116,235]],['WD Black SN850X',[89,149,289]],['Crucial T500',[85,159,309]],['Samsung 980 PRO',[92,155]],['WD Blue SN580',[65,119]]]){
 prices.forEach((price,i)=>{
  const tb=2**i
  catalog.ssd.push(part(series+' '+tb+'TB',price,[tb+' TB','M.2 2280','PCIe 4.0 x4','NVMe'],{tb,series}))
 })
}
for(const [name,price,size,towers,white] of [
 ['Thermalright Peerless Assassin 120 SE',39,155,2],
 ['Thermalright Phantom Spirit 120 SE',42,154,2],
 ['Thermalright Assassin X 120 Refined SE',21,148,1],
 ['Cooler Master Hyper 212 Black',35,152,1],
 ['Noctua NH-D15S chromax.black',109,160,2],
 ['Thermalright Peerless Assassin 120 White',49,157,2,true]
])catalog.cool.push(part(name,price,['Air',size+' mm tall',towers===2?'Dual tower':'Single tower',white?'White':'Black'],{air:true,size,towers,white,rad:0}))
for(const rad of [240,360])catalog.cool.push({...cool(rad,rad===240?89:119),name:'ARCTIC Liquid Freezer III Pro '+rad,spec:[rad+' mm AIO','Black','Non-RGB'],arctic:true})
for(const [name,w,price,grade,modular] of [
 ['MSI MAG A650BN',650,59,'Bronze',false],['MSI MAG A750GL PCIE5',750,89],['MSI MAG A850GL PCIE5',850,109],
 ['Corsair RM1000x',1000,199],['Corsair RM1200x SHIFT',1200,259],['Seasonic Focus GX-850',850,139],
 ['be quiet! Pure Power 12 M',550,85],['be quiet! Straight Power 12',1200,269,'Platinum']
])catalog.psu.push(part(name+(name.startsWith('be quiet')?' '+w+'W':''),price,[w+' W','80 PLUS '+(grade||'Gold'),'ATX',modular===false?'Fixed cables':'Modular'],{w,brand:name.split(' ')[0],line:name.slice(name.indexOf(' ')+1)}))
for(const white of [false,true]){
 for(const [series,brand,style,price,dual,clearance,top,maxAir] of [
  ['Fractal Design North TG','Fractal','north',149,false,355,240,170],
  ['Corsair FRAME 4000D RS ARGB','Corsair','frame',129,false,430,360,170],
  ['Lian Li O11 Vision Compact','Lian Li','vision',139,true,408,360,167]
 ])catalog.case.push(part(series+(white?' White':' Black'),price,['ATX',dual?'Dual chamber · mesh top':'Mid tower',clearance+' mm GPU',top+' mm top radiator'],{white,style,brand,dual,clearance,top,maxAir}))
}
for(const q of catalog.cool)if(!q.air)q.spec=[q.rad+' mm AIO',q.arctic?'Non-RGB':'RGB',q.white?'White':'Black']
for(const q of catalog.case)q.maxAir??=q.dual?165:170
for(const k of keys)catalog[k].forEach((p,i)=>{
 p.k=k;p.i=i
 p.brand??=k==='gpu'?(p.amd?'AMD':'NVIDIA'):p.name.startsWith('Cooler Master')?'Cooler Master':p.name.startsWith('be quiet!')?'be quiet!':p.name.split(' ')[0]
 if(k==='gpu')p.edition=p.spec[0]
})

export const presets=[
 ['Midnight', [0,0,0,0,1,0,1,0],0],
 ['Frost', [0,1,0,2,2,2,2,1],1],
 ['Compact', [2,2,0,0,0,1,0,2],2],
 ['Ember', [3,0,2,3,1,1,1,2],3]
]
export const palettes=[['Aurora','#7961ff','#41caff','#eb70ff'],['Ice','#53cdff','#ecffff','#7394ff'],['Mint','#17e3b0','#b0ffdd','#30c4ff'],['Ember','#ff5333','#ffaa45','#ff3466'],['Rose','#fd60ac','#ffd1d9','#ff4567'],['White','#d6e1ff','#ffffff','#dae2ff'],['Off','#393d46','#52555d','#232731']]
export const fromIds=ids=>Object.fromEntries(keys.map((k,i)=>[k,catalog[k][ids[i]]||null]))
export const total=p=>keys.reduce((s,k)=>s+(p[k]?.price||0),0)
export const load=p=>(p.cpu?.watts||0)+(p.gpu?.watts||0)+(p.board?40:0)+(p.ram?(p.ram.size===64?16:10):0)+(p.ssd?5:0)+(p.cool?(p.cool.air?5:p.cool.rad===360?20:15):0)+(p.case?10:0)
export const ready=p=>keys.every(k=>!!p[k])
export const powerLead=p=>p.gpu.pins?(p.gpu.pins===1?'8-pin PCIe cable':p.gpu.pins+' × 8-pin PCIe cables'):'16-pin GPU cable'
export function issues(p){
 const {cpu,board,ram,gpu,psu,cool}=p,c=p.case,list=[]
 const fail=(keys,text)=>list.push({keys,text})
 if(cpu&&board&&cpu.socket!==board.socket)fail(['cpu','board'],cpu.name+' requires '+cpu.socket+'. This board uses '+board.socket+'.')
 if(ram&&board&&ram.mem!==board.mem)fail(['board','ram'],'This board requires DDR'+board.mem+'. This kit is DDR'+ram.mem+'.')
 if(!board&&ram&&cpu&&!catalog.board.some(b=>b.socket===cpu.socket&&b.mem===ram.mem))fail(['cpu','ram'],'No '+cpu.socket+' board in the catalog supports DDR'+ram.mem+'.')
 if(gpu&&c&&gpu.len>c.clearance)fail(['case','gpu'],'The '+gpu.len+' mm GPU exceeds this case’s '+c.clearance+' mm clearance.')
 if(cool&&c&&cool.rad>c.top)fail(['cool','case'],'This case fits up to a '+c.top+' mm top radiator. This cooler needs '+cool.rad+' mm.')
 if(cool?.air&&c&&cool.size>c.maxAir)fail(['cool','case'],'The tower is taller than the '+c.maxAir+' mm cooler limit.')
 if(cool?.size===165&&(!ram&&((board?.mem===5)||(!board&&cpu&&['AM5','LGA1851'].includes(cpu.socket)))))fail(['cool',board?'board':'cpu'],'The NH-D15 dual-fan layout needs low-profile memory. This catalog only models that fit with DDR4 LPX kits.')
 if(psu&&gpu&&psu.w<gpu.min)fail(['psu','gpu'],gpu.name+' needs a '+gpu.min+' W or larger PSU.')
 else if(psu&&psu.w<load(p))fail(['psu','cpu','gpu'],'Estimated load of '+load(p)+' W exceeds this '+psu.w+' W PSU.')
 else if(psu&&gpu&&psu.w<load(p)+keys.reduce((w,k)=>w+(p[k]?0:({cpu:65,board:40,ram:10,ssd:5,cool:5,case:10}[k]||0)),0))fail(['psu','gpu','cpu'],'Even the lowest-power remaining choices exceed this PSU. Select a higher wattage.')
 return list
}

export function steps(p){return operations(p)}
