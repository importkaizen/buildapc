import {layout} from './mechanics.js'
import {atlas,mesh,add,sub,mul,mix,neg,rgb,X,Y,Z,O,cross,bezier,cos,sin,tau,min,max,abs} from './engine.js'
import {textures} from './textures.js'
import {palettes} from './data.js'
export function model(p,mode){
 const dual=p.case.dual,white=p.case.white,wc=p.cool.white,off=mode===6,pal=palettes[mode]
 const ac=rgb(pal[1]),blue=rgb(pal[2]),pink=rgb(pal[3])
 const a=atlas(),tex=textures(a,p,pal,off)
 const z=dual?-30:-75,D=dual?145:111,H=dual?232:249,W=dual?233:227,cz=dual?52:6
 const frame=white?0xd9dce4:0x262831,frameHi=white?0xe3e6ed:0x353741,back=white?0xb1b5c0:0x171820,steel=0x666873,ink=0x101017,black=0x18191f
 const cooler=wc?0xd8dce6:0x1b1c23
 function light([x,y,d],n,c){
  const [nx,ny,nz]=n
  let v=.73+.23*ny+.14*nz-.14*nx+.07*sin(x*.021+d*.015)+.048*cos(y*.041)
  if(d<-12&&d>z-16&&y<H-10&&y>10-H)v*=.76
  let b=mul(c,v)
  if(!off&&y<H-1&&y>4-H&&d>z-43&&x<W-1&&x>1-W){
   const power=(x>65&&x<210&&dual?.2:.036)+.245*Math.exp(-abs(y+H-35)/55)+.135*Math.exp(-abs(y-H+45)/54)
   const color=mix(ac,y<0?blue:pink,.14+.16*sin((x+y)*.016))
   b=add(b,mul(color,power*(.5+.24*nz+.16*ny)))
  }
  return b
 }
 const {group,box,plane,face,cylinder,tube,finish}=mesh(a,light)
 const decal=(pos,w,h,t,u=X,v=Y,intensity=1,alpha=1)=>plane(pos,w,h,u,v,[255*intensity,255*intensity,255*intensity],t,0,alpha,false)
 const screw=(pos,r=2,u=X,v=Y)=>{
  const n=cross(u,v)
  cylinder(pos,r,1.4,steel,u,v,8,black)
  for(let i of [1,-1])plane(add(pos,n),r*1.5,r*.32,mul(add(u,mul(v,i)),.707),mul(sub(v,mul(u,i)),.707),ink)
 }
 function fan(pos,size,u=X,v=Y,light=white,lit=true,thickness=24){
  const n=cross(u,v),color=light?0xd7dbe4:0x191920
  box(pos,size-1,size-1,thickness,color,3,.24,[u,v,n])
  for(const s of [-1,1]){
   const t=add(pos,mul(n,s*(thickness/2+.22)))
   decal(t,size-3,size-3,tex.fan(light,lit,thickness===25?p.cool.brand:p.case.brand),u,mul(v,s))
   if(s<0)for(let j=0;j<4;j++){
    const x=cos(j*tau/4+.5),y=sin(j*tau/4+.5),axis=add(mul(u,x),mul(v,y)),b=add(mul(u,-y),mul(v,x))
    box(sub(add(t,mul(axis,size*.31)),n),size*.4,4,1.4,color,0,0,[axis,b,n])
   }
  }
  if(lit&& !off){
   for(let s of [-1,1]){
    const c=add(pos,mul(v,s*size/2))
    box(c,size*.74,1,3.8,0x101019,0,0,[u,v,n])
    decal(add(c,mul(v,s*.65)),size*.71,2.1,tex.rgb,u,n,1)
   }
  }
 }
 // Removable chassis rails, rear I/O and expansion slots.
 group('case')
 const kit=layout(p),{P,holes,posts,covers,gpuLeads}=kit
 group('back')
 box([0,0,-D+3],W*2,H*2,6,frame,2)
 group('case')
 box([0,0,z-10],2*W-14,H*2-20,6,back,1)
 if(dual){
  // Cable management channels and the PSU support in the second chamber.
  for(const y of [-73,85]){
   box([-133,y,-86],166,6,89,frame,1)
   box([-133,y,-129],166,10,6,frameHi,1)
   for(let i=-3;i<=3;i++)screw([-133+20*i,y,-133],2,X,neg(Y))
  }
  for(const x of [-36,48,136]){
   box([x,0,-61],18,354,27,frame,2)
   for(const j of [-1,0,1])box([x,j*109,-77],31,17,8,black,2)
  }
  for(let i=0;i<3;i++)decal([140,(i-1)*120,-44],110,115,tex.grille(),neg(X),Y,.7)
 }
 for(let i of [-1,1]){
  box([51,i*114,z-5],21,84,4,ink,2)
  for(let j=-4;j<=4;j++)box([51,i*114+j*8,z-2],17,1.6,2,frameHi)
 }
 if(!dual)for(let x of [84,132,169])box([x,0,z-5],14,255,7,frame,2)
 // Rear frame has a real opening behind the removable PCIe blanks.
 for(const [a,b] of [[-H,-146],[-10,H]])box([-W+4,(a+b)/2,0],8,b-a,2*D,frame,1)
 for(const [a,b] of [[-D,cz-68],[cz+62,D]])box([-W+4,-78,(a+b)/2],8,136,b-a,frame,1)
 box([-W+2,-78,cz+51],3,134,15,frameHi,1)
 box([W-5,0,(-D+z-5)/2],10,H*2,D+z-5,frame,2)
 box([0,H-10,0],W*2,20,D*2,frame,2.5,.26)
 box([0,-H+(dual?12:3),0],W*2,dual?24:6,D*2,frame,2.7,.27)
 for(let s of [-1,1])for(const k of [-1,1]){
  box([s*(W-39),-H-9,k*(D-32)],49,19,43,frame,3)
  box([s*(W-39),-H-19,k*(D-32)],41,4,36,ink,1)
 }
 for(const side of [-1,1]){
  const x=(side<0?-W+8:W-6)
  box([x,0,-D+6],14,2*H,11,frameHi,1)
  box([x,0,z-3],12,2*H,10,frame,1)
 }
 box([-W+8,0,D-6],16,2*H,12,frame,1.3)
 for(let s of [-1,1]){
  box([0,s*(H-19),D-3],W*2,4,6,frameHi,.8)
  box([W-2,s*(H-17),0],4,4,2*D,frameHi,.8)
 }
 // Filter mesh, power switch, indicator and USB ports.
 for(let i=-1;i<=1;i++)decal([i*128,H+.26,cz],128,143,tex.grille(),X,neg(Z),.85)
 if(dual)for(let i=-1;i<=1;i++)decal([i*128,H+.26,-79],128,97,tex.grille(),X,neg(Z),.78)
 cylinder([W-19,H+1,cz+42],9,2,off?steel:0xb7baff,X,neg(Z),36)
 cylinder([W-19,H+2,cz+42],7.4,2,frame,X,neg(Z),36)
 for(let i=0;i<3;i++){
  box([W-19,H+.5,cz+14-18*i],6,1,13,ink)
  box([W-19,H+1,cz+14-18*i],2,1,10,steel)
 }
 cylinder([W-19,H+.5,cz-46],3.7,1.4,ink,X,neg(Z),16)
 group('back')
 for(let i=-1;i<=1;i++){
  decal([125,i*129,-D-.3],125,129,tex.grille(),neg(X),Y,.72)
  if(dual)decal([-126,i*129,-D-.3],128,129,tex.grille(),neg(X),Y,.72)
 }
 group('case')
 for(let i=0;i<7;i++){
  const pt=[-W+2,-21-i*19,cz-3]
  if(i<covers.length)group('cover'+i)
  box(pt,7,16,130,back,1)
  for(let s of [-1,1])decal(add(pt,[s*3.6,0,0]),111,12,tex.grille(),Z,Y,.67)
  if(i<covers.length)group('slot'+i)
  screw(add(pt,[5,0,54]),3,neg(Z),Y);group('case')
 }
 for(const s of [-1,1])decal([-W+s*9,98,cz],119,119,tex.grille(),Z,Y,.56)
 if(dual){
  box([53,0,z+1],28,373,25,frame,2)
  for(let y of [-115,0,115]){
   box([48,y,z+15],16,87,5,ink,2)
   for(let j=-3;j<=3;j++)box([48,y+j*10,z+18],14,1,1,steel)
  }
  for(let i of [-1,0,1]){
   fan([148,120*i,z+7],120)
   fan([i*120,-H+37,cz],120,X,neg(Z))
  }
  box([W-3,-H+16,-93],5,35,89,frame,1)
  decal([W+.25,-H+19,-90],49,13,tex.logo(p.case.brand.toUpperCase()),neg(Z),Y,.7)
 }else{
  box([0,-H+96,0],W*2-13,3,D*2-8,frame,1)
  group('back')
  box([0,-H+49,D-6],W*2-13,98,4,frame,1)
  group('case')
  for(let i=-1;i<=1;i++){
   decal([i*127,-H+98,cz],127,137,tex.grille(),X,neg(Z),.72)
   fan([W-21,i*120,cz],120,neg(Z),Y)
   decal([W+.3,i*134,0],D*2-10,134,tex.grille(),neg(Z),Y,.84)
  }
  decal([148,-H+48,D-3],45,13,tex.logo(p.case.brand.toUpperCase()),X,Y,.7)
  box([W-5,0,D-6],11,2*H,12,frame,1)
 }
 if(p.case.style==='north'){
  for(let j=-8;j<=8;j++)box([W+6,0,j*12],10,2*H-29,6.5,white?0xd0a379:0x9c6649,1.1)
  box([W+7,0,-D+3],12,2*H-11,9,frame,1.4)
 }else if(p.case.style==='frame'){
  for(let j=-1;j<=1;j++)decal([W+1,j*129,0],119,119,tex.fan(white,true),neg(Z),Y,.68)
  for(let j=-10;j<=10;j++)box([W+3,0,j*10],2,2*H-28,2.3,frame,.6)
 }else if(p.case.style==='vision'){
  box([W-3,0,-92],9,2*H-20,80,frame,2)
  for(let j=-7;j<=7;j++)box([W+2,0,-92+j*4],2,2*H-61,2,frameHi,.5)
  box([-W+11,174,cz],9,28,108,frameHi,1)
 }
 fan([-W+22,92,cz],120,neg(Z),Y)
 holes.forEach(([x,y],i)=>{
  cylinder([x,y,z-6],5.4,1.1,steel,X,Y,16)
  cylinder([x,y,z-5],3.5,1.1,ink,X,Y,16)
  group('hex'+i)
  cylinder([x,y,z-4],4.8,8,0xc59347,X,Y,6)
  cylinder([x,y,z+.1],2.1,.5,0x392716,X,Y,12)
  group('case')
 })
 for(const s of [-1,1])for(const y of [-H+14,H-13])screw([s*(W-12),y,D+.1],2)
 // Rear power supply.
 group('psu')
 const pc=dual?[-134,6,-92]:[-137,-198,0],axes=dual?[X,neg(Z),Y]:[X,Y,Z]
 box(pc,154,86,150,black,3,.25,axes)
 const [u,v,n]=axes
 for(const s of [-1,1])decal(add(pc,mul(n,s*75.3)),144,73,tex.psu,u,v)
 decal(add(pc,mul(v,dual?43.3:-43.3)),123,123,tex.fan(false,false),u,n)
 const ip=dual?[-W-1,6,-92]:[-W-1,-198,0]
 box(ip,9,81,145,black,1,.15,[X,v,n])
 decal(sub(ip,[5,0,0]),142,79,tex.grille(false),n,v,.63)
 box(add(ip,[-7,0,0]),9,23,34,ink,2)
 box(add(ip,[-9,22,0]),9,14,20,steel,1)
 // Reference modular connector panel. Route PSU ends up to the cable channel.
 for(const [id,plug,at,pairs] of kit.harness){
  group('psu')
  const width=pairs*4.25+3
  box(at,4,14,width,0x4d505b,1,.18,[X,v,n])
  box(add(at,[2,0,0]),2,11,width-2,ink,0,.1,[X,v,n])
  for(let j=0;j<pairs;j++)for(let l of [-1,1]){
   const pt=add(add(add(at,[3.2,0,0]),mul(v,2.3*l)),mul(n,(j-(pairs-1)/2)*4.25))
   box(pt,1,3.6,3.6,0x535664,0,.1,[X,v,n]);box(add(pt,[.6,0,0]),1,2.35,2.35,ink,0,.1,[X,v,n])
  }
  const label=add(add(at,[2,0,0]),mul(v,11))
  decal(label,Math.min(21,width),5,tex.logo(plug),neg(n),v,.95)
  group(id)
  box(add(at,[8,0,0]),14,12,width-1,0x2f313c,1,.17,[X,v,n])
  box(add(add(at,[9,0,0]),mul(v,7)),13,2,7,0x636472,.5,.14,[X,v,n])
  for(let j=0;j<pairs;j++){
   const s=add(at,mul(n,(j-(pairs-1)/2)*3.92))
   const finish=[42,dual?s[1]*.5:-174,dual?-78-j:-80+j]
   tube(bezier(add(s,[14,0,0]),add(s,[58,0,0]),add(finish,[-28,0,0]),finish,16),1.75,j%2?0x262834:0x1e1f28,7,.16)
  }
 }
 // ATX board and components.
 group('board')
 box([-89,0,z],244,305,4,0x191a1f,1)
 decal([-89,0,z+2.25],243,304,tex.pcb,X,Y,.96)
 box([-188,70,z+19],45,129,33,p.board.white?0xc6cbd3:0x32333b,2)
 for(let j=0;j<13;j++)box([-173+j*1.4,70,z+35],.7,122,3,0x484956)
 for(let j=0;j<6;j++)box([-143,35+j*16,z+10],10,12,11,steel,.9)
 for(let j=0;j<10;j++)box([-132+j*11,123,z+10],9,9,11,steel,1)
 decal([-191,71,z+36.5],83,22,tex.logo(p.board.mark||'TOMAHAWK',p.board.white?'#3c3c45':'#e5e5ed'),Y,neg(X),.9)
 box([-99,141,z+15],85,19,25,0x393c44,1.4)
 for(let j=0;j<18;j++)box([-138+j*4.5,142,z+28],1.2,15,1.3,ink)
 box([-86,74,z+6],59,61,7,steel,1)
 box([-86,74,z+10],42,42,2,ink)
 for(let j=-8;j<=8;j++)box([-86+j*2,74,z+11.1],1.3,35,.8,0xb69a67)
 for(let j of [-1,1])for(let k of [-1,1])screw([-86+24*j,74+26*k,z+10])
 for(let i=0;i<4;i++){
  const x=-29+i*11
  box([x,74,z+8],7,139,11,black,.8)
  box([x,74,z+14],2.6,130,1.3,0x070709)
  box([x,78,z+14.8],3,3,1.6,steel)
  for(const y of [6,142]){
   if(i%2===1&&(!kit.single||y===142))group((i===1?'ram':'ram2')+(y===142?'Top':'Base'))
   box([x,y,z+14],8,6,8,0x807f85,.8);box([x,y,z+18],7,3,2,0x47464f,.5)
   group('board')
  }
  decal([x,150,z+4],8,4,tex.logo(['A1','A2','B1','B2'][i]),X,Y,i%2?1:.56)
 }
 for(let i=0;i<3;i++){
  const y=-20-i*51
  box([-116,y,z+8],99,10,12,i?black:0x888b94,.8)
  box([-116,y,z+14.5],94,2,2,ink)
  if(!i)group('catch')
  box([-61,y,z+12],11,9,9,steel,1);group('board')
 }
 for(let i=0;i<2;i++){
  box([-104,-48-i*48,z+7],119,25,8,p.board.white?0xd7d8df:0x34343d,1)
  for(let j=0;j<5;j++)box([-104,-57-i*48+j*4,z+12],110,1,1,0x565760)
 }
 box([-10,-83,z+11],63,77,16,0x2f303a,2)
 decal([-10,-83,z+20],37,14,tex.logo(p.board.brand.toUpperCase()))
 for(let i=0;i<18;i++)cylinder([-186,-139+i*8,z+9],3.6,12,0x939198,X,Y,10,black)
 for(let i=0;i<6;i++)box([-140+i*28,-144,z+7],24,7,8,ink,.6)
 for(let [x,y,w,h] of [[23,51,12,52],[-157,143,19,11]]){
  box([x,y,z+9],w,h,13,ink,1)
  const cols=w>15?4:2,rows=w>15?2:12
  for(let j=0;j<cols;j++)for(let l=0;l<rows;l++){
   const at=[x+(j-(cols-1)/2)*4.1,y+(l-(rows-1)/2)*4.1,z+16]
   box(at,3.75,3.75,1.9,steel,.22);box(add(at,[0,0,.55]),2.7,2.7,1.1,ink)
  }
 }
 holes.forEach((v,i)=>{
  const [x,y]=v
  cylinder(P(x,y,2.7),4.9,.7,0xb38b52,X,Y,16);cylinder(P(x,y,3.1),2.8,.6,ink,X,Y,16)
  group('board'+i);screw(v,4);group('board')
 })
 for(let j=0;j<9;j++){
  box([-W-1,18+j*14,z+20],8,12,33,steel)
  box([-W-6,18+j*14,z+20],3,8,21,j%3?ink:0x37639f)
 }
 group('cpu')
 // Underside contact pattern visible when turning over a loose chip.
 for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
  if(abs(i)<4&&abs(j)<4)continue
  const point=P(-86+j*1.7,74+i*1.7,11.05)
  if(kit.pga)box(sub(point,[0,0,.75]),.54,.54,1.7,0xd9ae54)
  else plane(point,1.05,1.05,neg(X),Y,0xe6c679)
 }
 const intel=p.cpu.socket.startsWith('LGA')
 box([-86,74,z+12.5],40,intel?45:40,2.6,0x146357,.7)
 box([-86,74,z+15],36,intel?41:36,3,0xb2b2ba,.9)
 decal([-86,74,z+16.7],34,intel?39:34,tex.cpu)
 face([P(-106,54,17),P(-100,54,17),P(-106,60,17)],0xffce43,Z,null,0,1,false)
 if(p.cpu.socket==='AM5')for(let i of [-1,1])for(let j of [-1,1]){
  box([-86+i*16,74+j*9,z+16.7],5,5,1,0x125044)
  box([-86+i*9,74+j*16,z+16.7],5,5,1,0x125044)
 }
 group('ssd')
 box([-93,9,z+7],80,22,4,0x44444c,.9)
 box([-93,9,z+11],76,19,4,ink,.7)
 decal([-93,9,z+13.3],76,19,tex.ssd)
 box(P(-54,9,8),5,19,1,0xd4a444)
 for(let j=-8;j<=8;j++)box(P(-54,9+j,8.7),5,.23,.3,black)
 for(let i=0;i<2;i++){
  group(i?'ram2':'ram')
  let x=i?4:-18
  const color=p.ram.white?0xd1d3dc:0x26272d
  box([x,74,z+26],8,133,31,color,1)
  box([x,40,z+9],1.7,65,8,0xd3a043);box([x,111,z+9],1.7,60,8,0xd3a043)
  for(let j=0;j<16;j++)box([x,14+8*j,z+28],9,2,26,color,.4)
  if(p.ram.led===false){
   box([x,74,z+43],8,128,3,color,.6)
   decal([x,74,z+44.7],88,7,tex.logo(p.ram.mark.toUpperCase()),Y,neg(X))
   continue
  }
  box([x,74,z+44],7.7,129,7,p.ram.white?0xf4f4fb:0x555468,1)
  for(let j of [-1,1])decal([x+j*4,74,z+44],6,123,tex.rgb,Z,Y,1.16)
  decal([x,74,z+47.7],6.8,127,tex.rgb,X,Y,1.45)
  decal([x,74,z+48],2,123,tex.rgb,X,Y,off?.6:2.65)
  box([x,74,z+48],8.5,17,2,color,.85)
  decal([x,74,z+49.2],6,5,tex.logo('V'))
 }
 group('cool')
 if(p.cool.air){
  const {towers,size}=p.cool
  const mat=wc?0xefefec:p.cool.name.includes('black')||p.cool.name.includes('Black')?0x2b2b30:0x9799a4
  const zTop=z+size+12
  box([-86,74,z+24],50,47,17,steel,1)
  for(let i=0;i<towers;i++){
   const x=towers===1?-94:-122+i*67
   for(let f=0;f<35;f++)box([x,74,zTop-105+f*3],43,119,1.3,mat)
   box([x,74,zTop],44,120,5,mat,2)
   for(let y of [-49,-33,-16,16,33,49]){
    cylinder([x,74+y,zTop+2],3.1,6,steel,X,Y,10)
    tube(bezier([-86,74+y*.32,z+19],[x,74+y,z+24],[x,74+y,z+34],[x,74+y,zTop],7),2.8,steel,7)
   }
   decal([x,74,zTop+2.8],72,18,tex.logo(p.cool.brand.toUpperCase(),'#383940'),Y,neg(X))
   if(!i||p.cool.brand!=='Noctua'){group('fans');fan([x+33,74,zTop-60],116,neg(Z),Y,wc,false,22);group('cool')}
  }
 }else{
 group('rad')
 const rad=p.cool.rad
 box([-7,H-33,cz],rad+30,26,123,cooler,2)
 for(let i=0;i<rad/120;i++)fan([-7-rad/2+60+i*120,H-59,cz],120,X,Z,wc,!p.cool.arctic,25)
 for(let i=0;i<rad/5;i++)box([-7-rad/2+5*i,H-32,cz+62],2,19,2,wc?0xa9abb3:0x353644)
 group('cool')
 cylinder([-86,74,z+40],36,47,cooler,X,Y,54,cooler)
 cylinder([-86,74,z+62],37,7,ink,X,Y,64,wc?0xcfd0d8:0x434452)
 decal([-86,74,z+65.7],74,74,tex.pump)
 for(const s of [-1,1]){
  group('hoses')
  const start=[-86+9*s,44,z+41],end=[rad/2+4,H-42,cz+18*s]
  cylinder(start,8,22,cooler,X,Z,18)
  const path=bezier(start,[-80+10*s,-25,z+95],[105+28*s,8,z+118],end,38)
  tube(path,6.2,wc?0xb9b9c2:0x18181c,14,.12)
  tube(path.slice(0,4),7.1,cooler,12)
  tube(path.slice(-4),7.1,cooler,12)
 }
 }
 // Founders Edition card, split heatsink, shroud, fans and exposed bracket.
 group('gpu')
 const {len,depth,height}=p.gpu,gx=-215+len/2,gy=-12-height/2,gz=z+depth/2+7
 const trim=p.gpu.amd?0x481e28:p.gpu.model==='4090'?0xb3aa9d:0x626571
 box([gx,gy,gz],len,height,depth,trim,5,.53)
 box([gx,gy,gz],len-9,height+1,depth-9,ink,3)
 for(let s of [-1,1]){
  for(let i=0;i<38;i++)box([gx+s*(4+i*(len*.47/38)),gy-height*s/2-s,gz],1.6,2,depth-15,0x34343c)
  if(p.gpu.custom){
   if(s===-1){
    const size=Math.min((len-12)/p.gpu.fans,depth-9)
    for(let j=0;j<p.gpu.fans;j++)decal([gx+(j-(p.gpu.fans-1)/2)*size,gy-height/2-2.3,gz],size-2,size-2,tex.fan(false,false),X,Z)
   }else{
    box([gx,gy+height/2+2.4,gz],len-11,2,depth-12,0x262832,.85)
    decal([gx,gy+height/2+3.7,gz],len*.52,25,tex.logo(p.gpu.edition.toUpperCase()),X,neg(Z))
    for(let i=0;i<9;i++)box([gx+len/2-50+i*4,gy+height/2+3.8,gz],2,1,depth*.55,ink)
   }
   continue
  }
  const pos=[gx+s*len*.26,gy+s*(height/2+2),gz]
  decal(pos,depth-13,depth-13,tex.fan(false,false),X,Z)
  decal([gx-s*len*.26,gy+s*(height/2+2),gz],80,20,tex.logo('RTX '+p.gpu.model.split(' ')[0]),X,Z,.75)
  tube([[gx-48,gy+s*(height/2+2),gz-depth/2+3],[gx+48,gy+s*(height/2+2),gz+depth/2-3]],3.8,trim)
 }
 decal([gx,gy,gz+depth/2+.2],len-9,height-8,tex.gpu,X,Y,1.06)
 for(let i=0;i<18;i++)box([gx+len/2+.6,gy,gz-54+6*i],2,height-12,2.8,black)
 box([-125,-20,z+11],83,6,16,0xba924b)
 box([-W-3,gy,gz],12,height,depth-15,steel,1)
 for(let j=0;j<4;j++)box([-W-11,gy,gz-38+j*24],3,10,19,ink)
 // Individually routed sleeved leads.
 for(let [id,src,mid,to,end,n,axis] of [
  ['atx',[23,51,z+16],[23,51,z+85],[64,51,z+61],[51,51,z+6],13,Y],
  ['eps',[-157,143,z+15],[-157,157,z+57],[-157,174,z+21],[-157,165,z-20],6,X],
  ...gpuLeads.map(([x,y],i)=>['power'+i,[x,y,z+depth+7],[x,gy,Math.min(D+6,z+depth+58)],[x,-109,D-25],[x,-111,z-10],p.gpu.pins?5:8,X])
 ]){
  group(id)
  box(add(src,[0,0,5]),id==='atx'?13:n*3.5,id==='atx'?46:12,16,black,1.4)
  for(let j=0;j<n;j++){
   const delta=mul(axis,(j-(n-1)/2)*3.3)
   const line=bezier(add(add(src,[0,0,10]),delta),add(mid,delta),add(to,delta),add(end,delta),15)
   tube(line,1.59,j%3?0x212129:0x32323c,7,.12)
   if(j===Math.floor(n/2)&&id.startsWith('power'))for(let i of [6,10])box(line[i],n*3.7,4,6,black,.9)
  }
 }
 // Mechanical details. Groups use their actual hinge and fastener locations.
 const silver=0xa3a8b1,gold=0xf2bf56
 group('board')
 for(let i=-13;i<=13;i++)for(let j=-12;j<=12;j++){
  if(!kit.pga&&Math.abs(i)<6&&Math.abs(j)<6)continue
  plane(P(-86+j*1.4,74+i*1.32,11.75),.94,.94,X,Y,kit.pga?ink:0xe0bb7d)
 }
 box(P(-86,101,14),45,4.1,6,steel,.8)
 box(P(-55,46,13),6,6,7,steel,.6)
 face([P(-117,38,15),P(-109,38,15),P(-117,46,15)],0xffca37,Z,null,0,1,false)
 group('lever')
 tube([P(-92,104,14),P(-55,104,14),P(-54,100,14),P(-54,48,15),P(-54,44,16),P(-58,44,17)],1.65,silver,14,.62)
 if(!kit.pga){
  group('lid')
  for(let s of [-1,1]){
   box(P(-86+21*s,74,16),6,51,3.4,silver,.8)
   box(P(-86,74+24*s,16),43,5,3.4,0x888e9b,.9)
   box(P(-86+18.6*s,74,16),2,13,4.1,steel,.5)
  }
  box(P(-86,47,17),13,4,3,steel,.7)
  group('cap')
  box(P(-86,74,19),40,44,4,0x252631,1)
  for(let i=-3;i<=3;i++)box(P(-86+i*5,74,21.4),2,38,1,0x34353f,.3)
  box(P(-86,74,22),35,15,1,0x1b1e28)
  decal(P(-86,74,22.7),31,8,tex.logo('SOCKET'))
  decal(P(-86,68,22.8),23,4,tex.logo(p.cpu.socket))
 }
 group('board')
 box(P(-51,9,7),6,25,11,black,1)
 cylinder(P(-134,9,5),3.4,6,gold,X,Y,8)
 group('retainer')
 if(kit.clip){
  cylinder(P(-134,9,12),3.8,6,0x575761,X,Y,20)
  box(P(-130,9,15),10,5,3,0xafb2bb,1)
 }else screw(P(-134,9,13),3.4)
 group('shield')
 box(P(-94,9,16),116,25,5,p.board.white?0xc3c6d1:0x373a44,1.2)
 for(let j=-3;j<=3;j++)box(P(-94,9+j*3,18.5),98,1.3,1,steel,.4)
 box(P(-95,9,19),51,10,1,black)
 decal(P(-95,9,20),45,8,tex.logo('M.2   PCIe'))
 group('liner')
 box(P(-95,9,38),83,22,1,0x2c9df4)
 box(P(-139,9,39),8,13,1,0xffb353)
 decal(P(-95,9,39),44,9,tex.logo('REMOVE'))
 for(let i=0;i<2;i++){group('shield'+i);screw(P(i?-40:-149,9,19),3)}
 group('plate')
 for(let s of [-1,1]){
  box(P(-86+s*39,74,-5),10,89,6,black,1)
  box(P(-86,74+s*39,-5),82,10,6,black,1)
 }
 for(let j=0;j<2;j++){
  group('bracket'+j)
  box(P(-86,j?47:101,12),97,8,7,black,1)
  box(P(-86,j?43:105,15),15,7,10,black,1)
  group('bars')
  box(P(-86,74+(j?-1:1)*(amdDistance()),19),kit.amd?98:85,8,4,steel,1)
 }
 function amdDistance(){return kit.amd?27:39}
 posts.forEach((v,i)=>{
  group('stock'+i);screw(v,3.8)
  group('post'+i);cylinder(sub(v,[0,0,5]),4,17,0xa3a4ab,X,Y,6,steel)
  group('bar'+i);screw(add(v,[0,0,5]),3.5)
 })
 group('paste')
 cylinder(P(-86,74,17.3),3.05,1.2,0xc2c6cf,X,Y,32)
 cylinder(P(-86,74,18),2.1,.6,0xd8dae1,X,Y,30)
 group('coldplate')
 cylinder(P(-86,74,36),29,7,0xbc7650,X,Y,44)
 if(!p.cool.air&&!p.cool.arctic)cylinder(P(-86,74,40),19,1,0xb8bbc0,X,Y,44)
 group('protector')
 box(P(-86,74,42),56,56,2,0x467593,3)
 box(P(-116,74,43),8,23,2,0xffb24b,.8)
 decal(P(-86,74,43.3),43,11,tex.logo('REMOVE'))
 const cold=p.cool.air||p.cool.arctic?[P(-86,105,28),P(-86,43,28)]:posts.map(([x,y])=>P(x,y,33))
 cold.forEach((v,i)=>{
  group('cool')
  cylinder(sub(v,[0,0,6]),5,10,0x7d818d,X,Y,16)
  tube([P(-86,74,23),sub(v,[0,0,6])],3.5,steel)
  group('cold'+i);cylinder(sub(v,[0,0,2]),4.3,6,steel,X,Y,10)
  screw(add(v,[0,0,1.4]),4)
 })
 kit.rear.forEach((v,i)=>{group('psuBolt'+i);screw(v,4,Z,Y)})
 if(!p.cool.air)kit.rad.forEach((v,i)=>{group('roof'+i);screw(v,4,X,neg(Z))})
 covers.slice(0,2).forEach((v,i)=>{group('gpuBolt'+i);screw(add(v,[5,0,0]),3.5,neg(Z),Y)})
 group('gpu')
 for(const at of covers.slice(0,2)){
  box(add(at,[-1,0,-53]),3,17,121,steel,.6)
  box(add(at,[1,0,0]),6,16,16,steel,.6)
  for(let j=0;j<2;j++)box(add(at,[-4,0,-35-j*31]),7,9,22,ink,1)
 }
 gpuLeads.forEach(v=>{box(sub(v,[0,0,2]),p.gpu.pins?17:25,11,6,ink,1);box(v,14,6,3,steel)})
 kit.cables.slice(2).forEach(([id,label,v],i)=>{
  if(id==='sataPump'){
   group('sataEnd')
   box(sub(v,[0,0,6]),23,8,12,black,.7)
   box(v,19,3,2,steel)
   for(let j=0;j<15;j++)box(add(v,[j-7,0,1.2]),.7,2,.6,gold)
   tube(bezier(P(-67,54,40),P(24,59,76),P(65,103,65),sub(v,[0,0,8]),24),2.4,black,8)
   group(id)
   box(add(v,[0,0,6]),23,8,12,0x353740,1)
   for(let j=-2;j<3;j++)tube(bezier(add(v,[j*3,0,11]),add(v,[j*3,0,48]),P(80+j*3,140,30),P(57+j*3,151,-5),19),1.31,black,6)
   return
  }
  const sw=id==='frontIO',size=sw?5:id==='usb'?28:id==='usbPump'||id==='audio'?14:10
  const rows=sw||size>10?2:1,cols=id==='usb'?10:rows===2?5:4
  const center=sw?add(v,[-1.25,-1.25,0]):v
  group('board')
  box(sub(center,[0,0,5]),cols*2.54+3,rows*2.54+3,8,black,.6)
  for(let j=0;j<cols;j++)for(let l=0;l<rows;l++){
   if((id==='audio'&&j===3&&l===0)||(id!=='audio'&&rows===2&&l===1&&j===cols-1))continue
   const mark=sw&&l===1&&(j===2||j===3)
   box(add(center,[(j-(cols-1)/2)*2.54,(l-(rows-1)/2)*2.54,0]),.85,.85,5,mark?0xffec77:gold)
  }
  group(id)
  box(add(v,[0,0,5]),size,sw?3:rows*2.54+2,10,0x333642,.4)
  const top=id==='pump'||id==='fan',end=top?P(-100,103,35):id==='usbPump'?P(-73,46,36):P(v[0]+10,-161,-20)
  const lanes=sw?2:id==='usb'?6:4
  for(let j=0;j<lanes;j++){
   const x=(j-(lanes-1)/2)*2
   tube(bezier(add(v,[x,0,9]),add(v,[x,0,32]),add(end,[x,23,25]),add(end,[x,0,0]),16),1,0x22242c,6)
  }
 })
 group('board')
 for(const [x,y,t] of [[-157,129,'CPU_PWR'],[-51,114,'CPU_FAN'],[-89,30,'M.2_1'],[-118,-32,'PCI_E1'],[10,-129,'JFP1']])decal(P(x,y,4),21,4.6,tex.logo(t))


 group('front')
 if(dual){
  decal([W+.5,0,52],184,2*H-39,tex.glass,neg(Z),Y,.97,.73)
  box([W,0,-36],2.4,2*H-35,2.5,frameHi)
 }
 group('glass')
 decal([0,0,D+.5],2*W-8,2*H-36,tex.glass,X,Y,.8,.48)
 box([W-1,0,D-.6],2.2,2*H-32,2.5,white?0x9d9faa:0x565965,.4,.5)
 for(const s of [-1,1])box([0,s*(H-20),D+.55],2*W-5,2,1.5,black)
 return finish()
}
