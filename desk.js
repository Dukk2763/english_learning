// Personal study tools. No account credentials are written to the backup.
const desk={
 get data(){return learning.workspace??={}},
 save(){saveLearning()},
 dialog:null, hits:[], timer:null,
 modal(title,html){
  this.endPair?.()
  if(this.dialog?.querySelector('#quickForm'))stopPlayback()
  const d=this.dialog??=document.body.appendChild(document.createElement('dialog'))
  d.className='studyDrawer'
  d.innerHTML='<div class="drawerTitle"><h3>'+safe(title)+'</h3><button aria-label="Đóng" onclick="desk.dialog.close()">×</button></div>'+html
  d.querySelector('.drawerTitle').insertAdjacentHTML('afterend',drawerHelp(title,d))
  d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}
  if(!d.open)d.showModal()
  d.onclose=()=>{if(!d.open){this.endPair?.();if(d.querySelector("#quickForm,#sceneListen,#sceneHint,#detailSound"))stopPlayback();upgrade.cleanup?.();clearInterval(this.timer);studyHub.refreshDrafts();refreshSkillMenu()}}
  d.scrollTop=0
 },
 init(){
  for(let i=0;clips.length<200&&i<164;i++){
   const w=picWords[Math.floor(i*1000/164)]
   clips.push({l:{title:picTopics[w.t].title+' · '+w.en,course:0},text:w.example,path:'audio/pic-'+w.id+'-example.mp3',k:0})
  }
  document.addEventListener('play',e=>this.loop(e.target),true)
  studyHub.init()
  const bar=document.querySelector('.bar')
  const search=document.createElement('button')
  search.className='tool deskSearch'
  search.setAttribute('aria-label','Tìm toàn bộ học liệu')
  search.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'
  search.onclick=()=>this.search()
  bar.insertBefore(search,bar.querySelector('.tool'))
  const dock=document.createElement('div')
  dock.id='studyDock'
  dock.setAttribute('role','navigation')
  dock.setAttribute('aria-label','Lối tắt học tập')
  dock.innerHTML=['Trang chủ','Học tập','Luyện thi','Ôn tập','Cá nhân'].map((x,i)=>'<button onclick="'+['show(0)','show(1)','show(6)','mistakes()','desk.home()'][i]+'"><svg viewBox="0 0 24 24"><path d="'+['M3 10L12 3 21 10V21H15V14H9V21H3Z','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M5 4H19V21H5ZM9 9H15M9 13H15M9 17H12','M3 11A9 9 0 1 1 5 18M3 4V11H10M12 7V12L15 14','M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14T20 21Z'][i]+'"/></svg>'+x+'</button>').join('')
  const topButton=document.createElement('button')
  topButton.id='studyTop'
  topButton.title='Lên đầu trang'
  topButton.setAttribute('aria-label','Lên đầu trang')
  topButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14M12 21V8m-6 6 6-6 6 6"/></svg>Đầu trang'
  topButton.onclick=()=>{
   main.tabIndex=-1
   main.focus({preventScroll:true})
   window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  document.body.appendChild(topButton)
  const home=dock.firstElementChild
  home.title='Về trang chủ'
  home.onclick=()=>{
   if(main.querySelector('.timerbar')&&!confirm('Đồng hồ vẫn chạy khi rời bài thi. Về trang chủ?'))return
   show(0)
  }
  document.querySelector('.brand').title='Về trang chủ'
  const updateTop=()=>{
   dock.classList.toggle('scrolled',scrollY>160)
   topButton.hidden=scrollY<Math.max(260,innerHeight*.65)
  }
  addEventListener('scroll',updateTop,{passive:true})
  updateTop()
  document.body.appendChild(dock)
  this.mobileViewport()
  document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();this.search()}
   if(e.key==='Escape')document.body.classList.remove('readingFocus')
  })
  addEventListener('scroll',()=>{clearTimeout(this.scroller);const path=routePath();this.scroller=setTimeout(()=>{if(path===routePath())this.rememberY(path)},150)},{passive:true})
  addEventListener('pagehide',()=>this.rememberY(routePath()))
  this.font(this.data.size||100)
  const seen=new Set(wordData.pairs.map(x=>norm(x[0])))
  for(const [en,vi,at] of Object.values(wordData.examples).flat()){
   if(wordData.pairs.length>=2000)break
   if(en&&vi&&at&&en.length<120&&en.split(' ').length>=3&&!seen.has(norm(en))){wordData.pairs.push([en,vi,at]);seen.add(norm(en))}
  }
  for(const w of picWords){
   if(wordData.pairs.length>=2000)break
   if(pictureTranslations[w.id]&&!seen.has(norm(w.example))){
    wordData.pairs.push([w.example,pictureTranslations[w.id],'Lingo · '+w.en]);seen.add(norm(w.example))
   }
  }
  wordData.pairs.push(...practiceData[0])
  upgrade.init()
 },
 rememberY(path){try{sessionStorage.setItem('lingoY'+path,String(scrollY))}catch{}},
 font(n){this.data.size=Math.min(130,Math.max(90,Number(n)||100));document.documentElement.style.setProperty('--studySize',this.data.size+'%')},
 remember(path,title,state){
  if(!restoring&&routePath()!==path)this.rememberY(routePath())
  if(!/^\/(bai-hoc|hoc\/|mat-goc\/|tu-vung-tranh\/|thi-thu\/|thi-thpt\/|chep-chinh-ta\/|tu-hoc\/|luyen-tap\/|goc-hoc\/)/.test(path)||path.startsWith('/hoc/settings'))return
  const label=title+(path.startsWith('/hoc/patterns/')?' · '+(patternTopics[+path.split('/')[3]]?.title||''):'')+(path.startsWith('/bai-hoc/')&&state.queue&&!state.result?' · Câu '+(state.pos+1):'')
  const family=path.split('/cau/')[0]
  const rec={path,label,state:path.startsWith('/bai-hoc/')?JSON.parse(JSON.stringify(state)):{}}
  const list=this.data.recent||[]
  if(list[0]?.path===path&&list[0].label===label&&!state.queue)return
  this.data.recent=[rec,...list.filter(r=>r.path.split('/cau/')[0]!==family)].slice(0,12)
  this.save()
 },
 open(r){
  if(!r||!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/i.test(r.path))return
  this.rememberY(routePath())
  history.pushState(r.state||{},'',staticSite?'#'+r.path:r.path)
  route()
 },
 recent(){
  const r=this.data.recent?.[0]
  return r?'<button class="item continueStudy" onclick="desk.open(desk.data.recent[0])"><span><small>Tiếp tục học</small>'+safe(r.label)+'</span>'+arrow+'</button>':''
 },
 mobileViewport(){
  const root=document.documentElement,viewport=window.visualViewport
  const fields='textarea,input:not([type]),input:is([type=text],[type=search],[type=number],[type=email],[type=password],[type=tel],[type=url]),[contenteditable=true]'
  let width=innerWidth,delay,turn=false
  const adjust=()=>{
   const field=document.activeElement?.matches(fields)?document.activeElement:null
   const height=viewport?.height||innerHeight,offset=viewport?.offsetTop||0
   const keyboard=!!field&&(!viewport||viewport.scale===1)&&(innerHeight-height>85||height<330)
   root.classList.toggle('typingMobile',keyboard)
   root.style.setProperty('--visibleH',height+'px')
   root.style.setProperty('--visibleTop',offset+'px')
   if(field&&(keyboard||turn)){
    const rect=field.getBoundingClientRect()
    const top=field.closest('dialog')?offset:Math.max(offset,main.querySelector('.timerbar')?.getBoundingClientRect().bottom||0)
    if(rect.top<top+5||rect.bottom>height+offset-8){
     field.scrollIntoView({block:rect.height>height-70?'start':'center',inline:'nearest',behavior:'instant'})
     if(!field.closest('dialog')&&height<innerHeight-85){
      const box=field.getBoundingClientRect()
      const delta=box.bottom-(offset+height-8)
      if(delta>0)window.scrollBy({top:Math.min(delta,Math.max(0,box.top-top-4)),behavior:'instant'})
     }
    }
   }else if(turn&&!document.querySelector('dialog[open]')){
    const active=main.querySelector('.timerbar')&&el('map')&&session?.end?el('q'+session.lastQuestion):null
    const target=active||main.querySelector('.sheetRow:focus-within')||main.querySelector('#patternQuiz,#zeroChoices,#picChoices,#usageQuiz')
    if(target&&scrollY>80)target.scrollIntoView({block:'start',behavior:'instant'})
   }
   turn=false
  }
  const update=()=>{
   if(Math.abs(width-innerWidth)>80){turn=true;setMobileMenu(false)}
   width=innerWidth
   clearTimeout(delay);delay=setTimeout(adjust,110)
  }
  window.addEventListener('resize',update)
  viewport?.addEventListener('resize',update)
  document.addEventListener('focusin',update)
  document.addEventListener('focusout',update)
  adjust()
 },
 after(){
  if(!el('studyDock'))return
  clearInterval(this.timer)
  document.body.classList.remove('readingFocus')
  this.dialog?.close()
  // Vocabulary updates its filter URL after render.
  const path=main.querySelector('#search')?'/tu-vung':routePath()
  const exam=!!main.querySelector('.timerbar')
  const compact=exam||!!main.querySelector('#patternQuiz,#feedback,#picChoices,#typedPlus,#tileBank')
  document.body.classList.toggle('studyCompact',compact)
  studyHub.page(path,exam)
  if(el("learnTools"))upgrade.panel()
  const active=path==='/'?0:page===6?2:path.includes('loi-sai')||path.includes('cau-sai')||path.includes('/the-tu/')?3:path.startsWith('/goc-hoc')?4:[1,2,4,5,7].includes(page)?1:-1
  Array.from(el('studyDock').children).slice(0,5).forEach((b,i)=>b.setAttribute('aria-current',active===i?'page':'false'))
  if(path==='/'||path==='/khoa-hoc'||path==='/tien-do'){const r=this.recent();if(r)main.insertAdjacentHTML('afterbegin',r)}
  if(path!=='/'&&!exam&&path!=='/goc-hoc'){
   const tools=document.createElement('div')
   tools.className='studyTools'
   tools.innerHTML='<button onclick="desk.search()">Tìm bài</button><button onclick="desk.notes()">Ghim · Ghi chú</button><button onclick="document.body.classList.toggle(\'readingFocus\')">Tập trung</button>'
   if(compact){
    const fold=document.createElement('details')
    fold.className='compactActions'
    fold.innerHTML='<summary>Công cụ học</summary>'
    fold.append(tools)
    main.prepend(fold)
   }else main.prepend(tools)
  }
  if(!main.querySelector('.activityGuide')){
   const guide=pageHelp(path)
   if(guide){
    const anchor=main.querySelector('#saving')||main.querySelector('h2')||main.querySelector('.studyTools')
    const target=anchor?.parentElement.classList.contains('row')?anchor.parentElement:anchor
    const html=helpSteps(exam?'Cách làm và nộp bài':'Hướng dẫn học và làm bài',guide,true)
    if(target)target.insertAdjacentHTML('afterend',html)
    else main.insertAdjacentHTML('afterbegin',html)
   }
  }
  if(restoring&&!compact&&!exam)try{const y=Number(sessionStorage.getItem('lingoY'+path));if(y>0)requestAnimationFrame(()=>{if(routePath()===path)scrollTo(0,y)})}catch{}
 },
 notes(){
  const p=routePath(),d=this.data
  const pins=d.pins??={}
  const notes=d.notes??={}
  this.modal('Ghi chú bài học','<p>'+safe(document.title)+'</p><textarea id="studyNote" rows="5" maxlength="3000" placeholder="Ghi lại điểm cần nhớ…">'+safe(notes[p]||'')+'</textarea><label><input type="checkbox" id="studyPin" '+(pins[p]?'checked':'')+'> Ghim bài này</label><div class="filters"><button id="studyKeep">Lưu</button><button id="studyIssue">Báo lỗi câu hỏi</button></div><small>Phản hồi lưu trên máy và có trong bản sao lưu.</small>')
  el('studyKeep').onclick=()=>{
   if(el('studyPin').checked)pins[p]={path:p,label:document.title,state:history.state?.queue?history.state:{}};else delete pins[p]
   if(el('studyNote').value.trim())notes[p]=el('studyNote').value.trim();else delete notes[p]
   this.save();this.dialog.close()
  }
  el('studyIssue').onclick=()=>{
   const msg=el('studyNote').value.trim()
   if(!msg){el('studyNote').placeholder='Hãy mô tả lỗi trước khi lưu';el('studyNote').focus();return}
   ;(d.issues??=[]).push({date:dayKey(),path:p,note:msg,question:main.querySelector('#patternQuiz h3,main h3')?.innerText||document.title})
   this.save();this.dialog.close()
  }
 },
 search(){
  this.modal('Tìm học liệu','<input type="search" id="studyQuery" placeholder="Tên bài, cụm từ, nghĩa, kỹ năng…" aria-label="Từ khóa"><div class="filters"><select id="studyCourse" aria-label="Khóa học"><option value="-1">Tất cả khóa</option>'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><select id="studyStatus" aria-label="Tiến độ"><option value="">Mọi trạng thái</option><option>Chưa học</option><option>Đang học</option><option>Đã làm</option></select></div><div id="studyResults"></div>')
  const rows=[]
  const add=(title,kind,c,run,status='',text='')=>rows.push({title,kind,c,run,status,text:norm(title+' '+kind+' '+(names[c]||'')+' '+text)})
  lessons.forEach((l,i)=>add(l.title,l.type,l.course,()=>intro(i),done(i)?'Đã làm':this.data.recent?.some(r=>r.path.startsWith('/bai-hoc/'+(i+1)+'/'))?'Đang học':'Chưa học',l.tip))
  patternTopics.forEach(t=>add(t.en.replace('~','___'),'Cấu trúc · '+t.title,t.course,()=>lab('patterns',t.i),Object.hasOwn(learning.patternScores||{},t.i)?'Đã làm':this.data.recent?.some(r=>r.path.startsWith('/hoc/patterns/'+t.i+'/'))?'Đang học':'Chưa học',t.words.map(w=>w.example+' '+w.translation).join(' ')))
  for(let i=0;i<42;i++)add(zeroLabel(i),'Mất gốc',0,()=>zeroOpen(i),zeroPassed(i)?'Đã làm':zeroProgress.best[i]!=null?'Đang học':'Chưa học')
  this.frames.forEach((g,i)=>g.rows.forEach(r=>add([r.head,g.form,g.tail].join(" "),"Mẫu kết hợp · "+r.vi,-1,()=>this.framesPage(i))))
  tests.forEach((t,i)=>{const a=readAttempt(i);add(t.name,'Thi thử',isToe(i)?1:2,()=>openExam(i),a?.done?'Đã làm':a?'Đang học':'Chưa học')})
  schoolPapers.forEach(p=>add('THPT '+p.year,'Đề gốc',-1,()=>schoolPaper(p.year,false,true)))
  for(let c=0;c<3;c++)for(let k=0;k<3;k++)skillLibraryRows(c,k).forEach(t=>add(t.name,['Listening','Reading','Writing'][k],c,()=>k===2?writeTask(t.id):usageQuiz(t.id),'',t.text||t.prompt||''))
  menu.filter(x=>!['admin','friends','chat'].includes(x[0])).forEach(([k,t,s])=>add(t,'Tự học',-1,()=>lab(k),'',s))
  deck.forEach(w=>add(w.en,'Từ vựng · '+w.vi,w.topic.course,()=>lookupBox(w.en),learning.cards[w.key]?'Đã làm':'Chưa học'))
  const draw=(limit=25)=>{
   const q=norm(el('studyQuery').value),c=+el('studyCourse').value,s=el('studyStatus').value
   this.hits=rows.filter(x=>(c===-1||x.c===c)&&(!s||x.status===s)&&x.text.includes(q)).sort((a,b)=>rank(a)-rank(b))
   function rank(x){const t=norm(x.title);return t===q?0:t.startsWith(q)?1:t.includes(q)?2:3}
   el('studyResults').innerHTML='<small>'+this.hits.length+' kết quả</small>'+this.hits.slice(0,limit).map((r,i)=>'<button class="item" onclick="upgrade.query();desk.dialog.close();desk.hits['+i+'].run()"><span>'+safe(r.title)+'<small>'+safe([r.kind,names[r.c],r.status].filter(Boolean).join(' · '))+'</small></span></button>').join('')+(limit<this.hits.length?'<button class="link" id="studyMore">Xem thêm</button>':'')
   if(el('studyMore'))el('studyMore').onclick=()=>draw(limit+25)
  }
  for(const node of this.dialog.querySelectorAll('input,select'))node.oninput=()=>draw()
  el('studyQuery').insertAdjacentHTML('afterend','<div id="recentQuery" class="filters">'+(this.data.queries||[]).map((q,i)=>'<button onclick="el(\'studyQuery\').value=desk.data.queries['+i+'];el(\'studyQuery\').oninput()">'+safe(q)+'</button>').join('')+((this.data.queries||[]).length?'<button onclick="desk.data.queries=[];desk.save();el(\'recentQuery\').remove()">Xóa lịch sử</button>':'')+'</div>')
  draw();el('studyQuery').focus()
 },

 keys(){return Object.keys(localStorage).filter(k=>synced.includes(k)||/^lingo(?:\.exam\.\d+\.\d+|:\/(?:thi-thpt\/\d{4}(?:\/goc|:practice1)|de-cum-tu\/\d+))$/.test(k))},
 liveRecords(){
  const records=Object.fromEntries(this.keys().map(k=>[k,JSON.parse(progressStore.get(k))]))
  // Include unsaved changes even when the browser rejected the last write.
  records.lingoPractice1=learning
  records.lingoV1=scores
  for(const [i,attempt] of Object.entries(volatile))if(unsavedExams.has(+i))records[key(i)]=attempt
  return records
 },
 backupText(){
  return JSON.stringify({format:'lingo-1',records:this.liveRecords()})
 },
 backup(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([this.backupText()],{type:'application/json'}))
  a.download='lingo-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },
 async restore(f,merge=false){
  if(!f)return
  try{
   if(f.size>12000000)throw Error()
   const {format,records}=JSON.parse(await f.text(),(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/<[a-z!/]/i.test(v))throw Error()
    return v
   })
   if(format!=='lingo-1'||!records?.lingoPractice1?.cards)throw Error()
   const profile=records.lingoPractice1
   for(const k of ['stars','cards','errors','dict','days'])if(!profile[k]||typeof profile[k]!=='object'||Array.isArray(profile[k]))throw Error()
   for(const arr of [profile.placement,profile.history,profile.workspace?.recent])if(arr!=null&&!Array.isArray(arr))throw Error()
   if(profile.workspace&&(typeof profile.workspace!=='object'||Array.isArray(profile.workspace)))throw Error()
   for(const field of ['quizzes','words','quizNotes','dictDrafts']){
    const data=profile.workspace?.[field]
    if(data!=null&&(typeof data!=='object'||Array.isArray(data)))throw Error()
   }
   if(Object.values(profile.workspace?.dictDrafts||{}).some(v=>typeof v!=='string'))throw Error()
   const pairs=Object.entries(records)
   for(const [k,v] of pairs){
    if(!synced.includes(k)&&!/^lingo(?:\.exam\.\d+\.\d+|:\/(?:thi-thpt\/\d{4}(?:\/goc|:practice1)|de-cum-tu\/\d+))$/.test(k))throw Error()
    if(!v||typeof v!=='object')throw Error()
   }
   if(merge){
    const next={},counts=[],ws=profile.workspace||{}
    let conflicts=0
    for(const field of ['words','quizNotes']){
     const incoming=ws[field]??{},dest=next[field]={...this.data[field]}
     if(typeof incoming!=='object'||Array.isArray(incoming))throw Error()
     let n=0
     for(const [k,v] of Object.entries(incoming)){
      if(field==='words'?v?.en!==k||typeof v.vi!=='string'||['s','p','translation'].some(a=>v[a]!=null&&typeof v[a]!=='string'):typeof v!=='string')throw Error()
      if(Object.hasOwn(dest,k)){if(JSON.stringify(dest[k])!==JSON.stringify(v))conflicts++;continue}
      dest[k]=v;n++
     }
     counts.push(n)
    }
    const msg='Thêm '+counts[0]+' từ và '+counts[1]+' ghi chú bài tập. Giữ bản trên máy này cho '+conflicts+' mục khác nội dung. Điểm và bài đang làm giữ nguyên.'
    if(!counts.some(Boolean))return alert(msg)
    if(!confirm(msg+' Tiếp tục gộp từ bản sao của bạn?'))return
    const before=[this.data.words,this.data.quizNotes]
    Object.assign(this.data,next)
    try{this.save()
     const saved=JSON.parse(progressStore.get('lingoPractice1')).workspace
     for(const k in next)if(JSON.stringify(saved[k])!==JSON.stringify(next[k]))throw Error()
    }catch(e){[this.data.words,this.data.quizNotes]=before;throw e}
    return alert('Đã gộp sổ tay và ghi chú bài tập.')
   }
   const exams=pairs.filter(([k])=>k.startsWith('lingo.exam.')||k.startsWith('lingo:/')).length
   const preview=Object.keys(profile.cards).length+' thẻ đã luyện · '+Object.keys(profile.workspace?.words||{}).length+' từ trong sổ · '+exams+' lượt thi.'
   if(!confirm(preview+'\nKhôi phục '+pairs.length+' mục? Tiến độ hiện tại trên trình duyệt này sẽ bị thay thế. Chỉ dùng tệp do bạn tự xuất.'))return
   await upgrade.snapshot(false,true)
   progressStore.replace(pairs.map(([k,v])=>[k,JSON.stringify(v)]),this.keys())
   studyHub.reloading=true;flushListening=null;clearTimeout(dictSaveTimer)
   location.reload()
  }catch{alert('Không thể khôi phục. Kiểm tra định dạng tệp và dung lượng trình duyệt.')}
 },
 practiceStats(){
  const stats=this.data.practiceDays||{}
  return '<details><summary>Hiệu quả luyện nhanh · 7 và 30 ngày</summary><p>Tính cả lượt làm lại. Câu chưa trả lời không tính vào độ chính xác.</p>'+[7,30].map(n=>{
   const period=offset=>Object.entries(stats).filter(([date])=>date>=dayKey(1-n-offset)&&date<=dayKey(-offset)).reduce((r,[,x])=>({total:r.total+x.total,correct:r.correct+x.correct,time:r.time+x.time}),{total:0,correct:0,time:0})
   const now=period(0),last=period(n)
   const rate=x=>Math.round(100*x.correct/x.total)
   const delta=last.total?rate(now)-rate(last):null
   return '<p><b>'+n+' ngày qua</b><br>'+(now.total?now.correct+'/'+now.total+' lượt đúng · '+rate(now)+'% · '+Math.round(now.time/now.total)+' giây/câu'+(delta===null?'':'<br>So với '+n+' ngày trước đó, '+(delta===0?'tỷ lệ đúng không đổi':(delta>0?'tăng ':'giảm ')+Math.abs(delta)+' điểm phần trăm')):'Chưa có lượt trả lời.')+'</p>'
  }).join('')+'</details>'
 },
 quizNote(q,title){
  const wrap=document.createElement('details')
  wrap.id='quizNotePanel'
  wrap.innerHTML='<summary>Ghi chú hoặc báo lỗi câu này</summary><label>Nội dung<textarea rows="3" maxlength="1500"></textarea></label><div class="filters"><button type="button">Lưu ghi chú</button><button type="button">Báo lỗi</button></div><small role="status">Lưu trên thiết bị này và trong bản sao lưu.</small>'
  const input=wrap.querySelector('textarea'),status=wrap.querySelector('small')
  const key=title+' · '+q.p+(q.listen?' · '+(q.reflex?q.listen:q.a):'')
  input.value=this.data.quizNotes?.[key]||''
  wrap.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const note=input.value.trim()
   if(!note){status.textContent='Hãy nhập nội dung trước khi lưu.';input.focus();return}
   if(i){
    ;(this.data.issues??=[]).push({date:dayKey(),path:location.hash,note,question:key})
    b.disabled=true
   }else (this.data.quizNotes??={})[key]=note
   this.save()
   status.textContent=i?'Đã lưu báo lỗi trên thiết bị.':'Đã lưu vào sổ tay.'
  })
  el('quickResult').after(wrap)
 },
 home(k='',i=0){
  if(k==='conversation')return this.conversation(Math.min(199,Math.max(0,Math.floor(i))))
  if(k==='reading')return studyHub.reading(i)
  if(k==='syntax')return studyHub.syntax(i)
  if(k==='speaking')return this.speaking(i)
  if(k==='essay')return this.essay(i)
  if(k==='frames')return this.framesPage(i)
  if(k==='basic')return this.foundation(Math.min(77,Math.max(0,Math.floor(i))))
  if(k==='reader')return this.reader(Math.floor(i))
  page=7;visit('/goc-hoc','Không gian cá nhân')
  const d=this.data
  const days=Object.entries(learning.days)
  const due=deck.filter(w=>learning.cards[w.key]?.day<=dayKey())
  const list=rows=>rows.map((r,i)=>'<button class="item" onclick="desk.open(desk.items['+(this.items.push(r)-1)+'])"><span>'+safe(r.label)+'<small>'+safe(d.notes?.[r.path]||'')+'</small></span></button>').join('')||'<p>Chưa có bài.</p>'
  this.items=[]
  const remaining=Math.round((Date.parse(d.date)-Date.parse(dayKey()))/86400000)
  render('<h2>Không gian cá nhân</h2>'+(typeof lingoFeatures!=='undefined'?lingoFeatures.hubSwitcherHTML('desk'):'')+'<p class="small deskSub" style="margin:-6px 0 12px">Quản lý mục tiêu ngày thi, bài đã ghim, ghi chú cá nhân, bộ đề luyện nhanh và sao lưu dữ liệu.</p>'+this.hub()+this.practiceStats()+
   '<section class="panel deskGoal"><h3>Mục tiêu '+(remaining>=0?'· Còn '+remaining+' ngày':'')+'</h3><label>Ngày thi <input type="date" value="'+safe(d.date||'')+'" onchange="desk.data.date=this.value;desk.save();desk.home()"></label><div class="testgrid">'+[7,30,365].map(n=>{
    const a=days.filter(([day])=>day>=dayKey(1-n)&&day<=dayKey())
    return '<p><b>'+n+' ngày qua</b><br>'+a.length+' ngày học · '+a.reduce((s,x)=>s+Number(x[1]),0)+' lượt</p>'
   }).join('')+'</div><p>'+due.length+' thẻ đến hạn · '+due.filter(w=>learning.cards[w.key].day<dayKey(-3)).length+' thẻ trễ hơn 3 ngày</p>'+link('Ôn thẻ đến hạn','desk.play(0,true)')+'</section>'+
   '<div class="testgrid"><section><h3>Đã ghim và ghi chú</h3>'+list(Object.values({...Object.fromEntries(Object.keys(d.notes||{}).map(path=>[path,{path,label:path}])),...d.pins}))+'</section><section><h3>Học gần đây</h3>'+list(d.recent||[])+'</section></div>'+
   '<details><summary>Tốc độ đọc</summary>'+(d.speeds||[]).map(x=>'<p>'+safe(x.date)+' · '+Number(x.speed)+' từ/phút</p>').join('')+'</details><details><summary>Lịch sử thi</summary>'+(learning.history||[]).map(x=>'<p>'+safe(x)+'</p>').join('')+'</details>'+
   '<section class="panel"><h3>Hiển thị và dữ liệu</h3><div class="deskDataBtns"><button type="button" onclick="lingoFeatures.quickSync()">📱 Đồng bộ nhanh QR / Mã ngắn</button><button type="button" onclick="desk.pairDevices()">🔄 Đồng bộ hai thiết bị</button><button type="button" onclick="lingoFeatures.vocabExchange()">📦 Xuất Anki / Nhập CSV</button><button type="button" onclick="lingoFeatures.speakingJournal()">🎙️ Nhật ký ghi âm Speaking</button><button type="button" onclick="lingoFeatures.deviceCheck()">🩺 Kiểm tra tương thích thiết bị</button><button type="button" onclick="desk.issueBoard()">🚩 Quản lý báo lỗi</button></div><label>Cỡ chữ <input type="range" min="90" max="130" step="5" value="'+d.size+'" oninput="desk.font(this.value)" onchange="desk.save()"></label><button class="link" onclick="desk.storage()">Quản lý lưu trữ ngoại tuyến</button><p>Tệp chứa dữ liệu học cá nhân, gồm cả bài viết. Hãy giữ riêng tư.</p><div class="filters"><button onclick="desk.backup()">Tải bản sao JSON</button><label>Khôi phục <input type="file" accept=".json" onchange="desk.restore(this.files[0]);this.value=\'\'"></label></div></section>')
 },
 reader(i){
  i=Math.max(0,Math.min(Math.floor((wordData.pairs.length-1)/10),i))
  page=7;visit('/goc-hoc/reader/'+i,'Đọc song ngữ · Bộ '+(i+1))
  const a=wordData.pairs.slice(i*10,i*10+10)
  render(link('Không gian cá nhân','desk.home()')+'<h2>Đọc và nhại giọng · Bộ '+(i+1)+'</h2><p>Chạm vào từ để tra nghĩa. Nghe từng câu rồi đọc theo.</p><div class="filters"><button onclick="desk.measure(this)">Đo tốc độ đọc</button><button onclick="desk.readLine(0,true)">Nghe cả bộ</button><button onclick="desk.currentVoice=null;stopPlayback();document.querySelectorAll(\'.playing\').forEach(x=>x.classList.remove(\'playing\'))">Dừng</button><button onclick="el(\'parallelText\').classList.toggle(\'hideVi\')">Ẩn / hiện nghĩa</button><select aria-label="Giọng đọc" id="studyAccent"><option>en-US</option><option>en-GB</option><option>en-AU</option><option>en-CA</option></select></div><div id="parallelText">'+a.map(([en,vi,at],j)=>'<section class="panel"><button class="link" onclick="desk.readLine('+j+')">▶ Câu '+(j+1)+'</button><p lang="en">'+readerWords(en)+'</p><p lang="vi">'+safe(vi)+'</p><small>'+safe(at)+'</small></section>').join('')+'</div><div class="filters">'+(i?'<button onclick="desk.reader('+(i-1)+')">Trước</button>':'')+(i*10+10<wordData.pairs.length?'<button onclick="desk.reader('+(i+1)+')">Tiếp</button>':'')+'</div>')
 },
 readLine(j,all=false){
  const root=el('parallelText'),s=root?.children[j]
  if(!s)return
  root.querySelector('.playing')?.classList.remove('playing');s.classList.add('playing')
  s.scrollIntoView({block:'center',behavior:'smooth'})
  const token=this.currentVoice={}
  loopSpeak(s.querySelector('p').textContent,.9,el('studyAccent').value,undefined,ok=>{
   s.classList.remove('playing')
   if(ok!==false&&this.currentVoice===token&&all&&root.isConnected)this.readLine(j+1,true)
  })
 },

 shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
 play(mode=0,due=false){
  const rows=this.shuffle(deck.filter(w=>!due||learning.cards[w.key]?.day<=dayKey()))
  if(!rows.length)return this.modal('Ôn tập','Chưa có thẻ đến hạn.')
  const qs=rows.slice(0,10).map(w=>({p:w.vi,a:w.en,o:mode===1?[]:this.shuffle([...new Set(rows.filter(x=>x.vi!==w.vi&&x.en!==w.en).map(x=>x.en))].slice(0,3).concat(w.en)),e:w.example,w}))
  this.quiz(qs,mode===2?60:0,due?'Ôn lại thẻ':'Ôn từ nhanh',due?'':'<div class="filters"><button onclick="desk.play()">Chọn từ</button><button onclick="desk.play(1)">Tự viết</button><button onclick="desk.play(2)">60 giây</button></div>')
 },
 drills(){
  this.modal('Luyện thi nhanh','<h3>TOEIC</h3><div class="filters"><button onclick="desk.workBank()">5.000 câu luyện dạng Part 5</button><button onclick="desk.workBank(true)">Cụm từ và giới từ</button>'+[15,30].map(n=>'<button onclick="desk.toe('+n+')">Part 5 · '+n+' phút</button>').join('')+'</div><button class="link" onclick="desk.part7()">Part 7 · 15 phút</button><h3>IELTS</h3><div class="filters"><button onclick="desk.mapTest()">Listening · Sơ đồ</button><button onclick="desk.chart()">Writing · Biểu đồ</button><button onclick="desk.truth()">Reading · True / False / Not Given</button></div><div class="filters"><button onclick="desk.speaking()">Speaking · Part 1–3</button><button onclick="desk.essay()">Writing · Task 2</button></div>')
 },
 prep(){
  clearInterval(this.timer)
  const end=Date.now()+180000
  const tick=()=>{
   const n=Math.ceil((end-Date.now())/1000)
   if(!el('prepTime')||n<=0)clearInterval(this.timer)
   if(el('prepTime'))el('prepTime').textContent=n>120?'Chuẩn bị · '+(n-120)+'s':n>0?'Nói · '+n+'s':'Hết giờ'
  }
  this.timer=setInterval(tick,500);tick()
 },
 toe(n){
  const pool=tests.flatMap((t,i)=>isToe(i)?t.sections[1].blocks.filter(b=>+b.part===5).flatMap(b=>b.qs):[])
  const wrong=this.data.retry||{}
  this.quiz(this.shuffle([...new Map(pool.map(q=>[q.p,q])).values()]).sort((a,b)=>(wrong[b.p]||0)-(wrong[a.p]||0)).slice(0,n*2),n*60,'TOEIC · Part 5')
 },
 quiz(qs,seconds,title,menu='',resume=null,path=resume?.path){
  if(path)menu=pathMenu(path)
  clearInterval(this.timer)
  if(!qs.length)return this.modal(title,'Chưa có câu phù hợp.')
  if(!resume?.qs&&!resume?.log?.length)qs=practiceOrder(qs,'quiz:'+title,q=>q.p+'|'+q.a)
  qs=qs.map(q=>({...q}))
  const start=resume?.start||Date.now(),log=resume?.log||[]
  const key=resume?.key||crypto.randomUUID?.()||Date.now()+"-"+Math.random()
  const checkpoint=()=>{
   const drafts=this.data.quizzes??={}
   const compact=({w,...q})=>({...q,card:w?.key??q.card})
   drafts[key]={key,title,seconds,start,path,qs:qs.map(compact),log:log.map(({q,...x})=>x)}

   this.save()
  }
  if(!resume||!this.data.quizzes?.[key])checkpoint()
  const finish=()=>{
   clearInterval(this.timer)
   delete this.data.quizzes[key]
   for(const q of qs.slice(log.length))log.push({q,choice:'Bỏ trống',time:0,ok:false})
   const score=log.filter(x=>x.ok).length
   if(key.startsWith('daily-')){
    const date=key.slice(6)
    if(!this.data.dailyScore||this.data.dailyScore.date<date)this.data.dailyScore={date,score}
   }
   const elapsed=Math.max(0,Math.round((Date.now()-start)/1000))
   const summary=title+' · '+score+'/'+qs.length+' · '+(seconds?Math.min(seconds,elapsed):elapsed)+'s'
   learning.history=[dayKey()+' · '+summary,...(learning.history||[])].slice(0,50)
   saveLearning(true)
   this.modal(title,'<h3>'+safe(summary)+'</h3>'+menu+log.map((x,j)=>'<p>'+safe(x.q.p)+' · '+x.time+'s<br>'+safe(x.choice)+' '+(x.ok?'✓':'✗ → '+safe(x.q.a))+'</p>'+spokenBlock(x.q.script||x.q.listen,x.q.listenVi,true)+(x.q.e||x.q.reviewed||x.q.guide?'<details><summary>Giải thích câu '+(j+1)+'</summary>'+answerDetail(x.q.p,x.q.a,x.choice,x.q.listen,x.q.e,!x.ok&&!x.q.o.length)+meaningContrast(x.q,x.choice)+answerContext(x.q.p,x.q.a)+'<p>'+safe(answerReason(x.q.p,x.q.a,x.q.e))+'</p>'+choiceReview(x.q.p,x.q.a,x.q.o,x.choice)+phraseChoices(x.q,x.choice)+(x.q.guide?studyHub.reasons(x.q):'')+'</details>':'')).join(''))
   if(log.some(x=>!x.ok)){
    const b=document.createElement('button');b.className='link';b.textContent='Làm lại câu sai';b.onclick=()=>this.quiz(log.filter(x=>!x.ok).map(x=>({...x.q,deferFeedback:false})),0,title);this.dialog.append(b)
   }
  }
  const next=()=>{
   const q=qs[log.length]
   if(!q)return finish()
   const t=resume?.questionStart||Date.now()
   const draft=this.data.quizzes[key]
   draft.questionStart=t
   draft.typed=resume?.typed||''
   this.save()
   const showText=x=>q.school?examText(x):safe(x)
   this.modal(title,(qs[0].phraseTest?'':menu)+'<small class="taskHint">'+(q.listen?'Nghe trước khi trả lời. ':'' )+(q.deferFeedback?'Gửi đáp án để chuyển câu. Lời giải hiện khi kết thúc bài.':q.o.length?'Chọn một đáp án, xem lời giải rồi bấm Tiếp tục.':'Nhập câu trả lời rồi bấm Kiểm tra.')+'</small><small>Câu '+(log.length+1)+' / '+qs.length+' · <span id="quickClock"></span></small>'+(q.body?'<article style="white-space:pre-line">'+showText(q.body)+'</article>':'')+'<h3 style="white-space:pre-line">'+showText(q.p)+'</h3><form id="quickForm">'+(q.o.length?q.o.map((v,i)=>'<button type="button" class="item">'+showText(v)+'</button>').join(''):'<input required autocomplete="off" id="quickAnswer"><button>Kiểm tra</button>')+'</form><div id="quickResult"></div>')
   if(q.guide&&!q.deferFeedback){
    const tip=document.createElement('button')
    tip.className='link';tip.textContent='Gợi ý chính tả nếu có nhiều cách điền'
    tip.onclick=()=>{
     const options=q.o.filter(v=>v!==q.a)
     let n=0
     while(n<q.a.length&&options.some(v=>v.length===q.a.length&&v.slice(0,n)===q.a.slice(0,n)))n++
     tip.textContent='Từ trong câu gốc · '+q.a.slice(0,n)+'_'.repeat(q.a.length-n)+' ('+q.a.length+' ký tự)'
    }
    el('quickForm').before(tip)
   }
   if(q.track&&q.photoPath){
    const photo=document.createElement('img')
    photo.alt='Ảnh dùng cho câu hỏi TOEIC'
    photo.className='photo'
    photo.src=q.photoPath
    const player=document.createElement('audio')
    player.controls=true;player.src=q.track
    el('quickForm').before(photo,player)
   }
   if(q.listen){
    const b=document.createElement('button')
    b.className='link';b.textContent='▶ Nghe';b.onclick=()=>speak(q.listen)
    el('quickForm').before(b)
    if(path||!q.track){
     const slow=document.createElement('button')
     slow.className='link';slow.textContent='Nghe chậm';slow.onclick=()=>loopSpeak(q.listen,.75)
     b.after(slow)
    }
    if(q.reflex)b.click()
   }
   const form=el('quickForm')
   if(el('quickAnswer')){
    if(q.deferFeedback)form.querySelector('button').textContent='Gửi đáp án'
    const input=el('quickAnswer')
    input.value=draft.typed
    this.data.quizzes[key].typed=input.value
    input.setAttribute("aria-label","Câu trả lời")
    input.enterKeyHint='done'
    input.spellcheck=false
    input.setAttribute('autocorrect','off')
    input.setAttribute('autocapitalize','none')
    input.oninput=()=>{
     input.setCustomValidity('')
     if(this.data.quizzes[key]&&!form.hidden){this.data.quizzes[key].typed=input.value;this.save()}
    }
   }
   if(resume&&log.length&&!q.deferFeedback){
    const {q:prev,choice,ok}=log.at(-1)
    const panel=document.createElement('details')
    panel.id='previousFeedback'
    panel.innerHTML='<summary>Xem lại câu '+log.length+(ok?' · Đúng':' · Sai')+'</summary><p>'+safe(prev.p)+'</p><p>Bạn chọn '+safe(choice)+' · Đáp án '+safe(prev.a)+'</p><p>'+safe(prev.e||answerReason(prev.p,prev.a,prev.e))+'</p>'+phraseChoices(prev,choice)
    form.after(panel)
   }
   resume=null
   const check=choice=>{
    if(form.hidden||!form.isConnected)return
    el('previousFeedback')?.remove()
    if(seconds&&Date.now()-start>=seconds*1000)return finish()
    const ok=(q.full?patternText(choice)===patternText(q.a):norm(choice)===norm(q.a))||!!q.accept?.some(x=>norm(x)===norm(choice))
    studyHub.record(q,title,ok)
    const saved=this.data.quickErrors??={}
    const mark=upgrade.identity(q,title)
    if(ok)delete saved[mark];else{const {w,deferFeedback,...item}=q;saved[mark]={item,count:(saved[mark]?.count||0)+1}}
    log.push({q,ok,choice,time:Math.ceil((Date.now()-t)/1000)})
    const stats=this.data.practiceDays??={}
    const day=stats[dayKey()]??={total:0,correct:0,time:0}
    day.total++
    day.correct+=Number(ok)
    day.time+=Math.max(0,log.at(-1).time)
    const courses=day.courses??={}
    const progress=courses[q.course]??={total:0,correct:0,time:0}
    progress.total++
    progress.correct+=Number(ok)
    progress.time+=Math.max(0,log.at(-1).time)
    const retry=this.data.retry??={}
    if(q.originQuiz==='TOEIC · Part 5'){if(ok)delete retry[q.p];else retry[q.p]=(retry[q.p]||0)+1}
    if(q.w){
     const stage=ok?Math.min(5,1+(learning.cards[q.w.key]?.stage||0)):0
     upgrade.rate(q.w.key,stage,ok,1)
    }
    checkpoint()
    form.hidden=true
    if(q.deferFeedback){
     const advance=document.createElement('button')
     advance.id='quickAdvance'
     advance.textContent=log.length===qs.length?'Xem kết quả':'Câu tiếp theo →'
     advance.onclick=next
     el('quickResult').append('Đã ghi nhận đáp án. ',advance)
     advance.scrollIntoView({block:'nearest'})
     return
    }
    el('quickResult').setAttribute('role','status')
    el('quickResult').innerHTML='<b style="color:'+(ok?'var(--accent)':'#d44949')+'">'+(ok?'Đúng':'Sai · '+safe(choice))+' → '+safe(q.a)+'</b>'+answerDetail(q.p,q.a,choice,q.listen,q.e,!ok&&!q.o.length)+meaningContrast(q,choice)+(q.w?answerContext(q.w.example,q.w.en,q.w.translation||pictureTranslations[q.w.photo]):answerContext(q.p,q.a))+'<p>'+safe(answerReason(q.p,q.a,q.e))+'</p><button type="button" id="quickAdvance" class="link">Tiếp tục →</button>'
    el('quickAdvance').insertAdjacentHTML('beforebegin',choiceReview(q.p,q.a,q.o,choice)+phraseChoices(q,choice))
    const src=q.script||q.listen
    if(src){
     const pending=qs.slice(log.length).filter(x=>(x.script||x.listen)===src).map(x=>x.a)
     el('quickAdvance').insertAdjacentHTML('beforebegin',spokenFeedback(src,q.a,pending,q.listenVi||spokenTranslation(src)))
    }
    if(q.guide)el('quickAdvance').insertAdjacentHTML('beforebegin',studyHub.reasons(q))
    this.quizNote(q,title)
    const advance=el('quickAdvance')
    if(log.length===qs.length)advance.textContent='Xem kết quả'
    advance.onclick=next
    requestAnimationFrame(()=>{
     const result=el('quickResult')
     if(form.isConnected&&form.hidden&&result&&result.getBoundingClientRect().bottom>this.dialog.getBoundingClientRect().bottom)
      result.scrollIntoView({block:'start'})
    })
   }
   form.onsubmit=e=>{
    e.preventDefault()
    const answer=el('quickAnswer')
    if(!answer||form.hidden)return
    if(!answer.value.trim()){
     answer.setCustomValidity('Hãy nhập câu trả lời trước khi gửi.')
     answer.reportValidity()
     return
    }
    answer.blur()
    check(answer.value.trim())
   }
   if(q.o.length)Array.from(form.children).forEach((b,i)=>b.onclick=()=>check(q.o[i]))
  }
  if(log.length>=qs.length||seconds&&Date.now()-start>=seconds*1000)return finish()
  next()
  const tick=()=>{
   if(!this.dialog.open||!el('quickClock'))return clearInterval(this.timer)
   const n=Math.floor((Date.now()-start)/1000)
   const left=Math.max(0,seconds-n)
   el('quickClock').textContent=seconds?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):n+'s'
   if(seconds&&n>=seconds)finish()
  }
  this.timer=setInterval(tick,300)
  tick()
 }
}

