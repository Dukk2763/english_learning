// Stable keys 0–359 belong to the original flashcards.
const flashTopics=[...topics,...picTopics.map((t,i)=>({...t,course:Math.max(0,picLevel(i)-1)}))]
for(const w of picWords)deck.push({...w,key:360+w.id,t:45+w.t,topic:flashTopics[45+w.t],photo:w.id})
for(const w of picWords){
 if(picProgress.known[w.id]&&!learning.cards[360+w.id])learning.cards[360+w.id]={stage:1,day:dayKey()}
}
const patternTopics=addPatternCards()
const cardAudio=example=>{
 const w=cardQueue[0]
 if(w.photo!=null&&learning.accent!=='en-GB')picListen(w.photo,example?'example':'en')
 else speak(example?w.example:w.en)
}
const safe=escapeText
const actions=(list)=>'<div class="filters">'+list.map(([t,fn])=>`<button onclick="${fn}">${t}</button>`).join('')+'</div>'
function hub(){
 return `<section class="studyNav">${link('Bảng học tập','lab()')}${link('Lịch học',"lab('plan')")}${link('Mẫu câu',"lab('sentences')")}${link('Phát âm',"lab('ipa')")}${link('Tra từ','lookupBox()')}</section>`
}
function frontPage(total,next){
 const z=zeroNext(),lesson=total&&next>=0?lessons[next]:null
 const courseName=lesson?names[lesson.course]:z<42?'Tiếng Anh từ số 0':names[0]
 const title=lesson?lesson.title:z<36?zeroUnits[z].title:z<42?zeroReviews[z-36][0]:'Tiếng Anh cơ bản'
 const note=lesson?lesson.type+' · '+lesson.q.length+' câu hỏi':z<36?zeroUnits[z].rule:z<42?'Đọc đoạn văn ngắn và trả lời câu hỏi.':'Bạn đã hoàn thành 42 bài nền tảng. Chọn bài tiếp theo trong khóa cơ bản.'
 const open=lesson?'intro('+next+')':'zeroOpen('+z+')'
 const tracks=[['Tiếng Anh từ số 0','Pre-A1','zeroHome()',zeroCount(),42],...names.map((n,i)=>[n,['A1 – A2','Listening & Reading','Academic'][i],'course('+i+')',count(i),groups[i].length])]
 const links=[['Luyện theo mốc điểm',"lab('scores')",'TOEIC · IELTS'],['Từ vựng và cấu trúc',"lab('patterns')",'300 bài'],['Từ vựng bằng hình ảnh','picHome()','3.000 từ'],['Phát âm IPA',"lab('ipa')",'44 âm'],['Mẫu câu thông dụng',"lab('sentences')",'500 câu'],['Ôn thẻ từ','flashHome()',deck.filter(due).length+' đến hạn'],['Thi thử có tính giờ','examHome()','20 đề'],['Lịch học',"lab('plan')",'30 – 90 ngày']]
 return `<div class="front">
 <section class="opening zeroBanner">
 <div class="lessonLead"><div class="chapter">${courseName} <span>/</span> ${lesson?'Bài '+(groups[lesson.course].indexOf(next)+1):z<42?'Bài '+(z+1)+' trong 42':'A1'}</div>
 <h1>${safe(title)}</h1><p>${safe(note)}</p>
 <div class="startLine"><button class="primary active" onclick="${open}">${total||zeroCount()?'Tiếp tục học':'Học bài đầu'} ${arrow}</button>${link('Kiểm tra đầu vào','placement()')}</div></div>
 <figure><img src="photos/10170.jpg" alt="Một cuốn sách đang mở"><figcaption><button onclick="picListen(170)" aria-label="Nghe phát âm book"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>book <span>/${picWords[170].ipa}/</span></button><button onclick="picTopic(17)">${picWords[170].vi} ${arrow}</button></figcaption></figure>
 </section>
 <div class="contents"><section><div class="row"><h2>Khóa học</h2>${link('Xem tất cả','show(1)')}</div>
 ${tracks.map(([name,level,fn,done,n],i)=>`<button class="courseLine" onclick="${fn}"><span>0${i+1}</span><div><b>${name}</b><small>${level}</small></div><small>${done?done+'/':''}${n} ${i?'phần':'bài'}</small>${arrow}</button>`).join('')}</section>
 <section><div class="row"><h2>Tự học</h2>${link('Bảng học tập','lab()')}</div>
 ${links.map(([name,fn,detail])=>`<button class="quickLine" onclick="${fn}">${name}<small>${detail}</small></button>`).join('')}</section></div>
 <section class="suggested">${heading('Bài học gợi ý',link('Lý thuyết và bài tập','show(5)'))}${groups.map(g=>item(g.find(k=>!done(k))??g[0])).join('')}</section></div>`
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
function todayPanel(){
 const n=Number(learning.days[dayKey()]||0),goal=learning.goal
 let streak=0
 while(learning.days[dayKey((n?0:-1)-streak)])streak++
 const xp=Object.values(learning.days).reduce((sum,x)=>sum+Number(x),0)*10
 const count=deck.filter(due).length
 return `<section class="studyHero">
 <div><small>HÔM NAY · ${new Date().toLocaleDateString('vi-VN')}</small>
 <h2>${n>=goal?'Đã đạt mục tiêu hôm nay':learning.plan?safe(learning.plan.target):'Còn '+(goal-n)+' lượt học hôm nay'}</h2>
 <p>${streak} ngày liên tiếp &nbsp; · &nbsp; ${xp.toLocaleString('vi-VN')} XP</p>
 <button onclick="lab('plan')">Mở lịch học →</button></div>
 <div class="goalMeter"><div style="--done:${Math.min(100,100*n/goal)}%"><strong>${n}/${goal}</strong></div>
 <label>Mục tiêu <select aria-label="Mục tiêu mỗi ngày" onchange="learning.goal=+this.value;saveLearning();lab()">${[5,10,20,30,50].map(x=>`<option ${x===goal?'selected':''}>${x}</option>`).join('')}</select></label></div>
 </section><div class="studyLinks">
 <button onclick="flashHome()"><b>${count}</b>Thẻ đến hạn</button>
 <button onclick="mistakes()"><b>${Object.keys(learning.errors).length}</b>Câu cần sửa</button>
 <button onclick="lab('settings')"><b>⚙</b>Cài đặt</button></div>`
}
function dashboard(){
 const week=Array.from({length:7},(_,i)=>dayKey(i-6)),counts=week.map(k=>+learning.days[k]||0)
 const total=Object.values(learning.days).reduce((a,b)=>a+Number(b),0)
 const weak=picTopics.map((t,i)=>[i,picErrors(i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const known=Object.values(learning.cards).filter(x=>x.stage>0).length
 return `<section class="panel"><div class="row"><h3>7 ngày gần nhất</h3><strong>${known} thẻ đã nhớ</strong></div>
 <div class="bars">${week.map((d,i)=>`<div>${counts[i]}<i style="height:${4+80*counts[i]/Math.max(1,...counts)}px"></i>${d.slice(8)}/${d.slice(5,7)}</div>`).join('')}</div>
 <div class="medals">${[1,50,250,1000].map((n,i)=>`<div class="${total>=n?'earned':''}"><b>${total>=n?'✓':'○'} ${['Khởi động','Chăm chỉ','Bền bỉ','Vượt mốc'][i]}</b><small>${Math.min(total,n)} / ${n} lượt</small></div>`).join('')}</div>
 <small>Mỗi lượt học được ghi nhận cộng 10 XP. Huy hiệu tính theo tổng lượt.</small>
 ${examWeakness()}
 ${Object.keys(learning.parts||{}).length?'<h3>Độ chính xác từng phần</h3>'+Object.entries(learning.parts).map(([id,stat])=>{const [t,j]=id.split('-').map(Number);return '<p>'+tests[t].name+' · '+partGroups(t)[j]+' · '+stat.ok+'/'+stat.n+'</p>'+track(stat.ok*4/stat.n)}).join(''):''}
 ${weak.length?'<h3>Chủ đề cần ôn</h3>'+actions(weak.slice(0,4).map(([i,n])=>[picTopics[i].title+' · '+n,'picReview('+i+')'])):''}
 ${(learning.history||[]).length?'<h3>Lịch sử thi</h3>'+learning.history.map(h=>'<p>'+safe(h)+'</p>').join(''):''}</section>`
}
const menu=[
 ['scores','Luyện theo mốc điểm','TOEIC 350–900+ · IELTS 4.0–8.0'],
 ['patterns','Từ vựng và cấu trúc','2.400 cụm từ · 300 cấu trúc · luyện đặt câu'],
 ['shadow','Shadowing','Ghi âm và so sánh nhịp với 36 đoạn mẫu'],
 ['chat','Hội thoại với AI','Luyện nói hoặc viết theo 20 tình huống'],
 ['tests','Kiểm tra cuối chương và cuối khóa','Làm bài tổng hợp rồi xem lời giải'],
 ['friends','Thử thách cùng bạn','Nhiệm vụ ngày và bảng xếp hạng nhóm'],
 ['admin','Quản trị','Học liệu và tài khoản'],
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
function lab(k='',n=k==='scores'?preferredBand():0,m=0){
 page=7
 const item=menu.find(x=>x[0]===k)
 const title=item?.[1]||'Bảng học tập'
 n=Math.max(0,Math.min(499,Math.floor(+n)||0));m=Math.max(0,Math.min(99,Math.floor(+m)||0))
 visit('/hoc'+(item?'/'+k+'/'+n+'/'+m:''),title)
 const body=item?({scores:scorePage,patterns:patternPage,shadow,chat:voiceChat,tests:checkpoints,friends:socialPage,admin:manageSchool,plan,settings,ipa:ipaPage,grammar:grammarPage,dialog:storyPage,read:storyPage,sentences:sentencePage,parts:partPage,writing:writingPage,awl:academicPage})[k](n,m,k):
 todayPanel()+dashboard()+'<h3>Chọn nội dung học</h3><div class="studyGrid">'+menu.filter(([key])=>!(staticSite&&['admin','friends','chat'].includes(key))&&(key!=='admin'||account?.role==='admin')).map(([key,t,d])=>`<button class="item" onclick="lab('${key}')"><span>${t}<small>${d}</small></span>${arrow}</button>`).join('')+'</div>'+actions([['Ôn thẻ','flashHome()'],['Lỗi sai','mistakes()'],['Kiểm tra đầu vào','placement()']])
 render('<div class="quiz">'+back(item?'lab()':'show(0)',item?'Bảng học tập':'Trang chủ')+heading(title)+body+'</div>')
 if(k==='settings'&&window.caches){
  const status=el('downloadState')
  caches.match(new URL('pack-ready',document.baseURI)).then(r=>{if(r&&!status.textContent)status.textContent='Đã tải gói ngoại tuyến trên trình duyệt này.'}).catch(()=>{})
 }
}
// First answer in each row is the key. taskPlus shuffles options for display.
const scoreBands=`TOEIC 350|Ca làm đầu tiên|Nhận biết giờ, địa điểm và người thực hiện. Chọn động từ theo chủ ngữ.|0,1,4,0,4,1,2
Our shop ___ at nine every morning.|opens/open/opening/opened|Every morning chỉ thói quen. Shop số ít nên thêm s.
The keys are ___ the drawer.|in/at/from/between|Chìa khóa nằm bên trong ngăn kéo nên dùng in.
Please ___ your name here.|write/writes/writing/written|Sau please trong lời yêu cầu dùng động từ gốc.
Mia is ___ new cashier.|our/we/us/ours|Trước danh từ cashier cần tính từ sở hữu our.
!Welcome to River Books. Your shift starts at eight thirty. Please leave your coat in the staff room and meet Alex at the front desk. He will give you a name tag.
When does the shift start?|8:30/8:00/9:30/9:00|Eight thirty là tám giờ ba mươi.
Where should you leave your coat?|In the staff room/At the entrance/At the front desk/In the office|Staff room là nơi cất áo. Front desk là nơi hẹn.
What will Alex give you?|A name tag/A uniform/A key/A book|Name tag nghĩa là thẻ tên. He chỉ Alex.
!Staff notice • The café is closed on Monday. On Tuesday we serve lunch from 11 to 2. Show your staff card for a free drink with lunch.
On which day is the café closed?|Monday/Tuesday/Friday/Sunday|Closed on Monday cho biết ngày nghỉ.
When does lunch service end on Tuesday?|2 p.m./11 a.m./12 noon/3 p.m.|From 11 to 2 kết thúc lúc hai giờ chiều.
What do staff need to show for a free drink?|A staff card/A ticket/A menu/A phone|Show your staff card là điều kiện nhận đồ uống miễn phí.
#TOEIC 450|Đổi lịch giao hàng|Phân biệt mốc cũ và mốc mới. Luyện thì quá khứ, danh từ và chỉ dẫn ngắn.|0,1,4,1,2,5,6
The courier ___ the parcel yesterday.|delivered/delivers/delivering/deliver|Yesterday cần quá khứ đơn delivered.
Please call us before ___ the gate.|opening/open/opens/opened|Before làm giới từ trước động từ thêm ing.
We need a ___ of the receipt.|copy/copies/copied/copying|A đi với danh từ số ít. A copy of là một bản sao.
The truck will arrive ___ Friday morning.|on/in/at/by the|Dùng on với buổi của một ngày cụ thể.
!Hello, this is Jo from Bright Furniture. We planned to deliver your chairs on Wednesday, but our truck needs repairs. We can bring them on Friday at ten instead. Please call before noon today if that time is a problem.
What did the customer order?|Chairs/Tables/Tools/Boxes|Your chairs là mặt hàng được giao. Xe tải chỉ là phương tiện.
When is the new delivery?|Friday at ten/Wednesday at ten/Friday at noon/Today at noon|Instead báo hiệu lịch thay thế. Noon là hạn gọi lại.
Why might the customer call?|To change the proposed time/To pay a bill/To order more furniture/To request repairs|Chỉ cần gọi nếu giờ mới không phù hợp.
!Pickup instructions • Drivers collecting boxes from Park Lane must use Gate B. Gate A is for pedestrians only. Give your order number to the guard. Orders not collected by 5 p.m. will be held until the next working day.
Which entrance should drivers use?|Gate B/Gate A/The main lobby/The staff entrance|Gate A dành cho người đi bộ nên tài xế vào cổng B.
What does the guard need?|An order number/A receipt/A business card/A phone number|Give your order number là cung cấp mã đơn.
What happens after five to uncollected orders?|They are kept for pickup/They are canceled/They are sold/They are shipped home|Held until nghĩa là giữ lại đến ngày làm việc tiếp theo.
#TOEIC 550|Hội thảo khách hàng|Theo dõi thay đổi trong thông báo. Phân biệt bị động, trạng từ và từ nối.|1,2,4,5,3,6,2
All participants must be ___ by noon.|registered/register/registers/registration|Sau must be cần phân từ để diễn tả người tham dự được đăng ký.
Please check the seating plan ___.|carefully/care/careful/cared|Trạng từ carefully bổ nghĩa cho check.
___ the room is small, it has excellent lighting.|Although/Despite/During/Until|Although nối hai mệnh đề tương phản. Despite cần cụm danh từ.
Each guest will receive a map ___ arrival.|upon/from/into/for|Upon arrival nghĩa là ngay khi đến.
!A quick update for everyone attending the photography workshop. We have moved from Room Twelve to the garden studio, which has larger windows. The demonstration still starts at two. Please bring your own camera. Tripods will be provided.
Why was the workshop moved?|To get more natural light/To avoid rain/To fit more people/To reduce noise|Cửa sổ lớn hơn cho nhiều ánh sáng tự nhiên hơn. Không nhắc đến sức chứa.
What has stayed the same?|The starting time/The room/The building entrance/The instructor's fee|Still starts at two xác nhận không đổi giờ.
What should attendees bring?|A camera/A tripod/A chair/A lamp|Máy ảnh phải tự mang, còn tripod được cung cấp.
!To workshop guests • Your registration includes lunch, but parking is extra. To avoid the parking fee, use our free shuttle from Central Station. It leaves every half hour from 8:00 through 10:00. The ride takes 15 minutes.
What does the registration fee cover?|Lunch/Car parking/Train tickets/Overnight lodging|Includes lunch đối lập với parking is extra.
How can guests avoid a fee?|Take the shuttle/Arrive after ten/Show a train ticket/Book lunch early|Xe trung chuyển miễn phí giúp khách không phải gửi xe.
When does the final morning shuttle reach the venue?|10:15/10:00/9:45/10:30|Chuyến cuối rời ga lúc 10 giờ, cộng 15 phút di chuyển.
#TOEIC 650|Bàn giao dự án|Nhận biết cách diễn đạt tương đương và kết hợp thông tin trong email với lịch làm việc.|1,2,3,4,5,6,6
The designer ___ portfolio impressed us is available.|whose/who/whom/which|Portfolio thuộc về designer nên cần đại từ quan hệ sở hữu whose.
We cannot proceed ___ the client approves the proof.|until/despite/during/due to|Cannot proceed until nghĩa là chỉ có thể tiếp tục sau khi khách duyệt.
The revised layout is considerably ___ to read.|easier/easiest/easily/ease|Considerably nhấn mạnh dạng so sánh hơn easier.
By the time we arrived, the meeting ___ already ended.|had/has/was/is|Cuộc họp kết thúc trước một mốc quá khứ, dùng had ended.
!Sam, the client likes the cover, but the phone number on the back is wrong. I've emailed you the new one. Can you send a corrected file to Lee before lunch? He needs two hours to print a sample, and our client will be here at three.
What needs changing?|A contact detail/The cover image/The price/The paper size|Phone number là một thông tin liên hệ.
Who will produce the sample?|Lee/Sam/The client/The caller|He sau tên Lee chỉ người phụ trách in mẫu.
Why is the speaker in a hurry?|A customer is visiting today/The shop closes at noon/A shipment is missing/Lee is leaving town|Cần hai giờ in trước khi khách đến lúc ba giờ.
!Email, 9 a.m. • The proof is ready. Please choose the earliest available review slot after Maya returns at 1 p.m. We need a full hour before the file goes to print at 4 p.m. • Room schedule: 12:00–1:00 free, 1:00–2:00 booked, 2:00–3:00 free, 3:00–4:00 free.
What is the purpose of the email?|To arrange a review/To change a price/To cancel a booking/To order supplies|Choose a review slot là tìm giờ duyệt bản in.
Which start time meets all the instructions?|2 p.m./Noon/1 p.m./3 p.m.|Hai giờ là khung trống sớm nhất sau khi Maya về. Ba giờ trễ hơn yêu cầu earliest.
What happens at four?|Printing begins/Maya returns/A meeting starts/The room closes|Goes to print nghĩa là chuyển sang in, không phải kết thúc in.
#TOEIC 750|Mua hàng và điều khoản|Theo dõi điều kiện giảm giá, suy ra hành động và tránh bẫy mốc thời gian.|2,3,4,5,6,2,6
We recommend that each supplier ___ a sample.|submit/submits/submitted/submitting|Sau recommend that có thể dùng giả định với động từ nguyên mẫu dù chủ ngữ là each supplier.
___ receiving approval, the team placed the order.|Upon/Although/Whereas/Unless|Upon + V-ing diễn tả ngay sau khi được duyệt.
The discount applies to purchases ___ $500.|exceeding/exceed/exceeded/exceeds|Exceeding rút gọn mệnh đề chủ động that exceed.
The quote covers labor, ___ materials are billed separately.|whereas/despite/due to/in spite of|Whereas nối hai mệnh đề để đối chiếu khoản đã gồm và khoản tính riêng.
!I'd been leaning toward West Office because their desks cost less. But they only deliver to the curb, and we'd have to pay someone to carry everything upstairs. North Supply includes installation. Unless West matches that service by tomorrow, I'll sign with North.
What initially attracted the speaker to West?|Lower unit prices/Free installation/Earlier delivery/A longer warranty|Had been leaning toward nói về ưu tiên ban đầu do giá bàn thấp.
What extra expense might West's offer involve?|Moving furniture indoors/Repairing desks/Returning old stock/Buying tools|Curb là lề đường, chưa gồm công chuyển bàn lên tầng.
Under what condition might the choice change?|West adds equivalent service/North raises its price/West delivers today/The office moves downstairs|Unless West matches that service nêu điều kiện để người nói cân nhắc lại.
!Quote • 30 lamps at $20 each. Orders of at least 25 qualify for a 10 percent merchandise discount. Delivery costs $35 per order and is not discounted. • Buyer’s note: Please split the shipment between our two floors. The vendor confirmed this still counts as one order.
Which item is excluded from the discount?|Delivery/All lamps/The last five lamps/Items on the second floor|Phí giao hàng được ghi rõ là không giảm.
What is the total charge?|$575/$540/$570/$635|30 nhân 20 bằng 600. Giảm 60 tiền hàng rồi cộng 35 vận chuyển.
Why is the vendor's confirmation important?|The order retains its volume discount/Payment can be delayed/Delivery becomes free/The price per lamp doubles|Hai tầng vẫn tính một đơn nên đủ ngưỡng 25 sản phẩm và chỉ trả một lần vận chuyển.
#TOEIC 850|Rủi ro vận hành|Luyện đảo ngữ, điều kiện ngầm và phân biệt cam kết với phương án dự phòng.|3,5,6,4,2,6,5
Only after the audit ___ the board authorize payment.|did/was/had been/has been|Only after ở đầu câu kéo theo đảo trợ động từ. Authorize ở dạng gốc đi với did.
Had the backup failed, production ___ stopped.|would have/will have/had to/was|Đảo ngữ điều kiện loại ba dùng had + phân từ, kết quả would have + phân từ.
The agreement remains valid ___ otherwise specified.|unless/whereas/so that/because of|Unless otherwise specified là trừ khi có quy định khác.
Neither the director nor the auditors ___ willing to sign yesterday.|were/was/is/has been|Với neither…nor, động từ hòa hợp với auditors đứng gần hơn. Yesterday yêu cầu quá khứ.
!We could have avoided the weekend shift had the inspection gone ahead on Thursday. The inspector is now due at noon on Friday. I've reserved a crew for Saturday, but please don't confirm their hours unless the report calls for repairs. We pay a cancellation charge after six on Friday.
What is implied about Thursday?|The inspection did not take place/The repairs were completed/A fee was paid/The report was approved|Could have avoided…had cho thấy kế hoạch thứ Năm không diễn ra.
What would justify using the crew?|A finding in the report/A late arrival alone/A customer complaint/A change in hourly pay|Chỉ xác nhận nếu báo cáo yêu cầu sửa chữa.
Why is six mentioned?|It marks a fee deadline/It is the inspection time/It ends the weekend shift/It is the report release time|Sau 6 giờ thứ Sáu việc hủy sẽ phát sinh phí.
!Policy • A service interruption of more than four consecutive hours qualifies for a credit. Scheduled maintenance is excluded. • Log • Tuesday 9:00–11:00 and 13:00–16:00: equipment failure. Wednesday 8:00–13:00: scheduled upgrade. Thursday 7:00–11:30: equipment failure.
Which day qualifies for a credit?|Thursday/Tuesday/Wednesday/None|Thứ Năm gián đoạn liên tục bốn giờ rưỡi ngoài kế hoạch.
Why is Tuesday excluded?|The outage was interrupted/The failure was scheduled/The total was under four hours/No failure occurred|Consecutive yêu cầu liên tục. Hai khoảng riêng không được cộng dồn.
What would happen if Thursday's service had resumed at 11:00?|No credit would be due/The credit would double/Two days would qualify/The break would count as maintenance|Đúng bốn giờ chưa vượt ngưỡng more than four.
#TOEIC 900+|Đàm phán và ngoại lệ|Suy luận lập trường người nói, đối chiếu văn bản và đánh giá phạm vi ngoại lệ.|6,3,5,2,6,4,6
So extensive ___ the revisions that a second review became necessary.|were/was/did/had|Đảo ngữ So + tính từ + be + chủ ngữ. Revisions là số nhiều.
The tender, ___ to three bidders, closes on Friday.|restricted/restricting/restricts/restrict|Tender là đối tượng bị giới hạn nên dùng phân từ quá khứ rút gọn.
The supplier denied ___ advance notice of the change.|having received/to receive/receive/has received|Deny đi với V-ing. Having received nhấn mạnh việc nhận thông báo xảy ra trước lời phủ nhận.
The exemption applies only ___ the goods are re-exported.|insofar as/regardless of/owing to/despite|Insofar as dẫn mệnh đề giới hạn phạm vi áp dụng. Các giới từ còn lại không phù hợp cấu trúc ở đây.
!The landlord calls it a rent freeze. Technically, the base rate hasn't moved, but cleaning and security are now separate line items. I'd hold off on celebrating until we've put both years on the same footing. Ask Finance for last year's all-inclusive figure and a breakdown of the new charges.
What is the speaker questioning?|Whether total costs are unchanged/Whether the lease is signed/Whether cleaning took place/Whether Finance has moved|Giá cơ bản không đổi nhưng các khoản tách riêng có thể làm tổng chi phí thay đổi.
What does “on the same footing” mean here?|Using comparable cost categories/Using identical floor plans/Paying on the same date/Negotiating jointly|Đối chiếu giá trọn gói với các khoản mới cần cùng cơ sở so sánh.
What is the listener asked to obtain?|Past totals and current itemized fees/A competing lease/A cleaning schedule/A new security policy|All-inclusive figure là tổng cũ, breakdown là chi tiết phí mới.
!Contract • Defects reported within 30 days are repaired at no cost. Transit damage is excluded unless the carrier was selected by the seller. • Dispatch record • The buyer requested express service but left the choice of carrier to us. • Message received on day 28 • Two displays cracked in transit. Please send replacements rather than repair them.
Which party selected the carrier?|The seller/The buyer/The insurer/The manufacturer|Người mua chỉ yêu cầu tốc độ. Us trong hồ sơ bên gửi là người bán.
Which remedy is guaranteed by the quoted terms?|A free repair/A cash refund/New displays/Express replacement|Thông báo đúng hạn và ngoại lệ về hãng vận chuyển được thỏa mãn. Điều khoản chỉ cam kết sửa miễn phí.
Which change alone would remove coverage for this damage?|The buyer chose the carrier/The buyer reported it on day 20/The seller chose standard shipping/The buyer requested a repair|Nếu người mua chọn hãng, hư hỏng vận chuyển bị loại trừ dù báo đúng hạn.
#IELTS 4.0|Thư viện khu phố|Nhận diện từ khóa, số và địa điểm. Viết câu đơn đủ chủ ngữ, trả lời câu hỏi cá nhân bằng một lý do.|6,0,1,6,1,2,3
The library ___ two study rooms.|has/have/having/had been|Chủ ngữ số ít ở hiện tại dùng has.
I usually get there ___ bus.|by/on/with/at|By bus chỉ phương tiện, không có mạo từ sau by.
There are several ___ near the door.|chairs/chair/chairs are/chairing|Several cần danh từ đếm được số nhiều.
The reading room is ___ than the café.|quieter/quiet/quietest/quietly|Than báo hiệu so sánh hơn.
!Hi, this is a reminder about your library visit on Tuesday. The tour starts at ten in the morning. Meet at the desk next to the lift. Please bring a pencil for the drawing activity.
Visit day (ONE WORD)|Tuesday|On Tuesday cho biết ngày trong tuần.
Where is the meeting desk?|Beside the lift/Outside the café/In the garden|Next to và beside đều là bên cạnh.
What should visitors bring? (ONE WORD)|pencil|Bring a pencil. Chỉ điền tên vật, bỏ mạo từ để đủ một từ.
!West Library has a small garden behind the building. Families can read there in summer. The garden closes at four, two hours before the library. Books may be taken into the garden, but food must stay inside the café.
The garden is in front of the library.|False/True/Not Given|Behind nghĩa là phía sau, trái với in front of.
When does the library close?|6 p.m./4 p.m./2 p.m.|Vườn đóng lúc bốn giờ, thư viện đóng sau đó hai giờ.
The garden has wooden seats.|Not Given/True/False|Không có chi tiết về loại ghế.
#IELTS 4.5|Khóa học cuối tuần|Nghe thông tin được sửa lại. Phân biệt điều trái với văn bản và điều không được nhắc đến. Nối ý bằng because và but.|6,7,1,2,0,1,3
The course begins ___ September.|in/on/at/for|Dùng in trước tháng không kèm ngày.
We stayed indoors ___ it was raining.|because/despite/because of/during|Sau chỗ trống là mệnh đề có chủ ngữ và động từ.
I enjoy ___ with other students.|working/to work/work/worked|Enjoy đi với động từ thêm ing.
Each student needs ___ apron.|an/a/some/many|Apron chữ đầu từng từ là nguyên âm và là danh từ số ít.
!Your pottery class will meet on Saturday rather than Sunday. The usual studio is being painted, so come to the hall behind the museum. The course fee includes clay, but please bring a towel.
New class day (ONE WORD)|Saturday|Rather than Sunday loại ngày cũ.
Why has the class moved?|The studio is being painted/The museum has closed/The class has grown|Lý do đứng trước so.
Which material is included? (ONE WORD)|clay|Clay là đất sét đã gồm trong học phí. Khăn phải tự mang.
!The pottery club was founded by three students in 2018. At first, classes were held in a garage. Two years later, the club moved into a former bakery. The old bread oven now serves as a shelf for visitors' bags.
In which year did the club move? (A NUMBER)|2020|Cộng hai năm vào mốc thành lập 2018.
The former oven is used for baking bread today.|False/True/Not Given|Now serves as a shelf cho biết công dụng hiện tại khác hẳn.
All three founders still teach at the club.|Not Given/True/False|Thông tin sáng lập không chứng minh họ còn dạy.
#IELTS 5.0|Giao thông bền vững|Tóm tắt một thay đổi và nguyên nhân. Nghe chỉ dẫn có nhiều địa điểm, nhận ra cách diễn đạt tương đương.|7,6,2,1,4,7,3
Cycling is much ___ than driving here.|cheaper/cheapest/cheap/cheaply|Much có thể nhấn mạnh so sánh hơn trước than.
The number of cyclists ___ risen since May.|has/have/is/are|The number là chủ ngữ số ít. Since dùng với hiện tại hoàn thành.
The route was closed ___ heavy rain.|because of/although/because/while|Heavy rain là cụm danh từ nên dùng because of.
Bike lanes help people ___ safely.|travel/travels/traveled/traveling|Help + người + động từ gốc diễn tả hỗ trợ.
!Welcome to the cycle centre. Collect your helmet in the shop, then take your voucher to the yard for a bike. The riverside route is closed today because of flooding. Follow the orange signs through the park instead.
Where are bicycles issued?|The yard/The shop/The park|Mũ nhận ở cửa hàng, xe nhận ở sân.
Cause of the route closure (ONE WORD)|flooding|Because of flooding nêu nguyên nhân.
What colour are the alternative route signs? (ONE WORD)|orange|Orange bổ nghĩa cho signs trên đường thay thế.
!A town offered free bicycle loans to commuters for a month. Although 400 people registered, only 260 borrowed a bike. Most users lived within five kilometres of work. When the trial ended, a third of the borrowers bought a bicycle.
All registered commuters borrowed a bicycle.|False/True/Not Given|Chỉ 260 trong 400 người đăng ký thực sự mượn xe.
Which group is the fraction based on?|Borrowers/All residents/Everyone who registered|A third of the borrowers chỉ người đã mượn.
Some participants received a discount when buying a bike.|Not Given/True/False|Có mua xe nhưng bài không nêu giá hay ưu đãi.
#IELTS 5.5|Nghiên cứu thực địa|Theo dõi hai bước trong quy trình và phân biệt ý chính với ví dụ. Khi nói, nêu lý do rồi đưa ví dụ cụ thể.|7,8,1,2,4,5,3
The equipment ___ kept in a dry room.|is/are/were/have|Equipment là danh từ không đếm được, dùng is.
The samples were collected ___ hand.|by/with/under/from|By hand nghĩa là bằng tay.
Students ___ arrive late must contact the tutor.|who/whose/whom/where|Đại từ làm chủ ngữ chỉ người.
Despite ___ little time, the team finished the survey.|having/have/had/has|Despite theo sau bởi V-ing hoặc danh từ.
!For tomorrow's stream survey, meet at the bridge, not the car park shown on your map. We'll measure depth first. Temperature readings can wait until the afternoon, when both groups are present. Please record the figures in pencil as ink tends to run in the rain.
Meeting point (ONE WORD)|bridge|Not the car park bác bỏ thông tin trên bản đồ.
Which measurement is planned for the afternoon?|Temperature/Depth/Speed|Temperature readings được hoãn đến chiều.
Why is pencil preferred?|Water may blur ink/Pens are expensive/Results must be erased|Ink tends to run nghĩa là mực dễ nhòe khi ướt.
!In a trial of two soil sensors, both devices gave similar readings in dry conditions. After rain, the cheaper sensor consistently recorded higher moisture levels. No independent measurement was taken, so the team could establish a difference but could not say which instrument was closer to the true value.
Which heading fits best?|A disagreement without a clear winner/Proof that price predicts accuracy/A method for preventing rain damage|Có chênh lệch nhưng thiếu phép đo chuẩn để xác định bên chính xác.
The cheaper sensor was more accurate after rain.|Not Given/False/True|Đo ra số cao hơn không chứng minh chính xác hơn hay kém hơn.
In dry weather, the readings were similar.|True/False/Not Given|Similar readings in dry conditions xác nhận trực tiếp.
#IELTS 6.0|Thói quen học tập|Nhận biết quan điểm thay đổi và giới hạn của kết quả. Phát triển đoạn văn theo nhận định, bằng chứng và giải thích.|8,7,2,4,5,1,3
A growing body of evidence ___ this view.|supports/support/supporting/have supported|Body là danh từ trung tâm số ít.
Students benefit ___ regular feedback.|from/of/for/with|Benefit from nêu nguồn lợi ích.
The trial lasted six weeks, ___ limited its usefulness.|which/what/that/who|Which sau dấu phẩy thay cho cả ý trước.
The more often students revise, the ___ they recall.|more/most/much/many|The more…, the more… diễn tả hai mức độ thay đổi cùng nhau.
!At first I thought we should compare final grades. Then I realised the two classes sit different exams, so let's use the weekly quizzes they have in common. We can collect the scores in May. I'd leave the interviews until June, after the students have finished their projects.
Why were final grades rejected?|The assessments differ/Grades are confidential/The sample is too small|Sit different exams khiến điểm cuối kỳ khó so sánh.
Shared assessment (ONE WORD)|quizzes|Weekly quizzes là bài đánh giá chung. Giữ dạng số nhiều.
Interview month (ONE WORD)|June|May dùng để thu điểm, June để phỏng vấn.
!A university opened its library overnight during exams. Entry counts doubled between midnight and two, yet the number of individual students using the building barely changed. Logs showed that many visitors left for coffee and returned repeatedly. Counting entries had made a small group appear much larger.
What best explains the increase?|Repeated visits by the same people/A larger student population/Compulsory attendance|Mỗi lần quay lại được tính thành một lượt mới.
The number of different students doubled.|False/True/Not Given|Barely changed đối lập với doubled. Lượt vào khác số người.
Students who studied at night obtained higher grades.|Not Given/True/False|Nghiên cứu chỉ theo dõi ra vào, không có điểm học tập.
#IELTS 6.5|Thiết kế đô thị|Tách giả thuyết khỏi bằng chứng, theo dõi sự điều chỉnh và luyện cách nêu quan điểm có điều kiện.|8,9,4,2,5,1,3
The scheme aims to make parks more ___ to residents.|accessible/access/accessibility/accessibly|Make + tân ngữ + tính từ. Accessible to là dễ tiếp cận.
The findings should be interpreted ___ caution.|with/at/under/by|With caution nghĩa là thận trọng.
___ the rise in visitor numbers, revenue fell.|Despite/Although/Even though/Whereas|The rise là cụm danh từ cần despite.
The survey included households ___ gardens faced the road.|whose/which/whom/where|Whose thể hiện quan hệ sở hữu giữa hộ dân và vườn.
!I'd planned to map every bench, but location alone tells us little about comfort. Let's record shade at midday as well. We can't interview everyone, so approach every fifth person who sits down. Leave out anyone involved in the design, since they may feel obliged to defend it.
Additional feature to record at noon (ONE WORD)|shade|Midday đồng nghĩa noon. Thông tin thêm là bóng râm.
How will interviewees be selected?|At fixed intervals/By age/On a volunteer list|Every fifth person là chọn theo khoảng đều.
Why exclude the designers?|They may be biased/They have already left/They rarely use parks|Feel obliged to defend it gợi ý khả năng thiên vị.
!After a square was pedestrianised, shops on its edges reported a rise in sales. The council credited the absence of cars. Yet a new train station opened nearby in the same week, bringing commuters past the shops. Records from a similar square with no new transport link were unavailable. The authors explicitly allow that removing cars may have contributed.
Which factor weakens the council's explanation?|A simultaneous change in transport/A decline in shop numbers/A fall in commuter traffic|Nhà ga mới có thể góp phần làm tăng doanh số.
The writer rules out any effect from pedestrianisation.|False/True/Not Given|Bài đặt vấn đề về việc quy toàn bộ kết quả cho một nguyên nhân, vẫn để ngỏ tác động của từng yếu tố.
What information was missing?|Records from a comparable location/The date the station opened/Reports from nearby shops|Câu cuối nói về việc thiếu số liệu đối chứng từ quảng trường tương tự.
#IELTS 7.0|Diễn giải nghiên cứu|Phân tích quan hệ nhân quả, cách tác giả giới hạn khẳng định và ý nghĩa của phương pháp lấy mẫu.|9,8,5,4,2,9,3
The extent ___ the findings apply elsewhere remains unclear.|to which/for which/what/that to|To what extent chuyển thành the extent to which trong mệnh đề quan hệ.
Rarely ___ such consistent results in a field trial.|have we seen/we have seen/we see/did we seen|Rarely đầu câu kích hoạt đảo trợ động từ.
The two measures are correlated, but one does not ___ cause the other.|necessarily/necessary/necessity/necessitate|Not necessarily nghĩa là không nhất thiết. Cần trạng từ bổ nghĩa cho cause.
Researchers controlled for age to avoid ___ the effect.|overestimating/to overestimate/overestimate/overestimated|Avoid đi với V-ing.
!The first draft treated silence as a sign of agreement. That reading became hard to defend when the recordings were compared with private diaries. Several participants who had said nothing expressed strong reservations in writing. The revised analysis therefore codes silence separately instead of adding it to either side.
What did the original analysis assume?|Silence indicated consent/Private notes were unreliable/Participants had no opinion|Agreement được diễn đạt lại bằng consent.
Which source challenged the assumption? (ONE WORD)|diaries|Private diaries ghi lại ý kiến không bộc lộ khi thảo luận.
How is silence treated now?|As a distinct category/As opposition/As partial agreement|Separately nghĩa là phân loại riêng, không gộp về bên nào.
!Researchers studying a voluntary training scheme compared participants with colleagues who declined to enrol. Participants earned more a year later, but they had also applied for promotion more often before training began. The researchers stressed that the salary difference could reflect pre-existing ambition as well as anything learned on the course.
What is the main limitation?|Participants differed before training/No salary records existed/Attendance was compulsory|Khác biệt về động lực đã xuất hiện từ trước khi học.
The researchers consider ambition a possible explanation.|True/False/Not Given|Could reflect pre-existing ambition thừa nhận khả năng này.
Every participant applied for promotion after training.|Not Given/True/False|Bài chỉ so sánh tần suất nộp đơn trước khi đào tạo.
#IELTS 7.5|Chính sách và dữ liệu|Theo dõi lập luận nhiều bước, nhận diện mẫu số và phân biệt điều được khẳng định với điều được ngụ ý.|9,5,8,4,2,5,3
The policy is unlikely to succeed ___ accompanied by investment.|unless/despite/whereas/because of|Unless accompanied by rút gọn từ unless it is accompanied by.
The distinction is subtle, ___ significant.|yet/despite/although it/nevertheless it|Yet nối hai tính từ tương phản.
Were the figures adjusted for inflation, the trend ___ less pronounced.|would appear/will appear/appears/appeared|Were đặt đầu câu thay if trong điều kiện giả định.
The reliability of these projections hinges ___ the assumptions made.|on/to/by/with|Hinge on nghĩa là phụ thuộc quyết định vào.
!The headline figure, a ten percent fall in water use per household, initially struck us as impressive. Household size, however, had shrunk by nearly the same proportion. When we divided consumption by the number of residents rather than addresses, most of the apparent saving disappeared. That is the measure I would put on the opening slide.
What was the initial unit of comparison? (ONE WORD)|household|Per household là theo hộ, trước khi thay đổi mẫu số.
Why did the apparent saving shrink?|Fewer people lived at each address/Water bills had increased/More addresses were surveyed|Số người mỗi hộ giảm nên mức dùng theo hộ giảm không đồng nghĩa mỗi người tiết kiệm tương ứng.
Which figure does the speaker favour?|Consumption per resident/Total addresses/Annual household bills|That is the measure chỉ cách tính theo người ở câu liền trước.
!Two cities reported the same proportion of journeys by bicycle. In one, short journeys made up most of the total. In the other, commuting distances were typically longer. The authors declined to rank the cities on the basis of these figures, noting that equal shares need not indicate equally favourable conditions for cycling.
Which heading captures the argument?|Identical proportions can mask different contexts/Long journeys always discourage cycling/A ranking based on road quality|Tác giả tập trung vào giới hạn của việc so sánh tỷ lệ khi bối cảnh khác nhau.
The authors published a ranking based on bicycle shares.|False/True/Not Given|Declined to rank phủ định hành động xếp hạng theo số liệu này.
The second city invested more in cycle lanes.|Not Given/True/False|Khoảng cách đi làm không cung cấp thông tin đầu tư.
#IELTS 8.0|Lập luận và sắc thái|Đọc sát mức độ chắc chắn, điều kiện để kết luận có giá trị và giới hạn của bằng chứng phản bác.|9,5,4,8,2,9,3
The thesis is persuasive only to the extent ___ its assumptions hold.|that/what/why/whose|To the extent that giới hạn phạm vi đúng của nhận định.
Far from ___ the hypothesis, the anomaly prompted a narrower formulation.|disproving/disprove/to disprove/disproved|Far from + V-ing nghĩa là hoàn toàn không như suy đoán.
Had the authors disclosed the exclusions, readers ___ assessed the bias.|could have/can have/will have/would|Đảo ngữ điều kiện quá khứ cần could have + phân từ.
The conclusion rests on a premise ___ validity is disputed.|whose/which/that/of whom|Whose bổ nghĩa cho validity, diễn tả tính hợp lệ của tiền đề.
!A failure to replicate is often described as a verdict on the original claim. Here, though, the second team changed the interval between exposure and testing. If the effect decays rapidly, both sets of observations could be accurate. Rather than averaging them, I would vary the interval systematically and keep the other conditions fixed.
What is the lecturer challenging?|Treating the second result as decisive/The accuracy of both teams' clocks/The need for replication|Verdict hàm ý phán quyết dứt khoát. Người nói đưa ra khả năng cả hai kết quả đều đúng.
What should be varied in the proposed test? (ONE WORD)|interval|Vary the interval systematically là chủ động thay đổi khoảng cách thời gian.
Which possibility reconciles the findings?|The effect fades quickly/The conditions were identical/The first team averaged its results|Decays rapidly được diễn đạt lại thành fades quickly.
!An archive contains thousands of petitions but few replies. Earlier historians took the imbalance as evidence of official indifference. Yet petitions were bound into volumes at receipt, whereas replies were returned to applicants, with copies retained only in disputed cases. The archive thus documents a rule of preservation more directly than it documents a pattern of behaviour.
What distinction underpins the author's argument?|What survived versus what occurred/Private versus public funding/Handwritten versus printed records|Tài liệu còn lưu phản ánh quy tắc giữ hồ sơ, không trực tiếp phản ánh toàn bộ hành vi.
Copies of replies were kept in every case.|False/True/Not Given|Only in disputed cases giới hạn việc giữ bản sao.
Most petitions received a favourable reply.|Not Given/True/False|Không biết tỷ lệ được chấp thuận từ hồ sơ lưu có chọn lọc.`.split(/\r?\n#/).map(block=>{
 const [head,...rows]=block.split(/\r?\n/)
 const [name,title,tip,route]=head.split('|')
 const sections=[{name:'Ngữ pháp',questions:[]}]
 for(const row of rows){
  if(row.startsWith('!'))sections.push({name:sections.length===1?'Listening':'Reading',text:row.slice(1),questions:[]})
  else{
   const [p,choices,e]=row.split('|'),o=choices.split('/')
   sections.at(-1).questions.push({p,a:o[0],o:o.length===1?[]:o,e})
  }
 }
 return {name,title,tip,route:route.split(',').map(Number),sections,toe:name.startsWith('TOEIC')}
})
// Topics are ordered by communicative demand, independently of flashcard order.
const scoreTopics=[
 [20,21,26,140,144,176,192,210,217],
 [22,37,31,155,165,174,193,196,215],
 [23,24,29,35,143,149,161,195,216],
 [27,30,39,148,159,162,164,194,199],
 [25,28,32,36,152,167,180,197,206],
 [33,34,141,145,158,168,177,201,207],
 [146,153,166,182,185,186,187,189,213],
 [0,1,3,7,9,11,13,16,19],
 [4,5,6,8,10,14,17,18,15],
 [56,57,58,59,284,285,288,292,293],
 [43,44,47,48,264,286,287,295,297],
 [40,41,42,220,221,222,225,228,229],
 [45,46,51,223,226,232,234,235,248],
 [49,52,54,224,230,231,236,244,258],
 [50,53,233,237,241,243,255,262,273],
 [238,240,247,256,257,263,271,281,282]
]
function scoreReadings(toe){
 const pool=[]
 const add=(text,qs,tip='')=>{
  const questions=qs.map(q=>{
   const ans=q.a.toLowerCase()
   const evidence=text.split(/(?<=[.!?])\s+|\n+/).find(s=>s.length<260&&s.toLowerCase().includes(ans))
   const guide=ans==='not given'?'Cần có đủ thông tin để xác nhận hoặc bác bỏ toàn bộ nhận định. Không tự suy thêm dữ kiện.':
    ans==='false'?'Tìm chi tiết trái với nhận định, đặc biệt là thời điểm, đối tượng hoặc mức độ.':
    ans==='true'?'Đối chiếu cả chủ thể và hành động dù cách diễn đạt trong bài có thể khác.':
    evidence&&!q.e.includes(evidence)?'Đối chiếu câu “'+evidence+'”':tip
   return {...q,e:[q.e,guide].filter(Boolean).join(' ')}
  })
  pool.push({name:'Reading',text,questions})
 }
 const short=lessons.filter(l=>l.passage&&(toe?l.course===1:l.course!==1)).sort((a,b)=>a.passage.length-b.passage.length)
 for(const l of short.slice(0,toe?9:18))add(l.passage,l.q.slice(0,3).map(([p,s,e])=>{
  const o=s.split('/')
  return {p,o,a:o[0],e}
 }),l.tip)
 const exams=tests.filter((_,i)=>isToe(i)===toe).map(t=>t.sections[1].blocks.filter(b=>!toe||b.part===7))
 if(toe){
  const blocks=exams.flatMap((list,i)=>list.map((b,j)=>({b,i,j})))
  // Alternate short notices, amended instructions and documents requiring calculation.
  const selected=blocks.filter(({i,j})=>j>=2&&(i<2||i<4||i===4&&[3,6].includes(j)))
  selected.sort((x,y)=>x.b.qs.length-y.b.qs.length||x.b.body.length-y.b.body.length)
  for(const {b,i,j} of selected){
   const qs=b.qs
   const ids=qs.length===3?[0,1,2]:qs.length===4?[0,2,3]:i%2?[1,3,4]:[0,2,4]
   add(b.body,ids.map(k=>qs[k]),j>=10?'Kiểm tra tin nhắn cập nhật trước khi tính số lượng hoặc chi phí cuối cùng.':'Đọc lại dòng chứa điều kiện áp dụng, rồi đối chiếu với yêu cầu của câu hỏi.')
  }
 }else{
  // Nine sets per level. Move from scanning for facts to evaluating claims and headings.
  for(let level=0;level<7;level++){
   for(let k=0;k<9;k++){
    const part=(Math.floor(level/3)+k)%3
    const idx=k
    const b=exams[idx][part]
    const start=[0,3,6,0,3,6,b.qs.length-3][level]
    const qs=b.qs.slice(start,start+3)
    const paragraphs=b.body.split(/\n+/)
    const excerpt=level===0&&qs.every(q=>!q.o.length)?paragraphs.filter((line,i)=>!i||qs.some(q=>line.toLowerCase().includes(q.a.toLowerCase()))).join('\n\n'):b.body
    add(excerpt,qs,'Kiểm tra phạm vi của nhận định và tìm cách diễn đạt tương đương trong đoạn liên quan.')
   }
  }
 }
 return pool
}
function scoreDrill(topic,slot,level){
 const w=topic.words[slot]
 const other=topic.words.filter(v=>v!==w&&v.en!==w.en&&v.vi!==w.vi)
 const choices=key=>[w[key],...other.slice(-3).map(v=>v[key])]
 const e=w.example+' — '+w.translation+'\n'+w.en+' = '+w.vi+'. '+topic.tip
 const gap=w.frame.replace('~','___')
 const listen=slot>=4
 const base={e,words:topic.words,a:w.en,o:[],audio:listen?w.example:null}
 switch(slot){
  case 0:return {...base,p:gap+' · '+w.translation,o:choices('en')}
  case 1:{
   const words=w.example.replace(/[.?!]$/,'').split(' ')
   const start=level<2?2:level<5?1:0
   const fixed=words.splice(0,Math.min(start,words.length-2))
   const puzzle=words.filter((_,i)=>i%2).reverse().concat(words.filter((_,i)=>!(i%2)))
   return {...base,p:'Sắp xếp và viết cả câu theo nghĩa “'+w.translation+'” '+(fixed.length?'Bắt đầu bằng “'+fixed.join(' ')+'”. ':'')+puzzle.join(' / '),a:w.example,write:true}
  }
  case 2:return {...base,p:w.translation+' · Chọn câu diễn đạt đúng ý.',a:w.example,o:choices('example')}
  case 3:{
   const tokens=w.en.split(' ')
   const count=level<2?1:level<5?2:tokens.length
   const a=tokens.splice(-count).join(' ')
   return {...base,p:w.frame.replace('~',[...tokens,'___'].join(' '))+' · '+w.translation+' ('+a.split(' ').length+' từ, chữ đầu từng từ là '+a.split(' ').map(x=>x[0]).join(' · ')+')',a,write:true}
  }
  case 4:return {...base,p:'Nghe và chọn nghĩa của cụm từ còn thiếu · '+gap,a:w.vi,o:choices('vi')}
  case 5:return {...base,p:'Nghe và điền cụm từ · '+gap,o:level<2?choices('en'):[],write:true}
  case 6:return {...base,p:'Chép lại câu nghe được · '+topic.title+(level<3?' · '+w.translation:''),a:w.example,write:true}
 }
}
function scoreListening(toe,level,j){
 // Alternate short dictations with a complete conversation or talk.
 if(j%3!==2||(!toe&&level===0))return
 const group=Math.floor(j/3)
 const exams=tests.filter((_,i)=>isToe(i)===toe)
 if(toe){
  const blocks=exams[level%2].sections[0].blocks
  const index=[[31,32,33],[31,32,33],[34,35,36],[37,38,39],[44,45,46],[48,51,53],[50,52,53]][level][group]
  const b=blocks[index]
  return {name:'Listening · Part '+b.part,text:b.audio.replaceAll('|',' '),note:b.body,questions:b.qs}
 }
 const b=exams[(level-1)%2].sections[0].blocks[Math.floor((level-1)/2)]
 const start=[0,3,7][group]
 return {name:'Listening · Part '+b.part,text:b.audio.replaceAll('|',' '),note:b.body.split('\n')[0],questions:b.qs.slice(start,start+3)}
}
for(const toe of [true,false]){
 const readings=scoreReadings(toe)
 scoreBands.forEach((band,n)=>{
  if(band.toe!==toe)return
  const level=toe?n:n-7
  const topics=scoreTopics[n].map(i=>patternTopics[i])
  for(let j=0;j<9;j++){
   const drill=k=>scoreDrill(topics[(j+k)%9],k,level)
   const questions=[4,5,6].map(drill)
   band.sections.push({name:'Ngữ pháp và cấu trúc',questions:[0,1,2,3].map(drill)},
    scoreListening(toe,level,j)||{name:'Listening',text:questions.map(q=>q.audio).join(' '),questions},readings.shift())
  }
 })
}
const targets=['Mất gốc → A1','Cơ bản → B1',...scoreBands.map(b=>b.name)]
function preferredBand(course){
 const idx=scoreBands.findIndex(b=>b.name===learning.plan?.target)
 if(idx>=0&&(!course||scoreBands[idx].toe===(course===1)))return idx
 return course===2?7:0
}
let scoreRun
function scorePage(n,m){
 if(!scoreBands[n])n=preferredBand()
 const band=scoreBands[n],section=band.sections[m-1]
 const open=(i,part=0)=>`lab('scores',${i},${part})`
 if(section){
  scoreRun={n,m,section,pos:0,hits:0,errors:[]}
  return link('← '+band.name+' · '+band.title,open(n))+`<h3>Bộ ${Math.ceil(m/3)} · ${section.name}</h3><section class="panel" id="bandTask">${scoreQuestion()}</section>`
 }
 scoreRun=null
 const record=learning.bandBest?.[band.name]||{}
 const nextPart=band.sections.findIndex((_,j)=>record[j+1]==null)
 const progress=band.sections.reduce((a,_,j)=>a+(record[j+1]||0),0)
 const tabs=(items)=>'<div class="filters">'+items.map(([i,label,active])=>`<button aria-pressed="${active}" class="${active?'active':''}" onclick="${open(i)}">${label}</button>`).join('')+'</div>'
 const forms=tests.map((_,i)=>i).filter(i=>isToe(i)===band.toe).slice(2)
 const t=forms[n%forms.length]
 const speaking=n<10?0:n<13?1:2,writing=n<11?0:1
 return tabs([[preferredBand(1),'TOEIC',band.toe],[preferredBand(2),'IELTS',!band.toe]])+
 tabs(scoreBands.flatMap((b,i)=>band.toe===b.toe?[[i,b.name.split(' ')[1],i===n]]:[]))+
 `<h3>${band.name} · ${band.title}</h3><p>${band.tip}</p>
 <b>Tổng điểm tốt nhất từng phần · ${progress}/100</b>${track(progress*0.04)}
 <small>Mốc do Lingo gợi ý theo độ khó. Kết quả luyện tập không quy đổi thành điểm thi chính thức.</small>
 ${Array.from({length:10},(_,i)=>{
  const start=i*3
  const parts=band.sections.slice(start,start+3)
  const finished=parts.filter((_,k)=>record[start+k+1]!=null).length
  const points=parts.reduce((sum,_,k)=>sum+(record[start+k+1]||0),0)
  return `<details ${i===Math.floor(Math.max(0,nextPart)/3)?'open':''}><summary>Bộ ${i+1} · 10 câu · ${finished?finished+'/3 phần · '+points+'/10 điểm':'Chưa làm'}</summary>
  ${parts.map((part,k)=>{
   const id=start+k+1
   return `<button class="item" onclick="${open(n,id)}"><span>${part.name}<small>${part.questions.length} câu · ${record[id]==null?'Chưa làm':'Tốt nhất '+record[id]+'/'+part.questions.length}</small></span>${arrow}</button>`
  }).join('')}</details>`
 }).join('')}
  <h3>Luyện thêm theo mục tiêu</h3>`+
 actions([...new Set(band.route)].filter(j=>band.toe||j!==3).map(j=>[partGroups(t)[j],`lab('parts',${t},${j})`]))+
 (band.toe?'':actions([['Writing Task '+(writing+1),`studio('writing',${t},${writing})`],['Speaking Part '+(speaking+1),`studio('speaking',${t},${speaking})`]]))+
 link('Lập lịch học theo mục tiêu',"lab('plan');el('goalPlus').value=scoreBands["+n+"].name")
}
function scoreQuestion(){
 const {section,pos,n,m}=scoreRun,q=section.questions[pos]
 const text=m%3===2?link('▷ Nghe tiếng Anh','loopSpeak(scoreRun.section.questions[scoreRun.pos].audio||scoreRun.section.text)'):m%3===0?`<article style="white-space:pre-line" lang="en">${safe(section.text)}</article>`:''
 const clue=m<=3&&section.text?section.text.split(/(?<=[.!?])\s+/).find(line=>line.toLowerCase().includes(q.a.toLowerCase())):null
 const task=taskPlus(q.a,q.e+(clue?' Đối chiếu “'+clue+'”':''),q.o)
 currentPlus.correct=v=>{
  const ok=q.write?patternText(v)===patternText(q.a):correct(q,v)
  if(!ok&&q.words){
   const chosen=q.words.find(x=>[x.en,x.vi,x.example].includes(v))
   if(chosen)currentPlus.explanation+=' Phương án bạn chọn dùng “'+chosen.en+'” với nghĩa “'+chosen.vi+'”.'
   else if(q.write){
    const actual=patternText(v).split(' '),expected=patternText(q.a).split(' ')
    const i=expected.findIndex((word,j)=>word!==actual[j])
    currentPlus.explanation+=i<0?' Kiểm tra phần thừa ở cuối câu.':' So với đáp án mẫu, vị trí khác đầu tiên là từ thứ '+(i+1)+'. Cần “'+expected[i]+'”'+(actual[i]?' thay cho “'+actual[i]+'”.':'.')
   }
  }
  return ok
 }
 currentPlus.log=ok=>{
  const run=scoreRun
  if(ok)run.hits++
  else run.errors.push(q)
  const last=pos===section.questions.length-1
  if(last){
   const results=learning.bandBest??={}
   const record=results[scoreBands[n].name]??={}
   record[m]=Math.max(record[m]||0,run.hits)
   saveLearning()
  }
  el('resultPlus').innerHTML+=btn(last?'Xem kết quả':'Câu tiếp theo','nextScoreQuestion()')
 }
 return `<small>Câu ${pos+1} / ${section.questions.length}</small>${section.note?`<article style="white-space:pre-line">${safe(section.note)}</article>`: ''}${text}<p lang="en">${safe(q.p)}</p>${task}`
}
function nextScoreQuestion(){
 const run=scoreRun,root=el('bandTask')
 if(!run||!root||!currentPlus.done||run.pos>=run.section.questions.length)return
 const {n,m,section,hits,errors}=run
 if(++run.pos<section.questions.length)root.innerHTML=scoreQuestion()
 else root.innerHTML=`<h3>Đúng ${hits}/${section.questions.length} câu</h3>
 ${m%3===2?'<details><summary>Lời bài nghe</summary><p>'+safe(section.text)+'</p></details>':''}
 ${errors.map(q=>`<p>${safe(q.p)}<br><b>${safe(q.a)}</b> · ${safe(q.e)}</p>`).join('')}`+
 actions([['Làm lại',`lab('scores',${n},${m})`],[m<30?(m%3?'Phần tiếp theo':'Bộ tiếp theo'):'Xem tiến độ',`lab('scores',${n},${m===30?0:m+1})`]])
 root.scrollIntoView({block:'start'})
}
function selectPlus(id,values,val){
 return `<select id="${id}">${values.map(x=>`<option ${x==val?'selected':''}>${x}</option>`).join('')}</select>`
}
function plan(n){
 const placed=learning.placement.length===15?diagnostic.filter((q,i)=>q.a===learning.placement[i]).length:0
 const a=learning.plan||{target:targets[placed>=6?1:0],minutes:20,length:30,start:dayKey(),level:placed>=12?'Nâng cao':placed>=6?'Đã có nền':'Mới bắt đầu'}
 const idx=Math.max(0,targets.indexOf(a.target)),band=scoreBands[idx-2],c=!band?0:band.toe?1:2
 const day=Math.min(+a.length,n||Math.max(1,1+Math.round((Date.parse(dayKey())-Date.parse(a.start))/86400000)))
 const stage=(day-1)/a.length
 const focus=stage<.34?'Xây nền':stage<.75?'Luyện theo kỹ năng':'Đánh giá và ôn lỗi'
 const topic=picTopics.map((_,i)=>i).filter(t=>picIn(t,[4,2,3][c]))[(day-1+idx*7)%100]
 const level=['Mới bắt đầu','Đã có nền','Nâng cao'].indexOf(a.level)
 const unit=Math.min(41,Math.floor(stage*42)+Math.max(0,level)*7)
 const tasks=[['Ôn '+picTopics[topic].title,'beginCards('+(45+topic)+')'],[zeroLabel(unit),'zeroOpen('+unit+')']]
 if(band){
  const part=(day-1)%band.sections.length
  tasks.push([band.name+' · Bộ '+(1+Math.floor(part/3))+' · '+band.sections[part].name,`lab('scores',${idx-2},${part+1})`])
 }
 if(c&&(level>0||stage>=.34)){
  const forms=tests.map((_,i)=>i).filter(i=>isToe(i)===(c===1))
  const j=band.route[(day-1)%7],t=forms[(Math.floor((day-1)/7)+(j>=4&&c===2?2:0))%10]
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
function onBackdrop(event){
 const r=popup.getBoundingClientRect()
 return event.target===popup && (event.clientX<r.left||event.clientX>=r.right||event.clientY<r.top||event.clientY>=r.bottom)
}
let startedOutside=false
popup.addEventListener('pointerdown',event=>{startedOutside=onBackdrop(event)})
popup.addEventListener('click',event=>{
 if(startedOutside&&onBackdrop(event))popup.close()
 startedOutside=false
})
function lookupBox(s=''){
 popup.setAttribute('aria-labelledby','lookupTitle')
 popup.innerHTML=`<header class="dictHead"><div class="dictTitle"><h3 id="lookupTitle">Từ điển Anh – Việt</h3><button aria-label="Đóng" onclick="popup.close()"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5L19 19M19 5L5 19"/></svg></button></div>
 <div class="dictSearch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="quick" aria-label="Tìm từ" oninput="findPlus(this.value)" placeholder="Nhập từ hoặc cụm từ" autocomplete="off"><button id="clearQuery" aria-label="Xóa từ tìm kiếm" onclick="el('quick').value='';findPlus('');el('quick').focus()">Xóa</button></div></header><div id="matches"></div>`
 el('quick').value=s;popup.showModal();findPlus(s);el('quick').focus();el('quick').select()
}
function entryHTML(w){
 const id=w.photo
 const sound=id==null?`speak(deck[${w.key}].en)`:`picListen(${id})`
 const type=id==null?'':wordTypes(w.en)
 const audio=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>`
 return `<section class="entry"><div class="entryTop"><div><h2 lang="en">${safe(w.en)}</h2>
 <div class="phonetic">${w.ipa?'/'+safe(w.ipa)+'/':''} ${type}</div><strong>${safe(w.vi)}</strong></div>
 ${id==null?'':`<img src="${pictureArt[id]}" alt="${safe(w.vi)}">`}</div>
 <div class="wordActions"><button onclick="${sound}">${audio} Nghe</button>${starButton(w.key)}</div>
 <div class="sentenceBlock"><button lang="en" onclick="${id==null?`speak(deck[${w.key}].example)`:`picListen(${id},'example')`}">${safe(w.example)} ${audio}</button>${id!=null?`<p>${safe(pictureTranslations[id])}</p>`:w.translation?`<p>${safe(w.translation)}</p>`:''}</div>
 ${w.topic.tip?safe(w.topic.tip):lexDetails(w.en,true)}
 ${id!=null?`<details><summary>Báo lỗi thẻ</summary>${actions([['Ảnh sai nghĩa','flagPic('+id+',0,this)'],['Dịch chưa chuẩn','flagPic('+id+',1,this)']])}</details>`:''}</section>`
}
function findPlus(s){
 const q=norm(s),root=el('matches')
 el("clearQuery").hidden=!s
 root.scrollTop=0
 if(!q){root.textContent='Bôi đen một cụm từ hoặc nhấp đúp vào từ trong bài để tra nhanh.';return}
 const rank=w=>(norm(w.en)===q?0:norm(w.vi)===q?2:4)+(w.photo==null?1:0)
 const hits=deck.filter(w=>norm(w.en).includes(q)||norm(w.vi).includes(q)).sort((a,b)=>rank(a)-rank(b)).slice(0,8)
 const related=Object.hasOwn(wordData.lex,q)||wordData.awl.includes(q)
 const head=related&&!hits.some(w=>norm(w.en)===q)?'<h3>'+safe(q)+'</h3>'+link('Nghe từ',"loopSpeak(el('quick').value)")+lexDetails(q,true):hits.length?entryHTML(hits.shift()):'Chưa có trong kho ngoại tuyến.'
 root.innerHTML=head+hits.map(w=>`<details><summary>${safe(w.en)} · ${safe(w.vi)}</summary>${entryHTML(w)}</details>`).join('')+`<a class="dictSource" href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(s.trim().replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra trên Cambridge ↗</a>`
}

const posNames={noun:'Danh từ',verb:'Động từ',adj:'Tính từ',adv:'Trạng từ'}
function wordTypes(en){
 const k=en.toLowerCase()
 const names=wordData.labels[k]||[...new Set((wordData.lex[k]||[]).map(([p])=>posNames[p]||p))].join(' · ')
 return '<small class="wordType">'+safe(names)+'</small>'
}
function lexDetails(en,compact=false){
 const k=en.toLowerCase(),data=Object.hasOwn(wordData.lex,k)?wordData.lex[k]:[],ex=Object.hasOwn(wordData.examples,k)?wordData.examples[k]:[]
 const phrases=Object.hasOwn(wordData.phrases,k)?wordData.phrases[k]:[]
 const notes=Object.hasOwn(wordData.relations,k)?wordData.relations[k]:null
 const guide=notes?'<div class="usageBox">'+notes.map((v,i)=>v?'<div><b>'+['Gần nghĩa','Đối nghĩa hoặc tương phản','Họ từ','Cụm thường dùng'][i]+'</b> · '+safe(v)+'</div>':'').join('')+'</div>':''
 const info=guide+(Object.hasOwn(wordData.usage,k)&&!notes?'<p>Cụm từ trong ví dụ · <b>'+safe(wordData.usage[k])+'</b></p>':'')+(!compact&&Object.hasOwn(wordData.labels,k)?'<p>'+wordData.labels[k]+' · theo ngữ cảnh thẻ</p>':'')+(phrases.length?'<p><b>Cụm thường gặp</b><br>'+safe(phrases.join(' / '))+'</p>':'')
 const senses=data.map(([p,g,s,a,f])=>`<details><summary>${posNames[p]||p} · ${safe(g)}</summary>${[s,a,f].map((r,i)=>r.length?'<p>'+['Gần nghĩa','Trái nghĩa','Họ từ'][i]+' · '+safe([...new Set(r)].join(', '))+'</p>':'').join('')}</details>`).join('')
 const examples=ex.map(([e,v,credit])=>`<p><button class="picSentence" lang="en" onclick="loopSpeak(this.textContent)">${safe(e)}</button>${safe(v.replace('quả tào','quả táo'))}<small>${safe(credit)}</small></p>`).join('')
 return info+(compact&&examples?'<details><summary>Thêm ví dụ ('+ex.length+')</summary>'+examples+'</details>':examples)+(compact&&senses?'<details><summary>Nghĩa tiếng Anh và từ liên quan</summary>'+senses+'</details>':senses)+
 '<details><summary>Nguồn · Princeton WordNet và Tatoeba</summary><a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">Tatoeba · CC BY 2.0 France</a><p>Nghĩa tham khảo có thể khác ngữ cảnh của thẻ.</p>'+safe(wordData.license)+'</details>'
}
function flagPic(i,k,b){
 const note=prompt('Ghi chú hoặc đề xuất cách sửa (có thể bỏ trống)')
 if(note===null)return
 learning.feedback??={}
 learning.feedback[i+'-'+k]={date:dayKey(),note:note.trim().slice(0,500)}
 saveLearning();b.textContent='Đã ghi nhận trên máy'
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
let installOffer
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();installOffer=event
 if(el('installLingo'))el('installLingo').hidden=false
})
window.addEventListener('appinstalled',()=>{installOffer=null;if(el('installLingo'))el('installLingo').hidden=true})
async function installLingoApp(){
 if(!installOffer)return
 const event=installOffer
 installOffer=null
 el('installLingo').hidden=true
 await event.prompt()
}
function reports(){
 return Object.entries(learning.feedback||{}).flatMap(([key,value])=>{
  if(!/^\d{1,4}-[01]$/.test(key))return []
  const [id,k]=key.split('-'),word=picWords[id]
  return word?[{key,word:word.en,meaning:word.vi,image:'photos/'+(10000+Number(id))+'.jpg',type:+k?'Bản dịch':'Ảnh',date:value?.date||String(value),note:value?.note||''}]:[]
 })
}
function exportFeedback(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(reports(),null,2)],{type:'application/json'}))
 a.download='lingo-feedback-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function reportList(){
 return reports().map(r=>`<p><b>${safe(r.word)}</b> · ${r.type} · ${safe(r.date)}<br>${safe(r.note)} <button class="link" onclick="delete learning.feedback['${r.key}'];saveLearning();el('reportList').innerHTML=reportList()">Gỡ báo cáo</button></p>`).join('')+(reports().length?btn('Xuất tệp JSON','exportFeedback()'):'Chưa có phản hồi.')
}
function settings(){
 return `<section class="panel"><h3>Đọc và nghe</h3>${actions([['Sáng / tối','setNight()']])}
 <label>Giọng ${selectPlus('accent',['en-US','en-GB'],learning.accent)}</label>
 <label>Tốc độ ${selectPlus('speed',[0.6,0.8,1,1.2],learning.speed||1)}</label>
 <label>Lượt nghe ${selectPlus('repeat',[1,2,3,5],learning.repeat)}</label>
 ${btn('Lưu và nghe thử','setVoice()')}<p>Giọng Anh phụ thuộc giọng cài trên thiết bị. Tệp có sẵn dùng giọng Mỹ.</p></section>
 <section class="panel"><h3>Học ngoại tuyến</h3><p><button id="installLingo" ${installOffer?'':'hidden'} onclick="installLingoApp()">Cài Lingo</button> Trên Android, mở menu trình duyệt và chọn Cài đặt ứng dụng. Trên iPhone, mở Safari, chọn Chia sẻ rồi Thêm vào màn hình chính. Cần HTTPS trên điện thoại.</p><p> Gói đầy đủ gồm ảnh và âm thanh, cần khoảng 400 MB trống.</p>${btn('Tải về máy','offlinePack(this)')}<p id="downloadState"></p></section>
 ${accountUI()}<details class="panel"><summary>Phản hồi đã lưu</summary><div id="reportList">${reportList()}</div></details>`
}
function themeState(){
 el('themeSwitch')?.setAttribute('aria-pressed',String(!!learning.night))
 document.querySelector('meta[name="theme-color"]').content=learning.night?'#10272a':'#07574e'
}
function setNight(){document.documentElement.classList.toggle('night');learning.night=document.documentElement.classList.contains('night');themeState();saveLearning()}
function setVoice(){Object.assign(learning,{accent:el('accent').value,speed:+el('speed').value,repeat:+el('repeat').value});saveLearning();loopSpeak('Good morning. How are you today?')}
function loopSpeak(text,rate=1,accent=learning.accent){
 if(!window.speechSynthesis)return alert('Thiết bị không có giọng đọc.')
 speechSynthesis.cancel()
 for(let i=0;i<(learning.repeat||1);i++){
  const u=new SpeechSynthesisUtterance(text);u.lang=accent||'en-US';u.rate=(learning.speed||1)*rate;speechSynthesis.speak(u)
 }
}
document.documentElement.classList.toggle('night',!!learning.night);themeState()
let account=null
function accountUI(){
 if(staticSite)return '<p>Bản GitHub Pages lưu tiến độ trong trình duyệt này. Đăng nhập, đồng bộ và chấm AI cần máy chủ Lingo.</p>'
 return `<section class="panel"><h3>Đồng bộ tiến độ</h3><small>Dùng cùng máy chủ Lingo. Đồng bộ điểm, thẻ, lộ trình và lỗi đã lưu. Bài thi đang làm và bản ghi âm chỉ ở máy này. Đăng xuất vẫn giữ dữ liệu trình duyệt.</small>
 ${account?'<p>'+safe(account.name)+' · phiên bản '+account.version+'</p>'+actions([['Lưu lên máy chủ',"syncPlus('push')"],['Khôi phục từ máy chủ',"syncPlus('pull')"],['Đăng xuất',"syncPlus('logout')"]]):
 `<input id="acct" placeholder="Tên đăng nhập · 3–32 ký tự a-z, 0-9, _ hoặc -"><input type="password" id="pwd" placeholder="Mật khẩu từ 10 ký tự">${actions([['Đăng ký',"syncPlus('signup')"],['Đăng nhập',"syncPlus('login')"]])}`}
  ${account?`<label><input type="checkbox" id="syncToggle" onchange="autoSync(this.checked)" ${autoState?'checked':''}> Đồng bộ tự động trong phiên</label><small>Kiểm tra mỗi 12 giây. Nhận bản mới ở trang chủ, bảng học tập hoặc cài đặt để tránh ngắt bài. Nếu hai bản khác nhau, hãy chọn lưu hoặc khôi phục.</small>${account.role==='admin'?link('Quản trị',"lab('admin')"):''}`:''}
 <p id="syncStatus"  role="status"></p></section>`
}
const synced=['lingoPractice1','lingoPictures1','lingoZero1','lingoV1']
async function syncPlus(action){
 if(autoState)autoSync(false)
 const status=el('syncStatus')
 try{
  if(action==='push'&&account.version&&!confirm('Thay bản đã lưu trên máy chủ bằng tiến độ máy này?'))return
  const body=account?{action,version:account.version}:{action,name:el('acct').value.trim().toLowerCase(),password:el('pwd').value}
  if(action==='push'&&account.version!== (await schoolAPI('pull')).version){
   const latest=await schoolAPI('pull')
   if(!confirm('Đã có tiến độ mới trên máy chủ. Vẫn thay bằng bản máy này?'))return
   body.version=latest.version
  }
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
   restoreProgress(result.data);account.version=result.version
   lab('settings');syncNotice('Đã khôi phục tiến độ.');return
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
if('serviceWorker' in navigator&&online)navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).catch(()=>{})
applyArt()
loadMaterials()
boot()
