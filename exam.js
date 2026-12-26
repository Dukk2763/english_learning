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
function haltExam(){
 clearInterval(timer);clearTimeout(autoTimer)
}
const isToe=i=>tests[i].sections.length===2
function examHome(){
 page=6
 visit('/thi-thu','Phòng thi thử')
 render(heading('Phòng thi thử')+link('Luyện theo mốc điểm TOEIC và IELTS',"lab('scores')")+`<p>Mỗi kỳ thi có 10 đề tự luyện. Đề 3–10 dùng giọng tổng hợp và có một số dạng câu, cấu trúc bài đọc lặp lại. · Bạn có thể làm các kỹ năng theo thứ tự tùy chọn. Đổi kỹ năng trong đề sẽ tạm dừng phần cũ. Chuyển tab trình duyệt vẫn tính giờ. Mỗi kỹ năng bắt đầu khi bạn bấm vào thi. Bài làm gần nhất lưu trong trình duyệt này.</p>
 <h3>Đề luyện tiếng Anh THPT theo năm</h3>
 <div class="filters">${schoolPapers.map(p=>`<button onclick="schoolPaper(${p.year})">${p.year}</button>`).join('')}</div>
 <details><summary>30 đề cụm từ · 5 phút mỗi đề</summary><div class="filters">${typeof flashTopics==='undefined'?'':flashTopics.slice(645,675).map((t,i)=>`<button onclick="schoolPaper(${i+1},true)">${i+1}. ${t.title.slice(10)}</button>`).join('')}</div></details>
 <h3>TOEIC và IELTS</h3>
 <div class="testgrid">${tests.map((t,i)=>{
 const a=readAttempt(i)
 return `<section class="panel"><small>${isToe(i)?'200 câu · 120 phút':'80 câu + 2 bài viết + 3 phần nói · 163 phút'}</small><h3>${t.name}</h3><p>${t.sections.map(s=>s.name+' '+s.min+'′').join(' · ')}</p>${a?'<b>'+ (a.done?'Đã nộp · '+summary(i,a):'Đang làm · '+t.sections[a.si].name)+'</b>':''}${btn(a?a.done?'Xem lời giải':'Tiếp tục':'Xem hướng dẫn','openExam('+i+')')}</section>`
 }).join('')}</div><section class="panel"><h3>Cách chấm</h3><p>Nghe và đọc chấm theo số câu đúng. TOEIC không quy đổi sang thang 990. IELTS Writing và Speaking có thể tự đánh giá hoặc chọn chấm AI sau khi nộp. Không cấp điểm thi chính thức.</p><p>Đề mô phỏng dùng giọng tổng hợp, ảnh chụp Pexels ở TOEIC Part 1 và cho phép phát lại. Một số dạng bài lặp lại theo mẫu. Có thể ghi âm từng phần Speaking và gửi AI chấm sau khi nộp.</p>${[12,13,14].map(source).join('<br>')}<details><summary>Nguồn ảnh TOEIC · Pexels</summary>${photoLinks.map((u,i)=>'<a target="_blank" rel="noopener" href="'+u+'">Ảnh '+(i+1)+'</a>').join(' · ')}</details></section>`)
}
function openExam(i,fresh=false,part,group){
 page=6;examId=i;session=fresh?null:readAttempt(i)
 if(!session)session={si:0,bi:0,answers:[],flags:{},ratings:{},end:0}
 if(session.done)return report(part,group)
 // Older attempts allowed only sequential submission.
 session.submitted??=Object.fromEntries(Array.from({length:session.si},(_,k)=>[k,true]))
 session.paused??={}
 if(session.end&&session.si!==3&&current().name.toLowerCase()===part&&current().blocks[group-1]){
  session.bi=group-1;saveAttempt()
 }
 if(session.end)return paper()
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
 const body='<div class="sectionChoices">'+sectionChoices()+'</div><small>Đổi kỹ năng sẽ tạm dừng giờ phần hiện tại và giữ bài làm. Phần đã nộp không thể mở lại.</small>'
 return active?'<details class="switchPanel"><summary>Bỏ qua / đổi kỹ năng</summary>'+body+'</details>':'<section class="panel"><b>Chọn kỹ năng làm trước</b>'+body+'</section>'
}
function switchSection(i){
 if(!session||session.done||i===session.si||!tests[examId].sections[i]||session.submitted[i])return
 if(session.end){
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
 render('<div class="quiz">'+back('examHome()','Phòng thi')+heading(tests[examId].name)+sectionMenu()+`<section class="panel"><small>Phần ${session.si+1} trên ${tests[examId].sections.length}</small><h3>${s.name} · ${s.min} phút</h3><p>${[
 'Bấm phát âm thanh tại mỗi nhóm câu. Bạn có thể nghe lại, hoặc chọn tự chuyển nhóm sau khi nghe. Đồng hồ tính từ lúc vào thi. '+(isToe(examId)?'Part 1 chọn mô tả khớp hình. Part 2 chọn lời đáp. Part 3–4 nghe hội thoại và bài nói.':'Nghe bốn đoạn theo thứ tự. Mỗi ô điền một từ hoặc số.'),
 isToe(examId)?'Hoàn thành câu, điền đoạn văn và đọc hiểu. Bạn có thể đánh dấu câu cần xem lại.':'Đọc ba văn bản. Điền đúng một từ từ bài đọc hoặc chọn True, False, Not Given. Không dùng kiến thức ngoài bài.',
 'Viết cả hai bài bằng tiếng Anh. Dành khoảng 20 phút cho Task 1 và 40 phút cho Task 2. Bài thứ hai có trọng số gấp đôi.',
 'Tự trả lời thành tiếng. Phần 1 dài 5 phút. Phần 2 gồm 1 phút chuẩn bị và 2 phút nói. Phần 3 dài 5 phút. Màn hình tự chuyển phần theo đồng hồ. Bấm Ghi âm ở từng phần để lưu lời nói trong tab hiện tại. Chỉ bản ghi cuối mỗi phần được giữ. Không tải lại trang trước khi chấm.'
 ][session.si]}</p>${session.si===0?'<p>Thử loa trước khi thi</p><audio controls preload="none" src="audio/p-30.mp3"></audio>':''}<p>Hết giờ hệ thống tự nộp phần này. Sau khi nộp bạn không thể sửa câu trả lời.</p>${btn((session.paused[session.si]?'Tiếp tục ':'Bắt đầu ')+s.name,'beginSection()')}</section></div>`)
}
function beginSection(){
 if(session.end)return
 const i=session.si,prev=session.paused[i]
 if(session.done||session.submitted[i])return
 if(!prev)session.answers[i]={}
 session.bi=prev?.bi??0
 session.lastQuestion=prev?.question??null
 session.end=Date.now()+(prev?.ms??current().min*60000)
 delete session.paused[i]
 saveAttempt();paper()
 const audio=el('listen')
 if(prev?.time&&audio)audio.currentTime=prev.time
 if(prev?.question!=null)el('q'+prev.question)?.scrollIntoView({block:'start'})
}
function finishSection(timeout=false){
 if(!session.end)return
 const s=current(),n=Object.values(session.answers[session.si]).filter(x=>x.trim()).length
 if(!timeout&&!confirm('Nộp '+s.name+'? '+(session.si===3?'Bạn sẽ kết thúc phần nói.':'Đã trả lời '+n+'/'+s.n+'. Không thể sửa sau khi nộp.')))return
 if(session.si<2){recordExam(examId,session.si,session.answers[session.si]);saveLearning()}
 haltExam();session.end=0;session.bi=0;session.lastQuestion=null
 session.submitted[session.si]=true
 const sections=tests[examId].sections
 const next=sections.map((_,j)=>(session.si+j+1)%sections.length).find(i=>!session.submitted[i])
 session.si=next??sections.length
 if(next==null){
  session.done=true
  learning.history=[dayKey()+' · '+tests[examId].name+' · '+summary(examId,session),...(learning.history||[])].slice(0,50)
  saveLearning()
 }
 saveAttempt()
 if(timeout)alert('Đã hết giờ '+s.name+'. Phần này đã được nộp.')
 session.done?report():ready()
}
function tick(){
 const sec=Math.ceil((session.end-Date.now())/1000)
 if(sec<=0)return finishSection(true)
 if(!el('clock'))return
 el('clock').textContent=formatTime(sec)
 if(session.si===3){
 let k=sec>480?0:sec>300?1:2
 if(k!==session.bi){session.bi=k;saveAttempt();paper();return}
 el('phase').textContent=(k===1&&sec>420?'Chuẩn bị':k===1?'Nói':'Part '+(k+1))+' · '+formatTime(sec-(k===0?480:k===1?sec>420?420:300:0))
 }
}
function setAnswer(k,v){
 if(!session.end)return
 if(Date.now()>=session.end)return tick()
 session.lastQuestion=k;session.answers[session.si][k]=v;saveAttempt()
 if(el('wc'+k))el('wc'+k).textContent=wordCount(v)+' từ'
 if(el('map')){
  el('map').children[k]?.classList.toggle('filled',!!v.trim())
  el('count').textContent=Object.values(session.answers[session.si]).filter(t=>t.trim()).length+'/'+current().n
 }
}
function jump(j,k){
 if(j!==session.bi){session.lastQuestion=k??null;session.bi=j;saveAttempt();paper()}
 if(k!=null){
  const sheet=el('map')?.closest('details')
  if(sheet)sheet.open=false
  el('q'+k)?.scrollIntoView({block:'start'})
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
 return `<button class="${a[k]?.trim()?'filled':''} ${session.bi===j?'selected':''}" onclick="jump(${j},${k})">${session.flags[session.si+'-'+k]?'★':''}${qNumber(k)}</button>`
 }).join('')).join('')
}
function stimulus(b,si){
 if(b.scene)return '<img class="photo" alt="TOEIC Part 1" src="'+b.scene+'">'
 if(si===2&&b.body)return '<table>'+b.body.split('\n').map(row=>'<tr>'+row.split('|').map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>'
 return b.body?'<article>'+escapeText(b.body)+'</article>':''
}
function playNext(player){
 clearTimeout(autoTimer)
 if(!el('auto')?.checked)return
 autoTimer=setTimeout(()=>{
 if(!el('auto')?.checked||!player.ended||session.bi+1>=current().blocks.length)return
 jump(session.bi+1);el('listen')?.play().catch(()=>{})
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
 ${si!==3?'<details class="panel"><summary>Phiếu trả lời · <span id="count"></span></summary><div id="map"></div></details>':'<h3 id="phase"></h3>'}
 <div class="${(b.body||b.audio)&&si!==2?'split':''}">
 ${(b.body||b.audio)&&si<2&&b.qs.length>1?`<div class="examJump"><button onclick="examAnchor('reading')">${b.audio?'Bài nghe':'Đoạn đọc'} ↑</button><button onclick="examAnchor('answers')">Câu hỏi ↓</button></div>`:''}
 <div class="reading">${stimulus(b,si)}
 ${b.audio?`<div class="panel"><audio controls id="listen" preload="metadata" src="audio/${b.scene?'photo-':''}${b.recording||examId+'-'+j}.mp3" onplay="clearTimeout(autoTimer)" onended="playNext(this)"></audio>${j<s.blocks.length-1?`<label><input id="auto" type="checkbox" ${session.auto?'checked':''} onchange="clearTimeout(autoTimer);session.auto=this.checked;saveAttempt()"> Tự chuyển nhóm sau ${!isToe(examId)?30:j<31?5:16} giây</label>`:''}</div>`:''}</div>
 <div class="answers">${b.hidden?`<label class="audioMode"><input id="audioOnly" type="checkbox" ${session.audioOnly?'checked':''} onchange="session.audioOnly=this.checked;saveAttempt()"> Chỉ nghe A–${letters[b.qs[0].o.length-1]} (ẩn chữ)</label>`:''}${b.qs.map((q,n)=>{
 const k=b.start+n,v=a[k]||''
 return `<section class="panel" id="q${k}"><div class="row"><b>${si<2?'Câu '+qNumber(k):si===2?'Task '+(k+1)+' · ít nhất '+q.min+' từ':'Speaking · Part '+(k+1)}</b>${si<2?`<button class="link" id="flag${k}" onclick="flag(${k})">${session.flags[si+'-'+k]?'★ Đã đánh dấu':'☆ Đánh dấu'}</button>`:''}</div>
 <p lang="en">${q.p}</p>${si===3?voiceControls():''}${si>=2?`<textarea rows="${si===2?15:5}" aria-label="Bài làm" placeholder="${si===2?'Write your answer here…':'Ghi chú riêng…'}" oninput="setAnswer(${k},this.value)" spellcheck="false">${escapeText(v)}</textarea><small id="wc${k}">${wordCount(v)} từ</small>`:q.o.length?q.o.map((opt,x)=>`<label class="choice"><input type="radio" name="r${k}" ${v===opt?'checked':''} onchange="setAnswer(${k},current().blocks[session.bi].qs[${n}].o[${x}])"> ${letters[x]}. ${b.hidden?`<span class="spokenOption">${escapeText(opt)}</span>`:opt}</label>`).join(''):`<input aria-label="Câu ${k+1}" autocomplete="off" spellcheck="false" value="${escapeText(v)}" oninput="setAnswer(${k},this.value)">`}</section>`
 }).join('')}</div></div>
 ${si===3?'':`<div class="row">${j?link('Quay lại','jump('+(j-1)+')'):'<span></span>'}<small>Nhóm ${j+1}/${s.blocks.length}</small>${j+1<s.blocks.length?btn('Tiếp theo','jump('+(j+1)+')'):btn('Nộp '+s.name,'finishSection()')}</div>`}`)
 updateMap();timer=setInterval(tick,500);tick()
}
function correct(q,v){
 const normal=t=>String(t??'').trim().toLowerCase().replace(/^(\d{1,2}):(\d\d)$/,'$1.$2').replace(/^0(\d\.)/,'$1').replace(/^color$/,'colour')
 let a=normal(q.a),x=normal(v)
 return x===a||(!q.o.length&&({'six':'6','seven':'7','6':'six','7':'seven','11':'eleven','3.45':'15.45','6.30':'18.30','email':'e-mail','80':'eighty','50':'fifty','20':'twenty','40':'forty','17':'seventeen','12':'twelve','14':'fourteen','35':'thirty-five'})[a]===x)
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
function review(si,wrongOnly=false){
 examCoach(si)
 const s=tests[examId].sections[si],a=session.answers[si]
 let out=s.blocks.map((b,j)=>{
 const qs=b.qs.map((q,n)=>{
 let k=b.start+n,v=a[k]||'',ok=correct(q,v)
 if(wrongOnly&&ok)return ''
 return `<div class="review ${si>=2?'':ok?'good':'bad'}"><b>${si<2?(ok?'✓ Đúng · ':'✗ Sai · '):''}${si<2?'Câu '+(k+1+(isToe(examId)&&si===1?100:0)):si===2?'Task '+(k+1):'Part '+(k+1)} · ${q.p}</b><p>${si<2?'Bạn chọn':si===2?'Bài viết ('+wordCount(v)+' từ)':'Ghi chú'} — ${escapeText(v)||'Để trống'}</p>${si<2?'<b class="answerRight">Đáp án · '+(q.o.length?letters[q.o.indexOf(q.a)]+'. ':'')+q.a+'</b>':''}<p>${q.e}</p></div>`
 }).join('')
 return qs?`<details class="panel"><summary>${si===2?'Task':'Part'} ${b.part} ${si<2?' · Câu '+(b.start+1+(isToe(examId)&&si===1?100:0))+'–'+(b.start+b.qs.length+(isToe(examId)&&si===1?100:0))+' · Đúng '+b.qs.filter((q,n)=>correct(q,a[b.start+n])).length+'/'+b.qs.length:''}</summary>${si<2?resultMarks(b.qs,b.qs.filter((q,n)=>!correct(q,a[b.start+n])),b.start+(isToe(examId)&&si===1?100:0)):''}${stimulus(b,si)}${b.audio?'<audio controls preload="none" src="audio/'+(b.scene?'photo-':'')+(b.recording||examId+'-'+j)+'.mp3"></audio><article>'+b.audio.replaceAll('|','\n')+'</article>':''}${qs}</details>`:''
 }).join('')
 visit(examPath()+'/ket-qua/'+s.name.toLowerCase()+(wrongOnly?'/cau-sai':''),'Kết quả · '+tests[examId].name)
 el('review').innerHTML='<h3>'+s.name+'</h3>'+(si<2?`<button class="link" onclick="review(${si},${!wrongOnly})">${wrongOnly?'Hiện tất cả':'Chỉ xem câu sai và bỏ trống'}</button>`:'')+(si<2&&out&&examMisses(si).length?btn('Làm lại câu sai phần này','retryExamMisses('+si+')'):'')+(out||'<p>Không có câu sai.</p>')
}
function report(part,group){
 const t=tests[examId]
 render(back('examHome()','Phòng thi')+heading('Kết quả · '+t.name)+`<div class="panel"><h3>${summary(examId,session)}</h3><small>Điểm thô · Đúng 1 điểm mỗi câu, không trừ điểm sai</small>${typeof scoreDetails==='function'?scoreDetails(examId,session)+(isToe(examId)?'':bandTool()):''}${!isToe(examId)?'<details><summary>Mốc điểm IELTS tham khảo</summary><table><tr><td>Band</td><td>5</td><td>6</td><td>7</td><td>8</td></tr><tr><td>Listening</td><td>16</td><td>23</td><td>30</td><td>35</td></tr><tr><td>Academic Reading</td><td>15</td><td>23</td><td>30</td><td>35</td></tr></table><p>Số câu đúng trung bình trên 40 câu theo '+source(14)+'. Ngưỡng thay đổi theo từng đề. Đề mô phỏng chưa được hiệu chuẩn nên chỉ dùng để tham khảo.</p></details>':''}</div>
 ${!isToe(examId)?[0,1,2].map(rubric).join('')+'<b id="rating"></b>':''}
 ${examMisses().length?btn('Làm lại câu sai và bỏ trống ('+examMisses().length+')','retryExamMisses()'):''}
 <div class="filters">${t.sections.map((s,i)=>`<button onclick="review(${i})">Giải thích · ${s.name}</button>`).join('')}</div><div id="combinedAI"></div><div id="examCoach"></div><div id="review"></div>
 ${btn('Thi lại','retryExam()')}`)
 if(!isToe(examId)){ratings();combinedAI()}
 review(!part&&!isToe(examId)?2:Math.max(0,t.sections.findIndex(s=>s.name.toLowerCase()===part)),group==="cau-sai")
}
function retryExam(){
 if(confirm('Lần thi mới sẽ thay kết quả cũ khi bạn bắt đầu. Tiếp tục?'))openExam(examId,true)
}

const schoolPapers=[
 {
  "year": 2026,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-2026-mon-anh-ma-de-1101-c28a89937.html",
  "pages": [
   "https://cdn.tuyensinh247.com/picture/2026/0612/de-thi-tot-nghiep-thpt-2026-mon-anh-ma-1101-1-result_2.png",
   "https://cdn.tuyensinh247.com/picture/2026/0612/de-thi-tot-nghiep-thpt-2026-mon-anh-ma-1101-2-result_2.png",
   "https://cdn.tuyensinh247.com/picture/2026/0612/de-thi-tot-nghiep-thpt-2026-mon-anh-ma-1101-3-result_2.png",
   "https://cdn.tuyensinh247.com/picture/2026/0612/de-thi-tot-nghiep-thpt-2026-mon-anh-ma-1101-4-result_2.png"
  ]
 },
 {
  "year": 2025,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-2025-mon-anh-ma-de-01-c28a86265.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2025/0627/de-anh-thpt-de-1101-1-result.jpg",
   "https://images.tuyensinh247.com/picture/2025/0627/de-anh-thpt-de-1101-2-result.jpg",
   "https://images.tuyensinh247.com/picture/2025/0627/de-anh-thpt-de-1101-3-result.jpg",
   "https://images.tuyensinh247.com/picture/2025/0627/de-anh-thpt-de-1101-4-result.jpg"
  ]
 },
 {
  "year": 2024,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-mon-anh-2024-ma-de-401-c28a82071.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2024/0628/de-thi-tn-thpt-mon-anh-ma-de-401-1-result.jpg",
   "https://images.tuyensinh247.com/picture/2024/0628/de-thi-tn-thpt-mon-anh-ma-de-401-2-result.jpg",
   "https://images.tuyensinh247.com/picture/2024/0628/de-thi-tn-thpt-mon-anh-ma-de-401-3-result.jpg",
   "https://images.tuyensinh247.com/picture/2024/0628/de-thi-tn-thpt-mon-anh-ma-de-401-4-result.jpg"
  ]
 },
 {
  "year": 2023,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-2023-mon-anh-ma-de-401-c28a76855.html",
  "pages": [
   "https://cdn.tuyensinh247.com/picture/2023/0629/de-tot-nghiep-2023-mon-anh-401-1-result.jpg",
   "https://cdn.tuyensinh247.com/picture/2023/0629/de-tot-nghiep-2023-mon-anh-401-2-result.jpg",
   "https://cdn.tuyensinh247.com/picture/2023/0629/de-tot-nghiep-2023-mon-anh-401-3-result.jpg",
   "https://cdn.tuyensinh247.com/picture/2023/0629/de-tot-nghiep-2023-mon-anh-401-4-result.jpg"
  ]
 },
 {
  "year": 2022,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-mon-anh-tot-nghiep-thpt-2022-ma-de-401-c28a71152.html",
  "pages": [
   "https://cdn.tuyensinh247.com/picture/2022/0708/de-thi-tot-nghiep-thpt-2022-mon-anh-ma-de-401-1-result_1.jpg",
   "https://cdn.tuyensinh247.com/picture/2022/0708/de-thi-tot-nghiep-thpt-2022-mon-anh-ma-de-401-2-result_1.jpg",
   "https://cdn.tuyensinh247.com/picture/2022/0708/de-thi-tot-nghiep-thpt-2022-mon-anh-ma-de-401-3-result_1.jpg",
   "https://cdn.tuyensinh247.com/picture/2022/0708/de-thi-tot-nghiep-thpt-2022-mon-anh-ma-de-401-4-result_1.jpg"
  ]
 },
 {
  "year": 2021,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-mon-anh-2021-ma-de-401-c28a63918.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2021/0708/de-thi-tot-nghiep-mon-anh-401-2021-result.jpg",
   "https://images.tuyensinh247.com/picture/2021/0709/de-thi-tot-nghiep-thpt-2021-mon-anh-ma-401-2-result.jpg",
   "https://images.tuyensinh247.com/picture/2021/0709/de-thi-tot-nghiep-thpt-2021-mon-anh-ma-401-3-result.jpg",
   "https://images.tuyensinh247.com/picture/2021/0709/de-thi-tot-nghiep-thpt-2021-mon-anh-ma-401-4-result.jpg"
  ]
 },
 {
  "year": 2020,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-tot-nghiep-thpt-nam-2020-mon-anh-ma-de-401-c28a52819.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2020/0810/de-thi-tot-nghiep-thpt-mon-anh-401.jpg",
   "https://images.tuyensinh247.com/picture/2020/0810/de-thi-tot-nghiep-thpt-mon-anh-401jpg-2-result.jpg",
   "https://images.tuyensinh247.com/picture/2020/0810/de-thi-tot-nghiep-thpt-mon-anh-401jpg-3-result.jpg",
   "https://images.tuyensinh247.com/picture/2020/0810/de-thi-tot-nghiep-thpt-mon-anh-401jpg-4-result.jpg",
   "https://images.tuyensinh247.com/picture/2020/0810/de-thi-tot-nghiep-thpt-mon-anh-401jpg-5.jpg"
  ]
 },
 {
  "year": 2019,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-thptqg-mon-anh-ma-de-401-nam-2019-c28a45946.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2019/0626/401-de-anh-trang-1-result.jpg",
   "https://images.tuyensinh247.com/picture/2019/0626/401-de-anh-trang-2-result.jpg",
   "https://images.tuyensinh247.com/picture/2019/0626/401-de-anh-trang-3-result.jpg",
   "https://images.tuyensinh247.com/picture/2019/0626/401-de-anh-trang-4-result.jpg",
   "https://images.tuyensinh247.com/picture/2019/0626/401-de-anh-trang-5-result.jpg"
  ]
 },
 {
  "year": 2018,
  "src": "https://thi.tuyensinh247.com/dap-an-de-thi-thpt-quoc-gia-2018-mon-anh-ma-de-1-c28a39572.html",
  "pages": [
   "https://images.tuyensinh247.com/picture/2018/0626/1-result_5.jpg",
   "https://images.tuyensinh247.com/picture/2018/0626/2-result_5.jpg",
   "https://images.tuyensinh247.com/picture/2018/0626/3-result_4.jpg",
   "https://images.tuyensinh247.com/picture/2018/0626/4-result_4.jpg",
   "https://images.tuyensinh247.com/picture/2018/0626/5-result_1.jpg"
  ]
 },
 {
  "year": 2017,
  "src": "https://thi.tuyensinh247.com/de-thi-thpt-quoc-gia-mon-anh-nam-2017-c28a35215.html",
  "pages": []
 }
]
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
function schoolPaper(id,vocab=false){
 const paper=schoolPapers.find(p=>p.year===id)
 const topic=vocab&&Number.isInteger(id)&&id>0&&id<=30&&flashTopics[644+id]
 if(vocab?!topic:!paper)return examHome()
 page=6
 const path=(vocab?'/de-cum-tu/':'/thi-thpt/')+id
 const title=vocab?topic.title:'Luyện thi THPT · '+id
 visit(path,title)
 if(!vocab&&!schoolKeys[id])return render(heading(title)+'<p>Chưa tải được đề luyện. Hãy kiểm tra kết nối rồi thử lại.</p><button onclick="location.reload()">Tải lại đề</button>')
 const storage='lingo:'+path+(vocab?'':':practice1')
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
 const key=vocab?options.map((o,i)=>letters[o.indexOf(topic.words[i].vi)]).join(''):schoolKeys[id]
 const save=()=>localStorage.setItem(storage,JSON.stringify(state))
 const redraw=()=>schoolPaper(id,vocab)
 const done=state.done,active=state.end&&!done
 const score=Array.from(key).filter((a,i)=>state.answers[i]===a).length
 const source=vocab?'':`<p>Đề luyện biên soạn theo cấu trúc năm ${id}, có điều chỉnh câu hỏi và phương án. <a href="${paper.src}" target="_blank" rel="noopener">Đối chiếu đề gốc ↗</a></p>`
 const map=vocab||!state.end?'':`<details class="sheetMap"><summary>Đi đến câu</summary><div>${Array.from(key,(k,i)=>`<button type="button" data-jump="${i}" class="${done?state.answers[i]===k?'right':'wrong':state.answers[i]?'chosen':''}">${i+1}</button>`).join('')}</div></details>`
 let passage=-1
 const rows=Array.from({length:n},(_,i)=>{
  const a=state.answers[i],correct=key[i],w=topic&&topic.words[i]
  const [q,choices,note,text]=w?[w.en,options[i],w.example]:thptPractice[id].items[i]
  if(text)passage=i
  if(q.startsWith('^')||q.startsWith('>')||q.startsWith('!'))passage=-1
  return `${text?`<article lang="en" class="sheetText" id="text${i}">${escapeText(text)}</article>`:''}
  <div id="item${i}" class="sheetRow long" role="group" aria-label="Câu ${i+1}">
  ${passage>=0&&passage!==i?`<button class="link textJump" onclick="el('text${passage}').scrollIntoView()">↑ Đoạn văn</button>`:''}
  <b lang="en">${i+1}. ${w?escapeText(q):schoolPrompt(q,i)}</b>
  ${choices.map((o,j)=>{
   const l=letters[j]
   const style=done&&l===correct?'right':l===a?done?'wrong':'chosen':''
   return `<button lang="en" data-row="${i}" aria-pressed="${l===a}" value="${l}" ${done?'disabled':''} class="${style}">${l}. ${escapeText(o)}</button>`
  }).join('')}
  ${done?`<div class="sheetNote"><b>${a===correct?'✓ Đúng':a?'✗ Sai · Bạn chọn '+a:'Bỏ trống'} · Đáp án ${correct}</b><br>${escapeText(note)}</div>`:''}</div>`
 }).join('')
 render(link('← Phòng thi thử','examHome()')+heading(title)+
 `<p>${n} câu · ${minutes} phút · Chấm tự động. Đồng hồ vẫn chạy khi rời trang.</p>
 ${active?`<section class="timerbar"><b id="answered"></b>${map}<strong id="clock"></strong><button id="submitSheet">Nộp bài</button></section>`:''}
 ${done?`<h3>${score}/${n} đúng · ${(10*score/n).toFixed(2)}/10</h3>${map}<button id="resetSheet">Làm lại</button>`:''}
 ${active?'':source}${state.end?'<section id="answerSheet">'+rows+'</section>':'<button class="primary" id="startSheet">Bắt đầu làm bài</button>'}`)
 const jump=main.querySelector('.sheetMap')
 if(jump)jump.onclick=e=>{
  const i=e.target.dataset.jump
  if(i!=null){jump.open=false;el('item'+i).scrollIntoView()}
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
  el('submitSheet').onclick=()=>{if(confirm('Nộp bài ngay?'))finish()}
  el('answerSheet').onclick=e=>{
   const b=e.target.closest('button[data-row]')
   if(!b||!tickSheet())return
   state.answers[b.dataset.row]=b.value
   if(jump)jump.querySelector('[data-jump="'+b.dataset.row+'"]').className='chosen'
   for(const opt of b.parentElement.querySelectorAll('button[data-row]')){
    opt.classList.toggle('chosen',opt===b)
    opt.setAttribute('aria-pressed',opt===b)
   }
   save();tickSheet()
  }
  timer=setInterval(tickSheet,500);tickSheet()
 }
}
