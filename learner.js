// Personal practice is separate from official mock attempts and lesson scores.
const learning={stars:{},cards:{},errors:{},dict:{},days:{},goal:10,placement:[]}
try{Object.assign(learning,JSON.parse(localStorage.lingoPractice1||'{}'))}catch{}
const dayKey=(offset=0)=>{
 const d=new Date();d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function saveLearning(activity=false){
 if(activity)learning.days[dayKey()]=(learning.days[dayKey()]||0)+1
 try{progressStore.set('lingoPractice1',JSON.stringify(learning))}
 catch{if(!learning.warned){learning.warned=true;alert('Trình duyệt không lưu được tiến độ. Dữ liệu mới chỉ có trong phiên này.')}}
}
const wordKeys=new Map(topics.map((t,i)=>[t.first,i*8]))
const deck=topics.flatMap((topic,t)=>topic.words.map(([en,vi,s],i)=>({en,vi,example:s.replace('_',en),topic,t,key:t*8+i})))
const due=w=>learning.cards[w.key]?.day<=dayKey()
const clips=study.flatMap((l,i)=>l.audio?l.audio.split('|').map((text,k)=>({l,text,path:'audio/p-'+i+'-'+k+'.mp3',k})):[])
function panelPage(path,title,body){
 page=7;visit('/tu-hoc'+path,title)
 render('<div class="quiz'+(path?'':' hubWide')+'">'+(path?back('show(7)','Góc tự học'):'')+heading(title)+body+'</div>')
}
function daily(){
 const n=learning.days[dayKey()]||0
 let streak=0,start=n?0:1
 while(learning.days[dayKey(-start-streak)])streak++
 return `<section class="panel"><div class="row"><h3>Hôm nay · ${n}/${learning.goal} lượt</h3><label>Mục tiêu <select onchange="learning.goal=+this.value;saveLearning();show(page)">${[5,10,20,30,50].map(g=>'<option '+(g===learning.goal?'selected':'')+'>'+g+'</option>').join('')}</select></label></div>${track(Math.min(4,n*4/learning.goal))}<p>${streak} ngày học liên tiếp · ${deck.filter(due).length} thẻ đến hạn · ${Object.keys(learning.errors).length} câu cần sửa</p><small>Mỗi câu luyện tập, lượt ôn thẻ hoặc đoạn chép đúng được tính một lượt. Thi thử tính riêng.</small></section>`
}
function learnHome(){
 const groups=[
  ['Luyện tập thông minh',[
   ['Phiên học thông minh 15 phút','Tự gom thẻ đến hạn, bài học và luyện nghe theo điểm yếu','lingoFeatures.dailySession()'],
   ['Word Sprint · Thử thách 60 giây','Phản xạ từ vựng tốc độ cao có điểm combo và kỷ lục cá nhân','lingoFeatures.wordSprint()'],
   ['Chế độ Nghe rảnh tay','Phát liên tục kiểu podcast, hỗ trợ nút tai nghe Bluetooth','lingoFeatures.handsFree()'],
   ['Phòng nghe Audio & Phụ đề cá nhân','Tải file .mp3/.wav + .srt/.vtt riêng để lặp A–B và chép chính tả','lingoFeatures.customAudioLab()'],
   ['Chấm phát âm từng từ','Tô màu từng từ đúng/sai bằng micro trình duyệt, không cần AI','lingoFeatures.pronounce()'],
   ['Hội thoại phản xạ (Offline)','12 tình huống giao tiếp đời sống & công sở có đếm giờ phản xạ','lingoFeatures.roleplay()']
  ]],
  ['Ôn tập cốt lõi',[
   ['Bảng ôn tủ Ngữ pháp nhanh','12 thì, Câu điều kiện, Bị động, MĐQH, Đảo ngữ & bẫy TOEIC/IELTS/THPT','lingoFeatures.grammarSheet()'],
   ['Từ vựng chuyên ngành IT','216 thuật ngữ thực chiến · 12 mảng (Code, API, Web, DevOps, Git, QA, Security, AI, Network, Mobile, System Design, Product)','lingoFeatures.itVocab()'],
   ['Thiết lập lộ trình (3 bước)','Chọn mục tiêu (Mất gốc / TOEIC / IELTS / THPT) & nhịp học hằng ngày','lingoFeatures.onboarding()'],
   ['Kiểm tra đầu vào','15 câu ngữ pháp · Gợi ý bài cần học','placement()'],
   ['Thẻ ghi nhớ',`${deck.length.toLocaleString("vi-VN")} thẻ · ${flashTopics.length} chủ đề · Ôn theo lịch`,'flashHome()'],
   ['Sổ câu sai','Làm lại từng câu chưa nắm vững','mistakes()'],
   ['Nghe chép chính tả',''+clips.length.toLocaleString('vi-VN')+' đoạn nghe · Chỉnh tốc độ và luyện nói theo','dictHome()'],
   ['Shadowing','So sánh bản thu và câu mẫu',"lab('shadow')"]
  ]],
  ['Mở rộng & Đồng bộ',[
   ['Đồng bộ nhanh QR / Mã ngắn','Chuyển tiến độ giữa máy tính và điện thoại trong 5 giây','lingoFeatures.quickSync()'],
   ['Kiểm tra tổng hợp','Cuối chương và cuối khóa',"lab('tests')"],
   ['Chấm bài AI','Phát âm · IELTS Writing và Speaking','studio()'],
   ['Hội thoại với AI','Luyện nói hoặc viết theo tình huống',"lab('chat')"],
   ['Thử thách cùng bạn','Nhiệm vụ và xếp hạng theo nhóm',"lab('friends')"]
  ]]
 ]
 const switcher=typeof lingoFeatures!=='undefined'?lingoFeatures.hubSwitcherHTML('learn'):''
 const html=groups.map(([title,rows])=>`<h3 style="margin:20px 0 8px">${title}</h3><div class="learnGrid">`+rows.map(([n,h,f],i)=>`<button class="item" onclick="${f}"><b>${String(i+1).padStart(2,'0')}</b><span>${n}<small>${h}</small></span>${arrow}</button>`).join('')+'</div>').join('')
 panelPage('','Góc tự học',switcher+'<p class="small" style="margin:-6px 0 12px">Luyện tập theo phiên thông minh, phát âm, phản xạ, nghe rảnh tay và ôn tập cốt lõi.</p>'+daily()+html)
}
function starButton(k){
 const arg=typeof k==='number'?k:`'${String(k).replace(/'/g,"\\'")}'`
 return `<button class="link" aria-pressed="${!!learning.stars[k]}" onclick="toggleStar(${arg},this)">${learning.stars[k]?'★ Đã lưu':'☆ Lưu từ'}</button>`
}
function toggleStar(k,node){
 if(learning.stars[k])delete learning.stars[k];else learning.stars[k]=true
 saveLearning();node.outerHTML=starButton(k)
}
let flashCourse=0
function flashHome(c=0){
 if(typeof lingoFeatures!=='undefined'&&lingoFeatures.hydrateItVocab)lingoFeatures.hydrateItVocab()
 if(typeof lingoFeatures!=='undefined'&&lingoFeatures.hydrateCustomWords)lingoFeatures.hydrateCustomWords()
 if(!cardQueue.length)restoreCards()
 flashCourse=c
 panelPage('/the-tu/'+slugs[c],'Thẻ ghi nhớ',`<p>Lật thẻ để kiểm tra nghĩa. FSRS hẹn ngày ôn dựa trên mức độ ghi nhớ của từng thẻ. Từ chưa nhớ được đưa về cuối lượt ôn.</p>
 <div class="filters">${cardQueue.length&&cardQueue[0].topic.course===c?'<button class="active" onclick="flash()">Tiếp tục ôn · '+cardQueue.length+' thẻ</button>':''}<button onclick="beginCards('due')">Đến hạn · ${deck.filter(due).length}</button><button onclick="beginCards('saved')">★ Đã lưu · ${Object.keys(learning.stars).length}</button><button onclick="beginCards('new')">10 từ mới</button><button onclick="lingoFeatures.vocabExchange()">Xuất Anki / Nhập CSV</button></div><div id="emptyCards" role="status"></div>
 <div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="flashHome(${i})">${n}</button>`).join('')}</div>`+flashTopics.map((t,k)=>t.course===c?`<button class="item" onclick="beginCards(${k})"><b>✦</b><span>${t.title}${t.i>=60?" · "+safe(t.en.replace("~","___")):""}<small>${deck.filter(w=>w.t===k&&learning.cards[w.key]?.stage>0).length}/${t.words.length} từ đã nhớ</small></span>${arrow}</button>`:'').join(''))
}
let cardQueue=[],cardCount=0
function beginCards(mode){
 const words=deck.filter(w=>mode==='due'?due(w):mode==='new'?w.topic.course===flashCourse&&!learning.cards[w.key]:mode==='saved'?learning.stars[w.key]:w.t===mode)
 if(!words.length){el('emptyCards').textContent='Chưa có thẻ trong nhóm này. Chọn một chủ đề bên dưới để bắt đầu.';return}
 flash.topic=Number.isInteger(mode)?mode:null
 cardQueue=practiceOrder(words,'cards:'+mode,w=>w.key).slice(0,mode==='new'?10:words.length);cardCount=cardQueue.length
 flash()
}
function deferCard(){
 if(cardQueue.length<2)return
 cardQueue.push(cardQueue.shift())
 flash()
}
function restoreCards(){
 let state
 try{state=JSON.parse(sessionStorage.getItem('lingo:flash'))}catch{}
 if(!Array.isArray(state?.keys)||!state.keys.length)return false
 const byKey=new Map(deck.map(w=>[w.key,w]))
 const queue=state.keys.map(key=>byKey.get(key))
 if(queue.some(w=>!w))return false
 cardQueue=queue
 cardCount=Number.isSafeInteger(state.count)?state.count:queue.length
 flash.topic=Number.isInteger(state.topic)?state.topic:null
 flashCourse=queue[0].topic.course
 return true
}
function flash(){
 try{
  if(cardQueue.length)sessionStorage.setItem('lingo:flash',JSON.stringify({keys:cardQueue.map(w=>w.key),count:cardCount,topic:flash.topic}))
  else sessionStorage.removeItem('lingo:flash')
 }catch{}
 const w=cardQueue[0]
 if(!w){
  const last=flash.last,course=last?.topic.course??flashCourse
  const next=flash.topic!=null?flashTopics.findIndex((t,i)=>i>flash.topic&&t.course===course):-1
  return panelPage('/the-tu/xong','Hoàn thành',`<p>Đã lên lịch ôn cho ${cardCount} từ.</p><div class="stepLinks">
   ${flash.topic!=null?'<button onclick="beginCards('+flash.topic+')">Ôn lại bộ này</button>':''}
   <button onclick="flashHome(${course})">Chọn bộ thẻ</button>
   ${next>=0?'<button onclick="beginCards('+next+')">Bộ tiếp theo →</button>':''}</div>`)
 }
 flash.last=w
 const next=Math.min(5,(learning.cards[w.key]?.stage||0)+1)
 const exVi=w.translation||(w.photo!=null?pictureTranslations[w.photo]:'')||(typeof spokenTranslation==='function'?spokenTranslation(w.example):'')||''
 panelPage('/the-tu/hoc','Ôn thẻ',`<div class="row"><span>${w.topic.title} · Còn ${cardQueue.length} thẻ</span>${starButton(w.key)}</div>
 <button class="panel flip" aria-expanded="false" onclick="const face=el('meaning');face.hidden=!face.hidden;this.setAttribute('aria-expanded',!face.hidden);el('reveal').textContent=face.hidden?'Chạm để lật thẻ':'Chạm để lật lại'"><strong lang="en">${w.en}</strong><small id="reveal">Chạm để lật thẻ</small></button>
 <div class="filters"><button onclick="cardAudio(false)">▶ Nghe từ</button><button onclick="cardAudio(true)">▶ Nghe ví dụ</button>${cardQueue.length>1?'<button onclick="deferCard()">Để ôn sau →</button>':''}</div>
 <section id="meaning" hidden><h3>${w.vi}</h3>${w.photo!=null?picImg(w.photo,w.vi)+w.ipa:""}<blockquote lang="en">${w.example}</blockquote>${exVi?'<p class="small" style="margin:-8px 0 12px">'+safe(exVi)+'</p>':""}<a href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(w.en.replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra phát âm Anh và Mỹ trên Cambridge ↗</a><div class="filters"><button onclick="rateCard(false)">Chưa nhớ</button><button onclick="rateCard(true,0)">Khó</button><button onclick="rateCard(true,2)">Dễ</button><button class="active" onclick="rateCard(true)">Đã nhớ · FSRS</button></div></section>${link('Chọn bộ thẻ','flashHome('+w.topic.course+')')}`)
}
function rateCard(ok,step=1){
 const w=cardQueue.shift()
 const stage=ok?Math.min(5,step===0?1:(learning.cards[w.key]?.stage||0)+step):0
 upgrade.rate(w.key,stage,ok,step)
 if(w.photo!=null){
  if(ok)picProgress.known[w.photo]=true
  else delete picProgress.known[w.photo]
  picSave()
 }
 if(!ok)cardQueue.push(w)
 saveLearning(true);flash()
}
function logAnswer(n){
 if(restoring)return
 const key=id+'-'+queue[pos]
 recordError(key,n===0)
 saveLearning(true)
}
// Keep question references only. Rebuild the original prompt and media on demand.
function recordError(key,ok){
 if(!key)return
 if(learning.skillStats){
  const stats=learning.skillStats[key]??=[0,0,0]
  stats[0]++
  if(!ok)stats[1]++
 }
 if(ok)delete learning.errors[key]
 else learning.errors[key]={times:(learning.errors[key]?.times||0)+1}
 const status=el('bookStatus')
 if(status&&bookKeys[bookIndex]===key){
  status.textContent=ok?'✓ Đã xóa khỏi sổ':'Câu này vẫn còn trong sổ'
  queueMicrotask(()=>{
   if(!status.isConnected)return
   const next=main.querySelector('button[onclick="nextUsage()"],button[onclick="advance()"],button[onclick="picNext()"],button[onclick="zeroAdvance()"],button[onclick="nextScoreQuestion()"],button[onclick="nextPattern()"],button[onclick="nextPart()"]')
   if(next){
    next.textContent=bookIndex+1<bookKeys.length?'Ôn câu tiếp theo →':'Kết thúc lượt ôn'
    next.onclick=()=>el('bookNext').click()
   }
  })
 }
}
function recordExam(t,si,answers){
 tests[t].sections[si].blocks.forEach((b,j)=>b.qs.forEach((q,k)=>{
  recordError(['exam',t,si,j,k].join(':'),correct(q,answers[b.start+k]))
 }))
}
function migrateErrors(){
 if(learning.bookVersion)return
 for(const key of Object.keys(picProgress.errors))recordError('pic:'+key.replace('-',':'),false)
 for(const key of Object.keys(zeroProgress.errors))recordError('zero:'+key.replace('-',':'),false)
 learning.placement.forEach((answer,i)=>{if(diagnostic[i])recordError('entry:'+i,answer===diagnostic[i].a)})
 tests.forEach((t,i)=>{
  const attempt=readAttempt(i)
  if(attempt)for(let si=0;si<2;si++){
   if((attempt.done||attempt.si>si)&&attempt.answers?.[si])recordExam(i,si,attempt.answers[si])
  }
 })
 learning.bookVersion=1
 saveLearning()
}
let bookKeys=[],bookIndex=0,bookCourse=-1,bookSkill='',bookPage=0
function describeError(key){
 const parts=key.split(':')
 const [i,m,j,k]=parts.slice(1).map(Number)
 const info=(course,skill,title,prompt='')=>({key,course,skill,title,prompt})
 const listen='Nghe',read='Đọc hiểu',grammar='Ngữ pháp',words='Từ vựng',write='Viết',sound='Phát âm'
 switch(parts[0]){
 case 'quick':{
  const q=learning.workspace?.quickInfo?.[i]
  return info(q?.course??0,q?.skill||words,q?.title||'Luyện nhanh',q?.prompt||'')
 }
 case 'usage':{
  const group=quizGroup(i)
  return info(group.course,group.skill,group.name,group.cards[m].p)
 }
 case 'exam':{
  const t=tests[i],b=t.sections[m].blocks[j]
  return info(isToe(i)?1:2,m?(isToe(i)&&b.part===5?grammar:read):listen,t.name+' · Part '+b.part+' · Câu '+(b.start+k+1+(m&&isToe(i)?100:0)),b.qs[k].p)
 }
 case 'entry':return info(Math.floor(i/5),grammar,'Kiểm tra đầu vào · Câu '+(i+1),diagnostic[i].p)
 case 'pic':return info(Math.max(0,picLevel(picWords[i].t)-1),m%2?listen:words,picTopics[picWords[i].t].title,picModes[m]+' · Thẻ '+(i+1))
 case 'zero':return info(0,i>=36?read:m<4?listen:m<8?grammar:write,zeroLabel(i),'Câu '+(m+1))
 case 'drill':return info(0,sound,['Bảng chữ cái','Số đếm','Phân biệt âm'][i],'Mục '+(m+1))
 case 'pattern':return info(deck[i].topic.course,m===3||(m===1&&j>=2)?listen:m===1?grammar:write,deck[i].topic.title,patternModes[m]+' · Thẻ '+(i+1))
 case 'band':{
  const b=scoreBands[i],s=b.sections[m-1]
  return info(b.toe?1:2,[read,grammar,listen][m%3],b.name+' · Bộ '+Math.ceil(m/3)+' · Câu '+(j+1),s.questions[j].p)
 }
 case 'clip':return info(clips[i].l.course,listen,clips[i].l.title,'Chép chính tả · Đoạn '+(clips[i].k+1))
 case 'ipa':return info(0,sound,'IPA · /'+ipaRows[i][0]+'/','Nghe và phân biệt âm')
 case 'grammar':return info(0,grammar,'Sửa câu sai',grammarSteps[i][1])
 case 'sentences':return info(0,m===2?listen:write,'Mẫu câu '+(i+1),m===2?'Chép chính tả':'Xếp câu')
 case 'dialog':case 'read':return info(0,m||parts[0]==='dialog'?listen:read,(parts[0]==='dialog'?'Hội thoại ':'Bài đọc ')+(i+1),m?'Chép chính tả · Câu '+m:contexts[i%20][0])
 default:{
  const [id,q]=key.split('-').map(Number),l=lessons[id],p=l.q[q][0]
  const audio=l.sound||p.startsWith('~')||/nghe/i.test(l.type)
  return info(l.course,audio?listen:l.passage||/Reading|Đọc|Part 7/i.test(l.type)?read:/Writing/.test(l.type)?write:l.type==='Giao tiếp'?l.type:l.words||/từ vựng/i.test(l.type)?words:grammar,l.title,audio?'Nghe · Câu '+(q+1):p)
 }
 }
}
function bookState(){return {course:bookCourse,skill:bookSkill,pageNo:bookPage}}
function mistakes(course=-1,skill='',pageNo=0){
 const rows=[]
 for(const key of Object.keys(learning.errors)){
  try{rows.push(describeError(key))}catch{continue}
 }
 const byCourse=rows.filter(r=>course<0||course===r.course)
 const skills=[...new Set(byCourse.map(r=>r.skill))]
 if(!skills.includes(skill)){
  if(['Nghe','Đọc hiểu','Ngữ pháp','Từ vựng','Viết','Phát âm','Giao tiếp'].includes(skill))skills.push(skill)
  else skill=''
 }
 const list=byCourse.filter(r=>!skill||skill===r.skill)
 bookKeys=list.map(r=>r.key)
 bookCourse=course;bookSkill=skill
 bookPage=Math.max(0,Math.min(pageNo,Math.ceil(list.length/30)-1))
 const start=bookPage*30
 const filter=(label,active,action)=>`<button class="${active?'active':''}" aria-pressed="${active}" onclick="${action}">${safe(label)}</button>`
 panelPage('/cau-sai','Sổ câu sai',(typeof desk!=='undefined'&&Object.keys(desk.data.quickErrors||{}).length?link('Ôn lỗi luyện nhanh','desk.retry()'):'')+link('Thống kê và gợi ý ôn tập',`lab('insights',${Math.max(0,course)})`)+`<p>${rows.length} câu cần ôn · Làm đúng để tự xóa khỏi sổ. Điểm ban đầu được giữ nguyên.</p>
 <div class="filters">${['Tất cả',...names].map((name,i)=>filter(name+' ('+(i?rows.filter(r=>r.course===i-1).length:rows.length)+')',course===i-1,'mistakes('+(i-1)+')')).join('')}</div>
 <div class="filters">${['',...skills].map(s=>filter(s?s+' ('+byCourse.filter(r=>r.skill===s).length+')':'Mọi kỹ năng',skill===s,`mistakes(${course},'${s}')`)).join('')}</div>
 ${list.length?`<div class="filters"><button type="button" class="primary" onclick="openError(0)">Ôn ${list.length} câu ${arrow}</button>${typeof lingoFeatures!=='undefined'&&list.length>1?`<button type="button" onclick="lingoFeatures.drillTopErrors()">⚡ Ôn nhanh ${Math.min(10,list.length)} câu hay sai nhất</button>`:''}</div><input id="errSearch" type="search" aria-label="Tìm trong sổ câu sai" placeholder="Tìm theo tên bài, kỹ năng hoặc nội dung câu hỏi…" oninput="const q=this.value.trim().toLowerCase();document.querySelectorAll('#errList .item').forEach(b=>b.hidden=!!q&&!b.textContent.toLowerCase().includes(q))">`:'<p>Không còn câu sai trong nhóm này.</p>'}
 <div id="errList">${list.slice(start,start+30).map((r,j)=>`<button class="item" onclick="openError(${start+j})"><span><small>${names[r.course]} · ${r.skill} · Sai ${learning.errors[r.key].times} lần</small><b>${safe(r.title)}</b><small>${safe(r.prompt.slice(0,120))}</small></span>${arrow}</button>`).join('')}</div>
 <div class="filters">${bookPage?link('Trang trước','bookList(-1)'):''}${list.length>start+30?link('Trang sau','bookList(1)'):''}</div>`+btn('Luyện thêm','show(5)'))
 if(online)history.replaceState(bookState(),'')
}
function bookList(delta=0){mistakes(bookCourse,bookSkill,bookPage+delta)}
function openError(index,frequent=false){
 while(!frequent&&index<bookKeys.length&&!learning.errors[bookKeys[index]])index++
 if(index>=bookKeys.length)return bookList()
 bookIndex=index
 const key=bookKeys[index],parts=key.split(':'),kind=parts[0]
 const [i,m,j,k]=parts.slice(1).map(Number)
 if(kind==='quick')return studyHub.review(i)
 const r=describeError(key)
 const single=(name,body)=>panelPage('/cau-sai',name,body)
 const wasRestoring=restoring
 restoring=true
 try{
 switch(kind){
 case 'usage':usageQuiz(i,[m]);break
 case 'entry':beginRemediation([{q:diagnostic[i],b:{},si:1}],'placement()');break
 case 'exam':{
  const b=tests[i].sections[m].blocks[j]
  beginRemediation([{q:b.qs[k],b,t:i,si:m,j}],'bookList()')
  break
 }
 case 'pic':picRun={t:picWords[i].t,order:[[i,m]],pos:0,retry:true,wrong:[]};picQuestion();break
 case 'zero':zeroStart(i,[m]);break
 case 'drill':zeroRun={tab:i,order:[m],sounds:{[m]:j},pos:0,miss:[],size:1,retry:true};zeroQuestion();break
 case 'pattern':
  patternRun={topic:deck[i].topic,mode:m,queue:[deck[i]],types:[j],index:0,correct:0,missed:[],locked:false,retry:true}
  single(r.title,'<section id="patternQuiz">'+patternQuestion()+'</section>');break
 case 'band':{
  const s=scoreBands[i].sections[m-1]
  scoreRun={n:i,m,section:{...s,questions:[s.questions[j]]},pos:0,hits:0,errors:[],retry:true}
  single(r.title,'<section class="panel" id="bandTask">'+scoreQuestion()+'</section>');break
 }
 case 'clip':dictate(i);break
 case 'grammar':case 'sentences':case 'dialog':case 'read':case 'ipa':lab(kind,i,m);break
 default:retryError(...key.split('-').map(Number))
 }
 if(frequent)visit('/hoc/insights/'+bookCourse+'/0','Thống kê kỹ năng')
 else visit('/tu-hoc/cau-sai','Sổ câu sai',bookState())
 }finally{restoring=wasRestoring}
 const returnTo=frequent?`lab('insights',${bookCourse})`:'bookList()'
 main.insertAdjacentHTML('afterbegin',`<div id="bookBar" class="filters"><button onclick="${returnTo}">← ${frequent?'Thống kê':'Sổ câu sai'}</button><small role="status" id="bookStatus">${index+1}/${bookKeys.length} · ${r.skill}</small><button class="active" id="bookNext" onclick="${frequent?returnTo:'openError('+(index+1)+')'}">${index+1===bookKeys.length?'Kết thúc':'Câu kế tiếp →'}</button></div>`)
}
function retryError(i,k){page=7;id=i;start([k])}
const diagnostic=lines(`0|My neighbour ___ English every morning.|studies/study/studying|Neighbour là chủ ngữ số ít, study đổi y thành ies.
1|Did the bus ___ on time yesterday?|arrive/arrived/arriving|Did mang dấu hiệu quá khứ, động từ theo sau dùng nguyên mẫu.
3|We waited for ___ hour outside.|an/a/many|Hour có âm đầu là nguyên âm vì h câm.
5|Her birthday is ___ 12 August.|on/in/at|Ngày cụ thể dùng on. Tháng đứng một mình mới dùng in.
7|This puzzle is ___ than the last one.|easier/easiest/easy|Than báo hiệu so sánh hơn. Easy đổi y thành i rồi thêm er.
10|The accountant checked the totals ___.|carefully/careful/care|Bổ nghĩa cho hành động checked cần trạng từ.
11|Each of these offices ___ a printer.|has/have/having|Each là chủ ngữ trung tâm số ít.
12|The keys ___ returned by a visitor yesterday.|were/was/have|Keys số nhiều, hành động bị động đã xảy ra hôm qua.
13|We have known each other ___ 2018.|since/for/during|Since đi với mốc bắt đầu, for đi với khoảng thời gian.
14|The buyer suggested ___ a smaller quantity.|ordering/order/to order|Suggest đi với V-ing khi theo sau trực tiếp là hành động.
22|If we had left earlier, we ___ the ferry.|would have caught/will catch/would catching|Giả định trái quá khứ dùng would have + V3 ở vế kết quả.
23|___ the sharp rise in prices, demand stayed strong.|Despite/Although/Even though|Phía sau là cụm danh từ nên chọn Despite.
24|The river, ___ runs through both towns, flooded.|which/that/what|Mệnh đề bổ sung cho vật sau dấu phẩy dùng which.
26|Not until the next day ___ they discover the error.|did/have/were|Đảo ngữ ở mệnh đề chính với động từ gốc discover cần did.
28|The new engine consumes ___ fuel than the old one.|less/fewer/fewest|Fuel là lượng không đếm được, so sánh hơn dùng less.`).map(([index,p,o,e])=>({index:+index,...Q(p,o,e)}))
;[
 'Every morning chỉ thói quen. Với I hoặc they, bạn sẽ dùng study. Studying cần trợ động từ.',
 'Nếu bỏ did và chuyển sang câu kể, ta viết The bus arrived on time yesterday.',
 'Hour đọc gần như our. Hãy nghe âm đầu thay vì nhìn chữ h, tương tự an honest person.',
 'So sánh on 12 August với in August và at noon. Chỉ cách đầu nêu ngày cụ thể.',
 'Hai câu đố được so sánh trực tiếp. Easiest dùng để chọn câu dễ nhất trong một nhóm.',
 'Careful miêu tả người trong a careful accountant. Carefully miêu tả cách người đó kiểm tra.',
 'Thử bỏ cụm of these offices. Chủ ngữ còn lại là Each nên chọn has, không chia theo offices.',
 'Người khách trả chìa khóa nên keys là đối tượng nhận hành động. Câu chủ động là A visitor returned the keys yesterday.',
 '2018 trả lời câu hỏi từ khi nào. Muốn dùng for, hãy thay bằng một khoảng như eight years.',
 'Có thể viết lại thành The buyer suggested that we order a smaller quantity. Không dùng suggested to order.',
 'Had left cho thấy đây là chuyện đã qua. Thực tế chúng tôi đi muộn nên đã lỡ phà.',
 'Muốn dùng Although hoặc Even though, hãy viết thành mệnh đề prices rose sharply.',
 'Phần giữa hai dấu phẩy chỉ thêm thông tin về con sông. That không mở đầu được mệnh đề bổ sung này.',
 'Trật tự thường là They did not discover the error until the next day. Khi đưa Not until lên đầu, did đứng trước they.',
 'Fewer cần danh từ đếm được số nhiều, chẳng hạn fewer litres. Fewest là dạng so sánh nhất.'
].forEach((note,i)=>diagnostic[i].e+=' '+note)
function placement(){
 const n=learning.placement.length
 if(n===diagnostic.length){
 const wrong=diagnostic.filter((q,k)=>learning.placement[k]!==q.a)
 const targets=wrong.length?wrong.slice(0,3).map(q=>q.index):[25,27,29]
 panelPage('/dau-vao','Kết quả đầu vào',`<section class="panel"><h3>${n-wrong.length}/15 câu đúng</h3><p>Gợi ý dựa trên ngữ pháp, không quy đổi sang CEFR, TOEIC hoặc IELTS.</p>${names.map((x,i)=>x+' · '+diagnostic.slice(i*5,i*5+5).filter((q,k)=>q.a===learning.placement[i*5+k]).length+'/5').join('<br>')}</section>${wrong.length?btn('Làm lại câu sai ('+wrong.length+')','retryPlacement()'):''}<h3>Bài nên học tiếp</h3>${targets.map(i=>item(study[i].id)).join('')}<h3>Xem lại đáp án</h3>${diagnostic.map((q,k)=>{
  const selected=learning.placement[k],ok=q.a===selected
  return `<details class="panel placementResult ${ok?'passed':'missed'}">
   <summary><strong>Câu ${k+1} · ${ok?'✓ Đúng':'✗ Sai'}</strong> ${q.p}</summary>
   <p>Bạn chọn <b>${selected}</b></p>
   ${ok?'':`<p>Đáp án đúng <b class="rightChoice">${q.a}</b></p>`}
   ${answerContext(q.p,q.a)}<p>${q.e}</p>${choiceReview(q.p,q.a,q.o,selected)}</details>`
 }).join('')}${btn('Kiểm tra lại','resetPlacement()')}`)
 return
 }
 const q=diagnostic[n]
 panelPage('/dau-vao','Kiểm tra đầu vào',`<p>Chọn một đáp án để tự chuyển câu. Sau 15 câu, mở từng câu để xem bản dịch, lời giải và bài học gợi ý.</p>${track(n*4/15)}<small>Câu ${n+1}/15</small><h3>${q.p}</h3>${q.o.map((o,i)=>`<button class="item placementOption" onclick="placeAnswer(${n},${i})">${letters[i]}. ${o}</button>`).join('')}`)
}
function retryPlacement(){
 const items=diagnostic.filter((q,k)=>learning.placement[k]!==q.a).map(q=>({q,b:{},si:1}))
 beginRemediation(items,'placement()')
}
function placeAnswer(n,i){
 if(learning.placement.length!==n)return
 recordError('entry:'+n,diagnostic[n].o[i]===diagnostic[n].a)
 learning.placement.push(diagnostic[n].o[i]);saveLearning(true);placement()
}
function resetPlacement(){learning.placement=[];saveLearning();placement()}
function dictIds(c){
 return clips.flatMap(({l},i)=>l.course===c?[i]:[])
}
let dictSaveTimer
function flushDictDraft(){
 if(!dictSaveTimer||studyHub.reloading)return
 clearTimeout(dictSaveTimer);dictSaveTimer=null
 const status=el('draftNotice')
 try{
  progressStore.set('lingoPractice1',JSON.stringify(learning))
  if(status)status.textContent='Đã lưu trên máy'
 }catch{
  if(status)status.innerHTML='Chưa lưu được. <button onclick="desk.backup()">Tải bản sao</button>'
 }
}
addEventListener('pagehide',flushDictDraft)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushDictDraft()})
function dictDraft(i,value){
 const path=clips[i].path,key='lingo:dict:'+path
 if(value===undefined){
  if(Object.hasOwn(desk.data.dictDrafts||{},path))return desk.data.dictDrafts[path]
  try{return sessionStorage.getItem(key)||''}catch{return ''}
 }
 const drafts=desk.data.dictDrafts??={}
 if(value)drafts[path]=value
 else delete drafts[path]
 try{sessionStorage.removeItem(key)}catch{}
 clearTimeout(dictSaveTimer)
 dictSaveTimer=setTimeout(flushDictDraft,400)
 if(el('draftNotice'))el('draftNotice').textContent='Đang lưu…'
}
function dictHome(c=0,pg=0){
 flushDictDraft()
 const ids=dictIds(c),pages=Math.ceil(ids.length/20)
 if(!Number.isInteger(pg)||pg<0||pg>=pages)pg=0
 const start=pg*20
 const steps='<div class="stepLinks dictPager"><button '+(!pg?'disabled':'')+' onclick="dictHome('+c+','+(pg-1)+')">← Trước</button>'+
  '<select aria-label="Chọn nhóm đoạn" onchange="dictHome('+c+',+this.value)">'+Array.from({length:pages},(_,n)=>'<option value="'+n+'" '+(n===pg?'selected':'')+'>'+(20*n+1)+'–'+Math.min(ids.length,20*n+20)+'</option>').join('')+'</select>'+
  '<button '+(pg+1>=pages?'disabled':'')+' onclick="dictHome('+c+','+(pg+1)+')">Tiếp →</button></div>'
 const pending=ids.filter(i=>desk.data.dictDrafts?.[clips[i].path])
 const resume=pending.length?'<details class="panel"><summary>Viết tiếp · '+pending.length+' bản nháp</summary>'+pending.map(i=>'<button class="item" onclick="dictate('+i+')">'+safe(clips[i].l.title)+'</button>').join('')+'</details>':''
 const rows=ids.slice(start,start+20).map((i,n)=>'<button class="item" onclick="dictate('+i+')"><b>'+(learning.dict[i]?'✓':'▶')+'</b><span>'+safe(clips[i].l.title)+'<small>Đoạn '+(start+n+1)+(dictDraft(i)?' · Có bản nháp':'')+'</small></span>'+arrow+'</button>').join('')
 panelPage('/chep-chinh-ta/'+slugs[c]+(pg?'/'+(pg+1):''),'Nghe chép chính tả',`<p>Nghe từng lượt lời, viết lại rồi kiểm tra. Bỏ qua dấu câu và chữ hoa.</p><div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="dictHome(${i})">${n}</button>`).join('')}</div>`+resume+steps+rows+steps)
}
function dictate(i){
 flushDictDraft()
 const clip=clips[i],c=clip.l.course,ids=dictIds(c),pos=ids.indexOf(i)
 const list='dictHome('+c+','+Math.floor(pos/20)+')'
 const steps='<div class="stepLinks">'+(pos?'<button onclick="dictate('+ids[pos-1]+')">← Đoạn trước</button>':'')+
  '<button onclick="'+list+'">Danh sách đoạn</button>'+
  (pos+1<ids.length?'<button onclick="dictate('+ids[pos+1]+')">Đoạn tiếp theo →</button>':'')+'</div>'
 panelPage('/chep-chinh-ta/'+(i+1),clip.l.title,`<div class="row"><small>${names[c]} · Đoạn ${pos+1}/${ids.length}</small></div>
 <audio controls id="clip" src="${clip.path}"></audio>
 <div class="row"><label>Tốc độ <select onchange="el('clip').playbackRate=+this.value"><option>0.6</option><option>0.8</option><option selected>1</option><option>1.2</option></select></label><label><input type="checkbox" onchange="el('clip').loop=this.checked"> Lặp lại</label></div>
 <textarea id="transcription" lang="en" spellcheck="false" aria-label="Bản chép" rows="3" placeholder="Gõ nội dung bạn nghe được…" oninput="dictDraft(${i},this.value);el('comparison').innerHTML=''">${escapeText(dictDraft(i))}</textarea><small id="draftNotice" role="status">${dictDraft(i)?'Đã mở bản nháp':'Tự lưu bản nháp trên máy'}</small>
 <div class="filters"><button class="active" onclick="compareClip(${i})">Kiểm tra</button><button onclick="compareClip(${i},true)">Xem lời thoại</button><button onclick="el('clip').currentTime=0;el('clip').play().catch(()=>el('clip').focus())">Nghe lại</button></div><div id="comparison" aria-live="polite"></div><details class="panel"><summary>Luyện nói theo</summary><p id="voiceInfo" role="status">Chỉ ghi khi bạn bấm nút và cho phép dùng mic. Bản ghi nằm trong bộ nhớ trình duyệt, tự xóa khi chuyển bài.</p><button class="link" id="voiceButton" onclick="recordVoice()">● Ghi âm giọng của tôi</button><div id="myVoice"></div>${aiAction('pronunciation',i,'clip')}${aiNotice()}</details>${steps}`)
 checkAI()
}
const tokensOf=s=>s.toLowerCase().replace(/[’']/g,'').match(/[a-z0-9]+/g)||[]
function compareClip(i,reveal=false){
 const src=clips[i].text,typed=el('transcription').value,result=el('comparison')
 const a=tokensOf(src),b=tokensOf(typed)
 if(!b.length&&!reveal){result.textContent='Hãy nhập nội dung bạn nghe được.';return}
 if(b.length>300){result.textContent='Vui lòng nhập tối đa 300 từ.';return}
 // Align by longest common subsequence, so one omission doesn't shift every later word.
 const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let r=1;r<=a.length;r++)for(let c=1;c<=b.length;c++)dp[r][c]=a[r-1]===b[c-1]?dp[r-1][c-1]+1:Math.max(dp[r-1][c],dp[r][c-1])
 let r=a.length,c=b.length,html=[]
 const hits=dp[r][c],ok=hits===r&&hits===c
 while(r||c){
  if(r&&c&&a[r-1]===b[c-1]){html.unshift('<span class="answerRight">'+a[--r]+'</span>');c--}
  else if(c&&(!r||dp[r][c-1]>=dp[r-1][c]))html.unshift('<del>'+b[--c]+'</del>')
  else html.unshift('<mark>'+a[--r]+'</mark>')
 }
 if(!reveal){recordError('clip:'+i,ok);if(ok){learning.dict[i]=true;dictDraft(i,'')}saveLearning(true)}
 result.innerHTML=`<section class="panel ${reveal?'':ok?'good':'bad'}"><b>${reveal?'Lời thoại':ok?'Chính xác!':hits+'/'+a.length+' từ đúng thứ tự · '+(b.length-hits)+' từ thừa'}</b>${!ok&&!reveal?'<p>'+html.join(' ')+'</p><div class="filters">'+[...new Set(a.filter(t=>!b.includes(t)))].slice(0,6).map(t=>'<button onclick="lookupBox(this.textContent)">'+t+'</button>').join('')+'</div><small>Chạm từ thiếu để tra nghĩa. Vàng là từ thiếu. Gạch ngang là từ thừa.</small>' :''}${spokenBlock(src,spokenTranslation(src)||pictureTranslations[clips[i].path.match(/pic-(\d+)-example/)?.[1]])}<p>Nghe lại ở tốc độ 0.8, sau đó đọc đuổi theo ở tốc độ 1.</p>${!ok&&!reveal?btn('Làm lại câu sai','dictDraft('+i+',&quot;&quot;);dictate('+i+')'):''}</section>`
}
function studyRoute(key,part,group){
 if(key==='phien-15-phut')return lingoFeatures.dailySession()
 if(key==='nghe-ranh-tay')return lingoFeatures.handsFree()
 if(key==='cham-phat-am')return lingoFeatures.pronounce()
 if(key==='hoi-thoai-phan-xa')return lingoFeatures.roleplay()
 if(key==='dong-bo-nhanh')return lingoFeatures.quickSync()
 const c=Math.max(0,slugs.indexOf(part))
 if(key==='ky-nang')return skillsHome(...String(part).split('-').map(Number))
 if(key==='viet-bai')return writeTask(Number(part))
 if(key==='toeic-linh-vuc')return fieldHome(Number(part))
 if(key==='ly-thuyet')return usageQuiz(Number(part))
 if(key==='dau-vao')return placement()
 if(key==='cau-sai'){
  const state=history.state||{}
  return mistakes([-1,0,1,2].includes(state.course)?state.course:-1,state.skill,Number.isInteger(state.pageNo)?state.pageNo:0)
 }
 if(key==='the-tu')return part==='hoc'&&(cardQueue.length||restoreCards())?flash():flashHome(c)
 if(key==='chep-chinh-ta')return clips[Number(part)-1]?dictate(Number(part)-1):dictHome(c,Number(group)-1)
 learnHome()
}
let voiceSession=null
function releaseVoice(){
 const v=voiceSession
 voiceSession=null
 if(!v)return
 if(v.recorder?.state==='recording')v.recorder.stop()
 v.stream?.getTracks().forEach(track=>track.stop())
 if(v.url)URL.revokeObjectURL(v.url)
 clearTimeout(v.timeout)
}
async function recordVoice(){
 if(voiceSession?.recorder?.state==='recording'){
  voiceSession.recorder.stop()
  return
 }
 releaseVoice()
 const v=voiceSession={},control=el('voiceButton'),notice=el('voiceInfo')
 el('clip')?.pause()
 const test=!el('spokenQuestion')&&page===6&&session?.si===3?session:null
 const part=test?.bi
 const seconds=test?(part===1?120:300):el('clip')?60:300
 v.test=test
 el('myVoice').innerHTML=''
 const oldResult=document.querySelector('.aiOutput')
 if(oldResult)oldResult.innerHTML=''
 control.disabled=true
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(v!==voiceSession){stream.getTracks().forEach(t=>t.stop());return}
  v.stream=stream
  const recorder=v.recorder=new MediaRecorder(stream),parts=[]
  recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  recorder.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   const blob=new Blob(parts,{type:recorder.mimeType})
   if(test&&blob.size){
    if(!aiRecords.has(test))aiRecords.set(test,{})
    aiRecords.get(test)[part]=blob
    if(test===session&&el('attemptAudio'+part)===null&&el('examCoach')?.querySelector('h3')?.textContent.startsWith('Speaking'))examCoach(3)
   }
   if(v!==voiceSession)return
   clearTimeout(v.timeout)
   control.textContent='Ghi lại'
   if(!parts.length){notice.textContent='Chưa thu được âm thanh.';return}
   v.blob=blob
   v.url=URL.createObjectURL(blob)
   notice.textContent='Nghe lại và so sánh nhịp, trọng âm, âm cuối với bản mẫu.'
   el('myVoice').innerHTML='<audio controls src="'+v.url+'"></audio>'
  }
  recorder.start()
  v.timeout=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},seconds*1000)
  notice.textContent='Đang ghi âm · Tự dừng sau '+seconds+' giây hoặc khi chuyển phần.'
  control.textContent='Dừng ghi'
 }catch{
  if(voiceSession===v){releaseVoice();notice.textContent='Không mở được mic. Kiểm tra quyền micro của trình duyệt hoặc luyện đọc theo bản mẫu.'}
 }finally{control.disabled=false}
}
