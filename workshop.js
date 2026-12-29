// Practice results are independent of the official exam scale.
function scoreDetails(t,a){
 const toe=isToe(t),totals=[mark(t,a,0),mark(t,a,1)]
 const rows=[]
 tests[t].sections.slice(0,2).forEach((s,si)=>{
  const stats=new Map()
  for(const b of s.blocks){
   const part=b.part
   if(!stats.has(part))stats.set(part,[0,0,0])
   const counts=stats.get(part)
   b.qs.forEach((q,j)=>{
    const value=a.answers[si]?.[b.start+j]
    counts[!String(value??'').trim()?2:correct(q,value)?0:1]++
   })
  }
  for(const [part,[ok,bad,empty]] of stats)rows.push([si,part,ok,bad,empty,ok/(ok+bad+empty)])
 })
 const worst=rows.slice().sort((a,b)=>a[5]-b[5])[0]
 const title=(si,part)=>(si?'Đọc':'Nghe')+' · '+(toe||!si?'Part ':'Bài ')+part
 const details=toe?`<p>${typeof studyHub==='undefined'?'':studyHub.scale(totals)} Tổng cộng ${totals[0]+totals[1]}/200 câu đúng. ETS quy đổi riêng theo độ khó từng mã đề. Không thể suy ra điểm 10–990 chính thức từ đề tự luyện.</p>`:
 totals.map((raw,i)=>{
  const points=[i?15:16,23,30,35],ix=points.findLastIndex(n=>n<=raw)
  return `<p>${i?'Academic Reading':'Listening'} · ${raw}/40 · ${ix<0?'Dưới mốc tham khảo Band 5':'Đạt mốc tham khảo Band '+(ix+5)}${ix<3?' · Còn '+(points[ix+1]-raw)+' câu đến mốc '+(ix+6):''}</p>`
 }).join('')+'<small>So với các mốc trung bình do IELTS công bố. Đây không phải band quy đổi.</small>'
 return details+`<table><tr><th>Phần</th><th>Đúng</th><th>Sai</th><th>Trống</th><th>Tỉ lệ</th></tr>${rows.map(([si,p,n,w,e,f])=>`<tr><td>${title(si,p)}</td><td>${n}</td><td>${w}</td><td>${e}</td><td>${Math.round(f*100)}%</td></tr>`).join('')}</table>`+(worst[5]<1?btn('Ôn '+title(...worst),`lab('parts',${t},${toe?worst[1]-1:worst[0]?1:5+worst[1]})`):'')
}
function bandTool(){
 return `<details class="panel"><summary>Tính Overall từ bốn band IELTS</summary><p>Nhập band từng kỹ năng, không nhập số câu đúng. Kết quả làm tròn đến 0,5 gần nhất.</p>${['Listening','Academic Reading','Writing','Speaking'].map((name,i)=>`<label>${name} <input type="number" min="0" max="9" step=".5" id="band${i}" oninput="overallBand()" required></label>`).join(' ')}<p id="overall" role="status"></p></details>`
}
function overallBand(){
 const values=[0,1,2,3].map(i=>el('band'+i))
 el('overall').textContent=values.every(v=>v.checkValidity())?'Overall '+(Math.round(values.reduce((sum,v)=>sum+v.valueAsNumber,0)/2)/2).toFixed(1):'Nhập đủ bốn band từ 0 đến 9 theo bước 0,5.'
}

