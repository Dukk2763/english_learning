const main=document.querySelector('main'),nav=document.querySelector('nav'),names=['Tiếng Anh cơ bản','TOEIC','IELTS'],colors=[['#d9f5ea','#007964'],['#deedff','#295fb8'],['#eee6ff','#7446b7']],labels=['Trang chủ','Khóa học','Tài liệu','Tiến độ','Từ vựng','Luyện tập','Thi thử','Tự học']
const arrow='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12H20M13 5L20 12 13 19"/></svg>'
let scores={},page=0,id,pos,points,queue,miss,locked
try{scores=JSON.parse(localStorage.lingoV1||'{}')}catch{}
const menuToggle=document.getElementById('mobileMenu')
function setMobileMenu(open){
 menuToggle.setAttribute('aria-expanded',String(open))
 menuToggle.setAttribute('aria-label',open?'Đóng menu':'Mở menu')
 menuToggle.querySelector('path').setAttribute('d',open?'M5 5L19 19M19 5L5 19':'M3 6h18M3 12h18M3 18h18')
}
menuToggle.addEventListener('click',()=>setMobileMenu(menuToggle.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',event=>{
 if(menuToggle.getAttribute('aria-expanded')==='true'&&!menuToggle.contains(event.target)&&!nav.contains(event.target))setMobileMenu(false)
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){
  setMobileMenu(false)
  menuToggle.focus()
 }
})
function stopPlayback(except){
 if(typeof clearVoiceState==='function')clearVoiceState()
 if(typeof lingoFeatures!=='undefined')lingoFeatures.stopAll()
 window.speechSynthesis?.cancel()
 stopZero()
 document.querySelectorAll('audio').forEach(audio=>{
  if(audio!==except&&!audio.paused)audio.pause()
 })
}
document.addEventListener('play',event=>{
 if(event.target instanceof HTMLAudioElement&&!event.target.paused)stopPlayback(event.target)
},true)
function render(html){
setMobileMenu(false)
stopPlayback()
releaseVoice()
haltExam()
nav.innerHTML=labels.map((n,i)=>`<button class="${page===i?'on':''}" onclick="show(${i})">${n}</button>`).join('')
main.innerHTML=html
window.scrollTo(0,0);if(typeof desk!=='undefined')desk.after()}
const heading=(t,b='')=>`<div class="row"><h2>${t}</h2>${b}</div>`
const btn=(t,fn)=>`<button class="primary" onclick="${fn}">${t} ${arrow}</button>`
const link=(t,fn)=>`<button class="link" onclick="${fn}">${t} ${arrow}</button>`
const back=(fn,t='Quay lại')=>`<button class="link" style="margin-top:24px" onclick="${fn}">← ${t}</button>`
const source=k=>`<a target="_blank" rel="noopener" href="${sources[k][2]}">${sources[k][0]} · ${sources[k][1]} ↗</a>`
const track=n=>`<div class="track"><div style="width:${n*25}%"></div></div>`
const done=i=>Object.hasOwn(scores,i)
const count=i=>groups[i].filter(done).length
function cards(){return '<div class="grid">'+names.map((n,i)=>`<button class="card" onclick="course(${i})" style="--bg:${colors[i][0]};--ink:${colors[i][1]}">${pic(i)}<div class="inner"><div class="row" style="margin:0 0 10px"><span class="pill">${['A1 – A2','Listening & Reading','Academic'][i]}</span><span class="small">${groups[i].filter(k=>!lessons[k].words).length} bài · ${i===1?'7 phần thi':topics.filter(t=>t.course===i).length+' chủ đề từ vựng'}</span></div><div class="row" style="margin:0"><h3>${n}</h3><span class="circle">${arrow}</span></div><p>${['Giao tiếp và ngữ pháp hằng ngày','Nghe và đọc về công việc, du lịch, mua sắm, dịch vụ và đời sống','Đọc hiểu và kỹ năng viết học thuật'][i]}</p>${count(i)?track(4*count(i)/groups[i].length)+count(i)+'/'+groups[i].length+' phần đã học':''}</div></button>`).join('')+'</div>'}
function show(p){
const referenceQuery=p===2&&restoring&&typeof history.state?.reference==='string'?history.state.reference:''
page=p
if(p<4)visit(paths[p],labels[p])
if(p===7)return learnHome()
if(p===5)return practicePage()
if(p===6)return examHome()
if(p===4)return vocabulary()
let total=Object.keys(scores).length,next=groups.flat().find(i=>!done(i))??-1
if(!p)return render(frontPage(total,next))
if(p===1)return render(heading('Tất cả khóa học')+zeroBanner()+cards()+heading('Kho từ theo chủ đề',link('Tra từ và nghe','show(4)'))+'<div class="catGrid">'+catalogue()+'</div>')
if(p===2){
const query=referenceQuery
render(heading('Thư viện tài liệu')+studyReference()+'<p>Bài luyện trên Lingo được biên soạn riêng, có tham khảo các dạng bài dưới đây. Các liên kết mở tài liệu gốc trong thẻ mới.</p>'+sources.map((s,i)=>{const related=lessons.map((l,j)=>l.src==i&&!l.words?item(j):'').join('')+topics.filter(t=>t.src===i).map(topicRow).join('');return `<section class="panel">${source(i)}${related?'<p>Bài luyện liên quan</p>'+related:''}</section>`}).join(''))
el('refQuery').value=query
filterReference(query)
return
}
render(heading('Tiến độ của tôi')+dashboard()+(typeof lingoFeatures!=='undefined'?lingoFeatures.analyticsHTML():'')+`<div class="panel"><h3>${total}/${lessons.length} phần đã học</h3>${track(4*total/lessons.length)}<p>Tổng số câu đúng theo kết quả tốt nhất từng bài · ${Object.values(scores).reduce((a,b)=>a+b,0)}/${lessons.reduce((a,l)=>a+l.q.length,0)}</p><small>Kết quả được lưu trong trình duyệt này.</small></div><h3 style="margin:20px 0 8px">Chi tiết theo khóa học</h3>`+names.map((n,i)=>`<details class="panel courseBreakdown"><summary><span><b>${n}</b> · ${count(i)}/${groups[i].length} phần đã học</span><small>Xem bài học</small></summary>${list(i)}</details>`).join(''))}
function item(i){let l=lessons[i];return `<button class="item" onclick="intro(${i})"><span class="pill" style="--bg:${colors[l.course][0]};--ink:${colors[l.course][1]}">${String(groups[l.course].indexOf(i)+1).padStart(2,'0')}</span><span>${l.title}<small>${l.type} · ${done(i)?'Tốt nhất '+scores[i]+'/'+l.q.length:l.q.length+' câu hỏi'}</small></span>${arrow}</button>`}
function list(i){return groups[i].filter(k=>!lessons[k].words).map(item).join('')+heading(i===1?'15 chủ đề từ vựng nền tảng':'15 chủ đề từ vựng',link('Tra từ','vocabulary('+i+')'))+catalogue(i)}
function course(i){page=1;visit('/khoa-hoc/'+slugs[i],names[i]);render(back('show(1)','Khóa học')+heading(names[i])+(i===1?link('12 lĩnh vực · 72 cụm từ · 120 câu luyện nghe, đọc và điền câu','fieldHome()'):'')+(i===0?zeroBanner()+picJump(4):picJump(picFilterForCourse(i)))+track(4*count(i)/groups[i].length)+link('Kiểm tra cuối chương và cuối khóa',`lab('tests',${i})`)+list(i))}
function continueLesson(i){
 const r=exerciseDraft('lesson:'+i)
 if(!r||!lessons[i]?.q[r.queue?.[r.pos]])return intro(i)
 id=i;full=true;queue=r.queue;pos=r.pos;miss=r.miss;points=r.points
 question.previous=r.prior
 question(r.order)
 if(r.choice!=null){
  const before=restoring
  restoring=true
  try{answer(r.choice)}finally{restoring=before}
 }
}
function intro(i){const pending=exerciseDraft('lesson:'+i);id=i;visit(lessonPath(),lessons[i].title,{page});let l=lessons[i];render('<div class="quiz">'+(page===5?back('practicePage('+l.course+',&quot;'+l.type+'&quot;)','Luyện tập'):back('course('+l.course+')',names[l.course]))+heading(l.title)+`<section class="panel"><b>${l.type} · ${l.q.length} câu hỏi</b><p>${l.tip}</p>${theoryCard(l)}${l.words?wordList(l):''}${pending?btn('Tiếp tục · Câu '+(pending.pos+1),'continueLesson('+i+')')+link('Làm lại từ đầu','restartLesson()'):btn('Làm bài','start()')}</section><small>Tham khảo · ${source(l.src)}</small></div>`)}
let full
function restartLesson(){if(confirm('Làm lại từ đầu và thay lượt đang làm?'))start()}
function practiceOrder(items,key,identify=x=>x){
 const order=desk.shuffle(items)
 if(order.length<2)return order
 try{
  const storageKey='lingo:first:'+key
  const previous=sessionStorage.getItem(storageKey)
  if(String(identify(order[0]))===previous){
   const j=order.findIndex(x=>String(identify(x))!==previous)
   if(j>0)[order[0],order[j]]=[order[j],order[0]]
  }
  sessionStorage.setItem(storageKey,String(identify(order[0])))
 }catch{}
 return order
}
function start(q){full=!q;queue=practiceOrder(q||lessons[id].q.map((_,i)=>i),'lesson:'+id)

pos=points=0;miss=[];question()}
function speak(t=lessons[id].q[queue[pos]][0].slice(1)){if(typeof loopSpeak==='function')return loopSpeak(t);if(!window.speechSynthesis)return alert('Trình duyệt không hỗ trợ đọc tiếng Anh.');let u=new SpeechSynthesisUtterance(t);u.lang=learning.accent||"en-US";u.rate=learning.speed||.87;speechSynthesis.cancel();speechSynthesis.speak(u)}
function previousPractice(){
 if(!pos)return ''
 const [p,opts,why]=lessons[id].q[queue[pos-1]]
 const choices=opts.split('/'),given=choices[question.previous]
 return `<details class="panel" id="previousPractice"><summary>Xem lại câu ${pos}</summary><p>${p.replace(/^~/,'')}</p>${given?'<p>Bạn chọn · '+given+'</p>':''}<b>Đáp án · ${choices[0]}</b>${answerContext(p,choices[0])}<p>${why}</p>${choiceReview(p,choices[0],choices,given)}</details>`
}
function question(savedOrder){
locked=false
let l=lessons[id],[prompt,opts]=l.q[queue[pos]],a=opts.split('/').map((s,i)=>({s,i}))
if(Array.isArray(savedOrder)&&savedOrder.length===a.length&&new Set(savedOrder).size===a.length&&savedOrder.every(i=>Number.isInteger(i)&&a[i]))a=savedOrder.map(i=>a[i])
else for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
question.order=a.map(o=>o.i)
quizPath()
render('<div class="quiz">'+back('intro('+id+')','Về bài học')+heading(l.title)+`${l.type} · Câu ${pos+1}/${queue.length}${track(4*pos/queue.length)}<small class="taskHint">${l.passage?'Đọc đoạn văn và chọn đáp án có dẫn chứng trong bài.':l.sound||prompt.startsWith('~')?'Bấm nghe rồi chọn một đáp án. Bạn có thể nghe lại.':prompt.includes('___')?'Chọn từ hoặc cụm từ phù hợp để hoàn thành câu.':'Chọn một đáp án để xem kết quả và lời giải.'}</small>${l.sound?'<audio controls src="'+l.sound+'"></audio>':''}${l.passage?'<blockquote>'+l.passage+'</blockquote>':''}${prompt.startsWith('~')?'<button class="link" onclick="speak()">▶ Nghe tiếng Anh</button>':'<h3>'+prompt+'</h3>'}${a.map((o,j)=>`<button class="item" data-index="${o.i}" onclick="answer(${o.i})">${'ABCD'[j]}. &nbsp; ${o.s}</button>`).join('')}<div aria-live="polite" id="feedback"></div>${previousPractice()}</div>`)}
function answer(n){
if(locked)return
locked=true
question.selected=n
quizPath(n)
logAnswer(n)
if(n)miss.push(queue[pos]);else points++
main.querySelectorAll('[data-index]').forEach(b=>{b.disabled=true;if(b.dataset.index==0)b.classList.add('good');else if(b.dataset.index==n)b.classList.add('bad')})
document.querySelector('#feedback').innerHTML=`<div class="panel"><b>${n?'Đáp án đúng là '+lessons[id].q[queue[pos]][1].split('/')[0]:'Chính xác!'}</b>${answerContext(lessons[id].q[queue[pos]][0],lessons[id].q[queue[pos]][1].split('/')[0])}<p><b>Giải thích</b> · ${lessons[id].q[queue[pos]][2]}</p>${btn(pos+1<queue.length?'Câu tiếp theo':'Xem kết quả','advance()')}</div>`
const [stem,options,reason]=lessons[id].q[queue[pos]]
 const extra=answerDetail(stem,options.split('/')[0],'',null,reason)+choiceReview(stem,options.split('/')[0],options.split('/'),options.split('/')[n])
 el('feedback').querySelector('.primary').insertAdjacentHTML('beforebegin',extra)
 if(lessons[id].passage){
 const [p,choices,e]=lessons[id].q[queue[pos]]
 addProof(main.querySelector('.quiz blockquote'),el('feedback').firstElementChild,{p,a:choices.split('/')[0],e})
}
const spoken=stem.startsWith('~')?stem.slice(1):lessons[id].audio
 if(spoken)el('feedback').querySelector('.primary').insertAdjacentHTML('beforebegin',spokenFeedback(spoken,options.split('/')[0],stem.startsWith('~')?[]:queue.slice(pos+1).map(j=>lessons[id].q[j][1].split('/')[0])))
document.querySelector('#feedback').scrollIntoView({block:'nearest'})}
function advance(){
if(!locked||pos>=queue.length)return
question.previous=question.selected
if(++pos<queue.length)return question()
return quizResult(true)}
function quizResult(record){
quizPath(null,true)
let warning=''
if(full&&record){scores[id]=Math.max(scores[id]||0,points);try{progressStore.set('lingoV1',JSON.stringify(scores))}catch{warning='Không lưu được khi đóng trang.'}}
render('<div class="quiz">'+heading('Kết quả · '+lessons[id].title)+`<div class="panel"><h3>Bạn trả lời đúng ${points}/${queue.length} câu</h3>${track(4*points/queue.length)}${warning}${resultMarks(queue,miss)}${!full?'<small>Lượt ôn câu sai không thay đổi điểm toàn bài.</small>':''}${miss.length?btn('Làm lại câu sai','start(miss)'):''}${btn('Làm lại toàn bài','start()')}<br>${page===7&&!full?link('Về sổ câu sai','mistakes()'):nextId()!=null?link('Bài tiếp theo','intro(nextId())'):link('Xem tiến độ','show(3)')}</div></div>`)
if(!lessons[id].passage){
 const lesson=lessons[id]
 main.querySelector('.quiz').insertAdjacentHTML('beforeend',spokenBlock(lesson.audio)+'<h3>Xem lại từng câu</h3>'+queue.map((k,j)=>{
  const [stem,choices,reason]=lesson.q[k],a=choices.split('/')[0]
  return '<details class="lessonReason"><summary>'+(miss.includes(k)?'✗ Sai':'✓ Đúng')+' · Câu '+(j+1)+' · '+safe(stem.replace(/^~/,''))+'</summary>'+(stem.startsWith('~')?spokenBlock(stem.slice(1)):'')+'<p class="answerRight">'+safe(a)+'</p>'+answerContext(stem,a)+answerDetail(stem,a,'',lesson.audio,reason)+'<p>'+safe(reason)+'</p>'+choiceReview(stem,a,choices.split('/'))+'</details>'
 }).join(''))
}
if(lessons[id].passage)readingRecap(main.querySelector('.quiz'),lessons[id].passage,queue.map(i=>{
 const [p,o,e]=lessons[id].q[i]
 return {p,a:o.split('/')[0],e,o:o.split('/')}
}))
}
function nextId(){const a=groups[lessons[id].course],n=a[a.indexOf(id)+1];return page===5&&lessons[n]?.type!==lessons[id].type?undefined:n}
function topicRow(t){
const ids=[t.first,t.first+1,t.first+2]
return `<details class="panel"><summary>${t.title} <small>${names[t.course]} · 8 từ · ${ids.filter(done).length}/3 phần đã học</small></summary><p>${t.tip}</p>${ids.map(item).join('')}</details>`
}
function catalogue(c=-1){return topics.filter(t=>c<0||t.course===c).map(topicRow).join('')}
function word(t,j){
const [en,vi,s]=t.words[j]
return `<div class="word">${starButton(wordKeys.get(t.first)+j)}<button onclick="speak(lessons[${t.first}].words[${j}][0])">▶ ${en}</button>${vi}<p lang="en">${s.replace('_','<b>'+en+'</b>')}</p></div>`
}
function wordList(t){return '<details><summary>Học 8 từ và nghe phát âm</summary>'+t.words.map((_,j)=>word(t,j)).join('')+'</details>'}
let filter=-1
function vocabulary(c=-1,query='',pg=0){
if(typeof lingoFeatures!=='undefined'&&lingoFeatures.hydrateItVocab)lingoFeatures.hydrateItVocab()
page=4;filter=c
render(heading('Kho từ vựng',link('Ôn thẻ','flashHome()'))+`<div class="filters"><button onclick="studyHub.notes()">Sổ tay của tôi</button><button onclick="studyHub.units(${c<0?0:c})">3.000 cụm từ và cấu trúc</button><button onclick="lingoFeatures.itVocab()">Từ vựng chuyên ngành IT (216 từ)</button></div>`+picJump()+`<input id="search" type="search" placeholder="Tìm từ, nghĩa hoặc chủ đề…" aria-label="Tra từ" oninput="lookup()"><div class="filters">${['Tất cả',...names].map((n,i)=>`<button onclick="lookup(${i-1})">${n}</button>`).join('')}</div><div id="results"></div>`)
el('search').value=query
lookup(c,pg)
}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()}
let wordIndex
function vocabularyIndex(){
 if(wordIndex)return wordIndex
 const groupsByTopic=flashTopics.map((t,i)=>({t,i,words:[]}))
 for(const w of deck){
  const group=groupsByTopic[w.t]
  group.words.push({w,en:norm(w.en),vi:norm(w.vi)})
 }
 for(const u of phraseUnits)groupsByTopic.push({t:u,i:-1,words:u.words.map(w=>({w,en:norm(w.en),vi:norm(w.vi)}))})
 wordIndex=groupsByTopic.map(g=>({...g,title:norm(g.t.title)}))
 return wordIndex
}
function vocabularyRow(w){
 const audio=w.photo!=null?'picListen('+w.photo+')':'speak(deck['+w.key+'].en)'
 return `<div class="word">${starButton(w.key)}<button onclick="${audio}">▷ ${safe(w.en)}</button> ${safe(w.vi)}<p lang="en">${safe(w.example)}</p>${w.translation?'<small>'+safe(w.translation)+'</small>':''}</div>`
}
function lookup(c=filter,pg=0){
 filter=c
 const input=el('search'),query=norm(input.value)
 main.querySelectorAll('#search + .filters button').forEach((b,i)=>b.classList.toggle('active',i===c+1))
 const groups=[],unique=new Set()
 for(const {t,i,words,title} of vocabularyIndex()){
  if(c!==-1&&t.course!==c)continue
  const matches=!query||title.includes(query)?words:words.filter(v=>v.en.includes(query)||v.vi.includes(query))
  if(!matches.length)continue
  matches.forEach(v=>unique.add(v.en))
  const rank=!query?0:matches.some(v=>v.en===query)?0:matches.some(v=>v.vi===query)?1:matches.some(v=>v.en.startsWith(query))?2:3
  groups.push({t,i,matches,rank})
 }
 groups.sort((a,b)=>a.rank-b.rank)
 const pages=Math.max(1,Math.ceil(groups.length/12))
 pg=Math.min(pages-1,Math.max(0,pg))
 visit('/tu-vung'+(c<0?'':'/'+slugs[c]),'Từ vựng',{query:input.value,pg})
 const pictureCount=query?picWords.filter(w=>picIn(w.t,picFilterForCourse(c))&&picMatches(w,query)).length:0
 const pictures=pictureCount?'<button class="item" onclick="picHome(picFilterForCourse(filter),el(&quot;search&quot;).value)">'+pictureCount+' thẻ hình có IPA và âm thanh '+arrow+'</button>':''
 const html=groups.slice(pg*12,pg*12+12).map(({t,i,matches,rank})=>{
  if(i===-1)return `<details class="panel" ${query&&rank<=1?'open':''}><summary>${safe(t.title)}<small>${names[t.course]} · ${matches.length} mục</small></summary><p>${safe(t.tip)}</p>${matches.map(({w})=>studyHub.phraseRow(w)).join('')}<button onclick="studyHub.unitTest(${t.id})">Làm đề 3 phút</button></details>`
  const practice=i<topics.length?modes.map((m,k)=>`<button onclick="intro(${t.first+k})">${m}</button>`).join(''):i<345?`<button onclick="picTopic(${i-45})">Xem thẻ hình</button>`:t.i!=null?`<button onclick="lab('patterns',${t.i},1)">Luyện cấu trúc</button>`:t.field?`<button onclick="fieldHome(${t.field})">Luyện 10 câu</button>`:i>=645?`<button onclick="schoolPaper(${i-644},true)">Luyện 10 câu</button>`:''
  return `<details class="panel" ${query&&rank<=1?'open':''}><summary>${safe(t.title)}<small>${names[t.course]} · ${matches.length} mục</small></summary>${t.tip?'<p>'+safe(t.tip)+'</p>':''}${matches.map(({w})=>vocabularyRow(w)).join('')}<div class="filters"><button onclick="beginCards(${i})">Ôn thẻ</button>${practice}</div></details>`
 }).join('')
 const nav=pages===1?'':`<div class="filters"><button aria-label="Trang chủ đề trước" ${pg===0?'disabled':''} onclick="wordPage(${pg-1})">←</button><select aria-label="Trang chủ đề" onchange="wordPage(+this.value)">${Array.from({length:pages},(_,n)=>'<option value="'+n+'" '+(pg===n?'selected':'')+'>Trang '+(n+1)+' / '+pages+'</option>').join('')}</select><button aria-label="Trang chủ đề tiếp theo" ${pg===pages-1?'disabled':''} onclick="wordPage(${pg+1})">→</button></div>`
 el('results').innerHTML=pictures+'<b>'+unique.size.toLocaleString('vi-VN')+' từ và cụm từ</b> · '+groups.length+' chủ đề'+(query?'':`<div class="filters"><button onclick="el('search').value='Cụm mới';lookup()">Cụm mới theo chủ đề</button></div>`)+nav+(html||link('Tra từ điển Anh – Việt',"lookupBox(el('search').value)"))+nav
}
function wordPage(pg){
 lookup(filter,pg)
 el('results').scrollIntoView({block:'start'})
}
const paths=['/','/khoa-hoc','/tai-lieu','/tien-do','/tu-vung','/luyen-tap','/thi-thu']
const slugs=['co-ban','toeic','ielts']
const skills=['ngu-phap','nghe','doc-hieu'],types=['Ngữ pháp','Nghe','Đọc hiểu']
const examSlugs=['toeic-1','toeic-2','ielts-1','ielts-2']
const examPath=()=>'/thi-thu/'+examSlugs[examId]
const lessonPath=()=>'/bai-hoc/'+(id+1)
const online=typeof location!=='undefined' && /^https?:$/.test(location.protocol)
const staticSite=online&&document.documentElement.hasAttribute('data-static')
const routePath=()=>staticSite?location.hash.slice(1)||'/':location.pathname
let restoring=false
function visit(path,title,state={}){
 if(!online)return
 if(typeof desk!=='undefined')desk.remember(path,title,state)
 document.title=title+' · Lingo'
 history[restoring||routePath()===path?'replaceState':'pushState'](state,'',staticSite?'#'+path:path)
}
// Store structured exercise state only. Rebuild prompts and controls from course data.
function exerciseDraft(key,value){
 const name='lingo:run:1:'+key
 try{
  if(value===undefined)return JSON.parse(localStorage.getItem(name))
  if(value===null)localStorage.removeItem(name)
  else localStorage.setItem(name,JSON.stringify(value))
 }catch{return null}
}
function quizPath(choice=null,result=false){
 if(full&&(!restoring||!result))exerciseDraft('lesson:'+id,result?null:{pos,queue,points,miss,choice,order:question.order,prior:pos?question.previous:null})
 visit(lessonPath()+(result?'/ket-qua':'/cau/'+(pos+1)),lessons[id].title,{id,page,pos,queue,points,miss,full,choice,result,order:question.order,prior:pos?question.previous:null})
}
function route(){
 if(popup.open)popup.close()
 restoring=true
 try{
 const path=routePath().replace(/\/+$/,'')||'/'
 const [,root,key,part,group,last]=path.split('/')
 if(root==='goc-hoc')return desk.home(key,+part||0)
 if(root==='thi-thpt')return schoolPaper(+key,false,part==='goc')
 if(root==='de-cum-tu')return schoolPaper(+key,true)
 if(root==='hoc')return lab(key,part,group)
 if(root==='tu-vung-tranh')return picRoute(key,part)
 if(root==='mat-goc')return zeroRoute(key,part)
 if(root==='cham-ai')return studio(key,tests[+part+1]&&!isToe(+part+1)?+part+1:2,Math.max(0,Math.min(key==='writing'?1:2,Math.floor(Number(group)||1)-1)))
 if(root==='tu-hoc')return studyRoute(key,part,group)
 const c=slugs.indexOf(key),i=examSlugs.indexOf(key)
 if(root==='thi-thu'&&i>=0)return part==='ket-qua'?openExam(i,false,group,last):openExam(i,false,part,group)
 if(root==='khoa-hoc'&&c>=0)return course(c)
 if(root==='tu-vung')return vocabulary(c,history.state?.query||'',history.state?.pg||0)
 if(root==='luyen-tap')return practicePage(Math.max(0,c),types[skills.indexOf(part)]||types[0])
 if(root==='bai-hoc'&&lessons[Number(key)-1]){
  id=Number(key)-1
  const a=history.state
  page=a?.page??1
  if(a?.id===id&&a.queue){
   ;({pos,queue,points,miss,full}=a)
   if(a.result)return quizResult(false)
   const previous=a.choice
   question.previous=a.prior
   question(a.order)
   if(previous!=null)answer(previous)
   return
  }
  if(part==='cau'&&lessons[id].q[Number(group)-1]){
   queue=lessons[id].q.map((_,k)=>k).slice(Number(group)-1)
   full=queue.length===lessons[id].q.length
   pos=points=0;miss=[];return question()
  }
  return intro(id)
 }
 show(Math.max(0,paths.indexOf(path)))
 }finally{restoring=false}
}
function boot(){
if(online){
 history.scrollRestoration='manual'
 window.addEventListener('popstate',route)
 route()
}else show(0)

}

