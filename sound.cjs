const fs=require('fs')
eval(fs.readFileSync('bank.js','utf8')+`
let jobs={}
tests.forEach((t,i)=>t.sections[0].blocks.forEach((b,j)=>{
jobs[(i<2&&j<6?'photo-':'')+i+'-'+j]=b.audio.replaceAll('6.30','six thirty').replaceAll('3.45','three forty five').replace('PDF','P D F').split('|')
}))
if(typeof study!=='undefined')study.forEach((l,j)=>{if(l.audio)jobs['p-'+j]=l.audio.split('|')})
fs.writeFileSync('jobs.json',JSON.stringify(jobs))
`)