Object.assign(desk,{
 examTab(i){
  main.querySelectorAll('[data-extra-course]').forEach(b=>b.hidden=!!i&&+b.dataset.extraCourse!==i)
  main.querySelectorAll('[data-paper]').forEach(s=>s.hidden=!!i&&+s.dataset.paper!==i)
  Array.from(el('examTabs').children).forEach((b,k)=>b.classList.toggle('active',k===i))
  el('examGroup').textContent=['TOEIC và IELTS','TOEIC','IELTS',''][i]
 },
 loop(a){
  if(!(a instanceof HTMLAudioElement)||!main.contains(a)||a.dataset.loopReady||main.querySelector('.timerbar'))return
  a.dataset.loopReady='1'
  const row=document.createElement('div');row.className='filters'
  row.innerHTML='<button type="button">Đặt A</button><button type="button">Lặp đến B</button><button type="button">Hủy lặp</button>'
  a.after(row)
  const [x,y,z]=row.children
  let start=0,end=0
  x.onclick=()=>{z.click();start=a.currentTime;x.textContent='A · '+start.toFixed(1)+'s'}
  y.onclick=()=>{if(a.currentTime<=start+.25){y.textContent='B phải sau A';return}end=a.currentTime;y.textContent='B · '+end.toFixed(1)+'s';a.currentTime=start;a.play().catch(()=>{y.textContent='Bấm phát để tiếp tục'})}
  z.onclick=()=>{start=end=0;x.textContent='Đặt A';y.textContent='Lặp đến B'}
  a.addEventListener('timeupdate',()=>{if(end&&a.currentTime>=end&&!a.ended)a.currentTime=start})
  a.addEventListener('ended',()=>{if(end&&a.isConnected){a.currentTime=start;a.play().catch(()=>{y.textContent='Bấm phát để tiếp tục'})}})
 },
 foundation(i=-1){
  if(i<0)return this.modal('Nền tảng · 78 bộ luyện thêm','<p>Học qua ảnh, nghe ví dụ và tự dịch theo chủ đề.</p>'+picTopics.slice(0,78).map((t,k)=>'<button class="item" onclick="desk.foundation('+k+')">'+(43+k)+'. '+safe(t.title)+'</button>').join(''))
  if(!picTopics[i])return
  const t=picTopics[i]
  page=7;visit('/goc-hoc/basic/'+i,t.title)
  render(link('Chọn chủ đề','desk.foundation()')+'<h2>'+safe(t.title)+'</h2><p>Đọc câu và xác định ai làm gì. Mở phần dịch để tự kiểm tra.</p><div class="testgrid">'+t.words.map(w=>'<section class="panel">'+picImg(w.id,w.vi)+'<h3>'+safe(w.en)+'</h3><p>'+safe(w.example)+'</p><audio controls preload="none" src="audio/pic-'+w.id+'-example.mp3"></audio><details><summary>Xem nghĩa</summary>'+safe(w.vi)+' · '+safe(pictureTranslations[w.id])+'</details></section>').join('')+'</div>'+link('Kiểm tra cuối bài','desk.basicQuiz('+i+')')+(i<77?link('Bài tiếp theo','desk.foundation('+(i+1)+')'):''))
 },
 basicQuiz(i){
  const a=picTopics[i].words
  this.quiz(this.shuffle(a).map(w=>({p:w.vi,a:w.en,o:this.shuffle([w.en,...this.shuffle(a.filter(x=>x!==w)).slice(0,3).map(x=>x.en)]),e:w.example+' · '+pictureTranslations[w.id]})),0,picTopics[i].title)
 },
 async extra(letter='a'){
  const letters='abcdefghijklmnopqrstuvwxyz'
  this.modal('Từ vựng mở rộng','<div class="filters">'+[...letters].map(x=>'<button class="'+(x===letter?'active':'')+'" onclick="desk.extra(\''+x+'\')">'+x.toUpperCase()+'</button>').join('')+'</div><small>Chọn lọc từ Skypedia · CC BY-SA 4.0 · <a href="dictionary/ATTRIBUTION.txt" target="_blank">Nguồn và giấy phép</a></small><div id="extraRows">Đang tải…</div>')
  const dest=el('extraRows')
  try{
   const res=await fetch('dictionary/'+letter+'.json')
   if(!res.ok)throw Error()
   const seen=new Set(deck.map(w=>norm(w.en)))
   const a=[]
   for(const [en,ipa,defs] of Object.values(await res.json())){
    if(!/^[a-z]+( [a-z]+)?$/.test(en)||seen.has(norm(en)))continue
    const re=new RegExp('\\b'+en+'\\b','ig')
    const pair=defs.find(([v,s])=>v&&s&&v.length<65&&s.length>35&&s.length<170&&!/số nhiều|quá khứ|dạng .* của/i.test(v)&&!/\b(the word|the lesson|the term|the plural|example sentence|the meaning of)\b/i.test(s)&&s.match(re)?.length===1)
    if(!pair)continue
    const [vi,s]=pair
    a.push({en,ipa,vi,s,p:s.replace(re,'___')});seen.add(norm(en))
   }
   if(!dest.isConnected)return
   this.extraWords=a
   const draw=(i=0)=>{
    dest.innerHTML='<p>'+a.length+' mục ngoài bộ thẻ chính · '+(i+1)+'–'+Math.min(i+20,a.length)+'</p><div class="filters"><button onclick="desk.gaps()">Điền từ theo ngữ cảnh</button><button onclick="desk.gaps(true)">Dịch không gợi ý</button></div>'+a.slice(i,i+20).map((w,j)=>'<section class="panel"><button class="link" onclick="speak(desk.extraWords['+(i+j)+'].en)">▶ '+safe(w.en)+'</button> '+safe(w.ipa)+'<p>'+safe(w.vi)+'</p>'+safe(w.s)+'<br><button class="link" onclick="desk.collect('+(i+j)+',this)">'+(this.data.words?.[w.en]?'Bỏ lưu':'Lưu từ')+'</button></section>').join('')+'<div class="filters"><button id="prevExtra">Trước</button><button id="nextExtra">Tiếp</button></div>'
    el('prevExtra').disabled=!i;el('nextExtra').disabled=i+20>=a.length
    el('prevExtra').onclick=()=>draw(i-20);el('nextExtra').onclick=()=>draw(i+20)
    this.dialog.scrollTop=0
   }
   draw()
  }catch{dest.textContent='Chưa tải được bộ từ. Kiểm tra kết nối hoặc gói ngoại tuyến.'}
 },
 collect(j,b){
  const w=this.extraWords[j],words=this.data.words??={}
  if(words[w.en]){delete words[w.en];b.textContent='Lưu từ'}else{words[w.en]=w;b.textContent='Bỏ lưu'}
  this.save()
 },
 gaps(write=false,words=this.extraWords){
  if(!words.length)return this.modal('Bộ từ cá nhân','Chọn Lưu từ trong kho mở rộng để bắt đầu.')
  this.quiz(this.shuffle(words).slice(0,10).map(w=>({p:write?w.vi:w.p,a:w.en,o:write?[]:this.shuffle([w.en,...this.shuffle(words.filter(x=>x!==w)).slice(0,3).map(x=>x.en)]),e:w.s+' · '+w.vi})),0,'Từ vựng theo ngữ cảnh')
 }
})

