const studyHub={
 get data(){return desk.data},
 init(){
  desk.sounds.push(...practiceData[1])
  const paths=new Set(clips.map(c=>c.path))
  for(let j=0;clips.length<1000&&j<3000;j++){
   const w=picWords[j*997%3000],path='audio/pic-'+w.id+'-example.mp3'
   if(!paths.has(path))clips.push({l:{title:picTopics[w.t].title+' · '+w.en,course:deck.find(v=>v.photo===w.id)?.topic.course??0},text:w.example,path,k:0})
  }
  this.style()
  this.data.seq??=0
  for(const {item} of Object.values(this.data.quickErrors||{}))if(!item.quickId)this.record(item,'Luyện nhanh',false)
  let active=Date.now(),last=active
  for(const e of ['pointerdown','keydown','scroll','input'])addEventListener(e,()=>active=Date.now(),{passive:true})
  const tick=()=>{
   const t=Date.now(),gap=t-last;last=t
   if(this.reloading||document.hidden||t-active>90000||gap>35000)return
   const times=this.data.time??={}
   times[dayKey()]=(times[dayKey()]||0)+Math.round(gap/1000)
   if(JSON.parse(localStorage.lingoPractice1||'{}').workspace?.seq===this.data.seq){
    const copy=JSON.parse(localStorage.lingoPractice1||'{}')
    if(copy.workspace){copy.workspace.time=times;try{localStorage.lingoPractice1=JSON.stringify(copy)}catch{}}
   }
   this.remind()
  }
  setInterval(tick,30000)
  addEventListener('pagehide',tick)
  document.addEventListener('visibilitychange',()=>{last=active=Date.now()})
  document.addEventListener('selectionchange',()=>this.selection())
  addEventListener('scroll',()=>this.progress(),{passive:true})
 },
 record(q,title,ok){
  const d=this.data,info=d.quickInfo??={},key=upgrade.identity(q,title)
  const original=d.quickErrors?.[key]?.item
  if(ok&&!original&&!q.quickId){
   const course=q.course??q.w?.topic.course??(/TOEIC|Part [57]/.test(title)?1:/IELTS/.test(title)?2:0)
   const skill=q.skill||(q.listen?'Nghe':/Part 7|Reading/.test(title)?'Đọc hiểu':/ngữ pháp|Part 5|câu/i.test(title)?'Ngữ pháp':'Từ vựng')
   const group=100000000+course*10+["Nghe","Đọc hiểu","Ngữ pháp","Viết","Từ vựng"].indexOf(skill)
   info[group]={course,skill,title,prompt:""}
   recordError("quick:"+group,true);return
  }
  const id=q.quickId||original?.quickId||(d.seq=(d.seq||0)+1)
  if(!Number.isSafeInteger(id)||id<1)return
  q.quickId=id
  const course=q.course??q.w?.topic.course??(/TOEIC|Part [57]/.test(title)?1:/IELTS/.test(title)?2:0)
  const skill=q.skill||(q.listen?'Nghe':/Part 7|Reading/.test(title)?'Đọc hiểu':/ngữ pháp|Part 5|câu/i.test(title)?'Ngữ pháp':'Từ vựng')
  q.course=course;q.skill=skill
  info[id]??={course,skill,title,prompt:q.p}
  recordError('quick:'+id,ok)
  if(ok&&d.retry&&q.originQuiz==="TOEIC · Part 5")delete d.retry[q.p]
 },
 review(id){
  const r=Object.values(this.data.quickErrors||{}).find(x=>x.item.quickId===id)
  if(!r)return mistakes()
  desk.quiz([r.item],0,'Ôn câu sai')
  desk.dialog.addEventListener('close',()=>{if(routePath().includes('cau-sai'))mistakes()},{once:true})
 },
 draftHTML(){
  const list=Object.values(this.data.quizzes||{})
  return list.length?'<details open><summary>Bài luyện đang làm</summary><p>Chọn tên bài để làm tiếp. Xóa bài dở sẽ bỏ các câu trả lời đã lưu của lượt đó.</p>'+list.map((r,i)=>'<button class="item" onclick="studyHub.resume('+i+')">'+safe(r.title)+' · '+new Date(r.start).toLocaleString('vi-VN')+' · '+r.log.length+'/'+r.qs.length+' →</button><button class="link" onclick="upgrade.drop('+i+')">Xóa bài dở</button>').join('')+'</details>':''
 },
 refreshDrafts(){if(el('pendingPractice'))el('pendingPractice').innerHTML=this.draftHTML()},
 resume(i){
  const r=Object.values(this.data.quizzes||{})[i]
  if(!r)return
  const qs=r.qs.map(q=>({...q,w:deck.find(w=>w.key===q.card)}))
  desk.quiz(qs,r.seconds,r.title,'',{...r,log:r.log.map((x,j)=>({...x,q:qs[j]}))})
 },
 explainGap(p,a,s,word,vi,preps){
  const [left,right]=p.split('___')
  const before=left.trim().split(/\s+/).slice(-2).join(' ')
  const after=right.trim().split(/\s+/).slice(0,2).join(' ')
  const context=[before,a,after].filter(Boolean).join(' ').replace(/[.,;?!]+$/,'')
  const tip=preps?'Đối chiếu cụm “'+context+'” trong bản gốc. Các cách dùng thường gặp của “'+a+'” gồm '+this.particles[a]+'.':
   /\b(can|could|should|must|will|would|may|might|shall)\s+$/i.test(left)&&!/^(not|never|always|also|still|often|only)\b/i.test(a)?
   'Sau động từ khuyết thiếu, động từ chính ở dạng nguyên mẫu. Đọc cả cụm “'+context+'” để kiểm tra vị trí của từ cần điền.':
   /\b(a|an)\s+$/i.test(left)?'Trong cụm “'+context+'”, mạo từ mở đầu một cụm danh từ đếm được số ít. Chọn a hay an dựa trên âm đầu của từ theo sau.':
   a.includes(' ')?'Cần đối chiếu cả cụm “'+a+'” với nghĩa “'+vi+'”, rồi đọc liền mạch “'+context+'”.':
   'Đối chiếu nghĩa “'+vi+'” với cách dùng của “'+a+'” trong cụm “'+context+'”.'
  return s+' · '+word+' — '+vi+'. '+tip
 },
 reasons(q){
  const bank=desk.bank??=desk.makeBank()
  return '<details><summary>Đối chiếu từng phương án</summary>'+q.o.map(x=>{
   const original=q.p.replace('___',q.a)
   const row=bank.find(r=>r[0]===x&&(x!==q.a||r[2]===original))
   const vi=(q.preps&&this.particles[x])||row?.[1]||deck.find(w=>w.en===x)?.vi
   const example=x===q.a?original:q.preps?'Cách ghép khác bản gốc · '+q.p.replace('___',x):row?.[2]
   return '<p><b>'+safe(x)+'</b> · '+safe(vi||'')+(x===q.a?' ✓ Câu gốc':'')+(example?'<br>'+safe(example):'')+'</p>'
  }).join('')+'</details>'
 },
 scale(raw){
  const v=raw.map(x=>5+5*Math.round(98*x/100))
  return '<b>Chỉ số luyện tập '+v.reduce((a,b)=>a+b,0)+'/990</b> · Nghe '+v[0]+' · Đọc '+v[1]+'. Mỗi phần nội suy tuyến tính 5–495 và làm tròn đến 5 điểm. Không dùng để dự đoán điểm thi thật.'
 },
 result(i,a){
  const v=[0,1].map(j=>mark(i,a,j)),d=this.data
  const results=d.results??=[]
  const errors={}
  tests[i].sections.slice(0,2).forEach((s,j)=>s.blocks.forEach(b=>b.qs.forEach((q,k)=>{
   const value=a.answers[j]?.[b.start+k]
   if(correct(q,value))return
   const kind=!value?(a.timedOut?.[j]?'Bỏ trống khi hết giờ':'Bỏ trống'):!j?'Nghe':/infer|imply|suggest|probably/i.test(q.p)?'Suy luận':/meaning|closest|word|synonym/i.test(q.p)?'Từ vựng':isToe(i)&&b.part===5?'Điền câu':'Đọc hiểu'
   errors[kind]=(errors[kind]||0)+1
  })))
  const seen=d.examSeen??=Object.fromEntries(results.map(x=>[x.i,true]))
  results.unshift({i,v,errors,date:dayKey(),repeat:!!seen[i],times:a.times});seen[i]=true;results.splice(80)
 },
 page(path,exam){
  if(!el('studyDock'))return
  el('textActions')?.remove()
  el('readBar')?.remove()
  if(main.querySelector('article,blockquote,#parallelText,.passage')){
   main.insertAdjacentHTML('beforeend','<progress id="readBar" aria-label="Tiến độ đọc" max="100" value="0"></progress>')
   this.progress()
  }
  if(exam)return
  if(path==='/'||path==='/goc-hoc'||path==='/tien-do'){
   const d=this.data,list=Object.values(d.quizzes||{})
   const resume=this.draftHTML()
   const block='<section class="panel studyToday"><h3>Hôm nay · '+Math.floor((d.time?.[dayKey()]||0)/60)+' phút học</h3><div id="pendingPractice">'+resume+'</div><div id="learnTools"></div></section>'
   if(path==='/goc-hoc')main.querySelector('h2')?.insertAdjacentHTML('afterend',block)
   else main.insertAdjacentHTML('afterbegin',block)
  }
  if(path.split('/').length>2&&!exam){
   const crumbs=document.createElement('div');crumbs.className='breadcrumbs'
   crumbs.setAttribute('role','navigation')
   crumbs.setAttribute('aria-label','Đường dẫn')
   crumbs.innerHTML='<button onclick="show(0)">Trang chủ</button><span aria-hidden="true">›</span><button onclick="show('+page+')">'+safe(labels[page]||'Tự học')+'</button>'
   main.prepend(crumbs)
  }
  if(path.startsWith('/hoc/patterns/')||path==='/goc-hoc'){
   const links='<div class="filters"><button onclick="studyHub.syntaxMenu()">600 bài vận dụng cấu trúc</button><button onclick="studyHub.frames()">600 mẫu câu mở rộng</button><button onclick="studyHub.library()">Đọc A1–C2</button><button onclick="studyHub.language(0)">Giao tiếp nghề nghiệp</button><button onclick="studyHub.language(1)">Phân biệt từ gần nghĩa</button></div>'
   if(path==='/goc-hoc')main.querySelector('h2')?.insertAdjacentHTML('afterend',links)
   else main.querySelector('.patternCourse')?.insertAdjacentHTML('beforebegin','<details class="patternExtras"><summary>Thêm bài luyện và tài liệu</summary>'+links+'</details>')
  }
  this.restoreMarks()
 },
 progress(){const b=el('readBar');if(b)b.value=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)},
 stats(){
  const d=this.data,history=d.results||[]
  const bars=Array.from({length:7},(_,j)=>{
   const day=dayKey(j-6),min=Math.floor((d.time?.[day]||0)/60)
   return '<label>'+day.slice(5)+' <meter value="'+min+'" max="'+Math.max(30,...Object.values(d.time||{}).map(x=>x/60))+'"></meter> '+min+' phút</label>'
  }).join('<br>')
  desk.modal('Tiến bộ của bạn',this.trend()+bars+'<p>Tính thời gian tab hiển thị có tương tác trong 90 giây gần nhất. Cập nhật mỗi 30 giây.</p>'+link('Xem kỹ năng yếu',"lab('insights')")+'<h3>So sánh kết quả</h3>'+history.map((r,j)=>{
   const old=history.slice(j+1).find(x=>isToe(x.i)===isToe(r.i))
   return '<section class="panel"><b>'+safe(tests[r.i].name)+' · '+safe(r.date)+'</b><p>'+r.v.map((x,k)=>(k?'Đọc ':'Nghe ')+Number(x)+(old?' ('+(x>=old.v[k]?'+':'')+(x-old.v[k])+')':'')).join(' · ')+'</p>'+Object.entries(r.errors).map(([name,n])=>safe(name)+' '+Number(n)).join(' · ')+'</section>'
  }).join('')+(history.length?'':'<p>Hoàn thành đề TOEIC hoặc IELTS để xem thay đổi theo từng kỹ năng.</p>'))
 },

 custom(){
  desk.modal('Tạo đề luyện tập','<div class="studioForm"><label>Khóa<select id="practiceCourse">'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Kỹ năng<select id="practiceType"><option>Đọc hiểu</option><option>Nghe</option><option>Từ vựng</option><option>Ngữ pháp</option><option>Phản xạ nghe</option></select></label><label>Số câu<input type="number" min="1" max="50" value="10" id="practiceN"></label><label>Số phút (0 để tự do)<input type="number" min="0" max="120" value="15" id="practiceMin"></label><label>Độ khó<select id="practiceLevel"><option>Thích ứng</option><option>Cơ bản</option><option>Nâng cao</option></select></label></div><div class="filters"><button onclick="studyHub.generate()">Bắt đầu</button><button onclick="studyHub.generate(true)">In / PDF</button></div><p id="poolInfo">Độ khó ước lượng theo độ dài văn bản và dạng câu hỏi. Phản xạ nghe dùng giọng của thiết bị.</p>')
 },
 pool(c,k){
  if(k===0||k===1)return skillLibraryRows(c,k?0:1).flatMap(x=>{
   const g=quizGroup(x.id)
   return (g?.cards||[]).filter(q=>q.p&&q.a&&typeof q.a==='string').map(q=>({p:q.p,a:q.a,o:q.o||[],course:c,skill:k?'Nghe':'Đọc hiểu',body:k?'':g.text,listen:k?g.text:'',e:q.note||q.example||q.a}))
  })
  if(k===3)return lessons.filter(l=>l.course===c&&/ngữ pháp/i.test(l.type)).flatMap(l=>l.q.map(([p,opts,e])=>({p,a:opts.split('/')[0],o:desk.shuffle(opts.split('/')),e:e||l.tip,course:c,skill:'Ngữ pháp'})))
  const rows=desk.shuffle(deck.filter(w=>w.topic.course===c))
  return rows.map((w,i)=>{
   const others=rows.slice(i+1,i+10).concat(rows.slice(0,10))
   const a=k===4?w.vi:w.en
   const dist=[...new Set(others.filter(x=>x.en!==w.en&&x.vi!==w.vi).map(x=>k===4?x.vi:x.en))].slice(0,3)
   return {p:k===4?'Chọn nghĩa của từ vừa nghe':w.vi,listen:k===4?w.en:'',reflex:k===4,a,o:desk.shuffle([a,...dist]),e:w.example,course:c,skill:k===4?'Nghe':'Từ vựng',w}
  })
 },
 generate(print=false){
  if(![el('practiceN'),el('practiceMin')].every(x=>x.value!==''&&x.reportValidity()))return
  const c=+el('practiceCourse').value,k=el('practiceType').selectedIndex,n=+el('practiceN').value,sec=+el('practiceMin').value*60
  const pool=this.pool(c,k),level=el('practiceLevel').selectedIndex
  const length=q=>(q.body||q.listen||'').length+q.p.length+q.a.length+(/infer|suggest|probably/i.test(q.p)?500:0)
  const ordered=desk.shuffle(pool).sort((a,b)=>length(a)-length(b))
  const count=Math.max(n,Math.ceil(ordered.length/2))
  const selected=desk.shuffle(level===1?ordered.slice(0,count):level===2?ordered.slice(-count):ordered)
  const missed=new Set(Object.values(this.data.quickErrors||{}).map(x=>x.item.p))
  if(!level)selected.sort((a,b)=>Number(missed.has(b.p))-Number(missed.has(a.p)))
  const qs=selected.slice(0,n)
  if(qs.length<n){el('poolInfo').textContent='Kho này có '+qs.length+' câu. Hãy giảm số câu hoặc chọn kỹ năng khác.';return}
  const title=names[c]+' · '+el('practiceType').value+' · '+n+' câu'
  if(print)return this.print(title,qs.map((q,j)=>[j+1,q.body,q.p,...q.o].filter(Boolean).join('\n')).concat(['ĐÁP ÁN VÀ LỜI THOẠI'],qs.map((q,j)=>(j+1)+'. '+q.a+' · '+(q.listen||q.e))))
  desk.quiz(qs,sec,title)
 },
 daily(c=this.data.course||0){
  const d=this.data
  d.course=c
  const day=dayKey(),miss=Object.values(d.quickErrors||{}).filter(r=>r.item.course===c)
  const due=deck.filter(w=>w.topic.course===c&&learning.cards[w.key]?.day<=dayKey(1))
  const stats={}
  for(const [id,counts] of Object.entries(learning.skillStats||{})){
   let r
   try{r=describeError(id)}catch{continue}
   if(!r||r.course!==c)continue
   const a=stats[r.skill]??=[0,0];a[0]+=counts[0];a[1]+=counts[1]
  }
  const days=Math.ceil((Date.parse(d.date)-Date.parse(day))/86400000)
  const weak=Object.entries(stats).filter(x=>x[1][0]>=3).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0])[0]
  const type=({'Nghe':1,'Đọc hiểu':0,'Ngữ pháp':3,'Từ vựng':2})[weak?.[0]]??2
  const n=days>=0&&days<=7?15:10
  const pool=this.pool(c,type)
  const accuracy=weak?1-weak[1][1]/weak[1][0]:0.6
  const ranked=pool.sort((a,b)=>(a.body||a.listen||a.p).length-(b.body||b.listen||b.p).length)
  const cap=Math.max(n,Math.ceil(pool.length*.6))
  const rows=!pool.length?this.pool(c,2):accuracy<.5?ranked.slice(0,cap):accuracy>.8?ranked.slice(-cap):ranked
  const rank=q=>[...day+q.p+q.a].reduce((n,s)=>(n*31+s.charCodeAt(0))>>>0,11)
  const risk=new Set(due.map(w=>w.key))
  rows.sort((a,b)=>Number(risk.has(b.w?.key))-Number(risk.has(a.w?.key))||rank(a)-rank(b))
  this.dailyQs=[...new Map([...miss.slice(0,4).map(x=>x.item),...rows].map(q=>[upgrade.identity({...q},'Ôn hằng ngày'),q])).values()].slice(0,n)
  const dateKey=day+'-'+c
  const cache=d.challenge??={}
  for(const k of Object.keys(cache))if(!k.startsWith(day))delete cache[k]
  cache[dateKey]??=this.dailyQs.map(({w,...q})=>({...q,card:w?.key}))
  this.dailyQs=cache[dateKey].map(q=>({...q,w:q.card==null?undefined:deck[q.card]}))
  this.dailyTitle=names[c]+' · '+day
  desk.modal('Thử thách hôm nay','<div class="filters">'+names.map((t,j)=>'<button class="'+(j===c?'active':'')+'" onclick="studyHub.daily('+j+')">'+t+'</button>').join('')+'</div><p>'+safe(weak?.[0]||'Từ vựng')+' · '+due.length+' thẻ đến hạn trước ngày kia · '+miss.length+' lỗi luyện nhanh</p><p>'+(days>=0?'Còn '+days+' ngày đến kỳ thi. ':'')+'Ưu tiên câu sai và kỹ năng có tỷ lệ lỗi cao. Tuần cuối tăng từ 10 lên 15 câu.</p><div class="filters"><button onclick="desk.quiz(studyHub.dailyQs,0,studyHub.dailyTitle)">Luyện '+this.dailyQs.length+' câu</button><button onclick="lab(\'plan\')">Lịch học</button></div>')
  desk.save()
 },
 selection(){
  const sel=getSelection(),txt=sel.toString().trim()
  el('textActions')?.remove()
  if(!txt||!sel.rangeCount||txt.length>500||!main.contains(sel.anchorNode)||!main.contains(sel.focusNode)||document.querySelector('dialog[open],.timerbar')||document.activeElement?.matches('textarea,input'))return
  const r=sel.getRangeAt(0).cloneRange(),box=document.createElement('div')
  box.id='textActions';box.className='filters'
  const parent=r.startContainer.parentElement.closest('article,blockquote,p,li')
  const action=(name,fn)=>{
   const b=document.createElement('button');b.textContent=name;b.onmousedown=e=>e.preventDefault()
   b.onclick=()=>{box.remove();sel.removeAllRanges();fn()};box.appendChild(b)
  }
  action('Dịch / Tra',()=>this.translate(txt))
  action('Nghe',()=>speak(txt))
  action('Lưu đoạn',()=>{
   const note=prompt('Ghi chú hoặc bản dịch của bạn','')
   if(note===null)return
   const items=this.data.excerpts??=[]
   items.unshift({path:routePath(),text:txt,note,context:parent?.textContent||''})
   desk.save();this.restoreMarks()
  })
  document.body.appendChild(box)
 },
 restoreMarks(){
  for(const x of this.data.excerpts||[]){
   if(x.path!==routePath()||!x.context)continue
   const p=[...main.querySelectorAll('article,blockquote,p,li')].find(p=>p.textContent===x.context)
   if(!p)continue
   const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const node=walker.currentNode,i=node.data.indexOf(x.text)
    if(i<0||node.parentElement.closest('mark,button'))continue
    const r=document.createRange();r.setStart(node,i);r.setEnd(node,i+x.text.length)
    const m=document.createElement('mark');m.className='userMark';m.title=x.note;r.surroundContents(m);break
   }
  }
 },
 notes(){
  const d=this.data
  desk.modal('Sổ tay',`<div class="filters"><button onclick="studyHub.addWord()">Thêm từ</button><button onclick="studyHub.units()">Học cụm từ</button></div>
  <input type="search" id="bookQuery" aria-label="Tìm trong sổ tay" placeholder="Tìm từ hoặc nghĩa…" oninput="studyHub.notebookList(this.value)">
  <p id="bookCount"></p><div class="filters"><button id="bookLearn" onclick="studyHub.learnWords(true)">Ôn từ chưa nhớ</button><button id="bookReview" onclick="studyHub.learnWords(false)">Ôn tất cả</button></div>
  <details><summary>Nhập từ, xuất CSV hoặc in</summary><div class="filters"><button onclick="studyHub.printNotes()">In / PDF</button><button onclick="studyHub.exportWords()">Xuất CSV</button></div><label>Nhập TXT, CSV hoặc XLSX · hai cột Anh và Việt, trang tính đầu<input type="file" accept=".txt,.csv,.tsv,.xlsx" onchange="studyHub.importWords(this.files[0])"></label></details><div id="importResult" role="status"></div>
  <div id="bookList"></div><button id="bookMore">Xem thêm</button>`+'<h3>Đoạn đã lưu</h3>'+(d.excerpts||[]).map((x,j)=>'<section class="panel"><b>'+safe(x.text)+'</b><p>'+safe(x.note)+'</p><button class="link" onclick="desk.open(desk.data.excerpts['+j+'])">Về bài</button> <button class="link" onclick="studyHub.removeClip('+j+')">Xóa</button></section>').join('')+'<h3>Ghi chú bài học</h3>'+Object.values(d.notes||{}).map(t=>'<p>'+safe(t)+'</p>').join(''))
  this.notebookList()
 },
 removeClip(j){if(confirm('Xóa đoạn đã lưu?')){this.data.excerpts.splice(j,1);desk.save();main.querySelectorAll('.userMark').forEach(m=>m.replaceWith(m.textContent));this.restoreMarks();this.notes()}},
 addWord(){
  const en=prompt('Từ hoặc cấu trúc')?.trim()
  if(!en)return
  const vi=prompt('Nghĩa tiếng Việt')?.trim()
  if(vi)this.keep([[en,vi]])
 },
 keep(rows){
  const words=this.data.words??={}
  let n=0
  for(const [en,vi] of rows){
   if(!en||!vi||en.length>120||vi.length>300||words[en]||/[<>]/.test(en+vi)||/^[=+\-@]/.test(en)||/^english$/i.test(en))continue
   words[en]={en,vi,s:en,p:'___'};n++
  }
  desk.save();this.notes();el('importResult').textContent='Đã thêm '+n+' mục, bỏ qua '+(rows.length-n)+' mục trùng hoặc không hợp lệ.'
 },
 async importWords(f){
  if(!f)return
  if(f.size>500000)return alert('Chọn tệp dưới 500 KB.')
  if(/\.xlsx$/i.test(f.name)){
   try{return this.keep(await this.xlsx(f))}catch{return alert('Không đọc được XLSX. Dùng hai cột A, B ở trang tính đầu hoặc lưu CSV.')}
  }
  const lines=(await f.text()).split(/\r?\n/).filter(x=>x.trim())
  this.keep(lines.map(s=>{
   const match=s.match(/^"((?:[^"]|"")*)"[,;\t]"((?:[^"]|"")*)"$/)
   return match?match.slice(1).map(x=>x.replaceAll('""','"').trim()):s.split(/[\t;,]/).map(x=>x.trim())
  }))
 },
 exportWords(){
  const esc=x=>'"'+x.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+this.savedWords().map(w=>esc(w.en)+','+esc(w.vi)).join('\r\n')],{type:'text/csv'}))
  a.download='lingo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },
 printNotes(){
  this.print('Sổ tay Lingo',[...this.savedWords().map(w=>w.en+' — '+w.vi),...Object.values(this.data.notes||{}),...(this.data.excerpts||[]).map(x=>x.text+' — '+x.note),...Object.keys(learning.errors).map(k=>{try{return describeError(k)?.prompt}catch{return ''}}).filter(Boolean)])
 },
 print(title,lines){
  const win=window.open('','_blank')
  if(!win)return alert('Cho phép mở cửa sổ in trong trình duyệt.')
  win.document.title=title
  win.document.body.style.cssText='white-space:pre-wrap;font:16px/1.5 Arial'
  win.document.body.textContent=[title,...lines].join('\n\n')
  win.print()
 },

 options(){
  desk.modal('Tuỳ chỉnh học tập','<div class="studioForm"><label>Giãn dòng<select id="spacing">'+[1.5,1.8,2.1].map(x=>'<option '+(x===this.data.spacing?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Nền đọc<select id="tone"><option>Mặc định</option><option>Giấy ấm</option><option>Xanh dịu</option></select></label><label>Nhắc học khi đang mở web<input id="reminder" type="time" value="'+safe(this.data.reminder||'')+'"></label></div><div class="filters"><button onclick="studyHub.update()">Lưu</button><button onclick="studyHub.full()">Toàn màn hình</button></div>')
  el('tone').selectedIndex=this.data.tone||0
 },
 full(){
  desk.dialog.close()
  if(document.fullscreenElement)document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>alert('Trình duyệt chưa cho phép toàn màn hình.'))
  else document.body.classList.toggle('readingFocus')
 },
 async update(){
  const d=this.data
  d.tone=el('tone').selectedIndex;d.spacing=+el('spacing').value;d.reminder=el('reminder').value
  this.style();desk.save();desk.dialog.close()
  if(d.reminder&&'Notification' in window&&Notification.permission==='default')await Notification.requestPermission()
 },
 style(){
  main.dataset.tone=this.data.tone||0
  main.style.setProperty('--readingSpace',this.data.spacing||1.7)
 },
 remind(){
  const d=this.data
  if(!d.reminder||d.notified===dayKey()||new Date().toTimeString().slice(0,5)<d.reminder)return
  d.notified=dayKey()
  const msg='Đến giờ ôn tập · Mở thử thách hôm nay'
  if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker?.controller)navigator.serviceWorker.ready.then(r=>r.showNotification('Lingo',{body:msg})).catch(()=>{})
  main.insertAdjacentHTML('afterbegin','<button class="item" onclick="studyHub.daily()">'+msg+'</button>')
 }
}