let checkpoint
function testSets(c){
 const list=groups[c].filter(i=>!lessons[i].words)
 return [...Array.from({length:Math.ceil(list.length/6)},(_,i)=>list.slice(i*6,i*6+6)),list]
}
function checkpoints(c){
 c%=3
 const sets=testSets(c)
 return actions(names.map((name,i)=>[name,`lab('tests',${i})`]))+`<p>Mỗi chương gồm tối đa 6 bài theo thứ tự khóa học. Bài cuối khóa lấy câu từ các chương. Nộp xong sẽ có lời giải.</p>${sets.map((ids,j)=>`<button class="item" onclick="startCheck(${c},${j})"><span>${j===sets.length-1?'Cuối khóa':'Chương '+(j+1)} · ${ids.length} bài<small>${safe(lessons[ids[0]].title)} → ${safe(lessons[ids.at(-1)].title)}</small></span>${safe(learning.checks?.[c+'-'+j]||'Làm bài')} ${arrow}</button>`).join('')}<div id="checkpoint"></div>`
}
function startCheck(c,j){
 const sets=testSets(c),ids=sets[j]
 const items=ids.flatMap(id=>mix([...lessons[id].q]).slice(0,j===sets.length-1?1:3).map(([p,opts,why])=>({id,p,options:mix(opts.split('/')),answer:opts.split('/')[0],why})))
 showCheckItems(c+'-'+j,items,false)
}
function showCheckItems(key,items,retry){
 checkpoint={key,items,done:false,miss:[],retry}
 const root=el('checkpoint')
 root.innerHTML=items.map(({id,p,options},i)=>{
  const lesson=lessons[id]
  return `<section class="panel"><small>${i+1}/${items.length} · ${safe(lesson.title)}</small>${lesson.sound?`<audio controls src="${lesson.sound}"></audio>`:''}${lesson.passage?'<article>'+safe(lesson.passage)+'</article>':''}${p.startsWith('~')?link('Nghe câu',`loopSpeak(checkpoint.items[${i}].p.slice(1))`):'<h3>'+safe(p)+'</h3>'}${options.map((o,k)=>`<label class="choice"><input type="radio" autocomplete="off" name="check${i}" value="${k}"> ${safe(o)}</label>`).join('')}<div id="why${i}"></div></section>`
 }).join('')+btn('Nộp bài','submitCheck()')
 // A retry can reuse row numbers with a different question order.
 root.querySelectorAll('input[type=radio]').forEach(input=>{input.checked=false})
 root.scrollIntoView()
}
function submitCheck(){
 const state=checkpoint
 if(!state||state.done)return
 const choices=state.items.map((q,i)=>document.querySelector('input[name=check'+i+']:checked'))
 if(choices.includes(null)&&!confirm('Có câu chưa làm. Vẫn nộp bài?'))return
 state.done=true
 let score=0
 state.items.forEach((q,i)=>{
  const ok=q.options[choices[i]?.value]===q.answer
  const index=lessons[q.id].q.findIndex(row=>row[0]===q.p&&row[1].split('/')[0]===q.answer)
  if(index>=0)recordError(q.id+'-'+index,ok)
  if(ok)score++
  else state.miss.push(q)
  document.querySelectorAll('input[name=check'+i+']').forEach((input,k)=>{
   if(q.options[k]===q.answer)input.parentElement.classList.add('good')
   else if(input.checked)input.parentElement.classList.add('bad')
  })
  el('why'+i).innerHTML=`<p class="${ok?'good':'bad'}">${ok?'Đúng':choices[i]?'Sai':'Bỏ trống'} · <b class="answerRight">${safe(q.answer)}</b></p>${answerContext(q.p,q.answer)}<p>${safe(answerReason(q.p,q.answer,q.why))}</p>`+link('Ôn lại bài',`intro(${q.id})`)
  addProof(el('why'+i).parentElement.querySelector('article'),el('why'+i),q)
 })
 learning.checks??={}
 const grade=score+'/'+state.items.length
 if(!state.retry)learning.checks[state.key]=grade
 saveLearning(true)
 const root=el('checkpoint')
 root.querySelectorAll('input,.primary').forEach(x=>x.disabled=true)
 root.insertAdjacentHTML('afterbegin','<h3>Kết quả · '+grade+'</h3>'+(state.miss.length?btn('Làm lại câu sai','showCheckItems(checkpoint.key,checkpoint.miss,true)'):''))
 root.scrollIntoView()
}