Object.assign(desk,{
 part7(){
  const pool=tests.flatMap((t,i)=>isToe(i)?t.sections[1].blocks.filter(b=>+b.part===7&&b.body):[])
  const blocks=this.shuffle([...new Map(pool.map(b=>[b.body,b])).values()]).slice(0,4)
  this.quiz(blocks.flatMap(b=>b.qs.map(q=>({...q,body:b.body}))),900,'TOEIC · Part 7')
 },
 mapTest(){
  const body='North ↑\nA   |   B   |   C\nWest entrance → Main corridor → Exit\nD   |   E   |   F'
  this.quiz([
   {p:'Where is the ticket desk?',listen:'Enter from the west and take the second door on your left. You can pick up your tickets there.',a:'B',e:'Đi từ phía tây sang đông, bên trái là phía bắc. Cửa thứ hai là B.'},
   {p:'Where is the cloakroom?',listen:'The cloakroom used to be opposite the ticket desk. It is now the last room on your right as you walk from the west entrance to the exit.',a:'F',e:'Used to be nói về chỗ cũ. Phòng cuối bên phải theo hướng đi là F.'},
   {p:'Write the surname of the guide.',listen:'Your guide today is Jo Leigh. That is L, E, I, G, H.',a:'Leigh',e:'Surname là họ. Leigh được đánh vần sau tên Jo.',o:[]}
  ].map(q=>({body,o:[...'ABCDEF'],...q})),0,'IELTS · Luyện nghe chỉ đường')
 },
 truth(){
  const body='At the start of May, Brook Library began opening on Sundays for a three-month trial. Visitors can borrow books on Sundays, but the study rooms remain locked. The library will publish attendance figures in August before deciding whether to continue the trial.'
  this.quiz([
   ['Readers can take books home on Sundays.','True','Borrow books tương ứng với take books home.'],
   ['Study rooms are available every Sunday.','False','Remain locked trái trực tiếp với available.'],
   ['Most Sunday visitors are students.','Not Given','Bài không cho biết thành phần khách đến. Việc nhắc đến phòng học không chứng minh đa số là sinh viên.'],
   ['A permanent Sunday service has already been approved.','False','Before deciding cho biết quyết định vẫn chưa được đưa ra.']
  ].map(([p,a,e])=>({p,a,e,body,o:['True','False','Not Given']})),0,'IELTS · Đối chiếu thông tin')
 },
 chart(i=0){
  const tasks=[
   {
    tab:'Biểu đồ cột',
    prompt:'The chart shows the percentage of commuters cycling to work in three cities in 2010 and 2020. Summarise the main features and make relevant comparisons. Write at least 150 words.',
    visual:'<figure style="margin:0">'+[['York',12,18],['Leeds',6,14],['Derby',10,9]].map(([city,a,b])=>'<b>'+city+'</b>'+[a,b].map((v,k)=>'<div>'+(2010+10*k)+' <span style="display:inline-block;color:white;background:'+(k?'#146052':'#355582')+';width:'+v*4+'%;padding:0 6px;border-radius:4px">'+v+'%</span></div>').join('')).join('')+'<figcaption><small>Dữ liệu mô phỏng · Đơn vị %</small></figcaption></figure>',
    bands:[
     ['Band 5','In 2010, York was 12% and in 2020 it was 18%. Leeds was 6% in 2010 and 14% in 2020. Derby was 10% in 2010 and 9% in 2020. So York and Leeds go up and Derby go down.','Liệt kê số liệu rời rạc, thiếu câu tổng quan (Overview) rõ ràng, lặp cấu trúc "was ...%" và sai chia động từ ("Derby go down").'],
     ['Band 6','Overall, more people cycled to work in York and Leeds in 2020, while Derby decreased slightly. York had the highest percentage in both years, rising from 12% to 18%. Leeds also grew strongly from 6% to 14%, overtaking Derby, which fell from 10% to 9%.','Đã có Overview và so sánh cơ bản ("overtaking"), ngữ pháp tương đối đúng nhưng từ vựng còn phổ thông ("more people", "grew strongly").'],
     ['Band 7','Overall, commuter cycling gained popularity in York and Leeds over the decade, whereas Derby experienced a marginal decline. Although York consistently led the three cities—climbing by 6 percentage points to 18%—Leeds recorded the sharpest expansion, more than doubling from 6% to 14% and surpassing Derby (down slightly from 10% to 9%).','Overview súc tích, nhóm số liệu hợp lý, dùng chính xác "percentage points", "more than doubling", "marginal decline" và mệnh đề nhượng bộ linh hoạt.'],
     ['Band 8','Overall, cycling became a markedly more common mode of commuting in York and Leeds between 2010 and 2020, bucking the modest downward trend observed in Derby. York retained its position as the foremost cycling city, expanding by half from 12% to 18%. Even more notably, Leeds saw its share more than double from a low base of 6% to 14%, overtaking Derby whose proportion edged down by one percentage point to 9%.','Diễn đạt tự nhiên, chính xác tuyệt đối về tỷ lệ ("expanding by half", "from a low base", "bucking the modest downward trend"), liên kết mạch lạc không gượng ép.']
    ]
   },
   {
    tab:'Bảng số liệu',
    prompt:'The table compares the share of household electricity used for four purposes (%) in four countries in 2024. Summarise the main features and make relevant comparisons.',
    visual:'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="border-bottom:1px solid #cbd8d4"><th>Quốc gia</th><th>Sưởi / Làm mát</th><th>Chiếu sáng</th><th>Nấu ăn</th><th>Thiết bị điện</th></tr></thead><tbody>'+[['UK','42%','15%','13%','30%'],['Japan','31%','16%','18%','35%'],['Brazil','24%','18%','22%','36%'],['Vietnam','38%','17%','19%','26%']].map(r=>'<tr style="border-bottom:1px solid #e6eeeb">'+r.map((c,k)=>'<td style="padding:6px 4px;text-align:'+(k?'right':'left')+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',
    bands:[
     ['Band 5','UK uses 42% for heating and cooling, 15% for lighting, 13% for cooking and 30% for appliances. Japan uses 31% for heating and cooling and 35% for appliances. Vietnam is 38% for cooling.','Chép lại từng hàng trong bảng mà không nhóm đặc điểm nổi bật; thiếu so sánh đối chiếu giữa các quốc gia và thiếu Overview.'],
     ['Band 6','Overall, heating/cooling and appliances took the largest share of electricity in all four countries, while lighting and cooking were smaller. The UK spent the most on heating/cooling (42%), followed by Vietnam (38%). In contrast, Brazil and Japan used the biggest portion on appliances at 36% and 35%.','Có Overview và biết gom 2 nhóm lớn/nhỏ, nhưng cách nối câu còn đơn giản và lặp mẫu "spent/used the most".'],
     ['Band 7','Overall, climate control and household appliances accounted for the bulk of domestic electricity consumption across all four nations, whereas lighting and cooking made up under a quarter each. Climate control dominated in the UK (42%) and Vietnam (38%), while appliances represented the leading category in Brazil (36%) and Japan (35%).','Phân nhóm rõ 2 cặp quốc gia tương phản (UK/Vietnam vs Brazil/Japan), từ vựng học thuật tự nhiên ("accounted for the bulk", "climate control").'],
     ['Band 8','Overall, domestic power demand in all four countries was overwhelmingly concentrated in temperature control and electrical appliances, leaving lighting and cooking with secondary shares. Notably, heating and cooling commanded the largest proportion in the UK (42%) and Vietnam (38%), whereas Brazil and Japan diverged by devoting just over a third of household electricity to appliances (36% and 35% respectively).','Khái quát hóa xuất sắc, đối chiếu mạch lạc bằng "diverged by devoting", dùng "respectively" và cấu trúc phân từ chính xác.']
    ]
   },
   {
    tab:'Quy trình (Process)',
    prompt:'The diagram illustrates how used glass bottles are recycled into new ones. Summarise the main stages in the process.',
    visual:'<div class="filters" style="gap:6px;margin:6px 0">'+['1. Thu gom chai cũ','2. Phân loại theo màu','3. Rửa & nghiền vụn (cullet)','4. Nung chảy ở 1500°C','5. Thổi khuôn tạo hình','6. Đóng gói chai mới'].map(s=>'<span class="pill" style="--bg:#e4f4ed;--ink:#0b5d4c">'+s+'</span>').join(' → ')+'</div>',
    bands:[
     ['Band 5','First, people collect old bottles. Next, they sort them by color. Then they wash and crush them. After that, they melt the glass at 1500 degrees and make new bottles.','Dùng toàn câu chủ động ("people/they") thay vì bị động chuẩn của Process; thiếu câu tổng quan số bước và điểm đầu–cuối.'],
     ['Band 6','Overall, there are six main stages in recycling glass bottles, starting from collection and ending with new bottles. First, used bottles are collected and sorted by colour. Next, they are washed and crushed into small pieces before being melted at 1500°C and shaped in moulds.','Đã dùng bị động và có Overview nêu 6 bước, nhưng mô tả bước cuối còn ngắn và ít từ nối chuyển giai đoạn nâng cao.'],
     ['Band 7','Overall, glass bottle recycling is a six-stage linear process that transforms discarded bottles into reusable containers through sorting, crushing, and high-temperature moulding. Initially, used bottles are gathered and separated by colour, after which they are thoroughly cleaned and crushed into fragments known as cullet. This material is subsequently liquefied in a furnace at 1500°C, blown into moulds, and finally packaged for distribution.','Cấu trúc bị động chuẩn xác, liên từ đa dạng ("after which", "subsequently"), biết gọi tên giai đoạn nhóm ("sorting, crushing, and high-temperature moulding").'],
     ['Band 8','Overall, the recycling of glass bottles comprises six sequential stages, progressing from waste collection and mechanical preparation to thermal reshaping into new commercial containers. Once discarded bottles have been collected and segregated by colour, they undergo washing and crushing to yield fine cullet. In the thermal phase, this crushed glass is melted in a 1500°C furnace, moulded into uniform bottles, and ultimately packaged to re-enter the retail cycle.','Diễn đạt học thuật mượt mà, chia rõ 2 pha (mechanical preparation → thermal phase), đa dạng động từ bị động và danh từ hóa ("segregated", "undergo washing", "re-enter the retail cycle").']
    ]
   },
   {
    tab:'Bản đồ (Map)',
    prompt:'The maps compare the waterfront area of Harbour Town in 2000 and 2025. Summarise the main changes.',
    visual:'<div class="testgrid" style="margin:6px 0"><div class="panel" style="margin:0;padding:12px"><b>Năm 2000 (Trước)</b><small>• Phía Bắc: Bến tàu cũ (Old Pier)<br>• Phía Tây: 2 nhà kho hàng (Warehouses)<br>• Phía Đông: Đất nông nghiệp (Farmland)<br>• Phía Nam: Bãi đỗ xe lớn (Parking Lot)</small></div><div class="panel" style="margin:0;padding:12px"><b>Năm 2025 (Sau)</b><small>• Phía Bắc: Bến phà hiện đại (Ferry Terminal)<br>• Phía Tây: Quán cà phê ven sông & Phòng tranh<br>• Phía Đông: Công viên ven biển (Coastal Park)<br>• Phía Nam: Ga tàu điện (Tram Station)</small></div></div>',
    bands:[
     ['Band 5','In 2000, there was an old pier in the north and warehouses in the west. In 2025, the old pier changed to a ferry terminal. The warehouses became a cafe and gallery. The farmland is a park now.','Chỉ liệt kê từng vị trí bằng thì đơn giản, thiếu câu tổng quan xu hướng thay đổi (công nghiệp/nông nghiệp → du lịch & giao thông công cộng).'],
     ['Band 6','Overall, Harbour Town waterfront became much more modern and tourist-friendly between 2000 and 2025. In the north, the old pier was replaced by a modern ferry terminal, while the western warehouses were converted into a waterfront café and an art gallery. Meanwhile, the eastern farmland turned into a coastal park, and a tram station replaced the southern parking lot.','Có Overview rõ và dùng được các động từ bản đồ cơ bản ("replaced by", "converted into"), câu văn rõ ràng đúng phương hướng.'],
     ['Band 7','Overall, the Harbour Town waterfront underwent substantial redevelopment from a largely industrial and agricultural zone in 2000 into a leisure and public-transit hub by 2025. Most notably, the northern old pier was upgraded into a modern ferry terminal, and the two warehouses to the west were repurposed as a café and art gallery. To the east and south, farmland gave way to a coastal park, while the former parking lot was cleared to accommodate a tram station.','Overview khái quát bản chất chuyển đổi chức năng, từ vựng mô tả bản đồ chính xác ("underwent substantial redevelopment", "repurposed as", "gave way to", "accommodate").'],
     ['Band 8','Overall, between 2000 and 2025 Harbour Town’s waterfront transitioned decisively from a utilitarian industrial-agricultural strip into a pedestrian-oriented cultural and transit precinct. Along the northern shoreline, the ageing pier was modernised into a ferry terminal, complemented by a new southern tram station built on the site of the former car park. Simultaneously, the western warehouses were adaptively reused as a waterfront café and art gallery, while eastern farmland was transformed into a coastal park.','Gom nhóm không gian thông minh (trục giao thông Bắc–Nam vs không gian văn hóa/xanh Tây–Đông), từ vựng sắc nét ("utilitarian", "adaptively reused", "built on the site of").']
    ]
   },
   {
    tab:'Biểu đồ đường (Line)',
    prompt:'The line graph shows the percentage of electricity generated from three renewable sources (Solar, Wind, Hydro) in a European country between 2005 and 2025. Summarise the main features and make relevant comparisons.',
    visual:'<figure style="margin:6px 0"><svg viewBox="0 0 360 155" style="width:100%;max-width:440px;height:auto;display:block" role="img" aria-label="Biểu đồ đường điện tái tạo 2005-2025"><line x1="36" y1="125" x2="340" y2="125" stroke="currentColor" opacity=".3"/><line x1="36" y1="20" x2="36" y2="125" stroke="currentColor" opacity=".3"/><polyline fill="none" stroke="#0d7a62" stroke-width="2.6" points="50,115 120,104 190,82 260,55 330,30"/><polyline fill="none" stroke="#2d63b8" stroke-width="2.6" points="50,105 120,90 190,72 260,62 330,48"/><polyline fill="none" stroke="#c86b2b" stroke-width="2.6" points="50,55 120,57 190,54 260,56 330,58"/><g font-size="10" fill="currentColor"><text x="42" y="140">2005</text><text x="112" y="140">2010</text><text x="182" y="140">2015</text><text x="252" y="140">2020</text><text x="318" y="140">2025</text><text x="6" y="128">0%</text><text x="4" y="76">20%</text><text x="4" y="28">40%</text><text x="280" y="24" fill="#0d7a62" font-weight="700">Solar (38%)</text><text x="280" y="44" fill="#2d63b8" font-weight="700">Wind (31%)</text><text x="275" y="72" fill="#c86b2b" font-weight="700">Hydro (27%)</text></g></svg><figcaption><small>Dữ liệu mô phỏng · Solar: 4%→38% · Wind: 8%→31% · Hydro: 28%→27%</small></figcaption></figure>',
    bands:[
     ['Band 5','In 2005, Hydro was 28%, Wind was 8% and Solar was 4%. In 2025, Solar is 38%, Wind is 31% and Hydro is 27%. Solar increased a lot and Hydro stayed the same.','Liệt kê điểm đầu và cuối đơn giản, dùng lẫn thì quá khứ và hiện tại ("is 38%"), thiếu câu tổng quan xu hướng đổi ngôi dẫn đầu.'],
     ['Band 6','Overall, electricity from solar and wind power rose significantly from 2005 to 2025, while hydropower remained stable. Hydro was the biggest source in 2005 at 28%, whereas solar started lowest at 4% before climbing to 38% in 2025. Wind also grew steadily from 8% to 31%.','Có Overview rõ và đúng thì quá khứ, biết dùng từ nối "whereas" và trạng từ "steadily", nhưng mô tả chi tiết các điểm cắt nhau còn thiếu.'],
     ['Band 7','Overall, solar and wind power experienced rapid, sustained growth over the twenty-year period, overtaking hydropower, which remained virtually unchanged. In 2005, hydro dominated at 28%, well ahead of wind (8%) and solar (4%). However, solar surged dramatically after 2015, surpassing both rivals to lead at 38% by 2025, while wind climbed steadily to 31%.','Nêu chính xác bước ngoặt đổi vị trí dẫn đầu, từ vựng mô tả xu hướng đa dạng ("sustained growth", "virtually unchanged", "surged dramatically").'],
     ['Band 8','Overall, the country’s renewable mix shifted decisively from hydropower reliance toward solar and wind generation between 2005 and 2025. Whereas hydro hovered narrowly around 27–28% throughout, wind expanded nearly fourfold from 8% to 31%. Most strikingly, solar rose from a negligible 4% to eclipse both alternatives in the final decade, finishing as the primary source at 38%.','Khái quát hóa sắc nét ("renewable mix shifted decisively"), so sánh bội số chính xác ("nearly fourfold", "eclipse both alternatives"), câu văn mạch lạc tự nhiên.']
    ]
   },
   {
    tab:'Biểu đồ tròn (Pie)',
    prompt:'The pie charts compare average household expenditure in five categories in 2000 and 2025. Summarise the main features and make relevant comparisons.',
    visual:'<div class="testgrid" style="margin:6px 0"><div class="panel" style="margin:0;padding:12px;text-align:center"><b>Năm 2000</b><svg viewBox="0 0 120 120" style="width:110px;height:110px;margin:6px auto;display:block" role="img" aria-label="Chi tiêu năm 2000"><circle r="40" cx="60" cy="60" fill="none" stroke="#0d7a62" stroke-width="24" stroke-dasharray="70.4 251.3" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#2d63b8" stroke-width="24" stroke-dasharray="75.4 251.3" stroke-dashoffset="-70.4" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#c86b2b" stroke-width="24" stroke-dasharray="45.2 251.3" stroke-dashoffset="-145.8" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#7c52b8" stroke-width="24" stroke-dasharray="35.2 251.3" stroke-dashoffset="-191.0" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#8b9995" stroke-width="24" stroke-dasharray="25.1 251.3" stroke-dashoffset="-226.2" transform="rotate(-90 60 60)"/></svg><small>Nhà ở 28% · Ăn uống 30% · Đi lại 18% · Giải trí 14% · Khác 10%</small></div><div class="panel" style="margin:0;padding:12px;text-align:center"><b>Năm 2025</b><svg viewBox="0 0 120 120" style="width:110px;height:110px;margin:6px auto;display:block" role="img" aria-label="Chi tiêu năm 2025"><circle r="40" cx="60" cy="60" fill="none" stroke="#0d7a62" stroke-width="24" stroke-dasharray="100.5 251.3" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#2d63b8" stroke-width="24" stroke-dasharray="50.3 251.3" stroke-dashoffset="-100.5" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#c86b2b" stroke-width="24" stroke-dasharray="40.2 251.3" stroke-dashoffset="-150.8" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#7c52b8" stroke-width="24" stroke-dasharray="40.2 251.3" stroke-dashoffset="-191.0" transform="rotate(-90 60 60)"/><circle r="40" cx="60" cy="60" fill="none" stroke="#8b9995" stroke-width="24" stroke-dasharray="20.1 251.3" stroke-dashoffset="-231.2" transform="rotate(-90 60 60)"/></svg><small>Nhà ở 40% · Ăn uống 20% · Đi lại 16% · Giải trí 16% · Khác 8%</small></div></div>',
    bands:[
     ['Band 5','In 2000, food was 30% and housing was 28%. Transport was 18%, leisure 14% and other 10%. In 2025, housing was 40% and food was 20%.','Chỉ đọc từng con số từ hai biểu đồ mà không chỉ ra sự dịch chuyển lớn nhất (Nhà ở tăng mạnh, Ăn uống giảm sâu).'],
     ['Band 6','Overall, housing became the biggest household expense in 2025, replacing food from 2000. Housing grew from 28% to 40%, while spending on food fell from 30% to 20%. Transport and other costs declined slightly, whereas leisure increased by 2%.','Có Overview và so sánh tăng/giảm đúng, nhưng dùng "% " thay vì "percentage points" ở cuối ("increased by 2%") dễ gây hiểu nhầm tỉ lệ.'],
     ['Band 7','Overall, housing and food accounted for the largest shares of family budgets in both years, though their relative positions reversed sharply by 2025. Housing climbed by 12 percentage points to reach 40%, whereas the proportion devoted to food fell by a third, from 30% to 20%. In contrast, transport (18% to 16%), leisure (14% to 16%), and miscellaneous items (10% to 8%) shifted only marginally.','Phân tách rành mạch nhóm biến động lớn vs nhóm ít đổi, dùng chuẩn xác "percentage points" và "fell by a third".'],
     ['Band 8','Overall, household budgets underwent a pronounced structural shift between 2000 and 2025, with housing absorbing a substantially larger share at the expense of food. Having trailed food marginally in 2000 (28% versus 30%), housing expanded to command two-fifths of total spending in 2025, while food contracted to just a fifth. Meanwhile, the remaining three categories stayed comparatively steady, with transport and leisure converging at 16% each and miscellaneous spending edging down to 8%.','Quy đổi phân số học thuật tinh tế ("two-fifths", "a fifth"), dùng cụm "at the expense of", "converging at 16% each", không lặp cấu trúc câu.']
    ]
   }
  ]
  const promptVi=[
   'Biểu đồ cho thấy tỷ lệ người đi làm bằng xe đạp tại ba thành phố vào năm 2010 và 2020. Hãy tóm tắt các đặc điểm chính và đưa ra so sánh phù hợp. Viết ít nhất 150 từ.',
   'Bảng số liệu so sánh tỷ trọng điện năng sinh hoạt dùng cho bốn mục đích (%) tại bốn quốc gia năm 2024. Hãy tóm tắt các đặc điểm chính và so sánh phù hợp.',
   'Sơ đồ minh họa quy trình tái chế chai thủy tinh đã qua sử dụng thành chai mới. Hãy tóm tắt các giai đoạn chính trong quy trình.',
   'Hai bản đồ so sánh khu vực ven sông của thị trấn Harbour Town giữa năm 2000 và 2025. Hãy tóm tắt những thay đổi chính.',
   'Biểu đồ đường cho thấy tỷ lệ điện năng tạo ra từ ba nguồn tái tạo (Mặt trời, Gió, Thủy điện) tại một quốc gia châu Âu từ 2005 đến 2025. Hãy tóm tắt đặc điểm chính và so sánh phù hợp.',
   'Hai biểu đồ tròn so sánh cơ cấu chi tiêu hộ gia đình trung bình theo năm nhóm vào năm 2000 và 2025. Hãy tóm tắt đặc điểm chính và so sánh phù hợp.'
  ]
  i=Math.max(0,Math.min(tasks.length-1,Math.floor(+i)||0))
  const cur=tasks[i]
  const draft=i===0?(this.data.chart||''):(this.data.charts?.[i]||'')
  this.modal('IELTS Academic · Task 1 ('+cur.tab+')',
   '<div class="filters" style="margin:0 0 10px">'+tasks.map((t,idx)=>'<button type="button" class="'+(idx===i?'active':'')+'" onclick="desk.chart('+idx+')">'+t.tab+'</button>').join('')+'</div>'+
   '<p lang="en">'+cur.prompt+'</p><details style="margin:4px 0 8px"><summary>Xem dịch đề tiếng Việt</summary><p>'+promptVi[i]+'</p></details>'+cur.visual+
   '<textarea rows="7" id="chartDraft" placeholder="Viết bài Task 1 của bạn (tối thiểu 150 từ)…">'+safe(draft)+'</textarea><small id="chartCount"></small>'+
   '<div style="margin:8px 0"><button type="button" class="primary" onclick="lingoFeatures.renderWritingAnalysis(\'chartAnalysis\',\'chartDraft\',150)">Phân tích bài viết (Offline)</button></div><div id="chartAnalysis"></div>'+
   '<h4 style="margin:14px 0 6px">Bài mẫu đối chiếu Band 5 → Band 8</h4>'+
   cur.bands.map(([b,en,vi])=>'<details class="panel"><summary>'+b+' · Đối chiếu tiêu chí chấm</summary><p lang="en">'+en+'</p><small><b>Nhận xét giám khảo:</b> '+vi+'</small></details>').join(''))
  const t=el('chartDraft')
  const count=()=>{const n=(t.value.match(/\S+/g)||[]).length;el('chartCount').textContent=n+' / 150 từ'+(n>=150?' · Đạt độ dài tối thiểu':'')}
  t.oninput=()=>{
   if(i===0)this.data.chart=t.value
   else (this.data.charts??={})[i]=t.value
   this.save();count()
  };count()
 },
 issueBoard(){
  const rows=this.data.issues||[]
  const render=()=>{
   this.modal('Báo lỗi đã lưu','<p>Danh sách riêng trên thiết bị. Xuất tệp để tự gửi cho người biên soạn. Hãy kiểm tra thông tin cá nhân trước khi chia sẻ.</p>'+
    (rows.length?'<div class="filters"><button id="issueExport">Xuất JSON</button><label><input id="onlyOpen" type="checkbox"> Chỉ hiện lỗi chưa xử lý</label></div>':'Chưa có báo lỗi.')+
    rows.map((r,i)=>'<section class="panel" data-ticket="'+i+'"><small>'+safe(r.date)+' · '+(r.resolved?'Đã xử lý':'Chờ xử lý')+'</small><p>'+safe(r.question||r.path||'')+'</p><p>'+safe(r.note)+'</p><div class="filters"><button data-toggle>'+ (r.resolved?'Mở lại':'Đánh dấu đã xử lý')+'</button><button data-remove>Xóa</button></div></section>').reverse().join(''))
   if(!rows.length)return
   const filter=el('onlyOpen')
   filter.checked=openOnly
   filter.onchange=()=>{openOnly=filter.checked;this.dialog.querySelectorAll('[data-ticket]').forEach(t=>t.hidden=openOnly&&!!rows[t.dataset.ticket].resolved)}
   filter.onchange()
   this.dialog.querySelectorAll('[data-ticket]').forEach(t=>{
    const i=+t.dataset.ticket
    t.querySelector('[data-toggle]').onclick=()=>{rows[i].resolved=!rows[i].resolved;this.save();render()}
    t.querySelector('[data-remove]').onclick=()=>{if(confirm('Xóa báo lỗi này?')){rows.splice(i,1);this.save();render()}}
   })
   el('issueExport').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(rows.filter(r=>!openOnly||!r.resolved),null,2)],{type:'application/json'}))
    a.download='lingo-feedback-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }
  }
  let openOnly=false
  render()
 },
 mediaFiles(course){
  const files=new Set()
  for(const w of deck){
   if(w.topic.course!==course||w.photo==null)continue
   const art=pictureArt[w.photo]
   if(art?.startsWith('photos/'))files.add('/'+art)
   for(const field of ['en','example'])files.add('/audio/pic-'+w.photo+'-'+field+'.mp3')
  }
  return [...files]
 },
 async downloadCourse(course){
  const target=el('courseStatus')
  const worker=navigator.serviceWorker?.controller
  if(!worker){target.textContent='Cần HTTPS hoặc localhost và trình duyệt có hỗ trợ ngoại tuyến. Nếu mới mở lần đầu, hãy tải lại trang.';return}
  const urls=this.mediaFiles(course)
  if(!urls.length){target.textContent='Không tìm thấy học liệu.';return}
  const channel=new MessageChannel()
  const buttons=this.dialog.querySelectorAll('[data-pack],#dropPack')
  buttons.forEach(b=>b.disabled=true)
  target.textContent='Đang kiểm tra '+urls.length+' tệp…'
  const stop=el('stopCourse')
  stop.hidden=false
  stop.onclick=()=>channel.port1.postMessage('stop')
  channel.port1.onmessage=({data})=>{
   target.textContent=data.label
   if(data.done){
    buttons.forEach(b=>b.disabled=false)
    channel.port1.close()
    stop.hidden=true
   }
  }
  worker.postMessage({kind:'course',urls},[channel.port2])
 },
 async storage(){
  if(!window.caches)return this.modal('Ngoại tuyến','Trình duyệt chưa hỗ trợ bộ nhớ đệm.')
  const scope=new URL('.',document.baseURI).pathname.slice(0,-1)
  const cacheNames=await caches.keys(),name='lingo-study-v3'+scope
  const count=cacheNames.includes(name)?(await (await caches.open(name)).keys()).length:0
  const usage=await navigator.storage?.estimate?.().catch(()=>null)
  const space=usage?'<p>Trang web đang dùng '+(usage.usage/1048576).toFixed(1)+' MB trên trình duyệt (gồm cả dữ liệu học).</p>':''
  this.modal('Ngoại tuyến',space+'<p>'+count+' tệp phương tiện đã lưu. Xóa gói sẽ cần mạng để tải lại âm thanh và hình ảnh. Tiến độ học vẫn được giữ.</p><h3>Tải thẻ hình theo khóa</h3><p>Gồm ảnh, phát âm và câu ví dụ. Nên dùng Wi-Fi. Có thể dừng và tải tiếp.</p><div class="filters">'+names.map((n,c)=>'<button data-pack onclick="desk.downloadCourse('+c+')">'+safe(n)+'</button>').join('')+'</div><p id="courseStatus" role="status"></p><button id="stopCourse" hidden>Dừng tải</button><button id="dropPack" class="link">Xóa gói phương tiện</button>')
  el('dropPack').onclick=async()=>{
   if(!confirm('Xóa các tệp phương tiện đã tải?'))return
   await caches.delete(name)
   for(const n of cacheNames){
    const match=/^lingo-shell-v[0-9]+(.*)$/.exec(n)
    if(match&&match[1]===scope)await (await caches.open(n)).delete(scope+'/pack-ready')
   }
   this.storage()
  }
 }
})

