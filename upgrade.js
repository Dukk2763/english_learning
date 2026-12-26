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
 async snapshot(read=false){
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
   const key=list.length>1?prompt('Chọn ngày cần khôi phục · '+list.join(', '),list.at(-1)):list.at(-1)
   if(key&&!list.includes(key)){db.close();return alert('Không có bản lưu ngày này.')}
   if(!key){db.close();return alert('Chưa có bản lưu trước đó.')}
   const r=s.get(key)
   r.onsuccess=()=>{if(confirm('Khôi phục dữ liệu ngày '+key+'?'))desk.restore(new Blob([r.result]))}
  }else if(!list.includes(dayKey())&&localStorage.lingoPractice1){
   const records=Object.fromEntries(desk.keys().map(k=>[k,JSON.parse(localStorage[k])]))
   s.put(JSON.stringify({format:'lingo-1',records}),dayKey())
   for(const k of list.slice(0,-2))s.delete(k)
  }
  tx.onabort=()=>this.failed=true;db.close()
 },
 rate(key,stage,ok,step){
  const old=learning.cards[key]?.fs
  const card=this.fs.next(old||FSRS.createEmptyCard(),new Date(),!ok?1:step===0?2:step===2?4:3).card
  learning.cards[key]={stage,day:dayKey(ok?card.scheduled_days:0),fs:card}
 },
 theme(){document.body.classList.toggle('warmStudy',!!this.d.warm);document.body.classList.toggle('oneHand',!!this.d.hand)},
 query(){
  const q=el('studyQuery').value.trim().slice(0,70)
  if(q&&!/[<>]/.test(q)){this.d.queries=[...new Set([q,...this.d.queries||[]])].slice(0,6);desk.save()}
 },
 panel(){
  el('learnTools').innerHTML='<div class="filters">'+[['Lộ trình kỹ năng','course'],['Đọc TXT / PDF','reader'],['Phòng nghe','audio'],['Lịch ôn FSRS','memory'],['Nhật ký học','history']].map(([t,f])=>'<button onclick="upgrade.'+f+'()">'+t+'</button>').join('')+'</div>'
 },
 memory(){
  const all=Object.entries(learning.cards).filter(([k,c])=>c.fs&&deck[k])
   .map(([k,c])=>[k,c,this.fs.retrievability(c.fs,new Date(),false)]).sort((a,b)=>a[2]-b[2])
  this.due=all.filter(x=>x[1].day<=dayKey()).map(x=>deck[x[0]])
  desk.modal('Lịch ôn FSRS','<p>'+this.due.length+' thẻ đến hạn · '+all.length+' thẻ đã đánh giá theo FSRS. Tỉ lệ dưới đây là xác suất nhớ ước tính.</p>'+
   (this.due.length?'<button class="primary" onclick="desk.dialog.close();cardQueue=upgrade.due.slice(0,20);cardCount=cardQueue.length;flash()">Ôn thẻ dễ quên trước</button>':'')+
   '<div class="filters"><button onclick="upgrade.tsv()">Xuất TSV cho Anki</button></div><label>Nhập hai cột Anh và Việt vào sổ tay<input type="file" accept=".txt,.tsv" onchange="upgrade.import(this.files[0])"></label>'+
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
   '<p>Bản lưu trong trình duyệt có thể mất khi xóa dữ liệu trang. '+(this.failed?'Không thể tự sao lưu.':'Giữ tối đa ba ngày sao lưu trên máy.')+'</p><div class="filters"><button onclick="desk.backup()">Tải bản sao</button><button onclick="upgrade.snapshot(true).catch(()=>alert(\'Không đọc được bản lưu\'))">Chọn bản khôi phục</button></div><h3>Lịch sử thi · In / PDF</h3>'+
   (this.d.results||[]).map((r,i)=>'<button class="item" onclick="upgrade.report('+i+')">'+safe(r.date)+' · '+safe(tests[r.i]?.name)+' · '+r.v.join(' + ')+(r.repeat?' · Thi lại':'')+'</button>').join(''))
 },
 report(i){
  const r=this.d.results[i]
  studyHub.print(tests[r.i].name+' · '+r.date,['Nghe '+r.v[0]+' · Đọc '+r.v[1],...Object.entries(r.errors||{}).map(([k,n])=>k+' · '+n),...Object.entries(r.times||{}).map(([k,n])=>{const [s,j]=k.split('-').map(Number);return (s?'Đọc':'Nghe')+' · Câu '+(j+1+(s&&isToe(r.i)?100:0))+' · '+Math.round(n/1000)+' giây'})])
 },
 focus(k){
  const now=Date.now()
  if(this.round===session&&this.si===session.si&&this.k!=null&&session.si<2){
   const times=session.times??={},key=this.si+'-'+this.k
   times[key]=(times[key]||0)+Math.max(0,Math.min(session.end,now)-this.start)
  }
  this.round=session;this.si=session.si;this.k=k;this.start=now
 },
 paper(b){
  this.focus(b.qs.some((q,i)=>b.start+i===session.lastQuestion)?session.lastQuestion:b.start)
  this.prev=null
  if(session.si>1)return
  main.querySelector('.timerbar').insertAdjacentHTML('afterend','<div class="filters examTools"><button onclick="upgrade.sheet()">Phiếu trả lời</button><button onclick="upgrade.cross(this)" aria-pressed="false">Loại phương án</button><button onclick="upgrade.mark()">Tô đoạn chọn</button><button onclick="upgrade.mark(true)">Gạch dưới</button><button onclick="upgrade.clearMarks()">Bỏ đánh dấu chữ</button></div><small id="examHint" role="status">A–D chọn đáp án · ← → chuyển câu · Tô và gạch chỉ lưu trên màn hình này.</small>')

  this.strike=false
  for(const [n,q] of b.qs.entries()){
   const k=b.start+n,node=el('q'+k)
   node.onfocusin=()=>this.focus(k)
   node.onpointerdown=()=>this.focus(k)
   node.querySelectorAll('label.choice').forEach((label,i)=>{
    const key=session.si+'-'+k+'-'+i
    label.classList.toggle('cutChoice',!!session.cut?.[key])
    label.addEventListener('click',e=>{
     if(this.strike){
      e.preventDefault()
      if(!label.querySelector('input').checked)(session.cut??={})[key]=label.classList.toggle('cutChoice')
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
 cross(b){this.strike=!this.strike;b.setAttribute('aria-pressed',this.strike);b.textContent=this.strike?'Dừng loại':'Loại phương án'},
 clearMarks(){
  main.querySelectorAll('.reading .examPaint').forEach(n=>n.replaceWith(...n.childNodes))
 },
 mark(line=false){
  const sel=getSelection()
  if(!sel.rangeCount||sel.isCollapsed)return el('examHint').textContent='Hãy bôi chọn chữ trong bài đọc trước.'
  const r=sel.getRangeAt(0)
  if(!main.querySelector('.reading').contains(r.commonAncestorContainer))return
  const nodes=[],w=document.createTreeWalker(main.querySelector('.reading'),NodeFilter.SHOW_TEXT)
  while(w.nextNode()){
   const n=w.currentNode
   if(!n.parentElement.closest('button,summary,label,audio')&&r.intersectsNode(n))nodes.push([n,n===r.startContainer?r.startOffset:0,n===r.endContainer?r.endOffset:n.length])
  }
  for(const [n,a,b] of nodes)if(b>a){const t=document.createRange();t.setStart(n,a);t.setEnd(n,b);const tag=document.createElement(line?'u':'mark');tag.className='examPaint';t.surroundContents(tag)}
  sel.removeAllRanges()
 },
 keys(e){
  if(!el('examHint')||!session?.end||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('textarea,select,input:not([type=radio]),[contenteditable]'))return
  if(/^Arrow(Left|Right)$/.test(e.key)){
   e.preventDefault()
   const k=this.k+(e.key==='ArrowRight'?1:-1)
   const j=current().blocks.findIndex(b=>k>=b.start&&k<b.start+b.qs.length)
   if(j>=0)jump(j,k)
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
  desk.modal('Đọc tài liệu','<label>Chọn TXT hoặc PDF có lớp chữ, tối đa 15 MB<input type="file" accept=".pdf,.txt" onchange="upgrade.load(this.files[0])"></label><textarea id="readInput" rows="6" placeholder="Dán văn bản tiếng Anh"></textarea><button class="primary" onclick="upgrade.parse()">Bắt đầu đọc</button><p id="fileMsg" role="status"></p><div id="readOut"></div>')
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
 parse(){
  const text=el('readInput').value.trim()
  if(!text)return
  this.lines=text.split(/\n+|(?<=[.!?])\s+/).filter(Boolean)
  this.lex=new Map(wordData.pairs.map(([s,t])=>[norm(s),t]))
  this.terms=[...new Set(text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[])]
  this.part(0)
 },
 part(j){
  const lines=this.lines,known=new Set(deck.filter(w=>learning.cards[w.key]?.stage>0).map(w=>w.en.toLowerCase()))
  const count=this.terms.filter(w=>known.has(w)).length
  el('readOut').innerHTML='<p>'+count+'/'+this.terms.length+' từ có thẻ đã học · '+Math.round(100*count/(this.terms.length||1))+'%. Chạm vào từ để tra và lưu.</p>'+lines.slice(j,j+15).map((s,i)=>{
   const note=/\b(have|has) (been|done|seen|gone|taken|\w+ed)\b/i.test(s)?'Kiểm tra have/has + V3, dấu hiệu hiện tại hoàn thành.':/\b(if|unless)\b/i.test(s)?'Tìm mệnh đề điều kiện và kết quả.':/\b(although|though|whereas)\b/i.test(s)?'Xác định hai vế tương phản.':'Tìm động từ chính, sau đó xác định ai thực hiện hành động.'
   return '<article><button class="link" onclick="speak(upgrade.lines['+(j+i)+'])">▶ '+(j+i+1)+'</button> '+s.split(/([A-Za-z]+(?:\'[A-Za-z]+)?)/).map((x,k)=>k%2?'<button class="tapTerm" onclick="lookupBox(this.textContent)">'+x+'</button>':safe(x)).join('')+'<details><summary>Gợi ý đọc</summary>'+safe(this.lex.get(norm(s))||'Chưa có bản dịch đối chiếu cho câu này.')+'<p>'+note+'</p></details></article>'
  }).join('')+'<div class="filters">'+(j?'<button onclick="upgrade.part('+(j-15)+')">Trước</button>':'')+(j+15<lines.length?'<button onclick="upgrade.part('+(j+15)+')">Tiếp</button>':'')+'</div>'
  el('readOut').scrollIntoView()
 },
 audio(i=0){
  const c=clips[i],id=c.path.match(/pic-(\d+)-example/)?.[1]
  const vi=pictureTranslations[id]||wordData.pairs.find(x=>norm(x[0])===norm(c.text))?.[1]
  const answer=c.text.match(/[a-zA-Z]{4,}/g)?.sort((a,b)=>b.length-a.length)[0]
  desk.modal('Phòng nghe · '+(i+1)+' / '+clips.length,'<div class="filters"><button onclick="upgrade.move(-1)">Trước</button><button onclick="upgrade.move(1)">Tiếp</button><button onclick="upgrade.move(200-upgrade.index)">Câu có bản dịch</button></div>'+
   '<audio id="sampleLab" controls></audio><canvas width="640" height="80" id="waveLab" aria-label="Dạng sóng âm thanh"></canvas><div class="filters"><button id="setA">Đặt A</button><button id="setB">Lặp đến B</button><button id="stopAB">Bỏ lặp</button><select aria-label="Tốc độ" onchange="el(\'sampleLab\').playbackRate=Number(this.value)"><option>1</option><option>0.75</option><option>0.5</option><option>1.25</option></select></div><div id="transLab">'+
   (answer?'<p>'+safe(c.text.replace(answer,' ____ '))+'</p><input id="labBlank" placeholder="Điền từ còn thiếu"><button class="link" id="labCheck">Kiểm tra</button><p role="status" id="labResult"></p>':'')+
   '<details><summary>Lời thoại</summary>'+safe(c.text)+'<p>'+safe(vi||'')+'</p></details></div><label>Hoặc nghe tệp riêng dưới 20 MB<input type="file" accept="audio/*" id="ownSound"></label>'+voiceControls())
  this.index=i
  const a=el('sampleLab'),canvas=el('waveLab')
  let start=0,end=0,local
  if(answer)el('labCheck').onclick=()=>el('labResult').textContent=norm(el('labBlank').value)===norm(answer)?'Đúng':'Đáp án · '+answer
  el('setA').onclick=()=>{start=a.currentTime;end=0;el('setA').textContent='A · '+start.toFixed(1)}
  el('setB').onclick=()=>{if(a.currentTime>start){end=a.currentTime;a.currentTime=start;a.play().catch(()=>{})}}
  el('stopAB').onclick=()=>{start=end=0;el('setA').textContent='Đặt A'}
  a.ontimeupdate=()=>{if(end&&a.currentTime>=end)a.currentTime=start}
  const set=async src=>{
   a.src=src
   const ctx=canvas.getContext('2d')
   ctx.clearRect(0,0,640,80)
   try{
    const buf=await (await fetch(src)).arrayBuffer()
    const sound=await new OfflineAudioContext(1,1,16000).decodeAudioData(buf)
    if(!a.src.endsWith(src))return
    const data=sound.getChannelData(0),step=Math.ceil(data.length/640)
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
   el('stopAB').click();el('transLab').hidden=true;set(local=URL.createObjectURL(f))
  }
  this.cleanup=()=>{a.pause();releaseVoice();if(local)URL.revokeObjectURL(local);this.cleanup=null}
  set(c.path)
 },
 move(step){this.cleanup?.();this.audio((this.index+step+clips.length)%clips.length)},
 course(c=0){
  const list=this.lessons.filter(x=>x[0]===c)
  desk.modal('Lộ trình kỹ năng','<div class="filters">'+names.map((n,j)=>'<button class="'+(c===j?'active':'')+'" onclick="upgrade.course('+j+')">'+safe(n)+'</button>').join('')+'</div>'+(c===0?'<button class="link" onclick="upgrade.verbPage()">40 động từ bất quy tắc · IPA và bài tập</button>':'')+list.map(([_,title,note,q,a,b,why],i)=>'<details class="panel"><summary>'+(i+1)+'. '+safe(title)+'</summary><p>'+safe(note)+'</p><button class="link" onclick="upgrade.drill('+c+','+i+')">Luyện ngay</button></details>').join('')+'<button class="primary" onclick="upgrade.drill('+c+')">Ôn cả chặng</button>')
 },
 drill(c,i){
  const qs=this.lessons.filter(x=>x[0]===c).filter((x,j)=>i==null||j===i).map(([course,body,note,p,a,b,e])=>({course,body,p,a,o:desk.shuffle([a,b]),e,skill:c?'Đọc hiểu':'Ngữ pháp'}))
  desk.quiz(qs,0,names[c]+' · Lộ trình kỹ năng')
 },
 lessons:[]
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
