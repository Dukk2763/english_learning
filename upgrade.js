const upgrade={
 get d(){return desk.data},
 init(){
  for(const [key,r] of Object.entries(this.d.quizzes||{}))r.key=key
  const errors=this.d.quickErrors||{}
  for(const [old,r] of Object.entries(errors)){
   const key=this.identity(r.item,this.d.quickInfo?.[r.item.quickId]?.title||'Luyện nhanh')
   if(key!==old){errors[key]=r;delete errors[old]}
  }
  const seen=new Set(wordData.pairs.map(x=>norm(x[0])))
  const extra=deck.filter(w=>w.translation&&w.example&&!/[<>_~]/.test(w.example+w.translation))
  // Interleave the three courses instead of stopping at the first large topic.
  const groups=[0,1,2].map(c=>extra.filter(w=>w.topic.course===c))
  for(let j=0;j<extra.length&&seen.size<10000;j++)for(const g of groups){
   const w=g[j]
   if(w&&seen.size<10000&&!seen.has(norm(w.example))){
    seen.add(norm(w.example));wordData.pairs.push([w.example,w.translation,'Lingo · '+w.topic.title])
   }
  }
  this.fs=FSRS.fsrs({enable_short_term:false,enable_fuzz:false})
  addEventListener('keydown',e=>this.keys(e))
  this.snapshot().catch(()=>this.failed=true)
  this.theme()
 },
 identity(q,title){
  q.originQuiz??=title
  q.course??=q.w?.topic.course??(/TOEIC|Part [57]/.test(title)?1:/IELTS/.test(title)?2:0)
  q.skill||=q.listen?'Nghe':/Part 7|Reading/.test(title)?'Đọc hiểu':/ngữ pháp|Part 5|câu/i.test(title)?'Ngữ pháp':'Từ vựng'
  return JSON.stringify([q.course,q.skill,q.originQuiz,q.p,q.a,q.body,q.listen])
 },
 drop(i){
  const list=this.d.quizzes,key=Object.keys(list)[i]
  if(key&&confirm('Xóa lượt làm dở này?')){delete list[key];desk.save();studyHub.refreshDrafts()}
 },
 async snapshot(read=false,checkpoint=false){
  const name='lingo-snapshot:'+location.pathname
  const db=await new Promise((resolve,reject)=>{
   const r=indexedDB.open(name,1)
   r.onupgradeneeded=()=>r.result.createObjectStore('daily')
   r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result)
  })
  const tx=db.transaction('daily','readwrite'),s=tx.objectStore('daily')
  const list=await new Promise((resolve,reject)=>{
   const r=s.getAllKeys();r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result)
  })
  if(read){
   db.close()
   const keys=list.reverse()
   desk.modal('Bản dự phòng', '<p>Chọn một bản trên thiết bị này để xem số thẻ, từ và lượt thi trước khi xác nhận. Xóa dữ liệu trang sẽ xóa cả các bản này.</p><button onclick="desk.backup()">Tải dữ liệu hiện tại</button>'+
    (keys.length?keys.map((k,i)=>{
     const [date,stamp]=String(k).split(' trước khi nhập ')
     const label=stamp?'Trước khi nhập · '+new Date(+stamp).toLocaleTimeString('vi-VN'):'Tự động'
     return '<button class="item" data-snapshot="'+i+'"><b>'+safe(date)+'</b><span>'+safe(label)+'</span></button>'
    }).join(''):'<p>Chưa có bản dự phòng.</p>')+'<p role="status" id="snapshotStatus"></p>')
   for(const button of desk.dialog.querySelectorAll('[data-snapshot]'))button.onclick=async()=>{
    const status=el('snapshotStatus')
    try{
     const data=await new Promise((resolve,reject)=>{
      const open=indexedDB.open(name,1)
      open.onerror=()=>reject(open.error)
      open.onsuccess=()=>{
       const source=open.result
       try{
        const req=source.transaction('daily').objectStore('daily').get(keys[button.dataset.snapshot])
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
       }catch(err){reject(err)}finally{source.close()}
      }
     })
     if(!data)throw Error()
     if(button.isConnected&&desk.dialog.open)await desk.restore(new Blob([data]))
    }catch{status.textContent='Không đọc được bản này. Hãy thử bản khác.'}
   }
   return
  }else if(checkpoint||(!list.includes(dayKey())&&progressStore.get('lingoPractice1'))){
   if(checkpoint){
    const backup=desk.backupText()
    s.put(backup,dayKey()+' trước khi nhập '+Date.now())
   }else{
    const records=Object.fromEntries(desk.keys().map(k=>[k,JSON.parse(progressStore.get(k))]))
    s.put(JSON.stringify({format:'lingo-1',records}),dayKey())
   }
   for(const k of list.slice(0,-5))s.delete(k)
   return new Promise((resolve,reject)=>{
    tx.oncomplete=()=>{db.close();resolve()}
    tx.onabort=()=>{db.close();reject(Error('Không thể lưu bản dự phòng.'))}
   })
  }
  tx.onabort=()=>this.failed=true;db.close()
 },
 rate(key,stage,ok,step){
  const old=learning.cards[key]?.fs
  const card=this.fs.next(old||FSRS.createEmptyCard(),new Date(),!ok?1:step===0?2:step===2?4:3).card
  const prev=learning.cards[key]||{},misses=(prev.misses||0)+(ok?0:1)
  const streak=!ok?0:(prev.streak||0)+(prev.follow&&prev.follow<=dayKey()?1:0)
  const follow=misses<2||streak>=3?null:!ok?dayKey(1):streak===prev.streak?prev.follow:dayKey([1,3,7][streak])
  learning.cards[key]={stage,day:dayKey(ok?card.scheduled_days:0),fs:card,misses,streak,follow}
 },
 theme(){document.body.classList.toggle('warmStudy',!!this.d.warm);document.body.classList.toggle('oneHand',!!this.d.hand)},
 query(){
  const q=el('studyQuery').value.trim().slice(0,70)
  if(q&&!/[<>]/.test(q)){this.d.queries=[...new Set([q,...this.d.queries||[]])].slice(0,6);desk.save()}
 },
 panel(){
  const groups=[
   ['Chọn bài luyện',[
    ['Thử thách hôm nay','studyHub.daily','Chọn khóa rồi luyện các câu từng sai và kỹ năng còn yếu.'],
    ['Kiểm tra 15 phút mỗi ngày','upgrade.daily','Bấm Bắt đầu để làm 20 câu điền từ có tính giờ.'],
    ['Tạo đề','studyHub.custom','Tự chọn khóa, kỹ năng, số câu và thời gian làm bài.'],
    ['Lộ trình kỹ năng','upgrade.course','Mở từng chủ đề, đọc hướng dẫn rồi chọn Luyện ngay.']
   ]],
   ['Tự học và ôn tập',[
    ['Phòng nghe','upgrade.audio','Phát đoạn nghe, điền từ còn thiếu rồi bấm Kiểm tra.'],
    ['Đọc TXT / PDF','upgrade.reader','Dán đoạn tiếng Anh hoặc chọn tệp rồi bấm Bắt đầu đọc.'],
    ['Sổ tay','studyHub.notes','Chọn Thêm từ để ghi lại từ mới và nghĩa tiếng Việt.'],
    ['Lịch ôn FSRS','upgrade.memory','Xem thẻ đến hạn và ôn những từ dễ quên trước.']
   ]],
   ['Theo dõi và quản lý',[
    ['Tiến bộ','studyHub.stats','Xem kết quả và tìm kỹ năng cần luyện thêm.'],
    ['Nhật ký học','upgrade.history','Chọn khoảng thời gian để xem lại hoạt động học.'],
    ['Đã lưu','upgrade.saved','Tìm lại nội dung đã lưu theo từ khóa hoặc loại tài liệu.'],
    ['Tuỳ chỉnh','studyHub.options','Điều chỉnh cách hiển thị văn bản khi học.']
   ]]
  ]
  const tools=el('learnTools')
  if(!el('showToolNotes')){
   const toggle=document.createElement('button')
   toggle.id='showToolNotes'
   toggle.className='link'
   toggle.setAttribute('aria-controls','learnTools')
   const sync=()=>{
    const visible=!!learning.showToolNotes
    tools.classList.toggle('shortTools',!visible)
    toggle.setAttribute('aria-expanded',String(visible))
    toggle.textContent=visible?'Ẩn hướng dẫn':'Cách dùng'
   }
   toggle.onclick=()=>{learning.showToolNotes=!learning.showToolNotes;sync();saveLearning()}
   tools.before(toggle)
   sync()
  }
  const toolIcons=[
 'M8 3h8v5a4 4 0 0 1-8 0zM8 5H4v2q0 4 5 4m7-6h4v2q0 4-5 4m-3 1v7m-4 1h8',
 'M12 6a8 8 0 1 0 .01 0M10 2h4m-2 0v4m0 4v4l3 1m2-7 2-2',
 'M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h3',
 'M6 8a2 2 0 1 0 0-4 2 2 0 1 0 0 4m12 12a2 2 0 1 0 0-4 2 2 0 1 0 0 4M8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8',
 'M3 16v-4a9 9 0 1 1 18 0v4M3 13h4v7H5q-2 0-2-2zM21 13h-4v7h2q2 0 2-2z',
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2M8 3v18m3-13h5m-5 4h4',
 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-8 8 3 3 5-5',
 'M4 19h16M6 15v-4m6 4V5m6 10V8',
 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
 'M6 3h12v18l-6-4-6 4z',
 'M3 7h4m4 0h10M3 17h10m4 0h4M9 5a2 2 0 1 0 .01 0M15 15a2 2 0 1 0 .01 0'
]
  let toolIndex=0
  tools.innerHTML=groups.map(([name,items])=>
   '<div class="toolGroup"><h4>'+name+'</h4>'+items.map(([title,action,hint])=>
    '<button type="button" onclick="'+action+'()" aria-label="'+title+'" aria-describedby="hint-'+action+'"><span class="toolSymbol" aria-hidden="true"><svg width="19" height="19" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+toolIcons[toolIndex++]+'"/></svg></span><strong>'+title+'</strong><small id="hint-'+action+'">'+hint+'</small></button>'
   ).join('')+'</div>').join('')
 },
 memory(){
  const all=Object.entries(learning.cards).filter(([k,c])=>c.fs&&deck[k])
   .map(([k,c])=>[k,c,this.fs.retrievability(c.fs,new Date(),false)]).sort((a,b)=>a[2]-b[2])
  this.due=all.filter(x=>x[1].day<=dayKey()).map(x=>deck[x[0]])
  desk.modal('Lịch ôn FSRS','<p>Sau khi lật thẻ, hãy tự đánh giá mức độ nhớ. FSRS dùng kết quả đó để hẹn ngày ôn tiếp theo.</p><p>'+this.due.length+' thẻ đến hạn · '+all.length+' thẻ đã đánh giá theo FSRS. Tỉ lệ dưới đây là xác suất nhớ ước tính.</p>'+
   (this.due.length?'<button class="primary" onclick="desk.dialog.close();flash.topic=null;cardQueue=upgrade.due.slice(0,20);cardCount=cardQueue.length;flash()">Ôn thẻ dễ quên trước</button>':'')+
   '<div class="filters"><button onclick="upgrade.confused()">Thẻ dễ nhầm</button><button onclick="upgrade.tsv()">Xuất TSV cho Anki</button></div><label>Nhập hai cột Anh và Việt vào sổ tay<input type="file" accept=".txt,.tsv" onchange="upgrade.import(this.files[0])"></label>'+
   all.slice(0,60).map(([k,c,r])=>'<p>'+safe(deck[k].en)+' · '+Math.round(r*100)+'% · '+safe(c.day)+'</p>').join(''))
 },
 async import(f){if(f&&f.size<3000000)studyHub.keep((await f.text()).split(/\r?\n/).filter(x=>!x.startsWith('#')).map(x=>x.split('\t').map(y=>y.trim())));else if(f)alert('Chọn tệp dưới 3 MB.')},
 tsv(){
  const rows=[...deck,...Object.values(this.d.words||{})].map(w=>[w.en,w.vi].map(x=>String(x).replace(/[\t\r\n]+/g,' ').replace(/^[=+@-]/,"'$&")).join('\t'))
  const a=document.createElement('a');a.download='lingo-anki.txt';a.href=URL.createObjectURL(new Blob(['#separator:tab\n#html:false\n'+rows.join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 },
 history(days=30){
  let total=0
  const cells=Array.from({length:days},(_,j)=>{
   const date=dayKey(j-days+1),n=Math.floor((this.d.time?.[date]||0)/60)
   total+=n
   return '<button style="background:rgba(21,169,130,'+Math.min(1,.08+n/40)+')" title="'+date+' · '+n+' phút" aria-label="'+date+' · '+n+' phút" onclick="el(\'logDay\').textContent=this.title"></button>'
  })
  desk.modal('Nhật ký học','<div class="filters">'+[7,30,365].map(n=>'<button onclick="upgrade.history('+n+')">'+n+' ngày</button>').join('')+'</div><p id="logDay">'+total+' phút · Chạm vào ô để xem ngày</p><div class="learnHeat">'+cells.join('')+'</div>'+
   '<label><input type="checkbox" '+(this.d.warm?'checked':'')+' onchange="upgrade.d.warm=this.checked;upgrade.theme();desk.save()"> Nền ấm</label> <label><input type="checkbox" '+(this.d.hand?'checked':'')+' onchange="upgrade.d.hand=this.checked;upgrade.theme();desk.save()"> Đưa thanh công cụ xuống dưới</label>'+
   '<p>Bản lưu trong trình duyệt có thể mất khi xóa dữ liệu trang. '+(this.failed?'Không thể tự sao lưu.':'Giữ tối đa 6 bản gần nhất trên máy.')+'</p><div class="filters"><button onclick="desk.backup()">Tải bản sao</button><button onclick="upgrade.snapshot(true).catch(()=>alert(\'Không đọc được bản lưu\'))">Chọn bản khôi phục</button></div><h3>Lịch sử thi · In / PDF</h3>'+
   (this.d.results||[]).map((r,i)=>'<button class="item" onclick="upgrade.report('+i+')">'+safe(r.date)+' · '+safe(tests[r.i]?.name)+' · '+r.v.join(' + ')+(r.repeat?' · Thi lại':'')+'</button>').join(''))
 },
 report(i){
  const r=this.d.results[i]
  studyHub.print(tests[r.i].name+' · '+r.date,['Nghe '+r.v[0]+' · Đọc '+r.v[1],...Object.entries(r.errors||{}).map(([k,n])=>k+' · '+n),...reportTimes(r).map(([k,n])=>{const [s,j]=k.split('-').map(Number);return (s?'Đọc':'Nghe')+' · Câu '+(j+1+(s&&isToe(r.i)?100:0))+' · '+Math.round(n/1000)+' giây'})])
 },
 focus(k){
  const now=Date.now()
  if(this.round===session&&this.si===session.si&&this.k!=null&&session.si<2){
   const times=session.times??={},key=this.si+'-'+this.k
   times[key]=(times[key]||0)+Math.max(0,Math.min(session.end,now)-this.start)
  }
  this.round=session;this.si=session.si;this.k=k;this.start=now
  const map=el('map')
  if(map&&k!=null){
   map.querySelector('.selected')?.classList.remove('selected')
   map.children[k]?.classList.add('selected')
  }
 },
 paper(b){
  this.focus(b.qs.some((q,i)=>b.start+i===session.lastQuestion)?session.lastQuestion:b.start)
  this.prev=null
  if(session.si>1)return
  main.querySelector('.timerbar').insertAdjacentHTML('afterend','<div class="filters examTools"><button onclick="upgrade.sheet()">Phiếu trả lời</button><button onclick="upgrade.cross(this)" aria-pressed="false">Loại phương án</button><button id="annotateToggle" aria-expanded="false" aria-controls="examNotes" onclick="upgrade.toggleNotes(this)">Ghi dấu văn bản</button><span id="examNotes" hidden><button onclick="upgrade.mark()">Tô màu</button><button onclick="upgrade.mark(true)">Gạch dưới</button><button onclick="upgrade.clearMarks()">Xóa dấu</button></span></div><small id="examHint" role="status">A–D chọn đáp án · ← → chuyển câu · Phần tô và gạch được lưu trong lượt thi.</small>')

  if(!b.body)el('annotateToggle').hidden=true
  this.restorePaint()
  this.strike=false
  const hasChoices=!!main.querySelector('label.choice')
  if(!hasChoices)main.querySelector('.examTools [aria-pressed]').hidden=true
  this.answerHint()
  for(const [n,q] of b.qs.entries()){
   const k=b.start+n,node=el('q'+k)
   const select=()=>{
    this.focus(k)
    if(session.lastQuestion!==k){session.lastQuestion=k;saveAttempt()}
   }
   node.onfocusin=select
   node.onpointerdown=select
   node.querySelectorAll('label.choice').forEach((label,i)=>{
    const key=session.si+'-'+k+'-'+i
    label.classList.toggle('cutChoice',!!session.cut?.[key])
    label.addEventListener('click',e=>{
     if(this.strike){
      e.preventDefault()
      if(session.answers[session.si][k]!==q.o[i]){
       const removed=label.classList.toggle('cutChoice')
       ;(session.cut??={})[key]=removed
       el('examHint').textContent=(removed?'Đã gạch ':'Đã bỏ gạch ')+String.fromCharCode(65+i)+'. Bấm Dừng loại để chọn đáp án.'
      }else el('examHint').textContent='Bạn đã chọn phương án này. Bấm Dừng loại và chọn đáp án khác trước khi gạch.'
     }else{label.classList.remove('cutChoice');if(session.cut)delete session.cut[key]}
     saveAttempt()
    },true)
   })
  }

  for(const button of main.querySelectorAll('.examTools button'))button.onmousedown=e=>e.preventDefault()
  if(session.strict&&el('listen')){
   if(el('audioOnly')){session.audioOnly=true;el('audioOnly').checked=true;el('audioOnly').disabled=true}
   const a=el('listen'),id=session.si+'-'+session.bi
   const played=session.played??={}
   a.controls=false
   a.insertAdjacentHTML('afterend','<button class="link" id="once">Nghe một lần</button>')
   const once=el('once')
   if(played[id]){once.disabled=true;once.textContent='Đã phát'}
   once.onclick=()=>a.play().catch(()=>once.textContent='Thử phát lại')
   a.addEventListener('playing',()=>{played[id]=true;once.disabled=true;once.textContent='Đang phát';saveAttempt()})
   a.addEventListener('ended',()=>once.textContent='Đã phát')
  }
 },
 sheet(){const s=el('map').closest('details');s.open=true;s.scrollIntoView({block:'center'})},
 toggleNotes(button){
  const notes=el('examNotes')
  notes.hidden=!notes.hidden
  button.setAttribute('aria-expanded',String(!notes.hidden))
  button.textContent=notes.hidden?'Ghi dấu văn bản':'Đóng công cụ'
 },
 answerHint(){
  const hint=el('examHint')
  if(!hint)return
  if(!this.strike){
   hint.textContent=''
   return
  }
  hint.textContent='Chạm để gạch hoặc bỏ gạch. Bấm Dừng loại trước khi chọn đáp án.'
 },
 cross(b){this.strike=!this.strike;b.setAttribute('aria-pressed',this.strike);b.textContent=this.strike?'Dừng loại':'Loại phương án';this.answerHint()},
 clearMarks(){
  if(session.paint){delete session.paint[this.paintKey()];saveAttempt()}
  main.querySelectorAll('.reading .examPaint').forEach(n=>n.replaceWith(...n.childNodes))
 },
 mark(line=false){
  const sel=getSelection()
  if(!sel.rangeCount||sel.isCollapsed)return el('examHint').textContent='Hãy bôi chọn chữ trong bài đọc trước.'
  const r=sel.getRangeAt(0)
  if(!main.querySelector('.reading').contains(r.commonAncestorContainer))return
  const root=main.querySelector('.reading')
  const prefix=document.createRange()
  prefix.selectNodeContents(root);prefix.setEnd(r.startContainer,r.startOffset)
  const marks=(session.paint??={})[this.paintKey()]??=[]
  if(marks.length>=100)return el('examHint').textContent='Đã lưu 100 vùng trong nhóm này.'
  marks.push([prefix.toString().length,r.toString().length,line,this.seed(r.toString())])
  this.paintRange(root,r,line)
  saveAttempt()
  sel.removeAllRanges()
 },
 keys(e){
  if(!el('examHint')||!session?.end||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('textarea,select,input:not([type=radio]),[contenteditable]'))return
  if(/^Arrow(Left|Right)$/.test(e.key)){
   e.preventDefault()
   const k=this.k+(e.key==='ArrowRight'?1:-1)
   goExamQuestion(k)
  }else if(/^[abcd]$/i.test(e.key)){
   const label=el('q'+this.k)?.querySelectorAll('label.choice')[e.key.toUpperCase().charCodeAt(0)-65]
   if(label){e.preventDefault();label.click()}
  }
 },
 warn(sec){
  const clock=el('clock')
  if([900,300,60].some(t=>(this.prev??sec+1)>t&&sec<=t)){
   const n=[60,300,900].find(t=>sec<=t)
   clock.setAttribute('role','alert');clock.textContent='Còn '+formatTime(sec)
   if(el('examHint'))el('examHint').textContent='Còn tối đa '+n/60+' phút. Kiểm tra phiếu trả lời.'
  }
  clock.style.color=sec<=300?'#d86238':''
  this.prev=sec
 },
 reader(){
  desk.modal('Đọc tài liệu','<label>Chọn TXT hoặc PDF có lớp chữ, tối đa 15 MB<input type="file" accept=".pdf,.txt" onchange="upgrade.load(this.files[0])"></label><textarea id="readInput" rows="6" placeholder="Dán văn bản tiếng Anh"></textarea><button class="primary" onclick="upgrade.parse()">Bắt đầu đọc</button><details><summary>Lưu và đọc tiếp trên máy</summary><p>Lưu một văn bản cùng vị trí đọc trong trình duyệt này. Bản sao tiến độ không chứa tài liệu riêng.</p><div class="filters"><button onclick="upgrade.localText(0)">Lưu văn bản</button><button onclick="upgrade.localText(1)">Đọc tiếp</button><button onclick="upgrade.localText(2)">Xóa bản lưu</button></div><small id="readerStatus" role="status"></small></details><p id="fileMsg" role="status"></p><div id="readOut"></div>')
 },
 async localText(mode){
  const input=el('readInput'),msg=el('readerStatus')
  try{
   const file=await largeStore('get','reading')
   if(!input.isConnected)return
   const text=input.value.trim()
   if(mode===0){
    if(!text){msg.textContent='Hãy nhập hoặc chọn tài liệu trước.';return}
    if(file&&file.text!==text&&!confirm('Thay thế tài liệu đã lưu trên máy?'))return
    await largeStore('put','reading',{text,start:this.activeText===text?this.readStart:0})
    msg.textContent='Đã lưu văn bản và vị trí hiện tại.'
   }else if(!file)msg.textContent='Chưa có tài liệu trên máy.'
   else if(mode===1){
    if(text&&text!==file.text&&!confirm('Thay nội dung đang mở bằng bản lưu?'))return
    input.value=file.text
    this.parse(file.start)
    msg.textContent='Đã mở từ câu '+(this.readStart+1)+'.'
    el('readOut').scrollIntoView({block:'start'})
   }else if(confirm('Xóa bản lưu tài liệu khỏi trình duyệt này?')){
    await largeStore('delete','reading')
    msg.textContent='Đã xóa bản lưu. Nội dung đang mở vẫn còn.'
   }
  }catch{msg.textContent='Không truy cập được bộ nhớ. Hãy giữ tệp gốc.'}
 },
 async load(file){
  if(!file)return
  const msg=el('fileMsg'),input=el('readInput')
  if(file.size>15000000)return msg.textContent='Tệp lớn hơn 15 MB.'
  msg.textContent='Đang đọc trên máy…'
  let task
  try{
   if(/\.pdf$/i.test(file.name)){
    const lib=await import('./pdf.min.mjs')
    lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',document.baseURI).href
    task=lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
    const pdf=await task.promise
    let s=''
    for(let j=1;j<=Math.min(80,pdf.numPages);j++){
     const page=await pdf.getPage(j)
     s+=(await page.getTextContent()).items.map(x=>x.str).join(' ')+'\n'
    }
    input.value=s
    msg.textContent=!s.trim()?'PDF chỉ có ảnh cần chuyển sang chữ trước.':pdf.numPages>80?'Đã đọc 80 trang đầu.':''
   }else{input.value=await file.text();msg.textContent=''}
  }catch{msg.textContent='Không đọc được tệp. Hãy thử dán văn bản.'}finally{await task?.destroy?.()}
 },
 parse(start=0){
  const text=el('readInput').value.trim()
  if(!text)return
  this.lines=text.split(/\n+|(?<=[.!?])\s+/).filter(Boolean)
  this.lex=new Map(wordData.pairs.map(([s,t])=>[norm(s),t]))
  this.terms=[...new Set(text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[])]
  this.activeText=text
  this.part(start||0)
 },
 part(j){
  this.readStart=j
  const lines=this.lines,known=new Set(deck.filter(w=>learning.cards[w.key]?.stage>0).map(w=>w.en.toLowerCase()))
  const count=this.terms.filter(w=>known.has(w)).length
  el('readOut').innerHTML='<button class="link" onclick="upgrade.translateLocal(this,upgrade.lines.slice('+j+','+(j+15)+').join(String.fromCharCode(10)))">Dịch đoạn đang đọc tại máy</button><p role="status"></p><p>'+count+'/'+this.terms.length+' từ có thẻ đã học · '+Math.round(100*count/(this.terms.length||1))+'%. Chạm vào từ để tra và lưu.</p>'+lines.slice(j,j+15).map((s,i)=>{
   const note=this.grammarNotes(s)
   const trans=this.lex.get(norm(s))
   return '<article><button class="link" onclick="speak(upgrade.lines['+(j+i)+'])">▶ '+(j+i+1)+'</button> '+s.split(/([A-Za-z]+(?:\'[A-Za-z]+)?)/).map((x,k)=>k%2?'<button class="tapTerm" onclick="lookupBox(this.textContent)">'+x+'</button>':safe(x)).join('')+'<details><summary>Gợi ý đọc</summary>'+(trans?safe(trans):'<button class="link" onclick="upgrade.translateLocal(this,upgrade.lines['+(j+i)+'])">Dịch câu tại máy</button><p role="status"></p>')+note+'</details></article>'
  }).join('')+'<div class="filters">'+(j?'<button onclick="upgrade.part('+(j-15)+')">Trước</button>':'')+(j+15<lines.length?'<button onclick="upgrade.part('+(j+15)+')">Tiếp</button>':'')+'</div>'
  el('readOut').scrollIntoView()
 },
 dailyRows(date){
  const rows=(desk.bank??=desk.makeBank()).filter(r=>r[4])
  const offset=Date.parse(date)/86400000*20
  // Walk the entire reviewed pool before repeating a question.
  let step=37
  if(rows.length%step===0)step=1
  return Array.from({length:20},(_,i)=>rows[((offset+i)*step)%rows.length])
 },
 daily(){
  const date=dayKey(),key='daily-'+date
  const draft=this.d.quizzes?.[key]
  if(draft)return studyHub.resume(Object.keys(this.d.quizzes).indexOf(key))
  const done=this.d.dailyScore?.date===date?this.d.dailyScore:null
  desk.modal('Kiểm tra hằng ngày · '+date,
   '<p>20 câu điền từ theo ngữ cảnh · 15 phút. Đề đổi lúc 0 giờ theo giờ trên thiết bị.</p>'+
   (done?'<p>Điểm lần đầu hôm nay <b>'+done.score+'/20</b>. Làm lại sẽ giữ nguyên điểm lần đầu.</p>':'')+
   '<p>Đồng hồ vẫn chạy khi đóng bài. Mở lại để tiếp tục.</p><button id="dailyStart">'+(done?'Làm lại đề hôm nay':'Bắt đầu')+'</button>')
  el('dailyStart').onclick=()=>{
   if(date!==dayKey())return this.daily()
   const qs=this.dailyRows(date).map(([a,vi,s,,r,course])=>({
    p:r.p,a,o:desk.shuffle([a,...r.opts]),e:s+' · '+a+' — '+vi+'. '+r.why,
    course,skill:'Từ vựng',reviewed:true,body:'Chọn phương án phù hợp nhất'
   }))
   desk.quiz(qs,900,'Kiểm tra 15 phút · '+date,'',{key})
  }
 },
 labFeedback(text,answer,vi){
  const input=el('labBlank'),out=el('labResult')
  const raw=input.value.trim(),given=raw.toLowerCase(),target=answer.toLowerCase()
  if(!raw){out.textContent='Hãy nghe và nhập một từ trước khi kiểm tra.';input.focus();return}
  const ok=given===target
  const pos=text.indexOf(answer)
  const left=text.slice(0,pos),right=text.slice(pos+answer.length)
  let reason='Bạn đã điền đúng từ trong bản ghi âm. Không phân biệt chữ hoa và chữ thường.'
  if(!ok){
   let i=0
   while(i<target.length&&given[i]===target[i])i++
   reason=given.includes(' ')?'Chỗ trống chỉ cần một từ.':
    i===target.length?'Bạn viết thừa phần “'+raw.slice(i)+'” ở cuối từ.':
    i===given.length?'Bạn còn thiếu phần “'+answer.slice(i)+'” ở cuối từ.':
    'Từ bạn nhập khác lời thoại từ ký tự thứ '+(i+1)+'. Ở đây cần “'+answer[i]+'”, bạn viết “'+raw[i]+'”.'
  }
  const gloss=picWords.find(w=>w.en.toLowerCase()===target&&w.example===text)?.vi
  out.innerHTML='<strong style="color:'+(ok?'var(--accent)':'#d44949')+'">'+(ok?'Đúng':'Chưa đúng')+' · '+safe(answer)+'</strong><br>'+safe(reason)+
   '<br>'+safe(left)+'<mark>'+safe(answer)+'</mark>'+safe(right)+
   (gloss?'<br>'+safe(answer+' — '+gloss):'')+(vi?'<br>'+safe(vi):'')
 },
 audio(i){
  this.cleanup?.()
  const all=clips.map((_,j)=>j)
  this.labOrder=i===undefined?practiceOrder(all,'listening'):all
  this.labPosition=i??0
  this.renderClip()
 },
 renderClip(){
  const i=this.labOrder[this.labPosition]
  const c=clips[i],id=c.path.match(/pic-(\d+)-example/)?.[1]
  const vi=spokenTranslation(c.text)||pictureTranslations[id]||wordData.pairs.find(x=>norm(x[0])===norm(c.text))?.[1]
  const answer=c.text.match(/\b[a-zA-Z]{4,}\b/g)?.sort((a,b)=>b.length-a.length)[0]
  desk.modal('Phòng nghe · '+(this.labPosition+1)+' / '+clips.length,'<p>Nhấn phát để nghe. Muốn nghe lại một đoạn, bấm Đặt A ở đầu đoạn rồi bấm Lặp đến B ở cuối đoạn.</p><div class="filters"><button onclick="upgrade.move(-1)">Trước</button><button onclick="upgrade.move(1)">Tiếp</button><button onclick="upgrade.translatedClip()">Câu có bản dịch</button></div>'+
   '<audio id="sampleLab" controls></audio><canvas width="640" height="80" id="waveLab" aria-label="Dạng sóng âm thanh"></canvas><div class="filters"><button id="setA">Đặt A</button><button id="setB">Lặp đến B</button><button id="stopAB">Bỏ lặp</button><select aria-label="Tốc độ" onchange="el(\'sampleLab\').playbackRate=Number(this.value)"><option>1</option><option>0.75</option><option>0.5</option><option>1.25</option></select></div><div id="transLab">'+
   (answer?'<p>'+safe(c.text.replace(answer,' ____ '))+'</p><input id="labBlank" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Điền từ còn thiếu" placeholder="Điền từ còn thiếu"><button class="link" id="labCheck">Kiểm tra</button><p role="status" id="labResult"></p>':'')+
   '<details><summary>Lời thoại</summary>'+safe(c.text)+'<p>'+safe(vi||'')+'</p></details></div><label>Hoặc nghe tệp riêng dưới 20 MB<input type="file" accept="audio/*" id="ownSound"></label><div id="subLab"></div>'+voiceControls())
  this.index=i
  const a=el('sampleLab'),canvas=el('waveLab')
  const resetSubs=this.subtitles(a)
  let start=0,end=0,local
  const buttonB=el('setB')
  const clearLoop=()=>{
   start=end=0
   el('setA').textContent='Đặt A'
   buttonB.textContent='Lặp đến B'
  }
  const replay=()=>{
   a.currentTime=start
   a.play().catch(()=>{if(a.isConnected)buttonB.textContent='Bấm phát để tiếp tục'})
  }
  if(answer){
   const result=el('labResult')
   const draftKey='lingo:lab:'+c.path
   const input=el('labBlank')
   try{input.value=sessionStorage.getItem(draftKey)||''}catch{}
   const saveDraft=()=>{try{
    if(input.value)sessionStorage.setItem(draftKey,input.value)
    else sessionStorage.removeItem(draftKey)
   }catch{}}
   result.insertAdjacentHTML('afterend','<div class="stepLinks" id="labSteps" hidden><button id="labAgain">Nghe lại</button><button id="labRetry">Điền lại</button><button onclick="upgrade.move(1)">Câu tiếp →</button></div>')
   const reset=()=>{result.replaceChildren();el('labSteps').hidden=true}
   el('labAgain').onclick=()=>{
    clearLoop()
    a.currentTime=0
    a.play().catch(()=>{if(a.isConnected)el('labAgain').textContent='Thử nghe lại'})
   }
   el('labRetry').onclick=()=>{reset();input.value='';saveDraft();input.focus()}
   el('labCheck').onclick=()=>{
    this.labFeedback(c.text,answer,vi)
    el('labSteps').hidden=!el('labBlank').value.trim()
   }
   input.oninput=()=>{reset();saveDraft()}
   el('labBlank').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();el('labCheck').click()}}
  }
  el('setA').onclick=()=>{clearLoop();start=a.currentTime;el('setA').textContent='A · '+start.toFixed(1)+'s'}
  buttonB.onclick=()=>{
   if(a.currentTime<start+.25){buttonB.textContent='Chọn B sau A ít nhất 0,25 giây';return}
   end=a.currentTime
   buttonB.textContent='B · '+end.toFixed(1)+'s'
   replay()
  }
  el('stopAB').onclick=clearLoop
  a.ontimeupdate=()=>{if(end&&a.currentTime>=end&&!a.ended)a.currentTime=start}
  a.onended=()=>{if(end&&a.isConnected)replay()}
  const set=async src=>{
   a.segments=null;canvas.hidden=false;a.src=src
   const ctx=canvas.getContext('2d')
   ctx.clearRect(0,0,640,80)
   try{
    const buf=await (await fetch(src)).arrayBuffer()
    const sound=await new OfflineAudioContext(1,1,16000).decodeAudioData(buf)
    if(!a.src.endsWith(src))return
    const data=sound.getChannelData(0),step=Math.ceil(data.length/640)
    a.segments=this.pauseCues(data,sound.sampleRate)
    ctx.fillStyle='#20a488'
    for(let j=0;j<640;j++){
     let max=0
     for(let k=j*step;k<Math.min(data.length,(j+1)*step);k+=3)max=Math.max(max,Math.abs(data[k]))
     ctx.fillRect(j,40-40*max,1,80*max+1)
    }
   }catch{canvas.hidden=true}
  }
  canvas.onclick=e=>{if(a.duration)a.currentTime=a.duration*e.offsetX/canvas.clientWidth}
  el('ownSound').onchange=e=>{
   const f=e.target.files[0]
   if(!f)return
   if(f.size>20000000)return alert('Tệp quá lớn.')
   if(local)URL.revokeObjectURL(local)
   resetSubs();el('stopAB').click();el('transLab').hidden=true;set(local=URL.createObjectURL(f))
  }
  this.cleanup=()=>{a.pause();releaseVoice();if(local)URL.revokeObjectURL(local);this.cleanup=null}
  set(c.path)
 },
 translatedClip(){
  for(let step=1;step<=this.labOrder.length;step++){
   const clip=clips[this.labOrder[(this.labPosition+step)%this.labOrder.length]]
   const id=clip.path.match(/pic-(\d+)-example/)?.[1]
   if(pictureTranslations[id])return this.move(step)
  }
  this.move(this.labOrder.indexOf(200)-this.labPosition)
 },
 move(step){
  this.cleanup?.()
  this.labPosition=(this.labPosition+step+this.labOrder.length)%this.labOrder.length
  this.renderClip()
 },
 course(c=0){
  const list=this.lessons.filter(x=>x[0]===c)
  desk.modal('Lộ trình kỹ năng','<div class="filters">'+names.map((n,j)=>'<button class="'+(c===j?'active':'')+'" onclick="upgrade.course('+j+')">'+safe(n)+'</button>').join('')+'</div>'+(c===0?'<button class="link" onclick="upgrade.verbPage()">40 động từ bất quy tắc · IPA và bài tập</button>':'')+list.map(([_,title,note,q,a,b,why],i)=>'<details class="panel"><summary>'+(i+1)+'. '+safe(title)+'</summary><p>'+safe(note)+'</p><button class="link" onclick="upgrade.drill('+c+','+i+')">Luyện ngay · 12 câu</button></details>').join('')+'<button class="primary" onclick="upgrade.drill('+c+')">Ôn cả chặng · '+list.length*3+' câu</button>')
 },
 drill(c,i=-1){
  const list=this.lessons.filter(x=>x[0]===c)
  if(!list.length||i<-1||i>=list.length)return
  const draft=Object.values(desk.data.quizzes||{}).findIndex(r=>r.path?.c===c&&r.path.i===i)
  if(draft>=0)return studyHub.resume(draft)
  const sets=list.map(x=>this.lessons.indexOf(x))
  const qs=i<0?desk.shuffle(sets.flatMap(n=>desk.shuffle(pathQuestions(n)).slice(0,3))):pathQuestions(sets[i])
  const title=names[c]+' · '+(i<0?'Ôn cả chặng':list[i][1])
  desk.quiz(qs,0,title,'',null,{c,i})
 },
 lessons:[]
}

// Each block follows upgrade.lessons. A leading audio script is separated
// from the visible question by “~” so that it stays hidden until grading.
const pathExtras=[
`The front door creaks.|creaks|door|Cửa trước kêu cót két. Door là vật phát ra tiếng, creaks diễn tả âm thanh.
Two children waved.|waved|children|Hai đứa trẻ vẫy tay. Waved là hành động đã xảy ra, children là người thực hiện.
The last train left.|left|last|Chuyến tàu cuối đã rời ga. Last bổ nghĩa cho train, left là quá khứ của leave.
My hands are cold.|are|cold|Tay tôi lạnh. Are là động từ nối, cold là tính từ mô tả tay.
These flowers smell sweet.|smell|sweet|Những bông hoa này thơm dịu. Smell nối flowers với tính chất sweet.
Rain fell all night.|fell|night|Mưa rơi suốt đêm. Fell là quá khứ của fall, all night chỉ thời gian.
Our neighbour sings beautifully.|sings|beautifully|Hàng xóm hát rất hay. Sings là hành động, beautifully mô tả cách hát.
The dog beside the gate barked.|barked|gate|Con chó cạnh cổng sủa. Beside the gate chỉ vị trí, không phải hành động.
A glass of milk costs two dollars.|costs|milk|Một ly sữa giá hai đô. Costs nêu giá, milk nằm trong cụm chủ ngữ.
Her new shoes fit.|fit|new|Giày mới của cô ấy vừa chân. Fit là động từ đi với shoes số nhiều.
My brother and I swim.|swim|brother|Tôi và anh trai bơi. Hai người tạo chủ ngữ ghép nên dùng swim.`,
`Mai packed a red scarf last night.|a red scarf|last night|Mai đã xếp gì vào hành lý? Cả cụm a red scarf là vật được xếp. Last night chỉ lúc làm.
The waiter brought two menus.|two menus|The waiter|Người phục vụ mang hai thực đơn. Người mang là chủ ngữ, thứ được mang là tân ngữ.
We missed the last bus.|the last bus|We|Chúng tôi lỡ chuyến xe cuối. Giữ cả the và last khi xác định cụm tân ngữ.
Sam called her after lunch.|her|after lunch|Sam gọi cho cô ấy. Her là đại từ tân ngữ, after lunch chỉ thời điểm.
A strong wind broke the fence.|the fence|A strong wind|Gió mạnh làm hỏng hàng rào. Hàng rào chịu tác động của broke.
I found my keys under the sofa.|my keys|under the sofa|Tôi tìm thấy chìa khóa. Under the sofa trả lời ở đâu, không phải tìm thấy gì.
The children fed the ducks.|the ducks|The children|Bọn trẻ cho vịt ăn. Đàn vịt là đối tượng nhận thức ăn.
He opened both windows slowly.|both windows|slowly|Anh ấy mở cả hai cửa sổ. Slowly chỉ cách mở.
Can you carry this box?|this box|you|Bạn mang giúp hộp này được không? Trật tự câu hỏi không đổi tân ngữ sau carry.
Nobody noticed the mistake.|the mistake|Nobody|Không ai nhận ra lỗi. Nobody vẫn là chủ ngữ dù mang nghĩa phủ định.
The guide thanked us at the exit.|us|at the exit|Hướng dẫn viên cảm ơn chúng tôi. Us nhận hành động, at the exit chỉ nơi chốn.`,
`She became a doctor in May. C là cụm nào?|a doctor|in May|Cô ấy trở thành bác sĩ vào tháng Năm. Nghề nghiệp xác định cô ấy là ai, tháng chỉ thời gian.
The floor feels cold at night. A là cụm nào?|at night|cold|Sàn nhà lạnh về đêm. At night trả lời khi nào, cold mô tả sàn.
The sky turned pink at sunset. C là gì?|pink|at sunset|Turned mang nghĩa chuyển sang trạng thái mới. Pink là màu của bầu trời.
He spoke softly in class. Từ nào chỉ cách nói?|softly|class|Anh ấy nói khẽ trong lớp. Softly trả lời như thế nào, in class chỉ nơi chốn.
The guests arrived before noon. A là gì?|before noon|the guests|Khách tới trước trưa. Arrived đã đủ nghĩa, before noon bổ sung thời gian.
The milk tastes sour today. C là gì?|sour|today|Sữa hôm nay có vị chua. Sour mô tả sữa qua động từ nối tastes.
My cousin looks tired after work. A là gì?|after work|tired|Sau giờ làm là mốc thời gian. Tired mới là trạng thái của người anh em họ.
The bread stayed fresh for days. C là gì?|fresh|for days|Bánh mì vẫn tươi nhiều ngày. Fresh bổ nghĩa cho bread, for days đo thời lượng.
We waited outside. Từ nào chỉ nơi chốn?|outside|waited|Chúng tôi đợi ở ngoài. Outside cho biết nơi đợi, waited là hành động.
The idea seems practical to me. Từ nào mô tả ý tưởng?|practical|me|Ý tưởng có vẻ thiết thực. Practical đứng sau seems để nêu đặc điểm của idea.
They walked home together. Từ nào chỉ hướng đi?|home|together|Họ cùng đi bộ về nhà. Home chỉ đích đến, together chỉ cách đi cùng nhau.`,
`Please drive ___ on wet roads.|carefully|careful|Hãy lái xe cẩn thận khi đường ướt. Cần trạng từ bổ nghĩa cho drive.
That was a ___ decision.|wise|wisely|Đó là quyết định sáng suốt. Trước danh từ decision cần tính từ.
Her ___ surprised us.|kindness|kind|Lòng tốt của cô ấy làm chúng tôi bất ngờ. Sau her cần danh từ làm chủ ngữ.
The room looks ___.|comfortable|comfortably|Căn phòng trông thoải mái. Looks là động từ nối nên theo sau là tính từ.
The team worked ___.|hard|hardly|Cả đội làm việc chăm chỉ. Hard là chăm chỉ, hardly mang nghĩa hầu như không và thường đứng trước worked.
We need a quick ___.|reply|quickly|Chúng tôi cần lời hồi đáp nhanh. A quick cần một danh từ phía sau.
He answered the phone ___.|immediately|immediate|Anh ấy nghe máy ngay. Immediately mô tả thời điểm thực hiện hành động.
The children were unusually ___.|quiet|quietly|Bọn trẻ im lặng khác thường. Were nối chủ ngữ với tính từ quiet.
They arrived on a ___ morning.|foggy|fog|Họ đến vào một sáng có sương mù. Foggy là tính từ mô tả morning.
She plays the piano very ___.|well|good|Cô ấy chơi đàn rất hay. Well bổ nghĩa cho plays, good thường mô tả danh từ.
Your ___ means a lot to me.|support|supportive|Sự ủng hộ của bạn rất quan trọng với tôi. Cần danh từ đứng sau your.`,
`He ___ eat meat.|doesn't|don't|Anh ấy không ăn thịt. He đi với does, động từ eat giữ nguyên.
We ___ ready yet.|aren't|don't|Chúng tôi chưa sẵn sàng. Ready là tính từ nên phủ định trực tiếp are.
Mia didn't ___ the email.|send|sent|Mia đã không gửi thư. Did mang thì quá khứ nên không dùng sent.
I ___ seen that film yet.|haven't|didn't|Tôi chưa xem phim ấy. Seen là phân từ đi sau have trong hiện tại hoàn thành.
The shop ___ very busy today.|isn't|doesn't|Cửa hàng hôm nay không đông lắm. Busy là tính từ nên phủ định bằng isn't.
My parents ___ drive at night.|don't|doesn't|Cha mẹ tôi không lái xe ban đêm. Parents là chủ ngữ số nhiều.
He can't ___ today.|come|comes|Anh ấy không thể đến hôm nay. Sau can hoặc can't dùng nguyên mẫu.
___ touch the hot pan!|Don't|Doesn't|Đừng chạm vào chảo nóng. Câu mệnh lệnh phủ định bắt đầu bằng Don't.
She ___ listening to music now.|isn't|doesn't|Cô ấy hiện không nghe nhạc. Listening diễn tả hành động tiếp diễn cần be.
They ___ at home yesterday.|weren't|didn't|Hôm qua họ không ở nhà. Phủ định quá khứ của are là weren't.
It won't ___ long.|take|takes|Sẽ không lâu đâu. Won't là will not và theo sau là take.`,
`maps|/s/|/z/|Map kết thúc bằng /p/ vô thanh. Đuôi không rung và không tạo âm tiết mới.
keys|/z/|/s/|Key kết thúc bằng nguyên âm /iː/ hữu thanh nên khi thêm s vẫn rung.
buses|/ɪz/|/s/|Bus kết thúc bằng /s/. Thêm một âm tiết để tách hai âm xuýt.
dogs|/z/|/ɪz/|Dog kết thúc bằng /ɡ/ hữu thanh, không phải âm xuýt.
laughs|/s/|/z/|Gh trong laugh phát âm là /f/ vô thanh. Hãy dựa vào âm chứ không nhìn chữ h.
wishes|/ɪz/|/z/|Wish kết thúc bằng /ʃ/. Wishes có hai âm tiết.
plays|/z/|/s/|Play kết thúc bằng nguyên âm đôi /eɪ/ nên thêm /z/.
cats|/s/|/ɪz/|Cat kết thúc bằng /t/ vô thanh. Đọc liền /ts/ trong một âm tiết.
bridges|/ɪz/|/s/|Bridge kết thúc bằng /dʒ/. Cần thêm âm tiết /ɪz/.
rooms|/z/|/s/|Âm /m/ cuối room làm dây thanh rung nên đuôi đọc /z/.
likes|/s/|/z/|Chữ e cuối like không phát âm. Âm cuối thực là /k/ vô thanh.`,
`played|/d/|/t/|Play kết thúc bằng nguyên âm /eɪ/ nên thêm /d/ mà không thêm âm tiết.
wanted|/ɪd/|/d/|Want đã kết thúc bằng /t/ nên cần thêm một âm tiết.
looked|/t/|/ɪd/|Look kết thúc bằng /k/ vô thanh. Đọc liền /kt/.
called|/d/|/t/|Call có âm cuối /l/ hữu thanh nên đuôi đọc /d/.
visited|/ɪd/|/t/|Visit kết thúc bằng /t/. Visited có ba âm tiết.
kissed|/t/|/d/|Kiss có âm /s/ vô thanh, vì vậy kết thúc bằng cụm /st/.
cleaned|/d/|/ɪd/|Clean tận cùng bằng /n/, không phải /d/. Cleaned vẫn có một âm tiết.
stopped|/t/|/d/|Dù viết hai chữ p, stop vẫn kết thúc bằng một âm /p/ vô thanh.
decided|/ɪd/|/d/|Decide kết thúc bằng /d/ dù chữ cuối là e. Thêm /ɪd/ để tách hai âm.
watched|/t/|/ɪd/|Âm cuối /tʃ/ của watch là phụ âm vô thanh, khác /t/ đứng riêng.
lived|/d/|/t/|Live kết thúc bằng /v/ hữu thanh nên lived đọc liền với /d/.`,
`I ordered TEA, not coffee. Điều gì thay đổi?|Đồ uống|Người gọi|Hai đồ uống đối lập là trà và cà phê. Chủ ngữ I không đổi.
We fly on FRIDAY, not Thursday. Từ nhấn sửa gì?|Ngày đi|Phương tiện|Friday đối lập với Thursday. Cả hai đều là ngày, còn fly vẫn giữ nguyên.
Trong turn it off, âm nào nối với it?|/n/|/t/|Turn kết thúc bằng /n/. Nối âm cuối này sang nguyên âm đầu của it.
Trong an apple, phụ âm nào nối sang apple?|/n/|/p/|Âm cuối của an là /n/. Âm /p/ nằm bên trong apple.
SHE sent the parcel, not I. Thông tin được sửa là gì?|Người gửi|Món đồ|She đối lập với I, còn the parcel là vật được gửi trong cả hai trường hợp.
We need THREE tickets, not two. Người nói sửa gì?|Số lượng|Loại vé|Three và two đối lập về số lượng. Không có thông tin về hạng vé.
Trong take it, âm nào nối với it?|/k/|/e/|Chữ e cuối take không được đọc. Nối /k/ sang âm /ɪ/ đầu it.
I asked for a SMALL box. They sent a large one. Đối lập nào nổi bật?|Kích cỡ|Chất liệu|Small và large cùng mô tả kích cỡ chiếc hộp.
Cặp nào có phụ âm cuối nối sang nguyên âm đầu?|read aloud|read books|Read kết thúc bằng /d/. Aloud bắt đầu bằng nguyên âm còn books bắt đầu bằng /b/.
Khi record là danh từ trong a record, nhấn ở đâu?|Âm đầu|Âm sau|Danh từ REcord thường nhấn đầu. Động từ reCORD thường nhấn âm sau.
Trong to present a prize, present nhấn ở đâu?|Âm sau|Âm đầu|Sau to, present mang nghĩa trao tặng và là động từ. Danh từ món quà mới nhấn đầu.`,
`Trong I can swim, khi nói trung tính can thường đọc thế nào?|/kən/|/kæn/|Swim mang thông tin chính. Can đứng trước động từ và không được nhấn.
Trong Yes, we can, can thường đọc thế nào?|/kæn/|/kən/|Can đứng cuối câu đáp ngắn và mang trọng âm.
Trong a cup of tea, of thường có nguyên âm nào khi nói nhanh?|/ə/|/iː/|Of là từ nối giữa cup và tea, thường rút thành /əv/ hoặc /ə/.
Trong I want to go, to không nhấn thường đọc thế nào?|/tə/|/tuː/|Go bắt đầu bằng phụ âm. To thường rút gọn thành /tə/ ở đây.
Câu hỏi trung tính Where do you live? thường kết thúc thế nào?|Xuống giọng|Luôn lên giọng|Câu hỏi Wh tìm thông tin thường xuống giọng. Khi hỏi lại vì chưa nghe rõ có thể khác.
Người nói chưa chắc và hỏi You're coming, aren't you? Đuôi thường thế nào?|Lên giọng|Không phát âm đuôi|Lên giọng ở đuôi thể hiện người nói thực sự cần xác nhận.
Trong bread and butter, and khi không nhấn thường là gì?|/ən/|/iːn/|Hai danh từ được nhấn, còn and thường rút thành /ən/ hoặc /n/.
Trong the book, the không nhấn thường đọc thế nào?|/ðə/|/ðiː/|Book bắt đầu bằng phụ âm /b/. Dạng yếu thường là /ðə/.
Trong I CAN do it, người nói phản bác lời nghi ngờ. Can dùng dạng nào?|Dạng mạnh|Dạng yếu|Can được nhấn tương phản để khẳng định khả năng nên đọc /kæn/.
Trong danh sách tea, coffee and milk, giọng thường hạ ở đâu khi kết thúc?|milk|tea|Milk là mục cuối. Các mục trước thường lên giọng để báo danh sách còn tiếp.
Trong I bought a pen, a không nhấn thường là âm nào?|/ə/|/eɪ/|Mạo từ trước danh từ thường có âm yếu schwa. Dạng mạnh dùng khi cần nhấn.`,
`We ___ the last train yesterday.|caught|catched|Hôm qua chúng tôi đón kịp chuyến tàu cuối. Catch chuyển thành caught, không thêm ed.
She has ___ a new job.|found|find|Cô ấy đã tìm được việc mới. Sau has cần phân từ found của find.
I ___ him at the market last week.|saw|seen|Tôi gặp anh ấy tuần trước. Quá khứ đơn của see là saw, seen cần trợ động từ.
Have you ever ___ to Japan?|been|went|Bạn từng đến Nhật chưa? Have been to hỏi trải nghiệm. Went thuộc quá khứ đơn.
The glass ___ when it hit the floor.|broke|broken|Chiếc cốc vỡ khi chạm sàn. Broke là quá khứ đơn của break.
They had already ___ dinner.|eaten|ate|Họ đã ăn tối trước đó. Had cần phân từ eaten, không dùng ate.
He ___ me a postcard last month.|sent|sended|Anh ấy gửi tôi bưu thiếp tháng trước. Send đổi thành sent ở quá khứ.
Who has ___ my pen?|taken|took|Ai lấy bút của tôi rồi? Sau has cần phân từ taken.
We ___ home after the match.|drove|driven|Chúng tôi lái xe về sau trận đấu. Drove tự làm động từ chính ở quá khứ, driven cần trợ động từ.
The letter was ___ by hand.|written|wrote|Thư được viết tay. Bị động dùng was và phân từ written.
I ___ my umbrella on the bus yesterday.|left|leaved|Tôi để quên ô trên xe buýt hôm qua. Leave mang nghĩa để lại có quá khứ là left.`,
null, // Photographs and recordings from TOEIC papers 1 and 2.
`Could you send the contract today?|It's already in your inbox.|The printer is on your left.|Already cho biết đã gửi. Vị trí máy in không xác nhận việc gửi hợp đồng.
Who's picking up our visitor?|I think Daniel has the car keys.|At the arrivals gate.|Who hỏi người đón. Người giữ chìa khóa xe là manh mối, còn gate là địa điểm.
Why is the cafeteria closed?|They're replacing the ovens.|At half past seven.|Replacing the ovens giải thích lý do đóng cửa. Giờ giấc trả lời when.
Do we need to reserve a table?|It's usually packed on Fridays.|The table is made of oak.|Packed nghĩa là đông kín, ngầm khuyên đặt chỗ. Vật liệu của bàn không liên quan.
Where can I print my badge?|Try the kiosk by reception.|It's my first conference.|Try là lời chỉ dẫn. By reception cho biết vị trí máy in thẻ.
Can I borrow your laptop?|I'm using it for a presentation.|The top floor is locked.|Đang dùng máy để thuyết trình là lời từ chối gián tiếp. Top chỉ trùng âm.
How long will the repair take?|I'll have to ask the mechanic.|The garage is behind the bank.|Người nói cần hỏi thợ mới biết thời lượng. Đáp án kia chỉ nơi chốn.
Didn't you order more paper?|The supplier is out of stock.|It's a daily newspaper.|Out of stock giải thích vì sao chưa có giấy. Newspaper là báo, khác giấy văn phòng.
Should we take a taxi or walk?|The hotel is just across the street.|The driver paid in cash.|Khách sạn ở ngay bên kia đường nên có thể đi bộ. Không có câu hỏi về thanh toán.
When will the figures be ready?|We're still waiting for the sales team.|About forty dollars.|Still waiting giải thích chưa có kết quả. Forty dollars là số tiền.
Would you like me to check the slides?|A second pair of eyes would help.|I left my glasses at home last year.|A second pair of eyes nghĩa là thêm người xem giúp, nên đây là lời đồng ý.`,
`Our ten o'clock tour is full. I can fit you in at noon. That works for me.~When is the tour now?|12 pm|10 am|Full loại khung 10 giờ. That works for me xác nhận giờ trưa.
We planned to meet on Tuesday. Can we make it Thursday instead? Sure.~Which day is agreed?|Thursday|Tuesday|Instead giới thiệu ngày thay thế. Sure xác nhận thứ Năm.
Is the interview still online? Actually, please come to our office on King Street.~Where is the interview now?|At the office|Online|Actually sửa thông tin ban đầu. Come to our office yêu cầu đến trực tiếp.
The train leaves at eight. Let's meet at seven thirty to buy tickets.~When should they meet?|7:30|8:00|Eight là giờ tàu chạy. Meet at seven thirty là giờ hẹn sớm hơn nửa tiếng.
I moved the demo from Monday to Friday because the samples arrived late.~Why was the demo moved?|Late samples|A staff holiday|Because dẫn lý do. Samples arrived late nghĩa là mẫu đến muộn.
Could we start at three instead of two? Sorry, let's keep the original time.~When will they start?|2 pm|3 pm|Đề xuất ba giờ bị từ chối. Keep the original time nghĩa là giữ hai giờ.
Lunch is usually at noon. Today we're taking it an hour later.~When is lunch today?|1 pm|11 am|An hour later là cộng một giờ vào 12 giờ trưa, không trừ.
The morning flight was cancelled. I've booked us on the evening flight.~Which flight will they take?|Evening|Morning|Cancelled loại chuyến sáng. Booked cho biết chuyến tối đã được đặt.
Room four is free, but it's too small. Let's stay in room six.~Which room will they use?|Room 6|Room 4|Free chỉ còn trống. Too small khiến họ quyết định giữ phòng sáu.
We can deliver on the ninth, not the fifth as requested. That's fine.~What date is accepted?|The ninth|The fifth|The fifth là ngày khách yêu cầu. That's fine chấp nhận ngày mùng chín.
The workshop ends at four. Can you collect me fifteen minutes later? Of course.~What time is pickup?|4:15|3:45|Later chỉ lúc sau khi kết thúc. Cộng 15 phút vào bốn giờ.`,
`Please have your boarding passes ready as you approach gate twelve.|Air passengers|Airport cleaners|Boarding passes là thẻ lên máy bay do hành khách xuất trình.
Before returning your rental car, please fill the tank and remove your belongings.|Car renters|Factory staff|Returning your rental car cho biết người nghe đang thuê xe.
Please mute your microphones and type questions in the chat window.|Webinar participants|Radio listeners|Người nghe có thể tắt mic và gõ vào khung chat, đặc trưng của hội thảo trực tuyến.
Remember to scan each item before placing it in the customer's bag.|Cashiers|Customers|Người nghe quét hàng và cho vào túi của khách, nên là thu ngân.
Your annual membership includes access to the pool. Show your card to the lifeguard.|Club members|Lifeguards|Người nghe xuất trình thẻ cho nhân viên cứu hộ nên là hội viên.
Leave your manuscripts on my desk before you go out to cover today's events.|Reporters|Readers|Cover events là đi đưa tin. Manuscripts là bản thảo cần nộp.
Please remain seated until the train comes to a complete stop at Oxford.|Train passengers|Station vendors|Remain seated until the train stops chỉ người đang trên tàu.
Before your procedure, remove all jewellery and change into the gown provided.|Patients|Surgeons|Your procedure cùng yêu cầu thay áo bệnh nhân xác định người sắp được điều trị.
Place your finished exam papers face down and wait for permission to leave.|Candidates|Invigilators|Người nghe vừa làm bài và phải chờ được phép ra về, tức thí sinh.
Collect your name badges and set up your display before the exhibition opens.|Exhibitors|Visitors|Set up your display trước giờ mở cửa là việc của đơn vị trưng bày.
Please log the mileage after each delivery and return the van keys to dispatch.|Delivery drivers|Shop customers|Ghi số quãng đường và trả chìa khóa xe sau giao hàng là nhiệm vụ tài xế.`,
`All claims require written ___.|approval|approve|Mọi yêu cầu cần phê duyệt bằng văn bản. Written bổ nghĩa cho danh từ approval.
The software updates ___.|automatically|automatic|Phần mềm cập nhật tự động. Trạng từ chỉ cách cập nhật.
Please ___ your attendance by Friday.|confirm|confirmation|Vui lòng xác nhận tham dự trước thứ Sáu. Sau please dùng động từ nguyên mẫu.
The new layout is more ___.|efficient|efficiently|Bố trí mới hiệu quả hơn. Sau is more cần tính từ mô tả layout.
Our supplier has ___ the shipment.|delayed|delay|Nhà cung cấp đã hoãn lô hàng. Has đi với phân từ delayed.
Each invoice ___ a reference number.|needs|need|Mỗi hóa đơn cần mã tham chiếu. Each invoice là số ít.
The board is considering ___ a branch.|opening|to open|Hội đồng cân nhắc mở chi nhánh. Consider đi với V-ing.
Please respond as ___ as possible.|soon|sooner|Hãy trả lời sớm nhất có thể. As ... as dùng dạng gốc.
Access is limited to ___ staff.|authorised|authorise|Chỉ nhân viên được phép mới có quyền vào. Phân từ authorised bổ nghĩa cho staff.
The manager spoke ___ about the risks.|openly|open|Quản lý nói thẳng về rủi ro. Openly bổ nghĩa cho spoke.
We appreciate your ___ during the move.|patience|patient|Chúng tôi cảm ơn sự kiên nhẫn của bạn. Sau your cần danh từ patience.`,
`Demand has doubled. ___, we are hiring extra staff.|As a result|In contrast|Nhu cầu tăng dẫn đến tuyển thêm người. Không có sự tương phản.
We expected delays. ___, the train arrived early.|However|Therefore|Đến sớm trái với dự đoán chậm nên dùng however.
The room has a projector. ___, it offers free Wi-Fi.|In addition|Instead|Wi-Fi là tiện ích bổ sung, không thay thế máy chiếu.
Submit the form by noon. ___, your request may be delayed.|Otherwise|Similarly|Otherwise nêu hậu quả nếu không nộp đúng hạn.
Several colours are available. ___, the chair comes in navy and grey.|For example|Consequently|Hai màu cụ thể minh họa nhận định trước.
The old branch closes in June. ___ replacement opens in July.|Its|Their|Branch là số ít nên dùng its để chỉ cơ sở thay thế.
We received two proposals. ___ were over budget.|Both|Neither|Were là số nhiều. Both cho biết cả hai đều vượt ngân sách.
First, create an account. ___, verify your email address.|Next|By contrast|Xác nhận email là bước kế tiếp, không phải ý trái ngược.
The printer is offline. Please do not use ___ until further notice.|it|them|It thay cho một máy in vừa nêu.
The warranty covers parts. It does not, ___, cover labour.|however|therefore|Bảo hành phụ tùng nhưng không gồm công sửa. However đặt giữa hai dấu phẩy.
We are renovating the lobby. ___, guests can check in upstairs.|In the meantime|For instance|Khách làm thủ tục trên lầu trong thời gian thi công, nên dùng cụm chỉ thời gian tạm thời.`,
`Invoice: 4 chairs at $25 each. Email: One chair was returned for full credit. Balance?|$75|$100|Còn ba ghế phải trả. Nhân 3 với 25 được 75 đô la.
Invoice: $120 before discount. Email: We approved 10% off. Amount due?|$108|$110|Mười phần trăm của 120 là 12, không phải 10 đô. Trừ 12 còn 108.
Invoice: Payment due 8 May. Email: We extended the deadline by one week. New deadline?|15 May|1 May|Extended nghĩa là lùi hạn về sau. Cộng 7 ngày vào 8 tháng Năm.
Invoice: Express $18, standard $6. Email: Switch to standard. How much is saved?|$12|$6|Câu hỏi hỏi khoản tiết kiệm. Lấy 18 trừ 6, không chọn phí mới.
Invoice: 12 cartons. Email: Only nine arrived. How many are missing?|3|9|Chín là số đã nhận. Số thiếu bằng 12 trừ 9.
Invoice: $50 plus $5 delivery. Email: The price already includes tax. Total?|$55|$50|Đã gồm thuế nhưng vẫn cộng phí giao hàng năm đô.
Invoice: Room 12. Email: Please deliver to Room 21 instead. Destination?|Room 21|Room 12|Instead cho biết yêu cầu trong email thay thế thông tin ban đầu.
Invoice: $400. Email: We received your $150 deposit. Outstanding balance?|$250|$150|Outstanding là còn nợ. Lấy tổng trừ tiền đặt cọc đã nhận.
Invoice: 5 boxes at $8 each. Email: Add two more at the same rate. New total?|$56|$40|Có bảy hộp sau yêu cầu bổ sung. Bảy nhân tám là 56.
Invoice: Pay by cheque. Email: Please use bank transfer instead. Payment method?|Bank transfer|Cheque|Yêu cầu mới đổi từ séc sang chuyển khoản.
Invoice: $90 for three equal sessions. Email: We cancelled one without charge. Amount due?|$60|$30|Mỗi buổi giá 30 đô. Hai buổi còn lại cần thanh toán 60 đô.`,
`20 minutes for 20 questions. Seconds per question?|60|20|20 phút bằng 1.200 giây. Chia đều 20 câu được một phút mỗi câu.
15 minutes for 10 questions. Seconds per question?|90|150|15 nhân 60 rồi chia 10 bằng 90 giây.
You have 12 minutes and reserve 2 for review. How many minutes remain for reading?|10|14|Thời gian kiểm tra phải trừ khỏi 12 phút còn lại.
Eight questions remain in four minutes. Seconds each?|30|120|Bốn phút bằng 240 giây. Chia tám được 30 giây.
Three passages take five minutes each. Total time?|15 minutes|8 minutes|Mỗi bài đều mất năm phút nên nhân ba, không cộng ba.
You start at 9:42 and finish at 9:55. Minutes spent?|13|17|Cùng một giờ nên lấy 55 trừ 42.
You have 25 minutes for five sets. Average minutes per set?|5|4|Lấy tổng thời gian chia số bộ, 25 chia 5 bằng 5.
You spent 7 of 18 minutes. How much time remains?|11 minutes|25 minutes|Spent là đã dùng. Còn lại 18 trừ 7.
At 75 seconds per question, how long do four take?|5 minutes|4 minutes|75 nhân 4 bằng 300 giây, tức năm phút.
You have 16 minutes for 12 questions. Seconds per question?|80|75|16 phút bằng 960 giây. Chia 12 được 80 giây.
With ten minutes left, two are for review. Seconds per question for eight items?|60|75|Chỉ còn tám phút để làm tám câu sau khi dành hai phút kiểm tra.`,
`Go past the bank and turn right at the bakery.~Where do you turn?|At the bakery|At the bank|Past yêu cầu đi qua ngân hàng. At xác định chỗ rẽ là tiệm bánh.
The stairs are opposite the ticket office.~Where are the stairs?|Across from the ticket office|Inside the ticket office|Opposite là đối diện, không nằm bên trong phòng vé.
Face north. Turn left at the gate.~Which way are you facing now?|West|East|Đứng quay mặt về bắc thì phía tay trái là tây.
The lift is between the café and the shop.~What lies between the two businesses?|The lift|The exit|Between đặt thang máy ở giữa quán và cửa hàng.
Walk straight through the garden. The pond is on your right.~Which side is the pond on?|Right|Left|Straight nói hướng đi. On your right xác định hồ ở bên phải.
Take the second turning on the left after the bridge.~Which left turn should you take?|The second|The first|Sau cầu cần bỏ qua lối trái thứ nhất rồi rẽ ở lối thứ hai.
The gallery is next to the theatre, not behind it.~Where is the gallery?|Beside the theatre|Behind the theatre|Next to đồng nghĩa với beside. Not phủ định phía sau.
Enter through the south gate and head north to the library.~Which gate do you use?|South|North|South là cổng vào. North là hướng di chuyển sau đó.
Cross the square and stop just before the fountain.~Do you pass the fountain?|No|Yes|Just before là ngay trước đài phun nước nên chưa đi qua.
The toilets used to be upstairs. They're now near the main entrance.~Where are they now?|Near the entrance|Upstairs|Used to là thông tin cũ. Now mới chỉ nơi hiện tại.
Follow the path until it splits. Take the branch on your right.~What do you do at the fork?|Turn right|Turn left|Fork tương ứng với nơi đường tách nhánh. Right là nhánh cần chọn.`,
`The surname is Bell. B, E, L, L.~Surname?|Bell|Bel|Hai chữ L ở cuối. Không được bỏ chữ lặp khi ghi họ.
I said fifteen, not fifty, pounds.~Fee?|£15|£50|Not phủ định fifty. Fifteen là mười lăm.
The booking is for May the ninth. Sorry, May the nineteenth.~Date?|19 May|9 May|Sorry báo hiệu sửa lại. Nineteenth là ngày 19.
My postcode starts with B, S, four.~First three characters?|BS4|SB4|Giữ nguyên thứ tự B rồi S rồi chữ số bốn.
The class starts at a quarter past six.~Start time?|6:15|5:45|Past là sau giờ đã nêu. A quarter bằng 15 phút.
Write the street name as H, I, double L.~Street name?|Hill|Hil|Double L nghĩa là viết chữ L hai lần sau H và I.
We have sixteen adults and six children.~Adults only?|16|22|Chỉ điền người lớn. Hai mươi hai là tổng cả trẻ em.
His first name is Sean, spelled S, E, A, N.~First name?|Sean|Shawn|Hai tên có thể đồng âm. Dựa vào cách đánh vần kết thúc bằng A N.
The code ends in double seven, zero.~Final three digits?|770|700|Double chỉ áp dụng cho seven. Zero xuất hiện một lần.
The room is on the fourth floor, number four twelve.~Room number?|412|4|Fourth là tầng. Four twelve là mã phòng 412.
The session was two hours. It's now ninety minutes.~Current duration in minutes?|90|120|Was chỉ thời lượng cũ. Now cho biết buổi học đã rút còn 90 phút.`,
`You need the exact cost of a ticket. What should you scan for?|Currency symbols and prices|The author's biography|Ký hiệu tiền tệ giúp định vị giá nhanh. Sau đó kiểm tra loại vé.
Which heading is most likely to contain an opening date?|History of the centre|Safety guidelines|Lịch sử thường nêu thời điểm thành lập. Quy định an toàn chủ yếu nêu cách sử dụng.
To grasp the overall argument quickly, start with…|The introduction and topic sentences|Every number in the appendix|Đọc lướt ý chính qua mở bài và câu chủ đề trước khi kiểm tra chi tiết.
You need the name of a scientist. Look first for…|Capitalised surnames|Units of measurement|Tên riêng thường viết hoa. Đơn vị chỉ giúp tìm số đo.
The question asks about a decline. Which phrase is a useful match?|fell sharply|held steady|Fell sharply diễn đạt giảm mạnh. Held steady nghĩa là giữ nguyên.
Where would you look for the number of participants?|Methods and sample|References|Mục phương pháp thường mô tả mẫu. Tài liệu tham khảo liệt kê nguồn.
A question mentions a ban. Which wording should you look for?|was prohibited|was encouraged|Prohibited là bị cấm, trong khi encouraged là được khuyến khích.
You have found the keyword. What next?|Read the surrounding sentences|Copy the first word after it|Đọc ngữ cảnh để kiểm tra phủ định và quan hệ giữa các thông tin.
To identify a paragraph's main idea, which evidence is stronger?|A claim developed throughout|An isolated example|Ý chính được nhiều câu giải thích. Một ví dụ chỉ hỗ trợ một phần.
The question asks why sales rose. Which cue helps?|due to|in alphabetical order|Due to mở đầu nguyên nhân, phù hợp câu hỏi why.
For a comparison between two regions, scan for…|Both place names and contrast markers|Only the first year mentioned|Tìm cả hai địa danh và dấu hiệu đối chiếu như whereas để tránh nhầm đối tượng.`,
`The pool closes at six. Statement: It closes at seven.|False|Not Given|Hai giờ đóng cửa mâu thuẫn trực tiếp. Đề đã cho giờ cụ thể.
Ten staff attended. Statement: All were managers.|Not Given|False|Số người có mặt không cho biết chức vụ. Không có dữ kiện để bác bỏ.
No tickets were sold online. Statement: Some were sold online.|False|Not Given|No phủ định toàn bộ nên mâu thuẫn với some.
The bus is electric. Statement: It was built locally.|Not Given|True|Nguồn năng lượng không cho biết nơi sản xuất.
The lake is deeper than the pond. Statement: The pond is shallower.|True|False|Đảo đối tượng và đổi deeper thành shallower giữ nguyên quan hệ.
Only adults may enter. Statement: Children may enter.|False|Not Given|Only adults loại trừ trẻ em một cách rõ ràng.
The park opened in 2010. Statement: Construction took two years.|Not Given|False|Biết năm mở cửa nhưng không biết khi nào bắt đầu xây.
All samples were frozen. Statement: Some samples were left unfrozen.|False|True|All được đông lạnh loại trừ trường hợp còn mẫu chưa đông lạnh.
The fee includes lunch. Statement: Lunch costs extra.|False|Not Given|Includes nghĩa là đã bao gồm nên không phải trả thêm cho bữa trưa.
Most visitors arrived by train. Statement: More than half came by rail.|True|Not Given|Most là hơn một nửa. By rail diễn đạt lại by train.
The town has two schools. Statement: Both teach French.|Not Given|False|Số trường không nói lên môn ngoại ngữ được dạy.`,
`Sales rose from 40 to 60. Relative increase?|50%|20%|Tăng 20 trên nền 40. Chia 20 cho 40 được 50%.
The rate fell from 12% to 9%. Drop in percentage points?|3|25|Lấy 12 trừ 9 được ba điểm phần trăm. 25% là mức giảm tương đối.
Output doubled from 30 units. Final output?|60 units|90 units|Doubled nghĩa là gấp đôi. Gấp ba mới là 90.
Figures were 8, 13, 7. Which description fits?|They peaked at 13.|They rose steadily.|13 là đỉnh vì sau đó giảm còn 7. Không thể nói tăng đều.
A stayed at 15 for five years. Best verb?|remained stable|fluctuated|Giữ nguyên cùng mức là ổn định. Fluctuate cần có thay đổi.
A rose from 5 to 10 while B fell from 10 to 5. Overview?|They moved in opposite directions.|Both increased.|Một nhóm tăng, nhóm kia giảm. Overview cần khái quát cả hai.
The chart shows 2.1 million people. Which figure matches?|2,100,000|210,000|Một triệu có sáu số không. Nhân 2,1 với một triệu được 2.100.000.
The share is 24.8%. Best approximation?|Just under a quarter|Nearly a third|Một phần tư là 25%, chỉ cao hơn 0,2 điểm phần trăm.
A line varies between 30 and 35. Which verb fits?|fluctuates|disappears|Dao động trong khoảng hẹp không đồng nghĩa với biến mất.
A reached 80 from 50. Complete: It increased ___ 30.|by|to|By chỉ mức tăng 30. To chỉ giá trị cuối là 80.
A table compares countries in one year. Best approach?|Compare categories|Invent a time trend|Một năm không đủ để kết luận xu hướng theo thời gian.`,
`A car park now occupies the former garden. What changed?|The garden was replaced by parking.|The car park became a garden.|Former garden là khu vườn cũ. Hiện tại là bãi đỗ xe.
The river runs along the eastern edge. Which side is it on a north-up map?|Right|Left|Khi phía bắc ở trên, phía đông nằm bên phải.
The process starts with washing and ends with packing. Final stage?|Packaging|Cleaning|Ends with xác định công đoạn cuối, không phải bước rửa đầu tiên.
Which sentence reports only visible evidence?|A cycle path was added.|Cyclists were delighted.|Bản đồ cho thấy đường mới, không đo được cảm xúc người đi xe.
The school stayed in the same place. Best phrase?|remained in its original location|was relocated|Stayed in the same place tương đương giữ nguyên vị trí. Relocated là di dời.
The diagram does not identify the operator. Complete: The beans ___ dried.|are|is|Beans là số nhiều. Bị động hiện tại dùng are dried khi tác nhân không quan trọng.
A bridge connects the banks. Which statement fits?|It links the two sides.|It divides the town into islands.|Connects đồng nghĩa với links. Không có dữ kiện về đảo.
The factory expanded northwards. What changed?|Its area grew toward the north.|It closed permanently.|Expanded chỉ mở rộng. Northwards cho biết hướng.
Grinding comes after roasting. Which happens first?|Roasting|Grinding|After đặt grinding sau bước rang dù xuất hiện trước trong câu.
The cycle returns to its starting point. Best overview?|The process repeats.|The process ends permanently.|Mũi tên quay về bước đầu biểu thị chu kỳ lặp.
Two small shops became one supermarket. Which verb captures the change?|were combined|were separated|Hai đơn vị trở thành một là hợp lại, không phải tách ra.`,
`To what extent do you agree? What is essential?|A clear degree of agreement|A list of unrelated facts|Extent yêu cầu mức độ đồng ý. Có thể đồng ý một phần nếu lý giải nhất quán.
What are the causes and solutions? What must be addressed?|Both causes and measures|Only consequences|Đề hỏi nguyên nhân và giải pháp. Hệ quả không thay thế được hai phần.
Do the benefits outweigh the drawbacks? What must you do?|Weigh both sides and decide|Only list benefits|Outweigh đòi hỏi so sánh mức độ quan trọng và kết luận bên nào lớn hơn.
Why is this happening? Is it positive? How many tasks?|Two|One|Cần giải thích nguyên nhân rồi đánh giá xu hướng.
Discuss both views. What should each side receive?|An explanation and support|Only a heading|Discuss yêu cầu lập luận và dẫn chứng cho mỗi quan điểm.
Which introduction states a position?|I favour free public transport because it improves access.|Transport is a common topic.|I favour nêu rõ lập trường và lý do. Câu còn lại chỉ giới thiệu chủ đề.
A paragraph argues that parks improve health. Best support?|Walking paths encourage daily exercise.|Parks have different names.|Đi bộ hằng ngày giải thích cơ chế cải thiện sức khỏe. Tên công viên không hỗ trợ luận điểm.
Which claim avoids overgeneralisation?|Remote work can reduce commuting.|Remote work solves every problem.|Can giới hạn phạm vi kết luận. Every problem là khẳng định tuyệt đối khó chứng minh.
A prompt asks for problems and solutions. Best pairing?|Traffic jams and better bus services|Traffic jams and air pollution|Xe buýt tốt hơn là một biện pháp. Ô nhiễm là vấn đề thứ hai.
Which conclusion fits an essay supporting libraries?|Libraries therefore deserve continued funding.|A new topic is space travel.|Kết luận cần nối lại lập trường, không đưa chủ đề mới.
The question concerns children under ten. Which evidence is more relevant?|A study of primary pupils aged seven|A survey of retired workers|Nhóm bảy tuổi nằm trong phạm vi đề. Người nghỉ hưu không đại diện cho trẻ nhỏ.`,
`Do you cook often? Which answer develops the idea?|Most evenings, because I enjoy trying new recipes.|Yes.|Part 1 nên thêm lý do ngắn để thể hiện khả năng diễn đạt.
Describe a memorable trip. Best opening?|Last spring I took a night train to Hue.|Travel is a global industry.|Part 2 yêu cầu trải nghiệm cụ thể. Câu đầu đặt thời gian và địa điểm.
How has shopping changed? Best comparison?|People now order online more often than they used to.|I bought socks yesterday.|Now và used to tạo đối chiếu hiện tại với quá khứ.
Why do cities need parks? Best explanation?|They give residents space to exercise.|My bag is green.|Không gian vận động giải thích lợi ích của công viên với cư dân.
Which phrase buys natural thinking time?|Let me think for a moment.|I refuse to answer.|Câu đầu báo hiệu cần suy nghĩ, không từ chối câu hỏi.
What did you learn from the experience? Best reply?|I learned to plan ahead after missing my train.|It was on Tuesday.|Learned to plan ahead nêu bài học và tình huống. Tuesday chỉ thời điểm.
Which answer gives a balanced prediction?|Cars may become cleaner, but costs could stay high.|All cars will disappear tomorrow.|May và could cho phép dự đoán có điều kiện và nêu giới hạn.
Do you prefer tea or coffee? Best direct start?|Coffee, especially in the morning.|Drinks are liquids.|Nêu lựa chọn ngay rồi thêm hoàn cảnh. Định nghĩa đồ uống không trả lời sở thích.
Which follow-up asks about a wider social effect?|How does remote work affect local shops?|What colour is your desk?|Tác động lên cửa hàng là vấn đề cộng đồng phù hợp Part 3.
How can you clarify a point?|What I mean is that the fares are too high.|That ends my answer.|What I mean is giúp diễn đạt lại ý, khác với báo kết thúc.
Which detail makes a story more vivid?|The platform was empty except for a sleeping dog.|It was a place.|Hình ảnh cụ thể giúp người nghe hình dung bối cảnh thay vì chỉ biết đó là một nơi.`
]

function pathQuestions(index){
 const [course,body,note,p,a,b,e]=upgrade.lessons[index]
 const skill=index<5?'Ngữ pháp':index<9?'Phát âm':index===9?'Ngữ pháp':index<14||index===18||index===19?'Nghe':index===14?'Ngữ pháp':index===25?'Nói':index>=22?'Viết':'Đọc hiểu'
 const item={course,body,p,a,o:desk.shuffle([a,b]),e,skill}
 if(index===10){
  const photos=tests.slice(0,2).flatMap((t,i)=>t.sections[0].blocks.slice(0,6).map((block,j)=>{
   const q=block.qs[0],answer=letters[q.o.indexOf(q.a)]
   return {course,skill,body:'TOEIC · Đề '+(i+1)+' · Câu '+(j+1),photoPath:block.scene,
    track:'audio/photo-'+(block.recording||i+'-'+j)+'.mp3',p:'Nghe bốn mô tả. Chọn câu khớp với ảnh.',a:answer,o:['A','B','C','D'],
    e:answer+'. '+q.a+' — '+q.e,script:block.audio}
  }))
  return [item,...photos.slice(0,11)]
 }
 return [item,...pathExtras[index].split('\n').map(line=>{
  const [raw,a,b,e]=line.split('|')
  let [p,question]=raw.split('~'),listen=''
  if([11,12,13,18,19].includes(index)){
   listen=p
   p=question||(index===11?'Which response fits best?':'Who is the speaker addressing?')
  }
  if(index<2)p+=(index?' Tân ngữ là gì?':' Động từ là gì?')
  if(index===5||index===6)p+=' · Đuôi được phát âm thế nào?'
  return {course,skill,body,p,a,o:desk.shuffle([a,b]),e,listen}
 })]
}

function pathMenu(path){
 if(!path)return ''
 const {c,i}=path,list=upgrade.lessons.filter(x=>x[0]===c)
 return '<div class="pathControls"><select aria-label="Đổi kỹ năng" onchange="upgrade.drill('+c+',+this.value)">'+list.map((x,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+(k+1)+'. '+safe(x[1])+'</option>').join('')+'<option value="-1" '+(i===-1?'selected':'')+'>Ôn cả chặng</option></select>'+
 (i<0?'':'<button onclick="upgrade.drill('+c+','+((i+list.length-1)%list.length)+')">← Kỹ năng trước</button><button onclick="upgrade.drill('+c+','+((i+1)%list.length)+')">'+(i===list.length-1?'Kỹ năng đầu':'Kỹ năng tiếp')+' →</button>')+'</div>'
}
upgrade.lessons=[
 [0,'Nhận diện S và V','Chủ ngữ S cho biết ai hoặc cái gì. Động từ V diễn tả hành động hoặc trạng thái. The bus stopped là một câu hoàn chỉnh.','In “The little boy laughed”, which word is the verb?','laughed','boy','Boy là danh từ trung tâm của chủ ngữ. Laughed là hành động cười ở quá khứ.'],
 [0,'Thêm tân ngữ O','Trong I lost my keys, my keys trả lời cho câu hỏi mất cái gì. Đặt cả cụm sau động từ.','Which sentence tells us what Linh borrowed?','Linh borrowed a ladder.','Linh borrowed yesterday.','A ladder là vật được mượn. Yesterday chỉ thời gian.'],
 [0,'Bổ ngữ C và trạng ngữ A','C mô tả chủ ngữ sau be, seem, become. A bổ sung thời gian, nơi chốn hoặc cách thức.','The soup smells good today. Which word describes the soup?','good','today','Smells là động từ nối ở đây. Good tả mùi của món súp, today cho biết thời gian.'],
 [0,'Danh từ, tính từ và trạng từ','Tính từ thường bổ nghĩa cho danh từ. Trạng từ có thể mô tả cách thực hiện hành động.','The nurse spoke ___ so the baby could sleep.','quietly','quiet','Spoke cần trạng từ chỉ cách nói. Có thể dùng tính từ trong a quiet voice.'],
 [0,'Ghép câu phủ định','Ở hiện tại đơn, dùng does not với he, she, it rồi đưa động từ chính về nguyên mẫu.','My sister ___ coffee after lunch.',"doesn’t drink","doesn’t drinks",'Does đã mang dấu hiệu ngôi thứ ba nên không thêm s vào drink.'],
 [0,'Đuôi -s và -es','Dựa vào âm cuối. Sau /s z ʃ ʒ tʃ dʒ/ đọc /ɪz/, sau /p t k f θ/ đọc /s/, còn lại đọc /z/.','Which word ends in /ɪz/?','watches','books','Watch kết thúc bằng /tʃ/. Book kết thúc bằng /k/ nên books có âm /s/.'],
 [0,'Đuôi -ed','Sau âm /t/ hoặc /d/ đọc /ɪd/. Sau phụ âm vô thanh khác đọc /t/. Các trường hợp còn lại đọc /d/ với động từ có quy tắc.','Which verb has an extra syllable in the past tense?','needed','washed','Need kết thúc bằng /d/ nên needed có hai âm tiết. Washed kết thúc bằng /ʃt/.'],
 [0,'Trọng âm và nối âm','Nhấn từ mang thông tin mới. Khi nói pick it up, nối phụ âm cuối với nguyên âm ở từ sau.','“I said FIFTEEN, not fifty.” What is being corrected?','The number','The speaker','Người nói đối chiếu hai số. Nhấn mạnh âm cuối của fifteen giúp phân biệt với fifty.'],
 [0,'Âm yếu và ngữ điệu','Can thường đọc nhẹ /kən/ trước động từ chính. Khi đứng cuối câu hoặc được nhấn mạnh, dùng /kæn/. Câu hỏi có hoặc không thường lên giọng.','Which can is likely to be stressed?','Yes, I can.','I can meet you at six.','Ở câu trả lời ngắn, can đứng cuối và là thông tin chính. Trong câu hẹn, six thường được nhấn.'],
 [0,'Động từ bất quy tắc','go /ɡəʊ/ – went /went/ – gone /ɡɒn/. take /teɪk/ – took /tʊk/ – taken /ˈteɪkən/. Sau have dùng phân từ ba.','Someone has ___ my seat.','taken','took','Has taken là hiện tại hoàn thành. Took có thể dùng độc lập trong Someone took my seat yesterday.'],
 [1,'Part 1 · Hành động và trạng thái','Đừng chọn câu chỉ vì có tên vật trong ảnh. Kiểm tra ai đang làm gì và hành động đã xong chưa.','A photo shows empty chairs neatly lined up. Nobody is present. Which description fits?','The chairs are arranged in rows.','A man is arranging the chairs.','Are arranged mô tả kết quả nhìn thấy. Is arranging đòi hỏi có người đang xếp ghế.'],
 [1,'Part 2 · Phản hồi gián tiếp','Lời đáp có thể giải thích lý do hoặc đề nghị phương án thay thế. Cảnh giác với từ đồng âm.','Could you cover my shift on Friday?','I’m out of town until Sunday.','It’s on the front cover.','Out of town là cách từ chối gián tiếp. Front cover nói về bìa sách.'],
 [1,'Part 3 · Đổi lịch','Ghi riêng kế hoạch ban đầu và quyết định cuối. Đặc biệt chú ý instead và actually.','“I booked Room B.” “The projector there is broken. Let’s use D instead.” Where will they meet?','Room D','Room B','Room B là phòng đã đặt. Instead báo hiệu thay đổi sang D do hỏng máy chiếu.'],
 [1,'Part 4 · Người nghe','Tìm việc người nghe được yêu cầu thực hiện để suy ra đối tượng của thông báo.','“Please return your keys to reception by noon and collect any stored luggage.” Who is addressed?','Hotel guests','Reception staff','Người nhận trả chìa khóa và lấy hành lý. Nhân viên lễ tân là người tiếp nhận.'],
 [1,'Part 5 · Vị trí từ','Xác định chỗ trống có cần danh từ làm chủ ngữ, trạng từ bổ nghĩa hay tính từ đứng trước danh từ.','The revised policy applies ___ to seasonal staff.','equally','equal','Equally bổ nghĩa cho applies. Equal là tính từ, chẳng hạn equal pay.'],
 [1,'Part 6 · Liên kết đoạn','Đọc cả câu sau chỗ trống. Đối chiếu quan hệ nguyên nhân, kết quả và tương phản.','The lift is under repair. ___, visitors should use the east stairs.','Therefore','Nevertheless','Dùng cầu thang là hệ quả trực tiếp của việc sửa thang máy. Nevertheless diễn tả sự trái ngược.'],
 [1,'Part 7 · Đối chiếu hóa đơn và email','Đối chiếu mã hàng, số lượng và ngày tháng giữa các tài liệu. Tìm cách diễn đạt lại như waive a fee và at no charge.','Invoice: delivery $12. Email: We have waived delivery for your order. How much is shipping now?','$0','$12','Waive nghĩa là miễn khoản phí. Email cập nhật khoản 12 đô trên hóa đơn.'],
 [1,'Part 7 · Phân bổ thời gian','Thử dành 10 phút cho Part 5, 10 phút cho Part 6 và 55 phút cho Part 7. Điều chỉnh theo số câu đúng từng phần.','With 36 minutes left for 24 questions, what is the average time available per question?','90 seconds','60 seconds','36 × 60 chia 24 bằng 90 giây, gồm cả thời gian đọc tài liệu.'],
 [2,'Listening · Bản đồ','Đánh dấu điểm xuất phát và hướng nhìn. Phân biệt go past với turn at.','Walk past the café and take the next left. Should you turn at the café?','No','Yes','Past yêu cầu đi qua quán rồi mới rẽ ở lối kế tiếp.'],
 [2,'Listening · Bảng và đánh vần','Dự đoán loại dữ liệu theo tiêu đề cột. Nếu người nói sửa thông tin, ghi phiên bản cuối.','“It’s Green, with an e at the end. G-R-E-E-N-E.” What surname should you enter?','Greene','Green','Chuỗi chữ cái có e cuối. Chỉ điền họ vào cột surname.'],
 [2,'Reading · Skimming và scanning','Đọc lướt để xác định ý chính. Quét tên riêng, số liệu và từ đồng nghĩa khi cần tìm chi tiết.','Which strategy helps you locate the year a railway opened?','Scan for dates and opening events.','Read only the conclusion.','Năm có thể được nêu cùng began operating, không nhất thiết dùng opened.'],
 [2,'Reading · False và Not Given','False cần bằng chứng phủ định. Thiếu dữ kiện để kết luận thì chọn Not Given.','“The trial enrolled 60 adults.” Statement: Most participants were over 50.','Not Given','False','Adults không xác định bao nhiêu người trên 50 tuổi. Không có số liệu để phủ định từ most.'],
 [2,'Writing Task 1 · Biểu đồ','Với đường, cột, tròn và bảng, tóm tắt xu hướng hoặc chênh lệch chính rồi nhóm số liệu. Phân biệt phần trăm với điểm phần trăm.','The share rose from 20% to 30%. How large was the increase in percentage points?','10','50','30 trừ 20 là 10 điểm phần trăm. So với mức đầu, mức tăng tương đối là 50%.'],
 [2,'Writing Task 1 · Bản đồ và quy trình','Bản đồ cần vị trí và thay đổi theo thời gian. Quy trình cần trình tự, đầu vào và sản phẩm cuối. Dùng bị động khi tác nhân không quan trọng.','Which sentence describes a change on a map without speculation?','A footbridge replaced the ferry crossing.','Residents probably disliked the ferry.','Replaced tả thay đổi quan sát được. Không thể suy ra thái độ cư dân từ bản đồ.'],
 [2,'Writing Task 2 · Phân tích yêu cầu','Xác định đề yêu cầu nêu quan điểm, thảo luận hai phía, cân nhắc lợi hại, nêu vấn đề và giải pháp hay trả lời hai câu hỏi riêng.','“Discuss both views and give your own opinion.” What must the essay include?','Both positions and a clear judgement','Only the stronger position','Discuss both views yêu cầu giải thích cả hai lập trường. Give your own opinion yêu cầu kết luận riêng.'],
 [2,'Speaking · Từ trải nghiệm đến lập luận','Part 1 trả lời trực tiếp và thêm chi tiết. Part 2 kể một trải nghiệm theo trình tự. Part 3 mở rộng sang nguyên nhân, tác động hoặc so sánh.','Which follow-up moves from a childhood memory to social analysis?','How has city planning affected where children play?','What colour was your first bike?','Câu về quy hoạch yêu cầu giải thích tác động ở cấp xã hội. Màu xe chỉ là chi tiết cá nhân.']
]

upgrade.verbs=[
 ['be','was / were','been','thì, là, ở','biː','wɒz / wɜː','biːn'],
 ['begin','began','begun','bắt đầu','bɪˈɡɪn','bɪˈɡæn','bɪˈɡʌn'],
 ['break','broke','broken','làm vỡ','breɪk','brəʊk','ˈbrəʊkən'],
 ['bring','brought','brought','mang đến','brɪŋ','brɔːt','brɔːt'],
 ['buy','bought','bought','mua','baɪ','bɔːt','bɔːt'],
 ['catch','caught','caught','bắt, đón','kætʃ','kɔːt','kɔːt'],
 ['choose','chose','chosen','chọn','tʃuːz','tʃəʊz','ˈtʃəʊzən'],
 ['come','came','come','đến','kʌm','keɪm','kʌm'],
 ['do','did','done','làm','duː','dɪd','dʌn'],
 ['drink','drank','drunk','uống','drɪŋk','dræŋk','drʌŋk'],
 ['drive','drove','driven','lái xe','draɪv','drəʊv','ˈdrɪvən'],
 ['eat','ate','eaten','ăn','iːt','eɪt','ˈiːtən'],
 ['fall','fell','fallen','rơi, ngã','fɔːl','fel','ˈfɔːlən'],
 ['feel','felt','felt','cảm thấy','fiːl','felt','felt'],
 ['find','found','found','tìm thấy','faɪnd','faʊnd','faʊnd'],
 ['fly','flew','flown','bay','flaɪ','fluː','fləʊn'],
 ['forget','forgot','forgotten','quên','fəˈɡet','fəˈɡɒt','fəˈɡɒtən'],
 ['give','gave','given','đưa, tặng','ɡɪv','ɡeɪv','ˈɡɪvən'],
 ['go','went','gone','đi','ɡəʊ','went','ɡɒn'],
 ['have','had','had','có','hæv','hæd','hæd'],
 ['hear','heard','heard','nghe thấy','hɪə','hɜːd','hɜːd'],
 ['keep','kept','kept','giữ','kiːp','kept','kept'],
 ['know','knew','known','biết','nəʊ','njuː','nəʊn'],
 ['leave','left','left','rời đi','liːv','left','left'],
 ['lose','lost','lost','làm mất','luːz','lɒst','lɒst'],
 ['make','made','made','tạo ra','meɪk','meɪd','meɪd'],
 ['meet','met','met','gặp','miːt','met','met'],
 ['pay','paid','paid','trả tiền','peɪ','peɪd','peɪd'],
 ['run','ran','run','chạy','rʌn','ræn','rʌn'],
 ['say','said','said','nói','seɪ','sed','sed'],
 ['see','saw','seen','nhìn thấy','siː','sɔː','siːn'],
 ['send','sent','sent','gửi','send','sent','sent'],
 ['sing','sang','sung','hát','sɪŋ','sæŋ','sʌŋ'],
 ['sleep','slept','slept','ngủ','sliːp','slept','slept'],
 ['speak','spoke','spoken','nói','spiːk','spəʊk','ˈspəʊkən'],
 ['swim','swam','swum','bơi','swɪm','swæm','swʌm'],
 ['take','took','taken','lấy','teɪk','tʊk','ˈteɪkən'],
 ['teach','taught','taught','dạy','tiːtʃ','tɔːt','tɔːt'],
 ['think','thought','thought','nghĩ','θɪŋk','θɔːt','θɔːt'],
 ['write','wrote','written','viết','raɪt','rəʊt','ˈrɪtən']
]
upgrade.verbPage=function(){
 desk.modal('40 động từ bất quy tắc','<p>Nguyên mẫu → quá khứ → phân từ ba. IPA Anh–Anh. Chạm từng dạng để nghe bằng giọng trên thiết bị.</p><div class="filters"><button onclick="upgrade.verbQuiz(1)">Luyện quá khứ</button><button onclick="upgrade.verbQuiz(2)">Luyện phân từ</button></div>'+
 this.verbs.map((r,i)=>'<section class="panel"><b>'+r[3]+'</b><div class="filters">'+r.slice(0,3).map((x,k)=>'<button onclick="speak(upgrade.verbs['+i+']['+k+'].replace(\' / \',\', \'))">'+x+'<small>/'+r[k+4]+'/</small></button>').join('')+'</div></section>').join(''))
}
upgrade.verbQuiz=function(k){
 const name=k===1?'Quá khứ đơn':'Phân từ ba'
 desk.quiz(desk.shuffle(this.verbs).map(r=>({p:r[0]+' · '+r[3],body:name+(k===1&&r[0]==='be'?' · Viết was hoặc were':''),a:r[k],accept:r[k].split(' / '),o:[],course:0,skill:'Ngữ pháp',e:r.slice(0,3).join(' → ')+' · /'+r[k+4]+'/'})),0,'Động từ bất quy tắc · '+name)
}

// Original example -> editorial revision, with fixed distractors and a Vietnamese rationale.
upgrade.edits=new Map([
["We advertised a vacancy online.",{"w":"vacancy","p":"We posted the ___ on two job sites after our accountant resigned.","opts":["vacation","venue","vehicle"],"why":"Khi kế toán nghỉ việc, công ty đăng tin tuyển vị trí còn trống. Vacation là kỳ nghỉ, venue là địa điểm.","vi":"vị trí trống"}],
["Each applicant submitted a form.",{"w":"applicant","p":"Each ___ must attach a résumé to the online form.","opts":["application","applicable","applying"],"why":"Chủ thể tự đính kèm hồ sơ phải là người ứng tuyển. Application là đơn, applicable là tính từ.","vi":"người ứng tuyển"}],
["Her interview lasted an hour.",{"w":"interview","p":"The panel asked about my last project during the second ___.","opts":["inventory","invoice","installation"],"why":"Panel là hội đồng tuyển dụng. Họ hỏi ứng viên trong buổi phỏng vấn, không phải khi kiểm kê hay lắp đặt.","vi":"phỏng vấn"}],
["A teaching qualification is required.",{"w":"qualification","p":"A teaching ___ is required to apply for this post.","opts":["qualified","qualify","qualifying"],"why":"Sau a teaching cần danh từ đếm được chỉ chứng chỉ chuyên môn. Qualify là động từ.","vi":"bằng cấp"}],
["Prior sales experience is useful.",{"w":"experience","p":"Do you have any ___ handling complaints over the phone?","opts":["experienced","expertly","experiencing"],"why":"Kinh nghiệm làm việc nói chung là danh từ không đếm được. Experience doing something diễn tả kinh nghiệm thực hiện việc gì.","vi":"kinh nghiệm"}],
["We plan to recruit engineers.",{"w":"recruit","p":"The clinic plans to ___ two nurses before the new ward opens.","opts":["recruiter","recruitment","recruited"],"why":"Plan to đi với động từ nguyên mẫu. Recruiter chỉ người tuyển dụng, recruitment là việc tuyển dụng.","vi":"tuyển dụng"}],
["Please provide a professional reference.",{"w":"reference","p":"My former supervisor agreed to write a ___ for my job application.","opts":["refund","receipt","reservation"],"why":"Write a reference for someone là viết thư giới thiệu. Supervisor cũ có thể nhận xét năng lực của ứng viên.","vi":"thư giới thiệu"}],
["The annual salary is competitive.",{"w":"salary","p":"The offer includes an annual ___ of $52,000, paid in monthly installments.","opts":["fare","rent","tuition"],"why":"Khoản trả cố định cho nhân viên theo năm là salary. Fare là tiền đi lại, tuition là học phí.","vi":"lương cố định"}],
["Staff received a holiday bonus.",{"w":"bonus","p":"Everyone received a year-end ___ on top of their regular pay.","opts":["deduction","shortage","penalty"],"why":"On top of nghĩa là ngoài khoản lương thường lệ. Deduction và penalty đều làm giảm tiền thực nhận.","vi":"tiền thưởng"}],
["We worked overtime last night.",{"w":"overtime","p":"We worked ___ to finish packing the orders before midnight.","opts":["overdue","overhead","overseas"],"why":"Work overtime là làm thêm giờ. Overdue nghĩa là quá hạn, còn overseas nói về địa điểm.","vi":"giờ làm thêm"}],
["The company provides health insurance.",{"w":"insurance","p":"Does the company’s health ___ cover dental care?","opts":["insured","insure","insurable"],"why":"Health insurance là bảo hiểm y tế. Insurable là tính từ chỉ đối tượng có thể được bảo hiểm.","vi":"bảo hiểm y tế"}],
["He receives a monthly pension.",{"w":"pension","p":"After retiring, Rosa began receiving a monthly ___ from her former employer.","opts":["invoice","deposit slip","quotation"],"why":"Retiring và former employer cho biết đây là lương hưu. Invoice và quotation là chứng từ mua bán.","vi":"lương hưu"}],
["Staff get a travel allowance.",{"w":"allowance","p":"Drivers get a daily meal ___ to cover lunch on the road.","opts":["attendance","agreement","assignment"],"why":"Meal allowance là phụ cấp ăn uống. To cover lunch cho biết khoản tiền này dùng để chi trả bữa trưa.","vi":"phụ cấp"}],
["Her promotion made her a director.",{"w":"promotion","p":"Her ___ from assistant manager to store manager came with a pay raise.","opts":["promote","promotional","promoted"],"why":"Her cần một danh từ. From…to… mô tả việc chuyển lên vị trí quản lý cao hơn.","vi":"việc thăng chức"}],
["We must postpone the launch until May.",{"w":"postpone","p":"Since the samples won’t arrive in April, we’ll ___ the launch until May.","opts":["predict","precede","prepare"],"why":"Until May cho biết sự kiện được dời lại. Postpone diễn tả hoãn đến một thời điểm sau.","vi":"hoãn"}],
["Please confirm your attendance.",{"w":"confirm","p":"Please ___ your attendance by replying yes or no before Friday.","opts":["confirmation","confirmed","confirming"],"why":"Sau please dùng động từ nguyên mẫu. Confirm your attendance là xác nhận có tham dự hay không.","vi":"xác nhận"}],
["They decided to cancel the event.",{"w":"cancel","p":"With the entire tour called off, we had to ___ all our hotel bookings.","opts":["renew","extend","upgrade"],"why":"Called off nghĩa là bị hủy. Đoàn không đi nữa nên phải hủy đặt phòng, không gia hạn hay nâng hạng.","vi":"hủy"}],
["Can we reschedule for Monday?",{"w":"reschedule","p":"Could we ___ Tuesday’s call for Thursday instead?","opts":["rescheduled","rescheduling","schedule changes"],"why":"Could we cần động từ nguyên mẫu. Instead cho thấy cuộc gọi đã có lịch và cần đổi ngày.","vi":"đổi lịch"}],
["Are you available tomorrow?",{"w":"available","p":"Are you ___ for a quick call at three, or should I try later?","opts":["availability","ably","availably"],"why":"Sau are cần tính từ mô tả người có rảnh hay không. Availability là danh từ.","vi":"rảnh"}],
["My appointment is at noon.",{"w":"appointment","p":"I made an ___ with the dentist for noon on Friday.","opts":["equipment","accommodation","employment"],"why":"Make an appointment with someone là hẹn gặp ai. An báo hiệu một danh từ đếm được số ít.","vi":"cuộc hẹn"}],
["Is Friday convenient for you?",{"w":"convenient","p":"Would Friday morning be ___ for you?","opts":["convenience","conveniently","convene"],"why":"Sau be cần tính từ chỉ thời điểm thuận tiện. Conveniently là trạng từ.","vi":"thuận tiện"}],
["The first item on the agenda is sales.",{"w":"agenda","p":"Could you add the staffing issue to tomorrow’s meeting ___?","opts":["receipt","commute","refund"],"why":"Add an item to the agenda là đưa một vấn đề vào chương trình nghị sự.","vi":"chương trình họp"}],
["Please take minutes today.",{"w":"minutes","p":"Who will take the ___ and circulate them after the meeting?","opts":["minimize","minute hand","monthly"],"why":"Take the minutes là ghi biên bản. Them thay cho danh từ ở dạng số nhiều.","vi":"biên bản họp"}],
["Kim will preside over the meeting.",{"w":"preside over","p":"As chair of the committee, Kim will ___ the annual meeting.","opts":["report to","apply for","consist of"],"why":"Chair là chủ tọa. Preside over diễn tả vai trò điều hành cuộc họp.","vi":"chủ trì"}],
["The board accepted our proposal.",{"w":"proposal","p":"The board approved our ___ to open a second branch.","opts":["propose","proposed","proposing"],"why":"Sau our cần danh từ chỉ đề xuất được phê duyệt. Proposal to do something diễn đạt kế hoạch cụ thể.","vi":"đề xuất"}],
["Members will vote tomorrow.",{"w":"vote","p":"Members will ___ by secret ballot to elect a new chair.","opts":["voter","voted","voting"],"why":"Sau will dùng động từ nguyên mẫu. By secret ballot nghĩa là bỏ phiếu kín.","vi":"bỏ phiếu"}],
["Each participant received a badge.",{"w":"participant","p":"Each workshop ___ received a badge with their name on it.","opts":["participation","participate","participating"],"why":"Each cần một danh từ đếm được số ít chỉ người. Participation chỉ sự tham gia.","vi":"người tham gia"}],
["Open the PDF attachment.",{"w":"attachment","p":"The budget was too large to send as an email ___.","opts":["attaching","attach","attached"],"why":"Sau an email cần danh từ. Send as an attachment là gửi dưới dạng tệp đính kèm.","vi":"tệp đính kèm"}],
["Check the recipient before sending.",{"w":"recipient","p":"Double-check the ___ before you send the confidential file.","opts":["recipe","receipt","reception"],"why":"Người nhận tệp là recipient. Receipt là biên lai, còn reception có thể chỉ quầy lễ tân.","vi":"người nhận"}],
["Keep the subject line brief.",{"w":"subject line","p":"Put the order number in the ___ so we can spot your email in our inbox.","opts":["boarding gate","price tag","mailing address"],"why":"Subject line là dòng tiêu đề hiển thị trong danh sách thư, giúp nhận ra thư trước khi mở.","vi":"dòng tiêu đề"}],
["Please forward the email to Lee.",{"w":"forward","p":"Could you ___ the original email to our legal team?","opts":["forwarded","forwarding","forwards"],"why":"Could you đi với động từ nguyên mẫu. Forward an email to someone là chuyển tiếp thư.","vi":"chuyển tiếp"}],
["Check your inbox for updates.",{"w":"inbox","p":"I opened my ___ and found twelve unread messages.","opts":["invoice","inventory","interview"],"why":"Unread messages là thư chưa đọc. Inbox là hộp thư đến.","vi":"hộp thư đến"}],
["Best regards from our team.",{"w":"regards","p":"The email ends with “Best ___,” followed by the sender’s name.","opts":["regarding","regardless","regarded"],"why":"Best regards là lời kết thư lịch sự, luôn dùng dạng có s trong cách viết này.","vi":"lời chào trân trọng"}],
["We sent a payment reminder.",{"w":"reminder","p":"My calendar sends me a ___ ten minutes before each call.","opts":["remind","reminded","reminding"],"why":"Sau a cần danh từ đếm được. Reminder là thông báo giúp nhớ việc sắp tới.","vi":"lời nhắc"}],
["Send the client an invoice.",{"w":"invoice","p":"Please send an itemized ___ so we know how much to pay for each service.","opts":["itinerary","interview","inquiry"],"why":"Itemized invoice là hóa đơn liệt kê từng hạng mục và số tiền cần thanh toán.","vi":"hóa đơn yêu cầu thanh toán"}],
["Keep the receipt after payment.",{"w":"receipt","p":"Keep the ___ as proof that you’ve already paid.","opts":["recipe","recipient","receptionist"],"why":"Proof that you’ve paid chỉ chứng từ xác nhận đã thanh toán. Recipe là công thức nấu ăn.","vi":"biên lai"}],
["Check your account balance.",{"w":"balance","p":"After the withdrawal, the remaining account ___ was $450.","opts":["balanced","balancing","balances"],"why":"Was đòi hỏi chủ ngữ số ít. Account balance là số dư sau giao dịch.","vi":"số dư"}],
["Pay before the due date.",{"w":"due date","p":"Pay by the ___ printed on your bill to avoid a late fee.","opts":["birth date","opening bid","departure gate"],"why":"By chỉ hạn chót. Due date là ngày đến hạn thanh toán.","vi":"hạn thanh toán"}],
["The first installment is due.",{"w":"installment","p":"I paid the first ___ on my laptop and have eleven payments left.","opts":["installation","installer","installing"],"why":"Eleven payments left cho thấy số tiền được chia nhiều kỳ. Installation lại chỉ việc lắp đặt.","vi":"khoản trả góp"}],
["Your payment is overdue.",{"w":"overdue","p":"The rent was due on Monday. It’s now three days ___.","opts":["overhead","overnight","overseas"],"why":"Three days overdue nghĩa là quá hạn ba ngày. Overnight có nghĩa là qua đêm.","vi":"quá hạn"}],
["We charge a service fee.",{"w":"fee","p":"The bank charges a small ___ for each international transfer.","opts":["fare","salary","pension"],"why":"A fee for a service là phí dịch vụ. Fare dùng cho hành trình đi lại.","vi":"phí"}],
["We bill customers monthly.",{"w":"bill","p":"We ___ our clients at the end of each month for the hours worked.","opts":["billing","bills","billable"],"why":"We cần động từ chia số nhiều. Bill someone for something là tính tiền ai cho một dịch vụ.","vi":"tính phí"}],
["Sales revenue rose in June.",{"w":"revenue","p":"Total sales ___ rose even though higher costs reduced our profit.","opts":["reversal","review","recruitment"],"why":"Doanh thu bán hàng có thể tăng trong khi lợi nhuận giảm vì chi phí cao. Đây là sự khác biệt giữa revenue và profit.","vi":"doanh thu"}],
["Rent is our largest expense.",{"w":"expense","p":"Rent is our largest monthly operating ___.","opts":["expensive","expensively","expend"],"why":"Operating expense là chi phí hoạt động. Expensive là tính từ mô tả giá cao.","vi":"chi phí"}],
["The sales forecast looks promising.",{"w":"forecast","p":"Our sales ___ predicts a 12 percent increase next quarter.","opts":["receipt","warehouse","refund"],"why":"Predicts và next quarter chỉ một dự báo tương lai. Receipt ghi nhận giao dịch đã xảy ra.","vi":"dự báo"}],
["The city faces a budget deficit.",{"w":"deficit","p":"The city spent $2 million more than it collected, leaving a budget ___.","opts":["surplus","bonus","refund"],"why":"Chi lớn hơn thu tạo ra thâm hụt. Surplus có nghĩa ngược lại, tức thặng dư.","vi":"thâm hụt"}],
["We secured additional funding.",{"w":"funding","p":"The lab secured additional ___ to keep the study running for another year.","opts":["funded","fundamental","financial"],"why":"Secure funding là huy động được nguồn vốn. Financial là tính từ cần danh từ theo sau.","vi":"nguồn vốn"}],
["We must allocate funds carefully.",{"w":"allocate","p":"The council will ___ half the budget to road repairs.","opts":["allocation","allocated","allocating"],"why":"Will đi với động từ nguyên mẫu. Allocate an amount to something là phân bổ một khoản cho mục đích cụ thể.","vi":"phân bổ"}],
["Goods are stored in a warehouse.",{"w":"warehouse","p":"We rented a ___ near the port to store 800 pallets of goods.","opts":["warranty","workforce","withdrawal"],"why":"To store và pallets cho thấy cần nơi chứa hàng. Warehouse là nhà kho.","vi":"nhà kho"}],
["We check inventory weekly.",{"w":"inventory","p":"We count every item in stock on Fridays to check our ___.","opts":["invitation","interview","investment adviser"],"why":"Items in stock là hàng tồn kho. Check inventory nghĩa là đối chiếu số lượng hàng còn lại.","vi":"hàng tồn kho"}],
["Our supplier delivers parts.",{"w":"supplier","p":"Our main ___ delivers fresh produce to all six restaurants every morning.","opts":["supplies","supplied","supplying"],"why":"Delivers cần chủ ngữ số ít. Supplier là nhà cung cấp chịu trách nhiệm giao hàng.","vi":"nhà cung cấp"}],
["There is a material shortage.",{"w":"shortage","p":"A global chip ___ forced the factory to cut production.","opts":["surplus","shipment","storage fee"],"why":"Nhà máy phải giảm sản lượng vì thiếu linh kiện. Surplus là dư thừa, trái nghĩa với shortage.","vi":"tình trạng thiếu hụt"}],
["Staff restock the shelves daily.",{"w":"restock","p":"We ___ the shelves before opening so customers can find fresh bread.","opts":["refund","retire","respond"],"why":"Restock the shelves là bổ sung hàng lên kệ. Refund là hoàn tiền và respond thường đi với to.","vi":"bổ sung hàng"}],
["The shipment arrived intact.",{"w":"shipment","p":"The entire ___ of medical supplies arrived intact despite the storm.","opts":["shipping","shipper","shipped"],"why":"A shipment of supplies chỉ một lô hàng cụ thể. Shipper là bên gửi hàng.","vi":"lô hàng"}],
["The courier collected our parcel.",{"w":"courier","p":"The ___ picked up the parcel and promised to deliver it by noon.","opts":["currency","contract","customs duty"],"why":"Người nhận bưu kiện để chuyển đến nơi khác là courier. Currency chỉ tiền tệ.","vi":"nhân viên chuyển phát"}],
["The train carries freight.",{"w":"freight","p":"This railway carries ___ rather than passengers, mainly coal and timber.","opts":["fares","departures","boarding passes"],"why":"Coal và timber là hàng hóa vận chuyển bằng tàu. Rather than passengers đối chiếu hàng hóa với hành khách.","vi":"hàng hóa vận chuyển"}],
["We dispatch orders daily.",{"w":"dispatch","p":"Orders paid for before noon are ready to ___ the same day.","opts":["dispatching","dispatched","dispatches"],"why":"Ready to đi với động từ nguyên mẫu. Dispatch an order có nghĩa là gửi đơn hàng đi.","vi":"gửi đi"}],
["Enter your tracking number online.",{"w":"tracking number","p":"Enter the ___ on the courier’s website to see where your parcel is.","opts":["room rate","seating plan","tax return"],"why":"Mã theo dõi cho phép kiểm tra vị trí bưu kiện trong quá trình vận chuyển.","vi":"mã theo dõi"}],
["Goods cleared customs yesterday.",{"w":"customs","p":"The goods cleared ___ after the importer paid the duty.","opts":["customers","customary","customize"],"why":"Clear customs là hoàn thành thủ tục hải quan. Duty ở đây là thuế nhập khẩu.","vi":"hải quan"}],
["Paris is the final destination.",{"w":"destination","p":"Our flight stops in Doha, but Paris is our final ___.","opts":["departure","delay","detour"],"why":"Doha là điểm dừng giữa đường. Final destination là điểm đến cuối cùng.","vi":"điểm đến"}],
["Mark the glassware as fragile.",{"w":"fragile","p":"Mark the box “___” so the movers handle the glassware with care.","opts":["vacant","expired","confidential"],"why":"Glassware dễ vỡ nên cần nhãn fragile. Confidential cảnh báo về tính bảo mật.","vi":"dễ vỡ"}],
["We received a written complaint.",{"w":"complaint","p":"A guest filed a written ___ about the noise from the bar.","opts":["complain","complaining","complained"],"why":"File a complaint about something là gửi khiếu nại về vấn đề nào đó. Complain là động từ.","vi":"khiếu nại"}],
["We issued a full refund.",{"w":"refund","p":"When the concert was cancelled, I got a full ___ of the ticket price.","opts":["refunds","refunded","refunding"],"why":"A full refund nghĩa là được trả lại toàn bộ số tiền. Mạo từ a yêu cầu danh từ số ít.","vi":"khoản hoàn tiền"}],
["We sent a free replacement.",{"w":"replacement","p":"When the kettle broke, the store sent a ___ at no extra cost.","opts":["repayment","registration","reminder"],"why":"Sent a replacement nghĩa là gửi một sản phẩm khác thay thế chiếc bị hỏng. At no extra cost nghĩa là không tính thêm phí.","vi":"sản phẩm thay thế"}],
["This laptop has a two-year warranty.",{"w":"warranty","p":"The laptop comes with a two-year ___ covering parts and labor.","opts":["warehouse","warning","withdrawal"],"why":"Covering parts and labor mô tả phạm vi bảo hành, gồm linh kiện và công sửa chữa.","vi":"chế độ bảo hành"}],
["Return any defective products.",{"w":"defective","p":"Please return any ___ units that fail the safety test.","opts":["defectively","defects","defected"],"why":"Cần tính từ bổ nghĩa cho units. Defective mô tả sản phẩm có lỗi, không đạt kiểm tra an toàn.","vi":"bị lỗi"}],
["We aim to resolve the issue.",{"w":"resolve","p":"The support team is working to ___ the login issue before noon.","opts":["resolution","resolved","resolving"],"why":"Work to do something diễn tả nỗ lực đạt mục tiêu. Resolve an issue nghĩa là xử lý xong sự cố.","vi":"giải quyết"}],
["We apologize for the inconvenience.",{"w":"apologize","p":"We sincerely ___ for the inconvenience caused by the delay.","opts":["apology","apologetic","apologies"],"why":"We cần động từ. Apologize for nêu lý do xin lỗi, còn apology là danh từ.","vi":"xin lỗi"}],
["We welcome customer feedback.",{"w":"feedback","p":"We use customer ___ to improve our delivery service.","opts":["feedbacks","feed back","fed back"],"why":"Customer feedback là phản hồi của khách hàng. Feedback thường là danh từ không đếm được nên không thêm s.","vi":"phản hồi"}],
["Your travel itinerary is attached.",{"w":"itinerary","p":"Your travel ___ lists all flights, hotel stays and scheduled visits.","opts":["insurance","allowance","expense claim"],"why":"Danh sách các chặng và hoạt động theo thứ tự là itinerary. Expense claim dùng để yêu cầu hoàn chi phí.","vi":"lịch trình"}],
["Check the departure time.",{"w":"departure","p":"Please arrive at the gate 30 minutes before the scheduled ___ time.","opts":["depart","departing","departed"],"why":"Departure time là giờ khởi hành. Sau scheduled dùng cụm danh từ chỉ mốc thời gian.","vi":"khởi hành"}],
["Show your boarding pass at the gate.",{"w":"boarding pass","p":"Scan your ___ at the gate before getting on the plane.","opts":["baggage claim","flight delay","seat belt"],"why":"Thẻ lên máy bay có mã quét tại cửa ra máy bay. Baggage claim là khu nhận hành lý.","vi":"thẻ lên máy bay"}],
["Collect your luggage downstairs.",{"w":"luggage","p":"Collect your ___ from carousel 4 before leaving the airport.","opts":["luggages","lugged","lugging"],"why":"Carousel ở sân bay là băng chuyền hành lý. Luggage là danh từ không đếm được.","vi":"hành lý"}],
["A shuttle connects each terminal.",{"w":"terminal","p":"The shuttle runs from the domestic ___ to the international one every ten minutes.","opts":["fare","runway","departure time"],"why":"One thay cho danh từ terminal. Xe trung chuyển đưa khách giữa nhà ga nội địa và quốc tế.","vi":"nhà ga hành khách"}],
["The round trip costs $300.",{"w":"round trip","p":"A one-way ticket costs $90, but the ___ costs only $150.","opts":["boarding time","travel agent","departure lounge"],"why":"One-way là một chiều. Mức giá thứ hai bao gồm cả lượt đi lẫn về.","vi":"chuyến khứ hồi"}],
["I have a reservation under Lee.",{"w":"reservation","p":"I have a dinner ___ for four under the name Lee.","opts":["departure","destination","receipt"],"why":"A reservation for four nghĩa là đặt chỗ cho bốn người. Under the name Lee cho biết tên đặt bàn.","vi":"chỗ đã đặt"}],
["Leave your key at reception.",{"w":"reception","p":"Leave your room key at ___ when you check out.","opts":["receiver","receipt","recipient"],"why":"At reception nghĩa là tại quầy lễ tân. Recipient là người nhận.","vi":"quầy lễ tân"}],
["We booked a luxury suite.",{"w":"suite","p":"We booked a hotel ___ with a separate living room and two bedrooms.","opts":["suit","seat","site"],"why":"Suite là phòng gồm nhiều không gian riêng. Suit là bộ com lê, còn site là địa điểm.","vi":"phòng khách sạn nhiều gian"}],
["Enjoy a complimentary breakfast.",{"w":"complimentary","p":"Breakfast is ___ for hotel guests, so there’s no extra charge.","opts":["compulsory","competitive","complementary"],"why":"No extra charge cho biết bữa sáng miễn phí. Complementary viết với e nghĩa là bổ trợ cho nhau.","vi":"miễn phí"}],
["Hotel amenities include a pool.",{"w":"amenities","p":"Hotel ___ include a pool, a gym and a laundry room.","opts":["amenity","amendments","applicants"],"why":"Include cần chủ ngữ số nhiều. Hồ bơi, phòng tập và phòng giặt là các tiện nghi của khách sạn.","vi":"tiện nghi"}],
["Room occupancy reached 90%.",{"w":"occupancy","p":"With 90 of its 100 rooms in use, the hotel reported 90 percent ___.","opts":["occupation","occupant","occupation tax"],"why":"Tỉ lệ phòng có khách là 90 chia 100. Occupant chỉ người đang ở, không chỉ tỉ lệ.","vi":"tỷ lệ phòng có khách"}],
["Guests can check in after two.",{"w":"check in","p":"Guests can ___ at the front desk and collect their keys from 2 p.m.","opts":["check out","turn down","call off"],"why":"Nhận chìa khóa là lúc làm thủ tục nhận phòng. Check out là trả phòng.","vi":"nhận phòng"}],
["Please check out by noon.",{"w":"check out","p":"Please settle your bill and ___ before noon on the day you leave.","opts":["check in","sign up","move in"],"why":"Settle your bill nghĩa là thanh toán hết hóa đơn. On the day you leave xác định đây là lúc trả phòng.","vi":"trả phòng"}],
["Our advertising campaign begins today.",{"w":"campaign","p":"Our summer advertising ___ will run on radio and television for six weeks.","opts":["candidate","commission","complaint"],"why":"Hoạt động quảng cáo có thời hạn trên nhiều kênh là một chiến dịch, advertising campaign.","vi":"chiến dịch"}],
["Customers trust our brand.",{"w":"brand","p":"The new logo makes our ___ easier for customers to recognize.","opts":["branch office","booking fee","balance sheet"],"why":"Logo giúp khách nhận diện thương hiệu. Balance sheet là bảng cân đối kế toán.","vi":"thương hiệu"}],
["Our target audience is young adults.",{"w":"audience","p":"The target ___ for this podcast is young adults starting their first jobs.","opts":["auditor","audition","audio guide"],"why":"Target audience là nhóm người mà nội dung muốn tiếp cận. Auditor là kiểm toán viên.","vi":"nhóm thính giả"}],
["We will launch a new phone.",{"w":"launch","p":"We plan to ___ our new phone at the trade fair next month.","opts":["launching","launched","launches"],"why":"Plan to dùng động từ nguyên mẫu. Launch a product là giới thiệu sản phẩm ra thị trường.","vi":"ra mắt"}],
["Please complete our online survey.",{"w":"survey","p":"After your visit, please complete our short online ___ about the service.","opts":["surveyor","surveillance","summary report"],"why":"Complete a survey là điền phiếu khảo sát. Surveyor chỉ người làm công việc khảo sát.","vi":"phiếu khảo sát"}],
["Members receive a 10% discount.",{"w":"discount","p":"Members get a 10 percent ___ off the regular price.","opts":["increase","penalty","surcharge"],"why":"Off the regular price nghĩa là trừ vào giá niêm yết. Surcharge là phụ phí cộng thêm.","vi":"khoản giảm giá"}],
["Download our product brochure.",{"w":"brochure","p":"Download our illustrated product ___ to compare models and features.","opts":["receipt","invoice","order number"],"why":"Tài liệu giới thiệu có hình và tính năng sản phẩm là brochure. Hóa đơn không có chức năng này.","vi":"tờ giới thiệu"}],
["We will sponsor a local race.",{"w":"sponsor","p":"The bank will ___ the race in exchange for its logo appearing on every shirt.","opts":["sponsorship","sponsored","sponsoring"],"why":"Will cần động từ nguyên mẫu. Đổi tài trợ lấy quyền quảng bá thương hiệu là hành động sponsor.","vi":"tài trợ"}],
["Routine maintenance prevents breakdowns.",{"w":"maintenance","p":"Routine ___ keeps the machines running and prevents costly breakdowns.","opts":["maintain","maintained","maintains"],"why":"Routine đứng trước danh từ chỉ hoạt động bảo dưỡng định kỳ. Maintain là động từ.","vi":"bảo trì"}],
["We can repair your printer.",{"w":"repair","p":"Can you ___ the printer, or will we need to buy a new one?","opts":["repairs","repaired","repairing"],"why":"Can you cần động từ nguyên mẫu. Việc cân nhắc mua máy mới cho thấy máy hiện tại cần sửa.","vi":"sửa chữa"}],
["Technicians inspect every machine.",{"w":"inspect","p":"Technicians ___ each machine for signs of wear before shipping it.","opts":["inspection","inspector","inspects"],"why":"Technicians là chủ ngữ số nhiều nên dùng inspect. Inspect something for signs of wear là kiểm tra dấu hiệu hao mòn.","vi":"kiểm tra"}],
["Please install the new scanner.",{"w":"install","p":"Follow the instructions to ___ the scanner driver on your computer.","opts":["installation","installed","installs"],"why":"To chỉ mục đích và đi với động từ nguyên mẫu. Install a driver là cài trình điều khiển.","vi":"cài đặt"}],
["We should upgrade our software.",{"w":"upgrade","p":"We need to ___ our software to the latest version.","opts":["upgraded","upgrading","upgrades"],"why":"Need to cần động từ nguyên mẫu. To the latest version cho biết mục tiêu là nâng cấp phiên bản.","vi":"nâng cấp"}],
["A motor malfunction stopped production.",{"w":"malfunction","p":"A motor ___ shut down the assembly line for two hours.","opts":["malfunctioned","malfunctioning","malfunctions"],"why":"Sau a motor cần danh từ số ít làm chủ ngữ của shut down. A motor malfunction là sự cố động cơ.","vi":"sự cố"}],
["A technician fixed the pump.",{"w":"technician","p":"A qualified ___ replaced the faulty valve and tested the pump.","opts":["technical","technology","technically"],"why":"A qualified cần danh từ chỉ người có chuyên môn. Technical là tính từ, technically là trạng từ.","vi":"kỹ thuật viên"}],
["The elevator is out of order.",{"w":"out of order","p":"The elevator is ___, so please use the stairs until it’s fixed.","opts":["on display","in demand","under budget"],"why":"Until it’s fixed cho biết thang máy đang hỏng. Out of order dùng cho thiết bị không hoạt động.","vi":"bị hỏng"}],
["Both parties signed the agreement.",{"w":"agreement","p":"Both parties signed the ___ after settling the final terms.","opts":["agree","agreed","agreeable"],"why":"The cần danh từ làm tân ngữ của signed. Both parties và final terms cho thấy đây là thỏa thuận giữa hai bên.","vi":"thỏa thuận"}],
["Read the final clause carefully.",{"w":"clause","p":"The last ___ of the lease explains how to end it early.","opts":["claws","client","certificate"],"why":"Một điều khoản là một phần của hợp đồng quy định quyền hoặc nghĩa vụ cụ thể.","vi":"điều khoản"}],
["We plan to renew the lease.",{"w":"renew","p":"Our lease expires in June, but we can ___ it for another year.","opts":["return","remove","reduce"],"why":"For another year cho thấy hai bên muốn kéo dài thời hạn thuê.","vi":"gia hạn"}],
["Either party may terminate the contract.",{"w":"terminate","p":"Either party may ___ this contract by giving 30 days’ written notice.","opts":["termination","terminated","terminating"],"why":"May đi với động từ nguyên mẫu. Written notice là thông báo bằng văn bản trước khi chấm dứt hợp đồng.","vi":"chấm dứt"}],
["Your signature is required.",{"w":"signature","p":"The bank rejected the check because the customer’s ___ was missing.","opts":["sign","signal","signatory"],"why":"Tờ séc cần chữ ký. Signatory là người ký văn bản, không phải chữ ký.","vi":"chữ ký"}],
["Payment is a legal obligation.",{"w":"obligation","p":"Under the lease, paying rent on time is a legal ___.","opts":["option","opinion","occasion"],"why":"Under the lease nghĩa là theo hợp đồng thuê. Nghĩa vụ pháp lý là điều bắt buộc.","vi":"nghĩa vụ"}],
["We can negotiate better terms.",{"w":"negotiate","p":"Can we ___ a lower rate if we commit to a two-year contract?","opts":["negotiator","negotiation","negotiated"],"why":"Negotiate a lower rate nghĩa là thương lượng để có mức giá thấp hơn. Sau can dùng nguyên mẫu.","vi":"đàm phán"}],
["The manager asked for a copy of the contract.",{"w":"manager","p":"Only the store ___ has authority to approve refunds over $500.","opts":["management","manages","managing"],"why":"Sau store cần chức danh người có thẩm quyền. Store manager là quản lý cửa hàng.","vi":"người quản lý"}],
["I'll introduce you to the applicant after lunch.",{"w":"applicant","p":"The successful ___ will start work on the first Monday in June.","opts":["application","interview","advertisement"],"why":"Successful applicant chỉ người trúng tuyển. Đơn ứng tuyển không thể bắt đầu làm việc.","vi":"ứng viên"}],
["Please ask the receptionist to call me back.",{"w":"receptionist","p":"The ___ at the front desk gave me a visitor badge and called my host.","opts":["accountant","architect","mechanic"],"why":"Front desk, đón khách và phát thẻ là các dấu hiệu của công việc lễ tân.","vi":"nhân viên lễ tân"}],
["Has anyone heard from the accountant this morning?",{"w":"accountant","p":"Our ___ reconciled the bank statements before filing our tax return.","opts":["designer","courier","operator"],"why":"Đối chiếu sao kê và khai thuế là nghiệp vụ kế toán.","vi":"kế toán viên"}],
["The supervisor will join us by video call.",{"w":"supervisor","p":"Report any safety concerns to your immediate ___ before leaving the site.","opts":["supervision","supervise","supervised"],"why":"Immediate supervisor là người giám sát trực tiếp. Report something to someone cần người tiếp nhận.","vi":"giám sát viên"}],
["The technician asked for a copy of the contract.",{"w":"technician","p":"A lab ___ calibrated the microscope before the experiment.","opts":["receptionist","applicant","copywriter"],"why":"Calibrate là hiệu chuẩn thiết bị. Kỹ thuật viên phòng thí nghiệm đảm nhiệm việc này.","vi":"kỹ thuật viên"}],
["I'll introduce you to the intern after lunch.",{"w":"intern","p":"The summer ___ is earning college credit while working in our newsroom.","opts":["internship","internal","internally"],"why":"Người thực tập nhận tín chỉ khi làm việc. Internship là kỳ thực tập.","vi":"thực tập sinh"}],
["Please ask the lawyer to call me back.",{"w":"lawyer","p":"We hired a ___ to represent us in court during the patent dispute.","opts":["recruiter","designer","technician"],"why":"Represent us in court nghĩa là đại diện tại tòa. Đây là nhiệm vụ của luật sư.","vi":"luật sư"}],
["Has anyone heard from the engineer this morning?",{"w":"engineer","p":"A structural ___ inspected the bridge to see how much weight it could bear.","opts":["editor","assistant","accountant"],"why":"Structural engineer là kỹ sư kết cấu. Weight là tải trọng mà cầu có thể chịu.","vi":"kỹ sư"}],
["The designer will join us by video call.",{"w":"designer","p":"Our graphic ___ created three versions of the logo in different colors.","opts":["designing","designed","designs"],"why":"Graphic designer là người thiết kế đồ họa. Created cho thấy chủ ngữ là người làm ra logo.","vi":"nhà thiết kế"}],
["I updated my resume before applying.",{"w":"resume","p":"I added my latest job to my ___ before applying for the position.","opts":["receipt","reservation","reference number"],"why":"Tài liệu tóm tắt kinh nghiệm làm việc là résumé, cũng được viết là resume trong tiếng Anh Mỹ.","vi":"hồ sơ tóm tắt kinh nghiệm"}],
["Keep your cover letter to one page.",{"w":"cover letter","p":"Use your ___ to explain why you want to work for us, rather than repeating your résumé.","opts":["price list","time sheet","pay slip"],"why":"Thư xin việc giải thích động lực ứng tuyển và bổ sung cho CV.","vi":"thư xin việc"}],
["We received your application yesterday.",{"w":"application","p":"Your loan ___ is incomplete because the proof of income is missing.","opts":["applicant","appointment","allowance"],"why":"Loan application là đơn xin vay. Proof of income là giấy tờ chứng minh thu nhập.","vi":"đơn xin vay"}],
["You'll receive a certificate after the course.",{"w":"certificate","p":"Participants who pass the final assessment receive a ___ of completion.","opts":["certify","certified","certification fee"],"why":"Certificate of completion là chứng chỉ xác nhận đã hoàn thành khóa học.","vi":"chứng chỉ"}],
["The report is due tomorrow morning.",{"w":"report","p":"The auditor’s final ___ lists three errors in our accounts.","opts":["refund","receipt","reminder"],"why":"Auditor là kiểm toán viên. Văn bản trình bày các phát hiện của họ là báo cáo.","vi":"báo cáo"}],
["Read the contract before you sign it.",{"w":"contract","p":"Before signing the employment ___, check the probation period and starting salary.","opts":["contractor","contact","expense claim"],"why":"Employment contract là hợp đồng lao động. Contractor lại chỉ nhà thầu.","vi":"hợp đồng"}],
["Bring your design portfolio to the interview.",{"w":"portfolio","p":"Bring a ___ of your best design work to show the hiring panel.","opts":["warehouse","payroll","purchase order"],"why":"A portfolio of work là bộ sưu tập sản phẩm thể hiện năng lực.","vi":"hồ sơ năng lực"}],
["Visitors must show photo identification.",{"w":"identification","p":"Visitors must show photo ___, such as a passport, at the gate.","opts":["identify","identical","identifying"],"why":"Photo identification chỉ giấy tờ có ảnh để xác minh danh tính.","vi":"giấy tờ tùy thân"}],
["Can we adjust the schedule to avoid Friday?",{"w":"schedule","p":"The revised train ___ shows an earlier departure on Fridays.","opts":["station","platform","ticket office"],"why":"Train schedule là bảng giờ tàu. Revised cho biết lịch đã thay đổi.","vi":"lịch chạy tàu"}],
["The questionnaire takes five minutes to complete.",{"w":"questionnaire","p":"Each patient filled out a medical ___ about allergies and past illnesses.","opts":["questioner","qualification","quotation"],"why":"Fill out a questionnaire là điền bảng câu hỏi. Questioner chỉ người hỏi.","vi":"bảng câu hỏi"}],
["We had to change the date of our arrival.",{"w":"arrival","p":"On ___ at the hotel, please pick up your key at the front desk.","opts":["arrive","arrived","arrives"],"why":"On arrival at diễn tả ngay khi đến nơi. Arrival ở đây chỉ việc đến, không phải giờ đến.","vi":"khi đến nơi"}],
["Did you get the details of tomorrow's departure?",{"w":"departure","p":"Fog delayed the ferry’s ___ by nearly two hours.","opts":["depart","departed","departing from"],"why":"Sau sở hữu cách cần danh từ. Delay a departure là làm chậm giờ khởi hành.","vi":"việc khởi hành"}],
["We had to change the date of our reservation.",{"w":"reservation","p":"The restaurant held our table for fifteen minutes past our ___ time.","opts":["reserve","reserved for","reserving"],"why":"Reservation time là giờ đặt bàn. Held our table nghĩa là giữ bàn cho khách.","vi":"việc đặt bàn"}],
["Did you get the details of tomorrow's shuttle?",{"w":"shuttle","p":"A free ___ runs between the airport and our hotel every half hour.","opts":["lobby","boarding pass","runway"],"why":"Runs between chỉ phương tiện chạy qua lại theo tuyến cố định.","vi":"xe đưa đón"}],
["We had to change the date of our itinerary.",{"w":"itinerary","p":"We added a day trip to Kyoto to our five-day ___.","opts":["invoice","inventory","insurance"],"why":"Chuyến đi trong ngày là một hoạt động bổ sung vào lịch trình.","vi":"lịch trình chuyến đi"}],
["Did you get the details of tomorrow's booking?",{"w":"booking","p":"Your hotel ___ is guaranteed once we receive the deposit.","opts":["bookkeeper","boarding gate","baggage claim"],"why":"Khoản đặt cọc giữ chỗ cho khách. Booking ở đây là việc đặt phòng.","vi":"việc đặt phòng"}],
["We had to change the date of our conference.",{"w":"conference","p":"Over 600 researchers attended the annual medical ___ in Seoul.","opts":["connection","confidence","contract"],"why":"Attend a conference là tham dự hội nghị. Annual cho biết sự kiện diễn ra hằng năm.","vi":"hội nghị"}],
["Did you get the details of tomorrow's site visit?",{"w":"site visit","p":"During the ___, inspectors walked through the factory and checked the fire exits.","opts":["video call","webinar","telephone interview"],"why":"Walked through the factory cho thấy đoàn kiểm tra đã đến tận nơi.","vi":"chuyến thăm cơ sở"}],
["We had to change the date of our workshop.",{"w":"workshop","p":"In this hands-on ___, you’ll practice repairing bicycles with an instructor.","opts":["warranty","workforce","worksheet"],"why":"Hands-on chỉ hoạt động thực hành. Có người hướng dẫn và người tham gia cùng làm.","vi":"buổi tập huấn"}],
["Did you get the details of tomorrow's reception?",{"w":"reception","p":"Delegates are invited to a welcome ___ with drinks and live music.","opts":["receipt","recipient","receptionist"],"why":"Welcome reception có đồ uống và âm nhạc là tiệc chào mừng, khác với quầy lễ tân.","vi":"tiệc đón tiếp"}],
["Our first shipment arrived a week early.",{"w":"shipment","p":"Customs held up a ___ of coffee beans because a document was missing.","opts":["shelf","shopper","shipping fee"],"why":"A shipment of coffee beans là lô cà phê đang vận chuyển bị giữ tại hải quan.","vi":"lô hàng"}],
["Please quote the invoice number when paying.",{"w":"invoice","p":"Quote the ___ number on your bank transfer so we can match it to the bill.","opts":["invoiced","invoicing for","inventory count"],"why":"Invoice number nhận diện hóa đơn để đối chiếu khoản chuyển tiền.","vi":"hóa đơn"}],
["The price tag fell off this shirt.",{"w":"price tag","p":"The ___ on the jacket said $80, but the cashier charged me $95.","opts":["care label","return counter","delivery van"],"why":"Khách so sánh số tiền trên nhãn giá với số tiền bị tính tại quầy.","vi":"nhãn giá"}],
["I'd like to change my order.",{"w":"order","p":"Can I add one more box to my ___ before it ships?","opts":["receipt","estimate","offer"],"why":"Before it ships cho thấy đây là đơn hàng sắp được gửi đi.","vi":"đơn hàng"}],
["We count our inventory every Friday.",{"w":"inventory","p":"The annual ___ revealed that six laptops were missing from the storeroom.","opts":["invitation","installation","interview"],"why":"Kiểm kê đối chiếu số lượng thực tế với sổ sách. Inventory ở đây chỉ hoạt động kiểm kê.","vi":"đợt kiểm kê"}],
["Is this still your home address?",{"w":"address","p":"Please include your street ___ and postal code on the shipping form.","opts":["access","addition","admission"],"why":"Street address là địa chỉ đường phố, đi cùng mã bưu chính khi gửi hàng.","vi":"địa chỉ"}],
["Use the tracking number to locate your package.",{"w":"tracking number","p":"We’ll email you a ___ so you can follow your parcel’s progress online.","opts":["boarding pass","price tag","purchase limit"],"why":"Follow your parcel’s progress diễn đạt lại chức năng theo dõi bưu kiện.","vi":"mã theo dõi"}],
["Can I arrange delivery for Saturday?",{"w":"delivery","p":"Is Saturday ___ available for orders placed on Friday afternoon?","opts":["deliver","delivered","delivers"],"why":"Saturday delivery là dịch vụ giao hàng vào thứ Bảy. Cần danh từ làm chủ ngữ.","vi":"việc giao hàng"}],
["The parcel was too big for the mailbox.",{"w":"parcel","p":"The mail carrier left a ___ on my doorstep because it wouldn’t fit in the mailbox.","opts":["passenger","payment plan","parking permit"],"why":"Too large for the mailbox gợi ý một gói hàng được để trước cửa.","vi":"bưu kiện"}],
["We keep a record of every return.",{"w":"record","p":"We keep a written ___ of every item returned to the store.","opts":["recorded","recordings","recorder"],"why":"Keep a record of nghĩa là ghi chép và lưu thông tin để tra cứu.","vi":"bản ghi chép"}],
["The nearest exit is just past the headquarters.",{"w":"headquarters","p":"The multinational will move its global ___ from London to Dublin.","opts":["headphones","headlines","headaches"],"why":"Global headquarters chỉ trụ sở chính của doanh nghiệp. Từ này luôn có s ở cuối.","vi":"trụ sở chính"}],
["I'll meet you near the elevator after lunch.",{"w":"elevator","p":"Press the button marked 12 inside the ___ to reach our floor.","opts":["hallway","lobby","staircase"],"why":"Nút bấm chọn tầng là dấu hiệu của thang máy.","vi":"thang máy"}],
["Is there a faster way to get to the entrance?",{"w":"entrance","p":"The main ___ is locked. Please enter through the side door.","opts":["engine","estimate","escalation"],"why":"Side door là lối thay thế khi lối vào chính bị khóa.","vi":"lối vào"}],
["Turn left just before you reach the water cooler.",{"w":"water cooler","p":"The bottle on the ___ is empty. Could you put a fresh one on top?","opts":["filing cabinet","copy machine","bulletin board"],"why":"Bình nước được thay trên máy cấp nước uống khi hết.","vi":"máy nước uống"}],
["We stopped near the warehouse to check the map.",{"w":"warehouse","p":"Forklift drivers move pallets from the loading dock into the ___.","opts":["reception desk","break room","head office"],"why":"Pallets là kiện hàng trên giá đỡ. Xe nâng đưa hàng từ khu bốc dỡ vào kho.","vi":"nhà kho"}],
["The nearest exit is just past the cafeteria.",{"w":"cafeteria","p":"Staff can buy a hot lunch in the company ___ for less than five dollars.","opts":["garage","mailroom","archive"],"why":"Nơi nhân viên mua bữa trưa trong công ty là nhà ăn.","vi":"nhà ăn"}],
["I'll meet you near the office after lunch.",{"w":"office","p":"Our firm opened a regional ___ in Hanoi to serve clients in northern Vietnam.","opts":["official","officer","officiate"],"why":"Open a regional office là mở văn phòng khu vực. Officer là người giữ chức vụ.","vi":"văn phòng"}],
["Is there a faster way to get to the lobby?",{"w":"lobby","p":"Wait in the hotel ___ near the front desk until your room is ready.","opts":["laundry","roof garden","kitchen"],"why":"Front desk thường nằm ở sảnh đón khách của khách sạn.","vi":"sảnh"}],
["Turn left just before you reach the staircase.",{"w":"staircase","p":"A spiral ___ connects the ground floor to the gallery upstairs.","opts":["corridor","sidewalk","balcony"],"why":"Spiral staircase là cầu thang xoắn dẫn lên tầng trên.","vi":"cầu thang"}],
["We stopped near the parking space to check the map.",{"w":"parking space","p":"It took me twenty minutes to find a ___ big enough for the delivery van.","opts":["bus fare","traffic light","driving license"],"why":"Big enough for the van nói về diện tích cần để đỗ xe.","vi":"chỗ đỗ xe"}],
["Our trip came in under budget.",{"w":"budget","p":"We spent $700 less than planned, so the project came in under ___.","opts":["pressure","review","construction"],"why":"Come in under budget nghĩa là chi ít hơn dự toán. Under review là đang được xem xét.","vi":"ngân sách"}],
["Is there a fee for changing my flight?",{"w":"fee","p":"Does the airline charge a ___ for changing the name on a ticket?","opts":["pension","salary","profit"],"why":"Charge a fee for là thu phí cho một dịch vụ cụ thể.","vi":"phí"}],
["The final payment is due on Friday.",{"w":"payment","p":"Your final ___ is due when the furniture is delivered.","opts":["payable","paid","paying for"],"why":"Final payment là khoản thanh toán cuối. Is due xác định thời điểm phải trả.","vi":"khoản thanh toán"}],
["We made a small profit on each sale.",{"w":"profit","p":"After deducting all costs, we made a ___ of $8 per unit sold.","opts":["shortage","loan","purchase"],"why":"Phần còn lại sau khi trừ mọi chi phí là lợi nhuận.","vi":"lợi nhuận"}],
["The store operated at a loss for six months.",{"w":"loss","p":"The store operated at a ___ because sales no longer covered rent and wages.","opts":["profit","premium","discount"],"why":"Doanh thu không đủ bù chi phí nên cửa hàng hoạt động thua lỗ.","vi":"khoản lỗ"}],
["Does the starting salary include a travel allowance?",{"w":"salary","p":"The starting ___ is $48,000 a year, plus a travel allowance.","opts":["budget","invoice","rent"],"why":"Starting salary chỉ mức lương khi bắt đầu công việc. Phụ cấp đi lại là khoản riêng.","vi":"tiền lương"}],
["She took out a loan to open her bakery.",{"w":"loan","p":"She took out a bank ___ to buy ovens for her new bakery.","opts":["loaned","lending","lender"],"why":"Take out a loan nghĩa là vay một khoản tiền. Lender là bên cho vay.","vi":"khoản vay"}],
["Rent is our biggest monthly expense.",{"w":"expense","p":"Fuel became our biggest operating ___ when diesel prices doubled.","opts":["expensive","expensively","expend"],"why":"Operating expense là chi phí vận hành. Giá nhiên liệu tăng làm khoản chi này lớn hơn.","vi":"khoản chi"}],
["My refund hasn't reached my account yet.",{"w":"refund","p":"The shop credited a full ___ to my card after I returned the shoes.","opts":["return label","warranty","discount code"],"why":"Credit a refund to a card là hoàn tiền vào thẻ đã dùng để thanh toán.","vi":"khoản hoàn tiền"}],
["Do you offer a student discount?",{"w":"discount","p":"Show your student ID at the ticket counter to get a 20 percent ___.","opts":["increase","penalty","deposit"],"why":"Thẻ sinh viên là điều kiện để được giảm giá vé.","vi":"mức giảm giá"}],
["Can you confirm the booking before the office closes?",{"w":"confirm","p":"Could you ___ whether the conference room is free at noon?","opts":["confirmation","confirmed","confirms"],"why":"Confirm whether yêu cầu xác minh một thông tin chưa chắc chắn.","vi":"xác nhận"}],
["Don't forget to attach your resume to the email.",{"w":"attach","p":"Remember to ___ the signed form to your email before sending it.","opts":["attachment","attached","attaching"],"why":"Remember to do something là nhớ làm việc cần làm. Attach A to B nghĩa là đính kèm A vào B.","vi":"đính kèm"}],
["Did you receive the invoice I sent yesterday?",{"w":"receive","p":"Did you ___ the invoice we emailed yesterday, or should I resend it?","opts":["received","receiving","receipt"],"why":"Sau did dùng động từ nguyên mẫu. Resend nghĩa là gửi lại nếu người nhận chưa nhận được.","vi":"nhận"}],
["Please reply to this email by Friday.",{"w":"reply","p":"Please ___ to this message by Friday to let us know your decision.","opts":["replied","replies","replying"],"why":"Reply to a message là trả lời tin nhắn. Sau please dùng động từ nguyên mẫu.","vi":"trả lời"}],
["Can you approve the booking before the office closes?",{"w":"approve","p":"Only the finance director can ___ purchases above $10,000.","opts":["approval","approved","approves"],"why":"Can theo sau bởi động từ nguyên mẫu. Approve purchases là phê duyệt việc mua sắm.","vi":"phê duyệt"}],
["I forgot to cancel the request yesterday.",{"w":"cancel","p":"If you can’t attend, please ___ your registration so someone else can take your place.","opts":["extend","renew","confirm"],"why":"Để nhường chỗ cho người khác, bạn cần hủy đăng ký.","vi":"hủy"}],
["Can you postpone the booking before the office closes?",{"w":"postpone","p":"We had to ___ the outdoor concert until the storm passed.","opts":["postponement","postponed","postponing"],"why":"Had to đi với động từ nguyên mẫu. Until the storm passed cho biết buổi diễn chỉ bị hoãn.","vi":"hoãn"}],
["Can we reschedule our meeting for next Wednesday?",{"w":"reschedule","p":"Could we ___ our meeting from Tuesday to Thursday?","opts":["rescheduling","rescheduled","reschedules"],"why":"From Tuesday to Thursday chỉ hai mốc cũ và mới. Could we đi với nguyên mẫu.","vi":"đổi lịch"}],
["Please submit your application by the end of May.",{"w":"submit","p":"Applicants must ___ a writing sample along with their résumé.","opts":["submitted","submission","submitting"],"why":"Must đi với động từ nguyên mẫu. Submit là nộp hồ sơ hoặc tài liệu để xét duyệt.","vi":"nộp"}],
["I forgot to review the request yesterday.",{"w":"review","p":"Take a moment to ___ the figures for errors before publishing the report.","opts":["reviewer","reviewed","reviews"],"why":"Review the figures for errors là rà lại số liệu nhằm tìm lỗi.","vi":"rà soát"}],
["Please ask the client to call me back.",{"w":"client","p":"The law firm assigned two attorneys to represent its new ___.","opts":["contract","claim","case file"],"why":"Represent a client nghĩa là đại diện cho khách hàng sử dụng dịch vụ pháp lý.","vi":"khách hàng"}],
["Has anyone heard from the customer this morning?",{"w":"customer","p":"The cashier gave the ___ a receipt and packed her groceries.","opts":["custom","customs","customary"],"why":"Người mua hàng nhận biên lai tính tiền. Customs là hải quan.","vi":"người mua hàng"}],
["The supplier will join us by video call.",{"w":"supplier","p":"We switched to a local ___ that can deliver fresh milk every morning.","opts":["supply","supplied","supplying"],"why":"Sau a local cần một danh từ đếm được chỉ bên có thể giao sữa.","vi":"nhà cung cấp"}],
["The contractor asked for a copy of the contract.",{"w":"contractor","p":"The building ___ hired three electricians to rewire our offices.","opts":["contract","construction","contractual"],"why":"Nhà thầu là bên thuê thợ lắp lại hệ thống điện. Contract là văn bản hợp đồng.","vi":"nhà thầu"}],
["I'll introduce you to the director after lunch.",{"w":"director","p":"The board appointed Ms. Tran as managing ___ of its European division.","opts":["direction","directly","directive"],"why":"Managing director là chức danh giám đốc điều hành tại một đơn vị.","vi":"giám đốc"}],
["Please ask the assistant to call me back.",{"w":"assistant","p":"My personal ___ manages my calendar and books my flights.","opts":["assistance","assist","assisted"],"why":"Personal assistant chỉ người hỗ trợ công việc. Assistance là sự hỗ trợ.","vi":"trợ lý"}],
["Has anyone heard from the representative this morning?",{"w":"representative","p":"Each branch elected one ___ to speak on its behalf at the meeting.","opts":["representation","represent","representative sample"],"why":"On its behalf nghĩa là thay mặt chi nhánh. Cần danh từ chỉ người được bầu.","vi":"người đại diện"}],
["The presenter will join us by video call.",{"w":"presenter","p":"At the end of the talk, the ___ invited questions from the audience.","opts":["presentation","presented","presenting"],"why":"The presenter là người thuyết trình. Presentation là bài thuyết trình.","vi":"người thuyết trình"}],
["The employer asked for a copy of the contract.",{"w":"employer","p":"By law, the ___ must provide protective equipment for all its workers.","opts":["employee","employment","employed"],"why":"Its workers chỉ người lao động thuộc đơn vị sử dụng lao động. Employer là bên thuê họ.","vi":"người sử dụng lao động"}],
["I'll introduce you to the employee after lunch.",{"w":"employee","p":"Every new ___ receives an ID badge on their first day of work.","opts":["employment","employ","employed"],"why":"Every new cần danh từ số ít chỉ người bắt đầu công việc.","vi":"nhân viên"}],
["I saw your advertisement in the local paper.",{"w":"advertisement","p":"I applied for the job after seeing your ___ in the local newspaper.","opts":["advertise","advertised","advertiser fee"],"why":"An advertisement in the newspaper là một mẩu quảng cáo đăng trên báo.","vi":"mẩu quảng cáo"}],
["The spring catalog is now available online.",{"w":"catalog","p":"Our spring ___ lists over 200 products with prices and photographs.","opts":["category","caterer","catering"],"why":"Danh mục cung cấp hình ảnh và giá cho từng sản phẩm, khác với category là nhóm sản phẩm.","vi":"danh mục sản phẩm"}],
["We accepted their offer before lunch.",{"w":"offer","p":"The seller accepted our ___ of $300,000 for the property.","opts":["office","officer","official"],"why":"Accept an offer of kèm số tiền là chấp nhận mức giá được đề nghị.","vi":"mức giá đề nghị"}],
["The battery comes with a two-year warranty.",{"w":"warranty","p":"The battery is still under ___, so the repair won’t cost you anything.","opts":["warning","withdrawal","warehouse"],"why":"Under warranty nghĩa là vẫn trong thời hạn được bảo hành.","vi":"bảo hành"}],
["The manager handled my complaint personally.",{"w":"complaint","p":"The manager investigated a guest’s ___ about a leaking shower.","opts":["complain","complained","complains"],"why":"Investigate a complaint about something là điều tra một khiếu nại cụ thể.","vi":"khiếu nại"}],
["Listen for the boarding announcement.",{"w":"announcement","p":"Listen for the boarding ___ before lining up at the gate.","opts":["announce","announced","announces"],"why":"Boarding announcement là thông báo mời hành khách lên máy bay.","vi":"thông báo"}],
["We revised our sales forecast for June.",{"w":"forecast","p":"The unusually cold weather led us to revise our sales ___ for June.","opts":["receipt","warehouse","commission rate"],"why":"Revise a forecast là cập nhật dự báo khi các điều kiện thay đổi.","vi":"dự báo"}],
["The board approved our proposal yesterday.",{"w":"proposal","p":"The committee rejected the ___ to close the library on Saturdays.","opts":["propose","proposed","proposes"],"why":"Proposal to do something là đề xuất thực hiện một việc. Rejected cho biết đề xuất bị bác bỏ.","vi":"đề xuất"}],
["Over a thousand people completed the survey.",{"w":"survey","p":"Over a thousand commuters responded to the ___ on bus fares.","opts":["surveyor","surveillance","surveying equipment"],"why":"Respond to a survey là tham gia trả lời khảo sát. Commuters là người thường xuyên đi lại.","vi":"khảo sát"}],
["Your leave request has been approved.",{"w":"request","p":"Your leave ___ has been approved for the first week of July.","opts":["receipt","reporting","refund"],"why":"Leave request là đơn xin nghỉ phép. Has been approved nghĩa là đã được duyệt.","vi":"đơn đề nghị"}],
["The elevator is closed for routine maintenance.",{"w":"maintenance","p":"The elevator will be offline for scheduled ___ from nine to eleven.","opts":["maintain","maintained","maintains"],"why":"Scheduled maintenance là bảo trì theo lịch định sẵn.","vi":"bảo trì"}],
["The building passed its safety inspection.",{"w":"inspection","p":"The building passed its fire safety ___ on the first attempt.","opts":["inspect","inspected","inspecting"],"why":"Pass an inspection là vượt qua đợt kiểm tra. Fire safety chỉ nội dung kiểm tra.","vi":"đợt kiểm tra"}],
["Road construction starts on Monday.",{"w":"construction","p":"Road ___ will begin on Monday and last for three months.","opts":["construct","constructed","constructs"],"why":"Road construction là việc làm đường. Will begin cần cụm danh từ làm chủ ngữ.","vi":"xây dựng"}],
["The price includes delivery and installation.",{"w":"installation","p":"The price includes delivery and ___ of the washing machine.","opts":["install","installed","installs"],"why":"Sau and cần danh từ song song với delivery. Installation là dịch vụ lắp đặt.","vi":"lắp đặt"}],
["We stopped production to fix a faulty machine.",{"w":"production","p":"The factory stopped ___ for an hour to replace a broken conveyor belt.","opts":["produce","productive","productively"],"why":"Stop production là ngừng sản xuất. Sự cố băng chuyền khiến nhà máy tạm dừng.","vi":"sản xuất"}],
["The carpet needs professional cleaning.",{"w":"cleaning","p":"The lease requires professional carpet ___ before tenants move out.","opts":["cleanly","cleaned","cleans"],"why":"Carpet cleaning là dịch vụ giặt thảm. Professional bổ nghĩa cho cụm danh từ này.","vi":"việc giặt thảm"}],
["New staff receive two weeks of training.",{"w":"training","p":"New cashiers receive two weeks of ___ before handling payments alone.","opts":["trained","trainers","trains"],"why":"Two weeks of training chỉ thời gian đào tạo nhân viên mới.","vi":"đào tạo"}],
["The new packaging uses less plastic.",{"w":"packaging","p":"The new ___ uses less plastic while protecting the glass bottles in transit.","opts":["packaged","packs","packers"],"why":"Uses cần chủ ngữ số ít hoặc không đếm được. Packaging chỉ vật liệu bao gói bảo vệ sản phẩm.","vi":"bao bì"}],
["Please show your badge to security.",{"w":"security","p":"Visitors must show their badges to ___ before entering the lab.","opts":["secure","securely","securing"],"why":"Security ở đây chỉ bộ phận an ninh kiểm soát người ra vào.","vi":"bộ phận an ninh"}],
["The hotel provides free transportation to the airport.",{"w":"transportation","p":"The hotel provides free ___ to the airport in a nine-seat van.","opts":["translation","accommodation","insurance"],"why":"In a nine-seat van cho biết khách được đưa đón bằng xe chín chỗ.","vi":"dịch vụ đưa đón"}],
["The company president welcomed the new employees in person.",{"w":"president","p":"The company ___ signed the merger agreement on behalf of the board.","opts":["presidency","presidential","preside"],"why":"Company president là chức danh người ký thay mặt hội đồng. Presidency chỉ chức vụ hoặc nhiệm kỳ.","vi":"chủ tịch"}],
["I'll introduce you to the executive after lunch.",{"w":"executive","p":"As a senior ___, Lena helps set the company’s long-term strategy.","opts":["execution","execute","executed"],"why":"A senior executive là một lãnh đạo cấp cao tham gia định hướng chiến lược.","vi":"lãnh đạo cấp cao"}],
["Please ask the vice president to call me back.",{"w":"vice president","p":"The ___ chaired the meeting while the president was abroad.","opts":["vice presidency","presidential election","board resolution"],"why":"Vice president là cấp phó có thể thay chủ tịch điều hành cuộc họp.","vi":"phó chủ tịch"}],
["Has anyone heard from the branch manager this morning?",{"w":"branch manager","p":"The bank promoted its head teller to ___ of the downtown location.","opts":["branch office","management fee","branch network"],"why":"Promote someone to đi với chức danh mới. Downtown location là chi nhánh ở trung tâm.","vi":"quản lý chi nhánh"}],
["The sales manager will join us by video call.",{"w":"sales manager","p":"Our ___ sets monthly targets for the sales team and reviews their performance.","opts":["sales report","sales target","sales forecast"],"why":"Cần người quản lý đặt chỉ tiêu và đánh giá thành tích của đội bán hàng.","vi":"trưởng phòng kinh doanh"}],
["The team leader asked for a copy of the contract.",{"w":"team leader","p":"At the start of each shift, the ___ assigns tasks to the rest of the crew.","opts":["teamwork","team meeting","leadership"],"why":"Assign tasks là phân công nhiệm vụ. Crew chỉ các thành viên nhận việc từ trưởng nhóm.","vi":"trưởng nhóm"}],
["I'll introduce you to the chief executive after lunch.",{"w":"chief executive","p":"The board appointed a new ___ to lead the entire company.","opts":["executive summary","executive decision","executive office"],"why":"Appoint someone to lead là bổ nhiệm người lãnh đạo. Executive summary là bản tóm tắt.","vi":"tổng giám đốc"}],
["Please ask the department head to call me back.",{"w":"department head","p":"Each ___ must submit a budget for the department they manage.","opts":["department store","head office","budget proposal"],"why":"They manage cho biết chủ ngữ là người điều hành một bộ phận.","vi":"trưởng bộ phận"}],
["Has anyone heard from the coordinator this morning?",{"w":"coordinator","p":"The event ___ arranged the venue, contacted speakers and organized transport.","opts":["coordination","coordinate","coordinated"],"why":"Ba nhiệm vụ liên quan đến tổ chức sự kiện đều thuộc vai trò điều phối viên.","vi":"điều phối viên"}],
["The administrator will join us by video call.",{"w":"administrator","p":"Ask the system ___ to reset your password and restore access.","opts":["administration","administrative","administer"],"why":"System administrator chỉ người quản trị có quyền khôi phục truy cập.","vi":"quản trị viên"}],
["I'll introduce you to the secretary after lunch.",{"w":"secretary","p":"The board’s ___ took minutes and sent copies to all members.","opts":["secret","section","security deposit"],"why":"Take minutes là ghi biên bản, một nhiệm vụ điển hình của thư ký.","vi":"thư ký"}],
["Please ask the clerk to call me back.",{"w":"clerk","p":"The records ___ filed the signed forms in alphabetical order.","opts":["clerkship","filing system","record book"],"why":"Records clerk là nhân viên văn thư có nhiệm vụ sắp xếp hồ sơ.","vi":"nhân viên văn thư"}],
["Has anyone heard from the courier this morning?",{"w":"courier","p":"The ___ asked me to sign for the package before handing it over.","opts":["currency","customs form","shipping label"],"why":"Sign for a package là ký nhận hàng trực tiếp từ người giao.","vi":"nhân viên chuyển phát"}],
["The operator will join us by video call.",{"w":"operator","p":"Dial zero to speak to an ___ who can connect you to the right extension.","opts":["operation","operating","option"],"why":"Extension là số máy lẻ. Operator là người nối máy cho người gọi.","vi":"tổng đài viên"}]
])
upgrade.seed=function(s){
 let n=0
 for(const ch of s)n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0
 return n
}
upgrade.stable=function(options,seed){
 return options.slice().sort((x,y)=>this.seed(x+'|'+seed)-this.seed(y+'|'+seed)||x.localeCompare(y))
}

Object.assign(upgrade,{
 paintKey(){return session.si+'-'+session.bi},
 paintRange(root,r,line){
  const nodes=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(w.nextNode()){
   const n=w.currentNode
   if(!n.parentElement.closest('button,summary,label,audio')&&r.intersectsNode(n))nodes.push([n,n===r.startContainer?r.startOffset:0,n===r.endContainer?r.endOffset:n.length])
  }
  for(const [n,a,b] of nodes)if(b>a){
   const t=document.createRange();t.setStart(n,a);t.setEnd(n,b)
   const tag=document.createElement(line?'u':'mark')
   tag.className='examPaint';t.surroundContents(tag)
  }
 },
 restorePaint(){
  const root=main.querySelector('.reading')
  if(!root)return
  for(const [offset,length,line,hash] of session.paint?.[this.paintKey()]||[]){
   if(this.seed(root.textContent.slice(offset,offset+length))!==hash)continue
   const r=document.createRange(),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   let pos=0,started=false
   while(w.nextNode()){
    const n=w.currentNode,next=pos+n.length
    if(!started&&next>offset){r.setStart(n,offset-pos);started=true}
    if(started&&next>=offset+length){r.setEnd(n,offset+length-pos);this.paintRange(root,r,line);break}
    pos=next
   }
  }
 },
 subtitles(audio){
  let rows=[],active=-1,stopAt=null
  const box=el('subLab')
  box.innerHTML='<button class="link" id="splitPauses">Tách đoạn theo khoảng lặng</button><small>Ước tính điểm ngắt từ âm lượng, có thể không trùng ranh giới câu. Không tạo lời thoại.</small><label>Phụ đề SRT hoặc VTT của tệp<input type="file" accept=".srt,.vtt" id="labSubs"></label><label><input type="checkbox" id="labPause" checked> Tự dừng sau mỗi câu</label><p id="labCue" lang="en" role="status"></p><div class="filters"><button id="prevCue">Câu trước</button><button id="repeatCue">Nghe lại câu</button><button id="nextCue">Câu sau</button></div>'
  const status=el('labCue'),pause=el('labPause')
  el('splitPauses').onclick=()=>{
   if(!audio.segments?.length){status.textContent='Chờ tải âm thanh hoặc dùng phụ đề nếu không phát hiện được giọng nói.';return}
   audio.pause();rows=audio.segments;active=-1;stopAt=null;el('labSubs').value=''
   status.textContent='Đã tách '+rows.length+' đoạn. Chọn Câu sau để nghe từ đầu.'
  }
  function jump(i){
   if(!rows[i]||!audio.duration)return
   active=i;audio.currentTime=rows[i].from
   status.textContent=rows[i].text;stopAt=rows[i].to
   audio.play().catch(()=>status.textContent='Bấm phát trên thanh âm thanh.')
  }
  el('prevCue').onclick=()=>jump(Math.max(0,active-1))
  el('repeatCue').onclick=()=>jump(Math.max(0,active))
  el('nextCue').onclick=()=>jump(active+1)
  el('labSubs').onchange=async e=>{
   const file=e.target.files[0]
   if(!file)return
   audio.pause();rows=[];active=-1;stopAt=null
   if(file.size>1000000){status.textContent='Chọn phụ đề dưới 1 MB.';return}
   const seconds=s=>s.replace(',','.').split(':').reduce((n,x)=>n*60+Number(x),0)
   for(const block of (await file.text()).replace(/\r/g,'').split(/\n[ \t]*\n+/)){
    const lines=block.trim().split('\n'),j=lines.findIndex(x=>x.includes('-->'))
    if(j<0)continue
    const times=lines[j].match(/(?:\d+:)?\d{2}:\d{2}[.,]\d{3}/g)
    if(times?.length!==2)continue
    const [from,to]=times.map(seconds),text=lines.slice(j+1).join('\n').replace(/<[^>]*>/g,'')
    if(from<to&&text)rows.push({from,to,text})
   }
   rows.sort((a,b)=>a.from-b.from)
   status.textContent=rows.length?'Đã đọc '+rows.length+' câu. Bấm Nghe lại câu để bắt đầu.':'Không tìm thấy mốc thời gian hợp lệ.'
  }
  audio.addEventListener('seeking',()=>{if(Math.abs(audio.currentTime-rows[active]?.from)>0.01)stopAt=null})
  audio.addEventListener('timeupdate',()=>{
   if(!rows.length||!box.isConnected||audio.paused)return
   const t=audio.currentTime
   if(stopAt!==null&&t>=stopAt&&pause.checked&&!audio.paused){
    audio.pause();audio.currentTime=stopAt;stopAt=null;return
   }
   const i=rows.findLastIndex(x=>x.from<=t)
   if(i>=0&&t<rows[i].to){
    active=i;stopAt=rows[i].to;status.textContent=rows[i].text
   }else if(!audio.paused)status.textContent=''
  })
  return ()=>{active=-1;rows=[];stopAt=null;status.textContent='';el('labSubs').value=''}
 },
 confused(){
  const rows=Object.entries(learning.cards).filter(([k,c])=>deck[k]&&c.misses>=2)
   .sort((a,b)=>b[1].misses-a[1].misses)
  this.hard=rows.filter(([k,c])=>c.follow&&c.follow<=dayKey()).map(([k])=>deck[k])
  desk.modal('Thẻ dễ nhầm','<p>Thẻ sai từ hai lần được ôn riêng sau 1, 3 và 7 ngày trả lời đúng liên tiếp. Sai lại sẽ bắt đầu lại lịch này.</p>'+
   (this.hard.length?'<button class="primary" onclick="desk.dialog.close();flash.topic=null;cardQueue=upgrade.hard.slice(0,20);cardCount=cardQueue.length;flash()">Ôn '+Math.min(20,this.hard.length)+' thẻ đến hạn</button>':'<p>Chưa có thẻ đến hạn.</p>')+
   rows.map(([k,c])=>'<p>'+safe(deck[k].en)+' · '+c.misses+' lần sai · '+safe(c.follow||'Đã qua ba lần ôn')+'</p>').join(''))
 }
})

for(const [source,item] of [
["The editor asked for a copy of the contract.",{"w":"editor","p":"The ___ cut two paragraphs from my article to make it fit on one page.","opts":["edition","editorial policy","editing software license"],"why":"Cut paragraphs là lược bỏ các đoạn văn, một công việc biên tập.","vi":"biên tập viên"}],
["I'll introduce you to the consultant after lunch.",{"w":"consultant","p":"We hired an outside ___ to advise us on reducing energy costs.","opts":["consultation","consulting","consulted"],"why":"An outside consultant là chuyên viên tư vấn bên ngoài. Consultation là buổi tư vấn.","vi":"chuyên viên tư vấn"}],
["Please ask the guard to call me back.",{"w":"guard","p":"The security ___ checked my badge before letting me through the gate.","opts":["deposit","code","guardrail"],"why":"Người kiểm soát lối ra vào và kiểm tra thẻ là security guard.","vi":"nhân viên bảo vệ"}],
["Has anyone heard from the janitor this morning?",{"w":"janitor","p":"The school ___ mopped the hallway after a pipe burst.","opts":["accountant","principal’s office","playground"],"why":"Mop the hallway nghĩa là lau sàn hành lang. Đây là công việc của nhân viên tạp vụ.","vi":"nhân viên tạp vụ"}],
["The chauffeur will join us by video call.",{"w":"chauffeur","p":"Our ___ was waiting beside the limousine with a sign bearing my name.","opts":["passenger seat","commuter pass","mechanic’s bill"],"why":"Người đứng đón khách bên xe limousine là chauffeur, tài xế được thuê lái xe riêng.","vi":"tài xế riêng"}],
["A teaching qualification is required for this role.",{"w":"qualification","p":"A recognized teaching ___ is essential for this post.","opts":["qualified","qualify","qualifies"],"why":"A recognized teaching cần danh từ chỉ chứng chỉ đã được công nhận.","vi":"chứng chỉ chuyên môn"}],
["Do you have any experience in retail?",{"w":"experience","p":"No previous retail ___ is necessary. We provide full training.","opts":["experienced","experiencing","expertly"],"why":"Retail experience là kinh nghiệm bán lẻ, có thể đi với no previous để nói không yêu cầu kinh nghiệm.","vi":"kinh nghiệm"}],
["Listening is a skill you can develop.",{"w":"skill","p":"Active listening is a ___ you can improve with practice.","opts":["skilled","skillfully","skills"],"why":"Sau a cần danh từ số ít. Improve with practice chỉ kỹ năng có thể rèn luyện.","vi":"kỹ năng"}],
["She earned a degree in nursing while working nights.",{"w":"degree","p":"She earned a bachelor’s ___ in nursing while working nights.","opts":["grade","graduates","graduate"],"why":"Earn a bachelor’s degree in là lấy bằng cử nhân thuộc một lĩnh vực.","vi":"bằng đại học"}],
["We test language ability through a short interview.",{"w":"language ability","p":"The interview includes a conversation in Spanish to assess your ___.","opts":["travel expenses","computer access","employment dates"],"why":"A conversation in Spanish là cách kiểm tra khả năng sử dụng ngoại ngữ.","vi":"khả năng ngôn ngữ"}],
["We need someone with expertise in logistics.",{"w":"expertise","p":"We need someone with technical ___ in cold storage systems.","opts":["expert","experts","expertly"],"why":"Technical bổ nghĩa cho danh từ chỉ kiến thức chuyên sâu. Expert là người có kiến thức ấy.","vi":"chuyên môn"}],
["The position requires fluency in French.",{"w":"fluency","p":"The position requires ___ in both spoken and written French.","opts":["fluent","fluently","speak"],"why":"Fluency in a language nghĩa là khả năng sử dụng ngôn ngữ trôi chảy.","vi":"độ lưu loát"}],
["His outgoing personality suits a sales role.",{"w":"personality","p":"His outgoing ___ puts nervous customers at ease.","opts":["personally","personal","personalize"],"why":"Outgoing mô tả tính cách cởi mở. Put someone at ease là giúp người khác thấy thoải mái.","vi":"tính cách"}],
["Which achievement are you most proud of?",{"w":"achievement","p":"Winning the regional design award was her proudest professional ___.","opts":["achieve","achievable","achieved"],"why":"Professional achievement là thành tựu trong công việc, ở đây là chiến thắng tại cuộc thi.","vi":"thành tích"}],
["Tell us about your professional background.",{"w":"background","p":"Her ___ in journalism helped her ask precise questions during interviews.","opts":["background check","backlog","backpack"],"why":"A background in journalism nói về kinh nghiệm và quá trình làm nghề báo.","vi":"nền tảng chuyên môn"}],
["I moved to the city to look for work.",{"w":"look for work","p":"After the factory closed, I moved to the city to ___ as a mechanic.","opts":["look after work","look into working hours","look up a number"],"why":"Look for nghĩa là tìm kiếm. As a mechanic chỉ công việc mà người nói muốn tìm.","vi":"tìm việc"}],
["Please fill out a form at reception.",{"w":"fill out a form","p":"Before seeing the dentist, please ___ with your name and medical history.","opts":["fill in for a colleague","file a complaint","book a flight"],"why":"Fill out là điền thông tin vào một mẫu có sẵn. Fill in for someone là làm thay ai.","vi":"điền biểu mẫu"}],
["Can I apply for a job without a degree?",{"w":"apply for a job","p":"Can I ___ through your careers page even if I haven’t graduated yet?","opts":["apply to a job title","appoint a manager","approve a budget"],"why":"Apply for đi với vị trí muốn ứng tuyển. Careers page là trang tuyển dụng.","vi":"ứng tuyển"}],
["Could you call back after lunch?",{"w":"call back","p":"I’m in a meeting. Could you ___ in ten minutes?","opts":["call off","call for","call out"],"why":"Call back là gọi lại sau. Call off là hủy một kế hoạch.","vi":"gọi lại"}],
["How do I attach a file to this email?",{"w":"attach a file","p":"Click the paper clip icon to ___ to your message.","opts":["activate a pass","accept a call","arrange a visit"],"why":"Biểu tượng kẹp giấy thường dùng để đính kèm tệp vào thư.","vi":"đính kèm tệp"}],
["We'd like to arrange an interview for Friday.",{"w":"arrange an interview","p":"We liked your résumé and would like to ___ with our hiring panel.","opts":["arrive an hour early","approve a refund","arrange a shipment"],"why":"Hiring panel là hội đồng tuyển dụng. Sau khi xem CV, họ muốn hẹn phỏng vấn.","vi":"sắp xếp phỏng vấn"}],
["Do I need to dress formally for the interview?",{"w":"dress formally","p":"Should I ___ for the interview, or are jeans acceptable?","opts":["dress formal","wear formally","dressed formally"],"why":"Dress là động từ nên dùng trạng từ formally. Jeans tạo thế đối lập với trang phục trang trọng.","vi":"mặc trang phục lịch sự"}],
["Don't accept an offer until you've read the contract.",{"w":"accept an offer","p":"Read the contract carefully before you ___ of employment.","opts":["accepts an offer","accepting an offer","accept a candidate"],"why":"An offer of employment là lời mời làm việc. Chủ ngữ you đi với accept.","vi":"nhận lời đề nghị"}],
["When should I discuss salary with the recruiter?",{"w":"discuss salary","p":"At what stage of the interview should I ___ with the recruiter if I want to negotiate my pay?","opts":["discuss about salary","discussed salary","discussing salary"],"why":"Discuss là ngoại động từ, dùng trực tiếp với salary mà không thêm about.","vi":"thảo luận lương"}],
["I'll follow up by email next week.",{"w":"follow up","p":"If you haven’t heard from the recruiter in a week, ___ with a brief email.","opts":["fall behind","fill out","turn down"],"why":"Follow up with an email là gửi thư hỏi tiếp sau lần liên lạc trước.","vi":"liên hệ tiếp"}],
["Where should we advertise a position for a chef?",{"w":"advertise a position","p":"Which job board should we use to ___ for a pastry chef?","opts":["adjust an invoice","advertise for a menu","appoint a vacancy"],"why":"Job board là nơi đăng tuyển. Advertise a position nghĩa là thông báo có vị trí cần người.","vi":"đăng tin tuyển dụng"}],
["We screen applicants by phone first.",{"w":"screen applicants","p":"Before the first interview, recruiters ___ by checking their qualifications against the job description.","opts":["sign contracts","assign shifts","renew leases"],"why":"Screen applicants là sàng lọc hồ sơ bằng cách đối chiếu năng lực với yêu cầu công việc.","vi":"sàng lọc ứng viên"}],
["Does your company check references before hiring?",{"w":"check references","p":"Our recruiters ___ by calling former supervisors before making a job offer.","opts":["check in luggage","change departments","charge interest"],"why":"Check references là xác minh thông tin ứng viên qua những người từng làm việc với họ.","vi":"kiểm tra thông tin tham chiếu"}],
["We'll contact candidates once the shortlist is ready.",{"w":"contact candidates","p":"Once the shortlist is ready, we’ll ___ by email to invite them to an interview.","opts":["contact with candidates","contacting candidates","contacted candidates"],"why":"Sau will dùng nguyên mẫu. Contact đi trực tiếp với tân ngữ, không cần with.","vi":"liên hệ ứng viên"}],
["Let's set a date for the final interview.",{"w":"set a date","p":"Let’s compare our calendars and ___ for the final interview.","opts":["set up a desk","settle a bill","sign a lease"],"why":"Compare calendars giúp tìm ngày phù hợp cho cả hai bên. Set a date là ấn định ngày.","vi":"ấn định ngày"}],
["Two of us conduct interviews together.",{"w":"conduct interviews","p":"Our recruiters ___ in pairs so one person can ask questions while the other takes notes.","opts":["conducting interviews","conducts interviews","conduction interviews"],"why":"Our recruiters là số nhiều nên dùng conduct. In pairs nghĩa là làm theo cặp.","vi":"tiến hành phỏng vấn"}],
["The panel will select a candidate on Friday.",{"w":"select a candidate","p":"After meeting all five finalists, the panel must ___ for the single vacancy.","opts":["selecting a candidate","selects a candidate","selection of a candidate"],"why":"Must đi với nguyên mẫu. Single vacancy cho biết chỉ một người được chọn.","vi":"chọn ứng viên"}],
["Can we send an offer this afternoon?",{"w":"send an offer","p":"We’ve agreed on a starting salary. Can we ___ to our preferred candidate today?","opts":["send a shipment","sign an invoice","serve a meal"],"why":"Sau khi thống nhất lương, công ty có thể gửi lời mời làm việc chính thức.","vi":"gửi lời mời làm việc"}],
["We usually hire staff before the holiday rush.",{"w":"hire staff","p":"To serve more customers in December, the shop needs to ___ for the holiday rush.","opts":["hire staffing costs","hiring staff","hires staff"],"why":"Need to theo sau bởi nguyên mẫu. Staff chỉ tập thể nhân viên cần tuyển thêm.","vi":"tuyển nhân viên"}],
["It takes time to train employees on new equipment.",{"w":"train employees","p":"It takes two days to ___ to operate the new forklift safely.","opts":["training employees","train employment","trained employees"],"why":"Train someone to do something là đào tạo ai thực hiện một nhiệm vụ.","vi":"đào tạo nhân viên"}],
["The hourly wage goes up after three months.",{"w":"wage","p":"The hourly ___ rises from $16 to $18 after three months.","opts":["fare","rent","commission rate"],"why":"Hourly wage là tiền công cho mỗi giờ làm việc. Fare là tiền vé.","vi":"tiền công"}],
["Everyone received a year-end bonus.",{"w":"bonus","p":"Staff received a one-time ___ for exceeding the annual sales target.","opts":["penalty","shortfall","withdrawal"],"why":"Exceed a target là vượt chỉ tiêu. One-time bonus là khoản thưởng một lần.","vi":"tiền thưởng"}],
["New employees get a uniform allowance.",{"w":"allowance","p":"New employees get a uniform ___ to help pay for work clothes.","opts":["attendance","absence","admission"],"why":"Uniform allowance là khoản hỗ trợ mua đồng phục.","vi":"phụ cấp"}],
["Does your health insurance cover eye exams?",{"w":"health insurance","p":"Does your ___ cover the cost of an annual eye exam?","opts":["travel itinerary","hourly wage","staff handbook"],"why":"Cover the cost of nghĩa là chi trả chi phí. Khám mắt thuộc quyền lợi bảo hiểm sức khỏe.","vi":"bảo hiểm sức khỏe"}],
["I have three days of paid leave left.",{"w":"paid leave","p":"I still have three days of ___ left, so I can take a holiday without losing income.","opts":["unpaid leave","night work","sick pay deductions"],"why":"Without losing income nghĩa là vẫn nhận lương trong thời gian nghỉ.","vi":"ngày nghỉ có lương"}],
["Mai returns from maternity leave next week.",{"w":"maternity leave","p":"Mai is taking ___ after the birth of her daughter.","opts":["annual inventory","minute notes","market share"],"why":"After the birth of her daughter cho biết Mai nghỉ để chăm con mới sinh.","vi":"nghỉ thai sản"}],
["He asked for a pay raise after taking on more work.",{"w":"pay raise","p":"After taking on a second team, he asked for a ___ to reflect his extra responsibilities.","opts":["payment deadline","pay cut","price reduction"],"why":"A pay raise là khoản tăng lương. A pay cut lại làm thu nhập giảm.","vi":"khoản tăng lương"}],
["My father lives on a small pension.",{"w":"pension","p":"Since retiring, my father has lived on a small monthly ___.","opts":["tuition fee","job offer","sales target"],"why":"Live on a pension là trang trải cuộc sống bằng lương hưu.","vi":"lương hưu"}],
["The travel allowance covers train tickets but not taxis.",{"w":"travel allowance","p":"Our ___ covers train tickets for business trips but excludes taxi fares.","opts":["meal allowance","uniform allowance","health insurance"],"why":"Tickets và fares chỉ chi phí đi lại. Meal allowance dành cho bữa ăn.","vi":"phụ cấp đi lại"}],
["Staff working late receive a meal allowance.",{"w":"meal allowance","p":"Staff on late shifts receive a ___ to pay for dinner.","opts":["travel pass","parking permit","training certificate"],"why":"To pay for dinner xác định phụ cấp này dành cho bữa ăn.","vi":"phụ cấp ăn uống"}],
["Can you cover my shift tomorrow?",{"w":"shift","p":"Could you cover my ___ tomorrow from two to six?","opts":["salary","annual review","lunch order"],"why":"Cover someone’s shift nghĩa là làm thay ca của người khác.","vi":"ca làm"}],
["I sleep during the day when I'm on the night shift.",{"w":"night shift","p":"I sleep during the day whenever I’m on the ___ from 10 p.m. to 6 a.m.","opts":["morning shift","day shift","lunch break"],"why":"Khoảng thời gian từ tối đến sáng hôm sau là ca đêm.","vi":"ca đêm"}],
["The morning shift starts at six.",{"w":"morning shift","p":"The ___ runs from six until noon, just before the afternoon crew arrives.","opts":["night shift","evening shift","midnight break"],"why":"Until noon là đến giữa trưa. Ca làm trước buổi chiều là ca sáng.","vi":"ca sáng"}],
["Do we get paid extra for overtime?",{"w":"overtime","p":"Does the company pay extra for ___ beyond the standard 40-hour week?","opts":["part-time contracts","paid holidays","lunch vouchers"],"why":"Beyond the standard 40-hour week chỉ thời gian làm thêm ngoài giờ quy định.","vi":"giờ làm thêm"}],
["We're testing a four-day workweek.",{"w":"workweek","p":"The company is testing a four-day ___ with Fridays off.","opts":["weekend trip","workstation","workload report"],"why":"Four-day workweek là tuần làm việc bốn ngày. Fridays off nghĩa là nghỉ các thứ Sáu.","vi":"tuần làm việc"}],
["Let's take a short break before we continue.",{"w":"break","p":"Let’s take a ten-minute ___ before we continue the workshop.","opts":["brake","breakdown","broke"],"why":"Take a break là tạm nghỉ. Brake phát âm giống break nhưng nghĩa là phanh xe.","vi":"khoảng nghỉ"}],
["Friday is my only day off this week.",{"w":"day off","p":"Friday is my only ___ this week. I’m working the other six days.","opts":["night shift","workday","shift change"],"why":"Làm sáu ngày còn lại nghĩa là thứ Sáu là ngày duy nhất được nghỉ.","vi":"ngày nghỉ"}],
["My new job offers flexible working hours.",{"w":"working hours","p":"Flexible ___ let me start at seven and finish in time to pick up my children.","opts":["safety rules","parking spaces","travel routes"],"why":"Flexible working hours cho phép linh động giờ bắt đầu và kết thúc làm việc.","vi":"giờ làm việc"}],
["I picked up my glasses during my lunch break.",{"w":"lunch break","p":"I picked up my glasses during my ___ and was back at my desk by 1 p.m.","opts":["night shift","annual review","evening class"],"why":"During my lunch break là trong giờ nghỉ ăn trưa. Back by 1 p.m. là trở lại trước hoặc lúc một giờ.","vi":"giờ nghỉ trưa"}],
["With remote work, I save an hour a day on travel.",{"w":"remote work","p":"Thanks to ___, I can do my job from home and avoid the daily commute.","opts":["a longer commute","a parking pass","a travel allowance"],"why":"Remote work cho phép làm việc ngoài văn phòng, nên không cần đi lại mỗi ngày.","vi":"làm việc từ xa"}],
["She earned a promotion after leading the project.",{"w":"promotion","p":"Her ___ to senior analyst came after she led the project successfully.","opts":["promote","promoted","promotional"],"why":"Promotion to theo sau bởi chức vụ cao hơn. Sau her cần danh từ.","vi":"sự thăng chức"}],
["He requested a transfer to the Hanoi office.",{"w":"transfer","p":"He requested a ___ from our Hanoi branch to our Da Nang branch.","opts":["travel refund","transaction fee","training manual"],"why":"A transfer from A to B là việc chuyển từ nơi làm việc này sang nơi khác.","vi":"sự điều chuyển"}],
["I handed in my resignation this morning.",{"w":"resignation","p":"I handed in my ___ and gave the company a month’s notice.","opts":["resign","resigned","resigning"],"why":"Hand in one’s resignation là nộp đơn xin nghỉ. A month’s notice là báo trước một tháng.","vi":"đơn xin nghỉ việc"}],
["He plans to travel after retirement.",{"w":"retirement","p":"She plans to travel once she reaches ___ age.","opts":["retire","retired from","retiring from"],"why":"Retirement age là tuổi nghỉ hưu, một cụm danh từ cố định.","vi":"nghỉ hưu"}],
["New employees spend three months on probation.",{"w":"probation","p":"New hires spend three months on ___ before their positions become permanent.","opts":["probable","probability","proposal"],"why":"On probation nghĩa là đang trong thời gian thử việc, trước khi được nhận chính thức.","vi":"thời gian thử việc"}],
["Repeated absences led to his dismissal.",{"w":"dismissal","p":"Repeated unauthorized absences led to his ___ from the company.","opts":["dismiss","dismissed","dismissive"],"why":"Led to his cần danh từ. Dismissal from a company là việc bị công ty sa thải.","vi":"việc sa thải"}],
["Is there still a vacancy in the sales team?",{"w":"vacancy","p":"Is there still a ___ on the sales team, or has the position been filled?","opts":["vacant","vacate","vacantly"],"why":"A vacancy là một vị trí còn trống. Has been filled là đã tuyển được người.","vi":"vị trí trống"}],
["The company paid our relocation expenses.",{"w":"relocation","p":"The company covered my ___ expenses, including the cost of shipping my furniture to Hanoi.","opts":["relocate","relocated","relocates"],"why":"Relocation expenses là chi phí chuyển nơi ở khi đổi địa điểm làm việc.","vi":"việc chuyển nơi ở vì công việc"}],
["Our recruitment drive attracted fifty applicants.",{"w":"recruitment","p":"Our campus ___ drive attracted fifty graduates looking for their first jobs.","opts":["recruited","recruits","recruiting for"],"why":"Recruitment drive là chiến dịch tuyển dụng. Campus cho biết hoạt động diễn ra tại trường.","vi":"hoạt động tuyển dụng"}],
["The team deserves recognition for its hard work.",{"w":"recognition","p":"The team deserves ___ for completing the project ahead of schedule.","opts":["recognize","recognized","recognizing it"],"why":"Deserve recognition for là xứng đáng được ghi nhận vì thành tích nào đó.","vi":"sự ghi nhận"}],
["I like working with her because she's so punctual.",{"w":"punctual","p":"The new driver is always ___, arriving exactly when promised.","opts":["punctually","punctuality","punctuate"],"why":"Sau is cần tính từ. Exactly when promised nghĩa là đúng thời điểm đã hẹn.","vi":"đúng giờ"}],
["Our new colleague seems very reliable.",{"w":"reliable","p":"Our new supplier is remarkably ___. We haven’t had a single late delivery.","opts":["reliably","reliability","rely"],"why":"Remarkably bổ nghĩa cho tính từ reliable. Giao hàng đúng hẹn là dấu hiệu đáng tin cậy.","vi":"đáng tin cậy"}],
["I've forwarded your email to human resources.",{"w":"human resources","p":"For questions about parental leave, contact ___ on the second floor.","opts":["building security","technical support","customer service"],"why":"Parental leave thuộc chính sách nghỉ phép của nhân viên, do bộ phận nhân sự phụ trách.","vi":"bộ phận nhân sự"}],
["Someone from accounting will call you this afternoon.",{"w":"accounting","p":"Please send your expense receipts to ___ so they can process your reimbursement.","opts":["public relations","product design","technical support"],"why":"Reimbursement là việc hoàn lại chi phí. Bộ phận kế toán xử lý biên lai và khoản hoàn trả.","vi":"bộ phận kế toán"}],
["My stapler is out of staples.",{"w":"stapler","p":"Could you refill the ___? It’s out of staples and I need to fasten these pages together.","opts":["paper tray","printer cartridge","tape dispenser"],"why":"Staples là kim bấm. Stapler là dụng cụ dùng kim để gắn các tờ giấy.","vi":"dụng cụ bấm kim"}],
["A red thumbtack marks our office on the map.",{"w":"thumbtack","p":"I used a red ___ to pin the notice to the corkboard.","opts":["rubber band","eraser","staple remover"],"why":"Pin something to a corkboard nghĩa là ghim một vật lên bảng bần.","vi":"đinh ghim"}],
["The invoices are in the blue binder.",{"w":"binder","p":"The signed invoices are filed in the blue ring ___ on the top shelf.","opts":["calculator","keyboard","printer"],"why":"Ring binder là bìa có còng để lưu tài liệu đã đục lỗ.","vi":"bìa còng"}],
["Who has the key to the filing cabinet?",{"w":"filing cabinet","p":"Who has the key to the locked ___ where we store personnel records?","opts":["office chair","paper tray","coffee machine"],"why":"Tủ hồ sơ có khóa là nơi cất hồ sơ nhân sự cần bảo mật.","vi":"tủ hồ sơ"}],
["I tossed the draft into the wastebasket.",{"w":"wastebasket","p":"I tossed the crumpled draft into the ___ beside my desk.","opts":["water cooler","wall clock","desk lamp"],"why":"Toss into là ném vào. Cục giấy nháp bị vò được bỏ vào sọt rác.","vi":"sọt rác"}],
["This marker has dried out.",{"w":"marker","p":"This dry-erase ___ has run out of ink. Can I borrow another one for the whiteboard?","opts":["eraser","ruler","paper clip"],"why":"Dry-erase marker là bút viết bảng trắng, có thể lau được.","vi":"bút viết bảng"}],
["Use a measuring tape to check the width.",{"w":"measuring tape","p":"Wrap a ___ around the cylinder to find its circumference.","opts":["metal ruler","sticky note","stapler"],"why":"Wrap around đòi hỏi dụng cụ mềm có thể quấn quanh vật để đo chu vi.","vi":"thước dây"}],
["The paper cutter is next to the printer.",{"w":"paper cutter","p":"Use the ___ beside the printer to trim these sheets to the same size.","opts":["file folder","ink cartridge","binder clip"],"why":"Trim sheets là xén giấy. Paper cutter là dụng cụ cắt giấy chuyên dụng.","vi":"dao cắt giấy"}],
["Check the bulletin board for shift changes.",{"w":"bulletin board","p":"Check the ___ near the time clock for notices about shift changes.","opts":["supply closet","shredder","parking meter"],"why":"Bulletin board là nơi dán thông báo. Notices about shift changes là thông tin đổi ca.","vi":"bảng thông báo"}],
["I wrote her number on my notepad.",{"w":"notepad","p":"I tore a sheet from my ___ and wrote down the caller’s number.","opts":["keyboard","headset","desktop monitor"],"why":"Tear a sheet from nghĩa là xé một tờ giấy từ tập giấy ghi chú.","vi":"tập giấy ghi chú"}],
["There's a paper jam in the copier.",{"w":"copier","p":"There’s a paper jam in the ___, so I can’t make the thirty copies we need.","opts":["projector","calculator","scanner stand"],"why":"Paper jam nghĩa là kẹt giấy. Make copies xác định thiết bị là máy photocopy.","vi":"máy photocopy"}]
])upgrade.edits.set(source,item)

// Detect sustained pauses from 20 ms RMS frames. These are listening segments,
// not speech recognition. No audio samples leave the browser.
upgrade.examMode=function(on){
 if(session.end||Object.keys(session.submitted).length||Object.keys(session.paused).length)return
 session.fullRun=on;session.strict=on
 if(on){session.si=0;session.bi=0}
 saveAttempt();ready()
}
upgrade.pauseCues=function(data,hz){
 const frame=Math.max(1,Math.round(hz/50)),levels=[]
 let peak=0
 for(let i=0;i<data.length;i+=frame){
  let sum=0
  for(let k=i;k<Math.min(data.length,i+frame);k++)sum+=data[k]*data[k]
  const level=Math.sqrt(sum/frame)
  levels.push(level);peak=Math.max(peak,level)
 }
 if(!peak)return []
 const floor=levels.slice().sort((a,b)=>a-b)[Math.floor(levels.length*.15)]
 const threshold=Math.min(peak*.16,Math.max(peak*.025,floor*2))
 const rows=[]
 let first=-1,last=-1
 const close=()=>{
  if(first>=0&&last-first>=5){
   const from=Math.max(0,(first-5)*frame/hz),to=Math.min(data.length/hz,(last+8)*frame/hz)
   rows.push({from,to,text:'Đoạn '+(rows.length+1)+' · '+from.toFixed(1)+' – '+to.toFixed(1)+' giây'})
  }
  first=last=-1
 }
 levels.forEach((v,i)=>{
  if(v>threshold){if(first<0)first=i;last=i}
  else if(last>=0&&i-last>=20)close()
 })
 close()
 return rows
}
upgrade.saved=function(){
 const entries=[
  ...Object.entries(this.d.cueNotes||{}).filter(([k,v])=>v&&this.speakingPrompts[Number(k)]).map(([k,v])=>({kind:'Ghi chú',title:'Speaking · '+this.speakingPrompts[k][0],body:v,open:()=>{desk.dialog.close();desk.speaking(Number(k))},remove:()=>delete this.d.cueNotes[k]})),
  ...Object.entries(this.d.essays||{}).filter(([k,v])=>v&&/^[0-4]$/.test(k)).map(([k,v])=>({kind:'Bài viết',title:'IELTS Task 2 · '+['Opinion','Discussion','Advantages and disadvantages','Problems and solutions','Two questions'][k],body:v,open:()=>{desk.dialog.close();desk.essay(Number(k))},remove:()=>delete this.d.essays[k]})),
  ...Object.entries(this.d.notes||{}).map(([path,note])=>({kind:'Ghi chú',title:this.d.pins?.[path]?.label||path,body:note,open:()=>{desk.dialog.close();desk.open({path})},remove:()=>delete this.d.notes[path]})),
  ...Object.values(this.d.pins||{}).map(r=>({kind:'Đã ghim',title:r.label||r.path,body:r.path,open:()=>{desk.dialog.close();desk.open(r)},remove:()=>delete this.d.pins[r.path]})),
  ...deck.filter(w=>learning.stars[w.key]).map(w=>({kind:'Thẻ',title:w.en,body:w.vi,open:()=>lookupBox(w.en),remove:()=>delete learning.stars[w.key]})),
  ...Object.entries(this.d.words||{}).map(([key,w])=>({kind:'Sổ từ',title:w.en,body:w.vi,open:()=>lookupBox(w.en),remove:()=>delete this.d.words[key]})),
  ...(this.d.excerpts||[]).map((r,i)=>({kind:'Đoạn trích',title:r.text,body:r.note,open:()=>desk.modal('Đoạn trích','<p>'+safe(r.context||r.text)+'</p><p>'+safe(r.note)+'</p><button class="link" onclick="upgrade.saved()">Quay lại</button>'),remove:()=>this.d.excerpts.splice(i,1)})),
  ...Object.entries(this.d.quizzes||{}).map(([key,r],i)=>({kind:'Bài dở',title:r.title,body:r.log.length+'/'+r.qs.length+' · '+new Date(r.start).toLocaleString('vi-VN'),open:()=>studyHub.resume(i),remove:()=>delete this.d.quizzes[key]}))
 ]
 desk.modal('Nội dung đã lưu','<input type="search" aria-label="Tìm nội dung đã lưu" id="savedTerm" placeholder="Từ, nghĩa, ghi chú hoặc tên bài"><div class="filters" id="savedTypes"></div><p role="status" id="savedTotal"></p><div id="savedItems"></div>')
 const input=el('savedTerm'),types=el('savedTypes'),out=el('savedItems')
 let filter=this.savedFilter||'Tất cả'
 input.value=this.savedTerm||''
 const draw=(limit=25)=>{
  this.savedTerm=input.value;this.savedFilter=filter
  const q=norm(input.value)
  const selected=entries.filter(r=>(filter==='Tất cả'||filter===r.kind)&&norm(r.title+' '+r.body).includes(q))
  el('savedTotal').textContent=selected.length+' mục'
  out.replaceChildren()
  for(const b of types.children)b.classList.toggle('active',b.textContent===filter)
  for(const r of selected.slice(0,limit)){
   const row=document.createElement('section');row.className='panel'
   row.innerHTML='<small>'+safe(r.kind)+'</small><button class="item">'+safe(r.title)+'</button><p>'+safe(r.body)+'</p><button class="link">Bỏ lưu</button>'
   row.querySelector('.item').onclick=r.open
   row.querySelector('.link').onclick=()=>{
    if(!confirm('Bỏ lưu “'+r.title.slice(0,90)+'”?'))return
    r.remove();desk.save();studyHub.refreshDrafts();this.saved()
   }
   out.append(row)
  }
  if(limit<selected.length){
   const b=document.createElement('button');b.textContent='Xem thêm';b.className='link';b.onclick=()=>draw(limit+25);out.append(b)
  }
 }
 for(const t of ['Tất cả','Thẻ','Sổ từ','Đoạn trích','Bài dở','Bài viết','Ghi chú','Đã ghim']){
  const b=document.createElement('button');b.textContent=t;b.onclick=()=>{filter=t;draw()};types.append(b)
 }
 input.oninput=()=>draw();draw()
}
upgrade.grammarNotes=function(s){
 const rules=[
 [/\b(?:will|can|could|may|might|must|should|would|shall)\s+(?:not\s+)?[a-z]+\b/i,'Xác định động từ khuyết thiếu. Động từ chính sau nó dùng dạng nguyên mẫu không có to.'],
 [/\b(?:have|has|had)\s+(?:already\s+|just\s+|never\s+)?(?:been|done|seen|gone|taken|made|given|lost|left|found|built|written|\w+ed)\b/i,'Kiểm tra cấu trúc hoàn thành với have, has hoặc had và phân từ quá khứ.'],
 [/\b(?:am|is|are|was|were|been)\s+(?:being\s+)?(?:given|sent|built|made|sold|written|\w+ed)\b/i,'Có thể là câu bị động. Kiểm tra xem chủ ngữ nhận tác động hay cụm từ chỉ trạng thái.'],
 [/\b(?:am|is|are|was|were)\s+\w+ing\b/i,'Tìm hành động đang diễn ra với be và động từ thêm ing.'],
 [/\b(?:unless|if)\b/i,'Phân biệt điều kiện và kết quả. Nếu if đi sau ask hoặc wonder, hãy kiểm tra xem đó có phải câu hỏi gián tiếp.'],
 [/\b(?:although|even though|though|whereas)\b/i,'Tìm hai ý tương phản và xác định ý chính.'],
 [/\b(?:because of|because|therefore|as a result)\b/i,'Đánh dấu nguyên nhân và kết quả. Because of đi với cụm danh từ, because đi với mệnh đề.'],
 [/\b(?:whose|which|who|whom)\b/i,'Kiểm tra xem từ này đặt câu hỏi hay mở đầu mệnh đề bổ nghĩa cho danh từ đứng trước.'],
 [/\b(?:by|without|after|before)\s+\w+ing\b/i,'Khi một động từ theo sau giới từ, động từ đó thường ở dạng V-ing.']
 ]
 const notes=[]
 for(const [pattern,tip] of rules){
  const m=s.match(pattern)
  if(m)notes.push('<p><b>'+safe(m[0])+'</b> · '+tip+'</p>')
 }
 return notes.join('')||'<p>Thử tìm động từ chính, sau đó xác định chủ ngữ và những cụm từ chỉ thời gian hoặc nơi chốn.</p>'
}
upgrade.translateLocal=async function(button,text){
 const box=button.nextElementSibling
 if(!globalThis.Translator){box.textContent='Trình duyệt chưa hỗ trợ dịch tại máy. Bạn vẫn có thể chạm từng từ để tra nghĩa.';return}
 button.disabled=true
 try{
  const pair={sourceLanguage:'en',targetLanguage:'vi'}
  const status=await Translator.availability(pair)
  if(status==='unavailable')throw Error()
  if(status==='downloadable'&&!confirm('Trình duyệt cần tải mô hình dịch Anh – Việt. Tiếp tục tải?'))return
  box.textContent='Đang chuẩn bị bản dịch trên máy…'
  this.localTranslator??=await Translator.create(pair)
  box.textContent=await this.localTranslator.translate(text)
 }catch{box.textContent='Chưa thể dịch tại máy. Kiểm tra hỗ trợ ngôn ngữ hoặc thử một đoạn ngắn hơn.'}
 finally{button.disabled=false}
}

// These are teaching examples, not examiner-rated scripts.
upgrade.models=[
[5,"Đọc lại câu đầu của mỗi đoạn. Bài có trả lời đề nhưng nhiều câu chỉ nhắc lại việc đường đông. Thử thay một lần lặp bằng lý do cụ thể khiến một người thay đổi phương tiện.","Cars are a problem in many cities today. In the morning there are many cars and in the evening there are many cars too. Some people say we should pay to drive in the busy places at these times. I agree with this idea in some ways but there are also some problems with it.\n\nFirst of all, if drivers have to pay money, some people will not drive their cars. They will think about the money and maybe take a bus. In my town the buses are not expensive. I sometimes take the bus to the shops and it is quite good. If more people take the bus, the roads will be better and people will get to work on time. It is a good thing for the city because traffic is a big problem.\n\nOn the other hand, some people need their cars. My uncle works in a shop in the city and he drives there every day. He does not get a lot of money from his job. If he pays every day, it is a lot of money at the end of the month. There are many people like him and it is not fair for them.\n\nAnother thing is the buses. Some buses are full in the morning. I think the city should buy more buses and make them better. People want to be comfortable when they go to work and they do not like standing for a long time.\n\nIn conclusion, paying money to drive can be good because there will be fewer cars. But the city should also think about the people who need to drive and the buses."],
[6,"Đoạn hai giải thích được vì sao mức phí hằng ngày có thể thay đổi lựa chọn đi lại. Đoạn ba nêu nhóm bị ảnh hưởng nhưng đề xuất giảm phí còn rộng. Hãy xác định điều kiện để được giảm và nguồn kinh phí.","In many cities, people who work in the centre spend a long time sitting in traffic. One suggestion is to make drivers pay to enter these areas at the busiest times. I generally agree with this idea, although I think some drivers should pay less than others.\n\nThe main reason for my view is that a charge would encourage people to use public transport. At present, many people prefer driving because they can leave home at a convenient time. However, if they have to pay an additional fee every morning, a monthly bus ticket may become more attractive. For example, an office worker who lives near a bus stop could save quite a lot of money by taking the bus five days a week. This would also reduce pollution in the city centre.\n\nThere are also disadvantages to this plan. Some employees live a long way from the centre and there is no direct bus from their area. They might have to change buses several times to get to work. This would be particularly difficult for parents who have to collect their children from school. I think the government should give a discount to people who have difficulties like these.\n\nThe money from the charge could be used to improve transport. The city could buy new buses and provide more services in the morning. This would make it easier for people to leave their cars at home.\n\nOverall, I believe that charging drivers at busy times is a good way to reduce traffic. However, the government should offer discounts to people who need their cars and improve public transport at the same time."],
[7,"Lập trường có điều kiện xuất hiện ở mở bài và được giữ đến kết luận. Chú ý cách ví dụ về ca làm sớm dẫn đến đề xuất miễn phí có thời hạn. Có thể phát triển thêm cách kiểm tra kết quả khi áp dụng chính sách.","I support charging motorists to enter congested city centres during rush hour, provided that most commuters have a practical alternative to driving. Where public transport is inadequate, introducing a fee should be the second step, after improving the service.\n\nOne argument for charging drivers is that even a small reduction in traffic can make buses more useful. On my route to work, buses share a narrow road with private cars for the last two kilometres. Although the timetable allows ten minutes for this stretch, the journey often takes half an hour. A fee might persuade some drivers to use the train instead. If buses could then keep to their timetable, more passengers would be willing to rely on them for the morning commute.\n\nHowever, the same policy could cause hardship for workers with little control over their hours. Consider a cleaner who has to reach an office building before the first train arrives. Increasing the cost of the journey will not change the time of the first train. The cleaner will simply take home less money each week. For this reason, I would offer temporary exemptions to employees who can show that no service runs early enough for their shift.\n\nCities could use part of the income from the scheme to pay for earlier departures on routes where many workers apply for exemptions. Once those services are running regularly, the exemptions could be reviewed.\n\nIn short, I favour a rush-hour fee because it could make public transport more reliable. Its introduction should depend on the availability of other ways to travel, especially for employees who cannot choose when to start work."],
[8,"Bài phân biệt giảm xe trong khu thu phí với giảm ùn tắc toàn khu vực. Cấu trúc If … merely … diễn đạt điều kiện khiến kết quả bề ngoài trở nên kém thuyết phục. Thử tìm ba chỉ số được đề xuất để đánh giá chính sách.","Charging for road space makes sense when demand for it is greatest. I would support a peak-hour entry fee in busy urban districts, but only if the city took responsibility for what happened on the streets immediately outside the charging zone.\n\nThe strongest case for a fee concerns travellers who can move a journey by an hour or two. A self-employed accountant visiting a client, for instance, might be equally happy to arrive at eight or ten. At present, there is little reason to ask the client for a later appointment. A charge that ended at nine would give both parties a reason to reconsider. Moving even some of these flexible journeys out of the morning peak would leave more room for school buses and delivery vehicles with fixed schedules.\n\nThe difficulty lies in drawing a boundary. If motorists merely drive around the zone, residents of neighbouring streets may find that crossing the road to school has become considerably more dangerous. A fall in the number of cars entering the centre would then be a poor measure of success. Before introducing the charge, I would record traffic volumes on the surrounding roads, bus journey times and the number of pedestrians using key crossings. These figures would provide a basis for judging the effects of a six-month trial.\n\nThe city should also be prepared to act on the findings. If a residential street became a popular shortcut, restricting through traffic there might be more effective than increasing the entry fee.\n\nI therefore favour a charge that gives drivers a reason to travel at quieter times. Its continuation should depend on whether journeys become easier and safer across the wider district."],
[9,"Mục tiêu luyện viết ở mức cao. Bài tách hai câu hỏi về phân bổ mặt đường và phân bổ chi phí. Cùng một ví dụ về người chăm sóc được dùng để kiểm tra lập luận rồi thiết kế cách xử lý ngoại lệ. Câu kết chốt tiêu chí áp dụng, không đưa thêm luận điểm.","I would charge drivers to enter a congested district at peak times. My reservation concerns who ultimately pays. A charge can be an effective way of rationing scarce road space even when asking the person behind the wheel to bear the cost would be manifestly unfair.\n\nConsider two journeys to the same block of flats at eight in the morning. An estate agent is bringing a prospective buyer to a viewing. A care worker is helping a resident out of bed. Both cars take up much the same amount of space, yet postponing the viewing is likely to be considerably easier than postponing the resident’s morning routine. A fee gives the agent an incentive to offer a later appointment. It gives the care worker a bill.\n\nOne response would be to exempt everyone employed in social care. That would be simple to explain, but it would also remove any incentive for agencies to look at how they allocate visits. An agency might routinely send three employees across town to the same street when one worker based nearby could cover all three calls in succession. The individual employee has no say in that decision.\n\nI would therefore require employers to reimburse staff for charges incurred on essential journeys between clients. The agency would then have a reason to reorganise its rounds wherever it could do so without compromising care. Where a particular visit genuinely could not be moved, its cost would be reflected in the price of providing the service and should be recognised in public contracts.\n\nPeak pricing deserves support precisely because it can prompt thousands of small scheduling decisions. It works best when the charge reaches the person with the authority to make them."]
]
upgrade.modelHTML=function(){
 return '<h3>Đọc đối chiếu năm bài hoàn chỉnh</h3><p>Cùng đề thu phí giao thông. Band là mục tiêu minh họa do Lingo biên soạn, chưa được giám khảo chấm. Chỉ riêng một đặc điểm không quyết định điểm toàn bài.</p>'+this.models.map(([band,note,text])=>'<details class="panel"><summary>Mục tiêu Band '+band+' · '+wordCount(text)+' từ</summary><article lang="en">'+text.split('\n\n').map(p=>'<p>'+safe(p)+'</p>').join('')+'</article><h4>Điểm cần phân tích</h4><p>'+safe(note)+'</p></details>').join('')
}

upgrade.speakingPrompts=[
 ['Khu phố','Which part of your neighbourhood do you visit most often?','What would you change about the street where you live?','Who should have the final say when a town redesigns a public square?','How can a city improve an area without forcing long-term residents to move away?','Nêu một thay đổi cụ thể, ai hưởng lợi và ai có thể phải trả thêm chi phí.'],
 ['Học kỹ năng','Do you enjoy learning new skills on your own?','What do you do when you get stuck?','Which practical skills should schools teach even if parents can teach them at home?','How might employers recognise skills gained outside formal education?','So sánh một bài kiểm tra với việc làm thử hoặc hồ sơ sản phẩm.'],
 ['Đi lại','How do you usually get around your town?','What do you do while waiting for a bus or train?','Should transport companies compensate passengers for every delay?','How might more reliable public transport affect the kinds of jobs people can take?','Phân biệt sự cố bất ngờ với tình trạng chậm chuyến lặp lại. Liên hệ giờ làm việc.'],
 ['Lời khuyên','Who do you turn to when you have a difficult decision to make?','Do you enjoy giving advice to friends?','When might advice from a stranger be more useful than advice from a relative?','Should people with large online audiences be held responsible for the advice they give?','Đặt chuyên môn bên cạnh mức độ hiểu hoàn cảnh cá nhân. Thử nêu một ngoại lệ.'],
 ['Đồ vật','What do you normally carry in your bag?','Do you keep gifts even when you no longer use them?','Why do some objects become more valuable to a family over time?','How should museums decide which everyday objects are worth preserving?','Tách giá bán khỏi giá trị tình cảm, rồi mở rộng sang giá trị lịch sử.'],
 ['Ẩm thực','What do you usually eat on a busy morning?','Who taught you to prepare your favourite dish?','How does the availability of prepared food affect what children learn about cooking?','Should local authorities help small food markets compete with supermarkets?','Từ bữa ăn cá nhân, chuyển sang thói quen gia đình và quyết định mua sắm.','Describe a meal you prepared for someone. Say who it was for, what you cooked, how you prepared it and what you would do differently next time.'],
 ['Thư viện','Where do you like to read?','When did you last borrow a book?','What services should public libraries offer besides lending books?','How could a council judge whether a library is useful if few people borrow books?','Đưa ví dụ người đến để học hoặc truy cập mạng và đề xuất cách đo mức sử dụng.','Describe a quiet place where you could concentrate. Say where it was, what you were working on, how you found it and why it suited you.'],
 ['Làm việc nhóm','Do you find it easy to work with other people?','What role do you usually take in a group?','How can a manager tell whether a quiet employee is contributing to a project?','Should a successful team receive a shared reward or individual bonuses?','So sánh công việc dễ thấy và việc hỗ trợ ít được chú ý. Giải thích tiêu chí công bằng.','Describe a project you completed with other people. Say what the group had to do, what your role was, how you dealt with a difficulty and how the project ended.'],
 ['Công nghệ','What was the first device you used regularly?','Which app saves you the most time?','Why are some people reluctant to change a system that still works?','What should public services do for people who cannot use a smartphone?','Phân biệt khả năng tiếp cận thiết bị với kỹ năng sử dụng. Đề xuất thêm một kênh hỗ trợ.','Describe a time you helped someone use a piece of technology. Say what they wanted to do, why it was difficult, what you showed them and how they responded.'],
 ['Thiên nhiên','When do you spend time outdoors?','Are there any trees near your home?','Should a growing city reserve land for parks when housing is scarce?','What makes a public park welcoming to several generations at once?','Cân nhắc hai nhu cầu cạnh tranh về đất và cách thiết kế không gian dùng chung.','Describe an outdoor place you would like to visit again. Say when you went, who was there, what you noticed and why you would return.'],
 ['Thói quen','What do you normally do just after waking up?','How different are your weekends from your weekdays?','How much control should employers have over when people start work?','Would flexible schedules benefit workers in every industry equally?','So sánh nhân viên văn phòng với một nghề cần có mặt theo ca.','Describe a change you made to your daily routine. Say what you used to do, why you changed it, what was hard at first and whether the change lasted.'],
 ['Mua sắm','What do you prefer to buy in person?','Do you usually read customer reviews?','How can customers tell whether online reviews are trustworthy?','Who should bear the cost of returning an unsuitable online purchase?','Phân biệt hàng có lỗi với trường hợp người mua đổi ý. Nêu lý do chia chi phí.','Describe a purchase that turned out differently from what you expected. Say what you bought, where you got it, what surprised you and what happened afterwards.']
]
upgrade.speakingBlock=function(i,part){
 const row=this.speakingPrompts[i],start=part===1?1:3
 return '<section class="panel"><h3>Part '+part+' · '+(part===1?'Trò chuyện':'Thảo luận')+'</h3>'+
 [start,start+1].map(j=>'<p lang="en">'+safe(row[j])+'</p><button class="link" onclick="speak(upgrade.speakingPrompts['+i+']['+j+'])">Nghe câu hỏi '+(j-start+1)+'</button>').join('')+
 '<details><summary>Gợi ý trả lời</summary><p>'+safe(part===1?'Trả lời trực tiếp rồi thêm một chi tiết thật về bạn. Tránh học thuộc cả đoạn.':row[5])+'</p></details></section>'
}