const usageGroups=`Collocations · Giao tiếp hằng ngày|Collocation là những từ thường đi cùng nhau. Học cả cụm kèm danh từ và mạo từ để tránh dịch từng chữ từ tiếng Việt.
make a decision|đưa ra quyết định|Can we [make/do/perform] a decision before lunch?|Dùng make khi đi đến quyết định. Decision đếm được nên cần a nếu nói về một quyết định chưa xác định.
do the dishes|rửa bát|I'll [do/make/create] the dishes if you put the kids to bed.|Do đi với nhiều việc nhà như do the laundry. Make a dish lại là chế biến một món ăn.
take a break|nghỉ một lát|Let's [take/do/keep] a short break before the last chapter.|Tính từ short đứng giữa a và break. Trong tiếng Anh Anh, have a break cũng tự nhiên.
catch a cold|bị cảm|I always seem to [catch/take/receive] a cold when school starts.|Catch nhấn lúc bắt đầu mắc bệnh. Have a cold mô tả tình trạng đang bị cảm.
keep a promise|giữ lời hứa|I intend to [keep/hold/save] my promise to call every Sunday.|Make a promise là hứa, keep là thực hiện, break là thất hứa. Sau promise có thể dùng to V.
pay attention to|chú ý đến|Please [pay/spend/cost] attention to the names on the badges.|To ở đây là giới từ. Nếu theo sau bằng hành động, dùng V-ing như pay attention to spelling names correctly.
heavy rain|mưa lớn|The match was called off because of [heavy/strong/high] rain.|Heavy mô tả lượng mưa lớn. Khi đổi sang động từ, dùng rain heavily.
strong coffee|cà phê đậm|I need some [strong/powerful/heavy] coffee after that night shift.|Strong chỉ độ đậm của đồ uống. Trái nghĩa trong ngữ cảnh này là weak.
fast asleep|ngủ say|By the time I got home, both children were [fast/quick/speedy] asleep.|Fast bổ nghĩa cho trạng thái ngủ sâu. Fall asleep quickly mới có nghĩa là nhanh chóng chìm vào giấc ngủ.
run out of time|hết thời gian|Let's skip the introduction or we'll [run/walk/pass] out of time.|Chủ ngữ người dùng run out of + thứ bị hết. Với time làm chủ ngữ, nói time is running out.
get some rest|nghỉ ngơi|You look exhausted. Go home and [get/do/make] some rest.|Rest không đếm được trong cụm này nên dùng some. Cũng có thể nói have a rest.
make progress|tiến bộ|Reading aloud helped me [make/do/build] progress with pronunciation.|Progress là danh từ không đếm được. Dùng make steady progress, tránh thêm a trước progress.
#Collocations · TOEIC công việc|Trong email và thông báo, hãy xác định ai thực hiện hành động. Cùng một hóa đơn nhưng bên bán phát hành còn khách hàng thanh toán.
meet a deadline|kịp hạn chót|We'll need another designer to [meet/arrive/catch] Friday's deadline.|Meet là đáp ứng thời hạn. Miss a deadline là trễ hạn, extend a deadline là gia hạn.
place an order|đặt hàng|Can I [place/do/set] an order for six chairs by phone?|Người mua place an order for sản phẩm. Người bán nhận và xử lý đơn bằng receive và process.
issue an invoice|phát hành hóa đơn|Accounts will [issue/spend/earn] an invoice once the goods leave our warehouse.|Issue là lập và phát hành chứng từ. Người nhận hóa đơn có thể pay hoặc settle it.
file a complaint|gửi khiếu nại chính thức|Customers can [file/fill/store] a complaint with the consumer agency.|File a complaint with + cơ quan tiếp nhận, about + vấn đề. Fill in lại đi với form.
reach an agreement|đạt thỏa thuận|Both sides hope to [reach/arrive/come] an agreement on delivery costs.|Reach nhận tân ngữ trực tiếp. Với arrive cần at, với come cần to.
attend a meeting|tham dự cuộc họp|Will the regional manager [attend/attend to/participate] tomorrow's meeting?|Attend đi thẳng với sự kiện. Attend to là xử lý công việc hoặc chăm sóc ai. Participate cần in.
conduct a survey|thực hiện khảo sát|HR plans to [conduct/reply to/attend] a survey of all new employees to gather feedback.|Conduct chỉ vai trò tổ chức. Người được hỏi thường complete hoặc respond to a survey.
cover expenses|trang trải chi phí|The grant will [cover/spend/charge] travel expenses for two delegates.|Khi quỹ hoặc ngân sách làm chủ ngữ, cover diễn tả khoản tiền đủ chi trả. Spend cần người chi và cấu trúc spend money on.
raise a concern|nêu mối lo ngại|May I [raise/rise/grow] a concern about the proposed timetable?|Raise nhận tân ngữ. Rise là nội động từ như costs rise, không dùng trực tiếp với a concern.
renew a contract|gia hạn hợp đồng|The client wants to [renew/repeat/refresh] the contract for another year.|Renew là tiếp tục hiệu lực sang kỳ mới. For another year nêu khoảng thời gian gia hạn.
vacant position|vị trí còn trống|We received over fifty applications for one [vacant/blank/hollow] position.|Vacant dùng với vị trí chưa có người đảm nhiệm. Blank thường mô tả ô chưa điền, hollow chỉ vật rỗng bên trong.
in advance|trước thời điểm diễn ra|Please book the training room at least two days [in/on/for] advance.|Khoảng thời gian đứng trước in advance. Cũng có thể dùng in advance of + sự kiện.
#Collocations · IELTS học thuật|Khi viết học thuật, chọn động từ tương ứng với mức độ bằng chứng. Một kết quả có thể gợi ý giả thuyết mà chưa đủ để chứng minh quan hệ nhân quả.
pose a threat|gây ra mối đe dọa|Rising sea levels [pose/put/set] a threat to coastal settlements.|Pose a threat to + đối tượng bị đe dọa. Nếu dùng động từ threaten thì bỏ cả a threat to.
draw a conclusion|rút ra kết luận|It would be premature to [draw/pull/carry] a conclusion from a single interview.|Draw a conclusion from dẫn nguồn chứng cứ. Premature cho biết bằng chứng hiện có chưa đủ.
compelling evidence|bằng chứng thuyết phục|The second trial provided [compelling/compelled/compel] evidence for the hypothesis.|Compelling mô tả sức thuyết phục của bằng chứng. Evidence không đếm được nên dùng a piece of evidence khi cần đếm.
play a role|đóng vai trò|Local libraries [play/do/hold] a vital role in reducing isolation.|Sau role in dùng danh từ hoặc V-ing. Vital biểu thị tầm quan trọng lớn.
address an issue|giải quyết một vấn đề|The report proposes several ways to [address/answer to/speak] the issue of overcrowding.|Address ở đây nghĩa là xem xét và xử lý, chưa khẳng định đã giải quyết xong như solve.
a sharp decline|sự sụt giảm mạnh|There was a [sharp/sharply/sharpen] decline in bus use after fares rose.|Trước decline là tính từ. Nếu viết bus use declined thì chuyển sang trạng từ sharply.
account for|chiếm một tỷ lệ|Rent and utilities [account/accounts/consists] for almost half of monthly spending.|Account for + tỷ lệ. Cách tương đương là make up almost half, không thêm of sau up.
closely linked to|liên quan chặt chẽ với|Access to childcare is [closely/close/closing] linked to employment rates.|Trạng từ closely bổ nghĩa cho linked. Mối liên hệ chưa cho biết chiều tác động.
widespread concern|lo ngại trên diện rộng|There is [widespread/widely/spread widely] concern about air quality near schools.|Widespread là tính từ trước danh từ. Widely đi với phân từ như widely reported.
bridge the gap|thu hẹp khoảng cách|Subsidised broadband could help [bridge/build across/link between] the gap between rural and urban schools.|Bridge đóng vai trò động từ. Between A and B nêu rõ hai nhóm đang so sánh.
gain insight into|hiểu sâu hơn về|Through interviews we gained insight [into/onto/for] how commuters choose routes.|Into có thể dẫn mệnh đề how. Dùng gain insights into khi nhấn nhiều phát hiện riêng biệt.
statistically significant|có ý nghĩa thống kê|The difference was small but [statistically/statistical/statistics] significant.|Significant là tính từ cần trạng từ bổ nghĩa. Ý nghĩa thống kê không tự cho biết mức ảnh hưởng thực tế.
#Phrasal verbs · Cụm động từ|Khi cụm động từ tách được, đại từ tân ngữ thường phải đứng giữa động từ và tiểu từ. Với cụm không tách được, giữ nguyên trật tự.
turn down|từ chối hoặc vặn nhỏ|The offer was generous, but I had to [turn it down/turn down it/turn it on].|Offer cho biết nghĩa từ chối. Nếu nói về âm lượng, turn it down nghĩa là vặn nhỏ. It đứng giữa.
look after|chăm sóc|Our neighbours will [look after her/look her after/look up her] while we're away.|Look after không tách được. Đặt cả danh từ hoặc đại từ sau after.
put off|hoãn lại|I know the call will be awkward, but we can't [put it off/put off it/put it on] any longer.|Put off + danh từ hoặc V-ing. Put off calling someone là trì hoãn việc gọi.
find out|tìm ra thông tin|Can you find [out/up/across] why the payment failed?|Find out đứng trước mệnh đề gián tiếp. Giữ thứ tự why the payment failed, không đảo trợ động từ.
pick up|đón ai|My train gets in at nine. Could you [pick me up/pick up me/pick me out] at the station?|Pick up có thể là nhặt hoặc đón. Pick out lại là lựa chọn hay nhận ra giữa nhiều người.
look up|tra cứu|If you don't know the word, [look it up/look up it/look after it] in a dictionary.|Look up a word và look a word up đều được. Với it chỉ dùng look it up.
give up|từ bỏ|My brother gave up [smoking/to smoke/smoke] last winter.|Sau give up dùng V-ing để nói về hoạt động đã từ bỏ.
get along with|hòa thuận với|How well do you get along [with/to/by] your new flatmates?|With giới thiệu người có quan hệ với chủ ngữ. Get on with cũng có nghĩa này.
carry out|tiến hành|The inspectors will carry [out/away/over] a safety check before opening.|Carry out a check là thực hiện kiểm tra. Carry over là chuyển tiếp sang kỳ sau.
come across|tình cờ bắt gặp|While sorting old files, I came [across/along/throughout] a letter from my first teacher.|Come across nhấn sự tình cờ. Không tách across khỏi động từ để chèn tân ngữ.
break down|hỏng máy|Our van broke [down/up/off] on the way to the airport.|Chủ ngữ là phương tiện, break down nghĩa là ngừng hoạt động. Break up thường chỉ chia tay hoặc tan rã.
bring up|đề cập|It's a sensitive topic. Please don't [bring it up/bring up it/bring it down] at dinner.|Bring up a topic là nêu chủ đề. Bring up a child lại là nuôi dạy trẻ.
#Giới từ đi kèm · Dependent prepositions|Học giới từ cùng động từ hoặc tính từ đứng trước nó. Sau giới từ thường dùng danh từ, đại từ tân ngữ hoặc V-ing.
depend on|phụ thuộc vào|Our departure depends [on/at/with] the weather.|Depend on + điều kiện. Có thể dùng depend on whether để nêu khả năng chưa chắc chắn.
interested in|quan tâm đến|Are you interested [in/on/for] joining our reading group?|In đứng trước joining. Interested chỉ cảm xúc của người, interesting chỉ điều gây hứng thú.
responsible for|chịu trách nhiệm về|Who's responsible [for/of/with] updating the price list?|For dẫn nhiệm vụ, còn responsible to someone chỉ người mà bạn phải báo cáo.
apologise to somebody for|xin lỗi ai về điều gì|I apologised to Mai [for/to/with] arriving late.|To dẫn người nhận lời xin lỗi. For dẫn hành động hoặc lý do cần xin lỗi.
succeed in|thành công trong việc|The engineers succeeded [in/to/onto] reducing the noise.|Dùng succeed in doing hoặc manage to do. Hai cấu trúc dùng dạng động từ khác nhau.
similar to|tương tự|Your proposal is similar [to/with/as] the one we discussed yesterday.|Dùng similar to nhưng the same as. Similar vẫn cho phép có khác biệt.
afraid of|sợ điều gì|She's afraid [of/at/with] making mistakes in public.|Afraid of doing diễn tả nỗi sợ một việc có thể xảy ra. Afraid to speak nhấn sự ngần ngại hành động.
apply for|nộp đơn xin|I applied [for/to/at] a scholarship at the university.|Apply for + thứ muốn xin, apply to + trường hoặc tổ chức tiếp nhận.
belong to|thuộc về|Does this charger belong [to/at/for] anyone here?|Chủ ngữ là đồ vật. Belong thường dùng dạng đơn khi nói về quyền sở hữu.
prevent somebody from|ngăn ai làm gì|Thick fog prevented the pilot [from/to/with] landing.|Cấu trúc prevent + người + from + V-ing, không dùng to land sau from.
look forward to|mong chờ|We look forward to [hearing/hear/heard] from you.|To là giới từ trong cụm này nên cần hearing, dù động từ nguyên mẫu thường đi sau to ở cấu trúc khác.
aware of|nhận thức được|Were you aware [of/for/at] the change in opening hours?|Aware of + cụm danh từ. Nếu theo sau là mệnh đề, dùng aware that the hours had changed.
#Từ dễ nhầm · Common mistakes|Trước khi chọn từ, xác định từ loại và vai trò của người nói. Với các cặp chỉ hướng như lend và borrow, hãy hỏi vật đi từ ai đến ai.
borrow và lend|mượn và cho mượn|Could you [lend/borrow/owe] me your umbrella until tomorrow?|Lend someone something là đưa đồ của mình cho người khác mượn. Người nhận nói Can I borrow your umbrella?
say và tell|nói và kể cho ai|Did she [tell/say/speak] you where to meet?|Tell nhận trực tiếp người nghe. Say cần to trước người nghe, chẳng hạn say hello to you.
affect và effect|tác động và ảnh hưởng|How will the delay [affect/effects/affected] our schedule?|Sau will cần nguyên mẫu. Affect là động từ tác động đến, còn have an effect on dùng danh từ effect.
advice và advise|lời khuyên và khuyên|Could you give me some [advice/advise/advices] about renting a flat?|Advice là danh từ không đếm được, âm cuối /s/. Advise là động từ, âm cuối /z/.
few và little|ít với danh từ đếm được và không đếm được|We have very [little/few/many] time left before boarding.|Time chỉ lượng thời gian nên dùng little. Dùng few với minutes vì đếm được.
another và other|thêm một và những cái khác|Would you like [another/other/others] slice of cake?|Another + danh từ số ít. Other slices là những lát khác, others thay luôn cụm danh từ.
during và while|trong khoảng thời gian|Please keep your phone silent [during/while/when] the performance.|During đi trước danh từ. While thường dẫn mệnh đề như while the band is playing.
since và for|mốc bắt đầu và khoảng thời gian|I've lived here [since/for/during] September.|September là mốc bắt đầu. For six months nêu độ dài thời gian.
by và until|hạn chót và kéo dài đến|Please submit your application [by/until/since] noon tomorrow at the latest.|Submit là hành động hoàn tất trước hạn. Stay until noon là ở lại liên tục đến trưa.
economic và economical|thuộc kinh tế và tiết kiệm|This heater uses less power, so it's more [economical/economically/economy] to run.|Economical mô tả việc tiết kiệm chi phí. Economic thường gặp trong economic growth và economic policy.
remember doing và remember to do|nhớ đã làm và nhớ phải làm|I clearly remember [locking/to lock/lock] the door before we left yesterday.|Người nói hồi tưởng việc đã xảy ra. Remember to lock the door là lời nhắc trước khi làm.
rise và raise|tự tăng và làm tăng|The landlord plans to [raise/rise/rose] the rent in July.|Raise có tân ngữ the rent. Khi tiền thuê tự làm chủ ngữ, dùng The rent will rise.
#Từ nối · Linking words|Chọn từ nối theo quan hệ giữa hai ý. Sau đó kiểm tra xem từ nối cần cụm danh từ hay mệnh đề và có cần ngắt câu hay không.
although|mặc dù|[Although/Despite/Because of] the queue was long, we got in quickly.|The queue was long là mệnh đề. Although mở đầu ý nhượng bộ và không cần thêm but ở mệnh đề chính.
despite|bất chấp|[Despite/Although/Even though] the heavy traffic, we arrived early.|The heavy traffic là cụm danh từ. Dùng despite hoặc in spite of, không thêm of sau despite.
however|tuy nhiên|The room was small. [However/Therefore/For example], it had a wonderful view.|Câu sau đưa ra điểm tích cực tương phản. Khi đứng đầu câu, however thường có dấu phẩy theo sau.
therefore|vì vậy|The road is closed. [Therefore/Nevertheless/For instance], drivers must use the bypass.|Đi đường vòng là hệ quả của việc đóng đường. Therefore nối ý giữa hai câu độc lập.
because và because of|bởi vì|The match was postponed [because of/because/although] a power cut.|A power cut là cụm danh từ. Nếu đổi thành the power went out, dùng because.
unless|trừ khi|You won't get a seat [unless/so that/despite] you book ahead.|Unless tương đương if you do not ở đây. Không thêm một phủ định nữa sau unless.
whereas|trong khi đó|Rent rose in the city, [whereas/because of/despite] it fell in nearby towns.|Hai mệnh đề nêu xu hướng trái chiều. Whereas đặt chúng trong cùng một câu để so sánh.
moreover|hơn nữa|The new plan cuts costs. [Moreover/Instead/In contrast], it reduces waste.|Câu sau bổ sung lợi ích cùng chiều. Moreover hợp văn viết trang trọng.
for instance|chẳng hạn|Some animals navigate by sound. Bats, [for instance/as a result/in contrast], use echoes.|Dơi là ví dụ cụ thể của nhận định chung. Cụm chen giữa được ngăn bằng hai dấu phẩy.
so that|để cho|I wrote the address down [so that/in order to/despite] my parents could find the house.|Sau so that là chủ ngữ và động từ. In order to cần nguyên mẫu, thường cùng chủ thể với hành động chính.
as long as|miễn là|You can borrow my laptop [as long as/in spite of/because of] you return it tonight.|Ở đây as long as nêu điều kiện cho phép mượn, không chỉ độ dài thời gian.
in other words|nói cách khác|The service is complimentary. [In other words/On the contrary/For this reason alone], you don't have to pay.|Câu sau diễn đạt lại cùng một thông tin bằng từ dễ hiểu hơn, không đối lập với câu trước.
#Collocations · Đi lại và du lịch|Học động từ theo từng chặng, từ lúc đặt vé cho đến khi lấy hành lý.
catch a train|đón tàu cho kịp|If we leave now, we can [catch/hold/earn] the last train home.|Catch nhấn mạnh việc lên tàu kịp giờ.
miss a flight|lỡ chuyến bay|A flat tyre almost made us [miss/lose/drop] our flight.|Miss dùng khi đến quá trễ để lên phương tiện.
book a room|đặt phòng|Could I [book/order/subscribe] a room with a sea view?|Book dùng cho dịch vụ cần giữ chỗ trước.
pack a suitcase|xếp đồ vào va li|I always [pack/fold/dress] my suitcase the night before a trip.|Fold chỉ thao tác gấp quần áo trước khi xếp vào va li.
heavy traffic|giao thông đông đúc|Allow an extra hour for [heavy/strong/deep] traffic near the stadium.|Heavy chỉ mật độ xe cao.
take a shortcut|đi đường tắt|Let's [take/do/build] a shortcut through the park.|Take đi cùng route hoặc shortcut khi chọn đường.
travel light|đi với ít hành lý|With three changes of train, it pays to travel [light/thin/low].|Light ở đây là trạng từ chỉ việc mang ít đồ.
board a plane|lên máy bay|Passengers with small children can [board/approach on/mount] the plane first.|Board là ngoại động từ, theo sau trực tiếp bằng tên phương tiện.
ask for directions|hỏi đường|We stopped at a bakery to ask [for/to/with] directions.|Ask for đi với thông tin muốn xin.
get lost|bị lạc|It's easy to get [lost/missing/absent] in these narrow streets.|Get lost diễn tả việc mất phương hướng.
claim your luggage|nhận lại hành lý|You can [claim/demand/declare back] your luggage at belt six.|Claim ở sân bay là lấy lại hành lý ký gửi.
make a reservation|đặt chỗ|Do we need to [make/do/set out] a reservation for brunch?|Dùng make a reservation for kèm thời gian hoặc số khách.
#Collocations · Sức khỏe và sinh hoạt|Để ý mạo từ và cách kết hợp động từ với triệu chứng, thói quen hoặc lời khuyên.
have a headache|bị đau đầu|I [have/do/take] a headache. Could you turn the music down?|Have a headache mô tả triệu chứng hiện tại.
take medicine|uống thuốc|Grandpa sets an alarm so he remembers to [take/eat/do] his medicine.|Take dùng chung cho nhiều dạng thuốc.
make an appointment|đặt lịch hẹn|I'd like to [make/do/put] an appointment with Dr Lee.|Dùng with trước tên người gặp.
get better|khỏe lên|I hope you [get/do/take] better soon and can join us again.|Get diễn tả chuyển biến về sức khỏe.
fall asleep|thiếp đi|I often [fall/drop into/turn] asleep on the sofa halfway through a film.|Fall asleep chỉ thời điểm bắt đầu ngủ.
stay awake|thức, không ngủ|I could barely [stay/stand/live] awake during the late show.|Stay đi với tính từ chỉ trạng thái được duy trì.
skip breakfast|bỏ bữa sáng|I sometimes [skip/jump/escape] breakfast when I'm late for class.|Skip a meal nghĩa là không ăn một bữa.
balanced diet|chế độ ăn cân bằng|Our class planned a [balanced/level/horizontal] diet on a tight budget.|Balanced nói đến sự cân đối các nhóm thực phẩm.
break a habit|bỏ một thói quen|It took months to [break/crack/tear] the habit of biting my nails.|Break a habit là ngừng hành vi lặp lại.
brush your teeth|đánh răng|Don't forget to [brush/comb/sweep] your teeth before bed.|Brush đi với teeth, còn comb thường đi với hair.
do the laundry|giặt quần áo|It's your turn to [do/make/build] the laundry this weekend.|Do dùng với nhiều việc nhà như laundry và dishes.
set the table|dọn bàn ăn|Can you [set/put/sit] the table while I drain the pasta?|Set the table là bày bát đĩa trước bữa ăn.
#Collocations · TOEIC tài chính và bán hàng|Xác định hành động thuộc về người bán, khách hàng hay ngân hàng.
offer a discount|đề nghị giảm giá|Do you [offer/pay/earn] a discount for bulk orders?|Người bán offer a discount, khách hàng get a discount.
request a refund|yêu cầu hoàn tiền|Customers can [request/issue/lend] a refund through the app.|Khách yêu cầu hoàn tiền, cửa hàng mới là bên issue.
charge a fee|thu phí|Does the bank [charge/spend/owe] a fee for overseas transfers?|Charge someone a fee for something là thu phí dịch vụ.
make a payment|thanh toán|Use the link below to [make/do/give out] a payment online.|Make a payment là thực hiện giao dịch trả tiền.
outstanding balance|số dư còn nợ|Please pay the [outstanding/outgoing/outspoken] balance by Friday.|Outstanding trong hóa đơn là chưa thanh toán.
within budget|trong phạm vi ngân sách|We finished two days early and stayed [within/among/along] budget.|Within chỉ không vượt quá giới hạn.
cut costs|cắt giảm chi phí|The hotel hopes to [cut/slice up/dismiss] costs by switching to LED bulbs.|Cut costs là giảm số tiền phải chi.
boost sales|thúc đẩy doanh số|The shop extended its hours to [boost/claim/collect] sales.|Boost diễn tả tác động tích cực đến doanh số.
turn a profit|bắt đầu có lãi|It took the café a year to [turn/do/spend] a profit.|Turn a profit nghĩa là doanh thu vượt chi phí.
market share|thị phần|Our market [share/piece/slice of] rose from 12 to 15 percent.|Market share đo tỷ lệ doanh số trong toàn thị trường.
sales target|chỉ tiêu doanh số|We're three orders short of our monthly sales [target/direction/destination].|Target là mốc định lượng cần đạt.
track spending|theo dõi chi tiêu|I use a spreadsheet to [track/chase/hunt] spending across departments.|Track là ghi nhận và theo dõi thay đổi theo thời gian.
#Collocations · IELTS nghiên cứu và môi trường|Dùng những cụm này khi mô tả bằng chứng, chính sách và biến đổi môi trường.
conduct research|tiến hành nghiên cứu|The institute will [conduct/commit/operate] research into urban heat.|Research thường không đếm được, dùng into trước vấn đề.
collect data|thu thập dữ liệu|Volunteers [collect/catch/pick out of] data on local bird populations.|Collect là thu thập trước bước phân tích.
test a hypothesis|kiểm định giả thuyết|We designed a second experiment to [test/sit/attend] the hypothesis.|Test kiểm tra xem dữ liệu có ủng hộ giả thuyết hay không.
sample size|cỡ mẫu|A small sample [size/height/length] limits how widely we can apply the findings.|Size ở đây là số đối tượng trong mẫu.
peer review|bình duyệt khoa học|The paper underwent peer [review/revision/rehearsal] before publication.|Peer review là đánh giá do chuyên gia cùng lĩnh vực thực hiện.
draw a distinction|phân biệt rõ|The authors [draw/paint/print] a distinction between access and actual use.|Draw a distinction between A and B nêu rõ sự khác nhau.
causal relationship|quan hệ nhân quả|A correlation alone cannot establish a [causal/casual/cautious] relationship.|Causal liên quan nguyên nhân, casual là không trang trọng.
carbon footprint|lượng phát thải carbon|Cycling to work has reduced my carbon [footprint/footstep/footnote].|Footprint biểu thị tác động môi trường của một hoạt động.
renewable energy|năng lượng tái tạo|Wind and solar power are sources of [renewable/renewed/renovated] energy.|Renewable chỉ nguồn có thể được bổ sung tự nhiên.
conserve water|tiết kiệm nước|The council urged residents to [conserve/consume/observe] water during the drought.|Conserve nhấn mạnh tránh lãng phí tài nguyên.
habitat loss|mất môi trường sống|Forest clearance has led to habitat [loss/lost/lose] across the valley.|Sau habitat cần danh từ loss.
long-term impact|tác động dài hạn|It's too soon to assess the [long-term/long-time/long-distance] impact of the ban.|Long-term bổ nghĩa cho tác động kéo dài trong tương lai.
#Idioms · Giao tiếp hằng ngày|Đoán nghĩa qua tình huống trước khi nhìn từng từ. Các thành ngữ này hợp với hội thoại thân mật.
a piece of cake|dễ như ăn bánh|After that steep climb, the walk home was a piece of [cake/bread/pie].|Cả cụm diễn tả một việc rất dễ, không nói về món ăn.
under the weather|hơi mệt, không khỏe|I'll skip football tonight. I'm feeling under the [weather/rain/cloud].|Dùng sau feel khi không khỏe nhưng không muốn kể chi tiết.
once in a blue moon|rất hiếm khi|We live on opposite coasts, so we meet once in a blue [moon/star/sky].|Cụm chỉ tần suất rất thấp, gần nghĩa very rarely.
cost an arm and a leg|đắt cắt cổ|Those front-row tickets cost an arm and a [leg/foot/hand].|Cách nói phóng đại về giá quá cao.
hit the sack|đi ngủ|My train leaves at six, so I'd better hit the [sack/roof/road] and get some sleep.|Hit the road là lên đường, còn ở đây người nói sắp ngủ.
spill the beans|tiết lộ bí mật|Who spilled the [beans/peas/rice] about the surprise party?|Dùng khi ai đó tiết lộ chuyện đang được giữ kín.
break the ice|phá tan sự ngượng ngùng|Our host told a silly story to break the [ice/glass/snow].|Một hành động giúp người lạ thoải mái bắt chuyện.
in hot water|gặp rắc rối|Sam got into hot [water/air/tea] for borrowing the car without asking.|Get into hot water with someone là gặp rắc rối với người đó.
out of the blue|bất ngờ, không báo trước|An old classmate called out of the [blue/green/red] after ten years.|Cuộc gọi không có dấu hiệu báo trước.
on the fence|chưa quyết định|I'm still on the [fence/gate/wall] about moving abroad.|On the fence about diễn tả phân vân giữa các lựa chọn.
call it a day|dừng công việc hôm nay|We've painted three rooms. Let's call it a [day/week/time] and finish tomorrow.|Dùng để đề nghị dừng sau khi đã làm đủ.
hang in there|cố lên, đừng bỏ cuộc|Just two more laps, Jo. Hang in [there/here/then]!|Lời động viên người đang gặp khó khăn.
#Idioms · Cảm xúc và quan hệ|Khi kể chuyện, chú ý người trải qua cảm xúc và giới từ đi sau thành ngữ.
over the moon|vui sướng vô cùng|Dad was over the [moon/clouds/rainbow] when he heard he'd become a grandad.|Dùng be over the moon about để kể tin vui.
butterflies in my stomach|cảm giác hồi hộp|I always get [butterflies/birds/bees] in my stomach before a piano recital.|Đổi my thành your hoặc her tùy người đang hồi hộp.
down in the dumps|buồn bã, chán nản|Ben's been down in the [dumps/bins/boxes] since his team lost.|Cách nói thân mật về tâm trạng buồn chán.
on cloud nine|sung sướng lâng lâng|I was on cloud [nine/seven/ten] for days after getting the scholarship.|Thành ngữ cố định dùng số chín.
get cold feet|chùn bước vào phút cuối|I wanted to try skydiving but got cold [feet/hands/knees] at the airfield.|Người nói đã định làm nhưng đột nhiên sợ.
lose my temper|nổi nóng|I nearly lost my [temper/mood/temperature] when he scratched my bike.|Lose one's temper là không còn kiềm chế cơn giận.
pull my leg|trêu tôi|You won a trip to the Arctic? Are you pulling my [leg/arm/ear]?|Câu hỏi thân mật khi nghi ai đó đang nói đùa.
see eye to eye|đồng quan điểm|My brother and I rarely see eye to [eye/face/mind] on politics.|Dùng with trước người và on trước chủ đề.
hit it off|nhanh chóng hợp nhau|We hit it [off/out/up] at the bus stop and talked the whole way home.|Thường dùng cho hai người vừa gặp đã thấy hợp.
lend an ear|sẵn lòng lắng nghe|If you ever need to talk, I'm happy to lend an [ear/eye/arm].|Ear gắn với việc lắng nghe tâm sự.
clear the air|giải tỏa hiểu lầm|After a week of awkward silence, we met to clear the [air/sky/wind].|Nói chuyện thẳng thắn để giảm căng thẳng.
bury the hatchet|làm hòa|The cousins finally buried the [hatchet/hammer/shovel] and agreed to start again.|Hình ảnh chôn vũ khí tượng trưng cho kết thúc bất hòa.
#Idioms · TOEIC hội thoại công sở|Nhận diện cách nói trong họp nhóm. Khi viết hợp đồng, nên diễn đạt trực tiếp và chính xác.
on the same page|hiểu thống nhất|Before we call the client, let's make sure we're on the same [page/line/book].|Nghĩa là mọi người có cùng cách hiểu về kế hoạch.
get the ball rolling|bắt đầu triển khai|I'll get the ball [rolling/flying/swimming] by introducing our first speaker.|Người giới thiệu thực hiện bước mở đầu.
back to square one|quay lại từ đầu|Both venues cancelled, so we're back to square [one/zero/two].|Kế hoạch thất bại khiến nhóm phải bắt đầu lại.
learn the ropes|học cách làm việc|I shadowed a senior nurse for a week to learn the [ropes/wires/strings].|Cụm dùng khi làm quen quy trình của công việc mới.
cut corners|làm tắt, bỏ qua bước cần thiết|We can't afford to cut [corners/edges/sides] on safety checks.|Hàm ý tiêu cực vì tiết kiệm thời gian có thể làm giảm chất lượng.
in the loop|được cập nhật thông tin|Please keep me in the [loop/ring/chain] while I'm away.|Keep someone in the loop là tiếp tục thông báo cho người đó.
go the extra mile|nỗ lực hơn mức mong đợi|The receptionist went the extra [mile/metre/yard] and found us a late train.|Dùng để khen dịch vụ vượt mong đợi.
a ballpark figure|con số ước tính sơ bộ|I don't need a formal quote yet. A [ballpark/playground/stadium] figure will do.|Một ước lượng gần đúng trước báo giá chính thức.
touch base|liên lạc ngắn để cập nhật|Let's touch [base/ground/floor] after lunch to compare our notes.|Touch base with someone thường chỉ một cuộc trao đổi ngắn.
think outside the box|suy nghĩ sáng tạo|With no budget for ads, we had to think outside the [box/bag/desk].|Dùng khi cần giải pháp vượt khỏi cách làm quen thuộc.
raise the bar|nâng tiêu chuẩn|The new delivery service has raised the [bar/pole/stick] for local shops.|Bar tượng trưng cho mức tiêu chuẩn phải vượt qua.
under the table|ngầm, không khai báo|The contractor offered to pay us under the [table/chair/countertop] in cash without receipts.|Trong thanh toán, cụm này thường hàm ý che giấu giao dịch.
#Idioms · IELTS Speaking kể chuyện|Sử dụng khi thật sự hợp ngữ cảnh ở phần nói. Trong Writing Task 2, ưu tiên cách diễn đạt trung tính trong phần giải thích.
a blessing in disguise|trong cái rủi có cái may|Missing that bus was a blessing in [disguise/secret/hiding]. I met my future wife at the stop.|Sự việc tưởng xấu lại có kết quả tốt, có thể viết an unexpected benefit.
the last straw|giọt nước tràn ly|The fourth rent increase was the last [straw/stick/branch]. We moved out.|Sự việc cuối cùng khiến người ta hết chịu nổi sau nhiều lần trước.
a double-edged sword|con dao hai lưỡi|Working from home is a double-edged [sword/axe/arrow]. I save time but miss my team.|Mô tả một việc có cả lợi lẫn hại, có thể viết has both benefits and drawbacks.
the tip of the iceberg|phần nổi của tảng băng|Those three complaints were just the tip of the [iceberg/glacier/snowball]. Hundreds more followed.|Phần nhìn thấy nhỏ hơn nhiều so với vấn đề thật.
a drop in the ocean|muối bỏ bể|Our donation was a drop in the [ocean/river/pond] compared with the cost of rebuilding.|Cách nói Anh–Anh chỉ lượng quá nhỏ so với nhu cầu.
a steep learning curve|giai đoạn phải học nhanh nhiều điều|My first month as a chef was a steep learning [curve/turn/bend].|Cụm thường diễn tả khó khăn khi học nhiều kỹ năng trong thời gian ngắn.
the best of both worlds|lợi ích của cả hai phía|Living near the city but beside a forest gives me the best of both [worlds/lands/places].|Người nói hưởng đồng thời hai lợi thế vốn khó kết hợp.
a far cry from|khác xa|This quiet village is a far [cry/call/shout] from the busy port I grew up in.|Theo sau from là đối tượng so sánh, tương đương very different from.
by trial and error|bằng cách thử và sửa sai|I taught myself to bake bread by trial and [error/fault/blame].|Học qua các lần thử, nhận ra sai và điều chỉnh.
broaden my horizons|mở rộng tầm nhìn|Studying abroad broadened my [horizons/skylines/borders] and changed how I saw my hometown.|Horizons dùng số nhiều để nói về kiến thức và trải nghiệm.
in the long run|về lâu dài|Insulation costs money now but saves energy in the long [run/walk/race].|Nêu kết quả sau thời gian dài, tương đương over time.
take for granted|coi là điều hiển nhiên|I took clean water for [granted/given/allowed] until our taps ran dry.|Đặt tân ngữ giữa take và for granted khi nói điều mình chưa trân trọng.`.split(/\r?\n#/).map((block,g)=>{
 const [head,...rows]=block.split(/\r?\n/)
 const [name,intro]=head.split('|')
 const cards=rows.map((line,i)=>{
  const [title,form,sentence,note]=line.split('|')
  const choices=sentence.match(/\[(.+?)\]/)[1],o=choices.split('/')
  return {title,form,example:sentence.replace('['+choices+']',o[0]),note,p:sentence.replace('['+choices+']','___'),a:o[0],o,g,i}
 })
 return {name,intro,cards,course:[1,9,13].includes(g)?1:[2,10,14].includes(g)?2:0,skill:g===4||g===6?'Ngữ pháp':'Từ vựng'}
})
function usageArticle(title,form,use,example,note,id){
 return `<article id="ref-${id}"><h4>${safe(title)}</h4><b>${safe(form)}</b>${use?'<p>'+safe(use)+'</p>':''}
 <p lang="en"><i>${safe(example)}</i></p><small>${safe(note)}</small>
 <div class="filters"><button onclick="playExample(this.closest('article').querySelector('[lang=en]').textContent)">▷ Nghe ví dụ</button>${ /^\d+-\d+$/.test(id)?'<button onclick="practiceReference('+id.replace('-',',')+')">Luyện 2 câu</button>':''}<button onclick="focusReference()">Tìm mục khác ↑</button></div></article>`
}
function focusReference(){
 const field=el('refQuery')
 field.focus()
 field.select()
 field.scrollIntoView({block:'center'})
}
let usageRun
function usageQuiz(g,ids,fresh=false){
 if(g>=100&&g<3000&&!listeningSet.length)return recoverSkills(()=>usageQuiz(g,ids))
 const group=quizGroup(g)
 if(!group)return show(2)
 const saved=!ids&&!fresh&&exerciseDraft('skill:'+g)
 usageRun={g,queue:ids||group.cards.map(q=>q.i),pos:0,errors:[],retry:!!ids}
 const resume=saved&&Number.isInteger(saved.pos)&&group.cards[saved.pos]?.p===saved.prompt
 if(resume){usageRun.pos=saved.pos;usageRun.errors=saved.errors}
 panelPage('/ly-thuyet/'+g,group.name,(group.text?passageIntro(g,group):link('← Xem lý thuyết',`returnReference(${g})`))+'<section class="panel" id="usageQuiz">'+usageQuestion(resume?saved:null)+'</section>')
 if(resume&&saved.done)checkPlus(saved.value,true)
 if(!ids){
  el('usageQuiz').insertAdjacentHTML('afterend','<button class="link" id="resetSkill">Làm lại từ đầu</button>')
  el('resetSkill').onclick=()=>{if(confirm('Làm lại từ đầu?'))usageQuiz(g,null,true)}
  if(resume&&saved.pos>0)el('usageQuiz').scrollIntoView({block:'start'})
 }
}
function usageQuestion(saved){
 const {g,queue,pos,errors}=usageRun
 const q=quizGroup(g).cards[queue[pos]]
 const task=taskPlus(q.a,g>=100?q.note:q.example+' — '+q.note,q.o,false,saved?.options)
 const persist=(value,done)=>{if(!usageRun.retry)exerciseDraft('skill:'+g,{pos,errors,prompt:q.p,options:currentPlus.options,value,done})}
 if(!saved)persist('',false)
 if(!q.o.length)queueMicrotask(()=>{
  const input=el('typedPlus')
  if(input&&el('usageQuiz')?.contains(input)&&usageRun.g===g&&usageRun.pos===pos){
   input.value=saved?.value||''
   input.oninput=()=>persist(input.value,false)
  }
 })
 if(!q.o.length)currentPlus.correct=v=>norm(v).replace(/[.,!?]+$/,'').replace(/ +/g,' ')===norm(q.a).replace(/[.,!?]+$/,'')
 currentPlus.prompt=q.p
 if(quizGroup(g).listen){
  const group=quizGroup(g)
  currentPlus.source=group.text
  currentPlus.pending=queue.slice(pos+1).map(i=>group.cards[i].a)
 }
 currentPlus.errorKey='usage:'+g+':'+q.i
 currentPlus.resetDraft=()=>{
  const index=errors.indexOf(q.i)
  if(index>=0)errors.splice(index,1)
  persist('',false)
 }
 currentPlus.log=(ok,value,replay)=>{
  if(!ok&&!replay&&!errors.includes(q.i))errors.push(q.i)
  persist(value,true)
  el('resultPlus').innerHTML+=btn(pos+1<queue.length?'Câu tiếp theo':'Xem kết quả','nextUsage()')
  addProof(el('passageText')?.querySelector('article'),el('resultPlus'),q)
 }
 return `<small>Câu ${pos+1}/${queue.length}</small><h3 lang="en">${safe(q.p)}</h3>${q.hint?'<details><summary>Gợi ý ngữ cảnh</summary><p>'+safe(q.hint)+'</p></details>':''}${task}`
}
function nextUsage(){
 clearEvidence()
 const r=usageRun,root=el('usageQuiz')
 if(!root||!currentPlus.done||r.pos>=r.queue.length)return
 stopPlayback()
 if(++r.pos<r.queue.length)root.innerHTML=usageQuestion()
 else root.innerHTML=heading('Đúng '+(r.queue.length-r.errors.length)+'/'+r.queue.length)+resultMarks(r.queue,r.errors)+
 (r.errors.length?btn('Làm lại câu sai','usageQuiz(usageRun.g,usageRun.errors)'):'')+link(r.g>=100?'Danh sách bài':'Về tài liệu','returnReference(usageRun.g)')
 if(r.pos>=r.queue.length&&!r.retry)exerciseDraft('skill:'+r.g,null)
 if(r.pos>=r.queue.length&&r.g>=100){
  const group=quizGroup(r.g)
  if(group.field&&fieldQuizzes.has(r.g+1))root.innerHTML+=btn('Tiếp · '+safe(fieldQuizzes.get(r.g+1).name),'usageQuiz('+(r.g+1)+')')
  if(group.listen)root.insertAdjacentHTML('beforeend',spokenBlock(group.text))
  if(!group.field)root.insertAdjacentHTML('beforeend',skillSteps(group.course,group.listen?0:1,r.g))
  if(!group.listen)readingRecap(root,group.text,r.queue.map(k=>group.cards[k]),el('passageText')?.querySelector('article'))
 }
 const target=r.g>=100&&r.pos<r.queue.length?el('passageText'):root
 target.scrollIntoView({block:'start'})
}
function returnReference(g){
 if(g>=3000)return fieldHome(quizGroup(g).field)
 if(g>=100)return backToSet(quizGroup(g).course,quizGroup(g).listen?0:1,g)
 show(2)
 const group=el('usageGroup'+g)
 group.open=true
 group.scrollIntoView({block:'start'})
}
// Two contextual questions per reference entry, in chapter order.
const referencePractice = [
`My brother ___ the early train every Monday.|takes/take/is take|Thứ Hai nào anh tôi cũng đi chuyến tàu sớm.|Thói quen với chủ ngữ số ít cần động từ thêm s.
How often ___ your parents visit you?|do/does/are|Bố mẹ bạn bao lâu đến thăm bạn một lần?|Parents là số nhiều. Dùng do trước chủ ngữ và giữ visit ở dạng nguyên mẫu.
Please turn the music down. The baby ___ right now.|is sleeping/sleep/has sleep|Vặn nhỏ nhạc giúp mình. Em bé đang ngủ.|Right now chỉ việc đang diễn ra. Baby đi với is và sleeping.
Why ___ you wearing a coat indoors?|are/do/have|Sao bạn lại đang mặc áo khoác trong nhà vậy?|Đảo are lên trước you trong câu hỏi tiếp diễn.
I ___ my glasses. Can you help me look for them?|have lost/lose/am lose|Tôi làm mất kính rồi. Bạn tìm giúp tôi được không?|Kính vẫn chưa tìm thấy. Have lost diễn tả kết quả còn ở hiện tại.
___ you ever ridden a horse?|Have/Did/Are|Bạn đã bao giờ cưỡi ngựa chưa?|Hỏi trải nghiệm đến hiện tại bằng Have you ever + phân từ hai.
Your hands are covered in flour. What have you ___?|been baking/bake/been bake|Tay bạn dính đầy bột. Bạn vừa nướng món gì thế?|Bột còn trên tay là dấu vết của hoạt động vừa diễn ra. Dùng have been + V-ing.
It has been raining ___ dawn.|since/for/during|Trời mưa từ lúc bình minh đến giờ.|Dawn là mốc bắt đầu. For đi với khoảng thời gian.
We ___ the last ferry yesterday.|missed/have missed/miss|Hôm qua chúng tôi lỡ chuyến phà cuối.|Yesterday xác định thời gian đã kết thúc nên dùng quá khứ đơn.
Did you ___ my message last night?|get/got/getting|Tối qua bạn có nhận được tin nhắn của tôi không?|Did đã mang dấu hiệu quá khứ nên dùng get.
I ___ the dog when the storm broke.|was walking/am walking/have walked|Tôi đang dắt chó đi dạo thì cơn bão ập đến.|Was walking là hành động nền bị sự kiện ngắn xen vào.
What ___ the children doing at eight last night?|were/was/did|Tám giờ tối qua bọn trẻ đang làm gì?|Children là số nhiều nên dùng were trước chủ ngữ và doing phía sau.
By the time I reached the gate, the plane ___ already taken off.|had/has/was|Khi tôi đến cửa ra máy bay thì máy bay đã cất cánh rồi.|Việc cất cánh xảy ra trước một mốc quá khứ khác nên dùng had + taken.
She couldn't pay because she ___ her wallet at home.|had left/has left/leaves|Cô ấy không trả tiền được vì đã để quên ví ở nhà.|Việc quên ví xảy ra trước lúc không thể trả tiền.
His eyes were sore because he had been ___ all night.|reading/read/to read|Mắt anh ấy đau vì đã đọc sách suốt đêm.|Sau had been dùng V-ing để nhấn mạnh quá trình gây mỏi mắt.
How long ___ you been waiting when the bus finally came?|had/have/were|Bạn đã đợi bao lâu khi xe buýt cuối cùng cũng đến?|Câu hỏi đo thời gian chờ đến một mốc trong quá khứ nên đảo had lên đầu.
The phone is ringing. I ___ get it!|will/am going/have|Điện thoại reo kìa. Để tôi nghe cho!|Quyết định ngay lúc nói dùng will + động từ nguyên mẫu.
I promise I won't ___ anyone your secret.|tell/told/telling|Tôi hứa sẽ không kể bí mật của bạn cho ai.|Won't là will not, theo sau là nguyên mẫu không to.
This time tomorrow, we will be ___ over the Alps.|flying/fly/flown|Giờ này ngày mai chúng tôi sẽ đang bay qua dãy Alps.|Một hoạt động đang diễn ra tại mốc tương lai cần will be + V-ing.
Will you ___ using the car at noon tomorrow?|be/have/are|Trưa mai bạn có đang dùng xe không?|Câu hỏi tương lai tiếp diễn có dạng Will + chủ ngữ + be + V-ing.
By Friday, we will have ___ all the invitations.|sent/send/sending|Đến thứ Sáu chúng tôi sẽ gửi xong toàn bộ thiệp mời.|Nhấn mạnh hoàn tất trước hạn. Sau will have dùng phân từ sent.
By the time you wake up, I ___ have left for work.|will/am/did|Đến lúc bạn thức dậy thì tôi đã đi làm rồi.|Will have left chỉ việc sẽ hoàn tất trước khi người kia thức dậy.
In June, I will have been ___ here for a decade.|teaching/teach/taught|Đến tháng Sáu tôi sẽ dạy ở đây được mười năm.|Will have been teaching nhấn mạnh thời gian giảng dạy liên tục.
By midnight, the crew will ___ been filming for sixteen hours.|have/has/had|Đến nửa đêm đoàn phim sẽ quay liên tục được mười sáu tiếng.|Sau will dùng have dù chủ ngữ là gì. Been filming thể hiện quá trình.`,
`If you heat ice, it ___.|melts/melt/melting|Nếu làm nóng nước đá, nó sẽ tan.|Quy luật chung dùng hiện tại đơn ở cả hai vế. It đi với melts.
The alarm goes off whenever someone ___ this door.|opens/open/opening|Chuông báo kêu mỗi khi có người mở cửa này.|Whenever nêu điều luôn xảy ra. Someone là số ít.
If it ___ tomorrow, we'll move the concert indoors.|rains/will rain/rained|Nếu mai trời mưa, chúng tôi sẽ chuyển buổi hòa nhạc vào trong nhà.|Vế if nói về khả năng thực trong tương lai dùng hiện tại đơn.
I'll save you a seat if you ___ early enough.|arrive/arrived/will arrive|Tôi sẽ giữ chỗ cho bạn nếu bạn đến đủ sớm.|Will nằm ở mệnh đề chính. Sau if dùng arrive với you.
If I ___ a garden, I'd grow tomatoes.|had/have/would have|Nếu có vườn, tôi sẽ trồng cà chua.|Giả định trái hiện tại dùng quá khứ đơn ở vế if.
What would you do if you ___ your passport abroad?|lost/lose/will lose|Bạn sẽ làm gì nếu bị mất hộ chiếu ở nước ngoài?|Would do đi với if + quá khứ đơn để đặt tình huống giả định.
If we had booked earlier, we ___ less.|would have paid/will pay/would have pay|Nếu đặt sớm hơn, chúng tôi đã trả ít tiền hơn.|Kết quả giả định trong quá khứ cần would have + phân từ paid.
I would have called if I ___ your number then.|had known/know/would know|Lúc đó nếu biết số của bạn thì tôi đã gọi rồi.|Điều kiện đã không xảy ra trong quá khứ dùng had known.
The bridge ___ in 1920.|was built/built/is building|Cây cầu được xây năm 1920.|Cầu là đối tượng được xây. Bị động quá khứ cần was + built.
All bags must ___ before boarding.|be checked/check/been checked|Tất cả hành lý phải được kiểm tra trước khi lên máy bay.|Bị động sau động từ khuyết thiếu dùng be + phân từ hai.
My aunt, ___ lives in Hue, grows orchids.|who/which/that|Dì tôi sống ở Huế và trồng hoa lan.|Mệnh đề bổ sung giữa hai dấu phẩy chỉ người dùng who, không dùng that.
That's the artist ___ work won first prize.|whose/who/which|Đó là nghệ sĩ có tác phẩm đoạt giải nhất.|Whose đứng trước work để chỉ tác phẩm thuộc về nghệ sĩ.
The earlier we leave, ___ traffic we'll hit.|the less/less than/the fewer|Đi càng sớm, chúng ta càng ít gặp cảnh đông xe.|So sánh kép lặp the. Traffic không đếm được nên dùng less.
The more I practise, ___ I feel.|the more confident/more confidently/the most confident|Càng luyện tập tôi càng thấy tự tin.|Vế sau cũng cần the + so sánh hơn. Feel đi với tính từ.
___ the heavy rain, the match went ahead.|Despite/Although/Even though|Dù mưa to, trận đấu vẫn diễn ra.|The heavy rain là cụm danh từ nên dùng despite.
___ she was exhausted, she stayed to help.|Although/Despite/In spite of|Dù kiệt sức, cô ấy vẫn ở lại giúp.|She was exhausted có đủ chủ ngữ và động từ nên dùng although.
I used to ___ near the harbour.|live/living/lived|Tôi từng sống gần cảng.|Used to + nguyên mẫu kể về tình trạng trong quá khứ nay đã thay đổi.
I'm used to ___ up before sunrise.|getting/get/got|Tôi quen dậy trước khi mặt trời mọc.|Trong be used to, to là giới từ nên theo sau là V-ing.
Never ___ I seen such a crowded station.|have/am/do|Tôi chưa bao giờ thấy nhà ga nào đông như vậy.|Đưa never lên đầu phải đảo have trước I trong thì hiện tại hoàn thành.
Only then ___ we realise the map was upside down.|did/were/had|Mãi lúc đó chúng tôi mới nhận ra bản đồ bị ngược.|Only then đứng đầu khiến trợ động từ did đảo lên trước we, còn realise giữ nguyên.
He asked me where I ___ the keys the night before.|had put/did I put/have put|Anh ấy hỏi tôi đã để chìa khóa ở đâu tối hôm trước.|Câu hỏi gián tiếp giữ trật tự chủ ngữ rồi động từ. Việc cất chìa khóa xảy ra trước.
The guide told us ___ touch the paintings.|not to/to not touching/don't|Hướng dẫn viên dặn chúng tôi không chạm vào tranh.|Lời dặn phủ định dùng tell someone not to do something.
Do you mind ___ the window?|closing/to close/close|Bạn đóng cửa sổ giúp tôi được không?|Mind đi với danh động từ, kể cả trong lời đề nghị.
We decided ___ the trip until May.|to postpone/postponing/postpone|Chúng tôi quyết định hoãn chuyến đi đến tháng Năm.|Decide đi với to + động từ nguyên mẫu.`,
`We need a ___ amount of money to repair the roof.|substantial/substantially/substance|Chúng ta cần một khoản tiền đáng kể để sửa mái nhà.|Substantial là tính từ nhấn mạnh quy mô đáng kể, đứng trước amount.
The concert drew a ___ crowd.|large/largely/larger than|Buổi hòa nhạc thu hút đông đảo khán giả.|Large crowd là cách nói tự nhiên về đám đông. Largely là trạng từ.
Please ___ me the truth.|tell/say/inform|Hãy nói thật với tôi.|Tell đi trực tiếp với người nghe rồi đến nội dung. Say cần to trước người nghe.
What did she ___ to you after the meeting?|say/tell/inform|Cô ấy đã nói gì với bạn sau cuộc họp?|Say something to someone. Tell và inform nhận người nghe trực tiếp.
The museum will ___ a new app next week.|launch/embark/commence on|Tuần tới bảo tàng sẽ ra mắt ứng dụng mới.|Launch a new app nghĩa là đưa ứng dụng ra thị trường. Embark cần on và thường chỉ bắt tay vào dự án.
We began ___ the boxes before lunch.|packing/pack/packed|Chúng tôi bắt đầu đóng thùng trước bữa trưa.|Begin đi với V-ing hoặc to V. Trong các lựa chọn chỉ packing phù hợp.
Could you help me ___ this shelf?|move/moved/moving|Bạn giúp tôi chuyển cái kệ này được không?|Help someone do something cho phép nguyên mẫu không to.
A volunteer assisted us ___ the paperwork.|with/to/for|Một tình nguyện viên giúp chúng tôi làm giấy tờ.|Assist someone with something thường dùng trong ngữ cảnh trang trọng.
Rent is expected to ___ again in July.|rise/raise/raised|Giá thuê dự kiến sẽ tăng tiếp vào tháng Bảy.|Rise diễn tả giá tự tăng. Raise cần tân ngữ.
The shop had to ___ its prices to cover costs.|raise/rise/rose|Cửa hàng phải tăng giá để bù chi phí.|Its prices là tân ngữ nên dùng raise sau had to.
Sales ___ by half overnight when the ban took effect.|plunged/declined up/fell down to|Doanh số giảm mạnh một nửa chỉ sau một đêm khi lệnh cấm có hiệu lực.|Plunge nhấn mạnh giảm đột ngột. By half cho biết mức giảm.
The chart shows a gradual ___ in demand.|decline/declining/declined|Biểu đồ cho thấy nhu cầu giảm dần.|Sau a gradual cần danh từ. A decline in demand là sự sụt giảm nhu cầu.
These results ___ that demand may be recovering.|indicate/indicates/indication|Các kết quả này cho thấy nhu cầu có thể đang phục hồi.|Results là số nhiều. Indicate gợi dấu hiệu, phù hợp với may.
The instructor showed us ___ to adjust the seat.|how/what/which|Giảng viên chỉ cho chúng tôi cách chỉnh ghế.|Show someone how to do something diễn tả hướng dẫn cách làm.
Clean water is ___ for survival.|essential/essentially/essence|Nước sạch rất cần thiết cho sự sống.|Essential là tính từ mang nghĩa không thể thiếu. Essentially là trạng từ.
The timing of the call was of crucial ___.|importance/important/importantly|Thời điểm gọi điện có ý nghĩa quyết định.|Sau of crucial cần danh từ importance. Cả cụm tương đương extremely important.
My sister found a part-time ___ at a bakery.|job/work/employment|Chị tôi tìm được việc bán thời gian ở một tiệm bánh.|A cần danh từ đếm được số ít. Work và employment không đếm được khi chỉ việc làm.
I've got too much ___ to do today.|work/jobs/occupations|Hôm nay tôi có quá nhiều việc phải làm.|Much dùng với danh từ không đếm được. Jobs cần many.
Children ___ language by interacting with others.|acquire/purchase/buy|Trẻ tiếp thu ngôn ngữ qua tương tác với người khác.|Acquire dùng cho kiến thức hoặc kỹ năng có được qua trải nghiệm.
Please keep your receipt as proof of ___.|purchase/buy/acquire|Vui lòng giữ biên lai làm bằng chứng mua hàng.|Proof of purchase là cụm cố định dùng khi đổi trả hàng.
Have you finished ___ the report?|writing/to write/write|Bạn viết xong báo cáo chưa?|Finish đi với V-ing, không đi với to V.
The speaker concluded her talk ___ a question.|with/at/from|Diễn giả kết thúc bài nói bằng một câu hỏi.|Conclude something with something chỉ nội dung dùng để kết thúc.
The train is likely ___ late.|to arrive/arriving/arrive|Nhiều khả năng tàu sẽ đến muộn.|Với chủ ngữ the train, dùng be likely to + động từ.
Is it ___ to change my booking online?|possible/possibly/possibility|Tôi có thể đổi thông tin đặt chỗ qua mạng không?|It is possible to + động từ diễn tả tính khả thi. Sau is cần tính từ.`
].map(chapter=>chapter.split('\n').map(line=>line.split('|')))

