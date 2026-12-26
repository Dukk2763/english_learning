const el=id=>document.getElementById(id)
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wordCount=s=>s.trim()?s.trim().split(/\s+/).length:0
const formatTime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
function practicePage(c=0,type='Ngữ pháp'){
 page=5
 visit('/luyen-tap/'+slugs[c]+'/'+skills[types.indexOf(type)],type+' · '+names[c])
 const items=study.filter(l=>l.course===c&&l.type===type)
 render(heading('Lý thuyết và luyện tập',link('Nghe chép chính tả','dictHome('+c+')'))+`<div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="practicePage(${i},'${type}')">${n}</button>`).join('')}</div><div class="filters">${['Ngữ pháp','Nghe','Đọc hiểu'].map(n=>`<button class="${type===n?'active':''}" onclick="practicePage(${c},'${n}')">${n}</button>`).join('')}</div><div class="studyNav">${link('Nghe, đọc và viết theo đề','skillsHome('+c+')')}</div>${link('Luyện theo mốc điểm TOEIC và IELTS',"lab('scores',preferredBand("+c+"))")}<p>${items.length} bài · ${items.reduce((a,l)=>a+l.qs.length,0)} câu · Bấm vào tên bài để xem hướng dẫn.</p>`+items.map((l,i)=>`<details class="panel"><summary>${i+1}. ${l.title} <small>${done(l.id)?'Tốt nhất '+scores[l.id]+'/4':'4 câu'}</small></summary><p>${l.tip}</p>${theoryCard(l)}${type==='Ngữ pháp'?'<blockquote>'+l.qs[0].p.replace('___','<b>'+l.qs[0].a+'</b>')+'</blockquote>':''}${btn('Luyện tập','intro('+l.id+')')}</details>`).join(''))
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
 render(heading('Phòng thi thử')+link('Luyện theo mốc điểm TOEIC và IELTS',"lab('scores')")+`<p>Mỗi kỳ thi có 10 đề tự luyện. Đề 3–10 dùng giọng tổng hợp và có một số dạng câu, cấu trúc bài đọc lặp lại. · Đồng hồ chạy cả khi chuyển tab. Mỗi kỹ năng bắt đầu khi bạn bấm vào thi. Bài làm gần nhất lưu trong trình duyệt này.</p>
 <div class="testgrid">${tests.map((t,i)=>{
 const a=readAttempt(i)
 return `<section class="panel"><small>${isToe(i)?'200 câu · 120 phút':'80 câu + 2 bài viết + 3 phần nói · 163 phút'}</small><h3>${t.name}</h3><p>${t.sections.map(s=>s.name+' '+s.min+'′').join(' · ')}</p>${a?'<b>'+ (a.done?'Đã nộp · '+summary(i,a):'Đang làm · '+t.sections[a.si].name)+'</b>':''}${btn(a?a.done?'Xem lời giải':'Tiếp tục':'Xem hướng dẫn','openExam('+i+')')}</section>`
 }).join('')}</div><section class="panel"><h3>Cách chấm</h3><p>Nghe và đọc chấm theo số câu đúng. TOEIC không quy đổi sang thang 990. IELTS Writing và Speaking có thể tự đánh giá hoặc chọn chấm AI sau khi nộp. Không cấp điểm thi chính thức.</p><p>Đề mô phỏng dùng giọng tổng hợp, ảnh chụp Pexels ở TOEIC Part 1 và cho phép phát lại. Một số dạng bài lặp lại theo mẫu. Có thể ghi âm từng phần Speaking và gửi AI chấm sau khi nộp.</p>${[12,13,14].map(source).join('<br>')}<details><summary>Nguồn ảnh TOEIC · Pexels</summary>${photoLinks.map((u,i)=>'<a target="_blank" rel="noopener" href="'+u+'">Ảnh '+(i+1)+'</a>').join(' · ')}</details></section>`)
}
function openExam(i,fresh=false,part,group){
 page=6;examId=i;session=fresh?null:readAttempt(i)
 if(!session)session={si:0,bi:0,answers:[],flags:{},ratings:{},end:0}
 if(session.done)return report(part,group)
 if(session.end&&session.si!==3&&current().name.toLowerCase()===part&&current().blocks[group-1]){
  session.bi=group-1;saveAttempt()
 }
 if(session.end)return paper()
 ready()
}
const current=()=>tests[examId].sections[session.si]
function ready(){
 visit(examPath()+'/huong-dan',tests[examId].name)
 const s=current()
 render('<div class="quiz">'+back('examHome()','Phòng thi')+heading(tests[examId].name)+`<section class="panel"><small>Phần ${session.si+1} trên ${tests[examId].sections.length}</small><h3>${s.name} · ${s.min} phút</h3><p>${[
 'Bấm phát âm thanh tại mỗi nhóm câu. Bạn có thể nghe lại, hoặc chọn tự chuyển nhóm sau khi nghe. Đồng hồ tính từ lúc vào thi. '+(isToe(examId)?'Part 1 chọn mô tả khớp hình. Part 2 chọn lời đáp. Part 3–4 nghe hội thoại và bài nói.':'Nghe bốn đoạn theo thứ tự. Mỗi ô điền một từ hoặc số.'),
 isToe(examId)?'Hoàn thành câu, điền đoạn văn và đọc hiểu. Bạn có thể đánh dấu câu cần xem lại.':'Đọc ba văn bản. Điền đúng một từ từ bài đọc hoặc chọn True, False, Not Given. Không dùng kiến thức ngoài bài.',
 'Viết cả hai bài bằng tiếng Anh. Dành khoảng 20 phút cho Task 1 và 40 phút cho Task 2. Bài thứ hai có trọng số gấp đôi.',
 'Tự trả lời thành tiếng. Phần 1 dài 5 phút. Phần 2 gồm 1 phút chuẩn bị và 2 phút nói. Phần 3 dài 5 phút. Màn hình tự chuyển phần theo đồng hồ. Bấm Ghi âm ở từng phần để lưu lời nói trong tab hiện tại. Chỉ bản ghi cuối mỗi phần được giữ. Không tải lại trang trước khi chấm.'
 ][session.si]}</p>${session.si===0?'<p>Thử loa trước khi thi</p><audio controls preload="none" src="audio/p-30.mp3"></audio>':''}<p>Hết giờ hệ thống tự nộp phần này. Sau khi nộp bạn không thể sửa câu trả lời.</p>${btn('Bắt đầu '+s.name,'beginSection()')}</section></div>`)
}
function beginSection(){
 if(session.end)return
 session.answers[session.si]={};session.bi=0;session.end=Date.now()+current().min*60000;saveAttempt();paper()
}
function finishSection(timeout=false){
 if(!session.end)return
 const s=current(),n=Object.values(session.answers[session.si]).filter(x=>x.trim()).length
 if(!timeout&&!confirm('Nộp '+s.name+'? '+(session.si===3?'Bạn sẽ kết thúc phần nói.':'Đã trả lời '+n+'/'+s.n+'. Không thể sửa sau khi nộp.')))return
 if(session.si<2){recordExam(examId,session.si,session.answers[session.si]);saveLearning()}
 haltExam();session.end=0;session.si++;session.bi=0
 if(session.si===tests[examId].sections.length){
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
 session.answers[session.si][k]=v;saveAttempt()
 if(el('wc'+k))el('wc'+k).textContent=wordCount(v)+' từ'
 if(el('map')){
  el('map').children[k]?.classList.toggle('filled',!!v.trim())
  el('count').textContent=Object.values(session.answers[session.si]).filter(t=>t.trim()).length+'/'+current().n
 }
}
function jump(j,k){
 if(j!==session.bi){session.bi=j;saveAttempt();paper()}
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
 <small id="saving">${storageFailed?'Không lưu được trên máy':tests[examId].name+' · Đồng hồ vẫn chạy khi rời trang'}</small>
 ${si!==3?'<details class="panel"><summary>Phiếu trả lời · <span id="count"></span></summary><div id="map"></div></details>':'<h3 id="phase"></h3>'}
 <div class="${(b.body||b.audio)&&si!==2?'split':''}">
 ${(b.body||b.audio)&&si<2&&b.qs.length>1?`<div class="examJump"><button onclick="examAnchor('reading')">${b.audio?'Bài nghe':'Đoạn đọc'} ↑</button><button onclick="examAnchor('answers')">Câu hỏi ↓</button></div>`:''}
 <div class="reading">${stimulus(b,si)}
 ${b.audio?`<div class="panel"><audio controls id="listen" preload="metadata" src="audio/${b.scene?'photo-':''}${b.recording||examId+'-'+j}.mp3" onplay="clearTimeout(autoTimer)" onended="playNext(this)"></audio>${j<s.blocks.length-1?`<label><input id="auto" type="checkbox" ${session.auto?'checked':''} onchange="clearTimeout(autoTimer);session.auto=this.checked;saveAttempt()"> Tự chuyển nhóm sau ${!isToe(examId)?30:j<31?5:16} giây</label>`:''}</div>`:''}</div>
 <div class="answers">${b.qs.map((q,n)=>{
 const k=b.start+n,v=a[k]||''
 return `<section class="panel" id="q${k}"><div class="row"><b>${si<2?'Câu '+qNumber(k):si===2?'Task '+(k+1)+' · ít nhất '+q.min+' từ':'Speaking · Part '+(k+1)}</b>${si<2?`<button class="link" id="flag${k}" onclick="flag(${k})">${session.flags[si+'-'+k]?'★ Đã đánh dấu':'☆ Đánh dấu'}</button>`:''}</div>
 <p lang="en">${q.p}</p>${si===3?voiceControls():''}${si>=2?`<textarea rows="${si===2?15:5}" aria-label="Bài làm" placeholder="${si===2?'Write your answer here…':'Ghi chú riêng…'}" oninput="setAnswer(${k},this.value)" spellcheck="false">${escapeText(v)}</textarea><small id="wc${k}">${wordCount(v)} từ</small>`:q.o.length?q.o.map((opt,x)=>`<label class="choice"><input type="radio" name="r${k}" ${v===opt?'checked':''} onchange="setAnswer(${k},current().blocks[session.bi].qs[${n}].o[${x}])"> ${letters[x]}. ${b.hidden?'':opt}</label>`).join(''):`<input aria-label="Câu ${k+1}" autocomplete="off" spellcheck="false" value="${escapeText(v)}" oninput="setAnswer(${k},this.value)">`}</section>`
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