// Preserve whole stimuli and answer ranges. The source identifier also fixes audio URLs.
studyHub.mixForms=function(){
 if(tests.length!==20)return
 const bases=[true,false].map(toe=>tests.map((_,i)=>i).filter(i=>isToe(i)===toe))
 for(let n=0;n<10;n++)for(let k=0;k<2;k++){
  const ids=bases[k],t=tests[ids[n]]
  const sections=t.sections.map((s,si)=>({...s,blocks:s.blocks.map((block,j)=>{
   const offset=k?(si===3?9:si===2?7+j:si*4+j):si*4+block.part-1
   const i=ids[(n+offset)%10]
   const b=tests[i].sections[si].blocks[j]
   if(!b||b.part!==block.part||b.start!==block.start||b.qs.length!==block.qs.length)throw Error('Incompatible exam section '+i+' '+j)
   return {...b,recording:b.audio?(b.recording||i+'-'+j):b.recording,origin:tests[i].name,originId:i}
  })}))
  tests.push({name:(k?'IELTS Academic':'TOEIC L&R')+' · Phối lại '+(11+n),sections,remix:true})
  examSlugs.push((k?'ielts-':'toeic-')+(11+n))
 }
}


Object.assign(studyHub,{
 particles:{of:'quan hệ, thành phần hoặc sở hữu',to:'đích đến, đối tượng hoặc dấu hiệu của động từ nguyên mẫu',on:'trên bề mặt, chủ đề hoặc ngày',at:'mốc giờ, điểm cụ thể',in:'bên trong, khoảng thời gian hoặc lĩnh vực',for:'mục đích, người hưởng lợi hoặc khoảng thời gian',from:'nguồn gốc hoặc điểm xuất phát',by:'tác nhân, phương tiện hoặc hạn chót',about:'chủ đề hoặc số gần đúng',with:'đi cùng hoặc công cụ',against:'đối lập hoặc tiếp xúc',over:'bên trên hoặc trong suốt',into:'hướng vào hoặc biến đổi',through:'xuyên qua hoặc nhờ vào',as:'vai trò hoặc tư cách',up:'hướng lên hoặc hoàn tất',out:'ra ngoài hoặc kết quả',before:'trước',after:'sau',during:'trong suốt giai đoạn',under:'bên dưới hoặc chịu sự chi phối',without:'thiếu, không có',between:'giữa các đối tượng'},
 distractors(a,s,vi,choices,prep){
  if(prep)return upgrade.stable(Object.keys(this.particles).filter(x=>x!==a),s).slice(0,3)
  if(!this.byLength){
   this.byLength=new Map()
   for(const [word,meaning] of desk.bank){
    const len=word.split(' ').length
    if(!this.byLength.has(len))this.byLength.set(len,new Map())
    this.byLength.get(len).set(word,meaning)
   }
  }
  const len=a.split(' ').length
  const avoid=new Set((wordData.lex[a]||[]).flatMap(r=>r.slice(2).flat()))
  const group=x=>wordData.lex[x]?.[0]?.[0]||(/ing$/.test(x)?'ing':/ed$/.test(x)?'ed':/ly$/.test(x)?'ly':'other')
  const category=group(a)
  const res=[]
  for(const n of [...this.byLength.keys()].sort((x,y)=>Math.abs(x-len)-Math.abs(y-len))){
   const all=this.byLength.get(n)
   this.pools??={}
   const samples=this.pools[n]??=[...all]
   const pos=upgrade.seed(s)%samples.length
   const entries=(samples.length<=40?samples.slice():samples.slice(pos,pos+40).concat(samples.slice(0,Math.max(0,pos+40-samples.length)))).sort(([x],[y])=>Number(group(y)===category)-Number(group(x)===category))
   for(const [word,meaning] of entries){
    if((wordData.lex[word]||[]).some(r=>r.slice(2).flat().includes(a))||s.toLowerCase().includes(word)||word.includes(a)||avoid.has(word)||norm(vi).includes(norm(meaning))||norm(meaning).includes(norm(vi)))continue
    res.push(word)
    if(res.length===3)return res
   }
  }
  return res
 },
 school(){
  const all={}
  for(const [year,{key,items}] of Object.entries(originalPapers)){
   let body=''
   items.forEach(([p,o,d,text,e],i)=>{
    if(text)body=text
    if(d&&!d.includes('blank')&&!text)body=''
    const type=/stress/i.test(d)?'Trọng âm':/pronunciation/i.test(d)?'Phát âm':/(closest|opposite).*word/i.test(d)?'Đồng nghĩa và trái nghĩa':/blank/i.test(d)?'Điền đoạn văn':body?'Đọc hiểu':/correction/i.test(d)?'Tìm lỗi sai':/combines|closest in meaning to the sentence|sentence/i.test(d)?'Câu và đoạn văn':'Ngôn ngữ và giao tiếp'
    const a=o['ABCD'.indexOf(key[i])]
    ;(all[type]??=[]).push({p:'THPT '+year+' · Câu '+(i+1)+'\n'+(d||'')+'\n'+p,o,a,e,body,course:0,skill:type==='Đọc hiểu'?type:'Ngữ pháp',school:true})
   })
  }
  this.schoolSets=Object.values(all)
  desk.modal('THPT theo chuyên đề','<p>Trộn tối đa 10 câu từ các đề gốc 2017–2026. Mỗi lượt có 12 phút.</p>'+Object.entries(all).map(([name,items],i)=>'<button class="item" onclick="desk.quiz(desk.shuffle(studyHub.schoolSets['+i+']).slice(0,10),720,this.textContent)">'+name+' · '+items.length+'</button>').join(''))
 },
 syntaxMenu(c=0){
  const rows=patternTopics.filter(t=>t.course===c)
  desk.modal('Vận dụng cấu trúc','<p>Mỗi bài mở rộng một cấu trúc đã học bằng cách so sánh ngữ cảnh, nghe và tự viết.</p><div class="filters">'+names.map((n,i)=>'<button onclick="studyHub.syntaxMenu('+i+')" class="'+(i===c?'active':'')+'">'+n+'</button>').join('')+'</div><input id="syntaxQ" placeholder="Tìm mẫu câu"><div id="syntaxList"></div>')
  const draw=()=>el('syntaxList').innerHTML=rows.filter(t=>norm(t.title+' '+t.words[1].frame).includes(norm(el('syntaxQ').value))).map(t=>'<button class="item" onclick="studyHub.syntax('+t.i+')">'+safe(t.words[1].frame.replace('~','___'))+'</button>').join('')
  el('syntaxQ').oninput=draw;draw()
 },
 syntax(i){
  const t=patternTopics[i]||patternTopics[0]
  page=7;visit('/goc-hoc/syntax/'+t.i,t.title)
  render('<h2>'+safe(t.title)+'</h2><div class="filters"><button onclick="studyHub.syntaxMenu('+t.course+')">Chọn bài</button><button onclick="lab(\'patterns\','+t.i+')">Cấu trúc gốc</button><button onclick="studyHub.syntaxQuiz('+t.i+')">Làm bài</button><button onclick="matchPatternMeaning('+t.i+')">Chọn câu sát nghĩa · 8 câu</button></div><section class="panel"><small>So sánh hai cách diễn đạt</small><h3>'+safe(t.en.replace('~','___'))+'</h3><p>'+safe(t.words[1].frame.replace('~','___'))+'</p><p>'+safe(t.tip)+'</p></section>'+t.words.slice(1,5).map((w,j)=>'<section class="panel"><button class="link" onclick="speak(patternTopics['+t.i+'].words['+(j+1)+'].example)">▶ Câu '+(j+1)+'</button><p>'+safe(w.frame).replace('~','<b>'+safe(w.en)+'</b>')+'</p><details><summary>Đối chiếu bản dịch</summary>'+safe(w.translation)+'</details></section>').join('')+link('Vận dụng với câu khác','studyHub.syntaxQuiz('+t.i+')'))
 },
 syntaxQuiz(i){
  const t=patternTopics[i]
  desk.quiz(t.words.slice(4).map((w,j)=>({p:j===0?w.frame.replace('~','___'):j===1?'Nghe và chép lại câu':j===2?'Viết lại theo mẫu '+w.frame.replace('~','___'):desk.shuffle(w.example.split(' ')).join(' / '),a:j?w.example:w.en,o:[],course:t.course,body:j===1?'':w.translation,listen:j===1?w.example:'',full:true,skill:j===1?'Nghe':'Viết',e:t.tip+' · '+w.translation})),0,'Vận dụng '+(i+1)+' · '+t.title)
 },
 frames(){
  const rows=patternTopics.map(t=>({t,w:t.words[0]}))
  desk.modal('600 mẫu câu mở rộng','<input id="frameQ" placeholder="Tìm theo mẫu, từ hoặc nghĩa"><div id="moreFrames"></div>')
  const draw=()=>el('moreFrames').innerHTML=rows.filter(({t,w})=>norm(w.example+' '+w.translation+' '+t.title).includes(norm(el('frameQ').value))).map(({t,w})=>'<details class="panel"><summary>'+safe(w.frame.replace('~','___'))+'</summary><p>'+safe(w.example)+'</p>'+safe(w.translation)+'<p>'+safe(t.tip)+'</p><button class="link" onclick="studyHub.syntax('+t.i+')">Vận dụng</button></details>').join('')
  el('frameQ').oninput=draw;draw()
 }
})

