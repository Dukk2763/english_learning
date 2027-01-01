// A small record stays readable by older clients. Larger values are journalled
// until IndexedDB commits, then replaced by a revision-specific reference.
const progressStore=(()=>{
 const prefix='@lingo-db:',memory=new Map(),pending=new Map()
 const accepts=k=>/^(?:lingoPractice1|lingoZero1|lingoPictures1|lingoV1|lingo\.exam\.\d+\.\d+|lingo:\/(?:thi-thpt\/\d{4}(?:\/goc|:practice1)|de-cum-tu\/\d+))$/.test(k)
 const get=k=>{
  const raw=localStorage.getItem(k)
  if(!raw?.startsWith(prefix))return raw
  const row=memory.get(k)
  if(row?.ref!==raw)throw Error('Dữ liệu đã đổi ở tab khác. Hãy tải lại trang.')
  return row.value
 }
 function schedule(k,value){
  const previous=pending.get(k)
  if(previous)clearTimeout(previous)
  pending.set(k,setTimeout(()=>flush(k,value),250))
 }
 async function flush(k,value){
  clearTimeout(pending.get(k));pending.delete(k)
  if(localStorage.getItem(k)!==value)return
  try{
   const ref=prefix+k+':'+crypto.getRandomValues(new Uint32Array(4)).join("-")
   const old=memory.get(k)
   const big=value.length>=(k.startsWith("lingo.")||k.startsWith("lingo:/")?32768:196608)
   const name=big?ref:'progress:'+k
   await largeStore('put',name,value)
   if(localStorage.getItem(k)!==value){
    if(big)await largeStore('delete',ref)
    return
   }
   if(big)localStorage.setItem(k,ref)
   memory.set(k,{ref:big?ref:null,value})
   if(old?.ref&&old.ref!==ref)await largeStore('delete',old.ref)
   if(big)await largeStore('delete','progress:'+k)
  }catch{progressStore.fallback=true}
 }
 function set(k,value){
  const old=localStorage.getItem(k)
  if(old?.startsWith(prefix)&&old!==memory.get(k)?.ref)throw Error('Hãy tải lại trang trước khi ghi.')
  localStorage.setItem(k,value)
  schedule(k,value)
 }
 function remove(k){
  const prior=localStorage.getItem(k)
  localStorage.removeItem(k)
  clearTimeout(pending.get(k));pending.delete(k)
  if(prior?.startsWith(prefix)&&prior.startsWith(prefix+k+':'))largeStore('delete',prior).catch(()=>{})
  largeStore('delete','progress:'+k).catch(()=>{})
  memory.delete(k)
 }
 function replace(entries,keys){
  const next=new Map(entries)
  const before=new Map([...new Set([...keys,...next.keys()])].map(k=>[k,localStorage.getItem(k)]))
  try{
   for(const k of before.keys())localStorage.removeItem(k)
   for(const [k,v] of next)localStorage.setItem(k,v)
  }catch(err){
   for(const k of before.keys())localStorage.removeItem(k)
   for(const [k,v] of before)if(v!==null)localStorage.setItem(k,v)
   throw err
  }
  for(const [k,v] of before){
   if(next.has(k))schedule(k,next.get(k))
   else{
    remove(k)
    if(v?.startsWith(prefix+k+':'))largeStore('delete',v).catch(()=>{})
   }
  }
 }
 function start(ready){
  const refs=[]
  try{
   for(const k of Object.keys(localStorage).filter(accepts)){
    const raw=localStorage.getItem(k)
    if(raw?.startsWith(prefix))refs.push([k,raw])
    else if(raw)schedule(k,raw)
   }
  }catch{progressStore.fallback=true}
  if(!refs.length)return ready()
  const root=document.querySelector('main')
  root.textContent='Đang mở tiến độ học…'
  Promise.all(refs.map(async([k,ref])=>{
   if(!ref.startsWith(prefix+k+':'))throw Error()
   const value=await largeStore('get',ref)
   if(typeof value!=='string'||localStorage.getItem(k)!==ref)throw Error()
   const item=JSON.parse(value)
   memory.set(k,{ref,value})
   const target=({lingoPractice1:learning,lingoZero1:zeroProgress,lingoPictures1:picProgress,lingoV1:scores})[k]
   if(target)Object.assign(target,item)
  })).then(ready,()=>{
   root.innerHTML='<p role="alert">Không mở được dữ liệu học. Hãy kiểm tra quyền lưu trữ và tải lại. Giữ nguyên dữ liệu trang.</p><button onclick="location.reload()">Thử lại</button>'
  })
 }
 addEventListener('pagehide',()=>{
  for(const k of [...pending.keys()]){const value=localStorage.getItem(k);if(value&&!value.startsWith(prefix))flush(k,value)}
 })
 return {get,set,remove,replace,start,fallback:false}
})()
const el=id=>document.getElementById(id)
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wordCount=s=>s.trim()?s.trim().split(/\s+/).length:0
const formatTime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
function practicePage(c=0,type='Ngữ pháp'){
 page=5
 visit('/luyen-tap/'+slugs[c]+'/'+skills[types.indexOf(type)],type+' · '+names[c])
 const items=study.filter(l=>l.course===c&&l.type===type)
 render(heading('Lý thuyết và luyện tập',link('Nghe chép chính tả','dictHome('+c+')'))+`<div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="practicePage(${i},'${type}')">${n}</button>`).join('')}</div><div class="filters">${['Ngữ pháp','Nghe','Đọc hiểu'].map(n=>`<button class="${type===n?'active':''}" onclick="practicePage(${c},'${n}')">${n}</button>`).join('')}</div><div class="studyNav"><a class="practiceLink" href="${staticSite?'#/':'/'}tu-hoc/ky-nang/${c}" onclick="if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey){event.preventDefault();skillsHome(${c})}">Nghe, đọc và viết theo đề ${arrow}</a>${link('Bảng ôn tủ Ngữ pháp nhanh','lingoFeatures.grammarSheet()')}</div>${link('Luyện theo mốc điểm TOEIC và IELTS',"lab('scores',preferredBand("+c+"))")}<p>${items.length} bài · ${items.reduce((a,l)=>a+l.qs.length,0)} câu · Bấm vào tên bài để xem hướng dẫn.</p>`+items.map((l,i)=>`<details class="panel"><summary>${i+1}. ${l.title} <small>${done(l.id)?'Tốt nhất '+scores[l.id]+'/4':'4 câu'}</small></summary><p>${l.tip}</p>${theoryCard(l)}${type==='Ngữ pháp'?'<blockquote>'+l.qs[0].p.replace('___','<b>'+l.qs[0].a+'</b>')+'</blockquote>':''}${btn('Luyện tập','intro('+l.id+')')}</details>`).join(''))
}
let examId=-1,session=null,timer,autoTimer
const key=i=>(i<4?'lingo.exam.2.':'lingo.exam.5.')+i
const volatile={}
const unsavedExams=new Set()
let storageFailed=false
function readAttempt(i){
 if(volatile[i])return volatile[i]
 try{return JSON.parse(progressStore.get(key(i))||'null')}catch{return null}
}
function saveAttempt(){
 if(studyHub.reloading)return
 volatile[examId]=session
 try{
  progressStore.set(key(examId),JSON.stringify(session))
  unsavedExams.delete(examId)
  if(storageFailed&&el('saving'))el('saving').textContent=tests[examId].name+' · Đã lưu trên máy'
  storageFailed=false
 }catch{
  unsavedExams.add(examId);storageFailed=true
  if(el('saving'))el('saving').innerHTML='Chưa lưu được. Giữ trang mở. <button onclick="desk.backup()">Tải bản sao</button>'
 }
}
let flushListening=null
addEventListener('pagehide',()=>flushListening?.())
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushListening?.()})
function trackListening(){
 const audio=el('listen')
 if(!audio||session.strict)return
 const attempt=session,id=session.si+'-'+session.bi
 const times=session.listenTimes??={}
 const resume=times[id]
 if(Number.isFinite(resume)&&resume>0)audio.currentTime=resume
 const record=(force=false)=>{
  if(attempt!==session||audio!==el('listen')||!audio.readyState)return
  const time=audio.ended?0:audio.currentTime
  if(time===(times[id]||0)||(!force&&Math.abs(time-(times[id]||0))<2))return
  times[id]=time
  saveAttempt()
 }
 flushListening=()=>record(true)
 audio.addEventListener('timeupdate',()=>record())
 for(const event of ['seeked','pause','ended'])audio.addEventListener(event,flushListening)
}
function haltExam(){
 flushListening?.()
 flushListening=null
 clearInterval(timer);clearTimeout(autoTimer)
}
const isToe=i=>tests[i].sections.length===2
function examHome(){
 page=6
 visit('/thi-thu','Phòng thi thử')
 render(heading('Phòng thi thử')+`
 <details class="quickExam"><summary>Luyện nhanh, tạo đề và ôn theo mốc điểm</summary><div class="examShortcuts">
 <button onclick="studyHub.units()">324 đề cụm từ · 3 phút</button>
 <button onclick="studyHub.school()">THPT theo chuyên đề</button>
 <button onclick="studyHub.custom()">Tạo đề theo kỹ năng</button>
 <button onclick="desk.drills()">Luyện thi nhanh</button>
 <button onclick="lab('scores')">Luyện theo mốc điểm</button>
 </div></details>
 <details class="examInstructions"><summary>Cấu trúc đề và cách tính giờ</summary><p>TOEIC có 15 đề tự luyện, IELTS có 16 đề. Mỗi kỳ thi có thêm 10 bộ phối lại. Đề từ 21 trở đi biên soạn riêng, có đủ các phần, dùng giọng tổng hợp và có bài nghe và bài đọc ngắn hơn đề thi thật. Bộ 11–20 dùng lại câu hỏi, bài đọc và âm thanh của đề 1–10. Nguồn được ghi ở mỗi nhóm câu. Đề 3–10 dùng giọng tổng hợp và có một số dạng câu, cấu trúc bài đọc lặp lại. · Bạn có thể làm các kỹ năng theo thứ tự tùy chọn. Đổi kỹ năng trong đề sẽ tạm dừng phần cũ. Chuyển tab trình duyệt vẫn tính giờ. Mỗi kỹ năng bắt đầu khi bạn bấm vào thi. Bài làm gần nhất lưu trong trình duyệt này.</p></details>
 <div class="filters" id="examTabs">${['Tất cả','TOEIC','IELTS','THPT'].map((x,i)=>'<button class="'+(i?'':'active')+'" onclick="desk.examTab('+i+')">'+x+'</button>').join('')}</div><section data-paper="3">${skillPaperMenu(3)}<h3>Đề THPT độc lập</h3><div class="filters">${Object.entries(independentSheets).map(([code,p])=>`<button onclick="schoolPaper(${code})">${p.name} · 40 câu</button>`).join('')}</div><h3>Tiếng Anh THPT theo năm</h3>
 <div class="filters">${schoolPapers.map(p=>`<button onclick="schoolPaper(${p.year},false,true)">${p.year}</button>`).join('')}</div>
 <details><summary>30 đề cụm từ · 5 phút mỗi đề</summary><div class="filters">${typeof flashTopics==='undefined'?'':flashTopics.slice(645,675).map((t,i)=>`<button onclick="schoolPaper(${i+1},true)">${i+1}. ${t.title.slice(10)}</button>`).join('')}</div></details>
 </section><h3 id="examGroup">TOEIC và IELTS</h3>
 <div class="filters"><button data-extra-course="1" onclick="openExam(50)">TOEIC 25 · 200 câu</button><button data-extra-course="2" onclick="openExam(49)">IELTS 26 · 4 kỹ năng</button><button data-extra-course="1" onclick="openExam(48)">TOEIC 24 · 200 câu</button><button data-extra-course="2" onclick="openExam(47)">IELTS 25 · 4 kỹ năng</button><button data-extra-course="1" onclick="openExam(46)">TOEIC 23 · 200 câu</button><button data-extra-course="2" onclick="openExam(45)">IELTS 24 · 4 kỹ năng</button><button data-extra-course="2" onclick="openExam(44)">IELTS 23 · 4 kỹ năng</button><button data-extra-course="1" onclick="openExam(42)">TOEIC 22 · 200 câu</button><button data-extra-course="2" onclick="openExam(43)">IELTS 22 · 4 kỹ năng</button><button data-extra-course="1" onclick="openExam(40)">TOEIC 21 · 200 câu</button><button data-extra-course="2" onclick="openExam(41)">IELTS 21 · 4 kỹ năng</button></div>
 ${skillPaperMenu(1)}${skillPaperMenu(2)}
 <div class="testgrid">${tests.map((t,i)=>{
 const a=readAttempt(i)
 return `<section data-paper="${isToe(i)?1:2}" class="panel"><small>${isToe(i)?'200 câu · 120 phút':'80 câu + 2 bài viết + 3 phần nói · 163 phút'}</small><h3>${t.name}</h3><p>${t.sections.map(s=>s.name+' '+s.min+'′').join(' · ')}</p>${a?'<b>'+ (a.done?'Đã nộp · '+summary(i,a):'Đang làm · '+t.sections[a.si].name)+'</b>':''}${btn(a?a.done?'Xem lời giải':'Tiếp tục':'Xem hướng dẫn','openExam('+i+')')}</section>`
 }).join('')}</div><section class="panel"><h3>Cách chấm</h3><p>Nghe và đọc chấm theo số câu đúng. TOEIC có chỉ số luyện tập tham khảo trên thang 990. IELTS Writing và Speaking có thể tự đánh giá hoặc chọn chấm AI sau khi nộp. Không cấp điểm thi chính thức.</p><p>Đề mô phỏng dùng giọng tổng hợp, ảnh chụp Pexels ở TOEIC Part 1 và cho phép phát lại. Một số dạng bài lặp lại theo mẫu. Có thể ghi âm từng phần Speaking và gửi AI chấm sau khi nộp.</p>${[12,13,14].map(source).join('<br>')}<details><summary>Nguồn ảnh TOEIC · Pexels</summary>${photoLinks.map((u,i)=>'<a target="_blank" rel="noopener" href="'+u+'">Ảnh '+(i+1)+'</a>').join(' · ')}</details></section>`)
}
function openExam(i,fresh=false,part,group){
 page=6;examId=i;session=fresh?null:readAttempt(i)
 if(!session)session={si:0,bi:0,answers:[],flags:{},ratings:{},end:0}
 if(session.done)return report(part,group)
 // Older attempts allowed only sequential submission.
 session.submitted??=Object.fromEntries(Array.from({length:session.si},(_,k)=>[k,true]))
 session.paused??={}
 if(session.end&&!session.fullRun&&session.si!==3&&current().name.toLowerCase()===part&&current().blocks[group-1]){
  session.bi=group-1;saveAttempt()
 }
 if(session.end){
  const target=session.lastQuestion,block=current().blocks[session.bi]
  paper()
  if(session.end&&block&&target>=block.start&&target<block.start+block.qs.length&&target!=null){
   el('q'+target)?.scrollIntoView({block:'start'})
  }
  return
 }
 ready()
}
const current=()=>tests[examId].sections[session.si]
function sectionChoices(){
 return tests[examId].sections.map((s,i)=>{
  const state=session.submitted[i]?'Đã nộp':session.paused[i]?'Còn '+formatTime(Math.ceil(session.paused[i].ms/1000)):i===session.si?'Đang chọn':s.min+' phút'
  return `<button type="button" data-section="${i}" ${session.submitted[i]||session.si===i?'disabled':''} onclick="switchSection(${i})">${s.name}<small>${state}</small></button>`
 }).join('')
}
function sectionMenu(active=false){
 if(session.fullRun||active&&session.strict)return ''
 const body='<div class="sectionChoices">'+sectionChoices()+'</div><small>Đổi kỹ năng sẽ tạm dừng giờ phần hiện tại và giữ bài làm. Phần đã nộp không thể mở lại.</small>'
 return active?'<details class="switchPanel"><summary>Bỏ qua / đổi kỹ năng</summary>'+body+'</details>':'<section class="panel"><b>Chọn kỹ năng làm trước</b>'+body+'</section>'
}
function switchSection(i){
 if(!session||session.fullRun||session.done||i===session.si||!tests[examId].sections[i]||session.submitted[i])return
 if(session.end){
  upgrade.focus(null)
  const ms=session.end-Date.now()
  if(ms<=0)return finishSection(true)
  const audio=el('listen')
  session.paused[session.si]={ms,bi:session.bi,time:audio?.currentTime||0,question:session.lastQuestion}
 }
 haltExam()
 session.si=i
 session.end=0
 session.bi=session.paused[i]?.bi??0
 session.lastQuestion=null
 saveAttempt()
 ready()
}
function ready(){
 visit(examPath()+'/huong-dan',tests[examId].name)
 const s=current()
 render('<div class="quiz">'+back('examHome()','Phòng thi')+heading(tests[examId].name)+sectionMenu()+`${!Object.keys(session.submitted).length&&!Object.keys(session.paused).length?'<label><input id="fullRun" type="checkbox" '+(session.fullRun?'checked':'')+' onchange="upgrade.examMode(this.checked)"> Thi liên tục theo thứ tự đề</label><small>Tự chuyển kỹ năng khi nộp hoặc hết giờ. Đồng hồ chạy khi rời trang. Mỗi nhóm nghe chỉ phát một lượt. Chỉ đổi chế độ trước khi bắt đầu.</small>':''}<label><input type="checkbox" ${session.fullRun?'disabled':''} ${session.strict?"checked":""} onchange="session.strict=this.checked;saveAttempt()"> Mô phỏng nghe một lượt (đổi nhóm khi đang nghe sẽ mất lượt)</label><section class="panel"><small>Phần ${session.si+1} trên ${tests[examId].sections.length}</small><h3>${s.name} · ${s.min} phút</h3><p>${[
 'Bấm phát ở mỗi nhóm. Khi bật nghe một lượt, bạn không thể đổi kỹ năng giữa chừng. Có thể chọn tự chuyển nhóm sau khi nghe. Đồng hồ tính từ lúc vào thi. '+(isToe(examId)?'Part 1 chọn mô tả khớp hình. Part 2 chọn lời đáp. Part 3–4 nghe hội thoại và bài nói.':'Nghe bốn đoạn theo thứ tự. Mỗi ô điền một từ hoặc số.'),
 isToe(examId)?'Hoàn thành câu, điền đoạn văn và đọc hiểu. Bạn có thể đánh dấu câu cần xem lại.':'Đọc ba văn bản. Điền đúng một từ từ bài đọc hoặc chọn True, False, Not Given. Không dùng kiến thức ngoài bài.',
 'Viết cả hai bài bằng tiếng Anh. Dành khoảng 20 phút cho Task 1 và 40 phút cho Task 2. Bài thứ hai có trọng số gấp đôi.',
 'Tự trả lời thành tiếng. Phần 1 dài 5 phút. Phần 2 gồm 1 phút chuẩn bị và 2 phút nói. Phần 3 dài 5 phút. Màn hình tự chuyển phần theo đồng hồ. Bấm Ghi âm ở từng phần để lưu lời nói trong tab hiện tại. Chỉ bản ghi cuối mỗi phần được giữ. Không tải lại trang trước khi chấm.'
 ][session.si]}</p>${session.si===0?'<p>Thử loa trước khi thi</p><audio controls preload="none" src="audio/p-30.mp3"></audio>':''}<p>Hết giờ hệ thống tự nộp phần này. Sau khi nộp bạn không thể sửa câu trả lời.</p>${btn((session.paused[session.si]?'Tiếp tục ':'Bắt đầu ')+s.name,'beginSection()')}</section></div>`)
}
function beginSection(startAt=Date.now()){
 if(session.end)return
 const i=session.si,prev=session.paused[i]
 if(session.done||session.submitted[i])return
 if(!prev)session.answers[i]={}
 session.bi=prev?.bi??0
 session.lastQuestion=prev?.question??null
 session.end=startAt+(prev?.ms??current().min*60000)
 delete session.paused[i]
 saveAttempt();paper()
 const audio=el('listen')
 if(prev?.time&&audio&&!session.strict&&!session.listenTimes?.[i+"-"+session.bi])audio.currentTime=prev.time
 if(prev?.question!=null)el('q'+prev.question)?.scrollIntoView({block:'start'})
}
function finishSection(timeout=false){
 if(!session.end)return
 if(Date.now()>=session.end)timeout=true
 const s=current(),n=Object.values(session.answers[session.si]).filter(x=>x.trim()).length
 if(!timeout&&!confirm('Nộp '+s.name+'? '+(session.si===3?'Bạn sẽ kết thúc phần nói.':'Đã trả lời '+n+'/'+s.n+'. '+(n<s.n?'Còn '+(s.n-n)+' '+(session.si===2?'bài chưa viết':'câu bỏ trống')+'. ':'')+'Không thể sửa sau khi nộp.'))){if(Date.now()>=session.end)finishSection(true);return}
 if(Date.now()>=session.end)timeout=true
 const nextStart=timeout?session.end:Date.now()
 upgrade.focus(null);if(session.si<2){recordExam(examId,session.si,session.answers[session.si]);saveLearning()}
 haltExam();session.end=0;session.bi=0;session.lastQuestion=null
 if(timeout)(session.timedOut??={})[session.si]=true
 session.submitted[session.si]=true
 const sections=tests[examId].sections
 const next=sections.map((_,j)=>(session.si+j+1)%sections.length).find(i=>!session.submitted[i])
 session.si=next??sections.length
 if(next==null){
  session.done=true
  if(typeof studyHub!=='undefined')studyHub.result(examId,session)
  learning.history=[dayKey()+' · '+tests[examId].name+' · '+summary(examId,session),...(learning.history||[])].slice(0,50)
  saveLearning()
 }
 saveAttempt()
 if(session.fullRun&&!session.done)return beginSection(nextStart)
 if(timeout)alert('Đã hết giờ '+s.name+'. Phần này đã được nộp.')
 session.done?report():ready()
}
function tick(){
 const sec=Math.ceil((session.end-Date.now())/1000)
 if(sec<=0)return finishSection(true)
 if(!el('clock'))return
 el('clock').textContent=formatTime(sec)
 upgrade.warn(sec)
 if(session.si===3){
 let k=sec>480?0:sec>300?1:2
 if(k!==session.bi){session.bi=k;saveAttempt();paper();return}
 el('phase').textContent=(k===1&&sec>420?'Chuẩn bị':k===1?'Nói':'Part '+(k+1))+' · '+formatTime(sec-(k===0?480:k===1?sec>420?420:300:0))
 }
}
function setAnswer(k,v){
 if(!session.end)return
 if(Date.now()>=session.end)return tick()
 upgrade.focus(k);session.lastQuestion=k;session.answers[session.si][k]=v;saveAttempt()
 if(el('wc'+k))el('wc'+k).textContent=wordCount(v)+' từ'
 if(el('map')){
  refreshBlanks()
  el('map').children[k]?.classList.toggle('filled',!!v.trim())
  el('count').textContent=Object.values(session.answers[session.si]).filter(t=>t.trim()).length+'/'+current().n
 }
}
function goExamQuestion(k){
 const j=current().blocks.findIndex(b=>k>=b.start&&k<b.start+b.qs.length)
 if(j>=0)jump(j,k)
}
function refreshBlanks(){
 const button=el('examBlank')
 if(!button)return
 const a=session.answers[session.si]
 const missing=Array.from({length:current().n},(_,i)=>i).filter(i=>!a[i]?.trim())
 button.disabled=!missing.length
 button.textContent=missing.length?'Đến câu trống '+qNumber(missing[0])+' →':'Đã trả lời đủ'
 button.onclick=()=>{if(missing.length)goExamQuestion(missing[0])}
}
function jump(j,k){
 if(!session?.end||!current().blocks[j])return
 if(Date.now()>=session.end)return finishSection(true)
 if(k!=null){session.lastQuestion=k;clearTimeout(autoTimer)}

 if(j!==session.bi){session.lastQuestion=k??null;session.bi=j;saveAttempt();paper()}
 if(k!=null){
  const sheet=el('map')?.closest('details')
  if(sheet)sheet.open=false
  upgrade.focus(k);saveAttempt()
  const target=el('q'+k)
  target?.focus({preventScroll:true})
  target?.scrollIntoView({block:'start'})
 }
}
function flag(k){
 let key=session.si+'-'+k;session.flags[key]=!session.flags[key];saveAttempt();el('flag'+k).textContent=session.flags[key]?'★ Đã đánh dấu':'☆ Đánh dấu';updateMap()
}
function qNumber(k){return k+1+(isToe(examId)&&session.si===1?100:0)}
function updateMap(){
 const a=session.answers[session.si],s=current()
 if(!el('map'))return
 el('count').textContent=Object.values(a).filter(t=>t.trim()).length+'/'+s.n
 el('map').innerHTML=s.blocks.map((b,j)=>b.qs.map((q,n)=>{
 let k=b.start+n
 return `<button class="${a[k]?.trim()?'filled':''} ${session.bi===j&&k===(session.lastQuestion??b.start)?'selected':''}" onclick="jump(${j},${k})">${session.flags[session.si+'-'+k]?'★':''}${qNumber(k)}</button>`
 }).join('')).join('')
}
// Keep section labels, numbered blanks and possible sentence positions distinct.
// Index visible text only. Offsets refer to the actual rendered paragraph so
// underlining, sentence-insertion chips and bold gap numbers survive review.
function evidenceLines(root){
 const blocks=[...root.querySelectorAll('span.readLine, .storyLine')]
 const lines=[]
 for(const [index,block] of (blocks.length?blocks:[root]).entries()){
  const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT)
  let raw='',nodes=[],node
  while(node=walker.nextNode()){
   if(node.parentElement.closest('.readHint,.readLabel,button,[hidden],.proofBack'))continue
   nodes.push({node,offset:raw.length})
   raw+=node.data
  }
  let number=0
  for(const row of raw.matchAll(/[^\n]+/g)){
   if(!row[0].trim()||/^\((Source|Adapted)/i.test(row[0]))continue
   const label=block.classList.contains('storyLine')?'Đoạn 1':block.querySelector('.readLabel')?.textContent||'Đoạn '+(blocks.length?index+1:++number)
   let start=0,sentence=0
   const text=row[0]
   for(const point of text.matchAll(/[.!?]+["”’']*(?=\s|$)|$/g)){
    const end=point.index+point[0].length
    if(end<=start||(/\b(?:Mrs?|Dr|Prof|Ms|St|e\.g|i\.e|[A-Z])\.$/i.test(text.slice(0,end))&&end<text.length))continue
    const body=text.slice(start,end).trim()
    if(body){
     const from=row.index+text.indexOf(body,start)
     lines.push({block,nodes,from,to:from+body.length,body,label,number:block.classList.contains('storyLine')?lines.length+1:++sentence})
    }
    start=end
   }
  }
 }
 return lines
}
const schoolAnchors={
 1728:'different cultures',1733:'takes the tooth',1735:'moral dilemma',1741:'non-native species',1742:'will people accept',
 1836:'letter of application is',1843:'improved students',1846:'a number of studies',1848:'their anxiety',1849:'traditionalist',1850:'perhaps that is because',
 1930:'tribal tourism is a relatively',1940:'one law holds',1942:'under current',
 2031:'go native',2033:'the biggest plus',2036:'the question remains',2037:'he was delivered',2041:'if asked a factual',2042:'induce forgetfulness',
 2131:'one UK company',2135:'how many people visit',2136:'growth of text',2141:'must type correctly',2142:'correct grammar and spelling',
 2231:'concept of traffic',2236:'computer-generated',2238:'produced entirely',2241:'market for computer art',2242:'expression of human',
 2339:'negative long-term',2341:'body language',2344:'recent survey',2349:'one in four',
 2431:'influence that it',2434:'fishing net',2435:'you can also get ill',2436:'a possible explanation',2440:'come up against criticism',2442:'only a link',
 2506:'soil conditions',2512:'the moment they change',2513:'camera traps',2519:'huge capital',2521:'airline websites',2524:'exposing this deception',2525:'expanding drilling',2526:'public anxiety',2528:'pressure on high',
 2618:'even when they',2621:'decisions that appear',2623:'return exceeds',2624:'return exceeds',2625:'counting too little',2626:'what must be relinquished',2633:'what has changed',2635:'less in the technology',2638:'bone of contention',2639:'continuous filtering',2640:'misleading'
}
const reviewedSources=new Map()
for(const [start,p,...prefixes] of (typeof readingSources==='undefined'?[]:readingSources)){
 if(!reviewedSources.has(p))reviewedSources.set(p,new Map())
 reviewedSources.get(p).set(start,prefixes)
}
function reviewedEvidence(lines,p){
 const prefixes=reviewedSources.get(p)?.get(lines[0]?.body.slice(0,38))
 if(!prefixes)return
 // Reject stale or ambiguous anchors after text edits.
 const matches=prefixes.map(prefix=>lines.filter(line=>line.body.startsWith(prefix)))
 if(matches.every(group=>group.length===1))return matches.flat()
}
function evidenceMatch(lines,{p='',a='',note='',e=note,gap=0,anchor=''}){
 const entry=reviewedChoices.get(p)
 if(entry?.[0]===a&&entry?.[4]){
  const exact=lines.filter(line=>line.body.includes(entry[3].replace(/[.]$/,'')))
  if(exact.length===1)return {line:exact[0],related:[],reviewed:true,score:Infinity}
 }
 const reviewed=reviewedEvidence(lines,p)
 if(reviewed)return {line:reviewed[0],related:reviewed.slice(1),reviewed:true,score:Infinity}
 const norm=s=>' '+String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
 if(!anchor&&/^Giá thành viên/.test(e))anchor='members receive'
 const term=p.match(/^The (?:word|phrase) ["“]?(.+?)["”]? in paragraph/i)?.[1]
 const para=p.match(/paragraph ([1-9A-I])\b/)?.[1]||a.match(/^Paragraph ([1-9A-I])$/)?.[1]||e.match(/^(?:Đoạn )?([A-I]) /)?.[1]
 const quotes=[...e.matchAll(/“([^”]{10,})”/g)].map(x=>norm(x[1]))
 const slot=p.match(/^\[(\d+)\]|blank (\d+)/i)
 const key=slot?.[1]||slot?.[2]||gap
 const tokens=s=>new Set(norm(s).trim().split(' ').filter(w=>w.length>2&&!/^(the|and|for|that|this|from|with|how|can|was|why|are|which|does|where|what|when|not|who|has|will|should|their|they|paragraph|passage|according|following|true|false|given|word|only)$/.test(w)))
 const answer=tokens(a),question=tokens(p),reason=tokens(e)
 const weights=new Map()
 const rows=lines.map(line=>{
  const words=tokens(line.body)
  for(const w of words)weights.set(w,(weights.get(w)||0)+1)
  return {line,words}
 })
 const ranked=rows.map(({line,words})=>{
  const text=norm(line.body),exact=norm(a)
  let score=0
  for(const w of words)score+=((answer.has(w)?4:0)+(question.has(w)?2:0)+(reason.has(w)?2:0))/weights.get(w)
  if(exact.trim()&&text.includes(exact)&&!/^true|false|not given$/i.test(a))score+=10
  if(para&&line.label==='Đoạn '+para)score+=50
  if(term&&text.includes(norm(term)))score+=30
  if(quotes.some(q=>text.includes(q)))score+=100
  if(key&&['('+key+')','['+key+']'].some(m=>line.body.includes(m)))score+=500
  if(/^\[I+V?\]$/.test(a)&&line.body.includes(a))score+=500
  if(anchor&&text.includes(norm(anchor)))score+=1000
  return {line,score}
 }).sort((x,y)=>y.score-x.score)
 return ranked[0]
}
function readingRecap(parent,text,questions,article=null){
 if(!text||!questions.length||text.startsWith("Chọn cụm từ phù hợp với ngữ cảnh từng câu.")||text.startsWith('Choose the best word or phrase for each sentence.'))return
 const box=document.createElement('details')
 box.className='panel'
 box.innerHTML='<summary>Xem lại dẫn chứng · '+questions.length+' câu</summary>'
 if(!article){
  article=document.createElement('article')
  article.lang='en'
  article.innerHTML=readingMarkup(text)
  box.append(article)
 }
 for(const [i,q] of questions.entries()){
  const item=document.createElement('div')
  item.className='review'
  item.innerHTML='<b>'+(i+1)+'. '+escapeText(q.p)+'</b><p class="answerRight">'+escapeText(q.a)+'</p>'+answerContext(q.p,q.a)+escapeText(q.e||q.note)+choiceReview(q.p,q.a,q.o)
  box.append(item)
  addProof(article,item,q)
 }
 parent.append(box)
}
function clearEvidence(){
 document.querySelectorAll('mark.readProof').forEach(mark=>{
  const parent=mark.parentNode
  mark.replaceWith(...mark.childNodes)
  parent.normalize()
 })
 document.querySelectorAll('.proofBack').forEach(b=>b.remove())
}
function jumpEvidence(root,index,button){
 clearEvidence()
 const line=evidenceLines(root)[index]
 if(!line)return
 for(let d=root.closest('details');d;d=d.parentElement.closest('details'))d.open=true
 let first,last
 for(const {node,offset} of line.nodes){
  const start=Math.max(0,line.from-offset),end=Math.min(node.length,line.to-offset)
  if(end<=start)continue
  const range=document.createRange()
  range.setStart(node,start);range.setEnd(node,end)
  const mark=document.createElement('mark')
  mark.className='readProof'
  range.surroundContents(mark)
  first??=mark;last=mark
 }
 if(!first)return
 const back=document.createElement('button')
 back.type='button';back.className='proofBack';back.textContent='↩ Về lời giải'
 back.onclick=()=>{clearEvidence();button.focus({preventScroll:true});button.scrollIntoView({block:'center'})}
 last.after(back)
 first.tabIndex=-1;first.focus({preventScroll:true});first.scrollIntoView({block:'center'})
}
function addProof(root,holder,q){
 if(!root?.textContent||root.textContent.startsWith('Chọn cụm từ phù hợp với ngữ cảnh từng câu.')||!holder||holder.querySelector('.proofLink')||root.textContent.startsWith('Choose the best word or phrase for each sentence.'))return
 const lines=evidenceLines(root)
 const result=evidenceMatch(lines,q)
 if(!result)return
 const {line,score}=result,index=lines.indexOf(line)
 const related=result.reviewed?result.related:/^Giá thành viên/.test(q.e)?lines.filter(x=>x!==line&&(/\$\d/.test(x.body)||/member rate/i.test(x.body))):q.extra?[lines.find(x=>x.body.includes(q.extra))].filter(Boolean):[]
 const absent=/^not given$/i.test(q.a)||/not (?:mentioned|stated)/i.test(q.p)
 const indirect=related.length>0||score<9||/^Giá thành viên/.test(q.e)||/^(True|False)$/i.test(q.a)||/mainly|summary|summari[sz]|infer|best title|title for|impli|imply|likely|probably|assumption|main idea|conclusion|purpose|suggests|best serves/i.test(q.p)
 const button=document.createElement('button')
 button.type='button';button.className='proofLink'
 button.textContent=(absent?'Đối chiếu ngữ cảnh':indirect?'Gợi ý đối chiếu':'Xem dẫn chứng')+' · '+line.label+' · Câu '+line.number
 button.onclick=()=>jumpEvidence(root,index,button)
 if(absent){
  const explanation=document.createElement('small')
  explanation.className='contextOnly'
  explanation.textContent=/^not given$/i.test(q.a)
   ?'Not Given · Bài không cung cấp đủ thông tin để xác nhận hoặc bác bỏ nhận định. Phần tô sáng chỉ là ngữ cảnh liên quan.'
   :'Câu hỏi tìm thông tin không được nêu. Hãy đối chiếu các chi tiết có trong bài để loại trừ.'
  holder.append(explanation)
 }
 holder.append(button)
 for(const other of related){
  const more=button.cloneNode(false)
  more.textContent='Đối chiếu thêm · '+other.label+' · Câu '+other.number
  more.onclick=()=>jumpEvidence(root,lines.indexOf(other),more)
  holder.append(more)
 }
}
function readingMarkup(text){
 const lines=text.split('\n').filter(s=>s.trim())
 if(/(?:\[\d+\]|_{2,}\s*\(\d+\))/.test(text)&&!/^\[1\] /.test(text)){
  return '<span class="readHint" lang="vi">Số trong ngoặc chỉ chỗ cần điền, không phải số đoạn.</span>'+
   escapeText(text).replace(/\[\d+\]|_{2,}\s*\(\d+\)/g,'<strong>$&</strong>')
 }
 if(lines.some(s=>s.startsWith('A. '))&&lines.some(s=>s.startsWith('B. '))){
  return lines.map(s=>'<span class="readLine">'+escapeText(s).replace(/^([A-Z])\. /,'<b class="readLabel" lang="vi">Đoạn $1</b>')+'</span>').join('')
 }
 return escapeText(text)
}
function schoolReading(text,items,start){
 const lines=text.split('\n').filter(s=>s.trim())
 if(text.includes('___')||lines.length===1)return readingMarkup(text)
 let hint='',number=0
 if(text.includes('[I]')){
  let end=start+1
  while(end<items.length&&!items[end][3])end++
  const index=items.slice(start,end).findIndex(row=>['[I]','[II]','[III]','[IV]'].every(tag=>row[1].includes(tag)))
  const target=index<0?'bài chèn câu':'câu '+(start+index+1)
  hint='<span class="readHint" lang="vi">[I] – [IV] là bốn vị trí chèn câu ở '+target+'. “Paragraph 1” là Đoạn 1, không phải [I].</span>'
 }
 return hint+lines.map(line=>{
  if(/^\((?:Source|Adapted)/i.test(line))return '<small class="readLine">'+examText(line)+'</small>'
  const label=line.match(/^\[(\d+)\] /)
  const content=examText(line.slice(label?label[0].length:0)).replace(/\[I{1,3}\]|\[IV\]/g,'<strong class="insertSlot">$&</strong>')
  number++
  return '<span class="readLine"><b lang="vi" class="readLabel">Đoạn '+(label?label[1]:number)+'</b>'+content+'</span>'
 }).join('')
}
function stimulus(b,si){
 if(b.scene)return '<img class="photo" alt="TOEIC Part 1" src="'+b.scene+'">'+(b.credit?'<small>Ảnh Pexels · '+b.credit.split('/')[4]+'</small>':'')
 if(si===2&&b.body)return '<table>'+b.body.split('\n').map(row=>'<tr>'+row.split('|').map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
 return b.body?'<article>'+(si===1?readingMarkup(b.body):escapeText(b.body))+'</article>':''
}
function playNext(player){
 clearTimeout(autoTimer)
 if(session.strict||!el('auto')?.checked)return
 autoTimer=setTimeout(()=>{
 if(player!==el('listen')||!el('auto')?.checked||!player.ended||session.bi+1>=current().blocks.length)return
 jump(session.bi+1)
 const next=el('listen')
 if(!next||session.strict)return
 next.play().catch(()=>{
  if(next===el('listen')&&el('examHint'))el('examHint').textContent='Đã chuyển nhóm. Chạm nút phát để nghe bài mới.'
 })
 },!isToe(examId)?30000:session.bi<31?5000:16000)
}
function examAnchor(target){
 const split=main.querySelector('.split')
 if(!split)return
 if(target==='reading'){
  const edge=split.querySelector('.examJump').getBoundingClientRect().bottom
  const visible=[...split.querySelectorAll('.answers section')].find(q=>q.getBoundingClientRect().bottom>edge)
  split.dataset.resume=visible?.id||''
 }
 const destination=target==='reading'?split.querySelector('.reading'):el(split.dataset.resume)||split.querySelector('.answers')
 destination.scrollIntoView({block:'start'})
}
function paper(){
 if(Date.now()>=session.end)return finishSection(true)
 const s=current(),j=session.bi,b=s.blocks[j],si=session.si,a=session.answers[si]
 visit(examPath()+'/'+s.name.toLowerCase()+'/'+(j+1),tests[examId].name+' · '+s.name+' · '+(j+1))
 render(`<section class="timerbar"><b>${s.name} · ${si===2?'Task':'Part'} ${b.part}</b><strong id="clock">…</strong><button class="link" onclick="finishSection()">Nộp phần này</button></section>
 ${sectionMenu(true)}<small id="saving">${unsavedExams.has(examId)?'<strong>Chưa lưu được. Giữ trang mở.</strong> <button onclick="desk.backup()">Tải bản sao</button>':tests[examId].name+' · Đồng hồ vẫn chạy khi rời trang'}</small>
 ${b.origin?'<small>Nguồn · '+escapeText(b.origin)+'</small>':''}
 ${si!==3?'<details class="panel answerMap"><summary>Phiếu trả lời · <span id="count"></span></summary><small>Viền vàng là câu đang xem. Nền xanh là câu đã trả lời. Dấu sao là câu cần xem lại.</small><button onclick="studyHub.full()">Bật hoặc tắt toàn màn hình</button><div id="map"></div></details>':'<h3 id="phase"></h3>'}
 ${si<2?'<button class="link" id="examBlank"></button>':''}
 <div class="${(b.body||b.audio)&&si!==2?'split':''}">
 ${(b.body||b.audio)&&si<2&&b.qs.length>1?`<div class="examJump"><button onclick="examAnchor('reading')">${b.audio?'Bài nghe':'Đoạn đọc'} ↑</button><button onclick="examAnchor('answers')">Câu hỏi ↓</button></div>`:''}
 <div class="reading">${b.body&&si===1?`<div class="filters examHlBar"><button type="button" onclick="lingoFeatures.highlightReading()">🖍️ Bôi vàng vùng chọn</button><button type="button" onclick="lingoFeatures.clearHighlights()">Xóa bôi vàng</button></div>`:''}${stimulus(b,si)}
 ${b.audio?`<div class="panel"><audio controls id="listen" preload="metadata" src="audio/${b.scene?'photo-':''}${b.recording||examId+'-'+j}.mp3" onplay="clearTimeout(autoTimer)" onended="playNext(this)"></audio>${!session.strict&&j<s.blocks.length-1?`<label><input id="auto" type="checkbox" ${session.auto?'checked':''} onchange="clearTimeout(autoTimer);session.auto=this.checked;saveAttempt()"> Tự chuyển nhóm sau ${!isToe(examId)?30:j<31?5:16} giây</label>`:''}</div>`:''}</div>
 <div class="answers">${b.hidden?`<label class="audioMode"><input id="audioOnly" type="checkbox" ${session.audioOnly?'checked':''} onchange="session.audioOnly=this.checked;saveAttempt()"> Chỉ nghe A–${letters[b.qs[0].o.length-1]} (ẩn chữ)</label>`:''}${b.qs.map((q,n)=>{
 const k=b.start+n,v=a[k]||''
 return `<section class="panel" tabindex="-1" id="q${k}"><div class="row"><b>${si<2?'Câu '+qNumber(k):si===2?'Task '+(k+1)+' · ít nhất '+q.min+' từ':'Speaking · Part '+(k+1)}</b>${si<2?`<button class="link" id="flag${k}" onclick="flag(${k})">${session.flags[si+'-'+k]?'★ Đã đánh dấu':'☆ Đánh dấu'}</button>`:''}</div>
 <p lang="en">${q.p}</p>${si===3?voiceControls():''}${si>=2?`<textarea rows="${si===2?15:5}" aria-label="Bài làm" placeholder="${si===2?'Write your answer here…':'Ghi chú riêng…'}" oninput="setAnswer(${k},this.value)" spellcheck="false">${escapeText(v)}</textarea><small id="wc${k}">${wordCount(v)} từ</small>`:q.o.length?q.o.map((opt,x)=>`<label class="choice"><input type="radio" autocomplete="off" name="r${k}" ${v===opt?'checked':''} onchange="setAnswer(${k},current().blocks[session.bi].qs[${n}].o[${x}])"> <span class="choiceText">${letters[x]}. ${b.hidden?`<span class="spokenOption">${escapeText(opt)}</span>`:opt}</span><button type="button" class="strikeBtn" aria-label="Gạch bỏ đáp án ${letters[x]}" title="Gạch bỏ đáp án nhiễu" onclick="event.preventDefault();event.stopPropagation();this.closest('.choice').classList.toggle('eliminated')">✕</button></label>`).join(''):`<input aria-label="Câu ${k+1}" autocomplete="off" spellcheck="false" value="${escapeText(v)}" oninput="setAnswer(${k},this.value)">`}
 ${si<2&&b.qs.length>1?`<div class="questionNav">${k>0?`<button onclick="goExamQuestion(${k-1})">← Câu trước</button>`:''}${k+1<s.n?`<button onclick="goExamQuestion(${k+1})">Câu tiếp →</button>`:''}</div>`:''}</section>`
 }).join('')}</div></div>
 ${si===3?'':`<div class="row groupNav">${j?link(si===2?'Task trước':b.qs.length>1?'Nhóm trước':'Câu trước','jump('+(j-1)+')'):'<span></span>'}<small>Nhóm ${j+1}/${s.blocks.length}</small>${j+1<s.blocks.length?btn(si===2?'Task tiếp':b.qs.length>1?'Nhóm tiếp':'Câu tiếp','jump('+(j+1)+')'):btn('Nộp '+s.name,'finishSection()')}</div>`}`)
 // Browser history can restore native radio state after the question has rendered.
 const answers=main.querySelector('.answers')
 const syncRadios=()=>{
  if(!answers?.isConnected)return
  b.qs.forEach((q,n)=>{
   const k=b.start+n
   answers.querySelectorAll('input[name="r'+k+'"]').forEach((input,i)=>{input.checked=a[k]===q.o[i]})
  })
 }
 syncRadios()
 if(restoring)requestAnimationFrame(syncRadios)
 updateMap();refreshBlanks();upgrade.paper(b);trackListening();timer=setInterval(tick,500);tick()
}
// Allow spelling variants only for typed answers. A radio selection is an exact option.
const writtenNumbers=new Map()
const units='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
for(let i=0;i<100;i++)writtenNumbers.set(units[i]||tens[Math.floor(i/10)]+(i%10?'-'+units[i%10]:''),String(i))
function correct(q,v){
 if(!String(v??'').trim())return false
 if(q.o?.length)return v===q.a
 const normal=t=>{
  const s=String(t??'').trim().toLowerCase().replace(/\s+/g,' ').replace(/[‐‑–]/g,'-')
   .replace(/^(\d{1,2}):(\d\d)$/,'$1.$2').replace(/^0(\d\.)/,'$1').replace(/^color$/,'colour').replace(/^e-mail$/,'email')
  return writtenNumbers.get(s)??s
 }
 const a=normal(q.a),x=normal(v)
 return x===a||({'3.45':'15.45','6.30':'18.30'})[a]===x||!!q.accept?.some(y=>normal(y)===x)
}
function mark(i,a,si){
 const s=tests[i].sections[si]
 return s.blocks.reduce((sum,b)=>sum+b.qs.filter((q,k)=>correct(q,a.answers[si]?.[b.start+k])).length,0)
}
function summary(i,a){
 return ['Nghe','Đọc'].map((t,j)=>t+' '+mark(i,a,j)+'/'+tests[i].sections[j].n).join(' · ')
}
const criteria=[
 ['Hoàn thành đề bài','Task 1 có tổng quan, so sánh và số liệu đúng. Task 2 trả lời đủ các vế, lập trường nhất quán và có minh chứng.'],
 ['Mạch lạc và liên kết','Mỗi đoạn tập trung một ý, trình tự hợp lý. Từ nối và đại từ chỉ rõ quan hệ giữa các câu.'],
 ['Từ vựng','Đánh giá độ chính xác, kết hợp từ, chính tả, khả năng diễn đạt lại và phạm vi từ vựng.'],
 ['Ngữ pháp','Xem độ đa dạng câu đơn và phức, độ chính xác của thì, mạo từ, hòa hợp và dấu câu.'],
 ['Trôi chảy và mạch lạc','Duy trì lời nói, phát triển câu trả lời, kiểm soát ngập ngừng và lặp ý.'],
 ['Phát âm','Người nghe hiểu được âm cuối, trọng âm, ngắt cụm và ngữ điệu đến đâu?']]
function rubric(idx){
 return `<details class="panel"><summary>${['Writing Task 1','Writing Task 2','Speaking'][idx]} · Tự đánh giá</summary><p>Tự đối chiếu ${source(14)}. Chọn 0–9 cho từng tiêu chí. Đây là ước lượng cá nhân.</p>${(idx===2?[4,2,3,5]:[0,1,2,3]).map((c,k)=>`<p><label><select onchange="rate(${idx},${k},this.value)"><option value="">—</option>${Array.from({length:10},(_,x)=>`<option ${session.ratings[idx+'-'+k]===String(x)?'selected':''}>${x}</option>`).join('')}</select> <b>${criteria[c][0]}</b> · ${criteria[c][1]}</label></p>`).join('')}</details>`
}
function rate(i,k,v){session.ratings[i+'-'+k]=v;saveAttempt();ratings()}
function ratings(){
 const r=[0,1,2].map(i=>{let a=[0,1,2,3].map(k=>session.ratings[i+'-'+k]);return a.every(Boolean)?a.reduce((s,n)=>s+Number(n),0)/4:null})
 el('rating').textContent='Điểm tự đánh giá · Writing '+(r[0]!=null&&r[1]!=null?(Math.round((r[0]+2*r[1])*2/3)/2).toFixed(1):'—')+' · Speaking '+(r[2]!=null?(Math.round(r[2]*2)/2).toFixed(1):'—')+'  (Writing tính Task 2 gấp đôi Task 1)'
}
function examMisses(si){
 const misses=[]
 for(const k of si==null?[0,1]:[si]){
  const answers=session.answers[k]
  tests[examId].sections[k].blocks.forEach((b,j)=>b.qs.forEach((q,n)=>{
   if(!correct(q,answers[b.start+n]))misses.push({t:examId,si:k,b,j,q})
  }))
 }
 return misses
}
function retryExamMisses(si){
 beginRemediation(examMisses(si),'report()')
}
function reviewListenLink(button,toAudio){
 const group=button.closest('details.panel')
 if(toAudio){
  const row=button.closest('.review')
  group.dataset.returnQuestion=row.dataset.proofQ
  group.querySelector('.audioReturn').textContent='Trở lại '+'câu '+row.dataset.question+' ↓'
 }
 const target=toAudio?group.querySelector('audio'):group.querySelector('[data-proof-q="'+group.dataset.returnQuestion+'"]')||group.querySelector('.review')
 target?.focus({preventScroll:true})
 target?.scrollIntoView({block:'start'})
}
function review(si,wrongOnly=false){
 el('review')?.querySelectorAll('audio').forEach(a=>a.pause())
 examCoach(si)
 const s=tests[examId].sections[si],a=session.answers[si]
 let out=s.blocks.map((b,j)=>{
 const qs=b.qs.map((q,n)=>{
 let k=b.start+n,v=a[k]||'',ok=correct(q,v)
 if(wrongOnly&&ok)return ''
 const title=b.body?.split('\n',1)[0]
 const scoped=(title==='Notice — Staff entrance'?'Staff entrance':title)+' '+q.p
 const reviewPrompt=reviewedChoices.has(scoped)?scoped:q.p
 const entry=reviewedChoices.get(reviewPrompt)
 const explanation=entry?.[0]===q.a&&entry?.[4]||q.e
 return `<div tabindex="-1" data-question="${k+1}" data-proof-block="${j}" data-proof-q="${n}" class="review ${si>=2?'':ok?'good':'bad'}"><b>${si<2?(ok?'✓ Đúng · ':'✗ Sai · '):''}${si<2?'Câu '+(k+1+(isToe(examId)&&si===1?100:0)):si===2?'Task '+(k+1):'Part '+(k+1)} · ${q.p}</b><p>${si<2?'Bạn chọn':si===2?'Bài viết ('+wordCount(v)+' từ)':'Ghi chú'} — ${si<2&&v&&q.o.includes(v)?letters[q.o.indexOf(v)]+'. ':''}${escapeText(v)||'Để trống'}</p>${si<2?'<b class="answerRight">Đáp án · '+(q.o.length?letters[q.o.indexOf(q.a)]+'. ':'')+q.a+'</b>':''}${si<2?answerContext(reviewPrompt,q.a):""}<p>${si<2?answerReason(reviewPrompt,q.a,explanation):q.e}</p>${si<2?answerDetail(q.p,q.a,v,b.audio,explanation,!ok&&!q.o.length)+choiceReview(reviewPrompt,q.a,q.o,v):''}${b.audio?'<button class="link audioReturn" onclick="reviewListenLink(this,true)">↑ Về bài nghe và lời thoại</button>':''}</div>`
 }).join('')
 return qs?`<details class="panel"><summary>${si===2?'Task':'Part'} ${b.part} ${si<2?' · Câu '+(b.start+1+(isToe(examId)&&si===1?100:0))+'–'+(b.start+b.qs.length+(isToe(examId)&&si===1?100:0))+' · Đúng '+b.qs.filter((q,n)=>correct(q,a[b.start+n])).length+'/'+b.qs.length:''}</summary>${b.origin?'<p>Nguồn · '+escapeText(b.origin)+'</p>':''}${si<2?resultMarks(b.qs,b.qs.filter((q,n)=>!correct(q,a[b.start+n])),b.start+(isToe(examId)&&si===1?100:0)):''}${stimulus(b,si)}${b.audio?'<audio controls aria-label="Nghe lại nhóm câu" preload="none" src="audio/'+(b.scene?'photo-':'')+(b.recording||examId+'-'+j)+'.mp3"></audio><button class="link audioReturn" onclick="reviewListenLink(this,false)">Xem giải thích ↓</button>'+spokenBlock(b.audio):''}${qs}</details>`:''
 }).join('')
 visit(examPath()+'/ket-qua/'+s.name.toLowerCase()+(wrongOnly?'/cau-sai':''),'Kết quả · '+tests[examId].name)
 el('review').innerHTML='<h3>'+s.name+'</h3>'+(si<2&&typeof lingoFeatures!=='undefined'?lingoFeatures.examWeaknessHTML(examId,si):'')+(si<2?`<button class="link" onclick="review(${si},${!wrongOnly})">${wrongOnly?'Hiện tất cả':'Chỉ xem câu sai và bỏ trống'}</button>`:'')+(si<2&&out&&examMisses(si).length?btn('Làm lại câu sai phần này','retryExamMisses('+si+')'):'')+(out||'<p>Không có câu sai.</p>')
 for(const audio of el('review').querySelectorAll('audio')){
  const group=audio.closest('details.panel')
  group.addEventListener('toggle',()=>{if(!group.open)audio.pause()})
 }
 el('review').querySelectorAll('.review[data-question]').forEach(row=>{
  const index=Number(row.dataset.question)-1
  const question=s.blocks[row.dataset.proofBlock].qs[row.dataset.proofQ]
  const tools=document.createElement('div')
  tools.className='filters'
  const elapsed=session.times?.[si+'-'+index]
  if(elapsed>0){
   const duration=document.createElement('small')
   duration.textContent='Thời gian ghi nhận · '+Math.round(elapsed/1000)+' giây'
   tools.append(duration)
  }
  const label=tests[examId].name+' · '+s.name+' · '+(index+1+(si===1&&isToe(examId)?100:0))
  const key=label+' · '+question.p
  const note=document.createElement('button')
  note.textContent=desk.data.quizNotes?.[key]?'Xem ghi chú':'Ghi chú'
  note.onclick=()=>{
   const text=prompt('Ghi chú riêng cho '+label,desk.data.quizNotes?.[key]||'')
   if(text?.trim()){
    ;(desk.data.quizNotes??={})[key]=text.trim().slice(0,1500)
    desk.save();note.textContent='Xem ghi chú'
   }
  }
  const issue=document.createElement('button')
  issue.textContent='Báo lỗi'
  issue.onclick=()=>{
   const text=prompt('Mô tả lỗi để lưu trên thiết bị. Bạn có thể xuất danh sách trong Không gian cá nhân.')
   if(text?.trim()){
    ;(desk.data.issues??=[]).push({date:dayKey(),path:location.hash,note:text.trim().slice(0,1500),question:key})
    desk.save();issue.textContent='Đã lưu báo lỗi';issue.disabled=true
   }
  }
  tools.append(note,issue)
  row.append(tools)
 })
 if(si===1)el('review').querySelectorAll('[data-proof-block]').forEach(row=>{
  const b=s.blocks[row.dataset.proofBlock],n=+row.dataset.proofQ
  if(b.body)addProof(row.closest('details.panel').querySelector('article'),row,{...b.qs[n],gap:n+1})
 })
}
// Use the same block indices for reports and targeted retries, even for mixed papers.
function examGroups(){
 const groups=[]
 tests[examId].sections.slice(0,2).forEach((s,si)=>{
  const byPart=new Map()
  s.blocks.forEach((b,j)=>{
   const label=s.name+' · '+(b.part?(si===1&&!isToe(examId)?'Bài ':'Part ')+b.part:'Nhóm '+(j+1))
   if(!byPart.has(label))byPart.set(label,{label,si,items:[],wrong:[],empty:[],ms:0,tracked:0})
   const row=byPart.get(label)
   b.qs.forEach((q,n)=>{
    const k=b.start+n,answer=session.answers[si]?.[k],ms=session.times?.[si+'-'+k]
    const item={t:examId,si,b,j,q}
    row.items.push(item)
    if(!String(answer??'').trim())row.empty.push(item)
    else if(!correct(q,answer))row.wrong.push(item)
    if(ms>0){row.ms+=ms;row.tracked++}
   })
  })
  groups.push(...byPart.values())
 })
 return groups
}
function retryGroup(index,mode){
 const group=examGroups()[index]
 const items=mode==='miss'?[...group.wrong,...group.empty]:group.items
 beginRemediation(items,'report()')
 if(mode!=='miss')main.querySelector('h3').textContent=group.label
}
function groupSummary(){
 const groups=examGroups()
 const rate=g=>(g.empty.length+g.wrong.length)/g.items.length
 const weak=groups.slice().sort((a,b)=>rate(b)-rate(a))[0]
 return (weak&&rate(weak)?'<div class="filters"><button id="weakDrill" onclick="retryGroup('+groups.indexOf(weak)+',&quot;miss&quot;)">Ôn '+safe(weak.label)+' · '+(weak.empty.length+weak.wrong.length)+' câu cần xem lại</button></div>':'')+
 '<details id="sectionBreakdown"><summary>Phân tích từng phần và luyện lại</summary>'+
 (weak&&rate(weak)?'<p>Ưu tiên '+safe(weak.label)+' vì có tỷ lệ sai và bỏ trống cao nhất.</p>':'')+
 '<p>Thời gian là tổng thời gian ghi nhận khi chọn câu, có thể bao gồm lúc đọc đề hoặc rời trang. Luyện lại không thay đổi điểm đã nộp.</p>'+
 groups.map((g,i)=>{
  const n=g.items.length,bad=g.wrong.length,skip=g.empty.length
  return '<section class="panel"><b>'+safe(g.label)+'</b><p>Đúng '+(n-bad-skip)+'/'+n+' · Sai '+bad+' · Trống '+skip+
  (g.tracked?'<br>Đã ghi nhận '+Math.round(g.ms/1000)+' giây trên '+g.tracked+' câu.':'')+'</p>'+
  (skip&&session.timedOut?.[g.si]?'<p>Phần này hết giờ khi còn câu trống. Hãy thử làm các câu đó trước.</p>':'')+
  '<div class="filters">'+(skip+bad?'<button onclick="retryGroup('+i+',\'miss\')">Ôn '+(skip+bad)+' câu sai và trống</button>':'')+
  '<button onclick="retryGroup('+i+')">Luyện cả phần</button></div></section>'
 }).join('')+'</details>'
}
function report(part,group){
 const t=tests[examId]
 render(back('examHome()','Phòng thi')+heading('Kết quả · '+t.name)+`<div class="panel"><h3>${summary(examId,session)}</h3><small>Điểm thô · Đúng 1 điểm mỗi câu, không trừ điểm sai</small>${typeof scoreDetails==='function'?scoreDetails(examId,session)+(isToe(examId)?'':bandTool()):''}${!isToe(examId)?'<details><summary>Mốc điểm IELTS tham khảo</summary><table><tr><td>Band</td><td>5</td><td>6</td><td>7</td><td>8</td></tr><tr><td>Listening</td><td>16</td><td>23</td><td>30</td><td>35</td></tr><tr><td>Academic Reading</td><td>15</td><td>23</td><td>30</td><td>35</td></tr></table><p>Số câu đúng trung bình trên 40 câu theo '+source(14)+'. Ngưỡng thay đổi theo từng đề. Đề mô phỏng chưa được hiệu chuẩn nên chỉ dùng để tham khảo.</p></details>':''}</div>
 ${!isToe(examId)?[0,1,2].map(rubric).join('')+'<b id="rating"></b>':''}
 ${groupSummary()}
 ${examMisses().length?btn('Làm lại câu sai và bỏ trống ('+examMisses().length+')','retryExamMisses()'):''}
 <div class="filters">${t.sections.map((s,i)=>`<button onclick="review(${i})">Giải thích · ${s.name}</button>`).join('')}</div><div id="combinedAI"></div><div id="examCoach"></div><div id="review"></div>
 ${btn('Thi lại','retryExam()')}`)
 if(!isToe(examId)){ratings();combinedAI()}
 review(!part&&!isToe(examId)?2:Math.max(0,t.sections.findIndex(s=>s.name.toLowerCase()===part)),group==="cau-sai")
}
function retryExam(){
 if(confirm('Lần thi mới sẽ thay kết quả cũ khi bạn bắt đầu. Tiếp tục?'))openExam(examId,true)
}

const schoolPapers=Array.from({length:10},(_,i)=>({year:2026-i}))
const independentSheets={9013:{name:'THPT · Đề độc lập 13',key:'BACDCDABACBDBDACCDBAACDBBADCDACBCDBADBCA',items:[
 [
  "#",
  [
   "which of",
   "what",
   "that",
   "where"
  ],
  "What vừa mở câu hỏi gián tiếp vừa làm chủ ngữ của happens. Where chỉ nơi chốn nên vẫn thiếu chủ ngữ.",
  "Read the advertisement and choose the best option for blanks 1–6.\nBE A RADIO HOST FOR A DAY\nEver wondered (1) ___ happens behind the studio door? Join our Saturday workshop, (2) ___ is open to everyone aged fifteen and over. Work in pairs to prepare a short interview (3) ___ a local athlete. Our producers will help you (4) ___ confidence in front of a microphone. All equipment is provided free of (5) ___. To reserve your place, complete the form (6) ___ to this email."
 ],
 [
  "#",
  [
   "which",
   "that",
   "whose",
   "where"
  ],
  "Mệnh đề sau dấu phẩy bổ sung thông tin về workshop và cần chủ ngữ. Which thay cho sự vật, that không dùng trong mệnh đề không xác định.",
  null
 ],
 [
  "#",
  [
   "by",
   "under",
   "with",
   "among"
  ],
  "An interview with someone là cuộc phỏng vấn với ai. By sẽ chỉ người thực hiện thay vì khách mời.",
  null
 ],
 [
  "#",
  [
   "gained",
   "gaining",
   "gains",
   "gain"
  ],
  "Help someone do something dùng nguyên mẫu. Gain confidence nghĩa là trở nên tự tin khi nói trước mic.",
  null
 ],
 [
  "#",
  [
   "price",
   "value",
   "charge",
   "fare"
  ],
  "Free of charge là miễn phí. Fare là tiền đi lại và không tạo thành cụm này.",
  null
 ],
 [
  "#",
  [
   "attaching",
   "attaches",
   "attach",
   "attached"
  ],
  "Form là thứ được đính kèm. Rút gọn which is attached to thành attached to.",
  null
 ],
 [
  "#",
  [
   "amount",
   "number",
   "few",
   "many"
  ],
  "Plastic chỉ vật liệu không đếm được nên dùng a large amount of. Number cần danh từ số nhiều đếm được.",
  "Choose the best option for blanks 7–12.\nKEEP THE CANAL CLEAN\nEvery year a large (7) ___ of plastic ends up in our canal. Join us this weekend to make a (8) ___. Bring thick gloves to protect your hands (9) ___ sharp objects. Children must be accompanied by (10) ___ adult. If you come across broken glass, avoid (11) ___ it yourself. Call a team leader (12) ___."
 ],
 [
  "#",
  [
   "changeable",
   "difference",
   "different",
   "differ"
  ],
  "Make a difference là tạo thay đổi tích cực. Sau a cần danh từ, không dùng tính từ different.",
  null
 ],
 [
  "#",
  [
   "from",
   "into",
   "through",
   "among"
  ],
  "Protect A from B là bảo vệ A khỏi B. Ở đây găng tay bảo vệ tay khỏi vật sắc.",
  null
 ],
 [
  "#",
  [
   "a",
   "many",
   "an",
   "several"
  ],
  "Adult bắt đầu bằng nguyên âm và ở số ít nên dùng an. Many và several đòi hỏi số nhiều.",
  null
 ],
 [
  "#",
  [
   "to touch",
   "touching",
   "touch",
   "touched"
  ],
  "Avoid đi với V-ing, nghĩa là tránh chạm vào kính vỡ để bảo đảm an toàn.",
  null
 ],
 [
  "#",
  [
   "too",
   "also",
   "likewise",
   "instead"
  ],
  "Không tự chạm mà gọi trưởng nhóm thay thế nên dùng instead. Too mang ý làm thêm cả hai.",
  null
 ],
 [
  "^a. Lan: Only if you promise to water them.~b. Lan: I'm going away for a week.~c. Tom: Would you like me to look after your plants?",
  [
   "c-b-a",
   "b-c-a",
   "a-c-b",
   "b-a-c"
  ],
  "Lan báo đi vắng, Tom đề nghị chăm cây rồi Lan nêu điều kiện. Them ở a thay cho plants.",
  null
 ],
 [
  "^a. Jo: Yes, but you need to change at Park Street.~b. Kim: Thanks. I'll buy a day pass then.~c. Kim: Does this bus go to the zoo?~d. Jo: No, the same pass covers both buses.~e. Kim: Do I need a second ticket there?",
  [
   "c-d-a-e-b",
   "e-a-c-d-b",
   "a-e-d-b-c",
   "c-a-e-d-b"
  ],
  "Câu c hỏi tuyến, a nói chuyển xe. There chỉ nơi chuyển nên e theo sau a. D trả lời về vé trước quyết định mua ở b.",
  null
 ],
 [
  "^a. Could you please send me a copy?~b. Dear Professor Hall,~c. Thank you for your help. Best wishes, Chi~d. I missed yesterday's lecture because I was ill.~e. I heard that you handed out a reading list at the end.",
  [
   "b-d-e-a-c",
   "b-a-e-d-c",
   "b-d-a-e-c",
   "b-e-c-d-a"
  ],
  "Lời chào trước, sau đó giải thích nghỉ ốm và nhắc danh sách đọc. A copy cần đối tượng reading list đã nêu trước.",
  null
 ],
 [
  "^a. Once the water boiled, I added the leaves.~b. I began by filling the kettle.~c. Finally, I strained the tea into two cups.~d. I then let them steep for three minutes.",
  [
   "a-b-d-c",
   "b-d-a-c",
   "b-a-d-c",
   "c-b-a-d"
  ],
  "Đổ nước rồi đun sôi, thêm lá, ngâm và lọc. Them chỉ leaves nên d phải theo sau a.",
  null
 ],
 [
  "^a. This made it hard for commuters to cycle safely.~b. Since then, the number of cyclists has doubled.~c. Until last year, buses and bikes shared a narrow lane.~d. In response, the council built a separate cycle track.",
  [
   "c-d-b-a",
   "d-c-a-b",
   "c-a-d-b",
   "a-b-c-d"
  ],
  "This chỉ tình trạng dùng chung làn hẹp. In response đưa giải pháp rồi Since then giới thiệu kết quả sau khi tách làn.",
  null
 ],
 [
  "#",
  [
   "the path had no shops",
   "fruit was always cheap",
   "baskets were made of bamboo",
   "farmers faced a difficult journey to market"
  ],
  "Them ở câu sau cần người vận chuyển trái cây làm tiền ngữ. Chỉ farmers đáp ứng cả ngữ pháp và nội dung.",
  "Choose the best option for blanks 18–22.\nIn a mountain village, (18) ___. Carrying heavy baskets down the steep path left them little time to sell their fruit. A group of students, (19) ___, decided to help.\nThey built a cable system using old bicycle parts. (20) ___. As a full basket travelled downhill, its weight pulled an empty one back up. The first test, however, ended with bruised peaches because the basket moved too quickly.\n(21) ___, the students fitted a brake. The farmers can now control the speed themselves, (22) ___."
 ],
 [
  "#",
  [
   "which had visited the area",
   "who were visiting the area",
   "whose visited the area",
   "whom visiting the area"
  ],
  "Students chỉ người, cần chủ ngữ của were visiting nên chọn who. Whose cần danh từ đi sau.",
  null
 ],
 [
  "#",
  [
   "It needed no electricity to operate",
   "It had to be powered by diesel",
   "It carried passengers only",
   "It required a new road"
  ],
  "Câu sau giải thích dùng trọng lượng giỏ đầy kéo giỏ rỗng lên. Đây là cơ chế vận hành không cần điện.",
  null
 ],
 [
  "#",
  [
   "To prevent further damage",
   "Having abandoned the project",
   "Despite refusing to change anything",
   "To increase the speed still further"
  ],
  "Quả bị dập do chạy nhanh nên lắp phanh nhằm ngăn hư hại thêm. Tăng tốc trái mục đích.",
  null
 ],
 [
  "#",
  [
   "who keep the road empty",
   "whose fruit remain intact",
   "which helps keep the fruit intact",
   "that helping the fruit"
  ],
  "Which thay cho cả ý tự điều chỉnh tốc độ, theo sau là helps số ít. Intact nghĩa là nguyên vẹn.",
  null
 ],
 [
  "Why did children move to the courtyard?",
  [
   "The school bought new ropes",
   "Football was banned",
   "The kitchen closed",
   "Their field was flooded"
  ],
  "Đoạn 1 nêu flooding khiến sân chơi cũ không dùng được. Dây nhảy mới là ý tưởng về sau.",
  "When a primary school in Lowfield lost its playing field to flooding, pupils began spending breaks in a paved courtyard. Teachers expected more arguments over the limited space. Instead, they noticed that many children simply stood against the wall and watched a small group play football.\nOne pupil suggested lending out skipping ropes. The head teacher liked the idea but asked the class to observe the yard for a week before buying anything. They drew maps showing where children gathered and recorded how long each game lasted. The maps revealed a quiet corner beside the kitchens that nobody used because the ground there was often wet.\nA leaking pipe was responsible. Once a plumber had fixed it, pupils marked out a winding track in chalk and invented a game in which players moved bottle tops along it with a flick of the finger. Even children who disliked running joined in. The school spent less on repairs than it would have spent on ropes.\nThe playing field reopened in spring. To the teachers' surprise, the courtyard remained popular. A cupboard now holds a supply of chalk, and each Friday a different class designs a new track. The original maps hang by the door as a reminder of how the game began."
 ],
 [
  "What did teachers expect initially?",
  [
   "Fewer pupils",
   "More disputes",
   "Longer breaks",
   "Better attendance"
  ],
  "More arguments over the limited space nghĩa là dự đoán nhiều tranh cãi vì chật, không phải điều thực sự xảy ra.",
  null
 ],
 [
  "What did teachers notice by the wall?",
  [
   "Children drawing maps",
   "Children watching football",
   "Teachers fixing a pipe",
   "Players skipping rope"
  ],
  "Đoạn 1 nói nhiều trẻ đứng xem nhóm nhỏ chơi bóng. Việc vẽ sơ đồ diễn ra ở đoạn 2.",
  null
 ],
 [
  "What did pupils do before any purchase?",
  [
   "Studied use of the space",
   "Ordered chalk",
   "Bought ropes",
   "Closed the kitchens"
  ],
  "Hiệu trưởng yêu cầu quan sát một tuần, vẽ sơ đồ và ghi thời lượng trước khi mua gì.",
  null
 ],
 [
  "What does “it” after “fixed” refer to?",
  [
   "The map",
   "The kitchen",
   "The field",
   "The pipe"
  ],
  "Đầu đoạn 3 nêu ống rò là nguyên nhân. Thợ ống nước sửa ống chứ không sửa sân ngập.",
  null
 ],
 [
  "What did players move along the track?",
  [
   "Footballs",
   "Coins",
   "Bottle tops",
   "Ropes"
  ],
  "Đoạn 3 mô tả dùng ngón tay búng nắp chai. Phấn chỉ dùng vẽ đường.",
  null
 ],
 [
  "Which statement about costs is correct?",
  [
   "Ropes were bought at a discount",
   "Chalk cost more than the field",
   "Repairs exceeded the proposed purchase",
   "Repairs cost less than buying ropes"
  ],
  "Less than it would have spent so sánh chi phí sửa thực tế với tiền mua dây giả định.",
  null
 ],
 [
  "What happens on Fridays?",
  [
   "A class draws a new course",
   "The field closes",
   "The maps are sold",
   "A plumber visits"
  ],
  "Cuối đoạn 4 cho biết mỗi thứ Sáu một lớp thiết kế đường mới. Sơ đồ gốc vẫn treo ở cửa.",
  null
 ],
 [
  "What is the main purpose of the passage?",
  [
   "To argue that gardens need care",
   "To advertise cleaning equipment",
   "To describe how a plant survey evolved",
   "To teach pavement repairs"
  ],
  "Bài lần lượt trình bày vấn đề lấy mẫu, đổi phương pháp và thử nghiệm tiếp theo. Máy quét chỉ là một yếu tố.",
  "The first time botanist Rosa Hill asked residents to send her photographs of weeds, most replies came with apologies. People assumed she wanted evidence of neglected gardens. In fact, Hill was interested in plants growing in the narrow gaps between paving stones and the walls of buildings. Such places rarely appeared in the city's official surveys of green space.\nHer original plan was to compare the number of species on different streets. A photograph alone, however, could be misleading. A street with forty pictures might have forty interesting plants or just one particularly enthusiastic photographer. Hill needed a way to measure the effort behind each record.\n[I] She asked volunteers to walk for exactly ten minutes and photograph every species they encountered. [II] Some walked briskly while others stopped frequently to examine tiny leaves. [III] Hill therefore replaced the time limit with a fixed distance of fifty metres. [IV] Participants also submitted a photograph of the entire stretch, even when they found nothing.\nThe revised survey produced an unexpected pattern. Streets swept by hand supported more species than those cleaned by machines. One newspaper promptly called for an end to mechanical sweeping. Hill was more cautious. The older districts, where the streets were too narrow for large machines, also had more cracks in their paving. These offered seeds somewhere to settle regardless of the cleaning method.\nTo separate the two effects, the city agreed to change the cleaning method on alternate sections of a single long street while leaving the paving untouched. Volunteers will revisit these sections next autumn. Meanwhile, several have begun sending Hill photographs of insects visiting the flowers. What started as a project about overlooked plants may yet tell the city something about its smallest animal residents."
 ],
 [
  "Why did residents apologise?",
  [
   "They had lost photographs",
   "They thought their gardens were being judged",
   "They were late",
   "They damaged the pavement"
  ],
  "Đoạn 1 nói người dân tưởng Hill tìm bằng chứng vườn bị bỏ bê nên mới xin lỗi.",
  null
 ],
 [
  "Which sites interested Hill?",
  [
   "Private greenhouses",
   "City parks",
   "Gaps beside buildings",
   "School gardens"
  ],
  "Narrow gaps between paving stones and walls chỉ các khe sát công trình, vốn ít xuất hiện trong khảo sát chính thức.",
  null
 ],
 [
  "Why could a large photo count be misleading?",
  [
   "All cameras recorded incorrect dates",
   "Most photographs were blurred",
   "Plants grew only at night",
   "One person might submit many pictures"
  ],
  "Đoạn 2 đối chiếu 40 cây với một người chụp nhiệt tình. Nhiều ảnh chưa chắc nhiều loài.",
  null
 ],
 [
  "Where in paragraph 3 does “Even this rule failed to make the walks comparable.” fit?",
  [
   "[I]",
   "[II]",
   "[III]",
   "[IV]"
  ],
  "This rule cần đứng sau quy định mười phút và trước ví dụ tốc độ đi khác nhau giải thích vì sao quy định chưa hiệu quả.",
  null
 ],
 [
  "What replaced the ten-minute rule?",
  [
   "A set length of street",
   "A limit of ten pictures",
   "A compulsory partner",
   "A new type of camera"
  ],
  "Đoạn 3 nói fixed distance of fifty metres, chuẩn hóa chiều dài thay cho thời gian.",
  null
 ],
 [
  "What did volunteers submit even on empty stretches?",
  [
   "A list of insects",
   "A sample of soil",
   "A written apology",
   "An overall photograph"
  ],
  "Even when they found nothing vẫn phải chụp toàn cảnh đoạn đường, giúp ghi nhận cả nơi không có cây.",
  null
 ],
 [
  "What does “These” in paragraph 4 refer to?",
  [
   "Machines",
   "Cracks",
   "Newspapers",
   "District offices"
  ],
  "Cracks là các khe tạo nơi hạt bám. Máy móc không phù hợp với mô tả nơi hạt định cư.",
  null
 ],
 [
  "Why did Hill hesitate to support the newspaper?",
  [
   "She owned a cleaning company",
   "No street was swept by hand",
   "Paving condition could also explain the pattern",
   "Her volunteers refused to return"
  ],
  "Khu cũ vừa quét tay vừa nhiều khe, nên chưa tách được ảnh hưởng của cách quét khỏi tình trạng mặt đường.",
  null
 ],
 [
  "What is the aim of the new trial?",
  [
   "To vary cleaning while keeping paving unchanged",
   "To eliminate all street flowers",
   "To compare two cities",
   "To count only insects"
  ],
  "Đoạn cuối thay cách vệ sinh xen kẽ và giữ nguyên mặt đường để kiểm tra riêng tác động của cách quét.",
  null
 ]
]},9012:{name:'THPT · Đề độc lập 12',key:'DABCBDACBCADCDABADBCACDBBDCAABCDDBACBCAD',items:[
 [
  "#",
  [
   "leading",
   "leads",
   "lead",
   "led"
  ],
  "Workshop được Kim hướng dẫn. Rút gọn which is led by thành led by, không dùng leading vì buổi học không phải người hướng dẫn.",
  "Read the advertisement and choose the best option for each blank from 1 to 6.\nPRINT YOUR OWN POSTCARDS\nJoin us for a workshop (1) ___ by local artist Kim Lee. No previous experience is (2) ___. Kim will show you how (3) ___ a design onto a block before you roll on the ink. Bring a photo of a place (4) ___ means something to you. We supply everything else, (5) ___ envelopes. Places are limited, so book (6) ___ to avoid disappointment."
 ],
 [
  "#",
  [
   "necessary",
   "necessarily",
   "necessity",
   "necessitate"
  ],
  "Sau is cần tính từ necessary nghĩa là cần thiết. No previous experience is necessary nghĩa là người mới cũng tham gia được.",
  null
 ],
 [
  "#",
  [
   "transferring",
   "to transfer",
   "transfer",
   "transferred"
  ],
  "Show someone how to do something là chỉ ai cách làm gì. Ở đây Kim chỉ cách chuyển hình lên bản in.",
  null
 ],
 [
  "#",
  [
   "where",
   "whose",
   "that",
   "whom"
  ],
  "Thiếu chủ ngữ của means. That thay cho place, còn where chỉ nơi chốn và không làm chủ ngữ.",
  null
 ],
 [
  "#",
  [
   "included",
   "including",
   "includes",
   "include"
  ],
  "Including đứng trước danh từ để bổ sung một ví dụ trong những thứ được cung cấp, kể cả phong bì.",
  null
 ],
 [
  "#",
  [
   "earlier than",
   "earliness",
   "earliest of",
   "early"
  ],
  "Early bổ nghĩa cho book, nghĩa là đặt sớm vì số chỗ có hạn. Không có đối tượng so sánh sau than.",
  null
 ],
 [
  "#",
  [
   "on",
   "at",
   "to",
   "with"
  ],
  "Keep a phone on silent là để điện thoại ở chế độ im lặng. On chỉ chế độ máy đang dùng.",
  "Read the leaflet and choose the best option for each blank from 7 to 12.\nA QUIETER JOURNEY\nOn the night coach, keep your phone (7) ___ silent. If you need to (8) ___ a call, please wait until the next stop. Use headphones (9) ___ playing music through a speaker. A small reading light is fitted above (10) ___ seat. Please switch it off as soon as you finish (11) ___. Your fellow passengers will appreciate your (12) ___."
 ],
 [
  "#",
  [
   "do",
   "build",
   "make",
   "put"
  ],
  "Make a call là gọi điện. Do không kết hợp với a call theo nghĩa thực hiện cuộc gọi.",
  null
 ],
 [
  "#",
  [
   "despite",
   "instead of",
   "because",
   "although"
  ],
  "Tai nghe là phương án thay cho loa. Instead of đi với playing, còn although phải dẫn mệnh đề trong cấu trúc thông thường.",
  null
 ],
 [
  "#",
  [
   "many",
   "both",
   "each",
   "several"
  ],
  "Seat ở số ít vì mỗi ghế có một đèn. Many, both và several đều cần danh từ đếm được số nhiều.",
  null
 ],
 [
  "#",
  [
   "reading",
   "to read",
   "read",
   "to reading"
  ],
  "Finish theo sau bằng V-ing. Finish reading là đọc xong, lúc cần tắt đèn.",
  null
 ],
 [
  "#",
  [
   "consider",
   "considerate",
   "considerately",
   "consideration"
  ],
  "Your cần danh từ làm trung tâm. Consideration ở đây là sự quan tâm đến người cùng xe, không phải tính từ considerate.",
  null
 ],
 [
  "^a. Vy: In that case, could I have two for Friday?~b. An: Sorry, only Friday tickets are left.~c. Vy: Do you have any seats for Saturday?",
  [
   "a-c-b",
   "b-a-c",
   "c-b-a",
   "c-a-b"
  ],
  "Vy hỏi vé thứ Bảy, An nói chỉ còn thứ Sáu. In that case cho biết Vy đổi ý sau khi nghe An.",
  null
 ],
 [
  "^a. Jay: About twenty minutes on foot.~b. May: How far is it from here?~c. May: Great, let's walk then.~d. Jay: At the old mill, across the river.~e. May: Where are they holding the exhibition?",
  [
   "e-a-b-d-c",
   "b-d-e-a-c",
   "d-a-e-b-c",
   "e-d-b-a-c"
  ],
  "Câu hỏi where cần địa điểm ở d. Biết địa điểm mới hỏi khoảng cách ở b, thời gian đi bộ ở a dẫn đến quyết định ở c.",
  null
 ],
 [
  "^a. I would therefore be grateful for a replacement.~b. Dear Sir or Madam,~c. Yours faithfully, Linh~d. I am writing about the lamp I received yesterday.~e. Although the box was intact, the shade was cracked.",
  [
   "b-d-e-a-c",
   "b-a-e-d-c",
   "b-e-a-d-c",
   "b-d-a-e-c"
  ],
  "Sau lời chào là lý do viết thư và mô tả chụp đèn bị nứt. Therefore nối lỗi sản phẩm với yêu cầu đổi trước lời kết.",
  null
 ],
 [
  "^a. Once it was dry, I painted the frame blue.~b. Finally, I put the glass back in.~c. I first removed the glass from the old frame.~d. Then I washed the bare wood.",
  [
   "d-a-c-b",
   "c-d-a-b",
   "c-a-d-b",
   "a-b-c-d"
  ],
  "Tháo kính để lộ gỗ rồi rửa. Dry chỉ trạng thái sau khi rửa, còn back in cho biết lắp lại kính ở bước cuối.",
  null
 ],
 [
  "^a. This shortage forced the bakery to cut production.~b. Within a week, normal service had resumed.~c. Heavy snow blocked the only flour delivery route.~d. Fortunately, a nearby mill agreed to supply flour.",
  [
   "c-a-d-b",
   "a-c-d-b",
   "c-d-b-a",
   "d-b-a-c"
  ],
  "Tuyết chặn đường gây thiếu bột, this shortage nhắc lại hậu quả đó. Nhà máy gần đó cung cấp bột giúp khôi phục sản xuất.",
  null
 ],
 [
  "#",
  [
   "the doors were left open",
   "a later closing time was chosen",
   "an extra hour was added",
   "the librarian extended opening hours"
  ],
  "Chủ thể có ý định tiếp cận học sinh trong Hoping phải là người thủ thư. Cửa hay giờ đóng cửa không thể có mong muốn này.",
  "Choose the best option for each blank from 18 to 22.\nAt a school on the coast, the library used to close before the last ferry arrived. Hoping to reach pupils from the islands, (18) ___. The first evening attracted just two children, (19) ___.\nThe librarian interviewed parents at the pier. (20) ___. By the time children reached the library, they had only ten minutes before the return sailing. The librarian arranged for boxes of books to travel on the ferry instead.\nEach box contains a list (21) ___. By ticking a title, children can request it for the following trip. Six months later, (22) ___, even though the library has returned to its old hours."
 ],
 [
  "#",
  [
   "both of which lived nearby",
   "both of whom lived nearby",
   "both of them lived nearby",
   "whose both lived nearby"
  ],
  "Hai em đều sống gần đó. Sau giới từ of dùng whom để chỉ người. Them sẽ tạo hai mệnh đề độc lập chỉ nối bằng dấu phẩy.",
  null
 ],
 [
  "#",
  [
   "Her books had no illustrations",
   "The island had no children left",
   "Their answers revealed a problem with the timetable",
   "The interviews proved that every child owned a boat"
  ],
  "Câu sau nói chỉ còn mười phút trước chuyến về, giải thích vấn đề lịch phà mà phụ huynh nêu. Không có dữ kiện về tranh hay thuyền riêng.",
  null
 ],
 [
  "#",
  [
   "of other books available to borrow",
   "which borrowing other books",
   "where other books available",
   "other books are borrowing"
  ],
  "A list of là danh sách các sách khác có thể mượn. Available bổ nghĩa cho books, làm rõ vì sao trẻ có thể đánh dấu tên sách.",
  null
 ],
 [
  "#",
  [
   "the last ferry has stopped carrying anything",
   "the boxes have made requests impossible",
   "more island pupils are borrowing books than ever",
   "no books can leave the library"
  ],
  "Even though tạo tương phản giữa giờ mở cửa cũ và kết quả tích cực. Hộp sách giúp nhiều học sinh mượn hơn mà không phải đến thư viện.",
  null
 ],
 [
  "Why did the museum display a chair?",
  [
   "To sell old furniture",
   "To find a carpenter",
   "To advertise a cafe",
   "To investigate what walkers noticed"
  ],
  "Đoạn 1 nêu rõ wanted to find out which details people noticed. Người thợ chỉ xuất hiện sau triển lãm nên không phải mục tiêu ban đầu.",
  "An empty shop window in Ash Street once displayed a single chair. A handwritten label asked passers-by to draw the chair from memory when they got home. The local museum wanted to find out which details people noticed on their daily walk.\nCurator Jo Lane had expected careful drawings from art students. Instead, most entries came from delivery riders. Several had drawn a strip of tape around one leg, a repair so small that Lane herself had overlooked it.\nWhen Lane put the drawings on show, she left out the artists' names at their request. A retired carpenter visiting the display recognised the repair. He had made it years earlier for a cafe owner who could not afford a new chair. He sent Lane a photograph of the cafe on opening day.\nToday the photograph hangs beside the drawings. The chair has gone back to its owner, but the window still invites contributions. Each month a different resident lends an object and agrees to tell its story after the drawings arrive."
 ],
 [
  "Where were people asked to draw?",
  [
   "In the shop",
   "At home",
   "At a cafe",
   "In an art class"
  ],
  "Đoạn 1 có when they got home. Cửa kính là nơi quan sát, không phải nơi vẽ.",
  null
 ],
 [
  "Who submitted most drawings?",
  [
   "Art students",
   "Delivery riders",
   "Museum staff",
   "Cafe owners"
  ],
  "Đoạn 2 dùng Instead để đối lập người thực sự gửi tranh với sinh viên mỹ thuật mà Lane dự đoán.",
  null
 ],
 [
  "What does “it” in paragraph 2 refer to?",
  [
   "The street",
   "The museum",
   "The daily walk",
   "The repair"
  ],
  "It thay cho a repair, tức chỗ quấn băng ở chân ghế mà Lane không nhận ra.",
  null
 ],
 [
  "The word “overlooked” is closest in meaning to",
  [
   "decided to copy",
   "looked down on",
   "failed to notice",
   "asked about"
  ],
  "Vì chỗ sửa rất nhỏ nên Lane bỏ sót chi tiết ấy. Looked down on mang nghĩa coi thường, không hợp ngữ cảnh quan sát.",
  null
 ],
 [
  "Why were the names omitted?",
  [
   "The artists asked for privacy",
   "Lane lost the list",
   "The carpenter objected",
   "The drawings were unsigned by law"
  ],
  "At their request ở đoạn 3 nói về nguyện vọng của người vẽ, không phải yêu cầu của người thợ đến xem sau đó.",
  null
 ],
 [
  "What did the carpenter send?",
  [
   "A picture of the cafe",
   "A replacement leg",
   "A bill for repairs",
   "A sketch of the window"
  ],
  "Cuối đoạn 3 có a photograph of the cafe on opening day. Ông sửa chân ghế từ nhiều năm trước chứ không gửi chân ghế mới.",
  null
 ],
 [
  "What happens before a resident tells an object's story?",
  [
   "The object is sold",
   "People submit drawings",
   "The shop closes permanently",
   "The resident learns to draw"
  ],
  "Đoạn 4 nói after the drawings arrive. Phải nhận tranh trước rồi mới kể chuyện để không gợi ý người vẽ.",
  null
 ],
 [
  "Which title best fits the passage?",
  [
   "The cost of bottled drinks",
   "How to train for a race",
   "Beyond distance on a water map",
   "Why Bellford banned public events"
  ],
  "Cả bài phân biệt khoảng cách trên bản đồ và khả năng tiếp cận nước thực tế. Chạy bộ chỉ là bối cảnh khảo sát.",
  "When the town of Bellford installed public drinking fountains, a map showed that nearly every home was within a ten-minute walk of one. Officials considered the job finished. A running club disagreed. On long summer runs, its members still carried heavy bottles because they could never be sure of finding water.\nTo investigate, the club asked pairs of runners to follow a set route on different days. One recorded whether water flowed and the other timed the detour from the path. They also noted barriers that a person pushing a wheelchair might encounter. A fountain across a busy road could be close on paper but difficult to reach.\n[I] At first the volunteers marked every dry fountain as broken. [II] A park keeper pointed out that some were deliberately turned off during outdoor events to prevent crowds from gathering near the stage. [III] The club introduced a separate category for temporary closures. [IV] This distinction helped maintenance crews avoid unnecessary trips.\nThe findings prompted a modest change. Rather than buying more equipment, the town moved two pedestrian crossings and published the operating hours of fountains in parks. Complaints fell sharply. It would be risky, however, to credit the entire fall to these measures. The following summer was unusually cool, and fewer people went out running.\nBellford now invites walkers to repeat the survey each spring. The aim is not to produce a perfect map once and for all. A building site can block a familiar route overnight. For a map to be useful, the people responsible for it must be willing to revise it as the streets change."
 ],
 [
  "What convinced officials that the job was complete?",
  [
   "The number of runners",
   "A fall in summer temperatures",
   "An increase in complaints",
   "The apparent coverage of the fountains"
  ],
  "Đoạn 1 cho biết gần mọi nhà đều cách vòi nước dưới mười phút đi bộ trên bản đồ. Số khiếu nại giảm ở giai đoạn sau.",
  null
 ],
 [
  "Why did runners carry bottles?",
  [
   "They sold drinks along the route",
   "They needed extra weight",
   "They disliked the taste of tap water",
   "They doubted water would be available"
  ],
  "Could never be sure of finding water chỉ sự thiếu chắc chắn về nguồn nước. Không có nhận xét nào về mùi vị.",
  null
 ],
 [
  "What was timed during the survey?",
  [
   "The entire race",
   "The detour from the path",
   "The water flow",
   "The duration of events"
  ],
  "Đoạn 2 phân chia nhiệm vụ. Một người ghi có nước hay không, người kia đo thời gian đi vòng khỏi đường chạy.",
  null
 ],
 [
  "What does “They” in paragraph 2 refer to?",
  [
   "Pairs of runners",
   "Officials",
   "Road users",
   "Park keepers"
  ],
  "They nối lại hai thành viên vừa được gọi là One và the other. Người trông công viên chỉ xuất hiện ở đoạn 3.",
  null
 ],
 [
  "Which item was NOT recorded by the runners?",
  [
   "Obstacles on the way",
   "Whether water flowed",
   "The price of each fountain",
   "Time needed for a detour"
  ],
  "Ba thông tin về rào cản, nước và thời gian đều được liệt kê ở đoạn 2. Giá thiết bị không thuộc nhiệm vụ khảo sát.",
  null
 ],
 [
  "Where does this sentence fit in paragraph 3? “Clearly, a lack of water did not always signal a fault.”",
  [
   "[I]",
   "[III]",
   "[II]",
   "[IV]"
  ],
  "Sau lời giải thích của người trông công viên mới có cơ sở kết luận hết nước chưa chắc là hỏng. Kết luận này dẫn đến việc tách nhóm đóng tạm thời.",
  null
 ],
 [
  "What does “modest” in paragraph 4 suggest?",
  [
   "Extremely expensive",
   "Entirely ineffective",
   "Limited in scale",
   "Kept secret"
  ],
  "Thị trấn chỉ dời hai chỗ sang đường và đăng giờ hoạt động thay vì mua thêm thiết bị. Modest chỉ quy mô nhỏ, không đánh giá hiệu quả.",
  null
 ],
 [
  "Why does the writer mention cooler weather?",
  [
   "To offer another explanation for fewer complaints",
   "To argue that fountains should close",
   "To explain why events were cancelled",
   "To show why new equipment failed"
  ],
  "Ít người ra chạy cũng có thể khiến khiếu nại giảm. Do đó không thể quy toàn bộ kết quả cho các biện pháp của thị trấn.",
  null
 ],
 [
  "What can be inferred from the final paragraph?",
  [
   "Maps should be replaced by verbal directions",
   "Only runners can maintain maps",
   "Construction always improves access",
   "An accurate route today may be misleading tomorrow"
  ],
  "Ví dụ công trường chặn đường qua một đêm cho thấy thông tin đúng hôm nay có thể sai ngày mai. Tác giả khuyến khích cập nhật bản đồ.",
  null
 ]
]},9011:{name:'THPT · Đề độc lập 11',key:'BADCACDBDABCADBCDCABDABCCDBAADBCDBACBCAD',items:[
 [
  "#",
  [
   "record",
   "to record",
   "recording",
   "recorded"
  ],
  "Invite somebody to do something là mời ai làm gì. Sau teenagers cần to record để nêu việc thu âm kịch.",
  "Read the advertisement and choose the best option for each gap.\nMAKE YOUR FIRST RADIO PLAY\nOur drama club invites teenagers (1) ______ a short play in a professional studio. You will work in groups of five under the (2) ______ of a sound engineer. Learn how to make a door sound as if it (3) ______ in a storm, using nothing but a wooden box. The session ends with a chance to listen (4) ______ your recording. Places are limited, so early booking is strongly (5) ______. The fee includes lunch as well as a copy of (6) ______ finished play."
 ],
 [
  "#",
  [
   "guidance",
   "guide",
   "guided",
   "guides"
  ],
  "Under the guidance of nghĩa là dưới sự hướng dẫn của kỹ sư âm thanh. Guide thường chỉ người hướng dẫn chứ không chỉ sự chỉ dẫn trong cụm này.",
  null
 ],
 [
  "#",
  [
   "shaking",
   "to shake",
   "shake",
   "were shaking"
  ],
  "As if mở mệnh đề giả định sau chủ ngữ it. Were shaking mô tả tiếng cửa như đang rung dù chỉ dùng hộp gỗ.",
  null
 ],
 [
  "#",
  [
   "at",
   "on",
   "to",
   "with"
  ],
  "Listen to a recording là nghe bản ghi. Listen cần to trước đối tượng được nghe.",
  null
 ],
 [
  "#",
  [
   "recommended",
   "recommending",
   "recommend",
   "recommendation"
  ],
  "Việc đặt sớm được khuyến khích. Is strongly cần phân từ quá khứ để tạo bị động, strongly chỉ mức độ.",
  null
 ],
 [
  "#",
  [
   "yours",
   "you",
   "your",
   "yourself"
  ],
  "Finished play là cụm danh từ cần tính từ sở hữu your. Yours đứng độc lập nên không đặt trước play.",
  null
 ],
 [
  "#",
  [
   "two",
   "second",
   "double",
   "twice"
  ],
  "Twice a year là hai lần mỗi năm. Two cần thêm times để diễn đạt tần suất.",
  "Read the leaflet and choose the best option for each gap.\nBORROW A TOOL, SAVE SOME SPACE\nWhy buy a drill if you only use it (7) ______ a year? Our tool library offers dozens of items, (8) ______ ladders to sewing machines. Members can borrow up to three tools at a (9) ______. Before returning a tool, wipe it clean and check that all its parts are (10) ______. If you notice any damage, report it immediately (11) ______ the next borrower can use the equipment safely. You are responsible for any item (12) ______ in your name."
 ],
 [
  "#",
  [
   "between",
   "from",
   "among",
   "along"
  ],
  "From A to B chỉ khoảng đa dạng từ thang đến máy may. Between phải đi với and thay vì to.",
  null
 ],
 [
  "#",
  [
   "moment",
   "period",
   "date",
   "time"
  ],
  "At a time nghĩa là mỗi lần, tối đa ba dụng cụ cùng lúc. At the moment chỉ hiện tại và dùng the.",
  null
 ],
 [
  "#",
  [
   "present",
   "presence",
   "presently",
   "presentation"
  ],
  "Check that all its parts are present nghĩa là kiểm tra đủ các bộ phận. Sau are cần tính từ mang nghĩa có mặt.",
  null
 ],
 [
  "#",
  [
   "in spite of",
   "so that",
   "unless",
   "even though"
  ],
  "Báo hỏng nhằm giúp người sau dùng an toàn. So that giới thiệu mục đích có chủ ngữ và động từ.",
  null
 ],
 [
  "#",
  [
   "borrowing",
   "borrows",
   "borrowed",
   "borrow"
  ],
  "Item được mượn nên rút gọn which is borrowed thành borrowed. Borrowing sẽ khiến vật thành chủ thể đi mượn.",
  null
 ],
 [
  "^a. Nam: Thanks. I'll bring it back after lunch.~b. Kim: Of course. It's in the top drawer.~c. Nam: Could I borrow your stapler?",
  [
   "c-b-a",
   "a-c-b",
   "b-a-c",
   "c-a-b"
  ],
  "C hỏi mượn dập ghim, b đồng ý và chỉ chỗ. Sau đó Nam cảm ơn và hẹn trả ở a.",
  null
 ],
 [
  "^a. Zoe: Then let's get the cheaper ones at the back.~b. Tariq: Have you bought tickets for the concert yet?~c. Zoe: Not yet. Do you want seats near the stage?~d. Tariq: Good idea. That leaves us enough for dinner.~e. Tariq: I'd rather save some money.",
  [
   "c-b-a-e-d",
   "b-a-d-c-e",
   "e-c-d-a-b",
   "b-c-e-a-d"
  ],
  "B hỏi tình trạng mua vé. C trả lời và hỏi vị trí, e nêu ưu tiên tiết kiệm. A đề nghị ghế rẻ nên d mới nói còn tiền ăn.",
  null
 ],
 [
  "^a. I have attached a photograph showing the missing handle.~b. Best wishes, Dan~c. Dear Ms Bell, The suitcase I ordered arrived this morning.~d. Could you send a replacement before my trip on Friday?~e. Unfortunately, I found it damaged when I opened the box.",
  [
   "c-d-b-a-e",
   "c-e-a-d-b",
   "a-c-e-b-d",
   "e-a-d-c-b"
  ],
  "C mở thư giới thiệu vali, e dùng it chỉ vali. A cho bằng chứng hỏng tay cầm, d đề nghị đổi rồi b ký tên.",
  null
 ],
 [
  "^a. After the water had drained away, I spread the leaves on a towel.~b. First, I picked a handful of mint from the garden.~c. Finally, I put the dry leaves into a clean jar.~d. I rinsed the leaves in a sieve under cold water.~e. I left them there until all the moisture had gone.",
  [
   "d-b-c-a-e",
   "b-a-c-d-e",
   "b-d-a-e-c",
   "a-e-d-b-c"
  ],
  "Hái lá b, rửa trong rây d rồi chờ ráo và trải khăn a. There ở e chỉ khăn. Khi khô mới cất vào lọ c.",
  null
 ],
 [
  "^a. As a result, people often gave up before reaching the top.~b. The new resting places made the climb manageable for many more visitors.~c. The path to the castle was steep and had nowhere to sit.~d. To address this, volunteers installed benches at regular intervals.~e. A month later, the number of visitors reaching the castle had doubled.",
  [
   "c-b-d-e-a",
   "d-a-e-c-b",
   "a-c-e-b-d",
   "c-a-d-b-e"
  ],
  "C nêu đường dốc thiếu chỗ nghỉ, a là hậu quả. D lắp ghế giải quyết vấn đề, b mô tả tác dụng, e cho số liệu sau một tháng.",
  null
 ],
 [
  "#",
  [
   "the weather remained unsettled",
   "the stage was painted blue",
   "the organisers began looking for alternative venues",
   "the festival was cancelled immediately"
  ],
  "Người có thể quyết định không hủy là ban tổ chức. The organisers cũng là tiền đề của They ở câu sau.",
  "Choose the option that best completes each gap.\nWhen a storm destroyed the town's only outdoor stage, the summer festival appeared to be in danger. Rather than cancel the event, (18) ______. They asked residents to offer their front gardens as performance spaces.\nOne family, (19) ______, offered enough space for a string quartet. Other gardens could accommodate only a single musician. (20) ______. Visitors could therefore walk between performances without missing the beginning of the next one.\nThe arrangements had an unexpected benefit. People who had lived on the same street for years without speaking finally met, (21) ______. Even after the stage was rebuilt, (22) ______."
 ],
 [
  "#",
  [
   "whose house stood on a corner",
   "who house stood on a corner",
   "which lived on a corner house",
   "that their house stood on a corner"
  ],
  "Cần whose trước house để chỉ nhà thuộc gia đình. Mệnh đề bổ sung giữa hai dấu phẩy không dùng that.",
  null
 ],
 [
  "#",
  [
   "Every musician began at exactly the same moment",
   "The organisers staggered the starting times",
   "The gardens were closed to visitors",
   "The performances were moved indoors"
  ],
  "Staggered nghĩa là bố trí lệch giờ. Therefore cho thấy nhờ vậy khách đi giữa các vườn mà vẫn kịp giờ mở đầu.",
  null
 ],
 [
  "#",
  [
   "although nobody attended the festival",
   "because the street had no residents",
   "so they never met each other",
   "which led to several new friendships"
  ],
  "Which thay cả sự việc hàng xóm lần đầu trò chuyện, dẫn tới tình bạn mới. Các lựa chọn khác phủ nhận sự gặp gỡ vừa nêu.",
  null
 ],
 [
  "#",
  [
   "many residents wanted the garden concerts to continue",
   "the storm had never occurred",
   "no gardens had ever been offered",
   "the first festival could not take place"
  ],
  "Even after tạo tương phản giữa sân khấu đã phục hồi và mong muốn tiếp tục diễn tại vườn vì lợi ích cộng đồng.",
  null
 ],
 [
  "What was surprising about the original maps?",
  [
   "They were printed in another language",
   "They were correct but did not prevent delays",
   "They showed only staff offices",
   "They were sold at a high price"
  ],
  "Đoạn 1 đối lập accurate và still arrived late. Bản đồ đúng nhưng bệnh nhân vẫn trễ hẹn.",
  "A busy hospital once printed a new map for every outpatient who asked for directions. The map was accurate, but patients still arrived late for appointments. When a designer called Ruth followed several volunteers through the building, she noticed that most of them put the map away as soon as they saw a sign for their clinic.\nThe trouble began at the next junction. A sign might direct patients to turn left for the eye clinic, yet the next sign would list only ward numbers. Staff knew that the clinic was part of Ward Six. Visitors had no reason to know this, and many retraced their steps to check the first sign.\nRuth proposed a simple rule. Once a destination appeared on a sign, its name should be repeated at every point where a visitor had to make a choice. To keep the signs readable, she removed the names of offices that patients never visited. Staff could still find these offices using an internal directory.\nAfter the signs were changed, the hospital printed fewer maps. More importantly, volunteers unfamiliar with the building could now reach the eye clinic in half the time taken by the first group. Ruth still insisted that maps be available. Some people, she explained, liked to plan their entire journey before setting off."
 ],
 [
  "When did volunteers stop consulting the map?",
  [
   "When they left home",
   "After seeing a doctor",
   "When they spotted a sign for their clinic",
   "Before entering the building"
  ],
  "Đoạn 1 dùng as soon as để gắn việc cất bản đồ với lúc thấy biển chỉ phòng khám.",
  null
 ],
 [
  "What information did visitors lack?",
  [
   "The address of the hospital",
   "The price of a map",
   "The connection between the eye clinic and Ward Six",
   "The name of the designer"
  ],
  "Đoạn 2 cho biết nhân viên biết phòng mắt thuộc khoa số 6 nhưng khách không biết quan hệ này.",
  null
 ],
 [
  "The phrase “retraced their steps” means ______.",
  [
   "walked more quickly",
   "asked for a wheelchair",
   "counted their steps",
   "went back the way they had come"
  ],
  "Đoạn 2 nêu mục đích xem lại biển đầu tiên. Vì thế họ quay lại đường vừa đi, không đếm bước.",
  null
 ],
 [
  "Where did Ruth want a destination repeated?",
  [
   "Inside every office",
   "At every decision point",
   "On every window",
   "Only at the entrance"
  ],
  "Đoạn 3 nói every point where a visitor had to make a choice, tức mỗi chỗ cần chọn hướng.",
  null
 ],
 [
  "What does “these offices” refer to in paragraph 3?",
  [
   "Offices patients never visited",
   "Eye clinics",
   "Reception desks",
   "Map printing shops"
  ],
  "Cụm này thay cho offices that patients never visited vừa được bỏ khỏi biển công cộng.",
  null
 ],
 [
  "How did the second group compare with the first?",
  [
   "They completed the route in half the time",
   "They made twice as many turns",
   "They all worked at the hospital",
   "They needed more maps"
  ],
  "Đoạn 4 dùng half the time, nghĩa là mất nửa thời gian. Không có dữ kiện về số lần rẽ.",
  null
 ],
 [
  "Why did Ruth want to retain maps?",
  [
   "The signs had been removed",
   "Staff refused to use the directory",
   "The new route was longer",
   "Some visitors wanted an overview in advance"
  ],
  "Đoạn cuối nói một số người muốn lên kế hoạch cả hành trình trước khi đi. Vì vậy vẫn cần bản đồ dù biển đã tốt hơn.",
  null
 ],
 [
  "Why did the farmer want to remove trees?",
  [
   "To plant an orchard",
   "To widen an entrance",
   "To repair a church",
   "To build a wall"
  ],
  "Đoạn 1 nêu make space for a larger gate. Mục đích là mở rộng lối vào ruộng.",
  "A line of old apple trees separates two fields outside the village of Rill. When a farmer proposed removing them to make space for a larger gate, neighbours argued that the trees were the last survivors of a famous local orchard. The farmer agreed to wait while a group of students investigated the claim.\nThe students began with a photograph dated 1910. It showed a row of mature trees beside a stone wall that still stands today. At first glance, this seemed to settle the matter. But the photograph had been taken from a hill, and a second wall, hidden behind the trees in the picture, ran parallel to the first. It was possible that the old row had stood in a different field altogether.\n[I] The students needed another way to locate the trees in the photograph. [II] They noticed that the village church was visible between two chimneys in the distance. [III] Walking along the hillside, they found the only spot from which those three landmarks appeared in precisely that order and at the same distance apart as in the picture. [IV] From there they could see that the photographed row had indeed occupied the site of the present trees.\nLocation, however, was only part of the puzzle. A notebook kept by the farmer's grandfather recorded a severe frost in 1947. The following spring he had bought young trees to replace six that had died. The notebook did not specify which six, and the students were unwilling to damage the trees by taking samples to determine their age.\nIn the end, the uncertainty mattered less than expected. While measuring the trees, the students had discovered several nests in hollow branches. A local wildlife group offered to pay for the gate to be installed at the opposite end of the field. The farmer accepted. The row was saved, although the question that had started the investigation remains only partly answered."
 ],
 [
  "What did neighbours believe?",
  [
   "The trees were diseased",
   "The fields belonged to the church",
   "The trees were remnants of a local orchard",
   "The wall was unsafe"
  ],
  "Last survivors ở đoạn 1 chỉ các cây còn sót từ vườn quả nổi tiếng. Đây là giả thuyết cần kiểm chứng.",
  null
 ],
 [
  "Why was the photograph initially difficult to interpret?",
  [
   "The date was missing",
   "The photograph was torn",
   "The hill had disappeared",
   "Another wall was hidden from view"
  ],
  "Đoạn 2 có hai tường song song, một bị che. Vì vậy chưa xác định hàng cây ở thửa nào.",
  null
 ],
 [
  "What does “this” in paragraph 2 refer to?",
  [
   "The purchase of young trees",
   "The apparent match between the picture and the surviving wall",
   "The proposal for a gate",
   "The discovery of nests"
  ],
  "This đứng sau mô tả bức ảnh có hàng cây cạnh bức tường còn tồn tại. Thoạt nhìn đó là bằng chứng trùng vị trí.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “The relative positions of these distant features offered a clue to where the photographer had stood.”",
  [
   "[III]",
   "[I]",
   "[II]",
   "[IV]"
  ],
  "These distant features chỉ nhà thờ và hai ống khói vừa nêu. Đặt tại [III] để giải thích ý tưởng trước khi nhóm đi tìm điểm chụp.",
  null
 ],
 [
  "What did the hillside investigation establish?",
  [
   "The age of each tree",
   "The name of the photographer",
   "The location of the earlier row",
   "The height of the church"
  ],
  "Cuối đoạn 3 xác nhận hàng cây cũ ở đúng vị trí hiện nay. Tuổi của từng cây vẫn chưa rõ.",
  null
 ],
 [
  "What happened in the spring after the frost?",
  [
   "A new wall was built",
   "Young trees were purchased",
   "The orchard was sold",
   "A photograph was taken"
  ],
  "Đoạn 4 ghi sương giá năm 1947 rồi mùa xuân kế tiếp mua cây non thay sáu cây chết.",
  null
 ],
 [
  "Why did the students avoid collecting samples?",
  [
   "They had no notebook",
   "The farmer had sold the land",
   "They feared harming the trees",
   "They already knew every tree's age"
  ],
  "Unwilling to damage cho thấy họ không muốn gây hại. Họ chưa xác định được tuổi cây.",
  null
 ],
 [
  "What prompted the wildlife group's involvement?",
  [
   "Evidence of nesting birds",
   "The value of the apples",
   "The age of the wall",
   "The cost of photography"
  ],
  "Đoạn cuối liên kết phát hiện tổ trong cành rỗng với việc nhóm bảo tồn tài trợ chuyển cổng.",
  null
 ],
 [
  "Which conclusion is best supported?",
  [
   "All the trees date from before 1910",
   "The farmer abandoned the idea of a gate",
   "The notebook identified every replacement",
   "The row was protected even though its history remained uncertain"
  ],
  "Câu kết xác nhận giữ được hàng cây nhưng câu hỏi lịch sử chỉ được giải đáp một phần. Cổng chuyển vị trí chứ không bị hủy.",
  null
 ]
]},9010:{name:'THPT · Đề độc lập 10',key:'DABCBDACBCADCDABADBCACDBBDCAABCDDBACBCAD',items:[
 [
  "#",
  [
   "against",
   "between",
   "under",
   "around"
  ],
  "Show somebody around a place nghĩa là dẫn ai đi tham quan. Around đi sau người được hướng dẫn và trước địa điểm.",
  "Read the advertisement and choose the best option for each gap.\nBECOME A FESTIVAL GUIDE\nDo you enjoy showing visitors (1) ______ your town? We are looking for volunteers (2) ______ can spare two afternoons in July. No previous (3) ______ is necessary. All guides will receive a map and a list of events (4) ______ place near their assigned gate. To help us plan the shifts, please let us (5) ______ which dates suit you. Applications must be received (6) ______ noon on Friday at the latest."
 ],
 [
  "#",
  [
   "who",
   "whom",
   "whose",
   "which"
  ],
  "Volunteers chỉ người và vị trí trống làm chủ ngữ cho can spare. Whom làm tân ngữ, còn whose phải đi với danh từ.",
  null
 ],
 [
  "#",
  [
   "experienced",
   "experience",
   "experiencing",
   "experiences of"
  ],
  "Sau previous cần danh từ. Experience mang nghĩa kinh nghiệm nói chung, dùng không đếm được với is. Experienced là tính từ mô tả người.",
  null
 ],
 [
  "#",
  [
   "taken",
   "take",
   "taking",
   "took"
  ],
  "Events that are taking place rút gọn thành events taking place. Take place nghĩa là diễn ra, không dùng dạng bị động taken ở đây.",
  null
 ],
 [
  "#",
  [
   "to know",
   "know",
   "knowing",
   "known"
  ],
  "Let đi với tân ngữ us và động từ nguyên mẫu không to. Let us know là hãy báo cho chúng tôi biết.",
  null
 ],
 [
  "#",
  [
   "since",
   "for",
   "during",
   "by"
  ],
  "At the latest nhấn mạnh hạn cuối. By noon cho phép nộp sớm hơn hoặc đúng trưa, còn since chỉ mốc bắt đầu.",
  null
 ],
 [
  "#",
  [
   "dividing",
   "divide",
   "divided",
   "to divide"
  ],
  "Before dùng như giới từ trước hành động nên cần V-ing. Divide it into small portions là chia thức ăn thành các phần nhỏ.",
  "Read the leaflet and choose the best option for each gap.\nMAKE THE MOST OF YOUR FREEZER\nAllow cooked food to cool briefly before (7) ______ it into small portions. Use flat containers so that you can stack them on top of one (8) ______. Leave a little room for liquids to expand as they freeze. Label each box clearly to avoid (9) ______ between similar dishes. Keep a list of what you have, and cross (10) ______ each item as you use it. (11) ______ buying more food, check the list first. This simple habit can help you cut down (12) ______ waste."
 ],
 [
  "#",
  [
   "other",
   "others",
   "another",
   "either"
  ],
  "One another diễn tả quan hệ qua lại giữa các hộp. On top of one another là xếp chồng lên nhau, còn each other cần each thay cho one.",
  null
 ],
 [
  "#",
  [
   "confusing",
   "confusion",
   "confused",
   "confuse"
  ],
  "Avoid confusion between A and B nghĩa là tránh nhầm lẫn giữa hai thứ. Cần danh từ chỉ sự nhầm lẫn chứ không phải tính từ chỉ cảm giác.",
  null
 ],
 [
  "#",
  [
   "into",
   "over",
   "off",
   "under"
  ],
  "Cross an item off a list là gạch bỏ một mục đã dùng. Cross over thường nói tới việc đi sang phía bên kia.",
  null
 ],
 [
  "#",
  [
   "Before",
   "Unless",
   "Despite of",
   "So that"
  ],
  "Kiểm tra danh sách trước khi mua để tránh mua thừa. Before kết hợp trực tiếp với buying, còn so that cần một mệnh đề.",
  null
 ],
 [
  "#",
  [
   "at",
   "in",
   "through",
   "on"
  ],
  "Cut down on waste nghĩa là giảm lượng lãng phí. On là giới từ trong cụm cut down on something.",
  null
 ],
 [
  "^a. Ray: No, the blue one is mine.~b. Sue: Is this green umbrella yours?~c. Sue: In that case, I'll take it to lost property.",
  [
   "c-a-b",
   "a-b-c",
   "b-a-c",
   "b-c-a"
  ],
  "B hỏi chiếc ô xanh lá có phải của Ray không. A phủ nhận và nêu màu ô của mình. In that case ở c dẫn tới việc đem ô thất lạc đi gửi.",
  null
 ],
 [
  "^a. Bo: Then I'll bring a towel and meet you there.~b. Ann: At the pool, just after work.~c. Bo: Where are you planning to swim today?~d. Ann: Yes, guests can enter for half price on Wednesdays.~e. Bo: Can I come along without a membership card?",
  [
   "c-e-b-a-d",
   "b-c-a-d-e",
   "e-b-d-c-a",
   "c-b-e-d-a"
  ],
  "C hỏi nơi bơi, b nêu hồ bơi. E hỏi quyền vào cửa khi không có thẻ. D trả lời về khách, sau đó Bo mới quyết định mang khăn ở a.",
  null
 ],
 [
  "^a. Could you hold it at reception until tomorrow?~b. Dear Library Team, I left a notebook in the reading room this morning.~c. To help you identify it, the cover has a drawing of a whale.~d. Many thanks, Iris~e. I can collect it then on my way to class.",
  [
   "b-c-a-e-d",
   "b-e-c-d-a",
   "a-b-d-e-c",
   "c-a-e-b-d"
  ],
  "B mở thư và giới thiệu cuốn sổ, c giúp nhận dạng. Tomorrow ở a làm mốc cho then ở e. D là lời cảm ơn và chữ ký.",
  null
 ],
 [
  "^a. Once the glue was dry, he removed the clamps.~b. He then spread glue along the broken edges.~c. To repair the chair, Dad first brushed away the dust.~d. Finally, he sat down to test his work.~e. He pressed the pieces together and held them in place with clamps.",
  [
   "b-a-c-d-e",
   "c-b-e-a-d",
   "c-e-a-b-d",
   "e-d-a-c-b"
  ],
  "Phải làm sạch c trước khi bôi keo b. E dùng kẹp cố định, a chỉ tháo khi keo khô rồi d mới ngồi thử.",
  null
 ],
 [
  "^a. This meant that late arrivals often missed the opening scene.~b. The theatre used to start every performance at seven.~c. Attendance at the opening scene improved immediately.~d. Unfortunately, the last bus from the villages reached town at five past seven.~e. The manager therefore moved the start to a quarter past seven.",
  [
   "b-d-a-e-c",
   "b-a-c-d-e",
   "d-e-b-c-a",
   "a-c-b-e-d"
  ],
  "B và d cho hai mốc 7 giờ và 7 giờ 05. A chỉ hậu quả xe tới sau giờ diễn. E lùi giờ mở màn đến 7 giờ 15, dẫn đến cải thiện ở c.",
  null
 ],
 [
  "#",
  [
   "the square was built for the first time",
   "the paper increased its circulation",
   "the editor began publishing twice a week",
   "the annual series came to an end"
  ],
  "Tờ báo đóng cửa làm gián đoạn chuỗi ảnh hằng năm. Việc học sinh quyết định tiếp nối truyền thống xác nhận sự gián đoạn, không phải báo tăng tần suất.",
  "Choose the option that best completes each gap.\nFor many years the local paper published a photograph of the town square every January. When the newspaper closed, (18) ______. A group of pupils decided to continue the tradition.\nThe first challenge was finding the exact spot (19) ______. By comparing the position of a church tower with the edge of a nearby roof, (20) ______. The owner of the building agreed to let them use the room each winter.\nThe pupils wanted future groups to reproduce the view accurately. (21) ______. They also recorded the height of the camera above the floor. Thanks to these instructions, (22) ______."
 ],
 [
  "#",
  [
   "which the pictures had taken from",
   "from which the pictures had been taken",
   "from that the pictures had been taken",
   "where had the pictures been taken"
  ],
  "Take a picture from a spot chuyển sang bị động và đưa from lên trước which. Không dùng that sau giới từ và không đảo trợ động từ như câu hỏi trực tiếp.",
  null
 ],
 [
  "#",
  [
   "the roof was painted a darker colour",
   "the square became a pedestrian zone",
   "the pupils traced the view to an upstairs window",
   "the tower was visible from every street"
  ],
  "Chủ thể của By comparing phải là người thực hiện đối chiếu. Chỉ the pupils phù hợp và cửa sổ trên lầu giải thích room ở câu sau.",
  null
 ],
 [
  "#",
  [
   "They therefore marked the position of the tripod on a floor plan",
   "They refused to reveal the location to anyone",
   "They chose a different street at random each year",
   "They removed the window to change the view"
  ],
  "Đánh dấu vị trí chân máy trên sơ đồ giúp tái tạo góc chụp. Also ở câu tiếp theo bổ sung thông số độ cao, cùng phục vụ mục tiêu đó.",
  null
 ],
 [
  "#",
  [
   "the town square no longer appeared in the pictures",
   "the newspaper had to close a second time",
   "later classes could set up the shot without repeating the search",
   "the church tower changed its position every winter"
  ],
  "Thanks to nêu kết quả tích cực của việc ghi thông số. Khóa sau đặt máy đúng vị trí mà không phải dò lại, không có căn cứ về thay đổi công trình hay tờ báo.",
  null
 ],
 [
  "What did the organisers initially believe?",
  [
   "The ferry was losing passengers",
   "The bicycle fee was too high",
   "Visitors preferred walking",
   "The supply of bicycles was meeting demand"
  ],
  "Đoạn 1 nói ban tổ chức tưởng hầu hết người muốn đi xe đều đã mượn được. Họ chưa nhận ra nhu cầu của khách đến sau.",
  "On Saturdays, visitors to a small island can borrow a bicycle for the price of a bus ticket. When the scheme began, the bikes were kept at the harbour, where the morning ferry arrived. By lunchtime the racks were usually empty, and the organisers assumed that almost everyone who wanted a ride had found one.\nA shopkeeper on the far side of the island told a different story. She regularly saw visitors pushing bicycles up the steep road to the lighthouse. After enjoying the view, many left their bikes beside the shop and caught a bus back to the harbour. Meanwhile, people arriving on the afternoon ferry had no bikes to borrow.\nThe obvious solution was to pay someone to collect the bicycles in a van. Instead, the shopkeeper approached a fruit grower who already drove to the harbour each afternoon to pick up empty boxes. His trailer was empty on the outward journey. In exchange for a small payment, he agreed to take six bicycles with him.\nThe arrangement worked well until the end of the fruit season. Rather than find another driver for the winter, the organisers offered a free hot drink to anyone returning a bike from the lighthouse to the harbour. Local teenagers soon discovered that the downhill ride took less time than waiting for the bus. By December they were making most of the return trips."
 ],
 [
  "What was difficult about reaching the lighthouse by bicycle?",
  [
   "The route was closed at noon",
   "The road climbed sharply",
   "The path crossed private land",
   "The signs were missing"
  ],
  "Steep road ở đoạn 2 là đường dốc. Việc khách phải dắt xe lên củng cố đáp án này.",
  null
 ],
 [
  "What did many visitors do after seeing the view?",
  [
   "They boarded the ferry immediately",
   "They returned by bus",
   "They hired a van",
   "They cycled back to the racks"
  ],
  "Đoạn 2 nêu caught a bus back sau khi để xe bên cửa hàng. Không được nhầm với những người đi xe xuống dốc vào mùa đông.",
  null
 ],
 [
  "Who was most affected by the shortage at the harbour?",
  [
   "The fruit grower",
   "The shopkeeper's assistants",
   "Drivers delivering fruit",
   "Passengers on the later ferry"
  ],
  "Cuối đoạn 2 nói rõ khách đến trên chuyến phà chiều không còn xe để mượn. Xe đã tập trung ở phía ngọn hải đăng.",
  null
 ],
 [
  "Why was the grower a convenient choice?",
  [
   "He owned a bicycle shop",
   "He lived at the harbour",
   "He was already travelling with an empty trailer",
   "He agreed to work without payment"
  ],
  "Đoạn 3 cho biết ông đã có chuyến đi lấy thùng và rơ moóc còn trống ở chiều đi. Ông nhận một khoản nhỏ nên không làm miễn phí.",
  null
 ],
 [
  "The phrase “pick up” in paragraph 3 is closest in meaning to ______.",
  [
   "collect",
   "repair",
   "advertise",
   "sell"
  ],
  "Mục đích chuyến đi là lấy các thùng rỗng về. Pick up trong ngữ cảnh vận chuyển có nghĩa là thu gom chứ không phải bán hay sửa chữa.",
  null
 ],
 [
  "What was offered to encourage winter returns?",
  [
   "A drink at no charge",
   "A free ferry crossing",
   "A new helmet",
   "A lower bus fare"
  ],
  "Đoạn 4 nêu a free hot drink cho người đưa xe từ hải đăng về cảng. Giá vé xe buýt ở đầu bài chỉ dùng để so sánh phí thuê.",
  null
 ],
 [
  "Who does “they” in the final sentence refer to?",
  [
   "Visitors arriving at noon",
   "Local teenagers",
   "The organisers",
   "Fruit growers"
  ],
  "Chủ ngữ ngay trước là Local teenagers. Nhóm này nhận ra đạp xuống dốc nhanh hơn chờ xe buýt nên thực hiện phần lớn chuyến trả xe.",
  null
 ],
 [
  "What result surprised the researchers?",
  [
   "No one lived near the main avenue",
   "The meters failed before dawn",
   "Some quieter streets produced more complaints",
   "Traffic stopped at midnight"
  ],
  "Đoạn 1 đối chiếu dự đoán với Instead. Một số phố có chỉ số thấp lại phát sinh nhiều phản ánh hơn đại lộ ồn ào.",
  "A group of researchers investigating night-time noise in a city began by placing sound meters beside busy roads. They expected complaints to come mainly from homes closest to the loudest meters. Instead, several streets with relatively low readings generated more complaints than the main avenue, where traffic continued almost without interruption until dawn.\nOne explanation emerged when the researchers listened to recordings rather than simply comparing average levels. On the avenue, the sound of one passing vehicle often merged with that of the next. In a nearby residential street, ten minutes of silence might be broken by a single delivery truck crossing a loose metal cover. Spread over an hour, the contribution of that brief crash to the average was small.\n[I] To explore the importance of contrast, the team prepared two recordings of equal length. [II] Both contained exactly the same truck noise at the same volume. [III] In one version it was surrounded by a steady flow of traffic, while in the other it followed a long quiet interval. [IV] Volunteers listening through headphones were asked to press a button whenever a sound caught their attention. The truck attracted far more responses in the quieter version.\nThe researchers were careful about what they claimed. Noticing a sound while sitting awake in a laboratory is different from being woken by it at home. Moreover, the volunteers knew they were taking part in a listening task. A person reading a novel or talking to a friend might have paid far less attention to either recording.\nNevertheless, the findings gave the council a useful starting point. Instead of immediately resurfacing the entire residential street, engineers secured the metal cover. They then compared complaints from the same households over two successive months. Reports of sudden crashes fell sharply, although the average sound level barely changed. Whether the repair improved sleep remains an open question, which the team plans to investigate using diaries kept by residents."
 ],
 [
  "What does “that” in “that of the next” refer to in paragraph 2?",
  [
   "The road",
   "The vehicle",
   "The hour",
   "The sound"
  ],
  "That thay cho the sound để tránh lặp. Âm thanh của xe này hòa vào âm thanh của xe kế tiếp, không phải hai xe nhập làm một.",
  null
 ],
 [
  "Why did the crash have little effect on the hourly average?",
  [
   "The meter was indoors",
   "The truck was stationary",
   "The recording was incomplete",
   "It lasted only a short time"
  ],
  "Đoạn 2 dùng brief crash và spread over an hour. Khoảng tiếng động rất ngắn có trọng số nhỏ khi tính trung bình cả giờ.",
  null
 ],
 [
  "Which feature of the truck noise was kept constant in the experiment?",
  [
   "The length of silence before it",
   "Its volume",
   "The surrounding traffic",
   "The number of listeners who noticed it"
  ],
  "Đoạn 3 nói same volume trong cả hai bản. Phần thay đổi là âm nền và khoảng lặng, còn số lần nhận ra là kết quả đo.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “Only the background against which this noise was heard differed.”",
  [
   "[III]",
   "[I]",
   "[IV]",
   "[II]"
  ],
  "This noise cần tiếng xe tải vừa được giới thiệu ở câu Both contained. Vị trí [III] nối phần mô tả yếu tố giữ nguyên với hai cách bố trí âm nền ở câu In one version.",
  null
 ],
 [
  "What were volunteers instructed to do?",
  [
   "Rate their sleep quality",
   "Count every vehicle on the avenue",
   "Signal when a sound drew their attention",
   "Adjust the volume of the headphones"
  ],
  "Cuối đoạn 3 yêu cầu nhấn nút khi âm thanh thu hút chú ý. Họ không phải đếm xe hay đánh giá giấc ngủ.",
  null
 ],
 [
  "Why does the author mention someone reading a novel?",
  [
   "To recommend reading as a sleep treatment",
   "To illustrate how another activity might reduce awareness of noise",
   "To describe the volunteers' instructions",
   "To explain why the council bought books"
  ],
  "Đoạn 4 nêu người đọc sách có thể ít chú ý tới âm thanh hơn người biết mình đang làm bài nghe. Đây là giới hạn khi áp dụng kết quả ngoài phòng thí nghiệm.",
  null
 ],
 [
  "What did the engineers do first in response to the findings?",
  [
   "They replaced the whole road surface",
   "They banned night deliveries",
   "They fixed the loose cover",
   "They moved the homes away from the street"
  ],
  "Instead of ở đoạn 5 loại phương án làm lại toàn bộ mặt đường. Secured nghĩa là cố định nắp kim loại để tránh tiếng va đập.",
  null
 ],
 [
  "Which statement describes the outcome of the repair?",
  [
   "Complaints about crashes dropped despite little change in average noise",
   "The hourly average increased dramatically",
   "All complaints ceased immediately",
   "Traffic on the avenue doubled"
  ],
  "Đoạn cuối nêu phản ánh về tiếng va đập giảm mạnh trong khi mức trung bình hầu như giữ nguyên. Fell sharply không đồng nghĩa biến mất hoàn toàn.",
  null
 ],
 [
  "What will the team use diaries to investigate?",
  [
   "How much the road repairs cost",
   "Which company owns the trucks",
   "Whether volunteers can operate sound meters",
   "Whether residents sleep better after the repair"
  ],
  "Câu cuối gọi tác động tới giấc ngủ là open question. Nhật ký của cư dân sẽ giúp tìm hiểu vấn đề còn bỏ ngỏ, chưa thể kết luận họ đã ngủ ngon hơn.",
  null
 ]
]},9009:{name:'THPT · Đề độc lập 09',key:'BCADDABCCBADBACDDCABACBDACBDCADBBADCCADB',items:[
 [
  "#",
  [
   "sit",
   "sat",
   "sitting",
   "sits"
  ],
  "Sau have never cần phân từ quá khứ để diễn tả trải nghiệm tính đến hiện tại. Sit có cả quá khứ và phân từ là sat.",
  "Read the advertisement and choose the best option for each gap.\nTRY A MORNING ON THE RIVER\nOur club welcomes adults who have never (1) ______ in a rowing boat before. After a short safety talk, you will join a team of four, each member (2) ______ a single oar. An instructor will be on board to help you keep (3) ______ with the others. No special clothing is required, but we recommend (4) ______ shoes with soft soles. Sessions are subject (5) ______ weather conditions. If we cancel, you can request a full (6) ______ or choose another date."
 ],
 [
  "#",
  [
   "holds",
   "held",
   "holding",
   "to holding"
  ],
  "Each member holding a single oar là cụm tuyệt đối tả việc mỗi thành viên đang cầm một mái chèo. Holds sẽ tạo thêm mệnh đề độc lập chỉ nối bằng dấu phẩy.",
  null
 ],
 [
  "#",
  [
   "pace",
   "charge",
   "sight",
   "track"
  ],
  "Keep pace with nghĩa là theo kịp nhịp của những người khác. Keep track of là theo dõi và cần of, không phải with.",
  null
 ],
 [
  "#",
  [
   "wear",
   "to wear",
   "worn",
   "wearing"
  ],
  "Recommend đi trực tiếp với danh động từ khi khuyên làm gì. Wearing shoes là đi giày, còn to wear không dùng ngay sau recommend trong cấu trúc này.",
  null
 ],
 [
  "#",
  [
   "for",
   "with",
   "on",
   "to"
  ],
  "Be subject to nghĩa là phụ thuộc vào điều kiện nào đó. Ở đây buổi chèo thuyền có thể thay đổi tùy thời tiết.",
  null
 ],
 [
  "#",
  [
   "refund",
   "receipt",
   "discount",
   "salary"
  ],
  "A full refund là hoàn toàn bộ số tiền đã trả khi buổi học bị hủy. Receipt chỉ biên lai, discount chỉ giảm giá và salary là lương.",
  null
 ],
 [
  "#",
  [
   "number",
   "amount",
   "few",
   "several"
  ],
  "Water là danh từ không đếm được nên dùng a small amount of water. Number và few dùng với danh từ đếm được số nhiều.",
  "Read the leaflet and choose the best option for each gap.\nKEEP YOUR LIBRARY BOOKS DRY\nEven a small (7) ______ of water can damage a book. Keep your water bottle in a separate pocket (8) ______ carrying it next to your books. If a book gets wet, place clean paper between the damp pages and replace it (9) ______ it becomes wet. Do not use a hairdryer, (10) ______ heat can loosen the glue. Return the book to a member of staff (11) ______ can assess the damage. Please do this as soon as possible, even if the book is not yet (12) ______."
 ],
 [
  "#",
  [
   "except that",
   "in case",
   "instead of",
   "despite of"
  ],
  "Tách chai ra ngăn riêng thay cho để cạnh sách. Instead of đi với carrying. Despite không dùng thêm of.",
  null
 ],
 [
  "#",
  [
   "however",
   "wherever",
   "whenever",
   "whoever"
  ],
  "Thay tờ giấy mỗi khi nó bị ướt. Whenever chỉ thời điểm lặp lại, không phải nơi chốn, người hay cách thức.",
  null
 ],
 [
  "#",
  [
   "although",
   "as",
   "unless",
   "whereas"
  ],
  "Nhiệt có thể làm bong keo là nguyên nhân không dùng máy sấy. As mang nghĩa vì, không diễn đạt sự tương phản như although.",
  null
 ],
 [
  "#",
  [
   "who",
   "whom",
   "whose",
   "which"
  ],
  "Đại từ chỉ nhân viên và làm chủ ngữ của can assess nên dùng who. Whom chỉ tân ngữ còn whose biểu thị sở hữu.",
  null
 ],
 [
  "#",
  [
   "owed",
   "lasting",
   "expired",
   "due"
  ],
  "A book is due nghĩa là sách đến hạn trả. Even if nhấn mạnh cần báo sớm dù chưa đến hạn, không phải khi sách đã hết hiệu lực.",
  null
 ],
 [
  "^a. Leo: In the blue folder beside the phone.~b. Mai: Great, I'll scan it now.~c. Mai: Where did you put the signed contract?",
  [
   "a-b-c",
   "c-a-b",
   "c-b-a",
   "b-c-a"
  ],
  "Câu c hỏi vị trí hợp đồng, a trả lời bằng cụm chỉ nơi chốn. Sau khi biết chỗ, Mai mới nói sẽ quét tài liệu ở b.",
  null
 ],
 [
  "^a. Kim: Only if you have a spare helmet.~b. Pat: Would you like a lift on my scooter?~c. Pat: Exactly. I'll meet you there at six.~d. Kim: By the clock again?~e. Pat: I do. Shall we meet outside the station?",
  [
   "b-a-e-d-c",
   "b-e-a-c-d",
   "a-d-c-e-b",
   "e-b-c-a-d"
  ],
  "Pat ngỏ lời ở b. Kim nêu điều kiện về mũ ở a, Pat xác nhận có mũ ở e rồi nhắc địa điểm. Kim hỏi lại địa điểm ở d trước khi Pat dùng there ở c.",
  null
 ],
 [
  "^a. I would therefore be grateful if you could correct the spelling before printing the certificates.~b. Yours sincerely, Hana Lee~c. Dear Organisers, Thank you for sending the list of prize winners.~d. My surname is Lee, with two e's, as shown on my entry form.~e. I noticed that my name appears there as Hana Le.",
  [
   "e-d-c-b-a",
   "c-a-b-d-e",
   "c-e-d-a-b",
   "d-c-e-b-a"
  ],
  "C mở thư và nêu danh sách mà there trong e chỉ tới. D cho cách viết đúng, từ therefore dẫn đến yêu cầu sửa ở a, rồi ký tên b.",
  null
 ],
 [
  "^a. Next, I placed the two halves cut side down on a sheet of paper.~b. The following morning, I lifted them carefully.~c. To make a print, I first cut a mushroom in half.~d. I covered them with a bowl and left them overnight.~e. A fine pattern of dark lines had appeared underneath.",
  [
   "c-d-e-a-b",
   "a-b-c-e-d",
   "d-c-b-a-e",
   "c-a-d-b-e"
  ],
  "Cắt nấm ở c tạo ra two halves ở a. Sau khi đặt lên giấy mới úp bát qua đêm d. Sáng hôm sau b nhấc lên và thấy kết quả e.",
  null
 ],
 [
  "^a. These shorter queues encouraged more students to eat at school.~b. At first, the school served all six classes at noon.~c. To solve this problem, three classes began lunch fifteen minutes later.~d. As a result, many pupils spent most of their break waiting in line.~e. Within a week, the average wait fell from twelve minutes to four.",
  [
   "b-c-a-d-e",
   "d-a-e-b-c",
   "e-c-b-a-d",
   "b-d-c-e-a"
  ],
  "B nêu lịch ăn cùng giờ, d cho hệ quả phải chờ. C thay lịch để giải quyết vấn đề. E định lượng mức giảm và a dùng These shorter queues để nói đến tác động tiếp theo.",
  null
 ],
 [
  "#",
  [
   "the village opened its first post office",
   "the band stopped playing permanently",
   "the musicians had to find another place to practise",
   "the players decided to sell the sports hall"
  ],
  "Tòa nhà cũ bị bán nên ban nhạc cần chỗ tập khác. Câu sau xét nhà thi đấu cho thấy họ vẫn định chơi nhạc và không nói họ sở hữu nhà thi đấu.",
  "Choose the option that best completes each gap.\nFor decades a brass band rehearsed above the village post office. When the building was sold, (18) ______. The sports hall was available, but even a quiet note produced an echo that lasted several seconds.\nA sound engineer, (19) ______, offered to visit. After listening to a single scale, (20) ______. She suggested hanging heavy curtains along two walls to absorb some of the sound.\nThe band could not afford new curtains. (21) ______. A week later, enough fabric had arrived to cover both walls. The players could finally hear one another clearly, (22) ______."
 ],
 [
  "#",
  [
   "whose daughter played the trumpet in the band",
   "who her daughter played the trumpet in the band",
   "whom daughter played the trumpet in the band",
   "which daughter played the trumpet in the band"
  ],
  "Cần quan hệ sở hữu giữa nữ kỹ sư và con gái. Whose đứng trước daughter, không lặp thêm her.",
  null
 ],
 [
  "#",
  [
   "the walls were covered with new paint",
   "she identified the bare walls as the main problem",
   "the echo was heard throughout the hall",
   "the instruments were put away"
  ],
  "Chủ thể nghe một âm giai phải là nữ kỹ sư. She là chủ ngữ phù hợp với After listening và giải thích vì sao bà đề xuất treo rèm.",
  null
 ],
 [
  "#",
  [
   "Instead, they asked local hotels to donate old ones",
   "They therefore hired a more expensive hall",
   "They decided that fabric would make no difference",
   "They bought two brand-new sets that afternoon"
  ],
  "Không đủ tiền mua mới nhưng một tuần sau nhận đủ vải. Xin khách sạn tặng rèm cũ nối được hai dữ kiện. Ones thay cho curtains.",
  null
 ],
 [
  "#",
  [
   "although the band had no musicians left",
   "so they could no longer follow the conductor",
   "which made it easier to start and finish together",
   "because every note now echoed for much longer"
  ],
  "Which thay cho cả việc nghe rõ nhau, giúp ban nhạc vào và kết thúc cùng nhịp. Ba phương án còn lại trái với hiệu quả giảm tiếng vang.",
  null
 ],
 [
  "Why did the office turn down the initial request?",
  [
   "The road was about to close",
   "Too few people were seen crossing",
   "The bridge was being repaired",
   "Residents opposed the plan"
  ],
  "Đoạn 1 ghi nhận chỉ 11 người qua đường. Too low to justify cho thấy văn phòng cho rằng nhu cầu quan sát được quá thấp để bố trí lối qua đường.",
  "When residents of Grove Street asked for a pedestrian crossing, the transport office sent an engineer to count the people walking across the road. Only eleven did so during the morning rush hour. The office replied that the number was too low to justify a crossing. For one resident, a retired teacher called May, the figure was convincing evidence of precisely the opposite.\nMay stood at the same spot the next morning. She noticed parents walking their children along the pavement for nearly half a kilometre to reach a bridge. A wheelchair user waited outside a pharmacy for a neighbour to drive him to the market directly across the street. None of these people appeared in the original count.\nWith permission from the pharmacy, May put a large map in its window. She invited customers to draw the routes they actually took in blue and the routes they would prefer in red. Within days, a thick red line joined the pharmacy to the market. The blue lines, by contrast, spread out on either side like the wings of a butterfly.\nThe office agreed to test a temporary crossing there for a month. This time the engineer counted an average of eighty pedestrians during the morning rush hour. Before recommending a permanent crossing, however, she asked to repeat the trial in September. The first trial had taken place during the school holidays, and she wanted to see how the road was used when classes resumed."
 ],
 [
  "What does “the figure” in paragraph 1 refer to?",
  [
   "The width of the street",
   "The cost of the crossing",
   "The duration of the rush hour",
   "The number of people crossing"
  ],
  "Con số duy nhất được nhắc ngay trước đó là 11 người băng qua đường trong giờ cao điểm. Figure ở đây là số liệu chứ không phải hình dáng.",
  null
 ],
 [
  "Why is the wheelchair user mentioned?",
  [
   "To illustrate demand missed by the count",
   "To explain why the pharmacy closed",
   "To show that the market had moved",
   "To describe a new bus service"
  ],
  "Đoạn 2 cho biết người này muốn đến chợ đối diện nhưng phải nhờ hàng xóm chở. Ông có nhu cầu qua đường mà không được tính trong số người đi bộ qua.",
  null
 ],
 [
  "The word “its” in paragraph 3 refers to the ______.",
  [
   "market",
   "bridge",
   "pharmacy",
   "office"
  ],
  "May xin phép hiệu thuốc để đặt bản đồ ở cửa sổ của chính hiệu thuốc đó. Market ở câu sau chỉ điểm đến.",
  null
 ],
 [
  "What did the blue lines show?",
  [
   "Proposed bus routes",
   "Journeys people made in practice",
   "Places where accidents occurred",
   "The shortest possible routes"
  ],
  "Đoạn 3 gắn blue với actually took, tức đường thực tế. Red mới là đường người dân muốn đi.",
  null
 ],
 [
  "Which description best matches the red markings?",
  [
   "Most customers preferred two different bridges",
   "Customers wished to avoid the market",
   "The marks were scattered evenly along the street",
   "Many people wanted the same direct route"
  ],
  "Thick red line nối hiệu thuốc và chợ hình thành khi nhiều người vẽ trùng tuyến mong muốn. Các nét tỏa ra hai bên là màu xanh.",
  null
 ],
 [
  "What changed during the trial?",
  [
   "The bridge was removed",
   "The pharmacy extended its hours",
   "More people crossed during the morning rush hour",
   "The market closed for a month"
  ],
  "Đoạn 4 ghi trung bình 80 người qua đường, cao hơn con số 11 ban đầu. Một tháng là thời gian thử nghiệm chứ không phải thời gian chợ đóng cửa.",
  null
 ],
 [
  "Why was another trial requested?",
  [
   "To observe traffic during the school term",
   "To allow May to finish drawing the map",
   "To measure holiday shopping in December",
   "To train a replacement engineer"
  ],
  "Cuối bài đối chiếu school holidays với when classes resumed. Kỹ sư muốn xem cách sử dụng đường thay đổi ra sao khi học sinh trở lại trường.",
  null
 ],
 [
  "Why did the firm keep samples in envelopes?",
  [
   "To advertise its goods overseas",
   "To train new clerks in weaving",
   "To test the strength of wool",
   "To resolve disagreements over colour"
  ],
  "Đoạn 1 dùng settle disputes và ví dụ khách chê hàng quá nhạt. Mẫu đã duyệt là căn cứ giải quyết khiếu nại, khác với mục đích nghiên cứu ngày nay.",
  "In the archives of a northern town lie hundreds of small envelopes, each containing a square of dyed wool. They once helped a textile firm settle disputes with buyers. A customer who complained that a delivery was too pale could be shown the sample approved when the order was placed. Today the envelopes have acquired a second use. Researchers are studying them to find out how colours change over time.\nThe attraction of the collection is that most samples have a twin. For each order, the clerk cut two squares from the same piece of cloth. One went into an envelope while the other was pasted into a sales book that travelled with a representative. Buyers could leaf through the book to choose colours. In principle, comparing the two squares should reveal the effects of exposing one of them to light.\n[I] The team soon discovered a problem with this simple comparison. [II] Some representatives had replaced worn squares with fresh ones from later batches, without changing the original labels. [III] A pair bearing identical numbers might therefore consist of fabrics produced years apart. [IV] To identify such cases, researchers examined the edges of the cloth under magnification. If two pieces had originally been neighbours, an irregular thread running through one would sometimes continue into the other.\nEven a perfect match leaves an important question unanswered. A sales book might have spent its working life open on a counter or closed in a suitcase. A pale square tells us nothing on its own about how many hours of sunlight it received. The researchers therefore avoid using the samples to predict how quickly a particular curtain will fade in a modern home.\nWhat the samples can reveal is the relative behaviour of colours placed side by side on the same page. In one book a purple square had lost almost all its blue tones, while the green beside it differed little from its twin in storage. The museum has used findings like these to change the way it displays a patterned wool carpet. Rather than judging the condition of the whole carpet by its most prominent colour, staff now monitor several small areas separately."
 ],
 [
  "What made the archive especially useful to researchers?",
  [
   "Each envelope recorded hours of sunshine",
   "Two samples were often cut from the same cloth",
   "The dyes were all made locally",
   "Buyers wrote detailed reviews"
  ],
  "Đoạn 2 giải thích twin là hai mảnh từ cùng tấm vải, có thể so sánh sau hai cách bảo quản khác nhau. Số giờ nắng lại là dữ kiện còn thiếu.",
  null
 ],
 [
  "The phrase “leaf through” in paragraph 2 means ______.",
  [
   "remove pages from",
   "turn the pages of",
   "write a summary of",
   "attach a cover to"
  ],
  "Người mua xem các trang có mẫu vải để chọn màu. Leaf through là lật xem chứ không xé trang hay đóng bìa.",
  null
 ],
 [
  "What does “them” in the last sentence of paragraph 2 refer to?",
  [
   "the two squares",
   "the buyers",
   "the orders",
   "the representatives"
  ],
  "Comparing the two squares xác định cặp được so sánh. One of them là mảnh vải tiếp xúc ánh sáng trong cặp đó.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “It concerned the reliability of the numbers written beside the samples.”",
  [
   "[I]",
   "[III]",
   "[IV]",
   "[II]"
  ],
  "It chỉ a problem ở câu mở đoạn nên không thể đặt trước câu đó. Tại [II], câu mới giới thiệu vấn đề độ tin cậy của số hiệu rồi câu Some representatives giải thích nguyên nhân.",
  null
 ],
 [
  "Why might two samples carry the same number despite being made years apart?",
  [
   "Clerks numbered samples by colour alone",
   "The firm restarted numbering every year",
   "A replacement retained the old label",
   "Buyers exchanged their books"
  ],
  "Đoạn 3 nói đại diện thay miếng mòn bằng vải lô sau nhưng giữ nhãn ban đầu. Số trùng vì nhãn cũ chứ không phải quy tắc đánh số hàng năm.",
  null
 ],
 [
  "What could a continuous irregular thread indicate?",
  [
   "The dye had been applied twice",
   "The sales book had been repaired",
   "The pieces were once next to each other",
   "The fabric was exposed to heat"
  ],
  "Cuối đoạn 3 giải thích một sợi bất thường chạy tiếp từ mảnh này sang mảnh kia là dấu hiệu hai mảnh từng liền nhau trước khi cắt.",
  null
 ],
 [
  "Why is it difficult to estimate the speed of fading?",
  [
   "The duration of exposure is unknown",
   "The researchers cannot distinguish colours",
   "No samples were kept in the dark",
   "The original orders have all been lost"
  ],
  "Đoạn 4 đối chiếu sách mở trên quầy với sách đóng trong vali. Biết mức bạc màu mà thiếu thời gian phơi sáng thì không tính được tốc độ.",
  null
 ],
 [
  "Which comparison does the writer consider informative?",
  [
   "Prices charged by competing firms",
   "The sizes of modern windows and old books",
   "Sales figures for carpets and curtains",
   "Changes in different colours sharing a page"
  ],
  "Đoạn 5 nêu relative behaviour của các màu cùng trang. Các mẫu trải qua điều kiện tương tự nên có thể so mức biến đổi tương đối.",
  null
 ],
 [
  "What lesson has the museum applied to its carpet?",
  [
   "The largest patch represents the whole carpet",
   "Different areas may need separate checks",
   "Only green areas should be displayed",
   "The carpet must be kept permanently in storage"
  ],
  "Ví dụ tím mất sắc xanh trong khi xanh lá ít đổi cho thấy các màu không phai giống nhau. Vì thế nhân viên kiểm tra từng vùng thay vì dựa vào màu nổi bật nhất.",
  null
 ]
]},9008:{name:'THPT · Đề độc lập 08',key:'DACBBACDCADBABCDBCDABACDDBCAACBDBADCABCD',items:[
 [
  "#",
  [
   "made",
   "have made",
   "are making",
   "were made"
  ],
  "Posters là vật được in. Before computers became đặt sự việc trong quá khứ, nên cần bị động số nhiều were made.",
  "Read the advertisement and choose the best option for each gap.\nA NIGHT AT THE PRINT SHOP\nHave you ever wondered how posters (1) ______ before computers became widely available? Join us on Friday for a chance (2) ______ a working press from 1910. Under the (3) ______ of a printer, you will arrange metal letters and print your own design. Wear clothes you don't mind (4) ______ dirty. Ink can be difficult to remove (5) ______ cotton. Places are limited, so book early to avoid (6) ______."
 ],
 [
  "#",
  [
   "to operate",
   "operating",
   "operate",
   "operated"
  ],
  "A chance to do something là cơ hội làm gì. Ở đây khách có cơ hội vận hành máy in, không phải chiếc máy được vận hành bổ nghĩa cho chance.",
  null
 ],
 [
  "#",
  [
   "guide",
   "guided",
   "guidance",
   "guiding"
  ],
  "Under the guidance of nghĩa là dưới sự hướng dẫn của ai. Guide thường chỉ người hướng dẫn, còn ở đây người đó đã được nêu sau of.",
  null
 ],
 [
  "#",
  [
   "get",
   "getting",
   "to get",
   "got"
  ],
  "Mind đi với V-ing. Get dirty là bị bẩn, nên hãy mặc đồ mà bạn không ngại làm bẩn.",
  null
 ],
 [
  "#",
  [
   "by",
   "from",
   "into",
   "over"
  ],
  "Remove ink from cotton là tẩy mực khỏi vải cotton. From chỉ bề mặt có vết mực, còn by sẽ chỉ tác nhân hoặc cách làm.",
  null
 ],
 [
  "#",
  [
   "disappointment",
   "disappointed",
   "disappoint",
   "disappointing"
  ],
  "Avoid cần tân ngữ chỉ điều muốn tránh. Disappointment là sự thất vọng vì hết chỗ, còn disappointed mô tả cảm xúc của người.",
  null
 ],
 [
  "#",
  [
   "amount",
   "deal",
   "number",
   "volume"
  ],
  "Bicycles đếm được ở số nhiều nên dùng a small number of. Amount và a great deal of thường dùng với danh từ không đếm được.",
  "Read the leaflet and choose the best option for each gap.\nTRAVELLING WITH A BICYCLE\nOnly a small (7) ______ of bicycles can travel on each ferry. Unlike foot passengers, cyclists must arrive at least twenty minutes (8) ______ departure. Please switch off any lights (9) ______ to your handlebars. A crew member will show you (10) ______ to secure your bike. Take your bags upstairs with you (11) ______ they do not block the narrow walkway. On arrival, wait until the crew gives you the (12) ______ to leave."
 ],
 [
  "#",
  [
   "after",
   "during",
   "since",
   "before"
  ],
  "Phải đến sớm để kịp đưa xe lên phà. Twenty minutes before departure là hai mươi phút trước giờ khởi hành, after sẽ là đến muộn.",
  null
 ],
 [
  "#",
  [
   "attaching",
   "attach",
   "attached",
   "are attached"
  ],
  "Lights that are attached to your handlebars rút gọn thành lights attached to... Đèn được gắn vào ghi đông nên dùng phân từ quá khứ.",
  null
 ],
 [
  "#",
  [
   "how",
   "what",
   "which",
   "whose"
  ],
  "Show you how to secure là chỉ cách buộc xe. Secure đã có tân ngữ your bike nên không cần what làm tân ngữ.",
  null
 ],
 [
  "#",
  [
   "even though",
   "as if",
   "in spite of",
   "so that"
  ],
  "Mang túi lên tầng trên nhằm giữ lối đi thông thoáng. So that diễn đạt mục đích và theo sau là mệnh đề they do not block.",
  null
 ],
 [
  "#",
  [
   "symptom",
   "signal",
   "signature",
   "symbol"
  ],
  "Give somebody the signal to do something là ra hiệu cho ai làm gì. Hành khách chờ hiệu lệnh, không chờ chữ ký hay biểu tượng.",
  null
 ],
 [
  "^a. Fay: Yes, but leave the last page blank.~b. Ed: Should I print both sides of this form?~c. Ed: All right. I'll change the printer settings.",
  [
   "b-a-c",
   "a-c-b",
   "c-a-b",
   "b-c-a"
  ],
  "Ed hỏi có in hai mặt không ở b. Yes ở a trả lời trực tiếp và nêu ngoại lệ. Sau khi biết yêu cầu, Ed mới chỉnh máy ở c.",
  null
 ],
 [
  "^a. Jo: The green one by the gate?~b. Ali: Could you water my plants on Sunday?~c. Jo: Sure. Where do you keep the watering can?~d. Ali: That's the one. Thanks!~e. Ali: Behind the shed.",
  [
   "b-e-c-d-a",
   "b-c-e-a-d",
   "c-a-b-e-d",
   "a-d-b-c-e"
  ],
  "Lời nhờ b dẫn tới câu hỏi vị trí c. Behind the shed ở e trả lời Where. Jo xác nhận đúng chiếc bình ở a trước khi Ali đáp That's the one ở d.",
  null
 ],
 [
  "^a. Its left wheel came off as I rolled it down the hall.~b. Dear Customer Service, I bought a cabin suitcase from your shop yesterday.~c. Could you send a replacement before my flight on Friday?~d. I have attached a photo of the damage and my receipt.~e. Kind regards, Eva",
  [
   "b-d-a-e-c",
   "a-b-c-d-e",
   "b-a-d-c-e",
   "b-c-e-a-d"
  ],
  "Thư mở ở b để xác định chiếc vali mà Its ở a chỉ tới. Sau khi mô tả hỏng bánh, Eva gửi bằng chứng d, đề nghị đổi hàng c rồi ký tên e.",
  null
 ],
 [
  "^a. By morning, the water had frozen solid.~b. Before bed, I filled a shallow tray with water.~c. I then left it outside overnight.~d. I lifted the ice out and held it up to the light.~e. Trapped inside it were dozens of tiny bubbles.",
  [
   "c-b-d-a-e",
   "b-a-e-c-d",
   "d-e-b-c-a",
   "b-c-a-d-e"
  ],
  "Đổ nước vào khay b rồi mang ra ngoài c. Qua đêm nước mới đóng băng a. Nhấc băng lên soi d giúp nhìn thấy các bọt khí e.",
  null
 ],
 [
  "^a. To test that theory, we moved the shelf beside the entrance.~b. Our school had a shelf of free books, but hardly anyone took one.~c. By Friday, half the books had gone.~d. We suspected that few pupils noticed it in the back corridor.~e. A change of location had achieved more than a month of advertising.",
  [
   "d-b-c-e-a",
   "b-d-a-c-e",
   "b-c-a-d-e",
   "a-e-b-c-d"
  ],
  "B nêu vấn đề ít người lấy sách. Giả thuyết d là tiền đề của that theory ở a. Kết quả c cho phép rút ra nhận xét e về hiệu quả đổi vị trí.",
  null
 ],
 [
  "#",
  [
   "the tickets had already sold out",
   "the performance would feature complex modern works",
   "the players would perform only simple nursery tunes",
   "the hall would have no seats"
  ],
  "In fact báo hiệu sự tương phản với các bản đương đại khó chơi. Phụ huynh tưởng chỉ có nhạc thiếu nhi đơn giản. Vé và ghế không được câu sau đính chính.",
  "Choose the option that best completes each gap.\nWhen a local orchestra advertised a concert for babies, many parents assumed (18) ______. In fact, the programme included several demanding pieces by contemporary composers.\nThe musicians, (19) ______, sat on low stools among the families. Instead of expecting the young audience to keep still, (20) ______. One child crawled towards a cello and sat watching the bow for almost ten minutes.\nAt the end, parents were invited to suggest changes. (21) ______. The players therefore agreed to introduce each instrument separately next time. That way, (22) ______."
 ],
 [
  "#",
  [
   "whose usually performed on stage",
   "which usually performed on a platform",
   "that normally played on a stage",
   "who normally performed on a raised stage"
  ],
  "Musicians là người và chỗ trống làm chủ ngữ của performed. Mệnh đề chen giữa hai dấu phẩy dùng who, không dùng that. Whose cần danh từ theo sau.",
  null
 ],
 [
  "#",
  [
   "the performers allowed children to move freely around them",
   "the seats were arranged in rows",
   "the concert was delayed by an hour",
   "the floor was covered with rugs"
  ],
  "Chủ thể ngầm của expecting phải là người có thể đặt kỳ vọng. Chỉ performers phù hợp. Việc em bé bò tới đàn minh họa quyền di chuyển tự do.",
  null
 ],
 [
  "#",
  [
   "All of them asked for a much earlier start",
   "Several said they could not tell which instrument made which sound",
   "Most complained that the stools were too low",
   "Many wanted somewhere to leave their coats"
  ],
  "Therefore liên kết phản hồi với biện pháp giới thiệu từng nhạc cụ. Cách này giải quyết việc khó phân biệt âm thanh, không xử lý giờ diễn, ghế hay chỗ để áo.",
  null
 ],
 [
  "#",
  [
   "families could recognise individual sounds once the whole group began to play",
   "the hall could accommodate twice as many families",
   "the musicians would never have to rehearse together",
   "the audience would no longer need tickets"
  ],
  "That way chỉ việc nghe riêng từng nhạc cụ trước. Lợi ích trực tiếp là nhận ra từng âm khi cả nhóm hòa tấu. Không có căn cứ về sức chứa, tập luyện hay vé.",
  null
 ],
 [
  "What did June initially think discouraged visitors?",
  [
   "The spoon was too expensive",
   "The drawer was locked",
   "The writing was hard to read",
   "The recipes were incomplete"
  ],
  "Đoạn 1 nói June blamed the handwriting. Bà nghĩ chữ khó đọc, nhưng một khách đọc trôi chảy đã khiến bà xem lại giả thuyết ấy.",
  "At the harbour museum, a drawer full of handwritten recipes used to attract less attention than a single silver spoon. Visitors would glance at the faded cards and move on. The curator, June, blamed the handwriting until a visitor read a card aloud without difficulty and then asked why a museum about ships was collecting recipes.\nJune went back to the donation records. Nearly every card had belonged to a cook on a fishing boat. Some listed quantities for eighteen people. Others specified what to use when the last fresh onion was gone. The cards were evidence of how crews ate on long trips, but nothing on display made that connection clear.\nRather than squeeze another label into the drawer, June put a copy of one recipe beside a small cooking pot from the same boat. She asked visitors to work out how many times the cook would have to fill it to feed everyone. They could check their estimates by lifting a flap. Beneath it was a note from the cook describing how he served the crew in three shifts.\nThe experiment had an unexpected consequence. Former sailors began leaving accounts of their own meals at the front desk. June now changes the recipe every month and displays one of these accounts alongside it. She keeps the original cards in storage, away from the light that was gradually making the ink disappear."
 ],
 [
  "What did the visitor fail to understand?",
  [
   "Who owned the silver spoon",
   "How to pronounce a word",
   "Where to donate a card",
   "How the recipes related to ships"
  ],
  "Câu hỏi cuối đoạn 1 xoay quanh lý do bảo tàng tàu thuyền sưu tầm công thức. Khách đọc được chữ nên vấn đề là mối liên hệ với chủ đề bảo tàng.",
  null
 ],
 [
  "The word “Others” in paragraph 2 refers to ______.",
  [
   "cooks",
   "people",
   "boats",
   "cards"
  ],
  "Some listed quantities và Others specified cùng mô tả nội dung ghi trên các thẻ. Some và Others chia tập hợp cards thành hai nhóm.",
  null
 ],
 [
  "Why does the writer mention the last fresh onion?",
  [
   "To explain a change in fishing areas",
   "To illustrate how cooks coped with limited supplies",
   "To identify the crew's favourite food",
   "To show how vegetables were grown at sea"
  ],
  "Đoạn 2 nêu cách thay thế nguyên liệu khi dùng hết hành. Chi tiết này cho thấy đầu bếp phải xoay xở khi thực phẩm tươi cạn dần trên chuyến đi dài.",
  null
 ],
 [
  "What were visitors asked to estimate?",
  [
   "The cost of a meal",
   "The age of the pot",
   "How many potfuls were needed",
   "How long a journey lasted"
  ],
  "Đoạn 3 hỏi how many times phải đổ đầy nồi để đủ cho mọi người. Ba ca ăn trong ghi chú là thông tin để kiểm tra dự đoán.",
  null
 ],
 [
  "The word “it” in “Beneath it” refers to the ______.",
  [
   "flap",
   "pot",
   "drawer",
   "boat"
  ],
  "Ngay trước đó khách lật một tấm che để kiểm tra kết quả. Beneath it xác định vị trí ghi chú dưới tấm che ấy.",
  null
 ],
 [
  "Which development surprised June?",
  [
   "Retired seafarers contributed stories",
   "Visitors requested larger labels",
   "The writing became clearer",
   "A cook returned for his pot"
  ],
  "Đầu đoạn 4 gọi đây là unexpected consequence. Former sailors tự mang đến lời kể về bữa ăn, khác với những thẻ vốn đã có sẵn.",
  null
 ],
 [
  "Why does June use copies in the exhibition?",
  [
   "To hide the names of the cooks",
   "To correct the original quantities",
   "To protect the originals from fading",
   "To sell the cards to visitors"
  ],
  "Cuối đoạn 4 cho biết ánh sáng làm mực phai dần. Dùng bản sao cho phép trưng bày nội dung mà vẫn bảo quản bản gốc trong kho.",
  null
 ],
 [
  "What made the initial survey seem encouraging?",
  [
   "Passenger numbers had doubled",
   "Most respondents rated the signs positively",
   "Staff received no requests for help",
   "The renovation finished early"
  ],
  "Đoạn 1 nêu chín trên mười người được hỏi thấy biển rõ ràng. Đây là đánh giá tích cực, dù nhân viên vẫn phải chỉ đường nhiều lần.",
  "A railway company wanted to know whether passengers could find their way through its busiest station after a major renovation. Its first survey produced reassuring figures. Nine out of ten people interviewed on the departure platforms described the signs as clear. Yet staff at the ticket barriers were still answering hundreds of requests for directions every morning.\nA researcher pointed out that the interviewers had selected people who had already reached a platform. Anyone still wandering around the entrance hall had little chance of appearing in the results. Nor did the survey distinguish between passengers who had followed signs and those who had simply followed a familiar route from memory.\n[I] The company recruited volunteers who had never used the station. [II] Each received a ticket showing a destination and a departure time, but no platform number. [III] An observer walked several metres behind each volunteer, recording every pause and change of direction without offering advice. [IV] The volunteers explained their decisions only after the walk, as talking during the task might have altered their behaviour.\nA surprising pattern emerged. Most volunteers found the correct platform number on the electronic board almost immediately. The difficulty came a few steps later, where the route divided. A large arrow above a staircase pointed straight up. Regular travellers understood this to mean that they should continue ahead, past the stairs. Many newcomers climbed them instead. When the same arrow was moved to a sign at eye level beyond the staircase, far fewer volunteers made the wrong turn.\nThe company has since adopted this inexpensive change. It has resisted calls to remove all overhead signs, however. The trial took place between rush hours, when an unobstructed view of a low sign was almost guaranteed. At peak times, a single group of passengers with luggage might conceal it completely. A second trial will examine whether both signs can be used together without sending conflicting messages."
 ],
 [
  "Which group was least likely to be interviewed?",
  [
   "People waiting on a departure platform",
   "Commuters who knew the route",
   "Passengers who had reached the platform by following signs",
   "People still looking for a way out of the entrance hall"
  ],
  "Đoạn 2 chỉ ra thiên lệch do phỏng vấn ở sân ga. Người còn đang lạc ở sảnh chưa tới điểm phỏng vấn nên ít có cơ hội được hỏi.",
  null
 ],
 [
  "What could the survey NOT establish?",
  [
   "Where the interviews took place",
   "Whether respondents had relied on the signs",
   "How respondents rated the signs",
   "Whether the people interviewed had reached a platform"
  ],
  "Cuối đoạn 2 phân biệt đi theo biển với đi theo trí nhớ. Khảo sát biết người trả lời đã tới sân ga và đánh giá biển thế nào, nhưng không biết họ thực sự dựa vào đâu.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “To overcome both limitations, the researchers decided to observe first-time users from the start of their journeys.”",
  [
   "[I]",
   "[II]",
   "[III]",
   "[IV]"
  ],
  "Both limitations tóm hai hạn chế ở đoạn 2. Đặt tại [I] để giới thiệu giải pháp trước khi kể các bước tuyển người, giao vé và quan sát. Các vị trí sau chen ngang quy trình.",
  null
 ],
 [
  "Why did volunteers explain their choices after the walk?",
  [
   "The observer arrived late",
   "The station was too noisy",
   "They needed to compare tickets first",
   "Speaking might have influenced what they did"
  ],
  "Câu cuối đoạn 3 dùng as để nêu lý do. Vừa đi vừa nói có thể làm thay đổi hành vi, khiến kết quả kém tự nhiên.",
  null
 ],
 [
  "What did most volunteers accomplish easily?",
  [
   "Choosing the correct path at the fork",
   "Recognising the meaning of the overhead arrow",
   "Finding a number on the departure board",
   "Locating the ticket barriers on a map"
  ],
  "Đoạn 4 dùng almost immediately khi nói về tìm số sân ga. Vấn đề xuất hiện sau đó ở chỗ rẽ, khi người mới hiểu sai mũi tên.",
  null
 ],
 [
  "The word “them” in paragraph 4 refers to ______.",
  [
   "the stairs",
   "the volunteers",
   "the signs",
   "the regular travellers"
  ],
  "Climbed them nghĩa là leo lên cầu thang. Chủ ngữ là người mới đến, còn the stairs ở câu trước là đối tượng họ leo lên thay vì đi thẳng.",
  null
 ],
 [
  "Which change reduced errors in the trial?",
  [
   "Making the arrow larger",
   "Moving the arrow beyond the stairs",
   "Adding a platform number to each ticket",
   "Removing the electronic board"
  ],
  "Cuối đoạn 4 nêu same arrow được chuyển tới ngang tầm mắt phía sau cầu thang. Mũi tên không đổi kích cỡ và vé vẫn không ghi số sân ga.",
  null
 ],
 [
  "The word “conceal” in paragraph 5 is closest in meaning to ______.",
  [
   "replace",
   "damage",
   "hide",
   "illuminate"
  ],
  "Đoạn 5 đối lập unobstructed view lúc vắng với cảnh đám đông và hành lý che khuất biển. Hide diễn tả việc không còn nhìn thấy, không phải làm hỏng biển.",
  null
 ],
 [
  "Why is a second trial necessary?",
  [
   "The company plans to close the staircase",
   "The volunteers were all regular travellers",
   "The first trial found no improvement",
   "The first trial may not reflect crowded conditions"
  ],
  "Lần đầu diễn ra ngoài giờ cao điểm nên chưa biết biển thấp có bị che khi đông người. Đoạn 5 cho biết cần thử phối hợp hai biển trước khi quyết định.",
  null
 ]
]},9007:{name:'THPT · Đề độc lập 07',key:'CBADACDBACDBDBACDABCBCADCDABACBDDBCABADC',items:[
 [
  "#",
  [
   "submitting",
   "submit",
   "to submit",
   "submitted"
  ],
  "Invite somebody to do something là mời ai làm gì. Students là người được mời gửi bản thu, sau đó cần to submit.",
  "Read the announcement and choose the best option for each gap.\nTHE SOUND OF OUR STREET\nWhat does your neighbourhood sound like at dawn? This month, the local radio station is inviting students (1) ______ a short recording of their street. Entries must be no (2) ______ than one minute. Find a spot (3) ______ you can stand safely and listen for a while before pressing record. Please ask for (4) ______ before recording a private conversation. Our producers will listen to every entry and (5) ______ the final selection on Friday. The winning clips will be broadcast (6) ______ the end of the month."
 ],
 [
  "#",
  [
   "long",
   "longer",
   "longest",
   "length"
  ],
  "No longer than one minute là không dài quá một phút. Than yêu cầu dạng so sánh hơn, còn length là danh từ.",
  null
 ],
 [
  "#",
  [
   "where",
   "which",
   "whose",
   "what"
  ],
  "Spot chỉ địa điểm. Sau chỗ trống đã đủ chủ ngữ you và động từ stand, nên cần where diễn tả nơi có thể đứng an toàn.",
  null
 ],
 [
  "#",
  [
   "permit to",
   "permissible",
   "permitted",
   "permission"
  ],
  "Ask for permission là xin phép. For cần danh từ chỉ sự cho phép, không dùng tính từ permissible hay phân từ permitted.",
  null
 ],
 [
  "#",
  [
   "make",
   "do",
   "give",
   "build"
  ],
  "Make the final selection là đưa ra lựa chọn cuối cùng. Do và build không kết hợp với selection theo nghĩa quyết định chọn bài.",
  null
 ],
 [
  "#",
  [
   "on",
   "to",
   "at",
   "into"
  ],
  "At the end of the month chỉ thời điểm cuối tháng. On thường đứng trước ngày cụ thể. Into và to chỉ hướng.",
  null
 ],
 [
  "#",
  [
   "both",
   "all",
   "many",
   "each"
  ],
  "Jar số ít và đại từ it ở sau cho thấy thao tác áp dụng cho từng lọ. Each đi trực tiếp với danh từ đếm được số ít.",
  "Read the leaflet and choose the best option for each gap.\nSHOP WITH YOUR OWN JARS\nBring clean, dry jars to our refill counter. Before filling (7) ______ jar, place it on the scales and print a label showing its empty weight. The label allows us to charge you only (8) ______ the food inside. Choose as much rice or flour as you need, (9) ______ you buy a spoonful or a kilo. A member of staff can help you avoid (10) ______ different products in the same container. (11) ______ you forget your jars, you can borrow one of ours by paying a small (12) ______, which you receive back on return."
 ],
 [
  "#",
  [
   "of",
   "for",
   "about",
   "from"
  ],
  "Charge somebody for something là thu tiền của ai cho món gì. Ở đây cửa hàng chỉ thu tiền thực phẩm, không tính trọng lượng lọ.",
  null
 ],
 [
  "#",
  [
   "whether",
   "neither",
   "even",
   "unless"
  ],
  "Whether ... or ... diễn tả dù mua một thìa hay một cân. Neither phải đi với nor và sẽ phủ định cả hai.",
  null
 ],
 [
  "#",
  [
   "to mix",
   "mix",
   "mixing",
   "mixed"
  ],
  "Avoid đi với danh động từ. Avoid mixing là tránh trộn lẫn sản phẩm, còn to mix không theo sau avoid.",
  null
 ],
 [
  "#",
  [
   "Despite",
   "Unless",
   "Because of",
   "If"
  ],
  "Mượn lọ là phương án nếu quên mang theo. Unless mang nghĩa trừ khi nên đảo ngược điều kiện, hai cụm còn lại cần danh từ.",
  null
 ],
 [
  "#",
  [
   "income",
   "deposit",
   "profit",
   "fine"
  ],
  "Khoản nhận lại khi hoàn trả lọ là tiền cọc deposit. Fine là tiền phạt, profit và income là khoản thu nhập, không phải tiền bảo đảm.",
  null
 ],
 [
  "^a. Sam: It's just past the lifts on your left.~b. Bo: Excuse me, where's the returns desk?~c. Bo: Thanks. I'll take this sweater there.",
  [
   "a-c-b",
   "c-b-a",
   "b-c-a",
   "b-a-c"
  ],
  "Bo hỏi vị trí quầy trả hàng ở b, Sam chỉ đường ở a, Bo cảm ơn và dùng there chỉ quầy vừa được nhắc ở c.",
  null
 ],
 [
  "^a. Lin: That's too heavy for my bike.~b. Ravi: The model weighs about eight kilos.~c. Lin: How much does our bridge model weigh?~d. Lin: Perfect. I'll meet you by the school gate.~e. Ravi: My dad can take it in his van instead.",
  [
   "c-a-b-d-e",
   "c-b-a-e-d",
   "b-e-a-d-c",
   "e-c-d-a-b"
  ],
  "C hỏi khối lượng, b cho biết tám cân nên a nhận xét quá nặng. E đề xuất dùng xe tải thay thế rồi d đồng ý hẹn gặp.",
  null
 ],
 [
  "^a. Could I come in on Tuesday to look at them?~b. Dear Dr Green, I'm researching the history of the town swimming pool.~c. In particular, I need the plans drawn just before it opened in 1958.~d. Many thanks for your time. Mai~e. The librarian told me that your office keeps the original plans for public buildings.",
  [
   "b-e-c-a-d",
   "b-a-e-d-c",
   "e-b-d-c-a",
   "b-c-d-e-a"
  ],
  "Sau lời chào và đề tài ở b là lý do liên hệ văn phòng ở e. C thu hẹp loại bản vẽ cần tìm, a dùng them để xin xem và d kết thư.",
  null
 ],
 [
  "^a. Once the ink had dried, I peeled the leaves away.~b. Finally, I framed the print for my mother.~c. I began by collecting several fern leaves.~d. I arranged them on paper and rolled ink over them.~e. Their pale outlines stood out against the dark background.",
  [
   "c-a-d-b-e",
   "d-c-e-a-b",
   "c-d-a-e-b",
   "a-e-c-b-d"
  ],
  "C thu lá, d dùng them để xếp lá và lăn mực. Đợi khô mới bóc ở a, khi đó thấy hình ở e rồi mới đóng khung ở b.",
  null
 ],
 [
  "^a. Within weeks, the number of abandoned cups fell sharply.~b. These were too narrow for the wide paper cups sold at the station.~c. Passengers often left empty cups on the platform benches.~d. The railway company therefore replaced the lids with ones that had wider openings.~e. A cleaner traced the problem to the small holes in the recycling bins.",
  [
   "e-b-c-a-d",
   "c-d-a-e-b",
   "b-e-d-c-a",
   "c-e-b-d-a"
  ],
  "C nêu hiện tượng, e tìm ra các lỗ nhỏ. These ở b chỉ các lỗ đó. Therefore ở d dẫn tới thay nắp và a nêu kết quả sau vài tuần.",
  null
 ],
 [
  "#",
  [
   "the organisers would reward accurate predictions",
   "the route was marked with arrows",
   "the weather was expected to improve",
   "the walkers had bought new shoes"
  ],
  "Chủ thể reward phải là người tổ chức. Câu sau nêu việc ghi dự đoán thời gian, nên tiêu chí mới là độ chính xác của dự đoán.",
  "Choose the option that best completes each gap.\nFor years, the village of Brindle held a walking race in which the fastest person won. Last spring, a teacher proposed a different rule. Rather than reward speed, (18) ______. Before setting off, each walker wrote down a predicted finishing time.\nThe route, (19) ______, passed through narrow lanes and across a field. Watches and phones were left at the start to prevent walkers from (20) ______. Officials recorded each arrival without announcing the time.\nA retired cook completed the route in fifty-three minutes, exactly as she had predicted. (21) ______. She explained that she had walked the route to work for thirty years. (22) ______, she could judge the length of the journey without a clock."
 ],
 [
  "#",
  [
   "that was four kilometres long",
   "which was four kilometres long",
   "was four kilometres long",
   "whose four kilometres long"
  ],
  "Phần giữa hai dấu phẩy là mệnh đề quan hệ bổ sung thông tin về route. Dùng which và động từ was, không dùng that sau dấu phẩy.",
  null
 ],
 [
  "#",
  [
   "to check the time on their watches",
   "checked their times online",
   "checking their progress against the clock",
   "check their pace every minute"
  ],
  "Prevent somebody from doing something cần V-ing. Việc để đồng hồ và điện thoại lại nhằm ngăn người đi kiểm tra giờ.",
  null
 ],
 [
  "#",
  [
   "She had refused to make a prediction",
   "No other competitor matched a prediction so precisely",
   "All competitors had finished in ten minutes",
   "Nobody had reached the finish line"
  ],
  "Câu trước nói bà về đúng 53 phút dự đoán. Chỉ ý không ai khác chính xác như thế phù hợp với kết quả và dẫn sang lời giải thích.",
  null
 ],
 [
  "#",
  [
   "Despite never having visited the village",
   "Without knowing where the route went",
   "Having covered the same distance so often",
   "Although the route was entirely new to her"
  ],
  "Having covered diễn tả kinh nghiệm tích lũy trước đó. Ba mươi năm đi làm trên cùng lộ trình bác bỏ các phương án nói đường lạ.",
  null
 ],
 [
  "Why did simply making fewer rolls fail?",
  [
   "Demand varied from week to week",
   "The oven was too small",
   "Customers wanted sweeter bread",
   "The shop opened too late"
  ],
  "Đoạn 1 đối chiếu cuối tuần thừa bánh với khi hết trước chín giờ. Khác biệt giữa các thứ Bảy mới là nguyên nhân.",
  "A small bakery on Station Road used to throw away a tray of bread rolls almost every Saturday. The owner, Pia, tried baking fewer rolls, but on some weekends the last customer left empty-handed before nine. The trouble was not the average number of customers. It was the difference between one Saturday and the next.\nPia's assistant noticed that the first trains of the day often brought groups of cyclists. They wanted food that would fit in a jacket pocket. On weekends when engineering work closed the line, few of them came. The railway published its maintenance plans six weeks in advance, but Pia had never thought of consulting them.\nThe assistant began marking closure dates on the bakery calendar. On those mornings the bakers prepared less dough for rolls and used the spare oven space for large loaves, which local families bought throughout the day. Unsold rolls became rare, but a different problem emerged. Some cyclists arrived by bus despite the rail closures.\nNow a cycling club sends Pia a message on Friday evening with an estimate of the group size. She still checks the railway calendar, but she also keeps a little extra dough in the fridge. It can be shaped and baked in twenty minutes if more riders appear than expected."
 ],
 [
  "The phrase “empty-handed” in paragraph 1 means ______.",
  [
   "without paying for a purchase",
   "with a large order",
   "with no money left",
   "without buying anything"
  ],
  "Đoạn 1 nói bánh hết sớm sau khi giảm sản lượng. Khách ra về tay không vì không còn bánh mua, không phải vì không thanh toán.",
  null
 ],
 [
  "What made rolls suitable for the cyclists?",
  [
   "They came with free drinks",
   "They were sold on trains",
   "They were easy to carry",
   "They stayed hot all day"
  ],
  "Đoạn 2 nói đồ ăn vừa túi áo khoác. Đây là ưu điểm về tính tiện mang theo.",
  null
 ],
 [
  "The word “them” in the last sentence of paragraph 2 refers to ______.",
  [
   "jacket pockets",
   "cyclists",
   "trains",
   "maintenance plans"
  ],
  "Đoạn 2 dùng consulting them ngay sau thông tin công ty đường sắt công bố lịch bảo trì trước sáu tuần. Đối tượng để tra cứu là các kế hoạch này.",
  null
 ],
 [
  "What did the bakers make in the space left in the oven?",
  [
   "Large loaves",
   "Extra rolls",
   "Small cakes",
   "Hot meals"
  ],
  "Đoạn 3 nêu used the spare oven space for large loaves, tức tận dụng chỗ trống để làm ổ bánh lớn bán cho các gia đình.",
  null
 ],
 [
  "What complicated the new system?",
  [
   "The railway stopped publishing dates",
   "Some riders travelled by bus",
   "The bakery lost its calendar",
   "Families stopped buying bread"
  ],
  "Đoạn 3 nói dù đường sắt đóng, một số người vẫn đi xe buýt đến nên chỉ nhìn lịch tàu chưa đủ dự báo.",
  null
 ],
 [
  "In which paragraph is a direct message from potential customers mentioned?",
  [
   "Paragraph 4",
   "Paragraph 1",
   "Paragraph 2",
   "Paragraph 3"
  ],
  "Đoạn 4 nêu câu lạc bộ xe đạp nhắn ước lượng số người tối thứ Sáu. Lịch tàu trong đoạn 2 do bên vận tải cung cấp.",
  null
 ],
 [
  "What is the main advantage of keeping dough in the fridge?",
  [
   "The railway can change its timetable",
   "The shop can close earlier",
   "The bakery can respond to unexpected arrivals",
   "Cyclists can bake their own food"
  ],
  "Đoạn 4 nói bột dự phòng có thể tạo hình và nướng trong hai mươi phút khi khách đến đông hơn dự tính.",
  null
 ],
 [
  "What prompted the geologist's request?",
  [
   "A new platform was built",
   "Part of the arch broke away",
   "A camera was stolen",
   "Visitors complained about a fence"
  ],
  "Đoạn 1 nêu bão làm rơi khối đá lớn, từ đó nhà địa chất muốn truy lại dấu nứt nhỏ trong ảnh cũ.",
  "Visitors to a coastal reserve often photograph the same stone arch from a viewing platform. For years the photographs were treated as souvenirs. Then a winter storm removed a large block from the arch, and a geologist asked whether older photographs could reveal when smaller cracks had first appeared.\nThe reserve invited people to upload pictures taken before the storm. Within a month it received over two thousand files. Many were unsuitable because the arch occupied only a tiny part of the frame. Others were sharp enough, yet their dates could not be trusted. A camera that had been reset after a battery change might label a recent picture as several years old.\n[I] The research team looked for events in the background that could be dated independently. [II] For example, a temporary red fence had surrounded the platform during repairs for just nine days in April. [III] A photograph showing that fence could therefore be assigned to a short period even if its digital date was wrong. [IV] The technique was useful, although only a fraction of the images contained such clues.\nA second obstacle was the changing position of the photographer. Even a small step sideways could make a crack appear wider. To compare images, the researchers identified three fixed points on the distant cliff and adjusted the pictures until those points lined up. They rejected images taken from boats, where the viewing angle differed too greatly from that of the platform.\nThe final sequence showed that one crack had been visible for at least twelve years. It did not tell the team exactly when the crack had formed, since the oldest usable picture already showed it. The reserve has now installed a simple metal bracket on the platform. Visitors can rest a phone against it to take a photograph from a consistent position, creating a record that future researchers should find easier to interpret."
 ],
 [
  "Why were many photographs considered unsuitable?",
  [
   "The files were too large",
   "They had all been taken at night",
   "The platform was always empty",
   "The arch appeared too small"
  ],
  "Đoạn 2 nói cổng đá chỉ chiếm phần rất nhỏ trong khung hình. Kích thước chủ thể khác với dung lượng tệp.",
  null
 ],
 [
  "The word “their” in paragraph 2 refers to ______.",
  [
   "camera batteries",
   "visitors",
   "cracks",
   "other photographs"
  ],
  "Đoạn 2 có Others thay cho các ảnh khác đủ nét. Their dates là ngày của chính những ảnh đó.",
  null
 ],
 [
  "What could cause an incorrect digital date?",
  [
   "Using a distant cliff as a reference",
   "Resetting a camera after changing its battery",
   "Installing a phone bracket",
   "Photographing a red fence"
  ],
  "Đoạn 2 nhắc máy ảnh đặt lại sau khi thay pin có thể gán ngày cũ cho ảnh mới. Các hoạt động khác giúp kiểm chứng hoặc chuẩn hóa ảnh.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “The maintenance office had kept a precise record of when it went up and came down.”",
  [
   "[I]",
   "[II]",
   "[III]",
   "[IV]"
  ],
  "It cần một vật được dựng lên và tháo xuống nên câu phải đứng sau khi giới thiệu hàng rào đỏ. Hồ sơ ngày tháng giải thích therefore ở câu kế, tức vị trí III.",
  null
 ],
 [
  "The word “fraction” in paragraph 3 is closest in meaning to ______.",
  [
   "small proportion",
   "complete set",
   "printed copy",
   "clear majority"
  ],
  "Only a fraction cho thấy chỉ một phần nhỏ bức ảnh có manh mối, giới hạn tính hữu ích của cách làm.",
  null
 ],
 [
  "Why were three points on the cliff selected?",
  [
   "To identify the oldest visitor",
   "To align images taken from slightly different positions",
   "To calculate the price of repairs",
   "To choose a site for a new boat"
  ],
  "Đoạn 4 cho biết điều chỉnh ảnh đến khi ba điểm cố định trùng nhau. Việc này giảm sai lệch góc nhìn.",
  null
 ],
 [
  "Which photographs were excluded because of their viewing angle?",
  [
   "Those taken from boats",
   "Those showing the fence",
   "Those taken in April",
   "Those supplied by visitors"
  ],
  "Đoạn 4 nói ảnh từ thuyền khác góc nhìn trên bục quá nhiều nên bị loại. Ảnh hàng rào lại hữu ích để định ngày.",
  null
 ],
 [
  "What can be concluded about the age of the crack?",
  [
   "It formed exactly twelve years ago",
   "It first appeared after the storm",
   "It is younger than the newest picture",
   "It may be older than twelve years"
  ],
  "Đoạn 5 dùng at least vì ảnh dùng được cũ nhất đã có vết nứt. Đây là giới hạn tuổi tối thiểu chứ không phải ngày hình thành chính xác.",
  null
 ],
 [
  "What is the purpose of the metal bracket?",
  [
   "To prevent all storm damage",
   "To widen the platform",
   "To standardise future photographs",
   "To display printed souvenirs"
  ],
  "Đoạn 5 nói đặt điện thoại tựa vào giá để chụp từ vị trí nhất quán, giúp so sánh ảnh về sau.",
  null
 ]
]},9006:{name:'THPT · Đề độc lập 06',key:'DBCACDBABDCABDACACBDADBCDCABBCADACDBCBDA',items:[
 [
  "#",
  [
   "up",
   "along",
   "back",
   "out"
  ],
  "Find out là khám phá câu trả lời cho câu hỏi về âm thanh của nhà in. Ba tiểu từ còn lại không tạo cụm mang nghĩa này với find.",
  "Read the announcement and choose the best option for each gap.\nNIGHT AT THE PRINT SHOP\nWhat did a newspaper office sound like a century ago? Find (1) ______ at our evening workshop on 9 July. Visitors will have the chance (2) ______ a short headline in metal type. Each group will work with a printer (3) ______ trained at the original shop. Please wear clothes that you don't mind (4) ______ dirty. We provide all the necessary (5) ______, including ink and paper. Book early, as the workshop is limited (6) ______ twelve people."
 ],
 [
  "#",
  [
   "set",
   "to set",
   "setting",
   "to setting"
  ],
  "Have the chance to do something là có cơ hội làm gì. Set a headline in metal type nghĩa là sắp chữ kim loại để in tiêu đề.",
  null
 ],
 [
  "#",
  [
   "which",
   "whose",
   "who",
   "where"
  ],
  "A printer ở đây là người thợ từng học nghề tại xưởng. Who làm chủ ngữ của trained, còn whose phải đi với danh từ và where dùng cho nơi chốn.",
  null
 ],
 [
  "#",
  [
   "getting",
   "get",
   "to get",
   "got"
  ],
  "Mind đi với danh động từ. Clothes that you don't mind getting dirty là quần áo bạn không ngại làm bẩn.",
  null
 ],
 [
  "#",
  [
   "materially",
   "materialise",
   "materials",
   "materialised"
  ],
  "Sau tính từ necessary cần danh từ. Ink and paper là hai vật liệu cụ thể nên chọn materials, không dùng trạng từ hoặc động từ.",
  null
 ],
 [
  "#",
  [
   "at",
   "on",
   "from",
   "to"
  ],
  "Be limited to chỉ giới hạn tối đa. Ở đây lớp chỉ nhận mười hai người, không phải thời điểm hay nơi tổ chức.",
  null
 ],
 [
  "#",
  [
   "every",
   "all",
   "each",
   "much"
  ],
  "Residents là danh từ đếm được số nhiều. All dùng trực tiếp với danh từ này, mỗi từ each và every đòi hỏi số ít, much dùng với danh từ không đếm được.",
  "Read the leaflet and choose the best option for each gap.\nKEEP THE COURTYARD QUIET\nOur courtyard is open to (7) ______ residents, including those in the new building. Sound travels easily between the walls. (8) ______ this reason, please use headphones when watching videos. If you are expecting a delivery, ask the driver to (9) ______ you by phone instead of sounding the horn. The gate now has a device (10) ______ it from slamming shut. If it stops working, (11) ______ the fault to the caretaker. Your help will make a real (12) ______ to neighbours who work at night."
 ],
 [
  "#",
  [
   "For",
   "At",
   "To",
   "Of"
  ],
  "For this reason nghĩa là vì lý do đó. Câu trước giải thích âm thanh dễ lan giữa các bức tường, câu sau nêu biện pháp dùng tai nghe.",
  null
 ],
 [
  "#",
  [
   "contact with",
   "contact",
   "contacting",
   "contact to"
  ],
  "Ask somebody to do something cần động từ nguyên mẫu. Contact là ngoại động từ nhận trực tiếp tân ngữ you, không thêm giới từ.",
  null
 ],
 [
  "#",
  [
   "prevented",
   "prevents",
   "has prevented",
   "preventing"
  ],
  "Device là vật ngăn cổng đóng sầm nên dùng hiện tại phân từ preventing, rút từ which prevents. Mệnh đề chính đã có has.",
  null
 ],
 [
  "#",
  [
   "say",
   "tell",
   "report",
   "discuss"
  ],
  "Report a fault to somebody là báo sự cố cho ai. Tell thường đặt người nghe ngay sau động từ, discuss dùng with, còn say không diễn đạt việc báo hỏng thiết bị ở đây.",
  null
 ],
 [
  "#",
  [
   "difference",
   "different",
   "differ",
   "differently"
  ],
  "Make a real difference to là tạo thay đổi đáng kể cho ai. Sau a real cần danh từ số ít, ba từ còn lại là tính từ, động từ và trạng từ.",
  null
 ],
 [
  "^a. Ana: Thanks. I'll bring them back after lunch.~b. Ana: May I borrow your scissors?~c. Jon: Sure. They're in the top drawer.",
  [
   "a-b-c",
   "b-c-a",
   "c-a-b",
   "b-a-c"
  ],
  "Ana hỏi mượn kéo ở b. Jon đồng ý và chỉ chỗ ở c rồi Ana cảm ơn và hứa trả ở a. Them thay cho scissors.",
  null
 ],
 [
  "^a. Mai: Then let's take the earlier one and have breakfast there.~b. Dan: The ferry leaves at nine.~c. Dan: Good idea. I'll book the seven o'clock train.~d. Mai: What time does the ferry leave?~e. Dan: The eight o'clock train won't get us to the port in time.",
  [
   "d-e-c-a-b",
   "b-d-a-e-c",
   "e-b-d-c-a",
   "d-b-e-a-c"
  ],
  "Câu hỏi d dẫn tới giờ tàu thủy ở b. Dan chỉ ra chuyến tàu hỏa tám giờ quá muộn ở e nên Mai đề xuất chuyến sớm hơn ở a. C chốt giờ đặt vé.",
  null
 ],
 [
  "^a. Could you check whether anyone handed it in?~b. Kind regards, Leo~c. Dear Ms Bell, I attended your pottery workshop yesterday.~d. It has my initials on the inside cover.~e. On the way home, I realised I'd left my sketchbook by the sink.",
  [
   "c-e-d-a-b",
   "e-d-c-a-b",
   "c-a-b-e-d",
   "c-d-e-b-a"
  ],
  "Thư bắt đầu bằng lời chào và sự kiện ở c. E giới thiệu quyển sổ để it ở d có đối tượng tham chiếu. Sau đặc điểm nhận dạng là lời nhờ tìm a và chữ ký b.",
  null
 ],
 [
  "^a. A few minutes later, tiny bubbles appeared on the surface.~b. Finally, I poured the mixture into the flour.~c. I started by warming some water in a cup.~d. I stirred a spoonful of yeast into the warm water.~e. Those bubbles showed that the yeast was active.",
  [
   "c-a-b-d-e",
   "d-e-a-b-c",
   "c-d-a-e-b",
   "a-e-c-d-b"
  ],
  "C làm ấm nước, d cho men vào. A mô tả bọt xuất hiện để e giải thích dấu hiệu men hoạt động. Finally ở b kết thúc quy trình.",
  null
 ],
 [
  "^a. The new benches now give them somewhere to rest halfway up.~b. Many older residents used to avoid the steep path to the clinic.~c. In response, the council installed two benches at that very spot.~d. They told the council that the climb was too long without a break.~e. Several suggested the flat stretch beside the fountain as a good stopping point.",
  [
   "b-d-e-c-a",
   "b-c-a-e-d",
   "e-c-b-d-a",
   "d-e-a-b-c"
  ],
  "B giới thiệu cư dân, d nêu trở ngại, e chỉ vị trí gợi ý. That very spot ở c chỉ đoạn bằng bên đài phun nước. A mô tả lợi ích sau khi lắp ghế.",
  null
 ],
 [
  "#",
  [
   "nobody had ever lost an umbrella",
   "the station had stopped selling tickets",
   "staff struggled to identify the right umbrella",
   "every umbrella had a different colour"
  ],
  "Đoạn đầu nhấn mạnh rất nhiều ô đen giống nhau nên nhân viên khó xác định đúng chiếc. Câu sau khẳng định mô tả màu không giúp ích, loại phương án mỗi chiếc một màu.",
  "Choose the option that best completes each gap.\nAt a bus station in the hills, passengers used to leave behind dozens of identical black umbrellas every rainy season. When someone came to collect one, (18) ______. A description of its colour was of little help.\nA station assistant proposed a simple solution. Instead of tying a label to each umbrella, (19) ______. The camera was placed above a sheet of white paper, (20) ______. The resulting images showed tiny scratches and repairs that the owners often recognised.\nThe photographs were kept behind the counter. Passengers first described a distinctive mark and only then (21) ______. This reduced the risk of people simply picking out an umbrella they liked. Within two months the number of successful returns had risen sharply, (22) ______."
 ],
 [
  "#",
  [
   "the handles were photographed by her",
   "she photographed its handle from above",
   "the station was beside a hill",
   "the rainy season had ended"
  ],
  "Chủ thể thực hiện tying cũng phải là chủ ngữ mệnh đề sau. She chỉ nữ nhân viên đề xuất cách chụp tay cầm. Dùng handles làm chủ ngữ sẽ khiến tay cầm trở thành đối tượng tự buộc nhãn.",
  null
 ],
 [
  "#",
  [
   "whose provided a plain background for the close-ups",
   "that provided a plain background for the close-ups",
   "provided a plain background for the close-ups",
   "which provided a plain background for the close-ups"
  ],
  "Sau dấu phẩy cần mệnh đề quan hệ không hạn định. Which chỉ tờ giấy tạo nền trơn. That không dùng ở đây, whose cần danh từ và provided đứng riêng làm câu sai cấu trúc.",
  null
 ],
 [
  "#",
  [
   "were shown a small selection of images",
   "being shown a small selection of images",
   "to show them a small selection of images",
   "having been shown a small selection of images"
  ],
  "Passengers là chủ ngữ chung của described và were shown. Người đi xe được cho xem ảnh sau khi mô tả. Các dạng còn lại không tạo vị ngữ chia thì song song.",
  null
 ],
 [
  "#",
  [
   "because nobody came to claim lost property",
   "even though all records had been destroyed before use",
   "so the number of successful returns had fallen",
   "although the station had spent very little on the change"
  ],
  "Số ô trả đúng chủ tăng mạnh dù giải pháp ít tốn kém. Các ý không ai đến nhận, hủy dữ liệu hoặc số lượt trả giảm đều mâu thuẫn với kết quả đã nêu.",
  null
 ],
 [
  "Where were films shown after the cinema closed?",
  [
   "In a furniture shop",
   "In a school hall",
   "In the town library",
   "In a nearby village"
  ],
  "Đoạn 1 nêu screening films in a school hall. Cửa hàng nội thất ở đoạn 2 là nguồn vật liệu, không phải nơi chiếu phim.",
  "When a small town lost its only cinema, a group of residents began screening films in a school hall. The hall was available on Fridays, but the wooden chairs made long films uncomfortable. Buying new seats would have used up the entire budget for the year.\nA resident named Sal offered an alternative. Her furniture shop received sofas wrapped in thick fabric during transport. The supplier used to collect the covers and throw them away. Sal persuaded the supplier to let the group keep the clean ones. Volunteers cut them into squares and filled them with scraps of wool to make cushions.\nAt the first screening, the cushions looked identical. People returning after the interval struggled to find their seats. The following week, children from the school drew a different animal on each cover. A visitor could now simply remember a fox or a whale instead of a row and seat number.\nThe group has since received requests for sets of cushions from two nearby villages. Rather than sell the finished products, the volunteers have offered to run a workshop in each village. They hope that local shops there will supply the fabric, leaving the original group enough material for repairs."
 ],
 [
  "Why did the group decide against buying seats?",
  [
   "The hall had no space for them",
   "The school refused permission",
   "They would have cost the whole annual budget",
   "Deliveries were unavailable on Fridays"
  ],
  "Đoạn 1 nói used up the entire budget for the year, nghĩa là dùng hết khoản tiền cả năm. Thứ Sáu chỉ là ngày được dùng hội trường.",
  null
 ],
 [
  "The word “them” in the final sentence of paragraph 2 refers to ______.",
  [
   "sofas",
   "suppliers",
   "volunteers",
   "clean covers"
  ],
  "Đoạn 2 cho biết nhóm giữ các tấm bọc sạch. Đó là thứ được cắt thành hình vuông rồi nhồi len, không phải ghế hay người.",
  null
 ],
 [
  "What had previously happened to the fabric after delivery?",
  [
   "It was sold to schools",
   "It was returned to customers",
   "It was discarded",
   "It was made into clothing"
  ],
  "Đoạn 2 dùng throw them away, đồng nghĩa với discard là vứt bỏ. Sal thuyết phục nhà cung cấp thay đổi cách xử lý này.",
  null
 ],
 [
  "The word “interval” in paragraph 3 is closest in meaning to ______.",
  [
   "break",
   "performance",
   "journey",
   "argument"
  ],
  "Đoạn 3 nói người xem quay lại chỗ ngồi sau interval, tức giờ nghỉ giữa buổi chiếu. Không có chuyến đi hay cuộc tranh luận.",
  null
 ],
 [
  "What problem did the animal drawings solve?",
  [
   "The wool kept falling out",
   "People could recognise their seats",
   "The films were too long",
   "The hall was difficult to locate"
  ],
  "Đoạn 3 cho biết các hình con vật khác nhau thay cho việc ghi nhớ hàng ghế và số ghế. Độ dài phim không thay đổi.",
  null
 ],
 [
  "In which paragraph does the writer describe plans to teach others?",
  [
   "Paragraph 1",
   "Paragraph 4",
   "Paragraph 2",
   "Paragraph 3"
  ],
  "Đoạn 4 nói run a workshop in each village, tức tổ chức buổi hướng dẫn ở mỗi làng. Đoạn 2 chỉ mô tả cách nhóm tự làm đệm.",
  null
 ],
 [
  "Why does the group want other shops to provide material?",
  [
   "To increase sales of new sofas",
   "To reduce the number of workshops",
   "To keep enough fabric for local repairs",
   "To replace the drawings with numbers"
  ],
  "Đoạn 4 kết bằng enough material for repairs. Nhóm cần giữ vật liệu để sửa đệm, không định bán sản phẩm hay bỏ hình vẽ.",
  null
 ],
 [
  "What limitation of light traps is raised in paragraph 1?",
  [
   "They may attract an unrepresentative sample",
   "They cannot be moved between sites",
   "They are expensive to maintain",
   "They operate only in winter"
  ],
  "Đoạn 1 đặt câu hỏi liệu mẫu bắt được có chỉ gồm những con bị ánh sáng thu hút mạnh. Portable còn cho biết bẫy di chuyển được.",
  "In many towns, the first warm evening of spring brings a familiar sight: hundreds of winged insects circling street lamps. Researchers studying moths have long used small portable lights to attract them for counting. The method is convenient, but it leaves a question unanswered. Do the insects caught beside a lamp represent the wider population, or only those most strongly drawn to light?\nA team working in an old orchard tried a different approach. On alternate nights they set out either a light trap or a tray of ripe fruit beneath the same tree. A camera above the tray photographed its visitors. The team avoided using both devices together because the light might alter the behaviour of insects approaching the fruit.\nThe light trap recorded twice as many individual moths as the tray. Yet the fruit attracted several species that never appeared in the trap. Most of these fed on fallen fruit as adults. Their absence from the light records had previously led the orchard manager to suspect that they no longer lived there.\n[I] Counting the visitors in the photographs proved difficult. [II] A single moth could leave the tray and come back minutes later. [III] The researchers therefore decided to record only the greatest number of each species visible in any one photograph per night. [IV] This conservative measure almost certainly missed some individuals, but it reduced the chance of counting the same insect repeatedly.\nThe orchard now keeps separate records for the two methods. The manager uses the light trap to compare current catches with those of earlier years, while the fruit tray provides a check on species that the lamp tends to miss. Simply adding the two totals together, the researchers warn, would give a misleading impression of precision."
 ],
 [
  "What did the team keep the same when switching methods?",
  [
   "The food used as bait",
   "The number of visitors",
   "The time between photographs",
   "The tree used for the survey"
  ],
  "Đoạn 2 ghi beneath the same tree. Nhóm thay phương pháp theo đêm nhưng giữ nguyên cây khảo sát. Không có thông tin cố định số cá thể hay khoảng cách giữa các ảnh.",
  null
 ],
 [
  "Why were the devices used on different nights?",
  [
   "Light could influence visits to the fruit",
   "There was only one power outlet",
   "The camera could not work in darkness",
   "The fruit needed a week to ripen"
  ],
  "Đoạn 2 nêu ánh sáng có thể thay đổi hành vi của côn trùng đến gần trái cây. Đây là lý do tách hai phương pháp.",
  null
 ],
 [
  "Which finding challenged the manager's earlier belief?",
  [
   "The fruit attracted twice as many individuals",
   "The orchard contained no fallen fruit",
   "Some species missing from trap records visited the fruit",
   "All species responded equally to light"
  ],
  "Đoạn 3 cho thấy một số loài từng bị cho là biến mất thực ra vẫn đến khay quả. Số cá thể ở bẫy đèn mới là gấp đôi.",
  null
 ],
 [
  "The word “Their” in paragraph 3 refers to ______.",
  [
   "the orchard workers",
   "the light records",
   "the fallen fruit",
   "the species seen only at the fruit tray"
  ],
  "Đoạn 3 nói các loài xuất hiện ở khay nhưng không ở bẫy. Their absence chính là việc những loài đó vắng mặt trong hồ sơ bẫy đèn.",
  null
 ],
 [
  "Where in paragraph 4 does this sentence best fit? “Adding up every appearance would thus inflate the estimate.”",
  [
   "[I]",
   "[III]",
   "[II]",
   "[IV]"
  ],
  "Đoạn 4 phải nêu việc cùng một con quay lại trước khi dùng thus chỉ hệ quả đếm thừa. Sau vị trí III là quyết định đổi cách đếm để giải quyết việc này.",
  null
 ],
 [
  "Suppose three photos on one night show two, five and four moths of one species. What number would the team record?",
  [
   "Eleven",
   "Four",
   "Five",
   "Two"
  ],
  "Đoạn 4 quy định lấy số lớn nhất trong một ảnh của từng loài mỗi đêm. Giá trị lớn nhất trong 2, 5, 4 là 5 chứ không cộng thành 11.",
  null
 ],
 [
  "The word “conservative” in paragraph 4 is closest in meaning to ______.",
  [
   "expensive",
   "cautious",
   "automatic",
   "temporary"
  ],
  "Đoạn 4 thừa nhận có thể bỏ sót nhưng hạn chế đếm trùng. Conservative chỉ cách ước lượng thận trọng, không nói về chi phí hay thời hạn.",
  null
 ],
 [
  "Why does the manager continue using the light trap?",
  [
   "To eliminate the need for cameras",
   "To prevent fruit from falling",
   "To confirm that all moths prefer light",
   "To maintain comparisons with previous years"
  ],
  "Đoạn 5 nói compare current catches with those of earlier years. Giữ phương pháp cũ giúp đối chiếu qua năm, khay quả vẫn được dùng song song.",
  null
 ],
 [
  "Which title best captures the main point of the passage?",
  [
   "Two ways of counting reveal different aspects of moth life",
   "How to remove all insects from an orchard",
   "Why portable lamps are replacing cameras",
   "The decline of fruit production in towns"
  ],
  "Đoạn 1 nêu giới hạn của đèn, đoạn 2 đến 4 thử khay quả và đánh giá sai số, đoạn 5 giữ riêng hai nguồn dữ liệu. Mục tiêu là khảo sát chứ không diệt côn trùng.",
  null
 ]
]},9005:{name:'THPT · Đề độc lập 05',key:'CBDACABDACDBADBCACBDDCABDBACCDABCBADACBD',items:[
 [
  "#",
  [
   "what",
   "which",
   "how",
   "whose"
  ],
  "Wondered how hỏi cách máy hoạt động. A radio đã là chủ ngữ, work không cần tân ngữ và không có danh từ để whose bổ nghĩa ở vị trí này.",
  "Read the announcement and choose the best option for each gap.\nBUILD A RADIO IN A DAY\nHave you ever wondered (1) ______ a radio can work without a battery? Join us (2) ______ Saturday morning at the science centre. Each participant will receive a small kit (3) ______ all the parts needed to build a crystal radio. Our tutors will show you how to (4) ______ the instructions and test your set. No (5) ______ knowledge of electronics is necessary. Places are limited, so remember (6) ______ online before Thursday."
 ],
 [
  "#",
  [
   "in",
   "on",
   "at",
   "by"
  ],
  "Dùng on với buổi của một ngày cụ thể như on Saturday morning. In the morning dùng khi không nêu thứ, at đi với giờ, by chỉ hạn chót.",
  null
 ],
 [
  "#",
  [
   "contained",
   "contains",
   "contain",
   "containing"
  ],
  "Kit là vật chứa linh kiện nên cần phân từ chủ động containing, rút gọn từ which contains. Động từ chính của câu đã là will receive.",
  null
 ],
 [
  "#",
  [
   "follow",
   "chase",
   "pursue",
   "track"
  ],
  "Follow the instructions là làm theo hướng dẫn. Chase và pursue diễn tả đuổi theo hoặc theo đuổi, track là theo dõi diễn biến.",
  null
 ],
 [
  "#",
  [
   "previously",
   "priority",
   "prior",
   "prioritise"
  ],
  "Prior knowledge là kiến thức sẵn có. Cần tính từ bổ nghĩa cho knowledge, không phải trạng từ previously, danh từ priority hay động từ prioritise.",
  null
 ],
 [
  "#",
  [
   "to register",
   "register",
   "registering",
   "registered"
  ],
  "Remember to register là nhớ thực hiện việc đăng ký sắp tới. Remember registering là nhớ lại việc đã đăng ký, trái với lời nhắc trước hạn.",
  null
 ],
 [
  "#",
  [
   "Therefore",
   "However",
   "Similarly",
   "Consequently"
  ],
  "Câu sau nêu giới hạn của giải pháp trồng cây nên cần từ chuyển ý tương phản However. Therefore và Consequently chỉ kết quả, Similarly chỉ sự tương đồng.",
  "Read the leaflet and choose the best option for each gap.\nA COOLER WALK HOME\nTrees can make a short walk far more pleasant in summer. (7) ______, not every street has room for them. On narrow pavements, shop owners can (8) ______ shade by fitting small awnings. A row of awnings also reduces the (9) ______ of sunlight reaching shop windows. Choose fabrics (10) ______ reflect light rather than absorb it. Ask a neighbour to help you (11) ______ accurate measurements before ordering. For advice on planning rules, get in touch (12) ______ the town office."
 ],
 [
  "#",
  [
   "perform",
   "obtain from",
   "commit",
   "provide"
  ],
  "Provide shade là tạo bóng mát cho người đi bộ bằng mái che. Perform chỉ thực hiện, commit không kết hợp với shade và obtain from sai trật tự ở đây.",
  null
 ],
 [
  "#",
  [
   "amount",
   "number",
   "few",
   "several"
  ],
  "Sunlight không đếm được nên dùng the amount of sunlight. Number dùng cho danh từ đếm được số nhiều, few và several không đứng sau the theo cấu trúc này.",
  null
 ],
 [
  "#",
  [
   "who",
   "whose",
   "that",
   "where"
  ],
  "That thay cho fabrics và làm chủ ngữ của reflect. Who chỉ người, whose cần danh từ theo sau và where chỉ nơi chốn.",
  null
 ],
 [
  "#",
  [
   "do",
   "put",
   "bring",
   "take"
  ],
  "Take measurements là đo đạc, ở đây cần đo chính xác trước khi đặt hàng. Ba động từ còn lại không kết hợp tự nhiên với measurements theo nghĩa này.",
  null
 ],
 [
  "#",
  [
   "for",
   "with",
   "by",
   "about"
  ],
  "Get in touch with somebody nghĩa là liên lạc với ai. Town office là bên cần liên hệ, không phải chủ đề hay phương tiện liên hệ.",
  null
 ],
 [
  "^a. Ben: It's in the pocket of your backpack.~b. Lan: Thanks! I can get on the bus now.~c. Lan: Have you seen my travel pass?",
  [
   "c-a-b",
   "a-c-b",
   "b-c-a",
   "c-b-a"
  ],
  "Lan hỏi tìm thẻ ở c, Ben cho biết vị trí ở a. Lời cảm ơn và kết quả lên được xe ở b khép lại hội thoại.",
  null
 ],
 [
  "^a. Jo: Could we paint the wall after school?~b. Pat: Great, I'll bring two brushes tomorrow.~c. Pat: Not today. The plaster is still wet.~d. Pat: Yes, it should be dry by then.~e. Jo: What about tomorrow afternoon, then?",
  [
   "a-d-c-e-b",
   "e-c-a-b-d",
   "c-b-e-a-d",
   "a-c-e-d-b"
  ],
  "Đề nghị sơn ở a bị từ chối vì tường ướt ở c. Jo đổi ngày ở e, by then trong d chỉ ngày mới. Pat chốt mang cọ ở b.",
  null
 ],
 [
  "^a. Could you send me the name of the recording?~b. Best wishes, An~c. Dear Elena, thank you for yesterday's dance class.~d. I'd love to practise those steps at home.~e. I especially enjoyed the last dance we did to the violin music.",
  [
   "c-a-e-b-d",
   "c-e-d-a-b",
   "e-d-c-a-b",
   "c-b-d-e-a"
  ],
  "Sau lời chào c, e xác định điệu nhảy mà those steps ở d nhắc lại. Mong muốn tập ở nhà dẫn tới yêu cầu tên bản thu a, cuối cùng là lời chào b.",
  null
 ],
 [
  "^a. Once it had cooled, I poured it into a shallow tray.~b. The next morning the mixture was firm enough to cut.~c. I began by heating apple juice with a little sugar and agar.~d. I cut it into stars for my niece's birthday party.~e. I then left the tray in the fridge overnight.",
  [
   "a-c-e-d-b",
   "c-e-d-a-b",
   "c-a-e-b-d",
   "b-d-c-e-a"
  ],
  "Đun hỗn hợp ở c, để nguội rồi đổ ra khay ở a. Khay được làm lạnh qua đêm ở e, sáng hôm sau đông lại ở b mới có thể cắt ở d.",
  null
 ],
 [
  "^a. As a result, far fewer books were returned late.~b. The librarians traced the problem to the early closing time.~c. Last autumn our school library recorded a sharp rise in overdue books.~d. This simple change let players drop off books on their way home.~e. They installed a return box beside the sports gate, which stays open after training.",
  [
   "c-b-e-d-a",
   "c-d-b-a-e",
   "b-d-c-e-a",
   "e-a-c-b-d"
  ],
  "C nêu hiện tượng, b tìm nguyên nhân. They ở e là thủ thư vừa nhắc. This simple change ở d là việc đặt hộp, còn a tổng kết kết quả.",
  null
 ],
 [
  "#",
  [
   "the equipment was beyond their budget",
   "old bottles were easy to find",
   "they made traps from old bottles",
   "the playground was near the beach"
  ],
  "Chủ thể ngầm của buying phải là người mua, tức nhóm học sinh. They nối đúng chủ thể và giải thích vì sao câu sau nói về từng chai.",
  "Choose the option that best completes each gap in the following passage.\nAt a coastal school, a group of students wanted to know how much sand the wind carried across their playground. Instead of buying expensive equipment, (18) ______. Each bottle had a narrow opening on one side to catch grains blowing past.\nThe bottles, (19) ______, were emptied at the end of each school day. To make the comparison fair, the students weighed the sand only after (20) ______. Wet sand, they had discovered, could be surprisingly heavy.\nA week of strong winds produced an unexpected result. The bottle nearest the sea collected less sand than one by the bicycle racks. (21) ______. To test this idea, the students moved the racks but left the bottles in place. (22) ______, lending support to their explanation."
 ],
 [
  "#",
  [
   "that were fixed at equal heights",
   "which were fixed at equal heights",
   "were fixed at equal heights",
   "whose were fixed at equal heights"
  ],
  "Mệnh đề phụ đặt giữa hai dấu phẩy bổ sung thông tin cho bottles nên dùng which. Không dùng that trong mệnh đề không hạn định và không thể thêm một động từ chính độc lập.",
  null
 ],
 [
  "#",
  [
   "they soaked it in water",
   "it had become wetter",
   "they mixed it with wet soil",
   "it had dried completely"
  ],
  "Cát ướt nặng hơn nên để so sánh công bằng cần đợi cát khô hoàn toàn. It thay cho sand, còn các lựa chọn khác đều thêm độ ẩm.",
  null
 ],
 [
  "#",
  [
   "They concluded that wind never moved sand",
   "They decided to stop the investigation immediately",
   "They blamed a change in the price of bicycles",
   "They suspected the racks were directing the wind towards the second trap"
  ],
  "This idea được kiểm tra bằng cách dời giá xe. Chỉ giả thuyết giá xe đổi hướng gió giải thích vì sao thay đổi đúng yếu tố này.",
  null
 ],
 [
  "#",
  [
   "The students never checked the traps again",
   "The bottles had been removed before the test",
   "The catch at the second trap then fell sharply",
   "No further measurements could be made"
  ],
  "Lending support đòi hỏi số liệu củng cố giả thuyết. Khi bỏ vật hướng gió, lượng cát thu ở bẫy thứ hai giảm. Ba phương án còn lại đều không tạo được bằng chứng.",
  null
 ],
 [
  "What did the theatre usually do with small scraps before Ruth arrived?",
  [
   "It threw them away",
   "It sold them to dancers",
   "It made new costumes from them",
   "It displayed them in a museum"
  ],
  "Đoạn 1 kết bằng ended up in the bin, tức bị vứt vào thùng rác. Vải quá nhỏ để may trang phục mới và bảo tàng chỉ xuất hiện về sau.",
  "At the back of a community theatre, a retired tailor named Ruth runs a library with no books. Its shelves hold pieces of cloth, each large enough to repair a torn costume but too small to make a new one. Before Ruth took over the room, most of these scraps ended up in the bin.\nRuth first sorted the material by colour. That worked well until a dancer returned a beautifully matched patch because it would not stretch with her sleeve. Ruth now asks visitors to pull gently on a sample before looking for the right shade. She keeps stretchy fabrics on a separate shelf.\nThe theatre once charged a small fee for each piece. Recording the payments, however, took longer than finding the material. Today visitors can take what they need for free. In return, Ruth asks them to send a photograph of the finished repair. She pins these pictures to a board by the door.\nThe board has attracted an unexpected group of visitors. Local history students recognised fabrics from shows that their grandparents had attended. They began recording interviews with former performers. Those recordings are now available at the town museum, alongside a selection of the photographs."
 ],
 [
  "The word “torn” in paragraph 1 is closest in meaning to ______.",
  [
   "expensive",
   "ripped",
   "borrowed",
   "colourful"
  ],
  "Đoạn 1 nói repair a torn costume. Torn là bị rách, đồng nghĩa ripped. Giá cả, tình trạng mượn và màu sắc đều không diễn tả hư hại cần vá.",
  null
 ],
 [
  "Why did the dancer return the patch?",
  [
   "It was the wrong colour",
   "It cost too much",
   "It was too large",
   "It lacked elasticity"
  ],
  "Đoạn 2 nói would not stretch, tức không co giãn. Beautifully matched còn cho thấy màu vải đã phù hợp.",
  null
 ],
 [
  "Which action does Ruth recommend first when choosing cloth?",
  [
   "Matching the shade",
   "Testing how far it stretches",
   "Photographing the tear",
   "Paying a deposit"
  ],
  "Đoạn 2 dùng before để xác định thứ tự. Kéo nhẹ mẫu vải trước rồi mới tìm màu. Ảnh được gửi sau khi sửa và không có tiền đặt cọc.",
  null
 ],
 [
  "Why was the fee dropped?",
  [
   "Handling payments took too much time",
   "Visitors refused to pay",
   "The museum covered the cost",
   "The theatre had run out of cloth"
  ],
  "Đoạn 3 so sánh việc ghi tiền còn lâu hơn tìm vải. Không có bằng chứng về trợ cấp, phản đối của khách hay thiếu vải.",
  null
 ],
 [
  "The word “them” in paragraph 3 refers to ______.",
  [
   "payments",
   "pictures",
   "visitors",
   "shelves"
  ],
  "Đoạn 3 nói visitors được lấy vải miễn phí rồi Ruth asks them to send a photograph. Người có thể gửi ảnh là khách lấy vải.",
  null
 ],
 [
  "Which paragraph mentions a new use for the repairs in studying the past?",
  [
   "Paragraph 1",
   "Paragraph 2",
   "Paragraph 4",
   "Paragraph 3"
  ],
  "Đoạn 4 kể sinh viên lịch sử nhận ra vải từ các vở diễn cũ rồi thu lời kể của diễn viên. Đoạn 3 chỉ nêu việc trưng ảnh.",
  null
 ],
 [
  "Which title best fits the passage?",
  [
   "A guide to buying stage equipment",
   "How a museum trains young dancers",
   "The rising cost of theatre tickets",
   "From costume scraps to community memories"
  ],
  "Đoạn 1 giới thiệu vải vụn, đoạn 2 và 3 mô tả hoạt động đổi vải lấy ảnh, đoạn 4 mở rộng sang ký ức cộng đồng. Các tiêu đề khác không bao quát quá trình này.",
  null
 ],
 [
  "What was the original aim of the listening post?",
  [
   "To teach visitors to recognise calls",
   "To attract frogs to a new pond",
   "To measure the temperature of the pond",
   "To count walkers automatically"
  ],
  "Đoạn 1 nêu help walkers identify the animals. Âm thanh dùng để nhận diện loài chứ không dụ ếch hay đếm người.",
  "On summer evenings, a recording of a frog can be heard in the city park even when the pond is silent. The sound comes from a listening post beside a path. Pressing a button plays a call recorded at the pond in a previous year. The post was designed to help walkers identify the animals they might hear on their way home.\nSoon after the post opened, reports of the rarest frog in the park doubled. A local conservation group welcomed the news until a volunteer noticed that almost every new report came from the same short stretch of path. Some visitors were evidently reporting the recording itself. The apparent recovery of the species was therefore uncertain.\n[I] The group considered removing the post altogether. [II] Teachers objected because it gave children a chance to hear calls that usually occurred long after bedtime. [III] The designers replaced the loudspeaker with a pair of headphones and added a short spoken introduction to each recording. [IV] This way, a passing walker could no longer mistake a demonstration for a live call.\nTo check the effect of the change, volunteers placed automatic recorders at six points around the pond. They also asked walkers to state whether they had used the listening post before submitting a report. Over the next month, reports from the path fell while the number of calls captured by the automatic devices remained roughly constant.\nThe project has since influenced the design of a new bird trail across town. Its planners have kept the listening stations but placed them inside a visitor centre, away from the survey area. They hope to preserve the educational value of the recordings without allowing the exhibits to alter the very observations on which conservation decisions depend."
 ],
 [
  "What made the volunteer doubt the increase in reports?",
  [
   "The age of the pond",
   "Their concentration near one location",
   "A fault in the automatic devices",
   "A fall in visitor numbers"
  ],
  "Đoạn 2 nói hầu hết báo cáo mới đến từ cùng một đoạn đường ngắn. Thiết bị tự ghi chỉ được lắp ở đoạn 4 nên không phải nguyên nhân ban đầu.",
  null
 ],
 [
  "The word “apparent” in paragraph 2 most nearly means ______.",
  [
   "permanent",
   "rapid",
   "seeming",
   "unwelcome"
  ],
  "Đoạn 2 kết bằng uncertain. Apparent ở đây là có vẻ như vậy nhưng chưa chắc thật, không khẳng định tốc độ hay tính lâu dài.",
  null
 ],
 [
  "Where in paragraph 3 does this sentence best fit? “A compromise was therefore needed to keep the teaching tool without misleading walkers.”",
  [
   "[I]",
   "[III]",
   "[II]",
   "[IV]"
  ],
  "Đoạn 3 cần nêu đủ hai phía trước khi nói đến thỏa hiệp. Sau ý kiến của giáo viên và trước giải pháp tai nghe là vị trí III. Ở IV giải pháp đã được trình bày.",
  null
 ],
 [
  "Why did teachers oppose removal of the post?",
  [
   "Children could hear sounds normally made very late",
   "They had paid for the recording equipment",
   "They wanted to move the path",
   "Children needed a place to submit reports"
  ],
  "Đoạn 3 nói long after bedtime. Thiết bị cho trẻ nghe tiếng kêu vốn phát ra khi các em đã ngủ, không liên quan kinh phí.",
  null
 ],
 [
  "The word “They” at the start of the second sentence of paragraph 4 refers to ______.",
  [
   "walkers",
   "automatic recorders",
   "teachers",
   "volunteers"
  ],
  "Đoạn 4 có chủ ngữ volunteers ở câu đầu. Cũng nhóm này yêu cầu khách cung cấp thông tin, còn walkers là đối tượng được hỏi.",
  null
 ],
 [
  "Which observation was made after the headphones were introduced?",
  [
   "Reports from the path declined",
   "Recorded calls doubled",
   "The pond fell completely silent",
   "Only teachers used the post"
  ],
  "Đoạn 4 ghi reports from the path fell, trong khi thiết bị tự động ghi số tiếng kêu gần như ổn định. Không có hạn chế chỉ giáo viên được dùng.",
  null
 ],
 [
  "What can be inferred from paragraph 4?",
  [
   "The rare frogs stopped calling entirely",
   "Every walker had used the listening post",
   "A change in reports need not reflect a change in frog activity",
   "The volunteers abandoned their survey"
  ],
  "Đoạn 4 đối chiếu báo cáo giảm với ghi âm ổn định. Hai thước đo khác nhau cho thấy số báo cáo có thể đổi dù hoạt động thực tế ít thay đổi.",
  null
 ],
 [
  "How does the new bird trail address the issue?",
  [
   "By banning recordings altogether",
   "By separating the exhibits from the survey area",
   "By shortening the visitor centre hours",
   "By surveying only at night"
  ],
  "Đoạn 5 nói trạm nghe đặt trong trung tâm khách tham quan, cách khu khảo sát. Vẫn giữ bản ghi và không nêu giới hạn giờ.",
  null
 ],
 [
  "Which statement best summarises the passage?",
  [
   "A school replaced field trips with museum visits",
   "Automatic recorders proved a rare species had recovered",
   "A bird trail was closed to protect a pond",
   "A park redesigned a teaching aid after it distorted wildlife reports"
  ],
  "Đoạn 1 và 2 giới thiệu công cụ và sai lệch. Đoạn 3 đến 5 mô tả cách khắc phục và ứng dụng nơi khác. Dữ liệu không chứng minh quần thể phục hồi.",
  null
 ]
]},9004:{name:'THPT · Đề độc lập 04',key:'ABADCADDCCCDBCDCCAABCBAADCCBDABBDBADDABB',items:[
["#", ["for", "after", "into", "at"], "Look for là tìm kiếm tình nguyện viên. Look after là chăm sóc, look into là điều tra, look at là nhìn vào.", "Read the announcement and choose the option that best fits each gap.\nVOICES FROM THE HIGH STREET\nThe town archive is looking (1) ______ volunteers to interview local shopkeepers. You do not need any previous (2) ______ of recording interviews. A journalist will teach you how to ask questions (3) ______ encourage people to tell their stories. We will lend you a recorder and show you how to (4) ______ it up. Before making a recording, remember (5) ______ the speaker's permission. Selected interviews will be made (6) ______ to the public in November."],
["#", ["inexperienced", "experience", "experienced", "experiencing"], "Previous bổ nghĩa cho danh từ experience chỉ kinh nghiệm nói chung. Experienced là tính từ, còn inexperienced nghĩa là thiếu kinh nghiệm và cũng là tính từ.", null],
["#", ["that", "whose", "whom", "where"], "Đại từ quan hệ thay questions làm chủ ngữ của encourage. Whom thay người ở vị trí tân ngữ, where chỉ nơi và whose chỉ sở hữu.", null],
["#", ["bring", "turn", "make", "set"], "Set up a recorder là thiết lập máy ghi âm. Turn up thường chỉ tăng âm lượng. Bring up là đề cập, make up là bịa ra.", null],
["#", ["obtained", "to obtaining", "to obtain", "obtain"], "Remember to do là nhớ thực hiện việc chưa làm. Trước khi thu cần xin phép nên dùng to obtain.", null],
["#", ["available", "availability", "availing", "avail"], "Make something available to someone là cho phép ai tiếp cận thứ gì. Dạng bị động vẫn giữ tính từ available.", null],
["#", ["few", "several", "many", "much"], "Rubbish không đếm được nên hỏi lượng bằng how much. Many và few đi với danh từ đếm được số nhiều.", "Choose the option that best completes the leaflet.\nPACK A LIGHTER LUNCH\nHow (7) ______ rubbish does your lunch produce? Try a week without disposable packaging. Choose a lunch box with a lid that fits (8) ______. Buy fruit in season and cut it up at home (9) ______ of buying small plastic tubs of fruit. A cloth napkin takes up (10) ______ space than a packet of tissues. Keep a spare fork in your bag in (11) ______ you forget to pack one. At the end of the week, compare your waste with (12) ______ of the previous week."],
["#", ["securest", "securing", "security", "securely"], "Fit ở đây là động từ chỉ nắp đậy vừa. Trạng từ securely mô tả nắp khít, không bị bung.", null],
["#", ["despite", "rather", "instead", "unlike"], "Instead of + V-ing diễn tả làm việc này thay cho việc kia. Rather dùng với than.", null],
["#", ["fewest", "fewer", "less", "little"], "Space nghĩa là diện tích chiếm chỗ, không đếm được. Có than nên dùng so sánh hơn less, không dùng fewer.", null],
["#", ["fact", "time", "case", "order"], "In case + mệnh đề là phòng khi. Chiếc nĩa dự phòng giúp khi quên mang theo, không phải mục đích in order to.", null],
["#", ["these", "one", "those", "that"], "That thay cho lượng waste ở tuần trước. Those và these thay danh từ số nhiều, one thay danh từ đếm được.", null],
["^a. Hoa: Only if we leave right now.~b. Dan: All right, I'll grab my coat.~c. Dan: Can we still catch the early train?", ["c-b-a", "c-a-b", "a-c-b", "b-a-c"], "Dan hỏi còn kịp tàu không. Hoa nêu điều kiện đi ngay, Dan mới lấy áo. Only if trả lời câu hỏi ở c.", "Choose the best order for each exchange or text."],
["^a. Mo: Then why don't we swap? Mine is too small.~b. Kim: It's a bit loose around the shoulders.~c. Mo: How does your costume fit?~d. Mo: Perfect! Now we can get on stage.~e. Kim: Good idea. This one fits much better.", ["c-a-b-d-e", "a-e-c-b-d", "c-b-a-e-d", "c-b-e-a-d"], "Mo hỏi độ vừa, Kim nói áo rộng. Vì áo Mo chật nên hai người đổi, Kim xác nhận vừa hơn trước khi lên sân khấu.", null],
["^a. Would Saturday morning suit you instead?~b. Hi Tariq, I'm writing about our Friday study session.~c. Thanks for being flexible. Jo~d. That means I won't be back before the library closes.~e. My coach has just moved our away match to Friday afternoon.", ["b-d-e-c-a", "e-b-a-c-d", "b-a-d-e-c", "b-e-d-a-c"], "Mở thư nêu lịch học, e báo lịch thi đấu thay đổi. That means chỉ hậu quả về muộn, sau đó mới đề nghị thứ Bảy và ký tên.", null],
["^a. The next morning I pressed each leaf between two sheets of paper.~b. A month later the leaves were flat and dry.~c. During our last walk in October, I collected a handful of fallen leaves.~d. Finally, I glued them onto blank cards to send to friends.~e. I then put a heavy dictionary on top of the sheets.", ["c-e-a-d-b", "c-b-d-a-e", "c-a-e-b-d", "a-c-b-e-d"], "Thu nhặt lá, ép giữa hai tờ giấy rồi đặt từ điển lên. Sau một tháng lá khô mới có thể dán làm thiệp.", null],
["^a. As a result, the nearest bus stop was suddenly a kilometre away.~b. The council accepted their proposal in June.~c. When the new bypass opened, the bus no longer entered the village.~d. Since July, a small shuttle has met every morning bus there.~e. Residents therefore suggested running a shuttle to the new stop.", ["a-e-c-b-d", "c-b-a-e-d", "c-a-e-b-d", "c-e-d-a-b"], "Đường tránh làm đổi tuyến và trạm xa hơn. Cư dân đề xuất xe trung chuyển, hội đồng chấp thuận tháng Sáu, dịch vụ chạy từ tháng Bảy.", null],
["#", ["built by last year's carpentry class", "builds by last year's class", "was built by last year's carpentry class", "which building students last year"], "Động từ chính là stands trong câu đảo vị trí. Built by rút gọn which was built by để bổ nghĩa cabinet. Không thêm một vị ngữ độc lập.", "Choose the option that best fits each gap.\nIn a corner of the school yard stands a wooden cabinet (18) ______. It contains no books. Instead, each drawer holds packets of seeds. Anyone may take a packet, (19) ______. To make that possible, pupils learn to leave a few vegetables unpicked until they produce seeds. (20) ______. Once dry, the seeds are labelled and put back in the cabinet. The system nearly failed in its first year because several labels simply said “beans”. (21) ______. Now every packet carries a variety name and a brief description, (22) ______."],
["#", ["but borrowers are asked to return fresh seeds after harvest", "so nobody is allowed to open the drawers", "and all the seeds must be cooked immediately", "although the cabinet holds nothing at all"], "Câu sau nói để lại rau tạo hạt. Mục đích là có hạt mới để trả sau thu hoạch, không phải nấu hoặc cấm mở tủ.", null],
["#", ["The packets are thrown away before anyone plants them", "The pupils collect these and spread them on trays to dry", "The teachers remove the cabinet permanently", "The pupils cook every seed before storing it"], "These thay seeds ngay trước. Trải lên khay để hong dẫn tự nhiên tới Once dry. Nấu hạt làm mất khả năng nảy mầm.", null],
["#", ["The labels gave full details of how each variety grew", "The drawers contained books about furniture", "Nobody could tell which plants would need tall supports", "Everyone knew exactly which beans would climb"], "Nhãn chỉ ghi đậu không cho biết giống leo hay thấp. Vì vậy không thể biết cây nào cần giàn cao. Hai lựa chọn nói đủ thông tin trái với vấn đề.", null],
["#", ["so the cabinet has never contained any seeds", "making it easier to choose a suitable plant", "which prevent anyone from choosing a plant", "left the gardeners with less information than before"], "Making là mệnh đề phân từ chỉ kết quả. Thêm tên giống và mô tả giúp dễ lựa chọn hơn.", null],
["What did the fish seller initially want to borrow?", ["A bicycle pump", "A camera", "A sheet of glass", "A ladder"], "Đoạn 1 nêu người bán cần bơm xe đạp. Chiếc thang là yêu cầu của người khác gửi tới.", "Every Tuesday, a fish seller in Greyport used to write the day's prices on a sheet of glass beside his stall. One morning he added a line at the bottom asking whether anyone had a spare bicycle pump. By lunchtime he had received three offers and a request for a ladder.\nThe following week, he put up a second sheet just for requests. People wrote what they needed and the time they would be back. No phone numbers were permitted. Anyone able to help could meet the writer at the stall, which meant that strangers did not have to publish their contact details.\nSoon the glass filled up before the market opened. A student suggested photographing it and posting the picture online. The fish seller tried this for a month, but people kept arriving with items that had already been supplied. Although he wiped completed requests off the glass immediately, copies of the photograph continued to circulate.\nToday the market employs a part-time assistant to manage the exchange. She gives each request a number and removes it when the two parties meet. A live list of numbers is available online, so people can check whether a request is still active before setting out. The original price sheet is back to listing fish alone."],
["Why was a second sheet put up?", ["To keep requests separate from prices", "To display photographs", "To advertise more kinds of fish", "To list telephone numbers"], "Đoạn 2 nói tấm thứ hai chỉ dành cho yêu cầu, tách khỏi giá cá ghi trên tấm đầu.", null],
["The word “they” in the second sentence of paragraph 2 refers to ______.", ["phone numbers", "market stalls", "offers of help", "people making requests"], "People là chủ thể viết thứ họ cần và giờ họ trở lại. They thay cho những người viết yêu cầu.", null],
["Which detail helped protect users' privacy?", ["They had to publish their addresses.", "The market closed before lunch.", "They could arrange to meet at the stall.", "Every item was photographed."], "Đoạn 2 nối việc gặp tại quầy với việc không phải đăng thông tin liên lạc cá nhân.", null],
["The word “circulate” in paragraph 3 is closest in meaning to ______.", ["be printed once", "be corrected", "be passed around", "be erased"], "Các bản sao ảnh vẫn được truyền đi dù yêu cầu trên kính đã bị xóa. Circulate ở đây chỉ sự lan truyền.", null],
["What was wrong with the photographs?", ["They revealed the assistant's address.", "They continued to show requests that had been met.", "They showed only the price of fish.", "They were too dark to read."], "Đoạn 3 cho thấy ảnh tĩnh không phản ánh khi người bán xóa yêu cầu đã hoàn thành, khiến người khác mang đồ đến thừa.", null],
["In which paragraph does the writer explain how users can check a request before travelling?", ["Paragraph 1", "Paragraph 3", "Paragraph 2", "Paragraph 4"], "Đoạn 4 có live list of numbers và before setting out. Người dùng kiểm tra số còn trên danh sách trước khi đi.", null],
["Which statement best describes the development of the exchange?", ["A personal request grew into a managed community service.", "The market replaced every stall with a website.", "The fish seller stopped displaying prices.", "A student started a business selling bicycle pumps."], "Từ lời hỏi mượn bơm, hệ thống phát triển thành dịch vụ có nhân viên quản lý. Cuối bài bảng giá cá vẫn còn.", null],
["Where in paragraph 2 does the following sentence fit best? “While the cameras were running, the walkers also kept their usual written lists.”", ["[III]", "[II]", "[IV]", "[I]"], "Also bổ sung việc ghi danh sách bên cạnh đeo máy quay. [II] giữ hai thao tác của người đi cùng nhau trước bước After each walk.", "When volunteers count butterflies, they normally walk a fixed route and record every butterfly they recognise. This works well on a bright afternoon. But what happens when two observers walk the same route at the same time and return with very different totals?\nA research group tested this question in a meadow. [I] Each volunteer wore a small camera that recorded the view ahead. [II] After each walk, the lists were put aside while a specialist watched the footage at half speed and noted every butterfly visible on screen. [III] The team could then compare what each walker reported with what had appeared in front of them. [IV]\nExperienced volunteers recognised more species than beginners, as expected. Yet both groups missed many of the butterflies that settled on the ground. Those in flight were much more likely to be noticed, even when their colours were dull. Movement appeared to matter more than brightness.\nThe researchers initially considered using the camera totals as a measure of the true population. They abandoned this idea when they found that insects at the edge of a walker's vision were sometimes outside the frame. On several occasions volunteers correctly identified butterflies that the camera failed to capture.\nInstead, the team used the recordings to develop a training exercise. Before a field trip, volunteers now watch a short clip and pause it whenever they spot an insect. A second viewing reveals the locations they overlooked. The aim is to improve observation without changing the route, so that new counts can still be compared with records from earlier years."],
["What issue is raised at the end of paragraph 1?", ["Volunteers cannot walk together.", "Observers may report different numbers under similar conditions.", "Butterflies avoid all fixed routes.", "Bright weather always prevents accurate counting."], "Câu hỏi cuối đoạn 1 giữ nguyên đường đi và thời điểm nhưng tổng số rất khác. Vấn đề là khác biệt giữa người quan sát.", null],
["How did the specialist review the recordings?", ["Only by listening to them", "Without stopping after each walk", "At twice the usual speed", "At half the normal speed"], "Đoạn 2 ghi at half speed nghĩa là phát chậm còn một nửa tốc độ để xem hình.", null],
["The word “Those” in paragraph 3 refers to ______.", ["beginners", "butterflies", "volunteers", "colours"], "Those in flight là những con bướm đang bay, đối chiếu với bướm đậu dưới đất ở câu trước.", null],
["Which result was expected?", ["Experienced observers identified a wider range of species.", "Bright insects were always noticed first.", "The camera captured every insect.", "Beginners saw every resting insect."], "As expected ở đầu đoạn 3 đi với việc người có kinh nghiệm nhận ra nhiều loài hơn. Không phải họ thấy mọi cá thể.", null],
["The word “dull” in paragraph 3 is opposite in meaning to ______.", ["faint", "pale", "muted", "vivid"], "Dull mô tả màu xỉn. Vivid là rực rỡ, ba từ còn lại đều chỉ sắc độ dịu hoặc nhạt.", null],
["Why did the team reject camera totals as a true population count?", ["Every volunteer used a different route.", "The cameras were never switched on.", "The recordings showed only the ground.", "The camera covered less than the observer could see."], "Đoạn 4 nói côn trùng ở rìa tầm nhìn có thể ngoài khung hình. Có trường hợp người thấy mà máy không ghi lại.", null],
["What is revealed during the second viewing in the training exercise?", ["Where the missed insects were", "How much the equipment cost", "How long each insect lives", "Which route is shortest"], "Đoạn 5 nói locations they overlooked, tức vị trí côn trùng bị bỏ sót trong lần xem đầu.", null],
["Why is the original route retained?", ["To avoid having to train new observers", "To keep counts comparable over time", "To ensure that all butterflies fly", "To keep the cameras in the shade"], "Mệnh đề so that cuối đoạn 5 chỉ mục đích so sánh với số liệu các năm trước.", null],
["Which title best fits the passage?", ["How cameras replaced all field workers", "Learning to notice butterflies that observers miss", "Designing a new route through a forest", "The effect of weather on butterfly migration"], "Máy quay giúp phát hiện giới hạn quan sát rồi tạo bài luyện. Nhóm không thay người bằng máy hay đổi tuyến.", null]
]},9003:{name:'THPT · Đề độc lập 03',key:'BCAAACADCDDBBCCBDDACBABDDAACDBBACDBBCCAD',items:[
["#", ["equipping", "equipped", "equips", "equip"], "Ba lô được trang bị bản đồ và la bàn. Equipped with rút gọn which are equipped with, mang nghĩa bị động.", "Choose the best option for each gap in the announcement.\nBORROW A BACKPACK\nPlanning your first hike? Our library now lends backpacks (1) ______ with a map, a compass and a rain cover. The service is available (2) ______ anyone with a library card. To make sure the straps fit, we recommend (3) ______ the pack on before you leave. Please return it clean and dry so the next walker can use it without (4) ______. If you notice anything missing, let a member of staff (5) ______ immediately. A small deposit is required, but you will get it back in (6) ______ when you return all the equipment."],
["#", ["by", "into", "to", "at"], "Available to someone nghĩa là ai đó có thể sử dụng dịch vụ. Anyone là người được hưởng dịch vụ.", null],
["#", ["trying", "tried", "try", "to try"], "Recommend đi cùng động từ dạng V-ing khi gợi ý một hành động. Try the pack on là đeo thử ba lô.", null],
["#", ["delay", "deliberately", "deliberate", "delayed"], "Without delay là ngay lập tức. Người kế tiếp có thể dùng ngay vì ba lô đã sạch và khô.", null],
["#", ["know", "to know", "known", "knows"], "Let someone do something dùng động từ nguyên mẫu không to. Let staff know nghĩa là báo cho nhân viên.", null],
["#", ["all", "total", "full", "whole"], "Get a deposit back in full là nhận lại toàn bộ tiền cọc. In total dùng khi cộng các khoản.", null],
["#", ["handful", "piece", "slice", "drop"], "A handful of neighbours là một nhóm nhỏ hàng xóm. Drop, slice và piece không chỉ một nhóm người.", "Read the leaflet and choose the best option for each gap.\nKEEP THE RIVER CLEAN\nEvery autumn, leaves collect on the metal covers of street drains. A (7) ______ of neighbours with brooms can clear a street in minutes. Start by sweeping leaves away from the drain (8) ______ pushing them through the gaps. Put the leaves in a garden waste bin. (9) ______ you find broken glass, leave it in place and phone the council. Never lift a drain cover (10) ______ your own. The council has a team (11) ______ members carry specialist equipment. Sending a photograph will help them (12) ______ the right tools for the job."],
["#", ["in case", "even if", "as soon as", "rather than"], "Hai hành động trái ngược là quét lá ra xa thay vì đẩy xuống khe. Rather than diễn đạt lựa chọn này.", null],
["#", ["Unless", "Until", "If", "Although"], "Chỉ khi thấy kính vỡ mới cần gọi hội đồng. Unless đảo điều kiện thành nếu không thấy.", null],
["#", ["at", "by", "for", "on"], "On your own là tự làm một mình. Nếu dùng by thì phải là by yourself.", null],
["#", ["where", "whom", "which", "whose"], "Members thuộc về team nên dùng whose members. Which không thể hiện quan hệ sở hữu trước danh từ này.", null],
["#", ["chosen", "choose", "choosing", "chose"], "Help them choose là giúp họ lựa chọn. Sau help và tân ngữ có thể dùng nguyên mẫu không to.", null],
["^a. Sam: Then I'll take the stairs.~b. Jo: Sorry, it's out of order until noon.~c. Sam: Is the lift working today?", ["c-a-b", "c-b-a", "a-c-b", "b-a-c"], "Câu c hỏi thang máy, b báo hỏng đến trưa, a mới quyết định đi cầu thang bộ.", "Choose the most coherent order."],
["^a. Lin: Just one, by the window if possible.~b. Ali: How many seats would you like?~c. Lin: Perfect. I'll take it.~d. Ali: There's one left in row three by the window.~e. Lin: Can I book a seat on the evening train?", ["b-c-e-d-a", "e-d-b-c-a", "e-b-a-d-c", "e-a-c-b-d"], "Lin mở lời đặt chỗ, Ali hỏi số lượng, Lin đưa yêu cầu. It ở c là chỗ cụ thể Ali đưa ra ở d.", null],
["^a. Could you send a technician to check it this week?~b. Kind regards, Ben~c. Dear Support Team, I bought a freezer from your store last month.~d. Since then, the food inside has begun to thaw.~e. Yesterday the motor stopped running.", ["e-c-a-b-d", "c-a-d-e-b", "c-e-d-a-b", "c-d-b-e-a"], "Giới thiệu tủ đông trước, rồi kể động cơ ngừng chạy hôm qua. Since then chỉ từ lúc máy ngừng, thực phẩm bắt đầu rã đông nên Ben yêu cầu kiểm tra.", null],
["^a. By morning, tiny crystals had formed on it.~b. I then lowered a piece of string into the liquid.~c. First, I dissolved salt in a jar of warm water.~d. I left the jar undisturbed overnight.~e. Over the next week, these grew into small cubes.", ["b-c-a-e-d", "c-b-d-a-e", "c-d-e-b-a", "c-a-b-d-e"], "The liquid cần dung dịch ở c. Thả dây rồi để qua đêm, sáng có tinh thể. These chỉ những tinh thể lớn dần.", null],
["^a. The grant paid for six new instruments.~b. With these additions, we could finally admit everyone on the waiting list.~c. To solve this problem, we applied for a local arts grant.~d. Our school band had more applicants than instruments.~e. In May we learned that our application had been successful.", ["d-c-b-e-a", "c-e-a-b-d", "d-a-e-c-b", "d-c-e-a-b"], "Thiếu nhạc cụ dẫn đến xin tài trợ. Phải được duyệt trước khi mua sáu nhạc cụ và nhận thêm học sinh.", null],
["#", ["who lives near the market", "where a resident can", "whose a resident shares", "that a resident is willing to share"], "Skill là vật được chia sẻ nên dùng that làm tân ngữ của share. Who thay người, còn where chỉ nơi chốn.", "Choose the best option for each gap.\nA market stall in Westford looks empty until you notice a row of handwritten cards. Each card lists a skill (18) ______. One offers a lesson in bicycle maintenance, another an hour of Italian conversation. Instead of setting a price, (19) ______. A retired baker, for instance, offered to teach bread making in return for help with his phone. (20) ______. She showed him how to enlarge the text on his screen, and the following week he taught her to make rolls. The organisers log each exchange, (21) ______. The only figure they publish is the number of swaps. Since the stall opened in April, (22) ______."],
["#", ["participants describe what they would like in exchange", "a fee is collected at the gate", "the cards are sold to visitors", "the price is written in red"], "Người tham gia nêu thứ muốn đổi thay cho định giá. Ví dụ thợ bánh đổi buổi học lấy trợ giúp dùng điện thoại xác nhận điều đó.", null],
["#", ["He decided to sell his phone instead", "No one ever answered his request", "A student who repaired phones took him up on the offer", "All the cards were removed before anyone saw them"], "She ở câu sau cần người nữ đã nhận lời. Take someone up on an offer nghĩa là nhận lời đề nghị của ai.", null],
["#", ["so they never record a single swap", "but they keep the names of participants private", "and publish every participant's address", "although no exchanges have taken place"], "Log là ghi nhận giao dịch. Việc chỉ công bố tổng số cho thấy họ giữ kín danh tính, không công khai địa chỉ.", null],
["#", ["more than eighty pairs have exchanged skills", "the organisers plan to ban every swap", "the stall will accept only cash next year", "more than eighty pairs will exchange skills"], "Since kèm thời điểm trong quá khứ và kết quả tính đến nay cần hiện tại hoàn thành have exchanged.", null],
["What forced the orchestra to look for another venue?", ["A school competition", "Damage to a building", "A change of conductor", "A rise in rent"], "Đoạn 1 nêu bão làm hỏng mái phòng hòa nhạc. Sáu tuần là thời hạn tìm địa điểm thay thế.", "When a storm damaged the roof of Stanton's concert hall, the town orchestra had six weeks to find a venue for its winter programme. The school gym was available but echoed badly. A suggestion from a violinist led the players to an unlikely alternative, a furniture warehouse that stood empty on Sundays.\nThe manager agreed to lend the space free of charge provided the musicians moved the chairs back before Monday morning. The orchestra still had to hire heaters. To meet that expense, it sold hot soup during the interval rather than raising ticket prices.\nAt the first performance, the conductor noticed a child leaning forward to watch the drummer. In the concert hall, the drums had been hidden behind the strings. Here the audience sat in a circle around the players. After the final piece, several children stayed to ask the drummer about his instruments.\nBy March the roof had been repaired. The orchestra returned to the hall for most performances but kept one Sunday a month at the warehouse. Those concerts now begin with a short demonstration by a different player each time. Tickets for them tend to sell out first."],
["Why was the gym unsuitable?", ["It was too far away.", "It had no chairs.", "It was fully booked.", "Sound bounced around the room."], "Đoạn 1 dùng echoed badly nghĩa là âm thanh dội lại nhiều. Available loại khả năng phòng đã kín lịch.", null],
["What condition did the manager set?", ["Admission had to be free.", "The musicians had to buy furniture.", "The concert had to end before noon.", "The chairs had to be put back."], "Provided ở đoạn 2 nêu điều kiện trả ghế về chỗ cũ trước sáng thứ Hai. Free of charge áp dụng cho tiền mượn kho.", null],
["What does “that expense” in paragraph 2 refer to?", ["Renting heaters", "Repairing the roof", "Buying chairs", "Printing tickets"], "Câu ngay trước nói hire heaters. Tiền bán súp giúp trang trải khoản thuê thiết bị sưởi.", null],
["Which change helped children see the drummer?", ["The audience surrounded the musicians.", "The stage was raised.", "The drummer played alone.", "The strings were removed."], "Đoạn 3 đối chiếu trống bị dàn dây che với cách ngồi vòng tròn quanh người chơi. Không có chi tiết nâng sân khấu.", null],
["The word “them” in paragraph 4 refers to ______.", ["the school events", "the roof repairs", "the monthly warehouse concerts", "the orchestra members"], "Those concerts chỉ buổi Chủ nhật tại nhà kho. Tickets for them tiếp tục nói về vé của các buổi ấy.", null],
["Which statement is NOT supported by the passage?", ["Soup was sold during a break.", "Different musicians give demonstrations.", "A violinist suggested the warehouse.", "The warehouse replaced the hall permanently."], "Đoạn 4 nói đa số buổi diễn trở về phòng hòa nhạc. Ba thông tin còn lại lần lượt có ở đoạn 2, 1 và 4.", null],
["What is the main point of the story?", ["A storm ended the winter programme.", "A temporary solution became a popular tradition.", "A manager turned a warehouse into a music shop.", "A school trained a new orchestra."], "Địa điểm thay thế do bão được giữ lại mỗi tháng và thường bán hết vé trước. Đó là sự chuyển đổi từ tạm thời sang hoạt động được yêu thích.", null],
["Where in paragraph 2 does this sentence fit best? “They then used a computer program to turn the images into text.”", ["[III]", "[II]", "[I]", "[IV]"], "The images cần ảnh vừa chụp. Đặt ở [II] giới thiệu chương trình trước khi The software nêu lỗi nhận dạng.", "Most visitors to a natural history museum see only finished displays. Behind the scenes, drawers contain thousands of shells, each with a label giving its origin. At one museum, staff discovered that the paper labels on a century-old collection were fading faster than anyone had expected.\nA digital record seemed the obvious solution. [I] Staff photographed every label in a single summer. [II] The software, however, frequently mistook the collector's handwritten sevens for ones. [III] Before the dates could be searched reliably, somebody would have to check the figures. [IV]\nThe museum invited volunteers to type what they saw. Each image went independently to three people. If all three entries matched, the record was accepted. Otherwise, a curator reviewed the image alongside other labels written by the same collector. Volunteers could mark a character as uncertain rather than guess.\nAt first, the website displayed a running total of entries beside each volunteer's name. The fastest contributors enjoyed the competition, but several careful readers said they felt rushed. When the museum removed the totals, the number of entries per day fell slightly. The proportion requiring a curator's attention, however, fell by nearly half.\nThe project has already led to an unexpected discovery. Two shells thought to have come from distant islands were collected on the same beach a day apart. A researcher noticed the matching place names while searching the new database. The original labels are still kept in dark storage, ready to be consulted if anyone questions a digital entry."],
["What problem prompted the project?", ["Writing on the labels was becoming hard to see.", "Visitors disliked the displays.", "The shells were breaking.", "The museum had lost its drawers."], "Fading ở đoạn 1 chỉ chữ trên nhãn mờ dần, không phải vỏ sò bị hư hỏng.", null],
["The word “figures” in paragraph 2 means ______.", ["illustrations", "shapes", "numbers", "people"], "Ngữ cảnh nhầm chữ số 7 với 1 khi đọc ngày tháng xác định figures là các con số.", null],
["When was a record accepted without a curator's review?", ["When a volunteer finished first", "When a photograph was missing", "When one volunteer knew the collector", "When three people entered identical text"], "Đoạn 3 quy định all three entries matched. Tốc độ nhập không phải tiêu chí chấp nhận.", null],
["What could volunteers do if a character was unclear?", ["Discard the label", "Flag their uncertainty", "Contact the original collector", "Change the photograph"], "Mark a character as uncertain là đánh dấu ký tự chưa chắc chắn thay vì đoán hoặc bỏ nhãn.", null],
["The word “Otherwise” in paragraph 3 introduces what happened when ______.", ["the museum closed", "the readers disagreed", "the collector signed a label", "the website failed"], "Otherwise nêu trường hợp ngược với cả ba bản trùng nhau. Lúc đó quản thủ phải xem lại ảnh.", null],
["Which sentence best summarises paragraph 4?", ["Half of the volunteers left after a change.", "Competition improved both speed and agreement.", "Removing public counts slowed output slightly but reduced the share needing review.", "The museum stopped accepting entries from fast readers."], "Đoạn 4 có hai kết quả khác hướng. Số bản nhập mỗi ngày giảm nhẹ, tỉ lệ cần kiểm tra lại giảm gần nửa. Không phải nửa số người bỏ cuộc.", null],
["What did the researcher discover?", ["The shells were collected on the same day.", "The collector visited only one island.", "Two specimens shared a collection site.", "Two islands had identical names."], "Đoạn cuối nói cùng bãi biển nhưng cách nhau một ngày. Không có căn cứ suy rộng ra mọi chuyến đi.", null],
["Why are the paper labels retained?", ["To verify disputed records", "To replace damaged shells", "To reward volunteers", "To decorate the website"], "Đoạn 5 nói có thể tra nhãn gốc nếu ai nghi ngờ bản điện tử. Đây là cách đối chiếu dữ liệu.", null],
["What can be inferred from the project?", ["Speed is the only measure of useful work.", "Original documents lose all value after scanning.", "Digital photographs eliminate all reading errors.", "How a task is presented may affect the care people take."], "Đoạn 4 cho thấy bảng đếm khiến một số người thấy vội. Sau khi bỏ bảng, tỉ lệ phải xem lại giảm. Điều này gợi ý cách trình bày có thể ảnh hưởng sự cẩn thận.", null]
]},9002:{name:'THPT · Đề độc lập 02',key:'CAABBDAADCDBDADADCDBDCACDBCBBAABBCCDCABC',items:[
["#", ["along", "across", "away", "apart"], "Throw something away là vứt bỏ đồ vật. Với đại từ it, đặt it giữa throw và away.", "Read the notice and choose the best option for each gap.\nREPAIR SATURDAY\nGot a radio that won't switch on? Before you throw it (1) ______, bring it to our repair café. The volunteers (2) ______ the electrical desk will show you how to spot common faults. Our aim is to give you the (3) ______ to tackle small repairs yourself. Each visitor may bring one item, (4) ______ must be light enough to carry. There is no charge for advice, but you will need to pay (5) ______ any spare parts. To avoid a long wait, please (6) ______ an appointment online."],
["#", ["running", "run", "to running", "ran"], "Volunteers là người phụ trách bàn sửa đồ điện. Running rút gọn mệnh đề chủ động who are running. Will show là động từ chính.", null],
["#", ["confidence", "confidently", "confident", "confide"], "Give someone the confidence to do something là giúp ai tự tin làm gì. Sau the cần danh từ chỉ sự tự tin.", null],
["#", ["whose", "which", "that", "what"], "Which thay cho one item trong mệnh đề bổ sung sau dấu phẩy. That không dùng ở đây, còn whose cần danh từ đi sau.", null],
["#", ["by", "for", "into", "at"], "Pay for spare parts là trả tiền mua phụ tùng. Pay by chỉ phương thức thanh toán.", null],
["#", ["build", "do", "take", "make"], "Make an appointment là đặt lịch hẹn. Ở đây người đến sửa đồ cần hẹn trước để tránh chờ lâu.", null],
["#", ["out", "up", "over", "through"], "Find out là tìm ra câu trả lời cho câu hỏi phố tối đến mức nào. Các tiểu từ còn lại không tạo nghĩa tìm hiểu với find.", "Read the leaflet and choose the best option for each gap.\nCOUNT THE STARS\nHow dark is your street at night? Help us find (7) ______ by joining the neighbourhood star count. Choose a spot with a clear (8) ______ of the sky. Switch off your torch and wait twenty minutes (9) ______ your eyes can adjust. Using our map, count the stars inside the marked square. Even if you can see very (10) ______ stars, please submit your total. We need results from bright streets as (11) ______ as dark ones. Your observations will help the council decide where changes to street lighting would make the biggest (12) ______."],
["#", ["view", "look", "glance", "watch"], "A clear view of the sky là tầm nhìn không bị che khuất. A glance chỉ một cái liếc nhanh.", null],
["#", ["even though", "as if", "unless", "so that"], "Chờ để mắt thích nghi là mục đích, dùng so that. Even though chỉ nhượng bộ, unless nêu điều kiện loại trừ.", null],
["#", ["much", "little", "few", "every"], "Stars đếm được số nhiều nên very few diễn tả rất ít sao. Little và much dùng cho danh từ không đếm được.", null],
["#", ["many", "good", "long", "well"], "As well as nối hai nguồn dữ liệu đều cần thiết. As long as thường chỉ điều kiện hoặc thời gian.", null],
["#", ["distinction", "difference", "distance", "disagreement"], "Make a difference là tạo ra thay đổi đáng kể. Distinction nói về phân biệt hai đối tượng, không diễn đạt hiệu quả ở đây.", null],
["^a. Mai: In the blue drawer, under the towels.~b. Tom: Found them! Thanks.~c. Tom: Where did you put the spare keys?", ["b-c-a", "a-b-c", "c-b-a", "c-a-b"], "Tom hỏi vị trí chìa khóa, Mai chỉ ngăn kéo, Tom mới báo tìm thấy. Them thay cho keys.", "Choose the order that makes each conversation or text coherent."],
["^a. Nia: Could you read me the number on the back?~b. Sam: Yes, that's the right one. Thanks!~c. Sam: I think I've picked up the wrong suitcase.~d. Sam: It says 516.~e. Nia: Yours is 561. Is it the red case by the door?", ["c-a-d-e-b", "c-a-b-e-d", "c-d-a-e-b", "a-e-c-d-b"], "Sam nêu nhầm lẫn rồi đọc số 516 theo yêu cầu. Nia đối chiếu với 561 và chỉ chiếc màu đỏ trước khi Sam xác nhận.", null],
["^a. Would you mind sending me a digital copy instead?~b. Dear Jo, thanks for posting the choir photo.~c. Best wishes, Pat~d. Unfortunately, the envelope got wet on the way here.~e. As a result, several faces are barely visible.", ["b-e-d-c-a", "d-b-e-a-c", "b-a-e-d-c", "b-d-e-a-c"], "Sau lời cảm ơn, Pat kể phong bì bị ướt. As a result dẫn hậu quả ảnh mờ, giải thích vì sao Pat xin bản điện tử trước khi ký tên.", null],
["^a. Once it had cooled, I sliced it open.~b. I poured the mixture into a tin and put it in the oven.~c. To my surprise, the centre was bright green.~d. I started by mixing flour with a purple carrot purée.~e. Forty minutes later, I took the cake out.", ["d-b-e-a-c", "d-b-a-c-e", "b-d-a-e-c", "d-e-b-c-a"], "The mixture cần bước trộn ở d. Bánh phải được lấy ra rồi để nguội trước khi cắt và thấy màu ở giữa.", null],
["^a. This left the village without a way across the river.~b. Last winter a flood swept away our footbridge.~c. The first passengers boarded it in March.~d. To fill the gap, two fishermen offered to run a ferry.~e. Since then, it has carried over a thousand people.", ["b-d-e-a-c", "a-b-c-d-e", "b-a-c-e-d", "b-a-d-c-e"], "This chỉ việc cầu bị cuốn trôi. Dịch vụ phà ở d giải quyết vấn đề, it chỉ phà và since then tính từ chuyến đầu tháng Ba.", null],
["#", ["now housing a tiny sound archive", "which now houses a tiny sound archive", "now houses a tiny sound archive", "to house a tiny sound archive"], "That once stood empty chỉ bổ nghĩa cho telephone box. Câu còn thiếu vị ngữ chính nên chọn houses chia số ít với box.", "Choose the option that best completes each gap.\nOn the island of Mere, a telephone box that once stood empty (18) ______. Inside, instead of a phone, visitors find a set of headphones and a dial. (19) ______, they hear a different resident describing the island as it used to be. The project began when a teacher found some old recordings. The voices were clear, (20) ______. So she invited older residents to a listening session to identify the speakers. One woman recognised her father by his laugh. (21) ______. That detail now appears on the label beside his recording. To keep the collection growing, (22) ______."],
["#", ["Until the headphones were removed", "Despite turning the dial yesterday", "Without ever touching the dial", "Each time they turn the dial"], "Each time nối thao tác xoay núm với việc nghe một người khác kể. Hai vế hiện tại mô tả cách thiết bị hoạt động lặp lại.", null],
["#", ["because all the speakers had introduced themselves", "but none of the tapes bore a name", "and every tape listed the speaker's full name", "so every speaker was already identified"], "Giáo viên phải nhờ nhận diện vì băng không ghi tên. But đối lập chất lượng âm thanh rõ với việc thiếu thông tin.", null],
["#", ["He had never made a sound on the tape", "She insisted she had never heard him laugh", "No one at the session could identify a single voice", "She added that he always laughed like that just before telling a joke"], "That detail cần một chi tiết cụ thể về tiếng cười của người cha. Ba lựa chọn kia phủ nhận việc bà vừa nhận ra ông.", null],
["#", ["the box has been locked permanently", "the dial was painted blue last year", "the school invites pupils to interview a neighbour every spring", "the tapes will never be added to again"], "Để kho tư liệu tiếp tục lớn lên cần thu thêm lời kể. Phỏng vấn hằng năm đáp ứng mục tiêu đó, còn sơn núm không tạo bản ghi mới.", null],
["Who did officials originally expect to use the evening buses most?", ["Restaurant staff", "Gardeners", "Taxi drivers", "Council members"], "Đoạn 1 dùng expected để nói dự đoán về nhân viên nhà hàng. Người làm vườn xuất hiện trong kết quả thực tế sau Instead.", "For years, the last bus from Elm Park left at six. When the town extended the service to ten, officials expected restaurant workers to be its main users. Instead, the busiest stop on the first few evenings was outside a community garden.\nMost of the gardeners lived in flats across town. Before the change, those who worked until five had barely enough time to water their plants before heading back. Some paid for taxis, while others gave up their plots altogether.\nThe later buses changed more than the length of each visit. People who had previously hurried past one another began swapping seeds and advice. By July, they had organised a weekly supper using whatever was ready to pick. The meals cost little because everyone brought a dish.\nIn September the council considered dropping the evening route. Ticket sales covered only half the operating costs. At a public meeting, gardeners presented attendance records showing that twice as many households now used the garden. The council agreed to keep the buses running for another six months while it looked for a partner to share the expense."],
["The word “those” in paragraph 2 refers to ______.", ["taxis", "flats", "gardeners", "plants"], "Đoạn 2 nói về nhóm người làm vườn tan làm lúc năm giờ. Who worked chỉ người nên loại cây, căn hộ và taxi.", null],
["Which action is NOT mentioned in paragraph 2?", ["Watering plants", "Giving up a plot", "Taking a taxi", "Moving closer to the garden"], "Đoạn 2 có tưới cây, trả tiền taxi và bỏ luống. Sống ở xa khác với chuyển nhà tới gần vườn.", null],
["The word “barely” in paragraph 2 is closest in meaning to ______.", ["more than", "only just", "usually", "exactly"], "Barely enough time nghĩa là chỉ vừa đủ thời gian. Usually nói tần suất, exactly nói độ chính xác, more than đảo ý thiếu thời gian.", null],
["What made the weekly suppers inexpensive?", ["Bus tickets included a meal.", "The council bought the ingredients.", "Each participant contributed food.", "A restaurant supplied free meals."], "Câu cuối đoạn 3 nêu nguyên nhân sau because. Everyone brought a dish nghĩa là mỗi người góp một món.", null],
["Which statement best paraphrases the second sentence of paragraph 4?", ["Tickets cost twice as much in September.", "Fares paid for one half of the cost of running the service.", "Half of the passengers travelled free.", "The route earned twice what it cost to run."], "Ticket sales là doanh thu vé, operating costs là chi phí vận hành. Tỉ lệ một nửa so sánh hai khoản tiền, không nói số người đi miễn phí.", null],
["In which paragraph does the writer describe new friendships beginning through shared activities?", ["Paragraph 2", "Paragraph 3", "Paragraph 4", "Paragraph 1"], "Đoạn 3 kể người trước kia chỉ lướt qua nhau nay trao đổi hạt giống, kinh nghiệm và ăn chung. Đoạn 4 bàn kinh phí.", null],
["What can be inferred about the council's decision?", ["It allowed time to seek financial help without stopping the service.", "It ended evening trips in September.", "It required gardeners to pay double fares.", "It guaranteed the route would run forever."], "Đoạn 4 cho biết xe chạy thêm sáu tháng trong lúc tìm đối tác chia sẻ chi phí. Đây là gia hạn có thời hạn, chưa bảo đảm lâu dài.", null],
["Where in paragraph 2 does this sentence fit best? “Yet the pavement beside those trees remained in full sun.”", ["[III]", "[IV]", "[II]", "[I]"], "Those trees cần hàng cây vừa được mô tả đổ bóng vào bãi xe. Đặt ở [III] để Yet đối chiếu vỉa hè vẫn nắng trước khi therefore dẫn tới cách đo mới.", "A map of a town usually shows where a street goes, but rarely how it feels to walk along it in July. A team of students in Port Lane set out to fill that gap by recording the shade available to pedestrians between the station and the beach.\n[I] Their first plan was to count trees on each street. [II] On a trial walk, however, they found that a row of tall trees cast its entire shadow into a private car park. [III] They therefore decided to measure shade on the pavement itself. [IV]\nWorking in pairs, the students walked each route at nine, noon and four. Every twenty steps, one student stood still while the other recorded whether the first student's shoulders were in direct sunlight. They repeated the walks on three clear days. Cloudy days were excluded because clouds would have made even the most exposed stretches appear shaded.\nThe resulting map had three layers, one for each time of day. A narrow lane lined with shops offered excellent cover in the morning but almost none at noon. A longer path beside a school showed the opposite pattern. Users could switch layers before deciding whether a detour was worth taking.\nThe map attracted interest from town planners, but the students urged caution. Their walks had taken place in a single month, and the angle of the sun changes throughout the year. Rather than publish a permanent ranking of streets, they released their instructions so that local walking groups could update the map in other seasons."],
["What gap does paragraph 1 identify?", ["The town has no route to the beach.", "Ordinary maps give little indication of walking conditions in summer.", "Most maps omit the station.", "Students cannot find street names."], "Đoạn 1 đối chiếu hướng đường với trải nghiệm đi bộ tháng Bảy. Bản đồ thiếu thông tin về điều kiện đi bộ, không thiếu tên đường.", null],
["Why was counting trees inadequate?", ["The car park was closed to visitors.", "Their shade might fall outside the walking area.", "Most trees had been removed.", "The students could not identify tree species."], "Đoạn 2 cho ví dụ bóng cây rơi hoàn toàn vào bãi xe. Số cây không cho biết vỉa hè có được che nắng hay không.", null],
["The word “exposed” in paragraph 3 is opposite in meaning to ______.", ["open", "unprotected", "sheltered", "uncovered"], "Exposed ở đây là không được che chắn. Sheltered mang nghĩa được bảo vệ, ba từ còn lại gần nghĩa với exposed.", null],
["Which detail was recorded every twenty steps?", ["The temperature at ground level", "The width of the pavement", "Whether sunlight fell directly on a walker's shoulders", "The number of people passing"], "Đoạn 3 quy định một người đứng yên để bạn cùng nhóm kiểm tra ánh nắng trên vai. Hai mươi bước là khoảng cách lấy mẫu.", null],
["What does “the opposite pattern” in paragraph 4 mean for the school path?", ["It was shaded only after four.", "It stayed sunny all day.", "It was shorter than the shopping lane.", "It offered little cover in the morning but plenty at noon."], "Ngõ cạnh cửa hàng râm buổi sáng nhưng nắng giữa trưa. Đảo hai trạng thái sẽ được đường cạnh trường ít bóng sáng sớm và nhiều bóng lúc trưa.", null],
["The word “detour” in paragraph 4 is closest in meaning to ______.", ["a road closure", "a resting place", "a less direct route", "a fixed schedule"], "Ngữ cảnh so sánh đường dài hơn với ngõ ngắn. Take a detour là đi đường vòng, không phải dừng nghỉ hay đóng đường.", null],
["Which statement is TRUE according to the passage?", ["The team shared its method with other walkers.", "Cloudy days were included for comparison.", "The team collected data throughout the year.", "The map combined all observations into one daily score."], "Đoạn 5 nói nhóm công bố hướng dẫn. Khảo sát chỉ trong một tháng, loại ngày nhiều mây và giữ ba lớp riêng.", null],
["What can be inferred about a walker leaving the station at noon in a different season?", ["Every street will provide less shade.", "The noon layer may need checking against current conditions.", "The morning layer will always be more accurate.", "The school path will certainly remain the best choice."], "Đoạn 5 cảnh báo góc chiếu thay đổi theo mùa. Dù chọn đúng giờ, người đi vẫn cần kiểm tra thực tế. Không đủ căn cứ để khẳng định đường nào luôn tốt nhất.", null],
["Which title best captures the passage?", ["How to plant trees in private car parks", "A year of measuring temperatures at the beach", "Mapping shade for walkers and recognising the limits of the results", "Why Port Lane closed its shopping streets"], "Bài nêu vấn đề, cách đo bóng râm, ứng dụng và giới hạn theo mùa. Nhóm không trồng cây, đóng phố hay đo nhiệt độ quanh năm.", null]
]},9001:{name:'THPT · Đề độc lập 01',key:'ADCDDCCCAABBABBADAAABCDBCBDDCCCABBDDDBAC',items:[
["#", ["after", "beside", "despite", "during"], "Sau khi vị khách cuối cùng rời đi. After nối với mệnh đề có chủ ngữ và động từ. During, despite và beside thường đi với cụm danh từ.", "Read the announcement and choose the best option for each gap.\nTHE NIGHT SHIFT AT THE MUSEUM\nEver wondered what happens (1) ______ the last visitor leaves? Our new evening tour takes you behind the scenes. A guide will show you how fragile objects (2) ______ for the journey between exhibitions. You will also meet a photographer (3) ______ job is to record every scratch on a painting. As numbers are (4) ______ to twelve per tour, we recommend (5) ______ early. Please wear comfortable shoes and bring a jacket. The store rooms are kept cool to protect the (6) ______."],
["#", ["have packed", "pack", "are packing", "are packed"], "Đồ dễ vỡ được đóng gói. Chủ ngữ số nhiều nhận tác động nên dùng are + quá khứ phân từ. Ba dạng còn lại đều chủ động.", null],
["#", ["whom", "which", "whose", "who"], "Nhiệm vụ của nhiếp ảnh gia là ghi lại từng vết xước. Whose đứng trước job để chỉ sở hữu. Who và whom không thể hiện sở hữu, which không thay cho người ở đây.", null],
["#", ["shortened", "closed", "attached", "limited"], "Be limited to twelve nghĩa là giới hạn ở 12 người. Attached chỉ việc gắn kèm. Shortened nói về độ dài, closed nói về đóng cửa.", null],
["#", ["to book", "book", "booked", "booking"], "Bảo tàng khuyên đặt chỗ sớm. Khi không nêu người nhận lời khuyên, recommend đi với V-ing. Ba dạng kia không đứng trực tiếp ở đây.", null],
["#", ["collecting", "collective", "collection", "collector"], "Phòng kho được giữ mát để bảo vệ bộ sưu tập. Collector là người sưu tầm, collective là tập thể, collecting là hoạt động thu thập.", null],
["#", ["As a result of", "In spite of", "Instead of", "In addition to"], "Tờ hướng dẫn khuyên đi đường ven kênh thay vì vội vã đi đường lớn. Instead of chỉ sự thay thế, ba cụm kia lần lượt chỉ nhượng bộ, bổ sung và kết quả.", "Read the leaflet and choose the best option for each gap.\nA COOLER WALK HOME\nA short route is not always the coolest one. (7) ______ rushing down the main road, try the path beside the canal. Its trees (8) ______ shade throughout the afternoon. A map at the entrance shows the (9) ______ of drinking fountains. Some are beside benches, while (10) ______ are just inside the park gates. Bring a bottle so you can fill it (11) ______ on the way. The path is open every day, (12) ______ the section under the railway bridge, which is closed for repairs."],
["#", ["perform", "deliver", "provide", "serve"], "Trees provide shade nghĩa là cây tỏa bóng mát. Perform đi với hoạt động, deliver thường chỉ giao hàng, serve không kết hợp tự nhiên với shade theo nghĩa này.", null],
["#", ["locations", "occasions", "directions", "distances"], "Bản đồ đánh dấu vị trí các vòi nước. Occasions là dịp, directions là chỉ dẫn, distances cần mốc để so khoảng cách.", null],
["#", ["others", "other", "another", "the other"], "Một số vòi đặt cạnh ghế, những vòi khác ở gần cổng. Others là đại từ số nhiều. Another và the other ở đây là số ít, còn other cần danh từ.", null],
["#", ["away", "up", "over", "off"], "Fill it up là đổ đầy chai. Over, away và off không tạo cụm có nghĩa làm đầy vật chứa.", null],
["#", ["due to", "except for", "as well as", "in favour of"], "Đường mở cửa trừ đoạn dưới cầu. Except for loại trừ phần đang sửa, trong khi ba cụm kia chỉ nguyên nhân, bổ sung hoặc ủng hộ.", null],
["^a. Bao: Great. I'll bring a lock then.~b. Lin: Yes, there are racks beside the ticket office.~c. Bao: Can we leave our bikes at the pier?", ["c-b-a", "c-a-b", "a-b-c", "b-a-c"], "Bao hỏi chỗ để xe, Lin xác nhận có giá xe rồi Bao mới quyết định mang khóa. Then ở a cần thông tin trong b.", "Choose the order that makes each exchange or text coherent."],
["^a. Jay: Then could you send me the link?~b. Kim: Not at all. It's open to beginners.~c. Jay: Do I need experience to join your class?~d. Kim: Sure. Check your messages in a minute.~e. Jay: Thanks. I'll sign up tonight.", ["a-d-c-e-b", "c-b-a-d-e", "b-c-a-d-e", "c-a-b-e-d"], "Câu c hỏi điều kiện, b đáp không cần kinh nghiệm. Sau đó Jay xin liên kết, Kim hứa gửi, Jay mới cảm ơn và nói sẽ đăng ký.", null],
["^Dear Sam,~a. Would Saturday morning work instead?~b. I am sorry, but I cannot help you move on Friday.~c. If so, I can borrow my dad's van for the entire morning.~d. My manager has just asked me to cover a late shift that day.~e. Let me know before I give him a call.~Best, Jo", ["b-a-e-d-c", "b-d-a-c-e", "a-b-d-e-c", "d-b-c-a-e"], "Thư mở bằng lời xin lỗi b. That day ở d chỉ thứ Sáu. A đề xuất thứ Bảy, if so ở c dựa vào đề xuất đó, him ở e chỉ bố của Jo.", null],
["^a. By noon, the white sheet was covered in tiny dots of colour.~b. At sunrise, we hung a white sheet between two trees.~c. That evening, we used the photographs to identify six species.~d. Soon the first butterflies landed on it.~e. We photographed each insect before it flew away.", ["b-d-e-a-c", "a-b-d-e-c", "d-e-b-c-a", "b-a-c-d-e"], "B giới thiệu tấm vải lúc bình minh. It ở d chỉ tấm vải, e nói cách chụp ảnh. A đánh dấu giữa trưa và c kết thúc vào tối hôm đó.", null],
["^a. This makes it hard for people without cars to accept evening shifts.~b. A later bus would therefore benefit both workers and employers.~c. The last bus from the industrial estate leaves at six.~d. Employers, in turn, struggle to fill these posts.~e. Yet many shops there stay open until nine.", ["e-a-c-b-d", "c-b-e-d-a", "a-d-c-e-b", "c-e-a-d-b"], "C nêu giờ xe cuối, e đối chiếu giờ đóng cửa. This chỉ sự lệch giờ đó. A và d nêu hai bên chịu ảnh hưởng, therefore ở b dẫn tới giải pháp.", null],
["#", ["which had once held queues of filmgoers", "where had once held queues of filmgoers", "it once held queues of filmgoers", "whose once held queues of filmgoers"], "Mệnh đề phụ bổ sung thông tin về sảnh từng là nơi khán giả xếp hàng. Which làm chủ ngữ của had held. Where không làm chủ ngữ, it tạo hai mệnh đề thiếu liên từ, whose cần danh từ.", "Choose the option that best completes each gap.\nWhen the town library moved to a former cinema, its staff inherited a problem. The huge entrance hall, (18) ______, made even a quiet conversation sound loud. Rather than put up signs asking people to whisper, (19) ______. They invited a local theatre company to run a simple experiment.\nFirst, an actor read the same paragraph in three different corners of the hall. (20) ______. By comparing the recordings, the team discovered that most of the echo came from a single wall.\nThe cheapest solution was also the most popular. Residents brought in old curtains, (21) ______. Now, visitors often stop to admire the colourful fabric. (22) ______, the library has gained a small exhibition space as well."],
["#", ["the librarians decided to investigate the noise", "the entrance hall needed an investigation", "there was a decision about the noise", "the noise was investigated by the librarians"], "Chủ thể định đặt biển cũng phải là người quyết định tìm nguyên nhân. Chỉ the librarians phù hợp với hành động put up signs. Tiếng ồn, there và sảnh không thể tự đặt biển.", null],
["#", ["A volunteer recorded each reading from the same seat", "A volunteer then deleted every sound file", "The actors refused to read the paragraph aloud", "The library immediately cancelled the experiment"], "Câu sau so sánh các bản ghi nên phải có người ghi âm. Tình nguyện viên giữ nguyên vị trí giúp so sánh. Xóa tệp, hủy thử nghiệm hoặc từ chối đọc đều mâu thuẫn.", null],
["#", ["whose walls were taken down by the staff", "which the staff hung along the bare wall", "the staff hanging it on an empty shelf", "that the staff had never seen a wall"], "Which thay cho rèm và làm tân ngữ của hung. That không mở mệnh đề không xác định sau dấu phẩy. It sai số, còn rèm không có tường để tháo dỡ.", null],
["#", ["Before the cinema was even built", "Without changing anything in the hall", "In addition to solving the noise problem", "Despite making the echo considerably worse"], "Thư viện vừa giảm tiếng vang vừa có chỗ trưng bày. As well báo hiệu lợi ích bổ sung. Những phương án kia trái với thời gian và việc treo rèm đã kể.", null],
["What did the original board show?", ["The number of boats in port", "The opening hours of the office", "The price of a fishing permit", "The time of the next high tide"], "Đoạn 1 câu 2 ghi rõ giờ thủy triều cao kế tiếp. Giá giấy phép, số tàu và giờ làm việc đều không xuất hiện trên bảng.", "For years the fishing village of North Bay kept a wooden board outside the harbour office. Every morning the harbour master wrote down the time of the next high tide. When a phone app replaced the board, the council expected few objections. The app was free and could show a whole week of predictions rather than a single figure.\nA month later, a group of residents asked for the board back. Surprisingly, most of them had already downloaded the app. What they missed was the walk to the harbour. People who stopped to check the tide often exchanged news about broken steps or slippery paths. These informal conversations had helped the harbour master learn about minor problems before anyone filed a report.\nThe council agreed to a trial. It put up a smaller board beside a bench and left space below the tide times for short messages. Anyone could write a note, but the harbour master checked it before it went on display. A notice about a loose handrail, for instance, was removed as soon as the repair was complete.\nThe board and the app now operate side by side. A survey found that visitors tended to rely on their phones to plan a trip, while residents regularly checked both sources. The council has decided against adding a public chat room to the app. In its view, a second online service would do little to bring neighbours together at the waterfront."],
["Which advantage of the app is mentioned in paragraph 1?", ["It could repair inaccurate records", "It provided predictions for several days", "It worked without electricity", "It translated messages for tourists"], "Câu cuối đoạn 1 cho biết ứng dụng dự báo cả tuần. Bài không nói đến điện, chỉnh số liệu hay dịch tin nhắn.", null],
["The word “they” in “What they missed” refers to whom?", ["Council members", "Visiting tourists", "Residents who wanted the board restored", "Phone designers"], "Đoạn 2 câu 1 giới thiệu nhóm cư dân muốn dựng lại bảng. Them rồi they đều chỉ nhóm này, không chuyển chủ thể sang hội đồng, khách hoặc nhà thiết kế.", null],
["The word “minor” in paragraph 2 is closest in meaning to _____.", ["permanent", "small", "urgent", "expensive"], "Minor problems là các trục trặc nhỏ. Urgent là khẩn cấp, expensive là tốn kém, permanent là lâu dài.", null],
["Why were conversations at the harbour useful?", ["They replaced the need for tide forecasts", "They helped the council sell the app", "They allowed residents to avoid all repairs", "They alerted an official to local hazards early"], "Hai câu cuối đoạn 2 nói chuyện trò giúp người quản lý cảng sớm biết chỗ nguy hiểm. Ứng dụng miễn phí, việc sửa chữa và dự báo vẫn cần thiết.", null],
["Which statement is TRUE about the trial?", ["The new board was larger than the original", "Only tourists could leave a note", "Old repair notices stayed up permanently", "Notes were checked before being displayed"], "Đoạn 3 câu 3 nêu bước duyệt tin. Ai cũng có thể viết, tin cũ được gỡ khi sửa xong và bảng mới nhỏ hơn.", null],
["Which paragraph describes a difference between visitors and residents?", ["Paragraph 3", "Paragraph 2", "Paragraph 4", "Paragraph 1"], "Đoạn 4 câu 2 so sánh khách thường dùng điện thoại với cư dân dùng cả hai nguồn. Ba đoạn trước lần lượt kể thay đổi, phản ứng và thử nghiệm.", null],
["Which title best fits the passage?", ["How to predict high tides", "The rising cost of harbour repairs", "More than a tide timetable", "A village abandons digital forecasts"], "Tấm bảng còn là nơi gặp gỡ và báo tin. Làng vẫn dùng ứng dụng. Bài không dạy dự báo thủy triều hay phân tích chi phí.", null],
["Where in paragraph 2 does the following sentence best fit? “There was little opportunity for the owners to ask how the work had been done.”", ["[IV]", "[II]", "[III]", "[I]"], "Chèn ở [III] ngay sau cảnh tình nguyện viên làm trong im lặng. [I] và [II] chưa có hành động để giải thích. [IV] theo sau cảnh đối thoại nên trái nghĩa.", "At a repair café, a visitor with a faulty lamp might reasonably expect to leave with a working one. The team at East Street had a second ambition: to make sure that, next time, the visitor would know where to start. For a long time, however, the only number the organisers published was the percentage of objects repaired. On paper, their busiest volunteers looked like their best teachers.\n[I] A student observing the sessions noticed a curious pattern. [II] The volunteers who fixed the most objects often worked in silence, handing each item back as soon as it was ready. [III] At the slower tables, visitors were asked to predict what might be wrong and explain why they thought so. [IV] A single conversation could take as long as three straightforward repairs.\nThe team decided to test whether the extra time made a lasting difference. Six weeks after a visit, a researcher called participants and described a problem involving a different household object. Rather than asking for a technical solution, she asked what information they would collect before seeking help. Those who had talked through a repair generally offered more specific answers, such as noting exactly when a fault occurred.\nIt was tempting to credit the conversations alone. Yet visitors had chosen their own tables, and people who were already curious about how things worked might have preferred a longer discussion. To address this concern, the organisers began assigning newcomers to the next available table. They also started asking everyone the same short question on arrival, giving them a baseline against which later answers could be compared.\nThe café still counts successful repairs. After all, a visitor who needs a lamp for work cannot necessarily afford to wait through a lesson. But its monthly report now lists two outcomes separately, and visitors can request a quick repair or a guided session. What counts as a success, the organisers have concluded, depends partly on what brought someone through the door."],
["What was the team's second ambition?", ["Helping visitors approach future problems", "Attracting more professional electricians", "Selling refurbished lamps", "Publishing a weekly repair guide"], "Đoạn 1 câu 2 nói đến việc khách biết bắt đầu từ đâu trong lần tới. Tuyển thợ, bán đèn và xuất bản cẩm nang không phải mục tiêu được nêu.", null],
["What made the original measure inadequate for judging teaching?", ["It excluded the fastest volunteers", "It tracked repaired objects rather than what visitors learned", "It counted only lamps", "It relied on interviews conducted years later"], "Đoạn 1 đối chiếu mục tiêu dạy với tỷ lệ vật được sửa thành công. Thước đo không giới hạn ở đèn, không loại thợ nhanh và không dựa vào phỏng vấn.", null],
["What did the researcher ask participants to do?", ["Repair the same lamp again", "Describe what they would find out before asking for help", "Name the volunteer who helped them", "Calculate the cost of replacement parts"], "Đoạn 3 câu 3 hỏi họ sẽ thu thập thông tin gì. Tình huống dùng vật khác và không yêu cầu sửa, nhớ tên thợ hay tính giá.", null],
["The phrase “talked through” in paragraph 3 is closest in meaning to _____.", ["written down secretly", "paid for in advance", "interrupted repeatedly", "discussed step by step"], "Talk through a repair là trao đổi lần lượt các bước sửa chữa. Các lựa chọn kia mang nghĩa ngắt lời, trả trước hoặc bí mật ghi chép.", null],
["Which detail illustrates a more specific answer?", ["The repairer's qualifications", "The age of the building", "The number of visitors waiting", "The moment a problem appeared"], "Cuối đoạn 3 nêu ví dụ ghi chính xác khi nào lỗi xảy ra. Tuổi tòa nhà, số người chờ và bằng cấp không được dùng làm ví dụ.", null],
["Why might the first comparison have been misleading?", ["All visitors received identical guidance", "The researcher interviewed only volunteers", "The objects had all been replaced", "The groups may have differed before the sessions"], "Đoạn 4 câu 2 chỉ ra người vốn tò mò có thể tự chọn bàn thảo luận lâu hơn. Hai nhóm được hướng dẫn khác nhau, người được hỏi là khách và bài không nói mọi vật đều được thay.", null],
["The word “baseline” in paragraph 4 refers to _____.", ["A minimum price for repairs", "A starting point for comparison", "A limit on the length of a visit", "A list of available tables"], "Câu hỏi lúc khách mới đến tạo mốc ban đầu để so với câu trả lời sau này. Không phải mức giá, giới hạn thời gian hay danh sách bàn.", null],
["What can be inferred about the two changes in paragraph 4?", ["They aim to separate the effect of teaching from existing differences", "They prove the first comparison was completely wrong", "They prevent visitors from attending twice", "They guarantee that every repair will succeed"], "Phân bàn theo lượt và đo trước khi học giúp kiểm soát khác biệt ban đầu. Đây là cải tiến phương pháp, không bảo đảm kết quả, cấm quay lại hay phủ nhận hoàn toàn dữ liệu cũ.", null],
["Which statement best summarises the passage?", ["A repair café decided that speed was the only fair measure", "A research team proved that visitors should fix all their belongings alone", "A repair café revised its measures to reflect both practical help and learning", "A volunteer shortage forced a café to stop teaching"], "Đoạn cuối giữ cả số vật sửa thành công và kết quả học tập vì khách có nhu cầu khác nhau. Không có kết luận chỉ coi trọng tốc độ, buộc khách tự sửa hoặc ngừng dạy.", null]
]}}
const schoolKeys=typeof thptPractice==='undefined'?{}:Object.fromEntries(Object.entries(thptPractice).map(([year,p])=>[year,p.key]))
function schoolPrompt(q,i){
 const prefix=q[0],body=escapeText(q.slice(1))
 const cues={
  '*':'Choose the word with a different main stress.',
  '~':'Choose the word with a different pronunciation of “'+body+'”.',
  '#':'Choose the best option for gap ('+(i+1)+').',
  '=':'Choose the closest meaning of “'+body+'”.',
  '-':'Choose the opposite of “'+body+'”.',
  '!':'Find the error. '+body,
  '>':'Choose the equivalent sentence. '+body,
  '^':'Put the lines in the correct order.<br>'+body.split('~').join('<br>')
 }
 return cues[prefix]||escapeText(q)
}
function examText(value){
 return escapeText(value).replace(/\{([^{}]+)\}/g,'<u>$1</u>')
}
// Only render supporting text after submission. Never fill neighbouring blanks.
function paperEvidence(question,answer,passage,number){
 const gap='('+number+') ______'
 const term=question.match(/^The (?:word|phrase) ["“]?(.+?)["”]? in paragraph (\d+)/)
 let example=''
 if(passage.includes(gap)){
  example=passage.split(/\n|(?<=[.!?])\s+/).find(line=>line.includes(gap))||''
  example=example.replace(gap,'______').replace(/\(\d+\) ______/g,'…')
 }else if(term){
  const paragraph=passage.split('\n')[Number(term[2])-1]||''
  const needle=' '+term[1].toLowerCase()+' '
  example=paragraph.split(/(?<=[.!?])\s+/).find(line=>(' '+line.toLowerCase().replace(/[^a-z]+/g,' ')+' ').includes(needle))||''
 }else if(!passage && question.includes('______')){
  example=question
 }
 if(!example)return ''
 const fill=answer.startsWith('Ø')?'':answer
 return '<div class="examProof" lang="en">'+examText(example).replace('______',()=>'<strong>'+examText(fill)+'</strong>')+'</div>'
}
function schoolPaper(id,vocab=false,original=false){
 const independent=!vocab&&!original&&independentSheets[id]
 const paper=independent||schoolPapers.find(p=>p.year===id)
 const topic=vocab&&Number.isInteger(id)&&id>0&&id<=30&&flashTopics[644+id]
 if(vocab?!topic:!paper)return examHome()
 page=6
 const path=(vocab?'/de-cum-tu/':'/thi-thpt/')+id+(original?'/goc':'')
 const title=vocab?topic.title:independent?independent.name:original?'THPT '+id+' · Mã '+(id>=2025?'1101':'401'):'Luyện thi THPT · '+id
 visit(path,title)
 if(!vocab&&!independent&&(!schoolKeys[id]||(original&&typeof originalPapers==='undefined')))return render(heading(title)+'<p>Chưa tải được đề luyện. Hãy kiểm tra kết nối rồi thử lại.</p><button onclick="location.reload()">Tải lại đề</button>')
 const storage='lingo:'+path+(vocab||original?'':':practice1')
 let state
 try{state=JSON.parse(progressStore.get(storage))}catch{}
 state??={answers:{}}
 const n=vocab?10:id>=2025?40:50,minutes=vocab?5:n+10
 const letters='ABCD'
 const options=topic&&topic.words.map((w,i)=>{
  const choices=[1,4,7].map(d=>topic.words[(i+d)%10].vi)
  choices.splice((id*3+i*7+Math.floor(i/3))%4,0,w.vi)
  return choices
 })
 const key=vocab?options.map((o,i)=>letters[o.indexOf(topic.words[i].vi)]).join(''):original?originalPapers[id].key:independent?independent.key:schoolKeys[id]
 const save=()=>progressStore.set(storage,JSON.stringify(state))
 const redraw=()=>schoolPaper(id,vocab,original)
 const done=state.done,active=state.end&&!done
 const score=Array.from(key).filter((a,i)=>state.answers[i]===a).length
 const source=independent?'<p>Đề tự biên soạn · Điền từ, sắp xếp câu, hoàn thành đoạn văn và đọc hiểu. [I]–[IV] là vị trí chèn câu ở câu 31.</p>':vocab?'':`<div class="filters"><button class="${original?'active':''}" onclick="schoolPaper(${id},false,true)">Đề gốc</button><button class="${!original?'active':''}" onclick="schoolPaper(${id})">Đề luyện</button></div>
 <small>${original?'Đề gốc dạng chữ · Chọn trực tiếp vào phương án A–D. Điểm theo đáp án tham khảo.':'Câu hỏi và các phương án đã được biên soạn lại theo cấu trúc đề năm '+id+'.'} Hai chế độ lưu bài riêng, chuyển chế độ vẫn tính giờ.</small>`
 const map=!state.end?'':`<details class="sheetMap"><summary>Đi đến câu</summary><div>${Array.from(key,(k,i)=>`<button type="button" data-jump="${i}" class="${done?state.answers[i]===k?'right':'wrong':state.answers[i]?'chosen':''}">${i+1}</button>`).join('')}</div></details>`
 let passage=-1
 const proofs=[]
 const rows=Array.from({length:n},(_,i)=>{
  const a=state.answers[i],correct=key[i],w=topic&&topic.words[i]
  const [q,choices,detail,text]=w?[w.en,options[i],w.example]:original?originalPapers[id].items[i]:(independent||thptPractice[id]).items[i]
  const note=original?originalPapers[id].items[i][4]:detail
  if(text)passage=i
  if(original?detail&&!detail.includes('blank')&&!text:q.startsWith('^')||q.startsWith('>')||q.startsWith('!'))passage=-1
  if(done&&passage>=0&&!vocab)proofs.push([passage,i,{p:q,a:choices[letters.indexOf(correct)],e:note,gap:i+1,anchor:original?schoolAnchors[(id-2000)*100+i+1]:null}])
  const evidence=done&&original?paperEvidence(q,choices[letters.indexOf(correct)],passage<0?'':originalPapers[id].items[passage][3],i+1):''
  const reviewKey='THPT-'+id+'-'+i
  const solution=choices[letters.indexOf(correct)]
  const reviewNotes=done&&original&&reviewedChoices.has(reviewKey)?answerContext(reviewKey,solution)+choiceReview(reviewKey,solution,choices,choices[letters.indexOf(a)]):''
  const prompt=original?(detail?'<span class="examCue">'+escapeText(detail)+'</span> ':'')+examText(q):w?escapeText(q):schoolPrompt(q,i)
  return `${text?`<article lang="en" class="sheetText" id="text${i}">${schoolReading(text,(independent||(original?originalPapers:thptPractice)[id]).items,i)}</article>`:''}
  <div id="item${i}" tabindex="-1" class="sheetRow long" role="group" aria-label="Câu ${i+1}">
  ${passage>=0&&passage!==i?`<button class="link textJump" data-passage="${passage}" data-return="${i}">↑ Đoạn văn</button>`:''}
  <b lang="en">${i+1}. ${prompt}</b>
  ${choices.map((o,j)=>{
   const l=letters[j]
   const style=done&&l===correct?'right':l===a?done?'wrong':'chosen':''
   return `<button lang="en" data-row="${i}" aria-pressed="${l===a}" value="${l}" ${done?'disabled':''} class="${style}">${l}. ${examText(o)}</button>`
  }).join('')}
  <div class="questionNav">${i?`<button data-step="${i-1}">← Câu trước</button>`:''}${i+1<n?`<button data-step="${i+1}">Câu tiếp →</button>`:active?'<button id="submitBottom">Nộp bài</button>':''}</div>
  ${done?`<div class="sheetNote"><b>${a===correct?'✓ Đúng':a?'✗ Sai · Bạn chọn '+a:'Bỏ trống'} · Đáp án ${correct}</b><br>${escapeText(note)}${reviewNotes}${evidence}</div>`:''}</div>`
 }).join('')
 render(link('← Phòng thi thử','examHome()')+heading(title)+
 `<p>${n} câu · ${minutes} phút · Chấm tự động. Đồng hồ vẫn chạy khi rời trang.</p>
 ${active?`<section class="timerbar"><b id="answered"></b>${map}<strong id="clock"></strong><button id="submitSheet">Nộp bài</button></section>`:''}
 ${done?`<h3>${score}/${n} đúng · ${(10*score/n).toFixed(2)}/10</h3>${map}<button id="resetSheet">Làm lại</button>`:''}
 ${done&&independent&&schoolTerms[id-9001]?`<button id="schoolTerms" onclick="schoolVocabulary(${id})">Ôn 20 cụm từ trong bài đọc</button>`:''}
 ${source}
 ${!state.end?'<button class="primary" id="startSheet">Bắt đầu làm bài</button>':''}
 ${active?'<button class="link" id="firstBlank"></button>':''}
 ${state.end?'<section id="answerSheet">'+rows+'</section>':''}`)
 for(const [start,i,q] of proofs)addProof(el('text'+start),el('item'+i).querySelector('.sheetNote'),q)
 const jump=main.querySelector('.sheetMap')
 const showRow=i=>{
  if(jump)jump.open=false
  const row=el('item'+i)
  if(!row)return
  if(active){state.lastQuestion=Number(i);save()}
  row.focus({preventScroll:true})
  row.scrollIntoView({block:'start'})
 }
 for(const b of main.querySelectorAll('[data-step]'))b.onclick=()=>showRow(b.dataset.step)
 for(const b of main.querySelectorAll('[data-passage]'))b.onclick=()=>{
  const text=el('text'+b.dataset.passage)
  if(!text)return
  el('returnToQuestion')?.remove()
  const back=document.createElement('button')
  back.id='returnToQuestion';back.className='link'
  back.textContent='Về câu '+(+b.dataset.return+1)+' ↓'
  back.onclick=()=>{back.remove();showRow(b.dataset.return)}
  text.before(back)
  back.scrollIntoView({block:'start'})
 }
 if(jump)jump.onclick=e=>{
  const i=e.target.dataset.jump
  if(i!=null){
   showRow(i)
  }
 }
 if(done){
  el('resetSheet').onclick=()=>{if(confirm('Xóa lượt này và làm lại?')){progressStore.remove(storage);redraw()}}
 }else if(!active){
  el('startSheet').onclick=()=>{state.end=Date.now()+minutes*60000;save();redraw()}
 }else{
  const finish=()=>{state.done=true;save();redraw()}
  const tickSheet=()=>{
   if(Date.now()>=state.end){finish();return false}
   el('clock').textContent=formatTime(Math.ceil((state.end-Date.now())/1000))
   el('answered').textContent=Object.keys(state.answers).length+'/'+n+' câu'
   return true
  }
  const updateMissing=()=>{
   const button=el('firstBlank'),i=Array.from({length:n},(_,k)=>k).find(k=>!state.answers[k])
   button.disabled=i==null
   button.textContent=i==null?'Đã trả lời đủ':'Đến câu chưa làm · Câu '+(i+1)
   button.onclick=()=>{if(i!=null)showRow(i)}
  }
  updateMissing()
  el('submitBottom').onclick=el('submitSheet').onclick=()=>{
   if(!tickSheet())return
   const count=Object.keys(state.answers).length
   if(confirm('Đã trả lời '+count+'/'+n+' câu. '+(count<n?'Còn '+(n-count)+' câu bỏ trống. ':'')+'Nộp bài ngay?')||Date.now()>=state.end)finish()
  }
  el('answerSheet').onclick=e=>{
   const b=e.target.closest('button[data-row]')
   if(!b||!tickSheet())return
   state.lastQuestion=Number(b.dataset.row)
   state.answers[b.dataset.row]=b.value;updateMissing()
   if(jump)jump.querySelector('[data-jump="'+b.dataset.row+'"]').className='chosen'
   for(const opt of b.parentElement.querySelectorAll('button[data-row]')){
    opt.classList.toggle('chosen',opt===b)
    opt.setAttribute('aria-pressed',opt===b)
   }
   save();tickSheet()
  }
  timer=setInterval(tickSheet,500)
  if(tickSheet()&&Number.isInteger(state.lastQuestion))showRow(state.lastQuestion)
 }
}
const schoolTerms=[[["fishing village","làng chài"],["harbour master","người quản lý cảng"],["high tide","thời điểm nước triều lên cao nhất"],["objections","ý kiến phản đối"],["predictions","dự báo"],["residents","cư dân"],["exchanged news","trao đổi tin tức"],["slippery paths","lối đi trơn trượt"],["filed a report","gửi báo cáo"],["trial","đợt thử nghiệm"],["bench","ghế dài"],["on display","được trưng bày công khai"],["loose handrail","tay vịn bị lỏng"],["side by side","song song với nhau"],["survey","cuộc khảo sát"],["rely on","dựa vào"],["waterfront","khu vực ven bờ"],["faulty","bị hỏng"],["ambition","mục tiêu muốn đạt được"],["in silence","trong im lặng"]],[["extended the service","kéo dài giờ hoạt động của tuyến xe"],["community garden","vườn cộng đồng"],["flats","căn hộ"],["barely enough time","chỉ vừa đủ thời gian"],["gave up their plots","từ bỏ phần đất trồng của mình"],["swapping seeds","trao đổi hạt giống"],["weekly supper","bữa tối hằng tuần"],["operating costs","chi phí vận hành"],["attendance records","sổ theo dõi số người tham gia"],["households","hộ gia đình"],["share the expense","chia sẻ chi phí"],["pedestrians","người đi bộ"],["cast its entire shadow","đổ toàn bộ bóng"],["pavement","vỉa hè"],["in pairs","theo cặp"],["direct sunlight","ánh nắng trực tiếp"],["exposed stretches","những đoạn đường không được che nắng"],["detour","đường vòng"],["urged caution","khuyên nên thận trọng"],["permanent ranking","bảng xếp hạng cố định"]],[["venue","địa điểm tổ chức"],["echoed","vang vọng"],["violinist","nghệ sĩ vĩ cầm"],["furniture warehouse","kho đồ nội thất"],["free of charge","miễn phí"],["hire heaters","thuê máy sưởi"],["interval","giờ giải lao"],["conductor","nhạc trưởng"],["leaning forward","nghiêng người về phía trước"],["sell out","bán hết vé"],["behind the scenes","ở hậu trường"],["drawers","ngăn kéo"],["fading","mờ dần"],["handwritten","viết tay"],["reliably","một cách đáng tin cậy"],["curator","quản thủ bảo tàng"],["uncertain","chưa chắc chắn"],["running total","tổng số cập nhật liên tục"],["felt rushed","cảm thấy bị thúc ép"],["database","cơ sở dữ liệu"]]]
schoolTerms.push([["stall","quầy hàng"],["spare","dự phòng"],["ladder","thang"],["contact details","thông tin liên lạc"],["permitted","được phép"],["supplied","đã được cung cấp"],["circulate","lan truyền"],["part-time assistant","trợ lý bán thời gian"],["live list","danh sách cập nhật liên tục"],["setting out","lên đường"],["fixed route","tuyến đường cố định"],["meadow","đồng cỏ"],["footage","đoạn phim ghi được"],["at half speed","ở nửa tốc độ"],["species","loài"],["in flight","đang bay"],["dull","xỉn màu"],["abandoned","từ bỏ"],["outside the frame","ngoài khung hình"],["overlooked","bỏ sót"]])
schoolTerms.push([["scraps","vải vụn"],["torn costume","trang phục bị rách"],["tailor","thợ may"],["stretchy fabrics","vải co giãn"],["sleeve","tay áo"],["shade","sắc độ màu"],["patch","miếng vá"],["fee","khoản phí"],["former performers","những nghệ sĩ từng biểu diễn"],["town museum","bảo tàng thị trấn"],["pond","ao"],["listening post","trạm nghe"],["previous year","năm trước"],["conservation group","nhóm bảo tồn"],["stretch of path","đoạn đường"],["loudspeaker","loa ngoài"],["headphones","tai nghe"],["roughly constant","gần như không đổi"],["survey area","khu vực khảo sát"],["educational value","giá trị giáo dục"]])
schoolTerms.push([["screening films","chiếu phim"],["wooden chairs","ghế gỗ"],["entire budget","toàn bộ ngân sách"],["supplier","nhà cung cấp"],["scraps of wool","vụn len"],["cushions","đệm ghế"],["identical","giống hệt nhau"],["interval","giờ nghỉ giữa buổi"],["workshop","buổi hướng dẫn thực hành"],["repairs","việc sửa chữa"],["winged insects","côn trùng có cánh"],["portable lights","đèn di động"],["orchard","vườn cây ăn quả"],["alternate nights","các đêm xen kẽ"],["ripe fruit","trái cây chín"],["light trap","bẫy đèn"],["species","loài"],["visible","có thể nhìn thấy"],["repeatedly","nhiều lần"],["precision","độ chính xác"]])
schoolTerms.push([["bread rolls","bánh mì tròn"],["empty-handed","tay không"],["cyclists","người đi xe đạp"],["jacket pocket","túi áo khoác"],["maintenance plans","lịch bảo trì"],["in advance","trước"],["dough","bột đã nhào"],["loaves","ổ bánh mì"],["estimate","ước tính"],["fridge","tủ lạnh"],["stone arch","cổng vòm đá"],["viewing platform","bục quan sát"],["souvenirs","đồ lưu niệm"],["geologist","nhà địa chất"],["cracks","vết nứt"],["frame","khung hình"],["temporary","tạm thời"],["fraction","một phần nhỏ"],["fixed points","điểm cố định"],["metal bracket","giá đỡ kim loại"]])
schoolTerms.push([["drawer","ngăn kéo"],["handwriting","chữ viết tay"],["donation records","hồ sơ hiến tặng"],["fishing boat","tàu đánh cá"],["onion","củ hành"],["cooking pot","nồi nấu ăn"],["estimates","ước tính"],["flap","tấm che"],["shifts","ca"],["ink","mực"],["renovation","việc cải tạo"],["departure platforms","sân ga đi"],["ticket barriers","cổng soát vé"],["entrance hall","sảnh vào"],["route","lộ trình"],["observer","người quan sát"],["staircase","cầu thang"],["eye level","tầm mắt"],["rush hours","giờ cao điểm"],["luggage","hành lý"]])
schoolTerms.push([["pedestrian crossing","lối qua đường cho người đi bộ"],["rush hour","giờ cao điểm"],["resident","cư dân"],["wheelchair","xe lăn"],["pharmacy","hiệu thuốc"],["market","chợ"],["routes","lộ trình"],["wings","cánh"],["butterfly","bướm"],["trial","đợt thử nghiệm"],["archives","kho lưu trữ"],["envelopes","phong bì"],["dyed wool","len nhuộm"],["disputes","tranh chấp"],["textile firm","công ty dệt"],["batches","lô sản xuất"],["magnification","sự phóng đại"],["thread","sợi chỉ"],["suitcase","vali"],["carpet","thảm"]])
schoolTerms.push([["island","đảo"],["harbour","bến cảng"],["ferry","phà"],["racks","giá để xe"],["shopkeeper","chủ cửa hàng"],["steep","dốc"],["lighthouse","hải đăng"],["trailer","rơ moóc"],["downhill","xuống dốc"],["return trips","chuyến về"],["sound meters","máy đo âm thanh"],["complaints","lời phàn nàn"],["avenue","đại lộ"],["dawn","bình minh"],["residential street","phố dân cư"],["contrast","sự tương phản"],["headphones","tai nghe"],["households","hộ gia đình"],["diaries","nhật ký"],["repair","việc sửa chữa"]])
schoolTerms.push([["outpatient","bệnh nhân ngoại trú"],["directions","chỉ dẫn đường"],["appointments","lịch hẹn"],["junction","ngã rẽ"],["eye clinic","phòng khám mắt"],["ward numbers","số khoa"],["destination","điểm đến"],["directory","danh bạ"],["journey","hành trình"],["volunteers","tình nguyện viên"],["fields","cánh đồng"],["orchard","vườn cây ăn quả"],["stone wall","tường đá"],["parallel","song song"],["chimneys","ống khói"],["landmarks","vật mốc"],["frost","sương giá"],["samples","mẫu vật"],["nests","tổ chim"],["hollow branches","cành rỗng"]])
schoolTerms.push([["passers-by","người qua đường"],["handwritten","viết tay"],["from memory","theo trí nhớ"],["curator","người phụ trách bảo tàng"],["delivery riders","nhân viên giao hàng"],["overlooked","bỏ sót"],["carpenter","thợ mộc"],["afford","đủ tiền mua"],["contributions","đóng góp"],["resident","cư dân"],["drinking fountains","vòi nước uống"],["detour","đường vòng"],["barriers","rào cản"],["wheelchair","xe lăn"],["deliberately","có chủ ý"],["temporary closures","việc tạm đóng"],["maintenance crews","đội bảo trì"],["pedestrian crossings","lối sang đường"],["complaints","khiếu nại"],["revise","chỉnh sửa"]])
schoolTerms.push([["flooding","ngập lụt"],["paved courtyard","sân lát gạch"],["skipping ropes","dây nhảy"],["leaking pipe","ống nước rò rỉ"],["plumber","thợ sửa ống nước"],["winding track","đường uốn lượn"],["chalk","phấn"],["bottle tops","nắp chai"],["flick","cú búng"],["cupboard","tủ"],["botanist","nhà thực vật học"],["weeds","cỏ dại"],["neglected","bị bỏ bê"],["paving stones","đá lát đường"],["misleading","dễ gây hiểu nhầm"],["briskly","nhanh nhẹn"],["entire stretch","toàn bộ đoạn đường"],["cautious","thận trọng"],["cracks","khe nứt"],["alternate sections","các đoạn xen kẽ"]])
function schoolVocabulary(id){
 const sheet=independentSheets[id],terms=schoolTerms[id-9001]
 const lines=sheet.items.slice(22).flatMap(x=>(x[3]||'').split(/\n|(?<=[.!?]) +/))
 const items=terms.map(([en,vi])=>{
  const body=lines.find(s=>s.toLowerCase().includes(en))||''
  const others=desk.shuffle(terms.filter(x=>x[1]!==vi)).slice(0,3).map(x=>x[1])
  return {p:'Trong bài đọc, “'+en+'” nghĩa là gì?',a:vi,o:desk.shuffle([vi,...others]),body,e:en+' — '+vi,course:0,skill:'Từ vựng'}
 })
 desk.quiz(desk.shuffle(items),0,sheet.name+' · Từ vựng','<button onclick="schoolPaper('+id+')">Về kết quả THPT</button>')
}
const lingoIndependentReading=[
 {name:'TOEIC · Part 7',minutes:22,course:1,text:`@Questions 1–3 refer to the following notice.
HARBOR PRINT • CUSTOMER PICKUP
From May 6 through May 17, our front entrance will be closed while the steps are replaced. Please collect all orders from the loading bay on Canal Street. Show the attendant the six-digit number in your confirmation email. A printed receipt is unnecessary. For orders of more than ten boxes, call us half an hour before you arrive so we can have a cart ready. Our regular weekday hours will not change.
?Why is the pickup location changing?|The entrance is being repaired/A lease has expired/The business is moving/Staff are attending training|1|The steps are replaced cho biết bậc thềm đang được thay. Đây là thay đổi tạm thời, không có thông tin hết hợp đồng thuê, chuyển trụ sở hay tập huấn.
?What must all customers present?|A confirmation number/A printed receipt/A photo ID/A parking ticket|1|Show the attendant the six-digit number nghĩa là đưa mã sáu chữ số cho nhân viên. Biên lai giấy không cần thiết, còn thẻ và vé không được yêu cầu.
?What should someone collecting twelve boxes do?|Call before arriving/Bring a personal cart/Arrive after closing/Pay a handling charge|1|Từ 11 hộp trở lên phải gọi trước nửa giờ để cửa hàng chuẩn bị xe đẩy. Người nhận không cần tự mang xe, tới sau giờ hay trả phụ phí.
@Questions 4–6 refer to the following exchange.
9:05 Marta: The floor plans for tomorrow's property tour show a roof terrace. Is it still open to visitors?
9:08 Eli: The painters have finished, but the new railing won't be inspected until Friday. We should leave it off the route.
9:10 Marta: I'll update the plans. Can we still use the top-floor meeting room for refreshments?
9:12 Eli: Yes. I'll ask reception to direct late arrivals there. Do you need me to contact the caterer?
9:14 Marta: I've already taken care of that. Please make sure the projector works.
?Why will visitors miss the terrace?|A safety check is pending/The painters need more time/The terrace has been removed/There is a private meeting|2|Lan can chưa được kiểm tra. Thợ sơn đã xong và sân thượng chỉ bị loại khỏi lộ trình tham quan, không bị phá bỏ hay đặt riêng.
?Where will late visitors be sent?|To a meeting room/To a paint shop/To a reception desk on the roof/To the caterer's office|3|There ở tin 9:12 thay cho phòng họp tầng cao nhất trong câu hỏi của Marta. Lễ tân chỉ làm nhiệm vụ chỉ đường.
?What does Marta mean by “I've already taken care of that”?|She has contacted the food supplier/She has inspected the railing/She has tested the projector/She has cancelled the tour|5|That trả lời câu hỏi về việc liên hệ đơn vị cung cấp đồ ăn. Máy chiếu là việc tiếp theo Marta nhờ Eli, không phải việc đã làm.
@Questions 7–9 refer to the following article.
Mason Instruments has brought an unusual benefit to its evening shift. Since January, a mobile bicycle workshop has visited the plant every other Thursday. Employees leave their bicycles at the gate before clocking in and collect them during their meal break.
The idea came from a staff survey. Several workers had switched to driving because the nearest repair shop closed before their shifts ended. Mason pays the mechanic a fixed fee for each visit. Workers cover the cost of replacement parts only.
The arrangement was originally due to end in March. With every available appointment booked for the next six weeks, management has extended it through September. Office staff at the company's second site have asked for a similar arrangement, but no decision has been made.
?How frequently does the mechanic visit?|Once every two weeks/Twice every Thursday/Once a month/Every weekday|1|Every other Thursday là cách một thứ Năm lại đến một lần, tức hai tuần một lần.
?What are employees responsible for paying for?|Parts used in repairs/The mechanic's travel time/The full service fee/Parking permits|2|Workers cover the cost of replacement parts only nghĩa là nhân viên chỉ trả tiền phụ tùng. Công ty trả phí cho thợ, không nhắc tới giấy phép đỗ xe.
?What is indicated about the second site?|A request is awaiting a decision/Its workshop opened in March/It has fewer employees/Its appointments are fully booked|3|Nhân viên cơ sở thứ hai mới đề nghị áp dụng. Thông tin kín lịch và gia hạn là của cơ sở đầu tiên. Không có số liệu nhân sự.
@Questions 10–14 refer to the following price list and email.
NORTHLINE STUDIOS • Half-day rates (four hours)
Studio A: $120, up to 8 people, daylight only. Studio B: $180, up to 16 people, blackout blinds. Studio C: $240, up to 30 people, blackout blinds and a dressing room.
All bookings include basic lighting. A sound technician costs $45 per session. Registered charities receive 20 percent off the room rate only. Please give at least 48 hours' notice to change a reservation without a fee.
From: Lee Park, Green Street Trust • To: Northline Studios • Subject: June 12
Our registered charity is making a short training video. There will be twelve of us, including the camera operator. We need to block out sunlight but have no use for a dressing room. Please book the least expensive suitable space for one morning and add a sound technician.
We have our own microphones. Could you confirm whether we can leave them with you the previous evening? I will forward our registration certificate today.
?What is included in every room rate?|Basic lighting/Sound recording staff/A dressing room/Storage overnight|3|All bookings include basic lighting. Kỹ thuật viên tính phí riêng, phòng thay đồ chỉ có ở C. Gửi đồ qua đêm vẫn đang được hỏi.
?Which studio will most likely be assigned to the Trust?|Studio B/Studio A/Studio C/Two separate studios|2|Đoàn 12 người cần rèm cản sáng nên A không đạt. C cũng đạt nhưng đắt hơn B và phòng thay đồ không cần thiết.
?How much should the Trust expect to pay in total?|$189/$144/$180/$225|3|Giảm 20% trên giá phòng B còn 144 đô. Cộng đủ 45 đô tiền kỹ thuật viên thành 189 đô. Không áp dụng giảm giá cho dịch vụ bổ sung.
?What does Lee ask about in the last paragraph?|Storing equipment before the booking/Renting additional microphones/Extending the session/Changing the date without charge|6|Leave them with you the previous evening là gửi micro từ tối hôm trước. Họ đã có micro và không đề nghị kéo dài hay đổi ngày.
?Why is Lee sending a certificate?|To establish eligibility for a discount/To apply for a technical job/To prove ownership of cameras/To insure a dressing room|5|Giấy chứng nhận đăng ký chứng minh tư cách tổ chức từ thiện để hưởng ưu đãi nêu ở bảng giá. Nội dung không liên quan tuyển dụng, quyền sở hữu hay bảo hiểm.
@Questions 15–20 refer to the following three documents.
SERVICE AGREEMENT • Hilltop Offices and Fern Care • 1 July–31 December
Fern Care will water indoor plants on Mondays and inspect them for pests on the first Monday of each month. Replacement plants are billed separately unless damage is caused by Fern Care staff. Changes to the number of plants require written approval from the facilities manager.
EMAIL • 8 August • From: Noor, Facilities Manager • To: Fern Care
Thank you for reporting the damaged pot in reception. Our security recording shows that a courier knocked it over. Please charge us for a replacement plant and pot. I also approve the addition of three plants to the conference suite, starting next Monday. Please use the west lift while the main one is out of service.
WORK LOG • Monday, 12 August • Technician: J. Bell
Watered 24 existing plants and delivered three new ones to the conference suite. The replacement pot was too tall for the shelf at reception, so I took it back to the nursery. The plant itself is in a temporary container. I will bring a shorter pot on my next visit.
?Which service occurs less frequently than watering?|Inspecting for pests/Cleaning the west lift/Reviewing security footage/Delivering office supplies|2|Tưới cây vào mỗi thứ Hai, kiểm tra sâu bệnh chỉ vào thứ Hai đầu tháng. Ba việc kia không được liệt kê trong hợp đồng.
?Why does Noor agree to pay for the replacement?|The damage was caused by a courier/The contract has expired/The technician requested a bonus/The plants were never watered|4|Camera ghi lại người giao hàng làm đổ chậu. Hợp đồng chỉ miễn phí thay cây khi nhân viên Fern Care gây thiệt hại.
?What authority does Noor exercise in the email?|Approving an increase in the plant count/Changing the length of the contract/Hiring a security guard/Selecting a new maintenance company|4|Noor phê duyệt thêm ba cây với tư cách người quản lý cơ sở. Đây là quyền nêu ở dòng cuối của hợp đồng.
?What is implied about the lift normally used by Fern Care?|It was unavailable on August 8/It was too small for the pot/It was reserved for couriers/It had been removed permanently|4|Out of service cho biết thang chính tạm ngừng hoạt động vào ngày gửi thư. Lý do chậu bị trả lại là chiều cao so với kệ.
?What did Bell take back to the nursery?|A pot/A security camera/A plant from the conference suite/A damaged shelf|6|It trong took it back chỉ replacement pot. Cây vẫn ở quầy lễ tân trong chậu tạm.
?Which request had been completed by August 12?|Adding plants to the conference suite/Fitting a shorter pot at reception/Repairing the main lift/Replacing the reception shelf|6|Nhật ký xác nhận đã giao ba cây mới. Chậu thấp hơn phải chờ chuyến sau. Không có yêu cầu sửa thang hay thay kệ.`,words:`loading bay|khu bốc dỡ hàng
attendant|nhân viên trực
printed receipt|biên lai giấy
weekday hours|giờ làm việc ngày thường
floor plans|sơ đồ mặt bằng
roof terrace|sân thượng
railing|lan can
refreshments|đồ ăn nhẹ và thức uống
late arrivals|những người đến muộn
caterer|đơn vị cung cấp suất ăn
evening shift|ca tối
every other Thursday|hai tuần một lần vào thứ Năm
clocking in|chấm công vào ca
fixed fee|phí cố định
replacement parts|phụ tùng thay thế
blackout blinds|rèm cản sáng
dressing room|phòng thay đồ
room rate|giá thuê phòng
registered charity|tổ chức từ thiện đã đăng ký
sound technician|kỹ thuật viên âm thanh
service agreement|hợp đồng dịch vụ
inspect them for pests|kiểm tra xem chúng có sâu bệnh không
billed separately|tính phí riêng
written approval|văn bản chấp thuận
facilities manager|quản lý cơ sở vật chất
out of service|tạm ngừng hoạt động
work log|nhật ký công việc
temporary container|vật chứa tạm thời`},
 {name:'IELTS Academic · Reading',minutes:20,course:2,text:`@The maps that forgot the night
A. When the planning team in the fictional city of Linton drew up its first map of pedestrian access, almost every street in the centre appeared within a ten-minute walk of a public transport stop. The map was based on a network of publicly accessible routes rather than straight-line distances. It even allowed extra time for crossing major roads. Yet the result seemed oddly generous to hospital staff who regularly finished work after midnight. Several reported walking nearly half an hour to catch a bus whose stop, according to the map, was just eight minutes away.
B. The explanation lay in a property of the network that had never been recorded. A pedestrian arcade connected two parallel streets, but its gates were locked when the shops closed. The same was true of a passage through a university courtyard. Both routes were perfectly real, and both were available to the general public for much of the day. Treating them as permanently open was nevertheless enough to distort the picture of access across an entire district.
C. Researchers recruited volunteers to walk a sample of routes in pairs. One person followed the original map while the other noted barriers, the time of arrival and the length of any diversion. The pairs repeated their walks at midday and shortly after midnight, always on a weekday. They were asked to leave their phones in their pockets except to record times. A navigation application might otherwise have quietly redirected them, concealing the very discrepancy the researchers were trying to measure.
D. The revised map represented each link as a line with an attached timetable. When a user selected a departure time, the software calculated when the walker would actually reach each gate. This distinction mattered. A route beginning at 9.55 pm could still be impractical if a gate ten minutes away closed at ten. Where a closing time was uncertain, the map displayed two estimates rather than assuming the more convenient one was correct.
E. One result surprised the transport authority. Moving a bus stop just forty metres, from one side of a junction to the other, would put it on the accessible side of a locked gate. For residents of two streets this would cut the night walk by eleven minutes, even though the distance to the stop measured in a straight line would increase. No additional buses would be needed. The authority agreed to a temporary relocation, subject to a review of road safety.
F. The researchers were careful about the limits of their findings. A physically open path may remain practically unusable for someone who cannot manage steps, and a poorly lit alley may be avoided even when it offers the shortest journey. Volunteers had also walked in pairs, a condition that might affect their willingness to take particular routes. The next survey will invite individual walkers to explain their decisions, rather than treating every departure from the recommended path as a mistake.
G. For the team, the chief lesson was that a map is also a claim about when its information holds. A single diagram can be accurate at noon and misleading twelve hours later. Publishing opening times alongside a route is a modest change, but it makes an assumption visible and allows the people most affected by it to point out errors.
?The original map took account of time spent crossing major roads.|True/False/Not Given|1|Đoạn A câu 3 nói rõ đã cộng thời gian qua đường lớn. Đây là thông tin được xác nhận.
?Members of the public were prohibited from using the university courtyard at all times.|False/True/Not Given|2|Đoạn B nói cả hai lối đều mở cho công chúng trong phần lớn thời gian ban ngày. At all times khiến nhận định trái bài.
?The volunteers were paid for their night walks.|Not Given/True/False|3|Đoạn C nêu cách tuyển và nhiệm vụ. Không có thông tin về thù lao. Từ volunteers không đủ để kết luận về khoản hỗ trợ.
?The researchers included weekend walks in their initial sample.|False/True/Not Given|3|Always on a weekday loại trừ cuối tuần. Bài nêu trực tiếp điều ngược lại.
?The road safety review will be carried out by an independent company.|Not Given/True/False|5|Đoạn E nêu điều kiện xem xét an toàn cho phương án di dời. Bài không nói ai sẽ tiến hành đánh giá.
?Which paragraph explains how digital assistance could hide a problem?|C/A/B/D/E/F/G|3|Cuối đoạn C giải thích ứng dụng có thể âm thầm chuyển hướng nên người đi không gặp chướng ngại cần khảo sát.
?Which paragraph gives an example of a longer direct distance producing a shorter journey?|E/A/B/C/D/F/G|5|Đoạn E nêu khoảng cách đường thẳng tăng nhưng thời gian đi bộ ban đêm lại giảm 11 phút.
?Which paragraph discusses how the presence of another walker might affect behaviour?|F/A/B/C/D/E/G|6|Đoạn C mô tả đi theo cặp, còn đoạn F mới nêu khả năng bạn đồng hành làm thay đổi lựa chọn lộ trình.
?Which paragraph describes a way of communicating uncertainty to users?|D/A/B/C/E/F/G|4|Cuối đoạn D cho hai ước tính nếu giờ đóng cổng chưa rõ. Đây là cách thể hiện sự bất định.
?ONE WORD ONLY · The shopping arcade was closed at night by locking its ______.|gates|2|Đoạn B nói rõ cổng của khu mua sắm bị khóa khi các cửa hàng đóng cửa. Cần danh từ số nhiều.
?ONE WORD ONLY · Each link on the revised map was given a ______.|timetable|4|Câu đầu đoạn D có an attached timetable. Điền một danh từ sau a.
?ONE WORD ONLY · The proposed move would place the stop on the opposite side of a ______.|junction|5|Đoạn E mô tả di chuyển từ phía này sang phía kia của nút giao. Junction là từ trong bài.
?ONE WORD ONLY · An open path can still exclude people unable to manage ______.|steps|6|Đoạn F nêu người không đi được bậc thang có thể không dùng được lối mở. Dùng nguyên từ steps.`,words:`pedestrian access|khả năng tiếp cận bằng đường đi bộ
publicly accessible routes|lối đi mở cho công chúng
straight-line distances|khoảng cách đường thẳng
after midnight|sau nửa đêm
parallel streets|các phố song song
courtyard|sân trong
distort the picture|làm sai lệch cách nhìn
a sample of routes|một số tuyến đường được chọn để khảo sát
in pairs|theo cặp
barriers|các chướng ngại vật
diversion|đường vòng
on a weekday|vào ngày trong tuần từ thứ Hai đến thứ Sáu
navigation application|ứng dụng chỉ đường
discrepancy|sự chênh lệch
revised map|bản đồ đã chỉnh sửa
departure time|giờ khởi hành
impractical|không khả thi
estimates|các giá trị ước tính
transport authority|cơ quan quản lý giao thông
junction|nút giao
temporary relocation|việc di dời tạm thời
subject to|với điều kiện phải qua
road safety|an toàn giao thông đường bộ
poorly lit alley|ngõ thiếu ánh sáng
willingness|sự sẵn lòng
recommended path|lối đi được đề xuất
misleading|gây hiểu lầm
point out errors|chỉ ra lỗi`}
,{"name":"TOEIC · Part 7","minutes":22,"course":1,"text":"@Depot notice · Monday, 8 June\nThe south gate will close for resurfacing from Wednesday through Friday. Vans must enter via Mill Road. Drivers of vehicles taller than 3 metres should call dispatch before leaving the warehouse because of the low bridge there.\nThe pedestrian entrance beside the bakery will remain open. Saturday deliveries will follow the usual route.\n?Why is access changing?|The road surface needs work/A new warehouse is opening/The bakery is moving/A bridge has collapsed|1|Resurfacing là làm lại mặt đường. Cầu thấp chỉ là trở ngại trên đường vòng.\n?Who must phone ahead?|Drivers of unusually tall vehicles/All Saturday drivers/Pedestrians/Bakery staff|1|Điều kiện taller than 3 metres áp dụng cho chiều cao xe, không phải mọi tài xế.\n?When can vans use the south gate again?|Saturday/Wednesday/Thursday/Friday|2|Through Friday bao gồm cả thứ Sáu. Thứ Bảy xe quay lại lộ trình thường lệ.\n@Chat · Studio\nLuca 9:08 — The client likes the cover but says the price on page six is out of date.\nFern 9:11 — I've corrected it in the shared file. Can you hold off on printing until I check the index?\nLuca 9:13 — We're cutting it close. The courier leaves at eleven.\nFern 9:17 — I'll be done by ten. That gives you twice the thirty minutes you said you needed.\n?What has Fern already changed?|A price/A cover image/A delivery address/An index entry|2|It thay cho giá cũ ở trang sáu. Mục lục tra cứu vẫn chờ kiểm tra.\n?What does Luca imply at 9:13?|There is little time to spare./The paper is too wide./The order is cancelled./The office is closing.|3|Cutting it close nói về thời gian sát hạn. Mốc xe rời đi lúc 11 giờ xác nhận cách hiểu này.\n?How long does Luca expect printing to take?|Half an hour/An hour/Two hours/Ten minutes|4|Thirty minutes là thời gian in cần thiết. Một giờ là khoảng còn lại từ 10 đến 11 giờ.\n@Membership terms and email\nTool Bench members may borrow two tools at a time for four days. A renewal is possible only if no other member has reserved the item. Safety glasses are included with power tools.\nFrom Rosa — I picked up a drill and a ladder on Monday. Both are due Friday. May I keep them until Sunday? My glasses have a cracked lens.\nReply — We have a booking for the drill on Saturday. I've extended the other loan as requested. Please bring the damaged glasses back with the drill for a free replacement.\n?What does Tool Bench offer?|Equipment loans/Building inspections/Optical tests/Furniture assembly|1|Borrow và renewal cho biết đây là dịch vụ cho mượn dụng cụ.\n?Why must one item be returned on Friday?|It is reserved by another member./It has a broken lens./Its battery is flat./Rosa has cancelled her membership.|3|Máy khoan đã có người đặt thứ Bảy nên theo điều kiện ở đầu bài không được gia hạn.\n?Which item can Rosa keep until Sunday?|The ladder/The drill/The damaged glasses/A saw|3|Rosa mượn hai món. Drill không được gia hạn nên the other loan là thang.\n?What will Rosa receive at no charge?|New safety glasses/A second drill/Another membership/A delivery service|3|Free replacement chỉ việc đổi kính hỏng. Không có hỗ trợ giao hàng.\n@Workshop listing and booking confirmation\nClay House · Friday: wheel throwing, $48. Sunday: tile painting, $32. Both fees include materials. Fired pieces can be collected two weeks later or mailed for $9 per order.\nConfirmation for Lee: two places in tile painting. Collection selected. Total paid: $64.\nLee to reception: My colleague and I will be overseas by then. Could you send both pieces to my office in one package instead?\nReception: Certainly. I'll send a payment link today. We ship on Mondays only.\n?When will Lee attend?|Sunday/Friday/Monday/Wednesday|2|Xác nhận ghi tile painting, đối chiếu lịch thấy lớp này diễn ra Chủ nhật.\n?What does the $64 cover?|Two places and supplies/One place and postage/Two different classes/Shipping and insurance|1|Hai suất vẽ gạch giá 32 đô mỗi suất đã gồm vật liệu. Ban đầu Lee chọn tự đến nhận.\n?Why does Lee contact reception?|To change the delivery method/To arrange a refund/To book another class/To report damage|3|Vì cả hai sẽ ở nước ngoài nên Lee xin chuyển từ đến lấy sang gửi tới văn phòng.\n?How much more must Lee pay?|$9/$18/$32/$48|1|Phí 9 đô tính theo đơn. Cả hai sản phẩm gửi chung một kiện nên không nhân đôi.\n?On what day are packages dispatched?|Monday/Friday/Saturday/Sunday|4|Ship on Mondays only là gửi hàng vào thứ Hai, không phải ngày học hoặc ngày hàng chắc chắn tới.\n@Fleet bulletin, trip log and message\nElectric pool cars must be returned with at least 30 percent charge. If a station fails, photograph its display and email fleet support before returning the keys. Reimbursement for public charging requires an itemised receipt.\nTrip log — Car 12, Tuesday. Out 08:40, charge 95 percent. In 15:20, charge 42 percent. Driver: J. Moss.\nMoss to support, 15:05 — The station at our branch showed an error. See attached photo. I used the public charger across the street. The machine printed only a card slip.\nSupport, 15:12 — Thanks for reporting this. The operator can email a detailed invoice if you quote the transaction number. Forward that to us so we can process your claim.\n?What is the minimum charge required on return?|30 percent/42 percent/95 percent/12 percent|1|At least chỉ mức tối thiểu theo quy định. 42 là số thực tế lúc trả xe.\n?What happened at the branch?|A charging station malfunctioned./A key went missing./A receipt was lost./A car was reassigned.|3|Màn hình báo lỗi khiến Moss phải dùng trạm bên kia đường.\n?What had Moss supplied by 15:05?|An image of the error/A detailed invoice/A new key/A repair estimate|3|See attached photo xác nhận ảnh đã gửi. Hóa đơn chi tiết vẫn còn thiếu.\n?What does the log indicate about Car 12?|It met the return charge requirement./It was out overnight./It was returned fully charged./It left with less than half a charge.|2|Lúc trả xe còn 42 phần trăm, cao hơn mức 30 yêu cầu và thấp hơn mức đầy pin.\n?What should Moss do next to obtain reimbursement?|Request an invoice from the operator/Photograph the car again/Pay the branch manager/Return the vehicle a second time|4|Biên lai thẻ chưa đủ. Moss cần dùng mã giao dịch xin hóa đơn chi tiết rồi chuyển cho bộ phận quản lý xe.","words":"resurfacing|làm lại mặt đường\ndispatch|bộ phận điều phối\npedestrian entrance|lối vào dành cho người đi bộ\nout of date|lỗi thời\nhold off on|tạm hoãn\ncutting it close|sát hạn\nrenewal|việc gia hạn\ncracked lens|tròng kính bị nứt\nfree replacement|đổi mới miễn phí\nwheel throwing|tạo hình gốm trên bàn xoay\nfired pieces|sản phẩm đã nung\nper order|mỗi đơn hàng\noverseas|ở nước ngoài\npayment link|liên kết thanh toán\npool cars|xe dùng chung\nreimbursement|hoàn trả chi phí\nitemised receipt|biên lai liệt kê từng khoản\nbranch|chi nhánh\ncard slip|biên lai thanh toán thẻ\ntransaction number|mã giao dịch","number":"02"},
{"name":"IELTS Academic · Reading","minutes":20,"course":2,"text":"@What an old newspaper can tell us about flowering\nA. In the spring of 1911 a reporter in the coastal town of Belwick remarked that the pear trees behind the courthouse were already white. His concern was the poor view of a visiting dignitary from an upstairs window. More than a century later the visitor's identity is of little interest to a group of researchers reading the report. What matters is that a particular tree was in flower, in a known place, before a particular day. For a period in which botanical records are scarce, an apparently trivial complaint is a useful piece of evidence.\nB. The team initially searched digitised papers for the word “blossom”. This brought up a surprising number of racehorses and a brand of soap. More seriously, the search missed references in which a journalist described the colour of a hillside without naming the process responsible. The researchers therefore spent several weeks reading complete issues from six selected years. Expressions found during this exercise were added to their search list. A human reader still had to decide whether each result referred to a living plant.\nC. A date printed at the top of a page might seem the most dependable part of a newspaper record. Yet the society column of one weekly paper sometimes described garden parties held a fortnight earlier. A tree mentioned in such a report could have lost its flowers by the time the paper reached its readers. Rather than assign a single day to every observation, the group recorded the earliest and latest plausible dates. Entries for which the gap exceeded three weeks were put aside.\nD. There was another difficulty. An editor might consider a pear tree worth a paragraph in February but hardly worth a line in April. A collection of newspaper cuttings could therefore create the impression that unusually early flowering was common. To investigate this possibility the team turned to the notebooks of a school gardener. For twenty years she had recorded the state of the same trees every Friday, regardless of whether anything remarkable had happened. The comparison showed that the paper reported early seasons far more consistently than ordinary ones.\nE. The researchers wanted to know whether this preference changed over time. A striking break appeared in 1936, when references to perfectly ordinary spring events suddenly multiplied. There was no corresponding change in the gardener's notes. A look at the newspaper itself offered an explanation. A new editor had introduced a regular column inviting children to send in observations from their walk to school. For the next decade the column occupied the same small corner of the Saturday edition.\nF. To test how well their revised method worked, the researchers withheld a set of dated photographs from the people analysing the papers. The photographs showed the courthouse garden in twelve separate years. In nine of those years the flowering period estimated from the papers included the date on which an image showed open flowers. The remaining pictures were not discarded. Two prompted a closer examination of the captions, while the third exposed a mistake in the team's transcription of a month.\nG. The group has since published a catalogue in which readers can move from an estimated date to a scan of the original page. It deliberately leaves empty years visible. A blank may mean that no paper has survived, that no reporter noticed the event or simply that the search terms failed. The team hopes that residents with family diaries will help narrow some of these gaps. It has resisted a suggestion to fill them automatically with values from the nearest town, where sheltered gardens may follow a quite different timetable.\n?Which paragraph describes a change in editorial policy that affected the data?|E/A/B/C/D/F/G|5|Đoạn E giải thích bước ngoặt năm 1936 bằng chuyên mục mới do biên tập viên khởi xướng. Ghi chép của người làm vườn không có bước ngoặt tương ứng.\n?Which paragraph gives examples of irrelevant results produced by a search?|B/A/C/D/E/F/G|2|Đoạn B nhắc tên ngựa đua và nhãn hiệu xà phòng. Chúng khớp từ khóa blossom nhưng không nói về cây nở hoa.\n?Which paragraph explains why evidence from a nearby location was rejected?|G/A/B/C/D/E/F|7|Đoạn G nêu các khu vườn kín gió ở thị trấn bên cạnh có thể nở hoa theo lịch khác, nên không dùng để tự động lấp chỗ trống.\n?Which paragraph identifies a bias towards exceptional events?|D/A/B/C/E/F/G|4|Đoạn D đối chiếu tin về tháng Hai với tháng Tư. Báo thiên về mùa hoa sớm bất thường, khiến người đọc dễ đánh giá quá cao tần suất.\n?True, False or Not Given? The reporter in 1911 was primarily interested in documenting flowering times.|False/True/Not Given|1|Đoạn A nói điều phóng viên quan tâm là tầm nhìn bị che khi có khách tới. Mục tiêu nghiên cứu mùa hoa thuộc về nhóm sau này.\n?True, False or Not Given? The team read entire issues from six years to improve its searches.|True/False/Not Given|2|Đoạn B ghi rõ complete issues from six selected years. Nhóm dùng những cách diễn đạt tìm được để mở rộng danh sách tìm kiếm.\n?True, False or Not Given? The school gardener received payment from the newspaper.|Not Given/True/False|4|Đoạn D nêu tần suất ghi chép của người làm vườn. Không có thông tin về hợp đồng hay tiền công nên không thể kết luận có hoặc không.\n?True, False or Not Given? All twelve photographs supported the estimated flowering periods.|False/True/Not Given|6|Chỉ chín trong mười hai năm có ảnh khớp khoảng ước tính. Từ all khiến nhận định sai.\n?True, False or Not Given? Most residents have already submitted family diaries.|Not Given/True/False|7|Đoạn G chỉ nói nhóm hy vọng cư dân sẽ hỗ trợ. Không có số liệu về người đã nộp nhật ký.\n?Complete with ONE WORD. Observations were set aside if the date range was longer than three ______.|weeks|3|Đoạn C dùng exceeded three weeks. Sau three cần danh từ số nhiều chỉ đơn vị thời gian.\n?Complete with ONE WORD. The gardener inspected the trees every ______.|Friday|4|Đoạn D ghi every Friday. Saturday ở đoạn E là ngày phát hành chuyên mục.\n?Complete with ONE WORD. Two photographs led to a review of their ______.|captions|6|Đoạn F dùng a closer examination of the captions. Lỗi tên tháng liên quan tấm thứ ba.\n?Complete with ONE WORD. Each estimate in the catalogue links to a ______ of the source page.|scan|7|Đoạn G nối estimated date với a scan of the original page. Sau a cần danh từ số ít.","words":"in flower|đang nở hoa\nscarce|khan hiếm\ntrivial|nhỏ nhặt\ndigitised|đã được số hóa\nracehorses|ngựa đua\ncomplete issues|các số báo trọn vẹn\ndependable|đáng tin cậy\nfortnight|hai tuần\nplausible dates|những ngày có thể xảy ra\nput aside|để riêng\nnewspaper cuttings|các mẩu báo cắt ra\nregardless of|bất kể\ncorresponding change|thay đổi tương ứng\nwithheld|giữ lại chưa cung cấp\ndiscarded|bị loại bỏ\ncaptions|chú thích ảnh\ntranscription|việc chép lại\ncatalogue|danh mục\nsheltered gardens|những khu vườn kín gió\nnarrow|thu hẹp","number":"02"}
,{"name":"TOEIC · Part 7","minutes":11,"course":1,"text":"@Staff memo · Archive move\nOn 14 May, the records room will move from Level 2 to the basement. Boxes bearing orange stickers go directly to secure storage. For files needed during the move, use the yellow carts outside the lift.\nRequests submitted after noon on 13 May will be handled on 16 May. Scanned contracts remain accessible throughout.\n?What is being relocated?|A records room/A sales office/A lift/A reception desk|1|The records room là phòng lưu hồ sơ, chuyển từ tầng hai xuống tầng hầm.\n?Where should frequently consulted files be placed during the move?|On yellow carts/In the basement safe/In orange boxes/Inside the lift|1|Files needed during the move là tài liệu cần dùng trong lúc chuyển. Xe đẩy vàng giúp giữ chúng trong tầm tay.\n?What can employees still access on 14 May?|Digital copies of agreements/All paper records/The secure storage keys/A new request system|2|Scanned contracts tương ứng với bản điện tử của hợp đồng. Throughout nghĩa là suốt quá trình.\n@Bakery wholesale list and email\nMinimum order: 24 rolls. Plain rolls cost $1 each. Seeded rolls cost $1.50 each. Delivery is free on orders of $40 or more. Otherwise add $5.\nTo Green Basket — Please send 24 seeded rolls and 12 plain rolls to our stall by seven on Thursday. Our usual supplier is having its ovens serviced.\nReply — We can fill the order, but our first van arrives at eight. Collection from our kitchen is available from six.\n?Why has the customer approached Green Basket?|Its regular supplier is maintaining equipment./Its own stall has closed./Its previous order was incorrect./A price increase was announced.|2|Having its ovens serviced nghĩa là nhà cung cấp thường dùng đang bảo dưỡng lò.\n?How much would the order cost with delivery?|$48/$53/$36/$42|1|24 bánh hạt nhân 1,50 đô cộng 12 bánh thường nhân 1 đô bằng 48 đô. Vượt ngưỡng 40 nên miễn phí giao.\n?What is the earliest way to obtain the order?|Pick it up at six/Wait for a van at seven/Go to the stall at five/Request delivery at midnight|3|Khách có thể tự nhận từ 6 giờ. Xe giao sớm nhất đến lúc 8 giờ, muộn hơn yêu cầu.\n@Conference guide and messages\nRoom Pine seats 18 and has a screen. Room Ash seats 30 and has no screen. Portable projectors must be booked by the previous afternoon.\nMika, 10:00 — Another eight delegates have joined our group of fifteen for today's workshop. Can we move out of Pine?\nDean, 10:04 — Ash is free. It's too late to request projection equipment. Could you circulate your slides beforehand?\nMika, 10:07 — Done. I've also told everyone to bring a charged laptop.\n?How many delegates are now expected?|23/15/18/30|2|Ban đầu 15 người, thêm 8 thành 23. Hai số 18 và 30 là sức chứa phòng.\n?Why is Pine no longer suitable?|It is too small./Its screen is broken./It lacks internet access./It is being renovated.|1|Pine chỉ có 18 chỗ so với 23 đại biểu. Ash đủ 30 chỗ.\n?What prevented Dean from obtaining a projector?|A booking deadline had passed./The room was locked./The fee was too high./The equipment had been sold.|1|Máy chiếu cần đặt từ chiều hôm trước. Hội thảo diễn ra ngay hôm nay nên đã quá hạn.\n?What does Mika mean by “Done”?|The slides have been shared./The meeting has ended./A projector has arrived./The batteries have been replaced.|4|Done đáp lại đề nghị circulate your slides của Dean. Việc nhắc mang laptop là hành động bổ sung sau also.","words":"records room|phòng lưu hồ sơ\nsecure storage|kho bảo mật\ncarts|xe đẩy\nscanned contracts|hợp đồng đã quét\nseeded rolls|bánh mì nhỏ phủ hạt\nsupplier|nhà cung cấp\nfill the order|đáp ứng đơn hàng\ndelegates|đại biểu\nbeforehand|trước đó\ncharged laptop|máy tính xách tay đã sạc pin","number":"03","guide":"Đọc 3 nhóm tài liệu. Đối chiếu các tin nhắn với bảng thông tin trước khi chọn."},
{"name":"IELTS Academic · Reading","minutes":15,"course":2,"text":"@The sound of a recovering pond\nA. A pond can look reassuringly green within weeks of being restored. For ecologists, however, the return of plants is only part of the story. A dense fringe of reeds may hide water that supports very few animals. At Harlow Farm, researchers decided to listen beneath the surface as well as inspect it. They wanted to know whether a short recording could help them decide which ponds deserved a more detailed visit.\nB. The team selected sixteen ponds, half of which had recently been cleared of accumulated mud. They placed an underwater microphone at the same depth in each pond and recorded for ten minutes at dawn. An early attempt to compare recordings made at different times had proved misleading. Water beetles that were noisy in the morning often fell silent by midday, even though nets showed that they were still present.\nC. Simply counting sounds was no solution. One particularly active beetle could produce hundreds of clicks, while several species produced none that the equipment could detect. Instead, the team sorted sounds into broad categories, including clicks, whistles and low vibrations. They compared the number of categories in each recording with the variety of animals found in net samples from the same pond.\nD. In sheltered ponds the two measures generally rose together. Beside the main road, by contrast, recordings contained a persistent rumble. Passing lorries produced vibrations that travelled through the soil into the water. When the team removed the affected frequencies, it also lost some of the quieter animal signals. A low score near the road was therefore difficult to interpret.\nE. Farm staff now use the recordings to identify sudden changes rather than to produce a league table of ponds. When a normally varied recording contains just one kind of sound, staff first check the microphone. If it is working, they take a net sample. Listening has thus changed where the team spends its time without eliminating the need to get wet.\n?Which paragraph describes a check for equipment failure?|E/A/B/C/D|5|Đoạn E nêu bước kiểm tra micro trước khi lấy mẫu bằng lưới. Đây là cách loại trừ lỗi thiết bị.\n?Which paragraph gives a reason for standardising the recording time?|B/A/C/D/E|2|Đoạn B nói bọ nước có thể im lặng vào trưa dù vẫn hiện diện. So sánh khác giờ dễ dẫn đến kết luận sai.\n?Which paragraph explains how removing noise also removed useful information?|D/A/B/C/E|4|Đoạn D nêu việc lọc tần số bị nhiễu vô tình làm mất âm thanh yếu của động vật.\n?True, False or Not Given? All sixteen ponds had recently been cleared of mud.|False/True/Not Given|2|Half of which chỉ tám trong mười sáu ao. All khẳng định toàn bộ nên sai.\n?True, False or Not Given? The researchers purchased the microphones from a local supplier.|Not Given/True/False|2|Đoạn B cho biết cách đặt micro nhưng không đề cập nơi mua hay người bán.\n?True, False or Not Given? A single beetle could be responsible for hundreds of sounds.|True/False/Not Given|3|One particularly active beetle có thể tạo hundreds of clicks. Vì vậy số tiếng không phản ánh trực tiếp số cá thể.\n?True, False or Not Given? Staff now rank the ponds according to their recordings.|False/True/Not Given|5|Rather than to produce a league table phủ định việc xếp hạng. Mục tiêu hiện tại là phát hiện thay đổi đột ngột.\n?ONE WORD. The standard recordings began at ______.|dawn|2|At dawn là lúc bình minh. Midday là lúc nhiều con bọ im lặng.\n?ONE WORD. Vibrations from vehicles reached the ponds through the ______.|soil|4|Through the soil into the water nêu đường truyền từ xe tải qua đất tới nước.\n?ONE WORD. If the microphone works, staff collect a sample using a ______.|net|5|Take a net sample là dùng lưới lấy mẫu sau khi đã kiểm tra micro.","words":"reeds|cây sậy\nbeneath the surface|bên dưới mặt nước\naccumulated mud|bùn tích tụ\ndepth|độ sâu\nat dawn|lúc bình minh\nwater beetles|bọ cánh cứng sống dưới nước\nvibrations|rung động\npersistent rumble|tiếng ù trầm kéo dài\nfrequencies|các tần số\nleague table|bảng xếp hạng","number":"03","guide":"Đọc các đoạn A–E. Chọn đoạn, đánh giá nhận định rồi điền một từ lấy từ bài đọc."}
].map(parseIndependentReading)
function parseIndependentReading(sheet,id){
 const questions=[]
 let lines,title
 for(const line of sheet.text.split('\n')){
  if(line.startsWith('@')){title=line.slice(1);lines=[]}
  else if(line.startsWith('?')){
   const [p,opts,n,e]=line.slice(1).split('|'),o=opts.split('/')
   const a=o[0]
   if(o.includes('Not Given'))o.splice(0,o.length,'True','False','Not Given')
   else if(o.length>=5)o.sort()
   else if(sheet.number&&o.length===4)o.splice((questions.length*3+id+Math.floor(questions.length/4))%4,0,o.shift())
   else if(o.length>1)o.unshift(...o.splice(-(questions.length*7+Math.floor(questions.length/3))%4))
   questions.push({p,o:o.length===1?[]:o,a,e,lines,title,n:+n-1})
  }else lines.push(line)
 }
 return {...sheet,id,questions,terms:sheet.words.split('\n').map(x=>x.split('|'))}
}
function extraPaper(id){
 const sheet=lingoIndependentReading[id],qs=sheet.questions
 const runs=desk.data.readingRuns??={}
 const state=runs[id]
 clearInterval(desk.timer)
 const title=sheet.name+' · Đề độc lập '+(sheet.number||'01')
 const back=()=>{desk.dialog.close();examHome()}
 const intro=()=>{
  desk.modal(title,'<p>'+qs.length+' câu · '+sheet.minutes+' phút. Đồng hồ vẫn chạy khi rời bài. Bạn có thể đổi đáp án trước khi nộp.</p><p>'+(sheet.guide||(sheet.course===2?'Đọc các đoạn A–G. Với Not Given, chọn khi bài thiếu thông tin để kết luận. Các câu điền chỉ dùng một từ trong bài.':'Đọc 5 nhóm tài liệu. Một số câu cần kết hợp thông tin từ nhiều tài liệu.'))+'</p><button id="extraStart">Bắt đầu làm bài</button>')
  el('extraStart').onclick=()=>{runs[id]={index:0,end:Date.now()+sheet.minutes*60000,answers:{}};desk.save();extraPaper(id)}
 }
 if(!state)return intro()
 const ans=state.answers
 const ok=i=>norm(ans[i]||'')===norm(qs[i].a)
 const finish=()=>{
  if(state.done)return
  state.done=true
  const score=qs.filter((q,i)=>ok(i)).length
  learning.history=[dayKey()+' · '+title+' · '+score+'/'+qs.length,...(learning.history||[])].slice(0,50)
  qs.forEach((q,i)=>{
   const item={p:q.p,a:q.a,o:q.o,e:q.e,body:sheet.grammar?'':q.lines.join('\n'),course:sheet.course,skill:sheet.grammar?'Ngữ pháp':'Đọc hiểu',originQuiz:title}
   const key=upgrade.identity(item,title),errors=desk.data.quickErrors??={}
   studyHub.record(item,title,ok(i))
   if(ok(i))delete errors[key]
   else errors[key]={item,count:(errors[key]?.count||0)+1}
  })
  saveLearning(true)
  extraPaper(id)
 }
 if(!state.done&&Date.now()>=state.end)return finish()
 const i=state.index,q=qs[i]
 const count=()=>Object.values(ans).filter(v=>v.trim()).length
 const score=qs.filter((x,j)=>ok(j)).length
 const controls='<div class="filters"><button id="extraPrev" '+(!i?'disabled':'')+'>← Trước</button><button id="extraNext" '+(i===qs.length-1?'disabled':'')+'>Tiếp →</button>'+(state.done?'<button id="extraReset">Làm lại</button>':'<button id="extraSubmit">Nộp bài</button>')+'</div>'
 const vocabulary='<details><summary>Từ và cụm từ trong bài</summary><button id="extraTerms">Luyện '+sheet.terms.length+' mục</button>'+sheet.terms.map(([en,vi],j)=>'<p><button class="link" onclick="speak(lingoIndependentReading['+id+'].terms['+j+'][0])">'+safe(en)+'</button> · '+safe(vi)+' <button data-save-term="'+j+'">Lưu</button></p>').join('')+'</details>'
 const same=state.done&&q.a!=='Not Given'
 desk.modal(title,'<div class="filters" style="position:sticky;top:0;background:var(--paper);z-index:2"><button id="extraMap">Câu '+(i+1)+' / '+qs.length+' ▾</button><b id="extraTime">'+(state.done?'Đúng '+score+'/'+qs.length:'')+'</b><button id="extraJump">Đến câu hỏi</button></div>'+
 '<div hidden id="extraNumbers"><div class="filters">'+qs.map((x,j)=>'<button data-go="'+j+'" aria-current="'+(j===i)+'">'+(j+1)+(state.done?(ok(j)?' ✓':' ✗'):ans[j]?.trim()?' •':'')+'</button>').join('')+'</div></div>'+
 (sheet.grammar&&!state.done?'':'<article lang="en"><b>'+safe(q.title)+'</b>'+q.lines.map((line,k)=>'<p id="extraLine'+k+'">'+(same&&k===q.n?'<mark>'+safe(line)+'</mark>':safe(line))+'</p>').join('')+'</article>')+
 '<section id="extraPrompt" style="scroll-margin-top:110px"><b>'+safe(q.p)+'</b>'+
 (q.o.length?q.o.map((v,j)=>'<label class="item" style="display:block;padding:12px"><input type="radio" name="extraOption" value="'+j+'" '+(ans[i]===v?'checked':'')+' '+(state.done?'disabled':'')+'> '+safe(v)+'</label>').join(''):'<input id="extraInput" aria-label="Một từ" autocomplete="off" spellcheck="false" '+(state.done?'readonly':'')+'>')+
 (state.done?'<p><b class="'+(ok(i)?'answerRight':'answerWrong')+'">'+(ok(i)?'✓ Đúng':'✗ '+safe(ans[i]||'Bỏ trống'))+' · '+safe(q.a)+'</b></p><p>'+safe(q.e)+'</p><button id="extraProof">'+(sheet.grammar?'Nghe câu hoàn chỉnh':same?'Xem dẫn chứng':'Đọc lại ngữ cảnh')+'</button>':'')+controls+'</section>'+
 (state.done?(score<qs.length?'<button id="retryReading">Ôn câu sai và bỏ trống</button>':'')+(sheet.grammar?grammarReport(sheet,ok):'')+vocabulary:'')+'<button class="link" id="extraBack">Phòng thi</button>')
 const jump=()=>el('extraPrompt').scrollIntoView({block:'start'})
 const go=j=>{if(!qs[j])return;state.index=j;desk.save();extraPaper(id);if(qs[j].lines===q.lines&&j!==i)jump()}
 el('extraBack').onclick=back
 el('extraJump').onclick=jump
 el('extraJump').hidden=sheet.grammar
 if(sheet.grammar&&state.done)el('extraPrompt').querySelector('b').textContent=q.topic
 el('extraMap').onclick=()=>el('extraNumbers').hidden=!el('extraNumbers').hidden
 el('extraNumbers').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.go))
 el('extraPrev').onclick=()=>go(i-1)
 el('extraNext').onclick=()=>go(i+1)
 if(el('extraInput'))el('extraInput').value=ans[i]||''
 if(state.done){
  const menu='<button onclick="extraPaper('+id+')">Về kết quả</button>'
  if(el('retryReading'))el('retryReading').onclick=()=>{
   const missed=qs.filter((q,j)=>!ok(j)).map(q=>({p:q.p,a:q.a,o:q.o,e:q.e,body:sheet.grammar?'':q.lines.join('\n'),course:sheet.course,skill:sheet.grammar?'Ngữ pháp':'Đọc hiểu',originQuiz:title}))
   desk.quiz(missed,0,title,menu)
  }
  if(el('focusGrammar'))el('focusGrammar').onclick=()=>{
   const topic=el('focusGrammar').textContent.split(' · ')[1]
   const items=qs.filter(x=>x.topic===topic).map(x=>({p:x.p,o:desk.shuffle([...x.o]),a:x.a,e:x.lines[0]+' '+x.e,course:sheet.course,skill:'Ngữ pháp'}))
   desk.quiz(desk.shuffle(items),0,title+' · '+topic,menu)
  }
  el('extraTerms').onclick=()=>{
   const items=sheet.terms.map(([en,vi])=>{
    const sentence=qs.flatMap(x=>x.lines).find(x=>x.toLowerCase().includes(en.toLowerCase()))||''
    const others=desk.shuffle(sheet.terms.filter(x=>x[1]!==vi)).slice(0,3).map(x=>x[1])
    return {p:'Chọn nghĩa của “'+en+'” trong bài.',a:vi,o:desk.shuffle([vi,...others]),body:sentence,e:en+' — '+vi,course:sheet.course,skill:'Từ vựng'}
   })
   desk.quiz(desk.shuffle(items),0,title+' · Từ vựng',menu)
  }
  el('extraProof').onclick=()=>sheet.grammar?speak(q.lines[0]):el('extraLine'+q.n).scrollIntoView({block:'center'})
  el('extraReset').onclick=()=>{if(confirm('Xóa câu trả lời để thi lại?')){delete runs[id];desk.save();intro()}}
  desk.dialog.querySelectorAll('[data-save-term]').forEach(b=>b.onclick=()=>{
   const [en,vi]=sheet.terms[b.dataset.saveTerm],words=desk.data.words??={}
   words[en]??={en,vi,s:qs.flatMap(x=>x.lines).find(x=>x.toLowerCase().includes(en.toLowerCase()))||en,p:'___'}
   desk.save();b.textContent='Đã lưu'
  })
  return
 }
 const tick=()=>{if(!el('extraTime')||!desk.dialog.open)return clearInterval(desk.timer)
  const remaining=Math.ceil((state.end-Date.now())/1000)
  if(remaining<=0)return finish()
  el('extraTime').textContent=formatTime(remaining)
 }
 const save=v=>{
  if(Date.now()>=state.end)return finish()
  ans[i]=v;desk.save()
  el('extraNumbers').querySelector('[data-go="'+i+'"]').textContent=(i+1)+(v.trim()?' •':'')
 }
 if(q.o.length)desk.dialog.querySelectorAll('[name=extraOption]').forEach(node=>node.onchange=()=>save(q.o[+node.value]))
 else el('extraInput').oninput=e=>save(e.target.value)
 el('extraSubmit').onclick=()=>{if(confirm('Đã làm '+count()+'/'+qs.length+' câu. Nộp bài?'))finish()}
 desk.timer=setInterval(tick,500);tick()
}

const partFiveRows=`The maintenance team will inspect the lift ___ the store opens at nine.|before/during/within/despite|Liên từ|Đội bảo trì sẽ kiểm tra thang máy trước khi cửa hàng mở lúc chín giờ.|Before nối với mệnh đề the store opens. During và within cần cụm danh từ chỉ thời gian, còn despite chỉ sự nhượng bộ.|maintenance team|đội bảo trì
Please keep a copy of the receipt for ___ records.|your/yours/you/yourself|Đại từ|Vui lòng giữ một bản sao biên lai để lưu hồ sơ.|Trước danh từ records cần tính từ sở hữu your. Yours đứng độc lập, you là đại từ nhân xưng và yourself là đại từ phản thân.|keep a copy|giữ một bản sao
The committee postponed ___ a chairperson until all members were present.|electing/elect/to elect/elected|Động từ|Ủy ban hoãn việc bầu chủ tịch cho đến khi mọi thành viên có mặt.|Postpone đi với danh từ hoặc V-ing. Elect và to elect không theo mẫu này, còn elected không biểu thị hành động được hoãn.|chairperson|chủ tịch
The report provides a ___ breakdown of costs by region.|detailed/detailing/details/in detail|Từ loại|Báo cáo trình bày chi tiết các khoản chi phí theo khu vực.|Detailed là tính từ bổ nghĩa cho breakdown. Detailing chỉ hành động mô tả, details là danh từ số nhiều và in detail là cụm trạng ngữ.|breakdown of costs|bảng phân tích chi phí
Orders placed after 5 p.m. ___ on the next business day.|will be processed/will process/have processing/are processing|Động từ|Đơn đặt sau 5 giờ chiều sẽ được xử lý vào ngày làm việc tiếp theo.|Đơn hàng nhận tác động nên cần bị động will be processed. Will process và are processing là chủ động, còn have processing không phải dạng hoàn thành.|business day|ngày làm việc
Our technicians can usually identify the fault ___ a few minutes.|within/among/across/against|Giới từ|Kỹ thuật viên của chúng tôi thường tìm ra lỗi chỉ trong vài phút.|Within đặt giới hạn thời gian. Among chỉ trong một nhóm, across chỉ sự trải rộng và against chỉ sự đối lập hoặc tiếp xúc.|identify the fault|xác định lỗi
Of the two proposals, the second is ___ expensive to implement.|less/least/little/few|So sánh|Trong hai đề xuất, đề xuất thứ hai ít tốn kém hơn khi triển khai.|So sánh hai phương án dùng less expensive. Least là so sánh nhất, còn little và few biểu thị lượng.|proposals|các đề xuất
Visitors ___ badges have expired must report to reception.|whose/who/whom/which|Đại từ|Khách có thẻ hết hạn phải đến trình diện tại quầy lễ tân.|Whose badges chỉ thẻ của khách. Who và whom thay cho người chứ không chỉ sở hữu. Which cũng không thể đứng ở vị trí này để chỉ chủ thẻ.|badges|thẻ ra vào
The bakery has seen a sharp ___ in demand for rye bread.|increase/increasing/increasingly/increased|Từ loại|Tiệm bánh ghi nhận nhu cầu bánh mì lúa mạch đen tăng mạnh.|A sharp cần một danh từ trung tâm là increase. Increasing và increased thường bổ nghĩa cho danh từ, increasingly là trạng từ.|rye bread|bánh mì lúa mạch đen
Ms Patel has managed the Bristol branch ___ it opened in 2019.|since/for/during/while|Liên từ|Bà Patel đã quản lý chi nhánh Bristol từ khi chi nhánh mở cửa năm 2019.|Since nối mốc bắt đầu với hiện tại hoàn thành. For đi với khoảng thời gian, during đi với danh từ, while chỉ hai sự việc đồng thời.|branch|chi nhánh
All laboratory samples must remain ___ sealed during transport.|tightly/tightness/tighten/tightening|Từ loại|Tất cả mẫu thí nghiệm phải được đậy kín trong khi vận chuyển.|Trạng từ tightly bổ nghĩa cho sealed. Tightness là danh từ, tighten là động từ và tightening là dạng V-ing.|laboratory samples|mẫu thí nghiệm
The hotel offers a shuttle service ___ the airport and the convention centre.|between/among/along/against|Giới từ|Khách sạn cung cấp xe đưa đón giữa sân bay và trung tâm hội nghị.|Between A and B nối hai điểm cụ thể. Among chỉ một nhóm, along chỉ dọc theo và against không nối hai địa điểm.|shuttle service|dịch vụ xe đưa đón
The supplier agreed ___ the damaged panels at no extra cost.|to replace/replacing/replaced/replace|Động từ|Nhà cung cấp đồng ý thay những tấm bị hỏng mà không tính thêm phí.|Agree to do something là đồng ý thực hiện. Không dùng trực tiếp V-ing, quá khứ phân từ hoặc nguyên mẫu thiếu to sau agreed ở đây.|at no extra cost|không tính thêm phí
___ the heavy snowfall, all morning flights landed on time.|Despite/Although/Because/Even|Giới từ|Dù tuyết rơi dày, tất cả các chuyến bay buổi sáng đều hạ cánh đúng giờ.|Despite đi với cụm danh từ. Although và because cần mệnh đề, còn even đứng một mình không tạo quan hệ nhượng bộ phù hợp.|on time|đúng giờ
The new scanner works twice as ___ as the old one.|quickly/quicker/quickest/quickness|So sánh|Máy quét mới hoạt động nhanh gấp đôi máy cũ.|Twice as ... as cần dạng gốc của trạng từ bổ nghĩa cho works. Quicker và quickest là các dạng so sánh, quickness là danh từ.|scanner|máy quét
Neither the director nor her assistants ___ available for comment yesterday.|were/was/is/has been|Động từ|Hôm qua cả giám đốc lẫn các trợ lý của bà đều không thể trả lời phỏng vấn.|Sau neither ... nor, động từ hòa hợp với assistants gần nhất, số nhiều. Yesterday yêu cầu quá khứ nên chọn were.|available for comment|có thể trả lời phỏng vấn
Please ___ the attached form and return it by Friday.|complete/completely/completion/completing|Từ loại|Vui lòng điền mẫu đính kèm và gửi lại chậm nhất vào thứ Sáu.|Câu yêu cầu dùng động từ nguyên mẫu complete song song với return. Completely là trạng từ, completion là danh từ, completing thiếu trợ động từ.|attached form|mẫu đính kèm
Clients can reschedule their appointments ___ they give at least one day's notice.|provided that/in spite of/as well as/regardless of|Liên từ|Khách có thể đổi lịch hẹn với điều kiện báo trước ít nhất một ngày.|Provided that giới thiệu điều kiện với chủ ngữ they. In spite of và regardless of đi với cụm danh từ, as well as mang nghĩa bổ sung.|reschedule|đổi lịch
The firm hired an interpreter to ___ negotiations with the overseas buyer.|facilitate/facility/facilitation/facilities|Từ loại|Công ty thuê phiên dịch viên để giúp việc đàm phán với khách mua nước ngoài diễn ra thuận lợi.|To chỉ mục đích cần động từ facilitate. Facility và facilities là danh từ chỉ cơ sở, facilitation là danh từ chỉ sự hỗ trợ.|interpreter|phiên dịch viên
Each of the rental cars ___ equipped with a navigation system.|is/are/have/were|Động từ|Mỗi xe cho thuê đều được trang bị hệ thống định vị.|Chủ ngữ chính each là số ít nên dùng is equipped. Are và were dùng cho số nhiều. Have thiếu been để tạo bị động.|navigation system|hệ thống định vị
The retailer will issue a refund upon ___ of the original receipt.|presentation/presenting/presents/presented|Từ loại|Nhà bán lẻ sẽ hoàn tiền khi khách xuất trình biên lai gốc.|Upon presentation of là cụm danh từ cố định. Presenting phải nhận tân ngữ trực tiếp, không cần of. Presents và presented không phù hợp vị trí này.|issue a refund|hoàn tiền
The venue is large enough to accommodate ___ who registered for the seminar.|everyone/every/all of/each other|Đại từ|Địa điểm đủ rộng cho tất cả những người đã đăng ký hội thảo.|Everyone là đại từ đứng độc lập trước who. Every cần danh từ, all of cần bổ ngữ và each other biểu thị quan hệ qua lại.|accommodate|đủ chỗ cho
The sales figures were considerably ___ than analysts had predicted.|higher/high/highest/highly|So sánh|Doanh số cao hơn đáng kể so với dự đoán của các nhà phân tích.|Than yêu cầu so sánh hơn higher. High là dạng gốc, highest là so sánh nhất và highly là trạng từ.|sales figures|số liệu bán hàng
By the time the auditor arrived, the staff ___ all the invoices.|had filed/will file/file/are filing|Động từ|Khi kiểm toán viên đến, nhân viên đã lưu xong toàn bộ hóa đơn.|Việc lưu hóa đơn hoàn tất trước mốc arrived trong quá khứ nên dùng had filed. Các lựa chọn còn lại ở hiện tại hoặc tương lai.|invoices|hóa đơn
The manager divided the workload ___ among the four teams.|evenly/evenness/evening/evens|Từ loại|Quản lý chia đều khối lượng công việc cho bốn nhóm.|Evenly là trạng từ chỉ cách chia. Evenness là danh từ, evening thường chỉ buổi tối và evens là động từ chia ngôi.|workload|khối lượng công việc
A revised timetable will be posted as soon as the repairs ___ complete.|are/will be/has been/being|Động từ|Lịch mới sẽ được đăng ngay khi việc sửa chữa hoàn tất.|Mệnh đề thời gian với as soon as dùng hiện tại đơn cho tương lai. Repairs số nhiều nên dùng are. Being không làm động từ chính.|revised timetable|lịch đã điều chỉnh
Employees may use either the online portal ___ the mobile app to submit claims.|or/nor/and/but|Liên từ|Nhân viên có thể dùng cổng trực tuyến hoặc ứng dụng điện thoại để gửi yêu cầu thanh toán.|Either đi với or để chỉ hai lựa chọn. Nor đi với neither, and với both, but biểu thị tương phản.|submit claims|gửi yêu cầu thanh toán
The landlord is responsible ___ maintaining the shared garden.|for/of/to/with|Giới từ|Chủ nhà chịu trách nhiệm chăm sóc khu vườn dùng chung.|Responsible for đi với nhiệm vụ dạng V-ing. Responsible to thường chỉ người mà ta phải báo cáo. Of và with không tạo cụm này.|shared garden|khu vườn dùng chung
The earlier you confirm your booking, the ___ options you will have.|more/most/much/many|So sánh|Bạn xác nhận đặt chỗ càng sớm thì càng có nhiều lựa chọn.|Cấu trúc the + so sánh hơn, the + so sánh hơn cần more. Most là so sánh nhất, much và many chỉ lượng ở dạng gốc.|confirm your booking|xác nhận đặt chỗ
The courier left the parcel with a neighbour because ___ was at home.|nobody/no/none of/any|Đại từ|Người giao hàng gửi kiện hàng ở nhà hàng xóm vì không có ai ở nhà.|Nobody có thể làm chủ ngữ số ít. No cần danh từ, none of cần bổ ngữ, còn any không mang nghĩa phủ định ở đây.|parcel|kiện hàng`.split('\n').map(line=>line.split('|'))
function addGrammarPaper(rows,school=false){
lingoIndependentReading.push({
 school,name:school?'THPT · Ngữ pháp':'TOEIC · Part 5',number:'01',course:school?0:1,minutes:school?8:15,grammar:true,
 guide:'Chọn từ hoặc cụm từ điền vào mỗi chỗ trống. Sau khi nộp, xem bản dịch, nghe câu hoàn chỉnh và luyện lại nhóm ngữ pháp yếu nhất.',
 terms:rows.map(x=>x.slice(5)),
 questions:rows.map(([p,options,topic,vi,why],i)=>{
  const o=options.split('/'),a=o.shift()
  o.splice([2,0,3,1,3,2,1,0,2,1,3,0,1,2,0,3,1,2,3,0,3,1,0,2,0,3,2,1,0,2][i],0,a)
  return {p,o,a,topic,lines:[p.replace('___',a)],title:'Câu '+((school?1:101)+i),n:0,e:vi+' '+why}
 })
})
}
addGrammarPaper(partFiveRows)
addGrammarPaper(`The scholarship covers tuition fees but makes no ___ for accommodation.|provision/provide/provided/providing|Từ loại|Học bổng chi trả học phí nhưng không có khoản hỗ trợ chỗ ở.|Make provision for là dự trù hoặc dành nguồn lực cho việc gì. Sau no cần danh từ provision, các dạng động từ còn lại không phù hợp.|tuition fees|học phí
I wish I ___ a copy of my essay before the laptop crashed yesterday.|had saved/save/will save/have saved|Động từ|Ước gì tôi đã lưu một bản bài luận trước khi máy tính gặp sự cố hôm qua.|Tiếc một việc đã qua dùng wish + quá khứ hoàn thành. Yesterday và before the laptop crashed xác định mốc đã qua.|essay|bài luận
The students took turns ___ the younger children across the road.|guiding/guide/guided/to guiding|Động từ|Các học sinh thay phiên nhau dẫn những em nhỏ qua đường.|Take turns doing something nghĩa là lần lượt làm việc gì. Cũng có thể dùng to guide, nhưng trong bốn phương án chỉ guiding đúng dạng.|took turns|thay phiên nhau
The film was so moving ___ several people stayed in their seats after it ended.|that/which/as/than|Liên từ|Bộ phim cảm động đến mức vài người vẫn ngồi yên sau khi phim kết thúc.|So + tính từ + that + mệnh đề diễn tả kết quả. Than dùng trong so sánh, which mở mệnh đề quan hệ, as không khép được mẫu này.|moving|gây xúc động
The village ___ my grandparents grew up is now part of a large city.|where/which/whose/what|Đại từ|Ngôi làng nơi ông bà tôi lớn lên giờ là một phần của thành phố lớn.|Grew up cần trạng ngữ nơi chốn. Where thay cho in which, dùng which riêng lẻ sẽ thiếu giới từ in.|grew up|lớn lên
The school trip was called ___ because the mountain road was blocked.|off/up/in/for|Cụm động từ|Chuyến đi của trường bị hủy vì đường núi bị chặn.|Call off là hủy một kế hoạch. Call up là gọi điện, call in là mời đến hỗ trợ và call for là yêu cầu.|mountain road|đường núi
Mai came ___ an old postcard while sorting through her grandmother's books.|across/round/forward/down|Cụm động từ|Mai tình cờ tìm thấy tấm bưu thiếp cũ khi sắp xếp sách của bà.|Come across là tình cờ gặp hoặc tìm thấy. Come round là ghé qua hoặc hồi tỉnh, come forward là đứng ra và come down là đi xuống.|postcard|bưu thiếp
Not until the final page ___ why the narrator had hidden the letter.|did I understand/I understood/I did understand/I would understand|Đảo ngữ|Mãi đến trang cuối tôi mới hiểu tại sao người kể chuyện đã giấu lá thư.|Not until đứng đầu câu buộc đảo trợ động từ. Dùng did + chủ ngữ + nguyên mẫu understand, không dùng trật tự kể thông thường.|narrator|người kể chuyện
Rarely ___ such a clear explanation of a difficult idea.|have I heard/I have heard/I heard/I am hearing|Đảo ngữ|Hiếm khi tôi được nghe một ý tưởng khó được giải thích rõ ràng như vậy.|Rarely mang nghĩa phủ định đặt ở đầu câu nên đảo have lên trước I. Ba lựa chọn còn lại giữ trật tự câu khẳng định.|clear explanation|lời giải thích rõ ràng
The library stayed open late ___ students could revise for their exams.|so that/despite/in order to/due to|Liên từ|Thư viện mở cửa đến muộn để học sinh có thể ôn thi.|Sau chỗ trống có chủ ngữ students và động từ could revise nên dùng so that chỉ mục đích. In order to cần nguyên mẫu, despite và due to cần cụm danh từ.|revise for|ôn tập cho
The girl ___ painting won first prize donated it to the school.|whose/whom/which/who|Đại từ|Cô bé có bức tranh đoạt giải nhất đã tặng bức tranh đó cho trường.|Whose painting nghĩa là bức tranh của cô bé. Who và whom chỉ người nhưng không thể hiện sở hữu, which cũng không thay được whose.|first prize|giải nhất
Regular practice made a noticeable ___ to his pronunciation.|difference/different/differ/differently|Từ loại|Việc luyện tập đều đặn đã cải thiện rõ rệt cách phát âm của cậu ấy.|Make a difference to là tạo ra thay đổi đối với điều gì. Sau a noticeable cần danh từ, không dùng tính từ different, động từ differ hay trạng từ differently.|regular practice|luyện tập đều đặn`.split('\n').map(line=>line.split('|')),true)
function grammarReport(sheet,ok){
 const groups={}
 sheet.questions.forEach((q,i)=>{
  const g=groups[q.topic]??={n:0,right:0}
  g.n++;if(ok(i))g.right++
 })
 const rows=Object.entries(groups).sort(([,a],[,b])=>a.right/a.n-b.right/b.n)
 return '<details><summary>Kết quả theo dạng câu</summary>'+rows.map(([k,g])=>'<p>'+k+' · '+g.right+'/'+g.n+'</p>').join('')+'</details>'+(rows[0][1].right<rows[0][1].n?'<button id="focusGrammar">Luyện thêm · '+rows[0][0]+'</button>':'')
}
for(const paper of [
 {
  "name": "TOEIC · Part 7",
  "number": "04",
  "course": 1,
  "minutes": 15,
  "guide": "Đọc bốn nhóm tài liệu. Với email và tin nhắn, đối chiếu cả thời điểm gửi và thông tin thay đổi.",
  "text": "@Questions 1–3 · Message to exhibitors\nThe exhibition hall opens to visitors at ten on Sunday. Stallholders may drive into the courtyard between 7:00 and 8:15 to unload. Please move your vehicle to the school car park as soon as it is empty.\nA volunteer will take you to your table. Bring a tablecloth; the one in the publicity photograph belongs to the photographer. We have already put two folding chairs at each stall.\n?Who is the message intended for?|People displaying goods/School staff/Visitors buying tickets/Volunteer drivers|1|Stallholders là người trông gian hàng. Họ được hướng dẫn dỡ hàng trước khi khách vào, còn trường học chỉ là nơi gửi xe.\n?Where should a van be left during the event?|At the school/In the courtyard/By the hall entrance/Behind a stall|1|Sân chỉ dùng để dỡ hàng. Từ as soon as cho biết phải chuyển xe đến bãi của trường ngay khi dỡ xong.\n?What must exhibitors supply themselves?|A tablecloth/A photograph/Two chairs/A table|2|Bring a tablecloth yêu cầu tự mang khăn trải bàn. Khăn trong ảnh chỉ là đạo cụ, còn bàn và ghế đã có.\n@Questions 4–6 · Customer service exchange\n10:16 Lin: My lamps arrived this morning. The glass is fine but one of the brass stands is bent. Should I send both lamps back?\n10:19 Jo: No, just attach a picture of the damaged part here. I'll check our stock.\n10:25 Lin: Done. Can the replacement go to my shop? I won't be home next week.\n10:31 Jo: Of course. We have a spare stand in the right finish. Please enter the shop address in the secure form I've sent. There's no charge for delivery.\n?What problem does Lin report?|A damaged base/A missing bulb/Cracked glass/A late delivery|1|Brass stand là chân đèn bằng đồng và bent là bị cong. Lin xác nhận kính vẫn nguyên và không đề cập việc thiếu bóng hay giao trễ.\n?What has Lin most likely done by 10:25?|Uploaded a photograph/Returned two lamps/Entered a shop address/Paid a fee|3|Done trả lời yêu cầu ngay trước đó là đính kèm ảnh. Đến 10:31 Jo mới gửi biểu mẫu địa chỉ, không yêu cầu trả hàng.\n?What does Jo confirm is available?|A matching component/A refund in cash/A collection service/A different lamp model|4|A spare stand in the right finish là chân thay thế cùng kiểu hoàn thiện. Jo chỉ hứa gửi linh kiện, không đề nghị đổi cả đèn hay hoàn tiền.\n@Questions 7–9 · Internal memo and booking record\nMEMO · From 1 May, staff booking the recording booth for more than two hours must include a ten-minute ventilation break in each subsequent hour. The break counts towards the booked time.\nFor help with video equipment, reserve a technician at least two working days in advance. Audio-only users may borrow a microphone kit from reception without notice.\nBOOKING · 14 May, 1–4 p.m. · N. Silva · Audio interview · Please leave the microphone kit at the desk. I will bring my own headphones.\n?What is the purpose of the new break rule?|To let fresh air circulate/To allow equipment repairs/To give staff time for lunch/To prevent double bookings|1|Ventilation nghĩa là thông gió. Bản ghi nhớ không nêu việc sửa máy, ăn trưa hay trùng lịch.\n?How much booth time can Silva spend recording at most?|170 minutes/180 minutes/160 minutes/120 minutes|3|Từ 1 đến 4 giờ là 180 phút. Chỉ giờ thứ ba nằm sau hai giờ đầu nên phải trừ một lần nghỉ 10 phút trong thời gian đã đặt.\n?Why is advance technical assistance unnecessary for Silva?|Only sound will be recorded/A technician is attending the interview/The booking is under two hours/The studio has no cameras|2|Phiếu ghi Audio interview. Quy định đặt kỹ thuật viên trước hai ngày dành cho hỗ trợ video, còn bộ micro có thể mượn trực tiếp.\n@Questions 10–12 · Menu proof and follow-up email\nPROOF · Harbour Lunches · Soup and bread $8 · Add a salad for $3 · Delivery free for orders of $40 or more · Orders close at 11 a.m.\nEMAIL · To: Print team · Subject: One last correction\nOur courier has changed the minimum for free delivery to $45. Please update that line before printing. Keep the prices and deadline as shown. The new green logo looks much clearer than the old one. Send the first 100 copies to our pier kiosk and the remainder to head office.\n?What needs to be revised?|A delivery condition/The logo colour/A soup price/The order deadline|3|Minimum for free delivery là ngưỡng miễn phí giao hàng. Logo mới đã được khen, còn giá và giờ chốt được giữ nguyên.\n?Which order qualifies for free delivery under the revised terms?|Six soups with bread/Four soups with four salads/Five soups with bread/Three soups with three salads|1|Sáu suất giá 8 đô là 48 đô, vượt mốc mới 45. Các đơn còn lại lần lượt là 44, 40 và 33 đô, đều chưa đủ.\n?Where will the first batch of menus go?|To a kiosk by the pier/To the courier office/To headquarters/To the printer's shop|3|First 100 copies chỉ lô đầu gửi tới pier kiosk. Head office chỉ nhận số bản còn lại.",
  "words": "unload|dỡ hàng\ntablecloth|khăn trải bàn\nfolding chairs|ghế gấp\nbent|bị cong\nspare stand|chân đế dự phòng\nventilation|thông gió\nsubsequent|tiếp theo\nin advance|trước\nminimum|mức tối thiểu\nremainder|phần còn lại"
 },
 {
  "name": "IELTS Academic · Reading",
  "course": 2,
  "number": "04",
  "minutes": 20,
  "guide": "Đọc A–F. Câu 1–4 chọn đoạn, 5–9 chọn True, False hoặc Not Given. Câu 10–13 điền đúng một từ trong bài.",
  "text": "@Reading passage · When a seed collection starts to change\nA. On a shelf in a regional seed bank, two foil packets bear the same name and collection date. A small envelope inside each gives the location of a single meadow. Yet planting the contents side by side may produce two visibly different groups of plants. The reason lies in a task that sounds deceptively straightforward: making fresh supplies of seed before the old ones lose their ability to germinate.\nB. Collections are normally held in cold, dry conditions, but storage merely slows deterioration. At intervals, technicians place a sample on moist paper and record how many seedlings emerge. A drop below a specified threshold triggers a decision about whether to grow a new generation. Simply ordering another survey of the meadow is rarely an adequate substitute. The population may have shifted uphill in response to warmer summers, or a road may now occupy the original site.\nC. In one trial, two teams received equal portions of a collection of wild peas. The first team had access to heated benches and moved every seedling into a pot as soon as its leaves appeared. The second had space for just one sowing outdoors. A cold spell killed many of the earliest shoots in the outdoor plot, leaving the late starters to provide most of the next crop. The gardeners had selected for later emergence without ever making a conscious choice between individual plants.\nD. A less obvious change can take place at harvest. Pods on a single plant rarely ripen together. If a collector makes just one visit, the earliest pods may already have burst, scattering their contents on the ground, while seeds in the greenest pods are still immature. One garden now fits a fine mesh sleeve over each stem. Air can pass through the material, but falling seeds remain inside. The sleeves have also cut the time staff spend searching the soil for small dark seeds.\nE. Even a large harvest can conceal a loss of diversity. In a pilot study, a handful of vigorous plants accounted for nearly half of all the seed collected. Mixing the entire yield would have allowed those plants to dominate the next generation. Instead, the gardeners kept the offspring of each parent separate until they could draw the same number from every family. Surplus seed went to schools for classroom demonstrations rather than back into the conservation collection.\nF. Such measures do not turn a renewed collection into an exact copy of its ancestor. For this reason some institutions retain a small reserve from the original gathering, even when germination rates are poor. New analytical methods may eventually allow researchers to extract useful information from material that cannot be grown. Meanwhile, a record of each intervention, from the heating of a bench to the date a sleeve was fitted, travels with the new packets. It is this history that tells a future user how much confidence to place in the name on the label.\n?Which paragraph describes equipment with an unexpected labour-saving benefit?|D/A/B/C/E/F|4|Đoạn D nêu hai lợi ích của túi lưới. Ngoài việc giữ hạt rơi, túi còn giúp nhân viên mất ít thời gian tìm hạt dưới đất.\n?Where does the writer explain why a return to the collection site might prove fruitless?|B/A/C/D/E/F|2|Cuối B nêu hai khả năng khiến chuyến đi vô ích là quần thể đã dịch lên cao hoặc đường đã xây trên địa điểm cũ.\n?Which paragraph gives an example of unequal contributions to a large seed crop?|E/A/B/C/D/F|5|Ở E chỉ vài cây khỏe tạo ra gần nửa số hạt. Tổng sản lượng lớn vì thế không bảo đảm tính đa dạng.\n?Which paragraph illustrates unintended selection caused by weather?|C/A/B/D/E/F|3|Đợt rét ở C làm chết phần lớn chồi sớm ngoài trời. Cây mọc muộn chiếm ưu thế dù người trồng không chủ ý chọn.\n?The two packets in the opening paragraph are labelled with different dates.|False/True/Not Given|1|Same name and collection date khẳng định hai gói ghi cùng ngày, trái với different dates.\n?Low temperatures prevent stored seeds from deteriorating altogether.|False/True/Not Given|2|Merely slows nghĩa là chỉ làm chậm. Altogether đòi hỏi quá trình suy giảm dừng hẳn nên nhận định sai.\n?The two teams began with equal shares of the pea collection.|True/False/Not Given|3|Equal portions đồng nghĩa equal shares. Sự khác biệt về điều kiện gieo xuất hiện sau khi chia hạt.\n?The mesh sleeves were manufactured locally.|Not Given/True/False|4|D mô tả vật liệu và cách dùng túi, không cho biết nơi sản xuất. Việc một khu vườn sử dụng túi không chứng minh túi được làm tại đó.\n?The schools paid the gardeners for the surplus seed.|Not Given/True/False|5|E chỉ nói hạt dư được chuyển cho trường để minh họa bài học. Không có thông tin bán hay tặng nên chưa thể kết luận về thanh toán.\n?Technicians count seedlings that appear on damp ______.|paper|2|Moist tương đương damp. Sau tính từ cần danh từ paper trong cụm moist paper.\n?The cover on each stem lets ______ move through it.|air|4|Air can pass through the material nói không khí xuyên qua được, trong khi hạt được giữ lại.\n?An identical number of seeds was taken from each ______.|family|5|The same number from every family được diễn đạt lại thành an identical number from each family.\n?Some institutions keep a small ______ of the first collection for future research.|reserve|6|Retain a small reserve nghĩa là giữ một lượng dự phòng. Original gathering chỉ đợt thu thập đầu tiên.",
  "words": "meadow|đồng cỏ\ngerminate|nảy mầm\ndeterioration|sự suy giảm chất lượng\nthreshold|ngưỡng\nseedling|cây con\nharvest|vụ thu hoạch\nimmature|chưa trưởng thành\ndiversity|tính đa dạng\nsurplus|dư thừa\nintervention|sự can thiệp"
 }
])lingoIndependentReading.push(parseIndependentReading(paper,lingoIndependentReading.length))
const independentWriting=[
 {prompt:'The table shows the percentage of households using four ways of buying groceries at least once a month in the town of Westmere. Households could use more than one method. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
 rows:[['Method','2010','2015','2020'],['Supermarket visit','88%','85%','79%'],['Local market','42%','40%','38%'],['Home delivery','8%','19%','36%'],['Click and collect','2%','12%','28%']],
 tips:['Nêu hai xu hướng trái chiều và phương thức phổ biến nhất.','Đối chiếu mức tăng từ 8% lên 36% với mức tăng từ 2% lên 28%. Phân biệt điểm phần trăm và phần trăm.','Một hộ có thể chọn nhiều cách mua. Không cộng các cột để suy ra số hộ.'],
 model:`The table compares how often households in Westmere used four different ways of shopping for groceries, giving the proportion that used each method at least monthly in three separate years.

Overall, visiting a supermarket remained by far the most common choice, although its popularity declined. Both services that allowed people to order groceries in advance gained ground, with home delivery almost catching up with local markets by the end of the period.

In 2010, 88% of households visited a supermarket at least once a month, compared with 42% for local markets. The supermarket figure fell to 85% in 2015 and then to 79% in 2020. Market shopping saw a smaller decline of two percentage points in each five-year interval.

Home delivery, by contrast, rose from 8% to 19% in the first five years and reached 36% in 2020. This left a gap of just two percentage points between delivery and market shopping. Click and collect also grew substantially, from only 2% in 2010 to 28% a decade later, but remained the least widely used option throughout.`},
 {prompt:'Some people believe that cities should provide free public transport for everyone. Others argue that the money would be better spent on improving services. Discuss both views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience.',
 tips:['Giải thích riêng lý do ủng hộ miễn phí và lý do ưu tiên cải thiện dịch vụ.','Dùng một tình huống cụ thể để cho thấy chi phí hoặc tần suất xe ảnh hưởng đến quyết định đi lại như thế nào.','Nêu lựa chọn của bạn, kiểm tra xem kết luận có nhất quán với lập luận ở phần thân bài không.'],
 model:`When a city has money to invest in its transport system, removing fares can seem like the most direct way to help passengers. I would generally spend that money on making buses and trains more dependable, while offering free travel to people who would otherwise struggle to pay.

The strongest argument for abolishing fares is that even a small daily charge can limit a person's choices. Someone looking for work may need to visit several employers in different parts of town in a single week. If every journey costs money, that person may turn down an interview for a job they have little chance of getting. A free network would remove that calculation. It would also help people whose earnings fluctuate and who might find it difficult to prove that they qualify for a discount.

However, many residents cannot use public transport even when they can afford it. Consider a hospital cleaner whose shift starts at six in the morning. If the first bus arrives at the hospital at half past six, a free ticket is of little use. Paying drivers to run an earlier service could give that cleaner a reliable way to get to work and benefit other passengers along the route.

I would therefore ask residents which journeys they regularly have to make by car or taxi and use their answers to identify gaps in the timetable. Once the city can offer a practical alternative for those trips, it can assess whether fares are still keeping people away.

For now, improving the service and protecting passengers on low incomes seems a better use of limited funds than paying for every journey, including those that existing passengers can comfortably afford.`}
]
function writingPrompt(k){
 const t=independentWriting[k]
 return t.prompt+(t.rows?'\n'+t.rows.map(r=>r.join(' | ')).join('\n'):'')
}
function writingPractice(){
 clearInterval(desk.timer)
 const title='IELTS Academic · Writing 01'
 const run=desk.data.writingPractice
 if(!run){
  desk.modal(title,'<p>60 phút cho hai bài. Dành khoảng 20 phút mô tả bảng số liệu và 40 phút viết luận. Đổi Task tùy ý. Đồng hồ vẫn chạy khi đóng cửa sổ. Bản nháp lưu trên trình duyệt này.</p><button id="startWriting">Bắt đầu viết</button>')
  el('startWriting').onclick=()=>{
   desk.data.writingPractice={end:Date.now()+3600000,k:0,texts:["",""]}
   desk.save();writingPractice()
  }
  return
 }
 const finish=()=>{
  if(run.done)return
  run.done=true
  learning.history=[dayKey()+' · '+title+' · '+run.texts.map(t=>wordCount(t)+' từ').join(' / '),...(learning.history||[])].slice(0,50)
  desk.save();writingPractice()
 }
 if(!run.done&&Date.now()>=run.end)return finish()
 const k=run.k,t=independentWriting[k],target=k?250:150
 const table=t.rows?'<table style="width:100%;font-size:.87em;table-layout:fixed;text-align:center;overflow-wrap:anywhere"><caption>Westmere · Household grocery shopping</caption>'+t.rows.map((row,r)=>'<tr>'+row.map((v,j)=>!r||!j?'<th scope="'+(j?'col':'row')+'" style="'+(!j?'width:41%;text-align:left':'')+'">'+v+'</th>':'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>':''
 const feedback=run.done?'<h4>Tự đối chiếu · Không quy đổi điểm Band</h4><p>'+ (wordCount(run.texts[k])<target?'Còn thiếu '+(target-wordCount(run.texts[k]))+' từ so với yêu cầu.':'Đã đủ số từ tối thiểu.')+'</p><ul>'+t.tips.map(x=>'<li>'+x+'</li>').join('')+'</ul><details><summary>Bài mẫu · '+wordCount(t.model)+' từ</summary><article lang="en" style="white-space:pre-line">'+safe(t.model)+'</article></details>'+aiAction('writing',k,'independent')+'<button id="resetWriting">Viết lại cả hai bài</button>':'<button id="finishWriting">Nộp cả hai bài</button>'
 desk.modal(title,'<div class="filters"><button id="task0" aria-pressed="'+(!k)+'">Task 1</button><button id="task1" aria-pressed="'+!!k+'">Task 2</button><b id="writingTime"></b></div><b>Task '+(k+1)+' · Tối thiểu '+target+' từ</b><p lang="en">'+safe(t.prompt)+'</p>'+table+'<textarea style="width:100%;box-sizing:border-box;font-size:16px" rows="9" aria-label="Bài viết Task '+(k+1)+'" maxlength="16000" id="writingDraft" lang="en" spellcheck="false" '+(run.done?'readonly':'')+'></textarea><p id="writingCount"></p><div class="filters"><button id="switchTask">Sang Task '+(k?1:2)+'</button><button type="button" onclick="lingoFeatures.renderWritingAnalysis(\'writingAnalysis\',\'writingDraft\','+target+')">Phân tích bài viết (Offline)</button></div><div id="writingAnalysis"></div>'+feedback)
 const area=el('writingDraft'),time=el('writingTime')
 const draw=()=>el('writingCount').textContent=run.texts.map((x,j)=>'Task '+(j+1)+' · '+wordCount(x)+' từ').join(' / ')
 area.value=run.texts[k];draw()
 for(const j of [0,1])el('task'+j).onclick=()=>{run.k=j;desk.save();writingPractice()}
 el('switchTask').onclick=()=>el('task'+(1-k)).click()
 if(run.done){
  time.textContent='Đã nộp'
  el('resetWriting').onclick=()=>{if(confirm('Xóa cả hai bài viết để làm lại?')){delete desk.data.writingPractice;desk.save();writingPractice()}}
  return
 }
 area.oninput=()=>{
  if(Date.now()>=run.end)return finish()
  run.texts[k]=area.value;desk.save();draw()
 }
 el('finishWriting').onclick=()=>{if(confirm(el('writingCount').textContent+'. Nộp cả hai bài?'))finish()}
 const tick=()=>{
  if(!time.isConnected||!desk.dialog.open)return clearInterval(desk.timer)
  const left=Math.ceil((run.end-Date.now())/1000)
  if(left<=0)return finish()
  time.textContent=formatTime(left)
 }
 desk.timer=setInterval(tick,500);tick()
}
const interviewTopics=[
 ['Học một kỹ năng','What do you enjoy learning in your free time?','When did you last ask somebody for help with a new skill?','Describe a practical skill you learnt from another person. Say who taught you, where you practised, what you found difficult and how you use the skill now.','Why do some people prefer learning from a friend to taking a class?','How should employers decide which skills to teach at work?','I learnt to mend a puncture after getting stranded on my way to college.','mend a puncture · vá săm xe','Nêu một lần bạn tự dùng kỹ năng đó sau khi được hướng dẫn.'],
 ['Không gian công cộng','Where do you usually meet your friends?','Has your neighbourhood changed since you first lived there?','Describe a public place where you like to spend time. Say where it is, what you do there, who else uses it and why you enjoy being there.','Why might a well-designed park attract very few visitors?','Should residents have the final say on how public land is used?','There is a small courtyard behind the library where I go to clear my head.','clear my head · thư giãn đầu óc','Miêu tả một âm thanh hoặc hình ảnh cụ thể giúp người nghe hình dung nơi đó.'],
 ['Một lần đổi kế hoạch','Do you normally plan your weekends?','How do you remember important dates?','Describe a time when you had to change your plans at short notice. Say what you had planned, what happened, how you responded and how you felt afterwards.','Which jobs require people to adjust their plans most often?','When should a company compensate customers for a change of schedule?','Our ferry was cancelled at short notice, so we took the coastal train instead.','at short notice · sát giờ, không được báo trước lâu','Kể theo trình tự kế hoạch ban đầu, sự cố, quyết định và kết quả.'],
 ['Đồ vật được giữ lại','What do you usually keep on your desk?','Do you enjoy shopping for second-hand items?','Describe an object you have kept for a long time. Say where it came from, what it looks like, how you use it and why you have kept it.','Why are people willing to repair some possessions but replace others?','Who should bear the cost of recycling electronic goods?','The strap has worn out twice, but the watch still keeps perfect time.','wear out · mòn do sử dụng','Phân biệt giá trị sử dụng và giá trị tình cảm bằng một kỷ niệm cụ thể.'],
 ['Một chuyến đi','How do you usually travel to school or work?','Do you like travelling alone?','Describe a journey that took longer than you expected. Say where you went, how you travelled, what caused the delay and what you did while waiting.','How do long commutes affect family life?','Should governments invest more in local transport or long-distance routes?','We missed our connection by five minutes and had to wait until dawn.','miss a connection · lỡ chuyến nối tiếp','Dùng mốc thời gian để so sánh lịch trình dự kiến và thực tế.'],
 ['Ẩm thực','What do you usually have for breakfast?','Who did most of the cooking when you were a child?','Describe a meal you prepared for other people. Say who was there, what you made, how you prepared it and how your guests reacted.','Why do traditional recipes change from one generation to the next?','What could schools do to help students make informed food choices?','I left out the chilli so that my younger cousins could try the soup.','leave out · bỏ bớt, không cho vào','Giải thích một lựa chọn khi nấu và phản ứng cụ thể của người ăn.']
]
const extraInterviewTopics=[
 ['Công nghệ & AI','How much time do you spend on your phone each day?','Which app or digital tool do you find most useful?','Describe a piece of technology you use regularly to study or work. Say what it is, how you learnt to use it, what benefits it brings and whether you could manage without it.','How is artificial intelligence changing the way young people learn?','Should schools limit the use of smartphones and AI tools in exams?','Using voice notes has streamlined how I review new vocabulary on the bus.','streamline · tối giản, làm cho mượt mà hiệu quả hơn','Nêu một lợi ích cụ thể và một hạn chế nếu quá phụ thuộc vào công nghệ.'],
 ['Môi trường & Sống xanh','Do people in your city recycle household waste?','What kind of outdoor nature do you enjoy visiting?','Describe an environmental problem in your area and a practical way to reduce it. Say what the problem is, what causes it, how it affects residents and what action could help.','Whose responsibility is it to cut plastic waste—individuals or corporations?','Are people willing to pay higher prices for eco-friendly products?','Switching to refillable bottles is a small step, yet it cuts down on single-use plastic noticeably.','cut down on · cắt giảm','Kết hợp nguyên nhân thực tế địa phương với giải pháp khả thi cho cả cá nhân lẫn chính quyền.'],
 ['Giáo dục & Tự học','Did you enjoy going to school when you were younger?','Do you prefer studying alone or in a small group?','Describe a teacher or mentor who had a lasting impact on you. Say who they were, what they taught you, how their teaching style was different and why you still remember them.','What are the main advantages and drawbacks of online courses compared with traditional classrooms?','Should universities focus more on practical job skills or theoretical knowledge?','She always broke complex grammar down into bite-sized examples we could apply right away.','break down into · chia nhỏ thành','Kể lại một buổi học hoặc lời khuyên cụ thể cho thấy ảnh hưởng lâu dài của người đó.'],
 ['Công việc & Sự nghiệp','What kind of job did you dream of having as a child?','Do you prefer a fixed routine or a flexible schedule?','Describe a job or career you think is rewarding. Say what the job involves, what qualifications or traits it needs, what challenges workers face and why you find it meaningful.','Why are more workers asking for remote or hybrid working arrangements today?','How can companies prevent employee burnout in fast-paced industries?','Having clear boundaries between work hours and personal time keeps my productivity consistent.','clear boundaries · ranh giới rõ ràng','Phân tích cả giá trị tinh thần lẫn thử thách thực tế của nghề nghiệp đó.'],
 ['Sức khỏe & Lối sống','What do you usually do to stay active during the week?','Do you think you get enough sleep on weekdays?','Describe a healthy habit you have adopted or would like to start. Say what the habit is, when you do it, how difficult it is to maintain and what changes you have noticed.','Why do many office workers struggle to maintain a balanced diet?','Should governments tax sugary drinks to improve public health?','Going for a brisk twenty-minute walk after dinner helps me unwind and sleep far better.','brisk walk / unwind · đi bộ nhanh / thư giãn','Nêu rõ sự khác biệt trước và sau khi duy trì thói quen này.'],
 ['Du lịch & Văn hóa','Do you prefer short weekend trips or longer holidays?','What do you always pack when travelling somewhere new?','Describe a memorable place you visited in your country or abroad. Say where it was, who you went with, what you saw and did there and why it left a strong impression on you.','How does mass tourism affect historic towns and local communities?','What can travellers do to show respect for local customs and traditions?','Wandering through the old quarter at dawn gave us a glimpse of everyday life before the crowds arrived.','get a glimpse of · thoáng thấy, cảm nhận được phần nào','Tả chi tiết một trải nghiệm văn hóa/ẩm thực thay vì chỉ khen cảnh đẹp chung chung.']
]
const interviewVi=[
 ['Bạn thích học điều gì trong thời gian rảnh?','Lần gần nhất bạn nhờ ai đó giúp học một kỹ năng mới là khi nào?','Hãy mô tả một kỹ năng thực tế bạn học được từ người khác. Nói rõ ai dạy bạn, bạn luyện ở đâu, điều gì khó nhất và hiện nay bạn dùng kỹ năng đó thế nào.','Tại sao một số người thích học từ bạn bè hơn là tham gia một lớp học?','Nhà tuyển dụng nên quyết định dạy những kỹ năng nào tại nơi làm việc?'],
 ['Bạn thường gặp gỡ bạn bè ở đâu?','Khu phố của bạn đã thay đổi thế nào kể từ khi bạn mới chuyển tới sống?','Hãy mô tả một địa điểm công cộng nơi bạn thích dành thời gian. Nói rõ nơi đó ở đâu, bạn làm gì ở đó, ai khác cũng đến và tại sao bạn thích ở đó.','Tại sao một công viên được thiết kế đẹp lại có thể thu hút rất ít người đến?','Người dân địa phương có nên có tiếng nói quyết định cuối cùng về cách sử dụng đất công không?'],
 ['Bạn có thường lập kế hoạch cho cuối tuần không?','Bạn ghi nhớ những ngày quan trọng bằng cách nào?','Hãy kể lại một lần bạn phải thay đổi kế hoạch đột xuất sát giờ. Nói rõ bạn đã định làm gì, chuyện gì xảy ra, bạn xử lý ra sao và sau đó cảm thấy thế nào.','Những công việc nào đòi hỏi người làm phải điều chỉnh kế hoạch thường xuyên nhất?','Khi nào công ty nên bồi thường cho khách hàng vì thay đổi lịch trình?'],
 ['Bạn thường để những gì trên bàn làm việc của mình?','Bạn có thích mua sắm đồ cũ (second-hand) không?','Hãy mô tả một đồ vật bạn đã giữ rất lâu. Nói rõ nó từ đâu mà có, trông thế nào, bạn dùng ra sao và tại sao vẫn giữ lại.','Tại sao mọi người sẵn lòng sửa một số đồ dùng nhưng lại thay mới những đồ khác?','Ai nên chịu chi phí tái chế các thiết bị điện tử?'],
 ['Bạn thường đi học hoặc đi làm bằng phương tiện gì?','Bạn có thích đi du lịch một mình không?','Hãy kể về một chuyến đi mất nhiều thời gian hơn dự kiến. Nói rõ bạn đi đâu, đi bằng gì, nguyên nhân bị trễ và bạn đã làm gì trong lúc chờ đợi.','Việc đi làm xa ảnh hưởng thế nào đến đời sống gia đình?','Chính phủ nên đầu tư nhiều hơn vào giao thông nội đô hay các tuyến đường dài?'],
 ['Bạn thường ăn gì vào bữa sáng?','Khi bạn còn nhỏ, ai là người nấu ăn chính trong nhà?','Hãy kể về một bữa ăn bạn nấu cho người khác. Nói rõ có những ai, bạn nấu món gì, chuẩn bị ra sao và mọi người phản ứng thế nào.','Tại sao các công thức nấu ăn truyền thống lại thay đổi qua từng thế hệ?','Trường học có thể làm gì để giúp học sinh lựa chọn thực phẩm lành mạnh hơn?'],
 ['Mỗi ngày bạn dùng điện thoại bao nhiêu thời gian?','Ứng dụng hoặc công cụ số nào bạn thấy hữu ích nhất?','Hãy mô tả một thiết bị/công nghệ bạn dùng thường xuyên để học hoặc làm việc. Nói rõ đó là gì, bạn học cách dùng ra sao, lợi ích mang lại và bạn có xoay xở được nếu thiếu nó không.','Trí tuệ nhân tạo (AI) đang thay đổi cách giới trẻ học tập như thế nào?','Trường học có nên hạn chế sử dụng điện thoại và công cụ AI trong thi cử không?'],
 ['Người dân ở thành phố bạn có phân loại rác thải sinh hoạt không?','Bạn thích đến những không gian thiên nhiên ngoài trời nào?','Hãy mô tả một vấn đề môi trường ở khu vực bạn sống và một cách thiết thực để giảm thiểu. Nói rõ vấn đề là gì, nguyên nhân, tác động tới cư dân và hành động nào có thể giúp ích.','Trách nhiệm cắt giảm rác thải nhựa thuộc về ai — cá nhân hay doanh nghiệp?','Mọi người có sẵn lòng trả giá cao hơn cho các sản phẩm thân thiện môi trường không?'],
 ['Khi còn nhỏ bạn có thích đi học không?','Bạn thích tự học một mình hay học theo nhóm nhỏ?','Hãy mô tả một thầy cô hoặc người hướng dẫn có ảnh hưởng lâu dài đến bạn. Nói rõ đó là ai, dạy bạn điều gì, phong cách dạy khác biệt ra sao và tại sao bạn vẫn nhớ mãi.','Ưu điểm và hạn chế chính của học trực tuyến so với lớp học truyền thống là gì?','Đại học nên tập trung nhiều hơn vào kỹ năng nghề nghiệp thực tế hay kiến thức lý thuyết?'],
 ['Khi còn nhỏ bạn từng mơ ước làm nghề gì?','Bạn thích lịch trình cố định hay giờ giấc linh hoạt?','Hãy mô tả một công việc hoặc sự nghiệp mà bạn thấy xứng đáng. Nói rõ công việc gồm gì, cần bằng cấp hay phẩm chất nào, thử thách gặp phải và tại sao bạn thấy ý nghĩa.','Tại sao ngày nay ngày càng nhiều người lao động muốn làm việc từ xa hoặc kết hợp (hybrid)?','Doanh nghiệp có thể làm gì để ngăn tình trạng kiệt sức (burnout) trong các ngành nhịp độ nhanh?'],
 ['Bạn thường làm gì để duy trì vận động trong tuần?','Bạn có nghĩ mình ngủ đủ giấc vào các ngày trong tuần không?','Hãy mô tả một thói quen lành mạnh bạn đã duy trì hoặc muốn bắt đầu. Nói rõ đó là thói quen gì, làm khi nào, khó duy trì ra sao và bạn nhận thấy thay đổi nào.','Tại sao nhiều nhân viên văn phòng gặp khó khăn trong việc ăn uống cân bằng?','Chính phủ có nên đánh thuế đồ uống có đường để cải thiện sức khỏe cộng đồng không?'],
 ['Bạn thích các chuyến đi ngắn cuối tuần hay kỳ nghỉ dài ngày hơn?','Bạn luôn mang theo thứ gì khi đi du lịch đến nơi mới?','Hãy mô tả một địa điểm đáng nhớ bạn từng ghé thăm trong nước hoặc nước ngoài. Nói rõ nơi đó ở đâu, đi cùng ai, thấy và làm gì và tại sao để lại ấn tượng mạnh.','Du lịch đại trà ảnh hưởng thế nào đến các khu phố cổ và cộng đồng địa phương?','Du khách có thể làm gì để thể hiện sự tôn trọng phong tục và truyền thống bản địa?']
]
function allInterviewTopics(){return interviewTopics.concat(extraInterviewTopics)}
function interviewMenu(){
 releaseVoice()
 const all=allInterviewTopics()
 desk.modal('IELTS Speaking · Luyện phỏng vấn ('+all.length+' chủ đề)','<p>Mỗi chủ đề gồm hai câu cá nhân, một lượt nói dài và hai câu thảo luận. Bấm nghe trước khi ghi, và có thể lưu bản ghi vào Nhật ký nói trên máy.</p><div class="filters"><button type="button" onclick="lingoFeatures.speakingJournal()">📂 Nhật ký ghi âm đã lưu</button></div>'+all.map(([title],i)=>'<button class="item" onclick="interview('+i+',0)"><span>'+(i+1)+'. '+title+'<small>'+(i<interviewTopics.length?'Có audio thu sẵn':'Đọc bằng giọng trình duyệt · Chủ đề Band 7–8')+'</small></span></button>').join(''))
}
function interview(n,i){
 releaseVoice()
 stopPlayback()
 const all=allInterviewTopics(),t=all[n]||all[0],part=i<2?1:i===2?2:3,viQ=interviewVi[n]?.[i]||''
 desk.modal(t[0],'<b>Part '+part+' · Câu '+(i+1)+'/5</b><p lang="en" id="spokenQuestion">'+safe(t[i+1])+'</p>'+(viQ?'<details style="margin:4px 0 8px"><summary>Xem dịch câu hỏi</summary><p>'+safe(viQ)+'</p></details>':'')+'<button id="hearQuestion">Nghe câu hỏi</button><p>'+['','Trả lời trực tiếp, giải thích ngắn và thêm một chi tiết cá nhân.','Chuẩn bị 1 phút rồi nói trong 1–2 phút. '+t[8],'Nêu quan điểm, giải thích lý do rồi đưa ví dụ hoặc một ngoại lệ.'][part]+'</p>'+voiceControls()+'<div class="filters" style="margin:6px 0"><button type="button" id="saveVoiceBtn">💾 Lưu vào nhật ký nói</button><button type="button" onclick="lingoFeatures.speakingJournal()">📂 Nhật ký ghi âm</button></div><small>Bấm "Lưu vào nhật ký nói" để giữ lại nghe so sánh; nếu không bản ghi tạm sẽ xóa khi chuyển câu.</small><p id="elapsedVoice" role="timer"></p>'+aiAction('speaking',part-1,'interview')+(part===2?'<details><summary>Ví dụ và cụm từ</summary><p lang="en">'+safe(t[6])+'</p>'+safe(t[7])+'</details>':'')+'<div class="filters"><button id="prevSpeaking" '+(i?'':'disabled')+'>Trước</button><button id="nextSpeaking">'+(i===4?'Chủ đề khác':'Tiếp theo')+'</button></div>')
 const d=desk.dialog,close=d.onclose
 d.onclose=()=>{if(!d.open){releaseVoice();stopPlayback()}close()}
 const hear=el('hearQuestion'),record=el('voiceButton'),elapsed=el('elapsedVoice')
 el('saveVoiceBtn').onclick=()=>lingoFeatures.saveCurrentRecording(t[0],t[i+1],part)
 hear.onclick=()=>speak(t[i+1])
 record.onclick=async()=>{
  stopPlayback()
  clearInterval(desk.timer)
  hear.disabled=true
  await recordVoice()
  if(!record.isConnected)return
  const rec=voiceSession?.recorder
  if(rec?.state!=='recording'){hear.disabled=false;return}
  const start=Date.now()
  elapsed.textContent='0:00'
  desk.timer=setInterval(()=>{elapsed.textContent=formatTime(Math.floor((Date.now()-start)/1000))},500)
  rec.addEventListener('stop',()=>{if(record.isConnected){clearInterval(desk.timer);hear.disabled=false;if(voiceSession?.blob)el('voiceInfo').textContent='Nghe lại và kiểm tra xem bạn đã trả lời đúng trọng tâm, có giải thích và ví dụ chưa.'}},{once:true})
 }
 el('prevSpeaking').onclick=()=>interview(n,i-1)
 el('nextSpeaking').onclick=()=>i===4?interviewMenu():interview(n,i+1)
}
function skillPaperMenu(course){
 const ws=learning.workspace||{}
 const stateLabel=r=>!r?'':r.done?' · Xem kết quả':r.end<=Date.now()?' · Đã hết giờ':' · Làm tiếp'
 let content='',active=false
 if(course!==2){
  const sheet=course===1?6:7
  content='<button class="item" onclick="gapListening('+sheet+')">Nghe điền từ · '+lingoIndependentReading[sheet].questions.length+' câu</button>'
 }
 if(course===2){
  const w=ws.writingPractice
  active=!!w&&!w.done
  content='<button class="item" onclick="writingPractice()">Writing · 2 Task'+stateLabel(w)+'</button><button class="item" onclick="interviewMenu()">Speaking · 12 chủ đề</button>'
 }
 for(const [id,s] of lingoIndependentReading.entries()){
  if((s.school?3:s.course)!==course)continue
  const run=ws.readingRuns?.[id]
  if(run&&!run.done)active=true
  content+='<button class="item" onclick="extraPaper('+id+')">'+s.name.split(' · ').pop()+' · Đề '+(s.number||'01')+' · '+s.questions.length+' câu'+stateLabel(run)+'</button>'
 }
 return '<details class="panel" data-extra-course="'+course+'" '+(active?'open':'')+'><summary>'+['','TOEIC · Ngữ pháp và đọc','IELTS · Đọc, viết và nói','THPT · Ôn ngữ pháp'][course]+(active?' · Có bài đang làm':'')+'</summary>'+content+'</details>'
}
function refreshSkillMenu(){
 document.querySelectorAll('main details[data-extra-course]').forEach(node=>{
  const temp=document.createElement('div')
  temp.innerHTML=skillPaperMenu(Number(node.dataset.extraCourse))
  const next=temp.firstElementChild
  next.hidden=node.hidden
  next.open=node.open
  node.replaceWith(next)
 })
}

function gapListening(id){
 const sheet=lingoIndependentReading[id]
 const qs=sheet.questions.map((q,i)=>{
  const sentence=q.lines[0],term=sheet.terms[i][0]
  const pos=sentence.toLowerCase().indexOf(term)
  return {p:sentence.slice(0,pos)+'___'+sentence.slice(pos+term.length),listen:sentence,a:term,o:[],course:sheet.course,skill:'Nghe',e:sentence+' · '+sheet.terms[i][1]+'. '+q.e}
 })
 desk.quiz(qs,0,(sheet.school?'THPT':'TOEIC')+' · Nghe điền từ','<p>Nghe câu tiếng Anh rồi nhập phần còn thiếu. Có thể là một cụm từ. Dùng Nghe chậm nếu cần.</p>')
}
