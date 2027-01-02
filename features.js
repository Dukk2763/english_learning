// Lingo Extended Features:
// 1. Smart 15-minute Daily Session (dailySession)
// 2. Hands-free Audio Playlist Mode (handsFree)
// 3. Browser Word-level Pronunciation Checker (pronounce)
// 4. Visual Analytics: 16-week Streak Heatmap & 4-Skill Radar Chart (analyticsHTML)
// 5. Offline Branching Role-play Reflex Practice (roleplay)
// 6. Quick QR / Compact Sync Code with Smart Merge (quickSync)

const lingoFeatures=(()=>{
 const state={
  session:null,
  hf:{playing:false,timer:null,audio:null,items:[],index:0,repeat:1,repDone:0,pauseMs:2500,rate:1,readVi:true,source:'due'},
  pron:{items:[],index:0,rec:null,listening:false,lastTranscript:''},
  rp:{sc:0,turn:0,score:0,max:0,log:[],timer:null,rec:null,timed:true,done:false}
 }

 const esc=x=>typeof safe==='function'?safe(String(x??'')):String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
 const cleanWords=s=>String(s||'').toLowerCase().replace(/[^a-z0-9'\s]/g,' ').trim().split(/\s+/).filter(Boolean)

 function stopAll(){
  if(state.hf.playing)stopHandsFree(false)
  if(state.pron.rec){try{state.pron.rec.abort()}catch{};state.pron.rec=null;state.pron.listening=false}
  if(state.rp.timer){clearInterval(state.rp.timer);state.rp.timer=null}
  if(state.rp.rec){try{state.rp.rec.abort()}catch{};state.rp.rec=null}
  if(state.session?.timer&&!el('sessionClock')){clearInterval(state.session.timer);state.session.timer=null}
 }

 // ==========================================================================
 // 1. SMART 15-MINUTE DAILY SESSION
 // ==========================================================================
 function buildSessionQueue(){
  const queue=[]
  const seen=new Set()

  // Part A: Up to 4 due FSRS cards (or unlearned words if none due)
  const dueCards=deck.filter(due)
  const cardPool=dueCards.length?dueCards:deck.filter(w=>!learning.cards[w.key])
  const pickedCards=(typeof desk!=='undefined'?desk.shuffle(cardPool).sort((a,b)=>(learning.cards[b.key]?.misses||0)-(learning.cards[a.key]?.misses||0)):cardPool).slice(0,4)
  for(const w of pickedCards){
   const distractors=(typeof desk!=='undefined'?desk.shuffle(deck.filter(x=>x.vi!==w.vi&&x.en!==w.en&&x.topic.course===w.topic.course)):deck.slice(0,20))
    .map(x=>x.vi).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3)
   const opts=(typeof desk!=='undefined'?desk.shuffle([w.vi,...distractors]):[w.vi,...distractors])
   queue.push({
    kind:'Thẻ FSRS',
    prompt:w.en,
    sub:w.example||'',
    audioText:w.en,
    audioSrc:w.photo!=null?`audio/pic-${w.photo}-en.mp3`:null,
    options:opts,
    answer:w.vi,
    explain:`${w.en} = ${w.vi}${w.example?' · Ví dụ: '+w.example:''}`,
    cardKey:w.key
   })
   seen.add(w.en.toLowerCase())
  }

  // Part B: Up to 3 questions from uncompleted lessons (prioritizing weak/unscored)
  const candidates=[]
  for(const [i,l] of lessons.entries()){
   if(l.words||!l.q?.length||l.sound||l.passage)continue
   const missed=l.q.map((q,j)=>({q,j,times:learning.errors[i+'-'+j]?.times||0})).filter(x=>!x.q[0].startsWith('~')&&x.q[1].includes('/'))
   if(!missed.length)continue
   const chosen=desk.shuffle(missed).sort((a,b)=>b.times-a.times)[0]
   candidates.push({l,i,...chosen,priority:chosen.times*10+(done(i)?0:1)})
  }
  const lessonPool=desk.shuffle(candidates).sort((a,b)=>b.priority-a.priority)
  for(const {l,i,q,j} of lessonPool.slice(0,3)){
   if(!q)continue
   const parts=q[1].split('/')
   const ans=parts[0]
   const opts=(typeof desk!=='undefined'?desk.shuffle(parts):parts)
   queue.push({
    kind:'Ngữ pháp & Bài học',
    prompt:q[0].replace(/^~/,''),
    sub:`${names[l.course]} · ${l.title}`,
    errorKey:i+'-'+j,audioText:null,
    audioSrc:null,
    options:opts,
    answer:ans,
    lessonIndex:i,questionIndex:j,explain:q[2]||`Đáp án đúng: ${ans}`
   })
  }

  // Part C: Up to 3 listening / bilingual sentence recall drills from picWords
  const picPool=typeof picWords!=='undefined'?picWords.filter(w=>w.example&&!seen.has(w.en.toLowerCase())):[]
  const pickedPics=(typeof desk!=='undefined'?desk.shuffle(picPool):picPool).slice(0,3)
  for(const w of pickedPics){
   const others=picPool.filter(x=>x.en!==w.en&&x.vi!==w.vi&&picLevel(x.t)===picLevel(w.t))
   const distractors=[...new Set(desk.shuffle(others).map(x=>x.en))].slice(0,3)
   const opts=(typeof desk!=='undefined'?desk.shuffle([w.en,...distractors]):[w.en,...distractors])
   queue.push({
    kind:'Nghe & Phản xạ',
    prompt:`Nghe và chọn từ đúng cho nghĩa: "${w.vi}"`,
    sub:w.ipa?`/${w.ipa}/`:'',
    audioText:w.en,
    audioSrc:`audio/pic-${w.id}-en.mp3`,
    options:opts,
    answer:w.en,
    photoId:w.id,explain:`${w.en} (/${w.ipa||''}/) = ${w.vi} · ${w.example}`
   })
  }
  return queue
 }

 function dailySession(){
  stopAll()
  const saved=learning.smartDraft
  if(saved?.queue?.length&&saved.pos<saved.queue.length){
   state.session={...saved,started:Date.now()-saved.elapsed,timer:null}
   return renderSession()
  }
  const queue=buildSessionQueue()
  state.session={queue,pos:0,right:0,started:Date.now(),locked:false,timer:null}
  renderSession()
 }

 function playItemAudio(src,text){
  stopPlayback()
  if(src){
   loopSpeak(text,1,learning.accent,src)
   return
  }
  if(text&&typeof speak==='function')speak(text)
 }

 function renderSession(){
  const s=state.session
  if(!s)return
  clearInterval(s.timer)
  if(s.pos>=s.queue.length){
   if(s.timer){clearInterval(s.timer);s.timer=null}
   delete learning.smartDraft;saveLearning(false)
   const mins=Math.max(1,Math.round((Date.now()-s.started)/60000))
   const pct=s.queue.length?Math.round(100*s.right/s.queue.length):100
   panelPage('/phien-15-phut','Hoàn thành phiên học 15 phút',`
    <section class="panel featCard">
     <div class="featBadge">Hoàn thành · ${mins} phút</div>
     <h3>Bạn trả lời đúng ${s.right}/${s.queue.length} câu (${pct}%)</h3>
     ${track(4*s.right/Math.max(1,s.queue.length))}
     <p>Đã cộng lượt học hôm nay và cập nhật lịch ôn thẻ FSRS. Duy trì mỗi ngày 15 phút để giữ chuỗi streak!</p>
     <div class="filters">
      <button class="primary" onclick="lingoFeatures.dailySession()">Làm thêm phiên mới ${arrow}</button>
      <button onclick="show(3)">Xem bản đồ tiến độ</button>
      <button onclick="show(0)">Về trang chủ</button>
     </div>
    </section>
   `)
   return
  }
  learning.smartDraft={queue:s.queue,right:s.right,pos:s.pos,elapsed:Date.now()-s.started,locked:s.locked,picked:s.picked}
  saveLearning(false)
  const q=s.queue[s.pos]
  const elapsed=Math.floor((Date.now()-s.started)/1000)
  const mm=String(Math.floor(elapsed/60)).padStart(2,'0'),ss=String(elapsed%60).padStart(2,'0')
  panelPage('/phien-15-phut','Phiên học thông minh 15 phút',`
   <section class="panel featCard" id="smartSession">
    <div class="row" style="margin:0 0 8px">
     <span class="featBadge">${esc(q.kind)} · Câu ${s.pos+1}/${s.queue.length}</span>
     <small id="sessionClock">⏱ ${mm}:${ss}</small>
    </div>
    ${track(4*s.pos/s.queue.length)}
    <h3 style="margin:12px 0 6px">${esc(q.prompt)}</h3>
    ${q.sub?`<p><small>${esc(q.sub)}</small></p>`:''}
    ${(q.audioSrc||q.audioText)?`<div class="filters"><button type="button" onclick="lingoFeatures._playSessionAudio()">▶ Nghe phát âm</button></div>`:''}
    <div id="sessionOpts">${q.options.map((opt,idx)=>`<button type="button" class="item" onclick="lingoFeatures._answerSession(${idx})"><span>${esc(opt)}</span></button>`).join('')}</div>
    <div id="sessionFeedback" aria-live="polite"></div>
   </section>
  `)
  if(s.locked)sessionFeedback(s,s.picked)
  if(s.timer)clearInterval(s.timer)
  s.timer=setInterval(()=>{
   const elClock=el('sessionClock')
   if(!elClock){clearInterval(s.timer);s.timer=null;return}
   const sec=Math.floor((Date.now()-s.started)/1000)
   elClock.textContent=`⏱ ${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`
  },1000)
 }

 addEventListener('pagehide',()=>{
  const s=state.session
  if(el('smartSession')&&learning.smartDraft&&s){
   learning.smartDraft.elapsed=Date.now()-s.started
   saveLearning(false)
  }
 })

 function _playSessionAudio(){
  const q=state.session?.queue[state.session.pos]
  if(q)playItemAudio(q.audioSrc,q.audioText)
 }

 function _answerSession(idx){
  const s=state.session
  if(!s||s.locked)return
  s.locked=true
  const q=s.queue[s.pos]
  const picked=q.options[idx]
  const ok=picked===q.answer
  if(ok)s.right++
  if(q.errorKey)recordError(q.errorKey,ok)
  if(q.cardKey!=null){
   const prev=learning.cards[q.cardKey]?.stage||0
   const stage=ok?Math.min(5,prev+1):0
   upgrade.rate(q.cardKey,stage,ok,1)
  }
  s.picked=idx
  learning.smartDraft={queue:s.queue,right:s.right,pos:s.pos,elapsed:Date.now()-s.started,locked:true,picked:idx}
  saveLearning(true)
  sessionFeedback(s,idx)
 }

 function sessionFeedback(s,idx){
  const q=s.queue[s.pos],picked=q.options[idx],ok=picked===q.answer
  const details=q.errorKey?answerContext(q.prompt,q.answer)+choiceReview(q.prompt,q.answer,q.options,picked):''
  const vi=q.photoId!=null?pictureTranslations[q.photoId]:q.cardKey!=null?deck.find(w=>w.key===q.cardKey)?.translation:''
  const btns=[...el('sessionOpts').children]
  btns.forEach((b,k)=>{
   b.disabled=true
   if(q.options[k]===q.answer)b.classList.add('good')
   else if(k===idx&&!ok)b.classList.add('bad')
  })
  el('sessionFeedback').innerHTML=`<div class="panel"><b>${ok?'Chính xác!':'Đáp án đúng: '+esc(q.answer)}</b><p>${esc(q.explain)}</p>${vi?'<p>'+esc(vi)+'</p>':''}${details}<button type="button" class="primary" onclick="lingoFeatures._nextSession()">${s.pos+1<s.queue.length?'Câu tiếp theo':'Xem tổng kết'} ${arrow}</button></div>`
 }

 function _nextSession(){
  if(!state.session?.locked)return
  state.session.picked=null
  state.session.pos++
  state.session.locked=false
  renderSession()
 }

 // ==========================================================================
 // 2. HANDS-FREE AUDIO PLAYLIST MODE (with Media Session API)
 // ==========================================================================
 function loadHandsFreeItems(source,topicIdx=-1){
  if(source==='saved'){
   const list=deck.filter(w=>learning.stars[w.key])
   return list.map(w=>({en:w.en,vi:w.vi,ex:w.example||'',srcEn:w.photo!=null?`audio/pic-${w.photo}-en.mp3`:null,srcEx:w.photo!=null?`audio/pic-${w.photo}-example.mp3`:null}))
  }
  if(source==='notebook'){
   const nb=Object.values(desk.data.words||{})
   return nb.map(w=>({en:w.en||w[0]||'',vi:w.vi||w[1]||'',ex:w.s||w.ex||w[2]||'',srcEn:null,srcEx:null})).filter(x=>x.en)
  }
  if(source==='due'){
   const list=deck.filter(due)
   if(list.length)return desk.shuffle(list).slice(0,50).map(w=>({en:w.en,vi:w.vi,ex:w.example||'',srcEn:w.photo!=null?`audio/pic-${w.photo}-en.mp3`:null,srcEx:w.photo!=null?`audio/pic-${w.photo}-example.mp3`:null}))
  }
  if(source==='sentences'&&typeof wordData!=='undefined'&&wordData.pairs?.length){
   return desk.shuffle(wordData.pairs).slice(0,60).map(([en,vi])=>({en,vi,ex:'',srcEn:null,srcEx:null}))
  }
  if(source==='topic'&&typeof picTopics!=='undefined'&&picTopics[topicIdx]){
   const t=picTopics[topicIdx]
   const words=t.words||picWords.filter(w=>w.t===topicIdx)
   if(words.length)return words.map(w=>({en:w.en,vi:w.vi,ex:w.example||'',srcEn:w.id!=null?`audio/pic-${w.id}-en.mp3`:null,srcEx:w.id!=null?`audio/pic-${w.id}-example.mp3`:null}))
  }
  if(source.startsWith('course:')&&typeof picTopics!=='undefined'){
   const c=+source.split(':')[1]
   const matched=desk.shuffle(picWords.filter(w=>Math.max(0,picLevel(w.t)-1)===c)).slice(0,60)
   if(matched.length)return matched.map(w=>({en:w.en,vi:w.vi,ex:w.example||'',srcEn:`audio/pic-${w.id}-en.mp3`,srcEx:`audio/pic-${w.id}-example.mp3`}))
  }
  const base=(typeof picWords!=='undefined'?picWords.slice(0,60):deck.slice(0,60))
  return base.map(w=>({en:w.en,vi:w.vi,ex:w.example||'',srcEn:w.id!=null?`audio/pic-${w.id}-en.mp3`:null,srcEx:w.id!=null?`audio/pic-${w.id}-example.mp3`:null}))
 }

 function handsFree(source=state.hf.source,topicIdx=state.hf.topicIdx??-1){
  stopAll()
  state.hf.source=source
  state.hf.topicIdx=topicIdx
  state.hf.items=loadHandsFreeItems(source,topicIdx)
  state.hf.index=0
  state.hf.repDone=0
  renderHandsFree()
 }

 function renderHandsFree(){
  const hf=state.hf
  const item=hf.items[hf.index]||{en:'Chưa có từ trong danh sách này',vi:'',ex:''}
  const topicOpts=typeof picTopics!=='undefined'?picTopics.map((t,i)=>`<option value="${i}" ${hf.source==='topic'&&hf.topicIdx===i?'selected':''}>${i+1}. ${esc(t.title)}</option>`).join(''):''
  panelPage('/nghe-ranh-tay','Chế độ Nghe rảnh tay',`
   <p>Phát liên tục kiểu podcast: đọc tiếng Anh → dừng để bạn tự nhẩm → hiện nghĩa & đọc câu ví dụ. Hỗ trợ nút điều khiển tai nghe Bluetooth.</p>
   <div class="filters">
    ${[['due','Thẻ đến hạn'],['saved','★ Từ đã lưu'],['notebook','Sổ tay cá nhân'],['course:0','Cơ bản'],['course:1','TOEIC'],['course:2','IELTS'],['sentences','Mẫu câu']].map(([k,label])=>`<button type="button" class="${hf.source===k?'active':''}" onclick="lingoFeatures.handsFree('${k}')">${label}</button>`).join('')}
   </div>
   ${topicOpts?`<label style="display:block;margin:8px 0 14px"><small>Hoặc chọn nhanh 1 chủ đề cụ thể</small><select id="hfTopic" onchange="lingoFeatures.handsFree('topic',+this.value)"><option value="-1">— Chọn chủ đề từ vựng —</option>${topicOpts}</select></label>`:''}
   <section class="panel featCard" id="hfPlayer">
    <div class="row" style="margin:0 0 10px">
     <span class="featBadge" id="hfPos">${hf.items.length?(hf.index+1)+' / '+hf.items.length:'0 / 0'}</span>
     <small id="hfPhase">${hf.playing?'Đang phát…':'Tạm dừng'}</small>
    </div>
    <h2 id="hfWord" lang="en" style="margin:8px 0">${esc(item.en)}</h2>
    <p id="hfMeaning"><b>${esc(item.vi)}</b></p>
    <p id="hfExample" lang="en"><small>${esc(item.ex)}</small></p>
    <div class="filters" style="margin-top:16px">
     <button type="button" onclick="lingoFeatures._hfStep(-1)">⏮ Trước</button>
     <button type="button" class="primary" id="hfToggle" ${hf.items.length?'':'disabled'} onclick="lingoFeatures._hfToggle()">${hf.playing?'⏸ Tạm dừng':'▶ Bắt đầu nghe'}</button>
     <button type="button" onclick="lingoFeatures._hfStep(1)">⏭ Tiếp</button>
    </div>
    <div class="featGrid">
     <label>Nghỉ nhẩm <select onchange="lingoFeatures._hfOpt('pauseMs',+this.value)">${[[1500,'1.5 giây'],[2500,'2.5 giây'],[4000,'4 giây']].map(([v,t])=>`<option value="${v}" ${hf.pauseMs===v?'selected':''}>${t}</option>`).join('')}</select></label>
     <label>Tốc độ <select onchange="lingoFeatures._hfOpt('rate',+this.value)">${[[0.75,'0.75×'],[1,'1.0×'],[1.15,'1.15×']].map(([v,t])=>`<option value="${v}" ${hf.rate===v?'selected':''}>${t}</option>`).join('')}</select></label>
     <label>Lặp mỗi từ <select onchange="lingoFeatures._hfOpt('repeat',+this.value)">${[[1,'1 lần'],[2,'2 lần']].map(([v,t])=>`<option value="${v}" ${hf.repeat===v?'selected':''}>${t}</option>`).join('')}</select></label>
    </div>
   </section>
  `)
  updateMediaSession()
 }

 function updateMediaSession(){
  if(!('mediaSession' in navigator))return
  const item=state.hf.items[state.hf.index]
  if(!item)return
  try{
   navigator.mediaSession.metadata=new MediaMetadata({title:item.en,artist:item.vi||'Lingo',album:'Lingo · Nghe rảnh tay'})
   navigator.mediaSession.setActionHandler('play',()=>{if(!state.hf.playing)_hfToggle()})
   navigator.mediaSession.setActionHandler('pause',()=>{if(state.hf.playing)_hfToggle()})
   navigator.mediaSession.setActionHandler('previoustrack',()=>_hfStep(-1))
   navigator.mediaSession.setActionHandler('nexttrack',()=>_hfStep(1))
  }catch{}
 }

 function stopHandsFree(updateUi=true){
  state.hf.run=(state.hf.run||0)+1
  state.hf.playing=false
  if(state.hf.timer){clearTimeout(state.hf.timer);state.hf.timer=null}
  if(state.hf.audio){try{state.hf.audio.pause()}catch{};state.hf.audio=null}
  try{window.speechSynthesis?.cancel()}catch{}
  if(updateUi&&el('hfToggle')){
   el('hfToggle').textContent='▶ Bắt đầu nghe'
   if(el('hfPhase'))el('hfPhase').textContent='Đã tạm dừng'
  }
 }

 function playClipPromise(src,text,rate){
  return new Promise(resolve=>{
   if(!state.hf.playing)return resolve()
   let retried=false
   const fallback=()=>{
    if(retried)return
    retried=true
    if(!state.hf.playing||!window.speechSynthesis){return resolve()}
    const u=new SpeechSynthesisUtterance(text)
    u.lang='en-US';u.rate=rate
    u.onend=()=>resolve();u.onerror=()=>resolve()
    try{window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch{resolve()}
   }
   if(src){
    const a=new Audio(src)
    a.playbackRate=rate
    state.hf.audio=a
    a.onended=()=>resolve()
    a.onerror=fallback
    a.play().catch(fallback)
   }else fallback()
  })
 }

 async function runHandsFreeLoop(){
  const hf=state.hf,run=hf.run
  if(!hf.playing||!hf.items.length)return
  const item=hf.items[hf.index]
  if(el('hfPos'))el('hfPos').textContent=`${hf.index+1} / ${hf.items.length}`
  if(el('hfWord'))el('hfWord').textContent=item.en
  if(el('hfMeaning'))el('hfMeaning').innerHTML=`<b>${esc(item.vi)}</b>`
  if(el('hfExample'))el('hfExample').innerHTML=`<small>${esc(item.ex)}</small>`
  updateMediaSession()

  if(el('hfPhase'))el('hfPhase').textContent='Đang đọc từ tiếng Anh…'
  await playClipPromise(item.srcEn,item.en,hf.rate)
  if(!hf.playing||run!==hf.run)return

  if(el('hfPhase'))el('hfPhase').textContent='Tự nhẩm nghĩa…'
  await new Promise(r=>{hf.timer=setTimeout(r,hf.pauseMs)})
  if(!hf.playing||run!==hf.run)return

  if(item.ex){
   if(el('hfPhase'))el('hfPhase').textContent='Đang đọc câu ví dụ…'
   await playClipPromise(item.srcEx,item.ex,hf.rate)
   if(!hf.playing||run!==hf.run)return
  }

  hf.repDone++
  if(hf.repDone<hf.repeat){
   hf.timer=setTimeout(runHandsFreeLoop,900)
  }else{
   hf.repDone=0
   hf.index=(hf.index+1)%hf.items.length
   hf.timer=setTimeout(runHandsFreeLoop,1200)
  }
 }

 function _hfToggle(){
  if(state.hf.playing)return stopHandsFree(true)
  if(!state.hf.items.length)return
  state.hf.playing=true
  if(el('hfToggle'))el('hfToggle').textContent='⏸ Tạm dừng'
  runHandsFreeLoop()
 }

 function _hfStep(delta){
  const wasPlaying=state.hf.playing
  stopHandsFree(false)
  if(!state.hf.items.length)return
  state.hf.index=(state.hf.index+delta+state.hf.items.length)%state.hf.items.length
  state.hf.repDone=0
  renderHandsFree()
  if(wasPlaying)_hfToggle()
 }

 function _hfOpt(k,v){state.hf[k]=v}

 // ==========================================================================
 // 3. BROWSER WORD-LEVEL PRONUNCIATION CHECKER (Web Speech API)
 // ==========================================================================
 function scorePronunciation(target,spoken){
  const tWords=cleanWords(target)
  const sWords=cleanWords(spoken)
  const m=tWords.length,n=sWords.length
  const dp=Array.from({length:m+1},()=>new Array(n+1).fill(0))
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--){
   dp[i][j]=tWords[i]===sWords[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1])
  }
  const matched=new Set()
  let i=0,j=0
  while(i<m&&j<n){
   if(tWords[i]===sWords[j]){matched.add(i);i++;j++}
   else if(dp[i+1][j]>=dp[i][j+1])i++
   else j++
  }
  const tokens=tWords.map((w,idx)=>({word:w,ok:matched.has(idx)}))
  const score=m?Math.round(100*matched.size/m):0
  return {tokens,score,matched:matched.size,total:m}
 }

 function pronounce(idx=state.pron.index){
  stopAll()
  if(!state.pron.items.length){
   const src=typeof picWords!=='undefined'?desk.shuffle(picWords.filter(w=>w.example&&w.example.split(' ').length>=4&&w.example.split(' ').length<=12)):[]
   state.pron.items=src.map(w=>({en:w.example,vi:(typeof pictureTranslations!=='undefined'&&pictureTranslations[w.id])||w.vi,word:w.en,src:`audio/pic-${w.id}-example.mp3`}))
   if(!state.pron.items.length)state.pron.items=[{en:'Please send the updated schedule before Friday.',vi:'Vui lòng gửi lịch trình cập nhật trước thứ Sáu.',word:'schedule',src:null}]
  }
  state.pron.index=(idx+state.pron.items.length)%state.pron.items.length
  const item=state.pron.items[state.pron.index]
  const hasSR=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition)
  const hist=Array.isArray(learning.pronHistory)?learning.pronHistory:[]
  const avg=hist.length?Math.round(hist.reduce((a,x)=>a+x.score,0)/hist.length):0
  panelPage('/cham-phat-am','Chấm phát âm từng từ',`
   <p>Nghe câu mẫu rồi bấm <b>Bắt đầu đọc</b>. Điểm thể hiện mức độ khớp từ nhận dạng được với câu mẫu. Tùy trình duyệt, nhận dạng giọng nói có thể cần mạng và gửi âm thanh đến dịch vụ của trình duyệt.</p>
   <section class="panel featCard" id="pronBox">
    <div class="row" style="margin:0 0 8px">
     <span class="featBadge">${item.custom?'Câu tự nhập':'Câu '+(state.pron.index+1)+' / '+state.pron.items.length}</span>
     <button type="button" class="link" onclick="lingoFeatures.pronounce(${state.pron.index+1})">Đổi câu khác ${arrow}</button>
    </div>
    <h3 id="pronTarget" lang="en" style="margin:8px 0">${esc(item.en)}</h3>
    <p><small>${esc(item.vi)}</small></p>
    <div class="filters">
     <button type="button" onclick="lingoFeatures._pronPlay(1)">▶ Nghe mẫu</button>
     <button type="button" onclick="lingoFeatures._pronPlay(0.75)">▶ Nghe chậm</button>
     <button type="button" class="primary" id="pronRecBtn" onclick="lingoFeatures._pronListen()">${hasSR?'🎙️ Bắt đầu đọc':'🎙️ Cần Chrome / Edge'}</button>
    </div>
    <div id="pronResult" aria-live="polite"></div>
    <details style="margin-top:14px">
     <summary>Tự nhập câu / đoạn thuyết trình của bạn</summary>
     <p><small>Dán câu tiếng Anh hoặc đoạn IELTS Speaking để luyện đọc và chấm khớp từng từ:</small></p>
     <textarea id="pronCustom" rows="2" placeholder="Ví dụ: Good morning everyone, today I would like to talk about…"></textarea>
     <div class="filters">
      <button type="button" class="primary" onclick="lingoFeatures._pronUseCustom()">Đặt làm câu luyện</button>
     </div>
    </details>
    <details style="margin-top:10px">
     <summary>Chế độ nhập thử (hoặc khi thiết bị không có micro)</summary>
     <p><small>Nhập câu nhận dạng để xem cách hệ thống đối chiếu từng từ:</small></p>
     <div class="filters">
      <input id="pronManual" placeholder="Gõ câu bạn vừa đọc…" value="">
      <button type="button" onclick="lingoFeatures._pronEval(el('pronManual').value)">Chấm điểm</button>
     </div>
    </details>
   </section>
   ${hist.length?`<section class="panel featCard" id="pronHistory"><div class="row" style="margin:0 0 8px"><h4>Lịch sử điểm phát âm</h4><small>Trung bình ${avg}% · ${hist.length} lượt gần nhất</small></div>${hist.slice(0,6).map(h=>`<div class="pronHistRow"><span lang="en">${esc(h.text.slice(0,68))}${h.text.length>68?'…':''}</span><b>${h.score}%</b></div>`).join('')}</section>`:''}
  `)
 }

 function _pronUseCustom(){
  const txt=(el('pronCustom')?.value||'').trim()
  if(!txt)return
  state.pron.items.unshift({en:txt,vi:'Đoạn văn tự nhập của bạn',word:'',src:null,custom:true})
  pronounce(0)
 }

 function _pronPlay(rate){
  const item=state.pron.items[state.pron.index]
  if(!item)return
  loopSpeak(item.en,rate,learning.accent,item.src)
 }

 function _pronListen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SR){
   el('pronResult').innerHTML='<p><small>Trình duyệt này chưa hỗ trợ Web Speech API. Hãy mở bằng Chrome hoặc Edge trên máy tính/Android, hoặc dùng ô nhập thử bên dưới.</small></p>'
   return
  }
  if(state.pron.listening&&state.pron.rec){
   state.pron.rec.stop();return
  }
  stopPlayback()
  const rec=new SR()
  rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=1
  state.pron.rec=rec;state.pron.listening=true
  if(el('pronRecBtn'))el('pronRecBtn').textContent='⏹ Đang nghe… (Bấm để dừng)'
  el('pronResult').innerHTML='<p><small>Hãy đọc rõ ràng câu tiếng Anh phía trên…</small></p>'
  rec.onresult=e=>{
   if(state.pron.rec!==rec||!el('pronResult'))return
   const txt=Array.from(e.results).map(r=>r[0].transcript).join(' ')
   state.pron.lastTranscript=txt
   _pronEval(txt,e.results[e.results.length-1].isFinal)
  }
  rec.onerror=e=>{
   if(state.pron.rec!==rec||!el('pronResult'))return
   state.pron.listening=false
   if(el('pronRecBtn'))el('pronRecBtn').textContent='🎙️ Bắt đầu đọc'
   el('pronResult').innerHTML=`<p><small>Không thu được giọng nói (${esc(e.error)}). Kiểm tra quyền micro hoặc thử lại.</small></p>`
  }
  rec.onend=()=>{
   if(state.pron.rec!==rec||!el('pronResult'))return
   state.pron.listening=false
   if(el('pronRecBtn'))el('pronRecBtn').textContent='🎙️ Bắt đầu đọc'
  }
  rec.start()
 }

 function _pronEval(transcript,isFinal=true){
  const item=state.pron.items[state.pron.index]
  if(!item||!el('pronResult'))return
  const res=scorePronunciation(item.en,transcript)
  if(isFinal&&cleanWords(transcript).length){
   learning.pronHistory=[{date:dayKey(),text:item.en,score:res.score,matched:res.matched,total:res.total},...(Array.isArray(learning.pronHistory)?learning.pronHistory:[])].slice(0,12)
   saveLearning(res.score>=70)
  }
  const missed=res.tokens.filter(t=>!t.ok).map(t=>t.word)
  el('pronResult').innerHTML=`
   <div class="panel">
    <div class="row" style="margin:0 0 8px"><b>Độ khớp: ${res.score}% (${res.matched}/${res.total} từ)</b><small>${res.score>=85?'Rất tốt!':res.score>=60?'Khá ổn, chú ý các từ màu đỏ':'Thử nghe chậm và đọc lại từng cụm'}</small></div>
    <div class="pronTokens">${res.tokens.map(t=>`<button type="button" class="pronWord ${t.ok?'pronOk':'pronMiss'}" onclick="speak('${esc(t.word)}')" title="Bấm để nghe từ này">${esc(t.word)}</button>`).join(' ')}</div>
    <p><small>Hệ thống nghe được: “${esc(transcript||'…')}”</small></p>
    ${missed.length?`<small>Bấm vào các từ màu đỏ để nghe lại phát âm chuẩn (${missed.slice(0,5).map(esc).join(', ')}).</small>`:''}
   </div>
  `
 }

 // ==========================================================================
 // 4. VISUAL ANALYTICS: 16-WEEK STREAK HEATMAP, WEEKLY GOAL, FREEZE & RADAR
 // ==========================================================================
 function isoWeekKey(date=new Date()){
  const d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()))
  const dayNum=d.getUTCDay()||7
  d.setUTCDate(d.getUTCDate()+4-dayNum)
  const yearStart=new Date(Date.UTC(d.getUTCFullYear(),0,1))
  const wk=Math.ceil((((d-yearStart)/86400000)+1)/7)
  return d.getUTCFullYear()+'-W'+String(wk).padStart(2,'0')
 }

 function useStreakFreeze(){
  const wk=isoWeekKey()
  const yesterday=dayKey(-1)
  if(learning.freeze?.week===wk)return
  learning.freeze={week:wk,day:yesterday}
  saveLearning(false)
  if(typeof show==='function')show(3)
 }

 function setWeeklyGoal(n){
  learning.weeklyGoal=Math.max(3,Math.min(7,Number(n)||5))
  saveLearning(false)
  if(typeof show==='function')show(3)
 }

 function computeSkills(){
  const byType={Nghe:{got:0,max:0},'Đọc hiểu':{got:0,max:0},'Ngữ pháp':{got:0,max:0}}
  for(let i=0;i<lessons.length;i++){
   const l=lessons[i]
   if(l.words||!byType[l.type]||!Object.hasOwn(scores,i))continue
   byType[l.type].max+=l.q.length
   if(Object.hasOwn(scores,i))byType[l.type].got+=Number(scores[i])||0
  }
  const knownCards=Object.values(learning.cards||{}).filter(c=>c.stage>0).length
  const vocabPct=Math.min(100,Math.round(knownCards*100/Math.max(1,deck.length)))
  const pct=k=>byType[k].max?Math.round(100*byType[k].got/byType[k].max):0
  return [
   {name:'Nghe',val:pct('Nghe'),action:'practicePage(0,"Nghe")'},
   {name:'Đọc hiểu',val:pct('Đọc hiểu'),action:'practicePage(0,"Đọc hiểu")'},
   {name:'Từ vựng',val:vocabPct,action:'flashHome()'},
   {name:'Ngữ pháp',val:pct('Ngữ pháp'),action:'practicePage(0,"Ngữ pháp")'}
  ]
 }

 function analyticsHTML(){
  const totalDays=112
  const cells=[]
  const frozenDay=learning.freeze?.day||''
  const wk=isoWeekKey()
  const freezeUsedThisWeek=learning.freeze?.week===wk
  let activeDays=0,bestStreak=0,curStreak=0
  for(let off=totalDays-1;off>=0;off--){
   const k=dayKey(-off)
   const v=Number(learning.days[k]||0)
   const isFrozen=k===frozenDay&&v===0
   if(v>0||isFrozen){if(v>0)activeDays++;curStreak++;if(curStreak>bestStreak)bestStreak=curStreak}
   else curStreak=0
   const lvl=isFrozen?'F':v>=20?4:v>=10?3:v>=4?2:v>=1?1:0
   cells.push(`<span class="hmCell hm${lvl}" title="${k}: ${isFrozen?'Bảo vệ chuỗi':v+' lượt'}" aria-label="${k}: ${isFrozen?'Bảo vệ chuỗi':v+' lượt'}"></span>`)
  }

  // Weekly goal progress (last 7 days / Mon-Sun)
  const weeklyGoal=Number(learning.weeklyGoal||5)
  const dow=(new Date().getDay()+6)%7 // 0=Mon..6=Sun
  let weekDone=0
  for(let d=0;d<=dow;d++)if(Number(learning.days[dayKey(-d)]||0)>0)weekDone++
  const canFreeze=!freezeUsedThisWeek&&!Number(learning.days[dayKey(-1)]||0)&&Number(learning.days[dayKey(-2)]||0)>0
  const milestones=[3,7,14,30,100]

  // 4-skill radar SVG
  const skills=computeSkills()
  const cx=110,cy=105,R=72
  const angles=[-Math.PI/2,0,Math.PI/2,Math.PI]
  const pt=(r,ang)=>[+(cx+r*Math.cos(ang)).toFixed(1),+(cy+r*Math.sin(ang)).toFixed(1)]
  const rings=[0.25,0.5,0.75,1].map(f=>`<polygon points="${angles.map(a=>pt(R*f,a).join(',')).join(' ')}" class="radarRing"/>`).join('')
  const axes=angles.map(a=>{const [x,y]=pt(R,a);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radarAxis"/>`}).join('')
  const poly=skills.map((s,i)=>pt(Math.max(8,R*(s.val/100)),angles[i]).join(',')).join(' ')
  const labelsSvg=skills.map((s,i)=>{
   const [x,y]=pt(R+22,angles[i])
   return `<text x="${x}" y="${y+4}" text-anchor="middle" class="radarLbl">${s.name} (${s.val}%)</text>`
  }).join('')
  const reports=[7,30].map(n=>{
   const days=Array.from({length:n},(_,i)=>dayKey(-i))
   const attempts=days.map(k=>desk.data.practiceDays?.[k]).filter(Boolean)
   const total=attempts.reduce((a,r)=>a+r.total,0),correct=attempts.reduce((a,r)=>a+r.correct,0)
   return '<p><b>'+n+' ngày</b> · '+days.filter(k=>learning.days[k]>0).length+' ngày hoạt động · '+days.reduce((a,k)=>a+(learning.days[k]||0),0)+' lượt học'+(total?' · Luyện nhanh đúng '+correct+'/'+total:'')+'</p>'
  }).join('')
  const dueWeek=Array.from({length:7},(_,n)=>{
   const date=dayKey(n),num=Object.values(learning.cards).filter(c=>n?c.day===date:c.day<=date).length
   return '<li>'+(n?date.slice(8)+'/'+date.slice(5,7):'Hôm nay, kể cả quá hạn')+' · '+num+' thẻ</li>'
  }).join('')
  const weakest=[...skills].sort((a,b)=>a.val-b.val)[0]

  return `
   <section class="panel featAnalytics" id="progressAnalytics">
    <div class="row" style="margin:0 0 10px">
     <h3>Bản đồ học tập · 16 tuần qua</h3>
     <small>${activeDays} ngày có học · Chuỗi dài nhất ${bestStreak} ngày</small>
    </div>
    <details><summary>Báo cáo tuần, tháng và lịch ôn 7 ngày</summary>${reports}<ul>${dueWeek}</ul><button onclick="flashHome()">Ôn thẻ</button></details>
    <div class="hmWrap"  role="img" aria-label="Lịch nhiệt 16 tuần học tập">${cells.join('')}</div>
    <div class="hmLegend"><small>Ít</small><span class="hmCell hm0"></span><span class="hmCell hm1"></span><span class="hmCell hm2"></span><span class="hmCell hm3"></span><span class="hmCell hm4"></span><small>Nhiều</small></div>

    <div class="streakPanel">
     <div class="row" style="margin:0 0 6px">
      <b>Mục tiêu tuần · ${weekDone}/${weeklyGoal} ngày</b>
      <label style="display:inline-flex;align-items:center;gap:6px;font-size:.88rem">Tuần <select aria-label="Mục tiêu ngày mỗi tuần" onchange="lingoFeatures.setWeeklyGoal(+this.value)">${[3,4,5,6,7].map(n=>`<option value="${n}" ${n===weeklyGoal?'selected':''}>${n} ngày</option>`).join('')}</select></label>
     </div>
     ${track(Math.min(4,4*weekDone/weeklyGoal))}
     <div class="milestoneRow" aria-label="Huy hiệu chuỗi ngày">
      ${milestones.map(m=>`<span class="mileChip ${bestStreak>=m?'mileOn':''}">${bestStreak>=m?'🏅':'🔒'} ${m} ngày</span>`).join('')}
     </div>
     <div class="filters" style="margin:10px 0 0">
      ${canFreeze?`<button type="button" class="primary" onclick="lingoFeatures.useStreakFreeze()">🛡️ Dùng Bảo vệ chuỗi cho hôm qua</button>`:`<small>🛡️ Bảo vệ chuỗi: ${freezeUsedThisWeek?'Đã dùng trong tuần này ('+esc(frozenDay)+')':'Sẵn sàng (1 lần/tuần nếu lỡ nghỉ 1 ngày)'}</small>`}
     </div>
    </div>

    <div class="radarGrid">
     <svg viewBox="-28 0 276 210" class="radarSvg" role="img" aria-label="Biểu đồ 4 kỹ năng">${rings}${axes}<polygon points="${poly}" class="radarArea"/>${labelsSvg}</svg>
     <div class="radarBars">
      <h4>Cân bằng 4 kỹ năng</h4>
      ${skills.map(s=>`<div class="skillRow"><span>${s.name}</span><b>${s.val}%</b><div class="track" style="margin:4px 0 8px"><div style="width:${s.val}%"></div></div></div>`).join('')}
      <p><small>Kỹ năng cần ưu tiên nhất: <b>${weakest.name}</b></small></p>
      <div class="filters">
       <button type="button" class="primary" onclick="lingoFeatures.dailySession()">Phiên 15 phút ngay ${arrow}</button>
       <button type="button" onclick="lingoFeatures.quickSync()">Đồng bộ QR</button>
      </div>
     </div>
    </div>
   </section>
  `
 }

 function drillTopErrors(){
  const keys=(typeof bookKeys!=='undefined'&&bookKeys.length?bookKeys:Object.keys(learning.errors||{}))
   .filter(k=>learning.errors[k])
   .sort((a,b)=>(learning.errors[b]?.times||0)-(learning.errors[a]?.times||0))
   .slice(0,10)
  if(!keys.length)return
  if(typeof bookKeys!=='undefined'){bookKeys.length=0;bookKeys.push(...keys)}
  if(typeof openError==='function')openError(0)
 }

 // ==========================================================================
 // 5. OFFLINE BRANCHING ROLE-PLAY REFLEX PRACTICE
 // ==========================================================================
 const roleplayScenarios=[
  {
   title:'Quán cà phê & Gọi món',
   role:'Barista',
   turns:[
    {bot:'Hi there! What can I get started for you today?',vi:'Chào bạn! Hôm nay bạn muốn gọi đồ uống gì?',
     opts:[
      {en:'Could I have an iced latte with less sugar, please?',score:2,tip:'Rất tự nhiên và lịch sự trong tình huống gọi đồ uống.'},
      {en:'Give me one cold coffee.',score:1,tip:'Hiểu ý nhưng “Give me” hơi cộc; nên dùng “Could I have…” hoặc “I’d like…”.'},
      {en:'I want drink coffee cold.',score:0,tip:'Thiếu “to” và sai trật tự tính từ; hãy nói “I’d like an iced coffee, please.”'}
     ]},
    {bot:'Sure thing! Would you like that for here or to go?',vi:'Được ạ! Bạn dùng tại quán hay mang đi?',
     opts:[
      {en:'To go, please. I am heading to the office.',score:2,tip:'Ngắn gọn, tự nhiên đúng ngữ cảnh.'},
      {en:'I take away it.',score:1,tip:'Nên nói “To go, please” (Mỹ) hoặc “Takeaway, please” (Anh).'},
      {en:'No, I go home now.',score:0,tip:'Chưa trả lời trực tiếp câu hỏi “for here or to go”.'}
     ]},
    {bot:'That will be four dollars fifty. Cash or card?',vi:'Của bạn hết 4 đô 50. Bạn thanh toán tiền mặt hay thẻ?',
     opts:[
      {en:'I’ll pay by card, please.',score:2,tip:'Chuẩn xác! “pay by card” hoặc “pay in cash”.'},
      {en:'Card is okay.',score:1,tip:'Hiểu được, thêm “I’ll pay by card, please” sẽ tự nhiên hơn.'},
      {en:'I pay with money card.',score:0,tip:'Không dùng “money card”; dùng “by card” hoặc “by credit card”.'}
     ]},
    {bot:'All set! Your drink will be ready at the end of the counter.',vi:'Xong rồi! Đồ uống sẽ sẵn sàng ở cuối quầy nhé.',
     opts:[
      {en:'Thanks a lot! Have a great day.',score:2,tip:'Lời cảm ơn và chào kết tự nhiên.'},
      {en:'Okay, thank you.',score:1,tip:'Đúng và lịch sự, có thể thêm “Have a nice day”.'},
      {en:'Yes, I wait counter.',score:0,tip:'Nên nói “Thank you, I’ll wait over there.”'}
     ]}
   ]
  },
  {
   title:'Nhận phòng khách sạn',
   role:'Receptionist',
   turns:[
    {bot:'Good afternoon! Welcome to Riverview Hotel. How may I help you?',vi:'Chào buổi chiều! Chào mừng đến khách sạn Riverview. Tôi có thể giúp gì ạ?',
     opts:[
      {en:'Hi, I have a reservation under the name Minh Nguyen.',score:2,tip:'Mẫu câu chuẩn nhất khi check-in khách sạn.'},
      {en:'I booked a room. My name is Minh.',score:1,tip:'Đúng ý và dễ hiểu, “under the name…” sẽ chuyên nghiệp hơn.'},
      {en:'I want sleep here tonight.',score:0,tip:'Nên dùng “I have a reservation” hoặc “I’d like to check in”.'}
     ]},
    {bot:'I found your booking for two nights. May I see your passport, please?',vi:'Tôi đã thấy đặt phòng 2 đêm của bạn. Cho tôi xem hộ chiếu được không ạ?',
     opts:[
      {en:'Of course, here you go.',score:2,tip:'“Here you go” / “Here it is” là cách đưa đồ rất tự nhiên.'},
      {en:'Yes, take my passport.',score:1,tip:'“Take” nghe hơi cứng; nên dùng “Here you are”.'},
      {en:'Passport is in bag wait.',score:0,tip:'Nên nói “Just a moment, let me get it from my bag.”'}
     ]},
    {bot:'Thank you. Breakfast is served from 6:30 to 10:00 on the second floor.',vi:'Cảm ơn bạn. Bữa sáng phục vụ từ 6:30 đến 10:00 ở tầng 2.',
     opts:[
      {en:'Great, is breakfast included in my room rate?',score:2,tip:'Câu hỏi nối tiếp rất tự nhiên và đúng từ vựng (“room rate”).'},
      {en:'Breakfast is free or pay?',score:1,tip:'Nên hỏi “Is breakfast included?” cho tự nhiên.'},
      {en:'I do not know floor two.',score:0,tip:'Chưa đúng ngữ pháp; nên hỏi “Where is the elevator?”'}
     ]},
    {bot:'Yes, it is included. Here is your key card for room 412.',vi:'Vâng, đã bao gồm rồi ạ. Đây là thẻ phòng 412 của bạn.',
     opts:[
      {en:'Thank you very much. Could you tell me where the elevator is?',score:2,tip:'Câu hỏi lịch sự, rõ ràng.'},
      {en:'Thanks. Where elevator?',score:1,tip:'Thiếu động từ “is” và mạo từ “the”.'},
      {en:'Okay room four twelve.',score:0,tip:'Nên cảm ơn trước khi nhận thẻ phòng.'}
     ]}
   ]
  },
  {
   title:'Phỏng vấn xin việc',
   role:'Interviewer',
   turns:[
    {bot:'Thanks for coming in today. Could you tell me a little about yourself?',vi:'Cảm ơn bạn đã đến hôm nay. Bạn có thể giới thiệu ngắn gọn về bản thân không?',
     opts:[
      {en:'I have three years of experience in customer support, and I enjoy solving client problems.',score:2,tip:'Đi thẳng vào kinh nghiệm liên quan công việc, rất chuyên nghiệp.'},
      {en:'My name is Nam, I am 25 and I like football.',score:1,tip:'Quá cá nhân cho phỏng vấn; nên nhấn mạnh kỹ năng & kinh nghiệm.'},
      {en:'I work company before three year.',score:0,tip:'Sai thì và số nhiều: “I worked at a company for three years.”'}
     ]},
    {bot:'What would you say is your biggest strength at work?',vi:'Điểm mạnh lớn nhất của bạn trong công việc là gì?',
     opts:[
      {en:'I stay calm under pressure and always meet tight deadlines.',score:2,tip:'Cụm “under pressure” và “meet tight deadlines” rất ghi điểm.'},
      {en:'I am hard-working and friendly.',score:1,tip:'Đúng nhưng hơi chung chung; nên kèm kết quả cụ thể.'},
      {en:'My strong is work fast.',score:0,tip:'Dùng danh từ “strength” thay cho tính từ “strong”.'}
     ]},
    {bot:'Why are you interested in joining our team?',vi:'Tại sao bạn muốn gia nhập đội ngũ của chúng tôi?',
     opts:[
      {en:'I admire your recent product launch and want to contribute my skills to a growing team.',score:2,tip:'Thể hiện đã tìm hiểu công ty và nêu rõ giá trị đóng góp.'},
      {en:'Because your company is big and near my house.',score:1,tip:'Quá thực tế theo hướng cá nhân; nên nói thêm về cơ hội phát triển.'},
      {en:'I need new job and money.',score:0,tip:'Tránh trả lời chỉ vì tiền trong phỏng vấn.'}
     ]}
   ]
  },
  {
   title:'Họp nhóm & Báo cáo tiến độ',
   role:'Team Lead',
   turns:[
    {bot:'Morning everyone. How is the client report coming along?',vi:'Chào cả nhóm. Báo cáo khách hàng tiến triển thế nào rồi?',
     opts:[
      {en:'We’re almost done—just waiting on the final sales figures from Finance.',score:2,tip:'Cập nhật rõ tiến độ và nêu ngay điểm nghẽn cụ thể.'},
      {en:'It is nearly finish, wait Finance.',score:1,tip:'Nên dùng “almost finished” và “waiting for Finance”.'},
      {en:'Not finish yet.',score:0,tip:'Quá ngắn, không cho trưởng nhóm biết nguyên nhân hay thời điểm xong.'}
     ]},
    {bot:'Got it. Do you think we can still send it out by 5 PM today?',vi:'Hiểu rồi. Bạn nghĩ mình vẫn gửi kịp trước 5 giờ chiều nay chứ?',
     opts:[
      {en:'Yes, as long as we receive the numbers before 3 PM, we’ll make the deadline.',score:2,tip:'Cam kết có điều kiện rõ ràng (“as long as…”, “make the deadline”).'},
      {en:'Maybe yes, I will try.',score:1,tip:'Hơi mơ hồ; nên nêu rõ mốc thời gian hoặc điều kiện.'},
      {en:'I don’t know.',score:0,tip:'Thiếu chủ động trong môi trường công sở.'}
     ]},
    {bot:'Great. Let me know right away if you run into any blockers.',vi:'Tuyệt. Báo ngay cho mình nếu gặp vướng mắc gì nhé.',
     opts:[
      {en:'Will do—I’ll keep you posted this afternoon.',score:2,tip:'“Will do” và “keep you posted” là cụm cực kỳ tự nhiên trong tiếng Anh công sở.'},
      {en:'Okay, I will message you.',score:1,tip:'Đúng và rõ ý.'},
      {en:'Yes, no problem blocker.',score:0,tip:'Sai cấu trúc; hãy nói “Sure, I’ll let you know if anything comes up.”'}
     ]}
   ]
  },
  {
   title:'Sân bay & Hỏi đường',
   role:'Airline Staff',
   turns:[
    {bot:'Hello! May I see your boarding pass and passport?',vi:'Xin chào! Cho tôi xem thẻ lên máy bay và hộ chiếu của bạn nhé?',
     opts:[
      {en:'Here they are. Could I ask which gate my flight leaves from?',score:2,tip:'Lịch sự và hỏi thông tin cần thiết ngay.'},
      {en:'Here. What gate is flight?',score:1,tip:'Nên thêm “my” và dùng câu đầy đủ “Which gate is my flight at?”'},
      {en:'I give passport you.',score:0,tip:'Sai trật tự từ; nói “Here is my passport.”'}
     ]},
    {bot:'You’re at Gate 14. Go straight past security and turn left.',vi:'Bạn đi cửa 14. Đi thẳng qua khu an ninh rồi rẽ trái.',
     opts:[
      {en:'Got it, about how long does it take to walk there?',score:2,tip:'Câu hỏi thời gian di chuyển chuẩn xác (“how long does it take to…”).'},
      {en:'How many minutes to go there?',score:1,tip:'Hiểu ý, nhưng “How long does it take to walk there?” tự nhiên hơn.'},
      {en:'Gate 14 is far or near?',score:0,tip:'Nên hỏi “Is Gate 14 far from here?”'}
     ]},
    {bot:'About ten minutes. Boarding starts in half an hour.',vi:'Khoảng 10 phút ạ. Sẽ bắt đầu lên máy bay sau nửa tiếng nữa.',
     opts:[
      {en:'Thank you so much for your help!',score:2,tip:'Ngắn gọn, lịch sự.'},
      {en:'Thanks, bye.',score:1,tip:'Ổn nhưng hơi thân mật quá với nhân viên.'},
      {en:'Okay ten minute.',score:0,tip:'Nên cảm ơn nhân viên đã chỉ đường.'}
     ]}
   ]
  },
  {
   title:'Hiệu thuốc & Sức khỏe',
   role:'Pharmacist',
   turns:[
    {bot:'Hello, how can I help you today?',vi:'Xin chào, hôm nay tôi có thể giúp gì cho bạn?',
     opts:[
      {en:'Hi, I’ve had a sore throat and a mild fever since yesterday.',score:2,tip:'Dùng thì hiện tại hoàn thành “I’ve had… since yesterday” cực chuẩn cho triệu chứng kéo dài.'},
      {en:'I have throat pain and hot body.',score:1,tip:'Dùng cụm chuẩn “a sore throat” và “a fever”.'},
      {en:'My neck hurt very much.',score:0,tip:'“neck” là cổ bên ngoài; đau họng là “sore throat”.'}
     ]},
    {bot:'Are you allergic to any medications?',vi:'Bạn có bị dị ứng với loại thuốc nào không?',
     opts:[
      {en:'No, I don’t have any known allergies.',score:2,tip:'Chính xác và tự nhiên trong ngữ cảnh y tế.'},
      {en:'No, I am not allergic.',score:1,tip:'Đúng và dễ hiểu.'},
      {en:'No allergy medicine me.',score:0,tip:'Nên nói “No, I’m not allergic to anything.”'}
     ]},
    {bot:'Take one tablet every six hours after meals, and drink plenty of water.',vi:'Uống 1 viên mỗi 6 giờ sau bữa ăn và uống nhiều nước nhé.',
     opts:[
      {en:'Thank you. Will this medicine make me drowsy?',score:2,tip:'Câu hỏi thực tế rất hay (“make me drowsy / sleepy”).'},
      {en:'Thanks, can I drive after drink this?',score:1,tip:'Uống thuốc dùng “take medicine”, không dùng “drink medicine”.'},
      {en:'Okay, eat one pill.',score:0,tip:'Dùng “take a tablet/pill”, không dùng “eat”.'}
     ]}
   ]
  },
  {
   title:'Đổi trả hàng & Khiếu nại',
   role:'Customer Service',
   turns:[
    {bot:'Hello, Customer Care speaking. How can I assist you today?',vi:'Xin chào, bộ phận Chăm sóc khách hàng nghe đây. Tôi có thể hỗ trợ gì ạ?',
     opts:[
      {en:'Hi, I ordered a headset last week, but it arrived with a cracked charger.',score:2,tip:'Nêu rõ sản phẩm, thời điểm mua và lỗi cụ thể ngay câu mở đầu.'},
      {en:'My order is broken, I want change.',score:1,tip:'Hiểu ý nhưng nên dùng “damaged/faulty” và “exchange it” hoặc “request a replacement”.'},
      {en:'Bad product, give money back now.',score:0,tip:'Quá gay gắt và thiếu thông tin đơn hàng.'}
     ]},
    {bot:'I’m really sorry about that. Could you share your order number so I can look it up?',vi:'Rất xin lỗi bạn vì sự cố này. Bạn cho tôi mã đơn hàng để kiểm tra nhé?',
     opts:[
      {en:'Sure, the order number is 48219. Would you prefer a replacement or a refund?',score:1,tip:'Đưa mã đơn tốt nhưng câu hỏi cuối bị ngược vai (nhân viên mới là người hỏi bạn).'},
      {en:'Of course, it’s 48219. I’d prefer a replacement if it’s in stock.',score:2,tip:'Cung cấp mã đơn gọn gàng và nêu luôn phương án mong muốn một cách lịch sự.'},
      {en:'Number 48219. Fix quick.',score:0,tip:'Thiếu lịch sự và chưa nói rõ muốn đổi mới hay hoàn tiền.'}
     ]},
    {bot:'We have it in stock and will ship a new one free of charge tomorrow.',vi:'Bên tôi còn hàng và sẽ gửi đổi mới miễn phí vào ngày mai ạ.',
     opts:[
      {en:'That sounds great. Do I need to return the damaged item as well?',score:2,tip:'Câu hỏi nối tiếp rất thực tế và tự nhiên.'},
      {en:'Okay, thanks. Send old back?',score:1,tip:'Nên nói đủ câu “Should I send the damaged one back?”'},
      {en:'Good, bye.',score:0,tip:'Chưa xác nhận quy trình hoàn trả hàng lỗi.'}
     ]}
   ]
  },
  {
   title:'Thương lượng lương & Offer',
   role:'HR Manager',
   turns:[
    {bot:'We’d love to offer you the position with a starting salary of 18 million VND per month.',vi:'Chúng tôi rất muốn mời bạn nhận vị trí này với mức lương khởi điểm 18 triệu/tháng.',
     opts:[
      {en:'Thank you for the offer—I’m excited about the role. Based on my experience, is there room to consider 21 million?',score:2,tip:'Cảm ơn trước, bày tỏ hào hứng rồi đề xuất mức mong muốn kèm cơ sở kinh nghiệm — chuẩn mẫu thương lượng.'},
      {en:'Thanks, I want 21 million.',score:1,tip:'Hơi thẳng quá; nên thêm lý do kinh nghiệm và dùng câu hỏi mở “Is there any flexibility…?”'},
      {en:'Too low. I cannot work for 18 million.',score:0,tip:'Quá cứng nhắc, dễ đóng cửa đàm phán.'}
     ]},
    {bot:'Our budget for this band tops out at 20 million, plus a quarterly performance bonus.',vi:'Ngân sách bậc này tối đa là 20 triệu, cộng thưởng hiệu suất theo quý.',
     opts:[
      {en:'I appreciate the transparency. Could you share how the quarterly bonus is calculated?',score:2,tip:'Rất chuyên nghiệp! Hỏi rõ cơ chế thưởng trước khi chốt.'},
      {en:'Okay, how much is bonus?',score:1,tip:'Đúng ý nhưng thiếu mạo từ “the bonus” và hơi ngắn.'},
      {en:'No bonus, give cash.',score:0,tip:'Nên lắng nghe tổng thu nhập (total compensation) một cách chuyên nghiệp.'}
     ]},
    {bot:'The bonus averages one month’s salary per year. Would you like a couple of days to review the written offer?',vi:'Thưởng trung bình khoảng 1 tháng lương/năm. Bạn có muốn vài ngày để xem thư mời chính thức không?',
     opts:[
      {en:'Yes, please. I’ll review the details and get back to you by Thursday.',score:2,tip:'Chốt mốc phản hồi cụ thể (“get back to you by Thursday”) rất đáng tin cậy.'},
      {en:'Okay, I answer later.',score:1,tip:'Nên dùng “I’ll get back to you” kèm ngày cụ thể.'},
      {en:'Send email fast.',score:0,tip:'Thiếu lịch sự trong giao tiếp nhân sự.'}
     ]}
   ]
  },
  {
   title:'Hỏi đáp sau thuyết trình (Q&A)',
   role:'Client',
   turns:[
    {bot:'Thanks for the presentation. How long will it take to roll out this system across all branches?',vi:'Cảm ơn bài thuyết trình. Mất bao lâu để triển khai hệ thống này cho toàn bộ chi nhánh?',
     opts:[
      {en:'Great question. We plan a two-week pilot first, followed by a full rollout within two months.',score:2,tip:'Cấu trúc trả lời Q&A chuẩn mực: ghi nhận câu hỏi + chia giai đoạn rõ ràng.'},
      {en:'About two months maybe.',score:1,tip:'Đúng ý nhưng “maybe” tạo cảm giác thiếu chắc chắn.'},
      {en:'I am not sure how long.',score:0,tip:'Nếu chưa chắc, hãy nói “I’ll confirm the exact timeline with our ops team and follow up by email.”'}
     ]},
    {bot:'What happens if our staff struggle to adapt during the first week?',vi:'Chuyện gì xảy ra nếu nhân viên bên tôi gặp khó khăn thích nghi trong tuần đầu?',
     opts:[
      {en:'We’ll provide hands-on training sessions and a dedicated support hotline throughout the first month.',score:2,tip:'Nêu giải pháp cụ thể giúp khách hàng yên tâm (“hands-on training”, “dedicated hotline”).'},
      {en:'Don’t worry, it is very easy to use.',score:1,tip:'Hơi chủ quan; nên nêu rõ cơ chế hỗ trợ đi kèm.'},
      {en:'They must read manual.',score:0,tip:'Nghe thiếu tinh thần hỗ trợ khách hàng.'}
     ]},
    {bot:'That sounds reassuring. Can you send us the slide deck after this meeting?',vi:'Nghe rất yên tâm. Bạn gửi bộ slide cho chúng tôi sau cuộc họp này nhé?',
     opts:[
      {en:'Certainly—I’ll email the slides along with a summary of today’s Q&A this afternoon.',score:2,tip:'Chuyên nghiệp và tạo thiện cảm khi chủ động gửi kèm tóm tắt Q&A.'},
      {en:'Yes, I send you tonight.',score:1,tip:'Thiếu “will”: “Yes, I’ll send it to you this evening.”'},
      {en:'Okay, later.',score:0,tip:'Quá cộc lốc khi chốt với khách hàng.'}
     ]}
   ]
  },
  {
   title:'Đặt bàn nhà hàng & Gọi món',
   role:'Waiter',
   turns:[
    {bot:'Good evening! Welcome to Green Leaf Bistro. Do you have a reservation?',vi:'Chào buổi tối! Chào mừng đến Green Leaf Bistro. Bạn đã đặt bàn trước chưa?',
     opts:[
      {en:'No, we don’t—would you have a table for two near the window?',score:2,tip:'Tự nhiên, lịch sự và nêu rõ yêu cầu chỗ ngồi.'},
      {en:'No booking. Two people please.',score:1,tip:'Hiểu ý nhưng nên nói thành câu đầy đủ “A table for two, please.”'},
      {en:'I want sit two chairs.',score:0,tip:'Trong nhà hàng luôn dùng “a table for two”, không dùng “two chairs”.'}
     ]},
    {bot:'Right this way! Are you ready to order, or do you need a few more minutes?',vi:'Mời bạn lối này! Bạn sẵn sàng gọi món chưa hay cần thêm vài phút?',
     opts:[
      {en:'We’re ready, thanks. I’ll have the grilled salmon, and my friend would like the mushroom pasta.',score:2,tip:'Mẫu “I’ll have…” và “would like…” chuẩn 100% khi gọi món.'},
      {en:'Ready. One fish and one pasta.',score:1,tip:'Hơi cộc; thêm “please” và tên món cụ thể sẽ lịch sự hơn.'},
      {en:'Bring food now.',score:0,tip:'Quá mệnh lệnh và chưa nêu tên món.'}
     ]},
    {bot:'Would you like anything to drink with your meal?',vi:'Bạn có muốn gọi thêm đồ uống dùng kèm bữa ăn không?',
     opts:[
      {en:'Just two glasses of sparkling water with lemon, please.',score:2,tip:'Cực kỳ tự nhiên và chuẩn từ vựng nhà hàng.'},
      {en:'Two water, please.',score:1,tip:'“water” không đếm được; hãy nói “two glasses/bottles of water”.'},
      {en:'No drink, I full.',score:0,tip:'Nên nói “Just tap water for now, thank you.”'}
     ]}
   ]
  },
  {
   title:'Thuê nhà & Trao đổi chủ nhà',
   role:'Landlord',
   turns:[
    {bot:'Thanks for coming to view the apartment. What do you think of the space so far?',vi:'Cảm ơn bạn đã đến xem căn hộ. Bạn thấy không gian đến giờ thế nào?',
     opts:[
      {en:'It’s very bright and quiet. Are utilities like water and internet included in the monthly rent?',score:2,tip:'Khen lịch sự rồi hỏi thẳng chi phí thực tế (“utilities”, “monthly rent”).'},
      {en:'Nice room. Water and wifi free?',score:1,tip:'Nên hỏi “Are water and Wi-Fi included in the rent?”'},
      {en:'Okay, how much all money?',score:0,tip:'Nên dùng “What are the total monthly costs?”'}
     ]},
    {bot:'Water and building fees are included, while electricity and internet are billed separately.',vi:'Nước và phí quản lý đã bao gồm, còn điện và mạng tính riêng.',
     opts:[
      {en:'That makes sense. What are the deposit terms and minimum lease length?',score:2,tip:'Hỏi đúng 2 điểm quan trọng nhất khi thuê nhà (“deposit”, “lease length”).'},
      {en:'How many months I must stay?',score:1,tip:'Nên hỏi “What is the minimum lease term?”'},
      {en:'Okay, pay deposit when?',score:0,tip:'Hỏi đầy đủ “How much is the security deposit?”'}
     ]},
    {bot:'One month’s deposit and a six-month minimum lease. Would you like to move in next month?',vi:'Cọc 1 tháng và hợp đồng tối thiểu 6 tháng. Bạn muốn chuyển vào tháng tới chứ?',
     opts:[
      {en:'Yes, if everything checks out, I’d be ready to sign the lease and move in on the first.',score:2,tip:'Chốt lịch rõ ràng và tự nhiên (“on the first”).'},
      {en:'Yes, I come next month.',score:1,tip:'Dùng “move in” thay cho “come” khi nói về chuyển vào nhà mới.'},
      {en:'Okay, give key.',score:0,tip:'Cần xác nhận ký hợp đồng trước khi nhận chìa khóa.'}
     ]}
   ]
  },
  {
   title:'Xử lý sự cố kỹ thuật / IT',
   role:'IT Specialist',
   turns:[
    {bot:'Hi, IT Helpdesk here. Could you describe the issue you’re experiencing?',vi:'Xin chào, bộ phận Hỗ trợ IT nghe đây. Bạn mô tả lỗi đang gặp phải nhé?',
     opts:[
      {en:'Since this morning, my laptop keeps disconnecting from the office VPN whenever I open the shared drive.',score:2,tip:'Mô tả cực rõ thời điểm, triệu chứng và hành động gây lỗi.'},
      {en:'My computer internet broken.',score:1,tip:'Hơi chung chung; nên nói rõ lỗi mạng Wi-Fi hay VPN.'},
      {en:'Fix laptop please, not work.',score:0,tip:'Thiếu thông tin để IT chẩn đoán sự cố.'}
     ]},
    {bot:'Have you tried restarting the VPN client or switching to the backup server?',vi:'Bạn đã thử khởi động lại ứng dụng VPN hoặc chuyển sang máy chủ dự phòng chưa?',
     opts:[
      {en:'I restarted the app twice, but I haven’t tried the backup server yet—could you walk me through it?',score:2,tip:'Báo rõ bước đã thử và nhờ hướng dẫn (“walk me through it”) rất tự nhiên.'},
      {en:'Yes restart already, still error.',score:1,tip:'Thiếu chủ ngữ/trợ động từ: “I’ve already restarted it, and the error persists.”'},
      {en:'No, I do not know.',score:0,tip:'Nên nói rõ mình chưa thử và nhờ hướng dẫn từng bước.'}
     ]},
    {bot:'Sure! Open Settings, choose “Asia-2 Backup”, and click Reconnect. Let me know if it holds.',vi:'Được chứ! Mở Settings, chọn “Asia-2 Backup” rồi bấm Reconnect. Báo mình nếu kết nối ổn nhé.',
     opts:[
      {en:'That worked—the shared drive loaded right away. Thanks a lot for your help!',score:2,tip:'Xác nhận đã khắc phục thành công và cảm ơn gọn gàng.'},
      {en:'Okay, working now, bye.',score:1,tip:'Ổn nhưng nên nói lời cảm ơn lịch sự hơn.'},
      {en:'Yes, done.',score:0,tip:'Nên xác nhận cụ thể xem lỗi đã hết hẳn chưa.'}
     ]}
   ]
  }
 ]

 function roleplay(sc=state.rp.sc){
  stopAll()
  state.rp={sc:Math.max(0,Math.min(roleplayScenarios.length-1,sc)),turn:0,score:0,max:0,log:[],timer:null,rec:null,timed:state.rp.timed,done:false}
  renderRoleplay()
 }

 function renderRoleplay(){
  const rp=state.rp
  const scenario=roleplayScenarios[rp.sc]
  const turn=scenario.turns[rp.turn]
  const tabs=roleplayScenarios.map((s,i)=>`<button type="button" class="${i===rp.sc?'active':''}" onclick="lingoFeatures.roleplay(${i})">${i+1}. ${esc(s.title)}</button>`).join('')
  const historyHtml=rp.log.map(entry=>`
   <div class="rpLine rpBot"><b>${esc(scenario.role)}:</b> <span lang="en">${esc(entry.bot)}</span></div>
   <div class="rpLine rpUser ${entry.score===2?'good':entry.score===1?'':'bad'}"><b>Bạn:</b> <span lang="en">${esc(entry.user)}</span><small>${esc(entry.tip)}</small></div>
  `).join('')

  if(rp.done||!turn){
   const pct=rp.max?Math.round(100*rp.score/rp.max):100
   panelPage('/hoi-thoai-phan-xa','Hội thoại phản xạ (Offline)',`
    <div class="filters">${tabs}</div>
    <section class="panel featCard">
     <div class="featBadge">Hoàn thành · ${pct}% độ tự nhiên</div>
     <h3>${esc(scenario.title)} · ${rp.score}/${rp.max} điểm</h3>
     ${track(4*rp.score/Math.max(1,rp.max))}
     <div class="rpLog">${historyHtml}</div>
     <div class="filters" style="margin-top:14px">
      <button type="button" class="primary" onclick="lingoFeatures.roleplay(${(rp.sc+1)%roleplayScenarios.length})">Tình huống tiếp theo ${arrow}</button>
      <button type="button" onclick="lingoFeatures.roleplay(${rp.sc})">Luyện lại tình huống này</button>
     </div>
    </section>
   `)
   return
  }

  const shuffledOpts=(typeof desk!=='undefined'?desk.shuffle(turn.opts.map((o,i)=>({...o,orig:i}))):turn.opts.map((o,i)=>({...o,orig:i})))
  rp._opts=shuffledOpts
  panelPage('/hoi-thoai-phan-xa','Hội thoại phản xạ (Offline)',`
   <p>Luyện phản xạ giao tiếp theo kịch bản thực tế ngay trên trình duyệt (không cần API key).</p>
   <div class="filters">${tabs}</div>
   <section class="panel featCard" id="rpStage">
    <div class="row" style="margin:0 0 8px">
     <span class="featBadge">Lượt ${rp.turn+1}/${scenario.turns.length} · ${esc(scenario.role)}</span>
     <small id="rpClock">${rp.timed?'⏱ 15s':''}</small>
    </div>
    ${historyHtml?`<div class="rpLog">${historyHtml}</div>`:''}
    <div class="rpLine rpBot">
     <b>${esc(scenario.role)}:</b> <span lang="en">${esc(turn.bot)}</span>
     <small>${esc(turn.vi)}</small>
    </div>
    <div class="filters">
     <button type="button" onclick="speak('${esc(turn.bot).replace(/'/g,"\\'")}')">▶ Nghe lượt đối thoại</button>
     <button type="button" onclick="lingoFeatures._rpToggleTimer()">${rp.timed?'⏱ Tắt đếm 15s':'⏱ Bật đếm 15s'}</button>
    </div>
    <p><small>Chọn câu trả lời tự nhiên nhất:</small></p>
    <div id="rpChoices">${shuffledOpts.map((o,idx)=>`<button type="button" class="item" onclick="lingoFeatures._rpPick(${idx})"><span lang="en">${esc(o.en)}</span></button>`).join('')}</div>
   </section>
  `)
  if(rp.timed){
   let left=15
   rp.timer=setInterval(()=>{
    left--
    if(el('rpClock'))el('rpClock').textContent=left>0?`⏱ ${left}s`:'⏱ Hết giờ phản xạ — vẫn có thể chọn!'
    if(left<=0){clearInterval(rp.timer);rp.timer=null}
   },1000)
  }
 }

 function _rpToggleTimer(){
  state.rp.timed=!state.rp.timed
  if(state.rp.timer){clearInterval(state.rp.timer);state.rp.timer=null}
  renderRoleplay()
 }

 function _rpPick(idx){
  const rp=state.rp
  const scenario=roleplayScenarios[rp.sc]
  const turn=scenario.turns[rp.turn]
  const picked=rp._opts?.[idx]
  if(!turn||!picked)return
  if(rp.timer){clearInterval(rp.timer);rp.timer=null}
  rp.score+=picked.score
  rp.max+=2
  rp.log.push({bot:turn.bot,user:picked.en,score:picked.score,tip:picked.tip})
  saveLearning(true)
  rp.turn++
  if(rp.turn>=scenario.turns.length)rp.done=true
  renderRoleplay()
 }

 // ==========================================================================
 // 6. QUICK SYNC VIA COMPACT CODE & QR SVG (with Smart Merge)
 // ==========================================================================
 const toB64Url=bytes=>{
  let bin=''
  for(const b of bytes)bin+=String.fromCharCode(b)
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 }
 const fromB64Url=str=>{
  const pad=str.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((str.length+3)%4)
  const bin=atob(pad)
  const out=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i)
  return out
 }

 const portable=rows=>Object.fromEntries(Object.entries(rows||{}).filter(([k])=>!k.startsWith('quick:')))
 const localOnly=rows=>Object.fromEntries(Object.entries(rows||{}).filter(([k])=>k.startsWith('quick:')))
 async function encodeSyncPayload(){
  const payload={
   v:2,
   s:scores,
   d:learning.days||{},
   g:learning.goal||10,
   st:Object.keys(learning.stars||{}).map(Number),
   c:learning.cards||{},
   e:portable(learning.errors),h:learning.history||[],stats:portable(learning.skillStats)
  }
  const raw=new TextEncoder().encode(JSON.stringify(payload))
  if(typeof CompressionStream==='function'){
   try{
    const cs=new CompressionStream('deflate-raw')
    const buf=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(cs)).arrayBuffer())
    return 'LINGO1Z:'+toB64Url(buf)
   }catch{}
  }
  return 'LINGO1:'+toB64Url(raw)
 }

 async function decodeSyncPayload(code){
  const trimmed=String(code||'').trim()
  if(trimmed.length>16000000)throw Error('Mã quá lớn. Hãy dùng tệp JSON.')
  const clean=trimmed.includes('#sync=')?decodeURIComponent(trimmed.split('#sync=')[1].split('&')[0]):trimmed
  if(clean.startsWith('LINGO1Z:')){
   if(typeof DecompressionStream!=='function')throw Error('Trình duyệt không hỗ trợ giải nén.')
   const bytes=fromB64Url(clean.slice(8))
   const ds=new DecompressionStream('deflate-raw')
   const reader=new Blob([bytes]).stream().pipeThrough(ds).getReader()
   let length=0
   const chunks=[]
   while(true){
    const {done,value}=await reader.read()
    if(done)break
    length+=value.length
    if(length>12000000){await reader.cancel();throw Error('Mã quá lớn. Hãy dùng tệp sao lưu JSON.')}
    chunks.push(value)
   }
   const text=await new Blob(chunks).text()
   return JSON.parse(text,syncField)
  }
  if(clean.startsWith('LINGO1:')){
   const bytes=fromB64Url(clean.slice(7))
   return JSON.parse(new TextDecoder().decode(bytes),syncField)
  }
  throw Error('Mã đồng bộ không hợp lệ (cần bắt đầu bằng LINGO1: hoặc LINGO1Z:).')
 }

 // ISO/IEC 18004 QR Code encoder (Versions 1-9, Byte mode, ECC-L, up to 230 bytes)
 const QR=(()=>{
  const EXP=new Uint8Array(512),LOG=new Uint8Array(256)
  for(let i=0,x=1;i<255;i++){EXP[i]=x;EXP[i+255]=x;LOG[x]=i;x=x&128?(x<<1)^285:x<<1}
  const gfMul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0
  const polyMul=(p,q)=>{const r=new Uint8Array(p.length+q.length-1);for(let i=0;i<p.length;i++)for(let j=0;j<q.length;j++)r[i+j]^=gfMul(p[i],q[j]);return r}
  const rsGen=n=>{let g=new Uint8Array([1]);for(let i=0;i<n;i++)g=polyMul(g,new Uint8Array([1,EXP[i]]));return g}
  const rsEcc=(data,n)=>{const g=rsGen(n),r=new Uint8Array(n);for(const b of data){const f=b^r[0];r.copyWithin(0,1);r[n-1]=0;for(let i=0;i<n;i++)r[i]^=gfMul(g[i+1],f)}return r}
  const VER=[
   null,
   {cap:17,cw:19,ecc:7,blocks:1,align:[],vinfo:0},
   {cap:32,cw:34,ecc:10,blocks:1,align:[6,18],vinfo:0},
   {cap:53,cw:55,ecc:15,blocks:1,align:[6,22],vinfo:0},
   {cap:78,cw:80,ecc:20,blocks:1,align:[6,26],vinfo:0},
   {cap:106,cw:108,ecc:26,blocks:1,align:[6,30],vinfo:0},
   {cap:134,cw:136,ecc:18,blocks:2,align:[6,34],vinfo:0},
   {cap:154,cw:156,ecc:20,blocks:2,align:[6,22,38],vinfo:0x07c94},
   {cap:192,cw:194,ecc:24,blocks:2,align:[6,24,42],vinfo:0x085bc},
   {cap:230,cw:232,ecc:30,blocks:2,align:[6,26,46],vinfo:0x09a99}
  ]
  function makeSvg(text){
   const bytes=new TextEncoder().encode(text)
   let v=1
   while(v<VER.length&&bytes.length>VER[v].cap)v++
   if(v>=VER.length)return null
   const spec=VER[v],size=17+4*v
   const bits=[]
   const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1)}
   push(4,4);push(bytes.length,8)
   for(const b of bytes)push(b,8)
   push(0,Math.min(4,spec.cw*8-bits.length))
   while(bits.length%8)bits.push(0)
   const cw=new Uint8Array(spec.cw)
   for(let i=0;i<bits.length/8;i++)for(let b=0;b<8;b++)cw[i]=(cw[i]<<1)|bits[i*8+b]
   for(let i=bits.length/8,pad=0;i<spec.cw;i++,pad^=1)cw[i]=pad?17:236

   // Split into blocks & interleave data + RS ECC codewords
   const blen=spec.cw/spec.blocks
   const dBlocks=[],eBlocks=[]
   for(let b=0;b<spec.blocks;b++){
    const slice=cw.slice(b*blen,(b+1)*blen)
    dBlocks.push(slice)
    eBlocks.push(rsEcc(slice,spec.ecc))
   }
   const full=[]
   for(let i=0;i<blen;i++)for(let b=0;b<spec.blocks;b++)full.push(dBlocks[b][i])
   for(let i=0;i<spec.ecc;i++)for(let b=0;b<spec.blocks;b++)full.push(eBlocks[b][i])

   const m=Array.from({length:size},()=>new Int8Array(size).fill(-1))
   const setF=(r,c,val)=>{if(r>=0&&r<size&&c>=0&&c<size)m[r][c]=val}
   const finder=(r0,c0)=>{for(let r=-1;r<=7;r++)for(let c=-1;c<=7;c++){const inside=r>=0&&r<=6&&c>=0&&c<=6,ring=r===0||r===6||c===0||c===6,core=r>=2&&r<=4&&c>=2&&c<=4;setF(r0+r,c0+c,inside&&(ring||core)?1:0)}}
   finder(0,0);finder(0,size-7);finder(size-7,0)
   for(let i=8;i<size-8;i++){m[6][i]=i%2?0:1;m[i][6]=i%2?0:1}
   for(const ar of spec.align)for(const ac of spec.align){
    if((ar<9&&ac<9)||(ar<9&&ac>size-9)||(ar>size-9&&ac<9))continue
    for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++)m[ar+dr][ac+dc]=Math.max(Math.abs(dr),Math.abs(dc))===1?0:1
   }
   m[size-8][8]=1

   // Reserve format info cells
   const fmtCols1=[0,1,2,3,4,5,7,8],fmtRows1=[7,5,4,3,2,1,0]
   for(const c of fmtCols1)m[8][c]=0
   for(const r of fmtRows1)m[r][8]=0
   for(let i=0;i<7;i++)m[size-1-i][8]=0
   for(let i=0;i<8;i++)m[8][size-8+i]=0

   // Version info for V7+
   if(spec.vinfo){
    for(let i=0;i<18;i++){
     const bit=(spec.vinfo>>i)&1
     const r=Math.floor(i/3),c=size-11+(i%3)
     m[r][c]=bit;m[c][r]=bit
    }
   }

   // Place data bits in zigzag with mask 0 ((r+c)%2===0)
   let bi=0,upward=true
   for(let col=size-1;col>0;col-=2){
    if(col===6)col--
    for(let step=0;step<size;step++){
     const r=upward?size-1-step:step
     for(let d=0;d<2;d++){
      const c=col-d
      if(m[r][c]===-1){
       const bit=bi<full.length*8?(full[bi>>3]>>(7-(bi&7)))&1:0
       bi++
       m[r][c]=bit^(((r+c)&1)===0?1:0)
      }
     }
    }
    upward=!upward
   }

   // Write 15-bit format info for ECC-L (01) + Mask 0 (000) = 111011111000100
   const fmt=0b111011111000100
   for(let i=0;i<8;i++)m[8][fmtCols1[i]]=(fmt>>(14-i))&1
   for(let i=0;i<7;i++)m[fmtRows1[i]][8]=(fmt>>(6-i))&1
   for(let i=0;i<7;i++)m[size-1-i][8]=(fmt>>(14-i))&1
   for(let i=0;i<8;i++)m[8][size-8+i]=(fmt>>(7-i))&1

   let rects=''
   for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(m[r][c]===1)rects+=`<rect x="${c+4}" y="${r+4}" width="1" height="1"/>`
   const dim=size+8
   return `<svg viewBox="0 0 ${dim} ${dim}" class="qrSvg" role="img" aria-label="Mã QR đồng bộ tiến độ"><rect width="${dim}" height="${dim}" fill="#fff"/><g fill="#111">${rects}</g></svg>`
  }
  return {makeSvg}
 })()

 async function quickSync(prefill=''){
  stopAll()
  const startRoute=location.href
  const code=await encodeSyncPayload()
  if(location.href!==startRoute)return
  const base=location.href.split('#')[0]
  const shareUrl=`${base}#sync=${encodeURIComponent(code)}`
  const qrSvg=shareUrl.length<=230&&QR.makeSvg(shareUrl)
  panelPage('/dong-bo-nhanh','Đồng bộ nhanh bằng QR / Mã ngắn',`
   <p>Chuyển nhanh tiến độ học (điểm bài học, chuỗi ngày, từ đã lưu và thẻ FSRS) giữa các thiết bị. Mã mới còn chứa lịch sử và sổ câu sai. Không chia sẻ mã công khai.</p>
    <p>Để chuyển cả bài làm dở, lỗi luyện nhanh và sổ tay, hãy dùng tệp JSON.</p>
    <div class="filters"><button onclick="desk.backup()">Xuất JSON</button><label>Nhập JSON<input type="file" accept=".json" onchange="desk.restore(this.files[0]);this.value=''"></label>
    <button onclick="upgrade.snapshot(true).catch(()=>alert(&quot;Không đọc được bản lưu trên máy.&quot;))">Bản dự phòng</button></div>
   <section class="panel featCard">
    <h3>1. Gửi từ thiết bị này</h3>
    ${qrSvg?`<div class="qrWrap">${qrSvg}<small>Quét mã QR bằng camera điện thoại để mở trực tiếp tiến độ này.</small></div>`:'<p><small>Dữ liệu học đã khá lớn nên vượt dung lượng QR — hãy dùng nút sao chép mã nén hoặc liên kết bên dưới.</small></p>'}
    <small>Nếu mã dài, hãy chuyển bằng tệp JSON. Lỗi luyện nhanh và bài làm dở chỉ được chuyển qua tệp.</small>
    <label>Mã đồng bộ gọn<textarea id="syncOut" rows="3" readonly>${esc(code)}</textarea></label>
    <div class="filters">
     <button type="button" class="primary" onclick="lingoFeatures._copySync(false)">Sao chép mã</button>
     <button type="button" onclick="lingoFeatures._copySync(true)">Sao chép liên kết</button>
    </div>
    <small id="syncCopyMsg" role="status"></small>
   </section>
   <section class="panel featCard">
    <h3>2. Nhận từ thiết bị khác</h3>
    <label>Dán mã đồng bộ hoặc liên kết<textarea id="syncIn" rows="3" placeholder="Dán mã LINGO1… hoặc liên kết #sync=…">${esc(prefill)}</textarea></label>
    <div class="filters">
     <button type="button" class="primary" onclick="lingoFeatures._applySync(true)">Gộp tiến độ (giữ điểm cao hơn)</button>
     <button type="button" onclick="lingoFeatures._applySync(false)">Thay tiến độ bằng mã</button>
    </div>
    <div id="syncInMsg" role="status"></div>
   </section>
  `)
 }

 async function _copySync(asLink){
  const code=el('syncOut')?.value||''
  const val=asLink?`${location.href.split('#')[0]}#sync=${encodeURIComponent(code)}`:code
  try{
   await navigator.clipboard.writeText(val)
   if(el('syncCopyMsg'))el('syncCopyMsg').textContent=asLink?'Đã sao chép liên kết đồng bộ!':'Đã sao chép mã đồng bộ!'
  }catch{
   el('syncOut')?.select()
   if(el('syncCopyMsg'))el('syncCopyMsg').textContent='Hãy bấm Ctrl+C để sao chép.'
  }
 }

 function syncField(k,v){
  if(['constructor','prototype','__proto__'].includes(k)||/[<>]/.test(k)||typeof v==='string'&&/<[a-z!/]/i.test(v))throw Error('Mã chứa dữ liệu không hợp lệ.')
  return v
 }
 function incomingProgress(data,merge){
  const check=ok=>{if(!ok)throw Error('Dữ liệu không hợp lệ. Hãy xuất lại mã từ thiết bị nguồn.')}
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
  const count=v=>Number.isSafeInteger(v)&&v>=0
  const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
  check(obj(data)&&[1,2].includes(data.v)&&obj(data.s)&&obj(data.d)&&obj(data.c)&&Array.isArray(data.st)&&count(data.g)&&data.g>0)
  const next={cards:merge?{...learning.cards}:{},stars:merge?{...learning.stars}:{},days:merge?{...learning.days}:{},goal:merge?learning.goal:data.g}
  const points=merge?{...scores}:{}
  for(const [k,v] of Object.entries(data.s)){
   check(/^\d+$/.test(k)&&count(v))
   points[k]=Math.max(points[k]||0,v)
  }
  for(const [day,n] of Object.entries(data.d)){
   check(date(day)&&count(n));next.days[day]=Math.max(next.days[day]||0,n)
  }
  for(const k of data.st){check(count(k));next.stars[k]=true}
  for(const [k,val] of Object.entries(data.c)){
   const card=data.v===1&&Array.isArray(val)?{stage:val[0],day:val[1]}:val
   check(/^\d+$/.test(k)&&obj(card)&&count(card.stage)&&card.stage<=5&&date(card.day))
   if(card.fs){
    check(obj(card.fs)&&Number.isFinite(Date.parse(card.fs.due))&&['stability','difficulty','scheduled_days','reps','lapses','state'].every(f=>Number.isFinite(card.fs[f])))
    if(card.fs.last_review)check(Number.isFinite(Date.parse(card.fs.last_review)))
   }
   const prev=next.cards[k],time=c=>Date.parse(c?.fs?.last_review)||0
   if(!prev||time(card)>time(prev)||time(card)===time(prev)&&card.stage>prev.stage)next.cards[k]=card
  }
  if(data.v===2){
   check(obj(data.e)&&obj(data.stats)&&Array.isArray(data.h)&&data.h.every(v=>typeof v==='string'))
   next.errors=merge?{...learning.errors}:localOnly(learning.errors)
   for(const [k,v] of Object.entries(data.e)){
    check(/^[a-z0-9:-]+$/i.test(k)&&!k.startsWith('quick:')&&obj(v)&&count(v.times))
    next.errors[k]={times:Math.max(next.errors[k]?.times||0,v.times)}
   }
   next.skillStats=merge?{...learning.skillStats}:localOnly(learning.skillStats)
   for(const [k,v] of Object.entries(data.stats)){
    check(/^[a-z0-9:-]+$/i.test(k)&&!k.startsWith('quick:')&&Array.isArray(v)&&v.length===3&&v.every(count)&&v[1]<=v[0])
    if(!next.skillStats[k]||v[0]>next.skillStats[k][0])next.skillStats[k]=v
   }
   next.history=merge?[...new Set([...learning.history||[],...data.h])].sort((a,b)=>b.slice(0,10).localeCompare(a.slice(0,10))):data.h
  }
  return {next,points}
 }
 let importing=false
 async function _applySync(merge){
  const msg=el('syncInMsg')
  if(importing)return
  importing=true
  try{
   const data=await decodeSyncPayload(el('syncIn').value)
   incomingProgress(data,merge)
   if(!merge&&!Object.keys(data.c).length&&!Object.keys(data.s).length&&!Object.keys(data.d).length&&!data.st.length)throw Error('Mã trống. Không thể ghi đè tiến độ.')
   if(!merge&&data.v===1)throw Error('Mã cũ có thể thiếu thẻ. Vui lòng chọn Gộp tiến độ.')
   if(!confirm((merge?'Gộp':'Thay thế')+' điểm, ngày học, từ đã lưu và lịch ôn'+(data.v===2?', lịch sử và sổ câu sai':'')+'? Mã có '+Object.keys(data.c).length+' thẻ. Máy sẽ tự sao lưu trước khi nhập.'))return
   await upgrade.snapshot(false,true)
   const {next,points}=incomingProgress(data,merge)
   const before=progressStore.get('lingoV1')
   try{
    progressStore.set('lingoV1',JSON.stringify(points))
    progressStore.set('lingoPractice1',JSON.stringify({...learning,...next}))
   }catch(err){
    if(before===null)progressStore.remove('lingoV1');else progressStore.set('lingoV1',before)
    throw err
   }
   for(const k of Object.keys(scores))delete scores[k]
   Object.assign(scores,points);Object.assign(learning,next)
   msg.textContent='Đã lưu '+Object.keys(next.cards).length+' thẻ. Có thể hoàn tác qua Bản dự phòng.'
   if(el('syncOut'))el('syncOut').value=await encodeSyncPayload()
   document.querySelector('.qrWrap')?.remove()
  }catch(err){msg.textContent=err.message||'Không thể nhập tiến độ.'}
  finally{importing=false}
 }

 addEventListener('hashchange',event=>{
  const hash=new URL(event.newURL).hash
  if(hash.startsWith('#sync='))quickSync(hash)
 })

 // ==========================================================================
 // 7. PART A2: 3-STEP ONBOARDING & UNIFIED HUB SWITCHER
 // ==========================================================================
 const obTracks=[
  {id:'zero',label:'Mất gốc · Từ số 0',desc:'42 bài nền tảng, phát âm và từ vựng tranh cơ bản',go:'zeroHome()'},
  {id:'comm',label:'Giao tiếp hằng ngày',desc:'Mẫu câu thông dụng, hội thoại phản xạ và nghe rảnh tay',go:'lingoFeatures.roleplay()'},
  {id:'toeic',label:'Luyện thi TOEIC',desc:'Nghe – Đọc công sở, 7 phần thi và 25 đề thi thử',go:'course(1)'},
  {id:'ielts',label:'Luyện thi IELTS',desc:'4 kỹ năng học thuật, bài mẫu Writing Band 5–8 và 26 đề thi',go:'course(2)'},
  {id:'thpt',label:'Ôn thi Tiếng Anh THPT',desc:'13 đề độc lập theo cấu trúc mới và đề theo năm',go:'show(6)'}
 ]

 function onboardingBannerHTML(){
  const p=learning.profile
  if(p?.dismissed)return ''
  if(p?.done){
   const t=obTracks.find(x=>x.id===p.track)||obTracks[0]
   return `<section class="panel obBanner" id="onboardingBanner"><div><span class="featBadge">Lộ trình của bạn · ${esc(t.label)}</span><p style="margin:6px 0 0"><small>Mục tiêu ${Number(p.minutes||15)} phút/ngày · ${Number(learning.weeklyGoal||5)} ngày/tuần</small></p></div><div class="filters" style="margin:0"><button type="button" class="primary" onclick="${t.go}">Học theo lộ trình ${arrow}</button><button type="button" onclick="lingoFeatures.onboarding()">Đổi mục tiêu</button></div></section>`
  }
  return `<section class="panel obBanner" id="onboardingBanner"><div><b>Mới dùng Lingo? Thiết lập lộ trình 3 bước</b><small>Chọn mục tiêu (Mất gốc / Giao tiếp / TOEIC / IELTS / THPT) để web tự gợi ý bài phù hợp mỗi ngày.</small></div><div class="filters" style="margin:0"><button type="button" class="primary" onclick="lingoFeatures.onboarding()">Thiết lập ngay ${arrow}</button><button type="button" onclick="lingoFeatures._obDismiss()">Để sau</button></div></section>`
 }

 function hubSwitcherHTML(active=''){
  const hubs=[['lab','Bảng học tập','lab()'],['learn','Góc tự học','show(7)'],['desk','Không gian cá nhân','desk.home()']]
  return `<div class="filters hubSwitch" role="navigation" aria-label="Chuyển nhanh khu vực học">${hubs.map(([k,label,fn])=>`<button type="button" class="${active===k?'active':''}" onclick="${fn}">${label}</button>`).join('')}</div>`
 }

 function onboarding(step=1){
  stopAll()
  const ob=state.ob??={track:learning.profile?.track||'toeic',minutes:learning.profile?.minutes||15,days:learning.weeklyGoal||5}
  const t=obTracks.find(x=>x.id===ob.track)||obTracks[0]
  const body=step===1?`
   <div class="featBadge">Bước 1 / 3 · Chọn mục tiêu chính</div>
   <h3 style="margin:10px 0">Bạn đang muốn học tiếng Anh để làm gì?</h3>
   <div class="obGrid">${obTracks.map(x=>`<button type="button" class="item ${ob.track===x.id?'good':''}" onclick="lingoFeatures._obPick('track','${x.id}',2)"><span><b>${esc(x.label)}</b><small>${esc(x.desc)}</small></span>${arrow}</button>`).join('')}</div>
  `:step===2?`
   <div class="featBadge">Bước 2 / 3 · Thời lượng học mỗi ngày</div>
   <h3 style="margin:10px 0">Bạn có thể dành bao nhiêu phút mỗi ngày?</h3>
   <div class="obGrid">${[[10,5,'Nhẹ nhàng · 10 phút/ngày (5 lượt)'],[15,10,'Cân bằng · 15 phút/ngày (10 lượt)'],[30,20,'Tăng tốc · 30 phút/ngày (20 lượt)']].map(([m,g,txt])=>`<button type="button" class="item ${ob.minutes===m?'good':''}" onclick="lingoFeatures._obPick('minutes',${m},3,${g})"><span><b>${txt}</b><small>Tự động điều chỉnh mục tiêu lượt học hôm nay</small></span>${arrow}</button>`).join('')}</div>
   <div class="filters"><button type="button" onclick="lingoFeatures.onboarding(1)">← Quay lại</button></div>
  `:`
   <div class="featBadge">Bước 3 / 3 · Xác nhận lộ trình</div>
   <h3 style="margin:10px 0">Lộ trình gợi ý dành cho bạn</h3>
   <p><b>Mục tiêu:</b> ${esc(t.label)} — ${esc(t.desc)}</p>
   <p><b>Nhịp học:</b> ${ob.minutes} phút/ngày · ${ob.days} ngày/tuần (tự nhắc và bảo vệ chuỗi 1 lần/tuần)</p>
   <div class="filters" style="margin-top:16px">
    <button type="button" class="primary" onclick="lingoFeatures._obDone()">Bắt đầu lộ trình ${arrow}</button>
    <button type="button" onclick="lingoFeatures.onboarding(1)">Chọn lại</button>
   </div>
  `
  panelPage('/lo-trinh-bat-dau','Thiết lập lộ trình học (3 bước)',`<section class="panel featCard" id="onboardingWizard">${body}</section>`)
 }

 function _obPick(key,val,nextStep,goal){
  state.ob??={track:'toeic',minutes:15,days:5}
  state.ob[key]=val
  if(goal)state.ob.goal=goal
  onboarding(nextStep)
 }

 function _obDone(){
  const ob=state.ob||{track:'toeic',minutes:15,days:5,goal:10}
  learning.profile={track:ob.track,minutes:ob.minutes,done:true}
  learning.goal=ob.goal||(ob.minutes>=30?20:ob.minutes>=15?10:5)
  learning.weeklyGoal=ob.days||5
  saveLearning(false)
  const t=obTracks.find(x=>x.id===ob.track)||obTracks[0]
  try{eval(t.go)}catch{show(0)}
 }

 function _obDismiss(){
  learning.profile={...(learning.profile||{}),dismissed:true}
  saveLearning(false)
  el('onboardingBanner')?.remove()
 }

 // ==========================================================================
 // 8. PART A3: EXAM READING HIGHLIGHTER
 // ==========================================================================
 function highlightReading(){
  const sel=window.getSelection?.()
  const box=document.querySelector('.split .reading')
  if(!sel||sel.isCollapsed||!box)return
  const range=sel.getRangeAt(0)
  if(!box.contains(range.commonAncestorContainer))return
  const text=sel.toString()
  if(!text.trim())return
  const mark=document.createElement('mark')
  mark.className='examHl'
  try{
   range.surroundContents(mark)
  }catch{
   const frag=range.extractContents()
   mark.appendChild(frag)
   range.insertNode(mark)
  }
  sel.removeAllRanges()
 }

 function clearHighlights(){
  document.querySelectorAll('.split .reading mark.examHl').forEach(m=>{
   m.replaceWith(document.createTextNode(m.textContent))
  })
 }

 // ==========================================================================
 // 9. PART B4: INTERACTIVE READING CONTEXT CAPTURE & 1-TAP SAVE TO FSRS
 // ==========================================================================
 state.lastContext=''
 document.addEventListener('click',e=>{
  const box=e.target.closest?.('.reading,.passage,article,blockquote,#parallelText')
  if(!box)return
  const raw=(e.target.closest('p,div,li,article,blockquote')?.textContent||'').replace(/\s+/g,' ').trim()
  if(raw.length>=12&&raw.length<=320)state.lastContext=raw
 },true)

 function saveToFsrs(btn){
  const entry=btn.closest('.entry')
  if(!entry)return
  const en=entry.querySelector('h2')?.textContent?.trim()||''
  const vi=entry.querySelector('strong')?.textContent?.trim()||''
  const ctx=state.lastContext||entry.querySelector('.sentenceBlock button')?.textContent?.trim()||en
  if(!en||!vi)return
  // 1. Save to personal notebook words with context sentence
  const words=(typeof desk!=='undefined'?(desk.data.words??={}):{})
  words[en]={en,vi,s:ctx,p:ctx.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'___')}
  if(typeof desk!=='undefined')desk.save()
  // 2. Schedule immediately in FSRS deck if word exists in deck, else star/create custom FSRS key
  const hit=deck.find(w=>w.en.toLowerCase()===en.toLowerCase())
  const cardKey=hit?hit.key:'ctx:'+en.toLowerCase()
  learning.stars[cardKey]=true
  learning.cards[cardKey]={stage:learning.cards[cardKey]?.stage||0,day:dayKey(),en,vi,example:ctx}
  saveLearning(false)
  btn.textContent='✓ Đã thêm vào FSRS'
  btn.disabled=true
 }

 // ==========================================================================
 // 10. PART B5: POST-EXAM SMART WEAKNESS ANALYSIS & 10-QUESTION REMEDIAL DRILL
 // ==========================================================================
 function classifyExamErrors(ei,si){
  const s=tests[ei]?.sections?.[si],a=session?.answers?.[si]||{}
  if(!s||si>=2)return {cats:[],misses:[]}
  const map=new Map()
  const misses=[]
  s.blocks.forEach((b,bj)=>b.qs.forEach((q,qn)=>{
   const k=b.start+qn,v=a[k]||''
   if(correct(q,v))return
   const cat=!String(v).trim()?'Bỏ trống':!si?'Nghe':/infer|imply|suggest|probably/i.test(q.p)?'Suy luận đọc hiểu':/meaning|closest|word|synonym/i.test(q.p)?'Từ vựng':isToe(ei)&&b.part===5?'Ngữ pháp & Điền câu':'Đọc hiểu chi tiết'
   map.set(cat,(map.get(cat)||0)+1)
   misses.push({cat,b,q,bj,qn})
  }))
  const cats=[...map.entries()].sort((x,y)=>y[1]-x[1])
  return {cats,misses}
 }

 function examWeaknessHTML(ei,si){
  const {cats,misses}=classifyExamErrors(ei,si)
  if(!misses.length)return ''
  const total=misses.length
  return `<section class="panel featCard" id="examWeaknessCard">
   <div class="row" style="margin:0 0 8px"><h4>Phân tích lỗi sai · ${total} câu cần bù lỗ</h4><small>Tự động phân loại theo dạng bài</small></div>
   ${cats.map(([cat,n])=>`<div class="skillRow"><span>${esc(cat)}</span><b>${n} câu (${Math.round(100*n/total)}%)</b><div class="track" style="margin:4px 0 8px"><div style="width:${Math.round(100*n/total)}%"></div></div></div>`).join('')}
   <div class="filters" style="margin:10px 0 0">
    <button type="button" class="primary" onclick="lingoFeatures.examWeaknessDrill(${ei},${si})">🎯 Luyện bù ${Math.min(10,misses.length)} câu đúng dạng vừa sai ${arrow}</button>
   </div>
  </section>`
 }

 function examWeaknessDrill(ei,si){
  const {misses}=classifyExamErrors(ei,si)
  if(!misses.length)return
  stopAll()
  const picked=misses.slice(0,10).map(({cat,b,q})=>{
   const opts=q.o?.length?(typeof desk!=='undefined'?desk.shuffle(q.o):q.o):[q.a]
   return {
    kind:'Bù lỗ · '+cat,
    prompt:q.p,
    sub:b.body?b.body.slice(0,220)+(b.body.length>220?'…':''):'',
    audioText:b.audio||null,
    audioSrc:null,
    options:opts.length>=2?opts:[q.a,'(Bỏ qua)'],
    answer:q.a,
    explain:q.e||'Đáp án đúng: '+q.a
   }
  })
  state.session={queue:picked,pos:0,right:0,started:Date.now(),locked:false,timer:null}
  renderSession()
 }

 // ==========================================================================
 // 11. PART B6: CUSTOM PERSONAL AUDIO / PODCAST + SRT/VTT LISTENING LAB
 // ==========================================================================
 function parseSubtitles(text){
  const lines=String(text||'').replace(/\r/g,'').trim()
  if(!lines)return []
  const toSec=t=>{
   const m=/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/.exec(t)
   return m?(+m[1]||0)*3600+(+m[2])*60+(+m[3])+(+m[4])/1000:0
  }
  const blocks=lines.split(/\n{2,}/)
  const cues=[]
  for(const b of blocks){
   const parts=b.split('\n').map(x=>x.trim()).filter(Boolean)
   const ti=parts.findIndex(x=>x.includes('-->'))
   if(ti>=0){
    const [a,c]=parts[ti].split('-->').map(x=>x.trim())
    const txt=parts.slice(ti+1).join(' ').replace(/<[^>]+>/g,'').trim()
    if(txt)cues.push({start:toSec(a),end:toSec(c),text:txt})
   }
  }
  if(cues.length)return cues
  return lines.split('\n').map(x=>x.trim()).filter(Boolean).map((txt,i)=>({start:i*5,end:(i+1)*5,text:txt}))
 }

 function customAudioLab(){
  stopAll()
  state.cal??={url:'',name:'',cues:[],a:null,b:null,loop:false,rate:1,hide:false,activeCue:0,abTimer:null}
  renderCustomAudioLab()
 }

 function renderCustomAudioLab(){
  const c=state.cal
  panelPage('/phong-nghe-ca-nhan','Phòng nghe Audio & Phụ đề cá nhân',`
   <p>Tải tệp âm thanh (<code>.mp3</code>, <code>.m4a</code>, <code>.wav</code>) và phụ đề (<code>.srt</code>, <code>.vtt</code>) hoặc dán transcript của riêng bạn để luyện lặp A–B, nghe chép chính tả và chấm phát âm.</p>
   <section class="panel featCard" id="customAudioBox">
    <div class="featGrid" style="margin-top:0">
     <label>1. Chọn tệp âm thanh <input type="file" id="caAudioFile" accept="audio/*" onchange="lingoFeatures._caLoadAudio(this.files[0])"></label>
     <label>2. Chọn phụ đề (.srt / .vtt) <input type="file" id="caSubFile" accept=".srt,.vtt,.txt" onchange="lingoFeatures._caLoadSub(this.files[0])"></label>
    </div>
    ${c.url?`<p style="margin-top:12px"><b>Đang mở:</b> ${esc(c.name)}</p><audio id="caPlayer" controls src="${c.url}" style="width:100%;margin:8px 0"></audio>`:'<p style="margin-top:12px"><small>Chưa chọn tệp âm thanh. Bạn vẫn có thể dán transcript bên dưới để luyện đọc/chấm phát âm ngay.</small></p>'}
    <div class="filters">
     <button type="button" onclick="lingoFeatures._caSetLoop('a')">Đặt điểm A ${c.a!=null?'('+c.a.toFixed(1)+'s)':''}</button>
     <button type="button" onclick="lingoFeatures._caSetLoop('b')">Đặt điểm B ${c.b!=null?'('+c.b.toFixed(1)+'s)':''}</button>
     <button type="button" class="${c.loop?'primary':''}" onclick="lingoFeatures._caSetLoop('toggle')">${c.loop?'⏹ Tắt lặp A–B':'🔁 Bật lặp A–B'}</button>
     <label style="display:inline-flex;align-items:center;gap:6px;font-size:.9rem">Tốc độ <select onchange="lingoFeatures._caRate(+this.value)">${[0.6,0.75,0.9,1,1.15,1.3].map(r=>`<option value="${r}" ${c.rate===r?'selected':''}>${r}×</option>`).join('')}</select></label>
    </div>
    <details ${c.cues.length?'':'open'} style="margin-top:12px">
     <summary>Dán phụ đề SRT/VTT hoặc lời thoại tiếng Anh</summary>
     <textarea id="caSubText" rows="4" placeholder="Dán nội dung .srt/.vtt hoặc mỗi câu một dòng…"></textarea>
     <div class="filters"><button type="button" class="primary" onclick="lingoFeatures._caParseText()">Tạo danh sách câu thoại</button></div>
    </details>
    ${c.cues.length?`
     <div class="row" style="margin:14px 0 6px"><b>${c.cues.length} câu thoại</b><button type="button" class="link" onclick="lingoFeatures._caToggleHide()">${c.hide?'Hiện lời thoại':'Ẩn lời thoại để nghe chép'}</button></div>
     <div class="caCues">${c.cues.slice(0,80).map((cue,i)=>`<div class="caCueRow ${c.activeCue===i?'good':''}"><button type="button" class="link" onclick="lingoFeatures._caSeek(${i})">▶ ${cue.start.toFixed(1)}s</button><span lang="en" style="flex:1">${c.hide?'••••••••••':esc(cue.text)}</span><button type="button" onclick="lingoFeatures._caSendPron(${i})" title="Chấm phát âm câu này">🎙️</button></div>`).join('')}</div>
     <div class="filters" style="margin-top:12px"><input id="caDictIn" placeholder="Gõ lại câu đang nghe để tự kiểm tra…"><button type="button" class="primary" onclick="lingoFeatures._caCheckDictation()">Kiểm tra</button></div>
     <div id="caDictOut" aria-live="polite"></div>
    `:''}
   </section>
  `)
  const p=el('caPlayer')
  if(p)p.playbackRate=c.rate
 }

 function _caLoadAudio(file){
  if(!file)return
  if(state.cal?.url)try{URL.revokeObjectURL(state.cal.url)}catch{}
  state.cal.url=URL.createObjectURL(file)
  state.cal.name=file.name
  state.cal.a=null;state.cal.b=null;state.cal.loop=false
  renderCustomAudioLab()
 }

 function _caLoadSub(file){
  if(!file)return
  file.text().then(txt=>{
   state.cal.cues=parseSubtitles(txt)
   state.cal.activeCue=0
   renderCustomAudioLab()
  })
 }

 function _caParseText(){
  const txt=el('caSubText')?.value||''
  state.cal.cues=parseSubtitles(txt)
  state.cal.activeCue=0
  renderCustomAudioLab()
 }

 function _caRate(r){
  state.cal.rate=r
  if(el('caPlayer'))el('caPlayer').playbackRate=r
 }

 function _caSetLoop(kind){
  const c=state.cal,p=el('caPlayer')
  if(kind==='a'&&p)c.a=p.currentTime
  else if(kind==='b'&&p)c.b=p.currentTime
  else if(kind==='toggle'){
   c.loop=!c.loop
   if(c.abTimer){clearInterval(c.abTimer);c.abTimer=null}
   if(c.loop&&c.a!=null&&c.b!=null&&c.b>c.a){
    c.abTimer=setInterval(()=>{
     const pl=el('caPlayer')
     if(!pl){clearInterval(c.abTimer);c.abTimer=null;return}
     if(pl.currentTime>=c.b||pl.currentTime<c.a)pl.currentTime=c.a
    },180)
   }
  }
  renderCustomAudioLab()
 }

 function _caSeek(i){
  const c=state.cal,cue=c.cues[i]
  if(!cue)return
  c.activeCue=i
  const p=el('caPlayer')
  if(p){p.currentTime=cue.start;p.play().catch(()=>{})}
  else if(typeof speak==='function')speak(cue.text)
 }

 function _caToggleHide(){state.cal.hide=!state.cal.hide;renderCustomAudioLab()}

 function _caCheckDictation(){
  const cue=state.cal.cues[state.cal.activeCue]
  const typed=el('caDictIn')?.value||''
  if(!cue||!el('caDictOut'))return
  const res=scorePronunciation(cue.text,typed)
  el('caDictOut').innerHTML=`<div class="panel"><b>Khớp ${res.score}% (${res.matched}/${res.total} từ)</b><div class="pronTokens">${res.tokens.map(t=>`<span class="pronWord ${t.ok?'pronOk':'pronMiss'}">${esc(t.word)}</span>`).join(' ')}</div></div>`
 }

 function _caSendPron(i){
  const cue=state.cal.cues[i]
  if(!cue)return
  state.pron.items.unshift({en:cue.text,vi:'Câu trích từ Phòng nghe cá nhân',word:'',src:null,custom:true})
  pronounce(0)
 }

 // ==========================================================================
 // 12. PART B7: 60-SECOND WORD SPRINT MINI-GAME
 // ==========================================================================
 function wordSprint(mode=0){
  stopAll()
  const best=Number(learning.sprintBest||0)
  state.sprint={mode,running:false,left:60,score:0,combo:0,bestCombo:0,answered:0,right:0,timer:null,q:null}
  panelPage('/word-sprint','Word Sprint · Thử thách 60 giây',`
   <p>Phản xạ từ vựng tốc độ cao trong 60 giây! Trả lời đúng liên tiếp để nhân điểm combo (<code>×2</code>, <code>×3</code>).</p>
   <div class="filters">
    ${[['0','Chọn nghĩa nhanh'],['1','Nghe chọn từ'],['2','Điền từ nhanh']].map(([m,lbl])=>`<button type="button" class="${mode===+m?'active':''}" onclick="lingoFeatures.wordSprint(${m})">${lbl}</button>`).join('')}
   </div>
   <section class="panel featCard" id="sprintBox">
    <div class="row" style="margin:0 0 10px"><span class="featBadge">🏆 Kỷ lục cá nhân: ${best} điểm</span><small>60 giây · Không giới hạn số câu</small></div>
    <p>Sẵn sàng kiểm tra tốc độ phản xạ từ vựng của bạn chưa?</p>
    <div class="filters"><button type="button" class="primary" onclick="lingoFeatures._wsStart()">🚀 Bắt đầu 60 giây ${arrow}</button></div>
   </section>
  `)
 }

 function _wsNextQ(){
  const sp=state.sprint
  const pool=typeof picWords!=='undefined'&&picWords.length>40?picWords.slice(0,300):deck.slice(0,300)
  const w=pool[Math.floor(Math.random()*pool.length)]
  const others=[]
  while(others.length<3){
   const cand=pool[Math.floor(Math.random()*pool.length)]
   if(cand.en!==w.en&&cand.vi!==w.vi&&!others.some(x=>x.en===cand.en))others.push(cand)
  }
  const opts=(typeof desk!=='undefined'?desk.shuffle([w,...others]):[w,...others])
  sp.q={w,opts}
  const mult=sp.combo>=6?3:sp.combo>=3?2:1
  const box=el('sprintBox')
  if(!box)return
  const promptHtml=sp.mode===0?`<h2 lang="en" style="margin:10px 0">${esc(w.en)}</h2>`:sp.mode===1?`<div class="filters"><button type="button" class="primary" onclick="lingoFeatures._wsPlay()">▶ Nghe lại từ</button></div>`:`<p>Gõ từ tiếng Anh có nghĩa: <b>${esc(w.vi)}</b> <small>(gợi ý: ${esc(w.en[0])}${'_'.repeat(Math.max(1,w.en.length-1))})</small></p>`
  const ctrlHtml=sp.mode===2?`<form class="filters" onsubmit="event.preventDefault();lingoFeatures._wsAnswer(el('wsInput').value)"><input id="wsInput" autocomplete="off" placeholder="Nhập từ tiếng Anh…"><button type="submit" class="primary">Gửi</button></form>`:`<div id="wsOpts">${opts.map((o,i)=>`<button type="button" class="item" onclick="lingoFeatures._wsAnswer(${i})"><span>${esc(sp.mode===0?o.vi:o.en)}</span></button>`).join('')}</div>`
  box.innerHTML=`
   <div class="row" style="margin:0 0 8px"><span class="featBadge" id="wsScore">Điểm: ${sp.score} · Combo ×${mult}</span><b id="wsClock">⏱ ${sp.left}s</b></div>
   ${track(4*sp.left/60)}
   ${promptHtml}
   ${ctrlHtml}
   <small id="wsMsg" role="status"></small>
  `
  if(sp.mode===1)_wsPlay()
  if(sp.mode===2)el('wsInput')?.focus()
 }

 function _wsPlay(){
  const w=state.sprint?.q?.w
  if(!w)return
  playItemAudio(w.id!=null?`audio/pic-${w.id}-en.mp3`:null,w.en)
 }

 function _wsStart(){
  const sp=state.sprint
  if(!sp)return
  sp.running=true;sp.left=60;sp.score=0;sp.combo=0;sp.bestCombo=0;sp.answered=0;sp.right=0
  _wsNextQ()
  sp.timer=setInterval(()=>{
   sp.left--
   if(el('wsClock'))el('wsClock').textContent=`⏱ ${sp.left}s`
   const bar=el('sprintBox')?.querySelector('.track div')
   if(bar)bar.style.width=`${Math.max(0,100*sp.left/60)}%`
   if(sp.left<=0)_wsFinish()
  },1000)
 }

 function _wsAnswer(val){
  const sp=state.sprint
  if(!sp||!sp.running||!sp.q)return
  sp.answered++
  let ok=false
  if(sp.mode===2){
   ok=String(val||'').trim().toLowerCase()===sp.q.w.en.toLowerCase()
  }else{
   ok=sp.q.opts[val]?.en===sp.q.w.en
  }
  if(ok){
   sp.right++
   sp.combo++
   if(sp.combo>sp.bestCombo)sp.bestCombo=sp.combo
   const mult=sp.combo>=6?3:sp.combo>=3?2:1
   sp.score+=10*mult
  }else{
   sp.combo=0
  }
  _wsNextQ()
 }

 function _wsFinish(){
  const sp=state.sprint
  if(!sp)return
  if(sp.timer){clearInterval(sp.timer);sp.timer=null}
  sp.running=false
  const prevBest=Number(learning.sprintBest||0)
  const isNew=sp.score>prevBest
  if(isNew)learning.sprintBest=sp.score
  saveLearning(sp.right>0)
  const acc=sp.answered?Math.round(100*sp.right/sp.answered):0
  if(el('sprintBox'))el('sprintBox').innerHTML=`
   <div class="featBadge">${isNew?'🎉 Kỷ lục mới!':'Hết giờ · 60 giây'}</div>
   <h2 style="margin:10px 0">${sp.score} điểm</h2>
   <p>Đúng <b>${sp.right}/${sp.answered}</b> câu (${acc}%) · Combo cao nhất <b>${sp.bestCombo}</b> · Kỷ lục: <b>${Math.max(prevBest,sp.score)}</b> điểm</p>
   <div class="filters" style="margin-top:14px">
    <button type="button" class="primary" onclick="lingoFeatures._wsStart()">Chơi lại 60 giây ${arrow}</button>
    <button type="button" onclick="show(3)">Xem tiến độ</button>
   </div>
  `
 }

 // ==========================================================================
 // 13. REAL-DEVICE COMPATIBILITY CHECKER
 // ==========================================================================
 function deviceCheck(){
  const swOk='serviceWorker' in navigator
  const standalone=Boolean(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone)
  const idbOk='indexedDB' in window
  const ttsOk='speechSynthesis' in window
  const srOk=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition)
  const msOk='mediaSession' in navigator
  const camOk=Boolean(navigator.mediaDevices?.getUserMedia)
  const qrNative='BarcodeDetector' in window
  const row=(name,ok,detail,tip='')=>`<div class="item" style="margin:8px 0;align-items:flex-start"><span style="flex:1"><b>${name}</b><small>${detail}</small>${tip?`<small style="opacity:.85">${tip}</small>`:''}</span><span class="pill" style="--bg:${ok?'#e2f8eb':'#fff0ed'};--ink:${ok?'#0d6b4d':'#a83b28'}">${ok?'Sẵn sàng':'Hạn chế'}</span></div>`
  const voices=ttsOk?(speechSynthesis.getVoices()||[]).filter(v=>/^en\b/i.test(v.lang)):[]
  const html=`
   <p>Kiểm tra nhanh khả năng hỗ trợ ngoại tuyến, giọng đọc, micro và đồng bộ trên trình duyệt hiện tại.</p>
   ${row('Cài đặt PWA & Ngoại tuyến',swOk,swOk?(standalone?'Đang chạy dạng ứng dụng cài đặt (Standalone) · Có Service Worker':'Trình duyệt hỗ trợ Service Worker (có thể chọn "Thêm vào Màn hình chính")'):'Trình duyệt không hỗ trợ Service Worker',swOk?'':'Mở bằng Chrome, Edge hoặc Safari mới hơn để lưu bài học ngoại tuyến.')}
   <div id="dcStorage">${row('Bộ nhớ ngoại tuyến & IndexedDB',idbOk,idbOk?'IndexedDB sẵn sàng · Đang đo dung lượng còn trống…':'Không có IndexedDB','')}</div>
   <div id="dcVoices">${row('Giọng đọc tiếng Anh (TTS)',ttsOk&&voices.length>0,ttsOk?(voices.length?`Tìm thấy ${voices.length} giọng tiếng Anh (${esc(voices.slice(0,3).map(v=>v.lang).join(', '))})`:'Có API đọc nhưng chưa tải danh sách giọng tiếng Anh'):'Trình duyệt không hỗ trợ SpeechSynthesis',ttsOk&&!voices.length?'Ứng dụng vẫn tự phát file MP3 thu sẵn của các bài học.':'')}</div>
   ${row('Nhận diện giọng nói (Luyện phát âm)',srOk,srOk?'Hỗ trợ Web Speech API cho chấm điểm phát âm trực tiếp':'Trình duyệt chưa hỗ trợ Web Speech API',srOk?'':'Trên Safari/iOS hoặc Firefox, bạn vẫn có thể nghe mẫu và tự đối chiếu hoặc mở bằng Chrome/Edge.')}
   ${row('Nghe rảnh tay (Media Session)',msOk,msOk?'Hỗ trợ điều khiển Phát/Tạm dừng ngoài màn hình khóa':'Không hỗ trợ nút điều khiển màn hình khóa','')}
   ${row('Camera & Quét mã QR',camOk,camOk?(qrNative?'Hỗ trợ Camera + BarcodeDetector gốc':'Hỗ trợ Camera (dùng mã ngắn hoặc nhập ảnh nếu cần)'):'Không truy cập được Camera (cần HTTPS)',camOk?'':'Bạn luôn có thể đồng bộ bằng mã ngắn hoặc tệp JSON.')}
   <div class="filters" style="margin-top:12px">
    <button type="button" class="primary" onclick="speak('This device is ready for English practice.')">🔊 Thử giọng đọc tiếng Anh</button>
    <button type="button" onclick="lingoFeatures.quickSync()">Mở đồng bộ QR / Mã ngắn</button>
   </div>
  `
  if(typeof desk!=='undefined'&&desk.modal)desk.modal('Kiểm tra tương thích thiết bị',html)
  else render('<div class="quiz">'+back('show(0)','Trang chủ')+heading('Kiểm tra tương thích thiết bị')+html+'</div>')
  if(navigator.storage?.estimate){
   navigator.storage.estimate().then(({usage=0,quota=0})=>{
    const box=el('dcStorage')
    if(!box)return
    const mb=n=>(n/1048576).toFixed(1)
    const pct=quota?Math.round(usage*100/quota):0
    box.innerHTML=row('Bộ nhớ ngoại tuyến & IndexedDB',idbOk&&quota>50*1048576,`Đã dùng ${mb(usage)} MB / ${mb(quota)} MB (${pct}%) · IndexedDB ${idbOk?'bật':'tắt'}`,quota&&quota<50*1048576?'Dung lượng còn ít, nên giải phóng bộ nhớ trước khi tải gói audio lớn.':'Đủ dung lượng cho dữ liệu học và bộ nhớ đệm ngoại tuyến.')
   }).catch(()=>{})
  }
  if(ttsOk&&!voices.length){
   const refresh=()=>{
    const list=(speechSynthesis.getVoices()||[]).filter(v=>/^en\b/i.test(v.lang))
    const box=el('dcVoices')
    if(box&&list.length)box.innerHTML=row('Giọng đọc tiếng Anh (TTS)',true,`Tìm thấy ${list.length} giọng tiếng Anh (${esc(list.slice(0,3).map(v=>v.lang).join(', '))})`,'')
   }
   setTimeout(refresh,400)
   speechSynthesis.addEventListener?.('voiceschanged',refresh,{once:true})
  }
 }

 // ==========================================================================
 // 14. OFFLINE IELTS WRITING ANALYZER (HEURISTIC GRADER)
 // ==========================================================================
 const _cohesiveLinkers=[
  'overall','however','moreover','furthermore','nevertheless','consequently','therefore','whereas',
  'although','though','while','meanwhile','similarly','likewise','conversely','instead','subsequently',
  'initially','finally','ultimately','notably','specifically','particularly','indeed','thus','hence',
  'in addition','in contrast','on the other hand','as a result','for example','for instance',
  'in conclusion','to summarise','to summarize','in summary','by contrast','even though','due to',
  'because of','as a consequence','for this reason','in particular','firstly','secondly','thirdly'
 ]
 const _informalPatterns=[
  [/\b(don't|can't|won't|isn't|aren't|doesn't|didn't|haven't|hasn't|shouldn't|wouldn't|couldn't|it's|that's|there's)\b/gi,'Dạng viết tắt (contractions) như don’t / can’t — nên viết đầy đủ trong bài Academic.'],
  [/\b(a lot of|lots of|kids|stuff|things|gonna|wanna|kinda|pretty good|very good|very bad|really big)\b/gi,'Từ ngữ khẩu ngữ (a lot of / kids / stuff / very good…) — nên thay bằng từ học thuật (numerous, children, factors, substantial…).']
 ]
 const _stopWords=new Set('the,and,for,that,with,this,from,they,have,were,been,their,which,there,about,would,could,should,into,more,most,some,such,than,then,them,when,what,where,also,only,very,much,many,each,both,other,over,under,between,through,during,before,after,while,because,since,until,although,though,does,doing,done,make,made,will,shall,must,being,these,those,your,ours,ourselves,itself,themselves,people,year,years,time,percent,percentage'.split(','))

 function analyzeWriting(raw,minWords=250){
  const text=String(raw||'').trim()
  const wordsArr=text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)||[]
  const totalWords=(text.match(/\S+/g)||[]).length
  const paragraphs=text?text.split(/\n\s*\n+/).filter(p=>p.trim().length>0).length:0
  const sentences=text?text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(s=>/[A-Za-z]/.test(s)):[]
  const sentCount=sentences.length
  const avgLen=sentCount?+(totalWords/sentCount).toFixed(1):0
  const lowerWords=wordsArr.map(w=>w.toLowerCase())
  const uniqueSet=new Set(lowerWords)
  const ttr=lowerWords.length?Math.round(100*uniqueSet.size/lowerWords.length):0

  // Match Academic Word List (wordData.awl)
  const awlBase=typeof wordData!=='undefined'&&Array.isArray(wordData.awl)?wordData.awl:[]
  const awlSet=new Set(awlBase)
  const awlStems=awlBase.filter(w=>w.length>=5)
  const awlFound=new Set()
  for(const w of uniqueSet){
   if(w.length<4)continue
   if(awlSet.has(w)){awlFound.add(w);continue}
   const stem=awlStems.find(a=>w.startsWith(a.slice(0,Math.max(4,a.length-1)))&&w.length<=a.length+4)
   if(stem)awlFound.add(w)
  }

  // Cohesive linkers
  const lowerText=' '+text.toLowerCase().replace(/\s+/g,' ')+' '
  const linkers=_cohesiveLinkers.filter(l=>new RegExp('(^|[^a-z])'+l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)').test(lowerText))

  // Overused content words
  const freq={}
  for(const w of lowerWords){
   if(w.length<4||_stopWords.has(w))continue
   freq[w]=(freq[w]||0)+1
  }
  const repeatCut=totalWords>=200?5:4
  const repeated=Object.entries(freq).filter(([,c])=>c>=repeatCut).sort((a,b)=>b[1]-a[1]).slice(0,5)

  // Informal & mechanics checks
  const informal=[]
  for(const [re,msg] of _informalPatterns){
   const m=[...new Set((text.match(re)||[]).map(x=>x.toLowerCase()))]
   if(m.length)informal.push({hits:m.slice(0,5),msg})
  }
  const uncap=sentences.filter(s=>/^[a-z]/.test(s)).length
  const noEndPunct=text&&!/[.!?]["'”’)]?$/.test(text)
  const complexMarkers=(text.match(/\b(which|although|whereas|while|because|unless|despite|whose|who|that|if|whether|provided)\b/gi)||[]).length

  // Component scores (4.0 .. 8.5)
  const lenRatio=totalWords/Math.max(1,minWords)
  let ta=lenRatio<0.4?4.0:lenRatio<0.7?5.0:lenRatio<0.95?5.5:lenRatio<1.0?6.0:6.5
  if(lenRatio>=1&&paragraphs>=3)ta+=0.5
  if(minWords<=160&&/\boverall\b|\bin summary\b|\bin general\b/i.test(text))ta+=0.5
  if(minWords>=240&&paragraphs>=4)ta+=0.5
  ta=Math.min(8.5,ta)

  let cc=linkers.length>=6?7.5:linkers.length>=4?7.0:linkers.length>=2?6.0:5.0
  if(paragraphs>=3&&totalWords>=minWords*0.8)cc=Math.min(8.5,cc+0.5)
  if(paragraphs<=1&&totalWords>=120)cc=Math.min(cc,5.5)

  let lr=5.0
  if(awlFound.size>=12)lr=8.0
  else if(awlFound.size>=8)lr=7.5
  else if(awlFound.size>=5)lr=7.0
  else if(awlFound.size>=3)lr=6.5
  else if(awlFound.size>=1)lr=6.0
  if(ttr>=55&&totalWords>=minWords*0.8)lr=Math.min(8.5,lr+0.5)
  if(repeated.length>=3)lr=Math.max(4.5,lr-0.5)
  if(informal.length)lr=Math.max(4.5,lr-0.5)

  let gra=5.5
  if(avgLen>=14&&avgLen<=24&&complexMarkers>=4)gra=7.5
  else if(avgLen>=11&&complexMarkers>=2)gra=6.5
  if(avgLen>=16&&avgLen<=23&&complexMarkers>=7&&!uncap&&!noEndPunct)gra=8.0
  if(uncap>=2)gra=Math.max(4.5,gra-0.5)
  if(avgLen>32||avgLen<8&&sentCount>0)gra=Math.max(4.5,gra-0.5)

  const roundHalf=v=>Math.round(v*2)/2
  const band=totalWords<30?0:roundHalf((ta+cc+lr+gra)/4)

  const tips=[]
  if(totalWords<minWords)tips.push(`Cần viết thêm ít nhất ${minWords-totalWords} từ để đạt mốc tối thiểu ${minWords} từ (hiện có ${totalWords} từ).`)
  if(paragraphs<3&&totalWords>=80)tips.push(`Nên tách bài thành ${minWords<=160?'3–4':'4'} đoạn rõ ràng (Mở bài, ${minWords<=160?'Overview, ':''}Thân bài 1–2${minWords>=240?', Kết bài':''}) bằng dòng trống.`)
  if(minWords<=160&&!/\boverall\b|\bin summary\b|\bin general\b/i.test(text))tips.push('Task 1 nên có câu tổng quan bắt đầu bằng "Overall, ..." để chốt xu hướng chính.')
  if(linkers.length<3)tips.push('Bổ sung từ nối học thuật (However, Whereas, Furthermore, Consequently, In contrast...) để tăng điểm Coherence & Cohesion.')
  if(awlFound.size<5)tips.push('Tăng vốn từ học thuật (AWL) thay cho từ phổ thông để nâng Lexical Resource lên Band 7+.')
  if(repeated.length)tips.push('Lặp từ nhiều: '+repeated.map(([w,c])=>`"${w}" (${c} lần)`).join(', ')+' — nên dùng từ đồng nghĩa hoặc đại từ thay thế.')
  for(const inf of informal)tips.push(`${inf.msg} (phát hiện: ${inf.hits.join(', ')})`)
  if(uncap)tips.push(`Có ${uncap} câu chưa viết hoa chữ cái đầu câu.`)
  if(noEndPunct)tips.push('Câu cuối bài chưa có dấu kết câu (. ! ?).')
  if(sentCount&&avgLen<11)tips.push(`Độ dài câu trung bình hơi ngắn (${avgLen} từ/câu) — hãy ghép câu bằng mệnh đề quan hệ hoặc liên từ (although, whereas, which).`)
  if(sentCount&&avgLen>28)tips.push(`Độ dài câu trung bình khá dài (${avgLen} từ/câu) — cân nhắc tách bớt để tránh câu rườm rà hoặc sai ngữ pháp.`)
  if(!tips.length)tips.push('Cấu trúc, độ dài, từ nối và vốn từ học thuật đều cân bằng tốt. Hãy rà soát lại độ chính xác số liệu/lập luận và thì động từ.')

  return {words:totalWords,sentences:sentCount,paragraphs,avgLen,ttr,awlHits:[...awlFound].slice(0,18),linkers:linkers.slice(0,12),repeated,informal,scores:{ta,cc,lr,gra},band,tips}
 }

 function renderWritingAnalysis(targetId,sourceId,minWords=250){
  const box=el(targetId),src=el(sourceId)
  if(!box||!src)return
  const r=analyzeWriting(src.value,minWords)
  if(r.words<15){
   box.innerHTML='<section class="panel"><p>Hãy viết ít nhất <b>15 từ</b> tiếng Anh trước khi chạy phân tích cục bộ.</p></section>'
   return
  }
  const pill=(label,val)=>`<span class="pill" style="--bg:#e4f4ed;--ink:#0b5d4c;margin:2px 4px 2px 0">${label}: <b>${val}</b></span>`
  box.innerHTML=`
   <section class="panel" style="margin-top:10px">
    <div class="row" style="margin:0 0 8px">
     <h4>Phân tích bài viết (Offline)</h4>
     <span class="pill" style="--bg:#007b64;--ink:#fff">Ước lượng tham khảo: Band ${r.band?r.band.toFixed(1):'—'}</span>
    </div>
    <small style="margin-bottom:8px">Chỉ số phân tích tự động trên máy để tự rà lỗi nhanh — không thay thế giám khảo IELTS.</small>
    <div style="margin:8px 0">
     ${pill('Độ dài & Bố cục',r.scores.ta.toFixed(1))}
     ${pill('Liên kết (CC)',r.scores.cc.toFixed(1))}
     ${pill('Từ vựng (LR)',r.scores.lr.toFixed(1))}
     ${pill('Câu & Ngữ pháp',r.scores.gra.toFixed(1))}
    </div>
    <p><small><b>${r.words}</b> từ · <b>${r.paragraphs}</b> đoạn · <b>${r.sentences}</b> câu (TB <b>${r.avgLen}</b> từ/câu) · Đa dạng từ vựng <b>${r.ttr}%</b> · Từ học thuật AWL: <b>${r.awlHits.length}</b> · Từ nối: <b>${r.linkers.length}</b></small></p>
    ${r.awlHits.length?`<p><small><b>Từ học thuật đã dùng:</b> ${r.awlHits.map(esc).join(', ')}</small></p>`:''}
    ${r.linkers.length?`<p><small><b>Từ nối phát hiện:</b> ${r.linkers.map(esc).join(', ')}</small></p>`:''}
    <ul style="margin:8px 0 0;padding-left:20px">${r.tips.map(t=>`<li><small>${esc(t)}</small></li>`).join('')}</ul>
   </section>
  `
 }

 // ==========================================================================
 // 15. LOCAL SPEAKING RECORDING JOURNAL (INDEXEDDB)
 // ==========================================================================
 const _sjDbName='lingo_speaking_journal'
 const _sjStore='recordings'
 let _sjUrls=[]

 function _sjOpen(){
  return new Promise((resolve,reject)=>{
   if(!('indexedDB' in window))return reject(new Error('Trình duyệt không hỗ trợ IndexedDB'))
   const req=indexedDB.open(_sjDbName,1)
   req.onupgradeneeded=()=>{
    const db=req.result
    if(!db.objectStoreNames.contains(_sjStore))db.createObjectStore(_sjStore,{keyPath:'id'})
   }
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error||new Error('Không mở được kho ghi âm'))
  })
 }

 async function _sjAll(){
  const db=await _sjOpen()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(_sjStore,'readonly')
   const req=tx.objectStore(_sjStore).getAll()
   req.onsuccess=()=>{db.close();resolve((req.result||[]).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)))}
   req.onerror=()=>{db.close();reject(req.error)}
  })
 }

 async function _sjPut(rec){
  const db=await _sjOpen()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(_sjStore,'readwrite')
   tx.objectStore(_sjStore).put(rec)
   tx.oncomplete=()=>{db.close();resolve(rec)}
   tx.onerror=()=>{db.close();reject(tx.error)}
  })
 }

 async function _sjDel(id){
  const db=await _sjOpen()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(_sjStore,'readwrite')
   tx.objectStore(_sjStore).delete(id)
   tx.oncomplete=()=>{db.close();resolve()}
   tx.onerror=()=>{db.close();reject(tx.error)}
  })
 }

 function _sjRevoke(){
  for(const u of _sjUrls)try{URL.revokeObjectURL(u)}catch{}
  _sjUrls=[]
 }

 async function saveCurrentRecording(topic='',question='',part=1,statusId='voiceInfo'){
  const msg=el(statusId)
  if(typeof voiceSession==='undefined'||!voiceSession?.blob){
   if(msg)msg.textContent='Chưa có bản ghi âm nào. Hãy bấm Ghi âm, nói rồi bấm Dừng trước khi lưu.'
   return false
  }
  const blob=voiceSession.blob
  const rec={
   id:'rec_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
   createdAt:Date.now(),
   date:dayKey(),
   topic:String(topic||'IELTS Speaking'),
   question:String(question||''),
   part:Number(part)||1,
   mimeType:blob.type||'audio/webm',
   size:blob.size||0,
   blob
  }
  try{
   await _sjPut(rec)
   if(msg)msg.innerHTML='Đã lưu vào <b>Nhật ký ghi âm</b> trên máy. <button type="button" class="link" onclick="lingoFeatures.speakingJournal()">Mở nhật ký</button>'
   return true
  }catch(err){
   if(msg)msg.textContent='Không lưu được bản ghi: '+(err?.message||'lỗi bộ nhớ')
   return false
  }
 }

 async function speakingJournal(){
  _sjRevoke()
  let rows=[]
  try{rows=await _sjAll()}catch(err){
   const html='<p>Trình duyệt hiện tại không mở được IndexedDB để lưu bản ghi ('+esc(err?.message||'')+').</p>'
   if(typeof desk!=='undefined'&&desk.modal)desk.modal('Nhật ký ghi âm Speaking',html)
   return
  }
  const itemsHtml=rows.length?rows.map(r=>{
   const url=r.blob?URL.createObjectURL(r.blob):''
   if(url)_sjUrls.push(url)
   const kb=Math.max(1,Math.round((r.size||r.blob?.size||0)/1024))
   const dt=r.createdAt?new Date(r.createdAt).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}):r.date
   return `<section class="panel" style="margin:10px 0">
    <div class="row" style="margin:0 0 4px"><b>${esc(r.topic)} · Part ${Number(r.part)||1}</b><small>${esc(dt)} · ${kb} KB</small></div>
    ${r.question?`<p lang="en" style="margin:4px 0 8px"><small>${esc(r.question)}</small></p>`:''}
    ${url?`<audio controls preload="metadata" src="${url}" style="width:100%;margin:4px 0 8px"></audio>`:''}
    <div class="filters" style="margin:4px 0 0">
     <button type="button" onclick="lingoFeatures._sjDownload('${esc(r.id)}')">⬇ Tải file âm thanh</button>
     <button type="button" onclick="lingoFeatures._sjDelete('${esc(r.id)}')">Xóa</button>
    </div>
   </section>`
  }).join(''):'<p>Chưa có bản ghi nào được lưu. Khi luyện <b>IELTS Speaking</b>, sau khi ghi âm xong hãy bấm <b>Lưu vào nhật ký nói</b> để giữ lại nghe so sánh theo tuần.</p>'

  const html=`<p>Các bản ghi được lưu riêng trong IndexedDB trên thiết bị của bạn (${rows.length} bản ghi).</p>${itemsHtml}`
  if(typeof desk!=='undefined'&&desk.modal){
   desk.modal('Nhật ký ghi âm Speaking',html)
   const prevClose=desk.dialog.onclose
   desk.dialog.onclose=()=>{_sjRevoke();prevClose?.()}
  }
 }

 async function _sjDelete(id){
  try{await _sjDel(id)}catch{}
  speakingJournal()
 }

 async function _sjDownload(id){
  try{
   const rows=await _sjAll()
   const r=rows.find(x=>x.id===id)
   if(!r?.blob)return
   const ext=(r.mimeType||'').includes('mp4')?'m4a':(r.mimeType||'').includes('ogg')?'ogg':'webm'
   const url=URL.createObjectURL(r.blob)
   const a=document.createElement('a')
   a.href=url;a.download=`lingo-speaking-${r.date||'rec'}-${r.id.slice(-4)}.${ext}`
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),3000)
  }catch{}
 }

 // ==========================================================================
 // 16. ANKI / CSV VOCABULARY EXPORT & PERSONAL FSRS IMPORT
 // ==========================================================================
 function hydrateCustomWords(){
  if(typeof learning==='undefined'||typeof deck==='undefined'||typeof flashTopics==='undefined')return 0
  const list=Array.isArray(learning.customWords)?learning.customWords:[]
  if(!list.length)return 0
  let topic=flashTopics.find(t=>t._custom)
  if(!topic){
   topic={course:0,title:'Từ cá nhân (tự nhập)',en:'Custom vocabulary',vi:'Từ bạn tự nhập vào FSRS',tip:'Bộ từ cá nhân nhập từ CSV/TSV hoặc gõ tay.',words:[],i:flashTopics.length,t:flashTopics.length,_custom:true}
   flashTopics.push(topic)
  }
  const existing=new Set(deck.map(w=>String(w.key)))
  let added=0
  for(const item of list){
   const key='custom:'+item.id
   if(existing.has(key))continue
   const w={key,t:topic.t,topic,en:item.en,vi:item.vi,example:item.example||'',translation:item.translation||'',_custom:true}
   deck.push(w);topic.words.push(w);existing.add(key);added++
  }
  return added
 }

 function parseVocabText(raw){
  const lines=String(raw||'').replace(/\r\n?/g,'\n').split('\n').map(l=>l.trim()).filter(Boolean)
  const out=[]
  const splitCsv=line=>{
   const cols=[];let cur='',q=false
   for(let i=0;i<line.length;i++){
    const ch=line[i]
    if(ch==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}
    else if(ch===','&&!q){cols.push(cur.trim());cur=''}
    else cur+=ch
   }
   cols.push(cur.trim())
   return cols
  }
  for(let idx=0;idx<lines.length;idx++){
   const line=lines[idx]
   let cols
   if(line.includes('\t'))cols=line.split('\t').map(s=>s.trim())
   else if(line.includes('|'))cols=line.split('|').map(s=>s.trim())
   else if(line.includes(';'))cols=line.split(';').map(s=>s.trim())
   else cols=splitCsv(line)
   const en=(cols[0]||'').trim(),vi=(cols[1]||'').trim(),example=(cols[2]||'').trim()
   if(!en||!vi)continue
   if(idx===0&&/^(word|front|english|term|từ)$/i.test(en)&&/^(meaning|back|vietnamese|definition|nghĩa)$/i.test(vi))continue
   out.push({en:en.slice(0,120),vi:vi.slice(0,220),example:example.slice(0,300)})
  }
  return out
 }

 function _veCollect(scope){
  hydrateCustomWords()
  const rows=[]
  if(scope==='errors'){
   for(const [k,e] of Object.entries(learning.errors||{})){
    let q=null
    try{if(typeof describeError==='function')q=describeError(k)}catch{}
    if(q)rows.push({en:q.prompt||k,vi:q.answer||'',example:q.detail||'',tags:'lingo-error'})
   }
   return rows
  }
  let list=[]
  if(scope==='due')list=deck.filter(w=>learning.cards[w.key])
  else if(scope==='saved')list=deck.filter(w=>learning.stars[w.key])
  else if(scope==='custom')list=deck.filter(w=>w._custom)
  else list=deck.filter(w=>w.topic?.course===(typeof flashCourse==='number'?flashCourse:0)).slice(0,200)
  for(const w of list){
   rows.push({en:w.en||'',vi:w.vi||'',example:w.example||'',tags:'lingo '+(w.topic?.title||'').replace(/\s+/g,'_')})
  }
  return rows
 }

 function vocabExchange(){
  hydrateCustomWords()
  const customCount=(learning.customWords||[]).length
  const learnedCount=Object.keys(learning.cards||{}).length
  const savedCount=Object.keys(learning.stars||{}).length
  const errCount=Object.keys(learning.errors||{}).length
  const html=`
   <section class="panel" style="margin:8px 0">
    <h4>1. Xuất thẻ sang Anki / Quizlet / Excel</h4>
    <p><small>File <b>.tsv</b> nhập thẳng vào Anki (File → Import, ngăn cách Tab). File <b>.csv</b> mở chuẩn tiếng Việt trên Excel / Google Sheets.</small></p>
    <label>Chọn nhóm thẻ cần xuất
     <select id="veScope" style="width:100%;margin:6px 0 10px;padding:10px;border-radius:10px">
      <option value="due">Thẻ đang học FSRS (${learnedCount} thẻ)</option>
      <option value="saved">Thẻ đã gắn sao ★ (${savedCount} thẻ)</option>
      <option value="custom">Từ cá nhân tự nhập (${customCount} thẻ)</option>
      <option value="errors">Sổ tay lỗi sai (${errCount} mục)</option>
      <option value="course">200 từ khóa hiện tại</option>
     </select>
    </label>
    <div class="filters" style="margin:4px 0 0">
     <button type="button" class="primary" onclick="lingoFeatures._veExport('tsv')">⬇ Tải file Anki (.tsv)</button>
     <button type="button" onclick="lingoFeatures._veExport('csv')">⬇ Tải Excel / CSV (.csv)</button>
    </div>
    <small id="veExportMsg" role="status"></small>
   </section>

   <section class="panel" style="margin:12px 0">
    <h4>2. Nhập từ vựng cá nhân vào FSRS</h4>
    <p><small>Mỗi dòng gồm: <code>từ tiếng Anh, nghĩa tiếng Việt, câu ví dụ (tùy chọn)</code>. Hỗ trợ ngăn cách bằng dấu phẩy, Tab (Anki/Quizlet), <code>;</code> hoặc <code>|</code>.</small></p>
    <textarea id="veInput" rows="5" placeholder="resilient, kiên cường / bền bỉ, Small businesses remained resilient during the crisis.&#10;mitigate, giảm nhẹ, Planting trees helps mitigate urban heat."></textarea>
    <div class="filters" style="margin:8px 0">
     <button type="button" class="primary" onclick="lingoFeatures._veImportText()">+ Nhập vào bộ thẻ FSRS</button>
     <button type="button" onclick="el('veFile').click()">Chọn tệp .csv / .tsv / .txt</button>
     <input id="veFile" type="file" accept=".csv,.tsv,.txt,text/plain" hidden onchange="lingoFeatures._veImportFile(this)">
     ${customCount?`<button type="button" onclick="lingoFeatures._veClearCustom()">Xóa ${customCount} từ cá nhân</button>`:''}
    </div>
    <small id="veImportMsg" role="status"></small>
   </section>
  `
  if(typeof desk!=='undefined'&&desk.modal)desk.modal('Xuất Anki / Nhập từ CSV vào FSRS',html)
 }

 function _veExport(fmt='tsv'){
  const scope=el('veScope')?.value||'due'
  const rows=_veCollect(scope)
  const msg=el('veExportMsg')
  if(!rows.length){
   if(msg)msg.textContent='Nhóm này hiện chưa có thẻ nào. Hãy chọn nhóm khác (ví dụ: 200 từ khóa hiện tại).'
   return
  }
  const cleanTsv=s=>String(s||'').replace(/[\t\r\n]+/g,' ').trim()
  const escCsv=s=>'"'+String(s||'').replace(/"/g,'""').replace(/\r?\n/g,' ')+'"'
  let content=''
  if(fmt==='tsv'){
   content=rows.map(r=>[r.en,r.vi,r.example,r.tags].map(cleanTsv).join('\t')).join('\n')
  }else{
   content='\uFEFFFront,Back,Example,Tags\n'+rows.map(r=>[r.en,r.vi,r.example,r.tags].map(escCsv).join(',')).join('\n')
  }
  const blob=new Blob([content],{type:fmt==='tsv'?'text/tab-separated-values;charset=utf-8':'text/csv;charset=utf-8'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url;a.download=`lingo-${scope}-${dayKey()}.${fmt}`
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
  if(msg)msg.textContent=`Đã xuất ${rows.length} thẻ ra file .${fmt}.`
 }

 function _veImportLines(text){
  const parsed=parseVocabText(text)
  const msg=el('veImportMsg')
  if(!parsed.length){
   if(msg)msg.textContent='Không đọc được dòng hợp lệ nào. Mỗi dòng cần ít nhất: từ tiếng Anh, nghĩa tiếng Việt.'
   return 0
  }
  learning.customWords=Array.isArray(learning.customWords)?learning.customWords:[]
  const seen=new Set(learning.customWords.map(w=>w.en.toLowerCase()))
  let added=0
  for(const item of parsed){
   if(seen.has(item.en.toLowerCase()))continue
   const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5)+added
   learning.customWords.push({id,en:item.en,vi:item.vi,example:item.example})
   learning.cards['custom:'+id]={stage:0,day:dayKey()}
   seen.add(item.en.toLowerCase())
   added++
  }
  hydrateCustomWords()
  saveLearning(false)
  if(msg)msg.innerHTML=added?`Đã nhập <b>${added}</b> từ mới vào FSRS (đã lên lịch ôn hôm nay). <button type="button" class="link" onclick="desk.dialog.close();flashHome(0)">Mở Thẻ ghi nhớ</button>`:'Tất cả các từ trong danh sách đã có trong bộ từ cá nhân.'
  return added
 }

 function _veImportText(){
  const ta=el('veInput')
  if(!ta)return
  if(_veImportLines(ta.value)>0)ta.value=''
 }

 function _veImportFile(input){
  const file=input?.files?.[0]
  if(!file)return
  const reader=new FileReader()
  reader.onload=()=>{
   _veImportLines(String(reader.result||''))
   input.value=''
  }
  reader.readAsText(file,'utf-8')
 }

 function _veClearCustom(){
  if(!confirm('Xóa toàn bộ từ cá nhân bạn đã tự nhập?'))return
  const ids=new Set((learning.customWords||[]).map(w=>'custom:'+w.id))
  for(const k of ids){delete learning.cards[k];delete learning.stars[k]}
  learning.customWords=[]
  if(typeof deck!=='undefined'){
   for(let i=deck.length-1;i>=0;i--)if(deck[i]._custom)deck.splice(i,1)
  }
  if(typeof flashTopics!=='undefined'){
   const idx=flashTopics.findIndex(t=>t._custom)
   if(idx>=0)flashTopics.splice(idx,1)
  }
  saveLearning(false)
  vocabExchange()
 }

 // ==========================================================================
 // 17. GRAMMAR CHEAT-SHEET (QUICK EXAM REFERENCE)
 // ==========================================================================
 const _grammarTabs=[
  {
   title:'12 Thì tiếng Anh',
   rows:[
    ['Hiện tại đơn','S + V(s/es) · do/does','Thói quen, sự thật hiển nhiên, lịch trình cố định · always, usually, every day','The train leaves at 7:30 every morning.','Chuyến tàu rời bến lúc 7:30 mỗi sáng.'],
    ['Hiện tại tiếp diễn','S + am/is/are + V-ing','Đang xảy ra lúc nói, kế hoạch đã chốt gần · now, at the moment, Look!','She is preparing the quarterly report right now.','Cô ấy đang chuẩn bị báo cáo quý ngay lúc này.'],
    ['Hiện tại hoàn thành','S + have/has + V3','Bắt đầu ở quá khứ kéo tới hiện tại / kinh nghiệm · since, for, already, yet, just, recently','We have worked together since 2022.','Chúng tôi đã làm việc cùng nhau từ năm 2022.'],
    ['HT hoàn thành tiếp diễn','S + have/has + been + V-ing','Nhấn mạnh tính liên tục của hành động tới hiện tại · for 2 hours, all morning','He has been studying English for three hours.','Anh ấy đã học tiếng Anh liên tục suốt ba tiếng rồi.'],
    ['Quá khứ đơn','S + V2/ed · did','Đã xảy ra và chấm dứt hẳn trong quá khứ · yesterday, ago, last…, in 2020','They launched the new branch last October.','Họ đã khai trương chi nhánh mới vào tháng 10 năm ngoái.'],
    ['Quá khứ tiếp diễn','S + was/were + V-ing','Đang diễn ra tại 1 thời điểm quá khứ / bị xen ngang · at 8 PM yesterday, while, when','I was reading when the phone rang.','Tôi đang đọc sách thì điện thoại reo.'],
    ['Quá khứ hoàn thành','S + had + V3','Xảy ra TRƯỚC một hành động quá khứ khác · before, after, by the time + QKĐ','By the time we arrived, the meeting had started.','Khi chúng tôi tới nơi thì cuộc họp đã bắt đầu rồi.'],
    ['QK hoàn thành tiếp diễn','S + had + been + V-ing','Kéo dài liên tục trước 1 mốc quá khứ · for… before + QKĐ','She had been waiting for an hour before the bus came.','Cô ấy đã đợi suốt một tiếng trước khi xe buýt tới.'],
    ['Tương lai đơn','S + will + V0','Quyết định tức thời, dự đoán không căn cứ, lời hứa · tomorrow, next…, probably, think','I will email you the contract this afternoon.','Tôi sẽ gửi email hợp đồng cho bạn chiều nay.'],
    ['Tương lai tiếp diễn','S + will be + V-ing','Đang diễn ra tại 1 thời điểm xác định trong tương lai · at this time tomorrow','At 9 AM tomorrow, we will be flying to Da Nang.','Lúc 9 giờ sáng mai, chúng tôi sẽ đang bay tới Đà Nẵng.'],
    ['Tương lai hoàn thành','S + will have + V3','Hoàn tất TRƯỚC 1 mốc tương lai · by + mốc tương lai, by the end of…','By Friday, the team will have completed all tests.','Trước thứ Sáu, cả nhóm sẽ đã hoàn thành toàn bộ bài kiểm tra.'],
    ['TL hoàn thành tiếp diễn','S + will have been + V-ing','Nhấn mạnh thời lượng tính tới 1 mốc tương lai · by… for + khoảng thời gian','By June, she will have been teaching here for ten years.','Tính tới tháng Sáu, cô ấy sẽ đã giảng dạy ở đây được 10 năm.']
   ]
  },
  {
   title:'Điều kiện & Wish',
   rows:[
    ['Loại 0 (Sự thật)','If + HTĐ, HTĐ','Chân lý khoa học, thói quen luôn đúng','If you heat ice, it melts.','Nếu bạn đun nóng đá, nó sẽ tan chảy.'],
    ['Loại 1 (Có thể xảy ra)','If + HTĐ, will/can/may + V0','Khả năng thực tế ở hiện tại hoặc tương lai','If it rains, we will hold the event indoors.','Nếu trời mưa, chúng tôi sẽ tổ chức sự kiện trong nhà.'],
    ['Loại 2 (Trái hiện tại)','If + QKĐ (were), would/could + V0','Giả định không có thật ở hiện tại','If I were you, I would accept the offer.','Nếu tôi là bạn, tôi sẽ nhận lời mời đó.'],
    ['Loại 3 (Trái quá khứ)','If + QKHT (had V3), would have + V3','Tiếc nuối / giả định trái ngược quá khứ','If they had booked earlier, they would have saved 20%.','Nếu họ đặt sớm hơn thì họ đã tiết kiệm được 20%.'],
    ['Hỗn hợp (3 → 2)','If + had V3, would + V0 (now)','Nguyên nhân quá khứ → kết quả ở hiện tại','If I had slept earlier last night, I wouldn’t be tired now.','Nếu tối qua tôi ngủ sớm hơn thì giờ tôi đã không mệt.'],
    ['Đảo ngữ Điều kiện','Should + S + V0 / Were + S + to V / Had + S + V3','Bỏ "If", đảo trợ động từ lên đầu (hay ra trong TOEIC/THPT)','Should you need help, please contact reception. / Had he known, he would have come.','Nếu bạn cần hỗ trợ, vui lòng liên hệ lễ tân. / Nếu anh ấy biết trước thì đã đến rồi.'],
    ['Unless (= If… not)','Unless + mệnh đề khẳng định','Không dùng phủ định ngay sau Unless','You won’t pass unless you practice regularly.','Bạn sẽ không đỗ trừ khi bạn luyện tập đều đặn.'],
    ['Wish / If only','Wish + QKĐ (hiện tại) · QKHT (quá khứ) · would V0 (tương lai)','Ước trái thực tế hoặc phàn nàn','I wish I had more time. / I wish I had revised yesterday.','Ước gì tôi có thêm thời gian. / Ước gì hôm qua tôi đã ôn bài.']
   ]
  },
  {
   title:'Bị động & Nhờ vả',
   rows:[
    ['Công thức tổng quát','S + be (chia theo thì) + V3 (+ by O)','Nhấn mạnh đối tượng chịu tác động (rất quan trọng trong IELTS Process)','The bottles are sorted and melted at 1500°C.','Các chai thủy tinh được phân loại và nung chảy ở 1500°C.'],
    ['HTĐ / QKĐ bị động','am/is/are + V3 · was/were + V3','Sự việc lặp lại hoặc đã xong trong quá khứ','The policy was updated last week.','Chính sách đã được cập nhật vào tuần trước.'],
    ['Tiếp diễn bị động','am/is/are/was/were + being + V3','Đang được thực hiện','The main bridge is currently being repaired.','Cây cầu chính hiện đang được sửa chữa.'],
    ['Hoàn thành bị động','have/has/had + been + V3','Đã được hoàn tất tính tới mốc thời gian','All applications have been reviewed by HR.','Tất cả hồ sơ ứng tuyển đã được bộ phận Nhân sự xem xét.'],
    ['Động từ khuyết thiếu','can/must/should/will + be + V3','Nghĩa vụ, khả năng, dự đoán bị động','Safety helmets must be worn on site.','Bắt buộc phải đội mũ bảo hộ tại công trường.'],
    ['Thể nhờ vả (Causative)','have/get + sth + V3 · have sb V0 · get sb to-V','Nhờ/thuê ai làm gì (bẫy kinh điển TOEIC Part 5)','We had the air conditioner serviced yesterday.','Hôm qua chúng tôi đã gọi thợ bảo dưỡng điều hòa.'],
    ['Bị động tường thuật','It is said that… / S + is said + to V0 / to have V3','Dùng nhiều trong IELTS Writing & đề THPT','The museum is believed to have been built in 1890.','Bảo tàng được cho là đã được xây dựng vào năm 1890.']
   ]
  },
  {
   title:'Mệnh đề quan hệ',
   rows:[
    ['who / whom / whose','who (S người) · whom (O người) · whose + N (sở hữu)','Sau whose LUÔN là danh từ không có mạo từ','The candidate whose résumé stood out was hired.','Ứng viên có hồ sơ nổi bật đã được tuyển dụng.'],
    ['which / that','which (vật) · that (người/vật, KHÔNG dùng sau dấu phẩy hoặc giới từ)','Dùng "that" sau so sánh nhất, only, all, something','This is the clearest explanation that I have ever read.','Đây là lời giải thích rõ ràng nhất mà tôi từng đọc.'],
    ['where / when / why','where (= in/at which) · when (= on/in which) · why (= for which)','Nếu câu sau thiếu chủ ngữ hoặc tân ngữ thì dùng which, KHÔNG dùng where','The city where I grew up / The city which I visited.','Thành phố nơi tôi lớn lên / Thành phố mà tôi đã ghé thăm.'],
    ['MĐQH nối cả câu',', which + V (số ít)','Thay cho cả mệnh đề phía trước (bắt buộc có dấu phẩy)','She finished the project early, which impressed the client.','Cô ấy hoàn thành dự án sớm, điều này đã gây ấn tượng với khách hàng.'],
    ['Rút gọn chủ động','V-ing','Thay cho who/which + động từ chủ động','Passengers waiting for Flight 204 should go to Gate 5.','Hành khách đang chờ chuyến bay 204 vui lòng đến cửa số 5.'],
    ['Rút gọn bị động','V3 / ed','Thay cho who/which + be + V3','The report submitted yesterday contains two errors.','Bản báo cáo nộp hôm qua có hai lỗi sai.'],
    ['Rút gọn với to-V','the first / second / last / only + N + to V0','Hay gặp trong đề THPT & IELTS Reading','He was the first engineer to solve the bug.','Anh ấy là kỹ sư đầu tiên xử lý được lỗi này.']
   ]
  },
  {
   title:'Đảo ngữ & So sánh',
   rows:[
    ['Phủ định đầu câu','Never / Rarely / Seldom / Little + trợ ĐT + S + V','Đưa trạng từ phủ định lên đầu để nhấn mạnh','Rarely have I seen such consistent progress.','Hiếm khi tôi thấy sự tiến bộ đều đặn như vậy.'],
    ['Vừa mới… thì…','Hardly/Scarcely + had + S + V3 + when + QKĐ · No sooner + had + S + V3 + than + QKĐ','Nhớ cặp: Hardly…when / No sooner…than','No sooner had we left the station than it poured.','Chúng tôi vừa mới rời ga thì trời đổ mưa như trút.'],
    ['Not only… but also','Not only + trợ ĐT + S + V, but S + also…','Đảo ngữ ở vế đầu khi Not only đứng đầu câu','Not only did sales rise, but customer retention also improved.','Không chỉ doanh số tăng mà tỷ lệ giữ chân khách hàng cũng cải thiện.'],
    ['Only after / Only when','Only after + N/V-ing/clause + trợ ĐT + S + V','Đảo ngữ ở MỆNH ĐỀ CHÍNH (vế sau), không đảo ở vế Only','Only after checking the data did they spot the mistake.','Chỉ sau khi kiểm tra dữ liệu họ mới phát hiện ra sai sót.'],
    ['So sánh kép','The + so sánh hơn + S + V, the + so sánh hơn + S + V','Càng… càng…','The more regularly you review, the longer you remember.','Bạn ôn tập càng đều đặn thì bạn nhớ càng lâu.'],
    ['So…that / Such…that','so + adj/adv + that · such + (a/an) + adj + N + that','Quá… đến nỗi mà (nhớ danh từ đi với such)','It was such a clear guide that everyone followed easily.','Đó là bản hướng dẫn rõ ràng đến nỗi ai cũng làm theo dễ dàng.']
   ]
  },
  {
   title:'Bẫy TOEIC · IELTS · THPT',
   rows:[
    ['Although vs Despite','Although/Though/Even though + S + V · Despite/In spite of + N / V-ing','KHÔNG bao giờ viết "Despite of" hay "Although + V-ing"','Despite the heavy rain, the match continued.','Mặc dù trời mưa to, trận đấu vẫn tiếp tục.'],
    ['Because vs Because of','Because/Since/As + S + V · Because of/Due to/Owing to + N / V-ing','Kiểm tra xem phía sau có động từ chia thì hay chỉ là cụm danh từ','The flight was delayed due to technical issues.','Chuyến bay bị hoãn do sự cố kỹ thuật.'],
    ['Used to vs Be used to','used to + V0 (đã từng) · be/get used to + V-ing/N (quen với)','Bẫy cực hay ra: có "be/get" phía trước thì dùng V-ing','She is used to speaking in front of large crowds.','Cô ấy đã quen với việc nói chuyện trước đám đông lớn.'],
    ['Another / Other / Others','another + N số ít · other + N số nhiều · others (đại từ) · the other (cái còn lại)','Không bao giờ viết "others + N"','Some prefer tea, while others choose coffee.','Một số người thích trà, trong khi những người khác chọn cà phê.'],
    ['Few / A few · Little / A little','few/a few + N đếm được số nhiều · little/a little + N không đếm được','Có "a" = tích cực (có một ít); không "a" = tiêu cực (hầu như không)','We have a little time left, so let’s review quickly.','Chúng ta còn một chút thời gian, hãy ôn nhanh nhé.'],
    ['Động từ + V-ing hay to-V','+ V-ing: avoid, enjoy, suggest, consider, mind, finish, postpone, admit · + to-V: decide, plan, offer, refuse, manage, afford, agree, promise','Cẩn thận "suggest + V-ing" (KHÔNG dùng suggest to V)','They suggested postponing the meeting until Friday.','Họ đề xuất hoãn cuộc họp sang thứ Sáu.'],
    ['Giới từ thời gian','in (tháng/năm/mùa) · on (ngày/thứ/ngày cụ thể) · at (giờ/dịp lễ) · by (trước hạn chót) · until (kéo dài tới lúc)','Phân biệt by (trước hạn) và until (liên tục tới mốc)','Submit the form by 5 PM. / The office stays open until 5 PM.','Nộp biểu mẫu trước 5 giờ chiều. / Văn phòng mở cửa cho đến 5 giờ chiều.']
   ]
  }
 ]

 function grammarSheet(tab=0){
  stopAll()
  tab=Math.max(0,Math.min(_grammarTabs.length-1,Math.floor(+tab)||0))
  const cur=_grammarTabs[tab]
  const tabsHtml=_grammarTabs.map((t,i)=>`<button type="button" class="${i===tab?'active':''}" onclick="lingoFeatures.grammarSheet(${i})">${esc(t.title)}</button>`).join('')
  const renderRows=rows=>rows.map(([name,form,note,ex,vi])=>`
   <section class="panel gsRow" style="margin:10px 0;padding:14px 16px">
    <div class="row" style="margin:0 0 6px"><b>${esc(name)}</b><code style="font-size:.9rem;color:var(--accent)">${esc(form)}</code></div>
    <p style="margin:4px 0"><small>${esc(note)}</small></p>
    <p lang="en" style="margin:6px 0 2px"><em>${esc(ex)}</em> <button type="button" class="link" style="font-size:.86rem;margin-left:6px" onclick="speak('${esc(ex)}')">🔊 Nghe</button></p>
    ${vi?`<small style="opacity:.9">→ ${esc(vi)}</small>`:''}
   </section>
  `).join('')
  panelPage('/on-tu-ngu-phap','Bảng ôn tủ Ngữ pháp nhanh',`
   <p class="small" style="margin:-4px 0 10px">Tổng hợp công thức cốt lõi và bẫy ngữ pháp hay gặp nhất trong TOEIC, IELTS và THPT — tiện tra nhanh 5 phút trước giờ thi.</p>
   <input type="search" id="gsSearch" placeholder="Tìm nhanh trong cả 6 bảng (vd: despite, đảo ngữ, bị động, since, used to)…" aria-label="Tìm công thức ngữ pháp" oninput="lingoFeatures._gsFilter(this.value)">
   <div class="filters" style="margin:12px 0">${tabsHtml}</div>
   <div id="gsBody">
    <h3 style="margin:8px 0">${esc(cur.title)} (${cur.rows.length} mục)</h3>
    ${renderRows(cur.rows)}
   </div>
  `)
  state.gsTab=tab
 }

 function _gsFilter(q){
  const box=el('gsBody')
  if(!box)return
  const needle=String(q||'').trim().toLowerCase()
  if(!needle){grammarSheet(state.gsTab||0);return}
  const hits=[]
  for(const t of _grammarTabs){
   for(const row of t.rows){
    if(row.some(c=>c.toLowerCase().includes(needle))||t.title.toLowerCase().includes(needle))hits.push([t.title,...row])
   }
  }
  if(!hits.length){
   box.innerHTML='<p>Không tìm thấy công thức khớp với “'+esc(q)+'”.</p>'
   return
  }
  box.innerHTML=`<small>Tìm thấy ${hits.length} mục phù hợp</small>`+hits.map(([cat,name,form,note,ex,vi])=>`
   <section class="panel gsRow" style="margin:10px 0;padding:14px 16px">
    <small style="color:var(--accent)">${esc(cat)}</small>
    <div class="row" style="margin:2px 0 6px"><b>${esc(name)}</b><code style="font-size:.9rem;color:var(--accent)">${esc(form)}</code></div>
    <p style="margin:4px 0"><small>${esc(note)}</small></p>
    <p lang="en" style="margin:6px 0 2px"><em>${esc(ex)}</em> <button type="button" class="link" style="font-size:.86rem;margin-left:6px" onclick="speak('${esc(ex)}')">🔊 Nghe</button></p>
    ${vi?`<small style="opacity:.9">→ ${esc(vi)}</small>`:''}
   </section>
  `).join('')
 }

 // ==========================================================================
 // 18. IT & SOFTWARE ENGINEERING VOCABULARY PACK (8 TOPICS · 96 TERMS)
 // ==========================================================================
 const _itVocabTopics=[
  {
   title:'IT · Lập trình & Kiến trúc mã',
   desc:'Viết mã sạch, tái cấu trúc và thiết kế hệ thống',
   words:[
    ['refactor','/ˌriːˈfæktər/','tái cấu trúc mã (không đổi hành vi)','We should refactor this payment module before adding new features.','Chúng ta nên tái cấu trúc mô-đun thanh toán này trước khi thêm tính năng mới.'],
    ['deprecated','/ˈdeprəkeɪtɪd/','lỗi thời, sắp bị loại bỏ','This authentication method is deprecated and will be removed in v4.','Phương thức xác thực này đã lỗi thời và sẽ bị gỡ bỏ ở phiên bản v4.'],
    ['boilerplate','/ˈbɔɪlərpleɪt/','mã khuôn mẫu lặp đi lặp lại','The new CLI tool removes a lot of configuration boilerplate.','Công cụ CLI mới giúp loại bỏ rất nhiều mã cấu hình lặp đi lặp lại.'],
    ['abstraction','/æbˈstrækʃən/','tính trừu tượng hóa','Good abstraction hides low-level details behind a clean interface.','Trừu tượng hóa tốt sẽ giấu các chi tiết tầng thấp sau một giao diện gọn gàng.'],
    ['encapsulation','/ɪnˌkæpsjʊˈleɪʃən/','tính đóng gói dữ liệu','Encapsulation prevents external code from mutating internal state directly.','Tính đóng gói ngăn mã bên ngoài sửa trực tiếp trạng thái nội bộ.'],
    ['dependency injection','/dɪˈpendənsi ɪnˈdʒekʃən/','tiêm phụ thuộc (DI)','Using dependency injection makes our services much easier to unit test.','Dùng dependency injection giúp các service dễ viết unit test hơn nhiều.'],
    ['design pattern','/dɪˈzaɪn ˈpætərn/','mẫu thiết kế phần mềm','We applied the Observer design pattern to broadcast real-time updates.','Chúng tôi áp dụng mẫu thiết kế Observer để phát các cập nhật thời gian thực.'],
    ['technical debt','/ˈteknɪkəl det/','nợ kỹ thuật','Skipping tests today will only create more technical debt next quarter.','Bỏ qua kiểm thử hôm nay chỉ tạo thêm nợ kỹ thuật vào quý sau.'],
    ['edge case','/edʒ keɪs/','trường hợp biên / ngoại lệ hiếm','Make sure your parser handles the empty-file edge case cleanly.','Hãy đảm bảo trình phân tích xử lý gọn trường hợp biên là tệp rỗng.'],
    ['idempotent','/ˌaɪdemˈpoʊtənt/','lũy đẳng (gọi nhiều lần kết quả như 1)','Our payment retry endpoint must be idempotent to avoid double charges.','Endpoint thử lại thanh toán phải có tính lũy đẳng để tránh trừ tiền hai lần.'],
    ['immutable','/ɪˈmjuːtəbəl/','bất biến (không thể thay đổi sau khi tạo)','Keeping state immutable helps prevent subtle UI rendering bugs.','Giữ trạng thái bất biến giúp tránh các lỗi hiển thị giao diện khó tìm.'],
    ['modular','/ˈmɒdʒʊlər/','có tính mô-đun, tách khối độc lập','A modular codebase lets multiple teams work in parallel safely.','Một mã nguồn theo mô-đun cho phép nhiều nhóm làm việc song song an toàn.'],
    ['polymorphism','/ˌpɒliˈmɔːrfɪzəm/','tính đa hình trong lập trình hướng đối tượng','Polymorphism lets different payment providers share the same checkout interface.','Tính đa hình cho phép các cổng thanh toán khác nhau dùng chung một giao diện thanh toán.'],
    ['recursion','/rɪˈkɜːrʒən/','đệ quy (hàm tự gọi lại chính nó)','Recursion is a natural fit for traversing nested folder trees.','Đệ quy rất phù hợp để duyệt các cây thư mục lồng nhau.'],
    ['concurrency','/kənˈkʌrənsi/','xử lý đồng thời nhiều tác vụ','Go’s lightweight goroutines make high concurrency straightforward to manage.','Các goroutine nhẹ của Go giúp quản lý xử lý đồng thời quy mô lớn dễ dàng hơn.'],
    ['asynchronous','/eɪˈsɪŋkrənəs/','bất đồng bộ (không chặn luồng chính)','Use asynchronous I/O so file reads never freeze the user interface.','Dùng I/O bất đồng bộ để việc đọc tệp không bao giờ làm đơ giao diện.'],
    ['side effect','/saɪd ɪˈfekt/','tác dụng phụ (làm thay đổi trạng thái ngoài hàm)','Pure functions have no side effects and always return the same output.','Hàm thuần không có tác dụng phụ và luôn trả về cùng một kết quả.'],
    ['type safety','/taɪp ˈseɪfti/','an toàn kiểu dữ liệu (bắt lỗi sớm khi biên dịch)','Migrating to TypeScript gave us strong type safety across API responses.','Chuyển sang TypeScript mang lại độ an toàn kiểu cao cho các phản hồi API.']
   ]
  },
  {
   title:'IT · Backend, API & Cơ sở dữ liệu',
   desc:'Thiết kế API, truy vấn và tối ưu dữ liệu máy chủ',
   words:[
    ['endpoint','/ˈendpɔɪnt/','điểm cuối API (địa chỉ nhận yêu cầu)','The /v2/orders endpoint returns paginated results in JSON format.','Endpoint /v2/orders trả về kết quả phân trang ở định dạng JSON.'],
    ['payload','/ˈpeɪloʊd/','dữ liệu thực gửi kèm trong request/response','Validate the request payload before writing anything to the database.','Hãy kiểm tra hợp lệ payload của yêu cầu trước khi ghi gì vào cơ sở dữ liệu.'],
    ['middleware','/ˈmɪdəlweər/','phần mềm trung gian xử lý request','We added rate-limiting middleware to protect public API routes.','Chúng tôi đã thêm middleware giới hạn tần suất để bảo vệ các route API công khai.'],
    ['rate limiting','/reɪt ˈlɪmɪtɪŋ/','giới hạn số lượng yêu cầu theo thời gian','Rate limiting stopped the bot from flooding our login endpoint.','Giới hạn tần suất đã chặn bot gửi yêu cầu ồ ạt vào trang đăng nhập.'],
    ['schema migration','/ˈskiːmə maɪˈɡreɪʃən/','di chuyển / cập nhật lược đồ CSDL','Always back up production data before running a schema migration.','Luôn sao lưu dữ liệu production trước khi chạy cập nhật lược đồ CSDL.'],
    ['database index','/ˈdeɪtəbeɪs ˈɪndeks/','chỉ mục cơ sở dữ liệu (tăng tốc tìm kiếm)','Adding a composite index cut the query time from 2 seconds to 15 ms.','Thêm chỉ mục kết hợp đã giảm thời gian truy vấn từ 2 giây xuống 15 mili-giây.'],
    ['transaction','/trænˈzækʃən/','giao dịch nguyên tử trong CSDL','Wrap both balance updates in a single transaction so neither fails alone.','Gói cả hai lệnh cập nhật số dư trong một giao dịch để không bị lỗi nửa chừng.'],
    ['deadlock','/ˈdedlɒk/','tắc nghẽn khóa chéo giữa hai tiến trình','Two concurrent updates triggered a database deadlock during peak traffic.','Hai lệnh cập nhật đồng thời đã gây ra tắc nghẽn khóa chéo vào giờ cao điểm.'],
    ['sharding','/ˈʃɑːrdɪŋ/','phân mảnh dữ liệu ngang ra nhiều máy chủ','We introduced database sharding once user records exceeded 100 million.','Chúng tôi triển khai phân mảnh dữ liệu khi bản ghi người dùng vượt 100 triệu.'],
    ['caching','/ˈkæʃɪŋ/','lưu bộ nhớ đệm để giảm tải truy vấn','Redis caching reduced database read load by nearly 70 percent.','Bộ nhớ đệm Redis đã giảm gần 70% tải đọc trên cơ sở dữ liệu.'],
    ['webhook','/ˈwebhʊk/','cơ chế gọi ngược HTTP khi có sự kiện','Stripe sends a webhook event as soon as the payment succeeds.','Stripe gửi một sự kiện webhook ngay khi thanh toán thành công.'],
    ['pagination','/ˌpædʒɪˈneɪʃən/','phân trang dữ liệu trả về','Cursor-based pagination scales much better than offset on large tables.','Phân trang theo con trỏ mở rộng tốt hơn nhiều so với offset trên bảng lớn.'],
    ['serialization','/ˌsɪəriəlaɪˈzeɪʃən/','tuần tự hóa đối tượng thành chuỗi/byte để truyền','JSON serialization converts our in-memory objects into API responses.','Tuần tự hóa JSON chuyển đối tượng trong bộ nhớ thành phản hồi API.'],
    ['connection pool','/kəˈnekʃən puːl/','nhóm kết nối CSDL dùng lại để tiết kiệm tài nguyên','A connection pool avoids opening a new TCP connection for every query.','Nhóm kết nối giúp tránh phải mở kết nối TCP mới cho mỗi câu truy vấn.'],
    ['ORM','/ˌoʊɑːrˈem/','ánh xạ đối tượng – quan hệ (Object-Relational Mapping)','An ORM speeds up CRUD code, though complex reports still need raw SQL.','ORM giúp viết mã CRUD nhanh hơn, dù báo cáo phức tạp vẫn cần SQL thuần.'],
    ['GraphQL','/ˈɡræfkjuːel/','ngôn ngữ truy vấn API cho phép client chọn đúng trường','GraphQL prevents over-fetching by letting mobile apps request only needed fields.','GraphQL tránh lấy thừa dữ liệu bằng cách cho app di động chọn đúng trường cần dùng.'],
    ['idempotency key','/ˌaɪdemˈpoʊtənsi kiː/','khóa định danh chống xử lý trùng yêu cầu','Send an idempotency key in the header so retries never create duplicate orders.','Gửi kèm idempotency key trong header để các lần thử lại không tạo đơn hàng trùng.'],
    ['query optimization','/ˈkwɪəri ˌɒptɪmaɪˈzeɪʃən/','tối ưu hóa câu truy vấn CSDL','EXPLAIN ANALYZE is the first step in Postgres query optimization.','EXPLAIN ANALYZE là bước đầu tiên khi tối ưu truy vấn trên Postgres.']
   ]
  },
  {
   title:'IT · Frontend, Web & UI/UX',
   desc:'Giao diện, tối ưu trình duyệt và trải nghiệm người dùng',
   words:[
    ['responsive design','/rɪˈspɒnsɪv dɪˈzaɪn/','thiết kế đáp ứng đa kích thước màn hình','Responsive design ensures the layout stays readable from 320px to 4K.','Thiết kế đáp ứng đảm bảo bố cục dễ đọc từ màn hình 320px đến 4K.'],
    ['hydration','/haɪˈdreɪʃən/','gắn trạng thái/sự kiện JS vào HTML dựng sẵn','Slow hydration can delay when buttons respond to user clicks.','Hydration chậm có thể làm nút bấm phản hồi trễ khi người dùng nhấp vào.'],
    ['state management','/steɪt ˈmænɪdʒmənt/','quản lý trạng thái ứng dụng','Centralized state management keeps the cart count synced across tabs.','Quản lý trạng thái tập trung giúp số lượng giỏ hàng đồng bộ giữa các tab.'],
    ['accessibility','/əkˌsesəˈbɪləti/','khả năng tiếp cận (a11y, bàn phím, đọc màn hình)','Good accessibility includes clear focus rings and proper ARIA labels.','Khả năng tiếp cận tốt bao gồm viền focus rõ và nhãn ARIA đầy đủ.'],
    ['lazy loading','/ˈleɪzi ˈloʊdɪŋ/','tải lười (chỉ tải tài nguyên khi cần)','Lazy loading off-screen images cut initial page weight in half.','Tải lười các ảnh ngoài khung nhìn đã giảm một nửa dung lượng tải ban đầu.'],
    ['debouncing','/diːˈbaʊnsɪŋ/','trì hoãn gọi hàm cho đến khi ngừng nhập','Debouncing the search input avoids firing an API call on every keystroke.','Áp dụng debouncing cho ô tìm kiếm giúp tránh gọi API ở từng phím gõ.'],
    ['throttling','/ˈθrɒtlɪŋ/','giới hạn tần suất chạy hàm (vd khi cuộn)','Use throttling on scroll listeners to keep frame rates smooth.','Dùng throttling cho sự kiện cuộn trang để giữ tốc độ khung hình mượt mà.'],
    ['layout shift','/ˈleɪaʊt ʃɪft/','xô lệch bố cục khi trang đang tải (CLS)','Always set explicit image dimensions to prevent unexpected layout shift.','Luôn khai báo kích thước ảnh rõ ràng để tránh xô lệch bố cục bất ngờ.'],
    ['progressive web app','/prəˈɡresɪv web æp/','ứng dụng web tiến bộ cài được offline (PWA)','Our progressive web app caches lessons locally so users can study offline.','Ứng dụng web tiến bộ của chúng tôi lưu bài học trên máy để học ngoại tuyến.'],
    ['viewport','/ˈvjuːpɔːrt/','vùng hiển thị thực tế của trình duyệt','Check for horizontal overflow on a 320px mobile viewport.','Hãy kiểm tra lỗi tràn ngang trên khung hiển thị di động 320px.'],
    ['cross-browser','/krɒs ˈbraʊzər/','tương thích đa trình duyệt','Run cross-browser tests on Chrome, Safari, and Firefox before launch.','Hãy chạy kiểm thử đa trình duyệt trên Chrome, Safari và Firefox trước khi ra mắt.'],
    ['bundle size','/ˈbʌndəl saɪz/','dung lượng gói mã nguồn tải về trình duyệt','Tree-shaking unused libraries shrank our JavaScript bundle size by 35%.','Loại bỏ thư viện không dùng đã thu gọn dung lượng gói JavaScript đi 35%.'],
    ['virtual DOM','/ˈvɜːrtʃuəl dɒm/','cây DOM ảo trong bộ nhớ để tối ưu cập nhật UI','The virtual DOM compares changes in memory before updating real DOM nodes.','Virtual DOM so sánh thay đổi trong bộ nhớ trước khi cập nhật các nút DOM thật.'],
    ['event bubbling','/ɪˈvent ˈbʌblɪŋ/','lan truyền sự kiện từ phần tử con lên phần tử cha','Call stopPropagation() to prevent event bubbling to the parent card.','Gọi stopPropagation() để ngăn sự kiện lan truyền lên thẻ cha.'],
    ['memoization','/ˌmemoʊaɪˈzeɪʃən/','lưu đệm kết quả tính toán để tránh render lại thừa','Memoization saved expensive list filtering on every unrelated state change.','Memoization tránh phải lọc lại danh sách tốn tài nguyên mỗi khi trạng thái khác đổi.'],
    ['server-side rendering','/ˈsɜːrvər saɪd ˈrendərɪŋ/','dựng HTML từ máy chủ (SSR) giúp tải nhanh & SEO','Server-side rendering improved our Largest Contentful Paint on slow phones.','Dựng HTML phía máy chủ đã cải thiện tốc độ hiển thị nội dung chính trên máy chậm.'],
    ['skeleton screen','/ˈskelɪtən skriːn/','khung xương tải trang tạm thay cho vòng xoay','A skeleton screen makes loading feel faster than a blank white page.','Khung xương tạm giúp cảm giác tải trang nhanh hơn so với màn hình trắng trơn.'],
    ['design system','/dɪˈzaɪn ˈsɪstəm/','hệ thống thành phần UI & quy chuẩn thiết kế chung','A shared design system keeps spacing, colors, and buttons consistent everywhere.','Hệ thống thiết kế chung giữ khoảng cách, màu sắc và nút bấm đồng nhất mọi nơi.']
   ]
  },
  {
   title:'IT · DevOps, Cloud & CI/CD',
   desc:'Triển khai tự động, hạ tầng đám mây và giám sát',
   words:[
    ['containerization','/kənˌteɪnəraɪˈzeɪʃən/','đóng gói ứng dụng dạng container (Docker)','Containerization eliminates the “it works on my machine” problem.','Đóng gói container xóa bỏ tình trạng “chạy được trên máy tôi nhưng lỗi trên server”.'],
    ['orchestration','/ˌɔːrkɪˈstreɪʃən/','điều phối tự động cụm container (Kubernetes)','Kubernetes handles container orchestration, restarts, and traffic routing.','Kubernetes đảm nhận việc điều phối container, tự khởi động lại và định tuyến lưu lượng.'],
    ['CI/CD pipeline','/ˌsiːaɪˌsiːˈdiː ˈpaɪplaɪn/','luồng tích hợp & triển khai tự động','Our CI/CD pipeline runs all Playwright tests before deploying to Pages.','Luồng CI/CD của chúng tôi chạy hết bài test Playwright trước khi triển khai lên Pages.'],
    ['rollback','/ˈroʊlbæk/','hoàn tác về phiên bản ổn định trước đó','When error rates spiked, the on-call engineer triggered an instant rollback.','Khi tỷ lệ lỗi tăng vọt, kỹ sư trực sự cố đã kích hoạt rollback tức thì.'],
    ['load balancer','/loʊd ˈbælənsər/','bộ cân bằng tải phân phối lưu lượng','The load balancer distributes incoming requests across four healthy nodes.','Bộ cân bằng tải phân phối yêu cầu đến đều cho bốn máy chủ đang khỏe mạnh.'],
    ['auto-scaling','/ˈɔːtoʊ ˈskeɪlɪŋ/','tự động mở rộng/thu gọn tài nguyên theo tải','Auto-scaling spun up extra instances automatically during the flash sale.','Tự động mở rộng đã khởi chạy thêm máy chủ trong đợt giảm giá cao điểm.'],
    ['observability','/əbˌzɜːrvəˈbɪləti/','khả năng quan sát hệ thống (log, metric, trace)','Strong observability lets us pinpoint slow queries within minutes.','Khả năng quan sát tốt giúp chúng tôi khoanh vùng truy vấn chậm chỉ trong vài phút.'],
    ['downtime','/ˈdaʊntaɪm/','thời gian hệ thống ngừng hoạt động','Blue-green deployments let us ship updates with zero downtime.','Triển khai xanh-lam giúp chúng tôi phát hành bản cập nhật không gián đoạn dịch vụ.'],
    ['latency','/ˈleɪtənsi/','độ trễ phản hồi mạng / hệ thống','Moving static assets to a CDN cut average latency for Asian users.','Đưa tệp tĩnh lên CDN đã giảm độ trễ trung bình cho người dùng tại châu Á.'],
    ['throughput','/ˈθruːpʊt/','thông lượng xử lý (số yêu cầu/giây)','The new worker pool doubled our message-processing throughput.','Nhóm worker mới đã tăng gấp đôi thông lượng xử lý thông điệp.'],
    ['provisioning','/prəˈvɪʒənɪŋ/','cấp phát & thiết lập hạ tầng tự động','Terraform automates cloud provisioning so staging matches production.','Terraform tự động hóa việc cấp phát hạ tầng để môi trường staging khớp production.'],
    ['environment variable','/ɪnˈvaɪrənmənt ˈveəriəbəl/','biến môi trường (lưu cấu hình / khóa bí mật)','Never commit API keys; load them from environment variables instead.','Đừng bao giờ commit khóa API; hãy nạp chúng từ biến môi trường.'],
    ['blue-green deployment','/bluː ɡriːn dɪˈplɔɪmənt/','triển khai hai môi trường song song để chuyển đổi tức thì','Blue-green deployment lets us switch traffic back in seconds if a release fails.','Triển khai blue-green cho phép chuyển lưu lượng ngược lại trong vài giây nếu bản mới lỗi.'],
    ['canary release','/kəˈneəri rɪˈliːs/','phát hành thử cho nhóm nhỏ người dùng trước (5%)','We rolled out the new checkout as a 5% canary release to monitor error rates.','Chúng tôi tung bản thanh toán mới dạng canary 5% để theo dõi tỷ lệ lỗi trước.'],
    ['infrastructure as code','/ˈɪnfrəstrʌktʃər æz koʊd/','quản trị hạ tầng bằng mã nguồn (IaC)','Infrastructure as code lets us review server changes in pull requests.','Quản trị hạ tầng bằng mã cho phép duyệt mọi thay đổi máy chủ qua pull request.'],
    ['reverse proxy','/rɪˈvɜːrs ˈprɒksi/','máy chủ trung gian đứng trước điều hướng & nén HTTP','Nginx acts as a reverse proxy handling TLS termination and gzip compression.','Nginx đóng vai trò reverse proxy xử lý mã hóa TLS và nén gzip.'],
    ['health check','/helθ tʃek/','kiểm tra sức khỏe định kỳ của dịch vụ','If a container fails three health checks, the orchestrator restarts it automatically.','Nếu container lỗi ba lần health check liên tiếp, hệ thống sẽ tự khởi động lại.'],
    ['immutable infrastructure','/ɪˈmjuːtəbəl ˈɪnfrəstrʌktʃər/','hạ tầng bất biến (thay mới hoàn toàn thay vì vá tay)','With immutable infrastructure, we build a fresh image instead of SSHing into servers.','Với hạ tầng bất biến, ta dựng image mới hoàn toàn thay vì SSH vào sửa tay trên server.']
   ]
  },
  {
   title:'IT · Git, Code Review & Agile',
   desc:'Làm việc nhóm, quản lý nhánh và họp Sprint thực tế',
   words:[
    ['pull request','/pʊl rɪˈkwest/','yêu cầu gộp mã nguồn để duyệt (PR)','Please keep each pull request small and focused on one clear change.','Hãy giữ mỗi pull request nhỏ gọn và tập trung vào một thay đổi rõ ràng.'],
    ['merge conflict','/mɜːrdʒ ˈkɒnflɪkt/','xung đột mã khi gộp nhánh Git','I resolved the merge conflict in exam.css after pulling the latest dev.','Tôi đã xử lý xung đột gộp nhánh trong exam.css sau khi pull nhánh dev mới nhất.'],
    ['rebase','/ˌriːˈbeɪs/','tái đặt gốc lịch sử commit cho gọn','Rebase your feature branch onto main before requesting a review.','Hãy rebase nhánh tính năng của bạn lên main trước khi gửi duyệt mã.'],
    ['cherry-pick','/ˈtʃeri pɪk/','nhặt riêng một commit cụ thể sang nhánh khác','We cherry-picked the security fix onto the release branch right away.','Chúng tôi đã cherry-pick bản vá bảo mật sang nhánh phát hành ngay lập tức.'],
    ['hotfix','/ˈhɒtfɪks/','bản vá lỗi khẩn cấp trên bản chạy thật','A hotfix was deployed within twenty minutes to restore checkout.','Một bản vá nóng đã được triển khai trong 20 phút để khôi phục thanh toán.'],
    ['code review','/koʊd rɪˈvjuː/','đánh giá / duyệt mã nguồn chéo','Thoughtful code reviews catch subtle edge cases and share team knowledge.','Duyệt mã kỹ lưỡng giúp bắt lỗi biên tinh vi và chia sẻ kiến thức trong nhóm.'],
    ['retrospective','/ˌretrəˈspektɪv/','buổi họp nhìn lại sau mỗi Sprint','During the retrospective, we agreed to automate our manual QA checklist.','Trong buổi họp nhìn lại Sprint, cả nhóm thống nhất tự động hóa danh sách kiểm thử tay.'],
    ['backlog','/ˈbæklɒɡ/','danh sách công việc tồn đọng chờ ưu tiên','Let’s groom the product backlog and estimate tasks for next sprint.','Hãy rà soát backlog sản phẩm và ước lượng công việc cho sprint tới.'],
    ['blocker','/ˈblɒkər/','vướng mắc chặn tiến độ cần gỡ ngay','My only blocker right now is waiting for staging database credentials.','Vướng mắc duy nhất của tôi lúc này là đang chờ thông tin đăng nhập CSDL staging.'],
    ['acceptance criteria','/əkˈseptəns kraɪˈtɪəriə/','tiêu chí nghiệm thu của tính năng','Every user story needs clear acceptance criteria before development starts.','Mỗi yêu cầu tính năng cần có tiêu chí nghiệm thu rõ trước khi bắt đầu lập trình.'],
    ['release notes','/rɪˈliːs noʊts/','ghi chú thay đổi của phiên bản phát hành','Summarize user-facing improvements clearly in the release notes.','Hãy tóm tắt rõ các cải tiến dành cho người dùng trong ghi chú phát hành.'],
    ['semantic versioning','/sɪˈmæntɪk ˈvɜːrʒənɪŋ/','đánh số phiên bản chuẩn (MAJOR.MINOR.PATCH)','Semantic versioning signals immediately whether an update has breaking changes.','Đánh số phiên bản chuẩn báo hiệu ngay bản cập nhật có thay đổi phá vỡ tương thích hay không.'],
    ['branching strategy','/ˈbræntʃɪŋ ˈstrætədʒi/','chiến lược phân nhánh Git của nhóm','Trunk-based development is a simple branching strategy for continuous delivery.','Trunk-based development là chiến lược nhánh gọn nhẹ cho giao hàng liên tục.'],
    ['squash commits','/skwɒʃ kəˈmɪts/','gộp nhiều commit nhỏ thành 1 commit gọn','Squash your work-in-progress commits before merging into main.','Hãy gộp các commit nháp lại thành một trước khi merge vào nhánh main.'],
    ['technical spec','/ˈteknɪkəl spek/','tài liệu đặc tả kỹ thuật trước khi code','Write a short technical spec so everyone aligns on the API contract first.','Viết bản đặc tả kỹ thuật ngắn để cả nhóm thống nhất cấu trúc API trước.'],
    ['story points','/ˈstɔːri pɔɪnts/','điểm ước lượng độ phức tạp công việc trong Agile','We estimated the OAuth migration at five story points for this sprint.','Chúng tôi ước lượng việc chuyển đổi OAuth là 5 điểm story cho sprint này.'],
    ['standup meeting','/ˈstændʌp ˈmiːtɪŋ/','họp đứng nhanh 15 phút đầu ngày','In today’s standup meeting, I shared my progress and flagged an API blocker.','Trong buổi họp standup hôm nay, tôi đã báo tiến độ và nêu vướng mắc API.'],
    ['post-mortem','/ˌpoʊst ˈmɔːrtəm/','báo cáo phân tích sự cố không đổ lỗi sau outage','Our blameless post-mortem identified three safeguards to prevent future outages.','Báo cáo hậu sự cố không đổ lỗi đã chỉ ra ba lớp bảo vệ để tránh sự cố lặp lại.']
   ]
  },
  {
   title:'IT · Kiểm thử & Gỡ lỗi (QA & Debug)',
   desc:'Viết test tự động, truy vết lỗi và xử lý sự cố',
   words:[
    ['regression','/rɪˈɡreʃən/','lỗi hồi quy (tính năng cũ hỏng sau khi sửa)','Adding automated tests helps catch regressions before they reach users.','Thêm kiểm thử tự động giúp bắt lỗi hồi quy trước khi đến tay người dùng.'],
    ['unit test','/ˈjuːnɪt test/','kiểm thử đơn vị (từng hàm / mô-đun nhỏ)','Write unit tests for the scoring logic before touching the UI layer.','Hãy viết kiểm thử đơn vị cho logic tính điểm trước khi đụng vào tầng giao diện.'],
    ['integration test','/ˌɪntɪˈɡreɪʃən test/','kiểm thử tích hợp giữa nhiều thành phần','Integration tests verify that the API layer communicates properly with Postgres.','Kiểm thử tích hợp xác nhận tầng API giao tiếp đúng với Postgres.'],
    ['flaky test','/ˈfleɪki test/','bài test chập chờn (lúc pass lúc fail)','We fixed the flaky test by waiting for network idle instead of a fixed sleep.','Chúng tôi sửa bài test chập chờn bằng cách chờ mạng ổn định thay vì đặt sleep cứng.'],
    ['stack trace','/stæk treɪs/','dấu vết ngăn xếp gọi hàm khi xảy ra lỗi','Share the full stack trace so we can see which line threw the exception.','Hãy gửi toàn bộ stack trace để chúng tôi thấy dòng nào ném ra ngoại lệ.'],
    ['breakpoint','/ˈbreɪkpɔɪnt/','điểm dừng khi gỡ lỗi từng bước','Set a breakpoint inside the reducer to inspect the incoming payload.','Đặt một điểm dừng trong hàm reducer để kiểm tra payload đi vào.'],
    ['memory leak','/ˈmeməri liːk/','rò rỉ bộ nhớ (không giải phóng được)','Unclosed audio object URLs caused a gradual memory leak on mobile.','Các URL đối tượng âm thanh không được thu hồi đã gây rò rỉ bộ nhớ dần trên di động.'],
    ['race condition','/reɪs kənˈdɪʃən/','lỗi tranh chấp thứ tự thực thi bất đồng bộ','Loading two dependent scripts asynchronously caused a race condition on reload.','Tải bất đồng bộ hai script phụ thuộc nhau đã gây lỗi tranh chấp thứ tự khi tải lại trang.'],
    ['mocking','/ˈmɒkɪŋ/','giả lập phụ thuộc ngoài khi viết test','Mocking the external payment gateway keeps our CI suite fast and deterministic.','Giả lập cổng thanh toán bên ngoài giúp bộ test CI chạy nhanh và ổn định.'],
    ['code coverage','/koʊd ˈkʌvərɪdʒ/','độ phủ kiểm thử của mã nguồn','Aim for meaningful assertions rather than chasing 100% code coverage blindly.','Hãy hướng tới các kiểm tra có ý nghĩa thay vì chạy theo 100% độ phủ một cách máy móc.'],
    ['root cause','/ruːt kɔːz/','nguyên nhân gốc rễ của sự cố','A quick restart hid the symptom, but we still need to find the root cause.','Khởi động lại nhanh chỉ che đi triệu chứng, chúng ta vẫn cần tìm nguyên nhân gốc rễ.'],
    ['reproduce','/ˌriːprəˈduːs/','tái hiện lại lỗi để kiểm chứng','Include exact steps to reproduce the bug when filing an issue ticket.','Hãy ghi rõ các bước tái hiện lỗi khi tạo phiếu báo lỗi.'],
    ['end-to-end test','/end tuː end test/','kiểm thử đầu cuối mô phỏng thao tác người dùng thật','Playwright runs our end-to-end tests across mobile and desktop viewports.','Playwright chạy các bài test đầu cuối trên cả khung nhìn di động lẫn máy tính.'],
    ['smoke test','/smoʊk test/','kiểm thử nhanh các luồng sống còn sau khi deploy','Run a five-minute smoke test right after deploying to verify login and search.','Chạy bài smoke test 5 phút ngay sau khi deploy để xác nhận đăng nhập và tìm kiếm.'],
    ['load testing','/loʊd ˈtestɪŋ/','kiểm thử chịu tải với lượng truy cập lớn','Load testing revealed that our database saturates at 3,000 requests per second.','Kiểm thử tải cho thấy CSDL chạm ngưỡng ở 3.000 yêu cầu mỗi giây.'],
    ['assertion','/əˈsɜːrʃən/','lệnh khẳng định kết quả mong đợi trong test','Every test case should have a clear assertion instead of just logging output.','Mỗi kịch bản test cần có lệnh assertion rõ ràng thay vì chỉ in log.'],
    ['hot reload','/hɒt ˌriːˈloʊd/','tải lại thay đổi mã tức thì không mất trạng thái','Hot reload lets frontend developers tweak styles without refreshing the page.','Hot reload giúp lập trình viên frontend chỉnh giao diện mà không cần tải lại trang.'],
    ['profiling','/ˈproʊfaɪlɪŋ/','đo đạc hiệu năng CPU/RAM để tìm đoạn mã chậm','CPU profiling showed that the regex parser was taking 60% of render time.','Đo hiệu năng CPU cho thấy bộ phân tích regex chiếm tới 60% thời gian dựng trang.']
   ]
  },
  {
   title:'IT · Bảo mật & Xác thực (Security)',
   desc:'An toàn ứng dụng web, mã hóa và phân quyền',
   words:[
    ['authentication','/ɔːˌθentɪˈkeɪʃən/','xác thực danh tính người dùng (AuthN)','Multi-factor authentication adds a strong second layer beyond passwords.','Xác thực đa yếu tố bổ sung lớp bảo vệ vững chắc ngoài mật khẩu.'],
    ['authorization','/ˌɔːθəraɪˈzeɪʃən/','phân quyền truy cập tài nguyên (AuthZ)','Check authorization on every server route, never trust client-side checks alone.','Luôn kiểm tra phân quyền ở mọi route phía máy chủ, đừng chỉ tin kiểm tra ở trình duyệt.'],
    ['encryption','/ɪnˈkrɪpʃən/','mã hóa dữ liệu (có thể giải mã bằng khóa)','All backups are protected with end-to-end encryption in transit and at rest.','Mọi bản sao lưu được bảo vệ bằng mã hóa đầu cuối khi truyền tải và khi lưu trữ.'],
    ['hashing','/ˈhæʃɪŋ/','băm mật khẩu một chiều (không đảo ngược)','Store user passwords using slow salted hashing like bcrypt or Argon2.','Lưu mật khẩu người dùng bằng hàm băm có muối chậm như bcrypt hoặc Argon2.'],
    ['vulnerability','/ˌvʌlnərəˈbɪləti/','lỗ hổng bảo mật','Run dependency audits weekly to patch known security vulnerabilities early.','Chạy rà soát thư viện hàng tuần để vá sớm các lỗ hổng bảo mật đã biết.'],
    ['cross-site scripting','/krɒs saɪt ˈskrɪptɪŋ/','lỗ hổng chèn mã JS độc hại (XSS)','Escaping user input before rendering HTML prevents cross-site scripting.','Escape dữ liệu người dùng trước khi dựng HTML giúp ngăn chặn tấn công XSS.'],
    ['SQL injection','/ˌeskjuːˈel ɪnˈdʒekʃən/','tấn công chèn câu lệnh SQL độc hại','Always use parameterized queries to eliminate SQL injection risks.','Luôn dùng truy vấn có tham số để loại bỏ hoàn toàn nguy cơ SQL injection.'],
    ['token expiration','/ˈtoʊkən ˌekspəˈreɪʃən/','thời hạn hết hiệu lực của mã phiên (JWT)','Short token expiration limits the impact if an access token is leaked.','Thời hạn token ngắn giúp hạn chế thiệt hại nếu mã truy cập bị lộ.'],
    ['least privilege','/liːst ˈprɪvəlɪdʒ/','nguyên tắc cấp quyền tối thiểu cần thiết','Follow the principle of least privilege when configuring CI workflow tokens.','Tuân thủ nguyên tắc quyền tối thiểu khi cấu hình token cho workflow CI.'],
    ['zero-trust','/ˈzɪəroʊ trʌst/','kiến trúc bảo mật không mặc định tin cậy','Under a zero-trust model, every internal service call must still be verified.','Theo mô hình zero-trust, mọi lời gọi giữa các service nội bộ vẫn phải được xác thực.'],
    ['audit log','/ˈɔːdɪt lɒɡ/','nhật ký kiểm toán truy cập & thay đổi','Every admin permission change is recorded in an immutable audit log.','Mọi thay đổi quyền quản trị đều được ghi vào nhật ký kiểm toán bất biến.'],
    ['sanitization','/ˌsænɪtaɪˈzeɪʃən/','làm sạch dữ liệu đầu vào trước khi xử lý','Strict input sanitization protects both the database and downstream clients.','Làm sạch đầu vào nghiêm ngặt giúp bảo vệ cả cơ sở dữ liệu lẫn máy khách phía sau.'],
    ['OAuth','/ˈoʊɔːθ/','giao thức ủy quyền đăng nhập bên thứ ba','OAuth lets users sign in with Google without sharing their password with us.','OAuth cho phép người dùng đăng nhập bằng Google mà không cần đưa mật khẩu cho chúng tôi.'],
    ['CORS','/kɔːrz/','chính sách chia sẻ tài nguyên khác nguồn gốc','Configure CORS headers to allow requests only from your trusted web domain.','Cấu hình header CORS chỉ cho phép yêu cầu từ tên miền web đáng tin cậy của bạn.'],
    ['CSRF','/ˌsiːesɑːrˈef/','tấn công giả mạo yêu cầu liên trang','SameSite cookies and anti-CSRF tokens protect form submissions from hijackers.','Cookie SameSite và token chống CSRF bảo vệ biểu mẫu khỏi bị giả mạo gửi lệnh.'],
    ['secret rotation','/ˈsiːkrət roʊˈteɪʃən/','xoay vòng thay mới khóa bí mật định kỳ','Automate secret rotation every ninety days to reduce exposure from old keys.','Tự động xoay vòng khóa bí mật mỗi 90 ngày để giảm rủi ro từ khóa cũ.'],
    ['penetration testing','/ˌpenɪˈtreɪʃən ˈtestɪŋ/','kiểm thử xâm nhập tìm điểm yếu bảo mật','We schedule annual penetration testing before renewing our enterprise contracts.','Chúng tôi lên lịch kiểm thử xâm nhập hằng năm trước khi gia hạn hợp đồng doanh nghiệp.'],
    ['rate-limit bypass','/reɪt ˈlɪmɪt ˈbaɪpæs/','lỗ hổng vượt qua giới hạn tần suất','Keying rate limits by user ID as well as IP blocks simple rate-limit bypasses.','Giới hạn tần suất theo cả ID người dùng và IP giúp chặn các cách vượt giới hạn đơn giản.']
   ]
  },
  {
   title:'IT · AI, Dữ liệu & Hệ thống phân tán',
   desc:'Mô hình ngôn ngữ, pipeline dữ liệu và hiệu năng quy mô lớn',
   words:[
    ['inference','/ˈɪnfərəns/','suy luận / chạy dự đoán của mô hình AI','Quantizing the model reduced inference latency by nearly forty percent.','Lượng tử hóa mô hình đã giảm độ trễ suy luận xuống gần 40%.'],
    ['fine-tuning','/faɪn ˈtjuːnɪŋ/','tinh chỉnh mô hình AI trên dữ liệu riêng','Fine-tuning on domain examples improved accuracy on Vietnamese technical terms.','Tinh chỉnh trên dữ liệu chuyên ngành đã cải thiện độ chính xác với thuật ngữ kỹ thuật tiếng Việt.'],
    ['embedding','/ɪmˈbedɪŋ/','vector biểu diễn ngữ nghĩa của văn bản','We store document embeddings in a vector index for semantic search.','Chúng tôi lưu vector biểu diễn tài liệu trong chỉ mục vector để tìm kiếm theo ngữ nghĩa.'],
    ['hallucination','/həˌluːsɪˈneɪʃən/','ảo giác (AI tự bịa thông tin sai sự thật)','Grounding answers in retrieved documents sharply reduces AI hallucinations.','Bám sát tài liệu truy xuất được giúp giảm mạnh tình trạng ảo giác của AI.'],
    ['prompt engineering','/prɒmpt ˌendʒɪˈnɪərɪŋ/','kỹ thuật thiết kế câu lệnh cho AI','Clear examples in prompt engineering produce much more consistent JSON output.','Đưa ví dụ rõ ràng trong thiết kế prompt giúp đầu ra JSON ổn định hơn nhiều.'],
    ['data pipeline','/ˈdeɪtə ˈpaɪplaɪn/','luồng thu thập, biến đổi và nạp dữ liệu','The nightly data pipeline aggregates learning streaks into summary tables.','Luồng dữ liệu chạy hằng đêm tổng hợp chuỗi ngày học vào các bảng tóm tắt.'],
    ['bottleneck','/ˈbɒtəlnek/','nút cổ chai làm chậm toàn bộ hệ thống','Profiling showed that synchronous JSON parsing was the main CPU bottleneck.','Đo hiệu năng cho thấy việc phân tích JSON đồng bộ là nút cổ chai CPU chính.'],
    ['eventual consistency','/ɪˈventʃuəl kənˈsɪstənsi/','tính nhất quán cuối cùng trên hệ thống phân tán','Read replicas use eventual consistency, so updates appear within a second.','Các bản sao chỉ đọc dùng tính nhất quán cuối cùng nên cập nhật hiện sau khoảng một giây.'],
    ['message queue','/ˈmesɪdʒ kjuː/','hàng đợi thông điệp xử lý bất đồng bộ','Offload email notifications to a message queue so checkout responds instantly.','Đẩy thông báo email sang hàng đợi thông điệp để bước thanh toán phản hồi tức thì.'],
    ['fault tolerance','/fɔːlt ˈtɒlərəns/','khả năng chịu lỗi khi một nút gặp sự cố','Multi-region replication improves fault tolerance during cloud outages.','Nhân bản đa vùng giúp tăng khả năng chịu lỗi khi một cụm đám mây gặp sự cố.'],
    ['telemetry','/təˈlemətri/','dữ liệu đo lường gửi tự động từ hệ thống','Client telemetry revealed that 65% of learners study on mobile devices.','Dữ liệu đo lường cho thấy 65% người học sử dụng trên thiết bị di động.'],
    ['benchmark','/ˈbentʃmɑːrk/','chuẩn đo lường / bài test so sánh hiệu năng','Run the benchmark before and after optimization to prove the speedup.','Hãy chạy bài đo hiệu năng trước và sau khi tối ưu để chứng minh mức cải thiện tốc độ.'],
    ['tokenization','/ˌtoʊkənaɪˈzeɪʃən/','tách văn bản thành các đơn vị token cho mô hình AI','Vietnamese text often uses more tokens per sentence depending on tokenization.','Tiếng Việt thường tốn nhiều token mỗi câu hơn tùy vào bộ tách token.'],
    ['RAG','/ræɡ/','tạo sinh tăng cường truy xuất (Retrieval-Augmented Generation)','RAG lets the assistant answer questions using our latest internal docs.','RAG cho phép trợ lý trả lời dựa trên tài liệu nội bộ mới nhất của chúng tôi.'],
    ['context window','/ˈkɒntekst ˈwɪndoʊ/','cửa sổ ngữ cảnh (giới hạn đầu vào của LLM)','A larger context window allows the model to analyze an entire codebase at once.','Cửa sổ ngữ cảnh lớn hơn giúp mô hình phân tích cả mã nguồn cùng lúc.'],
    ['data warehouse','/ˈdeɪtə ˈweəhaʊs/','kho dữ liệu phân tích tập trung','Analysts query the data warehouse instead of running heavy reports on production.','Chuyên viên phân tích truy vấn trên kho dữ liệu thay vì chạy báo cáo nặng lên máy chủ thật.'],
    ['stream processing','/striːm ˈprɒsesɪŋ/','xử lý luồng dữ liệu liên tục theo thời gian thực','Stream processing detects fraudulent card transactions within milliseconds.','Xử lý luồng thời gian thực phát hiện giao dịch thẻ gian lận chỉ trong vài mili-giây.'],
    ['circuit breaker','/ˈsɜːrkɪt ˈbreɪkər/','cơ chế cầu dao ngắt tạm khi dịch vụ phụ thuộc lỗi','A circuit breaker stops cascading failures when a third-party API goes down.','Cơ chế cầu dao chặn lỗi lan truyền dây chuyền khi một API bên thứ ba bị sập.']
   ]
  },
  {
   title:'IT · Mạng máy tính & Giao thức (Network)',
   desc:'HTTP, DNS, TLS, CDN và chẩn đoán kết nối mạng',
   words:[
    ['DNS','/ˌdiːenˈes/','hệ thống phân giải tên miền sang địa chỉ IP','After updating DNS records, allow a few minutes for global propagation.','Sau khi cập nhật bản ghi DNS, hãy chờ vài phút để hệ thống lan truyền toàn cầu.'],
    ['TLS / SSL','/ˌtiːelˈes/','giao thức mã hóa kết nối HTTPS an toàn','Renew the TLS certificate automatically so users never see browser warnings.','Tự động gia hạn chứng chỉ TLS để người dùng không bao giờ gặp cảnh báo trình duyệt.'],
    ['HTTP status code','/ˌeɪtʃtiːtiːˈpiː ˈsteɪtəs koʊd/','mã trạng thái phản hồi HTTP (200, 404, 500…)','Return a 429 HTTP status code whenever a client exceeds the rate limit.','Trả về mã trạng thái HTTP 429 bất cứ khi nào máy khách vượt giới hạn tần suất.'],
    ['WebSocket','/ˈwebsɒkɪt/','kết nối hai chiều liên tục giữa client và server','We use WebSockets to push live chat messages without polling every second.','Chúng tôi dùng WebSocket để đẩy tin nhắn trực tiếp mà không cần gọi kiểm tra mỗi giây.'],
    ['gRPC','/ˌdʒiːɑːrpiːˈsiː/','giao thức gọi thủ tục từ xa hiệu năng cao dùng Protobuf','Internal microservices talk over gRPC for lower overhead than REST JSON.','Các microservice nội bộ giao tiếp qua gRPC để nhẹ hơn so với REST JSON.'],
    ['CDN','/ˌsiːdiːˈen/','mạng phân phối nội dung đặt gần người dùng','Serving images through a CDN reduced bandwidth costs on our origin server.','Phục vụ ảnh qua CDN đã giảm chi phí băng thông trên máy chủ gốc.'],
    ['firewall','/ˈfaɪərwɔːl/','tường lửa lọc lưu lượng mạng ra vào','The cloud firewall blocks all inbound SSH ports except from the office VPN.','Tường lửa đám mây chặn mọi cổng SSH vào trừ kết nối từ VPN văn phòng.'],
    ['subnet','/ˈsʌbnet/','mạng con phân tách dải địa chỉ IP nội bộ','Keep databases inside a private subnet with no direct internet access.','Đặt cơ sở dữ liệu trong mạng con riêng tư không có truy cập internet trực tiếp.'],
    ['bandwidth','/ˈbændwɪdθ/','băng thông truyền tải dữ liệu tối đa','Compressing audio files saves mobile bandwidth for learners on 4G.','Nén tệp âm thanh giúp tiết kiệm băng thông di động cho người học dùng 4G.'],
    ['packet loss','/ˈpækɪt lɒs/','mất gói tin trên đường truyền mạng','High packet loss causes robotic voices and freezes during video calls.','Tỷ lệ mất gói tin cao khiến giọng bị giật méo và đứng hình khi gọi video.'],
    ['TCP handshake','/ˌtiːsiːˈpiː ˈhændʃeɪk/','bắt tay 3 bước thiết lập kết nối TCP tin cậy','Reusing HTTP keep-alive connections avoids repeating the TCP handshake.','Tái sử dụng kết nối HTTP keep-alive giúp tránh lặp lại bước bắt tay TCP.'],
    ['port forwarding','/pɔːrt ˈfɔːrwərdɪŋ/','chuyển tiếp cổng mạng để truy cập dịch vụ cục bộ','Use SSH port forwarding to inspect the staging dashboard securely.','Dùng chuyển tiếp cổng SSH để xem bảng điều khiển staging một cách an toàn.'],
    ['proxy server','/ˈprɒksi ˈsɜːrvər/','máy chủ ủy nhiệm chuyển tiếp yêu cầu mạng','Corporate networks often route outbound web traffic through a proxy server.','Mạng doanh nghiệp thường điều hướng lưu lượng web đi ra qua một proxy server.'],
    ['VPN tunnel','/ˌviːpiːˈen ˈtʌnəl/','đường hầm mạng riêng ảo mã hóa kết nối','Connect to the VPN tunnel before accessing internal admin tools remotely.','Kết nối vào đường hầm VPN trước khi truy cập công cụ quản trị nội bộ từ xa.'],
    ['TTL','/ˌtiːtiːˈel/','thời gian sống của bản ghi cache / DNS (Time to Live)','Set a shorter cache TTL before launching a major homepage redesign.','Đặt TTL bộ nhớ đệm ngắn hơn trước khi ra mắt bản thiết kế lại trang chủ.'],
    ['DNS propagation','/ˌdiːenˈes ˌprɒpəˈɡeɪʃən/','quá trình cập nhật tên miền lan tỏa các máy chủ','DNS propagation usually finishes within an hour if the old TTL was low.','Quá trình cập nhật DNS thường hoàn tất trong một giờ nếu TTL cũ được đặt thấp.'],
    ['timeout','/ˈtaɪmaʊt/','hết thời gian chờ phản hồi kết nối','Always configure a sensible request timeout so workers never hang forever.','Luôn cấu hình thời gian chờ hợp lý để tiến trình không bị treo vĩnh viễn.'],
    ['webhook retry','/ˈwebhʊk ˈriːtraɪ/','cơ chế thử gửi lại webhook khi đích tạm lỗi','Use exponential backoff for webhook retries when a partner server is busy.','Dùng giãn cách lũy tiến khi thử lại webhook lúc máy chủ đối tác đang bận.']
   ]
  },
  {
   title:'IT · Mobile & Đa nền tảng (iOS/Android)',
   desc:'Phát triển ứng dụng di động, hiệu năng và phát hành store',
   words:[
    ['push notification','/pʊʃ ˌnoʊtɪfɪˈkeɪʃən/','thông báo đẩy gửi tới điện thoại','Daily push notifications remind learners when their FSRS cards are due.','Thông báo đẩy hằng ngày nhắc người học khi có thẻ FSRS đến hạn ôn.'],
    ['deep linking','/diːp ˈlɪŋkɪŋ/','liên kết mở thẳng màn hình cụ thể bên trong app','Deep linking opens the exact vocabulary lesson when a user taps a shared URL.','Deep linking mở thẳng đúng bài từ vựng khi người dùng chạm vào đường dẫn được chia sẻ.'],
    ['offline-first','/ˈɒflaɪn fɜːrst/','thiết kế ưu tiên hoạt động mượt ngay cả khi mất mạng','An offline-first app saves study progress locally and syncs whenever online.','Ứng dụng ưu tiên ngoại tuyến lưu tiến độ trên máy và đồng bộ khi có mạng lại.'],
    ['background sync','/ˈbækɡraʊnd sɪŋk/','đồng bộ dữ liệu chạy ngầm','Background sync uploads queued quiz results once the phone regains signal.','Đồng bộ ngầm tải lên các kết quả bài làm đã xếp hàng khi điện thoại có sóng lại.'],
    ['biometric auth','/ˌbaɪoʊˈmetrɪk ɔːθ/','xác thực sinh trắc học (Face ID / vân tay)','Biometric auth lets users unlock the banking app in less than a second.','Xác thực sinh trắc học cho phép mở khóa ứng dụng ngân hàng chưa tới một giây.'],
    ['cold start','/koʊld stɑːrt/','khởi động nguội ứng dụng từ trạng thái tắt hẳn','Trimming startup SDKs cut our Android cold start time from 3s to 1.2s.','Cắt bớt SDK lúc khởi động đã giảm thời gian mở nguội trên Android từ 3 giây xuống 1,2 giây.'],
    ['safe area','/seɪf ˈeəriə/','vùng hiển thị an toàn tránh tai thỏ / thanh điều hướng','Add safe area bottom padding so buttons never sit behind the iOS home bar.','Thêm đệm safe area phía dưới để nút bấm không bị thanh home iOS che khuất.'],
    ['over-the-air update','/ˌoʊvər ði eər ˈʌpdeɪt/','cập nhật mã JS/tài nguyên trực tiếp không qua store (OTA)','Over-the-air updates let us ship small copy fixes without waiting for store review.','Cập nhật OTA cho phép sửa chữ nhỏ ngay mà không cần chờ duyệt lại trên store.'],
    ['crash reporting','/kræʃ rɪˈpɔːrtɪŋ/','báo cáo tự động khi ứng dụng bị văng','Crash reporting pinpointed a null pointer bug affecting Android 13 tablets.','Báo cáo văng app đã chỉ đích danh lỗi con trỏ null trên máy tính bảng Android 13.'],
    ['memory footprint','/ˈmeməri ˈfʊtprɪnt/','mức chiếm dụng RAM của ứng dụng','Downscaling large thumbnails lowered the app’s memory footprint dramatically.','Thu nhỏ ảnh đại diện đã giảm mạnh mức chiếm dụng RAM của ứng dụng.'],
    ['battery drain','/ˈbætəri dreɪn/','mức hao pin do tác vụ chạy nền / GPS','Avoid continuous GPS polling in the background to prevent heavy battery drain.','Tránh gọi định vị GPS liên tục chạy nền để không gây hao pin nặng.'],
    ['native module','/ˈneɪtɪv ˈmɒdʒuːl/','mô-đun viết bằng mã gốc Swift/Kotlin','We wrote a small native module to access low-latency Bluetooth audio controls.','Chúng tôi viết một mô-đun native nhỏ để điều khiển âm thanh Bluetooth độ trễ thấp.'],
    ['permission prompt','/pərˈmɪʃən prɒmpt/','hộp thoại xin quyền (micro, camera, thông báo)','Explain why the app needs the microphone before showing the permission prompt.','Hãy giải thích lý do cần micro trước khi bật hộp thoại xin quyền hệ thống.'],
    ['app store review','/æp stɔːr rɪˈvjuː/','quy trình kiểm duyệt ứng dụng của Apple / Google','Include a demo account so app store review can test protected screens smoothly.','Đính kèm tài khoản dùng thử để đội duyệt ứng dụng kiểm tra các màn hình dễ dàng.'],
    ['gesture handler','/ˈdʒestʃər ˈhændlər/','bộ xử lý thao tác chạm, vuốt, phóng to','A smooth gesture handler makes swiping flashcards feel snappy at 60 fps.','Bộ xử lý cử chỉ mượt mà giúp thao tác vuốt thẻ ghi nhớ nhạy ở 60 khung hình/giây.'],
    ['screen density','/skriːn ˈdensəti/','mật độ điểm ảnh màn hình (1x, 2x, 3x / dpi)','Export icons as SVG or 3x PNG so they look sharp on every screen density.','Xuất biểu tượng dạng SVG hoặc PNG 3x để sắc nét trên mọi mật độ màn hình.'],
    ['touch target','/tʌtʃ ˈtɑːrɡɪt/','vùng chạm tối thiểu cho ngón tay (≥ 44px)','Keep every mobile button at least 44 pixels tall for comfortable touch targets.','Giữ mọi nút trên di động cao ít nhất 44px để bấm bằng ngón tay thật thoải mái.'],
    ['local storage','/ˈloʊkəl ˈstɔːrɪdʒ/','bộ nhớ lưu trữ cục bộ trên thiết bị','Use IndexedDB alongside local storage when saving larger audio recordings.','Dùng IndexedDB cùng với local storage khi cần lưu các tệp ghi âm dung lượng lớn.']
   ]
  },
  {
   title:'IT · Phỏng vấn kỹ thuật & System Design',
   desc:'Thuật toán, độ phức tạp và thiết kế hệ thống quy mô lớn',
   words:[
    ['time complexity','/taɪm kəmˈpleksəti/','độ phức tạp thời gian của thuật toán','Switching from a nested loop to a hash map lowered time complexity to O(n).','Đổi từ vòng lặp lồng sang bảng băm đã hạ độ phức tạp thời gian xuống O(n).'],
    ['space complexity','/speɪs kəmˈpleksəti/','độ phức tạp bộ nhớ (RAM tiêu thụ)','An in-place sort keeps space complexity at O(1) without extra arrays.','Thuật toán sắp xếp tại chỗ giữ độ phức tạp bộ nhớ ở mức O(1) không cần mảng phụ.'],
    ['hash table','/hæʃ ˈteɪbəl/','bảng băm cho tra cứu trung bình O(1)','A hash table gives constant-time lookup when checking duplicate word keys.','Bảng băm cho tốc độ tra cứu hằng số khi kiểm tra trùng khóa từ vựng.'],
    ['binary search','/ˈbaɪnəri sɜːrtʃ/','tìm kiếm nhị phân trên dữ liệu đã sắp xếp','Binary search finds a timestamp in a million sorted logs in twenty steps.','Tìm kiếm nhị phân tìm một mốc thời gian trong một triệu dòng log chỉ sau 20 bước.'],
    ['sliding window','/ˈslaɪdɪŋ ˈwɪndoʊ/','kỹ thuật cửa sổ trượt trên mảng / chuỗi','Use a sliding window to track the longest streak within any 7-day period.','Dùng kỹ thuật cửa sổ trượt để tính chuỗi dài nhất trong bất kỳ giai đoạn 7 ngày nào.'],
    ['dynamic programming','/daɪˈnæmɪk ˈprɒɡræmɪŋ/','quy hoạch động (chia nhỏ & lưu bài toán con)','Dynamic programming solves overlapping subproblems without recomputing them.','Quy hoạch động giải các bài toán con gối nhau mà không cần tính lại nhiều lần.'],
    ['trade-off','/ˈtreɪd ɒf/','sự đánh đổi kỹ thuật giữa hai mục tiêu','Caching improves read speed at the trade-off of handling stale data.','Dùng cache giúp tăng tốc đọc nhưng đánh đổi bằng việc phải xử lý dữ liệu cũ.'],
    ['horizontal scaling','/ˌhɒrɪˈzɒntəl ˈskeɪlɪŋ/','mở rộng ngang (thêm nhiều máy chủ song song)','Stateless API servers make horizontal scaling straightforward under high traffic.','Máy chủ API không lưu trạng thái giúp mở rộng ngang rất dễ khi lưu lượng tăng cao.'],
    ['vertical scaling','/ˈvɜːrtɪkəl ˈskeɪlɪŋ/','mở rộng dọc (nâng cấp CPU/RAM máy hiện tại)','Vertical scaling is fast to apply, but eventually hits hardware limits.','Mở rộng dọc triển khai nhanh nhưng cuối cùng sẽ chạm giới hạn phần cứng.'],
    ['single point of failure','/ˈsɪŋɡəl pɔɪnt əv ˈfeɪljər/','điểm lỗi đơn lẻ làm sập toàn hệ thống (SPOF)','Add a standby replica so the primary database is not a single point of failure.','Thêm bản sao dự phòng để cơ sở dữ liệu chính không phải là điểm lỗi đơn lẻ.'],
    ['CAP theorem','/kæp ˈθɪərəm/','định lý CAP (Nhất quán, Sẵn sàng, Chịu phân vùng)','Under a network partition, the CAP theorem forces a choice between consistency and availability.','Khi mạng bị chia cắt, định lý CAP buộc chọn giữa tính nhất quán hoặc tính sẵn sàng.'],
    ['consistent hashing','/kənˈsɪstənt ˈhæʃɪŋ/','băm nhất quán giảm di chuyển khóa khi thêm/bớt node','Consistent hashing minimizes cache misses whenever a Redis node is added.','Băm nhất quán giảm thiểu hụt cache mỗi khi thêm một nút Redis mới.'],
    ['backpressure','/ˈbækpreʃər/','áp suất ngược điều tiết tốc độ nguồn gửi khi đích quá tải','Apply backpressure so slow consumers don’t run out of memory from queued events.','Áp dụng áp suất ngược để bên nhận chậm không bị tràn RAM vì hàng đợi sự kiện.'],
    ['SLA','/ˌeselˈeɪ/','cam kết chất lượng dịch vụ (ví dụ uptime 99.9%)','Our enterprise SLA guarantees 99.95% uptime and 1-hour incident response.','Cam kết SLA doanh nghiệp đảm bảo thời gian hoạt động 99,95% và phản hồi sự cố trong 1 giờ.'],
    ['read replica','/riːd ˈreplɪkə/','bản sao cơ sở dữ liệu chuyên phục vụ truy vấn đọc','Route analytics dashboards to a read replica to protect checkout performance.','Chuyển bảng thống kê sang read replica để bảo vệ hiệu năng luồng thanh toán.'],
    ['write-through cache','/raɪt θruː kæʃ/','cơ chế ghi đồng thời vào cả cache và database','A write-through cache keeps cached values fresh at the cost of slightly slower writes.','Write-through cache giữ dữ liệu đệm luôn mới nhưng đánh đổi tốc độ ghi chậm hơn chút.'],
    ['distributed lock','/dɪˈstrɪbjuːtɪd lɒk/','khóa phân tán ngăn hai máy chủ chạy cùng tác vụ','Acquire a Redis distributed lock so only one worker runs the nightly billing job.','Lấy khóa phân tán trên Redis để chỉ một worker chạy tác vụ tính cước hằng đêm.'],
    ['capacity planning','/kəˈpæsəti ˈplænɪŋ/','hoạch định năng lực hạ tầng theo tăng trưởng','Capacity planning estimates storage and QPS needs before peak exam season.','Hoạch định năng lực ước tính nhu cầu lưu trữ và QPS trước mùa cao điểm thi cử.']
   ]
  },
  {
   title:'IT · Giao tiếp Công sở & Sản phẩm',
   desc:'Họp sản phẩm, báo cáo tiến độ và xử lý sự cố với nhóm',
   words:[
    ['stakeholder','/ˈsteɪkhoʊldər/','các bên liên quan (PM, khách hàng, lãnh đạo)','Share the revised launch date with all stakeholders before Friday.','Hãy chia sẻ ngày ra mắt mới với tất cả các bên liên quan trước thứ Sáu.'],
    ['roadmap','/ˈroʊdmæp/','lộ trình phát triển sản phẩm theo quý/năm','Offline speaking recordings are at the top of our Q2 product roadmap.','Tính năng lưu ghi âm Speaking ngoại tuyến đứng đầu lộ trình sản phẩm quý 2.'],
    ['MVP','/ˌemviːˈpiː/','sản phẩm khả dụng tối thiểu (Minimum Viable Product)','Ship a focused MVP first, then iterate based on real learner feedback.','Ra mắt một bản MVP tập trung trước, sau đó cải tiến theo phản hồi người học thật.'],
    ['scope creep','/skoʊp kriːp/','phình to phạm vi yêu cầu làm trễ tiến độ','Adding three unscheduled screens mid-sprint caused serious scope creep.','Thêm ba màn hình ngoài kế hoạch giữa sprint đã gây phình phạm vi nghiêm trọng.'],
    ['deliverable','/dɪˈlɪvərəbəl/','đầu ra / sản phẩm bàn giao cụ thể','The main deliverable for this milestone is a working offline PWA bundle.','Sản phẩm bàn giao chính của cột mốc này là gói PWA hoạt động ngoại tuyến hoàn chỉnh.'],
    ['milestone','/ˈmaɪlstoʊn/','cột mốc quan trọng của dự án','Reaching 100% green CI tests was a major milestone for the team.','Đạt 100% bài test CI xanh là một cột mốc lớn của cả nhóm.'],
    ['handoff','/ˈhændɒf/','bàn giao giữa thiết kế – lập trình – QA','A clear Figma handoff with spacing tokens saves hours of back-and-forth.','Bàn giao Figma rõ ràng kèm thông số khoảng cách giúp tiết kiệm nhiều giờ hỏi lại.'],
    ['onboarding','/ˈɒnbɔːrdɪŋ/','quy trình làm quen cho thành viên / người dùng mới','A three-step onboarding wizard helps new learners pick the right course fast.','Hướng dẫn 3 bước ban đầu giúp người học mới chọn đúng khóa học nhanh chóng.'],
    ['documentation','/ˌdɒkjʊmenˈteɪʃən/','tài liệu hướng dẫn kỹ thuật & vận hành','Keep setup documentation up to date so new engineers can run tests in ten minutes.','Giữ tài liệu cài đặt luôn mới để kỹ sư mới chạy được bài test trong 10 phút.'],
    ['migration guide','/maɪˈɡreɪʃən ɡaɪd/','hướng dẫn nâng cấp từ phiên bản cũ sang mới','Publish a step-by-step migration guide whenever an API introduces breaking changes.','Công bố hướng dẫn nâng cấp từng bước mỗi khi API có thay đổi phá vỡ tương thích.'],
    ['incident response','/ˈɪnsɪdənt rɪˈspɒns/','quy trình ứng phó sự cố sản phẩm','Fast incident response focuses on restoring service first, then investigating root cause.','Ứng phó sự cố nhanh ưu tiên khôi phục dịch vụ trước rồi mới điều tra nguyên nhân gốc.'],
    ['on-call rotation','/ɒn kɔːl roʊˈteɪʃən/','lịch trực sự cố luân phiên của kỹ sư','Engineers take turns on the weekly on-call rotation with clear escalation rules.','Các kỹ sư thay phiên nhau theo lịch trực tuần với quy tắc báo cáo cấp trên rõ ràng.'],
    ['action item','/ˈækʃən ˈaɪtəm/','đầu việc cụ thể cần làm ngay sau cuộc họp','Let’s assign an owner and due date to every action item before ending the call.','Hãy gán người phụ trách và hạn chót cho từng đầu việc trước khi kết thúc cuộc họp.'],
    ['follow-up','/ˈfɒloʊ ʌp/','việc theo dõi tiếp / phản hồi nối tiếp','I’ll send a quick follow-up email summarizing the agreed API changes.','Tôi sẽ gửi email tóm tắt nối tiếp về các thay đổi API đã thống nhất.'],
    ['escalation','/ˌeskəˈleɪʃən/','chuyển cấp xử lý cao hơn khi vượt thẩm quyền','Trigger an immediate escalation if production checkout stays down over five minutes.','Kích hoạt báo cáo vượt cấp ngay nếu cổng thanh toán lỗi quá năm phút.'],
    ['trade-off analysis','/ˈtreɪd ɒf əˈnæləsɪs/','phân tích được – mất giữa các phương án','Include a brief trade-off analysis comparing IndexedDB and localStorage.','Thêm phân tích được – mất ngắn gọn so sánh giữa IndexedDB và localStorage.'],
    ['user feedback','/ˈjuːzər ˈfiːdbæk/','phản hồi thực tế từ người dùng cuối','Early user feedback showed that mobile learners wanted a cleaner navigation bar.','Phản hồi sớm cho thấy người học trên di động muốn thanh điều hướng gọn hơn.'],
    ['workaround','/ˈwɜːrkəraʊnd/','giải pháp tình thế tạm thời trước khi sửa triệt để','Using short sync codes is a reliable workaround when camera scanning is unavailable.','Dùng mã đồng bộ ngắn là giải pháp tạm thời tin cậy khi không quét được bằng camera.']
   ]
  }
 ]

 let _itHydrated=false
 function hydrateItVocab(){
  if(_itHydrated||typeof deck==='undefined'||typeof flashTopics==='undefined')return 0
  _itHydrated=true
  let added=0
  for(const grp of _itVocabTopics){
   const topic={course:1,title:grp.title,en:grp.title,vi:grp.desc,tip:grp.desc,words:[],i:flashTopics.length,t:flashTopics.length,_domain:'it'}
   for(const [en,ipa,vi,example,translation] of grp.words){
    const w={key:deck.length,t:topic.t,topic,en,ipa,vi,example,translation,_domain:'it'}
    deck.push(w);topic.words.push(w);added++
   }
   flashTopics.push(topic)
  }
  if(typeof wordIndex!=='undefined')wordIndex=null
  return added
 }

 function itVocab(tab=0){
  stopAll()
  hydrateItVocab()
  const topics=flashTopics.filter(t=>t._domain==='it')
  tab=Math.max(0,Math.min(topics.length-1,Math.floor(+tab)||0))
  const cur=topics[tab]
  const total=topics.reduce((s,t)=>s+t.words.length,0)
  const tabsHtml=topics.map((t,i)=>`<button type="button" class="${i===tab?'active':''}" onclick="lingoFeatures.itVocab(${i})">${esc(t.title.replace(/^IT · /,''))}</button>`).join('')
  const renderCard=w=>`
   <section class="panel itCard" style="margin:10px 0;padding:14px 16px">
    <div class="row" style="margin:0 0 6px">
     <span><b lang="en" style="font-size:1.08rem">${esc(w.en)}</b> <small style="display:inline;margin-left:6px;color:var(--accent)">${esc(w.ipa||'')}</small></span>
     ${typeof starButton==='function'?starButton(w.key):''}
    </div>
    <p style="margin:4px 0 6px"><b>${esc(w.vi)}</b></p>
    <p lang="en" style="margin:4px 0 2px"><em>${esc(w.example)}</em></p>
    <small style="opacity:.9">→ ${esc(w.translation)}</small>
    <div class="filters" style="margin:8px 0 0">
     <button type="button" onclick="speak('${esc(w.en)}')">🔊 Nghe từ</button>
     <button type="button" onclick="speak('${esc(w.example)}')">▶ Nghe ví dụ</button>
     <button type="button" onclick="lingoFeatures.saveToFsrs('${esc(w.en)}',this)">+ FSRS</button>
    </div>
   </section>
  `
  panelPage('/tu-vung-it','Từ vựng chuyên ngành IT ('+total+' từ)',`
   <p class="small" style="margin:-4px 0 10px">Bộ ${total} thuật ngữ và cụm từ tiếng Anh công nghệ thông tin thực chiến (Lập trình, Backend/API, Frontend, DevOps, Git/Agile, QA, Bảo mật, AI/Data) — tích hợp sẵn vào hệ thống ôn thẻ FSRS.</p>
   <input type="search" id="itSearch" placeholder="Tìm nhanh thuật ngữ IT (vd: refactor, latency, deadlock, XSS, webhook)…" aria-label="Tìm từ vựng IT" oninput="lingoFeatures._itFilter(this.value)">
   <div class="filters" style="margin:12px 0">${tabsHtml}</div>
   <div id="itBody">
    <div class="row" style="margin:6px 0 10px">
     <div><h3 style="margin:0">${esc(cur.title)}</h3><small>${esc(cur.vi)} · ${cur.words.length} từ</small></div>
     <button type="button" class="primary" onclick="beginCards(${cur.t})">Ôn bộ này bằng FSRS ${arrow}</button>
    </div>
    ${cur.words.map(renderCard).join('')}
   </div>
  `)
  state.itTab=tab
 }

 function _itFilter(q){
  const box=el('itBody')
  if(!box)return
  const needle=String(q||'').trim().toLowerCase()
  if(!needle){itVocab(state.itTab||0);return}
  const topics=flashTopics.filter(t=>t._domain==='it')
  const hits=[]
  for(const t of topics){
   for(const w of t.words){
    if([w.en,w.vi,w.example,w.translation,t.title].some(s=>String(s||'').toLowerCase().includes(needle)))hits.push(w)
   }
  }
  if(!hits.length){
   box.innerHTML='<p>Không tìm thấy thuật ngữ IT khớp với “'+esc(q)+'”.</p>'
   return
  }
  box.innerHTML=`<small>Tìm thấy ${hits.length} thuật ngữ phù hợp</small>`+hits.map(w=>`
   <section class="panel itCard" style="margin:10px 0;padding:14px 16px">
    <small style="color:var(--accent)">${esc(w.topic.title)}</small>
    <div class="row" style="margin:2px 0 6px">
     <span><b lang="en" style="font-size:1.08rem">${esc(w.en)}</b> <small style="display:inline;margin-left:6px;color:var(--accent)">${esc(w.ipa||'')}</small></span>
     ${typeof starButton==='function'?starButton(w.key):''}
    </div>
    <p style="margin:4px 0 6px"><b>${esc(w.vi)}</b></p>
    <p lang="en" style="margin:4px 0 2px"><em>${esc(w.example)}</em></p>
    <small style="opacity:.9">→ ${esc(w.translation)}</small>
    <div class="filters" style="margin:8px 0 0">
     <button type="button" onclick="speak('${esc(w.en)}')">🔊 Nghe từ</button>
     <button type="button" onclick="speak('${esc(w.example)}')">▶ Nghe ví dụ</button>
     <button type="button" onclick="lingoFeatures.saveToFsrs('${esc(w.en)}',this)">+ FSRS</button>
    </div>
   </section>
  `).join('')
 }

 if(typeof setTimeout==='function')setTimeout(()=>{hydrateItVocab();hydrateCustomWords()},0)

 return {
  dailySession,_playSessionAudio,_answerSession,_nextSession,
  handsFree,_hfToggle,_hfStep,_hfOpt,
  pronounce,_pronUseCustom,_pronPlay,_pronListen,_pronEval,scorePronunciation,
  analyticsHTML,computeSkills,useStreakFreeze,setWeeklyGoal,drillTopErrors,
  roleplay,_rpPick,_rpToggleTimer,
  quickSync,_copySync,_applySync,encodeSyncPayload,decodeSyncPayload,
  onboarding,onboardingBannerHTML,hubSwitcherHTML,_obPick,_obDone,_obDismiss,
  highlightReading,clearHighlights,
  saveToFsrs,
  examWeaknessHTML,examWeaknessDrill,
  customAudioLab,_caLoadAudio,_caLoadSub,_caParseText,_caRate,_caSetLoop,_caSeek,_caToggleHide,_caCheckDictation,_caSendPron,
  wordSprint,_wsStart,_wsPlay,_wsAnswer,_wsFinish,
  deviceCheck,
  analyzeWriting,renderWritingAnalysis,
  saveCurrentRecording,speakingJournal,_sjDelete,_sjDownload,
  vocabExchange,hydrateCustomWords,parseVocabText,_veExport,_veImportText,_veImportFile,_veClearCustom,
  grammarSheet,_gsFilter,
  hydrateItVocab,itVocab,_itFilter,
  stopAll
 }
})()
