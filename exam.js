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
 <div class="filters" id="examTabs">${['Tất cả','TOEIC','IELTS','THPT'].map((x,i)=>'<button class="'+(i?'':'active')+'" onclick="desk.examTab('+i+')">'+x+'</button>').join('')}</div><section data-paper="3"><h3>Đề THPT độc lập</h3><div class="filters">${Object.entries(independentSheets).map(([code,p])=>`<button onclick="schoolPaper(${code})">${p.name} · 40 câu</button>`).join('')}</div><h3>Tiếng Anh THPT theo năm</h3>
 <div class="filters">${schoolPapers.map(p=>`<button onclick="schoolPaper(${p.year},false,true)">${p.year}</button>`).join('')}</div>
 <details><summary>30 đề cụm từ · 5 phút mỗi đề</summary><div class="filters">${typeof flashTopics==='undefined'?'':flashTopics.slice(645,675).map((t,i)=>`<button onclick="schoolPaper(${i+1},true)">${i+1}. ${t.title.slice(10)}</button>`).join('')}</div></details>
 </section><h3 id="examGroup">TOEIC và IELTS</h3>
 <div class="filters"><button data-extra-course="1" onclick="extraPaper(0)">TOEIC Part 7 · 20 câu mới</button><button data-extra-course="2" onclick="extraPaper(1)">IELTS Reading · 13 câu mới</button></div>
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
const independentSheets={9002:{name:'THPT · Đề độc lập 02',key:'CAABBDAADCDBDADADCDBDCACDBCBBAABBCCDCABC',items:[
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
 try{state=JSON.parse(localStorage.getItem(storage))}catch{}
 state??={answers:{}}
 const n=vocab?10:id>=2025?40:50,minutes=vocab?5:n+10
 const letters='ABCD'
 const options=topic&&topic.words.map((w,i)=>{
  const choices=[1,4,7].map(d=>topic.words[(i+d)%10].vi)
  choices.splice((id*3+i*7+Math.floor(i/3))%4,0,w.vi)
  return choices
 })
 const key=vocab?options.map((o,i)=>letters[o.indexOf(topic.words[i].vi)]).join(''):original?originalPapers[id].key:independent?independent.key:schoolKeys[id]
 const save=()=>localStorage.setItem(storage,JSON.stringify(state))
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
const schoolTerms=[[["fishing village","làng chài"],["harbour master","người quản lý cảng"],["high tide","thời điểm nước triều lên cao nhất"],["objections","ý kiến phản đối"],["predictions","dự báo"],["residents","cư dân"],["exchanged news","trao đổi tin tức"],["slippery paths","lối đi trơn trượt"],["filed a report","gửi báo cáo"],["trial","đợt thử nghiệm"],["bench","ghế dài"],["on display","được trưng bày công khai"],["loose handrail","tay vịn bị lỏng"],["side by side","song song với nhau"],["survey","cuộc khảo sát"],["rely on","dựa vào"],["waterfront","khu vực ven bờ"],["faulty","bị hỏng"],["ambition","mục tiêu muốn đạt được"],["in silence","trong im lặng"]],[["extended the service","kéo dài giờ hoạt động của tuyến xe"],["community garden","vườn cộng đồng"],["flats","căn hộ"],["barely enough time","chỉ vừa đủ thời gian"],["gave up their plots","từ bỏ phần đất trồng của mình"],["swapping seeds","trao đổi hạt giống"],["weekly supper","bữa tối hằng tuần"],["operating costs","chi phí vận hành"],["attendance records","sổ theo dõi số người tham gia"],["households","hộ gia đình"],["share the expense","chia sẻ chi phí"],["pedestrians","người đi bộ"],["cast its entire shadow","đổ toàn bộ bóng"],["pavement","vỉa hè"],["in pairs","theo cặp"],["direct sunlight","ánh nắng trực tiếp"],["exposed stretches","những đoạn đường không được che nắng"],["detour","đường vòng"],["urged caution","khuyên nên thận trọng"],["permanent ranking","bảng xếp hạng cố định"]]]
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
].map((sheet,id)=>{
 const questions=[]
 let lines,title
 for(const line of sheet.text.split('\n')){
  if(line.startsWith('@')){title=line.slice(1);lines=[]}
  else if(line.startsWith('?')){
   const [p,opts,n,e]=line.slice(1).split('|'),o=opts.split('/')
   const a=o[0]
   if(o.includes('Not Given'))o.splice(0,o.length,'True','False','Not Given')
   else if(o.length===7)o.sort()
   else if(o.length>1)o.unshift(...o.splice(-(questions.length*7+Math.floor(questions.length/3))%4))
   questions.push({p,o:o.length===1?[]:o,a,e,lines,title,n:+n-1})
  }else lines.push(line)
 }
 return {...sheet,id,questions,terms:sheet.words.split('\n').map(x=>x.split('|'))}
})
function extraPaper(id){
 const sheet=lingoIndependentReading[id],qs=sheet.questions
 const runs=desk.data.readingRuns??={}
 const state=runs[id]
 clearInterval(desk.timer)
 const title=sheet.name+' · Đề độc lập 01'
 const back=()=>{desk.dialog.close();examHome()}
 const intro=()=>{
  desk.modal(title,'<p>'+qs.length+' câu · '+sheet.minutes+' phút. Đồng hồ vẫn chạy khi rời bài. Bạn có thể đổi đáp án trước khi nộp.</p><p>'+(id?'Đọc các đoạn A–G. Với Not Given, chọn khi bài thiếu thông tin để kết luận. Các câu điền chỉ dùng một từ trong bài.':'Đọc 5 nhóm tài liệu. Một số câu cần kết hợp thông tin từ nhiều tài liệu.')+'</p><button id="extraStart">Bắt đầu làm bài</button>')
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
   const item={p:q.p,a:q.a,o:q.o,e:q.e,body:q.lines.join('\n'),course:sheet.course,skill:'Đọc hiểu',originQuiz:title}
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
 '<article lang="en"><b>'+safe(q.title)+'</b>'+q.lines.map((line,k)=>'<p id="extraLine'+k+'">'+(same&&k===q.n?'<mark>'+safe(line)+'</mark>':safe(line))+'</p>').join('')+'</article>'+
 '<section id="extraPrompt" style="scroll-margin-top:110px"><b>'+safe(q.p)+'</b>'+
 (q.o.length?q.o.map((v,j)=>'<label class="item" style="display:block;padding:12px"><input type="radio" name="extraOption" value="'+j+'" '+(ans[i]===v?'checked':'')+' '+(state.done?'disabled':'')+'> '+safe(v)+'</label>').join(''):'<input id="extraInput" aria-label="Một từ" autocomplete="off" spellcheck="false" '+(state.done?'readonly':'')+'>')+
 (state.done?'<p><b class="'+(ok(i)?'answerRight':'answerWrong')+'">'+(ok(i)?'✓ Đúng':'✗ '+safe(ans[i]||'Bỏ trống'))+' · '+safe(q.a)+'</b></p><p>'+safe(q.e)+'</p><button id="extraProof">'+(same?'Xem dẫn chứng':'Đọc lại ngữ cảnh')+'</button>':'')+controls+'</section>'+
 (state.done?(score<qs.length?'<button id="retryReading">Ôn câu sai và bỏ trống</button>':'')+vocabulary:'')+'<button class="link" id="extraBack">Phòng thi</button>')
 const jump=()=>el('extraPrompt').scrollIntoView({block:'start'})
 const go=j=>{state.index=j;desk.save();extraPaper(id);if(qs[j].lines===q.lines)jump()}
 el('extraBack').onclick=back
 el('extraJump').onclick=jump
 el('extraMap').onclick=()=>el('extraNumbers').hidden=!el('extraNumbers').hidden
 el('extraNumbers').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.go))
 el('extraPrev').onclick=()=>go(i-1)
 el('extraNext').onclick=()=>go(i+1)
 if(el('extraInput'))el('extraInput').value=ans[i]||''
 if(state.done){
  const menu='<button onclick="extraPaper('+id+')">Về kết quả đọc</button>'
  if(el('retryReading'))el('retryReading').onclick=()=>{
   const missed=qs.filter((q,j)=>!ok(j)).map(q=>({p:q.p,a:q.a,o:q.o,e:q.e,body:q.lines.join('\n'),course:sheet.course,skill:'Đọc hiểu',originQuiz:title}))
   desk.quiz(missed,0,title,menu)
  }
  el('extraTerms').onclick=()=>{
   const items=sheet.terms.map(([en,vi])=>{
    const sentence=qs.flatMap(x=>x.lines).find(x=>x.toLowerCase().includes(en.toLowerCase()))||''
    const others=desk.shuffle(sheet.terms.filter(x=>x[1]!==vi)).slice(0,3).map(x=>x[1])
    return {p:'Chọn nghĩa của “'+en+'” trong bài.',a:vi,o:desk.shuffle([vi,...others]),body:sentence,e:en+' — '+vi,course:sheet.course,skill:'Từ vựng'}
   })
   desk.quiz(desk.shuffle(items),0,title+' · Từ vựng',menu)
  }
  el('extraProof').onclick=()=>el('extraLine'+q.n).scrollIntoView({block:'center'})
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