// CMUdict, see CMU-LICENSE.txt. One consonant or one vowel differs per pair.
desk.sounds=[["fare","fear"],["kitchen","kitten"],["seal","sell"],["call","tall"],["door","four"],["heat","hurt"],["cat","hat"],["bitter","butter"],["coal","cool"],["mop","shop"],["hand","sand"],["chair","hair"],["seal","seat"],["deer","door"],["port","sort"],["term","worm"],["six","socks"],["stairs","stars"],["gift","lift"],["back","badge"],["arm","art"],["chair","chess"],["cold","hold"],["paint","paste"],["pear","share"],["piece","purse"],["hope","rope"],["bowl","coal"],["boat","goat"],["class","close"],["park","shark"],["crop","drop"],["nine","sign"],["peel","pool"],["bat","cat"],["find","wind"],["paste","waste"],["leisure","measure"],["heat","hot"],["play","prey"],["fan","fat"],["school","skill"],["later","waiter"],["house","mouse"],["mean","moon"],["boy","toy"],["clerk","clock"],["car","cause"],["aisle","oil"],["gallery","salary"],["map","wrap"],["cheap","cheese"],["blue","glue"],["dish","fish"],["lane","rain"],["scale","skate"],["funny","honey"],["seal","seed"],["slice","slide"],["talk","tall"],["mix","six"],["pink","wink"],["coat","kite"],["hair","head"],["cheap","chop"],["cool","pool"],["heat","seat"],["pallet","pilot"],["nest","test"],["tire","tower"],["knife","wife"],["rise","rose"],["safe","sale"],["router","ruler"],["badge","bag"],["bag","batch"],["note","vote"],["peel","poll"],["nurse","purse"],["bake","book"],["click","clock"],["total","turtle"],["bone","phone"],["labour","neighbor"],["tie","toe"],["bear","chair"],["white","wife"],["pass","piece"],["peach","piece"],["cap","cup"],["pie","sigh"],["pack","pass"],["kite","write"],["boat","note"],["agent","urgent"],["brown","crown"],["horse","source"],["link","wink"],["man","math"],["no","toe"],["show","toe"],["bone","loan"],["ship","shop"],["buy","shy"],["invent","invest"],["weak","work"],["lane","learn"],["boat","bowl"],["rope","rose"],["pool","tool"],["night","right"],["brain","train"],["race","rate"],["soar","song"],["map","math"],["call","wall"],["disc","dusk"],["graph","grass"],["call","cool"],["read","road"],["camel","castle"],["rat","right"],["major","pager"],["mass","mouse"],["bat","boot"],["sweep","sweet"],["tea","toy"],["chart","heart"],["mouse","mouth"],["bee","key"],["church","search"],["bed","bird"],["peak","week"],["cat","coat"],["dark","shark"],["fox","socks"],["purple","purpose"],["right","ripe"],["cap","wrap"],["coat","note"],["guest","rest"],["grade","great"],["law","saw"],["ride","road"],["laugh","leaf"],["sing","sit"],["cut","kite"],["serve","surge"],["fear","four"],["chop","shop"],["fat","rat"],["box","socks"],["quick","quiz"],["cart","heart"],["tall","wall"],["bee","fee"],["wash","watch"],["seat","seed"],["page","wage"],["bench","wrench"],["bee","buy"],["card","cart"],["bake","cake"],["sales","whales"],["bear","hair"],["dawn","dog"],["wall","wool"],["can","cash"],["fare","share"],["carry","curry"],["pen","ten"],["full","wool"],["use","yes"],["gate","rate"],["feather","weather"],["mass","math"],["hand","land"],["calm","cause"],["map","mop"],["ferry","vary"],["grade","grape"],["pull","push"],["sick","sing"],["bake","lake"],["bat","batch"],["left","theft"],["bear","bell"],["nest","rest"],["search","surge"],["laugh","loaf"],["beach","teach"],["learn","turn"],["employee","employer"],["heating","meeting"],["peace","peach"],["run","son"],["rain","rate"],["bunch","lunch"],["road","rose"],["back","bag"],["wave","whale"],["bone","bowl"],["curtain","kitten"],["brain","brown"],["knife","nine"],["father","feather"],["ride","ripe"],["scale","snail"],["leather","letter"],["paint","point"],["card","guard"],["pear","pet"],["route","write"],["leaf","loaf"],["donate","donut"],["daughter","water"],["pail","whale"],["peach","teach"],["lesson","listen"],["sigh","tie"],["wait","white"],["walk","week"],["lease","leave"],["router","tutor"],["lotion","motion"],["face","race"],["share","shell"],["menu","venue"],["four","pour"],["can","fan"],["boot","route"],["mask","task"],["night","site"],["rat","route"],["labor","neighbor"],["tie","toy"],["rope","soap"],["anchor","anger"],["mass","pass"],["grade","trade"],["news","nose"],["pail","peel"],["sand","sound"],["class","glass"],["near","year"],["left","lift"],["wait","wave"],["pager","paper"],["gray","prey"],["tennis","terrace"],["pail","pull"],["bell","sell"],["pause","pour"],["beef","leaf"],["trade","train"],["ring","sing"],["pie","shy"],["brave","break"],["cake","cook"],["earth","herb"],["bench","bunch"],["aisle","owl"],["coast","host"],["patience","patient"],["guest","test"],["lease","peace"],["goal","goat"],["small","smile"],["cart","cost"],["sneaker","speaker"],["site","white"],["head","red"],["grape","great"],["pack","peak"],["door","soar"],["bar","car"],["ear","eat"],["rent","rest"],["account","amount"],["pour","soar"],["slow","snow"],["break","brick"],["buy","hi"],["honey","sunny"],["claim","climb"],["radio","ratio"],["later","litter"],["hi","shy"],["bed","red"],["cable","table"],["talk","walk"],["buyer","fire"],["hurt","shirt"],["walk","work"],["coal","poll"],["peace","purse"],["deer","year"],["dawn","down"],["judge","jug"],["stress","stretch"],["pen","pet"],["sick","sit"],["calm","car"],["cow","key"],["light","write"],["hard","heart"],["dry","fry"],["race","rain"],["brick","bridge"],["tea","two"],["cry","dry"],["sleep","sweep"],["bride","bright"],["back","pack"],["mail","whale"],["box","fox"],["sale","sell"],["draw","dry"],["leather","weather"],["sad","seed"],["file","five"],["rise","size"],["deer","near"],["cook","hook"],["man","mean"],["search","serve"],["bill","hill"],["grading","grazing"],["can","man"],["lake","lock"],["scale","skill"],["cook","look"],["cherry","vary"],["hi","pie"],["big","pig"],["later","letter"],["click","quick"],["sample","simple"],["girl","goal"],["chop","mop"],["eat","eight"],["shower","tower"],["change","range"],["pet","wet"],["bell","boil"],["cotton","kitten"],["sign","son"],["coffee","copy"],["news","noon"],["medal","metal"],["learn","loan"],["loaf","loan"],["add","app"],["dawn","yawn"],["desk","dusk"],["rice","ripe"],["warming","warning"],["team","term"],["head","read"],["dark","park"],["batch","beach"],["plane","plate"],["soda","sofa"],["cells","sales"],["saw","sigh"],["clerk","click"],["fire","tire"],["mail","sale"],["snack","snake"],["key","tea"],["track","tram"],["lake","look"],["branch","brand"],["check","chick"],["guard","hard"],["ten","turn"],["chef","shell"],["chess","yes"],["rice","rise"],["cheap","sheep"],["file","full"],["red","ride"],["nine","noon"],["sort","source"],["bread","thread"],["bread","bride"],["track","truck"],["check","chess"],["skate","skirt"],["lemon","lesson"],["leisure","letter"],["collect","connect"],["field","sealed"],["sand","send"],["hug","jug"],["leave","love"],["shower","sour"],["sign","size"],["save","serve"],["gift","shift"],["knife","night"],["book","look"],["cable","label"],["cancel","candle"],["moon","noon"],["medal","model"],["freight","fruit"],["window","windy"],["no","show"],["suite","sweep"],["dinner","winner"],["fat","hat"],["cherry","ferry"],["save","wave"],["lock","rock"],["aisle","ice"],["cotton","curtain"],["hat","hot"],["lift","shift"],["week","work"],["clap","class"],["friend","trend"],["brain","brave"],["goal","poll"],["bitter","litter"],["cry","fry"],["pig","pin"],["peak","weak"],["site","size"],["debt","wet"],["locker","soccer"],["one","run"],["glass","grass"],["big","bill"],["gate","wait"],["pull","wool"],["funny","sunny"],["one","sun"],["run","sun"],["hope","soap"],["waiter","water"],["leather","leisure"],["app","up"],["bed","read"],["cap","cash"],["card","hard"],["term","turn"],["rent","wrench"],["bill","boil"],["sheep","ship"],["chick","sick"],["autumn","item"],["gate","goat"],["lease","loss"],["tariff","terrace"],["disc","risk"],["star","stock"],["finding","funding"],["new","no"],["cup","cut"],["safe","save"],["news","shoes"],["send","sound"],["ocean","open"],["buyer","tire"],["find","kind"],["pen","pin"],["juice","use"],["eyes","ice"],["fear","fish"],["mean","meat"],["router","writer"],["mail","mall"],["candle","handle"],["guest","nest"],["aim","eight"],["kind","wind"],["book","hook"],["fare","pear"],["hot","hurt"],["bar","jar"],["thread","threat"],["star","store"],["patient","payment"],["oil","owl"],["three","tree"],["climb","crime"],["freight","great"],["soap","soup"],["heading","wedding"],["dice","rice"],["fly","fry"],["coast","cost"],["tent","test"],["foot","full"],["define","design"],["launch","lunch"],["teach","team"],["salt","sort"],["beach","beef"]]

Object.assign(desk,{
 retry(){
  const a=this.shuffle(Object.values(this.data.quickErrors||{})).sort((a,b)=>b.count-a.count)
  if(!a.length)return this.modal('Ôn lỗi luyện nhanh','Bạn chưa có câu cần ôn.')
  this.quiz(a.slice(0,10).map(x=>x.item),0,'Ôn lỗi luyện nhanh')
 },
 soundMenu(){
  this.modal('1.000 cặp từ khác một âm','<p>Chọn một bộ, nhấn Nghe rồi chọn từ vừa nghe. Cặp âm Mỹ theo <a href="CMU-LICENSE.txt" target="_blank">CMUdict</a>. Giọng đọc phụ thuộc thiết bị.</p><div class="filters">'+Array.from({length:this.sounds.length/10},(_,i)=>'<button onclick="desk.soundsQuiz('+i+')">'+(10*i+1)+'–'+(10*i+10)+'</button>').join('')+'</div>')
 },
 soundsQuiz(i){
  this.quiz(this.shuffle(this.sounds.slice(i*10,i*10+10)).map(pair=>{
   const a=this.shuffle(pair)[0]
   return {a,listen:a,p:'Bạn nghe thấy từ nào?',o:this.shuffle(pair),e:pair.map(x=>x+' · '+(deck.find(w=>w.en.toLowerCase()===x)?.vi||practiceData[2][x])).join(' / ')}
  }),0,'Phân biệt âm')
 },
 readShelf(c=0){
  const rows=skillLibraryRows(c,1)
  this.modal('Đọc theo trình độ','<div class="filters">'+names.map((x,i)=>'<button onclick="desk.readShelf('+i+')" class="'+(c===i?'active':'')+'">'+x+'</button>').join('')+'</div><p>'+rows.length+' bài luyện đọc trong thư viện kỹ năng</p>'+rows.map(t=>'<button class="item" onclick="usageQuiz('+t.id+')">'+safe(t.name)+'</button>').join(''))
 },
 grammar(){
  const rows=[
   ['She ___ two cats.','has','have','She là chủ ngữ số ít. Has là động từ, two cats là tân ngữ.'],
   ['We ___ ready to leave.','are','is','We đi với are. Ready là tính từ, không cần thêm do.'],
   ['___ your sister live nearby?','Does','Do','Your sister là ngôi ba số ít. Dùng does và giữ live ở dạng nguyên mẫu.'],
   ['___ those your keys?','Are','Do','Động từ be nối those với your keys, không dùng trợ động từ do.'],
   ['I need ___ hour to finish this.','an','a','H trong hour không được phát âm. Từ bắt đầu bằng nguyên âm khi đọc.'],
   ['A dog ran past us. ___ dog was soaking wet.','The','A','Con chó đã xuất hiện ở câu trước, người đọc xác định được đối tượng.'],
   ['This is ___ useful tip.','a','an','Useful bắt đầu bằng âm /j/ như trong yes.'],
   ['Would you mind ___ the window?','opening','to open','Mind đi với V-ing. Đây là cách nhờ ai làm gì một cách lịch sự.'],
   ['We agreed ___ the bill.','to split','splitting','Agree to do something nghĩa là đồng ý làm gì.'],
   ['I look forward to ___ you.','seeing','see','To trong look forward to là giới từ. Sau giới từ dùng danh từ hoặc V-ing.'],
   ['I used to ___ here after school.','swim','swimming','Used to + động từ nguyên mẫu nói về thói quen trong quá khứ.'],
   ['I am used to ___ early.','getting up','get up','Be used to + V-ing diễn tả việc đã quen làm gì.']
  ]
  this.quiz(this.shuffle(rows).map(([p,a,b,e])=>({p,a,o:this.shuffle([a,b]),e})),0,'Ngữ pháp nền tảng')
 }
})

Object.assign(desk,{
 async workBank(preps=false){
  const title=preps?'Cụm từ và giới từ':'Luyện điền từ dạng Part 5'
  this.modal(title,'<p id="workLoading">Đang mở ngân hàng câu…</p>')
  const n=el('workLoading')
  try{
   if(!this.bank){
    this.bank=this.makeBank()
   }
   if(!n.isConnected||!this.dialog.open)return
   const rows=preps?this.bank.filter(x=>x[3]):this.bank
   this.workRows=rows
   const reviewed=preps?0:rows.filter(x=>x[4]).length
   const count=Math.ceil(rows.length/20)
   this.modal(title,'<p>'+rows.length.toLocaleString('vi-VN')+' câu · 20 câu mỗi bộ. '+(preps?'Chọn giới từ để khôi phục câu gốc.':'Bộ 1–'+Math.floor(reviewed/20)+' có lời giải biên tập riêng. Các bộ sau dùng lựa chọn tự động.')+'</p><small>Bài bổ trợ từ ba khóa, ưu tiên TOEIC. Câu tự động có thể có cách diễn đạt khác.</small>'+
    '<div class="filters"><button onclick="desk.workSet(-1,'+preps+')">Trộn · 10 phút</button>'+(reviewed?'<button id="mixEdited">Trộn câu đã biên tập</button>':'')+'</div>'+
    '<form id="openSet" class="filters"><label>Đến bộ <input required type="number" inputmode="numeric" min="1" max="'+count+'" id="setNumber" style="width:6em"></label><button>Mở bộ</button></form>'+
    '<label>Tìm theo từ hoặc nghĩa<input id="setSearch" type="search" placeholder="Ví dụ: budget, ngân sách"></label>'+
    (reviewed?'<label><input type="checkbox" id="onlyEdited"> Chỉ hiện bộ đã biên tập</label>':'')+
    '<small id="setCount" role="status"></small><div class="filters" id="setList"></div><div id="setPager" class="filters"></div>')
   const draw=(page=0)=>{
    const term=norm(el('setSearch').value.trim()),only=el('onlyEdited')?.checked
    const sets=Array.from({length:count},(_,i)=>i).filter(i=>(!only||(i+1)*20<=reviewed)&&(!term||rows.slice(i*20,i*20+20).some(([word,vi,s])=>norm(word+' '+vi+' '+s).includes(term))))
    el('setCount').textContent=sets.length+' bộ phù hợp'
    el('setList').innerHTML=sets.slice(page,page+25).map(i=>'<button onclick="desk.workSet('+i+','+preps+')">Bộ '+(i+1)+'</button>').join('')
    const nav=el('setPager')
    nav.replaceChildren()
    for(const [offset,label] of [[-25,'Trước'],[25,'Tiếp']]){
     if(page+offset<0||page+offset>=sets.length)continue
     const button=document.createElement('button')
     button.textContent=label;button.onclick=()=>{draw(page+offset);el('setCount').scrollIntoView({block:'center'})}
     nav.append(button)
    }
   }
   el('setSearch').oninput=()=>draw()
   el('openSet').onsubmit=e=>{e.preventDefault();this.workSet(Number(el('setNumber').value)-1,preps)}
   if(reviewed){
    el('onlyEdited').onchange=()=>draw()
    el('mixEdited').onclick=()=>this.workSet(-2,false)
   }
   draw()
  }catch{n.textContent='Chưa mở được ngân hàng câu. Kiểm tra mạng và thử lại.'}
 },
 workSet(i,preps){
  const rows=i===-2?this.workRows.filter(x=>x[4]):this.workRows
  const choices=preps?['at','in','on','of','to','by','for','with','from','over','about','against','out','up','through','as','into']:this.bank.map(r=>r[0])
  const set=i<0?this.shuffle(rows).slice(0,20):rows.slice(i*20,i*20+20)
  this.quiz(set.map(([word,vi,s,prep,review,course])=>{
   const [head,particle]=prep.split(' ')
   const a=preps?particle:word
   const p=preps?s.replace(new RegExp('\\b'+prep+'\\b'),head+' ___'):s.replace(new RegExp('\\b'+word+'\\b'),'___')
   if(review&&!preps)return {p:review.p,a,o:this.shuffle([a,...review.opts]),e:s+' · '+a+' — '+vi+'. '+review.why,course,skill:'Từ vựng',body:'Chọn phương án phù hợp nhất',reviewed:true}
   const dist=studyHub.distractors(a,s,vi,choices,preps)
   return {p,a,o:this.shuffle([a,...dist.slice(0,3)]),e:studyHub.explainGap(p,a,s,word,vi,preps),guide:true,preps,course,skill:preps?'Ngữ pháp':'Từ vựng',body:preps?'Khôi phục câu gốc · '+head+' …':'Gợi ý nghĩa · '+vi}
  }),i<0?600:0,(preps?'Giới từ':'Luyện dạng Part 5')+(i<0?' · Trộn':' · Bộ '+(i+1)))
 }
})

Object.assign(desk,{
 conversations(){
  if(this.scenes)return this.scenes
  const groups=tests.slice(0,20).flatMap((t,i)=>isToe(i)?t.sections[0].blocks.map(b=>({b,name:t.name})):[])
  const mini=new Map()
  for(const {b,name} of groups)if(+b.part===2){
   const first=b.audio.split('|')[0]
   if(first&&!mini.has(first)&&b.qs[0].a.length>1)mini.set(first,{lines:[first,b.qs[0].a],b,name})
  }
  this.scenes=[...[...mini.values()].slice(0,70),...groups.filter(x=>+x.b.part===3).map(x=>({...x,lines:x.b.audio.split('|')}))]
  return this.scenes
 },
 conversation(i=-1){
  const scenes=this.conversations()
  if(i===-1)return this.modal('Nghe và đóng vai','<p>70 cặp hỏi đáp và 130 hội thoại trích từ đề TOEIC. Luyện ở đây sẽ tiết lộ nội dung đề.</p>'+scenes.map((s,j)=>'<button class="item" onclick="desk.conversation('+j+')"><span>'+(j+1)+'. '+safe(s.lines[0])+'<small>'+safe(s.name)+' · Part '+s.b.part+'</small></span></button>').join(''))
  const s=scenes[i]
  page=7;visit('/goc-hoc/conversation/'+i,'Hội thoại · '+(i+1))
  render(link('Chọn cuộc hội thoại','desk.conversation()')+'<h2>Đóng vai · '+(i+1)+' / '+scenes.length+'</h2><p>'+safe(s.name)+' · Part '+s.b.part+' · Đọc vai B rồi mở lời thoại để đối chiếu.</p><div class="filters"><button onclick="speakScene(desk.scenes['+i+'].lines)">Nghe toàn bộ</button><button onclick="desk.sceneTest('+i+')">Kiểm tra</button></div>'+s.lines.map((x,j)=>'<section class="panel"><button class="link" onclick="speak(desk.scenes['+i+'].lines['+j+'])">▶ Lượt '+(j+1)+'</button>'+(j%2?'<details><summary>Hiện lời đáp</summary>'+safe(x)+'</details>':'<p>'+safe(x)+'</p>')+'</section>').join('')+spokenBlock(s.b.audio,undefined,true)+(i+1<scenes.length?link('Tiếp theo','desk.conversation('+(i+1)+')'):''))
 },
 sceneTest(i){
  const s=this.scenes[i]
  this.quiz(s.b.qs.map(q=>({...q,listen:(+s.b.part===2?s.lines[0]:s.lines.join(' ')),script:+s.b.part===2?s.lines[0]:s.b.audio})),0,'Hội thoại '+(i+1))
 },
 measure(b){
  const words=Array.from(el('parallelText').querySelectorAll('[lang=en]')).reduce((n,p)=>n+p.textContent.split(/\s+/).length,0)
  if(!this.started||this.started.button!==b){
   this.started={time:Date.now(),button:b}
   el('parallelText').classList.add('hideVi')
   b.textContent='Đọc xong · Xem tốc độ';return
  }
  const sec=(Date.now()-this.started.time)/1000
  if(sec<3){b.textContent='Đọc xong bấm lại để tính';return}
  const speed=Math.round(words*60/sec)
  const speeds=this.data.speeds??=[]
  speeds.unshift({date:dayKey(),speed,path:routePath()});speeds.splice(60);this.save()
  this.started=null
  b.textContent=speed+' từ/phút · Đo lại'
 }
})

