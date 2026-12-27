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