function accentMenu(){
 return `<label>Giọng đọc <select id="voiceRegion">${['en-GB','en-US','en-AU','en-IN','en-CA','en-NZ'].map(x=>`<option>${x}</option>`).join('')}</select></label><small id="regionNote">Giọng có sẵn tùy thiết bị. Dùng tai nghe để tránh thu lại tiếng mẫu.</small>`
}
function speakScene(lines){
 const text=lines.join(' '),locale=el('voiceRegion')?.value||learning.accent||'en-US'
 const note=el('regionNote')
 const audio=main.querySelector('audio')
 const fallback=recordedVoice(text)||audio?.getAttribute('src')
 const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.replace('_','-').toLowerCase()===locale.toLowerCase())||[]
 if(note)note.textContent=voices.length?voices.slice(0,2).map(v=>v.name).join(' · '):'Dùng bản thu khi máy không có giọng đã chọn.'
 if(!voices.length&&fallback)return loopSpeak(text,1,'en-US',fallback)
 function next(i){
  if(i>=lines.length)return
  loopSpeak(lines[i],1,locale,recordedVoice(lines[i]),ok=>{if(ok!==false)next(i+1)})
 }
 next(0)
}
function shadow(i){
 i%=clips.length
 return `<section class="panel"><h3>${safe(clips[i].l.title)}</h3>${spokenBlock(clips[i].text,pictureTranslations[clips[i].path.match(/pic-(\d+)-example/)?.[1]]||spokenTranslation(clips[i].text))}
 <audio controls id="clip" src="${clips[i].path}"></audio>
 ${accentMenu()}${actions([['Nghe giọng đã chọn',`speakScene([clips[${i}].text])`],['Đọc đuổi theo mẫu','shadowStart()']])}
 ${voiceControls()}${actions([['Phát mẫu rồi phát bản thu','shadowReplay()'],['So sánh nhịp và khoảng nghỉ','compareRhythm()']])}
 <div id="rhythm" role="status"></div>${aiAction('pronunciation',i,'clip')}${aiNotice()}</section>`+navPlus('shadow',i,clips.length)
}
async function shadowStart(){
 if(voiceSession?.recorder?.state==='recording')return
 await recordVoice()
 if(voiceSession?.recorder?.state==='recording'){const clip=el('clip');clip.currentTime=0;await clip.play()}
}
function shadowReplay(){
 const mine=el('myVoice').querySelector('audio'),clip=el('clip')
 if(!mine)return alert('Hãy ghi âm và dừng ghi trước.')
 mine.pause();mine.currentTime=0;clip.currentTime=0
 clip.onended=()=>{clip.onended=null;mine.play()}
 clip.play()
}
async function compareRhythm(){
 const out=el('rhythm'),blob=voiceSession?.blob
 if(!blob){out.textContent='Hãy hoàn tất bản thu trước.';return}
 try{
  const describe=async data=>{
   const ctx=new OfflineAudioContext(1,1,16000)
   const audio=await ctx.decodeAudioData(data),samples=audio.getChannelData(0)
   const energy=[]
   for(let i=0;i<samples.length;i+=800){
    let sum=0
    for(const v of samples.subarray(i,i+800))sum+=v*v
    energy.push(Math.sqrt(sum/800))
   }
   const gate=Math.max(.004,Math.max(...energy)*.085)
   const pattern=energy.map(v=>v>gate?'1':'0').join('').replace(/^0+|0+$/g,'')
   if(!pattern)throw Error()
   return {duration:pattern.length*.05,pauses:(pattern.match(/0{5,}/g)||[]).length,energy}
  }
  const [base,mine]=await Promise.all([fetch(el('clip').src).then(r=>r.arrayBuffer()).then(describe),blob.arrayBuffer().then(describe)])
  out.innerHTML=[base,mine].map((x,i)=>`<p>${i?'Bản thu':'Mẫu'} · ${x.duration.toFixed(1)} giây · ${x.pauses} khoảng nghỉ ≥ 0,25 giây</p><svg viewBox="0 0 500 50" width="100%" aria-label="Cường độ âm thanh">${x.energy.map((v,k)=>`<rect x="${500*k/x.energy.length}" y="${50-Math.min(50,v*240)}" width="${500/x.energy.length}" height="${Math.min(50,v*240)}" fill="currentColor"/>`).join('')}</svg>`).join('')+'<p>'+ (mine.duration>base.duration*1.2?'Bản thu dài hơn mẫu. Thử nối từ theo từng cụm.':mine.duration<base.duration*.8?'Bản thu ngắn hơn mẫu. Nghe lại các từ cuối câu.':'Thời lượng gần mẫu. Hãy nghe lại trọng âm và ngữ điệu.')+' Ước lượng dựa trên âm lượng, không đánh giá độ đúng của từng âm.</p>'
 }catch{out.textContent='Không đọc được âm thanh hoặc bản thu quá nhỏ.'}
}