Object.assign(desk,{
 shadowLesson(){lab("shadow",0)},
 hub(){
  const groups=[
   ['Học nền tảng','M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',[
    ['Kiểm tra Pre-A1 đến C2','stages()'],['78 bài theo ảnh','foundation()'],['Ngữ pháp dễ nhầm','grammar()'],['Ngày giờ, giá tiền, địa chỉ','numbers()']]],
   ['Từ và cụm từ','M4 19V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0 0 4h13M9 13l3-7 3 7M10 11h4',[
    ['Kho từ mở rộng','extra()'],['Cụm động từ và thành ngữ','wordGroups()'],['Tra cụm từ','catalogue()'],['Họ từ mở rộng','wordGroups(2)']]],
   ['Nghe và nói','M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z',[
    ['1.000 cặp âm','soundMenu()'],['Nối âm và trọng âm','stress()'],['Hội thoại theo vai','conversation()'],['Luyện nói theo mẫu','shadowLesson()']]],
   ['Cấu trúc và cách dùng','M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',[
    ['400 mẫu kết hợp','framesPage()'],['Cụm từ và giới từ','workBank(true)'],['Họ từ, đồng nghĩa và trái nghĩa','relations()'],['500 cặp dễ nhầm','confuse()']]],
   ['Đọc, viết và luyện thi','M14 5l5 5M4 20l5-1L21 7l-5-5L4 14zM13 20h8',[
    ['Đọc song ngữ','reader(0)'],['Thư viện đọc','readShelf()'],['Sửa lỗi và viết lại câu','transform()'],['Luyện thi nhanh','drills()']]],
   ['Trò chơi ôn tập','M8 6h8q4 0 5 6l1 6q-1 4-5 0l-2-2H9l-2 2q-4 4-5 0l1-6q1-6 5-6zM6 11h4M8 9v4M15 12h.1M18 10h.1',[
    ['Ghép cụm từ','halves()'],['Ghép từ với nghĩa','match()'],['Trò chơi từ vựng','play()'],['Thử thách 60 giây','play(2)']]]
  ]
  const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
  const mobile=matchMedia('(max-width: 620px)').matches
  const actions='<div class="deskShortcuts"><button onclick="desk.search()">'+icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')+'Tìm học liệu</button><button onclick="studyHub.notes()">'+icon('M6 3h12v18l-6-4-6 4z')+'Sổ tay · Ôn từ</button><button onclick="desk.retry()">'+icon('M4 11a8 8 0 1 1 2 7M4 5v6h6')+'Ôn lỗi luyện nhanh</button></div>'
  return actions+'<div class="deskGroups">'+groups.map(([title,path,items],i)=>
   '<details class="deskGroup"'+(!mobile||i===0?' open':'')+'><summary><span>'+icon(path)+'</span>'+title+icon('M6 9l6 6 6-6')+'</summary>'+
   items.map(([name,run])=>'<button onclick="desk.'+run+'"><span>'+name+'</span>'+icon('M9 6l6 6-6 6')+'</button>').join('')+'</details>'
  ).join('')+'</div>'
 },
 relations(k){
  if(!k)return this.modal('Quan hệ giữa các từ','<p>Đọc định nghĩa trước khi chọn. Cùng một từ có thể mang nhiều nghĩa khác nhau.</p><div class="filters"><button onclick="desk.relations(2)">Đồng nghĩa</button><button onclick="desk.relations(3)">Trái nghĩa</button><button onclick="desk.relations(4)">Họ từ</button></div>')
  const pool=Object.entries(wordData.lex).flatMap(([en,defs])=>defs.filter(d=>d[k].some(x=>x.toLowerCase()!==en)).map(d=>({en,d})))
  const used=new Set(),qs=[]
  for(const {en,d} of this.shuffle(pool)){
   if(used.has(en))continue
   used.add(en)
   const a=d[k].find(x=>x.toLowerCase()!==en)
   const excluded=new Set(wordData.lex[en].flatMap(x=>x.slice(2).flat()).concat(en))
   const distract=[...new Set(this.shuffle(pool).filter(x=>x.d[0]===d[0]&&!excluded.has(x.en)).map(x=>x.en))].slice(0,3)
   qs.push({a,p:en+' ('+d[0]+')',body:d[1],o:this.shuffle([a,...distract]),e:en+' · '+d[1]+' → '+[...new Set(d[k])].join(', ')})
   if(qs.length===10)break
  }
  this.quiz(qs,0,['','','Đồng nghĩa','Trái nghĩa','Cùng họ từ'][k])
 },
 halves(){
  const pool=deck.filter(w=>/^[a-z]+ [a-z]+( [a-z]+)?$/.test(w.en)&&w.example.toLowerCase().includes(w.en))
  this.quiz(this.shuffle(pool).slice(0,10).map(w=>{
   const [head,...rest]=w.en.split(' '),a=rest.join(' ')
   const o=this.shuffle(pool).map(x=>x.en.split(' ').slice(1).join(' ')).filter(y=>y!==a)
   return {p:head+' ___',body:w.vi,a,o:this.shuffle([a,...[...new Set(o)].slice(0,3)]),e:w.example}
  }),0,'Ghép cụm từ')
 },
 numbers(){
  const rows=[
   ['Ngày hẹn','The dentist can see you on the third of July.','3 July','7 March','13 July','July là tháng 7. Third là ngày thứ ba.'],
   ['Giờ tàu chạy','The train leaves at a quarter to eight.','7:45','8:15','8:45','A quarter to là còn 15 phút nữa tới giờ được nhắc.'],
   ['Số tiền cần trả','The scarf was fifty pounds, but now it is only fifteen.','£15','£50','£55','Now chỉ giá hiện tại. Fifteen kết thúc bằng âm /n/.'],
   ['Số điện thoại','Call oh, seven, double two, five, nine, zero.','0722590','0725590','0722599','Oh là 0, double two là hai số 2.'],
   ['Địa chỉ','The shop is at fourteen Park Lane, just across from number forty.','14 Park Lane','40 Park Lane','4 Park Lane','Across from là đối diện. Forty là số nhà đối diện.'],
   ['Mã bưu chính','Our new postcode is B, S, one, four, two, Q, T.','BS14 2QT','BS40 2QT','BS14 2GT','One four là 14. Q đọc /kjuː/.']
  ]
  this.quiz(rows.map(([p,listen,a,b,c,e])=>({p,listen,a,o:this.shuffle([a,b,c]),e:listen+' · '+e})),0,'Nghe thông tin cụ thể')
 },
 stress(){
  const lines=[
   ['Pick it up.','pick‿it‿up','Nối phụ âm cuối /k/ và /t/ với nguyên âm đầu từ sau.'],
   ['Can I have a look?','can‿I · have‿a LOOK','Have nối với a. Nhấn LOOK khi hỏi xin xem.'],
   ['I ordered a black coffee.','a BLACK COFfee','Coffee nhấn âm đầu. A thường đọc nhẹ /ə/.'],
   ['We need a record of every call.','a REcord','Record là danh từ, nhấn âm đầu.'],
   ['Please record your message.','reCORD','Record là động từ, nhấn âm sau.']
  ]
  this.modal('Nối âm và trọng âm',lines.map(([s,t,e])=>'<section class="panel"><button class="link" onclick="speak(this.textContent)">'+s+'</button><h3>'+t+'</h3><p>'+e+'</p></section>').join(''))
 }
})

desk.makeBank=function(){
 const work=/\b(?:bank|company|employee|manager|executive|reception|contract|factory|office|manufacturing|product|project|industry|meeting|conference|warehouse|business|customer|client|service|market|sales|profit|stock|investment|management|director|retail|store|restaurant|hotel|flight|station|ticket|airport|delivery|order|shipment|supplier|report|staff|salary|worker|department|payment|invoice|company|schedule|training|commercial|trade|budget|finance|travel|passenger|reservation|firm|equipment|interview|marketing|team|workplace|policy|insurance|shipping|board|account|advertising|branch|purchase|price|cost|production|maintenance|contractor|employer|construction|repair|facilities|manufacture|profit|tax|promotion|revenue|discount|survey|financial|loan|store|workshop|job|recruitment|hours|employment|administration|transport|goods|cash|shop|engineer|package|brand|mail|email|software|data|presentation|pay|career|sale|export|import|cost|building|design|order|business|quality|technology|computer|museum|transportation|event|visitor|tour|ticket|health|doctor|hospital|clinic|patient|library|application|organization|research|delivery|construction|security|agreement|support|telephone|apartment|rent|lease|parking|city|public|vehicle|professional|insurance|safety|engineer|system|machine|work)s?\b/i
 const rows=[],seen=new Set(),frames=new Set(),prompts=new Set()
 const rank=w=>w.topic.course===1?0:work.test(w.example)?1:2
 for(const w of [...deck].sort((x,y)=>rank(x)-rank(y))){
  let {en,vi,example:s}=w
  if(!vi||s.length<24||en.length<3||!/^[a-z]+( [a-z]+)*$/.test(en)||!/^([A-Z])/.test(s)||/[<>_]/.test(s)||seen.has(s.toLowerCase()))continue
  if(s.match(new RegExp('\\b'+en+'\\b','g'))?.length!==1)continue
  const review=upgrade.edits.get(s)
  seen.add(s.toLowerCase())
  if(review&&review.w===en){
   s=review.p.replace('___',en)
   vi=review.vi
  }
  const prompt=s.replace(new RegExp('\\b'+en+'\\b'),'___').toLowerCase().replace(/\s+/g,' ')
  if(prompts.has(prompt))continue
  prompts.add(prompt)
  const revised=practiceReviews.get(s)
  if(revised&&revised.w===en){
   vi=revised.vi
   s=revised.p.replace('___',en)
  }
  const prep=Array.from(s.matchAll(/\b([A-Za-z]{3,}) (at|in|to|on|of|for|about|with|by|from|over|into|against|through|as|out|up|after|before|during|under|without|between)\b/g))
   .find(m=>!frames.has(m[0].toLowerCase())&&!/^(she|his|her|has|are|were|have|had|was|the|you|they|this|that|how|what|there|their|and|our|not|will|who|would|could|them|him|your|its|but|some|any|those|these|which|when|where|why|from|with|into|over|out|all|just|here|only|then|now)$/i.test(m[1]))
  if(prep)frames.add(prep[0].toLowerCase())
  rows.push([en,vi,s,prep?.[0]||'',review?.w===en?review:revised?.w===en?revised:null,w.topic.course])
  if(rows.length===5000)break
 }
 const base=new Set(upgrade.edits.values())
 return rows.sort((a,b)=>Number(base.has(b[4]))-Number(base.has(a[4])))
}

Object.assign(desk,{
 stages(i){
  const levels=['Pre-A1','A1','A2','B1','B2','C1','C2']
  const groups=[
   ['Chào hỏi và thông tin cá nhân',[
    ['Hello! My ___ is Mai.','name','age','home','My name is … dùng để giới thiệu tên.'],
    ['How old are you?','I’m nine.','I’m Mai.','I’m here.','How old hỏi tuổi.'],
    ['I ___ from Hanoi.','am','is','are','I đi với am.']]],
   ['Sinh hoạt thường ngày',[
    ['What time ___ the shop open?','does','didn’t','do','The shop là số ít. Dùng does để hỏi giờ cửa hàng bắt đầu mở cửa.'],
    ['There ___ two cups on the table.','are','is','has','Two cups là cụm danh từ số nhiều.'],
    ['We have lunch ___ noon.','at','on','in','Dùng at với noon.']]],
   ['Kể chuyện và so sánh',[
    ['I ___ my keys on the bus yesterday.','left','leave','have left','Yesterday là thời gian đã kết thúc. Leave chuyển thành left.'],
    ['This route is ___ than the old one.','safer','safest','as safe','Than báo hiệu so sánh hơn.'],
    ['I was cooking when the lights ___ out.','went','go','have gone','Hành động go out xảy ra đột ngột giữa lúc đang nấu ăn.']]],
   ['Giả định và trải nghiệm',[
    ['If I had a car, I ___ you home now.','would drive','drove','will drive','Điều kiện loại hai nói về giả định trái hiện tại.'],
    ['I have lived here ___ I was six.','since','for','during','Since đi với mốc bắt đầu, ở đây là một mệnh đề.'],
    ['Do you know where ___?','the station is','is the station','does the station','Câu hỏi gián tiếp giữ trật tự chủ ngữ trước động từ.']]],
   ['Diễn đạt lại và suy luận',[
    ['They left at six, so they ___ by now.','should have arrived','should arrive yesterday','must arriving','Should have + phân từ diễn tả kỳ vọng về việc đã xảy ra.'],
    ['I wish I ___ that email last night.','had not sent','do not send','would not send','Nuối tiếc hành động trong quá khứ dùng quá khứ hoàn thành.'],
    ['The building, ___ roof collapsed, is empty.','whose','which','that','Whose thể hiện quan hệ sở hữu với roof.']]],
   ['Đảo ngữ và sắc thái',[
    ['Not until the last page ___ the narrator’s identity.','did I discover','I discovered','had I discover','Đưa Not until lên đầu câu làm đảo trợ động từ ở mệnh đề chính.'],
    ['Her objection was dismissed on the ___ that it lacked evidence.','grounds','terms','limits','On the grounds that nêu căn cứ của một quyết định.'],
    ['Had the warning arrived sooner, we ___ the loss.','might have avoided','will avoid','may avoiding','Had + chủ ngữ + phân từ thay cho If trong điều kiện quá khứ.']]],
   ['Lập luận và thành ngữ',[
    ['Far from ___ the dispute, the announcement reignited it.','settling','settle','having settle','From là giới từ nên theo sau bằng V-ing. Far from nhấn mạnh kết quả ngược kỳ vọng.'],
    ['The distinction is by no ___ merely academic.','means','ways','odds','By no means phủ định mạnh ý cho rằng khác biệt chỉ có giá trị lý thuyết.'],
    ['His account is at ___ with the records.','odds','ease','stake','At odds with nghĩa là mâu thuẫn với. At stake nói về điều đang bị đe dọa.']]]
  ]
  if(i==null)return this.modal('Kiểm tra theo chặng','<p>Chọn chặng để thử hoặc bỏ qua. Mỗi chặng có ba câu định hướng, không dùng để chứng nhận trình độ CEFR.</p>'+groups.map(([name],k)=>'<button class="item" onclick="desk.stages('+k+')">'+levels[k]+' · '+name+'</button>').join(''))
  this.quiz(groups[i][1].map(([p,a,b,c,e])=>({p,a,o:this.shuffle([a,b,c]),e})),0,'Chặng '+levels[i],'<button class="link" onclick="desk.stages()">Đổi chặng</button>')
 }
})

// Complement patterns are studied separately from the sentence frame course.
desk.frames=[]
for(const line of `Động từ đi với to + V|to|V
agree=đồng ý
afford=có đủ khả năng
aim=đặt mục tiêu
appear=có vẻ
arrange=thu xếp
ask=xin phép
attempt=cố gắng
choose=lựa chọn
claim=tuyên bố
decide=quyết định
demand=kiên quyết yêu cầu
deserve=xứng đáng
expect=mong đợi
fail=không làm được
hesitate=do dự
hope=hy vọng
learn=học cách
manage=xoay xở được
offer=đề nghị làm giúp
pretend=giả vờ
Động từ chỉ ý định hoặc kết quả|to|V
plan=lên kế hoạch
prepare=chuẩn bị
promise=hứa
refuse=từ chối
seem=dường như
tend=có xu hướng
threaten=dọa
volunteer=tình nguyện
want=muốn
wish=mong muốn
struggle=chật vật
resolve=quyết tâm
proceed=tiếp tục chuyển sang làm
undertake=cam kết thực hiện
seek=tìm cách
happen=tình cờ
wait=chờ
rush=vội vàng
long=khao khát
neglect=sơ suất quên làm
Động từ theo sau bằng danh động từ|V-ing|
avoid=tránh
admit=thừa nhận đã làm
consider=cân nhắc
delay=trì hoãn
deny=phủ nhận đã làm
dislike=không thích
enjoy=thích
finish=làm xong
imagine=tưởng tượng
keep=tiếp tục
mention=đề cập đến
mind=thấy phiền
miss=nhớ cảm giác
postpone=hoãn
practise=luyện tập
quit=ngừng hẳn
recommend=khuyến nghị
risk=liều làm
suggest=đề xuất
resist=cưỡng lại ý muốn
Động từ tác động đến người khác|to|V
advise sb=khuyên ai
allow sb=cho phép ai
ask sb=nhờ ai
cause sb=khiến ai
challenge sb=thách ai
convince sb=thuyết phục ai
encourage sb=khuyến khích ai
enable sb=tạo điều kiện cho ai
expect sb=mong ai
force sb=ép ai
hire sb=thuê ai
instruct sb=hướng dẫn ai
invite sb=mời ai
order sb=ra lệnh cho ai
persuade sb=thuyết phục được ai
remind sb=nhắc ai
require sb=yêu cầu ai
teach sb=dạy ai
tell sb=bảo ai
urge sb=thúc giục ai
Tính từ theo sau bằng động từ nguyên mẫu|to|V
be able=có thể
be afraid=sợ không dám
be anxious=nóng lòng
be bound=chắc chắn sẽ
be careful=cẩn thận
be certain=chắc chắn sẽ
be delighted=rất vui khi
be determined=quyết tâm
be eager=háo hức
be free=được tự do
be glad=vui khi
be happy=sẵn lòng
be likely=có khả năng sẽ
be lucky=may mắn được
be prepared=sẵn sàng
be proud=tự hào khi
be ready=sẵn sàng
be reluctant=miễn cưỡng
be surprised=ngạc nhiên khi
be willing=sẵn lòng
Giới từ to trước danh động từ|to|V-ing
look forward=mong chờ
be used=đã quen với
get used=dần quen với
be accustomed=quen với
object=phản đối
admit=thừa nhận đã làm
confess=thú nhận
be committed=cam kết
be dedicated=tận tâm
be opposed=phản đối
be open=sẵn lòng cân nhắc
get around=cuối cùng cũng có thời gian làm
resort=đành phải dùng đến
contribute=góp phần
devote time=dành thời gian
pay attention=chú ý
adapt=thích nghi
adjust=điều chỉnh để thích ứng
come close=suýt
stick=kiên trì với việc
Tính từ chỉ cảm xúc và khả năng|of|N / V-ing
be afraid=sợ
be ashamed=xấu hổ vì
be aware=nhận thức được
be capable=có khả năng
be certain=tin chắc về
be conscious=ý thức được
be fond=thích
be frightened=hoảng sợ
be guilty=có lỗi vì
be incapable=không có khả năng
be proud=tự hào về
be scared=sợ
be sick=chán ngấy
be sure=chắc chắn về
be tired=mệt mỏi vì
be wary=cảnh giác với
be suspicious=nghi ngờ
be jealous=ghen tị về
be terrified=rất sợ
be mindful=lưu tâm đến
Cụm động từ với for|for|N
account=giải thích nguyên nhân của
allow=tính đến
apologize=xin lỗi về
apply=nộp đơn xin
ask=yêu cầu
call=kêu gọi
care=chăm sóc
campaign=vận động ủng hộ
compensate=bù đắp cho
compete=cạnh tranh để giành
hope=hy vọng có được
look=tìm kiếm
pay=trả tiền cho
prepare=chuẩn bị cho
qualify=đủ điều kiện nhận
search=tìm kiếm
stand=viết tắt của
vote=bỏ phiếu cho
wait=chờ
work=làm việc cho
Động từ đi với on|on|N
agree=thống nhất về
base sth=dựa điều gì vào
bet=đặt cược vào
blame sth=đổ lỗi việc gì cho
build=phát triển dựa trên
comment=bình luận về
concentrate=tập trung vào
count=trông cậy vào
decide=quyết định chọn
depend=phụ thuộc vào
elaborate=trình bày kỹ hơn về
focus=tập trung vào
insist=khăng khăng đòi
operate=phẫu thuật cho
rely=dựa vào
report=đưa tin về
spend money=chi tiền cho
touch=đề cập sơ qua
vote=biểu quyết về
work=làm hoặc cải thiện
Động từ đi với in|in|N
believe=tin vào
engage=tham gia
excel=nổi trội trong
invest=đầu tư vào
major=học chuyên ngành
participate=tham gia
result=dẫn đến kết quả
specialize=chuyên về
succeed=thành công trong
take part=tham gia
be involved=có liên quan đến
be interested=quan tâm đến
be fluent=thông thạo
be experienced=có kinh nghiệm về
be rich=giàu
be skilled=thành thạo
be confident=tự tin vào
have faith=có niềm tin vào
show interest=thể hiện sự quan tâm đến
play a role=đóng vai trò trong
Động từ đi với from|from|N
benefit=hưởng lợi từ
borrow sth=mượn thứ gì từ
come=đến từ
differ=khác với
escape=thoát khỏi
graduate=tốt nghiệp từ
hear=nhận được tin từ
inherit sth=thừa hưởng thứ gì từ
learn=học hỏi từ
originate=bắt nguồn từ
protect sb=bảo vệ ai khỏi
recover=hồi phục sau
resign=từ chức ở
result=bắt nguồn từ
retire=nghỉ việc ở
suffer=chịu đựng
withdraw=rút khỏi
derive sth=thu được thứ gì từ
separate A=tách A khỏi
hide sth=giấu điều gì khỏi
Động từ đi với with|with|N
agree=đồng tình với
argue=tranh luận với
assist sb=hỗ trợ ai về
begin=bắt đầu bằng
collaborate=hợp tác với
communicate=giao tiếp với
comply=tuân thủ
cope=đối phó với
deal=xử lý
disagree=bất đồng với
discuss sth=thảo luận việc gì với
end=kết thúc bằng
equip sb=trang bị cho ai
experiment=thử nghiệm với
help sb=giúp ai về
interfere=cản trở
negotiate=đàm phán với
provide sb=cung cấp cho ai
replace A=thay A bằng
share sth=chia sẻ thứ gì với
Động từ và tính từ với at|at|N
aim=nhắm vào
arrive=đến một địa điểm cụ thể
glance=liếc nhìn
laugh=cười nhạo
look=nhìn vào
point=chỉ vào
shout=quát
smile=mỉm cười với
stare=nhìn chằm chằm
throw sth=ném thứ gì vào
wave=vẫy tay với
be good=giỏi
be bad=kém
be brilliant=rất giỏi
be surprised=ngạc nhiên về
be shocked=bàng hoàng vì
be amazed=kinh ngạc trước
be delighted=vui mừng trước
be skilled=thành thạo
be terrible=rất kém
Trao đổi thông tin và cảm xúc|about|N
argue=tranh cãi về
ask=hỏi về
boast=khoe khoang về
care=quan tâm đến
complain=phàn nàn về
dream=mơ về
forget=quên mất
hear=nghe kể về
joke=nói đùa về
know=biết về
learn=tìm hiểu về
read=đọc về
talk=nói chuyện về
think=suy nghĩ về
warn sb=cảnh báo ai về
worry=lo lắng về
be curious=tò mò về
be excited=háo hức về
be nervous=hồi hộp về
be serious=nghiêm túc về
Động từ hướng đến đối tượng|to|N
add sth=thêm thứ gì vào
appeal=hấp dẫn đối với
belong=thuộc về
compare A=ví A với
connect A=kết nối A với
explain sth=giải thích điều gì cho
happen=xảy đến với
introduce sb=giới thiệu ai với
lead=dẫn đến
listen=lắng nghe
look up=ngưỡng mộ
object=phản đối
react=phản ứng với
refer=đề cập đến
relate=có liên quan đến
reply=trả lời
respond=phản hồi
return=trở về
speak=nói chuyện với
subscribe=đăng ký theo dõi
Danh từ đi với of|of|N
a lack=sự thiếu hụt
a range=một loạt
a variety=nhiều loại
a shortage=tình trạng thiếu
a series=một chuỗi
a means=một phương tiện
the cause=nguyên nhân của
the cost=chi phí của
the effect=tác động của
the importance=tầm quan trọng của
the purpose=mục đích của
the risk=nguy cơ
the value=giá trị của
the impact=ảnh hưởng của
the number=số lượng
the quality=chất lượng của
the rate=tỷ lệ
the role=vai trò của
the source=nguồn gốc của
evidence=bằng chứng về
Danh từ và tính từ với for|for|N
a reason=một lý do cho
a need=nhu cầu về
a demand=nhu cầu đối với
a preference=sự ưa thích đối với
a request=một yêu cầu về
a substitute=thứ thay thế cho
an opportunity=một cơ hội cho
respect=sự tôn trọng dành cho
responsibility=trách nhiệm đối với
support=sự ủng hộ dành cho
be eligible=đủ điều kiện nhận
be famous=nổi tiếng vì
be grateful=biết ơn vì
be known=được biết đến vì
be late=đến muộn
be prepared=đã chuẩn bị cho
be ready=sẵn sàng cho
be responsible=chịu trách nhiệm về
be suitable=phù hợp với
be useful=hữu ích cho
Danh từ và tính từ với to|to|N
a solution=một giải pháp cho
an answer=một câu trả lời cho
an alternative=một lựa chọn thay thế cho
an approach=một cách tiếp cận
a threat=mối đe dọa đối với
a barrier=rào cản đối với
a key=chìa khóa dẫn đến
a response=một phản hồi đối với
access=quyền tiếp cận
damage=thiệt hại đối với
be allergic=dị ứng với
be close=gần
be equal=ngang bằng với
be familiar=quen thuộc đối với
be harmful=có hại cho
be linked=có liên hệ với
be married=kết hôn với
be relevant=có liên quan đến
be similar=tương tự
be subject=chịu sự chi phối của
Cụm động từ với up|up|N
bring=nêu vấn đề
build=tích lũy
call=gọi điện cho
clean=dọn sạch
cut=cắt nhỏ
draw=soạn thảo
give=từ bỏ
hang=treo lên
look=tra cứu
make=bịa ra
pick=đón hoặc nhặt
put=dựng lên
save=tích cóp
set=thành lập
speed=đẩy nhanh
sum=tóm tắt
take=bắt đầu một sở thích
tidy=dọn gọn
turn=tăng âm lượng
wrap=kết thúc
Cụm động từ với out|out|N
carry=tiến hành
check=xem thử
cross=gạch bỏ
cut=cắt rời
figure=tìm ra cách giải
fill=điền vào biểu mẫu
find=phát hiện
give=phân phát
hand=phát tận tay
leave=bỏ sót
map=lập kế hoạch chi tiết
pick=chọn ra
point=chỉ ra
print=in ra
put=dập tắt
rule=loại trừ
send=gửi đi
sort=giải quyết
take=lấy ra
work=giải ra`.split('\n')){
 if(line.includes('|')){
  const [title,form,tail]=line.split('|')
  desk.frames.push({title,form,tail,rows:[]})
 }else{
  const [head,vi]=line.split('=')
  desk.frames.at(-1).rows.push({head,vi})
 }
}
Object.assign(desk,{
 framesPage(i=-1){
  if(!this.frames[i])return this.modal('400 mẫu kết hợp','<p>Mỗi nhóm có 20 mẫu. Một từ có thể đi với nhiều giới từ tùy nghĩa.</p>'+this.frames.map((x,k)=>'<button class="item" onclick="desk.framesPage('+k+')">'+(k+1)+'. '+x.title+'</button>').join('')+'<button class="link" onclick="desk.frameQuiz()">Luyện ngẫu nhiên</button>')
  const t=this.frames[i]
  page=7;visit('/goc-hoc/frames/'+i,t.title)
  render(link('Tất cả nhóm','desk.framesPage()')+'<h2>'+t.title+'</h2><p>V là động từ nguyên mẫu, V-ing là dạng thêm -ing, N là danh từ hoặc cụm danh từ, sb là người, sth là vật hoặc sự việc.</p>'+(i>=18?'<p>Với các cụm có thể tách, đại từ tân ngữ thường đứng giữa động từ và tiểu từ, như <b>pick it up</b>.</p>':'')+'<div class="filters"><button onclick="desk.frameQuiz('+i+')">Nhớ lại cụm từ</button><button onclick="desk.frameQuiz()">Trộn 20 nhóm</button></div>'+t.rows.map(r=>'<details class="panel"><summary>'+r.head+' '+t.form+' '+t.tail+'</summary><p>'+r.vi+'</p></details>').join('')+(i<19?link('Nhóm tiếp theo','desk.framesPage('+(i+1)+')'):''))
 },
 frameQuiz(i=-1){
  const rows=this.frames.flatMap((g,k)=>i<0||i===k?g.rows.map(r=>({...r,...{tail:g.tail,form:g.form}})):[])
  const qs=this.shuffle(rows).slice(0,20).map(r=>{
   const hint=r.head+' ___ '+r.tail
   const a=i<0?r.form:r.head
   const alternatives=new Set(rows.filter(x=>x.head===r.head).map(x=>x.form))
   const o=i<0?this.shuffle([a,...this.shuffle(['to','on','at','about','of','with','from','up','for','in','out','V-ing'].filter(x=>!alternatives.has(x))).slice(0,3)]):[]
   return {p:i<0?hint:'___ '+r.form+' '+r.tail,a,body:r.vi+(i<0?'':' · Bắt đầu bằng '+a.slice(0,Math.min(3,a.length-1))+'…'),o,e:r.head+' '+r.form+' '+r.tail+' · '+r.vi}
  })
  this.quiz(qs,0,'Mẫu kết hợp')
 }
})

