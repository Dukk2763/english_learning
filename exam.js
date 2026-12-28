const el=id=>document.getElementById(id)
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wordCount=s=>s.trim()?s.trim().split(/\s+/).length:0
const formatTime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
function practicePage(c=0,type='Ngữ pháp'){
 page=5
 visit('/luyen-tap/'+slugs[c]+'/'+skills[types.indexOf(type)],type+' · '+names[c])
 const items=study.filter(l=>l.course===c&&l.type===type)
 render(heading('Lý thuyết và luyện tập',link('Nghe chép chính tả','dictHome('+c+')'))+`<div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="practicePage(${i},'${type}')">${n}</button>`).join('')}</div><div class="filters">${['Ngữ pháp','Nghe','Đọc hiểu'].map(n=>`<button class="${type===n?'active':''}" onclick="practicePage(${c},'${n}')">${n}</button>`).join('')}</div><div class="studyNav"><a class="practiceLink" href="${staticSite?'#/':'/'}tu-hoc/ky-nang/${c}" onclick="if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey){event.preventDefault();skillsHome(${c})}">Nghe, đọc và viết theo đề ${arrow}</a></div>${link('Luyện theo mốc điểm TOEIC và IELTS',"lab('scores',preferredBand("+c+"))")}<p>${items.length} bài · ${items.reduce((a,l)=>a+l.qs.length,0)} câu · Bấm vào tên bài để xem hướng dẫn.</p>`+items.map((l,i)=>`<details class="panel"><summary>${i+1}. ${l.title} <small>${done(l.id)?'Tốt nhất '+scores[l.id]+'/4':'4 câu'}</small></summary><p>${l.tip}</p>${theoryCard(l)}${type==='Ngữ pháp'?'<blockquote>'+l.qs[0].p.replace('___','<b>'+l.qs[0].a+'</b>')+'</blockquote>':''}${btn('Luyện tập','intro('+l.id+')')}</details>`).join(''))
}
let examId=-1,session=null,timer,autoTimer
const key=i=>(i<4?'lingo.exam.2.':'lingo.exam.5.')+i
const volatile={}
let storageFailed=false
function readAttempt(i){
 if(volatile[i])return volatile[i]
 try{return JSON.parse(localStorage.getItem(key(i))||'null')}catch{return null}
}
function saveAttempt(){
 volatile[examId]=session
 try{localStorage.setItem(key(examId),JSON.stringify(session))}catch{storageFailed=true;if(el('saving'))el('saving').textContent='Không thể lưu trên máy. Giữ trang mở.'}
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
 <div class="examShortcuts">
 <button onclick="studyHub.units()">324 đề cụm từ · 3 phút</button>
 <button onclick="studyHub.school()">THPT theo chuyên đề</button>
 <button onclick="studyHub.custom()">Tạo đề theo kỹ năng</button>
 <button onclick="desk.drills()">Luyện thi nhanh</button>
 <button onclick="lab('scores')">Luyện theo mốc điểm</button>
 </div>
 <details class="examInstructions"><summary>Cấu trúc đề và cách tính giờ</summary><p>Mỗi kỳ thi có 10 đề tự luyện và 10 bộ phối lại. Bộ 11–20 dùng lại câu hỏi, bài đọc và âm thanh của đề 1–10. Nguồn được ghi ở mỗi nhóm câu. Đề 3–10 dùng giọng tổng hợp và có một số dạng câu, cấu trúc bài đọc lặp lại. · Bạn có thể làm các kỹ năng theo thứ tự tùy chọn. Đổi kỹ năng trong đề sẽ tạm dừng phần cũ. Chuyển tab trình duyệt vẫn tính giờ. Mỗi kỹ năng bắt đầu khi bạn bấm vào thi. Bài làm gần nhất lưu trong trình duyệt này.</p></details>
 <div class="filters" id="examTabs">${['Tất cả','TOEIC','IELTS','THPT'].map((x,i)=>'<button class="'+(i?'':'active')+'" onclick="desk.examTab('+i+')">'+x+'</button>').join('')}</div><section data-paper="3"><h3>Tiếng Anh THPT theo năm</h3>
 <div class="filters">${schoolPapers.map(p=>`<button onclick="schoolPaper(${p.year},false,true)">${p.year}</button>`).join('')}</div>
 <details><summary>30 đề cụm từ · 5 phút mỗi đề</summary><div class="filters">${typeof flashTopics==='undefined'?'':flashTopics.slice(645,675).map((t,i)=>`<button onclick="schoolPaper(${i+1},true)">${i+1}. ${t.title.slice(10)}</button>`).join('')}</div></details>
 </section><h3 id="examGroup">TOEIC và IELTS</h3>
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
 button.textContent=missing.length?'Còn '+missing.length+' câu trống · Đến câu '+qNumber(missing[0]):'Đã trả lời đủ'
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
 if(b.scene)return '<img class="photo" alt="TOEIC Part 1" src="'+b.scene+'">'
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
 ${sectionMenu(true)}<small id="saving">${storageFailed?'Không lưu được trên máy':tests[examId].name+' · Đồng hồ vẫn chạy khi rời trang'}</small>
 ${b.origin?'<small>Nguồn · '+escapeText(b.origin)+'</small>':''}
 ${si!==3?'<details class="panel answerMap"><summary>Phiếu trả lời · <span id="count"></span></summary><small>Viền vàng là câu đang xem. Nền xanh là câu đã trả lời. Dấu sao là câu cần xem lại.</small><div id="map"></div></details>':'<h3 id="phase"></h3>'}
 ${si<2?'<button class="link" id="examBlank"></button>':''}
 <div class="${(b.body||b.audio)&&si!==2?'split':''}">
 ${(b.body||b.audio)&&si<2&&b.qs.length>1?`<div class="examJump"><button onclick="examAnchor('reading')">${b.audio?'Bài nghe':'Đoạn đọc'} ↑</button><button onclick="examAnchor('answers')">Câu hỏi ↓</button></div>`:''}
 <div class="reading">${stimulus(b,si)}
 ${b.audio?`<div class="panel"><audio controls id="listen" preload="metadata" src="audio/${b.scene?'photo-':''}${b.recording||examId+'-'+j}.mp3" onplay="clearTimeout(autoTimer)" onended="playNext(this)"></audio>${!session.strict&&j<s.blocks.length-1?`<label><input id="auto" type="checkbox" ${session.auto?'checked':''} onchange="clearTimeout(autoTimer);session.auto=this.checked;saveAttempt()"> Tự chuyển nhóm sau ${!isToe(examId)?30:j<31?5:16} giây</label>`:''}</div>`:''}</div>
 <div class="answers">${b.hidden?`<label class="audioMode"><input id="audioOnly" type="checkbox" ${session.audioOnly?'checked':''} onchange="session.audioOnly=this.checked;saveAttempt()"> Chỉ nghe A–${letters[b.qs[0].o.length-1]} (ẩn chữ)</label>`:''}${b.qs.map((q,n)=>{
 const k=b.start+n,v=a[k]||''
 return `<section class="panel" tabindex="-1" id="q${k}"><div class="row"><b>${si<2?'Câu '+qNumber(k):si===2?'Task '+(k+1)+' · ít nhất '+q.min+' từ':'Speaking · Part '+(k+1)}</b>${si<2?`<button class="link" id="flag${k}" onclick="flag(${k})">${session.flags[si+'-'+k]?'★ Đã đánh dấu':'☆ Đánh dấu'}</button>`:''}</div>
 <p lang="en">${q.p}</p>${si===3?voiceControls():''}${si>=2?`<textarea rows="${si===2?15:5}" aria-label="Bài làm" placeholder="${si===2?'Write your answer here…':'Ghi chú riêng…'}" oninput="setAnswer(${k},this.value)" spellcheck="false">${escapeText(v)}</textarea><small id="wc${k}">${wordCount(v)} từ</small>`:q.o.length?q.o.map((opt,x)=>`<label class="choice"><input type="radio" autocomplete="off" name="r${k}" ${v===opt?'checked':''} onchange="setAnswer(${k},current().blocks[session.bi].qs[${n}].o[${x}])"> ${letters[x]}. ${b.hidden?`<span class="spokenOption">${escapeText(opt)}</span>`:opt}</label>`).join(''):`<input aria-label="Câu ${k+1}" autocomplete="off" spellcheck="false" value="${escapeText(v)}" oninput="setAnswer(${k},this.value)">`}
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
 return qs?`<details class="panel"><summary>${si===2?'Task':'Part'} ${b.part} ${si<2?' · Câu '+(b.start+1+(isToe(examId)&&si===1?100:0))+'–'+(b.start+b.qs.length+(isToe(examId)&&si===1?100:0))+' · Đúng '+b.qs.filter((q,n)=>correct(q,a[b.start+n])).length+'/'+b.qs.length:''}</summary>${b.origin?'<p>Nguồn · '+escapeText(b.origin)+'</p>':''}${si<2?resultMarks(b.qs,b.qs.filter((q,n)=>!correct(q,a[b.start+n])),b.start+(isToe(examId)&&si===1?100:0)):''}${stimulus(b,si)}${b.audio?'<audio controls aria-label="Nghe lại nhóm câu" preload="none" src="audio/'+(b.scene?'photo-':'')+(b.recording||examId+'-'+j)+'.mp3"></audio><button class="link audioReturn" onclick="reviewListenLink(this,false)">Xem giải thích ↓</button><article lang="en">'+b.audio.replaceAll('|','\n')+'</article>':''}${qs}</details>`:''
 }).join('')
 visit(examPath()+'/ket-qua/'+s.name.toLowerCase()+(wrongOnly?'/cau-sai':''),'Kết quả · '+tests[examId].name)
 el('review').innerHTML='<h3>'+s.name+'</h3>'+(si<2?`<button class="link" onclick="review(${si},${!wrongOnly})">${wrongOnly?'Hiện tất cả':'Chỉ xem câu sai và bỏ trống'}</button>`:'')+(si<2&&out&&examMisses(si).length?btn('Làm lại câu sai phần này','retryExamMisses('+si+')'):'')+(out||'<p>Không có câu sai.</p>')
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
 return '<details id="sectionBreakdown"><summary>Phân tích từng phần và luyện lại</summary>'+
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
 const paper=schoolPapers.find(p=>p.year===id)
 const topic=vocab&&Number.isInteger(id)&&id>0&&id<=30&&flashTopics[644+id]
 if(vocab?!topic:!paper)return examHome()
 page=6
 const path=(vocab?'/de-cum-tu/':'/thi-thpt/')+id+(original?'/goc':'')
 const title=vocab?topic.title:original?'THPT '+id+' · Mã '+(id>=2025?'1101':'401'):'Luyện thi THPT · '+id
 visit(path,title)
 if(!vocab&&(!schoolKeys[id]||(original&&typeof originalPapers==='undefined')))return render(heading(title)+'<p>Chưa tải được đề luyện. Hãy kiểm tra kết nối rồi thử lại.</p><button onclick="location.reload()">Tải lại đề</button>')
 const storage='lingo:'+path+(vocab||original?'':':practice1')
 let state
 try{state=JSON.parse(localStorage.getItem(storage))}catch{}
 state??={answers:{}}
 const n=vocab?10:id>=2025?40:50,minutes=vocab?5:n+10
 const letters='ABCD'
 const options=topic&&topic.words.map((w,i)=>{
  const choices=[1,4,7].map(d=>topic.words[(i+d)%10].vi)
  choices.splice((id*3+i*7+Math.floor(i/3))%4,0,w.vi)
  return choices
 })
 const key=vocab?options.map((o,i)=>letters[o.indexOf(topic.words[i].vi)]).join(''):original?originalPapers[id].key:schoolKeys[id]
 const save=()=>localStorage.setItem(storage,JSON.stringify(state))
 const redraw=()=>schoolPaper(id,vocab,original)
 const done=state.done,active=state.end&&!done
 const score=Array.from(key).filter((a,i)=>state.answers[i]===a).length
 const source=vocab?'':`<div class="filters"><button class="${original?'active':''}" onclick="schoolPaper(${id},false,true)">Đề gốc</button><button class="${!original?'active':''}" onclick="schoolPaper(${id})">Đề luyện</button></div>
 <small>${original?'Đề gốc dạng chữ · Chọn trực tiếp vào phương án A–D. Điểm theo đáp án tham khảo.':'Câu hỏi và các phương án đã được biên soạn lại theo cấu trúc đề năm '+id+'.'} Hai chế độ lưu bài riêng, chuyển chế độ vẫn tính giờ.</small>`
 const map=!state.end?'':`<details class="sheetMap"><summary>Đi đến câu</summary><div>${Array.from(key,(k,i)=>`<button type="button" data-jump="${i}" class="${done?state.answers[i]===k?'right':'wrong':state.answers[i]?'chosen':''}">${i+1}</button>`).join('')}</div></details>`
 let passage=-1
 const proofs=[]
 const rows=Array.from({length:n},(_,i)=>{
  const a=state.answers[i],correct=key[i],w=topic&&topic.words[i]
  const [q,choices,detail,text]=w?[w.en,options[i],w.example]:original?originalPapers[id].items[i]:thptPractice[id].items[i]
  const note=original?originalPapers[id].items[i][4]:detail
  if(text)passage=i
  if(original?detail&&!detail.includes('blank')&&!text:q.startsWith('^')||q.startsWith('>')||q.startsWith('!'))passage=-1
  if(done&&passage>=0&&!vocab)proofs.push([passage,i,{p:q,a:choices[letters.indexOf(correct)],e:note,gap:i+1,anchor:original?schoolAnchors[(id-2000)*100+i+1]:null}])
  const evidence=done&&original?paperEvidence(q,choices[letters.indexOf(correct)],passage<0?'':originalPapers[id].items[passage][3],i+1):''
  const reviewKey='THPT-'+id+'-'+i
  const solution=choices[letters.indexOf(correct)]
  const reviewNotes=done&&original&&reviewedChoices.has(reviewKey)?answerContext(reviewKey,solution)+choiceReview(reviewKey,solution,choices,choices[letters.indexOf(a)]):''
  const prompt=original?(detail?'<span class="examCue">'+escapeText(detail)+'</span> ':'')+examText(q):w?escapeText(q):schoolPrompt(q,i)
  return `${text?`<article lang="en" class="sheetText" id="text${i}">${schoolReading(text,(original?originalPapers:thptPractice)[id].items,i)}</article>`:''}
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
  el('resetSheet').onclick=()=>{if(confirm('Xóa lượt này và làm lại?')){localStorage.removeItem(storage);redraw()}}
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
