const aiRecords=new WeakMap()
const gradeLabels={
 writing:['Đáp ứng đề bài','Mạch lạc và liên kết','Vốn từ','Độ đa dạng và chính xác ngữ pháp'],
 speaking:['Độ trôi chảy và mạch lạc','Vốn từ','Độ đa dạng và chính xác ngữ pháp','Phát âm'],
 pronunciation:['Độ rõ của âm','Trọng âm từ','Nhịp và ngữ điệu','Đọc đủ nội dung']
}
const aiSetup=`<details class="panel"><summary>Thiết lập AI trên máy</summary>
<p>Tạo khóa Google AI Studio cho dự án Free Tier. Chạy <code>Setup-AI.cmd</code> trên máy và dán khóa vào dòng nhập ẩn. Khóa được lưu dạng văn bản trong .env trên máy. Nếu muốn cấu hình thủ công, tạo tệp <code>.env</code> và thêm một dòng <code>GEMINI_API_KEY=khóa_của_bạn</code>. Lưu tệp rồi kiểm tra lại. Không gửi khóa qua chat hay chia sẻ tệp này.</p>
<p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Tạo khóa Gemini API ↗</a> · <a href="https://ai.google.dev/gemini-api/docs/pricing" target="_blank" rel="noopener">Xem chi phí ↗</a></p>
<button class="link" onclick="checkAI()">Kiểm tra kết nối với máy chủ Lingo</button></details>`
function aiNotice(){
 if(staticSite)return '<p>Bản GitHub Pages hỗ trợ tự luyện. Chấm AI cần máy chủ Lingo.</p>'
 return `<aside class="panel"><b id="aiState">Gemini 3.1 Flash-Lite · Kiểm tra cấu hình trước khi chấm</b><p>Khi bấm “Gửi chấm”, đề và bài viết hoặc bản ghi sẽ được gửi tới Google Gemini qua máy chủ Lingo. Dùng dự án Free Tier chưa bật thanh toán để tránh chi phí. Google có thể dùng dữ liệu miễn phí để cải thiện sản phẩm. Tránh gửi thông tin riêng tư. Điểm AI chỉ dùng để luyện tập.</p>${aiSetup}</aside>`
}
async function checkAI(){
 const node=el('aiState')
 if(!node)return
 try{
  const res=await fetch('/api/grade',{cache:'no-store'})
  const {configured}=await res.json()
  node.textContent=configured?'Gemini 3.1 Flash-Lite · Đã có khóa · Quyền truy cập được kiểm tra khi chấm':'Gemini 3.1 Flash-Lite · Chưa có khóa · Xem thiết lập bên dưới'
 }catch{node.textContent='Hãy mở web bằng http://localhost:4388 để chấm AI.'}
}
function aiAction(kind,k=0,source='studio',test=2){
 if(staticSite)return ''
 const name=kind==='writing'?'Writing Task '+(k+1):kind==='speaking'?'Speaking Part '+(k+1):'phát âm'
 return `<button class="primary" data-test="${test}" onclick="sendGrade(this,'${kind}',${k},'${source}')">Gửi chấm ${name}</button><div class="aiOutput" role="status"></div>`
}
function voiceControls(){
 return `<p id="voiceInfo" role="status">Chỉ ghi khi bạn bấm nút. Bản ghi được giữ trong bộ nhớ của tab, mất khi tải lại.</p><button class="link" id="voiceButton" onclick="recordVoice()">● Ghi âm</button><div id="myVoice"></div>`
}
function studio(kind='writing',test=2,k=0){
 page=7
 if(!Object.hasOwn(gradeLabels,kind))kind='writing'
 if(kind==='pronunciation')return dictate(0)
 const si=kind==='writing'?2:3
 const b=tests[test].sections[si].blocks[k],q=b.qs[0]
 visit('/cham-ai/'+kind+'/'+(test-1)+'/'+(k+1),'Chấm AI · IELTS')
 render('<div class="quiz">'+heading(staticSite?'Luyện viết và nói':'Chấm bài với AI')+`<div class="filters">${['writing','speaking','pronunciation'].map((v,i)=>`<button class="${kind===v?'active':''}" onclick="studio('${v}',${test})">${['IELTS Writing','IELTS Speaking','Phát âm'][i]}</button>`).join('')}</div>
 <div class="filters">${tests.map((_,i)=>i).filter(i=>!isToe(i)).map((i,n)=>`<button class="${i===test?'active':''}" onclick="studio('${kind}',${i},0)">Đề ${n+1}</button>`).join('')}${tests[test].sections[si].blocks.map((_,j)=>`<button class="${j===k?'active':''}" onclick="studio('${kind}',${test},${j})">${si===2?'Task':'Part'} ${j+1}</button>`).join('')}</div>
 <section class="panel"><h3>${si===2?'Writing Task':'Speaking Part'} ${k+1}</h3><p lang="en">${q.p}</p>${stimulus(b,si)}
 ${si===2?`<textarea rows="10" maxlength="16000" lang="en" spellcheck="false" id="essay" placeholder="Type or paste your answer here…" oninput="saveDraft(this,${test},${k})"></textarea><small id="essayCount"></small>`:voiceControls()}
 ${aiAction(kind,k,'studio',test)}</section>${aiNotice()}</div>`)
 if(si===2){
  try{el('essay').value=localStorage.getItem('lingoDraft'+test+k)||''}catch{}
  saveDraft(el('essay'),test,k)
 }
 checkAI()
}
function saveDraft(input,t,k){
 const target=k?250:150
 let saved=true
 try{localStorage.setItem('lingoDraft'+t+k,input.value)}catch{saved=false}
 el('essayCount').textContent=wordCount(input.value)+' từ · Tối thiểu '+target+' · '+(saved?'Đã lưu nháp trên máy':'Không thể lưu nháp')
}
async function toWav(blob){
 if(!blob)throw Error('Hãy ghi âm rồi dừng ghi trước khi chấm.')
 const ctx=new OfflineAudioContext(1,1,24000)
 const data=await ctx.decodeAudioData(await blob.arrayBuffer())
 if(data.duration>310)throw Error('Bản ghi vượt quá 5 phút. Hãy ghi lại từng phần.')
 if(data.duration<0.6)throw Error('Bản ghi quá ngắn. Hãy nói lại rõ hơn.')
 const samples=data.getChannelData(0)
 const wav=new Uint8Array(44+2*samples.length),v=new DataView(wav.buffer)
 const tag=(at,s)=>wav.set(new TextEncoder().encode(s),at)
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [offset,x] of [[4,wav.length-8],[16,16],[24,24000],[28,48000],[40,wav.length-44]])v.setUint32(offset,x,true)
 for(const [offset,x] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(offset,x,true)
 let loud=0
 for(let i=0;i<samples.length;i++){
  const n=Math.max(-1,Math.min(1,samples[i]))
  if(Math.abs(n)>.004)loud++
  v.setInt16(44+i*2,n*32767,true)
 }
 if(loud<1500)throw Error('Âm thanh quá nhỏ hoặc im lặng. Kiểm tra micro rồi ghi lại.')
 let binary=''
 for(let i=0;i<wav.length;i+=16384)binary+=String.fromCharCode(...wav.subarray(i,i+16384))
 return btoa(binary)
}
function gradeHTML(kind,r){
 const esc=escapeText,pron=kind==='pronunciation',avg=r.scores.reduce((a,b)=>a+b,0)/4
 return `<section class="panel"><small>Ước lượng của AI · Chỉ cho bài vừa gửi</small><h3>${pron?Math.round(avg)+'/100':'Band '+(Math.round(avg*2)/2).toFixed(1)+'/9'}</h3><p>${esc(r.strength)}</p>
 ${r.transcript?'<details><summary>AI nghe được gì?</summary><p>'+esc(r.transcript)+'</p></details>':''}
 ${r.scores.map((score,i)=>`<div class="criterion"><b>${gradeLabels[kind][i]} · ${score}/${pron?100:9}</b><p>${esc(r.reasons[i])}</p></div>`).join('')}
 <h3>Hướng dẫn sửa</h3>${r.fixes.map(f=>`<section class="criterion"><p><del>${esc(f.before)}</del></p><p><strong lang="en">${esc(f.after)}</strong></p><p>${esc(f.why)}</p><b>Luyện lại</b><p>${esc(f.practice)}</p></section>`).join('')||'<p>Chưa có trích đoạn lỗi được xác nhận.</p>'}
 <h3>Bước tiếp theo</h3><ol>${r.plan.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol></section>`
}
async function sendGrade(button,kind,k,source){
 const output=button.nextElementSibling
 const attempt=source==='exam'?session:null
 const t=attempt?examId:Number(button.dataset.test)
 const si=kind==='writing'?2:3
 button.disabled=true
 output.textContent='Đang chuẩn bị bài…'
 try{
  if(location.protocol==='file:')throw Error('Mở http://localhost:4388 để sử dụng AI.')
  const d={kind,part:kind==='pronunciation'?1:k+1}
  if(source==='interview')d.prompt=el('spokenQuestion').textContent
  else if(source==='independent')d.prompt=writingPrompt(k)
  else if(kind==='pronunciation')d.prompt=clips[k].text
  else{
   const b=tests[t].sections[si].blocks[k]
   d.prompt=b.qs[0].p+'\n'+b.body
  }
  if(si===2){
   d.text=source==='independent'?desk.data.writingPractice.texts[k]:attempt?attempt.answers[2][k]:el('essay').value
   if(!d.text?.trim())throw Error('Hãy nhập bài viết trước khi chấm.')
  }else{
   if(!attempt&&voiceSession?.recorder?.state==='recording')throw Error('Dừng ghi âm trước khi chấm.')
   d.audio=await toWav(attempt?aiRecords.get(attempt)?.[k]:voiceSession?.blob)
  }
  if(!button.isConnected)return
  output.textContent='Đang chấm và phân tích từng tiêu chí…'
  const res=await fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
  const r=await res.json()
  if(!res.ok)throw Error(r.error||'Chấm bài không thành công.')
  if(attempt){
   attempt.ai??={}
   attempt.ai[kind+k]=r
   if(attempt===session)saveAttempt()
   if(attempt===session&&el('combinedAI'))combinedAI()
  }
  output.innerHTML=gradeHTML(kind,r)
  if(d.text)output.insertAdjacentHTML('afterbegin','<details><summary>Bản viết đã chấm</summary><article>'+escapeText(d.text)+'</article></details>')
 }catch(e){output.textContent=e.message||'Chưa thể chấm bài. Hãy thử lại.'}
 finally{button.disabled=false}
}
function combinedAI(){
 const avg=r=>r.scores.reduce((x,y)=>x+y,0)/4
 const messages=[]
 for(const kind of ['writing','speaking']){
  const parts=(kind==='writing'?[0,1]:[0,1,2]).map(k=>session.ai?.[kind+k])
  if(parts.every(Boolean)){
   const n=kind==='writing'?(avg(parts[0])+2*avg(parts[1]))/3:parts.reduce((s,r)=>s+avg(r),0)/3
   messages.push((kind==='writing'?'Writing (Task 2 × 2)':'Speaking (trung bình 3 phần)')+' · '+(Math.round(n*2)/2).toFixed(1)+'/9')
  }
 }
 el('combinedAI').textContent=messages.length?'Ước lượng luyện tập · '+messages.join(' · '):'Chấm đủ các phần để xem điểm AI tổng hợp cho từng kỹ năng.'
}
function examCoach(si){
 const area=el('examCoach')
 if(!area)return
 area.innerHTML=''
 if(si<2)return
 const kind=si===2?'writing':'speaking'
 area.innerHTML=aiNotice()+tests[examId].sections[si].blocks.map((b,k)=>{
  const can=si===2?session.answers[2]?.[k]?.trim():aiRecords.get(session)?.[k]
  const saved=session.ai?.[kind+k]
  return `<section class="panel"><h3>${si===2?'Writing Task':'Speaking Part'} ${k+1}</h3><p>${b.qs[0].p}</p>${can?(si===2?'<details><summary>Xem bài làm</summary><article>'+escapeText(can)+'</article></details>':'<audio controls id="attemptAudio'+k+'"></audio>')+aiAction(kind,k,'exam'):saved?'':'<p>Không có '+(si===2?'bài viết':'bản ghi trong tab này')+'.</p>'}${saved?'<details><summary>Nhận xét AI đã lưu</summary>'+gradeHTML(kind,saved)+'</details>':''}</section>`
 }).join('')
 if(si===3)for(const [k,blob] of Object.entries(aiRecords.get(session)||{})){
  const player=el('attemptAudio'+k)
  if(player)player.src=URL.createObjectURL(blob)
 }
 checkAI()
}
