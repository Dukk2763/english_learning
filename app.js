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
const referenceQuery=p===2&&restoring&&typeof history.state?.reference==='string'?history.state.reference:''
page=p
if(p<4)visit(paths[p],labels[p])
if(p===7)return learnHome()
if(p===5)return practicePage()
if(p===6)return examHome()
if(p===4)return vocabulary()
let total=Object.keys(scores).length,next=groups.flat().find(i=>!done(i))??-1
if(!p)return render(frontPage(total,next))
if(p===1)return render(heading('Tất cả khóa học')+zeroBanner()+cards()+heading('Kho từ theo chủ đề',link('Tra từ và nghe','show(4)'))+catalogue())
if(p===2){
const query=referenceQuery
render(heading('Thư viện tài liệu')+studyReference()+'<p>Bài luyện trên Lingo được biên soạn riêng, có tham khảo các dạng bài dưới đây. Các liên kết mở tài liệu gốc trong thẻ mới.</p>'+sources.map((s,i)=>`<section class="panel">${source(i)}<p>Bài luyện liên quan</p>${lessons.map((l,j)=>l.src==i&&!l.words?item(j):'').join('')+topics.filter(t=>t.src===i).map(topicRow).join('')}</section>`).join(''))
el('refQuery').value=query
filterReference(query)
return
}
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
in other words|nói cách khác|The service is complimentary. [In other words/On the contrary/For this reason alone], you don't have to pay.|Câu sau diễn đạt lại cùng một thông tin bằng từ dễ hiểu hơn, không đối lập với câu trước.`.split(/\r?\n#/).map((block,g)=>{
 const [head,...rows]=block.split(/\r?\n/)
 const [name,intro]=head.split('|')
 const cards=rows.map((line,i)=>{
  const [title,form,sentence,note]=line.split('|')
  const choices=sentence.match(/\[(.+?)\]/)[1],o=choices.split('/')
  return {title,form,example:sentence.replace('['+choices+']',o[0]),note,p:sentence.replace('['+choices+']','___'),a:o[0],o,g,i}
 })
 return {name,intro,cards,course:g===1?1:g===2?2:0,skill:g===4||g===6?'Ngữ pháp':'Từ vựng'}
})
function usageArticle(title,form,use,example,note,id){
 return `<article id="ref-${id}"><h4>${safe(title)}</h4><b>${safe(form)}</b>${use?'<p>'+safe(use)+'</p>':''}
 <p lang="en"><i>${safe(example)}</i></p><small>${safe(note)}</small>
 <div class="filters"><button onclick="loopSpeak(this.closest('article').querySelector('i').textContent)">▷ Nghe ví dụ</button><button onclick="focusReference()">Tìm mục khác ↑</button></div></article>`
}
function focusReference(){
 const field=el('refQuery')
 field.focus()
 field.select()
 field.scrollIntoView({block:'center'})
}
let usageRun
function usageQuiz(g,ids){
 const group=usageGroups[g]
 if(!group)return show(2)
 usageRun={g,queue:ids||group.cards.map(q=>q.i),pos:0,errors:[]}
 panelPage('/ly-thuyet/'+g,group.name,link('← Xem lý thuyết',`returnReference(${g})`)+'<section class="panel" id="usageQuiz">'+usageQuestion()+'</section>')
}
function usageQuestion(){
 const {g,queue,pos,errors}=usageRun
 const q=usageGroups[g].cards[queue[pos]]
 const task=taskPlus(q.a,q.example+' — '+q.note,q.o)
 currentPlus.errorKey='usage:'+g+':'+q.i
 currentPlus.log=ok=>{
  if(!ok)errors.push(q.i)
  el('resultPlus').innerHTML+=btn(pos+1<queue.length?'Câu tiếp theo':'Xem kết quả','nextUsage()')
 }
 return `<small>Câu ${pos+1}/${queue.length}</small><h3 lang="en">${safe(q.p)}</h3>${task}`
}
function nextUsage(){
 const r=usageRun,root=el('usageQuiz')
 if(!root||!currentPlus.done||r.pos>=r.queue.length)return
 stopPlayback()
 if(++r.pos<r.queue.length)root.innerHTML=usageQuestion()
 else root.innerHTML=heading('Đúng '+(r.queue.length-r.errors.length)+'/'+r.queue.length)+resultMarks(r.queue,r.errors)+
 (r.errors.length?btn('Làm lại câu sai','usageQuiz(usageRun.g,usageRun.errors)'):'')+link('Về tài liệu','returnReference(usageRun.g)')
 root.scrollIntoView({block:'start'})
}
function returnReference(g){
 show(2)
 const group=el('usageGroup'+g)
 group.open=true
 group.scrollIntoView({block:'start'})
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
  return `<details><summary>${name} · ${entries.length}</summary><div class="refList">${entries.map((line,i)=>usageArticle(...line.split('|'),g+'-'+i)).join('')}</div></details>`
 })
 for(const [g,group] of usageGroups.entries()){
  sections.push(`<details id="usageGroup${g}"><summary>${group.name} · ${group.cards.length}</summary>
  <p>${safe(group.intro)}</p>${btn('Tự kiểm tra 12 câu','usageQuiz('+g+')')}
  <div class="refList">${group.cards.map(q=>usageArticle(q.title,q.form,'',q.example,q.note,'usage-'+g+'-'+q.i)).join('')}</div></details>`)
 }
 return `<section class="panel" id="reference"><h3>Tra cứu lý thuyết</h3>
 <input id="refQuery" type="search" aria-label="Tìm lý thuyết" placeholder="Tìm thì, collocation, cụm từ…" oninput="filterReference(this.value)">
 <small role="status" id="referenceCount"></small>
 <p id="refLegend"><small>S = chủ ngữ · V = nguyên mẫu · V2 = quá khứ · V3 = quá khứ phân từ</small></p>
 <div class="refList">${sections.join('')}</div>
 ${link('Luyện 300 cấu trúc',"lab('patterns')")}</section><h3>Nguồn tham khảo và bài tập</h3>`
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
 el('referenceCount').textContent=total?(total+' mục'+(key?' phù hợp':' · 84 câu tự kiểm tra')):'Không tìm thấy. Thử từ khóa ngắn hơn hoặc bỏ dấu.'
 if(online)history.replaceState({...history.state,reference:value},'')
}

function resultMarks(items,missed,offset=0){
 const errors=new Set(missed)
 return '<div class="resultMarks">'+items.map((item,i)=>{
  const wrong=errors.has(item)
  return `<span class="${wrong?'bad':'good'}" aria-label="Câu ${i+1+offset} ${wrong?'sai':'đúng'}">${i+1+offset} ${wrong?'✗':'✓'}</span>`
 }).join('')+'</div>'
}
