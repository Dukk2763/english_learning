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
