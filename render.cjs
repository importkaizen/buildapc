// Offline catalog photography using the same software path and geometry as the live viewer.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
global.document={createElement:()=>createCanvas(1,1)}
const {model}=require('./dist/model.js'),{fromIds,presets,keys,catalog,steps}=require('./dist/data.js'),{renderer,camera}=require('./dist/engine.js')
const {viewList}=require('./dist/motion.js')
const c=createCanvas(660,540),r=renderer({width:c.width,height:c.height,getContext(t){return t==='2d'?c.getContext(t):null}})
const out=createCanvas(220,180),ctx=out.getContext('2d')
function shot(tag,m,p,k,center,span,yaw,pitch){
 const ops=steps(p),cam=camera(220,180,{center,span,yaw,pitch})
 const list=viewList(m.groups,p,ops,ops.length,cam,{},k)
 r.render(cam,list)
 ctx.clearRect(0,0,220,180)
 ctx.filter='brightness(1.35) contrast(1.11)';ctx.drawImage(c,0,0,220,180)
 fs.writeFileSync('dist/images/'+tag+'.webp',out.toBuffer('image/webp',94))
}
for(let j=0;j<Math.max(...keys.map(k=>catalog[k].length));j++){
 const p=fromIds(keys.map(k=>Math.min(j,catalog[k].length-1))),m=model(p,0),z=p.case.dual?-30:-75
 r.upload(m);m.atlas.width=1
 const shots={
 cpu:[[-86,74,z+14],52,.46,.39],
 gpu:[[-215+p.gpu.len/2,-12-p.gpu.height/2,z+7+p.gpu.depth/2],p.gpu.len*.98,.48,-.92],
 ram:[[-7,74,z+24],149,1.08,.55],
 board:[[-89,0,z],359,-.47,.29],
 ssd:[[-93,9,z+10],71,.38,.35],
 cool:p.cool.air?[[-86,74,z+90],231,.93,.36]:[[0,130,z+54],355,.36,-.52],
 psu:[p.case.dual?[-134,6,-92]:[-137,-198,0],225,.73,p.case.dual?-.39:-.4],
 case:[[0,-6,0],715,.75,.29]
 }
 for(let k of keys)if(catalog[k][j])shot(k+j,m,p,k,...shots[k])
 if(!presets[j])continue
 const preset=model(fromIds(presets[j][1]),presets[j][2]);r.upload(preset)
 shot('rig'+j,preset,fromIds(presets[j][1]),null,[0,-8,0],716,.68,.25)
}
