const fs=require('node:fs')
const examSlugs=[]
eval(['bank','extra-forms','practice-plus'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const jobs={}
for(const t of tests.slice(4))for(const b of t.sections[0].blocks){
 const key=(b.scene?'photo-':'')+b.recording
 jobs[key]=b.audio
}
fs.writeFileSync('.test-tools/voice-sets.json',JSON.stringify(jobs))
console.log(Object.keys(jobs).length)
`)
