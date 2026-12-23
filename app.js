const main=document.querySelector('main'),nav=document.querySelector('nav'),names=['Tiếng Anh cơ bản','TOEIC','IELTS'],colors=[['#d9f5ea','#007964'],['#deedff','#295fb8'],['#eee6ff','#7446b7']],labels=['Trang chủ','Khóa học','Tài liệu','Tiến độ','Từ vựng','Luyện tập','Thi thử','Tự học']
const arrow='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12H20M13 5L20 12 13 19"/></svg>'
let scores={},page=0,id,pos,points,queue,miss,locked
try{scores=JSON.parse(localStorage.lingoV1||'{}')}catch{}
function render(html){
stopZero()
releaseVoice()
haltExam()
window.speechSynthesis?.cancel()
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
if(!p)return render(`<section class="hero">${hero}<div class="copy"><div class="tag"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 19V5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19M12 6V20"/></svg> HỌC TIẾNG ANH MỖI NGÀY</div><h1>Từng bước nhỏ,<br><em>tiến bộ mỗi ngày.</em></h1><p>Từ những câu đầu tiên đến luyện thi TOEIC và IELTS</p>${btn(total?next<0?'Ôn tập ngay':'Tiếp tục học':'Bắt đầu học',total&&next>=0?'intro('+next+')':total?'show(1)':'zeroHome()')}</div></section>${hub()}${zeroBanner()}${picJump()}<div class="shortcuts"><button onclick="show(7)">Góc tự học · ${deck.filter(due).length} thẻ đến hạn ${arrow}</button><button onclick="placement()">Kiểm tra đầu vào ${arrow}</button><button onclick="show(5)">Lý thuyết và bài tập ${arrow}</button><button onclick="show(6)">Thi thử có tính giờ ${arrow}</button></div>`+heading('Lộ trình học',link('Tất cả khóa học','show(1)'))+cards()+heading('Bài học gợi ý',link('Tra từ','show(4)'))+names.map((_,i)=>item(groups[i].find(k=>!done(k))??groups[i][0])).join(''))
if(p===1)return render(heading('Tất cả khóa học')+zeroBanner()+cards()+heading('Kho từ theo chủ đề',link('Tra từ và nghe','show(4)'))+catalogue())
if(p===2)return render(heading('Thư viện tài liệu')+'<p>Bài luyện trên Lingo được biên soạn riêng, có tham khảo các dạng bài dưới đây. Các liên kết mở tài liệu gốc trong thẻ mới.</p>'+sources.map((s,i)=>`<section class="panel">${source(i)}<p>Bài luyện liên quan</p>${lessons.map((l,j)=>l.src==i&&!l.words?item(j):'').join('')+topics.filter(t=>t.src===i).map(topicRow).join('')}</section>`).join(''))
render(heading('Tiến độ của tôi')+dashboard()+zeroBanner()+picJump()+daily()+`<div class="panel"><h3>${total}/${lessons.length} phần đã học</h3>${track(4*total/lessons.length)}<p>Tổng số câu đúng theo kết quả tốt nhất từng bài · ${Object.values(scores).reduce((a,b)=>a+b,0)}/${lessons.reduce((a,l)=>a+l.q.length,0)}</p><small>Kết quả được lưu trong trình duyệt này.</small></div>`+names.map((n,i)=>heading(n+' · '+count(i)+'/'+groups[i].length)+list(i)).join(''))}
function item(i){let l=lessons[i];return `<button class="item" onclick="intro(${i})"><span class="pill" style="background:${colors[l.course][0]}">${String(groups[l.course].indexOf(i)+1).padStart(2,'0')}</span><span>${l.title}<small>${l.type} · ${done(i)?'Tốt nhất '+scores[i]+'/'+l.q.length:l.q.length+' câu hỏi'}</small></span>${arrow}</button>`}
function list(i){return groups[i].filter(k=>!lessons[k].words).map(item).join('')+heading('15 chủ đề từ vựng',link('Tra từ','vocabulary('+i+')'))+catalogue(i)}
function course(i){page=1;visit('/khoa-hoc/'+slugs[i],names[i]);render(back('show(1)','Khóa học')+heading(names[i])+(i===0?zeroBanner()+picJump(4):picJump(picFilterForCourse(i)))+track(4*count(i)/groups[i].length)+list(i))}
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
render('<div class="quiz">'+back('intro(id)','Về bài học')+heading(l.title)+`${l.type} · Câu ${pos+1}/${queue.length}${track(4*pos/queue.length)}${l.sound?'<audio controls src="'+l.sound+'"></audio>':''}${l.passage?'<blockquote>'+l.passage+'</blockquote>':''}${prompt.startsWith('~')?'<button class="link" onclick="speak()">▶ Nghe tiếng Anh</button><details><summary>Xem lời thoại</summary>'+prompt.slice(1)+'</details>':'<h3>'+prompt+'</h3>'}${a.map((o,j)=>`<button class="item" data-index="${o.i}" onclick="answer(${o.i})">${'ABCD'[j]}. &nbsp; ${o.s}</button>`).join('')}<div aria-live="polite" id="feedback"></div></div>`)}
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
render('<div class="quiz">'+heading('Kết quả · '+lessons[id].title)+`<div class="panel"><h3>Bạn trả lời đúng ${points}/${queue.length} câu</h3>${track(4*points/queue.length)}${warning}${!full?'<small>Lượt ôn câu sai không thay đổi điểm toàn bài.</small>':''}${miss.length?btn('Ôn câu sai','start(miss)'):''}${btn('Làm lại toàn bài','start()')}<br>${page===7&&!full?link('Về sổ câu sai','mistakes()'):nextId()!=null?link('Bài tiếp theo','intro(nextId())'):link('Xem tiến độ','show(3)')}</div></div>`)}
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
function vocabulary(c=-1){
page=4;filter=c
render(heading('Kho từ vựng',link('Ôn thẻ','flashHome()'))+picJump()+`<input id="search" type="search" placeholder="Tìm từ, nghĩa hoặc chủ đề…" aria-label="Tra từ" oninput="lookup()"><div class="filters">${['Tất cả',...names].map((n,i)=>`<button onclick="lookup(${i-1})">${n}</button>`).join('')}</div><div id="results"></div>`)
lookup()
}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()}
function lookup(c=filter){
filter=c
visit('/tu-vung'+(c<0?'':'/'+slugs[c]),'Từ vựng')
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
let restoring=false
function visit(path,title,state={}){
 if(!online)return
 document.title=title+' · Lingo'
 history[restoring||location.pathname===path?'replaceState':'pushState'](state,'',path)
}
function quizPath(choice=null,result=false){
 visit(lessonPath()+(result?'/ket-qua':'/cau/'+(pos+1)),lessons[id].title,{id,page,pos,queue,points,miss,full,choice,result})
}
function route(){
 restoring=true
 try{
 const path=location.pathname.replace(/\/+$/,'')||'/'
 const [,root,key,part,group,last]=path.split('/')
 if(root==='hoc')return lab(key,part,group)
 if(root==='tu-vung-tranh')return picRoute(key,part)
 if(root==='mat-goc')return zeroRoute(key,part)
 if(root==='cham-ai')return studio(key,tests[+part+1]&&!isToe(+part+1)?+part+1:2,Math.max(0,Math.min(key==='writing'?1:2,Math.floor(Number(group)||1)-1)))
 if(root==='tu-hoc')return studyRoute(key,part)
 const c=slugs.indexOf(key),i=examSlugs.indexOf(key)
 if(root==='thi-thu'&&i>=0)return part==='ket-qua'?openExam(i,false,group,last):openExam(i,false,part,group)
 if(root==='khoa-hoc'&&c>=0)return course(c)
 if(root==='tu-vung')return vocabulary(c)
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