function practiceReference(g,index){
 const chosen=g==null?referencePractice.map((_,i)=>i):[g]
 const questions=chosen.flatMap(c=>referencePractice[c].flatMap(([p,options,translation,reason],i)=>{
  if(index!=null&&Math.floor(i/2)!==index)return []
  const o=options.split('/'),a=o[0]
  return [{p,a,o:desk.shuffle(o),course:0,skill:'Ngữ pháp',reviewed:true,
   e:p.replace('___',a)+' · '+translation+' '+reason}]
 }))
 const title=index!=null?el('ref-'+g+'-'+index).querySelector('h4').textContent:
  ['12 thì','Cấu trúc và cách dùng','Từ đồng nghĩa và sắc thái'][g]||'Ôn tổng hợp lý thuyết'
 desk.quiz(desk.shuffle(questions),0,title)
}

function meaningContrast(q,choice){
 if(!Number.isInteger(q.meaningTopic)||choice===q.a)return ''
 const word=patternTopics[q.meaningTopic]?.words.find(w=>w.example===choice)
 return word?'<p><b>Câu bạn chọn có nghĩa là</b> “'+safe(word.translation)+'”</p>':''
}
function matchPatternMeaning(i){
 const t=patternTopics[i]
 const qs=t.words.map(w=>{
  const others=desk.shuffle(t.words.filter(x=>x!==w&&x.translation!==w.translation&&x.example!==w.example))
  return {meaningTopic:i,p:w.translation,body:'Chọn câu tiếng Anh sát nghĩa nhất.',a:w.example,
   o:desk.shuffle([w.example,...others.slice(0,3).map(x=>x.example)]),
   course:t.course,skill:'Đọc hiểu',reviewed:true,e:w.example+' · '+w.translation+' · '+w.en+' — '+w.vi+'. '+t.tip}
 })
 desk.quiz(desk.shuffle(qs),0,'Chọn câu sát nghĩa · '+t.title)
}