Object.assign(desk,{
 speaking(i=0){
  const topics=[
   'Describe a place in your town that has changed. Say where it is, what it looked like before, what changed and how you feel about it.',
   'Describe a skill you learned outside school. Say who taught you, how you practised, what was difficult and how you use it now.',
   'Describe a journey that took longer than expected. Explain where you went, who was with you, what caused the delay and how you spent the extra time.',
   'Describe a time someone gave you useful advice. Say who the person was, what they told you, what you did next and why it helped.',
   'Describe an object you have kept for a long time. Say what it is, where you got it, where you keep it and why you still have it.',
   ...upgrade.speakingPrompts.slice(5).map(row=>row[6])
  ]
  if(!topics[i])i=0
  page=7;visit('/goc-hoc/speaking/'+i,'Speaking · '+upgrade.speakingPrompts[i][0])
  render(link('Không gian cá nhân','desk.home()')+'<h2>IELTS Speaking · Part 1–3</h2><div class="filters">'+topics.map((_,j)=>'<button class="'+(i===j?'active':'')+'" onclick="desk.speaking('+j+')">'+(j+1)+' · '+safe(upgrade.speakingPrompts[j][0])+'</button>').join('')+'</div>'+upgrade.speakingBlock(i,1)+'<section class="panel"><h3>Part 2 · Nói theo thẻ</h3><p lang="en">'+safe(topics[i])+'</p><label>Ghi chú cá nhân<textarea id="cueNotes" maxlength="3000" placeholder="Ghi từ khóa, sự kiện và cảm xúc">'+safe(this.data.cueNotes?.[i]||'')+'</textarea></label><button class="link" onclick="desk.prep()">Chuẩn bị 1 phút, nói 2 phút</button><h3 id="prepTime"></h3>'+voiceControls()+'<div class="filters" style="margin:6px 0"><button type="button" id="deskSaveVoice">💾 Lưu vào nhật ký nói</button><button type="button" onclick="lingoFeatures.speakingJournal()">📂 Nhật ký ghi âm</button></div><p>Đồng hồ độc lập với ghi âm. Bấm dừng ghi trước khi đổi thẻ.</p></section>'+upgrade.speakingBlock(i,3))
  el('cueNotes').oninput=e=>{(this.data.cueNotes??={})[i]=e.target.value;this.save()}
  el('deskSaveVoice').onclick=()=>lingoFeatures.saveCurrentRecording(upgrade.speakingPrompts[i][0],topics[i],2)
 },
 essay(i=0){
  const tasks=[
   ['Opinion','Cities should charge drivers to enter busy areas at peak times. To what extent do you agree or disagree?','Nêu mức độ đồng ý, giải thích cơ chế giảm ùn tắc và xem xét trường hợp người đi làm không có xe buýt.'],
   ['Discussion','Some people believe children should learn to cook at school. Others think this is a responsibility for parents. Discuss both views and give your own opinion.','Phân tích lợi thế của trường và gia đình. Nêu rõ hai bên có thể phối hợp như thế nào.'],
   ['Advantages and disadvantages','Many public services now require people to make appointments online. Do the advantages of this development outweigh the disadvantages?','Cân nhắc thời gian tiết kiệm được với nguy cơ loại trừ người cần hỗ trợ. Giải thích yếu tố nào quan trọng hơn.'],
   ['Problems and solutions','Many towns are losing independent shops. What problems does this cause, and what measures could local authorities take?','Ghép từng vấn đề với một giải pháp thuộc thẩm quyền địa phương.'],
   ['Two questions','An increasing number of adults are learning to play a musical instrument. Why might this be happening? What benefits can this bring to individuals?','Tách nguyên nhân người lớn bắt đầu học khỏi lợi ích sau khi học. Dành dung lượng cho cả hai câu hỏi.']
  ]
  if(!tasks[i])i=0
  page=7;visit('/goc-hoc/essay/'+i,'Writing Task 2 · '+tasks[i][0])
  const drafts=this.data.essays??={}
  const samplesByTask=[
   [
    ['I think charging drivers is good. There are too many cars and traffic is bad. If people pay money, there will be fewer cars.','Lập trường rõ, nhưng câu hai chỉ lặp lại vấn đề. Chưa giải thích người lái xe sẽ thay đổi hành vi thế nào.'],
    ['A fee could reduce traffic because some commuters would take the bus instead. However, it could be unfair to people who have no other way to reach work.','Có quan hệ nguyên nhân và kết quả. Cần ví dụ và cách giải quyết ngoại lệ.'],
    ['A rush-hour charge could persuade office workers to switch to rail, freeing road space for people who cannot travel by train. A nurse finishing a night shift, for instance, may have no bus home. I would therefore exempt workers whose shifts fall outside public transport hours.','Ví dụ cụ thể dẫn tới đề xuất miễn phí hợp lý. Có thể phân tích sâu hơn điều kiện để chính sách hiệu quả.'],
    ['A congestion charge changes behaviour only when drivers have a credible alternative. On a route served by frequent trains, a modest fee may be enough to shift hundreds of commuters off the road. On an estate where the first bus arrives after the factory gates close, the same fee simply cuts workers’ pay. I would introduce the charge corridor by corridor, once reliable services were in place.','Đối chiếu hai tình huống cùng một mức phí, chỉ ra điều kiện quyết định và chuyển lập luận thành khuyến nghị cụ thể.']
   ],
   [
    ['Schools should teach cooking because it is a useful skill. Some parents are busy so children do not learn at home. I think both schools and parents can help.','Nêu được cả hai phía nhưng còn chung chung, chưa chỉ rõ điểm mạnh riêng của nhà trường và gia đình.'],
    ['Learning to cook at school ensures every child acquires basic nutrition knowledge, regardless of family background. On the other hand, parents can pass down cultural recipes and everyday habits in a real kitchen.','So sánh được hai môi trường học tập, nhưng kết nối tới quan điểm cá nhân vẫn còn ngắn.'],
    ['School cooking lessons guarantee a baseline of food safety and balanced meal planning for pupils whose parents work long shifts. Parents, however, remain better placed to turn those rules into daily routines through shared shopping and family meals. In my view, schools should teach the fundamentals while families reinforce them through regular practice.','Phân vai rõ ràng giữa nhà trường và gia đình, lập luận mạch lạc và có quan điểm cân bằng.'],
    ['Treating cooking as either a school subject or a domestic duty creates a false choice. Classrooms offer structured hygiene standards and nutrition literacy that busy households may overlook, yet a weekly forty-minute lesson rarely builds instinctive kitchen confidence. A durable approach combines mandatory basic modules at school with practical family involvement at home, ensuring equity without erasing personal food traditions.','Lật ngược thế đối lập, nêu hạn chế thực tế của từng phía và đưa ra giải pháp phối hợp chặt chẽ, ngôn từ học thuật tự nhiên.']
   ],
   [
    ['Online booking is fast and easy. People do not need to wait in line. But old people may not know how to use the internet.','Nêu được ưu và nhược điểm cơ bản nhưng câu ngắn, lập luận chưa sâu và chưa trả lời rõ mặt nào vượt trội hơn.'],
    ['Requiring online appointments saves staff time and reduces crowded waiting rooms. Nevertheless, it can exclude elderly citizens or low-income residents who lack reliable internet access. Overall, the benefits are greater if offline help is still offered.','Đề cập hai chiều rõ ràng và có kết luận, cần phân tích sâu hơn tác động thực tế của việc bị loại trừ.'],
    ['Digital booking systems cut administrative delays and let citizens pick convenient slots outside office hours, which benefits the majority of working adults. The drawback is that a strictly online rule locks out residents without smartphones or digital literacy—often the very people who rely most on public clinics and welfare offices. The advantages outweigh the drawbacks only when phone or walk-in channels remain open alongside the portal.','Cân đo cụ thể mức độ nghiêm trọng của nhược điểm (nhóm dễ tổn thương) và nêu điều kiện rõ để lợi ích vượt trội.'],
    ['Online scheduling undeniably streamlines high-volume public services by eliminating paper queues and matching staffing to demand. Yet efficiency cannot be the sole metric of a public institution, whose mandate is universal access. Where online-only portals turn routine healthcare or benefit renewals into a barrier for older or digitally excluded residents, the social cost eclipses the administrative saving. The shift is therefore a net gain only when designed as a default convenience rather than an exclusive gatekeeper.','Đặt tiêu chí đánh giá ở tầm chính sách công (hiệu suất vs. tiếp cận phổ quát), lập luận sắc nét và từ vựng chuẩn xác.']
   ],
   [
    ['Many small shops are closing because of big supermarkets. This is bad for the town and people lose jobs. The government should give them money.','Nhận diện được vấn đề và giải pháp, nhưng giải pháp “cho tiền” còn đơn giản và chưa gắn trực tiếp với nguyên nhân.'],
    ['When independent shops close, town centres lose their unique character and local workers lose employment. Local councils can help by lowering business taxes and improving parking near high streets.','Có liên hệ giữa vấn đề và giải pháp, nhưng cần giải thích cơ chế giúp các biện pháp này giữ chân khách hàng.'],
    ['The disappearance of independent shops hollows out high streets, leaving vacant storefronts that deter foot traffic and erode community ties. Rather than relying on one-off grants, local authorities could introduce tiered business rates that favour small retailers and invest in pedestrian-friendly streets and weekend markets to draw shoppers back.','Gắn chặt hệ quả (mặt bằng trống, giảm khách) với nhóm giải pháp thuộc đúng thẩm quyền chính quyền địa phương.'],
    ['As independent retailers fold, towns suffer more than job losses: money that once circulated among local suppliers is siphoned away to distant corporate headquarters, while boarded-up high streets weaken civic pride. Because councils cannot simply ban online competitors, their measures must reshape local economics—pairing lower commercial rates for small premises with flexible short-term leases and reliable town-centre transit so independent businesses can compete on experience rather than price alone.','Phân tích sâu dòng tiền địa phương và giới hạn thẩm quyền của chính quyền, từ đó đề xuất gói giải pháp khả thi và thực tế.']
   ],
   [
    ['Many adults learn music because they like it and have free time. It is good for their brain and helps them relax after work.','Trả lời đủ hai câu hỏi nhưng ý còn mỏng, thiếu lý do cụ thể cho xu hướng “ngày càng tăng” hiện nay.'],
    ['Adults are picking up instruments more often today because online tutorials make learning affordable and flexible. As a result, they can reduce work stress and meet new friends through music groups.','Tách rõ nguyên nhân và lợi ích, có liên hệ bối cảnh hiện đại (học online), cần mở rộng chiều sâu từng ý.'],
    ['Two shifts explain why more adults are taking up instruments: affordable digital lessons remove the barrier of rigid class times, while remote work has left many people seeking screen-free hobbies. Beyond simple enjoyment, regular practice strengthens working memory and offers a rare sense of measurable progress outside one’s career, which boosts confidence and relieves burnout.','Phân tách rành mạch hai câu hỏi, giải thích thuyết phục xu hướng tăng và chỉ ra lợi ích nhận thức lẫn tinh thần.'],
    ['The surge in adult music learners reflects both easier access and a cultural reaction against passive digital entertainment. On-demand video platforms and compact electronic instruments allow busy professionals to practise at midnight without disturbing neighbours, while years of screen-heavy jobs have created an appetite for tactile, creative skills. For individuals, mastering an instrument delivers compounding rewards: it exercises fine motor control and memory, fosters patience through deliberate practice, and provides an absorbing social outlet that buffers against workplace stress.','Trả lời trọn vẹn cả hai câu hỏi với độ sâu phân tích cao, liên kết mượt mà và dùng từ vựng phong phú, tự nhiên.']
   ]
  ]
  const promptVi=[
   'Các thành phố nên thu phí tài xế khi đi vào khu vực đông đúc vào giờ cao điểm. Bạn đồng ý hay không đồng ý ở mức độ nào?',
   'Một số người tin rằng trẻ em nên được học nấu ăn ở trường. Những người khác cho rằng đây là trách nhiệm của cha mẹ. Hãy thảo luận cả hai quan điểm và nêu ý kiến của bạn.',
   'Nhiều dịch vụ công hiện nay yêu cầu người dân phải đặt lịch hẹn trực tuyến. Lợi ích của xu hướng này có vượt trội hơn hạn chế không?',
   'Nhiều thị trấn đang mất dần các cửa hàng độc lập. Điều này gây ra những vấn đề gì và chính quyền địa phương có thể áp dụng những biện pháp nào?',
   'Ngày càng nhiều người trưởng thành học chơi một loại nhạc cụ. Tại sao xu hướng này lại xảy ra? Việc này có thể mang lại những lợi ích gì cho cá nhân?'
  ]
  const samples=samplesByTask[i]||samplesByTask[0]
  render(link('Không gian cá nhân','desk.home()')+'<h2>IELTS Writing · Task 2</h2><div class="filters">'+tasks.map(([x],j)=>'<button class="'+(i===j?'active':'')+'" onclick="desk.essay('+j+')">'+x+'</button>').join('')+'</div><section class="panel"><h3 lang="en">'+tasks[i][1]+'</h3><details style="margin:4px 0 8px"><summary>Xem dịch đề tiếng Việt</summary><p>'+promptVi[i]+'</p></details><p>Write at least 250 words. · 40 phút</p><textarea rows="12" id="essayDraft" placeholder="Write your essay…">'+safe(drafts[i]||'')+'</textarea><p id="essayCount"></p><div style="margin:8px 0"><button type="button" class="primary" onclick="lingoFeatures.renderWritingAnalysis(\'essayAnalysis\',\'essayDraft\',250)">Phân tích bài viết (Offline)</button></div><div id="essayAnalysis"></div><details><summary>Gợi ý lập dàn ý</summary>'+tasks[i][2]+'</details></section><h3>Cùng một ý, bốn cách triển khai</h3><p>Đoạn minh họa theo mức điểm tham khảo. Điểm thực tế phụ thuộc toàn bài và cả bốn tiêu chí.</p>'+samples.map(([text,note],j)=>'<details class="panel"><summary>Band '+(5+j)+' · Minh họa</summary><p lang="en">'+text+'</p>'+note+'</details>').join('')+(i===0?upgrade.modelHTML():''))
  const t=el('essayDraft')
  const draw=()=>el('essayCount').textContent=(t.value.match(/\S+/g)||[]).length+' / 250 từ · Tự lưu trên máy'
  draw();t.oninput=()=>{drafts[i]=t.value;this.save();draw()}
 },
 transform(){
  const rows=[
   ['She suggested to take the bus.','taking','to take','Suggest + V-ing. She suggested taking the bus.'],
   ['We discussed about the plan.','discussed','discussed about','Discuss nhận tân ngữ trực tiếp. We discussed the plan.'],
   ['He has worked here since five years.','for','since','For đi với khoảng thời gian. He has worked here for five years.'],
   ['I am looking forward to meet you.','meeting','meet','To là giới từ. I am looking forward to meeting you.'],
   ['My brother is good in maths.','at','in','Good at + môn học. My brother is good at maths.'],
   ['They made me to wait.','wait','to wait','Make + người + động từ nguyên mẫu không to. They made me wait.']
  ]
  const qs=rows.map(([p,a,x,e])=>({p,body:'Thay “'+x+'” bằng từ phù hợp.',o:[],a,e}))
  for(const [p,a,e] of [
   ['It started raining two hours ago. → It has ___ for two hours.','been raining','Hiện tại hoàn thành tiếp diễn nhấn mạnh quá trình vẫn tiếp tục.'],
   ['The box is too heavy for me to lift. → The box is not light ___ for me to lift.','enough','Too + tính từ đổi thành not + tính từ trái nghĩa + enough.'],
   ['Someone repaired the roof yesterday. → The roof ___ yesterday.','was repaired','Bị động quá khứ đơn dùng was/were + phân từ.'],
   ['I last saw Kim in June. → I haven’t seen Kim ___ June.','since','Since nối với mốc thời gian.'],
   ['Although it was cold, we went out. → In ___ of the cold, we went out.','spite','In spite of + cụm danh từ diễn tả sự nhượng bộ.']
  ])qs.push({p,a,e,o:[],body:'Giữ nguyên nghĩa và điền phần còn thiếu.'})
  this.quiz(qs,0,'Sửa lỗi và viết lại câu')
 }
})

Object.assign(desk,{
 catalogue(families=false){
  const rows=families?Object.entries(wordData.lex).flatMap(([en,defs])=>{
   const related=[...new Set(defs.flatMap(x=>x[4]).filter(x=>x!==en))]
   return related.length?[{en,vi:related.join(' · '),example:defs[0][1]}]:[]
  }):[...new Map(deck.filter(w=>w.en.includes(' ')&&w.en.split(' ').length<=3).map(w=>[norm(w.en),w])).values()]
  rows.sort((a,b)=>a.en.localeCompare(b.en))
  this.modal(families?'Họ từ':'Cụm từ theo ngữ cảnh','<input type="search" id="catalogueQuery" aria-label="Lọc danh sách" placeholder="Lọc từ hoặc nghĩa…"><div id="catalogueResult"></div>')
  const draw=(limit=20)=>{
   const q=norm(el('catalogueQuery').value)
   const list=rows.filter(w=>norm(w.en+' '+w.vi).includes(q))
   el('catalogueResult').innerHTML='<small>'+list.length+' mục · '+(families?'Các dạng có liên hệ về từ nguyên hoặc cấu tạo. Định nghĩa bên dưới là một nghĩa của từ chính.':'Cụm 2–3 từ từ các thẻ của ba khóa.')+'</small>'+list.slice(0,limit).map((w,i)=>'<section class="panel"><button class="link" onclick="speak(this.textContent)">'+safe(w.en)+'</button> · '+safe(w.vi)+'<p>'+safe(w.example)+'</p>'+(families?'':starButton(w.key))+'</section>').join('')+(limit<list.length?'<button class="link" id="catalogueMore">Xem thêm</button>':'')
   if(el('catalogueMore'))el('catalogueMore').onclick=()=>draw(limit+25)
  }
  el('catalogueQuery').oninput=()=>draw();draw()
 }
})

Object.assign(desk,{
 combinations(){
  if(this.combinationList)return this.combinationList
  // Stable round-robin by topic so near-identical frames are spaced apart.
  const seen=new Set(),out=[]
  for(let c=0;c<3;c++){
   const topics=patternTopics.filter(t=>t.course===c)
   let count=0
   for(let j=0;j<8&&count<1000;j++)for(const t of topics){
    const w=t.words[j],key=norm(w?.en||'')
    if(!w?.translation||seen.has(key)||key.split(' ').length<2||/^(my|your|this|that|our|his|her|their|its|some|more|less|these|those) /.test(key)||/^(a|an|the) [^ ]+$/.test(key))continue
    seen.add(key)
    out.push([w.en,w.vi,w.example+' — '+w.translation,c,w.key])
    if(++count===1000)break
   }
  }
  return this.combinationList=out
 },
 async wordGroups(k=0){
  const tabs=['Cụm động từ','Cụm cố định','Họ từ','Thành ngữ','Kết hợp từ']
  this.modal(tabs[k],'<p id="loadingWords">Đang mở dữ liệu…</p>')
  const node=el('loadingWords')
  try{
   if(!this.lexGroups){
    const r=await fetch('word-groups.json')
    if(!r.ok)throw Error()
    this.lexGroups=await r.json()
   }
   if(!node.isConnected||!this.dialog.open)return
   const {verbs,verbsVi=[],expressions,related,license}=this.lexGroups
   const a=k===4?this.combinations():k===3?this.lexGroups.idioms:k===0?[...verbsVi,...verbs]:k===1?expressions:Object.entries(related).map(([w,forms])=>[w,forms.join(' · '),''])
   this.modal(tabs[k],'<div class="filters">'+tabs.map((x,i)=>'<button class="'+(i===k?'active':'')+'" onclick="desk.wordGroups('+i+')">'+x+'</button>').join('')+'</div><details><summary>Nguồn và giấy phép</summary><p>Thành ngữ, ví dụ và mục từ tiếng Anh từ <a href="dictionary/ATTRIBUTION.txt" target="_blank" rel="noopener">Skypedia</a>, nghĩa của 500 cụm động từ do Lingo biên soạn (CC BY-SA 4.0). Định nghĩa tiếng Anh và họ từ từ Princeton WordNet.</p><p style="white-space:pre-wrap">'+safe(license)+'</p></details><p>'+(k===2?'Các dạng từ có quan hệ cấu tạo. Chạm vào từ để tra nghĩa.':'Mỗi cụm hiển thị một nghĩa. Chạm vào cụm để tra thêm.')+'</p>'+(k===4?'<label>Khóa học <select id="combCourse"><option value="-1">Tất cả</option><option value="0">Cơ bản</option><option value="1">TOEIC</option><option value="2">IELTS</option></select></label>':'')+(k===0?'<label>Ngôn ngữ giải nghĩa <select id="verbLanguage"><option value="all">Tất cả</option><option value="vi">Tiếng Việt</option><option value="en">Tiếng Anh</option></select></label>':'')+'<input id="groupQuery" type="search" placeholder="Lọc từ và nghĩa…" aria-label="Tìm trong nhóm"><div id="groupList"></div>')
   const draw=(limit=20)=>{
    const q=norm(el('groupQuery').value)
    const lang=el('verbLanguage')?.value
    const c=Number(el('combCourse')?.value??-1)
    const pool=c>=0?a.filter(r=>r[3]===c):lang==='vi'?verbsVi:lang==='en'?verbs:a
    this.activeGroup=pool.filter(x=>norm(x.slice(0,3).join(' ')).includes(q))
    this.isFamily=k===2
    this.groupKind=k
    el('groupList').innerHTML='<small>'+this.activeGroup.length+' mục</small> '+(this.activeGroup.length>=4?'<button class="link" onclick="desk.groupQuiz()">Luyện 10 câu</button>':'')+this.activeGroup.slice(0,limit).map(([x,v,s],i)=>'<section class="panel"><button class="link" onclick="desk.dialog.close();lookupBox(this.textContent)">'+safe(x)+'</button> <button class="link" onclick="speak(desk.activeGroup['+i+'][0])">▶ Nghe</button><p>'+safe(v)+'</p>'+(s?'<small>'+safe(s)+'</small>':'')+(k===4?starButton(this.activeGroup[i][4]):'')+'</section>').join('')+(this.activeGroup.length>limit?'<button id="moreGroups" class="link">Xem thêm</button>':'')
    if(el('moreGroups'))el('moreGroups').onclick=()=>draw(limit+20)
   }
   if(el('combCourse'))el('combCourse').onchange=()=>draw()
   if(el('verbLanguage'))el('verbLanguage').onchange=()=>draw()
   el('groupQuery').oninput=()=>draw()
   draw()
  }catch{node.textContent='Chưa mở được WordNet. Kiểm tra kết nối hoặc gói ngoại tuyến.'}
 },
 groupQuiz(){
  const pool=this.activeGroup
  this.quiz(this.shuffle(pool).slice(0,10).map(([a,p,s])=>{
   const other=this.shuffle(pool).filter(([x,v])=>v!==p&&!p.includes(x)&&!v.includes(a)).slice(0,3)
   return {a,p,o:other.length===3?this.shuffle([a,...other.map(r=>r[0])]):[],e:s?a+' — '+p+'. '+s:a+' — '+p}
  }),0,this.groupKind===3?'Thành ngữ':this.groupKind===4?'Kết hợp từ':this.isFamily?'Nhận biết họ từ':'Chọn cụm từ theo định nghĩa')
 }
})