const photoFix={3:343,4:309,24:428,29:2418,76:2132,82:504,86:507,164:967,183:1978,200:2943,202:1950,205:1710,208:795,209:778,264:650,277:1772,299:817,395:2129,398:2136,402:2120,431:850,525:2451,575:1734,642:2306,765:2932,783:1803,787:31,788:694,914:184,945:2652,951:2129,977:804,1011:1261,1023:2222,1024:2043,1036:1776,1042:1865,1054:1530,1064:1747,1100:2102,1101:2112,1103:2181,1109:2104,1123:2216,1128:585,1190:1140,1198:1822,1254:2336,1335:173,1371:170,1374:1423,1390:2301,1404:1478,1414:890,1416:187,1457:1677,1500:1510,1506:2096,1532:1393,1540:1050,1554:1031,1593:1031,1656:1660,1676:1502,1705:1166,1718:1700,1729:170,1754:1044,1755:1030,1797:1037,1807:1791,1814:1832,1843:1826,1855:1812,1859:195,1905:1894,1912:37,1919:38,1925:1511,1934:611,1935:498,1962:1705,2011:435,2027:434,2089:1660,2091:1053,2117:1108,2126:2139,2130:2123,2175:340,2202:2295,2214:585,2227:798,2252:1188,2303:2292,2315:1056,2347:1117,2393:1170,2395:415,2407:1950,2414:1151,2419:340,2450:261,2453:866,2459:745,2650:2146,2674:2323,2680:2137,2792:344,2994:1941}
const reviewedCards=[16,43,66,79,88,94,115,148,165,167,182,215,228,250,252,265,274,303,307,314,325,326,342,349,370,376,386,508,518,567,607,621,693,713,915,916,964,1011,1102,1253,1331,1332,1334,1342,1351,1374,1398,1413,1557,1598,1612,1644,1719,1721,1728,1754,1773,1775,1805,1839,1979,1987,2117,2138,2174,2184,2201,2256,2347,2357,2396,2406,2414,2495,2546,2547,2604,2674,2680,2833,2970]
function chartImage(k){
 const series=[[9,11,13,15,17],[23,20,16,12,8],[4,5,8,20,26],[25,24,18,3,2],[6,10,11,18,22],[24,15,13,10,3],[10,10,10,11,12],[8,21,6,24,10],[18,4,6,14,20],[5,17,13,14,14],[14,14,14,14,14],[4,5,6,23,27],[20,20,19,19,18],[10,21,19,11,17],[5,14,24,16,8],[28,26,6,5,4],[5,15,23,23,23],[6,8,9,10,12],[25,23,21,19,16],[13,13,24,13,13]]
 const points=series[k-2800]||(k===2548?[5,9,14,17,22]:k===2549?[22,19,14,9,5]:[6,14,10,17,23])
 const plot=k===2542?'<circle cx="100" cy="76" r="55" fill="#287964"/><path d="M100 76V21A55 55 0 0 1 155 76Z" fill="#efb34d"/>':k===2540?points.map((v,i)=>`<rect x="${25+i*33}" y="${135-v*4}" width="22" height="${v*4}" fill="#277260"/>`).join(''):`<polyline fill="none" stroke="${k===2549?'#c83231':'#2451ac'}" stroke-width="4" points="${points.map((v,i)=>(28+i*36)+','+(135-v*4)).join(' ')}"/>`
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160"><rect width="200" height="160" fill="#f7f5ec"/><path d="M15 12V135H190" stroke="#344a47" fill="none"/>${plot}${k===2546||k===2547?`<path stroke="#d04424" stroke-width="6" d="${k===2546?'M15 135H190':'M15 12V135'}"/>`:''}</svg>`)
}
const visualHints={
 915:['Ctrl + C','ABC → ABC   ABC'],916:['Delete','ABC → AB'],1979:['Ctrl + V','ABC → [ ABC ]'],
 1011:['Dear Ms Lee,','I am applying for…'],1413:['00:15   Ⅱ','Please stay on the line'],
 1598:['SHOP ← BOX','Return label'],1721:['OLD → NEW','Battery change'],1728:['Error 404','Send report →'],
 2256:['Permanent contract','No end date'],2347:['100 → 95','5% left school'],2357:['UK    /kɑː/','US    /kɑːr/'],
 2833:['0 / 7 days','0%'],2970:['A + B','In addition, …']
}
function applyArt(){
 const svg=body=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160"><rect width="200" height="160" fill="#faf5e7"/>${body}</svg>`)
 const art=pictureArt.slice(),src=photoSources.slice()
 for(const [key,value] of Object.entries(photoFix)){
  pictureArt[key]=art[value];displayCredits[key]=src[value]
 }
 for(const [id,[top,bottom]] of Object.entries(visualHints)){
  pictureArt[id]=svg(`<g text-anchor="middle" font-family="Arial"><rect x="9" y="33" width="182" height="56" rx="10" fill="#15584d"/><text x="100" y="68" font-size="${top.length>14?16:23}" fill="white">${top}</text><text x="100" y="119" font-size="16" fill="#15584d">${bottom}</text></g>`)
 }
 pictureArt[167]=svg([0,1,2].map((i)=>`<g transform="translate(${[29,104,68][i]},${[80,80,20][i]})" stroke="#4584a4" stroke-width="2" stroke-linejoin="round"><path d="M0 14L42 0L70 14V52L28 66L0 52Z" fill="#dcf5ff"/><path d="M0 14L28 29V66L0 52Z" fill="#a7ddf3"/><path d="M28 29L70 14V52L28 66Z" fill="#73b7df"/><path d="M16 13L40 5" stroke="white" stroke-width="5"/></g>`).join(''))
 pictureArt[228]=svg('<rect width="200" height="160" fill="#becfd1"/><path fill="#887f50" d="M0 135L200 128V160H0Z"/><path fill="#48575f" d="M0 0H200V32H176Q85 90 110 140H96Q98 92 21 33H0Z"/>'+Array.from({length:8},(_,i)=>`<ellipse cx="100" cy="${31+12*i}" rx="${74*Math.pow(.74,i)}" ry="7" stroke="#8b999e" stroke-width="4" fill="none"/>`).join(''))
 pictureArt[1351]=svg('<path d="M92 69H190V134H92Z" fill="#cc8c3c"/><path d="M92 69H190V84H92Z" fill="#f3c984"/><circle cx="75" cy="82" r="58" fill="#b17431"/><circle cx="66" cy="82" r="58" fill="#eeb45f"/><circle cx="66" cy="82" r="36" stroke="#fff" stroke-width="7" fill="#faf5e7"/>')
 pictureArt[1557]=svg(Array.from('110101001110100101100010101011010111010101101010010101', (v,i)=>v==='1'?`<rect x="${19+3*i}" y="27" width="3" height="88"/>`:'').join('')+'<text x="100" y="135" text-anchor="middle" font-family="monospace">8 901234 567891</text>')
 pictureArt[2674]=svg([54,146].map(x=>`<circle cx="${x}" cy="80" r="43" fill="#e0efec" stroke="#164"/><circle cx="${x}" cy="80" r="12" fill="#dd672b"/><circle cx="${x}" cy="37" r="6" fill="#164"/>`).join(''))
 pictureArt[2174]=svg('<path fill="#91684a" d="M0 50H200V160H0Z"/><path fill="#51b9dc" d="M0 100Q60 74 105 96T200 100V160H0Z"/><path stroke="#26493d" stroke-width="8" fill="none" d="M90 122V27h39v14"/><path fill="#fff" d="M90 145l15-23H75Z"/>')
 for(const id of [2540,2541,2542,2546,2547,2548,2549,...Array.from({length:20},(_,i)=>2800+i)])pictureArt[id]=chartImage(id)
}
function voiceChat(i){
 if(staticSite)return '<p>Hội thoại AI cần máy chủ Lingo. Bạn có thể luyện hội thoại mẫu trên trang này.</p>'+link('Hội thoại mẫu',"lab('dialog')")
 i%=contexts.length
 return `<section class="panel"><h3>${safe(contexts[i][0])}</h3>
 <p>Đóng vai khách muốn ${safe(contexts[i][2])}. Bạn có thể nói hoặc nhập câu. Chỉ khi bấm gửi, tin nhắn của buổi này hoặc âm thanh đã ghi mới được gửi đến Google Gemini.</p>
 <div id="turns" role="log"></div>
 <textarea id="chatText" rows="3" maxlength="600" lang="en" placeholder="Hello, could you help me?"></textarea>
 ${voiceControls()}${actions([['Gửi văn bản',`chatTurn(${i},false)`],['Gửi bản thu',`chatTurn(${i},true)`],['Bắt đầu lại',`lab('chat',${i})`]])}<p id="turnStatus" role="status"></p>${aiSetup}</section>`+navPlus('chat',i,contexts.length)
}
async function chatTurn(i,voice){
 const root=el('turns'),status=el('turnStatus'),input=el('chatText')
 if(root.busy)return
 root.busy=true
 try{
  const data={kind:'conversation',part:1,prompt:contexts[i][1]+' · '+contexts[i][2],history:(root.history||[]).slice(-6)}
  if(voice){
   if(voiceSession?.recorder?.state==='recording')throw Error('Dừng ghi trước khi gửi.')
   data.audio=await toWav(voiceSession?.blob)
  }else{
   data.text=input.value.trim()
   if(!data.text)throw Error('Hãy nhập một câu tiếng Anh.')
  }
  status.textContent='Đang chờ phản hồi…'
  const res=await fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const r=await res.json()
  if(!res.ok)throw Error(r.error||'Không thể gửi tin nhắn.')
  if(!root.isConnected)return
  const said=voice?r.transcript:data.text
  root.history=[...data.history,said,r.reply]
  root.insertAdjacentHTML('beforeend',`<p>Bạn · ${safe(said)}</p><button class="item" onclick="loopSpeak(this.textContent)">${safe(r.reply)}</button><small>${safe(r.feedback)}</small>`)
  if(!voice)input.value=''
  status.textContent=''
  saveLearning(true);loopSpeak(r.reply)
 }catch(e){status.textContent=e.message}
 finally{root.busy=false}
}