function studyReference(){
 const chapters=[
 ['12 thì tiếng Anh',`Hiện tại đơn · Present simple|S + V(s/es) · do/does not + V · Do/Does + S + V?|Thói quen, lịch cố định và sự thật. Với be dùng am/is/are, đảo be khi hỏi.|The last train leaves at ten.|Sau does dùng leave, không thêm s.
Hiện tại tiếp diễn · Present continuous|S + am/is/are + V-ing|Việc đang diễn ra, tình huống tạm thời hoặc cuộc hẹn đã sắp xếp.|I'm staying with my aunt until Friday.|Động từ chỉ trạng thái như know thường dùng hiện tại đơn.
Hiện tại hoàn thành · Present perfect|S + have/has + V3|Kết quả còn liên quan đến hiện tại, trải nghiệm hoặc trạng thái kéo dài đến nay.|I've lost my key. Can you let me in?|Nếu nói rõ thời điểm đã kết thúc như yesterday, dùng quá khứ đơn.
Hiện tại hoàn thành tiếp diễn · Present perfect continuous|S + have/has been + V-ing|Nhấn vào quá trình kéo dài đến hiện tại hoặc vừa dừng, còn dấu vết.|We've been waiting for the bus since seven.|Since chỉ mốc bắt đầu, for chỉ khoảng thời gian.
Quá khứ đơn · Past simple|S + V2 · did not + V · Did + S + V?|Một sự việc đã khép lại trong quá khứ. Với be dùng was/were.|I met Linh at a book fair last May.|Did you meet her? Sau did dùng nguyên mẫu.
Quá khứ tiếp diễn · Past continuous|S + was/were + V-ing|Miêu tả bối cảnh hoặc việc đang diễn ra tại một thời điểm quá khứ.|I was chopping onions when the lights went out.|Phân biệt hành động nền với sự kiện ngắn xen vào.
Quá khứ hoàn thành · Past perfect|S + had + V3|Nhìn lại một việc đã xảy ra trước một mốc khác trong quá khứ.|By the time we arrived, the film had started.|Bộ phim bắt đầu trước khi chúng tôi đến.
Quá khứ hoàn thành tiếp diễn · Past perfect continuous|S + had been + V-ing|Nhấn mạnh thời lượng hoặc nguyên nhân dẫn đến trạng thái trong quá khứ.|Her hands were cold because she'd been digging in the snow.|Trong she'd been, ’d là had.
Tương lai đơn · Future simple|S + will + V|Quyết định ngay lúc nói, lời hứa hoặc dự đoán.|That bag looks heavy. I'll carry it for you.|Sau will dùng động từ nguyên mẫu không to.
Tương lai tiếp diễn · Future continuous|S + will be + V-ing|Việc dự kiến đang diễn ra tại một thời điểm tương lai.|At noon tomorrow, I'll be flying over Laos.|Đừng bỏ be trước V-ing.
Tương lai hoàn thành · Future perfect|S + will have + V3|Việc dự kiến đã hoàn tất trước một hạn trong tương lai.|By Friday, we'll have shipped every order.|By Friday là hạn chót, khác với on Friday.
Tương lai hoàn thành tiếp diễn · Future perfect continuous|S + will have been + V-ing|Tính thời lượng của một quá trình đến một mốc tương lai.|In June, I'll have been teaching here for ten years.|Nhấn thời gian giảng dạy, không đếm số lớp đã dạy.`],
 ['Cấu trúc và cách dùng',`Câu điều kiện loại 0|If + hiện tại đơn, hiện tại đơn|Quy luật hoặc kết quả thường gặp.|If water freezes, it expands.|Có thể dùng when khi kết quả luôn xảy ra.
Điều kiện loại 1|If + hiện tại đơn, will + V|Khả năng có thật trong tương lai.|If it clears up, we'll eat outside.|Không dùng will ở vế if để chỉ tương lai thông thường.
Điều kiện loại 2|If + quá khứ đơn, would + V|Giả định khó xảy ra ở hiện tại hoặc tương lai.|If I were you, I'd ask for a refund.|Dùng were trong lời khuyên trang trọng.
Điều kiện loại 3|If + had + V3, would have + V3|Giả định trái với điều đã xảy ra.|If we'd left earlier, we'd have caught the ferry.|Hai chữ ’d lần lượt là had và would.
Bị động · Passive|S + be + V3|Nhấn người hoặc vật chịu tác động.|The bridge is being repaired.|Chia be theo thì, giữ nguyên V3.
Mệnh đề quan hệ|Danh từ + who/which/that + mệnh đề|Bổ sung thông tin về người hoặc vật.|The woman who called left a message.|Không dùng that sau dấu phẩy trong mệnh đề không xác định.
So sánh kép|The + so sánh hơn, the + so sánh hơn|Hai đại lượng thay đổi cùng nhau.|The longer we wait, the more it costs.|Cả hai vế đều cần the.
Nhượng bộ|Although + mệnh đề · despite + danh từ/V-ing|Một kết quả trái với dự kiến.|Despite missing the train, we arrived on time.|Có thể thay bằng Although we missed the train.
Thói quen|used to + V · be used to + V-ing|Phân biệt từng làm và đã quen với việc gì.|I used to drive, but now I'm used to walking.|Sau be used to với nghĩa quen với, to là giới từ.
Đảo ngữ|Only after + mệnh đề + trợ động từ + S + V|Nhấn điều kiện thời gian trong văn viết.|Only after I paid did I notice the error.|Đảo ở mệnh đề chính.
Câu gián tiếp|tell + người + that + mệnh đề|Thuật lại lời nói từ một thời điểm khác.|Mia told me she was tired.|Say không nhận me trực tiếp, dùng said to me.
Danh động từ và nguyên mẫu|stop doing · stop to do|Dừng hẳn một việc hoặc tạm dừng để làm việc khác.|We stopped walking to check the map.|Stop to check diễn tả mục đích dừng lại.`],
 ['Từ đồng nghĩa và sắc thái',`big · large · substantial|lớn, đáng kể|Big thường dùng khi nói, large chỉ quy mô, substantial nhấn mức đáng kể.|The new route brought substantial savings.|Big mistake tự nhiên hơn large mistake.
say · tell · inform|nói, báo|Say nhấn nội dung, tell cần người nghe khi thuật lời, inform mang sắc thái chính thức.|Please inform guests of the delay.|Dùng tell me, không dùng say me.
start · begin · launch|bắt đầu, ra mắt|Begin trang trọng hơn start. Launch thường đi với sản phẩm hoặc chiến dịch.|They launched a campaign to save the theatre.|Khởi động xe là start the car.
help · assist · support|giúp đỡ, hỗ trợ|Assist thường dùng trong dịch vụ, support có thể kéo dài hoặc liên quan kinh phí.|A grant supported the research.|Help me do và assist me with đều dùng được.
rise · increase · raise|tăng, làm tăng|Rise không nhận tân ngữ trực tiếp, raise cần tân ngữ, increase dùng được cả hai.|Prices rose after the company raised its fees.|Quá khứ của rise là rose, của raise là raised.
fall · decline · plunge|giảm|Decline thường gặp trong báo cáo. Plunge là giảm mạnh và nhanh.|Sales plunged after the recall.|Tránh dùng plunge cho biến động nhỏ.
show · indicate · demonstrate|cho thấy|Indicate gợi dấu hiệu, demonstrate hàm ý bằng chứng rõ.|The figures indicate a shift in demand.|Một tương quan chưa chứng minh quan hệ nhân quả.
important · essential · crucial|quan trọng|Essential là không thể thiếu, crucial là có tính quyết định.|Timing was crucial to the rescue.|Không mặc định mọi chi tiết quan trọng đều bắt buộc.
job · work · occupation|việc làm, nghề nghiệp|Job là vị trí cụ thể, work thường không đếm được, occupation thường gặp trên biểu mẫu.|I found work at a local bakery.|Dùng a job hoặc some work.
buy · purchase · acquire|mua, có được|Purchase trang trọng hơn buy. Acquire còn dùng cho kỹ năng hoặc kiến thức.|Children acquire language through interaction.|Acquire không nhất thiết liên quan tiền.
end · finish · conclude|kết thúc|Finish nhấn hoàn thành, conclude thường dùng khi khép lại phát biểu hoặc báo cáo.|She concluded her talk with a question.|Dùng finish writing, không dùng finish to write.
possible · likely · probable|có thể, có khả năng cao|Possible chỉ khả năng, likely và probable thể hiện kỳ vọng cao hơn.|Delays are likely during the holiday.|Dùng It is probable that… hoặc S + be likely to + V.`]]
 const sections=chapters.map(([name,rows],g)=>{
  const entries=rows.split(/\r?\n/)
  return `<details><summary>${name} · ${entries.length}</summary>${btn('Luyện cả chương · '+referencePractice[g].length+' câu','practiceReference('+g+')')}<div class="refList">${entries.map((line,i)=>usageArticle(...line.split('|'),g+'-'+i)).join('')}</div></details>`
 })
 for(const [g,group] of usageGroups.entries()){
  sections.push(`<details id="usageGroup${g}"><summary>${group.name} · ${group.cards.length}</summary>
  <p>${safe(group.intro)}</p>${btn('Tự kiểm tra 12 câu','usageQuiz('+g+')')}
  <div class="refList">${group.cards.map(q=>usageArticle(q.title,q.form,'',q.example,q.note,'usage-'+g+'-'+q.i)).join('')}</div></details>`)
 }
 return `<section class="panel" id="reference"><h3>Tra cứu lý thuyết</h3>
 <p>Chọn một mục để luyện 2 câu có giải thích hoặc trộn cả 3 chương về thì, cấu trúc và từ gần nghĩa.</p>
 ${link('Ôn tổng hợp · 72 câu','practiceReference()')}
 <div class="filters"><button onclick="desk.wordGroups(4)">3.000 kết hợp từ</button><button onclick="desk.wordGroups(3)">1.000 thành ngữ</button></div>
 <input id="refQuery" type="search" aria-label="Tìm lý thuyết" placeholder="Tìm thì, collocation, idiom…" oninput="filterReference(this.value)">
 <small role="status" id="referenceCount"></small>
 <p id="refLegend"><small>S = chủ ngữ · V = nguyên mẫu · V2 = quá khứ · V3 = quá khứ phân từ</small></p>
 <div class="refList">${sections.join('')}</div>
 ${link(typeof patternTopics==='undefined'?'Luyện cấu trúc':'Luyện '+patternTopics.length+' cấu trúc',"lab('patterns')")}</section><h3>Nguồn tham khảo và bài tập</h3>`
}
function filterReference(value){
 const fold=x=>norm(x).replace(/[’']/g,"'").replace(/\s+/g,' ')
 const key=fold(value),terms=key.split(' ')
 const root=el('reference')
 let total=0
 const rank=(target,full)=>!key?0:target===key?0:target.startsWith(key)?1:target.includes(key)?2:terms.every(t=>target.includes(t))?3:terms.every(t=>full.includes(t))?4:5
 for(const group of root.querySelectorAll('details')){
  let best=5
  const label=fold(group.querySelector('summary').textContent)
  for(const row of group.querySelectorAll('article')){
   const title=fold(row.querySelector('h4').textContent)
   const score=Math.min(rank(title,title+' '+label),rank(title+' '+label,fold(row.textContent)+' '+label))
   row.hidden=score===5
   row.style.order=score
   best=Math.min(best,score)
   if(!row.hidden)total++
  }
  group.style.order=best
  group.hidden=best===5
  group.open=!!key&&!group.hidden
 }
 el('refLegend').hidden=!!key
 el('referenceCount').textContent=total?(total+' mục'+(key?' phù hợp':' · 252 câu tự kiểm tra')):'Không tìm thấy. Thử từ khóa ngắn hơn hoặc bỏ dấu.'
 if(online)history.replaceState({...history.state,reference:value},'')
}

function resultMarks(items,missed,offset=0){
 const errors=new Set(missed)
 return '<div class="resultMarks">'+items.map((item,i)=>{
  const wrong=errors.has(item)
  return `<span class="${wrong?'bad':'good'}" aria-label="Câu ${i+1+offset} ${wrong?'sai':'đúng'}">${i+1+offset} ${wrong?'✗':'✓'}</span>`
 }).join('')+'</div>'
}

const shortTexts=`The missing scarf|Mia, it's Dad. I checked the car for your red scarf. It wasn't there, but Grandma just called. She found it under her kitchen table. I'll pick it up after work. Wear the grey one to school today.
Who found the scarf?|Grandma/Dad/Mia|Grandma gọi báo đã tìm thấy khăn.
Where was it?|Under a table/In the car/At school|Chiếc xe chỉ là nơi bố đã tìm.
Which scarf should Mia wear today?|The grey one/The red one/Neither|Bố chỉ lấy khăn đỏ sau giờ làm.
#Lunch by the lake|I made cheese sandwiches for our picnic, but I forgot the drinks. Can you bring some water? There's a new café by the lake, but it's closed on Mondays. Let's meet at the blue gate at noon.
What is already prepared?|Sandwiches/Water/Coffee|Người nói đã làm bánh kẹp phô mai.
When is the café closed?|On Mondays/Every afternoon/On Sundays|Closed on Mondays cho biết ngày nghỉ.
Where will they meet?|At a gate/Inside the café/At a bus stop|Họ hẹn ở cổng màu xanh lúc trưa.
#A change of rooms|Hi everyone, our dance class is usually upstairs in room twelve. The floor is wet, so today we'll use the hall next to the library. Bring your trainers. You can leave your bags in the library until six.
Why is the class moving?|The floor is wet/The room is small/The library is busy|So nối nguyên nhân sàn ướt với việc đổi phòng.
Where is today's class?|In the hall/In room twelve/In the library|Room twelve là phòng thường dùng.
What can students leave in the library?|Bags/Books/Water bottles|Thông báo chỉ cho phép gửi túi đến sáu giờ.
#The last bus|The concert ends at nine fifteen. Our last bus leaves at nine twenty, and the stop is a ten-minute walk away. My sister finishes work at ten, so she can drive us home if we wait at the pizza shop.
How long is the walk to the stop?|Ten minutes/Five minutes/Fifteen minutes|Năm phút là khoảng cách giữa hai mốc giờ.
Why is the bus a problem?|There is too little time/It costs too much/It does not run tonight|Đi bộ mất mười phút nhưng chỉ còn năm phút.
Who can give them a lift?|A sister/A bus driver/A shop owner|Drive us home nghĩa là chở về nhà.
#A small favour|I'm away until Thursday evening. Please feed Pepper every morning. Her food is in the cupboard above the sink. Don't worry about the plants. I watered them yesterday. The spare key is with Mr Green downstairs.
What needs daily attention?|A pet/The plants/The sink|Feed và her food cho thấy Pepper là vật nuôi.
Where is the food?|Above the sink/Under the sink/Downstairs|Above nghĩa là phía trên.
How can the visitor get in?|Ask Mr Green/Use an open window/Wait until Thursday|Ông Green giữ chìa khóa dự phòng.
#The market stall|My aunt sells flowers at the Saturday market. I help her carry boxes before breakfast. Last week it rained, so we sold only ten bunches. Today the sun is out and we've already sold thirty. We have five left.
What does the speaker help with?|Moving boxes/Growing flowers/Cooking breakfast|Carry là mang hoặc bê đồ.
How was the weather last week?|Rainy/Sunny/Snowy|Last week it rained mô tả tuần trước.
How many bunches were available today at first?|35/30/40|Cộng 30 bó đã bán với 5 bó còn lại.
#A library card|You can borrow four books with your new card. Please return them in two weeks. Films are different. You can take one film home for three days. If we're closed, use the box beside the main door.
How many books can a member borrow?|Four/One/Three|Giới hạn một áp dụng cho phim.
When is a film due back?|In three days/In two weeks/Tomorrow|Phim có thời hạn riêng là ba ngày.
What should members do after hours?|Use the return box/Call a librarian/Keep all items|Thùng trả đồ nằm cạnh cửa chính.
#A birthday surprise|Leo thinks we're going bowling on Friday. Actually, we've booked a cooking lesson for him. He loves making soup but has never baked bread. The teacher will bring all the ingredients. We just need our aprons.
What does Leo expect to do?|Go bowling/Make bread/Buy soup|Leo thinks giới thiệu điều Leo tưởng.
What is new to Leo?|Baking bread/Making soup/Going bowling|Has never baked nghĩa là chưa từng nướng.
What should the group bring?|Aprons/Flour/Bowling shoes|Giáo viên lo nguyên liệu, người học mang tạp dề.
#Visitor access|The east entrance will be closed for repairs from Monday through Wednesday. Employees may use the loading entrance with their badges. Visitors must report to the temporary desk in the west lobby, where a host will collect them. Deliveries will continue as scheduled.
Who may use the loading entrance?|Employees with badges/All visitors/Meeting hosts only|Quyền vào cửa giao hàng gắn với thẻ nhân viên.
Where must guests check in?|West lobby/East entrance/Loading bay|Report to là đến trình diện tại bàn tiếp đón.
What is unaffected?|Delivery times/Visitor check-in/Staff access routes|As scheduled nghĩa là giữ nguyên lịch.
#A delayed shipment|We have dispatched the six desks on your order. Two matching cabinets are still at the factory because the handles failed inspection. We can send them separately on Tuesday at no extra cost, or credit your account if you prefer to cancel the cabinets.
What has already shipped?|Desks/Cabinets/Replacement handles|Dispatched nghĩa là đã gửi đi.
Why were some items held back?|A quality issue/A payment dispute/A lack of drivers|Tay nắm không đạt kiểm tra chất lượng.
What can the client avoid paying for?|Separate shipping/The six desks/An account upgrade|At no extra cost áp dụng cho chuyến gửi riêng.
#Conference catering|Our original estimate covered sixty lunches. Registration has now reached seventy-two, including eight vegetarian guests. The caterer can accommodate the increase if we confirm by noon tomorrow. Please check the dietary notes before sending the final count.
How many extra lunches are needed?|12/8/20|72 trừ 60 bằng 12, tám suất chay đã nằm trong tổng số.
What is due by noon tomorrow?|Final confirmation/Full payment/Guest registration|Confirm by noon là xác nhận chậm nhất vào buổi trưa.
What should be reviewed first?|Dietary requirements/Room capacity/Speaker biographies|Dietary notes ghi yêu cầu ăn uống.
#Shift exchange|Nora has agreed to cover my Friday evening shift so I can attend a graduation ceremony. In return, I'll work her Sunday morning shift. Could you update the roster before payroll downloads it on Thursday? Both of us have signed the exchange form.
Why does the writer need cover?|A ceremony/A payroll meeting/A training session|Attend a graduation ceremony là dự lễ tốt nghiệp.
When will the writer work instead?|Sunday morning/Friday evening/Thursday morning|In return giới thiệu ca làm đổi lại.
What must the recipient do?|Revise the schedule/Sign for Nora/Download payroll|Roster là bảng phân ca cần cập nhật.
#Software training|Attendance at the new billing workshop is mandatory for cashiers. Supervisors who completed the pilot may skip the first hour but must join the troubleshooting session. A recording will be posted for reference, although watching it does not count as attendance.
Who must attend the full workshop?|Cashiers/Pilot supervisors/Customers|Mandatory nghĩa là bắt buộc, ngoại lệ chỉ dành cho giám sát viên.
Which session is required even after the pilot?|Troubleshooting/Introductions/Registration|Must join cho biết phần xử lý sự cố bắt buộc.
Why is the recording provided?|For review/To replace attendance/For advertising|For reference là để tham khảo lại.
#Hotel renovation|During the renovation, breakfast will be served on the terrace rather than in the dining room. Guests leaving before seven can request a packed breakfast at reception the night before. The fitness centre remains open, but access is via the garden stairs.
Where is regular breakfast served?|On the terrace/In the garden/In the dining room|Rather than loại trừ phòng ăn cũ.
When should early travellers place their requests?|The previous evening/At seven/After checkout|The night before là tối hôm trước.
What has changed at the fitness centre?|The access route/The opening hours/The equipment|Via the garden stairs chỉ lối đi mới.
#A revised quotation|Your quotation includes installation, but our facilities team can handle that internally. Please remove this line and add an optional maintenance plan priced separately. We need the revised figures by Friday to prepare for Monday's budget meeting.
Which service is unnecessary?|Installation/Maintenance advice/Equipment supply|Handle internally nghĩa là đội nội bộ tự làm.
How should maintenance appear?|As a separate option/Included for free/As a compulsory fee|Optional và priced separately chỉ phương án tách giá.
When is the revised quote due?|Friday/Monday/After the meeting|Friday là hạn báo giá, Monday là ngày họp.
#Returns counter|For a full refund, bring the original receipt within thirty days. Without a receipt, we can offer store credit at the current selling price. This policy excludes personalised items unless they are faulty. Online purchases can also be returned at this counter.
What is needed for a full refund?|An original receipt/A membership card/Store credit|Hóa đơn gốc là điều kiện kèm thời hạn 30 ngày.
What determines the credit without proof of purchase?|Today's selling price/The original price/The delivery fee|Current chỉ mức giá đang áp dụng.
When can a personalised item be returned?|When defective/Whenever unused/Only if ordered online|Unless faulty tạo ngoại lệ khi hàng bị lỗi.
#The cooling effect of trees|Researchers compared two streets with similar traffic levels. At noon the tree-lined street had cooler pavements, but the difference in air temperature was modest. Residents still reported greater comfort there. The team suspects that reduced exposure to direct sunlight mattered more to pedestrians than the small change in air temperature.
What was similar across the sites?|Traffic volume/Tree cover/Pavement temperature|Similar traffic levels là yếu tố hai nơi có chung.
Which difference was described as modest?|Air temperature/Street length/Traffic noise|Modest ở đây nghĩa là nhỏ.
What might explain greater comfort?|Shade from trees/Less traffic/Wider pavements|Reduced exposure to direct sunlight tương ứng với bóng râm.
#Recording birdsong|An automated recorder detects more bird calls than a human observer can note in a short visit. Yet a single bird may call hundreds of times. To avoid confusing activity with population size, ecologists now compare recordings with visual counts made at the same sites.
What is the recorder good at?|Detecting calls/Identifying every individual/Measuring body size|Thiết bị thu nhiều tiếng kêu hơn trong cùng khoảng thời gian.
Why can recordings mislead?|One bird may call repeatedly/Birds always avoid people/The sites are too distant|Nhiều tiếng kêu chưa chắc có nhiều cá thể.
How do researchers check their interpretation?|By counting visible birds/By shortening every visit/By moving the microphones|Visual counts là phép kiểm chứng độc lập.
#A museum experiment|For a month, a museum removed dates from the labels in one gallery. Visitors spent longer discussing the paintings, yet several said they missed the historical context. The curator plans to put dates behind small sliding panels, allowing viewers to look first and check the chronology later.
What changed initially?|Information on labels/The paintings on display/The admission charge|Chỉ thông tin năm tháng bị bỏ.
Which result suggests more engagement?|Longer discussions/More ticket sales/Shorter queues|Thảo luận lâu hơn cho thấy sự tham gia tích cực.
What is the purpose of sliding panels?|To offer a choice/To hide damaged paintings/To reduce staffing|Khách tự chọn thời điểm xem thông tin lịch sử.
#Repair versus replacement|A survey found that many households replaced kettles even when spare parts were inexpensive. Interviews revealed that locating a compatible part often took longer than buying a new appliance. A proposed labelling system would print a standard part code beside the serial number.
Why was the survey result surprising?|Parts were affordable/Kettles were rare/Repairs were compulsory|Giá phụ tùng thấp nhưng nhiều người vẫn mua mới.
What barrier did interviews identify?|Time spent finding a match/Lack of electricity/High delivery charges|Compatible là tương thích với thiết bị.
What would the proposed code simplify?|Identifying parts/Comparing energy use/Booking interviews|Mã chuẩn giúp tìm đúng phụ tùng.
#Night buses|When the city introduced a night bus, officials expected most passengers to be tourists. In fact, hospital and warehouse staff accounted for the majority. Passenger numbers rose again after the timetable was adjusted to match shift changes, even though fares remained unchanged.
Who dominated actual use?|Shift workers/Tourists/Transport officials|Nhân viên bệnh viện và kho hàng là nhóm chính.
What was adjusted?|Departure times/Ticket prices/Vehicle capacity|Timetable là lịch chạy xe.
Which explanation lacks support?|Cheaper tickets attracted riders/Workers used the route/Demand rose after rescheduling|Fares remained unchanged loại trừ giả thuyết giảm giá.
#A seed archive|Seeds in a regional archive are periodically tested for germination. A low rate triggers a new growing cycle, during which plants produce fresh seeds for storage. This is especially important for varieties no longer grown commercially, since farmers may have no alternative source.
What is measured?|The ability to sprout/Market prices/Seed colour|Germination là sự nảy mầm.
What follows a poor result?|Growing new plants/Discarding the variety/Selling the seeds|A low rate triggers a new growing cycle cho biết biện pháp xử lý.
Why are old varieties vulnerable?|Other supplies may be unavailable/They grow too quickly/They are always expensive|Không còn canh tác thương mại nên có thể thiếu nguồn thay thế.
#Digital note-taking|Students who typed lecture notes captured more words than those writing by hand. On questions requiring explanation, however, the advantage disappeared. When both groups were asked to summarise each section in their own words, their scores improved by a similar amount.
Which advantage did typing provide?|More words recorded/Better explanations/Fewer interruptions|Captured more words chỉ số lượng ghi lại.
What did the second task demand?|Paraphrasing/Exact copying/Faster typing|In their own words nghĩa là diễn đạt lại.
Which conclusion is best supported?|Summarising helped both groups/Handwriting always wins/Typing prevents learning|Cả hai nhóm cải thiện tương tự, không thể khẳng định một cách luôn tốt hơn.
#A coastal footpath|A council moved a popular footpath inland to protect nesting birds. Although the new route added eight minutes to the walk, most visitors accepted it once signs explained the reason. A few still used the old path, prompting volunteers to guide walkers during the breeding season.
Why was the path moved?|To protect nests/To shorten the walk/To create parking|Mục tiêu là bảo vệ chim làm tổ.
What encouraged visitors to accept the change?|Explanatory signs/Free transport/Shorter distances|Biển báo giải thích lý do thay đổi.
Why were volunteers needed?|Some people ignored the diversion/All signs were removed/Birds moved inland|Một số người vẫn theo lối cũ nên cần hướng dẫn.`.split(/\r?\n#/).map((block,n)=>{
 const [header,...lines]=block.split(/\r?\n/)
 const [name,text]=header.split('|')
 const cards=lines.map((line,i)=>{
  const [p,choices,note]=line.split('|'),o=choices.split('/')
  return {p,o,a:o[0],i,note,example:o[0]}
 })
 return {name,text,cards,course:Math.floor(n/8)}
})
const writingPrompts=`My morning|Describe a normal school or work morning. What changes at weekends?|Dùng hiện tại đơn, thêm first, then và một câu so sánh.
A favourite meal|Describe a meal you love. Who makes it and when do you eat it?|Nêu món, hương vị và một kỷ niệm cụ thể.
My neighbourhood|Tell a new neighbour about two useful places and how to get there.|Dùng next to, opposite và câu chỉ đường.
An invitation|Invite a friend to a picnic. Give the date, meeting point and one thing to bring.|Mở bằng Would you like to, kết bằng lời nhờ phản hồi.
A lost item|Write a notice about something you lost yesterday and how to contact you.|Tả màu, nơi thấy lần cuối và cách liên hệ giả định.
An apology|You missed a friend's birthday. Explain why and suggest another time to meet.|Xin lỗi, kể lý do ở quá khứ và hẹn lại.
A person I admire|Describe someone who helped you learn a skill. Give one example.|Giới thiệu người đó, kể hành động cụ thể và kết quả.
A day without a phone|Imagine spending a day without a phone. What would you do instead?|Chia theo buổi, thử dùng I would để nói dự định giả định.
A weekend story|Write about a weekend that did not go as planned. How did it end?|Kể kế hoạch, biến cố và kết thúc bằng quá khứ đơn.
A better classroom|Suggest two changes to your classroom and explain who would benefit.|Mỗi ý có một lý do với because.
A new hobby|Recommend a hobby to a friend who has little free time.|Nêu dụng cụ, thời lượng và cách bắt đầu.
My goal|Write about a goal for the next month and how you will measure progress.|Nêu mục tiêu có con số và lịch kiểm tra.
#Delivery complaint|A buyer received a cracked lamp. Reply with two remedies and ask for one detail.|Xin lỗi, đề xuất hoàn tiền hoặc thay hàng, xin mã đơn.
Meeting conflict|A client wants a Tuesday call. Decline politely, suggest two times and ask about their time zone.|Nêu lý do ngắn, ghi rõ múi giờ của bạn.
Supplier enquiry|Ask a printer about prices for 200 brochures, paper choices and delivery dates.|Tách yêu cầu báo giá, mẫu giấy và hạn giao.
Training request|Ask your manager to fund a course. Explain two benefits and how you will cover your shift.|Gắn lợi ích với công việc và nêu phương án bàn giao.
Office move|Tell colleagues about a change of office. Include the move date, packing instructions and a contact.|Dùng tiêu đề rõ, sắp việc theo hạn.
Hotel reply|A guest requests early check-in. Explain availability and offer two alternatives if the room is not ready.|Phân biệt điều có thể đảm bảo và điều phụ thuộc phòng trống.
Interview follow-up|Thank the interviewer, mention a topic you discussed and ask about the next step.|Nhắc một chi tiết cho thấy bạn đã lắng nghe.
Invoice correction|Explain a duplicate charge, specify the correct amount and request a revised invoice.|Đưa số liệu nhất quán và hạn cần hóa đơn mới.
Remote work|Should companies let employees decide where to work? Support your opinion with reasons and examples.|Cân nhắc năng suất cá nhân và phối hợp nhóm.
Recruitment|Is experience more valuable than formal qualifications when hiring a manager?|So sánh hai ứng viên giả định và bảo vệ tiêu chí lựa chọn.
Staff rewards|Which motivates employees more, extra pay or additional time off? Give reasons and examples.|Đặt hai chính sách trong cùng một môi trường làm việc.
Customer loyalty|Should shops invest more in customer service than in advertising? Give reasons and examples.|Đối chiếu giữ khách cũ với thu hút khách mới.
#Public transport|Some cities want to make public transport free. To what extent do you agree or disagree?|Phân biệt chi phí vé và chất lượng dịch vụ, nêu cách tài trợ.
Homework|Some people support daily homework while others prefer longer school days with no homework. Discuss both views and give your opinion.|Dành chỗ cho cả hai quan điểm và nêu lập trường nhất quán.
Food waste|Households throw away large quantities of food. What causes this and what measures could reduce it?|Ghép từng nguyên nhân với giải pháp đúng đối tượng.
Digital museums|Many museums now offer virtual visits. Do the advantages outweigh the disadvantages?|So sánh khả năng tiếp cận và trải nghiệm hiện vật thật.
Rural migration|Why do young adults move to large cities? How does this affect the communities they leave behind?|Câu thứ hai tập trung vào nơi đi, không phải nơi đến.
Animal habitats|Some argue that protecting habitats deserves more funding than breeding endangered animals in captivity. To what extent do you agree?|Xác định tiêu chí phân bổ và xét ngoại lệ loài nguy cấp.
News habits|More people get news from short videos. Is this a positive or negative development?|Cân nhắc tốc độ tiếp cận và nguy cơ mất ngữ cảnh.
Lifelong learning|Should employers or individuals pay for retraining when technology changes jobs? Discuss both views and give your opinion.|Phân tích lợi ích cho doanh nghiệp và khả năng chuyển việc.
Tourism|Popular destinations are becoming overcrowded. What problems arise and how can local authorities respond?|Nêu vấn đề cụ thể và đánh giá tính khả thi của từng biện pháp.
Housing|Some people prefer high-rise housing while others favour low-rise neighbourhoods. Discuss both views and give your opinion.|So sánh nhu cầu đất và chất lượng sống trên cùng tiêu chí.
Language learning|Why are some minority languages disappearing? Should governments intervene?|Tách nguyên nhân khỏi lập luận về vai trò của nhà nước.
Science funding|Public research money should be spent only on projects with immediate practical benefits. To what extent do you agree?|Chú ý từ only và đưa ví dụ về lợi ích dài hạn của nghiên cứu cơ bản.`.split(/\r?\n#/).flatMap((block,course)=>block.split(/\r?\n/).map((line,n)=>{
 const [name,task,hint]=line.split('|')
 const goal=course===2?250:course===1?n>=8?300:80:n<6?50:100
 return {name,task,hint,course,goal}
}))
const chartLanguage=[["Cycling accounted for very different shares of the journey to work","commuters cycled to work"],["The survey tracked how widely local buses and trains were used","residents used public transport"],["Train punctuality varied considerably over the period covered","trains ran on time"],["The figures document changes in the prevalence of remote working","employees worked remotely"],["Access to paid training differed markedly among employees","workers received paid training"],["The survey followed graduates into their first six months after university","graduates found employment within six months"],["Rental housing occupied a different share of the housing market in each area","households rented their homes"],["The installation of domestic solar panels followed several regional patterns","homes had solar panels"],["Wind supplied very different proportions of the electricity generated locally","electricity came from wind"],["Glass recycling was measured at household level","households recycled glass"],["The survey recorded the reach of local library services","residents visited a public library"],["The popularity of studying abroad varied both geographically and over time","students studied abroad"],["Participation in evening education among adults changed substantially","adults took evening classes"],["The provision of free school meals was far from uniform","schools provided meals free of charge"],["The journey to school was made on foot by varying proportions of pupils","pupils walked to school"],["The figures illustrate regional differences in children's participation in music","children played an instrument"],["Rates of car ownership among families changed across the survey period","families owned a car"],["Walking made up a changing share of all journeys","journeys were made on foot"],["The use of online ticketing differed among passengers","passengers bought tickets online"],["The commuting figures distinguish people living beyond city limits","commuters lived outside the city"],["The figures measure the extent of dedicated cycling infrastructure","roads had dedicated cycle lanes"],["Residents expressed different levels of satisfaction with local parks","residents were satisfied with their parks"],["Overnight stays accounted for varying proportions of visits","visitors stayed overnight"],["Rail travel attracted different shares of the tourist market","tourists travelled by train"],["The availability of breakfast varied among hotels","hotels offered breakfast"],["The figures give a snapshot of room occupancy each July","rooms were occupied in July"],["Travel agents handled a changing proportion of all reservations","bookings went through travel agents"],["Free admission was available at varying shares of museums","museums admitted visitors free of charge"],["The survey measured how frequently visitors returned within twelve months","visitors returned within a year"],["Attendance at live performances was recorded among adults","adults attended live performances"],["Cinemas sold varying proportions of their tickets online","cinema tickets were sold online"],["Electronic books accounted for different shares of library loans","books were borrowed in digital form"],["The figures compare the reach of daily newspapers","people read daily newspapers"],["Household subscriptions to streaming services changed over the survey period","households subscribed to a streaming service"],["The survey tracked podcast listening as a share of the total audience","listeners chose podcasts"],["Live news attracted varying proportions of television viewers","viewers watched live news"],["Mobile banking reached different proportions of the adult population","adults used mobile banking"],["The use of cash at the checkout varied among shoppers","shoppers paid in cash"],["Retailers differed in their willingness to accept contactless payments","retailers accepted contactless payments"],["The figures track the take-up of online grocery shopping","customers ordered groceries online"],["The proportion of firms selling goods abroad varied considerably","companies exported goods"],["Research investment was measured by the share of firms participating","businesses invested in research"],["The survey examined recruitment through apprenticeship schemes","firms recruited apprentices"],["Part-time work accounted for varying shares of employment","staff worked part time"],["The data show how often managerial posts were filled from within","managers were promoted internally"],["Bus travel formed a changing component of the journey to work","employees went to work by bus"],["The figures provide a measure of recruitment speed","vacancies were filled within a month"],["Trade union membership varied as a proportion of the workforce","workers belonged to a union"],["The survey examined regular exercise among adults","adults exercised weekly"],["The data compare the proportions of people meeting a seven-hour sleep threshold","people slept for at least seven hours"],["Home vegetable growing was recorded as a household activity","households grew vegetables"],["The figures indicate how common shared evening meals were among families","families ate dinner together"],["Bringing a packed lunch to school varied in popularity","students brought packed lunches"],["Use of public swimming pools differed among local populations","residents used public pools"],["The survey tracked regular participation in voluntary work","adults volunteered regularly"],["The figures concern public involvement in neighbourhood meetings","residents attended community meetings"],["Patients used online appointment systems to varying degrees","patients booked appointments online"],["Weekend medical services were offered by different proportions of clinics","clinics offered weekend appointments"],["The figures compare the distribution of doctors between rural and other areas","doctors worked in rural areas"],["Access to same-day care varied among patients","patients received care on the same day"],["The data record household access to broadband","households had broadband access"],["The survey measured smartphone ownership among adults","adults owned a smartphone"],["Digital textbooks were used in varying proportions of schools","schools used digital textbooks"],["Completion rates for online courses varied among students","students completed their online courses"],["The figures measure teachers' access to technical assistance","teachers received technical support"],["The survey tracked the availability of electronic devices for loan","libraries lent electronic devices"],["The data show the prevalence of double glazing in homes","homes had double glazing"],["Compliance with building energy standards varied over time","buildings met the energy standards"],["Landfill accounted for different shares of waste disposal","waste went to landfill"],["The figures measure the use of recycled materials in packaging","packaging was made from recycled materials"],["The application of drip irrigation varied among farms","farms used drip irrigation"],["Fruit cultivation occupied varying shares of agricultural land","farmland was devoted to fruit production"],["Local markets handled different proportions of food sales","food was sold through local markets"],["Industrial consumption represented a changing share of water use","water was used by industry"],["Forest cover varied as a share of total land area","land was covered by forest"],["The figures compare the allocation of urban land to parks","urban space was reserved for parks"],["The survey measured proximity to bus services among residents","residents lived near a bus stop"],["Ownership of two bicycles was recorded at household level","households owned two bicycles"],["Engineering attracted different proportions of students","students chose engineering"],["The share of university places going to women varied over time","university places were awarded to women"],["The data describe the international reach of academic publishing","research papers were published internationally"],["The figures track participation in education after graduation","graduates continued their studies"],["Second-language study varied in popularity among students","students learned a second language"],["Overseas holidays attracted varying shares of families","families took holidays abroad"],["The survey recorded attendance at art galleries among adults","adults visited art galleries"],["Delivery punctuality varied over the four observations","deliveries arrived on time"],["Sunday opening was measured as a share of all shops","shops opened on Sundays"],["The availability of vegetarian meals varied across the restaurant sector","restaurants offered vegetarian meals"]]
function chartTask(subject,i){
 const places=['Branton','Easthill','Millford','Torrance','Westford','Linton','Riverton','Clayton','Deansby','Oakfield','Newton','Greendale']
 const city=[0,1,2,3].map((_,j)=>places[(i*5+j*7+Math.floor(i/12))%12])
 const year=1998+i%13,years=[year,year+5,year+10,year+15]
 const y=years.at(-1)
 const rows=city.map((name,k)=>{
  const v=years.map((_,j)=>12+((i+7)*(k+5)*17+j*13+(i+1)*j*(k+1)*7+j*j*3+k*11+Math.floor(i/75)*(k+2)*(j+1)*13)%75)
  return {name,v}
 })
 // Unique figures within a year keep comparisons unambiguous.
 for(let j=0;j<4;j++){
  const taken=new Set()
  for(const {v} of rows){
   while(taken.has(v[j]))v[j]++
   taken.add(v[j])
  }
 }
 // Keep adjacent points and endpoints distinct for directional comparisons.
 for(const row of rows)for(let j=1;j<4;j++){
  let v=row.v[j]
  while(row.v.slice(0,j).includes(v)||rows.some(other=>other!==row&&other.v[j]===v))v=(v+1)%90+1
  row.v[j]=v
 }
 const ranked=j=>[...rows].sort((a,b)=>b.v[j]-a.v[j])
 const [a,b,c,d]=ranked(0),[x,z,w,f]=ranked(3)
 const gap=a.v[0]-d.v[0],end=x.v[3]-f.v[3]
 const title=subject.charAt(0).toUpperCase()+subject.slice(1)
 const task='The table shows the percentage of '+subject+' in four regions between '+year+' and '+y+'. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.'
 const mode=i%3,kind=['Table','Line graph','Bar chart'][mode],desc=kind.toLowerCase()
 const [opening,metric]=chartLanguage[i]
 const point=n=>Math.abs(n)+' percentage point'+(Math.abs(n)===1?'':'s')
 const rank=(r,j)=>['first','second','third','fourth'][ranked(j).indexOf(r)]
 const direction=(p,q)=>q>p?'rose':'fell'
 const difference=(p,q)=>point(p-q)+(p>q?' above ':' below ')
 const delta=r=>r.v[3]-r.v[0]
 const high=rows.map(r=>Math.max(...r.v)),low=rows.map(r=>Math.min(...r.v))
 const top=rows[high.indexOf(Math.max(...high))],bottom=rows[low.indexOf(Math.min(...low))]
 const share=(r,j)=>r.v[j]+'% in '+r.name
 const first=ranked(0),last=ranked(3)
 const rising=rows.filter(r=>delta(r)>0).length
 const spread=years.map((_,j)=>ranked(j)[0].v[j]-ranked(j)[3].v[j])
 const net=[...rows].sort((p,q)=>Math.abs(delta(q))-Math.abs(delta(p)))[0]
 const peak=Math.max(...top.v),floor=Math.min(...bottom.v)
 const peakYear=years[top.v.indexOf(peak)],floorYear=years[bottom.v.indexOf(floor)]
 const intro=[
  opening+'. The '+desc+' compares four regions at five-year intervals between '+year+' and '+y+'.',
  'The '+desc+' presents four regional surveys conducted from '+year+' to '+y+'. '+opening+'.',
  'Between '+year+' and '+y+', the percentage of '+subject+' was recorded every five years in '+city.slice(0,3).join(', ')+' and '+city[3]+'.',
  opening+'. Each figure in the '+desc+' is a percentage, with observations for '+years.slice(0,3).join(', ')+' and '+y+'.'
 ][i%4]
 const lead=x===a?a.name+' held the highest share at both the start and the end':x.name+' moved from '+rank(x,0)+' place to lead the four regions'
 const tail=d===f?d.name+' was last in both years':f.name+' ended the period at the bottom of the ranking'
 const range=end===gap?'was identical in the first and final years':end>gap?'was greater at the end than at the outset':'was smaller in the last year than in the first'
 const risingNames=rows.filter(r=>delta(r)>0).map(r=>r.name)
 const general=[
  'the proportion of '+subject+' fell overall in each region',
  risingNames[0]+' was the only region where the proportion of '+subject+' increased overall',
  'the share of '+subject+' rose overall in '+risingNames.join(' and ')+' but declined elsewhere',
  'the percentage of '+subject+' rose in all regions except '+rows.find(r=>delta(r)<0)?.name,
  'all four regions saw an overall increase in the proportion of '+subject
 ][rising]
 const netChange='the largest net '+(delta(net)>0?'gain':'fall')+' was in '+net.name+' ('+point(delta(net))+')'
 const limits=top===bottom?top.name+' recorded both the highest and the lowest percentages in the series':top.name+' registered the highest single reading and '+bottom.name+' the lowest'
 const overview=[
  'Overall, '+lead+', while '+tail+' at '+f.v[3]+'%. Over the fifteen years, '+general+'.',
  'On balance, '+general+'. In absolute terms, '+netChange+', from '+net.v[0]+'% to '+net.v[3]+'%.',
  'The regional gap in the share of '+subject+' '+range+'. By '+y+', '+lead+' with '+x.v[3]+'%.',
  'Across the four surveys, '+limits+' (a range of '+point(peak-floor)+'). Comparing '+year+' with '+y+', '+general+'.',
  'Overall, '+general+'. By the final survey in '+y+', '+lead+' at '+x.v[3]+'%, while the gap between the two extremes '+range+'.'
 ][i%5]
 function trend(r,form){
  const [p,q,u,v]=r.v
  const mid=q>u?'declined':'climbed'
  const trajectory=p<q&&q<u&&u<v?'rose at every observation':p>q&&q>u&&u>v?'fell at every observation':q>p&&q>u?'reached a local peak in '+years[1]:q<p&&q<u?'reached a local low in '+years[1]:'changed direction after '+years[2]
  return [
   'In '+r.name+', '+p+'% of '+metric+' in '+year+'. The figure '+direction(p,q)+' to '+q+'% five years later and '+mid+' to '+u+'% in '+years[2]+', before ending at '+v+'%.',
   r.name+' went from '+p+'% to '+v+'%, a net '+(v>p?'gain':'loss')+' of '+point(v-p)+'. The intervening figures, '+q+'% and '+u+'% respectively, show how the position changed during those fifteen years.',
   'For '+r.name+', the highest of the four figures was '+Math.max(...r.v)+'% in '+years[r.v.indexOf(Math.max(...r.v))]+'. Its lowest share was '+Math.min(...r.v)+'%, recorded in '+years[r.v.indexOf(Math.min(...r.v))]+', giving a range of '+point(Math.max(...r.v)-Math.min(...r.v))+'.',
   r.name+' ranked '+rank(r,0)+' in '+year+' at '+p+'%. By '+years[2]+', its figure stood at '+u+'%, '+difference(u,q)+'the level recorded five years earlier, and the region finished in '+rank(r,3)+' place at '+v+'% in '+y+'.',
   'The percentage in '+r.name+' '+trajectory+'. From a starting point of '+p+'%, the figure moved to '+q+'% and then '+u+'% in successive surveys. By '+y+' it stood at '+v+'%.',
   'In the first half of the series, '+r.name+' recorded values of '+p+'% and '+q+'%. Over the final five years its share '+direction(u,v)+' by '+point(u-v)+', from '+u+'% to '+v+'%.',
   'By '+y+', '+v+'% of '+metric+' in '+r.name+'. This put the region '+rank(r,3)+' overall, compared with '+rank(r,0)+' place in '+year+', when the equivalent proportion was '+p+'%.'
  ][form%7]
 }
 function snapshot(j,form){
  const [h,m,n,l]=ranked(j),yr=years[j]
  return [
   'In '+yr+', '+h.v[j]+'% of '+metric+' in '+h.name+', compared with just '+share(l,j)+'. The corresponding figures for '+m.name+' and '+n.name+' were '+m.v[j]+'% and '+n.v[j]+'%, respectively.',
   'The '+yr+' results ranged from '+share(l,j)+' to '+share(h,j)+'. Between these two extremes, '+m.name+' led '+n.name+' by '+point(m.v[j]-n.v[j])+', with shares of '+m.v[j]+'% and '+n.v[j]+'%.',
   'Taking '+yr+' as a reference point, the closest rival to '+h.name+' ('+h.v[j]+'%) was '+m.name+' ('+m.v[j]+'%). Both were ahead of '+n.name+' and '+l.name+', where the shares were '+n.v[j]+'% and '+l.v[j]+'%.',
   'The gap between '+h.name+' and '+l.name+' in '+yr+' amounted to '+point(spread[j])+'. In that year the figure for '+h.name+' was '+h.v[j]+'%, placing it '+point(h.v[j]-m.v[j])+' ahead of second-placed '+m.name+'.',
   'Of the four regions surveyed in '+yr+', '+l.name+' had the smallest proportion, at '+l.v[j]+'%. This was '+point(n.v[j]-l.v[j])+' below the next lowest figure, recorded in '+n.name+', and '+point(spread[j])+' below that of '+h.name+'.'
  ][form%5]
 }
 const detail='The difference between the largest and smallest shares was '+point(gap)+' in '+year+' and '+point(end)+' in '+y+'.'
 const extremes='Across all sixteen observations, values ranged from '+share(bottom,bottom.v.indexOf(floor))+' in '+floorYear+' to '+share(top,top.v.indexOf(peak))+' in '+peakYear+'.'
 const order=i%2?first:last
 let body
 if(mode===1)body=[trend(order[0],i)+' '+trend(order[1],i+2),trend(order[2],i+4)+' '+trend(order[3],i+6)]
 else if(mode===2)body=[snapshot(0,i)+' '+snapshot(1,i+2),snapshot(2,i+1)+' '+snapshot(3,i+3)]
 else body=[snapshot(0,i)+' '+trend(net,i+2),snapshot(3,i+1)+' '+(i%2?extremes:detail)]
 const text=[intro,overview,...body]
 if(text.join(' ').split(/\s+/).length<150)text[3]+=' '+(mode===1?detail:mode===2?extremes:snapshot(1,i+4))
 if(text.join(' ').split(/\s+/).length<150)text[2]+=' '+snapshot(2,i+2)
 const model=(typeof revisedReports!=='undefined'&&revisedReports[i])||text.join('\n\n')
 return {course:2,name:title,goal:150,mode,kind:'Academic Task 1 · '+kind,task:task.replace('table',desc),table:[['Region',...years],...city.map(name=>[name,...rows.find(r=>r.name===name).v.map(v=>v+'%')])],hint:'Tổng quan so sánh '+a.name+' đầu kỳ với '+x.name+' cuối kỳ. Khoảng cách cao nhất và thấp nhất chuyển từ '+gap+' sang '+end+' điểm phần trăm. Không suy đoán nguyên nhân.',sample:model}
}
// IDs 0–35 and 100–147 are permanent: drafts and the mistake book depend on them.
const listeningSet=[],readingSet=[]
function hasSkillFiles(){
 return typeof writingModels!=='undefined'&&typeof academicBank!=='undefined'
}
function initSkillFiles(){
 if(listeningSet.length)return
writingPrompts.forEach((t,i)=>{t.sample=writingModels[i]})
function miniHint(sample){
 const cues=[['Could','Dùng Could để nhờ giúp đỡ một cách lịch sự.'],['Would you','Would you mở đầu lời mời hoặc câu hỏi về lựa chọn.'],['because','Because nối ý chính với lý do.'],['Please','Please làm lời yêu cầu nhẹ nhàng hơn.'],['Let’s','Let’s dùng để đề nghị cùng làm một việc.'],['I’ll','I’ll diễn tả ý định hoặc lời hứa.'],['How','How mở đầu câu hỏi về cách thức, giá hoặc trải nghiệm.'],['but','But nối hai ý tương phản.'],['before','Before giúp sắp xếp hai hành động theo thời gian.'],['after','After chỉ một mốc thời gian hoặc hành động xảy ra trước.']]
 return cues.find(([key])=>sample.replaceAll("'",'’').includes(key))?.[1]||'Viết rõ tình huống ở câu đầu. Dùng câu sau để thêm một chi tiết giúp người đọc hiểu rõ hơn.'
}
for(const [name,sample] of miniWriting){
 writingPrompts.push({name,course:0,task:name+'. Viết hai câu tiếng Anh, thêm một chi tiết phù hợp.',sample,goal:6,kind:'Viết theo tình huống',hint:miniHint(sample)})
}
for(const [photo,words,sample] of photoWriting){
 writingPrompts.push({course:1,photo:1000+Number(photo),name:words.split(', ').join(' + '),goal:1,kind:'Write a sentence based on a picture',task:'Write ONE sentence describing the picture. Use both words. You may change their forms or order. Words: '+words+'.',hint:'Chỉ mô tả điều nhìn thấy. Kiểm tra hai từ khóa “'+words+'”, chủ ngữ và động từ đã chia.',sample})
}
for(const [name,request,reply,who,role,directions] of businessMail){
 const first=who.split(' ')[0]
 const task=`From: ${who}\nTo: ${role}\nSubject: ${name}\n\n${request}\n\nWrite a reply on behalf of the ${role.toLowerCase()} team. ${directions}`
 const sample=`Dear ${first},\n\n${reply}\n\nBest regards,\n${role}`
 writingPrompts.push({name,course:1,kind:'Respond to a written request · 10 phút',task,goal:25,hint:'Bạn đại diện cho bộ phận '+role+'. Kiểm tra đủ hai yêu cầu trong thư, rồi nêu rõ bước tiếp theo cho '+first+'.',sample})
}
writingPrompts.push(...chartSubjects.map(chartTask))
listeningSet.push(...extraListening,...academicBank[0])
readingSet.push(...extraReading,...academicBank[1])
}
if(hasSkillFiles())initSkillFiles()
let skillRequest
function recoverSkills(action){
 const placeholder='<section id="recoverSkills" class="panel" role="status">Đang tải kho bài tập…</section>'
 render(placeholder)
 const node=el('recoverSkills')
 if(!skillRequest){
  const files=[]
  if(typeof writingModels==='undefined')files.push('skills-bank.js')
  if(typeof academicBank==='undefined')files.push('academic.js')
  skillRequest=Promise.allSettled(files.map(src=>new Promise((ok,fail)=>{
   const script=document.createElement('script')
   script.onload=ok
   script.onerror=fail
   script.src=new URL(src,document.baseURI)
   document.head.append(script)
  }))).then(()=>{
   if(!hasSkillFiles())throw Error('Missing skill data')
   initSkillFiles()
  }).finally(()=>{skillRequest=null})
 }
 skillRequest.then(()=>{if(node.isConnected)action()},()=>{
  if(!node.isConnected)return
  node.textContent='Chưa tải được kho bài. Kiểm tra kết nối rồi thử lại. '
  const retry=document.createElement('button')
  retry.className='primary'
  retry.textContent='Thử lại'
  retry.onclick=action
  node.append(retry)
 })
}
function quizGroup(g){
 if(g>=3000)return fieldQuizzes.get(g)
 if(g<100)return usageGroups[g]
 const listen=g>=1000?g<2000:g%2===0
 const t=g>=2000?readingSet[g-2000]:g>=1000?listeningSet[g-1000]:shortTexts[Math.floor((g-100)/2)]
 if(t)return {...t,skill:listen?'Nghe':'Đọc hiểu',listen}
}
function skillLibraryRows(c,k){
 if(k===2)return writingPrompts.flatMap((t,id)=>t.course===c?[{...t,id}]:[])
 const legacy=k?[]:shortTexts.flatMap((t,i)=>t.course===c?[{...t,id:100+i*2}]:[])
 return legacy.concat((k?readingSet:listeningSet).flatMap((t,i)=>t.course===c?[{...t,id:(k?2000:1000)+i}]:[]))
}
function skillSteps(c,k,id){
 const list=skillLibraryRows(c,k),i=list.findIndex(t=>t.id===id)
 if(i<0)return ''
 const label=k===2?'Đề':'Bài',open=k===2?'writeTask':'usageQuiz'
 const step=(t,text)=>t?'<button onclick="'+open+'('+t.id+')" title="'+safe(t.name)+'">'+text+'</button>':''
 return '<div class="stepLinks" role="group" aria-label="Chuyển bài">'+step(list[i-1],'← '+label+' trước')+
  '<button onclick="backToSet('+c+','+k+','+id+')">Danh sách · '+(i+1)+'/'+list.length+'</button>'+
  step(list[i+1],label+' tiếp theo →')+'</div>'
}
function backToSet(c,k,id){
 const index=skillLibraryRows(c,k).findIndex(t=>t.id===id)
 skillsHome(c,k,Math.max(0,Math.floor(index/10)))
}
function skillsHome(c=0,k=0,pg=0){
 if(!listeningSet.length)return recoverSkills(()=>skillsHome(c,k,pg))
 if(![0,1,2].includes(c))c=0
 if(![0,1,2].includes(k))k=0
 if(!Number.isInteger(pg)||pg<0||pg>9)pg=0
 const rows=skillLibraryRows(c,k)
 const filters=names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="skillsHome(${i},${k})">${n}</button>`).join('')
 const tabs=['Listening','Reading','Writing'].map((n,i)=>`<button aria-pressed="${i===k}" class="${i===k?'active':''}" onclick="skillsHome(${c},${i})">${n} · 100</button>`).join('')
 const list=rows.slice(pg*10,pg*10+10).map((t,j)=>{
  const type=t.kind||(k!==2?t.cards.length+' câu':t.goal>=250?(c===2?'Academic Task 2':'Opinion essay'):c===1?'Email':'Đoạn văn')
  const status=k===2&&learning.drafts?.[t.id]?' · Có bản nháp':''
  return `<button class="item" onclick="${k===2?'writeTask':'usageQuiz'}(${t.id})"><span>${pg*10+j+1}. ${safe(t.name)}<small>${type}${status}</small></span>${arrow}</button>`
 }).join('')
 const jump=Array.from({length:10},(_,i)=>`<option value="${i}" ${i===pg?'selected':''}>Bài ${10*i+1}–${10*i+10}</option>`).join('')
 const nav=`<div class="filters"><button aria-label="Nhóm bài trước" ${pg?'':'disabled'} onclick="skillsHome(${c},${k},${pg-1})">←</button><select aria-label="Nhóm bài" onchange="skillsHome(${c},${k},+this.value)">${jump}</select><button aria-label="Nhóm bài tiếp theo" ${pg===9?'disabled':''} onclick="skillsHome(${c},${k},${pg+1})">→</button></div>`
 panelPage('/ky-nang/'+c+(k||pg?'-'+k+'-'+pg:''),'Nghe, đọc và viết','<div class="filters">'+filters+'</div><div class="filters">'+tabs+'</div><small>'+['Bài nghe ngắn dùng giọng đọc của thiết bị.','Đọc kỹ yêu cầu và đối chiếu chi tiết trước khi trả lời.','Viết trước khi mở bài mẫu. Bản nháp lưu trên thiết bị.'][k]+' Bài luyện riêng theo kỹ năng, không phải đề thi chính thức.</small>'+nav+list+nav)
}
function passageIntro(g,t){
 const controls=t.listen?`<div class="filters"><button onclick="loopSpeak(quizGroup(${g}).text)">▷ Nghe</button><button onclick="loopSpeak(quizGroup(${g}).text,0.8)">Nghe chậm</button><button onclick="stopPlayback()">Dừng</button></div>`:`<article lang="en" style="white-space:pre-line">${readingMarkup(t.text)}</article>`
 const source=t.source?`<small>Chọn đoạn và biên soạn lời giải từ <a href="https://rajpurkar.github.io/SQuAD-explorer/" target="_blank" rel="noopener">SQuAD 1.1</a> · <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(t.source)}" target="_blank" rel="noopener">Wikipedia contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></small>`:''
 const hint=t.source?'Short answers · Tối đa ba từ hoặc số lấy nguyên văn từ bài.':t.cards[0].o.length?'':t.listen?'Nghe ba câu, điền cụm còn thiếu theo thứ tự.':'Trả lời câu hỏi hoặc điền chỗ trống bằng một từ trong đoạn.'
 return link('← Danh sách bài','returnReference('+g+')')+'<section id="passageText" class="panel">'+controls+'<small>'+hint+'</small>'+source+'</section>'
}
function plotData(t){
 const palette=['#006957','#ac4020','#314fb4','#773975']
 const X=j=>50+j*123,Y=v=>226-2*v
 let svg=''
 for(let v=0;v<=100;v+=20)svg+=`<text x="3" y="${Y(v)+5}">${v}%</text><path stroke="#dadfdf" d="M44 ${Y(v)}H500"/>`
 for(let j=0;j<4;j++)svg+=`<text x="${X(j)+16}" y="248">${t.table[0][j+1]}</text>`
 t.table.slice(1).forEach(([city,...values],r)=>{
  const color=palette[r]
  const ys=values.map(v=>Y(parseInt(v)))
  svg+=`<text fill="${color}" x="${X(r)-9}" y="275">${city}</text>`
  if(t.mode===1)svg+=`<polyline fill="none" stroke="${color}" stroke-width="3" points="${ys.map((v,j)=>[X(j)+36,v].join(',')).join(' ')}"/>`
  ys.forEach((v,j)=>svg+=t.mode===1?`<circle cx="${X(j)+36}" cy="${v}" r="4" fill="${color}"/>`:`<rect x="${X(j)+18*r}" y="${v}" width="16" height="${226-v}" fill="${color}"/>`)
 })
 return '<svg viewBox="0 0 510 290" width="100%" role="img" aria-label="'+t.kind+'" style="background:white;font:15px sans-serif">'+svg+'</svg>'
}
function taskVisual(t){
 if(t.photo!=null)return `<img src="${pictureArt[t.photo]}" alt="Ảnh đề bài" style="max-width:100%;max-height:40vh;object-fit:contain">`
 if(!t.table)return ''
 return '<small>Số liệu mô phỏng · 20 phút</small>'+(t.mode?plotData(t)+'<details><summary>Bảng số liệu</summary>':'')+'<div style="overflow:auto"><table>'+t.table.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>'+(t.mode?'</details>':'')
}
function writeTask(i){
 if(!listeningSet.length)return recoverSkills(()=>writeTask(i))
 const t=writingPrompts[i]
 if(!t)return skillsHome()
 const draft=learning.drafts?.[i]||''
 const guide=t.table?'Viết mở bài, tổng quan rồi nhóm các số liệu nổi bật. So sánh tỷ lệ bằng điểm phần trăm.':t.photo!=null?'Một câu hoàn chỉnh là đủ. Có thể biến đổi dạng từ cho đúng ngữ pháp.':t.goal>=250?'Nêu quan điểm hoặc trả lời câu hỏi ở mở bài. Mỗi đoạn thân bài phát triển một ý bằng lý do và ví dụ. Kết bài tổng hợp lập luận.':t.course===1?'Chào người nhận, nêu mục đích, trả lời từng yêu cầu rồi kết thư lịch sự.':'Bắt đầu bằng câu chủ đề. Thêm chi tiết cụ thể và kết bằng cảm nhận của bạn.'
 panelPage('/viet-bai/'+i,t.name,link('← Danh sách đề','backToSet('+t.course+',2,'+i+')')+`
 <section class="panel"><small>${names[t.course]} · ${t.kind||'Writing'} · ${t.photo!=null?'1 câu':'Mục tiêu '+t.goal+' từ'}</small><h3 style="white-space:pre-line">${safe(t.task)}</h3>${taskVisual(t)}
 <details><summary>Gợi ý lập dàn ý</summary><p>${t.hint}</p><p>${guide}</p></details>
 <textarea id="essayText" lang="en" rows="12" aria-label="Bài viết tiếng Anh" placeholder="Write your answer here…" oninput="saveEssay(${i},this.value)">${safe(draft)}</textarea>
 <small id="draftState">${wordCount(draft)}${t.photo==null?' / '+t.goal:''} từ · Tự lưu trên thiết bị</small>
 <details id="modelAnswer"><summary>Bài mẫu · ${wordCount(t.sample)} từ</summary><p lang="en" style="white-space:pre-line">${safe(t.sample)}</p><div class="filters"><button onclick="loopSpeak(writingPrompts[${i}].sample)">▷ Nghe mẫu</button><button onclick="stopPlayback()">Dừng</button></div><p>${safe(t.hint)}</p></details>
 <details><summary>Tự kiểm tra bài viết</summary>${['Đã trả lời đủ các ý của đề','Mỗi ý có ví dụ hoặc chi tiết cụ thể','Đã kiểm tra thì và sự hòa hợp chủ ngữ, động từ','Đã rà chính tả, viết hoa và dấu câu'].map(v=>'<label class="choice"><input type="checkbox"> '+v+'</label>').join('')}</details></section>${skillSteps(t.course,2,i)}`)
}
function saveEssay(i,value){
 const count=wordCount(value)+(writingPrompts[i].photo==null?' / '+writingPrompts[i].goal:'')+' từ · '
 learning.drafts??={}
 if(value)learning.drafts[i]=value
 else delete learning.drafts[i]
 try{
  progressStore.set('lingoPractice1',JSON.stringify(learning))
  el('draftState').textContent=count+'Đã lưu trên thiết bị'
 }catch{el('draftState').textContent=count+'Không lưu được. Hãy sao chép bài trước khi rời trang.'}
}