studyHub.readings=`A1|At the hotel|Du lịch|Where is the guest staying tonight?|Across the street|At the station|On the train|Phòng được đặt ở tòa nhà bên kia đường. Hành lý vẫn được gửi ở quầy lễ tân.
I arrive at the hotel at ten. My room is not ready yet.|Tôi đến khách sạn lúc mười giờ. Phòng của tôi vẫn chưa sẵn sàng.
“Can I leave my bag here?” I ask. The man at the desk gives me a ticket.|Tôi hỏi có thể gửi túi ở đây được không. Nhân viên lễ tân đưa tôi một chiếc vé.
“Your room is across the street,” he says. “Come back here for your bag after lunch.”|Anh ấy nói phòng của tôi ở bên kia đường và dặn tôi quay lại đây lấy túi sau bữa trưa.
A1|The early shift|Công việc|Who opens the shop on Friday?|Minh|Mai|The driver|Mai thường mở cửa nhưng thứ Sáu Minh làm thay vì Mai đi khám.
Mai usually opens the shop at seven. On Friday she has a doctor's appointment.|Mai thường mở cửa hàng lúc bảy giờ. Thứ Sáu cô ấy có lịch khám.
“Can you open the shop for me, Minh?” she asks.|Cô hỏi Minh có thể mở cửa hàng giúp mình được không.
“Sure. Give me the key tonight. I can be there at six thirty.”|“Được chứ. Tối nay đưa mình chìa khóa nhé. Sáu rưỡi mình có thể có mặt rồi.”
A2|A return ticket|Du lịch|Why does Lan take the later train?|She can use her ticket on it.|Her train has been cancelled.|She wants a window seat.|Vé giá rẻ chỉ dùng được sau chín giờ. Chuyến 9 giờ 10 phù hợp.
Lan bought a cheap return ticket online. At the station she saw a train leaving in five minutes.|Lan mua vé khứ hồi giá rẻ trên mạng. Tại ga, cô thấy có chuyến tàu sắp chạy trong năm phút nữa.
“Is this ticket valid on the eight thirty?” she asked. “Only after nine,” the guard replied.|Cô hỏi vé này có dùng cho chuyến tám rưỡi được không. Nhân viên trả lời rằng vé chỉ có hiệu lực sau chín giờ.
She bought a newspaper and waited for the nine ten instead.|Cô mua một tờ báo rồi chờ chuyến chín giờ mười.
A2|The wrong parcel|Thương mại|What does the seller need first?|A photo of the label|A new payment|The original box by post|Người bán yêu cầu xem ảnh nhãn trước khi gửi đúng sản phẩm.
I ordered a blue lamp but received a green one. I sent the shop a message straight away.|Tôi đặt đèn màu xanh dương nhưng lại nhận được đèn xanh lá. Tôi nhắn cho cửa hàng ngay.
“Could you send a photo of the label? We need the number under the barcode.”|“Bạn gửi ảnh nhãn hàng giúp chúng tôi được không? Chúng tôi cần số bên dưới mã vạch.”
An hour after I sent it, the shop confirmed that a blue lamp was on its way.|Một giờ sau khi tôi gửi ảnh, cửa hàng xác nhận đèn xanh dương đang được chuyển đến.
B1|A question at the interview|Phỏng vấn|What impressed the interviewer?|The applicant checked the cause of a problem.|The applicant worked without breaks.|The applicant promised a new system.|Ứng viên tìm hiểu tại sao đơn bị chậm trước khi đề xuất thay đổi.
When the interviewer asked about a difficult customer, I told her about a café that kept receiving late deliveries.|Khi người phỏng vấn hỏi về một khách hàng khó tính, tôi kể về quán cà phê thường xuyên nhận hàng muộn.
Instead of offering another discount, I rode along with the driver. The address was correct, but the loading entrance was on a different street.|Thay vì đề nghị giảm giá thêm, tôi đi cùng tài xế. Địa chỉ đúng nhưng lối giao hàng nằm ở phố khác.
“You took the trouble to find out why,” she said, making a note. “That's what we look for here.”|“Bạn đã chịu khó tìm hiểu nguyên nhân,” cô vừa nói vừa ghi chú. “Đó là điều chúng tôi tìm kiếm ở đây.”
B1|A quieter classroom|Giáo dục|Why did more pupils join the discussion?|They had time to prepare.|They received extra marks.|They could leave early.|Một phút ghi ý giúp cả những bạn cần thời gian suy nghĩ có thể tham gia.
I used to think that the quiet pupils in my class had little to say. Then I changed one small part of my routine.|Tôi từng nghĩ những học sinh ít nói trong lớp chẳng có nhiều điều để chia sẻ. Rồi tôi thay đổi một phần nhỏ trong cách dạy.
Before calling on anyone, I gave everyone a minute to write down an idea. No one had to hand in the notes.|Trước khi gọi ai phát biểu, tôi cho cả lớp một phút ghi ý tưởng. Không ai phải nộp phần ghi chép đó.
By the end of the week, pupils who rarely raised a hand were asking to speak first.|Đến cuối tuần, những em hiếm khi giơ tay đã chủ động xin phát biểu trước.
B2|A release on hold|Công nghệ|What prompted the team to postpone the release?|Customers risked being charged twice.|The new page was slower.|An employee had lost a password.|Thử nghiệm cho thấy thao tác gửi lại khi mạng chậm có thể tạo hai đơn.
On a fast connection, the redesigned checkout page took half as long to load. The team was ready to roll it out on Monday.|Khi kết nối nhanh, trang thanh toán mới chỉ mất một nửa thời gian để tải. Nhóm đã sẵn sàng triển khai vào thứ Hai.
A tester on a slow mobile network noticed that the payment button remained active while the first request was pending.|Một kiểm thử viên dùng mạng di động chậm phát hiện nút thanh toán vẫn hoạt động khi yêu cầu đầu tiên đang chờ xử lý.
Tapping it again created a second order. We held back the release until the service could recognise repeated requests.|Bấm lại tạo ra đơn hàng thứ hai. Chúng tôi hoãn phát hành đến khi dịch vụ nhận diện được các yêu cầu gửi lặp.
B2|Beyond the headline price|Thương mại|Which expense changed the purchasing decision?|Replacing damaged goods|Staff training|Warehouse rent|Tổn thất do hàng vỡ khiến thùng rẻ hơn lại tốn kém hơn trên mỗi sản phẩm giao thành công.
A supplier offered us lighter cartons at a price that would have cut our packaging bill by a fifth.|Một nhà cung cấp chào bán thùng nhẹ hơn với mức giá có thể giúp giảm một phần năm chi phí đóng gói.
Rather than switch immediately, we sent identical orders to two branches using the old and new cartons.|Thay vì chuyển đổi ngay, chúng tôi dùng hai loại thùng cũ và mới để gửi các đơn hàng giống nhau tới hai chi nhánh.
Once we included the cost of replacing broken jars, the original cartons worked out cheaper per jar delivered intact.|Khi tính cả chi phí thay lọ bị vỡ, thùng cũ hóa ra rẻ hơn trên mỗi lọ được giao nguyên vẹn.
C1|The invisible queue|Y tế|Why does the author question the reported improvement?|The measurement excludes an earlier delay.|The figures cover several hospitals.|The hospital hired more receptionists.|Thời gian chờ được tính từ lúc đăng ký tại quầy nên bỏ qua thời gian chờ đặt lịch.
The clinic halved its reported waiting time by asking patients to book online before approaching reception.|Phòng khám giảm một nửa thời gian chờ được báo cáo bằng cách yêu cầu bệnh nhân đặt lịch trực tuyến trước khi đến quầy.
The clock, however, started only when a receptionist confirmed a patient's arrival. Securing an appointment could take days.|Tuy nhiên, đồng hồ chỉ bắt đầu chạy khi lễ tân xác nhận bệnh nhân đã đến. Việc đặt được lịch có thể mất nhiều ngày.
What looked like a gain in efficiency was, at least in part, a decision about which stretch of the queue to count.|Điều tưởng như là sự cải thiện hiệu suất, ít nhất một phần, bắt nguồn từ cách chọn khoảng chờ được tính vào số liệu.
C1|A forest of one age|Môi trường|What does the writer imply about the planting figures?|They reveal little about resilience.|They exaggerate the area planted.|They prove that native trees grow faster.|Số cây chưa cho biết mức đa dạng tuổi và loài, hai yếu tố liên quan khả năng chống chịu.
The council's report dwelt on the number of trees planted, a figure readily translated into a striking graphic.|Báo cáo của hội đồng tập trung vào số cây đã trồng, một con số dễ thể hiện bằng biểu đồ bắt mắt.
Less conspicuous was the decision to use a single species and seedlings of roughly the same age.|Ít được chú ý hơn là quyết định chỉ sử dụng một loài cây và cây giống xấp xỉ cùng tuổi.
A pest to which those seedlings were susceptible could undo a decade of planting in a single season.|Một loài sâu bệnh mà những cây giống ấy dễ mắc có thể phá hỏng công sức trồng cây suốt một thập kỷ chỉ trong một mùa.
C2|The price of a clean archive|Nghiên cứu|What is lost when the spelling is silently corrected?|Evidence of how the letters circulated|The dates of publication|The names of the editors|Lỗi giống nhau giúp suy ra một bản đã được chép từ bản khác. Sửa hết sẽ làm mất dấu vết này.
To a reader intent on recovering the substance of a letter, the editor's decision to regularise its spelling may seem an unqualified kindness.|Với người chỉ muốn nắm nội dung bức thư, quyết định chuẩn hóa chính tả của biên tập viên có vẻ hoàn toàn có lợi.
Yet a misspelling shared by two otherwise divergent copies may be the slender thread by which a historian traces one copy back to the other.|Tuy nhiên, một lỗi chính tả chung trong hai bản vốn khác nhau có thể là manh mối mong manh giúp nhà sử học lần ra quan hệ sao chép giữa chúng.
In sparing us the distraction, the editor has quietly disposed of a piece of evidence.|Khi giúp chúng ta khỏi phân tâm, biên tập viên đã vô tình loại bỏ một bằng chứng.
C2|The art of conceding|Đàm phán|How does the writer interpret the apparent concession?|It narrowed the scope for future objections.|It signalled the abandonment of the project.|It transferred responsibility to the critics.|Nhượng bộ về thời điểm khiến cuộc tranh luận mặc nhiên chấp nhận việc triển khai.
The chair's readiness to postpone the vote was widely taken as a sign that the proposal had run out of steam.|Việc chủ tọa sẵn lòng hoãn bỏ phiếu được nhiều người xem là dấu hiệu cho thấy đề xuất đã mất đà.
By inviting her critics to nominate a more convenient date, she had, however, induced them to discuss when the scheme should proceed.|Tuy nhiên, bằng cách mời những người phản đối chọn ngày thuận tiện hơn, bà đã khiến họ bàn về thời điểm triển khai kế hoạch.
The question of whether it should proceed at all had slipped, almost imperceptibly, from the agenda.|Câu hỏi liệu có nên triển khai hay không đã gần như âm thầm biến mất khỏi chương trình nghị sự.
A1|A wet morning|Gia đình|Where are the boots now?|By the back door|In the car|Under the bed|Câu cuối nêu vị trí hiện tại. Under the bed là chỗ Ben tìm ban đầu.
Ben looks under his bed for his red boots.|Ben tìm đôi ủng đỏ dưới gầm giường.
He asks his dad, “Are they in the car?”|Cậu hỏi bố xem đôi ủng có ở trong xe không.
“No, I put them by the back door. They are still wet.”|“Không, bố để chúng cạnh cửa sau. Chúng vẫn còn ướt.”
A1|Two tickets|Đi lại|How many tickets does the woman buy?|One|Two|Three|Trẻ dưới sáu tuổi không cần vé. Người mẹ chỉ mua vé cho mình.
“One ticket for me and one for my son, please.”|“Cho tôi một vé và con trai tôi một vé.”
The driver smiles. “Kids under six ride for free.”|Tài xế mỉm cười. “Trẻ dưới sáu tuổi được đi miễn phí.”
“He’s five. Just one ticket, then!”|“Cháu năm tuổi. Vậy cho tôi một vé thôi!”
A2|The quiet table|Quán ăn|Why do the friends move?|They want to hear each other.|The window is broken.|They need more chairs.|Can hardly hear là gần như không nghe thấy. Máy pha cà phê khiến việc trò chuyện khó khăn.
We usually sit near the window at the café.|Chúng tôi thường ngồi gần cửa sổ ở quán cà phê.
Today the new coffee machine is so loud that I can hardly hear Jo.|Hôm nay máy pha cà phê mới ồn đến mức tôi hầu như không nghe được Jo nói.
We take our drinks outside and finish our chat in the sun.|Chúng tôi mang đồ uống ra ngoài và trò chuyện nốt dưới nắng.
A2|A note on the fridge|Sinh hoạt|What should Sam do first when he gets home?|Feed the cat|Buy milk|Call his sister|As soon as yêu cầu cho mèo ăn ngay khi về. Việc gọi điện có thể để sau bữa tối.
Sam, I bought milk on my way to work, so you can skip the shop.|Sam à, chị đã mua sữa trên đường đi làm nên em khỏi ghé cửa hàng.
Please feed the cat as soon as you get home.|Nhớ cho mèo ăn ngay khi em về đến nhà nhé.
Call me after dinner and tell me about your first day at school.|Ăn tối xong thì gọi kể chị nghe về ngày đầu đi học nhé.
B1|The wrong platform|Giao thông|Why does Mia stay on platform four?|Her train now leaves from there.|She has missed her train.|She is waiting for a friend.|Instead of six cho biết sân ga đã đổi. Mia tình cờ đứng đúng nơi sau thay đổi.
Mia was halfway across the station when she noticed she was on platform four, not six.|Lúc đi được nửa đường qua nhà ga, Mia nhận ra mình đang ở sân ga số bốn chứ không phải số sáu.
Just as she turned back, an announcement came over the speakers.|Ngay lúc cô quay lại, loa phát thông báo.
Her train would leave from platform four instead of six, so she stayed where she was.|Tàu của cô sẽ xuất phát từ sân ga số bốn thay vì số sáu, nên cô đứng yên tại chỗ.
B1|A second life for a bike|Cộng đồng|What did the volunteers give Arun?|Help fixing his bike|Money for a new bike|A free delivery service|Showed me how cho thấy họ hướng dẫn Arun tự sửa xe.
Arun had planned to throw his old bicycle away because the brakes no longer worked.|Arun định bỏ chiếc xe đạp cũ vì phanh đã hỏng.
At a repair café, two volunteers showed him how to replace a worn cable.|Ở một điểm sửa đồ cộng đồng, hai tình nguyện viên chỉ anh cách thay dây phanh đã mòn.
He rode home that afternoon with enough money left for a new helmet.|Chiều hôm ấy anh đạp xe về, vẫn còn đủ tiền mua mũ bảo hiểm mới.
B2|The four-day trial|Công việc|What weakens the claim that productivity rose?|Extra work went unrecorded.|Fewer orders arrived.|Staff took longer breaks.|Sản lượng không đổi nhưng số giờ làm chưa được ghi đầy đủ. Không thể kết luận năng suất mỗi giờ tăng.
A design studio reported that it completed the same number of orders after switching to a four-day week.|Một xưởng thiết kế cho biết họ hoàn thành số đơn hàng như cũ sau khi chuyển sang tuần làm việc bốn ngày.
The figures impressed potential recruits, yet several designers admitted checking proofs on Fridays.|Số liệu gây ấn tượng với ứng viên, nhưng vài nhà thiết kế thừa nhận vẫn kiểm tra bản in thử vào thứ Sáu.
Those hours never appeared on the studio’s timesheets.|Số giờ ấy chưa từng xuất hiện trên bảng chấm công của xưởng.
B2|The missing bus stop|Đô thị|Why did the council revise its plan?|The proposed route was hard to walk.|The buses were too large.|The hospital was moving.|Bản đồ chỉ thể hiện khoảng cách. Việc đi bộ thực tế cho thấy tuyến đường có cầu thang gây trở ngại.
On the map, the proposed bus stop was barely a hundred metres from the hospital entrance.|Trên bản đồ, điểm dừng xe buýt dự kiến chỉ cách lối vào bệnh viện khoảng một trăm mét.
Only when councillors walked the route did they notice the steep flight of steps between the two.|Mãi khi đi bộ thử, các thành viên hội đồng mới nhận thấy dãy bậc thang dốc ở giữa.
They moved the stop to a level stretch of pavement beside the outpatient clinic.|Họ chuyển điểm dừng đến đoạn vỉa hè bằng phẳng bên cạnh phòng khám ngoại trú.
C1|Whose silence counts?|Nghiên cứu|What assumption does the author question?|Silence implies approval.|Residents dislike surveys.|Meetings should be shorter.|Lời mời bằng một ngôn ngữ và khung giờ bất tiện khiến im lặng chưa chắc là đồng ý.
The report took the absence of objections as evidence of broad consent.|Báo cáo coi việc không có phản đối là bằng chứng cho thấy đa số đồng thuận.
Invitations, however, had gone out in one language only, and hearings coincided with the evening shift.|Tuy nhiên, thư mời chỉ được gửi bằng một ngôn ngữ, còn các phiên lấy ý kiến trùng với ca làm tối.
What the committee had measured may have been access to the process rather than enthusiasm for the proposal.|Điều ủy ban đo được có lẽ là khả năng tham gia quy trình hơn là mức độ ủng hộ đề xuất.
C1|An accidental archive|Lịch sử|What made the envelopes valuable?|They preserved traces of a network.|They contained signed letters.|They were made of rare paper.|Dấu bưu điện và địa chỉ chuyển tiếp cho thấy mối liên hệ giữa các nhà in dù thư đã mất.
The letters themselves had long since vanished, leaving the archivist with a drawer of empty envelopes.|Những lá thư đã thất lạc từ lâu, chỉ để lại cho người lưu trữ một ngăn kéo đầy phong bì rỗng.
Yet the postmarks and forwarding addresses allowed her to reconstruct exchanges among provincial printers.|Thế nhưng dấu bưu điện và địa chỉ chuyển tiếp giúp bà lần lại mối trao đổi giữa các nhà in địa phương.
What a previous curator had dismissed as packaging became the backbone of her exhibition.|Thứ người phụ trách trước từng xem là vỏ bọc vô giá trị lại trở thành nội dung cốt lõi của triển lãm.
C2|The price of precision|Khoa học|What is the author’s main reservation?|The apparent precision obscures uncertainty.|The model lacks numerical output.|The estimate was rounded too heavily.|Hai chữ số thập phân tạo cảm giác chính xác dù thay đổi một giả định hợp lý cũng làm kết quả biến động lớn.
The projection was presented to two decimal places, a flourish that lent it an air of inevitability.|Con số dự báo được trình bày đến hai chữ số thập phân, một cách phô diễn khiến nó có vẻ chắc chắn sẽ thành hiện thực.
Substituting one equally defensible assumption for another, however, shifted the estimate by a third.|Tuy nhiên, thay một giả định bằng một giả định khác có cơ sở tương đương lại khiến ước tính thay đổi tới một phần ba.
The arithmetic was impeccable. The confidence it inspired was harder to justify.|Phép tính hoàn toàn chuẩn xác. Niềm tin mà nó tạo ra thì khó biện minh hơn.
C2|A carefully staged retreat|Chính sách|What happened to the disputed policy?|It survived under a different description.|It was abolished immediately.|Its funding was withdrawn.|Giữ nguyên ngân sách và người thực hiện cho thấy chính sách vẫn tiếp diễn dù tên gọi thay đổi.
The minister’s apparent concession drew applause even from critics who had spent months demanding a reversal.|Lời nhượng bộ bề ngoài của bộ trưởng nhận được tràng pháo tay ngay cả từ những người đã suốt nhiều tháng đòi đảo ngược quyết định.
Buried in the annex was a provision retaining both the original budget and the officials charged with implementation.|Ẩn trong phụ lục là điều khoản giữ nguyên cả ngân sách ban đầu lẫn những người phụ trách thực hiện.
The initiative, it transpired, had been relieved chiefly of its unpopular name.|Hóa ra điều chủ yếu mà sáng kiến này trút bỏ được là cái tên không được lòng dân.`.split('\n').reduce((a,line,i)=>{
 const parts=line.split('|')
 if(i%4===0)a.push({meta:parts,lines:[]})
 else a.at(-1).lines.push(parts)
 return a
},[])

