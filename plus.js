// Stable keys 0–359 belong to the original flashcards.
const flashTopics=[...topics,...picTopics.map((t,i)=>({...t,course:Math.max(0,picLevel(i)-1)}))]
for(const w of picWords)deck.push({...w,key:360+w.id,t:45+w.t,topic:flashTopics[45+w.t],photo:w.id})
for(const w of picWords){
 if(picProgress.known[w.id]&&!learning.cards[360+w.id])learning.cards[360+w.id]={stage:1,day:dayKey()}
}
const cardAudio=example=>{
 const w=cardQueue[0]
 if(w.photo!=null&&learning.accent!=='en-GB')picListen(w.photo,example?'example':'en')
 else speak(example?w.example:w.en)
}
const safe=escapeText
const actions=(list)=>'<div class="filters">'+list.map(([t,fn])=>`<button onclick="${fn}">${t}</button>`).join('')+'</div>'
function hub(){
 return `<section class="hub"><div><small>LỘ TRÌNH CỦA BẠN</small><h3>${learning.plan?safe(learning.plan.target):'Hôm nay học gì?'}</h3>${link('Mở bảng học tập',"lab()")}</div>${actions([['Lịch học',"lab('plan')"],['500 mẫu câu',"lab('sentences')"],['Luyện IPA',"lab('ipa')"],['Tra từ','lookupBox()']])}</section>`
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
function dashboard(){
 const week=Array.from({length:7},(_,i)=>dayKey(i-6)),counts=week.map(k=>+learning.days[k]||0)
 const total=Object.values(learning.days).reduce((a,b)=>a+Number(b),0)
 const weak=picTopics.map((t,i)=>[i,picErrors(i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const known=Object.values(learning.cards).filter(x=>x.stage>0).length
 return `<section class="panel"><div class="row"><h3>7 ngày gần nhất</h3><strong>${total*10} XP · ${known} thẻ đã nhớ</strong></div>
 <div class="bars">${week.map((d,i)=>`<div>${counts[i]}<i style="height:${4+80*counts[i]/Math.max(1,...counts)}px"></i>${d.slice(8)}/${d.slice(5,7)}</div>`).join('')}</div>
 <p>${[1,50,250,1000].map((n,i)=>(total>=n?'🏅':'○')+[' Khởi động',' Chăm chỉ',' Bền bỉ',' Vượt mốc'][i]+' ('+n+')').join(' · ')}</p>
 <small>Mỗi lượt học được ghi nhận cộng 10 XP. Huy hiệu tính theo tổng lượt.</small>
 ${examWeakness()}
 ${Object.keys(learning.parts||{}).length?'<h3>Độ chính xác từng phần</h3>'+Object.entries(learning.parts).map(([id,stat])=>{const [t,j]=id.split('-').map(Number);return '<p>'+tests[t].name+' · '+partGroups(t)[j]+' · '+stat.ok+'/'+stat.n+'</p>'+track(stat.ok*4/stat.n)}).join(''):''}
 ${weak.length?'<h3>Chủ đề cần ôn</h3>'+actions(weak.slice(0,4).map(([i,n])=>[picTopics[i].title+' · '+n,'picReview('+i+')'])):''}
 ${(learning.history||[]).length?'<h3>Lịch sử thi</h3>'+learning.history.map(h=>'<p>'+safe(h)+'</p>').join(''):''}</section>`
}
const menu=[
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
 const body=item?({plan,settings,ipa:ipaPage,grammar:grammarPage,dialog:storyPage,read:storyPage,sentences:sentencePage,parts:partPage,writing:writingPage,awl:academicPage})[k](n,m,k):
 actions([['Bắt đầu hôm nay',"lab('plan')"],['Ôn thẻ đến hạn','flashHome()'],['Tài khoản',"lab('settings')"]])+daily()+dashboard()+menu.map(([key,t,d])=>`<button class="item" onclick="lab('${key}')"><span>${t}<small>${d}</small></span>${arrow}</button>`).join('')+actions([['Ôn thẻ','flashHome()'],['Lỗi sai','mistakes()'],['Kiểm tra đầu vào','placement()']])
 render('<div class="quiz">'+back(item?'lab()':'show(0)',item?'Bảng học tập':'Trang chủ')+heading(title)+body+'</div>')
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
function lookupBox(s=''){
 popup.innerHTML=`<div class="row"><h3>Tra từ Anh – Việt</h3><button onclick="popup.close()">Đóng ×</button></div><input id="quick" aria-label="Tìm từ" oninput="findPlus(this.value)" placeholder="Nhập từ hoặc cụm từ"><div id="matches"></div>`
 el('quick').value=s;popup.showModal();findPlus(s)
}
function findPlus(s){
 const q=norm(s)
 if(!q){el('matches').textContent='Bôi đen một cụm từ trong bài hoặc nhấp đúp vào một từ để tra.';return}
 const hits=deck.filter(w=>norm(w.en).includes(q)||norm(w.vi).includes(q)).sort((a,b)=>Number(norm(b.en)===q)-Number(norm(a.en)===q)).slice(0,8)
 const related=Object.hasOwn(wordData.lex,q)||wordData.awl.includes(q)
 el('matches').innerHTML=(!hits.some(w=>norm(w.en)===q)&&related?'<h3>'+safe(q)+'</h3>'+link('Nghe từ',"loopSpeak(el('quick').value)")+lexDetails(q):'')+hits.map(w=>`<article><b>${w.en}</b> ${w.ipa?'/'+w.ipa+'/':''} · ${w.vi}
 ${starButton(w.key)} ${link('Nghe','speak(deck['+w.key+'].en)')}
 <p>${safe(w.example)}</p>${w.photo!=null?safe(pictureTranslations[w.photo]):''}
 ${lexDetails(w.en)}${w.photo!=null?actions([['Báo ảnh sai','flagPic('+w.photo+',0,this)'],['Báo dịch sai','flagPic('+w.photo+',1,this)']]):''}</article>`).join('')+(!related&&!hits.length?'Chưa có trong kho ngoại tuyến.':'')+
 `<p><a href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(s.trim().replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra thêm trên Cambridge ↗</a></p>`
}
function lexDetails(en){
 const k=en.toLowerCase(),data=Object.hasOwn(wordData.lex,k)?wordData.lex[k]:[],ex=Object.hasOwn(wordData.examples,k)?wordData.examples[k]:[]
 const phrases=Object.hasOwn(wordData.phrases,k)?wordData.phrases[k]:[]
 return (Object.hasOwn(wordData.labels,k)?'<p>'+wordData.labels[k]+' · theo ngữ cảnh thẻ</p>':'')+(phrases.length?'<p>Cụm thường gặp trong Tatoeba · '+safe(phrases.join(' / '))+'</p>':'')+data.map(([p,g,s,a,f])=>`<details><summary>${p} · ${safe(g)}</summary>${[s,a,f].map((r,i)=>r.length?'<p>'+['Gần nghĩa','Trái nghĩa','Họ từ'][i]+' · '+safe([...new Set(r)].join(', '))+'</p>':'').join('')}</details>`).join('')+
 ex.map(([e,v,credit])=>`<p>${safe(e)}<br>${safe(v.replace('quả tào','quả táo'))}<small>${safe(credit)}</small></p>`).join('')+
 '<details><summary>Nguồn · Princeton WordNet và Tatoeba</summary><a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">Tatoeba · CC BY 2.0 France</a><p>Nghĩa tham khảo có thể khác ngữ cảnh của thẻ.</p>'+safe(wordData.license)+'</details>'
}
function flagPic(i,k,b){
 learning.feedback??={};learning.feedback[i+'-'+k]=dayKey();saveLearning();b.textContent='Đã ghi nhận trên máy'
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
function settings(){
 return `<section class="panel"><h3>Đọc và nghe</h3>${actions([['Sáng / tối','setNight()']])}
 <label>Giọng ${selectPlus('accent',['en-US','en-GB'],learning.accent)}</label>
 <label>Tốc độ ${selectPlus('speed',[0.6,0.8,1,1.2],learning.speed||1)}</label>
 <label>Lượt nghe ${selectPlus('repeat',[1,2,3,5],learning.repeat)}</label>
 ${btn('Lưu và nghe thử','setVoice()')}<p>Giọng Anh phụ thuộc giọng cài trên thiết bị. Tệp có sẵn dùng giọng Mỹ.</p></section>
 <section class="panel"><h3>Học ngoại tuyến</h3><p>Thêm Lingo vào màn hình chính từ trình duyệt. Gói đầy đủ gồm ảnh và âm thanh, cần khoảng 400 MB trống.</p>${btn('Tải về máy','offlinePack(this)')}<p id="downloadState"></p></section>
 ${accountUI()}<details class="panel"><summary>Phản hồi đã lưu</summary>${Object.keys(learning.feedback||{}).map(x=>{const [id,k]=x.split('-');return safe(picWords[id]?.en)+' · '+(+k?'Bản dịch':'Ảnh')}).join('<br>')||'Chưa có phản hồi.'}</details>`
}
function setNight(){document.documentElement.classList.toggle('night');learning.night=document.documentElement.classList.contains('night');saveLearning()}
function setVoice(){Object.assign(learning,{accent:el('accent').value,speed:+el('speed').value,repeat:+el('repeat').value});saveLearning();loopSpeak('Good morning. How are you today?')}
function loopSpeak(text,rate=1,accent=learning.accent){
 if(!window.speechSynthesis)return alert('Thiết bị không có giọng đọc.')
 speechSynthesis.cancel()
 for(let i=0;i<(learning.repeat||1);i++){
  const u=new SpeechSynthesisUtterance(text);u.lang=accent||'en-US';u.rate=(learning.speed||1)*rate;speechSynthesis.speak(u)
 }
}
document.documentElement.classList.toggle('night',!!learning.night)
let account=null
function accountUI(){
 return `<section class="panel"><h3>Đồng bộ tiến độ</h3><small>Dùng cùng máy chủ Lingo. Đồng bộ điểm, thẻ, lộ trình và lỗi đã lưu. Bài thi đang làm và bản ghi âm chỉ ở máy này. Đăng xuất vẫn giữ dữ liệu trình duyệt.</small>
 ${account?'<p>'+safe(account.name)+' · phiên bản '+account.version+'</p>'+actions([['Lưu lên máy chủ',"syncPlus('push')"],['Khôi phục từ máy chủ',"syncPlus('pull')"],['Đăng xuất',"syncPlus('logout')"]]):
 `<input id="acct" placeholder="Tên đăng nhập · 3–32 ký tự a-z, 0-9, _ hoặc -"><input type="password" id="pwd" placeholder="Mật khẩu từ 10 ký tự">${actions([['Đăng ký',"syncPlus('signup')"],['Đăng nhập',"syncPlus('login')"]])}`}
 <p id="syncStatus" role="status"></p></section>`
}
const synced=['lingoPractice1','lingoPictures1','lingoZero1','lingoV1']
async function syncPlus(action){
 const status=el('syncStatus')
 try{
  if(action==='push'&&account.version&&!confirm('Thay bản đã lưu trên máy chủ bằng tiến độ máy này?'))return
  const body=account?{action,version:account.version}:{action,name:el('acct').value.trim().toLowerCase(),password:el('pwd').value}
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
   const values=JSON.parse(result.data)
   if(values.length!==4||!values.every(x=>x===null||typeof x==='string'&&JSON.parse(x)&&!/[<>]/.test(x)))throw Error()
   const prev=synced.map(k=>localStorage.getItem(k))
   const apply=arr=>synced.forEach((k,i)=>arr[i]==null?localStorage.removeItem(k):localStorage.setItem(k,arr[i]))
   try{apply(values)}catch(e){apply(prev);throw e}
   location.reload();return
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
boot()