Object.assign(desk,{
 spellPairs(){
  if(this.confusions)return this.confusions
  const masks=new Map(),pairs=[],usage=new Map()
  const words=[...new Map(deck.filter(w=>/^[a-z]{3,}$/.test(w.en)&&new RegExp('\\b'+w.en+'\\b','i').test(w.example)).map(w=>[w.en,w])).values()]
  for(const w of words)for(let i=0;i<w.en.length;i++){
   const mask=w.en.slice(0,i)+'*'+w.en.slice(i+1)
   if(!masks.has(mask))masks.set(mask,[])
   const prev=masks.get(mask)
   for(const v of prev)if(v.vi!==w.vi)pairs.push([v,w])
   prev.push(w)
  }
  const byWord=new Map(words.map(w=>[w.en,w]))
  for(const w of words){
   for(const short of new Set(Array.from(w.en,(_,j)=>w.en.slice(0,j)+w.en.slice(j+1)))){
    const v=byWord.get(short)
    if(v&&w.vi!==v.vi&&short+'s'!==w.en)pairs.push([v,w])
   }
  }
  const unique=new Set(pairs.map(p=>p.map(w=>w.en).sort().join(':')))
  for(const [a,b] of this.sounds){
   const v=byWord.get(a),w=byWord.get(b)
   if(v&&w&&v.vi!==w.vi&&!unique.has([a,b].sort().join(':')))pairs.push([v,w])
  }
  const result=[]
  for(const [v,w] of pairs.sort((a,b)=>b[0].en.length-a[0].en.length)){
   if((usage.get(w)||0)>=3||(usage.get(v)||0)>=3)continue
   usage.set(v,(usage.get(v)||0)+1);usage.set(w,(usage.get(w)||0)+1)
   result.push([v,w])
   if(result.length===500)break
  }
  return this.confusions=result
 },
 confuse(i=-1){
  const all=this.spellPairs()
  if(i<0)return this.modal('Từ dễ nhầm khi viết','<p>'+all.length+' cặp khác một chữ cái hoặc một âm. Đọc nghĩa và chọn từ phù hợp.</p><div class="filters">'+Array.from({length:Math.ceil(all.length/10)},(_,j)=>'<button onclick="desk.confuse('+j+')">'+(10*j+1)+'–'+(j*10+10)+'</button>').join('')+'</div>')
  this.quiz(this.shuffle(all.slice(i*10,i*10+10)).map(pair=>{
   const w=this.shuffle(pair)[0]
   return {a:w.en,o:this.shuffle(pair.map(x=>x.en)),body:w.vi,p:w.example.replace(new RegExp('\\b'+w.en+'\\b','ig'),'___'),e:pair.map(x=>x.en+' · '+x.vi).join(' / ')+' — '+w.example,w}
  }),0,'Phân biệt chính tả')
 },
 match(){
  const a=[],picked=new Set()
  for(const w of this.shuffle(deck)){
   if(picked.has(w.en)||picked.has(w.vi))continue
   picked.add(w.en);picked.add(w.vi);a.push(w)
   if(a.length===5)break
  }
  this.modal('Ghép từ với nghĩa','<p id="matchCount" role="status">Chọn một từ và một nghĩa.</p><div id="matchWords" class="matchWords">'+[a,this.shuffle(a)].map((list,j)=>'<div>'+list.map(w=>'<button class="item" data-side="'+j+'" data-match="'+w.key+'">'+safe(j?w.vi:w.en)+'</button>').join('')+'</div>').join('')+'</div>')
  let first=null,score=0,tries=0
  const start=Date.now()
  for(const b of el('matchWords').querySelectorAll('button'))b.onclick=()=>{
   first?.removeAttribute('aria-pressed')
   if(!first||first.dataset.side===b.dataset.side){first=b;b.setAttribute('aria-pressed','true');return}
   tries++
   if(first.dataset.match===b.dataset.match){
    b.disabled=first.disabled=true;score++
    el('matchCount').textContent='Đúng · '+score+'/5'
   }else el('matchCount').textContent='Chưa khớp, thử lại · '+score+'/5'
   first=null
   if(score===5){
    const msg='Ghép 5 cặp · '+tries+' lượt · '+Math.ceil((Date.now()-start)/1000)+'s'
    learning.history=[dayKey()+' · '+msg,...(learning.history||[])].slice(0,50)
    saveLearning(true)
    this.modal('Hoàn thành','<p>'+msg+'</p><button class="link" onclick="desk.match()">Chơi tiếp</button>')
   }
  }
 }
})

