// Stable keys 0–359 belong to the original flashcards.
const flashTopics=[...topics,...picTopics.map((t,i)=>({...t,course:Math.max(0,picLevel(i)-1)}))]
for(const w of picWords)deck.push({...w,key:360+w.id,t:45+w.t,topic:flashTopics[45+w.t],photo:w.id})
for(const w of picWords){
 if(picProgress.known[w.id]&&!learning.cards[360+w.id])learning.cards[360+w.id]={stage:1,day:dayKey()}
}
const patternTopics=addPatternCards()
const cardAudio=example=>{
 const w=cardQueue[0]
 if(w.photo!=null&&learning.accent!=='en-GB')picListen(w.photo,example?'example':'en')
 else speak(example?w.example:w.en)
}
const safe=escapeText
const actions=(list)=>'<div class="filters">'+list.map(([t,fn])=>`<button onclick="${fn}">${t}</button>`).join('')+'</div>'
function hub(){
 return `<section class="studyNav">${link('Bảng học tập','lab()')}${link('Lịch học',"lab('plan')")}${link('Mẫu câu',"lab('sentences')")}${link('Phát âm',"lab('ipa')")}${link('Tra từ','lookupBox()')}</section>`
}
function frontPage(total,next){
 const z=zeroNext(),lesson=total&&next>=0?lessons[next]:null
 const courseName=lesson?names[lesson.course]:z<42?'Tiếng Anh từ số 0':names[0]
 const title=lesson?lesson.title:z<36?zeroUnits[z].title:z<42?zeroReviews[z-36][0]:'Tiếng Anh cơ bản'
 const note=lesson?lesson.type+' · '+lesson.q.length+' câu hỏi':z<36?zeroUnits[z].rule:z<42?'Đọc đoạn văn ngắn và trả lời câu hỏi.':'Bạn đã hoàn thành 42 bài nền tảng. Chọn bài tiếp theo trong khóa cơ bản.'
 const open=lesson?'intro('+next+')':'zeroOpen('+z+')'
 const tracks=[['Tiếng Anh từ số 0','Pre-A1','zeroHome()',zeroCount(),42],...names.map((n,i)=>[n,['A1 – A2','Listening & Reading','Academic'][i],'course('+i+')',count(i),groups[i].length])]
 const links=[['Từ vựng và cấu trúc',"lab('patterns')",'300 bài'],['Từ vựng bằng hình ảnh','picHome()','3.000 từ'],['Phát âm IPA',"lab('ipa')",'44 âm'],['Mẫu câu thông dụng',"lab('sentences')",'500 câu'],['Ôn thẻ từ','flashHome()',deck.filter(due).length+' đến hạn'],['Thi thử có tính giờ','examHome()','20 đề'],['Lịch học',"lab('plan')",'30 – 90 ngày']]
 return `<div class="front">
 <section class="opening zeroBanner">
 <div class="lessonLead"><div class="chapter">${courseName} <span>/</span> ${lesson?'Bài '+(groups[lesson.course].indexOf(next)+1):z<42?'Bài '+(z+1)+' trong 42':'A1'}</div>
 <h1>${safe(title)}</h1><p>${safe(note)}</p>
 <div class="startLine"><button class="primary active" onclick="${open}">${total||zeroCount()?'Tiếp tục học':'Học bài đầu'} ${arrow}</button>${link('Kiểm tra đầu vào','placement()')}</div></div>
 <figure><img src="photos/10170.jpg" alt="Một cuốn sách đang mở"><figcaption><button onclick="picListen(170)" aria-label="Nghe phát âm book"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>book <span>/${picWords[170].ipa}/</span></button><button onclick="picTopic(17)">${picWords[170].vi} ${arrow}</button></figcaption></figure>
 </section>
 <div class="contents"><section><div class="row"><h2>Khóa học</h2>${link('Xem tất cả','show(1)')}</div>
 ${tracks.map(([name,level,fn,done,n],i)=>`<button class="courseLine" onclick="${fn}"><span>0${i+1}</span><div><b>${name}</b><small>${level}</small></div><small>${done?done+'/':''}${n} ${i?'phần':'bài'}</small>${arrow}</button>`).join('')}</section>
 <section><div class="row"><h2>Tự học</h2>${link('Bảng học tập','lab()')}</div>
 ${links.map(([name,fn,detail])=>`<button class="quickLine" onclick="${fn}">${name}<small>${detail}</small></button>`).join('')}</section></div>
 <section class="suggested">${heading('Bài học gợi ý',link('Lý thuyết và bài tập','show(5)'))}${groups.map(g=>item(g.find(k=>!done(k))??g[0])).join('')}</section></div>`
}
function examWeakness(){
 const stats=new Map()
 tests.forEach((t,i)=>{
  const attempt=readAttempt(i)
  if(!attempt?.done)return
  t.sections.slice(0,2).forEach((section,si)=>section.blocks.forEach(b=>b.qs.forEach((q,n)=>{
   const j=isToe(i)?b.part-1:si?readingType(q):5+b.part
   const label=(isToe(i)?'TOEIC ':'IELTS ')+partGroups(i)[j]
   const row=stats.get(label)||{label,i,j,n:0,ok:0}
   row.n++
   if(correct(q,attempt.answers[si][b.start+n]))row.ok++
   stats.set(label,row)
  })))
 })
 if(!stats.size)return ''
 return '<h3>Thi thử · Phần cần ôn trước</h3><small>Tính từ bài đã nộp gần nhất của mỗi đề trên máy này.</small>'+[...stats.values()].sort((a,b)=>a.ok/a.n-b.ok/b.n).map(x=>`<button class="item" onclick="lab('parts',${x.i},${x.j})">${x.label} · ${x.ok}/${x.n} · ${Math.round(x.ok*100/x.n)}% →</button>`).join('')
}
function todayPanel(){
 const n=Number(learning.days[dayKey()]||0),goal=learning.goal
 let streak=0
 while(learning.days[dayKey((n?0:-1)-streak)])streak++
 const xp=Object.values(learning.days).reduce((sum,x)=>sum+Number(x),0)*10
 const count=deck.filter(due).length
 return `<section class="studyHero">
 <div><small>HÔM NAY · ${new Date().toLocaleDateString('vi-VN')}</small>
 <h2>${n>=goal?'Đã đạt mục tiêu hôm nay':learning.plan?safe(learning.plan.target):'Còn '+(goal-n)+' lượt học hôm nay'}</h2>
 <p>${streak} ngày liên tiếp &nbsp; · &nbsp; ${xp.toLocaleString('vi-VN')} XP</p>
 <button onclick="lab('plan')">Mở lịch học →</button></div>
 <div class="goalMeter"><div style="--done:${Math.min(100,100*n/goal)}%"><strong>${n}/${goal}</strong></div>
 <label>Mục tiêu <select aria-label="Mục tiêu mỗi ngày" onchange="learning.goal=+this.value;saveLearning();lab()">${[5,10,20,30,50].map(x=>`<option ${x===goal?'selected':''}>${x}</option>`).join('')}</select></label></div>
 </section><div class="studyLinks">
 <button onclick="flashHome()"><b>${count}</b>Thẻ đến hạn</button>
 <button onclick="mistakes()"><b>${Object.keys(learning.errors).length}</b>Câu cần sửa</button>
 <button onclick="lab('settings')"><b>⚙</b>Cài đặt</button></div>`
}
function dashboard(){
 const week=Array.from({length:7},(_,i)=>dayKey(i-6)),counts=week.map(k=>+learning.days[k]||0)
 const total=Object.values(learning.days).reduce((a,b)=>a+Number(b),0)
 const weak=picTopics.map((t,i)=>[i,picErrors(i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const known=Object.values(learning.cards).filter(x=>x.stage>0).length
 return `<section class="panel"><div class="row"><h3>7 ngày gần nhất</h3><strong>${known} thẻ đã nhớ</strong></div>
 <div class="bars">${week.map((d,i)=>`<div>${counts[i]}<i style="height:${4+80*counts[i]/Math.max(1,...counts)}px"></i>${d.slice(8)}/${d.slice(5,7)}</div>`).join('')}</div>
 <div class="medals">${[1,50,250,1000].map((n,i)=>`<div class="${total>=n?'earned':''}"><b>${total>=n?'✓':'○'} ${['Khởi động','Chăm chỉ','Bền bỉ','Vượt mốc'][i]}</b><small>${Math.min(total,n)} / ${n} lượt</small></div>`).join('')}</div>
 <small>Mỗi lượt học được ghi nhận cộng 10 XP. Huy hiệu tính theo tổng lượt.</small>
 ${examWeakness()}
 ${Object.keys(learning.parts||{}).length?'<h3>Độ chính xác từng phần</h3>'+Object.entries(learning.parts).map(([id,stat])=>{const [t,j]=id.split('-').map(Number);return '<p>'+tests[t].name+' · '+partGroups(t)[j]+' · '+stat.ok+'/'+stat.n+'</p>'+track(stat.ok*4/stat.n)}).join(''):''}
 ${weak.length?'<h3>Chủ đề cần ôn</h3>'+actions(weak.slice(0,4).map(([i,n])=>[picTopics[i].title+' · '+n,'picReview('+i+')'])):''}
 ${(learning.history||[]).length?'<h3>Lịch sử thi</h3>'+learning.history.map(h=>'<p>'+safe(h)+'</p>').join(''):''}</section>`
}
const menu=[
 ['patterns','Từ vựng và cấu trúc','2.400 cụm từ · 300 cấu trúc · luyện đặt câu'],
 ['shadow','Shadowing','Ghi âm và so sánh nhịp với 36 đoạn mẫu'],
 ['chat','Hội thoại với AI','Luyện nói hoặc viết theo 20 tình huống'],
 ['tests','Kiểm tra cuối chương và cuối khóa','Làm bài tổng hợp rồi xem lời giải'],
 ['friends','Thử thách cùng bạn','Nhiệm vụ ngày và bảng xếp hạng nhóm'],
 ['admin','Quản trị','Học liệu và tài khoản'],
 ['plan','Kế hoạch 30, 60, 90 ngày','Chọn mục tiêu, trình độ và quỹ thời gian'],
 ['ipa','44 âm tiếng Anh','Khẩu hình · nghe mẫu · phân biệt âm'],
 ['grammar','Ghép câu từng bước','Sơ đồ · tìm lỗi sai · tự sửa'],
 ['dialog','100 hội thoại','Nghe từng lượt và luyện phản xạ'],
 ['read','100 bài đọc','Pre-A1 đến B1 · kiểm tra đọc hiểu'],
 ['sentences','500 mẫu câu','Dịch hai chiều · chép chính tả · xếp câu'],
 ['parts','Luyện từng phần thi','TOEIC 1–7 · IELTS theo dạng câu · phân tích lỗi'],
 ['writing','IELTS Writing và Speaking','Bài mẫu · phân tích · chủ đề nói'],
 ['awl','Từ học thuật','Tra cứu từ học thuật trong ngữ cảnh'],
 ['settings','Tùy chỉnh và tài khoản','Giao diện · nghe lặp · ngoại tuyến · đồng bộ']]
function lab(k='',n=0,m=0){
 page=7
 const item=menu.find(x=>x[0]===k)
 const title=item?.[1]||'Bảng học tập'
 n=Math.max(0,Math.min(499,Math.floor(+n)||0));m=Math.max(0,Math.min(99,Math.floor(+m)||0))
 visit('/hoc'+(item?'/'+k+'/'+n+'/'+m:''),title)
 const body=item?({patterns:patternPage,shadow,chat:voiceChat,tests:checkpoints,friends:socialPage,admin:manageSchool,plan,settings,ipa:ipaPage,grammar:grammarPage,dialog:storyPage,read:storyPage,sentences:sentencePage,parts:partPage,writing:writingPage,awl:academicPage})[k](n,m,k):
 todayPanel()+dashboard()+'<h3>Chọn nội dung học</h3><div class="studyGrid">'+menu.filter(([key])=>key!=='admin'||account?.role==='admin').map(([key,t,d])=>`<button class="item" onclick="lab('${key}')"><span>${t}<small>${d}</small></span>${arrow}</button>`).join('')+'</div>'+actions([['Ôn thẻ','flashHome()'],['Lỗi sai','mistakes()'],['Kiểm tra đầu vào','placement()']])
 render('<div class="quiz">'+back(item?'lab()':'show(0)',item?'Bảng học tập':'Trang chủ')+heading(title)+body+'</div>')
 if(k==='settings'&&window.caches){
  const status=el('downloadState')
  caches.match('/pack-ready').then(r=>{if(r&&!status.textContent)status.textContent='Đã tải gói ngoại tuyến trên trình duyệt này.'}).catch(()=>{})
 }
}
const targets=['Mất gốc → A1','Cơ bản → B1','TOEIC 450','TOEIC 650','TOEIC 900+','IELTS 4.0','IELTS 6.0','IELTS 8.0']
function selectPlus(id,values,val){
 return `<select id="${id}">${values.map(x=>`<option ${x==val?'selected':''}>${x}</option>`).join('')}</select>`
}
function plan(n){
 const placed=learning.placement.length===15?diagnostic.filter((q,i)=>q.a===learning.placement[i]).length:0
 const a=learning.plan||{target:targets[placed>=6?1:0],minutes:20,length:30,start:dayKey(),level:placed>=12?'Nâng cao':placed>=6?'Đã có nền':'Mới bắt đầu'}
 const idx=Math.max(0,targets.indexOf(a.target)),c=idx<2?0:idx<5?1:2
 const day=Math.min(+a.length,n||Math.max(1,1+Math.round((Date.parse(dayKey())-Date.parse(a.start))/86400000)))
 const stage=(day-1)/a.length
 const focus=stage<.34?'Xây nền':stage<.75?'Luyện theo kỹ năng':'Đánh giá và ôn lỗi'
 const topic=picTopics.map((_,i)=>i).filter(t=>picIn(t,[4,2,3][c]))[(day-1+idx*7)%100]
 const level=['Mới bắt đầu','Đã có nền','Nâng cao'].indexOf(a.level)
 const unit=Math.min(41,Math.floor(stage*42)+Math.max(0,level)*7)
 const tasks=[['Ôn '+picTopics[topic].title,'beginCards('+(45+topic)+')'],[zeroLabel(unit),'zeroOpen('+unit+')']]
 if(c&&(level>0||stage>=.34)){
  const routes={2:[0,1,4,1,2,5,6],3:[1,2,3,4,5,6,6],4:[6,3,5,2,6,4,1],5:[6,7,1,2,6,1,3],6:[7,8,2,4,5,1,3],7:[9,5,3,8,4,2,3]}
  const forms=tests.map((_,i)=>i).filter(i=>isToe(i)===(c===1))
  const j=routes[idx][(day-1)%7],t=forms[(Math.floor((day-1)/7)+(j>=4&&c===2?2:0))%10]
  tasks[1]=[tests[t].name+' · '+partGroups(t)[j],`lab('parts',${t},${j})`]
 }else if(!idx&&day<=14)tasks.push(['Khẩu hình và âm mẫu',`lab('ipa',${(day-1)*3})`])
 if(+a.minutes>=20)tasks.push([day%2?'Đọc hiểu':'Hội thoại',`lab("${day%2?'read':'dialog'}",${(day-1+level*25)%100})`])
 if(+a.minutes>=40)tasks.push(['Chính tả','lab("sentences",'+(day*3)+',2)'])
 if(+a.minutes>=60)tasks.push([c===2?'Viết và nói':c===1?'Luyện câu TOEIC':'Ngữ pháp từng bước',c===2?"lab('writing')":c===1?"lab('parts',1,4)":"lab('grammar',"+day+")"])
 if(day%7===0||stage>.75)tasks.push([c?'Thi thử':'Làm lại câu sai',c?'examHome()':'mistakes()'])
 return `<section class="panel"><div class="filters">${[['goalPlus',targets,a.target],['levelPlus',['Mới bắt đầu','Đã có nền','Nâng cao'],a.level],['minutesPlus',[10,20,40,60],a.minutes],['lengthPlus',[30,60,90],a.length]].map(([id,v,x],j)=>'<label>'+['Mục tiêu','Trình độ','Phút/ngày','Số ngày'][j]+' '+selectPlus(id,v,x)+'</label>').join('')}</div>
 ${btn('Bắt đầu từ hôm nay','startPlan()')}<small>Điểm đích là mục tiêu cá nhân. Đề thi thử cần buổi riêng.</small></section>
 <details><summary>Lịch học · ${Object.keys(a.checked||{}).length} ngày đã hoàn thành</summary>
 ${actions(Array.from({length:+a.length},(_,i)=>[(a.checked?.[i+1]?'✓ ':'')+(i+1),`lab('plan',${i+1})`]))}</details>
 <h3>Ngày ${day}/${a.length} · ${focus}</h3>${track(4*day/a.length)}
 ${tasks.map(([t,f],i)=>`<button class="item" onclick="${f.replaceAll('"','&quot;')}"><span>${i+1}. ${t}</span>${arrow}</button>`).join('')}
 ${learning.plan?btn(a.checked?.[day]?'Bỏ đánh dấu hoàn thành':'Hoàn thành ngày '+day,`toggleDay(${day})`):''}
 ${actions([['Ngày trước',"lab('plan',"+Math.max(1,day-1)+")"],['Hôm nay',"lab('plan')"],['Ngày sau',"lab('plan',"+(day+1)+")"]])}`
}
function toggleDay(day){
 const checked=learning.plan.checked??={}
 if(checked[day])delete checked[day]
 else checked[day]=true
 saveLearning()
 lab('plan',day)
}
function startPlan(){
 learning.plan={target:el('goalPlus').value,level:el('levelPlus').value,minutes:+el('minutesPlus').value,length:+el('lengthPlus').value,start:dayKey()}
 saveLearning();lab('plan')
}
const popup=document.createElement('dialog')
popup.className='lookup';document.body.append(popup)
function onBackdrop(event){
 const r=popup.getBoundingClientRect()
 return event.target===popup && (event.clientX<r.left||event.clientX>=r.right||event.clientY<r.top||event.clientY>=r.bottom)
}
let startedOutside=false
popup.addEventListener('pointerdown',event=>{startedOutside=onBackdrop(event)})
popup.addEventListener('click',event=>{
 if(startedOutside&&onBackdrop(event))popup.close()
 startedOutside=false
})
function lookupBox(s=''){
 popup.setAttribute('aria-labelledby','lookupTitle')
 popup.innerHTML=`<header class="dictHead"><div class="dictTitle"><h3 id="lookupTitle">Từ điển Anh – Việt</h3><button aria-label="Đóng" onclick="popup.close()"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5L19 19M19 5L5 19"/></svg></button></div>
 <div class="dictSearch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="quick" aria-label="Tìm từ" oninput="findPlus(this.value)" placeholder="Nhập từ hoặc cụm từ" autocomplete="off"><button id="clearQuery" aria-label="Xóa từ tìm kiếm" onclick="el('quick').value='';findPlus('');el('quick').focus()">Xóa</button></div></header><div id="matches"></div>`
 el('quick').value=s;popup.showModal();findPlus(s);el('quick').focus();el('quick').select()
}
function entryHTML(w){
 const id=w.photo
 const sound=id==null?`speak(deck[${w.key}].en)`:`picListen(${id})`
 const type=id==null?'':wordTypes(w.en)
 const audio=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>`
 return `<section class="entry"><div class="entryTop"><div><h2 lang="en">${safe(w.en)}</h2>
 <div class="phonetic">${w.ipa?'/'+safe(w.ipa)+'/':''} ${type}</div><strong>${safe(w.vi)}</strong></div>
 ${id==null?'':`<img src="${pictureArt[id]}" alt="${safe(w.vi)}">`}</div>
 <div class="wordActions"><button onclick="${sound}">${audio} Nghe</button>${starButton(w.key)}</div>
 <div class="sentenceBlock"><button lang="en" onclick="${id==null?`speak(deck[${w.key}].example)`:`picListen(${id},'example')`}">${safe(w.example)} ${audio}</button>${id!=null?`<p>${safe(pictureTranslations[id])}</p>`:w.translation?`<p>${safe(w.translation)}</p>`:''}</div>
 ${w.topic.tip?safe(w.topic.tip):lexDetails(w.en,true)}
 ${id!=null?`<details><summary>Báo lỗi thẻ</summary>${actions([['Ảnh sai nghĩa','flagPic('+id+',0,this)'],['Dịch chưa chuẩn','flagPic('+id+',1,this)']])}</details>`:''}</section>`
}
function findPlus(s){
 const q=norm(s),root=el('matches')
 el("clearQuery").hidden=!s
 root.scrollTop=0
 if(!q){root.textContent='Bôi đen một cụm từ hoặc nhấp đúp vào từ trong bài để tra nhanh.';return}
 const rank=w=>(norm(w.en)===q?0:norm(w.vi)===q?2:4)+(w.photo==null?1:0)
 const hits=deck.filter(w=>norm(w.en).includes(q)||norm(w.vi).includes(q)).sort((a,b)=>rank(a)-rank(b)).slice(0,8)
 const related=Object.hasOwn(wordData.lex,q)||wordData.awl.includes(q)
 const head=related&&!hits.some(w=>norm(w.en)===q)?'<h3>'+safe(q)+'</h3>'+link('Nghe từ',"loopSpeak(el('quick').value)")+lexDetails(q,true):hits.length?entryHTML(hits.shift()):'Chưa có trong kho ngoại tuyến.'
 root.innerHTML=head+hits.map(w=>`<details><summary>${safe(w.en)} · ${safe(w.vi)}</summary>${entryHTML(w)}</details>`).join('')+`<a class="dictSource" href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(s.trim().replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra trên Cambridge ↗</a>`
}

const posNames={noun:'Danh từ',verb:'Động từ',adj:'Tính từ',adv:'Trạng từ'}
function wordTypes(en){
 const k=en.toLowerCase()
 const names=wordData.labels[k]||[...new Set((wordData.lex[k]||[]).map(([p])=>posNames[p]||p))].join(' · ')
 return '<small class="wordType">'+safe(names)+'</small>'
}
function lexDetails(en,compact=false){
 const k=en.toLowerCase(),data=Object.hasOwn(wordData.lex,k)?wordData.lex[k]:[],ex=Object.hasOwn(wordData.examples,k)?wordData.examples[k]:[]
 const phrases=Object.hasOwn(wordData.phrases,k)?wordData.phrases[k]:[]
 const notes=Object.hasOwn(wordData.relations,k)?wordData.relations[k]:null
 const guide=notes?'<div class="usageBox">'+notes.map((v,i)=>v?'<div><b>'+['Gần nghĩa','Đối nghĩa hoặc tương phản','Họ từ','Cụm thường dùng'][i]+'</b> · '+safe(v)+'</div>':'').join('')+'</div>':''
 const info=guide+(Object.hasOwn(wordData.usage,k)&&!notes?'<p>Cụm từ trong ví dụ · <b>'+safe(wordData.usage[k])+'</b></p>':'')+(!compact&&Object.hasOwn(wordData.labels,k)?'<p>'+wordData.labels[k]+' · theo ngữ cảnh thẻ</p>':'')+(phrases.length?'<p><b>Cụm thường gặp</b><br>'+safe(phrases.join(' / '))+'</p>':'')
 const senses=data.map(([p,g,s,a,f])=>`<details><summary>${posNames[p]||p} · ${safe(g)}</summary>${[s,a,f].map((r,i)=>r.length?'<p>'+['Gần nghĩa','Trái nghĩa','Họ từ'][i]+' · '+safe([...new Set(r)].join(', '))+'</p>':'').join('')}</details>`).join('')
 const examples=ex.map(([e,v,credit])=>`<p><button class="picSentence" lang="en" onclick="loopSpeak(this.textContent)">${safe(e)}</button>${safe(v.replace('quả tào','quả táo'))}<small>${safe(credit)}</small></p>`).join('')
 return info+(compact&&examples?'<details><summary>Thêm ví dụ ('+ex.length+')</summary>'+examples+'</details>':examples)+(compact&&senses?'<details><summary>Nghĩa tiếng Anh và từ liên quan</summary>'+senses+'</details>':senses)+
 '<details><summary>Nguồn · Princeton WordNet và Tatoeba</summary><a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">Tatoeba · CC BY 2.0 France</a><p>Nghĩa tham khảo có thể khác ngữ cảnh của thẻ.</p>'+safe(wordData.license)+'</details>'
}
function flagPic(i,k,b){
 const note=prompt('Ghi chú hoặc đề xuất cách sửa (có thể bỏ trống)')
 if(note===null)return
 learning.feedback??={}
 learning.feedback[i+'-'+k]={date:dayKey(),note:note.trim().slice(0,500)}
 saveLearning();b.textContent='Đã ghi nhận trên máy'
}
document.addEventListener('mouseup',e=>{
 if(!main.contains(e.target)||e.target.closest('button,a,input,textarea')||el('listen')||session?.end&&page===6)return
 let text=getSelection().toString().trim()
 if(!text&&e.target.closest('[lang=en],article,blockquote')&&document.caretRangeFromPoint){
  const r=document.caretRangeFromPoint(e.clientX,e.clientY)
  if(r?.startContainer.nodeType===3){
   const s=r.startContainer.textContent,i=r.startOffset
   text=(s.slice(0,i).match(/[a-z'-]+$/i)?.[0]||'')+(s.slice(i).match(/^[a-z'-]+/i)?.[0]||'')
  }
 }
 if(text&&text.length<65&&/[a-z]/i.test(text))lookupBox(text)
})
let installOffer
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installOffer=event
 if(el('installLingo'))el('installLingo').hidden=false
})
window.addEventListener('appinstalled',()=>{installOffer=null;if(el('installLingo'))el('installLingo').hidden=true})
async function installLingoApp(){
 if(!installOffer)return
 const event=installOffer
 installOffer=null
 el('installLingo').hidden=true
 await event.prompt()
}
function reports(){
 return Object.entries(learning.feedback||{}).flatMap(([key,value])=>{
  if(!/^\d{1,4}-[01]$/.test(key))return []
  const [id,k]=key.split('-'),word=picWords[id]
  return word?[{key,word:word.en,meaning:word.vi,image:'photos/'+(10000+Number(id))+'.jpg',type:+k?'Bản dịch':'Ảnh',date:value?.date||String(value),note:value?.note||''}]:[]
 })
}
function exportFeedback(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(reports(),null,2)],{type:'application/json'}))
 a.download='lingo-feedback-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function reportList(){
 return reports().map(r=>`<p><b>${safe(r.word)}</b> · ${r.type} · ${safe(r.date)}<br>${safe(r.note)} <button class="link" onclick="delete learning.feedback['${r.key}'];saveLearning();el('reportList').innerHTML=reportList()">Gỡ báo cáo</button></p>`).join('')+(reports().length?btn('Xuất tệp JSON','exportFeedback()'):'Chưa có phản hồi.')
}
function settings(){
 return `<section class="panel"><h3>Đọc và nghe</h3>${actions([['Sáng / tối','setNight()']])}
 <label>Giọng ${selectPlus('accent',['en-US','en-GB'],learning.accent)}</label>
 <label>Tốc độ ${selectPlus('speed',[0.6,0.8,1,1.2],learning.speed||1)}</label>
 <label>Lượt nghe ${selectPlus('repeat',[1,2,3,5],learning.repeat)}</label>
 ${btn('Lưu và nghe thử','setVoice()')}<p>Giọng Anh phụ thuộc giọng cài trên thiết bị. Tệp có sẵn dùng giọng Mỹ.</p></section>
 <section class="panel"><h3>Học ngoại tuyến</h3><p><button id="installLingo" ${installOffer?'':'hidden'} onclick="installLingoApp()">Cài Lingo</button> Trên Android, mở menu trình duyệt và chọn Cài đặt ứng dụng. Trên iPhone, mở Safari, chọn Chia sẻ rồi Thêm vào màn hình chính. Cần HTTPS trên điện thoại.</p><p> Gói đầy đủ gồm ảnh và âm thanh, cần khoảng 400 MB trống.</p>${btn('Tải về máy','offlinePack(this)')}<p id="downloadState"></p></section>
 ${accountUI()}<details class="panel"><summary>Phản hồi đã lưu</summary><div id="reportList">${reportList()}</div></details>`
}
function themeState(){
 el('themeSwitch')?.setAttribute('aria-pressed',String(!!learning.night))
 document.querySelector('meta[name="theme-color"]').content=learning.night?'#10272a':'#07574e'
}
function setNight(){document.documentElement.classList.toggle('night');learning.night=document.documentElement.classList.contains('night');themeState();saveLearning()}
function setVoice(){Object.assign(learning,{accent:el('accent').value,speed:+el('speed').value,repeat:+el('repeat').value});saveLearning();loopSpeak('Good morning. How are you today?')}
function loopSpeak(text,rate=1,accent=learning.accent){
 if(!window.speechSynthesis)return alert('Thiết bị không có giọng đọc.')
 speechSynthesis.cancel()
 for(let i=0;i<(learning.repeat||1);i++){
  const u=new SpeechSynthesisUtterance(text);u.lang=accent||'en-US';u.rate=(learning.speed||1)*rate;speechSynthesis.speak(u)
 }
}
document.documentElement.classList.toggle('night',!!learning.night);themeState()
let account=null
function accountUI(){
 return `<section class="panel"><h3>Đồng bộ tiến độ</h3><small>Dùng cùng máy chủ Lingo. Đồng bộ điểm, thẻ, lộ trình và lỗi đã lưu. Bài thi đang làm và bản ghi âm chỉ ở máy này. Đăng xuất vẫn giữ dữ liệu trình duyệt.</small>
 ${account?'<p>'+safe(account.name)+' · phiên bản '+account.version+'</p>'+actions([['Lưu lên máy chủ',"syncPlus('push')"],['Khôi phục từ máy chủ',"syncPlus('pull')"],['Đăng xuất',"syncPlus('logout')"]]):
 `<input id="acct" placeholder="Tên đăng nhập · 3–32 ký tự a-z, 0-9, _ hoặc -"><input type="password" id="pwd" placeholder="Mật khẩu từ 10 ký tự">${actions([['Đăng ký',"syncPlus('signup')"],['Đăng nhập',"syncPlus('login')"]])}`}
  ${account?`<label><input type="checkbox" id="syncToggle" onchange="autoSync(this.checked)" ${autoState?'checked':''}> Đồng bộ tự động trong phiên</label><small>Kiểm tra mỗi 12 giây. Nhận bản mới ở trang chủ, bảng học tập hoặc cài đặt để tránh ngắt bài. Nếu hai bản khác nhau, hãy chọn lưu hoặc khôi phục.</small>${account.role==='admin'?link('Quản trị',"lab('admin')"):''}`:''}
 <p id="syncStatus"  role="status"></p></section>`
}
const synced=['lingoPractice1','lingoPictures1','lingoZero1','lingoV1']
async function syncPlus(action){
 if(autoState)autoSync(false)
 const status=el('syncStatus')
 try{
  if(action==='push'&&account.version&&!confirm('Thay bản đã lưu trên máy chủ bằng tiến độ máy này?'))return
  const body=account?{action,version:account.version}:{action,name:el('acct').value.trim().toLowerCase(),password:el('pwd').value}
  if(action==='push'&&account.version!== (await schoolAPI('pull')).version){
   const latest=await schoolAPI('pull')
   if(!confirm('Đã có tiến độ mới trên máy chủ. Vẫn thay bằng bản máy này?'))return
   body.version=latest.version
  }
  if(action==='push')body.data=JSON.stringify(synced.map(k=>localStorage.getItem(k)))
  const res=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json',Authorization:account?.token||''},body:JSON.stringify(body)})
  if(!res.ok){
   if(res.status===401&&account){account=null;lab('settings');return}
   status.textContent=({409:'Tên đã dùng hoặc có bản mới trên máy chủ. Hãy đăng nhập lại và kiểm tra.',401:'Sai tài khoản hoặc mật khẩu.',429:'Thử lại sau một phút.'})[res.status]||'Kiểm tra thông tin đăng ký và kết nối máy chủ.';return
  }
  const result=await res.json()
  if(action==='pull'){
   if(!result.data){status.textContent='Chưa có bản lưu.';return}
   if(!confirm('Thay tiến độ hiện tại trên trình duyệt bằng bản đã lưu?'))return
   restoreProgress(result.data);account.version=result.version
   lab('settings');syncNotice('Đã khôi phục tiến độ.');return
  }
  account=action==='logout'?null:{...account,...result,name:account?.name||body.name}
  lab('settings');el('syncStatus').textContent=action==='push'?'Đã lưu tiến độ.':account?'Đã đăng nhập.':'Đã đăng xuất.'
 }catch{status.textContent='Không đồng bộ được. Kiểm tra máy chủ hoặc dung lượng lưu trữ.'}
}
async function offlinePack(b){
 b.disabled=true
 const status=el('downloadState')
 try{
  if(!navigator.serviceWorker)throw Error()
  status.textContent='Đang chuẩn bị tải…'
  const reg=await navigator.serviceWorker.ready
  const ch=new MessageChannel()
  ch.port1.onmessage=e=>{status.textContent=e.data.label;if(e.data.done)b.disabled=false}
  reg.active.postMessage('pack',[ch.port2])
 }catch{status.textContent='Cần HTTPS hoặc localhost và trình duyệt hỗ trợ học ngoại tuyến.';b.disabled=false}
}
if('serviceWorker' in navigator&&online)navigator.serviceWorker.register('/sw.js').catch(()=>{})
applyArt()
loadMaterials()
boot()
