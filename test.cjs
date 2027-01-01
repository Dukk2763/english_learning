const fs=require('fs'),assert=require('node:assert/strict')
const NodeFilter={SHOW_TEXT:4},elements={},addEventListener=()=>{},alert=()=>{},progressStore={set(k,v){localStorage[k]=v},get(k){return localStorage[k]}},document={createElement(){return {append(){},querySelector(){return null},querySelectorAll(){return []}}},createTreeWalker(){return {nextNode(){return null}}},querySelectorAll(){return []},addEventListener(){},getElementById(id){return this.querySelector("#"+id)},querySelector(k){return elements[k]??={value:'',append(){},addEventListener(){},setAttribute(k,v){this[k]=v},querySelector(){return document.querySelector('path')},querySelectorAll(){return []},insertAdjacentHTML(){},scrollIntoView(){}}}},localStorage={lingoV1:'{"4":3}'},window={scrollTo(){}}
eval(['data','art','library','bank','ai','original-papers','reading-sources','thpt','exam','learner','basics','picture-art','picture-extra','pictures','academic','skills-bank','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const flashTopics=topics,phraseUnits=[],desk={after(){},shuffle:x=>[...x]},answerContext=()=>"",answerDetail=()=>"",choiceReview=()=>"",spokenBlock=()=>"",spokenFeedback=()=>"",safe=escapeText,frontPage=()=>"",hub=()=>"",dashboard=()=>""
boot()
assert.equal(scores[4],3)
assert.equal(topics.length,45)
assert.equal(new Set(topics.flatMap(t=>t.words.map(w=>w[0]))).size,360)
for(const t of topics){
 assert.equal(t.words.length,8,t.title)
 for(const [e,v,s] of t.words)assert.equal(s.split('_').length,2,e)
}
for(let p=0;p<=4;p++)show(p)
document.querySelector('#search').value='hoa don'
lookup(1)
assert.ok(document.querySelector('#results').innerHTML.includes('invoice'))
for(let c=0;c<3;c++){
 course(c)
 assert.equal(groups[c].length,74)
 for(const i of groups[c]){
 intro(i);start()
 assert.equal(lessons[i].course,c)
 for(const [prompt,opts,ex] of lessons[i].q){
 assert.ok(prompt&&opts&&ex)
 assert.equal(new Set(opts.split('/')).size,opts.split('/').length)
 answer(1);advance()
 }
 let before=scores[i]
 start(miss)
 for(const k of queue){answer(0);advance()}
 assert.equal(scores[i],before)
 start()
 for(const k of queue){answer(0);advance()}
 assert.equal(scores[i],lessons[i].q.length)
 }
 console.log(names[c],count(c),groups[c].reduce((a,k)=>a+scores[k],0))
}
show(0);show(3);assert.ok(main.innerHTML.includes('1428/1428'))
`)
eval(['data','art','library','bank','ai','original-papers','reading-sources','thpt','exam','learner','basics','picture-art','picture-extra','pictures','academic','skills-bank','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const files=JSON.parse(fs.readFileSync('jobs.json','utf8'))
assert.equal(lessonsNotes.length,30)
for(let [filename,segments] of Object.entries(files)){
 assert.ok(fs.statSync('audio/'+filename+'.mp3').size>1000)
}
for(let [i,t] of tests.entries()){
 let a={answers:[]}
 assert.equal(t.sections.length,i<2?2:4)
 for(let [j,s] of t.sections.entries()){
 let sizes={},answers=a.answers[j]={}
 for(let [z,b] of s.blocks.entries()){
 if(b.scene)assert.ok(fs.statSync(b.scene).size>1000)
 if(b.audio){
 let f=(b.scene?'photo-':'')+i+'-'+z
 assert.equal(files[f].join('|'),b.audio.replaceAll('6.30','six thirty').replaceAll('3.45','three forty five').replace('PDF','P D F'))
 }
 sizes[b.part]=(sizes[b.part]||0)+b.qs.length
 for(let [k,q] of b.qs.entries()){
 assert.ok(q.p&&q.e,q.p)
 if(j>=2)continue
 assert.ok(!correct(q,''))
 if(q.o.length){
 assert.equal(q.o.length,new Set(q.o).size)
 assert.equal(q.o.filter(x=>correct(q,x)).length,1)
 }else assert.ok(b.audio.includes(q.a)||b.body.includes(q.a))
 answers[b.start+k]=q.a
 }
 }
 assert.deepEqual(Object.values(sizes),(i<2?[[6,25,39,30],[30,16,54]]:[[10,10,10,10],[13,13,14],[1,1],[1,1,1]])[j])
 if(i>1&&j===1){let n=wordCount(s.blocks.map(b=>b.body).join(' '));console.log(n,'words');assert.ok(n>=2150&&n<=2750)}
 if(j<2){assert.equal(mark(i,a,j),s.n);assert.equal(mark(i,{answers:[]},j),0)}
 }
 console.log(t.name,summary(i,a))
}
`)
