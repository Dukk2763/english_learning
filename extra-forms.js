// Only trusted, locally authored text enters the test renderer.
const sceneData=lines(`141|The window is closed.|Cửa sổ đang đóng.
143|A chair has a padded seat.|Ghế có đệm ngồi.
170|A book is shown close up.|Cuốn sách được chụp cận cảnh.
173|A pen can be seen in the foreground.|Có bút ở tiền cảnh.
176|Two paper clips are on a book.|Hai kẹp giấy nằm trên sách.
180|A woman is using a telephone.|Người phụ nữ đang dùng điện thoại.
191|A double-decker bus is on the road.|Xe buýt hai tầng đang ở trên đường.
192|A bicycle is shown outdoors.|Có xe đạp ở ngoài trời.
193|A man is riding a motorcycle.|Người đàn ông đang đi xe máy.
194|A taxi is visible.|Có một chiếc taxi.
195|A train is visible in the picture.|Trong ảnh có một đoàn tàu.
196|Part of an aircraft wing is visible.|Có thể thấy một phần cánh máy bay.
197|A ship is at a dock.|Tàu ở bến cảng.
198|A helicopter can be seen.|Có trực thăng trong ảnh.
240|A soccer ball is on the playing field.|Bóng đá nằm trên sân.
243|A woman is holding a tennis racket.|Người phụ nữ cầm vợt tennis.
255|A microphone is shown close up.|Đây là ảnh cận cảnh micrô.
280|Someone is holding a hammer.|Có người cầm búa.
283|A power saw is being used to cut wood.|Máy cưa đang được dùng để cắt gỗ.
284|An axe is embedded in a tree stump.|Lưỡi rìu cắm vào gốc cây.
288|A padlock is visible.|Có một ổ khóa móc.
511|A thermometer has been placed in a cup.|Nhiệt kế được đặt trong cốc.
519|A pair of crutches is leaning against a wall.|Đôi nạng tựa vào tường.
560|The bag has a woven surface.|Bề mặt túi được đan.
563|Someone is carrying a briefcase.|Có người cầm cặp tài liệu.
564|A lipstick is on display.|Có một thỏi son.
612|There is some food on a fork.|Có thức ăn trên nĩa.
613|A metal bottle is near someone's hand.|Chai kim loại gần tay một người.
625|A magnifying glass is against a yellow background.|Kính lúp trên nền vàng.
649|A number is displayed on a wall.|Một con số trên tường.
768|Roller skates can be seen.|Ảnh có giày trượt patin.
892|Several discs reflect different colors.|Các đĩa phản chiếu nhiều màu.
1020|The inside of an airport is shown.|Ảnh chụp bên trong sân bay.
1043|An umbrella is near a water dispenser.|Ô để gần cây nước.
1225|Threads are arranged on factory equipment.|Sợi được xếp trên thiết bị nhà máy.
1340|Paper is visible in a printer.|Có giấy trong máy in.
1344|A projector has been mounted overhead.|Máy chiếu được gắn trên cao.
1380|A man is signing a document.|Người đàn ông đang ký tài liệu.
1504|Someone is using a cash machine.|Có người dùng máy ATM.
1671|A couch is in a living area.|Có ghế sofa trong phòng khách.
1758|Boxes are stored in a warehouse.|Các thùng hàng được lưu trong kho.
1838|Rows of seats are inside an airplane.|Các hàng ghế bên trong máy bay.
1970|Hands are positioned over a keyboard.|Hai bàn tay ở trên bàn phím.
2141|A wind turbine is visible.|Có một tua bin gió.
2196|People are working the soil.|Mọi người đang làm đất.
2204|A crowd has gathered in the street.|Đám đông tụ tập trên phố.
2305|Students are in a classroom.|Học sinh ở trong lớp học.
2500|A person is looking through a microscope.|Có người đang nhìn qua kính hiển vi.`)
const venues='Harbor Millbrook Redwood Summit Riverside Maple Parkside Westlake Brighton Central Eastwood Lakeside Brookfield Cedar Ashford Hillcrest Elm Oakwood Beacon Greenfield Norwood Kingsley Richmond Northgate Southbank Georgetown'.split(' ')
const events='seminar|exhibition|conference|workshop|inspection|rehearsal|training session|fundraiser|reception|interview|tour|briefing|market|lecture|orientation|demonstration|auction|festival|presentation|book fair|board meeting|open day|ceremony|banquet|competition|concert'.split('|')
const weekdays='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')
const rooms='garden studio theater library gallery auditorium courtyard gym lobby cafeteria terrace basement'.split(' ')
const staffRoles='coordinator manager director secretary assistant supervisor consultant technician designer accountant editor receptionist'.split(' ')
const objectsPlus='badges brochures tickets forms schedules notebooks folders passes maps samples labels posters'.split(' ')
const reasons=['the main hall is being painted','the morning train was canceled','the sound system needs repairs','more visitors registered than expected','heavy rain is forecast','the guest speaker is arriving late','the heating has failed','a safety check is taking longer than expected']
const noticeActions=['send a revised schedule','check the guest list','print the new signs','inform the catering team','update the website','call the invited speakers','contact the volunteers','reserve extra chairs']
function facts(n,j){
 const title=venues[(j+n*3)%26]+' '+events[j%26]
 const day=weekdays[(j+n)%7],later=weekdays[(j+n+1)%7]
 const room=rooms[(n+j*5)%12],alt=rooms[(n+j*5+2)%12]
 const staff=staffRoles[(n*3+j)%12],item=objectsPlus[(n+j)%12]
 return {title,day,later,room,alt,staff,item,reason:reasons[(n+j)%8],action:noticeActions[(n+3*j)%8]}
}
function pickPlus(prompt,answer,options,reason){
 const distractors=mix(options.filter(x=>x!==answer)).slice(0,3)
 return Q(prompt,[answer,...distractors].join('/'),reason+' Đáp án: '+answer+'.')
}
function toeAudio(n,s){
 s.n=0;s.blocks=[]
 for(let j=0;j<6;j++){
  const [id,correct,tip]=sceneData[n*6+j]
  const other=mix(['A boat is sailing under a bridge.','Workers are painting a fence.','A horse is pulling a cart.','A waiter is pouring tea.','A passenger is opening a suitcase.','An umbrella is being repaired.','Tools are hanging from a ladder.','A table is being set for dinner.','A man is washing a car.','Flowers are being arranged in a vase.']).slice(0,3)
  heard(s,1,'',[correct,...other].join('/'),tip+' Phân biệt đồ vật nhìn thấy với hành động chỉ được nhắc trong phương án.',`photos/${10000+Number(id)}.jpg`)
 }
 for(let j=0;j<25;j++){
  const {title,day,room,staff,item,action}=facts(n,j)
  const turns=[
   [`Where will the ${title} be held?`,`In the ${room}.`,`On ${day}.`,'It lasted two hours.','Where yêu cầu nơi tổ chức. In the nêu địa điểm, còn On đi với ngày và lasted chỉ thời lượng.'],
   [`When is the ${title} scheduled?`,`This ${day}.`,'Only ten minutes.','By the entrance.','When hỏi lịch tổ chức nên chọn ngày. Ten minutes đo thời lượng, còn by the entrance mô tả nơi chốn.'],
   [`Who is in charge of the ${title}?`,`Our ${staff}.`,`In the ${room}.`,`The ${item} are ready.`,'In charge of nghĩa là chịu trách nhiệm. Who đòi hỏi người phụ trách, không phải phòng tổ chức hay tình trạng vật tư.'],
   [`Could you ${action} for the ${title}?`,'Of course, right after lunch.','I was there last week.','It costs ten dollars.','Could you mở đầu lời nhờ. Of course là đồng ý và right after lunch hẹn lúc thực hiện. Giá tiền và việc tuần trước không đáp lại yêu cầu.'],
   [`How many ${item} do we need for the ${title}?`,`About ${25+n+j}.`,'In about two days.','At the main desk.','How many yêu cầu số vật cần chuẩn bị. About trước con số nghĩa là xấp xỉ. In about two days lại trả lời bao giờ, còn main desk là địa điểm.'],
   [`Why was the ${title} postponed?`,'The venue was unavailable.',`In the ${room}.`,'It lasted all day.','Postponed nghĩa là bị hoãn. Venue was unavailable giải thích không có địa điểm sử dụng. Tên phòng và thời lượng không phải lý do.'],
   [`Has anyone ordered the ${item} for the ${title}?`,`The ${staff} did that yesterday.`,'In alphabetical order.','Just around the corner.','Did that thay cho hành động đặt hàng đã nêu. In alphabetical order nói về thứ tự chữ cái, đánh lạc hướng bằng nghĩa khác của order.'],
   [`Which room should I book for the ${title}?`,`The ${room} has enough space.`,'I read it yesterday.','Next month, probably.','Book là động từ đặt phòng. Has enough space giải thích tại sao chọn phòng đó. Đọc sách và tháng sau không xác định phòng cần đặt.']]
  const [stem,a,b,c,e]=turns[(j+n)%8]
  heard(s,2,stem,[a,b,c].join('/'),e+' '+a)
 }
 for(let j=0;j<23;j++){
  const {title,day,later,room,alt,staff,item,reason,action}=facts(n,j)
  const audio=(j<13?[
   `Did you print the invitations for the ${title} yet?|Just a proof. Why?|Well, ${reason}. We're switching to ${later} in the ${alt}.|Good thing I asked. I'll have the ${item} with me. Who can help if I get stuck?|Our ${staff}. Oh, and could you ${action} before lunch?`,
   `I'm outside the ${room}. I thought the ${title} was today.|Didn't you get my message? We had to postpone it because ${reason}. Come back on ${later}.|Same room?|No, the ${alt}. Bring your ${item} and ask the ${staff} if you need a hand.|All right. I'll ${action} as soon as I get back.`,
   `Before I ${action}, can we double-check the arrangements for the ${title}?|Sure. Cross out ${day} and write ${later}. The ${alt} is booked for us now.|What happened?|Apparently ${reason}. Don't forget your ${item}. The ${staff} can answer any other questions.`,
   `I've packed the ${item} for the ${title}. Anything else?|Yes, please ${action}. I just got off the phone with the venue. It turns out ${reason}.|Does that affect our booking?|It does. We've got the ${alt} on ${later} instead. The ${staff} will be there to help.`,
   `Can you put me through to someone about the ${title}?|The ${staff} handles enquiries. Is it about the change of venue?|Yes, I'm still seeing the ${room} on my calendar.|That's out of date. Since ${reason}, we're meeting in the ${alt} on ${later}. Please bring your ${item}.|Thanks. I'll ${action} right away.`,
   `I can ${action} if you take care of the refreshments.|That would be great. Could you also bring your ${item} to the ${title}?|Of course. Is ${day} still good?|Actually, ${reason}. It's now on ${later} in the ${alt}. Talk to the ${staff} if there's a problem.`
  ]:[
   `A quick update for those helping with the ${title}. We've secured the ${alt} for ${later}. The original arrangements fell through because ${reason}. Please bring your ${item} when you arrive. Before then, would someone ${action}? Questions should go to the ${staff}.`,
   `You've reached the recorded information line for the ${title}. As ${reason}, the date printed on your invitation is no longer valid. Please join us on ${later} in the ${alt} and bring your ${item}. Volunteers, please ${action}. To speak with the ${staff} for assistance, stay on the line.`,
   `Hello, it's Kim. I'm on my way to the ${alt} to set up for the ${title} on ${later}. Could you ${action} for me? The ${staff} is available if you have any questions. I know it's short notice, but ${reason}. And one last thing. We'll need you to bring your ${item}.`,
   `The next item on our agenda is the ${title}. Some of you have asked why we can't go ahead on ${day}. Well, ${reason}. We've arranged to use the ${alt} on ${later} instead. Your ${item} will be needed on the day. Please ${action} this afternoon. Our ${staff} can help with any enquiries.`,
   `Thanks for signing up for the ${title}. When you arrive on ${later}, head straight to the ${alt}. Bring your ${item} with you. The change was necessary because ${reason}. If you need directions, contact our ${staff}. We're also asking volunteers to ${action}.`
  ])[j<13?(j+n)%6:(j+n)%5]
  const questions=[
   pickPlus('Where will the event take place?',alt,rooms,'Chú ý địa điểm thay thế. Phòng ban đầu là '+room+'.'),
   pickPlus('Why did the plan change?',reason,reasons,'Đối chiếu nguyên nhân với lời giải thích của người nói.'),
   pickPlus('What should be brought to the event?',item,objectsPlus,'Bring chỉ đồ cần mang theo.'),
   pickPlus('On which day will the event take place?',later,weekdays,'Lịch cũ là '+day+', cần chọn lịch mới.'),
   pickPlus('Who will be there to assist?',staff,staffRoles,'Nghe chức danh người có thể hỗ trợ.'),
   pickPlus('What action is requested?',action,noticeActions,'Tìm việc cần làm ngoài việc mang '+item+'.')]
  block(s,j<13?3:4,'',audio,[0,1,2].map(k=>questions[k*2+((n+j+k)%2)]))
 }
}
const researchThemes='urban gardens|coastal birds|night buses|library visits|school meals|city trees|river paths|home energy|local markets|rainwater tanks|cycle routes|student housing|museum tours|public parks|community music|walking groups|historic buildings|wildflower fields|food waste|solar panels|shared offices|village shops|language classes|sports clubs|street lighting|reusable cups|remote work|bus shelters|neighborhood festivals|repair cafes|wildlife corridors|electric bicycles'.split('|')
function academicAudio(n,s){
 s.n=0;s.blocks=[]
 for(let j=0;j<4;j++){
  const k=n*4+j,{day,later,room,staff,item}=facts(n,k)
  const topic=researchThemes[k],month='January February March April May June July August September October November December'.split(' ')[(k+n)%12]
  const city=venues[k%26],price=18+k,total=65+k*3,method=['interviews','surveys','diaries','photographs'][n%4]
  const color=['green','blue','orange','yellow','purple','white','pink','red'][n]
  const details=[
   ['District',city,`The district we chose for the work on ${topic} is ${city}.`],
   ['Starting month',month,`Our first session will take place in ${month}, rather than December of last year.`],
   ['Final meeting day',later,`We considered ${day}, but the only suitable day is ${later}.`],
   ['Meeting place at the center',room,`Please meet us in the ${room} at the community center.`],
   ['Staff member to ask for',staff,`At the entrance, ask for our ${staff}.`],
   ['Number of participants',String(total),`Our original target was fifty people. In the end, ${total} participants signed up.`],
   ['Items to collect',item,`Everyone will need to collect their ${item} before we start.`],
   ['Material budget per person in dollars',String(price),`The material budget is ${price} dollars per person. That excludes transport.`],
   ['Colour of the team folder',color,`Use the ${color} folder for your team. The black one is for the staff.`],
   ['Main source of information',method,`We decided against using newspaper reports. Our main source of information will be ${method}.`]]
  const intro=['Hello, I am calling about joining your project on ','Welcome to this briefing about ','Can we go through our research plan for ','This lecture will examine the design of a field study on '][j]+topic+(j%2?' .':'?')
  const questions=['Which neighbourhood are you covering?','When do we start?','And which day did you settle on for the last meeting?','Where exactly should I go?','Who should I speak to when I arrive?','Did you get enough volunteers?','What do we need to pick up?','How much can each of us spend on materials?','Which folder is ours?','Where will most of the evidence come from?']
  const context=[
   'My balcony crop failed last year. I wonder how much difference a few hours of shade can make.',
   'The beach looks empty from the road. Down on the sand the tracks tell a different story.',
   'One of the drivers let me ride along after midnight. The last stop was surprisingly busy.',
   'Borrowing a book used to be the main reason for visiting. Today people come in to study or simply to sit somewhere warm.',
   'Our kitchen weighs the leftovers every afternoon, but nobody records what was on the menu.',
   'You can see the difference between the two rows of trees even from the bus.',
   'I nearly hit a pedestrian on that bend last week. We both had to stop.',
   'A bill can fall even when a household uses more power. Think about how a change in price might affect the figures.'
  ][k%8]
  const lead=k<8?context:[
   `The field notes on ${topic} have just arrived. Could we go over the arrangements?`,
   `Before you head out to study ${topic}, let me explain what your first visit will involve.`,
   `My draft on ${topic} still has a few gaps. Can I check the practical details with you?`,
   `In today's case study on ${topic}, the most interesting decisions were made before a single observation was recorded.`
  ][j]
  const turns=j%2?[intro+' '+lead]:[intro+' '+lead+' '+questions[0]]
  details.forEach(([label,a,line],i)=>{
   if(i&&! (j%2))turns.push(questions[i])
   turns.push(line)
  })
  const audio=turns.join('|')
  block(s,j+1,'',audio,details.map(([label,a,line])=>Q(label+' — ____',a,'Dẫn chứng “'+line+'” Điền một từ hoặc số cho mục '+label+'.')))
 }
}
const workplaceDocs=[
 [
  "Building access",
  "The lock on the @ has been replaced. Your old key will still open the front gate. Please collect a replacement key from the # by % and return the old one in the envelope provided.",
  "What has changed?~A lock on the premises~The front gate~Office hours~A postal address~Chìa cũ vẫn mở cổng chính, chỉ khóa khu vực bên trong đã đổi.",
  "Who hands out the new keys?~#~collect a replacement key from"
 ],
 [
  "Travel desk",
  "Your flight on % is confirmed. We could not reserve a window seat, but the airline has put you on its waiting list for one. Please send your boarding pass to the # when you return.",
  "What is still uncertain?~The seat assignment requested~The travel date~Whether the flight was booked~Whether proof of travel is required~Chuyến bay đã xác nhận nhưng chỗ bên cửa sổ vẫn phải chờ.",
  "Who needs a document after the trip?~#~send your boarding pass"
 ],
 [
  "Print order",
  "We can have the @ brochures ready by % if we receive the revised logo today. The price includes folding but excludes delivery. Please ask the # to check the proof before we start the presses.",
  "What must be supplied today?~An updated logo~A delivery van~A payment receipt~An address list~Điều kiện sau if là nhận logo đã chỉnh trong hôm nay.",
  "Which service costs extra?~Delivery~Printing the logo~Folding~Checking the proof~Excludes delivery nghĩa là giao hàng chưa nằm trong giá.",
  "Who should review the sample?~#~check the proof"
 ],
 [
  "Lost property",
  "A laptop bag was left in the @ after the safety briefing. To claim it, describe the contents to the #. Anything unclaimed by % will be sent to our central storage facility.",
  "Where was the bag found?~@~left in",
  "How can the owner identify the bag?~List the items inside~Pay a fee~Show a ticket~Call the police~Describe the contents yêu cầu mô tả đồ bên trong.",
  "When does the claim period at this site end?~%~unclaimed by"
 ],
 [
  "Library bulletin",
  "Our book exchange opens on % in the @. Bring up to three novels in good condition. We cannot accept textbooks or magazines this time. You may browse even if you have nothing to donate.",
  "Which items are welcome?~Used novels~Old magazines~School textbooks~Newspapers~Novels in good condition là tiểu thuyết còn tốt.",
  "Where will the exchange take place?~@~exchange opens",
  "What may visitors do without bringing books?~Look around~Reserve a desk~Borrow equipment~Join a lecture~Browse là xem qua các sách có sẵn."
 ],
 [
  "Catering request",
  "Please move the coffee service to the @. Our clients will arrive on % with their own lunches, so cancel the sandwiches but keep the fruit order. The # has approved the revised menu.",
  "What is no longer needed?~Sandwiches~Coffee~Fruit~Fresh fruit juice~Cancel áp dụng cho sandwiches, còn fruit được giữ lại.",
  "Where will drinks be served?~@~move the coffee service",
  "Who agreed to the menu change?~#~approved the revised menu"
 ],
 [
  "Repair log",
  "The microphone in the @ works with a cable, but its battery no longer holds a charge. A spare will arrive on %. Until then please speak to the # if you need to borrow a cable.",
  "What problem was reported?~A battery runs down~A screen flickers~A key is missing~A cable is broken~No longer holds a charge nghĩa là pin không giữ được điện.",
  "When is a replacement expected?~%~will arrive",
  "Who lends out cables?~#~borrow a cable"
 ],
 [
  "Volunteer rota",
  "We still need two people to greet new students in the @ on %. The afternoon team is complete. If you can cover the morning shift, contact the # before leaving today.",
  "Which shift needs help?~The morning shift~The afternoon shift~The night shift~The evening shift~Ca chiều đã đủ người, ca sáng còn thiếu.",
  "Where will volunteers welcome students?~@~greet new students",
  "Who collects offers of help?~#~contact"
 ],
 [
  "Facilities survey",
  "Several employees asked for more comfortable seating in the @. Two sample chairs will be available there on %. Try both and email your preference to the #. We will order the model with more votes.",
  "Why are two chairs being provided?~To compare models~To replace broken furniture immediately~To accommodate visitors~To photograph them for a catalogue~Try both và preference cho thấy nhân viên sẽ so sánh hai mẫu.",
  "When can staff try the chairs?~%~sample chairs",
  "Where are the samples displayed?~@~available there"
 ],
 [
  "Studio booking",
  "We have reserved the @ on % for a staff portrait. Wear plain colours and leave your name badge at your desk. The photographer will send a private link to each participant.\n\nUpdate from the # — The first session is full. Anyone without a time slot should join the afternoon group.",
  "What is being organised?~A photo session~A uniform sale~A design contest~An interview~Staff portrait là ảnh chân dung nhân viên.",
  "Which location has been booked?~@~reserved",
  "How will participants receive their images?~Through individual links~On paper~By post~On a public website~Private link to each participant là đường dẫn riêng.",
  "When should people without appointments attend?~In the afternoon~Before breakfast~At noon exactly~In the evening~Anyone without a time slot là người chưa đặt giờ."
 ],
 [
  "Workshop invitation",
  "Learn how to restore wooden furniture in the @ on %. The standard fee is $P. Members save $D each. Tools are provided, but bring an apron.\n\nNote from the # — Please use the west stairs. The lift is reserved for moving furniture.",
  "What will participants learn?~Furniture repair~Cooking~Lift maintenance~Clothing design~Restore wooden furniture là phục hồi đồ gỗ.",
  "What should they supply?~An apron~A hammer~A seat~Paint~Bring an apron là tự mang tạp dề.",
  "Where is the workshop?~@~restore wooden furniture",
  "Which route is recommended?~The west stairs~The lift~The loading bay~The east gate~Lift dành riêng cho việc vận chuyển đồ.",
  "How much does a member pay?~$~Members save"
 ],
 [
  "Food cooperative",
  "This week's vegetable boxes are $P each, with $D off for members. Pick up your box in the @ on %. Return last week's empty box to reduce waste.\n\nMessage from the # — The farm has run out of carrots. Each box will contain extra beans instead.",
  "What has been substituted for carrots?~Beans~Rice~Apples~Potatoes~Instead đánh dấu thực phẩm thay thế.",
  "What are customers encouraged to reuse?~Containers~Coupons~Labels~Receipts~Return last week's empty box nhằm tái sử dụng hộp.",
  "When is collection?~%~Pick up",
  "Where are orders collected?~@~your box in",
  "What is the member price per box?~$~off for members"
 ],
 [
  "Film society",
  "Our next documentary explores life on a fishing boat. Tickets cost $P, with a discount of $D per member. Join us on % in the @.\n\nEmail from the # — The director will answer questions by video after the screening.\n\nBooking confirmation — Group of N members, paid in full. No booking fee.",
  "What is the film about?~Work at sea~Mountain travel~Urban transport~An art school~Fishing boat chỉ công việc trên biển.",
  "Where will the audience gather?~@~Join us",
  "Who sent the email?~#~Email from",
  "How will the director participate?~By video~In person~By letter~Through a recorded speech before the film~Sau buổi chiếu đạo diễn trả lời qua video.",
  "How much did the group pay?~*~paid in full"
 ],
 [
  "Language centre",
  "The conversation class meets in the @ on %. The regular rate is $P per person. Club members receive $D off each place.\n\nReminder from the # — Bring a photograph of your hometown for a short talk. There is no written homework.\n\nInvoice — N club members, one class each, no additional charges.",
  "What skill is being practised?~Speaking~Essay writing~Photography~Bookkeeping~Conversation và short talk đều chỉ hoạt động nói.",
  "What is needed for the talk?~A photo~A map~A written report~A dictionary~Bring a photograph là mang một tấm ảnh.",
  "When does the class meet?~%~class meets",
  "Who issued the reminder?~#~Reminder from",
  "What amount is due on the invoice?~*~one class each"
 ],
 [
  "Art club sale",
  "Signed prints of the old harbour are available at $P each. Members receive $D off each print. Collect orders from the @ on %.\n\nNote from the # — Please bring a tube to protect your purchase. Frames are sold separately.\n\nOrder slip — N prints at the member rate. Frames requested: none.",
  "What is offered for sale?~Signed artwork~A guidebook~Boat tickets~Camera equipment~Signed prints là các bản in có chữ ký.",
  "What should buyers bring?~A protective tube~A camera~A frame~A drawing pad~Bring a tube để bảo vệ tranh.",
  "Where is the collection point?~@~Collect orders",
  "Which day is specified for pickup?~%~Collect orders",
  "How much is this order worth?~*~Frames requested: none"
 ]
]
const workplaceDetails=lines(`Who is responsible ___ checking the seals on refrigerated trucks?|We need a ___ pallet than this one for the motor.|Please clear aisle six ___ the end of the shift.|Dispatch has ___ printed all 400 labels.|We plan ___ a driver with a forklift license.|Send the damaged cartons back to ___.|The loading bay stayed dry ___ the heavy rain.|Only half the trucks arrived ___ time last week.|For a replacement manifest, ___ the dispatch desk.|Our last shipment left two hours ___.|The warehouse has doubled ___ storage capacity.|The reversing alarm must sound ___ enough to alert pedestrians.|Leave a gap between pallets ___ air can circulate.|The last crate ___ weighed yesterday.|Are you interested in ___ how to drive a forklift?|Attach a short ___ of the damage to your claim.|Bay four has been closed ___ January.|Can a shift leader ___ overtime?|The next truck is due ___ an hour.|Check the collection times on ___ website.
Reception is responsible ___ arranging airport transfers.|Is the corner suite ___ than the garden suite?|Guests must settle their bills ___ noon on departure day.|Someone has ___ claimed the blue suitcase.|Does the hotel plan ___ a full-time pianist?|A guest mailed the missing room key to ___.|Every room was booked ___ the rail strike.|The shuttle rarely leaves ___ time in winter.|For help with theater tickets, ___ the concierge.|The honeymoon suite was renovated six months ___.|The hotel offers free parking to ___ guests.|A guest in the hallway was talking ___ enough to wake us.|Hang this card outside ___ housekeeping knows you need towels.|A wallet ___ found beside the pool yesterday.|Our receptionists are interested in ___ basic sign language.|Could you give me a ___ of your lost bag?|The spa has been open daily ___ April.|Only the duty manager can ___ a late checkout.|Your taxi will be here ___ an hour.|Photos of each suite appear on ___ website.
Every operator is responsible ___ cleaning one machine.|The replacement gear is slightly ___ than the original.|Finish the pressure test ___ the end of the day.|The supplier has ___ shipped the missing bolts.|The plant plans ___ six apprentices in June.|The testing laboratory returned the samples to ___.|Production continued ___ a shortage of steel.|Did the spare parts arrive ___ time?|To order protective glasses, ___ the safety office.|This belt was installed just three weeks ___.|Each machine has ___ own serial number.|The siren rang ___ enough to be heard outside.|Mark every batch ___ we can trace faulty parts.|Line three ___ shut down for repairs yesterday.|Two interns expressed interest in ___ to weld.|The manual includes a ___ of each switch.|We have used recycled aluminum ___ 2019.|Can the engineer ___ this design without further testing?|The paint will dry ___ an hour.|Download the latest assembly guide from ___ website.
Which department is responsible ___ travel expenses?|Our training budget is ___ than last year's.|Submit your mileage claim ___ the end of the month.|The client has ___ paid the deposit.|Do the partners plan ___ another accountant?|Please forward any overdue invoices to ___.|Sales rose ___ a decline in advertising spending.|Paying suppliers ___ time helps maintain good relationships.|For a breakdown of the charges, ___ payroll.|I filed my tax return a week ___.|The firm has moved ___ headquarters downtown.|Please speak ___ enough for colleagues in the back row to hear.|Number the receipts ___ I can match them to the entries.|The final installment ___ transferred yesterday.|Several analysts are interested in ___ to code.|Include a brief ___ of every expense.|Our rent has remained unchanged ___ June.|Who can ___ a loan of this size?|The audit team will arrive ___ an hour.|A copy of the annual report is available on ___ website.
Cashiers are responsible ___ balancing their drawers.|Do you have a ___ size than this one?|Remove all expired coupons ___ the end of the sale.|The customer has ___ tried on both pairs.|Our busiest branch plans ___ seasonal staff.|Please bring any items without tags to ___.|The store drew a crowd ___ the freezing weather.|The doors opened ___ time even with a power outage.|For assistance with bulky items, ___ a sales associate.|I bought this kettle three days ___.|The shop displays local artwork in ___ front window.|The manager spoke ___ enough to be heard over the music.|Keep the original tag ___ we can verify the price.|The last display model ___ sold yesterday.|New cashiers are interested in ___ how returns work.|Give the security guard a ___ of the missing child.|These jackets have been on sale ___ Saturday.|Can a cashier ___ a cash refund?|The next batch of fresh bread will be ready ___ an hour.|Browse the full range on ___ website.
The duty nurse is responsible ___ storing patient records.|The new waiting room is considerably ___ than the old one.|Return the signed consent form ___ Friday at noon.|Your doctor has ___ reviewed the results.|The clinic plans ___ an interpreter for evening visits.|Please hand the completed questionnaire to ___.|The clinic opened as usual ___ the snowstorm.|Patients who arrive ___ time rarely have to wait.|To change your appointment, ___ reception.|My last eye exam was two years ___.|The laboratory delivers ___ reports electronically.|The receptionist called my name ___ enough for me to hear outside.|Write down your questions ___ you remember them during the visit.|The ultrasound machine ___ serviced yesterday.|Our volunteers are interested in ___ first aid.|The doctor asked for a ___ of the pain.|Dr. Lee has worked here ___ 2018.|Only a physician can ___ this request.|The dentist will be free ___ an hour.|Directions to the clinic are posted on ___ website.
The head chef is responsible ___ planning the menu.|Could we move to a ___ table than this one?|Confirm the number of diners ___ noon tomorrow.|The kitchen has ___ run out of salmon.|We plan ___ a pastry chef before December.|The waiter brought the wrong bill to ___.|Every outdoor table was taken ___ the chilly weather.|The wedding cake arrived exactly ___ time.|For parties of ten or more, ___ the events team.|Our guests ordered dessert twenty minutes ___.|The restaurant grows ___ own herbs.|The band played ___ enough to drown out conversation.|Chill the glasses ___ the drinks stay cold longer.|The menu ___ translated into French yesterday.|The apprentices are interested in ___ to bake bread.|Each dish comes with a short ___ of its ingredients.|This family has run the café ___ 1985.|Can the chef ___ a menu change today?|Dinner service begins ___ an hour.|Reserve a table through ___ website.
The ground crew is responsible ___ loading baggage.|This aircraft has a ___ cargo hold than its predecessor.|Be at the gate ___ 6 p.m. at the latest.|Flight 210 has ___ left the gate.|The airline plans ___ bilingual cabin crew.|Please show your travel documents to ___.|Several flights landed safely ___ the strong winds.|How many flights departed ___ time yesterday?|For help locating a bag, ___ our baggage team.|The last shuttle left five minutes ___.|The airline increased ___ baggage allowance.|The announcement was made ___ enough for passengers outside to hear.|Keep the aisle clear ___ the crew can move freely.|The first flight to Osaka ___ canceled yesterday.|Trainees are interested in ___ how radar works.|Please provide a ___ of your suitcase.|Gate eight has been unused ___ September.|Can the captain ___ a change of route?|Boarding will begin ___ an hour.|Track your flight on ___ website.`)
function businessReading(n,s){
 const [place,v,object,manager,event,worker]=businessSets[n]
 const tag=venues[n]+' '+cap(place)
 const set=[
 ['for/to/at/about','Responsible for + danh từ là chịu trách nhiệm về việc gì.'],
 ['larger/largest/large/largely','Than yêu cầu so sánh hơn.'],
 ['by/during/while/within','By + mốc thời gian nêu hạn chót. Within cần một khoảng thời gian.'],
 ['already/yet/ago/last','Already đứng giữa has và phân từ trong câu khẳng định.'],
 ['to hire/hiring/hired/hires','Plan + to V diễn tả dự định.'],
 ['us/we/our/ourselves','Sau giới từ to cần đại từ tân ngữ. Chủ ngữ không phải we nên không dùng phản thân.'],
 ['despite/although/because/while','Despite đi với danh từ và diễn tả nhượng bộ.'],
 ['on/for/with/under','On time là đúng giờ.'],
 ['contact/contacted/contacts/contacting','Mệnh đề chính là câu mệnh lệnh dùng động từ gốc.'],
 ['ago/since/last/next','Khoảng thời gian + ago dùng cho mốc quá khứ.'],
 ['its/it/itself/they','Its là tính từ sở hữu đứng trước cụm danh từ.'],
 ['loudly/loudness/louder/loudest','Cấu trúc trạng từ + enough + to V.'],
 ['so that/owing to/despite/in order to','So that dẫn mệnh đề mục đích có chủ ngữ.'],
 ['was/were/has/is','Chủ ngữ số ít, bị động quá khứ vì có yesterday.'],
 ['learning/learn/learned/learns','Sau giới từ in dùng V-ing.'],
 ['description/describe/descriptive/descriptively','Sau mạo từ cần danh từ. Description là phần mô tả.'],
 ['since/for/during/until','Since dùng với mốc bắt đầu trong hiện tại hoàn thành.'],
 ['approve/approval/approved/approving','Can đi với động từ nguyên mẫu.'],
 ['in/at/during/since','In an hour nghĩa là một giờ nữa.'],
 ['our/we/ours/us','Our đứng trước danh từ website.']]
 set.forEach(([o,e],j)=>{
  const p=workplaceDetails[n][j]
  s.blocks[10+j].qs=[Q(p,o,e+' Câu đúng — '+p.replace('___',o.split('/')[0]))]
 })
 // Vary grammar order without consuming the listening generator's random sequence.
 const prompts=s.blocks.slice(0,30).map(b=>b.qs)
 prompts.forEach((qs,i)=>{s.blocks[(i*7+n*11)%30].qs=qs})
 const [unit,training,door,request,context]=[
  ['dispatch office','handling fragile goods','loading bay','delivery claim','Two crates arrived with damaged seals.'],
  ['reservations desk','welcoming international guests','hotel lobby','late checkout request','Your return flight leaves after midnight.'],
  ['quality control team','calibrating sensors','assembly hall','inspection request','Your new machine is ready for a safety check.'],
  ['payroll team','identifying duplicate invoices','accounts department','travel expense claim','Your train was cancelled during the conference.'],
  ['returns counter','processing exchanges','showroom','refund request','The jacket you ordered was the wrong size.'],
  ['patient records office','protecting patient privacy','waiting room','appointment request','You asked to see a nurse after work.'],
  ['events office','adapting menus for allergies','dining room','group booking request','Your party will need a table for twelve.'],
  ['lost property desk','assisting passengers with reduced mobility','arrivals hall','baggage enquiry','You reported a missing suitcase after landing.']
 ][n]
 const gaps=[
 ['Staff notice','will move/will moving/moving/move to','safely/safety/safe/safest','before/despite/unless/because','Please pack your personal belongings.',`Next week the ${unit} ___ upstairs. To get the desks through the corridor ___, the movers need a clear path. Remove any loose items ___ noon on Friday. ___ Empty boxes are stacked beside the stairs.`,'Will đã diễn tả tương lai nên động từ theo sau phải là move nguyên mẫu, không thêm ing|Trạng từ chỉ cách di chuyển bàn|Before noon chỉ hạn trước buổi trưa|Hộp giấy dùng để đóng đồ khi chuyển văn phòng'],
 ['Training','invited/inviting/invite/invitation','registration/register/registering/registered','via/among/between/into','Seats are limited.',`Have you ever felt unsure about ${training}? You are ___ to join a practical workshop led by our ${manager}. Online ___ opens today and we will confirm your place ___ email. ___ Please book early to avoid disappointment.`,'Are invited là bị động, chủ ngữ nhận lời mời. Sau are cần phân từ invited|Danh từ registration làm chủ ngữ|Via email là qua thư điện tử|Số chỗ giới hạn giải thích vì sao nên đặt sớm'],
 ['Service update','to improve/improve/improved/improvement','temporarily/temporary/temporariness/temporaries','while/during/despite/because of','Use the side entrance instead.',`In response to visitor feedback, we aim ___ access to the ${door}. The main entrance will be ___ closed ___ contractors install a ramp. ___ Look for a blue sign above that door. Staff will be on hand to direct you.`,'Aim to V chỉ mục tiêu|Trạng từ mô tả trạng thái đóng tạm thời|While dẫn mệnh đề có chủ ngữ|That door chỉ lối vào phụ thay thế'],
 ['Customer email','received/receive/receiving/receipt','your/yours/you/yourself','within/during/until/since','No further action is needed.',`Thank you for contacting ${tag}. We have ___ the following information about your ${request}. ${context} A copy of ___ form is attached for reference. A member of our team will reply ___ two business days. ___ Please do not submit a second form.`,'Have đi với phân từ received để xác nhận thông tin đã được nhận|Form là danh từ nên cần tính từ sở hữu your. Yours đứng độc lập còn you là đại từ nhân xưng|Within chỉ giới hạn tối đa|Đơn đã nhận và sẽ được xử lý, khách chỉ cần chờ']]
 gaps.forEach(([kind,a,b,c,line,text,hints],j)=>{
  const ix=30+j
  let k=s.blocks[ix].start
  s.blocks[ix].body=tag+' · '+kind+' · '+weekdays[(j+n)%7]+'\n'+text.replace(/___/g,()=>`[${101+k++}]`)
  s.blocks[ix].qs=[a,b,c,[line,...gaps.filter(row=>row[0]!==kind).map(row=>row[4])].join('/')].map((o,z)=>Q('Complete blank '+(101+s.blocks[ix].start+z)+'.',o,hints.split('|')[z]+'. Điền “'+o.split('/')[0]+'”.'))
 })
 s.blocks.slice(34).forEach((block,j)=>{
  const index=j<2?(j+n)%2:j<9?2+(j-2+n)%7:j===9?9:10+(j-10+n)%5
  let [heading,body,...questions]=workplaceDocs[index]
  if(index<2){
   const messages=[
    ['Please keep your old key for the front gate. We fitted a new lock at the entrance to the @ this morning. Anyone who uses that entrance should collect a replacement key from the # by %.','The airline has confirmed your flight for %. A window seat was unavailable when I booked, so I put your name on the waiting list. After the trip, please send your boarding pass to the #.'],
    ['Have you had trouble getting into the @? The trouble is with the lock, which was replaced overnight. Your key still works at the front gate. You can collect a replacement key from the # on %.','Your flight for % is confirmed, and the ticket is attached. I have asked the airline to move you to a window seat if one becomes available. Once you are back, send your boarding pass to the # for reimbursement.'],
    ['A locksmith installed a new lock on the door to the @ during the shutdown. Before your shift on %, collect a replacement key from the #. Keep the original key for the front gate.','I booked your flight for % as agreed. All the window seats were taken, but the airline will let us know if someone cancels. Please send your boarding pass to the # on your return.'],
    ['One item from the security meeting concerns staff who use the @. Its entrance has a new lock. Please collect a replacement key from the # by % and retain your old key for the front gate.','Your reservation is confirmed for %. The airline cannot yet guarantee a window seat. Remember to send your boarding pass to the # after you get back so we can close the expense claim.'],
    ['The front gate still takes the same key. Only the lock at the entrance to the @ has been changed. If you need access, collect a replacement key from the # before the store opens on %.','I checked with the carrier this morning. You are on the % flight, but your request for a window seat is still pending. When you return, send your boarding pass to the #.'],
    ['Following a report of a missing key, we replaced the lock at the entrance to the @. Staff can collect a replacement key from the # starting %. There is no change to the front gate.','Your % flight to the medical conference is confirmed. The airline will try to find you a window seat at check-in. Please send your boarding pass to the # after the conference.'],
    ['The new lock at the entrance to the @ is now in use. If you are working there on %, collect a replacement key from the # before service begins. Your old key still opens the front gate.','Your flight for % is confirmed. The ticket is in your inbox. I will check again tomorrow about a window seat, as none were available today. After travelling, send your boarding pass to the #.'],
    ['Security has replaced the lock at the entrance to the @. Your existing key is still needed at the front gate. From % onwards, collect a replacement key from the # for the inner entrance.','Good news about your booking. Your flight on % is confirmed. The airline has waitlisted you for a window seat. For the expense report, send your boarding pass to the # when you return.']
   ]
   body=messages[n][index]
   const prompts=index?['Which request is on the waiting list?','What depends on availability?','What might a cancellation make possible?','What has the airline yet to guarantee?','Which part of the booking is pending?','What might be arranged at check-in?','What will the writer check again tomorrow?','What has the airline waitlisted the traveler for?']:['What was installed this morning?','What was replaced overnight?','What did the locksmith install?','What change concerns employees using the entrance?','Which item has been changed?','What was replaced after the incident?','What is now in use?','What did security replace?']
   questions[0]=questions[0].replace(/^[^~]+/,prompts[n])
  }

  const room=rooms[(n+index*3)%rooms.length],staff=staffRoles[(n*3+j)%staffRoles.length],day=weekdays[(n+j)%7]
  const price=24+index+3*n,discount=3+n,count=2+n
  const values={'@':room,'#':staff,'%':day}
  block.body=tag+' · '+heading+'\n'+body.replace(/[@#%]/g,k=>values[k]).replaceAll('$P','$'+price).replaceAll('$D','$'+discount).replace(/\bN\b/g,count)
  block.qs=questions.map(entry=>{
   const [prompt,key,...rest]=entry.split('~')
   if(key==='$'||key==='*'){
    const unit=price-discount,qty=key==='*'?count:1
    return pickPlus(prompt,'$'+unit*qty,[price*qty,(unit+1)*qty,(unit-1)*qty].map(v=>'$'+v),`Giá thành viên là ${price} − ${discount} = ${unit} đô la. Số lượng ${qty}, tổng tiền ${unit*qty} đô la.`)
   }
   if(Object.hasOwn(values,key)){
    return pickPlus(prompt,values[key],{'@':rooms,'#':staffRoles,'%':weekdays}[key],'Tìm cụm “'+rest[0]+'” trong văn bản để xác định '+({'@':'địa điểm','#':'người phụ trách','%':'ngày'}[key])+'.')
   }
   return pickPlus(prompt,key,rest.slice(0,3),rest[3])
  })
 })
}
const studiesPlus=lines(`Gardeners harvested fewer tomatoes than expected.|gardeners|plots|soil|adding compost|the weight of vegetables|sunlight|shaded beds produced fewer tomatoes|garden
Few birds were nesting on the beach.|volunteers|nests|sand|moving the footpath|the number of chicks|tides|the highest nests survived the spring tides|beach
Workers on late shifts often missed the last bus home.|drivers|routes|tickets|extending the timetable|the number of passengers|weather|rainy evenings brought more passengers|station
The new libraries attracted few regular visitors.|librarians|branches|books|opening on Sundays|the number of repeat visits|holidays|visits fell during school holidays|library
A large share of school food was thrown away.|cooks|schools|plates|offering smaller portions|the weight of leftovers|menus|children ate more on soup days|kitchen
Young trees along busy roads were growing slowly.|foresters|trees|leaves|providing more water|the width of each trunk|traffic|trees near busy crossings grew slowly|park
Cyclists and walkers frequently stopped to avoid each other.|cyclists|paths|bicycles|painting separate lanes|the number of stops|crowds|weekend users stopped more frequently|bridge
Households struggled to understand electricity bills.|residents|homes|meters|providing weekly feedback|electricity consumption|temperature|cold weeks increased demand|office
Traders reported that few shoppers returned.|traders|markets|receipts|introducing loyalty cards|the number of repeat customers|prices|discount days attracted regular customers|market
Community buildings used drinking water for lawns.|engineers|buildings|tanks|collecting roof runoff|the volume of tap water used|rainfall|a dry summer left many tanks empty|workshop
Many workers considered cycling dangerous.|commuters|streets|helmets|building protected lanes|the number of bicycle journeys|lighting|poorly lit streets attracted fewer riders|junction
Students living away from home had difficulty meeting people.|students|residences|kitchens|organising shared dinners|the number of new friendships|exams|few students attended events during exams|campus
Visitors walked past exhibits without reading the labels.|guides|galleries|labels|adding audio guides|the time visitors spent at displays|noise|visitors left noisy rooms quickly|museum
Residents rarely used parks in summer.|families|parks|benches|installing shade sails|the length of each visit|heat|visits were shorter on hot afternoons|playground
New members often left choirs after a single rehearsal.|singers|choirs|songs|pairing new and experienced singers|the number of returning members|timing|early sessions attracted fewer workers|theater
Older residents were reluctant to join organised walks.|walkers|groups|shoes|offering shorter walks|the number of regular walkers|distance|long journeys to the meeting point discouraged participation|square
Historic walls showed moisture damage.|architects|houses|bricks|improving ventilation|the moisture level in walls|wind|exposed walls dried more quickly|archive
Bees had become less common on farms.|farmers|fields|flowers|planting native species|the number of bee visits|pesticides|untreated fields attracted more insects|farm
Restaurants prepared more food than customers ordered.|chefs|restaurants|ingredients|accepting advance orders|the cost of discarded food|tourism|visitor numbers changed demand at weekends|restaurant
Electricity generation fell below estimates.|technicians|roofs|panels|cleaning the panels regularly|electricity output|shade|nearby buildings reduced afternoon output|laboratory
People struggled to concentrate in open offices.|employees|offices|desks|introducing quiet zones|the number of interruptions|telephones|calls interrupted staff throughout the day|lobby
Small shops were at risk of closing in winter.|shopkeepers|shops|orders|offering local delivery|weekly revenue|snow|snow prevented customers from travelling|store
Evening learners avoided speaking in class.|teachers|classes|recordings|using pair work|the duration of student talk|confidence|beginners spoke more freely in small groups|college
Local clubs struggled to retain teenage members.|coaches|clubs|equipment|reducing fees|the number of renewals|transport|young people without a lift missed practice|stadium`)
const fieldNotes=[
 [
  "The heaviest basket at the autumn fair came from a strip of land scarcely wider than a kitchen table. Its owner had spent virtually nothing on fertiliser.",
  "Counting individual tomatoes would have rewarded gardeners who grew tiny varieties for salads. A single fruit from a cooking variety could weigh as much as a dozen of those.",
  "varieties",
  "A row of runner beans planted along a fence cast a shadow that lengthened as summer advanced. In photographs taken at noon the affected plants appeared to be in full sun.",
  "A simple sketch of neighbouring crops, updated as they grow, may tell a grower more than a laboratory analysis of a handful of earth."
 ],
 [
  "On a beach crowded with summer visitors, a small patch of pale gravel seemed remarkably empty. Only when an adult bird moved did the eggs beneath it become visible.",
  "A nest could remain intact for weeks and still fail to produce a single young bird. Volunteers therefore waited until after hatching to assess breeding success.",
  "hatching",
  "The most popular stretch of sand was also the steepest. A visitor looking down from the path could easily mistake a few metres of horizontal separation for a considerable difference in height.",
  "Marker posts now indicate where the sea reached during the previous season. They also help walkers understand why the boundaries of the protected area change."
 ],
 [
  "At eleven each night a line of blue uniforms appeared at the factory gate. By the time the security guard locked up, the lights of the last bus were already disappearing around the corner.",
  "Ticket sales alone were misleading. Many employees carried monthly passes that let them travel without making another purchase, even if they changed buses twice.",
  "passes",
  "The night supervisor had quietly allowed staff to leave a few minutes early during storms. On those evenings the bus could be full even before it reached the hospital.",
  "An agreement between employers and operators to share changes to shift patterns might cost less than running an extra vehicle every evening."
 ],
 [
  "A queue stretched around the block on opening day. Six weeks later a librarian could walk the length of the new building without meeting anyone outside the computer room.",
  "Borrowing figures overlooked readers who spent hours consulting reference works that could never leave the building. Nor did they capture parents who came in to read aloud.",
  "parents",
  "A branch beside a school filled up just after the final bell. Across town a reading room near the railway station was busiest an hour before the working day began.",
  "The most useful opening hours may depend on the timetable of the institution next door as much as on the resources of the library itself."
 ],
 [
  "At the end of lunch the kitchen staff wheeled out a bin so heavy that two people had to push it up the ramp. Much of what it contained had never been touched.",
  "A count of empty plates made a child who took a second helping indistinguishable from one who skipped lunch. Kitchen staff also wanted to exclude fruit skins and bones.",
  "bones",
  "A teacher noticed that children with the earliest football practice had barely ten minutes to eat. On days when practice was cancelled the same dishes came back almost entirely finished.",
  "A trial of staggered lunch breaks could help distinguish an objection to the food from a simple shortage of time."
 ],
 [
  "One row of street trees had hardly changed since the day it was planted. Across a narrow service road, branches of the same species were already touching overhead.",
  "Height was a poor guide because maintenance crews regularly cut back branches beneath power lines. Measuring at a fixed point above the pavement avoided that difficulty.",
  "height",
  "The ground beside a pedestrian crossing was so compacted that a bucket of water ran straight into a drain. A few metres away the same quantity disappeared into the earth in seconds.",
  "Making room for roots and keeping the ground porous may have to precede any investment in additional watering equipment."
 ],
 [
  "A cyclist approaching the bend could see the clock tower but not the family coming towards her. Both parties came to an abrupt halt next to a freshly painted white line.",
  "A collision was rare enough that the absence of accidents over a few weeks would prove very little. Abrupt changes in movement provided a much more frequent signal.",
  "collision",
  "At the weekend parents often walked beside children learning to ride. A line intended to separate people by their speed presented these families with a choice between breaking a rule and splitting up.",
  "Designers are considering a wider space at bends where families could regroup before continuing along the narrower section."
 ],
 [
  "Two neighbours opened their winter bills over breakfast. Both had paid less than in November, yet only one had actually used less electricity.",
  "A change in the tariff could easily disguise a change in habits. The researchers needed a quantity that remained comparable when suppliers adjusted their prices.",
  "tariff",
  "One family had replaced a gas heater with an electric one. Their electricity use rose sharply even though the total energy required to heat the house had fallen.",
  "A useful household statement might show the fuels a household has stopped buying as well as those for which it currently pays."
 ],
 [
  "The stallholders knew dozens of customers by name, yet the market office had little idea how often those familiar faces actually appeared.",
  "A shopper might visit six stalls in half an hour. Counting transactions would turn one trip into six, while ignoring anyone who left without buying anything.",
  "transactions",
  "A baker offered a discount just before closing time and quickly acquired a loyal following. Several regulars said they would have come earlier had the same price been available throughout the day.",
  "The next survey will distinguish an extra visit from one merely brought forward to take advantage of a special price."
 ],
 [
  "Rain poured from the roof of a recreation centre while a sprinkler below it distributed treated water over an empty lawn. A passing caretaker took a photograph.",
  "An impressive storage capacity meant little if the contents were never used. A tank might fill repeatedly during a wet month when the grass needed no irrigation.",
  "storage",
  "The smallest tank served a community nursery where seedlings needed daily attention. Water collected there was used almost immediately, leaving room for the next shower.",
  "Matching the size of a tank to the rhythm of demand could be more effective than buying the largest model a roof can supply."
 ],
 [
  "A bicycle rack outside the hospital was full at noon but almost deserted by the start of the night shift. Nurses described a particular junction they preferred to avoid after dark.",
  "Ownership offered a limited picture of travel behaviour. Several people who cycled every weekend drove the same short distance to work on Monday morning.",
  "ownership",
  "A temporary diversion took riders past a row of brightly lit shops. Some continued to use the longer route after the road reopened because they felt less isolated there.",
  "Asking riders to mark the point where they abandon a route could reveal gaps that a map of completed lanes cannot show."
 ],
 [
  "A busy student kitchen could be a strangely silent place. People cooked in headphones, labelled their containers and hurried back to their rooms to eat.",
  "An introduction at dinner did not necessarily lead to another conversation. Students agreed to count only contacts they had chosen to meet again outside organised activities.",
  "contacts",
  "The washing up lasted longer than the meal in one building. Several students recalled that their first real conversation took place over a sink rather than across the dining table.",
  "Leaving some tasks unfinished when guests arrive might provide a more comfortable introduction than asking strangers to describe themselves to an entire room."
 ],
 [
  "A curator watched a succession of visitors walk straight past the smallest object in a new exhibition. A child was the first to stop and ask what it was for.",
  "A visitor could stand in front of an object for several minutes simply because a queue blocked the exit. Guides were asked to note such delays separately.",
  "queue",
  "One recording began with several seconds of silence intended to encourage observation. In the busiest gallery listeners assumed their equipment had failed and moved on to the next exhibit.",
  "A brief sound at the beginning of each track may be all that is needed to reassure a listener before a deliberate pause."
 ],
 [
  "From an upstairs window the park looked inviting. At ground level the metal seats were so hot that a visitor had to spread a jacket over one before sitting down.",
  "A crowded gate could reflect a steady stream of people taking a shortcut to the shops. Families suggested following individual visits from arrival to departure.",
  "shortcut",
  "An afternoon shadow fell across the grass several metres from the play equipment. Adults sitting there had to stand up repeatedly to see their children over a low hedge.",
  "The angle of the afternoon sun needs to be considered alongside the view from a seat when deciding where the next canopy should go."
 ],
 [
  "At the start of every term the conductor ordered extra music for a wave of new voices. By the second rehearsal there were usually enough spare copies for an entire row.",
  "A polished concert revealed little about the first few weeks of membership. The strongest singers might remain even if everyone who struggled with the music quietly disappeared.",
  "concert",
  "An experienced singer began sending her partner a short recording of the difficult passages. The newcomer could practise on the bus and no longer felt she was holding up the rehearsal.",
  "Giving a newcomer a familiar voice to listen for between sessions may matter as much as offering a seat beside a friendly face."
 ],
 [
  "The poster promised an easy walk on level ground. It said nothing about the steep hill between the nearest bus stop and the point where the group assembled.",
  "Large crowds on the first outing could be explained by curiosity. Organisers wanted to know who would still be turning up once the novelty had worn off.",
  "curiosity",
  "A group that started outside a bakery gained several members even though its route was comparatively long. People could wait indoors for their friends and use a nearby bus shelter on the return journey.",
  "A description of the journey to the start may be just as valuable to a prospective walker as a detailed account of the walk itself."
 ],
 [
  "After a row of old cottages received a fresh coat of paint, dark patches began to appear above the skirting boards. The new surface was already beginning to peel.",
  "A wall could feel dry to the touch while water remained trapped behind its outer surface. The architects needed readings from more than one depth.",
  "depth",
  "One cottage stood behind a solid garden wall that had recently replaced a hedge. Its owner remembered that washing on the line now took an extra afternoon to dry.",
  "Before recommending expensive work inside a building, a surveyor might usefully ask what has changed on the other side of the property boundary."
 ],
 [
  "A field of bright yellow flowers looked like an ideal place to find bees. A narrow strip of untidy vegetation beside a ditch turned out to be far busier.",
  "Individual insects were difficult to recognise on their return. Observers recorded each landing rather than attempting to estimate the size of the local population.",
  "landing",
  "The crop flowered for only a fortnight. Along the ditch several species came into bloom in succession, providing a supply of food long after the bright yellow petals had fallen.",
  "A calendar showing when plants flower may be a better guide to the value of a field margin than a photograph taken at the height of summer."
 ],
 [
  "Every Friday a restaurant prepared an extra tray of fish in anticipation of the evening rush. Some nights it sold out before seven. On others the tray came back untouched.",
  "A sack of potato peelings weighed far more than a handful of unused shellfish, yet the financial loss associated with the latter was considerably greater.",
  "shellfish",
  "A coach company began telling one restaurant how many passengers had booked a coastal excursion. Even without individual menu choices the chef could estimate how much bread to bake.",
  "Information about the size of a group can be useful well before its members have made up their minds about what to eat."
 ],
 [
  "A school had installed a rooftop display that showed pupils how much electricity the building was producing. On clear afternoons the figures sometimes fell almost to zero.",
  "A photograph of a spotless surface was of little interest to the person paying the electricity bill. A reliable comparison required readings taken over identical intervals.",
  "intervals",
  "The shadow of a newly built apartment block crossed just one corner of the roof. Because several units were connected in a single chain, a problem in that corner affected a much wider area.",
  "The school has asked for a diagram of the electrical connections to be kept beside the maintenance schedule."
 ],
 [
  "The busiest desk in the office belonged to a designer who rarely spoke. Colleagues passing on their way to the printer stopped to ask for an opinion on work in progress.",
  "Background sound and a direct request for attention had quite different effects. A writer could ignore the hum of a printer but lose a train of thought after a brief question.",
  "printer",
  "When one department introduced an hour without calls, staff began sending instant messages instead. The room became quieter while the number of demands on individual employees barely changed.",
  "Any agreement about quiet work will have to cover the expectation of an immediate reply as well as the volume of conversation."
 ],
 [
  "The first heavy snowfall transformed a shopping street into a pedestrian area overnight. There were plenty of footprints but hardly any bags leaving the shops.",
  "A rise in the number of parcels could be misleading if customers split a large purchase into several smaller ones. The shopkeepers chose to compare the value of sales instead.",
  "parcels",
  "Two neighbouring shops shared a driver and offered customers a single delivery window. A bookseller working alone spent much of each afternoon waiting for someone to answer the door.",
  "A common timetable could allow small businesses to offer a reliable service without individually bearing the expense of an idle vehicle."
 ],
 [
  "An evening class could complete a page of grammar exercises in minutes. An invitation to describe the journey to college was usually followed by a long silence.",
  "A confident learner could answer every question while the rest of the class listened. A total for the whole room would conceal how unevenly opportunities were distributed.",
  "opportunities",
  "One teacher asked partners to describe a picture that only one of them could see. Learners who normally gave very short answers now had a reason to ask for clarification.",
  "Tasks in which each person holds a different piece of information could give hesitant learners a practical reason to keep a conversation going."
 ],
 [
  "The youngest teams at a sports centre had a waiting list. By the age of sixteen the same children could barely put together a side for an away match.",
  "Free introductory sessions attracted large crowds but revealed little about lasting commitment. Coaches waited until families had to decide whether to sign up for another season.",
  "season",
  "When a parent who owned a minibus changed jobs, five players began missing the same practice session. Their families had previously relied on a single journey across town.",
  "A register of spare seats on journeys already being made may help a club keep players who would otherwise disappear from its membership list."
 ]
]
const readingClaims=lines(`The shade cast by the beans grew over the summer.|1|Bóng đổ dài dần khi mùa hè trôi qua.
Visitors preferred the flattest part of the beach.|0|Bãi đông khách nhất lại dốc nhất.
Bad weather sometimes led to an earlier finish for night staff.|1|Quản lý cho nhân viên về sớm khi có bão.
The branch next to the school was busiest before classes began.|2|Đoạn văn chỉ mô tả lượng khách sau giờ học, không so sánh với buổi sáng.
The earliest football session left children little time for a meal.|1|Các em chỉ còn khoảng mười phút để ăn.
Water soaked readily into the soil near the crossing.|0|Đất bị nén chặt nên nước chảy thẳng xuống cống.
Parents paid for weekend cycling lessons.|2|Có nhắc tới cha mẹ đi bộ cùng con nhưng không nêu học phí.
One household switched from electric heating to gas.|0|Gia đình đó chuyển từ khí đốt sang điện.
A late discount helped one baker attract regular customers.|1|Việc giảm giá gần giờ đóng cửa tạo ra nhóm khách quen.
The nursery used the largest tank in the study.|0|Vườn ươm dùng bể nhỏ nhất.
The shopkeepers paid for the temporary diversion.|2|Có mô tả đường vòng qua các cửa hàng nhưng không nói ai trả tiền.
In one building, cleaning up took longer than eating.|1|Thời gian rửa bát dài hơn bữa ăn.
A technical fault caused the silence at the start of a recording.|0|Khoảng lặng được chủ ý dành cho việc quan sát.
The afternoon shade fell some distance from the play equipment.|1|Bóng râm cách thiết bị vui chơi vài mét.
The singer used a professional studio to record the difficult sections.|2|Đoạn văn không cho biết nơi thu âm.
The group meeting near the bakery attracted newcomers despite its long route.|1|Nhóm vẫn có thêm thành viên dù tuyến đường khá dài.
A garden wall had been removed to make room for a hedge.|0|Bức tường thay thế hàng rào cây, thứ tự ngược lại.
The flowering period lasted about two weeks.|1|A fortnight tương đương hai tuần.
The restaurant owned the company running the coastal tours.|2|Việc chia sẻ số khách đặt chỗ không cho biết quyền sở hữu.
The new building shaded the entire roof.|0|Bóng tòa nhà chỉ phủ một góc mái.
A ban on calls led some employees to change communication channels.|1|Nhân viên chuyển sang nhắn tin tức thời.
Each of the neighbouring shops employed a separate driver for these deliveries.|0|Hai cửa hàng dùng chung một tài xế.
Both partners could look at the picture during the description task.|0|Chỉ một người được xem hình.
Five players began missing training after a parent's change of employment.|1|Việc đổi công việc xảy ra trước khi năm người cùng vắng buổi tập.`)
function academicReading(n,s){
 s.blocks.forEach((b,j)=>{
  const k=n*3+j
  const [issue,role,sites,material,change,outcome,factor,finding,place]=studiesPlus[k]
  const city=venues[k],yr=1997+k,count=20+2*k,period=6+n,team=venues[(k+4)%26]
  const source=['diaries','photographs','interviews'][j],month='March April May June July August September October'.split(' ')[n]
  const enquiry=[
   'In YEAR the CITY council put TOPIC on its agenda. Several members called for a larger budget.',
   'A debate over TOPIC reached the council chamber in CITY in YEAR. At first, councillors saw a shortage of funds as the chief obstacle.',
   'Money dominated the discussion when CITY councillors met in YEAR to consider TOPIC.',
   'At a YEAR meeting in CITY, councillors argued that progress on TOPIC would require a substantial increase in spending.',
   'In CITY, TOPIC attracted the attention of the local council in YEAR. Its initial proposal was simply to spend more.',
   'The minutes of a council meeting held in CITY in YEAR record a request for additional funding for TOPIC.',
   'When TOPIC came up for discussion in YEAR, members of the CITY council were inclined to increase the budget.',
   'A call for more investment in TOPIC prompted a council debate in CITY in YEAR.'
  ][n].replace('YEAR',yr).replace('CITY',city).replace('TOPIC',researchThemes[k])
  const yearPrompt=[
   'The council considered SUBJECT in ____.',
   'The local debate about SUBJECT reached the council chamber in ____.',
   'The meeting about the cost of SUBJECT took place in ____.',
   'Councillors argued for higher spending on SUBJECT in ____.',
   'The council took an interest in SUBJECT in ____.',
   'The minutes recording the request for funds for SUBJECT date from ____.',
   'An increase in the budget for SUBJECT was considered in ____.',
   'The debate about investment in SUBJECT was held in ____.'
  ][n].replace('SUBJECT',researchThemes[k])
  const [opening,measure,term,observation,implication]=fieldNotes[k]
  const text=[
   `A. ${opening} ${issue} ${enquiry} A small team from ${team} University proposed a different starting point. Before deciding what to buy, it would investigate whether ${change} made a measurable difference. The council agreed to fund a pilot project for ${period} months. Local ${role} were invited to an introductory meeting at the ${place}. Their practical knowledge would prove as valuable as the equipment supplied by the university.`,
   `B. ${measure} The measure finally chosen was ${outcome}. To put the numbers in context, the ${role} could attach a short account of anything unusual they had noticed. No financial rewards were offered for positive results.`,
   `C. In ${month}, researchers selected ${count} ${sites} from a longer list. They matched them in pairs according to size and location. In each pair, one was selected by chance for the new approach, while the other continued as before. The decision was made after the initial observations had been recorded. This was important because knowing which group would receive the intervention might have influenced the way people described the starting conditions. Each pair was given a number rather than a public name.`,
   `D. Much of the evidence came from ${source}. A paper form was also available for anyone who preferred it. At first, the entries relating to ${material} varied so much in detail that comparison was almost impossible. One observer might provide a full paragraph, while another might simply leave an empty space. The project leader introduced a shared checklist. It distinguished between an activity that had not occurred and one that nobody had been available to record. Earlier entries were retained but marked as less reliable.`,
   `E. By the end of the first month, an unexpected pattern had emerged. The field notes indicated that ${finding}. This prompted the team to investigate the influence of ${factor}. Had they relied exclusively on the figures in the original spreadsheet, they might have attributed the entire difference to ${change}. Instead, they went back to the ${role} and asked them to reconstruct a typical day. Their accounts suggested that local conditions could alter the effect of even a carefully planned intervention.`,
   `F. ${observation}`,
   `G. A public exhibition at the ${place} gave residents an opportunity to inspect the evidence. Visitors could choose a pair of ${sites}, examine the original observations and then compare them with the published summary. Several people questioned why the university had not removed the incomplete entries altogether. The researchers explained that doing so would have given greater weight to the best organised participants. Keeping a record of what was missing made the limits of the study visible to readers who might otherwise have accepted the headline figure without question.`,
   `H. The report concluded that ${change} deserved further investigation, rather than immediate adoption throughout ${city}. It recommended repeating the comparison in a different district and allowing more time to study ${factor}. The council accepted both recommendations. For the ${role}, the most useful outcome was a method they could continue to use without specialist support. For the university, the case illustrated a wider lesson. A practical question can produce a convincing answer only when those gathering the evidence understand why each observation matters.`,
   `I. ${implication}`
  ]
  if(k%3===1){
   text[2]=`C. A shortlist of ${count} ${sites} was drawn up in ${month}. For every entry on the list the team found another of comparable size in a similar location. Only once these pairs had been formed did anyone toss a coin to decide which member of each pair would try ${change}. The other provided a point of comparison. By then a record of the original conditions was already on file, beyond the reach of anyone tempted to revise an inconvenient figure.`
   text[3]=`D. The project relied heavily on ${source}. When the first set of records reached the university, an assistant tried to summarise what had been reported about ${material}. One entry ran to a page. Another consisted of a dash. Did that dash mean nothing had happened, or simply that no one had looked? A checklist devised by the project leader gave observers separate boxes for these two possibilities. The early records were flagged so that later readers would know where the uncertainty lay.`
  }else if(k%3===2){
   text[2]=`C. Selection began in ${month} and ended with ${count} ${sites} on the register. A map and a set of measurements allowed the researchers to form pairs alike in both location and size. The next step was deliberately left to chance. A computer assigned the new approach to one member of each pair and left the other unchanged. The people who had made the initial observations could not have anticipated this allocation, as their work was complete before the computer programme ran.`
   text[3]=`D. In principle, ${source} offered a rich source of evidence. In practice, the level of detail recorded about ${material} depended on who happened to be on duty. Faced with a pile of records in different formats, the project leader drew up a checklist. A blank space would no longer do. Each observer had to state whether an event had failed to occur or whether observation had been impossible. Records collected before this rule came into force carried a warning about their reliability.`
  }
  if(k%3===1){
   text[4]=`E. For a time the team was convinced it had found a straightforward explanation for the differences in ${outcome}. Then a member of the group noticed something in the notes. It appeared that ${finding}. Could ${factor} have influenced the comparison? The ${role} were asked to go back over the sequence of events on the days in question. Their recollections made it difficult to attribute the observed differences entirely to ${change}.`
   text[6]=`G. One question dominated an exhibition of the findings at the ${place}. Why publish figures from ${sites} where parts of the record were missing? A visitor suggested that a smaller set of perfectly complete observations would be easier to read. An assistant demonstrated the effect on a large sheet of paper. As each incomplete record was crossed out, a handful of particularly well organised contributors came to dominate the picture. What looked like a harmless improvement to presentation had changed the balance of the evidence.`
   text[7]=`H. In a letter to the mayor of ${city}, the researchers asked for permission to take the study to another district. They also wanted a longer period in which to examine the role of ${factor}. The council accepted both recommendations. A decision on whether to adopt the scheme across the city was postponed until the new observations could be reviewed. Meanwhile the university offered to lend equipment to any of the ${role} who wished to carry on independently.`
  }
  if(k%3===2){
   text[4]=`E. The first sign of a complication came from the ${role} themselves. They had noticed that ${finding}. In the original plan there had been no specific provision for recording ${factor}. It was fortunate that the forms had room for comments. By comparing these comments with changes in ${outcome}, the team was able to identify occasions on which the apparent benefits of ${change} might have had quite a different explanation.`
   text[6]=`G. At the ${place}, residents attending an exhibition were given two versions of a chart showing ${outcome}. One used every available observation. The other included only ${sites} with a complete set of records. Visually the second chart was more attractive. It was also less representative, since it gave undue prominence to contributors with the most time to devote to paperwork. The research group kept the incomplete records and included a brief account of the gaps beside each chart in the final publication.`
   text[7]=`H. The council accepted both recommendations put forward by the university. First, the experiment should be repeated outside the original district, where conditions might favour a different approach. Second, the investigators needed more time to isolate the contribution of ${factor}. The decision disappointed some advocates of ${change}, who had hoped for immediate action throughout ${city}. Others welcomed the opportunity to refine the procedure before further resources were committed.`
  }
  b.body=cap(researchThemes[k])+' — evidence from '+city+'\n\n'+text.join('\n\n')
  const fill=(p,a,section)=>{
   const lines=text[section.charCodeAt(0)-65].slice(3).split(/(?<=[.!?])\s+/)
   const hit=lines.find(line=>(' '+line.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+String(a).toLowerCase()+' '))
   const proof=hit?' · “'+hit+'”':''
   return Q(p+' (ONE WORD OR A NUMBER)',String(a),'Đoạn '+section+proof+' · Điền “'+a+'”. '+(typeof a==='number'?'Chỉ ghi con số, không lặp đơn vị đã có trong câu.':'Chép đúng từ trong bài và giữ nguyên dạng số ít hoặc số nhiều.'))
  }
  const variant=(v)=>v[n%v.length]
  const tf=(p,a,e)=>({...Q(p,'True/False/Not Given',e),a})
  const gap=(sentence,w,part)=>Q(sentence.replace(new RegExp('\\b'+w+'\\b','i'),'____')+' (ONE WORD)',w,'Đoạn '+part+' · “'+sentence+'”')
  const evidence=measure.split(/(?<=\.) /).find(v=>v.toLowerCase().split(/[^a-z]+/).includes(term))
  const detail=observation.split(/(?<=\.) /)[0]
  const focus=detail.toLowerCase().match(/[a-z]{5,}/g).sort((a,b)=>b.length-a.length)[0]
  const details=[
   fill(yearPrompt,yr,'A'),
   fill(variant(['The researchers represented ____ University.','Which university proposed the study? ____ University','The proposal came from a group at ____ University.','The pilot involved a team based at ____ University.','The research team was affiliated with ____ University.','A team at ____ University suggested testing the change.','The academics worked at ____ University.','Which institution suggested a different approach? ____ University']),team,'A'),
   fill(variant(['The council agreed to cover costs for ____ months.','Funding for the trial would last ____ months.','The pilot had financial support for ____ months.','How long did the council agree to fund the trial? ____ months','The council promised funding for a period of ____ months.','The council backed a trial lasting ____ months.','The duration of the funded pilot was ____ months.','For how many months was funding agreed? ____']),period,'A'),
   fill(variant(['The introductory meeting took place at the ____.','Where were local participants first invited to meet? The ____.','The venue chosen for the initial briefing was the ____.','Local participants were asked to attend a meeting at the ____.']),place,'A'),
   fill(['In which month did the researchers select the sites? ____','The shortlist was drawn up in ____.','The selection process began in ____.'][j],month,'C'),
   fill('How many '+sites+' were selected?',count,'C'),
   fill('A major source of evidence was ____.',source,'D'),
   fill('Records about ____ differed considerably in detail.',material,'D'),
   fill('To improve consistency, the leader introduced a shared ____.','checklist','D'),
   fill('The team investigated the influence of ____.',factor,'E')]
  const [claim,truth,reason]=readingClaims[k]
  const checks=[
   tf('The participants were paid a bonus for favourable results.','False','Đoạn B nói rõ không thưởng tiền cho kết quả tích cực.'),
   tf('The researchers matched the '+sites+' before assigning the intervention.','True','Đoạn C nêu việc ghép cặp theo quy mô và địa điểm trước khi phân nhóm ngẫu nhiên.'),
   tf('The exhibition attracted more than 500 visitors.','Not Given','Đoạn G mô tả triển lãm nhưng không cho biết số khách.'),
   tf('The council rejected both recommendations.','False','Đoạn H nói accepted both recommendations, trái với rejected.'),
   tf('The comparison included '+(count+4)+' '+sites+'.','False','Đoạn C ghi '+count+' '+sites+', trong khi nhận định nêu '+(count+4)+'. Cùng đối tượng nhưng số liệu chênh 4 nên chọn False, không phải Not Given.'),
   tf('The team found that '+finding+'.','True','Đoạn E nêu kết quả “'+finding+'”. The team found that giới thiệu cùng phát hiện, không thay đổi ý nghĩa nên chọn True.'),
   tf('The project leader was born in '+city+'.','Not Given','Tên thành phố nghiên cứu không cho biết nơi sinh của trưởng nhóm.')]
  const extra=[
   pickPlus('Which section explains why incomplete records were kept?','G','ABCE'.split(''),'Đoạn G giải thích vì sao chỉ giữ hồ sơ đầy đủ sẽ khiến kết quả thiên lệch.'),
   pickPlus('Which factor complicated the interpretation of the results?',factor,['advertising','rent','migration'],'Đoạn E giải thích yếu tố ảnh hưởng ngoài thử nghiệm.'),
   pickPlus('Which heading best fits paragraph C?','Matching and assignment',['A financial dispute','Public access to results','Final recommendations'],'Đoạn C mô tả ghép cặp rồi phân nhóm.'),
   pickPlus('What did the researchers measure?',outcome,['the size of the grant','the cost of training','the number of press reports'],'Đoạn B nêu thước đo đã thống nhất.')]
  b.qs=[...details.slice(k%3,k%3+2),gap(evidence,term,'B'),details[4+k%2],details[6+k%3],details[9],gap(detail,focus,'F'),tf(claim,['False','True','Not Given'][truth],'Đoạn F · '+reason+' “'+detail+'”'),...mix(checks).slice(0,j===2?4:3),...mix(extra).slice(0,2)]
 })
}
// Standalone 21
function appendStandalone21(){
 tests.push(...[
 {
  "name": "TOEIC L&R · Đề độc lập 21",
  "independent": true,
  "sections": [
   {
    "name": "Listening",
    "min": 45,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "Someone is writing in a notebook.",
        "o": [
         "Someone is writing in a notebook.",
         "A printer is ejecting a sheet of paper.",
         "A folder is being placed on a high shelf.",
         "Some pencils are being sharpened."
        ],
        "e": "Ngòi bút chạm trang sổ đang mở. Không thấy máy in, kệ hay động tác gọt bút."
       }
      ],
      "body": "",
      "audio": "A. Someone is writing in a notebook.|B. A printer is ejecting a sheet of paper.|C. A folder is being placed on a high shelf.|D. Some pencils are being sharpened.",
      "scene": "photos/paper21-103.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/10474153/pexels-photo-10474153.jpeg",
      "recording": "set-40-0",
      "start": 0
     },
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "A cyclist is riding past some trees.",
        "o": [
         "A mechanic is replacing a wheel.",
         "A bicycle has been folded up.",
         "A helmet is hanging from a branch.",
         "A cyclist is riding past some trees."
        ],
        "e": "Người đi xe đang đạp qua hàng cây, không dừng sửa bánh."
       }
      ],
      "body": "",
      "audio": "A. A mechanic is replacing a wheel.|B. A bicycle has been folded up.|C. A helmet is hanging from a branch.|D. A cyclist is riding past some trees.",
      "scene": "photos/paper21-206.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/5836954/pexels-photo-5836954.jpeg",
      "recording": "set-40-1",
      "start": 1
     },
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "Several shipping containers are stacked outdoors.",
        "o": [
         "Some cartons have been opened on a desk.",
         "Several shipping containers are stacked outdoors.",
         "A boat is being lowered into the water.",
         "Workers are painting a warehouse."
        ],
        "e": "Các thùng vận tải xếp chồng ngoài trời. Không có người sơn hay tàu hạ thủy."
       }
      ],
      "body": "",
      "audio": "A. Some cartons have been opened on a desk.|B. Several shipping containers are stacked outdoors.|C. A boat is being lowered into the water.|D. Workers are painting a warehouse.",
      "scene": "photos/13036.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/20034017/pexels-photo-20034017.jpeg",
      "recording": "set-40-2",
      "start": 2
     },
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "Cables are plugged into a piece of equipment.",
        "o": [
         "Cables are plugged into a piece of equipment.",
         "Two screens have been mounted on a wall.",
         "Wire is being cut into short lengths.",
         "A woman is wearing headphones."
        ],
        "e": "Đầu dây đã cắm vào các cổng thiết bị mạng. Không thấy thao tác cắt dây."
       }
      ],
      "body": "",
      "audio": "A. Cables are plugged into a piece of equipment.|B. Two screens have been mounted on a wall.|C. Wire is being cut into short lengths.|D. A woman is wearing headphones.",
      "scene": "photos/13024.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/2881224/pexels-photo-2881224.jpeg",
      "recording": "set-40-3",
      "start": 3
     },
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "A parcel has been tied with string.",
        "o": [
         "A drawer has been pulled open.",
         "A clerk is weighing an envelope.",
         "A parcel has been tied with string.",
         "Some wrapping paper is being torn."
        ],
        "e": "Gói hàng đã được buộc dây, không có người cân hay xé giấy."
       }
      ],
      "body": "",
      "audio": "A. A drawer has been pulled open.|B. A clerk is weighing an envelope.|C. A parcel has been tied with string.|D. Some wrapping paper is being torn.",
      "scene": "photos/13013.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/19363683/pexels-photo-19363683.jpeg",
      "recording": "set-40-4",
      "start": 4
     },
     {
      "part": 1,
      "qs": [
       {
        "p": "Choose the best description.",
        "a": "Two people are shaking hands across a table.",
        "o": [
         "A man is drawing a chart on the wall.",
         "A woman is closing a curtain.",
         "Two people are shaking hands across a table.",
         "The chairs are being carried away."
        ],
        "e": "Hai người bắt tay qua bàn. Những đồ vật còn lại không có chuyển động được mô tả."
       }
      ],
      "body": "",
      "audio": "A. A man is drawing a chart on the wall.|B. A woman is closing a curtain.|C. Two people are shaking hands across a table.|D. The chairs are being carried away.",
      "scene": "photos/paper21-412.jpg",
      "hidden": true,
      "credit": "https://images.pexels.com/photos/5668524/pexels-photo-5668524.jpeg",
      "recording": "set-40-5",
      "start": 5
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "In the cupboard behind reception.",
        "o": [
         "In the cupboard behind reception.",
         "The projection was clear.",
         "I left at five."
        ],
        "e": "Where hỏi vị trí cất máy. Left at five nói giờ rời đi."
       }
      ],
      "body": "",
      "audio": "Where should I leave the spare projector?|A. In the cupboard behind reception.|B. The projection was clear.|C. I left at five.",
      "hidden": true,
      "recording": "set-40-6",
      "start": 6
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "I'm still waiting for her reply.",
        "o": [
         "No, the lift is out of order.",
         "About three kilometres.",
         "I'm still waiting for her reply."
        ],
        "e": "Đang chờ phản hồi nghĩa là chưa được xác nhận, không hỏi khoảng cách."
       }
      ],
      "body": "",
      "audio": "Has the caterer confirmed the numbers?|A. No, the lift is out of order.|B. About three kilometres.|C. I'm still waiting for her reply.",
      "hidden": true,
      "recording": "set-40-7",
      "start": 7
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "The evening crew did.",
        "o": [
         "The evening crew did.",
         "Inside the envelope.",
         "A table for two, please."
        ],
        "e": "Who hỏi người thực hiện. Did thay cho moved the tables."
       }
      ],
      "body": "",
      "audio": "Who moved the outdoor tables inside?|A. The evening crew did.|B. Inside the envelope.|C. A table for two, please.",
      "hidden": true,
      "recording": "set-40-8",
      "start": 8
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "They're resurfacing the driveway.",
        "o": [
         "It opens at eight.",
         "A single scoop, please.",
         "They're resurfacing the driveway."
        ],
        "e": "Rải lại mặt đường giải thích việc chặn lối. Scoop gợi nghĩa kem ốc quế của cone."
       }
      ],
      "body": "",
      "audio": "Why are there cones across the entrance?|A. It opens at eight.|B. A single scoop, please.|C. They're resurfacing the driveway.",
      "hidden": true,
      "recording": "set-40-9",
      "start": 9
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Just send it to my phone.",
        "o": [
         "It's a quarter to nine.",
         "No, the train was on time.",
         "Just send it to my phone."
        ],
        "e": "Gửi vào điện thoại ngụ ý chọn đường dẫn điện tử."
       }
      ],
      "body": "",
      "audio": "Would you like a printed timetable or a link?|A. It's a quarter to nine.|B. No, the train was on time.|C. Just send it to my phone.",
      "hidden": true,
      "recording": "set-40-10",
      "start": 10
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Right after the morning briefing.",
        "o": [
         "A pair of gloves.",
         "The instructions are in red.",
         "Right after the morning briefing."
        ],
        "e": "Right after nêu thời điểm ngay sau buổi họp."
       }
      ],
      "body": "",
      "audio": "When is the safety inspector due?|A. A pair of gloves.|B. The instructions are in red.|C. Right after the morning briefing.",
      "hidden": true,
      "recording": "set-40-11",
      "start": 11
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Sure, once I finish this call.",
        "o": [
         "Yes, it was quite expensive.",
         "We took the express train.",
         "Sure, once I finish this call."
        ],
        "e": "Sure nhận lời xem giúp. Expensive và express chỉ gần âm expense."
       }
      ],
      "body": "",
      "audio": "Could you take a look at my expense claim?|A. Yes, it was quite expensive.|B. We took the express train.|C. Sure, once I finish this call.",
      "hidden": true,
      "recording": "set-40-12",
      "start": 12
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "At the start of every shift.",
        "o": [
         "At the start of every shift.",
         "Minus eighteen degrees.",
         "In the frozen foods aisle."
        ],
        "e": "Every shift nêu tần suất. Âm 18 độ là giá trị nhiệt độ."
       }
      ],
      "body": "",
      "audio": "How often do we check the freezer temperature?|A. At the start of every shift.|B. Minus eighteen degrees.|C. In the frozen foods aisle.",
      "hidden": true,
      "recording": "set-40-13",
      "start": 13
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "They should arrive this afternoon.",
        "o": [
         "They should arrive this afternoon.",
         "My surname is Bell.",
         "The names are in alphabetical order."
        ],
        "e": "Biết thời gian giao ngụ ý đã đặt. Câu hỏi phủ định không bắt buộc trả lời yes hoặc no."
       }
      ],
      "body": "",
      "audio": "Didn't you order more name badges?|A. They should arrive this afternoon.|B. My surname is Bell.|C. The names are in alphabetical order.",
      "hidden": true,
      "recording": "set-40-14",
      "start": 14
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "I'd use the one facing east.",
        "o": [
         "We've recorded three songs.",
         "I'd use the one facing east.",
         "A light lunch would be fine."
        ],
        "e": "Phòng hướng đông là lựa chọn phòng cụ thể. Light lunch là bữa nhẹ."
       }
      ],
      "body": "",
      "audio": "Which studio has the best natural light?|A. We've recorded three songs.|B. I'd use the one facing east.|C. A light lunch would be fine.",
      "hidden": true,
      "recording": "set-40-15",
      "start": 15
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "There's another roll under the till.",
        "o": [
         "There's another roll under the till.",
         "I ran all the way here.",
         "I received the email."
        ],
        "e": "Cuộn giấy dự phòng giải quyết vấn đề. Received chỉ gần âm receipt."
       }
      ],
      "body": "",
      "audio": "The receipt printer has run out of paper.|A. There's another roll under the till.|B. I ran all the way here.|C. I received the email.",
      "hidden": true,
      "recording": "set-40-16",
      "start": 16
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Only on weekends.",
        "o": [
         "It's a paperback.",
         "Only on weekends.",
         "The room was spotless."
        ],
        "e": "Only on weekends nêu điều kiện phải đặt. Book ở đây là động từ."
       }
      ],
      "body": "",
      "audio": "Do we have to book the practice room?|A. It's a paperback.|B. Only on weekends.|C. The room was spotless.",
      "hidden": true,
      "recording": "set-40-17",
      "start": 17
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "We've hired a specialist courier.",
        "o": [
         "At the city gallery.",
         "For a fortnight.",
         "We've hired a specialist courier."
        ],
        "e": "How hỏi cách vận chuyển nên chọn dịch vụ chuyển phát."
       }
      ],
      "body": "",
      "audio": "How are the exhibits getting to Leeds?|A. At the city gallery.|B. For a fortnight.|C. We've hired a specialist courier.",
      "hidden": true,
      "recording": "set-40-18",
      "start": 18
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Have you asked your supervisor?",
        "o": [
         "Have you asked your supervisor?",
         "I can prove it.",
         "Mine starts on Tuesday."
        ],
        "e": "Câu hỏi gợi ý hỏi quản lý là đáp lời gián tiếp phù hợp."
       }
      ],
      "body": "",
      "audio": "Who can approve a change to my rota?|A. Have you asked your supervisor?|B. I can prove it.|C. Mine starts on Tuesday.",
      "hidden": true,
      "recording": "set-40-19",
      "start": 19
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "We could remove a few desserts.",
        "o": [
         "The queue starts there.",
         "Two metres at most.",
         "We could remove a few desserts."
        ],
        "e": "Bớt món tráng miệng rút ngắn thực đơn, không phải hàng đợi."
       }
      ],
      "body": "",
      "audio": "Isn't the new menu a bit long?|A. The queue starts there.|B. Two metres at most.|C. We could remove a few desserts.",
      "hidden": true,
      "recording": "set-40-20",
      "start": 20
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Most asked for a follow-up session.",
        "o": [
         "It's in the repair shop.",
         "They brought their own pens.",
         "Most asked for a follow-up session."
        ],
        "e": "Muốn học tiếp cho thấy phản hồi tích cực, không chỉ mô tả vật dụng."
       }
      ],
      "body": "",
      "audio": "What did the workshop participants think?|A. It's in the repair shop.|B. They brought their own pens.|C. Most asked for a follow-up session.",
      "hidden": true,
      "recording": "set-40-21",
      "start": 21
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "I'll be on a flight then.",
        "o": [
         "I'll be on a flight then.",
         "Meetings are held upstairs.",
         "The building is quite old."
        ],
        "e": "Đang trên chuyến bay là lời từ chối gián tiếp vì trùng lịch."
       }
      ],
      "body": "",
      "audio": "Can you meet the architect at noon?|A. I'll be on a flight then.|B. Meetings are held upstairs.|C. The building is quite old.",
      "hidden": true,
      "recording": "set-40-22",
      "start": 22
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "A local carpenter made them.",
        "o": [
         "A local carpenter made them.",
         "They stood near the door.",
         "The show ends tomorrow."
        ],
        "e": "Where did you get hỏi nguồn cung. Vị trí trưng bày không phải nguồn."
       }
      ],
      "body": "",
      "audio": "Where did you get those display stands?|A. A local carpenter made them.|B. They stood near the door.|C. The show ends tomorrow.",
      "hidden": true,
      "recording": "set-40-23",
      "start": 23
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "The editor wants to check one figure.",
        "o": [
         "Out through the back.",
         "I prefer the evening news.",
         "The editor wants to check one figure."
        ],
        "e": "Cần kiểm tra số liệu là lý do chưa phát hành."
       }
      ],
      "body": "",
      "audio": "Why hasn't the newsletter gone out yet?|A. Out through the back.|B. I prefer the evening news.|C. The editor wants to check one figure.",
      "hidden": true,
      "recording": "set-40-24",
      "start": 24
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Actually, I have a company voucher.",
        "o": [
         "Yes, I sent the fax.",
         "Actually, I have a company voucher.",
         "The fair opens in July."
        ],
        "e": "Có phiếu thanh toán của công ty nên không cần chia tiền. Fair đồng âm fare."
       }
      ],
      "body": "",
      "audio": "Shall we split the taxi fare?|A. Yes, I sent the fax.|B. Actually, I have a company voucher.|C. The fair opens in July.",
      "hidden": true,
      "recording": "set-40-25",
      "start": 25
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Let me check the registration sheet.",
        "o": [
         "Let me check the registration sheet.",
         "They signed the contract.",
         "Saturday is fine with me."
        ],
        "e": "Danh sách đăng ký là nơi tra số lượng tình nguyện viên."
       }
      ],
      "body": "",
      "audio": "How many volunteers signed up for Saturday?|A. Let me check the registration sheet.|B. They signed the contract.|C. Saturday is fine with me.",
      "hidden": true,
      "recording": "set-40-26",
      "start": 26
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Only over video.",
        "o": [
         "Only over video.",
         "Behind the largest branch.",
         "We're opening at ten."
        ],
        "e": "Only over video xác nhận đã gặp trực tuyến."
       }
      ],
      "body": "",
      "audio": "You've met our new branch manager, haven't you?|A. Only over video.|B. Behind the largest branch.|C. We're opening at ten.",
      "hidden": true,
      "recording": "set-40-27",
      "start": 27
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "There isn't enough time to get it fitted.",
        "o": [
         "At the conference desk.",
         "There isn't enough time to get it fitted.",
         "It was a popular talk."
        ],
        "e": "Không đủ thời gian lắp thảm là lý do chưa nên thay."
       }
      ],
      "body": "",
      "audio": "Should we replace the carpet before the conference?|A. At the conference desk.|B. There isn't enough time to get it fitted.|C. It was a popular talk.",
      "hidden": true,
      "recording": "set-40-28",
      "start": 28
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "We'll text you as soon as it's ready.",
        "o": [
         "We'll text you as soon as it's ready.",
         "A leather strap, please.",
         "I watch it every night."
        ],
        "e": "Sẽ nhắn khi sửa xong là câu trả lời về thời điểm đến lấy."
       }
      ],
      "body": "",
      "audio": "When can I collect my repaired watch?|A. We'll text you as soon as it's ready.|B. A leather strap, please.|C. I watch it every night.",
      "hidden": true,
      "recording": "set-40-29",
      "start": 29
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Choose the best response.",
        "a": "Of course. Is that better?",
        "o": [
         "A little sugar, thanks.",
         "It's the lowest price.",
         "Of course. Is that better?"
        ],
        "e": "Người đáp đồng ý hạ rèm và hỏi mức đó đã ổn chưa."
       }
      ],
      "body": "",
      "audio": "Would you mind lowering the blind a little?|A. A little sugar, thanks.|B. It's the lowest price.|C. Of course. Is that better?",
      "hidden": true,
      "recording": "set-40-30",
      "start": 30
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Where are the speakers?",
        "a": "At a gallery",
        "o": [
         "At a clinic",
         "At a bank",
         "At a garage",
         "At a gallery"
        ],
        "e": "Prints, hang và gallery cùng chỉ nơi triển lãm tranh."
       },
       {
        "p": "What is wrong with the labels?",
        "a": "Prices are outdated.",
        "o": [
         "They are too small.",
         "They are wet.",
         "Prices are outdated.",
         "Names are missing."
        ],
        "e": "Last year's prices là giá năm cũ."
       },
       {
        "p": "What will the second speaker do?",
        "a": "Produce replacement labels",
        "o": [
         "Deliver a speech",
         "Frame the prints",
         "Update the software",
         "Produce replacement labels"
        ],
        "e": "Print new labels là in nhãn thay thế."
       }
      ],
      "body": "",
      "audio": "I brought the prints for tonight's opening, but the labels list last year's prices.|The gallery switched systems on Monday. I'll print new labels from the catalogue.|Thanks. I'll hang the prints while you do that.",
      "recording": "set-40-31",
      "start": 31
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What is being arranged?",
        "a": "Furniture rental",
        "o": [
         "A band rehearsal",
         "Photography",
         "Flower delivery",
         "Furniture rental"
        ],
        "e": "Folding chairs và rental chỉ việc thuê ghế."
       },
       {
        "p": "How long is the minimum charge for?",
        "a": "A weekend",
        "o": [
         "A morning",
         "A weekend",
         "A month",
         "One week"
        ],
        "e": "Whole weekend vẫn tính dù chỉ dùng một ngày."
       },
       {
        "p": "What does the caller request?",
        "a": "A written price estimate",
        "o": [
         "A seating plan",
         "A refund",
         "A written price estimate",
         "Extra storage"
        ],
        "e": "Email a quote nghĩa là báo giá bằng văn bản."
       }
      ],
      "body": "",
      "audio": "I'm calling about the folding chairs for our wedding. Is there a minimum rental period?|We charge for a whole weekend, even if you only use them on Saturday.|Fine. Could you email me a quote for eighty, including delivery?",
      "recording": "set-40-32",
      "start": 34
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Why might the trains be busy?",
        "a": "A sporting event",
        "o": [
         "A sporting event",
         "A strike",
         "Bad weather",
         "A holiday sale"
        ],
        "e": "Cup final là trận chung kết tranh cúp."
       },
       {
        "p": "What alternative is proposed?",
        "a": "A coach",
        "o": [
         "A flight",
         "A rental car",
         "A coach",
         "A ferry"
        ],
        "e": "Coach là xe khách. Harbour chỉ điểm đón."
       },
       {
        "p": "What information is needed?",
        "a": "How to reach the departure point",
        "o": [
         "How to reach the departure point",
         "How to return tickets",
         "When the game ends",
         "Where to buy a trophy"
        ],
        "e": "Người nói cần tuyến buýt tới bến cảng."
       }
      ],
      "body": "",
      "audio": "The return train is sold out. I didn't realise the cup final was that afternoon.|The coach still has seats, but it leaves from the harbour, not the station.|I'll book two now. Can you find out which bus goes to the harbour?",
      "recording": "set-40-33",
      "start": 37
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Who is arriving tomorrow?",
        "a": "A new employee",
        "o": [
         "A new employee",
         "A customer",
         "A journalist",
         "A supplier"
        ],
        "e": "New assistant starts nghĩa là nhân viên bắt đầu làm."
       },
       {
        "p": "What has already been done?",
        "a": "A problem has been reported.",
        "o": [
         "A password has been reset.",
         "A course has ended.",
         "A desk has been removed.",
         "A problem has been reported."
        ],
        "e": "Log a ticket là gửi yêu cầu hỗ trợ."
       },
       {
        "p": "Where will the laptop be left?",
        "a": "In the training room",
        "o": [
         "At reception",
         "In the training room",
         "In a car",
         "At a repair shop"
        ],
        "e": "Câu cuối nêu phòng đào tạo."
       }
      ],
      "body": "",
      "audio": "Our new assistant starts tomorrow, but her desk still has no network connection.|I've already logged a ticket. In the meantime she can use my laptop on the wireless network.|Great. I'll leave it in the training room with her welcome pack.",
      "recording": "set-40-34",
      "start": 40
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Why does the customer ask about ingredients?",
        "a": "A guest has a dietary restriction.",
        "o": [
         "The price has changed.",
         "A menu is being translated.",
         "The soup is cold.",
         "A guest has a dietary restriction."
        ],
        "e": "Khách tối nay tránh sản phẩm sữa."
       },
       {
        "p": "What is used in the soup?",
        "a": "Coconut milk",
        "o": [
         "Yoghurt",
         "Butter",
         "Coconut milk",
         "Cheese"
        ],
        "e": "Câu đáp nói rõ coconut milk."
       },
       {
        "p": "What will the customer probably do next?",
        "a": "Shop for ingredients",
        "o": [
         "Pay for a lesson",
         "Reserve another table",
         "Cancel a dinner",
         "Shop for ingredients"
        ],
        "e": "Sau khi nhận công thức, người nói định ghé chợ."
       }
      ],
      "body": "",
      "audio": "This soup is excellent. Does it contain cream? My guest tonight avoids dairy products.|We use coconut milk. I can give you the recipe if you'd like.|That would be wonderful. I'll stop at the market on my way home.",
      "recording": "set-40-35",
      "start": 43
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What is scheduled for Wednesday?",
        "a": "A lift shutdown",
        "o": [
         "A staff party",
         "A lift shutdown",
         "A rent increase",
         "A fire drill"
        ],
        "e": "Thang máy ngừng cả thứ Tư."
       },
       {
        "p": "Why is the second speaker concerned?",
        "a": "An item is heavy.",
        "o": [
         "An invoice is missing.",
         "A door is locked.",
         "An item is heavy.",
         "A lease has expired."
        ],
        "e": "Máy photocopy nặng hơn 100 kg nên khó mang lên cầu thang."
       },
       {
        "p": "What does the first speaker plan to change?",
        "a": "A delivery date",
        "o": [
         "A floor plan",
         "A delivery date",
         "A product model",
         "A supplier"
        ],
        "e": "Dời giao hàng từ thứ Tư sang thứ Năm."
       }
      ],
      "body": "",
      "audio": "Did you see the note from the landlord? The lift will be shut down all Wednesday.|But that's when our new copier is due. It weighs more than a hundred kilos.|I'll call the supplier and move the delivery to Thursday.",
      "recording": "set-40-36",
      "start": 46
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What is the problem with the interview?",
        "a": "Background noise",
        "o": [
         "Background noise",
         "A short answer",
         "Poor lighting",
         "A missing file"
        ],
        "e": "Quạt bếp gây tiếng ồn nền."
       },
       {
        "p": "Where is another recording suggested?",
        "a": "In a dining room",
        "o": [
         "In a dining room",
         "In a garden",
         "In a studio",
         "In an office"
        ],
        "e": "Dining room là phòng ăn được đề xuất."
       },
       {
        "p": "Who will be contacted first?",
        "a": "An engineer",
        "o": [
         "An engineer",
         "A photographer",
         "A customer",
         "A waiter"
        ],
        "e": "Người nói sẽ nhờ kỹ sư lọc tiếng trước."
       }
      ],
      "body": "",
      "audio": "I've checked the audio from our interview with the chef. The kitchen fans are really loud.|Can we record it again in the dining room before the restaurant opens?|She's away until Friday. I'll ask our engineer to filter out the noise first.",
      "recording": "set-40-37",
      "start": 49
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What service do the speakers offer?",
        "a": "Guided cycling trips",
        "o": [
         "Map printing",
         "Guided cycling trips",
         "Bicycle manufacturing",
         "Driving lessons"
        ],
        "e": "Bike tour là chuyến tham quan bằng xe đạp."
       },
       {
        "p": "Why can the family be accommodated?",
        "a": "The children have bikes.",
        "o": [
         "The children have bikes.",
         "More equipment arrived.",
         "Two adults cancelled.",
         "The route is shorter."
        ],
        "e": "Chỉ cần hai xe cho cha mẹ vì trẻ mang xe riêng."
       },
       {
        "p": "What should the parents be reminded about?",
        "a": "Protective equipment",
        "o": [
         "Protective equipment",
         "A deposit",
         "Train tickets",
         "Meal times"
        ],
        "e": "Helmets là mũ bảo hiểm."
       }
      ],
      "body": "",
      "audio": "Our bike tour is nearly full. We've got just two adult bicycles left.|A family of four just called. The children are bringing their own bikes.|Then we can take them. Send the parents the route and remind them about helmets.",
      "recording": "set-40-38",
      "start": 52
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What was ordered?",
        "a": "Tiles",
        "o": [
         "Windows",
         "Carpets",
         "Tiles",
         "Bricks"
        ],
        "e": "Twelve boxes of tiles là mười hai hộp gạch lát."
       },
       {
        "p": "Why were two boxes separated?",
        "a": "They contain another colour.",
        "o": [
         "They belong to a different buyer.",
         "They are damaged.",
         "They are returns.",
         "They contain another colour."
        ],
        "e": "Màu khác nên xếp trên pa-lét riêng."
       },
       {
        "p": "What will the first speaker sign?",
        "a": "A delivery note",
        "o": [
         "A cheque",
         "A lease",
         "A delivery note",
         "A warranty"
        ],
        "e": "Người nhận đã thấy đủ hàng nên ký phiếu giao."
       }
      ],
      "body": "",
      "audio": "I thought our order included twelve boxes of tiles. I count ten.|The other two are on a separate pallet because they're a different colour.|Ah, there they are. I'll sign the delivery note now.",
      "recording": "set-40-39",
      "start": 55
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What ability is needed?",
        "a": "Speaking a foreign language",
        "o": [
         "Managing payroll",
         "Speaking a foreign language",
         "Repairing computers",
         "Writing code"
        ],
        "e": "Speaks Spanish là yêu cầu ngoại ngữ."
       },
       {
        "p": "Why is Rosa busy in the afternoon?",
        "a": "She is guiding visitors.",
        "o": [
         "She is attending a wedding.",
         "She is travelling abroad.",
         "She is guiding visitors.",
         "She is taking a class."
        ],
        "e": "Leading the walking tour là hướng dẫn khách đi bộ."
       },
       {
        "p": "Who may work later in the day?",
        "a": "Diego",
        "o": [
         "A translator from abroad",
         "Diego",
         "A new intern",
         "Rosa"
        ],
        "e": "Diego được nhờ phụ trách thời gian còn lại."
       }
      ],
      "body": "",
      "audio": "We need someone at the information desk who speaks Spanish on Sunday.|Rosa's fluent, but she's leading the afternoon walking tour.|Could she take the morning shift? I'll ask Diego to cover the rest of the day.",
      "recording": "set-40-40",
      "start": 58
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Where does this conversation probably take place?",
        "a": "At a print shop",
        "o": [
         "At a library",
         "At a recycling depot",
         "At a print shop",
         "At a camera store"
        ],
        "e": "Proof, ink và copies là từ liên quan in ấn."
       },
       {
        "p": "What causes the difference in appearance?",
        "a": "The type of paper",
        "o": [
         "The camera angle",
         "The type of paper",
         "The room temperature",
         "The size of the order"
        ],
        "e": "Giấy tái chế hút nhiều mực hơn."
       },
       {
        "p": "What will the speakers try next?",
        "a": "Another material",
        "o": [
         "A smaller order",
         "Another material",
         "A different photographer",
         "A new delivery route"
        ],
        "e": "Smoother stock là loại giấy mịn hơn."
       }
      ],
      "body": "",
      "audio": "That proof looks much darker than the image on my screen.|It's the recycled paper. It absorbs more ink. We can try a smoother stock.|Let's do that before you run all five hundred copies.",
      "recording": "set-40-41",
      "start": 61
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What is missing from the baskets?",
        "a": "Cards",
        "o": [
         "Cards",
         "Room keys",
         "Apples",
         "Ribbons"
        ],
        "e": "None has a greeting card nghĩa là không có thiệp."
       },
       {
        "p": "Who received the envelope according to its address?",
        "a": "The concierge",
        "o": [
         "The accountant",
         "The concierge",
         "The driver",
         "The chef"
        ],
        "e": "Addressed to the concierge chỉ người nhận trên phong bì."
       },
       {
        "p": "When will the speaker collect the items?",
        "a": "Before guests arrive",
        "o": [
         "During checkout",
         "After dinner",
         "Before guests arrive",
         "Next week"
        ],
        "e": "Before delegates check in là trước lúc đại biểu nhận phòng."
       }
      ],
      "body": "",
      "audio": "The fruit baskets arrived at the hotel, but none of them has a greeting card.|I put the cards in an envelope addressed to the concierge.|I'll go down and get them before the delegates check in.",
      "recording": "set-40-42",
      "start": 64
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What is the visitor completing?",
        "a": "A membership application",
        "o": [
         "A job advertisement",
         "A tax return",
         "A membership application",
         "A property sale"
        ],
        "e": "Membership form là phiếu đăng ký thành viên."
       },
       {
        "p": "What alternative document is accepted?",
        "a": "An employer's letter",
        "o": [
         "A bank card",
         "A travel pass",
         "An employer's letter",
         "A rent receipt"
        ],
        "e": "Thư của bên tuyển dụng thay cho địa chỉ địa phương."
       },
       {
        "p": "What does the visitor offer to do?",
        "a": "Send a digital document",
        "o": [
         "Send a digital document",
         "Pay in cash",
         "Return tomorrow",
         "Call a landlord"
        ],
        "e": "Forward từ điện thoại là chuyển tiếp bản điện tử."
       }
      ],
      "body": "",
      "audio": "Could you help me with this membership form? I don't have a local address yet.|We accept a letter from your employer instead. It needs to show your name and start date.|I have that on my phone. Can I forward it to you now?",
      "recording": "set-40-43",
      "start": 67
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "Where is the announcement being made?",
        "a": "On a ferry",
        "o": [
         "In an airport",
         "On a train",
         "At a bicycle shop",
         "On a ferry"
        ],
        "e": "Aboard và vessel chỉ trên tàu."
       },
       {
        "p": "Why is an area closed?",
        "a": "Windy conditions",
        "o": [
         "Windy conditions",
         "Lack of staff",
         "A private event",
         "Repairs"
        ],
        "e": "Strong winds khiến boong trên đóng."
       },
       {
        "p": "What should cyclists keep ready?",
        "a": "Tickets",
        "o": [
         "Maps",
         "Tickets",
         "Passports",
         "Locks"
        ],
        "e": "Vé có số để đối chiếu với thẻ xe."
       }
      ],
      "body": "",
      "audio": "Welcome aboard the island ferry. Strong winds mean that the upper deck will remain closed for the first twenty minutes. Passengers with bicycles should keep their tickets handy. A crew member will need to match each number to the tag on your bike before you leave the vessel.",
      "recording": "set-40-44",
      "start": 70
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What type of business is calling?",
        "a": "An optical shop",
        "o": [
         "An optical shop",
         "A photo lab",
         "A furniture store",
         "A clothing factory"
        ],
        "e": "Frames, lenses, glasses cùng chỉ cửa hàng kính."
       },
       {
        "p": "What is still being prepared?",
        "a": "Lenses",
        "o": [
         "Lenses",
         "An automated recording",
         "A display case",
         "A bill"
        ],
        "e": "Tròng kính cần thêm một ngày ở phòng kỹ thuật."
       },
       {
        "p": "What will Nick do tomorrow?",
        "a": "Arrange an appointment",
        "o": [
         "Close the shop",
         "Arrange an appointment",
         "Collect old equipment",
         "Deliver a parcel"
        ],
        "e": "Ring to arrange a fitting là gọi để hẹn chỉnh kính."
       }
      ],
      "body": "",
      "audio": "Hello, this is Nick at Valley Optics. Your new frames have arrived, but the lenses need another day in the lab. Please disregard yesterday's automated message. I'll ring you tomorrow afternoon to arrange a fitting. You can keep your old glasses until then.",
      "recording": "set-40-45",
      "start": 73
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "Who is being addressed?",
        "a": "Market traders",
        "o": [
         "Stage actors",
         "Bus drivers",
         "School pupils",
         "Market traders"
        ],
        "e": "Stallholders là chủ các quầy."
       },
       {
        "p": "What will occupy the former bin site?",
        "a": "A stage",
        "o": [
         "A new clock",
         "A stage",
         "A car park",
         "A food truck"
        ],
        "e": "Make space for a children's stage là nhường chỗ cho sân khấu."
       },
       {
        "p": "What will happen at three?",
        "a": "Questionnaires will be collected.",
        "o": [
         "Questionnaires will be collected.",
         "The market will close.",
         "A play will begin.",
         "Bins will be delivered."
        ],
        "e": "Collect the survey là thu phiếu khảo sát."
       }
      ],
      "body": "",
      "audio": "Before we open the market, a reminder for stallholders. The recycling bins have moved behind the clock tower to make space for a children's stage. Please flatten all cardboard boxes. At three, a volunteer will visit each stall to collect the survey we handed out last week.",
      "recording": "set-40-46",
      "start": 76
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "Why is the office temporarily closed?",
        "a": "Staff development",
        "o": [
         "A public holiday",
         "Staff development",
         "Building work",
         "A power cut"
        ],
        "e": "Staff training là đào tạo nhân viên."
       },
       {
        "p": "How can a regular appointment be changed?",
        "a": "Through an emailed link",
        "o": [
         "Through a pharmacy",
         "Through an emailed link",
         "By visiting a bank",
         "By sending a letter"
        ],
        "e": "Đường dẫn nằm trong email nhắc hẹn."
       },
       {
        "p": "What should urgent callers do?",
        "a": "Remain on the line",
        "o": [
         "Call again next month",
         "Remain on the line",
         "Leave a written note",
         "Visit a website"
        ],
        "e": "Stay on the line nghĩa là giữ máy."
       }
      ],
      "body": "",
      "audio": "You've reached Brook Dental. We're closed for staff training until two this afternoon. If you're calling to change a routine appointment, use the link in your reminder email. For urgent problems, stay on the line and your call will be transferred to our partner clinic.",
      "recording": "set-40-47",
      "start": 79
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What can visitors see upstairs?",
        "a": "A working model",
        "o": [
         "A restaurant",
         "A photography class",
         "A working model",
         "A ticket counter"
        ],
        "e": "Mô hình hoạt động ở tầng trên, bánh xe thật đã dừng."
       },
       {
        "p": "Why is photography restricted in one room?",
        "a": "Light may damage materials.",
        "o": [
         "The room is private.",
         "Light may damage materials.",
         "The floor is unstable.",
         "A film is being made."
        ],
        "e": "Thuốc nhuộm nhạy với ánh sáng."
       },
       {
        "p": "Where should visitors gather later?",
        "a": "Near the fountain",
        "o": [
         "On the bus",
         "Near the fountain",
         "At the wheel",
         "In the textile room"
        ],
        "e": "Beside the fountain là cạnh đài phun nước."
       }
      ],
      "body": "",
      "audio": "Our first stop today is the old water mill. The wheel no longer turns, but you'll see a working model upstairs. Photography is allowed everywhere except the textile room, where the dyes are sensitive to light. Meet me beside the fountain at half past eleven.",
      "recording": "set-40-48",
      "start": 82
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What is the message about?",
        "a": "Parking access",
        "o": [
         "Parking access",
         "Car repairs",
         "Hotel reservations",
         "Driving tests"
        ],
        "e": "Nội dung xoay quanh thẻ vào gara."
       },
       {
        "p": "Where are replacement cards available?",
        "a": "At security",
        "o": [
         "At a petrol station",
         "At security",
         "At a rental desk",
         "In the mailroom"
        ],
        "e": "Collect from security là nhận tại bộ phận an ninh."
       },
       {
        "p": "What must some drivers register?",
        "a": "A vehicle identifier",
        "o": [
         "A credit limit",
         "A home address",
         "A vehicle identifier",
         "Their working hours"
        ],
        "e": "Number plate là biển số xe thuê."
       }
      ],
      "body": "",
      "audio": "This is a message for all staff using the underground garage. Your old access cards stop working on Friday evening. New ones can be collected from security on level one. If you drive a rental vehicle, please register its number plate online before using the garage.",
      "recording": "set-40-49",
      "start": 85
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What is the listener using?",
        "a": "A digital guide",
        "o": [
         "A paper ticket",
         "A digital guide",
         "A radio transmitter",
         "A fitness machine"
        ],
        "e": "Download và tap chỉ hướng dẫn số."
       },
       {
        "p": "How can the map be refreshed?",
        "a": "Touch a symbol",
        "o": [
         "Scan a receipt",
         "Enter a password",
         "Touch a symbol",
         "Shake the phone"
        ],
        "e": "Tap the compass symbol để cập nhật."
       },
       {
        "p": "Why is a detour necessary?",
        "a": "A path is under construction.",
        "o": [
         "A race is in progress.",
         "A path is under construction.",
         "Water levels have risen.",
         "A station is closed."
        ],
        "e": "Lối gỗ đang được xây lại nên đi theo biển cam."
       }
      ],
      "body": "",
      "audio": "Thank you for downloading our trail guide. To save battery power, the map updates only when you tap the compass symbol. The wooden path across the marsh is being rebuilt, so follow the orange signs instead. Drinking water is available at the ranger station just beyond the marsh.",
      "recording": "set-40-50",
      "start": 88
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What will be sold first?",
        "a": "Office furniture",
        "o": [
         "A vehicle",
         "Kitchen equipment",
         "Garden tools",
         "Office furniture"
        ],
        "e": "Start with chỉ nhóm mở đầu."
       },
       {
        "p": "Why is the van unavailable?",
        "a": "Its owner changed plans.",
        "o": [
         "It broke down.",
         "Its owner changed plans.",
         "It was sold yesterday.",
         "Its registration expired."
        ],
        "e": "Chủ quyết định giữ lại xe."
       },
       {
        "p": "What must buyers do by tomorrow noon?",
        "a": "Take their goods away",
        "o": [
         "Submit a catalogue",
         "Arrange an inspection",
         "Take their goods away",
         "Return a ticket"
        ],
        "e": "Remove purchases là mang hàng đã mua đi."
       }
      ],
      "body": "",
      "audio": "At this afternoon's auction we'll start with the office furniture, followed by the kitchen equipment. The delivery van listed on page six has been withdrawn because the owner has decided to keep it. Buyers must remove purchases by noon tomorrow. Trolleys are available at the exit.",
      "recording": "set-40-51",
      "start": 91
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What prompted a programme change?",
        "a": "A performer's health problem",
        "o": [
         "A lighting failure",
         "A damaged instrument",
         "A performer's health problem",
         "A delayed train"
        ],
        "e": "Diễn viên bị mất giọng."
       },
       {
        "p": "What option is offered to ticket holders?",
        "a": "Attend on another date",
        "o": [
         "Meet the cast",
         "Choose a different seat",
         "Receive a souvenir",
         "Attend on another date"
        ],
        "e": "Đổi sang thứ Năm tuần tới để xem kịch đầy đủ."
       },
       {
        "p": "What is Fran asked to do?",
        "a": "Display a notice",
        "o": [
         "Call an actor",
         "Unlock a gate",
         "Play music",
         "Display a notice"
        ],
        "e": "Put a notice on the front doors là dán thông báo."
       }
      ],
      "body": "",
      "audio": "Hi Fran, it's Omar from the theatre. One of the actors has lost his voice, so tonight's performance will be a concert version without dialogue. Anyone who prefers the full play can exchange tickets for next Thursday. Please put a notice on the front doors before the box office opens.",
      "recording": "set-40-52",
      "start": 94
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "What is being introduced?",
        "a": "Reusable packaging",
        "o": [
         "A cash bonus",
         "Reusable packaging",
         "A new factory shift",
         "A meal delivery route"
        ],
        "e": "Hộp ăn trưa được dùng nhiều lần."
       },
       {
        "p": "How can workers recover the deposit?",
        "a": "Return the container",
        "o": [
         "Show a payslip",
         "Return the container",
         "Buy a second lunch",
         "Complete a survey"
        ],
        "e": "Trả hộp rỗng để nhận lại tiền đặt cọc."
       },
       {
        "p": "Where is the return machine?",
        "a": "Near the loading bay",
        "o": [
         "In the staff lounge",
         "Inside the lift",
         "At the main gate",
         "Near the loading bay"
        ],
        "e": "Máy đặt gần khu bốc dỡ hàng."
       }
      ],
      "body": "",
      "audio": "We are introducing reusable lunch containers at our factory canteen next week. On your first visit, pay a refundable deposit of four dollars. Bring the empty container back to any cashier to reclaim it. Those working nights can use the return machine near the loading bay instead.",
      "recording": "set-40-53",
      "start": 97
     }
    ],
    "n": 100
   },
   {
    "name": "Reading",
    "min": 75,
    "blocks": [
     {
      "part": 5,
      "qs": [
       {
        "p": "The auditorium seats ___ 450 people when the balcony is open.",
        "a": "approximately",
        "o": [
         "approximately",
         "approximate",
         "approximating",
         "approximation"
        ],
        "e": "Trạng từ approximately bổ nghĩa cho số 450, nghĩa là khoảng 450 người."
       }
      ],
      "body": "",
      "audio": "",
      "start": 0
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Invoices must bear the signature of the person ___ authorised the purchase.",
        "a": "who",
        "o": [
         "who",
         "which",
         "whom",
         "whose"
        ],
        "e": "Who làm chủ ngữ của authorised và thay cho person."
       }
      ],
      "body": "",
      "audio": "",
      "start": 1
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "A detailed map is enclosed ___ your convenience.",
        "a": "for",
        "o": [
         "among",
         "to",
         "for",
         "by"
        ],
        "e": "For your convenience nghĩa là để quý khách tiện sử dụng."
       }
      ],
      "body": "",
      "audio": "",
      "start": 2
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The directors have not yet reached a ___ on the relocation plan.",
        "a": "decision",
        "o": [
         "decisively",
         "decision",
         "decisive",
         "decide"
        ],
        "e": "Reach a decision là đi đến quyết định. Sau a cần danh từ."
       }
      ],
      "body": "",
      "audio": "",
      "start": 3
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The agency will not release the photographs ___ the client gives written consent.",
        "a": "until",
        "o": [
         "besides",
         "during",
         "until",
         "owing to"
        ],
        "e": "Not until + mệnh đề chỉ chưa công bố cho tới khi được phép."
       }
      ],
      "body": "",
      "audio": "",
      "start": 4
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Our warehouse is more ___ located than the previous one.",
        "a": "conveniently",
        "o": [
         "convenience",
         "convenient",
         "conveniences",
         "conveniently"
        ],
        "e": "Trạng từ conveniently bổ nghĩa cho located trong so sánh hơn."
       }
      ],
      "body": "",
      "audio": "",
      "start": 5
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "We regret ___ you that the afternoon cruise is fully booked.",
        "a": "to inform",
        "o": [
         "inform",
         "to informing",
         "to inform",
         "informed"
        ],
        "e": "Regret to inform là lấy làm tiếc phải thông báo tin không vui."
       }
      ],
      "body": "",
      "audio": "",
      "start": 6
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Annual passes are valid at all branches ___ the airport outlet.",
        "a": "except",
        "o": [
         "although",
         "except",
         "against",
         "between"
        ],
        "e": "Except loại riêng chi nhánh sân bay khỏi phạm vi áp dụng."
       }
      ],
      "body": "",
      "audio": "",
      "start": 7
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The design team will present ___ findings to the board next week.",
        "a": "its",
        "o": [
         "itself",
         "its",
         "it",
         "it is"
        ],
        "e": "Its là tính từ sở hữu của chủ thể tập thể team trước findings."
       }
      ],
      "body": "",
      "audio": "",
      "start": 8
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The new packing line has enabled us ___ waste significantly.",
        "a": "to reduce",
        "o": [
         "to reduce",
         "reduce",
         "reduced",
         "reducing"
        ],
        "e": "Enable someone to do là giúp ai có thể làm gì."
       }
      ],
      "body": "",
      "audio": "",
      "start": 9
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The assistant checked each carton ___ before sealing it.",
        "a": "individually",
        "o": [
         "individuality",
         "individually",
         "individuals",
         "individual"
        ],
        "e": "Individually là trạng từ, nghĩa là kiểm tra riêng từng thùng."
       }
      ],
      "body": "",
      "audio": "",
      "start": 10
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "No changes can be made once the invitation cards ___ printed.",
        "a": "have been",
        "o": [
         "were being",
         "have",
         "will",
         "have been"
        ],
        "e": "Thiệp được in nên dùng bị động hoàn thành have been printed sau once."
       }
      ],
      "body": "",
      "audio": "",
      "start": 11
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "A complimentary breakfast is included in the room ___.",
        "a": "rate",
        "o": [
         "wage",
         "interest",
         "rate",
         "speed"
        ],
        "e": "Room rate là giá phòng, wage chỉ tiền công."
       }
      ],
      "body": "",
      "audio": "",
      "start": 12
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The manufacturer intends to phase ___ its older models by December.",
        "a": "out",
        "o": [
         "along",
         "out",
         "behind",
         "over"
        ],
        "e": "Phase out là loại bỏ dần các mẫu cũ."
       }
      ],
      "body": "",
      "audio": "",
      "start": 13
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "___ the high cost of materials, the builder stayed within budget.",
        "a": "Despite",
        "o": [
         "Because",
         "Even though",
         "Despite",
         "Whereas"
        ],
        "e": "Despite đứng trước cụm danh từ và diễn tả nhượng bộ."
       }
      ],
      "body": "",
      "audio": "",
      "start": 14
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Every applicant is required to provide two professional ___.",
        "a": "references",
        "o": [
         "refers",
         "references",
         "refer",
         "referring"
        ],
        "e": "Two cần danh từ số nhiều. Professional references là người hoặc thư giới thiệu nghề nghiệp."
       }
      ],
      "body": "",
      "audio": "",
      "start": 15
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The factory has operated continuously ___ the merger six years ago.",
        "a": "since",
        "o": [
         "over",
         "while",
         "among",
         "since"
        ],
        "e": "Since đi với mốc bắt đầu và hiện tại hoàn thành."
       }
      ],
      "body": "",
      "audio": "",
      "start": 16
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Please notify reception ___ if you notice a leak.",
        "a": "immediately",
        "o": [
         "immediacy",
         "immediately",
         "more immediate",
         "immediate"
        ],
        "e": "Immediately là trạng từ chỉ cần báo ngay."
       }
      ],
      "body": "",
      "audio": "",
      "start": 17
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Had we known about the roadworks, we ___ a different route.",
        "a": "would have taken",
        "o": [
         "are taking",
         "will take",
         "would have taken",
         "take"
        ],
        "e": "Had we known đảo ngữ điều kiện loại ba, kết quả giả định trong quá khứ."
       }
      ],
      "body": "",
      "audio": "",
      "start": 18
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The recycling bins are located ___ the loading dock and the rear exit.",
        "a": "between",
        "o": [
         "beyond",
         "between",
         "among",
         "throughout"
        ],
        "e": "Between A and B nói vị trí giữa hai mốc."
       }
      ],
      "body": "",
      "audio": "",
      "start": 19
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "This is the ___ durable fabric in our outdoor collection.",
        "a": "most",
        "o": [
         "much",
         "more",
         "many",
         "most"
        ],
        "e": "The most durable là so sánh nhất trong toàn bộ bộ sưu tập."
       }
      ],
      "body": "",
      "audio": "",
      "start": 20
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Only staff with valid identification may ___ the restricted area.",
        "a": "enter",
        "o": [
         "entering",
         "entered",
         "entrance",
         "enter"
        ],
        "e": "May đi với nguyên mẫu enter, không thêm giới từ trước area."
       }
      ],
      "body": "",
      "audio": "",
      "start": 21
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The final payment is ___ within ten days of delivery.",
        "a": "due",
        "o": [
         "due",
         "likely to",
         "owing to",
         "bound to"
        ],
        "e": "Payment is due nêu hạn thanh toán. Các cụm có to không nối trực tiếp với within ở đây."
       }
      ],
      "body": "",
      "audio": "",
      "start": 22
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Customers are encouraged to take ___ of our early booking discount.",
        "a": "advantage",
        "o": [
         "attention",
         "advantage",
         "careful",
         "interest"
        ],
        "e": "Take advantage of là tận dụng ưu đãi."
       }
      ],
      "body": "",
      "audio": "",
      "start": 23
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The consultant recommended that the company ___ its return policy.",
        "a": "simplify",
        "o": [
         "simplifying",
         "simplify",
         "simplification",
         "simplifies"
        ],
        "e": "Recommend that + chủ ngữ + nguyên mẫu là cấu trúc giả định trong đề xuất."
       }
      ],
      "body": "",
      "audio": "",
      "start": 24
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "All three designs meet the technical ___ set out in the brief.",
        "a": "requirements",
        "o": [
         "requirements",
         "requiring",
         "requires",
         "required"
        ],
        "e": "Meet requirements là đáp ứng yêu cầu, technical bổ nghĩa danh từ."
       }
      ],
      "body": "",
      "audio": "",
      "start": 25
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "___ you need a parking permit, please contact security.",
        "a": "Should",
        "o": [
         "Across",
         "Despite",
         "During",
         "Should"
        ],
        "e": "Should đứng đầu thay If you should trong điều kiện lịch sự."
       }
      ],
      "body": "",
      "audio": "",
      "start": 26
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The issue was resolved without ___ the afternoon service.",
        "a": "interrupting",
        "o": [
         "to interrupt",
         "interrupt",
         "interrupted",
         "interrupting"
        ],
        "e": "Without là giới từ, theo sau bằng V-ing."
       }
      ],
      "body": "",
      "audio": "",
      "start": 27
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "Our customer base has grown steadily as a result ___ local advertising.",
        "a": "of",
        "o": [
         "of",
         "in",
         "to",
         "for"
        ],
        "e": "As a result of đứng trước cụm danh từ nêu nguyên nhân."
       }
      ],
      "body": "",
      "audio": "",
      "start": 28
     },
     {
      "part": 5,
      "qs": [
       {
        "p": "The team completed the survey ahead of ___.",
        "a": "schedule",
        "o": [
         "agenda",
         "appointment",
         "schedule",
         "calendar"
        ],
        "e": "Ahead of schedule nghĩa là sớm hơn kế hoạch."
       }
      ],
      "body": "",
      "audio": "",
      "start": 29
     },
     {
      "part": 6,
      "qs": [
       {
        "p": "Choose the best option for blank (131).",
        "a": "replace",
        "o": [
         "replace",
         "replaces",
         "replacement",
         "replacing"
        ],
        "e": "Contractors là chủ ngữ số nhiều, cần động từ replace trong mệnh đề thời gian."
       },
       {
        "p": "Choose the best option for blank (132).",
        "a": "This entrance is accessible to wheelchair users.",
        "o": [
         "The east entrance will remain the only way in.",
         "This entrance is accessible to wheelchair users.",
         "The park has hired a new gardener.",
         "Our fees were reduced last year."
        ],
        "e": "This entrance nối với cửa bên vừa nêu, bổ sung thông tin tiếp cận."
       },
       {
        "p": "Choose the best option for blank (133).",
        "a": "weekly",
        "o": [
         "weeks",
         "weekly",
         "weekend",
         "week"
        ],
        "e": "Thứ Hai hằng tuần giải thích tần suất weekly."
       },
       {
        "p": "Choose the best option for blank (134).",
        "a": "registered",
        "o": [
         "registered",
         "registration of",
         "register",
         "registering"
        ],
        "e": "Registered email address là địa chỉ đã đăng ký."
       }
      ],
      "body": "To: Studio members\nThe east entrance will close on 3 May while contractors (131) ___ the damaged steps. Please use the side door opposite the park. (132) ___ The keypad code there will be changed (133) ___ for security reasons. A fresh code will be sent to your (134) ___ email address every Monday.",
      "audio": "",
      "start": 30
     },
     {
      "part": 6,
      "qs": [
       {
        "p": "Choose the best option for blank (135).",
        "a": "reserving",
        "o": [
         "reserve",
         "reserving",
         "reservation of",
         "reserved"
        ],
        "e": "Sau for dùng reserving. Reserve a place là giữ chỗ."
       },
       {
        "p": "Choose the best option for blank (136).",
        "a": "challenge",
        "o": [
         "challenging",
         "challenges",
         "challenge",
         "challenged"
        ],
        "e": "A workplace challenge là một khó khăn ở nơi làm việc, a yêu cầu số ít."
       },
       {
        "p": "Choose the best option for blank (137).",
        "a": "This will protect the privacy of your colleagues.",
        "o": [
         "Our head office is near a river.",
         "This will protect the privacy of your colleagues.",
         "The course has therefore been cancelled.",
         "The timetable changes every winter."
        ],
        "e": "Bỏ tên để bảo vệ quyền riêng tư của đồng nghiệp."
       },
       {
        "p": "Choose the best option for blank (138).",
        "a": "at",
        "o": [
         "to",
         "on",
         "by",
         "at"
        ],
        "e": "At no additional charge là không thu thêm tiền."
       }
      ],
      "body": "To: New supervisors\nThank you for (135) ___ a place on our coaching course. The first session involves a role play, so please bring an example of a workplace (136) ___ you have faced. Remove all names from your notes. (137) ___ Lunch will be provided (138) ___ no additional charge.",
      "audio": "",
      "start": 34
     },
     {
      "part": 6,
      "qs": [
       {
        "p": "Choose the best option for blank (139).",
        "a": "requested",
        "o": [
         "requested",
         "requesting",
         "requests",
         "request"
        ],
        "e": "Must be + phân từ bị động, việc sử dụng xe nâng phải được đăng ký trước."
       },
       {
        "p": "Choose the best option for blank (140).",
        "a": "Use the equipment section of your booking form.",
        "o": [
         "No vehicles may enter the country.",
         "Use the equipment section of your booking form.",
         "The exhibition closed last month.",
         "Drivers may not use forklifts here."
        ],
        "e": "Hướng dẫn nơi điền yêu cầu nằm giữa quy định đặt trước và thông báo xác nhận."
       },
       {
        "p": "Choose the best option for blank (141).",
        "a": "until",
        "o": [
         "until",
         "due to",
         "despite",
         "throughout"
        ],
        "e": "Wait until + mệnh đề là đợi cho tới khi tài xế tới."
       },
       {
        "p": "Choose the best option for blank (142).",
        "a": "safe",
        "o": [
         "safest of",
         "safety",
         "safe",
         "safely"
        ],
        "e": "Keep + tân ngữ + tính từ chỉ trạng thái được duy trì."
       }
      ],
      "body": "Notice to exhibitors\nA forklift is available for heavy exhibits. Its use must be (139) ___ at least two days in advance. (140) ___ You will receive an email once a driver has been assigned. Please wait in your vehicle (141) ___ the driver approaches. This procedure keeps the unloading area (142) ___.",
      "audio": "",
      "start": 38
     },
     {
      "part": 6,
      "qs": [
       {
        "p": "Choose the best option for blank (143).",
        "a": "whereas",
        "o": [
         "whereas",
         "therefore",
         "in addition to",
         "because"
        ],
        "e": "Whereas đối chiếu hai hạng mục có chế độ bảo hành khác nhau."
       },
       {
        "p": "Choose the best option for blank (144).",
        "a": "Would you like us to do both jobs?",
        "o": [
         "All our repairs are free.",
         "The suitcase has already been recycled.",
         "Your train is about to depart.",
         "Would you like us to do both jobs?"
        ],
        "e": "Sau hai báo giá cần hỏi khách chọn hạng mục trước khi xin xác nhận."
       },
       {
        "p": "Choose the best option for blank (145).",
        "a": "approval",
        "o": [
         "approvingly",
         "approval",
         "approved",
         "approve"
        ],
        "e": "Sau your cần danh từ approval nghĩa là sự chấp thuận."
       },
       {
        "p": "Choose the best option for blank (146).",
        "a": "trace",
        "o": [
         "tracing",
         "trace",
         "traced",
         "traceable"
        ],
        "e": "Can + nguyên mẫu trace là truy ra mã hồ sơ."
       }
      ],
      "body": "Dear Ms Kong,\nWe inspected the suitcase you returned. The zip is covered by your warranty, (143) ___ the torn lining is not. We can replace the zip free of charge. Repairing the lining would cost $18. (144) ___ We will wait for your (145) ___ before starting either repair. Please reply directly to this email so that we can (146) ___ your case number.",
      "audio": "",
      "start": 42
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What is the last delivery date in December?",
        "a": "December 23",
        "o": [
         "December 23",
         "December 24",
         "December 21",
         "December 19"
        ],
        "e": "Deliveries end on the 23rd. Ngày 24 chỉ nhận tại cửa hàng."
       },
       {
        "p": "What requires earlier ordering?",
        "a": "Certain flowers",
        "o": [
         "Certain flowers",
         "Gift cards",
         "Cash purchases",
         "Local deliveries"
        ],
        "e": "Imported orchids là hoa lan nhập khẩu cần báo trước thêm hai ngày."
       }
      ],
      "body": "Rose Lane Florist · Holiday orders\nFor collection on 24 December, place your order by noon on the 21st. Deliveries end on the 23rd. Orders containing imported orchids require an additional two days' notice. We reopen on 3 January.",
      "audio": "",
      "start": 46
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What change is announced?",
        "a": "A deposit is being replaced.",
        "o": [
         "A library is relocating.",
         "A fee is doubling.",
         "A deposit is being replaced.",
         "Headphones are being sold."
        ],
        "e": "Thẻ thư viện thay tiền cọc khi mượn tai nghe."
       },
       {
        "p": "What must users buy?",
        "a": "Protective covers",
        "o": [
         "Charging cables",
         "Library cards",
         "Storage boxes",
         "Protective covers"
        ],
        "e": "Must purchase their own disposable ear covers nghĩa là tự mua miếng bọc tai."
       }
      ],
      "body": "Library equipment desk\nFrom Monday, headphones will be loaned against a library card instead of a cash deposit. For hygiene reasons, borrowers must purchase their own disposable ear covers. These are sold at the desk in packs of four.",
      "audio": "",
      "start": 48
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What has delayed the electrician's arrival?",
        "a": "He is still travelling.",
        "o": [
         "He is meeting tenants.",
         "He is filming a video.",
         "He is still travelling.",
         "He has lost his keys."
        ],
        "e": "Still on the motorway cho thấy chưa đến nơi."
       },
       {
        "p": "What does “it” refer to?",
        "a": "The cellar",
        "o": [
         "The cellar",
         "The video",
         "The front door",
         "The motorway"
        ],
        "e": "Bea nêu vấn đề ở hầm, Owen bảo bỏ qua khu vực ấy."
       },
       {
        "p": "What will Owen do after the repair?",
        "a": "Share a recording",
        "o": [
         "Call a taxi",
         "Share a recording",
         "Install a lock",
         "Collect rent"
        ],
        "e": "Send a video once the wiring is fixed là gửi video sau khi sửa dây điện."
       }
      ],
      "body": "Text exchange\nOwen 10:04 — The electrician is still on the motorway. Can you show the tenants around without him?\nBea 10:07 — Yes, but the lights in the cellar don't work.\nOwen 10:09 — Skip it for now. I'll send a video once the wiring is fixed.",
      "audio": "",
      "start": 50
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Which industry is recruiting?",
        "a": "Publishing",
        "o": [
         "Insurance",
         "Catering",
         "Transport",
         "Publishing"
        ],
        "e": "Press, proofreader và books là dấu hiệu ngành xuất bản."
       },
       {
        "p": "What is compulsory?",
        "a": "Experience editing books",
        "o": [
         "Experience editing books",
         "A driving licence",
         "Portuguese fluency",
         "An office visit"
        ],
        "e": "Must have edited ít nhất hai cuốn. Ngoại ngữ chỉ là lợi thế."
       },
       {
        "p": "What will shortlisted candidates receive?",
        "a": "Payment for a task",
        "o": [
         "Payment for a task",
         "A permanent contract",
         "A travel allowance",
         "A free guide"
        ],
        "e": "Paid editing task là bài thử có trả tiền."
       }
      ],
      "body": "Oak Press · Vacancy\nWe seek a proofreader for our travel guides. Applicants must have edited at least two published books. Knowledge of Portuguese is desirable but not essential. Email a short CV and one marked-up page of your previous work. Finalists will complete a paid editing task remotely.",
      "audio": "",
      "start": 53
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What is included in the entrance price?",
        "a": "Use of skates",
        "o": [
         "A private lesson",
         "Use of skates",
         "Bus transport",
         "A meal"
        ],
        "e": "Admission includes skate hire là vé đã gồm thuê giày."
       },
       {
        "p": "Who receives a drink voucher?",
        "a": "People bringing their own equipment",
        "o": [
         "First-time visitors",
         "People bringing their own equipment",
         "All teachers",
         "Customers arriving late"
        ],
        "e": "Their own skates là giày tự mang theo."
       },
       {
        "p": "Why should school groups come early?",
        "a": "To get equipment fitted",
        "o": [
         "To meet an athlete",
         "To get equipment fitted",
         "To buy drinks",
         "To clean the rink"
        ],
        "e": "Allow time for fitting là chừa thời gian thử giày."
       }
      ],
      "body": "Harbour Ice Rink\nAdmission includes skate hire. Visitors with their own skates receive a voucher for a hot drink instead. The last ten minutes of every hour are reserved for cleaning the ice. School groups should arrive fifteen minutes before their booked session to allow time for fitting.",
      "audio": "",
      "start": 56
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Why was Room C selected?",
        "a": "Employees reported discomfort.",
        "o": [
         "It has new furniture.",
         "Employees reported discomfort.",
         "The door is broken.",
         "It is the largest room."
        ],
        "e": "Stuffy là ngột ngạt khiến nhân viên tránh phòng."
       },
       {
        "p": "What is being installed?",
        "a": "A monitoring device",
        "o": [
         "A lock",
         "A computer screen",
         "A curtain",
         "A monitoring device"
        ],
        "e": "A sensor ghi chất lượng không khí là thiết bị theo dõi."
       },
       {
        "p": "What are staff asked to do?",
        "a": "Follow their normal routines",
        "o": [
         "Cancel meetings",
         "Move the sensor",
         "Follow their normal routines",
         "Keep every window open"
        ],
        "e": "As you normally would nghĩa là giữ thói quen để tránh sai lệch."
       }
      ],
      "body": "Email from facilities\nThe ventilation survey showed that several staff members avoid Meeting Room C because it feels stuffy. Starting tomorrow, a sensor near the door will record air quality. Please leave windows as you normally would during meetings. Unusual changes to your habits may distort the readings.",
      "audio": "",
      "start": 59
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What had the reviewer originally booked?",
        "a": "Routine maintenance",
        "o": [
         "A photography lesson",
         "Routine maintenance",
         "A new bicycle",
         "A racing event"
        ],
        "e": "Standard tune-up là bảo dưỡng định kỳ."
       },
       {
        "p": "What impressed the reviewer?",
        "a": "Being consulted before extra work",
        "o": [
         "The speed of delivery",
         "A new website",
         "Being consulted before extra work",
         "A lower membership fee"
        ],
        "e": "Được xem ảnh, báo giá rồi tự quyết định là điều khách đánh giá cao."
       },
       {
        "p": "How did the shop help during the delay?",
        "a": "It supplied temporary transport.",
        "o": [
         "It supplied temporary transport.",
         "It paid for a train.",
         "It cancelled the order.",
         "It delivered lunch."
        ],
        "e": "Cho mượn xe giúp khách đi làm."
       }
      ],
      "body": "Customer review · Riverbend Cycles\nI booked a standard tune-up online. At the shop, Fran noticed a crack in my rear wheel and showed me a photograph of it before quoting for a replacement. I appreciated being given a choice. The part arrived a day late, but the shop lent me a bike so I could still get to work.",
      "audio": "",
      "start": 62
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What must participants supply?",
        "a": "A camera phone",
        "o": [
         "A cooked dish",
         "A backdrop",
         "A printed portfolio",
         "A camera phone"
        ],
        "e": "Bring a phone là yêu cầu, món ăn và phông đã có sẵn."
       },
       {
        "p": "Where will the class begin in wet weather?",
        "a": "In an atrium",
        "o": [
         "In a kitchen",
         "In an atrium",
         "On the terrace",
         "In a parking area"
        ],
        "e": "Khi dự báo mưa, buổi đầu chuyển vào sảnh kính."
       },
       {
        "p": "What can participants do after the class?",
        "a": "Request comments on photographs",
        "o": [
         "Reserve the terrace",
         "Collect cooking equipment",
         "Order a new phone",
         "Request comments on photographs"
        ],
        "e": "Submit two images for feedback là gửi hai ảnh xin góp ý."
       }
      ],
      "body": "Course notice · Food photography\nBring a phone with a working camera. All dishes and backgrounds are supplied. The first hour covers daylight techniques on the terrace. If rain is forecast, this session moves to the glass atrium. Participants can submit two images for feedback within a week of the class.",
      "audio": "",
      "start": 65
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What was a benefit of the trial?",
        "a": "Tools were found faster.",
        "o": [
         "Drills lasted longer.",
         "Tools were found faster.",
         "Fewer staff were hired.",
         "Electricity use fell."
        ],
        "e": "Reduced time searching nghĩa là tìm nhanh hơn."
       },
       {
        "p": "Why will the material change?",
        "a": "Paper was not durable.",
        "o": [
         "Paper was not durable.",
         "Metal is lighter.",
         "New tools are smaller.",
         "Staff requested colours."
        ],
        "e": "Nhãn giấy nhanh chóng không đọc được ngoài trời."
       },
       {
        "p": "How should a missing tag be reported?",
        "a": "In an app",
        "o": [
         "In an app",
         "By email",
         "By post",
         "At a meeting"
        ],
        "e": "Ghi rõ through the maintenance app, not by email."
       }
      ],
      "body": "Internal memo · Tool tracking\nOur trial of numbered tags reduced the time technicians spent searching for drills. However, paper tags quickly became unreadable outdoors. From August, metal tags will be fitted to all portable equipment. Report a missing tag through the maintenance app, not by email.",
      "audio": "",
      "start": 68
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Where do participants register?",
        "a": "Outside City Hall",
        "o": [
         "At the mill",
         "Outside City Hall",
         "On the ridge",
         "At the rowing club"
        ],
        "e": "Registration opens outside City Hall, khác với điểm kết thúc."
       },
       {
        "p": "What is unique to the longer route?",
        "a": "A climb",
        "o": [
         "A riverside section",
         "A picnic",
         "A locker facility",
         "A climb"
        ],
        "e": "Chỉ tuyến dài leo lên sống đồi rồi mới về sông."
       },
       {
        "p": "What is needed to use a locker?",
        "a": "A coin",
        "o": [
         "A family pass",
         "A coin",
         "A registration receipt",
         "A padlock"
        ],
        "e": "Coin deposit là đặt cọc bằng đồng xu sẽ được hoàn lại."
       },
       {
        "p": "Who may join at noon?",
        "a": "Relatives who did not walk",
        "o": [
         "Only long-route walkers",
         "Only club members",
         "Relatives who did not walk",
         "Only registered technicians"
        ],
        "e": "Friends and family được dự picnic dù không đi bộ."
       }
      ],
      "body": "Annual staff walk · Saturday\nRegistration opens at eight outside City Hall. The short route follows the river for four kilometres. The longer route climbs the ridge and rejoins the river at the old mill. Both finish at the rowing club, where lockers are available for a refundable coin deposit. Friends and family may join the picnic there from noon, even if they do not walk.",
      "audio": "",
      "start": 71
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Who placed order 813?",
        "a": "A café",
        "o": [
         "A café",
         "A hospital",
         "A florist",
         "A hotel"
        ],
        "e": "Oak Café đứng tên đơn hàng."
       },
       {
        "p": "Why is a change requested?",
        "a": "A design is unfinished.",
        "o": [
         "A design is unfinished.",
         "The items are damaged.",
         "A driver is sick.",
         "The size is wrong."
        ],
        "e": "Logo chưa sẵn sàng nên bỏ thêu."
       },
       {
        "p": "What service will be omitted?",
        "a": "Embroidery",
        "o": [
         "Embroidery",
         "Cleaning",
         "Alterations",
         "Delivery"
        ],
        "e": "Plain là để trơn nên không thêu."
       },
       {
        "p": "How much will be payable?",
        "a": "$84",
        "o": [
         "$102",
         "$18",
         "$14",
         "$84"
        ],
        "e": "Sáu tạp dề nhân 14 đô. Bỏ thêu không mất phí nên trừ 18 đô khỏi giá cũ."
       },
       {
        "p": "Where must the driver go?",
        "a": "West branch",
        "o": [
         "West branch",
         "A factory",
         "East branch",
         "The designer's home"
        ],
        "e": "Kho đã chuyển tới West nên không đổi nơi nhận."
       }
      ],
      "body": "Order 813 · Oak Café\n6 blue aprons at $14 each. Embroidery at $3 per apron. Collection: 18 August, West branch. Balance due on collection.\nEmail from Oak Café, 16 August\nOur new logo will not be ready this week. Please leave all six aprons plain. Could our driver collect them from East instead?\nReply — The decoration can be cancelled without penalty. The stock has already gone to West, so the collection point cannot change.",
      "audio": "",
      "start": 75
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What do all plans provide?",
        "a": "Daytime admission",
        "o": [
         "Three child tickets",
         "Evening lectures",
         "Daytime admission",
         "Free exhibitions"
        ],
        "e": "All plans include free daytime entry, còn bài nói tối chỉ dành hai gói."
       },
       {
        "p": "Which plan does Ian hold?",
        "a": "Duo",
        "o": [
         "Individual",
         "Family",
         "Student",
         "Duo"
        ],
        "e": "Ian nói vợ chồng có Duo cards."
       },
       {
        "p": "How much extra will the couple pay in total?",
        "a": "$10",
        "o": [
         "$15",
         "$5",
         "$0",
         "$10"
        ],
        "e": "Hai người xem triển lãm, mỗi người 5 đô. Lecture đã nằm trong gói Duo."
       },
       {
        "p": "What needs advance booking?",
        "a": "The lecture",
        "o": [
         "A family card",
         "A daytime visit",
         "The lecture",
         "The exhibition"
        ],
        "e": "Reserve the lecture online chỉ hoạt động cần đặt."
       },
       {
        "p": "Where should Ian buy exhibition tickets?",
        "a": "At the entrance",
        "o": [
         "By telephone",
         "On the website",
         "At the entrance",
         "At a library"
        ],
        "e": "At the door nghĩa là tại cửa vào."
       }
      ],
      "body": "Museum membership guide\nIndividual: one adult. Duo: two named adults. Family: two adults and up to three children. All plans include free daytime entry. Only Duo and Family include the monthly evening lecture. Special exhibitions cost $5 per person on every plan.\nMessage from Ian\nMy wife and I have Duo cards. We plan to attend the evening lecture and see the special exhibition first. Our daughter, aged nine, won't be coming. Do we need reservations?\nReply — Reserve the lecture online. Exhibition tickets can only be purchased at the door.",
      "audio": "",
      "start": 80
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Which service will not run?",
        "a": "A",
        "o": [
         "A",
         "All services",
         "C",
         "B"
        ],
        "e": "Thông báo thứ Sáu hủy A."
       },
       {
        "p": "When will B arrive on Friday?",
        "a": "08:45",
        "o": [
         "08:00",
         "08:45",
         "08:35",
         "08:50"
        ],
        "e": "08:35 cộng mười phút trễ thành 08:45."
       },
       {
        "p": "Why is Lin travelling?",
        "a": "For a job interview",
        "o": [
         "For a job interview",
         "To meet a train driver",
         "To inspect a building",
         "For a concert"
        ],
        "e": "My interview là buổi phỏng vấn."
       },
       {
        "p": "Which service fits Lin's plan?",
        "a": "B",
        "o": [
         "None",
         "A",
         "B",
         "C"
        ],
        "e": "B tới 08:45, đi bộ đến 08:57. C tới 08:50 sẽ muộn hai phút."
       },
       {
        "p": "How much time will Lin have to spare on arrival at Port House?",
        "a": "Three minutes",
        "o": [
         "Ten minutes",
         "Five minutes",
         "Twelve minutes",
         "Three minutes"
        ],
        "e": "09:00 trừ 08:57 còn ba phút."
       }
      ],
      "body": "Rail timetable · Central to Port\nService A departs 07:20, arrives 08:00. B departs 07:45, arrives 08:35. C departs 08:10, arrives 08:50.\nService alert · Friday\nService A is cancelled. Service B will arrive ten minutes late. Service C runs as scheduled.\nMessage from Lin\nMy interview at Port House starts at nine on Friday. It takes twelve minutes to walk there from Port station. I'll take the latest train that still gets me there on foot in time.",
      "audio": "",
      "start": 85
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "Which course is listed for Monday?",
        "a": "First aid",
        "o": [
         "Stock control",
         "First aid",
         "Data handling",
         "Customer care"
        ],
        "e": "Lịch thứ Hai ghi First aid."
       },
       {
        "p": "What is Alex's position?",
        "a": "Floor manager",
        "o": [
         "Floor manager",
         "Instructor",
         "Receptionist",
         "Accountant"
        ],
        "e": "Thư chào mừng gọi Alex là new floor manager."
       },
       {
        "p": "Where must Alex go on Tuesday?",
        "a": "Room 4",
        "o": [
         "Room 6",
         "Room 4",
         "Room 2",
         "Room 3"
        ],
        "e": "Thông báo đổi từ phòng 6 sang phòng 4 ưu tiên hơn lịch ban đầu."
       },
       {
        "p": "When can Alex collect a tablet?",
        "a": "After Tuesday's class",
        "o": [
         "Before Monday's session",
         "Only after Thursday",
         "After Tuesday's class",
         "Next month"
        ],
        "e": "Hoàn thành data handling là đủ điều kiện nhận máy ngay thứ Ba."
       },
       {
        "p": "What additional class must Alex attend because of the role?",
        "a": "Customer care",
        "o": [
         "Recruitment",
         "Graphic design",
         "First aid",
         "Customer care"
        ],
        "e": "Quản lý bắt buộc dự customer care thứ Năm."
       }
      ],
      "body": "Training calendar\nMonday: First aid, Room 2. Tuesday: Data handling, Room 6. Thursday: Customer care, Room 3. All classes start at ten.\nPolicy\nNew staff must complete data handling before receiving a company tablet. Managers must also attend customer care.\nEmail from HR\nWelcome, Alex. As our new floor manager you are booked for both required sessions. Tuesday's instructor has moved the class to Room 4. Collect your device from me immediately afterwards.",
      "audio": "",
      "start": 90
     },
     {
      "part": 7,
      "qs": [
       {
        "p": "What is included in the base fee?",
        "a": "Furniture",
        "o": [
         "Five hours of use",
         "A technician",
         "Furniture",
         "A sound engineer"
        ],
        "e": "Bàn ghế nằm trong giá cơ bản."
       },
       {
        "p": "What is the original end time?",
        "a": "5 p.m.",
        "o": [
         "6 p.m.",
         "1 p.m.",
         "5 p.m.",
         "4 p.m."
        ],
        "e": "Đặt ban đầu từ 1 tới 5 giờ chiều."
       },
       {
        "p": "Why is more time needed?",
        "a": "For a rehearsal",
        "o": [
         "For a meal",
         "For cleaning",
         "For an interview",
         "For a rehearsal"
        ],
        "e": "Choir xin thêm một giờ tập dượt."
       },
       {
        "p": "Which cost has been removed?",
        "a": "The $45 service",
        "o": [
         "The deposit",
         "The hourly extension",
         "The base fee",
         "The $45 service"
        ],
        "e": "Nhóm có kỹ sư riêng nên bỏ phí kỹ thuật viên 45 đô."
       },
       {
        "p": "What balance must the choir pay?",
        "a": "$260",
        "o": [
         "$360",
         "$260",
         "$305",
         "$200"
        ],
        "e": "Phí gốc 300 cộng 60 cho giờ thêm, trừ cọc 100 còn 260 đô."
       }
      ],
      "body": "Rental agreement · Hall B\nBase fee $300 for four hours. Extra time $60 per hour. A technician costs $45 per event. The base fee includes tables and chairs.\nBooking · Hill Choir\nSaturday, 1 to 5 p.m. Technician requested. Deposit paid: $100.\nEmail exchange\nChoir — May we stay until six for a rehearsal? We will bring our own sound engineer.\nHall — The extra hour is confirmed. I have removed our technician from the invoice. Please settle the balance before collecting the keys.",
      "audio": "",
      "start": 95
     }
    ],
    "n": 100
   }
  ]
 },
 {
  "name": "IELTS Academic · Đề độc lập 21",
  "independent": true,
  "sections": [
   {
    "name": "Listening",
    "min": 30,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "Family surname",
        "a": "Mercer",
        "o": [],
        "e": "Tên được đánh vần M E R C E R."
       },
       {
        "p": "Chosen route",
        "a": "canal",
        "o": [],
        "e": "River là tuyến năm trước. Khách chọn canal cho lần này."
       },
       {
        "p": "Day of booking",
        "a": "Saturday",
        "o": [],
        "e": "Chủ nhật chỉ dành cho hội viên, khách chấp nhận thứ Bảy."
       },
       {
        "p": "Number of boats to hire",
        "a": "2",
        "o": [],
        "e": "Khách sửa từ ba xuống hai do anh trai mang thuyền riêng.",
        "accept": [
         "two"
        ]
       },
       {
        "p": "Departure time in the morning (hour)",
        "a": "11",
        "o": [],
        "e": "Chín giờ hết chỗ, khách chọn mười một giờ.",
        "accept": [
         "eleven",
         "11:00"
        ]
       },
       {
        "p": "Deposit per boat in pounds",
        "a": "15",
        "o": [],
        "e": "Giá thông thường 20 nhưng khách cũ chỉ đặt 15 mỗi thuyền.",
        "accept": [
         "fifteen"
        ]
       },
       {
        "p": "New meeting place behind the hotel",
        "a": "barn",
        "o": [],
        "e": "Điểm cũ là office. Nay nhận thuyền ở barn phía sau khách sạn."
       },
       {
        "p": "Item each person must bring",
        "a": "towel",
        "o": [],
        "e": "Khách tự mang khăn. Túi chống nước và áo phao do nơi cho thuê cung cấp."
       },
       {
        "p": "Recommended picnic spot",
        "a": "orchard",
        "o": [],
        "e": "Quán ở cầu đóng cửa, người tư vấn gợi ý vườn cây ăn quả."
       },
       {
        "p": "How the map will be sent",
        "a": "email",
        "o": [],
        "e": "Bản đồ gửi kèm email, tin nhắn chỉ để xác nhận.",
        "accept": [
         "e-mail"
        ]
       }
      ],
      "body": "Complete the canoe hire record. Write ONE WORD OR A NUMBER for each answer.",
      "audio": "Good morning. Willow Canoes. What can I arrange for you?|I'd like to book a trip for my family. The surname's Mercer. That's M E R C E R.|Thank you. The lake route is closed because of the wind, but we can offer a trip along the canal or the river.|We did the river last year. Let's try the canal. Are you open next Sunday?|Only for members on Sundays. We could fit you in on Saturday, though.|That works for us. We'll need three boats. No, sorry, my brother is bringing his own, so make that two.|Right. The nine o'clock start is full. There's still room at eleven, and our final trip starts at three.|Eleven please. How much should I pay now?|We normally ask for a deposit of twenty pounds per boat. As you're a returning customer, it's just fifteen per boat. You'll pay the balance on arrival.|Do we collect the boats from the office beside the hotel?|That's where we used to meet. We've moved everything to the barn behind the hotel. Please bring a towel each. We supply waterproof bags and life jackets.|Is there somewhere to eat on the way?|There's a cafe at the first bridge, but it's closed for repairs. Bring a picnic and stop at the orchard. There are tables under the trees.|Perfect. How will I get the route map?|I'll send it as an attachment by email this afternoon. The confirmation will come by text.",
      "recording": "set-41-0",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Why was the park ruled out?",
        "a": "Some trees were unsafe.",
        "o": [
         "Another fair had booked it.",
         "Some trees were unsafe.",
         "The park was too small."
        ],
        "e": "Khảo sát phát hiện cây hư hại, không nêu trùng lịch."
       },
       {
        "p": "What is new this evening?",
        "a": "A puppet performance",
        "o": [
         "A puppet performance",
         "A film screening",
         "A concert in the park"
        ],
        "e": "For the first time báo hiệu hoạt động múa rối thay phim."
       },
       {
        "p": "Who will control the puppets?",
        "a": "Professional performers",
        "o": [
         "Gate volunteers",
         "Schoolchildren",
         "Professional performers"
        ],
        "e": "Học sinh làm con rối, đoàn chuyên nghiệp điều khiển."
       },
       {
        "p": "What does badge colour indicate?",
        "a": "Working hours",
        "o": [
         "Previous experience",
         "Duties",
         "Working hours"
        ],
        "e": "Shift là ca làm, không phải nhiệm vụ."
       },
       {
        "p": "Which gate should prepaid visitors use?",
        "a": "West",
        "o": [
         "West",
         "North",
         "East"
        ],
        "e": "Advance tickets vào cổng tây, trả tại chỗ vào cổng bắc."
       },
       {
        "p": "Where should people report missing property?",
        "a": "In the old office",
        "o": [
         "At the clock",
         "At a food stall",
         "In the old office"
        ],
        "e": "Bàn thông tin trong văn phòng cũ ghi đồ thất lạc."
       },
       {
        "p": "Why will food sales pause?",
        "a": "A cable must be moved.",
        "o": [
         "A cable must be moved.",
         "A delivery is expected.",
         "Volunteers need lunch."
        ],
        "e": "Thợ điện cần dời dây cáp trước buổi diễn."
       },
       {
        "p": "What should volunteers supply themselves?",
        "a": "A drinking cup",
        "o": [
         "A badge",
         "A drinking cup",
         "A paper ticket"
        ],
        "e": "Ban tổ chức ngừng cấp cốc giấy."
       },
       {
        "p": "Why are badges being collected?",
        "a": "For another event",
        "o": [
         "For another event",
         "For recycling",
         "For a school project"
        ],
        "e": "Cuộc đua ngày mai dùng lại thẻ."
       },
       {
        "p": "How can evening helpers secure transport?",
        "a": "Sign up before four",
        "o": [
         "Buy a ticket by six",
         "Call the school",
         "Sign up before four"
        ],
        "e": "Đăng ký tên tại xưởng trước 4 giờ để bảo đảm có chỗ."
       }
      ],
      "body": "Volunteer induction. Choose one answer for each question.",
      "audio": "Welcome to the Old Foundry festival. Some of you have worked at the summer fair in the park. We planned to use that site again, but a survey found damage to several trees. The foundry courtyard is our temporary home. Fortunately, the old brick walls make it a natural theatre. For the first time, we're putting on a puppet show rather than a film in the evening. The local school offered to make the puppets, and a professional company will operate them.|If you're helping at the gates, collect your badge from the ticket hut. The colour identifies your shift, not your job. Visitors with advance tickets can enter at the west gate. Anyone paying on the day should go round to the north side. The east entrance is reserved for emergency access. If someone loses a bag, take them to the information desk inside the old office. Staff there keep a written record of everything handed in.|The food stalls will close for twenty minutes at two. This is to allow the electricians to move a cable before the afternoon concert. Volunteers can eat in the workshop at any time. Bring a cup because we've stopped providing paper ones. At the end of your shift, leave your badge in the box by the clock. Please don't take it as a souvenir, as we need to use the same badges at tomorrow's race.|Finally, the last public bus leaves at six. A local coach operator has offered a free ride home for the evening team. You need to put your name on the list in the workshop before four to guarantee a seat.",
      "recording": "set-41-1",
      "start": 10
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What did the tutor want reduced?",
        "a": "The number of streets",
        "o": [
         "The number of streets",
         "The price of equipment",
         "The length of the report"
        ],
        "e": "Giảng viên gợi ý giảm từ mười hai phố xuống hai."
       },
       {
        "p": "What should be similar about the selected streets?",
        "a": "Traffic volumes",
        "o": [
         "Traffic volumes",
         "Building heights",
         "Cafe menus"
        ],
        "e": "Similar traffic levels giúp kiểm soát một biến."
       },
       {
        "p": "What could distort a comparison between morning and evening?",
        "a": "Delivery vehicles",
        "o": [
         "Prices of drinks",
         "Delivery vehicles",
         "Phone ownership"
        ],
        "e": "Số xe giao hàng thay đổi làm khó diễn giải."
       },
       {
        "p": "When did the app differ from the meter?",
        "a": "When the phone was covered",
        "o": [
         "When the phone was covered",
         "When a bus passed",
         "When the room was empty"
        ],
        "e": "Bỏ điện thoại vào túi làm kết quả khác máy đo."
       },
       {
        "p": "What will Mira obtain?",
        "a": "A stand",
        "o": [
         "A stand",
         "A laptop",
         "A replacement meter"
        ],
        "e": "Mira sẽ lấy giá đỡ ở phòng truyền thông."
       },
       {
        "p": "What was wrong with the interviews?",
        "a": "One group was overrepresented.",
        "o": [
         "They cost too much.",
         "They lasted too long.",
         "One group was overrepresented."
        ],
        "e": "Người dùng laptop dễ đồng ý hơn người đang trò chuyện nên mẫu thiên lệch."
       },
       {
        "p": "What must happen before forms are distributed?",
        "a": "Managers must be consulted.",
        "o": [
         "Managers must be consulted.",
         "Students must buy food.",
         "The survey must be translated."
        ],
        "e": "Ask the managers first là xin phép quản lý trước."
       },
       {
        "p": "Why choose a line graph?",
        "a": "To show change over time",
        "o": [
         "To hide exact locations",
         "To show change over time",
         "To save printing costs"
        ],
        "e": "Audience needs to see changes over time là lý do chọn biểu đồ đường."
       },
       {
        "p": "What will Mira record by hand?",
        "a": "Passing buses",
        "o": [
         "Passing buses",
         "Customers' names",
         "Prices"
        ],
        "e": "Those events chỉ thời điểm xe buýt đi qua."
       },
       {
        "p": "When will the students write their discussion together?",
        "a": "On the thirteenth",
        "o": [
         "On the thirteenth",
         "On the twelfth",
         "On the fifteenth"
        ],
        "e": "Ngày 12 có chuyến thực địa, ngày 15 là hạn nộp. Cả hai thống nhất ngày 13."
       }
      ],
      "body": "Two students discuss their geography project. Choose one answer for each question.",
      "audio": "Mira, did the tutor approve our idea of measuring the noise outside cafes?|She liked the topic, but she thought we were taking too much on with twelve streets. She suggested we start with just two that have similar traffic levels.|That makes sense. I was going to compare Monday mornings with Friday evenings.|She warned me about that as well. Different numbers of delivery vans would make the results hard to interpret. Let's stick to the same hour on two weekdays.|Good plan. I tested the phone app in my room. It gave much the same readings as the meter we borrowed, until I put the phone in my pocket.|So we need a stand. I can get one from the media lab. What about interviewing customers?|I tried that yesterday. People who were working on laptops were happy to answer. Those having a conversation usually refused. We might end up with a very narrow range of views.|We could leave a short form on every table instead. Let's ask the managers first. I know the one at the station cafe.|I'll contact the other one. How will we present the sound readings? A table would be precise, but our audience needs to see the changes over time.|A line graph, then. We could mark the points at which a bus passed. I'll keep a written log of those events while you operate the equipment.|Fine. The first draft is due on the fifteenth. Can we meet on the twelfth to write the discussion?|I have a field trip that day. How about the thirteenth?|Agreed. And let's include the pocket test in the section on limitations. People should know how sensitive the app is to its position.",
      "recording": "set-41-2",
      "start": 20
     },
     {
      "part": 4,
      "qs": [
       {
        "p": "First observation: young trees on a disused railway ___",
        "a": "platform",
        "o": [],
        "e": "Railway platform là sân ga bỏ hoang."
       },
       {
        "p": "Possible means of transport: people's ___",
        "a": "shoes",
        "o": [],
        "e": "Giả thuyết mới là hạt bám giày thay vì nhờ chim."
       },
       {
        "p": "Material used to catch seeds: clean ___",
        "a": "cotton",
        "o": [],
        "e": "A sheet of clean cotton là tấm vải bông."
       },
       {
        "p": "The group that avoided the park served as a ___",
        "a": "control",
        "o": [],
        "e": "Nhóm không qua công viên là nhóm đối chứng."
       },
       {
        "p": "Water was filtered through a fine ___",
        "a": "sieve",
        "o": [],
        "e": "Dùng rây mịn trước khi quan sát qua kính hiển vi."
       },
       {
        "p": "Seeds were planted in sterile ___",
        "a": "sand",
        "o": [],
        "e": "Sterile sand là cát đã khử trùng."
       },
       {
        "p": "The shaded trays held more ___",
        "a": "moisture",
        "o": [],
        "e": "Retained moisture for longer nghĩa là giữ độ ẩm lâu hơn."
       },
       {
        "p": "Important feature of the grooves: their ___",
        "a": "depth",
        "o": [],
        "e": "Độ sâu của rãnh dự báo số hạt tốt hơn cỡ giày."
       },
       {
        "p": "Tool needed to remove persistent seeds: a ___",
        "a": "brush",
        "o": [],
        "e": "Một ít hạt chỉ rơi ra khi dùng bàn chải."
       },
       {
        "p": "Future research: effect of the presence of a ___",
        "a": "ranger",
        "o": [],
        "e": "So sánh trạm có nhân viên kiểm lâm và trạm không có người trực."
       }
      ],
      "body": "Lecture notes. Complete each gap with ONE WORD from the talk.",
      "audio": "Today I'll describe an experiment with seed dispersal in a city. The project began when a botanist noticed young trees growing in the cracks of an abandoned railway platform. The nearest mature trees of that species were nearly a kilometre away. Birds seemed an obvious explanation, but the seeds were heavy and had no fleshy fruit to attract them. The research team wondered whether people might be transporting seeds on their shoes.|To test this idea they recruited volunteers at the entrance to a park. Each person walked along a marked path and then crossed a sheet of clean cotton. The fabric caught whatever fell from their footwear. A second group walked across the same material without entering the park. This group provided a useful control. The researchers washed each sheet and poured the water through a fine sieve. Under a microscope, they could distinguish seeds from tiny fragments of bark.|Counting seeds was only the first step. The team planted the recovered material in trays of sterile sand. Half the trays were kept in sunlight and the rest in shade. The temperature was held constant. To their surprise, more seedlings appeared in the shaded trays, probably because they retained moisture for longer.|The researchers next examined the footwear. They expected shoe size to be important, but the best predictor of the number of seeds was the depth of the grooves in the soles. A separate test suggested that most seeds dropped off within the first hundred metres. A small proportion remained attached until the shoes were cleaned with a brush. The team therefore installed cleaning stations at the exits to two nature reserves. Each station had an illustrated sign explaining the risk to rare plants. The next stage will compare how often walkers use these stations when a ranger is present and when the site is unattended.",
      "recording": "set-41-3",
      "start": 30
     }
    ],
    "n": 40
   },
   {
    "name": "Reading",
    "min": 60,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "True, False or Not Given: Residents generally supported replacing the old curtain.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn A nói considerable opposition, nghĩa là nhiều người phản đối đề xuất."
       },
       {
        "p": "True, False or Not Given: The folding instructions were found on the back of the curtain.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn B dùng reverse chỉ mặt sau, chalk marks cho biết cách gấp."
       },
       {
        "p": "True, False or Not Given: The transport company had been owned by an actor.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn C chỉ nói hồ sơ được tặng cho thư viện, không nêu chủ công ty."
       },
       {
        "p": "True, False or Not Given: The delivery receipt included a picture of the curtain.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn C ghi there was no illustration. Ảnh có trong catalogue."
       },
       {
        "p": "True, False or Not Given: Customers could rent scenery for just one evening.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn D cho phép thuê một cảnh trong một tối."
       },
       {
        "p": "True, False or Not Given: The palace was the most frequently rented scene.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn D dùng cung điện làm ví dụ về giá, không cho biết tần suất thuê."
       },
       {
        "p": "Complete with ONE WORD: The ship was identified partly by stripes on its ___.",
        "a": "funnel",
        "o": [],
        "e": "Đoạn C nói hai sọc trên ống khói tàu."
       },
       {
        "p": "ONE WORD: Hire charges depended on the ___ of the canvas.",
        "a": "width",
        "o": [],
        "e": "Đoạn D tính tiền theo chiều rộng, không dựa vào độ phức tạp."
       },
       {
        "p": "ONE WORD: Local workers supplied wooden ___.",
        "a": "supports",
        "o": [],
        "e": "Đoạn D giao thợ mộc địa phương cung cấp giá đỡ."
       },
       {
        "p": "ONE WORD: The bottom was adjusted for stages of different ___.",
        "a": "heights",
        "o": [],
        "e": "Đoạn E cho biết điều chỉnh để phù hợp các sân khấu cao thấp khác nhau."
       },
       {
        "p": "ONE WORD: How many sets of lettering were found? Write the number in words.",
        "a": "three",
        "o": [],
        "e": "Đoạn E phân biệt ba lớp chữ và ít nhất bốn lần khâu."
       },
       {
        "p": "ONE WORD: The original is now displayed in the ___.",
        "a": "foyer",
        "o": [],
        "e": "Đoạn F nói bản gốc treo ở tiền sảnh, trên sân khấu là bản sao."
       },
       {
        "p": "Why were earlier letters reconstructed digitally?",
        "a": "To preserve later layers",
        "o": [
         "To preserve later layers",
         "To identify the station",
         "To design a new stage",
         "To reduce rental prices"
        ],
        "e": "Đoạn E cho biết bóc lớp sơn sẽ làm mất hai tên viết sau."
       }
      ],
      "body": "The second life of a theatre curtain\nA. Visitors to the North Quay Theatre used to photograph its painted curtain almost as often as they photographed the actors. The scene showed a busy harbour, with workers pushing barrels towards the water and a steamship just visible through the mist. When the theatre closed for repairs, a proposal to replace the curtain with a modern one met with considerable opposition. Many residents remembered studying the picture while waiting for a performance to begin. They assumed it had been commissioned for the opening of the theatre in 1894.\nB. In preparation for the building work, conservators lowered the curtain onto the stage. An inspection of the reverse revealed a series of chalk marks. These indicated where the canvas should be folded to fit a particular container. A permanent installation was unlikely to need such instructions. At one corner, almost concealed beneath a later repair, was the name of a railway station in another county. The team began to suspect that the curtain had travelled.\nC. A search of the theatre accounts yielded nothing about the original purchase. The first documentary clue came instead from a transport company whose records had recently been donated to a library. A receipt dated 1908 described the delivery of a painted harbour scene to North Quay. Although the dimensions on the receipt matched the curtain exactly, there was no illustration. It was a catalogue of scenery for hire that finally enabled the team to identify the work. A small photograph showed the same steamship, right down to an unusual pair of stripes on its funnel.\nD. The catalogue offered several versions of a harbour, a forest and a palace. Travelling companies could hire a complete set of backgrounds for a season or a single scene for one evening. Customers paid according to the width of the canvas rather than the complexity of the painting. A narrow but elaborate palace could therefore cost less than a broad expanse of blue sky. Local carpenters were expected to provide the wooden supports, which made the painted sections cheaper to transport.\nE. Further evidence of a working life on the road emerged during cleaning. The bottom edge had been folded back and stitched into place on at least four occasions, apparently to suit stages of different heights. Layers of paint revealed that the name of the harbour had also changed. Conservators found three sets of lettering, each applied over the last. They decided against exposing the earliest name because doing so would destroy the two later versions. Instead, they used photographs taken under different lighting conditions to produce a digital reconstruction.\nF. The curtain now hangs in the theatre foyer. Its replacement on stage is a lightweight copy designed to meet modern fire regulations. Beside the original, a screen lets visitors switch between the different names and see where the folds once lay. The discovery disappointed a few residents who had hoped the curtain was unique to North Quay. For others the possibility that audiences in several towns had once gazed at the same steamship gave the picture a new significance.",
      "audio": "",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Which paragraph discusses objections to the appearance of equipment?",
        "a": "C",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "e": "Đoạn C nói cư dân không thích vẻ công nghiệp của các hộp kim loại."
       },
       {
        "p": "Which paragraph describes a possible new source of energy for storage?",
        "a": "F",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "e": "Đoạn F đề xuất điện từ trang trại gió trong lần thử sau."
       },
       {
        "p": "Which paragraph explains the exclusion of certain household data?",
        "a": "D",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "e": "Đoạn D loại ngày có khách ở qua đêm vì ảnh hưởng lượng nhiệt và nhu cầu nước nóng."
       },
       {
        "p": "Which paragraph explains why the project might not reduce household bills?",
        "a": "E",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "e": "Đoạn E nêu giá điện không đổi theo giờ và tổng tiêu thụ gần như không đổi."
       },
       {
        "p": "What problem was the network facing?",
        "a": "Demand was concentrated in a short period.",
        "o": [
         "Homes lacked insulation.",
         "The square received no sun.",
         "Demand was concentrated in a short period.",
         "Daily demand exceeded total capacity."
        ],
        "e": "Đoạn A phân biệt đủ điện cả ngày với nhu cầu đồng thời lúc chiều tối."
       },
       {
        "p": "Why did the engineers choose wax rather than water?",
        "a": "Its change of state occurred at a useful indoor temperature.",
        "o": [
         "It was transparent.",
         "Its change of state occurred at a useful indoor temperature.",
         "It was always free.",
         "It required no energy to melt."
        ],
        "e": "Đoạn B cho biết hỗn hợp nóng chảy ở khoảng 22 độ, phù hợp phòng ở hơn nước đóng băng."
       },
       {
        "p": "What benefit did individual shells offer?",
        "a": "Local damage affected few capsules.",
        "o": [
         "They made walls transparent.",
         "They removed the need for plaster.",
         "Local damage affected few capsules.",
         "They increased shelf space beyond the original amount."
        ],
        "e": "Đoạn C cho biết nứt nhỏ chỉ ảnh hưởng viên nang sát vết nứt."
       },
       {
        "p": "ONE WORD: The capsules were mixed into ___.",
        "a": "plaster",
        "o": [],
        "e": "Đoạn C dùng plaster, tức vữa trát tường."
       },
       {
        "p": "ONE WORD: The two types of wall finish had identical colour and ___.",
        "a": "thickness",
        "o": [],
        "e": "Đoạn D kiểm soát màu và độ dày."
       },
       {
        "p": "ONE WORD: Days were matched using temperature and hours of ___.",
        "a": "sunshine",
        "o": [],
        "e": "Đoạn D đối chiếu ngày theo nhiệt độ ngoài trời và số giờ nắng."
       },
       {
        "p": "True, False or Not Given: The modified homes used substantially less electricity each day.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn E nói tổng tiêu thụ thay đổi rất ít, còn thời điểm bắt đầu thay đổi rõ."
       },
       {
        "p": "True, False or Not Given: Residents were paid for providing records from the earlier winter.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn D chỉ nói lấy hồ sơ năm trước, không nêu thù lao."
       },
       {
        "p": "True, False or Not Given: Several cloudy days reduced the effectiveness of the system.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn F cho biết hiệu quả gần như biến mất sau nhiều ngày nhiều mây."
       }
      ],
      "body": "Can a building store the afternoon sun?\nA. On winter evenings, residents of a small housing development in Elwick often switch on their heating at much the same moment. The local electricity network has sufficient capacity for the total energy they use in a day. The difficulty is delivering so much of it in the short period between the end of the working day and dinner. Installing larger cables would be expensive and would mean digging up a recently completed public square. A team of engineers proposed an alternative. Could the houses themselves be used to spread demand over time?\nB. The starting point was a property of certain materials that is familiar to anyone who has watched ice melt. Energy can be absorbed without an immediate increase in temperature if the energy is used to change the physical state of a substance. Water freezes at a temperature too low to make it convenient for living rooms. The engineers instead selected a mixture of waxes that began to melt at about twenty-two degrees Celsius. As the rooms cooled in the evening, the wax would become solid again, releasing the energy it had absorbed.\nC. Early prototypes consisted of flat metal boxes filled with wax and fitted to internal walls. These performed well in the laboratory but were unpopular with residents. Several objected to losing space for bookshelves. Others disliked the industrial appearance of the boxes. A manufacturer suggested enclosing tiny drops of wax in individual shells and mixing the resulting capsules into plaster. The finished surface could be painted like any other wall, and a small crack would damage only the capsules immediately beside it.\nD. The research team recruited twenty households and fitted the modified plaster in ten homes. The others received ordinary plaster of the same colour and thickness. All the homes had similar insulation, but their occupants followed different routines. Rather than simply comparing one group with the other, the engineers also obtained electricity records for the previous winter. They matched days from the two winters by outdoor temperature and hours of sunshine. Days on which a household reported having overnight guests were excluded, since an extra person could alter both heat production and demand for hot water.\nE. During sunny weeks the modified homes typically began drawing electricity for heating forty minutes later than before. Total daily electricity consumption, however, changed very little. This distinction mattered to the network operator, which could postpone investment in new cables, but it was less exciting to residents expecting smaller bills. Under the existing tariff a unit of electricity cost the same at midnight as it did at six in the evening. A different pricing arrangement might have given residents a more immediate financial reason to participate.\nF. The improvement almost disappeared after several consecutive cloudy days. Sensors showed that the walls were no longer getting warm enough to melt the wax. A proposed follow-up trial would use electricity from a nearby wind farm to warm the walls when the network was quiet. This would allow engineers to investigate whether the same material could help balance demand even in homes with little direct sunlight. It would also introduce a new question about who should decide when a household starts storing heat.",
      "audio": "",
      "start": 13
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "What assumption guided the original exhibit design?",
        "a": "Seeing the mechanism would stimulate investigation.",
        "o": [
         "Visitors disliked wooden models.",
         "Children preferred drawing to discussion.",
         "Seeing the mechanism would stimulate investigation.",
         "Handles needed to be hidden."
        ],
        "e": "Đoạn A nói nhà thiết kế tin nhìn rõ cơ chế sẽ khuyến khích tìm hiểu."
       },
       {
        "p": "Why was the initial observation inconclusive?",
        "a": "The visitor population may have been unusual.",
        "o": [
         "The visitor population may have been unusual.",
         "Nobody used the exhibit.",
         "No pencils were available.",
         "The cover was transparent."
        ],
        "e": "Đoạn B nhắc kỳ nghỉ thu hút nhóm gia đình đông bất thường, tạo yếu tố gây nhiễu."
       },
       {
        "p": "What was standardised in the experiment?",
        "a": "The introduction given by staff",
        "o": [
         "The explanation offered by visitors",
         "The number of drawings",
         "The introduction given by staff",
         "The length of each visit"
        ],
        "e": "Đoạn C nêu same introductory script, còn nhóm được tự quyết định lúc rời đi."
       },
       {
        "p": "What surprised Bell about the second group?",
        "a": "It stayed longer than the third group.",
        "o": [
         "It removed the panel immediately.",
         "It refused to make predictions.",
         "It stayed longer than the third group.",
         "It solved the later task most accurately."
        ],
        "e": "Đoạn D nói Bell dự đoán nhóm ba lâu nhất nhưng nhóm hai ở lâu hơn."
       },
       {
        "p": "What did the flag task assess?",
        "a": "Applying a principle to another device",
        "o": [
         "Drawing an exact copy",
         "Recalling the bird's colour",
         "Applying a principle to another device",
         "Identifying a staff member"
        ],
        "e": "Đoạn E chuyển từ chim sang cờ để đo khả năng vận dụng cơ chế vào tình huống mới."
       },
       {
        "p": "Which paragraph describes the permanent arrangement introduced after the study?",
        "a": "G",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ],
        "e": "Đoạn G nêu hộp kín đặt trước, hộp trong suốt ở sau góc."
       },
       {
        "p": "Which paragraph offers a competing explanation for an advantage?",
        "a": "F",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ],
        "e": "Đoạn F nêu giả thuyết của Roe về tác động của thao tác tháo tấm che."
       },
       {
        "p": "Which paragraph gives an example of discussion that went round in circles?",
        "a": "D",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ],
        "e": "Đoạn D cho biết người tham gia lặp lại tranh luận vì không kiểm tra được."
       },
       {
        "p": "True, False or Not Given: Groups were allocated to conditions at random.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn C dùng randomly assigned, tức phân nhóm ngẫu nhiên."
       },
       {
        "p": "True, False or Not Given: The clear-box group did better than the permanently opaque group on the later task.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn E dùng did no better than, không hề tốt hơn."
       },
       {
        "p": "True, False or Not Given: Older visitors were more likely to complete the follow-up task.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ],
        "e": "Đoạn F nêu tỷ lệ phản hồi chung, không chia độ tuổi."
       },
       {
        "p": "ONE WORD: Roe wants the panel to open after a spoken ___.",
        "a": "prediction",
        "o": [],
        "e": "Đoạn F nêu a spoken prediction nghĩa là dự đoán nói thành lời."
       },
       {
        "p": "ONE WORD: What object represents the old emphasis on measuring time?",
        "a": "stopwatch",
        "o": [],
        "e": "Câu cuối đoạn G dùng hình ảnh đồng hồ bấm giờ."
       },
       {
        "p": "Which statement best reflects the writer's conclusion?",
        "a": "Changes in reasoning may matter more than the length of a visit.",
        "o": [
         "Changes in reasoning may matter more than the length of a visit.",
         "Keeping a mechanism secret always improves learning.",
         "All visitor research should be abandoned.",
         "The longest conversation is always the best evidence."
        ],
        "e": "Đoạn D cho thấy ở lâu có thể do lặp ý. Đoạn G chú trọng cách người xem giải thích thay đổi suy nghĩ."
       }
      ],
      "body": "The value of an unfinished explanation\nA. At a science centre in Marston, visitors encounter two identical boxes with handles. Turning either handle makes a wooden bird rise from a nest. One box has a transparent side, exposing the gears and levers that produce the movement. The other is opaque. For years the centre displayed only the transparent version. Its designers believed that a clear view of the mechanism would encourage visitors to investigate it. An unexpected observation during a week of repairs led them to reconsider.\nB. A temporary cover had been placed over the damaged transparent panel. While waiting for a replacement, an educator noticed families making elaborate drawings of what they imagined was inside. Some borrowed pencils from the information desk. Others used their hands to demonstrate how one part might push another. When the clear panel returned, the drawings stopped. The observation was intriguing but hardly conclusive. The repair week had coincided with a school holiday, when the centre attracted unusually large family groups.\nC. To investigate further, psychologist Rana Bell designed an experiment in which groups were randomly assigned to one of three conditions. The first saw the mechanism from the beginning. The second could never see it. The third encountered an opaque box but could remove a panel after making a prediction. Staff members used the same introductory script in all three conditions and avoided suggesting any particular solution. Groups were free to leave whenever they wished.\nD. Bell expected the third group to spend longest at the exhibit. In fact, the groups facing a permanently opaque box stayed slightly longer. A closer examination of recorded conversations suggested a reason. Once these visitors had proposed a mechanism, they had no means of settling disagreements. Many repeated the same argument several times. By contrast, groups that could remove a panel often abandoned their first explanation almost immediately after looking inside and began discussing how to improve it.\nE. A week later, participants received a diagram of an unfamiliar device in which turning a wheel raised a flag. They were asked to predict what would happen if a particular connection were removed. Those who had been able to test their earlier predictions performed best. Visitors who had seen the mechanism throughout did no better than those who had never seen it. Bell argues that the opportunity to find a specific error in one's own explanation may have made the principles easier to apply elsewhere.\nF. There are reasons to interpret this result cautiously. Only visitors who had supplied an email address received the later task, and fewer than half of those contacted completed it. A colleague, Daniel Roe, also points out that removing a panel is an action in its own right. The physical experience of handling part of the exhibit might have helped participants remember it. To separate this effect from the opportunity to test an idea, Roe proposes a version in which the panel opens automatically after a spoken prediction.\nG. The science centre has retained both boxes. It now places the opaque one first, with a supply of paper nearby, and invites visitors to examine the transparent version around the corner. Staff members no longer use time spent at the exhibit as their sole measure of success. Instead they listen for occasions when visitors explain why they have changed their minds. Such moments are difficult to count consistently, but they capture something that a stopwatch cannot.",
      "audio": "",
      "start": 26
     }
    ],
    "n": 40
   },
   {
    "name": "Writing",
    "min": 60,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "The table shows the average number of books borrowed per month by members of four age groups in a public library in 2005, 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        "e": "Nêu xu hướng đối lập giữa nhóm dưới 18 và hai nhóm lớn tuổi. Nhóm từ 60 tuổi trở lên tăng từ 3 lên 8, vượt nhóm dưới 18 ở mốc cuối. Nhóm 18–39 giữ mức 4 trong thập kỷ cuối. Đơn vị là sách mỗi người mỗi tháng, không phải phần trăm.",
        "o": [],
        "min": 150
       }
      ],
      "body": "Age|2005|2015|2025\nUnder 18|9|8|6\n18–39|5|4|4\n40–59|4|5|7\n60 or over|3|6|8",
      "audio": "",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Some people think that all university students should spend part of their degree working in a local community organisation. Others think students should be free to decide how they use their time outside lectures. Discuss both views and give your own opinion. Give reasons for your answer and include relevant examples from your own knowledge or experience.",
        "e": "Phân tích lợi ích thực hành và đóng góp xã hội, đối chiếu với chi phí thời gian của sinh viên vừa học vừa làm. Nêu rõ quan điểm về tính bắt buộc. Có thể minh họa bằng hoạt động tư vấn miễn phí do sinh viên luật thực hiện, sau đó bàn về phương án cho phép chọn dự án tương đương.",
        "o": [],
        "min": 250
       }
      ],
      "body": "",
      "audio": "",
      "start": 1
     }
    ],
    "n": 2
   },
   {
    "name": "Speaking",
    "min": 13,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "How do you usually spend your mornings? Which part of your morning would you like to change? Do you often visit a library? What did you enjoy reading as a child? How do you choose what to read today? Do you prefer borrowing things or buying them? Why?",
        "e": "Trả lời từng câu bằng một ý chính kèm lý do hoặc ví dụ. Đổi sang quá khứ khi kể chuyện đọc sách hồi nhỏ.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Describe a time when you helped someone find information. Say who needed help, what they wanted to know, how you found the information and why it was useful to them. You have one minute to prepare and up to two minutes to speak.",
        "e": "Ghi bốn từ khóa về người, vấn đề, nguồn và kết quả. Kể quá trình kiểm tra độ tin cậy thay vì chỉ liệt kê trang đã dùng.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 1
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Why do people sometimes trust advice from friends more than advice from experts? How could schools help children recognise unreliable sources? Should libraries spend more on digital services than on printed books? Who should be responsible for correcting misleading public information? How might access to information change as people grow older?",
        "e": "Nêu nguyên nhân và giới hạn của mỗi quan điểm, dùng ví dụ cụ thể rồi mở rộng sang tác động xã hội.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 2
     }
    ],
    "n": 3
   }
  ]
 }
])
 examSlugs.push("toeic-21","ielts-21")
}

function appendStandalone22(){
 tests.push(...[
 {
  "name": "TOEIC L&R · Đề độc lập 22",
  "independent": true,
  "sections": [
   {
    "name": "Listening",
    "min": 45,
    "blocks": [
     {
      "part": 1,
      "body": "",
      "audio": "A. Weights are being stacked on a rack.|B. A man is unfolding a mat.|C. A runner is tying his shoes.|D. A man is exercising on a treadmill.",
      "recording": "set-42-0",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "Weights are being stacked on a rack.",
         "A man is unfolding a mat.",
         "A runner is tying his shoes.",
         "A man is exercising on a treadmill."
        ],
        "a": "A man is exercising on a treadmill.",
        "e": "Hai tay co khi chạy, chân đang sải trên băng máy. Không có thao tác trải thảm, xếp tạ hay cúi buộc giày."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-0.jpg",
      "credit": "https://images.pexels.com/photos/13896072/pexels-photo-13896072.jpeg",
      "start": 0
     },
     {
      "part": 1,
      "body": "",
      "audio": "A. A vehicle is parked near tall grass.|B. Traffic is crossing a bridge.|C. The hood of a car is raised.|D. A mechanic is replacing a headlight.",
      "recording": "set-42-1",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "A vehicle is parked near tall grass.",
         "Traffic is crossing a bridge.",
         "The hood of a car is raised.",
         "A mechanic is replacing a headlight."
        ],
        "a": "A vehicle is parked near tall grass.",
        "e": "Cỏ cao ngay sau xe và nắp ca pô đóng. Không thấy thợ sửa xe, dòng xe hay cầu."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-1.jpg",
      "credit": "https://images.pexels.com/photos/18862457/pexels-photo-18862457.jpeg",
      "start": 1
     },
     {
      "part": 1,
      "body": "",
      "audio": "A. Some ribbon is lying next to spools.|B. A woman is threading a needle.|C. All the thread has been used up.|D. Fabric is being cut with scissors.",
      "recording": "set-42-2",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "Some ribbon is lying next to spools.",
         "A woman is threading a needle.",
         "All the thread has been used up.",
         "Fabric is being cut with scissors."
        ],
        "a": "Some ribbon is lying next to spools.",
        "e": "Ruy băng trải cạnh các ống gỗ. Ống bên phải vẫn còn chỉ và không có người đang thao tác."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-2.jpg",
      "credit": "https://images.pexels.com/photos/4721998/pexels-photo-4721998.jpeg",
      "start": 2
     },
     {
      "part": 1,
      "body": "",
      "audio": "A. A parachute is open in the sky.|B. A tent is being secured to the ground.|C. Several flags are flying from a roof.|D. A balloon is being inflated indoors.",
      "recording": "set-42-3",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "A parachute is open in the sky.",
         "A tent is being secured to the ground.",
         "Several flags are flying from a roof.",
         "A balloon is being inflated indoors."
        ],
        "a": "A parachute is open in the sky.",
        "e": "Dây dù nối người phía dưới với vòm dù đã bung. Bối cảnh trên trời loại lều, mái nhà và không gian trong nhà."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-3.jpg",
      "credit": "https://images.pexels.com/photos/4165179/pexels-photo-4165179.jpeg",
      "start": 3
     },
     {
      "part": 1,
      "body": "",
      "audio": "A. Windows are being washed from a ladder.|B. A glass dome covers an indoor space.|C. Roof tiles are being carried upstairs.|D. Curtains have been drawn across every window.",
      "recording": "set-42-4",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "Windows are being washed from a ladder.",
         "A glass dome covers an indoor space.",
         "Roof tiles are being carried upstairs.",
         "Curtains have been drawn across every window."
        ],
        "a": "A glass dome covers an indoor space.",
        "e": "Ánh sáng xuyên qua các ô kính trên cao. Không có thang, người chuyển ngói hay rèm che kín dãy cửa."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-4.jpg",
      "credit": "https://images.pexels.com/photos/19287630/pexels-photo-19287630.jpeg",
      "start": 4
     },
     {
      "part": 1,
      "body": "",
      "audio": "A. A plane is being towed into a hangar.|B. An aircraft is leaving a trail of smoke.|C. A pilot is climbing out onto a runway.|D. Passengers are queuing at a gate.",
      "recording": "set-42-5",
      "qs": [
       {
        "p": "Choose the best description.",
        "o": [
         "A plane is being towed into a hangar.",
         "An aircraft is leaving a trail of smoke.",
         "A pilot is climbing out onto a runway.",
         "Passengers are queuing at a gate."
        ],
        "a": "An aircraft is leaving a trail of smoke.",
        "e": "Máy bay đang ở trên không với vệt trắng kéo dài phía sau. Các lựa chọn còn lại đều mô tả hoạt động dưới đất."
       }
      ],
      "hidden": true,
      "scene": "photos/paper22-5.jpg",
      "credit": "https://images.pexels.com/photos/14441851/pexels-photo-14441851.jpeg",
      "start": 5
     },
     {
      "part": 2,
      "body": "",
      "audio": "Which shelf do the sample jars go on?|A. On the one above the sink.|B. Yes, the shelf is wide.|C. A sample of the new fabric.",
      "recording": "set-42-6",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "On the one above the sink.",
         "Yes, the shelf is wide.",
         "A sample of the new fabric."
        ],
        "a": "On the one above the sink.",
        "e": "Which shelf cần xác định vị trí. One thay cho shelf, còn chất liệu và chiều rộng không giúp chọn kệ."
       }
      ],
      "hidden": true,
      "start": 6
     },
     {
      "part": 2,
      "body": "",
      "audio": "Didn't the courier leave a receipt?|A. It might be under the parcel.|B. No, I won't be late.|C. By express delivery.",
      "recording": "set-42-7",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "It might be under the parcel.",
         "No, I won't be late.",
         "By express delivery."
        ],
        "a": "It might be under the parcel.",
        "e": "It chỉ biên nhận và chỗ tìm nó. Phương thức gửi hay việc đến muộn không giải đáp thắc mắc."
       }
      ],
      "hidden": true,
      "start": 7
     },
     {
      "part": 2,
      "body": "",
      "audio": "How long does the evening tour last?|A. The last one on the left.|B. Just under ninety minutes.|C. Along the river.",
      "recording": "set-42-8",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The last one on the left.",
         "Just under ninety minutes.",
         "Along the river."
        ],
        "a": "Just under ninety minutes.",
        "e": "How long hỏi thời lượng. Along nêu lộ trình, còn last trong câu hỏi là động từ kéo dài."
       }
      ],
      "hidden": true,
      "start": 8
     },
     {
      "part": 2,
      "body": "",
      "audio": "Would you rather meet online or here?|A. A link to the spreadsheet.|B. No, I haven't met her.|C. My camera's broken, so let's use this room.",
      "recording": "set-42-9",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "A link to the spreadsheet.",
         "No, I haven't met her.",
         "My camera's broken, so let's use this room."
        ],
        "a": "My camera's broken, so let's use this room.",
        "e": "Cấu trúc lựa chọn đòi hỏi chọn hình thức. This room xác nhận gặp trực tiếp, không phải hỏi đã gặp ai."
       }
      ],
      "hidden": true,
      "start": 9
     },
     {
      "part": 2,
      "body": "",
      "audio": "Who approved the change to our logo?|A. You'll need to ask the design team.|B. It's a lighter shade of blue.|C. No change, thanks.",
      "recording": "set-42-10",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "You'll need to ask the design team.",
         "It's a lighter shade of blue.",
         "No change, thanks."
        ],
        "a": "You'll need to ask the design team.",
        "e": "Người trả lời gián tiếp chỉ nơi tìm người duyệt. Màu sắc chỉ mô tả thay đổi và change trong câu kia là tiền thừa."
       }
      ],
      "hidden": true,
      "start": 10
     },
     {
      "part": 2,
      "body": "",
      "audio": "The downstairs printer has jammed again.|A. It's down the street.|B. I'll put in a service request.|C. We printed fifty invitations.",
      "recording": "set-42-11",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "It's down the street.",
         "I'll put in a service request.",
         "We printed fifty invitations."
        ],
        "a": "I'll put in a service request.",
        "e": "Lời báo hỏng cần một hành động khắc phục. Số thiệp hay chỉ đường không xử lý máy kẹt."
       }
      ],
      "hidden": true,
      "start": 11
     },
     {
      "part": 2,
      "body": "",
      "audio": "Why is the parking lot empty today?|A. The park closes at dusk.|B. Everyone's at the annual retreat.|C. There's room for fifty cars.",
      "recording": "set-42-12",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The park closes at dusk.",
         "Everyone's at the annual retreat.",
         "There's room for fifty cars."
        ],
        "a": "Everyone's at the annual retreat.",
        "e": "Việc nhân viên đi vắng giải thích bãi trống. Sức chứa và giờ công viên đóng cửa không phải nguyên nhân."
       }
      ],
      "hidden": true,
      "start": 12
     },
     {
      "part": 2,
      "body": "",
      "audio": "Could you hold the lift for me?|A. The rent went up.|B. Sure, take your time.|C. About thirty kilos.",
      "recording": "set-42-13",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The rent went up.",
         "Sure, take your time.",
         "About thirty kilos."
        ],
        "a": "Sure, take your time.",
        "e": "Hold the lift là giữ cửa thang máy. Đây là lời nhờ, không hỏi trọng lượng hay tiền thuê."
       }
      ],
      "hidden": true,
      "start": 13
     },
     {
      "part": 2,
      "body": "",
      "audio": "Where can I get a temporary pass?|A. At the security booth outside.|B. It expired last week.|C. I passed on the message.",
      "recording": "set-42-14",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "At the security booth outside.",
         "It expired last week.",
         "I passed on the message."
        ],
        "a": "At the security booth outside.",
        "e": "Where cần địa điểm. Pass là thẻ ra vào, không phải động từ chuyển lời, còn thời hạn không cho biết nơi cấp."
       }
      ],
      "hidden": true,
      "start": 14
     },
     {
      "part": 2,
      "body": "",
      "audio": "Has the caterer confirmed our order yet?|A. A table for three.|B. I'm still waiting for a reply.|C. In alphabetical order.",
      "recording": "set-42-15",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "A table for three.",
         "I'm still waiting for a reply.",
         "In alphabetical order."
        ],
        "a": "I'm still waiting for a reply.",
        "e": "Still waiting hàm ý chưa được xác nhận. Order là đơn hàng, khác nghĩa thứ tự hay đặt bàn."
       }
      ],
      "hidden": true,
      "start": 15
     },
     {
      "part": 2,
      "body": "",
      "audio": "When should I submit the mileage form?|A. Before payroll closes on Tuesday.|B. About sixty miles.|C. The form is blue.",
      "recording": "set-42-16",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "Before payroll closes on Tuesday.",
         "About sixty miles.",
         "The form is blue."
        ],
        "a": "Before payroll closes on Tuesday.",
        "e": "Before xác định hạn nộp. Mileage dễ khiến người nghe chọn số dặm nhưng câu hỏi bắt đầu bằng When."
       }
      ],
      "hidden": true,
      "start": 16
     },
     {
      "part": 2,
      "body": "",
      "audio": "Can we fit another chair in here?|A. I had it fitted yesterday.|B. She's chairing the panel.|C. Only if we move the cabinet.",
      "recording": "set-42-17",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "I had it fitted yesterday.",
         "She's chairing the panel.",
         "Only if we move the cabinet."
        ],
        "a": "Only if we move the cabinet.",
        "e": "Only if nêu điều kiện để có chỗ. Fitted là lắp đặt, chairing là chủ trì, đều khác việc kê ghế."
       }
      ],
      "hidden": true,
      "start": 17
     },
     {
      "part": 2,
      "body": "",
      "audio": "How did you hear about the vacancy?|A. A former colleague sent me the listing.|B. Three empty rooms.|C. The sound was faint.",
      "recording": "set-42-18",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "A former colleague sent me the listing.",
         "Three empty rooms.",
         "The sound was faint."
        ],
        "a": "A former colleague sent me the listing.",
        "e": "Hear about là biết tin và vacancy là vị trí cần tuyển. Nguồn tin là đồng nghiệp, không phải âm lượng hay số phòng."
       }
      ],
      "hidden": true,
      "start": 18
     },
     {
      "part": 2,
      "body": "",
      "audio": "Let's compare the two estimates after lunch.|A. We ordered soup.|B. A pair of gloves.|C. I'll bring both copies.",
      "recording": "set-42-19",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "We ordered soup.",
         "A pair of gloves.",
         "I'll bring both copies."
        ],
        "a": "I'll bring both copies.",
        "e": "Bring both copies chuẩn bị cho việc so sánh. Lunch là mốc thời gian và two không ám chỉ một đôi đồ vật."
       }
      ],
      "hidden": true,
      "start": 19
     },
     {
      "part": 2,
      "body": "",
      "audio": "Isn't the north entrance closer?|A. A close friend of mine.|B. At the end of the month.|C. Yes, but it's locked on weekends.",
      "recording": "set-42-20",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "A close friend of mine.",
         "At the end of the month.",
         "Yes, but it's locked on weekends."
        ],
        "a": "Yes, but it's locked on weekends.",
        "e": "Yes xác nhận gần hơn và but giải thích vì sao không dùng. Close friend là bạn thân chứ không phải khoảng cách."
       }
      ],
      "hidden": true,
      "start": 20
     },
     {
      "part": 2,
      "body": "",
      "audio": "Whose initials are on the delivery note?|A. On the loading dock.|B. Initially, we agreed.|C. They look like Mr. Patel's.",
      "recording": "set-42-21",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "On the loading dock.",
         "Initially, we agreed.",
         "They look like Mr. Patel's."
        ],
        "a": "They look like Mr. Patel's.",
        "e": "Whose hỏi người sở hữu, Patel's lược bỏ initials. Initially chỉ thời điểm và loading dock là nơi chốn."
       }
      ],
      "hidden": true,
      "start": 21
     },
     {
      "part": 2,
      "body": "",
      "audio": "Do we need to book the studio in advance?|A. I enjoyed the book.|B. The advance was paid.|C. It's first come, first served.",
      "recording": "set-42-22",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "I enjoyed the book.",
         "The advance was paid.",
         "It's first come, first served."
        ],
        "a": "It's first come, first served.",
        "e": "First come, first served ngụ ý không đặt trước. Book là động từ đặt chỗ và in advance nghĩa là trước."
       }
      ],
      "hidden": true,
      "start": 22
     },
     {
      "part": 2,
      "body": "",
      "audio": "I thought the museum was free on Fridays.|A. The frame is wooden.|B. That's for local residents only.|C. The meeting went well.",
      "recording": "set-42-23",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The frame is wooden.",
         "That's for local residents only.",
         "The meeting went well."
        ],
        "a": "That's for local residents only.",
        "e": "That's chỉ chính sách miễn phí vừa nhắc. Câu đáp giới hạn đối tượng, không miêu tả hiện vật hay họp hành."
       }
      ],
      "hidden": true,
      "start": 23
     },
     {
      "part": 2,
      "body": "",
      "audio": "How often do you replace the filters?|A. It's a replacement part.|B. In the supply room.|C. Every six weeks.",
      "recording": "set-42-24",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "It's a replacement part.",
         "In the supply room.",
         "Every six weeks."
        ],
        "a": "Every six weeks.",
        "e": "Every diễn tả chu kỳ. Địa điểm và tên phụ tùng không cho biết tần suất."
       }
      ],
      "hidden": true,
      "start": 24
     },
     {
      "part": 2,
      "body": "",
      "audio": "Would you mind checking these totals?|A. I paid by cheque.|B. Not at all. Hand me the calculator.|C. The total includes tax.",
      "recording": "set-42-25",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "I paid by cheque.",
         "Not at all. Hand me the calculator.",
         "The total includes tax."
        ],
        "a": "Not at all. Hand me the calculator.",
        "e": "Not at all là không phiền, tức đồng ý kiểm tra. Cheque đồng âm với check nhưng không liên quan phép tính."
       }
      ],
      "hidden": true,
      "start": 25
     },
     {
      "part": 2,
      "body": "",
      "audio": "Which train did Rosa take?|A. The training was useful.|B. Two tickets, please.|C. She drove instead.",
      "recording": "set-42-26",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The training was useful.",
         "Two tickets, please.",
         "She drove instead."
        ],
        "a": "She drove instead.",
        "e": "Instead bác bỏ giả định Rosa đi tàu. Training nghĩa là đào tạo, còn mua vé không cho biết cô ấy đã đi thế nào."
       }
      ],
      "hidden": true,
      "start": 26
     },
     {
      "part": 2,
      "body": "",
      "audio": "Why don't we extend the deadline?|A. From nine to five.|B. The line is busy.|C. That would give us time to test the software.",
      "recording": "set-42-27",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "From nine to five.",
         "The line is busy.",
         "That would give us time to test the software."
        ],
        "a": "That would give us time to test the software.",
        "e": "Why don't we là đề xuất. Lợi ích của việc gia hạn là có giờ kiểm thử, không phải tình trạng đường dây hay giờ làm."
       }
      ],
      "hidden": true,
      "start": 27
     },
     {
      "part": 2,
      "body": "",
      "audio": "Will the boxes arrive today or tomorrow?|A. In the arrivals hall.|B. Yes, they're square.|C. The tracking page says Monday now.",
      "recording": "set-42-28",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "In the arrivals hall.",
         "Yes, they're square.",
         "The tracking page says Monday now."
        ],
        "a": "The tracking page says Monday now.",
        "e": "Thông tin theo dõi cập nhật lịch giao hàng. Arrivals hall là địa điểm và câu Yes không trả lời câu lựa chọn thời gian."
       }
      ],
      "hidden": true,
      "start": 28
     },
     {
      "part": 2,
      "body": "",
      "audio": "There's hardly any coffee left.|A. The café faces south.|B. I can pick some up on my way in.|C. Just turn left.",
      "recording": "set-42-29",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "The café faces south.",
         "I can pick some up on my way in.",
         "Just turn left."
        ],
        "a": "I can pick some up on my way in.",
        "e": "Hardly any left là còn rất ít. Pick some up là mua thêm, khác left chỉ hướng trái."
       }
      ],
      "hidden": true,
      "start": 29
     },
     {
      "part": 2,
      "body": "",
      "audio": "Could I speak to the branch manager?|A. A public speaking course.|B. The branches were trimmed.|C. She's with a customer just now.",
      "recording": "set-42-30",
      "qs": [
       {
        "p": "Choose the best response.",
        "o": [
         "A public speaking course.",
         "The branches were trimmed.",
         "She's with a customer just now."
        ],
        "a": "She's with a customer just now.",
        "e": "She's with a customer giải thích quản lý đang bận. Branch ở đây là chi nhánh và speak to là xin gặp."
       }
      ],
      "hidden": true,
      "start": 30
     },
     {
      "part": 3,
      "body": "",
      "audio": "I booked the corner booth for our ceramics display. Why does the plan show us by the stairs?|A pipe burst above the corner booth. We can give you two adjoining tables at no extra cost.|That works, as long as there's a socket for our wheel.|I'll have the electrician run a cable over before the doors open.",
      "recording": "set-42-31",
      "qs": [
       {
        "p": "Why was a display moved?",
        "e": "A pipe burst là ống nước vỡ ngay trên vị trí cũ. Không có sự cố thang máy hay thay đổi chủ sở hữu.",
        "a": "A pipe broke",
        "o": [
         "A lift failed",
         "The exhibitor arrived late",
         "The hall was sold",
         "A pipe broke"
        ]
       },
       {
        "p": "What is offered without an additional fee?",
        "e": "Adjoining đồng nghĩa adjacent, hai bàn nằm sát nhau. Wheel là thiết bị người trưng bày mang theo.",
        "a": "Two adjacent tables",
        "o": [
         "A spare wheel",
         "An extra day",
         "Two adjacent tables",
         "A private room"
        ]
       },
       {
        "p": "What will the second speaker arrange?",
        "e": "Run a cable để giải quyết yêu cầu ổ cắm, không phải sửa cửa dù có nhắc thời điểm mở cửa.",
        "a": "A power connection",
        "o": [
         "A power connection",
         "A door repair",
         "A printed map",
         "A delivery of clay"
        ]
       }
      ],
      "start": 31
     },
     {
      "part": 3,
      "body": "",
      "audio": "Your jacket is ready, Mr. Dean. We shortened the sleeves but left the lining loose as you asked.|Thanks. I can't collect it before you close. Is the locker service still available?|Yes. I'll text you a code after you settle the balance online.|I'll do that on my lunch break.",
      "recording": "set-42-32",
      "qs": [
       {
        "p": "Where does the first speaker most likely work?",
        "e": "Shortened the sleeves và lining là sửa tay và lớp lót áo, đặc trưng tiệm may.",
        "a": "At a tailor's",
        "o": [
         "At a tailor's",
         "At a gym",
         "At a post office",
         "At a bank"
        ]
       },
       {
        "p": "Why does Mr. Dean ask about lockers?",
        "e": "Can't collect it before you close nghĩa là không thể đến lấy trước lúc đóng cửa.",
        "a": "He cannot arrive during opening hours",
        "o": [
         "He needs a larger size",
         "He cannot arrive during opening hours",
         "He lost his jacket",
         "He forgot a password"
        ]
       },
       {
        "p": "What must happen before a code is sent?",
        "e": "After you settle the balance đặt việc trả phần tiền còn thiếu trước khi gửi mã.",
        "a": "A payment must be made",
        "o": [
         "A form must be printed",
         "A locker must be repaired",
         "A payment must be made",
         "A sleeve must be measured"
        ]
       }
      ],
      "start": 34
     },
     {
      "part": 3,
      "body": "",
      "audio": "Have you seen the new lunch menu? Half our guests are vegetarian and there's only one meatless dish.|Chef Tan can add a mushroom pie if we call by noon. It costs a little more.|That's fine. We saved money by printing the place cards ourselves.|I'll phone the kitchen now.",
      "recording": "set-42-33",
      "qs": [
       {
        "p": "What concerns the first speaker?",
        "e": "Only one meatless dish quá ít cho số khách ăn chay chiếm một nửa.",
        "a": "Limited vegetarian choices",
        "o": [
         "Missing invitations",
         "A late delivery",
         "A noisy venue",
         "Limited vegetarian choices"
        ]
       },
       {
        "p": "How did the speakers reduce expenses?",
        "e": "Printing ... ourselves là tự in thẻ thay vì thuê ngoài. Món bánh mới thực tế tốn thêm tiền.",
        "a": "By making place cards",
        "o": [
         "By making place cards",
         "By changing venues",
         "By cancelling lunch",
         "By renting fewer tables"
        ]
       },
       {
        "p": "Who will be contacted next?",
        "e": "Phone the kitchen là liên lạc nhân viên bếp để thêm món trước hạn.",
        "a": "Kitchen staff",
        "o": [
         "Kitchen staff",
         "A photographer",
         "A musician",
         "A printer"
        ]
       }
      ],
      "start": 37
     },
     {
      "part": 3,
      "body": "",
      "audio": "Our ticket scanner works at the main entrance but keeps losing its signal in the garden.|The stone wall blocks the wireless network. We could lend you a portable router for the weekend.|Would I have to pick it up?|No. Our technician will bring it when she checks the sound system on Friday.",
      "recording": "set-42-34",
      "qs": [
       {
        "p": "What is causing a problem?",
        "e": "Stone wall blocks the wireless network nêu rõ vật cản sóng, không phải vé hỏng.",
        "a": "A wall",
        "o": [
         "A broken screen",
         "A power outage",
         "A faulty ticket",
         "A wall"
        ]
       },
       {
        "p": "What is the customer offered?",
        "e": "Lend ... for the weekend là cho mượn bộ phát trong thời gian giới hạn.",
        "a": "Temporary use of a router",
        "o": [
         "Free tickets",
         "Temporary use of a router",
         "A refund",
         "A new gate"
        ]
       },
       {
        "p": "What else is planned for Friday?",
        "e": "Checks the sound system tương đương kiểm tra thiết bị âm thanh, không phải kiểm tra tường.",
        "a": "An audio equipment check",
        "o": [
         "A ticket sale",
         "An audio equipment check",
         "A gardening class",
         "A wall inspection"
        ]
       }
      ],
      "start": 40
     },
     {
      "part": 3,
      "body": "",
      "audio": "This is Nora from accounts. I can't find a hotel receipt for your trip to Lisbon.|I stayed with my cousin. The only overnight expense was the sleeper train back to Madrid.|That explains it. Could you add a note to the claim so the auditor knows why the hotel field is blank?|Of course. I'll attach it before I leave today.",
      "recording": "set-42-35",
      "qs": [
       {
        "p": "Which department does Nora represent?",
        "e": "Accounts là bộ phận kế toán kiểm tra chứng từ công tác phí.",
        "a": "Accounting",
        "o": [
         "Accounting",
         "Production",
         "Recruitment",
         "Sales"
        ]
       },
       {
        "p": "Where did the traveller stay in Lisbon?",
        "e": "Cousin là họ hàng. Tàu giường nằm chỉ dùng trên đường về Madrid.",
        "a": "At a relative's home",
        "o": [
         "At a station",
         "At a hotel",
         "At a relative's home",
         "At an office"
        ]
       },
       {
        "p": "What will the traveller provide?",
        "e": "Add a note và attach it chỉ việc viết rõ lý do không có chi phí khách sạn.",
        "a": "A written explanation",
        "o": [
         "A written explanation",
         "A passport photo",
         "A new hotel invoice",
         "A ticket refund"
        ]
       }
      ],
      "start": 43
     },
     {
      "part": 3,
      "body": "",
      "audio": "I'm here for the eight o'clock safety course. The sign says this room is reserved for interviews.|Training moved upstairs this morning. Did you bring your employee card?|It's still at the security desk. They're updating the photo.|Then show the instructor this temporary slip instead.",
      "recording": "set-42-36",
      "qs": [
       {
        "p": "What is the visitor attending?",
        "e": "Safety course là mục đích đến. Interviews chỉ là hoạt động ở phòng cũ.",
        "a": "A safety class",
        "o": [
         "A staff dinner",
         "A photo exhibition",
         "A job interview",
         "A safety class"
        ]
       },
       {
        "p": "Where should the visitor go?",
        "e": "Upstairs là đi lên tầng trên trong cùng tòa nhà.",
        "a": "To a higher floor",
        "o": [
         "To a car park",
         "To a higher floor",
         "To another building",
         "To the basement"
        ]
       },
       {
        "p": "Why is a slip needed?",
        "e": "Thẻ đang ở chỗ bảo vệ để thay ảnh nên cần phiếu nhận dạng tạm thời.",
        "a": "An identification card is being updated",
        "o": [
         "The course is full",
         "The instructor is absent",
         "A fee is overdue",
         "An identification card is being updated"
        ]
       }
      ],
      "start": 46
     },
     {
      "part": 3,
      "body": "",
      "audio": "The samples you sent feel right but the orange is too bright for our lobby curtains.|That's the fabric under fluorescent light. Have you tried holding it beside a window?|I just did. It's still too strong.|I'll send a softer shade by bicycle this afternoon. Please keep the first piece for comparison.",
      "recording": "set-42-37",
      "qs": [
       {
        "p": "What is being selected?",
        "e": "Lobby curtains và fabric xác định vải rèm. Ánh đèn và cửa sổ chỉ là điều kiện xem màu.",
        "a": "Curtain material",
        "o": [
         "Window glass",
         "Floor tiles",
         "Light bulbs",
         "Curtain material"
        ]
       },
       {
        "p": "What does the customer dislike?",
        "e": "Feel right cho biết chất liệu ổn. Too bright và too strong đều chỉ màu quá chói.",
        "a": "The colour intensity",
        "o": [
         "The texture",
         "The colour intensity",
         "The width",
         "The price"
        ]
       },
       {
        "p": "Why should the original sample be retained?",
        "e": "Keep ... for comparison nghĩa là giữ lại để đối chiếu hai sắc độ.",
        "a": "To compare shades",
        "o": [
         "To claim a refund",
         "To measure the window",
         "To compare shades",
         "To make a repair"
        ]
       }
      ],
      "start": 49
     },
     {
      "part": 3,
      "body": "",
      "audio": "The coffee roaster just called. Their truck can't get down our street during the parade.|Could they stop behind the pharmacy? We could take a trolley over.|That's quite a walk with twelve sacks. How about postponing until tomorrow morning?|Good idea. We've got enough beans for today.",
      "recording": "set-42-38",
      "qs": [
       {
        "p": "What prevents a delivery?",
        "e": "During the parade giải thích vì sao xe tải không vào phố được.",
        "a": "A parade",
        "o": [
         "A snowstorm",
         "A broken trolley",
         "A staff strike",
         "A parade"
        ]
       },
       {
        "p": "What is implied by “That's quite a walk”?",
        "e": "Câu này đi kèm twelve sacks để phản đối việc tự vận chuyển quãng xa, không khen việc đi bộ.",
        "a": "Moving the sacks would be difficult",
        "o": [
         "The speaker likes walking",
         "The pharmacy is closed",
         "Moving the sacks would be difficult",
         "The order is too small"
        ]
       },
       {
        "p": "What do the speakers agree to do?",
        "e": "Postponing until tomorrow được đồng ý vì lượng hạt còn đủ hôm nay.",
        "a": "Delay the shipment",
        "o": [
         "Close early",
         "Delay the shipment",
         "Order more beans",
         "Buy a trolley"
        ]
       }
      ],
      "start": 52
     },
     {
      "part": 3,
      "body": "",
      "audio": "Have we heard back from the author about signing books after her talk?|She has a train to catch at six. She's happy to sign copies beforehand instead.|Then we'll need someone at the sales table from four. Can you cover it?|I can until four thirty. After that I'll ask Lee to take over.",
      "recording": "set-42-39",
      "qs": [
       {
        "p": "Why has a schedule changed?",
        "e": "Tác giả có chuyến tàu lúc sáu giờ, không phải tàu bị hủy.",
        "a": "A speaker has travel plans",
        "o": [
         "An author is ill",
         "A train was cancelled",
         "A speaker has travel plans",
         "Books arrived late"
        ]
       },
       {
        "p": "When will books be signed?",
        "e": "Beforehand instead thay cho kế hoạch ký sau khi nói chuyện.",
        "a": "Before the talk",
        "o": [
         "During a train ride",
         "After the talk",
         "The following day",
         "Before the talk"
        ]
       },
       {
        "p": "What will Lee be asked to do?",
        "e": "Take over chỉ tiếp quản việc trực bàn bán sách từ bốn rưỡi.",
        "a": "Staff a sales table",
        "o": [
         "Staff a sales table",
         "Write a review",
         "Reserve a seat",
         "Introduce a speaker"
        ]
       }
      ],
      "start": 55
     },
     {
      "part": 3,
      "body": "",
      "audio": "Our lab needs the freezer moved on Wednesday. Can your team disconnect it?|Only after you've transferred all the specimens. We can't handle biological material.|The second lab has agreed to store them. Will the lift take the weight?|Yes, but we'll need the service key. Please get it from facilities.",
      "recording": "set-42-40",
      "qs": [
       {
        "p": "What is being moved?",
        "e": "Freezer là tủ đông cần di chuyển, còn thang máy là phương tiện.",
        "a": "A freezer",
        "o": [
         "A workbench",
         "A laboratory building",
         "A freezer",
         "A lift"
        ]
       },
       {
        "p": "What must the laboratory staff do first?",
        "e": "Only after cho thấy chuyển hết mẫu là điều kiện bắt buộc trước khi ngắt điện.",
        "a": "Remove the specimens",
        "o": [
         "Remove the specimens",
         "Repair the lift",
         "Label the cables",
         "Pay a deposit"
        ]
       },
       {
        "p": "What is needed from facilities?",
        "e": "Get it from facilities có it thay cho service key vừa nhắc.",
        "a": "A key",
        "o": [
         "A weight chart",
         "A key",
         "A permit for chemicals",
         "A storage box"
        ]
       }
      ],
      "start": 58
     },
     {
      "part": 3,
      "body": "",
      "audio": "Our cycling map shows the riverside path as open. A reader just sent pictures of a barrier across it.|The council closed that stretch yesterday to protect nesting birds.|The print edition went out last week. Could you change the download and put a notice on the home page?|I'll do both as soon as the council confirms the detour.",
      "recording": "set-42-41",
      "qs": [
       {
        "p": "Who reported a discrepancy?",
        "e": "A reader sent pictures chỉ độc giả phát hiện thực tế khác bản đồ.",
        "a": "A reader",
        "o": [
         "A photographer hired by the council",
         "A tour guide",
         "A reader",
         "A printer"
        ]
       },
       {
        "p": "Why was the path closed?",
        "e": "Nesting birds là chim làm tổ cần được bảo vệ.",
        "a": "To protect wildlife",
        "o": [
         "To repair bicycles",
         "To protect wildlife",
         "To build a bridge",
         "To widen the road"
        ]
       },
       {
        "p": "What are the speakers waiting for?",
        "e": "Detour là tuyến vòng thay thế. As soon as cho biết phải chờ xác nhận rồi mới sửa bản số.",
        "a": "Confirmation of an alternative route",
        "o": [
         "Permission to take photographs",
         "A new printer",
         "Confirmation of an alternative route",
         "The next issue of a magazine"
        ]
       }
      ],
      "start": 61
     },
     {
      "part": 3,
      "body": "",
      "audio": "I ordered twenty engraved medals. The names are correct, but the date should be June eighteenth, not the eighth.|I'm sorry. We'll replace the back plates today. Do you still want delivery to the stadium?|Actually, the race has moved to the college track. I'll email the address.|We'll send them straight there at no additional cost.",
      "recording": "set-42-42",
      "qs": [
       {
        "p": "What is wrong with the medals?",
        "e": "Eighteenth, not the eighth là sửa ngày 8 thành 18. Tên được xác nhận đúng.",
        "a": "A date is incorrect",
        "o": [
         "The colour is wrong",
         "Names are missing",
         "There are too few",
         "A date is incorrect"
        ]
       },
       {
        "p": "Where will the race take place?",
        "e": "Actually báo hiệu cập nhật địa điểm từ stadium sang college track.",
        "a": "At a college",
        "o": [
         "At a college",
         "Inside a shopping centre",
         "At the original stadium",
         "In a park"
        ]
       },
       {
        "p": "What does the customer agree to send?",
        "e": "I'll email the address nêu rõ thông tin khách hàng sẽ gửi để giao đúng nơi mới.",
        "a": "An address",
        "o": [
         "A payment",
         "An address",
         "A photograph",
         "A list of names"
        ]
       }
      ],
      "start": 64
     },
     {
      "part": 3,
      "body": "",
      "audio": "Our tenants like the new bike room, but several can't reach the hooks.|We can lower the bottom row. Does the lease allow us to drill into that wall?|The landlord approved it yesterday. Just avoid the section beside the meter.|All right. I'll bring a measuring tape when I come to replace the lock.",
      "recording": "set-42-43",
      "qs": [
       {
        "p": "What issue have tenants raised?",
        "e": "Can't reach kết hợp với lower cho thấy móc treo quá cao.",
        "a": "The hooks are too high",
        "o": [
         "The entrance is blocked",
         "The room is too dark",
         "The hooks are too high",
         "The rent has increased"
        ]
       },
       {
        "p": "Who has authorised the work?",
        "e": "The landlord approved it xác định chủ nhà là người cho phép.",
        "a": "The landlord",
        "o": [
         "The landlord",
         "A tenant association",
         "The meter reader",
         "A bicycle dealer"
        ]
       },
       {
        "p": "What task was already planned?",
        "e": "When I come to replace the lock cho thấy việc thay khóa đã có lịch trước khi phát sinh việc đo tường.",
        "a": "Replacing a lock",
        "o": [
         "Replacing a lock",
         "Installing a meter",
         "Painting a wall",
         "Moving bicycles"
        ]
       }
      ],
      "start": 67
     },
     {
      "part": 4,
      "body": "",
      "audio": "Welcome aboard the Harbour Belle. High winds have forced us to omit the stop at Eagle Rock, but we will spend an extra twenty minutes at the old fort instead. Lunch is included in your ticket. If you requested a vegetarian meal, please show your green voucher at the smaller counter on the lower deck. Before going ashore, photograph the return time on the board by the gangway. It varies with the tide.",
      "recording": "set-42-44",
      "qs": [
       {
        "p": "Why has an itinerary changed?",
        "e": "High winds buộc tàu bỏ Eagle Rock. Thủy triều chỉ quyết định giờ quay lại.",
        "a": "Strong winds",
        "o": [
         "Strong winds",
         "A private party",
         "A broken engine",
         "Rising ticket prices"
        ]
       },
       {
        "p": "Who should show a voucher?",
        "e": "If you requested a vegetarian meal giới hạn yêu cầu phiếu xanh ở nhóm đặt suất chay.",
        "a": "Passengers having vegetarian meals",
        "o": [
         "All children",
         "Passengers buying tickets",
         "Passengers having vegetarian meals",
         "Visitors to the fort"
        ]
       },
       {
        "p": "What are listeners advised to photograph?",
        "e": "Return time trên bảng là giờ cần quay lại để tàu rời bến, không phải ảnh phiếu ăn.",
        "a": "A departure time",
        "o": [
         "A serving counter",
         "A green ticket",
         "The captain",
         "A departure time"
        ]
       }
      ],
      "start": 70
     },
     {
      "part": 4,
      "body": "",
      "audio": "Hi, Ella. It's Marco at Pine Street Dental. The hygienist you normally see has been called away on Friday. Another colleague could see you at the same time, or you could come in next Wednesday if you'd prefer to wait for Nina. Please call by four today so I can release whichever slot you don't want. Our automated reminder will still show Friday until I update the system.",
      "recording": "set-42-45",
      "qs": [
       {
        "p": "Where does the caller work?",
        "e": "Pine Street Dental và hygienist xác định cơ sở nha khoa.",
        "a": "At a dental practice",
        "o": [
         "At a dental practice",
         "At a travel agency",
         "At a gym",
         "At a veterinary clinic"
        ]
       },
       {
        "p": "What can Ella do next Wednesday?",
        "e": "Wait for Nina nghĩa là dời lịch để gặp đúng chuyên viên quen thuộc.",
        "a": "See her usual specialist",
        "o": [
         "Collect a prescription",
         "Meet a software provider",
         "See her usual specialist",
         "Attend a seminar"
        ]
       },
       {
        "p": "Why is a call requested today?",
        "e": "Release whichever slot you don't want nghĩa là trả khung giờ còn lại cho người khác.",
        "a": "To free an unused appointment",
        "o": [
         "To confirm a bill",
         "To free an unused appointment",
         "To report an error",
         "To obtain directions"
        ]
       }
      ],
      "start": 73
     },
     {
      "part": 4,
      "body": "",
      "audio": "Attention, warehouse staff. Starting tomorrow, cartons for overseas customers will carry a purple stripe instead of a round sticker. Our scanners can read the stripe from farther away, which should reduce delays at the sorting belt. We still have several rolls of stickers. Please bring them to my office rather than throwing them out. The training department will use them in next month's packing demonstrations.",
      "recording": "set-42-46",
      "qs": [
       {
        "p": "Which packages will have a new marking?",
        "e": "Overseas customers là khách ở nước ngoài, tương ứng lô hàng quốc tế.",
        "a": "International shipments",
        "o": [
         "Local returns",
         "Fragile items only",
         "International shipments",
         "Employee orders"
        ]
       },
       {
        "p": "Why is the stripe being introduced?",
        "e": "From farther away trực tiếp nêu lợi ích tăng khoảng cách quét. Không có thông tin chi phí.",
        "a": "It can be read at a greater distance",
        "o": [
         "It is required by law",
         "It can be read at a greater distance",
         "It seals cartons securely",
         "It costs less to print"
        ]
       },
       {
        "p": "What will happen to unused stickers?",
        "e": "Packing demonstrations là hoạt động hướng dẫn của phòng đào tạo. Rather than throwing them out loại việc vứt bỏ.",
        "a": "They will be used for instruction",
        "o": [
         "They will be used for instruction",
         "They will be mailed abroad",
         "They will be discarded",
         "They will be sold"
        ]
       }
      ],
      "start": 76
     },
     {
      "part": 4,
      "body": "",
      "audio": "You're listening to West County Radio. For the first time in its twelve-year history, the autumn book fair will run for three days. An extra Friday session will give local teachers a chance to browse before the weekend crowds arrive. Friday admission is by invitation only. Everyone is welcome on Saturday and Sunday. We'll be giving away a signed cookbook to the first caller who can name last year's guest chef. Stay tuned for a clue after the news.",
      "recording": "set-42-47",
      "qs": [
       {
        "p": "What is new about this year's fair?",
        "e": "For the first time và three days cho biết hội sách kéo dài thêm một ngày.",
        "a": "Its duration",
        "o": [
         "Its name",
         "Its location",
         "Its organiser",
         "Its duration"
        ]
       },
       {
        "p": "Who is the extra session intended for?",
        "e": "Extra Friday session nhằm cho giáo viên xem sách sớm. Chef liên quan cuộc thi trên đài.",
        "a": "Teachers",
        "o": [
         "Radio presenters",
         "Teachers",
         "Chefs",
         "Bookbinders"
        ]
       },
       {
        "p": "What can a listener win?",
        "e": "Signed cookbook là sách nấu ăn có chữ ký, không phải buổi học nấu ăn.",
        "a": "A signed book",
        "o": [
         "A signed book",
         "A radio",
         "A weekend trip",
         "A cooking class"
        ]
       }
      ],
      "start": 79
     },
     {
      "part": 4,
      "body": "",
      "audio": "Good morning. Before we open the pool, a word about the new entry gates. Members must scan their wristbands twice, once at the lobby and again at the pool door. This gives us an accurate count of swimmers, since many visitors only use the fitness room. If a band doesn't work, send the member to reception. Do not open the side gate manually unless the fire alarm sounds.",
      "recording": "set-42-48",
      "qs": [
       {
        "p": "How often must swimmers scan a band per visit?",
        "e": "Once at the lobby và again at the pool door là hai lần quét riêng.",
        "a": "Twice",
        "o": [
         "Twice",
         "Four times",
         "Once",
         "Three times"
        ]
       },
       {
        "p": "Why is a second scan necessary?",
        "e": "Nhiều người chỉ dùng phòng tập nên lượt vào sảnh không phản ánh chính xác số người bơi.",
        "a": "To count pool users separately",
        "o": [
         "To record workout times",
         "To collect a fee",
         "To allocate lockers",
         "To count pool users separately"
        ]
       },
       {
        "p": "When may staff open the side gate manually?",
        "e": "Unless đặt ngoại lệ duy nhất là chuông báo cháy. Vòng lỗi thì đến lễ tân.",
        "a": "During a fire alarm",
        "o": [
         "When the lobby is busy",
         "During a fire alarm",
         "At opening time",
         "When a band fails"
        ]
       }
      ],
      "start": 82
     },
     {
      "part": 4,
      "body": "",
      "audio": "Thanks for joining this short tutorial on our expense app. When you photograph a receipt, include all four corners so the software can find the date. Check the currency yourself, particularly on trips across the border. Once you tap submit, only your supervisor can make changes. If you work on several projects, split the total between them before submitting. I'll show you how to do that using a taxi receipt from yesterday.",
      "recording": "set-42-49",
      "qs": [
       {
        "p": "What should be fully visible in a photo?",
        "e": "All four corners là bốn góc của biên nhận giúp phần mềm nhận diện ngày.",
        "a": "The corners of the receipt",
        "o": [
         "A bank card",
         "A passport number",
         "A project folder",
         "The corners of the receipt"
        ]
       },
       {
        "p": "Who can edit a submitted claim?",
        "e": "Only your supervisor giới hạn quyền sửa sau khi nhấn gửi.",
        "a": "A supervisor",
        "o": [
         "A taxi driver",
         "A supervisor",
         "A project client",
         "Any employee"
        ]
       },
       {
        "p": "What will the speaker demonstrate next?",
        "e": "Do that thay cho split the total, dùng hóa đơn taxi làm ví dụ chứ không hướng dẫn gọi xe.",
        "a": "Dividing a cost between projects",
        "o": [
         "Exchanging money",
         "Installing software",
         "Dividing a cost between projects",
         "Booking a taxi"
        ]
       }
      ],
      "start": 85
     },
     {
      "part": 4,
      "body": "",
      "audio": "This message is for everyone working at the charity run. Because the sports field is waterlogged, registration will take place inside the library foyer. The starting line remains on Hill Street. Volunteers assigned to water stations should collect their supplies from the blue van at seven fifteen. Please bring your own reusable bottle. The disposable cups in the van are reserved for runners.",
      "recording": "set-42-50",
      "qs": [
       {
        "p": "Where will people register?",
        "e": "Library foyer là sảnh thư viện, thay thế sân thể thao bị úng nước.",
        "a": "In a library",
        "o": [
         "On a sports field",
         "In a van",
         "In a library",
         "At a water station"
        ]
       },
       {
        "p": "What has not changed?",
        "e": "Remains on Hill Street xác nhận vị trí xuất phát giữ nguyên.",
        "a": "The starting location",
        "o": [
         "The condition of the field",
         "The registration venue",
         "The colour of the library",
         "The starting location"
        ]
       },
       {
        "p": "Why should volunteers bring bottles?",
        "e": "Reserved for runners nghĩa là cốc chỉ dành cho người chạy nên tình nguyện viên cần bình riêng.",
        "a": "Cups are for participants",
        "o": [
         "Water stations are closed",
         "The van has been delayed",
         "Bottles are for sale",
         "Cups are for participants"
        ]
       }
      ],
      "start": 88
     },
     {
      "part": 4,
      "body": "",
      "audio": "Next on our factory tour is the room where we test umbrellas. The machine in front of you opens and closes a sample five thousand times. The fan behind it is used for a separate test, which measures how well the frame stands up to wind. We normally run that test on Thursdays, but our engineers have arranged a special demonstration for you today. Please stand behind the yellow line while the fan is running.",
      "recording": "set-42-51",
      "qs": [
       {
        "p": "What product is being tested?",
        "e": "Test umbrellas chỉ sản phẩm cần kiểm tra. Quạt là công cụ tạo gió.",
        "a": "Umbrellas",
        "o": [
         "Electric fans",
         "Window frames",
         "Umbrellas",
         "Protective clothing"
        ]
       },
       {
        "p": "What does the fan test measure?",
        "e": "Stands up to wind là chịu được gió. Việc đóng mở nhiều lần thuộc phép thử máy khác.",
        "a": "Resistance to wind",
        "o": [
         "Energy use",
         "Resistance to wind",
         "Noise levels",
         "Opening speed"
        ]
       },
       {
        "p": "What must visitors do during the demonstration?",
        "e": "Behind the yellow line xác định vị trí an toàn của khách khi quạt chạy.",
        "a": "Stay behind a marked line",
        "o": [
         "Close the doors",
         "Wear gloves",
         "Stay behind a marked line",
         "Turn off their phones"
        ]
       }
      ],
      "start": 91
     },
     {
      "part": 4,
      "body": "",
      "audio": "Thank you for calling Orchard Hill Pharmacy. To reduce waiting times, we now offer numbered pickup slots for repeat prescriptions. You can choose a slot through our website after receiving a message that your order is ready. If you are collecting medicine for another person, bring their reference number and your own photo identification. For questions about a new prescription, stay on the line for a pharmacist.",
      "recording": "set-42-52",
      "qs": [
       {
        "p": "What is the purpose of the new system?",
        "e": "Reduce waiting times là giảm thời gian xếp hàng, không phải kéo dài giờ mở cửa.",
        "a": "To shorten queues",
        "o": [
         "To promote a new drug",
         "To recruit staff",
         "To shorten queues",
         "To extend business hours"
        ]
       },
       {
        "p": "When can a customer select a pickup time?",
        "e": "After receiving a message là sau khi có xác nhận thuốc đã sẵn sàng.",
        "a": "After a notification arrives",
        "o": [
         "After a notification arrives",
         "Only on weekends",
         "During a staff meeting",
         "Before placing an order"
        ]
       },
       {
        "p": "What should callers with new prescription questions do?",
        "e": "Stay on the line tương đương giữ máy chờ dược sĩ. Trang web dành cho đặt giờ nhận đơn cấp lại.",
        "a": "Remain on the line",
        "o": [
         "Remain on the line",
         "Send a photograph",
         "Request a new number",
         "Visit the website"
        ]
       }
      ],
      "start": 94
     },
     {
      "part": 4,
      "body": "",
      "audio": "Before we finish today's design meeting, I'd like to thank the volunteers who tested our new hiking guide. They found that the pale grey symbols were hard to see in direct sunlight. We've replaced them with dark blue ones. The map itself remains unchanged, but the printer needs two extra days to produce waterproof copies. I'll send everyone a digital proof tonight. Please check the spelling of the village names by tomorrow afternoon.",
      "recording": "set-42-53",
      "qs": [
       {
        "p": "What issue did volunteers identify?",
        "e": "Hard to see in direct sunlight nói ký hiệu khó nhìn dưới nắng, không nói thiếu tên làng.",
        "a": "Poor visibility of symbols",
        "o": [
         "Poor visibility of symbols",
         "Missing village names",
         "A damaged printer",
         "An incorrect trail length"
        ]
       },
       {
        "p": "Why does production require more time?",
        "e": "Two extra days to produce waterproof copies là thời gian thêm để làm bản chống nước. Bản đồ giữ nguyên.",
        "a": "Waterproof copies are needed",
        "o": [
         "A map must be redrawn",
         "The guide needs translation",
         "Volunteers are unavailable",
         "Waterproof copies are needed"
        ]
       },
       {
        "p": "What are listeners asked to verify?",
        "e": "Check the spelling of the village names nghĩa là kiểm tra cách viết địa danh trước chiều mai.",
        "a": "The spelling of place names",
        "o": [
         "The project budget",
         "The spelling of place names",
         "The number of volunteers",
         "The printer's address"
        ]
       }
      ],
      "start": 97
     }
    ],
    "n": 100
   },
   {
    "name": "Reading",
    "min": 75,
    "blocks": [
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The bakery will reopen once the new ovens have been ___.",
        "e": "Tiệm bánh sẽ mở lại sau khi lắp xong lò mới. Have been cần phân từ installed vì lò là vật được lắp, không tự thực hiện hành động.",
        "a": "installed",
        "o": [
         "installing",
         "install",
         "installation",
         "installed"
        ]
       }
      ],
      "start": 0
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Guests may collect ___ badges at the welcome desk.",
        "e": "Khách lấy thẻ của mình ở bàn đón tiếp. Trước danh từ badges cần tính từ sở hữu their. Theirs chỉ đứng độc lập.",
        "a": "their",
        "o": [
         "theirs",
         "they",
         "their",
         "them"
        ]
       }
      ],
      "start": 1
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Please keep the emergency exit clear ___ all times.",
        "e": "Luôn giữ lối thoát hiểm thông thoáng. At all times là cụm cố định chỉ mọi thời điểm, khác in time là kịp lúc.",
        "a": "at",
        "o": [
         "at",
         "in",
         "by",
         "to"
        ]
       }
      ],
      "start": 2
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The supplier offered a ___ lower price for orders over fifty units.",
        "e": "Giá thấp hơn một chút khi đặt trên 50 sản phẩm. Trạng từ slightly bổ nghĩa cho tính từ so sánh lower.",
        "a": "slightly",
        "o": [
         "slightly",
         "slight",
         "slightness",
         "slights"
        ]
       }
      ],
      "start": 3
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Neither the electrician nor the painters ___ available this afternoon.",
        "e": "Cả thợ điện lẫn nhóm thợ sơn đều không rảnh chiều nay. Với neither…nor, động từ hòa hợp với painters số nhiều đứng gần nhất.",
        "a": "are",
        "o": [
         "is",
         "be",
         "was",
         "are"
        ]
       }
      ],
      "start": 4
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Submit your mileage claim ___ ten days of returning from a trip.",
        "e": "Nộp yêu cầu thanh toán trong vòng mười ngày kể từ khi về. Within nêu hạn tối đa, throughout lại nhấn mạnh suốt khoảng đó.",
        "a": "within",
        "o": [
         "while",
         "amid",
         "within",
         "throughout"
        ]
       }
      ],
      "start": 5
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "A technician will inspect the device before ___ it to you.",
        "e": "Kỹ thuật viên kiểm tra thiết bị trước khi trả cho bạn. Before không có chủ ngữ mới nên dùng V-ing để rút gọn.",
        "a": "returning",
        "o": [
         "returned",
         "returns",
         "returning",
         "return"
        ]
       }
      ],
      "start": 6
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The new app allows passengers ___ their seats after booking.",
        "e": "Ứng dụng cho phép hành khách đổi ghế sau khi đặt. Allow + người + to V khác với allow + V-ing khi không có tân ngữ chỉ người.",
        "a": "to change",
        "o": [
         "changed",
         "changing",
         "to change",
         "change"
        ]
       }
      ],
      "start": 7
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Sales in the eastern region exceeded our original ___.",
        "e": "Doanh số miền đông vượt dự báo ban đầu. Our original cần danh từ forecast làm tân ngữ hoàn chỉnh, forecaster là người dự báo, foresee là động từ, foreseeable là tính từ.",
        "a": "forecast",
        "o": [
         "forecaster",
         "forecast",
         "foreseeable",
         "foresee"
        ]
       }
      ],
      "start": 8
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The conference room can accommodate up to sixty people ___ the tables are removed.",
        "e": "Phòng chứa tối đa 60 người với điều kiện dọn bàn. Provided that mở mệnh đề điều kiện, unless đảo ngược điều kiện, hai giới từ không đứng trước mệnh đề này.",
        "a": "provided that",
        "o": [
         "because of",
         "unless",
         "provided that",
         "despite"
        ]
       }
      ],
      "start": 9
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "It was Ms. Okafor ___ suggested extending the trial period.",
        "e": "Chính bà Okafor đề nghị kéo dài giai đoạn thử. Câu chẻ nhấn mạnh người làm chủ ngữ nên dùng who, không dùng whom hay whose.",
        "a": "who",
        "o": [
         "who",
         "whom",
         "which",
         "whose"
        ]
       }
      ],
      "start": 10
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Our legal team is reviewing the contract and will respond ___.",
        "e": "Nhóm pháp lý sẽ sớm phản hồi. Shortly là trạng từ thời gian, không dùng động từ shorten hay danh từ shortage.",
        "a": "shortly",
        "o": [
         "shortly",
         "short",
         "shortage",
         "shorten"
        ]
       }
      ],
      "start": 11
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "All gallery tickets are valid ___ the date printed on them only.",
        "e": "Vé chỉ có hiệu lực vào ngày ghi trên vé. Dùng on trước ngày cụ thể, between cần hai mốc.",
        "a": "on",
        "o": [
         "under",
         "along",
         "on",
         "between"
        ]
       }
      ],
      "start": 12
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The station café has served commuters ___ it opened in 1987.",
        "e": "Quán phục vụ khách từ lúc mở năm 1987 đến nay. Hiện tại hoàn thành đi với since và mốc quá khứ, during cần danh từ.",
        "a": "since",
        "o": [
         "since",
         "until",
         "during",
         "despite"
        ]
       }
      ],
      "start": 13
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Employees are encouraged to make ___ of the bicycle storage area.",
        "e": "Nhân viên được khuyến khích sử dụng nơi để xe đạp. Make use of là tận dụng, các danh từ khác không tạo cụm cùng nghĩa.",
        "a": "use",
        "o": [
         "place",
         "charge",
         "use",
         "part"
        ]
       }
      ],
      "start": 14
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Each of the shortlisted candidates ___ a separate interview yesterday.",
        "e": "Mỗi ứng viên đã dự phỏng vấn riêng hôm qua. Yesterday xác định quá khứ đã kết thúc nên dùng attended, loại hiện tại hoàn thành.",
        "a": "attended",
        "o": [
         "has attended",
         "attending",
         "attend",
         "attended"
        ]
       }
      ],
      "start": 15
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The grant covers equipment costs but ___ travel expenses.",
        "e": "Trợ cấp chi trả thiết bị nhưng loại trừ chi phí đi lại. Sau but cần động từ chia cùng chủ ngữ số ít như covers.",
        "a": "excludes",
        "o": [
         "exclusive",
         "exclusion",
         "excludes",
         "exclusively"
        ]
       }
      ],
      "start": 16
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The editor checked the figures twice to ensure their ___.",
        "e": "Biên tập viên kiểm tra số liệu hai lần để bảo đảm độ chính xác. Sau their cần danh từ accuracy chỉ phẩm chất không đếm được.",
        "a": "accuracy",
        "o": [
         "accurately",
         "accurate",
         "inaccurate",
         "accuracy"
        ]
       }
      ],
      "start": 17
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Parking is free for visitors ___ vehicles display a permit.",
        "e": "Khách có xe trưng giấy phép được đỗ miễn phí. Quan hệ sở hữu giữa visitors và vehicles đòi hỏi whose.",
        "a": "whose",
        "o": [
         "whose",
         "which",
         "where",
         "who"
        ]
       }
      ],
      "start": 18
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The auditorium is ___ than the hall we used last year.",
        "e": "Khán phòng rộng hơn hội trường năm ngoái. Than báo hiệu so sánh hơn của tính từ dài, dùng more spacious.",
        "a": "more spacious",
        "o": [
         "more spacious",
         "most spacious",
         "spacious",
         "spaciously"
        ]
       }
      ],
      "start": 19
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Please direct any questions ___ the refund policy to our accounts team.",
        "e": "Hãy gửi thắc mắc liên quan đến hoàn tiền cho kế toán. Regarding là giới từ nghĩa là về, còn regards cần cấu trúc as regards hoặc with regard to.",
        "a": "regarding",
        "o": [
         "regard",
         "regarded",
         "regarding",
         "regards"
        ]
       }
      ],
      "start": 20
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The museum acquired a collection of ___ painted tiles.",
        "e": "Bảo tàng mua bộ gạch được vẽ đẹp mắt. Beautifully mô tả cách vẽ và bổ nghĩa cho painted chứ không bổ nghĩa trực tiếp cho tiles.",
        "a": "beautifully",
        "o": [
         "beautifully",
         "beautiful",
         "beauty",
         "beautify"
        ]
       }
      ],
      "start": 21
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "We will notify you as soon as your replacement card ___.",
        "e": "Chúng tôi sẽ báo ngay khi thẻ thay thế đến. Mệnh đề thời gian dùng hiện tại đơn cho tương lai, card số ít đi với arrives.",
        "a": "arrives",
        "o": [
         "arriving",
         "arrives",
         "will arrive",
         "arrive"
        ]
       }
      ],
      "start": 22
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The director asked for a written ___ of the safety incident.",
        "e": "Giám đốc yêu cầu bản tường trình sự cố. A written account of là bản mô tả bằng văn bản. Accounting for không ghép thêm of.",
        "a": "account",
        "o": [
         "accounted",
         "account",
         "accountable",
         "accounting for"
        ]
       }
      ],
      "start": 23
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "By the time the audience arrived, the crew ___ all the microphones.",
        "e": "Trước lúc khán giả đến, ê kíp đã thử hết micro. Hai mốc quá khứ, hành động hoàn tất trước dùng had tested.",
        "a": "had tested",
        "o": [
         "tests",
         "is testing",
         "will test",
         "had tested"
        ]
       }
      ],
      "start": 24
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Customers can pay ___ by card or by bank transfer.",
        "e": "Khách có thể thanh toán bằng thẻ hoặc chuyển khoản. Cặp either…or đưa ra hai lựa chọn, both cần and và neither cần nor.",
        "a": "either",
        "o": [
         "every",
         "neither",
         "either",
         "both"
        ]
       }
      ],
      "start": 25
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "A shortage of drivers led ___ several cancellations.",
        "e": "Thiếu tài xế dẫn tới nhiều chuyến bị hủy. Lead to đi với kết quả, khác result in dù nghĩa gần nhau.",
        "a": "to",
        "o": [
         "at",
         "in",
         "by",
         "to"
        ]
       }
      ],
      "start": 26
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "Only staff with valid identification may ___ the restricted area.",
        "e": "Chỉ nhân viên có giấy tờ hợp lệ được vào khu hạn chế. Sau may dùng động từ nguyên mẫu enter, nhận trực tiếp tân ngữ.",
        "a": "enter",
        "o": [
         "entrance",
         "entering",
         "entered",
         "enter"
        ]
       }
      ],
      "start": 27
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "The board postponed ___ a new chair until July.",
        "e": "Hội đồng hoãn bầu chủ tịch mới tới tháng Bảy. Postpone đi với danh động từ, không dùng to V.",
        "a": "electing",
        "o": [
         "elected",
         "elect",
         "electing",
         "to elect"
        ]
       }
      ],
      "start": 28
     },
     {
      "part": 5,
      "audio": "",
      "body": "",
      "qs": [
       {
        "p": "You can borrow a tablet here ___ you leave it at reception before closing.",
        "e": "Bạn có thể mượn máy với điều kiện trả tại lễ tân trước giờ đóng cửa. As long as dẫn mệnh đề điều kiện, không phải nguyên nhân hay nhượng bộ.",
        "a": "as long as",
        "o": [
         "rather than",
         "as long as",
         "in spite of",
         "owing to"
        ]
       }
      ],
      "start": 29
     },
     {
      "part": 6,
      "body": "Subject: Friday tasting\nOur new branch opens next month. Before we settle on a breakfast menu, we would like to (131) ___ your opinion. On Friday, staff can try three dishes in the test kitchen. Each dish will be served in a small (132) ___ so that everyone can taste all three. (133) ___ . Please use the code on your invitation to access it. Responses received after noon on Monday will not be (134) ___ in the final tally.",
      "audio": "",
      "qs": [
       {
        "p": "Choose the best option for blank (131).",
        "e": "Would like to cần nguyên mẫu seek. Seek your opinion là xin ý kiến về thực đơn.",
        "a": "seek",
        "o": [
         "seek",
         "seeking",
         "sought",
         "seeks"
        ]
       },
       {
        "p": "Choose the best option for blank (132).",
        "e": "A small portion là khẩu phần nhỏ để thử đủ ba món. Position chỉ vị trí chứ không phải lượng thức ăn.",
        "a": "portion",
        "o": [
         "stage",
         "position",
         "region",
         "portion"
        ]
       },
       {
        "p": "Choose the best option for blank (133).",
        "e": "Access it bằng mã mời cần một đối tượng truy cập được như khảo sát trực tuyến. Hai ý chốt thực đơn và khỏi phản hồi trái mục đích.",
        "a": "A short survey will be available online.",
        "o": [
         "No feedback is needed.",
         "The chef has already chosen a menu.",
         "A short survey will be available online.",
         "The branch has closed permanently."
        ]
       },
       {
        "p": "Choose the best option for blank (134).",
        "e": "Phản hồi muộn không được tính vào kết quả. Will not be + phân từ included tạo bị động.",
        "a": "included",
        "o": [
         "including",
         "included",
         "include",
         "inclusive"
        ]
       }
      ],
      "start": 30
     },
     {
      "part": 6,
      "body": "To all tenants\nA contractor will replace the lobby floor on Monday. During the work, please enter the building (135) ___ the west gate. The contractor expects the new surface to dry (136) ___ Tuesday morning. (137) ___ . We will send a message if the reopening has to be postponed. Thank you for your (138) ___ while these improvements are made.",
      "audio": "",
      "qs": [
       {
        "p": "Choose the best option for blank (135).",
        "e": "Đi vào tòa nhà qua cổng tây dùng through để chỉ đi xuyên qua lối vào.",
        "a": "through",
        "o": [
         "among",
         "below",
         "through",
         "onto"
        ]
       },
       {
        "p": "Choose the best option for blank (136).",
        "e": "By Tuesday morning là chậm nhất sáng thứ Ba, phù hợp dự kiến hoàn thành trong tương lai. Since chỉ điểm bắt đầu.",
        "a": "by",
        "o": [
         "among",
         "inside",
         "since",
         "by"
        ]
       },
       {
        "p": "Choose the best option for blank (137).",
        "e": "Khả năng trời ẩm làm khô chậm giải thích câu sau về hoãn mở cửa. Các câu khác không nối với dự báo khô sàn.",
        "a": "However, damp weather could delay the process.",
        "o": [
         "However, damp weather could delay the process.",
         "Our lease expired in June.",
         "No one uses the west gate.",
         "The tiles were removed last year."
        ]
       },
       {
        "p": "Choose the best option for blank (138).",
        "e": "Thank you for your patience là cảm ơn sự kiên nhẫn khi thi công. Patients là các bệnh nhân.",
        "a": "patience",
        "o": [
         "patiently",
         "patience",
         "patients",
         "patient"
        ]
       }
      ],
      "start": 34
     },
     {
      "part": 6,
      "body": "Dear Mr. Reed,\nWe have received the violin you sent for (139) ___ . Our specialist found a loose seam but no damage to the wood. She can (140) ___ the seam without replacing any parts. The repair will cost forty pounds, including return postage. (141) ___ . Once you have approved this estimate, we will begin work (142) ___ .",
      "audio": "",
      "qs": [
       {
        "p": "Choose the best option for blank (139).",
        "e": "Send for inspection là gửi để kiểm tra. Sau for cần danh từ chỉ dịch vụ, inspector chỉ người, không phải dịch vụ.",
        "a": "inspection",
        "o": [
         "inspect",
         "inspector",
         "inspected",
         "inspection"
        ]
       },
       {
        "p": "Choose the best option for blank (140).",
        "e": "Seal a seam là dán kín mối ghép lỏng. Sail là đi thuyền, sell là bán và seat là xếp chỗ.",
        "a": "seal",
        "o": [
         "seal",
         "seat",
         "sail",
         "sell"
        ]
       },
       {
        "p": "Choose the best option for blank (141).",
        "e": "Once you have approved cho biết đang chờ xác nhận giá. Không thể đã hoàn trả đàn hoặc vứt bỏ gỗ khi chưa sửa.",
        "a": "Please reply to confirm that the price is acceptable.",
        "o": [
         "The shop sells only guitars.",
         "We have discarded the wood.",
         "Please reply to confirm that the price is acceptable.",
         "Your instrument was returned yesterday."
        ]
       },
       {
        "p": "Choose the best option for blank (142).",
        "e": "Begin work immediately là bắt tay vào làm ngay. Cần trạng từ chỉ thời gian sau cụm động từ.",
        "a": "immediately",
        "o": [
         "immediateness",
         "immediately",
         "immediacy",
         "immediate"
        ]
       }
      ],
      "start": 38
     },
     {
      "part": 6,
      "body": "Garden Club Bulletin\nMembership has doubled over the past year. To (143) ___ room for new members, we have rented a second greenhouse. It is located behind the library, (144) ___ the old tennis court used to be. The greenhouse will be reserved for young plants. (145) ___ . Moving them outdoors too soon could expose them to frost. Members interested in watering duties should contact Jo (146) ___ Friday at the latest.",
      "audio": "",
      "qs": [
       {
        "p": "Choose the best option for blank (143).",
        "e": "Make room for nghĩa là tạo thêm chỗ cho người mới. Room ở đây là không gian chứ không phải một căn phòng.",
        "a": "make",
        "o": [
         "build",
         "do",
         "raise",
         "make"
        ]
       },
       {
        "p": "Choose the best option for blank (144).",
        "e": "Where thay cho địa điểm sân quần vợt từng tọa lạc. Mệnh đề sau đã có chủ ngữ the old tennis court.",
        "a": "where",
        "o": [
         "what",
         "where",
         "which",
         "whose"
        ]
       },
       {
        "p": "Choose the best option for blank (145).",
        "e": "They và them cùng chỉ cây non. Giữ cây trong nhà đến khi ấm hợp với nguy cơ sương giá ở câu kế tiếp.",
        "a": "They will stay inside until the nights are warmer.",
        "o": [
         "The library lends gardening books.",
         "The tennis team has won a cup.",
         "All plants were sold yesterday.",
         "They will stay inside until the nights are warmer."
        ]
       },
       {
        "p": "Choose the best option for blank (146).",
        "e": "At the latest củng cố hạn cuối là thứ Sáu. By Friday là muộn nhất vào ngày đó.",
        "a": "by",
        "o": [
         "since",
         "by",
         "among",
         "throughout"
        ]
       }
      ],
      "start": 42
     },
     {
      "part": 7,
      "body": "Notice to readers • South Quay Library\nOur book return slot will be sealed on 3 April while the entrance is repainted. Please take items to the information desk in the adjacent town hall between nine and four. Anything due that day may also be returned on 4 April without a fine.",
      "audio": "",
      "qs": [
       {
        "p": "Why will the return slot be unavailable?",
        "e": "While the entrance is repainted nêu lý do niêm phong khe trả sách. Không có thông tin về lễ hay họp nhân viên.",
        "a": "Painting work",
        "o": [
         "A book sale",
         "A public holiday",
         "A staff meeting",
         "Painting work"
        ]
       },
       {
        "p": "What is offered to a reader with a book due on April 3?",
        "e": "Có thể trả ngày 4 mà không bị phạt, tức được thêm một ngày. Bàn tiếp nhận chỉ là địa điểm thay thế.",
        "a": "A one-day extension",
        "o": [
         "A discount on purchases",
         "Free home delivery",
         "A one-day extension",
         "A new library card"
        ]
       }
      ],
      "start": 46
     },
     {
      "part": 7,
      "body": "From: Jules • To: Mei\nI have checked the proofs of your cookbook. The index still lists the almond soup on page 63, but inserting the new photographs moved it forward two pages to 65. Could you check the other soup entries before I send the files to the printer tonight?",
      "audio": "",
      "qs": [
       {
        "p": "What has caused the page numbers to change?",
        "e": "Inserting the new photographs làm món súp chuyển từ trang 63 sang 65. Máy in chưa nhận tệp.",
        "a": "The addition of pictures",
        "o": [
         "A printer error",
         "A missing index",
         "A shorter recipe",
         "The addition of pictures"
        ]
       },
       {
        "p": "What is Mei asked to do?",
        "e": "Check the other soup entries là rà số trang các món súp còn lại trong chỉ mục.",
        "a": "Verify other references",
        "o": [
         "Verify other references",
         "Take new photographs",
         "Prepare a meal",
         "Contact a supplier"
        ]
       }
      ],
      "start": 48
     },
     {
      "part": 7,
      "body": "Hearth Studio • Weekend offer\nBuy any pair of ceramic planters and receive a matching tray at half price. The offer applies to purchases made in our shop only. Orders through our website qualify instead for complimentary delivery within the city.",
      "audio": "",
      "qs": [
       {
        "p": "What is discounted in the shop?",
        "e": "At half price bổ nghĩa cho matching tray. Hai chậu là điều kiện mua chứ không phải hàng giảm giá.",
        "a": "A tray",
        "o": [
         "A tray",
         "A pair of pots",
         "All plants",
         "A delivery fee"
        ]
       },
       {
        "p": "What advantage is available online?",
        "e": "Complimentary delivery within the city là miễn phí giao nội thành cho đơn trực tuyến.",
        "a": "Free local shipping",
        "o": [
         "Free local shipping",
         "Free planting advice",
         "A longer warranty",
         "An extra tray"
        ]
       }
      ],
      "start": 50
     },
     {
      "part": 7,
      "body": "Staff chat • Monday\n09:12 Eva: Did anyone reserve a projector for the grant presentation?\n09:14 Liam: I did, but the battery in the remote is dead.\n09:16 Eva: The shop downstairs doesn't open until ten.\n09:17 Liam: No problem. The arrows on my keyboard work just as well.\n09:18 Eva: Great. I'll set up the chairs before the guests arrive at nine forty.",
      "audio": "",
      "qs": [
       {
        "p": "What event is being prepared?",
        "e": "Eva nói rõ grant presentation là buổi trình bày về khoản tài trợ.",
        "a": "A presentation",
        "o": [
         "A job interview",
         "A repair class",
         "A concert",
         "A presentation"
        ]
       },
       {
        "p": "What does Liam mean by “No problem”?",
        "e": "Keyboard arrows thay chức năng điều khiển slide của remote hết pin nên không cần chờ cửa hàng.",
        "a": "He has another way to control slides",
        "o": [
         "He cancelled a booking",
         "He bought a new projector",
         "The shop is already open",
         "He has another way to control slides"
        ]
       },
       {
        "p": "What will Eva do next?",
        "e": "I'll set up the chairs chỉ nhiệm vụ của Eva trước khi khách đến.",
        "a": "Arrange seating",
        "o": [
         "Arrange seating",
         "Buy a laptop",
         "Replace batteries",
         "Check the keyboard"
        ]
       }
      ],
      "start": 52
     },
     {
      "part": 7,
      "body": "Oak Lane Cycling • Repair receipt 604\nCustomer: D. Walsh. Front brake cable replaced, $18. Chain cleaned, $9. Labour, $25. Loyalty credit applied, $10. Balance paid by card, $42.\nPlease return for a free cable adjustment within fourteen days. This service is available without an appointment on weekday mornings only.",
      "audio": "",
      "qs": [
       {
        "p": "What part was replaced?",
        "e": "Replaced chỉ dây phanh trước. Chain chỉ được làm sạch, không thay mới.",
        "a": "A brake cable",
        "o": [
         "A chain",
         "A tyre",
         "A seat",
         "A brake cable"
        ]
       },
       {
        "p": "How much was saved by being a regular customer?",
        "e": "Loyalty credit là khoản giảm 10 đô. Ba mục phí cộng 52 đô, trừ 10 còn 42.",
        "a": "Ten dollars",
        "o": [
         "Nine dollars",
         "Twenty-five dollars",
         "Eighteen dollars",
         "Ten dollars"
        ]
       },
       {
        "p": "When can Mr. Walsh obtain an adjustment without booking?",
        "e": "Weekday mornings only giới hạn cả ngày lẫn buổi. Miễn phí trong 14 ngày không có nghĩa đến lúc nào cũng được.",
        "a": "On a weekday morning",
        "o": [
         "On Sunday evening",
         "On a weekday morning",
         "Every evening",
         "On Saturday afternoon"
        ]
       }
      ],
      "start": 55
     },
     {
      "part": 7,
      "body": "Position available • Field assistant\nThe county orchard is seeking a temporary assistant from May through August. Duties include labelling fruit samples and entering weights in a spreadsheet. Candidates must be able to cycle between plots. We provide bicycles and training in sample handling. Please send a brief letter to Dr. Rae, quoting reference FA8. No résumé is required at this stage.",
      "audio": "",
      "qs": [
       {
        "p": "How long is the initial employment period?",
        "e": "May through August tính cả tháng 5, 6, 7 và 8, tổng cộng bốn tháng.",
        "a": "Four months",
        "o": [
         "One year",
         "Four months",
         "Six months",
         "Two weeks"
        ]
       },
       {
        "p": "What must applicants already be able to do?",
        "e": "Must be able to cycle là năng lực có sẵn. Xe và đào tạo xử lý mẫu do nơi làm việc cung cấp.",
        "a": "Ride a bicycle",
        "o": [
         "Identify rare fruit",
         "Operate a tractor",
         "Repair scales",
         "Ride a bicycle"
        ]
       },
       {
        "p": "What should applicants include in their letter?",
        "e": "Quoting reference FA8 yêu cầu ghi mã công việc. Không cần hồ sơ đầy đủ ở bước này.",
        "a": "A reference code",
        "o": [
         "A salary history",
         "A photograph",
         "A full résumé",
         "A reference code"
        ]
       }
      ],
      "start": 58
     },
     {
      "part": 7,
      "body": "Customer review • 17 October\nI booked a desk at Loft Works because my usual office was being rewired. The roof terrace looked lovely online, but a shower kept me indoors. The staff moved me away from a noisy printer without any fuss. I had planned to leave at lunch, yet the comfortable chair convinced me to stay all day. A few more power outlets would make the space ideal.",
      "audio": "",
      "qs": [
       {
        "p": "Why did the reviewer use Loft Works?",
        "e": "Rewired nghĩa là thay hệ thống dây điện ở văn phòng thường dùng. Đây là giải pháp tạm thời.",
        "a": "Electrical work at another location",
        "o": [
         "An outdoor celebration",
         "Electrical work at another location",
         "A permanent job transfer",
         "A training session"
        ]
       },
       {
        "p": "What did the staff do?",
        "e": "Moved me away from a noisy printer là bố trí chỗ khác. Ghế thoải mái khiến khách ở lâu hơn.",
        "a": "Provided another desk",
        "o": [
         "Provided another desk",
         "Installed a socket",
         "Stopped the rain",
         "Replaced a chair"
        ]
       },
       {
        "p": "What improvement is suggested?",
        "e": "Power outlets đồng nghĩa electrical sockets. Sân thượng chỉ không dùng được vì mưa.",
        "a": "More electrical sockets",
        "o": [
         "A larger terrace",
         "Earlier lunch service",
         "New chairs",
         "More electrical sockets"
        ]
       }
      ],
      "start": 61
     },
     {
      "part": 7,
      "body": "Memo • To all branch managers\nBeginning 1 September, monthly inventory reports must be uploaded by the third working day of the following month. The old procedure allowed five working days. To help you meet the revised deadline, head office has eliminated the section on damaged packaging. Continue to record damaged products, however, using the new remarks column.",
      "audio": "",
      "qs": [
       {
        "p": "Why was this memo issued?",
        "e": "Memo nêu hạn và nội dung mới của báo cáo tồn kho, không ra lệnh thu hồi hàng.",
        "a": "To explain reporting changes",
        "o": [
         "To request packaging designs",
         "To close a branch",
         "To explain reporting changes",
         "To announce a recall"
        ]
       },
       {
        "p": "How much earlier is the new deadline?",
        "e": "Hạn cũ ngày làm việc thứ năm, hạn mới ngày thứ ba, chênh hai ngày làm việc.",
        "a": "Two working days",
        "o": [
         "Five working days",
         "Two working days",
         "Three calendar days",
         "One month"
        ]
       },
       {
        "p": "Where should faulty goods be noted?",
        "e": "Damaged products vẫn ghi ở remarks. Chỉ mục damaged packaging bị bỏ.",
        "a": "In the remarks column",
        "o": [
         "On a delivery label",
         "In the remarks column",
         "On the outside of a package",
         "In a separate email"
        ]
       }
      ],
      "start": 64
     },
     {
      "part": 7,
      "body": "Old Mill Community Kitchen • Volunteer orientation\nTuesday, Room 8. 8:30 Welcome. 9:00 Food hygiene with R. Grant. 10:15 Break. 10:30 Equipment demonstration. Noon Lunch.\nAnyone holding a current food hygiene certificate may skip the nine o'clock session. Please show proof at check-in. The equipment demonstration is mandatory even for returning volunteers because we installed new ovens last week. Lunch is provided; bring your own drinking cup.",
      "audio": "",
      "qs": [
       {
        "p": "Who is the notice intended for?",
        "e": "Volunteer orientation là buổi hướng dẫn tình nguyện viên, không phải buổi bán thiết bị.",
        "a": "Kitchen volunteers",
        "o": [
         "Equipment sales agents",
         "Building inspectors",
         "Kitchen volunteers",
         "Restaurant customers"
        ]
       },
       {
        "p": "Who may miss the session led by R. Grant?",
        "e": "Current certificate là chứng nhận còn hiệu lực và phải xuất trình. Chỉ từng làm việc ở đây chưa đủ.",
        "a": "People with valid certification",
        "o": [
         "First-time visitors",
         "Anyone bringing a cup",
         "People with valid certification",
         "All returning volunteers"
        ]
       },
       {
        "p": "Why must everyone attend at 10:30?",
        "e": "New ovens giải thích vì sao cả người cũ cần dự buổi hướng dẫn thiết bị.",
        "a": "Some appliances are unfamiliar",
        "o": [
         "Certificates expire then",
         "Rooms have been reassigned",
         "Some appliances are unfamiliar",
         "Lunch orders are taken then"
        ]
       },
       {
        "p": "What should attendees supply?",
        "e": "Bring your own drinking cup yêu cầu tự mang cốc, còn bữa trưa được cung cấp.",
        "a": "A cup",
        "o": [
         "An oven manual",
         "A cup",
         "A meal",
         "A name tag"
        ]
       }
      ],
      "start": 67
     },
     {
      "part": 7,
      "body": "Local business news • Harbor Press\nWhen a burst water main closed the footpath outside her stationery shop in March, owner Rita Hall expected sales to drop. Instead she arranged a temporary pickup counter inside a neighbouring florist's. Customers waiting for bouquets began browsing her greeting cards. By May, card sales had risen by a third compared with February, even though sales of notebooks remained flat.\nThe footpath reopened last week, but Hall has decided to leave a small card display at the florist's. In exchange, her shop will take orders for flowers on Sundays, when the florist is closed. Hall says neither business plans to merge.",
      "audio": "",
      "qs": [
       {
        "p": "What led Hall to set up a temporary counter?",
        "e": "Burst water main làm đóng lối đi, buộc cửa hàng tìm điểm nhận hàng khác.",
        "a": "A damaged water main",
        "o": [
         "A damaged water main",
         "A rent increase",
         "A new competitor",
         "A shortage of employees"
        ]
       },
       {
        "p": "Which product gained sales?",
        "e": "Card sales tăng một phần ba so với tháng Hai. Remained flat cho biết doanh số sổ tay không đổi.",
        "a": "Greeting cards",
        "o": [
         "Office chairs",
         "Writing desks",
         "Notebooks",
         "Greeting cards"
        ]
       },
       {
        "p": "What does “flat” most nearly mean?",
        "e": "Trong ngữ cảnh sales, flat là không tăng giảm, không phải bề mặt nhẵn.",
        "a": "Unchanged",
        "o": [
         "Smooth",
         "Hidden",
         "Unchanged",
         "Discounted"
        ]
       },
       {
        "p": "What will customers be able to do on Sundays?",
        "e": "In exchange nêu thỏa thuận nhận đơn hoa tại tiệm văn phòng phẩm khi tiệm hoa đóng cửa. Hai bên không sáp nhập.",
        "a": "Place flower orders at the stationery shop",
        "o": [
         "Meet the new joint owner",
         "Place flower orders at the stationery shop",
         "Collect free bouquets",
         "Visit the florist as usual"
        ]
       }
      ],
      "start": 71
     },
     {
      "part": 7,
      "body": "DOCUMENT 1 • City Print quotation\nPosters, full colour. Standard paper: $4 each. Weatherproof paper: $7 each. Orders of 25 or more posters receive a $15 reduction on the whole order. Collection is free. Local delivery costs $8 per order. Files received by noon can be printed the following working day.\nDOCUMENT 2 • Email from Rina to City Print, Monday 10 a.m.\nAttached is the final design for the riverside concert. Please print 30 copies on the paper suitable for outdoor use. I will pick them up myself as soon as they are ready. The poster should show the revised start time of 7:30, not the 7:00 shown on our website. Please call me if you notice any discrepancy.",
      "audio": "",
      "qs": [
       {
        "p": "What is the purpose of the quotation?",
        "e": "Bảng liệt kê đơn giá in, giảm giá và phí giao. Buổi hòa nhạc chỉ có trong email đặt hàng.",
        "a": "To describe printing rates",
        "o": [
         "To announce a concert",
         "To advertise a design vacancy",
         "To sell equipment",
         "To describe printing rates"
        ]
       },
       {
        "p": "Which material will Rina most likely choose?",
        "e": "Outdoor use trong email tương ứng giấy chịu thời tiết ở bảng giá.",
        "a": "Weatherproof paper",
        "o": [
         "Cardboard",
         "Standard paper",
         "Fabric",
         "Weatherproof paper"
        ]
       },
       {
        "p": "How much should Rina pay altogether?",
        "e": "Ba mươi bản chịu thời tiết giá 7 đô là 210, giảm 15 vì đủ 25 bản. Tự nhận nên không cộng 8 đô.",
        "a": "$195",
        "o": [
         "$210",
         "$203",
         "$120",
         "$195"
        ]
       },
       {
        "p": "When can the order first be ready, assuming a normal workweek?",
        "e": "Tệp gửi 10 giờ sáng thứ Hai trước hạn trưa nên có thể in vào ngày làm việc kế tiếp là thứ Ba.",
        "a": "Tuesday",
        "o": [
         "Tuesday",
         "Wednesday",
         "Monday",
         "Friday"
        ]
       },
       {
        "p": "What is outdated on the website?",
        "e": "Website còn ghi 7 giờ, trong khi revised start time là 7 giờ 30.",
        "a": "The starting time",
        "o": [
         "The venue",
         "The ticket price",
         "The artist's name",
         "The starting time"
        ]
       }
      ],
      "start": 75
     },
     {
      "part": 7,
      "body": "DOCUMENT 1 • Notice from Wye Rail\nOn 6 June only, the 8:10 train from Elm to Port will terminate at Lake. Replacement buses leave Lake at 8:50 and 9:20 and take 35 minutes to reach Port. Existing train tickets are accepted. Bicycles cannot be carried on these buses. The 7:10 train will run directly to Port as usual, arriving at 8:05.\nDOCUMENT 2 • Message from Tom, 5 June\nNadia, I need to bring my bicycle to our cycle safety demonstration in Port tomorrow. I had planned to catch the 8:10 at Elm. After reading the notice I will leave an hour earlier. Could you meet me at Port station fifteen minutes after I arrive? I'll have the helmets, so just bring the registration sheets.",
      "audio": "",
      "qs": [
       {
        "p": "Where will the 8:10 train stop running on June 6?",
        "e": "Terminate at Lake nghĩa là tàu kết thúc hành trình tại Lake, chưa đến Port.",
        "a": "Lake",
        "o": [
         "Elm",
         "Port",
         "Lake",
         "West Bay"
        ]
       },
       {
        "p": "When will the first replacement bus reach Port?",
        "e": "Xe đầu rời Lake lúc 8:50, cộng 35 phút thành 9:25. 9:20 là giờ xe sau khởi hành.",
        "a": "9:25",
        "o": [
         "9:55",
         "9:25",
         "8:50",
         "9:20"
        ]
       },
       {
        "p": "Why has Tom changed trains?",
        "e": "Tom mang xe đạp mà xe buýt nối chuyến không nhận xe. Chuyến 7:10 đi thẳng nên phù hợp.",
        "a": "He needs to transport a bicycle",
        "o": [
         "He must collect a bus driver",
         "He wants to avoid a fee",
         "He needs to transport a bicycle",
         "He has no valid ticket"
        ]
       },
       {
        "p": "When should Nadia meet Tom?",
        "e": "Đi sớm một giờ tức tàu 7:10 đến 8:05. Hẹn sau 15 phút nên gặp lúc 8:20.",
        "a": "8:20",
        "o": [
         "9:40",
         "8:05",
         "7:25",
         "8:20"
        ]
       },
       {
        "p": "What is Nadia asked to bring?",
        "e": "Tom mang mũ bảo hiểm và nhờ Nadia chỉ mang phiếu đăng ký.",
        "a": "Registration sheets",
        "o": [
         "Spare bicycles",
         "Helmets",
         "Train tickets",
         "Registration sheets"
        ]
       }
      ],
      "start": 80
     },
     {
      "part": 7,
      "body": "DOCUMENT 1 • Workshop calendar\nMay 12: Writing for radio, Studio B, tutor Eva Song. May 13: Editing interviews, Studio A, tutor Lee West. May 14: Field recording, Riverside Park, tutor Jay Ray. All sessions start at 10 a.m. Outdoor classes move to Studio C in heavy rain.\nDOCUMENT 2 • Registration confirmation\nTo: P. Nash. Your place with Jay Ray is confirmed. Loan equipment includes a recorder and headphones. Supply your own memory card. Please arrive twenty minutes early if borrowing equipment.\nDOCUMENT 3 • Morning update, May 14\nHeavy rain is expected until noon. Today's session will use the indoor alternative. The starting time is unchanged. Loan kits can be collected outside the assigned room. Eva Song will assist Jay with the practical exercise.",
      "audio": "",
      "qs": [
       {
        "p": "What is scheduled in Studio A?",
        "e": "Lịch ngày 13 ghi Editing interviews tại A. Writing for radio diễn ra tại B.",
        "a": "Editing interviews",
        "o": [
         "Instrument repair",
         "Editing interviews",
         "Field recording",
         "Writing for radio"
        ]
       },
       {
        "p": "Which course did Nash book?",
        "e": "Xác nhận ghi Jay Ray. Lịch cho biết ông dạy thu âm hiện trường ngày 14.",
        "a": "Field recording",
        "o": [
         "Field recording",
         "Editing interviews",
         "Weather forecasting",
         "Writing for radio"
        ]
       },
       {
        "p": "Where should Nash go on May 14?",
        "e": "Thông báo đổi sang phương án trong nhà do mưa. Lịch quy định phòng dự phòng cho lớp ngoài trời là C.",
        "a": "Studio C",
        "o": [
         "Riverside Park",
         "Studio A",
         "Studio B",
         "Studio C"
        ]
       },
       {
        "p": "When should Nash arrive to borrow a kit?",
        "e": "Giờ học vẫn là 10 giờ. Mượn thiết bị cần đến trước 20 phút nên là 9:40.",
        "a": "9:40",
        "o": [
         "10:20",
         "9:40",
         "9:20",
         "10:00"
        ]
       },
       {
        "p": "What is NOT included in the loan kit?",
        "e": "Supply your own memory card là tự mang thẻ nhớ. Máy ghi âm và tai nghe đã có.",
        "a": "A memory card",
        "o": [
         "A recorder",
         "Recording equipment",
         "A memory card",
         "Headphones"
        ]
       }
      ],
      "start": 85
     },
     {
      "part": 7,
      "body": "DOCUMENT 1 • Bell Desk hire\nSmall meeting room, up to six people: $18 per hour. Boardroom, up to twelve: $30 per hour. Screen hire: $12 per booking. Tea is included in either room. A booking may be shortened without charge until 48 hours before it begins.\nDOCUMENT 2 • Booking 714, April 2\nClient: Vector Maps. April 10, 2 to 5 p.m. Boardroom for ten attendees. One screen. Contact: Mr. Cho.\nDOCUMENT 3 • Reply from Bell Desk, April 6\nDear Mr. Cho, as requested, I have changed your finishing time to 4 p.m. The start time and equipment remain the same. As you still expect eight participants, I have retained your original room. You can pay the revised total upon arrival. Our lift is being replaced, so please enter via the garden entrance, which gives level access.",
      "audio": "",
      "qs": [
       {
        "p": "What is supplied at no extra cost in both rooms?",
        "e": "Tea is included in either room nghĩa là cả hai đã bao gồm trà. Màn hình tính riêng.",
        "a": "Tea",
        "o": [
         "Lunch",
         "A screen",
         "Maps",
         "Tea"
        ]
       },
       {
        "p": "How many fewer participants are now expected?",
        "e": "Đặt ban đầu mười người, thư cập nhật còn tám nên giảm hai.",
        "a": "Two",
        "o": [
         "Six",
         "Eight",
         "Two",
         "Four"
        ]
       },
       {
        "p": "Why was the small room not selected?",
        "e": "Phòng nhỏ tối đa sáu, ít hơn tám người hiện tại. Không có thông tin thiếu thiết bị.",
        "a": "Its capacity is too low",
        "o": [
         "Its capacity is too low",
         "It costs more",
         "It is outdoors",
         "It has no screen"
        ]
       },
       {
        "p": "What is the revised charge?",
        "e": "Từ 14 đến 16 giờ là 2 giờ nhân 30 đô, cộng 12 đô màn hình một lần. Đổi trước bốn ngày nên không phạt.",
        "a": "$72",
        "o": [
         "$102",
         "$60",
         "$84",
         "$72"
        ]
       },
       {
        "p": "What is Mr. Cho advised to do?",
        "e": "Lift đang thay nên khách được hướng dẫn đi cửa vườn bằng phẳng. Có thể thanh toán lúc đến.",
        "a": "Use the garden entrance",
        "o": [
         "Bring his own projector",
         "Use the garden entrance",
         "Pay immediately online",
         "Arrive an hour early"
        ]
       }
      ],
      "start": 90
     },
     {
      "part": 7,
      "body": "DOCUMENT 1 • Copper Lane Market vendor rules\nFood vendors must apply by 2 August. Craft vendors have until 9 August. Stalls include a table and a canopy, but electrical outlets must be requested separately. Vehicle access ends at 7:45 a.m. All stalls must be ready by 8:30.\nDOCUMENT 2 • Application, 5 August\nBusiness: Reed Street Prints. Products: hand-printed postcards and notebooks. Power requested: yes, for a small demonstration press. Preferred position: near the fountain.\nDOCUMENT 3 • Confirmation\nYour application was received on time. As the fountain area has no sockets, we have reserved a stall for you beside the clock tower. An outlet will be available at no charge. Your canopy will be installed by our team. Please collect your vehicle permit from the east gate by 7:15. The public will be admitted fifteen minutes after the setup deadline.",
      "audio": "",
      "qs": [
       {
        "p": "Which sellers face the earlier application deadline?",
        "e": "Food vendors chốt ngày 2 tháng Tám, trước nhóm thủ công ngày 9.",
        "a": "Food vendors",
        "o": [
         "Printmakers",
         "Food vendors",
         "Jewellery makers",
         "Pottery makers"
        ]
       },
       {
        "p": "Why was the August 5 application accepted?",
        "e": "Thiệp và sổ in tay là hàng thủ công. Ngày 5 vẫn trước hạn ngày 9 của nhóm này.",
        "a": "The business sells crafts",
        "o": [
         "A fee was doubled",
         "The business sells crafts",
         "The food deadline changed",
         "It was submitted by a sponsor"
        ]
       },
       {
        "p": "Why was the preferred location unavailable to this vendor?",
        "e": "Đơn xin điện chạy máy in nhưng khu đài phun không có ổ cắm, nên chuyển cạnh tháp đồng hồ.",
        "a": "It lacks a power supply",
        "o": [
         "It is reserved for food stalls",
         "It lacks a power supply",
         "The fountain is being repaired",
         "It has no canopy"
        ]
       },
       {
        "p": "What should the vendor obtain at the east gate?",
        "e": "Collect your vehicle permit from the east gate nêu rõ giấy phép xe, không phải thiết bị gian hàng.",
        "a": "A vehicle permit",
        "o": [
         "A table",
         "A notebook",
         "A vehicle permit",
         "A power cable"
        ]
       },
       {
        "p": "When will customers be allowed in?",
        "e": "Gian hàng phải sẵn sàng lúc 8:30. Khách vào sau hạn này 15 phút, tức 8:45.",
        "a": "8:45 a.m.",
        "o": [
         "7:45 a.m.",
         "8:30 a.m.",
         "8:45 a.m.",
         "7:15 a.m."
        ]
       }
      ],
      "start": 95
     }
    ],
    "n": 100
   }
  ]
 },
 {
  "name": "IELTS Academic · Đề độc lập 22",
  "independent": true,
  "sections": [
   {
    "name": "Listening",
    "min": 30,
    "blocks": [
     {
      "part": 1,
      "body": "Complete the booking notes. Write ONE WORD AND/OR A NUMBER for each answer.",
      "audio": "Hello, I'd like to reserve a place on the evening furniture repair course.|Certainly. Can I have your surname?|It's Keane. That's K E A N E. I saw an advert for the class on Monday.|Monday is full. There's a space on Wednesday, or there's a Saturday course in the morning.|I work at weekends, so Wednesday please. What time does it finish? I have to catch the eight thirty bus.|We start at six and finish at eight. Is there a particular item you want to work on?|My sister has a broken chair, but I'm bringing a small stool. One leg is loose.|That's fine. We provide tools and wood glue. You'll need an apron, though, as the varnish can stain your clothes.|I've got one from my pottery class. Do I pay the full eighty pounds now?|No, just a deposit of fifteen pounds. The balance is due at the first class. We'll send a link by email.|I've just moved. Which entrance should I look for?|The front doors on King Street close at five. Come round to the side gate on Mill Lane. You'll see a mural of a fox beside it.|And is the workshop on the first floor?|That's where we used to be. We're now in the basement. Follow the orange arrows. The blue ones take you to the gallery.|Can I leave my bike somewhere safe?|We have a covered shelter behind the building. You'll need your own lock. And please send a photo of your item by Tuesday so that the tutor can plan the repairs.",
      "recording": "set-43-0",
      "qs": [
       {
        "p": "Family name",
        "e": "Họ được đánh vần K E A N E. Chữ e cuối không nghe rõ nếu chỉ dựa vào phát âm.",
        "a": "Keane",
        "o": []
       },
       {
        "p": "Day chosen for the course",
        "e": "Monday hết chỗ, Saturday trùng lịch làm việc nên khách chọn Wednesday.",
        "a": "Wednesday",
        "o": []
       },
       {
        "p": "Class ends at ___ p.m.",
        "e": "Finish at eight là giờ tan. Eight thirty là giờ xe buýt.",
        "a": "8",
        "o": [],
        "accept": [
         "eight",
         "8:00"
        ]
       },
       {
        "p": "Item the caller will repair",
        "e": "Chair thuộc về chị. Sau but người gọi nói I'm bringing a small stool.",
        "a": "stool",
        "o": []
       },
       {
        "p": "Protective clothing to bring",
        "e": "Cần tạp dề để tránh dính véc ni. Dụng cụ và keo đã được cấp.",
        "a": "apron",
        "o": []
       },
       {
        "p": "Deposit in pounds",
        "e": "Eighty là toàn bộ học phí. Just a deposit giới hạn số tiền trả ngay là fifteen.",
        "a": "15",
        "o": [],
        "accept": [
         "fifteen"
        ]
       },
       {
        "p": "Use the gate on ___ Lane.",
        "e": "King Street là cửa chính đóng sớm. Cổng bên nằm ở Mill Lane, chỉ điền Mill.",
        "a": "Mill",
        "o": []
       },
       {
        "p": "Current location of the workshop",
        "e": "Used to be loại tầng cũ. Now in the basement xác nhận địa điểm hiện tại.",
        "a": "basement",
        "o": []
       },
       {
        "p": "Colour of the arrows to follow",
        "e": "Màu xanh dẫn tới phòng tranh, màu cam mới tới xưởng.",
        "a": "orange",
        "o": []
       },
       {
        "p": "Cyclists must supply a ___ for the bike.",
        "e": "Your own lock là khóa tự mang. Nơi để xe đã có mái che.",
        "a": "lock",
        "o": []
       }
      ],
      "start": 0
     },
     {
      "part": 2,
      "body": "Questions 11–15: choose one answer. Questions 16–20: write ONE WORD for each answer.",
      "audio": "Welcome to the first public tour of Northbank Waterworks. Some of you may remember the building as a warehouse for theatre scenery, but it began life as a pumping station. When the theatre moved its stock elsewhere, a developer proposed turning this place into flats. The plan fell through because the only access road was too narrow for construction vehicles. A local history society then took out a long lease and raised money for repairs by selling a calendar of old photographs. A grant application was successful too, but that money is reserved for school visits. We had hoped to open in spring. A pair of owls nesting in the roof meant that work on the windows had to wait until the young birds had left. As a result, you're our first group this autumn. Before we start, please set your phones to silent. Photography is fine everywhere except in the small archive room, where several original drawings are on loan. Now, a few highlights. In the engine hall you can turn a wheel to control the flow of water through a model. There's a display of tools beside it, including a wooden hammer that belonged to the youngest apprentice here. Beyond the hall, the path follows the old channel. When it rains the stones are slippery, so we've installed a wooden bridge to take you over the wettest section. In the courtyard, you'll find a café in the former stable. It serves sandwiches until three, but cakes are available all afternoon. Our last stop is the tower. The staircase is too fragile to use, so a camera at the top sends live images to a screen downstairs. Finally, if you spot an unfamiliar name in the workers' register, please write it on a card and leave it at reception. Our volunteers are trying to trace the families of everyone who worked here.",
      "recording": "set-43-1",
      "qs": [
       {
        "p": "What was the building originally used for?",
        "e": "Began life as chỉ chức năng ban đầu. Kho nhà hát là công dụng sau đó, căn hộ chỉ là kế hoạch.",
        "a": "Pumping water",
        "o": [
         "Storing theatre equipment",
         "Pumping water",
         "Housing workers"
        ]
       },
       {
        "p": "Why did the housing scheme fail?",
        "e": "Too narrow for construction vehicles chỉ trở ngại đường vào, không phải nhu cầu nhà ở.",
        "a": "Limited road access",
        "o": [
         "Insufficient demand",
         "Limited road access",
         "An objection from teachers"
        ]
       },
       {
        "p": "How were repairs funded?",
        "e": "Bán lịch ảnh để sửa nhà. Grant bị giới hạn cho chuyến tham quan trường học.",
        "a": "Sales of calendars",
        "o": [
         "School fees",
         "A theatre grant",
         "Sales of calendars"
        ]
       },
       {
        "p": "Why was opening delayed?",
        "e": "Phải đợi chim non rời tổ rồi mới làm cửa sổ. Cửa sổ bị hoãn thi công chứ không giao trễ.",
        "a": "Wild birds were breeding",
        "o": [
         "A lease expired",
         "Windows arrived late",
         "Wild birds were breeding"
        ]
       },
       {
        "p": "Where is photography prohibited?",
        "e": "Everywhere except đánh dấu ngoại lệ duy nhất là phòng lưu trữ bản vẽ mượn.",
        "a": "In the archive",
        "o": [
         "In the engine hall",
         "In the archive",
         "In the courtyard"
        ]
       },
       {
        "p": "Visitors turn a ___ to operate the model.",
        "e": "Turn a wheel là xoay bánh xe điều tiết dòng nước. Model là vật được điều khiển.",
        "a": "wheel",
        "o": []
       },
       {
        "p": "A wooden ___ belonged to an apprentice.",
        "e": "Dụng cụ gỗ của người học việc là hammer. Bridge cũng bằng gỗ nhưng thuộc lối đi.",
        "a": "hammer",
        "o": []
       },
       {
        "p": "A new ___ crosses the slippery area.",
        "e": "Installed a wooden bridge mô tả công trình giúp tránh đoạn đá trơn.",
        "a": "bridge",
        "o": []
       },
       {
        "p": "The café occupies a former ___.",
        "e": "Courtyard chỉ khu vực, còn former stable là công trình cũ được chuyển đổi.",
        "a": "stable",
        "o": []
       },
       {
        "p": "Live pictures from the tower are supplied by a ___.",
        "e": "Máy quay trên đỉnh gửi hình, screen chỉ là nơi hiển thị.",
        "a": "camera",
        "o": []
       }
      ],
      "start": 10
     },
     {
      "part": 3,
      "body": "Questions 21–25: choose one answer. Questions 26–30: match each recommendation to the relevant part of the project. Use each option once.",
      "audio": "Ben, I've been looking at the feedback on our study of reusable cups in the science buildings. I expected the tutor to criticise our small sample.|So did I, Maya, but she said it was adequate for a pilot. What worried her was that we only interviewed people who had already brought their own cups.|Right. We're missing anyone who tried the scheme and gave up. Perhaps we should email everyone in the department.|That might just attract the most enthusiastic people again. Why don't we stand near the café exit and approach every fifth customer?|Let's do that. We also need to explain why returns fell in March. You thought it was because the deposit went up.|I checked. The increase didn't happen until April. But the dishwasher broke down in March, and the café stopped accepting returns for a week.|That explains the drop. Did you see the comment about the interviews? Apparently we shouldn't have asked whether the scheme was convenient and affordable in a single question.|Yes, someone could find it cheap but awkward. We'll split that into two questions. What about the recordings? I'd like to quote the customer who called the cups portable flowerpots.|It's funny, but she only agreed to let us summarise her views. We'd better leave the actual words out.|Agreed. Let's divide up the changes to the project. The introduction needs a definition of what counts as reuse. At the moment a reader might think we're including recycling.|I'll handle that. For the methods section, a diagram of where we stood would be much clearer than the long description of the café layout.|Fine. In the results, shall we put the two buildings on the same graph? They have different numbers of staff.|Only if we use percentages rather than raw counts. That's the main change we need there.|In the discussion we ought to compare our findings with the hospital study our tutor recommended.|Good idea. And the appendix is enormous. We can remove the duplicate copies of the consent form and just keep one blank version.",
      "recording": "set-43-2",
      "qs": [
       {
        "p": "What was the tutor's main concern?",
        "e": "Only interviewed ... own cups là sai lệch chọn mẫu. Cỡ mẫu được đánh giá adequate cho nghiên cứu thử.",
        "a": "Participant selection",
        "o": [
         "Participant selection",
         "Sample size",
         "Choice of buildings"
        ]
       },
       {
        "p": "What recruitment method is agreed on?",
        "e": "Let's do that xác nhận cách tiếp cận mỗi khách thứ năm. Gửi email có thể tiếp tục thiên lệch.",
        "a": "Approaching every fifth customer",
        "o": [
         "Approaching every fifth customer",
         "Inviting only regular users",
         "Emailing the department"
        ]
       },
       {
        "p": "What caused the March decline?",
        "e": "Máy rửa hỏng khiến ngừng nhận cốc. Tiền cọc tăng vào tháng Tư nên không thể giải thích tháng Ba.",
        "a": "A temporary equipment failure",
        "o": [
         "A higher deposit",
         "A temporary equipment failure",
         "A staff shortage"
        ]
       },
       {
        "p": "What will they change about a survey question?",
        "e": "Convenient và affordable có thể có hai câu trả lời khác nhau nên phải tách câu hỏi.",
        "a": "Separate two issues",
        "o": [
         "Add a price estimate",
         "Separate two issues",
         "Replace it with a joke"
        ]
       },
       {
        "p": "Why will a direct quotation be excluded?",
        "e": "Only agreed ... summarise là chỉ được tóm tắt, chưa được trích nguyên văn.",
        "a": "Permission was limited",
        "o": [
         "The recording was lost",
         "Permission was limited",
         "The words were unclear"
        ]
       },
       {
        "p": "Introduction",
        "e": "Cần phân biệt reuse với recycling bằng định nghĩa ở phần đầu.",
        "a": "Define a term",
        "o": [
         "Add a diagram",
         "Compare another study",
         "Define a term",
         "Remove duplicates",
         "Use percentages"
        ]
       },
       {
        "p": "Methods",
        "e": "Sơ đồ vị trí đứng rõ hơn mô tả dài về mặt bằng quán.",
        "a": "Add a diagram",
        "o": [
         "Add a diagram",
         "Compare another study",
         "Define a term",
         "Remove duplicates",
         "Use percentages"
        ]
       },
       {
        "p": "Results",
        "e": "Hai tòa nhà khác số nhân viên, tỷ lệ giúp so sánh công bằng hơn số đếm thô.",
        "a": "Use percentages",
        "o": [
         "Add a diagram",
         "Compare another study",
         "Define a term",
         "Remove duplicates",
         "Use percentages"
        ]
       },
       {
        "p": "Discussion",
        "e": "Nghiên cứu tại bệnh viện được dùng làm đối chứng trong thảo luận.",
        "a": "Compare another study",
        "o": [
         "Add a diagram",
         "Compare another study",
         "Define a term",
         "Remove duplicates",
         "Use percentages"
        ]
       },
       {
        "p": "Appendix",
        "e": "Giữ một mẫu phiếu trống và bỏ các bản sao để rút ngắn phụ lục.",
        "a": "Remove duplicates",
        "o": [
         "Add a diagram",
         "Compare another study",
         "Define a term",
         "Remove duplicates",
         "Use percentages"
        ]
       }
      ],
      "start": 20
     },
     {
      "part": 4,
      "body": "Complete the lecture notes. Write ONE WORD for each answer.",
      "audio": "Today I want to look at a surprisingly rich source of information about past weather: the notebooks of people who maintained garden ponds. When historians study a cold winter, they often turn to newspapers. These tend to mention dramatic incidents, such as a river freezing, but say little about ordinary years. Gardeners, by contrast, had to make entries even when nothing spectacular occurred. Their first concern was usually the fish. If ice sealed a pond for too long, they cut openings to allow gases to escape. Some estates paid workers according to the number of hours spent cutting ice, so the earliest records we found were actually in accounts rather than diaries. To compare estates, we needed to establish when each pond first froze. One difficulty was language. A writer might use the word glass to describe a smooth frozen surface, but the same word was also used for completely still water in summer. We looked for a second clue, often a reference to the use of a hammer. Location also mattered. A pond sheltered by a high wall received less winter sunshine than an exposed one nearby. We reconstructed the shadows using old plans. Depth was harder to determine. Fortunately, gardeners sometimes noted the length of the ladder needed to reach the bottom when cleaning out the mud. That gave us a rough estimate. To check the reliability of our dates, we examined reports from a nearby canal. The canal company recorded the days on which boats were unable to travel. These closures generally began later than freezing in the gardens because moving water cooled differently. What interested us was the consistency of the gap, which averaged six days. Finally we compared our reconstruction with measurements from a thermometer kept at a college. The match was strongest in January. December was less reliable because the staff responsible for the notebooks frequently took a holiday then. We are now inviting volunteers to search family papers for similar records. Please retain the original spelling when entering the text into our database. That detail may help us recognise the same writer at more than one estate.",
      "recording": "set-43-3",
      "qs": [
       {
        "p": "Unlike gardeners, ___ tended to report extreme events.",
        "e": "Newspapers được đối chiếu với gardeners vì báo ưu tiên sự kiện đặc biệt, thiếu năm bình thường.",
        "a": "newspapers",
        "o": []
       },
       {
        "p": "The gardeners were primarily concerned about the ___.",
        "e": "First concern là mối lo chính. Gases là thứ cần thoát ra để bảo vệ cá.",
        "a": "fish",
        "o": []
       },
       {
        "p": "The oldest evidence was discovered in estate ___.",
        "e": "Paid workers giải thích vì sao dữ liệu ở sổ chi trả. Rather than diaries loại nhật ký.",
        "a": "accounts",
        "o": []
       },
       {
        "p": "The term ___ could also mean calm water.",
        "e": "Glass có hai nghĩa theo mùa, mặt băng hoặc nước lặng. Câu hỏi cần đúng từ gây nhập nhằng.",
        "a": "glass",
        "o": []
       },
       {
        "p": "Mention of a ___ helped confirm the presence of ice.",
        "e": "Búa là manh mối thứ hai khi từ glass chưa đủ để kết luận nước đóng băng.",
        "a": "hammer",
        "o": []
       },
       {
        "p": "Old plans helped researchers reconstruct ___.",
        "e": "Tường chắn nắng gây bóng đổ. Bản vẽ được dùng dựng lại shadows, không đo độ sâu.",
        "a": "shadows",
        "o": []
       },
       {
        "p": "The length of a ___ suggested how deep a pond was.",
        "e": "Thang cần chạm đáy lúc dọn bùn nên chiều dài giúp ước lượng độ sâu.",
        "a": "ladder",
        "o": []
       },
       {
        "p": "The company documented when ___ could not travel.",
        "e": "Canal company ghi ngày thuyền không thể đi, không phải ngày đóng băng đầu tiên của ao.",
        "a": "boats",
        "o": []
       },
       {
        "p": "Agreement with college readings was best in ___.",
        "e": "Strongest in January xác định tháng khớp nhất. December có nhiều kỳ nghỉ nên kém tin cậy.",
        "a": "January",
        "o": []
       },
       {
        "p": "Volunteers must preserve the original ___.",
        "e": "Retain the original spelling nghĩa là chép nguyên chính tả để có thể nhận ra người viết.",
        "a": "spelling",
        "o": []
       }
      ],
      "start": 30
     }
    ],
    "n": 40
   },
   {
    "name": "Reading",
    "min": 60,
    "blocks": [
     {
      "part": 1,
      "body": "THE SECOND LIFE OF A WOODEN BOX\nA. A wooden box in the harbour museum of Estmere has a brass handle at either end and a lid painted with the name of a tea merchant. Until recently the museum described it as a shipping container. Yet the object is only forty centimetres long, much smaller than the chests listed in the merchant's accounts. A visitor who had once repaired musical instruments drew attention to a second puzzle: the handles were attached with short screws that would scarcely have supported a heavy load. These observations prompted curator Ellen Field to ask whether the lid and the body had always belonged together.\nB. Field began with the painted lettering. Under a microscope she found narrow bands of blue pigment at the cut edges of the lid. The bands ended abruptly, sometimes halfway through a brushstroke. This suggested that someone had trimmed a larger painted panel to fit the present box. The merchant's name was genuine, but it could no longer be treated as evidence that the firm had ordered the box in its current form. Nor did the discovery establish when the alteration had been made. The same company had traded under one name for nearly a century.\nC. The base offered more promising evidence. Beneath a strip of felt, a technician found two parallel rows of shallow holes. No nails remained in them. At first Field thought they might have held wooden partitions, like those in boxes used to carry bottles. However, a colleague pointed out that the holes were too close together for any of the bottles in the museum's collection. When the team placed a sheet of paper over the surface and rubbed it with a soft pencil, a faint outline emerged between the rows. It resembled a series of narrow steps.\nD. An explanation came from a quite different collection. The town library held a catalogue of portable displays once sold to travelling representatives. One illustration showed a stepped rack on which customers could compare samples of sewing thread without removing the reels. The distance between its supports matched the distance between the outermost holes in the museum box. More strikingly, the manufacturer supplied a paper template for fitting the rack into a case of the buyer's choice. A representative could therefore convert an existing box at little expense.\nE. Field resisted the temptation to label the object a thread seller's case immediately. Several trades might have used similar racks. She asked a conservator to examine dust trapped in the corners. Cotton fibres were abundant, but these could have come from the cloth used to clean the museum shelves. What changed her mind was a letter found by a volunteer among the papers of a local dressmaker. The writer complained that a representative had left a box with a tea company name on the lid and asked him to collect it before her next customer mistook it for a present. She mentioned that three reels of green thread were still inside.\nF. The letter contains no measurements and the painted name is not specified, so the identification remains provisional. The new museum label describes the proposed use and invites visitors to suggest alternatives. Alongside the object stands a modern copy with a removable rack. Children can lift it out and see how little trace the fittings leave. Field regards this as the most important part of the display. Visitors who disagree with her conclusion can examine the physical argument for themselves instead of having to accept the authority of a printed label.",
      "audio": "",
      "qs": [
       {
        "p": "True, False or Not Given? The box is smaller than the merchant's recorded shipping chests.",
        "e": "Đoạn A so sánh chiều dài 40 cm với các hòm lớn hơn nhiều trong sổ. Smaller than đúng với much smaller.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The visitor believed the screws could easily carry a heavy load.",
        "e": "Đoạn A nói scarcely have supported, nghĩa là khó chịu nổi tải nặng. Easily đảo ngược nhận xét của người khách.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? Field knew the exact year when the lid was cut down.",
        "e": "Đoạn B nói phát hiện không xác định được lúc sửa. Tên công ty tồn tại gần một thế kỷ nên không cho năm chính xác.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The museum paid the technician an additional fee for examining the base.",
        "e": "Đoạn C nêu việc phát hiện hai hàng lỗ, không đề cập khoản thù lao hay hợp đồng. Không thể suy ra có hoặc không.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The catalogue was kept at the harbour museum.",
        "e": "Đoạn D nêu the town library là nơi giữ danh mục. Bảo tàng giữ chiếc hộp, không phải danh mục được nói đến.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? Field considered the cotton fibres conclusive evidence.",
        "e": "Đoạn E cho thấy sợi bông có thể từ khăn lau. Bức thư mới là bằng chứng làm bà đổi ý.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The dressmaker bought all her thread from one representative.",
        "e": "Đoạn E chỉ ghi có một người bỏ quên hộp. Không nói người thợ mua toàn bộ chỉ từ ai.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "ONE WORD: Short ___ secured the handles.",
        "e": "Đoạn A dùng attached with short screws. Handles là tay cầm còn screws là vật cố định.",
        "a": "screws",
        "o": []
       },
       {
        "p": "ONE WORD: Blue ___ was visible at the edges of the lid.",
        "e": "Đoạn B nhắc blue pigment. Bands chỉ các dải màu, còn danh từ không đếm được sau blue và trước was là pigment.",
        "a": "pigment",
        "o": []
       },
       {
        "p": "ONE WORD: The holes were hidden under a strip of ___.",
        "e": "Đoạn C mở đầu bằng Beneath a strip of felt. Không điền paper vì giấy được dùng để chà lấy hình sau đó.",
        "a": "felt",
        "o": []
       },
       {
        "p": "ONE WORD: Buyers were given a paper ___ to help them install the rack.",
        "e": "Đoạn D cho biết paper template là mẫu giấy để lắp giá vào hộp có sẵn.",
        "a": "template",
        "o": []
       },
       {
        "p": "ONE WORD: The forgotten reels contained ___ thread.",
        "e": "Đoạn E ghi three reels of green thread. Cần màu của sợi chỉ, không phải số cuộn.",
        "a": "green",
        "o": []
       },
       {
        "p": "ONE WORD: The modern copy has a ___ that children can remove.",
        "e": "Đoạn F nói removable rack. Trẻ nhấc cả giá ra để xem dấu vết, không chỉ mở nắp.",
        "a": "rack",
        "o": []
       }
      ],
      "start": 0
     },
     {
      "part": 2,
      "body": "MEASURING THE COOLING POWER OF A STREET\nA. A municipal engineer hoping to protect pedestrians from summer heat faces a deceptively simple question. If the city has enough money to plant trees along only one side of a street, which side should it choose? A map showing the afternoon position of the sun seems to offer an answer. But a shaded pavement is of little practical benefit if reaching it requires crossing a busy road twice, and people making short journeys do not always walk at the hottest hour. In Bellford, a team of transport planners decided to treat the movement of people as part of the measurement rather than as a detail to be considered afterwards.\nB. The conventional way to compare two streets is to place a thermometer in each and record the air temperature at regular intervals. On a clear day in Bellford, two such instruments, one under a mature tree and the other on an open pavement, differed by less than a degree. A pedestrian standing at each location, however, would experience very different amounts of energy arriving directly from the sun and indirectly from surrounding walls. The team added black metal spheres containing sensors. The surface of each sphere absorbed radiation from several directions, producing a reading that was more sensitive to shade than the ordinary thermometer.\nC. Where to put the spheres proved controversial. Shopkeepers offered space immediately beneath their awnings, where equipment would be safe from passing bicycles. The sites were convenient but unusually cool. Placing instruments at the kerb would have produced the opposite problem, because few people walked so close to traffic. Researchers therefore spent two mornings drawing the paths of passing pedestrians on transparent sheets laid over a street plan. When the sheets were stacked, the darkest band indicated where the equipment should go.\nD. Next the planners recruited sixty volunteers to carry small timing devices on their normal journeys. Participants were asked to press a button whenever they stopped for a reason other than traffic. Several volunteers forgot to do so when they met friends. Rather than discard those records, the team invited the volunteers to retrace their journeys on a map that evening. This helped separate time spent waiting to cross the road, which the city could influence, from time spent in voluntary conversation, which it could not reasonably hope to regulate.\nE. One assumption quickly collapsed. The west pavement, which received the strongest afternoon sunshine, appeared an obvious priority for trees. Yet most journeys on that side were made before lunch by people walking to a morning market. The east pavement carried fewer people in total, but many waited there in the late afternoon for a bus that ran only twice an hour. When the researchers added up the minutes that people actually spent in direct sunlight, the east side accounted for almost two thirds of the total.\nF. Planting was not the only proposal to emerge. Moving the bus stop thirty metres would bring it within the shadow of an existing building for most of the afternoon. The bus company initially objected because the proposed position was close to a delivery entrance. A week of observations showed that all regular deliveries were completed before the first afternoon bus. The company agreed to a temporary move while engineers checked whether passengers using wheelchairs could board comfortably at the new position.\nG. The result cannot be exported as a rule that eastern pavements deserve priority. A change in the market timetable or a more frequent bus service could reverse it. The planners have instead published their method, including a simplified version that replaces the electronic devices with handwritten journey logs. A neighbouring town has adopted that version for streets near its schools, where the peak in pedestrian traffic lasts barely twenty minutes. The exercise has also prompted Bellford to examine whether annual averages, routinely used in funding applications, conceal short periods of intense exposure.",
      "audio": "",
      "qs": [
       {
        "p": "Which paragraph describes how superimposed drawings were used to select a site?",
        "e": "Đoạn C nói các tờ trong suốt được chồng lên để tìm dải đậm nhất, tức đường đi phổ biến.",
        "a": "C",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ]
       },
       {
        "p": "Which paragraph identifies a possible change that could reverse the findings?",
        "e": "Đoạn G nêu đổi giờ chợ hoặc tăng tần suất xe có thể đảo kết quả, không coi phía đông luôn ưu tiên.",
        "a": "G",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ]
       },
       {
        "p": "Where is there an explanation of why two ordinary instruments gave similar readings despite different human experiences?",
        "e": "Đoạn B phân biệt nhiệt độ không khí với năng lượng bức xạ trực tiếp và phản xạ mà người đi bộ nhận.",
        "a": "B",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ]
       },
       {
        "p": "Which paragraph explains how missing information was recovered from participants?",
        "e": "Đoạn D kể người quên bấm nút được mời vẽ lại lộ trình trong tối hôm đó thay vì bị loại.",
        "a": "D",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ]
       },
       {
        "p": "Where does the writer describe testing a commercial objection against actual schedules?",
        "e": "Đoạn F kiểm tra ý kiến công ty xe buýt bằng giờ giao hàng thực tế trong một tuần.",
        "a": "F",
        "o": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G"
        ]
       },
       {
        "p": "What limitation of a solar map is mentioned?",
        "e": "Đoạn A nêu phải băng qua đường đông hai lần có thể làm bóng râm kém hữu ích. Không nói bản đồ thiếu nhà hay giờ chiều.",
        "a": "It ignores the effort of reaching shade",
        "o": [
         "It excludes buildings entirely",
         "It ignores the effort of reaching shade",
         "It cannot show afternoon sunshine",
         "It assumes all trees are mature"
        ]
       },
       {
        "p": "Why did the team reject sites offered by shopkeepers?",
        "e": "Đoạn C nói unusually cool do mái che. Tránh xe đạp là lợi thế chứ không phải lý do bác bỏ.",
        "a": "They were cooler than typical walking routes",
        "o": [
         "Bicycles damaged the instruments",
         "They were cooler than typical walking routes",
         "There was insufficient space",
         "The owners requested payment"
        ]
       },
       {
        "p": "What was unexpected about the east pavement?",
        "e": "Đoạn E nói ít người hơn nhưng phải chờ xe lâu vào buổi chiều nên tổng phút phơi nắng gần hai phần ba.",
        "a": "It accounted for most minutes of exposure",
        "o": [
         "It had more trees than the west side",
         "It accounted for most minutes of exposure",
         "It was used by every market customer",
         "It carried the greatest number of walkers"
        ]
       },
       {
        "p": "What remains to be checked at the proposed stop?",
        "e": "Đoạn F cho biết việc giao hàng đã kiểm tra xong, còn cần xác minh hành khách dùng xe lăn lên xe thuận tiện không.",
        "a": "Accessibility for wheelchair users",
        "o": [
         "The price of bus tickets",
         "Accessibility for wheelchair users",
         "The height of the nearby building",
         "How often deliveries occur"
        ]
       },
       {
        "p": "ONE WORD: Black spheres contained ___ that responded to changes in radiation.",
        "e": "Đoạn B ghi black metal spheres containing sensors. Hình cầu là vỏ, bộ phận bên trong là cảm biến.",
        "a": "sensors",
        "o": []
       },
       {
        "p": "ONE WORD: Pedestrian paths were traced on transparent ___.",
        "e": "Đoạn C dùng transparent sheets đặt trên sơ đồ phố. Plan là bản đồ bên dưới.",
        "a": "sheets",
        "o": []
       },
       {
        "p": "ONE WORD: Most journeys on the west pavement were linked to a morning ___.",
        "e": "Đoạn E nêu người đi bộ tới morning market trước giờ trưa.",
        "a": "market",
        "o": []
       },
       {
        "p": "ONE WORD: The low-cost alternative uses handwritten journey ___.",
        "e": "Đoạn G thay thiết bị điện tử bằng handwritten journey logs, tức nhật ký hành trình.",
        "a": "logs",
        "o": []
       }
      ],
      "start": 13
     },
     {
      "part": 3,
      "body": "WHEN REPAIR BECOMES A FORM OF RESEARCH\nA. In a collection of early electrical instruments, a device that works is not necessarily a better source of evidence than one that has stopped. A working dial may owe its smooth movement to an undocumented repair made decades after the original manufacturer closed. A motionless one may preserve the exact arrangement of springs that made a particular measurement possible. This is a familiar difficulty for conservators. Less familiar is the suggestion that the act of attempting a repair, carefully constrained and fully recorded, can itself be a way of asking historical questions.\nB. Consider a portable meter acquired by a technical college in the 1920s. Its instruction booklet explained how to read the scale, but said nothing about what happened when the operator carried it from a warm laboratory into a cold workshop. A former student recalled that the instrument was always left in its case for several minutes before use. Was this a precaution against condensation, an opportunity for the internal parts to reach a stable temperature, or simply a habit passed from one class to the next? Written records offered no obvious means of choosing between these possibilities.\nC. Conservator Jo Marsh proposed opening the meter. A colleague objected that the screws still bore a delicate layer of coloured wax, probably applied during the final inspection at the factory. Breaking the seal would destroy evidence that nobody had opened the case since that inspection. The team compromised. A second meter of the same model, already missing its back plate and carrying no wax, would be examined instead. Photographs of the two scales showed a minor difference in lettering, a warning that even instruments sold under the same model number might have been altered during production.\nD. Inside the second meter, Marsh found a thin strip of metal fixed at one end. It bent slightly as the temperature changed, shifting the position of a pointer. This looked like a device intended to compensate for changes elsewhere in the mechanism. Yet a test in a controlled chamber revealed that the strip responded more quickly than the heavy coil beside it. For a few minutes after a sudden change in temperature the pointer moved farther from the correct reading than it would have done without any compensation. Given time, the two effects almost cancelled out.\nE. The finding made the student's recollection intelligible, but it did not establish why the teachers had adopted the practice. They may have understood the mechanism perfectly. Equally, they may simply have noticed that readings taken immediately after a move were unreliable. An explanation of how a practice could have helped is not evidence of the reasoning that originally produced it. Confusing these two claims is a particular risk when an experiment gives a satisfyingly clear result.\nF. Another problem concerns the replacement of damaged parts. Modern wire is sold to precise specifications, and it is tempting to select a product that matches the diameter listed in an old catalogue. The catalogue may record an intended dimension rather than the range that the factory actually achieved. In a trial using three surviving coils, the variation within a single coil was greater than the difference between two nominal sizes in the catalogue. Building a perfectly regular replacement could therefore remove precisely the irregularity that a researcher needs to explain.\nG. Marsh has tried to make such uncertainty visible. Her team publishes a record of unsuccessful trials alongside its final account. A diagram identifies every component borrowed from another instrument, and the original is photographed from the same angle after each intervention. This is time-consuming. It also creates an opportunity for later researchers to challenge the account without having to repeat the physical work. In one case, an engineer looking at an early photograph noticed that a washer had been placed on the wrong side of a spring during reassembly. The team repeated the test and withdrew one of its claims.\nH. Critics sometimes ask whether the resources devoted to this process would be better spent cataloguing more objects. The question is reasonable, especially in collections where thousands of instruments remain unidentified. But the choice need not be made once for an entire institution. A detailed investigation of a single model may reveal a feature that allows staff to distinguish dozens of previously indistinguishable objects in a single afternoon. The strongest argument for experimental conservation is not that every object deserves a working replica. It is that a well-chosen investigation can change what people recognise when they look at objects they have no intention of taking apart.",
      "audio": "",
      "qs": [
       {
        "p": "What point does the writer make about a functioning dial?",
        "e": "Đoạn A nói mặt số hoạt động trơn tru có thể nhờ sửa chữa không ghi lại, nên không bảo đảm nguyên trạng.",
        "a": "Later work may have changed its historical value",
        "o": [
         "Later work may have changed its historical value",
         "It proves the maker was reliable",
         "Its springs must be original",
         "It is always easier to date"
        ]
       },
       {
        "p": "What did the instruction booklet fail to explain?",
        "e": "Đoạn B đối chiếu hướng dẫn đọc thang với việc không nói gì khi di chuyển từ nơi ấm sang lạnh. Các chi tiết khác không được nêu là thiếu sót cần nghiên cứu.",
        "a": "The effect of moving between temperatures",
        "o": [
         "The effect of moving between temperatures",
         "The order of classes",
         "The name of the college",
         "How to read the scale"
        ]
       },
       {
        "p": "Why was the wax significant?",
        "e": "Đoạn C cho biết lớp sáp còn nguyên có thể chứng minh chưa ai mở vỏ kể từ kiểm tra cuối tại xưởng.",
        "a": "It might show that the case had remained unopened",
        "o": [
         "It might show that the case had remained unopened",
         "It recorded the purchase date",
         "It fixed the pointer in position",
         "It protected the scale from sunlight"
        ]
       },
       {
        "p": "What did the difference in lettering suggest?",
        "e": "Đoạn C gọi đó là cảnh báo cùng mã mẫu vẫn có thể được chỉnh trong sản xuất, không đủ chứng minh hàng giả.",
        "a": "A design could vary within a model",
        "o": [
         "A design could vary within a model",
         "The second meter was a forgery",
         "The student had confused two colleges",
         "The wax was added recently"
        ]
       },
       {
        "p": "How did the strip initially affect accuracy after a temperature change?",
        "e": "Đoạn D nói farther from the correct reading trong vài phút đầu do dải kim loại phản ứng nhanh hơn cuộn dây.",
        "a": "It temporarily increased the error",
        "o": [
         "It immediately eliminated the error",
         "It permanently damaged the pointer",
         "It temporarily increased the error",
         "It prevented the coil from moving"
        ]
       },
       {
        "p": "True, False or Not Given? The experiment established that the teachers understood the compensation mechanism.",
        "e": "Đoạn E nói không xác lập được lý do giáo viên chọn cách làm. Khẳng định thí nghiệm đã chứng minh hiểu biết của họ trái với giới hạn này.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The former student was present during the chamber test.",
        "e": "Đoạn B có hồi ức, đoạn D có phép thử nhưng không có danh sách người có mặt. Không suy ra người kể tham gia hay vắng mặt.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? A modern replacement with uniform dimensions could conceal useful evidence.",
        "e": "Đoạn F nói vật thay thế quá đều có thể làm mất chính sự bất quy tắc cần giải thích.",
        "a": "True",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The team publishes only successful trials.",
        "e": "Đoạn G nói công bố cả unsuccessful trials bên cạnh báo cáo cuối, trái với only.",
        "a": "False",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "True, False or Not Given? The engineer who spotted the assembly problem was employed by the college.",
        "e": "Đoạn G chỉ nêu nghề và việc xem ảnh. Nơi làm việc của kỹ sư không được đề cập.",
        "a": "Not Given",
        "o": [
         "True",
         "False",
         "Not Given"
        ]
       },
       {
        "p": "ONE WORD: The second meter lacked a back ___.",
        "e": "Đoạn C ghi missing its back plate. Back đã có trong đề nên chỉ điền plate.",
        "a": "plate",
        "o": []
       },
       {
        "p": "ONE WORD: The metal strip responded faster than a nearby ___.",
        "e": "Đoạn D so sánh trực tiếp dải kim loại với heavy coil beside it.",
        "a": "coil",
        "o": []
       },
       {
        "p": "ONE WORD: The engineer identified an incorrectly positioned ___.",
        "e": "Đoạn G nêu washer nằm sai phía của lò xo. Spring là mốc xác định vị trí, không phải bộ phận lắp sai.",
        "a": "washer",
        "o": []
       },
       {
        "p": "Which statement best reflects the writer's conclusion?",
        "e": "Đoạn H bảo vệ nghiên cứu chọn lọc vì kết quả có thể giúp phân biệt nhiều vật khác. Tác giả không đòi phục chế toàn bộ hoặc dừng lập danh mục.",
        "a": "A selective experiment can improve recognition across a collection",
        "o": [
         "All objects should be restored to working order",
         "Cataloguing should stop during experimental work",
         "A selective experiment can improve recognition across a collection",
         "Replicas should replace original exhibits"
        ]
       }
      ],
      "start": 26
     }
    ],
    "n": 40
   },
   {
    "name": "Writing",
    "min": 60,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "The table shows the percentage of commuters in Westport who used each main mode of transport in three years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
        "e": "Tổng quan: ô tô giảm mạnh nhưng vẫn đứng đầu năm 2025, trong khi tỷ lệ đi xe đạp tăng gấp ba. Chia thân bài theo xu hướng. Ô tô giảm 18 điểm phần trăm từ 58 xuống 40. Xe buýt tăng 7 điểm rồi giảm 2 điểm, vì vậy không mô tả tăng liên tục. Xe đạp từ 6 lên 18 và vượt đi bộ ở năm cuối. Đi bộ khá ổn định quanh 15–16%. Đây là tỷ lệ người đi làm, không phải số chuyến đi. Không suy diễn nguyên nhân từ bảng.",
        "o": [],
        "min": 150
       }
      ],
      "body": "Mode|2005|2015|2025\nCar|58%|47%|40%\nBus|21%|28%|26%\nBicycle|6%|10%|18%\nWalking|15%|15%|16%",
      "audio": "",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Some people believe that local government should provide free public transport to all residents. Others argue that the money would be better spent on more frequent services. Discuss both views and give your own opinion. Write at least 250 words.",
        "e": "Đề yêu cầu bàn cả hai quan điểm và nêu lựa chọn. Mở bài có thể ưu tiên tăng tần suất, kết hợp miễn vé có mục tiêu. Đoạn một giải thích tiền vé tích lũy ảnh hưởng tới người thu nhập thấp ra sao. Đoạn hai dùng trường hợp công nhân tan ca muộn: miễn phí không giúp được nếu chuyến cuối đã rời bến. So sánh tác động của cùng ngân sách và chốt điều kiện ưu tiên từng giải pháp. Không biến bài thành liệt kê ưu nhược điểm ô tô.",
        "o": [],
        "min": 250
       }
      ],
      "body": "",
      "audio": "",
      "start": 1
     }
    ],
    "n": 2
   },
   {
    "name": "Speaking",
    "min": 13,
    "blocks": [
     {
      "part": 1,
      "qs": [
       {
        "p": "Do you often travel by bus? What can you see on your usual journey? Do you like waiting at stations? How have your travel habits changed since childhood?",
        "e": "Trả lời từng câu trong hai hoặc ba câu ngắn. Dùng hiện tại đơn cho thói quen và used to để so với thời nhỏ. Ví dụ: I used to walk to school, but now I take the bus because my office is across town.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 0
     },
     {
      "part": 2,
      "qs": [
       {
        "p": "Describe a journey that took longer than you expected. Say where you were going, who was with you, what caused the delay and how you felt about it.",
        "e": "Ghi bốn từ khóa trong một phút. Kể theo mốc dự kiến, sự cố, cách ứng phó và kết quả. Phân biệt quá khứ tiếp diễn cho bối cảnh với quá khứ đơn cho sự cố. Kết bằng cảm xúc thay đổi thế nào.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 1
     },
     {
      "part": 3,
      "qs": [
       {
        "p": "Why do people underestimate travel time? Should employers allow flexible starting times? How might reliable transport affect housing choices? Is speed always the best measure of a transport system?",
        "e": "Nêu quan điểm rồi giải thích cơ chế và ví dụ. Phân biệt nhanh với đáng tin cậy: xe chạy 20 phút nhưng đến thất thường có thể kém hữu dụng hơn chuyến cố định 30 phút. Cân nhắc giới hạn của giờ làm linh hoạt ở bệnh viện hoặc nhà máy.",
        "o": []
       }
      ],
      "body": "",
      "audio": "",
      "start": 2
     }
    ],
    "n": 3
   }
  ]
 }
])
 examSlugs.push("toeic-22","ielts-22","ielts-23")
 tests.push({
 "name": "IELTS Academic · Đề độc lập 23",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 30,
   "blocks": [
    {
     "part": 1,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "Good morning, Harbour Costume Library. This is Danny.|Hello, I'd like to borrow costumes for a school play. Our drama teacher said schools could join for free.|That's right. What's the name of the school?|It's Park Hill. Two words. We're based in Barton, just across the river. We used to be in Weston.|And who's going to be responsible for collecting the costumes? I'll need a surname for the register.|I am. It's Keeley. That's K E E L E Y. I'm a parent, actually, not a teacher.|Right. Now what sort of things do you need? We have some lovely uniforms from a production about nurses.|It's set on a fishing boat, so we're looking for jackets. We already have boots, and the children are making hats out of paper.|How many children are taking part?|There are fourteen in the cast, but two of them are playing passengers in modern clothes. So twelve jackets, please. The children are all about eleven years old.|I can do that. The only colour we have in that size is yellow. Would that be a problem?|Better than the brown ones we saw online. What do we pay if membership is free?|There's no hire fee for the first week. We take a deposit of thirty pounds for the whole order. If you want us to do the washing afterwards, that's a further eight pounds.|We can wash them ourselves. Can I collect them on Friday afternoon?|We've got a delivery coming in then. How about Thursday? We're here until six.|Thursday works for me. Is there somewhere I can park?|The main car park is closed, but there's space behind the bakery. Don't use the supermarket spaces, they're for customers only. Walk round to the side door and ring the bell.|Fine. And do I need to bring a letter from the head teacher?|She's already emailed us. Just bring your passport so we can confirm your identity. We'll give you a receipt to keep until you return everything.",
     "recording": "set-44-0",
     "qs": [
      {
       "p": "School's current town: ___",
       "e": "Based in chỉ địa chỉ hiện nay. Weston đi sau used to nên là nơi cũ.",
       "a": "Barton",
       "o": []
      },
      {
       "p": "Collector's surname: ___",
       "e": "Người đến lấy đồ đánh vần K-E-E-L-E-Y. Danny là nhân viên nhận cuộc gọi.",
       "a": "Keeley",
       "o": []
      },
      {
       "p": "Relationship to a pupil: ___",
       "e": "Cụm not a teacher đính chính nghề dễ đoán nhầm. Người gọi tự nhận là phụ huynh.",
       "a": "parent",
       "o": []
      },
      {
       "p": "Items requested: ___",
       "e": "Bối cảnh tàu đánh cá khiến họ cần áo khoác. Ủng đã có và mũ do trẻ tự làm.",
       "a": "jackets",
       "o": []
      },
      {
       "p": "Quantity required (in digits): ___",
       "e": "Trong 14 diễn viên có hai em mặc đồ hiện đại. Lấy 14 trừ 2 được 12, còn 11 là tuổi.",
       "a": "12",
       "o": []
      },
      {
       "p": "Available colour: ___",
       "e": "Only colour in that size giới hạn lựa chọn ở màu vàng. Nâu chỉ là mẫu trên mạng.",
       "a": "yellow",
       "o": []
      },
      {
       "p": "Refundable deposit: £___",
       "e": "Thirty pounds áp dụng cho cả đơn. Tám bảng là phí giặt tùy chọn mà phụ huynh từ chối.",
       "a": "30",
       "o": []
      },
      {
       "p": "Agreed collection day: ___",
       "e": "Đề nghị thứ Sáu trùng giờ giao hàng. Thursday works for me xác nhận lịch thay thế.",
       "a": "Thursday",
       "o": []
      },
      {
       "p": "Parking behind the ___",
       "e": "Bãi chính đóng, siêu thị chỉ dành cho khách mua hàng. Behind chỉ chỗ sau tiệm bánh.",
       "a": "bakery",
       "o": []
      },
      {
       "p": "Proof of identity to bring: ___",
       "e": "Thư hiệu trưởng đã gửi qua email. Hộ chiếu dùng để xác minh, còn biên nhận được cấp sau.",
       "a": "passport",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "Choose ONE answer for each question.",
     "audio": "Welcome to the first day of your placement at Willow Gardens. I'm Mina, and I'll be looking after you for the next fortnight. The gardens used to belong to a hospital. When that moved out of town, a developer offered to turn the site into flats. It was the patients who organised a campaign to keep it open, and today it's run by a charity. We still grow vegetables here, but the produce no longer goes to the hospital kitchen. Instead we send it to a local hostel. You'll notice that the beds are quite high. That allows people to tend them from a seated position. It has nothing to do with the quality of the soil. Now, a couple of practical matters. You'll find your name badges on the table by the window. Please keep them visible so visitors know who they can approach. Lockers are in the basement. You don't need coins, but you do need to choose a code. You'll have to enter it twice. We used to provide lunch, but the kitchen's being repaired this month. There's a cafe over the road, and we've arranged a discount there. Just show your badge before you pay. Let's go through the rota. Every morning starts with a short meeting beside the fountain. If it's raining, we'll meet inside the greenhouse instead. The first job is always to inspect the paths for anything that might cause someone to trip. Leave any damaged tools where they are and tell the supervisor. Don't try to repair them yourself. On Wednesday afternoons we have a group of local artists coming in. They mostly paint flowers, and this week they've asked us to put some benches in the shade. Please do that after lunch, so the grass has time to dry. Finally, you're welcome to take photographs of the plants, but if you'd like to include visitors in a picture, you'll need written permission. Verbal agreement isn't enough, even if the picture is only for your training diary.",
     "recording": "set-44-1",
     "qs": [
      {
       "p": "Who campaigned to keep the gardens open?",
       "e": "It was the patients who nhấn mạnh người vận động. Tổ chức từ thiện chỉ quản lý hiện nay.",
       "a": "Patients",
       "o": [
        "Developers",
        "Patients",
        "Charity workers"
       ]
      },
      {
       "p": "Who receives the vegetables now?",
       "e": "Instead báo hiệu đổi nơi nhận từ bếp bệnh viện sang nhà trọ. Quán chỉ giảm giá bữa trưa.",
       "a": "A hostel",
       "o": [
        "A hospital",
        "A cafe",
        "A hostel"
       ]
      },
      {
       "p": "Why are the beds raised?",
       "e": "Seated position cho phép ngồi chăm cây. Người nói phủ nhận lý do liên quan đất.",
       "a": "To allow seated gardening",
       "o": [
        "To allow seated gardening",
        "To improve the soil",
        "To keep visitors off the plants"
       ]
      },
      {
       "p": "Why must badges be visible to visitors?",
       "e": "Know who they can approach nghĩa là nhận ra người có thể hỏi. Giảm giá là công dụng khác ở quán.",
       "a": "To identify people who can help",
       "o": [
        "To record attendance",
        "To identify people who can help",
        "To prove payment"
       ]
      },
      {
       "p": "What is required to use a locker?",
       "e": "Không cần tiền xu. It trong enter it twice thay cho mã vừa chọn, không phải thẻ.",
       "a": "Entering a code twice",
       "o": [
        "Paying with coins",
        "Entering a code twice",
        "Showing a badge"
       ]
      },
      {
       "p": "Where can trainees obtain a cheaper lunch?",
       "e": "Discount là giảm giá tại quán đối diện. Bếp trong vườn đang sửa, nhà trọ nhận rau.",
       "a": "At a cafe across the road",
       "o": [
        "In the garden kitchen",
        "At a cafe across the road",
        "At the hostel"
       ]
      },
      {
       "p": "Where is the wet-weather meeting?",
       "e": "If it's raining thay đổi điểm họp từ đài phun sang nhà kính. Tầng hầm để tủ đồ.",
       "a": "In the greenhouse",
       "o": [
        "In the greenhouse",
        "By the fountain",
        "In the basement"
       ]
      },
      {
       "p": "What is checked first each day?",
       "e": "First job là tìm vật gây vấp trên lối đi. Dụng cụ hỏng chỉ cần báo khi gặp.",
       "a": "Paths for hazards",
       "o": [
        "Paths for hazards",
        "Tools for damage",
        "Flowers for disease"
       ]
      },
      {
       "p": "Why move the benches after lunch?",
       "e": "So the grass has time to dry giải thích thời điểm. Bóng râm là yêu cầu về vị trí.",
       "a": "To let the grass dry",
       "o": [
        "To wait for the painters to leave",
        "To let the grass dry",
        "To avoid direct sunlight at noon"
       ]
      },
      {
       "p": "What must trainees obtain before photographing visitors?",
       "e": "Written permission bắt buộc ngay cả với ảnh nhật ký. Verbal agreement bị loại rõ ràng.",
       "a": "Written consent",
       "o": [
        "An oral agreement",
        "A training diary",
        "Written consent"
       ]
      }
     ],
     "start": 10
    },
    {
     "part": 3,
     "body": "Choose ONE answer for each question.",
     "audio": "So, Ben, have you finished looking at the recordings of our little experiment in the library?|Yes, and I'm glad you suggested filming the desk. My original idea of asking students how long they waited would have been hopeless. Some of them counted the time they spent choosing books.|I hadn't thought of that. I wanted a record we could both check. When we timed people separately on Monday we got different results.|That's because I stopped my watch when the assistant said hello and you waited until the first book was scanned. We agreed to use the greeting in the end, didn't we?|Yes. But we've had to leave out Tuesday. A school party arrived without warning and the librarian opened a second desk.|Pity. That was our busiest day. What about the students who walked away before anyone served them? I counted seven.|I got nine, but two of those came straight back with their library cards. You're right. Shall we show the results as a line graph?|I'd prefer a bar chart. We're comparing different faculties, not showing a change over time.|Fine. What surprised me was how quickly the engineering students got through the queue. I'd expected them to have the most books.|They did, but almost all of them had their cards ready. The art students tended to start looking for theirs at the desk. I wonder whether the sign asking people to get their cards out was visible from both entrances.|I checked. It's hidden by a pillar if you come in from the courtyard. We could recommend putting another sign there.|Before we recommend anything, why don't we move the existing one for a day and repeat the observations? We'd have to get permission, of course.|I'll speak to the librarian. Can you book the camera again? I know the department wants it back on Friday.|Sure. Oh, our tutor says the report needs a paragraph on ethics. We should say that we recorded hands rather than faces.|And that we'll delete the files as soon as the marks are confirmed. I'll draft that section tonight. Could you check the references? I think one of the dates is wrong.|Yes, I'll compare them with the original articles after my seminar.",
     "recording": "set-44-2",
     "qs": [
      {
       "p": "Why did the student who suggested filming want a recording?",
       "e": "Người đề xuất nói both check sau khi thừa nhận chưa nghĩ đến vấn đề chọn sách. Đó là lý do riêng của Ben.",
       "a": "Both students could verify the observations",
       "o": [
        "Both students could verify the observations",
        "They could count the books at home",
        "It would show how books were selected"
       ]
      },
      {
       "p": "When did they agree to stop timing?",
       "e": "Hai cách bấm giờ ban đầu khác nhau. Use the greeting in the end là quyết định cuối.",
       "a": "At the greeting",
       "o": [
        "At the greeting",
        "At the first scan",
        "When a card was returned"
       ]
      },
      {
       "p": "Why exclude Tuesday?",
       "e": "Đoàn học sinh khiến mở quầy thứ hai, thay đổi điều kiện so với ngày thường. Không có lỗi máy.",
       "a": "An additional desk operated",
       "o": [
        "The camera failed",
        "The library closed early",
        "An additional desk operated"
       ]
      },
      {
       "p": "How many left without returning during observation?",
       "e": "Chín người rời hàng nhưng hai người quay lại với thẻ. Số bỏ hẳn là bảy.",
       "a": "Seven",
       "o": [
        "Seven",
        "Nine",
        "Two"
       ]
      },
      {
       "p": "Why choose a bar chart?",
       "e": "Ben so sánh các khoa, là nhóm phân loại. Biểu đồ đường được đề nghị trước nhưng không cần thể hiện xu hướng.",
       "a": "To compare faculties",
       "o": [
        "To track daily changes",
        "To forecast demand",
        "To compare faculties"
       ]
      },
      {
       "p": "What helped engineering students move quickly?",
       "e": "Họ mượn nhiều sách nhất nhưng chuẩn bị thẻ sẵn. Tìm thẻ ở quầy là thói quen của nhóm mỹ thuật.",
       "a": "They had cards ready",
       "o": [
        "They borrowed fewer books",
        "They had cards ready",
        "They had a separate queue"
       ]
      },
      {
       "p": "What blocks the view from the courtyard?",
       "e": "Hidden by a pillar nêu vật che biển khi đi từ sân vào. Không có bằng chứng về giá sách hay hàng người.",
       "a": "A pillar",
       "o": [
        "A bookcase",
        "A queue",
        "A pillar"
       ]
      },
      {
       "p": "What will they try before making a recommendation?",
       "e": "Thêm biển là đề xuất ban đầu. Ben muốn thử chuyển biển hiện có một ngày rồi quan sát lại trước.",
       "a": "Relocating the sign",
       "o": [
        "Printing more signs",
        "Closing one entrance",
        "Relocating the sign"
       ]
      },
      {
       "p": "Which recording choice protects privacy?",
       "e": "Quay tay thay vì mặt giúp tránh nhận diện người tham gia. Họ vẫn dùng video.",
       "a": "Showing hands only",
       "o": [
        "Filming from the courtyard",
        "Recording only sound",
        "Showing hands only"
       ]
      },
      {
       "p": "What does Ben agree to do after his seminar?",
       "e": "Câu cuối nói compare them with the original articles. Them là tài liệu tham khảo, phần đạo đức do bạn Ben viết.",
       "a": "Check the references",
       "o": [
        "Check the references",
        "Draft the ethics section",
        "Meet the librarian"
       ]
      }
     ],
     "start": 20
    },
    {
     "part": 4,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "When we hear about the study of historical trade, we tend to think of cargo lists or the remains of ships. Today I want to look at a much less obvious source of information, the material people once used to protect fragile objects in transit. Our project began when a museum asked us to examine a collection of glass bottles recovered from a warehouse. Inside the wooden cases, the bottles were separated by bundles of dry grass. The museum wanted to know whether the grass presented a risk to the glass. We were more interested in something caught between the stems. There were hundreds of tiny seeds. Unlike the grass itself, which had been cut into short lengths, the seeds retained features that allowed us to identify individual species. We began by taking samples from the centre of each bundle. Material on the outside might have picked up dust from the warehouse floor. We also kept one bundle entirely intact as a reference for future researchers. To separate the seeds we used a series of sieves, starting with the widest mesh. The smallest specimens were photographed through a microscope. Colour turned out to be a poor guide because the material had darkened with age. The pattern of ridges on the surface proved far more useful. We compared our images with a collection held by the university's department of agriculture. Most species were common throughout the region. One, however, normally grows only in salty ground near the coast. This was unexpected because the factory that made the bottles was well inland. Our first thought was that the factory had bought packing material from a coastal supplier. Then a colleague drew our attention to a set of letters written by a merchant. These described how goods were inspected at the port and sometimes repacked there before being loaded onto ships. We cannot yet tell whether this happened to our bottles. To investigate, we need cases that never reached the port. A recent excavation at the factory has uncovered a cellar containing several damaged cases. If the same coastal species occurs in those, the supplier explanation will gain support. If it is absent, we shall need more evidence before ruling that explanation out. After all, a single factory might have bought grass from several different farms.",
     "recording": "set-44-3",
     "qs": [
      {
       "p": "Building where the bottles were found: ___",
       "e": "Recovered from a warehouse chỉ nơi phát hiện chai ban đầu. Cellar xuất hiện ở đợt khai quật khác.",
       "a": "warehouse",
       "o": []
      },
      {
       "p": "Bundles of dry ___ separated the bottles.",
       "e": "Cỏ khô ngăn các chai va chạm. Seeds là hạt lẫn trong vật liệu này.",
       "a": "grass",
       "o": []
      },
      {
       "p": "Samples came from the ___ of each bundle.",
       "e": "Lấy ở giữa để tránh bụi sàn bám ngoài. Outside là nơi dễ nhiễm bẩn.",
       "a": "centre",
       "o": []
      },
      {
       "p": "One complete bundle was saved as a ___ for later studies.",
       "e": "As a reference chỉ mục đích đối chiếu trong tương lai, không phải mẫu đem tách ngay.",
       "a": "reference",
       "o": []
      },
      {
       "p": "Equipment used to sort out the seeds: a series of ___",
       "e": "Sàng có mắt lưới khác nhau tách hạt. Kính hiển vi dùng ở bước chụp ảnh sau đó.",
       "a": "sieves",
       "o": []
      },
      {
       "p": "A ___ was used to photograph the tiniest specimens.",
       "e": "Smallest specimens tương ứng tiniest. Cụm through a microscope xác định dụng cụ chụp mẫu nhỏ.",
       "a": "microscope",
       "o": []
      },
      {
       "p": "Useful surface features: patterns of ___",
       "e": "Màu sẫm đi theo thời gian nên kém tin cậy. Gờ nổi trên bề mặt giúp nhận dạng loài.",
       "a": "ridges",
       "o": []
      },
      {
       "p": "University department providing comparison material: ___",
       "e": "Bộ sưu tập thuộc khoa nông nghiệp. Bảo tàng là đơn vị khởi đầu dự án, không phải khoa.",
       "a": "agriculture",
       "o": []
      },
      {
       "p": "Occupation of the letter writer: ___",
       "e": "Đồng nghiệp tìm ra thư nhưng written by a merchant cho biết người viết là thương nhân.",
       "a": "merchant",
       "o": []
      },
      {
       "p": "Location of the damaged cases at the factory: a ___",
       "e": "Cuối bài nói hầm tại nhà máy chứa các thùng hỏng. Cảng là nơi có thể đóng gói lại, không phải địa điểm khai quật.",
       "a": "cellar",
       "o": []
      }
     ],
     "start": 30
    }
   ],
   "n": 40
  },
  {
   "name": "Reading",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "body": "A CITY'S FORGOTTEN DOORWAYS\nA. In 1996, while preparing a guide to the riverside district of Norham, local historian Alma Reed noticed a narrow door set into the wall of a furniture shop. There was no handle and, although a number was still visible above it, the door had been painted the same deep blue as the surrounding bricks. Reed assumed it had once provided access to a flat above the shop. A search of the building plans revealed a staircase, just as she had expected. But rather than leading upstairs, it descended below street level.\nB. A map produced by an insurance company in 1882 provided the next clue. Behind the shops ran a line of basement workshops, most of them occupied by people who repaired clocks. The slope of the land meant that, while the workshops lay below the shopping street, their rear windows looked directly out onto a garden at ground level. The light entering through those windows made it possible to work on small components without the expense of burning lamps throughout the day.\nC. Reed wanted to establish how widespread this arrangement had been. She invited residents to send her photographs of similar entrances, asking them to include the pavement in each image. This was important because a distinctive pair of iron strips often survived in the paving even where a doorway had been filled in. The strips had guided the wheels of small carts carrying supplies to the top of the steps. Labourers then carried the contents downstairs by hand.\nD. By the end of the summer Reed had received eighty photographs. Several showed the same site from different angles. Others showed entrances to coal stores, which could be distinguished by a circular opening nearby. After removing these from her list, Reed was left with thirty-one probable workshop entrances. She was able to confirm twenty of them by consulting old rent books, which recorded both the names and the occupations of tenants. The rest remain unverified. A recent suggestion that each should be marked with a permanent plaque has therefore been put on hold.\nE. One unexpected result of the survey was a change in the way the council repairs local streets. Its standard policy had been to discard old paving whenever a water pipe was replaced. Now, in streets known to contain former workshops, contractors photograph the position of any iron strips before lifting the stones. Once the pipe is in place, the original stones are returned to their former positions. The practice adds a few hours to a repair but preserves information that could otherwise disappear in a single afternoon.",
     "audio": "",
     "qs": [
      {
       "p": "Reed first thought the door led to residential accommodation.",
       "e": "A nói Reed tưởng cửa dẫn tới flat, tức căn hộ. Câu hỏi xét suy nghĩ ban đầu chứ không hỏi kết quả tra bản vẽ.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The staircase on the plan led upwards from the street.",
       "e": "A dùng rather than leading upstairs để bác bỏ hướng đi lên. Cầu thang thực tế dẫn xuống dưới mặt phố.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The insurance company employed Reed to prepare the guide.",
       "e": "A nêu Reed soạn sách và B nêu nguồn bản đồ. Không có thông tin ai thuê bà, nên chưa thể khẳng định hoặc phủ định.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Most of the workshops on the map were used for repairing clocks.",
       "e": "B ghi most of them occupied by people who repaired clocks. Most chỉ đa số chứ không nhất thiết toàn bộ.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Workers had to keep lamps burning all day.",
       "e": "B nói ánh sáng tự nhiên giúp tránh chi phí thắp đèn suốt ngày. Điều này trái với ý bắt buộc phải bật đèn cả ngày.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Reed paid residents for every photograph they submitted.",
       "e": "C chỉ nêu lời mời gửi ảnh và yêu cầu về bố cục. Không có dữ kiện về thù lao nên không thể suy ra người dân được trả tiền hay làm miễn phí.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The council now throws away the original paving on all workshop streets during pipe replacement.",
       "e": "E mô tả chính sách cũ bị thay thế. Đá ở các phố có xưởng được đặt lại đúng vị trí, trái với throws away.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Complete the notes. Write ONE WORD from the passage. The rear windows faced a ___.",
       "e": "B nói looked directly out onto a garden. Độ dốc cho phép cửa sổ phía sau ngang mặt vườn.",
       "a": "garden",
       "o": []
      },
      {
       "p": "Residents had to include the ___ in their photographs.",
       "e": "C nêu rõ include the pavement. Mục đích là tìm dấu vết ngay cả khi cửa đã bị xây kín.",
       "a": "pavement",
       "o": []
      },
      {
       "p": "Iron strips once guided the wheels of small ___.",
       "e": "C phân biệt xe chở hàng tới đầu cầu thang với người khuân hàng xuống. Sau small cần danh từ số nhiều carts.",
       "a": "carts",
       "o": []
      },
      {
       "p": "A circular opening indicated a store for ___.",
       "e": "D mô tả dấu hiệu nhận diện coal stores. Chỗ trống sau for cần vật liệu được cất giữ.",
       "a": "coal",
       "o": []
      },
      {
       "p": "Rent books listed tenants' names and ___.",
       "e": "D nêu hai trường names và occupations. Nghề của người thuê giúp xác định căn hầm có phải xưởng hay không.",
       "a": "occupations",
       "o": []
      },
      {
       "p": "Contractors lift the original ___ and then put them back.",
       "e": "E cho biết original stones được trả về vị trí cũ sau khi thay ống. Strips là dải sắt được chụp lại vị trí.",
       "a": "stones",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "WHEN BIRDS LISTEN TO THEIR NEIGHBOURS\nA. A bird searching the ground for insects can spend only a fraction of its time looking up. One way of reducing the risk of a surprise attack is to feed in a group. If one member spots a predator, a warning call can send the entire group into cover. In a woodland, however, a bird may be surrounded not by members of its own species but by a shifting collection of quite different neighbours. How does it know which of their many sounds deserve attention?\nB. Early experiments offered a tempting answer. The alarm calls of several unrelated birds were found to share certain acoustic properties. They were high in pitch and changed little in frequency over time. Researchers suggested that these features made it hard for a hunting animal to locate the caller. A useful side effect, they argued, was that a bird might recognise danger in an unfamiliar call simply because it resembled its own alarm. Yet fieldworkers also reported birds fleeing in response to harsh, rapidly changing sounds quite unlike anything they produced themselves.\nC. To explore this puzzle, a team working in two valleys chose a local species of finch that lived in both places. A second species, a small thrush with a particularly rough alarm call, occurred only in the eastern valley. The researchers played recordings of the thrush to finches in each valley. Eastern finches usually flew into nearby shrubs. Western birds generally carried on feeding. Both populations reacted strongly to recordings of their own alarm, ruling out the possibility that western birds were simply less alert.\nD. Perhaps the two finch populations had inherited different responses over generations. To investigate an alternative, the researchers introduced an entirely artificial whistle to the western valley. For four days they played it immediately before a familiar alarm call. At a separate set of feeding sites, birds heard both sounds equally often but at unrelated times. On the fifth day, the whistle alone was enough to interrupt feeding at the first set of sites. At the other sites it attracted little interest. Mere exposure to an unusual noise, then, did not account for the change.\nE. An important qualification concerns what the birds had actually learnt. The experiment did not establish that they associated the whistle with a particular predator. They might simply have learnt that it predicted another sound which would cause their companions to leave. For a small bird, suddenly finding itself alone in an exposed place may be reason enough to take flight. Distinguishing these explanations would require observations of individual birds in the absence of companions, a situation in which normal feeding behaviour is difficult to reproduce.\nF. These findings have attracted the attention of conservation teams releasing birds bred in protected enclosures. Such birds may know the alarms of their own species yet be unfamiliar with the local community at a release site. A short period of carefully timed sound training could help. Before adopting it routinely, however, teams would need to know how long the effects persist. A response lasting a few days in an experiment might be of little benefit to a bird released several weeks after training.",
     "audio": "",
     "qs": [
      {
       "p": "Which paragraph mentions a potential application for birds raised in captivity? Write A–F.",
       "e": "F nêu protected enclosures và đề xuất luyện nghe trước khi thả. Đây là ứng dụng bảo tồn, không phải thí nghiệm ở thung lũng.",
       "a": "F",
       "o": []
      },
      {
       "p": "Which paragraph describes similarities in the sounds made by unrelated species? Write A–F.",
       "e": "B so sánh cao độ và tần số ít biến đổi của tiếng báo động ở các loài không gần họ.",
       "a": "B",
       "o": []
      },
      {
       "p": "Which paragraph identifies a practical difficulty in testing birds alone? Write A–F.",
       "e": "Cuối E cho biết khó tái tạo hành vi kiếm ăn bình thường khi không có đồng loại bên cạnh.",
       "a": "E",
       "o": []
      },
      {
       "p": "Which paragraph describes a difference in the geographical distribution of two species? Write A–F.",
       "e": "C nêu finch ở cả hai thung lũng còn thrush chỉ có ở phía đông. Đây là cơ sở so sánh kinh nghiệm nghe.",
       "a": "C",
       "o": []
      },
      {
       "p": "Which paragraph explains a conflict between feeding and watching for danger? Write A–F.",
       "e": "A mở đầu bằng việc chim nhìn xuống tìm côn trùng nên chỉ có ít thời gian nhìn lên phát hiện kẻ săn mồi.",
       "a": "A",
       "o": []
      },
      {
       "p": "Which paragraph describes two arrangements of the same sounds in time? Write A–F.",
       "e": "D giữ số lần phát như nhau nhưng đổi quan hệ thời gian giữa tiếng huýt và tiếng báo động quen thuộc.",
       "a": "D",
       "o": []
      },
      {
       "p": "Why might a steady high call be advantageous?",
       "e": "B nói kẻ săn khó xác định vị trí con phát tiếng. Không có so sánh khoảng cách truyền âm hay số lượng chim.",
       "a": "It may hide the caller's location",
       "o": [
        "It travels further in rain",
        "It attracts insects",
        "It may hide the caller's location",
        "It signals the size of the group"
       ]
      },
      {
       "p": "What challenged the early explanation?",
       "e": "Cuối B nêu phản ứng với tiếng thô, thay đổi nhanh. Nếu chỉ dựa vào sự giống nhau thì khó giải thích hiện tượng này.",
       "a": "Birds reacted to alarms unlike their own",
       "o": [
        "Birds ignored all unfamiliar species",
        "All birds produced identical warnings",
        "Birds reacted to alarms unlike their own",
        "Predators copied the calls"
       ]
      },
      {
       "p": "Why play the finches' own alarm in both valleys?",
       "e": "C cho biết cả hai nhóm phản ứng mạnh với tiếng của loài mình, loại trừ giả thuyết chim phía tây kém cảnh giác nói chung.",
       "a": "To check whether one population was generally less responsive",
       "o": [
        "To encourage the thrush to move west",
        "To test the loudest speaker",
        "To check whether one population was generally less responsive",
        "To measure how often finches sang"
       ]
      },
      {
       "p": "What was the main finding on day five?",
       "e": "D so hai nhóm nghe cùng số lần nhưng chỉ nhóm nghe tín hiệu nối tiếp thay đổi hành vi. Yếu tố quyết định là trình tự.",
       "a": "The sequence of sounds mattered",
       "o": [
        "Every bird ignored the whistle",
        "Hearing the whistle frequently was sufficient",
        "The whistle attracted predators",
        "The sequence of sounds mattered"
       ]
      },
      {
       "p": "What alternative explanation is offered for leaving a feeding site?",
       "e": "E giải thích việc ở lại một mình nơi trống trải đã đủ nguy hiểm. Không nhất thiết chim nhận ra loài săn mồi cụ thể.",
       "a": "Avoiding isolation",
       "o": [
        "Avoiding isolation",
        "Seeking a mate",
        "Moving towards a predator",
        "Looking for richer food"
       ]
      },
      {
       "p": "What remains unclear for conservation teams?",
       "e": "F đặt câu hỏi hiệu quả còn kéo dài bao lâu vì thời điểm thả có thể cách buổi huấn luyện vài tuần.",
       "a": "How long the learned response lasts",
       "o": [
        "Whether wild birds ever give alarms",
        "How long the learned response lasts",
        "Which valley has thrushes",
        "How to create a recording"
       ]
      },
      {
       "p": "Which title best captures the research described?",
       "e": "Bài chuyển từ giả thuyết âm thanh giống nhau sang bằng chứng học qua liên kết, xuyên suốt là cách nhận biết tín hiệu báo động.",
       "a": "Learning the significance of other birds' signals",
       "o": [
        "How finches choose nesting materials",
        "The decline of woodland insects",
        "Learning the significance of other birds' signals",
        "Breeding a quieter thrush"
       ]
      }
     ],
     "start": 13
    },
    {
     "part": 3,
     "body": "THE TROUBLE WITH A PERFECT REPLICA\nA. A visitor to a reconstructed kitchen in a museum might reasonably assume that the arrangement of its contents reflects the best available historical evidence. The copper pans hang in descending order of size, the table stands squarely beneath the window and not a single utensil is missing. There is pleasure in such completeness. Yet the very confidence with which the room presents itself can obscure the difference between what is known and what has merely been decided.\nB. Consider a house for which a detailed inventory survives. At first sight the document appears to offer everything a designer needs. On closer inspection, however, its purpose becomes important. If drawn up to settle a debt, it may list only goods likely to fetch a worthwhile price at auction. A battered wooden spoon could have been used more frequently than any of the metal implements mentioned in the document and still have escaped the attention of the person compiling it. An accurate reproduction of the list could therefore produce a misleading picture of work in the room.\nC. Paintings supply another sort of evidence. They show relationships between things that lists rarely capture. A jug beside a basin suggests a particular use, while a chair pushed against a door may tell us something about privacy. But an artist might have moved the jug to catch the light or added the chair to balance an otherwise empty corner. To treat a painting as a photograph is to ignore these choices. Even photographs, of course, may have been carefully staged.\nD. Some curators respond by displaying only items whose presence is beyond dispute. This sounds admirably cautious until one considers what an empty space communicates. A kitchen stripped of its cheap, perishable equipment can suggest a level of poverty for which there is no evidence. Moreover, a visitor has no way of knowing whether a bare shelf reflects a gap in the historical record or an actual shortage of possessions. Refusing to speculate does not prevent the public from drawing conclusions.\nE. An experiment in a small maritime museum offers a different approach. On alternate weekends the museum presented two arrangements of the same cabin. In one, a folding table was left open and set for a meal. In the other, it was secured against the wall and a hammock stretched across the space it had occupied. Both arrangements were consistent with the surviving fittings. At the exit visitors were shown a drawing of the version they had not seen and asked what evidence might help them decide between the two.\nF. The most interesting answers questioned the premise of the exercise. Perhaps, visitors suggested, the cabin changed during the course of a day. Some pointed to wear around a hinge as evidence of repeated movement. Others wanted to know whether the crew worked in shifts. The experiment did not settle the history of the cabin. Its achievement was to turn apparently incidental details into matters worth investigating. A hinge that might otherwise have passed unnoticed became a possible source of information about the organisation of life aboard ship.\nG. Few institutions can afford to rebuild a room every weekend. Nor is it necessary to surround every object with a lengthy account of competing interpretations. A single drawing, placed where a visitor can compare it with the display, may be enough to introduce a productive doubt. The point is not to persuade visitors that every account is equally plausible. Evidence imposes real limits. It is to make the act of interpretation visible, so that the finished room becomes the beginning of an enquiry rather than its end.",
     "audio": "",
     "qs": [
      {
       "p": "Do the following claims agree with the writer? A convincing display can disguise uncertainty.",
       "e": "A đối lập vẻ chắc chắn của căn phòng với ranh giới giữa điều đã biết và lựa chọn của người dựng. Disguise tương ứng obscure.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "An inventory produced to settle a debt necessarily includes the most frequently used objects.",
       "e": "B đưa phản ví dụ chiếc thìa dùng rất thường xuyên nhưng ít giá trị bán đấu giá, nên có thể bị bỏ qua.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The inventory discussed was compiled by a professional auctioneer.",
       "e": "B giả định mục đích xử lý nợ nhưng không cho biết nghề người lập danh sách. Auction không xác định người viết là đấu giá viên.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Paintings may reveal connections between objects that inventories omit.",
       "e": "C nói tranh thể hiện quan hệ hiếm thấy trong danh sách, chẳng hạn bình đặt bên chậu gợi cách sử dụng.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Photographs are always free from deliberate arrangement.",
       "e": "C nói ngay cả ảnh cũng có thể được dàn dựng. May have been staged bác bỏ khẳng định tuyệt đối always free.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Most visitors preferred the version with the open table.",
       "e": "E và F ghi nhận cách khách lý giải cách bố trí, không có khảo sát sở thích hoặc tỷ lệ thích từng phiên bản.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The author believes all interpretations deserve equal weight.",
       "e": "G nói rõ không phải mọi cách giải thích đều thuyết phục ngang nhau. Chứng cứ giới hạn những giả thuyết có thể chấp nhận.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "What does the spoon illustrate?",
       "e": "B phân biệt giá trị sử dụng với giá bán. Danh sách thu hồi nợ thiên về đồ bán được tiền, không phản ánh mức độ sử dụng.",
       "a": "A bias towards objects with monetary value",
       "o": [
        "A change in cooking techniques",
        "A decline in the use of wood",
        "A bias towards objects with monetary value",
        "A shortage of skilled labour"
       ]
      },
      {
       "p": "Why might an artist add a chair?",
       "e": "C dùng balance an otherwise empty corner. Cân bằng khoảng trống là lý do bố cục chứ không phải chứng cứ về chủ nhà.",
       "a": "To improve the composition",
       "o": [
        "To document the cost of furniture",
        "To improve the composition",
        "To conceal a damaged wall",
        "To indicate the owner's occupation"
       ]
      },
      {
       "p": "What is the risk of using only undisputed objects?",
       "e": "D nói thiếu đồ dễ hỏng có thể khiến khách tưởng gia đình nghèo. Lỗ hổng tư liệu không đồng nghĩa thiếu tài sản.",
       "a": "Visitors may infer a shortage that never existed",
       "o": [
        "Visitors may confuse two museums",
        "Visitors may infer a shortage that never existed",
        "The room may be too crowded",
        "The exhibits may deteriorate faster"
       ]
      },
      {
       "p": "What was unchanged across the two cabin displays?",
       "e": "E cho biết cả hai đều phù hợp với các bộ phận cố định còn lại. Bàn và võng thay đổi, hình tại lối ra mô tả phiên bản khác với bản vừa xem.",
       "a": "The physical fittings supporting each interpretation",
       "o": [
        "The position of the table",
        "The presence of a hanging hammock",
        "The view offered at the exit of the other arrangement",
        "The physical fittings supporting each interpretation"
       ]
      },
      {
       "p": "How did some visitors challenge the question?",
       "e": "F cho rằng căn phòng thay đổi theo giờ trong ngày. Như vậy không nhất thiết chỉ một trong hai cách là đúng.",
       "a": "They proposed that both arrangements were used at different times",
       "o": [
        "They denied that the room was a cabin",
        "They asked for the furniture to be removed",
        "They refused to consider the drawing",
        "They proposed that both arrangements were used at different times"
       ]
      },
      {
       "p": "Why was the hinge significant?",
       "e": "F liên hệ vết mòn với thao tác lặp lại. Đó là dấu hiệu bàn thường được gập mở, không xác định niên đại.",
       "a": "Its condition suggested regular movement",
       "o": [
        "It provided an exact date for the ship",
        "It showed the table was permanently open",
        "It identified the maker of the hammock",
        "Its condition suggested regular movement"
       ]
      },
      {
       "p": "What does the writer ultimately recommend?",
       "e": "G đề xuất bản vẽ đối chiếu để khách nhận ra quá trình diễn giải. Không cần dựng lại hàng tuần hay xóa bỏ lời giải thích.",
       "a": "Showing how evidence can lead to alternative reconstructions",
       "o": [
        "Replacing all displays with inventories",
        "Changing every exhibit weekly",
        "Eliminating explanations from exhibitions",
        "Showing how evidence can lead to alternative reconstructions"
       ]
      }
     ],
     "start": 26
    }
   ],
   "n": 40
  },
  {
   "name": "Writing",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "The table shows the percentage of households growing food in three types of neighbourhood in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
       "e": "Tổng quan cần chỉ ra nông thôn luôn dẫn đầu dù giảm, còn hai vùng đô thị tăng. Nội thành tăng 18 điểm phần trăm, từ 8% lên 26%, nhanh hơn ngoại ô chỉ tăng 6 điểm. Nông thôn giảm 14 điểm. Khoảng cách cao nhất và thấp nhất thu hẹp từ 53 xuống 21 điểm. Không cộng ba tỷ lệ vì mẫu số là từng khu vực. Tránh suy đoán nguyên nhân khi bảng không cung cấp.",
       "o": [],
       "min": 150
      }
     ],
     "body": "Area|2005|2015|2025\nInner city|8%|14%|26%\nSuburbs|32%|35%|38%\nRural areas|61%|53%|47%",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Some people think that every secondary school student should spend time working in a local business as part of their education. Others believe that this time is better spent on academic subjects. Discuss both views and give your own opinion. Write at least 250 words.",
       "e": "Đề yêu cầu bàn cả hai quan điểm và nêu lập trường. Có thể ủng hộ thực tập ngắn có giám sát. Phân tích việc trực tiếp kiểm hàng giúp hiểu sai số và giao tiếp trong nhóm. Đối chiếu với học sinh cần giờ ôn nền tảng, nhất là khi nơi thực tập chỉ giao việc vặt. Kết luận bằng điều kiện như mục tiêu học tập cụ thể và phản hồi của người hướng dẫn. Nhớ xử lý từ every thay vì chỉ nói về học sinh trường nghề.",
       "o": [],
       "min": 250
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    }
   ],
   "n": 2
  },
  {
   "name": "Speaking",
   "min": 13,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "What can you see from your window? Do you enjoy growing things? How often do you visit a market? What do you usually buy there?",
       "e": "Mỗi câu trả lời trực tiếp rồi thêm một chi tiết. Ví dụ: I go on Sunday mornings because that's when the growers bring in fresh herbs. Dùng hiện tại đơn cho thói quen và giới từ on với ngày.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Describe a practical skill you learnt from someone outside school. Say what it was, who taught you, how you practised it and why it has been useful. Prepare for one minute and speak for one to two minutes.",
       "e": "Chọn một kỹ năng cụ thể như chỉnh phanh xe. Kể lần được hướng dẫn, lỗi mắc khi thử, cách sửa và một dịp tự áp dụng. Dùng quá khứ cho lần học và hiện tại hoàn thành cho ích lợi kéo dài đến nay.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    },
    {
     "part": 3,
     "qs": [
      {
       "p": "Which practical skills should schools teach? Why do some people prefer learning from videos? How might employers support young people with no work experience? Should practical skills be assessed through written exams?",
       "e": "So sánh kiến thức và thao tác. Video cho phép tua lại nhưng không tự sửa tư thế sai. Doanh nghiệp có thể giao việc nhỏ kèm người hướng dẫn. Bài viết kiểm tra quy trình an toàn, còn làm mẫu cho thấy người học có thực hiện được hay không.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 2
    }
   ],
   "n": 3
  }
 ]
})
 examSlugs.push("ielts-24")
 tests.push({
 "name": "IELTS Academic · Đề độc lập 24",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 30,
   "blocks": [
    {
     "part": 1,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "Northside Repairs, can I help you?|Yes, I've got an old sewing machine that belonged to my grandmother. It still runs but the stitches keep coming out uneven. Is that something you could look at?|Of course. We usually ask people to bring machines in, but we can visit you if it's built into a desk.|It is. I'd appreciate a visit. My surname's Haines. That's H A I N E S. You might have my details from last year when you fixed my iron.|Yes, here we are. Still at number seventeen, Maple Street?|We've moved round the corner to Willow Road. It's number seventy, seven zero, opposite the playground. There's a narrow entrance beside the florist, and our house is at the end of the drive.|Can the engineer leave her van on the drive?|My neighbour needs to get through. There's free parking behind the cinema, though.|Fine. What's the make of the machine?|The word Princess is painted on the lid, but the plate underneath says Falcon. Is that the one you need?|Yes, the manufacturer's name on the plate. Do you know when it was last serviced?|In March, two years ago. I changed the needle yesterday, but that made no difference.|Well, the call-out fee is forty pounds. That includes the first half hour. After that it's twenty pounds per half hour, plus parts. We'll check with you before doing anything extra.|Sounds fair. Would Tuesday be possible?|We're fully booked until Wednesday. I could offer you Thursday morning or Friday afternoon.|I'll be at work on Thursday, so Friday, please. Could you ask her to come after two? That's when I finish teaching.|I'll put you down for three. Please have a piece of the fabric you normally use ready for her to test the machine on. She'll bring her own thread.|No problem. Can I pay by card?|Our portable terminal is being repaired, so for home visits this week we're asking for cash. I'll email you a receipt afterwards.",
     "recording": "set-45-0",
     "qs": [
      {
       "p": "Customer's surname: ___",
       "e": "Khách đánh vần H A I N E S. Giữ chữ i sau a và chữ s cuối họ.",
       "a": "Haines",
       "o": []
      },
      {
       "p": "House number in Willow Road (digits): ___",
       "e": "Số 17 thuộc địa chỉ cũ ở Maple Street. Seven zero xác nhận số mới là 70.",
       "a": "70",
       "o": []
      },
      {
       "p": "Free parking behind the ___",
       "e": "Không đỗ ở lối xe vào vì hàng xóm cần đi qua. Tiệm hoa là mốc tìm nhà, rạp phim mới là nơi đỗ xe.",
       "a": "cinema",
       "o": []
      },
      {
       "p": "Manufacturer on the plate: ___",
       "e": "Princess chỉ in trên nắp. Người nhận lịch hỏi tên nhà sản xuất trên tấm nhãn bên dưới.",
       "a": "Falcon",
       "o": []
      },
      {
       "p": "Month of last service: ___",
       "e": "In March, two years ago chỉ lần bảo dưỡng. Yesterday chỉ thời điểm thay kim.",
       "a": "March",
       "o": []
      },
      {
       "p": "Part replaced yesterday: ___",
       "e": "Khách đã thay kim nhưng mũi may vẫn không đều. Thread là chỉ thợ mang theo.",
       "a": "needle",
       "o": []
      },
      {
       "p": "Initial call-out charge in pounds (digits): ___",
       "e": "Forty pounds gồm nửa giờ đầu. Twenty pounds chỉ áp dụng mỗi nửa giờ tiếp theo.",
       "a": "40",
       "o": []
      },
      {
       "p": "Agreed day of visit: ___",
       "e": "Thứ Ba kín lịch. Khách phải làm việc thứ Năm nên xác nhận chiều thứ Sáu.",
       "a": "Friday",
       "o": []
      },
      {
       "p": "Customer to supply a sample of ___",
       "e": "A piece of the fabric là mẫu vải để thử. Thợ tự chuẩn bị chỉ nên không điền thread.",
       "a": "fabric",
       "o": []
      },
      {
       "p": "Payment method for this visit: ___",
       "e": "Máy thanh toán thẻ đang sửa nên chỉ dùng tiền mặt tuần này. Email là cách nhận hóa đơn.",
       "a": "cash",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "Choose ONE answer for each question.",
     "audio": "I'm delighted you've joined our community cinema. This evening I'd like to explain how our screenings work. If you've been here before, you'll remember the entrance on Market Street. That's now an emergency exit only. For regular admission please use the doors facing the canal. We made the change because queues on Market Street were blocking the entrance to a medical practice. Our Friday programme is chosen by members. A few people have asked whether the committee makes a shortlist. In fact, any member can suggest a film. We check that we can obtain permission to show it, and then it goes to a vote. Each member has one vote, regardless of how many tickets they usually buy. Saturday afternoons are rather different. We show films for families, and we keep the lights on at a low level. That way, children who want to move around can see the steps. The volume is also lower than usual. We've had requests to provide cushions, but we don't have room to store them, so do bring your own. For those of you interested in volunteering, the most urgent need is for people to check tickets. Several of our regular helpers have started evening classes. You won't be handling money, since all sales take place online. A member of staff will show you how to operate the scanner. You'll also be asked to count the people entering the hall. The scanner records tickets rather than individuals, and one family ticket can cover up to five people. After the show, please take any property left behind to the office. We used to keep it at the ticket desk, but that area isn't secure. Finally, next month we'll be showing several short films made by students. The directors will join us for a discussion afterwards. Please submit questions in advance using the form on our website. We've tried taking questions from the floor, but the microphone takes ages to pass around and we only have the hall until ten.",
     "recording": "set-45-1",
     "qs": [
      {
       "p": "Where should members normally enter?",
       "e": "Regular admission chỉ lối vào thông thường hướng ra kênh. Cửa phố Market chỉ dùng thoát hiểm.",
       "a": "Through the canal doors",
       "o": [
        "Through the canal doors",
        "From Market Street",
        "Through the medical practice"
       ]
      },
      {
       "p": "Why did the entrance change?",
       "e": "Blocking the entrance to a medical practice nghĩa là chắn lối phòng khám. Không đề cập lũ hay thay màn hình.",
       "a": "Queues obstructed another building",
       "o": [
        "The canal flooded",
        "Queues obstructed another building",
        "The cinema needed a larger screen"
       ]
      },
      {
       "p": "What happens before a suggested film goes to a vote?",
       "e": "Check permission là kiểm tra quyền chiếu. Người nói bác ý có danh sách sơ tuyển của ban điều hành.",
       "a": "Screening rights are checked",
       "o": [
        "The committee ranks the films",
        "Screening rights are checked",
        "Tickets go on sale"
       ]
      },
      {
       "p": "How many votes does a frequent ticket buyer have?",
       "e": "Regardless of how many tickets loại cách tính theo số vé. Năm người là giới hạn của vé gia đình.",
       "a": "One",
       "o": [
        "One",
        "One per ticket",
        "Five"
       ]
      },
      {
       "p": "Why are lights left on for family films?",
       "e": "Câu That way nêu mục đích nhìn rõ bậc thang khi di chuyển. Không phải để giữ trẻ ngồi yên.",
       "a": "To help children see the steps",
       "o": [
        "To help staff sell food",
        "To help children see the steps",
        "To discourage movement"
       ]
      },
      {
       "p": "Why should audiences bring their own cushions?",
       "e": "Don't have room to store them nói đến thiếu chỗ cất, không phải thiếu chỗ ngồi.",
       "a": "There is insufficient storage",
       "o": [
        "There is insufficient storage",
        "Bookings have increased",
        "The cushions are being washed"
       ]
      },
      {
       "p": "What volunteer job needs filling most urgently?",
       "e": "Most urgent need xác định công việc kiểm vé. Không thu tiền vì mọi giao dịch thực hiện trực tuyến.",
       "a": "Checking tickets",
       "o": [
        "Collecting payments",
        "Choosing Saturday films",
        "Checking tickets"
       ]
      },
      {
       "p": "Why count visitors manually?",
       "e": "Máy đếm vé chứ không đếm người. Một vé gia đình có thể cho năm người vào nên cần đếm riêng.",
       "a": "One ticket can admit several people",
       "o": [
        "The scanner is broken",
        "Some people pay at the door",
        "One ticket can admit several people"
       ]
      },
      {
       "p": "Where should lost belongings be taken?",
       "e": "Quầy vé là vị trí cũ đã bỏ vì thiếu an toàn. Sau buổi chiếu phải mang tới văn phòng.",
       "a": "The office",
       "o": [
        "The ticket desk",
        "The screening room",
        "The office"
       ]
      },
      {
       "p": "Why request questions online in advance?",
       "e": "Việc chuyền micro tốn thời gian trong khi chỉ dùng phòng tới mười giờ. Đạo diễn vẫn tham dự.",
       "a": "Passing a microphone wastes limited time",
       "o": [
        "The directors cannot attend",
        "Students need to translate them",
        "Passing a microphone wastes limited time"
       ]
      }
     ],
     "start": 10
    },
    {
     "part": 3,
     "body": "Choose ONE answer for each question.",
     "audio": "How's the project on restaurant menus going, Asha?|Well, Tom, I finally got permission to use the dining room at the college. I nearly gave up because the manager was worried we'd slow down service.|Did you tell him the customers would already have ordered before you spoke to them?|Yes, that settled it. We're going to show each person two menus with the same dishes and ask which one they'd prefer to order from.|I thought we were changing the prices on one of them.|That was the original plan. But our tutor pointed out that if we changed the prices as well as the descriptions we wouldn't know which change mattered.|Right. So one version just names the ingredients, and the other says where they come from. Have you chosen the dishes?|Yes. I dropped the soup because the ingredients change every morning. We've got three salads and two sandwiches.|Should we ask everyone who comes in at lunchtime?|I don't think we could manage that. Let's approach every fourth customer. If someone refuses, we'll note that and wait for the next fourth person.|Fine. I tried the questionnaire on my flatmates. They had no difficulty with the first page, but the last question took ages. They couldn't remember how much they'd spent on eating out last month.|Could we ask about the last seven days instead?|That should help. There's another thing. If people see the local menu first, might they just choose it because it's the first one they read?|We could alternate the order. I'll put a small dot on the back of the version we show first so we can check for that effect.|Good. And shall we offer them a free drink for taking part?|I'd rather not. We'd have to pay for it ourselves. The manager did offer us some vouchers for the bakery, though.|Let's use those. I'll collect them on Monday. Are you still happy to enter the data?|Yes, if you can write up the method. I'll send you my notes tonight.|Deal. We should mention that students aren't necessarily typical of people who eat in restaurants elsewhere.|Definitely. That's a limitation, even if we get hundreds of responses.",
     "recording": "set-45-2",
     "qs": [
      {
       "p": "What reassured the dining room manager?",
       "e": "Sau câu hỏi về việc chỉ tiếp cận sau khi gọi món, Asha nói that settled it. Điều này giải quyết lo ngại chậm phục vụ.",
       "a": "Customers would have already ordered",
       "o": [
        "Customers would have already ordered",
        "The researchers would serve food",
        "The study would take place outside"
       ]
      },
      {
       "p": "Why keep prices identical?",
       "e": "Giảng viên chỉ ra nếu đổi hai yếu tố cùng lúc thì không xác định được tác động riêng của mô tả.",
       "a": "To isolate the effect of descriptions",
       "o": [
        "To isolate the effect of descriptions",
        "To avoid printing costs",
        "To comply with a legal requirement"
       ]
      },
      {
       "p": "What extra detail does one menu provide?",
       "e": "Where they come from là nguồn gốc nguyên liệu. Cả hai bản đều nêu nguyên liệu nên điểm khác nằm ở xuất xứ.",
       "a": "The origin of ingredients",
       "o": [
        "The origin of ingredients",
        "The weight of servings",
        "The time needed for cooking"
       ]
      },
      {
       "p": "Why exclude soup?",
       "e": "Every morning cho biết thành phần không ổn định, khiến so sánh qua các ngày khó nhất quán.",
       "a": "Its ingredients vary daily",
       "o": [
        "Its ingredients vary daily",
        "It is too expensive",
        "It is unavailable at lunchtime"
       ]
      },
      {
       "p": "Which customer will be approached after a refusal?",
       "e": "Wait for the next fourth person duy trì quy tắc lấy mẫu, không hỏi ngay khách liền sau.",
       "a": "The fourth subsequent customer",
       "o": [
        "The very next person",
        "The fourth subsequent customer",
        "The last person of the day"
       ]
      },
      {
       "p": "What difficulty did the flatmates have?",
       "e": "Họ không nhớ chi tiêu ăn ngoài tháng trước. Bảy ngày là khoảng thời gian rút ngắn được đề xuất.",
       "a": "Recalling spending over a month",
       "o": [
        "Understanding the first page",
        "Recalling spending over a month",
        "Recognising local produce"
       ]
      },
      {
       "p": "How will the students address a possible order effect?",
       "e": "Đổi thứ tự giúp kiểm tra thiên lệch chọn bản đầu. Dấu chấm chỉ để ghi nhận bản nào được xem trước.",
       "a": "Alternate which menu comes first",
       "o": [
        "Always start with the local menu",
        "Show only one menu",
        "Alternate which menu comes first"
       ]
      },
      {
       "p": "What will participants receive?",
       "e": "Đồ uống bị loại vì phải tự trả tiền. Tom đồng ý lấy phiếu tiệm bánh vào thứ Hai.",
       "a": "Bakery vouchers",
       "o": [
        "Bakery vouchers",
        "Free drinks",
        "Cash"
       ]
      },
      {
       "p": "What will Asha do with the findings?",
       "e": "Asha trả lời Yes khi Tom hỏi về nhập dữ liệu và giao Tom viết phương pháp. Tom nhận lấy phiếu.",
       "a": "Enter the data",
       "o": [
        "Enter the data",
        "Write the methods section",
        "Collect vouchers"
       ]
      },
      {
       "p": "What limitation do both students accept?",
       "e": "Sinh viên có thể không đại diện cho khách nhà hàng nói chung. Nhiều phản hồi cũng không tự khắc phục thiên lệch này.",
       "a": "The sample may not represent other diners",
       "o": [
        "The questionnaires have no final question",
        "The dishes have different prices",
        "The sample may not represent other diners"
       ]
      }
     ],
     "start": 20
    },
    {
     "part": 4,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "Today we're going to look at the way archaeologists investigate the use of wooden tools. In particular, we'll consider a collection of paddles found during the construction of a road across an area of wetland. At first the excavators thought they had uncovered the remains of a fence. The objects lay in a remarkably straight line, and only the narrow ends were visible. Once the surrounding mud had been removed, however, the broad blades could be seen. The wood had survived because the soil contained very little oxygen. On exposure to air the blades began to crack, so the team kept them in tanks of water until conservation work could begin. The most striking feature was a series of parallel scratches on one face of each blade. Some researchers argued that these marks had been made by sand as the paddles were pushed through shallow water. Others thought that the tools had been used to stir a thick mixture, perhaps during the preparation of food. To explore these possibilities, the team made copies from the same kind of wood, ash. They used stone tools to shape the copies because modern steel blades would have left a different surface. Before the trials began, every copy was photographed under identical lighting. One group then spent several mornings moving a boat through a shallow channel. A second group stirred a mixture of grain and water in large pots. A third set of copies was left unused in the workshop. This last group proved particularly valuable. Several marks that appeared to be new were also visible on the unused copies. They were the result of the wood shrinking as it dried. Once these had been excluded, the closest match to the ancient scratches came from the paddles used in the channel. There was one important difference. On the ancient tools the scratches extended much further up the blade. The team now suspects that the original users were standing rather than sitting in their boats. That would have changed the angle at which the blades entered the water. The next experiment will test this idea by filming volunteers from the bank. A grid painted on the side of the boat will allow the team to measure the depth of each stroke.",
     "recording": "set-45-3",
     "qs": [
      {
       "p": "The objects were discovered during construction of a ___.",
       "e": "Construction of a road là hoạt động làm lộ hiện vật. Wetland chỉ khu vực thi công.",
       "a": "road",
       "o": []
      },
      {
       "p": "The first interpretation was that the objects formed a ___.",
       "e": "Hàng thẳng chỉ lộ phần hẹp khiến người khai quật ban đầu tưởng hàng rào. Paddles là kết luận sau khi gạt bùn.",
       "a": "fence",
       "o": []
      },
      {
       "p": "The soil contained very little ___.",
       "e": "Very little oxygen là điều kiện giúp gỗ tồn tại lâu. Water được dùng sau khi đào lên.",
       "a": "oxygen",
       "o": []
      },
      {
       "p": "Tanks filled with ___ prevented further drying.",
       "e": "Khi tiếp xúc không khí gỗ bắt đầu nứt. Nhóm cho vào bể nước chờ xử lý bảo tồn.",
       "a": "water",
       "o": []
      },
      {
       "p": "A possible source of scratches in shallow water was ___.",
       "e": "Giả thuyết đầu nói cát cọ lên mặt chèo. Grain thuộc thí nghiệm khuấy thức ăn.",
       "a": "sand",
       "o": []
      },
      {
       "p": "Wood selected for the copies: ___",
       "e": "Ash ở đây là gỗ tần bì, cùng loại gỗ với bản gốc, không mang nghĩa tro.",
       "a": "ash",
       "o": []
      },
      {
       "p": "The tools used to shape the copies were made of ___.",
       "e": "Dùng công cụ đá vì lưỡi thép hiện đại sẽ tạo ra bề mặt khác. Câu hỏi hỏi vật liệu của dụng cụ chế tác.",
       "a": "stone",
       "o": []
      },
      {
       "p": "The cooking experiment used water mixed with ___.",
       "e": "Nhóm thứ hai khuấy grain and water trong nồi. Đây là cách thử giả thuyết chế biến thức ăn.",
       "a": "grain",
       "o": []
      },
      {
       "p": "Location of unused copies: the ___",
       "e": "Bộ đối chứng để trong xưởng cho thấy một số dấu do gỗ khô co lại, không do sử dụng.",
       "a": "workshop",
       "o": []
      },
      {
       "p": "A painted grid will measure the ___ of each stroke.",
       "e": "Đoạn cuối nói measure the depth. Góc vào nước là giả thuyết cần kiểm tra còn độ sâu là đại lượng đo trực tiếp.",
       "a": "depth",
       "o": []
      }
     ],
     "start": 30
    }
   ],
   "n": 40
  },
  {
   "name": "Reading",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "body": "THE LIBRARY THAT LENT OUT PICTURES\nA. In the winter of 1934, a librarian in the industrial town of Dunford received an unusual request. A reader wanted to take home a landscape that hung above the newspaper stand. Her father, who was recovering from an operation, had often stopped to admire it on his visits to the library. The librarian, Edith Cole, could not lend her the painting. It belonged to the town council. But the conversation prompted Cole to find out what it would cost to start a collection specifically for lending.\nB. Cole initially approached a commercial gallery. Even the least expensive pictures there would have absorbed most of her annual budget for new books. A local printing firm offered a different solution. It had acquired a press capable of producing excellent colour reproductions and was looking for a way to demonstrate its capabilities. The firm would supply prints at no charge if the library allowed its name to appear on the reverse of each one. Cole agreed, on condition that she could select the subjects.\nC. The first sixty prints arrived in May. Each was mounted on stiff board and protected by a removable sheet of transparent material. Glass had been considered too heavy for readers travelling on foot. Borrowers were issued with a canvas bag that could be carried over the shoulder. Unlike books, which were due back after a fortnight, pictures could be kept for six weeks. Cole wanted families to have time to discover how a picture looked in different light and whether they grew tired of it.\nD. The library kept a record of every loan. These records show that the most popular print in the first year was a view of a busy railway station. In a newspaper interview, Cole confessed that she had nearly left it out of the collection. She had expected people who spent their working lives surrounded by machinery to prefer quiet country scenes. Several borrowers told her that the station reminded them of the excitement of setting off on holiday.\nE. The scheme eventually spread to three branch libraries. When the central building was renovated decades later, staff found a box of the original canvas bags. One had a pocket sewn onto the outside. Inside was a folded note asking the next borrower to look for a tiny dog under a luggage trolley in the station scene. The note is now displayed next to the print, which has been retired from circulation because the colours have faded.",
     "audio": "",
     "qs": [
      {
       "p": "Cole lent the original landscape to the reader's father.",
       "e": "A nói could not lend vì tranh thuộc hội đồng thị trấn. Việc người cha thích tranh không đồng nghĩa ông đã mượn được.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The reader's request led Cole to investigate a lending collection.",
       "e": "Cuối A dùng prompted Cole to find out what it would cost. Bà bắt đầu tìm hiểu chi phí sau cuộc trò chuyện.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The commercial gallery was owned by a relative of Cole.",
       "e": "B chỉ mô tả giá bán ở phòng tranh. Không nêu chủ sở hữu hay quan hệ gia đình nên không thể kết luận.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The printing firm wanted to publicise what its equipment could do.",
       "e": "B nói demonstrate its capabilities. Việc tặng bản in giúp giới thiệu khả năng của máy in màu.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The printer insisted on choosing every subject.",
       "e": "Cuối B, Cole đồng ý với điều kiện chính bà chọn chủ đề. Nhà in chỉ yêu cầu ghi tên ở mặt sau.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The first prints reached the library in May.",
       "e": "C nêu trực tiếp first sixty prints arrived in May. Mùa đông ở A là thời điểm nhận đề nghị.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Borrowers paid a deposit for the carrying bag.",
       "e": "C cho biết có cấp túi nhưng không nói tiền đặt cọc. Việc nhà in tặng bản in không chứng minh người mượn được miễn cọc.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Complete the notes with ONE WORD from the passage. The backing was made of stiff ___.",
       "e": "C ghi mounted on stiff board. Tấm trong suốt ở phía trước là lớp bảo vệ chứ không phải tấm nền.",
       "a": "board",
       "o": []
      },
      {
       "p": "The library rejected ___ because of its weight.",
       "e": "C nêu glass too heavy với người đi bộ. Vật liệu trong suốt tháo rời là phương án thay thế.",
       "a": "Glass",
       "o": []
      },
      {
       "p": "Pictures could be borrowed for six ___.",
       "e": "C đối chiếu sáu tuần cho tranh và hai tuần cho sách. Đề đã cho số sáu nên chỉ điền đơn vị.",
       "a": "weeks",
       "o": []
      },
      {
       "p": "The most frequently borrowed scene showed a railway ___.",
       "e": "D nói most popular là cảnh nhà ga đông đúc. Cảnh đồng quê chỉ là dự đoán của Cole.",
       "a": "station",
       "o": []
      },
      {
       "p": "Some people associated this scene with leaving for a ___.",
       "e": "D nhắc cảm giác háo hức khi khởi hành đi nghỉ. Sau a cần danh từ số ít holiday.",
       "a": "holiday",
       "o": []
      },
      {
       "p": "The note drew attention to a small ___ beneath a trolley.",
       "e": "E nói tiny dog under a luggage trolley. Beneath đồng nghĩa với under và small thay cho tiny.",
       "a": "dog",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "LEARNING TO READ THE WIND\nA. For the pilots of small sailing boats, knowing the speed and direction of the wind at a single point is rarely enough. A race may be won by someone who notices that the air is moving faster on the far side of the course and changes direction before the advantage becomes obvious to everyone else. Experienced sailors often refer to this ability as reading the water. Until recently, instructors at a sailing centre on Lake Derin found it extremely difficult to explain to beginners what, precisely, they should be reading.\nB. An instructor might point towards a dark patch on the surface and announce that a gust was approaching. By the time the students had identified the patch, the wind had already reached the boat. Worse, a shadow cast by a cloud could produce a similar change in colour. Some students finished their first season with a simple rule that was easy to remember but frequently wrong: steer towards the darkest water.\nC. The centre obtained a camera that could be fixed to a tower overlooking the lake. It also placed floating instruments at regular intervals across the practice area. These transmitted wind measurements to a computer on shore. By matching the time on the video to the instrument readings, staff could replay a sequence and establish whether a particular change in the appearance of the lake had actually been followed by an increase in wind speed.\nD. The first lesson developed with this equipment contained no numerical information at all. Students watched pairs of short clips. In one, a dark area had been produced by a cloud. In the other, a gust was responsible. Students were asked to ignore colour and concentrate on the boundary between dark and light areas. The edge of a shadow often passed smoothly over existing waves. By contrast, the arrival of stronger wind produced a band of short, closely spaced ripples that spread across the surface.\nE. To see whether the lesson had worked, the centre recruited two groups of beginners. Both spent an hour studying the same clips. One group received the explanation about boundaries while the other was told only whether each prediction was correct. On a test using unfamiliar footage of Lake Derin the first group performed considerably better. On recordings made at a coastal site, however, the difference between the groups almost disappeared. Long waves arriving from the open sea made the smaller ripples difficult to detect.\nF. This disappointing result prompted a change in the course. Instead of spending a second hour revisiting the lake footage, students now compare recordings from several locations. Instructors deliberately include examples where the surface provides too little information for a confident decision. In these cases students are encouraged to look for independent clues, such as a sudden change in the angle of a distant boat. The ability to recognise when a familiar cue is unreliable may be as valuable as the ability to spot it in the first place.",
     "audio": "",
     "qs": [
      {
       "p": "Which paragraph describes a misleading rule adopted by learners? Write A–F.",
       "e": "B kết thúc bằng quy tắc lái tới chỗ nước tối nhất. Bóng mây cũng làm tối mặt nước nên quy tắc dễ sai.",
       "a": "B",
       "o": []
      },
      {
       "p": "Which paragraph gives an example of a tactical advantage in competition? Write A–F.",
       "e": "A nêu người phát hiện gió mạnh ở phía kia có thể đổi hướng sớm và thắng cuộc đua.",
       "a": "A",
       "o": []
      },
      {
       "p": "Which paragraph explains how two sources of information were synchronised? Write A–F.",
       "e": "C ghép thời điểm ghi hình với số liệu thiết bị nổi. Hai nguồn là video và số đo gió.",
       "a": "C",
       "o": []
      },
      {
       "p": "Which paragraph mentions evidence obtained by watching another vessel? Write A–F.",
       "e": "F đề nghị quan sát góc nghiêng của thuyền ở xa nếu mặt nước không đủ thông tin.",
       "a": "F",
       "o": []
      },
      {
       "p": "Which paragraph describes an environmental factor that reduced the benefit of training? Write A–F.",
       "e": "E cho biết sóng dài ngoài biển che gợn nhỏ khiến khác biệt giữa hai nhóm gần như biến mất.",
       "a": "E",
       "o": []
      },
      {
       "p": "Which paragraph compares the edges of two similar-looking features? Write A–F.",
       "e": "D đối chiếu mép bóng mây đi qua sóng với dải gợn ngắn do gió mạnh tạo ra.",
       "a": "D",
       "o": []
      },
      {
       "p": "Why was live demonstration difficult?",
       "e": "B dùng By the time để cho thấy khi tìm ra vùng tối thì gió đã tới. Vấn đề nằm ở thời gian nhận diện.",
       "a": "The wind often arrived before students located the patch",
       "o": [
        "The boats could not leave the shore",
        "The instructors lacked experience",
        "The wind often arrived before students located the patch",
        "The students could not hear instructions"
       ]
      },
      {
       "p": "What did the floating instruments measure?",
       "e": "C nói transmitted wind measurements. Camera ghi bề mặt còn thiết bị nổi đo gió để đối chiếu.",
       "a": "Wind conditions",
       "o": [
        "Water depth",
        "Wind conditions",
        "Boat speed",
        "Cloud cover"
       ]
      },
      {
       "p": "What was absent from the initial video lesson?",
       "e": "D ghi no numerical information. Dữ liệu số dùng để kiểm chứng trước đó, không xuất hiện trong bài học đầu.",
       "a": "Figures showing measurements",
       "o": [
        "Examples of clouds",
        "Images of ripples",
        "Figures showing measurements",
        "Comparisons between clips"
       ]
      },
      {
       "p": "What distinguished the first group in the experiment?",
       "e": "E nêu cả hai đều là người mới xem cùng video một giờ. Chỉ nhóm đầu được giải thích về đường ranh giới.",
       "a": "They were told which visual feature to examine",
       "o": [
        "They watched longer recordings",
        "They were told which visual feature to examine",
        "They were experienced sailors",
        "They practised at sea first"
       ]
      },
      {
       "p": "How did the first group perform on new recordings of the lake?",
       "e": "E ghi considerably better với video lạ của hồ. Kết quả gần ngang nhau thuộc video ven biển.",
       "a": "Better than the second group",
       "o": [
        "Worse than the second group",
        "Better than the second group",
        "Exactly as well as the second group",
        "Only as well as the instructors"
       ]
      },
      {
       "p": "How was the second hour of teaching changed?",
       "e": "F dùng Instead of để thay việc xem lại hồ bằng đối chiếu nhiều địa điểm. Phương pháp vẫn dùng video.",
       "a": "Students began comparing different locations",
       "o": [
        "Students stopped watching video",
        "Students began comparing different locations",
        "Students repeated the original clips",
        "Students learnt to repair the instruments"
       ]
      },
      {
       "p": "What broader lesson does the writer draw?",
       "e": "Câu cuối F đề cao khả năng nhận biết khi dấu hiệu không đáng tin, bổ sung cho việc phát hiện dấu hiệu.",
       "a": "Knowing the limits of a clue is important",
       "o": [
        "Dark water is always the safest choice",
        "Racing is the only reliable test",
        "Knowing the limits of a clue is important",
        "Learners should ignore distant boats"
       ]
      }
     ],
     "start": 13
    },
    {
     "part": 3,
     "body": "WHAT A WAITING LIST CANNOT TELL US\nA. A city opens a public workshop with a dozen benches and finds, within weeks, that every evening session is booked months ahead. The obvious response is to buy more benches. Yet a waiting list is a record of requests made under a particular set of rules. Change those rules and the list may look quite different, even if the number of people who wish to use a bench remains exactly the same.\nB. Consider a system in which reservations are free and can be made six months in advance. An amateur furniture maker who expects to finish a project in three evenings might sensibly reserve five. A delivery of timber could be delayed or a joint might need to be made again. Since an extra reservation costs nothing and a missed opportunity could mean weeks of delay, the decision is perfectly understandable. Collectively, however, such decisions create the very shortage against which individuals are trying to protect themselves.\nC. One proposed remedy is to charge for each reservation. This would almost certainly reduce the number of bookings. It would also make the workshop less accessible to people on limited incomes. A refundable deposit seems fairer, but a sum returned in six months is still unavailable to its owner in the meantime. Whether this matters depends less on the eventual cost of the session than on the resources a household can spare today.\nD. A workshop in the town of Fenley tried a different approach. It retained its existing booking arrangements but sent a message to each user two days before a session. The message contained two large buttons, one to confirm attendance and the other to release the bench. Previously, cancellation had required a telephone call during office hours. In the first month of the new system the number of cancellations nearly doubled. Far from indicating a loss of interest, this increase was accompanied by a rise in the number of people actually working at the benches.\nE. The change did little for one group. Beginners were required to attend a safety demonstration before working independently. Demonstrations took place only on the first Monday of each month, and the instructor could supervise just four newcomers at a time. No amount of last-minute availability on a Thursday evening could help someone still waiting for that Monday appointment. A single figure for workshop attendance concealed two very different experiences.\nF. The manager subsequently introduced a short demonstration on Saturday mornings. To assess its effects she recorded the interval between a person's initial enquiry and their first completed project. This was an imaginative choice, since finishing something was what most users had joined to do. It was also a difficult measure to interpret. Someone building a wardrobe was likely to take longer than someone making a picture frame, however efficient the booking system. The manager therefore began comparing projects of similar complexity.\nG. No single measure can answer every question about a public facility. A waiting list can help staff anticipate the volume of correspondence. A count of occupied benches can inform decisions about ventilation. Neither will tell us who has quietly abandoned an attempt to join. For that purpose it may be necessary to contact a sample of people whose names have disappeared from the records. The most useful information about a service sometimes comes from those who never managed to use it.",
     "audio": "",
     "qs": [
      {
       "p": "Do the following statements agree with the writer? Booking rules can influence the length of a waiting list.",
       "e": "A nói thay quy tắc có thể làm danh sách thay đổi dù số người muốn dùng bàn giữ nguyên.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The furniture maker is described as behaving irrationally.",
       "e": "B gọi quyết định đặt dư là perfectly understandable. Tác giả giải thích động cơ hợp lý dù hậu quả chung bất lợi.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The furniture maker buys timber from a local supplier.",
       "e": "B chỉ nói gỗ có thể giao chậm. Không nêu nơi cung cấp hay khoảng cách.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "A refundable deposit can cause financial difficulties even if returned in full.",
       "e": "C giải thích tiền đặt cọc không thể dùng trong sáu tháng. Khả năng xoay xở hiện tại mới là vấn đề.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Fenley reduced the advance booking period when it introduced messages.",
       "e": "D nói retained its existing booking arrangements. Hai ngày là khoảng báo trước buổi học chứ không phải thay đổi hạn đặt.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Most users preferred text messages to email.",
       "e": "D mô tả hai nút phản hồi. Không so sánh sở thích về hai kênh liên lạc.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "More cancellations in Fenley meant fewer people used the workshop.",
       "e": "D ghi số người thực sự làm việc tăng cùng số lượt hủy, trái với fewer.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "What is the purpose of the example in paragraph B?",
       "e": "Đặt thêm để phòng rủi ro khiến người khác thiếu chỗ. B không hề định giá gỗ hay đánh giá tay nghề.",
       "a": "To explain how individual precautions can create scarcity",
       "o": [
        "To estimate timber prices",
        "To criticise the quality of furniture",
        "To propose longer sessions",
        "To explain how individual precautions can create scarcity"
       ]
      },
      {
       "p": "Why had cancelling been inconvenient?",
       "e": "D nói phải gọi điện trong giờ hành chính. Nút trả chỗ đã bỏ bớt trở ngại này.",
       "a": "A call had to be made within restricted hours",
       "o": [
        "A fee was payable",
        "A call had to be made within restricted hours",
        "A written letter was required",
        "Users had to attend in person"
       ]
      },
      {
       "p": "Why did beginners benefit little from newly released places?",
       "e": "E yêu cầu hoàn thành hướng dẫn an toàn trước. Bàn trống không thay thế được bước bắt buộc này.",
       "a": "They needed prior safety instruction",
       "o": [
        "They disliked Thursday sessions",
        "They needed prior safety instruction",
        "They had to buy their own tools",
        "Their projects were too large"
       ]
      },
      {
       "p": "What did the manager start measuring?",
       "e": "F xác định hai mốc là lần hỏi đầu tiên và lúc hoàn thành sản phẩm đầu tay, bao gồm cả thời gian chờ.",
       "a": "Time from first enquiry to project completion",
       "o": [
        "Time spent on telephone calls",
        "Number of weekend cancellations",
        "Time from first enquiry to project completion",
        "Cost of each bench"
       ]
      },
      {
       "p": "Why compare projects of similar complexity?",
       "e": "F so sánh làm tủ và khung ảnh. Khác biệt độ khó làm sai lệch đánh giá tốc độ phục vụ.",
       "a": "To separate project difficulty from service efficiency",
       "o": [
        "To encourage everyone to build wardrobes",
        "To determine which materials sold best",
        "To separate project difficulty from service efficiency",
        "To reduce the need for safety training"
       ]
      },
      {
       "p": "Which decision might benefit from knowing the number of occupied benches?",
       "e": "G liên hệ trực tiếp số bàn có người dùng với thông gió. Lượng thư từ lại liên quan danh sách chờ.",
       "a": "Planning ventilation",
       "o": [
        "Choosing the instructor's salary",
        "Planning ventilation",
        "Setting timber prices",
        "Selecting a telephone provider"
       ]
      },
      {
       "p": "What does the final paragraph recommend for understanding why people give up?",
       "e": "G đề nghị liên hệ mẫu người đã biến mất khỏi hồ sơ. Chỉ đếm người hoàn thành sẽ bỏ qua nhóm chưa từng sử dụng dịch vụ.",
       "a": "Contacting some people no longer on the list",
       "o": [
        "Counting only completed projects",
        "Contacting some people no longer on the list",
        "Buying equipment immediately",
        "Charging for all bookings"
       ]
      }
     ],
     "start": 26
    }
   ],
   "n": 40
  },
  {
   "name": "Writing",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "The table shows annual loans, in thousands, from a city's public libraries. Summarise the main features and make relevant comparisons. Write at least 150 words.",
       "e": "Đơn vị là nghìn lượt mượn. Sách luôn dẫn đầu dù giảm từ 540 xuống 350 nghìn. Dụng cụ tăng mạnh nhất, từ 15 lên 140 nghìn và vượt phim năm 2024. Phim đạt đỉnh 115 nghìn năm 2017 rồi giảm. Tổng số lượt giảm từ 660 xuống 620 nghìn. Tránh quy số lượt thành số người.",
       "o": [],
       "min": 150
      }
     ],
     "body": "Item|2010|2017|2024\nBooks|540|420|350\nFilms|80|115|60\nTools|15|65|140\nArt prints|25|40|70",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Some people argue that public libraries should lend practical items such as tools and musical instruments. Others think their budgets should be spent entirely on books and reading services. Discuss both views and give your opinion. Write at least 250 words.",
       "e": "Giải thích lợi ích tiếp cận dụng cụ đắt tiền cho người ít dùng, sau đó cân nhắc chi phí bảo trì và ảnh hưởng tới ngân sách sách. Nêu rõ lựa chọn của bạn. Có thể đề xuất thí điểm sau khi bảo đảm kinh phí đọc cơ bản và đánh giá nhu cầu thực tế.",
       "o": [],
       "min": 250
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    }
   ],
   "n": 2
  },
  {
   "name": "Speaking",
   "min": 13,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "What do you usually borrow from others? Do you mind lending books? How do you remember to return things?",
       "e": "Trả lời theo thói quen kèm lý do. Ví dụ: I put a reminder on my phone because I often forget due dates.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Describe something you repaired or had repaired. Say what it was, what went wrong, who fixed it and how you felt afterwards. Prepare for one minute and speak for one to two minutes.",
       "e": "Dành một phút ghi bốn ý. Kể dấu hiệu hỏng, cách xử lý và cảm xúc. Phân biệt I fixed my bike khi tự làm với I had my bike fixed khi nhờ thợ.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    },
    {
     "part": 3,
     "qs": [
      {
       "p": "Why do some people replace items instead of repairing them? Should manufacturers provide spare parts for longer? How can schools teach repair skills safely?",
       "e": "Phân tích chi phí và thời gian chờ phụ tùng. Cân nhắc trách nhiệm nhà sản xuất và chi phí lưu kho, rồi đề xuất thực hành có giám sát với đồ vật đơn giản.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 2
    }
   ],
   "n": 3
  }
 ]
})
 examSlugs.push("toeic-23")
 tests.push({
 "name": "TOEIC L&R · Đề độc lập 23",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 45,
   "blocks": [
    {
     "part": 1,
     "body": "",
     "audio": "A. Bags are being unloaded.|B. An airplane is on the ground.|C. People are climbing some stairs.|D. A plane is flying over the ocean.",
     "recording": "set-46-0",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Bags are being unloaded.",
        "An airplane is on the ground.",
        "People are climbing some stairs.",
        "A plane is flying over the ocean."
       ],
       "a": "An airplane is on the ground.",
       "e": "Bánh trước chạm đường băng. Không thấy người hay hành lý."
      }
     ],
     "hidden": true,
     "start": 0,
     "scene": "photos/paper23-0.jpg",
     "credit": "https://images.pexels.com/photos/16870116/pexels-photo-16870116.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A guest is folding a towel.|B. Trees are being planted.|C. Chairs have been arranged in a row.|D. All the seats are occupied.",
     "recording": "set-46-1",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A guest is folding a towel.",
        "Trees are being planted.",
        "Chairs have been arranged in a row.",
        "All the seats are occupied."
       ],
       "a": "Chairs have been arranged in a row.",
       "e": "Các ghế nằm cạnh nhau và đều trống. Cây đã mọc cao."
      }
     ],
     "hidden": true,
     "start": 1,
     "scene": "photos/paper23-1.jpg",
     "credit": "https://images.pexels.com/photos/13993601/pexels-photo-13993601.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A photograph is being framed.|B. A woman is adjusting a tripod.|C. Someone is holding a camera.|D. A lens is lying on a desk.",
     "recording": "set-46-2",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A photograph is being framed.",
        "A woman is adjusting a tripod.",
        "Someone is holding a camera.",
        "A lens is lying on a desk."
       ],
       "a": "Someone is holding a camera.",
       "e": "Bàn tay giữ thân máy, ống kính vẫn gắn trên máy."
      }
     ],
     "hidden": true,
     "start": 2,
     "scene": "photos/paper23-2.jpg",
     "credit": "https://images.pexels.com/photos/16906947/pexels-photo-16906947.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A vase is being filled with water.|B. A drawer is wide open.|C. Roses are being cut.|D. Flowers are reflected in a mirror.",
     "recording": "set-46-3",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A vase is being filled with water.",
        "A drawer is wide open.",
        "Roses are being cut.",
        "Flowers are reflected in a mirror."
       ],
       "a": "Flowers are reflected in a mirror.",
       "e": "Nhìn thấy cả hoa và ảnh phản chiếu. Không có thao tác cắt hay rót."
      }
     ],
     "hidden": true,
     "start": 3,
     "scene": "photos/paper23-3.jpg",
     "credit": "https://images.pexels.com/photos/15645514/pexels-photo-15645514.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. Passengers are boarding a bus.|B. A bridge is under repair.|C. A train is inside a tunnel.|D. A track curves above the ground.",
     "recording": "set-46-4",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Passengers are boarding a bus.",
        "A bridge is under repair.",
        "A train is inside a tunnel.",
        "A track curves above the ground."
       ],
       "a": "A track curves above the ground.",
       "e": "Các cột xanh đỡ đường ray cong của tàu lượn ngoài trời."
      }
     ],
     "hidden": true,
     "start": 4,
     "scene": "photos/paper23-4.jpg",
     "credit": "https://images.pexels.com/photos/1172687/pexels-photo-1172687.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A wing extends over a forest.|B. The aircraft is parked beside a gate.|C. A mechanic is inspecting a tire.|D. Snow covers the runway.",
     "recording": "set-46-5",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A wing extends over a forest.",
        "The aircraft is parked beside a gate.",
        "A mechanic is inspecting a tire.",
        "Snow covers the runway."
       ],
       "a": "A wing extends over a forest.",
       "e": "Góc nhìn từ trên cao cho thấy cánh máy bay và rừng phía dưới."
      }
     ],
     "hidden": true,
     "start": 5,
     "scene": "photos/paper23-5.jpg",
     "credit": "https://images.pexels.com/photos/13908583/pexels-photo-13908583.jpeg"
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who approved the revised floor plan?|A. On the third floor.|B. It covers two pages.|C. The branch manager did.",
     "recording": "set-46-6",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "On the third floor.",
        "It covers two pages.",
        "The branch manager did."
       ],
       "a": "The branch manager did.",
       "e": "Who hỏi người duyệt. Floor lặp lại nhưng chỉ vị trí."
      }
     ],
     "hidden": true,
     "start": 6
    },
    {
     "part": 2,
     "body": "",
     "audio": "When can I collect my repaired watch?|A. After lunch tomorrow.|B. A leather strap.|C. I watched it twice.",
     "recording": "set-46-7",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "After lunch tomorrow.",
        "A leather strap.",
        "I watched it twice."
       ],
       "a": "After lunch tomorrow.",
       "e": "When cần thời điểm. Watched là động từ xem, khác watch chỉ đồng hồ."
      }
     ],
     "hidden": true,
     "start": 7
    },
    {
     "part": 2,
     "body": "",
     "audio": "Where shall we put these empty cartons?|A. I ordered ten.|B. They arrived flat.|C. By the recycling bin.",
     "recording": "set-46-8",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I ordered ten.",
        "They arrived flat.",
        "By the recycling bin."
       ],
       "a": "By the recycling bin.",
       "e": "By chỉ vị trí bên cạnh. Số lượng không trả lời where."
      }
     ],
     "hidden": true,
     "start": 8
    },
    {
     "part": 2,
     "body": "",
     "audio": "Do you want the receipt printed or emailed?|A. A digital copy is fine.|B. Two printers upstairs.|C. I received the parcel.",
     "recording": "set-46-9",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A digital copy is fine.",
        "Two printers upstairs.",
        "I received the parcel."
       ],
       "a": "A digital copy is fine.",
       "e": "Digital copy tương ứng gửi email. Received chỉ gần âm receipt."
      }
     ],
     "hidden": true,
     "start": 9
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why is the west entrance locked?|A. Just past the fountain.|B. At seven sharp.|C. They're replacing the tiles.",
     "recording": "set-46-10",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Just past the fountain.",
        "At seven sharp.",
        "They're replacing the tiles."
       ],
       "a": "They're replacing the tiles.",
       "e": "Việc sửa sàn giải thích lý do đóng lối. Hai lựa chọn kia chỉ nơi và giờ."
      }
     ],
     "hidden": true,
     "start": 10
    },
    {
     "part": 2,
     "body": "",
     "audio": "Could you cover the counter for ten minutes?|A. It's made of oak.|B. The cover is blue.|C. Sure, once I finish this call.",
     "recording": "set-46-11",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It's made of oak.",
        "The cover is blue.",
        "Sure, once I finish this call."
       ],
       "a": "Sure, once I finish this call.",
       "e": "Cover là trông thay, không phải cái bìa. Sure nhận lời có điều kiện."
      }
     ],
     "hidden": true,
     "start": 11
    },
    {
     "part": 2,
     "body": "",
     "audio": "How often is the safety checklist updated?|A. Every quarter.|B. About four pages.|C. In the top drawer.",
     "recording": "set-46-12",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Every quarter.",
        "About four pages.",
        "In the top drawer."
       ],
       "a": "Every quarter.",
       "e": "How often hỏi tần suất nên chọn chu kỳ mỗi quý."
      }
     ],
     "hidden": true,
     "start": 12
    },
    {
     "part": 2,
     "body": "",
     "audio": "Has the courier been here yet?|A. A career in finance.|B. By express delivery.|C. There's a signed slip on your desk.",
     "recording": "set-46-13",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A career in finance.",
        "By express delivery.",
        "There's a signed slip on your desk."
       ],
       "a": "There's a signed slip on your desk.",
       "e": "Phiếu có chữ ký gián tiếp xác nhận đã giao. Career gần âm courier."
      }
     ],
     "hidden": true,
     "start": 13
    },
    {
     "part": 2,
     "body": "",
     "audio": "Which fabric did the client select?|A. The striped one.|B. At the client's office.|C. She left early.",
     "recording": "set-46-14",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The striped one.",
        "At the client's office.",
        "She left early."
       ],
       "a": "The striped one.",
       "e": "One thay cho fabric và striped nhận diện mẫu."
      }
     ],
     "hidden": true,
     "start": 14
    },
    {
     "part": 2,
     "body": "",
     "audio": "Would you mind moving your van?|A. I'll get my keys.|B. A moving speech.|C. We manufacture vans.",
     "recording": "set-46-15",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I'll get my keys.",
        "A moving speech.",
        "We manufacture vans."
       ],
       "a": "I'll get my keys.",
       "e": "Đi lấy khóa ngụ ý đồng ý dời xe. Moving trong speech chỉ cảm xúc."
      }
     ],
     "hidden": true,
     "start": 15
    },
    {
     "part": 2,
     "body": "",
     "audio": "Isn't the seminar on Wednesday?|A. It was moved to Friday.|B. In the seminar room.|C. Five speakers.",
     "recording": "set-46-16",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It was moved to Friday.",
        "In the seminar room.",
        "Five speakers."
       ],
       "a": "It was moved to Friday.",
       "e": "Moved to sửa lại ngày, không hỏi phòng hay số người."
      }
     ],
     "hidden": true,
     "start": 16
    },
    {
     "part": 2,
     "body": "",
     "audio": "How much did the replacement cable cost?|A. Three metres long.|B. It's under warranty.|C. To connect the monitor.",
     "recording": "set-46-17",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Three metres long.",
        "It's under warranty.",
        "To connect the monitor."
       ],
       "a": "It's under warranty.",
       "e": "Bảo hành giải thích vì sao có thể không phải trả. Metres là độ dài."
      }
     ],
     "hidden": true,
     "start": 17
    },
    {
     "part": 2,
     "body": "",
     "audio": "Let's get a table near the window.|A. I entered the figures.|B. Windows are on sale.|C. That one's just become free.",
     "recording": "set-46-18",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I entered the figures.",
        "Windows are on sale.",
        "That one's just become free."
       ],
       "a": "That one's just become free.",
       "e": "Free là còn trống. Figures gợi bảng dữ liệu, sai nghĩa table."
      }
     ],
     "hidden": true,
     "start": 18
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who should I contact about travel expenses?|A. By overnight train.|B. Ask Nia in accounting.|C. I packed lightly.",
     "recording": "set-46-19",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "By overnight train.",
        "Ask Nia in accounting.",
        "I packed lightly."
       ],
       "a": "Ask Nia in accounting.",
       "e": "Tên và phòng ban trả lời who. Tàu chỉ phương tiện."
      }
     ],
     "hidden": true,
     "start": 19
    },
    {
     "part": 2,
     "body": "",
     "audio": "Didn't you reserve a projector?|A. Yes, but the bulb blew.|B. A long-term project.|C. On the wall.",
     "recording": "set-46-20",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Yes, but the bulb blew.",
        "A long-term project.",
        "On the wall."
       ],
       "a": "Yes, but the bulb blew.",
       "e": "Yes xác nhận đã đặt, but giải thích sự cố. Project khác projector."
      }
     ],
     "hidden": true,
     "start": 20
    },
    {
     "part": 2,
     "body": "",
     "audio": "How do I renew my visitor pass?|A. Scan the code on the back.|B. A visitor from Madrid.|C. Half past nine.",
     "recording": "set-46-21",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Scan the code on the back.",
        "A visitor from Madrid.",
        "Half past nine."
       ],
       "a": "Scan the code on the back.",
       "e": "How cần hướng dẫn thao tác. Past trong giờ chỉ gần âm pass."
      }
     ],
     "hidden": true,
     "start": 21
    },
    {
     "part": 2,
     "body": "",
     "audio": "Shall I book one room or two?|A. The booking desk closes soon.|B. A book about architecture.|C. We're expecting separate groups.",
     "recording": "set-46-22",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The booking desk closes soon.",
        "A book about architecture.",
        "We're expecting separate groups."
       ],
       "a": "We're expecting separate groups.",
       "e": "Các nhóm tách biệt gợi ý cần phòng riêng. Giờ đóng cửa không chọn số phòng."
      }
     ],
     "hidden": true,
     "start": 22
    },
    {
     "part": 2,
     "body": "",
     "audio": "The printer's making a strange sound.|A. I'll call maintenance.|B. That sounds delicious.|C. Twenty copies yesterday.",
     "recording": "set-46-23",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I'll call maintenance.",
        "That sounds delicious.",
        "Twenty copies yesterday."
       ],
       "a": "I'll call maintenance.",
       "e": "Nhận xét về sự cố cần hành động xử lý. Sounds delicious dùng cho món ăn."
      }
     ],
     "hidden": true,
     "start": 23
    },
    {
     "part": 2,
     "body": "",
     "audio": "When does your lease expire?|A. A corner apartment.|B. At the end of June.|C. I live alone.",
     "recording": "set-46-24",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A corner apartment.",
        "At the end of June.",
        "I live alone."
       ],
       "a": "At the end of June.",
       "e": "Expire hỏi mốc hết hạn, không hỏi loại nhà hay người ở cùng."
      }
     ],
     "hidden": true,
     "start": 24
    },
    {
     "part": 2,
     "body": "",
     "audio": "Are applications still being accepted?|A. I applied some paint.|B. A new software package.|C. The deadline was yesterday.",
     "recording": "set-46-25",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I applied some paint.",
        "A new software package.",
        "The deadline was yesterday."
       ],
       "a": "The deadline was yesterday.",
       "e": "Đã qua hạn ngụ ý không còn nhận. Application ở đây là hồ sơ."
      }
     ],
     "hidden": true,
     "start": 25
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why don't we take the stairs?|A. The upstairs tenant.|B. My ankle still hurts.|C. Two tickets please.",
     "recording": "set-46-26",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The upstairs tenant.",
        "My ankle still hurts.",
        "Two tickets please."
       ],
       "a": "My ankle still hurts.",
       "e": "Why don't we là lời đề nghị. Đau chân là lý do từ chối."
      }
     ],
     "hidden": true,
     "start": 26
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who's leading the tour this afternoon?|A. It depends on who's available.|B. The leading brand.|C. Around the old town.",
     "recording": "set-46-27",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It depends on who's available.",
        "The leading brand.",
        "Around the old town."
       ],
       "a": "It depends on who's available.",
       "e": "Người dẫn chưa xác định. Old town chỉ lộ trình."
      }
     ],
     "hidden": true,
     "start": 27
    },
    {
     "part": 2,
     "body": "",
     "audio": "Can these samples be sent abroad?|A. At the sample counter.|B. A broad avenue.|C. Only with a customs form.",
     "recording": "set-46-28",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "At the sample counter.",
        "A broad avenue.",
        "Only with a customs form."
       ],
       "a": "Only with a customs form.",
       "e": "Only with nêu điều kiện xuất hàng. A broad gần âm abroad."
      }
     ],
     "hidden": true,
     "start": 28
    },
    {
     "part": 2,
     "body": "",
     "audio": "Where did you learn to use that software?|A. It's easy to install.|B. At a weekend workshop.|C. The latest version.",
     "recording": "set-46-29",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It's easy to install.",
        "At a weekend workshop.",
        "The latest version."
       ],
       "a": "At a weekend workshop.",
       "e": "Workshop là nơi học. Cài đặt và phiên bản không chỉ địa điểm."
      }
     ],
     "hidden": true,
     "start": 29
    },
    {
     "part": 2,
     "body": "",
     "audio": "The bakery needs another driver, doesn't it?|A. Fresh bread daily.|B. They just advertised the position.|C. The road was closed.",
     "recording": "set-46-30",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Fresh bread daily.",
        "They just advertised the position.",
        "The road was closed."
       ],
       "a": "They just advertised the position.",
       "e": "Đăng tuyển là bằng chứng cho nhu cầu nhân sự. Hai đáp án kia chỉ liên quan từ riêng lẻ."
      }
     ],
     "hidden": true,
     "start": 30
    },
    {
     "part": 3,
     "body": "",
     "audio": "Our lift inspection is scheduled for noon, right?|Actually the inspector's running late. Can we give him access at two?|That's when the movers arrive. I'll ask them to use the loading ramp instead.",
     "recording": "set-46-31",
     "qs": [
      {
       "p": "What is being inspected?",
       "o": [
        "A ramp",
        "A truck",
        "A boiler",
        "A lift"
       ],
       "a": "A lift",
       "e": "Lift inspection chỉ kiểm tra thang máy, ramp là đường thay thế."
      },
      {
       "p": "Why change the time?",
       "o": [
        "Bad weather",
        "A delay",
        "A strike",
        "A holiday"
       ],
       "a": "A delay",
       "e": "Running late nghĩa là đến trễ, không phải chạy bộ."
      },
      {
       "p": "Who will receive instructions?",
       "o": [
        "Cooks",
        "Guests",
        "Investors",
        "Movers"
       ],
       "a": "Movers",
       "e": "Them thay cho movers vừa được nhắc lúc hai giờ."
      }
     ],
     "start": 31
    },
    {
     "part": 3,
     "body": "",
     "audio": "I ordered a walnut frame, but this one looks almost black.|That's our ebony finish. May I see your order number?|Here, it's on my phone.|Thanks. I'll have the right frame delivered without charge.",
     "recording": "set-46-32",
     "qs": [
      {
       "p": "What is wrong?",
       "o": [
        "The price",
        "The dimensions",
        "The quantity",
        "The colour"
       ],
       "a": "The colour",
       "e": "Walnut và ebony là hai màu hoàn thiện khác nhau."
      },
      {
       "p": "What does the customer show?",
       "o": [
        "A map",
        "A bank card",
        "A licence",
        "An order number"
       ],
       "a": "An order number",
       "e": "Here trả lời yêu cầu xem mã đơn, điện thoại chỉ là phương tiện."
      },
      {
       "p": "What is offered?",
       "o": [
        "A cash prize",
        "A larger frame",
        "A refund",
        "Free delivery"
       ],
       "a": "Free delivery",
       "e": "Delivered without charge là miễn phí giao, không phải hoàn tiền."
      }
     ],
     "start": 34
    },
    {
     "part": 3,
     "body": "",
     "audio": "We're nearly out of basil for tonight's special.|The market closes in ten minutes. Could we use parsley?|The chef wants the original recipe. I'll call the greenhouse next door.",
     "recording": "set-46-33",
     "qs": [
      {
       "p": "Where do they probably work?",
       "o": [
        "A school office",
        "A restaurant",
        "A factory",
        "A bank"
       ],
       "a": "A restaurant",
       "e": "Chef và tonight's special gợi nhà hàng."
      },
      {
       "p": "What substitute is proposed?",
       "o": [
        "Basil",
        "Parsley",
        "Butter",
        "Garlic"
       ],
       "a": "Parsley",
       "e": "Use parsley là đề xuất thay húng quế đang thiếu."
      },
      {
       "p": "Why contact a neighbour?",
       "o": [
        "To hire staff",
        "To obtain an ingredient",
        "To return equipment",
        "To pay rent"
       ],
       "a": "To obtain an ingredient",
       "e": "Cần giữ công thức nên phải tìm thêm húng quế."
      }
     ],
     "start": 37
    },
    {
     "part": 3,
     "body": "",
     "audio": "Did your train tickets come through by email?|Yes, but both seats are in the quiet carriage. We have a conference call during the journey.|Let's change carriages at the ticket office before boarding.",
     "recording": "set-46-34",
     "qs": [
      {
       "p": "How were tickets received?",
       "o": [
        "By post",
        "By courier",
        "By email",
        "In person"
       ],
       "a": "By email",
       "e": "Yes xác nhận email. Quầy vé là bước tiếp."
      },
      {
       "p": "What is the concern?",
       "o": [
        "The fare increased",
        "The train is late",
        "A call could disturb people",
        "Seats are unavailable"
       ],
       "a": "A call could disturb people",
       "e": "Cuộc gọi xung đột với quy định giữ yên tĩnh."
      },
      {
       "p": "Where will they go next?",
       "o": [
        "A hotel",
        "A ticket office",
        "A car park",
        "A conference hall"
       ],
       "a": "A ticket office",
       "e": "Before boarding xác định đến quầy trước khi lên tàu."
      }
     ],
     "start": 40
    },
    {
     "part": 3,
     "body": "",
     "audio": "I can't read the serial number on this pump. The label's worn off.|Look inside the service manual. I copied it there during installation.|Great. The supplier needs it before sending a replacement valve.",
     "recording": "set-46-35",
     "qs": [
      {
       "p": "What damaged item is mentioned?",
       "o": [
        "A hose",
        "A label",
        "A screen",
        "A tap"
       ],
       "a": "A label",
       "e": "Worn off nghĩa là nhãn bị mòn mất chữ."
      },
      {
       "p": "Where was the number copied?",
       "o": [
        "On a wall",
        "In a manual",
        "On a receipt",
        "In a calendar"
       ],
       "a": "In a manual",
       "e": "There chỉ service manual, không phải nhãn ban đầu."
      },
      {
       "p": "What part is needed?",
       "o": [
        "A valve",
        "A motor",
        "A fan",
        "A switch"
       ],
       "a": "A valve",
       "e": "Replacement valve là van thay thế cho máy bơm."
      }
     ],
     "start": 43
    },
    {
     "part": 3,
     "body": "",
     "audio": "The portrait session is tomorrow and the garden is flooded.|The hotel's glass lobby gets lovely morning light. I'll ask permission to use it.|Good idea. I'll tell the family to arrive at nine rather than eleven.",
     "recording": "set-46-36",
     "qs": [
      {
       "p": "What is planned?",
       "o": [
        "A banquet",
        "A photo shoot",
        "A garden tour",
        "A concert"
       ],
       "a": "A photo shoot",
       "e": "Portrait session là buổi chụp chân dung."
      },
      {
       "p": "Why suggest the lobby?",
       "o": [
        "Lower rent",
        "More parking",
        "Natural lighting",
        "Free drinks"
       ],
       "a": "Natural lighting",
       "e": "Morning light là ưu điểm được nêu của sảnh kính."
      },
      {
       "p": "What will the family be told?",
       "o": [
        "To arrive earlier",
        "To bring towels",
        "To cancel a trip",
        "To buy tickets"
       ],
       "a": "To arrive earlier",
       "e": "Đổi từ 11 sang 9 là sớm hơn hai giờ."
      }
     ],
     "start": 46
    },
    {
     "part": 3,
     "body": "",
     "audio": "Your gym membership includes two guest passes each month.|Could I use both this Sunday? My cousins are visiting.|Certainly. Just enter their names in the app by Saturday evening.",
     "recording": "set-46-37",
     "qs": [
      {
       "p": "What is included each month?",
       "o": [
        "Three lessons",
        "Two guest passes",
        "A locker key",
        "A meal"
       ],
       "a": "Two guest passes",
       "e": "Two guest passes là hai suất cho khách đi cùng."
      },
      {
       "p": "Who is visiting?",
       "o": [
        "Relatives",
        "Clients",
        "Reporters",
        "Coaches"
       ],
       "a": "Relatives",
       "e": "Cousins thuộc nhóm họ hàng."
      },
      {
       "p": "What must happen by Saturday evening?",
       "o": [
        "Fees must be refunded",
        "A class must end",
        "A room must open",
        "Names must be registered"
       ],
       "a": "Names must be registered",
       "e": "Nhập tên trước hạn, còn buổi tập vào Chủ nhật."
      }
     ],
     "start": 49
    },
    {
     "part": 3,
     "body": "",
     "audio": "Has anyone tested the new checkout page on a phone?|I did. The payment button disappears when the keyboard opens.|Can you send me a screenshot? I'll attach it to the bug report.",
     "recording": "set-46-38",
     "qs": [
      {
       "p": "What was tested?",
       "o": [
        "A cash drawer",
        "A mobile web page",
        "A charger",
        "A scanner"
       ],
       "a": "A mobile web page",
       "e": "Checkout page trên điện thoại là trang web thanh toán."
      },
      {
       "p": "When does the problem occur?",
       "o": [
        "When typing begins",
        "After delivery",
        "At closing time",
        "Before signing in"
       ],
       "a": "When typing begins",
       "e": "Khi bàn phím mở để nhập liệu thì nút biến mất."
      },
      {
       "p": "What is requested?",
       "o": [
        "A signature",
        "A password",
        "A receipt",
        "A screenshot"
       ],
       "a": "A screenshot",
       "e": "Ảnh chụp màn hình sẽ làm bằng chứng cho báo lỗi."
      }
     ],
     "start": 52
    },
    {
     "part": 3,
     "body": "",
     "audio": "The client loves the brochure, except for the map on page five.|Is the address incorrect?|No, the labels are too small. Could we drop the decorative border to make room?|I'll send a larger version this afternoon.",
     "recording": "set-46-39",
     "qs": [
      {
       "p": "What is being discussed?",
       "o": [
        "A textbook",
        "A menu",
        "A contract",
        "A brochure"
       ],
       "a": "A brochure",
       "e": "Brochure là tập giới thiệu, bản đồ chỉ là một phần."
      },
      {
       "p": "What concerns the client?",
       "o": [
        "A wrong address",
        "Small lettering",
        "Missing pages",
        "The paper colour"
       ],
       "a": "Small lettering",
       "e": "No bác lỗi địa chỉ. Labels too small chỉ kích cỡ chữ."
      },
      {
       "p": "What may be removed?",
       "o": [
        "A street",
        "A logo",
        "A border",
        "A photograph"
       ],
       "a": "A border",
       "e": "Drop the decorative border là bỏ đường viền lấy chỗ."
      }
     ],
     "start": 55
    },
    {
     "part": 3,
     "body": "",
     "audio": "I thought the warehouse sale ended yesterday.|We extended it through Monday because the storm kept people away.|Good. Could you set aside two of those folding desks until I get there?|We can't reserve sale items, I'm afraid.",
     "recording": "set-46-40",
     "qs": [
      {
       "p": "Why was the sale extended?",
       "o": [
        "Poor weather",
        "Extra staff",
        "A new warehouse",
        "A public holiday"
       ],
       "a": "Poor weather",
       "e": "Storm khiến khách không tới nên phải kéo dài đợt bán."
      },
      {
       "p": "What does the caller want?",
       "o": [
        "Chairs",
        "Lamps",
        "Desks",
        "Shelves"
       ],
       "a": "Desks",
       "e": "Folding desks là bàn có thể gấp."
      },
      {
       "p": "What policy is mentioned?",
       "o": [
        "No card payments",
        "No holds on discounted goods",
        "Free assembly",
        "Unlimited returns"
       ],
       "a": "No holds on discounted goods",
       "e": "Cannot reserve sale items nghĩa là không giữ trước hàng giảm giá."
      }
     ],
     "start": 58
    },
    {
     "part": 3,
     "body": "",
     "audio": "Our first aid certificates expire in August.|The July course is full, but the trainer can come here in June if eight people enrol.|There are six of us in shipping. I'll invite the two new receptionists.",
     "recording": "set-46-41",
     "qs": [
      {
       "p": "What training is needed?",
       "o": [
        "Driving",
        "Accounting",
        "First aid",
        "Sales"
       ],
       "a": "First aid",
       "e": "First aid certificates xác định kỹ năng cần gia hạn."
      },
      {
       "p": "When could on-site training occur?",
       "o": [
        "July",
        "August",
        "June",
        "September"
       ],
       "a": "June",
       "e": "Tháng Sáu có thể tới tận nơi. Tháng Bảy đầy, tháng Tám hết hạn."
      },
      {
       "p": "Why invite receptionists?",
       "o": [
        "To reach minimum attendance",
        "To replace the trainer",
        "To arrange transport",
        "To take minutes"
       ],
       "a": "To reach minimum attendance",
       "e": "Sáu người cộng hai lễ tân vừa đủ mức tám người."
      }
     ],
     "start": 61
    },
    {
     "part": 3,
     "body": "",
     "audio": "Can you check the readings on the cold room sensor?|It's showing twelve degrees, but my handheld thermometer says four.|Move the dairy products to the spare fridge until the technician confirms which is accurate.",
     "recording": "set-46-42",
     "qs": [
      {
       "p": "What discrepancy is reported?",
       "o": [
        "Order totals",
        "Temperature readings",
        "Staff hours",
        "Delivery dates"
       ],
       "a": "Temperature readings",
       "e": "Hai thiết bị báo 12 và 4 độ nên số đo không khớp."
      },
      {
       "p": "What will be moved?",
       "o": [
        "Dairy goods",
        "Furniture",
        "Tools",
        "Flowers"
       ],
       "a": "Dairy goods",
       "e": "Dairy products là thực phẩm từ sữa."
      },
      {
       "p": "Who will check the devices?",
       "o": [
        "A chef",
        "A technician",
        "A driver",
        "A cashier"
       ],
       "a": "A technician",
       "e": "Technician sẽ xác định thiết bị nào đo chính xác."
      }
     ],
     "start": 64
    },
    {
     "part": 3,
     "body": "",
     "audio": "The last speaker has cancelled her flight. She can't be here for the panel.|Could she join by video from home?|Yes, but we'll need a microphone for questions from the audience.|I'll borrow one from the lecture theatre.",
     "recording": "set-46-43",
     "qs": [
      {
       "p": "Who cannot attend in person?",
       "o": [
        "A pilot",
        "A speaker",
        "A caterer",
        "A security guard"
       ],
       "a": "A speaker",
       "e": "Diễn giả cuối không thể có mặt trực tiếp."
      },
      {
       "p": "What alternative is accepted?",
       "o": [
        "A written test",
        "A later flight",
        "A video link",
        "A shorter lunch"
       ],
       "a": "A video link",
       "e": "Yes đồng ý tham gia trực tuyến từ nhà."
      },
      {
       "p": "What will be borrowed?",
       "o": [
        "A camera",
        "A screen",
        "A computer",
        "A microphone"
       ],
       "a": "A microphone",
       "e": "One thay microphone để truyền câu hỏi của khán giả."
      }
     ],
     "start": 67
    },
    {
     "part": 4,
     "body": "",
     "audio": "This is a reminder for residents of Oak Court. Water will be turned off between nine and eleven tomorrow morning while a damaged pipe is replaced. Please fill a few containers tonight. The laundry room will remain closed until noon for cleaning.",
     "recording": "set-46-44",
     "qs": [
      {
       "p": "Who is addressed?",
       "o": [
        "Plumbers",
        "Tourists",
        "Residents",
        "Pilots"
       ],
       "a": "Residents",
       "e": "Residents là cư dân được thông báo ngay đầu bài."
      },
      {
       "p": "How long will the water be off?",
       "o": [
        "One hour",
        "Two hours",
        "Three hours",
        "Four hours"
       ],
       "a": "Two hours",
       "e": "Từ 9 đến 11 là hai giờ. Trưa là giờ phòng giặt mở."
      },
      {
       "p": "What should listeners do tonight?",
       "o": [
        "Pay rent",
        "Store water",
        "Move cars",
        "Clean the laundry"
       ],
       "a": "Store water",
       "e": "Fill containers là đổ nước vào đồ chứa để dự trữ."
      }
     ],
     "start": 70
    },
    {
     "part": 4,
     "body": "",
     "audio": "Welcome aboard the island ferry. Today's crossing will take forty minutes, ten minutes longer than normal because we're avoiding a sailing race. The snack bar is upstairs. Please keep your tickets handy for inspection when you leave the vessel.",
     "recording": "set-46-45",
     "qs": [
      {
       "p": "What is the usual journey time?",
       "o": [
        "Forty minutes",
        "Thirty minutes",
        "Fifty minutes",
        "Ten minutes"
       ],
       "a": "Thirty minutes",
       "e": "Hôm nay 40 phút, hơn thường lệ 10 nên bình thường là 30."
      },
      {
       "p": "What affects the route?",
       "o": [
        "A broken engine",
        "Fog",
        "A bridge closure",
        "A sporting event"
       ],
       "a": "A sporting event",
       "e": "Sailing race là sự kiện thể thao cần tránh."
      },
      {
       "p": "When are tickets checked?",
       "o": [
        "Before booking",
        "Upon leaving",
        "At lunch",
        "At midnight"
       ],
       "a": "Upon leaving",
       "e": "When you leave nghĩa là lúc rời phà."
      }
     ],
     "start": 73
    },
    {
     "part": 4,
     "body": "",
     "audio": "Thanks for calling Reed Dental. We've moved to the second floor of Milton House opposite the post office. For urgent appointments, press one. For copies of treatment records, press two. Please note that our former number will stop working next month.",
     "recording": "set-46-46",
     "qs": [
      {
       "p": "What business is this?",
       "o": [
        "A post office",
        "A law firm",
        "A dental clinic",
        "A bank"
       ],
       "a": "A dental clinic",
       "e": "Dental và treatment records xác định nha khoa. Bưu điện là mốc đường."
      },
      {
       "p": "What does pressing two request?",
       "o": [
        "An urgent visit",
        "Directions",
        "A refund",
        "Records"
       ],
       "a": "Records",
       "e": "Phím hai dành cho hồ sơ, phím một cho hẹn gấp."
      },
      {
       "p": "What will change next month?",
       "o": [
        "The office will move again",
        "An old phone number will expire",
        "Fees will fall",
        "A dentist will retire"
       ],
       "a": "An old phone number will expire",
       "e": "Former number stop working là số cũ ngừng hoạt động."
      }
     ],
     "start": 76
    },
    {
     "part": 4,
     "body": "",
     "audio": "Before we open the museum shop, please remove the calendars from the front display. The publisher printed the wrong dates for several holidays. Put them in the storeroom, not in the recycling bin. We need to return every copy to receive credit.",
     "recording": "set-46-47",
     "qs": [
      {
       "p": "Where are the listeners employed?",
       "o": [
        "A paper mill",
        "A school",
        "A hotel",
        "A museum shop"
       ],
       "a": "A museum shop",
       "e": "Museum shop là nơi sắp mở cửa."
      },
      {
       "p": "What is wrong with the calendars?",
       "o": [
        "Some dates are incorrect",
        "The covers are torn",
        "The price is missing",
        "The pictures are blurred"
       ],
       "a": "Some dates are incorrect",
       "e": "Wrong dates chỉ sai ngày lễ, không phải lỗi ảnh."
      },
      {
       "p": "Why keep every copy?",
       "o": [
        "To give gifts",
        "To obtain credit",
        "To decorate offices",
        "To count visitors"
       ],
       "a": "To obtain credit",
       "e": "Trả đủ là điều kiện để được ghi có khoản tiền hàng."
      }
     ],
     "start": 79
    },
    {
     "part": 4,
     "body": "",
     "audio": "You're listening to City Radio. The annual lantern walk has been postponed until Sunday because strong winds are expected on Saturday. It will still start at the fountain at dusk. Children can collect free paper lanterns from the library from three onwards.",
     "recording": "set-46-48",
     "qs": [
      {
       "p": "What has changed?",
       "o": [
        "The starting point",
        "The broadcaster",
        "The ticket price",
        "The day"
       ],
       "a": "The day",
       "e": "Postponed until Sunday là đổi ngày. Still xác nhận điểm đi không đổi."
      },
      {
       "p": "Where will the walk begin?",
       "o": [
        "At a fountain",
        "At the library",
        "At a stadium",
        "At a school"
       ],
       "a": "At a fountain",
       "e": "Thư viện phát đèn, đài phun mới là điểm xuất phát."
      },
      {
       "p": "What is available without charge?",
       "o": [
        "Lanterns",
        "Meals",
        "Bus rides",
        "Umbrellas"
       ],
       "a": "Lanterns",
       "e": "Free paper lanterns là đèn giấy miễn phí cho trẻ em."
      }
     ],
     "start": 82
    },
    {
     "part": 4,
     "body": "",
     "audio": "Hi Omar, it's Cass from purchasing. The supplier can deliver the office chairs on Tuesday, provided we confirm the colour by noon today. I've left the fabric samples with your assistant. Please text me your choice as I'll be in a meeting all morning.",
     "recording": "set-46-49",
     "qs": [
      {
       "p": "Which department does Cass work in?",
       "o": [
        "Design",
        "Payroll",
        "Shipping",
        "Purchasing"
       ],
       "a": "Purchasing",
       "e": "From purchasing giới thiệu phòng mua hàng."
      },
      {
       "p": "What decision is required?",
       "o": [
        "A colour",
        "A quantity",
        "A venue",
        "A chair height"
       ],
       "a": "A colour",
       "e": "Confirm the colour là điều kiện giao hàng thứ Ba."
      },
      {
       "p": "How should Omar reply?",
       "o": [
        "By text",
        "In person",
        "By letter",
        "By fax"
       ],
       "a": "By text",
       "e": "Text me yêu cầu nhắn tin vì Cass đang họp."
      }
     ],
     "start": 85
    },
    {
     "part": 4,
     "body": "",
     "audio": "On today's factory tour, stay inside the yellow lines. The machines on your right cut sheets of glass to size. We normally stop here for photos, but a confidential prototype is being tested nearby. You'll have a chance to take pictures in the showroom instead.",
     "recording": "set-46-50",
     "qs": [
      {
       "p": "What material is processed?",
       "o": [
        "Steel",
        "Leather",
        "Clay",
        "Glass"
       ],
       "a": "Glass",
       "e": "Sheets of glass là các tấm kính được cắt."
      },
      {
       "p": "Why are photos restricted here?",
       "o": [
        "The lighting is poor",
        "A camera broke",
        "A secret design is being tested",
        "The tour is late"
       ],
       "a": "A secret design is being tested",
       "e": "Confidential prototype là mẫu thử cần giữ bí mật."
      },
      {
       "p": "Where can visitors take pictures?",
       "o": [
        "The showroom",
        "The cutting area",
        "The car park",
        "The laboratory"
       ],
       "a": "The showroom",
       "e": "Instead chuyển địa điểm chụp sang phòng trưng bày."
      }
     ],
     "start": 88
    },
    {
     "part": 4,
     "body": "",
     "audio": "Good news for downtown cyclists. Starting in May, the station garage will offer indoor bicycle parking on its lowest level. The first hour is free. For longer stays, buy a day pass from the machine next to the lift. Monthly passes will be introduced in July.",
     "recording": "set-46-51",
     "qs": [
      {
       "p": "What begins in May?",
       "o": [
        "A train route",
        "A repair class",
        "Monthly ticket sales",
        "Indoor bicycle parking"
       ],
       "a": "Indoor bicycle parking",
       "e": "Tháng Năm mở nơi giữ xe, tháng Bảy mới bán vé tháng."
      },
      {
       "p": "What costs nothing?",
       "o": [
        "A full day",
        "A whole month",
        "Equipment rental",
        "The first hour"
       ],
       "a": "The first hour",
       "e": "First hour giới hạn thời gian miễn phí ở một giờ."
      },
      {
       "p": "Where is the ticket machine?",
       "o": [
        "On the platform",
        "At a bus stop",
        "Inside a shop",
        "Beside the lift"
       ],
       "a": "Beside the lift",
       "e": "Next to đồng nghĩa beside, chỉ vị trí cạnh thang máy."
      }
     ],
     "start": 91
    },
    {
     "part": 4,
     "body": "",
     "audio": "I'm pleased to announce that our design team won the regional packaging award. The judges singled out our refillable soap bottle for its simple locking mechanism. The prize money will fund a summer internship. Applications will open on our careers page next week.",
     "recording": "set-46-52",
     "qs": [
      {
       "p": "What was recognised?",
       "o": [
        "A container design",
        "A sales record",
        "A training course",
        "A television ad"
       ],
       "a": "A container design",
       "e": "Chai xà phòng đạt giải thiết kế bao bì."
      },
      {
       "p": "What impressed the judges?",
       "o": [
        "A low price",
        "A bright label",
        "A large capacity",
        "A simple lock"
       ],
       "a": "A simple lock",
       "e": "Singled out vì locking mechanism đơn giản, không nói giá."
      },
      {
       "p": "How will the prize be used?",
       "o": [
        "To pay a fine",
        "To buy land",
        "To replace machinery",
        "To fund an internship"
       ],
       "a": "To fund an internship",
       "e": "Fund nghĩa là tài trợ kỳ thực tập mùa hè."
      }
     ],
     "start": 94
    },
    {
     "part": 4,
     "body": "",
     "audio": "Before you check out, remember that our airport shuttle now leaves from the conference centre behind the hotel. The usual pickup area is being paved. Allow five minutes to walk there. If you have heavy luggage, dial zero and a porter will come to your room.",
     "recording": "set-46-53",
     "qs": [
      {
       "p": "Who is listening?",
       "o": [
        "Airline pilots",
        "Construction crews",
        "Hotel guests",
        "Conference speakers only"
       ],
       "a": "Hotel guests",
       "e": "Check out và your room cho thấy người đang ở khách sạn."
      },
      {
       "p": "Why was the pickup point moved?",
       "o": [
        "A delayed flight",
        "An exhibition",
        "A parking fee",
        "Paving work"
       ],
       "a": "Paving work",
       "e": "Usual area is being paved nghĩa là đang thi công lát đường."
      },
      {
       "p": "How can guests request baggage assistance?",
       "o": [
        "Dial zero",
        "Visit the airport",
        "Wait outside",
        "Email the driver"
       ],
       "a": "Dial zero",
       "e": "Dial zero gọi nhân viên hành lý tới phòng."
      }
     ],
     "start": 97
    }
   ],
   "n": 100
  },
  {
   "name": "Reading",
   "min": 75,
   "blocks": [
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "All visitors must sign in before ___ the laboratory.",
       "o": [
        "entered",
        "enter",
        "entrance",
        "entering"
       ],
       "a": "entering",
       "e": "Khách phải đăng ký trước khi vào phòng thí nghiệm. Before theo sau bằng V-ing khi lược chủ ngữ."
      }
     ],
     "start": 0
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The roof repairs were completed two days ahead ___ schedule.",
       "o": [
        "at",
        "of",
        "from",
        "with"
       ],
       "a": "of",
       "e": "Sửa mái xong sớm hai ngày. Ahead of schedule là trước tiến độ."
      }
     ],
     "start": 1
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Each of the sample bottles ___ a unique barcode.",
       "o": [
        "have",
        "having",
        "to have",
        "has"
       ],
       "a": "has",
       "e": "Mỗi chai có mã riêng. Chủ ngữ each số ít dù bottles số nhiều."
      }
     ],
     "start": 2
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Ms. Wu explained the procedure so ___ that no one needed assistance.",
       "o": [
        "clearly",
        "clear",
        "clarity",
        "clears"
       ],
       "a": "clearly",
       "e": "Bà Wu giải thích rõ đến mức không ai cần trợ giúp. Trạng từ bổ nghĩa explained."
      }
     ],
     "start": 3
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The revised quote is valid ___ the end of September.",
       "o": [
        "during",
        "while",
        "within",
        "until"
       ],
       "a": "until",
       "e": "Báo giá có hiệu lực đến hết tháng Chín. Until chỉ điểm kết thúc trạng thái."
      }
     ],
     "start": 4
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Please send the signed forms directly to ___.",
       "o": [
        "my",
        "me",
        "mine",
        "myself"
       ],
       "a": "me",
       "e": "Gửi thẳng mẫu đã ký cho tôi. Sau giới từ to cần tân ngữ, không dùng phản thân vì chủ ngữ ngầm là you."
      }
     ],
     "start": 5
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The technician identified the ___ of the unusual vibration.",
       "o": [
        "causal",
        "caused",
        "causing",
        "cause"
       ],
       "a": "cause",
       "e": "Kỹ thuật viên tìm ra nguyên nhân rung bất thường. The cause of là cụm danh từ."
      }
     ],
     "start": 6
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "___ the heavy rain, every outdoor stall opened on time.",
       "o": [
        "Although",
        "Despite",
        "Because",
        "Even"
       ],
       "a": "Despite",
       "e": "Dù mưa lớn, mọi quầy mở đúng giờ. Despite nhận cụm danh từ, although cần mệnh đề."
      }
     ],
     "start": 7
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The software automatically ___ duplicate entries in the database.",
       "o": [
        "detecting",
        "detection",
        "detects",
        "detect"
       ],
       "a": "detects",
       "e": "Phần mềm tự phát hiện mục trùng. Software là chủ ngữ số ít cần động từ chia hiện tại."
      }
     ],
     "start": 8
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Applicants ___ references are missing will be contacted by phone.",
       "o": [
        "who",
        "whom",
        "whose",
        "which"
       ],
       "a": "whose",
       "e": "Ứng viên thiếu thông tin người giới thiệu sẽ được gọi. Whose thể hiện sở hữu trước references."
      }
     ],
     "start": 9
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We have received very ___ feedback on the new logo so far.",
       "o": [
        "little",
        "few",
        "many",
        "several"
       ],
       "a": "little",
       "e": "Đến nay chúng tôi nhận rất ít phản hồi. Feedback không đếm được nên dùng little."
      }
     ],
     "start": 10
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The west wing is considerably ___ than the original building.",
       "o": [
        "wider",
        "widest",
        "wide",
        "widely"
       ],
       "a": "wider",
       "e": "Cánh phía tây rộng hơn đáng kể. Than đòi hỏi dạng so sánh hơn."
      }
     ],
     "start": 11
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The caterer agreed ___ vegetarian meals at no extra cost.",
       "o": [
        "providing",
        "provided",
        "to provide",
        "provides"
       ],
       "a": "to provide",
       "e": "Nhà cung cấp đồng ý phục vụ món chay miễn phụ phí. Agree đi với to V."
      }
     ],
     "start": 12
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Neither the invoice ___ the packing slip lists a return address.",
       "o": [
        "nor",
        "or",
        "and",
        "but"
       ],
       "a": "nor",
       "e": "Cả hóa đơn lẫn phiếu đóng gói đều không ghi địa chỉ trả hàng. Neither đi đôi với nor."
      }
     ],
     "start": 13
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The hotel offers a ___ shuttle to the railway station.",
       "o": [
        "compliment",
        "complimentary",
        "complimented",
        "compliments"
       ],
       "a": "complimentary",
       "e": "Khách sạn có xe miễn phí tới ga. Complimentary trước danh từ mang nghĩa miễn phí."
      }
     ],
     "start": 14
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "By the time the guests arrived, the staff ___ the tables.",
       "o": [
        "had arranged",
        "will arrange",
        "arrange",
        "are arranging"
       ],
       "a": "had arranged",
       "e": "Nhân viên đã xếp bàn trước khi khách đến. Dùng quá khứ hoàn thành cho hành động trước mốc quá khứ."
      }
     ],
     "start": 15
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The committee voted in ___ of extending the deadline.",
       "o": [
        "favor",
        "favorable",
        "favorably",
        "favors"
       ],
       "a": "favor",
       "e": "Ủy ban bỏ phiếu ủng hộ gia hạn. In favor of là cụm cố định."
      }
     ],
     "start": 16
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Only employees with a valid badge are ___ to use this lift.",
       "o": [
        "permission",
        "permit",
        "permitted",
        "permitting"
       ],
       "a": "permitted",
       "e": "Chỉ người có thẻ hợp lệ được dùng thang máy. Be permitted to là bị động chỉ sự cho phép."
      }
     ],
     "start": 17
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We can ship the goods today ___ payment arrives before noon.",
       "o": [
        "in spite of",
        "provided that",
        "due to",
        "regardless of"
       ],
       "a": "provided that",
       "e": "Có thể gửi hôm nay với điều kiện nhận tiền trước trưa. Provided that nối mệnh đề điều kiện."
      }
     ],
     "start": 18
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Please handle the glass panels with extreme ___.",
       "o": [
        "careful",
        "care",
        "carefully",
        "caringly"
       ],
       "a": "care",
       "e": "Hãy hết sức cẩn thận với các tấm kính. Extreme là tính từ bổ nghĩa danh từ care."
      }
     ],
     "start": 19
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "A new footbridge will link the terminal ___ the parking garage.",
       "o": [
        "among",
        "against",
        "along",
        "to"
       ],
       "a": "to",
       "e": "Cầu đi bộ sẽ nối nhà ga với bãi xe. Link A to B là nối hai địa điểm."
      }
     ],
     "start": 20
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The team postponed ___ the survey until the figures were verified.",
       "o": [
        "publishing",
        "publish",
        "published",
        "to publish"
       ],
       "a": "publishing",
       "e": "Nhóm hoãn công bố khảo sát tới khi xác minh số liệu. Postpone đi với V-ing."
      }
     ],
     "start": 21
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The clock in reception is running ten minutes ___.",
       "o": [
        "slowly",
        "slower",
        "slow",
        "slowness"
       ],
       "a": "slow",
       "e": "Đồng hồ ở lễ tân chậm mười phút. Run ten minutes slow chỉ sai lệch giờ, không chỉ tốc độ thao tác."
      }
     ],
     "start": 22
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Our distributor handles both domestic ___ international orders.",
       "o": [
        "or",
        "and",
        "nor",
        "yet"
       ],
       "a": "and",
       "e": "Nhà phân phối xử lý cả đơn nội địa lẫn quốc tế. Both đi cùng and."
      }
     ],
     "start": 23
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The specialist recommended that the filter ___ replaced immediately.",
       "o": [
        "is",
        "was",
        "being",
        "be"
       ],
       "a": "be",
       "e": "Chuyên gia đề nghị thay bộ lọc ngay. Sau recommend that dùng giả định dạng gốc, bị động là be replaced."
      }
     ],
     "start": 24
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The town has invested ___ in its flood defenses.",
       "o": [
        "heavily",
        "heavy",
        "heaviness",
        "heavier"
       ],
       "a": "heavily",
       "e": "Thị trấn đầu tư mạnh vào phòng lũ. Heavily bổ nghĩa cho invested."
      }
     ],
     "start": 25
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "No refunds will be issued ___ a receipt is presented.",
       "o": [
        "despite",
        "without",
        "unless",
        "during"
       ],
       "a": "unless",
       "e": "Không hoàn tiền trừ khi xuất trình biên lai. Sau unless là mệnh đề có động từ is presented."
      }
     ],
     "start": 26
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The training fee includes access to all course ___.",
       "o": [
        "materially",
        "materials",
        "materialize",
        "materializes"
       ],
       "a": "materials",
       "e": "Học phí gồm quyền truy cập tất cả tài liệu. Course materials là danh từ số nhiều sau all."
      }
     ],
     "start": 27
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The machine shuts down whenever it ___ excessive pressure.",
       "o": [
        "sensing",
        "sense",
        "senses",
        "to sense"
       ],
       "a": "senses",
       "e": "Máy tắt mỗi khi phát hiện áp suất quá cao. It cần động từ số ít ở hiện tại chỉ quy luật."
      }
     ],
     "start": 28
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Our legal advisers have yet ___ the proposed amendment.",
       "o": [
        "to approve",
        "approving",
        "approval",
        "approved"
       ],
       "a": "to approve",
       "e": "Cố vấn pháp lý vẫn chưa duyệt sửa đổi. Have yet to V diễn tả việc tới giờ chưa xảy ra."
      }
     ],
     "start": 29
    },
    {
     "part": 6,
     "body": "Staff notice — New lockers\nThe new lockers will be (131) ___ for use on Monday. To claim one, please (132) ___ your badge at the security desk. (133) ___ . Keep this number private and change it after your first visit. Any items left in the old lockers must be removed (134) ___ Friday evening.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (131).",
       "o": [
        "availability",
        "available",
        "avail",
        "availably"
       ],
       "a": "available",
       "e": "Tủ mới sẵn sàng từ thứ Hai. Be available for use cần tính từ sau be."
      },
      {
       "p": "Choose the best option for blank (132).",
       "o": [
        "present",
        "presence",
        "presenting",
        "presented"
       ],
       "a": "present",
       "e": "Xuất trình thẻ. Please mở câu mệnh lệnh dùng nguyên mẫu."
      },
      {
       "p": "Choose the best option for blank (133).",
       "o": [
        "You will receive a temporary code",
        "The old lockers are made of steel",
        "The desk has been painted",
        "We sell spare keys"
       ],
       "a": "You will receive a temporary code",
       "e": "This number cần một mã số ở trước. Mã tạm giải thích yêu cầu đổi sau lần đầu."
      },
      {
       "p": "Choose the best option for blank (134).",
       "o": [
        "while",
        "among",
        "by",
        "since"
       ],
       "a": "by",
       "e": "Phải lấy đồ chậm nhất tối thứ Sáu. By đánh dấu hạn hoàn tất."
      }
     ],
     "start": 30
    },
    {
     "part": 6,
     "body": "Dear Ms. Lang,\nThank you for (135) ___ a walking tour of our vineyard. Our guide will meet you inside the main gate. (136) ___ . We therefore recommend sturdy shoes. If you need to cancel, please give us at least 24 hours' (137) ___ so that we can offer your place to (138) ___ visitor.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (135).",
       "o": [
        "book",
        "booked",
        "books",
        "booking"
       ],
       "a": "booking",
       "e": "Cảm ơn đã đặt tour. Sau giới từ for dùng danh động từ."
      },
      {
       "p": "Choose the best option for blank (136).",
       "o": [
        "Our grapes are picked in September",
        "The shop sells juice",
        "Your receipt is attached",
        "Several paths are rocky and uneven"
       ],
       "a": "Several paths are rocky and uneven",
       "e": "Therefore giới thiệu hệ quả cần giày chắc. Lối đá gồ ghề là lý do duy nhất phù hợp."
      },
      {
       "p": "Choose the best option for blank (137).",
       "o": [
        "notify",
        "notices",
        "notice",
        "notified"
       ],
       "a": "notice",
       "e": "Báo trước 24 giờ. Give notice dùng danh từ chỉ thời gian báo trước."
      },
      {
       "p": "Choose the best option for blank (138).",
       "o": [
        "others",
        "other than",
        "each of",
        "another"
       ],
       "a": "another",
       "e": "Nhường chỗ cho một khách khác. Another đứng trước danh từ đếm được số ít."
      }
     ],
     "start": 34
    },
    {
     "part": 6,
     "body": "Press release — Linford Textiles\nLinford has (139) ___ a new line of curtains made from recycled cotton. The fabric blocks sunlight (140) ___ allowing air to circulate. (141) ___ . As a result, customers can now order directly from our website instead of visiting a showroom. Delivery is free for orders (142) ___ £80.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (139).",
       "o": [
        "launch",
        "launched",
        "launching",
        "launches"
       ],
       "a": "launched",
       "e": "Hãng đã ra mắt dòng rèm mới. Has đi với quá khứ phân từ."
      },
      {
       "p": "Choose the best option for blank (140).",
       "o": [
        "although it",
        "because of",
        "while",
        "during"
       ],
       "a": "while",
       "e": "Vải vừa chắn nắng vừa cho không khí lưu thông. While nối hành động đồng thời dạng rút gọn."
      },
      {
       "p": "Choose the best option for blank (141).",
       "o": [
        "The factory closes in winter",
        "Our oldest machine was sold",
        "The showroom needs repairs",
        "Our online store opened yesterday"
       ],
       "a": "Our online store opened yesterday",
       "e": "As a result dẫn tới đặt hàng qua web. Cửa hàng trực tuyến mới mở tạo ra khả năng đó."
      },
      {
       "p": "Choose the best option for blank (142).",
       "o": [
        "exceeding",
        "exceed",
        "exceeded",
        "excessively"
       ],
       "a": "exceeding",
       "e": "Miễn phí với đơn vượt 80 bảng. Orders exceeding rút gọn từ orders that exceed."
      }
     ],
     "start": 38
    },
    {
     "part": 6,
     "body": "Maintenance update\nYesterday a crane (143) ___ the damaged sign above our shop. A replacement is being made at a local workshop. (144) ___ . Until then, look for the green flag beside our door. Our opening hours remain (145) ___, and staff are ready to (146) ___ you as usual.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (143).",
       "o": [
        "removes",
        "removing",
        "removal",
        "removed"
       ],
       "a": "removed",
       "e": "Yesterday xác định quá khứ đơn. Cần cẩu đã tháo biển hỏng."
      },
      {
       "p": "Choose the best option for blank (144).",
       "o": [
        "Our sales figures have improved",
        "The flag is made of silk",
        "It should be installed next week",
        "Please keep your receipts"
       ],
       "a": "It should be installed next week",
       "e": "Until then cần mốc tương lai khi biển mới được lắp. Trước mốc ấy dùng cờ để nhận diện."
      },
      {
       "p": "Choose the best option for blank (145).",
       "o": [
        "unchangingly",
        "change",
        "unchanged",
        "changing them"
       ],
       "a": "unchanged",
       "e": "Giờ mở cửa vẫn như cũ. Remain đi với tính từ unchanged."
      },
      {
       "p": "Choose the best option for blank (146).",
       "o": [
        "assisting",
        "assistance",
        "assist",
        "assisted"
       ],
       "a": "assist",
       "e": "Nhân viên sẵn sàng giúp khách. Ready to theo sau bởi động từ nguyên mẫu."
      }
     ],
     "start": 42
    },
    {
     "part": 7,
     "body": "NOTICE • Central Pool\nThe diving board is reserved for a junior competition from 9 to 11 on Sunday. The lanes remain open to members. Spectators should use the balcony entrance.",
     "audio": "",
     "qs": [
      {
       "p": "What is restricted on Sunday morning?",
       "o": [
        "The diving board",
        "The entire pool",
        "The balcony",
        "The changing area"
       ],
       "a": "The diving board",
       "e": "Chỉ ván nhảy được dành riêng. Các làn bơi vẫn mở."
      },
      {
       "p": "Where should spectators enter?",
       "o": [
        "By the lanes",
        "At the balcony",
        "At the gym",
        "Through the café"
       ],
       "a": "At the balcony",
       "e": "Spectators là khán giả, được chỉ tới balcony entrance."
      }
     ],
     "start": 46
    },
    {
     "part": 7,
     "body": "Message from Lila to Eric, 8:10\nMy bus broke down. Please start the staff briefing without me. The attendance list is inside the red folder on my desk. I'll join you by phone in five minutes.",
     "audio": "",
     "qs": [
      {
       "p": "What delayed Lila?",
       "o": [
        "A lost file",
        "A phone call",
        "A vehicle failure",
        "A schedule change"
       ],
       "a": "A vehicle failure",
       "e": "Broke down nghĩa là xe buýt hỏng. Cuộc gọi là phương án tham gia sau đó."
      },
      {
       "p": "What is Eric asked to do?",
       "o": [
        "Repair a bus",
        "Begin a meeting",
        "Print a list",
        "Cancel a call"
       ],
       "a": "Begin a meeting",
       "e": "Start the briefing là bắt đầu họp ngắn mà không chờ Lila."
      }
     ],
     "start": 48
    },
    {
     "part": 7,
     "body": "PARK AUDIO TOURS\nBorrow a headset for £6 plus a £10 refundable deposit. Return equipment to the kiosk by 5 p.m. to recover your deposit. Spanish and Italian recordings are available on request.",
     "audio": "",
     "qs": [
      {
       "p": "How much must be paid initially for one headset?",
       "o": [
        "£10",
        "£6",
        "£4",
        "£16"
       ],
       "a": "£16",
       "e": "Thanh toán ban đầu gồm 6 bảng thuê cộng 10 bảng cọc, tổng 16."
      },
      {
       "p": "How can visitors get the deposit back?",
       "o": [
        "Present a passport",
        "Return the headset on time",
        "Choose Spanish",
        "Book in advance"
       ],
       "a": "Return the headset on time",
       "e": "Phải trả thiết bị tại quầy trước hạn 5 giờ. Ngôn ngữ không ảnh hưởng tiền cọc."
      }
     ],
     "start": 50
    },
    {
     "part": 7,
     "body": "Email • Subject: Trial shipment\nDear Priya, the insulated boxes held the required temperature for eight hours, two hours short of our target. Please ask the supplier to increase the thickness of the lining. We'll test a second batch in the same van on Friday. — Sam",
     "audio": "",
     "qs": [
      {
       "p": "What was the target duration?",
       "o": [
        "Ten hours",
        "Eight hours",
        "Six hours",
        "Two hours"
       ],
       "a": "Ten hours",
       "e": "Tám giờ còn thiếu hai nên mục tiêu là mười giờ."
      },
      {
       "p": "What change is requested?",
       "o": [
        "A smaller van",
        "Fewer boxes",
        "Earlier delivery",
        "Thicker insulation"
       ],
       "a": "Thicker insulation",
       "e": "Increase thickness of the lining là tăng độ dày lớp lót cách nhiệt."
      },
      {
       "p": "What will remain the same?",
       "o": [
        "The batch",
        "The lining thickness",
        "The vehicle",
        "The supplier's price"
       ],
       "a": "The vehicle",
       "e": "Same van xác nhận giữ xe để thử. Không có dữ kiện giá."
      }
     ],
     "start": 52
    },
    {
     "part": 7,
     "body": "Wilder & Co. • Vacancy\nOur theatre needs a weekend wardrobe assistant to repair costumes and record loans. Sewing skills are essential. Experience in theatre is helpful but optional. Send a short video demonstrating a repair rather than a written application. Interviews will be held backstage.",
     "audio": "",
     "qs": [
      {
       "p": "Which industry is hiring?",
       "o": [
        "Banking",
        "Agriculture",
        "Performing arts",
        "Aviation"
       ],
       "a": "Performing arts",
       "e": "Theatre và costumes chỉ ngành biểu diễn."
      },
      {
       "p": "What is required?",
       "o": [
        "Theatre experience",
        "Sewing ability",
        "A finance degree",
        "Weekday availability"
       ],
       "a": "Sewing ability",
       "e": "Essential là bắt buộc. Kinh nghiệm sân khấu chỉ helpful."
      },
      {
       "p": "What should candidates submit?",
       "o": [
        "A letter",
        "A costume",
        "A reference list",
        "A video"
       ],
       "a": "A video",
       "e": "Rather than loại hồ sơ viết, thay bằng video thao tác sửa."
      }
     ],
     "start": 55
    },
    {
     "part": 7,
     "body": "Team chat\nDan: The translation is finished but the chart still shows last year's prices.\nAna: I uploaded the new figures to our shared drive at noon.\nDan: I see them now. I'll update the chart and send the leaflet to print.\nAna: Hold off until I check the phone number on the back.",
     "audio": "",
     "qs": [
      {
       "p": "What is outdated?",
       "o": [
        "A translation",
        "A logo",
        "A price chart",
        "A map"
       ],
       "a": "A price chart",
       "e": "Dan nói biểu đồ vẫn dùng giá năm ngoái."
      },
      {
       "p": "Where are the revised figures?",
       "o": [
        "On a shared drive",
        "In a newspaper",
        "On a noticeboard",
        "In a drawer"
       ],
       "a": "On a shared drive",
       "e": "Ana đã tải số liệu lên ổ dùng chung lúc trưa."
      },
      {
       "p": "What does Ana mean by “Hold off”?",
       "o": [
        "Keep the old prices",
        "Delete the chart",
        "Delay printing",
        "Answer a call"
       ],
       "a": "Delay printing",
       "e": "Ana cần xác minh số điện thoại trước khi Dan gửi in, nên yêu cầu chờ."
      }
     ],
     "start": 58
    },
    {
     "part": 7,
     "body": "Customer review • Hilltop Inn\nThe photos suggested a quiet retreat, but my room overlooked a busy delivery entrance. On my second night the receptionist moved me to the garden wing without charging extra. The breakfast pastries alone would bring me back. I hope the inn adds curtains to the glass doors there.",
     "audio": "",
     "qs": [
      {
       "p": "What bothered the reviewer initially?",
       "o": [
        "Noise",
        "Room temperature",
        "Slow service",
        "Expensive breakfast"
       ],
       "a": "Noise",
       "e": "Cửa giao hàng tấp nập trái với kỳ vọng yên tĩnh."
      },
      {
       "p": "How did the inn respond?",
       "o": [
        "It provided a taxi",
        "It changed the room",
        "It closed the entrance",
        "It offered a refund"
       ],
       "a": "It changed the room",
       "e": "Lễ tân chuyển sang khu vườn không phụ phí, không hoàn tiền."
      },
      {
       "p": "What is especially praised?",
       "o": [
        "Baked goods",
        "The curtains",
        "The website",
        "The glass doors"
       ],
       "a": "Baked goods",
       "e": "Pastries là bánh ngọt đủ hấp dẫn khách quay lại. Rèm là đề xuất bổ sung."
      }
     ],
     "start": 61
    },
    {
     "part": 7,
     "body": "City Grant Bulletin\nSmall retailers may apply for up to £900 to improve access for wheelchair users. The grant covers half the approved cost. Work must begin after written approval. Photographs taken before and after construction must accompany the final claim.",
     "audio": "",
     "qs": [
      {
       "p": "Who can apply?",
       "o": [
        "Bus passengers",
        "Small shop owners",
        "Hospital patients",
        "Construction workers only"
       ],
       "a": "Small shop owners",
       "e": "Small retailers là chủ cửa hàng bán lẻ nhỏ."
      },
      {
       "p": "What grant would an approved £1,200 project receive?",
       "o": [
        "£900",
        "£1200",
        "£600",
        "£300"
       ],
       "a": "£600",
       "e": "Một nửa của 1200 là 600, dưới trần 900."
      },
      {
       "p": "What must accompany the claim?",
       "o": [
        "Two sets of photographs",
        "A medical report",
        "A lease extension",
        "A product catalogue"
       ],
       "a": "Two sets of photographs",
       "e": "Cần ảnh trước và sau thi công, không chỉ ảnh hoàn thành."
      }
     ],
     "start": 64
    },
    {
     "part": 7,
     "body": "Memo • Records room\nOn 3 March we will begin transferring paper contracts to secure digital storage. Files dated before 2015 will be handled first. Each department should assign one representative to check the scanned copies against the originals. Only after that check may originals be sent to the locked disposal bins. Payroll records are outside the scope of this project.",
     "audio": "",
     "qs": [
      {
       "p": "What is the project's purpose?",
       "o": [
        "Recruiting clerks",
        "Reviewing salaries",
        "Digitising contracts",
        "Buying office furniture"
       ],
       "a": "Digitising contracts",
       "e": "Chuyển hợp đồng giấy sang nơi lưu số là số hóa."
      },
      {
       "p": "Which files have priority?",
       "o": [
        "New payroll records",
        "Recent receipts",
        "Unsigned invoices",
        "Older contracts"
       ],
       "a": "Older contracts",
       "e": "Before 2015 chỉ hợp đồng cũ được xử lý trước."
      },
      {
       "p": "What must happen before disposal?",
       "o": [
        "Staff must be paid",
        "Keys must be replaced",
        "Clients must sign again",
        "Copies must be verified"
       ],
       "a": "Copies must be verified",
       "e": "Only after that check quy định đối chiếu bản quét trước khi bỏ bản gốc."
      },
      {
       "p": "What is excluded?",
       "o": [
        "Paper contracts",
        "Older files",
        "Payroll data",
        "Scanned copies"
       ],
       "a": "Payroll data",
       "e": "Outside the scope nghĩa là hồ sơ lương nằm ngoài dự án."
      }
     ],
     "start": 67
    },
    {
     "part": 7,
     "body": "Local Business News\nTwo former bakers have opened a business renting commercial kitchens by the hour. They came up with the idea while trying to fulfil a large wedding order in a tiny apartment. Their premises contain four kitchens and a photography room that tenants can reserve separately. In response to requests from night-shift workers, two kitchens will soon be available around the clock.",
     "audio": "",
     "qs": [
      {
       "p": "What is rented by the hour?",
       "o": [
        "Cooking facilities",
        "Wedding dresses",
        "Apartments",
        "Delivery vehicles"
       ],
       "a": "Cooking facilities",
       "e": "Commercial kitchens là bếp kinh doanh cho thuê theo giờ."
      },
      {
       "p": "What inspired the owners?",
       "o": [
        "Limited space for a large order",
        "A photography course",
        "A factory closure",
        "A business loan"
       ],
       "a": "Limited space for a large order",
       "e": "Đơn cưới lớn trong căn hộ nhỏ khiến họ nhận ra nhu cầu."
      },
      {
       "p": "Which space needs a separate booking?",
       "o": [
        "The lobby",
        "The garden",
        "The photography room",
        "The dining hall"
       ],
       "a": "The photography room",
       "e": "Reserve separately chỉ phòng chụp ảnh."
      },
      {
       "p": "What development is planned?",
       "o": [
        "A fifth kitchen",
        "Continuous access to two kitchens",
        "Free wedding catering",
        "An apartment complex"
       ],
       "a": "Continuous access to two kitchens",
       "e": "Around the clock nghĩa là suốt ngày đêm và chỉ áp dụng hai bếp."
      }
     ],
     "start": 71
    },
    {
     "part": 7,
     "body": "ORDER 318 • June 4\nSix desk lamps at £25 each. Standard delivery £12. Expected June 9. Contact: Maya Bell.\nEMAIL • June 10\nMaya, we are sorry the shipment arrived a day late. Two lamps were damaged in transit. We have sent replacements and refunded the delivery fee. Please keep the packaging until our carrier collects the damaged units on June 12. — Glen",
     "audio": "",
     "qs": [
      {
       "p": "What was ordered?",
       "o": [
        "Lighting equipment",
        "Office desks",
        "Shipping labels",
        "Tool kits"
       ],
       "a": "Lighting equipment",
       "e": "Desk lamps là đèn bàn, không phải bàn."
      },
      {
       "p": "What was the original total including delivery?",
       "o": [
        "£162",
        "£150",
        "£137",
        "£175"
       ],
       "a": "£162",
       "e": "Sáu đèn giá 25 thành 150, cộng phí 12 là 162."
      },
      {
       "p": "When did the lamps arrive?",
       "o": [
        "June 4",
        "June 9",
        "June 10",
        "June 12"
       ],
       "a": "June 10",
       "e": "Đơn dự kiến ngày 9 và email nói trễ một ngày, suy ra ngày 10."
      },
      {
       "p": "What amount was refunded?",
       "o": [
        "£25",
        "£50",
        "£12",
        "£150"
       ],
       "a": "£12",
       "e": "Email hoàn phí giao, đơn ghi khoản này 12 bảng. Hai đèn hỏng được thay thế."
      },
      {
       "p": "What should Maya retain?",
       "o": [
        "The carrier's van",
        "All replacement lamps",
        "Packing materials",
        "A cash voucher"
       ],
       "a": "Packing materials",
       "e": "Keep the packaging để chờ đơn vị vận chuyển lấy hàng lỗi."
      }
     ],
     "start": 75
    },
    {
     "part": 7,
     "body": "WORKSHOP SCHEDULE\nRoom A • Monday morning: Budgeting. Monday afternoon: Hiring.\nRoom B • Tuesday morning: Negotiation. Tuesday afternoon: Public speaking.\nMESSAGE\nTo: Joel\nI've moved you from the final session to the first one on Tuesday as requested. Your new instructor is Sara Lim. Please bring a recent supplier quotation for the pair exercise. The room is unchanged. — Tess",
     "audio": "",
     "qs": [
      {
       "p": "Which topic was Joel originally assigned?",
       "o": [
        "Budgeting",
        "Public speaking",
        "Hiring",
        "Negotiation"
       ],
       "a": "Public speaking",
       "e": "Final session là buổi cuối chiều thứ Ba, chủ đề diễn thuyết."
      },
      {
       "p": "What will Joel study instead?",
       "o": [
        "Recruitment",
        "Negotiation",
        "Bookkeeping",
        "Design"
       ],
       "a": "Negotiation",
       "e": "First one on Tuesday là đàm phán sáng thứ Ba."
      },
      {
       "p": "Where should he go?",
       "o": [
        "Room A",
        "Room B",
        "The lobby",
        "The auditorium"
       ],
       "a": "Room B",
       "e": "Cả hai buổi thứ Ba ở B, khớp room unchanged."
      },
      {
       "p": "Who will teach Joel?",
       "o": [
        "Tess",
        "Joel",
        "A supplier",
        "Sara Lim"
       ],
       "a": "Sara Lim",
       "e": "Tess thông báo tên giảng viên mới là Sara Lim."
      },
      {
       "p": "What will be used in the exercise?",
       "o": [
        "A quotation",
        "A speech recording",
        "A job application",
        "A budget report"
       ],
       "a": "A quotation",
       "e": "Supplier quotation là báo giá dùng khi luyện theo cặp."
      }
     ],
     "start": 80
    },
    {
     "part": 7,
     "body": "ADVERTISEMENT\nBay Cruises • Harbour trip £18, sunset trip £26. Groups of ten or more save £3 per person. Meals not included.\nBOOKING\nSunset trip, 14 August. Twelve passengers. Organiser: Nell Price. Departure 6 p.m.\nUPDATE\nNell, the vessel will now leave from Pier 8 instead of Pier 2. Please meet our guide there thirty minutes before departure. You may bring sandwiches, but hot drinks must be purchased on board.",
     "audio": "",
     "qs": [
      {
       "p": "Which service did Nell select?",
       "o": [
        "A morning flight",
        "A harbour trip",
        "A dinner package",
        "An evening cruise"
       ],
       "a": "An evening cruise",
       "e": "Booking ghi Sunset trip lúc 6 giờ tối."
      },
      {
       "p": "What price applies per passenger?",
       "o": [
        "£26",
        "£15",
        "£18",
        "£23"
       ],
       "a": "£23",
       "e": "Đoàn 12 đủ giảm 3 trên giá hoàng hôn 26, còn 23."
      },
      {
       "p": "Where should the group gather?",
       "o": [
        "Pier 8",
        "Pier 2",
        "A restaurant",
        "The ticket hall"
       ],
       "a": "Pier 8",
       "e": "Update thay bến 2 bằng bến 8."
      },
      {
       "p": "When should they meet the guide?",
       "o": [
        "6:00 p.m.",
        "6:30 p.m.",
        "5:30 p.m.",
        "5:00 p.m."
       ],
       "a": "5:30 p.m.",
       "e": "Trừ 30 phút khỏi 6 giờ theo yêu cầu tập trung."
      },
      {
       "p": "What may passengers bring?",
       "o": [
        "Hot coffee",
        "Hot tea",
        "Sandwiches",
        "Hot chocolate"
       ],
       "a": "Sandwiches",
       "e": "Sandwiches được mang, đồ uống nóng phải mua trên tàu."
      }
     ],
     "start": 85
    },
    {
     "part": 7,
     "body": "RENTAL TERMS\nCamera £40 per day. Tripod £8 per day. Late return £15 per order. Members receive free tripod rental.\nRECEIPT\nCustomer: Luis Park, member since April. One camera and one tripod for two days. Due Friday at 4 p.m.\nSTAFF NOTE\nLuis returned both items on Saturday morning. A system failure prevented returns on Friday afternoon. Waive the late charge for everyone affected. His camera strap needs replacing before the next hire.",
     "audio": "",
     "qs": [
      {
       "p": "Which accessory is covered by membership?",
       "o": [
        "A memory card",
        "A lens",
        "A tripod",
        "A case"
       ],
       "a": "A tripod",
       "e": "Quy định miễn thuê chân máy cho thành viên."
      },
      {
       "p": "How much is the two-day rental before penalties?",
       "o": [
        "£96",
        "£88",
        "£80",
        "£40"
       ],
       "a": "£80",
       "e": "Luis là thành viên nên chỉ trả hai ngày máy ảnh, mỗi ngày 40."
      },
      {
       "p": "When were the items returned?",
       "o": [
        "Friday morning",
        "Friday afternoon",
        "Saturday morning",
        "Thursday evening"
       ],
       "a": "Saturday morning",
       "e": "Friday là hạn, ghi chú xác nhận trả thực tế sáng thứ Bảy."
      },
      {
       "p": "Why is the penalty waived?",
       "o": [
        "Luis paid cash",
        "The strap was new",
        "The shop's system failed",
        "The rental lasted a week"
       ],
       "a": "The shop's system failed",
       "e": "Hệ thống ngăn trả đúng hạn nên cửa hàng miễn phí phạt cho mọi người bị ảnh hưởng."
      },
      {
       "p": "What needs attention before another rental?",
       "o": [
        "A battery",
        "A strap",
        "A screen",
        "A tripod leg"
       ],
       "a": "A strap",
       "e": "Dòng cuối ghi camera strap cần thay trước lượt thuê sau."
      }
     ],
     "start": 90
    },
    {
     "part": 7,
     "body": "JOB POSTING\nWest Lake Tours seeks a bilingual guide for weekend walking tours. Applicants must know the historic district and speak Spanish. Training begins October 6.\nAPPLICATION EXTRACT\nI spent three years leading visitors through the historic district. I grew up in Madrid and now teach Spanish on weekday evenings. — Rosa Diaz\nREPLY\nDear Ms. Diaz, please come to the visitor centre on September 28 for a short interview. Prepare a five-minute introduction to the old courthouse in Spanish. We will supply a street map. — Alan",
     "audio": "",
     "qs": [
      {
       "p": "What schedule does the job involve?",
       "o": [
        "Weekends",
        "Weekday evenings",
        "Every morning",
        "Night shifts"
       ],
       "a": "Weekends",
       "e": "Weekend walking tours là lịch công việc. Tối trong tuần là lúc Rosa dạy."
      },
      {
       "p": "Which experience meets a geographical requirement?",
       "o": [
        "Teaching on evenings",
        "Living in Madrid",
        "Guiding in the historic district",
        "Drawing maps"
       ],
       "a": "Guiding in the historic district",
       "e": "Quảng cáo cần biết khu lịch sử. Ba năm dẫn khách tại đó đáp ứng yêu cầu."
      },
      {
       "p": "When is the interview?",
       "o": [
        "October 6",
        "October 28",
        "September 6",
        "September 28"
       ],
       "a": "September 28",
       "e": "Ngày 28 tháng Chín là phỏng vấn, 6 tháng Mười bắt đầu đào tạo."
      },
      {
       "p": "What must Rosa prepare?",
       "o": [
        "A short talk about a courthouse",
        "A full itinerary",
        "A Spanish textbook",
        "A printed map"
       ],
       "a": "A short talk about a courthouse",
       "e": "Reply yêu cầu giới thiệu tòa án cũ năm phút bằng tiếng Tây Ban Nha."
      },
      {
       "p": "What will Alan's organisation provide?",
       "o": [
        "Transport",
        "Accommodation",
        "A map",
        "A language course"
       ],
       "a": "A map",
       "e": "We will supply a street map nghĩa là đơn vị tuyển dụng cung cấp bản đồ."
      }
     ],
     "start": 95
    }
   ],
   "n": 100
  }
 ]
})
 examSlugs.push("ielts-25","toeic-24")
 tests.push({
 "name": "IELTS Academic · Đề độc lập 25",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 30,
   "blocks": [
    {
     "part": 1,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "I'd like to book a stall at the riverside fair. My surname's Moss, M O double S.|And what will you sell? We already have plenty of pottery.|Just candles. Is there room on Saturday?|No, but Sunday is available. The fee is thirty pounds plus a deposit of ten.|Fine. Can I have a spot near the bridge?|Those are reserved for food. I can put you opposite the fountain. Bring your own chair. A table is included.|How early can we get in?|From eight. Leave your van in the school car park and use the west gate. Bring your permit to show security.|Can I pay by card now?|We'll send a link by email tonight. Payment is due by Thursday.",
     "recording": "set-47-0",
     "qs": [
      {
       "p": "Seller's surname",
       "e": "M O double S là M, O và hai chữ S. Viết liền thành Moss.",
       "a": "Moss",
       "o": []
      },
      {
       "p": "Items for sale",
       "e": "Just candles xác nhận chỉ bán nến. Pottery là mặt hàng đã có nhiều gian bán.",
       "a": "candles",
       "o": []
      },
      {
       "p": "Day available",
       "e": "Thứ Bảy là ngày khách hỏi nhưng bị từ chối. Sau but mới là ngày còn trống.",
       "a": "Sunday",
       "o": []
      },
      {
       "p": "Deposit in pounds",
       "e": "Deposit là khoản đặt cọc mười bảng. Ba mươi bảng là phí thuê riêng.",
       "a": "10",
       "o": []
      },
      {
       "p": "Stall opposite the ___",
       "e": "Near the bridge là đề nghị ban đầu. Vị trí được cấp đối diện đài phun nước.",
       "a": "fountain",
       "o": []
      },
      {
       "p": "Seller must supply a ___",
       "e": "Bring your own chỉ vật phải tự mang. Bàn đã có trong giá thuê.",
       "a": "chair",
       "o": []
      },
      {
       "p": "Car park at the ___",
       "e": "School bổ nghĩa cho car park, nơi để xe trước khi vào hội chợ.",
       "a": "school",
       "o": []
      },
      {
       "p": "Entrance via the ___ gate",
       "e": "Use the west gate chỉ hướng cổng. Điền tính từ chỉ phương hướng trước gate.",
       "a": "west",
       "o": []
      },
      {
       "p": "Document to show security",
       "e": "Bring your permit nghĩa là mang giấy phép trình bảo vệ, không phải thư thanh toán.",
       "a": "permit",
       "o": []
      },
      {
       "p": "Payment deadline",
       "e": "Due by là hạn chót thứ Năm. Tonight chỉ thời điểm gửi liên kết.",
       "a": "Thursday",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "Choose ONE answer for each question.",
     "audio": "Welcome to Quarry Island. You came by boat, but the first workers here used a narrow wooden bridge. A storm swept it away in nineteen twelve. The island was famous for slate, especially for school writing boards. When cheaper materials came along, orders dried up. The old cutting shed now houses a small theatre. Today's show has moved outdoors because the lighting system is being repaired. If you're here with young children, pick up a free puzzle sheet at the pier. The cliff path is open again, although cyclists must dismount there. For lunch I recommend the orchard as there's plenty of shade. The cafe takes cash only. Finally, keep your return ticket handy. We'll call passengers by the colour printed on it, rather than by booking number.",
     "recording": "set-47-1",
     "qs": [
      {
       "p": "How did the earliest workers reach the island?",
       "e": "But chuyển từ cách khách đến hôm nay sang cầu gỗ mà công nhân từng dùng.",
       "a": "By bridge",
       "o": [
        "By bridge",
        "By boat",
        "By rail"
       ]
      },
      {
       "p": "Why did the bridge disappear?",
       "e": "Swept it away nghĩa là cuốn trôi. Chủ thể là cơn bão năm 1912.",
       "a": "A storm destroyed it",
       "o": [
        "A storm destroyed it",
        "It was sold",
        "Workers dismantled it"
       ]
      },
      {
       "p": "What was made from local slate?",
       "e": "Especially nhấn mạnh ứng dụng đá phiến làm bảng viết cho học sinh.",
       "a": "Writing boards",
       "o": [
        "Stage lights",
        "Boat seats",
        "Writing boards"
       ]
      },
      {
       "p": "Why did orders decline?",
       "e": "Cheaper materials là vật liệu cạnh tranh rẻ hơn. Dried up ở đây chỉ đơn hàng cạn dần.",
       "a": "Cheaper alternatives appeared",
       "o": [
        "Transport stopped",
        "Cheaper alternatives appeared",
        "Schools closed"
       ]
      },
      {
       "p": "What occupies the cutting shed now?",
       "e": "Now houses nghĩa là hiện được dùng làm nhà hát. Vị trí diễn hôm nay chỉ tạm thời.",
       "a": "A theatre",
       "o": [
        "A shop",
        "A theatre",
        "A school"
       ]
      },
      {
       "p": "Why is the show outside today?",
       "e": "Because dẫn lý do đang sửa hệ thống đèn, không phải vì lượng khách.",
       "a": "Lighting repairs",
       "o": [
        "Lighting repairs",
        "An unusually large audience",
        "A children's race"
       ]
      },
      {
       "p": "Where can families get a puzzle sheet?",
       "e": "At the pier chỉ cầu tàu nơi phát phiếu miễn phí cho trẻ.",
       "a": "At the pier",
       "o": [
        "At the cafe",
        "On the path",
        "At the pier"
       ]
      },
      {
       "p": "What must cyclists do on the cliff path?",
       "e": "Dismount nghĩa là xuống xe. Đường đã mở lại nên không phải quay về.",
       "a": "Walk their bikes",
       "o": [
        "Buy a permit",
        "Turn back",
        "Walk their bikes"
       ]
      },
      {
       "p": "Why is the orchard recommended?",
       "e": "As dẫn lý do vườn có bóng mát. Quán chỉ nhận tiền mặt.",
       "a": "It offers shade",
       "o": [
        "Meals are free",
        "It accepts cards",
        "It offers shade"
       ]
      },
      {
       "p": "How will boarding groups be identified?",
       "e": "Rather than loại số đặt chỗ. Hành khách xem màu in trên vé về.",
       "a": "By ticket colour",
       "o": [
        "By booking number",
        "By surname",
        "By ticket colour"
       ]
      }
     ],
     "start": 10
    },
    {
     "part": 3,
     "body": "Choose ONE answer for each question.",
     "audio": "How did your trial of the new campus map go, Ella?|We recruited visitors at graduation, which meant most were relatives of students. I wish we'd included prospective students too.|Did you measure how long they took to reach the lab?|Yes, but a fire drill made those figures useless. We kept their voice notes instead.|Interesting. I thought the tiny lettering would be their main complaint.|Actually they couldn't match the building names to the signs. The map used abbreviations. And visitors assumed the green line indicated a walking route, though it marked the campus boundary.|We could use dots for that. What about a digital version?|Later. Some visitors had no mobile data. Let's fix the paper copy first. I'll check the official names with reception.|I'll redraw the boundary then. Should we test again this Friday?|The lab will be shut. Let's try during the open day next month, when we can reach the group we missed.",
     "recording": "set-47-2",
     "qs": [
      {
       "p": "Who formed most of Ella's sample?",
       "e": "At graduation giải thích vì sao nhiều người thân tham gia. Applicants là nhóm còn thiếu.",
       "a": "Students' relatives",
       "o": [
        "Applicants",
        "Students' relatives",
        "Lab technicians"
       ]
      },
      {
       "p": "Which measure was discarded?",
       "e": "Those figures chỉ số đo thời gian tới phòng thí nghiệm. Ghi âm được giữ lại.",
       "a": "Travel time",
       "o": [
        "Voice comments",
        "Visitor category",
        "Travel time"
       ]
      },
      {
       "p": "What disrupted the trial?",
       "e": "A fire drill là diễn tập phòng cháy, khiến hành trình không còn bình thường.",
       "a": "A safety exercise",
       "o": [
        "A safety exercise",
        "A power cut",
        "A storm"
       ]
      },
      {
       "p": "What did Ella's partner initially suspect?",
       "e": "I thought thể hiện dự đoán về tiny lettering, khác với phản hồi thực.",
       "a": "Small print",
       "o": [
        "Small print",
        "Inaccurate distances",
        "Missing paths"
       ]
      },
      {
       "p": "Why were building names confusing?",
       "e": "Abbreviations là tên viết tắt nên khách không ghép được với tên trên biển.",
       "a": "They were shortened",
       "o": [
        "They were shortened",
        "They were translated",
        "They were handwritten"
       ]
      },
      {
       "p": "What did visitors think the green line showed?",
       "e": "Assumed là điều khách tưởng. Ranh giới mới là ý định thực của người vẽ.",
       "a": "A walking route",
       "o": [
        "The campus edge",
        "A walking route",
        "A bus line"
       ]
      },
      {
       "p": "Why prioritise paper?",
       "e": "Không có dữ liệu di động khiến một số khách khó xem bản số. Later cho thấy chỉ hoãn.",
       "a": "Some visitors lacked mobile data",
       "o": [
        "Some visitors lacked mobile data",
        "Printing is free",
        "The website is closing"
       ]
      },
      {
       "p": "What will Ella do?",
       "e": "Ella nói sẽ hỏi reception để xác nhận tên chính thức. Người kia vẽ lại ranh giới.",
       "a": "Confirm names",
       "o": [
        "Draw dots",
        "Confirm names",
        "Recruit staff"
       ]
      },
      {
       "p": "Why reject Friday?",
       "e": "Shut nghĩa là đóng cửa. Đây là lý do trực tiếp được nêu ngay sau đề nghị thứ Sáu.",
       "a": "The lab will be closed",
       "o": [
        "The map will be printed",
        "There is a graduation",
        "The lab will be closed"
       ]
      },
      {
       "p": "What is the advantage of the open day?",
       "e": "The group we missed liên hệ với prospective students ở đầu đoạn. Ngày mở cửa thu hút người định nhập học.",
       "a": "Access to prospective students",
       "o": [
        "Access to prospective students",
        "Lower travel costs",
        "Fewer visitors"
       ]
      }
     ],
     "start": 20
    },
    {
     "part": 4,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "Today we'll consider how an archive preserves smell. The team began with a collection of old books, selecting examples by age rather than price. Each volume spent a night in a glass chamber. A pump then drew air through a tube containing a special powder. Heat released the trapped compounds for analysis. Instruments could identify chemicals but not their emotional associations. Volunteers therefore described each sample without seeing its source. Many mentioned vanilla, even though no flavouring had been added. The researchers also asked them to rate intensity on a scale from one to seven. After lunch, participants tended to give lower scores, so future sessions were held in the morning. Between samples, each person stepped onto a balcony for fresh air. The resulting catalogue pairs chemical records with personal descriptions. A local museum plans to use it to recreate the scent of a printer's workshop.",
     "recording": "set-47-3",
     "qs": [
      {
       "p": "Selection criterion for books",
       "e": "By age rather than price xác nhận chọn theo tuổi sách, loại giá bán.",
       "a": "age",
       "o": []
      },
      {
       "p": "Chamber material",
       "e": "Glass chamber là buồng bằng kính, không phải vật liệu làm sách.",
       "a": "glass",
       "o": []
      },
      {
       "p": "Device drawing air through a tube",
       "e": "A pump là chủ thể của drew air, thiết bị hút khí qua ống.",
       "a": "pump",
       "o": []
      },
      {
       "p": "Substance inside the tube",
       "e": "Containing a special powder mô tả chất bột bên trong. Chỉ viết danh từ theo giới hạn một từ.",
       "a": "powder",
       "o": []
      },
      {
       "p": "What released the compounds?",
       "e": "Heat released cho biết nhiệt giải phóng chất bị giữ trong bột.",
       "a": "heat",
       "o": []
      },
      {
       "p": "Scent commonly identified",
       "e": "Nhiều người nhận ra mùi vani dù không hề thêm hương liệu. Câu hỏi hỏi cảm nhận.",
       "a": "vanilla",
       "o": []
      },
      {
       "p": "Top score on the intensity scale",
       "e": "From one to seven cho hai đầu thang điểm. Top chỉ mức cao nhất.",
       "a": "7",
       "o": []
      },
      {
       "p": "Time of day chosen for later sessions",
       "e": "Điểm sau bữa trưa thấp nên chuyển các buổi sau sang sáng.",
       "a": "morning",
       "o": []
      },
      {
       "p": "Place used for fresh air",
       "e": "Stepped onto a balcony nghĩa là bước ra ban công giữa các mẫu.",
       "a": "balcony",
       "o": []
      },
      {
       "p": "Institution planning to recreate a scent",
       "e": "A local museum là đơn vị thực hiện. Workshop là nơi có mùi được tái tạo.",
       "a": "museum",
       "o": []
      }
     ],
     "start": 30
    }
   ],
   "n": 40
  },
  {
   "name": "Reading",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "body": "THE SECOND LIFE OF A SAIL\nA. At East Quay, boat owners used to pay a contractor to remove worn sails. When the sailing club lost its storage shed, a pile of unwanted fabric suddenly appeared on the steps of its office. A local sewing group offered to collect it. They had been buying new material for shopping bags and thought the old sails might do just as well.\nB. The first bags looked impressive until the handles came off. The volunteers had assumed that fabric capable of resisting strong winds would hold a few tins. In fact, exposure to sunlight had weakened certain patches almost invisibly. Pulling a strip by hand told them little. A mechanic devised a test in which a sandbag hung from a sample overnight. Only sections that passed went into bags.\nC. Washing posed another challenge. Domestic machines could take only small pieces, and cutting a sail before cleaning meant losing the chance to use a large panel for an awning. A fruit grower offered shallow tanks normally used for washing apples. In winter, when the harvest was over, the tanks were empty. The group could clean an entire sail without making a single cut.\nD. The club proposed printing its emblem on every finished item. Customers, however, were far more interested in the faded numbers already on the cloth. These allowed them to trace a bag back to a particular boat. The group now keeps a register linking each number with the vessel's history. Buyers can consult it in the shop, although the names of former owners are withheld.\nE. Initially, the volunteers counted every kilogram they collected as waste prevented. A student pointed out that unusable sections were still being thrown away. The group now weighs only finished goods and reports discarded material separately. Its published figure for waste prevention has fallen, even as sales have risen. The members see that apparent setback as evidence that their accounting has improved.",
     "audio": "",
     "qs": [
      {
       "p": "Boat owners previously paid for sail removal.",
       "e": "A dùng used to pay a contractor, xác nhận chủ thuyền từng trả tiền thuê người dọn buồm.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The sewing group had previously used new fabric.",
       "e": "A có buying new material, tức nhóm từng mua vải mới làm túi.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The first bags proved strong enough for ordinary use.",
       "e": "B nói quai túi bị tuột, trái với nhận định túi đủ bền.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The mechanic charged for designing the test.",
       "e": "B nêu người nghĩ ra phép thử nhưng không cho biết có thu phí hay làm miễn phí.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The tanks were available throughout the year.",
       "e": "C nói bể dùng rửa táo và chỉ trống vào mùa đông sau vụ thu hoạch.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Customers preferred the club emblem to old numbers.",
       "e": "D dùng far more interested để nói khách thích số cũ hơn biểu tượng mới.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Most buyers had owned a boat themselves.",
       "e": "D mô tả sở thích truy nguồn túi, không thống kê khách từng sở hữu thuyền.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "What damaged parts of the cloth? ONE WORD",
       "e": "B có exposure to sunlight. Ánh nắng gây yếu vải, gió chỉ là lực mà buồm phải chịu.",
       "a": "sunlight",
       "o": []
      },
      {
       "p": "What weight was used overnight? ONE WORD",
       "e": "B mô tả treo một bao cát lên mẫu qua đêm. Sample là thứ được thử.",
       "a": "sandbag",
       "o": []
      },
      {
       "p": "What large item could be made from an intact panel? ONE WORD",
       "e": "C nêu nguy cơ mất tấm lớn để làm mái che nếu cắt trước khi giặt.",
       "a": "awning",
       "o": []
      },
      {
       "p": "What fruit normally went into the tanks? ONE WORD",
       "e": "C nói tanks normally used for washing apples. Cần danh từ số nhiều như trong bài.",
       "a": "apples",
       "o": []
      },
      {
       "p": "What can shoppers consult to learn a vessel's history? ONE WORD",
       "e": "D dùng consult it, trong đó it thay cho register lưu lịch sử tàu theo số.",
       "a": "register",
       "o": []
      },
      {
       "p": "Why did reported waste prevention fall?",
       "e": "E đổi cách tính từ toàn bộ vải nhận sang thành phẩm. Doanh số thực tế tăng.",
       "a": "Only finished items counted",
       "o": [
        "Sales collapsed",
        "Boats stopped donating",
        "Numbers were removed",
        "Only finished items counted"
       ]
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "MEASURING THE PAUSE\nA. A pause in a radio interview can carry several messages. It can indicate hesitation, mark a change of subject or simply allow a guest to breathe. When a research team set out to compare pauses across programmes, it discovered that even locating a pause required a decision about what counted as speech.\nB. An early computer model labelled every interval below a fixed volume as silence. In a studio this worked reasonably well. Outdoors, traffic often filled the gaps between words. Conversely, a softly spoken guest could vanish from the record while still answering a question. The team replaced the universal limit with one adjusted to each speaker and location.\nC. A second problem lay in the recordings themselves. The public archive held only broadcast versions. Producers frequently shortened interviews to accommodate news bulletins, but their written logs rarely specified which seconds had disappeared. A retired editor supplied original tapes for twelve programmes. Matching them to the broadcasts revealed that pauses before controversial replies were particularly likely to survive editing.\nD. To explore the effect on listeners, the researchers made two versions of a discussion about housing. In one, a long gap preceded an estimate of building costs. In the other, the same gap followed the estimate. Nothing else changed. Listeners who heard the earlier pause were less confident in the speaker's arithmetic, although both groups recalled the number equally well.\nE. Could a similar effect arise in a language unfamiliar to the audience? The team used subtitles, only to find that viewers read the estimate before the speaker reached it. Delaying the text solved that problem but introduced another. Viewers complained that the subtitles were out of step. The researchers abandoned this part of the experiment rather than interpret an ambiguous result.\nF. The team has released its software with sample recordings and a warning. An interval measured in milliseconds may look like a neutral fact. Its interpretation depends on who edited the recording, how the sound was captured and what the listener already knew. For this reason, the accompanying manual asks users to document those circumstances alongside every table of results.",
     "audio": "",
     "qs": [
      {
       "p": "Which paragraph describes a study that was discontinued?",
       "e": "E có abandoned this part, chỉ phần nghiên cứu phụ đề bị dừng vì kết quả khó diễn giải.",
       "a": "E",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph refers to material provided by a former employee in broadcasting?",
       "e": "C nói retired editor cung cấp băng gốc, khác với bản công khai đã biên tập.",
       "a": "C",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph describes opposite errors made by a single method?",
       "e": "B nêu tiếng xe che khoảng lặng và giọng nhỏ bị coi là im lặng. Hai lỗi đi theo hướng ngược nhau.",
       "a": "B",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph lists possible functions of silence?",
       "e": "A liệt kê do dự, chuyển chủ đề và lấy hơi. Các đoạn sau bàn cách đo.",
       "a": "A",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph reports a change in trust without a change in memory?",
       "e": "D phân biệt mức tin vào phép tính giảm với khả năng nhớ số giống nhau.",
       "a": "D",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph gives advice to future users?",
       "e": "F nói tài liệu hướng dẫn yêu cầu ghi hoàn cảnh thu âm kèm bảng kết quả.",
       "a": "F",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "What did the first model rely on?",
       "e": "B dùng fixed volume, một ngưỡng âm lượng cố định chứ không xét nội dung.",
       "a": "A constant loudness limit",
       "o": [
        "Word length",
        "Interview topic",
        "A constant loudness limit",
        "Guest age"
       ]
      },
      {
       "p": "What often forced producers to cut interviews?",
       "e": "C nói to accommodate news bulletins, tức cắt để dành thời lượng cho bản tin.",
       "a": "News bulletins",
       "o": [
        "Traffic",
        "News bulletins",
        "Guest complaints",
        "Missing tapes"
       ]
      },
      {
       "p": "What did the comparison of tapes reveal?",
       "e": "C nói khoảng lặng trước lời đáp gây tranh cãi dễ được giữ lại hơn, bác bỏ việc cắt hết.",
       "a": "Some pauses were selectively retained",
       "o": [
        "All gaps were cut",
        "Logs were accurate",
        "Originals were shorter",
        "Some pauses were selectively retained"
       ]
      },
      {
       "p": "What differed between the housing recordings?",
       "e": "D thay đổi khoảng lặng trước hay sau con số. Độ dài khoảng nghỉ giữ nguyên.",
       "a": "Position of a gap",
       "o": [
        "Cost quoted",
        "Guest's accent",
        "Position of a gap",
        "Total duration"
       ]
      },
      {
       "p": "What did viewers do before hearing the figure?",
       "e": "E nói người xem đọc con số qua phụ đề trước khi người nói đọc đến.",
       "a": "Read it",
       "o": [
        "Read it",
        "Forget it",
        "Calculate it",
        "Dispute it"
       ]
      },
      {
       "p": "What was wrong with the revised subtitles?",
       "e": "Out of step ở E nghĩa là lệch nhịp giữa chữ và tiếng sau khi trì hoãn.",
       "a": "They seemed poorly synchronised",
       "o": [
        "They had spelling errors",
        "They omitted all figures",
        "They covered faces",
        "They seemed poorly synchronised"
       ]
      },
      {
       "p": "What unit of time is mentioned in the final paragraph? ONE WORD",
       "e": "F nêu milliseconds, đơn vị mili giây. Tác giả nhấn mạnh số đo chính xác vẫn cần bối cảnh.",
       "a": "milliseconds",
       "o": []
      }
     ],
     "start": 13
    },
    {
     "part": 3,
     "body": "THE COST OF AN EMPTY DESK\nA. A manager passing through a half-empty office on a Wednesday may be tempted to surrender half the lease. I understand the attraction of a calculation that fits on a postcard. Yet it assumes that the people who are absent today are also absent whenever their colleagues need a place to sit. A single walk through a building cannot tell us that.\nB. Consider a design practice that recorded entry times for eight weeks. Average attendance barely exceeded forty per cent, but on six mornings nearly everyone came in to handle physical samples together. Had the practice rented space for its average turnout, it would have had to find another venue at short notice precisely when its work depended most on proximity.\nC. One response is to stagger attendance. For tasks that require only an internet connection, this may work admirably. It is less convincing when a junior designer needs to watch a colleague reject a material by touch. Such lessons are rarely scheduled. Their value lies partly in the opportunity to ask a question that would never have occurred to the observer in isolation.\nD. This is sometimes taken as an argument for compulsory attendance. It is nothing of the sort. A room full of people wearing headphones and talking to clients elsewhere may offer fewer opportunities for observation than a well planned hour in a workshop. What matters is the kind of contact that a space makes possible, rather than the number of coats hanging near the door.\nE. I would begin a property review by asking teams to keep a brief diary of occasions when a particular room helped or hindered a task. A crowded staircase might feature more often than an expensive meeting suite. This evidence is imperfect. People remember spectacular failures more readily than the quiet convenience of finding the right tool. Diaries should therefore be read alongside booking records, not treated as a substitute for them.\nF. There is also an issue of fairness. If a company saves rent by asking staff to work at home, the cost of heating and furnishing a workspace does not disappear. It changes hands. A modest allowance may be enough for someone with a spare room and quite useless to someone sharing a kitchen table with three others. A serious assessment of savings has to follow costs beyond the office door.",
     "audio": "",
     "qs": [
      {
       "p": "A single inspection provides enough evidence for a decision about office size.",
       "e": "A khẳng định một lần đi qua tòa nhà không cho biết lúc nào mọi người cần chỗ. Điều này bác bỏ enough.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Average attendance can conceal periods of high demand.",
       "e": "B cho thấy trung bình chỉ hơn 40% nhưng sáu buổi sáng gần như đủ người. Trung bình che mất đỉnh nhu cầu.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The design practice eventually moved to a smaller building.",
       "e": "B dùng điều kiện giả định Had the practice rented. Không có thông tin về quyết định chuyển đi thực tế.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Staggered attendance can suit some online work.",
       "e": "C đánh giá may work admirably với việc chỉ cần kết nối mạng, phù hợp với some.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "All useful workplace learning can be timetabled.",
       "e": "C nói những bài học quan sát thường không định lịch và câu hỏi có thể nảy sinh bất chợt. All quá tuyệt đối.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The author favours mandatory daily attendance.",
       "e": "D bác bỏ trực tiếp compulsory attendance bằng câu It is nothing of the sort.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Staff prefer electronic diaries to paper ones.",
       "e": "E đề xuất nhật ký ngắn nhưng không nói hình thức hay sở thích của nhân viên.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "What does the postcard image convey?",
       "e": "A ví phép tính ngắn gọn đến mức vừa bưu thiếp, giải thích sức hấp dẫn của cách tính đơn giản.",
       "a": "The appeal of a simple calculation",
       "o": [
        "The cost of mail",
        "The size of a desk",
        "The appeal of a simple calculation",
        "The growth of tourism"
       ]
      },
      {
       "p": "Why did nearly everyone attend on six mornings?",
       "e": "B có handle physical samples together, tức cùng xem và cầm mẫu vật trực tiếp.",
       "a": "To examine materials together",
       "o": [
        "To sign a lease",
        "To examine materials together",
        "To interview candidates",
        "To move furniture"
       ]
      },
      {
       "p": "What does the junior designer gain from proximity?",
       "e": "C nói câu hỏi có thể không xuất hiện khi ở một mình. Không có cam kết về nghề nghiệp.",
       "a": "An unexpected chance to ask questions",
       "o": [
        "An unexpected chance to ask questions",
        "A guaranteed promotion",
        "A quieter internet connection",
        "A larger salary"
       ]
      },
      {
       "p": "Why mention headphones?",
       "e": "D cho thấy cùng phòng nhưng nói chuyện với người ở xa chưa chắc có ích cho việc quan sát đồng nghiệp.",
       "a": "To distinguish presence from interaction",
       "o": [
        "To recommend a purchase",
        "To criticise noisy machinery",
        "To describe a training course",
        "To distinguish presence from interaction"
       ]
      },
      {
       "p": "What bias may affect diaries?",
       "e": "E so sánh spectacular failures dễ nhớ hơn tiện lợi âm thầm hằng ngày. Nhật ký có thể thiên về sự cố.",
       "a": "Unusual failures are more memorable",
       "o": [
        "All entries are copied",
        "Unusual failures are more memorable",
        "Only managers write them",
        "Authors forget every problem"
       ]
      },
      {
       "p": "Diaries should be checked against ___ records. ONE WORD",
       "e": "E yêu cầu đọc cùng booking records, tức dữ liệu đặt phòng để bổ sung cho cảm nhận cá nhân.",
       "a": "booking",
       "o": []
      },
      {
       "p": "What is the writer's point about home working?",
       "e": "F nói chi phí đổi người gánh chịu. Trợ cấp giống nhau có thể hữu ích với người này nhưng vô dụng với người khác.",
       "a": "Costs may shift to employees",
       "o": [
        "Rent is always higher",
        "Heating becomes unnecessary",
        "Equal grants meet every need",
        "Costs may shift to employees"
       ]
      }
     ],
     "start": 26
    }
   ],
   "n": 40
  },
  {
   "name": "Writing",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "The table shows weekly attendance at four activities at a leisure centre in three years. Summarise the main features and make relevant comparisons. Write at least 150 words.",
       "e": "Tổng quan nên nêu bơi giảm đều, leo núi từ cuối lên đầu và nhảy gần như ổn định. So sánh mức tăng 590 lượt của leo núi với 300 của yoga. Năm 2024 leo núi vượt bơi 50 lượt mỗi tuần. Không suy đoán lý do.",
       "o": [],
       "min": 150
      }
     ],
     "body": "Activity|2010|2017|2024\nSwimming|820|760|690\nClimbing|150|410|740\nDance|360|390|380\nYoga|210|320|510",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Some towns provide free workshops where residents can repair household objects. Others spend the same money on recycling facilities. Discuss both approaches and give your opinion. Write at least 250 words.",
       "e": "Phân biệt kéo dài tuổi thọ đồ vật với thu hồi vật liệu khi không sửa được. Dùng ví dụ thay công tắc đèn và xử lý pin cũ. Đánh giá chi phí nhân lực, độ an toàn và khả năng tiếp cận trước khi chọn ưu tiên.",
       "o": [],
       "min": 250
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    }
   ],
   "n": 2
  },
  {
   "name": "Speaking",
   "min": 13,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "What do you keep on your desk? How often do you tidy it? Has your study space changed since childhood?",
       "e": "Trả lời từng câu bằng một chi tiết cụ thể. Dùng hiện tại đơn cho thói quen, used to cho góc học cũ và hiện tại hoàn thành để nói về thay đổi.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Describe a time someone taught you to make something. Say who taught you, what materials you used, what went wrong and how you felt afterwards. Prepare for one minute and speak for one to two minutes.",
       "e": "Kể theo trình tự. Ví dụ học làm diều, buộc dây lệch khiến diều quay tròn rồi chỉnh lại. Kết bằng cảm xúc khi tự làm được.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    },
    {
     "part": 3,
     "qs": [
      {
       "p": "Which practical skills should schools teach? Who should pay for community workshops? How might automation change the value of making things by hand?",
       "e": "Nêu tiêu chí chọn kỹ năng, cân nhắc học phí với trợ cấp và so sánh sản xuất hàng loạt với hàng thủ công theo yêu cầu. Giải thích bằng ví dụ cụ thể.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 2
    }
   ],
   "n": 3
  }
 ]
},{
 "name": "TOEIC L&R · Đề độc lập 24",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 45,
   "blocks": [
    {
     "part": 1,
     "body": "",
     "audio": "A. A pilot is boarding.|B. A plane is taking off.|C. A gate is being painted.|D. Bags are on a cart.",
     "recording": "set-48-0",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A pilot is boarding.",
        "A plane is taking off.",
        "A gate is being painted.",
        "Bags are on a cart."
       ],
       "a": "A plane is taking off.",
       "e": "Máy bay đang hướng lên cao. Không có cảnh lên máy bay hay chuyển hành lý."
      }
     ],
     "hidden": true,
     "start": 0,
     "scene": "photos/paper24-0.jpg",
     "credit": "https://images.pexels.com/photos/16653703/pexels-photo-16653703.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. Trees are being cut down.|B. Someone is writing a notice.|C. A road is being paved.|D. A sign stands among trees.",
     "recording": "set-48-1",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Trees are being cut down.",
        "Someone is writing a notice.",
        "A road is being paved.",
        "A sign stands among trees."
       ],
       "a": "A sign stands among trees.",
       "e": "Biển đã dựng giữa cây. Các phương án bị động tiếp diễn đều cần thấy người đang làm việc."
      }
     ],
     "hidden": true,
     "start": 1,
     "scene": "photos/paper24-1.jpg",
     "credit": "https://images.pexels.com/photos/17085699/pexels-photo-17085699.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. Dolls are being wrapped.|B. Shelves are empty.|C. A child is holding a ball.|D. A metal claw is above some toys.",
     "recording": "set-48-2",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Dolls are being wrapped.",
        "Shelves are empty.",
        "A child is holding a ball.",
        "A metal claw is above some toys."
       ],
       "a": "A metal claw is above some toys.",
       "e": "Above mô tả đúng vị trí kẹp so với thú nhồi bông. Không có cảnh gói hàng."
      }
     ],
     "hidden": true,
     "start": 2,
     "scene": "photos/paper24-2.jpg",
     "credit": "https://images.pexels.com/photos/19667588/pexels-photo-19667588.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A wooden wheel is damaged.|B. A tire is being inflated.|C. A mechanic is steering.|D. Vehicles are crossing a bridge.",
     "recording": "set-48-3",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A wooden wheel is damaged.",
        "A tire is being inflated.",
        "A mechanic is steering.",
        "Vehicles are crossing a bridge."
       ],
       "a": "A wooden wheel is damaged.",
       "e": "Quan sát phần bánh gỗ bị vỡ. Is damaged chỉ tình trạng, không phải thao tác sửa xe."
      }
     ],
     "hidden": true,
     "start": 3,
     "scene": "photos/paper24-3.jpg",
     "credit": "https://images.pexels.com/photos/19897560/pexels-photo-19897560.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A man is adjusting a microphone.|B. Speakers are being installed.|C. A pair of headphones is hanging up.|D. Some cables are being cut.",
     "recording": "set-48-4",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A man is adjusting a microphone.",
        "Speakers are being installed.",
        "A pair of headphones is hanging up.",
        "Some cables are being cut."
       ],
       "a": "A pair of headphones is hanging up.",
       "e": "Hai bên chụp tai nối bằng quai tạo thành một bộ tai nghe. Không thấy thao tác cắt dây hay lắp đặt."
      }
     ],
     "hidden": true,
     "start": 4,
     "scene": "photos/paper24-4.jpg",
     "credit": "https://images.pexels.com/photos/8038334/pexels-photo-8038334.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A tractor is in a field.|B. People are planting by hand.|C. Crops are being sold.|D. A truck is inside a barn.",
     "recording": "set-48-5",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A tractor is in a field.",
        "People are planting by hand.",
        "Crops are being sold.",
        "A truck is inside a barn."
       ],
       "a": "A tractor is in a field.",
       "e": "Máy kéo ở ngoài đồng. Inside a barn sai về địa điểm, không có người bán hàng."
      }
     ],
     "hidden": true,
     "start": 5,
     "scene": "photos/paper24-5.jpg",
     "credit": "https://images.pexels.com/photos/15832680/pexels-photo-15832680.jpeg"
    },
    {
     "part": 2,
     "body": "",
     "audio": "How often do you calibrate these scales?|A. Once a quarter.|B. About two kilos.|C. On the shelf.",
     "recording": "set-48-6",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Once a quarter.",
        "About two kilos.",
        "On the shelf."
       ],
       "a": "Once a quarter.",
       "e": "How often hỏi tần suất, không hỏi khối lượng cân được hay vị trí."
      }
     ],
     "hidden": true,
     "start": 6
    },
    {
     "part": 2,
     "body": "",
     "audio": "Has the courier signed in yet?|A. A parcel of books.|B. Sign at the bottom.|C. His name isn't on the list.",
     "recording": "set-48-7",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A parcel of books.",
        "Sign at the bottom.",
        "His name isn't on the list."
       ],
       "a": "His name isn't on the list.",
       "e": "Tên còn thiếu gián tiếp cho biết chưa ghi danh. Sign at the bottom là chỉ dẫn."
      }
     ],
     "hidden": true,
     "start": 7
    },
    {
     "part": 2,
     "body": "",
     "audio": "Where can I recycle these batteries?|A. There's a bin by the exit.|B. They last a year.|C. I bought two.",
     "recording": "set-48-8",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "There's a bin by the exit.",
        "They last a year.",
        "I bought two."
       ],
       "a": "There's a bin by the exit.",
       "e": "Where cần địa điểm. By the exit chỉ cạnh lối ra, không liên quan tuổi thọ pin."
      }
     ],
     "hidden": true,
     "start": 8
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why wasn't the balcony used?|A. The railing was loose.|B. On level three.|C. Forty seats.",
     "recording": "set-48-9",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The railing was loose.",
        "On level three.",
        "Forty seats."
       ],
       "a": "The railing was loose.",
       "e": "Lan can lỏng là lý do an toàn. Tầng và số ghế không giải thích quyết định."
      }
     ],
     "hidden": true,
     "start": 9
    },
    {
     "part": 2,
     "body": "",
     "audio": "Would you prefer a printed receipt?|A. A new printer.|B. Email is fine.|C. I paid yesterday.",
     "recording": "set-48-10",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A new printer.",
        "Email is fine.",
        "I paid yesterday."
       ],
       "a": "Email is fine.",
       "e": "Email là lựa chọn thay thế bản in. Printer chỉ lặp âm và không trả lời sở thích."
      }
     ],
     "hidden": true,
     "start": 10
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who will translate the warranty?|A. Our legal adviser.|B. For six months.|C. It's under warranty.",
     "recording": "set-48-11",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Our legal adviser.",
        "For six months.",
        "It's under warranty."
       ],
       "a": "Our legal adviser.",
       "e": "Who yêu cầu người thực hiện. Thời hạn và tình trạng bảo hành đều lệch ý."
      }
     ],
     "hidden": true,
     "start": 11
    },
    {
     "part": 2,
     "body": "",
     "audio": "Didn't we order more aprons?|A. A larger kitchen.|B. Try it on.|C. They're still on back order.",
     "recording": "set-48-12",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A larger kitchen.",
        "Try it on.",
        "They're still on back order."
       ],
       "a": "They're still on back order.",
       "e": "On back order xác nhận đã đặt nhưng chưa có hàng. Try it on chỉ đề nghị thử đồ."
      }
     ],
     "hidden": true,
     "start": 12
    },
    {
     "part": 2,
     "body": "",
     "audio": "When does the tunnel reopen?|A. About a mile.|B. As soon as the lights are fixed.|C. Take the tunnel.",
     "recording": "set-48-13",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "About a mile.",
        "As soon as the lights are fixed.",
        "Take the tunnel."
       ],
       "a": "As soon as the lights are fixed.",
       "e": "As soon as nêu mốc thời gian theo điều kiện. Mile đo khoảng cách."
      }
     ],
     "hidden": true,
     "start": 13
    },
    {
     "part": 2,
     "body": "",
     "audio": "Could you cover my desk at noon?|A. I'll be with a client then.|B. A wooden desk.|C. Under the cover.",
     "recording": "set-48-14",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I'll be with a client then.",
        "A wooden desk.",
        "Under the cover."
       ],
       "a": "I'll be with a client then.",
       "e": "With a client ngầm từ chối vì bận. Cover ở đây là trực thay, không phải phủ lên bàn."
      }
     ],
     "hidden": true,
     "start": 14
    },
    {
     "part": 2,
     "body": "",
     "audio": "Which file contains the estimates?|A. The one marked June.|B. We estimated five.|C. At the bank.",
     "recording": "set-48-15",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The one marked June.",
        "We estimated five.",
        "At the bank."
       ],
       "a": "The one marked June.",
       "e": "The one thay cho file, marked June giúp nhận dạng. Không hỏi con số ước tính."
      }
     ],
     "hidden": true,
     "start": 15
    },
    {
     "part": 2,
     "body": "",
     "audio": "Let's check the roof before it rains.|A. Rain is wet.|B. A receipt please.|C. I'll get a ladder.",
     "recording": "set-48-16",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Rain is wet.",
        "A receipt please.",
        "I'll get a ladder."
       ],
       "a": "I'll get a ladder.",
       "e": "Lấy thang là hành động hưởng ứng đề nghị kiểm tra mái. Nhận xét về mưa không giúp triển khai."
      }
     ],
     "hidden": true,
     "start": 16
    },
    {
     "part": 2,
     "body": "",
     "audio": "How did you hear about the vacancy?|A. A colleague forwarded the ad.|B. Two interviews.|C. It's vacant now.",
     "recording": "set-48-17",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A colleague forwarded the ad.",
        "Two interviews.",
        "It's vacant now."
       ],
       "a": "A colleague forwarded the ad.",
       "e": "How hỏi kênh biết thông tin, forwarded the ad trả lời đúng quá trình đó."
      }
     ],
     "hidden": true,
     "start": 17
    },
    {
     "part": 2,
     "body": "",
     "audio": "Is the fabric washable or dry clean only?|A. Three metres long.|B. Check the care label.|C. A dry afternoon.",
     "recording": "set-48-18",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Three metres long.",
        "Check the care label.",
        "A dry afternoon."
       ],
       "a": "Check the care label.",
       "e": "Nhãn hướng dẫn cung cấp cách giặt. Dry mô tả thời tiết là bẫy lặp từ."
      }
     ],
     "hidden": true,
     "start": 18
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who else has access to the vault?|A. It's locked.|B. Only the director and me.|C. At closing time.",
     "recording": "set-48-19",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It's locked.",
        "Only the director and me.",
        "At closing time."
       ],
       "a": "Only the director and me.",
       "e": "Cần xác định người có quyền vào. Trạng thái khóa không cho biết ai được phép."
      }
     ],
     "hidden": true,
     "start": 19
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why are you walking to the depot?|A. It's a short speech.|B. Every Monday.|C. My bike has a flat tire.",
     "recording": "set-48-20",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It's a short speech.",
        "Every Monday.",
        "My bike has a flat tire."
       ],
       "a": "My bike has a flat tire.",
       "e": "Xẹp lốp giải thích đổi cách di chuyển. Every Monday chỉ tần suất."
      }
     ],
     "hidden": true,
     "start": 20
    },
    {
     "part": 2,
     "body": "",
     "audio": "Should we add another checkout lane?|A. The queue is getting longer.|B. I checked my mail.|C. A narrow street.",
     "recording": "set-48-21",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The queue is getting longer.",
        "I checked my mail.",
        "A narrow street."
       ],
       "a": "The queue is getting longer.",
       "e": "Hàng dài là lý do đồng ý mở thêm quầy. Lane ở đây là làn thanh toán."
      }
     ],
     "hidden": true,
     "start": 21
    },
    {
     "part": 2,
     "body": "",
     "audio": "What size gloves do you need?|A. A dozen pairs.|B. For gardening.|C. Medium should fit.",
     "recording": "set-48-22",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A dozen pairs.",
        "For gardening.",
        "Medium should fit."
       ],
       "a": "Medium should fit.",
       "e": "Size chỉ kích cỡ. Medium trả lời trực tiếp, còn dozen là số lượng."
      }
     ],
     "hidden": true,
     "start": 22
    },
    {
     "part": 2,
     "body": "",
     "audio": "Where's the nearest cash machine?|A. Inside the pharmacy.|B. Cash only.|C. A hundred dollars.",
     "recording": "set-48-23",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Inside the pharmacy.",
        "Cash only.",
        "A hundred dollars."
       ],
       "a": "Inside the pharmacy.",
       "e": "Inside nêu vị trí. Cash only là quy định thanh toán, không chỉ đường."
      }
     ],
     "hidden": true,
     "start": 23
    },
    {
     "part": 2,
     "body": "",
     "audio": "Can the meeting wait until Tuesday?|A. A waiting room.|B. Yes, I met her.|C. The bid is due Monday.",
     "recording": "set-48-24",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A waiting room.",
        "Yes, I met her.",
        "The bid is due Monday."
       ],
       "a": "The bid is due Monday.",
       "e": "Hạn thứ Hai sớm hơn thứ Ba nên ngầm từ chối hoãn. Met her nói về quá khứ."
      }
     ],
     "hidden": true,
     "start": 24
    },
    {
     "part": 2,
     "body": "",
     "audio": "How much space is left on the drive?|A. I drove home.|B. A parking space.|C. Roughly ten gigabytes.",
     "recording": "set-48-25",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I drove home.",
        "A parking space.",
        "Roughly ten gigabytes."
       ],
       "a": "Roughly ten gigabytes.",
       "e": "Gigabyte đo dung lượng. Drive và space ở đây thuộc ngữ cảnh máy tính."
      }
     ],
     "hidden": true,
     "start": 25
    },
    {
     "part": 2,
     "body": "",
     "audio": "You booked a return fare, didn't you?|A. No, just one way.|B. It was fair.|C. At the ticket office.",
     "recording": "set-48-26",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "No, just one way.",
        "It was fair.",
        "At the ticket office."
       ],
       "a": "No, just one way.",
       "e": "One way đối lập return. Fair đồng âm fare nhưng không nói về loại vé."
      }
     ],
     "hidden": true,
     "start": 26
    },
    {
     "part": 2,
     "body": "",
     "audio": "Whose samples are on the counter?|A. The textile team's.|B. Three colours.|C. Counter number six.",
     "recording": "set-48-27",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "The textile team's.",
        "Three colours.",
        "Counter number six."
       ],
       "a": "The textile team's.",
       "e": "Whose cần chủ sở hữu. Dạng sở hữu team's lược danh từ samples."
      }
     ],
     "hidden": true,
     "start": 27
    },
    {
     "part": 2,
     "body": "",
     "audio": "Do we have enough plates for everyone?|A. Six more guests just registered.|B. A plate of rice.|C. At the entrance.",
     "recording": "set-48-28",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Six more guests just registered.",
        "A plate of rice.",
        "At the entrance."
       ],
       "a": "Six more guests just registered.",
       "e": "Số khách vừa tăng nên cần kiểm lại số đĩa. Các lựa chọn kia không liên quan số người."
      }
     ],
     "hidden": true,
     "start": 28
    },
    {
     "part": 2,
     "body": "",
     "audio": "When should I switch off the display?|A. A window display.|B. After the last tour.|C. By pressing this key.",
     "recording": "set-48-29",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A window display.",
        "After the last tour.",
        "By pressing this key."
       ],
       "a": "After the last tour.",
       "e": "After chỉ lúc tắt. By pressing trả lời cách tắt, không phải thời điểm."
      }
     ],
     "hidden": true,
     "start": 29
    },
    {
     "part": 2,
     "body": "",
     "audio": "Would you mind moving that crate?|A. A great idea for dinner.|B. Let me find a trolley.|C. It arrived by air.",
     "recording": "set-48-30",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A great idea for dinner.",
        "Let me find a trolley.",
        "It arrived by air."
       ],
       "a": "Let me find a trolley.",
       "e": "Tìm xe đẩy là đồng ý giúp chuyển thùng. Cách vận chuyển trước đó không đáp ứng lời nhờ."
      }
     ],
     "hidden": true,
     "start": 30
    },
    {
     "part": 3,
     "body": "",
     "audio": "I ordered six linen napkins but received only four.|Sorry, the blue ones sold out. Can I send two white ones?|I'd rather wait until blue is back. Please text me then.",
     "recording": "set-48-31",
     "qs": [
      {
       "p": "What is missing?",
       "o": [
        "Four plates",
        "Six towels",
        "A receipt",
        "Two napkins"
       ],
       "a": "Two napkins",
       "e": "Đặt sáu nhận bốn nên thiếu hai khăn ăn, không phải bốn."
      },
      {
       "p": "What does the seller offer?",
       "o": [
        "A different colour",
        "A discount",
        "A larger size",
        "A refund"
       ],
       "a": "A different colour",
       "e": "White thay cho blue là đổi màu, số lượng còn thiếu giữ nguyên."
      },
      {
       "p": "What does the customer request?",
       "o": [
        "A phone call",
        "Immediate shipment",
        "A text message",
        "A store credit"
       ],
       "a": "A text message",
       "e": "Please text me then yêu cầu nhắn tin khi màu xanh có lại."
      }
     ],
     "start": 31
    },
    {
     "part": 3,
     "body": "",
     "audio": "Is this the queue for passport renewals?|Only for people with appointments. Walk-ins need a number from that machine.|Oh, mine's booked for ten. Here's the confirmation.",
     "recording": "set-48-32",
     "qs": [
      {
       "p": "What service is discussed?",
       "o": [
        "Passport renewal",
        "Ticket sales",
        "Currency exchange",
        "Parcel collection"
       ],
       "a": "Passport renewal",
       "e": "Passport renewals chỉ gia hạn hộ chiếu. Queue chỉ hàng chờ chung."
      },
      {
       "p": "Who needs a number?",
       "o": [
        "All visitors",
        "Staff members",
        "Children only",
        "Visitors without appointments"
       ],
       "a": "Visitors without appointments",
       "e": "Walk-ins là người đến không đặt trước. Only giới hạn hàng hiện tại cho người đã hẹn."
      },
      {
       "p": "What does the visitor present?",
       "o": [
        "A bank card",
        "A booking confirmation",
        "A photograph",
        "A queue number"
       ],
       "a": "A booking confirmation",
       "e": "Here's the confirmation là đưa xác nhận lịch mười giờ, nên không cần lấy số."
      }
     ],
     "start": 34
    },
    {
     "part": 3,
     "body": "",
     "audio": "The violin case won't fit in this locker.|Try the music office downstairs. They can keep instruments until rehearsal.|Thanks. I'll collect it at five when we start.",
     "recording": "set-48-33",
     "qs": [
      {
       "p": "What is wrong with the locker?",
       "o": [
        "It is locked",
        "It is wet",
        "It is missing",
        "It is too small"
       ],
       "a": "It is too small",
       "e": "Won't fit nói hộp quá lớn so với tủ. Không có vấn đề chìa khóa."
      },
      {
       "p": "Where is storage available?",
       "o": [
        "On stage",
        "At a shop",
        "In an office",
        "In a lift"
       ],
       "a": "In an office",
       "e": "Try the music office gợi ý nơi nhận giữ đàn, downstairs chỉ hướng."
      },
      {
       "p": "When will rehearsal begin?",
       "o": [
        "At five",
        "At noon",
        "At four",
        "At six"
       ],
       "a": "At five",
       "e": "At five when we start nối giờ lấy đàn với lúc bắt đầu tập."
      }
     ],
     "start": 37
    },
    {
     "part": 3,
     "body": "",
     "audio": "Your article on rooftop farms is excellent, but we're short of space.|I could remove the interview with the chef.|Keep that. Just shorten the introduction by eighty words.",
     "recording": "set-48-34",
     "qs": [
      {
       "p": "Where do they most likely work?",
       "o": [
        "At a farm",
        "At a kitchen",
        "At a publication",
        "At a hotel"
       ],
       "a": "At a publication",
       "e": "Article, interview và giới hạn từ là ngữ cảnh biên tập. Nông trại chỉ là chủ đề."
      },
      {
       "p": "What does the writer initially suggest?",
       "o": [
        "Deleting an interview",
        "Adding a recipe",
        "Changing a title",
        "Moving a farm"
       ],
       "a": "Deleting an interview",
       "e": "Remove nghĩa là bỏ bài phỏng vấn. Gợi ý này bị bác ngay sau đó."
      },
      {
       "p": "What should be shortened?",
       "o": [
        "The interview",
        "The headline",
        "The conclusion",
        "The introduction"
       ],
       "a": "The introduction",
       "e": "Keep that giữ phỏng vấn. Just shorten the introduction xác định phần cần rút."
      }
     ],
     "start": 40
    },
    {
     "part": 3,
     "body": "",
     "audio": "The hotel pool smells strongly of chemicals today.|We treated the water this morning. It won't reopen until three.|Could you reserve a tennis court for me instead?",
     "recording": "set-48-35",
     "qs": [
      {
       "p": "Why is the pool closed?",
       "o": [
        "A private party",
        "A competition",
        "Water treatment",
        "Broken windows"
       ],
       "a": "Water treatment",
       "e": "Treated the water giải thích mùi hóa chất và việc tạm đóng cửa."
      },
      {
       "p": "When can guests swim again?",
       "o": [
        "At one",
        "At ten",
        "At three",
        "At noon"
       ],
       "a": "At three",
       "e": "Not until three nghĩa là sớm nhất lúc ba giờ, không phải lúc xử lý nước."
      },
      {
       "p": "What will the guest probably do?",
       "o": [
        "Leave the hotel",
        "Buy chemicals",
        "Play tennis",
        "Book a room"
       ],
       "a": "Play tennis",
       "e": "Instead báo hiệu đổi hoạt động từ bơi sang quần vợt."
      }
     ],
     "start": 43
    },
    {
     "part": 3,
     "body": "",
     "audio": "Can our printers handle recycled card for the invitations?|Yes, but the ink takes longer to dry. We'll need an extra day.|That's fine. The ceremony isn't until August.",
     "recording": "set-48-36",
     "qs": [
      {
       "p": "What are they producing?",
       "o": [
        "Receipts",
        "Newspapers",
        "Labels",
        "Invitations"
       ],
       "a": "Invitations",
       "e": "For the invitations nêu sản phẩm. Card là chất liệu chứ không phải thẻ thanh toán."
      },
      {
       "p": "Why is extra time needed?",
       "o": [
        "Paper is missing",
        "A printer broke",
        "Ink dries slowly",
        "The venue changed"
       ],
       "a": "Ink dries slowly",
       "e": "But dẫn hạn chế cụ thể là thời gian khô mực, máy vẫn in được."
      },
      {
       "p": "How does the first speaker react?",
       "o": [
        "Accepts the delay",
        "Cancels the job",
        "Asks for a refund",
        "Changes materials"
       ],
       "a": "Accepts the delay",
       "e": "That's fine cho thấy chấp nhận vì tới tháng Tám mới tổ chức."
      }
     ],
     "start": 46
    },
    {
     "part": 3,
     "body": "",
     "audio": "The last train to Glenford has just left.|Is there a bus? I need to get there tonight.|There's a coach at eleven from bay nine. Buy a ticket from the driver.",
     "recording": "set-48-37",
     "qs": [
      {
       "p": "What has the traveller missed?",
       "o": [
        "A ferry",
        "A train",
        "A flight",
        "A meeting"
       ],
       "a": "A train",
       "e": "Last train has just left nghĩa là tàu cuối đã rời ga."
      },
      {
       "p": "Where does the coach depart?",
       "o": [
        "Bay eleven",
        "Gate two",
        "Platform six",
        "Bay nine"
       ],
       "a": "Bay nine",
       "e": "Eleven là giờ khởi hành. Bay nine mới là vị trí đón khách."
      },
      {
       "p": "Who sells the ticket?",
       "o": [
        "A conductor",
        "The driver",
        "A cashier",
        "A guide"
       ],
       "a": "The driver",
       "e": "Buy from the driver chỉ rõ người bán, không phải nhân viên quầy."
      }
     ],
     "start": 49
    },
    {
     "part": 3,
     "body": "",
     "audio": "The rental camera keeps shutting down during interviews.|Did you try the spare battery?|Yes. Both fail after a minute.|I'll swap the camera and waive today's rental fee.",
     "recording": "set-48-38",
     "qs": [
      {
       "p": "What is malfunctioning?",
       "o": [
        "A camera",
        "A microphone",
        "A laptop",
        "A clock"
       ],
       "a": "A camera",
       "e": "Camera keeps shutting down mô tả máy quay tự tắt liên tục."
      },
      {
       "p": "What has already been tried?",
       "o": [
        "Using another battery",
        "Updating software",
        "Cleaning a lens",
        "Changing rooms"
       ],
       "a": "Using another battery",
       "e": "Both cho biết đã dùng cả pin ban đầu lẫn pin dự phòng."
      },
      {
       "p": "What charge will be removed?",
       "o": [
        "Today's rental fee",
        "The deposit",
        "A repair bill",
        "Delivery costs"
       ],
       "a": "Today's rental fee",
       "e": "Waive là miễn thu. Phạm vi chỉ tiền thuê trong hôm nay."
      }
     ],
     "start": 52
    },
    {
     "part": 3,
     "body": "",
     "audio": "Are these chairs for the outdoor wedding?|Yes, but the lawn is still wet. Let's set them on the terrace.|I'll tell the florist so she can move the arch too.",
     "recording": "set-48-39",
     "qs": [
      {
       "p": "What event is planned?",
       "o": [
        "A concert",
        "A picnic",
        "A lecture",
        "A wedding"
       ],
       "a": "A wedding",
       "e": "Outdoor wedding nói rõ loại sự kiện, ghế chỉ là vật dụng."
      },
      {
       "p": "Why move the chairs?",
       "o": [
        "Strong sunlight",
        "More guests",
        "A broken arch",
        "Wet grass"
       ],
       "a": "Wet grass",
       "e": "The lawn is still wet là nguyên nhân đổi từ bãi cỏ sang sân lát."
      },
      {
       "p": "Who will be notified?",
       "o": [
        "The florist",
        "The photographer",
        "The caterer",
        "The bride"
       ],
       "a": "The florist",
       "e": "Tell the florist để người phụ trách hoa chuyển cổng cùng ghế."
      }
     ],
     "start": 55
    },
    {
     "part": 3,
     "body": "",
     "audio": "I can't read the expiration date on this carton.|The stamp is on the bottom, just below the batch code.|Oh, it expires tomorrow. I'll take one from the new delivery.",
     "recording": "set-48-40",
     "qs": [
      {
       "p": "What information is sought?",
       "o": [
        "A price",
        "A use-by date",
        "A weight",
        "A supplier name"
       ],
       "a": "A use-by date",
       "e": "Expiration date tương ứng use-by date, không phải mã lô bên cạnh."
      },
      {
       "p": "Where is the stamp?",
       "o": [
        "On a shelf",
        "Inside the lid",
        "Next to a price tag",
        "Under the batch code"
       ],
       "a": "Under the batch code",
       "e": "Just below tương đương under. Dấu được in ở đáy hộp."
      },
      {
       "p": "Why choose another carton?",
       "o": [
        "This one expires soon",
        "The lid is loose",
        "The price changed",
        "The box is empty"
       ],
       "a": "This one expires soon",
       "e": "Expires tomorrow cho thấy thời hạn còn ngắn nên khách lấy hàng mới."
      }
     ],
     "start": 58
    },
    {
     "part": 3,
     "body": "",
     "audio": "I thought the coding workshop included lunch.|Only the full-day course does. There's a bakery across the street.|Do we have enough time?|Yes, the next session starts in forty minutes.",
     "recording": "set-48-41",
     "qs": [
      {
       "p": "What are they attending?",
       "o": [
        "A baking class",
        "A trade show",
        "A coding workshop",
        "A job fair"
       ],
       "a": "A coding workshop",
       "e": "Coding workshop là lớp đang học. Tiệm bánh chỉ là nơi mua đồ ăn."
      },
      {
       "p": "Who receives lunch?",
       "o": [
        "All visitors",
        "Only instructors",
        "Full-day participants",
        "Bakery customers"
       ],
       "a": "Full-day participants",
       "e": "Only giới hạn bữa trưa cho học viên học trọn ngày."
      },
      {
       "p": "How long until the next session?",
       "o": [
        "Forty minutes",
        "Fourteen minutes",
        "An hour",
        "Twenty minutes"
       ],
       "a": "Forty minutes",
       "e": "Starts in forty minutes chỉ thời gian còn lại. Phân biệt forty với fourteen."
      }
     ],
     "start": 61
    },
    {
     "part": 3,
     "body": "",
     "audio": "Sales of the pocket guide doubled after that radio interview.|Excellent. Can we ship another batch to the airport shop?|We have no copies left. I'll call the printer for a quote.",
     "recording": "set-48-42",
     "qs": [
      {
       "p": "What boosted sales?",
       "o": [
        "A radio appearance",
        "A price cut",
        "A book signing",
        "A new cover"
       ],
       "a": "A radio appearance",
       "e": "After that radio interview xác định sự kiện gắn với doanh số tăng."
      },
      {
       "p": "Where does the second speaker suggest sending more guides?",
       "o": [
        "A station kiosk",
        "The airport shop",
        "A museum shop",
        "A campus store"
       ],
       "a": "The airport shop",
       "e": "Đề nghị gửi thêm nêu rõ airport shop, không có điểm bán khác."
      },
      {
       "p": "Why contact the printer?",
       "o": [
        "To cancel delivery",
        "To report damage",
        "To request directions",
        "To price a reprint"
       ],
       "a": "To price a reprint",
       "e": "No copies left kết hợp quote cho thấy cần báo giá in thêm."
      }
     ],
     "start": 64
    },
    {
     "part": 3,
     "body": "",
     "audio": "I found a wallet under seat twelve after the matinee.|Please log it at the box office. Did you see any identification?|Just a library card. I'll call the library for help.",
     "recording": "set-48-43",
     "qs": [
      {
       "p": "When was the wallet found?",
       "o": [
        "Before breakfast",
        "During a flight",
        "After midnight",
        "After an afternoon show"
       ],
       "a": "After an afternoon show",
       "e": "Matinee là suất diễn ban ngày, thường vào buổi chiều."
      },
      {
       "p": "Where should it be registered?",
       "o": [
        "At the library",
        "At the box office",
        "At the gate",
        "In a classroom"
       ],
       "a": "At the box office",
       "e": "Log it là ghi nhận đồ thất lạc tại quầy vé. Thư viện chỉ hỗ trợ tìm chủ."
      },
      {
       "p": "What may help identify the owner?",
       "o": [
        "A passport",
        "A boarding pass",
        "A receipt",
        "A library card"
       ],
       "a": "A library card",
       "e": "Just a library card loại các giấy tờ khác. Thẻ có thể giúp truy tìm chủ."
      }
     ],
     "start": 67
    },
    {
     "part": 4,
     "body": "",
     "audio": "This is a reminder for exhibitors. The freight elevator will be unavailable after six this evening for inspection. Move heavy displays before then. For help with packing, ask the volunteers wearing orange badges near the loading dock.",
     "recording": "set-48-44",
     "qs": [
      {
       "p": "Who is addressed?",
       "o": [
        "Exhibitors",
        "Inspectors",
        "Tourists",
        "Drivers"
       ],
       "a": "Exhibitors",
       "e": "For exhibitors gọi trực tiếp đối tượng. Thanh tra là người kiểm tra thang."
      },
      {
       "p": "What should happen before six?",
       "o": [
        "The hall should close",
        "Badges should be returned",
        "Tickets should be sold",
        "Heavy items should be moved"
       ],
       "a": "Heavy items should be moved",
       "e": "Before then chỉ trước sáu giờ khi thang hàng ngừng hoạt động."
      },
      {
       "p": "How can helpers be recognised?",
       "o": [
        "Orange badges",
        "Blue shirts",
        "Green hats",
        "White gloves"
       ],
       "a": "Orange badges",
       "e": "Wearing orange badges mô tả dấu hiệu nhận diện, loading dock là vị trí."
      }
     ],
     "start": 70
    },
    {
     "part": 4,
     "body": "",
     "audio": "You've reached Oak Dental. Our clinic is relocating to King Street on May first. Appointments already booked will keep their original times. For parking directions at the new site, press four.",
     "recording": "set-48-45",
     "qs": [
      {
       "p": "What is changing?",
       "o": [
        "Prices",
        "Appointment times",
        "Staff uniforms",
        "Clinic location"
       ],
       "a": "Clinic location",
       "e": "Relocating là chuyển địa điểm. Giờ hẹn được xác nhận giữ nguyên."
      },
      {
       "p": "When is the move?",
       "o": [
        "May first",
        "May fourth",
        "April first",
        "June fourth"
       ],
       "a": "May first",
       "e": "May first là ngày chuyển. Four là số phím chứ không phải ngày."
      },
      {
       "p": "Why press four?",
       "o": [
        "To pay a bill",
        "To cancel a visit",
        "To find parking",
        "To speak to a dentist"
       ],
       "a": "To find parking",
       "e": "For parking directions nêu chức năng hướng dẫn đường đỗ xe."
      }
     ],
     "start": 73
    },
    {
     "part": 4,
     "body": "",
     "audio": "Before we enter the cheese cellar, put on the shoe covers provided. The floor is damp, so use the handrail on the stairs. We'll finish upstairs with a tasting of our award-winning goat cheese.",
     "recording": "set-48-46",
     "qs": [
      {
       "p": "What should visitors wear?",
       "o": [
        "Helmets",
        "Aprons",
        "Shoe covers",
        "Sunglasses"
       ],
       "a": "Shoe covers",
       "e": "Put on là mang vào. Shoe covers bọc giày trước khi xuống hầm."
      },
      {
       "p": "Why use the handrail?",
       "o": [
        "The light is broken",
        "The path is narrow",
        "The floor is damp",
        "The ceiling is low"
       ],
       "a": "The floor is damp",
       "e": "So nối tình trạng sàn ẩm với biện pháp tránh trượt."
      },
      {
       "p": "How will the tour end?",
       "o": [
        "With a tasting",
        "With a film",
        "With a contest",
        "With a hike"
       ],
       "a": "With a tasting",
       "e": "Finish upstairs with a tasting chỉ hoạt động cuối là nếm thử."
      }
     ],
     "start": 76
    },
    {
     "part": 4,
     "body": "",
     "audio": "Hi Noor, the client loved the logo but found the slogan hard to read on a small phone. Increase the font size and send me a screenshot before lunch. No need to change the colours.",
     "recording": "set-48-47",
     "qs": [
      {
       "p": "What did the client like?",
       "o": [
        "The font size",
        "The phone",
        "The logo",
        "The deadline"
       ],
       "a": "The logo",
       "e": "Loved the logo là nhận xét tích cực trước but. Khẩu hiệu còn khó đọc."
      },
      {
       "p": "What needs increasing?",
       "o": [
        "Contrast",
        "Text size",
        "Budget",
        "Screen brightness"
       ],
       "a": "Text size",
       "e": "Increase the font size yêu cầu tăng cỡ chữ. Màu được giữ nguyên."
      },
      {
       "p": "What is due before lunch?",
       "o": [
        "A contract",
        "A screenshot",
        "A phone call",
        "A paper sample"
       ],
       "a": "A screenshot",
       "e": "Send me a screenshot là gửi ảnh chụp màn hình để kiểm tra."
      }
     ],
     "start": 79
    },
    {
     "part": 4,
     "body": "",
     "audio": "Welcome aboard the harbour shuttle. High winds prevent us from stopping at North Pier today. Passengers for the aquarium should leave at Market Wharf and take the free minibus waiting beside the clock tower.",
     "recording": "set-48-48",
     "qs": [
      {
       "p": "What disrupted service?",
       "o": [
        "Low fuel",
        "A strike",
        "Strong winds",
        "Heavy fog"
       ],
       "a": "Strong winds",
       "e": "High winds là gió mạnh khiến tàu bỏ một điểm dừng."
      },
      {
       "p": "Where should aquarium visitors get off?",
       "o": [
        "Market Wharf",
        "North Pier",
        "The aquarium gate",
        "South Beach"
       ],
       "a": "Market Wharf",
       "e": "Leave at Market Wharf chỉ bến thay thế. North Pier bị bỏ qua."
      },
      {
       "p": "What is beside the tower?",
       "o": [
        "A free shuttle bus",
        "A ticket desk",
        "A boat rental",
        "A cafe"
       ],
       "a": "A free shuttle bus",
       "e": "Waiting beside the clock tower bổ nghĩa cho minibus, xe nối chuyến miễn phí."
      }
     ],
     "start": 82
    },
    {
     "part": 4,
     "body": "",
     "audio": "Good morning, gardeners. Our seed exchange starts at nine. Please label each packet with the plant name and harvest year. At eleven a soil expert will demonstrate how to test acidity in the greenhouse.",
     "recording": "set-48-49",
     "qs": [
      {
       "p": "What begins at nine?",
       "o": [
        "A lecture on pests",
        "A sale of tools",
        "A seed exchange",
        "A cooking class"
       ],
       "a": "A seed exchange",
       "e": "Seed exchange là trao đổi hạt. Phần trình diễn bắt đầu muộn hơn."
      },
      {
       "p": "What date belongs on a packet?",
       "o": [
        "Harvest year",
        "Expiry month",
        "Purchase date",
        "Planting week"
       ],
       "a": "Harvest year",
       "e": "Harvest year là năm thu hoạch, không phải thời điểm gieo."
      },
      {
       "p": "What will be demonstrated?",
       "o": [
        "Installing glass",
        "Collecting rain",
        "Testing acidity",
        "Trimming trees"
       ],
       "a": "Testing acidity",
       "e": "How to test acidity là cách kiểm tra độ chua. Nhà kính là nơi thực hiện."
      }
     ],
     "start": 85
    },
    {
     "part": 4,
     "body": "",
     "audio": "Thank you for calling City Frames. Your portrait is ready, but we noticed a scratch on the glass. A replacement arrives tomorrow. We'll deliver the finished piece on Friday at no extra charge.",
     "recording": "set-48-50",
     "qs": [
      {
       "p": "What was ordered?",
       "o": [
        "A framed portrait",
        "A mirror",
        "A window",
        "A camera"
       ],
       "a": "A framed portrait",
       "e": "Portrait và glass tại cửa hàng khung cho thấy đây là tranh chân dung đóng khung."
      },
      {
       "p": "What caused a delay?",
       "o": [
        "Scratched glass",
        "A missing address",
        "A late payment",
        "A broken camera"
       ],
       "a": "Scratched glass",
       "e": "But chuyển sang lỗi kính xước cần thay, tranh đã sẵn sàng."
      },
      {
       "p": "What is offered free?",
       "o": [
        "A second portrait",
        "A larger frame",
        "Delivery",
        "Photo editing"
       ],
       "a": "Delivery",
       "e": "At no extra charge đi cùng deliver, nghĩa là miễn phí giao hàng."
      }
     ],
     "start": 88
    },
    {
     "part": 4,
     "body": "",
     "audio": "In local business news, Pine Bakery has purchased a former garage to expand its wholesale service. The building will house two large ovens. Retail customers will continue to use the original shop on Hill Road.",
     "recording": "set-48-51",
     "qs": [
      {
       "p": "What has the bakery bought?",
       "o": [
        "A delivery van",
        "A farm",
        "A rival bakery",
        "A former garage"
       ],
       "a": "A former garage",
       "e": "Purchased a former garage là mua công trình trước đây dùng làm gara."
      },
      {
       "p": "Why was the purchase made?",
       "o": [
        "To reduce opening hours",
        "To start car repairs",
        "To relocate retail sales",
        "To expand wholesale operations"
       ],
       "a": "To expand wholesale operations",
       "e": "To expand its wholesale service chỉ mục đích tăng năng lực bán sỉ."
      },
      {
       "p": "Where will individual shoppers go?",
       "o": [
        "Hill Road",
        "The new garage",
        "A factory outlet",
        "A market stall"
       ],
       "a": "Hill Road",
       "e": "Retail customers là khách mua lẻ. Continue xác nhận vẫn tới địa điểm cũ."
      }
     ],
     "start": 91
    },
    {
     "part": 4,
     "body": "",
     "audio": "Attention library members. The genealogy room will close for carpet replacement next week. Digital family records remain accessible from home. To request a paper file, email the archivist at least two working days ahead.",
     "recording": "set-48-52",
     "qs": [
      {
       "p": "Why will the room close?",
       "o": [
        "Staff training",
        "A book fair",
        "New carpeting",
        "Computer repairs"
       ],
       "a": "New carpeting",
       "e": "Carpet replacement là thay thảm sàn, không phải sửa thiết bị."
      },
      {
       "p": "What remains available remotely?",
       "o": [
        "Paper files",
        "Meeting rooms",
        "Digital family records",
        "Printed maps"
       ],
       "a": "Digital family records",
       "e": "Accessible from home nghĩa là xem được hồ sơ số từ xa."
      },
      {
       "p": "How early should paper files be requested?",
       "o": [
        "One hour",
        "At least two working days",
        "One evening",
        "Three months"
       ],
       "a": "At least two working days",
       "e": "At least là tối thiểu. Working days chỉ ngày làm việc khi tính thời hạn."
      }
     ],
     "start": 94
    },
    {
     "part": 4,
     "body": "",
     "audio": "Team, our survey shows that customers like the new menu but find ordering slow. Starting Monday, one person will take payments while another prepares drinks. We'll compare waiting times at the end of the week.",
     "recording": "set-48-53",
     "qs": [
      {
       "p": "What concerns customers?",
       "o": [
        "Drink prices",
        "Menu variety",
        "Slow ordering",
        "Seat comfort"
       ],
       "a": "Slow ordering",
       "e": "But giới thiệu phàn nàn về tốc độ, trong khi thực đơn được đánh giá tốt."
      },
      {
       "p": "What will change on Monday?",
       "o": [
        "Opening hours",
        "Menu items",
        "Uniform colours",
        "Staff duties"
       ],
       "a": "Staff duties",
       "e": "Tách người thu tiền và người pha chế là phân công lại nhiệm vụ."
      },
      {
       "p": "What will be compared?",
       "o": [
        "Sales tax",
        "Recipe costs",
        "Employee ages",
        "Waiting times"
       ],
       "a": "Waiting times",
       "e": "Compare waiting times đo hiệu quả cải tiến bằng thời gian khách phải chờ."
      }
     ],
     "start": 97
    }
   ],
   "n": 100
  },
  {
   "name": "Reading",
   "min": 75,
   "blocks": [
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The repair crew arrived ___ than the supervisor expected.",
       "o": [
        "early",
        "earlier",
        "earliest",
        "earliness"
       ],
       "a": "earlier",
       "e": "Than báo hiệu so sánh hơn. Earlier nghĩa là đội sửa chữa đến sớm hơn dự kiến, earliest cần so sánh nhất."
      }
     ],
     "start": 0
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "All visitors must ___ their badges above the waist.",
       "o": [
        "wearing",
        "wear",
        "worn",
        "wears"
       ],
       "a": "wear",
       "e": "Must đi với động từ nguyên mẫu. Wear a badge là đeo thẻ ở vị trí được quy định."
      }
     ],
     "start": 1
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The accountant checked the figures ___ before signing.",
       "o": [
        "careful",
        "care",
        "carefully",
        "caring"
       ],
       "a": "carefully",
       "e": "Cần trạng từ bổ nghĩa cho checked, nghĩa là kiểm kỹ số liệu. Careful chỉ bổ nghĩa danh từ."
      }
     ],
     "start": 2
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Ms Lee thanked the interns for ___ patience.",
       "o": [
        "their",
        "them",
        "they",
        "theirs"
       ],
       "a": "their",
       "e": "Trước danh từ patience cần tính từ sở hữu their. Theirs đứng độc lập không kèm danh từ."
      }
     ],
     "start": 3
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The north wing has been closed ___ March.",
       "o": [
        "for",
        "during",
        "since",
        "within"
       ],
       "a": "since",
       "e": "March là mốc bắt đầu trạng thái kéo dài tới nay nên dùng since. For cần khoảng thời gian."
      }
     ],
     "start": 4
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Please retain this slip ___ you need to exchange the item.",
       "o": [
        "despite",
        "regardless of",
        "in case",
        "due to"
       ],
       "a": "in case",
       "e": "In case dẫn mệnh đề dự phòng trường hợp cần đổi hàng. Ba cụm kia cần danh từ."
      }
     ],
     "start": 5
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Only applicants ___ portfolios are complete will be interviewed.",
       "o": [
        "whom",
        "whose",
        "which",
        "who"
       ],
       "a": "whose",
       "e": "Portfolios thuộc về ứng viên. Whose chỉ quan hệ sở hữu, who không thể đứng thay từ sở hữu trước portfolios."
      }
     ],
     "start": 6
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The council approved the ___ of two additional crossings.",
       "o": [
        "installation",
        "install",
        "installed",
        "installs"
       ],
       "a": "installation",
       "e": "The và of bao quanh danh từ installation chỉ việc lắp đặt. Install là động từ."
      }
     ],
     "start": 7
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Neither the director nor her assistants ___ available today.",
       "o": [
        "is",
        "be",
        "are",
        "was"
       ],
       "a": "are",
       "e": "Với neither…nor, động từ hòa hợp với assistants gần nhất ở số nhiều. Be chưa chia."
      }
     ],
     "start": 8
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We will notify you as soon as the parts ___.",
       "o": [
        "will arrive",
        "arriving",
        "has arrived",
        "arrive"
       ],
       "a": "arrive",
       "e": "Mệnh đề thời gian sau as soon as dùng hiện tại đơn nói về tương lai. Parts số nhiều nên dùng arrive."
      }
     ],
     "start": 9
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The new oven consumes ___ electricity than the old model.",
       "o": [
        "less",
        "fewer",
        "few",
        "least"
       ],
       "a": "less",
       "e": "Electricity không đếm được và có than nên dùng less. Fewer dành cho danh từ đếm được."
      }
     ],
     "start": 10
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Tickets purchased online cannot be ___ at the door.",
       "o": [
        "refund",
        "refunding",
        "refunded",
        "refunds"
       ],
       "a": "refunded",
       "e": "Cannot be cần phân từ quá khứ trong câu bị động. Vé là thứ được hoàn tiền."
      }
     ],
     "start": 11
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The analyst is responsible ___ preparing weekly forecasts.",
       "o": [
        "to",
        "for",
        "by",
        "with"
       ],
       "a": "for",
       "e": "Responsible for doing là chịu trách nhiệm làm việc gì. To thường giới thiệu người mình báo cáo."
      }
     ],
     "start": 12
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We recommend ___ a backup copy before installation.",
       "o": [
        "make",
        "made",
        "to making",
        "making"
       ],
       "a": "making",
       "e": "Recommend doing là đề xuất hành động. Making a backup copy nghĩa là tạo bản sao dự phòng."
      }
     ],
     "start": 13
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The courier waited ___ the receptionist found the key.",
       "o": [
        "during",
        "throughout",
        "despite",
        "until"
       ],
       "a": "until",
       "e": "Until dẫn mệnh đề chỉ lúc kết thúc chờ. During phải đi kèm danh từ."
      }
     ],
     "start": 14
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "A damaged seal may ___ the quality of the contents.",
       "o": [
        "effectively",
        "effective",
        "affected",
        "affect"
       ],
       "a": "affect",
       "e": "May cần động từ nguyên mẫu affect, nghĩa là ảnh hưởng chất lượng. Effective là tính từ."
      }
     ],
     "start": 15
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The contract was renewed ___ both parties agreed to the changes.",
       "o": [
        "because of",
        "despite",
        "owing to",
        "because"
       ],
       "a": "because",
       "e": "Both parties agreed là mệnh đề đầy đủ nên dùng because. Because of cần cụm danh từ."
      }
     ],
     "start": 16
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Each of these cabinets ___ a separate lock.",
       "o": [
        "have",
        "having",
        "to have",
        "has"
       ],
       "a": "has",
       "e": "Chủ ngữ chính là Each số ít, cabinets chỉ nằm trong cụm of. Chọn has."
      }
     ],
     "start": 17
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The team finished the audit entirely by ___.",
       "o": [
        "its",
        "it",
        "itself",
        "them"
       ],
       "a": "itself",
       "e": "By itself là tự làm không cần giúp đỡ. Team được xem như một đơn vị, its cần danh từ đi kèm."
      }
     ],
     "start": 18
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "All prices are subject to change without prior ___.",
       "o": [
        "notify",
        "notice",
        "noticeable",
        "notified"
       ],
       "a": "notice",
       "e": "Without prior notice là không báo trước. Prior là tính từ cần danh từ đi sau."
      }
     ],
     "start": 19
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The printer is compact ___ powerful enough for daily use.",
       "o": [
        "so that",
        "because of",
        "unless",
        "yet"
       ],
       "a": "yet",
       "e": "Yet nối hai tính chất tương phản, nhỏ gọn nhưng đủ mạnh. Unless cần điều kiện."
      }
     ],
     "start": 20
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The board expects sales ___ steadily next year.",
       "o": [
        "to rise",
        "rising",
        "risen",
        "rises"
       ],
       "a": "to rise",
       "e": "Expect something to do something diễn đạt dự đoán. Sales to rise là doanh số tăng."
      }
     ],
     "start": 21
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "No luggage may be left ___ in the terminal.",
       "o": [
        "attendance",
        "attend",
        "unattended",
        "attendant"
       ],
       "a": "unattended",
       "e": "Leave something unattended nghĩa là để đồ không người trông. Attendant chỉ người phục vụ."
      }
     ],
     "start": 22
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The chef selected the ___ of the three melons.",
       "o": [
        "ripest",
        "riper",
        "ripely",
        "ripen"
       ],
       "a": "ripest",
       "e": "The và nhóm ba quả yêu cầu so sánh nhất. Ripest là quả chín nhất."
      }
     ],
     "start": 23
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Refunds are issued only ___ receipt of the original invoice.",
       "o": [
        "into",
        "among",
        "along",
        "upon"
       ],
       "a": "upon",
       "e": "Upon receipt of là ngay khi nhận được. Điều kiện ở đây là nhận hóa đơn gốc."
      }
     ],
     "start": 24
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The manual explains ___ to reset the device.",
       "o": [
        "what",
        "which",
        "that",
        "how"
       ],
       "a": "how",
       "e": "How to reset chỉ cách đặt lại máy. What không phù hợp vì reset đã có tân ngữ the device."
      }
     ],
     "start": 25
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "A replacement was sent at no ___ cost.",
       "o": [
        "additionally",
        "addition",
        "add",
        "additional"
       ],
       "a": "additional",
       "e": "Cost cần tính từ additional, at no additional cost là không tốn thêm phí. Additionally là trạng từ."
      }
     ],
     "start": 26
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "By the time we arrived, the auction ___ already ended.",
       "o": [
        "has",
        "had",
        "is",
        "will"
       ],
       "a": "had",
       "e": "Phiên đấu giá kết thúc trước lúc chúng tôi đến trong quá khứ. Had ended là quá khứ hoàn thành."
      }
     ],
     "start": 27
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "You may collect the parcel ___ person or appoint a representative.",
       "o": [
        "in",
        "at",
        "on",
        "into"
       ],
       "a": "in",
       "e": "In person nghĩa là đích thân, đối lập với ủy quyền cho người khác."
      }
     ],
     "start": 28
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Our supplier offered a discount on orders ___ 500 units.",
       "o": [
        "exceeds",
        "exceeded",
        "exceed",
        "exceeding"
       ],
       "a": "exceeding",
       "e": "Orders chủ động vượt mức 500. Rút gọn orders that exceed thành orders exceeding."
      }
     ],
     "start": 29
    },
    {
     "part": 6,
     "body": "Memo to drivers\nFrom July, our fleet will (131) ___ a new system for reporting damage. Drivers should photograph any scratches before (132) ___ the yard. (133) ___. This will allow the garage to order the correct paint. Reports submitted after a journey may be harder to (134) ___.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (131).",
       "o": [
        "adoption",
        "adopts",
        "adopted",
        "adopt"
       ],
       "a": "adopt",
       "e": "Sau will dùng nguyên mẫu adopt, nghĩa là áp dụng hệ thống mới."
      },
      {
       "p": "Choose the best option for blank (132).",
       "o": [
        "left",
        "leaving",
        "leaves",
        "leave"
       ],
       "a": "leaving",
       "e": "Before là giới từ trước V-ing khi không có chủ ngữ riêng. Chụp ảnh trước khi rời bãi."
      },
      {
       "p": "Choose the best option for blank (133).",
       "o": [
        "The yard closes at noon",
        "No drivers have applied",
        "Include the colour code in your report",
        "Our vans carry food"
       ],
       "a": "Include the colour code in your report",
       "e": "This chỉ thông tin giúp chọn đúng sơn. Chỉ mã màu có quan hệ trực tiếp với câu sau."
      },
      {
       "p": "Choose the best option for blank (134).",
       "o": [
        "verify",
        "verification",
        "verifies",
        "verifiable"
       ],
       "a": "verify",
       "e": "Harder to verify nghĩa là khó kiểm chứng hơn sau chuyến đi. To cần động từ nguyên mẫu."
      }
     ],
     "start": 30
    },
    {
     "part": 6,
     "body": "Dear Ms Chen,\nThank you for your (135) ___ about our evening classes. The autumn timetable is still being (136) ___. (137) ___. Until then, you can join our mailing list (138) ___ completing the form below.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (135).",
       "o": [
        "inquire",
        "inquiringly",
        "inquiry",
        "inquired"
       ],
       "a": "inquiry",
       "e": "Your cần danh từ inquiry, nghĩa là yêu cầu cung cấp thông tin về lớp tối."
      },
      {
       "p": "Choose the best option for blank (136).",
       "o": [
        "finalised",
        "finalises",
        "finalise",
        "finally"
       ],
       "a": "finalised",
       "e": "Is being đi cùng phân từ quá khứ để diễn tả lịch đang được hoàn tất."
      },
      {
       "p": "Choose the best option for blank (137).",
       "o": [
        "Our garden is open daily",
        "Your exam was yesterday",
        "We expect to publish it next Friday",
        "You have already graduated"
       ],
       "a": "We expect to publish it next Friday",
       "e": "Until then cần một mốc tương lai. It thay cho lịch mùa thu nên câu công bố thứ Sáu phù hợp."
      },
      {
       "p": "Choose the best option for blank (138).",
       "o": [
        "by",
        "across",
        "during",
        "onto"
       ],
       "a": "by",
       "e": "By completing nêu cách đăng ký là điền biểu mẫu, không chỉ thời lượng."
      }
     ],
     "start": 34
    },
    {
     "part": 6,
     "body": "Customer notice\nSeveral customers have reported that the lids on our travel mugs do not close (139) ___. (140) ___. Please stop using the mugs and return them to (141) ___ branch. We will replace each one free of charge, even if you have (142) ___ your receipt.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (139).",
       "o": [
        "secure",
        "securely",
        "security",
        "securing"
       ],
       "a": "securely",
       "e": "Close là động từ cần trạng từ securely, nghĩa là đóng kín chắc chắn."
      },
      {
       "p": "Choose the best option for blank (140).",
       "o": [
        "The mugs come in six colours",
        "Hot liquid could therefore spill out",
        "Our stores now sell tea",
        "The factory won an award"
       ],
       "a": "Hot liquid could therefore spill out",
       "e": "Nắp không kín gây nguy cơ chất lỏng nóng tràn ra, giải thích lệnh ngừng sử dụng ngay sau."
      },
      {
       "p": "Choose the best option for blank (141).",
       "o": [
        "any",
        "many",
        "several",
        "both"
       ],
       "a": "any",
       "e": "Branch số ít đi với any theo nghĩa bất kỳ chi nhánh nào. Các từ còn lại cần số nhiều."
      },
      {
       "p": "Choose the best option for blank (142).",
       "o": [
        "lose",
        "losing",
        "loses",
        "lost"
       ],
       "a": "lost",
       "e": "Have lost là hiện tại hoàn thành chỉ làm mất biên lai. Even if cho thấy vẫn được đổi."
      }
     ],
     "start": 38
    },
    {
     "part": 6,
     "body": "Staff bulletin\nThe annual photography contest attracted twice as many entries (143) ___ last year. A panel of editors has (144) ___ selected ten finalists. (145) ___. The winner will be the photographer (146) ___ picture receives the most staff votes.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (143).",
       "o": [
        "than",
        "like",
        "as",
        "for"
       ],
       "a": "as",
       "e": "Twice as many … as là cấu trúc so sánh gấp đôi. Than đi với more."
      },
      {
       "p": "Choose the best option for blank (144).",
       "o": [
        "yet to",
        "soon to",
        "ever since",
        "already"
       ],
       "a": "already",
       "e": "Has already selected nghĩa là đã chọn xong. Yet to không đứng trước selected theo cách này."
      },
      {
       "p": "Choose the best option for blank (145).",
       "o": [
        "The competition has been cancelled",
        "Only editors may enter",
        "Employees can now vote on the intranet",
        "There were no entries"
       ],
       "a": "Employees can now vote on the intranet",
       "e": "Staff votes ở câu sau cần bước nhân viên bỏ phiếu. Hủy thi mâu thuẫn với việc chọn người thắng."
      },
      {
       "p": "Choose the best option for blank (146).",
       "o": [
        "whose",
        "which",
        "who",
        "whom"
       ],
       "a": "whose",
       "e": "Picture thuộc về photographer, nên dùng đại từ sở hữu whose trước danh từ."
      }
     ],
     "start": 42
    },
    {
     "part": 7,
     "body": "Desk calendar • 14 October\n09:00 Interview with Nina moved to 11:30. Keep the original room, P4. Ask Ben to meet her at reception because I'll be on a supplier call until 11:25.",
     "audio": "",
     "qs": [
      {
       "p": "What has changed?",
       "o": [
        "Interview time",
        "Interview room",
        "Candidate's name",
        "Supplier's number"
       ],
       "a": "Interview time",
       "e": "Moved to 11:30 đổi giờ. Keep the original room xác nhận phòng giữ nguyên."
      },
      {
       "p": "Why is Ben needed?",
       "o": [
        "To interview a supplier",
        "To book P4",
        "To cancel a call",
        "To welcome a visitor"
       ],
       "a": "To welcome a visitor",
       "e": "Meet her at reception là đón Nina trong khi người viết bận gọi nhà cung cấp."
      }
     ],
     "start": 46
    },
    {
     "part": 7,
     "body": "Cedar Cinema\nBuy a ticket to any weekday screening before 4 p.m. and get a free hot drink. Present your ticket at the upstairs counter on the day of the film. Excludes public holidays.",
     "audio": "",
     "qs": [
      {
       "p": "What is offered at no charge?",
       "o": [
        "A second film",
        "Popcorn",
        "Parking",
        "A hot drink"
       ],
       "a": "A hot drink",
       "e": "Free bổ nghĩa cho hot drink. Vé xem phim vẫn phải mua."
      },
      {
       "p": "When is the offer unavailable?",
       "o": [
        "On public holidays",
        "On ordinary Tuesdays",
        "At weekday noon shows",
        "On nonholiday Monday mornings"
       ],
       "a": "On public holidays",
       "e": "Excludes là loại trừ ngày lễ dù có rơi vào ngày thường."
      }
     ],
     "start": 48
    },
    {
     "part": 7,
     "body": "To Morgan, from Lee\nYour replacement keyboard is waiting in IT. Bring the faulty one with you. We need its serial number before we can close the repair ticket.",
     "audio": "",
     "qs": [
      {
       "p": "Where should Morgan go?",
       "o": [
        "A ticket booth",
        "A warehouse",
        "A bank",
        "The IT department"
       ],
       "a": "The IT department",
       "e": "Waiting in IT cho biết điểm nhận bàn phím mới. Ticket ở đây là phiếu sửa chữa."
      },
      {
       "p": "Why bring the old item?",
       "o": [
        "To sell it",
        "To test a password",
        "To check its serial number",
        "To measure a desk"
       ],
       "a": "To check its serial number",
       "e": "Its chỉ bàn phím hỏng. Bộ phận kỹ thuật cần số sê-ri trước khi đóng phiếu."
      }
     ],
     "start": 50
    },
    {
     "part": 7,
     "body": "Notice to South Court residents\nWater pressure will be low between 8 and 10 on Thursday while engineers test the new pump. Upper floors may lose supply entirely. Fill a container the evening before. The laundry room will open at 11 instead of 8.",
     "audio": "",
     "qs": [
      {
       "p": "What work is planned?",
       "o": [
        "Cleaning windows",
        "Installing washing machines",
        "Testing a pump",
        "Repairing a roof"
       ],
       "a": "Testing a pump",
       "e": "While engineers test cho biết công việc gây giảm áp lực nước."
      },
      {
       "p": "Who may have no water?",
       "o": [
        "Ground-floor shops",
        "Engineers only",
        "Upper-floor residents",
        "All nearby streets"
       ],
       "a": "Upper-floor residents",
       "e": "Lose supply entirely nghĩa là mất nước hoàn toàn, chỉ cảnh báo các tầng trên."
      },
      {
       "p": "When will laundry access begin?",
       "o": [
        "11 a.m.",
        "8 a.m.",
        "10 a.m.",
        "8 p.m."
       ],
       "a": "11 a.m.",
       "e": "11 instead of 8 là đổi giờ mở. 10 chỉ giờ dự kiến thử bơm xong."
      }
     ],
     "start": 52
    },
    {
     "part": 7,
     "body": "Bookshop chat\nIris: Our visiting author has missed her connection. She can still read online from the airport lounge.\nJay: I'll set up the projector. Should we refund ticket holders?\nIris: Only those who ask. Everyone else gets a signed book in the mail next week.",
     "audio": "",
     "qs": [
      {
       "p": "Why is the author delayed?",
       "o": [
        "Bad reviews",
        "A missed connection",
        "A lost book",
        "A projector failure"
       ],
       "a": "A missed connection",
       "e": "Missed her connection nghĩa là lỡ chuyến nối, không phải mất kết nối mạng."
      },
      {
       "p": "What will Jay arrange?",
       "o": [
        "Transportation",
        "Projection equipment",
        "Book signing",
        "Hotel rooms"
       ],
       "a": "Projection equipment",
       "e": "Set up the projector là lắp máy chiếu để xem từ xa."
      },
      {
       "p": "Who gets a mailed book?",
       "o": [
        "Those keeping their tickets",
        "All refunded visitors",
        "Airport employees",
        "Only online buyers"
       ],
       "a": "Those keeping their tickets",
       "e": "Everyone else loại người yêu cầu hoàn tiền. Sách sẽ được gửi tuần sau."
      }
     ],
     "start": 55
    },
    {
     "part": 7,
     "body": "Valley Produce • subscription options\nSmall box, $18 per week, feeds two. Family box, $30 per week, feeds four. Both include free delivery on Wednesdays. Return three empty boxes together for a $2 credit on your next bill. Changes must arrive by Sunday night.",
     "audio": "",
     "qs": [
      {
       "p": "How much is one family box?",
       "o": [
        "18 dollars",
        "2 dollars",
        "36 dollars",
        "30 dollars"
       ],
       "a": "30 dollars",
       "e": "Family box giá 30 đô mỗi tuần. 18 là hộp nhỏ, 2 là khoản giảm."
      },
      {
       "p": "How can a customer earn credit?",
       "o": [
        "Pay in cash",
        "Return three boxes together",
        "Order on Wednesday",
        "Add a guest"
       ],
       "a": "Return three boxes together",
       "e": "Together yêu cầu trả cùng lúc ba hộp rỗng. Giao miễn phí áp dụng sẵn."
      },
      {
       "p": "What is the deadline for changes?",
       "o": [
        "Wednesday morning",
        "Sunday night",
        "Friday noon",
        "Monday evening"
       ],
       "a": "Sunday night",
       "e": "By Sunday night là hạn thay đổi. Wednesday là ngày giao."
      }
     ],
     "start": 58
    },
    {
     "part": 7,
     "body": "Employment notice • Blue Line Ferries\nWe need bilingual attendants for the summer. No sailing experience required. Applicants must demonstrate first aid skills in a practical test. Successful candidates will attend paid training at the mainland terminal before boarding a vessel.",
     "audio": "",
     "qs": [
      {
       "p": "What is essential?",
       "o": [
        "Owning a boat",
        "Previous sailing work",
        "A teaching licence",
        "Speaking two languages"
       ],
       "a": "Speaking two languages",
       "e": "Bilingual là dùng được hai ngôn ngữ. Sailing experience được miễn rõ ràng."
      },
      {
       "p": "How is first aid assessed?",
       "o": [
        "By essay",
        "By demonstration",
        "By phone interview",
        "By reference letter"
       ],
       "a": "By demonstration",
       "e": "Practical test đòi hỏi thực hành thay vì trình bày lý thuyết."
      },
      {
       "p": "Where is training held?",
       "o": [
        "On a vessel",
        "At a school",
        "At the mainland terminal",
        "On an island"
       ],
       "a": "At the mainland terminal",
       "e": "Before boarding loại tàu. Mainland terminal là bến ở đất liền."
      }
     ],
     "start": 61
    },
    {
     "part": 7,
     "body": "Returns desk log\n10:15 Customer reported a missing screw in a flat-pack cabinet. Assembly instructions list eight, but the bag held seven. Offered a replacement bag by post. Customer preferred immediate collection, so I opened a spare kit with the manager's permission.",
     "audio": "",
     "qs": [
      {
       "p": "What is the complaint?",
       "o": [
        "A damaged door",
        "A late parcel",
        "An incomplete hardware pack",
        "A missing manual"
       ],
       "a": "An incomplete hardware pack",
       "e": "Danh sách cần tám vít nhưng chỉ có bảy, tức bộ phụ kiện thiếu một chiếc."
      },
      {
       "p": "What was first suggested?",
       "o": [
        "Mailing spare parts",
        "Returning the cabinet",
        "Calling a carpenter",
        "Printing instructions"
       ],
       "a": "Mailing spare parts",
       "e": "Offered by post là phương án gửi qua bưu điện trước khi biết khách cần ngay."
      },
      {
       "p": "Who approved opening another kit?",
       "o": [
        "The courier",
        "The manufacturer",
        "The customer’s builder",
        "The manager"
       ],
       "a": "The manager",
       "e": "With the manager's permission nghĩa là có sự đồng ý của quản lý."
      }
     ],
     "start": 64
    },
    {
     "part": 7,
     "body": "Travel policy revision\nFrom January, rail travel is the default for trips under four hours. A flight on such a route requires written approval from a department head. Staff may book first class on trains only if it costs less than a standard ticket at the time of booking. Attach a screenshot of both fares to any claim involving first class.",
     "audio": "",
     "qs": [
      {
       "p": "What journeys does the default rule cover?",
       "o": [
        "Trips under four hours",
        "All international trips",
        "Only overnight journeys",
        "Flights over six hours"
       ],
       "a": "Trips under four hours",
       "e": "Under four hours là ngưỡng áp dụng mặc định đi tàu, không phân biệt quốc gia."
      },
      {
       "p": "Who can authorise a short flight?",
       "o": [
        "A department head",
        "A travel agent",
        "A passenger",
        "A station clerk"
       ],
       "a": "A department head",
       "e": "Written approval from a department head yêu cầu trưởng bộ phận chấp thuận bằng văn bản."
      },
      {
       "p": "When is first class permitted?",
       "o": [
        "Whenever seats are available",
        "On all Fridays",
        "When cheaper than standard",
        "When travelling abroad"
       ],
       "a": "When cheaper than standard",
       "e": "Only if đặt điều kiện bắt buộc giá hạng nhất thấp hơn giá thường lúc đặt."
      },
      {
       "p": "What evidence must accompany that claim?",
       "o": [
        "A signed timetable",
        "A printed passport",
        "An image of both prices",
        "A seat map"
       ],
       "a": "An image of both prices",
       "e": "Screenshot of both fares là ảnh hai mức giá, chứng minh điều kiện tiết kiệm."
      }
     ],
     "start": 67
    },
    {
     "part": 7,
     "body": "From Omar to Festival Committee\nWe sold 460 advance passes for a hall with 500 seats. Please keep 20 seats for sponsors and offer the balance at the door. As the forecast calls for rain, set up the queue inside the covered walkway. Volunteers should collect wristbands from me at 5 before the doors open at 6.",
     "audio": "",
     "qs": [
      {
       "p": "What is the hall capacity?",
       "o": [
        "460",
        "20",
        "480",
        "500"
       ],
       "a": "500",
       "e": "500 là tổng ghế. 460 chỉ là vé đã bán trước."
      },
      {
       "p": "How many seats remain for door sales?",
       "o": [
        "40",
        "60",
        "100",
        "20"
       ],
       "a": "20",
       "e": "Lấy 500 trừ 460 vé bán trước và 20 ghế tài trợ còn 20."
      },
      {
       "p": "Why use the walkway?",
       "o": [
        "Rain is expected",
        "The hall is full",
        "Seats are damaged",
        "Sponsors requested it"
       ],
       "a": "Rain is expected",
       "e": "Forecast calls for rain là dự báo có mưa nên cần chỗ xếp hàng có mái."
      },
      {
       "p": "What should volunteers do at five?",
       "o": [
        "Open the doors",
        "Meet the sponsors",
        "Pick up wristbands",
        "Check the forecast"
       ],
       "a": "Pick up wristbands",
       "e": "Collect wristbands lúc năm giờ, sớm hơn một giờ so với mở cửa."
      }
     ],
     "start": 71
    },
    {
     "part": 7,
     "body": "Price list • North Press\nPostcards, minimum 100. Standard finish $0.40 each. Gloss finish $0.55 each. Allow five working days. Express service in two working days adds $15 per order.\nEmail from Lia\nPlease print 200 glossy postcards for our gallery opening. We need them in three working days, so include the faster service. I'll collect them rather than risk a postal delay.",
     "audio": "",
     "qs": [
      {
       "p": "What is the smallest order accepted?",
       "o": [
        "100 cards",
        "40 cards",
        "55 cards",
        "200 cards"
       ],
       "a": "100 cards",
       "e": "Minimum 100 là đơn nhỏ nhất, khác số lượng Lia đặt."
      },
      {
       "p": "Which finish does Lia want?",
       "o": [
        "Standard",
        "Uncoated",
        "Metallic",
        "Gloss"
       ],
       "a": "Gloss",
       "e": "Glossy trong thư tương ứng Gloss trong bảng giá."
      },
      {
       "p": "Why is regular service unsuitable?",
       "o": [
        "It excludes galleries",
        "It requires postage",
        "It takes too long",
        "It costs more"
       ],
       "a": "It takes too long",
       "e": "Thời gian thường năm ngày vượt hạn ba ngày của khách."
      },
      {
       "p": "What is the total charge?",
       "o": [
        "110 dollars",
        "95 dollars",
        "140 dollars",
        "125 dollars"
       ],
       "a": "125 dollars",
       "e": "200 nhân 0,55 bằng 110. Phí nhanh 15 tính một lần cho đơn, tổng 125."
      },
      {
       "p": "How will Lia receive the order?",
       "o": [
        "By post",
        "In person",
        "By taxi",
        "By courier"
       ],
       "a": "In person",
       "e": "I'll collect them nghĩa là tự tới lấy để tránh chậm bưu điện."
      }
     ],
     "start": 75
    },
    {
     "part": 7,
     "body": "Workshop schedule • Friday\n9:00 Wood carving, studio A. 11:00 Bookbinding, studio B. 14:00 Screen printing, studio C. All materials provided except fabric for printing.\nMessage to attendees\nA leak in studio B means the late morning session will take place in the courtyard. Your original start time applies. In case of rain, meet instead in studio A. Afternoon participants should bring plain cotton.",
     "audio": "",
     "qs": [
      {
       "p": "Which class is affected by the leak?",
       "o": [
        "Wood carving",
        "Screen printing",
        "Painting",
        "Bookbinding"
       ],
       "a": "Bookbinding",
       "e": "Phòng B trong lịch ứng với Bookbinding lúc 11 giờ, đúng buổi cuối sáng."
      },
      {
       "p": "When does the affected class start?",
       "o": [
        "11:00",
        "9:00",
        "14:00",
        "12:00"
       ],
       "a": "11:00",
       "e": "Original start time giữ nguyên giờ 11 dù đổi địa điểm."
      },
      {
       "p": "Where will it meet in dry weather?",
       "o": [
        "Studio B",
        "Studio A",
        "Studio C",
        "The courtyard"
       ],
       "a": "The courtyard",
       "e": "Courtyard là nơi thay thế chính. Studio A chỉ dùng khi mưa."
      },
      {
       "p": "What should printing participants bring?",
       "o": [
        "Ink",
        "Cotton fabric",
        "Books",
        "Wood"
       ],
       "a": "Cotton fabric",
       "e": "Lịch loại trừ vải khỏi vật liệu cung cấp và thư chỉ rõ plain cotton."
      },
      {
       "p": "Which space has two possible uses that day?",
       "o": [
        "Studio B",
        "Studio C",
        "The entrance",
        "Studio A"
       ],
       "a": "Studio A",
       "e": "A dành cho khắc gỗ đầu sáng và có thể đón lớp đóng sách nếu mưa."
      }
     ],
     "start": 80
    },
    {
     "part": 7,
     "body": "Order 218 • Brook Cafe\n12 ceramic cups at $6 each. 4 trays at $15 each. Delivery included. Paid in full.\nEmail from Brook Cafe\nTwo cups arrived cracked. The trays are fine. We have enough spare cups for now, so please refund the damaged items rather than replacing them.\nReply from supplier\nYour request has been approved. The credit will appear on the original payment card within five business days. Please keep the packaging until then.",
     "audio": "",
     "qs": [
      {
       "p": "What is the original total?",
       "o": [
        "132 dollars",
        "72 dollars",
        "60 dollars",
        "144 dollars"
       ],
       "a": "132 dollars",
       "e": "12 cốc giá 72 cộng bốn khay giá 60 bằng 132, đã gồm giao hàng."
      },
      {
       "p": "Which goods arrived intact?",
       "o": [
        "The trays",
        "All cups",
        "Only packaging",
        "None of the goods"
       ],
       "a": "The trays",
       "e": "The trays are fine xác nhận khay nguyên vẹn, có hai cốc vỡ."
      },
      {
       "p": "Why decline replacements?",
       "o": [
        "The cafe is closing",
        "Shipping is expensive",
        "Spare cups are available",
        "The design changed"
       ],
       "a": "Spare cups are available",
       "e": "Enough spare cups giải thích vì sao quán muốn hoàn tiền."
      },
      {
       "p": "How much credit is expected?",
       "o": [
        "6 dollars",
        "12 dollars",
        "30 dollars",
        "72 dollars"
       ],
       "a": "12 dollars",
       "e": "Hai cốc hỏng nhân đơn giá 6 được 12 đô. Khay không thuộc yêu cầu."
      },
      {
       "p": "What should be retained temporarily?",
       "o": [
        "A cheque",
        "Packaging",
        "A receipt number",
        "A sample tray"
       ],
       "a": "Packaging",
       "e": "Keep the packaging until then nghĩa là giữ bao bì tới lúc tiền về thẻ."
      }
     ],
     "start": 85
    },
    {
     "part": 7,
     "body": "Fitness centre timetable\nMonday and Wednesday, 7 a.m. beginner rowing. Tuesday and Thursday, 7 a.m. advanced rowing. Saturday, 9 a.m. introductory swim.\nMessage from Eli\nI'm new to rowing and only free on Wednesdays and Saturdays. Could I try one lesson before joining?\nReply from Mia\nYes. Come ten minutes before the suitable rowing class to sign a waiver. Your trial is free. Ask for coach Pat in the equipment room.",
     "audio": "",
     "qs": [
      {
       "p": "What does Eli wish to learn?",
       "o": [
        "Swimming",
        "Running",
        "Rowing",
        "Cycling"
       ],
       "a": "Rowing",
       "e": "New to rowing nêu môn cần thử. Bơi có lịch nhưng không phải yêu cầu."
      },
      {
       "p": "Which day meets both requirements?",
       "o": [
        "Monday",
        "Thursday",
        "Wednesday",
        "Saturday"
       ],
       "a": "Wednesday",
       "e": "Người mới cần thứ Hai hoặc Tư. Giao với ngày rảnh Tư và Bảy chỉ còn thứ Tư."
      },
      {
       "p": "When should Eli arrive?",
       "o": [
        "7:10 a.m.",
        "8:50 a.m.",
        "9:00 a.m.",
        "6:50 a.m."
       ],
       "a": "6:50 a.m.",
       "e": "Lớp lúc 7 giờ, đến sớm mười phút để ký giấy nên là 6 giờ 50."
      },
      {
       "p": "What must Eli sign?",
       "o": [
        "A waiver",
        "A membership contract",
        "A receipt",
        "A timetable"
       ],
       "a": "A waiver",
       "e": "Sign a waiver là ký giấy miễn trừ trách nhiệm. Chưa phải đăng ký hội viên."
      },
      {
       "p": "Where can Pat be found?",
       "o": [
        "At the pool",
        "At reception",
        "In the car park",
        "In the equipment room"
       ],
       "a": "In the equipment room",
       "e": "Câu cuối thư trả lời chỉ phòng dụng cụ để gặp huấn luyện viên."
      }
     ],
     "start": 90
    },
    {
     "part": 7,
     "body": "Office directory\nFacilities, extension 21. Catering, extension 34. Technical support, extension 47. Reception, extension 10.\nMeeting request from Kim\nPlease reserve a room for 16 people on Tuesday afternoon. We need video conferencing and tea for everyone. Two guests will connect remotely in addition to the 16 attending in person.\nConfirmation from reception\nRoom Ash is reserved from 2 to 4. It seats 18 and has a video unit. Call the appropriate teams yourself for a connection test and refreshments. Report furniture problems to Facilities.",
     "audio": "",
     "qs": [
      {
       "p": "How many people will participate altogether?",
       "o": [
        "16",
        "20",
        "18",
        "14"
       ],
       "a": "18",
       "e": "16 người tại chỗ cộng hai người từ xa bằng 18. Sức chứa phòng trùng con số này nhưng không dùng để tính người dự."
      },
      {
       "p": "How many seats will be unused?",
       "o": [
        "0",
        "4",
        "16",
        "2"
       ],
       "a": "2",
       "e": "Phòng có 18 ghế và chỉ 16 người đến trực tiếp, còn hai ghế trống."
      },
      {
       "p": "Which extension should Kim call for a video test?",
       "o": [
        "47",
        "21",
        "34",
        "10"
       ],
       "a": "47",
       "e": "Connection test thuộc Technical support, tra danh bạ được số 47."
      },
      {
       "p": "Who should arrange tea with Catering?",
       "o": [
        "Reception",
        "Kim",
        "Facilities",
        "Remote guests"
       ],
       "a": "Kim",
       "e": "Yourself trong thư xác nhận yêu cầu chính người đặt phòng liên hệ đội phục vụ."
      },
      {
       "p": "How long is the reservation?",
       "o": [
        "Two hours",
        "Four hours",
        "One hour",
        "Three hours"
       ],
       "a": "Two hours",
       "e": "From 2 to 4 là khoảng hai tiếng buổi chiều, không phải bốn giờ."
      }
     ],
     "start": 95
    }
   ],
   "n": 100
  }
 ]
})
 examSlugs.push("ielts-26","toeic-25")
 tests.push({
 "name": "IELTS Academic · Đề độc lập 26",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 30,
   "blocks": [
    {
     "part": 1,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "Hello, I'm looking for a place on the evening pottery course. The name's Dale, D A L E.|We have two sites. The harbour studio is full but there's room at Forest Road. Could you come on Tuesday?|I work late then. Is there a Thursday class?|Yes, at seven. It lasts ninety minutes. Have you used a wheel before?|Once, but I'd rather start with tiles. I'm making a sign for my kitchen.|In that case join the beginners. The price is eighty pounds including clay. You pay another six for firing, no matter how many pieces you make.|Should I bring an apron?|We'll lend you one. Bring a towel, though. And please wear shoes that cover your toes.|Is there somewhere safe for my bicycle?|Yes, behind the bakery next door. There's a rack under the stairs. Collect the key from reception and bring it back after class.",
     "recording": "set-49-0",
     "qs": [
      {
       "p": "Family name",
       "e": "D A L E là phần đánh vần họ, cần viết liền thành Dale.",
       "a": "Dale",
       "o": []
      },
      {
       "p": "Available studio on ___ Road",
       "e": "Harbour hết chỗ. Sau but là cơ sở còn chỗ ở Forest Road, bỏ Road đã in sẵn.",
       "a": "Forest",
       "o": []
      },
      {
       "p": "Chosen evening",
       "e": "Thứ Ba trùng ca làm muộn nên khách hỏi và được xác nhận lớp thứ Năm.",
       "a": "Thursday",
       "o": []
      },
      {
       "p": "Lesson length in minutes",
       "e": "Ninety minutes là thời lượng. Seven chỉ giờ bắt đầu buổi tối.",
       "a": "90",
       "o": []
      },
      {
       "p": "Items the caller wants to make first",
       "e": "Rather start with cho biết muốn làm gạch trước, không phải tập dùng bàn xoay.",
       "a": "tiles",
       "o": []
      },
      {
       "p": "Room for the sign",
       "e": "A sign for my kitchen xác định nơi đặt biển, khác địa điểm học.",
       "a": "kitchen",
       "o": []
      },
      {
       "p": "Extra firing charge in pounds",
       "e": "Eighty gồm đất sét. Another six là phí nung riêng tính một lần cho cả mẻ.",
       "a": "6",
       "o": []
      },
      {
       "p": "Item to bring for drying hands",
       "e": "Bring a towel là yêu cầu mang khăn. Apron được cho mượn.",
       "a": "towel",
       "o": []
      },
      {
       "p": "Bicycle rack under the ___",
       "e": "Behind the bakery chỉ vị trí tổng quát. Sau under cần stairs vì giá ở dưới cầu thang.",
       "a": "stairs",
       "o": []
      },
      {
       "p": "Collect the key from ___",
       "e": "Collect from chỉ nơi nhận. Khách phải trả lại chìa sau buổi học.",
       "a": "reception",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "Choose ONE answer for each question.",
     "audio": "You're listening to our audio guide to Mill House. The building began as a grain store, despite the weaving equipment you see today. A family of weavers bought it when a new railway made riverside storage less profitable. Start in the basement, where a short film explains how the river powered the machines. The film runs continuously, so there's no need to queue. On the ground floor, look for a red thread woven into each sample. This was the family's way of identifying its cloth. On the first floor you can try weaving yourself. Please remove bracelets first as they can catch in the threads. Upstairs, the attic is currently closed to protect nesting birds. You can see live pictures of them on a screen by the library. Our shop sells scarves made here, but the blankets are supplied by a neighbouring village. Purchases support our apprentice fund. And do visit the garden before you leave. The flowers there once supplied the yellow dye used in our most expensive fabric.",
     "recording": "set-49-1",
     "qs": [
      {
       "p": "What was Mill House originally?",
       "e": "Began as chỉ công dụng ban đầu. Thiết bị dệt thuộc giai đoạn sau.",
       "a": "A grain store",
       "o": [
        "A weaving school",
        "A railway station",
        "A grain store"
       ]
      },
      {
       "p": "Why was the building sold to weavers?",
       "e": "Đường sắt làm giảm lợi nhuận của kho ven sông, không phải do sông cạn.",
       "a": "Storage became less profitable",
       "o": [
        "The river dried up",
        "Weavers built a railway",
        "Storage became less profitable"
       ]
      },
      {
       "p": "What does the basement film explain?",
       "e": "How the river powered the machines là cách dòng sông cung cấp động lực cho máy.",
       "a": "Water power",
       "o": [
        "Water power",
        "Cloth prices",
        "Family recipes"
       ]
      },
      {
       "p": "Why need visitors not queue?",
       "e": "Runs continuously nghĩa là chiếu liên tục nên có thể vào xem ngay.",
       "a": "The film plays continuously",
       "o": [
        "The film plays continuously",
        "Seats are reserved",
        "The film is online"
       ]
      },
      {
       "p": "What was the purpose of the red thread?",
       "e": "The family's way of identifying là dấu riêng để nhận ra sản phẩm.",
       "a": "Identifying the family's cloth",
       "o": [
        "Identifying the family's cloth",
        "Repairing damage",
        "Measuring length"
       ]
      },
      {
       "p": "Why remove bracelets?",
       "e": "Catch in the threads là mắc vào sợi khi dệt. Chim ở khu khác.",
       "a": "They may snag threads",
       "o": [
        "They may snag threads",
        "They reflect light",
        "They frighten birds"
       ]
      },
      {
       "p": "Why is the attic closed?",
       "e": "To protect nesting birds nêu mục đích bảo vệ chim đang làm tổ.",
       "a": "Birds are nesting",
       "o": [
        "Windows are broken",
        "A course is running",
        "Birds are nesting"
       ]
      },
      {
       "p": "Where can visitors view live images?",
       "e": "A screen by the library chỉ màn hình cạnh thư viện. Gác mái đóng cửa.",
       "a": "Near the library",
       "o": [
        "At the garden gate",
        "Near the library",
        "In the attic"
       ]
      },
      {
       "p": "Which goods come from outside Mill House?",
       "e": "But đối chiếu khăn dệt tại chỗ và chăn do làng bên cung cấp.",
       "a": "Blankets",
       "o": [
        "Scarves",
        "Red sample cloth",
        "Blankets"
       ]
      },
      {
       "p": "What was obtained from garden flowers?",
       "e": "Flowers supplied the yellow dye nghĩa là hoa cung cấp chất nhuộm vàng.",
       "a": "Yellow dye",
       "o": [
        "Food for birds",
        "Yellow dye",
        "Material for bracelets"
       ]
      }
     ],
     "start": 10
    },
    {
     "part": 3,
     "body": "Choose ONE answer for each question.",
     "audio": "Did you get enough responses to our survey on lecture recordings, Sam?|Far more than I expected, but nearly all from first years. The link went out through the welcome newsletter.|We should mention that limitation. Was missing class the main reason for watching?|Actually, most students went back to check the spelling of technical terms. They found the automatic captions unreliable.|I'd assumed they watched whole lectures at double speed.|Hardly anyone did. They jumped to a particular slide. Several asked for a searchable index.|Could we build one for the presentation?|Not in two days. Let's show a sketch instead. And we should remove the chart on commuting distance. Three people gave their answers in miles rather than kilometres.|I can convert those tonight.|Good. Then keep the chart, but move it to the appendix. I'll ask Dr Lin whether we can play a short clip from her lecture.|If she declines, we could record our own example. Let's rehearse in the library on Monday. The seminar rooms are all booked.",
     "recording": "set-49-2",
     "qs": [
      {
       "p": "Who provided most responses?",
       "e": "Nearly all from first years nêu nhóm chiếm đa số, không đại diện mọi khóa.",
       "a": "First-year students",
       "o": [
        "Lecturers",
        "Graduates",
        "First-year students"
       ]
      },
      {
       "p": "How was the survey circulated?",
       "e": "The link went out through cho biết kênh gửi là bản tin chào sinh viên.",
       "a": "A welcome newsletter",
       "o": [
        "A lecture slide",
        "A poster",
        "A welcome newsletter"
       ]
      },
      {
       "p": "What was the main reason for replaying lectures?",
       "e": "Actually sửa giả định nghỉ học bằng nhu cầu kiểm tra chính tả thuật ngữ.",
       "a": "Checking technical spelling",
       "o": [
        "Catching up after absence",
        "Practising delivery",
        "Checking technical spelling"
       ]
      },
      {
       "p": "What did students distrust?",
       "e": "Unreliable nghĩa là thiếu tin cậy, nói về phụ đề tự động.",
       "a": "Automatic captions",
       "o": [
        "Automatic captions",
        "Survey results",
        "Lecture slides"
       ]
      },
      {
       "p": "What was the typical viewing pattern?",
       "e": "Hardly anyone bác bỏ việc xem cả bài ở tốc độ gấp đôi. Jumped to chỉ chuyển thẳng.",
       "a": "Skipping to one slide",
       "o": [
        "Watching everything twice",
        "Playing a whole lecture faster",
        "Skipping to one slide"
       ]
      },
      {
       "p": "What did several students request?",
       "e": "Asked for chỉ đề nghị có mục lục tìm kiếm được. Bản phác là cách nhóm minh họa.",
       "a": "A searchable index",
       "o": [
        "A searchable index",
        "Shorter lectures",
        "New microphones"
       ]
      },
      {
       "p": "Why show a sketch?",
       "e": "Not in two days nghĩa là không đủ hai ngày để xây chức năng thật.",
       "a": "There is little time",
       "o": [
        "Software is banned",
        "Students dislike technology",
        "There is little time"
       ]
      },
      {
       "p": "What needs converting?",
       "e": "Miles và kilometres là hai đơn vị khoảng cách. Cần quy đổi trước khi so sánh.",
       "a": "Distances",
       "o": [
        "Distances",
        "Recording formats",
        "Times"
       ]
      },
      {
       "p": "Where will the chart finally go?",
       "e": "Then keep the chart đảo quyết định bỏ ban đầu, sau đó chỉ rõ appendix.",
       "a": "In the appendix",
       "o": [
        "In the appendix",
        "On the cover",
        "In the conclusion"
       ]
      },
      {
       "p": "What is the alternative if permission is refused?",
       "e": "If she declines là điều kiện cô từ chối. Nhóm sẽ tự ghi ví dụ thay vì dùng bài giảng.",
       "a": "Recording their own example",
       "o": [
        "Cancelling the talk",
        "Recording their own example",
        "Using a silent chart"
       ]
      }
     ],
     "start": 20
    },
    {
     "part": 4,
     "body": "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
     "audio": "The history of urban ice is also a history of insulation. Before mechanical refrigeration, merchants cut blocks from frozen lakes. The safest tool for checking thickness was a drill. Workers marked a grid on the surface using a horse-drawn plough. They separated the blocks with saws and floated them along a channel to the shore. In storage houses, thick layers of sawdust reduced melting. Builders raised the floor slightly to allow drainage, since water accelerated the loss of ice. Coastal merchants shipped ice to tropical ports as cargo. Early voyages failed partly because captains underestimated the importance of ventilation. At the destination, ice was initially sold mainly to hospitals. Later, as prices fell, street vendors delivered it by cart. A coloured card displayed in a household window indicated how much ice was required. Surviving account books show that demand rose particularly sharply during outbreaks of fever. By the time electric refrigerators became common, some ice companies had already switched to selling bottled water.",
     "recording": "set-49-3",
     "qs": [
      {
       "p": "Tool for testing ice thickness",
       "e": "Checking thickness gắn với drill. Saws dùng cắt khối sau khi kiểm tra.",
       "a": "drill",
       "o": []
      },
      {
       "p": "Pattern marked on the lake",
       "e": "A grid là lưới ô được kẻ trên mặt hồ, không phải dụng cụ kẻ.",
       "a": "grid",
       "o": []
      },
      {
       "p": "Tools used to separate blocks",
       "e": "Separated the blocks with saws dùng danh từ số nhiều. Cày chỉ kẻ ô.",
       "a": "saws",
       "o": []
      },
      {
       "p": "Route along which blocks floated",
       "e": "Floated along a channel mô tả đường băng trôi. Shore là đích đến.",
       "a": "channel",
       "o": []
      },
      {
       "p": "Insulating material in storage",
       "e": "Sawdust là mùn cưa. Reduced melting cho biết tác dụng cách nhiệt.",
       "a": "sawdust",
       "o": []
      },
      {
       "p": "Purpose of raising the floor",
       "e": "To allow drainage nêu mục đích thoát nước vì nước khiến băng tan nhanh.",
       "a": "drainage",
       "o": []
      },
      {
       "p": "Factor underestimated by captains",
       "e": "Underestimated the importance of ventilation nghĩa là đánh giá thấp sự thông gió.",
       "a": "ventilation",
       "o": []
      },
      {
       "p": "Main early customers overseas",
       "e": "Initially sold mainly to hospitals xác định khách hàng ban đầu ở cảng đến.",
       "a": "hospitals",
       "o": []
      },
      {
       "p": "Place where households displayed a card",
       "e": "In a household window là vị trí thẻ màu. Màu báo lượng đá cần mua.",
       "a": "window",
       "o": []
      },
      {
       "p": "Disease symptom linked to rising demand",
       "e": "During outbreaks of fever chỉ thời gian nhu cầu tăng mạnh trong các đợt sốt.",
       "a": "fever",
       "o": []
      }
     ],
     "start": 30
    }
   ],
   "n": 40
  },
  {
   "name": "Reading",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "body": "A LIBRARY OF COLOUR\nA. A visitor to the dye archive at Northbridge might expect to see jars of pigment. Instead, the walls are lined with shallow drawers containing small rectangles of wool. Each shows how a particular plant coloured a piece of cloth. The collection began when a carpet manufacturer closed in 1986. Its chief dyer, Lena Walsh, persuaded the owners to let her rescue the samples rather than burn them.\nB. Walsh took the drawers home but soon discovered that the wooden labels attached to the samples had a serious limitation. They gave the common name of the plant but rarely mentioned which part had been used. The leaves of one shrub, for instance, yielded a pale yellow, while its roots produced a deep red. A colour could therefore be difficult to reproduce even when the plant was readily available.\nC. A breakthrough came when a former colleague found a box of notebooks in his garage. These described daily work at the factory in considerable detail. Each entry began with a number that matched a mark on the underside of a label. For the first time, Walsh could link a sample to a recipe. A local college offered a room for the collection on condition that students could use it in their practical classes.\nD. Students soon noticed that attempts to follow the same recipe sometimes gave different results. The temperature of the water was carefully controlled, as was the weight of the wool. The difference turned out to be the containers. An iron pot could darken a colour that remained bright in a glass vessel. The students now photograph the equipment alongside the finished cloth.\nE. Today, visitors may examine photographs online. Access to the originals is limited because repeated exposure to light causes fading. For teaching, the college has made two copies of each sample. One remains in a drawer while the other hangs beside a window. Comparing the pair at the end of each term has become a popular introduction to the challenges of textile conservation.",
     "audio": "",
     "qs": [
      {
       "p": "The archive mainly displays pigment in jars.",
       "e": "A dùng Instead để chuyển từ kỳ vọng về lọ màu sang mẫu len thực tế.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Walsh saved samples when a company closed.",
       "e": "A nói cơ sở thảm đóng cửa và Walsh xin giữ các mẫu thay vì đốt.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The owners paid Walsh to take the collection home.",
       "e": "A chỉ nói họ cho phép mang đi. Không nhắc có hay không có thù lao.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The labels normally recorded the part of the plant used.",
       "e": "B có rarely mentioned nghĩa là hiếm ghi, đối lập với normally.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "One plant could provide two distinct colours.",
       "e": "B cho ví dụ cùng một cây có lá cho vàng nhạt và rễ cho đỏ đậm.",
       "a": "True",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The former colleague had written every notebook himself.",
       "e": "C cho biết người đồng nghiệp tìm thấy sổ trong gara nhưng không xác định tác giả.",
       "a": "Not Given",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "The college offered storage without any conditions.",
       "e": "On condition that yêu cầu cho sinh viên dùng mẫu khi thực hành, trái với vô điều kiện.",
       "a": "False",
       "o": [
        "True",
        "False",
        "Not Given"
       ]
      },
      {
       "p": "Plant names were on ___ labels. ONE WORD",
       "e": "B mô tả wooden labels. Điền tính từ nguyên văn trước labels, nghĩa là bằng gỗ.",
       "a": "wooden",
       "o": []
      },
      {
       "p": "Where were the notebooks discovered? ONE WORD",
       "e": "C nói in his garage, không phải tại trường hay xưởng cũ.",
       "a": "garage",
       "o": []
      },
      {
       "p": "What began each notebook entry? ONE WORD",
       "e": "C nêu số đầu mục khớp dấu dưới nhãn, giúp nối công thức với mẫu.",
       "a": "number",
       "o": []
      },
      {
       "p": "Which metal made some colours darker? ONE WORD",
       "e": "D đối chiếu nồi sắt làm sẫm màu với bình thủy tinh giữ độ sáng.",
       "a": "iron",
       "o": []
      },
      {
       "p": "What causes the originals to fade? ONE WORD",
       "e": "E ghi repeated exposure to light, nên giới hạn xem trực tiếp để tránh phai.",
       "a": "light",
       "o": []
      },
      {
       "p": "Where is the exposed copy hung? Beside a ___. ONE WORD",
       "e": "E phân biệt bản đối chứng cất trong ngăn kéo và bản treo cạnh cửa sổ.",
       "a": "window",
       "o": []
      }
     ],
     "start": 0
    },
    {
     "part": 2,
     "body": "WHEN FISH USE SOUND\nA. Water in a busy harbour may appear calm to someone standing on the quay. Below the surface the picture is different. A passing ship can mask the low sounds that certain fish produce when defending a nest. For biologist Arun Patel, the question was whether fish would simply call more loudly or change the timing of their calls.\nB. Patel initially placed microphones beside three nests in a shipping channel. The recordings contained an unexpected source of noise. Chains securing the microphones knocked against rocks as the tide turned. Replacing the chains with rope solved the problem but required divers to check the fittings after every storm.\nC. The first reliable recordings appeared to show a dramatic fall in calling when ships approached. A colleague pointed out that even a powerful microphone might fail to pick up calls beneath engine noise. The team therefore installed small cameras. The species under investigation opens its mouth in a distinctive way when producing a call, allowing the researchers to count calls even when they could not hear them.\nD. Video confirmed a reduction, though a smaller one than the sound recordings suggested. More interestingly, fish started calling rapidly in the brief intervals between vessels. Over a full hour, the total number of calls was similar to that recorded at a quieter site. What differed was their distribution across time.\nE. Counting calls tells us little about whether the message gets through. To investigate this, the team played recordings of a rival fish through an underwater speaker. Nest owners usually swam towards it. When several calls were packed closely together, however, the response was slower. The researchers suspect that the listener needs time to locate the source, but they have yet to test this explanation.\nF. Harbour managers have asked whether grouping ship departures would help. Patel is reluctant to advise them on the basis of a single species. A second team is repeating the work with fish that signal by rubbing their fins together. Cameras will again be needed, although they must now be positioned to capture movement from above rather than from the side.",
     "audio": "",
     "qs": [
      {
       "p": "Which paragraph reports an equipment change that created extra work?",
       "e": "B đổi xích sang dây để hết tiếng va nhưng phát sinh việc kiểm tra sau bão.",
       "a": "B",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph contrasts human impressions with underwater conditions?",
       "e": "A đối chiếu bề mặt yên với tiếng tàu che âm thanh dưới nước.",
       "a": "A",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph discusses a proposed change to ship schedules?",
       "e": "F nói quản lý cảng muốn gom các chuyến khởi hành, chưa phải biện pháp đã thực hiện.",
       "a": "F",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph describes using a visual sign to detect a sound-producing action?",
       "e": "C theo dõi động tác mở miệng đặc trưng để đếm cả tiếng bị động cơ át.",
       "a": "C",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph compares hourly totals at different locations?",
       "e": "D có over a full hour và quieter site, tổng gần nhau nhưng phân bố khác.",
       "a": "D",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "Which paragraph gives an untested reason for slower reactions?",
       "e": "E nêu giả thuyết cần thời gian định vị và nói rõ chưa kiểm chứng.",
       "a": "E",
       "o": [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F"
       ]
      },
      {
       "p": "What caused unwanted sounds in the initial setup?",
       "e": "B chỉ ra xích va đá lúc đổi thủy triều. Dây là biện pháp khắc phục.",
       "a": "Chains hitting rocks",
       "o": [
        "Divers talking",
        "Chains hitting rocks",
        "Fish striking glass",
        "Rope breaking"
       ]
      },
      {
       "p": "What concern led to installing cameras?",
       "e": "C nói micro có thể bỏ sót âm dưới tiếng động cơ. Camera dùng kiểm chứng số lần phát âm.",
       "a": "Calls might be hidden by engines",
       "o": [
        "Calls might be hidden by engines",
        "Ships might damage nests",
        "Fish might leave the harbour",
        "Water might be too cold"
       ]
      },
      {
       "p": "What did video reveal about the reduction?",
       "e": "D xác nhận giảm thật nhưng nhỏ hơn ước tính từ bản âm thanh, nên không chọn entirely imaginary.",
       "a": "It was less severe than first thought",
       "o": [
        "It occurred only at night",
        "It was entirely imaginary",
        "It lasted several days",
        "It was less severe than first thought"
       ]
      },
      {
       "p": "When did fish call rapidly?",
       "e": "Brief intervals between vessels là khoảng trống ngắn giữa tàu này với tàu khác.",
       "a": "Between passing vessels",
       "o": [
        "During storms",
        "Before sunrise",
        "Between passing vessels",
        "When divers arrived"
       ]
      },
      {
       "p": "Whose calls were played in the experiment?",
       "e": "E nói recordings of a rival fish. Mục tiêu là quan sát phản ứng của cá giữ tổ với đối thủ.",
       "a": "A rival's",
       "o": [
        "A rival's",
        "A predator's",
        "A diver's",
        "A juvenile's"
       ]
      },
      {
       "p": "Why is Patel cautious about giving advice?",
       "e": "F giới hạn suy rộng từ a single species, không nói nghiên cứu bị hủy.",
       "a": "Only one species has been studied",
       "o": [
        "All the cameras failed",
        "Managers refuse changes",
        "Only one species has been studied",
        "The harbour is closing"
       ]
      },
      {
       "p": "What body parts do the fish in the second study rub together? ONE WORD",
       "e": "F mô tả rubbing their fins together, khác với mở miệng ở nhóm ban đầu.",
       "a": "fins",
       "o": []
      }
     ],
     "start": 13
    },
    {
     "part": 3,
     "body": "AGAINST THE PERFECT REPLICA\nA. A museum recently offered visitors a choice between a damaged wooden bowl and a flawless digital reconstruction of it. In a survey, most preferred the reconstruction. A newspaper interpreted this as evidence that the original could safely be removed from display. I think that conclusion overlooks what visitors were actually asked. Choosing the clearer of two images is quite different from deciding which objects a museum ought to preserve.\nB. There are excellent reasons to make replicas. A child who holds a copy can discover how awkward it is to pour from a vessel with a narrow lip. A photograph conveys little of that difficulty. A replica can also travel to schools that could never afford the insurance required to borrow an original. These advantages deserve to be taken seriously even by those who, like me, prefer to see old objects in person.\nC. The trouble begins when the copy silently turns a possibility into a fact. Consider a bowl whose handle is missing. A designer might add a curved handle based on another bowl found nearby. A second designer might leave a gap because the marks could equally well have held a straight handle. Both choices involve judgement, yet only the gap is likely to prompt an ordinary visitor to ask what the evidence supports.\nD. Some curators propose putting all such decisions into a technical report. That would be useful for specialists but inadequate for a family spending three minutes at a case. I favour a simpler convention. Parts based on physical evidence could appear in one colour and speculative additions in another. The effect might be less elegant, but visitors would immediately see where interpretation begins.\nE. Even a copy accurate to a fraction of a millimetre may miss what makes a particular object historically interesting. A shallow groove inside the bowl might record years of use by a left-handed cook. Enlarging the groove on screen could help people notice it. Smoothing it away to show how the bowl looked when new would erase the very feature that allows us to imagine its working life.\nF. Museums need not choose between old material and new technology. They should place the two in conversation. Show the damaged bowl, offer more than one reconstruction where appropriate, and explain why the versions differ. A visitor who leaves uncertain about the shape of a handle but curious about how knowledge is built has gained something more durable than a tidy image.",
     "audio": "",
     "qs": [
      {
       "p": "The newspaper drew a justified conclusion from the survey.",
       "e": "A nói kết luận bỏ qua câu hỏi thực tế. Thích ảnh rõ không đồng nghĩa đồng ý cất hiện vật.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The survey involved equal numbers of children and adults.",
       "e": "A chỉ nêu most preferred, không cho biết tỷ lệ tuổi hay số người.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "Handling a copy can teach something a photograph cannot easily show.",
       "e": "B ví dụ khó rót nước từ miệng hẹp, điều ảnh khó truyền đạt.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The writer thinks replicas should never leave museums.",
       "e": "B xem đưa bản sao đến trường là lợi ích vì trường khó trả bảo hiểm đồ gốc.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The damaged bowl was found by a school pupil.",
       "e": "C nói có bát khác tìm thấy gần đó nhưng không cho biết ai tìm thấy bát hỏng.",
       "a": "Not Given",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "A technical report alone would meet the needs of most visiting families.",
       "e": "D đánh giá inadequate cho gia đình chỉ dừng ba phút, dù có ích với chuyên gia.",
       "a": "No",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "The author accepts some loss of elegance for greater clarity.",
       "e": "D chấp nhận less elegant để khách nhận ra phần nào dựa vào suy đoán.",
       "a": "Yes",
       "o": [
        "Yes",
        "No",
        "Not Given"
       ]
      },
      {
       "p": "What distinction matters in paragraph A?",
       "e": "A tách lựa chọn ảnh dễ nhìn khỏi quyết định bảo tồn hiện vật. Khảo sát chỉ đo vế đầu.",
       "a": "Visual preference versus preservation policy",
       "o": [
        "Price versus weight",
        "Adults versus children",
        "Visual preference versus preservation policy",
        "Old buildings versus new ones"
       ]
      },
      {
       "p": "What financial barrier can a replica remove for schools?",
       "e": "B nhắc insurance required to borrow an original, không nêu miễn phí vé.",
       "a": "Insurance costs",
       "o": [
        "Teacher salaries",
        "Transport taxes",
        "Entrance fees",
        "Insurance costs"
       ]
      },
      {
       "p": "Why describe two possible handles?",
       "e": "C cho hai cách giải thích cùng một dấu. Không cách nào được xác nhận chắc chắn.",
       "a": "To show how uncertain evidence can be interpreted",
       "o": [
        "To establish the correct shape",
        "To criticise ancient cooks",
        "To show how uncertain evidence can be interpreted",
        "To date the bowl precisely"
       ]
      },
      {
       "p": "What does the writer suggest using to show speculation?",
       "e": "D đề xuất hai màu để phân biệt phần có bằng chứng và phần giả định ngay trên hình.",
       "a": "A different colour",
       "o": [
        "A different colour",
        "A longer report",
        "A locked case",
        "A higher price"
       ]
      },
      {
       "p": "What could the groove reveal?",
       "e": "E liên hệ rãnh mòn với đầu bếp thuận tay trái. Might cho thấy chỉ là khả năng.",
       "a": "How a person used the bowl",
       "o": [
        "Where wood was purchased",
        "Who sold the replica",
        "When the museum opened",
        "How a person used the bowl"
       ]
      },
      {
       "p": "What would smoothing the surface remove?",
       "e": "E nói làm nhẵn xóa dấu tích giúp hình dung đời sống sử dụng của đồ vật.",
       "a": "Evidence of past use",
       "o": [
        "A digital label",
        "The entire handle",
        "Insurance requirements",
        "Evidence of past use"
       ]
      },
      {
       "p": "Which display would the writer favour?",
       "e": "F khuyên đặt bát hỏng cùng các phương án phục dựng và giải thích khác biệt, để người xem hiểu cách hình thành tri thức.",
       "a": "An original beside explained alternatives",
       "o": [
        "Only a polished copy",
        "An empty case with a report",
        "An original beside explained alternatives",
        "A single unlabelled reconstruction"
       ]
      }
     ],
     "start": 26
    }
   ],
   "n": 40
  },
  {
   "name": "Writing",
   "min": 60,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "The table shows the percentage of electricity generated from four sources in a region in 2000, 2010 and 2020. Summarise the main features and make comparisons where relevant. Write at least 150 words.",
       "e": "Nêu than giảm 32 điểm phần trăm, điện gió tăng 24 điểm và vượt than vào năm 2020. Khí đốt đứng đầu năm cuối dù giảm nhẹ sau 2010. Có thể cộng gió và thủy điện từ 16% lên 45%. Không suy ra sản lượng tuyệt đối từ tỷ lệ.",
       "o": [],
       "min": 150
      }
     ],
     "body": "Source|2000|2010|2020\nCoal|54%|41%|22%\nGas|30%|35%|33%\nWind|4%|12%|28%\nHydro|12%|12%|17%",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Some people argue that students should specialise in a small number of subjects from age 15. Others believe a broad education should continue until the end of secondary school. Discuss both views and give your opinion. Write at least 250 words.",
       "e": "Phân tích lợi ích đào sâu môn cần cho nghề và rủi ro chọn nghề quá sớm. Ví dụ học sinh muốn học kỹ thuật vẫn cần viết báo cáo rõ. Có thể ủng hộ môn cốt lõi kèm tự chọn chuyên sâu. Nêu quan điểm ở mở bài và nhất quán khi kết luận.",
       "o": [],
       "min": 250
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    }
   ],
   "n": 2
  },
  {
   "name": "Speaking",
   "min": 13,
   "blocks": [
    {
     "part": 1,
     "qs": [
      {
       "p": "Do you often use public gardens? What do you do there? Did you visit gardens as a child?",
       "e": "Nói tần suất, nêu hoạt động và kể một kỷ niệm bằng thì quá khứ. Ví dụ I used to feed the ducks with my grandfather.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 0
    },
    {
     "part": 2,
     "qs": [
      {
       "p": "Describe a useful object you borrowed. Say what it was, who lent it to you, why you needed it and how you returned it. Prepare for one minute and speak for one to two minutes.",
       "e": "Chọn sự việc có trình tự rõ, chẳng hạn mượn máy ảnh để chụp lễ tốt nghiệp rồi trả kèm ảnh in. Dùng borrow from khi mình mượn và lend to khi người khác cho mượn.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 1
    },
    {
     "part": 3,
     "qs": [
      {
       "p": "Why do some people dislike lending things? Should libraries lend equipment? How could communities encourage sharing without creating disputes?",
       "e": "Phân tích rủi ro hư hỏng, chi phí và niềm tin. Lấy ví dụ thư viện cho mượn máy khoan, cân nhắc tiền cọc với khả năng tiếp cận và quy trình ghi nhận tình trạng khi nhận trả.",
       "o": []
      }
     ],
     "body": "",
     "audio": "",
     "start": 2
    }
   ],
   "n": 3
  }
 ]
},{
 "name": "TOEIC L&R · Đề độc lập 25",
 "independent": true,
 "sections": [
  {
   "name": "Listening",
   "min": 45,
   "blocks": [
    {
     "part": 1,
     "body": "",
     "audio": "A. Windows are being washed.|B. Workers are climbing a ladder.|C. A truck is unloading bricks.|D. A crane extends across the sky.",
     "recording": "set-50-0",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Windows are being washed.",
        "Workers are climbing a ladder.",
        "A truck is unloading bricks.",
        "A crane extends across the sky."
       ],
       "a": "A crane extends across the sky.",
       "e": "Thanh ngang của cần cẩu nổi trên nền trời. Các hoạt động vệ sinh, leo thang và dỡ hàng đều không nhìn thấy."
      }
     ],
     "hidden": true,
     "start": 0,
     "scene": "photos/paper25-0.jpg",
     "credit": "https://images.pexels.com/photos/18014407/pexels-photo-18014407.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. Blades are arranged around a central hub.|B. A mechanic is replacing a wheel.|C. Some passengers are waving.|D. An engine is being lifted.",
     "recording": "set-50-1",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "Blades are arranged around a central hub.",
        "A mechanic is replacing a wheel.",
        "Some passengers are waving.",
        "An engine is being lifted."
       ],
       "a": "Blades are arranged around a central hub.",
       "e": "Các cánh động cơ tỏa quanh tâm. Không có người hay thiết bị nâng để chọn các câu mô tả hành động."
      }
     ],
     "hidden": true,
     "start": 1,
     "scene": "photos/paper25-1.jpg",
     "credit": "https://images.pexels.com/photos/19716542/pexels-photo-19716542.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A document is being signed.|B. A printer is being repaired.|C. Someone is holding a blank sheet.|D. A desk is covered with tools.",
     "recording": "set-50-2",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A document is being signed.",
        "A printer is being repaired.",
        "Someone is holding a blank sheet.",
        "A desk is covered with tools."
       ],
       "a": "Someone is holding a blank sheet.",
       "e": "Tờ giấy được cầm lên và chưa có chữ. Không thấy bút đang ký hay dụng cụ sửa máy."
      }
     ],
     "hidden": true,
     "start": 2,
     "scene": "photos/paper25-2.jpg",
     "credit": "https://images.pexels.com/photos/4792290/pexels-photo-4792290.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. The sky is cloudless.|B. Lightning is visible beneath the clouds.|C. People are opening umbrellas.|D. A roof is being repaired.",
     "recording": "set-50-3",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "The sky is cloudless.",
        "Lightning is visible beneath the clouds.",
        "People are opening umbrellas.",
        "A roof is being repaired."
       ],
       "a": "Lightning is visible beneath the clouds.",
       "e": "Vệt sáng trên nền mây tối là chớp. Cloudless trái với ảnh còn hai hoạt động không xuất hiện."
      }
     ],
     "hidden": true,
     "start": 3,
     "scene": "photos/paper25-3.jpg",
     "credit": "https://images.pexels.com/photos/16216522/pexels-photo-16216522.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A sailor is steering a ship.|B. A diver is entering the water.|C. A boat is tied to a pier.|D. A model submarine has round windows.",
     "recording": "set-50-4",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A sailor is steering a ship.",
        "A diver is entering the water.",
        "A boat is tied to a pier.",
        "A model submarine has round windows."
       ],
       "a": "A model submarine has round windows.",
       "e": "Vật mô phỏng tàu ngầm có ô cửa tròn. Không suy diễn hoạt động của thủy thủ hay thợ lặn từ hình đồ chơi."
      }
     ],
     "hidden": true,
     "start": 4,
     "scene": "photos/paper25-4.jpg",
     "credit": "https://images.pexels.com/photos/6219092/pexels-photo-6219092.jpeg"
    },
    {
     "part": 1,
     "body": "",
     "audio": "A. A net has been spread out.|B. Tools are lying on a shelf.|C. A worker is carrying a box.|D. Several balls hang from a frame.",
     "recording": "set-50-5",
     "qs": [
      {
       "p": "Choose the best description.",
       "o": [
        "A net has been spread out.",
        "Tools are lying on a shelf.",
        "A worker is carrying a box.",
        "Several balls hang from a frame."
       ],
       "a": "Several balls hang from a frame.",
       "e": "Hang from mô tả các quả cầu treo bên dưới khung. Không có kệ hay người di chuyển đồ."
      }
     ],
     "hidden": true,
     "start": 5,
     "scene": "photos/paper25-5.jpg",
     "credit": "https://images.pexels.com/photos/9785610/pexels-photo-9785610.jpeg"
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who arranged the factory tour?|A. At the factory.|B. A guided tour.|C. Our safety officer.",
     "recording": "set-50-6",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "At the factory.",
        "A guided tour.",
        "Our safety officer."
       ],
       "a": "Our safety officer.",
       "e": "Who hỏi người chịu trách nhiệm. Factory và tour chỉ lặp từ khóa."
      }
     ],
     "hidden": true,
     "start": 6
    },
    {
     "part": 2,
     "body": "",
     "audio": "How soon can the sealant be painted over?|A. Give it an hour.|B. White paint.|C. By the painter.",
     "recording": "set-50-7",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Give it an hour.",
        "White paint.",
        "By the painter."
       ],
       "a": "Give it an hour.",
       "e": "How soon cần thời gian chờ. Màu và người sơn không nói lúc keo khô."
      }
     ],
     "hidden": true,
     "start": 7
    },
    {
     "part": 2,
     "body": "",
     "audio": "Where do I submit a mileage claim?|A. Through the staff portal.|B. Nearly fifty miles.|C. My own car.",
     "recording": "set-50-8",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Through the staff portal.",
        "Nearly fifty miles.",
        "My own car."
       ],
       "a": "Through the staff portal.",
       "e": "Where có thể hỏi địa chỉ trực tuyến. Fifty miles là quãng đường chứ không phải nơi nộp."
      }
     ],
     "hidden": true,
     "start": 8
    },
    {
     "part": 2,
     "body": "",
     "audio": "Is the gallery open on Mondays?|A. Only during the summer.|B. Modern paintings.|C. The opening speech.",
     "recording": "set-50-9",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Only during the summer.",
        "Modern paintings.",
        "The opening speech."
       ],
       "a": "Only during the summer.",
       "e": "Only during giới hạn các thứ Hai có mở cửa. Opening speech không chỉ giờ làm."
      }
     ],
     "hidden": true,
     "start": 9
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why is the lobby so crowded?|A. A wide entrance.|B. On the ground floor.|C. Two flights were cancelled.",
     "recording": "set-50-10",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A wide entrance.",
        "On the ground floor.",
        "Two flights were cancelled."
       ],
       "a": "Two flights were cancelled.",
       "e": "Hủy chuyến khiến nhiều hành khách phải chờ. Câu hỏi cần nguyên nhân chứ không phải vị trí."
      }
     ],
     "hidden": true,
     "start": 10
    },
    {
     "part": 2,
     "body": "",
     "audio": "Should I bring my laptop or use yours?|A. I usually walk.|B. Mine is being repaired.|C. About two pounds.",
     "recording": "set-50-11",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I usually walk.",
        "Mine is being repaired.",
        "About two pounds."
       ],
       "a": "Mine is being repaired.",
       "e": "Máy người kia đang sửa ngầm yêu cầu tự mang máy. Khối lượng không giúp chọn."
      }
     ],
     "hidden": true,
     "start": 11
    },
    {
     "part": 2,
     "body": "",
     "audio": "Did anyone water the seedlings?|A. I did before lunch.|B. A bottle of water.|C. Some seeds.",
     "recording": "set-50-12",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I did before lunch.",
        "A bottle of water.",
        "Some seeds."
       ],
       "a": "I did before lunch.",
       "e": "Did thay cho watered the seedlings để xác nhận hành động. Hai danh từ còn lại chỉ gợi âm."
      }
     ],
     "hidden": true,
     "start": 12
    },
    {
     "part": 2,
     "body": "",
     "audio": "What caused the delay at customs?|A. An unsigned form.|B. For three days.|C. A regular customer.",
     "recording": "set-50-13",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "An unsigned form.",
        "For three days.",
        "A regular customer."
       ],
       "a": "An unsigned form.",
       "e": "Thiếu chữ ký là nguyên nhân. Customs là hải quan, khác customer."
      }
     ],
     "hidden": true,
     "start": 13
    },
    {
     "part": 2,
     "body": "",
     "audio": "Could you lower the blinds a little?|A. Sure, is the sun in your eyes?|B. The lower price.|C. It's a little late.",
     "recording": "set-50-14",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Sure, is the sun in your eyes?",
        "The lower price.",
        "It's a little late."
       ],
       "a": "Sure, is the sun in your eyes?",
       "e": "Sure nhận lời và nắng chói liên quan tới rèm. Lower ở đây là động từ hạ xuống."
      }
     ],
     "hidden": true,
     "start": 14
    },
    {
     "part": 2,
     "body": "",
     "audio": "When was this extinguisher last checked?|A. Near the stairs.|B. Check it again.|C. The sticker says April.",
     "recording": "set-50-15",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Near the stairs.",
        "Check it again.",
        "The sticker says April."
       ],
       "a": "The sticker says April.",
       "e": "When cần mốc thời gian trên nhãn. Check it again là yêu cầu mới."
      }
     ],
     "hidden": true,
     "start": 15
    },
    {
     "part": 2,
     "body": "",
     "audio": "Which route avoids the toll bridge?|A. Take the river road.|B. Three dollars.|C. I paid by card.",
     "recording": "set-50-16",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Take the river road.",
        "Three dollars.",
        "I paid by card."
       ],
       "a": "Take the river road.",
       "e": "Route hỏi đường thay thế. Giá và cách trả tiền không hướng dẫn tránh cầu."
      }
     ],
     "hidden": true,
     "start": 16
    },
    {
     "part": 2,
     "body": "",
     "audio": "Don't we need a permit to film here?|A. A short film.|B. Here you go again.|C. The producer got one yesterday.",
     "recording": "set-50-17",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "A short film.",
        "Here you go again.",
        "The producer got one yesterday."
       ],
       "a": "The producer got one yesterday.",
       "e": "One thay permit và got xác nhận đã có giấy. Không hỏi thể loại phim."
      }
     ],
     "hidden": true,
     "start": 17
    },
    {
     "part": 2,
     "body": "",
     "audio": "How many rooms face the sea?|A. I see it.|B. At sea level.|C. All except the two at the back.",
     "recording": "set-50-18",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I see it.",
        "At sea level.",
        "All except the two at the back."
       ],
       "a": "All except the two at the back.",
       "e": "All except nêu số lượng qua ngoại lệ. See đồng âm sea là bẫy."
      }
     ],
     "hidden": true,
     "start": 18
    },
    {
     "part": 2,
     "body": "",
     "audio": "Let's postpone the outdoor rehearsal.|A. At the post office.|B. Two actors.|C. The forecast does look terrible.",
     "recording": "set-50-19",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "At the post office.",
        "Two actors.",
        "The forecast does look terrible."
       ],
       "a": "The forecast does look terrible.",
       "e": "Does nhấn mạnh sự đồng tình vì thời tiết xấu. Post office chỉ gần âm postpone."
      }
     ],
     "hidden": true,
     "start": 19
    },
    {
     "part": 2,
     "body": "",
     "audio": "Who should receive the original invoice?|A. Send it to payroll.|B. An original design.|C. It costs extra.",
     "recording": "set-50-20",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Send it to payroll.",
        "An original design.",
        "It costs extra."
       ],
       "a": "Send it to payroll.",
       "e": "Payroll chỉ bộ phận tiếp nhận. Original ở đây là bản gốc, không phải sáng tạo."
      }
     ],
     "hidden": true,
     "start": 20
    },
    {
     "part": 2,
     "body": "",
     "audio": "Would you like a seat by the aisle?|A. Yes, I get up frequently.|B. A desert island.|C. Next week.",
     "recording": "set-50-21",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Yes, I get up frequently.",
        "A desert island.",
        "Next week."
       ],
       "a": "Yes, I get up frequently.",
       "e": "Thường đứng lên nên thích lối đi. Island gần âm nhưng không liên quan ghế."
      }
     ],
     "hidden": true,
     "start": 21
    },
    {
     "part": 2,
     "body": "",
     "audio": "How was the networking dinner?|A. At seven sharp.|B. By subway.|C. I met two potential clients.",
     "recording": "set-50-22",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "At seven sharp.",
        "By subway.",
        "I met two potential clients."
       ],
       "a": "I met two potential clients.",
       "e": "How was hỏi trải nghiệm và kết quả, không hỏi giờ hay phương tiện."
      }
     ],
     "hidden": true,
     "start": 22
    },
    {
     "part": 2,
     "body": "",
     "audio": "Why are those cartons upside down?|A. We're checking the labels underneath.|B. Down the street.|C. A dozen cartons.",
     "recording": "set-50-23",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "We're checking the labels underneath.",
        "Down the street.",
        "A dozen cartons."
       ],
       "a": "We're checking the labels underneath.",
       "e": "Underneath chỉ nhãn ở đáy nên phải lật. Down the street là chỉ đường."
      }
     ],
     "hidden": true,
     "start": 23
    },
    {
     "part": 2,
     "body": "",
     "audio": "Has the rent gone up again?|A. I went upstairs.|B. Not according to my lease.|C. A rented bicycle.",
     "recording": "set-50-24",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I went upstairs.",
        "Not according to my lease.",
        "A rented bicycle."
       ],
       "a": "Not according to my lease.",
       "e": "Lease là căn cứ phủ nhận tăng giá. Gone up mang nghĩa tăng chứ không lên tầng."
      }
     ],
     "hidden": true,
     "start": 24
    },
    {
     "part": 2,
     "body": "",
     "audio": "What time should the band arrive?|A. An hour before the doors open.|B. A brass band.|C. At the main entrance.",
     "recording": "set-50-25",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "An hour before the doors open.",
        "A brass band.",
        "At the main entrance."
       ],
       "a": "An hour before the doors open.",
       "e": "Before xác định mốc tương đối. Main entrance là địa điểm, không phải thời gian."
      }
     ],
     "hidden": true,
     "start": 25
    },
    {
     "part": 2,
     "body": "",
     "audio": "Can we still register for the race?|A. There's a waiting list now.|B. A fast runner.|C. At the cash register.",
     "recording": "set-50-26",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "There's a waiting list now.",
        "A fast runner.",
        "At the cash register."
       ],
       "a": "There's a waiting list now.",
       "e": "Waiting list hàm ý hết chỗ trực tiếp. Cash register dùng register với nghĩa khác."
      }
     ],
     "hidden": true,
     "start": 26
    },
    {
     "part": 2,
     "body": "",
     "audio": "How do I attach this nameplate?|A. My full name.|B. Peel off the backing.|C. A dinner plate.",
     "recording": "set-50-27",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "My full name.",
        "Peel off the backing.",
        "A dinner plate."
       ],
       "a": "Peel off the backing.",
       "e": "How yêu cầu thao tác. Peel off làm lộ phần keo, plate không phải đĩa ăn."
      }
     ],
     "hidden": true,
     "start": 27
    },
    {
     "part": 2,
     "body": "",
     "audio": "Is the technician coming today or tomorrow?|A. Two new machines.|B. She's already downstairs.|C. A technical manual.",
     "recording": "set-50-28",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "Two new machines.",
        "She's already downstairs.",
        "A technical manual."
       ],
       "a": "She's already downstairs.",
       "e": "Already cho biết đã đến hôm nay. Không cần lặp một trong hai mốc."
      }
     ],
     "hidden": true,
     "start": 28
    },
    {
     "part": 2,
     "body": "",
     "audio": "Whose turn is it to lock up?|A. I believe it's mine.|B. Turn right.|C. The spare lock.",
     "recording": "set-50-29",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "I believe it's mine.",
        "Turn right.",
        "The spare lock."
       ],
       "a": "I believe it's mine.",
       "e": "Mine thay my turn. Turn right là rẽ, khác với lượt làm việc."
      }
     ],
     "hidden": true,
     "start": 29
    },
    {
     "part": 2,
     "body": "",
     "audio": "Didn't the venue include parking in the price?|A. It's a park.|B. Only for overnight guests.|C. A venue downtown.",
     "recording": "set-50-30",
     "qs": [
      {
       "p": "Choose the best response.",
       "o": [
        "It's a park.",
        "Only for overnight guests.",
        "A venue downtown."
       ],
       "a": "Only for overnight guests.",
       "e": "Only for nêu điều kiện được miễn phí. Park và venue chỉ lặp âm."
      }
     ],
     "hidden": true,
     "start": 30
    },
    {
     "part": 3,
     "body": "",
     "audio": "Your coat is ready, but the matching belt wasn't in the bag when you dropped it off.|I left it at home. Did the coffee stain come out?|Yes, though we had to clean the sleeve twice.",
     "recording": "set-50-31",
     "qs": [
      {
       "p": "Where are they?",
       "o": [
        "A cafe",
        "A bank",
        "A cleaner's",
        "A gym"
       ],
       "a": "A cleaner's",
       "e": "Drop off a coat và clean a stain cho thấy đây là tiệm giặt. Cà phê gây vết bẩn."
      },
      {
       "p": "What was left at home?",
       "o": [
        "A bag",
        "A coat",
        "A cup",
        "A belt"
       ],
       "a": "A belt",
       "e": "It trong lời khách thay matching belt, món không có trong túi."
      },
      {
       "p": "What needed extra work?",
       "o": [
        "A pocket",
        "A sleeve",
        "A collar",
        "A button"
       ],
       "a": "A sleeve",
       "e": "Twice cho biết tay áo phải làm sạch hai lần mới hết vết."
      }
     ],
     "start": 31
    },
    {
     "part": 3,
     "body": "",
     "audio": "The lift in block D stops a few inches below the floor.|That's dangerous. I'll disconnect it now. Can you put notices by each landing?|Yes, and I'll contact the residents who use wheelchairs.",
     "recording": "set-50-32",
     "qs": [
      {
       "p": "What is faulty?",
       "o": [
        "A wheelchair",
        "A doorbell",
        "A light",
        "A lift"
       ],
       "a": "A lift",
       "e": "Stops below the floor mô tả cabin thang máy dừng lệch tầng."
      },
      {
       "p": "What will the second speaker do immediately?",
       "o": [
        "Call a tenant",
        "Measure a door",
        "Cut the power",
        "Print a map"
       ],
       "a": "Cut the power",
       "e": "Disconnect it now nghĩa là ngắt nguồn ngay để tránh nguy hiểm."
      },
      {
       "p": "Who will be contacted specifically?",
       "o": [
        "Wheelchair users",
        "All visitors",
        "Shop owners",
        "Delivery drivers"
       ],
       "a": "Wheelchair users",
       "e": "Residents who use wheelchairs là nhóm cần báo riêng ngoài thông báo chung."
      }
     ],
     "start": 34
    },
    {
     "part": 3,
     "body": "",
     "audio": "I bought this roast online, but the beans arrived ground.|Let me check. You selected whole beans, so we'll ship another bag today.|Can I keep this one for the office?|Of course.",
     "recording": "set-50-33",
     "qs": [
      {
       "p": "What did the buyer order?",
       "o": [
        "Ground coffee",
        "A grinder",
        "Whole coffee beans",
        "Office chairs"
       ],
       "a": "Whole coffee beans",
       "e": "Selected whole beans chỉ đơn gốc. Ground là hàng giao nhầm."
      },
      {
       "p": "What does the seller promise?",
       "o": [
        "A refund",
        "A replacement",
        "A repair",
        "A coupon"
       ],
       "a": "A replacement",
       "e": "Ship another bag là gửi túi đúng loại, không nói hoàn tiền."
      },
      {
       "p": "Where might the first bag be used?",
       "o": [
        "At work",
        "At a hotel",
        "On a train",
        "At a festival"
       ],
       "a": "At work",
       "e": "Keep this one for the office cho biết giữ túi cà phê xay dùng tại chỗ làm."
      }
     ],
     "start": 37
    },
    {
     "part": 3,
     "body": "",
     "audio": "Are we still photographing the houses from the drone this afternoon?|Wind speeds exceed the safety limit. Take indoor pictures first.|Right. I'll ask the agent to unlock the properties.",
     "recording": "set-50-34",
     "qs": [
      {
       "p": "What was planned?",
       "o": [
        "Aerial photography",
        "House painting",
        "A flight lesson",
        "Window repair"
       ],
       "a": "Aerial photography",
       "e": "From the drone chỉ chụp ảnh từ trên cao, không phải học lái."
      },
      {
       "p": "Why change plans?",
       "o": [
        "Locked cameras",
        "Excessive wind",
        "Low batteries",
        "A missing client"
       ],
       "a": "Excessive wind",
       "e": "Exceed the safety limit là tốc độ gió vượt ngưỡng an toàn."
      },
      {
       "p": "What will the first speaker request?",
       "o": [
        "A weather report",
        "More equipment",
        "Access to buildings",
        "A flight permit"
       ],
       "a": "Access to buildings",
       "e": "Ask the agent to unlock nghĩa là nhờ mở nhà để vào chụp nội thất."
      }
     ],
     "start": 40
    },
    {
     "part": 3,
     "body": "",
     "audio": "The city wants a quote for benches made from recycled plastic.|We can supply the seats, but the steel legs come from abroad.|Then check the exchange rate before you calculate the total.",
     "recording": "set-50-35",
     "qs": [
      {
       "p": "Who wants a quote?",
       "o": [
        "A city authority",
        "A steel mill",
        "A foreign bank",
        "A recycling plant"
       ],
       "a": "A city authority",
       "e": "The city chỉ phía chính quyền cần báo giá mua ghế."
      },
      {
       "p": "Which parts are imported?",
       "o": [
        "Seats",
        "Back cushions",
        "Legs",
        "Signs"
       ],
       "a": "Legs",
       "e": "Come from abroad nghĩa là nhập khẩu, nói về chân thép."
      },
      {
       "p": "What must be checked?",
       "o": [
        "Seat height",
        "Tax forms",
        "Currency rates",
        "Delivery addresses"
       ],
       "a": "Currency rates",
       "e": "Exchange rate ảnh hưởng chi phí hàng nhập nên phải xem trước khi tính tổng."
      }
     ],
     "start": 43
    },
    {
     "part": 3,
     "body": "",
     "audio": "I'm here to pick up my new glasses.|Please try them on and read the smallest line on this chart.|The letters look clear, but the frame pinches my nose.|I can adjust that in a minute.",
     "recording": "set-50-36",
     "qs": [
      {
       "p": "Where is this conversation?",
       "o": [
        "A print shop",
        "A library",
        "A salon",
        "An optical shop"
       ],
       "a": "An optical shop",
       "e": "Kính mới và bảng thử thị lực là dấu hiệu của tiệm kính."
      },
      {
       "p": "What bothers the customer?",
       "o": [
        "The print quality",
        "The colour",
        "The cost",
        "The fit"
       ],
       "a": "The fit",
       "e": "But chuyển từ nhìn rõ sang gọng kẹp mũi. Vấn đề nằm ở độ vừa."
      },
      {
       "p": "What is offered?",
       "o": [
        "A frame adjustment",
        "A new chart",
        "A refund",
        "A second exam"
       ],
       "a": "A frame adjustment",
       "e": "Adjust that chỉ chỉnh gọng vừa nhắc, không thay kính."
      }
     ],
     "start": 46
    },
    {
     "part": 3,
     "body": "",
     "audio": "The editor needs a photo for the story about the marathon.|I've got a great shot of the winner, but a sponsor's banner covers her name.|Use the picture from the medal ceremony instead.",
     "recording": "set-50-37",
     "qs": [
      {
       "p": "What is being prepared?",
       "o": [
        "A sponsor contract",
        "A road map",
        "A sports article",
        "A race permit"
       ],
       "a": "A sports article",
       "e": "Editor và story about the marathon xác định bài báo thể thao."
      },
      {
       "p": "What obscures a name?",
       "o": [
        "A medal",
        "A banner",
        "A hat",
        "A shadow"
       ],
       "a": "A banner",
       "e": "Covers tương ứng obscures, chủ ngữ là băng rôn nhà tài trợ."
      },
      {
       "p": "Which photo is recommended?",
       "o": [
        "The start line",
        "A training session",
        "The audience",
        "An award presentation"
       ],
       "a": "An award presentation",
       "e": "Medal ceremony là lễ trao giải. Instead báo đổi ảnh."
      }
     ],
     "start": 49
    },
    {
     "part": 3,
     "body": "",
     "audio": "Our guests want to taste regional dishes, but one is allergic to shellfish.|The market tour includes a seafood lunch. What about the farm visit?|Good idea. I'll ask the farmer for a list of ingredients anyway.",
     "recording": "set-50-38",
     "qs": [
      {
       "p": "What concern is raised?",
       "o": [
        "A late bus",
        "A high fee",
        "A closed road",
        "A food allergy"
       ],
       "a": "A food allergy",
       "e": "Allergic to shellfish là dị ứng thực phẩm, không phải sở thích đơn thuần."
      },
      {
       "p": "Which outing is proposed as an alternative?",
       "o": [
        "A farm visit",
        "A fishing trip",
        "A market tour",
        "A city walk"
       ],
       "a": "A farm visit",
       "e": "What about giới thiệu chuyến tới trại thay tour chợ có hải sản."
      },
      {
       "p": "What information will be requested?",
       "o": [
        "Bus times",
        "Ticket prices",
        "Ingredients",
        "Room sizes"
       ],
       "a": "Ingredients",
       "e": "Anyway cho thấy vẫn kiểm tra thành phần để bảo đảm món ăn phù hợp."
      }
     ],
     "start": 52
    },
    {
     "part": 3,
     "body": "",
     "audio": "The scanner put all thirty contracts into a single file.|Use the split function under Tools. It can separate pages automatically.|Great. Then I can send each tenant just their own copy.",
     "recording": "set-50-39",
     "qs": [
      {
       "p": "What is the difficulty?",
       "o": [
        "Pages are blank",
        "Documents are combined",
        "A file is lost",
        "Ink has run out"
       ],
       "a": "Documents are combined",
       "e": "Single file là một tệp chung, bất tiện khi phải gửi riêng."
      },
      {
       "p": "What feature is suggested?",
       "o": [
        "Colour printing",
        "Automatic splitting",
        "Password recovery",
        "Cloud storage"
       ],
       "a": "Automatic splitting",
       "e": "Split nghĩa là tách trang. Tools là menu chứa chức năng."
      },
      {
       "p": "Who will receive copies?",
       "o": [
        "Designers",
        "Tenants",
        "Mechanics",
        "Journalists"
       ],
       "a": "Tenants",
       "e": "Each tenant chỉ từng người thuê, mỗi người nhận đúng hợp đồng của mình."
      }
     ],
     "start": 55
    },
    {
     "part": 3,
     "body": "",
     "audio": "The coffee machine downstairs returned my coins but didn't dispense anything.|It's out of milk. Black coffee should still work.|I'll go to the cafe. I really wanted a latte.",
     "recording": "set-50-40",
     "qs": [
      {
       "p": "What happened to the coins?",
       "o": [
        "They were lost",
        "They were returned",
        "They got stuck",
        "They were exchanged"
       ],
       "a": "They were returned",
       "e": "Returned my coins xác nhận máy trả lại tiền, không nuốt tiền."
      },
      {
       "p": "What needs refilling?",
       "o": [
        "Water",
        "Sugar",
        "Beans",
        "Milk"
       ],
       "a": "Milk",
       "e": "Out of milk là hết sữa nên cà phê đen vẫn có thể làm được."
      },
      {
       "p": "Why go elsewhere?",
       "o": [
        "To get a latte",
        "To change money",
        "To meet a manager",
        "To buy a machine"
       ],
       "a": "To get a latte",
       "e": "Wanted a latte giải thích vì sao không chọn cà phê đen thay thế."
      }
     ],
     "start": 58
    },
    {
     "part": 3,
     "body": "",
     "audio": "Did the shipment of lamps clear customs?|Yes, but the truck can't enter this street until the parade finishes.|I'll warn the installation team. They can start assembling the tables while they wait.",
     "recording": "set-50-41",
     "qs": [
      {
       "p": "What is being delivered?",
       "o": [
        "Lamps",
        "Tables",
        "Flags",
        "Uniforms"
       ],
       "a": "Lamps",
       "e": "Shipment of lamps chỉ lô hàng. Bàn đã có để lắp trước."
      },
      {
       "p": "What prevents access?",
       "o": [
        "Customs paperwork",
        "A storm",
        "A parade",
        "A broken truck"
       ],
       "a": "A parade",
       "e": "Yes xác nhận thông quan xong. Diễu hành mới đang chặn đường."
      },
      {
       "p": "What can the team do meanwhile?",
       "o": [
        "Direct traffic",
        "Unload lamps",
        "Assemble furniture",
        "Inspect documents"
       ],
       "a": "Assemble furniture",
       "e": "Assembling the tables chính là lắp đồ nội thất khi xe chưa tới."
      }
     ],
     "start": 61
    },
    {
     "part": 3,
     "body": "",
     "audio": "You reserved a single kayak for two hours, correct?|Actually, my sister decided to join me. Is a tandem available?|Yes, but only for an hour. Another group needs it at noon.|We'll take it.",
     "recording": "set-50-42",
     "qs": [
      {
       "p": "Why change the reservation?",
       "o": [
        "The price dropped",
        "The weather changed",
        "The river closed",
        "Another person is joining"
       ],
       "a": "Another person is joining",
       "e": "My sister decided to join me giải thích chuyển từ một sang hai người."
      },
      {
       "p": "What is the final rental period?",
       "o": [
        "Two hours",
        "Half a day",
        "Three hours",
        "One hour"
       ],
       "a": "One hour",
       "e": "Only for an hour là điều kiện mới được chấp nhận. Hai giờ là đặt ban đầu."
      },
      {
       "p": "When is the next booking?",
       "o": [
        "At nine",
        "At two",
        "At sunset",
        "At noon"
       ],
       "a": "At noon",
       "e": "Another group needs it at noon nên phải trả trước lượt giữa trưa."
      }
     ],
     "start": 64
    },
    {
     "part": 3,
     "body": "",
     "audio": "Our charity run raised enough to buy four laptops.|The supplier has offered us a fifth for free if we collect them ourselves.|I'll borrow the school van and pick them up tomorrow.",
     "recording": "set-50-43",
     "qs": [
      {
       "p": "How was money raised?",
       "o": [
        "Through an auction",
        "By selling books",
        "Through a run",
        "By charging tuition"
       ],
       "a": "Through a run",
       "e": "Charity run là hoạt động gây quỹ qua chạy bộ."
      },
      {
       "p": "How many laptops can they obtain in total?",
       "o": [
        "Four",
        "Six",
        "Three",
        "Five"
       ],
       "a": "Five",
       "e": "Bốn máy mua cộng một máy được tặng khi tự nhận là năm."
      },
      {
       "p": "Why borrow a van?",
       "o": [
        "To drive runners",
        "To collect computers",
        "To transport books",
        "To visit a mechanic"
       ],
       "a": "To collect computers",
       "e": "Pick them up chỉ việc đến lấy máy, đáp ứng điều kiện nhận quà."
      }
     ],
     "start": 67
    },
    {
     "part": 4,
     "body": "",
     "audio": "Passengers on the express to Milton, please note that the last two coaches will be detached at Rye. If you're continuing beyond Rye, move towards the front before our next stop. Staff can assist with large bags.",
     "recording": "set-50-44",
     "qs": [
      {
       "p": "Where is the announcement made?",
       "o": [
        "On a plane",
        "At a campsite",
        "On a train",
        "In a taxi"
       ],
       "a": "On a train",
       "e": "Coaches được tách và có trạm dừng là ngữ cảnh tàu hỏa."
      },
      {
       "p": "Which coaches will be removed?",
       "o": [
        "The rear two",
        "The first two",
        "All coaches",
        "The middle one"
       ],
       "a": "The rear two",
       "e": "Last two là hai toa cuối. Rye là nơi tách toa."
      },
      {
       "p": "What help is offered?",
       "o": [
        "Buying tickets",
        "Finding hotels",
        "Ordering meals",
        "Moving luggage"
       ],
       "a": "Moving luggage",
       "e": "Assist with large bags là giúp hành khách chuyển hành lý cồng kềnh."
      }
     ],
     "start": 70
    },
    {
     "part": 4,
     "body": "",
     "audio": "Hello, this is Lina at Maple Motors. Your car passed the emissions test, but the front tyres need replacing soon. We have a special on pairs until Saturday. Please call to approve the work before we proceed.",
     "recording": "set-50-45",
     "qs": [
      {
       "p": "What did the car pass?",
       "o": [
        "A road race",
        "A brake inspection",
        "An emissions test",
        "A noise test"
       ],
       "a": "An emissions test",
       "e": "Passed the emissions test nghĩa là đạt kiểm tra khí thải. Lốp là vấn đề riêng."
      },
      {
       "p": "What is on special offer?",
       "o": [
        "Pairs of tyres",
        "Fuel",
        "Oil changes",
        "Car washes"
       ],
       "a": "Pairs of tyres",
       "e": "Pairs chỉ cặp lốp vừa được nhắc. Special là ưu đãi có hạn."
      },
      {
       "p": "Why should the listener call?",
       "o": [
        "To give directions",
        "To report a theft",
        "To change address",
        "To authorise work"
       ],
       "a": "To authorise work",
       "e": "Approve the work là cho phép tiến hành, thợ đang chờ xác nhận."
      }
     ],
     "start": 73
    },
    {
     "part": 4,
     "body": "",
     "audio": "Welcome to the old mint. The copper discs on your left are blanks, pieces of metal before a design is pressed into them. At half past ten our guide will operate the press by hand. For safety, stay behind the yellow line.",
     "recording": "set-50-46",
     "qs": [
      {
       "p": "What is a blank here?",
       "o": [
        "An unstamped disc",
        "A finished banknote",
        "A printed ticket",
        "A missing label"
       ],
       "a": "An unstamped disc",
       "e": "Before a design is pressed nghĩa là phôi chưa dập, không phải tiền giấy."
      },
      {
       "p": "When is the demonstration?",
       "o": [
        "10:15",
        "11:30",
        "9:30",
        "10:30"
       ],
       "a": "10:30",
       "e": "Half past ten là ba mươi phút sau mười giờ."
      },
      {
       "p": "What must visitors do?",
       "o": [
        "Remain behind a line",
        "Wear gloves",
        "Use a machine",
        "Buy a coin"
       ],
       "a": "Remain behind a line",
       "e": "Stay behind the yellow line là giới hạn an toàn. Chỉ hướng dẫn viên chạy máy."
      }
     ],
     "start": 76
    },
    {
     "part": 4,
     "body": "",
     "audio": "This is the noon traffic update. A fallen tree has blocked the eastbound lane of Hill Avenue. Crews expect to clear it by two. Until then, motorists heading towards the stadium should follow signs for Lake Drive.",
     "recording": "set-50-47",
     "qs": [
      {
       "p": "What blocked the lane?",
       "o": [
        "A sporting event",
        "A collision",
        "A fallen tree",
        "A stalled bus"
       ],
       "a": "A fallen tree",
       "e": "A fallen tree has blocked nêu vật cản. Sân vận động chỉ là điểm đến."
      },
      {
       "p": "When should the lane be clear?",
       "o": [
        "By noon",
        "By two",
        "By six",
        "By ten"
       ],
       "a": "By two",
       "e": "Noon là giờ phát tin còn by two là giờ dự kiến dọn xong."
      },
      {
       "p": "Which alternative is recommended?",
       "o": [
        "Hill Avenue",
        "Market Lane",
        "Lake Drive",
        "Stadium Street"
       ],
       "a": "Lake Drive",
       "e": "Follow signs for Lake Drive là đường vòng thay cho làn bị chặn."
      }
     ],
     "start": 79
    },
    {
     "part": 4,
     "body": "",
     "audio": "Thank you for joining today's webinar on exporting food. Our guest is a former customs inspector. Please type questions into the chat instead of switching on your microphones. A link to the slides will appear in your confirmation email after we finish.",
     "recording": "set-50-48",
     "qs": [
      {
       "p": "What is the topic?",
       "o": [
        "Food exports",
        "Restaurant reviews",
        "Computer repairs",
        "Farm safety"
       ],
       "a": "Food exports",
       "e": "Exporting food nghĩa là xuất khẩu thực phẩm, không phải chế biến."
      },
      {
       "p": "What was the guest's previous job?",
       "o": [
        "Customs inspector",
        "Chef",
        "Software engineer",
        "Sales clerk"
       ],
       "a": "Customs inspector",
       "e": "Former chỉ nghề trước đây của khách mời là thanh tra hải quan."
      },
      {
       "p": "How should attendees ask questions?",
       "o": [
        "By microphone",
        "Via chat",
        "By post",
        "By telephone"
       ],
       "a": "Via chat",
       "e": "Instead of switching on loại mic. Type into the chat là kênh hỏi trực tiếp."
      }
     ],
     "start": 82
    },
    {
     "part": 4,
     "body": "",
     "audio": "Shoppers, our refill station has moved beside the bakery. Weigh your empty jars before filling them with nuts or grains. The scale prints a sticker so the cashier can subtract the weight of the container.",
     "recording": "set-50-49",
     "qs": [
      {
       "p": "Where is the refill station now?",
       "o": [
        "At the exit",
        "Beside the bakery",
        "Behind the bank",
        "Outside the store"
       ],
       "a": "Beside the bakery",
       "e": "Has moved beside nêu vị trí hiện tại là cạnh quầy bánh."
      },
      {
       "p": "What should customers weigh first?",
       "o": [
        "Full bags",
        "Empty jars",
        "Bread loaves",
        "Receipts"
       ],
       "a": "Empty jars",
       "e": "Before filling nghĩa là lọ còn rỗng, cần cân bì trước khi đổ hàng."
      },
      {
       "p": "What is the sticker for?",
       "o": [
        "Proving membership",
        "Showing expiry dates",
        "Advertising discounts",
        "Deducting container weight"
       ],
       "a": "Deducting container weight",
       "e": "Subtract là trừ khối lượng lọ để khách chỉ trả tiền hàng bên trong."
      }
     ],
     "start": 85
    },
    {
     "part": 4,
     "body": "",
     "audio": "Hi Max, your violin bow has been repaired. The workshop closes early on Friday for inventory. If you can't come by three, I can leave it with the music teacher in the adjoining building. Let me know by text.",
     "recording": "set-50-50",
     "qs": [
      {
       "p": "What is ready?",
       "o": [
        "A new piano",
        "A repaired bow",
        "A lesson plan",
        "A music score"
       ],
       "a": "A repaired bow",
       "e": "Violin bow là vĩ kéo đàn, không phải cả nhạc cụ mới."
      },
      {
       "p": "Why close early?",
       "o": [
        "To count stock",
        "To teach music",
        "To move premises",
        "To attend a show"
       ],
       "a": "To count stock",
       "e": "Inventory ở đây là hoạt động kiểm kê hàng hóa."
      },
      {
       "p": "Who could hold the item?",
       "o": [
        "A neighbour's child",
        "A driver",
        "A receptionist",
        "A music teacher"
       ],
       "a": "A music teacher",
       "e": "Leave it with là gửi vật cho người giữ hộ nếu Max đến trễ."
      }
     ],
     "start": 88
    },
    {
     "part": 4,
     "body": "",
     "audio": "Starting next month, staff who cycle to work can use the basement showers. Access is by employee card. Please bring your own soap. Fresh towels will be delivered every morning by our laundry contractor.",
     "recording": "set-50-51",
     "qs": [
      {
       "p": "Who is the notice for?",
       "o": [
        "Hotel guests",
        "Delivery drivers",
        "Swimmers",
        "Employees who cycle"
       ],
       "a": "Employees who cycle",
       "e": "Staff who cycle to work xác định nhân viên đạp xe đi làm."
      },
      {
       "p": "How will users enter?",
       "o": [
        "With a code",
        "Through a shop",
        "With a paper pass",
        "With a staff card"
       ],
       "a": "With a staff card",
       "e": "Employee card đồng nghĩa staff card, thẻ dùng để vào phòng."
      },
      {
       "p": "What must users supply?",
       "o": [
        "Towels",
        "Keys",
        "Soap",
        "Water"
       ],
       "a": "Soap",
       "e": "Bring your own soap là tự mang xà phòng. Khăn được giao mỗi sáng."
      }
     ],
     "start": 91
    },
    {
     "part": 4,
     "body": "",
     "audio": "Listeners, our search for the city's oldest shop sign ends tonight. Email a photograph and the street address by eight. A panel of historians will verify the dates. The winning entry will appear on our magazine cover in June.",
     "recording": "set-50-52",
     "qs": [
      {
       "p": "What is being sought?",
       "o": [
        "A historic recipe",
        "A new logo",
        "A radio host",
        "An old shop sign"
       ],
       "a": "An old shop sign",
       "e": "Oldest shop sign là biển hiệu lâu đời nhất, không phải sáng tác logo."
      },
      {
       "p": "What must accompany the photo?",
       "o": [
        "A receipt",
        "A biography",
        "A phone recording",
        "A street address"
       ],
       "a": "A street address",
       "e": "Photograph and the street address yêu cầu cả ảnh và địa chỉ để đối chiếu."
      },
      {
       "p": "Who will check dates?",
       "o": [
        "Photographers",
        "Shop owners",
        "Designers",
        "Historians"
       ],
       "a": "Historians",
       "e": "Verify nghĩa là xác minh. Panel of historians là nhóm sử gia phụ trách."
      }
     ],
     "start": 94
    },
    {
     "part": 4,
     "body": "",
     "audio": "Before today's hike, check that your water bottles are full. The spring halfway up the mountain is dry. We'll eat at the lookout rather than by the lake because the lower trail is closed. Expect to return to the coach around four.",
     "recording": "set-50-53",
     "qs": [
      {
       "p": "Why carry enough water?",
       "o": [
        "The coach is late",
        "The spring is dry",
        "The shop is expensive",
        "The lake is polluted"
       ],
       "a": "The spring is dry",
       "e": "Spring chỉ nguồn nước đã cạn nên không thể tiếp nước giữa đường."
      },
      {
       "p": "Where is the meal planned?",
       "o": [
        "By the lake",
        "At the lookout",
        "On the coach",
        "At a hotel"
       ],
       "a": "At the lookout",
       "e": "Rather than loại bờ hồ. Lookout là điểm ngắm cảnh."
      },
      {
       "p": "What is expected around four?",
       "o": [
        "Returning to the coach",
        "Starting the hike",
        "Opening the trail",
        "Arriving at the lake"
       ],
       "a": "Returning to the coach",
       "e": "Return to the coach là quay lại xe sau chuyến đi, around là khoảng giờ."
      }
     ],
     "start": 97
    }
   ],
   "n": 100
  },
  {
   "name": "Reading",
   "min": 75,
   "blocks": [
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The charity depends heavily ___ donations from local firms.",
       "o": [
        "on",
        "at",
        "of",
        "through"
       ],
       "a": "on",
       "e": "Depend on là phụ thuộc vào. Heavily chỉ mức độ nên không thay đổi giới từ đi với depends."
      }
     ],
     "start": 0
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Guests are asked to keep the corridor ___ of luggage.",
       "o": [
        "clearly",
        "cleared out",
        "clarity",
        "clear"
       ],
       "a": "clear",
       "e": "Keep something clear of là giữ cho lối đi không có vật cản. Clear là tính từ bổ nghĩa cho corridor."
      }
     ],
     "start": 1
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The survey results ___ a growing interest in evening classes.",
       "o": [
        "indicates",
        "indicating",
        "indicate",
        "indication"
       ],
       "a": "indicate",
       "e": "Chủ ngữ results số nhiều cần động từ nguyên mẫu ở hiện tại đơn. Indicate nghĩa là cho thấy."
      }
     ],
     "start": 2
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Mr Cho has worked here for ___ a decade.",
       "o": [
        "nearer",
        "nearness",
        "nearly",
        "nearest"
       ],
       "a": "nearly",
       "e": "Nearly a decade là gần mười năm. Không có hai khoảng cách để so sánh bằng nearer."
      }
     ],
     "start": 3
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The revised timetable takes ___ on Monday.",
       "o": [
        "effect",
        "affect",
        "effective",
        "effectively"
       ],
       "a": "effect",
       "e": "Take effect là bắt đầu có hiệu lực. Effective là tính từ, không làm tân ngữ ở đây."
      }
     ],
     "start": 4
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Please write your address ___ enough for the courier to read.",
       "o": [
        "clearance",
        "clearly",
        "clearness",
        "clearing"
       ],
       "a": "clearly",
       "e": "Write cần trạng từ chỉ cách viết. Clearly enough là đủ rõ để người giao đọc được."
      }
     ],
     "start": 5
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "There are ___ chairs than registered participants.",
       "o": [
        "fewer",
        "less",
        "fewest",
        "little"
       ],
       "a": "fewer",
       "e": "Chairs đếm được số nhiều và than yêu cầu so sánh hơn nên chọn fewer. Less dùng với lượng không đếm được."
      }
     ],
     "start": 6
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The faulty cable must be replaced ___ the show begins.",
       "o": [
        "during",
        "despite",
        "before",
        "within"
       ],
       "a": "before",
       "e": "The show begins là mệnh đề nên dùng before. During cần danh từ như during the show."
      }
     ],
     "start": 7
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The invoice lists the items in the order in ___ they were shipped.",
       "o": [
        "what",
        "which",
        "that",
        "whose"
       ],
       "a": "which",
       "e": "Sau giới từ in cần which thay order. Không đặt that ngay sau giới từ trong mệnh đề quan hệ."
      }
     ],
     "start": 8
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We look forward to ___ you at our new premises.",
       "o": [
        "welcoming",
        "welcome",
        "welcomed",
        "welcomes"
       ],
       "a": "welcoming",
       "e": "To trong look forward to là giới từ nên theo sau bằng V-ing. Câu diễn đạt mong được đón khách."
      }
     ],
     "start": 9
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The museum will remain open ___ the renovation.",
       "o": [
        "whereas",
        "although",
        "while it",
        "throughout"
       ],
       "a": "throughout",
       "e": "Throughout đi với cụm danh từ the renovation để chỉ suốt quá trình sửa chữa. Although cần mệnh đề."
      }
     ],
     "start": 10
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Applicants may submit ___ a passport or a driving licence.",
       "o": [
        "both",
        "neither",
        "whether",
        "either"
       ],
       "a": "either",
       "e": "Either A or B nêu hai lựa chọn giấy tờ. Both đi với and, neither đi với nor."
      }
     ],
     "start": 11
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The parcel is too bulky ___ in this locker.",
       "o": [
        "fits",
        "to fit",
        "fitting",
        "fitted"
       ],
       "a": "to fit",
       "e": "Too + tính từ + to V là quá cồng kềnh nên không vừa. Fits sẽ tạo thêm động từ đã chia."
      }
     ],
     "start": 12
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The two departments have agreed to share ___ resources.",
       "o": [
        "theirs",
        "their",
        "them",
        "they"
       ],
       "a": "their",
       "e": "Resources cần tính từ sở hữu their. Theirs chỉ dùng khi đã lược bỏ danh từ."
      }
     ],
     "start": 13
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "If the temperature drops below zero, the valve ___ automatically.",
       "o": [
        "will close",
        "closed",
        "would have closed",
        "closing"
       ],
       "a": "will close",
       "e": "Điều kiện có thể xảy ra dùng if hiện tại đơn và kết quả tương lai đơn. Closing thiếu trợ động từ."
      }
     ],
     "start": 14
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "A full ___ of available courses is enclosed.",
       "o": [
        "describe",
        "descriptive",
        "descriptively",
        "description"
       ],
       "a": "description",
       "e": "Sau a full và trước of cần danh từ description, nghĩa là bản mô tả đầy đủ."
      }
     ],
     "start": 15
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "We received so ___ requests that a second session was added.",
       "o": [
        "much",
        "every",
        "each",
        "many"
       ],
       "a": "many",
       "e": "So many + danh từ đếm được số nhiều + that nêu kết quả phải mở thêm buổi. Much không dùng với requests."
      }
     ],
     "start": 16
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The committee praised the engineer ___ design saved energy.",
       "o": [
        "whom",
        "who",
        "which",
        "whose"
       ],
       "a": "whose",
       "e": "Design là thiết kế của kỹ sư nên dùng whose. Who không biểu thị quyền sở hữu."
      }
     ],
     "start": 17
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The outdoor stage is being ___ by a local contractor.",
       "o": [
        "build",
        "built",
        "builds",
        "building"
       ],
       "a": "built",
       "e": "Is being built là bị động tiếp diễn vì sân khấu được xây, còn nhà thầu là người thực hiện."
      }
     ],
     "start": 18
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Your signature is required at the ___ of each page.",
       "o": [
        "below",
        "lower",
        "bottom",
        "under"
       ],
       "a": "bottom",
       "e": "At the bottom of là ở cuối trang. Below và under không dùng như danh từ trong cụm này."
      }
     ],
     "start": 19
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Ms Park rarely travels abroad, ___ she speaks four languages.",
       "o": [
        "despite",
        "although",
        "because of",
        "in spite of"
       ],
       "a": "although",
       "e": "She speaks là mệnh đề đầy đủ. Although diễn đạt sự tương phản giữa ít ra nước ngoài và biết nhiều tiếng."
      }
     ],
     "start": 20
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The board voted ___ the proposal by six votes to two.",
       "o": [
        "in favour of",
        "according",
        "on behalf",
        "next"
       ],
       "a": "in favour of",
       "e": "Vote in favour of là bỏ phiếu ủng hộ. On behalf thiếu of và mang nghĩa đại diện."
      }
     ],
     "start": 21
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "No sooner had the doors opened ___ the first orders came in.",
       "o": [
        "when",
        "then",
        "than",
        "as"
       ],
       "a": "than",
       "e": "No sooner … than là vừa mới mở cửa thì đã có đơn. When thường đi với hardly."
      }
     ],
     "start": 22
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "This is the first time the firm ___ a branch overseas.",
       "o": [
        "opening",
        "has opened",
        "is opening",
        "will open"
       ],
       "a": "has opened",
       "e": "This is the first time thường đi với hiện tại hoàn thành để nói trải nghiệm đầu tiên tính đến nay."
      }
     ],
     "start": 23
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The technician showed us how the safety switch ___.",
       "o": [
        "work",
        "working",
        "works",
        "to work"
       ],
       "a": "works",
       "e": "How the safety switch works là câu hỏi gián tiếp theo trật tự chủ ngữ rồi động từ. Switch số ít thêm s."
      }
     ],
     "start": 24
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The roof needs ___ before winter sets in.",
       "o": [
        "repairing",
        "repaired",
        "repairs",
        "to repairing"
       ],
       "a": "repairing",
       "e": "Need doing có nghĩa bị động, tương đương needs to be repaired. Mái nhà cần được sửa."
      }
     ],
     "start": 25
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "The guide spoke slowly so that everyone ___ follow the instructions.",
       "o": [
        "must have",
        "ought",
        "could",
        "able"
       ],
       "a": "could",
       "e": "So that … could chỉ mục đích trong quá khứ. Able thiếu động từ be và to."
      }
     ],
     "start": 26
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "Employees working remotely have access ___ the same software.",
       "o": [
        "for",
        "to",
        "of",
        "with"
       ],
       "a": "to",
       "e": "Have access to something là có quyền dùng. Cần phân biệt với động từ access không dùng giới từ."
      }
     ],
     "start": 27
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "A box of spare filters ___ stored in the basement.",
       "o": [
        "are",
        "have",
        "being",
        "is"
       ],
       "a": "is",
       "e": "Danh từ chính là box số ít nên chọn is stored. Filters nằm trong cụm of không quyết định hòa hợp."
      }
     ],
     "start": 28
    },
    {
     "part": 5,
     "body": "",
     "audio": "",
     "qs": [
      {
       "p": "___ of the two candidates has experience in retail.",
       "o": [
        "All",
        "Neither",
        "Both",
        "Several"
       ],
       "a": "Neither",
       "e": "Has đòi hỏi chủ ngữ số ít. Neither of the two nghĩa là không ai trong hai người, Both cần have."
      }
     ],
     "start": 29
    },
    {
     "part": 6,
     "body": "To all cashiers\nCustomers can now request a digital receipt (131) ___ a printed one. Ask them to enter their email address on the screen. (132) ___. Once they have confirmed the address, press Send. The system will (133) ___ delete the address after use to protect customer (134) ___.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (131).",
       "o": [
        "instead of",
        "even though",
        "whereas",
        "as soon as"
       ],
       "a": "instead of",
       "e": "Hai loại biên lai là phương án thay thế. Instead of đi trước cụm danh từ a printed one."
      },
      {
       "p": "Choose the best option for blank (132).",
       "o": [
        "Our tills were painted last year",
        "Give them time to check the spelling",
        "Printing paper is on sale",
        "Do not let customers see the screen"
       ],
       "a": "Give them time to check the spelling",
       "e": "Trước khi xác nhận email cần kiểm tra cách viết. Them chỉ khách vừa nhập địa chỉ."
      },
      {
       "p": "Choose the best option for blank (133).",
       "o": [
        "automatic",
        "automatically",
        "automation",
        "automate"
       ],
       "a": "automatically",
       "e": "Cần trạng từ bổ nghĩa cho delete. Automatically nghĩa là hệ thống tự xóa sau khi dùng."
      },
      {
       "p": "Choose the best option for blank (134).",
       "o": [
        "private",
        "privately",
        "privatise",
        "privacy"
       ],
       "a": "privacy",
       "e": "Protect cần tân ngữ. Customer privacy là quyền riêng tư của khách, lý do xóa địa chỉ."
      }
     ],
     "start": 30
    },
    {
     "part": 6,
     "body": "Dear colleagues,\nOur move to River Plaza is just two weeks (135) ___. Please pack personal belongings in the boxes (136) ___ yesterday. (137) ___. The movers will use these details to deliver everything to the correct workstation. Contact Kim if you need (138) ___ boxes.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (135).",
       "o": [
        "ago",
        "behind",
        "away",
        "since"
       ],
       "a": "away",
       "e": "Is two weeks away chỉ sự kiện còn hai tuần nữa. Ago nói thời gian đã qua."
      },
      {
       "p": "Choose the best option for blank (136).",
       "o": [
        "distributing",
        "distribute",
        "distributes",
        "distributed"
       ],
       "a": "distributed",
       "e": "Boxes nhận hành động phát, rút gọn that were distributed yesterday thành distributed yesterday."
      },
      {
       "p": "Choose the best option for blank (137).",
       "o": [
        "Leave the labels blank",
        "We will miss the old view",
        "The movers have already left",
        "Write your name and new desk number on each box"
       ],
       "a": "Write your name and new desk number on each box",
       "e": "These details chỉ tên và số bàn để giao đúng chỗ. Nhãn trống không cung cấp dữ liệu."
      },
      {
       "p": "Choose the best option for blank (138).",
       "o": [
        "additionally",
        "additional",
        "addition",
        "add"
       ],
       "a": "additional",
       "e": "Trước boxes cần tính từ additional nghĩa là thêm. Additionally là trạng từ."
      }
     ],
     "start": 34
    },
    {
     "part": 6,
     "body": "Notice to members\nAfter a month of repairs, the indoor courts will (139) ___ on Friday. The floor has been treated with a special coating (140) ___ prevents slipping. (141) ___. Players wearing outdoor shoes will be refused (142) ___.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (139).",
       "o": [
        "reopening",
        "reopened",
        "reopen",
        "reopens"
       ],
       "a": "reopen",
       "e": "Will cần động từ nguyên mẫu. Sau một tháng sửa sân sẽ mở lại."
      },
      {
       "p": "Choose the best option for blank (140).",
       "o": [
        "whom",
        "what",
        "that",
        "where"
       ],
       "a": "that",
       "e": "Coating là vật và làm chủ ngữ của prevents. That thay cho lớp phủ có tác dụng chống trượt."
      },
      {
       "p": "Choose the best option for blank (141).",
       "o": [
        "Only clean indoor footwear is permitted",
        "All shoes are acceptable",
        "The pool is closed",
        "Training has been cancelled"
       ],
       "a": "Only clean indoor footwear is permitted",
       "e": "Câu sau từ chối người đi giày ngoài trời nên quy định chỉ cho giày trong nhà phù hợp."
      },
      {
       "p": "Choose the best option for blank (142).",
       "o": [
        "enter",
        "entry",
        "entered",
        "entering it"
       ],
       "a": "entry",
       "e": "Be refused entry là bị từ chối cho vào. Entry là danh từ chỉ quyền vào sân."
      }
     ],
     "start": 38
    },
    {
     "part": 6,
     "body": "Dear subscriber,\nWe are writing (143) ___ you that our journal will appear every two months from January. Each issue will contain more articles (144) ___ before. (145) ___. Your annual fee will therefore remain (146) ___.",
     "audio": "",
     "qs": [
      {
       "p": "Choose the best option for blank (143).",
       "o": [
        "informing of",
        "to inform",
        "inform",
        "informed"
       ],
       "a": "to inform",
       "e": "Write to inform someone là viết thư để thông báo. To V nêu mục đích."
      },
      {
       "p": "Choose the best option for blank (144).",
       "o": [
        "as",
        "then",
        "than",
        "like"
       ],
       "a": "than",
       "e": "More articles than before là nhiều bài hơn trước. Than đi với so sánh hơn."
      },
      {
       "p": "Choose the best option for blank (145).",
       "o": [
        "We have doubled all our rates",
        "Our journal no longer exists",
        "You must pay a new surcharge",
        "Lower postage costs will cover the extra printing expense"
       ],
       "a": "Lower postage costs will cover the extra printing expense",
       "e": "Therefore nối chi phí bù trừ với việc giữ nguyên phí năm. Tăng phí sẽ trái kết luận."
      },
      {
       "p": "Choose the best option for blank (146).",
       "o": [
        "unchangingly",
        "change",
        "changes",
        "unchanged"
       ],
       "a": "unchanged",
       "e": "Remain là động từ nối cần tính từ chỉ trạng thái. Remain unchanged là vẫn như cũ."
      }
     ],
     "start": 42
    },
    {
     "part": 7,
     "body": "Message for Dina\nThe green fabric is on back order. I can finish the curtains by Tuesday if you accept grey instead. For green, allow another fortnight. Call me before I cut the cloth.",
     "audio": "",
     "qs": [
      {
       "p": "What is the problem?",
       "o": [
        "The windows are broken",
        "The fabric is torn",
        "A colour is unavailable",
        "The customer moved"
       ],
       "a": "A colour is unavailable",
       "e": "On back order nghĩa là chưa có vải xanh để giao ngay. Không phải lỗi chất lượng."
      },
      {
       "p": "What would allow earlier completion?",
       "o": [
        "Choosing grey",
        "Paying extra",
        "Ordering more cloth",
        "Calling next week"
       ],
       "a": "Choosing grey",
       "e": "If you accept grey gắn với hạn thứ Ba. Màu xanh phải chờ thêm hai tuần."
      }
     ],
     "start": 46
    },
    {
     "part": 7,
     "body": "Canteen notice\nBring a reusable cup and save 30 cents on hot drinks. The discount cannot be combined with loyalty vouchers. Cold drinks are excluded.",
     "audio": "",
     "qs": [
      {
       "p": "How can diners save money?",
       "o": [
        "Order iced tea",
        "Bring a guest",
        "Use their own cup",
        "Buy a voucher"
       ],
       "a": "Use their own cup",
       "e": "Reusable cup là điều kiện nhận giảm cho đồ nóng. Trà đá bị loại."
      },
      {
       "p": "What is prohibited?",
       "o": [
        "Ordering coffee",
        "Using a large mug",
        "Paying cash",
        "Combining two offers"
       ],
       "a": "Combining two offers",
       "e": "Cannot be combined nghĩa là không cộng dồn ưu đãi với phiếu khách thân thiết."
      }
     ],
     "start": 48
    },
    {
     "part": 7,
     "body": "From Priya to Sam\nPlease cancel my taxi to the airport. The airline has moved my flight to tomorrow morning and my brother will take me then. Keep the hotel booking as it stands.",
     "audio": "",
     "qs": [
      {
       "p": "What should Sam cancel?",
       "o": [
        "A hotel room",
        "A taxi",
        "A flight",
        "A meeting"
       ],
       "a": "A taxi",
       "e": "Please cancel my taxi chỉ rõ dịch vụ cần hủy. Keep loại phòng khách sạn."
      },
      {
       "p": "Who will provide transport tomorrow?",
       "o": [
        "Sam",
        "A hotel driver",
        "Priya's brother",
        "An airline employee"
       ],
       "a": "Priya's brother",
       "e": "My brother will take me then nghĩa là anh hoặc em trai sẽ chở Priya vào sáng mai."
      }
     ],
     "start": 50
    },
    {
     "part": 7,
     "body": "Harper Bikes • mobile repairs\nWe repair bicycles at your workplace on weekdays. The $12 call-out fee covers all bikes at one address during a single visit. Parts and labour are extra. Book by phone at least one day ahead. Saturday repairs are available only at our shop.",
     "audio": "",
     "qs": [
      {
       "p": "Where can a client get service on Saturday?",
       "o": [
        "At an office",
        "At home",
        "In a park",
        "At Harper's shop"
       ],
       "a": "At Harper's shop",
       "e": "Only at our shop giới hạn địa điểm thứ Bảy. Tới công sở chỉ áp dụng ngày thường."
      },
      {
       "p": "What is the call-out fee for three bikes at one office in one visit?",
       "o": [
        "24 dollars",
        "12 dollars",
        "36 dollars",
        "48 dollars"
       ],
       "a": "12 dollars",
       "e": "Phí 12 tính theo địa chỉ và lượt, không nhân số xe. Chưa gồm phụ tùng và công."
      },
      {
       "p": "How should clients reserve service?",
       "o": [
        "By mail",
        "In an app",
        "By telephone",
        "By text only"
       ],
       "a": "By telephone",
       "e": "Book by phone yêu cầu gọi trước ít nhất một ngày."
      }
     ],
     "start": 52
    },
    {
     "part": 7,
     "body": "Team chat\nLuca: The blue ink on today's menus is smudging. Can we use yesterday's copies?\nRae: No, the soup has changed. I'll write the specials on the board. Print only the drinks list in black.\nLuca: Fine. I'll take the printer in for service after lunch.",
     "audio": "",
     "qs": [
      {
       "p": "What is wrong with today's menus?",
       "o": [
        "The soup is missing",
        "The prices doubled",
        "The paper is too small",
        "The ink runs"
       ],
       "a": "The ink runs",
       "e": "Smudging là lem mực. Món súp đổi là lý do không dùng thực đơn cũ."
      },
      {
       "p": "Where will the specials appear?",
       "o": [
        "On a board",
        "On yesterday's copies",
        "On a ticket",
        "On the drinks list"
       ],
       "a": "On a board",
       "e": "Rae nói write the specials on the board. Danh sách đồ uống được in riêng."
      },
      {
       "p": "What will Luca do after lunch?",
       "o": [
        "Have a printer serviced",
        "Change the soup",
        "Buy a board",
        "Visit a customer"
       ],
       "a": "Have a printer serviced",
       "e": "Take the printer in for service nghĩa là mang máy đi bảo dưỡng, không phải mua máy mới."
      }
     ],
     "start": 55
    },
    {
     "part": 7,
     "body": "Open call • Lakeside mural\nArtists living in the county may submit one sketch of a local landmark by April 8. A public vote will select three finalists. The station manager will choose the winner from those three. The finished mural will occupy the waiting room wall.",
     "audio": "",
     "qs": [
      {
       "p": "Who may enter?",
       "o": [
        "Artists residing in the county",
        "Any tourist",
        "Only station staff",
        "Only former winners"
       ],
       "a": "Artists residing in the county",
       "e": "Living in the county là điều kiện cư trú. Chủ đề địa phương không đủ nếu người dự thi không sống tại đó."
      },
      {
       "p": "Who makes the final decision?",
       "o": [
        "The public",
        "A train driver",
        "The mayor",
        "The station manager"
       ],
       "a": "The station manager",
       "e": "Công chúng chỉ chọn ba người vào vòng cuối. Manager chọn người thắng."
      },
      {
       "p": "Where will the artwork be displayed?",
       "o": [
        "In a waiting room",
        "On a platform",
        "In a park",
        "On a train"
       ],
       "a": "In a waiting room",
       "e": "Waiting room wall là tường phòng chờ, không phải sân ga."
      }
     ],
     "start": 58
    },
    {
     "part": 7,
     "body": "Seaside Inn • late arrivals\nOur desk closes at 10 p.m. Guests arriving later should request a code before 6 p.m. on arrival day. Enter it at the side gate, then collect your key from the envelope bearing your surname. Show photo identification at the desk the following morning.",
     "audio": "",
     "qs": [
      {
       "p": "When must late guests request a code?",
       "o": [
        "After 10 p.m.",
        "The next morning",
        "At midnight",
        "Before 6 p.m."
       ],
       "a": "Before 6 p.m.",
       "e": "6 giờ là hạn xin mã. 10 giờ là lúc quầy đóng nên không được đợi tới đó."
      },
      {
       "p": "What is the code for?",
       "o": [
        "Paying for breakfast",
        "Booking a room",
        "Opening a gate",
        "Unlocking a suitcase"
       ],
       "a": "Opening a gate",
       "e": "Enter it at the side gate chỉ cổng phụ. Phòng dùng chìa trong phong bì."
      },
      {
       "p": "What must guests present next morning?",
       "o": [
        "Photo identification",
        "An envelope",
        "A printed receipt",
        "A meal ticket"
       ],
       "a": "Photo identification",
       "e": "Show photo identification yêu cầu giấy tờ có ảnh, không yêu cầu trả phong bì."
      }
     ],
     "start": 61
    },
    {
     "part": 7,
     "body": "Vacancy • City Observatory\nEvening assistants welcome school groups and set up telescopes. Training in astronomy is provided, but applicants must have experience working with children. Shifts end at 11 p.m., after the last bus, so candidates should arrange their own transport home.",
     "audio": "",
     "qs": [
      {
       "p": "What is a job duty?",
       "o": [
        "Driving a school bus",
        "Teaching full-time",
        "Preparing telescopes",
        "Selling textbooks"
       ],
       "a": "Preparing telescopes",
       "e": "Set up telescopes là chuẩn bị kính quan sát trước khi dùng."
      },
      {
       "p": "What experience is required?",
       "o": [
        "Studying astronomy",
        "Driving at night",
        "Working with children",
        "Managing a shop"
       ],
       "a": "Working with children",
       "e": "Must have áp dụng kinh nghiệm với trẻ. Kiến thức thiên văn sẽ được đào tạo."
      },
      {
       "p": "Why is transport mentioned?",
       "o": [
        "Parking is costly",
        "Children need rides",
        "Bus service ends before shifts do",
        "Staff travel overseas"
       ],
       "a": "Bus service ends before shifts do",
       "e": "After the last bus nghĩa là khi tan ca đã hết xe nên phải tự thu xếp."
      }
     ],
     "start": 64
    },
    {
     "part": 7,
     "body": "Client update • Field Design\nYour kitchen plan now includes a drawer beneath the oven as requested. We could not move the sink to the opposite wall because that would require replacing the main pipe. We have instead widened the counter beside the existing sink. Please approve the drawing by Wednesday to keep the installation date of June 9. Changes after approval carry a $75 drafting fee.",
     "audio": "",
     "qs": [
      {
       "p": "What requested feature was added?",
       "o": [
        "A drawer",
        "A new oven",
        "A larger sink",
        "A second pipe"
       ],
       "a": "A drawer",
       "e": "A drawer beneath the oven là ngăn kéo được thêm. Lò chỉ là mốc vị trí."
      },
      {
       "p": "Why was one request not carried out?",
       "o": [
        "No drawing was available",
        "It required major plumbing work",
        "The oven was too wide",
        "The client cancelled"
       ],
       "a": "It required major plumbing work",
       "e": "Moving the sink đòi thay ống chính. Đây là lý do giữ bồn tại chỗ."
      },
      {
       "p": "What has been widened?",
       "o": [
        "A doorway",
        "A drawer",
        "A pipe",
        "A counter"
       ],
       "a": "A counter",
       "e": "Widened the counter nghĩa là mở rộng mặt bàn bên cạnh bồn, không phải bồn."
      },
      {
       "p": "When does the drafting charge apply?",
       "o": [
        "For revisions after approval",
        "When the client first calls",
        "For early approval",
        "On every installation"
       ],
       "a": "For revisions after approval",
       "e": "Changes after approval là điều kiện phát sinh 75 đô, không áp cho mọi lần lắp."
      }
     ],
     "start": 67
    },
    {
     "part": 7,
     "body": "Conference update • 18 May\nThe opening panel originally planned for the theatre will now take place in Hall B because more delegates registered than expected. Simultaneous interpretation into Spanish is available through headsets at the rear desk. Leave a business card in exchange for a headset. Return it before leaving Hall B. The afternoon workshops remain in the theatre.",
     "audio": "",
     "qs": [
      {
       "p": "Why change the panel venue?",
       "o": [
        "Interpreters cancelled",
        "Equipment broke",
        "The theatre flooded",
        "Attendance exceeded expectations"
       ],
       "a": "Attendance exceeded expectations",
       "e": "More delegates than expected chỉ số đăng ký vượt dự kiến nên đổi phòng."
      },
      {
       "p": "What can listeners obtain at the rear desk?",
       "o": [
        "Translation equipment",
        "Workshop tickets",
        "Business cards",
        "Printed speeches"
       ],
       "a": "Translation equipment",
       "e": "Headsets dùng nghe phiên dịch tiếng Tây Ban Nha. Danh thiếp do khách đưa."
      },
      {
       "p": "What must listeners leave to borrow equipment?",
       "o": [
        "A business card",
        "A passport",
        "A deposit in cash",
        "A room key"
       ],
       "a": "A business card",
       "e": "In exchange for nêu vật đổi lấy tai nghe là danh thiếp."
      },
      {
       "p": "Where will afternoon workshops be held?",
       "o": [
        "In Hall B",
        "In a hotel",
        "In the theatre",
        "At the rear desk"
       ],
       "a": "In the theatre",
       "e": "Remain cho biết chỉ phiên khai mạc đổi chỗ, hội thảo chiều vẫn ở nhà hát."
      }
     ],
     "start": 71
    },
    {
     "part": 7,
     "body": "Bayside Aquarium • admission\nAdults $18, children aged 5–15 $9, younger children free. Guided feeding sessions cost an extra $4 for every participant, including children under five. Groups of ten or more must book by phone.\nEmail from Karen\nMy husband and I will bring our children aged three and eight on Sunday. All four of us would like to attend the feeding session. May we reserve online?",
     "audio": "",
     "qs": [
      {
       "p": "How many adults are in Karen's party?",
       "o": [
        "Two",
        "One",
        "Three",
        "Four"
       ],
       "a": "Two",
       "e": "My husband and I là Karen và chồng. Hai thành viên còn lại là con."
      },
      {
       "p": "Who qualifies for free admission?",
       "o": [
        "The eight-year-old",
        "The three-year-old",
        "Both parents",
        "All four guests"
       ],
       "a": "The three-year-old",
       "e": "Younger children là trẻ dưới năm tuổi. Miễn vé cổng nhưng không miễn hoạt động thêm."
      },
      {
       "p": "What is the family's admission cost before extras?",
       "o": [
        "36 dollars",
        "54 dollars",
        "63 dollars",
        "45 dollars"
       ],
       "a": "45 dollars",
       "e": "Hai người lớn trả 36, trẻ tám tuổi trả 9 và trẻ ba tuổi miễn phí, tổng 45."
      },
      {
       "p": "How much extra will feeding cost the family?",
       "o": [
        "16 dollars",
        "12 dollars",
        "8 dollars",
        "4 dollars"
       ],
       "a": "16 dollars",
       "e": "Cả bốn dự hoạt động và kể cả trẻ nhỏ đều trả 4 mỗi người, tổng 16."
      },
      {
       "p": "Why does the telephone rule not apply?",
       "o": [
        "There are fewer than ten visitors",
        "It is Sunday",
        "They live nearby",
        "They have children"
       ],
       "a": "There are fewer than ten visitors",
       "e": "Quy định gọi điện chỉ cho nhóm từ mười người. Gia đình có bốn thành viên."
      }
     ],
     "start": 75
    },
    {
     "part": 7,
     "body": "Reminder • studio bookings\nStudio Red holds 8 people and has a piano. Studio Blue holds 14 and has recording equipment. Studio Gold holds 20 and has both. A technician must be requested separately at least 48 hours before the session.\nEmail from Andres\nOur choir of twelve will record a piece with live piano accompaniment on Friday at 3 p.m. Please book the smallest suitable room and arrange technical help.",
     "audio": "",
     "qs": [
      {
       "p": "What group is making the request?",
       "o": [
        "A film crew",
        "A drama club",
        "A dance class",
        "A choir"
       ],
       "a": "A choir",
       "e": "Our choir of twelve là hợp xướng mười hai người, có piano đệm."
      },
      {
       "p": "Why is Red unsuitable?",
       "o": [
        "It is too small",
        "It lacks a piano",
        "It is too expensive",
        "It is outdoors"
       ],
       "a": "It is too small",
       "e": "Red có piano nhưng chỉ tám chỗ, thiếu bốn chỗ cho nhóm."
      },
      {
       "p": "What does Blue lack according to the list?",
       "o": [
        "Recording equipment",
        "Room for twelve",
        "A piano",
        "Space for microphones"
       ],
       "a": "A piano",
       "e": "Blue đủ chỗ và có thiết bị ghi nhưng không liệt kê piano để đệm trực tiếp."
      },
      {
       "p": "Which studio meets all needs?",
       "o": [
        "Red",
        "Blue",
        "Gold",
        "None"
       ],
       "a": "Gold",
       "e": "Gold có cả hai loại thiết bị và đủ 20 chỗ nên thỏa ba điều kiện."
      },
      {
       "p": "What is the latest time to request a technician?",
       "o": [
        "Thursday at 3 p.m.",
        "Friday at noon",
        "Wednesday at 3 p.m.",
        "Monday at noon"
       ],
       "a": "Wednesday at 3 p.m.",
       "e": "Đếm lùi 48 giờ từ thứ Sáu lúc 15 giờ là thứ Tư cùng giờ. Monday sớm hơn nhưng không phải hạn cuối."
      }
     ],
     "start": 80
    },
    {
     "part": 7,
     "body": "Freight options\nRoad service $24, three days. Rail service $35, two days. Express van $55, same day. Only road and express services accept glass.\nOrder from Nia\nSend the glass samples to our client in York. They can wait until the day after tomorrow but no longer. Use the cheapest qualifying service.\nDispatch note\nThe courier collected the package at 9. The client will receive a tracking code directly by text. A signature is required on delivery.",
     "audio": "",
     "qs": [
      {
       "p": "What is being sent?",
       "o": [
        "Paper catalogues",
        "Glass samples",
        "A van part",
        "Steel frames"
       ],
       "a": "Glass samples",
       "e": "Đơn của Nia ghi glass samples nên phải xét cả điều kiện nhận vật liệu và thời gian."
      },
      {
       "p": "Why is rail excluded?",
       "o": [
        "It takes three days",
        "It costs the most",
        "It serves no cities",
        "It does not carry this material"
       ],
       "a": "It does not carry this material",
       "e": "Rail giao hai ngày đúng hạn nhưng chỉ road và express nhận kính."
      },
      {
       "p": "Why not use road service?",
       "o": [
        "It would be late",
        "It rejects glass",
        "It has no tracking",
        "It costs 55 dollars"
       ],
       "a": "It would be late",
       "e": "Road nhận kính nhưng ba ngày dài hơn hạn hai ngày."
      },
      {
       "p": "How much is the qualifying service?",
       "o": [
        "24 dollars",
        "55 dollars",
        "35 dollars",
        "59 dollars"
       ],
       "a": "55 dollars",
       "e": "Express van là lựa chọn duy nhất nhận kính và kịp hạn nên dù đắt vẫn phải chọn giá 55."
      },
      {
       "p": "How will the client get tracking information?",
       "o": [
        "By email",
        "By text",
        "By post",
        "Through Nia's office"
       ],
       "a": "By text",
       "e": "Dispatch note ghi directly by text nghĩa là gửi tin nhắn thẳng cho khách."
      }
     ],
     "start": 85
    },
    {
     "part": 7,
     "body": "Internal directory\nMira handles new accounts. Paul handles forgotten passwords. Chen handles damaged devices. Ana handles software purchases.\nEmail from Lee\nI can still sign in, but the tablet screen cracked during my trip to Leeds. I have a client demonstration at noon tomorrow. Is there a temporary replacement?\nReply from support\nA loan unit is ready at reception. Exchange your damaged unit for it before 10 tomorrow. Keep your charger. The loan unit uses the same model.",
     "audio": "",
     "qs": [
      {
       "p": "Who is the relevant contact?",
       "o": [
        "Paul",
        "Chen",
        "Mira",
        "Ana"
       ],
       "a": "Chen",
       "e": "Nứt màn hình là hư hỏng thiết bị thuộc Chen. Lee vẫn đăng nhập được nên không cần Paul."
      },
      {
       "p": "Why does Lee need a tablet urgently?",
       "o": [
        "A password reset",
        "A client demonstration",
        "A train booking",
        "A new account"
       ],
       "a": "A client demonstration",
       "e": "Lee phải trình diễn cho khách lúc trưa mai. Chuyến Leeds đã diễn ra."
      },
      {
       "p": "Where should Lee go?",
       "o": [
        "Reception",
        "A client office",
        "A repair shop",
        "The station"
       ],
       "a": "Reception",
       "e": "Ready at reception xác định quầy nhận thiết bị mượn."
      },
      {
       "p": "How far before the demonstration is the 10 a.m. cutoff?",
       "o": [
        "One hour",
        "Four hours",
        "Six hours",
        "Two hours"
       ],
       "a": "Two hours",
       "e": "Từ 10 giờ đến noon tức 12 giờ là hai tiếng. Cần đổi máy trước mốc 10 giờ."
      },
      {
       "p": "What should Lee retain?",
       "o": [
        "The charger",
        "The damaged tablet",
        "A new password",
        "A receipt"
       ],
       "a": "The charger",
       "e": "Keep your charger vì máy cho mượn dùng cùng kiểu sạc. Máy vỡ phải mang đổi."
      }
     ],
     "start": 90
    },
    {
     "part": 7,
     "body": "Garden club • spring orders\nLavender $5 per pot, rosemary $4 per pot, mint $3 per pot. Free delivery on orders of $40 or more. Otherwise delivery is $6.\nOrder from Bella\nSix pots of lavender and four of mint, please. Deliver to the school entrance on Thursday morning. No substitutions without permission.\nFollow-up from club\nOnly four pots of lavender are left. We can supply rosemary in place of the other two at its usual price. Please confirm by Tuesday. Your delivery slot will not change.",
     "audio": "",
     "qs": [
      {
       "p": "What was the initial goods total?",
       "o": [
        "40 dollars",
        "36 dollars",
        "42 dollars",
        "48 dollars"
       ],
       "a": "42 dollars",
       "e": "Sáu chậu oải hương nhân 5 cộng bốn chậu bạc hà nhân 3 bằng 42. Đơn đủ miễn giao."
      },
      {
       "p": "Why was Bella contacted?",
       "o": [
        "The school has moved",
        "A payment failed",
        "Stock is insufficient",
        "The delivery date changed"
       ],
       "a": "Stock is insufficient",
       "e": "Only four left so với sáu đã đặt nghĩa là thiếu hai chậu. Cần xin phép trước khi thay."
      },
      {
       "p": "How many rosemary pots are proposed?",
       "o": [
        "Four",
        "Two",
        "Six",
        "Ten"
       ],
       "a": "Two",
       "e": "Other two là hai chậu còn thiếu, không thay cả sáu chậu oải hương."
      },
      {
       "p": "What will Bella pay including delivery if she agrees?",
       "o": [
        "46 dollars",
        "40 dollars",
        "42 dollars",
        "38 dollars"
       ],
       "a": "40 dollars",
       "e": "Bốn oải hương giá 20, hai hương thảo giá 8 và bốn bạc hà giá 12. Tổng 40 vừa đủ miễn phí giao."
      },
      {
       "p": "When should the plants arrive?",
       "o": [
        "Tuesday morning",
        "Friday evening",
        "Wednesday afternoon",
        "Thursday morning"
       ],
       "a": "Thursday morning",
       "e": "Slot will not change giữ lịch thứ Năm trong đơn. Thứ Ba chỉ là hạn xác nhận."
      }
     ],
     "start": 95
    }
   ],
   "n": 100
  }
 ]
})
}
