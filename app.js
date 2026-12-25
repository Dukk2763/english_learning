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
window.scrollTo(0,0)}
const heading=(t,b='')=>`<div class="row"><h2>${t}</h2>${b}</div>`
const btn=(t,fn)=>`<button class="primary" onclick="${fn}">${t} ${arrow}</button>`
const link=(t,fn)=>`<button class="link" onclick="${fn}">${t} ${arrow}</button>`
const back=(fn,t='Quay lại')=>`<button class="link" style="margin-top:24px" onclick="${fn}">← ${t}</button>`
const source=k=>`<a target="_blank" rel="noopener" href="${sources[k][2]}">${sources[k][0]} · ${sources[k][1]} ↗</a>`
const track=n=>`<div class="track"><div style="width:${n*25}%"></div></div>`
const done=i=>Object.hasOwn(scores,i)
const count=i=>groups[i].filter(done).length
function cards(){return '<div class="grid">'+names.map((n,i)=>`<button class="card" onclick="course(${i})" style="--bg:${colors[i][0]};--ink:${colors[i][1]}">${pic(i)}<div class="inner"><div class="row" style="margin:0 0 10px"><span class="pill">${['A1 – A2','Listening & Reading','Academic'][i]}</span><span class="small">29 bài · 15 chủ đề từ vựng</span></div><div class="row" style="margin:0"><h3>${n}</h3><span class="circle">${arrow}</span></div><p>${['Giao tiếp và ngữ pháp hằng ngày','Luyện nghe, đọc và từ vựng công sở','Đọc hiểu và kỹ năng viết học thuật'][i]}</p>${count(i)?track(4*count(i)/groups[i].length)+count(i)+'/'+groups[i].length+' phần đã học':''}</div></button>`).join('')+'</div>'}
function show(p){
page=p
if(p<4)visit(paths[p],labels[p])
if(p===7)return learnHome()
if(p===5)return practicePage()
if(p===6)return examHome()
if(p===4)return vocabulary()
let total=Object.keys(scores).length,next=groups.flat().find(i=>!done(i))??-1
if(!p)return render(frontPage(total,next))
if(p===1)return render(heading('Tất cả khóa học')+zeroBanner()+cards()+heading('Kho từ theo chủ đề',link('Tra từ và nghe','show(4)'))+catalogue())
if(p===2)return render(heading('Thư viện tài liệu')+studyReference()+'<p>Bài luyện trên Lingo được biên soạn riêng, có tham khảo các dạng bài dưới đây. Các liên kết mở tài liệu gốc trong thẻ mới.</p>'+sources.map((s,i)=>`<section class="panel">${source(i)}<p>Bài luyện liên quan</p>${lessons.map((l,j)=>l.src==i&&!l.words?item(j):'').join('')+topics.filter(t=>t.src===i).map(topicRow).join('')}</section>`).join(''))
render(heading('Tiến độ của tôi')+dashboard()+zeroBanner()+picJump()+daily()+`<div class="panel"><h3>${total}/${lessons.length} phần đã học</h3>${track(4*total/lessons.length)}<p>Tổng số câu đúng theo kết quả tốt nhất từng bài · ${Object.values(scores).reduce((a,b)=>a+b,0)}/${lessons.reduce((a,l)=>a+l.q.length,0)}</p><small>Kết quả được lưu trong trình duyệt này.</small></div>`+names.map((n,i)=>heading(n+' · '+count(i)+'/'+groups[i].length)+list(i)).join(''))}
function item(i){let l=lessons[i];return `<button class="item" onclick="intro(${i})"><span class="pill" style="background:${colors[l.course][0]}">${String(groups[l.course].indexOf(i)+1).padStart(2,'0')}</span><span>${l.title}<small>${l.type} · ${done(i)?'Tốt nhất '+scores[i]+'/'+l.q.length:l.q.length+' câu hỏi'}</small></span>${arrow}</button>`}
function list(i){return groups[i].filter(k=>!lessons[k].words).map(item).join('')+heading('15 chủ đề từ vựng',link('Tra từ','vocabulary('+i+')'))+catalogue(i)}
function course(i){page=1;visit('/khoa-hoc/'+slugs[i],names[i]);render(back('show(1)','Khóa học')+heading(names[i])+(i===0?zeroBanner()+picJump(4):picJump(picFilterForCourse(i)))+track(4*count(i)/groups[i].length)+link('Kiểm tra cuối chương và cuối khóa',`lab('tests',${i})`)+list(i))}
function intro(i){id=i;visit(lessonPath(),lessons[i].title,{page});let l=lessons[i];render('<div class="quiz">'+(page===5?back('practicePage('+l.course+',&quot;'+l.type+'&quot;)','Luyện tập'):back('course('+l.course+')',names[l.course]))+heading(l.title)+`<section class="panel"><b>${l.type} · ${l.q.length} câu hỏi</b><p>${l.tip}</p>${theoryCard(l)}${l.words?wordList(l):''}${btn('Làm bài','start()')}</section><small>Tham khảo · ${source(l.src)}</small></div>`)}
let full
function start(q){full=!q;queue=q||lessons[id].q.map((_,i)=>i)
if(lessons[id].words)for(let i=queue.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
pos=points=0;miss=[];question()}
function speak(t=lessons[id].q[queue[pos]][0].slice(1)){if(!window.speechSynthesis)return alert('Trình duyệt không hỗ trợ đọc tiếng Anh.');if(typeof loopSpeak==='function')return loopSpeak(t);let u=new SpeechSynthesisUtterance(t);u.lang=learning.accent||"en-US";u.rate=learning.speed||.87;speechSynthesis.cancel();speechSynthesis.speak(u)}
function question(){
locked=false
quizPath()
let l=lessons[id],[prompt,opts]=l.q[queue[pos]],a=opts.split('/').map((s,i)=>({s,i}))
for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
render('<div class="quiz">'+back('intro('+id+')','Về bài học')+heading(l.title)+`${l.type} · Câu ${pos+1}/${queue.length}${track(4*pos/queue.length)}${l.sound?'<audio controls src="'+l.sound+'"></audio>':''}${l.passage?'<blockquote>'+l.passage+'</blockquote>':''}${prompt.startsWith('~')?'<button class="link" onclick="speak()">▶ Nghe tiếng Anh</button><details><summary>Xem lời thoại</summary>'+prompt.slice(1)+'</details>':'<h3>'+prompt+'</h3>'}${a.map((o,j)=>`<button class="item" data-index="${o.i}" onclick="answer(${o.i})">${'ABCD'[j]}. &nbsp; ${o.s}</button>`).join('')}<div aria-live="polite" id="feedback"></div></div>`)}
function answer(n){
if(locked)return
locked=true
quizPath(n)
logAnswer(n)
if(n)miss.push(queue[pos]);else points++
main.querySelectorAll('[data-index]').forEach(b=>{b.disabled=true;if(b.dataset.index==0)b.classList.add('good');else if(b.dataset.index==n)b.classList.add('bad')})
document.querySelector('#feedback').innerHTML=`<div class="panel"><b>${n?'Đáp án đúng là '+lessons[id].q[queue[pos]][1].split('/')[0]:'Chính xác!'}</b><p>${lessons[id].q[queue[pos]][2]}</p>${btn(pos+1<queue.length?'Câu tiếp theo':'Xem kết quả','advance()')}</div>`
if(lessons[id].sound)document.querySelector('#feedback').insertAdjacentHTML('beforeend','<details><summary>Xem lời thoại</summary><p>'+lessons[id].audio.replaceAll('|',' ')+'</p></details>')
document.querySelector('#feedback').scrollIntoView({block:'nearest'})}
function advance(){
if(++pos<queue.length)return question()
return quizResult(true)}
function quizResult(record){
quizPath(null,true)
let warning=''
if(full&&record){scores[id]=Math.max(scores[id]||0,points);try{localStorage.lingoV1=JSON.stringify(scores)}catch{warning='Không lưu được khi đóng trang.'}}
render('<div class="quiz">'+heading('Kết quả · '+lessons[id].title)+`<div class="panel"><h3>Bạn trả lời đúng ${points}/${queue.length} câu</h3>${track(4*points/queue.length)}${warning}${resultMarks(queue,miss)}${!full?'<small>Lượt ôn câu sai không thay đổi điểm toàn bài.</small>':''}${miss.length?btn('Làm lại câu sai','start(miss)'):''}${btn('Làm lại toàn bài','start()')}<br>${page===7&&!full?link('Về sổ câu sai','mistakes()'):nextId()!=null?link('Bài tiếp theo','intro(nextId())'):link('Xem tiến độ','show(3)')}</div></div>`)}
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
function vocabulary(c=-1,query=''){
page=4;filter=c
render(heading('Kho từ vựng',link('Ôn thẻ','flashHome()'))+picJump()+`<input id="search" type="search" placeholder="Tìm từ, nghĩa hoặc chủ đề…" aria-label="Tra từ" oninput="lookup()"><div class="filters">${['Tất cả',...names].map((n,i)=>`<button onclick="lookup(${i-1})">${n}</button>`).join('')}</div><div id="results"></div>`)
el('search').value=query
lookup()
}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()}
function lookup(c=filter){
filter=c
visit('/tu-vung'+(c<0?'':'/'+slugs[c]),'Từ vựng',{query:el('search').value})
main.querySelectorAll('.filters button').forEach((b,i)=>b.classList.toggle('active',i===c+1))
const query=norm(document.querySelector('#search').value)
let n=0,html=''
for(const t of topics){
 if(c!==-1&&c!==t.course)continue
 const matches=t.words.map(([en,vi],j)=>[en,vi,t.title].some(s=>norm(s).includes(query))?j:-1).filter(j=>j>=0)
 if(!matches.length)continue
 n+=matches.length
 html+=`<details class="panel" ${query?'open':''}><summary>${t.title}<small>${names[t.course]} · ${matches.length} từ</small></summary><p>${t.tip}</p>${matches.map(j=>word(t,j)).join('')}<div class="filters">${modes.map((m,k)=>`<button onclick="intro(${t.first+k})">${m}</button>`).join('')}</div></details>`
}
const pictureCount=query?picWords.filter(w=>picIn(w.t,picFilterForCourse(c))&&picMatches(w,query)).length:0
const pictures=pictureCount?'<button class="item" onclick="picHome(picFilterForCourse(filter),el(&quot;search&quot;).value)">'+pictureCount+' thẻ hình có IPA và âm thanh '+arrow+'</button>':''
document.querySelector('#results').innerHTML=pictures+'<b>'+n+' từ và cụm từ</b>'+html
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
 document.title=title+' · Lingo'
 history[restoring||routePath()===path?'replaceState':'pushState'](state,'',staticSite?'#'+path:path)
}
function quizPath(choice=null,result=false){
 visit(lessonPath()+(result?'/ket-qua':'/cau/'+(pos+1)),lessons[id].title,{id,page,pos,queue,points,miss,full,choice,result})
}
function route(){
 if(popup.open)popup.close()
 restoring=true
 try{
 const path=routePath().replace(/\/+$/,'')||'/'
 const [,root,key,part,group,last]=path.split('/')
 if(root==='hoc')return lab(key,part,group)
 if(root==='tu-vung-tranh')return picRoute(key,part)
 if(root==='mat-goc')return zeroRoute(key,part)
 if(root==='cham-ai')return studio(key,tests[+part+1]&&!isToe(+part+1)?+part+1:2,Math.max(0,Math.min(key==='writing'?1:2,Math.floor(Number(group)||1)-1)))
 if(root==='tu-hoc')return studyRoute(key,part)
 const c=slugs.indexOf(key),i=examSlugs.indexOf(key)
 if(root==='thi-thu'&&i>=0)return part==='ket-qua'?openExam(i,false,group,last):openExam(i,false,part,group)
 if(root==='khoa-hoc'&&c>=0)return course(c)
 if(root==='tu-vung')return vocabulary(c,history.state?.query||'')
 if(root==='luyen-tap')return practicePage(Math.max(0,c),types[skills.indexOf(part)]||types[0])
 if(root==='bai-hoc'&&lessons[Number(key)-1]){
  id=Number(key)-1
  const a=history.state
  page=a?.page??1
  if(a?.id===id&&a.queue){
   ;({pos,queue,points,miss,full}=a)
   if(a.result)return quizResult(false)
   const previous=a.choice
   question()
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
 return `<section class="panel" id="reference"><h3>Tra cứu ngữ pháp và từ vựng</h3>
 <input type="search" aria-label="Tìm lý thuyết" placeholder="Tìm thì, cấu trúc, từ gần nghĩa…" oninput="filterReference(this.value)">
 <p><small>S là chủ ngữ · V là nguyên mẫu · V2 là quá khứ · V3 là quá khứ phân từ. Với nhóm thì có trợ động từ, thêm not sau trợ động từ đầu tiên để phủ định hoặc đưa nó lên trước chủ ngữ để hỏi có/không.</small></p>
 ${chapters.map(([name,rows])=>`<details><summary>${name}</summary>${rows.split(/\r?\n/).map(row=>{
 const [title,form,use,example,note]=row.split('|')
 return `<article><h4>${title}</h4><b>${form}</b><p>${use}</p><p lang="en"><i>${example}</i></p><small>${note}</small></article>`
 }).join('')}</details>`).join('')}
 <p role="status" hidden>Không tìm thấy mục phù hợp.</p>
 ${link('Luyện 300 cấu trúc', "lab('patterns')")}</section><h3>Nguồn tham khảo và bài tập</h3>`
}
function filterReference(value){
 const fold=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d')
 const key=fold(value.trim())
 let total=0
 for(const group of document.querySelectorAll('#reference details')){
  let hits=0
  for(const row of group.querySelectorAll('article')){
   row.hidden=!fold(row.textContent+' '+group.firstElementChild.textContent).includes(key)
   if(!row.hidden)hits++
  }
  group.hidden=!hits
  group.open=!!key&&!!hits
  total+=hits
 }
 document.querySelector('#reference [role=status]').hidden=!!total
}

function resultMarks(items,missed,offset=0){
 const errors=new Set(missed)
 return '<div class="resultMarks">'+items.map((item,i)=>{
  const wrong=errors.has(item)
  return `<span class="${wrong?'bad':'good'}" aria-label="Câu ${i+1+offset} ${wrong?'sai':'đúng'}">${i+1+offset} ${wrong?'✗':'✓'}</span>`
 }).join('')+'</div>'
}
