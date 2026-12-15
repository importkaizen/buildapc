import {tau,cos,sin,PI,min,max} from './engine.js'
export function finish(g,w,h,colors,vertical=false){
 const grad=g.createLinearGradient(0,0,vertical?0:w,vertical?h:0)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
 g.fillStyle=grad;g.fillRect(0,0,w,h)
}
export function label(g,text,x,y,size,color='#fff',weight=700,limit=9999){
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.font=weight+' '+size+'px Arial, sans-serif';g.fillText(text,x,y,limit)
}
function circle(g,x,y,r,fill,line=0){
 g.beginPath();g.arc(x,y,r,0,tau)
 if(line){g.strokeStyle=fill;g.lineWidth=line;g.stroke()}else{g.fillStyle=fill;g.fill()}
}
export function textures(at,p,palette,off){
 const [,l,m,r]=palette,white=p.case.white,metal=['#85878e','#37383e','#15161b','#5d626f']
 const paint=at.paint
 function fan(light=false,rgb=true,brand=p.case.brand){
  const uv=paint('fan'+light+rgb+brand,512,512,(g,w,h)=>{
   g.translate(256,256)
   const base=light?'#d7d8e1':'#191920',black=light?'#bbbcc5':'#0b0b0e'
   const lit=rgb&&!off
   const ring=g.createConicGradient(0,0,0)
   ;[l,r,l,m,l].forEach((c,i)=>ring.addColorStop(i/4,c))
   const gloss=g.createLinearGradient(-190,-190,190,230)
   ;(light?['#9196a7','#fff','#858995','#e2e5ef']:['#191921','#656775','#15151a','#434756']).forEach((c,i)=>gloss.addColorStop(i/3,c))
   circle(g,0,0,254,gloss)
   circle(g,0,0,249,black)
   circle(g,0,0,241,base)
   circle(g,0,0,224,black)
   for(let j=0;j<9;j++){
    g.rotate(tau/9)
    let grad=g.createLinearGradient(-42,-165,95,-40)
    ;(lit?['#554d83','#342e59','#171826','#393951']:light?['#898e9a','#d6d8de','#9497a1','#fff']:['#30323c','#191a21','#101116','#373844']).forEach((s,i)=>grad.addColorStop(i/3,s))
    g.beginPath();g.moveTo(-49,-46);g.bezierCurveTo(-85,-100,-80,-186,-33,-220);g.quadraticCurveTo(42,-229,94,-195);g.bezierCurveTo(2,-145,58,-86,8,-42);g.closePath()
    g.fillStyle=grad;g.fill()
    g.strokeStyle='#c4cfff26';g.lineWidth=2;g.stroke()
   }
   if(lit){
    g.save();g.globalCompositeOperation='screen'
    g.globalAlpha=.56;circle(g,0,0,231,ring,17)
    for(let j=0;j<13;j++){g.globalAlpha=.064;circle(g,0,0,223-j*4,ring,17+j*9)}
    g.globalAlpha=.99;circle(g,0,0,232,ring,19)
    g.globalAlpha=.95;circle(g,0,0,238,ring,3)
    g.globalAlpha=.77;circle(g,0,0,229,'#fafaff',7)
    for(let j=0;j<9;j++){g.globalAlpha=.052;circle(g,0,0,74+j*4,ring,20+j*7)}
    g.globalAlpha=.87;circle(g,0,0,74,ring,7)
    g.restore()
   }
   circle(g,0,0,71,black);circle(g,0,0,68,gloss);circle(g,0,0,64,base)
   if(rgb)label(g,brand.toUpperCase(),0,2,brand.length>5?17:25,light?'#888a95':'#bcc1d3',900)
   for(let i=0;i<4;i++){
    g.rotate(PI/2);circle(g,211,211,14,gloss);circle(g,211,211,10,black);g.fillStyle=base;g.fillRect(204,209,14,4);g.fillRect(209,204,4,14)
   }
  })
  uv.rotor=true;return uv
 }
 const pump=paint('pump',384,384,(g,w,h)=>{
  g.translate(w/2,h/2);circle(g,0,0,192,'#111116')
  const ring=g.createConicGradient(0,0,0)
  ;[l,r,l,m,l].forEach((c,i)=>ring.addColorStop(i/4,c))
  if(!off){
   g.shadowColor=l;g.shadowBlur=26;circle(g,0,0,177,ring,18)
   circle(g,0,0,174,'#ffffffb0',4)
   g.shadowBlur=0;label(g,p.cool.brand.toUpperCase(),0,5,p.cool.arctic?52:72,'#f6f4ff',900)
  }
 })
 const grille=(light=white)=>paint('grille'+light,512,512,(g,w,h)=>{
  finish(g,w,h,light?['#ffffff','#b7bdce','#f3f4f8']:['#41434f','#24262e','#393b42'])
  for(let i=0;i<64;i++)for(let j=0;j<64;j++)circle(g,4+i*8,4+j*8,3,light?'#636777':'#08080d')
 })
 const glass=paint('glass',512,512,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h*.7)
  ;[[0,'#9bc0ff47'],[.17,'#bbd9ff09'],[.45,'#55499404'],[.53,'#c8d6f911'],[.531,'#769ddd01'],[.72,'#6d7eee04'],[.98,'#d7eaff26'],[1,'#eaddff39']].forEach(([i,c])=>grad.addColorStop(i,c))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 })
 let seed=8903
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const pcb=paint('pcb',768,960,(g,w,h)=>{
  finish(g,w,h,['#17181e','#272930','#121318'])
  for(let i=0;i<80;i++){
   g.save();g.translate(rand()*w,rand()*h);g.rotate(Math.floor(rand()*4)*PI/2)
   g.strokeStyle=i%2?'#444551':'#111217';g.lineWidth=1.5
   for(let j=0;j<6;j++){g.beginPath();g.moveTo(0,0);g.lineTo(0,60);g.lineTo(30,90);g.lineTo(30,160);g.stroke();g.translate(4,-2)}g.restore()
  }
  for(let i=0;i<510;i++){
   let x=w*rand(),y=h*rand();g.fillStyle='#88898d';g.fillRect(x,y,11,4);g.fillStyle='#212128';g.fillRect(x+2,y,7,4)
  }
  for(let i=0;i<32;i++){
   let x=w*rand(),y=h*rand();g.fillStyle='#101116';g.fillRect(x,y,27,25);g.fillStyle='#808089'
   for(let j=0;j<8;j++){g.fillRect(x+j*3,y-3,1,3);g.fillRect(x+j*3,y+25,1,3)}
  }
  label(g,p.board.name.toUpperCase(),320,708,17,'#92969f')
 })
 const cpu=paint('cpu',300,300,(g,w,h)=>{
  finish(g,w,h,['#aaa8a5','#e2e0dd','#c9cacc','#ebebef','#a0a2a7'])
  const amd=p.cpu.socket.startsWith('AM')
  label(g,amd?'AMD':'intel',150,62,25,'#32343a')
  label(g,amd?'RYZEN':p.cpu.name.includes('Ultra')?'ULTRA':'CORE '+p.cpu.name.split(' ')[2].split('-')[0],150,128,56,'#37383a',800)
  label(g,p.cpu.name,150,185,17,'#363538')
  label(g,'100-00000   •   '+p.cpu.socket,150,214,12,'#3a3a3f')
  for(let i=0;i<140;i++)g.fillStyle='#2c2c31',g.fillRect(47+rand()*27,235+rand()*27,2,2)
 })
 const ssd=paint('ssd',512,136,(g,w,h)=>{
  finish(g,w,h,['#101119','#23242a','#09090c']);label(g,p.ssd.brand.toUpperCase(),98,35,24);label(g,'NVMe SSD',100,66,18,'#bbb')
  if(p.ssd.series)label(g,p.ssd.series.slice(p.ssd.brand.length+1),345,65,54,p.ssd.brand==='WD'?'#73bfff':'#e0dcde',700,273);else {label(g,'990',276,65,75);label(g,'PRO',408,65,53,'#f03d2d')};label(g,p.ssd.tb+'TB',98,105,23,'#efece9')
  for(let j=0;j<100;j++){g.fillStyle='#bbb';g.fillRect(225+rand()*230,105,1,15)}
 })
 const gpu=paint('gpu',1024,192,(g,w,h)=>{
  const edge=p.gpu.model==='4090'
  finish(g,w,h,edge?['#86847b','#c6c1b8','#434244','#88847d']:['#55565e','#8c909b','#32343e','#62636b'])
  g.fillStyle='#0a0b10';g.beginPath();g.roundRect(15,13,994,166,19);g.fill()
  for(let i=0;i<213;i++){g.fillStyle=i%3?'#2c2c32':'#42434a';g.fillRect(21+4.6*i,22,1.8,147)}
  g.fillStyle='#14151a';g.fillRect(41,22,501,147)
  label(g,p.gpu.amd?'RADEON':'GEFORCE RTX',288,100,54,off?'#92929a':p.gpu.amd?'#ff5254':'#f9faff',800);if(p.gpu.custom)label(g,p.gpu.spec[0].toUpperCase(),687,98,24,'#dbdfeb',700,240)
  g.fillStyle='#111116';g.fillRect(835,22,139,147)
  label(g,p.gpu.model.split(' ')[0],906,93,32,'#999ca6')
  if(p.gpu.model.includes('SUPER'))label(g,'SUPER',906,120,16,'#858687')
 })
 const rgb=paint('rgb',32,512,(g,w,h)=>finish(g,w,h,[m,l,r,l,m],true))
 const psu=paint('psu',384,178,(g,w,h)=>{
  finish(g,w,h,['#0e1015','#34343a','#111113'])
  label(g,p.psu.brand.toUpperCase(),192,48,25);label(g,p.psu.line||'RM'+p.psu.w+'e',192,108,54,'#fafafa',700,338)
 })
 const logo=(s,color='#e5e5ed')=>paint(s+color,288,80,(g,w,h)=>label(g,s,w/2,h/2,58,color,900,w-6))
 return {fan,pump,grille,glass,pcb,cpu,ssd,gpu,rgb,psu,logo}
}
