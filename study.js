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
Sắp hết đồ|We're running low on ~.|Nhà mình sắp hết ~ rồi.|Run low on diễn tả lượng còn lại rất ít. Run out of nghĩa là hết hẳn.|dishwasher tablets/viên rửa bát|laundry powder/bột giặt|cling film/màng bọc thực phẩm|cooking oil/dầu ăn|toothpaste/kem đánh răng|bin bags/túi rác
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
  if(w.unit==null)return
  document.querySelectorAll('[data-phrase="'+w.unit+'-'+w.slot+'"]').forEach(node=>node.innerHTML=this.phraseButton(w))
 },
 phraseRow(w){
  const ref='phraseUnits['+w.unit+'].words['+w.slot+']'
  return '<section class="phraseRow"><div class="row"><button class="link" onclick="speak('+ref+'.en)">▷ '+safe(w.en)+'</button><span data-phrase="'+w.unit+'-'+w.slot+'">'+this.phraseButton(w)+'</span></div>'+safe(w.vi)+'<p lang="en">'+safe(w.s)+'</p><small>'+safe(w.translation)+'</small><button class="link" onclick="speak('+ref+'.s)">Nghe câu</button></section>'
 },
 units(c=0){
  desk.modal('Cấu trúc theo tình huống','<div class="filters">'+names.map((n,j)=>'<button class="'+(j===c?'active':'')+'" onclick="studyHub.units('+j+')">'+safe(n)+'</button>').join('')+'</div><p>Chọn một chủ đề để học 6 cụm từ hoặc làm đề 6 câu trong 3 phút.</p>'+phraseUnits.filter(u=>u.course===c).map(u=>'<section class="phraseRow"><b>'+safe(u.title)+'</b><p>'+safe(u.frame.replace('~','…'))+'</p><div class="filters"><button onclick="studyHub.unit('+u.id+')">Học và lưu từ</button><button onclick="studyHub.unitTest('+u.id+')">Làm đề</button></div></section>').join(''))
 },
 unit(i){
  const u=phraseUnits[i]
  desk.modal(u.title,'<div class="filters"><button onclick="studyHub.units('+u.course+')">← Chủ đề</button><button onclick="studyHub.notes()">Sổ tay</button><button onclick="studyHub.unitTest('+i+')">Làm đề</button></div><section class="panel"><b>'+safe(u.frame.replace('~','…'))+'</b><p>'+safe(u.vn.replace('~','…'))+'</p>'+safe(u.tip)+'</section>'+u.words.map(w=>this.phraseRow(w)).join('')+'<button onclick="studyHub.unit('+(12*u.course+(i+1)%12)+')">Chủ đề tiếp theo →</button>')
 },
 unitTest(i){
  const u=phraseUnits[i]
  const qs=u.words.map((w,j)=>{
   const a=j%2?w.vi:w.en
   const others=desk.shuffle(u.words.filter(x=>x!==w)).slice(0,3).map(x=>j%2?x.vi:x.en)
   return {phraseTest:true,p:j%2?'Cụm “'+w.en+'” trong câu sau nghĩa là gì?\n'+w.s:w.translation+'\n'+u.frame.replace('~','___'),a,o:desk.shuffle([a,...others]),e:w.s+' — '+w.translation+' · '+w.en+' = '+w.vi+'. '+u.tip}
  })
  desk.quiz(desk.shuffle(qs),180,'Đề '+(i+1)+' · '+u.title,'<div class="filters"><button onclick="studyHub.unit('+i+')">Xem bài</button><button onclick="studyHub.units('+u.course+')">Chọn đề khác</button></div>')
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
