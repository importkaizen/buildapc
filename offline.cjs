const fs=require('fs')
function read(f){return fs.readFileSync('dist/'+f,'utf8')}
const scripts=['mechanics','data','engine','textures','model','icons','motion','guides','studio','app'].map(f=>{
 const code=read(f+'.js')
 const api=[...code.matchAll(/export (?:function|const) (\w+)/g)].map(m=>m[1])
 if(f==='engine')api.push('sin','cos','PI','sqrt','min','max','abs','tau','sub','mul','dot','cross','unit','Y','Z','O','neg')
 return 'const _'+f+'=(()=>{\n'+code.replace(/import (.+) from '\.\/(\w+)\.js'/g,'const $1=_$2').replaceAll('export ','')+'\nreturn {'+api.join(',')+'}\n})()\n'
}).join(';')
const images=Object.fromEntries(fs.readdirSync('dist/images').map(f=>[f.replace('.webp',''),'data:image/webp;base64,'+fs.readFileSync('dist/images/'+f).toString('base64')]))
const js=scripts.replace(/const pic=tag=>.*/,()=>`const gallery=${JSON.stringify(images)};const pic=tag=>'<img alt="" draggable="false" src="'+gallery[tag]+'">'`)
new Function(js)
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+js+'</script>')
fs.mkdirSync('../outputs',{recursive:true})
fs.writeFileSync('../outputs/RigLab.html',html)
