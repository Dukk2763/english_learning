function buildForms(){
 const previousSeed=seed
 for(let form=3;form<=10;form++)for(const base of [0,2]){
  const n=form-3
  seed=1701+form*101+base
  const sections=structuredClone(tests[base].sections)
  if(base){
   academicAudio(n,sections[0])
   newPrompts(sections,n)
   if(typeof academicReading==='function')academicReading(n,sections[1])
  }else{
   toeAudio(n,sections[0])
   businessQuestions(sections[1],n)
   if(typeof businessReading==='function')businessReading(n,sections[1])
  }
  sections[0].blocks.forEach((b,j)=>b.recording='set-'+tests.length+'-'+j)
  tests.push({name:(base?'IELTS Academic':'TOEIC L&R')+' · Luyện tổng hợp '+form,sections})
  examSlugs.push((base?'ielts-':'toeic-')+form)
 }
 seed=previousSeed
}
let currentPlus=null
function navPlus(key,i,max,mode=0){
 return actions([['← Trước',`lab('${key}',${(i+max-1)%max},${mode})`],[(i+1)+' / '+max+' · Đổi bài',`lab('${key}',Math.floor(Math.random()*${max}),${mode})`],['Tiếp →',`lab('${key}',${(i+1)%max},${mode})`]])+
 `<label>Đến bài <input type="number" style="width:95px" min="1" max="${max}" value="${i+1}" onchange="if(this.checkValidity())lab('${key}',this.value-1,${mode})"></label>`
}
// Keep the original explanation visible. Add the actual sentence or a precise
// listening cue only when it can be identified without guessing.
function answerDetail(prompt,answer,choice='',source='',reason='',typed=false){
 const p=String(prompt||'').replace(/^~/,'').trim(),a=String(answer??'').trim()
 if(!a)return ''
 reason=String(reason||'')
 const hints=[]
 if((p.match(/_{2,}/g)||[]).length===1&&!answerContext(p,a)){
  const full=p.replace(/_{2,}/,()=>a)
  if(!reason.includes(full))hints.push(['Câu hoàn chỉnh',full])
 }
 if(source&&a.length>2&&!/^(true|false|not given|yes|no)$/i.test(a)){
  const lines=String(source).split(/\||\n|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean)
  const match=lines.filter(s=>(' '+norm(s).replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+norm(a).replace(/[^a-z0-9]+/g,' ').trim()+' '))
  if(match.length===1&&match[0].length<350&&!reason.includes(match[0])&&norm(match[0])!==norm(a))hints.push(['Đối chiếu lời nghe',match[0]])
 }
 if(typed&&choice&&norm(choice)!==norm(a)){
  const tokens=s=>String(s).trim().split(/\s+/)
  const got=tokens(choice),want=tokens(a)
  let i=0
  while(i<got.length&&i<want.length&&norm(got[i])===norm(want[i]))i++
  if(i<want.length||i<got.length){
   const note=!got[i]?'Thiếu “'+want.slice(i).join(' ')+'”':!want[i]?'Thừa “'+got.slice(i).join(' ')+'”':
    want[i+1]&&i+1<want.length&&norm(want[i+1])===norm(got[i])?'Thiếu “'+want[i]+'” trước “'+got[i]+'”':
    got[i+1]&&norm(got[i+1])===norm(want[i])?'Thừa “'+got[i]+'” trước “'+got[i+1]+'”':'Bạn viết “'+got[i]+'”, đáp án dùng “'+want[i]+'”'
   hints.push(['Khác ở từ thứ '+(i+1),note])
  }
 }
 return hints.map(([k,v])=>'<p class="answerClue"><b>'+safe(k)+'</b> · '+safe(v)+'</p>').join('')
}

function answerReason(prompt,answer,reason){
 const row=reviewedChoices.get(prompt)
 if(row?.[0]===answer&&row?.[4])return row[4]
 const detail=String(reason||'')
 const completed=String(prompt).replace('___',()=>answer)
 if(detail.startsWith(completed+' · ')&&answerContext(prompt,answer))return detail.slice(completed.length+3)
 if(!String(prompt).includes('___')||!Object.hasOwn(partFiveVietnamese,prompt.replace(/_{3,}/,()=>answer)))return detail
 const base=detail.replace(/\s*Câu (?:đúng|hoàn chỉnh)\s*[:—].*$/u,'')
 const notes={
  since:'Mốc sau since là lúc bắt đầu. Nếu nêu độ dài thời gian, ta dùng for, chẳng hạn for two years.',
  ago:'Đặt ago sau khoảng thời gian và dùng quá khứ đơn. In cũng đi với khoảng thời gian nhưng thường chỉ thời điểm sắp tới.',
  until:'Hành động hoặc trạng thái kéo dài tới mốc này. By chỉ hạn chót để hoàn thành một việc.',
  despite:'Sau despite là cụm danh từ. Nếu viết lại với although, cần thêm chủ ngữ và động từ.',
  loudly:'Động từ cần trạng từ chỉ cách thức. Enough đứng sau trạng từ, còn phần sau nêu kết quả đạt được.',
  clearly:'Từ này trả lời câu hỏi “như thế nào?” cho động từ. Clear là tính từ nên không dùng để bổ nghĩa trực tiếp cho động từ ở đây.',
  learning:'Trong cụm interested in hoặc interest in, in là giới từ nên động từ theo sau phải thêm -ing.',
  who:'Từ còn thiếu thay cho người và làm chủ ngữ của động từ ngay sau nó, vì vậy không thể lược bỏ.',
  larger:'Than báo hiệu so sánh hơn. Large đã có e ở cuối nên chỉ thêm r.',
  employees:'Sau số đếm lớn hơn một cần danh từ đếm được số nhiều. Employee chỉ một người, còn employment chỉ việc làm.',
  'so that':'Phía sau là một mệnh đề nêu mục đích. Nếu dùng to để chỉ mục đích, ngay sau to phải là động từ nguyên mẫu.'
 }
 const tip=Object.hasOwn(notes,answer)?notes[answer]:''
 return (base||detail)+(tip&&base.length<135?' '+tip:'')
}
let deckTranslations
// Feedback is keyed by the prompt and by option text, never the shuffled letter.
const reviewedChoices=new Map([
["The auditorium seats ___ 450 people when the balcony is open.", ["approximately", "Khi mở cả khu ghế ban công, khán phòng có sức chứa khoảng 450 người.", {"approximate": "Tính từ này dùng trong an approximate figure, không đứng trực tiếp trước 450 như một trạng từ.", "approximating": "Dạng phân từ cần một danh từ thích hợp như a capacity approximating 450.", "approximation": "Danh từ chỉ sự ước lượng, thường dùng trong an approximation of."}, "The auditorium seats approximately 450 people when the balcony is open.", "Approximately đứng ngay trước số 450 để cho biết đây là sức chứa ước tính. Có thể thay bằng about."]],
["Invoices must bear the signature of the person ___ authorised the purchase.", ["who", "Hóa đơn phải có chữ ký của người đã phê duyệt việc mua hàng.", {"which": "Ở đây tiền ngữ là người, còn which dùng cho vật hoặc sự việc.", "whom": "Whom làm tân ngữ, trong khi authorised chưa có chủ ngữ.", "whose": "Whose diễn tả sở hữu và cần danh từ theo sau, chẳng hạn whose signature."}, "Invoices must bear the signature of the person who authorised the purchase.", "Người được nhắc tới trực tiếp thực hiện hành động authorised. Who vừa thay cho the person vừa làm chủ ngữ của mệnh đề quan hệ."]],
["A detailed map is enclosed ___ your convenience.", ["for", "Chúng tôi gửi kèm bản đồ chi tiết để bạn tiện sử dụng.", {"among": "Among diễn tả vị trí giữa nhiều đối tượng, không nêu mục đích gửi bản đồ.", "to": "Cụm quen thuộc là at your convenience nếu muốn nói khi bạn thấy tiện, không dùng to your convenience ở đây.", "by": "By có thể chỉ phương tiện thực hiện, còn sự thuận tiện là mục đích."}, "A detailed map is enclosed for your convenience.", "For your convenience là cách nói lịch sự khi cung cấp thứ gì đó để người nhận thuận tiện hơn. Bản đồ được gửi kèm chính vì mục đích này."]],
["The directors have not yet reached a ___ on the relocation plan.", ["decision", "Ban giám đốc vẫn chưa đi đến quyết định về kế hoạch di dời.", {"decisively": "Trạng từ này bổ nghĩa cho động từ như act decisively.", "decisive": "Tính từ cần danh từ đi cùng, chẳng hạn a decisive step.", "decide": "Đây là động từ, có thể viết have not yet decided on nếu bỏ reached a."}, "The directors have not yet reached a decision on the relocation plan.", "Reach a decision on something nghĩa là đi đến quyết định về một vấn đề. Sau mạo từ a cần danh từ đếm được số ít."]],
["The agency will not release the photographs ___ the client gives written consent.", ["until", "Công ty dịch vụ sẽ chỉ công bố ảnh sau khi khách hàng đồng ý bằng văn bản.", {"besides": "Besides bổ sung thông tin, không đặt ra mốc thời gian phải chờ.", "during": "During đi với cụm danh từ như during the meeting, không nối với the client gives.", "owing to": "Cụm này nêu nguyên nhân và cần một cụm danh từ, không phải mệnh đề đang có."}, "The agency will not release the photographs until the client gives written consent.", "Will not release ... until ... nghĩa là chưa công bố cho đến khi đủ điều kiện. Sau until dùng hiện tại đơn gives dù sự việc ở tương lai."]],
["Our warehouse is more ___ located than the previous one.", ["conveniently", "Kho hiện tại của chúng tôi nằm ở vị trí thuận tiện hơn kho trước.", {"convenience": "Danh từ chỉ sự thuận tiện, không bổ nghĩa trực tiếp cho located.", "convenient": "Tính từ phù hợp với a more convenient location, không phù hợp trước located.", "conveniences": "Danh từ số nhiều chỉ các tiện nghi, không diễn tả mức độ thuận tiện của vị trí."}, "Our warehouse is more conveniently located than the previous one.", "Located mô tả vị trí của kho. Trạng từ conveniently bổ nghĩa cho located, còn more ... than tạo phép so sánh giữa hai vị trí."]],
["We regret ___ you that the afternoon cruise is fully booked.", ["to inform", "Chúng tôi rất tiếc phải thông báo rằng chuyến du ngoạn bằng tàu chiều nay đã kín chỗ.", {"inform": "Sau regret không dùng động từ nguyên mẫu thiếu to theo cách này.", "to informing": "To trong công thức báo tin là dấu hiệu của động từ nguyên mẫu nên cần inform.", "informed": "Quá khứ phân từ không diễn tả hành động mà người nói sắp thực hiện."}, "We regret to inform you that the afternoon cruise is fully booked.", "Regret to inform dùng khi sắp báo tin không vui. Regret doing lại diễn tả hối tiếc về việc đã làm."]],
["Annual passes are valid at all branches ___ the airport outlet.", ["except", "Thẻ năm có hiệu lực tại mọi chi nhánh trừ cửa hàng ở sân bay.", {"although": "Although cần một mệnh đề tương phản, trong khi sau chỗ trống chỉ có tên địa điểm.", "against": "Against thường có nghĩa chống lại hoặc tựa vào, không diễn tả ngoại lệ.", "between": "Between chỉ quan hệ giữa các đối tượng chứ không loại một chi nhánh ra."}, "Annual passes are valid at all branches except the airport outlet.", "All branches xác lập toàn bộ phạm vi, còn except loại riêng cửa hàng ở sân bay khỏi phạm vi đó."]],
["The design team will present ___ findings to the board next week.", ["its", "Tuần tới, nhóm thiết kế sẽ trình bày những phát hiện của mình trước hội đồng quản trị.", {"itself": "Đại từ phản thân dùng để nhấn mạnh chính nhóm đó, không biểu thị quyền sở hữu.", "it": "Đại từ làm chủ ngữ hoặc tân ngữ, không thể bổ nghĩa sở hữu cho findings.", "it is": "Cụm này là chủ ngữ và động từ, làm đứt cấu trúc present ... findings."}, "The design team will present its findings to the board next week.", "Findings cần từ chỉ sở hữu đứng trước. The design team được xem như một đơn vị nên dùng its, không có dấu nháy."]],
["The new packing line has enabled us ___ waste significantly.", ["to reduce", "Dây chuyền đóng gói mới đã giúp chúng tôi giảm đáng kể lượng chất thải.", {"reduce": "Sau enable us phải có to trước động từ.", "reduced": "Phân từ quá khứ không diễn đạt hành động mà chúng tôi có thể thực hiện.", "reducing": "Enable không dùng mẫu enable someone doing something."}, "The new packing line has enabled us to reduce waste significantly.", "Cấu trúc enable someone to do something diễn tả việc tạo điều kiện cho ai làm gì. Us là tân ngữ nên tiếp theo là to reduce."]],
["The assistant checked each carton ___ before sealing it.", ["individually", "Người trợ lý kiểm tra riêng từng thùng trước khi dán kín.", {"individuality": "Danh từ chỉ nét riêng biệt, không diễn tả cách kiểm tra.", "individuals": "Danh từ số nhiều chỉ các cá nhân, không bổ nghĩa cho checked.", "individual": "Tính từ có thể đứng trong each individual carton, không đứng sau carton ở đây."}, "The assistant checked each carton individually before sealing it.", "Individually bổ nghĩa cho checked và nhấn mạnh từng thùng được kiểm tra riêng. Each carton đã là tân ngữ hoàn chỉnh."]],
["No changes can be made once the invitation cards ___ printed.", ["have been", "Khi thiệp mời đã được in xong thì không thể thay đổi gì nữa.", {"were being": "Quá khứ tiếp diễn bị động mô tả lúc đang in trong quá khứ, trái với ý đã in xong trong quy định này.", "have": "Have printed là chủ động, khiến thiệp trở thành bên thực hiện việc in.", "will": "Will printed sai dạng động từ. Mệnh đề thời gian này cần thể bị động."}, "No changes can be made once the invitation cards have been printed.", "Thiệp là vật được in nên dùng bị động. Once nhấn mạnh thời điểm việc in hoàn tất, phù hợp với have been printed trong mệnh đề thời gian."]],
["A complimentary breakfast is included in the room ___.", ["rate", "Giá phòng đã bao gồm bữa sáng miễn phí.", {"wage": "Wage là tiền công trả cho người lao động.", "interest": "Interest có thể là tiền lãi, không phải giá thuê phòng.", "speed": "Speed chỉ tốc độ, không liên quan đến khoản tiền lưu trú."}, "A complimentary breakfast is included in the room rate.", "Room rate là mức giá khách trả cho phòng. Included in cho biết bữa sáng nằm trong mức giá đó."]],
["The manufacturer intends to phase ___ its older models by December.", ["out", "Nhà sản xuất dự định ngừng dần các mẫu cũ chậm nhất vào tháng Mười Hai.", {"along": "Along diễn tả hướng dọc theo, không tạo cụm động từ chỉ ngừng sản phẩm.", "behind": "Behind chỉ vị trí phía sau hoặc sự chậm trễ.", "over": "Muốn nói chuyển sang mẫu khác thường dùng switch over to, không dùng phase over với nghĩa loại bỏ."}, "The manufacturer intends to phase out its older models by December.", "Phase out nghĩa là loại bỏ dần theo kế hoạch. Older models là những sản phẩm sẽ ngừng sản xuất và by December nêu hạn hoàn tất."]],
["___ the high cost of materials, the builder stayed within budget.", ["Despite", "Dù chi phí vật liệu cao, nhà thầu vẫn không vượt ngân sách.", {"Because": "Because cần mệnh đề và nêu nguyên nhân, trong khi câu nhấn mạnh sự tương phản.", "Even though": "Cần viết even though materials were expensive để có chủ ngữ và động từ.", "Whereas": "Whereas dùng để đối chiếu hai mệnh đề, nhưng phần trước dấu phẩy không có động từ."}, "Despite the high cost of materials, the builder stayed within budget.", "The high cost of materials là cụm danh từ. Despite đứng trước cụm này để nêu trở ngại trái với kết quả stayed within budget."]],
["Every applicant is required to provide two professional ___.", ["references", "Mỗi ứng viên phải cung cấp thông tin của hai người có thể nhận xét về năng lực làm việc của mình.", {"refers": "Động từ ngôi thứ ba số ít, không đếm được bằng two.", "refer": "Động từ chỉ việc giới thiệu hoặc đề cập, không phải danh từ chỉ người tham chiếu.", "referring": "Dạng thêm ing không phải danh từ số nhiều mà two yêu cầu."}, "Every applicant is required to provide two professional references.", "Trong tuyển dụng, professional references là người hoặc thư xác nhận năng lực nghề nghiệp. Sau two cần một danh từ đếm được số nhiều."]],
["The factory has operated continuously ___ the merger six years ago.", ["since", "Nhà máy hoạt động liên tục kể từ vụ sáp nhập cách đây sáu năm.", {"over": "Over the past six years nêu khoảng thời gian, nhưng the merger là một sự kiện làm mốc.", "while": "While thường nối với mệnh đề diễn tả hai việc song song, không đánh dấu thời điểm bắt đầu.", "among": "Among chỉ quan hệ trong một nhóm, không chỉ thời gian từ một sự kiện đến nay."}, "The factory has operated continuously since the merger six years ago.", "Has operated nối quá khứ với hiện tại. The merger là mốc bắt đầu nên dùng since. Six years ago xác định khi vụ sáp nhập diễn ra."]],
["Please notify reception ___ if you notice a leak.", ["immediately", "Nếu phát hiện chỗ rò rỉ, xin báo ngay cho lễ tân.", {"immediacy": "Danh từ chỉ tính cấp thiết, không bổ nghĩa cho notify.", "more immediate": "Cụm tính từ so sánh hơn, vừa sai chức năng vừa không có đối tượng so sánh.", "immediate": "Tính từ này cần danh từ như immediate action."}, "Please notify reception immediately if you notice a leak.", "Immediately là trạng từ trả lời câu hỏi cần báo khi nào. Trạng từ có thể đứng sau cụm động từ và tân ngữ notify reception."]],
["Had we known about the roadworks, we ___ a different route.", ["would have taken", "Nếu biết trước có công trình sửa đường, chúng tôi đã đi đường khác.", {"are taking": "Hiện tại tiếp diễn nói về kế hoạch hoặc việc đang diễn ra, không diễn tả kết quả quá khứ giả định.", "will take": "Tương lai đơn nói đến lựa chọn còn có thể thực hiện.", "take": "Hiện tại đơn thường chỉ thói quen, không phù hợp với điều đã không xảy ra."}, "Had we known about the roadworks, we would have taken a different route.", "Had we known là cách đảo của If we had known. Điều kiện trái với quá khứ cần kết quả giả định would have cộng phân từ taken."]],
["The recycling bins are located ___ the loading dock and the rear exit.", ["between", "Các thùng tái chế nằm giữa khu bốc dỡ hàng và lối ra phía sau.", {"beyond": "Beyond là ở phía bên kia, không biểu thị vị trí ở giữa.", "among": "Among thường chỉ vị trí trong một nhóm, không tạo cặp among A and B như câu này.", "throughout": "Throughout chỉ sự phân bố khắp một khu vực, không xác định khoảng giữa hai mốc."}, "The recycling bins are located between the loading dock and the rear exit.", "Between A and B xác định vị trí ở khoảng giữa hai mốc cụ thể. Từ and nối hai mốc trong câu."]],
["This is the ___ durable fabric in our outdoor collection.", ["most", "Đây là loại vải bền nhất trong bộ sưu tập đồ ngoài trời của chúng tôi.", {"much": "Much thường tăng mức độ cho dạng so sánh hơn như much more durable.", "more": "More durable so sánh hai đối tượng. Ở đây phạm vi là toàn bộ bộ sưu tập.", "many": "Many chỉ số lượng và cần danh từ đếm được số nhiều."}, "This is the most durable fabric in our outdoor collection.", "So sánh một loại vải với toàn bộ bộ sưu tập cần so sánh nhất. Với durable dùng the most durable."]],
["Only staff with valid identification may ___ the restricted area.", ["enter", "Chỉ nhân viên có giấy tờ tùy thân hợp lệ mới được vào khu vực hạn chế.", {"entering": "Dạng ing không thể đứng trực tiếp sau may.", "entered": "Quá khứ hoặc phân từ không đứng trực tiếp sau động từ khuyết thiếu.", "entrance": "Danh từ nghĩa là lối vào, trong khi câu cần hành động được phép thực hiện."}, "Only staff with valid identification may enter the restricted area.", "May diễn tả sự cho phép và theo sau là động từ nguyên mẫu không to. Enter nhận trực tiếp tân ngữ the restricted area."]],
["The final payment is ___ within ten days of delivery.", ["due", "Khoản thanh toán cuối cùng phải được trả trong vòng mười ngày kể từ khi giao hàng.", {"likely to": "Likely to cần một động từ tiếp theo, chẳng hạn be paid.", "owing to": "Owing to có nghĩa do hoặc bởi vì, không diễn tả thời hạn thanh toán.", "bound to": "Bound to cũng cần một động từ nguyên mẫu sau to."}, "The final payment is due within ten days of delivery.", "Payment is due cho biết khoản tiền đến hạn phải trả. Within ten days of delivery xác định thời hạn tính từ ngày giao."]],
["Customers are encouraged to take ___ of our early booking discount.", ["advantage", "Khách hàng được khuyến khích tận dụng ưu đãi giảm giá khi đặt sớm.", {"attention": "Cụm thường dùng là pay attention to, nghĩa là chú ý đến.", "careful": "Careful là tính từ. Take care of dùng danh từ care và mang nghĩa chăm sóc hoặc xử lý.", "interest": "Muốn nói quan tâm đến điều gì dùng take an interest in."}, "Customers are encouraged to take advantage of our early booking discount.", "Take advantage of something là tận dụng một cơ hội hoặc quyền lợi. Ở đây quyền lợi là giá ưu đãi khi đặt sớm."]],
["The consultant recommended that the company ___ its return policy.", ["simplify", "Chuyên gia tư vấn đề nghị công ty đơn giản hóa chính sách đổi trả.", {"simplifying": "Dạng ing phù hợp với recommended simplifying nếu bỏ that the company.", "simplification": "Danh từ chỉ sự đơn giản hóa, không thể làm vị ngữ ở đây.", "simplifies": "Đây là dạng hiện tại đơn ngôi thứ ba, còn cấu trúc giả định đang kiểm tra dùng dạng gốc."}, "The consultant recommended that the company simplify its return policy.", "Sau recommended that mang nghĩa đề xuất, mệnh đề giả định dùng động từ nguyên mẫu simplify kể cả khi chủ ngữ là the company. Cũng có thể dùng should simplify."]],
["All three designs meet the technical ___ set out in the brief.", ["requirements", "Cả ba thiết kế đều đáp ứng các yêu cầu kỹ thuật nêu trong bản mô tả dự án.", {"requiring": "Phân từ chủ động diễn tả việc đòi hỏi thứ gì đó, không phải danh từ chỉ tiêu chí.", "requires": "Động từ ngôi thứ ba số ít không thể đứng sau the technical.", "required": "Phân từ nghĩa là bắt buộc, vẫn cần một danh từ theo sau."}, "All three designs meet the technical requirements set out in the brief.", "Meet requirements nghĩa là đáp ứng yêu cầu. Technical là tính từ bổ nghĩa cho danh từ, còn set out in the brief cho biết các yêu cầu được nêu ở đâu."]],
["___ you need a parking permit, please contact security.", ["Should", "Nếu cần giấy phép đỗ xe, vui lòng liên hệ bộ phận an ninh.", {"Across": "Giới từ chỉ sự băng qua hoặc phạm vi, không dẫn mệnh đề điều kiện.", "Despite": "Despite cần danh từ hoặc dạng ing và diễn tả sự nhượng bộ.", "During": "During đi với cụm danh từ chỉ thời gian, không đứng trước you need."}, "Should you need a parking permit, please contact security.", "Should you need là cách diễn đạt điều kiện trang trọng tương đương If you need. Sau should là chủ ngữ you rồi đến động từ gốc need."]],
["The issue was resolved without ___ the afternoon service.", ["interrupting", "Sự cố đã được giải quyết mà không làm gián đoạn dịch vụ buổi chiều.", {"to interrupt": "Động từ nguyên mẫu có to không đứng ngay sau without.", "interrupt": "Dạng nguyên mẫu không thể làm bổ ngữ của giới từ này.", "interrupted": "Phân từ quá khứ không thể vừa theo sau without vừa nhận tân ngữ trực tiếp theo cách này."}, "The issue was resolved without interrupting the afternoon service.", "Without là giới từ. Khi theo sau bằng hành động, dùng dạng ing. Interrupting nhận tân ngữ the afternoon service."]],
["Our customer base has grown steadily as a result ___ local advertising.", ["of", "Lượng khách hàng của chúng tôi tăng đều nhờ quảng cáo tại địa phương.", {"in": "Result in là động từ dẫn tới kết quả, trong khi a result ở đây là danh từ.", "to": "Không dùng as a result to để giới thiệu nguyên nhân. Có thể dùng due to nếu đổi cả cụm.", "for": "For có thể nêu mục đích nhưng không hoàn thành cụm as a result of."}, "Our customer base has grown steadily as a result of local advertising.", "As a result of đứng trước danh từ chỉ nguyên nhân. Local advertising là hoạt động dẫn đến tăng trưởng."]],
["The team completed the survey ahead of ___.", ["schedule", "Nhóm đã hoàn thành cuộc khảo sát sớm hơn dự kiến.", {"agenda": "Agenda là danh sách nội dung cuộc họp, không phải tiến độ thực hiện khảo sát.", "appointment": "Appointment là một cuộc hẹn, không phải kế hoạch thời gian của dự án.", "calendar": "Calendar là lịch ngày tháng. Cụm cố định để nói hoàn thành sớm là ahead of schedule."}, "The team completed the survey ahead of schedule.", "Ahead of schedule nghĩa là hoàn thành trước tiến độ đã định. Cụm đối lập là behind schedule."]],

["THPT-2026-0",["works","Nếu mọi người cùng chung tay, chúng ta sẽ tạo nên sự thay đổi ở trường mình.",{"work":"Everyone mang nghĩa nhiều người nhưng về ngữ pháp là số ít. Work thiếu đuôi s trong mệnh đề if này.","worked":"Worked thường đi với would make trong câu giả định. Ở đây will make nói về kết quả có thể xảy ra.","have worked":"Have không hòa hợp với everyone. Ngay cả khi muốn dùng hiện tại hoàn thành cũng cần has."},"If everyone works together, we will make a difference at our school."]],
["THPT-2026-1",["knowledge","Mục tiêu chính là giúp học sinh hiểu biết sâu rộng hơn về ô nhiễm nhựa.",{"focus":"Focus thường đi với on. Mục tiêu là mở rộng kiến thức chứ không phải phạm vi tập trung.","attention":"Ta thường nói draw students’ attention to, không dùng expand students’ attention of.","emphasis":"Emphasis thường đi với on trong put emphasis on, không đi với of để chỉ kiến thức."},"The primary goal is to expand students’ knowledge of plastic pollution."]],
["THPT-2026-2",["installed","Để đạt mục tiêu này, trường sẽ cho lắp các thùng rác được phân biệt bằng màu ở sân trường.",{"install":"Have someone install cần người thực hiện trước install. Thùng rác là vật được lắp.","being installed":"Being installed nhấn mạnh quá trình đang diễn ra. Mẫu nhờ hoàn thành việc lắp đặt ở đây dùng have something installed.","installing":"Installing khiến thùng rác thành chủ thể thực hiện việc lắp đặt."},"To achieve this, the school will have colour-coded bins installed in the schoolyard."]],
["THPT-2026-3",["sort","Ngoài ra, trường sẽ tổ chức các buổi hướng dẫn xử lý rác để dạy học sinh phân loại đồ nhựa đúng cách.",{"catch":"Catch out thường là phát hiện ai mắc lỗi hoặc khiến ai bất ngờ, không chỉ phân loại vật liệu.","check":"Check out có thể là xem xét, nhưng không nêu thao tác chia rác theo loại để tái sử dụng.","fill":"Fill out thường là điền biểu mẫu, không phải tách riêng nhựa."},"Also, waste-disposal workshops will be held to teach students to sort out plastics properly."]],
["THPT-2026-4",["promote","Chúng tôi muốn khuyến khích các thói quen bền vững thông qua những hoạt động đều đặn hằng ngày.",{"protect":"Protect là bảo vệ điều đã có trước một nguy cơ. Chiến dịch muốn thúc đẩy học sinh hình thành thói quen.","provide":"Provide thường là cung cấp phương tiện hoặc dịch vụ. Người học tự hình thành thói quen qua hành động.","produce":"Produce nhấn mạnh tạo ra kết quả trực tiếp. Với chiến dịch vận động mọi người thay đổi hành vi, promote habits tự nhiên hơn."},"We aim to promote sustainable habits through consistent daily activities."]],
["THPT-2026-5",["cooperation","Sự hợp tác của bạn là yếu tố thiết yếu để chiến dịch thành công.",{"cooperate":"Cooperate là động từ. Sau tính từ sở hữu your cần danh từ làm chủ ngữ.","cooperatively":"Cooperatively là trạng từ chỉ cách thức, không gọi tên sự hợp tác.","cooperative":"Cooperative thường là tính từ. Khi là danh từ, nó chỉ hợp tác xã, không đúng nghĩa cần diễn đạt."},"Your cooperation is essential for success."]],
["THPT-2026-6",["d – b – c – a – e","Kính gửi ông Trần, chúng tôi rất vui thông báo ông đã được chọn nhận học bổng Pinnacle năm học 2026–2027. Thành tích của ông trong quá trình tuyển chọn thể hiện sự tận tâm và tiềm năng. Học bổng đài thọ toàn bộ học phí của chương trình và trợ cấp 500 đô la mỗi tháng. Để nhận học bổng, vui lòng ký thỏa thuận đính kèm và nộp trước ngày 15 tháng 7. Nếu có thắc mắc về các điều khoản hoặc điều kiện, xin liên hệ phòng tuyển sinh. Trân trọng.",{"d – c – e – a – b":"Đặt e trước hướng dẫn nhận học bổng khiến lời mời liên hệ đến quá sớm, còn lời khen b bị tách khỏi thông báo trúng tuyển.","d – e – b – c – a":"E chuyển sang giải đáp thắc mắc ngay sau thông báo, trước khi thư nêu quyền lợi và thủ tục cần giải đáp.","d – a – e – b – c":"A yêu cầu ký trước khi c nêu giá trị học bổng. Sau lời kết e, thư lại quay về lý do trúng tuyển và quyền lợi."},"Dear Mr Tran, It is our great pleasure to inform you that you have been selected as a recipient of the Pinnacle Scholarship for the 2026-2027 academic year. Your performance during the selection process reflects dedication and potential. The grant covers full tuition for the programme and a monthly allowance of $500. To accept this scholarship, please sign the attached agreement and submit it before 15 July. Should you have questions regarding the terms or conditions, please contact our admissions office. Yours sincerely,"]],
["THPT-2026-7",["b – c – a","Khách nói “Tôi đã đặt vé trực tuyến cho buổi hòa nhạc cuối tuần này nhưng chưa nhận được email xác nhận.” Nhân viên đáp “Xin cho tôi xem biên lai, tôi sẽ kiểm tra ngay.” Khách nói “Đây ạ. Cảm ơn bạn đã giúp đỡ.”",{"b – a – c":"Here you are ở a là hành động đưa biên lai, nên phải có yêu cầu ở c trước đó.","a – b – c":"Khách đưa biên lai và cảm ơn trước khi trình bày sự cố, rồi nhân viên mới yêu cầu xem biên lai.","a – c – b":"A đáp lại một yêu cầu chưa xuất hiện. B nêu lý do cần giúp nhưng lại đứng cuối."},"Customer: I’ve booked an online ticket for the concert this weekend, but haven’t got the confirmation email. Assistant: Please show me the receipt and I’ll check it immediately. Customer: Here you are. Thanks for your help."]],
["THPT-2026-8",["b – c – a – e – d","Nhà thông minh đã trở thành một phần thiết yếu của đời sống hiện đại, giúp con người quản lý không gian sống hiệu quả hơn. Các hệ thống tích hợp đem lại tiện ích như tắt lò từ xa hay khóa cửa chỉ bằng một lần chạm trên điện thoại. Tuy nhiên, sự tiện lợi ấy tiềm ẩn rủi ro vì mỗi thiết bị kết nối đều có thể là lối vào để kẻ xấu đánh cắp dữ liệu nhạy cảm. Trong một số vụ việc gần đây, bộ định tuyến ít được cập nhật hoặc mật khẩu mặc định chưa đổi đã khiến người lạ có thể nghe lén các cuộc trò chuyện riêng tư trong gia đình. Người đầu tư vào thiết bị thông minh nên cân nhắc sức hấp dẫn của tự động hóa với thời gian và công sức cần thiết để bảo vệ mạng gia đình.",{"e – d – c – a – b":"E nêu sự cố và d đưa lời khuyên trước khi b giới thiệu chủ đề nhà thông minh. Câu mở đề lại bị đặt cuối.","c – a – d – b – e":"C mở bằng The integrated systems khi chưa có b giới thiệu đối tượng. D kết luận trước ví dụ e.","d – e – b – c – a":"D đưa khuyến nghị trước khi cân nhắc lợi ích và rủi ro. E đáng lẽ phải minh họa cho rủi ro ở a."},"Smart homes have become essential features of modern life, transforming how individuals manage their domestic environments efficiently. The integrated systems offer convenience, such as turning off the oven from afar or locking doors with a single smartphone tap. The convenience, however, carries inherent risks, because every connected device is a potential entry point for hackers to steal sensitive data. A poorly updated router or a default password left unchanged has, in several recent reported cases, allowed strangers to listen in on private family conversations. Anyone investing in smart hardware should carefully weigh the appeal of automation against the time and care required to keep a home network secure."]],
["THPT-2026-9",["b – e – a – d – c","Celine hỏi “Mình đang tính nghỉ một năm trước khi học tiếp. Bạn nghĩ sao?” Steward đáp “Nếu là bạn, mình sẽ vào đại học ngay sau khi tốt nghiệp phổ thông.” Celine hỏi “Sao bạn lại nói vậy?” Steward giải thích “Làm thế thì việc học của bạn sẽ không bị gián đoạn.” Celine đáp “Cảm ơn nhé. Mình sẽ suy nghĩ thêm.”",{"b – d – a – e – c":"D đưa lý do trước khi Steward nêu lời khuyên. A cần hỏi về quan điểm vừa nêu ở e.","a – d – b – e – c":"Why do you say so? mở đầu mà chưa có phát biểu để so thay thế. B mới là câu đặt vấn đề.","a – e – b – d – c":"Celine mở đầu bằng yêu cầu giải thích rồi mới kể dự định nghỉ một năm. Như vậy lời khuyên ở e thiếu ngữ cảnh."},"Celine: I’ve been considering taking a gap year. What’s your view? Steward: If I were you, I would go to university right after graduating from high school. Celine: Why do you say so? Steward: The thing is, your studies won’t be interrupted. Celine: Thanks. I’ll think about it."]],
["THPT-2026-10",["c – e – b – a – d","Sau nhiều năm số người sở hữu xe cá nhân tăng không kiểm soát, việc đi làm ở Stoneville trở nên chậm nhất vùng. Chính quyền áp dụng một biện pháp đơn giản nhưng gây tranh cãi là thu phí chống ùn tắc. Người lái xe vào khu trung tâm phải trả phí và số tiền thu được dành cho làn xe đạp và các tuyến xe buýt. Dữ liệu sơ bộ quý đầu cho thấy thời gian chậm trễ giờ cao điểm giảm 15% và không khí ở các phường trung tâm sạch hơn rõ rệt. Kết quả khả quan cho thấy chương trình có thể được mở rộng sang các quận khác.",{"b – a – d – e – c":"B mô tả cách thu phí khi e chưa giới thiệu chính sách. C đặt cuối lại quay về vấn đề ban đầu sau khi đã nói đến mở rộng.","e – b – d – c – a":"D nhắc the encouraging outcomes trước khi a công bố kết quả. C còn chen giữa kết luận và số liệu.","a – e – d – c – b":"A mở bằng số liệu mà chưa nêu chính sách tạo ra thay đổi. Sau d lại quay về mô tả cách thu phí ở b."},"Years of unchecked expansion of private vehicle ownership had rendered the commute in Stoneville the slowest in the region. The city authorities implemented a simple yet controversial intervention: charging a congestion fee. Motorists entering the central zone had to pay a fee, with the generated revenue allocated for cycle lanes and bus routes. Early data from the first quarter revealed a fifteen percent reduction in peak-hour delays and noticeably cleaner air across central wards. The encouraging outcomes suggested that the scheme would be expanded to other districts."]],
["THPT-2026-11",["to conclude that whoever sits behind the wheel must be doing well","Khi một chiếc Lamborghini bóng bẩy lướt qua, việc nghĩ rằng người ngồi sau tay lái hẳn đang làm ăn phát đạt là điều bình thường.",{"for concluding that the person must be doing well behind the wheel":"It is normal for cần một chủ thể rồi đến to do. For concluding không khớp mẫu này. Doing well behind the wheel còn dễ bị hiểu là lái xe giỏi.","a good conclusion about whoever sits behind the wheel must be":"Must be bị bỏ lửng. Cụm danh từ a good conclusion cũng không nối được trực tiếp sau normal ở đây.","a good conclusion about the wheel behind which the person must sit":"Câu chuyển sang kết luận về chiếc vô lăng thay vì khả năng tài chính của người lái và không hoàn thành mẫu it is normal to."},"When a sleek Lamborghini glides past, it is normal to conclude that whoever sits behind the wheel must be doing well."]],
["THPT-2026-12",["who have committed a disproportionate share of their monthly pay","Thực tế, nhiều người lái xe sang chỉ có thu nhập khiêm tốn nhưng đã dành một phần quá lớn tiền lương hằng tháng cho đặc quyền được người khác nhìn thấy mình ngồi trong chiếc xe như vậy.",{"a disproportionate share of whose monthly pay is committed":"Đây là cách diễn đạt bị động với whose và chủ ngữ a disproportionate share. Cách này cũng có cơ sở ngữ pháp và nghĩa gần A. Khóa chấm chọn A, dùng who have committed để nhấn mạnh lựa chọn chi tiêu của người lái.","whose monthly pay is disproportionately committed to sharing":"Sharing đưa thêm ý chia sẻ lương. Sharing to the privilege không tạo cụm chỉ việc dành tiền cho một mục đích.","who are committed to sharing their monthly pay disproportionately":"Are committed to sharing nghĩa là cam kết chia sẻ, khác với have committed money to something là đã dành tiền cho việc đó."},"A large number of those who drive luxury vehicles are, in fact, only modest earners who have committed a disproportionate share of their monthly pay to the privilege of being seen in such a car."]],
["THPT-2026-13",["Beyond that, you know nothing at all","Ngoài điều đó ra, bạn hoàn toàn không biết gì thêm.",{"You know that it is beyond nothing at all":"Beyond nothing at all không diễn đạt ranh giới giữa thông tin đã biết và phần còn thiếu. That ở đây phải chỉ khoản tiền vừa nêu.","Beyond your knowledge, that is nothing":"Beyond your knowledge chuyển trọng tâm sang điều ngoài tầm hiểu biết. That is nothing lại phủ nhận giá trị của chính dữ kiện đã có.","Beyond that, nothing is unknown to you":"Nothing is unknown là phủ định kép, nghĩa là bạn biết hết. Tác giả cho rằng giá chiếc xe không cho biết tài sản còn lại."},"Beyond that, you know nothing at all."]],
["THPT-2026-14",["so we instead rely on their outward appearances","Chẳng ai đi đâu cũng trưng bản sao kê tiền tiết kiệm, nên ta đành dựa vào những biểu hiện bên ngoài như túi xách, biệt thự nghỉ dưỡng hay bài đăng mạng xã hội để đoán xem ai đang ăn nên làm ra.",{"instead they rely on the appearances on the outside":"Instead là trạng từ, không tự nối hai mệnh đề độc lập bằng dấu phẩy. They cũng chuyển khỏi góc nhìn we của người đánh giá.","instead of their reliable outward appearances":"Instead of đi với danh từ nhưng ở đây cần một mệnh đề giải thích hệ quả. Reliable còn gán độ tin cậy cho dấu hiệu mà tác giả hoài nghi.","yet they appear reliable on the outside instead":"Appear reliable nghĩa là trông đáng tin cậy. Ý cần diễn đạt là chúng ta dựa vào dấu hiệu gì để đánh giá sự giàu có."},"Nobody walks around displaying a printout of their savings, so we instead rely on their outward appearances – handbags, holiday villas, posts on social networks – to decide who is prospering."]],
["THPT-2026-15",["However, the reality is that authentic wealth refuses to advertise itself","Tuy nhiên, sự thật là của cải đích thực không tự phô bày.",{"Indeed, wealth in reality is advertised as the refusal of authenticity itself":"Indeed tiếp nối ý quảng bá, trong khi câu sau nói của cải ẩn trong những món người ta không mua. Refusal of authenticity còn đảo nghĩa của authentic wealth.","Real wealth itself, in reality, is advertised to refuse to be authentic":"Is advertised biến của cải thật thành thứ được quảng bá, trái với It hides ngay sau đó.","Authentic advertisements are, therefore, the refusal of real wealth itself":"Đổi chủ thể thành quảng cáo chân thực khiến It ở câu kế tiếp không còn quy chiếu tự nhiên đến wealth."},"However, the reality is that authentic wealth refuses to advertise itself."]],
["Design students discuss packaging Introduction needs a clearer ___",["aim","Cô ấy cho rằng phần mở đầu tốt, nhưng chúng ta cần một mục tiêu rõ ràng hơn.",{},"She thought the opening was good, but we need a clearer aim.","But chuyển từ lời khen sang điểm cần sửa. Sau a clearer cần danh từ số ít aim. Waste là chủ đề nhóm chọn để thu hẹp mục tiêu."]],
["Design students discuss packaging Material used for alternative box",["cardboard","Tôi so sánh khay nhựa với một chiếc hộp làm bằng bìa các tông.",{},"I compared the plastic tray with a box made from cardboard.","Alternative box là thiết kế thứ hai. Plastic mô tả khay cũ. Made from dẫn tới vật liệu cần điền là cardboard."]],
["Design students discuss packaging What improved most with the new design?",["Space efficiency","Thiết kế mới cải thiện rõ nhất điều gì? — Hiệu quả sử dụng không gian.",{"Weight":"Lúc đầu người nói dự đoán hộp nhẹ hơn, nhưng kết quả đo cho thấy khối lượng hầu như không đổi.","Customer satisfaction":"Mức độ hài lòng chỉ là một trong ba chủ đề ban đầu. Chưa có kết quả khảo sát khách hàng về thiết kế mới."},"What improved most with the new design? — Space efficiency.","Thể tích giảm gần một phần ba nên mỗi chuyến chở được nhiều sản phẩm hơn. Đó là lợi ích về không gian."]],
["Design students discuss packaging Visual proposed to illustrate space savings",["diagram","Chúng ta nên minh họa điều đó bằng sơ đồ thay vì bảng số liệu.",{},"We should show that in a diagram rather than a table.","That chỉ mức tiết kiệm không gian vừa nêu. Rather than đặt phương án bị loại phía sau nên chọn diagram, không chọn table."]],
["Design students discuss packaging Why are two shops left out?",["They no longer stock the product.","Vì sao hai cửa hàng bị loại khỏi mẫu khảo sát? — Họ không còn bán sản phẩm này.",{"They charge too much.":"Không có thông tin về giá bán tại hai cửa hàng. Chi phí chỉ xuất hiện ở phần nói về mục tiêu dự án.","They declined to comment.":"Ngừng bán sản phẩm khác với từ chối trả lời. Không ai nói hai cửa hàng không muốn hợp tác."},"Why are two shops left out? — They no longer stock the product.","Tám cửa hàng được ghé thăm nhưng hai nơi had stopped selling the product. Vì thế dữ liệu sử dụng chỉ còn từ sáu cửa hàng."]],
["Design students discuss packaging Part frequently criticised",["lid","Tất cả đều đồng ý rằng vấn đề chính của bao bì ban đầu nằm ở phần nắp.",{},"They all agreed that the main problem with the original package was the lid.","It often came loose giải thích vì sao bộ phận này bị phàn nàn. It chỉ lid, còn loose là tình trạng lỏng chứ không phải tên bộ phận."]],
["Design students discuss packaging One type of score to simplify interviews",["rating","Giảng viên muốn chúng tôi thay ba câu hỏi bằng một lượt chấm điểm duy nhất trên thang từ một đến mười.",{},"The tutor wants us to replace three of them with a single rating on a scale of one to ten.","Replace A with B đặt phương án mới sau with. Rating là điểm đánh giá, còn scale là thang đo dùng để cho điểm."]],
["Design students discuss packaging Why approach the drivers?",["They regularly handle the goods.","Tại sao nên hỏi các tài xế? — Họ thường xuyên tiếp xúc và xử lý hàng hóa.",{"They designed the lid.":"Tài xế được hỏi vì có kinh nghiệm vận chuyển. Không có căn cứ họ thiết kế nắp.","They manage the shops.":"Nhóm đã thu thập phản hồi từ cửa hàng. Tài xế là nhóm khác, không được giới thiệu là quản lý cửa hàng."},"Why approach the drivers? — They regularly handle the goods.","Handle the cartons daily cho thấy tài xế trực tiếp làm việc với các thùng hàng mỗi ngày nên có thể nhận ra hư hỏng."]],
["Design students discuss packaging Environmental factor for next test",["moisture","Chúng ta cũng cần thử xem vật liệu phản ứng thế nào với độ ẩm.",{},"We also need to test how the material responds to moisture.","Sau responds to là tác nhân môi trường moisture. Chamber là buồng thử nghiệm, không phải điều kiện được kiểm tra."]],
["Design students discuss packaging Day slides will be sent",["Tuesday","Được, mình sẽ gửi bạn bản nháp vào thứ Ba, trước buổi thử nghiệm của bạn.",{},"Yes, and I'll send you a draft on Tuesday, before your test.","Draft chỉ bản nháp các trang trình chiếu vừa được nhắc tới. Wednesday là ngày dự định đặt buồng thử, còn Tuesday mới là ngày gửi."]],
["Elm Bank • Retirement seminar Who may accompany an employee?",["A partner","Ai có thể đi cùng nhân viên? — Người bạn đời của họ.",{"A tour guide":"Tour guide là hướng dẫn viên du lịch. Sự kiện này là hội thảo về hưu trí.","A new client":"Thư mời dành cho nhân viên và bạn đời, không nhắc khách hàng mới.","A visiting lecturer":"Diễn giả khách mời có thể thuyết trình ở hội thảo nhưng không được nêu là người đi cùng nhân viên."},"Who may accompany an employee? — A partner","May also invite cho phép nhân viên sắp nghỉ hưu mời thêm một người. Trong ngữ cảnh gia đình và nghỉ hưu, a partner là bạn đời."]],
["Elm Bank • Retirement seminar What must participants do?",["reserve online","Người tham gia cần làm gì? — Đặt chỗ trực tuyến.",{"confirm attendance by email":"Online không xác định phải gửi email. Xác nhận tham dự cũng khác với đặt chỗ.","bring a bicycle":"Cycle không xuất hiện trong thông báo. Người tham dự không được yêu cầu mang xe đạp.","submit a licence":"Không có yêu cầu nộp giấy phép hay bằng lái để dự hội thảo."},"What must participants do? — reserve online","Please reserve online là lời yêu cầu trực tiếp. Reserve ở đây nghĩa là giữ chỗ dự hội thảo."]],
["Elm Bank • Retirement seminar What is provided to attendees?",["planning worksheets","Người tham dự được phát gì? — Phiếu lập kế hoạch.",{"puncture kits":"Puncture kits dùng để vá lốp, không liên quan đến kế hoạch nghỉ hưu.","route maps":"Route maps dùng để chỉ đường. Training suite chỉ là địa điểm họp, không có chuyến đi.","stall numbers":"Stall numbers là số gian hàng, không phù hợp với buổi tư vấn hưu trí."},"What is provided to attendees? — planning worksheets","All participants will receive cho biết vật được phát cho mọi người. At no charge bổ sung rằng phiếu này miễn phí."]],
["From: Hill Cycles What is being advertised or confirmed?",["Repair clinic","Thư đang xác nhận sự kiện nào? — Buổi hướng dẫn sửa xe.",{"Vendor briefing":"Vendor briefing là buổi phổ biến thông tin cho người bán hàng, không phải lớp thực hành kỹ thuật.","Holiday presentation":"Thư không giới thiệu kỳ nghỉ. Saturday là ngày tổ chức lớp.","Book signing":"Không có tác giả hay sách. Vật được phát là bộ vá lốp."},"What is being advertised or confirmed? — Repair clinic","Your registration xác nhận người nhận đã đăng ký. Repair clinic trong tiêu đề được giải thích bằng việc hướng dẫn vá lốp."]],
["From: Hill Cycles What skill will participants learn?",["Fixing a tyre","Người tham gia sẽ học kỹ năng gì? — Sửa lốp xe.",{"Building an engine":"Engine là động cơ. Hướng dẫn chỉ đề cập lốp xe đạp.","Ordering online":"Việc đăng ký đã xong. Không có phần hướng dẫn đặt hàng trên mạng.","Painting a frame":"Frame là khung xe. Dụng cụ vá lốp không phải dụng cụ sơn khung."},"What skill will participants learn? — Fixing a tyre","Show how to repair a flat tyre có nghĩa là hướng dẫn khắc phục lốp bị xẹp. Fixing diễn đạt lại repairing."]],
["From: Hill Cycles Where will the event take place?",["rear workshop","Sự kiện diễn ra ở đâu? — Xưởng sửa xe phía sau.",{"upstairs gallery":"Upstairs gallery là phòng trưng bày trên lầu. Rear mô tả vị trí phía sau, không phải tầng trên.","market office":"Market office là văn phòng chợ, khác với xưởng sửa xe trong thư.","departure lounge":"Departure lounge là phòng chờ khởi hành. Không có chuyến đi nào được đề cập."},"Where will the event take place? — rear workshop","Đọc phần sau Meet us at để tìm địa điểm. Rear workshop đứng trước ngày thứ Bảy và giờ hẹn 10 giờ sáng."]],
["We recommend that each supplier ___ a sample.",["submit","Chúng tôi đề nghị mỗi nhà cung cấp gửi một mẫu sản phẩm.",{"submits":"Submits phù hợp với câu trần thuật Each supplier submits a sample. Đề kiểm tra dạng giả định sau lời đề nghị.","submitted":"Submitted diễn tả việc đã xảy ra hoặc phân từ bị động. Ở đây người nói đang yêu cầu hành động.","submitting":"Submitting không thể tự làm động từ chính cho mệnh đề sau that."},"We recommend that each supplier submit a sample.","Recommend that diễn tả đề xuất. Trong cấu trúc giả định này, động từ giữ nguyên mẫu submit dù each supplier là số ít."]],
["___ receiving approval, the team placed the order.",["Upon","Ngay khi nhận được phê duyệt, nhóm đã đặt hàng.",{"Although":"Although diễn tả nhượng bộ. Việc đặt hàng sau khi được duyệt là trình tự hợp lý, không có sự tương phản.","Whereas":"Whereas thường đối chiếu hai mệnh đề. Không có hai đối tượng hoặc tình huống để so sánh.","Unless":"Unless nghĩa là trừ khi, không diễn đạt việc nhóm hành động ngay sau khi được duyệt."},"Upon receiving approval, the team placed the order.","Upon receiving tương đương as soon as the team received. Chủ thể của receiving cũng là nhóm đặt hàng."]],
["The discount applies to purchases ___ $500.",["exceeding","Ưu đãi áp dụng cho các giao dịch mua hàng có giá trị vượt quá 500 đô la.",{"exceed":"Exceed là động từ đã chia theo chủ ngữ số nhiều trong mệnh đề cần that. Không thể bỏ that mà giữ exceed.","exceeded":"Exceeded gợi nghĩa bị vượt qua trong cấu trúc rút gọn bị động, trong khi chính giá trị giao dịch vượt ngưỡng.","exceeds":"Exceeds vừa thiếu đại từ quan hệ vừa không hòa hợp với purchases số nhiều."},"The discount applies to purchases exceeding $500.","Purchases exceeding $500 rút gọn từ purchases that exceed $500. Giao dịch đúng 500 đô la chưa vượt ngưỡng."]],
["The quote covers labor, ___ materials are billed separately.",["whereas","Báo giá đã bao gồm tiền công, còn vật liệu được tính riêng.",{"despite":"Despite có thể chỉ tương phản nhưng cần cụm danh từ hoặc V-ing, không trực tiếp nối materials are billed separately.","due to":"Due to nêu nguyên nhân và cần cụm danh từ. Hai vế ở đây đối chiếu chi phí.","in spite of":"In spite of cũng cần danh từ hoặc the fact that trước mệnh đề. Câu không có phần nối đó."},"The quote covers labor, whereas materials are billed separately.","Whereas nối hai mệnh đề hoàn chỉnh và đối chiếu khoản đã bao gồm với khoản tính riêng."]],
["What initially attracted the speaker to West?",["Lower unit prices","Ban đầu điều gì khiến người nói nghiêng về West? — Giá mỗi chiếc bàn thấp hơn.",{"Free installation":"North mới bao gồm lắp đặt. West chỉ giao đến lề đường.","Earlier delivery":"By tomorrow là hạn để West thay đổi đề nghị, không phải ngày giao hàng sớm hơn.","A longer warranty":"Không có thông tin về thời hạn bảo hành của hai bên."},"What initially attracted the speaker to West? — Lower unit prices","I’d been leaning toward West ... because their desks cost less nói rõ lý do trước khi người nói xem xét phí vận chuyển."]],
["What extra expense might West's offer involve?",["Moving furniture indoors","Đề nghị của West có thể làm phát sinh khoản nào? — Chi phí chuyển đồ đạc vào trong tòa nhà.",{"Repairing desks":"Không có thông tin bàn bị hỏng. Khoản thêm là tiền khuân vác.","Returning old stock":"Không có yêu cầu trả lại bàn cũ hay hàng tồn.","Buying tools":"Pay someone nói tới thuê nhân công, không nói phải mua dụng cụ."},"What extra expense might West's offer involve? — Moving furniture indoors","Curb là lề đường. Vì West chỉ giao tới đó, người mua phải trả tiền thuê người đưa bàn lên tầng."]],
["Under what condition might the choice change?",["West adds equivalent service","Điều kiện nào có thể làm thay đổi lựa chọn? — West bổ sung dịch vụ tương đương.",{"North raises its price":"Không có dấu hiệu North sắp tăng giá. Điều kiện sau unless nói về West.","West delivers today":"Giao ngay hôm nay không đồng nghĩa với mang hàng lên tầng và lắp đặt.","The office moves downstairs":"Văn phòng ở trên tầng là lý do phát sinh chi phí. Không có kế hoạch chuyển xuống dưới."},"Under what condition might the choice change? — West adds equivalent service","Unless West matches that service by tomorrow nghĩa là nếu chậm nhất ngày mai West không cung cấp dịch vụ tương đương North thì người nói sẽ ký với North. Đáp ứng điều kiện chỉ mở ra khả năng đổi ý."]],
["Which item is excluded from the discount?",["Delivery","Khoản nào không được giảm giá? — Phí giao hàng.",{"All lamps":"Cả 30 đèn thuộc một đơn vượt ngưỡng 25 nên đều được giảm.","The last five lamps":"25 là số lượng tối thiểu để đủ điều kiện, không phải số đèn tối đa được giảm.","Items on the second floor":"Chia hàng lên hai tầng không tách đơn nên đèn ở tầng hai vẫn được ưu đãi."},"Which item is excluded from the discount? — Delivery","Merchandise discount chỉ áp dụng cho hàng hóa. Câu Delivery costs $35 per order and is not discounted loại riêng phí giao hàng."]],
["What is the total charge?",["$575","Tổng số tiền cần trả là bao nhiêu? — 575 đô la.",{"$540":"540 đô la mới là tiền hàng sau giảm, còn thiếu 35 đô la vận chuyển.","$570":"570 đô la chỉ cộng 30 đô la vào tiền hàng đã giảm. Báo giá ghi phí cố định 35 đô la.","$635":"635 đô la cộng phí giao hàng vào giá gốc và bỏ qua ưu đãi số lượng."},"What is the total charge? — $575","Tiền đèn là 30 × 20 = 600 đô la. Giảm 10% tức 60 đô la, còn 540. Cộng một lần phí giao hàng 35 đô la được 575."]],
["Why is the vendor's confirmation important?",["The order retains its volume discount","Vì sao xác nhận của nhà cung cấp quan trọng? — Đơn hàng vẫn được giảm giá theo số lượng.",{"Payment can be delayed":"Xác nhận nói về số đơn, không gia hạn thời hạn thanh toán.","Delivery becomes free":"Một đơn vẫn mất 35 đô la vận chuyển. Không thu hai lần khác với miễn phí.","The price per lamp doubles":"Đơn giá vẫn là 20 đô la trước ưu đãi. Hai tầng không làm giá mỗi đèn tăng gấp đôi."},"Why is the vendor's confirmation important? — The order retains its volume discount","Still counts as one order xác nhận giao tới hai tầng vẫn tính chung 30 chiếc, đủ ngưỡng 25. Vì là một đơn nên phí vận chuyển cũng chỉ tính một lần."]],
["THPT-2025-18",["is costly and demanding","Theo đoạn 1, việc thực sự cắt giảm phát thải carbon vừa tốn kém vừa đòi hỏi nhiều công sức.",{"involves hiring an expert agency":"Thuê công ty sáng tạo là cách gắn nhãn dễ hơn mà tác giả đặt đối lập với cải tổ thật.","physically injures those involved":"Bruising mô tả tính căng thẳng của các cuộc họp, không nói ai bị thương.","is overlooked by corporations":"Đoạn văn phân tích chi phí và khó khăn chứ không khẳng định mọi doanh nghiệp đều bỏ qua việc giảm phát thải."},"According to paragraph 1, genuine decarbonisation is costly and demanding."]],
["THPT-2025-19",["Large-emission enterprises prefer \"net-zero\" or \"carbon-neutral\" tags on their offerings over genuine decarbonisation.","Ý chính đoạn 1 là gì? — Các doanh nghiệp phát thải lớn chuộng việc gắn nhãn “phát thải ròng bằng không” hoặc “trung hòa carbon” lên sản phẩm hơn là thực sự cắt giảm phát thải.",{"The great pressure to soothe environmental claims urges high-emitting corporations to adopt greenwashing wisely.":"Tác giả phê phán thủ thuật xoa dịu dư luận, không khuyên doanh nghiệp áp dụng nó một cách khôn ngoan.","Chief executives' opinions are divided on whether or not genuine decarbonisation should be consistently implemented.":"Ví dụ chỉ giả định một giám đốc điều hành. Không có hai nhóm lãnh đạo bất đồng quan điểm.","The exponential growth of greenwashing is attributable to the environmental benefits the strategy brings to major emitters.":"Emissions continue unsolved cho thấy ô nhiễm vẫn tiếp diễn, trái với lời khẳng định có lợi ích môi trường."},"Which of the following best summarises paragraph 1? — Large-emission enterprises prefer \"net-zero\" or \"carbon-neutral\" tags on their offerings over genuine decarbonisation."]],
["THPT-2025-20",["non-degradable electronics","Ví dụ nào về sản phẩm hoặc dịch vụ được “tẩy xanh” không xuất hiện trong bài? — Thiết bị điện tử khó phân hủy.",{"zero-impact fuel":"Zero-impact fuel nằm ngay sau petrol pumps boast. Cây xăng quảng cáo nhiên liệu không gây tác động.","guilt-free flights":"Guilt-free flights xuất hiện ở đầu danh sách quảng cáo của các hãng hàng không.","net-zero bacon":"Bacon is marketed as net-zero chính là ví dụ thịt xông khói được quảng bá là phát thải ròng bằng không."},"Which of the following is NOT stated as an example of greenwashed products or services? — non-degradable electronics"]],
["THPT-2025-21",["appealing but superficial","Trong đoạn 2, glossy gần nghĩa nhất với cách diễn đạt nào? — Bắt mắt nhưng hời hợt.",{"costly but ineffective":"Tác giả không nêu chi phí PR. Hơn nữa, hoạt động này vẫn có tác dụng trấn an dư luận.","expensive but essential":"Huge capital outlays ở đoạn 1 nói về cải tổ thực chất, không phải chi phí quảng bá.","confusing but engaging":"Nhãn xanh làm người mua yên tâm chứ không được mô tả là khó hiểu."},"The word glossy in paragraph 2 mostly means appealing but superficial"]],
["THPT-2025-22",["oil and gas giants","Đại từ They ở đoạn 2 chỉ ai? — Các tập đoàn dầu khí lớn.",{"the United States":"Hoa Kỳ là địa bàn áp dụng quy định ở câu trước, không phải chủ thể đang mở rộng khoan dầu.","rules on environmental claims":"Rules là những quy định bị siết chặt, không thể tự thay đổi chiến thuật truyền thông.","regulators in Europe":"Cơ quan quản lý tìm cách kiểm soát quảng cáo, không phải bên phô trương đầu tư vào năng lượng tái tạo."},"The word They in paragraph 2 refers to oil and gas giants"]],
["THPT-2025-23",["Genuine efforts to reduce emissions cannot take the place of rhetoric without greenwashing being uncovered.","Câu nào diễn đạt đúng nhất ý được gạch chân ở đoạn 3? — Nếu không vạch trần hành vi tẩy xanh, những nỗ lực giảm phát thải thực chất không thể thay thế lời nói suông.",{"Not until genuine efforts to cut down on emissions are recognised could the truth about greenwashing be concealed.":"Concealed nghĩa là bị che giấu, đảo ngược yêu cầu phơi bày sự thật trong exposing.","No sooner had empty resolutions minimised emissions than the plain truth about greenwashing was elucidated.":"Empty resolutions không làm giảm phát thải. No sooner ... than còn biến điều kiện cần thành trình tự thời gian.","Were it not for genuine efforts to reduce emissions, rhetoric about greenwashing could not be brought to light.":"Phương án này coi giảm phát thải là điều kiện để vạch trần hành vi lừa dối, đảo chiều quan hệ trong câu gốc."},"Which of the following best paraphrases the underlined sentence in paragraph 3? — Genuine efforts to reduce emissions cannot take the place of rhetoric without greenwashing being uncovered."]],
["THPT-2025-24",["a specific example of greenwashing","Theo bài đọc, việc các công ty nhiên liệu hóa thạch dùng lớp “sơn xanh” là một ví dụ cụ thể của hành vi tẩy xanh.",{"a prompt response to public demand for eco-friendly products":"Bài nêu rủi ro về danh tiếng khi phủ nhận biến đổi khí hậu, không nêu tốc độ đáp ứng nhu cầu mua hàng.","a particular way to dispute the claims about environmental crisis":"Swapped their denial tactics cho thấy họ đã chuyển khỏi chiến thuật bác bỏ trực tiếp.","a typical application of climate science":"Paint-sprayer là ẩn dụ cho việc tô vẽ hình ảnh, không phải kỹ thuật khoa học khí hậu."},"According to the passage, the adoption of \"green\" paint by fossil-fuel companies is mentioned as a specific example of greenwashing."]],
["THPT-2025-25",["Increased public concern about environmental issues, coupled with their complacency with \"eco-friendly\" labelled products, contributes to the rise of greenwashing.","Có thể suy ra điều gì? — Công chúng ngày càng lo về môi trường nhưng lại dễ yên tâm khi thấy nhãn thân thiện với môi trường. Hai yếu tố ấy góp phần khiến tẩy xanh lan rộng.",{"Regulators have the necessary tools and resources to verify most environmental claims, which enables them to prevent misleading messages from reaching everyday consumers.":"Enforcement still lags behind cho thấy thực thi quy định còn chậm, không đủ cơ sở nói cơ quan quản lý đã ngăn được thông tin sai.","The profits that high-emitting firms reap from running a \"green\" marketing campaign provide them with resources to reinvest in renewable ventures.":"Bài chỉ nói các khoản đầu tư mang tính tượng trưng, không chứng minh chúng được tài trợ bằng lợi nhuận quảng cáo.","The perceived action created by greenwashing has stressed the urgency for meaningful regulatory and corporate changes to address climate change.":"Pressure ... evaporates nghĩa là áp lực giảm đi, trái với ý thức cấp thiết phải thay đổi tăng lên."},"Which of the following can be inferred from the passage? — Increased public concern about environmental issues, coupled with their complacency with \"eco-friendly\" labelled products, contributes to the rise of greenwashing."]],
["THPT-2025-26",["[III]","Nên chèn câu “Tuy nhiên, có thể nói tẩy xanh còn nguy hiểm ngầm hơn” vào đâu? — Vị trí [III].",{"[II]":"Tại [II], câu sau chuyển sang ví dụ ngành nhiên liệu hóa thạch. Chưa có cặp đối tượng rõ ràng để so sánh bằng more.","[IV]":"Tại [IV], sự nguy hiểm đã được giải thích và thus mở phần kết luận. Chèn Yet ở đây làm đứt quan hệ nguyên nhân và kết quả.","[I]":"Tại [I], bài vừa liệt kê sản phẩm rồi chuyển sang lịch sử quảng cáo. Chưa có sự đối chiếu với phủ nhận biến đổi khí hậu."},"Where in the passage does the following sentence best fit? Yet greenwashing is arguably more insidious. — [III]"]],
["THPT-2025-27",["A new wave of greenwashing allows corporations to hide ongoing pollution behind reassuring eco-labels, diverting scrutiny from the rapid emission cuts considered vital by scientists.","Câu nào tóm tắt sát nhất toàn bài? — Làn sóng tẩy xanh mới giúp doanh nghiệp dùng nhãn sinh thái để trấn an người dân, che giấu ô nhiễm tiếp diễn và khiến dư luận ít giám sát việc cắt giảm phát thải cấp bách mà giới khoa học coi là thiết yếu.",{"Major emitters have opted for open climate denials in preference to more sophisticated greenwashing to preserve profits and reputation instead of reforming their core operations.":"Đảo ngược xu hướng. Các tập đoàn chuyển từ phủ nhận công khai sang tô xanh hình ảnh vì lo mất uy tín.","Greenwashing has now been pervading everyday products and services, raising customers' awareness of the urgent need to maintain sustainable developments.":"Lulls the public cho thấy công chúng tưởng vấn đề đã được giải quyết, trái với ý nâng cao nhận thức về tính cấp bách.","Greenwashing has significantly grown in its scale and sophistication since its emergence, attracting considerable attention of both the general public and policymakers worldwide.":"Chỉ tóm tắt mức độ phổ biến và sự chú ý ở đoạn 2, bỏ mất cơ chế che giấu ô nhiễm và hậu quả trì hoãn cắt giảm khí thải."},"Which of the following best summarises the passage? — A new wave of greenwashing allows corporations to hide ongoing pollution behind reassuring eco-labels, diverting scrutiny from the rapid emission cuts considered vital by scientists."]],
["THPT-2025-28",["which","Diễn ra từ ngày 25 đến 29 tháng 7 tại Trung tâm Triển lãm Quốc tế ở Hà Nội, Triển lãm Nghệ thuật Quốc tế Việt Nam 2025 sẽ giới thiệu hơn 100 phòng tranh nổi tiếng đến từ các trung tâm nghệ thuật lớn trên thế giới, cùng các tổ chức nghệ thuật hàng đầu Việt Nam.",{"who":"Who dùng cho người, còn galleries ở đây chỉ các phòng tranh.","whom":"Whom thay cho tân ngữ chỉ người. Vị trí trước are derived lại cần chủ ngữ.","whose":"Whose biểu thị sở hữu và cần một danh từ theo sau, không đứng trực tiếp trước are."},"Taking place from July 25th to 29th at the International Centre for Exhibition in Hanoi, the Vietnam International Art Exhibition 2025 will showcase over 100 famous galleries which are derived from global art capitals alongside Vietnam’s leading art institutions."]],
["THPT-2025-29",["leading","Diễn ra từ ngày 25 đến 29 tháng 7 tại Trung tâm Triển lãm Quốc tế ở Hà Nội, Triển lãm Nghệ thuật Quốc tế Việt Nam 2025 sẽ giới thiệu hơn 100 phòng tranh nổi tiếng đến từ các trung tâm nghệ thuật lớn trên thế giới, cùng các tổ chức nghệ thuật hàng đầu Việt Nam.",{"heading":"Heading có thể là tiêu đề hoặc dạng V-ing của head, không mang nghĩa hàng đầu trước art institutions.","flying":"Flying nghĩa là đang bay, không diễn tả uy tín của một tổ chức.","rating":"Rating thường chỉ mức xếp hạng. Muốn nói được đánh giá cao cần highly rated."},"Taking place from July 25th to 29th at the International Centre for Exhibition in Hanoi, the Vietnam International Art Exhibition 2025 will showcase over 100 famous galleries which are derived from global art capitals alongside Vietnam’s leading art institutions."]],
["THPT-2025-30",["range","Khách tham quan sẽ được chiêm ngưỡng nhiều loại tranh sơn dầu, tác phẩm điêu khắc, nghệ thuật số và tác phẩm đa chất liệu kết hợp phong cách truyền thống với đương đại.",{"deal":"A great deal of đi với danh từ không đếm được. A wide deal of không phải cụm chỉ sự đa dạng.","number":"A large number of nhấn mạnh số lượng và cần danh từ đếm được số nhiều. Danh sách này còn có digital art.","amount":"Amount đi với danh từ không đếm được và thường kết hợp với large, không dùng a wide amount để nói về chủng loại."},"Visitors will gain exposure to a wide range of oil paintings, sculptures, digital art, and mixed media, blending traditional and contemporary styles."]],
["THPT-2025-31",["held","Sự kiện còn có các màn trình diễn nghệ thuật trực tiếp và những buổi thảo luận sâu sắc do các nghệ sĩ và giám tuyển nổi tiếng tổ chức, giúp người xem hiểu sâu hơn về các xu hướng nghệ thuật hiện đại.",{"have held":"Have held là hiện tại hoàn thành chủ động. Các buổi thảo luận là đối tượng được tổ chức.","be holding":"Be holding cần trợ động từ phù hợp và diễn đạt chủ động, không hợp với by famous artists.","holding":"Holding khiến các buổi thảo luận trở thành bên tổ chức. By giới thiệu tác nhân nên cần dạng bị động."},"The event will also feature live art demonstrations and insightful discussions held by famous artists and curators, offering a deeper understanding of modern artistic trends."]],
["THPT-2025-32",["collectors","Triển lãm là cơ hội đặc biệt để các nhà sưu tập, nhà đầu tư và người yêu nghệ thuật khám phá tài năng mới và mua một số tác phẩm.",{"collectively":"Collectively là trạng từ chỉ cách làm chung, không chỉ nhóm người.","collect":"Collect là động từ thu thập. Sau for cần một thành phần song song với investors.","collective":"Collective thường là tính từ hoặc danh từ chỉ tập thể, không gọi tên những người sưu tầm tác phẩm."},"This exhibition is a unique opportunity for collectors, investors, and art enthusiasts to discover emerging talents and pick up some artworks."]],
["THPT-2025-33",["pick up","Triển lãm là cơ hội đặc biệt để các nhà sưu tập, nhà đầu tư và người yêu nghệ thuật khám phá tài năng mới và mua một số tác phẩm.",{"fill up":"Fill up là đổ đầy một vật chứa, không diễn tả việc mua tranh.","come up":"Come up nghĩa là xuất hiện. Muốn nói nghĩ ra điều gì cần come up with, cũng không hợp ngữ cảnh.","get up":"Get up thường là thức dậy hoặc đứng lên, không mang nghĩa mua được tác phẩm."},"This exhibition is a unique opportunity for collectors, investors, and art enthusiasts to discover emerging talents and pick up some artworks."]],
["THPT-2025-34",["of","Nếu bạn vốn không thích thể thao và đang tìm cách vận động nhiều hơn trong sinh hoạt hằng ngày, dưới đây là vài gợi ý giúp bạn biến việc vận động thành thói quen.",{"at":"At thường chỉ thời điểm hoặc địa điểm. Make a routine at không giới thiệu hành động được lặp lại.","to":"Trong make a routine of doing something, giới từ cố định là of. To không nối routine với being active theo mẫu này.","in":"In có thể chỉ lĩnh vực diễn ra hoạt động nhưng không tạo cụm make a routine of với nghĩa biến thành thói quen."},"If you are not naturally sporty, and finding ways to fit more activity into your daily life, here are several tips to help you make a routine of being active:"]],
["THPT-2025-35",["or","Hãy theo dõi tiến độ bằng ứng dụng sức khỏe hoặc bảng kiểm trên giấy.",{"nor":"Nor mang nghĩa cũng không, thường nối các lựa chọn phủ định sau neither. Câu này khẳng định cả hai cách đều dùng được.","but":"But diễn tả tương phản, trong khi hai công cụ cùng phục vụ một mục đích.","so":"So chỉ kết quả. Bảng kiểm giấy không phải hệ quả của việc dùng ứng dụng."},"Track your progress using a health app or a paper checklist."]],
["THPT-2025-36",["heavy grocery bags","Hãy tận dụng mọi cơ hội tập các hoạt động tăng sức mạnh như xách túi đồ đi chợ nặng và leo cầu thang.",{"heavy bags grocery":"Grocery phải đứng trước bags để chỉ loại túi, không đặt sau danh từ chính.","bags grocery heavy":"Đặt bags trước grocery làm đảo cụm grocery bags, đồng thời heavy cũng bị đặt cuối.","bags heavy grocery":"Bags là danh từ chính nên đứng cuối sau tính từ chỉ trọng lượng và từ chỉ công dụng."},"Take every opportunity to do such strength-building activities as carrying heavy grocery bags and climbing the stairs."]],
["THPT-2025-37",["other","Hãy mời bạn bè và những thành viên khác trong gia đình cùng tham gia. Thử khơi dậy tinh thần tranh đua của mọi người bằng các thử thách như xem ai đi được nhiều bước nhất hoặc đi xa nhất trong một ngày.",{"another":"Another thường đi với danh từ đếm được số ít như another family member, còn members là số nhiều.","others":"Others là đại từ đã thay cho danh từ nên không đứng ngay trước family members.","the others":"The others cũng đứng độc lập và chỉ những người còn lại trong nhóm xác định. Nếu giữ danh từ phải dùng the other family members."},"Invite friends and other family members to join in, and try engaging everyone's competitive side with challenges like seeing who can do the most steps or cover the most distance in a day."]],
["THPT-2025-38",["engaging","Hãy mời bạn bè và những thành viên khác trong gia đình cùng tham gia. Thử khơi dậy tinh thần tranh đua của mọi người bằng các thử thách như xem ai đi được nhiều bước nhất hoặc đi xa nhất trong một ngày.",{"replacing":"Replacing là thay thế. Thử thách nhằm khơi dậy tinh thần thi đua chứ không thay thế nó.","contrasting":"Contrasting cần các đối tượng được đối chiếu để làm rõ khác biệt, không diễn tả kích thích hứng thú.","comparing":"Comparing là so sánh. Có thể so số bước chân, còn câu này nói đến việc khơi dậy tính cạnh tranh của mọi người."},"Invite friends and other family members to join in, and try engaging everyone's competitive side with challenges like seeing who can do the most steps or cover the most distance in a day."]],
["THPT-2025-39",["wonders","Nếu kế hoạch đem lại hiệu quả rõ rệt, hãy tự thưởng cho mình một niềm vui như xem chương trình truyền hình yêu thích để duy trì động lực.",{"values":"Values là các giá trị, không tạo thành ngữ chỉ hiệu quả cao với work.","legends":"Legends là các truyền thuyết hoặc nhân vật huyền thoại, không kết hợp với work theo nghĩa này.","marvels":"Marvels có nghĩa gần wonders và cũng có thể gặp trong work marvels. Đáp án của đề ưu tiên thành ngữ quen thuộc work wonders. Không nên suy ra work marvels luôn sai."},"Reward yourself with a treat like a favourite TV show if your plan works wonders to maintain your motivation."]],
["A volunteer guide to North Island What sustained the earliest residents?",["Catching fish","Những cư dân đầu tiên sống bằng nghề gì? — Đánh cá.",{"Growing crops":"Nông nghiệp chỉ phổ biến một thế kỷ sau, do đó không phải sinh kế ban đầu.","Guiding visitors":"Người nói đang hướng dẫn du khách ở hiện tại. Không có thông tin những người đầu tiên sống bằng nghề này."},"What sustained the earliest residents? — Catching fish.","Made their living by fishing nghĩa là kiếm sống bằng nghề đánh cá. Earliest residents tương ứng với first settlers."]],
["A volunteer guide to North Island Former use of visitor centre",["warehouse","Tòa nhà phía sau chúng ta từng là nhà kho trước khi chúng tôi tiếp quản để làm trung tâm đón khách.",{},"The building behind us was a warehouse before we took it over as a visitor centre.","Former use hỏi công dụng trước đây. Was a warehouse đứng trước mốc chuyển đổi, còn visitor centre là chức năng hiện nay."]],
["A volunteer guide to North Island Former job of map donor",["pilot","Bên trong, bạn sẽ thấy một bộ sưu tập bản đồ do một phi công đã nghỉ hưu tặng.",{},"Inside you’ll see a collection of maps donated by a retired pilot.","Donated by xác định người tặng. Retired nói về tình trạng đã nghỉ hưu, chỉ cần ghi nghề pilot. Việc tự vẽ bản đồ không có nghĩa ông làm nghề vẽ bản đồ."]],
["A volunteer guide to North Island Why has the group’s route changed?",["Damage to the coastal path","Vì sao đoàn đổi lộ trình? — Vì đường ven biển bị hư hại.",{"A lack of guides":"Không có thông báo thiếu hướng dẫn viên. Nguyên nhân nằm ngay sau because of.","Birds on the path":"Chim làm tổ dưới đài quan sát là lý do phải giữ yên lặng, không phải lý do đổi đường."},"Why has the group’s route changed? — Damage to the coastal path.","Because of erosion cho biết đường ven biển phải đóng vì xói lở. So we’ll head inland nêu quyết định đi vào phía trong đảo."]],
["A volunteer guide to North Island Length of climb in minutes",["20","Đoạn đường lên khá dốc, nhưng sau khoảng 20 phút bạn sẽ đến một đài quan sát bằng gỗ.",{},"There’s a steep climb, but after about 20 minutes you’ll reach a wooden platform.","After about cho biết khoảng thời gian để lên đến nơi. Đơn vị minutes đã có trong đề nên chỉ ghi 20."]],
["A volunteer guide to North Island Birds nesting near platform",["herons","Vào mùa xuân, một đàn diệc làm tổ ngay bên dưới đài quan sát.",{},"In spring a colony of herons nests just below it.","It chỉ wooden platform. Colony chỉ đàn, còn từ sau of mới là loài chim. Giữ dạng số nhiều herons."]],
["A volunteer guide to North Island Equipment banned on the island",["drones","Bạn có thể dùng máy ảnh, nhưng toàn đảo đều cấm sử dụng thiết bị bay không người lái.",{},"A camera is fine, but the use of drones is prohibited everywhere on the island.","But đảo hướng từ được phép sang bị cấm. Prohibited tương đương banned. Tên thiết bị cần lấy là drones, không phải camera."]],
["A volunteer guide to North Island Reusable item needed for drinks",["cup","Đồ uống được cung cấp, nhưng bạn phải mang cốc riêng.",{},"Drinks are provided, though you’ll need your own cup.","Though phân biệt thứ được phát với thứ cần tự mang. Your own bổ nghĩa cho cup, nên điền tên vật dụng này."]],
["A volunteer guide to North Island What can visitors watch after lunch?",["Weaving","Sau bữa trưa, du khách có thể xem hoạt động gì? — Trình diễn dệt truyền thống.",{"Pottery making":"Used to offer cho biết trước kia có làm gốm. Hiện lò nung cần sửa.","Map drawing":"Người phi công từng vẽ một số bản đồ. Không có tiết mục vẽ bản đồ sau bữa trưa."},"What can visitors watch after lunch? — Weaving.","After lunch giới thiệu trực tiếp demonstration of traditional weaving. Demonstration nghĩa là buổi trình diễn để khách xem."]],
["A volunteer guide to North Island Return to harbour by (pm)",["3.45","Vui lòng có mặt tại cảng chậm nhất lúc 3 giờ 45 chiều để chúng tôi kiểm tra danh sách hành khách.",{},"Please report to the harbour by 3.45 so we can check the passenger list.","By đánh dấu hạn có mặt. Chuyến tàu cuối rời cảng lúc 4 giờ, muộn hơn hạn tập trung 15 phút. Ô đã có pm."]],
["From: River Hotel What must participants do?",["bring a printed CV","Người tham dự cần làm gì? — Mang một bản in hồ sơ xin việc.",{"reserve online":"Thank you for registering xác nhận người nhận đã đăng ký. Thư không yêu cầu đặt chỗ qua mạng.","bring a bicycle":"Không có hoạt động đạp xe hay yêu cầu đem xe đến phòng tiệc.","declare any allergies":"Đây là ngày tuyển dụng, không có chỉ dẫn nào về việc khai báo dị ứng."},"What must participants do? — bring a printed CV","Sau please remember to bring là a printed CV. Nhà tuyển dụng sẽ phát mẫu đơn khi ứng viên tới, còn CV phải tự chuẩn bị."]],
["From: River Hotel When would new employees begin work?",["September","Nhân viên mới sẽ bắt đầu làm việc khi nào? — Tháng Chín.",{"June":"Tháng Sáu sớm hơn ba tháng so với tháng bắt đầu được ghi trong thư.","August":"Tháng Tám là tháng ngay trước September. Thư không yêu cầu đi làm sớm một tháng.","July":"Tháng Bảy là July, không phải tháng Chín được nêu sau start in."},"When would new employees begin work? — September","Successful candidates là ứng viên trúng tuyển. Start in September nói tới thời điểm nhận việc, khác với Monday at 9 am là lịch gặp."]],
["From: River Hotel What is provided to attendees?",["application forms","Người tham dự được phát gì? — Mẫu đơn ứng tuyển.",{"puncture kits":"Puncture kits dùng để vá lốp, không nằm trong tài liệu tuyển dụng.","planning worksheets":"Planning worksheets là phiếu lập kế hoạch, không phải mẫu điền thông tin ứng tuyển.","recipe cards":"Recipe cards ghi công thức nấu ăn. Khách sạn tổ chức tuyển dụng chứ không dạy nấu ăn trong sự kiện này."},"What is provided to attendees? — application forms","Distribute nghĩa là phát cho người đến dự. Application forms là tân ngữ của distribute. CV lại là giấy tờ ứng viên mang theo."]],
["CALENDAR • Fresh Kitchen What is being advertised or confirmed?",["Cookery demonstration","Hoạt động nào đang được giới thiệu hoặc xác nhận? — Buổi trình diễn nấu ăn.",{"Retirement seminar":"Không có nội dung lập kế hoạch nghỉ hưu hay tư vấn tài chính.","Holiday presentation":"Garden terrace chỉ địa điểm chứ không phải điểm đến của chuyến du lịch.","Repair clinic":"Repair clinic là buổi hướng dẫn sửa đồ. Hoạt động chính ở đây là chế biến món ăn."},"What is being advertised or confirmed? — Cookery demonstration","Tiêu đề Cookery demonstration được cụ thể hóa bằng việc đầu bếp chế biến ba món. Recipe cards là tài liệu đi kèm."]],
["CALENDAR • Fresh Kitchen Where will the event take place?",["garden terrace","Sự kiện diễn ra ở đâu? — Trên sân hiên ngoài vườn.",{"departure lounge":"Departure lounge là phòng chờ khởi hành. Không có chuyến đi trong lịch.","training suite":"Training suite là khu đào tạo. Không thể suy từ việc hướng dẫn nấu ăn rằng buổi học diễn ra trong phòng.","rear workshop":"Rear workshop là xưởng phía sau, khác với sân hiên được ghi rõ trong lịch."},"Where will the event take place? — garden terrace","Ở dòng lịch, Sunday là ngày, 4 pm là giờ và Garden terrace đứng cuối là nơi tổ chức. Fresh Kitchen là tên đơn vị."]],
["CALENDAR • Fresh Kitchen What is said about the ingredients?",["They are grown nearby.","Thông báo nói gì về nguyên liệu? — Rau được trồng ở gần nơi tổ chức.",{"They are all imported.":"All imported trái với chi tiết rau trồng tại chỗ.","They are sold online.":"Không có thông tin về việc bán nguyên liệu trên mạng. Thẻ công thức chỉ được phát cho người tham gia.","They are frozen.":"Locally grown cho biết nguồn gốc, không cho biết rau được bảo quản đông lạnh hay không."},"What is said about the ingredients? — They are grown nearby.","Locally grown vegetables nghĩa là rau được trồng tại địa phương. Nearby diễn đạt lại locally. Thông tin này nói riêng về rau."]],
["The designer ___ portfolio impressed us is available.",["whose","Nhà thiết kế có bộ hồ sơ năng lực khiến chúng tôi ấn tượng hiện có thể nhận việc.",{"who":"Who thay cho chủ ngữ chỉ người nhưng không biểu thị quan hệ sở hữu trước portfolio.","whom":"Whom thay cho tân ngữ chỉ người, trong khi tân ngữ của impressed đã là us.","which":"Which không biểu thị quan hệ sở hữu và không thay cho người trong trường hợp này."},"The designer whose portfolio impressed us is available.","Whose portfolio nghĩa là bộ hồ sơ của nhà thiết kế. Trong mệnh đề quan hệ, cả cụm này làm chủ ngữ của impressed."]],
["We cannot proceed ___ the client approves the proof.",["until","Chúng ta chưa thể tiếp tục cho đến khi khách hàng duyệt bản in thử.",{"despite":"Despite mang nghĩa mặc dù và cần cụm danh từ hoặc V-ing, không đi thẳng với mệnh đề này.","during":"During đứng trước danh từ chỉ khoảng thời gian, chẳng hạn during the review.","due to":"Due to nêu nguyên nhân và thường theo sau bằng cụm danh từ, không xác định mốc chờ phê duyệt."},"We cannot proceed until the client approves the proof.","Cannot ... until đặt ra điều kiện thời gian. Sau until có đủ chủ ngữ the client và động từ approves. Proof trong in ấn là bản thử."]],
["The revised layout is considerably ___ to read.",["easier","Bố cục sau khi chỉnh sửa dễ đọc hơn đáng kể.",{"easiest":"Easiest là so sánh nhất, không diễn đạt mức cải thiện so với bản cũ trong considerably easier.","easily":"Easily là trạng từ. Sau is cần tính từ mô tả bố cục trong mẫu be easy to read.","ease":"Ease là danh từ hoặc động từ, không phải dạng tính từ so sánh hơn."},"The revised layout is considerably easier to read.","Considerably nhấn mạnh mức độ thay đổi so với phiên bản trước. Easy chuyển y thành i rồi thêm er để tạo easier."]],
["By the time we arrived, the meeting ___ already ended.",["had","Khi chúng tôi đến nơi thì cuộc họp đã kết thúc rồi.",{"has":"Has ended nối sự việc với hiện tại, không khớp mốc quá khứ arrived.","was":"Was ended là bị động, thường nói có người chấm dứt cuộc họp. Câu này nhấn mạnh việc đã xong trước khi chúng tôi đến.","is":"Is ended dùng hiện tại, lệch với mốc arrived và không tạo quá khứ hoàn thành."},"By the time we arrived, the meeting had already ended.","Arrived là mốc quá khứ. Cuộc họp kết thúc trước mốc đó nên dùng quá khứ hoàn thành had already ended."]],
["What needs changing?",["A contact detail","Cần sửa thông tin gì? — Một chi tiết liên hệ.",{"The cover image":"Khách thích trang bìa. Người nói không yêu cầu đổi hình trên bìa.","The price":"Không có giá tiền nào được báo là sai.","The paper size":"Không có yêu cầu đổi khổ giấy. File cần sửa vì số điện thoại sai."},"What needs changing? — A contact detail","The phone number on the back is wrong chỉ rõ lỗi số điện thoại ở mặt sau. Số điện thoại thuộc nhóm thông tin liên hệ."]],
["Who will produce the sample?",["Lee","Ai sẽ in bản mẫu? — Lee.",{"Sam":"Sam là người nhận lời nhắn và được nhờ gửi tệp đã sửa.","The client":"Khách hàng đến xem kết quả lúc ba giờ, không được giao in mẫu.","The caller":"Người gọi đã gửi số điện thoại mới qua email, còn người thực hiện bước in là Lee."},"Who will produce the sample? — Lee","Sau yêu cầu gửi tệp cho Lee, đại từ He ở câu kế tiếp chỉ Lee. Anh ấy cần hai giờ để in mẫu."]],
["Why is the speaker in a hurry?",["A customer is visiting today","Vì sao người nói đang vội? — Vì hôm nay có khách đến.",{"The shop closes at noon":"Before lunch là hạn chuyển tệp, không phải giờ đóng cửa.","A shipment is missing":"Không có thông tin về lô hàng thất lạc. Vấn đề là lỗi trên bản in.","Lee is leaving town":"Hai giờ là thời gian Lee cần để in, không phải thời gian còn lại trước khi anh ấy đi xa."},"Why is the speaker in a hurry? — A customer is visiting today","Khách đến lúc ba giờ và Lee cần hai giờ in mẫu. Hai mốc này giải thích vì sao Sam phải gửi tệp trước bữa trưa."]],
["What is the purpose of the email?",["To arrange a review","Email này nhằm mục đích gì? — Sắp xếp buổi duyệt bản in thử.",{"To change a price":"Thư nói về lịch duyệt, không yêu cầu sửa giá.","To cancel a booking":"Booked cho biết phòng đã có người đặt. Không có đề nghị hủy lịch của họ.","To order supplies":"Bản in thử đã sẵn sàng. Thư không liệt kê vật tư cần mua."},"What is the purpose of the email? — To arrange a review","Please choose yêu cầu người nhận chọn khung giờ duyệt. Lịch phòng và giờ in giúp người nhận thực hiện yêu cầu đó."]],
["Which start time meets all the instructions?",["2 p.m.","Giờ bắt đầu nào đáp ứng mọi yêu cầu? — Hai giờ chiều.",{"Noon":"Phòng trống lúc trưa nhưng Maya chưa trở lại.","1 p.m.":"Maya đã về lúc một giờ nhưng phòng có người đặt tới hai giờ.","3 p.m.":"Ba đến bốn giờ cũng đủ dài, nhưng không thỏa earliest vì còn khung hai đến ba giờ."},"Which start time meets all the instructions? — 2 p.m.","Maya trở lại lúc một giờ. Phòng đã kín từ một đến hai giờ nên hai đến ba giờ là khoảng trống sớm nhất đủ một tiếng trước khi in."]],
["What happens at four?",["Printing begins","Điều gì diễn ra lúc bốn giờ chiều? — Bắt đầu in.",{"Maya returns":"Maya trở lại lúc một giờ, sớm hơn giờ in ba tiếng.","A meeting starts":"Bốn giờ là hạn phải duyệt xong, không phải giờ bắt đầu buổi họp.","The room closes":"Lịch chỉ liệt kê các khung đến bốn giờ. Không thể kết luận phòng đóng cửa lúc đó."},"What happens at four? — Printing begins","The file goes to print at 4 p.m. nghĩa là tệp được chuyển sang công đoạn in lúc bốn giờ. Buổi duyệt phải xong trước mốc đó."]],
["THPT-2025-13",["e – c – d – b – a","Trong thập kỷ qua, thành phố Marvelli đã thay đổi đáng kể khi dân số tăng vọt và hạ tầng giao thông hiện có bị quá tải. Để đáp ứng mức tăng dân số này, các nhà quy hoạch thay những dãy nhà liền kề cũ bằng các tòa cao tầng hiện đại và mở rộng các công trình công cộng như trường học, bệnh viện. Nhận thấy tình trạng ùn tắc ngày càng nghiêm trọng, hội đồng thành phố cho mở rộng các trục đường chính và lắp hệ thống giám sát giao thông thông minh để xe cộ lưu thông thuận lợi hơn. Những cải tiến quan trọng này đã thúc đẩy đáng kể kinh tế Marvelli, giúp doanh nghiệp địa phương phát triển và thu hút đầu tư nước ngoài. Marvelli nay đã trở thành một thành phố năng động và thịnh vượng hơn, đem lại nhiều cơ hội hơn cho cả người dân và nhà đầu tư.",{"a – b – d – e – c":"B nói these vital improvements khi chưa kể các cải tiến ở c và d. Mãi đến e mới giới thiệu vấn đề.","e – d – c – a – b":"D chen giữa dân số tăng và this growth khiến người đọc dễ hiểu nhầm là ùn tắc tăng. A cũng kết luận trước khi b giải thích tác động kinh tế.","a – d – b – c – e":"Đặt e cuối khiến this growth ở c thiếu căn cứ về dân số và đoạn kết quay ngược về vấn đề ban đầu."},"Over the past decade, the city of Marvelli has undergone a considerable transformation, experiencing an upsurge in population and an overload on the existing transport infrastructure. To accommodate this growth, city planners have replaced the older terraced housing with modern high-rise buildings and expanded public facilities such as schools and hospitals. Recognising the increasing traffic congestion, the city council has had the main roads widened and an intelligent traffic monitoring system installed to optimise traffic flow. These vital improvements have notably boosted Marvelli's economy, fostering the growth of local businesses and attracting foreign investment. Marvelli has now become a more dynamic and prosperous city, offering greater opportunities for both residents and investors."]],
["THPT-2025-14",["d – a – c – b – e","Louis hỏi “Trông bạn tuyệt quá. Bạn làm gì để giữ dáng vậy?” Susan đáp “Mình thường xuyên tập luyện bằng cách chạy bộ, bơi hoặc tập võ. Còn bạn?” Louis nói “Ngày nào mình cũng tập yoga ở nhà và mình ăn ít chất béo.” Susan đáp “Hay quá! Mình nghĩ tập thể dục hằng ngày và ăn uống lành mạnh là bí quyết để khỏe mạnh.” Louis đồng tình “Đúng vậy! Sức khỏe thể chất rất cần thiết để có một cuộc sống hạnh phúc.”",{"c – a – d – b – e":"Sau How about you? ở a, Louis cần kể thói quen của mình. D lại hỏi Susan điều cô vừa trả lời.","e – a – d – b – c":"Absolutely ở e chưa có nhận định nào để đồng tình. Câu c trả lời câu hỏi ở a quá muộn.","c – b – e – a – d":"Sau khi Louis đã kể về yoga ở c, a lại hỏi ngược và d kết thúc bằng câu hỏi về điều Susan vừa kể."},"Louis: You look awesome. What do you do to keep fit? Susan: I exercise regularly by jogging, swimming or doing martial arts. How about you? Louis: I do yoga at home every day, and I follow a low-fat diet. Susan: That sounds great! I think daily exercise and a healthy diet are the key to staying healthy. Louis: Absolutely! Physical well-being is essential for a happy life."]],
["THPT-2025-15",["c – b – a","Mary hỏi “Xin lỗi, anh có thể chỉ giúp tôi đường đến thư viện công cộng không?” John đáp “Cứ đi thẳng đến vòng xuyến rồi đi theo lối ra thứ hai bên trái. Đó là tòa nhà lớn có mái đỏ ở bên phải cô.” Mary nói “Cảm ơn anh rất nhiều vì đã giúp tôi!”",{"c – a – b":"C và a khiến Mary hỏi rồi tự cảm ơn trước khi John kịp chỉ đường.","a – b – c":"John chỉ đường ở b trước khi nghe yêu cầu ở c. Lời cảm ơn cũng bị đưa lên đầu.","a – c – b":"A cảm ơn trước cả lời nhờ giúp ở c, còn sau lời chỉ dẫn lại thiếu câu đáp của Mary."},"Mary: Excuse me, could you show me the way to the public library? John: Well, keep straight on to the roundabout, then take the second exit on the left. It's a big building with a red roof on your right. Mary: Thank you very much for your help!"]],
["THPT-2025-16",["d – b – c – e – a","Hai tuần trực tiếp làm việc ở trang trại khiến tôi kiệt sức nhưng cũng giúp tôi trân trọng nghề nông hơn. Thật ra, tôi chưa từng nghĩ làm nông lại tốn sức đến thế. Tôi phải cày đất, rải phân và nhổ cỏ giữa cái nóng như thiêu đốt của mùa hè. Công việc nặng nhọc đến mức tôi lúc nào cũng đẫm mồ hôi, thậm chí sụt vài ký. Nhờ trải nghiệm ấy, tôi biết ơn người nông dân hơn và hiểu được ý nghĩa thực tế của câu “Không chịu khó thì chẳng có thành quả”.",{"e – c – a – b – d":"D giới thiệu trải nghiệm hai tuần nhưng lại bị đẩy xuống sau cả bài học ở a. B cũng quay về suy nghĩ ban đầu sau khi đã kết luận.","d – e – b – a – c":"A dùng as a result để rút ra bài học nhưng c vẫn còn liệt kê bằng chứng cho sự vất vả sau đó.","e – a – d – c – b":"This occasion ở a cần trải nghiệm cụ thể mà d chưa giới thiệu. Kết bằng b bỏ lửng phần giải thích cho sự bất ngờ."},"Having hands-on experience on a farm for a fortnight really exhausted me, but at the same time made me more appreciative of farming. It had, in fact, never occurred to me that farming would be so physically demanding. I had to do the land ploughing, fertiliser spreading and grass uprooting in the burning summer heat. Farming was such hard work that it made me sweat all the time and even lose a few kilos. This occasion, as a result, has made me more grateful to farmers and helped me understand what the saying \"no pain, no gain\" practically means."]],
["THPT-2025-17",["e – d – b – c – a","Kính gửi ông Smith, do chuyển đổi hệ thống vận hành, chúng tôi đã thay thẻ tín dụng từ của ông bằng thẻ gắn chip và đang gửi thẻ mới đến ông. Nếu đã nhận được thẻ tín dụng gắn chip, xin ông sử dụng ngay. Việc này sẽ tự động vô hiệu hóa thẻ từ và khi đó ông có thể hủy thẻ an toàn bằng cách cắt đôi. Thẻ từ hiện tại của ông hết hạn ngày 31 tháng 8 dù thẻ gắn chip đã được kích hoạt hay chưa. Nếu chưa nhận được thẻ gắn chip, vui lòng liên hệ bộ phận chăm sóc khách hàng theo số 0123247247. Trân trọng, Ngân hàng XYZ.",{"c – e – a – b – d":"B đặt sau a khiến This có vẻ chỉ việc gọi hỗ trợ. Thao tác vô hiệu hóa thẻ cũ là dùng thẻ mới ở d.","e – a – b – d – c":"A và b nối việc chưa nhận thẻ với việc thẻ cũ tự bị vô hiệu hóa. Phải đặt d ngay trước b.","c – e – d – a – b":"A chen giữa d và b làm mất liên kết giữa sử dụng thẻ mới và hệ quả của việc đó. C cũng nói đến thẻ chip trước thông báo thay thẻ."},"Dear Mr Smith, We would like to inform you that due to our operating system conversion, your magnetic stripe credit card has been replaced with a chip-based one, which has been on delivery to you. Should you have received the chip-based credit card, please use it instantly. This will automatically deactivate your magnetic stripe card, which can then be safely destroyed by your cutting it in half. Your current magnetic stripe card expires on August 31st, whether the chip-based one is activated. In case you have not received your chip-based card, contact our Customer Service at 0123247247. Yours sincerely, XYZ Bank"]],
["Joining a rowing club Family name",["Bennett","Họ của tôi là Bennett. Đánh vần là B E N N E T T.",{},"It’s Bennett. That's B E N N E T T.","Surname và family name đều chỉ họ. Nghe phần đánh vần để ghi đủ hai chữ n và hai chữ t."]],
["Joining a rowing club Why does the caller choose Thursday?",["Monday is full and she is working.","Vì sao người gọi chọn thứ Năm? — Lớp thứ Hai đã kín chỗ và hôm đó cô ấy phải làm việc.",{"Only Thursday has a discount.":"Mức học phí thấp hơn dành cho sinh viên, không phụ thuộc vào ngày học.","She prefers an early class.":"Cô hỏi lại giờ bắt đầu nhưng không hề nói thích lớp sớm. Lớp năm nay còn bắt đầu muộn hơn."},"Why does the caller choose Thursday? — Monday is full and she is working.","Ghép hai lượt lời. Người gọi nói I’m working then về thứ Hai, còn nhân viên xác nhận That one is full anyway rồi đề xuất thứ Năm."]],
["Joining a rowing club Start time (pm)",["6.30","Năm nay lớp bắt đầu muộn hơn nửa tiếng, tức sáu giờ rưỡi tối.",{},"This year it's half an hour later, so 6.30.","We used to start then chỉ lịch cũ lúc sáu giờ. Cộng nửa giờ được 6.30. Ô đã có pm nên chỉ cần ghi giờ."]],
["Joining a rowing club Time on water (minutes)",["80","Bạn sẽ ở trên mặt nước khoảng 80 phút.",{},"You’ll be on the water for about 80 minutes.","On the water chỉ phần thực hành chèo thuyền. Không cộng thời gian chuẩn bị. Đơn vị phút đã in sẵn nên điền 80."]],
["Joining a rowing club Landmark beside meeting point",["bridge","Thay vào đó, hãy gặp nhau bên cạnh cây cầu.",{},"Meet beside the bridge instead.","Instead báo hiệu đổi địa điểm vì nhà thuyền cũ đang được xây lại. Beside đi trực tiếp với the bridge. Chỉ được điền một từ nên bỏ the."]],
["Joining a rowing club Where should the caller leave her car?",["Behind the library","Người gọi nên đỗ xe ở đâu? — Phía sau thư viện.",{"Next to the shops":"Not the one by the shops loại đích danh bãi xe cạnh các cửa hàng.","At the old boat house":"Nhà thuyền cũ đang được xây lại. Người gọi nhắc nó để hỏi đường chứ không được hướng dẫn đỗ xe ở đó."},"Where should the caller leave her car? — Behind the library.","Sau If you drive, nhân viên chỉ rõ the car park behind the library. Phân biệt nơi đỗ xe với nơi gặp nhau bên cầu."]],
["Joining a rowing club Item to bring",["towel","Hãy mang theo khăn tắm vì bạn có thể bị ướt.",{},"Bring a towel because you may get wet.","Sau mệnh lệnh Bring là vật học viên phải tự mang. Áo phao và găng tay đã có sẵn, còn giày đặc biệt không bắt buộc."]],
["Joining a rowing club Minimum swimming distance in metres",["50","Bạn có thể bơi liên tục ít nhất 50 mét không?",{},"Can you swim at least 50 metres without stopping?","At least đặt ngưỡng tối thiểu. Without stopping yêu cầu bơi liền mạch. Ô đã ghi mét nên chỉ điền 50, khác với 80 phút chèo thuyền."]],
["Joining a rowing club What does the student pay?",["£65","Học viên là sinh viên phải trả bao nhiêu? — 65 bảng Anh.",{"£50":"50 đi cùng metres, chỉ khoảng cách bơi tối thiểu chứ không phải tiền.","£90":"90 bảng là the full price trước khi xét ưu đãi sinh viên."},"What does the student pay? — £65.","As a student báo hiệu chuyển từ giá niêm yết sang giá ưu đãi 65 bảng. Bảo hiểm đã nằm trong khoản này."]],
["Joining a rowing club Deadline for sending proof",["Friday","Để giữ chỗ, vui lòng gửi cho chúng tôi bản sao thẻ sinh viên chậm nhất vào thứ Sáu.",{},"To secure your place, please send us a copy of your student card by Friday.","By Friday ấn định hạn cuối. Tonight là dự định gửi sớm của người gọi. Thursday là ngày học chứ không phải hạn nộp giấy tờ."]],
["Harbour Books • Book signing Who is expected to speak?",["A novelist","Ai dự kiến sẽ phát biểu? — Một tiểu thuyết gia.",{"A pharmacist":"Pharmacist là dược sĩ. Sự kiện giới thiệu tiểu thuyết không nói tới thuốc.","A ticket agent":"Ticket agent là nhân viên bán vé. Người nói chuyện được xác định là tác giả.","A tailor":"Tailor là thợ may. Không có hoạt động may đo trong buổi ký sách."},"Who is expected to speak? — A novelist","The author sẽ thảo luận chương cuối. Yêu cầu mang bản tiểu thuyết giúp xác định tác giả là novelist."]],
["Harbour Books • Book signing What must participants do?",["bring a copy of the novel","Người tham gia cần làm gì? — Mang theo một bản tiểu thuyết.",{"wear plain clothing":"Thông báo ký sách không quy định áo trơn hay trang phục.","bring clean trainers":"Không có yêu cầu mang giày thể thao đến phòng trưng bày.","show a reader card":"Sự kiện ở hiệu sách không yêu cầu xuất trình thẻ bạn đọc."},"What must participants do? — bring a copy of the novel","Please bring nêu việc độc giả cần làm. Dấu trang có chữ ký là quà được phát, không phải đồ cần mang."]],
["From: Pixel Studio What must participants do?",["wear plain clothing","Người tham gia cần làm gì? — Mặc trang phục trơn, không họa tiết.",{"bring clean trainers":"Không có yêu cầu về giày trong thư hẹn chụp chân dung.","show a reader card":"Đây là buổi chụp ảnh, không có thủ tục kiểm tra thẻ bạn đọc.","bring a printed CV":"CV là hồ sơ xin việc. Studio không yêu cầu mang hồ sơ in sẵn."},"What must participants do? — wear plain clothing","Please remember to wear nêu yêu cầu trang phục để người xem tập trung vào khuôn mặt khi xem ảnh."]],
["From: Pixel Studio Why are patterned shirts discouraged?",["They distract from faces.","Vì sao không nên mặc áo có họa tiết? — Vì chúng khiến người xem mất tập trung vào khuôn mặt.",{"They are too warm.":"Thư không nói tới nhiệt độ hay độ nóng của áo.","They cost more.":"Không có so sánh giá giữa hai loại áo.","They take longer to print.":"Print dễ gợi liên tưởng tới hoa văn nhưng thư không nói về thời gian in áo."},"Why are patterned shirts discouraged? — They distract from faces.","Distract attention from the face nghĩa là thu hút ánh nhìn ra khỏi khuôn mặt. Đây là lý do studio đề nghị mặc áo trơn."]],
["CALENDAR • Eastside Gym What is being advertised or confirmed?",["Trial class","Sự kiện nào đang được giới thiệu hoặc xác nhận? — Một buổi học thử.",{"Recruitment day":"Recruitment day là ngày tuyển dụng. Không có thông tin ứng tuyển.","Archive tour":"Archive tour là chuyến tham quan kho lưu trữ, khác với lịch của phòng tập.","Cookery demonstration":"Không có hoạt động nấu ăn. Chai nước là đồ được phát."},"What is being advertised or confirmed? — Trial class","Trial class là tên sự kiện ngay dưới thời gian và địa điểm. Phòng nhảy và yêu cầu mang giày phù hợp với buổi tập."]],
["CALENDAR • Eastside Gym What must participants do?",["bring clean trainers","Người tham gia cần làm gì? — Mang giày thể thao sạch.",{"show a reader card":"Thẻ bạn đọc dùng ở thư viện. Lịch tập chỉ yêu cầu giày.","bring a printed CV":"Không có phỏng vấn hay yêu cầu nộp CV.","declare any allergies":"Thông báo không yêu cầu khai báo dị ứng dù có nhắc nước uống."},"What must participants do? — bring clean trainers","Must bring chỉ vật người tập phải tự chuẩn bị. Nước uống đã nằm trong gói đăng ký."]],
["CALENDAR • Eastside Gym When can participants first change clothes?",["6:40 am","Sớm nhất người tham gia có thể thay đồ lúc nào? — 6 giờ 40 sáng.",{"6:20 am":"6 giờ 20 sớm hơn giờ học 40 phút. Đề chỉ cho vào trước 20 phút.","7:40 am":"7 giờ 40 muộn hơn lúc bắt đầu 40 phút, sai cả hướng tính lẫn khoảng thời gian.","7:20 am":"7 giờ 20 là cộng thêm 20 phút, trái nghĩa với beforehand."},"When can participants first change clothes? — 6:40 am","Lớp bắt đầu lúc 7 giờ. Twenty minutes beforehand nghĩa là mở trước 20 phút, nên lùi về 6 giờ 40."]],
["City Library • Archive tour Why might handling be restricted?",["Items are fragile.","Vì sao việc cầm trực tiếp tài liệu có thể bị hạn chế? — Vì tài liệu dễ hư hỏng.",{"A fee is due.":"At no charge chỉ sách hướng dẫn được phát miễn phí. Không có khoản phí nào được nêu làm lý do hạn chế.","The desk is being moved.":"History desk là nơi diễn ra sự kiện, không có thông báo di chuyển quầy.","The tour is late.":"Thông báo nêu giờ bắt đầu và không nói chuyến tham quan bị trễ."},"Why might handling be restricted? — Items are fragile.","Too delicate to handle nghĩa là quá dễ hư hại nên không thể tùy ý cầm vào. Fragile diễn đạt lại delicate."]],
["City Library • Archive tour What must participants do?",["show a reader card","Người tham gia phải làm gì? — Xuất trình thẻ bạn đọc.",{"reserve online":"Thư viện không đề cập đặt chỗ qua mạng.","declare any allergies":"Không có yêu cầu khai báo dị ứng khi xem tài liệu.","bring a printed CV":"CV không thay thế thẻ bạn đọc mà thư viện yêu cầu."},"What must participants do? — show a reader card","Show nghĩa là đưa ra cho nhân viên xem. Reader card là thẻ cần xuất trình, còn archive guides được phát miễn phí."]],
["City Library • Archive tour Where will the event take place?",["history desk","Sự kiện diễn ra ở đâu? — Tại quầy tư liệu lịch sử.",{"ballroom":"Ballroom là phòng khiêu vũ, không xuất hiện trong thông báo tham quan kho tư liệu.","training suite":"Training suite là khu đào tạo. Thông báo chỉ nêu một quầy trong thư viện.","garden terrace":"Garden terrace là sân hiên ngoài vườn, không khớp địa điểm được nêu."},"Where will the event take place? — history desk","Đọc hết câu bắt đầu bằng The event begins. Sau giờ và ngày là địa điểm history desk trong thư viện."]],
["All participants must be ___ by noon.",["registered","Tất cả người tham dự phải hoàn tất đăng ký trước hoặc đúng 12 giờ trưa.",{"register":"Register là dạng nguyên thể. Không đặt ngay sau be trong cấu trúc bị động.","registers":"Registers là động từ chia hiện tại ngôi thứ ba số ít, không theo sau must be.","registration":"Registration là danh từ chỉ thủ tục, không mô tả trạng thái người tham dự."},"All participants must be registered by noon.","Must be + phân từ quá khứ diễn tả trạng thái bắt buộc vào hạn chót. Chủ động sẽ là participants must register, bỏ be."]],
["Please check the seating plan ___.",["carefully","Vui lòng kiểm tra kỹ sơ đồ chỗ ngồi.",{"care":"Care là danh từ hoặc động từ. Muốn dùng danh từ cần cụm with care.","careful":"Careful bổ nghĩa cho danh từ, chẳng hạn a careful check, chứ không bổ nghĩa trực tiếp cho check ở đây.","cared":"Cared là quá khứ của care, không chỉ cách kiểm tra."},"Please check the seating plan carefully.","Carefully trả lời câu hỏi kiểm tra như thế nào. Trạng từ chỉ cách thức đứng sau tân ngữ the seating plan."]],
["___ the room is small, it has excellent lighting.",["Although","Tuy căn phòng nhỏ nhưng ánh sáng trong phòng rất tốt.",{"Despite":"Despite đi với cụm danh từ như its small size hoặc the fact that rồi mới đến mệnh đề.","During":"During cần danh từ chỉ khoảng thời gian, không diễn tả sự tương phản.","Until":"Until chỉ mốc kết thúc. Việc phòng nhỏ không phải thời điểm ánh sáng tốt chấm dứt."},"Although the room is small, it has excellent lighting.","The room is small là mệnh đề đầy đủ. Although nối sự hạn chế về diện tích với ưu điểm về ánh sáng."]],
["Each guest will receive a map ___ arrival.",["upon","Mỗi khách sẽ nhận một tấm bản đồ ngay khi đến.",{"from":"From đánh dấu điểm bắt đầu của một khoảng kéo dài. Việc trao bản đồ diễn ra tại một thời điểm.","into":"Into chỉ hướng vào trong hoặc sự thay đổi trạng thái, không chỉ thời điểm đến.","for":"For thường nêu mục đích. For arrival không có nghĩa là ngay khi khách tới."},"Each guest will receive a map upon arrival.","Upon arrival tương đương as soon as each guest arrives. Arrival là danh từ sau giới từ upon."]],
["Why was the workshop moved?",["To get more natural light","Vì sao buổi học được chuyển phòng? — Để có thêm ánh sáng tự nhiên.",{"To avoid rain":"Không có dự báo mưa. Garden studio vẫn là phòng có cửa sổ.","To fit more people":"Larger bổ nghĩa cho windows, không nói phòng rộng hơn hay có thêm chỗ.","To reduce noise":"Không có chi tiết nào so sánh tiếng ồn giữa hai phòng."},"Why was the workshop moved? — To get more natural light","Phòng mới có cửa sổ lớn hơn. Trong lớp nhiếp ảnh, đây là dấu hiệu cho thấy lợi ích về ánh sáng. Mục đích này được suy ra, không được nói thẳng."]],
["What has stayed the same?",["The starting time","Điều gì vẫn giữ nguyên? — Giờ bắt đầu.",{"The room":"Room Twelve đã được thay bằng garden studio.","The building entrance":"Thông báo không so sánh lối vào trước và sau khi đổi phòng.","The instructor's fee":"Không đề cập thù lao của người hướng dẫn nên không thể xác nhận mức phí giữ nguyên."},"What has stayed the same? — The starting time","Still trong still starts at two xác nhận buổi trình diễn vẫn bắt đầu lúc hai giờ dù địa điểm thay đổi."]],
["What should attendees bring?",["A camera","Người tham dự nên mang gì? — Máy ảnh.",{"A tripod":"Tripods will be provided nghĩa là chân máy đã được chuẩn bị sẵn.","A chair":"Thư không có yêu cầu mang ghế.","A lamp":"Cửa sổ lớn gợi ý về ánh sáng tự nhiên nhưng không có chỉ dẫn mang đèn."},"What should attendees bring? — A camera","Bring your own camera yêu cầu mỗi người tự chuẩn bị máy. Câu sau nêu thứ được ban tổ chức cung cấp."]],
["What does the registration fee cover?",["Lunch","Phí đăng ký bao gồm khoản nào? — Bữa trưa.",{"Car parking":"Parking is extra nghĩa là đỗ xe phải trả riêng.","Train tickets":"Central Station là điểm đón xe trung chuyển. Không có thông tin hỗ trợ vé tàu.","Overnight lodging":"Thư không nhắc tới chỗ ở qua đêm."},"What does the registration fee cover? — Lunch","Cover trong ngữ cảnh chi phí có nghĩa là bao gồm. Your registration includes lunch trả lời trực tiếp câu hỏi."]],
["How can guests avoid a fee?",["Take the shuttle","Khách làm cách nào để tránh mất phí? — Đi xe trung chuyển.",{"Arrive after ten":"Mười giờ là giờ xe cuối rời ga, không phải thời điểm bãi xe miễn phí.","Show a train ticket":"Ga là nơi xe xuất phát. Không có yêu cầu xuất trình vé tàu.","Book lunch early":"Bữa trưa đã nằm trong phí đăng ký và không quyết định phí đỗ xe."},"How can guests avoid a fee? — Take the shuttle","To avoid the parking fee nêu mục đích. Xe miễn phí từ ga trung tâm giúp khách khỏi phải đỗ xe tại địa điểm tổ chức."]],
["When does the final morning shuttle reach the venue?",["10:15","Chuyến xe trung chuyển cuối buổi sáng đến nơi lúc nào? — 10 giờ 15.",{"10:00":"10 giờ là lúc xe rời ga, chưa tính thời gian đi đường.","9:45":"9 giờ 45 là giờ đến của chuyến xuất phát lúc 9 giờ 30, vẫn còn một chuyến sau đó.","10:30":"30 phút là khoảng cách giữa hai chuyến, không phải thời gian xe chạy."},"When does the final morning shuttle reach the venue? — 10:15","Through 10:00 bao gồm chuyến xuất phát lúc 10 giờ. Cộng 15 phút di chuyển được giờ đến 10 giờ 15."]],
["THPT-2025-5",["data analytics","Loại nào không được đoạn 1 liệt kê trong dữ liệu thu thập theo thời gian thực? — Phân tích dữ liệu.",{"plant growth":"Plant growth được liệt kê cuối chuỗi sau and, chỉ quá trình sinh trưởng của cây.","soil conditions":"Soil conditions đứng ngay sau data on, chỉ tình trạng đất.","weather patterns":"Weather patterns nằm giữa tình trạng đất và quá trình sinh trưởng, chỉ diễn biến thời tiết."},"Which of the following is NOT mentioned in paragraph 1 as a type of collected real-time data? — data analytics"]],
["THPT-2025-6",["speed","Từ nào có thể thay cho accelerate ở đoạn 1? — Speed, nghĩa là đẩy nhanh quá trình ra quyết định.",{"guide":"Guide nghĩa là định hướng, chưa nói tốc độ ra quyết định thay đổi.","require":"Require nghĩa là đòi hỏi, biến khả năng đẩy nhanh thành yêu cầu phải thực hiện.","install":"Install dùng khi cài đặt hoặc lắp đặt thiết bị, không phù hợp với quá trình ra quyết định."},"The word accelerate in paragraph 1 can be best replaced by speed."]],
["THPT-2025-7",["increase","Từ nào trái nghĩa với curb ở đoạn 2? — Increase, tức làm tăng lượng hóa chất bị rửa trôi.",{"monitor":"Monitor nghĩa là theo dõi, chưa cho biết lượng hóa chất tăng hay giảm.","reduce":"Reduce là làm giảm, cùng chiều với tác dụng hạn chế của curb.","limit":"Limit gần nghĩa nhất với curb, trong khi đề hỏi OPPOSITE."},"The word curb in paragraph 2 is OPPOSITE in meaning to increase."]],
["THPT-2025-8",["zone","Đại từ it ở đoạn 3 chỉ gì? — Từng khu vực tưới.",{"week":"Week là khoảng thời gian dự báo mưa, không phải đối tượng cần nước.","equipment":"Equipment đo độ khô, còn van cấp nước cho từng khu vực.","dryness":"Dryness là tình trạng được đo chứ không phải nơi nhận nước."},"The word it in paragraph 3 refers to zone."]],
["THPT-2025-9",["Money saved thanks to smart irrigation maintains the economic practicality of projects in dry areas.","Câu nào diễn đạt sát nhất ý được gạch chân ở đoạn 3? — Tiền tiết kiệm nhờ tưới thông minh giúp các dự án ở vùng khô hạn tiếp tục khả thi về kinh tế.",{"Projects in dry regions are feasible because of the huge budget gained from applying smart irrigation.":"Huge budget là ngân sách lớn. Tiết kiệm chi phí không có nghĩa là nhận được khoản ngân sách lớn.","Continents with dry climate are the most likely to enjoy financial benefits from smart irrigation projects.":"Most likely đưa thêm so sánh về xác suất hưởng lợi giữa các châu lục mà tác giả không nêu.","In places with hot weather, economic projects are possible with money saved from smart irrigation.":"Hot chỉ nhiệt độ cao, không đồng nghĩa với dry. Economic projects cũng làm sai phạm vi dự án nông nghiệp."},"Which of the following best paraphrases the underlined sentence in paragraph 3? — Money saved thanks to smart irrigation maintains the economic practicality of projects in dry areas."]],
["THPT-2025-10",["With the help of analytic tools, project farmers can anticipate market demand.","Theo đoạn 4, nhận định nào đúng? — Nhờ các công cụ phân tích, nông dân tham gia dự án có thể dự báo nhu cầu thị trường.",{"Customers tend to find the entries frozen by blockchain records untrustworthy.":"So customers can trust it nêu mục đích tăng lòng tin, trái với untrustworthy.","The digital trail would stop after the project partners have gathered their harvest.":"Does not stop at the farm gate bác bỏ ý kết thúc theo dõi sau thu hoạch.","Cloud platforms allow processors to predict demand for the following seasons.":"Nền tảng đám mây dùng để nhập số liệu. Bài gán chức năng dự báo cho công cụ phân tích và nhắc đến người nông dân."},"Which of the following is TRUE according to paragraph 4? — With the help of analytic tools, project farmers can anticipate market demand."]],
["THPT-2025-11",["Paragraph 4","Đoạn nào đề cập đến việc theo dõi nông sản theo thời gian thực? — Đoạn 4.",{"Paragraph 1":"Đoạn 1 có cụm real-time nhưng theo dõi đất, thời tiết và cây đang lớn, chưa nói đến theo dõi sản phẩm thu hoạch.","Paragraph 2":"Đoạn 2 nói về vị trí gieo hạt và cảnh báo sâu hại, không theo dõi bảo quản hay giao hàng.","Paragraph 3":"Đoạn 3 cập nhật độ khô theo giờ để tưới, không cập nhật tình trạng nông sản."},"Which paragraph mentions real-time tracking of produce? — Paragraph 4"]],
["THPT-2025-12",["Paragraph 2","Đoạn nào nêu biện pháp phòng ngừa mối đe dọa sinh học? — Đoạn 2.",{"Paragraph 4":"Đoạn 4 theo dõi chuỗi cung ứng, không nêu sinh vật gây hại.","Paragraph 3":"Đoạn 3 điều tiết nước theo độ khô và dự báo mưa. Đây là yếu tố thời tiết.","Paragraph 1":"Đoạn 1 kể tên công nghệ nhưng chưa mô tả cách phát hiện sớm côn trùng."},"Which paragraph mentions a preventive measure against biological threats? — Paragraph 2"]],
["Email — New catalogue Blank 1",["requesting","Cảm ơn bạn đã yêu cầu chúng tôi gửi danh mục sản phẩm.",{"requests":"Requests nếu là danh từ số nhiều cần for trước our catalogue. Nếu là động từ chia ngôi thì không đứng sau for.","requested":"Requested không diễn đạt hành động của người nhận sau thank you for.","request":"Request dạng động từ nguyên thể không theo sau giới từ for. Nếu dùng danh từ cần your request for."},"Thank you for requesting our catalogue."]],
["Email — New catalogue Blank 2",["yesterday","Hôm qua chúng tôi đã gửi danh mục bằng dịch vụ chuyển phát nhanh.",{"tomorrow":"Tomorrow chỉ ngày mai, trái với hành động đã gửi.","soon":"Soon báo thời điểm sắp tới hoặc cần một mốc quá khứ để hiểu là ngay sau đó. Thư không nêu mốc đó.","next":"Next đứng riêng chỉ thứ tự tiếp theo, không nêu ngày gửi như thông báo này."},"We sent it yesterday by express post."]],
["Email — New catalogue Blank 3",["It should arrive within two days.","Danh mục dự kiến sẽ đến tay bạn trong vòng hai ngày.",{"The building has three floors.":"Số tầng của tòa nhà không liên quan đến việc chuyển phát.","Please wear protective boots.":"Yêu cầu mang ủng bảo hộ không phù hợp với thư xác nhận gửi danh mục.","Staff must attend training.":"Việc đào tạo nhân viên không liên quan đến người nhận thư."},"It should arrive within two days."]],
["Email — New catalogue Blank 4",["available","Bạn cũng có thể xem bản điện tử trên mạng.",{"availability":"Availability là danh từ chỉ sự sẵn có. Không thể đồng nhất bản điện tử với tính sẵn có.","avail":"Avail là động từ, thường gặp trong avail oneself of, không mô tả trạng thái sau is.","availably":"Availably là trạng từ, không làm tính từ mô tả bản điện tử sau is."},"A digital copy is also available online."]],
["Memo — Travel claims Blank 1",["include","Mọi hồ sơ thanh toán công tác phí đều phải kèm hóa đơn gốc.",{"includes":"Includes là dạng chia ngôi thứ ba số ít. Must giữ động từ theo sau ở nguyên thể.","included":"Included là quá khứ hoặc phân từ. Muốn dùng bị động phải có be và thay đổi đối tượng làm chủ ngữ.","including":"Including thường mở đầu phần liệt kê. Ở đây must cần động từ chính dạng nguyên thể."},"All travel claims must include original receipts."]],
["Memo — Travel claims Blank 2",["Photocopies will not be accepted.","Bản photocopy sẽ không được chấp nhận.",{"We serve dinner at six.":"Giờ phục vụ bữa tối không làm rõ loại hóa đơn phải nộp.","The prize was a bicycle.":"Giải thưởng xe đạp không liên quan đến hoàn tiền công tác.","The windows are open.":"Tình trạng cửa sổ không bổ sung điều kiện cho hồ sơ."},"Photocopies will not be accepted."]],
["Memo — Travel claims Blank 3",["within","Vui lòng nộp hồ sơ trong vòng mười ngày kể từ khi trở về.",{"towards":"Towards chỉ hướng hoặc thời điểm gần đến, không đặt hạn chót tính từ ngày về.","among":"Among dùng khi nói đến một nhóm đối tượng, không diễn đạt thời hạn.","onto":"Onto chỉ chuyển động lên một bề mặt, không chỉ khoảng thời gian."},"Please file your claim within ten days of returning."]],
["Memo — Travel claims Blank 4",["promptly","Phòng tài chính sẽ nhanh chóng xử lý hồ sơ.",{"prompt":"Prompt là tính từ, có thể nói prompt processing nhưng không bổ nghĩa cho process it ở đây.","prompting":"Prompting diễn tả hành động thúc giục, không chỉ tốc độ xử lý.","promptness":"Promptness là danh từ. Muốn dùng để chỉ cách thức cần cụm with promptness."},"Finance will process it promptly."]],
["Invitation — Workshop Blank 1",["pleased","Chúng tôi vui mừng thông báo về một buổi hội thảo miễn phí.",{"pleasure":"Pleasure là danh từ, thường dùng trong It is a pleasure to announce.","please":"Please là động từ làm hài lòng ai đó, không chỉ cảm xúc của we sau are.","pleasantly":"Pleasantly là trạng từ, cần thêm tính từ như surprised để mô tả cảm xúc."},"We are pleased to announce a free workshop."]],
["Invitation — Workshop Blank 2",["limited","Hội thảo chỉ có chỗ cho hai mươi người.",{"limiting":"Limiting tạo nghĩa chủ động đang hạn chế và cần đối tượng bị hạn chế.","limits":"Limits là động từ đã chia hoặc danh từ số nhiều, không tạo được cấu trúc is limited to.","limit":"Limit là dạng gốc, thiếu đuôi ed để diễn tả giới hạn được áp đặt."},"Space is limited to twenty people."]],
["Invitation — Workshop Blank 3",["Early registration is therefore recommended.","Vì vậy, bạn nên đăng ký sớm.",{"The train arrives late.":"Không có thông tin đi tàu. Việc tàu trễ không phải hệ quả của giới hạn số chỗ.","Please clean the plates.":"Yêu cầu rửa đĩa không nối thông tin số chỗ với cách đăng ký.","Our store sells boots.":"Cửa hàng bán ủng không liên quan đến việc đặt chỗ hội thảo."},"Early registration is therefore recommended."]],
["Invitation — Workshop Blank 4",["visit","Để giữ chỗ, hãy truy cập trang web của chúng tôi.",{"visited":"Visited là quá khứ, không mở đầu câu yêu cầu.","visits":"Visits cần chủ ngữ ngôi thứ ba số ít, trong khi người được yêu cầu là you.","visiting":"Visiting không tạo mệnh đề chính hoàn chỉnh sau cụm chỉ mục đích."},"To reserve a seat, visit our website."]],
["The courier ___ the parcel yesterday.",["delivered","Nhân viên chuyển phát đã giao kiện hàng hôm qua.",{"delivers":"Delivers diễn tả thói quen ở hiện tại, mâu thuẫn với yesterday.","delivering":"Delivering cần trợ động từ was để tạo quá khứ tiếp diễn.","deliver":"Deliver không mang dấu hiệu quá khứ và cũng không hòa hợp với chủ ngữ số ít ở hiện tại."},"The courier delivered the parcel yesterday."]],
["Please call us before ___ the gate.",["opening","Vui lòng gọi cho chúng tôi trước khi mở cổng.",{"open":"Open cần chủ ngữ trong before you open the gate.","opens":"Opens cần chủ ngữ ngôi thứ ba số ít, trong khi lời nhắn hướng tới you.","opened":"Opened có thể dùng trong before the gate is opened, nhưng câu này đặt the gate sau động từ."},"Please call us before opening the gate."]],
["We need a ___ of the receipt.",["copy","Chúng tôi cần một bản sao biên lai.",{"copies":"Copies là số nhiều, không thể theo ngay sau a.","copied":"Copied là phân từ mô tả vật được sao chép, còn chỗ trống cần tên một vật.","copying":"Copying chỉ quá trình sao chép, không chỉ một bản sao cụ thể cần nộp."},"We need a copy of the receipt."]],
["The truck will arrive ___ Friday morning.",["on","Xe tải sẽ đến vào sáng thứ Sáu.",{"in":"In the morning chỉ buổi nói chung. Khi thêm Friday dùng on Friday morning.","at":"At thường chỉ giờ cụ thể như at ten, không đi với Friday morning.","by the":"By the Friday morning cần ngữ cảnh xác định buổi sáng đặc biệt và diễn tả hạn chót. Câu này thông báo thời điểm đến."},"The truck will arrive on Friday morning."]],
["What did the customer order?",["Chairs","Khách đã đặt món hàng gì? — Ghế.",{"Tables":"Furniture là tên ngành hàng, còn món được nhắc cụ thể là chairs, không phải bàn.","Tools":"Xe tải cần sửa nhưng không có đơn đặt dụng cụ sửa chữa.","Boxes":"Không có thông tin khách mua hộp. Your chairs mới là tân ngữ của deliver."},"What did the customer order? — Chairs"]],
["When is the new delivery?",["Friday at ten","Lịch giao hàng mới là khi nào? — Mười giờ thứ Sáu.",{"Wednesday at ten":"Wednesday là ngày dự định ban đầu và không kèm giờ.","Friday at noon":"Friday đúng ngày nhưng noon là hạn gọi lại trong hôm nay.","Today at noon":"Trưa nay là hạn báo nếu khách không tiện, không phải lúc giao ghế."},"When is the new delivery? — Friday at ten"]],
["Why might the customer call?",["To change the proposed time","Vì sao khách có thể cần gọi lại? — Để đổi giờ giao hàng vừa được đề xuất.",{"To pay a bill":"Không có yêu cầu thanh toán hay số tiền phải trả.","To order more furniture":"Đơn ghế đã có sẵn. Jo không mời khách mua thêm.","To request repairs":"Xe thuộc bên giao hàng. Khách không được yêu cầu thu xếp sửa xe."},"Why might the customer call? — To change the proposed time"]],
["Which entrance should drivers use?",["Gate B","Tài xế phải đi vào lối nào? — Cổng B.",{"Gate A":"Pedestrians only nghĩa là cổng A chỉ dành cho người đi bộ.","The main lobby":"Không có chỉ dẫn vào sảnh chính. Must use quy định rõ cổng phải đi.","The staff entrance":"Thông báo không nói lối dành cho nhân viên là lối nhận hàng."},"Which entrance should drivers use? — Gate B"]],
["What does the guard need?",["An order number","Bảo vệ cần thông tin gì? — Mã đơn hàng.",{"A receipt":"Receipt là biên lai thanh toán, không phải mã được yêu cầu sau give.","A business card":"Business card cung cấp thông tin liên hệ, không phải mã nhận diện đơn.","A phone number":"Phone number cũng có chữ number nhưng thông báo dùng order, không phải phone."},"What does the guard need? — An order number"]],
["What happens after five to uncollected orders?",["They are kept for pickup","Sau năm giờ chiều, các đơn chưa nhận sẽ được xử lý thế nào? — Hàng được giữ lại để khách đến lấy.",{"They are canceled":"Held until cho thấy đơn vẫn được giữ đến ngày làm việc tiếp theo, không bị hủy.","They are sold":"Không có thông báo bán lại hàng sau hạn.","They are shipped home":"Pickup là khách đến lấy. Không có cam kết chuyển sang giao tận nhà."},"What happens after five to uncollected orders? — They are kept for pickup"]],
["ONE WORD ONLY · Location near the municipal weather station",["airport","Tuy nhiên, thiết bị đó được đặt trên một cánh đồng cạnh sân bay, cách xa khu dân cư.",{},"That instrument, however, stood in a field beside the airport, well outside the built-up area.","Beside xác định địa điểm nằm cạnh trạm. Field là nơi đặt thiết bị, còn airport là địa điểm bên cạnh."]],
["ONE WORD ONLY · Shape of the black object enclosing a thermometer",["sphere","Thiết bị thứ hai gồm một nhiệt kế đặt trong quả cầu màu đen đã hé lộ một manh mối.",{},"A second instrument, consisting of a thermometer inside a black sphere, provided a clue.","Inside chỉ vật bao quanh nhiệt kế. Sphere là hình cầu ba chiều, còn black chỉ màu."]],
["ONE WORD ONLY · Surface producing the highest readings",["asphalt","Ở các sân chơi không có mái che, thiết bị ghi được chỉ số cao nhất phía trên mặt đường nhựa sẫm màu.",{},"In the exposed playgrounds, its highest readings were obtained above dark asphalt.","Sau above là dark asphalt. Câu hỏi cần tên vật liệu nên giữ danh từ asphalt và bỏ tính từ dark."]],
["ONE WORD ONLY · Material used for temporary shade",["canvas","Nhóm nghiên cứu thuyết phục một trường căng tấm vải bạt lớn trên một phần sân.",{},"The team persuaded one school to suspend a large piece of canvas over a section of its yard.","A large piece of dẫn tới tên vật liệu. Shade là tác dụng che nắng, canvas mới là thứ được căng lên."]],
["ONE WORD ONLY · People children wanted to stay close to",["friends","Một số học sinh giải thích rằng dù có ghế trong bóng râm, các em cũng không ngồi nếu phải rời xa bạn bè.",{},"Several pupils explained that even when a shaded seat was available, they would not use it if it meant leaving their friends.","Leaving their friends cho biết các em muốn ở gần ai. Pupils chỉ người trả lời phỏng vấn."]],
["ONE WORD ONLY · Liquid that trees can help absorb",["rainwater","Tuy vậy, cây còn có ích ở những mặt khác như tạo cơ hội tìm hiểu động vật hoang dã và hút nước mưa sau bão.",{},"Yet trees offered other advantages, including opportunities for studying wildlife and absorbing rainwater after storms.","Absorbing cần tên chất được hấp thụ. Rainwater viết liền thành một từ, còn storms chỉ hoàn cảnh."]],
["ONE WORD ONLY · Structure protecting roots while providing seating",["bench","Để bảo vệ rễ khỏi sức ép của hàng trăm bàn chân, người ta đặt ghế băng gỗ cao quanh mỗi khu trồng cây để mọi người có chỗ ngồi.",{},"To protect the roots from the pressure of hundreds of feet, each planting area was surrounded by a raised wooden bench that also provided somewhere to sit.","Đồ vật phải vừa bảo vệ rễ vừa làm chỗ ngồi. Trong raised wooden bench chỉ bench gọi tên đồ vật."]],
["ONE WORD ONLY · Printed aid for standardising colour descriptions",["chart","Thay vì nhờ người giám sát phân xử từng bất đồng, bảo tàng mua một bảng in có các mẫu được đánh số.",{},"Rather than asking a supervisor to settle every dispute, the museum purchased a printed chart with numbered samples.","Chart là công cụ đối chiếu màu. Samples là những mẫu nằm trên bảng và ở dạng số nhiều."]],
["ONE WORD ONLY · Instrument used to inspect button edges",["microscope","Một chuyên gia đề nghị soi các mép cúc dưới kính hiển vi.",{},"A specialist suggested examining the edges under a microscope.","Under a microscope nêu cách quan sát mép cúc. Câu hỏi cần dụng cụ, không cần tên bộ phận được soi."]],
["ONE WORD ONLY · Prestigious material mentioned in sales descriptions",["ivory","Đặc biệt, người bán vẫn nhắc đến ngà voi rất lâu sau khi các nhà sản xuất chuyển sang nguyên liệu rẻ hơn.",{},"In particular, references to ivory continued long after manufacturers had switched to cheaper ingredients.","Câu hỏi hỏi chất liệu được quảng bá, không hỏi vật liệu thực dùng. References to dẫn đến ivory."]],
["ONE WORD ONLY · Paper supports on which buttons were sold",["cards","Một nguồn bằng chứng độc lập hữu ích chính là những tấm bìa giấy nhỏ vẫn còn gắn các cúc áo chưa dùng.",{},"A useful source of independent evidence turned out to be the small paper cards to which unused buttons were still attached.","Paper mô tả chất liệu. Cards là những tấm đỡ cúc và cần giữ dạng số nhiều như trong bài."]],
["ONE WORD ONLY · Field in which costume designers worked",["theatre","Các nhà thiết kế phục trang sân khấu muốn biết kiểu cài nào phù hợp với một thời kỳ cụ thể.",{},"Costume designers working in theatre wanted to know which fastening would suit a particular period.","Working in dẫn đến lĩnh vực nghề nghiệp. Chép theatre theo cách viết của đoạn văn."]],
["ONE WORD ONLY · Item added to photographs to indicate scale",["ruler","Nhóm chụp ảnh bổ sung góc nhìn thứ hai và đặt một chiếc thước nhỏ cạnh từng hiện vật để người xem ước lượng kích thước mà không phải mở trang khác.",{},"The photography team added a second view and placed a small ruler beside each object so that users could estimate its dimensions without opening another page.","Ruler cung cấp mốc kích thước. Góc chụp bổ sung giúp thấy mặt kia nhưng không cho biết tỷ lệ."]],
["ONE WORD ONLY · Collection selected for the next stage",["tools","Khi bảo tàng chuyển sang bộ sưu tập dụng cụ gia đình, người quản lý dự án chủ động mời một số người có thể sử dụng dữ liệu đến buổi họp lập kế hoạch đầu tiên.",{},"When the museum moved on to a collection of household tools, the project manager deliberately invited several potential users to the first planning meeting.","Moved on to báo hiệu giai đoạn kế tiếp. Household bổ nghĩa cho tools nên chỉ chép danh từ số nhiều."]],
["ONE WORD ONLY · Physical factor often confused with the kind of task",["medium","Một yếu tố là phương tiện vật chất dùng để truyền tải thông tin.",{},"One is the physical medium through which information is delivered.","Physical medium là cách trình bày thông tin trên giấy hay màn hình. Mental work là yếu tố còn lại, chỉ nhiệm vụ tư duy."]],
["ONE WORD ONLY · Viewpoint used in the journey recording",["pedestrian","Sau đó, người ta cất bản đồ đi và cho người tham gia xem đoạn phim ghi lại hành trình qua thị trấn từ góc nhìn của người đi bộ.",{},"The maps were then removed and participants watched a recording of a journey through the town from the perspective of a pedestrian.","From the perspective of xác định góc nhìn. Pedestrian là người có góc nhìn ấy, không phải người đang xem phim."]],
["ONE WORD ONLY · Source used to draw the town in the final task",["memory","Cách biệt lớn nhất xuất hiện ở nhiệm vụ cuối cùng, khi người tham gia phải vẽ lại thị trấn theo trí nhớ.",{},"The largest gap appeared in a final task requiring participants to draw the town from memory.","Draw from memory nghĩa là vẽ lại theo trí nhớ sau khi đã cất bản đồ. Map không còn là tài liệu để nhìn theo."]],
["ONE WORD ONLY · Part of the body tracked during planning",["eyes","Người tham gia được khuyến khích nói ra suy nghĩ trong lúc một máy quay nhỏ theo dõi mắt họ.",{},"Participants were encouraged to speak their thoughts aloud while a small camera tracked their eyes.","Camera là thiết bị theo dõi. Tân ngữ sau tracked their là bộ phận được quan sát, cần giữ số nhiều eyes."]],
["ONE WORD ONLY · Natural feature used to establish direction",["river","Một người khác dựa vào hướng của dòng sông để xác định con phố nằm ở phía nào của thị trấn.",{},"Another used the angle of a river to establish which side of town a street occupied.","Angle mô tả hướng dùng để suy luận. River mới là địa hình tự nhiên mà câu hỏi yêu cầu."]],
["ONE WORD ONLY · Feature users are asked to locate in one prototype",["landmark","Một phiên bản thử nghiệm khác đôi lúc yêu cầu người dùng đoán hướng của một địa điểm quen thuộc trước khi hiển thị nó trên màn hình.",{},"Another occasionally asks users to predict the direction of a familiar landmark before revealing it on the screen.","Another chỉ mẫu ứng dụng thứ hai ở đoạn F. Đoạn A cũng có landmark nhưng nói về người tự lập đường đi, không nói tới tính năng ứng dụng."]],
["ONE WORD ONLY · Time gap between learning and assessment",["interval","Hơn nữa, các nhà nghiên cứu kiểm tra kiến thức sau một khoảng thời gian ngắn nên vẫn chưa biết sau một tháng người tham gia còn nhớ được bao nhiêu.",{},"Moreover, the researchers tested knowledge after a short interval, leaving open the question of how much would survive a month later.","After a short interval nói về lần kiểm tra thực tế. A month là giả định chưa được kiểm chứng. Chỉ chép danh từ interval."]],
["The buttons were chosen because they appeared easy to catalogue.",["True","Người ta chọn bộ sưu tập cúc áo vì nghĩ rằng việc lập danh mục sẽ đơn giản.",{"False":"Khó khăn chỉ xuất hiện sau khi dự án bắt đầu. Câu hỏi xét ấn tượng ban đầu, thể hiện qua appeared.","Not Given":"A nêu thẳng lý do chọn thử nghiệm bằng precisely because it seemed uncomplicated."}]],
["The colour system eliminated disagreement completely.",["False","Hệ thống phân loại màu đã loại bỏ hoàn toàn những bất đồng.",{"True":"Reduced considerably nghĩa là giảm đáng kể, chưa đến mức eliminated completely. Một số bề mặt còn đổi màu theo góc nhìn.","Not Given":"B đã đánh giá mức độ hiệu quả của bảng màu, đủ để kiểm tra từ completely."}]],
["The specialist had previously worked for a button factory.",["Not Given","Vị chuyên gia từng làm việc cho một nhà máy sản xuất cúc áo.",{"True":"Đề xuất soi mép cúc dưới kính hiển vi cho thấy kiến thức chuyên môn nhưng không chứng minh nơi từng làm việc.","False":"C không cung cấp tiểu sử để loại trừ khả năng chuyên gia từng làm ở nhà máy."}]],
["The advertising historian influenced how old descriptions were treated.",["True","Nhà nghiên cứu lịch sử quảng cáo đã tác động đến cách xử lý các mô tả cũ.",{"False":"Đoạn D đối chiếu kế hoạch xóa mô tả cũ với quyết định giữ cả hai phiên bản sau chuyến thăm.","Not Given":"Changed that policy chỉ rõ chính chuyến thăm đã làm thay đổi cách lưu hồ sơ."}]],
["Donation dates always indicated production dates.",["False","Ngày tiếp nhận hiện vật hiến tặng luôn cho biết ngày sản xuất.",{"True":"Sổ ghi năm nhận đồ, trong khi một số hộp kim chỉ chứa đồ dùng của nhiều thế hệ. Always quá tuyệt đối.","Not Given":"E phân biệt rõ năm nhận với năm làm ra hiện vật, dù không xác định được năm sản xuất chính xác."}]],
["The museum charged designers for online access.",["Not Given","Bảo tàng thu phí các nhà thiết kế khi họ truy cập trực tuyến.",{"True":"Việc nhà thiết kế gửi câu hỏi sau khi hồ sơ được đăng không chứng minh họ đã trả phí.","False":"Đăng hồ sơ lên mạng không đồng nghĩa với miễn phí. F không nói về giá truy cập."}]],
["A blocked street may expose different types of route knowledge.",["True","Một con đường bị chặn có thể cho thấy người ta hiểu đường đi theo những cách khác nhau.",{"False":"Cả hai người có thể đến đích khi đường thông nhưng khả năng tìm đường vòng khác nhau khi gặp chướng ngại.","Not Given":"A nêu tình huống đường bị chặn và so sánh trực tiếp hai cách ghi nhớ đường."}]],
["The author considers paper maps impossible to use passively.",["False","Tác giả cho rằng không thể sử dụng bản đồ giấy một cách thụ động.",{"True":"G nói đường kẻ sẵn trên giấy cũng có thể giúp người đi đỡ phải suy nghĩ, trái với impossible.","Not Given":"Tác giả so sánh đường kẻ trên giấy với chỉ dẫn bằng giọng nói và nêu rõ cả hai đều có thể giảm công sức."}]],
["Tablet users had longer to study the map.",["False","Người dùng máy tính bảng có nhiều thời gian xem bản đồ hơn.",{"True":"Everyone had the same amount of study time loại trừ khả năng một nhóm được xem lâu hơn.","Not Given":"C đã xác nhận thời lượng bằng nhau. Không cần biết chính xác số phút."}]],
["The research team designed the tablets themselves.",["Not Given","Nhóm nghiên cứu tự thiết kế các máy tính bảng.",{"True":"Thiết kế thí nghiệm có sử dụng máy tính bảng không chứng minh nhóm tự thiết kế thiết bị.","False":"Bài cũng không xác nhận máy do bên khác thiết kế, nên chưa thể bác bỏ nhận định."}]],
["Independent planners did better after a bridge closed.",["True","Những người tự lập lộ trình làm tốt hơn sau khi một cây cầu bị đóng.",{"False":"Nhóm có lộ trình sẵn chỉ nhỉnh hơn ở lần đầu. Sau khi đóng cầu, nhóm tự lập đường đi tìm được phương án thay thế tốt hơn.","Not Given":"D so sánh kết quả của hai nhóm trong chính tình huống cầu đóng."}]],
["The author recommends interruptions for emergency drivers.",["False","Tác giả khuyên nên ngắt quãng chỉ dẫn đối với tài xế lái xe khẩn cấp.",{"True":"F ưu tiên tốc độ và giảm số quyết định cho tài xế. Lời nhắc tương tác được gợi ý cho người đi bộ thong thả.","Not Given":"F nêu riêng cách thiết kế cho xe khẩn cấp, nên có căn cứ đánh giá lời khuyên này."}]],
["The researchers know how much participants remembered after a month.",["False","Các nhà nghiên cứu biết người tham gia còn nhớ được bao nhiêu sau một tháng.",{"True":"G nói họ chỉ kiểm tra sau một khoảng ngắn và kết quả sau một tháng vẫn là câu hỏi bỏ ngỏ.","Not Given":"Điều cần xét là nhóm có biết kết quả hay chưa. Leaving open the question xác nhận họ chưa biết."}]],
["When does the shift start?",["8:30","Ca làm bắt đầu lúc mấy giờ? — Tám giờ rưỡi.",{"8:00":"Eight thirty có thêm ba mươi phút sau tám giờ.","9:30":"Giữ đúng phút nhưng đổi eight thành nine, muộn một giờ.","9:00":"Chín giờ tròn muộn hơn giờ bắt đầu ca nửa tiếng."}]],
["Where should you leave your coat?",["In the staff room","Bạn nên để áo khoác ở đâu? — Trong phòng nhân viên.",{"At the entrance":"Không có chỉ dẫn để áo ở cửa ra vào.","At the front desk":"Front desk là nơi gặp Alex sau khi cất áo.","In the office":"Staff room là phòng dành cho nhân viên, lời thoại không nhắc văn phòng."}]],
["What will Alex give you?",["A name tag","Alex sẽ đưa cho bạn thứ gì? — Một chiếc thẻ tên.",{"A uniform":"Đồng phục là uniform, không phải vật được nhắc sau give you.","A key":"Lời thoại không nói tới việc giao chìa khóa.","A book":"River Books là tên cửa hàng, không cho biết Alex sẽ tặng sách."}]],
["On which day is the café closed?",["Monday","Quán cà phê đóng cửa vào ngày nào? — Thứ Hai.",{"Tuesday":"Thứ Ba vẫn phục vụ bữa trưa từ 11 giờ đến 14 giờ.","Friday":"Không có thông báo nghỉ vào thứ Sáu. Ngày sau closed on là Monday.","Sunday":"Không thể suy từ thói quen nghỉ cuối tuần khi thông báo đã ghi rõ thứ Hai."}]],
["When does lunch service end on Tuesday?",["2 p.m.","Thứ Ba, quán ngừng phục vụ bữa trưa lúc mấy giờ? — Hai giờ chiều.",{"11 a.m.":"11 giờ là mốc bắt đầu sau from.","12 noon":"12 giờ trưa nằm giữa khoảng phục vụ.","3 p.m.":"15 giờ muộn hơn một giờ so với mốc sau to."}]],
["What do staff need to show for a free drink?",["A staff card","Nhân viên cần xuất trình gì để được nhận đồ uống miễn phí? — Thẻ nhân viên.",{"A ticket":"Thông báo yêu cầu staff card, không yêu cầu vé.","A menu":"Thực đơn liệt kê món ăn, không xác nhận tư cách nhân viên.","A phone":"Thông báo không nhắc việc dùng điện thoại để nhận ưu đãi."}]],
["THPT-2025-0",["being uncertain about the product until seeing it directly","Kỳ nghỉ nào cũng có rủi ro, từ ốm đau, thời tiết xấu, không đặt được dịch vụ mong muốn nếu chần chừ cho đến việc chưa biết chắc sản phẩm ra sao trước khi tận mắt thấy.",{"for a certain product to be seen directly":"For ... to be seen nói đến việc sản phẩm được nhìn thấy, chưa nêu điều khiến khách lo ngại.","what are the products we will be certainly seeing directly":"What are đảo trợ động từ như câu hỏi trực tiếp và phá vỡ chuỗi liệt kê sau or.","until we certainly see its products directly":"Until chỉ thời điểm kết thúc, trong khi sau or cần thêm một dạng rủi ro."},"All holidays involve some element of risk, whether in the form of illness, bad weather, being unable to get what we want if we delay booking, or being uncertain about the product until seeing it directly."]],
["THPT-2025-1",["so the presence of risk is not in itself a barrier to tourism","Dĩ nhiên, một số du khách thích có chút rủi ro vì điều đó khiến kỳ nghỉ thêm hồi hộp, nên bản thân rủi ro không phải là rào cản đối với du lịch.",{"but do not present any risks and barriers to tourism itself":"But do not present khiến chủ thể của present là du khách, trong khi tác giả đang xét tác động của rủi ro.","if the barrier of tourism itself is not in the presence of risk":"If đặt thêm điều kiện về rào cản mà ví dụ phía trước không đòi hỏi.","and tourism itself does not present any barriers or risks":"Đảo chiều lập luận thành du lịch không gây rủi ro, trái với câu mở đoạn."},"Some tourists, of course, relish a degree of risk, as this gives an edge of excitement to the holiday, so the presence of risk is not in itself a barrier to tourism."]],
["THPT-2025-2",["As a result, there will be much less concern about the risk of poor weather than about the risk of crime","Vì vậy, người ta sẽ ít lo về nguy cơ thời tiết xấu hơn nhiều so với nguy cơ gặp tội phạm.",{"Similarly, the concern about the risk of poor weather will be much greater than that about the risk of crime":"Similarly báo hiệu hai ý tương tự nhưng câu trước nêu nguyên tắc, câu sau minh họa hệ quả. B còn đảo mức độ lo ngại.","As earlier mentioned, the risk of crime will be of much greater concern to people than that of poor weather":"As earlier mentioned ngụ ý đã so sánh hai nguy cơ này trước đó. Bài chưa hề nhắc đến tội phạm.","People, by contrast, will be far less concerned about the risk of crime than about that of poor weather":"By contrast cần một ý tương phản trước đó và phương án này còn cho rằng tội phạm ít đáng lo hơn."},"As a result, there will be much less concern about the risk of poor weather than about the risk of crime."]],
["THPT-2025-3",["Risk is also a factor in the methods chosen by customers to book their holidays","Rủi ro cũng ảnh hưởng đến cách khách hàng chọn để đặt kỳ nghỉ.",{"Holidays are also booked after customers choose factors and methods without risk":"After áp đặt trình tự thời gian và giả định có cách đặt hoàn toàn an toàn.","Customers also book their holidays by choosing the methods without risky factors":"Without risky factors khẳng định khách loại bỏ được mọi rủi ro. Đoạn sau chỉ nói tới sự dè dặt.","Also, the factors and methods customers choose to book their holidays are risky":"Gọi các phương thức đặt chỗ là nguy hiểm khác với nói rằng cảm nhận về rủi ro ảnh hưởng đến lựa chọn."},"Risk is also a factor in the methods chosen by customers to book their holidays."]],
["THPT-2025-4",["the suspicion that information received through the Internet will be biased","Có bằng chứng cho thấy một số du khách vẫn ngại tìm thông tin và đặt dịch vụ trực tuyến một phần vì không được gặp trực tiếp đại lý du lịch đáng tin cậy và hy vọng là có chuyên môn, phần khác vì nghi thông tin trên mạng thiên vị bên cung cấp.",{"due to the Internet, through which biased and suspicious information is received":"Due to lặp chức năng của to trong attributed to và biến Internet thành nguyên nhân trực tiếp.","the biased information received through the Internet will be suspicious":"Will be suspicious tạo mệnh đề độc lập sau attributed to. Người nghi ngờ là du khách.","thanks to the biased information received through the Internet with the suspicion":"Thanks to không song song với the lack và with the suspicion không nêu rõ khách nghi điều gì."},"There is evidence that much of the continuing reluctance shown by some tourists to seek information and make bookings through Internet providers can be attributed to, in part, the lack of face-to-face contact with a trusted-and, hopefully, expert - travel agent and, in part, the suspicion that information received through the Internet will be biased in favour of the information provider."]],
["Staff entrance Blank 1",["locked","Từ thứ Hai, cửa bên sẽ bị khóa sau sáu giờ.",{"locking":"Will be locking là tương lai tiếp diễn chủ động, khiến cửa trở thành bên thực hiện việc khóa.","lock":"Lock là dạng nguyên thể. Có thể dùng sau will nhưng ở đây đã có be và cần phân từ bị động.","locks":"Locks chia hiện tại ngôi thứ ba, không đứng sau will be."},"Starting Monday, the side door will be locked after six."]],
["Staff entrance Blank 2",["instead","Vui lòng dùng lối vào chính thay cho cửa bên.",{"yet":"Yet ở cuối câu thường mang nghĩa “chưa” trong câu phủ định hoặc nghi vấn, không diễn tả sự thay thế.","unless":"Unless nghĩa là “trừ khi”, cần một điều kiện theo sau.","despite":"Despite cần danh từ hoặc cụm V-ing chỉ điều trái dự kiến ở phía sau."},"Please use the main entrance instead."]],
["Staff entrance Blank 3",["A guard will check your ID there.","Nhân viên bảo vệ sẽ kiểm tra giấy tờ tùy thân của bạn tại đó.",{"We launched a new product.":"Việc ra mắt sản phẩm không giải thích người đi qua cửa chính cần làm gì.","Sales figures are attached.":"Thông báo không nhắc báo cáo bán hàng hay tệp đính kèm.","The cafeteria has a new menu.":"Thực đơn căng tin không kết nối việc đổi lối vào với yêu cầu đeo thẻ."},"A guard will check your ID there."]],
["Staff entrance Blank 4",["visible","Hãy luôn để thẻ nhân viên ở vị trí dễ nhìn.",{"visibly":"Visibly là trạng từ. Sau keep your badge cần từ mô tả trạng thái của thẻ.","visibility":"Visibility là danh từ chỉ mức độ nhìn thấy, không phải tính từ bổ nghĩa cho badge.","vision":"Vision chỉ thị lực hoặc tầm nhìn, không diễn tả việc người khác nhìn thấy thẻ."},"Keep your badge visible at all times."]],
["All four schools received similar complaints.",["False","Cả bốn trường đều nhận được những phản ánh tương tự.",{"True":"All four bao gồm cả trường thứ tư, nơi vấn đề hầu như không xảy ra.","Not Given":"Đoạn A so sánh trực tiếp ba trường với trường thứ tư, đủ căn cứ bác bỏ all four."}]],
["The children used the equipment early in the day.",["True","Bọn trẻ sử dụng thiết bị vui chơi vào đầu ngày.",{"False":"Before breakfast là trước bữa sáng, đúng với early in the day. Các em chỉ tránh sân vào giờ trưa.","Not Given":"Đoạn A mô tả giáo viên tận mắt thấy các em chơi trước bữa sáng nên thời điểm đã rõ."}]],
["All four measurement walks started together.",["True","Cả bốn lượt đi bộ đo đạc đều bắt đầu cùng lúc.",{"False":"Đoạn B dùng simultaneously, loại trừ cách hiểu các nhóm xuất phát lần lượt.","Not Given":"Bài nêu rõ thời điểm xuất phát tương đối. Không cần biết chính xác mấy giờ."}]],
["A private company paid for the instruments.",["Not Given","Một công ty tư nhân đã trả tiền mua các thiết bị đo.",{"True":"Đoạn B cho biết sinh viên mang máy đi đo. Việc sử dụng thiết bị không chứng minh doanh nghiệp tài trợ.","False":"Cũng không có thông tin đơn vị khác thanh toán hay công ty tư nhân không chi tiền. Thiếu chứng cứ chưa đủ để kết luận sai."}]],
["Supervisors were told to guide pupils under the cover.",["False","Nhân viên giám sát được yêu cầu hướng các em đến dưới mái che.",{"True":"Đoạn D có not to direct, tức là được dặn tránh hướng dẫn các em đến đó.","Not Given":"Yêu cầu dành cho nhân viên được nêu rõ. Việc nhiều trẻ tự chọn chỗ râm không làm thay đổi yêu cầu ấy."}]],
["The team attributed fewer arguments entirely to shade.",["False","Nhóm nghiên cứu cho rằng số vụ tranh cãi giảm hoàn toàn là nhờ bóng râm.",{"True":"Entirely loại bỏ mọi yếu tố khác, nhưng đoạn G còn nêu thay đổi trong cách cho mượn trò chơi.","Not Given":"Đoạn G nói rõ nhóm từ chối coi dự án là cách giải quyết xung đột. Lập trường của nhóm đã được nêu."}]],
["Our shop ___ at nine every morning.",["opens","Cửa hàng chúng tôi mở cửa lúc chín giờ mỗi sáng.",{"open":"Open đi với chủ ngữ số nhiều hoặc I, you. Our shop là một cửa hàng.","opening":"Opening không thể tự làm động từ chính nếu thiếu trợ động từ.","opened":"Opened chỉ quá khứ. Câu đang thông báo giờ mở cửa thường lệ hiện nay."}]],
["The keys are ___ the drawer.",["in","Chìa khóa ở trong ngăn kéo.",{"at":"At chỉ vị trí chung, không diễn đạt chìa khóa nằm bên trong ngăn kéo.","from":"From chỉ nguồn gốc hoặc điểm xuất phát, không trả lời vị trí cất đồ ở đây.","between":"Between cần hai mốc hoặc một nhóm vật để xác định khoảng giữa."}]],
["Please ___ your name here.",["write","Vui lòng viết tên bạn vào đây.",{"writes":"Writes dùng với ngôi thứ ba số ít. Câu yêu cầu có chủ ngữ you được hiểu ngầm.","writing":"Writing không phải dạng nguyên thể mở đầu lời yêu cầu sau please.","written":"Written là quá khứ phân từ, thường đi cùng have hoặc be, không dùng làm mệnh lệnh."}]],
["Mia is ___ new cashier.",["our","Mia là nhân viên thu ngân mới của chúng tôi.",{"we":"We làm chủ ngữ, không thể đứng trước new cashier để chỉ sở hữu.","us":"Us là đại từ tân ngữ, thường đứng sau động từ hoặc giới từ.","ours":"Ours thay cả cụm danh từ sở hữu. Ở đây cashier vẫn hiện diện nên dùng our."}]],
["Hi, I ___ Anna.",["am","Chào bạn, mình là Anna.",{"is":"Is đi với he, she hoặc it. Ở đây chủ ngữ là I, không phải tên Anna đứng sau.","are":"Are đi với you, we hoặc they. I luôn đi với am ở hiện tại đơn."}]],
["Where are you from?",["I'm from Hue.","Bạn đến từ đâu? — Tôi đến từ Huế.",{"I'm twenty.":"Tôi hai mươi tuổi trả lời How old are you?, không nêu quê quán.","I'm a nurse.":"Tôi là y tá trả lời câu hỏi về nghề nghiệp, không phải địa điểm."}]],
["Nice to meet you!",["Nice to meet you too!","Rất vui được gặp bạn! — Tôi cũng rất vui được gặp bạn!",{"It's ten.":"It's ten cho biết giờ hoặc một con số. Người kia đang chào hỏi.","I'm at home.":"I'm at home cho biết vị trí hiện tại, không đáp lại lời chào khi gặp mặt."}]],
["I live ___ Hanoi.",["in","Tôi sống ở Hà Nội.",{"on":"On có thể đi với tên đường, nhưng Hanoi ở đây là cả thành phố.","at":"At thường chỉ một điểm hoặc địa chỉ cụ thể như at 12 King Street."}]],
["She ___ to work by bus.",["goes","Cô ấy đi làm bằng xe buýt.",{"go":"She là ngôi ba số ít. Ở hiện tại đơn phải thêm es vào go.","going":"Going thiếu is để tạo thành động từ tiếp diễn."}]],
["___ you like tea?",["Do","Bạn có thích trà không?",{"Does":"Does dùng với he, she hoặc it. You cần trợ động từ do.","Are":"Like ở đây là động từ thích. Are you like ...? lại có thể hỏi bạn có giống ai đó không."}]],
["He doesn't ___ coffee.",["drink","Anh ấy không uống cà phê.",{"drinks":"Does đã chia theo ngôi ba nên không thêm s lần nữa vào drink.","drinking":"Sau doesn't dùng nguyên mẫu, không phải V-ing. Muốn dùng drinking phải đổi thành isn't drinking."}]],
["My parents ___ early every day.",["wake up","Bố mẹ tôi ngày nào cũng dậy sớm.",{"wakes up":"Wakes up chia theo số ít, còn parents chỉ nhiều người.","waking up":"Waking up thiếu động từ chia thì. Every day cho thấy thói quen nên dùng hiện tại đơn."}]],
["I’d like a ___ of tea.",["cup","Tôi muốn một tách trà.",{"slice":"Slice là lát của vật có thể cắt, chẳng hạn a slice of cake. Trà là chất lỏng.","pair":"Pair chỉ hai vật thành đôi, không dùng để đong đồ uống."}]],
["A slice of ___, please.",["cake","Cho tôi một lát bánh ngọt nhé.",{"milk":"Sữa là chất lỏng, có thể gọi a glass of milk chứ không gọi một lát sữa.","juice":"Nước trái cây thường tính theo ly hoặc chai, chẳng hạn a glass of juice."}]],
["How much is the sandwich?",["Three dollars.","Bánh mì kẹp giá bao nhiêu? — Ba đô la.",{"Three days.":"Three days nghĩa là ba ngày, dùng khi hỏi khoảng thời gian.","Three miles.":"Three miles nghĩa là ba dặm, trả lời câu hỏi về khoảng cách."}]],
["Can I have the bill, please?",["Cho tôi xin hóa đơn.","Cho tôi xin hóa đơn được không?",{"Cho tôi thêm nước.":"Muốn xin thêm nước phải nói more water. Câu này có bill.","Cho tôi xem thực đơn.":"Xem thực đơn là see the menu. Bill là giấy tính tiền sau khi gọi món."}]],
["Who wrote the message?",["Mia","Ai viết tin nhắn? — Mia.",{"Tom":"Tom đứng ngay sau Hi nên là người nhận lời nhắn.","A librarian":"Thư viện là nơi hẹn. Không có dữ kiện cho thấy người viết là thủ thư."}]],
["Where will they meet?",["At the library","Họ sẽ gặp nhau ở đâu? — Tại thư viện.",{"At the park":"Công viên đã đóng cửa nên Mia đề xuất đổi sang thư viện bằng từ instead.","At school":"Tin nhắn không nhắc đến trường học. Library không nhất thiết là thư viện trường."}]],
["What time will they meet?",["3 pm","Họ sẽ gặp nhau lúc mấy giờ? — Ba giờ chiều.",{"3 am":"3 am là ba giờ sáng. Tin nhắn ghi pm, tức sau 12 giờ trưa.","5 pm":"5 pm là năm giờ chiều, sai con số ghi sau at."}]],
["What should Tom bring?",["A notebook","Tom cần mang gì? — Một quyển sổ.",{"Snacks":"I'll bring snacks là lời Mia tự nhận mang đồ ăn, không phải việc nhờ Tom.","A ticket":"Không có yêu cầu mang vé. Please bring đi với my blue notebook."}]],
["~When is the staff meeting?",["At noon.","Cuộc họp nhân viên diễn ra lúc nào? — Lúc giữa trưa.",{"In room ten.":"In room ten là ở phòng số mười, chỉ địa điểm nên hợp với Where.","All employees.":"All employees nghĩa là toàn thể nhân viên. Cụm này trả lời Who, không trả lời When."}]],
["~Who ordered the printer?",["The office manager.","Ai đã đặt máy in? — Quản lý văn phòng.",{"Last week.":"Last week là tuần trước. Đây là thời điểm đặt hàng, không chỉ người đặt.","Two copies.":"Two copies nghĩa là hai bản, chỉ số lượng chứ không xác định người đặt."}]],
["~Could you help me move this table?",["Of course. Where to?","Bạn giúp tôi di chuyển cái bàn này được không? — Được chứ. Đến đâu vậy?",{"It's made of wood.":"Nói bàn làm bằng gỗ chỉ mô tả chất liệu, không đáp lại lời nhờ.","At the station yesterday.":"At the station yesterday nêu nơi và thời gian trong quá khứ. Người nói đang nhờ giúp bây giờ."}]],
["~Why was the flight delayed?",["Because of fog.","Vì sao chuyến bay bị trễ? — Vì sương mù.",{"At gate six.":"At gate six là tại cửa số sáu, trả lời Where chứ không giải thích lý do.","By plane.":"By plane chỉ phương tiện di chuyển, phù hợp với How did you travel?"}]],
["Please review the contract ___.",["carefully","Vui lòng xem xét kỹ hợp đồng.",{"careful":"Careful là tính từ, thường đứng trước danh từ như a careful review.","care":"Care là danh từ hoặc động từ. Muốn chỉ cách thực hiện phải dùng with care.","caring":"Caring thường tả người biết quan tâm, không thể hiện việc đọc kỹ hợp đồng."}]],
["The ___ of the package took two days.",["delivery","Việc giao kiện hàng mất hai ngày.",{"deliver":"Deliver là động từ. Sau the và trước of cần danh từ chỉ việc giao hàng.","delivered":"Delivered là phân từ, có thể nói the delivered package nhưng không nói the delivered of.","delivering quickly":"Delivering quickly là cụm hành động kèm trạng từ. Muốn dùng phải đổi thành Delivering the package quickly, bỏ the và of."}]],
["Our new software is highly ___.",["efficient","Phần mềm mới của chúng tôi hoạt động rất hiệu quả.",{"efficiency":"Efficiency là danh từ. Highly cần bổ nghĩa cho tính từ efficient ở đây.","efficiently":"Efficiently là trạng từ. Có thể dùng với works, nhưng không dùng sau is highly trong câu này.","efficiencies":"Efficiencies là danh từ số nhiều chỉ các khoản tiết kiệm hoặc cải thiện hiệu suất, không mô tả phần mềm sau highly."}]],
["All applicants must ___ a résumé.",["submit","Tất cả ứng viên phải nộp sơ yếu lý lịch.",{"submits":"Sau must không chia động từ theo chủ ngữ nên không thêm s.","submitted":"Submitted là quá khứ hoặc phân từ. Muốn dùng bị động cần đổi thành A résumé must be submitted.","submission":"Submission là danh từ chỉ việc nộp. Must đòi hỏi một động từ nguyên mẫu."}]],
["We worked late to ___ the deadline.",["meet","Chúng tôi làm việc muộn để kịp hạn.",{"watch":"Watch có nghĩa theo dõi, không diễn tả hoàn thành công việc trước hạn.","write":"Write là viết ra. Câu muốn nói vì sao phải làm muộn, không phải ghi ngày hạn.","spend":"Spend đi với thời gian hoặc tiền đã bỏ ra. Deadline là mốc cần đạt."}]],
["The store will issue a ___ for the damaged item.",["refund","Cửa hàng sẽ hoàn tiền cho món hàng bị hỏng.",{"meeting":"Meeting là cuộc họp, thường nói hold a meeting. Đây là bồi hoàn cho hàng lỗi.","branch":"Branch là chi nhánh, không phải thứ được cấp cho khách khi hàng hỏng.","vacancy":"Vacancy chỉ vị trí trống trong tuyển dụng, không liên quan đến hoàn tiền."}]],
["Please ___ an order for ten desks.",["place","Vui lòng đặt mua mười chiếc bàn.",{"take off":"Take off có thể là cất cánh hoặc cởi bỏ. Cụm đặt hàng không dùng take off.","rise":"Rise nghĩa là tăng lên, thường không có tân ngữ. Không nói rise an order.","speak":"Speak dùng cho hành động nói hoặc nói một ngôn ngữ, không kết hợp với an order để mua hàng."}]],
["Travel costs will be reimbursed if you keep your ___.",["receipts","Chi phí đi lại sẽ được hoàn trả nếu bạn giữ các biên lai.",{"interviews":"Interviews là các cuộc phỏng vấn, không phải chứng từ thanh toán.","factories":"Factories là nhà máy, không phải giấy tờ dùng để hoàn chi phí.","shifts":"Shifts là ca làm việc. Lịch ca không chứng minh số tiền đi lại đã chi."}]],
["What is the purpose of the notice?",["To explain a temporary change","Thông báo có mục đích gì? — Giải thích một thay đổi tạm thời.",{"To hire staff":"Không có vị trí cần tuyển hoặc hướng dẫn ứng tuyển. Staff là nhân viên hiện tại.","To announce a holiday":"Cửa chính đóng vài giờ để sửa chữa chứ văn phòng không thông báo nghỉ lễ.","To sell parking passes":"Bãi xe vẫn mở, nhưng không có thông tin bán thẻ đỗ xe."}]],
["How long will repairs take?",["Four hours","Việc sửa chữa mất bao lâu? — Bốn tiếng.",{"Two hours":"Từ 8 giờ đến 10 giờ mới là hai tiếng. Thông báo ghi noon, tức 12 giờ.","Six hours":"Sáu tiếng tính từ 8 giờ sẽ kết thúc lúc 14 giờ, muộn hơn thông báo.","One day":"Việc sửa chữa chỉ diễn ra trong buổi sáng ngày 6 tháng 5, không kéo dài cả ngày."}]],
["Which entrance should employees use?",["East","Nhân viên cần dùng lối vào nào? — Cửa phía đông.",{"Main":"Main entrance là lối bị đóng để sửa chữa.","West":"West nghĩa là phía tây, ngược với east ghi trong chỉ dẫn cho staff.","North":"North là phía bắc. Thông báo không hướng dẫn nhân viên dùng cửa này."}]],
["What must visitors do?",["Call reception","Khách đến văn phòng bắt buộc phải làm gì? — Gọi lễ tân.",{"Email the manager":"Call reception là gọi điện đến lễ tân, không phải gửi thư cho quản lý.","Pay for parking":"Bãi đỗ xe mở nhưng thông báo không yêu cầu khách trả tiền đỗ xe.","Return tomorrow":"On arrival nghĩa là khi đến. Khách không được yêu cầu quay lại vào hôm sau."}]],
["The garden opened in 2021.",["True","Khu vườn mở cửa năm 2021. — Đúng.",{"False":"Năm 2023 đánh dấu thay đổi lịch mở cửa, không bác bỏ năm khai trương 2021.","Not Given":"Ngay câu đầu đã nêu rõ In 2021 và opened nên có đủ thông tin."}]],
["Residents pay an entrance fee.",["False","Cư dân phải trả phí vào cửa. — Sai.",{"True":"Free for all residents nghĩa là miễn phí cho mọi cư dân, trái với pay an entrance fee.","Not Given":"Văn bản nói trực tiếp về phí vào cửa. Khi thông tin trái với nhận định, chọn False."}]],
["Students designed the garden.",["Not Given","Sinh viên đã thiết kế khu vườn. — Không có thông tin.",{"True":"A local college monitors plant growth chỉ nói việc theo dõi cây, không xác nhận ai thiết kế.","False":"Bài cũng không phủ nhận sinh viên tham gia thiết kế. Thiếu chứng cứ không có nghĩa là sai."}]],
["At first, people could visit daily.",["False","Ban đầu người dân có thể đến thăm hằng ngày. — Sai.",{"Not Given":"Initially opened only on Sundays nêu rõ lịch ban đầu nên có đủ dữ kiện để kết luận.","True":"Every day chỉ áp dụng từ năm 2023. At first yêu cầu xét giai đoạn trước đó."}]],
["Which heading fits best?",["Why care after planting matters","Tiêu đề nào phù hợp nhất? — Vì sao chăm sóc cây sau khi trồng lại quan trọng?",{"The cost of new roads":"Đường phố được nhắc như nơi trồng cây, không có số liệu về chi phí làm đường.","How to select seeds":"Đoạn văn bàn việc tưới cây non để tăng tỉ lệ sống, không hướng dẫn chọn hạt."}]],
["What was the original aim?",["Lower street temperatures","Mục tiêu ban đầu là gì? — Hạ nhiệt độ đường phố.",{"Increase rainfall":"Mùa hè khô là khó khăn cho cây, không có mục tiêu làm tăng lượng mưa.","Create employment":"Tình nguyện viên tham gia tưới cây, nhưng tạo việc làm không phải mục đích nêu ở đầu bài."}]],
["How often did volunteers water trees?",["Once a week","Tình nguyện viên tưới cây bao lâu một lần? — Mỗi tuần một lần.",{"Every day":"Every day tương ứng với daily. Đoạn văn ghi weekly.","Once a month":"Once a month là monthly, thưa hơn tần suất được nêu."}]],
["What does “them” refer to?",["Young trees","Từ them chỉ đối tượng nào? — Những cây non.",{"Researchers":"Nhà nghiên cứu là người đưa ra nhận định. Họ không phải đối tượng được tưới.","Districts":"Districts là các khu vực khảo sát. Watering them nói về cây trồng trong những khu vực đó."}]],
["In 2020, journeys fell ___ 15 million.",["to","Năm 2020, số lượt đi tàu giảm xuống còn 15 triệu.",{"by":"By 15 million nghĩa là giảm mất 15 triệu. Thực tế từ 20 xuống 15 chỉ giảm 5 triệu.","at":"At có thể dùng trong stood at 15 million để chỉ mức tĩnh. Fell cần to để chỉ mức cuối."}]],
["From 2020 to 2021, the figure rose ___ 10 million.",["by","Từ năm 2020 đến 2021, số lượt tăng thêm 10 triệu.",{"to":"To 10 million có nghĩa mức cuối là 10 triệu. Mức cuối thực là 25 triệu.","of":"Of có thể đi với danh từ trong a rise of 10 million. Sau động từ rose cần by."}]],
["Which overview is accurate?",["After an initial fall, journeys increased steadily.","Nhận xét tổng quan nào chính xác? — Sau khi giảm lúc đầu, số lượt đi tàu tăng liên tiếp.",{"Journeys fell every year.":"Hai năm cuối đều tăng, từ 15 lên 25 rồi lên 30 triệu, nên không giảm mỗi năm.","There was no change overall.":"Năm đầu có 20 triệu lượt, năm cuối có 30 triệu. Mức cuối cao hơn 10 triệu."}]],
["Which claim lacks evidence?",["Lower fares caused the increase.","Nhận định nào thiếu bằng chứng? — Giá vé giảm đã khiến số lượt đi tăng.",{"The lowest value was in 2020.":"Năm 2020 đạt 15 triệu, thấp nhất bốn năm. Nhận định này có dữ kiện xác nhận.","The peak was 30 million.":"Mức cao nhất là 30 triệu năm 2022. Có thể kiểm tra trực tiếp trên bảng."}]],
["___ buses are affordable, some commuters prefer cars.",["Although","Mặc dù đi xe buýt có giá phải chăng, một số người đi làm vẫn thích ô tô hơn.",{"Because of":"Because of cần cụm danh từ và nêu nguyên nhân. Đề lại có cả mệnh đề buses are affordable và cần ý tương phản.","Despite":"Despite có nghĩa nhượng bộ nhưng không nối trực tiếp với mệnh đề này. Có thể nói despite the low fares."}]],
["Which example supports “Cycling can reduce travel costs”?",["Cyclists can avoid parking fees.","Ví dụ nào củng cố ý đi xe đạp giúp giảm chi phí đi lại? — Người đi xe đạp có thể tránh phí đỗ xe.",{"Bicycles come in many colours.":"Màu sắc xe không cho biết người sử dụng tiết kiệm khoản nào.","Cycling improves balance.":"Cải thiện khả năng giữ thăng bằng là lợi ích thể chất, không phải bằng chứng về tiền."}]],
["The route is unsafe. ___, few children cycle to school.",["Therefore","Tuyến đường không an toàn. Vì thế, ít trẻ em đạp xe đến trường.",{"For instance":"For instance giới thiệu ví dụ minh họa. Câu sau là hệ quả của tuyến đường thiếu an toàn.","Similarly":"Similarly thể hiện hai ý tương tự, không nêu quan hệ nguyên nhân và kết quả."}]],
["Which claim is most cautious?",["Remote work may reduce commuting time.","Nhận định nào thận trọng nhất? — Làm việc từ xa có thể giảm thời gian đi lại.",{"Remote work always saves time.":"Always nghĩa là luôn luôn. Câu này không chừa chỗ cho trường hợp ngoại lệ.","Everyone works better at home.":"Everyone áp dụng cho tất cả mọi người và chuyển sang năng suất làm việc, không nêu giới hạn của nhận định."}]],
["My neighbour ___ English every morning.",["studies","Người hàng xóm của tôi học tiếng Anh mỗi sáng.",{"study":"Dạng này đi với I, you hoặc chủ ngữ số nhiều. My neighbour là một người.","studying":"Muốn dùng dạng tiếp diễn phải có is. Every morning ở đây diễn tả thói quen."}]],
["Did the bus ___ on time yesterday?",["arrive","Hôm qua xe buýt có đến đúng giờ không?",{"arriving":"Dạng tiếp diễn cần was, không đứng sau Did the bus.","arrived":"Did đã chỉ quá khứ. Chỉ dùng arrived trong câu kể The bus arrived."}]],
["We waited for ___ hour outside.",["an","Chúng tôi đã đợi bên ngoài suốt một tiếng.",{"a":"Hour có h câm, bắt đầu bằng âm nguyên âm nên không dùng a.","many":"Many cần danh từ đếm được số nhiều, chẳng hạn many hours."}]],
["Her birthday is ___ 12 August.",["on","Sinh nhật cô ấy là ngày 12 tháng 8.",{"in":"In August chỉ cả tháng. Khi đã có ngày 12, phải dùng on.","at":"At thường dùng với giờ cụ thể như at noon, không dùng với ngày tháng này."}]],
["This puzzle is ___ than the last one.",["easier","Câu đố này dễ hơn câu trước.",{"easiest":"Easiest là so sánh nhất. Câu đang so hai câu đố qua từ than.","easy":"Easy chưa chia dạng so sánh. Đổi y thành i rồi thêm er."}]],
["The accountant checked the totals ___.",["carefully","Kế toán viên đã kiểm tra kỹ các số tổng cộng.",{"careful":"Careful là tính từ, có thể nói a careful accountant nhưng không bổ nghĩa cho checked ở đây.","care":"Care là danh từ hoặc động từ. Muốn dùng danh từ phải viết with care."}]],
["Each of these offices ___ a printer.",["has","Mỗi văn phòng trong số này đều có một máy in.",{"having":"Having đứng một mình không làm động từ chia thì của câu.","have":"Offices nằm trong cụm of these offices. Chủ ngữ trung tâm là Each nên không chia theo số nhiều."}]],
["The keys ___ returned by a visitor yesterday.",["were","Hôm qua một vị khách đã trả lại chùm chìa khóa.",{"have":"Have returned là chủ động và không hợp với yesterday. Câu cần bị động quá khứ.","was":"Was chỉ hợp với chủ ngữ số ít như the key. Keys ở đây là số nhiều."}]],
["We have known each other ___ 2018.",["since","Chúng tôi quen nhau từ năm 2018 đến nay.",{"for":"For cần khoảng thời gian như for six years. Năm 2018 là mốc bắt đầu.","during":"During 2018 chỉ trong năm đó, không diễn tả sự kéo dài từ năm đó đến nay."}]],
["The buyer suggested ___ a smaller quantity.",["ordering","Bên mua đề nghị đặt số lượng ít hơn.",{"to order":"Suggest không đi trực tiếp với to do khi đề xuất một hành động.","order":"Nguyên mẫu chỉ phù hợp nếu đổi thành mệnh đề như suggested that we order."}]],
["If we had left earlier, we ___ the ferry.",["would have caught","Nếu khởi hành sớm hơn, chúng tôi đã kịp chuyến phà.",{"would catching":"Sau would không thể đặt trực tiếp catching. Kết quả trái quá khứ cần have caught.","will catch":"Will catch chỉ kết quả tương lai, trong khi had left cho biết cơ hội đã qua."}]],
["___ the sharp rise in prices, demand stayed strong.",["Despite","Dù giá tăng mạnh, nhu cầu vẫn cao.",{"Even though":"Even though cần mệnh đề, chẳng hạn even though prices rose sharply.","Although":"Although cũng cần chủ ngữ và động từ. The sharp rise in prices chỉ là cụm danh từ."}]],
["The river, ___ runs through both towns, flooded.",["which","Con sông chảy qua cả hai thị trấn đã tràn bờ.",{"what":"What đã bao hàm nghĩa điều mà, không thể bổ nghĩa cho danh từ the river đứng trước.","that":"That không mở đầu mệnh đề quan hệ bổ sung nằm giữa hai dấu phẩy."}]],
["Not until the next day ___ they discover the error.",["did","Mãi đến hôm sau họ mới phát hiện ra lỗi.",{"have":"Have đòi hỏi phân từ discovered trong thì hoàn thành. Đề cho discover nguyên mẫu.","were":"Were không đi với discover nguyên mẫu. Dùng did để đảo ngữ ở quá khứ đơn."}]],
["The new engine consumes ___ fuel than the old one.",["less","Động cơ mới tiêu thụ ít nhiên liệu hơn động cơ cũ.",{"fewer":"Fewer cần đơn vị đếm được ở số nhiều như litres. Fuel không đếm được.","fewest":"Fewest vừa là so sánh nhất vừa dành cho danh từ đếm được. Than đòi hỏi so sánh hơn."}]],
["Sales rose ___ demand increased.",["because","Doanh số tăng vì nhu cầu tăng.",{"because of":"Because of cần cụm danh từ như increased demand. Đề có cả chủ ngữ demand và động từ increased.","due to":"Due to có thể đi với a rise in demand, không trực tiếp dẫn mệnh đề demand increased.","despite":"Despite chỉ sự nhượng bộ và cần cụm danh từ hoặc V-ing. Ở đây câu nêu nguyên nhân."}]],
["We ___ the invoice yesterday.",["sent","Chúng tôi đã gửi hóa đơn hôm qua.",{"sends":"Sends là hiện tại đơn ngôi ba số ít, không đi với we và yesterday.","sending":"Sending cần trợ động từ như were để tạo quá khứ tiếp diễn.","send":"Send là dạng hiện tại với we. Yesterday yêu cầu quá khứ sent."}]],
["The fees ___ by staff were recorded.",["collected","Các khoản phí do nhân viên thu đã được ghi nhận.",{"collect":"Collect là dạng chủ động, trong khi các khoản phí là đối tượng được thu.","collects":"Collects vừa là chủ động vừa chia theo ngôi ba số ít, không hợp với fees.","collecting":"Collecting biến fees thành chủ thể đi thu. By staff cho thấy nhân viên mới là người thu."}]],
["Avoid ___ personal devices.",["using","Hãy tránh sử dụng thiết bị cá nhân.",{"use":"Use nguyên mẫu không theo trực tiếp sau avoid. Nếu dùng danh từ cần viết avoid the use of.","used":"Used là dạng quá khứ hoặc phân từ, không gọi tên hoạt động cần tránh ở đây.","to use":"Avoid không nhận to V. Cấu trúc đúng là avoid doing something."}]],
["By the time we arrived, the sale ___.",["had ended","Khi chúng tôi tới thì đợt giảm giá đã kết thúc.",{"ending":"Ending thiếu động từ chia thì nên vế the sale ending chưa hoàn chỉnh.","will end":"Will end đặt sự việc ở tương lai, trái với mốc arrived trong quá khứ.","has ended":"Has ended nhìn từ hiện tại. Câu lấy lúc chúng tôi tới trong quá khứ làm mốc."}]],
["Right now the clerk ___ tickets.",["is checking","Ngay lúc này nhân viên đang kiểm tra vé.",{"are checking":"Are dùng với chủ ngữ số nhiều như clerks. The clerk là một người.","checking":"Checking thiếu is để tạo thì tiếp diễn.","check":"Check chưa chia theo the clerk. Hơn nữa right now nhấn mạnh việc đang diễn ra."}]],
["If we ___ more space, we would expand.",["had","Nếu có thêm diện tích, chúng tôi sẽ mở rộng.",{"having":"Having không tự làm động từ chia thì sau we.","will have":"Will have diễn tả tương lai, không tạo điều kiện giả định tương ứng với would expand.","has":"Has đi với he, she hoặc it. Với we và giả định hiện tại, dùng had."}]],
["If the order ___ ready, we would have shipped it.",["had been","Nếu đơn hàng đã sẵn sàng thì chúng tôi đã gửi đi rồi.",{"being":"Being không tạo thành động từ chia thì cho mệnh đề có chủ ngữ the order.","will be":"Will be là tương lai, không phù hợp với kết quả trong quá khứ would have shipped.","has been":"Has been là hiện tại hoàn thành. Điều kiện không thành trong quá khứ cần had been."}]],
["Visitors must ___ a badge.",["bring","Khách đến thăm phải mang theo thẻ.",{"brought":"Brought là quá khứ hoặc phân từ. Must cần nguyên mẫu không to.","to bring":"Must không đi cùng to. Có thể dùng have to bring nếu đổi cấu trúc.","brings":"Sau must không thêm s vào động từ, kể cả khi chủ ngữ là số ít."}]],
["We agreed ___ the deadline.",["to extend","Chúng tôi đã đồng ý gia hạn thời hạn.",{"extending":"Agree không đi trực tiếp với V-ing ở nghĩa này. Có thể viết agreed on extending.","extend":"Agreed cần to trước động từ diễn tả việc đã đồng ý làm.","extended":"Extended không phải dạng bổ ngữ của agreed. Thì quá khứ đã thể hiện ở agreed."}]],
["If demand ___ next month, we will hire staff.",["increases","Nếu nhu cầu tăng vào tháng tới, chúng tôi sẽ tuyển thêm nhân viên.",{"increase":"Demand là danh từ không đếm được dùng như số ít, nên động từ cần thêm s.","will increase":"Với điều kiện tương lai thông thường, dùng hiện tại đơn sau if và will ở mệnh đề chính.","increasing":"Increasing thiếu is nên không tạo mệnh đề đầy đủ."}]],
["The sale begins ___ Monday.",["on","Đợt giảm giá bắt đầu vào thứ Hai.",{"at":"At thường chỉ thời điểm như at nine, không dùng cho tên thứ đứng riêng.","of":"Of biểu thị quan hệ giữa các danh từ. Begins of Monday không chỉ thời gian bắt đầu.","in":"In đi với tháng, năm hoặc buổi. Tên thứ trong tuần đi với on."}]],
["The clerk ___ called is here.",["who","Nhân viên đã gọi điện đang ở đây.",{"whose":"Whose chỉ sở hữu và phải có danh từ theo sau, chẳng hạn whose manager called.","which":"Which không phải đại từ quan hệ thông thường để chỉ một người như the clerk.","whom":"Whom làm tân ngữ. Ở đây người nhân viên thực hiện hành động called nên cần chủ ngữ."}]],
["Each of the branches ___ a manager.",["has","Mỗi chi nhánh đều có một quản lý.",{"have":"Không chia theo branches vì đây là danh từ trong cụm of the branches. Each là số ít.","having":"Having không làm động từ chia thì duy nhất của câu.","to have":"To have là nguyên mẫu có to. Câu còn thiếu động từ chính chia theo each."}]],
["Our van, ___ is new, needs repairs.",["which","Chiếc xe tải nhỏ của chúng tôi tuy mới nhưng vẫn cần sửa.",{"what":"What không đi sau tiền ngữ our van vì bản thân nó đã bao hàm danh từ được nhắc đến.","that":"Mệnh đề giữa hai dấu phẩy chỉ bổ sung thông tin nên không dùng that.","who":"Who thay cho người. Van ở đây là phương tiện."}]],
["The branch ___ at nine daily.",["opens","Chi nhánh mở cửa lúc chín giờ hằng ngày.",{"open":"Open ở hiện tại đơn cần thêm s với chủ ngữ the branch.","to open":"To open không tự tạo vị ngữ chia thì cho câu kể này.","opening":"Opening cần trợ động từ. Daily cho biết đây là lịch hoạt động thường xuyên."}]],
["Guests may help ___ to tea.",["themselves","Khách có thể tự rót trà.",{"theirs":"Theirs là đại từ sở hữu mang nghĩa của họ. Help oneself to cần đại từ phản thân.","they":"They là đại từ chủ ngữ, không đứng sau help trong cấu trúc tự phục vụ.","their":"Their là từ chỉ sở hữu và cần một danh từ theo sau."}]],
["Read the contract ___ before signing.",["carefully","Hãy đọc kỹ hợp đồng trước khi ký.",{"careful":"Careful là tính từ, chẳng hạn a careful reader. Ở đây cần bổ nghĩa cho read.","carefulness":"Carefulness là danh từ chỉ sự cẩn thận, không thể dùng trực tiếp như trạng từ.","care":"Care cần giới từ with để tạo cụm with care mang nghĩa một cách cẩn thận."}]],
["We ___ here since 2020.",["have worked","Chúng tôi làm việc ở đây từ năm 2020 đến nay.",{"working":"Working thiếu trợ động từ. Nếu nhấn mạnh quá trình có thể viết have been working.","worked":"Worked đơn thuần không diễn tả khoảng từ năm 2020 kéo dài tới hiện tại trong câu này.","has worked":"Has worked là hiện tại hoàn thành nhưng sai hòa hợp với chủ ngữ we."}]],
["Rarely ___ this printer fail.",["does","Máy in này hiếm khi gặp trục trặc.",{"has":"Has cần phân từ failed, trong khi sau chủ ngữ là nguyên mẫu fail.","do":"Do dùng cho số nhiều hoặc I và you. This printer là số ít.","is":"Is không đi với fail nguyên mẫu. Khi đưa Rarely lên đầu, đảo trợ động từ does."}]],
["The plan ___ by the board yesterday.",["was approved","Hôm qua hội đồng đã phê duyệt kế hoạch.",{"approving":"Approving là dạng chủ động và thiếu trợ động từ. Kế hoạch là đối tượng được duyệt.","approves":"Approves là chủ động ở hiện tại, không phù hợp với by the board và yesterday.","were approved":"Were approved là bị động quá khứ nhưng chia số nhiều. The plan là số ít."}]],
["How ___ information is required?",["much","Cần cung cấp bao nhiêu thông tin?",{"few":"Few chỉ số lượng nhỏ của danh từ đếm được, không hợp với information.","several":"Several cần danh từ đếm được số nhiều và không tạo câu hỏi How several ở đây.","many":"Many đi với danh từ đếm được như details. Information không đếm được."}]],
["We need ___ experienced assistant.",["an","Chúng tôi cần một trợ lý có kinh nghiệm.",{"some":"Some có thể chỉ một người không xác định trong ngữ cảnh đặc biệt, nhưng ở đây đang nêu nhu cầu tuyển một người theo cách trung tính.","many":"Many yêu cầu dạng số nhiều assistants.","a":"Experienced bắt đầu bằng âm nguyên âm nên phải dùng an thay vì a.","much":"Much đi với danh từ không đếm được. Assistant chỉ một người và đếm được."}]],
["The greater the risk, the ___ the premium.",["higher","Rủi ro càng lớn thì phí bảo hiểm càng cao.",{"high":"High là dạng gốc. Sau the ở vế thứ hai cũng phải dùng so sánh hơn.","highest":"Highest là so sánh nhất, không tạo cặp the greater … the higher.","highly":"Highly là trạng từ. Cần tính từ so sánh hơn mô tả mức phí."}]],
["We received ___ orders than expected.",["fewer","Chúng tôi nhận được ít đơn đặt hàng hơn dự kiến.",{"fewest":"Fewest là so sánh nhất, không kết hợp với than để so hai mức.","little":"Little đi với lượng không đếm được và không phải dạng so sánh hơn.","less":"Trong văn phong chuẩn của bài thi, orders đếm được nên dùng fewer, còn less đi với lượng như less work."}]],
["___ the delay, we met the target.",["Despite","Dù bị chậm trễ, chúng tôi vẫn đạt mục tiêu.",{"Whereas":"Whereas nối hai mệnh đề tương phản, còn the delay không có động từ.","Even though":"Even though cần mệnh đề, chẳng hạn even though we were delayed.","Although":"Although không đứng trực tiếp trước cụm the delay. Có thể viết although there was a delay."}]],
["This scanner is ___ than ours.",["faster","Máy quét này nhanh hơn máy của chúng tôi.",{"more fast":"Fast là tính từ ngắn có dạng so sánh thông thường là faster, không dùng more fast ở đây.","fastest":"Fastest là so sánh nhất. Than báo hiệu so sánh hơn.","fast":"Fast là dạng gốc, thiếu đuôi er khi so tốc độ hai máy."}]],
["There ___ several vacancies now.",["are","Hiện có một số vị trí đang tuyển người.",{"be":"Be nguyên mẫu cần trợ động từ đi trước để tạo câu hoàn chỉnh.","being":"Being không thể là động từ chia thì duy nhất của câu.","is":"Is dành cho số ít. Several vacancies là cụm số nhiều."}]],
["Please submit the form ___ noon tomorrow at the latest.",["by","Vui lòng nộp biểu mẫu chậm nhất vào trưa mai.",{"until":"Until chỉ sự kéo dài đến một mốc. Submit là hành động hoàn thành một lần trước hạn.","along":"Along chỉ dọc theo một tuyến hoặc hướng, không chỉ hạn nộp.","during":"During đi với một khoảng như during the meeting, không đặt hạn cuối vào một thời điểm."}]],
["Guests should lock ___ rooms.",["their","Khách nên khóa phòng của mình.",{"them":"Them là tân ngữ và không bổ nghĩa trực tiếp cho rooms.","they":"They là đại từ chủ ngữ, không đứng trước danh từ để chỉ sở hữu.","theirs":"Theirs thay cho cả cụm danh từ, chẳng hạn the rooms are theirs. Ở đây rooms đã có sẵn."}]],
["The annual report is available ___ request.",["upon","Báo cáo thường niên được cung cấp khi có yêu cầu.",{"beside":"Beside nghĩa là bên cạnh, không diễn tả điều kiện để nhận báo cáo.","onto":"Onto chỉ sự di chuyển lên bề mặt, không dùng trong cụm chỉ yêu cầu.","throughout":"Throughout cần một khoảng hoặc phạm vi, chẳng hạn throughout the year."}]],
["The committee has yet ___ a suitable venue.",["to find","Ủy ban vẫn chưa tìm được địa điểm phù hợp.",{"finding":"Has yet không đi với V-ing khi nói một việc vẫn chưa làm được.","found":"Has found là đã tìm thấy. Với yet đặt ở vị trí này cần cấu trúc has yet to find.","finds":"Finds là động từ hiện tại đã chia, không theo sau has yet."}]],
["The new line has been ___ well received.",["exceptionally","Dòng sản phẩm mới được đón nhận đặc biệt nồng nhiệt.",{"exceptional":"Exceptional là tính từ. Ở đây từ cần điền bổ nghĩa cho well, không phải cho line.","exception":"Exception là danh từ nghĩa là ngoại lệ, không biểu thị mức độ cho well.","except":"Except nghĩa là ngoại trừ, không phải trạng từ chỉ mức độ."}]],
["The supplier will replace the goods at no additional ___.",["cost","Nhà cung cấp sẽ đổi hàng mà không tính thêm phí.",{"costlier":"Costlier nghĩa là đắt hơn. Vị trí sau additional cần một danh từ chỉ khoản phí.","costing":"Costing thường chỉ việc tính toán chi phí, không phải khoản tiền trong cụm at no additional cost.","costly":"Costly là tính từ nghĩa là tốn kém. Câu thiếu danh từ làm trung tâm."}]],
["Access is restricted to staff ___ badges have been activated.",["whose","Chỉ nhân viên có thẻ đã được kích hoạt mới được phép vào.",{"who":"Who có thể làm chủ ngữ, nhưng ở đây badges đã là chủ ngữ của have been activated.","whom":"Whom thay người làm tân ngữ, không diễn đạt quan hệ sở hữu giữa nhân viên và thẻ.","which":"Which không thể đứng trước badges để chỉ thẻ thuộc về nhân viên."}]],
["___ of the two designs meets our safety requirements.",["Neither","Không mẫu nào trong hai thiết kế đáp ứng yêu cầu an toàn của chúng tôi.",{"All":"All không phù hợp với động từ số ít meets khi nói về nhiều thiết kế. Với đúng hai mẫu, thường dùng both.","Both":"Both of the two designs là chủ ngữ số nhiều nên cần meet thay vì meets.","Many":"Many chỉ nhiều đối tượng, không phù hợp với hai mẫu cụ thể và động từ số ít."}]],
["Please keep a copy for future ___.",["reference","Vui lòng giữ một bản sao để tham khảo sau này.",{"refer":"Refer là động từ. Sau future cần danh từ chỉ mục đích sử dụng.","referring":"Referring chỉ hành động giới thiệu hoặc chuyển đến. Cụm cố định để tra cứu về sau là for future reference.","referred":"Referred là quá khứ hoặc phân từ, không phải danh từ cần thiết sau future."}]],
["We cannot proceed ___ the permit is issued.",["until","Chúng tôi chưa thể tiếp tục cho đến khi giấy phép được cấp.",{"during":"During cần danh từ chỉ khoảng thời gian, không đi thẳng với the permit is issued.","despite":"Despite diễn tả bất chấp và thường đi với cụm danh từ, không đặt mốc kết thúc cho việc chờ.","within":"Within nêu giới hạn một khoảng thời gian, chẳng hạn within two weeks, không dẫn mệnh đề này."}]],
["The shipment arrived two days ahead ___ schedule.",["of","Lô hàng đến sớm hơn lịch dự kiến hai ngày.",{"to":"Ahead không kết hợp với to trong cụm chỉ sớm hơn lịch.","by":"By có thể nêu độ chênh lệch như ahead by two days, nhưng không nối ahead với schedule ở đây.","from":"From chỉ điểm xuất phát. Cụm sớm hơn kế hoạch là ahead of schedule."}]],
["The manager had the equipment ___ by a specialist.",["tested","Người quản lý đã nhờ một chuyên gia kiểm tra thiết bị.",{"tests":"Tests là động từ chia ngôi ba, không theo sau had the equipment trong cấu trúc nhờ làm.","testing":"Testing khiến equipment trở thành bên thực hiện hành động, trái với by a specialist.","test":"Dạng nguyên mẫu dùng khi nêu người làm, như had a specialist test the equipment. Câu này nêu vật được kiểm tra."}]],
["Please contact the technician ___ if the fault recurs.",["directly","Nếu lỗi tái diễn, vui lòng liên hệ trực tiếp với kỹ thuật viên.",{"directness":"Directness là danh từ chỉ sự thẳng thắn, không mô tả cách liên hệ.","directing":"Directing là phân từ mang nghĩa chỉ đạo hoặc hướng dẫn, không mang nghĩa trực tiếp ở đây.","direction":"Direction là danh từ chỉ phương hướng hoặc chỉ dẫn, không phải trạng từ."}]],
["The factory operates around the clock ___ weekends.",["including","Nhà máy hoạt động suốt ngày đêm, kể cả cuối tuần.",{"include":"Include là động từ nguyên mẫu. Không có từ nối để thêm động từ này sau operates.","includes":"Includes là một động từ đã chia nữa, cần liên từ nếu ghép với operates.","included":"Included phải đứng sau danh từ trong cách nói weekends included, không đặt trước weekends ở đây."}]],
["The consultant gave us a ___ estimate of the costs.",["detailed","Chuyên gia tư vấn đã cung cấp cho chúng tôi một bản ước tính chi phí chi tiết.",{"details":"Details là danh từ số nhiều, không phải tính từ mô tả mức độ chi tiết của estimate.","detailing":"Detailing có thể mở đầu cụm như a report detailing costs, nhưng không đứng ở đây để mô tả estimate.","to detail":"To detail diễn tả mục đích hoặc hành động, không thể đứng giữa a và estimate như tính từ."}]],
["Only after payment is received ___ the order be released.",["will","Chỉ sau khi nhận được thanh toán, đơn hàng mới được phép xuất đi.",{"is":"Is đi với released trong câu bị động hiện tại. Đề đã có be nên is the order be released sai cấu trúc.","does":"Does không dùng trong bị động theo dạng does ... be released. Đề cần trợ động từ tương lai đứng trước chủ ngữ.","has":"Has cần been released, không dùng be released sau has."}]],
["Demand exceeded expectations, ___ we hired extra staff.",["so","Nhu cầu vượt dự kiến nên chúng tôi đã tuyển thêm nhân viên.",{"although":"Although báo hiệu sự nhượng bộ, trong khi tuyển thêm người là kết quả hợp lý của nhu cầu tăng.","unless":"Unless đặt điều kiện phủ định. Ở đây cả hai sự việc đều đã xảy ra, không nêu điều kiện.","even":"Even đứng riêng không nối hai mệnh đề độc lập để chỉ kết quả."}]],
["Customers are entitled ___ a full refund.",["to","Khách hàng có quyền được hoàn lại toàn bộ số tiền.",{"for":"Không dùng entitled for khi nói về một quyền lợi. For có thể đi với eligible trong eligible for a refund.","at":"At dùng cho điểm hoặc mức, không nối entitled với quyền lợi.","on":"On không thuộc cấu trúc be entitled to something."}]],
["The board voted in ___ of the revised proposal.",["favour","Hội đồng đã bỏ phiếu ủng hộ đề xuất sửa đổi.",{"favours":"Favours là dạng số nhiều hoặc động từ. Thành ngữ in favour of giữ danh từ ở số ít.","favourable":"Favourable là tính từ, có thể dùng a favourable vote nhưng không dùng in favourable of.","favourably":"Favourably là trạng từ, không thể làm danh từ trong cụm in ... of."}]],
["The conference room is large ___ to accommodate sixty guests.",["enough","Phòng họp đủ rộng để chứa sáu mươi khách.",{"very":"Very phải đứng trước large và chỉ nhấn mạnh kích thước, không tạo mẫu đủ để làm gì.","too":"Too đứng trước tính từ và diễn tả quá mức, như too small to accommodate sixty guests.","much":"Much không đứng trực tiếp sau large theo cấu trúc này. Có thể dùng much larger khi so sánh."}]],
["Mr Lee is responsible for ___ the weekly rota.",["preparing","Ông Lee chịu trách nhiệm lập lịch phân ca hằng tuần.",{"prepared":"Prepared không phải danh động từ sau giới từ for khi nêu nhiệm vụ phải làm.","prepare":"Sau for cần V-ing nếu theo sau là hành động. Không dùng nguyên mẫu prepare.","prepares":"Prepares cần một chủ ngữ trong mệnh đề riêng, không đứng trực tiếp sau giới từ for."}]],
["The museum attracts visitors from ___ the world.",["around","Bảo tàng thu hút du khách từ khắp nơi trên thế giới.",{"above all":"Above all nghĩa là trên hết, không nêu phạm vi địa lý của khách tham quan.","through time":"Through time nói về thời gian, không chỉ nơi du khách xuất phát.","during":"During đi với thời kỳ hoặc sự kiện, không có nghĩa là khắp thế giới."}]],
["The printer is out of order. ___, use the one upstairs.",["Meanwhile","Máy in bị hỏng. Trong lúc chờ, hãy dùng chiếc ở tầng trên.",{"Although":"Although cần mệnh đề phụ theo sau, không đứng một mình trước dấu phẩy để nối hai câu.","Unless":"Unless cần một điều kiện. Câu sau đang đề xuất cách xử lý tạm thời.","Despite":"Despite cần danh từ hoặc V-ing theo sau, không đứng riêng như trạng từ nối."}]],
["The sales team reached ___ target ahead of time.",["its","Đội bán hàng đạt chỉ tiêu sớm hơn dự kiến.",{"it":"It là đại từ, không dùng để bổ nghĩa sở hữu cho target.","it’s":"It’s viết tắt của it is hoặc it has. Cả hai đều không thể đứng trước target trong cụm này.","itself":"Itself là đại từ phản thân hoặc nhấn mạnh, không có nghĩa là của đội."}]],
["We will notify you as soon as the parcel ___.",["arrives","Chúng tôi sẽ báo cho bạn ngay khi bưu kiện đến.",{"arriving":"Arriving không tự làm động từ chia thì trong mệnh đề the parcel ...","arrive":"Arrive thiếu s vì the parcel là số ít ở hiện tại đơn.","will arrive":"Sau as soon as chỉ thời gian tương lai, dùng hiện tại đơn. Will đã nằm ở mệnh đề chính."}]],
["The two departments work ___ with each other.",["closely","Hai phòng ban phối hợp chặt chẽ với nhau.",{"closing":"Closing mang nghĩa đang đóng hoặc kết thúc, không mô tả mức độ phối hợp ở đây.","closeness":"Closeness là danh từ, còn work cần trạng từ bổ nghĩa cho cách làm việc.","closed":"Closed là tính từ hoặc phân từ nghĩa là đã đóng, không phải trạng từ chỉ sự hợp tác."}]],
["A deposit is required to ___ your reservation.",["secure","Bạn cần đặt cọc để giữ chỗ.",{"secured":"Sau to chỉ mục đích phải dùng nguyên mẫu, không dùng phân từ secured.","securely":"Securely là trạng từ. Câu đang thiếu một động từ để tác động lên your reservation.","security":"Security là danh từ nghĩa là an ninh hoặc sự bảo đảm, không dùng sau to chỉ mục đích ở đây."}]],
["Applicants must be familiar ___ spreadsheet software.",["with","Ứng viên phải biết sử dụng phần mềm bảng tính.",{"by":"By có thể chỉ tác nhân hoặc phương tiện, không dùng khi nêu lĩnh vực một người am hiểu.","to":"Familiar to đảo góc nhìn, chẳng hạn This software is familiar to me. Ở đây chủ ngữ là người sử dụng.","of":"Of không đi với familiar trong cấu trúc nói một người quen thuộc với thứ gì."}]],
["Not only the clerks but also the director ___ attending.",["is","Không chỉ các nhân viên văn phòng mà cả giám đốc cũng sẽ tham dự.",{"were":"Were là dạng số nhiều ở quá khứ. Chủ ngữ gần động từ nhất là the director, số ít.","be":"Be chưa chia thì. Attending cần một dạng be đã chia để tạo vị ngữ.","are":"Are có thể đi với the clerks nếu cụm này đứng sát động từ. Ở đây cụm gần nhất là the director."}]],
["The hotel offers a shuttle service ___ the airport and downtown.",["between","Khách sạn có dịch vụ xe đưa đón giữa sân bay và trung tâm thành phố.",{"within":"Within nghĩa là trong phạm vi một khu vực, không nối hai đầu của tuyến đường.","against":"Against mang nghĩa đối lập hoặc tựa vào, không diễn tả hành trình hai chiều.","among":"Among nói về vị trí trong một nhóm. Hai điểm được nêu cụ thể theo mẫu between A and B."}]],
["The sooner we receive the files, the ___ we can begin.",["earlier","Chúng tôi nhận được tệp càng sớm thì càng có thể bắt đầu sớm.",{"early":"Early là dạng gốc, thiếu dấu hiệu so sánh hơn tương ứng với the sooner.","earliest":"Earliest là so sánh nhất. Hai vế diễn tả thay đổi song song chứ không chọn mức cao nhất.","most early":"Most early không phải so sánh hơn của early. Đổi y thành i rồi thêm er."}]],
["The lease may be renewed for a ___ twelve months.",["further","Hợp đồng thuê có thể được gia hạn thêm mười hai tháng.",{"very":"Very là từ nhấn mạnh, không có nghĩa là thêm một khoảng thời gian trong cụm này.","most":"Most không theo sau a để diễn tả thời gian gia hạn. A further twelve months là thêm một năm.","farthest":"Farthest chỉ khoảng cách xa nhất, không mang nghĩa bổ sung trong điều khoản gia hạn."}]]
])
// Additional Part 5 sets reuse the same grammatical contrasts in different settings.
const partFiveChoices=[
["inspect",{"inspected":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","inspecting":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","inspects":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}],
["already",{"ago":"Ago đứng sau khoảng thời gian như two days ago và thường đi với quá khứ đơn.","last":"Last mang nghĩa lần gần nhất khi bổ nghĩa cho hành động. Ở đây người nói muốn xác nhận việc đã xong, không so sánh các lần thực hiện.","yet":"Trong câu khẳng định trung tính này cần ý đã xong. Has yet to + động từ lại mang nghĩa vẫn chưa làm."}],
["since",{"during":"During chỉ việc xảy ra trong một giai đoạn, không đánh dấu lúc bắt đầu và kéo dài tới nay.","for":"For cần độ dài như for three months. Đề nêu một mốc cụ thể.","until":"Until đánh dấu lúc kết thúc, trái với ý từ mốc đó đến bây giờ."}],
["on",{"at":"At dùng cho giờ cụ thể như at nine, không dùng cho cả buổi gắn với một ngày trong tuần.","for":"For có thể nói về lịch dự kiến trong scheduled for. Ở đây cần giới từ chỉ ngày diễn ra sự việc.","in":"In the morning dùng khi không nêu thứ. Đã có tên thứ cụ thể thì dùng on."}],
["so that",{"despite":"Despite diễn tả nhượng bộ và cần danh từ hoặc V-ing, không diễn tả mục đích này.","in order to":"In order to phải theo sau bằng động từ nguyên mẫu. Đề cho một chủ ngữ và động từ riêng.","owing to":"Owing to nêu nguyên nhân và cần cụm danh từ, trong khi vế sau là mệnh đề chỉ mục đích."}],
["clearly",{"clarity":"Clarity là danh từ. Muốn dùng phải viết with clarity để mô tả cách giải thích.","clear":"Clear là tính từ mô tả sự vật như a clear explanation, không bổ nghĩa trực tiếp cho explained.","clearing":"Clearing là dạng V-ing của clear, không phải trạng từ diễn tả cách trình bày."}],
["contact",{"contacted":"Contacted là quá khứ hoặc phân từ. Câu hướng dẫn yêu cầu người đọc làm việc này ngay.","contacting":"Contacting không thể đứng một mình làm động từ chính trong câu mệnh lệnh.","contacts":"Contacts dùng với chủ ngữ ngôi ba số ít. Câu mệnh lệnh có chủ ngữ ngầm là you."}],
["to follow",{"followed":"Followed mang nghĩa quá khứ hoặc phân từ. Người được yêu cầu sẽ chủ động làm theo chỉ dẫn.","following":"Sau ask someone cần to V khi yêu cầu ai làm gì, không dùng V-ing.","follows":"Follows đã chia thì. Cấu trúc ask someone to do không có động từ chia ngôi thứ hai."}],
["to hire",{"hired":"Hired là quá khứ hoặc phân từ. Kế hoạch hướng tới hành động chưa thực hiện.","hires":"Hires là dạng chia ngôi ba. Plan đã làm động từ chính nên không ghép thêm hires.","hiring":"Plan thường dùng to hire. Nếu dùng hiring cần thêm giới từ trong plan on hiring."}],
["approve",{"approval":"Approval là danh từ chỉ sự phê duyệt. Sau can cần động từ.","approved":"Approved là phân từ. Cấu trúc bị động cần can be approved và chủ ngữ phải là đối tượng được duyệt.","approving":"Approving không đứng trực tiếp sau can. Với câu chủ động này dùng approve."}],
["for",{"about":"About thường dùng trong câu nói về chủ đề, không nối responsible với nhiệm vụ.","at":"At không kết hợp với responsible để nêu trách nhiệm. Có thể gặp at trong good at.","to":"Responsible to someone chỉ người mà ta báo cáo. Nhiệm vụ được giới thiệu bằng for."}],
["was",{"has":"Has đi với phân từ tạo hiện tại hoàn thành, không phù hợp với yesterday và cũng thiếu been nếu là bị động.","is":"Is là hiện tại. Yesterday xác định sự việc đã xảy ra trong quá khứ.","were":"Were dùng với chủ ngữ số nhiều. Cụm danh từ chính ở đây chỉ một đối tượng."}],
["were",{"has":"Has là số ít ở hiện tại, trái với danh từ số nhiều gần nhất và mốc yesterday.","is":"Is vừa sai thì vừa không hòa hợp với cụm số nhiều ngay sau nor.","was":"Với neither … nor, động từ theo thành phần gần nhất. Cụm đứng sát chỗ trống là số nhiều nên không chọn was."}],
["ago",{"last":"Last thường đứng trước đơn vị thời gian như last week. Không đặt sau khoảng thời gian để diễn tả cách đây.","next":"Next hướng tới tương lai trong khi sự việc đã xảy ra.","since":"Since đứng trước mốc bắt đầu. Đề cần từ sau khoảng thời gian để đếm lùi từ hiện tại."}],
["if",{"despite":"Despite cần cụm danh từ hoặc V-ing và diễn đạt nhượng bộ. Đề yêu cầu thực hiện chỉ dẫn khi có một tình huống cụ thể.","during":"During thường đi với danh từ chỉ giai đoạn, không dẫn mệnh đề điều kiện.","unless":"Unless nghĩa là nếu không. Dùng nó sẽ đảo ngược tình huống cần thực hiện hướng dẫn."}],
["us",{"our":"Our là từ chỉ sở hữu và cần danh từ theo sau, như our office.","ourselves":"Ourselves là phản thân, chỉ phù hợp khi bên thực hiện và bên nhận là cùng một nhóm we. Ở đây người nhận là chúng tôi.","we":"We là chủ ngữ. Sau giới từ to chỉ bên nhận cần đại từ tân ngữ."}],
["in",{"at":"At cần mốc xác định như at two, còn an hour là một khoảng.","during":"During an hour nói về việc xảy ra trong một khoảng, không nêu thời gian tính từ bây giờ đến lúc diễn ra.","since":"Since đánh dấu mốc bắt đầu trong quá khứ, không diễn tả sau một giờ nữa."}],
["larger",{"large":"Large chưa ở dạng so sánh hơn. Than cho biết đang đối chiếu hai đối tượng.","largely":"Largely là trạng từ nghĩa là phần lớn, không mô tả kích thước lớn hơn.","largest":"Largest là dạng so sánh nhất, không đi với than trong mẫu này."}],
["learning",{"learn":"Learn nguyên mẫu không đứng ngay sau giới từ in trong interested in.","learned":"Learned là dạng quá khứ hoặc phân từ, không diễn tả hoạt động được quan tâm ở vị trí này.","learns":"Learns cần chủ ngữ và thì riêng, còn sau interested in phải dùng danh từ hoặc V-ing."}],
["who",{"where":"Where chỉ nơi chốn, trong khi danh từ trước chỗ trống chỉ người.","whom":"Whom làm tân ngữ. Mệnh đề sau chỗ trống cần người thực hiện hành động.","whose":"Whose phải giới thiệu danh từ thuộc sở hữu, không đứng ngay trước động từ chia thì ở đây."}],
["its",{"it":"It thay cho một sự vật, không đứng trước danh từ để chỉ sở hữu.","itself":"Itself nhấn mạnh hoặc phản chiếu về chủ ngữ. Ở đây cần một từ bổ nghĩa cho danh từ theo sau.","they":"They là đại từ chủ ngữ số nhiều, không phải từ chỉ sở hữu."}],
["by",{"during":"During giới thiệu một khoảng thời gian, trong khi email là phương tiện liên lạc.","from":"From giới thiệu nguồn gửi. Đề nói về cách chuyển thông tin, không hỏi người gửi.","on":"On có thể dùng với một nền tảng, nhưng cách nói chuẩn về phương tiện gửi nhận thư điện tử là by email."}],
["despite",{"although":"Although cần mệnh đề có chủ ngữ và động từ. Phía sau chỉ có cụm danh từ.","because":"Because vừa nêu nguyên nhân thay vì sự tương phản, vừa cần cả mệnh đề.","while":"While có thể diễn tả tương phản giữa hai mệnh đề. Cụm danh từ sau chỗ trống không tạo mệnh đề."}],
["our",{"ours":"Ours thay cho cả cụm danh từ. Ở đây website đã có sẵn nên dùng our.","us":"Us làm tân ngữ, không đứng trước website để chỉ quyền sở hữu.","we":"We làm chủ ngữ. Muốn nói trang web của chúng tôi, dùng our website."}],
["by",{"during":"During cần một khoảng thời gian, không đặt hạn chót tại một thời điểm.","while":"While thường dẫn mệnh đề chỉ việc đồng thời. Sau chỗ trống là mốc thời gian.","within":"Within thường giới hạn độ dài như within two days. Đề nêu mốc cụ thể cần hoàn tất trước hoặc đúng lúc đó."}],
["description",{"describe":"Describe là động từ, không làm danh từ chính sau mạo từ a.","descriptive":"Descriptive là tính từ. Sau nó còn cần một danh từ như report, trong khi đề chuyển ngay sang of.","descriptively":"Descriptively là trạng từ, không đứng làm trung tâm cụm danh từ a ... of."}],
["until",{"despite":"Despite là bất chấp, không chỉ lúc chấm dứt việc chờ hay duy trì trạng thái.","during":"During đi với cụm danh từ chỉ khoảng thời gian, không trực tiếp dẫn mệnh đề này.","within":"Within giới hạn một khoảng như within a week. Ở đây điểm kết thúc là lúc một việc khác xảy ra."}],
["loudly",{"louder":"Louder dùng để so mức âm thanh với một mức khác. Đề hỏi độ lớn đủ để đạt kết quả ở phần sau enough.","loudest":"Loudest so sánh mức lớn nhất trong nhóm, không phù hợp với cấu trúc đủ để làm gì.","loudness":"Loudness là danh từ chỉ độ lớn âm thanh. Ở đây cần trạng từ bổ nghĩa cho hành động."}],
["employees",{"employ":"Employ là động từ thuê người. Sau three additional cần danh từ số nhiều chỉ người.","employed":"Employed là phân từ hoặc tính từ. Muốn dùng cần danh từ như employed workers.","employing":"Employing là hành động tuyển dụng, không chỉ ba người được tuyển."}],
["on",{"for":"For time thường xuất hiện trong các cụm khác như pressed for time, không diễn tả đúng lịch.","under":"Under không tạo cụm có nghĩa đúng giờ khi đặt trước time.","with":"With time nghĩa là theo thời gian, không so thời điểm thực tế với lịch dự kiến."}],
["prepare",{"prepared":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","prepares":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều.","preparing":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing."}],
["test",{"tested":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","testing":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","tests":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}],
["review",{"reviewed":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","reviewing":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","reviews":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}],
["update",{"updated":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","updates":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều.","updating":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing."}],
["confirm",{"confirmed":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","confirming":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","confirms":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}],
["check",{"checked":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","checking":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","checks":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}],
["scan",{"scanned":"Sau must cần động từ nguyên mẫu không to. Dạng quá khứ hay phân từ không đứng trực tiếp ở đây.","scanning":"Muốn diễn tả hành động đang diễn ra sau must cần thêm be trước dạng V-ing.","scans":"Động từ sau must không thêm s dù chủ ngữ là số ít hay số nhiều."}]
]
function choiceReview(prompt,answer,options,selected){
 if(!Array.isArray(options)||options.length<2)return ''
 const row=reviewedChoices.get(prompt)
 let reasons=row?.[0]===answer?row[2]:null
 if(!reasons&&Object.hasOwn(partFiveVietnamese,String(prompt).replace('___',()=>answer))){
  reasons=partFiveChoices.find(([correct,notes])=>correct===answer&&options.every(x=>x===correct||Object.hasOwn(notes,x)))?.[1]
 }
 if(!reasons)return ''
 const wrong=options.filter(x=>x!==answer)
 if(!wrong.length||wrong.some(x=>!Object.hasOwn(reasons,x)))return ''
 const lines=wrong.map(x=>'<li><b lang="en">'+safe(x)+'</b>'+(x===selected?' <small>· Bạn chọn</small>':'')+'<br>'+safe(reasons[x])+'</li>').join('')
 return '<details class="choiceReview"><summary>Vì sao các đáp án khác sai?</summary><ul>'+lines+'</ul></details>'
}
function answerContext(prompt,answer,translation=''){
 const sentence=String(prompt||'').replace(/^~/,'').replace(/\s+\([^()]+\)$/,'').replace(/_{3,}/,()=>answer)
 const row=reviewedChoices.get(prompt)
 let vi=translation||(row?.[0]===answer?row[1]:'')||(Object.hasOwn(practiceVietnamese,sentence)?practiceVietnamese[sentence]:'')
 if(!vi && sentence.includes(' ')){
  deckTranslations??=new Map(deck.map(w=>[w.example,w.translation||pictureTranslations[w.photo]]))
  vi=deckTranslations.get(sentence)
 }
 if(!vi)return ''
 return '<div class="answerContext"><p lang="en">'+safe(row?.[0]===answer&&row?.[3]||sentence)+'</p><p lang="vi">'+safe(vi)+'</p></div>'
}
function taskPlus(target,explanation,options=[],manual=false,prior=null){
 currentPlus={target,explanation,manual,options:mix([...new Set(options)]),done:false}
 if(Array.isArray(prior)&&JSON.stringify([...prior].sort())===JSON.stringify([...currentPlus.options].sort()))currentPlus.options=prior
 return `<div id="answerPlus"><small class="taskHint">${options.length?'Chọn một phương án để xem lời giải.':manual?'Nhập bản dịch rồi đối chiếu với câu gợi ý.':'Gõ câu trả lời rồi bấm Kiểm tra.'}</small>${options.length?currentPlus.options.map((x,i)=>`<button class="item" onclick="checkPlus(currentPlus.options[${i}])">${safe(x)}</button>`).join(''):
 `<form onsubmit="event.preventDefault();checkPlus(el('typedPlus').value)"><input id="typedPlus" aria-label="Câu trả lời" autocomplete="off" required placeholder="Nhập câu trả lời…">${btn(manual?'Đối chiếu':'Kiểm tra','void 0')}</form>`}</div><div id="resultPlus" role="status"></div>`
}
function checkPlus(value,replay=false){
 const a=currentPlus
 if(a.done)return
 const clean=s=>String(s).toLowerCase().replaceAll('’',"'").replace(/[.,!?“”"]/g,'').trim().replace(/\s+/g,' ')
 const ok=a.correct?a.correct(value):clean(value)===clean(a.target)
 if(currentPlus.errorKey?.startsWith('sentences:'))learning.practiceDate=dayKey()
 if(!replay&&!a.manual)recordError(a.errorKey,ok)
 a.done=true;if(!replay)saveLearning(true)
 el('answerPlus').hidden=true
 const context=answerContext(a.prompt||a.target,a.target)
 const submitted=ok&&!a.manual?'':`<p>${a.options.length?'Bạn chọn':'Bạn viết'} · ${safe(value)}</p>`
 const reason=a.transcriptVi?a.explanation.replace(a.source+' — '+a.transcriptVi+'\n',''):a.explanation
 const solution=context&&(!a.prompt||a.prompt===a.target)?'':`<p class="${a.manual?'':'answerRight'}">${a.manual?'Gợi ý dịch':'Đáp án'} · ${safe(a.target)}</p>`
 el('resultPlus').innerHTML=`<section class="panel ${ok?'good':a.manual?'':'bad'}"><b>${a.manual?'Bản dịch tham khảo':ok?'Chính xác':'Cần xem lại'}</b>${submitted}${solution}${context}<p>${safe(answerReason(a.prompt,a.target,reason))}</p></section>`
 if(a.source)el('resultPlus').querySelector('.panel').insertAdjacentHTML('afterend',a.excerpt?spokenBlock(...a.excerpt):spokenFeedback(a.source,a.target,a.pending,a.transcriptVi))
 if(!a.manual&&!a.transcriptVi)el('resultPlus').querySelector('.panel').insertAdjacentHTML('beforeend',answerDetail(a.prompt,a.target,value,a.pending?.length?null:a.source,a.explanation,!ok&&!a.options.length))
 if(!a.manual)el('resultPlus').querySelector('.panel').insertAdjacentHTML('beforeend',choiceReview(a.prompt,a.target,a.options,value))
 if(a.log)a.log(ok,value,replay)
 const story=el('proofStory')
 if(story)addProof(story,el('resultPlus'),{a:a.target,anchor:a.explanation.split('“')[1]?.split('”')[0]})
 else if(!ok)el('resultPlus').innerHTML+=btn(a.manual?'Thử dịch lại':'Làm lại câu sai','repeatSingle()')
}
function adjacentSentence(i,step){
 const order=sentencePage.order
 const n=order?.indexOf(i)??-1
 return n<0?(i+step+wordData.pairs.length)%wordData.pairs.length:order[(n+step+order.length)%order.length]
}
function sentencePage(i,m){
 m%=4
 const [en,vi,at]=wordData.pairs[i]
 const modes=['Dịch sang Việt','Dịch sang Anh','Chép chính tả','Xếp câu']
 const target=m===0?vi:en
 const order=m===3?`<div class="filters">${mix(en.split(' ')).map(x=>`<button onclick="el('typedPlus').value=(el('typedPlus').value+' '+this.textContent).trim();this.disabled=true">${safe(x)}</button>`).join('')}<button onclick="lab('sentences',${i},3)">Làm lại</button></div>`:''
 const hint=['Nhập bản dịch tiếng Việt','Nhập bản dịch tiếng Anh','Viết lại câu bạn nghe được','Chọn các từ theo đúng thứ tự'][m]
 const exercise=taskPlus(target,m<2?'Có thể có nhiều cách dịch đúng.':vi,[],m<2)
 return `<section class="panel sentenceCard">
 <div class="sentenceMode"><small>Mẫu ${i+1}</small><select aria-label="Cách luyện" onchange="lab('sentences',${i},+this.value)">${modes.map((x,k)=>`<option value="${k}" ${k===m?'selected':''}>${x}</option>`).join('')}</select></div>
 <div class="sentencePrompt"><h3>${safe(m===2?'Nghe và viết lại':m?vi:en)}</h3>${m!==1?`<button onclick="loopSpeak(wordData.pairs[${i}][0])"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>Nghe</button>`:''}</div>
 ${order}${exercise.replace('Nhập câu trả lời…',hint+'…').replace('aria-label="Câu trả lời"','aria-label="'+hint+'"')}
 <details class="sentenceCredit"><summary>Nguồn câu · ${/tatoeba/i.test(at)?"Tatoeba":"Lingo"}</summary><small>${safe(at)}</small></details></section>
 <div class="sentencePager"><button onclick="lab('sentences',${(adjacentSentence(i,-1))},${m})">← Trước</button>
 <details><summary>Đổi câu</summary><label>Đến câu <input type="number" min="1" max="${wordData.pairs.length}" value="${i+1}" onchange="if(this.value&&this.checkValidity())lab('sentences',this.value-1,${m})"></label>
 <button onclick="lab('sentences',undefined,${m})">Ngẫu nhiên</button></details>
 <button onclick="lab('sentences',${adjacentSentence(i,1)},${m})">Tiếp →</button></div>`
}
const ipaRows=`iː see sea 0|ɪ sit ship 0|e bed ten 0|æ cat bag 1|ɑː car park 1|ɒ hot dog 2|ɔː door four 2|ʊ book good 2|uː food blue 2|ʌ cup sun 1|ɜː bird nurse 3|ə about ago 3|eɪ day rain 4|aɪ my time 4|ɔɪ boy toy 4|aʊ now house 4|əʊ go home 4|ɪə here near 4|eə hair chair 4|ʊə tour pure 4|p pen park 5|b bed big 5|t tea top 6|d day dog 6|k key cat 7|ɡ go game 7|f fish food 8|v van voice 8|θ thin think 9|ð this those 9|s sun sit 10|z zoo zero 10|ʃ shoe shop 11|ʒ vision measure 11|h hat head 12|tʃ chair cheese 11|dʒ job juice 11|m man moon 5|n no nine 6|ŋ sing ring 7|l leg light 6|r red right 13|j yes yellow 0|w we water 2`.split('|').map(x=>x.split(' '))
const mouthTips=['Môi hơi giãn, nâng phần trước lưỡi.','Hạ hàm, mở miệng và thả lỏng.','Tròn môi, đưa môi ra trước.','Thả lỏng môi, đặt lưỡi giữa miệng.','Lướt liên tục từ âm đầu sang âm sau trong một nhịp.','Khép hai môi rồi mở ra.','Đầu lưỡi chạm lợi sau răng trên.','Nâng phần sau lưỡi chạm ngạc mềm.','Răng trên chạm nhẹ môi dưới, thổi hơi.','Đưa đầu lưỡi hơi ra giữa hai hàm răng và thổi nhẹ.','Lưỡi gần lợi, cho hơi qua khe hẹp.','Môi hơi chu, lưỡi lùi về sau lợi.','Thở hơi ra nhẹ như hà hơi lên kính.','Nâng đầu lưỡi, không chạm ngạc.']
const contrasts='sheep ship|sit seat|bed bad|pan pen|cart cat|cot caught|port pot|pull pool|fool full|cup cap|bird bed|balloon moon|late let|rice race|toy tie|town tone|coat caught|ear air|hair here|poor paw|pin bin|bat pat|ten den|day they|coat goat|gold cold|fan van|vine fine|thin tin|then den|sip zip|buzz bus|ship sip|pleasure pressure|heat eat|cheap sheep|jeep cheap|mat gnat|night light|sing sin|light right|road load|yet wet|west vest'.split('|').map(x=>x.split(' '))
function ipaPage(i,variant=0){
 i%=44
 const [sound,a,b,k]=ipaRows[i],pair=contrasts[i]
 const choice=pair[variant-1]||pair[Math.floor(Math.random()*2)]
 const h=i===20||i===21||i===37?1:[9,13,19,25,14,7,8,9,9,10,11,10,13,8][k]
 const hint=i>=37&&i<40?'Khí thoát qua mũi.':i>=20?([20,22,24,26,28,30,32,34,35].includes(i)?'Không rung dây thanh.':'Có rung dây thanh.'):'Dấu ː chỉ âm dài.'
 const html=`<section class="panel"><h2>/${sound}/ · ${a}, ${b}</h2><svg width="146" height="82" viewBox="0 0 146 82" role="img" aria-label="Sơ đồ độ mở môi"><ellipse cx="73" cy="41" rx="${k==2?26:59}" ry="${+h+8}" fill="#bf6171"/><ellipse cx="73" cy="41" rx="${k==2?17:50}" ry="${h}" fill="#562733"/>
 ${h>4?`<path d="M${k==2?62:40} ${41-h*.65} Q73 ${41-h*1.25} ${k==2?84:106} ${41-h*.65} Q73 ${41-h*.05} ${k==2?62:40} ${41-h*.65}" fill="ivory"/>`:''}<ellipse cx="73" cy="${k==9?48:41+Number(h)*.6}" rx="${h===1?0:k==2?11:24}" ry="${k==9?10:h*.3}" fill="#ffafb7"/></svg>
 <p>${mouthTips[k]} ${hint}</p><small>Hệ 44 âm Anh–Anh. Hình môi mang tính gợi ý. Giọng máy có thể gộp một số âm.</small>
 ${actions([[a,`ukVoice('${a}')`],[b,`ukVoice('${b}')`],['Nghe và chọn','ukVoice(currentPlus.target)'],['Thử lại',`lab('ipa',${i})`]])}
 ${taskPlus(choice,pair[0]+' có âm /'+sound+'/. Nghe lại từng mẫu để so sánh.',pair)}
 ${actions(pair.map(w=>[w,`ukVoice('${w}')`]))}</section>`
 return html+actions(ipaRows.map(([s],j)=>['/'+s+'/',`lab('ipa',${j})`]))
}
function ukVoice(t){loopSpeak(t,.85,'en-GB')}
const grammarSteps=`I am a student.|I is a student.|I → am → a student|I đi với am.
She is at home.|She are at home.|She → is → nơi chốn|She dùng is.
They are friends.|They is friends.|They → are → danh từ số nhiều|They đi với are.
He works here.|He work here.|He → động từ thêm s → here|Hiện tại đơn với he thêm s.
We play tennis.|We plays tennis.|We → động từ gốc → tân ngữ|We không thêm s.
Does she like tea?|Does she likes tea?|Does → she → động từ gốc → tea?|Sau does dùng nguyên mẫu.
I don't eat meat.|I doesn't eat meat.|I → do not → eat → meat|I dùng do.
She can swim.|She can swims.|She → can → động từ gốc|Can không đi với động từ thêm s.
There is a book.|There are a book.|There → is → một vật|A book là số ít.
I went home yesterday.|I go home yesterday.|I → went → home → yesterday|Yesterday chỉ quá khứ.
He is reading.|He reading.|He → is → V-ing|Tiếp diễn cần be.
I have lived here for two years.|I have lived here since two years.|I → have → V3 → for + khoảng thời gian|Since dùng với mốc thời gian.
I saw an owl.|I saw a owl.|I saw → an → owl|Owl bắt đầu bằng nguyên âm khi đọc.
She has two children.|She has two childs.|She has → two → children|Children là số nhiều bất quy tắc của child.
These are my keys.|This are my keys.|These → are → my keys|Nhiều vật ở gần dùng these.
That bag is mine.|That bag is my.|That bag → is → mine|Mine đứng độc lập thay cho my bag.
Please help me.|Please help I.|Please → help → me|Tân ngữ của help dùng me.
We met on Monday.|We met in Monday.|We met → on → Monday|Dùng on trước thứ.
I get up at six.|I get up in six.|I get up → at → six|Dùng at trước giờ.
It rains in July.|It rains on July.|It rains → in → July|Dùng in trước tháng.
Did you see him?|Did you saw him?|Did → you → see → him?|Did đã mang dấu quá khứ.
We were late.|We was late.|We → were → late|We đi với were.
He didn't call.|He didn't called.|He → did not → call|Sau did not dùng động từ nguyên mẫu.
I will call you.|I will to call you.|I → will → call you|Sau will không có to.
She wants to leave.|She wants leave.|She wants → to → leave|Want đi với to và động từ.
I enjoy cooking.|I enjoy to cook.|I enjoy → cooking|Sau enjoy dùng dạng V-ing.
She sings beautifully.|She sings beautiful.|She sings → beautifully|Beautifully bổ nghĩa cho động từ sings.
This car is faster.|This car is more faster.|This car → is → faster|Faster đã là so sánh hơn.
It is the best option.|It is the goodest option.|It is → the best → option|Good có dạng so sánh nhất là best.
How much rice is left?|How many rice is left?|How much → rice → is left?|Rice là danh từ không đếm được.
There are fewer cars.|There are less cars.|There are → fewer → cars|Trong văn viết chuẩn dùng fewer với danh từ đếm được.
I have never flown.|I have never flew.|I have → never → flown|Hoàn thành dùng phân từ quá khứ của fly.
The note was written.|The note was wrote.|The note → was → written|Bị động dùng be và phân từ quá khứ.
If it rains, I will stay home.|If it rain, I will stay home.|If → it rains → I will stay home|Điều kiện loại một dùng hiện tại đơn ở mệnh đề if.
She asked where I lived.|She asked where did I live.|She asked → where → I lived|Câu hỏi gián tiếp dùng trật tự chủ ngữ trước động từ.
I look forward to meeting you.|I look forward to meet you.|I look forward to → meeting you|To trong cụm này là giới từ nên theo sau là V-ing.`.split('\n').map(x=>x.split('|'))
function grammarPage(n){
 n%=grammarSteps.length
 const [ok,bad,steps,why]=grammarSteps[n]
 const wrong=bad.split(' '),right=ok.split(' ')
 while(wrong.length&&wrong[0]===right[0]){wrong.shift();right.shift()}
 while(wrong.length&&wrong.at(-1)===right.at(-1)){wrong.pop();right.pop()}
 const change=wrong.length&&right.length?'Thay “'+wrong.join(' ')+'” bằng “'+right.join(' ')+'”. ':wrong.length?'Bỏ “'+wrong.join(' ')+'”. ':'Thêm “'+right.join(' ')+'”. '
 return `<section class="panel">${steps.split(' → ').map(s=>'<span class="step">'+s+'</span>').join(' → ')}<h3>Sửa câu sai</h3><p>${bad}</p>${taskPlus(ok,change+why)}<details><summary>Gợi ý</summary>${why}</details></section>`+navPlus('grammar',n,grammarSteps.length)+heading('36 bài từ đầu')+zeroUnits.map((x,i)=>`<button class="item" onclick="zeroOpen(${i})">${x.title}</button>`).join('')
}
const contexts=`Quán cà phê|the cafe|order a drink|coffee|tea|they have run out of coffee|the tea comes with a free biscuit
Thư viện|the library|borrow a book|a novel|a comic|the novel is on loan|the comic is easy to read
Ga tàu|the station|buy a ticket|a train to York|a bus to York|the train is full|the bus stops near the hotel
Chợ|the market|buy fruit|apples|pears|the apples are bruised|the pears smell sweet
Nhà hàng|the restaurant|order dinner|fish|chicken|the fish is sold out|the chicken comes with rice
Cửa hàng áo|the clothing store|buy a gift|a blue shirt|a green shirt|the blue shirt is too small|the green one is on sale
Rạp phim|the cinema|see a film|a comedy|a mystery|the comedy starts too late|the mystery has good reviews
Cửa hàng bánh|the bakery|pick up breakfast|bread|a bagel|the bread is still in the oven|the bagel is warm
Bưu điện|the post office|send a parcel|express delivery|standard delivery|express delivery costs too much|the parcel is not urgent
Khách sạn|the hotel|book a room|a suite|a single room|the suite is booked|the single room overlooks the sea
Cửa hàng hoa|the flower shop|buy flowers|roses|tulips|the roses are expensive|the tulips are fresh
Phòng tập|the gym|join a class|yoga|dance|the yoga teacher is away|the dance class is free
Bảo tàng|the museum|visit an exhibition|the dinosaur show|the space show|the dinosaur hall is closed|the space show includes a film
Cửa hàng xe|the bike shop|rent a bike|a mountain bike|a city bike|the mountain bike has a flat tire|the city bike has a basket
Hồ bơi|the sports center|go swimming|the outdoor pool|the indoor pool|it is raining|the indoor pool is heated
Lớp học|the language school|choose a course|a morning class|an evening class|the morning class is full|evenings fit the work schedule
Quán kem|the ice cream shop|get dessert|vanilla|chocolate|there is no vanilla left|the chocolate is homemade
Sân bay|the airport|find a ride|a taxi|a shuttle bus|the taxi queue is long|the shuttle leaves soon
Hiệu sách|the bookstore|buy a present|a dictionary|a travel guide|the dictionary is too heavy|the guide has useful maps
Công viên|the park|find a picnic spot|a table by the lake|a bench under a tree|the tables are taken|the tree provides shade`.split('\n').map(s=>s.split('|'))
const gradedStories=[
 [
  [
   "My cup is blue. It has a small ",
   "star",
   " on it.",
   "heart",
   "moon"
  ],
  [
   "Dad drinks coffee. I like ",
   "tea",
   " with milk.",
   "juice",
   "coffee"
  ],
  [
   "On Saturdays we sit by the ",
   "window",
   " and count red buses.",
   "door",
   "counter"
  ],
  [
   "One morning the waiter brought two identical cups, so I tied a ",
   "ribbon",
   " around mine.",
   "string",
   "sticker"
  ],
  [
   "When the café closed for good, the owner gave me that cup. It now holds ",
   "pencils",
   " on my desk, and every time I draw a bus I think of those mornings.",
   "coins",
   "flowers"
  ]
 ],
 [
  [
   "I have a new ",
   "card",
   ". It is green.",
   "bag",
   "notebook"
  ],
  [
   "I can take ",
   "three",
   " books home with it.",
   "two",
   "five"
  ],
  [
   "I choose a book about ",
   "whales",
   " because my brother loves the sea.",
   "sharks",
   "boats"
  ],
  [
   "A folded ",
   "map",
   " falls out as we turn the last page. Someone has marked a spot by the river.",
   "letter",
   "photo"
  ],
  [
   "We take our discovery to the librarian, who laughs and shows us a box of similar drawings. Apparently the children's ",
   "club",
   " used to hide clues in books for a summer treasure hunt.",
   "team",
   "library"
  ]
 ],
 [
  [
   "Our train is here. It is ",
   "long",
   " and red.",
   "short",
   "slow"
  ],
  [
   "Mum has our tickets in her ",
   "coat",
   ".",
   "bag",
   "pocket"
  ],
  [
   "We find two seats next to a man with a ",
   "guitar",
   ".",
   "drum",
   "violin"
  ],
  [
   "Halfway to York the train stops in a tunnel. A little boy starts to ",
   "cry",
   ".",
   "laugh",
   "sing"
  ],
  [
   "The musician plays a familiar tune and soon the whole carriage is singing. By the time we see ",
   "daylight",
   " again, even the boy is clapping along.",
   "stars",
   "rain"
  ]
 ],
 [
  [
   "I see yellow ",
   "pears",
   ". They smell good.",
   "apples",
   "bananas"
  ],
  [
   "A woman gives me one to ",
   "taste",
   ".",
   "buy",
   "keep"
  ],
  [
   "I buy a bag for my ",
   "grandmother",
   ", who makes lovely cakes.",
   "aunt",
   "sister"
  ],
  [
   "On the way home the bag tears, and two pears roll under a parked ",
   "van",
   ".",
   "bus",
   "car"
  ],
  [
   "A neighbour helps me rescue them. Although the fruit is too bruised to decorate a cake, it makes a wonderful ",
   "sauce",
   " to pour over ice cream.",
   "cake",
   "jam"
  ]
 ],
 [
  [
   "Ben is hungry. He wants ",
   "fish",
   ".",
   "rice",
   "beef"
  ],
  [
   "The waiter brings a menu and some ",
   "bread",
   ".",
   "water",
   "fruit"
  ],
  [
   "Ben cannot read the small words without his ",
   "glasses",
   ".",
   "phone",
   "hat"
  ],
  [
   "His daughter reads the specials aloud. The last dish sounds just like a ",
   "soup",
   " he had as a child.",
   "salad",
   "cake"
  ],
  [
   "When Ben asks for the recipe, the chef comes out to meet him. They discover that they grew up in the same ",
   "village",
   " and learnt to cook from the same woman.",
   "city",
   "street"
  ]
 ],
 [
  [
   "This shirt is too ",
   "big",
   ". I need a small one.",
   "small",
   "short"
  ],
  [
   "The shop has small shirts in ",
   "green",
   " only.",
   "blue",
   "red"
  ],
  [
   "Green is my sister's favourite colour, so I buy one for her ",
   "birthday",
   ".",
   "wedding",
   "graduation"
  ],
  [
   "At home I notice a small hole near the ",
   "pocket",
   ". The shop is already closed.",
   "collar",
   "sleeve"
  ],
  [
   "Rather than wait until morning, I sew a tiny yellow ",
   "flower",
   " over the hole. My sister likes it so much that she asks me to add another one to the sleeve.",
   "star",
   "bird"
  ]
 ],
 [
  [
   "It is dark. The film is about a ",
   "dog",
   ".",
   "cat",
   "horse"
  ],
  [
   "We sit in the last ",
   "row",
   " with our friends.",
   "seat",
   "room"
  ],
  [
   "The dog runs away when it hears a loud ",
   "noise",
   ".",
   "voice",
   "bell"
  ],
  [
   "Just as the animal finds its way home, the screen goes ",
   "black",
   ". Nobody moves.",
   "white",
   "blue"
  ],
  [
   "The manager offers us free tickets, but a child near the front has a better idea. He stands up and invents an ",
   "ending",
   " in which the dog runs the cinema.",
   "song",
   "title"
  ]
 ],
 [
  [
   "The bakery is ",
   "warm",
   ". I smell bread.",
   "cold",
   "dark"
  ],
  [
   "My uncle works here at ",
   "night",
   ".",
   "noon",
   "lunchtime"
  ],
  [
   "He shows me how to make a round loaf with ",
   "seeds",
   ".",
   "nuts",
   "cheese"
  ],
  [
   "I press too hard and the dough sticks to my ",
   "hands",
   ". My uncle gives me a little flour.",
   "shoes",
   "clothes"
  ],
  [
   "By sunrise the shelves are full. My first attempt looks more like a ",
   "stone",
   " than a loaf, yet a customer asks for it because she likes the extra crust.",
   "ball",
   "pancake"
  ]
 ],
 [
  [
   "I have a box. It is for my ",
   "aunt",
   ".",
   "uncle",
   "cousin"
  ],
  [
   "There is a red ",
   "scarf",
   " inside.",
   "hat",
   "shirt"
  ],
  [
   "The clerk puts the parcel on a ",
   "scale",
   " and checks the address.",
   "table",
   "chair"
  ],
  [
   "I have written the wrong postcode, so I call my cousin to get the right ",
   "number",
   ".",
   "street",
   "name"
  ],
  [
   "A week later a photograph arrives. My aunt is wearing the scarf on a snowy ",
   "beach",
   ", a place I had only ever seen in summer.",
   "hill",
   "bridge"
  ]
 ],
 [
  [
   "Our room has two ",
   "beds",
   ". I like mine.",
   "chairs",
   "windows"
  ],
  [
   "We can see the ",
   "sea",
   " from the balcony.",
   "pool",
   "town"
  ],
  [
   "Every morning a white bird waits outside for ",
   "food",
   ".",
   "water",
   "leaves"
  ],
  [
   "The hotel asks us not to feed the birds because they sometimes fly into open ",
   "rooms",
   ".",
   "cars",
   "kitchens"
  ],
  [
   "On our final morning we keep the doors shut and watch quietly. Without any help from us, the bird catches a ",
   "fish",
   " and carries it back to its young.",
   "crab",
   "worm"
  ]
 ],
 [
  [
   "These flowers are ",
   "pink",
   ". They are for Mum.",
   "red",
   "white"
  ],
  [
   "I have enough money for ",
   "five",
   " roses.",
   "six",
   "ten"
  ],
  [
   "The florist wraps them in brown ",
   "paper",
   " to keep them safe.",
   "cloth",
   "foil"
  ],
  [
   "Mum is still at work, so I leave them in a ",
   "jug",
   " beside the front door.",
   "cup",
   "vase"
  ],
  [
   "By the time she returns there is a note from our neighbour. He has mistaken our roses for a delivery and left a ",
   "coin",
   " to pay for one.",
   "note",
   "flower"
  ]
 ],
 [
  [
   "My shoes are ",
   "new",
   ". I can run fast.",
   "old",
   "white"
  ],
  [
   "My first class starts at ",
   "six",
   " in the evening.",
   "five",
   "seven"
  ],
  [
   "I forget to bring a ",
   "towel",
   ", but the gym has spare ones.",
   "bottle",
   "bag"
  ],
  [
   "After ten minutes I need a rest. The coach suggests that I ",
   "walk",
   " for a while.",
   "swim",
   "jump"
  ],
  [
   "I used to think that taking breaks meant I had failed. Now I keep a training ",
   "diary",
   " and can see how much further I travel each week.",
   "plan",
   "video"
  ]
 ],
 [
  [
   "Look at this ",
   "bone",
   ". It is very big.",
   "tooth",
   "tail"
  ],
  [
   "It comes from a dinosaur with a long ",
   "neck",
   ".",
   "leg",
   "nose"
  ],
  [
   "A guide lets us touch a plastic ",
   "copy",
   " of its foot.",
   "drawing",
   "model"
  ],
  [
   "We stand inside the outline of a footprint and discover that ",
   "four",
   " children can fit in it.",
   "two",
   "six"
  ],
  [
   "Back at school we try to work out how far the animal travelled in one step. Our teacher takes us to the ",
   "playground",
   " because the classroom is too small.",
   "library",
   "museum"
  ]
 ],
 [
  [
   "My bike is ",
   "old",
   ". It has a bell.",
   "red",
   "fast"
  ],
  [
   "I take it to a shop near the ",
   "bridge",
   ".",
   "river",
   "station"
  ],
  [
   "The mechanic finds a piece of ",
   "glass",
   " in the front tyre.",
   "metal",
   "wood"
  ],
  [
   "While I wait, she shows me how to use a bowl of ",
   "water",
   " to find a tiny hole.",
   "oil",
   "soap"
  ],
  [
   "Bubbles appear as soon as she lowers the tube into the bowl. I buy a repair ",
   "kit",
   " so that a flat tyre will no longer ruin a weekend ride.",
   "manual",
   "pump"
  ]
 ],
 [
  [
   "The pool is ",
   "busy",
   ". I see my friend.",
   "quiet",
   "empty"
  ],
  [
   "She wears a yellow swimming ",
   "cap",
   ".",
   "suit",
   "dress"
  ],
  [
   "We practise kicking while we hold the ",
   "edge",
   " of the pool.",
   "side",
   "bottom"
  ],
  [
   "I am afraid to put my face under the water until she lends me her ",
   "goggles",
   ".",
   "shoes",
   "gloves"
  ],
  [
   "Under the surface I notice a line of dark tiles. Following that line helps me swim ",
   "straight",
   " without stopping every few seconds to check where I am.",
   "quickly",
   "slowly"
  ]
 ],
 [
  [
   "I sit near the ",
   "door",
   ". My name is Linh.",
   "board",
   "window"
  ],
  [
   "Our teacher draws a ",
   "house",
   " on the board.",
   "garden",
   "tree"
  ],
  [
   "We learn the names of the rooms by playing a ",
   "game",
   ".",
   "song",
   "film"
  ],
  [
   "My partner describes a kitchen and I have to draw it without seeing her ",
   "picture",
   ".",
   "face",
   "book"
  ],
  [
   "When we compare our work, my fridge is on the ceiling. We both laugh, but I never confuse the words above and ",
   "below",
   " again.",
   "beside",
   "behind"
  ]
 ],
 [
  [
   "It is ",
   "hot",
   ". I want ice cream.",
   "cold",
   "sunny"
  ],
  [
   "My brother likes chocolate. I like ",
   "lemon",
   ".",
   "vanilla",
   "chocolate"
  ],
  [
   "We share a large cup with two wooden ",
   "spoons",
   ".",
   "sticks",
   "cups"
  ],
  [
   "Before we finish, a drop of chocolate lands on my white ",
   "dress",
   ".",
   "shirt",
   "skirt"
  ],
  [
   "A stranger offers a wet cloth, and the mark almost disappears. From then on I always carry a spare ",
   "napkin",
   " when we go out for dessert.",
   "towel",
   "spoon"
  ]
 ],
 [
  [
   "My plane is ",
   "late",
   ". I have a bag.",
   "early",
   "small"
  ],
  [
   "I wait near gate ",
   "nine",
   " with Dad.",
   "five",
   "ten"
  ],
  [
   "We hear our names over the airport ",
   "speakers",
   ".",
   "windows",
   "doors"
  ],
  [
   "A member of staff has found a small ",
   "camera",
   " that Dad left at the security desk.",
   "phone",
   "watch"
  ],
  [
   "We nearly miss the flight collecting it, but the pictures are worth the trouble. They include the only photograph of all our ",
   "cousins",
   " together.",
   "friends",
   "neighbours"
  ]
 ],
 [
  [
   "I like this book. It has a ",
   "horse",
   " on it.",
   "dog",
   "cat"
  ],
  [
   "It costs ten dollars. I have ",
   "seven",
   ".",
   "six",
   "ten"
  ],
  [
   "The bookseller shows me a cheaper copy on a low ",
   "shelf",
   ".",
   "desk",
   "counter"
  ],
  [
   "Someone has written a name inside the cover in purple ",
   "ink",
   ". I recognise the handwriting.",
   "paint",
   "pencil"
  ],
  [
   "It belonged to my older sister before she moved abroad. I send her a photo, and she replies with a list of other ",
   "stories",
   " she thinks I would enjoy.",
   "songs",
   "games"
  ]
 ],
 [
  [
   "The grass is ",
   "wet",
   ". We need a seat.",
   "dry",
   "green"
  ],
  [
   "There is a bench under a tall ",
   "tree",
   ".",
   "bridge",
   "wall"
  ],
  [
   "We put our sandwiches on a blue ",
   "blanket",
   " and watch the ducks.",
   "towel",
   "plate"
  ],
  [
   "A sudden gust blows my hat into the ",
   "lake",
   ". It floats just beyond my reach.",
   "pool",
   "river"
  ],
  [
   "A man in a rowing boat brings it back with a handful of weeds inside. I thank him and spend the rest of the picnic drying my hat in the ",
   "sun",
   ".",
   "wind",
   "shade"
  ]
 ]
]
const readingQuestions=[
 [
  "What shape is on the cup?",
  "Which drink does the child have with milk?",
  "Where do they sit to count buses?",
  "What helps the child recognise the right cup?",
  "What does the writer now keep in the cup?"
 ],
 [
  "What new green item does the child have?",
  "How many books can the child borrow at once?",
  "Which animals interest the younger brother?",
  "What falls out near the end of the book?",
  "Which group used to organise treasure hunts?"
 ],
 [
  "How does the child describe the red train?",
  "Where is Mum keeping the tickets?",
  "What instrument does their neighbour have?",
  "How does the boy react to the stop in the tunnel?",
  "What can the passengers see when they leave the tunnel?"
 ],
 [
  "Which fruit smells good at the market?",
  "What does the woman invite the child to do?",
  "Who is the bag of fruit for?",
  "Which vehicle do the pears roll under?",
  "What do they make to serve with ice cream?"
 ],
 [
  "What would Ben like to eat?",
  "What food arrives with the menu?",
  "What would help Ben read the small print?",
  "Which dish reminds Ben of childhood?",
  "Where did the chef and Ben both grow up?"
 ],
 [
  "What is wrong with the size of the shirt?",
  "Which colour is available in a smaller size?",
  "What occasion is the gift for?",
  "What part of the shirt is next to the hole?",
  "What design does the writer sew over it?"
 ],
 [
  "What animal is the film about?",
  "Complete the seating detail. They sit in the last ____.",
  "What frightens the animal?",
  "What colour does the screen turn?",
  "What part of the film does a child invent?"
 ],
 [
  "How does the bakery feel inside?",
  "When does the uncle work?",
  "What goes into the round loaf?",
  "What does the dough stick to?",
  "What does the first loaf resemble?"
 ],
 [
  "Who will receive the parcel?",
  "What red item is in the box?",
  "What does the clerk weigh the parcel on?",
  "What information does the cousin help correct?",
  "Where was the photograph taken?"
 ],
 [
  "What does the room have two of?",
  "What can they see from the balcony?",
  "What is the white bird waiting for?",
  "Where do the birds sometimes fly?",
  "What does the bird catch for its young?"
 ],
 [
  "What colour are the flowers?",
  "How many roses can the child afford?",
  "What material protects the flowers?",
  "What holds the roses while Mum is away?",
  "What does the neighbour leave as payment?"
 ],
 [
  "What does the writer say about the shoes?",
  "What time does the class begin?",
  "What does the gym lend the writer?",
  "How does the coach suggest slowing down?",
  "What does the writer use to track improvement?"
 ],
 [
  "What large object is on display?",
  "Which part of the dinosaur was long?",
  "What does the guide let them touch?",
  "How many children fit inside the outline?",
  "Where does the teacher take the class to measure a step?"
 ],
 [
  "Is the bicycle new or old?",
  "What landmark is near the repair shop?",
  "What has punctured the tyre?",
  "What liquid helps reveal the hole?",
  "What does the writer buy for future repairs?"
 ],
 [
  "How does the writer describe the pool?",
  "What yellow item is the friend wearing?",
  "What do the swimmers hold for support?",
  "What does the friend lend the writer?",
  "How does the line of tiles help the writer swim?"
 ],
 [
  "Where does Linh sit?",
  "What does the teacher draw?",
  "How does the class learn the room names?",
  "What must Linh avoid looking at while drawing?",
  "Which word is paired with above in the final sentence?"
 ],
 [
  "How does the weather feel?",
  "Which flavour does the narrator prefer?",
  "What do the children eat with?",
  "What gets stained by chocolate?",
  "What does the writer now carry to deal with spills?"
 ],
 [
  "What is wrong with the flight?",
  "At which gate are they waiting?",
  "What equipment broadcasts their names?",
  "Which object did Dad forget?",
  "Who appears together in the special photograph?"
 ],
 [
  "Which animal is on the cover?",
  "How many dollars does the child have?",
  "Where does the bookseller point out a cheaper copy?",
  "What was used to write the name?",
  "What does the older sister recommend reading next?"
 ],
 [
  "What is the grass like?",
  "What stands over the bench?",
  "What do they put their lunch on?",
  "Where does the wind blow the hat?",
  "What helps dry the hat during the picnic?"
 ]
]
function storyPage(i,m,key){
 i%=100
 const [title,place,goal,first,second,reason,benefit]=contexts[i%20]
 const j=Math.floor(i/20),person=['Mai','Noah','Kim','Lucas','Sam'][j],time=['nine','ten','eleven','two','four'][j]
 const conversations=[
 ['Where are you?','At '+place+'.','What do you want?',cap(first)+', please.'],
 ['Can we meet at '+place+'?','Sure. What time?','At '+time+'. I want to '+goal+'.','Great. See you there.'],
 ['Could I get '+first+'?','Sorry, '+reason+'.','How about '+second+'?','Good choice!'],
 ['Why did you choose '+second+'?','Well, '+reason+'.','Was that the only reason?','No, '+benefit+'.'],
 ['Did you manage to '+goal+'?','Yes, but I had to change my plans.','What happened?','I wanted '+first+', but '+reason+'.','So what did you choose?','I went with '+second+' instead.']]
 const sceneNotes=[
  ['Is there anything to go with my drink?','Try the biscuits by the till.'],
  ['Do I need my library card?','Yes, or you can show the app on your phone.'],
  ['Will I have to change on the way?','No, this service goes straight to York.'],
  ['Can you weigh these for me?','Of course. Would you like a bag?'],
  ['Could we sit outside?','Certainly. The table by the door is free.'],
  ['Can I get a gift receipt?','Sure. It will be inside the bag.'],
  ['Are there two seats together?','Yes, right at the back.'],
  ['Can you wrap that up for me?','Of course. Mind the hot tray.'],
  ['Do I need to write my address on the back?','Yes, just below the flap.'],
  ['Is breakfast included?','Yes, we serve it downstairs from seven.'],
  ['Could you put a card in with the flowers?','Yes. You can write a message here.'],
  ['Do I need any equipment?','Just bring a towel and a water bottle.'],
  ['Can I take photos inside?','Yes, but please turn off the flash.'],
  ['Does the price include a helmet?','Yes. Try this one for size.'],
  ['Where can I leave my shoes?','There are lockers by the showers.'],
  ['Is there a placement test?','Yes, you can take it online.'],
  ['Could I have a small cup?','Of course. Help yourself to a spoon.'],
  ['Where can I buy a ticket?','Use the machine by the exit.'],
  ['Could you take the price tag off?','Sure. Shall I wrap it as well?'],
  ['Can we stay until sunset?','Yes. The gates close at nine.']
 ][i%20]
 if(j===2)conversations[j].push(...sceneNotes)
 if(j===3)conversations[j].push('What did you ask next?',`I asked, “${sceneNotes[0]}”`)
 if(j===4)conversations[j].push('Did you have any other questions?',`I asked, “${sceneNotes[0]}” They said, “${sceneNotes[1]}”`)
 const isRead=key==='read'
 const story=gradedStories[i%20]
 const [left,word,right,...other]=story[j]
 const lines=isRead?story.slice(0,j+1).flatMap(row=>row.slice(0,3).join('').split(/(?<=\.) /)):conversations[j]
 if(m){
  const line=(m-1)%lines.length
  return `<section class="panel"><small>${title} · Chép chính tả ${line+1}/${lines.length}</small>
  ${actions([['Nghe','loopSpeak(currentPlus.target)'],['Nghe chậm','loopSpeak(currentPlus.target,.7)']])}
  ${taskPlus(lines[line],'Đọc theo câu mẫu, rồi nghe lại những từ còn thiếu.')}
  ${actions([['Câu trước',`lab('${key}',${i},${(line+lines.length-1)%lines.length+1})`],['Câu sau',`lab('${key}',${i},${(line+1)%lines.length+1})`],['Xem bài',`lab('${key}',${i})`]])}</section>`
 }
 const q=['What does '+person+' want?','When do they meet?','What is the alternative?','Why did the plan change?','What is the final choice?'][j]
 const answer=[first,time,second,reason,second][j]
 const opts=j===1?[time,'six','eight']:j===3?[reason,contexts[(i+1)%20][5],'the place is closed']:[first,second,'neither option']
 return `<section class="panel"><small>${['Pre-A1','A1','A1+','A2','B1'][j]} · ${title}${isRead?"":" · "+person}</small>${btn("Chép chính tả từng câu",`lab('${key}',${i},1)`)}
 ${!isRead?accentMenu()+actions([['Nghe cả đoạn',`speakScene([...document.querySelectorAll('.dialogLine')].map(x=>x.textContent))`]]):''}
 ${isRead?'<details open id="proofStory"><summary>Đọc bài rồi thu gọn để tự kiểm tra</summary>':''}
 ${lines.map((s,k)=>`<p lang="en" class="storyLine">${isRead?'':k%2?'B · ':'A · '}${s} <button class="link" onclick="loopSpeak(this.parentNode.querySelector('span').textContent)" aria-label="Nghe câu">▶</button><span hidden class="dialogLine">${s}</span></p>`).join('')}
 ${isRead?`</details><h3 lang="en">${readingQuestions[i%20][j]}</h3>${taskPlus(word,'Đối chiếu với câu trong bài “'+left+word+right+'”',[word,...other])}`:`<h3>${j===0&&!isRead?'What does speaker B want?':q}</h3>${taskPlus(answer,'Tìm chi tiết trực tiếp trong bài. '+['want diễn tả điều muốn có.','at + giờ chỉ thời điểm.','instead là thay vào đó.','Phân biệt lý do thay đổi và lợi ích đi kèm.','Lựa chọn cuối khác dự định ban đầu.'][j],opts)}`}</section>`+navPlus(key,i,100)+actions(['Pre-A1','A1','A1+','A2','B1'].map((s,i)=>[s,`lab('${key}',${20*i})`]))
}
let partRun
function partGroups(t){
 return isToe(t)?Array.from({length:7},(_,i)=>'Part '+(i+1)):['Listening · Điền từ','Reading · Điền từ','Reading · T/F/NG','Writing và Speaking','Reading · Trắc nghiệm','Reading · Ghép đoạn',...Array.from({length:4},(_,j)=>'Listening · Part '+(j+1))]
}
function readingType(q){
 if(!q.o.length)return 1
 if(q.o.some(x=>/^not given$/i.test(x)))return 2
 return /which (heading|section|paragraph)/i.test(q.p)?5:4
}
function partPage(t,m){
 t%=tests.length
 const groups=partGroups(t),toe=isToe(t),idx=m%groups.length
 const nav=`<label>Chọn đề <select style="max-width:100%" onchange="lab('parts',+this.value,0)">${tests.map((x,j)=>`<option value="${j}" ${j===t?'selected':''}>${x.name}</option>`).join('')}</select></label>`+actions(groups.map((x,j)=>[x,`lab('parts',${t},${j})`]))
 if(!toe&&idx===3)return nav+actions(['writing','speaking'].flatMap((k,i)=>tests[t].sections[2+i].blocks.map((_,j)=>[(i?'Speaking Part ':'Writing Task ')+(j+1),`studio('${k}',${t},${j})`])))
 const si=toe?Number(idx>=4):Number(idx>0&&idx<6)
 const qs=tests[t].sections[si].blocks.flatMap((b,j)=>b.qs.map(q=>({q,b,j}))).filter(({q,b})=>toe?b.part===idx+1:idx===0|| (idx>=6?b.part===idx-5:readingType(q)===idx))
 if(!qs.length)return nav+'<p>Đề này không có dạng câu đã chọn.</p>'+btn('Luyện với đề 3',`lab('parts',5,${idx})`)
 const key=t+'-'+idx
 const r=learning.parts?.[key]||{n:0,ok:0}
 const offset=r.n%qs.length
 partRun={qs:qs.slice(offset).concat(qs.slice(0,offset)),pos:0,miss:[],t,key,si}
 return nav+heading(groups[idx])+`<p>${qs.length} câu · Đã đúng ${r.ok}/${r.n} lượt</p><div id="partBody">${partQuestion()}</div>`
}
function partQuestion(){
 const {qs,pos,key}=partRun
 const {q,b,j,t=partRun.t,si=partRun.si}=qs[pos]
 const answer=b.hidden?letters[q.o.indexOf(q.a)]:q.a
 const labels=b.hidden?q.o.map((_,i)=>letters[i]):null
 const task=taskPlus(answer,q.e,labels||q.o,false,labels)
 currentPlus.prompt=q.p
 currentPlus.source=b.audio
 currentPlus.pending=qs.slice(pos+1).filter(x=>x.b.audio===b.audio).map(x=>x.q.a)
 const traps=['Đối chiếu người, động tác và vị trí. Đừng chọn chỉ vì nghe đúng tên đồ vật.','Nghe từ hỏi và mục đích. Một câu trả lời gián tiếp vẫn có thể đúng.','Đánh dấu người nói và thông tin được sửa lại.','Phân biệt thông báo hiện tại với việc sắp làm.','Xác định từ loại còn thiếu trước khi dịch.','Đọc câu trước và sau để nhận ra từ nối và đại từ.','Tìm câu chứng minh, kiểm tra ngày giờ và đối tượng.']
 const tip=partRun.placement?'Đọc lại cấu trúc và đối chiếu với lời giải.':isToe(t)?traps[b.part-1]:si===0?'Nghe cả đoạn sửa thông tin, kiểm tra chính tả và số ít hoặc nhiều.':readingType(q)>=4?'Đọc toàn đoạn và loại phương án chỉ lặp từ khóa nhưng sai ý chính.':q.o.length?'False cần bằng chứng trái ngược. Thiếu bằng chứng thì chọn Not Given.':'Chép đúng từ trong bài và kiểm tra giới hạn từ.'
 currentPlus.errorKey=partRun.placement?'entry:'+diagnostic.indexOf(q):['exam',t,si,j,b.qs.indexOf(q)].join(':')
 currentPlus.correct=v=>b.hidden?v===answer:correct(q,v)
 currentPlus.log=ok=>{
  if(!ok&&!partRun.miss.includes(qs[pos]))partRun.miss.push(qs[pos])
  if(!partRun.retry){
  learning.parts??={}
  const log=learning.parts[key]??={ok:0,n:0}
  log.n++;if(ok)log.ok++
  saveLearning()
  }
  el('resultPlus').innerHTML+=(b.hidden?'<p><b>'+answer+'</b> · '+safe(q.a)+'</p>':'')+'<details><summary>Bẫy thường gặp</summary><p>'+tip+'</p></details>'+btn(pos+1===qs.length?'Xem kết quả':'Câu tiếp theo','nextPart()')
  if(si===1&&b.body)addProof(el('resultPlus').closest('section.panel').querySelector('article'),el('resultPlus'),{...q,gap:b.qs.indexOf(q)+1})
 }
 return `<section class="panel"><small>Câu ${pos+1} / ${qs.length}</small>${b.hidden?'<p class="taskHint">Nghe các phương án theo thứ tự. Chọn chữ cái tương ứng, sau đó xem lời thoại để đối chiếu.</p>':''}${stimulus(b,si)}
 ${b.audio?`<audio controls src="audio/${b.scene?'photo-':''}${b.recording||t+'-'+j}.mp3"></audio>${accentMenu()}${link('Nghe theo giọng đã chọn',"speakScene(partRun.qs[partRun.pos].b.audio.split('|'))")}`:''}<p>${safe(q.p)}</p>${task}</section>`
}

function academicPage(n){
 n%=10
 const list=picWords.filter(w=>w.t>=250&&w.t<274)
 return `<p>240 từ và cụm học thuật theo chủ đề. Xem danh sách AWL của Averil Coxhead tại <a href="https://www.wgtn.ac.nz/lals/resources/academicwordlist/awl-headwords" target="_blank" rel="noopener">Victoria University of Wellington</a>.</p>`+
 heading('AWL · Nhóm '+(n+1))+actions(Array.from({length:10},(_,i)=>['Nhóm '+(i+1),"lab('awl',"+i+")"]))+
 actions(wordData.awl.slice(60*n,60*n+60).map((word,i)=>[word,'lookupBox(wordData.awl['+(60*n+i)+'])']))+
 heading('Chuyên đề IELTS')+actions(list.map(w=>[w.en,'lookupBox(picWords['+w.id+'].en)']))
}
function writingPage(){
 const samples=[
 ['5','I think buses should be free. They are good for people. Many students have little money and the bus costs money. If buses are free, more students can use them.','Ý rõ nhưng lặp từ và lập luận còn ngắn. Thêm một tình huống cụ thể.'],
 ['6','Free public transport could help students who live far from school. For example, a family with three children could save money on tickets every week. However, the city would have to find another way to pay drivers, buy new vehicles and keep the existing routes running throughout the year.','Có ví dụ và phản biện. Phát triển thêm cách giải quyết chi phí.'],
 ['7','Removing fares would reduce the cost of education for families on low incomes, particularly in districts where children travel several kilometres to school. Yet a universal subsidy would also benefit commuters who can easily afford a ticket. A discounted student pass might therefore be a better use of limited funds.','Lập luận có điều kiện, đối chiếu hai giải pháp và kết luận hợp lý.'],
 ['8','Whether fare abolition improves access depends less on the price of a ticket than on the service it buys. In a rural district served by a single morning bus, waiving the fare does little for a student whose classes finish after the last return journey. Funding an extra evening service could remove a barrier that a universal subsidy would leave intact.','Phân biệt nguyên nhân và hệ quả qua một tình huống cụ thể. Mức band minh họa chưa được giám khảo xác nhận.']]
 return '<p>Should public transport be free? · Bài mẫu minh họa Task 2, mức tham khảo do ứng dụng tự biên soạn.</p>'+samples.map(([n,s,note],i)=>`<details class="panel"><summary>Band ${n} · Bài tham khảo</summary><article lang="en">${essayParts[i][0]}<br><br>${s}<br><br>${essayParts[i][1]}</article>${note}</details>`).join('')+'<h3>Chọn chủ đề để luyện nói và viết</h3>'+tests.map((t,id)=>isToe(id)?'':`<details class="panel"><summary>${t.name} · ${safe(t.sections[3].blocks[0].qs[0].p.slice(0,85))}</summary>${t.sections.slice(2).map((section,k)=>section.blocks.map((b,n)=>`<p lang="en">${safe(b.qs[0].p)}</p>${btn((k?'Speaking Part ':'Writing Task ')+(n+1),`studio('${k?'speaking':'writing'}',${id},${n})`)}`).join('')).join('')}</details>`).join('')
}

// Practice texts are original illustrations, not externally scored scripts.
const essayParts=[
 [`In many cities, people have to pay every time they travel by bus. Some people say that the government should pay for everyone. I think this is a good idea for some people, but it can also cause problems.`,
 `Another point is that cars are a problem in my city. In the morning there are many cars at the school gate. Parents take their children to school by car. If the bus is free, some parents might let their children go by bus. For example, my neighbours drive their two children to school every morning because four bus tickets a day cost more than the petrol for a short journey. Switching to buses could make the road less busy and the air cleaner.

However, there are some other problems. Buses cost money to buy and repair. If more people use them, there may not be enough seats. In my town the bus is already full in the morning. Sometimes I wait for the next bus and then I am late for my class. A free ticket will not help me if I cannot get on the bus.

In conclusion, free buses could help many families, especially families with children. I think the city should first buy more buses. Then it can make the tickets free for students and see if this is a good idea for other people too.`],
 [`Some local authorities are considering making public transport free for all passengers. Although this could reduce the cost of living, I think that cities should offer free travel to certain groups and keep charging other passengers.`,
 `Another advantage is that people might leave their cars at home. If their journey to work costs nothing, some drivers will choose the bus instead of paying for fuel and parking. This might reduce traffic near large offices, particularly in cities where parking is expensive. On the other hand, people will continue to drive if the bus takes much longer than the car.

There is also the question of how to pay for the service. A city that loses ticket income might have to spend less on other services or raise local taxes. In addition, a free service could become crowded, so more buses would be needed. In my opinion, it is better to spend some of the money on improving the timetable. For instance, an evening bus would help people who finish work late and currently have to pay for a taxi.

To conclude, I would support free travel for students and people on low incomes. Other passengers should pay a reasonable fare so that the city can continue to run a reliable service.`],
 [`Making buses and trains free is often presented as a way to reduce both inequality and congestion. While I support removing financial barriers to essential journeys, I doubt that abolishing fares for every passenger is the most effective way to achieve either aim.`,
 `The environmental case is less clear. A commuter who spends an hour driving to work may well prefer a free train if the journey takes half the time. But someone who can walk to the office in ten minutes might also start taking the bus. The first change removes a car from the road, whereas the second increases demand without reducing traffic. Passenger numbers alone would therefore be a poor measure of success.

Rather than replacing all fare revenue with taxation, local authorities could fund more frequent services on routes where commuters currently have little choice but to drive. They could also cap monthly fares so that workers with irregular schedules benefit from the same discounts as regular commuters. These measures would address both the cost and the convenience of public transport.

In short, free travel is justified where fares prevent people from reaching schools or workplaces. Elsewhere, I would give priority to reliable connections and judge the policy by the number of car journeys it replaces.`],
 [`Abolishing fares is an appealingly simple response to two distinct problems. Some households cannot afford the journeys they need to make, while many motorists see little reason to switch to public transport. I would subsidise the former directly and invest in better services for the latter.`,
 `In dense urban areas, the calculation is different. A bus network that already runs frequently may attract drivers if fares fall, particularly where parking is scarce. Yet the first passengers to respond may be pedestrians making short trips. Counting every additional boarding as a car journey avoided would exaggerate the environmental benefit and could conceal a deterioration in the service experienced by existing passengers.

A more useful experiment would combine an income-based fare cap with extra departures on routes where surveys identify long waits as the main reason for driving. The city could compare changes in traffic volumes, missed appointments and passenger waiting times with those on similar routes that retained their original schedules. Such evidence would help distinguish the effects of price from those of reliability.

I would therefore reserve free travel for people whose access to essential services is constrained by cost. For everyone else, a dependable journey at a modest price is likely to be worth more than a free journey that cannot be made when needed.`]
]
const examThemes=`ways of studying|In class|Online|With a tutor|Should universities replace lectures with recorded lessons?|So sánh khả năng xem lại bài với cơ hội đặt câu hỏi trực tiếp.|learning|a teacher who changed how you study|How should schools measure progress?
places to exercise|Gym|Park|Home|Should employers pay for sports facilities for their staff?|Cân nhắc chi phí cho doanh nghiệp nhỏ và khả năng tham gia của người làm ca.|exercise|a physical activity you enjoyed|How can cities encourage residents to exercise?
sources of news|Newspapers|Social media|Television|Should schools teach students how to assess the reliability of online news?|Phân biệt kiểm tra nguồn và kiểm soát quan điểm. Cho ví dụ về một tiêu đề gây hiểu nhầm.|news|a news story you remember|Who should be responsible for correcting false information?
holiday accommodation|Hotel|Rented apartment|Campsite|Should popular destinations limit the number of tourists each year?|Đối chiếu thu nhập địa phương với sức chứa của hạ tầng. Xem xét giới hạn theo mùa.|holidays|a place you would visit again|What can tourism do to protect local culture?
ways of buying food|Supermarket|Online|Local market|Should governments subsidise locally grown food?|So sánh thu nhập của nông dân, giá bán và sự phụ thuộc vào thời tiết.|food|a meal you shared with someone|How are shopping habits changing the way food is produced?
work arrangements|Office|Hybrid|Home|Should all employees have the right to request flexible working hours?|Tách quyền đề nghị khỏi nghĩa vụ chấp thuận. So sánh công việc văn phòng với dịch vụ trực tiếp.|work|a useful skill you learned from someone|How might automation affect training at work?
leisure activities|Watching TV|Gaming|Reading|Should parents set strict limits on the time teenagers spend playing video games?|Phân biệt giải trí, tương tác xã hội và ảnh hưởng lên giấc ngủ. Nêu ngoại lệ.|free time|an activity that helps you relax|Why do some hobbies become popular very quickly?
types of housing|Detached house|Apartment|Shared house|Should cities build taller apartment buildings rather than expand into rural areas?|Cân nhắc diện tích đất, giao thông và chất lượng không gian sống. Nêu điều kiện để xây cao hiệu quả.|housing|a home where you felt comfortable|How might housing needs change as people age?`.split('\n').map(x=>x.split('|'))
function newPrompts(sections,n){
 const [theme,a,b,c,p,h,topic,cue,discussion]=examThemes[n]
 const [x,y,overview]=[
  [[68,47,29],[7,26,53],'Học trực tuyến vượt học tại lớp vào năm cuối.'],
  [[32,44,38],[42,30,26],'Phòng tập đạt đỉnh ở giữa kỳ. Tỷ lệ tập ở nhà tăng mạnh sau 2015.'],
  [[55,30,10],[5,23,43],'Báo giấy giảm liên tục. Truyền hình đứng đầu trong hai năm sau.'],
  [[45,43,46],[20,35,41],'Khách sạn vẫn dẫn đầu, trong khi tỷ lệ cắm trại giảm.'],
  [[50,60,45],[5,15,30],'Siêu thị đạt đỉnh năm 2015. Chợ giữ nguyên tỷ lệ từ 2015 đến 2025.'],
  [[78,66,35],[12,19,45],'Làm việc kết hợp vượt văn phòng vào năm cuối.'],
  [[48,40,30],[15,32,30],'Hai hoạt động đầu bằng nhau vào năm cuối, đọc sách dẫn đầu.'],
  [[34,30,28],[38,48,54],'Căn hộ tăng đều và chiếm hơn một nửa vào năm cuối.']
 ][n]
 const table=[x,y,x.map((v,i)=>100-v-y[i])]
 sections[2].blocks[0].body=['Preferred option (%)|2005|2015|2025',...[a,b,c].map((name,i)=>[name,...table[i]].join('|'))].join('\n')
 sections[2].blocks[0].qs=[{p:'The table compares preferences for '+theme+' among adults surveyed in '+venues[n]+'. Summarise the main features and make relevant comparisons.',e:overview+' So sánh tỷ lệ đầu kỳ và cuối kỳ. '+[a,b,c].map((name,i)=>name+' '+table[i][0]+'% → '+table[i][2]+'%').join(', ')+'.',min:150,o:[]}]
 sections[2].blocks[1].qs=[{p:p+' Give reasons for your answer and include relevant examples from your knowledge or experience.',e:h+' Nêu lập trường, giải thích mối liên hệ giữa ví dụ và luận điểm rồi quay lại câu hỏi trong kết luận.',min:250,o:[]}]
 const prompts=[
  ['Let’s talk about '+topic+'. What role does it play in your daily life? What do your friends think about it? Has your attitude changed since childhood?','Nêu thói quen hiện tại, một ví dụ và điểm khác với trước đây.'],
  ['Describe '+cue+'. Say when it was, who was involved, what happened and why it mattered to you.','Ghi nhanh bốn từ khóa. Kể theo trình tự thời gian và dành phần cuối giải thích ý nghĩa.'],
  [discussion+' What changes have you noticed locally? Would your answer be different in other countries? Why?','Đưa nhận định chung, dẫn chứng tại địa phương và so sánh với một hoàn cảnh khác.']]
 prompts.forEach(([p,e],k)=>sections[3].blocks[k].qs=[{p,e,o:[]}])
}
const businessSets=`warehouse|inspect|the incoming goods|warehouse supervisor|delivery|delivery driver
hotel|prepare|the guest rooms|hotel manager|booking|receptionist
factory|test|the new equipment|production manager|shipment|technician
office|review|the expense reports|finance director|payment|accountant
store|update|the price tags|store manager|sale|sales assistant
clinic|confirm|the appointments|clinic director|appointment|nurse
restaurant|check|the reservations|restaurant owner|reservation|host
airport|scan|the boarding passes|gate supervisor|departure|gate agent`.split('\n').map(s=>s.split('|'))
const workplacePrompts=lines(`Before signing the receipt, drivers must ___ each crate for damage.|A notice by the loading bay asks us ___ the marked route.|Call dispatch ___ a seal is broken.|The supplier sent the missing customs forms ___ email.|The night shift needs three additional ___ to handle holiday orders.|The supervisor explained the new stacking limits ___.|Neither the driver nor the loaders ___ hurt when the ramp collapsed yesterday.|The inspector ___ spotted the leak stopped the unloading process.|Leave the pallet on the truck ___ a bay becomes available.|The first container from Busan is due ___ Monday morning.
Housekeeping must ___ a room for a guest arriving at dawn.|Several guests asked us ___ up on their missing luggage.|Dial zero ___ you need an extra blanket.|Would you prefer to receive your receipt ___ email?|During festival week the hotel takes on three additional ___.|At check-in, the clerk explained the late checkout policy ___.|Neither the bride nor her guests ___ charged for parking yesterday.|Visitors ___ book directly get breakfast at no extra cost.|We can store your bags ___ your train leaves.|The rooftop pool closes for repairs ___ Friday morning.
Operators must ___ the emergency brake at the start of each shift.|The safety officer asked us ___ the yellow line to the exit.|Press the red button ___ the belt jams.|Head office circulated the recall notice ___ email.|With a second assembly line opening, we need three additional ___.|The engineer explained the cause of the vibration ___.|Neither the motor nor its bearings ___ damaged in yesterday's test.|Anyone ___ enters the cutting room must wear goggles.|Keep the guard in place ___ the blade stops spinning.|A crew will install the replacement motor ___ Tuesday morning.
Before we reimburse you, we must ___ your receipts.|The auditors asked us ___ the new travel policy.|Attach a bank statement ___ you paid by wire transfer.|I normally submit my mileage log ___ email.|The payroll team added three additional ___ to the benefits plan.|Our accountant explained the discrepancy ___.|Neither the director nor the partners ___ in the office yesterday.|Staff members ___ travel frequently may request a corporate card.|Keep your receipts ___ the refund appears on your statement.|The budget committee meets ___ Wednesday morning.
Cashiers must ___ the display whenever a price changes.|The floor manager asked us ___ customers' instructions for gift wrapping.|Bring your receipt ___ you plan to exchange a sale item.|Shoppers can now receive discount codes ___ email.|Each outlet will recruit three additional ___ for the holiday rush.|The cashier explained the return policy ___.|Neither the sign nor the banners ___ visible from the road yesterday.|The assistant ___ helped me find a suit also arranged alterations.|Please keep the doors locked ___ the cash drawers are ready.|The winter clearance sale starts ___ Saturday morning.
Patients must ___ their appointments at least a day in advance.|My dentist asked me ___ a softer brushing technique.|Tell the nurse ___ you feel dizzy after the injection.|You can request a copy of the referral ___ email.|The clinic trained three additional ___ to use the booking system.|The nurse explained the preparation steps ___.|Neither the surgeon nor the interns ___ scheduled to work yesterday.|A patient ___ needs an interpreter should notify reception.|Stay seated ___ the nurse calls your name.|The mobile clinic visits our neighborhood ___ Thursday morning.
Servers must ___ each order for allergy warnings.|The chef asked us ___ the recipe exactly.|Let us know ___ anyone in your party needs a high chair.|Our fish supplier sends a daily price list ___ email.|The owner brought in three additional ___ for the wedding banquet.|The host explained the seating arrangements ___.|Neither the oven nor the grills ___ working yesterday.|Diners ___ order the tasting menu can watch the chef at work.|Let the bread cool ___ the crust feels firm.|Our first cooking class takes place ___ Sunday morning.
Gate agents must ___ each boarding pass separately.|An airport official asked us ___ the signs for connecting flights.|See a gate agent ___ your seat number is missing.|Passengers were notified of the gate change ___ email.|The airline assigned three additional ___ to the transfer desk.|The pilot explained the reason for the delay ___.|Neither the captain nor the flight attendants ___ on duty yesterday.|Travelers ___ have already checked in can go straight to security.|Remain behind the line ___ your boarding group is called.|The new nonstop service begins ___ Monday morning.`)
function businessQuestions(s,n){
 const v=businessSets[n][1]
 const stem=v.endsWith('e')?v.slice(0,-1):v==='scan'?'scann':v
 const grammar=[
 [`${v}/${v}s/${stem}ing/${stem}ed`,'Sau must dùng động từ nguyên mẫu.'],
 ['to follow/followed/follows/following','Ask someone to do something là yêu cầu ai làm gì.'],
 ['if/despite/during/unless','If diễn tả điều kiện để thực hiện hành động. Unless đảo nghĩa thành trừ khi.'],
 ['by/from/on/during','By email là qua thư điện tử.'],
 ['employees/employ/employed/employing','Sau three additional cần danh từ đếm được số nhiều.'],
 ['clearly/clear/clarity/clearing','Trạng từ bổ nghĩa cho động từ explained.'],
 ['were/was/is/has','Với neither…nor, chia theo danh từ số nhiều gần nhất. Yesterday yêu cầu quá khứ.'],
 ['who/whose/whom/where','Đại từ quan hệ làm chủ ngữ chỉ người dùng who.'],
 ['until/during/despite/within','Until đi với mệnh đề để nêu mốc kết thúc việc chờ.'],
 ['on/in/at/for','Dùng on trước buổi gắn với một ngày cụ thể.']]
 grammar.forEach(([o,e],j)=>{
  const p=workplacePrompts[n][j]
  const q=Q(p,o,e+' Câu hoàn chỉnh — '+p.replace('___',o.split('/')[0]))
  s.blocks[j]={...s.blocks[j],qs:[q]}
 })
}

buildForms()

function repeatSingle(){
 currentPlus.resetDraft?.()
 const box=el('answerPlus')
 currentPlus.done=false
 box.hidden=false
 el('resultPlus').replaceChildren()
 if(el('typedPlus')){
  el('typedPlus').value=''
  el('typedPlus').focus()
  if(currentPlus.errorKey?.startsWith('sentences:'))box.parentElement.querySelectorAll('.filters button').forEach(b=>b.disabled=false)
 }
}
function beginRemediation(items,backAction){
 if(!items.length)return
 partRun={qs:items,pos:0,miss:[],retry:true,backAction,placement:backAction==='placement()'}
 render('<h3>Ôn câu sai</h3><small>Lượt ôn không thay đổi điểm gốc.</small><div id="partBody">'+partQuestion()+'</div>'+link('Quay lại kết quả',backAction))
}
function repeatParts(){
 const r=partRun
 partRun={...r,qs:r.miss,pos:0,miss:[],retry:true}
 showPartStep()
}
function showPartStep(){
 const root=el('partBody')
 root.innerHTML=partQuestion()
 root.scrollIntoView({block:'start'})
}
function nextPart(){
 stopPlayback()
 const r=partRun
 if(++r.pos<r.qs.length)return showPartStep()
 const root=el('partBody')
 root.innerHTML='<h3>Đúng '+(r.qs.length-r.miss.length)+'/'+r.qs.length+' câu</h3>'+resultMarks(r.qs,r.miss)+
 (r.miss.length?btn('Làm lại câu sai ('+r.miss.length+')','repeatParts()'):'<p class="answerRight">✓ Không còn câu sai.</p>')
 const groups=new Map()
 for(const {b,q,si=r.si} of r.qs){
  if(si!==1||!b.body)continue
  if(!groups.has(b))groups.set(b,[])
  groups.get(b).push({...q,gap:b.qs.indexOf(q)+1})
 }
 for(const [b,questions] of groups)readingRecap(root,b.body,questions)
 root.scrollIntoView({block:'start'})
}

// Exact sentence keys keep translations aligned when options are shuffled.
const partFiveVietnamese={
 "Sales rose because demand increased.": "Doanh số tăng vì nhu cầu tăng.",
 "We sent the invoice yesterday.": "Chúng tôi đã gửi hóa đơn hôm qua.",
 "The fees collected by staff were recorded.": "Các khoản phí nhân viên thu đã được ghi nhận.",
 "Avoid using personal devices.": "Tránh sử dụng thiết bị cá nhân.",
 "By the time we arrived, the sale had ended.": "Khi chúng tôi đến thì đợt giảm giá đã kết thúc.",
 "Right now the clerk is checking tickets.": "Lúc này nhân viên đang kiểm tra vé.",
 "If we had more space, we would expand.": "Nếu có thêm mặt bằng, chúng tôi sẽ mở rộng kinh doanh.",
 "If the order had been ready, we would have shipped it.": "Nếu đơn hàng đã sẵn sàng thì chúng tôi đã gửi đi rồi.",
 "Visitors must bring a badge.": "Khách phải mang theo thẻ.",
 "We agreed to extend the deadline.": "Chúng tôi đã đồng ý gia hạn.",
 "If demand increases next month, we will hire staff.": "Nếu tháng tới nhu cầu tăng, chúng tôi sẽ tuyển thêm người.",
 "The sale begins on Monday.": "Đợt giảm giá bắt đầu vào thứ Hai.",
 "The clerk who called is here.": "Nhân viên đã gọi điện đang ở đây.",
 "Each of the branches has a manager.": "Mỗi chi nhánh đều có một quản lý.",
 "Our van, which is new, needs repairs.": "Chiếc xe tải nhỏ của chúng tôi tuy mới nhưng đã cần sửa.",
 "The branch opens at nine daily.": "Chi nhánh mở cửa lúc chín giờ hằng ngày.",
 "Guests may help themselves to tea.": "Quý khách có thể tự rót trà.",
 "Read the contract carefully before signing.": "Hãy đọc kỹ hợp đồng trước khi ký.",
 "We have worked here since 2020.": "Chúng tôi làm việc ở đây từ năm 2020 đến nay.",
 "Rarely does this printer fail.": "Máy in này hiếm khi trục trặc.",
 "The plan was approved by the board yesterday.": "Hội đồng đã phê duyệt kế hoạch hôm qua.",
 "How much information is required?": "Cần cung cấp bao nhiêu thông tin?",
 "We need an experienced assistant.": "Chúng tôi cần một trợ lý có kinh nghiệm.",
 "The greater the risk, the higher the premium.": "Rủi ro càng lớn thì phí bảo hiểm càng cao.",
 "We received fewer orders than expected.": "Chúng tôi nhận được ít đơn hàng hơn dự kiến.",
 "Despite the delay, we met the target.": "Dù bị chậm trễ, chúng tôi vẫn đạt mục tiêu.",
 "This scanner is faster than ours.": "Máy quét này nhanh hơn máy của chúng tôi.",
 "There are several vacancies now.": "Hiện có vài vị trí đang tuyển.",
 "Please submit the form by noon tomorrow at the latest.": "Vui lòng nộp mẫu đơn chậm nhất vào trưa mai.",
 "Guests should lock their rooms.": "Khách nên khóa cửa phòng mình.",
 "The annual report is available upon request.": "Báo cáo thường niên được cung cấp theo yêu cầu.",
 "The committee has yet to find a suitable venue.": "Ủy ban vẫn chưa tìm được địa điểm phù hợp.",
 "The new line has been exceptionally well received.": "Dòng sản phẩm mới được đón nhận đặc biệt nồng nhiệt.",
 "The supplier will replace the goods at no additional cost.": "Nhà cung cấp sẽ đổi hàng mà không tính thêm phí.",
 "Access is restricted to staff whose badges have been activated.": "Chỉ nhân viên có thẻ đã kích hoạt mới được vào.",
 "Neither of the two designs meets our safety requirements.": "Cả hai thiết kế đều không đáp ứng yêu cầu an toàn của chúng tôi.",
 "Please keep a copy for future reference.": "Vui lòng giữ một bản để tham khảo sau này.",
 "We cannot proceed until the permit is issued.": "Chúng ta phải đợi đến khi được cấp phép mới có thể tiếp tục.",
 "The shipment arrived two days ahead of schedule.": "Lô hàng đến sớm hai ngày so với kế hoạch.",
 "The manager had the equipment tested by a specialist.": "Quản lý đã nhờ chuyên gia kiểm tra thiết bị.",
 "Please contact the technician directly if the fault recurs.": "Nếu lỗi tái diễn, vui lòng liên hệ trực tiếp với kỹ thuật viên.",
 "The factory operates around the clock including weekends.": "Nhà máy hoạt động suốt ngày đêm, kể cả cuối tuần.",
 "The consultant gave us a detailed estimate of the costs.": "Chuyên gia tư vấn đã cung cấp cho chúng tôi bản dự toán chi phí chi tiết.",
 "Only after payment is received will the order be released.": "Chỉ sau khi nhận được tiền, bên bán mới xuất hàng.",
 "Demand exceeded expectations, so we hired extra staff.": "Nhu cầu vượt dự kiến nên chúng tôi đã tuyển thêm nhân viên.",
 "Customers are entitled to a full refund.": "Khách hàng có quyền được hoàn tiền toàn bộ.",
 "The board voted in favour of the revised proposal.": "Hội đồng đã bỏ phiếu ủng hộ đề xuất sửa đổi.",
 "The conference room is large enough to accommodate sixty guests.": "Phòng hội nghị đủ rộng cho sáu mươi khách.",
 "Mr Lee is responsible for preparing the weekly rota.": "Ông Lee phụ trách lập lịch trực hằng tuần.",
 "The museum attracts visitors from around the world.": "Bảo tàng thu hút du khách từ khắp thế giới.",
 "The printer is out of order. Meanwhile, use the one upstairs.": "Máy in bị hỏng. Trong lúc chờ sửa, hãy dùng máy ở tầng trên.",
 "The sales team reached its target ahead of time.": "Đội bán hàng đạt chỉ tiêu trước thời hạn.",
 "We will notify you as soon as the parcel arrives.": "Chúng tôi sẽ báo cho bạn ngay khi bưu kiện đến.",
 "The two departments work closely with each other.": "Hai phòng ban phối hợp chặt chẽ với nhau.",
 "A deposit is required to secure your reservation.": "Bạn cần đặt cọc để giữ chỗ.",
 "Applicants must be familiar with spreadsheet software.": "Ứng viên phải biết sử dụng phần mềm bảng tính.",
 "Not only the clerks but also the director is attending.": "Không chỉ các nhân viên mà cả giám đốc cũng sẽ tham dự.",
 "The hotel offers a shuttle service between the airport and downtown.": "Khách sạn có xe đưa đón giữa sân bay và trung tâm thành phố.",
 "The sooner we receive the files, the earlier we can begin.": "Chúng tôi nhận được các tệp càng sớm thì càng có thể bắt đầu sớm.",
 "The lease may be renewed for a further twelve months.": "Hợp đồng thuê có thể được gia hạn thêm mười hai tháng.",
 "Before signing the receipt, drivers must inspect each crate for damage.": "Trước khi ký nhận, tài xế phải kiểm tra xem từng thùng có bị hỏng không.",
 "Dispatch has already printed all 400 labels.": "Bộ phận điều vận đã in đủ 400 nhãn.",
 "Bay four has been closed since January.": "Cửa xuất nhập hàng số bốn đã đóng từ tháng Một.",
 "The first container from Busan is due on Monday morning.": "Container đầu tiên từ Busan dự kiến đến vào sáng thứ Hai.",
 "Leave a gap between pallets so that air can circulate.": "Chừa khoảng trống giữa các pallet để không khí lưu thông.",
 "The supervisor explained the new stacking limits clearly.": "Giám sát viên đã giải thích rõ các giới hạn mới về xếp chồng hàng.",
 "For a replacement manifest, contact the dispatch desk.": "Để xin cấp lại bản kê hàng, hãy liên hệ quầy điều vận.",
 "A notice by the loading bay asks us to follow the marked route.": "Thông báo cạnh khu bốc hàng yêu cầu chúng tôi đi theo lối đã đánh dấu.",
 "We plan to hire a driver with a forklift license.": "Chúng tôi dự định tuyển một tài xế có bằng lái xe nâng.",
 "Can a shift leader approve overtime?": "Trưởng ca có quyền duyệt làm thêm giờ không?",
 "Who is responsible for checking the seals on refrigerated trucks?": "Ai phụ trách kiểm tra niêm phong trên xe tải lạnh?",
 "The last crate was weighed yesterday.": "Thùng hàng cuối cùng đã được cân hôm qua.",
 "Neither the driver nor the loaders were hurt when the ramp collapsed yesterday.": "Khi cầu dẫn bị sập hôm qua, cả tài xế lẫn nhân viên bốc hàng đều không bị thương.",
 "Our last shipment left two hours ago.": "Lô hàng gần nhất của chúng tôi đã xuất phát cách đây hai giờ.",
 "Call dispatch if a seal is broken.": "Hãy gọi bộ phận điều vận nếu niêm phong bị rách.",
 "Send the damaged cartons back to us.": "Hãy gửi trả chúng tôi những thùng giấy bị hỏng.",
 "The next truck is due in an hour.": "Xe tải tiếp theo dự kiến sẽ đến sau một giờ nữa.",
 "We need a larger pallet than this one for the motor.": "Chúng tôi cần một pallet lớn hơn cái này để đặt động cơ.",
 "Are you interested in learning how to drive a forklift?": "Bạn có muốn học lái xe nâng không?",
 "The inspector who spotted the leak stopped the unloading process.": "Thanh tra viên phát hiện chỗ rò rỉ đã cho dừng việc dỡ hàng.",
 "The warehouse has doubled its storage capacity.": "Kho đã tăng gấp đôi sức chứa.",
 "The supplier sent the missing customs forms by email.": "Nhà cung cấp đã gửi các biểu mẫu hải quan còn thiếu qua email.",
 "The loading bay stayed dry despite the heavy rain.": "Khu bốc hàng vẫn khô ráo dù mưa lớn.",
 "Check the collection times on our website.": "Hãy kiểm tra giờ lấy hàng trên trang web của chúng tôi.",
 "Please clear aisle six by the end of the shift.": "Vui lòng dọn trống lối đi số sáu trước khi hết ca.",
 "Attach a short description of the damage to your claim.": "Hãy đính kèm mô tả ngắn về thiệt hại vào đơn yêu cầu bồi thường.",
 "Leave the pallet on the truck until a bay becomes available.": "Cứ để pallet trên xe cho đến khi có chỗ dỡ hàng.",
 "The reversing alarm must sound loudly enough to alert pedestrians.": "Còi báo lùi phải đủ to để cảnh báo người đi bộ.",
 "The night shift needs three additional employees to handle holiday orders.": "Ca đêm cần thêm ba nhân viên để xử lý đơn hàng dịp lễ.",
 "Only half the trucks arrived on time last week.": "Tuần trước chỉ một nửa số xe tải đến đúng giờ.",
 "Visitors who book directly get breakfast at no extra cost.": "Khách đặt phòng trực tiếp được ăn sáng miễn phí.",
 "The hotel offers free parking to its guests.": "Khách sạn cung cấp chỗ đỗ xe miễn phí cho khách lưu trú.",
 "Would you prefer to receive your receipt by email?": "Quý khách có muốn nhận biên lai qua email hơn không?",
 "Every room was booked despite the rail strike.": "Dù có đình công ngành đường sắt, mọi phòng đều đã được đặt.",
 "Photos of each suite appear on our website.": "Trang web của chúng tôi có ảnh từng phòng hạng sang.",
 "Guests must settle their bills by noon on departure day.": "Khách phải thanh toán chậm nhất vào buổi trưa ngày trả phòng.",
 "Could you give me a description of your lost bag?": "Bạn có thể mô tả chiếc túi bị mất cho tôi không?",
 "We can store your bags until your train leaves.": "Chúng tôi có thể giữ hành lý cho bạn đến khi tàu khởi hành.",
 "A guest in the hallway was talking loudly enough to wake us.": "Một vị khách ngoài hành lang nói to đến mức khiến chúng tôi thức giấc.",
 "During festival week the hotel takes on three additional employees.": "Trong tuần lễ hội, khách sạn thuê thêm ba nhân viên.",
 "The shuttle rarely leaves on time in winter.": "Vào mùa đông, xe đưa đón hiếm khi khởi hành đúng giờ.",
 "Housekeeping must prepare a room for a guest arriving at dawn.": "Bộ phận buồng phòng phải chuẩn bị phòng cho khách đến lúc bình minh.",
 "Someone has already claimed the blue suitcase.": "Đã có người đến nhận chiếc vali màu xanh dương.",
 "The spa has been open daily since April.": "Từ tháng Tư đến nay, spa mở cửa hằng ngày.",
 "The rooftop pool closes for repairs on Friday morning.": "Hồ bơi trên sân thượng sẽ đóng để sửa chữa vào sáng thứ Sáu.",
 "Hang this card outside so that housekeeping knows you need towels.": "Hãy treo thẻ này bên ngoài để nhân viên buồng phòng biết bạn cần khăn.",
 "At check-in, the clerk explained the late checkout policy clearly.": "Khi khách nhận phòng, nhân viên đã giải thích rõ chính sách trả phòng muộn.",
 "For help with theater tickets, contact the concierge.": "Nếu cần hỗ trợ mua vé xem kịch, hãy liên hệ nhân viên hỗ trợ khách.",
 "Several guests asked us to follow up on their missing luggage.": "Vài vị khách đề nghị chúng tôi tiếp tục theo dõi việc tìm hành lý thất lạc của họ.",
 "Does the hotel plan to hire a full-time pianist?": "Khách sạn có dự định tuyển nghệ sĩ piano toàn thời gian không?",
 "Only the duty manager can approve a late checkout.": "Chỉ quản lý trực ca mới có thể duyệt yêu cầu trả phòng muộn.",
 "Reception is responsible for arranging airport transfers.": "Lễ tân phụ trách sắp xếp xe đưa đón sân bay.",
 "A wallet was found beside the pool yesterday.": "Hôm qua có người tìm thấy một chiếc ví cạnh hồ bơi.",
 "Neither the bride nor her guests were charged for parking yesterday.": "Hôm qua cả cô dâu lẫn khách mời của cô đều không bị tính phí đỗ xe.",
 "The honeymoon suite was renovated six months ago.": "Phòng trăng mật được cải tạo cách đây sáu tháng.",
 "Dial zero if you need an extra blanket.": "Nếu cần thêm chăn, hãy bấm số không.",
 "A guest mailed the missing room key to us.": "Một vị khách đã gửi trả chìa khóa phòng thất lạc cho chúng tôi qua bưu điện.",
 "Your taxi will be here in an hour.": "Taxi của bạn sẽ đến đây sau một giờ nữa.",
 "Is the corner suite larger than the garden suite?": "Phòng hạng sang ở góc có rộng hơn phòng hạng sang hướng vườn không?",
 "Our receptionists are interested in learning basic sign language.": "Các nhân viên lễ tân của chúng tôi muốn học ngôn ngữ ký hiệu cơ bản.",
 "The plant plans to hire six apprentices in June.": "Nhà máy dự định tuyển sáu người học việc vào tháng Sáu.",
 "Can the engineer approve this design without further testing?": "Kỹ sư có thể duyệt thiết kế này mà không cần thử nghiệm thêm không?",
 "Every operator is responsible for cleaning one machine.": "Mỗi công nhân vận hành chịu trách nhiệm vệ sinh một máy.",
 "Line three was shut down for repairs yesterday.": "Dây chuyền số ba đã ngừng hoạt động để sửa chữa hôm qua.",
 "Neither the motor nor its bearings were damaged in yesterday's test.": "Cả động cơ lẫn các vòng bi đều không bị hỏng trong lần thử hôm qua.",
 "This belt was installed just three weeks ago.": "Dây đai này mới được lắp cách đây ba tuần.",
 "Press the red button if the belt jams.": "Nhấn nút đỏ nếu dây đai bị kẹt.",
 "The testing laboratory returned the samples to us.": "Phòng thử nghiệm đã trả lại mẫu cho chúng tôi.",
 "The paint will dry in an hour.": "Sơn sẽ khô sau một giờ nữa.",
 "The replacement gear is slightly larger than the original.": "Bánh răng thay thế lớn hơn bánh răng ban đầu một chút.",
 "Two interns expressed interest in learning to weld.": "Hai thực tập sinh bày tỏ mong muốn học hàn.",
 "Anyone who enters the cutting room must wear goggles.": "Bất cứ ai vào phòng cắt đều phải đeo kính bảo hộ.",
 "Each machine has its own serial number.": "Mỗi máy có số sê-ri riêng.",
 "Head office circulated the recall notice by email.": "Trụ sở chính đã gửi thông báo thu hồi sản phẩm qua email.",
 "Production continued despite a shortage of steel.": "Việc sản xuất vẫn tiếp tục dù thiếu thép.",
 "Download the latest assembly guide from our website.": "Hãy tải hướng dẫn lắp ráp mới nhất từ trang web của chúng tôi.",
 "Finish the pressure test by the end of the day.": "Hãy hoàn tất việc thử áp suất trước khi hết ngày.",
 "The manual includes a description of each switch.": "Sổ tay có phần mô tả từng công tắc.",
 "Keep the guard in place until the blade stops spinning.": "Giữ nguyên tấm chắn đến khi lưỡi dao ngừng quay.",
 "The siren rang loudly enough to be heard outside.": "Còi hú to đến mức bên ngoài cũng nghe thấy.",
 "With a second assembly line opening, we need three additional employees.": "Vì sắp đưa dây chuyền lắp ráp thứ hai vào hoạt động, chúng tôi cần thêm ba nhân viên.",
 "Did the spare parts arrive on time?": "Phụ tùng có đến đúng giờ không?",
 "Operators must test the emergency brake at the start of each shift.": "Công nhân vận hành phải kiểm tra phanh khẩn cấp vào đầu mỗi ca.",
 "The supplier has already shipped the missing bolts.": "Nhà cung cấp đã gửi số bu lông còn thiếu.",
 "We have used recycled aluminum since 2019.": "Chúng tôi sử dụng nhôm tái chế từ năm 2019 đến nay.",
 "A crew will install the replacement motor on Tuesday morning.": "Một đội thợ sẽ lắp động cơ thay thế vào sáng thứ Ba.",
 "Mark every batch so that we can trace faulty parts.": "Đánh dấu từng lô để chúng ta có thể truy xuất nguồn gốc các linh kiện lỗi.",
 "The engineer explained the cause of the vibration clearly.": "Kỹ sư đã giải thích rõ nguyên nhân gây rung.",
 "To order protective glasses, contact the safety office.": "Để đặt kính bảo hộ, hãy liên hệ phòng an toàn lao động.",
 "The safety officer asked us to follow the yellow line to the exit.": "Cán bộ an toàn yêu cầu chúng tôi đi theo vạch vàng đến lối ra.",
 "Please speak loudly enough for colleagues in the back row to hear.": "Vui lòng nói đủ to để đồng nghiệp ở hàng ghế cuối nghe được.",
 "The payroll team added three additional employees to the benefits plan.": "Bộ phận tiền lương đã bổ sung ba nhân viên vào chương trình phúc lợi.",
 "Paying suppliers on time helps maintain good relationships.": "Thanh toán đúng hạn cho nhà cung cấp giúp duy trì quan hệ tốt.",
 "Before we reimburse you, we must review your receipts.": "Trước khi hoàn tiền cho bạn, chúng tôi phải kiểm tra biên lai.",
 "The client has already paid the deposit.": "Khách hàng đã thanh toán tiền đặt cọc.",
 "Our rent has remained unchanged since June.": "Tiền thuê của chúng tôi vẫn giữ nguyên từ tháng Sáu.",
 "The budget committee meets on Wednesday morning.": "Ủy ban ngân sách họp vào sáng thứ Tư.",
 "Number the receipts so that I can match them to the entries.": "Hãy đánh số biên lai để tôi đối chiếu với các bút toán.",
 "Our accountant explained the discrepancy clearly.": "Kế toán của chúng tôi đã giải thích rõ khoản chênh lệch.",
 "For a breakdown of the charges, contact payroll.": "Để biết chi tiết từng khoản phí, hãy liên hệ bộ phận tiền lương.",
 "The auditors asked us to follow the new travel policy.": "Các kiểm toán viên yêu cầu chúng tôi tuân thủ chính sách công tác mới.",
 "Do the partners plan to hire another accountant?": "Các thành viên góp vốn có dự định thuê thêm kế toán không?",
 "Who can approve a loan of this size?": "Ai có thể duyệt khoản vay lớn như vậy?",
 "Which department is responsible for travel expenses?": "Phòng nào phụ trách chi phí công tác?",
 "The final installment was transferred yesterday.": "Khoản trả góp cuối cùng đã được chuyển hôm qua.",
 "Neither the director nor the partners were in the office yesterday.": "Hôm qua cả giám đốc lẫn các thành viên góp vốn đều không có mặt ở văn phòng.",
 "I filed my tax return a week ago.": "Tôi đã nộp tờ khai thuế cách đây một tuần.",
 "Attach a bank statement if you paid by wire transfer.": "Nếu thanh toán bằng chuyển khoản, hãy đính kèm sao kê ngân hàng.",
 "Please forward any overdue invoices to us.": "Vui lòng chuyển cho chúng tôi mọi hóa đơn đã quá hạn.",
 "The audit team will arrive in an hour.": "Đoàn kiểm toán sẽ đến sau một giờ nữa.",
 "Our training budget is larger than last year's.": "Ngân sách đào tạo của chúng tôi cao hơn năm ngoái.",
 "Several analysts are interested in learning to code.": "Một số chuyên viên phân tích muốn học lập trình.",
 "Staff members who travel frequently may request a corporate card.": "Nhân viên thường xuyên đi công tác có thể đề nghị cấp thẻ công ty.",
 "The firm has moved its headquarters downtown.": "Công ty đã chuyển trụ sở chính vào trung tâm thành phố.",
 "I normally submit my mileage log by email.": "Tôi thường gửi nhật ký quãng đường đi được qua email.",
 "Sales rose despite a decline in advertising spending.": "Doanh số tăng dù chi tiêu cho quảng cáo giảm.",
 "A copy of the annual report is available on our website.": "Bạn có thể xem một bản báo cáo thường niên trên trang web của chúng tôi.",
 "Submit your mileage claim by the end of the month.": "Hãy nộp yêu cầu thanh toán chi phí theo quãng đường trước khi hết tháng.",
 "Include a brief description of every expense.": "Hãy mô tả ngắn gọn từng khoản chi.",
 "Keep your receipts until the refund appears on your statement.": "Giữ lại biên lai đến khi khoản hoàn tiền xuất hiện trên sao kê.",
 "The next batch of fresh bread will be ready in an hour.": "Mẻ bánh mì mới sẽ ra lò sau một giờ nữa.",
 "Do you have a larger size than this one?": "Bạn có cỡ lớn hơn cỡ này không?",
 "New cashiers are interested in learning how returns work.": "Nhân viên thu ngân mới muốn tìm hiểu quy trình trả hàng.",
 "The assistant who helped me find a suit also arranged alterations.": "Nhân viên giúp tôi tìm bộ com lê cũng thu xếp để sửa đồ cho vừa.",
 "The shop displays local artwork in its front window.": "Cửa hàng trưng bày tác phẩm nghệ thuật địa phương trong tủ kính phía trước.",
 "Shoppers can now receive discount codes by email.": "Giờ đây người mua có thể nhận mã giảm giá qua email.",
 "The store drew a crowd despite the freezing weather.": "Cửa hàng vẫn thu hút đông khách dù trời rét buốt.",
 "Browse the full range on our website.": "Hãy xem toàn bộ các dòng sản phẩm trên trang web của chúng tôi.",
 "Remove all expired coupons by the end of the sale.": "Hãy loại bỏ tất cả phiếu giảm giá hết hạn chậm nhất khi đợt khuyến mãi kết thúc.",
 "Give the security guard a description of the missing child.": "Hãy mô tả em bé bị lạc cho nhân viên bảo vệ.",
 "Please keep the doors locked until the cash drawers are ready.": "Vui lòng khóa cửa đến khi các ngăn kéo đựng tiền đã sẵn sàng.",
 "The manager spoke loudly enough to be heard over the music.": "Quản lý nói đủ to để mọi người nghe được dù có tiếng nhạc.",
 "Each outlet will recruit three additional employees for the holiday rush.": "Mỗi cửa hàng sẽ tuyển thêm ba nhân viên cho đợt cao điểm mua sắm dịp lễ.",
 "The doors opened on time even with a power outage.": "Cửa hàng vẫn mở cửa đúng giờ dù mất điện.",
 "Cashiers must update the display whenever a price changes.": "Thu ngân phải cập nhật bảng hiển thị mỗi khi giá thay đổi.",
 "The customer has already tried on both pairs.": "Khách đã thử cả hai đôi.",
 "These jackets have been on sale since Saturday.": "Những chiếc áo khoác này được bán giảm giá từ thứ Bảy đến nay.",
 "The winter clearance sale starts on Saturday morning.": "Đợt xả hàng mùa đông bắt đầu vào sáng thứ Bảy.",
 "Keep the original tag so that we can verify the price.": "Giữ lại nhãn gốc để chúng tôi có thể xác minh giá.",
 "The cashier explained the return policy clearly.": "Thu ngân đã giải thích rõ chính sách trả hàng.",
 "For assistance with bulky items, contact a sales associate.": "Nếu cần giúp với hàng cồng kềnh, hãy liên hệ nhân viên bán hàng.",
 "The floor manager asked us to follow customers' instructions for gift wrapping.": "Quản lý khu bán hàng yêu cầu chúng tôi gói quà theo chỉ dẫn của khách.",
 "Our busiest branch plans to hire seasonal staff.": "Chi nhánh đông khách nhất của chúng tôi dự định tuyển nhân viên thời vụ.",
 "Can a cashier approve a cash refund?": "Thu ngân có quyền duyệt hoàn tiền mặt không?",
 "Cashiers are responsible for balancing their drawers.": "Thu ngân chịu trách nhiệm đối chiếu số tiền trong ngăn kéo với số liệu bán hàng.",
 "The last display model was sold yesterday.": "Mẫu trưng bày cuối cùng đã được bán hôm qua.",
 "Neither the sign nor the banners were visible from the road yesterday.": "Hôm qua từ ngoài đường không nhìn thấy biển hiệu lẫn các băng rôn.",
 "I bought this kettle three days ago.": "Tôi mua chiếc ấm này cách đây ba ngày.",
 "Bring your receipt if you plan to exchange a sale item.": "Hãy mang theo biên lai nếu bạn định đổi hàng mua lúc giảm giá.",
 "Please bring any items without tags to us.": "Vui lòng mang đến cho chúng tôi những món hàng không có nhãn.",
 "The nurse explained the preparation steps clearly.": "Y tá đã giải thích rõ các bước chuẩn bị.",
 "To change your appointment, contact reception.": "Để đổi lịch hẹn, hãy liên hệ lễ tân.",
 "My dentist asked me to follow a softer brushing technique.": "Nha sĩ khuyên tôi chải răng nhẹ tay hơn.",
 "The clinic plans to hire an interpreter for evening visits.": "Phòng khám dự định thuê phiên dịch viên cho các buổi khám tối.",
 "Only a physician can approve this request.": "Chỉ bác sĩ mới có thể duyệt yêu cầu này.",
 "The duty nurse is responsible for storing patient records.": "Y tá trực phụ trách lưu trữ hồ sơ bệnh nhân.",
 "The ultrasound machine was serviced yesterday.": "Máy siêu âm đã được bảo dưỡng hôm qua.",
 "Neither the surgeon nor the interns were scheduled to work yesterday.": "Hôm qua cả bác sĩ phẫu thuật lẫn các bác sĩ thực tập đều không có lịch làm việc.",
 "My last eye exam was two years ago.": "Lần gần nhất tôi khám mắt là cách đây hai năm.",
 "Tell the nurse if you feel dizzy after the injection.": "Hãy báo cho y tá nếu bạn thấy chóng mặt sau khi tiêm.",
 "Please hand the completed questionnaire to us.": "Vui lòng đưa cho chúng tôi bảng câu hỏi đã điền xong.",
 "The dentist will be free in an hour.": "Một giờ nữa nha sĩ sẽ rảnh.",
 "The new waiting room is considerably larger than the old one.": "Phòng chờ mới rộng hơn phòng cũ đáng kể.",
 "Our volunteers are interested in learning first aid.": "Các tình nguyện viên của chúng tôi muốn học sơ cứu.",
 "A patient who needs an interpreter should notify reception.": "Bệnh nhân cần phiên dịch viên nên báo cho lễ tân.",
 "The laboratory delivers its reports electronically.": "Phòng xét nghiệm gửi báo cáo dưới dạng điện tử.",
 "You can request a copy of the referral by email.": "Bạn có thể yêu cầu bản sao giấy chuyển tuyến qua email.",
 "The clinic opened as usual despite the snowstorm.": "Phòng khám vẫn mở cửa như thường lệ dù có bão tuyết.",
 "Directions to the clinic are posted on our website.": "Hướng dẫn đường đến phòng khám được đăng trên trang web của chúng tôi.",
 "Return the signed consent form by Friday at noon.": "Hãy nộp lại phiếu đồng ý đã ký chậm nhất vào trưa thứ Sáu.",
 "The doctor asked for a description of the pain.": "Bác sĩ yêu cầu mô tả cơn đau.",
 "Stay seated until the nurse calls your name.": "Hãy ngồi tại chỗ đến khi y tá gọi tên bạn.",
 "The receptionist called my name loudly enough for me to hear outside.": "Lễ tân gọi tên tôi đủ to để tôi nghe được từ bên ngoài.",
 "The clinic trained three additional employees to use the booking system.": "Phòng khám đã đào tạo thêm ba nhân viên sử dụng hệ thống đặt lịch.",
 "Patients who arrive on time rarely have to wait.": "Bệnh nhân đến đúng giờ hiếm khi phải chờ.",
 "Patients must confirm their appointments at least a day in advance.": "Bệnh nhân phải xác nhận lịch hẹn trước ít nhất một ngày.",
 "Your doctor has already reviewed the results.": "Bác sĩ của bạn đã xem kết quả.",
 "Dr. Lee has worked here since 2018.": "Bác sĩ Lee làm việc ở đây từ năm 2018 đến nay.",
 "The mobile clinic visits our neighborhood on Thursday morning.": "Phòng khám lưu động đến khu phố chúng tôi vào sáng thứ Năm.",
 "Write down your questions so that you remember them during the visit.": "Hãy ghi lại các câu hỏi để bạn nhớ hỏi khi đi khám.",
 "Confirm the number of diners by noon tomorrow.": "Hãy xác nhận số thực khách chậm nhất vào trưa mai.",
 "Each dish comes with a short description of its ingredients.": "Mỗi món đều kèm mô tả ngắn về nguyên liệu.",
 "Let the bread cool until the crust feels firm.": "Để bánh mì nguội đến khi sờ thấy vỏ bánh cứng lại.",
 "The band played loudly enough to drown out conversation.": "Ban nhạc chơi to đến mức át cả tiếng trò chuyện.",
 "The owner brought in three additional employees for the wedding banquet.": "Chủ nhà hàng đã huy động thêm ba nhân viên phục vụ tiệc cưới.",
 "The wedding cake arrived exactly on time.": "Bánh cưới được giao đúng giờ.",
 "Servers must check each order for allergy warnings.": "Nhân viên phục vụ phải kiểm tra cảnh báo dị ứng trên từng phiếu gọi món.",
 "The kitchen has already run out of salmon.": "Nhà bếp đã hết cá hồi.",
 "This family has run the caf\u00e9 since 1985.": "Gia đình này điều hành quán cà phê từ năm 1985 đến nay.",
 "Our first cooking class takes place on Sunday morning.": "Buổi học nấu ăn đầu tiên của chúng tôi diễn ra vào sáng Chủ nhật.",
 "Chill the glasses so that the drinks stay cold longer.": "Ướp lạnh ly để đồ uống giữ lạnh lâu hơn.",
 "The host explained the seating arrangements clearly.": "Người đón khách đã giải thích rõ cách sắp xếp chỗ ngồi.",
 "For parties of ten or more, contact the events team.": "Nếu đi theo nhóm từ mười người trở lên, hãy liên hệ bộ phận sự kiện.",
 "The chef asked us to follow the recipe exactly.": "Đầu bếp yêu cầu chúng tôi làm đúng theo công thức.",
 "We plan to hire a pastry chef before December.": "Chúng tôi dự định tuyển một đầu bếp bánh ngọt trước tháng Mười Hai.",
 "Can the chef approve a menu change today?": "Hôm nay đầu bếp có thể duyệt việc thay đổi thực đơn không?",
 "The head chef is responsible for planning the menu.": "Bếp trưởng phụ trách lên thực đơn.",
 "The menu was translated into French yesterday.": "Thực đơn đã được dịch sang tiếng Pháp hôm qua.",
 "Neither the oven nor the grills were working yesterday.": "Hôm qua cả lò nướng lẫn các vỉ nướng đều không hoạt động.",
 "Our guests ordered dessert twenty minutes ago.": "Khách của chúng tôi đã gọi món tráng miệng cách đây hai mươi phút.",
 "Let us know if anyone in your party needs a high chair.": "Hãy báo nếu nhóm của bạn có người cần ghế ăn cho trẻ nhỏ.",
 "The waiter brought the wrong bill to us.": "Nhân viên phục vụ mang nhầm hóa đơn cho chúng tôi.",
 "Dinner service begins in an hour.": "Một giờ nữa nhà hàng bắt đầu phục vụ bữa tối.",
 "Could we move to a larger table than this one?": "Chúng tôi có thể chuyển sang bàn lớn hơn bàn này không?",
 "The apprentices are interested in learning to bake bread.": "Các học viên muốn học làm bánh mì.",
 "Diners who order the tasting menu can watch the chef at work.": "Thực khách chọn thực đơn nếm thử có thể xem đầu bếp chế biến món ăn.",
 "The restaurant grows its own herbs.": "Nhà hàng tự trồng rau thơm.",
 "Our fish supplier sends a daily price list by email.": "Nhà cung cấp cá gửi bảng giá hằng ngày cho chúng tôi qua email.",
 "Every outdoor table was taken despite the chilly weather.": "Dù trời se lạnh, tất cả các bàn ngoài trời đều có khách.",
 "Reserve a table through our website.": "Hãy đặt bàn qua trang web của chúng tôi.",
 "The last shuttle left five minutes ago.": "Chuyến xe đưa đón cuối cùng đã rời đi cách đây năm phút.",
 "See a gate agent if your seat number is missing.": "Nếu thiếu số ghế, hãy gặp nhân viên tại cửa lên máy bay.",
 "Please show your travel documents to us.": "Vui lòng xuất trình giấy tờ đi lại cho chúng tôi.",
 "Boarding will begin in an hour.": "Một giờ nữa hành khách sẽ bắt đầu lên máy bay.",
 "This aircraft has a larger cargo hold than its predecessor.": "Máy bay này có khoang hàng lớn hơn mẫu tiền nhiệm.",
 "Trainees are interested in learning how radar works.": "Các học viên muốn tìm hiểu cách radar hoạt động.",
 "Travelers who have already checked in can go straight to security.": "Hành khách đã làm thủ tục có thể đi thẳng đến khu kiểm tra an ninh.",
 "The airline increased its baggage allowance.": "Hãng hàng không đã tăng hạn mức hành lý.",
 "Passengers were notified of the gate change by email.": "Hành khách đã được thông báo qua email về việc đổi cửa lên máy bay.",
 "Several flights landed safely despite the strong winds.": "Một số chuyến bay vẫn hạ cánh an toàn dù gió mạnh.",
 "Track your flight on our website.": "Hãy theo dõi chuyến bay trên trang web của chúng tôi.",
 "Be at the gate by 6 p.m. at the latest.": "Hãy có mặt tại cửa lên máy bay chậm nhất lúc 6 giờ tối.",
 "Please provide a description of your suitcase.": "Vui lòng mô tả chiếc vali của bạn.",
 "Remain behind the line until your boarding group is called.": "Đứng sau vạch cho đến khi nhóm của bạn được gọi lên máy bay.",
 "The announcement was made loudly enough for passengers outside to hear.": "Thông báo được phát đủ to để hành khách bên ngoài nghe thấy.",
 "The airline assigned three additional employees to the transfer desk.": "Hãng hàng không đã bố trí thêm ba nhân viên tại quầy nối chuyến.",
 "How many flights departed on time yesterday?": "Hôm qua có bao nhiêu chuyến bay khởi hành đúng giờ?",
 "Gate agents must scan each boarding pass separately.": "Nhân viên tại cửa phải quét riêng từng thẻ lên máy bay.",
 "Flight 210 has already left the gate.": "Chuyến bay 210 đã rời cửa khởi hành.",
 "Gate eight has been unused since September.": "Cửa số tám không được sử dụng từ tháng Chín đến nay.",
 "The new nonstop service begins on Monday morning.": "Đường bay thẳng mới bắt đầu hoạt động vào sáng thứ Hai.",
 "Keep the aisle clear so that the crew can move freely.": "Hãy giữ lối đi thông thoáng để phi hành đoàn di chuyển dễ dàng.",
 "The pilot explained the reason for the delay clearly.": "Phi công đã giải thích rõ lý do chậm chuyến.",
 "For help locating a bag, contact our baggage team.": "Nếu cần hỗ trợ tìm hành lý, hãy liên hệ bộ phận hành lý của chúng tôi.",
 "An airport official asked us to follow the signs for connecting flights.": "Một nhân viên sân bay hướng dẫn chúng tôi đi theo biển chỉ dẫn nối chuyến.",
 "The airline plans to hire bilingual cabin crew.": "Hãng hàng không dự định tuyển tiếp viên nói được hai thứ tiếng.",
 "Can the captain approve a change of route?": "Cơ trưởng có quyền phê duyệt thay đổi đường bay không?",
 "The ground crew is responsible for loading baggage.": "Nhân viên mặt đất phụ trách đưa hành lý lên máy bay.",
 "The first flight to Osaka was canceled yesterday.": "Hôm qua chuyến bay đầu tiên đi Osaka đã bị hủy.",
 "Neither the captain nor the flight attendants were on duty yesterday.": "Hôm qua cả cơ trưởng lẫn các tiếp viên đều không trong ca trực.",

}
const practiceVietnamese={
 ...partFiveVietnamese,
 "Hi, I am Anna.": "Chào bạn, mình là Anna.",
 "I live in Hanoi.": "Tôi sống ở Hà Nội.",
 "She goes to work by bus.": "Cô ấy đi làm bằng xe buýt.",
 "Do you like tea?": "Bạn có thích trà không?",
 "He doesn't drink coffee.": "Anh ấy không uống cà phê.",
 "My parents wake up early every day.": "Bố mẹ tôi ngày nào cũng dậy sớm.",
 "I’d like a cup of tea.": "Cho tôi một tách trà nhé.",
 "A slice of cake, please.": "Cho tôi một lát bánh ngọt nhé.",
 "Please review the contract carefully.": "Vui lòng xem kỹ hợp đồng.",
 "The delivery of the package took two days.": "Mất hai ngày để giao kiện hàng.",
 "Our new software is highly efficient.": "Phần mềm mới của chúng tôi hoạt động rất hiệu quả.",
 "All applicants must submit a résumé.": "Tất cả ứng viên phải nộp sơ yếu lý lịch.",
 "We worked late to meet the deadline.": "Chúng tôi làm việc đến muộn để kịp hạn.",
 "The store will issue a refund for the damaged item.": "Cửa hàng sẽ hoàn tiền cho món hàng bị hỏng.",
 "Please place an order for ten desks.": "Vui lòng đặt mua mười chiếc bàn làm việc.",
 "Travel costs will be reimbursed if you keep your receipts.": "Bạn sẽ được hoàn lại chi phí đi lại nếu giữ hóa đơn.",
 "In 2020, journeys fell to 15 million.": "Năm 2020, số lượt đi giảm xuống còn 15 triệu.",
 "From 2020 to 2021, the figure rose by 10 million.": "Từ năm 2020 đến 2021, con số này tăng thêm 10 triệu.",
 "Although buses are affordable, some commuters prefer cars.": "Dù giá vé xe buýt phải chăng, một số người đi làm vẫn thích đi ô tô hơn.",
 "The route is unsafe. Therefore, few children cycle to school.": "Tuyến đường này không an toàn. Vì vậy, ít trẻ đi xe đạp đến trường.",
 "My mother is a doctor.": "Mẹ tôi là bác sĩ.",
 "My father drives a taxi.": "Bố tôi lái taxi.",
 "Lan is my younger sister.": "Lan là em gái tôi.",
 "My older brother plays football.": "Anh trai tôi chơi bóng đá.",
 "My aunt is Mum’s sister.": "Dì tôi là chị em gái của mẹ tôi.",
 "My uncle is Dad’s brother.": "Chú tôi là em trai của bố tôi.",
 "My aunt’s son is my cousin.": "Con trai của dì là anh em họ với tôi.",
 "Both my parents work here.": "Cả bố và mẹ tôi đều làm việc ở đây.",
 "We cook in the kitchen.": "Chúng tôi nấu ăn trong bếp.",
 "My bed is in the bedroom.": "Giường tôi ở trong phòng ngủ.",
 "The shower is in the bathroom.": "Vòi sen ở trong phòng tắm.",
 "Roses grow in our garden.": "Vườn nhà tôi có trồng hoa hồng.",
 "Rain fell on the roof.": "Mưa rơi trên mái nhà.",
 "Take the stairs to the second floor.": "Đi cầu thang bộ lên tầng hai nhé.",
 "Open the window for fresh air.": "Mở cửa sổ cho thoáng nào.",
 "The carpet covers the floor.": "Tấm thảm phủ kín sàn nhà.",
 "Sit on this chair.": "Ngồi vào ghế này đi.",
 "Dinner is on the table.": "Bữa tối đã dọn trên bàn.",
 "Look at yourself in the mirror.": "Hãy nhìn mình trong gương.",
 "Rest your head on the pillow.": "Gối đầu lên gối đi.",
 "I need a warm blanket.": "Tôi cần một chiếc chăn ấm.",
 "Turn on the desk lamp.": "Bật đèn bàn lên nhé.",
 "Put the books on the shelf.": "Đặt sách lên kệ đi.",
 "Pour me a glass of water.": "Rót giúp tôi một cốc nước nhé.",
 "Cut a slice of bread.": "Cắt một lát bánh mì đi.",
 "Add some milk to my tea.": "Cho thêm chút sữa vào trà của tôi nhé.",
 "Boil an egg for me.": "Luộc giúp tôi một quả trứng.",
 "Spread butter on the toast.": "Phết bơ lên bánh mì nướng.",
 "Bees make honey.": "Ong làm ra mật.",
 "Melt the cheese on toast.": "Làm cho phô mai chảy ra trên bánh mì nướng.",
 "I drink orange juice.": "Tôi uống nước cam.",
 "We eat rice with fish.": "Chúng tôi ăn cơm với cá.",
 "I ate a green apple.": "Tôi đã ăn một quả táo xanh.",
 "Peel the yellow banana.": "Bóc vỏ quả chuối vàng đi.",
 "A raisin is a dried grape.": "Nho khô là quả nho đã được sấy khô.",
 "Squeeze a lemon into the tea.": "Vắt một quả chanh vàng vào trà.",
 "The rabbit ate an orange carrot.": "Con thỏ đã ăn một củ cà rốt màu cam.",
 "Cutting an onion makes me cry.": "Cắt hành tây làm tôi chảy nước mắt.",
 "Bake a potato in the oven.": "Nướng một củ khoai tây trong lò.",
 "I like tomato sauce with pasta.": "Tôi thích ăn mì Ý với sốt cà chua.",
 "Button your shirt.": "Cài cúc áo sơ mi vào đi.",
 "She wore a long skirt.": "Cô ấy mặc một chiếc chân váy dài.",
 "I bought a pair of trousers.": "Tôi đã mua một chiếc quần dài.",
 "Take off your shoes at the door.": "Hãy cởi giày ở cửa.",
 "Put a hat on your head.": "Đội mũ vào đi.",
 "Wear a warm coat outside.": "Ra ngoài nhớ mặc áo khoác ấm.",
 "Wrap a scarf around your neck.": "Quàng khăn quanh cổ nhé.",
 "My gloves keep my hands warm.": "Đôi găng tay giữ ấm cho tay tôi.",
 "It’s sunny and bright.": "Trời nắng và sáng sủa.",
 "It’s cloudy and grey.": "Trời nhiều mây và âm u.",
 "It’s too windy for an umbrella.": "Gió mạnh quá, không dùng ô được.",
 "Wear boots on rainy days.": "Ngày mưa nhớ đi ủng.",
 "It’s too foggy to see.": "Sương mù dày quá, chẳng nhìn thấy gì.",
 "The desert is very hot.": "Sa mạc rất nóng.",
 "Ice feels cold.": "Sờ vào nước đá thấy lạnh.",
 "The towels are now dry.": "Khăn giờ đã khô rồi.",
 "I get cash at the bank.": "Tôi rút tiền mặt ở ngân hàng.",
 "Borrow books from the library.": "Hãy mượn sách ở thư viện.",
 "The nurse works at a hospital.": "Người y tá làm việc tại một bệnh viện.",
 "We buy vegetables at the market.": "Chúng tôi mua rau ở chợ.",
 "Let’s see a film at the cinema.": "Mình đi xem phim ở rạp nhé.",
 "See ancient coins at the museum.": "Hãy đến bảo tàng xem những đồng xu cổ.",
 "I get medicine at the pharmacy.": "Tôi mua thuốc ở hiệu thuốc.",
 "We picnic in the park.": "Chúng tôi đi dã ngoại trong công viên.",
 "Wait at the bus stop.": "Hãy đợi ở trạm xe buýt.",
 "The train runs on rails.": "Tàu hỏa chạy trên đường ray.",
 "I ride my bicycle to school.": "Tôi đạp xe đi học.",
 "We crossed the lake by boat.": "Chúng tôi đi thuyền qua hồ.",
 "The plane flew above the clouds.": "Máy bay bay phía trên những đám mây.",
 "Call a taxi to the hotel.": "Gọi taxi đến khách sạn nhé.",
 "Show your ticket to the driver.": "Cho tài xế xem vé của bạn.",
 "Meet at the railway station.": "Hẹn gặp ở ga tàu nhé.",
 "Turn left at the lights.": "Rẽ trái ở chỗ đèn giao thông.",
 "The shop is on your right.": "Cửa hàng ở bên phải bạn.",
 "Go straight ahead.": "Cứ đi thẳng về phía trước.",
 "The bank is opposite the school.": "Ngân hàng đối diện trường học.",
 "Sit between Tom and Mai.": "Ngồi giữa Tom và Mai nhé.",
 "Our yard is behind the house.": "Sân nhà chúng tôi ở phía sau nhà.",
 "We live near the beach.": "Chúng tôi sống gần biển.",
 "Walk across the bridge.": "Đi bộ qua cầu.",
 "Sharpen your pencil.": "Gọt bút chì của bạn đi.",
 "Use an eraser to remove pencil marks.": "Dùng tẩy để xóa nét bút chì.",
 "Draw a line with a ruler.": "Dùng thước kẻ một đường thẳng.",
 "Write in your notebook.": "Viết vào vở nhé.",
 "The teacher writes on the board.": "Giáo viên viết lên bảng.",
 "Our English lesson starts at nine.": "Giờ tiếng Anh của chúng tôi bắt đầu lúc chín giờ.",
 "Finish your homework before dinner.": "Làm xong bài tập trước bữa tối nhé.",
 "My classmate sits next to me.": "Bạn cùng lớp ngồi cạnh tôi.",
 "I wake up at six.": "Tôi thức dậy lúc sáu giờ.",
 "I brush my teeth.": "Tôi đánh răng.",
 "I wash my hands.": "Tôi rửa tay.",
 "I get dressed after my shower.": "Tôi mặc quần áo sau khi tắm.",
 "I leave home at seven.": "Tôi ra khỏi nhà lúc bảy giờ.",
 "I study English daily.": "Tôi học tiếng Anh hằng ngày.",
 "I cook dinner for two.": "Tôi nấu bữa tối cho hai người.",
 "I sleep eight hours a night.": "Mỗi đêm tôi ngủ tám tiếng.",
 "I feel happy when we meet.": "Tôi thấy vui mỗi khi chúng ta gặp nhau.",
 "The ending made me sad.": "Đoạn kết khiến tôi buồn.",
 "He was angry about the delay.": "Anh ấy tức giận vì sự chậm trễ.",
 "I feel tired after running.": "Chạy xong tôi thấy mệt.",
 "I’m hungry before lunch.": "Trước bữa trưa tôi thấy đói.",
 "I’m thirsty and need water.": "Tôi khát và cần uống nước.",
 "I get nervous before exams.": "Tôi hay hồi hộp trước các kỳ thi.",
 "We are proud of you.": "Chúng tôi tự hào về bạn.",
 "What’s the price of this bag?": "Chiếc túi này giá bao nhiêu?",
 "These socks are cheap.": "Những đôi tất này rẻ đấy.",
 "This watch is too expensive.": "Chiếc đồng hồ này đắt quá.",
 "What size do you wear?": "Bạn mặc cỡ nào?",
 "Can I pay in cash?": "Tôi trả bằng tiền mặt được không?",
 "Keep the change.": "Bạn cứ giữ tiền thừa nhé.",
 "Can I try on this dress?": "Tôi thử chiếc váy này được không?",
 "I want to buy a hat.": "Tôi muốn mua một chiếc mũ.",
 "I can swim in the lake.": "Tôi có thể bơi ở hồ.",
 "We dance to music.": "Chúng tôi nhảy theo nhạc.",
 "Can you sing this song?": "Bạn hát được bài này không?",
 "I draw with a pencil.": "Tôi vẽ bằng bút chì.",
 "I read a book every week.": "Mỗi tuần tôi đọc một cuốn sách.",
 "I run five kilometres daily.": "Tôi chạy năm ki-lô-mét mỗi ngày.",
 "We play chess together.": "Chúng tôi chơi cờ vua cùng nhau.",
 "I collect old stamps.": "Tôi sưu tầm tem cũ.",
 "We advertised a vacancy online.": "Chúng tôi đã đăng tin tuyển dụng trên mạng.",
 "Each applicant submitted a form.": "Mỗi ứng viên đã nộp một mẫu đơn.",
 "Attach your résumé here.": "Đính kèm CV của bạn tại đây.",
 "Her interview lasted an hour.": "Buổi phỏng vấn của cô ấy kéo dài một tiếng.",
 "A teaching qualification is required.": "Ứng viên phải có bằng cấp giảng dạy.",
 "Prior sales experience is useful.": "Có kinh nghiệm bán hàng từ trước là một lợi thế.",
 "We plan to recruit engineers.": "Chúng tôi định tuyển kỹ sư.",
 "Please provide a professional reference.": "Vui lòng cung cấp thông tin một người có thể nhận xét về quá trình làm việc của bạn.",
 "The annual salary is competitive.": "Mức lương năm có tính cạnh tranh.",
 "Staff received a holiday bonus.": "Nhân viên đã nhận thưởng dịp lễ.",
 "We worked overtime last night.": "Tối qua chúng tôi đã làm thêm giờ.",
 "The company provides health insurance.": "Công ty cung cấp bảo hiểm y tế.",
 "She is on annual leave.": "Cô ấy đang nghỉ phép năm.",
 "He receives a monthly pension.": "Ông ấy nhận lương hưu hằng tháng.",
 "Staff get a travel allowance.": "Nhân viên được hưởng phụ cấp đi lại.",
 "Her promotion made her a director.": "Cô ấy được thăng chức lên giám đốc.",
 "Let’s schedule a call.": "Mình hẹn giờ gọi điện nhé.",
 "We must postpone the launch until May.": "Chúng ta phải hoãn buổi ra mắt đến tháng Năm.",
 "Please confirm your attendance.": "Vui lòng xác nhận bạn sẽ tham dự.",
 "They decided to cancel the event.": "Họ quyết định hủy sự kiện.",
 "Can we reschedule for Monday?": "Mình dời lịch sang thứ Hai được không?",
 "Are you available tomorrow?": "Ngày mai bạn có rảnh không?",
 "My appointment is at noon.": "Tôi có hẹn lúc giữa trưa.",
 "Is Friday convenient for you?": "Thứ Sáu có tiện cho bạn không?",
 "The first item on the agenda is sales.": "Mục đầu tiên trong chương trình họp là doanh số.",
 "Please take minutes today.": "Hôm nay nhờ bạn ghi biên bản họp.",
 "Kim will preside over the meeting.": "Kim sẽ chủ trì cuộc họp.",
 "All staff must attend.": "Toàn bộ nhân viên phải tham dự.",
 "The board accepted our proposal.": "Hội đồng quản trị đã chấp thuận đề xuất của chúng tôi.",
 "Members will vote tomorrow.": "Các thành viên sẽ bỏ phiếu vào ngày mai.",
 "We reached a consensus.": "Chúng tôi đã đạt được đồng thuận.",
 "Each participant received a badge.": "Mỗi người tham gia được phát một thẻ đeo.",
 "Open the PDF attachment.": "Mở tệp PDF đính kèm.",
 "Check the recipient before sending.": "Kiểm tra người nhận trước khi gửi.",
 "Keep the subject line brief.": "Viết tiêu đề thư ngắn gọn.",
 "Please forward the email to Lee.": "Vui lòng chuyển tiếp email cho Lee.",
 "Please reply by Friday.": "Vui lòng trả lời chậm nhất vào thứ Sáu.",
 "Check your inbox for updates.": "Kiểm tra hộp thư đến để xem tin mới.",
 "Best regards from our team.": "Nhóm chúng tôi xin gửi lời chào trân trọng.",
 "We sent a payment reminder.": "Chúng tôi đã gửi thư nhắc thanh toán.",
 "Send the client an invoice.": "Gửi hóa đơn yêu cầu thanh toán cho khách hàng.",
 "Keep the receipt after payment.": "Giữ lại biên lai sau khi thanh toán.",
 "Check your account balance.": "Kiểm tra số dư tài khoản của bạn.",
 "Pay before the due date.": "Hãy thanh toán trước ngày đến hạn.",
 "The first installment is due.": "Đã đến hạn trả khoản đầu tiên.",
 "Your payment is overdue.": "Khoản thanh toán của bạn đã quá hạn.",
 "We charge a service fee.": "Chúng tôi thu phí dịch vụ.",
 "We bill customers monthly.": "Chúng tôi gửi hóa đơn cho khách hằng tháng.",
 "We exceeded our budget.": "Chúng tôi đã chi vượt ngân sách.",
 "Sales revenue rose in June.": "Doanh thu bán hàng tăng trong tháng Sáu.",
 "Net profit doubled.": "Lợi nhuận ròng tăng gấp đôi.",
 "Rent is our largest expense.": "Tiền thuê là khoản chi lớn nhất của chúng tôi.",
 "The sales forecast looks promising.": "Dự báo doanh số có vẻ khả quan.",
 "The city faces a budget deficit.": "Thành phố đang đối mặt với thâm hụt ngân sách.",
 "We secured additional funding.": "Chúng tôi đã huy động được thêm vốn.",
 "We must allocate funds carefully.": "Chúng ta phải phân bổ kinh phí cẩn thận.",
 "Goods are stored in a warehouse.": "Hàng hóa được lưu trong kho.",
 "We check inventory weekly.": "Chúng tôi kiểm kê hàng tồn mỗi tuần.",
 "Our supplier delivers parts.": "Nhà cung cấp giao linh kiện cho chúng tôi.",
 "We have ten in stock.": "Chúng tôi còn mười chiếc trong kho.",
 "There is a material shortage.": "Nguyên vật liệu đang thiếu hụt.",
 "Staff restock the shelves daily.": "Nhân viên bổ sung hàng lên kệ mỗi ngày.",
 "Boxes block the aisle.": "Các thùng hàng chắn lối đi.",
 "Read the barcode label.": "Đọc nhãn mã vạch.",
 "The shipment arrived intact.": "Lô hàng đã đến nơi nguyên vẹn.",
 "The courier collected our parcel.": "Nhân viên chuyển phát đã đến lấy bưu kiện của chúng tôi.",
 "The train carries freight.": "Đoàn tàu chở hàng hóa.",
 "We dispatch orders daily.": "Chúng tôi gửi đơn hàng đi mỗi ngày.",
 "Enter your tracking number online.": "Nhập mã theo dõi đơn hàng trên mạng.",
 "Goods cleared customs yesterday.": "Hàng đã thông quan hôm qua.",
 "Paris is the final destination.": "Paris là điểm đến cuối cùng.",
 "Mark the glassware as fragile.": "Hãy dán nhãn dễ vỡ lên hàng thủy tinh.",
 "We received a written complaint.": "Chúng tôi đã nhận được đơn khiếu nại bằng văn bản.",
 "We issued a full refund.": "Chúng tôi đã hoàn lại toàn bộ số tiền.",
 "We sent a free replacement.": "Chúng tôi đã gửi sản phẩm thay thế miễn phí.",
 "This laptop has a two-year warranty.": "Máy tính xách tay này được bảo hành hai năm.",
 "Return any defective products.": "Hãy trả lại những sản phẩm bị lỗi.",
 "We aim to resolve the issue.": "Chúng tôi muốn giải quyết vấn đề này.",
 "We apologize for the inconvenience.": "Chúng tôi xin lỗi vì sự bất tiện này.",
 "We welcome customer feedback.": "Chúng tôi hoan nghênh ý kiến phản hồi của khách hàng.",
 "Your travel itinerary is attached.": "Lịch trình chuyến đi của bạn được đính kèm.",
 "Check the departure time.": "Kiểm tra giờ khởi hành.",
 "Call us upon arrival.": "Hãy gọi cho chúng tôi khi đến nơi.",
 "Show your boarding pass at the gate.": "Xuất trình thẻ lên máy bay tại cửa ra máy bay.",
 "Collect your luggage downstairs.": "Xuống tầng dưới nhận hành lý.",
 "Fog caused a delay.": "Sương mù đã gây chậm trễ.",
 "A shuttle connects each terminal.": "Có xe đưa đón giữa các nhà ga.",
 "The round trip costs $300.": "Chuyến đi khứ hồi hết 300 đô la.",
 "I have a reservation under Lee.": "Tôi đã đặt phòng dưới tên Lee.",
 "Leave your key at reception.": "Để chìa khóa ở quầy lễ tân nhé.",
 "We booked a luxury suite.": "Chúng tôi đã đặt một phòng suite sang trọng.",
 "Enjoy a complimentary breakfast.": "Mời bạn dùng bữa sáng miễn phí.",
 "Hotel amenities include a pool.": "Khách sạn có các tiện ích như hồ bơi.",
 "Room occupancy reached 90%.": "Tỷ lệ phòng có khách đạt 90%.",
 "Guests can check in after two.": "Khách có thể nhận phòng sau hai giờ.",
 "Please check out by noon.": "Vui lòng trả phòng chậm nhất vào giữa trưa.",
 "Our advertising campaign begins today.": "Chiến dịch quảng cáo của chúng tôi bắt đầu hôm nay.",
 "Customers trust our brand.": "Khách hàng tin tưởng thương hiệu của chúng tôi.",
 "Our target audience is young adults.": "Đối tượng chúng tôi hướng tới là những người trẻ tuổi đã trưởng thành.",
 "We will launch a new phone.": "Chúng tôi sẽ ra mắt một mẫu điện thoại mới.",
 "Please complete our online survey.": "Vui lòng hoàn thành khảo sát trực tuyến của chúng tôi.",
 "Members receive a 10% discount.": "Thành viên được giảm giá 10%.",
 "Download our product brochure.": "Tải về tài liệu giới thiệu sản phẩm của chúng tôi.",
 "We will sponsor a local race.": "Chúng tôi sẽ tài trợ cho một cuộc đua ở địa phương.",
 "Routine maintenance prevents breakdowns.": "Bảo dưỡng định kỳ giúp ngăn ngừa hỏng hóc.",
 "We can repair your printer.": "Chúng tôi có thể sửa máy in cho bạn.",
 "Technicians inspect every machine.": "Kỹ thuật viên kiểm tra từng máy.",
 "Please install the new scanner.": "Vui lòng lắp máy quét mới.",
 "We should upgrade our software.": "Chúng ta nên nâng cấp phần mềm.",
 "A motor malfunction stopped production.": "Sự cố động cơ khiến hoạt động sản xuất phải dừng lại.",
 "A technician fixed the pump.": "Một kỹ thuật viên đã sửa máy bơm.",
 "The elevator is out of order.": "Thang máy đang bị hỏng.",
 "Both parties signed the agreement.": "Cả hai bên đã ký thỏa thuận.",
 "Read the final clause carefully.": "Đọc kỹ điều khoản cuối cùng.",
 "We plan to renew the lease.": "Chúng tôi dự định gia hạn hợp đồng thuê.",
 "Permits expire in June.": "Giấy phép hết hạn vào tháng Sáu.",
 "Either party may terminate the contract.": "Bên nào cũng có quyền chấm dứt hợp đồng.",
 "Your signature is required.": "Bạn cần ký tên.",
 "Payment is a legal obligation.": "Thanh toán là một nghĩa vụ pháp lý.",
 "We can negotiate better terms.": "Chúng ta có thể thương lượng để có các điều khoản tốt hơn.",
 "The analysis revealed a pattern.": "Kết quả phân tích cho thấy một quy luật.",
 "We adopted a new approach.": "Chúng tôi đã áp dụng một cách tiếp cận mới.",
 "This method saves time.": "Phương pháp này giúp tiết kiệm thời gian.",
 "Strong evidence supports the claim.": "Có bằng chứng thuyết phục ủng hộ nhận định đó.",
 "Scientists tested the hypothesis.": "Các nhà khoa học đã kiểm định giả thuyết.",
 "We collected survey data.": "Chúng tôi đã thu thập dữ liệu khảo sát.",
 "The sample included 500 adults.": "Mẫu nghiên cứu gồm 500 người trưởng thành.",
 "Age was the main variable.": "Tuổi là biến số chính.",
 "We cannot assume equal access.": "Chúng ta không thể mặc nhiên cho rằng mọi người đều có điều kiện tiếp cận như nhau.",
 "Results indicate a decline.": "Kết quả cho thấy có sự sụt giảm.",
 "These findings imply a link.": "Những phát hiện này gợi ý rằng có một mối liên hệ.",
 "Readers can infer the cause.": "Người đọc có thể suy ra nguyên nhân.",
 "Can costs justify the change?": "Chi phí có phải là lý do chính đáng để thay đổi không?",
 "Critics challenge this view.": "Những người phản biện đặt nghi vấn về quan điểm này.",
 "We conclude that demand fell.": "Chúng tôi kết luận rằng nhu cầu đã giảm.",
 "Experts assess the risks.": "Các chuyên gia đánh giá rủi ro.",
 "Prices may rise again.": "Giá có thể tăng trở lại.",
 "Sales began to decline.": "Doanh số bắt đầu giảm.",
 "Rates fluctuate seasonally.": "Các tỷ lệ dao động theo mùa.",
 "Demand will peak in July.": "Nhu cầu sẽ đạt đỉnh vào tháng Bảy.",
 "Growth may plateau soon.": "Tăng trưởng có thể sớm chững lại.",
 "Markets could recover gradually.": "Thị trường có thể phục hồi dần.",
 "Output may double by 2030.": "Sản lượng có thể tăng gấp đôi vào năm 2030.",
 "Temperatures can plummet overnight.": "Nhiệt độ có thể giảm mạnh chỉ sau một đêm.",
 "It cost approximately £50.": "Giá của nó vào khoảng 50 bảng Anh.",
 "A and B scored 6 and 8, respectively.": "A và B lần lượt đạt 6 và 8 điểm.",
 "A rose whereas B fell.": "A tăng trong khi B giảm.",
 "Sales fell slightly.": "Doanh số giảm nhẹ.",
 "Costs increased dramatically.": "Chi phí tăng mạnh.",
 "Output climbed steadily.": "Sản lượng tăng đều đặn.",
 "A large proportion agreed.": "Một tỷ lệ lớn người tham gia đã đồng ý.",
 "The majority chose option B.": "Đa số chọn phương án B.",
 "Pollution harms the marine ecosystem.": "Ô nhiễm gây hại cho hệ sinh thái biển.",
 "Forests provide wildlife habitat.": "Rừng là nơi sinh sống của động vật hoang dã.",
 "Wetlands support biodiversity.": "Các vùng đất ngập nước góp phần duy trì đa dạng sinh học.",
 "This species is rare.": "Loài này rất hiếm.",
 "Parks promote wildlife conservation.": "Các công viên góp phần bảo tồn động vật hoang dã.",
 "Many animals face extinction.": "Nhiều loài vật đứng trước nguy cơ tuyệt chủng.",
 "The tiger is a predator.": "Hổ là loài săn mồi.",
 "Owls hunt their prey.": "Cú săn bắt con mồi.",
 "Factories must reduce emissions.": "Các nhà máy phải cắt giảm khí thải.",
 "Crops failed during the drought.": "Mùa màng thất bát trong đợt hạn hán.",
 "Heavy rain caused flooding.": "Mưa lớn gây ngập lụt.",
 "Roots prevent soil erosion.": "Rễ cây giúp chống xói mòn đất.",
 "Logging accelerates deforestation.": "Khai thác gỗ đẩy nhanh quá trình mất rừng.",
 "Traffic causes air pollution.": "Hoạt động giao thông gây ô nhiễm không khí.",
 "Trees help mitigate urban heat.": "Cây xanh giúp giảm nóng ở đô thị.",
 "Farmers must adapt to change.": "Nông dân phải thích nghi với những thay đổi.",
 "Wind is a renewable resource.": "Gió là nguồn tài nguyên tái tạo.",
 "Rooftop solar panels generate power.": "Các tấm pin mặt trời trên mái nhà tạo ra điện.",
 "Coal and oil are fossil fuels.": "Than đá và dầu mỏ là nhiên liệu hóa thạch.",
 "We monitor energy consumption.": "Chúng tôi theo dõi mức tiêu thụ năng lượng.",
 "Insulation improves heating efficiency.": "Cách nhiệt giúp hệ thống sưởi hoạt động hiệu quả hơn.",
 "Cities need sustainable transport.": "Các thành phố cần hệ thống giao thông bền vững.",
 "We recycle paper locally.": "Chúng tôi tái chế giấy tại địa phương.",
 "Hospitals produce medical waste.": "Các bệnh viện phát sinh chất thải y tế.",
 "Coding joined the curriculum.": "Lập trình đã được đưa vào chương trình học.",
 "Students pay annual tuition fees.": "Sinh viên đóng học phí hằng năm.",
 "She won a merit scholarship.": "Cô ấy giành được học bổng nhờ thành tích học tập.",
 "Reading improves literacy.": "Đọc sách giúp nâng cao khả năng đọc viết.",
 "School enrolment rose sharply.": "Số học sinh nhập học tăng mạnh.",
 "Attendance is compulsory.": "Bắt buộc phải có mặt.",
 "Colleges offer vocational training.": "Các trường cao đẳng có chương trình đào tạo nghề.",
 "Students graduate in June.": "Sinh viên tốt nghiệp vào tháng Sáu.",
 "Submit your assignment online.": "Nộp bài tập qua mạng nhé.",
 "Continuous assessment replaces exams.": "Việc đánh giá trong suốt quá trình học thay thế các kỳ thi.",
 "The professor gave a lecture.": "Giáo sư đã có một buổi giảng bài.",
 "We joined a research seminar.": "Chúng tôi đã tham gia một hội thảo nghiên cứu.",
 "Our weekly tutorial starts soon.": "Buổi học hướng dẫn hằng tuần của chúng tôi sắp bắt đầu.",
 "We met the deadline.": "Chúng tôi đã hoàn thành đúng hạn.",
 "Proper citation prevents plagiarism.": "Trích dẫn đúng cách giúp tránh đạo văn.",
 "Group work encourages collaboration.": "Làm việc nhóm khuyến khích sự hợp tác.",
 "The local community supports schools.": "Cộng đồng địa phương hỗ trợ các trường học.",
 "Income inequality has grown.": "Bất bình đẳng thu nhập đã gia tăng.",
 "The programme reduces poverty.": "Chương trình giúp giảm nghèo.",
 "We value cultural diversity.": "Chúng tôi coi trọng sự đa dạng văn hóa.",
 "Jobs drive rural migration.": "Việc làm là động lực thúc đẩy di cư ở nông thôn.",
 "Each generation faces new challenges.": "Mỗi thế hệ đều đối mặt với những thách thức mới.",
 "The policy improves child welfare.": "Chính sách này giúp cải thiện phúc lợi trẻ em.",
 "Clubs foster social inclusion.": "Các câu lạc bộ giúp mọi người hòa nhập xã hội.",
 "Cities invest in transport infrastructure.": "Các thành phố đầu tư vào cơ sở hạ tầng giao thông.",
 "Buses reduce traffic congestion.": "Xe buýt giúp giảm ùn tắc giao thông.",
 "We live in a quiet suburb.": "Chúng tôi sống ở một khu ngoại ô yên tĩnh.",
 "The factory lies on the outskirts.": "Nhà máy nằm ở vùng ven thành phố.",
 "Population density is high.": "Mật độ dân số cao.",
 "Workers need affordable housing.": "Người lao động cần nhà ở vừa túi tiền.",
 "A pedestrian crossed the street.": "Một người đi bộ đã băng qua đường.",
 "They commute by rail.": "Họ đi làm bằng tàu hỏa.",
 "Tourism supports the local economy.": "Du lịch đóng góp cho kinh tế địa phương.",
 "Public investment creates jobs.": "Đầu tư công tạo việc làm.",
 "Household income varies widely.": "Thu nhập giữa các hộ gia đình chênh lệch rất lớn.",
 "Farmers export coffee.": "Nông dân xuất khẩu cà phê.",
 "We import oil from abroad.": "Chúng tôi nhập khẩu dầu từ nước ngoài.",
 "The service sector expanded.": "Ngành dịch vụ đã mở rộng.",
 "Farms rely on seasonal labour.": "Các trang trại phụ thuộc vào lao động thời vụ.",
 "Training boosts productivity.": "Đào tạo giúp tăng năng suất.",
 "Competition drives innovation.": "Cạnh tranh thúc đẩy đổi mới.",
 "Factory automation changes jobs.": "Tự động hóa trong nhà máy làm thay đổi công việc.",
 "Students need access to devices.": "Học sinh cần có điều kiện sử dụng thiết bị.",
 "Users value online privacy.": "Người dùng coi trọng quyền riêng tư trên mạng.",
 "The archive stores digital copies.": "Kho lưu trữ bảo quản các bản sao kỹ thuật số.",
 "The campus network connects buildings.": "Mạng trong khuôn viên trường kết nối các tòa nhà.",
 "This device measures distance.": "Thiết bị này đo khoảng cách.",
 "We need a reliable connection.": "Chúng ta cần đường truyền ổn định.",
 "The new policy supports families.": "Chính sách mới hỗ trợ các gia đình.",
 "A safety regulation changed.": "Một quy định về an toàn đã thay đổi.",
 "Parliament passed new legislation.": "Quốc hội đã thông qua luật mới.",
 "The local authority manages roads.": "Chính quyền địa phương quản lý đường sá.",
 "Schools will implement the plan.": "Các trường sẽ triển khai kế hoạch.",
 "Police enforce traffic laws.": "Cảnh sát thực thi luật giao thông.",
 "Farmers receive a subsidy.": "Nông dân được nhận một khoản trợ cấp.",
 "Tax relief offers an incentive.": "Việc giảm thuế tạo động lực khuyến khích.",
 "The plan is costly. It is, however, effective.": "Kế hoạch này tốn kém. Tuy nhiên, nó có hiệu quả.",
 "Costs rose. We therefore cut spending.": "Chi phí tăng. Vì thế, chúng tôi cắt giảm chi tiêu.",
 "It saves time and, moreover, reduces costs.": "Cách này tiết kiệm thời gian và hơn nữa còn giảm chi phí.",
 "We walked although it rained.": "Chúng tôi vẫn đi bộ dù trời mưa.",
 "Sales rose despite the crisis.": "Doanh số tăng bất chấp khủng hoảng.",
 "The train broke down. We were consequently late.": "Tàu bị hỏng. Vì thế chúng tôi đến muộn.",
 "Neighbouring regions were similarly affected.": "Các vùng lân cận cũng chịu ảnh hưởng tương tự.",
 "We took the bus instead.": "Thay vào đó, chúng tôi đi xe buýt.",
 "The museum opens on Saturdays.": "Bảo tàng mở cửa vào các ngày thứ Bảy.",
 "My sister opens her shop early.": "Chị tôi mở cửa hàng từ sớm.",
 "She walks home every evening.": "Tối nào cô ấy cũng đi bộ về nhà.",
 "They walk home at six.": "Họ đi bộ về nhà lúc sáu giờ.",
 "I sent him a message last night.": "Tối qua tôi đã gửi tin nhắn cho anh ấy.",
 "You sent me an email yesterday.": "Hôm qua bạn đã gửi email cho tôi.",
 "We saw the film last night.": "Tối qua chúng tôi đã xem bộ phim đó.",
 "Did he see the film?": "Anh ấy đã xem bộ phim đó chưa?",
 "Mia is checking her bag right now.": "Ngay lúc này Mia đang kiểm tra túi của mình.",
 "Look! Dad is checking the oil.": "Nhìn kìa! Bố đang kiểm tra dầu máy.",
 "The boys are swimming now.": "Các cậu bé đang bơi.",
 "I am cooking dinner right now.": "Tôi đang nấu bữa tối.",
 "It takes an hour.": "Việc đó mất một tiếng.",
 "I have an orange.": "Tôi có một quả cam.",
 "She studies at a university.": "Cô ấy học tại một trường đại học.",
 "He is an honest man.": "Anh ấy là người trung thực.",
 "How much water is left?": "Còn lại bao nhiêu nước?",
 "How much advice do you need?": "Bạn cần được tư vấn nhiều đến mức nào?",
 "We need two pieces of advice.": "Chúng tôi cần hai lời khuyên.",
 "How many books do you own?": "Bạn có bao nhiêu cuốn sách?",
 "We meet on Sunday mornings.": "Chúng tôi gặp nhau vào các sáng Chủ nhật.",
 "My exam is on Friday.": "Tôi thi vào thứ Sáu.",
 "The train leaves at noon.": "Tàu khởi hành lúc giữa trưa.",
 "I was born in April.": "Tôi sinh vào tháng Tư.",
 "Can you bring some bread?": "Bạn mang ít bánh mì đến được không?",
 "She can bring a friend.": "Cô ấy có thể dẫn theo một người bạn.",
 "They must wait here.": "Họ phải đợi ở đây.",
 "She cannot hear us.": "Cô ấy không nghe thấy chúng tôi.",
 "Mai runs faster than me.": "Mai chạy nhanh hơn tôi.",
 "My new bike is faster than yours.": "Xe đạp mới của tôi nhanh hơn xe của bạn.",
 "This plan is better than that one.": "Kế hoạch này tốt hơn kế hoạch kia.",
 "This is the longest road in town.": "Đây là con đường dài nhất thị trấn.",
 "My friends love their school.": "Các bạn tôi rất yêu trường mình.",
 "The twins share their toys.": "Hai bé sinh đôi chơi chung đồ chơi.",
 "These books are theirs.": "Những cuốn sách này là của họ.",
 "Call them tonight.": "Tối nay hãy gọi cho họ.",
 "There are three cats outside.": "Bên ngoài có ba con mèo.",
 "There are many shops nearby.": "Gần đây có nhiều cửa hàng.",
 "There is some milk left.": "Vẫn còn một ít sữa.",
 "There were two buses yesterday.": "Hôm qua có hai chuyến xe buýt.",
 "Please listen carefully to the instructions.": "Vui lòng lắng nghe kỹ hướng dẫn.",
 "She checked the figures carefully.": "Cô ấy đã kiểm tra các số liệu cẩn thận.",
 "The service was excellent.": "Dịch vụ rất tuyệt.",
 "She spoke clearly.": "Cô ấy nói rõ ràng.",
 "Each participant has a ticket.": "Mỗi người tham dự đều có một vé.",
 "Every employee has a locker.": "Mỗi nhân viên đều có tủ riêng.",
 "Neither of the doors is locked now.": "Hiện cả hai cửa đều không khóa.",
 "All of the desks are new.": "Tất cả bàn làm việc đều mới.",
 "The budget was approved by Kim in May 2020.": "Kim đã phê duyệt ngân sách vào tháng Năm năm 2020.",
 "Our design was approved by a panel last year.": "Một hội đồng đã phê duyệt thiết kế của chúng tôi vào năm ngoái.",
 "Both flights were cancelled yesterday.": "Cả hai chuyến bay đều bị hủy hôm qua.",
 "The parcels will be delivered soon.": "Các bưu kiện sẽ sớm được giao.",
 "I have worked here since graduation.": "Tôi làm việc ở đây từ khi tốt nghiệp đến nay.",
 "Both directors have worked here since 2019.": "Cả hai giám đốc đều làm việc ở đây từ năm 2019 đến nay.",
 "She has lived here for ten years.": "Cô ấy sống ở đây được mười năm rồi.",
 "He has not arrived yet.": "Anh ấy vẫn chưa đến.",
 "They enjoy using the library.": "Họ thích sử dụng thư viện.",
 "We finished using the printer.": "Chúng tôi dùng máy in xong rồi.",
 "Please avoid blocking the door.": "Vui lòng đừng chắn cửa.",
 "We look forward to meeting you.": "Chúng tôi mong được gặp bạn.",
 "We plan to extend the tour.": "Chúng tôi dự định kéo dài chuyến tham quan.",
 "They hope to extend the programme.": "Họ hy vọng kéo dài chương trình.",
 "The team plans to expand abroad.": "Nhóm dự định mở rộng hoạt động ra nước ngoài.",
 "We hope to return soon.": "Chúng tôi hy vọng sớm trở lại.",
 "He called because the invoice was wrong.": "Anh ấy gọi điện vì hóa đơn có sai sót.",
 "We waited because the bus was late.": "Chúng tôi phải đợi vì xe buýt đến muộn.",
 "We stopped because of the rain.": "Chúng tôi dừng lại vì trời mưa.",
 "The flight was late because it snowed.": "Chuyến bay bị trễ vì tuyết rơi.",
 "The woman who spoke is our CEO.": "Người phụ nữ vừa phát biểu là tổng giám đốc của chúng tôi.",
 "Anyone who applies must sign.": "Bất kỳ ai nộp đơn cũng phải ký tên.",
 "The woman whose car broke down called.": "Người phụ nữ có xe bị hỏng đã gọi điện.",
 "The firm which won is local.": "Công ty thắng cuộc là một doanh nghiệp địa phương.",
 "The interns taught themselves coding.": "Các thực tập sinh đã tự học lập trình.",
 "They prepared themselves for the test.": "Họ đã chuẩn bị cho bài kiểm tra.",
 "I repaired it myself.": "Tôi tự tay sửa nó.",
 "She introduced herself to us.": "Cô ấy đã tự giới thiệu với chúng tôi.",
 "Return the key by ten at the latest.": "Hãy trả chìa khóa chậm nhất là mười giờ.",
 "Finish this task by Monday at the latest.": "Hoàn thành việc này chậm nhất vào thứ Hai.",
 "The counter stays open until six.": "Quầy mở cửa đến sáu giờ.",
 "We replied within two days of receipt.": "Chúng tôi đã trả lời trong vòng hai ngày kể từ khi nhận được thư.",
 "If traffic increases, delays will follow.": "Nếu lưu lượng xe tăng, việc chậm trễ sẽ xảy ra.",
 "If the population increases, schools will need space.": "Nếu dân số tăng, các trường sẽ cần thêm không gian.",
 "If we hurry, we will catch the train.": "Nếu nhanh lên, chúng ta sẽ kịp chuyến tàu.",
 "Unless it rains, we will walk.": "Nếu trời không mưa, chúng ta sẽ đi bộ.",
 "If cities had more trees, they would be cooler.": "Nếu các thành phố có nhiều cây hơn thì sẽ mát hơn.",
 "If I had a grant, I would study abroad.": "Nếu được tài trợ, tôi sẽ đi du học.",
 "If I were you, I would wait.": "Nếu là bạn, tôi sẽ đợi.",
 "If it were cheaper, I would buy it.": "Nếu nó rẻ hơn, tôi sẽ mua.",
 "If the sample had been larger, results would have differed.": "Nếu mẫu nghiên cứu lớn hơn thì kết quả đã khác.",
 "If the trial had been longer, we would have learnt more.": "Nếu thử nghiệm kéo dài hơn, chúng ta đã biết thêm nhiều điều.",
 "If she had called, we would have left earlier.": "Nếu cô ấy gọi điện thì chúng tôi đã đi sớm hơn.",
 "Had I known, I would have told you.": "Nếu biết trước, tôi đã nói với bạn rồi.",
 "Despite limited funding, the study succeeded.": "Dù kinh phí hạn chế, nghiên cứu vẫn thành công.",
 "Despite rising costs, prices remained low.": "Dù chi phí tăng, giá vẫn ở mức thấp.",
 "Although she was tired, she continued.": "Dù mệt, cô ấy vẫn tiếp tục.",
 "Despite arriving late, we joined in.": "Dù đến muộn, chúng tôi vẫn tham gia.",
 "The report, which covers Asia, is online.": "Báo cáo về châu Á này đã có trên mạng.",
 "The method, which was costly, worked.": "Phương pháp đó tuy tốn kém nhưng đã có hiệu quả.",
 "Dr Lee, who teaches here, is retiring.": "Tiến sĩ Lee, người dạy ở đây, sắp nghỉ hưu.",
 "It snowed, which delayed us.": "Tuyết rơi khiến chúng tôi bị chậm trễ.",
 "Data collected by the team revealed a trend.": "Dữ liệu do nhóm thu thập cho thấy một xu hướng.",
 "Samples collected by divers contained plastic.": "Các mẫu do thợ lặn thu thập có chứa nhựa.",
 "People living near roads reported noise.": "Người dân sống gần đường phản ánh về tiếng ồn.",
 "The results published yesterday were surprising.": "Kết quả được công bố hôm qua gây bất ngờ.",
 "Rarely does a single study prove causation.": "Hiếm khi chỉ một nghiên cứu có thể chứng minh quan hệ nhân quả.",
 "Seldom does a policy satisfy everyone.": "Hiếm có chính sách nào làm hài lòng tất cả mọi người.",
 "Never have I seen such growth.": "Tôi chưa từng thấy mức tăng trưởng như vậy.",
 "Only then did we understand.": "Mãi đến lúc đó chúng tôi mới hiểu.",
 "The denser the city, the higher the demand.": "Thành phố càng đông đúc thì nhu cầu càng cao.",
 "The larger the sample, the higher the expense.": "Mẫu càng lớn thì chi phí càng cao.",
 "The more we practise, the better we become.": "Càng luyện tập, chúng ta càng tiến bộ.",
 "The longer we wait, the worse it gets.": "Càng đợi lâu, tình hình càng tệ.",
 "There were fewer respondents than before.": "Số người trả lời khảo sát ít hơn trước.",
 "Rural areas have fewer clinics than cities.": "Ở nông thôn có ít phòng khám hơn ở thành phố.",
 "We now use less fuel than before.": "Hiện chúng ta dùng ít nhiên liệu hơn trước.",
 "There are fewer jobs than before.": "Số việc làm ít hơn trước đây.",
 "By the time data arrived, the trial had ended.": "Khi dữ liệu được chuyển đến thì thử nghiệm đã kết thúc.",
 "By the time we intervened, the drought had ended.": "Khi chúng tôi can thiệp thì đợt hạn hán đã chấm dứt.",
 "They had already left before we arrived.": "Họ đã đi trước khi chúng tôi đến.",
 "She realised she had left the key at home earlier.": "Cô ấy nhận ra mình đã để quên chìa khóa ở nhà.",
 "My neighbour studies English every morning.": "Hàng xóm của tôi học tiếng Anh mỗi sáng.",
 "Did the bus arrive on time yesterday?": "Hôm qua xe buýt có đến đúng giờ không?",
 "We waited for an hour outside.": "Chúng tôi đã đợi bên ngoài một tiếng.",
 "Her birthday is on 12 August.": "Sinh nhật cô ấy là ngày 12 tháng Tám.",
 "This puzzle is easier than the last one.": "Câu đố này dễ hơn câu trước.",
 "The accountant checked the totals carefully.": "Kế toán đã kiểm tra kỹ các tổng số.",
 "Each of these offices has a printer.": "Mỗi văn phòng này đều có một máy in.",
 "The keys were returned by a visitor yesterday.": "Một vị khách đã trả lại chùm chìa khóa hôm qua.",
 "We have known each other since 2018.": "Chúng tôi quen nhau từ năm 2018 đến nay.",
 "The buyer suggested ordering a smaller quantity.": "Bên mua đề nghị đặt số lượng ít hơn.",
 "If we had left earlier, we would have caught the ferry.": "Nếu khởi hành sớm hơn, chúng ta đã kịp chuyến phà.",
 "Despite the sharp rise in prices, demand stayed strong.": "Dù giá tăng mạnh, nhu cầu vẫn cao.",
 "The river, which runs through both towns, flooded.": "Con sông chảy qua cả hai thị trấn đã tràn bờ.",
 "Not until the next day did they discover the error.": "Mãi đến hôm sau họ mới phát hiện ra lỗi.",
 "The new engine consumes less fuel than the old one.": "Động cơ mới tiêu thụ ít nhiên liệu hơn động cơ cũ.",
 "I am a student.": "Tôi là học sinh.",
 "She is at home.": "Cô ấy đang ở nhà.",
 "They are friends.": "Họ là bạn bè.",
 "He works here.": "Anh ấy làm việc ở đây.",
 "We play tennis.": "Chúng tôi chơi quần vợt.",
 "Does she like tea?": "Cô ấy có thích trà không?",
 "I don't eat meat.": "Tôi không ăn thịt.",
 "She can swim.": "Cô ấy biết bơi.",
 "There is a book.": "Có một cuốn sách.",
 "I went home yesterday.": "Hôm qua tôi đã về nhà.",
 "He is reading.": "Anh ấy đang đọc sách.",
 "I have lived here for two years.": "Tôi sống ở đây được hai năm rồi.",
 "I saw an owl.": "Tôi đã nhìn thấy một con cú.",
 "She has two children.": "Cô ấy có hai con.",
 "These are my keys.": "Đây là chìa khóa của tôi.",
 "That bag is mine.": "Chiếc túi kia là của tôi.",
 "Please help me.": "Làm ơn giúp tôi.",
 "We met on Monday.": "Chúng tôi đã gặp nhau vào thứ Hai.",
 "I get up at six.": "Tôi thức dậy lúc sáu giờ.",
 "It rains in July.": "Tháng Bảy trời hay mưa.",
 "Did you see him?": "Bạn có thấy anh ấy không?",
 "We were late.": "Chúng tôi đã đến muộn.",
 "He didn't call.": "Anh ấy đã không gọi.",
 "I will call you.": "Tôi sẽ gọi cho bạn.",
 "She wants to leave.": "Cô ấy muốn đi khỏi đây.",
 "I enjoy cooking.": "Tôi thích nấu ăn.",
 "She sings beautifully.": "Cô ấy hát rất hay.",
 "This car is faster.": "Chiếc xe này nhanh hơn.",
 "It is the best option.": "Đó là phương án tốt nhất.",
 "How much rice is left?": "Còn lại bao nhiêu gạo?",
 "There are fewer cars.": "Có ít ô tô hơn.",
 "I have never flown.": "Tôi chưa bao giờ đi máy bay.",
 "The note was written.": "Mẩu giấy nhắn đã được viết xong.",
 "If it rains, I will stay home.": "Nếu trời mưa, tôi sẽ ở nhà.",
 "She asked where I lived.": "Cô ấy hỏi tôi sống ở đâu.",
 "I look forward to meeting you.": "Tôi mong được gặp bạn."
}
function spokenTranslation(src){
 if(!src)return ''
 if(Object.hasOwn(listeningTranslations,src))return listeningTranslations[src]
 const exact=typeof spokenVi==='undefined'?'':spokenVi.get(src)
 if(exact)return exact
 if(spokenTranslation.size!==deck.length){
  const index=new Map()
  for(const w of deck){
   if(w.vi&&!index.has(w.en))index.set(w.en,w.vi)
   const vi=w.translation||pictureTranslations[w.photo]
   if(vi&&w.example&&!index.has(w.example))index.set(w.example,vi)
  }
  spokenTranslation.index=index
  spokenTranslation.size=deck.length
 }
 return spokenTranslation.index.get(src)||''
}
function spokenBlock(src,vi=spokenTranslation(src),fold=false){
 if(!src)return ''
 const html='<section class="spokenReview"><strong>Lời thoại</strong><p lang="en">'+safe(src.replaceAll('|','\n'))+'</p>'+
 (vi?'<strong>Bản dịch</strong><p lang="vi">'+safe(vi)+'</p>':'')+'</section>'
 return fold?'<details><summary>Lời thoại và bản dịch</summary>'+html+'</details>':html
}
function spokenFeedback(src,answer,pending=[],vi){
 if(!src)return ''
 if(!pending.length)return spokenBlock(src,vi)
 const clean=x=>' '+String(x).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
 const key=clean(answer)
 const lines=src.split(/\||\n|(?<=[.!?])\s+/).map(x=>x.trim())
 const matches=lines.filter(x=>clean(x).includes(key))
 if(key.length>=5&&matches.length===1&&lines.length>1&&pending.every(x=>String(x).length>2)){
  const line=matches[0]
  if(!pending.some(a=>clean(line).includes(clean(a)))&&typeof spokenVi!=='undefined'&&spokenVi.has(line)&&line.length<130)
   return spokenBlock(line,spokenVi.get(line))
 }
 return '<small>Hoàn thành nhóm câu để xem toàn bộ lời thoại và bản dịch.</small>'
}