// Each guide follows the current activity. Never put answer content in the guide.
function readerWords(text){
 return String(text).split(/([a-z]+(?:[’'-][a-z]+)*)/gi).map((part,i)=>i%2?'<button type="button" onclick="lookupBox(this.textContent)">'+safe(part)+'</button>':safe(part)).join('')
}

function helpSteps(title,steps,inline=false){
 if(!steps)return ''
 const rows=steps.map(text=>'<li>'+safe(text)+'</li>').join('')
 if(inline)return '<div class="activityGuide studyHelp"><button type="button" aria-expanded="false" aria-controls="pageSteps" onclick="const list=this.nextElementSibling;list.hidden=!list.hidden;this.setAttribute(&quot;aria-expanded&quot;,!list.hidden)">'+safe(title)+'</button><ol id="pageSteps" hidden>'+rows+'</ol></div>'
 return '<details class="activityGuide studyHelp"><summary>'+safe(title)+'</summary><ol>'+rows+'</ol></details>'
}
function pageHelp(path){
 const [,root,key,part]=path.split('/')
 if(!root||root==='hoc')return
 const task=main.querySelector('#feedback')
 const pages={
  'khoa-hoc':key?['Chọn bài theo thứ tự hoặc mở lại bài có điểm thấp.','Đọc ví dụ và thử nói lại bằng lời của mình trước khi làm bài.','Sau khi chấm, làm lại câu sai trước khi chuyển bài.']:['Nếu chưa biết trình độ, hãy làm kiểm tra đầu vào ở Góc tự học.','Chọn Tiếng Anh cơ bản để học từ đầu, TOEIC hoặc IELTS để ôn theo kỳ thi.','Mở bài đầu tiên của khóa, đọc phần lý thuyết rồi làm câu hỏi.'],
  'tai-lieu':['Chọn một chủ điểm, chẳng hạn các thì hoặc cụm từ. Mở mục muốn học để xem công thức và ví dụ.','Nghe câu mẫu, đọc theo rồi thay chủ ngữ hoặc mốc thời gian để tự đặt câu.','Nếu có bài luyện đi kèm, làm thử trước khi xem lời giải. Dùng Ghim · Ghi chú để lưu quy tắc hay quên.'],
  'tien-do':['Xem kết quả từng khóa và tìm bài có điểm thấp.','Mở Tiến bộ để xem kỹ năng yếu, sau đó luyện lại các câu trong Sổ câu sai.','Xem lại sau vài buổi để so sánh kết quả. Nếu chưa có số liệu, hãy hoàn thành một bài trước.'],
  'tu-vung':['Chọn khóa hoặc tìm bằng từ tiếng Anh, nghĩa tiếng Việt hay tên chủ đề.','Chạm tên chủ đề để mở danh sách. Nghe từ, đoán nghĩa trong câu rồi đọc lại ví dụ.','Chạm ngôi sao để lưu từ. Vào Ôn thẻ và chọn Đã lưu để tự kiểm tra.'],
  'luyen-tap':['Chọn khóa rồi chọn Ngữ pháp, Nghe hoặc Đọc hiểu.','Mở một bài để xem kiến thức và làm câu hỏi. Với bài nghe, thử trả lời trước khi xem lời thoại.','Muốn luyện viết, mở Nghe, đọc và viết theo đề rồi chuyển sang mục viết.'],
  'bai-hoc':part==='ket-qua'?['Xem số câu đúng và tìm các câu màu đỏ.','Chọn Làm lại câu sai nếu còn lỗi. Điểm ôn riêng không thay thế điểm toàn bài.','Muốn kiểm tra lại từ đầu, chọn Làm lại toàn bài.']:task?['Đọc yêu cầu ngay dưới số câu. Với bài nghe, nhấn phát trước khi chọn.','Chạm một phương án để chấm ngay. Xem đáp án và lời giải bên dưới trước khi sang câu khác.','Bấm Câu tiếp theo, hoặc Xem kết quả ở câu cuối để ôn lại các câu sai.']:['Đọc quy tắc và ví dụ. Với bài đọc, tìm ý chính từng đoạn. Với bài nghe, nghe trọn lượt đầu.','Bắt đầu bài tập, chọn một đáp án mỗi câu rồi đọc lời giải.','Ôn lại những câu sai trước khi học bài mới.'],
  'mat-goc':key==='on-loi'?['Chọn bài còn lỗi và làm lại từng câu.','Xem lại ví dụ nếu chưa nhớ cách dùng. Trả lời đúng để loại câu khỏi danh sách ôn.']:part==='luyen'||key?.startsWith('luyen-am')?['Nghe hoặc đọc gợi ý trước khi chọn. Khi ghép câu, chạm từng từ theo thứ tự.','Chạm từ đã ghép để bỏ nếu cần, sau đó kiểm tra câu.','Đọc lời giải và nói lại câu đúng rồi mới tiếp tục.']:key?['Chạm vào mẫu để nghe, sau đó nhắc lại mà không nhìn chữ.','Với các âm dễ nhầm, nghe luân phiên hai từ và chú ý phần âm khác nhau.','Chuyển sang luyện tập khi bạn có thể tự đọc hoặc nhận ra mẫu vừa nghe.']:['Bắt đầu với chữ cái, số đếm và các âm dễ nhầm nếu bạn chưa quen phát âm.','Học lần lượt từ bài 1. Nghe từng ví dụ rồi nói theo và tự dịch.','Làm phần luyện tập cuối bài và quay lại ôn các lỗi trước khi học tiếp.'],
  'tu-vung-tranh':main.querySelector('#picChoices')?['Làm theo yêu cầu ngay trên câu hỏi. Nếu cần gõ, chỉ nhập từ hoặc cụm từ vừa nghe.','Sau khi trả lời, so sánh chính tả và đọc câu ví dụ. Nghe lại từ khó.','Sang câu tiếp theo. Cuối bài, ôn lỗi hoặc chọn chủ đề tiếp theo.']:key==='on-loi'?['Ôn lại từng từ đã chọn sai.','Nghe từ và xem ví dụ sau khi trả lời để nhớ nghĩa trong ngữ cảnh.']:/^\d+$/.test(key)?['Xem ảnh và thử gọi tên đồ vật hoặc hành động trước khi xem nghĩa.','Chọn UK để nghe giọng Anh, US để nghe giọng Mỹ. Đọc theo rồi nghe cả ví dụ.','Thử Nhìn hình chọn từ trước, sau đó Nghe chọn hình, Điền từ vào câu và Nghe và viết.']:['Chọn khóa rồi mở một chủ đề ảnh.','Học từ qua hình, nghe phát âm và đọc câu ví dụ.','Chọn một trong bốn cách luyện để kiểm tra trí nhớ. Ôn lại từ sai sau mỗi lượt.'],
  'cham-ai':['Chọn kỹ năng, đề và phần thi. Đọc yêu cầu trước khi mở bài mẫu.','Với Writing, viết bài rồi kiểm tra độ dài và cách chia đoạn. Với Speaking, trả lời thành tiếng và nghe lại nếu có bản thu.','Đối chiếu với tiêu chí của đề. Chấm AI chỉ khả dụng khi máy chủ đã cấu hình dịch vụ.']
 }
 const personal={
  syntax:['So sánh hai mẫu ở đầu bài. Chú ý vị trí của từ cần thay và dạng động từ theo sau.','Chạm Câu 1 để nghe. Tự dịch rồi mở Đối chiếu bản dịch.','Chọn Làm bài để luyện điền từ, nghe chép, viết lại và xếp từ. Với câu xếp từ, gõ lại câu theo đúng thứ tự.'],
  reading:['Chọn giọng đọc và bấm Nghe cả bài. Muốn nghe lại một phần, chạm số câu.','Dịch thử rồi chọn Ẩn / hiện dịch để đối chiếu.','Ở cuối bài, chọn Kiểm tra đọc hiểu hoặc Ghép câu. Hãy thử cả hai trước khi sang bài mới.'],
  reader:['Đọc một câu rồi tự dịch trước khi đối chiếu nghĩa.','Chạm vào từ chưa biết để tra. Nghe từng câu, dừng lại và nhại theo nhịp nói.','Đọc lại cả đoạn mà không nhìn nghĩa tiếng Việt. Ví dụ, nghe I missed the bus, tự dịch “Tôi bị lỡ xe buýt” rồi bật lại nghĩa để kiểm tra.'],
  basic:['Nhìn ảnh và đoán từ. Chạm để nghe phát âm và ví dụ.','Đọc lại câu, tự dịch rồi kiểm tra nghĩa. Học xong một bộ mới chuyển sang bộ khác.'],
  conversation:['Nghe lượt đầu, tạm dừng và tự đóng vai người đáp.','Nghe lượt tiếp theo và mở Hiện lời đáp để đối chiếu.','Chọn Kiểm tra để trả lời câu hỏi về đoạn hội thoại.'],
  frames:['Xem ký hiệu của mẫu rồi thử hoàn thành từng cụm.','Ví dụ, với động từ + danh từ, hãy thử make a mistake (mắc lỗi). Chạm một mẫu để xem nghĩa. Chọn Nhớ lại cụm từ để luyện nhóm này.','Khi đã quen, chọn Trộn 20 nhóm để kiểm tra khả năng phân biệt các mẫu.'],
  speaking:['Chọn chủ đề và trả lời thành tiếng trước khi xem gợi ý.','Part 1 trả lời ngắn kèm lý do. Part 2 chuẩn bị ý rồi nói liền mạch. Part 3 nêu quan điểm và ví dụ.','Ví dụ, khi được hỏi Do you like cooking?, thử mở rộng câu trả lời thành Yes, I cook most evenings because it helps me relax. Tự nghe lại, tìm một chỗ ngập ngừng và nói lại trọn câu.'],
  essay:['Chọn đề, xác định câu hỏi và lập dàn ý gồm luận điểm, lý do và ví dụ.','Tự viết bài Task 2 khoảng 40 phút, ít nhất 250 từ.','Đọc lại từng đoạn và kiểm tra xem kết luận có nhất quán với mở bài không.']
 }
 const self={
  'the-tu':part==='hoc'?['Đoán nghĩa, chạm vào thẻ để lật và kiểm tra câu ví dụ.','Chọn Chưa nhớ nếu đoán sai, Khó nếu phải suy nghĩ lâu, Đã nhớ hoặc Dễ nếu nhớ chắc.','Mức bạn chọn dùng để hẹn ngày ôn. Để ôn sau chỉ chuyển thẻ xuống sau trong lượt hiện tại.']:['Chọn khóa rồi mở một bộ hoặc bắt đầu với 10 từ mới.','Đoán nghĩa trước khi lật, nghe từ và tự đánh giá sau mỗi thẻ.','Lần sau ưu tiên Đến hạn. Chọn Đã lưu nếu chỉ muốn ôn những từ đã đánh sao.'],
  'cau-sai':['Lọc theo khóa và kỹ năng để tìm nhóm lỗi cần ôn.','Mở một câu và thử làm lại trước khi xem lời giải. Chú ý từ khóa khiến bạn chọn nhầm.','Câu làm đúng sẽ rời sổ. Nếu còn lỗi luyện nhanh, mở mục đó để ôn riêng.'],
  'chep-chinh-ta':['Chọn đoạn nghe. Phát một lượt để nắm ý, sau đó nghe từng cụm ngắn.','Giảm tốc độ nếu cần. Gõ lại tiếng Anh nghe được và bấm kiểm tra.','Đối chiếu từ thiếu hoặc sai rồi nghe lại ở tốc độ bình thường và đọc theo.'],
  'dau-vao':['Tự làm 15 câu, không tra từ. Mỗi lần chọn sẽ tự chuyển câu.','Khi có kết quả, mở từng câu sai để xem lý do và câu đúng.','Dùng bài học gợi ý để ôn. Đây là kết quả định hướng, không phải điểm thi chính thức.'],
  'ly-thuyet':['Đọc câu và xác định dấu hiệu liên quan đến quy tắc vừa học.','Chọn phương án phù hợp, xem lời giải rồi đọc lại cả câu.','Quay về lý thuyết nếu chưa phân biệt được các phương án.'],
  'ky-nang':['Chọn khóa, chọn kỹ năng rồi mở bài theo chủ đề.','Nghe trước khi xem lời thoại, tìm câu làm bằng chứng khi đọc, hoặc lập dàn ý khi viết.','Sau khi làm, đối chiếu đáp án hoặc bài mẫu. Ghi lại một cụm từ bạn có thể dùng trong bài khác.'],
  'viet-bai':['Đọc yêu cầu và mục tiêu độ dài. Nếu đề yêu cầu một câu theo ảnh, hãy mô tả đúng ảnh và dùng đủ từ gợi ý.','Mở Gợi ý lập dàn ý khi cần. Viết bằng tiếng Anh vào ô, xem số từ và trạng thái lưu bên dưới.','Mở Bài mẫu sau khi viết rồi dùng Tự kiểm tra bài viết để rà ý, ngữ pháp và chính tả.'],
  'toeic-linh-vuc':['Chọn một lĩnh vực thường gặp trong TOEIC.','Đọc các cụm từ trong tình huống, sau đó luyện nghe hoặc đọc cùng chủ đề.','Khi chữa bài, tìm cách diễn đạt khác của từ khóa trong phương án đúng.'],
  'phien-15-phut':['Phiên học tự động gom thẻ đến hạn, câu sai cũ và bài nghe ngắn trong khoảng 15 phút.','Trả lời từng câu theo thứ tự; nếu cần dừng giữa chừng, tiến độ phiên vẫn được lưu tạm để làm tiếp.','Hoàn thành trọn phiên để cập nhật chuỗi ngày học và ôn lại các điểm yếu vừa phát hiện.'],
  'word-sprint':['Chọn chế độ chơi (Chọn nghĩa, Nghe chọn từ hoặc Gõ từ nhanh) rồi bấm Bắt đầu 60 giây.','Trả lời đúng liên tiếp để tăng hệ số điểm combo (×2, ×3) và lập kỷ lục cá nhân mới.','Cuối lượt xem lại tỷ lệ chính xác và thử chế độ Gõ từ để nhớ mặt chữ chắc hơn.'],
  'nghe-ranh-tay':['Chọn bộ câu cần nghe (từ vựng, mẫu câu hoặc luyện nghe), tốc độ đọc và số lần lặp mỗi câu.','Bấm Bắt đầu phát để nghe liên tục kiểu podcast; có thể dùng nút Phát/Tạm dừng/Chuyển bài trên tai nghe Bluetooth.','Bật tùy chọn đọc nghĩa tiếng Việt xen kẽ nếu bạn đang di chuyển và không nhìn màn hình.'],
  'phong-nghe-ca-nhan':['Tải file âm thanh cá nhân (.mp3, .wav, .m4a) và file phụ đề (.srt, .vtt) hoặc dán văn bản tiếng Anh vào ô nhập.','Chọn tốc độ phát, chạm từng dòng phụ đề để tua nhanh, hoặc đặt mốc A–B để lặp riêng đoạn khó nghe.','Bật chế độ ẩn phụ đề để nghe chép chính tả, hoặc gửi trực tiếp câu khó sang mục Chấm phát âm.'],
  'cham-phat-am':['Nghe câu mẫu trước (có thể đổi câu khác hoặc tự nhập câu tiếng Anh bạn muốn luyện).','Bấm Bắt đầu đọc và nói rõ ràng vào micro trình duyệt (hỗ trợ tốt nhất trên Chrome/Edge).','Các từ phát âm khớp hiện màu xanh, từ sai hoặc thiếu hiện màu đỏ — chạm thẳng vào từ màu đỏ để nghe lại và đọc lại.'],
  'hoi-thoai-phan-xa':['Chọn 1 trong 12 tình huống đời sống & công sở ở thanh trên cùng.','Nghe câu hỏi của nhân vật, chọn câu đáp tự nhiên nhất trước khi hết giờ (nếu bật đồng hồ phản xạ).','Đọc nhận xét độ tự nhiên sau mỗi lượt để biết cách diễn đạt lịch sự, chuẩn ngữ cảnh hơn.'],
  'on-tu-ngu-phap':['Gõ từ khóa vào ô tìm kiếm (vd: despite, đảo ngữ, bị động, since) để lọc nhanh trên cả 6 bảng.','Chuyển từng tab để ôn tủ 12 thì, Câu điều kiện, Bị động, Mệnh đề quan hệ, Đảo ngữ và các bẫy hay gặp trước giờ thi.','Bấm nút Nghe bên cạnh mỗi câu ví dụ để nhớ luôn ngữ điệu và cách dùng tự nhiên.'],
  'lo-trinh-bat-dau':['Chọn mục tiêu chính của bạn (Mất gốc, Giao tiếp, TOEIC, IELTS hoặc THPT) ở Bước 1.','Chọn thời lượng học mỗi ngày và số ngày mục tiêu mỗi tuần ở Bước 2–3.','Bấm Hoàn tất để lưu lộ trình và đi thẳng tới khu vực bài học phù hợp nhất.'],
  'dong-bo-nhanh':['Trên máy cũ, mở mục này để tạo mã QR và mã ngắn chứa tiến độ học hiện tại.','Trên máy mới, quét mã QR bằng camera hoặc dán mã ngắn vào ô Khôi phục rồi bấm Áp dụng.','Nếu dữ liệu quá lớn (gồm nhiều bài viết dài), hãy dùng nút Tải bản sao JSON trong Không gian cá nhân.'],
  'tu-vung-it':['Chọn 1 trong 12 mảng chuyên ngành IT (Lập trình, Backend/API, Frontend, DevOps, Git/Agile, QA, Bảo mật, AI/Data, Mạng, Mobile, System Design, Công sở & Sản phẩm) hoặc gõ từ khóa vào ô tìm kiếm.','Bấm Nghe từ và Nghe ví dụ để quen cách đọc thuật ngữ trong buổi họp Standup, Code Review hay phỏng vấn kỹ thuật.','Bấm + FSRS để thêm riêng từ khó, hoặc bấm Ôn bộ này bằng FSRS để luyện toàn bộ 18 từ của mảng đó theo lịch lặp lại ngắt quãng.']
 }
 if(root==='tu-hoc')return Object.hasOwn(self,key)?self[key]:['Chọn Kiểm tra đầu vào nếu chưa biết bắt đầu từ đâu.','Mỗi buổi, ôn thẻ đến hạn rồi chọn một kỹ năng để luyện.','Mở Sổ câu sai để làm lại những câu chưa nắm chắc.']
 if(root==='goc-hoc')return Object.hasOwn(personal,key)?personal[key]:['Chọn bài đang làm để tiếp tục, hoặc mở Thử thách hôm nay để luyện theo điểm yếu.','Dùng Tạo đề khi muốn tự chọn kỹ năng. Muốn thi có giờ, chọn Kiểm tra 15 phút mỗi ngày.','Xem Tiến bộ và mở Lịch ôn FSRS để biết thẻ nào cần ôn.']
 if(root==='thi-thpt'||root==='de-cum-tu'){
  if(el('resetSheet'))return ['Xem điểm và mở câu sai trong phiếu để đối chiếu đáp án và lời giải.','Chọn Làm lại khi muốn bắt đầu một lượt mới.']
  return [el('startSheet')?'Bấm Bắt đầu làm bài khi đã sẵn sàng. Thời gian vẫn chạy nếu rời trang.':'Đọc đề rồi chạm vào một phương án. Chạm đáp án khác nếu muốn đổi.',root==='thi-thpt'?'Dùng phiếu trả lời để chuyển câu. Khi có nút Đoạn văn, chạm để đọc lại phần liên quan.':'Đọc kỹ cụm từ và chọn nghĩa hoặc cách dùng phù hợp nhất.',root==='thi-thpt'?'Ví dụ, với She has lived here ___ 2020, chọn since vì 2020 là mốc bắt đầu. Với khoảng thời gian như three years, dùng for.':'Ví dụ, make a reservation nghĩa là đặt chỗ. Ghi nhớ cả cụm thay vì chỉ học từ reservation.','Kiểm tra các câu bỏ trống trước khi bấm Nộp bài. Xem lại đáp án sau khi nộp.']
 }
 if(root==='thi-thu'){
  if(!key)return ['Chọn năm để làm đề THPT hoặc chọn một bộ TOEIC hay IELTS.','Xem số câu và thời gian trước khi bắt đầu. Phần hướng dẫn của từng đề cho biết cách chuyển kỹ năng.','Khi đã nộp, xem lại đáp án và luyện riêng các câu sai.']
  if(main.querySelector('#review')||part==='ket-qua')return ['Mở từng phần để xem câu đã làm và lời giải. Trong Listening, bấm Xem giải thích để bỏ qua lời thoại. Bấm Về bài nghe rồi Trở lại câu để đối chiếu đúng câu đang xem.','Đọc lại phần dẫn chứng nếu có. Với bài viết và nói, đối chiếu với tiêu chí đánh giá.','Chọn làm lại câu sai nếu còn câu trắc nghiệm cần ôn.']
  const step={
   listening:'Bấm phát ở từng nhóm. Khi luyện nghe nhiều lần, bạn có thể rời bài rồi quay lại, bấm phát để nghe tiếp. Đồng hồ vẫn chạy. Nếu chỉ thấy A, B, C hoặc D, hãy nghe các lựa chọn trong âm thanh rồi chọn chữ tương ứng.',
   reading:'Đọc câu hỏi, tìm thông tin trong đoạn rồi chọn đáp án hoặc nhập từ theo giới hạn đề bài.',
   writing:'Viết trực tiếp trong ô của từng Task và kiểm tra số từ. Dành đủ thời gian cho Task 2.',
   speaking:'Đọc yêu cầu, nói thành tiếng theo thời gian từng phần. Ô nhập dành cho ghi chú, không phải bản ghi âm.'
  }[part]
  const example={
   listening:key.startsWith('toeic')?'Ví dụ, nghe Where is the meeting? và phương án B là In the lobby. Chọn B vì câu hỏi hỏi địa điểm.':'Ví dụ, nếu đề ghi ONE WORD ONLY và bạn nghe a blue bicycle, ô Colour chỉ cần điền blue.',
   reading:key.startsWith('toeic')?'Ví dụ, thông báo ghi The store reopens on Friday. Nếu được hỏi When can customers return?, hãy tìm phương án Friday.':'Ví dụ, bài chỉ nói The library opened in May. Với dạng True / False / Not Given, thông tin mở cửa vào tháng Sáu là False, còn thông tin về giá vé là Not Given nếu bài không đề cập.',
   writing:'Ví dụ, nếu số liệu tăng từ 20% lên 35%, có thể viết The share rose from 20% to 35%. Đây là mức tăng 15 điểm phần trăm.',
   speaking:'Ví dụ, với How do you usually travel to work?, hãy trả lời rồi thêm lý do như I usually cycle because it is faster than taking the bus.'
  }[part]
  return step?[step,example,part==='writing'?'Viết xong một Task, ẩn bàn phím rồi chuyển sang Task còn lại. Kiểm tra cả hai bài trước khi nộp.':part==='speaking'?'Theo dõi thời gian của từng phần nói trên màn hình.':'Mở Phiếu trả lời để nhảy đến câu cần xem lại. Trên điện thoại, ẩn bàn phím sau khi nhập để thấy các nút chuyển câu.','Đồng hồ vẫn chạy khi rời trang. Chỉ bấm Nộp phần này sau khi đã kiểm tra bài.']:['Chọn kỹ năng muốn làm trước. Nếu muốn thi đúng thứ tự, bật Thi liên tục trước khi bắt đầu.','Đọc hướng dẫn của phần đã chọn. Khi bật nghe một lượt, đừng chuyển nhóm trong lúc âm thanh đang phát.','Vào thi khi sẵn sàng. Rời tab trình duyệt không làm dừng đồng hồ.']
 }
 return Object.hasOwn(pages,root)?pages[root]:null
}

function drawerHelp(title,d){
 if(d.querySelector('#quickForm,#workLoading,#loadingWords'))return ''
 const byTitle={
  'Ghép câu':['Đọc nghĩa tiếng Việt rồi chạm từng từ để tạo câu tiếng Anh trong khung trên.','Chạm vào từ đã ghép để trả lại nếu chọn nhầm. Bấm Kiểm tra để sang câu kế tiếp khi đúng.'],
  'Phòng nghe':['Phát âm thanh rồi gõ từ bị khuyết vào ô bên dưới và chọn Kiểm tra.','Nếu nghe chưa rõ, giảm tốc độ và dùng Đặt A, Lặp đến B để nghe lại một đoạn. Mở Lời thoại sau khi tự làm.'],
  'Kiểm tra hằng ngày':['Bấm Bắt đầu khi có đủ 15 phút. Mỗi câu có một chỗ trống, hãy chọn từ khớp với nghĩa và ngữ pháp.','Xem cả câu đã điền và bản dịch rồi bấm Tiếp tục. Nếu đóng bài, mở lại trong ngày để làm tiếp khi còn giờ.'],
  'Tra nghĩa trong đoạn':['Đọc lại câu chứa từ vừa chọn để biết từ đó đang được dùng theo nghĩa nào.','So sánh nghĩa với ngữ cảnh trước khi ghi vào sổ tay.'],
  'Đoạn trích':['Đọc lại đoạn đã lưu và ghi chú đi kèm.','Thử diễn đạt ý chính bằng tiếng Anh mà không nhìn văn bản.'],
  'Tìm học liệu':['Nhập tên bài, từ hoặc nghĩa cần tìm. Thử từ khóa ngắn nếu ít kết quả.','Chọn một kết quả để mở bài tương ứng.'],
  'Ghi chú bài học':['Ghi lại quy tắc hoặc ví dụ cần nhớ. Đánh dấu ghim nếu muốn quay lại nhanh.','Lưu thay đổi rồi vào Không gian cá nhân để xem lại.'],
  'Thử thách hôm nay':['Chọn khóa muốn ôn. Đọc tên kỹ năng được ưu tiên rồi bấm Luyện.','Làm từng câu, đọc lời giải trước khi tiếp tục. Mở Lịch học nếu muốn quay về kế hoạch trong ngày.'],
  'Tạo đề luyện tập':['Chọn khóa và kỹ năng trước, sau đó chọn độ khó, số câu và thời gian.','Bắt đầu để làm trên web. Với câu nghe, phát âm thanh trước khi chọn đáp án.','Chọn Tiếp tục sau khi xem lời giải. Xem kết quả khi hoàn tất hoặc hết giờ.'],
  'Sổ tay':['Lưu từ bằng nút sao trong Kho từ vựng hoặc tự nhập bằng Thêm từ. Tìm kiếm để lọc nhóm muốn ôn.','Mỗi lượt ôn tối đa 20 mục. Đoán nghĩa, lật thẻ và chọn Đã nhớ hoặc Chưa nhớ. Ôn lại các mục còn khó ở cuối lượt.'],
  'Tiến bộ của bạn':['Xem kết quả theo từng kỹ năng. So sánh cả số câu đã làm và tỷ lệ đúng.','Bấm Xem kỹ năng yếu để chọn bài phù hợp. Làm lại sau vài ngày để so sánh.'],
  'Tuỳ chỉnh học tập':['Chọn độ giãn dòng và nền đọc dễ nhìn. Nếu muốn, đặt giờ nhắc khi đang mở web.','Bấm Lưu để áp dụng. Toàn màn hình phụ thuộc trình duyệt trên điện thoại.'],
  'Lộ trình kỹ năng':['Chọn khóa rồi chạm vào tên một kỹ năng để mở ghi chú.','Đọc ví dụ và bấm Luyện ngay. Mỗi kỹ năng có 12 câu. Dùng Kỹ năng tiếp hoặc danh sách để đổi bài, quay lại để làm tiếp. Ôn cả chặng chọn 3 câu mỗi kỹ năng.'],
  'Đọc tài liệu':['Chọn tệp có chữ hoặc dán văn bản tiếng Anh vào ô. PDF chỉ có ảnh quét sẽ không trích được chữ.','Bấm Bắt đầu đọc, sau đó chạm từ chưa biết để tra. Thử tóm tắt mỗi đoạn bằng một câu.'],
  'Nhật ký học':['Chọn 7, 30 hoặc 365 ngày. Xem những ngày đã học và khoảng ngày bị ngắt quãng.','Chọn một khung giờ cố định để học đều hơn rồi đặt nhắc trong Tuỳ chỉnh.'],
  'Nội dung đã lưu':['Lọc theo loại rồi nhập một phần từ hoặc nội dung ghi chú.','Chọn mục muốn xem lại. Nếu chưa có dữ liệu, hãy lưu từ hoặc ghim bài trước.'],
  'Lịch ôn FSRS':['Lật thẻ và đánh giá mức nhớ trong Ôn thẻ trước để tạo lịch.','Khi có thẻ đến hạn, chọn Ôn thẻ dễ quên trước. Mục Thẻ dễ nhầm dành cho những từ từng sai nhiều lần.'],
  'Thẻ dễ nhầm':['Đọc từ, tự nhắc lại nghĩa rồi kiểm tra. Nếu chưa có từ nào, hãy luyện thêm thẻ trước.','Quay lại theo ngày hẹn để kiểm tra khả năng nhớ lâu.'],
  'Luyện thi nhanh':['Chọn dạng bài muốn luyện. Khi điền từ, đọc cả câu để xác định nghĩa và loại từ.','Khi làm bài có giờ, xem thời gian còn lại và đọc giải thích sau khi trả lời.'],
  'Luyện điền từ dạng Part 5':['Chọn một bộ 20 câu hoặc chế độ trộn. Xác định loại từ ở chỗ trống trước khi nhìn đáp án.','Sau khi chọn, đọc cả câu và bản dịch. Ghi lại cụm đúng, chẳng hạn pass an inspection.'],
  'Cụm từ và giới từ':['Chọn bộ rồi xem từ đứng ngay trước và sau chỗ trống.','Chọn giới từ để khôi phục câu gốc. Đọc lại cả cụm, chẳng hạn responsible for, thay vì học giới từ riêng lẻ.'],
  'Nền tảng · 78 bộ luyện thêm':['Chạm một chủ đề để xem ảnh và nghe ví dụ.','Tự gọi tên hình, đọc cả câu rồi làm bài chọn từ theo nghĩa.'],
  'Từ vựng mở rộng':['Chọn chữ cái đầu của từ cần học. Đọc từ, xem nghĩa và thử đặt câu.','Bấm Lưu từ để đưa những từ khó vào bộ từ cá nhân.'],
  'IELTS Academic · Task 1':['Đọc tiêu đề, đơn vị và mốc thời gian. Tìm xu hướng chung và hai điểm khác biệt nổi bật.','Viết ít nhất 150 từ trong khoảng 20 phút. Dùng số liệu để so sánh, tránh suy đoán nguyên nhân.'],
  '1.000 cặp từ khác một âm':['Chọn một bộ. Nghe và xác định phần âm khác nhau, ví dụ ship và sheep.','Chọn từ vừa nghe rồi đọc luân phiên hai từ. Chú ý độ dài nguyên âm và phụ âm cuối.'],
  'Đọc theo trình độ':['Chọn khóa rồi chọn bài theo trình độ. Đọc lướt để nắm ý trước khi tra từ.','Đọc câu hỏi, tìm câu chứng minh trong bài rồi mới chọn đáp án.'],
  'Nghe và đóng vai':['Mở một đoạn, nghe người thứ nhất rồi tự nói lời đáp.','Nghe lượt tiếp theo để so sánh. Bấm Kiểm tra sau khi nghe hết.'],
  'Quan hệ giữa các từ':['Chọn quan hệ muốn luyện. Xác định nghĩa và từ loại đang được hỏi.','Tìm từ đồng nghĩa, trái nghĩa hoặc cùng họ theo yêu cầu. Thử thay từ vào câu để kiểm tra.'],
  'Nối âm và trọng âm':['Chạm vào câu tiếng Anh để nghe. Đọc phần ghi chú và tìm chỗ hai từ nối liền nhau.','Nghe lại, nhắc theo từng cụm rồi nói cả câu mà không dừng giữa các từ.'],
  'Kiểm tra theo chặng':['Chọn chặng phù hợp với trình độ bạn dự đoán. Tự trả lời ba câu không tra cứu.','Dựa vào kết quả để chọn nội dung ôn. Bài ngắn chỉ giúp định hướng.'],
  '400 mẫu kết hợp':['Chọn một nhóm và tự đoán nghĩa trước khi chạm mở từng mẫu.','Thử Nhớ lại cụm từ khi đã hiểu mẫu. Sau vài nhóm, trộn các mẫu để luyện phân biệt.'],
  'Từ dễ nhầm khi viết':['Chọn một bộ, đọc nghĩa rồi so sánh các chữ khác nhau giữa hai từ.','Chọn cách viết đúng và tự gõ lại từ hay nhầm để ghi nhớ.'],
  'Ghép từ với nghĩa':['Chạm một từ tiếng Anh, sau đó chạm vào nghĩa tiếng Việt tương ứng.','Nếu ghép sai, thử lại. Ghép hết các cặp để hoàn thành lượt chơi.'],
  'Đọc song ngữ A1–C2':['Chọn bài vừa sức. Đọc từng câu tiếng Anh rồi tự dịch trước khi xem tiếng Việt.','Nghe lại và đọc theo. Khi đã hiểu, tự kể lại ý chính của đoạn.'],
  'THPT theo chuyên đề':['Chọn một chuyên đề. Bạn có 12 phút để làm tối đa 10 câu.','Đọc yêu cầu từng câu, chọn đáp án và xem lại những chỗ dễ nhầm.'],
  'Họ từ':['Tìm từ gốc. So sánh danh từ, động từ và tính từ trong cùng một họ.','Tự đặt một câu cho mỗi dạng và kiểm tra vị trí của từ trong câu.'],
  'Cụm động từ':['Tìm động từ và xem nó đi với tiểu từ nào. Đọc nghĩa của cả cụm.','Đặt một câu mới. Khi gặp lại cụm đó, thử nhớ nghĩa trước khi xem.'],
  'Thành ngữ và cụm cố định':['Tìm cụm cần học và đọc nghĩa theo ngữ cảnh. Không dịch rời từng từ.','Tự nghĩ một tình huống có thể dùng cụm đó rồi nói cả câu.'],
  'Cụm từ theo ngữ cảnh':['Gõ một từ khóa rồi chọn cụm phù hợp.','Ghi lại những từ thường đi cùng nhau và đặt câu mới với cả cụm.'],
  '40 động từ bất quy tắc':['Chạm từng dạng để nghe rồi nhắc lại theo thứ tự nguyên mẫu, quá khứ, phân từ.','Tự đặt một câu ở quá khứ đơn và một câu ở hiện tại hoàn thành.'],
  'Vận dụng cấu trúc':['Đọc ý cần diễn đạt và xác định mẫu câu phù hợp.','Thử tạo câu trước khi đối chiếu. Chú ý dạng động từ theo sau cấu trúc.'],
  '900 mẫu câu mở rộng':['Tìm theo mẫu, từ hoặc nghĩa rồi chạm mở một câu. Đọc ví dụ và chọn Vận dụng để làm bài.','Che câu tiếng Anh, nhìn nghĩa và thử nói lại.'],
  'Ngoại tuyến':['Tải gói khi có kết nối ổn định. Đợi tải xong trước khi ngắt mạng.','Mở lại bài đã lưu để kiểm tra. Nếu xóa gói, bạn sẽ cần mạng để tải lại hình và âm thanh.']
 }
 const key=String(title).split(' · ')[0]
 const examples={
  "Lịch ôn FSRS": "Nếu chỉ nhớ nghĩa sau khi lật thẻ, hãy đánh giá là chưa nhớ để ôn lại sớm.",
  "Tạo đề luyện tập": "Muốn ôn nhanh trước giờ học? Chọn một khóa, tập trung vào một kỹ năng rồi làm một lượt ngắn.",
  "Cụm từ và giới từ": "She is interested ___ music. → in. Học cả cụm be interested in (quan tâm đến).",
  "Họ từ": "decide (quyết định) → decision (quyết định, danh từ). We made a decision. → Chúng tôi đã quyết định.",
  "Từ dễ nhầm khi viết": "I need your advice. → Tôi cần lời khuyên của bạn. Advice là danh từ, advise là động từ.",
  "Cụm động từ": "Please turn down the music. → Vặn nhỏ nhạc giúp mình nhé. Tra cả turn down.",
  "Thành ngữ và cụm cố định": "The test was a piece of cake. → Bài kiểm tra dễ ợt. Đừng dịch từng từ.",
  "Nối âm và trọng âm": "Đọc pick it up liền mạch, nối âm /k/ sang it và /t/ sang up.",
  "Quan hệ giữa các từ": "Với từ fast (nhanh), quick gần nghĩa, slow trái nghĩa.",
  "Ghép từ với nghĩa": "Gặp từ receipt, hãy tìm nghĩa biên lai. Invoice là hóa đơn yêu cầu thanh toán.",
  "400 mẫu kết hợp": "make a mistake → mắc lỗi. Đặt câu mới như I made a mistake in my report.",
  "Vận dụng cấu trúc": "Dùng too + tính từ + to V để viết The bag is too heavy to carry. → Túi nặng quá, không xách nổi.",
  "Đọc song ngữ A1–C2": "Với I missed the bus, thử dịch trước rồi đối chiếu với “Tôi bị lỡ xe buýt”.",
  "Luyện điền từ dạng Part 5": "The parcel arrived ___. → safely. Cần trạng từ bổ nghĩa cho arrived (đã đến nơi an toàn)."
}
 const id=Object.hasOwn(byTitle,title)?title:key
 if(!Object.hasOwn(byTitle,id))return ''
 const steps=byTitle[id]
 return helpSteps('Hướng dẫn sử dụng',Object.hasOwn(examples,id)?[...steps,'Ví dụ — '+examples[id]]:steps)
}
// Local WebRTC pairing. No external signalling, analytics or relay.
Object.assign(desk,{
 pairDevices(){
  this.endPair?.()
  this.modal('Đồng bộ hai thiết bị',`<p>Mở Lingo trên hai máy cùng mạng Wi-Fi. Chỉ trao đổi mã trực tiếp giữa các máy của bạn. Mã chứa thông tin kết nối mạng, không đăng công khai.</p>
   <p>Chuyển một bản tiến độ, sổ tay và bài làm. Không gộp hai bản. Máy nhận sẽ hỏi trước khi thay dữ liệu.</p>
   <div class="filters"><button id="pairSend">Máy gửi</button><button id="pairReceive">Máy nhận</button><button onclick="desk.backup()">Sao lưu trước</button><button id="pairShare">Chia sẻ tệp riêng</button></div>
   <p id="pairStatus" role="status">Chọn vai trò trên mỗi máy và giữ cả hai cửa sổ mở.</p>
   <section id="pairOut" hidden><label>Mã của máy này<textarea readonly rows="3" autocomplete="off"></textarea></label><button id="pairCopy">Sao chép mã</button></section>
   <section id="pairIn" hidden><label>Mã từ máy kia<textarea rows="3" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label><button id="pairConnect">Dùng mã</button></section>
   <button id="pairPush" hidden>Gửi tiến độ hiện tại</button>
   <button id="pairMerge" hidden>Gộp từ đã lưu và ghi chú bài tập</button>
   <button id="pairApply" hidden>Thay toàn bộ tiến độ</button>
   <details><summary>Gộp sổ tay từ tệp JSON</summary><p>Chỉ thêm từ và ghi chú bài tập còn thiếu. Nếu trùng, giữ bản trên máy này.</p><input type="file" accept=".json" onchange="desk.restore(this.files[0],true);this.value=''"></details>
   <button id="pairRestart" hidden onclick="desk.pairDevices()">Ngắt kết nối và ghép lại</button>
   <details><summary>Nếu hai máy không kết nối được</summary><p>Thử cùng mạng gia đình, cho phép trình duyệt truy cập mạng nội bộ. Mạng khách có thể chặn kết nối. Bạn cũng có thể chuyển bản sao JSON bằng cách chia sẻ tệp riêng.</p><label>Nhập bản sao trên máy nhận<input type="file" accept=".json" onchange="desk.restore(this.files[0])"></label></details>`)
  const status=el('pairStatus'),out=el('pairOut'),input=el('pairIn'),code=input.querySelector('textarea')
  const send=el('pairPush'),apply=el('pairApply')
  el('pairShare').onclick=async()=>{
   const files=[new File([this.backupText()],'lingo-'+dayKey()+'.json',{type:'application/json'})]
   if(!navigator.canShare?.({files}))return this.backup()
   try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')this.backup()}
  }
  let pc,channel,sender,closed=false,timeout,total=0,chunks=[],file,complete=false
  const say=t=>status.textContent=t
  const stop=()=>{
   closed=true;clearTimeout(timeout)
   if(channel)channel.close()
   pc?.close()
   this.endPair=null
  }
  this.endPair=stop
  const fail=()=>{if(closed)return;stop();send.hidden=input.hidden=out.hidden=true;say('Không thể kết nối hoặc dữ liệu không hợp lệ. Hãy ghép lại hai máy hoặc chuyển bằng tệp JSON.')}
  el('pairCopy').onclick=async()=>{
   const field=out.querySelector('textarea')
   try{await navigator.clipboard.writeText(field.value);el('pairCopy').textContent='Đã sao chép'}
   catch{field.select();say('Hãy sao chép mã đã chọn và gửi riêng sang máy kia.')}
  }
  const attach=ch=>{
   channel=ch;ch.binaryType='arraybuffer'
   ch.onopen=()=>{
    if(closed)return
    clearTimeout(timeout)
    input.hidden=out.hidden=true
    send.hidden=!sender
    say(sender?'Đã kết nối. Chỉ gửi khi máy nhận là thiết bị của bạn.':'Đã kết nối. Đợi máy kia gửi dữ liệu.')
   }
   ch.onclose=()=>{if(!closed&&!complete){send.hidden=true;say('Đã ngắt kết nối. Hãy ghép lại.')} }
   ch.onerror=fail
   ch.onmessage=({data})=>{
    if(closed||complete)return
    if(sender){
     if(data==='received'){complete=true;say('Máy nhận đã nhận đủ dữ liệu. Hãy xác nhận khôi phục trên máy đó.')}
     return
    }
    if(data==='end'&&total){
     complete=true;file=new Blob(chunks,{type:'application/json'});chunks=[]
     ch.send('received');apply.hidden=el('pairMerge').hidden=false
     say('Đã nhận '+Math.ceil(total/1024)+' KB. Sao lưu máy này trước khi khôi phục nếu cần.')
    }else if(data instanceof ArrayBuffer&&(total+=data.byteLength)<=12000000)chunks.push(data)
    else fail()
   }
  }
  apply.onclick=()=>this.restore(file)
  el('pairMerge').onclick=()=>this.restore(file,true)
  send.onclick=async()=>{
   try{
    const bytes=new TextEncoder().encode(this.backupText())
    if(bytes.length>12000000)return say('Dữ liệu vượt giới hạn 12 MB.')
    send.disabled=true
    for(let i=0;i<bytes.length;i+=16384){
     while(channel.readyState==='open'&&channel.bufferedAmount>262144)await new Promise(r=>setTimeout(r,40))
     if(channel.readyState!=='open')return fail()
     channel.send(bytes.slice(i,i+16384))
     say('Đang gửi '+Math.min(100,Math.ceil((i+16384)*100/bytes.length))+'%')
    }
    channel.send('end')
   }catch{fail()}
  }
  const local=async desc=>{
   await pc.setLocalDescription(desc)
   for(let i=0;i<80&&!closed&&pc.iceGatheringState!=='complete';i++)await new Promise(r=>setTimeout(r,100))
   if(closed||channel?.readyState==='open')return
   out.querySelector('textarea').value=btoa(JSON.stringify(pc.localDescription))
   out.hidden=false;input.hidden=!sender
   say(sender?'Chuyển mã này sang máy nhận. Dán mã phản hồi vào ô bên dưới.':'Chuyển mã phản hồi này sang máy gửi để hoàn tất ghép nối.')
  }
  el('pairConnect').onclick=async()=>{
   try{
    const value=code.value.trim()
    if(!value||value.length>64000)throw Error()
    const desc=JSON.parse(atob(value))
    if(desc.type!==(sender?'answer':'offer')||typeof desc.sdp!=='string'||/^m=(audio|video)/m.test(desc.sdp))throw Error()
    input.hidden=true;say('Đang kết nối…')
    setTimeout(()=>{
     if(!closed&&channel?.readyState!=='open'&&!complete)say('Kết nối đang chậm. Nếu mạng chặn ghép nối, chọn Chia sẻ tệp riêng rồi nhập tệp ở máy nhận.')
    },12000)
    await pc.setRemoteDescription(desc)
    if(!sender)await local(await pc.createAnswer())
   }catch{fail()}
  }
  const start=async role=>{
   sender=role
   el('pairRestart').hidden=false
   el('pairSend').disabled=el('pairReceive').disabled=true
   try{
    pc=new RTCPeerConnection({iceServers:[]})
    timeout=setTimeout(fail,300000)
    if(sender){
     say('Đang tạo mã…')
     attach(pc.createDataChannel('lingo'))
     await local(await pc.createOffer())
    }else{
     pc.ondatachannel=e=>attach(e.channel)
     input.hidden=false;say('Dán mã của máy gửi vào đây.')
    }
   }catch{fail()}
  }
  el('pairSend').onclick=()=>start(true)
  el('pairReceive').onclick=()=>start(false)
 }
})