async function schoolAPI(action,extra={},user=account){
 if(staticSite)throw Error('Tính năng này cần máy chủ Lingo.')
 const res=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json',Authorization:user?.token||''},body:JSON.stringify({action,...extra})})
 const r=await res.json()
 if(res.status===401&&user===account){account=null;autoState=null;rememberSync();if(el('syncStatus'))lab('settings')}
 if(!res.ok)throw Error(r.error||({401:'Phiên đã hết. Hãy đăng nhập lại.',409:'Đã có phiên bản khác. Chọn bản muốn giữ trong Cài đặt.'})[res.status]||'Không hoàn thành được yêu cầu.')
 return r
}
function socialPage(){
 if(staticSite)return '<p>Thử thách nhóm cần máy chủ Lingo.</p>'
 const n=learning.days[dayKey()]||0
 const mission=[['Học 5 lượt',n,5,'flashHome()'],['Luyện một câu',learning.practiceDate===dayKey()?1:0,1,"lab('sentences')"],['Thử thách cùng bạn',learning.roundDate===dayKey()?1:0,1,"el('rooms').scrollIntoView()"]]
 if(account)queueMicrotask(()=>roomList())
 return `<section class="panel"><h3>Nhiệm vụ hôm nay</h3>${mission.map(([label,k,goal,fn])=>`<button class="item" onclick="${fn}">${k>=goal?'✓':''} ${label} · ${Math.min(goal,k)}/${goal} ${arrow}</button>`).join('')}</section>
 <section id="rooms" class="panel"><h3>Thử thách 10 từ</h3>
 <p>Chia sẻ mã nhóm với bạn bè dùng cùng máy chủ. Tên tài khoản và điểm lần nộp đầu tiên sẽ hiện trong nhóm. Bộ câu hỏi đổi lúc 00:00 UTC.</p>
 ${account?`<input id="roomCode" maxlength="12" placeholder="Mã nhóm">${actions([['Tạo nhóm',"openRoom('createRoom')"],['Tham gia',"openRoom('joinRoom')"]])}<div id="roomList"></div>`:btn('Đăng nhập để chơi',"lab('settings')")}
 <p id="roomMsg" role="status"></p><div id="board"></div></section>`
}
async function roomList(){
 const root=el('roomList')
 if(!root)return
 try{
  const r=await schoolAPI('myRooms')
  root.innerHTML=actions(r.rooms.map(({code})=>[code,`openRoom('board','${code}')`]))
 }catch(e){root.textContent=e.message}
}
async function openRoom(action,code=el('roomCode').value.trim().toLowerCase()){
 const board=el('board'),msg=el('roomMsg')
 try{
  msg.textContent='Đang tải…'
  if(action==='createRoom'){
   code=(await schoolAPI(action)).code
   action='board'
  }
  const choices=Array.from(board.querySelectorAll('select'),s=>s.value===''?null:Number(s.value))
  const r=await schoolAPI(action,{code,choices,date:board.dataset.date})
  if(!board.isConnected)return
  if(action==='submitRound'){learning.roundDate=dayKey();saveLearning(true)}
  roomList()
  board.dataset.date=r.date
  msg.textContent='Nhóm '+code+' · '+r.date
  board.innerHTML=`<h3>Bảng xếp hạng</h3><ol>${r.board.map(row=>`<li>${safe(row.name)} · ${row.score}/10</li>`).join('')}</ol>
  ${link('Cập nhật điểm',`openRoom('board','${code}')`)}
  ${r.quiz.map((q,i)=>`<p>${i+1}. ${safe(q.word)} · ${r.done?safe(q.options[q.key]):`<select aria-label="${safe(q.word)}"><option value="">Chọn nghĩa</option>${q.options.map((v,k)=>`<option value="${k}">${safe(v)}</option>`).join('')}</select>`}</p>`).join('')}
  ${r.done?'Đã lưu điểm đầu tiên.':btn('Nộp 10 câu',`openRoom('submitRound','${code}')`)}`
 }catch(e){msg.textContent=e.message}
}
const originalPhotos=pictureArt.slice(),originalCredits=photoSources.slice(),displayCredits=photoSources.slice()
const originalMeanings=picWords.map(w=>w.vi)
function setMaterials(edits){
 for(const {id,meaning,photo} of edits){
  if(!Number.isInteger(id)||!Number.isInteger(photo)||!picWords[id]||!picWords[photo]||typeof meaning!=='string'||/[<>&"]/.test(meaning))continue
  picWords[id].vi=meaning
  deck[picDeckKey(id)].vi=meaning
  pictureArt[id]=originalPhotos[photo]
  displayCredits[id]=originalCredits[photo]
 }
}
// Only move the old cache after a successful commit. No profile or exam keys here.
async function largeStore(action,key,value){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('lingo-library:'+new URL('.',document.querySelector('script[src$="workshop.js"]')?.src||location.origin+'/').pathname,1)
  request.onupgradeneeded=()=>request.result.createObjectStore('files')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('files',action==='get'?'readonly':'readwrite')
   const files=tx.objectStore('files')
   const op=action==='put'?files.put(value,key):action==='delete'?files.delete(key):files.get(key)
   tx.oncomplete=()=>resolve(op.result)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
async function cachedMaterials(){
 const legacy=localStorage.getItem('lingoMaterials')
 if(legacy!==null){
  const edits=JSON.parse(legacy)
  if(!Array.isArray(edits))return null
  try{
   await largeStore('put','materials',edits)
   if(localStorage.getItem('lingoMaterials')===legacy)localStorage.removeItem('lingoMaterials')
  }catch{}
  return edits
 }
 try{return await largeStore('get','materials')}catch{return null}
}
async function loadMaterials(){
 try{
  const cache=await cachedMaterials()
  if(cache)setMaterials(cache)
  if(!online||staticSite)return
  const {edits}=await schoolAPI('materials')
  const next=JSON.stringify(edits)
  if(next===JSON.stringify(cache))return
  try{await largeStore('put','materials',edits);localStorage.removeItem('lingoMaterials')}
  catch{try{localStorage.setItem('lingoMaterials',next)}catch{}}
  for(let i=0;i<picWords.length;i++){
   picWords[i].vi=deck[picDeckKey(i)].vi=originalMeanings[i]
   pictureArt[i]=originalPhotos[i];displayCredits[i]=originalCredits[i]
  }
  applyArt();setMaterials(edits)
 }catch{}
}
function manageSchool(){
 if(account?.role!=='admin')return '<p>Chỉ quản trị viên có thể sửa dữ liệu chung và quản lý tài khoản.</p>'+btn('Tài khoản',"lab('settings')")
 queueMicrotask(adminRefresh)
 return `<section class="panel"><h3>Biên tập thẻ từ</h3><small>Ảnh và nghĩa sẽ thay đổi cho mọi học viên khi mở lại trang. Mã thẻ và ảnh từ 0 đến 2999.</small>
 <label>Thẻ <input type="number" min="0" max="2999" id="editID" value="0" onchange="inspectCard(+this.value)"></label>
 <div id="editPreview"></div><div id="editStatus" role="status"></div>
 <details><summary>Đối chiếu ví dụ theo chủ đề</summary>
 <label>Chủ đề <select onchange="auditTopic(+this.value)"><option disabled selected>Chọn chủ đề</option>${picTopics.map((t,j)=>`<option value="${j}">${j+1} · ${safe(t.title)}</option>`).join('')}</select></label><div id="auditTopic"></div></details>
 <details><summary>Đã đối chiếu ảnh · ${reviewedCards.length}</summary><div id="pendingArt"></div></details>
 <h3>Thẻ đã chỉnh</h3><div id="edits"></div></section><section class="panel"><h3>Tài khoản</h3><div id="users"></div></section>`
}
let schoolData
function inspectCard(i){
 if(!picWords[i]||!schoolData)return
 el('editID').value=i
 const card=picWords[i],override=schoolData.edits.find(r=>r.id===i),photo=override?.photo??photoFix[i]??i
 el('editPreview').innerHTML=`<h3>${safe(card.en)}</h3><p>${safe(card.example)}</p>
 <input id="meaningInput" maxlength="100" value="${safe(override?.meaning??originalMeanings[i])}" aria-label="Nghĩa">
 <label>Ảnh <input id="photoInput" type="number" min="0" max="2999" value="${photo}" onchange="if(originalPhotos[this.value])el('previewArt').src=originalPhotos[this.value]"></label>
 <img id="previewArt" width="200" src="${originalPhotos[photo]}" alt="Xem trước">
 ${actions([['Cập nhật',`editCard(${i},false)`],['Về bản gốc',`editCard(${i},true)`]])}`
}
async function editCard(id,reset){
 const photo=el('photoInput').valueAsNumber
 if(!reset&&picWords.some(w=>w.id!==id&&w.t===picWords[id].t&&pictureArt[w.id]===originalPhotos[photo])){
  el('editStatus').textContent='Ảnh này đã được dùng trong cùng chủ đề.';return
 }
 if(!confirm('Áp dụng thay đổi cho tất cả học viên?'))return
 try{
  await schoolAPI('editCard',{id,reset,meaning:el('meaningInput').value,photo:el('photoInput').valueAsNumber})
  await loadMaterials();await adminRefresh()
  el('editStatus').textContent='Đã lưu.'
 }catch(e){el('editStatus').textContent=e.message}
}
async function adminRefresh(){
 const root=el('users')
 if(!root)return
 try{
  schoolData=await schoolAPI('admin')
  if(!root.isConnected)return
  const buttons=ids=>actions(ids.map(id=>[safe(picWords[id].en),`inspectCard(${id});el('editID').scrollIntoView()`]))
  el('edits').innerHTML=buttons(schoolData.edits.map(e=>e.id))
  el('pendingArt').innerHTML=buttons(reviewedCards)
  inspectCard(+el('editID').value)
  root.innerHTML=schoolData.users.map(({name,role,version})=>`<p>${safe(name)} · bản lưu ${version} · ${role==='admin'?'Quản trị':link(role==='blocked'?'Mở khóa':'Khóa',`changeAccess('${name}','${role==='blocked'?'student':'blocked'}')`)}</p>`).join('')
 }catch(e){root.textContent=e.message}
}
async function changeAccess(target,role){
 if(!confirm('Thay đổi quyền truy cập của '+target+'?'))return
 try{await schoolAPI('setAccess',{target,role});await adminRefresh()}catch(e){alert(e.message)}
}
function examStorageKey(k){
 return /^lingo(?:\.exam\.\d+\.\d+|:\/(?:thi-thpt\/\d{4}(?:\/goc|:practice1)|de-cum-tu\/\d+))$/.test(k)
}
function snapshot(){
 const values=synced.map(k=>localStorage.getItem(k))
 const keys=Object.keys(localStorage).filter(examStorageKey).sort()
 values.push(Object.fromEntries(keys.map(k=>[k,localStorage[k]])))
 return JSON.stringify(values)
}
function restoreProgress(data){
 const values=JSON.parse(data)
 if(!Array.isArray(values)||![4,5].includes(values.length))throw Error('Sai định dạng tiến độ.')
 const parsed=values.slice(0,4).map(x=>x===null?{}:JSON.parse(x))
 const valid=v=>v&&typeof v==='object'&&!Array.isArray(v)&&!Object.hasOwn(v,'__proto__')
 if(!parsed.every(valid)||values.length===5&&(!valid(values[4])||Object.entries(values[4]).some(([k,v])=>!examStorageKey(k)||typeof v!=='string'||!valid(JSON.parse(v)))))throw Error('Không đọc được tiến độ.')
 const old=JSON.parse(snapshot())
 const apply=arr=>{
  const exams=arr[4]||{}
  if(arr.length===5)for(const k of Object.keys(localStorage).filter(examStorageKey))if(!Object.hasOwn(exams,k))localStorage.removeItem(k)
  synced.forEach((k,i)=>arr[i]===null?localStorage.removeItem(k):localStorage.setItem(k,arr[i]))
  for(const [k,v] of Object.entries(exams))localStorage.setItem(k,v)
 }
 try{apply(values)}catch(e){apply(old);throw e}
 const defaults=[{stars:{},cards:{},errors:{},dict:{},days:{},goal:10,placement:[]},{best:{},errors:{},known:{}},{best:{},errors:{}},{}]
 ;[learning,picProgress,zeroProgress,scores].forEach((obj,i)=>{
  for(const k of Object.keys(obj))delete obj[k]
  Object.assign(obj,defaults[i],parsed[i])
 })
 migrateErrors()
 initSkillStats()
 document.documentElement.classList.toggle('night',!!learning.night)
 themeState()
}
let account=null,autoState=null
function rememberSync(){
 try{
  sessionStorage.removeItem('lingoAuto')
  if(autoState&&account)sessionStorage.setItem('lingoAuto',JSON.stringify({account,baseline:autoState.baseline}))
 }catch{syncNotice('Bộ nhớ tab đầy. Hãy bật lại đồng bộ nếu tải lại trang.')}
}
if(!staticSite)try{
 const saved=JSON.parse(sessionStorage.getItem('lingoAuto'))
 if(saved?.account?.token){
  account=saved.account
  autoState={user:account,busy:false,baseline:saved.baseline}
  window.addEventListener('load',()=>{if(autoState)autoSync()},{once:true})
 }
}catch{}
window.addEventListener('online',()=>{if(autoState)autoSync()})
document.addEventListener('visibilitychange',()=>{if(autoState&&!document.hidden)autoSync()})
function syncNotice(text){
 if(el('syncStatus'))el('syncStatus').textContent=text
 if(el('syncToggle'))el('syncToggle').checked=!!autoState
}
async function autoSync(enable=true){
 if(!enable){autoState=null;rememberSync();syncNotice('Đã tắt tự động.');return}
 if(!account||autoState?.busy)return
 const state=autoState??={user:account,busy:false,baseline:null}
 if(!navigator.onLine){rememberSync();syncNotice('Sẽ đồng bộ khi có mạng.');return}
 state.busy=true
 try{
  const result=await schoolAPI('pull',{},state.user)
  if(state!==autoState||account!==state.user)return
  const local=snapshot()
  if(state.baseline===null&&result.data&&result.data!==local&&JSON.stringify([...JSON.parse(result.data),{}])!==local){
   autoState=null
   syncNotice('Hai bản khác nhau. Chọn Lưu hoặc Khôi phục trước khi bật tự động.')
   return
  }
  const remoteChanged=result.version!==account.version
  const localChanged=state.baseline!==null&&local!==state.baseline
  if(remoteChanged&&localChanged&&local!==result.data){
   autoState=null
   const msg='Cả hai máy đều thay đổi. Đồng bộ đã tạm dừng. Vào Cài đặt để chọn bản cần giữ.'
   syncNotice(msg)
   if(!el('syncStatus'))alert(msg)
   return
  }
  if(local===result.data){account.version=result.version;state.baseline=local}
  else if(remoteChanged&&result.data&&state.baseline!==null){
   if(!el('syncStatus')&&location.pathname!=='/hoc'&&location.pathname!=='/')return
   if(session?.end||desk.dialog?.open||location.hash.startsWith('#/thi-'))return
   restoreProgress(result.data)
   account.version=result.version;state.baseline=snapshot()
   if(el('syncStatus'))lab('settings')
   else if(location.pathname==='/hoc')lab()
   else show(0)
  }else if(localChanged||!result.data){
   const out=await schoolAPI('push',{version:result.version,data:local},state.user)
   if(state!==autoState)return
   account.version=out.version;state.baseline=local
  }else{account.version=result.version;state.baseline=local}
  syncNotice('Đã đồng bộ · '+new Date().toLocaleTimeString('vi-VN'))
 }catch(e){if(state===autoState)syncNotice(e.message)}
 finally{state.busy=false;rememberSync()}
}
setInterval(()=>{if(autoState&&!document.hidden)autoSync()},12000)


function auditTopic(t){
 el('auditTopic').innerHTML=picTopics[t].words.map(w=>{
  const k=w.en.toLowerCase()
  const stem=w.example.toLowerCase().replace(k,'~')
  const matches=picWords.filter(x=>x.example.toLowerCase().replace(x.en.toLowerCase(),'~')===stem).length
  return `<section class="panel"><h3>${w.id} · ${safe(w.en)} — ${safe(w.vi)}</h3>
  <img width="200" src="${pictureArt[w.id]}" alt="${safe(w.vi)}">
  <p>${safe(w.example)}<br>${safe(pictureTranslations[w.id])}</p>
  ${wordData.examples[k].map(([en,vi])=>'<p>'+safe(en)+'<br>'+safe(vi)+'</p>').join('')}
  <small>${matches>1?'Cùng cấu trúc với '+(matches-1)+' thẻ khác.':''}</small>
  ${link('Mở trình sửa',`inspectCard(${w.id});el('editID').scrollIntoView()`)}</section>`
 }).join('')
}