Object.assign(studyHub,{
 library(){
  desk.modal('Đọc song ngữ A1–C2','<p>Cấp độ gợi ý · Nghe từng câu, tự dịch rồi đối chiếu.</p>'+this.readings.map(({meta:[level,title,field]},i)=>'<button class="item" onclick="studyHub.reading('+i+')">'+level+' · '+title+'<small>'+field+'</small></button>').join(''))
 },
 reading(i){
  const r=this.readings[i]
  if(!r)return this.library()
  const [level,title,field]=r.meta
  page=7;visit('/goc-hoc/reading/'+i,title)
  render(link('Đọc song ngữ','studyHub.library()')+'<h2>'+title+'</h2><p>'+level+' · '+field+'</p><div class="filters"><select aria-label="Giọng" id="studyAccent"><option>en-GB</option><option>en-US</option><option>en-AU</option><option>en-CA</option></select><button onclick="desk.readLine(0,true)">Nghe cả bài</button><button onclick="el(\'parallelText\').classList.toggle(\'hideVi\')">Ẩn / hiện dịch</button></div><div id="parallelText" class="hideVi">'+r.lines.map(([en,vi],j)=>'<section class="panel"><button class="link" onclick="desk.readLine('+j+')">▶ Câu '+(j+1)+'</button><p lang="en">'+safe(en)+'</p><p lang="vi">'+safe(vi)+'</p></section>').join('')+'</div><div class="filters"><button onclick="studyHub.checkReading('+i+')">Kiểm tra đọc hiểu</button><button onclick="studyHub.build('+i+')">Ghép câu</button><button onclick="studyHub.reading('+((i+1)%this.readings.length)+')">Bài tiếp theo</button></div>')
 },
 checkReading(i){
  const {meta:[lev,title,field,p,a,b,c,e],lines}=this.readings[i]
  desk.quiz([{p,a,o:desk.shuffle([a,b,c]),e,body:lines.map(l=>l[0]).join('\n'),course:/^(A1|A2|B1)$/.test(lev)?0:2,skill:'Đọc hiểu'}],0,title)
 },
 build(i,j=0){
  const [en,vi]=this.readings[i].lines[j]
  const parts=desk.shuffle(en.split(' ')),chosen=[]
  desk.modal('Ghép câu · '+(j+1)+'/3','<p>'+safe(vi)+'</p><div id="chosen" class="panel"></div><div id="chunks" class="filters"></div><p role="status" id="buildStatus"></p><button class="link" id="buildNext">Kiểm tra</button>')
  const draw=()=>{
   for(const [name,indices] of [['chosen',chosen],['chunks',parts.map((_,k)=>k).filter(k=>!chosen.includes(k))]]){
    const dest=el(name);dest.replaceChildren()
    for(const k of indices){
     const b=document.createElement('button');b.textContent=parts[k];b.className='link'
     b.onclick=()=>{if(name==='chunks')chosen.push(k);else chosen.splice(chosen.indexOf(k),1);draw()}
     dest.appendChild(b)
    }
   }
  }
  draw()
  el('buildNext').onclick=()=>{
   if(chosen.map(k=>parts[k]).join(' ')!==en){el('buildStatus').textContent='Chưa khớp câu gốc. Chạm để trả từ về.';return}
   saveLearning(true)
   if(j<2)this.build(i,j+1);else desk.modal('Hoàn thành','<p>'+safe(en)+'</p>')
  }
 }
})

