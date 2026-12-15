import {targets} from './motion.js'
export function cue(a){
 return a.kind==='orient'?'Turn clockwise 90°':a.kind==='turn'?(a.sign>0?'Clockwise':'Counterclockwise')+' · '+(a.turns===1?'1 turn':a.turns===.25?'¼ turn':'¾ turn'):a.kind==='press'?'Press and hold':a.kind==='pair'?'Drag end to end, then hold':a.kind==='paste'?'Hold, then release in green':a.kind==='slide'?'Drag along the guide':a.source?'Drag the chip, hold, release':'Drag from the tray and hold'
}
export function guides(el,a,cam,g,show,partial){
 if(!a){el.innerHTML='';return}
 const {point:[x,y],other,radius:r,source}=targets(a,cam),t=g?.t||partial||0
 const stroke=a.kind==='paste'?(t>.8?'#ff8461':t>=.5?'#65ffbf':'#b6a1ff'):t>.94?'#65ffbf':'#c7b2ff'
 const circle=(x,y,r,c,width=2,fill='none',dash='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+width+'" '+dash+'/>'
 const line=(x,y,u,v,c,width=2,dash='')=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+width+'" stroke-linecap="round" '+dash+'/>'
 const ring=(x,y,r,t,c)=>circle(x,y,r,'#161425b8',5)+circle(x,y,r,'#ffffff59',1.3)+circle(x,y,r,c,3,'none','pathLength="100" stroke-dasharray="'+(100*t)+' 100" transform="rotate(-90 '+x+' '+y+')"')
 const mark=(x,y)=>circle(x,y,13,stroke,1.5,'#7b55ec4a')+circle(x,y,3.5,'white',1,'#eee4ff')
 let svg=''
 if(!show&&!g){el.innerHTML='';return}
 if(a.kind==='turn'||a.kind==='orient'){
  svg+=ring(x,y,r,t,stroke)
  const sign=a.sign
  for(const s of [-1,1]){
   const dx=x+s*r
   svg+=line(dx,y+5*s*sign,dx-6,y-3*s*sign,stroke,2.8)+line(dx,y+5*s*sign,dx+6,y-3*s*sign,stroke,2.8)
  }
  const angle=t*Math.PI*2*a.turns*sign
  svg+=circle(x+Math.cos(angle)*r,y+Math.sin(angle)*r,6,'#f8f5ff',2,'#825fff')
  if(g&&a.kind==='turn'){
   svg+=circle(x,y,11,'#999ba3',2,'#22242d')
   for(let i=0;i<4;i++)svg+=line(x,y,x+Math.cos(angle+i*1.571)*7,y+Math.sin(angle+i*1.571)*7,'#d7d5e9',3)
  }
 }else if(a.kind==='slide'){
  const [u,v]=other
  svg+=line(x,y,u,v,'#0c0b1988',9)+line(x,y,u,v,stroke,2.2,'stroke-dasharray="4 6"')+circle(u,v,9,'#e0d3ff',2,'#241d3a99')
  svg+=mark(x+t*(u-x),y+t*(v-y))
 }else if(a.kind==='pair'){
  const [u,v]=other
  svg+=line(x,y,u,v,stroke,2,'stroke-dasharray="3 8"')+mark(x,y)+mark(u,v)+ring(x,y,21,t,stroke)+ring(u,v,21,t,stroke)
 }else{
  if(a.source&&!g)svg+=mark(source[0],source[1])
  const rad=a.kind==='place'?Math.max(14,Math.min(49,(a.precision||21)*cam.scale)):r*.73
  svg+=ring(x,y,rad,t,stroke)
  if(a.kind!=='paste')svg+=circle(x,y,5,stroke,1.5,'#d2baff5e')
  if(a.kind==='paste'){
   svg+='<g transform="translate('+x+' '+y+') rotate(-39)"><rect x="-2" y="-37" width="4" height="33" fill="#c5c6d5"/><rect x="-9" y="-103" width="18" height="71" rx="3" fill="#e2e3ec"/><rect x="-7" y="-96" width="14" height="57" fill="#676a77"/><rect x="-5" y="'+(-145+t*48)+'" width="10" height="52" fill="#d3d5df"/><rect x="-14" y="'+(-148+t*48)+'" width="28" height="6" fill="#a19dba"/></g>'
   svg+='<g transform="translate('+(x-75)+' '+(y+50)+')"><rect width="150" height="10" rx="4" fill="#302947"/><rect x="75" width="45" height="10" fill="#39c394"/><rect x="120" width="30" height="10" rx="2" fill="#b95342"/><rect x="'+(150*t-2)+'" y="-5" width="4" height="20" rx="2" fill="white"/></g>'
  }
 }
 el.innerHTML='<svg width="100%" height="100%" viewBox="0 0 '+cam.w+' '+cam.h+'" fill="none">'+svg+'</svg>'
}

