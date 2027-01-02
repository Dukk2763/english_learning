const studyHub={
 get data(){return desk.data},
 init(){
  desk.sounds.push(...practiceData[1])
  const paths=new Set(clips.map(c=>c.path))
  for(let j=0;clips.length<1000&&j<3000;j++){
   const w=picWords[j*997%3000],path='audio/pic-'+w.id+'-example.mp3'
   if(!paths.has(path))clips.push({l:{title:picTopics[w.t].title+' · '+w.en,course:deck.find(v=>v.photo===w.id)?.topic.course??0},text:w.example,path,k:0})
  }
  // Append only: saved answers and mistake keys refer to the original clip index.
  const usedPaths=new Set(clips.map(c=>c.path)),usedText=new Set(clips.map(c=>norm(c.text)))
  for(let j=0;j<1020;j++)for(const first of [0,1000,2000]){
   const w=picWords[j<1000?first+j:3000+first/50+j-1000]
   if(!w?.example)continue
   const path='audio/pic-'+w.id+'-example.mp3',key=norm(w.example)
   if(usedPaths.has(path)||usedText.has(key)||!/[a-z]{4}/i.test(w.example))continue
   usedPaths.add(path);usedText.add(key)
   clips.push({l:{title:picTopics[w.t].title+' · '+w.en,course:Math.max(0,picLevel(w.t)-1)},text:w.example,path,k:0})
  }
  this.style()
  // Preserve existing clip indexes; new audio always goes at the end.
  for(const w of picWords.slice(3060)){
   const path='audio/pic-'+w.id+'-example.mp3',text=w.example
   if(!w.translation||usedPaths.has(path)||usedText.has(norm(text)))continue
   usedPaths.add(path);usedText.add(norm(text))
   clips.push({l:{title:picTopics[w.t].title+' · '+w.en,course:Math.max(0,picLevel(w.t)-1)},text,path,k:0})
  }
  this.data.seq??=0
  this.refreshSavedPhrases()
  for(const {item} of Object.values(this.data.quickErrors||{}))if(!item.quickId)this.record(item,'Luyện nhanh',false)
  let active=Date.now(),last=active
  for(const e of ['pointerdown','keydown','scroll','input'])addEventListener(e,()=>active=Date.now(),{passive:true})
  const tick=()=>{
   const t=Date.now(),gap=t-last;last=t
   if(this.reloading||document.hidden||t-active>90000||gap>35000)return
   const times=this.data.time??={}
   times[dayKey()]=(times[dayKey()]||0)+Math.round(gap/1000)
   if(JSON.parse(progressStore.get('lingoPractice1')||'{}').workspace?.seq===this.data.seq){
    const copy=JSON.parse(progressStore.get('lingoPractice1')||'{}')
    if(copy.workspace){copy.workspace.time=times;try{progressStore.set('lingoPractice1',JSON.stringify(copy))}catch{}}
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
  const first=qs[0]
  const menu=Number.isInteger(first?.phraseUnit)?this.unitMenu(first.phraseUnit,first.practiceMode??Number(!!first.listen)):''
  desk.quiz(qs,r.seconds,r.title,menu,{...r,log:r.log.map((x,j)=>({...x,q:qs[j]}))})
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
  const errors={},bySkill={}
  tests[i].sections.slice(0,2).forEach((s,j)=>s.blocks.forEach(b=>b.qs.forEach((q,k)=>{
   const value=a.answers[j]?.[b.start+k]
   const group=isToe(i)?b.part-1:j?readingType(q):5+b.part
   const counts=bySkill[group]??=[0,0,0]
   counts[0]++
   if(!String(value??'').trim())counts[2]++
   if(correct(q,value)){counts[1]++;return}
   const kind=!value?(a.timedOut?.[j]?'Bỏ trống khi hết giờ':'Bỏ trống'):!j?'Nghe':/infer|imply|suggest|probably/i.test(q.p)?'Suy luận':/meaning|closest|word|synonym/i.test(q.p)?'Từ vựng':isToe(i)&&b.part===5?'Điền câu':'Đọc hiểu'
   errors[kind]=(errors[kind]||0)+1
  })))
  const seen=d.examSeen??=Object.fromEntries(results.map(x=>[x.i,true]))
  results.unshift({i,v,errors,bySkill,date:dayKey(),repeat:!!seen[i],durations:packExamTimes(i,a.times)})
  seen[i]=true;results.splice(80)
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
  if(path==='/'){
   const d=this.data
   const resume=this.draftHTML()
   const block='<section class="panel studyToday"><h3>Hôm nay · '+Math.floor((d.time?.[dayKey()]||0)/60)+' phút học</h3><div id="pendingPractice">'+resume+'</div><div id="learnTools"></div></section>'
   const anchor=el('onboardingBanner')||main.querySelector('.opening')
   if(anchor)anchor.insertAdjacentHTML('afterend',block)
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
   const links='<div class="filters"><button onclick="desk.framesPage()">400 mẫu kết hợp bổ sung</button><button onclick="studyHub.units()">Cấu trúc theo tình huống</button><button onclick="studyHub.syntaxMenu()">900 bài vận dụng cấu trúc</button><button onclick="studyHub.frames()">900 mẫu câu mở rộng</button><button onclick="studyHub.library()">Đọc A1–C2</button><button onclick="studyHub.language(0)">Giao tiếp nghề nghiệp</button><button onclick="studyHub.language(1)">Phân biệt từ gần nghĩa</button></div>'
   if(path==='/goc-hoc'){
    const anchor=main.querySelector('.deskSub')||main.querySelector('.hubSwitch')||main.querySelector('h2')
    anchor?.insertAdjacentHTML('afterend','<details class="panel compactExtras"><summary>Thư viện mở rộng (7 kho bài luyện)</summary>'+links+'</details>')
   }else main.querySelector('.patternCourse')?.insertAdjacentHTML('beforebegin','<details class="patternExtras"><summary>Thêm bài luyện và tài liệu</summary>'+links+'</details>')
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
  desk.modal('Tạo đề luyện tập','<div class="studioForm"><label>Khóa<select id="practiceCourse">'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Kỹ năng<select id="practiceType"><option>Đọc hiểu</option><option>Nghe</option><option>Từ vựng</option><option>Ngữ pháp</option><option>Phản xạ nghe</option></select></label><label>Số câu<input type="number" min="1" max="50" value="10" id="practiceN"></label><label>Số phút (0 để tự do)<input type="number" min="0" max="120" value="15" id="practiceMin"></label><label>Độ khó<select id="practiceLevel"><option>Thích ứng</option><option>Cơ bản</option><option>Nâng cao</option></select></label><label>Hiện lời giải<select id="practiceFeedback"><option>Sau mỗi câu</option><option>Khi kết thúc bài</option></select></label></div><div class="filters"><button onclick="studyHub.generate()">Bắt đầu</button><button onclick="studyHub.generate(true)">In / PDF</button></div><p id="poolInfo">Độ khó ước lượng theo độ dài văn bản và dạng câu hỏi. Phản xạ nghe dùng giọng của thiết bị.</p>')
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
   return {p:k===4?'Chọn nghĩa của từ vừa nghe':w.vi,listenVi:w.vi,listen:k===4?w.en:'',reflex:k===4,a,o:desk.shuffle([a,...dist]),e:w.example,course:c,skill:k===4?'Nghe':'Từ vựng',w}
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
  const identity=q=>JSON.stringify([q.course,q.p,q.a,q.listen||'',q.body||''])
  const missed=new Set(Object.values(this.data.quickErrors||{}).map(x=>identity(x.item)))
  if(!level)selected.sort((a,b)=>Number(missed.has(identity(b)))-Number(missed.has(identity(a))))
  const qs=selected.slice(0,n)
  if(qs.length<n){el('poolInfo').textContent='Kho này có '+qs.length+' câu. Hãy giảm số câu hoặc chọn kỹ năng khác.';return}
  const title=names[c]+' · '+el('practiceType').value+' · '+n+' câu'
  if(print)return this.print(title,qs.map((q,j)=>[j+1,q.body,q.p,...q.o].filter(Boolean).join('\n')).concat(['ĐÁP ÁN VÀ LỜI THOẠI'],qs.map((q,j)=>(j+1)+'. '+q.a+' · '+(q.listen||q.e))))
  if(el("practiceFeedback").selectedIndex)for(const q of qs)q.deferFeedback=true
  desk.quiz(qs,sec,title)
 },
 targetSummary(c){
  if(!c)return ''
  const toe=c===1,d=this.data
  const targets=scoreBands.map((b,i)=>({i,b})).filter(x=>!!x.b.toe===toe)
  const target=targets.find(x=>x.i===d.bandGoals?.[c])
  const attempts=(d.results||[]).filter(r=>tests[r.i]&&!tests[r.i].remix&&!r.repeat&&isToe(r.i)===toe).slice(0,5)
  let range='Hoàn thành ít nhất 3 đề gốc khác nhau để xem khoảng kết quả gần đây.'
  if(attempts.length>=3){
   const span=a=>Math.min(...a)+'–'+Math.max(...a)
   const scores=attempts.map(x=>x.v)
   range='Trong '+attempts.length+' đề gốc gần nhất, '+(toe?'chỉ số luyện tập '+span(scores.map(v=>v.reduce((sum,x)=>sum+5+5*Math.round(.98*x),0)))+'/990 (nội suy tuyến tính).':scores[0].map((_,i)=>(i?'Đọc ':'Nghe ')+span(scores.map(v=>v[i]))+'/40').join(' · ')+'.')+' Đây là khoảng kết quả đã ghi nhận, không phải dự đoán điểm thi chính thức.'
  }
  return '<details class="panel"><summary>Mục tiêu '+safe(target?.b.name||names[c])+'</summary><label>Mốc luyện tập<select id="scoreGoal"><option value="">Chưa chọn</option>'+targets.map(x=>'<option value="'+x.i+'" '+(target===x?'selected':'')+'>'+safe(x.b.name)+'</option>').join('')+'</select></label><label>Ngày thi<input id="goalDate" type="date" value="'+safe(d.date||'')+'"></label><button onclick="studyHub.setGoal('+c+')">Lưu mục tiêu</button><p>'+range+'</p>'+(target?'<button onclick="desk.dialog.close();lab(\'scores\','+target.i+')">Luyện theo mốc '+safe(target.b.name)+'</button>':'')+'</details>'
 },
 setGoal(c){
  const value=el('scoreGoal').value
  const goals=this.data.bandGoals??={}
  if(value==='')delete goals[c]
  else goals[c]=Number(value)
  this.data.date=el('goalDate').value
  delete (this.data.challenge??={})[dayKey()+'-'+c]
  desk.save()
  this.daily(c)
 },
 daily(c=this.data.course||0){
  const d=this.data
  d.course=c
  const day=dayKey(),miss=Object.values(d.quickErrors||{}).filter(r=>r.item.course===c).sort((a,b)=>b.count-a.count)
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
  const recent=Array.from({length:7},(_,i)=>d.practiceDays?.[dayKey(-i)]?.courses?.[c]).filter(Boolean)
  const attempts=recent.reduce((n,x)=>n+x.total,0)
  const pace=attempts?Math.max(5,recent.reduce((n,x)=>n+x.time,0)/attempts):0
  const limit=days>=0&&days<=7?15:10
  const n=pace?Math.min(limit,Math.max(5,Math.floor(900/pace))):limit
  const pool=this.pool(c,type)
  const accuracy=weak?1-weak[1][1]/weak[1][0]:0.6
  const ranked=pool.sort((a,b)=>(a.body||a.listen||a.p).length-(b.body||b.listen||b.p).length)
  const cap=Math.max(n,Math.ceil(pool.length*.6))
  const rows=pool.length<n?[...pool,...this.pool(c,2)]:accuracy<.5?ranked.slice(0,cap):accuracy>.8?ranked.slice(-cap):ranked
  const rank=q=>[...day+q.p+q.a].reduce((n,s)=>(n*31+s.charCodeAt(0))>>>0,11)
  const risk=new Set(due.map(w=>w.key))
  rows.sort((a,b)=>Number(risk.has(b.w?.key))-Number(risk.has(a.w?.key))||rank(a)-rank(b))
  this.dailyQs=[...new Map([...miss.slice(0,4).map(x=>x.item),...rows].map(q=>[upgrade.identity({...q},'Ôn hằng ngày'),q])).values()].slice(0,n)
  const dateKey=day+'-'+c
  const cache=d.challenge??={}
  for(const k of Object.keys(cache))if(!k.startsWith(day))delete cache[k]
  cache[dateKey]??=this.dailyQs.map(({w,...q})=>({...q,card:w?.key}))
  this.dailyQs=cache[dateKey].map(q=>({...q,deferFeedback:false,w:q.card==null?undefined:deck.find(w=>w.key===q.card)}))
  this.dailyTitle=names[c]+' · '+day
  const estimate=attempts>=5?'Khoảng '+Math.ceil(pace*this.dailyQs.length/60)+' phút theo tốc độ 7 ngày qua. ':''
  const today=d.practiceDays?.[day]?.courses?.[c]
  const summary=today?'Hôm nay bạn đã trả lời đúng '+today.correct+'/'+today.total+' lượt luyện nhanh trong khóa này. ':''
  desk.modal('Thử thách hôm nay','<div class="filters">'+names.map((t,j)=>'<button class="'+(j===c?'active':'')+'" onclick="studyHub.daily('+j+')">'+t+'</button>').join('')+'</div><p>'+safe(weak?.[0]||'Từ vựng')+' · '+due.length+' thẻ đến hạn trước ngày kia · '+miss.length+' lỗi luyện nhanh</p><p>'+(days>=0?'Còn '+days+' ngày đến kỳ thi. ':'')+summary+estimate+'Ưu tiên câu sai và kỹ năng yếu. Khi đủ dữ liệu, số câu được điều chỉnh theo tốc độ làm bài, tối đa 10 câu hoặc 15 câu trong tuần cuối.</p>'+this.targetSummary(c)+'<div class="filters"><button onclick="desk.quiz(studyHub.dailyQs,0,studyHub.dailyTitle)">Luyện '+this.dailyQs.length+' câu</button><button onclick="lab(\'plan\')">Lịch học</button></div>')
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
  action('Lưu từ / cụm',()=>{
   const match=phraseUnits.flatMap(u=>u.words).find(w=>norm(w.en)===norm(txt))
   if(match)return desk.modal('Lưu vào sổ tay',this.phraseRow(match))
   const known=deck.find(w=>norm(w.en)===norm(txt))
   const vi=prompt('Nghĩa tiếng Việt của “'+txt+'”',known?.vi||'')
   if(vi?.trim())this.keep([[txt,vi.trim()]])
  })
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
  <details><summary>Nhập từ, xuất CSV, Anki hoặc in</summary><div class="filters"><button onclick="studyHub.printNotes()">In / PDF</button><button onclick="studyHub.exportWords()">Xuất CSV</button><button onclick="studyHub.exportAnki()">Xuất Anki (.txt)</button></div><label>Nhập TXT, CSV hoặc XLSX · hai cột Anh và Việt, trang tính đầu<input type="file" accept=".txt,.csv,.tsv,.xlsx" onchange="studyHub.importWords(this.files[0])"></label></details><div id="importResult" role="status"></div>
  <div id="bookList"></div><button id="bookMore">Xem thêm</button>`+'<h3>Đoạn đã lưu</h3>'+(d.excerpts||[]).map((x,j)=>'<section class="panel"><b>'+safe(x.text)+'</b><p>'+safe(x.note)+'</p><button class="link" onclick="desk.open(desk.data.excerpts['+j+'])">Về bài</button> <button class="link" onclick="studyHub.removeClip('+j+')">Xóa</button></section>').join('')+this.quizNotesHTML()+'<h3>Ghi chú bài học</h3>'+Object.values(d.notes||{}).map(t=>'<p>'+safe(t)+'</p>').join(''))
  this.notebookList()
 },
 quizNotesHTML(){
  const rows=Object.entries(this.data.quizNotes||{})
  if(!rows.length)return ''
  return '<h3>Ghi chú câu hỏi</h3>'+rows.map(([k,v],i)=>'<details><summary>'+safe(k)+'</summary><p>'+safe(v)+'</p><button onclick="studyHub.deleteNote('+i+')">Xóa ghi chú</button></details>').join('')
 },
 deleteNote(i){
  const key=Object.keys(this.data.quizNotes)[i]
  if(key&&confirm('Xóa ghi chú này?')){delete this.data.quizNotes[key];desk.save();this.notes()}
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
 exportAnki(){
  const words=this.savedWords()
  if(!words.length){el('importResult').textContent='Hãy lưu ít nhất một từ trước khi xuất.';return}
  const field=x=>String(x||'').replace(/[\r\n\t]+/g,' ').trim()
  const lines=words.map(w=>field(w.en)+'\t'+[w.vi,w.s,w.translation].filter(Boolean).map(field).join(' · '))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['#separator:tab\n#html:false\n'+lines.join('\n')],{type:'text/plain;charset=utf-8'}))
  a.download='lingo-anki.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  el('importResult').textContent='Trong Anki, chọn Nhập tệp và dùng hai cột Mặt trước và Mặt sau, phân cách bằng tab.'
 },
 exportWords(){
  const esc=x=>'"'+x.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+this.savedWords().map(w=>esc(w.en)+','+esc(w.vi)).join('\r\n')],{type:'text/csv'}))
  a.download='lingo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },
 printNotes(){
  this.print('Sổ tay Lingo',[...this.savedWords().map(w=>w.en+' — '+w.vi),...Object.values(this.data.notes||{}),...Object.entries(this.data.quizNotes||{}).map(([k,v])=>k+" — "+v),...(this.data.excerpts||[]).map(x=>x.text+' — '+x.note),...Object.keys(learning.errors).map(k=>{try{return describeError(k)?.prompt}catch{return ''}}).filter(Boolean)])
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
  desk.dialog?.close()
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
  desk.quiz(t.words.slice(4).map((w,j)=>({p:j===0?w.frame.replace('~','___'):j===1?'Nghe và chép lại câu':j===2?'Viết lại theo mẫu '+w.frame.replace('~','___'):desk.shuffle(w.example.split(' ')).join(' / '),a:j?w.example:w.en,o:[],course:t.course,body:j===1?'':w.translation,listenVi:w.translation,listen:j===1?w.example:'',full:true,skill:j===1?'Nghe':'Viết',e:t.tip+' · '+w.translation})),0,'Vận dụng '+(i+1)+' · '+t.title)
 },
 frames(){
  const rows=patternTopics.map(t=>({t,w:t.words[0]}))
  desk.modal('900 mẫu câu mở rộng','<input id="frameQ" placeholder="Tìm theo mẫu, từ hoặc nghĩa"><div id="moreFrames"></div>')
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
The initiative, it transpired, had been relieved chiefly of its unpopular name.|Hóa ra điều chủ yếu mà sáng kiến này trút bỏ được là cái tên không được lòng dân.
A1|A new bus stop|Bản tin mô phỏng · Đi lại|Where can people catch the bus today?|By the park|Outside the school|At the market|Câu 2 nói xe dừng cạnh công viên hôm nay. Trường là điểm dừng cũ, còn chợ là điểm đến.
The bus to the market usually stops outside the school.|Xe buýt đi chợ thường dừng trước cổng trường.
Today it stops by the park.|Hôm nay xe dừng cạnh công viên.
Workers are fixing the road near the school.|Công nhân đang sửa đường gần trường.
A1|A home for Pip|Bản tin mô phỏng · Thú cưng|Who has Pip now?|A family near the river|A shop owner|A teacher|Câu cuối cho biết gia đình sống gần sông đã đón Pip về. Chủ cửa hàng chỉ tìm thấy chú chó. Bài không nhắc đến giáo viên.
A shop owner found a small dog on Friday.|Hôm thứ Sáu, một chủ cửa hàng tìm thấy một chú chó nhỏ.
The name on the dog's collar was Pip.|Tên ghi trên vòng cổ của chú chó là Pip.
On Sunday a family near the river took Pip home.|Chủ nhật, một gia đình sống gần sông đã đón Pip về nhà.
A2|Books on wheels|Bản tin mô phỏng · Thư viện|Why is the van visiting the village?|The library is closed for repairs|The school needs a new van|The village has no books|Câu đầu nêu lý do thư viện tạm đóng cửa. Trường chỉ là nơi xe đỗ. Không có thông tin làng thiếu sách.
The village library is closed while builders repair its roof.|Thư viện làng đang đóng cửa để thợ sửa mái.
Until it opens again, a van full of books will park outside the school every Wednesday.|Trong thời gian chờ thư viện mở lại, thứ Tư hằng tuần sẽ có một chiếc xe chở đầy sách đỗ trước trường.
Readers can return books there too.|Bạn đọc cũng có thể trả sách tại đó.
A2|A quieter morning|Bản tin mô phỏng · Mua sắm|What will be different during the first hour?|There will be no music|The shop will open later|Shoppers will get a discount|Câu 2 nói cửa hàng tắt nhạc trong giờ đầu. Câu 3 loại cả thay đổi giờ mở cửa và giảm giá.
Some shoppers told the manager that the music was too loud.|Một số khách hàng phàn nàn với quản lý rằng nhạc quá to.
From Monday the store will turn off the music for the first hour of each day.|Từ thứ Hai, cửa hàng sẽ tắt nhạc trong giờ đầu tiên mỗi ngày.
Prices and opening hours will stay the same.|Giá bán và giờ mở cửa vẫn như cũ.
B1|A shorter queue|Bản tin mô phỏng · Dịch vụ|What made the lunch queue shorter?|Students ordered before noon|The school hired more cooks|The café served fewer lunches|Câu 1 và 2 nối việc đặt món trước với thay đổi ở quầy. Câu 3 xác nhận số đầu bếp và suất ăn không đổi.
Students at Hill Street School can now order lunch during the morning break.|Học sinh trường Hill Street giờ có thể đặt bữa trưa trong giờ nghỉ buổi sáng.
At noon they simply give their names and pick up their meals.|Đến trưa các em chỉ cần đọc tên rồi nhận phần ăn.
The queue has shrunk even though the same three cooks still serve 200 meals a day.|Hàng chờ đã ngắn đi dù vẫn là ba đầu bếp ấy phục vụ 200 suất mỗi ngày.
B1|The second show|Bản tin mô phỏng · Sự kiện|What should Friday ticket holders do if they want to attend on Saturday?|Exchange their tickets|Buy a second ticket|Use the same ticket without notice|Câu cuối yêu cầu đổi vé miễn phí. Không cần mua thêm nhưng cũng không thể tự dùng vé cũ vào ngày khác.
Tickets for Friday's concert sold out within an hour.|Vé buổi hòa nhạc tối thứ Sáu bán hết trong vòng một giờ.
The band has agreed to play again on Saturday afternoon.|Ban nhạc đã đồng ý diễn thêm vào chiều thứ Bảy.
Anyone wishing to switch dates must exchange their ticket at the box office at no extra cost.|Ai muốn đổi ngày phải đổi vé tại phòng vé và không phải trả thêm phí.
B2|The last delivery|Bản tin mô phỏng · Kho vận|Why did the depot introduce evening deliveries?|To reach customers after work|To lower drivers' wages|To replace weekend routes|Câu 1 chỉ ra khách vắng nhà trong giờ làm. Câu 2 mô tả ca tối. Ca tối được trả thêm và lịch cuối tuần giữ nguyên theo câu 3.
Nearly a third of the depot's failed deliveries involved customers who were still at work.|Gần một phần ba số lần giao hàng không thành công của kho là do khách vẫn đang đi làm.
A trial now allows those customers to request a slot between six and nine in the evening.|Trong đợt thử nghiệm, những khách này có thể yêu cầu giao hàng từ sáu đến chín giờ tối.
Drivers receive a shift premium, and weekend routes remain unchanged.|Tài xế được hưởng phụ cấp ca tối và các tuyến cuối tuần vẫn được giữ nguyên.
B2|The refill experiment|Bản tin mô phỏng · Môi trường|What does the comparison suggest?|Convenience mattered more than the discount in this trial|Customers wanted larger bottles|Refills were less popular near the entrance|Câu 1 và 2 so sánh cùng mức giảm giá nhưng khác vị trí. Lượt dùng tăng khi trạm dễ tiếp cận hơn. Bài không đề cập dung tích chai.
A discount persuaded few shoppers to use the refill station at the back of the supermarket.|Dù được giảm giá, ít khách chịu dùng trạm chiết rót ở cuối siêu thị.
When staff moved it to the entrance, daily use doubled without any change in price.|Khi nhân viên chuyển trạm ra cửa vào, số lượt dùng mỗi ngày tăng gấp đôi dù giá không đổi.
The retailer will test the new layout at two more branches.|Nhà bán lẻ sẽ thử cách bố trí mới tại hai chi nhánh nữa.
C1|The missing passengers|Bản tin mô phỏng · Giao thông|What explains the apparent drop in ridership?|A change in how journeys were counted|A reduction in train frequency|An increase in fares|Theo câu 2, vé tháng không còn được tính ở cổng. Câu 3 cho thấy sai lệch biến mất khi bổ sung dữ liệu. Giá vé và tần suất tàu không được nêu.
A sharp decline in recorded journeys prompted calls to reconsider the new rail timetable.|Số lượt đi được ghi nhận giảm mạnh khiến nhiều người kêu gọi xem xét lại lịch tàu mới.
An audit revealed that the replacement barriers no longer logged monthly pass holders.|Kết quả kiểm tra cho thấy cổng soát vé mới không còn ghi nhận người dùng vé tháng.
Once those journeys were reinstated, the supposed decline disappeared.|Khi các lượt đi đó được tính lại, mức sụt giảm tưởng như có thật đã biến mất.
C1|Where the grants went|Bản tin mô phỏng · Chính sách|Which barrier remained after the reform?|Applicants needed money upfront|Applicants had to submit longer forms|Small venues were formally excluded|Câu 2 nêu điều kiện hoàn tiền sau khi thanh toán. Câu 1 loại phương án biểu mẫu dài hơn. Thiếu tiền ứng trước khác với bị loại theo quy định.
Simplifying the application form did little to diversify the arts fund's recipients.|Việc đơn giản hóa mẫu đơn hầu như không giúp mở rộng thành phần người nhận tài trợ nghệ thuật.
The fund still reimbursed expenses only after applicants had paid their suppliers.|Quỹ vẫn chỉ hoàn chi phí sau khi người nộp đơn đã thanh toán cho nhà cung cấp.
Small venues without cash reserves therefore remained at a disadvantage.|Vì vậy, các địa điểm biểu diễn nhỏ không có tiền dự phòng vẫn gặp bất lợi.
C2|An elusive saving|Bản tin mô phỏng · Kinh tế|What does the writer question?|Whether the reported saving represents a net gain|Whether the office moved|Whether rent was paid on time|Câu cuối đối chiếu khoản tiết kiệm của một đơn vị với chi phí toàn hệ thống. Việc chuyển văn phòng là dữ kiện và bài không bàn hạn trả tiền.
Moving the licensing office to the outskirts halved its rent, a figure prominently displayed in the annual report.|Việc chuyển văn phòng cấp phép ra ngoại ô giúp giảm một nửa tiền thuê, con số được nêu bật trong báo cáo thường niên.
Less conspicuous was the shuttle service that another department had been obliged to commission.|Ít được chú ý hơn là dịch vụ xe đưa đón mà một phòng ban khác buộc phải thuê.
What passed for thrift in one ledger barely registered as a saving when the accounts were consolidated.|Khoản tưởng là tiết kiệm trong sổ sách của một đơn vị hầu như không còn đáng kể khi hợp nhất các tài khoản.
C2|A selective archive|Bản tin mô phỏng · Văn hóa|What is the central caution?|Surviving records may distort the picture of public opinion|Every letter was anonymous|The editors deliberately altered the letters|Câu 2 chỉ ra thư phản đối có khả năng được lưu cao hơn. Đây là thiên lệch lưu trữ, chưa đủ để kết luận thư bị sửa hoặc người gửi đều ẩn danh.
The newly digitised letters appear to show overwhelming opposition to the redevelopment scheme.|Những lá thư mới được số hóa dường như cho thấy sự phản đối áp đảo đối với kế hoạch tái thiết.
Complaints, however, were routinely filed, whereas endorsements were often discarded once acknowledged.|Tuy nhiên, thư khiếu nại thường được lưu hồ sơ, còn thư ủng hộ hay bị bỏ đi sau khi đã có hồi âm.
The imbalance may tell us as much about clerical practice as about the mood of the town.|Sự chênh lệch ấy có thể phản ánh cách lưu hồ sơ chẳng kém gì tâm trạng của người dân thị trấn.`.split('\n').reduce((a,line,i)=>{
 const parts=line.split('|')
 if(i%4===0)a.push({meta:parts,lines:[]})
 else a.at(-1).lines.push(parts)
 return a
},[])

Object.assign(studyHub,{
 library(news=false){
  desk.modal('Đọc song ngữ A1–C2','<div class="filters"><button aria-pressed="'+!news+'" onclick="studyHub.library()">Tất cả</button><button aria-pressed="'+news+'" onclick="studyHub.library(true)">Bản tin mô phỏng</button></div><p>Cấp độ gợi ý · Nghe từng câu, tự dịch rồi đối chiếu.</p>'+this.readings.map(({meta:[level,title,field]},i)=>news&&!field.startsWith('Bản tin')?'':'<button class="item" onclick="studyHub.reading('+i+')">'+level+' · '+title+'<small>'+field+'</small></button>').join(''))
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
// One context per action within a topic. # allows Vietnamese object placement to differ.
const objectScenes=`Can I ~ while you're in the shower?|Trong lúc bạn tắm mình ~ được không?
I have just enough time to ~ before the taxi comes.|Mình còn vừa đủ thời gian để ~ trước khi taxi đến.
I usually ~ on Sunday evenings.|Mình thường ~ vào tối Chủ nhật.
I meant to ~ after my shift.|Mình định ~ sau ca làm.
How should I ~ for the soup?|Nấu súp thì mình nên ~ thế nào?
Let me ~ while the oven heats up.|Để mình ~ trong lúc chờ lò nóng.
Do you want me to ~ for the salad?|Bạn muốn mình ~ để làm món trộn không?
The recipe says to ~ first.|Công thức bảo phải ~ trước.
We still have to ~ in the spare room.|Mình vẫn phải ~ trong phòng dành cho khách.
Can we ~ without scratching the floor?|Mình có thể ~ mà không làm xước sàn không?
I might ask my brother to ~.|Có lẽ mình sẽ nhờ anh trai ~.
We'll have to ~ before winter.|Mình sẽ phải ~ trước mùa đông.
I should ~ before we go to the park.|Mình nên ~ trước khi ra công viên.
I didn't have time to ~ this morning.|Sáng nay mình không kịp ~.
I need to ~ before our next camping trip.|Mình cần ~ trước chuyến cắm trại tới.
Give me a second to ~.|Chờ mình một chút để mình ~.
I usually ~ after work on Fridays.|Tan làm thứ Sáu mình thường ~.
I'll ~ once the rain stops.|Tạnh mưa rồi mình sẽ ~.
I might ~ on my way back from school.|Trên đường đi học về có thể mình sẽ ~.
I'd like to ~ before lunch.|Mình muốn ~ trước bữa trưa.
Dad showed me how to ~.|Bố đã chỉ mình cách ~.
Could you help me ~ after breakfast?|Ăn sáng xong bạn giúp mình ~ nhé?
I'm going to ~ before it gets dark.|Mình định ~ trước lúc trời tối.
We'll ~ together this afternoon.|Chiều nay chúng ta sẽ cùng ~.
I'll have just enough time to ~ before lunch.|Mình có vừa đủ thời gian để ~ trước bữa trưa.
I was hoping to ~ this evening.|Mình đang mong tối nay có dịp ~.
We could ~ after the welcome ceremony.|Sau lễ chào mừng chúng ta có thể ~.
I've been asked to ~ before the match.|Mình được nhờ ~ trước trận đấu.
I'd love to ~ at the new café.|Mình rất muốn ~ tại quán cà phê mới mở.
I stopped to ~ on the way to class.|Trên đường đến lớp mình dừng lại để ~.
Let's ~ for the whole table.|Mình ~ cho cả bàn nhé.
Why don't we ~ instead?|Hay là mình ~ thay vào đó?
I'd like to ~ this summer.|Mùa hè này mình muốn ~.
I was thinking I could ~ next weekend.|Mình đang nghĩ cuối tuần tới có thể ~.
We could ~ during the holidays.|Mình có thể ~ trong kỳ nghỉ.
I might ~ if I get Friday off.|Nếu được nghỉ thứ Sáu, có thể mình sẽ ~.
I sometimes ~ before going to the market.|Đôi khi mình ~ trước khi đi chợ.
Our teacher asked us to ~ in English.|Thầy giáo yêu cầu chúng mình ~ bằng tiếng Anh.
I've got until Friday to ~.|Chậm nhất là thứ Sáu mình phải ~.
I'd prefer to ~ in private.|Mình muốn ~ ở chỗ riêng tư hơn.
The children are ready to ~.|Bọn trẻ đã sẵn sàng ~.
Would you like to ~ before the parade?|Bạn có muốn ~ trước cuộc diễu hành không?
The orchestra is going to ~ at rehearsal.|Dàn nhạc sẽ ~ trong buổi tập.
We decided to ~ after dinner.|Chúng mình quyết định ~ sau bữa tối.
The hotel staff can help you ~.|Nhân viên khách sạn có thể giúp bạn ~.
Is this a good time to ~?|Giờ có phải lúc thích hợp để ~ không?
We used the hotel Wi-Fi to ~.|Chúng tôi dùng Wi-Fi khách sạn để ~.
I can help you ~ in the old quarter.|Mình có thể giúp bạn ~ ở khu phố cổ.
Dad asked me to ~ for him.|Bố nhờ mình ~ hộ bố.
I came in to ~ for my aunt.|Mình ghé vào để ~ giúp dì.
Can I ~ here at the counter?|Mình có thể ~ ngay tại quầy này không?
I had to ~ on my lunch break.|Mình phải ~ trong giờ nghỉ trưa.
Can I ~ without losing my clips?|Mình có thể ~ mà không mất các đoạn phim không?
Could you show me how to ~ on this phone?|Bạn chỉ mình cách ~ trên điện thoại này nhé?
I was able to ~ without losing any photos.|Mình đã ~ mà không mất tấm ảnh nào.
My sister helped me ~ last night.|Tối qua chị mình giúp mình ~.
It's my turn to ~ at the shelter.|Hôm nay đến lượt mình ~ ở trạm cứu hộ.
I'd better ~ while it's still light.|Mình nên ~ khi trời vẫn sáng.
The stable owner said we could ~.|Chủ chuồng ngựa bảo chúng mình được phép ~.
Ask an adult to help you ~.|Hãy nhờ người lớn giúp em ~.
We've got five minutes to ~ before art class.|Mình có năm phút để ~ trước giờ mỹ thuật.
The teacher asked Linh to ~.|Cô giáo nhờ Linh ~.
Can we ~ before the maths lesson?|Mình ~ trước giờ toán được không?
We need someone to ~ for the class.|Lớp mình cần một người ~ giúp cả lớp.
Who will ~ for next quarter?|Ai sẽ ~ cho quý tới?
We've brought in a consultant to ~.|Chúng tôi đã mời chuyên gia tư vấn ~.
I have until Friday to ~.|Tôi có hạn đến thứ Sáu để ~.
The finance committee meets tomorrow to ~.|Ngày mai ủy ban tài chính sẽ họp để ~.
We've invited the new director to help us ~.|Chúng tôi đã mời giám đốc mới hỗ trợ ~.
It may be necessary to ~ at short notice.|Có thể chúng ta sẽ phải ~ dù chỉ kịp báo trước ít lâu.
The organisers have yet to decide whether to ~.|Ban tổ chức vẫn chưa quyết định có nên ~ hay không.
Did you get permission to ~?|Bạn đã được phép ~ chưa?
Our logistics partner will ~ for the trade fair.|Đối tác hậu cần sẽ ~ cho hội chợ thương mại.
The hospital has a special team to ~.|Bệnh viện có một đội chuyên ~.
How long will it take your team to ~?|Nhóm của bạn sẽ mất bao lâu để ~?
We're waiting for clearance to ~.|Chúng tôi đang chờ được phép ~.
The language school plans to ~ in August.|Trường ngoại ngữ dự định ~ vào tháng Tám.
The garage needs someone to ~.|Xưởng sửa xe cần người ~.
Can your agency ~ at short notice?|Công ty bạn có thể ~ khi được báo gấp không?
The store manager will personally ~.|Quản lý cửa hàng sẽ đích thân ~.
Before we sign, I'd like to ~.|Trước khi ký tôi muốn ~.
Has anyone tried to ~ about the delay?|Đã có ai thử ~ về việc chậm trễ chưa?
Would you prefer to ~ yourself?|Bạn có muốn tự mình ~ không?
The chair asked me to ~ this afternoon.|Chủ tọa bảo tôi ~ chiều nay.
Use your booking number to ~.|Hãy dùng mã đặt chỗ để ~.
I'll ask the front desk to ~.|Tôi sẽ nhờ lễ tân ~.
Only the group leader can ~.|Chỉ trưởng đoàn mới có thể ~.
It's still possible to ~ online.|Hiện vẫn có thể ~ trực tuyến.
Please ask HR to ~ today.|Vui lòng nhờ phòng nhân sự ~ trong hôm nay.
You can use the kiosk to ~.|Bạn có thể dùng máy tự phục vụ để ~.
We must ~ before the shipment leaves.|Chúng ta phải ~ trước khi lô hàng rời kho.
The client has requested that we ~.|Khách hàng đã đề nghị chúng tôi ~.
The board will decide whether to ~ abroad.|Hội đồng sẽ quyết định có nên ~ ở nước ngoài không.
Several local firms have offered to ~.|Một số doanh nghiệp địa phương ngỏ ý ~.
We are looking for a partner to ~.|Chúng tôi đang tìm đối tác để ~.
The retailer hired consultants to ~.|Nhà bán lẻ đã thuê chuyên gia tư vấn ~.
You need training to ~ safely.|Bạn cần được đào tạo để ~ an toàn.
A technician will be here at ten to ~.|Kỹ thuật viên sẽ đến lúc mười giờ để ~.
Do we have to ~ today?|Hôm nay chúng ta có nhất thiết phải ~ không?
The maintenance crew will ~ this weekend.|Đội bảo trì sẽ ~ cuối tuần này.
Management is under pressure to ~.|Ban lãnh đạo đang chịu sức ép phải ~.
The committee plans to ~ in September.|Ủy ban dự định ~ vào tháng Chín.
Who has the authority to ~?|Ai có thẩm quyền ~?
The university has decided to ~.|Trường đại học đã quyết định ~.
Our analysts ~ every six months.|Các chuyên viên phân tích của chúng tôi ~ sáu tháng một lần.
The system can ~ by factory.|Hệ thống có thể ~ theo từng nhà máy.
The association plans to ~ each year.|Hiệp hội dự kiến ~ mỗi năm.
Hotels in the region ~ every month.|Các khách sạn trong vùng ~ hằng tháng.
Did you remember to ~ for Saturday?|Bạn đã nhớ ~ cho thứ Bảy chưa?
Our travel desk can ~ on your behalf.|Bộ phận công tác có thể thay bạn ~.
Is there a way to ~ online?|Có cách nào để ~ trực tuyến không?
I need the reference number to ~.|Tôi cần mã tham chiếu để ~.
Could your team ~ before the opening session?|Nhóm bạn có thể ~ trước phiên khai mạc không?
I'll need another day to ~.|Tôi cần thêm một ngày để ~.
The marketing department will ~ this week.|Phòng tiếp thị sẽ ~ trong tuần này.
Who was supposed to ~ before the drill?|Ai được giao ~ trước buổi diễn tập?
We have a new procedure to ~.|Chúng tôi có quy trình mới để ~.
Can I use the app to ~?|Tôi dùng ứng dụng để ~ được không?
The handbook explains how to ~.|Sổ tay hướng dẫn cách ~.
It only takes a moment to ~ online.|Chỉ mất một lát để ~ trực tuyến.
The manufacturer intends to ~ next year.|Nhà sản xuất có ý định ~ vào năm tới.
Should we ~ before the holiday season?|Chúng ta có nên ~ trước mùa lễ hội không?
The company has signed an agreement to ~.|Công ty đã ký thỏa thuận để ~.
There are no immediate plans to ~.|Trước mắt chưa có kế hoạch ~.
The café manager asked me to ~.|Quản lý quán cà phê nhờ tôi ~.
Which supplier should I contact to ~?|Tôi nên liên hệ nhà cung cấp nào để ~?
The purchasing department will ~ for all branches.|Phòng thu mua sẽ ~ cho tất cả chi nhánh.
I'll show you how to ~ using our website.|Tôi sẽ chỉ bạn cách ~ trên trang web của chúng tôi.
We used census records to ~.|Chúng tôi dùng hồ sơ điều tra dân số để ~.
Planners use these figures to ~ in the region.|Các nhà quy hoạch dùng số liệu này để ~ trong vùng.
The study explains how to ~ for small populations.|Nghiên cứu giải thích cách ~ cho các nhóm dân số nhỏ.
Labour economists often ~ at the district level.|Các nhà kinh tế lao động thường ~ ở cấp huyện.
Can current models help us ~?|Các mô hình hiện tại có giúp chúng ta ~ không?
The study combines several data sources to ~.|Nghiên cứu kết hợp nhiều nguồn dữ liệu để ~.
Farmers and scientists work together to ~.|Nông dân và các nhà khoa học hợp tác để ~.
Ecologists use these maps to ~.|Các nhà sinh thái học dùng những bản đồ này để ~.
The museum employs specialists to ~.|Bảo tàng thuê chuyên gia để ~.
Weather stations follow a common protocol to ~.|Các trạm thời tiết tuân theo một quy trình chung để ~.
Biologists use specialised software to ~.|Các nhà sinh học dùng phần mềm chuyên dụng để ~.
The new database lets users ~ by location.|Cơ sở dữ liệu mới cho phép người dùng ~ theo địa điểm.
City officials sometimes ~ when drawing up budgets.|Chính quyền thành phố đôi khi ~ khi lập ngân sách.
The debate centres on whether the council should ~.|Tranh luận xoay quanh việc hội đồng có nên ~ hay không.
The mayor was criticised for failing to ~.|Thị trưởng bị chỉ trích vì không ~.
How often do city councils ~?|Các hội đồng thành phố có thường xuyên ~ không?
These figures help officials ~ in rural areas.|Những số liệu này giúp cán bộ ~ ở nông thôn.
Employers sometimes ~ at work.|Người sử dụng lao động đôi khi ~ tại nơi làm việc.
Public health campaigns sometimes ~ among teenagers.|Đôi khi các chiến dịch y tế công cộng ~ ở thanh thiếu niên.
The report explains why governments ~.|Báo cáo giải thích vì sao các chính phủ ~.
The experiment was designed to ~ in online classes.|Thí nghiệm được thiết kế để ~ trong các lớp trực tuyến.
Can weekly quizzes help teachers ~?|Các bài kiểm tra hằng tuần có thể giúp giáo viên ~ không?
Schools use group activities to ~.|Các trường dùng hoạt động nhóm để ~.
The software was developed to ~ in language classes.|Phần mềm được phát triển để ~ trong giờ học ngoại ngữ.
During nesting season, volunteers help ~.|Vào mùa làm tổ, tình nguyện viên giúp ~.
Local councils work with ecologists to ~.|Hội đồng địa phương hợp tác với các nhà sinh thái học để ~.
Divers have joined the effort to ~.|Các thợ lặn đã tham gia nỗ lực ~.
The new partnership aims to ~ in the uplands.|Quan hệ hợp tác mới hướng tới việc ~ ở vùng cao.
The report considers how trade policy can ~.|Báo cáo xem xét cách chính sách thương mại có thể ~.
Policy advisers need to understand how to ~.|Các cố vấn chính sách cần hiểu cách ~.
The paper examines the role of banks in efforts to ~.|Bài báo xem xét vai trò của ngân hàng trong các nỗ lực ~.
The study looks at how tax rules can ~.|Nghiên cứu xem xét cách các quy định về thuế có thể ~.
Voters asked their representatives to ~.|Cử tri đề nghị đại biểu của mình ~.
The decision to ~ sparked a public debate.|Quyết định ~ đã làm dấy lên tranh luận trong công chúng.
The new administration has pledged to ~.|Chính quyền mới cam kết ~.
Several parties have announced plans to ~.|Một số đảng đã công bố kế hoạch ~.
The researchers drew on interviews with staff to ~.|Các nhà nghiên cứu dựa vào phỏng vấn nhân viên để ~.
Teachers were asked to ~ towards homework.|Giáo viên được đề nghị ~ đối với bài tập về nhà.
Journalists can use survey findings to ~.|Nhà báo có thể dùng kết quả khảo sát để ~.
The exhibition invites visitors to ~ through the lens of art.|Triển lãm mời người xem ~ qua lăng kính nghệ thuật.
The government is considering whether to ~.|Chính phủ đang cân nhắc có nên ~ không.
The report recommends that coastal regions ~.|Báo cáo khuyến nghị các vùng ven biển ~.
City officials want to ~ on public buildings.|Chính quyền thành phố muốn ~ trên các tòa nhà công cộng.
The country is reviewing its plans to ~.|Quốc gia này đang xem xét lại kế hoạch ~.
The research centre works with designers to ~.|Trung tâm nghiên cứu hợp tác với các nhà thiết kế để ~.
Streaming services employ specialists to ~.|Các dịch vụ phát trực tuyến thuê chuyên gia để ~.
The course teaches engineers how to ~.|Khóa học hướng dẫn kỹ sư cách ~.
The team worked with journalists to ~.|Nhóm đã hợp tác với các nhà báo để ~.
Industrial sites must have a plan to ~.|Các cơ sở công nghiệp phải có kế hoạch ~.
The city has introduced a scheme to ~ during droughts.|Thành phố đã triển khai chương trình nhằm ~ trong các đợt hạn hán.
The guidelines describe how to ~ after heavy rain.|Hướng dẫn mô tả cách ~ sau mưa lớn.
Farmers and regulators disagree on how best to ~.|Nông dân và cơ quan quản lý bất đồng về cách tốt nhất để ~.
The reviewer asked the team to ~.|Người phản biện đề nghị nhóm ~.
Students were encouraged to ~ in class.|Sinh viên được khuyến khích ~ trong giờ học.
The authors use a footnote to ~.|Các tác giả dùng chú thích cuối trang để ~.
The minister was invited to ~ at the hearing.|Bộ trưởng được mời ~ tại phiên điều trần.
Researchers can easily ~ in small samples.|Với mẫu nhỏ, các nhà nghiên cứu có thể dễ dàng ~.
The committee used payroll records to ~.|Ủy ban dùng hồ sơ lương để ~.
The study was designed to ~ between rural and urban areas.|Nghiên cứu được thiết kế để ~ giữa nông thôn và thành thị.
The authors appear to ~ across industries.|Các tác giả dường như ~ giữa các ngành.
Schoolchildren helped ~ in their villages.|Học sinh đã giúp ~ ở làng mình.
The library invited volunteers to ~ from the last century.|Thư viện mời tình nguyện viên ~ từ thế kỷ trước.
Scholars work with local communities to ~.|Các học giả hợp tác với cộng đồng địa phương để ~.
The project brings generations together to ~.|Dự án kết nối nhiều thế hệ để cùng ~.`.split('\n').map(line=>line.split('|'))

const actionScenes=`I'd better ~ before that stain sets.|Mình nên ~ trước khi vết bẩn bám chặt.
I usually ~ while the fabric is still damp.|Mình thường ~ khi vải còn ẩm.
I like to ~ straight out of the dryer.|Mình thích ~ ngay khi lấy ra khỏi máy sấy.
Did I remember to ~ for the trip?|Mình đã nhớ ~ cho chuyến đi chưa nhỉ?
I need somewhere to ~.|Mình cần chỗ để treo #.
Could you show me how to ~?|Bạn chỉ mình cách ~ được không?
I'll ~ under cold running water.|Mình sẽ ~ dưới vòi nước lạnh.
Do I really have to ~ for this recipe?|Làm món này có nhất thiết phải ~ không?
Use the sharp knife to ~ as thinly as you can.|Dùng dao sắc thái # thành lát mỏng nhất có thể nhé.
Could you ~ while I get the bowl?|Bạn ~ trong lúc mình lấy bát được không?
Let's ~ before we add anything else.|Mình ~ trước khi cho thêm thứ khác nhé.
It's easier to ~ with the coarse side of the grater.|Dùng mặt lỗ to của bàn bào để ~ thì dễ hơn.
I'll ~ with a damp cloth.|Mình sẽ dùng khăn ẩm để ~.
It took two of us to ~.|Phải hai người bọn mình mới ~ được.
Don't forget to ~ before you go to the hardware shop.|Nhớ ~ trước khi ra cửa hàng dụng cụ nhé.
What colour should we ~?|Mình nên ~ màu gì nhỉ?
It might be cheaper to ~ than to pay for repairs.|Có khi ~ còn rẻ hơn sửa.
A neighbour offered to ~ for us.|Một người hàng xóm ngỏ ý ~ giúp nhà mình.
Can you help me ~? I left it here.|Bạn giúp mình ~ nhé? Mình nhớ là đã để ở đây.
What's the safest way to ~?|Vệ sinh # thế nào là an toàn nhất?
Should I ~ or leave it at home?|Mình nên ~ hay để ở nhà?
Could you ~ for a minute?|Bạn có thể trông # giúp mình một lát được không?
We had to ~, so we missed the bus.|Bọn mình phải ~ nên lỡ xe buýt.
Let me ~ before we go out.|Để mình ~ rồi mình đi nhé.
I ~ on my way to school.|Trên đường đi học mình thường ~.
It's still early. Let's ~.|Vẫn còn sớm. Mình ~ nhé.
I'll ~ at half past five.|Mình sẽ ~ lúc năm rưỡi.
Is it safe to ~ after dark?|Trời tối rồi thì ~ có an toàn không?
It's pouring. Let's ~.|Mưa to quá. Mình ~ nhé.
I can ~ on my way home.|Trên đường về mình có thể ~.
We should ~ before the sun gets too high.|Mình nên ~ trước khi nắng gắt.
Where should we ~ this year?|Năm nay mình nên ~ ở đâu?
When is the best time to ~?|Khi nào thì thích hợp nhất để ~?
I'd love to ~ in the morning light.|Mình rất muốn ~ dưới ánh nắng ban mai.
Let's ~ after last night's storm.|Sau trận bão đêm qua, mình đi ~ nhé.
We might need to ~ to a sunnier spot.|Có lẽ mình cần chuyển # đến chỗ nhiều nắng hơn.
I'll go downstairs to ~.|Mình sẽ xuống tầng dưới để ~.
I'm borrowing a van to ~ at the station.|Mình mượn xe lớn để ra ga đón #.
I should ~ and explain the change of plan.|Mình nên ~ để giải thích việc đổi kế hoạch.
We'd love to ~ to dinner on Sunday.|Bọn mình muốn ~ đến ăn tối Chủ nhật.
I'd like to ~ before we sit down.|Mình muốn ~ trước khi vào bàn.
I never got to ~ before we left.|Trước khi đi mình chưa kịp ~.
Could we ~ to go with the cake?|Cho bọn mình gọi # để dùng kèm bánh được không?
Do we have everything we need to ~?|Nhà mình đủ đồ để ~ chưa?
I think I'll ~ for a change.|Chắc mình sẽ ~ để đổi vị.
Can I ~ by card?|Mình có thể ~ bằng thẻ không?
Wait, I want to ~ for my blog.|Khoan đã, mình muốn ~ để đăng lên blog.
Is it too late to ~?|Giờ ~ thì có muộn quá không?
We're trying to ~ for the school holidays.|Bọn mình đang cố ~ vào kỳ nghỉ học.
Do I need to sign up to ~?|Muốn ~ thì mình có phải đăng ký không?
Heavy rain forced us to ~.|Mưa lớn buộc bọn mình phải ~.
It was my turn to ~ this year.|Năm nay đến lượt mình ~.
Did I ever ~ we planned last summer?|Mình đã ~ mà bọn mình dự tính từ hè năm ngoái chưa nhỉ?
I'd like to ~ for my birthday.|Nhân dịp sinh nhật mình muốn ~.
Would you like me to ~ out loud?|Bạn có muốn mình đọc to # không?
I found a quiet corner to ~.|Mình tìm được một góc yên tĩnh để ~.
Can you help me ~ into English?|Bạn giúp mình ~ sang tiếng Anh được không?
I used the back of an envelope to ~.|Mình dùng mặt sau phong bì để ~.
Where can I ~ in colour?|Mình có thể ~ màu ở đâu?
I always ~ on my phone.|Mình luôn ~ trên điện thoại.
I need somewhere quiet to ~.|Mình cần một chỗ yên tĩnh để ~.
Would you like to hear me ~?|Bạn có muốn nghe mình ~ không?
We borrowed a microphone to ~.|Bọn mình mượn mic để ~.
How long does it take to ~?|Cần bao lâu để ~?
Let's ~ on the way home.|Trên đường về mình ~ nhé.
The students will ~ at the school concert.|Các bạn học sinh sẽ ~ trong buổi hòa nhạc của trường.
Can we ~ for two people?|Bọn mình có thể ~ cho hai người không?
Could you ~ for beginners?|Bạn có thể ~ cho người mới bắt đầu không?
I called the tourist office to ~.|Mình gọi cho văn phòng du lịch để ~.
Let's ~ that fits our budget.|Mình ~ vừa túi tiền nhé.
It's worth taking a few minutes to ~.|Cũng đáng dành vài phút để ~.
I always ~ before I book.|Trước khi đặt chỗ, mình luôn ~.
I've been saving up to ~.|Mình đã dành dụm tiền để ~.
Can you show me how to ~ neatly?|Bạn chỉ mình cách ~ cho đẹp nhé?
It took me ages to ~.|Mình mất rất lâu mới chọn được #.
How much would it cost to ~ to Hanoi?|Nếu ~ đến Hà Nội thì hết bao nhiêu?
Do I need a receipt to ~?|Muốn ~ thì mình có cần biên lai không?
I'd like to ~ that arrived yesterday.|Mình muốn ~ vừa nhận hôm qua.
Tap here to ~.|Chạm vào đây để ~.
I had to ~ to get back to the home screen.|Mình phải ~ để quay lại màn hình chính.
Make sure you're on Wi-Fi before you ~.|Nhớ kết nối Wi-Fi trước khi ~.
Will I lose my data if I ~?|Nếu ~ thì mình có mất dữ liệu không?
I had to ~ after resetting my phone.|Sau khi đặt lại điện thoại mình phải ~.
Want to ~ on my phone?|Bạn muốn ~ trên điện thoại của mình không?
How often should we ~?|Bao lâu thì mình nên cho # ăn một lần?
It's easier to ~ after a nap.|Khi # vừa ngủ dậy thì chải lông sẽ dễ hơn.
I'll help you ~ in the garden.|Mình sẽ giúp bạn ~ trong vườn.
The children love to ~ after school.|Tan học, bọn trẻ rất thích ~.
Who's going to ~ while we're away?|Ai sẽ ~ khi nhà mình đi vắng?
Hold still! I'm trying to ~.|Đứng yên nào! Mình đang cố ~.
May I ~ until Friday?|Cho mình ~ đến thứ Sáu được không?
Whose turn is it to ~ tomorrow?|Ngày mai đến lượt ai ~?
Could you ~ to the class?|Bạn ~ cho cả lớp được không?
I'll ~ at the end of the lesson.|Cuối giờ mình sẽ ~.
Please ~ before the bell rings.|Các em nhớ ~ trước khi chuông reo nhé.
Let's ~ to see if we have enough for everyone.|Mình ~ xem có đủ cho cả lớp không nhé.
Finance needs two days to ~.|Phòng tài chính cần hai ngày để ~.
Could you ~ before I send it to the board?|Bạn có thể ~ trước khi tôi gửi cho hội đồng quản trị không?
Only the director can ~ at this stage.|Ở giai đoạn này chỉ giám đốc mới có quyền ~.
We'll have to ~ to reflect the new figures.|Chúng ta sẽ phải ~ cho khớp với số liệu mới.
Use the online portal to ~.|Hãy dùng cổng trực tuyến để ~.
We've set aside an hour to ~.|Chúng tôi đã dành riêng một giờ để ~.
Can we ~ for the first week of May?|Chúng ta có thể ~ vào tuần đầu tháng Năm không?
The regional director will ~ with a short speech.|Giám đốc vùng sẽ ~ bằng một bài phát biểu ngắn.
Do branch managers have to ~ in person?|Các trưởng chi nhánh có phải trực tiếp ~ không?
A rail strike forced us to ~.|Cuộc đình công của nhân viên đường sắt buộc chúng tôi phải ~.
I'd rather not ~, even if I'm busy.|Dù bận tôi cũng không muốn ~.
If the venue closes, we'll have to ~.|Nếu địa điểm tổ chức đóng cửa thì chúng ta sẽ phải ~.
Use extra padding when you ~.|Hãy lót thêm vật liệu chống sốc khi ~.
Remember to ~ with the order number.|Nhớ ~ kèm mã đơn hàng.
We need to ~ for damage on arrival.|Khi hàng đến, chúng ta cần ~ xem có hư hỏng không.
Can you ~ before the last collection today?|Bạn có thể ~ trước chuyến lấy hàng cuối ngày không?
Use this reference number to ~.|Dùng mã tham chiếu này để ~.
The driver helped us ~ at the depot.|Tài xế đã giúp chúng tôi dỡ # xuống tại kho.
We'll ~ by video call next week.|Tuần tới chúng tôi sẽ ~ qua cuộc gọi video.
The panel will ~ after reviewing the portfolios.|Sau khi xem hồ sơ năng lực, hội đồng sẽ đưa # vào danh sách rút gọn.
May we ~ directly about the vacancy?|Chúng tôi có thể trực tiếp ~ về vị trí đang tuyển không?
We use a practical task to ~.|Chúng tôi dùng một bài thực hành để ~.
The branch has permission to ~ for the summer.|Chi nhánh đã được phép ~ cho mùa hè.
Can you ~ for the new project?|Bạn có thể ~ cho dự án mới không?
Please ~ as soon as the date changes.|Vui lòng ~ ngay khi có thay đổi về ngày.
I'd like to ~ before we commit.|Tôi muốn ~ trước khi chúng ta cam kết.
We've appointed Lin to ~ on our behalf.|Chúng tôi đã cử Lin thay mặt mình ~.
I'll ~ if there's no reply by Tuesday.|Nếu đến thứ Ba vẫn chưa có phản hồi, tôi sẽ ~.
Are you free to ~ at our office?|Bạn có rảnh để ~ tại văn phòng chúng ta không?
Please ~ two days before the deadline.|Vui lòng ~ hai ngày trước hạn chót.
I'm calling to ~ for next week.|Tôi gọi để ~ cho tuần tới.
Can I still ~ without paying a fee?|Tôi vẫn có thể ~ mà không mất phí chứ?
The guest would like to ~ after all.|Cuối cùng khách lại muốn ~.
Could you ~ under the name Patel?|Bạn kiểm tra giúp tình trạng # đứng tên Patel được không?
I'll ~ for the morning shift.|Tôi sẽ ~ để ca sáng nắm được.
Please ~ to the guest by email.|Vui lòng gửi email cập nhật về # cho khách.
Please ~ in colour and save it as a PDF.|Vui lòng ~ ở chế độ màu rồi lưu thành tệp PDF.
We'll ~ once the case is closed.|Chúng tôi sẽ ~ sau khi xử lý xong vụ việc.
Could you ~ for our records?|Bạn có thể ~ để chúng tôi lưu hồ sơ không?
Please ~ under the client's name.|Vui lòng xếp # vào hồ sơ theo tên khách hàng.
Where should I ~?|Tôi cần ~ ở đâu?
Use the enclosed envelope to ~.|Hãy dùng phong bì gửi kèm để ~.
We've hired an agency to ~ for us.|Chúng tôi đã thuê một đơn vị chuyên môn ~ cho mình.
The company plans to ~ in April.|Công ty dự kiến ~ vào tháng Tư.
How will you ~ after the first year?|Bạn sẽ ~ như thế nào sau năm đầu tiên?
The board voted to ~ for another year.|Hội đồng quản trị đã biểu quyết ~ thêm một năm.
We're using social media to ~.|Chúng tôi đang dùng mạng xã hội để ~.
Strong demand has encouraged us to ~.|Nhu cầu lớn đã thúc đẩy chúng tôi ~.
The technicians need a full day to ~ safely.|Đội kỹ thuật cần trọn một ngày để ~ an toàn.
Only trained staff may ~.|Chỉ nhân viên đã qua đào tạo mới được ~.
An engineer comes in twice a year to ~.|Mỗi năm hai lần, một kỹ sư đến ~.
How much would it cost to ~?|Chi phí để ~ là bao nhiêu?
Use the red switch to ~ in an emergency.|Trong trường hợp khẩn cấp, dùng công tắc màu đỏ để ~.
Let's ~ before production resumes.|Hãy ~ trước khi sản xuất trở lại.
HR will ~ at the induction session.|Phòng nhân sự sẽ ~ tại buổi hướng dẫn ban đầu.
We need to ~ to reflect the new regulations.|Chúng ta cần ~ cho phù hợp với quy định mới.
Each branch will ~ in stages.|Từng chi nhánh sẽ ~ theo từng giai đoạn.
Could you ~ for employees who work abroad?|Bạn có thể ~ cho nhân viên làm việc ở nước ngoài không?
Management has agreed to ~ after staff raised concerns.|Ban lãnh đạo đồng ý ~ sau khi nhân viên bày tỏ lo ngại.
We'll use the staff newsletter to ~.|Chúng tôi sẽ dùng bản tin nội bộ để ~.
The dashboard lets us ~ by region.|Bảng theo dõi cho phép chúng tôi ~ theo vùng.
Use the two columns to ~ across branches.|Dùng hai cột này để ~ giữa các chi nhánh.
We now ~ in a shared spreadsheet.|Hiện chúng tôi ~ trong một bảng tính dùng chung.
Please ~ before the report goes out.|Vui lòng ~ trước khi phát hành báo cáo.
We've added a chart to ~ over time.|Chúng tôi đã thêm biểu đồ để ~ theo thời gian.
The group will ~ on its website.|Tập đoàn sẽ ~ trên trang web của mình.
I'd like to ~ through our travel agent.|Tôi muốn ~ qua đại lý du lịch của chúng tôi.
Can we ~ if the meeting runs late?|Nếu cuộc họp kéo dài, chúng ta có thể ~ không?
Please ~ before you leave the office.|Vui lòng ~ trước khi rời văn phòng.
Can I ~ with my company card?|Tôi có thể ~ bằng thẻ công ty không?
The trip was cancelled. How do I ~?|Chuyến đi đã bị hủy. Tôi phải làm gì để ~?
Let me ~ before we head out.|Để tôi ~ trước khi chúng ta lên đường.
I've been asked to ~ by Friday.|Tôi được giao ~ chậm nhất vào thứ Sáu.
You'll need access to the original file to ~.|Bạn cần quyền truy cập tệp gốc để ~.
Would you ~ for spelling mistakes?|Bạn vui lòng đọc soát # để tìm lỗi chính tả nhé?
We need someone to ~ into Vietnamese.|Chúng tôi cần người ~ sang tiếng Việt.
Can we ~ on recycled paper?|Chúng ta có thể ~ trên giấy tái chế không?
We'll ~ at the registration desk.|Chúng tôi sẽ ~ tại quầy đăng ký.
We aim to ~ within one working day.|Chúng tôi đặt mục tiêu ~ trong vòng một ngày làm việc.
Please ~ to the relevant department.|Vui lòng ~ cho bộ phận phụ trách.
I'll need the order number to ~.|Tôi cần mã đơn hàng để ~.
Use the support portal to ~.|Hãy vào cổng hỗ trợ để ghi nhận #.
It can take several days to ~.|Có thể mất vài ngày để ~.
I'm calling to ~ we received last week.|Tôi gọi để ~ mà chúng tôi nhận được tuần trước.
The company plans to ~ for five years.|Công ty dự định ~ trong năm năm.
We've set aside funds to ~.|Chúng tôi đã dành một khoản tiền để ~.
The tenants have until June to ~.|Bên thuê có thời hạn đến tháng Sáu để ~.
When can we ~ in person?|Khi nào chúng tôi có thể đến tận nơi ~?
The board has approved a loan to ~.|Hội đồng đã thông qua khoản vay để ~.
The owners are looking to ~ this year.|Chủ sở hữu đang muốn ~ trong năm nay.
We need to ~ before supplies run out.|Chúng ta cần ~ trước khi hết hàng.
Can we ~ locally?|Chúng ta có thể ~ ngay tại địa phương không?
Let's ~ ahead of the holiday rush.|Hãy ~ trước đợt cao điểm dịp lễ.
Do we need a receipt to ~?|Chúng tôi có cần biên lai để ~ không?
I'd like to ~ before we place a bulk order.|Tôi muốn ~ trước khi đặt số lượng lớn.
The purchasing team will ~ from three suppliers.|Bộ phận thu mua sẽ ~ từ ba nhà cung cấp.
The census helps demographers ~ in remote districts.|Điều tra dân số giúp các nhà nhân khẩu học ~ ở các huyện vùng sâu.
The chart lets us ~ across districts.|Biểu đồ giúp ta ~ giữa các huyện.
Local authorities can now ~ over several decades.|Chính quyền địa phương nay có thể ~ qua nhiều thập kỷ.
It is difficult to ~ without knowing how the data were collected.|Khó có thể ~ nếu không biết dữ liệu được thu thập ra sao.
Not all countries ~ in the same way.|Không phải nước nào cũng ~ theo cùng một cách.
The team used three scenarios to ~ to 2050.|Nhóm dùng ba kịch bản để ~ đến năm 2050.
The survey draws on local knowledge to ~.|Cuộc khảo sát dựa vào hiểu biết của người dân địa phương để ~.
Scientists use historical data to ~ under different climate scenarios.|Các nhà khoa học dùng dữ liệu quá khứ để ~ theo các kịch bản khí hậu khác nhau.
Long-term records help us ~ in this region.|Hồ sơ dài hạn giúp chúng ta ~ ở khu vực này.
The institute has secured funding to ~.|Viện đã nhận được kinh phí để ~.
A single factor cannot fully ~.|Chỉ một yếu tố thì không thể giải thích đầy đủ về #.
Better forecasts could help communities ~.|Dự báo chính xác hơn có thể giúp cộng đồng ~.
A shared coding system makes it easier to ~.|Hệ thống mã hóa chung giúp chúng tôi sắp xếp # dễ dàng hơn.
The software can ~ in batches.|Phần mềm có thể ~ theo từng lô.
The authors describe how they ~ before publication.|Các tác giả mô tả cách họ ~ trước khi công bố.
We used two independent methods to ~.|Chúng tôi dùng hai phương pháp độc lập để ~.
The agreement sets out when researchers may ~.|Thỏa thuận quy định khi nào nhà nghiên cứu được phép ~.
The library will ~ for future research.|Thư viện sẽ ~ để phục vụ nghiên cứu sau này.
Which measures would do most to ~?|Biện pháp nào sẽ giúp ~ nhiều nhất?
Residents urged the council to ~ in its next budget.|Người dân đề nghị hội đồng ưu tiên # trong ngân sách sắp tới.
The city uses several indicators to ~.|Thành phố dùng nhiều chỉ số để ~.
Rapid development can lead planners to ~.|Tốc độ phát triển quá nhanh có thể khiến các nhà quy hoạch ~.
The public meeting gave residents a chance to ~.|Cuộc họp công khai cho người dân cơ hội ~.
Population growth has forced the city to ~.|Dân số tăng buộc thành phố phải ~.
The campaign aims to ~ among urban residents.|Chiến dịch hướng tới việc ~ trong dân cư đô thị.
How accurately can a survey ~?|Một cuộc khảo sát có thể ~ chính xác đến mức nào?
Public health agencies ~ at the local level.|Các cơ quan y tế công cộng ~ ở cấp địa phương.
National averages can lead us to ~ in poorer districts.|Số liệu trung bình toàn quốc có thể khiến chúng ta ~ ở các khu vực nghèo hơn.
The authors use a case study to ~.|Các tác giả dùng một nghiên cứu tình huống để làm nổi bật #.
The analysis should also ~.|Phân tích này cũng cần ~.
The researchers interviewed teachers to ~ in rural schools.|Các nhà nghiên cứu phỏng vấn giáo viên để ~ ở các trường nông thôn.
Can a change in teaching methods ~?|Thay đổi phương pháp giảng dạy có thể giúp ~ không?
The project will ~ over three school years.|Dự án sẽ ~ trong ba năm học.
Early assessments do not always ~ accurately.|Các đánh giá ban đầu không phải lúc nào cũng dự đoán chính xác #.
Family circumstances may ~ in ways that tests cannot capture.|Hoàn cảnh gia đình có thể ~ theo những cách mà bài kiểm tra không phản ánh được.
We used the same criteria to ~ across schools.|Chúng tôi dùng cùng tiêu chí để ~ giữa các trường.
The law gives local communities a role in efforts to ~.|Luật quy định vai trò của cộng đồng địa phương trong các hoạt động nhằm ~.
It may take decades to ~ after severe damage.|Có thể mất hàng chục năm để ~ sau những tổn hại nghiêm trọng.
The team combined aerial surveys with fieldwork to ~.|Nhóm kết hợp khảo sát từ trên không với thực địa để ~.
Students visit the reserve each spring to ~.|Mỗi mùa xuân, sinh viên đến khu bảo tồn để ~.
Who should have the authority to ~?|Ai nên có thẩm quyền ~?
Conservationists rely on local volunteers to ~.|Các nhà bảo tồn dựa vào tình nguyện viên địa phương để ~.
Lower borrowing costs may ~.|Chi phí vay thấp hơn có thể ~.
A short-term subsidy alone cannot ~ indefinitely.|Chỉ một khoản trợ cấp ngắn hạn không thể duy trì # mãi được.
A shortage of skilled labour could ~.|Thiếu lao động lành nghề có thể ~.
Economists use several indicators to ~.|Các nhà kinh tế dùng nhiều chỉ báo để ~.
The report attempts to ~ in the informal economy.|Báo cáo cố gắng ~ trong khu vực kinh tế phi chính thức.
The final chapter explains how to ~ during a recession.|Chương cuối giải thích cách ~ trong thời kỳ suy thoái.
Several lawmakers plan to ~ in the next session.|Một số nhà lập pháp dự định ~ tại kỳ họp tới.
The government intends to ~ in stages.|Chính phủ dự định ~ theo từng giai đoạn.
The review will ~ against the original objectives.|Đợt rà soát sẽ ~ dựa trên các mục tiêu ban đầu.
Parliament voted to ~ after a public consultation.|Quốc hội đã biểu quyết ~ sau khi lấy ý kiến công chúng.
Why do some voters ~?|Vì sao một số cử tri ~?
Ministers have agreed to ~ over five years.|Các bộ trưởng đã nhất trí ~ trong vòng năm năm.
Focus groups helped researchers ~ that shaped individual decisions.|Thảo luận nhóm giúp các nhà nghiên cứu ~ có ảnh hưởng đến quyết định cá nhân.
The interviews offered a way to ~ in greater depth.|Các cuộc phỏng vấn giúp tìm hiểu sâu hơn về #.
Personal accounts can ~.|Lời kể cá nhân có thể khiến người ta đặt lại vấn đề về #.
Participants were invited to ~ in their communities.|Người tham gia được mời ~ trong cộng đồng của mình.
A common questionnaire allowed the team to ~ across generations.|Một bảng hỏi chung giúp nhóm ~ giữa các thế hệ.
Researchers returned each year to ~ as they evolved.|Hằng năm, các nhà nghiên cứu quay lại để ghi chép sự thay đổi của #.
The paper shows how to ~ over a full project cycle.|Bài báo trình bày cách ~ trong suốt một chu kỳ dự án.
Why are more countries choosing to ~?|Vì sao ngày càng nhiều quốc gia chọn ~?
The region lacks the infrastructure needed to ~.|Khu vực này thiếu cơ sở hạ tầng cần thiết để ~.
The new grants are intended to ~.|Các khoản tài trợ mới nhằm ~.
National laws differ in how they ~.|Cách các nước dùng luật để quản lý # có sự khác biệt.
Should governments continue to ~ as costs fall?|Các chính phủ có nên tiếp tục ~ khi chi phí giảm không?
Smaller firms may be slower to ~.|Các công ty nhỏ hơn có thể chậm ~ hơn.
The two universities will work together to ~.|Hai trường đại học sẽ hợp tác để ~.
The laboratory provides a controlled setting to ~.|Phòng thí nghiệm cung cấp môi trường có kiểm soát để ~.
User feedback helps engineers ~.|Phản hồi của người dùng giúp kỹ sư ~.
It can be expensive to ~ into existing systems.|Việc tích hợp # vào các hệ thống hiện có có thể tốn kém.
The benchmark lets independent reviewers ~ fairly.|Bộ tiêu chuẩn giúp người đánh giá độc lập so sánh # một cách công bằng.
The study uses data from several sites to ~.|Nghiên cứu dùng dữ liệu từ nhiều địa điểm để ~.
The new rules are intended to ~ near the reservoir.|Các quy định mới nhằm ~ ở khu vực gần hồ chứa.
Researchers used a regional model to ~.|Các nhà nghiên cứu dùng mô hình cấp vùng để ~.
Local agencies now ~ throughout the dry season.|Các cơ quan địa phương hiện ~ trong suốt mùa khô.
Districts must ~ every quarter.|Các huyện phải ~ hằng quý.
The debate centres on how best to ~.|Cuộc tranh luận tập trung vào cách tốt nhất để ~.
The conflicting results led some readers to ~.|Các kết quả trái ngược khiến một số độc giả ~.
The author draws on two examples to ~.|Tác giả dùng hai ví dụ để ~.
Could you ~ in your own words?|Bạn có thể ~ bằng lời của chính bạn không?
A brief example would help ~.|Một ví dụ ngắn sẽ giúp ~.
Please ~ in one sentence.|Hãy ~ trong một câu.
New evidence has prompted us to ~.|Bằng chứng mới khiến chúng tôi ~.
The survey was commissioned to ~ in the labour market.|Cuộc khảo sát được thực hiện theo yêu cầu để ~ trên thị trường lao động.
Education alone cannot ~.|Chỉ riêng yếu tố giáo dục không thể ~.
The choice of indicators affects how we ~.|Việc lựa chọn chỉ số ảnh hưởng đến cách chúng ta ~.
The report uses national statistics to ~ across sectors.|Báo cáo dùng thống kê quốc gia để ~ giữa các ngành.
Studies based on national averages can ~.|Những nghiên cứu dựa trên số liệu trung bình cả nước có thể ~.
The union published the findings to ~.|Công đoàn công bố kết quả để ~.
Volunteers are learning how to ~ in digital form.|Các tình nguyện viên đang học cách ~ dưới dạng số.
Historians ~ to understand everyday life in the past.|Các nhà sử học ~ để hiểu đời sống hằng ngày trong quá khứ.
The archive works with local families to ~.|Kho lưu trữ phối hợp với các gia đình địa phương để ~.
Students helped ~ into English for the exhibition.|Sinh viên đã giúp ~ sang tiếng Anh cho triển lãm.
Context matters when we ~.|Bối cảnh rất quan trọng khi chúng ta ~.
The online collection allows visitors to ~ from different regions.|Bộ sưu tập trực tuyến cho phép khách tham quan ~ từ nhiều vùng.`.split('\n').map(line=>line.split('|'))
const individualScenes=`I can't read this menu without my ~.|Không có ~ thì mình không đọc nổi thực đơn này.
My keys were in my ~ all along.|Hóa ra từ đầu đến giờ chìa khóa vẫn nằm trong hộp bút của mình.
You've left your ~ on the bus again.|Bạn lại để quên ~ trên xe buýt rồi.
There's just enough ~ left to fry an egg.|Chỉ còn vừa đủ ~ để chiên một quả trứng.
Do you sell ~ in smaller tubes?|Ở đây có bán ~ loại tuýp nhỏ hơn không?
Where do we keep the spare ~?|Nhà mình để ~ dự phòng ở đâu nhỉ?
I bought ~ to put in the tea.|Mình mua ~ để pha trà.
We need ~ to keep the drinks cold.|Mình cần ~ để giữ lạnh đồ uống.
How much is ~ these days?|Dạo này ~ giá bao nhiêu nhỉ?
Use ~ if the front door is locked.|Nếu cửa chính bị khóa thì đi ~ nhé.
You can see ~ from my balcony.|Từ ban công nhà mình có thể nhìn thấy ~.
My aunt runs ~ opposite the station.|Dì mình bán hoa ở quầy đối diện nhà ga.
We saved money by ~.|Bọn mình tiết kiệm được tiền nhờ ~.
I'm getting better at ~.|Mình ~ ngày càng thành thạo.
Is ~ allowed here?|Ở đây có cho phép ~ không?
I can't get this cap off without ~.|Không có đồ khui chai thì mình không mở được nắp này.
I've brought ~ in case you come along.|Mình mang thêm một chiếc mũ bảo hiểm phòng khi bạn đi cùng.
Could you pass me ~?|Bạn đưa mình ~ được không?
I keep a shopping list to avoid ~.|Mình ghi sẵn danh sách để khỏi mua đồ theo hứng.
We spend too much on ~.|Nhà mình chi quá nhiều tiền cho đồ ăn mua về.
I'm trying to avoid ~ in the evening.|Buổi tối mình cố tránh ~.
It's safer to ~ than to cross here.|Đi qua hầm chui an toàn hơn băng qua đường ở đây.
We had to queue for an hour to ~.|Bọn mình phải xếp hàng một tiếng để ~.
Turn left when you ~.|Khi ~ thì rẽ trái nhé.
The water has just boiled. Is it safe to ~ now?|Ấm vừa đun xong. Giờ rút phích cắm ra có an toàn không?
It's your turn to ~ tonight.|Tối nay đến lượt bạn ~.
I can ~ on my way out.|Lúc ra ngoài mình có thể ~.
I'd like ~ without onions, please.|Cho tôi một phần bánh mì kẹp cá ngừ, không hành nhé.
We had ~ at a street stall.|Bọn mình ăn ~ ở một quán ven đường.
I'll have ~ and a glass of water.|Cho tôi ~ và một cốc nước.
I left my bike at ~ yesterday.|Hôm qua mình gửi xe đạp ở tiệm sửa xe.
Have you tried the cakes at ~?|Bạn thử bánh ở ~ chưa?
The bus stops right outside ~.|Xe buýt dừng ngay trước ~.
My favourite part of Sunday is ~.|Điều mình thích nhất vào Chủ nhật là ~.
I spent the afternoon ~.|Mình dành cả buổi chiều để ~.
I'm thinking of ~ in the garden first.|Mình định ~ trong vườn trước.
You'll need ~ to get through this gate.|Bạn cần ~ để qua cổng này.
Please keep ~ until you receive your refund.|Vui lòng giữ ~ cho đến khi được hoàn tiền.
Finance sent the claim back because it lacked ~.|Phòng tài chính trả lại hồ sơ vì thiếu ~.
Everyone must take part in ~.|Mọi người đều phải tham gia ~.
I'll cover the desk during ~.|Tôi sẽ trực quầy trong lúc diễn ra ~.
Only three candidates made it to ~.|Chỉ ba ứng viên lọt vào ~.
The receptionist starts the day by ~.|Mỗi sáng, nhân viên lễ tân bắt đầu bằng việc phân loại thư đến.
We found the error while ~.|Chúng tôi phát hiện lỗi khi ~.
How much time do you spend ~?|Bạn dành bao nhiêu thời gian để ~?
The new contract covers ~ for two years.|Hợp đồng mới bao gồm ~ trong hai năm.
What's the minimum order for ~?|Nếu muốn đặt bao bì theo mẫu riêng, tôi phải đặt tối thiểu bao nhiêu sản phẩm?
The invoice lists ~ separately.|Hóa đơn ghi riêng ~.
Staff can ~ anonymously.|Nhân viên có thể ~ mà không cần nêu tên.
You must ~ before your first shift.|Bạn phải ~ trước ca làm đầu tiên.
All visitors should ~ at all times.|Khách đến thăm nên luôn ~.
You'll receive ~ by email.|Khi hàng được gửi đi, bạn sẽ nhận được email xác nhận.
Two items are missing from ~.|Có hai mặt hàng chưa được ghi trên ~.
Could you give us ~?|Bạn có thể cho chúng tôi biết ~ không?
I'm sorry about ~, but the meeting starts in ten minutes.|Xin lỗi vì báo gấp, nhưng mười phút nữa cuộc họp bắt đầu.
What caused ~ last night?|Điều gì gây ra ~ đêm qua?
We'll refund ~ within five working days.|Trong vòng năm ngày làm việc, chúng tôi sẽ hoàn lại khoản tiền đã thu trùng.
How much could we save by ~?|Chúng ta có thể tiết kiệm bao nhiêu nếu ~?
We're ~ to keep the front desk staffed.|Chúng tôi đang ~ để quầy lễ tân luôn có người trực.
The store will close early because we're ~.|Cửa hàng sẽ đóng cửa sớm vì chúng tôi đang ~.
Please put ~ on the chairs, one per seat.|Vui lòng đặt một bản chương trình họp đã in lên mỗi ghế.
Who's bringing ~ to the workshop?|Ai sẽ mang ~ đến buổi tập huấn?
Leave enough room for ~ near the entrance.|Hãy chừa đủ chỗ cho ~ gần lối vào.
She earned ~ for exceeding her target.|Cô ấy được thưởng theo hiệu suất vì vượt chỉ tiêu.
The staff canteen offers ~.|Căng tin nhân viên có ~.
Does the plan include ~ for dependants?|Gói này có bao gồm ~ cho người phụ thuộc không?
The electricians will ~ over the weekend.|Cuối tuần này, thợ điện sẽ thay toàn bộ dây điện trong tòa nhà.
We have permission to ~.|Chúng tôi được phép ~.
How much would it cost to ~ in the kitchen?|Chi phí ~ trong bếp là bao nhiêu?
We can release the payment after ~.|Chúng tôi có thể giải ngân sau khi kiểm tra đạt yêu cầu.
The start date depends on ~.|Ngày bắt đầu phụ thuộc vào ~.
I've scheduled ~ for Monday.|Tôi đã lên lịch đánh giá hiệu suất vào thứ Hai.
The study covered only ~.|Nghiên cứu chỉ khảo sát những người thuộc một nhóm tuổi hẹp.
The authors explain how they handled ~.|Các tác giả giải thích cách họ xử lý những số liệu quan sát bị thiếu.
The survey revealed ~ across regions.|Khảo sát cho thấy mức độ tham gia không đồng đều giữa các vùng.
The chart tracks ~ over a decade.|Biểu đồ theo dõi ~ trong một thập kỷ.
Remote work may shorten ~.|Làm việc từ xa có thể rút ngắn ~.
The report examines the decline in ~.|Báo cáo xem xét sự sụt giảm ~.
Employers can ~ by offering reserved parking.|Doanh nghiệp có thể ~ bằng cách dành riêng chỗ đỗ xe.
The city uses sensors to ~.|Thành phố sử dụng cảm biến để ~.
Why do some employers ~?|Vì sao một số doanh nghiệp ~?
It is too early to say that ~.|Vẫn còn quá sớm để nói rằng ~.
The question is whether ~.|Câu hỏi đặt ra là liệu lợi ích thu được có tương xứng với chi phí bỏ ra hay không.
We cannot assume that ~.|Không thể mặc nhiên cho rằng ~.
The report links ~ to intensive farming.|Báo cáo chỉ ra mối liên hệ giữa suy giảm đa dạng sinh học và thâm canh.
New fences can result in ~.|Hàng rào mới có thể làm gián đoạn quá trình di cư.
Drought can cause ~.|Hạn hán có thể khiến động vật hoang dã thiếu thức ăn.
The groups were matched on ~.|Hai nhóm được ghép sao cho có kết quả học tập trước đó tương đương.
Interviews revealed how ~ shaped career choices.|Phỏng vấn cho thấy ~ ảnh hưởng thế nào đến lựa chọn nghề nghiệp.
The map shows gaps in ~.|Bản đồ cho thấy những khoảng trống trong mạng lưới giao thông công cộng.
The region faces a shortage of ~.|Khu vực này đang thiếu ~.
The agreement encourages ~.|Thỏa thuận khuyến khích ~.
Investors are calling for ~.|Các nhà đầu tư đang kêu gọi ~.
The researchers measured ~ over seven nights.|Các nhà nghiên cứu đo ~ trong bảy đêm.
The table compares ~ across districts.|Bảng so sánh ~ giữa các quận.
The survey asked about changes in ~.|Khảo sát hỏi về những thay đổi trong ~.
The scheme attracted few applicants. Some complained about ~.|Chương trình thu hút ít người nộp đơn. Một số người phàn nàn rằng thủ tục đăng ký quá phức tạp.
The project had to be renewed annually. Planning was difficult because of ~.|Dự án phải xin gia hạn hằng năm. Chu kỳ cấp vốn ngắn khiến nhóm dự án khó lập kế hoạch.
Auditors questioned the programme because of ~.|Kiểm toán viên đặt câu hỏi về chương trình vì thiếu giám sát.
Customers could ~ on a five-point scale.|Khách hàng có thể ~ trên thang năm điểm.
We invited residents to ~ in detail.|Chúng tôi mời người dân mô tả chi tiết sinh hoạt hằng ngày.
Participants had to ~ before answering the questions.|Người tham gia phải ~ trước khi trả lời câu hỏi.
Apprenticeships with local artisans are one way of ~.|Học nghề trực tiếp với nghệ nhân là một cách truyền nghề thủ công.
Local groups share the cost of ~.|Các nhóm địa phương cùng đóng góp kinh phí bảo tồn các địa điểm linh thiêng.
Who is responsible for ~?|Ai chịu trách nhiệm ~?
A second team tried to ~.|Một nhóm khác đã cố lặp lại nghiên cứu để xem có thu được cùng kết quả không.
We need more data to ~.|Chúng ta cần thêm dữ liệu để ~.
The model allows us to ~ in the forecast.|Mô hình cho phép chúng ta ~ trong dự báo.`.split('\n').map(line=>line.split('|'))

const starterScenes=`I left my ~ on the kitchen table.|Mình để ~ trên bàn bếp rồi.|Could you check the car for my ~?|Bạn xem giúp mình có để quên bộ sạc điện thoại trên xe không nhé.
Can you add ~ to the shopping list?|Bạn thêm ~ vào danh sách mua sắm được không?|I thought we had enough ~ for the week.|Mình cứ tưởng chỗ màng bọc thực phẩm còn lại đủ dùng cả tuần.
All we need now is ~.|Giờ mình chỉ còn thiếu ~.|I stopped at the shop for ~.|Mình ghé cửa hàng mua ~.
I'll wait for you near ~.|Mình sẽ đợi bạn gần ~.|Text me when you get to ~.|Đến chỗ để xe đạp thì nhắn mình nhé.
I was nervous about ~ at first.|Ban đầu mình hơi lo về chuyện ~.|What's the best thing about ~?|Điều gì thú vị nhất khi ~?
Do you happen to have ~ I could borrow?|Bạn có sẵn ~ cho mình mượn không?|I can lend you ~ if you like.|Nếu cần, mình có thể cho bạn mượn ~.
I find it hard to cut back on ~.|Mình thấy khó mà bớt ăn vặt vào ban đêm.|My sister has been trying to give up ~.|Chị mình đang cố từ bỏ thói quen lướt điện thoại khuya.
How long does it take you to ~?|Bạn mất bao lâu để ~?|I usually leave enough time to ~.|Mình thường chừa đủ thời gian để ~.
Did you remember to ~?|Bạn có nhớ ~ không đấy?|I'd better ~ before we go.|Mình nên ~ trước khi đi.
I'm in the mood for ~ today.|Hôm nay mình thèm ~.|Does this place serve ~?|Quán này có bán ~ không?
Is ~ still open?|Không biết ~ còn mở cửa không nhỉ?|I wonder if ~ opens on Sundays.|Không biết Chủ nhật ~ có mở cửa không.
I'd love to spend Sunday ~.|Mình muốn dành ngày Chủ nhật để ~.|Have you thought about ~ this weekend?|Bạn đã nghĩ đến chuyện ~ cuối tuần này chưa?
We can't process the claim without ~.|Chúng tôi không thể xử lý hồ sơ nếu thiếu ~.|Do I need to provide ~ for this trip?|Chuyến công tác này tôi có cần nộp bảng ghi số ki-lô-mét đã đi không?
We've moved ~ to next Monday.|Chúng tôi đã chuyển ~ sang thứ Hai tới.|Can we bring ~ forward by a day?|Chúng ta có thể tổ chức ~ sớm hơn một ngày không?
Who usually takes care of ~ at the end of the day?|Cuối ngày ai thường chịu trách nhiệm khóa cửa văn phòng?|I'll be responsible for ~ this week.|Tuần này tôi sẽ chịu trách nhiệm ~.
Does the price cover ~?|Giá này đã bao gồm ~ chưa?|The supplier charges extra for ~.|Nhà cung cấp tính thêm phí nếu khách chọn gói bảo hành hai năm.
All subcontractors must also ~.|Các nhà thầu phụ cũng phải ~.|We remind all contractors to ~.|Chúng tôi nhắc tất cả nhà thầu ~.
Could you send me ~ as soon as you have one?|Khi nào bên bạn có mã vận đơn, vui lòng gửi cho tôi nhé.|The customer has asked for ~.|Khách hàng đã yêu cầu ~.
We're sorry about ~.|Chúng tôi xin lỗi vì đã để quý khách đợi lâu.|Thank you for your patience as we look into ~.|Cảm ơn quý khách đã kiên nhẫn chờ chúng tôi kiểm tra vì sao tệp đính kèm bị thiếu.
Management is considering ~.|Ban giám đốc đang cân nhắc việc sáp nhập hai nhóm.|What would we gain by ~?|Chúng ta sẽ được lợi gì khi ~?
Are we still waiting for ~?|Chúng ta vẫn đang chờ ~ à?|We've arranged for ~ to arrive early.|Chúng tôi đã thu xếp để ~ được chuyển đến sớm.
New employees can apply for ~.|Nhân viên mới có thể đăng ký hưởng ~.|Does the new contract include ~?|Hợp đồng mới có quy định về việc hoàn học phí không?
The landlord has agreed to ~.|Chủ nhà đã đồng ý ~.|How long will it take to ~?|Sẽ mất bao lâu để ~?
We can't proceed without ~.|Chúng tôi phải kiểm tra tín dụng trước khi tiến hành bước tiếp theo.|The agreement also requires ~.|Thỏa thuận còn yêu cầu ~.
The authors acknowledge the possibility of ~.|Các tác giả thừa nhận số đo có thể bị lệch dần theo thời gian do thiết bị.|The results are difficult to interpret because of ~.|Kết quả khó diễn giải do ~.
The figures suggest a slight rise in ~.|Số liệu cho thấy ~ tăng nhẹ.|By 2020, the downward trend in ~ had slowed.|Đến năm 2020, lượng khí đốt dùng trong các hộ gia đình vẫn giảm nhưng với tốc độ chậm hơn.
Several cities have chosen to ~.|Một số thành phố đã quyết định thu phí sử dụng đường bộ.|Would it be more effective to ~?|Liệu ~ có hiệu quả hơn không?
The authors argue that ~.|Các tác giả cho rằng ~.|The figures alone cannot prove that ~.|Chỉ riêng những con số này chưa đủ chứng minh rằng ~.
The study links habitat fragmentation to ~.|Nghiên cứu chỉ ra mối liên hệ giữa phân mảnh sinh cảnh và ~.|One possible consequence is ~.|Một hệ quả có thể xảy ra là số lượng sinh vật thụ phấn suy giảm.
How important is ~ when students choose where to live?|Khi chọn chỗ ở, sinh viên coi việc ở gần trường quan trọng đến mức nào?|The authors examined the role of ~ in university admissions.|Các tác giả xem xét vai trò của ~ trong tuyển sinh đại học.
The report stresses the importance of ~.|Báo cáo nhấn mạnh tầm quan trọng của ~.|The rollout of solar power has been slow in the absence of ~.|Việc triển khai điện mặt trời diễn ra chậm vì thiếu hệ thống lưu trữ điện đáng tin cậy.
The researchers found no clear difference in ~.|Các nhà nghiên cứu không tìm thấy khác biệt rõ ràng về ~.|The analysis also took ~ into account.|Phân tích cũng đã tính đến ~.
Critics of the programme have raised concerns about ~.|Các nhà phê bình lo ngại chương trình chỉ tiếp cận được một nhóm nhỏ.|The scheme has been criticised for ~.|Chương trình bị chỉ trích vì ~.
Each participant had five minutes to ~.|Mỗi người tham gia có năm phút để ~.|The interviewer then asked volunteers to ~.|Sau đó người phỏng vấn yêu cầu các tình nguyện viên ~.
The project focuses on ~.|Dự án tập trung vào việc ~.|Young volunteers are now involved in ~.|Các tình nguyện viên trẻ hiện tham gia ~.
A larger study would help us ~.|Một nghiên cứu quy mô lớn hơn sẽ giúp chúng ta ~.|The next step is to ~.|Bước tiếp theo là ~.`.split('\n').map(line=>line.split('|'))

const starterEdits={"sugary drinks": ["I've cut down on ~ lately.", "Dạo này mình hạn chế uống nước ngọt có đường."], "on-site assembly": ["The quoted price includes ~.", "Giá báo đã bao gồm công lắp ráp tại chỗ."], "the spare projector": ["Could you arrange for ~ to be delivered by noon?", "Bạn có thể thu xếp giao máy chiếu dự phòng chậm nhất vào 12 giờ trưa không?"], "paid sick leave": ["Part-time staff are eligible for ~.", "Nhân viên bán thời gian đủ điều kiện được nghỉ ốm có lương."], "rank their priorities": ["Respondents were asked to ~.", "Người tham gia khảo sát được yêu cầu sắp xếp các ưu tiên theo mức độ quan trọng."]}
const phraseUnits=`Tìm đồ thất lạc|Has anyone seen my ~?|Có ai thấy ~ của mình không?|Has anyone seen dùng để hỏi xem có ai đã thấy món đồ mình vẫn đang tìm không.|bus pass/thẻ xe buýt|spare key/chìa khóa dự phòng|phone charger/bộ sạc điện thoại|reading glasses/kính đọc sách|pencil case/hộp bút|lunch bag/túi đựng đồ ăn trưa
Sắp hết đồ|We're running low on ~.|Nhà mình sắp hết ~ rồi.|Run low on diễn tả lượng còn lại rất ít. Run out of nghĩa là hết hẳn.|dishwasher tablets/viên rửa bát|laundry powder/bột giặt|cling film/màng bọc thực phẩm|cooking oil/dầu ăn|mint toothpaste/kem đánh răng vị bạc hà|bin bags/túi rác
Nhờ người mua hộ|Could you pick up ~ on your way home?|Lúc về bạn mua hộ mình ~ được không?|Pick up ở đây là ghé mua. Sau could dùng động từ nguyên thể.|a loaf of rye bread/một ổ bánh mì lúa mạch đen|a carton of oat milk/một hộp sữa yến mạch|a jar of honey/một lọ mật ong|a bunch of mint/một bó bạc hà|a bag of ice/một túi đá|a dozen eggs/một tá trứng
Hẹn gặp|Let's meet by ~ at noon.|Trưa nay mình gặp nhau cạnh ~ nhé.|By trước địa điểm nghĩa là cạnh. At noon chỉ đúng giữa trưa.|the luggage lockers/dãy tủ gửi hành lý|the fountain/đài phun nước|the bike rack/giá để xe đạp|the side entrance/lối vào bên hông|the clock tower/tháp đồng hồ|the flower stall/quầy hoa
Lần đầu trải nghiệm|It's my first time ~.|Đây là lần đầu mình ~.|Sau my first time có thể dùng cụm V-ing để nói về trải nghiệm đang diễn ra.|travelling alone/đi du lịch một mình|making dumplings/làm há cảo|riding a scooter/đi xe tay ga|staying in a hostel/ở nhà nghỉ tập thể|using chopsticks/dùng đũa|camping overnight/cắm trại qua đêm
Mượn đồ|Would you mind lending me ~?|Bạn có phiền cho mình mượn ~ không?|Sau mind dùng V-ing. Người đưa đồ dùng lend, người nhận dùng borrow.|a raincoat/một chiếc áo mưa|a tape measure/một chiếc thước dây|a power bank/một bộ sạc dự phòng|a bottle opener/một cái mở nắp chai|a spare helmet/một chiếc mũ bảo hiểm dự phòng|a pair of scissors/một cái kéo
Thay đổi thói quen|I've cut down on ~ lately.|Gần đây mình uống ít đồ uống có đường hơn.|Cut down on là giảm bớt chứ chưa hẳn từ bỏ. Lately thường đi cùng hiện tại hoàn thành.|sugary drinks/đồ uống có đường|late-night snacks/đồ ăn vặt ban đêm|late-night scrolling/việc lướt điện thoại khuya|impulse buys/những món đồ mua ngẫu hứng|takeaway meals/các bữa ăn mua về|salty foods/đồ ăn mặn
Đi lại hằng ngày|It takes me ten minutes to ~.|Mình mất mười phút để ~.|It takes + người + thời gian + to V cho biết ai mất bao lâu để làm việc gì.|walk to the pier/đi bộ ra bến tàu|cycle to campus/đạp xe đến trường|find a parking spot/tìm chỗ đỗ xe|walk through the underpass/đi bộ qua hầm chui|get through security/qua cửa kiểm tra an ninh|reach the main road/ra đến đường lớn
Dặn nhau trước khi đi|Don't forget to ~ before you leave.|Trước khi đi nhớ ~ nhé.|Forget to V là quên việc cần làm. Forget doing là không nhớ mình từng làm việc đó.|switch off the fan/tắt quạt|water the herbs/tưới rau thơm|shut the skylight/đóng cửa sổ mái|unplug the kettle/rút phích cắm ấm đun nước|feed the kitten/cho mèo con ăn|take out the rubbish/mang rác đi đổ
Đề nghị ăn uống|How about ~ for lunch?|Trưa nay ăn ~ nhé?|How about + danh từ gợi ý một lựa chọn. Nếu dùng động từ thì thêm ing.|grilled mackerel/cá thu nướng|pumpkin soup/súp bí đỏ|steamed rice rolls/bánh cuốn|a tuna sandwich/bánh mì kẹp cá ngừ|stir-fried noodles/mì xào|a chicken wrap/một phần bánh cuộn thịt gà
Hỏi giờ mở cửa|Do you know when ~ opens?|Bạn có biết mấy giờ ~ mở cửa không?|Câu hỏi gián tiếp giữ trật tự chủ ngữ trước opens. Không thêm does sau when.|the corner shop/cửa hàng ở góc phố|the village bakery/tiệm bánh trong làng|the public pool/bể bơi công cộng|the repair shop/tiệm sửa chữa|the riverside café/quán cà phê ven sông|the sports centre/trung tâm thể thao
Kế hoạch cuối tuần|I'm looking forward to ~ this weekend.|Mình rất mong được ~ vào cuối tuần này.|To trong look forward to là giới từ nên theo sau bằng danh từ hoặc V-ing.|sleeping in/ngủ nướng|visiting my cousins/thăm anh chị em họ|exploring the old town/khám phá phố cổ|baking with Mum/làm bánh với mẹ|catching up with friends/hàn huyên cùng bạn bè|trying out my new tent/dùng thử chiếc lều mới
Xử lý hóa đơn|Please attach ~ to your claim.|Vui lòng đính kèm ~ vào hồ sơ đề nghị thanh toán.|Attach A to B phân biệt tài liệu gửi kèm A với hồ sơ nhận tài liệu B.|an itemised invoice/hóa đơn chi tiết từng khoản|proof of payment/bằng chứng thanh toán|a mileage log/nhật ký quãng đường đã đi|a boarding pass/thẻ lên máy bay|the original receipt/biên lai gốc|a signed approval form/phiếu phê duyệt đã ký
Lùi lịch|We've put off ~ until Friday.|Chúng tôi đã hoãn ~ đến thứ Sáu.|Put off chỉ hoãn, không phải hủy. Until nêu mốc kết thúc thời gian hoãn.|the site inspection/việc kiểm tra hiện trường|the product launch/lễ ra mắt sản phẩm|the budget review/buổi xem xét ngân sách|the safety drill/buổi diễn tập an toàn|the staff briefing/buổi phổ biến thông tin cho nhân viên|the final interview/vòng phỏng vấn cuối
Bàn giao ca|You're in charge of ~ today.|Hôm nay bạn phụ trách ~.|In charge of đi với danh từ hoặc V-ing để giao trách nhiệm.|counting returned items/kiểm đếm hàng trả lại|locking up the premises/khóa cửa cơ sở cuối ngày|issuing visitor badges/cấp thẻ khách|sorting incoming mail/phân loại thư đến|reconciling receipts/đối chiếu biên lai|training new hires/đào tạo nhân viên mới
Điều khoản báo giá|The quoted price includes ~.|Giá đã báo bao gồm ~.|Quoted là phân từ bổ nghĩa cho price. Includes chia số ít theo price.|on-site assembly/lắp ráp tại chỗ|return shipping/phí gửi trả hàng|a two-year warranty/bảo hành hai năm|quarterly maintenance/bảo dưỡng hằng quý|custom packaging/bao bì theo yêu cầu|installation fees/phí lắp đặt
Nhắc hạn|All contractors are required to ~.|Tất cả nhà thầu đều phải ~.|Be required to V nêu nghĩa vụ bắt buộc theo quy định.|log their arrival time/ghi giờ đến|wear protective eyewear/đeo kính bảo hộ|submit a risk assessment/nộp bản đánh giá rủi ro|report safety hazards/báo cáo các mối nguy về an toàn|attend an induction/tham dự buổi hướng dẫn ban đầu|carry valid identification/mang giấy tờ tùy thân còn hiệu lực
Tình trạng đơn hàng|We're still waiting for ~.|Chúng tôi vẫn đang chờ ~.|Wait for cần giới từ for trước đối tượng được chờ. Still cho thấy việc chờ chưa kết thúc.|an import permit/giấy phép nhập khẩu|a tracking number/mã theo dõi đơn hàng|a replacement part/linh kiện thay thế|dispatch confirmation/xác nhận đã gửi hàng|the packing list/phiếu đóng gói|an updated delivery date/ngày giao hàng đã điều chỉnh
Phản hồi khách hàng|We apologise for ~.|Chúng tôi xin lỗi vì ~.|Apologise to chỉ người nhận lời xin lỗi. Apologise for chỉ lý do.|the billing error/sai sót khi tính tiền|the long wait/thời gian chờ lâu|the missing attachment/tệp đính kèm bị thiếu|the short notice/thông báo quá gấp|the service interruption/sự gián đoạn dịch vụ|the duplicate charge/khoản tiền bị tính hai lần
Đề xuất cải tiến|The manager suggested ~.|Quản lý đề xuất ~.|Suggest + V-ing trình bày ý tưởng. Không dùng suggest to do.|extending opening hours/kéo dài giờ mở cửa|merging the two teams/sáp nhập hai nhóm|revising the dress code/sửa quy định trang phục|outsourcing payroll/thuê ngoài dịch vụ tính lương|staggering lunch breaks/bố trí giờ nghỉ trưa lệch nhau|upgrading the checkout system/nâng cấp hệ thống thanh toán
Phòng họp|Could you arrange for ~ to be delivered by noon?|Bạn có thể thu xếp để ~ được giao trước hoặc đúng trưa không?|Arrange for + vật + to be delivered nhấn mạnh hàng cần giao. By nêu hạn chót.|the spare projector/máy chiếu dự phòng|the nameplates/bảng tên để bàn|the folding chairs/ghế gấp|the printed agendas/chương trình họp đã in|the refreshments/đồ ăn nhẹ và nước uống|the display stands/kệ trưng bày
Quyền lợi nhân viên|Part-time staff are eligible for ~.|Nhân viên bán thời gian đủ điều kiện hưởng ~.|Eligible for nêu quyền đủ điều kiện nhận, chưa chắc đã nhận.|paid sick leave/nghỉ ốm hưởng lương|a travel allowance/phụ cấp đi lại|tuition reimbursement/hoàn trả học phí|a performance bonus/một khoản thưởng theo hiệu suất|subsidised meals/bữa ăn được trợ giá|dental coverage/bảo hiểm nha khoa
Thay đổi cơ sở|The branch will remain closed while we ~.|Chi nhánh sẽ tiếp tục đóng cửa trong lúc chúng tôi ~.|Remain + tính từ chỉ trạng thái kéo dài. While trong mệnh đề thời gian tương lai dùng hiện tại đơn.|replace the flooring/thay sàn|repair the lift/sửa thang máy|install smoke detectors/lắp đầu báo khói|rewire the building/đi lại hệ thống điện|repaint the lobby/sơn lại sảnh|upgrade the ventilation/nâng cấp hệ thống thông gió
Hợp đồng|Renewal is subject to ~.|Việc gia hạn phụ thuộc vào ~.|Subject to báo hiệu điều kiện phải đáp ứng, không phải cam kết chắc chắn.|board approval/sự phê duyệt của hội đồng quản trị|a credit check/việc kiểm tra tín dụng|mutual consent/sự đồng thuận của hai bên|a satisfactory inspection/kết quả kiểm tra đạt yêu cầu|funding availability/khả năng bố trí kinh phí|a performance review/đợt đánh giá hiệu suất
Giới hạn nghiên cứu|The findings may be affected by ~.|Kết quả nghiên cứu có thể bị ảnh hưởng bởi ~.|May be affected by nêu khả năng có tác động mà chưa khẳng định quan hệ nhân quả.|nonresponse bias/sai lệch do không phản hồi|instrument drift/độ trôi của thiết bị đo theo thời gian|seasonal variation/biến động theo mùa|a narrow age range/phạm vi độ tuổi hẹp|missing observations/các quan sát bị thiếu|uneven participation/mức độ tham gia không đồng đều
Diễn giải biểu đồ|The chart shows a gradual decline in ~.|Biểu đồ cho thấy ~ giảm dần.|A decline in đi với chỉ số thay đổi. A decline of đi với mức giảm.|household spending/chi tiêu hộ gia đình|neonatal mortality/tỷ lệ tử vong ở trẻ sơ sinh|domestic gas use/lượng khí đốt dùng trong gia đình|school enrolment/số học sinh nhập học|average commute times/thời gian đi làm trung bình|rural employment/số việc làm ở nông thôn
Chính sách đô thị|One way to ease congestion is to ~.|Một cách giảm ùn tắc là ~.|One way to V is to V nối mục tiêu với một biện pháp cụ thể.|expand bus lanes/mở rộng làn xe buýt|introduce road pricing/áp dụng thu phí sử dụng đường|subsidise rail travel/trợ giá đi tàu|encourage car sharing/khuyến khích đi chung ô tô|coordinate traffic signals/đồng bộ đèn giao thông|promote flexible working/khuyến khích làm việc linh hoạt
Đánh giá bằng chứng|There is little evidence that ~.|Có rất ít bằng chứng cho thấy ~.|Little evidence thể hiện bằng chứng hạn chế, không đồng nghĩa với kết luận sai.|the effect persists over time/tác động vẫn kéo dài|the gap is narrowing/khoảng cách đang thu hẹp|the policy saves money/chính sách giúp tiết kiệm tiền|the trend has reversed/xu hướng đã đảo chiều|the gains justify the expense/lợi ích thu được tương xứng với chi phí|the results apply nationwide/kết quả áp dụng được trên cả nước
Môi trường sống|Habitat loss can lead to ~.|Mất sinh cảnh có thể dẫn đến ~.|Lead to + danh từ chỉ hệ quả. Can thể hiện khả năng thay vì tất yếu.|local extinction/tuyệt chủng cục bộ|genetic isolation/cô lập di truyền|pollinator decline/suy giảm số lượng sinh vật thụ phấn|declining biodiversity/suy giảm đa dạng sinh học|disrupted migration/sự gián đoạn quá trình di cư|food shortages for wildlife/tình trạng thiếu thức ăn ở động vật hoang dã
Bình đẳng giáo dục|Access to higher education depends partly on ~.|Khả năng tiếp cận giáo dục đại học phụ thuộc một phần vào ~.|Partly giới hạn mức độ khẳng định, tránh quy mọi kết quả cho một yếu tố.|parental earnings/thu nhập của cha mẹ|proximity to a campus/mức độ gần trường đại học|scholarship provision/việc cấp học bổng|prior attainment/kết quả học tập trước đó|family expectations/kỳ vọng của gia đình|public transit coverage/độ phủ của mạng lưới giao thông công cộng
Năng lượng sạch|The transition to renewable energy calls for ~.|Quá trình chuyển sang năng lượng tái tạo đòi hỏi ~.|Call for nghĩa là đòi hỏi. Động từ thêm s theo chủ ngữ số ít transition.|grid upgrades/nâng cấp lưới điện|long-term investment/đầu tư dài hạn|reliable storage/khả năng lưu trữ đáng tin cậy|skilled technicians/kỹ thuật viên lành nghề|cross-border cooperation/hợp tác xuyên biên giới|regulatory reform/cải cách quy định
So sánh hai nhóm|The two groups differed significantly in ~.|Hai nhóm khác biệt đáng kể về ~.|Differ in nêu khía cạnh khác biệt. Differ from chỉ đối tượng so sánh.|age distribution/phân bố độ tuổi|response times/thời gian phản ứng|reading fluency/độ trôi chảy khi đọc|sleep duration/thời lượng ngủ|income levels/mức thu nhập|dietary habits/thói quen ăn uống
Nêu hạn chế|A major drawback of the scheme is ~.|Một nhược điểm lớn của chương trình là ~.|Drawback of giới thiệu đối tượng được đánh giá. Sau is nêu hạn chế cụ thể.|its high upfront cost/chi phí ban đầu cao|its limited reach/phạm vi tiếp cận hạn chế|its reliance on volunteers/sự phụ thuộc vào tình nguyện viên|its complex application process/thủ tục đăng ký phức tạp|its short funding cycle/chu kỳ cấp vốn ngắn|its lack of oversight/việc thiếu giám sát
Phương pháp khảo sát|Respondents were asked to ~.|Người tham gia khảo sát được yêu cầu ~.|Were asked to là dạng bị động của ask someone to do something.|rank their priorities/xếp hạng các ưu tiên|estimate their weekly expenses/ước tính chi phí hằng tuần|keep a food diary/ghi nhật ký ăn uống|rate their satisfaction/đánh giá mức độ hài lòng|describe their daily routine/mô tả sinh hoạt hằng ngày|recall a recent purchase/nhớ lại một lần mua hàng gần đây
Bảo tồn di sản|Local residents play a key role in ~.|Người dân địa phương giữ vai trò then chốt trong việc ~.|Play a role in + V-ing nêu đóng góp của một chủ thể vào hoạt động.|preserving oral traditions/gìn giữ truyền thống truyền miệng|restoring historic buildings/trùng tu công trình lịch sử|documenting local dialects/ghi chép phương ngữ địa phương|passing on craft skills/truyền nghề thủ công|maintaining sacred sites/chăm sóc các địa điểm linh thiêng|organising cultural festivals/tổ chức lễ hội văn hóa
Đề xuất nghiên cứu|Further research is needed to ~.|Cần nghiên cứu thêm để ~.|Research là danh từ không đếm được dùng với is. To V nêu mục đích.|establish causality/xác lập quan hệ nhân quả|assess long-term outcomes/đánh giá kết quả dài hạn|identify underlying mechanisms/xác định cơ chế nền tảng|replicate the findings/kiểm chứng lại kết quả bằng nghiên cứu lặp lại|test alternative explanations/kiểm tra các cách lý giải khác|quantify the uncertainty/định lượng mức độ bất định`.split('\n').map((line,id)=>{
 const [title,frame,vn,tip,...pairs]=line.split('|')
 const words=pairs.map((pair,j)=>{
  const [en,vi]=pair.split('/')
  const [scene,translated]=starterEdits[en]||(j>=3?individualScenes[id*3+j-3]:j?starterScenes[id].slice((j-1)*2):[frame,vn])
  return {en,vi,unit:id,slot:j,s:scene.replace('~',en),translation:translated.replace('~',vi)}
 })
 return {id,title,frame,vn,tip,words,course:Math.floor(id/12)}
})


// IDs are persistent notebook references. Append new units after these batches.
const phraseFrames=`I still need to ~.|Mình vẫn cần ~.|Need to + động từ nguyên thể nêu việc cần làm. Still cho biết việc đó vẫn còn phải làm.
Shall I ~?|Để mình ~ nhé?|Shall I + động từ nguyên thể là lời đề nghị giúp hoặc xin ý kiến về việc mình định làm.
I was about to ~ when you called.|Lúc bạn gọi thì mình vừa định ~.|Was about to diễn tả hành động sắp xảy ra ở một thời điểm trong quá khứ. When giới thiệu sự việc xen vào.
I finally managed to ~.|Cuối cùng mình cũng đã ~.|Manage to nhấn mạnh đã làm được sau khi gặp khó khăn. Dấu hiệu finally củng cố ý này.
I promised to ~.|Mình đã hứa sẽ ~.|Promise to dùng khi chính người hứa sẽ thực hiện việc sau to. Động từ sau to giữ nguyên dạng.
I won't have time to ~ today.|Hôm nay mình sẽ không có thời gian để ~.|Won’t là will not. To sau time dẫn vào việc người nói không có thời gian làm.
I almost forgot to ~.|Mình suýt quên ~.|Almost forgot to thường ngụ ý đã kịp nhớ việc cần làm. Forgot doing lại nói về ký ức của một việc đã làm.
I'd rather ~ tomorrow.|Mai mình thích ~ hơn.|Would rather theo sau trực tiếp bằng động từ nguyên thể không có to. Tomorrow chỉ lựa chọn về thời điểm.
Do I have to ~ now?|Mình có phải ~ ngay bây giờ không?|Do I have to hỏi về nghĩa vụ hoặc sự cần thiết. Sau trợ động từ do dùng have ở dạng gốc.
I might ~ after lunch.|Có thể sau bữa trưa mình sẽ ~.|Might chỉ khả năng chưa chắc chắn. Động từ ngay sau might không thêm to.
Let me ~ first.|Để mình ~ trước đã.|Let + tân ngữ + động từ nguyên thể không to. First cho biết thứ tự ưu tiên.
I was hoping to ~ today.|Hôm nay mình đang tính ~.|Was hoping to diễn đạt mong muốn đã có từ trước, thường dùng để mở lời nhẹ nhàng về một dự định.
I didn't get a chance to ~.|Mình không có dịp ~.|Didn't get a chance to diễn tả thiếu cơ hội, không có nghĩa người nói từ chối làm.
I'll try to ~ before dinner.|Mình sẽ cố ~ trước bữa tối.|Try to nhấn mạnh nỗ lực làm việc gì. Try doing thường là thử một cách để xem kết quả.
Can I ~ later?|Lát nữa mình ~ được không?|Can I dùng để xin phép. Later diễn tả thời điểm sau hiện tại chứ không phải đến muộn.
I just remembered to ~.|Mình vừa nhớ ra và đã kịp ~.|Remember to nói về việc nhớ thực hiện một nhiệm vụ. Remember doing nói về việc nhớ lại trải nghiệm.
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
Policymakers need to ~.|Các nhà hoạch định chính sách cần ~.|Need to đưa ra khuyến nghị có tính cần thiết. Chủ ngữ số nhiều dùng need.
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
const phraseFamilies=`Quần áo|wash:giặt,iron:ủi,fold:gấp,pack:xếp vào hành lý,hang up:treo,mend:khâu lại|my denim shirt:áo sơ mi vải denim của mình,my cotton dress:váy cotton của mình,my work trousers:quần đi làm của mình,my school uniform:đồng phục học sinh của mình,my linen skirt:chân váy vải lanh của mình,my white blouse:áo kiểu trắng của mình,my striped shirt:áo sơ mi sọc của mình,my summer shorts:quần đùi mùa hè của mình,my cotton pyjamas:bộ đồ ngủ cotton của mình,my kitchen apron:tạp dề làm bếp của mình
Trong bếp|rinse:rửa qua,peel:gọt vỏ,slice:thái lát,dice:thái hạt lựu,weigh:cân,grate:bào sợi|the carrots:cà rốt,the potatoes:khoai tây,the cucumbers:dưa chuột,the apples:táo,the radishes:củ cải,the pears:lê,the courgettes:bí ngòi,the sweet potatoes:khoai lang,the green mangoes:xoài xanh,the turnips:củ cải tròn
Việc nhà|clean:lau sạch,move:di chuyển,measure:đo,paint:sơn,replace:thay mới,repair:sửa|the kitchen table:bàn bếp,the wooden bench:ghế băng gỗ,the garden gate:cổng vườn,the bedroom door:cửa phòng ngủ,the bookshelf:kệ sách,the shoe rack:kệ giày,the bedside table:tủ đầu giường,the dining chairs:ghế ăn,the bathroom cabinet:tủ trong phòng tắm,the window frame:khung cửa sổ
Đồ dùng cá nhân|find:tìm,clean:vệ sinh,bring:mang theo,look after:trông giúp,go back for:quay lại lấy,put away:cất|my backpack:ba lô của mình,my umbrella:ô của mình,my camera:máy ảnh của mình,my laptop:máy tính xách tay của mình,my suitcase:va li của mình,my guitar:đàn ghi-ta của mình,my skateboard:ván trượt của mình,my tablet:máy tính bảng của mình,my sleeping bag:túi ngủ của mình,my sports bag:túi thể thao của mình
Quanh khu phố|walk past:đi bộ ngang qua,wait outside:đợi bên ngoài,meet you near:gặp bạn gần,cycle to:đạp xe đến,take a taxi to:đi taxi đến,stop by:ghé qua|the local museum:bảo tàng địa phương,the post office:bưu điện,the train station:ga tàu,the town hall:tòa thị chính,the bookshop:hiệu sách,the cinema:rạp chiếu phim,the shopping centre:trung tâm mua sắm,the bakery:tiệm bánh,the new supermarket:siêu thị mới,the art gallery:phòng tranh
Chăm sóc cây|water:tưới,plant:trồng,prune:cắt tỉa,photograph:chụp ảnh,check on:kiểm tra tình trạng,move:chuyển chỗ cho|the rose bushes:các bụi hồng,the tomato plants:các cây cà chua,the lemon trees:các cây chanh vàng,the grapevines:các cây nho,the lavender plants:các cây oải hương,the pepper plants:các cây ớt,the apple trees:các cây táo,the blueberry bushes:các bụi việt quất,the jasmine plants:các cây hoa nhài,the young trees:các cây non
Đón khách|greet:chào đón,pick up:đi xe đến đón,call:gọi điện cho,invite:mời,introduce you to:giới thiệu bạn với,say goodbye to:chào tạm biệt|my neighbours:hàng xóm của mình,my cousins:anh chị em họ của mình,my grandparents:ông bà của mình,my old classmates:bạn học cũ của mình,my teammates:đồng đội của mình,my aunt and uncle:cô chú của mình,our guests from Hue:khách từ Huế của chúng ta,our new neighbours:hàng xóm mới của chúng ta,the exchange students:các học sinh trao đổi,the visiting team:đội khách
Đồ uống|order:gọi,make:pha,try:uống thử,pay for:trả tiền cho,take a photo of:chụp ảnh,ask for:yêu cầu phục vụ|a pot of green tea:một ấm trà xanh,a jug of lemonade:một bình nước chanh,a mango smoothie:một ly sinh tố xoài,a chocolate milkshake:một ly sữa lắc sô-cô-la,a large iced coffee:một ly cà phê đá lớn,a pot of ginger tea:một ấm trà gừng,a strawberry smoothie:một ly sinh tố dâu,a glass of orange juice:một ly nước cam,a jug of fruit punch:một bình nước trái cây pha,a vanilla shake:một ly sữa lắc vani
Đi chơi cuối tuần|plan:lên kế hoạch cho,join:tham gia,postpone:hoãn,organise:tổ chức,tell you about:kể cho bạn về,invite friends to:mời bạn bè tham gia|a family picnic:một buổi dã ngoại gia đình,a camping trip:một chuyến cắm trại,a bike ride:một buổi đạp xe,a beach outing:một chuyến đi biển,a walking tour:một chuyến đi bộ tham quan,a boat trip:một chuyến đi thuyền,a fishing trip:một chuyến đi câu,a group hike:một buổi đi bộ đường dài theo nhóm,a day trip:một chuyến đi trong ngày,a weekend getaway:một chuyến nghỉ ngắn cuối tuần
Đọc và viết|read:đọc,write:viết,translate:dịch,copy:chép lại,print:in,save a copy of:lưu một bản sao của|a short poem:một bài thơ ngắn,a fairy tale:một truyện cổ tích,a birthday message:một lời chúc sinh nhật,a thank-you note:một lá thư cảm ơn ngắn,a short story:một truyện ngắn,a diary entry:một trang nhật ký,a shopping list:một danh sách mua sắm,a film review:một bài đánh giá phim,a book report:một bài thu hoạch về sách,a letter of apology:một lá thư xin lỗi
Học nhạc|practise:luyện tập,play:chơi,record:thu âm,learn:học,listen to:nghe,perform:biểu diễn|a jazz piece:một bản nhạc jazz,a folk song:một bài dân ca,a piano duet:một bản song tấu piano,a simple tune:một giai điệu đơn giản,a traditional lullaby:một khúc hát ru truyền thống,a guitar solo:một đoạn độc tấu ghi-ta,a short melody:một giai điệu ngắn,a lively march:một bản hành khúc sôi nổi,a new arrangement:một bản phối mới,a slow waltz:một bản van chậm
Kỳ nghỉ|book:đặt,recommend:giới thiệu,ask about:hỏi về,look for:tìm,compare prices for:so sánh giá của,read reviews of:đọc nhận xét về|a guided tour:một chuyến tham quan có hướng dẫn,a river cruise:một chuyến du ngoạn trên sông,a cooking course:một khóa nấu ăn,a diving course:một khóa lặn,a sunset cruise:một chuyến ngắm hoàng hôn trên tàu,a bus tour:một chuyến tham quan bằng xe buýt,a photography tour:một chuyến du lịch chụp ảnh,a sailing course:một khóa lái thuyền buồm,a wildlife tour:một chuyến tham quan động vật hoang dã,a city tour:một chuyến tham quan thành phố
Mua quà|buy:mua,wrap:gói,choose:chọn,send:gửi,exchange:đổi,return:trả lại|a cotton scarf:một chiếc khăn cotton,a wooden puzzle:một bộ xếp hình gỗ,a leather belt:một chiếc thắt lưng da,a pearl necklace:một chuỗi ngọc trai,a box of chocolates:một hộp sô-cô-la,a ceramic mug:một chiếc cốc gốm,a toy train:một chiếc tàu hỏa đồ chơi,a scented candle:một cây nến thơm,a woolly hat:một chiếc mũ len,a pair of earrings:một đôi hoa tai
Điện thoại|open:mở,close:đóng,update:cập nhật,delete:xóa,reinstall:cài lại,try out:dùng thử|the weather app:ứng dụng thời tiết,the map app:ứng dụng bản đồ,the music app:ứng dụng nghe nhạc,the banking app:ứng dụng ngân hàng,the shopping app:ứng dụng mua sắm,the fitness app:ứng dụng tập luyện,the video editor:ứng dụng chỉnh video,the translation app:ứng dụng dịch,the photo editor:ứng dụng chỉnh ảnh,the messaging app:ứng dụng nhắn tin
Chăm thú cưng|feed:cho ăn,brush:chải lông cho,look for:tìm,play with:chơi với,look after:chăm sóc,take a picture of:chụp ảnh|the puppy:chú chó con,the kitten:chú mèo con,the rabbit:con thỏ,the family dog:chú chó của gia đình,the grey cat:con mèo xám,the terrier:chú chó sục,the golden retriever:chú chó golden,the long-haired cat:con mèo lông dài,the brown pony:chú ngựa nhỏ màu nâu,the stray dog:chú chó đi lạc
Ở lớp|borrow:mượn,bring:mang theo,hand out:phát,collect:thu lại,put away:cất,count:đếm|the textbooks:sách giáo khoa,the worksheets:phiếu bài tập,the coloured pencils:bút chì màu,the notebooks:vở ghi,the rulers:thước kẻ,the flashcards:thẻ học,the paintbrushes:cọ vẽ,the glue sticks:hồ dán khô,the calculators:máy tính cầm tay,the dictionaries:từ điển
Tài chính|prepare:lập,review:xem xét,approve:phê duyệt,revise:chỉnh sửa,submit:trình,discuss:thảo luận về|the annual budget:ngân sách năm,the spending plan:kế hoạch chi tiêu,the cash flow forecast:dự báo dòng tiền,the cost estimate:bản dự toán chi phí,the investment plan:kế hoạch đầu tư,the quarterly report:báo cáo quý,the revenue forecast:dự báo doanh thu,the grant proposal:đề xuất xin tài trợ,the monthly expense report:báo cáo chi phí hằng tháng,the financial statement:báo cáo tài chính
Lên lịch họp|schedule:lên lịch cho,open:khai mạc,attend:tham dự,postpone:hoãn,skip:bỏ qua,cancel:hủy|the board meeting:cuộc họp hội đồng quản trị,the planning session:buổi lập kế hoạch,the panel discussion:buổi tọa đàm,the staff meeting:cuộc họp nhân viên,the committee meeting:cuộc họp ủy ban,the strategy session:buổi thảo luận chiến lược,the annual conference:hội nghị thường niên,the project review:buổi đánh giá dự án,the regional summit:hội nghị thượng đỉnh khu vực,the monthly briefing:buổi họp giao ban hằng tháng
Kho vận|pack:đóng gói,label:dán nhãn cho,inspect:kiểm tra,dispatch:gửi,track:theo dõi hành trình,unload:dỡ|the sample boxes:các hộp hàng mẫu,the spare parts:phụ tùng,the export goods:hàng xuất khẩu,the replacement units:các thiết bị thay thế,the office supplies:vật tư văn phòng,the electronic components:linh kiện điện tử,the exhibition materials:vật liệu triển lãm,the medical supplies:vật tư y tế,the promotional items:vật phẩm quảng cáo,the kitchen equipment:thiết bị nhà bếp
Tuyển dụng|interview:phỏng vấn,shortlist:đưa vào danh sách rút gọn,contact:liên hệ với,assess:đánh giá,hire:tuyển,recommend:tiến cử|qualified applicants:ứng viên đủ tiêu chuẩn,experienced engineers:kỹ sư giàu kinh nghiệm,local candidates:ứng viên địa phương,seasonal workers:lao động thời vụ,bilingual assistants:trợ lý song ngữ,graduate trainees:nhân viên tập sự mới tốt nghiệp,part-time tutors:gia sư bán thời gian,skilled mechanics:thợ máy lành nghề,freelance designers:nhà thiết kế tự do,retail associates:nhân viên bán lẻ
Liên lạc đối tác|notify:thông báo cho,consult:tham khảo ý kiến,negotiate with:đàm phán với,follow up with:liên hệ lại với,meet with:gặp mặt,send a reminder to:gửi lời nhắc cho|the main supplier:nhà cung cấp chính,the account manager:người phụ trách tài khoản khách hàng,the legal representative:đại diện pháp lý,the building owner:chủ tòa nhà,the event organiser:đơn vị tổ chức sự kiện,the insurance broker:môi giới bảo hiểm,the regional distributor:nhà phân phối trong khu vực,the shipping agent:đại lý vận chuyển,the property manager:quản lý bất động sản,the union representative:đại diện công đoàn
Dịch vụ khách sạn|confirm:xác nhận,amend:điều chỉnh,cancel:hủy,check the status of:kiểm tra tình trạng,make a note of:ghi chú lại,send an update on:gửi thông tin cập nhật về|the group booking:đơn đặt chỗ cho đoàn,the room reservation:đơn đặt phòng,the airport transfer:lịch đưa đón sân bay,the catering order:đơn đặt tiệc,the late checkout request:yêu cầu trả phòng trễ,the banquet booking:đơn đặt tiệc chiêu đãi,the shuttle reservation:đơn đặt xe trung chuyển,the breakfast order:đơn đặt bữa sáng,the tour reservation:đơn đặt chuyến tham quan,the conference booking:yêu cầu đặt chỗ cho hội nghị
Tài liệu|scan:quét,archive:lưu trữ,photocopy:sao chụp,file:xếp vào hồ sơ,sign:ký,return:gửi trả|the lease agreement:hợp đồng thuê,the purchase order:đơn đặt hàng,the audit report:báo cáo kiểm toán,the consent form:phiếu đồng ý,the delivery receipt:biên nhận giao hàng,the warranty certificate:giấy chứng nhận bảo hành,the employment contract:hợp đồng lao động,the application form:đơn đăng ký,the customs declaration:tờ khai hải quan,the service agreement:hợp đồng dịch vụ
Quảng bá|design:thiết kế,launch:triển khai,evaluate:đánh giá,fund:tài trợ cho,promote:quảng bá,expand:mở rộng|a loyalty programme:chương trình khách hàng thân thiết,a referral scheme:chương trình giới thiệu khách hàng,a marketing campaign:chiến dịch tiếp thị,a recycling initiative:sáng kiến tái chế,a training programme:chương trình đào tạo,a discount scheme:chương trình giảm giá,a pilot project:dự án thí điểm,a community initiative:sáng kiến cộng đồng,a mentoring scheme:chương trình cố vấn,a rewards programme:chương trình tích điểm thưởng
Vận hành thiết bị|dismantle:tháo dỡ,operate:vận hành,service:bảo dưỡng,replace:thay thế,shut down:tắt,test:chạy thử|the backup generator:máy phát điện dự phòng,the printing press:máy in công nghiệp,the air compressor:máy nén khí,the assembly line:dây chuyền lắp ráp,the conveyor belt:băng chuyền,the cooling system:hệ thống làm mát,the packaging machine:máy đóng gói,the water pump:máy bơm nước,the industrial dryer:máy sấy công nghiệp,the ventilation system:hệ thống thông gió
Nhân sự|explain:giải thích,update:cập nhật,implement:áp dụng,clarify:làm rõ,withdraw:bãi bỏ,publicise:công bố|the leave policy:chính sách nghỉ phép,the dress code:quy định trang phục,the attendance policy:quy định về việc đi làm đầy đủ,the travel policy:chính sách công tác,the overtime policy:chính sách làm thêm giờ,the reimbursement policy:chính sách hoàn phí,the remote work policy:chính sách làm việc từ xa,the code of conduct:bộ quy tắc ứng xử,the safety policy:chính sách an toàn,the privacy policy:chính sách quyền riêng tư
Báo cáo kinh doanh|analyse:phân tích,compare:so sánh,record:ghi nhận,verify:xác minh,monitor:theo dõi,publish:công bố|monthly sales figures:số liệu bán hàng hằng tháng,customer satisfaction scores:điểm đánh giá mức độ hài lòng của khách hàng,operating costs:chi phí vận hành,quarterly earnings:lợi nhuận hằng quý,inventory levels:mức tồn kho,delivery times:thời gian giao hàng,staff turnover rates:tỷ lệ nhân viên nghỉ việc,production volumes:sản lượng,regional price differences:chênh lệch giá giữa các vùng,occupancy rates:tỷ lệ lấp đầy
Kế hoạch công tác|book:đặt,change:thay đổi,confirm:xác nhận,pay for:thanh toán cho,request a refund for:yêu cầu hoàn tiền cho,check the details of:kiểm tra chi tiết|the return flight:chuyến bay về,the connecting flight:chuyến bay nối chuyến,the overnight stay:đêm lưu trú,the rental car:xe thuê,the airport taxi:taxi sân bay,the express train ticket:vé tàu tốc hành,the ferry crossing:chuyến phà,the hotel room:phòng khách sạn,the extra baggage allowance:hạn mức hành lý bổ sung,the business class seat:ghế hạng thương gia
Phát hành ấn phẩm|draft:soạn thảo,edit:biên tập,proofread:đọc soát lỗi,translate:biên dịch,print:in,distribute:phân phát|the company newsletter:bản tin công ty,the employee handbook:sổ tay nhân viên,the product catalogue:danh mục sản phẩm,the instruction manual:sách hướng dẫn,the welcome letter:thư chào mừng,the press release:thông cáo báo chí,the conference programme:chương trình hội nghị,the training guide:tài liệu đào tạo,the sales brochure:tờ giới thiệu bán hàng,the safety checklist:danh sách kiểm tra an toàn
Chăm sóc khách hàng|acknowledge:xác nhận đã nhận,forward:chuyển tiếp,respond to:phản hồi,log:ghi nhận,investigate:xem xét kỹ,follow up on:theo sát việc xử lý|a billing complaint:khiếu nại về tính phí,a refund request:yêu cầu hoàn tiền,a warranty claim:yêu cầu bảo hành,a delivery complaint:khiếu nại giao hàng,a service enquiry:thắc mắc về dịch vụ,a cancellation request:yêu cầu hủy,a damage report:báo cáo hư hỏng,a support ticket:phiếu yêu cầu hỗ trợ,a formal grievance:đơn khiếu nại chính thức,a customer query:thắc mắc của khách hàng
Mặt bằng kinh doanh|lease:thuê,renovate:cải tạo,vacate:dọn khỏi,inspect:khảo sát,purchase:mua,sell:bán|the downtown office:văn phòng ở trung tâm thành phố,the storage facility:cơ sở lưu trữ,the corner shop unit:mặt bằng cửa hàng ở góc phố,the distribution centre:trung tâm phân phối,the old warehouse:nhà kho cũ,the retail space:mặt bằng bán lẻ,the factory building:nhà xưởng,the showroom:phòng trưng bày,the riverside property:bất động sản ven sông,the office complex:khu văn phòng
Mua sắm doanh nghiệp|order:đặt mua,source:tìm nguồn cung cho,stock up on:dự trữ,return:trả lại,request samples of:yêu cầu mẫu,compare prices for:so sánh giá|printer cartridges:hộp mực máy in,shipping labels:nhãn vận chuyển,protective gloves:găng tay bảo hộ,packing materials:vật liệu đóng gói,cleaning products:sản phẩm vệ sinh,recycled envelopes:phong bì tái chế,disposable cups:cốc dùng một lần,adhesive tape:băng dính,delivery bags:túi giao hàng,thermal paper rolls:cuộn giấy in nhiệt
Dữ liệu dân số|estimate:ước tính,compare:so sánh,track:theo dõi,interpret:diễn giải,report:báo cáo,project:dự báo|birth rates:tỷ suất sinh,migration flows:luồng di cư,population densities:mật độ dân số,life expectancy:tuổi thọ kỳ vọng,fertility rates:tỷ suất sinh sản,death rates:tỷ suất tử vong,household sizes:quy mô hộ gia đình,urban growth rates:tốc độ tăng trưởng đô thị,age profiles:cơ cấu tuổi,employment rates:tỷ lệ có việc làm
Biến đổi khí hậu|assess:đánh giá,model:lập mô hình về,document:ghi nhận,investigate:nghiên cứu,explain:giải thích,anticipate:dự liệu|changes in rainfall:sự thay đổi về lượng mưa,sea level rise:mực nước biển dâng,shifts in vegetation:sự thay đổi thảm thực vật,glacial retreat:sự thu hẹp của sông băng,coastal erosion:xói lở bờ biển,extreme weather events:các hiện tượng thời tiết cực đoan,ocean warming:sự ấm lên của đại dương,changes in snow cover:sự thay đổi về độ phủ tuyết,prolonged droughts:các đợt hạn hán kéo dài,habitat shifts:sự dịch chuyển sinh cảnh
Phương pháp khoa học|organise:sắp xếp,process:xử lý,validate:kiểm định,analyse:phân tích,share:chia sẻ,archive:lưu trữ|survey responses:câu trả lời khảo sát,satellite images:ảnh vệ tinh,field observations:ghi chép quan sát thực địa,experimental data:dữ liệu thực nghiệm,clinical records:hồ sơ lâm sàng,interview transcripts:bản chép lời phỏng vấn,historical records:tư liệu lịch sử,temperature readings:số đo nhiệt độ,genetic sequences:trình tự di truyền,sensor measurements:số liệu từ cảm biến
Phát triển đô thị|improve:cải thiện,prioritise:ưu tiên,evaluate:đánh giá,neglect:xem nhẹ,discuss:thảo luận về,rethink:xem xét lại|public transport:giao thông công cộng,waste management:quản lý chất thải,urban drainage:thoát nước đô thị,pedestrian safety:an toàn cho người đi bộ,access to parks:khả năng tiếp cận công viên,housing affordability:khả năng chi trả nhà ở,street lighting:chiếu sáng đường phố,traffic management:quản lý giao thông,land use planning:quy hoạch sử dụng đất,public space design:thiết kế không gian công cộng
Sức khỏe cộng đồng|reduce:giảm,measure:đo lường,monitor:theo dõi,underestimate:đánh giá thấp,highlight:nhấn mạnh,account for:tính đến|exposure to air pollution:mức độ tiếp xúc với không khí ô nhiễm,the risk of infection:nguy cơ nhiễm bệnh,childhood obesity rates:tỷ lệ béo phì ở trẻ em,workplace stress:căng thẳng tại nơi làm việc,excessive salt intake:lượng muối tiêu thụ quá mức,health inequalities:bất bình đẳng về sức khỏe,preventable deaths:số ca tử vong có thể phòng tránh,noise exposure:mức độ tiếp xúc với tiếng ồn,physical inactivity:tình trạng thiếu vận động,smoking rates:tỷ lệ hút thuốc
Đánh giá giáo dục|examine:xem xét,enhance:cải thiện,track changes in:theo dõi sự thay đổi về,predict:dự đoán,influence:tác động đến,compare:so sánh|academic performance:kết quả học tập,student engagement:mức độ tham gia của sinh viên,reading comprehension:khả năng đọc hiểu,language proficiency:trình độ ngôn ngữ,learning outcomes:kết quả đầu ra của quá trình học tập,school attendance:tỷ lệ đi học,learner motivation:động lực học tập,knowledge retention:khả năng ghi nhớ kiến thức,problem-solving skills:kỹ năng giải quyết vấn đề,writing accuracy:độ chính xác khi viết
Bảo tồn thiên nhiên|protect:bảo vệ,restore:phục hồi,map:lập bản đồ,study:nghiên cứu,manage:quản lý,monitor:theo dõi|coastal wetlands:vùng đất ngập nước ven biển,mangrove forests:rừng ngập mặn,coral reefs:rạn san hô,wildlife corridors:hành lang sinh thái,river ecosystems:hệ sinh thái sông,native grasslands:đồng cỏ bản địa,breeding grounds:khu vực sinh sản,urban woodlands:rừng trong đô thị,marine habitats:sinh cảnh biển,peat bogs:đầm lầy than bùn
Kinh tế phát triển|stimulate:thúc đẩy,sustain:duy trì,constrain:hạn chế,forecast:dự báo,quantify:định lượng,analyse:phân tích|economic growth:tăng trưởng kinh tế,domestic demand:nhu cầu trong nước,consumer spending:chi tiêu tiêu dùng,private investment:đầu tư tư nhân,export growth:tăng trưởng xuất khẩu,job creation:việc tạo thêm việc làm,industrial expansion:sự mở rộng sản xuất công nghiệp,productivity growth:tăng trưởng năng suất,regional development:phát triển vùng,foreign investment:đầu tư nước ngoài
Chính sách xã hội|propose:đề xuất,introduce:đưa vào áp dụng,evaluate:đánh giá,modify:điều chỉnh,oppose:phản đối,phase out:loại bỏ dần|housing subsidies:trợ cấp nhà ở,tax incentives:ưu đãi thuế,price controls:các biện pháp kiểm soát giá,employment quotas:hạn ngạch tuyển dụng,import restrictions:hạn chế nhập khẩu,tuition fees:học phí,fuel subsidies:trợ giá nhiên liệu,rent caps:trần giá thuê,childcare vouchers:phiếu hỗ trợ chăm sóc trẻ,carbon taxes:thuế carbon
Nghiên cứu định tính|identify:nhận diện,explore:tìm hiểu,challenge:đặt vấn đề về,describe:mô tả,compare:so sánh,document:ghi chép|cultural norms:chuẩn mực văn hóa,social expectations:kỳ vọng xã hội,gender stereotypes:định kiến giới,dominant narratives:cách diễn giải chiếm ưu thế,common assumptions:các giả định phổ biến,traditional beliefs:niềm tin truyền thống,workplace practices:thông lệ nơi làm việc,parental attitudes:thái độ của cha mẹ,public perceptions:nhận thức của công chúng,prevailing values:hệ giá trị thịnh hành
Năng lượng|assess the cost of:đánh giá chi phí,invest in:đầu tư vào,expand:mở rộng,promote:khuyến khích,regulate:quản lý bằng quy định,subsidise:trợ cấp cho|offshore wind power:điện gió ngoài khơi,solar power generation:sản xuất điện mặt trời,battery storage:lưu trữ năng lượng bằng pin,hydrogen production:sản xuất hydro,district heating:sưởi ấm tập trung theo khu vực,geothermal power:điện địa nhiệt,biofuel production:sản xuất nhiên liệu sinh học,wave energy projects:các dự án năng lượng sóng,rooftop solar installations:hệ thống điện mặt trời áp mái,hydroelectric generation:sản xuất thủy điện
Công nghệ số|adopt:áp dụng,develop:phát triển,test:thử nghiệm,refine:tinh chỉnh,integrate:tích hợp,compare:so sánh|translation tools:công cụ dịch,search algorithms:thuật toán tìm kiếm,predictive models:mô hình dự đoán,learning platforms:nền tảng học tập,recognition systems:hệ thống nhận dạng,diagnostic tools:công cụ chẩn đoán,adaptive interfaces:giao diện thích ứng,recommendation systems:hệ thống gợi ý,simulation techniques:kỹ thuật mô phỏng,data visualisation tools:công cụ trực quan hóa dữ liệu
Tài nguyên nước|measure:đo lường,reduce:cắt giảm,estimate:ước tính,monitor:giám sát,report:báo cáo,regulate:kiểm soát bằng quy định|groundwater extraction:lượng nước ngầm khai thác,agricultural water use:lượng nước dùng trong nông nghiệp,industrial discharge:lượng xả thải công nghiệp,nutrient runoff:lượng chất dinh dưỡng bị rửa trôi,water consumption:lượng nước tiêu thụ,pesticide use:việc dùng thuốc trừ sâu,wastewater discharge:lượng nước thải xả ra,household water use:lượng nước dùng trong sinh hoạt,surface runoff:lượng nước chảy tràn trên bề mặt,fertiliser use:việc sử dụng phân bón
Phân tích lập luận|question:đặt nghi vấn về,defend:bảo vệ,explain:giải thích,clarify:làm rõ,summarise:tóm lược,reconsider:xem xét lại|the central claim:luận điểm trung tâm,the underlying assumption:giả định nền tảng,the author's position:lập trường của tác giả,the main argument:lập luận chính,the proposed solution:giải pháp đề xuất,the theoretical framework:khung lý thuyết,the research strategy:chiến lược nghiên cứu,the initial hypothesis:giả thuyết ban đầu,the working definition:định nghĩa tạm dùng trong nghiên cứu,the policy rationale:cơ sở lý luận của chính sách
Lao động và xã hội|investigate:khảo sát,explain:giải thích,measure:đo lường,compare:so sánh,overlook:bỏ qua,highlight:nhấn mạnh|wage disparities:chênh lệch tiền lương,regional differences:khác biệt giữa các vùng,barriers to employment:rào cản tìm việc,skills gaps:khoảng cách kỹ năng,patterns of migration:xu hướng di cư,changes in working hours:thay đổi giờ làm,gender differences:khác biệt về giới,variations in pay:chênh lệch về tiền công,inequalities in access:bất bình đẳng về khả năng tiếp cận,differences in job security:khác biệt về mức ổn định việc làm
Bảo tồn văn hóa|record:ghi lại,study:nghiên cứu,preserve:gìn giữ,translate:dịch,interpret:diễn giải,compare:so sánh|oral histories:tư liệu lịch sử truyền miệng,ancient inscriptions:văn khắc cổ,traditional songs:bài hát truyền thống,folk narratives:truyện dân gian,historical accounts:tường thuật lịch sử,personal testimonies:lời chứng cá nhân,local legends:truyền thuyết địa phương,travel diaries:nhật ký hành trình,ceremonial texts:văn bản nghi lễ,regional sayings:tục ngữ địa phương`.split('\n')
const skippedPairs={1:[1],2:[25,55],4:[41],11:[0,39],14:[51],17:[12,42],18:[41],20:[1,51],22:[13,37],26:[25],28:[7,10],33:[34],34:[5,50],35:[15],37:[45],45:[50],47:[20]}
const specificScenes={
    "perform a guitar solo":["Mai will ~ at the school concert.", "Mai sẽ biểu diễn một đoạn độc tấu ghi-ta trong buổi hòa nhạc của trường."],
    "learn a slow waltz":["We're going to ~ for our first dance.", "Bọn mình sẽ học một điệu van chậm cho điệu nhảy đầu tiên của hai đứa."],
    "play a jazz piece":["Can you ~ on a flute?", "Bạn có thể chơi một bản nhạc jazz bằng sáo không?"],
    "record a folk song":["We went to the village to ~ in the local dialect.", "Bọn mình đến làng để thu âm một bài dân ca bằng tiếng địa phương."],
    "learn a piano duet":["My sister and I want to ~ together.", "Hai chị em mình muốn cùng tập một bản song tấu piano."],
    "listen to a simple tune":["First, ~ and clap along.", "Trước hết, hãy nghe một giai điệu đơn giản và vỗ tay theo."],
    "practise a guitar solo":["I use headphones when I ~ at night.", "Buổi tối mình đeo tai nghe khi tập một đoạn độc tấu ghi-ta."],
    "play a short melody":["My son can already ~ with both hands.", "Con trai mình đã chơi được một giai điệu ngắn bằng cả hai tay."],
    "record a lively march":["The band agreed to ~ for our school's sports day.", "Ban nhạc đồng ý thu âm một bản hành khúc sôi nổi cho ngày hội thể thao của trường."],
    "learn a new arrangement":["We had just two days to ~ of the song.", "Bọn mình chỉ có hai ngày để tập bản phối mới của bài hát."],
    "record a jazz piece":["Can we ~ in your studio on Friday?", "Thứ Sáu bọn mình thu âm một bản nhạc jazz ở phòng thu của bạn được không?"],
    "learn a folk song":["I used to ~ each time I visited Grandma.", "Trước đây mỗi lần về thăm bà mình lại học một bài dân ca."],
    "listen to a piano duet":["Put on your headphones and ~ by two young musicians.", "Hãy đeo tai nghe và thưởng thức một bản song tấu piano do hai nhạc công trẻ trình bày."],
    "perform a simple tune":["Each child will ~ on the recorder.", "Mỗi em sẽ chơi một giai điệu đơn giản trên sáo dọc."],
    "practise a traditional lullaby":["The choir stayed behind to ~.", "Dàn hợp xướng ở lại tập một bài hát ru truyền thống."],
    "play a guitar solo":["Our singer asked me to ~ between the verses.", "Ca sĩ của nhóm nhờ mình chơi một đoạn độc tấu ghi-ta giữa các khổ hát."],
    "record a short melody":["Use your phone to ~ before you forget it.", "Dùng điện thoại thu lại giai điệu ngắn ấy trước khi bạn quên nhé."],
    "learn a lively march":["The new players had a week to ~.", "Các nhạc công mới có một tuần để tập một bản hành khúc sôi nổi."],
    "perform a slow waltz":["The dancers chose to ~ in the final round.", "Các vũ công chọn biểu diễn một điệu van chậm ở vòng chung kết."],
    "learn a jazz piece":["I'm trying to ~ by ear.", "Mình đang cố tập một bản nhạc jazz bằng cách nghe rồi chơi lại."],
    "listen to a folk song":["Let's ~ from the north of Vietnam.", "Mình cùng nghe một bài dân ca miền Bắc Việt Nam nhé."],
    "perform a piano duet":["The twins will ~ at the end of the show.", "Cặp song sinh sẽ biểu diễn một bản song tấu piano cuối chương trình."],
    "practise a simple tune":["I asked the class to ~ at three different speeds.", "Mình yêu cầu cả lớp tập một giai điệu đơn giản ở ba tốc độ khác nhau."],
    "play a traditional lullaby":["My father used to ~ on the violin at bedtime.", "Buổi tối trước giờ đi ngủ bố thường chơi một khúc hát ru truyền thống bằng đàn vĩ cầm."],
    "record a guitar solo":["How many takes did you need to ~ for that track?", "Bạn phải thu mấy lần mới xong đoạn độc tấu ghi-ta cho bản nhạc ấy?"],
    "learn a short melody":["Can you ~ after hearing it just once?", "Bạn có thể học thuộc một giai điệu ngắn sau khi nghe đúng một lần không?"],
    "listen to a lively march":["As you ~, try to keep time with your feet.", "Khi nghe một bản hành khúc sôi nổi, hãy thử nhịp chân theo."],
    "perform a new arrangement":["The orchestra will ~ of a familiar song tonight.", "Tối nay dàn nhạc sẽ biểu diễn bản phối mới của một bài hát quen thuộc."],
    "practise a slow waltz":["We moved the chairs aside to ~.", "Bọn mình dẹp ghế sang một bên để tập điệu van chậm."],
    "listen to a jazz piece":["I like to ~ while I make breakfast.", "Mình thích nghe một bản nhạc jazz trong lúc chuẩn bị bữa sáng."],
    "perform a folk song":["The choir will ~ without any instruments.", "Dàn hợp xướng sẽ trình bày một bài dân ca không có nhạc đệm."],
    "practise a piano duet":["Can we use the music room to ~ during lunch?", "Giờ nghỉ trưa bọn mình dùng phòng nhạc để tập một bản song tấu piano được không?"],
    "play a simple tune":["My first goal was to ~ without looking at the keys.", "Mục tiêu đầu tiên của mình là chơi được một giai điệu đơn giản mà không nhìn bàn phím."],
    "record a traditional lullaby":["Grandma let us ~ in her kitchen.", "Bà cho phép bọn mình thu âm một bài hát ru truyền thống trong bếp nhà bà."],
    "learn a guitar solo":["I slowed the video down to ~.", "Mình giảm tốc độ video để tập một đoạn độc tấu ghi-ta."],
    "listen to a short melody":["You'll ~ twice and then sing it back.", "Bạn sẽ nghe một giai điệu ngắn hai lần rồi hát lại."],
    "perform a lively march":["The brass band will ~ as the teams enter the stadium.", "Đội kèn đồng sẽ chơi một bản hành khúc sôi nổi khi các đội tiến vào sân vận động."],
    "play a slow waltz":["The couple asked the band to ~ for them.", "Đôi uyên ương đề nghị ban nhạc chơi tặng họ một bản van chậm."],
    "perform a jazz piece":["Three students will ~ they wrote themselves.", "Ba học sinh sẽ biểu diễn một bản nhạc jazz do chính các em sáng tác."],
    "practise a folk song":["We met after school to ~ for the festival.", "Tan học, bọn mình gặp nhau để tập một bài dân ca cho lễ hội."],
    "play a piano duet":["Would you like to hear my sister and me ~?", "Bạn có muốn nghe hai chị em mình song tấu piano không?"],
    "record a simple tune":["I used a free app to ~ on my phone.", "Mình dùng một ứng dụng miễn phí trên điện thoại để thu âm một giai điệu đơn giản."],
    "learn a traditional lullaby":["I'd like to ~ in my mother's language.", "Mình muốn học một bài hát ru truyền thống bằng ngôn ngữ mẹ mình nói từ nhỏ."],
    "listen to a guitar solo":["Close your eyes and ~ from the live album.", "Hãy nhắm mắt lại và nghe một đoạn độc tấu ghi-ta trong album thu trực tiếp."],
    "perform a short melody":["The teacher invited each pair to ~ for the class.", "Giáo viên mời từng cặp biểu diễn một giai điệu ngắn trước lớp."],
    "practise a lively march":["The band needs more space to ~ outdoors.", "Ban nhạc cần thêm không gian để tập một bản hành khúc sôi nổi ngoài trời."],
    "play a new arrangement":["Tonight the quartet will ~ for strings.", "Tối nay nhóm tứ tấu sẽ chơi một bản phối mới dành cho nhạc cụ dây."],
    "copy a thank-you note":["I helped my little brother ~ onto a card.", "Mình giúp em trai chép lời cảm ơn lên một tấm thiệp."],
    "print a short story":["Can I ~ on both sides of the paper?", "Mình có thể in truyện ngắn trên cả hai mặt giấy không?"],
    "save a copy of a diary entry":["The app lets you ~ as a PDF.", "Ứng dụng cho phép bạn lưu bản sao một trang nhật ký dưới dạng PDF."],
    "read a shopping list":["I need my glasses just to ~ these days.", "Dạo này đến đọc danh sách mua sắm mình cũng cần đeo kính."],
    "copy a letter of apology":["We had to ~ from the board and correct the mistakes.", "Bọn mình phải chép lại một lá thư xin lỗi trên bảng rồi sửa lỗi."],
    "write a short poem":["I wanted to ~ for my sister's wedding.", "Mình muốn viết một bài thơ ngắn tặng chị gái nhân ngày cưới."],
    "translate a fairy tale":["It took us a week to ~ from Vietnamese into French.", "Bọn mình mất một tuần để dịch một truyện cổ tích từ tiếng Việt sang tiếng Pháp."],
    "copy a birthday message":["How do I ~ from my phone to my laptop?", "Làm sao chép lời chúc sinh nhật từ điện thoại sang máy tính xách tay nhỉ?"],
    "print a thank-you note":["Could you ~ on this cream paper?", "Bạn in giúp mình một lá thư cảm ơn ngắn trên giấy màu kem này nhé?"],
    "save a copy of a short story":["I forgot to ~ before I edited it.", "Mình quên lưu bản sao truyện ngắn trước khi chỉnh sửa."],
    "read a diary entry":["We got to ~ from a sailor who lived two centuries ago.", "Bọn mình được đọc một trang nhật ký của một thủy thủ sống cách đây hai thế kỷ."],
    "copy a book report":["You can't ~ from a website and hand it in as your own.", "Bạn không thể chép bài thu hoạch về sách trên mạng rồi nộp như thể mình tự viết."],
    "translate a short poem":["Is it harder to ~ if it rhymes?", "Dịch một bài thơ ngắn có khó hơn nếu bài thơ ấy có vần không?"],
    "print a birthday message":["Can you ~ on a T-shirt?", "Bạn có thể in lời chúc sinh nhật lên áo phông không?"],
    "save a copy of a thank-you note":["I like to ~ when it means a lot to me.", "Khi nhận được lời cảm ơn đặc biệt ý nghĩa, mình thích lưu lại một bản."],
    "read a short story":["We have ten minutes to ~ and discuss the ending.", "Bọn mình có mười phút để đọc một truyện ngắn và thảo luận về đoạn kết."],
    "translate a shopping list":["My host family helped me ~ on my first day in Spain.", "Ngày đầu ở Tây Ban Nha, gia đình đón mình ở cùng đã giúp mình dịch danh sách mua sắm."],
    "copy a film review":["You can ~ into your notes for reference.", "Bạn có thể chép lại một bài đánh giá phim vào vở để tham khảo."],
    "print a book report":["Where can I ~ before class starts?", "Mình có thể in bài thu hoạch về sách ở đâu trước giờ học?"],
    "save a copy of a letter of apology":["Always ~ before you send it.", "Hãy luôn lưu một bản sao thư xin lỗi trước khi gửi."],
    "copy a short poem":["May I ~ into your guest book?", "Mình chép một bài thơ ngắn vào sổ lưu niệm của bạn được không?"],
    "print a fairy tale":["We want to ~ with drawings by the children.", "Bọn mình muốn in một truyện cổ tích có tranh minh họa do các em nhỏ vẽ."],
    "save a copy of a birthday message":["Can I ~ before I change phones?", "Mình lưu lại một bản tin nhắn chúc mừng sinh nhật trước khi đổi điện thoại được không?"],
    "read a thank-you note":["I was asked to ~ from the bride at the reception.", "Mình được nhờ đọc lời cảm ơn của cô dâu trong tiệc cưới."],
    "write a short story":["I'm trying to ~ in just a hundred words.", "Mình đang thử viết một truyện ngắn chỉ trong một trăm từ."],
    "translate a diary entry":["Grandma asked me to ~ for my cousins abroad.", "Bà nhờ mình dịch một trang nhật ký cho các anh chị em họ ở nước ngoài."],
    "copy a shopping list":["I can ~ from the fridge onto my phone in seconds.", "Mình chỉ mất vài giây để chép danh sách mua sắm dán trên tủ lạnh vào điện thoại."],
    "print a film review":["Could you ~ for each member of the class?", "Bạn có thể in cho mỗi bạn trong lớp một bản đánh giá phim không?"],
    "save a copy of a book report":["It's a good idea to ~ before uploading it.", "Bạn nên lưu một bản sao bài thu hoạch về sách trước khi tải bài lên."],
    "print a short poem":["I'd like to ~ inside the wedding invitation.", "Mình muốn in một bài thơ ngắn bên trong thiệp cưới."],
    "save a copy of a fairy tale":["Let's ~ to read on the plane.", "Mình lưu một bản truyện cổ tích để đọc trên máy bay nhé."],
    "read a birthday message":["The presenter offered to ~ from my family on the radio.", "Người dẫn chương trình ngỏ ý đọc lời chúc sinh nhật của gia đình mình trên sóng phát thanh."],
    "write a thank-you note":["I sat down to ~ to the nurse who looked after me.", "Mình ngồi xuống viết vài dòng cảm ơn cô điều dưỡng đã chăm sóc mình."],
    "translate a short story":["We're working together to ~ for the school magazine.", "Bọn mình đang cùng dịch một truyện ngắn cho tạp chí của trường."],
    "copy a diary entry":["The museum let us ~ by hand but wouldn't allow photos.", "Bảo tàng cho bọn mình chép tay một trang nhật ký nhưng không cho chụp ảnh."],
    "print a shopping list":["Can this recipe app ~ for the whole week?", "Ứng dụng nấu ăn này có in được danh sách mua sắm cho cả tuần không?"],
    "save a copy of a film review":["I wanted to ~ before the site closed down.", "Mình muốn lưu lại một bài đánh giá phim trước khi trang web đóng cửa."],
    "write a letter of apology":["It's hard to ~ when you're still angry.", "Thật khó viết thư xin lỗi khi mình vẫn còn giận."],
    "save a copy of a short poem":["I managed to ~ that my father had posted online.", "Mình đã lưu được một bản bài thơ ngắn mà bố đăng trên mạng."],
    "read a fairy tale":["My daughter asks me to ~ every night.", "Tối nào con gái mình cũng đòi mình đọc truyện cổ tích."],
    "write a birthday message":["There's just enough space to ~ below the photo.", "Bên dưới bức ảnh còn vừa đủ chỗ để viết lời chúc sinh nhật."],
    "translate a thank-you note":["Could you ~ for our Japanese hosts?", "Bạn dịch giúp một lá thư cảm ơn ngắn gửi những người chủ nhà Nhật Bản của chúng mình nhé?"],
    "print a diary entry":["Is there a way to ~ without showing the date?", "Có cách nào in một trang nhật ký mà không hiện ngày tháng không?"],
    "save a copy of a shopping list":["I often ~ so I can reuse it next week.", "Mình thường lưu lại danh sách mua sắm để tuần sau dùng tiếp."],
    "read a film review":["I never ~ before seeing the film.", "Mình không bao giờ đọc bài đánh giá phim trước khi xem phim."],
    "make a glass of orange juice":["Let me ~ before you leave.", "Để mình vắt cho bạn một ly nước cam trước khi bạn đi nhé."],
    "try a jug of fruit punch":["Shall we ~ and share it?", "Mình gọi thử một bình nước trái cây pha rồi cùng uống nhé?"],
    "pay for a vanilla shake":["Is this enough money to ~?", "Chừng này tiền có đủ trả cho một ly sữa lắc vani không?"],
    "make a pot of green tea":["I'll ~ while you cut the cake.", "Bạn cắt bánh đi, mình pha một ấm trà xanh."],
    "try a jug of lemonade":["It's hot. Shall we ~ with fresh mint?", "Trời nóng quá. Mình thử một bình nước chanh có bạc hà tươi nhé?"],
    "pay for a mango smoothie":["Can I use these points to ~?", "Mình dùng số điểm này để thanh toán một ly sinh tố xoài được không?"],
    "take a photo of a chocolate milkshake":["My first job was to ~ for a poster.", "Việc đầu tiên của mình là chụp ảnh một ly sữa lắc sô-cô-la để làm áp phích."],
    "ask for a large iced coffee":["If you ~ here, you get a cup full of ice and hardly any coffee.", "Ở đây mà gọi một ly cà phê đá lớn thì bạn sẽ nhận được một cốc đầy đá mà chẳng có mấy cà phê."],
    "order a pot of ginger tea":["Could we ~ for two, please?", "Cho bọn mình gọi một ấm trà gừng cho hai người nhé."],
    "make a strawberry smoothie":["You can ~ with frozen berries.", "Bạn có thể dùng dâu đông lạnh để làm một ly sinh tố dâu."],
    "try a glass of orange juice":["Would you like to ~ from our own trees?", "Bạn muốn uống thử một ly nước cam vắt từ cam nhà mình trồng không?"],
    "pay for a jug of fruit punch":["I'll ~ if you get the snacks.", "Bạn mua đồ ăn nhẹ thì mình trả tiền một bình nước trái cây pha nhé."],
    "try a pot of green tea":["We decided to ~ instead of our usual coffee.", "Bọn mình quyết định thử một ấm trà xanh thay vì uống cà phê như mọi khi."],
    "pay for a jug of lemonade":["How much did you ~ at the fair?", "Ở hội chợ bạn trả bao nhiêu tiền cho một bình nước chanh?"],
    "take a photo of a mango smoothie":["I need to ~ before the ice melts.", "Mình cần chụp ảnh một ly sinh tố xoài trước khi đá tan."],
    "ask for a chocolate milkshake":["Did you ~ or a vanilla one?", "Bạn gọi một ly sữa lắc sô-cô-la hay vani nhỉ?"],
    "order a large iced coffee":["Can I ~ without sugar?", "Cho mình gọi một ly cà phê đá lớn không đường được không?"],
    "make a pot of ginger tea":["Is there enough ginger left to ~?", "Chỗ gừng còn lại có đủ pha một ấm trà gừng không?"],
    "pay for a glass of orange juice":["Do I have to ~ separately, or is it included in breakfast?", "Một ly nước cam đã tính trong giá bữa sáng chưa hay mình phải trả riêng?"],
    "pay for a pot of green tea":["I'll ~ if you share it with me.", "Nếu bạn uống cùng thì mình sẽ trả tiền một ấm trà xanh."],
    "take a photo of a jug of lemonade":["Let's ~ out in the sunshine.", "Mình ra ngoài nắng chụp ảnh một bình nước chanh nhé."],
    "ask for a mango smoothie":["I heard you ~ with no added sugar.", "Mình nghe bạn gọi một ly sinh tố xoài không thêm đường."],
    "order a chocolate milkshake":["Can we ~ with two straws?", "Mình gọi một ly sữa lắc sô-cô-la kèm hai ống hút được không?"],
    "make a large iced coffee":["I use the leftover coffee to ~.", "Mình dùng phần cà phê còn lại để pha một ly cà phê đá lớn."],
    "try a pot of ginger tea":["Why not ~ on a cold evening?", "Tối lạnh thế này sao không thử một ấm trà gừng nhỉ?"],
    "take a photo of a glass of orange juice":["For today's photography lesson, we had to ~ by a window.", "Trong buổi học nhiếp ảnh hôm nay, bọn mình phải chụp một ly nước cam cạnh cửa sổ."],
    "take a photo of a pot of green tea":["Could you ~ next to these cups?", "Bạn chụp giúp mình một ấm trà xanh đặt cạnh mấy chiếc tách này nhé?"],
    "ask for a jug of lemonade":["Let's ~ with the ice on the side.", "Mình gọi một bình nước chanh và nhờ họ để đá riêng nhé."],
    "order a mango smoothie":["You can ~ from your phone.", "Bạn có thể đặt một ly sinh tố xoài ngay trên điện thoại."],
    "make a chocolate milkshake":["My brother taught me to ~ without a blender.", "Anh trai chỉ mình cách làm một ly sữa lắc sô-cô-la mà không cần máy xay."],
    "try a large iced coffee":["I'll ~ today. The small one was gone in a minute.", "Hôm nay mình sẽ thử một ly cà phê đá lớn. Lần trước ly nhỏ uống một phút đã hết."],
    "pay for a pot of ginger tea":["Where do I ~ if I sit outside?", "Nếu ngồi ngoài trời thì mình thanh toán tiền một ấm trà gừng ở đâu?"],
    "take a photo of a strawberry smoothie":["I'd like to ~ against a white background.", "Mình muốn chụp một ly sinh tố dâu trên nền trắng."],
    "ask for a pot of green tea":["Could you ~ when the waiter comes back?", "Khi phục vụ quay lại, bạn gọi giúp một ấm trà xanh nhé?"],
    "order a jug of lemonade":["Let's ~ for the kids.", "Mình gọi một bình nước chanh cho bọn trẻ nhé."],
    "make a mango smoothie":["One ripe mango is enough to ~.", "Một quả xoài chín là đủ để làm một ly sinh tố xoài."],
    "try a chocolate milkshake":["Would you like to ~ made with oat milk?", "Bạn có muốn thử một ly sữa lắc sô-cô-la làm từ sữa yến mạch không?"],
    "pay for a large iced coffee":["I only had enough cash to ~.", "Mình chỉ có đủ tiền mặt để trả cho một ly cà phê đá lớn."],
    "take a photo of a pot of ginger tea":["How do you ~ so the steam shows up?", "Làm sao chụp ảnh một ấm trà gừng mà vẫn thấy hơi nước bốc lên?"],
    "ask for a strawberry smoothie":["Can I ~ instead of the banana one that comes with lunch?", "Mình có thể xin một ly sinh tố dâu thay cho ly sinh tố chuối đi kèm bữa trưa không?"],
    "plan a family picnic":["Let's ~ while the kids are off school.", "Mình lên kế hoạch cho cả nhà đi dã ngoại dịp bọn trẻ được nghỉ học nhé."],
    "tell you about a walking tour":["Did I ~ we took through the old town?", "Mình kể bạn nghe về chuyến đi bộ tham quan phố cổ của bọn mình chưa?"],
    "postpone a camping trip":["We had to ~ because our tent leaked.", "Bọn mình phải hoãn chuyến cắm trại vì lều bị dột."],
    "organise a bike ride":["Our club wants to ~ along the river.", "Câu lạc bộ của mình muốn tổ chức một buổi đạp xe dọc bờ sông."],
    "tell you about a beach outing":["Let me ~ that ended in a thunderstorm.", "Để mình kể bạn nghe về chuyến đi biển kết thúc bằng một trận giông."],
    "invite friends to join us on a walking tour":["Can I ~ if there are still places left?", "Nếu còn chỗ thì mình mời bạn bè đi bộ tham quan cùng được không?"],
    "plan a boat trip":["We used a map of the islands to ~.", "Bọn mình dùng bản đồ các đảo để lên kế hoạch đi thuyền."],
    "join a fishing trip":["You don't need your own rod to ~.", "Bạn không cần có cần câu riêng mới được tham gia chuyến đi câu."],
    "postpone a group hike":["The guide decided to ~ until the trail reopened.", "Hướng dẫn viên quyết định hoãn chuyến đi bộ đường dài của cả nhóm cho đến khi đường mòn mở lại."],
    "organise a day trip":["Could we ~ to the coast by train?", "Mình tổ chức một chuyến đi tàu ra biển rồi về trong ngày được không?"],
    "postpone a family picnic":["We hate having to ~ at the last minute.", "Nhà mình rất ngại phải hoãn buổi dã ngoại gia đình vào phút chót."],
    "organise a camping trip":["Two parents offered to ~ for the class.", "Hai phụ huynh ngỏ ý tổ chức một chuyến cắm trại cho cả lớp."],
    "tell you about a bike ride":["Did I ever ~ I took across the border?", "Mình đã kể bạn nghe về lần mình đạp xe qua biên giới chưa?"],
    "invite friends to join us on a beach outing":["The school lets us ~ once a year.", "Mỗi năm trường cho phép bọn mình mời bạn bè đi biển cùng một lần."],
    "plan a walking tour":["This app helps you ~ around the city.", "Ứng dụng này giúp bạn lên kế hoạch đi bộ tham quan thành phố."],
    "join a boat trip":["Can children ~ without their parents?", "Trẻ em có thể tham gia chuyến đi thuyền mà không có bố mẹ đi cùng không?"],
    "postpone a fishing trip":["Strong winds made us ~ until Sunday.", "Gió lớn khiến bọn mình phải hoãn chuyến đi câu đến Chủ nhật."],
    "organise a group hike":["Would you help me ~ for beginners?", "Bạn giúp mình tổ chức một chuyến đi bộ đường dài theo nhóm cho người mới bắt đầu nhé?"],
    "tell you about a day trip":["I'd like to ~ that cost us less than ten pounds each.", "Mình muốn kể bạn nghe về một chuyến đi trong ngày mà mỗi người chỉ tốn chưa đến mười bảng."],
    "invite friends to join us on a weekend getaway":["We sometimes ~ in the mountains.", "Thỉnh thoảng bọn mình mời bạn bè lên núi nghỉ cuối tuần cùng."],
    "tell you about a camping trip":["Let me ~ where we forgot the tent.", "Để mình kể bạn nghe về lần đi cắm trại mà bọn mình quên mang lều."],
    "invite friends to join us on a bike ride":["You can ~ through the club's app.", "Bạn có thể dùng ứng dụng của câu lạc bộ để mời bạn bè cùng đi đạp xe."],
    "plan a beach outing":["Check the tide times before you ~.", "Nhớ xem giờ thủy triều lên xuống trước khi lên kế hoạch đi biển."],
    "join a walking tour":["Where can I ~ of the old market?", "Mình có thể tham gia chuyến đi bộ tham quan khu chợ cổ ở đâu?"],
    "postpone a boat trip":["Fog forced the captain to ~.", "Sương mù buộc thuyền trưởng phải hoãn một chuyến đi thuyền."],
    "organise a fishing trip":["My brother asked me to ~ for his birthday.", "Anh trai nhờ mình tổ chức một chuyến đi câu nhân dịp sinh nhật anh ấy."],
    "tell you about a group hike":["Did I ~ we went on last weekend?", "Mình đã kể bạn nghe về chuyến đi bộ đường dài cùng nhóm cuối tuần trước chưa?"],
    "invite friends to join us on a day trip":["There's room on the coach to ~ to Bath.", "Xe khách còn chỗ nên mình có thể mời bạn bè cùng đi Bath trong ngày."],
    "plan a weekend getaway":["Help me ~ as a surprise for Mum.", "Giúp mình lên kế hoạch cho một kỳ nghỉ cuối tuần để tạo bất ngờ cho mẹ nhé."],
    "tell you about a family picnic":["I have to ~ where a goat ate our sandwiches.", "Mình phải kể bạn nghe về buổi dã ngoại gia đình hôm bọn mình bị một con dê ăn mất bánh mì kẹp."],
    "invite friends to join us on a camping trip":["We usually ~ at the start of summer.", "Đầu hè bọn mình thường mời bạn bè đi cắm trại cùng."],
    "plan a bike ride":["Can we ~ that avoids the main road?", "Mình lên kế hoạch đạp xe theo một lộ trình tránh đường lớn được không?"],
    "join a beach outing":["New students can ~ on Saturday.", "Học sinh mới có thể tham gia chuyến đi biển vào thứ Bảy."],
    "postpone a walking tour":["The guide had to ~ because of the heat.", "Trời nóng quá nên hướng dẫn viên phải hoãn chuyến đi bộ tham quan."],
    "organise a boat trip":["Our hotel can ~ at sunset.", "Khách sạn của chúng tôi có thể tổ chức chuyến đi thuyền lúc hoàng hôn."],
    "tell you about a fishing trip":["Did Dad ~ he took with Grandpa?", "Bố đã kể bạn nghe về lần bố đi câu cùng ông chưa?"],
    "invite friends to join us on a group hike":["Please ask the guide before you ~.", "Bạn nhớ hỏi hướng dẫn viên trước khi mời bạn bè cùng tham gia chuyến đi bộ đường dài theo nhóm nhé."],
    "invite friends to a family picnic":["Is it all right to ~?", "Mời bạn bè đến buổi dã ngoại của gia đình có được không?"],
    "plan a camping trip":["How far ahead should we ~ in a national park?", "Nên lên kế hoạch cắm trại trong vườn quốc gia trước bao lâu?"],
    "join a bike ride":["I was nervous about asking to ~ with the club.", "Mình thấy hồi hộp khi xin tham gia một buổi đạp xe cùng câu lạc bộ."],
    "postpone a beach outing":["The school decided to ~ until the water was safe for swimming.", "Trường quyết định hoãn chuyến đi biển cho đến khi có thể bơi an toàn."],
    "organise a walking tour":["Local students helped us ~ of the village.", "Các bạn học sinh địa phương giúp bọn mình tổ chức chuyến đi bộ tham quan làng."],
    "tell you about a boat trip":["Did she ~ she took down the Mekong?", "Cô ấy đã kể bạn nghe về chuyến đi thuyền xuôi dòng Mê Kông chưa?"],
    "invite friends to join us on a fishing trip":["I want to ~ on the lake next month.", "Mình muốn mời bạn bè cùng đi câu trên hồ vào tháng tới."],
    "plan a group hike":["We're meeting tonight to ~ for next weekend.", "Tối nay bọn mình gặp nhau để lên kế hoạch đi bộ đường dài theo nhóm vào cuối tuần tới."],
    "join a day trip":["For an extra ten euros, you can ~ to the island.", "Trả thêm mười euro là bạn có thể tham gia chuyến đi ra đảo và về trong ngày."],
    "pick up my cousins":["I'm borrowing a van to ~ at the station.", "Mình mượn xe chở khách để ra ga đón mấy anh chị em họ."],
    "greet our guests from Hue":["Let's ~ with some hot tea.", "Mình pha trà nóng đón các vị khách từ Huế nhé."],
    "pick up our new neighbours":["Could you ~ on your way to the party?", "Trên đường đến bữa tiệc, bạn ghé đón mấy người hàng xóm mới của chúng ta nhé?"],
    "call the exchange students":["I'll ~ to check their flight times.", "Mình sẽ gọi cho các bạn học sinh trao đổi để xác nhận giờ bay."],
    "pick up my neighbours":["I promised to ~ from the airport tonight.", "Mình đã hứa tối nay sẽ ra sân bay đón mấy người hàng xóm."],
    "call my cousins":["I usually ~ on their birthdays.", "Mình thường gọi điện cho các anh chị em họ vào ngày sinh nhật của họ."],
    "introduce you to my old classmates":["Come to the reunion and I'll ~.", "Bạn đến buổi họp lớp nhé, mình sẽ giới thiệu bạn với các bạn học cũ của mình."],
    "say goodbye to my teammates":["I stayed after practice to ~.", "Mình nán lại sau buổi tập để chào tạm biệt đồng đội."],
    "greet my aunt and uncle":["I ran to the door to ~.", "Mình chạy ra cửa đón cô chú."],
    "pick up our guests from Hue":["Whose car can we use to ~?", "Mình có thể dùng xe của ai để đi đón các vị khách từ Huế?"],
    "call our new neighbours":["I'll ~ to ask if they need a hand.", "Mình sẽ gọi cho hàng xóm mới xem họ có cần giúp gì không."],
    "invite the exchange students":["Why don't we ~ to our picnic?", "Sao mình không mời các bạn học sinh trao đổi đi dã ngoại cùng nhỉ?"],
    "call my neighbours":["I should ~ about the noise upstairs.", "Mình nên gọi cho hàng xóm để nói chuyện về tiếng ồn trên tầng."],
    "invite my cousins":["Can I ~ to the wedding too?", "Mình mời cả anh chị em họ đến dự đám cưới được không?"],
    "introduce you to my grandparents":["I'd love to ~ when they come to visit.", "Khi ông bà đến chơi, mình rất muốn giới thiệu bạn với ông bà."],
    "say goodbye to my old classmates":["I went back to school to ~.", "Mình quay lại trường để chào tạm biệt các bạn học cũ."],
    "greet my teammates":["I took off my headphones to ~.", "Mình tháo tai nghe ra để chào đồng đội."],
    "pick up my aunt and uncle":["Can I borrow your car to ~?", "Cho mình mượn xe đi đón cô chú được không?"],
    "call our guests from Hue":["Please ~ and let them know dinner is ready.", "Bạn gọi điện báo cho các vị khách từ Huế biết bữa tối đã sẵn sàng nhé."],
    "invite our new neighbours":["Let's ~ over for coffee.", "Mình mời hàng xóm mới sang uống cà phê nhé."],
    "introduce you to the exchange students":["I can ~ at lunch.", "Bữa trưa mình có thể giới thiệu bạn với các bạn học sinh trao đổi."],
    "invite my neighbours":["I always ~ to our street party.", "Mình luôn mời hàng xóm đến dự tiệc của khu phố."],
    "introduce you to my cousins":["Let me ~ before they leave.", "Để mình giới thiệu bạn với mấy anh chị em họ trước khi họ về."],
    "say goodbye to my grandparents":["I woke up early to ~ before their trip.", "Mình dậy sớm để chào tạm biệt ông bà trước khi ông bà lên đường."],
    "greet my old classmates":["I stood by the school gate to ~.", "Mình đứng bên cổng trường để đón các bạn học cũ."],
    "pick up my teammates":["The coach asked me to ~ at six.", "Huấn luyện viên nhờ mình đi đón đồng đội lúc sáu giờ."],
    "call my aunt and uncle":["Remind me to ~ when we arrive.", "Đến nơi bạn nhớ nhắc mình gọi điện cho cô chú nhé."],
    "invite our guests from Hue":["Shall we ~ to join us for lunch?", "Mình mời các vị khách từ Huế cùng ăn trưa nhé?"],
    "introduce you to our new neighbours":["I'd like to ~. They have a son your age.", "Mình muốn giới thiệu bạn với hàng xóm mới. Họ có một cậu con trai bằng tuổi bạn."],
    "say goodbye to the exchange students":["We went to the airport to ~ at the end of term.", "Cuối học kỳ, bọn mình ra sân bay chào tạm biệt các bạn học sinh trao đổi."],
    "introduce you to my neighbours":["I'll ~ at the barbecue.", "Mình sẽ giới thiệu bạn với hàng xóm ở buổi tiệc nướng."],
    "say goodbye to my cousins":["I barely had time to ~ before the bus left.", "Mình chỉ vừa kịp chào tạm biệt mấy anh chị em họ trước khi xe buýt chạy."],
    "greet my grandparents":["I put down my book to ~.", "Mình đặt sách xuống để chào ông bà."],
    "pick up my old classmates":["I offered to ~ on the way to the reunion.", "Mình ngỏ ý ghé đón các bạn học cũ trên đường đi họp lớp."],
    "call my teammates":["I need to ~ about tomorrow's match.", "Mình cần gọi cho đồng đội để bàn về trận đấu ngày mai."],
    "invite my aunt and uncle":["We decided to ~ to stay for the weekend.", "Bọn mình quyết định mời cô chú đến ở chơi dịp cuối tuần."],
    "introduce you to our guests from Hue":["Before we start, let me ~.", "Trước khi bắt đầu, cho mình giới thiệu bạn với các vị khách từ Huế."],
    "say goodbye to our new neighbours":["Let's ~ before we head off on holiday.", "Mình chào tạm biệt hàng xóm mới trước khi đi nghỉ nhé."],
    "pick up the visiting team":["The club hired a bus to ~ from their hotel.", "Câu lạc bộ thuê xe buýt đến khách sạn đón đội khách."],
    "say goodbye to my neighbours":["I stopped next door to ~ before moving out.", "Trước khi chuyển đi, mình ghé nhà bên chào tạm biệt hàng xóm."],
    "greet my cousins":["I went out to ~ as their car pulled up.", "Thấy xe dừng lại, mình ra đón các anh chị em họ."],
    "pick up my grandparents":["It's my turn to ~ from the clinic.", "Đến lượt mình đi đón ông bà ở phòng khám."],
    "call my old classmates":["I'm going to ~ about a reunion.", "Mình định gọi cho các bạn học cũ để bàn chuyện họp lớp."],
    "invite my teammates":["I'd like to ~ to my birthday party.", "Mình muốn mời đồng đội đến dự tiệc sinh nhật."],
    "introduce you to my aunt and uncle":["Have we got time for me to ~?", "Mình còn đủ thời gian để giới thiệu bạn với cô chú không?"],
    "say goodbye to our guests from Hue":["I stepped outside to ~ as they got into the taxi.", "Mình bước ra ngoài chào tạm biệt các vị khách từ Huế khi họ lên taxi."],
    "greet our new neighbours":["We baked a cake to ~.", "Bọn mình nướng bánh để chào đón hàng xóm mới."],
    "pick up the exchange students":["Where should the driver ~ after the ceremony?", "Sau buổi lễ, tài xế nên đón các bạn học sinh trao đổi ở đâu?"],
    "wait outside the bakery":["I'll ~ with the dog.", "Mình sẽ đợi bên ngoài tiệm bánh cùng chú chó."],
    "meet you near the new supermarket":["Can I ~ after school instead?", "Tan học mình gặp bạn gần siêu thị mới thay vì chỗ cũ được không?"],
    "wait outside the local museum":["The doors open at ten. We can ~ until then.", "Mười giờ mới mở cửa. Trong lúc chờ, mình có thể đợi bên ngoài bảo tàng địa phương."],
    "meet you near the post office":["I'll ~ as soon as I finish work.", "Tan làm là mình sẽ gặp bạn gần bưu điện ngay."],
    "take a taxi to the town hall":["We're running late. Let's ~.", "Mình sắp muộn rồi. Đi taxi đến tòa thị chính nhé."],
    "stop by the bookshop":["Could you ~ and pick up my order?", "Bạn ghé qua hiệu sách lấy đơn hàng giúp mình được không?"],
    "walk past the cinema":["We always ~ on our evening walk.", "Tối nào đi dạo chúng mình cũng đi ngang qua rạp chiếu phim."],
    "take a taxi to the art gallery":["How much would it cost to ~ from here?", "Đi taxi từ đây đến phòng tranh thì hết bao nhiêu tiền?"],
    "meet you near the local museum":["Shall I ~ or at the hotel?", "Mình gặp bạn gần bảo tàng địa phương hay ở khách sạn nhé?"],
    "cycle to the post office":["It's quicker to ~ than to drive.", "Đạp xe đến bưu điện còn nhanh hơn đi ô tô."],
    "stop by the town hall":["I need to ~ to collect a form.", "Mình cần ghé qua tòa thị chính lấy một mẫu đơn."],
    "walk past the bookshop":["I always slow down when I ~.", "Lần nào đi bộ ngang qua hiệu sách mình cũng đi chậm lại."],
    "wait outside the cinema":["Let's ~ so Mai can find us.", "Mình đợi bên ngoài rạp chiếu phim cho Mai dễ tìm nhé."],
    "take a taxi to the new supermarket":["We could ~ and get the bus back.", "Mình có thể đi taxi đến siêu thị mới rồi về bằng xe buýt."],
    "cycle to the local museum":["Can we ~ along the river?", "Mình có thể đạp xe dọc bờ sông đến bảo tàng địa phương không?"],
    "take a taxi to the post office":["This box is heavy. Let's ~.", "Thùng này nặng quá. Mình đi taxi đến bưu điện nhé."],
    "stop by the train station":["I'll ~ to check the train times.", "Mình sẽ ghé qua ga tàu xem giờ tàu chạy."],
    "walk past the town hall":["You'll ~ just before you reach the river.", "Bạn sẽ đi bộ ngang qua tòa thị chính ngay trước khi tới bờ sông."],
    "wait outside the bookshop":["Please ~ while I pay for these books.", "Bạn đợi bên ngoài hiệu sách trong lúc mình thanh toán mấy cuốn này nhé."],
    "meet you near the cinema":["I'll ~ an hour before the film starts.", "Mình hẹn gặp bạn gần rạp chiếu phim một tiếng trước giờ chiếu nhé."],
    "take a taxi to the bakery":["We had to ~ to pick up the wedding cake.", "Bọn mình phải đi taxi đến tiệm bánh lấy bánh cưới."],
    "walk past the art gallery":["If you ~, you'll see a mural on the left.", "Nếu đi bộ ngang qua phòng tranh, bạn sẽ thấy một bức tranh tường bên trái."],
    "take a taxi to the local museum":["Is it worth paying to ~ when the bus is free?", "Xe buýt miễn phí rồi thì có đáng bỏ tiền đi taxi đến bảo tàng địa phương không?"],
    "walk past the train station":["Do you ~ on your way to work?", "Trên đường đi làm bạn có đi bộ ngang qua ga tàu không?"],
    "wait outside the town hall":["We'll ~ until the ceremony ends.", "Bọn mình sẽ đợi bên ngoài tòa thị chính đến khi buổi lễ kết thúc."],
    "meet you near the bookshop":["My bus is late. Can I ~ at six instead?", "Xe buýt của mình đến muộn. Mình dời giờ gặp bạn gần hiệu sách sang sáu giờ được không?"],
    "cycle to the cinema":["Do you ever ~ with your friends?", "Có bao giờ bạn đạp xe đến rạp chiếu phim cùng bạn bè không?"],
    "stop by the bakery":["Could we ~ for some fresh bread?", "Mình ghé qua tiệm bánh mua ít bánh mì mới ra lò nhé?"],
    "walk past the new supermarket":["I ~ every morning, but I've never been inside.", "Sáng nào mình cũng đi bộ ngang qua siêu thị mới mà chưa vào lần nào."],
    "wait outside the art gallery":["Where can our group ~ without blocking the entrance?", "Nhóm mình có thể đợi ở đâu bên ngoài phòng tranh để khỏi chắn lối vào?"],
    "stop by the local museum":["We have time to ~ before our train leaves.", "Trước giờ tàu chạy mình vẫn kịp ghé qua bảo tàng địa phương."],
    "walk past the post office":["When you ~, look for a blue gate.", "Khi đi bộ ngang qua bưu điện, bạn để ý tìm một cánh cổng màu xanh nhé."],
    "wait outside the train station":["I'll ~ so you can spot me from the bus.", "Mình sẽ đợi bên ngoài ga tàu để bạn dễ thấy mình từ trên xe buýt."],
    "meet you near the town hall":["I'd rather ~ than in the crowded square.", "Mình thích gặp bạn gần tòa thị chính hơn là ở quảng trường đông đúc."],
    "cycle to the bookshop":["It only takes five minutes to ~ from my flat.", "Từ căn hộ của mình đạp xe đến hiệu sách chỉ mất năm phút."],
    "take a taxi to the cinema":["If we miss the bus, we'll ~.", "Nếu lỡ xe buýt thì mình sẽ đi taxi đến rạp chiếu phim."],
    "walk past the bakery":["I can smell fresh bread whenever I ~.", "Lần nào đi bộ ngang qua tiệm bánh mình cũng ngửi thấy mùi bánh mì mới nướng."],
    "wait outside the new supermarket":["I'll ~ while you look for a parking space.", "Mình sẽ đợi bên ngoài siêu thị mới trong lúc bạn tìm chỗ đỗ xe."],
    "plant the rose bushes":["Let's ~ along the fence.", "Mình trồng mấy bụi hồng dọc hàng rào nhé."],
    "prune the tomato plants":["Do you use scissors to ~?", "Bạn có dùng kéo để tỉa cây cà chua không?"],
    "photograph the lemon trees":["I went back to ~ in bloom.", "Mình quay lại chụp ảnh những cây chanh vàng đang ra hoa."],
    "check on the grapevines":["Could you ~ while I'm away?", "Trong lúc mình đi vắng, bạn xem giúp mấy cây nho có ổn không nhé?"],
    "move the lavender plants":["Can we ~ away from the path?", "Mình chuyển mấy cây oải hương ra xa lối đi được không?"],
    "water the pepper plants":["Did anyone remember to ~ today?", "Hôm nay có ai nhớ tưới cây ớt không?"],
    "plant the apple trees":["We dug three holes to ~.", "Bọn mình đào ba hố để trồng mấy cây táo."],
    "prune the blueberry bushes":["I need thicker gloves to ~.", "Mình cần găng tay dày hơn để tỉa các bụi việt quất."],
    "photograph the jasmine plants":["Can I ~ for my school project?", "Mình chụp ảnh mấy cây hoa nhài để làm dự án ở trường được không?"],
    "check on the young trees":["Let's ~ to see if they survived the frost.", "Mình đi xem mấy cây non có sống sót qua đợt sương giá không nhé."],
    "prune the rose bushes":["Mum taught me to ~ without scratching my hands.", "Mẹ dạy mình cách tỉa bụi hồng sao cho tay không bị xước."],
    "photograph the tomato plants":["I ~ every week to see how fast they grow.", "Tuần nào mình cũng chụp ảnh mấy cây cà chua để xem chúng lớn nhanh đến đâu."],
    "check on the lemon trees":["I'll ~ as soon as I get home.", "Về đến nhà mình sẽ đi xem tình hình mấy cây chanh vàng ngay."],
    "move the grapevines":["Will we have to ~ when we rebuild the fence?", "Khi làm lại hàng rào, mình có phải chuyển mấy cây nho đi không?"],
    "water the lavender plants":["Should I ~ if the soil is still damp?", "Đất còn ẩm thì mình có nên tưới cây oải hương không?"],
    "plant the pepper plants":["There's room to ~ by the shed.", "Cạnh nhà kho còn chỗ để trồng mấy cây ớt."],
    "photograph the blueberry bushes":["Could you ~ from above?", "Bạn chụp ảnh các bụi việt quất từ trên xuống giúp mình nhé?"],
    "check on the jasmine plants":["I went outside to ~ after the heavy rain.", "Sau trận mưa lớn mình ra ngoài xem mấy cây hoa nhài có sao không."],
    "photograph the rose bushes":["A visitor asked if she could ~.", "Một vị khách nữ hỏi liệu cô ấy có thể chụp ảnh các bụi hồng không."],
    "check on the tomato plants":["I'll ~ before we leave for the weekend.", "Mình sẽ kiểm tra mấy cây cà chua trước khi đi chơi cuối tuần."],
    "move the lemon trees":["It's getting cold. Let's ~ indoors.", "Trời bắt đầu lạnh rồi. Mình chuyển mấy cây chanh vàng vào nhà nhé."],
    "water the grapevines":["We use rainwater to ~.", "Nhà mình dùng nước mưa để tưới nho."],
    "plant the lavender plants":["I'd like to ~ under the kitchen window.", "Mình muốn trồng oải hương dưới cửa sổ bếp."],
    "prune the pepper plants":["Can you show me how to ~?", "Bạn chỉ mình cách tỉa cây ớt nhé?"],
    "photograph the apple trees":["People come here in spring to ~.", "Mùa xuân mọi người đến đây để chụp ảnh những cây táo."],
    "check on the blueberry bushes":["On my way to the gate, I stopped to ~.", "Trên đường ra cổng, mình dừng lại kiểm tra các bụi việt quất."],
    "move the jasmine plants":["Help me ~ onto the balcony, please.", "Bạn giúp mình chuyển mấy cây hoa nhài ra ban công nhé."],
    "check on the rose bushes":["I always ~ after a windy night.", "Sau những đêm gió lớn mình luôn kiểm tra các bụi hồng."],
    "water the lemon trees":["This hose is too short to ~.", "Vòi này ngắn quá, không với tới chỗ mấy cây chanh vàng để tưới."],
    "plant the grapevines":["Grandpa wants to ~ beside the old wall.", "Ông muốn trồng nho cạnh bức tường cũ."],
    "prune the lavender plants":["I forgot to ~ last year.", "Năm ngoái mình quên tỉa oải hương."],
    "photograph the pepper plants":["Wait until the peppers turn red to ~.", "Đợi đến khi quả ớt chuyển đỏ rồi hãy chụp ảnh cây nhé."],
    "check on the apple trees":["Who will ~ while we're on holiday?", "Ai sẽ trông chừng mấy cây táo khi nhà mình đi nghỉ?"],
    "move the rose bushes":["We had to ~ to make room for a swing.", "Nhà mình phải dời những bụi hồng để lấy chỗ lắp xích đu."],
    "water the tomato plants":["It's your turn to ~ tonight.", "Tối nay đến lượt bạn tưới cây cà chua."],
    "plant the lemon trees":["Is it too late to ~ this spring?", "Giờ mới trồng chanh vàng thì có muộn quá cho mùa xuân này không?"],
    "prune the grapevines":["They hired two workers to ~.", "Họ thuê hai người cắt tỉa cây nho."],
    "photograph the lavender plants":["I got up early to ~ before the crowds arrived.", "Mình dậy sớm để chụp ảnh oải hương trước khi đông người."],
    "check on the pepper plants":["Could you ~ and tell me if they need water?", "Bạn xem giúp mấy cây ớt có cần tưới không rồi báo mình nhé."],
    "move the apple trees":["We'll need a truck to ~ to the new orchard.", "Mình cần xe tải để chuyển mấy cây táo sang vườn mới."],
    "put away my skateboard":["Dad asked me to ~ so nobody would trip over it.", "Bố bảo mình cất ván trượt đi để không ai vấp phải."],
    "go back for my guitar":["We were halfway to rehearsal when I realised I'd have to ~.", "Đi được nửa đường đến chỗ tập mình mới nhận ra phải quay lại lấy đàn ghi-ta."],
    "bring my laptop":["Do I have to ~ to the workshop?", "Mình có phải mang theo máy tính xách tay đến buổi tập huấn không?"],
    "clean my camera":["Can you show me how to ~ after a day at the beach?", "Bạn chỉ mình cách vệ sinh máy ảnh sau một ngày ở biển nhé?"],
    "clean my sports bag":["I need to ~. A bottle of shampoo leaked inside it.", "Mình phải giặt túi thể thao vì chai dầu gội bị rò ra trong túi."],
    "bring my suitcase":["Is there enough room in the boot for me to ~?", "Cốp xe có đủ chỗ để mình mang theo va li không?"],
    "put away my umbrella":["I'll ~ as soon as we get indoors.", "Vào nhà là mình sẽ cất ô ngay."],
    "clean my suitcase":["I use a soft brush to ~ after every trip.", "Sau mỗi chuyến đi mình dùng bàn chải mềm để vệ sinh va li."],
    "put away my sleeping bag":["I'll ~ once it's completely dry.", "Khi nào túi ngủ khô hẳn mình sẽ cất đi."],
    "look after my skateboard":["Will you ~ while I'm in the shop?", "Bạn trông ván trượt giúp mình trong lúc mình vào cửa hàng nhé?"],
    "put away my camera":["I'd better ~ before the sand gets in.", "Mình nên cất máy ảnh trước khi cát lọt vào."],
    "go back for my umbrella":["It started raining, so I had to ~.", "Trời bắt đầu mưa nên mình phải quay lại lấy ô."],
    "clean my guitar":["What should I use to ~ without scratching the finish?", "Mình nên dùng gì để lau đàn ghi-ta mà không làm xước lớp sơn?"],
    "look after my tablet":["Mum agreed to ~ while I went swimming.", "Mẹ nhận trông máy tính bảng giúp mình trong lúc mình đi bơi."],
    "bring my skateboard":["Should I ~ to the park today?", "Hôm nay ra công viên mình có nên mang theo ván trượt không?"],
    "look after my umbrella":["Could you ~ while I try on this coat?", "Bạn giữ ô giúp mình trong lúc mình thử áo khoác này nhé?"],
    "look after my sleeping bag":["Can you ~ while I put up the tent?", "Bạn trông túi ngủ giúp mình trong lúc mình dựng lều được không?"],
    "bring my tablet":["I forgot to ~ to class this morning.", "Sáng nay mình quên mang máy tính bảng đến lớp."],
    "find my guitar":["I can't ~ anywhere. Did you lend it to someone?", "Mình tìm mãi chẳng thấy đàn ghi-ta. Bạn cho ai mượn rồi à?"],
    "go back for my laptop":["I left the office early but had to ~.", "Mình rời văn phòng sớm nhưng phải quay lại lấy máy tính xách tay."],
    "clean my backpack":["Can I ~ in the washing machine?", "Mình giặt ba lô bằng máy được không?"],
    "look after my sports bag":["Would you ~ while I get changed?", "Bạn trông túi thể thao giúp mình trong lúc mình thay đồ nhé?"],
    "bring my sleeping bag":["Do I need to ~ on the school trip?", "Chuyến đi sắp tới của trường mình có cần mang theo túi ngủ không?"],
    "look after my laptop":["Could you ~ while I order coffee?", "Bạn trông máy tính xách tay giúp mình trong lúc mình đi gọi cà phê nhé?"],
    "clean my umbrella":["How do I ~ without damaging the fabric?", "Làm sao để vệ sinh ô mà không làm hỏng vải?"],
    "move the wooden bench":["It took two of us to ~ out of the rain.", "Phải hai người bọn mình mới khiêng được ghế băng gỗ vào chỗ khô ráo."],
    "measure the bathroom cabinet":["Could you ~? I need to know how wide the shelves are.", "Bạn đo tủ trong phòng tắm giúp mình nhé? Mình cần biết các ngăn rộng bao nhiêu."],
    "move the kitchen table":["Let's ~ closer to the window.", "Mình kê bàn bếp gần cửa sổ hơn nhé."],
    "measure the wooden bench":["I'll ~ to see if three people can sit on it.", "Mình sẽ đo ghế băng gỗ xem có đủ chỗ cho ba người ngồi không."],
    "move the bedside table":["Can you help me ~ so I can plug in the lamp?", "Bạn giúp mình dịch tủ đầu giường ra để mình cắm đèn nhé?"],
    "measure the kitchen table":["I forgot to ~ before buying the tablecloth.", "Mình quên đo bàn bếp trước khi mua khăn trải bàn."],
    "repair the bedroom door":["The landlord sent someone to ~ because it wouldn't close.", "Chủ nhà đã cho người đến sửa cửa phòng ngủ vì cửa không đóng được."],
    "measure the bedside table":["We should ~ before ordering a glass top.", "Mình nên đo tủ đầu giường trước khi đặt tấm kính phủ mặt tủ."],
    "move the bookshelf":["Please take the books off before we ~.", "Bạn lấy hết sách xuống trước khi mình chuyển kệ sách nhé."],
    "measure the shoe rack":["Let's ~ to see if it fits behind the door.", "Mình đo kệ giày xem có vừa chỗ sau cửa không nhé."],
    "repair the bathroom cabinet":["I can ~ if you find the missing hinge.", "Nếu bạn tìm được chiếc bản lề bị mất thì mình có thể sửa tủ trong phòng tắm."],
    "clean the window frame":["Use an old toothbrush to ~ around the edges.", "Dùng bàn chải đánh răng cũ để lau sạch các mép khung cửa sổ."],
    "clean the garden gate":["I'll ~ once the mud dries.", "Đợi bùn khô rồi mình sẽ lau sạch cổng vườn."],
    "move the bedroom door":["The builder wants to ~ to the other end of the wall.", "Thợ xây muốn chuyển cửa phòng ngủ sang đầu kia của bức tường."],
    "measure the bookshelf":["Did you ~ to check whether it would fit in the lift?", "Bạn đã đo kệ sách xem có vừa thang máy không?"],
    "move the window frame":["Could you help me ~ into the garage before it rains?", "Bạn giúp mình khiêng khung cửa sổ vào gara trước khi trời mưa nhé?"],
    "move the garden gate":["We'll have to ~ to make room for a driveway.", "Mình sẽ phải dời cổng vườn để chừa chỗ làm lối xe vào."],
    "repair the bedside table":["Dad used wood glue to ~.", "Bố dùng keo dán gỗ để sửa tủ đầu giường."],
    "measure the window frame":["Can you ~ for the new blinds?", "Bạn đo khung cửa sổ để lắp rèm mới giúp mình nhé?"],
    "stop by the shopping centre":["I'll ~ to pick up your glasses.", "Mình sẽ ghé qua trung tâm mua sắm để lấy kính cho bạn."],
    "cycle to the shopping centre":["It takes me twenty minutes to ~.", "Mình mất hai mươi phút đạp xe đến trung tâm mua sắm."],
    "take a taxi to the shopping centre":["Shall we ~ and walk home?", "Mình đi taxi đến trung tâm mua sắm rồi đi bộ về nhé?"],
    "meet you near the shopping centre":["I can ~ in ten minutes.", "Mười phút nữa mình có thể gặp bạn gần trung tâm mua sắm."],
    "wait outside the shopping centre":["I'll ~ with the bags while you get the car.", "Mình sẽ trông đồ và đợi bên ngoài trung tâm mua sắm trong lúc bạn đi lấy xe."],
    "change the extra baggage allowance":["We need to ~ for the return flight.", "Chúng tôi cần thay đổi hạn mức hành lý bổ sung cho chuyến bay về."],
    "pay for the extra baggage allowance":["Can I ~ at the airport?", "Tôi có thể trả phí hành lý bổ sung tại sân bay không?"],
    "acknowledge a customer query":["Even if you need time to investigate, you should ~ promptly.", "Dù cần thời gian tìm hiểu, bạn vẫn nên sớm báo cho khách biết đã nhận được thắc mắc của họ."],
    "follow up on a customer query":["I'm calling to ~ about delivery times.", "Tôi gọi để hỏi xem thắc mắc của khách hàng về thời gian giao hàng đã được xử lý đến đâu rồi."],
    "log a customer query":["Do I need an account number to ~?", "Tôi có cần số tài khoản để ghi nhận thắc mắc của khách hàng vào hệ thống không?"],
    "return the application form":["Please ~ by post before 15 May.", "Vui lòng gửi trả đơn đăng ký qua đường bưu điện trước ngày 15 tháng 5."],
    "schedule the annual conference":["Let's ~ for a week when hotels are cheaper.", "Chúng ta hãy chọn tuần có giá phòng khách sạn thấp hơn để tổ chức hội nghị thường niên."],
    "open the annual conference":["The new director will ~ with a tribute to our founder.", "Giám đốc mới sẽ khai mạc hội nghị thường niên bằng bài phát biểu tri ân người sáng lập."],
    "attend the annual conference":["Two interns won travel grants to ~.", "Hai thực tập sinh được hỗ trợ chi phí đi lại để tham dự hội nghị thường niên."],
    "take a picture of the stray dog":["Could you ~ so we can find its owner?", "Bạn chụp giúp mình một tấm ảnh chú chó đi lạc để tìm chủ cho nó nhé?"],
    "play with the stray dog":["Please don't ~ until the vet has checked it over.", "Đừng chơi với chú chó đi lạc cho đến khi bác sĩ thú y khám cho nó xong nhé."],
    "tell you about a weekend getaway":["Did I ever ~ we took last spring?", "Mình đã kể cho bạn nghe về chuyến nghỉ cuối tuần hồi mùa xuân vừa rồi chưa?"],
    "replace the dining chairs":["Do we need to ~ or just the cushions?", "Mình cần thay cả ghế ăn hay chỉ thay đệm thôi?"],
    "repair the dining chairs":["A carpenter offered to ~ for half the price of new ones.", "Một bác thợ mộc nhận sửa ghế ăn với giá chỉ bằng nửa giá mua mới."],
    "clean the dining chairs":["Could you ~ before our guests arrive?", "Bạn lau sạch ghế ăn trước khi khách đến nhé?"],
    "paint the dining chairs":["Let's ~ outside so we don't get paint on the floor.", "Mình mang ghế ăn ra ngoài sơn để khỏi dây sơn ra sàn nhé."],
    "wash my striped shirt":["Can I ~ with the dark clothes?", "Mình giặt chung áo sơ mi sọc với đồ tối màu được không?"],
    "iron my striped shirt":["I still have to ~ before the interview.", "Trước buổi phỏng vấn mình còn phải ủi áo sơ mi sọc."],
    "fold my striped shirt":["Could you ~ and pop it in the drawer?", "Bạn gấp áo sơ mi sọc của mình rồi cất vào ngăn kéo giúp mình nhé?"],
    "pack my striped shirt":["Should I ~ or the plain blue one?", "Mình nên mang theo áo sơ mi sọc hay chiếc áo xanh trơn?"],
    "hang up my striped shirt":["I'll ~ so it doesn't crease.", "Mình sẽ treo áo sơ mi sọc lên cho khỏi nhăn."],
    "mend my striped shirt":["Do you have any blue thread? I need to ~.", "Bạn có chỉ xanh không? Mình cần khâu lại áo sơ mi sọc."],
    "wash my summer shorts":["I need to ~ before we leave for the beach.", "Mình phải giặt quần đùi trước chuyến đi biển."],
    "mend my summer shorts":["I'll ~ tonight. There's a hole in the pocket.", "Tối nay mình sẽ khâu lại quần đùi vì túi quần bị thủng."],
    "pack my cotton pyjamas":["I always ~ when I stay at Grandma's.", "Lần nào ngủ lại nhà bà mình cũng mang theo bộ đồ ngủ cotton."],
    "weigh the courgettes":["Should I ~ before or after trimming the ends?", "Mình nên cân bí ngòi trước hay sau khi cắt bỏ hai đầu?"],
    "measure the dining chairs":["Could you ~ before I order the cushions?", "Bạn đo ghế ăn giúp mình trước khi mình đặt đệm nhé?"],
    "say goodbye to the visiting team":["We stayed behind to ~ after the match.", "Sau trận đấu, bọn mình ở lại chào tạm biệt đội khách."],
    "invite the visiting team":["Let's ~ to dinner after the match.", "Mình mời đội khách đi ăn tối sau trận đấu nhé."],
    "pay for a strawberry smoothie":["Can I ~ with this voucher?", "Mình dùng phiếu này để trả tiền cho một ly sinh tố dâu được không?"],
    "take a photo of a jug of fruit punch":["Could you ~ for the summer menu?", "Bạn chụp giúp mình một bình nước trái cây pha để đưa vào thực đơn mùa hè nhé?"],
    "copy a fairy tale":["It took me three evenings to ~ by hand.", "Mình mất ba buổi tối mới chép tay xong một truyện cổ tích."],
    "copy a short story":["We had to ~ into our notebooks and underline the verbs.", "Bọn mình phải chép một truyện ngắn vào vở rồi gạch chân các động từ."],
    "translate a film review":["For homework, we had to ~ from French into English.", "Bài tập về nhà là dịch một bài đánh giá phim từ tiếng Pháp sang tiếng Anh."],
    "print a letter of apology":["Where can I ~ without anyone else seeing it?", "Mình có thể in thư xin lỗi ở đâu để người khác không đọc được?"],
    "join a family picnic":["Would you like to ~ in the park on Sunday?", "Bạn muốn đi dã ngoại cùng gia đình mình ở công viên vào Chủ nhật không?"],
    "join a weekend getaway":["Can I still ~ if I leave on Saturday morning?", "Nếu sáng thứ Bảy mới đi thì mình còn tham gia chuyến nghỉ cuối tuần được không?"],
    "postpone a day trip":["A rail strike made us ~ to York.", "Do nhân viên đường sắt đình công, bọn mình phải hoãn chuyến đi York trong ngày."],
    "listen to a new arrangement":["Let's ~ of the song before we start rehearsing.", "Trước khi tập, mình cùng nghe bản phối mới của bài hát nhé."],
    "look for the golden retriever":["Two volunteers went out to ~ after it escaped from the shelter.", "Hai tình nguyện viên đi tìm chú chó Golden Retriever sau khi nó chạy khỏi trạm cứu hộ."],
    "approve the grant proposal":["Only the trustees can ~.", "Chỉ hội đồng quản trị quỹ mới có quyền phê duyệt đề xuất xin tài trợ."],
    "skip the annual conference":["I may have to ~ this year because of a scheduling conflict.", "Năm nay có lẽ tôi phải bỏ lỡ hội nghị thường niên vì trùng lịch."],
    "cancel the annual conference":["The floods forced us to ~.", "Lũ lụt buộc chúng tôi phải hủy hội nghị thường niên."],
    "postpone the annual conference":["Can we ~ until the repairs are finished?", "Chúng ta có thể hoãn hội nghị thường niên đến khi sửa chữa xong không?"],
    "archive the application form":["We must ~ once the selection process is over.", "Sau khi tuyển chọn xong, chúng ta phải lưu trữ đơn đăng ký."],
    "file the application form":["You can ~ online or by post.", "Bạn có thể nộp đơn đăng ký trực tuyến hoặc qua đường bưu điện."],
    "investigate a customer query":["We may need more time to ~ about an old invoice.", "Chúng tôi có thể cần thêm thời gian để tìm hiểu thắc mắc của khách hàng về một hóa đơn cũ."],
    "forecast industrial expansion":["Economists use orders for machinery to ~.", "Các nhà kinh tế dựa vào đơn đặt hàng máy móc để dự báo mức tăng trưởng của ngành công nghiệp."],
    "analyse foreign investment":["We use company records to ~ by country of origin.", "Chúng tôi dùng hồ sơ doanh nghiệp để phân tích đầu tư nước ngoài theo quốc gia xuất xứ."],
    "quantify foreign investment":["It is difficult to ~ when ownership records are incomplete.", "Khó xác định quy mô đầu tư nước ngoài khi hồ sơ sở hữu không đầy đủ."],
    "forecast foreign investment":["Analysts use announced projects to ~ for the coming year.", "Các nhà phân tích dựa vào những dự án đã công bố để dự báo đầu tư nước ngoài trong năm tới."],
    "quantify industrial expansion":["Can we use electricity consumption to ~?", "Có thể dựa vào lượng điện tiêu thụ để đo mức độ mở rộng sản xuất công nghiệp không?"],
    "analyse industrial expansion":["The authors use satellite images to ~ along the coast.", "Các tác giả dùng ảnh vệ tinh để phân tích sự mở rộng của các khu công nghiệp ven biển."],
    "overlook gender differences":["Studies with small samples can easily ~.", "Các nghiên cứu có cỡ mẫu nhỏ rất dễ bỏ sót khác biệt về giới."],
    "highlight inequalities in access":["Researchers mapped bus routes to ~ to healthcare.", "Các nhà nghiên cứu lập bản đồ tuyến xe buýt để làm rõ sự bất bình đẳng trong tiếp cận dịch vụ y tế."],
    "compare inequalities in access":["We used travel times to ~ to schools across districts.", "Chúng tôi dựa vào thời gian đi lại để so sánh mức độ bất bình đẳng trong tiếp cận trường học giữa các huyện."],
    "compare regional sayings":["The children interviewed their grandparents to ~ about the weather.", "Các em phỏng vấn ông bà để so sánh tục ngữ về thời tiết ở các vùng."],
    'neglect land use planning':['Poorly coordinated agencies may ~.','Các cơ quan phối hợp không tốt có thể ~.'],
    'neglect traffic management':['A council focused only on housing may ~.','Nếu chỉ quan tâm đến nhà ở, hội đồng có thể ~.'],
    'overlook inequalities in access':['A survey conducted entirely online may ~.','Một khảo sát hoàn toàn trực tuyến có thể ~.'],
    'overlook variations in pay':['A single average can lead us to ~.','Chỉ nhìn vào một số trung bình có thể khiến ta ~.'],
    'underestimate preventable deaths':['Incomplete records can lead officials to ~.','Hồ sơ không đầy đủ có thể khiến cơ quan chức năng đánh giá thấp số ca tử vong có thể phòng tránh.'],
    'underestimate smoking rates':['People who rely on self-reported data may ~.','Người chỉ dựa vào dữ liệu tự khai có thể ~.'],
    'shortlist qualified applicants':['Our first task is to ~ for interview.','Việc đầu tiên của chúng tôi là đưa những ứng viên đủ tiêu chuẩn vào danh sách phỏng vấn.'],
    'compare regional price differences':['The report lets us ~ across product categories.','Báo cáo giúp chúng tôi so sánh mức chênh lệch giá giữa các vùng theo từng nhóm sản phẩm.']
}
phraseFamilies.forEach((line,index)=>{
 const [family,verbs,objects]=line.split('|')
 const parts=s=>s.split(',').map(pair=>pair.split(':'))
 const actions=parts(verbs),nouns=parts(objects),course=Math.floor(index/16)
 const actionsForTopic=actionScenes.slice(6*index,6*index+6)
 const skip=skippedPairs[index]?.slice()||[]
 for(const k of [59,48,37])if(skip.length<2&&!skip.includes(k))skip.push(k)
 for(let round=0;round<6;round++){
  const id=phraseUnits.length
  const [frame,vn,tip]=phraseFrames[course*16+(index+round*3)%16]
  const words=[]
  nouns.forEach(([noun,meaning],k)=>{
   if(skip.includes(round*10+k))return
   const v=(round+k)%actions.length
   const [baseVerb,action]=actions[v]
   const verb=baseVerb==='invite friends to'&&noun!=='a family picnic'?'invite friends to join us on':baseVerb
   const en=verb+' '+noun
   const vi=verb==='log'?'ghi nhận '+meaning+' vào hệ thống':en==='file the application form'?'nộp đơn đăng ký':verb==='slice'?'thái '+meaning+' thành lát':verb==='dice'?'thái '+meaning+' thành hạt lựu':verb==='grate'?'bào '+meaning+' thành sợi':verb==='feed'?'cho '+meaning+' ăn':verb==='shortlist'?'đưa '+meaning+' vào danh sách rút gọn':verb==='pack'&&index===0?'xếp '+meaning+' vào hành lý':action+' '+meaning
   const [scene,translated]=k<6?actionsForTopic[v]:objectScenes[index*4+k-6]
   const natural=specificScenes[en]
   const rendered=(natural?.[1]||translated).replace('~',vi).replace('#',meaning)
   const translation=meaning.endsWith(" của mình")&&/\bmình /i.test(rendered)?rendered.replace(' của mình',''):rendered
   words.push({en,vi,verb,action:en==="file the application form"?"nộp":action,noun,meaning,unit:id,slot:words.length,s:(natural?.[0]||scene).replace('~',en),translation})
  })
  phraseUnits.push({id,course,title:family+' · '+(round+1),family,frame,vn,tip,words})
 }
})

const grammarExamples=`wash my denim shirt
slice the cucumbers
measure the garden gate
find my camera
call my grandparents
water the rose bushes
pack my work trousers
take a taxi to the train station
collect the notebooks
stop by the bakery
introduce you to my cousins
book a river cruise
say goodbye to my teammates
dice the carrots
borrow the dictionaries
bring my laptop
prepare the annual budget
review the quarterly report
inspect the export goods
approve the spending plan
attend the planning session
print the company newsletter
notify the main supplier
schedule the committee meeting
lease the downtown office
postpone the staff meeting
verify monthly sales figures
dispatch the spare parts
explain the leave policy
replace the printing press
shut down the conveyor belt
launch a pilot project
estimate birth rates
model sea level rise
compare learning outcomes
protect coastal wetlands
prioritise pedestrian safety
measure workplace stress
phase out fuel subsidies
assess coastal erosion
reconsider the initial hypothesis
estimate life expectancy
reduce the risk of infection
compare employment rates
validate experimental data
restore mangrove forests
investigate barriers to employment
document changes in rainfall`.split('\n')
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
const grammarWords=(()=>{
 const lookup=new Map(phraseUnits.flatMap(u=>u.words).map(w=>[w.en,w]))
 return grammarExamples.map(en=>lookup.get(en))
})()
function frameTest(course,part){
 const start=course*16+part*4
 const questions=frameQuestions.slice(start,start+4).map((raw,j)=>{
  const id=start+j,[a,...wrong]=raw.split('|')
  const [frame,vn,tip]=phraseFrames[id]
  const w=grammarWords[id]
  const sentence=frame.replace('~',w.en)
  const translated=id===3?'Cuối cùng mình cũng tìm được máy ảnh rồi.':vn.replace('~',w.vi).replace(' của mình','')
  const reasons=frameReasons[id].split('|')
  return {phraseTest:true,course,skill:'Ngữ pháp',p:frame.replace(a,'___').replace('~',w.en)+'\n'+translated,a,o:desk.shuffle([a,...wrong]),phraseNotes:Object.fromEntries(wrong.map((x,k)=>[x,reasons[k]])),e:sentence+' — '+translated+' · '+tip}
 })
 desk.quiz(desk.shuffle(questions),120,names[course]+' · Cấu trúc '+(part+1),'<button onclick="studyHub.units('+course+')">Chọn đề khác</button>')
}
// Keep near-synonyms out of the same question, including pairs of distractors.
const overlappingActions=[['order','ask for'],['play','perform'],['file','archive'],['explain','clarify'],['greet','pick up'],['return','exchange'],['examine','assess'],['book','confirm'],['monitor','track'],['analyse','interpret'],['study','interpret'],['measure','estimate'],['explain','interpret'],['review','revise'],['assess','investigate']]
function distinctPhrase(x,y){
 if(x.en===y.en||x.vi===y.vi)return false
 if(!x.noun||!y.noun)return true
 if(x.noun===y.noun)return !overlappingActions.some(pair=>pair.includes(x.verb)&&pair.includes(y.verb))
 if(x.verb!==y.verb)return true
 return ![['my neighbours','our new neighbours'],['the family dog','the puppy'],['a loyalty programme','a rewards programme'],['academic performance','learning outcomes'],['the central claim','the main argument']].some(pair=>pair.includes(x.noun)&&pair.includes(y.noun))
}
function phraseExplanation(w,other,u){
 const stem=w.verb?'“'+w.verb+'” diễn đạt hành động “'+w.action+'”, còn “'+w.noun+'” là “'+w.meaning+'”.':'Cụm “'+w.en+'” có nghĩa là “'+w.vi+'”.'
 const notes=Object.create(null)
 for(const x of other){
  notes[x.en]=x.noun&&x.noun===w.noun?'Cả hai đều nhắc đến “'+w.meaning+'”, nhưng “'+x.verb+'” nghĩa là “'+x.action+'”. Ở đây cần “'+w.action+'”.':x.verb===w.verb&&x.verb?'Cùng hành động “'+w.action+'” nhưng “'+x.noun+'” chỉ “'+x.meaning+'”, không khớp “'+w.meaning+'”.':x.verb?'“'+x.verb+'” là “'+x.action+'”, khác với “'+w.action+'”. Cả cụm có nghĩa là “'+x.vi+'”.':'“'+x.en+'” nghĩa là “'+x.vi+'”. Câu này cần nghĩa “'+w.vi+'”.'
 }
 const hint=w.s===u.frame.replace('~',w.en)?u.tip:''
 return {e:w.s+' — '+w.translation+' · '+stem+(hint?' '+hint:''),notes}
}
function phraseChoices(q,choice){
 if(!q.phraseNotes)return ''
 return '<details class="choiceReview"><summary>Phân biệt các lựa chọn</summary><ul>'+q.o.filter(x=>x!==q.a).map(x=>'<li><b>'+safe(x)+'</b>'+(x===choice?' · Bạn chọn':'')+'<br>'+safe(q.phraseNotes[x])+'</li>').join('')+'</ul></details>'
}

Object.assign(studyHub,{
 refreshSavedPhrases(){
  const words=this.data.words||{}
  for(const [old,w] of Object.entries(words)){
   if(!old.startsWith('invite friends to a '))continue
   const current=phraseUnits[w.unit]?.words[w.slot]
   if(!current||current.en!==old.replace('invite friends to ','invite friends to join us on ')||Object.hasOwn(words,current.en))continue
   words[current.en]={...w,...current,p:current.s.replace(current.en,'___')}
   delete words[old]
  }
 },
 savedWords(){
  const list=Object.values(this.data.words||{}).map(w=>{
   const current=phraseUnits[w.unit]?.words[w.slot]
   return {...w,...(current?.en===w.en?current:{}),personal:true}
  })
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
  const frameId=phraseFrames.findIndex(([frame])=>frame===u.frame)
  const sample=grammarWords[frameId]
  const illustrated=sample?'<p lang="en">'+safe(u.frame.replace('~',sample.en))+'</p><small>'+safe(frameId===3?'Cuối cùng mình cũng tìm được máy ảnh rồi.':u.vn.replace('~',sample.vi).replace(' của mình',''))+'</small>':''
  desk.modal(u.title,'<div class="filters"><button onclick="studyHub.backToUnits('+u.course+')">← Chủ đề</button><button onclick="studyHub.notes()">Sổ tay</button><button onclick="studyHub.unitTest('+i+')">Làm đề</button><button onclick="studyHub.unitTest('+i+',true)">Nghe chọn nghĩa</button></div><details><summary>Tự viết và nghe chép</summary><p>Gõ lại câu tiếng Anh sau khi nghe hoặc điền cụm từ dựa vào bản dịch. Không giới hạn thời gian.</p><div class="filters"><button onclick="studyHub.unitTest('+i+',2)">Chép chính tả</button><button onclick="studyHub.unitTest('+i+',3)">Viết cụm từ</button></div></details><section class="panel"><b>'+safe(u.frame.replace('~','…'))+'</b><p>'+safe(u.vn.replace('~','…'))+'</p>'+safe(u.tip)+illustrated+'</section><h3>Cụm từ theo ngữ cảnh</h3>'+u.words.map(w=>this.phraseRow(w)).join('')+'<div class="filters"><button onclick="studyHub.unit('+list[(pos+list.length-1)%list.length].id+')">← Bài trước</button><button onclick="studyHub.unit('+list[(pos+1)%list.length].id+')">Bài tiếp →</button></div>')
 },
 unitMenu(i,listening){
  const u=phraseUnits[i]
  const next=phraseUnits.slice(i+1).find(x=>x.course===u.course)
  return '<div class="filters"><button onclick="studyHub.unit('+i+')">Xem bài</button><button onclick="studyHub.backToUnits('+u.course+')">Chọn đề khác</button>'+(next?'<button onclick="studyHub.unitTest('+next.id+','+listening+')">Đề tiếp theo →</button>':'')+'</div>'
 },
 unitTest(i,mode=0){
  mode=Number(mode)
  const listening=mode===1
  const u=phraseUnits[i]
  const qs=u.words.map((w,j)=>{
   if(mode===2||mode===3){
    const dictate=mode===2
    return {phraseTest:true,phraseUnit:i,practiceMode:mode,course:u.course,skill:dictate?'Nghe':'Viết',
     p:dictate?'Nghe và gõ lại toàn bộ câu tiếng Anh.':w.translation+'\n'+w.s.replace(w.en,'___'),
     listenVi:w.translation,listen:dictate?w.s:'',a:dictate?w.s:w.en,o:[],full:true,
     e:w.s+' — '+w.translation+' · '+w.en+' — '+w.vi}
   }
   const reverse=listening||j%2===1,a=reverse?w.vi:w.en
   const pool=desk.shuffle(u.words.filter(x=>distinctPhrase(x,w)))
   const others=[]
   if(u.family){
    const related=phraseUnits.filter(x=>x.family===u.family).flatMap(x=>x.words).filter(x=>x.en!==w.en)
    for(const match of [x=>x.verb===w.verb,x=>x.noun===w.noun]){
     const pick=desk.shuffle(related.filter(x=>match(x)&&[w,...others].every(y=>distinctPhrase(x,y))))[0]
     if(pick)others.push(pick)
    }
   }
   for(const x of pool)if(others.length<3&&others.every(y=>distinctPhrase(x,y)))others.push(x)
   const {e,notes}=phraseExplanation(w,others,u)
   const phraseNotes=Object.fromEntries(others.map(x=>[reverse?x.vi:x.en,(reverse?'“'+x.en+'” · ':'')+notes[x.en]]))
   const p=reverse?'Cụm “'+w.en+'” trong câu sau nghĩa là gì?\n'+w.s:w.translation+'\n'+w.s.replace(w.en,'___')
   return {phraseTest:true,phraseUnit:i,course:u.course,skill:listening?'Nghe':'Từ vựng',
    p:listening?'Chọn nghĩa của cụm từ vừa nghe.':p,listenVi:w.vi,listen:listening?w.en:'',a,
    o:desk.shuffle([a,...Object.keys(phraseNotes)]),e,phraseNotes}
  })
  desk.quiz(desk.shuffle(qs),mode?0:180,['Đề ','Nghe · ','Chép chính tả · ','Viết cụm · '][mode]+(i+1)+' · '+u.title,this.unitMenu(i,mode))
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

// Flat numeric pairs avoid repeating section prefixes and JSON keys in every report.
function packExamTimes(i,times){
 const out=[],offset=tests[i].sections[0].n
 for(const [key,ms] of Object.entries(times||{})){
  const [part,n]=key.split('-').map(Number)
  if((part===0||part===1)&&Number.isFinite(ms))out.push(part*offset+n,ms)
 }
 return out
}
function reportTimes(r){
 if(!Array.isArray(r.durations))return Object.entries(r.times||{})
 const offset=tests[r.i].sections[0].n,out=[]
 for(let j=0;j+1<r.durations.length;j+=2){
  const k=r.durations[j]
  out.push([k<offset?'0-'+k:'1-'+(k-offset),r.durations[j+1]])
 }
 return out
}