// Read only the first two columns of the first worksheet. No formulas or external resources are evaluated.
studyHub.xlsx=async function(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 let end=bytes.length-22
 while(end>0&&u32(end)!==0x06054b50)end--
 if(!end||u16(end+10)>512)throw Error()
 const files=new Map(),decoder=new TextDecoder()
 let pos=u32(end+16)
 for(let i=0;i<u16(end+10);i++){
  if(u32(pos)!==0x02014b50)throw Error()
  const len=u16(pos+28),name=decoder.decode(bytes.slice(pos+46,pos+46+len))
  files.set(name,[u32(pos+42),u32(pos+20),u16(pos+10)])
  pos+=46+len+u16(pos+30)+u16(pos+32)
 }
 const xml=async name=>{
  const [at,size,method]=files.get(name)
  const offset=at+30+u16(at+26)+u16(at+28)
  if(![0,8].includes(method)||offset+size>bytes.length)throw Error()
  const src=new Blob([bytes.slice(offset,offset+size)]).stream()
  const reader=(method?src.pipeThrough(new DecompressionStream('deflate-raw')):src).getReader()
  let data='',count=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if((count+=value.length)>4000000){await reader.cancel();throw Error()}
   data+=decoder.decode(value,{stream:true})
  }
  data+=decoder.decode()
  if(/<!DOCTYPE/i.test(data))throw Error()
  const doc=new DOMParser().parseFromString(data,'application/xml')
  if(doc.querySelector('parsererror'))throw Error()
  return doc
 }
 const strings=files.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(x=>x.textContent):[]
 const sheet=await xml('xl/worksheets/sheet1.xml')
 return [...sheet.querySelectorAll('row')].map(row=>['A','B'].map(col=>{
  const c=row.querySelector('c[r^="'+col+'"]')
  if(!c||!/^([AB])\d+$/.test(c.getAttribute('r'))||c.querySelector('f'))return ''
  const v=c.querySelector('v')?.textContent||''
  return String(c.getAttribute('t')==='s'?strings[+v]||'':c.querySelector('is')?.textContent||v).trim()
 }))
}
studyHub.translate=function(txt){
 const clean=x=>norm(x).replace(/[.!?,”“"'’]/g,'').replace(/\s+/g,' ')
 const t=clean(txt)
 const pair=[...wordData.pairs,...this.readings.flatMap(r=>r.lines),...deck.filter(w=>w.translation).map(w=>[w.example,w.translation])].find(x=>clean(x[0])===t)
 if(pair)return desk.modal('Bản dịch','<p>'+safe(pair[0])+'</p><p>'+safe(pair[1])+'</p><small>'+safe(pair[2]||'Lingo')+'</small>')
 if(txt.split(/\s+/).length<=3)return lookupBox(txt)
 const words=[...new Set(txt.toLowerCase().match(/[a-z]+/g)||[])].slice(0,40)
 this.pendingText=txt
 desk.modal('Tra nghĩa trong đoạn','<p>'+safe(txt)+'</p><button class="link" onclick="upgrade.translateLocal(this,studyHub.pendingText)">Dịch đoạn tại máy</button><p role="status"></p>'+upgrade.grammarNotes(txt)+'<p>Chọn từ cần tra.</p><div class="filters">'+words.map(w=>'<button onclick="desk.dialog.close();lookupBox(this.textContent)">'+w+'</button>').join('')+'</div>')
}
studyHub.trend=function(){
 const d=this.data
 const rows=Object.entries(learning.skillStats||{}).reduce((table,[key,v])=>{
  let row
  try{row=describeError(key)}catch{return table}
  if(!row||!v[0])return table
  const label=names[row.course]+' · '+row.skill
  const totals=table[label]??=[0,0]
  totals[0]+=v[0];totals[1]+=v[1];return table
 },{})
 const stats=Object.entries(rows).map(([label,[total,bad]])=>{
  const rate=Math.round(100*(total-bad)/total)
  return '<p>'+safe(label)+'<br><meter value="'+rate+'" max="100"></meter> '+rate+'% · '+total+' lượt</p>'
 }).join('')
 const goal=Number(d.target)||80
 const exams=(d.results||[]).filter((x,j,list)=>!x.repeat&&tests[x.i]&&!tests[x.i].remix&&list.findLastIndex(y=>y.i===x.i&&!y.repeat)===j&&isToe(x.i)===(d.targetCourse!==2))
 const rate=r=>100*(r.v[0]+r.v[1])/(isToe(r.i)?200:80)
 const first=exams.at(-1),last=exams[0]
 const duration=last?(Date.parse(last.date)-Date.parse(first.date))/86400000:0
 const increase=last?rate(last)-rate(first):0
 let message='Cần ít nhất 3 đề gốc khác nhau (lần đầu) trong 7 ngày trở lên với xu hướng tăng để ước tính.'
 if(last&&rate(last)>=goal)message='Lần gần nhất đã đạt mục tiêu.'
 else if(exams.length>=3&&duration>=7&&increase>0){
  const days=Math.ceil((goal-rate(last))*duration/increase)
  message='Khoảng '+days+' ngày kể từ lần thi gần nhất nếu duy trì mức tăng từ lần đầu. Dự báo tuyến tính theo tỷ lệ đúng Nghe và Đọc, có thể thay đổi khi độ khó khác nhau.'
 }
 return '<h3>Mục tiêu tỷ lệ đúng</h3><div class="filters"><select aria-label="Kỳ thi" onchange="desk.data.targetCourse=+this.value;desk.save();studyHub.stats()"><option value="1">TOEIC</option><option value="2" '+(d.targetCourse===2?'selected':'')+'>IELTS</option></select><label><input style="width:90px" type="number" min="10" max="100" value="'+goal+'" onchange="if(this.reportValidity()){desk.data.target=+this.value;desk.save();studyHub.stats()}"> %</label></div><p>'+message+'</p><details><summary>Tỷ lệ đúng theo kỹ năng</summary>'+stats+'</details>'
}

studyHub.language=function(mode){
 const scenes=[
 ['Lễ tân khách sạn','Would you mind keeping my bags until this afternoon?','Of course. May I see your room key?','Of course. What size do you wear?','I will book a flight instead.','Would you mind là lời nhờ lịch sự. Hỏi chìa khóa để xác nhận khách lưu trú.'],
 ['Nhà hàng','Could we have the dressing on the side?','Certainly. I’ll bring it in a small bowl.','It’s beside the entrance.','Your table is outside.','On the side trong gọi món là để riêng, thường trong bát nhỏ.'],
 ['Phỏng vấn','Tell me about a time you missed a deadline.','I once underestimated testing time. Since then, I’ve scheduled a full day for checks.','Our office is open until six.','The deadline is next Thursday.','Người phỏng vấn muốn nghe tình huống đã xảy ra và bài học rút ra.'],
 ['Lập trình','Can you reproduce the issue on a clean install?','Yes. It crashes as soon as I open Settings.','I’ve already printed the invoice.','The new design looks clean.','Reproduce ở đây là làm cho lỗi xảy ra lại. Clean install là cài đặt mới.'],
 ['Bán hàng','Is there any room for a discount on a bulk order?','We can offer five percent off orders over 200 units.','The meeting room is upstairs.','We ordered new shelves.','Room for nghĩa là khả năng thương lượng. Bulk order là đơn hàng lớn.'],
 ['Điều dưỡng','Do I need to make a follow-up appointment?','Let me check the doctor’s calendar for next week.','The lift is behind you.','I’ve put the forms in alphabetical order.','Follow-up appointment là lịch tái khám.'],
 ['Kho vận','The packing list says twelve cartons, but I only count eleven.','Let’s check the delivery note before signing.','The boxes are made of cardboard.','They cost eleven dollars each.','Đối chiếu chứng từ giao hàng trước khi ký nhận vì thiếu một thùng.'],
 ['Du lịch','Can I get to the museum without changing trains?','Yes. Stay on this line for four more stops.','There is a currency exchange downstairs.','You can change your ticket online.','Changing trains là đổi tàu. Stay on this line nghĩa là đi tiếp tuyến hiện tại.']
 ]
 const pairs=[
 ['say / tell','Please ___ me what happened.','tell','say','Tell + người nghe. Say thường dùng say something to someone.'],
 ['borrow / lend','Could you ___ me your charger?','lend','borrow','Lend là đưa đồ cho mượn. Borrow là nhận đồ mượn từ người khác.'],
 ['job / work','She found a new ___ in March.','job','work','Job đếm được. Work với nghĩa công việc thường không đi với a.'],
 ['raise / rise','The bank plans to ___ interest rates.','raise','rise','Raise cần tân ngữ. Với rise, bản thân lãi suất là chủ ngữ.'],
 ['economic / economical','The new car is more ___ to run.','economical','economic','Economical nhấn mạnh tiết kiệm chi phí. Economic chỉ vấn đề kinh tế.'],
 ['sensible / sensitive','This equipment is highly ___ to heat.','sensitive','sensible','Sensitive to là nhạy với. Sensible chỉ sự hợp lý, biết suy xét.'],
 ['historic / historical','The novel mixes fiction with ___ evidence from the archives.','historical','historic','Historical là liên quan quá khứ. Historic nhấn mạnh tầm quan trọng trong lịch sử.'],
 ['assure / ensure','I can ___ you that the files are safe.','assure','ensure','Assure đi với người được trấn an. Ensure that nhấn mạnh bảo đảm kết quả.'],
 ['affect / effect','How will the delay ___ our plans?','affect','effect','Affect nghĩa là tác động đến. Effect dùng như động từ nghĩa là làm cho điều gì xảy ra.'],
 ['remember / remind','Please ___ me to call the supplier.','remind','remember','Remind someone to do something là nhắc ai. Remember to do something là bản thân nhớ làm.']
 ]
 const qs=mode?pairs.map(([body,p,a,b,e])=>({body,p,a,o:desk.shuffle([a,b]),e,skill:'Từ vựng'})):scenes.map(([body,listen,a,b,c,e])=>({body,listen,p:'Chọn lời đáp phù hợp',a,o:desk.shuffle([a,b,c]),e:listen+' · '+e,reflex:true,skill:'Nghe',course:1}))
 desk.quiz(desk.shuffle(qs),mode?0:160,mode?'Phân biệt nghĩa và cách dùng':'Phản xạ nghề nghiệp')
}

// Keep these text lessons separate from the numbered flashcard deck and its saved progress.
const phraseUnits=`Tìm đồ thất lạc|Has anyone seen my ~?|Có ai thấy ~ của mình không?|Has anyone seen dùng để hỏi xem có ai đã thấy món đồ mình vẫn đang tìm không.|bus pass/thẻ xe buýt|spare key/chìa khóa dự phòng|phone charger/bộ sạc điện thoại|reading glasses/kính đọc sách|pencil case/hộp bút|lunch bag/túi đựng đồ ăn trưa
Sắp hết đồ|We're running low on ~.|Nhà mình sắp hết ~ rồi.|Run low on diễn tả lượng còn lại rất ít. Run out of nghĩa là hết hẳn.|dishwasher tablets/viên rửa bát|laundry powder/bột giặt|cling film/màng bọc thực phẩm|cooking oil/dầu ăn|mint toothpaste/kem đánh răng vị bạc hà|bin bags/túi rác
Nhờ người mua hộ|Could you pick up ~ on your way home?|Lúc về bạn mua hộ mình ~ được không?|Pick up ở đây là ghé mua. Sau could dùng động từ nguyên thể.|a loaf of rye bread/một ổ bánh mì lúa mạch đen|a carton of oat milk/một hộp sữa yến mạch|a jar of honey/một lọ mật ong|a bunch of mint/một bó bạc hà|a bag of ice/một túi đá|a dozen eggs/một tá trứng
Hẹn gặp|Let's meet by ~ at noon.|Trưa nay mình gặp nhau cạnh ~ nhé.|By trước địa điểm nghĩa là cạnh. At noon chỉ đúng giữa trưa.|the luggage lockers/dãy tủ gửi hành lý|the fountain/đài phun nước|the bike rack/giá để xe đạp|the side entrance/lối vào bên hông|the clock tower/tháp đồng hồ|the flower stall/quầy hoa
Lần đầu trải nghiệm|It's my first time ~.|Đây là lần đầu mình ~.|Sau my first time có thể dùng cụm V-ing để nói về trải nghiệm đang diễn ra.|travelling alone/đi du lịch một mình|making dumplings/làm bánh há cảo|riding a scooter/đi xe tay ga|staying in a hostel/ở nhà nghỉ tập thể|using chopsticks/dùng đũa|camping overnight/cắm trại qua đêm
Mượn đồ|Would you mind lending me ~?|Bạn có phiền cho mình mượn ~ không?|Sau mind dùng V-ing. Người đưa đồ dùng lend, người nhận dùng borrow.|a raincoat/một chiếc áo mưa|a tape measure/một chiếc thước dây|a power bank/một viên pin dự phòng|a bottle opener/một cái mở nắp chai|a spare helmet/một chiếc mũ bảo hiểm dự phòng|a pair of scissors/một cái kéo
Thay đổi thói quen|I've cut down on ~ lately.|Gần đây mình đã bớt ~.|Cut down on là giảm bớt chứ chưa hẳn từ bỏ. Lately thường đi cùng hiện tại hoàn thành.|sugary drinks/uống nước ngọt|late-night snacks/ăn khuya|late-night scrolling/lướt điện thoại khuya|impulse buys/mua đồ tùy hứng|takeaway meals/ăn đồ mua về|salty foods/ăn đồ mặn
Đi lại hằng ngày|It takes me ten minutes to ~.|Mình mất mười phút để ~.|It takes + người + thời gian + to V cho biết ai mất bao lâu để làm việc gì.|walk to the pier/đi bộ ra bến tàu|cycle to campus/đạp xe đến trường|find a parking spot/tìm chỗ đỗ xe|walk through the underpass/đi bộ qua hầm chui|get through security/qua cửa kiểm tra an ninh|reach the main road/ra đến đường lớn
Dặn nhau trước khi đi|Don't forget to ~ before you leave.|Trước khi đi nhớ ~ nhé.|Forget to V là quên việc cần làm. Forget doing là không nhớ mình từng làm việc đó.|switch off the fan/tắt quạt|water the herbs/tưới rau thơm|shut the skylight/đóng cửa sổ mái|unplug the kettle/rút phích cắm ấm đun nước|feed the kitten/cho mèo con ăn|take out the rubbish/mang rác đi đổ
Đề nghị ăn uống|How about ~ for lunch?|Trưa nay ăn ~ nhé?|How about + danh từ gợi ý một lựa chọn. Nếu dùng động từ thì thêm ing.|grilled mackerel/cá thu nướng|pumpkin soup/súp bí đỏ|steamed rice rolls/bánh cuốn|a tuna sandwich/bánh mì kẹp cá ngừ|stir-fried noodles/mì xào|a chicken wrap/bánh cuốn thịt gà kiểu tortilla
Hỏi giờ mở cửa|Do you know when ~ opens?|Bạn có biết mấy giờ ~ mở cửa không?|Câu hỏi gián tiếp giữ trật tự chủ ngữ trước opens. Không thêm does sau when.|the corner shop/cửa hàng ở góc phố|the village bakery/tiệm bánh trong làng|the public pool/bể bơi công cộng|the repair shop/tiệm sửa đồ|the riverside café/quán cà phê ven sông|the sports centre/trung tâm thể thao
Kế hoạch cuối tuần|I'm looking forward to ~ this weekend.|Mình rất mong được ~ vào cuối tuần này.|To trong look forward to là giới từ nên theo sau bằng danh từ hoặc V-ing.|sleeping in/ngủ nướng|visiting my cousins/thăm anh chị em họ|exploring the old town/khám phá phố cổ|baking with Mum/làm bánh với mẹ|catching up with friends/hàn huyên cùng bạn bè|trying out my new tent/dùng thử chiếc lều mới
Xử lý hóa đơn|Please attach ~ to your claim.|Vui lòng đính kèm ~ vào hồ sơ đề nghị thanh toán.|Attach A to B phân biệt tài liệu gửi kèm A với hồ sơ nhận tài liệu B.|an itemised invoice/hóa đơn chi tiết từng khoản|proof of payment/bằng chứng thanh toán|a mileage log/nhật ký quãng đường đã đi|a boarding pass/thẻ lên máy bay|the original receipt/biên lai gốc|a signed approval form/phiếu phê duyệt đã ký
Lùi lịch|We've put off ~ until Friday.|Chúng tôi đã hoãn ~ đến thứ Sáu.|Put off chỉ hoãn, không phải hủy. Until nêu mốc kết thúc thời gian hoãn.|the site inspection/việc kiểm tra hiện trường|the product launch/lễ ra mắt sản phẩm|the budget review/buổi xem xét ngân sách|the safety drill/buổi diễn tập an toàn|the staff briefing/buổi phổ biến thông tin cho nhân viên|the final interview/vòng phỏng vấn cuối
Bàn giao ca|You're in charge of ~ today.|Hôm nay bạn phụ trách ~.|In charge of đi với danh từ hoặc V-ing để giao trách nhiệm.|counting returned items/kiểm đếm hàng trả lại|locking up the premises/khóa cửa cơ sở cuối ngày|issuing visitor badges/cấp thẻ khách|sorting incoming mail/phân loại thư đến|reconciling receipts/đối chiếu biên lai|training new hires/đào tạo nhân viên mới
Điều khoản báo giá|The quoted price includes ~.|Giá đã báo bao gồm ~.|Quoted là phân từ bổ nghĩa cho price. Includes chia số ít theo price.|on-site assembly/lắp ráp tại chỗ|return shipping/phí gửi trả hàng|a two-year warranty/bảo hành hai năm|quarterly maintenance/bảo dưỡng hằng quý|custom packaging/bao bì theo yêu cầu|installation fees/phí lắp đặt
Nhắc hạn|All contractors are required to ~.|Tất cả nhà thầu đều phải ~.|Be required to V nêu nghĩa vụ bắt buộc theo quy định.|log their arrival time/ghi giờ đến|wear protective eyewear/đeo kính bảo hộ|submit a risk assessment/nộp bản đánh giá rủi ro|report safety hazards/báo cáo các mối nguy về an toàn|attend an induction/tham dự buổi hướng dẫn ban đầu|carry valid identification/mang giấy tờ tùy thân còn hiệu lực
Tình trạng đơn hàng|We're still waiting for ~.|Chúng tôi vẫn đang chờ ~.|Wait for cần giới từ for trước đối tượng được chờ. Still cho thấy việc chờ chưa kết thúc.|an import permit/giấy phép nhập khẩu|a tracking number/mã theo dõi đơn hàng|a replacement part/linh kiện thay thế|dispatch confirmation/xác nhận gửi hàng|the packing list/phiếu đóng gói|an updated delivery date/ngày giao hàng mới
Phản hồi khách hàng|We apologise for ~.|Chúng tôi xin lỗi vì ~.|Apologise to chỉ người nhận lời xin lỗi. Apologise for chỉ lý do.|the billing error/sai sót khi tính tiền|the long wait/thời gian chờ lâu|the missing attachment/tệp đính kèm bị thiếu|the short notice/thông báo quá gấp|the service interruption/sự gián đoạn dịch vụ|the duplicate charge/khoản tiền bị tính hai lần
Đề xuất cải tiến|The manager suggested ~.|Quản lý đề xuất ~.|Suggest + V-ing trình bày ý tưởng. Không dùng suggest to do.|extending opening hours/kéo dài giờ mở cửa|merging the two teams/sáp nhập hai nhóm|revising the dress code/sửa quy định trang phục|outsourcing payroll/thuê ngoài dịch vụ tính lương|staggering lunch breaks/bố trí giờ nghỉ trưa lệch nhau|upgrading the checkout system/nâng cấp hệ thống thanh toán
Phòng họp|Could you arrange for ~ to be delivered by noon?|Bạn có thể thu xếp để ~ được giao trước hoặc đúng trưa không?|Arrange for + vật + to be delivered nhấn mạnh hàng cần giao. By nêu hạn chót.|the spare projector/máy chiếu dự phòng|the nameplates/bảng tên để bàn|the folding chairs/ghế gấp|the printed agendas/chương trình họp đã in|the refreshments/đồ ăn nhẹ và nước uống|the display stands/kệ trưng bày
Quyền lợi nhân viên|Part-time staff are eligible for ~.|Nhân viên bán thời gian đủ điều kiện hưởng ~.|Eligible for nêu quyền đủ điều kiện nhận, chưa chắc đã nhận.|paid sick leave/nghỉ ốm hưởng lương|a travel allowance/phụ cấp đi lại|tuition reimbursement/hoàn trả học phí|a performance bonus/thưởng theo hiệu suất|subsidised meals/bữa ăn được trợ giá|dental coverage/bảo hiểm nha khoa
Thay đổi cơ sở|The branch will remain closed while we ~.|Chi nhánh sẽ tiếp tục đóng cửa trong lúc chúng tôi ~.|Remain + tính từ chỉ trạng thái kéo dài. While trong mệnh đề thời gian tương lai dùng hiện tại đơn.|replace the flooring/thay sàn|repair the lift/sửa thang máy|install smoke detectors/lắp đầu báo khói|rewire the building/đi lại hệ thống điện|repaint the lobby/sơn lại sảnh|upgrade the ventilation/nâng cấp hệ thống thông gió
Hợp đồng|Renewal is subject to ~.|Việc gia hạn phụ thuộc vào ~.|Subject to báo hiệu điều kiện phải đáp ứng, không phải cam kết chắc chắn.|board approval/sự phê duyệt của hội đồng quản trị|a credit check/việc kiểm tra tín dụng|mutual consent/sự đồng thuận của hai bên|a satisfactory inspection/kết quả kiểm tra đạt yêu cầu|funding availability/khả năng bố trí kinh phí|a performance review/đợt đánh giá hiệu suất
Giới hạn nghiên cứu|The findings may be affected by ~.|Kết quả nghiên cứu có thể bị ảnh hưởng bởi ~.|May be affected by nêu khả năng có tác động mà chưa khẳng định quan hệ nhân quả.|nonresponse bias/sai lệch do không phản hồi|instrument drift/độ trôi của thiết bị đo|seasonal variation/biến động theo mùa|a narrow age range/phạm vi độ tuổi hẹp|missing observations/các quan sát bị thiếu|uneven participation/mức độ tham gia không đồng đều
Diễn giải biểu đồ|The chart shows a gradual decline in ~.|Biểu đồ cho thấy ~ giảm dần.|A decline in đi với chỉ số thay đổi. A decline of đi với mức giảm.|household spending/chi tiêu hộ gia đình|neonatal mortality/tỷ lệ tử vong ở trẻ sơ sinh|domestic gas use/lượng khí đốt dùng trong gia đình|school enrolment/số học sinh nhập học|average commute times/thời gian đi làm trung bình|rural employment/số việc làm ở nông thôn
Chính sách đô thị|One way to ease congestion is to ~.|Một cách giảm ùn tắc là ~.|One way to V is to V nối mục tiêu với một biện pháp cụ thể.|expand bus lanes/mở rộng làn xe buýt|introduce road pricing/áp dụng thu phí sử dụng đường|subsidise rail travel/trợ giá đi tàu|encourage car sharing/khuyến khích đi chung ô tô|coordinate traffic signals/đồng bộ đèn giao thông|promote flexible working/khuyến khích làm việc linh hoạt
Đánh giá bằng chứng|There is little evidence that ~.|Có rất ít bằng chứng cho thấy ~.|Little evidence thể hiện bằng chứng hạn chế, không đồng nghĩa với kết luận sai.|the effect persists over time/tác động kéo dài theo thời gian|the gap is narrowing/khoảng cách đang thu hẹp|the policy saves money/chính sách giúp tiết kiệm tiền|the trend has reversed/xu hướng đã đảo chiều|the gains justify the expense/lợi ích thu được tương xứng với chi phí|the results apply nationwide/kết quả áp dụng được trên cả nước
Môi trường sống|Habitat loss can lead to ~.|Mất sinh cảnh có thể dẫn đến ~.|Lead to + danh từ chỉ hệ quả. Can thể hiện khả năng thay vì tất yếu.|local extinction/tuyệt chủng cục bộ|genetic isolation/cô lập di truyền|pollinator decline/suy giảm số lượng sinh vật thụ phấn|declining biodiversity/suy giảm đa dạng sinh học|disrupted migration/gián đoạn quá trình di cư|food shortages for wildlife/thiếu thức ăn cho động vật hoang dã
Bình đẳng giáo dục|Access to higher education depends partly on ~.|Khả năng tiếp cận giáo dục đại học phụ thuộc một phần vào ~.|Partly giới hạn mức độ khẳng định, tránh quy mọi kết quả cho một yếu tố.|parental earnings/thu nhập của cha mẹ|proximity to a campus/khoảng cách đến cơ sở đại học|scholarship provision/việc cấp học bổng|prior attainment/kết quả học tập trước đó|family expectations/kỳ vọng của gia đình|public transit coverage/độ phủ của mạng lưới giao thông công cộng
Năng lượng sạch|The transition to renewable energy calls for ~.|Quá trình chuyển sang năng lượng tái tạo đòi hỏi ~.|Call for nghĩa là đòi hỏi. Động từ thêm s theo chủ ngữ số ít transition.|grid upgrades/nâng cấp lưới điện|long-term investment/đầu tư dài hạn|reliable storage/khả năng lưu trữ đáng tin cậy|skilled technicians/kỹ thuật viên lành nghề|cross-border cooperation/hợp tác xuyên biên giới|regulatory reform/cải cách quy định
So sánh hai nhóm|The two groups differed significantly in ~.|Hai nhóm khác biệt đáng kể về ~.|Differ in nêu khía cạnh khác biệt. Differ from chỉ đối tượng so sánh.|age distribution/phân bố độ tuổi|response times/thời gian phản ứng|reading fluency/độ trôi chảy khi đọc|sleep duration/thời lượng ngủ|income levels/mức thu nhập|dietary habits/thói quen ăn uống
Nêu hạn chế|A major drawback of the scheme is ~.|Một nhược điểm lớn của chương trình là ~.|Drawback of giới thiệu đối tượng được đánh giá. Sau is nêu hạn chế cụ thể.|its high upfront cost/chi phí ban đầu cao|its limited reach/phạm vi tiếp cận hạn chế|its reliance on volunteers/sự phụ thuộc vào tình nguyện viên|its complex application process/thủ tục đăng ký phức tạp|its short funding cycle/chu kỳ cấp vốn ngắn|its lack of oversight/việc thiếu giám sát
Phương pháp khảo sát|Respondents were asked to ~.|Người tham gia khảo sát được yêu cầu ~.|Were asked to là dạng bị động của ask someone to do something.|rank their priorities/xếp hạng các ưu tiên|estimate their weekly expenses/ước tính chi phí hằng tuần|keep a food diary/ghi nhật ký ăn uống|rate their satisfaction/đánh giá mức độ hài lòng|describe their daily routine/mô tả sinh hoạt hằng ngày|recall a recent purchase/nhớ lại một lần mua hàng gần đây
Bảo tồn di sản|Local residents play a key role in ~.|Người dân địa phương giữ vai trò then chốt trong việc ~.|Play a role in + V-ing nêu đóng góp của một chủ thể vào hoạt động.|preserving oral traditions/gìn giữ truyền thống truyền miệng|restoring historic buildings/trùng tu công trình lịch sử|documenting local dialects/ghi chép phương ngữ địa phương|passing on craft skills/truyền nghề thủ công|maintaining sacred sites/chăm sóc các địa điểm linh thiêng|organising cultural festivals/tổ chức lễ hội văn hóa
Đề xuất nghiên cứu|Further research is needed to ~.|Cần nghiên cứu thêm để ~.|Research là danh từ không đếm được dùng với is. To V nêu mục đích.|establish causality/xác lập quan hệ nhân quả|assess long-term outcomes/đánh giá kết quả dài hạn|identify underlying mechanisms/xác định cơ chế nền tảng|replicate the findings/kiểm chứng lại kết quả bằng nghiên cứu lặp lại|test alternative explanations/kiểm tra các cách lý giải khác|quantify the uncertainty/định lượng mức độ bất định`.split('\n').map((line,id)=>{
 const [title,frame,vn,tip,...pairs]=line.split('|')
 const words=pairs.map((pair,j)=>{
  const [en,vi]=pair.split('/')
  return {en,vi,unit:id,slot:j,s:frame.replace('~',en),translation:vn.replace('~',vi)}
 })
 return {id,title,frame,vn,tip,words,course:Math.floor(id/12)}
})


// IDs are persistent notebook references. Append new units after these batches.
const phraseFrames=`I still need to ~.|Mình vẫn cần ~.|Need to + động từ nguyên thể nêu việc cần làm. Still cho biết việc đó vẫn còn phải làm.
Shall I ~?|Để mình ~ nhé?|Shall I + động từ nguyên thể là lời đề nghị giúp hoặc xin ý kiến về việc mình định làm.
I was about to ~ when you called.|Lúc bạn gọi thì mình vừa định ~.|Was about to diễn tả hành động sắp xảy ra ở một thời điểm trong quá khứ. When giới thiệu sự việc xen vào.
I finally managed to ~.|Cuối cùng mình cũng đã thành công trong việc ~.|Manage to nhấn mạnh đã làm được sau khi gặp khó khăn. Dấu hiệu finally củng cố ý này.
I promised to ~.|Mình đã hứa sẽ ~.|Promise to dùng khi chính người hứa sẽ thực hiện việc sau to. Động từ sau to giữ nguyên dạng.
I won't have time to ~ today.|Hôm nay mình sẽ không có thời gian để ~.|Won’t là will not. To sau time dẫn vào việc người nói không có thời gian làm.
I almost forgot to ~.|Mình suýt quên ~.|Almost forgot to thường ngụ ý đã kịp nhớ việc cần làm. Forgot doing lại nói về ký ức của một việc đã làm.
I'd rather ~ tomorrow.|Mình muốn để đến mai mới ~.|Would rather theo sau trực tiếp bằng động từ nguyên thể không có to. Tomorrow chỉ lựa chọn về thời điểm.
Do I have to ~ now?|Mình có phải ~ ngay bây giờ không?|Do I have to hỏi về nghĩa vụ hoặc sự cần thiết. Sau trợ động từ do dùng have ở dạng gốc.
I might ~ after lunch.|Có thể sau bữa trưa mình sẽ ~.|Might chỉ khả năng chưa chắc chắn. Động từ ngay sau might không thêm to.
Let me ~ first.|Để mình ~ trước đã.|Let + tân ngữ + động từ nguyên thể không to. First cho biết thứ tự ưu tiên.
I was hoping to ~ today.|Hôm nay mình đã định ~.|Was hoping to diễn đạt mong muốn đã có từ trước, thường dùng để mở lời nhẹ nhàng về một dự định.
I didn't get a chance to ~.|Mình chưa có dịp ~.|Didn't get a chance to diễn tả thiếu cơ hội, không có nghĩa người nói từ chối làm.
I'll try to ~ before dinner.|Mình sẽ cố ~ trước bữa tối.|Try to nhấn mạnh nỗ lực làm việc gì. Try doing thường là thử một cách để xem kết quả.
Can I ~ later?|Lát nữa mình ~ được không?|Can I dùng để xin phép. Later diễn tả thời điểm sau hiện tại chứ không phải đến muộn.
I just remembered to ~.|Mình vừa nhớ ra phải ~.|Remember to nói về việc nhớ thực hiện một nhiệm vụ. Remember doing nói về việc nhớ lại trải nghiệm.
Our team has been asked to ~.|Nhóm chúng tôi được yêu cầu ~.|Has been asked là hiện tại hoàn thành bị động. Sau ask someone to vẫn dùng nguyên thể khi chuyển sang bị động.
Please allow enough time to ~.|Vui lòng dành đủ thời gian để ~.|Allow time to nghĩa là dự trù thời gian cho một việc. Enough đứng trước danh từ time.
We have yet to ~.|Chúng tôi vẫn chưa ~.|Have yet to diễn tả một việc được chờ đợi nhưng chưa xảy ra tính đến hiện tại. Không cần thêm not.
Who is authorised to ~?|Ai được phép ~?|Be authorised to nhấn mạnh thẩm quyền chính thức, khác với khả năng thực hiện công việc.
The supervisor agreed to ~.|Người giám sát đã đồng ý ~.|Agree to + động từ nghĩa là nhận làm việc gì. Agree with thường dùng khi đồng tình với một người hoặc ý kiến.
We may have to ~ again.|Có thể chúng ta sẽ phải ~ lần nữa.|May chỉ khả năng, have to chỉ sự cần thiết. Sau may dùng have bất kể chủ ngữ.
The next step is to ~.|Bước tiếp theo là ~.|To + động từ sau is nêu nội dung cụ thể của bước tiếp theo. Step là danh từ số ít nên dùng is.
We should be able to ~ by Monday.|Dự kiến chậm nhất vào thứ Hai chúng tôi có thể ~.|Should be able to diễn tả khả năng dự kiến. By Monday là hạn cuối, không nhất thiết phải đúng thứ Hai.
We've decided not to ~.|Chúng tôi đã quyết định không ~.|Phủ định của to V là not to V. Người nói đã đưa ra quyết định và nội dung quyết định là không thực hiện.
Would it be possible to ~ this week?|Liệu có thể ~ trong tuần này không?|Would it be possible to là cách hỏi lịch sự về tính khả thi. It là chủ ngữ hình thức.
The director wants us to ~.|Giám đốc muốn chúng tôi ~.|Want + tân ngữ + to V xác định người thực hiện là us, không phải giám đốc.
We were supposed to ~ yesterday.|Lẽ ra hôm qua chúng tôi phải ~.|Were supposed to diễn tả lịch hoặc nhiệm vụ đã định. Câu có thể hàm ý công việc chưa hoàn thành.
It's our responsibility to ~.|Chúng tôi có trách nhiệm ~.|Our bổ nghĩa cho danh từ responsibility. Cụm to V giải thích trách nhiệm cụ thể.
We can't afford to ~ twice.|Chúng tôi không đủ nguồn lực để ~ hai lần.|Can't afford to không chỉ nói đến tiền mà còn có thể nói đến giới hạn thời gian và nguồn lực.
Please let us know when to ~.|Vui lòng cho chúng tôi biết khi nào cần ~.|When to + động từ rút gọn ý when we should. Không đảo trợ động từ trong câu hỏi gián tiếp.
We intend to ~ next quarter.|Chúng tôi dự định ~ trong quý tới.|Intend to nêu ý định. Next quarter là mốc tương lai nên không cần giới từ trước next.
Researchers often seek to ~.|Các nhà nghiên cứu thường tìm cách ~.|Seek to là cách viết trang trọng của try to, nhấn mạnh mục tiêu thay vì khẳng định đã đạt kết quả.
It is difficult to ~ without reliable data.|Khó có thể ~ nếu thiếu dữ liệu đáng tin cậy.|It is difficult to đánh giá độ khó. Without + cụm danh từ nêu điều kiện còn thiếu.
The study aims to ~.|Nghiên cứu hướng tới việc ~.|Aim to trình bày mục tiêu, không phải kết quả. Study là số ít nên aim thêm s.
One challenge is how to ~.|Một thách thức là làm thế nào để ~.|How to V nêu vấn đề về phương pháp. Không dùng trật tự câu hỏi trực tiếp sau is.
Policymakers need to ~.|Những người hoạch định chính sách cần ~.|Need to đưa ra khuyến nghị có tính cần thiết. Chủ ngữ số nhiều dùng need.
We need better ways to ~.|Chúng ta cần những cách tốt hơn để ~.|Better là dạng so sánh hơn của good. To V sau ways cho biết phương pháp được dùng để làm gì.
The authors argue that we should ~.|Các tác giả cho rằng chúng ta nên ~.|Argue that dẫn vào luận điểm. Should đưa ra đề xuất nên không thể dịch như một kết quả chắc chắn.
The project was designed to ~.|Dự án được thiết kế nhằm ~.|Was designed là bị động quá khứ. To V chỉ mục đích của dự án, không xác nhận hiệu quả.
It may be necessary to ~.|Có thể cần phải ~.|May làm nhẹ mức độ khẳng định. Necessary thể hiện tính cần thiết trong điều kiện nhất định.
There are several ways to ~.|Có một số cách để ~.|There are giới thiệu danh từ số nhiều ways. Phần to V chỉ mục tiêu chung của các cách này.
The first priority should be to ~.|Ưu tiên hàng đầu nên là ~.|Should be to V đưa ra thứ tự ưu tiên dưới dạng khuyến nghị thay vì mô tả sự thật.
We cannot simply ~ and ignore the wider context.|Ta không thể chỉ ~ mà bỏ qua bối cảnh rộng hơn.|Sau cannot, hai động từ nối bằng and đều ở dạng nguyên thể. Simply giới hạn phạm vi hành động đầu tiên.
The report outlines how to ~.|Báo cáo trình bày khái quát cách ~.|Outline là trình bày các nét chính. How to V nhấn mạnh phương pháp thực hiện.
There is a growing need to ~.|Nhu cầu ~ ngày càng tăng.|There is đi với a growing need số ít. Growing mô tả xu hướng gia tăng của nhu cầu.
A broader approach would help us ~.|Một cách tiếp cận rộng hơn sẽ giúp chúng ta ~.|Would cho thấy hệ quả giả định. Sau help us có thể dùng động từ nguyên thể không to như trong câu này.
The team set out to ~.|Nhóm bắt tay vào việc ~.|Set out to nhấn mạnh ý định khi bắt đầu. Dạng quá khứ của set vẫn là set.`.split('\n').map(x=>x.split('|'))
const phraseFamilies=`Quần áo|wash:giặt,iron:là,fold:gấp,pack:xếp vào hành lý,hang up:treo lên,mend:vá|my denim shirt:áo sơ mi bò của mình,my cotton dress:váy cotton của mình,my work trousers:quần đi làm của mình,my school uniform:đồng phục học sinh của mình,my linen skirt:chân váy vải lanh của mình,my white blouse:áo kiểu trắng của mình,my striped shirt:áo sơ mi sọc của mình,my summer shorts:quần đùi mùa hè của mình,my cotton pyjamas:bộ đồ ngủ cotton của mình,my kitchen apron:tạp dề làm bếp của mình
Trong bếp|rinse:rửa qua,peel:gọt vỏ,slice:thái lát,dice:thái hạt lựu,weigh:cân,grate:bào sợi|the carrots:cà rốt,the potatoes:khoai tây,the cucumbers:dưa chuột,the apples:táo,the radishes:củ cải,the pears:lê,the courgettes:bí ngòi,the sweet potatoes:khoai lang,the green mangoes:xoài xanh,the turnips:củ cải tròn
Việc nhà|clean:lau sạch,move:di chuyển,measure:đo,paint:sơn,replace:thay mới,repair:sửa|the kitchen table:bàn bếp,the wooden bench:ghế băng gỗ,the garden gate:cổng vườn,the bedroom door:cửa phòng ngủ,the bookshelf:kệ sách,the shoe rack:kệ giày,the bedside table:tủ đầu giường,the dining chairs:ghế ăn,the bathroom cabinet:tủ trong phòng tắm,the window frame:khung cửa sổ
Đồ dùng cá nhân|find:tìm,clean:lau sạch,bring:mang theo,look after:trông giúp,go back for:quay lại lấy,put away:cất|my backpack:ba lô của mình,my umbrella:ô của mình,my camera:máy ảnh của mình,my laptop:máy tính xách tay của mình,my suitcase:va li của mình,my guitar:đàn ghi-ta của mình,my skateboard:ván trượt của mình,my tablet:máy tính bảng của mình,my sleeping bag:túi ngủ của mình,my sports bag:túi thể thao của mình
Quanh khu phố|walk past:đi bộ ngang qua,wait outside:đợi bên ngoài,meet you near:gặp bạn gần,cycle to:đạp xe đến,take a taxi to:đi taxi đến,stop by:ghé qua|the local museum:bảo tàng địa phương,the post office:bưu điện,the train station:ga tàu,the town hall:tòa thị chính,the bookshop:hiệu sách,the cinema:rạp chiếu phim,the shopping centre:trung tâm mua sắm,the bakery:tiệm bánh,the new supermarket:siêu thị mới,the art gallery:phòng tranh
Chăm sóc cây|water:tưới,plant:trồng,prune:cắt tỉa,photograph:chụp ảnh,check on:kiểm tra tình trạng,move:chuyển chỗ cho|the rose bushes:các bụi hồng,the tomato plants:các cây cà chua,the lemon trees:các cây chanh vàng,the grapevines:các dây nho,the lavender plants:các cây oải hương,the pepper plants:các cây ớt,the apple trees:các cây táo,the blueberry bushes:các bụi việt quất,the jasmine plants:các cây hoa nhài,the young trees:các cây non
Đón khách|greet:chào đón,pick up:đón bằng xe,call:gọi điện cho,invite:mời,introduce you to:giới thiệu bạn với,say goodbye to:chào tạm biệt|my neighbours:hàng xóm của mình,my cousins:anh chị em họ của mình,my grandparents:ông bà của mình,my old classmates:bạn học cũ của mình,my teammates:đồng đội của mình,my aunt and uncle:cô chú của mình,our guests from Hue:khách từ Huế của chúng ta,our new neighbours:hàng xóm mới của chúng ta,the exchange students:các học sinh trao đổi,the visiting team:đội khách
Đồ uống|order:gọi,make:pha,try:uống thử,pay for:trả tiền cho,take a photo of:chụp ảnh,ask for:xin|a pot of green tea:một ấm trà xanh,a jug of lemonade:một bình nước chanh,a mango smoothie:một ly sinh tố xoài,a chocolate milkshake:một ly sữa lắc sô-cô-la,a large iced coffee:một ly cà phê đá lớn,a pot of ginger tea:một ấm trà gừng,a strawberry smoothie:một ly sinh tố dâu,a glass of orange juice:một ly nước cam,a jug of fruit punch:một bình nước trái cây pha,a vanilla shake:một ly sữa lắc vani
Đi chơi cuối tuần|plan:lên kế hoạch cho,join:tham gia,postpone:hoãn,organise:tổ chức,tell you about:kể cho bạn về,invite friends to:mời bạn bè tham gia|a family picnic:một buổi dã ngoại gia đình,a camping trip:một chuyến cắm trại,a bike ride:một buổi đạp xe,a beach outing:một chuyến đi biển,a walking tour:một chuyến tham quan đi bộ,a boat trip:một chuyến đi thuyền,a fishing trip:một chuyến đi câu,a group hike:một buổi đi bộ đường dài theo nhóm,a day trip:một chuyến đi trong ngày,a weekend getaway:một chuyến nghỉ ngắn cuối tuần
Đọc và viết|read:đọc,write:viết,translate:dịch,copy:chép lại,print:in,save a copy of:lưu một bản sao của|a short poem:một bài thơ ngắn,a fairy tale:một truyện cổ tích,a birthday message:một lời chúc sinh nhật,a thank-you note:một lời cảm ơn viết tay,a short story:một truyện ngắn,a diary entry:một trang nhật ký,a shopping list:một danh sách mua sắm,a film review:một bài đánh giá phim,a book report:một bài thu hoạch về sách,a letter of apology:một lá thư xin lỗi
Học nhạc|practise:luyện tập,play:chơi,record:thu âm,learn:học,listen to:nghe,perform:biểu diễn|a jazz piece:một bản nhạc jazz,a folk song:một bài dân ca,a piano duet:một bản song tấu piano,a simple tune:một giai điệu đơn giản,a traditional lullaby:một bài hát ru truyền thống,a guitar solo:một đoạn độc tấu ghi-ta,a short melody:một giai điệu ngắn,a lively march:một bản hành khúc sôi nổi,a new arrangement:một bản phối mới,a slow waltz:một bản van chậm
Kỳ nghỉ|book:đặt,recommend:giới thiệu,ask about:hỏi về,look for:tìm,compare prices for:so sánh giá cho,read reviews of:đọc nhận xét về|a guided tour:một chuyến tham quan có hướng dẫn,a river cruise:một chuyến du ngoạn trên sông,a cooking course:một khóa nấu ăn,a diving course:một khóa lặn,a sunset cruise:một chuyến ngắm hoàng hôn trên tàu,a bus tour:một chuyến tham quan bằng xe buýt,a photography tour:một chuyến du lịch chụp ảnh,a sailing course:một khóa lái thuyền buồm,a wildlife tour:một chuyến tham quan động vật hoang dã,a city tour:một chuyến tham quan thành phố
Mua quà|buy:mua,wrap:gói,choose:chọn,send:gửi,exchange:đổi,return:trả lại|a cotton scarf:một chiếc khăn cotton,a wooden puzzle:một bộ xếp hình gỗ,a leather belt:một chiếc thắt lưng da,a pearl necklace:một chuỗi ngọc trai,a box of chocolates:một hộp sô-cô-la,a ceramic mug:một chiếc cốc gốm,a toy train:một chiếc tàu hỏa đồ chơi,a scented candle:một cây nến thơm,a woolly hat:một chiếc mũ len,a pair of earrings:một đôi hoa tai
Điện thoại|open:mở,close:đóng,update:cập nhật,delete:xóa,reinstall:cài lại,try out:dùng thử|the weather app:ứng dụng thời tiết,the map app:ứng dụng bản đồ,the music app:ứng dụng nghe nhạc,the banking app:ứng dụng ngân hàng,the shopping app:ứng dụng mua sắm,the fitness app:ứng dụng tập luyện,the video editor:ứng dụng chỉnh video,the translation app:ứng dụng dịch,the photo editor:ứng dụng chỉnh ảnh,the messaging app:ứng dụng nhắn tin
Chăm thú cưng|feed:cho ăn,brush:chải lông cho,look for:tìm,play with:chơi với,look after:chăm sóc,take a picture of:chụp ảnh|the puppy:chú chó con,the kitten:chú mèo con,the rabbit:con thỏ,the family dog:chú chó của gia đình,the grey cat:con mèo xám,the terrier:chú chó sục,the golden retriever:chú chó golden,the long-haired cat:con mèo lông dài,the brown pony:chú ngựa nhỏ màu nâu,the stray dog:chú chó đi lạc
Ở lớp|borrow:mượn,bring:mang theo,hand out:phát,collect:thu lại,put away:cất,count:đếm|the textbooks:sách giáo khoa,the worksheets:phiếu bài tập,the coloured pencils:bút chì màu,the notebooks:vở ghi,the rulers:thước kẻ,the flashcards:thẻ học,the paintbrushes:cọ vẽ,the glue sticks:hồ dán khô,the calculators:máy tính cầm tay,the dictionaries:từ điển
Tài chính|prepare:lập,review:xem xét,approve:phê duyệt,revise:chỉnh sửa,submit:trình,discuss:thảo luận về|the annual budget:ngân sách năm,the spending plan:kế hoạch chi tiêu,the cash flow forecast:dự báo dòng tiền,the cost estimate:bản dự toán chi phí,the investment plan:kế hoạch đầu tư,the quarterly report:báo cáo quý,the revenue forecast:dự báo doanh thu,the grant proposal:đề xuất xin tài trợ,the monthly expense report:báo cáo chi phí hằng tháng,the financial statement:báo cáo tài chính
Lên lịch họp|schedule:lên lịch cho,open:khai mạc,attend:tham dự,postpone:hoãn,skip:bỏ qua,cancel:hủy|the board meeting:cuộc họp hội đồng quản trị,the planning session:buổi lập kế hoạch,the panel discussion:buổi tọa đàm,the staff meeting:cuộc họp nhân viên,the committee meeting:cuộc họp ủy ban,the strategy session:buổi thảo luận chiến lược,the annual conference:hội nghị thường niên,the project review:buổi đánh giá dự án,the regional summit:hội nghị thượng đỉnh khu vực,the monthly briefing:buổi thông tin hằng tháng
Kho vận|pack:đóng gói,label:dán nhãn cho,inspect:kiểm tra,dispatch:gửi đi,track:theo dõi hành trình,unload:dỡ xuống|the sample boxes:các hộp hàng mẫu,the spare parts:phụ tùng,the export goods:hàng xuất khẩu,the replacement units:các thiết bị thay thế,the office supplies:vật tư văn phòng,the electronic components:linh kiện điện tử,the exhibition materials:vật liệu triển lãm,the medical supplies:vật tư y tế,the promotional items:vật phẩm quảng cáo,the kitchen equipment:thiết bị nhà bếp
Tuyển dụng|interview:phỏng vấn,shortlist:đưa vào danh sách rút gọn,contact:liên hệ với,assess:đánh giá,hire:tuyển,recommend:tiến cử|qualified applicants:ứng viên đủ tiêu chuẩn,experienced engineers:kỹ sư giàu kinh nghiệm,local candidates:ứng viên địa phương,seasonal workers:lao động thời vụ,bilingual assistants:trợ lý song ngữ,graduate trainees:nhân viên tập sự mới tốt nghiệp,part-time tutors:gia sư bán thời gian,skilled mechanics:thợ máy lành nghề,freelance designers:nhà thiết kế tự do,retail associates:nhân viên bán lẻ
Liên lạc đối tác|notify:thông báo cho,consult:tham khảo ý kiến,negotiate with:đàm phán với,follow up with:liên hệ lại với,meet with:gặp mặt,send a reminder to:gửi lời nhắc cho|the main supplier:nhà cung cấp chính,the account manager:quản lý khách hàng,the legal representative:đại diện pháp lý,the building owner:chủ tòa nhà,the event organiser:đơn vị tổ chức sự kiện,the insurance broker:môi giới bảo hiểm,the regional distributor:nhà phân phối khu vực,the shipping agent:đại lý vận chuyển,the property manager:quản lý bất động sản,the union representative:đại diện công đoàn
Dịch vụ khách sạn|confirm:xác nhận,amend:điều chỉnh,cancel:hủy,check the status of:kiểm tra tình trạng,make a note of:ghi chú lại,send an update on:gửi thông tin cập nhật về|the group booking:đơn đặt chỗ cho đoàn,the room reservation:đơn đặt phòng,the airport transfer:lịch đưa đón sân bay,the catering order:đơn đặt tiệc,the late checkout request:yêu cầu trả phòng muộn,the banquet booking:đơn đặt tiệc lớn,the shuttle reservation:đơn đặt xe trung chuyển,the breakfast order:đơn đặt bữa sáng,the tour reservation:đơn đặt chuyến tham quan,the conference booking:đơn đặt hội nghị
Tài liệu|scan:quét,archive:lưu trữ,photocopy:sao chụp,file:lưu hồ sơ,sign:ký,return:gửi trả|the lease agreement:hợp đồng thuê,the purchase order:đơn đặt hàng,the audit report:báo cáo kiểm toán,the consent form:phiếu đồng ý,the delivery receipt:biên nhận giao hàng,the warranty certificate:giấy chứng nhận bảo hành,the employment contract:hợp đồng lao động,the application form:đơn đăng ký,the customs declaration:tờ khai hải quan,the service agreement:hợp đồng dịch vụ
Quảng bá|design:thiết kế,launch:triển khai,evaluate:đánh giá,fund:tài trợ cho,promote:quảng bá,expand:mở rộng|a loyalty programme:chương trình khách hàng thân thiết,a referral scheme:chương trình giới thiệu khách hàng,a marketing campaign:chiến dịch tiếp thị,a recycling initiative:sáng kiến tái chế,a training programme:chương trình đào tạo,a discount scheme:chương trình giảm giá,a pilot project:dự án thí điểm,a community initiative:sáng kiến cộng đồng,a mentoring scheme:chương trình cố vấn,a rewards programme:chương trình tích điểm thưởng
Vận hành thiết bị|dismantle:tháo dỡ,operate:vận hành,service:bảo dưỡng,replace:thay thế,shut down:tắt,test:chạy thử|the backup generator:máy phát điện dự phòng,the printing press:máy in công nghiệp,the air compressor:máy nén khí,the assembly line:dây chuyền lắp ráp,the conveyor belt:băng chuyền,the cooling system:hệ thống làm mát,the packaging machine:máy đóng gói,the water pump:máy bơm nước,the industrial dryer:máy sấy công nghiệp,the ventilation system:hệ thống thông gió
Nhân sự|explain:giải thích,update:cập nhật,implement:áp dụng,clarify:làm rõ,withdraw:thu hồi,publicise:phổ biến|the leave policy:chính sách nghỉ phép,the dress code:quy định trang phục,the attendance policy:quy định chuyên cần,the travel policy:chính sách công tác,the overtime policy:chính sách làm thêm giờ,the reimbursement policy:chính sách hoàn phí,the remote work policy:chính sách làm việc từ xa,the code of conduct:bộ quy tắc ứng xử,the safety policy:chính sách an toàn,the privacy policy:chính sách quyền riêng tư
Báo cáo kinh doanh|analyse:phân tích,compare:so sánh,record:ghi nhận,verify:xác minh,monitor:theo dõi,publish:công bố|monthly sales figures:số liệu bán hàng hằng tháng,customer satisfaction scores:điểm hài lòng của khách,operating costs:chi phí vận hành,quarterly earnings:lợi nhuận hằng quý,inventory levels:mức tồn kho,delivery times:thời gian giao hàng,staff turnover rates:tỷ lệ nhân viên nghỉ việc,production volumes:sản lượng,regional price differences:chênh lệch giá giữa các vùng,occupancy rates:tỷ lệ lấp đầy
Kế hoạch công tác|book:đặt,change:thay đổi,confirm:xác nhận,pay for:thanh toán cho,request a refund for:yêu cầu hoàn tiền cho,check the details of:kiểm tra chi tiết|the return flight:chuyến bay về,the connecting flight:chuyến bay nối chuyến,the overnight stay:đêm lưu trú,the rental car:xe thuê,the airport taxi:taxi sân bay,the express train ticket:vé tàu tốc hành,the ferry crossing:chuyến phà,the hotel room:phòng khách sạn,the extra baggage allowance:suất hành lý bổ sung,the business class seat:ghế hạng thương gia
Phát hành ấn phẩm|draft:soạn thảo,edit:biên tập,proofread:đọc soát lỗi,translate:biên dịch,print:in,distribute:phân phát|the company newsletter:bản tin công ty,the employee handbook:sổ tay nhân viên,the product catalogue:danh mục sản phẩm,the instruction manual:sách hướng dẫn,the welcome letter:thư chào mừng,the press release:thông cáo báo chí,the conference programme:chương trình hội nghị,the training guide:tài liệu đào tạo,the sales brochure:tờ giới thiệu bán hàng,the safety checklist:danh sách kiểm tra an toàn
Chăm sóc khách hàng|acknowledge:xác nhận đã nhận,forward:chuyển tiếp,respond to:phản hồi,log:ghi vào hệ thống,investigate:xem xét kỹ,follow up on:theo sát việc xử lý|a billing complaint:khiếu nại về tính phí,a refund request:yêu cầu hoàn tiền,a warranty claim:yêu cầu bảo hành,a delivery complaint:khiếu nại giao hàng,a service enquiry:thắc mắc về dịch vụ,a cancellation request:yêu cầu hủy,a damage report:báo cáo hư hỏng,a support ticket:phiếu yêu cầu hỗ trợ,a formal grievance:đơn khiếu nại chính thức,a customer query:thắc mắc của khách hàng
Mặt bằng kinh doanh|lease:thuê dài hạn,renovate:cải tạo,vacate:dọn khỏi,inspect:khảo sát,purchase:mua,sell:bán|the downtown office:văn phòng trung tâm,the storage facility:cơ sở lưu trữ,the corner shop unit:mặt bằng cửa hàng ở góc phố,the distribution centre:trung tâm phân phối,the old warehouse:nhà kho cũ,the retail space:mặt bằng bán lẻ,the factory building:tòa nhà xưởng,the showroom:phòng trưng bày,the riverside property:bất động sản ven sông,the office complex:khu văn phòng
Mua sắm doanh nghiệp|order:đặt mua,source:tìm nguồn cung cho,stock up on:dự trữ,return:trả lại,request samples of:yêu cầu mẫu,compare prices for:so sánh giá|printer cartridges:hộp mực máy in,shipping labels:nhãn vận chuyển,protective gloves:găng tay bảo hộ,packing materials:vật liệu đóng gói,cleaning products:sản phẩm vệ sinh,recycled envelopes:phong bì tái chế,disposable cups:cốc dùng một lần,adhesive tape:băng dính,delivery bags:túi giao hàng,thermal paper rolls:cuộn giấy in nhiệt
Dữ liệu dân số|estimate:ước tính,compare:so sánh,track:theo dõi,interpret:diễn giải,report:báo cáo,project:dự báo|birth rates:tỷ suất sinh,migration flows:luồng di cư,population densities:mật độ dân số,life expectancy:tuổi thọ kỳ vọng,fertility rates:tỷ suất sinh sản,death rates:tỷ suất tử,household sizes:quy mô hộ gia đình,urban growth rates:tốc độ tăng trưởng đô thị,age profiles:cơ cấu tuổi,employment rates:tỷ lệ có việc làm
Biến đổi khí hậu|assess:đánh giá,model:lập mô hình về,document:ghi nhận,investigate:nghiên cứu,explain:giải thích,anticipate:dự liệu|changes in rainfall:thay đổi lượng mưa,sea level rise:mực nước biển dâng,shifts in vegetation:sự thay đổi thảm thực vật,glacial retreat:sự thu hẹp của sông băng,coastal erosion:xói lở bờ biển,extreme weather events:các hiện tượng thời tiết cực đoan,ocean warming:sự ấm lên của đại dương,changes in snow cover:thay đổi độ phủ tuyết,prolonged droughts:các đợt hạn hán kéo dài,habitat shifts:sự dịch chuyển sinh cảnh
Phương pháp khoa học|organise:sắp xếp,process:xử lý,validate:kiểm định,analyse:phân tích,share:chia sẻ,archive:lưu trữ|survey responses:câu trả lời khảo sát,satellite images:ảnh vệ tinh,field observations:ghi chép quan sát thực địa,experimental data:dữ liệu thực nghiệm,clinical records:hồ sơ lâm sàng,interview transcripts:bản chép phỏng vấn,historical records:tư liệu lịch sử,temperature readings:số đo nhiệt độ,genetic sequences:trình tự di truyền,sensor measurements:số liệu từ cảm biến
Phát triển đô thị|improve:cải thiện,prioritise:ưu tiên,evaluate:đánh giá,neglect:xem nhẹ,discuss:thảo luận về,rethink:xem xét lại|public transport:giao thông công cộng,waste management:quản lý chất thải,urban drainage:thoát nước đô thị,pedestrian safety:an toàn cho người đi bộ,access to parks:khả năng tiếp cận công viên,housing affordability:khả năng chi trả nhà ở,street lighting:chiếu sáng đường phố,traffic management:quản lý giao thông,land use planning:quy hoạch sử dụng đất,public space design:thiết kế không gian công cộng
Sức khỏe cộng đồng|reduce:giảm,measure:đo lường,monitor:theo dõi,underestimate:đánh giá thấp,highlight:nhấn mạnh,account for:tính đến|exposure to air pollution:mức phơi nhiễm ô nhiễm không khí,the risk of infection:nguy cơ nhiễm bệnh,childhood obesity rates:tỷ lệ béo phì ở trẻ em,workplace stress:căng thẳng tại nơi làm việc,excessive salt intake:lượng muối tiêu thụ quá mức,health inequalities:bất bình đẳng sức khỏe,preventable deaths:số ca tử vong có thể phòng tránh,noise exposure:mức phơi nhiễm tiếng ồn,physical inactivity:tình trạng thiếu vận động,smoking rates:tỷ lệ hút thuốc
Đánh giá giáo dục|examine:xem xét,enhance:nâng cao,track changes in:theo dõi thay đổi về,predict:dự đoán,influence:tác động đến,compare:so sánh|academic performance:kết quả học tập,student engagement:mức độ tham gia của sinh viên,reading comprehension:khả năng đọc hiểu,language proficiency:trình độ ngôn ngữ,learning outcomes:kết quả đầu ra của việc học,school attendance:tỷ lệ đi học,learner motivation:động lực học tập,knowledge retention:khả năng ghi nhớ kiến thức,problem-solving skills:kỹ năng giải quyết vấn đề,writing accuracy:độ chính xác khi viết
Bảo tồn thiên nhiên|protect:bảo vệ,restore:phục hồi,map:lập bản đồ,study:nghiên cứu,manage:quản lý,monitor:theo dõi|coastal wetlands:vùng đất ngập nước ven biển,mangrove forests:rừng ngập mặn,coral reefs:rạn san hô,wildlife corridors:hành lang sinh thái,river ecosystems:hệ sinh thái sông,native grasslands:đồng cỏ bản địa,breeding grounds:khu vực sinh sản,urban woodlands:rừng trong đô thị,marine habitats:sinh cảnh biển,peat bogs:đầm lầy than bùn
Kinh tế phát triển|stimulate:thúc đẩy,sustain:duy trì,constrain:hạn chế,forecast:dự báo,quantify:định lượng,analyse:phân tích|economic growth:tăng trưởng kinh tế,domestic demand:nhu cầu trong nước,consumer spending:chi tiêu tiêu dùng,private investment:đầu tư tư nhân,export growth:tăng trưởng xuất khẩu,job creation:việc làm mới được tạo ra,industrial expansion:sự mở rộng công nghiệp,productivity growth:tăng trưởng năng suất,regional development:phát triển vùng,foreign investment:đầu tư nước ngoài
Chính sách xã hội|propose:đề xuất,introduce:đưa vào áp dụng,evaluate:đánh giá,modify:điều chỉnh,oppose:phản đối,phase out:loại bỏ dần|housing subsidies:trợ cấp nhà ở,tax incentives:ưu đãi thuế,price controls:các biện pháp kiểm soát giá,employment quotas:hạn ngạch tuyển dụng,import restrictions:hạn chế nhập khẩu,tuition fees:học phí,fuel subsidies:trợ giá nhiên liệu,rent caps:trần giá thuê,childcare vouchers:phiếu hỗ trợ chăm sóc trẻ,carbon taxes:thuế carbon
Nghiên cứu định tính|identify:nhận diện,explore:tìm hiểu,challenge:đặt vấn đề về,describe:mô tả,compare:so sánh,document:ghi chép|cultural norms:chuẩn mực văn hóa,social expectations:kỳ vọng xã hội,gender stereotypes:định kiến giới,dominant narratives:quan điểm chi phối,common assumptions:các giả định phổ biến,traditional beliefs:niềm tin truyền thống,workplace practices:thông lệ tại nơi làm việc,parental attitudes:thái độ của cha mẹ,public perceptions:nhận thức của công chúng,prevailing values:hệ giá trị thịnh hành
Năng lượng|assess the cost of:đánh giá chi phí,invest in:đầu tư vào,expand:mở rộng,promote:khuyến khích,regulate:quản lý bằng quy định,subsidise:trợ cấp cho|offshore wind power:điện gió ngoài khơi,solar power generation:sản xuất điện mặt trời,battery storage:lưu trữ bằng pin,hydrogen production:sản xuất hydro,district heating:sưởi ấm tập trung theo khu vực,geothermal power:điện địa nhiệt,biofuel production:sản xuất nhiên liệu sinh học,wave energy projects:các dự án năng lượng sóng,rooftop solar installations:hệ thống điện mặt trời áp mái,hydroelectric generation:sản xuất thủy điện
Công nghệ số|adopt:áp dụng,develop:phát triển,test:thử nghiệm,refine:tinh chỉnh,integrate:tích hợp,compare:so sánh|translation tools:công cụ dịch,search algorithms:thuật toán tìm kiếm,predictive models:mô hình dự đoán,learning platforms:nền tảng học tập,recognition systems:hệ thống nhận dạng,diagnostic tools:công cụ chẩn đoán,adaptive interfaces:giao diện thích ứng,recommendation systems:hệ thống gợi ý,simulation techniques:kỹ thuật mô phỏng,data visualisation tools:công cụ trực quan hóa dữ liệu
Tài nguyên nước|measure:đo lường,reduce:cắt giảm,estimate:ước tính,monitor:giám sát,report:báo cáo,regulate:kiểm soát bằng quy định|groundwater extraction:khai thác nước ngầm,agricultural water use:lượng nước dùng trong nông nghiệp,industrial discharge:lượng xả thải công nghiệp,nutrient runoff:lượng dinh dưỡng bị rửa trôi,water consumption:lượng nước tiêu thụ,pesticide use:việc dùng thuốc trừ sâu,wastewater discharge:lượng nước thải xả ra,household water use:lượng nước sinh hoạt,surface runoff:dòng chảy mặt,fertiliser use:việc sử dụng phân bón
Phân tích lập luận|question:đặt nghi vấn về,defend:bảo vệ,explain:giải thích,clarify:làm rõ,summarise:tóm lược,reconsider:xem xét lại|the central claim:luận điểm trung tâm,the underlying assumption:giả định nền tảng,the author's position:lập trường của tác giả,the main argument:lập luận chính,the proposed solution:giải pháp đề xuất,the theoretical framework:khung lý thuyết,the research strategy:chiến lược nghiên cứu,the initial hypothesis:giả thuyết ban đầu,the working definition:định nghĩa dùng trong nghiên cứu,the policy rationale:cơ sở lý luận của chính sách
Lao động và xã hội|investigate:khảo sát,explain:giải thích,measure:đo lường,compare:so sánh,overlook:bỏ sót,highlight:nhấn mạnh|wage disparities:chênh lệch tiền lương,regional differences:khác biệt giữa các vùng,barriers to employment:rào cản tìm việc,skills gaps:khoảng cách kỹ năng,patterns of migration:mô hình di cư,changes in working hours:thay đổi giờ làm,gender differences:khác biệt giới,variations in pay:biến thiên thu nhập,inequalities in access:bất bình đẳng về khả năng tiếp cận,differences in job security:khác biệt về mức ổn định việc làm
Bảo tồn văn hóa|record:ghi lại,study:nghiên cứu,preserve:gìn giữ,translate:dịch,interpret:diễn giải,compare:so sánh|oral histories:lời kể lịch sử,ancient inscriptions:văn khắc cổ,traditional songs:bài hát truyền thống,folk narratives:truyện dân gian,historical accounts:tường thuật lịch sử,personal testimonies:lời chứng cá nhân,local legends:truyền thuyết địa phương,travel diaries:nhật ký hành trình,ceremonial texts:văn bản nghi lễ,regional sayings:tục ngữ địa phương`.split('\n')
const skippedPairs={1:[1],2:[25,55],4:[41],11:[0,39],14:[51],17:[12,42],18:[41],20:[1,51],22:[13,37],26:[25],28:[7,10],33:[34],34:[5,50],35:[15],37:[45],45:[50],47:[20]}
phraseFamilies.forEach((line,index)=>{
 const [family,verbs,objects]=line.split('|')
 const parts=s=>s.split(',').map(pair=>pair.split(':'))
 const actions=parts(verbs),nouns=parts(objects),course=Math.floor(index/16)
 const skip=skippedPairs[index]?.slice()||[]
 for(const k of [59,48,37])if(skip.length<2&&!skip.includes(k))skip.push(k)
 for(let round=0;round<6;round++){
  const id=phraseUnits.length
  const [frame,vn,tip]=phraseFrames[course*16+(index+round*3)%16]
  const words=[]
  nouns.forEach(([noun,meaning],k)=>{
   if(skip.includes(round*10+k))return
   const [verb,action]=actions[(round+k)%actions.length]
   const en=verb+' '+noun,vi=action+' '+meaning
   words.push({en,vi,verb,action,noun,meaning,unit:id,slot:words.length,s:frame.replace('~',en),translation:vn.replace('~',vi)})
  })
  phraseUnits.push({id,course,title:family+' · '+(round+1),family,frame,vn,tip,words})
 }
})

const frameQuestions=`need to|need|needs to|needing to
Shall I|Shall me|Do I shall|Shall I to
was about to|was about|were about to|was about for
managed to|managed|managing to|managed for
promised to|promised|promising to|promise for
won't have|won't has|won't having|don't will have
forgot to|forgot for|forgot|forgetting to
I'd rather|I'd rather to|I'd rather than|I'd rather for
Do I have to|Does I have to|Do I has to|Do I having to
might|might to|might for|mights
Let me|Let we|Let me to|Lets me to
was hoping to|was hoping|were hoping to|was hope to
didn't get|didn't got|didn't getting|not got
I'll try to|I'll try|I'll tries to|I'll tried to
Can I|Can me|Do I can|Can I to
remembered to|remembered|remembered for|remembering to
has been asked to|has been ask to|has asked for|has been asking for
allow|allows|allowing|allowed
have yet to|has yet to|have yet|have yet for
is authorised to|is authorise to|is authorised|is authorising to
agreed to|agreed with|agreed|agreeing to
may have to|may has to|may having to|may to have
is to|are to|is for|is going for
should be able to|should able to|should be able|should being able to
decided not to|decide not to|decided not|decided no to
Would it be possible to|Would it possible to|Would it be possible|Would it is possible to
wants us to|wants we to|wants us|want us to
were supposed to|were suppose to|was supposed to|were supposed
our responsibility to|ours responsibility to|our responsible to|our responsibility
can't afford to|can't afford|can't afforded to|can't affording to
when to|when should we|when we to|when for
intend to|intend|intends to|intending to
seek to|seeks to|seeking to|seek for
is difficult to|is difficulty to|is difficult|are difficult to
aims to|aim to|aims at|aiming to
how to|how can we|how we to|how for
need to|needs to|needing to|need for
better ways to|better ways for|more better ways to|better ways of
should|should to|should for|shoulds
was designed to|were designed to|was design to|was designed for
may be necessary to|may necessary to|may be necessity to|may is necessary to
are several ways to|is several ways to|are several way to|are several ways for
should be to|should is to|should being to|should be for
cannot simply|cannot simply to|cannot simple|cannot simply for
outlines how to|outline how to|outlines how can we|outlines how for
is a growing need to|are a growing need to|is a growing need for|is growing need to
would help us|would helps us|would help we|would helping us
set out to|set out for|setting out to|set out`.split('\n')
const frameReasons=`Need đi với to trước động từ thường khi diễn tả việc cần làm.|Chủ ngữ I không thêm s vào need.|Needing thiếu trợ động từ để tạo vị ngữ.
Me là tân ngữ, còn câu hỏi cần chủ ngữ I.|Shall tự đảo lên đầu nên không thêm do.|Không đặt to giữa shall và động từ chính.
Thiếu to sau about trước động từ.|I dùng was trong câu kể quá khứ này.|For không thay được to trong be about to.
Thiếu to trước việc đã làm được.|Managing không tự làm vị ngữ của I.|For không nối manage với hành động sau đó.
Thiếu to trước hành động hứa sẽ làm.|Promising chưa được chia theo chủ ngữ.|For không đứng trước động từ nguyên thể trong mẫu hứa làm việc gì.
Will trong won’t yêu cầu have nguyên thể.|Having là dạng V-ing, không theo ngay sau will.|Để phủ định will dùng will not, không thêm do.
For không nối forgot với động từ nguyên thể.|Thiếu to trước việc suýt quên.|Forgetting thiếu trợ động từ trong câu trần thuật.
Would rather đi thẳng với động từ gốc.|Than chỉ đưa vào phương án thứ hai khi so sánh hai lựa chọn.|For không giới thiệu động từ sau would rather.
I dùng do, không dùng does.|Sau do, have phải ở dạng nguyên thể.|Sau do không dùng having làm động từ chính.
Might không cần to trước động từ.|For không nối động từ khuyết thiếu với động từ gốc.|Might không biến đổi theo ngôi.
Sau let cần tân ngữ me để chỉ người nói.|Sau let me không thêm to.|Câu mệnh lệnh dùng let nguyên thể và bỏ to.
Hope cần to trước động từ chỉ dự định.|Câu kể với I dùng was.|Sau was cần hoping để tạo quá khứ tiếp diễn.
Did đã mang dấu quá khứ nên không dùng got.|Sau didn’t cần động từ gốc get.|Câu phủ định quá khứ cần trợ động từ did.
Try cần to khi nói cố làm việc gì.|Will đi với try, không thêm s.|Will đi với động từ gốc, không dùng tried.
Can cần chủ ngữ I chứ không phải tân ngữ me.|Can tự đảo lên đầu khi đặt câu hỏi.|Sau can không thêm to.
Remember cần to để nhắc việc cần làm.|For không thay được to trước động từ chỉ việc cần nhớ.|Remembering đứng một mình không tạo được vị ngữ.
Sau has been cần phân từ asked trong câu bị động.|Ask for dùng khi xin một thứ, không nêu việc nhóm được giao.|Has been asking diễn tả nhóm chủ động yêu cầu, còn for cũng không đi với nguyên thể.
Please mở đầu câu yêu cầu nên không thêm s.|Allowing không phải dạng mệnh lệnh.|Không chia quá khứ sau please trong lời yêu cầu.
We đi với have.|Thiếu to sau yet trong mẫu have yet to.|For không giới thiệu động từ gốc trong cấu trúc này.
Sau is phải dùng phân từ authorised để chỉ người được phép.|Thiếu to trước hành động được phép thực hiện.|Authorising chỉ người đang cấp phép, không diễn đạt người được cấp phép.
Agree with thường thêm người hoặc ý kiến, không thêm động từ gốc.|Thiếu to trước hành động đã nhận làm.|Agreeing thiếu trợ động từ nên câu chưa có vị ngữ hoàn chỉnh.
May đi với have ngay cả khi chủ ngữ số ít.|Sau may không dùng having trực tiếp.|Không đặt to ngay sau may.
Step số ít cần is.|For cần danh từ hoặc V-ing, không dùng trực tiếp với động từ gốc ở đây.|Going for không tạo mẫu chỉ bước tiếp theo.
Thiếu be trước tính từ able.|Able cần to trước động từ theo sau.|Sau should phải dùng be nguyên thể.
Sau have cần phân từ decided.|Not phủ định cả cụm to V nên vẫn cần to.|No thường bổ nghĩa cho danh từ. Dùng not để phủ định hành động.
Thiếu be trước tính từ possible.|Possible cần to trước động từ.|Sau would dùng be, không chia is.
Sau wants cần tân ngữ us.|Cấu trúc want someone to do cần to.|The director số ít nên dùng wants.
Sau were cần dạng phân từ supposed.|We đi với were trong câu kể này.|Thiếu to trước việc được giao.
Ours đứng độc lập, không đứng trước responsibility.|Responsible là tính từ, không phải danh từ đứng sau our.|Cần to để nêu nội dung trách nhiệm.
Afford cần to trước hành động.|Sau can’t dùng afford nguyên thể.|Sau can’t không dùng dạng V-ing.
Câu hỏi gián tiếp không đảo should lên trước we.|Có chủ ngữ we thì cần động từ chia như we should, không dùng we to.|For không tạo cấu trúc từ hỏi cộng nguyên thể.
Intend cần to trước động từ.|We đi với intend không thêm s.|Intending thiếu trợ động từ.
Researchers là chủ ngữ số nhiều.|Seeking cần trợ động từ để làm vị ngữ.|Seek for không đi với động từ nguyên thể theo cách này.
Difficulty là danh từ. Sau is trong mẫu này cần tính từ difficult.|Thiếu to trước động từ chỉ việc khó làm.|It là số ít nên đi với is.
The study số ít cần aims.|Aim at phải theo sau bằng danh từ hoặc V-ing.|Aiming thiếu động từ chia thì.
Không đảo can lên trước we trong câu hỏi gián tiếp.|How we cần một mệnh đề có động từ chia thì, không dùng we to.|For không thay được to trong how to.
Policymakers là số nhiều nên không thêm s.|Needing không tự làm vị ngữ ở đây.|Need for cần danh từ sau for, không phải dạng gốc.
For không đứng trước động từ nguyên thể ở đây.|Better đã là so sánh hơn nên không thêm more.|Ways of cần V-ing, khác với động từ nguyên thể trong câu.
Không thêm to ngay sau should.|For không đứng giữa should và động từ gốc.|Should không chia theo ngôi.
Project số ít nên đi với was.|Bị động cần phân từ designed.|Designed for cần danh từ hoặc V-ing.
Thiếu be trước tính từ necessary.|Necessity là danh từ. Ở đây cần tính từ necessary.|Sau may dùng be, không dùng is.
Several ways là số nhiều, phải dùng are.|Several yêu cầu danh từ số nhiều ways.|For không đi với động từ gốc trong mẫu này.
Sau should dùng be nguyên thể.|Being không theo trực tiếp sau should.|For không giới thiệu động từ nguyên thể.
Sau cannot không thêm to dù có trạng từ xen giữa.|Simple là tính từ, còn câu này cần trạng từ simply.|Không đặt for giữa cannot và động từ.
The report số ít cần outlines.|Sau outlines không đảo can lên trước we.|How kết hợp với to chứ không phải for trước động từ.
A growing need là số ít.|For cần danh từ hoặc V-ing sau nó.|Thiếu mạo từ a trước growing need trong cụm danh từ này.
Sau would phải dùng help nguyên thể.|Help cần tân ngữ us, không phải chủ ngữ we.|Không dùng helping trực tiếp sau would.
Set out for thường đi với đích đến, không đi với động từ gốc.|Setting out thiếu trợ động từ để tạo vị ngữ.|Thiếu to trước hành động mà nhóm dự định thực hiện.`.split('\n')
function frameTest(course,part){
 const start=course*16+part*4
 const questions=frameQuestions.slice(start,start+4).map((raw,j)=>{
  const id=start+j,[a,...wrong]=raw.split('|')
  const [frame,vn,tip]=phraseFrames[id]
  const u=phraseUnits.find(x=>x.course===course&&x.family&&x.frame===frame)
  const w=u.words[(part+j)%u.words.length]
  const reasons=frameReasons[id].split('|')
  return {phraseTest:true,p:frame.replace(a,'___').replace('~',w.en)+'\n'+w.translation,a,o:desk.shuffle([a,...wrong]),phraseNotes:Object.fromEntries(wrong.map((x,k)=>[x,reasons[k]])),e:w.s+' — '+w.translation+' · '+tip}
 })
 desk.quiz(desk.shuffle(questions),120,names[course]+' · Cấu trúc '+(part+1),'<button onclick="studyHub.units('+course+')">Chọn đề khác</button>')
}
function phraseExplanation(w,other,u){
 const stem=w.verb?'“'+w.verb+'” diễn đạt hành động “'+w.action+'”, còn “'+w.noun+'” là “'+w.meaning+'”.':'Cụm “'+w.en+'” có nghĩa là “'+w.vi+'”.'
 const notes=Object.create(null)
 for(const x of other){
  notes[x.en]=x.verb===w.verb&&x.verb?'Cùng hành động “'+w.action+'” nhưng “'+x.noun+'” chỉ “'+x.meaning+'”, không khớp “'+w.meaning+'”.':x.verb?'“'+x.verb+'” là “'+x.action+'”, khác với “'+w.action+'”. Cả cụm có nghĩa là “'+x.vi+'”.':'“'+x.en+'” nghĩa là “'+x.vi+'”. Câu này cần nghĩa “'+w.vi+'”.'
 }
 return {e:w.s+' — '+w.translation+' · '+stem+' '+u.tip,notes}
}
function phraseChoices(q,choice){
 if(!q.phraseNotes)return ''
 return '<details class="choiceReview"><summary>Phân biệt các lựa chọn</summary><ul>'+q.o.filter(x=>x!==q.a).map(x=>'<li><b>'+safe(x)+'</b>'+(x===choice?' · Bạn chọn':'')+'<br>'+safe(q.phraseNotes[x])+'</li>').join('')+'</ul></details>'
}

Object.assign(studyHub,{
 savedWords(){
  const list=Object.values(this.data.words||{}).map(w=>({...w,personal:true}))
  for(const [id,on] of Object.entries(learning.stars||{})){
   const w=deck[id]
   if(on&&w)list.push({en:w.en,vi:w.vi,s:w.example,translation:w.translation||pictureTranslations[w.photo],star:+id})
  }
  return list
 },
 phraseButton(w){
  const saved=Object.hasOwn(this.data.words||{},w.en)
  return '<button class="link" aria-pressed="'+saved+'" onclick="studyHub.togglePhrase('+w.unit+','+w.slot+')">'+(saved?'★ Đã lưu':'☆ Lưu từ')+'</button>'
 },
 togglePhrase(i,j){
  const w=phraseUnits[i].words[j],words=this.data.words??={}
  if(Object.hasOwn(words,w.en)){
   if(words[w.en].unit!==i){this.notes();return}
   delete words[w.en]
  }else words[w.en]={...w,p:w.s.replace(w.en,'___')}
  desk.save()
  this.syncPhrase(w)
 },
 syncPhrase(w){
  if(w.unit==null||phraseUnits[w.unit]?.words[w.slot]?.en!==w.en)return
  document.querySelectorAll('[data-phrase="'+w.unit+'-'+w.slot+'"]').forEach(node=>node.innerHTML=this.phraseButton(w))
 },
 phraseRow(w){
  const ref='phraseUnits['+w.unit+'].words['+w.slot+']'
  return '<section class="phraseRow"><div class="row"><button class="link" onclick="speak('+ref+'.en)">▷ '+safe(w.en)+'</button><span data-phrase="'+w.unit+'-'+w.slot+'">'+this.phraseButton(w)+'</span></div>'+safe(w.vi)+'<p lang="en">'+safe(w.s)+'</p><small>'+safe(w.translation)+'</small><button class="link" onclick="speak('+ref+'.s)">Nghe câu</button></section>'
 },
 units(c=0,group='',query='',initialPage=0){
  const list=phraseUnits.filter(u=>u.course===c)
  const topics=[...new Set(list.map(u=>u.family||'Làm quen'))]
  desk.modal('Cấu trúc theo tình huống','<div class="filters">'+names.map((n,j)=>'<button class="'+(j===c?'active':'')+'" onclick="studyHub.units('+j+')">'+safe(n)+'</button>').join('')+'</div><p>'+list.reduce((sum,u)=>sum+u.words.length,0)+' cụm · '+list.length+' đề ngắn · 3 phút mỗi đề</p><details><summary>Luyện cấu trúc · 4 đề riêng</summary><p>Chọn phần còn thiếu để hoàn thành câu. Mỗi đề có 4 câu trong 2 phút.</p><div class="filters">'+[0,1,2,3].map(k=>'<button onclick="frameTest('+c+','+k+')">Đề '+(k+1)+'</button>').join('')+'</div></details><div class="filters"><select id="phraseTopic" aria-label="Chủ đề"><option value="">Tất cả chủ đề</option>'+topics.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select><button onclick="studyHub.notes()">Sổ tay</button></div><input id="phraseSearch" type="search" placeholder="Tìm cụm từ, nghĩa hoặc cấu trúc…" aria-label="Tìm cụm từ"><p id="phraseCount" role="status"></p><div id="phraseList"></div><div class="filters"><button id="phrasePrev">← Trước</button><button id="phraseNext">Tiếp →</button></div>')
  const select=el('phraseTopic'),input=el('phraseSearch')
  select.value=group;input.value=query
  const draw=(page=0)=>{
   const term=norm(input.value)
   const results=list.filter(u=>(!select.value||(u.family||'Làm quen')===select.value)&&(!term||norm([u.title,u.frame,u.vn,...u.words.flatMap(w=>[w.en,w.vi])].join(' ')).includes(term)))
   this.unitFilter=[c,select.value,input.value,page]
   const start=page*8
   el('phraseCount').textContent=results.length?'Bài '+(start+1)+'–'+Math.min(start+8,results.length)+' trong '+results.length:'Chưa tìm thấy bài. Thử từ ngắn hơn hoặc chọn tất cả chủ đề.'
   el('phraseList').innerHTML=results.slice(start,start+8).map(u=>{
    const match=term&&u.words.find(w=>norm(w.en+' '+w.vi).includes(term))
    return '<section class="phraseRow"><b>'+safe(u.title)+'</b><p>'+safe(u.frame.replace('~','…'))+'</p>'+(match?'<small>'+safe(match.en+' — '+match.vi)+'</small>':'')+'<div class="filters"><button onclick="studyHub.unit('+u.id+')">Học và lưu từ</button><button onclick="studyHub.unitTest('+u.id+')">Làm đề · '+u.words.length+' câu</button></div></section>'
   }).join('')
   for(const [id,delta,disabled] of [['phrasePrev',-1,!page],['phraseNext',1,start+8>=results.length]]){
    el(id).disabled=disabled
    el(id).onclick=()=>{draw(page+delta);desk.dialog.scrollTop=0}
   }
  }
  input.oninput=select.onchange=()=>draw()
  draw(initialPage)
 },
 backToUnits(c){
  this.units(...(this.unitFilter?.[0]===c?this.unitFilter:[c]))
 },
 unit(i){
  const u=phraseUnits[i],list=phraseUnits.filter(x=>x.course===u.course),pos=list.indexOf(u)
  desk.modal(u.title,'<div class="filters"><button onclick="studyHub.backToUnits('+u.course+')">← Chủ đề</button><button onclick="studyHub.notes()">Sổ tay</button><button onclick="studyHub.unitTest('+i+')">Làm đề</button></div><section class="panel"><b>'+safe(u.frame.replace('~','…'))+'</b><p>'+safe(u.vn.replace('~','…'))+'</p>'+safe(u.tip)+'</section>'+u.words.map(w=>this.phraseRow(w)).join('')+'<div class="filters"><button onclick="studyHub.unit('+list[(pos+list.length-1)%list.length].id+')">← Bài trước</button><button onclick="studyHub.unit('+list[(pos+1)%list.length].id+')">Bài tiếp →</button></div>')
 },
 unitTest(i){
  const u=phraseUnits[i]
  const qs=u.words.map((w,j)=>{
   const reverse=j%2===1,a=reverse?w.vi:w.en
   const others=desk.shuffle(u.words.filter(x=>x!==w)).slice(0,3)
   const {e,notes}=phraseExplanation(w,others,u)
   const phraseNotes=Object.fromEntries(others.map(x=>[reverse?x.vi:x.en,(reverse?'“'+x.en+'” · ':'')+notes[x.en]]))
   const p=reverse?'Cụm “'+w.en+'” trong câu sau nghĩa là gì?\n'+w.s:w.translation+'\n'+u.frame.replace('~','___')
   return {phraseTest:true,p,a,o:desk.shuffle([a,...Object.keys(phraseNotes)]),e,phraseNotes}
  })
  desk.quiz(desk.shuffle(qs),180,'Đề '+(i+1)+' · '+u.title,'<div class="filters"><button onclick="studyHub.unit('+i+')">Xem bài</button><button onclick="studyHub.backToUnits('+u.course+')">Chọn đề khác</button></div>')
 },
 notebookList(query=''){
  const words=this.savedWords().filter(w=>norm(w.en+' '+w.vi).includes(norm(query)))
  this.bookRows=words
  const key=w=>JSON.stringify([w.en,w.vi])
  const known=this.data.knownWords||{}
  this.unseen=words.filter(w=>!known[key(w)])
  el('bookCount').textContent=words.length+' mục · '+this.unseen.length+' chưa nhớ'
  el('bookReview').disabled=!words.length
  el('bookLearn').disabled=!this.unseen.length
  el('bookList').innerHTML=words.length?'':'<p>'+(query?'Không tìm thấy từ phù hợp.':'Chọn Lưu từ trong Kho từ vựng hoặc bấm Thêm từ để bắt đầu.')+'</p>'
  const page=(start)=>{
   const end=Math.min(start+20,words.length)
   el('bookList').insertAdjacentHTML('beforeend',words.slice(start,end).map((w,j)=>{
    const i=start+j
    return '<section class="phraseRow"><div class="row"><button class="link" onclick="speak(studyHub.bookRows['+i+'].en)">▷ '+safe(w.en)+'</button><button class="link" onclick="studyHub.forgetWord('+i+')">Bỏ lưu</button></div>'+safe(w.vi)+(known[key(w)]?' · ✓ Đã nhớ':'')+(w.s&&w.s!==w.en?'<p>'+safe(w.s)+'</p><small>'+safe(w.translation||'')+'</small>':'')+'</section>'
   }).join(''))
   el('bookMore').hidden=end>=words.length
   el('bookMore').onclick=()=>page(end)
  }
  page(0)
 },
 forgetWord(i){
  const w=this.bookRows[i]
  if(!confirm('Bỏ lưu “'+w.en+'” khỏi Sổ tay?'))return
  if(w.personal){delete this.data.words[w.en];this.syncPhrase(w)}
  else{
   delete learning.stars[w.star]
   document.querySelectorAll('button[onclick="toggleStar('+w.star+',this)"]').forEach(b=>b.outerHTML=starButton(w.star))
  }
  delete (this.data.knownWords||{})[JSON.stringify([w.en,w.vi])]
  desk.save()
  this.notebookList(el('bookQuery').value)
 },
 learnWords(only){
  const words=desk.shuffle([...(only?this.unseen:this.bookRows)]).slice(0,20)
  let pos=0,again=[]
  const draw=()=>{
   const w=words[pos]
   if(!w){
    desk.modal('Kết quả ôn từ','<p>Đã nhớ '+(pos-again.length)+' / '+pos+' mục trong lượt này.</p><div class="filters">'+(again.length?'<button id="againWords">Ôn lại '+again.length+' mục</button>':'')+'<button onclick="studyHub.notes()">Về Sổ tay</button></div>')
    if(again.length)el('againWords').onclick=()=>{words.splice(0,words.length,...again);pos=0;again=[];draw()}
    return
   }
   desk.modal('Ôn Sổ tay','<p>'+(pos+1)+' / '+words.length+' · Đoán nghĩa rồi lật thẻ.</p><section class="panel"><h3>'+safe(w.en)+'</h3><button id="bookAudio">Nghe từ</button><button id="bookFlip">Lật thẻ</button><div hidden id="bookBack"><p>'+safe(w.vi)+'</p>'+(w.s&&w.s!==w.en?'<p>'+safe(w.s)+'</p><small>'+safe(w.translation||'')+'</small>':'')+'<div class="filters"><button id="bookAgain">Chưa nhớ</button><button id="bookYes">Đã nhớ</button></div></div></section><button class="link" onclick="studyHub.notes()">← Sổ tay</button>')
   el('bookAudio').onclick=()=>speak(w.en)
   el('bookFlip').onclick=()=>{el('bookFlip').hidden=true;el('bookBack').hidden=false}
   const rate=ok=>{
    const map=this.data.knownWords??={},id=JSON.stringify([w.en,w.vi])
    if(ok)map[id]=true
    else{delete map[id];again.push(w)}
    saveLearning(true);pos++;draw()
   }
   el('bookAgain').onclick=()=>rate(false)
   el('bookYes').onclick=()=>rate(true)
  }
  draw()
 }
})
