// Personal practice is separate from official mock attempts and lesson scores.
const learning={stars:{},cards:{},errors:{},dict:{},days:{},goal:10,placement:[]}
try{Object.assign(learning,JSON.parse(localStorage.lingoPractice1||'{}'))}catch{}
const dayKey=(offset=0)=>{
 const d=new Date();d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function saveLearning(activity=false){
 if(activity)learning.days[dayKey()]=(learning.days[dayKey()]||0)+1
 try{localStorage.lingoPractice1=JSON.stringify(learning)}
 catch{if(!learning.warned){learning.warned=true;alert('Trình duyệt không lưu được tiến độ. Dữ liệu mới chỉ có trong phiên này.')}}
}
const wordKeys=new Map(topics.map((t,i)=>[t.first,i*8]))
const deck=topics.flatMap((topic,t)=>topic.words.map(([en,vi,s],i)=>({en,vi,example:s.replace('_',en),topic,t,key:t*8+i})))
const due=w=>learning.cards[w.key]?.day<=dayKey()
const clips=study.flatMap((l,i)=>l.audio?l.audio.split('|').map((text,k)=>({l,text,path:'audio/p-'+i+'-'+k+'.mp3',k})):[])
function panelPage(path,title,body){
 page=7;visit('/tu-hoc'+path,title)
 render('<div class="quiz">'+(path?back('show(7)','Góc tự học'):'')+heading(title)+body+'</div>')
}
function daily(){
 const n=learning.days[dayKey()]||0
 let streak=0,start=n?0:1
 while(learning.days[dayKey(-start-streak)])streak++
 return `<section class="panel"><div class="row"><h3>Hôm nay · ${n}/${learning.goal} lượt</h3><label>Mục tiêu <select onchange="learning.goal=+this.value;saveLearning();show(page)">${[5,10,20,30,50].map(g=>'<option '+(g===learning.goal?'selected':'')+'>'+g+'</option>').join('')}</select></label></div>${track(Math.min(4,n*4/learning.goal))}<p>${streak} ngày học liên tiếp · ${deck.filter(due).length} thẻ đến hạn · ${Object.keys(learning.errors).length} câu cần sửa</p><small>Mỗi câu luyện tập, lượt ôn thẻ hoặc đoạn chép đúng được tính một lượt. Thi thử tính riêng.</small></section>`
}
function learnHome(){
 const entries=[['Kiểm tra đầu vào','15 câu ngữ pháp · Gợi ý bài cần học','placement()'],['Thẻ ghi nhớ','5.760 thẻ · 645 chủ đề · Ôn theo lịch','flashHome()'],['Sổ câu sai','Làm lại từng câu chưa nắm vững','mistakes()'],['Nghe chép chính tả','36 đoạn nghe · Chỉnh tốc độ và luyện nói theo','dictHome()'],['Chấm bài AI','Phát âm · IELTS Writing và Speaking','studio()'],['Shadowing','So sánh bản thu và câu mẫu',"lab('shadow')"],['Hội thoại với AI','Luyện nói hoặc viết theo tình huống',"lab('chat')"],['Kiểm tra tổng hợp','Cuối chương và cuối khóa',"lab('tests')"],['Thử thách cùng bạn','Nhiệm vụ và xếp hạng theo nhóm',"lab('friends')"]]
 panelPage('','Góc tự học',hub()+daily()+entries.map(([n,h,f],i)=>`<button class="item" onclick="${f}"><b>0${i+1}</b><span>${n}<small>${h}</small></span>${arrow}</button>`).join(''))
}
function starButton(k){
 return `<button class="link" aria-pressed="${!!learning.stars[k]}" onclick="toggleStar(${k},this)">${learning.stars[k]?'★ Đã lưu':'☆ Lưu từ'}</button>`
}
function toggleStar(k,node){
 if(learning.stars[k])delete learning.stars[k];else learning.stars[k]=true
 saveLearning();node.outerHTML=starButton(k)
}
let flashCourse=0
function flashHome(c=0){
 flashCourse=c
 panelPage('/the-tu/'+slugs[c],'Thẻ ghi nhớ',`<p>Lật thẻ để kiểm tra nghĩa. Từ đã nhớ sẽ trở lại sau 1, 3, 7, 14 rồi 30 ngày. Từ chưa nhớ được đưa về cuối lượt ôn.</p>
 <div class="filters"><button onclick="beginCards('due')">Đến hạn · ${deck.filter(due).length}</button><button onclick="beginCards('saved')">★ Đã lưu · ${Object.keys(learning.stars).length}</button><button onclick="beginCards('new')">10 từ mới</button></div><div id="emptyCards" role="status"></div>
 <div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="flashHome(${i})">${n}</button>`).join('')}</div>`+flashTopics.map((t,k)=>t.course===c?`<button class="item" onclick="beginCards(${k})"><b>✦</b><span>${t.title}${t.i>=60?" · "+safe(t.en.replace("~","___")):""}<small>${deck.filter(w=>w.t===k&&learning.cards[w.key]?.stage>0).length}/${t.words.length} từ đã nhớ</small></span>${arrow}</button>`:'').join(''))
}
let cardQueue=[],cardCount=0
function beginCards(mode){
 const words=deck.filter(w=>mode==='due'?due(w):mode==='new'?w.topic.course===flashCourse&&!learning.cards[w.key]:mode==='saved'?learning.stars[w.key]:w.t===mode)
 if(!words.length){el('emptyCards').textContent='Chưa có thẻ trong nhóm này. Chọn một chủ đề bên dưới để bắt đầu.';return}
 cardQueue=mix(words).slice(0,mode==='new'?10:words.length);cardCount=cardQueue.length
 flash()
}
function flash(){
 const w=cardQueue[0]
 if(!w)return panelPage('/the-tu/xong','Hoàn thành',`<p>Đã lên lịch ôn cho ${cardCount} từ.</p>${btn('Chọn bộ thẻ','flashHome()')}`)
 const next=Math.min(5,(learning.cards[w.key]?.stage||0)+1)
 panelPage('/the-tu/hoc','Ôn thẻ',`<div class="row"><span>${w.topic.title} · Còn ${cardQueue.length} thẻ</span>${starButton(w.key)}</div>
 <button class="panel flip" aria-expanded="false" onclick="const face=el('meaning');face.hidden=!face.hidden;this.setAttribute('aria-expanded',!face.hidden);el('reveal').textContent=face.hidden?'Chạm để lật thẻ':'Chạm để lật lại'"><strong lang="en">${w.en}</strong><small id="reveal">Chạm để lật thẻ</small></button>
 <div class="filters"><button onclick="cardAudio(false)">▶ Nghe từ</button><button onclick="cardAudio(true)">▶ Nghe ví dụ</button></div>
 <section id="meaning" hidden><h3>${w.vi}</h3>${w.photo!=null?picImg(w.photo,w.vi)+w.ipa:""}<blockquote lang="en">${w.example}</blockquote>${w.topic.tip?safe(w.translation):""}<a href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(w.en.replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra phát âm Anh và Mỹ trên Cambridge ↗</a><div class="filters"><button onclick="rateCard(false)">Chưa nhớ</button><button class="active" onclick="rateCard(true)">Đã nhớ · ôn sau ${[0,1,3,7,14,30][next]} ngày</button></div></section>${link('Chọn bộ thẻ','flashHome('+w.topic.course+')')}`)
}
function rateCard(ok){
 const w=cardQueue.shift()
 const stage=ok?Math.min(5,(learning.cards[w.key]?.stage||0)+1):0
 learning.cards[w.key]={stage,day:dayKey([0,1,3,7,14,30][stage])}
 if(w.photo!=null){
  if(ok)picProgress.known[w.photo]=true
  else delete picProgress.known[w.photo]
  picSave()
 }
 if(!ok)cardQueue.push(w)
 saveLearning(true);flash()
}
function logAnswer(n){
 if(restoring)return
 const key=id+'-'+queue[pos]
 if(n)learning.errors[key]={id,q:queue[pos],times:(learning.errors[key]?.times||0)+1}
 else delete learning.errors[key]
 saveLearning(true)
}
function mistakes(){
 const items=Object.values(learning.errors)
 panelPage('/cau-sai','Sổ câu sai',`<p>${items.length?items.length+' câu cần ôn. Trả lời đúng sẽ tự xóa câu khỏi sổ.':'Chưa có câu sai từ các bài luyện mới. Kết quả thi thử xem riêng trong phòng thi.'}</p>`+items.map(r=>{
 const l=lessons[r.id],p=l.q[r.q][0]
 return `<button class="item" onclick="retryError(${r.id},${r.q})"><b>↻</b><span>${p.startsWith('~')?'Nghe · '+l.title:p}<small>${names[l.course]} · ${l.title} · Sai ${r.times} lần</small></span>${arrow}</button>`
 }).join('')+btn('Luyện thêm','show(5)'))
}
function retryError(i,k){page=7;id=i;start([k])}
const diagnostic=lines(`0|My neighbour ___ English every morning.|studies/study/studying|Neighbour là chủ ngữ số ít, study đổi y thành ies.
1|Did the bus ___ on time yesterday?|arrive/arrived/arriving|Did mang dấu hiệu quá khứ, động từ theo sau dùng nguyên mẫu.
3|We waited for ___ hour outside.|an/a/many|Hour có âm đầu là nguyên âm vì h câm.
5|Her birthday is ___ 12 August.|on/in/at|Ngày cụ thể dùng on. Tháng đứng một mình mới dùng in.
7|This puzzle is ___ than the last one.|easier/easiest/easy|Than báo hiệu so sánh hơn. Easy đổi y thành i rồi thêm er.
10|The accountant checked the totals ___.|carefully/careful/care|Bổ nghĩa cho hành động checked cần trạng từ.
11|Each of these offices ___ a printer.|has/have/having|Each là chủ ngữ trung tâm số ít.
12|The keys ___ returned by a visitor yesterday.|were/was/have|Keys số nhiều, hành động bị động đã xảy ra hôm qua.
13|We have known each other ___ 2018.|since/for/during|Since đi với mốc bắt đầu, for đi với khoảng thời gian.
14|The buyer suggested ___ a smaller quantity.|ordering/order/to order|Suggest đi với V-ing khi theo sau trực tiếp là hành động.
22|If we had left earlier, we ___ the ferry.|would have caught/will catch/would catching|Giả định trái quá khứ dùng would have + V3 ở vế kết quả.
23|___ the sharp rise in prices, demand stayed strong.|Despite/Although/Even though|Phía sau là cụm danh từ nên chọn Despite.
24|The river, ___ runs through both towns, flooded.|which/that/what|Mệnh đề bổ sung cho vật sau dấu phẩy dùng which.
26|Not until the next day ___ they discover the error.|did/have/were|Đảo ngữ ở mệnh đề chính với động từ gốc discover cần did.
28|The new engine consumes ___ fuel than the old one.|less/fewer/fewest|Fuel là lượng không đếm được, so sánh hơn dùng less.`).map(([index,p,o,e])=>({index:+index,...Q(p,o,e)}))
function placement(){
 const n=learning.placement.length
 if(n===diagnostic.length){
 const wrong=diagnostic.filter((q,k)=>learning.placement[k]!==q.a)
 const targets=wrong.length?wrong.slice(0,3).map(q=>q.index):[25,27,29]
 panelPage('/dau-vao','Kết quả đầu vào',`<section class="panel"><h3>${n-wrong.length}/15 câu đúng</h3><p>Gợi ý dựa trên ngữ pháp, không quy đổi sang CEFR, TOEIC hoặc IELTS.</p>${names.map((x,i)=>x+' · '+diagnostic.slice(i*5,i*5+5).filter((q,k)=>q.a===learning.placement[i*5+k]).length+'/5').join('<br>')}</section>${wrong.length?btn('Làm lại câu sai ('+wrong.length+')','retryPlacement()'):''}<h3>Bài nên học tiếp</h3>${targets.map(i=>item(study[i].id)).join('')}<h3>Xem lại đáp án</h3>${diagnostic.map((q,k)=>{
  const selected=learning.placement[k],ok=q.a===selected
  return `<details class="panel placementResult ${ok?'passed':'missed'}">
   <summary><strong>Câu ${k+1} · ${ok?'✓ Đúng':'✗ Sai'}</strong> ${q.p}</summary>
   <p>Bạn chọn <b>${selected}</b></p>
   ${ok?'':`<p>Đáp án đúng <b class="rightChoice">${q.a}</b></p>`}
   ${q.e}</details>`
 }).join('')}${btn('Kiểm tra lại','resetPlacement()')}`)
 return
 }
 const q=diagnostic[n]
 panelPage('/dau-vao','Kiểm tra đầu vào',`<p>15 câu từ cơ bản đến nâng cao. Hoàn thành để nhận gợi ý bài học.</p>${track(n*4/15)}<small>Câu ${n+1}/15</small><h3>${q.p}</h3>${q.o.map((o,i)=>`<button class="item placementOption" onclick="placeAnswer(${n},${i})">${letters[i]}. ${o}</button>`).join('')}`)
}
function retryPlacement(){
 const items=diagnostic.filter((q,k)=>learning.placement[k]!==q.a).map(q=>({q,b:{},si:1}))
 beginRemediation(items,'placement()')
}
function placeAnswer(n,i){
 if(learning.placement.length!==n)return
 learning.placement.push(diagnostic[n].o[i]);saveLearning(true);placement()
}
function resetPlacement(){learning.placement=[];saveLearning();placement()}
function dictHome(c=0){
 panelPage('/chep-chinh-ta/'+slugs[c],'Nghe chép chính tả',`<p>Nghe từng lượt lời, viết lại rồi kiểm tra. Bỏ qua dấu câu và chữ hoa.</p><div class="filters">${names.map((n,i)=>`<button class="${i===c?'active':''}" onclick="dictHome(${i})">${n}</button>`).join('')}</div>`+clips.map(({l,k},i)=>l.course===c?`<button class="item" onclick="dictate(${i})"><b>${learning.dict[i]?'✓':'▶'}</b><span>${l.title}<small>Đoạn ${k+1} · ${names[c]}</small></span>${arrow}</button>`:'').join(''))
}
function dictate(i){
 const clip=clips[i]
 panelPage('/chep-chinh-ta/'+(i+1),clip.l.title,`<div class="row">${link('Danh sách đoạn','dictHome('+clip.l.course+')')}<small>Đoạn ${clip.k+1}/2</small></div>
 <audio controls id="clip" src="${clip.path}"></audio>
 <div class="row"><label>Tốc độ <select onchange="el('clip').playbackRate=+this.value"><option>0.6</option><option>0.8</option><option selected>1</option><option>1.2</option></select></label><label><input type="checkbox" onchange="el('clip').loop=this.checked"> Lặp lại</label></div>
 <textarea id="transcription" lang="en" spellcheck="false" aria-label="Bản chép" rows="5" placeholder="Gõ nội dung bạn nghe được…" oninput="el('comparison').innerHTML=''"></textarea>
 <div class="filters"><button class="active" onclick="compareClip(${i})">Kiểm tra</button><button onclick="compareClip(${i},true)">Xem lời thoại</button></div><div id="comparison" aria-live="polite"></div><section class="panel"><h3>Luyện nói theo</h3><p id="voiceInfo" role="status">Chỉ ghi khi bạn bấm nút và cho phép dùng mic. Bản ghi nằm trong bộ nhớ trình duyệt, tự xóa khi chuyển bài.</p><button class="link" id="voiceButton" onclick="recordVoice()">● Ghi âm giọng của tôi</button><div id="myVoice"></div>${aiAction('pronunciation',i,'clip')}</section>${aiNotice()}${i+1<clips.length?link('Đoạn tiếp theo','dictate('+(i+1)+')'):link('Hoàn thành','dictHome(2)')}`)
 checkAI()
}
const tokensOf=s=>s.toLowerCase().replace(/[’']/g,'').match(/[a-z0-9]+/g)||[]
function compareClip(i,reveal=false){
 const src=clips[i].text,typed=el('transcription').value,result=el('comparison')
 const a=tokensOf(src),b=tokensOf(typed)
 if(!b.length&&!reveal){result.textContent='Hãy nhập nội dung bạn nghe được.';return}
 if(b.length>300){result.textContent='Vui lòng nhập tối đa 300 từ.';return}
 // Align by longest common subsequence, so one omission doesn't shift every later word.
 const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let r=1;r<=a.length;r++)for(let c=1;c<=b.length;c++)dp[r][c]=a[r-1]===b[c-1]?dp[r-1][c-1]+1:Math.max(dp[r-1][c],dp[r][c-1])
 let r=a.length,c=b.length,html=[]
 const hits=dp[r][c],ok=hits===r&&hits===c
 while(r||c){
  if(r&&c&&a[r-1]===b[c-1]){html.unshift('<span class="answerRight">'+a[--r]+'</span>');c--}
  else if(c&&(!r||dp[r][c-1]>=dp[r-1][c]))html.unshift('<del>'+b[--c]+'</del>')
  else html.unshift('<mark>'+a[--r]+'</mark>')
 }
 if(ok&&!reveal&&!learning.dict[i]){learning.dict[i]=true;saveLearning(true)}
 result.innerHTML=`<section class="panel ${reveal?'':ok?'good':'bad'}"><b>${reveal?'Lời thoại':ok?'Chính xác!':hits+'/'+a.length+' từ đúng thứ tự · '+(b.length-hits)+' từ thừa'}</b>${!ok&&!reveal?'<p>'+html.join(' ')+'</p><small>Vàng là từ thiếu. Gạch ngang là từ thừa.</small>':'<blockquote>'+escapeText(src)+'</blockquote>'}<p>Nghe lại ở tốc độ 0.8, sau đó đọc đuổi theo ở tốc độ 1.</p>${!ok&&!reveal?btn('Làm lại câu sai','dictate('+i+')'):''}</section>`
}
function studyRoute(key,part){
 const c=Math.max(0,slugs.indexOf(part))
 if(key==='dau-vao')return placement()
 if(key==='cau-sai')return mistakes()
 if(key==='the-tu')return part==='hoc'&&cardQueue.length?flash():flashHome(c)
 if(key==='chep-chinh-ta')return clips[Number(part)-1]?dictate(Number(part)-1):dictHome(c)
 learnHome()
}
let voiceSession=null
function releaseVoice(){
 const v=voiceSession
 voiceSession=null
 if(!v)return
 if(v.recorder?.state==='recording')v.recorder.stop()
 v.stream?.getTracks().forEach(track=>track.stop())
 if(v.url)URL.revokeObjectURL(v.url)
 clearTimeout(v.timeout)
}
async function recordVoice(){
 if(voiceSession?.recorder?.state==='recording'){
  voiceSession.recorder.stop()
  return
 }
 releaseVoice()
 const v=voiceSession={},control=el('voiceButton'),notice=el('voiceInfo')
 el('clip')?.pause()
 const test=page===6&&session?.si===3?session:null
 const part=test?.bi
 const seconds=test?(part===1?120:300):el('clip')?60:300
 v.test=test
 el('myVoice').innerHTML=''
 const oldResult=document.querySelector('.aiOutput')
 if(oldResult)oldResult.innerHTML=''
 control.disabled=true
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(v!==voiceSession){stream.getTracks().forEach(t=>t.stop());return}
  v.stream=stream
  const recorder=v.recorder=new MediaRecorder(stream),parts=[]
  recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  recorder.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   const blob=new Blob(parts,{type:recorder.mimeType})
   if(test&&blob.size){
    if(!aiRecords.has(test))aiRecords.set(test,{})
    aiRecords.get(test)[part]=blob
    if(test===session&&el('attemptAudio'+part)===null&&el('examCoach')?.querySelector('h3')?.textContent.startsWith('Speaking'))examCoach(3)
   }
   if(v!==voiceSession)return
   clearTimeout(v.timeout)
   control.textContent='Ghi lại'
   if(!parts.length){notice.textContent='Chưa thu được âm thanh.';return}
   v.blob=blob
   v.url=URL.createObjectURL(blob)
   notice.textContent='Nghe lại và so sánh nhịp, trọng âm, âm cuối với bản mẫu.'
   el('myVoice').innerHTML='<audio controls src="'+v.url+'"></audio>'
  }
  recorder.start()
  v.timeout=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},seconds*1000)
  notice.textContent='Đang ghi âm · Tự dừng sau '+seconds+' giây hoặc khi chuyển phần.'
  control.textContent='Dừng ghi'
 }catch{
  if(voiceSession===v){releaseVoice();notice.textContent='Không mở được mic. Kiểm tra quyền micro của trình duyệt hoặc luyện đọc theo bản mẫu.'}
 }finally{control.disabled=false}
}
