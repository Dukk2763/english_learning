// Stable keys 0–359 belong to the original flashcards.
const flashTopics=[...topics,...picTopics.slice(0,300).map((t,i)=>({...t,course:Math.max(0,picLevel(i)-1)}))]
for(const w of picWords.slice(0,3000))deck.push({...w,key:360+w.id,t:45+w.t,topic:flashTopics[45+w.t],photo:w.id})
for(const w of picWords){
 if(picProgress.known[w.id]&&!learning.cards[picDeckKey(w.id)])learning.cards[picDeckKey(w.id)]={stage:1,day:dayKey()}
}
const patternTopics=addPatternCards()
// Append after patterns to preserve existing spaced repetition and bookmark IDs.
for(const block of `0|Đi lại trong thành phố
miss my stop|đi quá trạm|I was reading and nearly missed my stop.
get off at the next stop|xuống ở trạm kế tiếp|We need to get off at the next stop.
flag down a taxi|vẫy taxi|Can you flag down a taxi while I get the bags?
take the scenic route|đi đường có cảnh đẹp|Let's take the scenic route past the lake.
change buses|đổi xe buýt|You'll have to change buses at the hospital.
give someone a lift|cho ai đi nhờ xe|Could you give me a lift to the station?
cross at the lights|sang đường ở chỗ có đèn tín hiệu|It's easier to cross at the lights.
get stuck in traffic|bị kẹt xe|We got stuck in traffic on the way back.
a return fare|giá vé khứ hồi|Is that a return fare or just one way?
within walking distance|trong khoảng cách đi bộ được|The beach is within walking distance of our hotel.
#0|Trò chuyện với bạn bè
catch up with someone|hỏi thăm sau thời gian xa cách|I caught up with Linh over coffee.
drop me a line|nhắn cho mình vài dòng|Drop me a line when you get to London.
make it up to someone|bù đắp cho ai|I'm sorry I missed dinner. Let me make it up to you.
give me a minute|cho mình một phút|Give me a minute to find my keys.
count me in|cho mình tham gia với|A picnic on Sunday? Count me in!
it's up to you|tùy bạn quyết định|I like both films, so it's up to you.
that sounds like fun|nghe vui đấy|A night at the fair? That sounds like fun.
take your time|cứ thong thả|Take your time. The train isn't due for an hour.
keep in touch|giữ liên lạc|We still keep in touch by email.
feel free to ask|cứ tự nhiên hỏi|If the map is confusing, feel free to ask.
#0|Nấu ăn tại nhà
bring to the boil|đun đến khi sôi|Bring the soup to the boil, then turn down the heat.
a pinch of salt|một nhúm muối|Add a pinch of salt to the flour.
set aside|để riêng|Set aside a few berries for the top.
stir occasionally|thỉnh thoảng khuấy|Cover the pot and stir occasionally.
slice thinly|thái mỏng|Slice the cucumber thinly for the salad.
let it cool|để nguội|Let it cool before you cut it.
rinse thoroughly|rửa kỹ|Rinse the rice thoroughly in cold water.
peel the potatoes|gọt vỏ khoai tây|Will you peel the potatoes while I chop the onions?
drain the pasta|chắt nước mì Ý|Save a cup of water before you drain the pasta.
heat up leftovers|hâm lại thức ăn thừa|I'll heat up leftovers when I get home.
#0|Tình huống ở cửa hàng
try it on|mặc thử|Can I try it on before I decide?
in a different colour|với màu khác|Do you have this in a different colour?
keep the change|khỏi thối tiền|Here's ten dollars. Keep the change.
ring up a purchase|tính tiền món hàng|Could you ring up these purchases separately?
pay in cash|trả bằng tiền mặt|Can I pay in cash at this counter?
out of my price range|ngoài khả năng chi trả|That camera is out of my price range.
shop around|khảo giá nhiều nơi|It pays to shop around for a new fridge.
a good deal|món hời|We got a good deal on a second-hand sofa.
a store credit voucher|phiếu mua hàng thay tiền hoàn|I chose a store credit voucher instead of cash.
a bag for life|túi mua sắm tái sử dụng|I keep a bag for life in my backpack.
#1|TOEIC · Hợp đồng và đấu thầu
submit a bid|nộp hồ sơ dự thầu|Three local firms submitted bids for the project.
binding agreement|thỏa thuận có tính ràng buộc|Both sides have signed a binding agreement.
give written notice|thông báo bằng văn bản|Tenants must ~ by letter thirty days before moving out.
breach of contract|vi phạm hợp đồng|Late delivery could constitute a breach of contract.
subject to approval|chờ phê duyệt|The proposed budget is subject to approval.
renewal clause|điều khoản gia hạn|Please check the renewal clause on page five.
winning bidder|bên trúng thầu|The winning bidder will manage both sites.
scope of work|phạm vi công việc|Installation is outside the agreed scope of work.
contract terms|điều khoản hợp đồng|Our lawyer reviewed the contract terms yesterday.
written consent|sự đồng ý bằng văn bản|Tenants need written consent to alter the premises.
#1|TOEIC · Giao nhận và kho hàng
delivery confirmation email|thư xác nhận giao hàng|Your delivery confirmation email includes a photo of the parcel.
partial shipment|lô hàng giao một phần|We'll accept a partial shipment if the rest arrives by Friday.
freight charges|cước vận chuyển hàng hóa|The quote excludes freight charges.
await customs clearance|chờ thông quan|The trucks must ~ before crossing the border.
warehouse capacity|sức chứa của kho|New shelves have doubled our warehouse capacity.
dispatch date|ngày gửi hàng|Please confirm the dispatch date for order 51.
incoming stock|hàng mới nhập|Staff check incoming stock against the packing list.
inventory count|đợt kiểm kê|The shop will close early for an inventory count.
loading bay|khu bốc dỡ hàng|A van is blocking the loading bay.
back order|đơn chờ hàng về|The blue model is on back order until June.
#1|TOEIC · Nhân sự và quyền lợi
probationary period|thời gian thử việc|Her probationary period ends next week.
performance appraisal|đánh giá hiệu quả công việc|Bring your project notes to the performance appraisal.
flexible hours|giờ làm linh hoạt|The company offers flexible hours to parents.
annual leave entitlement|số ngày nghỉ phép năm được hưởng|Your annual leave entitlement increases after five years.
staff turnover|tỷ lệ thay đổi nhân sự|Staff turnover has fallen since the pay review.
job opening|vị trí đang tuyển|There is a job opening at our Bristol office.
internal applicant|ứng viên nội bộ|An internal applicant was selected for the role.
reference check|xác minh thông tin qua người tham chiếu|The offer depends on a satisfactory reference check.
relocation package|gói hỗ trợ chuyển nơi làm việc|The relocation package covers temporary housing.
training allowance|khoản hỗ trợ đào tạo|I used my training allowance for a bookkeeping course.
#1|TOEIC · Thư tín công việc
confirm safe receipt|xác nhận đã nhận đầy đủ|Please confirm safe receipt of both signed copies.
for your reference|để bạn tham khảo|I've attached last year's figures for your reference.
at your earliest convenience|sớm nhất khi thuận tiện|Please return the form at your earliest convenience.
copy someone in|gửi kèm thư cho ai|Could you copy me in on the reply?
follow up on|theo dõi tiếp việc|I'm writing to follow up on our conversation.
in response to|để phản hồi|I am writing in response to your advertisement.
a tentative date|ngày dự kiến|We've set a tentative date for the opening.
pending confirmation|đang chờ xác nhận|The room is on hold pending confirmation.
a revised estimate|bản dự toán đã điều chỉnh|The builder sent a revised estimate this morning.
please find attached|xin xem tệp đính kèm|Please find attached the agenda for Friday's meeting.
#2|IELTS · Đánh giá bằng chứng
anecdotal evidence|bằng chứng từ trải nghiệm cá nhân|Most of the support for this claim is anecdotal evidence.
non-response bias|sai lệch do không phản hồi|A low survey response rate may lead to non-response bias.
a representative sample|mẫu có tính đại diện|The study used a representative sample of households.
a control group|nhóm đối chứng|The researchers compared the results with those of a control group.
a confounding factor|yếu tố gây nhiễu|Age may be a confounding factor in this comparison.
a plausible explanation|lời giải thích hợp lý|Lower fares offer a plausible explanation for the increase.
empirical findings|kết quả nghiên cứu thực nghiệm|The empirical findings challenge this assumption.
a tentative conclusion|kết luận sơ bộ|We can draw only a tentative conclusion from these figures.
replicate a study|lặp lại nghiên cứu để kiểm chứng|Another team tried to replicate the study in rural schools.
a margin of error|biên độ sai số|The poll has a margin of error of three percentage points.
#2|IELTS · Mô tả biểu đồ
reach a plateau|đạt trạng thái chững lại|Sales reached a plateau in May.
peak at|đạt đỉnh ở mức|Passenger numbers peaked at two million in July.
a modest rise|mức tăng nhẹ|The final quarter saw a modest rise in output.
remain broadly stable|nhìn chung giữ ổn định|Prices remained broadly stable throughout the decade.
a sustained decrease|mức giảm kéo dài|The figures show a sustained decrease in fuel use.
narrow considerably|thu hẹp đáng kể|The gap narrowed considerably over the next five years.
slightly under a third|chưa tới một phần ba|Slightly under a third of residents chose the train.
roughly double|xấp xỉ gấp đôi|The northern figure was roughly double that of the south.
percentage point|điểm phần trăm|The rate rose by one percentage point, from 6% to 7%.
fluctuate between|dao động trong khoảng|The share fluctuated between 20% and 25%.
#2|IELTS · Đô thị và nhà ở
urban encroachment|sự lấn chiếm của đô thị|Urban encroachment threatens the wetlands.
subsidised rental housing|nhà thuê được trợ giá|The council plans to provide subsidised rental housing.
high-density housing|nhà ở mật độ cao|High-density housing can support frequent bus services.
a mixed-use development|dự án kết hợp nhiều chức năng|The old port is becoming a mixed-use development.
pedestrian access|lối tiếp cận cho người đi bộ|The design improves pedestrian access to the station.
public amenities|tiện ích công cộng|The neighbourhood lacks basic public amenities.
peak-hour gridlock|tắc nghẽn nghiêm trọng giờ cao điểm|The new rail line could ease peak-hour gridlock.
housing demand|nhu cầu nhà ở|Housing demand is rising near the university.
a commuter belt|vành đai dân cư đi làm ở trung tâm|The village now lies within London's commuter belt.
rental affordability|khả năng chi trả tiền thuê nhà|The report compares rental affordability across cities.
#2|IELTS · Giáo dục và cơ hội
educational attainment|trình độ học vấn đạt được|Educational attainment varies across age groups.
equal access to education|cơ hội tiếp cận giáo dục bình đẳng|Free transport can promote equal access to education.
workplace mentoring|hướng dẫn tại nơi làm việc|Workplace mentoring helps apprentices develop confidence.
school readiness|mức độ sẵn sàng đi học|The survey examines school readiness among five-year-olds.
a skills gap|khoảng cách kỹ năng|Local employers report a skills gap in engineering.
fee waiver|miễn lệ phí|Applicants on low incomes may qualify for a fee waiver.
peer support|sự hỗ trợ từ bạn đồng trang lứa|Peer support helps new students settle in.
a learning outcome|kết quả học tập cần đạt|Each activity is linked to a learning outcome.
evaluate competing claims|đánh giá các luận điểm đối lập|Students learn to evaluate competing claims about climate policy.
lifelong learning|học tập suốt đời|Public libraries play a part in lifelong learning.
#0|Gọi điện
put someone on hold|để người gọi chờ|She put me on hold while she checked my booking.
get cut off|bị ngắt kết nối|We got cut off halfway through the call.
speak up a little|nói to hơn một chút|Could you speak up a little? It's noisy here.
a missed call|cuộc gọi nhỡ|There's a missed call from your mum.
leave a voicemail|để lại lời nhắn thoại|I left a voicemail with my new number.
a poor signal|tín hiệu yếu|We get a poor signal in the basement.
call someone back|gọi lại cho ai|Can I call you back after lunch?
dial the wrong number|quay nhầm số|I think you've dialled the wrong number.
put the phone on speaker|bật loa ngoài điện thoại|Put the phone on speaker so Dad can hear.
the line is busy|đường dây đang bận|I've tried twice, but the line is busy.
#0|Tìm chỗ ở
a spare bedroom|phòng ngủ còn trống|Our flat has a spare bedroom for guests.
rent a flat|thuê căn hộ|We rent a flat near the station.
split the rent|chia nhau tiền thuê|The three of us split the rent equally.
move in together|dọn đến sống chung|We decided to move in together last spring.
a fully furnished room|phòng có đủ nội thất|I'm looking for a fully furnished room downtown.
bills included|đã bao gồm các hóa đơn|It's £600 a month, bills included.
a quiet neighbourhood|khu dân cư yên tĩnh|They live in a quiet neighbourhood near the river.
pay a deposit|đặt tiền cọc|Do we need to pay a deposit today?
give notice|báo trước khi rời đi|We have to give notice a month before we leave.
hand over the keys|bàn giao chìa khóa|The landlord will hand over the keys on Monday.
#0|Thời tiết và trang phục
a light drizzle|mưa phùn nhẹ|A light drizzle began as we left the station.
clear up later|trời quang hơn về sau|The weather should clear up later.
a chilly breeze|làn gió se lạnh|A chilly breeze came through the open door.
wrap up warm|mặc thật ấm|Wrap up warm for the walk home.
get soaked|bị ướt sũng|We got soaked waiting for a taxi.
a spare pair of socks|một đôi tất dự phòng|Pack a spare pair of socks for the hike.
try a size up|thử cỡ lớn hơn một nấc|These boots feel tight. Can I try a size up?
roll up your sleeves|xắn tay áo|Roll up your sleeves before you wash the dishes.
zip up your jacket|kéo khóa áo khoác|Zip up your jacket before we go outside.
dry out|khô hẳn|Leave your shoes by the door to dry out.
#0|Hỏi thăm sức khỏe
a sore throat|đau họng|I woke up with a sore throat.
a runny nose|sổ mũi|My little boy has a runny nose today.
feel dizzy|cảm thấy chóng mặt|I feel dizzy when I stand up too quickly.
lose my voice|bị mất tiếng|I lost my voice after the concert.
a blocked nose|nghẹt mũi|It's hard to sleep with a blocked nose.
take a sick day|nghỉ ốm một ngày|I took a sick day on Monday.
feel worn out|cảm thấy kiệt sức|I feel worn out after that long journey.
a routine check-up|buổi khám định kỳ|I'm here for a routine check-up.
go outside for some air|ra ngoài hít thở|Let's go outside for some air.
back on my feet|khỏe lại sau khi ốm|It took a week to get back on my feet.
#0|Ngày đầu đi học
hand in homework|nộp bài tập về nhà|We hand in homework every Friday.
borrow a pencil|mượn bút chì|May I borrow a pencil for the test?
sit in the front row|ngồi hàng đầu|I sit in the front row so I can see the board.
pair up with someone|ghép cặp với ai|Pair up with someone you haven't worked with before.
take turns reading|thay nhau đọc|We take turns reading the story aloud.
look up a word|tra một từ|Can I look up a word in your dictionary?
ask for clarification|yêu cầu giải thích rõ hơn|I asked for clarification about the final question.
catch up on homework|làm bù bài tập|I spent Sunday catching up on homework.
a school assembly|buổi tập trung toàn trường|We sang at the school assembly this morning.
pack a lunch|chuẩn bị đồ ăn trưa mang theo|I'll pack a lunch for the trip.
#0|Giải trí cuối tuần
go for a stroll|đi dạo thong thả|We went for a stroll after dinner.
browse the stalls|xem qua các quầy hàng|We browsed the stalls at the weekend market.
have a lie-in|ngủ nướng|I like to have a lie-in on Sundays.
meet halfway|gặp nhau ở giữa đường|Let's meet halfway between our houses.
a day trip|chuyến đi trong ngày|We took a day trip to the coast.
watch the sunset|ngắm hoàng hôn|You can watch the sunset from this hill.
secure a booking|giữ chỗ thành công|You need a deposit to secure a booking.
a sold-out show|buổi diễn cháy vé|My sister found a ticket to the sold-out show.
stay up late|thức khuya|We stayed up late playing cards.
sleep over|ngủ lại nhà người khác|Can I sleep over at Sam's tonight?
#1|TOEIC · Hội nghị
a keynote address|bài phát biểu chính|The chair will deliver a keynote address at ten.
a panel discussion|buổi tọa đàm|A panel discussion will follow the film.
a breakout session|phiên thảo luận nhóm nhỏ|Choose one breakout session when you register.
name badge holder|bao đựng thẻ tên|Please return your name badge holder at the exit.
an early registration fee|phí đăng ký sớm|An early registration fee applies until May.
a seating chart|sơ đồ chỗ ngồi|The seating chart is posted beside the door.
simultaneous interpretation|phiên dịch đồng thời|The organisers provide simultaneous interpretation in Spanish.
a live demonstration|buổi trình diễn trực tiếp|We watched a live demonstration of the new scanner.
a networking reception|tiệc giao lưu nghề nghiệp|The networking reception starts at six.
conference proceedings|kỷ yếu hội nghị|The paper appears in the conference proceedings.
#1|TOEIC · Chăm sóc khách hàng
a replacement unit|thiết bị thay thế|We can send a replacement unit tomorrow.
a courtesy call|cuộc gọi hỏi thăm khách hàng|I received a courtesy call after the installation.
a recurring issue|vấn đề tái diễn|The support team identified a recurring issue.
escalate a complaint|chuyển khiếu nại lên cấp trên|I had to escalate the complaint to a supervisor.
a goodwill gesture|hành động thể hiện thiện chí|As a goodwill gesture, the hotel waived the charge.
a processing fee|phí xử lý|The bank charges a small processing fee.
a prepaid return label|nhãn gửi trả đã thanh toán cước|A prepaid return label is inside the box.
a service interruption|gián đoạn dịch vụ|We apologise for the brief service interruption.
a follow-up appointment|cuộc hẹn tiếp theo|Let's arrange a follow-up appointment for next month.
a satisfaction survey|khảo sát mức độ hài lòng|Please complete a satisfaction survey after your visit.
#1|TOEIC · Công tác
a connecting flight|chuyến bay nối chuyến|My connecting flight leaves from Gate 9.
a boarding announcement|thông báo lên máy bay|I missed the boarding announcement in the lounge.
a baggage allowance|hạn mức hành lý|Your fare includes a baggage allowance of 20 kilos.
a travel voucher|phiếu thanh toán dịch vụ du lịch|The airline offered me a travel voucher.
a corporate rate|mức giá dành cho doanh nghiệp|The hotel offers a corporate rate for our staff.
an itemised receipt|biên lai kê từng khoản|Ask the restaurant for an itemised receipt.
a business itinerary|lịch trình công tác|I added the factory tour to my business itinerary.
a mileage claim|yêu cầu thanh toán theo quãng đường|Submit a mileage claim if you drove your own car.
an overnight stay|lần lưu trú qua đêm|The visit requires an overnight stay in Leeds.
a shuttle service|dịch vụ xe đưa đón|A shuttle service links both terminals.
#1|TOEIC · Thanh toán và kế toán
a recurring payment|khoản thanh toán định kỳ|You can cancel a recurring payment in the app.
an overdue invoice|hóa đơn quá hạn|The accountant called about an overdue invoice.
a bank transfer|chuyển khoản ngân hàng|We paid the supplier by bank transfer.
a duplicate charge|khoản bị tính hai lần|I noticed a duplicate charge on my statement.
a quarterly forecast|dự báo theo quý|The finance team revised its quarterly forecast.
operating costs|chi phí vận hành|Higher fuel prices increased operating costs.
a spending cap|hạn mức chi tiêu|The department introduced a spending cap on travel.
a purchase requisition|phiếu đề nghị mua hàng|We need a purchase requisition for new desks.
an audit trail|lịch sử giao dịch phục vụ kiểm toán|The software keeps an audit trail of every change.
a tax deduction|khoản khấu trừ thuế|The accountant explained the tax deduction.
#1|TOEIC · Bảo trì
routine servicing|bảo dưỡng định kỳ|The lift is closed for routine servicing.
a faulty sensor|cảm biến bị lỗi|A faulty sensor triggered the alarm.
a spare component|linh kiện dự phòng|The engineer keeps a spare component in the van.
an equipment failure|sự cố thiết bị|An equipment failure interrupted the broadcast.
a maintenance log|nhật ký bảo trì|Record the repair in the maintenance log.
a safety inspection|đợt kiểm tra an toàn|The site passed a safety inspection last week.
a temporary shutdown|tạm ngừng hoạt động|The repair requires a temporary shutdown.
replace a worn seal|thay gioăng bị mòn|A plumber came to replace a worn seal.
a repair estimate|báo giá sửa chữa|Could you send a repair estimate by noon?
resume operations|hoạt động trở lại|We expect to resume operations on Friday.
#1|TOEIC · Kinh doanh bán lẻ
an introductory price|giá ưu đãi ra mắt|The app is available at an introductory price.
a clearance sale|đợt bán xả hàng|We bought these chairs at a clearance sale.
a bulk purchase|giao dịch mua số lượng lớn|A bulk purchase could lower the unit price.
a loyalty scheme|chương trình khách hàng thân thiết|The café launched a loyalty scheme in July.
a product range|dòng sản phẩm|The store expanded its product range last year.
a display window|cửa kính trưng bày|A new sign hangs in the display window.
a price match|chính sách bán bằng giá đối thủ|Do you offer a price match on laptops?
retail outlets|điểm bán lẻ|The company operates six retail outlets.
seasonal demand|nhu cầu theo mùa|We hired extra staff to meet seasonal demand.
a sales receipt|biên lai bán hàng|Keep the sales receipt in case you need an exchange.
#2|IELTS · Khí hậu
greenhouse gas emissions|phát thải khí nhà kính|Transport accounts for a share of greenhouse gas emissions.
a prolonged drought|hạn hán kéo dài|A prolonged drought affected grain production.
coastal erosion|xói lở bờ biển|The report maps coastal erosion over fifty years.
extreme weather events|các hiện tượng thời tiết cực đoan|The study examined three extreme weather events.
climate adaptation|thích ứng với biến đổi khí hậu|The city set aside funds for climate adaptation.
flood defences|công trình phòng chống lũ|The council plans to upgrade flood defences.
a heatwave|đợt nắng nóng|The city opened cooling centres during a heatwave.
rising sea levels|mực nước biển dâng|Rising sea levels threaten low-lying settlements.
drought-resistant crops|cây trồng chịu hạn|Farmers are testing drought-resistant crops.
climate resilience|khả năng chống chịu biến đổi khí hậu|Better drainage can improve climate resilience.
#2|IELTS · Công nghệ số
the digital divide|khoảng cách số|Public libraries can help narrow the digital divide.
data retention|việc lưu giữ dữ liệu|The policy sets limits on data retention.
algorithmic bias|thiên lệch thuật toán|The study explores algorithmic bias in hiring.
online information literacy|kỹ năng đánh giá thông tin trên mạng|The library offers classes in online information literacy.
automated decision-making|ra quyết định tự động|The agency reviewed its use of automated decision-making.
daily device usage|thời lượng dùng thiết bị hằng ngày|Parents tracked daily device usage for a week.
remote collaboration|cộng tác từ xa|Shared documents make remote collaboration easier.
a reliable connection|kết nối ổn định|Online classes require a reliable connection.
a privacy safeguard|biện pháp bảo vệ quyền riêng tư|The app includes a privacy safeguard for young users.
an emerging technology|công nghệ mới nổi|The report examines the risks of an emerging technology.
#2|IELTS · Kinh tế và việc làm
income inequality|bất bình đẳng thu nhập|The study tracks income inequality over three decades.
a living wage|mức lương đủ sống|The campaign calls for a living wage.
labour productivity|năng suất lao động|The chart compares labour productivity across sectors.
long-term employment security|sự ổn định việc làm lâu dài|The contract offers long-term employment security.
disposable income|thu nhập khả dụng|Rent absorbs half of her disposable income.
economic downturn|giai đoạn suy thoái kinh tế|Several firms closed during the economic downturn.
labour force participation|sự tham gia lực lượng lao động|The paper examines labour force participation among graduates.
a skills shortage|tình trạng thiếu nhân lực có kỹ năng|The region faces a skills shortage in construction.
career progression|sự thăng tiến nghề nghiệp|Employees want clearer paths for career progression.
employment prospects|triển vọng việc làm|Work placements can improve employment prospects.
#2|IELTS · Lập luận
challenge an assumption|chất vấn một giả định|The findings challenge an assumption about student motivation.
address a counterargument|phản hồi một ý kiến phản biện|The final paragraph addresses a counterargument about cost.
draw a parallel|chỉ ra điểm tương đồng|The author draws a parallel between cities and ecosystems.
a qualified endorsement|sự ủng hộ có điều kiện|The committee gave the plan a qualified endorsement.
a compelling case for|lập luận thuyết phục ủng hộ|The report makes a compelling case for better buses.
weigh the benefits|cân nhắc lợi ích|We must weigh the benefits against the possible costs.
a common misconception|quan niệm sai lầm phổ biến|It is a common misconception that all deserts are hot.
a practical alternative|phương án thay thế khả thi|Shared transport offers a practical alternative to driving.
an unintended consequence|hệ quả ngoài dự tính|Longer queues were an unintended consequence of the change.
a matter of debate|vấn đề còn tranh luận|The best approach remains a matter of debate.
#2|IELTS · Đa dạng sinh học
native species|loài bản địa|The project protects native species along the river.
an invasive species|loài xâm lấn|An invasive species can disrupt a local food web.
wildlife corridors|hành lang di chuyển của động vật|Wildlife corridors connect isolated forest patches.
habitat fragmentation|sự chia cắt sinh cảnh|Road construction contributes to habitat fragmentation.
ecological balance|cân bằng sinh thái|The loss of predators can alter the ecological balance.
a breeding ground|nơi sinh sản|The marsh is a breeding ground for waterbirds.
species richness|độ phong phú về số loài|Researchers measured species richness in each plot.
a protected area|khu bảo tồn|Fishing is restricted within the protected area.
rehabilitate damaged wetlands|phục hồi vùng đất ngập nước bị hư hại|Volunteers helped rehabilitate damaged wetlands.
a decline in biodiversity|suy giảm đa dạng sinh học|The survey documented a decline in biodiversity.
#2|IELTS · Xã hội và dân số
an ageing population|dân số già hóa|An ageing population changes demand for public services.
life expectancy at birth|tuổi thọ kỳ vọng khi sinh|The graph shows life expectancy at birth.
a declining birth rate|tỷ suất sinh giảm|Schools face smaller classes because of a declining birth rate.
densely settled districts|các quận đông dân cư|Buses run frequently in densely settled districts.
intergenerational mobility|sự dịch chuyển vị thế xã hội giữa các thế hệ|Education can influence intergenerational mobility.
social cohesion|sự gắn kết xã hội|Community projects may strengthen social cohesion.
a sense of belonging|cảm giác thuộc về cộng đồng|Team activities can foster a sense of belonging.
civic engagement|sự tham gia vào đời sống công dân|The survey measures civic engagement among young adults.
household composition|cơ cấu hộ gia đình|Household composition affects demand for housing.
rural depopulation|sự suy giảm dân số nông thôn|The region has experienced rural depopulation since 1990.`.split(/\r?\n#/)){
 const [header,...rows]=block.split(/\r?\n/),[course,title]=header.split('|')
 const t=flashTopics.length,topic={course:+course,title:'Cụm mới · '+title,words:[],t}
 flashTopics.push(topic)
 for(const line of rows){
  const [en,vi,example]=line.split('|')
  const w={en,vi,example,key:deck.length,t,topic}
  deck.push(w);topic.words.push(w)
 }
}
// Append new sets after the original cards so saved card IDs remain stable.
const toeicFields=[]
const fieldQuizzes=new Map()
const fieldModes=['Part 5 · Điền câu','Part 4 · Nghe','Part 7 · Đọc']
for(const block of `Nhà hàng và tiệc đặt trước
party of six|nhóm sáu khách|Could you seat a ~ by the window?
set menu|thực đơn cố định|The ~ includes three courses for one price.
dietary restrictions|yêu cầu kiêng ăn|Tell the chef about any ~ before the banquet.
mandatory service charge|phí phục vụ bắt buộc|A ten percent ~ will appear on the bill.
private dining room|phòng ăn riêng|Our ~ has a door that closes for confidential meetings.
complimentary dessert|món tráng miệng miễn phí|Birthday guests receive a ~ after dinner.
Hi, this is Rose at the Harbor Grill. The terrace is closed because of the wind. We've moved your group to the library room upstairs. Your reservation is still for seven. Please let us know by noon if anyone needs a vegetarian meal.
Why was the table moved?|Bad weather|A late arrival|A private concert|Kitchen repairs|Wind khiến sân ngoài trời phải đóng. Giờ đặt bàn vẫn giữ nguyên.
What should the caller be told about?|Special meal requests|The room number|Parking fees|A new arrival time|Cụm vegetarian meal chỉ yêu cầu ăn chay, cần báo trước trưa.
Event order • April 8 • 18 guests at $30 each. A $90 deposit has already been received. The final balance is due on arrival. Changes to the menu close two days before the event. Tax and service are included.
How much remains to be paid?|$450|$540|$630|$90|18 suất × 30 đô là 540 đô. Trừ tiền cọc 90 đô, không cộng phí phục vụ.
When is the last day to change dishes?|April 6|April 7|April 8|April 10|Lùi hai ngày từ ngày 8 theo hạn thay đổi thực đơn.

Đường sắt và chuyển tuyến
platform change|thay đổi sân ga|Listen for a ~ before boarding your train.
off-peak fare|giá vé giờ thấp điểm|Travel after rush hour to qualify for the ~.
connecting train|tàu nối chuyến|Our late arrival in York meant we missed our ~ to Leeds.
replacement bus|xe buýt chạy thay tàu|A ~ will serve stations where the track is closed.
season ticket|vé định kỳ|My monthly ~ covers unlimited trips to work.
quiet carriage|toa yên tĩnh|Please avoid phone conversations in the ~.
Passengers for Bristol, please note that the eight fifteen express will now depart from platform twelve instead of platform three. Use the footbridge next to the bakery. Passengers needing assistance can use the lift opposite the ticket office.
Where will the express leave from?|Platform 12|Platform 3|Platform 8|Platform 15|Instead of giới thiệu sân cũ. Twelve là sân khởi hành mới.
What is across from the ticket office?|A lift|A bakery|A bus stop|A bridge|Opposite diễn đạt vị trí đối diện. Tiệm bánh ở cạnh cầu đi bộ.
Weekend notice • Track work between Elm and Lake ends Sunday night. Shuttle buses run every 20 minutes from Elm's east entrance. Rail tickets are accepted. Cycles are not permitted on the shuttles. Normal rail service returns Monday.
Who cannot use the shuttle as planned?|A cyclist taking a bicycle aboard|A rail ticket holder|A passenger leaving Elm|A visitor travelling on Saturday|Cycles are not permitted cấm mang xe đạp lên xe trung chuyển.
When do trains resume?|Monday|Saturday morning|Sunday afternoon|Friday night|Công việc kết thúc tối Chủ nhật nhưng tàu chạy lại từ thứ Hai.

Khách sạn và hội nghị
early check-in|nhận phòng sớm|Our flight lands at dawn, so we requested ~.
room block|nhóm phòng giữ trước|The conference organiser reserved a ~ for delegates.
incidentals|các khoản phụ phí phát sinh|The company covers lodging but guests pay for ~ such as minibar snacks.
wake-up call|cuộc gọi báo thức|Please arrange a ~ at six tomorrow morning.
luggage storage|dịch vụ giữ hành lý|We used the hotel's ~ to leave our bags after checkout.
occupancy rate|tỷ lệ lấp đầy phòng|With nine of ten rooms occupied, the ~ is 90 percent.
Good afternoon, Ms Chen. Your suite won't be ready until three, but we can hold your suitcase at reception. The seminar has moved to the rooftop lounge. Take the lift to the sixth floor, then follow the signs.
What does the speaker offer to do?|Store a bag|Upgrade a room|Cancel a booking|Print a map|Hold your suitcase là giữ hộ va li trong lúc đợi phòng.
Where is the seminar now?|In the rooftop lounge|At reception|In a suite|At another hotel|Has moved to cho biết địa điểm mới. Quầy lễ tân chỉ là nơi giữ đồ.
Delegate rate • Book by May 12 using code FORUM. The $120 nightly rate covers breakfast for one. Parking costs $15 per night. Reservations made through travel agencies do not qualify. Both the code and a direct booking are required.
How must guests book to get the rate?|Directly with the hotel using the code|Through an agency|By purchasing breakfast|Through the parking office|Both ... and yêu cầu đủ hai điều kiện là đặt trực tiếp và dùng mã.
What would a delegate pay for two nights with parking?|$270|$240|$255|$300|Mỗi đêm 120 đô tiền phòng cộng 15 đô gửi xe. Bữa sáng đã bao gồm.

Phòng khám và lịch hẹn
follow-up appointment|lịch tái khám|The clinic scheduled a ~ to review my progress.
referral letter|giấy giới thiệu khám chuyên khoa|My family doctor wrote a ~ introducing me to the specialist.
waiting list|danh sách chờ|All slots are full, but I can add you to the ~.
health insurance card|thẻ bảo hiểm y tế|Show your ~ so we can verify your coverage.
intake form|phiếu thông tin ban đầu|New patients fill out an ~ with their contact details.
cancellation fee|phí hủy lịch|A late cancellation may incur a ~.
Hello, this is Westside Dental calling about your visit on Tuesday. A morning slot has opened up at ten. If you prefer it to your original time of four, please call us before five today. Otherwise, no action is needed.
What is being offered?|An earlier appointment|A different dentist|Free parking|A lower fee|Ten là giờ mới sớm hơn four vào buổi chiều. Cơ sở không nói đổi bác sĩ.
What should listeners do to keep their original time?|Do nothing|Call by ten|Pay a deposit|Reply by email|Otherwise là trường hợp không muốn đổi giờ. Khi đó không cần phản hồi.
Reception update • From June 1, first-time visitors should arrive 20 minutes early to complete registration. Returning visitors can check in at a kiosk unless their contact details have changed. Anyone with a new address should visit desk B.
Who should use desk B?|A returning visitor who has moved|Every new employee|All kiosk users|Someone booking online|Đổi địa chỉ là ngoại lệ với cách đăng ký ở máy tự phục vụ.
When should a new visitor arrive for a 9:40 booking?|9:20|9:40|9:00|10:00|First-time visitors cần đến trước 20 phút để làm thủ tục.

Ngân hàng và thanh toán
account holder|chủ tài khoản|Only the registered ~ may close this account.
itemised bank statement|sao kê ngân hàng chi tiết|An ~ lists every transaction for the month.
standing order|lệnh chuyển khoản định kỳ|She set up a ~ to send the same amount every Friday.
transfer fee|phí chuyển tiền|Sending money overseas incurs a small ~.
daily limit|hạn mức hằng ngày|I cannot withdraw any more until tomorrow because I reached my ~.
outstanding balance|số tiền còn nợ|After the partial payment, the ~ fell to $80.
This is a reminder from Park Street Bank. Our branch is closing at noon this Friday for staff training. The machines in the lobby will remain available throughout the afternoon. For help with a loan application, please visit the branch on Hill Road.
Why will the branch close early?|A training session|New equipment|A holiday|A power failure|For staff training nêu mục đích đóng cửa sớm. Các máy vẫn dùng được.
Where should a loan applicant go on Friday afternoon?|Hill Road|The Park Street lobby|The training room|The post office|Thông báo chỉ dẫn người cần hỗ trợ hồ sơ vay đến chi nhánh Hill Road.
Statement notice • Printed statements cost $2 per month from August. Electronic copies remain free. Switch online by July 25 to stop the August mailing. Joint accounts receive a single envelope regardless of the number of holders.
What is the monthly charge for one printed statement on a joint account?|$2|$4|$25|$0|Tài khoản chung chỉ nhận một phong bì. Phí không tính theo số chủ tài khoản.
How can customers avoid the August charge?|Switch online by July 25|Visit in August|Add an account holder|Request extra copies|Đổi sang bản điện tử trước hạn sẽ ngừng gửi thư tháng Tám.

Bán lẻ và đổi trả
proof of purchase|chứng từ mua hàng|Keep the receipt as ~ for warranty claims.
issue store credit|cấp khoản tín dụng mua hàng|Rather than refund cash, we can ~ to use next time.
return window|thời hạn đổi trả|The thirty-day ~ starts on delivery.
price match|điều chỉnh giá bằng giá đối thủ|Show us a cheaper local offer to request a ~.
clearance rack|giá treo hàng thanh lý|Last season's coats are half price on the ~.
gift receipt|biên lai quà tặng|Please include a ~ that hides the price from the recipient.
Thanks for calling West Market. The blue jacket you asked about is sold out here, but our downtown branch has one in medium. They can hold it until closing tonight. Give your surname at the counter to collect it.
What is available downtown?|A medium jacket|A large coat|A blue shirt|A pair of shoes|One thay cho blue jacket và in medium chỉ cỡ áo còn hàng.
What should the customer provide?|A family name|A receipt number|A postal code|A phone charger|Surname đồng nghĩa với family name. Khách chỉ cần đọc họ tại quầy.
Returns • Regular items can be returned for a refund within 28 days with a receipt. Discounted items may be exchanged within 14 days only. Earrings are excluded from both policies. All returned goods must be unused.
What may a customer do with an unused discounted scarf after ten days?|Exchange it|Get cash back|Return it after another month|Keep it and claim a refund|Hàng giảm giá chỉ đổi được trong 14 ngày. Mười ngày vẫn trong hạn.
Which item cannot be returned even with a receipt?|Earrings|A regular shirt|An unused coat|A full-price scarf|Excluded from both policies loại hoa tai khỏi cả hai chính sách.

Thuê nhà và quản lý tòa nhà
lease renewal|gia hạn hợp đồng thuê|Our landlord sent a ~ offer for another year.
refundable security deposit|tiền cọc bảo đảm có thể hoàn lại|You must pay a ~ that you can reclaim if nothing is damaged.
utility bills|hóa đơn điện nước|Rent excludes ~ for electricity and water.
vacant unit|căn hộ đang trống|Nobody lives in the ~ next door.
maintenance request|yêu cầu bảo trì|Submit a ~ online if the tap leaks.
notice period|thời hạn báo trước|Tenants must observe a thirty-day ~ before moving out.
Attention residents of Cedar Court. The water supply to the west wing will be interrupted tomorrow from nine until eleven while a pipe is replaced. The east wing is unaffected. The laundry room will reopen at noon after cleaning.
Who will lose water service?|West wing residents|East wing residents|Only the cleaners|Visitors to a nearby mall|Chỉ cánh phía tây mất nước. Unaffected loại phía đông.
When can residents use the laundry room again?|At noon|At nine|At eleven|At midnight|Nước có lại lúc 11 giờ nhưng phòng giặt mở sau khi vệ sinh, vào buổi trưa.
Rental listing • Studio with a monthly rent of $850, including water. Electricity is billed separately. A deposit equal to one month's rent is due along with the first month's payment at signing. A parking space is optional.
How much is required at signing without parking?|$1,700|$850|$425|$2,550|Cần trả tiền tháng đầu và cọc tương đương một tháng nên tổng là 850 nhân hai.
Which cost is included in rent?|Water|Electricity|Parking|Internet|Including water xác định dịch vụ đã nằm trong giá thuê. Điện được tính riêng.

Bảo tàng và biểu diễn
advance ticket|vé mua trước|Buy an ~ online before the concert date.
guided tour|chuyến tham quan có hướng dẫn|An art historian leads our ~ through the galleries.
sold-out performance|suất diễn đã bán hết vé|No seats remain for tonight's ~.
admission fee|phí vào cửa|The museum waives the ~ for children under six.
temporary exhibition|triển lãm ngắn hạn|The ~ closes in May and then moves to Rome.
box office|quầy bán vé|Collect your theatre tickets at the ~ near the entrance.
Welcome to the Maritime Museum. Today's talk by Captain Reed will start at two thirty, half an hour later than advertised. Please meet in the auditorium rather than the ship gallery. Show your entry ticket at the door at no additional cost.
What was the original start time?|Two o'clock|Two thirty|Three o'clock|One thirty|Giờ mới 2 giờ 30 muộn hơn nửa giờ nên lịch ban đầu là 2 giờ.
Where will the talk take place?|In the auditorium|In the ship gallery|At the ticket counter|On a boat|Rather than loại địa điểm cũ là ship gallery. Khán phòng là nơi được yêu cầu đến.
Festival pass • A weekend pass covers three film screenings. Workshops require separate booking. Pass holders get 20 percent off the usual workshop price of $25. Places are allocated in order of registration.
How much does a pass holder pay for one workshop?|$20|$5|$25|$15|Giảm 20% của 25 đô tương ứng 5 đô. Số phải trả còn 20 đô.
What determines who gets a workshop place?|Registration order|Ticket price|Number of films seen|Membership length|In order of registration nghĩa là ưu tiên theo thứ tự đăng ký.

Giao nhận và vận tải
parcel tracking number|mã theo dõi bưu kiện|Enter the ~ to see where your parcel is.
loading dock entrance|lối vào khu bốc dỡ|Drivers queue at the ~ before entering the unloading area.
delivery slot|khung giờ giao hàng|Choose a two-hour ~ when you will be at home.
packing slip|phiếu kê hàng đóng gói|Compare the contents of the box with the enclosed ~.
customs clearance|thủ tục thông quan|The imports are awaiting ~ at the border.
prepaid shipping label|nhãn vận chuyển đã trả trước phí|Use the ~ to return the parcel at no extra cost.
Hello, I'm calling from Rapid Freight. The dining tables arrived at our depot, but the chairs are still in transit. We can deliver everything together on Thursday or send the tables tomorrow at no extra charge. Please call back with your preference.
Which items have not reached the depot?|The chairs|The tables|The cabinets|The desks|In transit nghĩa là còn đang vận chuyển. Bàn đã đến kho.
Why should the listener call back?|To choose a delivery arrangement|To dispute a charge|To update a street address|To order more furniture|Preference là lựa chọn giữa giao bàn trước và giao chung cả bộ.
Order 61 • Ordered 30 lamps and 12 shades. Delivery note • Received 27 lamps and all shades on 6 July. The supplier will send the missing units within two business days. One received lamp has a cracked base and must be returned separately.
How many lamps were missing from the delivery?|3|4|1|12|Đặt 30 nhưng nhận 27. Đèn bị nứt đã nhận nên không tính là thiếu.
What must the purchaser do with the damaged item?|Send it back separately|Keep it for display|Include it in the missing count|Pay a repair fee|Returned separately là gửi trả riêng. Lịch gửi bù chỉ áp dụng số hàng thiếu.

Sản xuất và kiểm định
automated assembly line|dây chuyền lắp ráp tự động|Robots fit doors on the ~ without human assistance.
quality inspection|kiểm tra chất lượng|Each unit undergoes a ~ to detect defects.
raw materials|nguyên liệu thô|Cotton and wool are ~ used by textile mills.
production quota|chỉ tiêu sản xuất|The team exceeded its weekly ~ by fifty units.
defect rate|tỷ lệ sản phẩm lỗi|With two faulty parts per hundred, the ~ is two percent.
scheduled downtime|thời gian ngừng máy theo kế hoạch|Engineers will service the machines during Sunday's ~.
Before we start today's shift, please check the serial numbers on the valves. A supplier has recalled batch forty because the seals may leak. Place those valves in the red container. All other batches can be used as usual.
Why was a batch recalled?|Possible leaks|An incorrect price|A missing manual|A colour change|May leak chỉ khả năng bị rò. Đây là lý do nhà cung cấp thu hồi lô hàng.
What should staff do with batch forty?|Put it in a red container|Fit the valves immediately|Return every batch|Print new numbers|Those valves chỉ các van thuộc lô 40. Lô khác vẫn dùng bình thường.
Shift report • Monday output was 800 units. The Tuesday target was 10 percent higher. Tuesday's count reached 900, but 12 units failed inspection. Only approved units count towards the target.
What was Tuesday's target?|880 units|900 units|810 units|800 units|Tăng 10% trên 800 nghĩa là thêm 80. Mục tiêu là 880.
By how many units did approved output exceed the target?|8|20|12|100|900 trừ 12 lỗi còn 888 đạt chuẩn. So với 880 thì vượt 8.

Bảo hành và sửa chữa
warranty claim|yêu cầu bảo hành|Submit a ~ with the serial number if the motor fails within a year.
replacement component|linh kiện thay thế|We need a ~ to replace this faulty switch.
labour costs|chi phí nhân công|The estimate lists parts separately from ~ for the technician's time.
wear and tear|hao mòn do sử dụng|Small scratches from daily use count as normal ~.
repair estimate|báo giá sửa chữa|Ask for a written ~ before authorising the work.
loan device|thiết bị cho mượn tạm|Use this ~ while we fix your laptop, then return it.
Hi Ravi, this is Ella at Central Repairs. We found a fault in your printer's feed roller. We have the part, but we need your approval before we fit it. Check the quote in your email and reply by four for collection tomorrow.
What caused the problem?|A faulty roller|An empty ink cartridge|A power cut|A network outage|Feed roller là con lăn nạp giấy. Kỹ thuật viên đã xác định lỗi ở bộ phận này.
What is Ravi asked to do?|Approve the emailed quote|Order a replacement part|Collect the printer today|Call the manufacturer|Xưởng đã có linh kiện. Họ cần khách xem báo giá và đồng ý trước khi lắp.
Warranty terms • Parts are covered for 24 months and labour for 12 months. Accidental damage is excluded. Service record • A motor failed after 15 months due to a manufacturing fault. Parts cost $75 and labour costs $40.
What must the customer pay?|$40|$75|$115|$0|Sau 15 tháng linh kiện vẫn trong hạn 24 tháng nhưng nhân công đã hết hạn 12 tháng.
Why is the motor eligible for replacement coverage?|It has a manufacturing fault within the parts period.|It was damaged in an accident.|All repairs are free forever.|Labour coverage was extended.|Lỗi sản xuất xảy ra khi còn hạn bảo hành linh kiện. Điều khoản loại trừ tai nạn không áp dụng.

Sự kiện cộng đồng và dịch vụ công
public hearing|buổi lấy ý kiến công khai|Residents can comment on the proposed bridge at a ~.
temporary road closure|đợt đóng đường tạm thời|A ~ will stop traffic during the parade.
detour route|lộ trình đi vòng|Follow the marked ~ around the construction site.
registration deadline|hạn đăng ký|Applications received after the ~ will be rejected.
volunteer shift|ca làm tình nguyện|My unpaid Saturday ~ at the food bank lasts three hours.
rain date|ngày dự phòng nếu trời mưa|If storms cancel the picnic, the ~ is next Sunday.
This is a message for volunteers at Saturday's river cleanup. Due to flooding, meet at the sports hall instead of the riverside car park. Gloves will be provided, but bring your own water bottle. Team leaders should arrive fifteen minutes before the nine o'clock start.
Where should volunteers meet?|At the sports hall|At the car park|On the riverbank|At the library|Instead of thay điểm tập kết ở bãi xe bằng nhà thi đấu do ngập.
When should team leaders arrive?|8:45|9:00|9:15|8:15|Trưởng nhóm cần có mặt sớm 15 phút so với giờ bắt đầu 9 giờ.
Town bulletin • The outdoor market is scheduled for September 9. If severe rain is forecast, the event will move to September 16. Vendor permits remain valid for both dates. Update • The council has confirmed the postponement. Stall holders unable to attend may request a refund by September 11.
When will the market now take place?|September 16|September 9|September 11|September 10|Thông báo sau xác nhận hoãn. Đối chiếu lịch dự phòng ở bản tin đầu để tìm ngày 16.
Who may request money back?|Vendors unavailable on the new date|Every shopper|Only newly registered vendors|Anyone arriving early|Stall holders là người bán có quầy. Điều kiện hoàn tiền là không thể dự ngày mới.`.trim().split(/\n\n/)){
 const [name,...lines]=block.split('\n')
 const g=3000+toeicFields.length*3
 const t=flashTopics.length
 const topic={course:1,title:'TOEIC · '+name,t,words:[],field:g}
 const gaps=[]
 for(const line of lines.slice(0,6)){
  const [en,vi,frame]=line.split('|')
  const example=frame.replace('~',en)
  const word={en,vi,example,t,topic,key:deck.length}
  deck.push(word)
  topic.words.push(word)
  gaps.push({i:gaps.length,p:frame.replace('~','____'),a:en,note:en+' nghĩa là “'+vi+'”. '+example})
 }
 for(const q of gaps)q.o=[0,1,3,5].map(offset=>gaps[(q.i+offset)%6].a)
 flashTopics.push(topic)
 toeicFields.push(topic)
 for(let k=0;k<3;k++){
  const start=k===1?6:9
  const cards=k===0?gaps:lines.slice(start+1,start+3).map((line,i)=>{
   const [p,a,b,c,d,note]=line.split('|')
   return {i,p,a,o:[a,b,c,d],note}
  })
  fieldQuizzes.set(g+k,{name:name+' · '+fieldModes[k],course:1,skill:['Từ vựng','Nghe','Đọc hiểu'][k],
   text:k?lines[start]:'Chọn cụm từ phù hợp với ngữ cảnh từng câu.',listen:k===1,cards,field:g})
 }
}
addContextLessons()
addSituationLessons()
addAppliedPatterns()
// Append new picture topics after the original deck and all previously published structures.
for(const topic of picTopics.slice(300,371)){
 const t=flashTopics.length
 const group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
// Keep published deck and topic keys stable across releases.
function appendPatternSet(data){
 for(const block of data.split('\n@\n')){
 const [header,...lines]=block.split('\n')
 const [c,title,en,vi,tip]=header.split('|')
 const topic={course:+c,title,en:en.trim(),vi,tip,words:[],i:patternTopics.length,t:flashTopics.length}
 for(const line of lines){
  const [frame,en,vi,translation]=line.split('|')
  const w={key:deck.length,t:topic.t,topic,en,vi,frame,translation,example:frame.replace('~',en)}
  deck.push(w);topic.words.push(w)
 }
 patternTopics.push(topic);flashTopics.push(topic)
}
}
appendPatternSet(`0|Việc nhà|Would you mind …? |Bạn có phiền … không?|Would you mind đi với V-ing để nhờ ai làm gì một cách lịch sự. No, not at all nghĩa là người nghe sẵn lòng giúp.
Would you mind ~ before you go?|locking the back door|khóa cửa sau|Bạn khóa cửa sau trước khi đi giúp mình được không?
It's chilly in here. Would you mind ~?|closing the window|đóng cửa sổ|Trong này hơi lạnh. Bạn đóng cửa sổ giúp mình được không?
Would you mind ~ while I stir the soup?|setting the table|dọn bàn ăn|Bạn dọn bàn ăn trong lúc mình khuấy súp được không?
The bin is full. Would you mind ~?|taking out the rubbish|mang rác đi đổ|Thùng đầy rồi. Bạn mang rác đi đổ giúp mình nhé?
Would you mind ~ for a second? My hands are wet.|answering the door|ra mở cửa|Bạn ra mở cửa giúp mình một chút nhé? Tay mình đang ướt.
Would you mind ~ halfway through the cycle?|checking the dryer|kiểm tra máy sấy|Bạn kiểm tra máy sấy khi chạy được nửa chu trình nhé?
Would you mind ~ on your way upstairs?|carrying this basket|xách giỏ này|Tiện lên lầu, bạn xách giỏ này giúp mình nhé?
Would you mind ~ after dinner? I'll wash up.|feeding the cat|cho mèo ăn|Ăn tối xong bạn cho mèo ăn nhé? Mình sẽ rửa bát.
@
1|Quy trình bàn giao|Please refrain from …|Vui lòng tránh …|Refrain from đi với danh từ hoặc V-ing. Đây là cách yêu cầu trang trọng thường gặp trong thông báo tại nơi làm việc.
Please refrain from ~ until the audit is complete.|deleting archived messages|xóa thư đã lưu trữ|Vui lòng không xóa thư đã lưu trữ cho đến khi hoàn tất kiểm toán.
During the inspection, please refrain from ~.|moving the equipment|di chuyển thiết bị|Trong lúc kiểm tra, vui lòng không di chuyển thiết bị.
Please refrain from ~ without the owner's consent.|copying client files|sao chép hồ sơ khách hàng|Vui lòng không sao chép hồ sơ khách hàng khi chưa được chủ sở hữu đồng ý.
Until the seal is checked, please refrain from ~.|opening the crate|mở thùng hàng|Vui lòng đợi kiểm tra niêm phong xong mới mở thùng hàng.
Please refrain from ~ while the update is running.|restarting your workstation|khởi động lại máy trạm|Vui lòng không khởi động lại máy trạm khi hệ thống đang cập nhật.
For security reasons, please refrain from ~.|sharing access codes|chia sẻ mã truy cập|Vì lý do bảo mật, vui lòng không chia sẻ mã truy cập.
Please refrain from ~ until the figures are final.|circulating the draft|gửi bản dự thảo cho mọi người|Vui lòng chưa gửi bản dự thảo cho mọi người cho đến khi chốt số liệu.
In the packing area, please refrain from ~.|wearing loose jewellery|đeo trang sức lỏng lẻo|Ở khu đóng gói, vui lòng không đeo trang sức lỏng lẻo.
@
2|Đánh giá bằng chứng|It remains to be seen whether …|Vẫn chưa rõ liệu …|Whether mở một mệnh đề có chủ ngữ và động từ. Cấu trúc này nhấn mạnh kết luận còn để ngỏ chứ không phủ định tác động.
It remains to be seen whether ~ outside the capital.|the policy will work|chính sách sẽ có hiệu quả|Vẫn chưa rõ liệu chính sách sẽ có hiệu quả ngoài thủ đô hay không.
After a single trial, it remains to be seen whether ~.|the gains will last|những cải thiện sẽ kéo dài|Sau một lần thử, vẫn chưa rõ liệu những cải thiện sẽ kéo dài hay không.
It remains to be seen whether ~ once subsidies end.|demand will recover|nhu cầu sẽ phục hồi|Chưa rõ liệu nhu cầu sẽ phục hồi khi ngừng trợ cấp hay không.
It remains to be seen whether ~ in colder regions.|the seedlings can survive|cây con có thể sống sót|Chưa rõ cây con có thể sống sót ở những vùng lạnh hơn hay không.
With rents rising, it remains to be seen whether ~.|families can afford to stay|các gia đình đủ khả năng ở lại|Khi tiền thuê tăng, vẫn chưa rõ liệu các gia đình đủ khả năng ở lại hay không.
It remains to be seen whether ~ at larger scales.|the savings outweigh the costs|khoản tiết kiệm lớn hơn chi phí|Ở quy mô lớn hơn, chưa rõ liệu khoản tiết kiệm lớn hơn chi phí hay không.
Despite early success, it remains to be seen whether ~.|other teams can replicate the findings|các nhóm khác có thể tái lập kết quả|Dù bước đầu thành công, vẫn chưa rõ các nhóm khác có thể tái lập kết quả hay không.
It remains to be seen whether ~ during a drought.|the reservoir can meet demand|hồ chứa có thể đáp ứng nhu cầu|Chưa rõ hồ chứa có thể đáp ứng nhu cầu trong đợt hạn hán hay không.`)
for(const topic of picTopics.slice(371,372)){
 const t=flashTopics.length,group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
appendPatternSet(`0|Kể chuyện bất ngờ|I was about to … when …|Tôi vừa định … thì …|Be about to đi với động từ nguyên mẫu. Dùng when và quá khứ đơn cho sự việc bất ngờ xen vào.
I was about to ~ when the phone rang.|step onto the balcony|bước ra ban công|Tôi vừa định bước ra ban công thì điện thoại reo.
We were about to ~ when the lights went out.|start the game|bắt đầu trò chơi|Chúng tôi vừa định bắt đầu trò chơi thì đèn tắt.
Dad was about to ~ when he spotted a cat behind the car.|reverse out of the garage|lùi xe ra khỏi ga ra|Bố vừa định lùi xe ra khỏi ga ra thì thấy một con mèo phía sau.
I was about to ~ when I noticed the date.|throw the ticket away|vứt tấm vé đi|Tôi vừa định vứt tấm vé đi thì để ý thấy ngày in trên vé.
Mia was about to ~ when the baby woke up.|take a quick nap|chợp mắt một lát|Mia vừa định chợp mắt một lát thì em bé thức giấc.
We were about to ~ when a waiter brought dessert.|split the bill|chia tiền ăn|Chúng tôi vừa định chia tiền ăn thì nhân viên mang món tráng miệng ra.
I was about to ~ when my neighbour offered me a lift.|book a ride home|đặt xe về nhà|Tôi vừa định đặt xe về nhà thì người hàng xóm đề nghị cho tôi đi nhờ.
Ben was about to ~ when he heard footsteps.|turn the key|xoay chìa khóa|Ben vừa định xoay chìa khóa thì nghe tiếng bước chân.
@
1|Thư xác nhận|Please let us know if you require …|Vui lòng cho biết nếu quý khách cần …|Require ở đây là động từ có tân ngữ trực tiếp. Không thêm giới từ trước cụm danh từ chỉ dịch vụ.
Please let us know if you require ~ at the venue.|wheelchair access|lối đi cho xe lăn|Vui lòng cho biết nếu quý khách cần lối đi cho xe lăn tại địa điểm tổ chức.
Please let us know if you require ~ for your records.|a duplicate invoice|bản sao hóa đơn|Vui lòng cho biết nếu quý khách cần bản sao hóa đơn để lưu hồ sơ.
When booking, please let us know if you require ~.|an aisle seat|ghế cạnh lối đi|Khi đặt vé, vui lòng cho biết nếu quý khách cần ghế cạnh lối đi.
Please let us know if you require ~ before the workshop.|printed handouts|tài liệu in sẵn|Vui lòng cho biết nếu quý khách cần tài liệu in sẵn trước buổi tập huấn.
Please let us know if you require ~.|an interpreter for the interview|phiên dịch viên cho buổi phỏng vấn|Vui lòng cho biết nếu bạn cần phiên dịch viên cho buổi phỏng vấn.
Before we ship the order, please let us know if you require ~.|individual wrapping|gói riêng từng món|Trước khi chúng tôi gửi hàng, vui lòng cho biết nếu quý khách cần gói riêng từng món.
Please let us know if you require ~ for the demonstration.|a portable projector|máy chiếu di động|Vui lòng cho biết nếu quý khách cần máy chiếu di động cho buổi trình diễn.
Please let us know if you require ~ after the reception.|transport back to the hotel|xe đưa về khách sạn|Vui lòng cho biết nếu quý khách cần xe đưa về khách sạn sau tiệc chiêu đãi.
@
2|Giới hạn nghiên cứu|In the absence of …|Khi thiếu …|In the absence of theo sau bởi cụm danh từ. Dùng để nêu hạn chế của dữ liệu hoặc điều kiện nghiên cứu trước khi kết luận.
In the absence of ~, the trend is hard to interpret.|reliable baseline data|dữ liệu ban đầu đáng tin cậy|Khi thiếu dữ liệu ban đầu đáng tin cậy, khó có thể diễn giải xu hướng này.
In the absence of ~, researchers relied on oral accounts.|written testimony|lời chứng bằng văn bản|Khi thiếu lời chứng bằng văn bản, nhóm nghiên cứu dựa vào lời kể trực tiếp.
The effect is difficult to isolate in the absence of ~.|a suitable comparison group|nhóm so sánh phù hợp|Khó tách riêng tác động này khi thiếu nhóm so sánh phù hợp.
In the absence of ~, the estimate remains provisional.|independent verification|sự kiểm chứng độc lập|Khi thiếu sự kiểm chứng độc lập, con số ước tính vẫn chỉ là tạm thời.
In the absence of ~, many birds nested on rooftops.|natural nesting sites|nơi làm tổ tự nhiên|Khi thiếu nơi làm tổ tự nhiên, nhiều loài chim làm tổ trên mái nhà.
The model performs poorly in the absence of ~.|hourly rainfall measurements|số liệu lượng mưa theo giờ|Mô hình hoạt động kém khi thiếu số liệu lượng mưa theo giờ.
In the absence of ~, the two surveys cannot be compared directly.|a common definition|định nghĩa chung|Khi thiếu định nghĩa chung, không thể so sánh trực tiếp hai khảo sát.
In the absence of ~, the long-term risks remain uncertain.|extended follow-up studies|nghiên cứu theo dõi kéo dài|Khi thiếu nghiên cứu theo dõi kéo dài, các rủi ro lâu dài vẫn chưa rõ.`)
for(const topic of picTopics.slice(372,373)){
 const t=flashTopics.length,group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
appendPatternSet(`0|Nhắc việc hằng ngày|Don't forget to …|Đừng quên …|Forget to V là quên làm một việc cần làm. Forget doing lại nói đến việc không nhớ mình từng làm gì.
Don't forget to ~ before dinner.|rinse the rice|vo gạo|Đừng quên vo gạo trước bữa tối.
Please don't forget to ~ on your way home.|pick up the dry cleaning|lấy đồ giặt khô|Trên đường về nhớ lấy đồ giặt khô nhé.
Don't forget to ~ when you leave the flat.|turn off the heater|tắt máy sưởi|Đừng quên tắt máy sưởi khi ra khỏi căn hộ.
Don't forget to ~ for the picnic tomorrow.|pack some napkins|mang theo khăn giấy|Đừng quên mang theo khăn giấy cho buổi dã ngoại mai.
It's cold outside. Don't forget to ~.|put on your mittens|đeo găng tay giữ ấm|Ngoài trời lạnh đấy. Nhớ đeo găng tay giữ ấm nhé.
Don't forget to ~ after you brush your teeth.|rinse your toothbrush|rửa bàn chải đánh răng|Đừng quên rửa bàn chải đánh răng sau khi đánh răng.
Before we go, don't forget to ~.|top up the water bowl|châm thêm nước vào bát|Trước khi đi, nhớ châm thêm nước vào bát nhé.
Don't forget to ~ when the timer rings.|take the cake out|lấy bánh ra|Khi chuông hẹn giờ reo nhớ lấy bánh ra nhé.
@
1|Cam kết dịch vụ|We regret to inform you that …|Chúng tôi rất tiếc phải thông báo rằng …|Regret to inform dùng khi sắp báo tin không thuận lợi. Theo sau that là một mệnh đề đủ chủ ngữ và động từ.
We regret to inform you that ~ due to fog.|flight 806 has been delayed|chuyến bay 806 bị hoãn|Chúng tôi rất tiếc phải báo rằng chuyến bay 806 bị hoãn vì sương mù.
We regret to inform you that ~ for tonight.|all suites are booked|tất cả phòng hạng sang đã được đặt|Chúng tôi rất tiếc phải báo rằng tất cả phòng hạng sang đã được đặt cho tối nay.
We regret to inform you that ~ during transit.|your parcel was damaged|kiện hàng của quý khách bị hỏng|Chúng tôi rất tiếc phải báo rằng kiện hàng của quý khách bị hỏng khi vận chuyển.
We regret to inform you that ~ until further notice.|the terrace is closed|sân hiên đóng cửa|Chúng tôi rất tiếc phải báo rằng sân hiên đóng cửa đến khi có thông báo mới.
We regret to inform you that ~ last Friday.|the offer expired|ưu đãi đã hết hạn|Chúng tôi rất tiếc phải báo rằng ưu đãi đã hết hạn vào thứ Sáu trước.
We regret to inform you that ~ at our branch.|the model is unavailable|mẫu này không có sẵn|Chúng tôi rất tiếc phải báo rằng mẫu này không có sẵn tại chi nhánh.
We regret to inform you that ~ because of flooding.|the tour has been cancelled|chuyến tham quan đã bị hủy|Chúng tôi rất tiếc phải báo rằng chuyến tham quan đã bị hủy do ngập lụt.
We regret to inform you that ~ after inspection.|your claim was rejected|yêu cầu bồi thường của bạn đã bị từ chối|Chúng tôi rất tiếc phải báo rằng yêu cầu bồi thường của bạn đã bị từ chối sau khi kiểm tra.
@
2|Lập luận nhân quả|This may stem from …|Điều này có thể bắt nguồn từ …|Stem from đi với cụm danh từ chỉ nguyên nhân. May thể hiện đây là giả thuyết cần kiểm chứng.
Low turnout may stem from ~.|limited access to polling stations|khó tiếp cận điểm bỏ phiếu|Tỷ lệ đi bầu thấp có thể do cử tri khó tiếp cận điểm bỏ phiếu.
The discrepancy may stem from ~.|different sampling methods|phương pháp lấy mẫu khác nhau|Sự chênh lệch có thể bắt nguồn từ các phương pháp lấy mẫu khác nhau.
This seasonal pattern may stem from ~.|changes in daylight hours|thay đổi về số giờ có ánh sáng|Quy luật theo mùa này có thể bắt nguồn từ những thay đổi về số giờ có ánh sáng.
The decline in enrolment may stem from ~.|rising tuition costs|học phí tăng|Số người nhập học giảm có thể do học phí tăng.
Some of the uncertainty may stem from ~.|gaps in historical records|khoảng trống trong tư liệu lịch sử|Một phần sự bất định có thể do những khoảng trống trong tư liệu lịch sử.
The apparent improvement may stem from ~.|a change in reporting practices|thay đổi trong cách báo cáo|Mức cải thiện quan sát được có thể do thay đổi trong cách báo cáo.
Opposition to the scheme may stem from ~.|concerns about displacement|lo ngại về việc phải di dời|Việc phản đối kế hoạch có thể bắt nguồn từ lo ngại về việc phải di dời.
The delay may stem from ~.|a shortage of trained inspectors|tình trạng thiếu thanh tra viên được đào tạo|Sự chậm trễ có thể do tình trạng thiếu thanh tra viên được đào tạo.`)
for(const topic of picTopics.slice(373,374)){
 const t=flashTopics.length,group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
appendPatternSet(`0|Nhờ người khác đừng làm gì|Would you mind not doing …?|Bạn có phiền nếu tránh làm … không?|Sau mind dùng V-ing. Đặt not ngay trước V-ing để nhờ ai đó ngừng hoặc tránh một việc.
Would you mind not ~?|slamming the gate|đóng sầm cổng|Bạn đừng đóng sầm cổng được không?
Would you mind not ~ indoors?|wearing muddy boots|đi ủng dính bùn|Bạn đừng đi ủng dính bùn trong nhà được không?
Would you mind not ~ while I drive?|changing stations|đổi kênh radio|Bạn đừng đổi kênh radio khi tôi lái xe được không?
Would you mind not ~ after ten?|practising the drums|tập trống|Sau mười giờ bạn đừng tập trống được không?
Would you mind not ~ at the table?|checking your messages|kiểm tra tin nhắn|Bạn đừng kiểm tra tin nhắn trong bữa ăn được không?
Would you mind not ~ here?|feeding the pigeons|cho bồ câu ăn|Bạn đừng cho bồ câu ăn ở đây được không?
Would you mind not ~ until we land?|opening the overhead bin|mở ngăn hành lý trên cao|Bạn vui lòng tránh mở ngăn hành lý trên cao cho tới khi máy bay hạ cánh nhé?
Would you mind not ~ tonight?|inviting anyone over|mời người khác đến chơi|Tối nay bạn đừng mời người khác đến chơi được không?
@
1|Nêu điều kiện để được hoàn tiền|Be eligible for … provided that …|Đủ điều kiện nhận … miễn là …|Provided that dẫn một mệnh đề điều kiện. Dùng hiện tại đơn cho điều kiện có thể đáp ứng trong tương lai.
You are eligible for ~ provided that you return both keys.|a deposit refund|khoản hoàn tiền đặt cọc|Bạn được nhận khoản hoàn tiền đặt cọc miễn là trả lại cả hai chìa khóa.
Staff are eligible for ~ provided that they cycle to work.|a bicycle allowance|trợ cấp xe đạp|Nhân viên được nhận trợ cấp xe đạp miễn là đạp xe đi làm.
Guests are eligible for ~ provided that they book directly.|a room credit|khoản khấu trừ vào tiền phòng|Khách được hưởng khoản khấu trừ vào tiền phòng miễn là đặt trực tiếp.
You are eligible for ~ provided that your train arrives over an hour late.|a fare refund|khoản hoàn tiền vé|Bạn được nhận khoản hoàn tiền vé nếu tàu đến trễ hơn một giờ.
Shops are eligible for ~ provided that they display the full range.|a display subsidy|trợ cấp trưng bày|Cửa hàng được nhận trợ cấp trưng bày nếu bày đủ các mẫu sản phẩm.
Members are eligible for ~ provided that they renew by June.|a renewal rebate|khoản giảm phí gia hạn|Hội viên được hưởng khoản giảm phí gia hạn nếu gia hạn chậm nhất vào tháng Sáu.
Trainees are eligible for ~ provided that they pass the exam.|a tuition refund|khoản hoàn học phí|Học viên được nhận khoản hoàn học phí nếu thi đỗ.
Drivers are eligible for ~ provided that they submit receipts.|a fuel reimbursement|khoản bồi hoàn chi phí nhiên liệu|Tài xế được nhận khoản bồi hoàn chi phí nhiên liệu nếu nộp biên lai.
@
2|Giới hạn khả năng suy luận|It would be premature to infer … from …|Còn quá sớm để suy ra … từ …|Infer chỉ kết luận rút ra từ bằng chứng. Sau from nêu nguồn bằng chứng còn hạn chế.
It would be premature to infer ~ from one mild winter.|a lasting shift in climate|sự thay đổi khí hậu lâu dài|Chỉ từ một mùa đông ấm mà suy ra có sự thay đổi khí hậu lâu dài thì còn quá sớm.
It would be premature to infer ~ from ticket sales alone.|public enthusiasm for reform|sự hưởng ứng cải cách của công chúng|Còn quá sớm để suy ra sự hưởng ứng cải cách của công chúng chỉ từ doanh số bán vé.
It would be premature to infer ~ from a single survey.|a decline in trust|sự suy giảm lòng tin|Còn quá sớm để suy ra sự suy giảm lòng tin từ một cuộc khảo sát duy nhất.
It would be premature to infer ~ from this small trial.|long-term protection|khả năng bảo vệ lâu dài|Còn quá sớm để suy ra khả năng bảo vệ lâu dài từ thử nghiệm nhỏ này.
It would be premature to infer ~ from shared vocabulary.|a common linguistic origin|nguồn gốc ngôn ngữ chung|Còn quá sớm để suy ra nguồn gốc ngôn ngữ chung từ những từ vựng giống nhau.
It would be premature to infer ~ from a brief rise in rents.|a shortage of housing|tình trạng thiếu nhà ở|Còn quá sớm để suy ra tình trạng thiếu nhà ở từ một đợt tăng giá thuê ngắn ngủi.
It would be premature to infer ~ from a few empty nests.|a population collapse|sự sụt giảm nghiêm trọng của quần thể|Còn quá sớm để suy ra sự sụt giảm nghiêm trọng của quần thể từ vài chiếc tổ trống.
It would be premature to infer ~ from higher attendance.|improved learning outcomes|kết quả học tập tốt hơn|Còn quá sớm để suy ra kết quả học tập tốt hơn từ tỷ lệ đi học cao hơn.`)
for(const topic of picTopics.slice(374,375)){
 const t=flashTopics.length,group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
appendPatternSet(`0|Việc vừa kịp làm|Just in time to …|Vừa kịp để …|Just in time to đi với động từ nguyên mẫu, nhấn mạnh chỉ chậm chút nữa là lỡ. On time là đúng lịch.
We arrived just in time to ~.|catch the last ferry|đón chuyến phà cuối|Chúng tôi đến vừa kịp đón chuyến phà cuối.
I woke up just in time to ~.|turn off the oven|tắt lò nướng|Tôi tỉnh dậy vừa kịp tắt lò nướng.
She got home just in time to ~.|bring in the washing|thu quần áo phơi|Cô ấy về nhà vừa kịp thu quần áo phơi.
Dad called just in time to ~.|wish me luck|chúc tôi may mắn|Bố gọi vừa kịp chúc tôi may mắn.
We looked up just in time to ~.|see a shooting star|thấy một ngôi sao băng|Chúng tôi ngước lên vừa kịp thấy một ngôi sao băng.
I reached the checkout just in time to ~.|use my coupon|dùng phiếu giảm giá của tôi|Tôi đến quầy tính tiền vừa kịp dùng phiếu giảm giá của tôi.
He turned around just in time to ~.|catch the falling vase|đỡ chiếc bình đang rơi|Anh ấy quay lại vừa kịp đỡ chiếc bình đang rơi.
They arrived just in time to ~.|hear the opening song|nghe bài hát mở màn|Họ đến vừa kịp nghe bài hát mở màn.
@
1|Thông báo ngoại lệ|Unless otherwise stated, …|Trừ khi có quy định khác, …|Otherwise stated rút gọn từ it is otherwise stated. Mệnh đề chính nêu quy tắc áp dụng mặc định.
Unless otherwise stated, prices ~.|include service charges|đã bao gồm phí dịch vụ|Trừ khi có quy định khác, giá đã bao gồm phí dịch vụ.
Unless otherwise stated, tickets ~.|expire at midnight|hết hạn lúc nửa đêm|Trừ khi có quy định khác, vé hết hạn lúc nửa đêm.
Unless otherwise stated, all sessions ~.|take place upstairs|diễn ra trên lầu|Trừ khi có thông báo khác, mọi buổi học đều diễn ra trên lầu.
Unless otherwise stated, guests must ~.|supply their own towels|tự mang khăn tắm|Trừ khi có quy định khác, khách phải tự mang khăn tắm.
Unless otherwise stated, orders ~.|ship within two days|được gửi đi trong vòng hai ngày|Trừ khi có thông báo khác, đơn hàng được gửi đi trong vòng hai ngày.
Unless otherwise stated, fees ~.|cover all materials|bao gồm toàn bộ tiền vật liệu|Trừ khi có quy định khác, học phí bao gồm toàn bộ tiền vật liệu.
Unless otherwise stated, invoices ~.|fall due on receipt|đến hạn ngay khi nhận|Trừ khi có quy định khác, hóa đơn đến hạn ngay khi nhận.
Unless otherwise stated, applicants must ~.|submit two references|nộp hai thư giới thiệu|Trừ khi có quy định khác, ứng viên phải nộp hai thư giới thiệu.
@
2|Nhận định dựa trên giới hạn dữ liệu|Insofar as …, …|Trong chừng mực mà …, …|Insofar as giới hạn phạm vi đúng của nhận định. Sau cụm này dùng mệnh đề có chủ ngữ và động từ.
Insofar as prices ~, the subsidy has worked.|reflect local costs|phản ánh chi phí địa phương|Xét trong phạm vi giá cả phản ánh chi phí địa phương, chính sách trợ giá đã có tác dụng.
Insofar as diaries ~, they are useful to historians.|capture everyday routines|ghi lại nếp sinh hoạt hằng ngày|Nhật ký hữu ích cho sử gia ở chỗ chúng ghi lại nếp sinh hoạt hằng ngày.
Insofar as tests ~, scores can guide teachers.|measure practical skills|đo lường kỹ năng thực hành|Điểm số có thể định hướng cho giáo viên trong phạm vi bài thi đo lường kỹ năng thực hành.
Insofar as trees ~, they improve street comfort.|shade busy pavements|che mát vỉa hè đông người|Cây xanh giúp đường phố dễ chịu hơn ở chỗ chúng che mát vỉa hè đông người.
Insofar as grants ~, they encourage experimentation.|reduce financial risks|giảm rủi ro tài chính|Các khoản tài trợ khuyến khích thử nghiệm ở chỗ chúng giảm rủi ro tài chính.
Insofar as museums ~, they strengthen local identity.|document local legends|ghi lại truyền thuyết địa phương|Bảo tàng củng cố bản sắc địa phương ở chỗ chúng ghi lại truyền thuyết địa phương.
Insofar as maps ~, they can support rescue teams.|show accessible routes|thể hiện những tuyến đường có thể đi được|Bản đồ có thể hỗ trợ đội cứu hộ trong phạm vi chúng thể hiện những tuyến đường có thể đi được.
Insofar as exports ~, they can stabilise incomes.|offset seasonal losses|bù đắp tổn thất theo mùa|Xuất khẩu có thể giúp ổn định thu nhập trong chừng mực có thể bù đắp tổn thất theo mùa.`)
for(const topic of picTopics.slice(375)){
 const t=flashTopics.length,group={...topic,course:Math.max(0,picLevel(topic.words[0].t)-1)}
 flashTopics.push(group)
 for(const w of topic.words)deck.push({...w,key:picDeckKey(w.id),t,topic:group,photo:w.id})
}
function fieldHome(g){
 const index=toeicFields.findIndex(t=>t.field===g)
 const cards=toeicFields.map((t,i)=>`<details class="panel" id="field${i}" ${index===i?'open':''}>
 <summary>${i+1}. ${safe(t.title.slice(8))}</summary>
 ${t.words.map(vocabularyRow).join('')}
 <div class="filters"><button onclick="beginCards(${t.t})">Ôn 6 thẻ</button>
 ${fieldModes.map((label,k)=>`<button onclick="usageQuiz(${t.field+k})">${label}</button>`).join('')}</div></details>`)
 panelPage('/toeic-linh-vuc'+(index<0?'':'/'+g),'TOEIC theo lĩnh vực',
 link('← Khóa TOEIC','course(1)')+'<p>Học 6 cụm từ, điền 6 câu, rồi nghe thông báo và đọc văn bản ngắn. Mỗi chuyên đề có 10 câu luyện tập kèm giải thích. Bài nghe dùng giọng đọc của thiết bị.</p>'+
 cards.map((html,i)=>(i%4?'':'<h3>'+['1 · Giao tiếp và dịch vụ','2 · Giao dịch và đời sống','3 · Vận hành và thông báo'][i/4]+'</h3>')+html).join('')+
 link('Thi thử TOEIC và IELTS','examHome()'))
 if(index>=0)el('field'+index).scrollIntoView({block:'start'})
}
const cardAudio=example=>{
 const w=cardQueue[0]
 if(w.photo!=null)picListen(w.photo,example?'example':'en')
 else playExample(example?w.example:w.en)
}
const safe=escapeText
const actions=(list)=>'<div class="filters">'+list.map(([t,fn])=>`<button onclick="${fn}">${t}</button>`).join('')+'</div>'
function hub(){
 return `<section class="studyNav">${link("Nghe, đọc và viết","skillsHome()")}${link('Bảng học tập','lab()')}${link('Lịch học',"lab('plan')")}${link('Mẫu câu',"lab('sentences')")}${link('Phát âm',"lab('ipa')")}${link('Tra từ','lookupBox()')}</section>`
}
function frontPage(total,next){
 const pending=Object.values(desk.data.quizzes||{})
 const recent=pending.reduce((best,r,i)=>best<0||r.start>pending[best].start?i:best,-1)
 const z=zeroNext(),lesson=total&&next>=0?lessons[next]:null
 const courseName=lesson?names[lesson.course]:z<42?'Tiếng Anh từ số 0':names[0]
 const title=lesson?lesson.title:z<36?zeroUnits[z].title:z<42?zeroReviews[z-36][0]:'Tiếng Anh cơ bản'
 const note=lesson?lesson.type+' · '+lesson.q.length+' câu hỏi':z<36?zeroUnits[z].rule:z<42?'Đọc đoạn văn ngắn và trả lời câu hỏi.':'Bạn đã hoàn thành 42 bài nền tảng. Chọn bài tiếp theo trong khóa cơ bản.'
 const open=lesson?'intro('+next+')':'zeroOpen('+z+')'
 const tracks=[['Tiếng Anh từ số 0','Pre-A1','zeroHome()',zeroCount(),42],...names.map((n,i)=>[n,['A1 – A2','Listening & Reading','Academic'][i],'course('+i+')',count(i),groups[i].length])]
 const links=[['Phiên học 15 phút','lingoFeatures.dailySession()','Tự chọn theo điểm yếu'],['Luyện theo mốc điểm',"lab('scores')",'TOEIC · IELTS'],['Từ vựng và cấu trúc',"lab('patterns')",patternTopics.length+' bài'],['Từ vựng bằng hình ảnh','picHome()',picWords.length.toLocaleString('vi-VN')+' từ'],['Phát âm IPA',"lab('ipa')",'44 âm'],['Mẫu câu thông dụng',"lab('sentences')",'10.000 câu'],['Ôn thẻ từ','flashHome()',deck.filter(due).length+' đến hạn'],['Thi thử có tính giờ','examHome()',tests.length+' đề'],['Lịch học',"lab('plan')",'30 – 90 ngày']]
 return `<div class="front">
 <section class="studyToday" aria-label="Học hôm nay">
 <div><b>Hôm nay · ${learning.days[dayKey()]||0}/${learning.goal} lượt</b>
 <small>${deck.filter(due).length} thẻ đến hạn · ${Object.keys(learning.errors||{}).length} câu cần sửa</small></div>
 ${learning.smartDraft?'<button class="primary" onclick="lingoFeatures.dailySession()">Tiếp tục phiên học</button>':recent>=0?'<button class="primary" onclick="studyHub.resume('+recent+')">Làm tiếp · '+safe(pending[recent].title)+'</button>':'<button class="primary" onclick="lingoFeatures.dailySession()">Học 15 phút</button>'}
 <button class="link" onclick="desk.search()">Tìm học liệu</button>
 <button class="link" onclick="desk.home()">Không gian cá nhân</button></section>
 <section class="opening zeroBanner">
 <div class="lessonLead"><div class="chapter">${courseName} <span>/</span> ${lesson?'Bài '+(groups[lesson.course].indexOf(next)+1):z<42?'Bài '+(z+1)+' trong 42':'A1'}</div>
 <h1>${safe(title)}</h1><p>${safe(note)}</p>
 <div class="startLine"><button class="primary active" onclick="${open}">${total||zeroCount()?'Tiếp tục học':'Học bài đầu'} ${arrow}</button>${link('Kiểm tra đầu vào','placement()')}</div></div>
 <figure><img src="photos/10170.jpg" alt="Một cuốn sách đang mở"><figcaption><button onclick="picListen(170)" aria-label="Nghe phát âm book"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>book <span>/${picWords[170].ipa}/</span></button><button onclick="picTopic(17)">${picWords[170].vi} ${arrow}</button></figcaption></figure>
 </section>
 ${typeof lingoFeatures!=='undefined'?lingoFeatures.onboardingBannerHTML():''}
 <div class="contents"><section><div class="row"><h2>Khóa học</h2>${link('Xem tất cả','show(1)')}</div>
 ${tracks.map(([name,level,fn,done,n],i)=>`<button class="courseLine" onclick="${fn}"><span>0${i+1}</span><div><b>${name}</b><small>${level}</small><progress aria-label="Tiến độ ${name}" value="${done}" max="${n}"></progress></div><small>${done?done+'/':''}${n} ${i?'phần':'bài'}</small>${arrow}</button>`).join('')}</section>
 <section><div class="row"><h2>Tự học</h2>${link('Bảng học tập','lab()')}</div>
 ${links.slice(1).map(([name,fn,detail])=>`<button class="quickLine" onclick="${fn}">${name}<small>${detail}</small></button>`).join('')}</section></div>
 <section class="suggested">${heading('Bài học gợi ý',link('Lý thuyết và bài tập','show(5)'))}${groups.map(g=>item(g.find(k=>!done(k))??g[0])).join('')}</section></div>`
}
function examOutlook(){
 const records=learning.history||[]
 const estimates=['TOEIC','IELTS'].map(name=>{
  const max=name==='TOEIC'?100:40
  const results=records.filter(x=>x.includes(name)).map(x=>x.match(/Nghe (\d+)\/(\d+) · Đọc (\d+)\/(\d+)/)).filter(m=>m&&+m[2]===max&&+m[4]===max).slice(0,3)
  if(results.length<2)return ''
  const mean=k=>Math.round(results.reduce((n,m)=>n+Number(m[k]),0)/results.length)
  return '<p><b>'+name+'</b> · Nghe '+mean(1)+'/'+max+' · Đọc '+mean(3)+'/'+max+' ('+results.length+' lượt thi)</p>'
 }).join('')
 return estimates?'<details><summary>Dự báo số câu đúng khi thi thử</summary>'+estimates+'<small>Trung bình tối đa ba lượt gần nhất, có thể gồm đề làm lại. Không quy đổi sang điểm chính thức.</small></details>':''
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
 ${skillOverview()}
 ${examOutlook()}
 ${examWeakness()}
 ${Object.keys(learning.parts||{}).length?'<h3>Độ chính xác từng phần</h3>'+Object.entries(learning.parts).map(([id,stat])=>{const [t,j]=id.split('-').map(Number);return '<p>'+tests[t].name+' · '+partGroups(t)[j]+' · '+stat.ok+'/'+stat.n+'</p>'+track(stat.ok*4/stat.n)}).join(''):''}
 ${weak.length?'<h3>Chủ đề cần ôn</h3>'+actions(weak.slice(0,4).map(([i,n])=>[picTopics[i].title+' · '+n,'picReview('+i+')'])):''}
 ${(learning.history||[]).length?'<h3>Lịch sử thi</h3>'+learning.history.map(h=>'<p>'+safe(h)+'</p>').join(''):''}</section>`
}
// [attempts, incorrect attempts, earlier mistakes without a reliable attempt count].
function initSkillStats(){
 if(learning.skillStats)return
 learning.skillStats={}
 for(const [key,error] of Object.entries(learning.errors)){
  learning.skillStats[key]=[0,0,Number(error.times)||1]
 }
 saveLearning()
}
function skillRows(course){
 const grouped=new Map()
 for(const [key,values] of Object.entries(learning.skillStats||{})){
  if(!/^[a-z0-9:-]+$/.test(key)||!Array.isArray(values)||!values.every(Number.isSafeInteger))continue
  const [attempts,misses,prior]=values
  let q
  try{q=describeError(key)}catch{continue}
  if(q.course!==course)continue
  if(!grouped.has(q.skill))grouped.set(q.skill,{skill:q.skill,attempts:0,misses:0,pending:0,questions:[]})
  const row=grouped.get(q.skill),pending=!!learning.errors[key]
  row.attempts+=attempts
  row.misses+=misses
  if(pending)row.pending++
  row.questions.push({...q,attempts,wrong:misses+prior,pending})
 }
 const rows=[...grouped.values()]
 for(const r of rows){
  r.rate=r.attempts?1-r.misses/r.attempts:null
  r.weak=r.attempts>=5&&r.rate<0.7
  r.questions.sort((a,b)=>Number(b.pending)-Number(a.pending)||b.wrong-a.wrong)
 }
 return rows.sort((a,b)=>Number(b.weak)-Number(a.weak)||Number(!!b.pending)-Number(!!a.pending)||(a.rate??1)-(b.rate??1)||b.pending-a.pending)
}
function skillTasks(c,row,day=0){
 const {key}=row.questions[0],parts=key.split(':'),[i,m,j]=parts.slice(1).map(Number)
 const source=parts[0]
 const same=lessons.flatMap((l,n)=>l.course===c&&describeError(n+'-0').skill===row.skill?[n]:[])
 let id=day?same[(day-1)%same.length]:same.find(n=>!done(n))??same[0]
 if(key.includes('-'))id=Number(key.split('-')[0])
 if(source==='entry')id=study[diagnostic[i].index].id
 if(row.skill==='Ngữ pháp'&&(source==='band'||source==='exam'||source==='grammar')){
  const explanation=source==='band'?scoreBands[i].sections[m-1].questions[j].e:source==='exam'?tests[i].sections[m].blocks[j].qs[+parts[4]].e:grammarSteps[i][3]
  const match=study.slice(0,30).find(l=>l.course===c&&explanation.toLowerCase().includes(l.title.toLowerCase()))
  if(match)id=match.id
 }
 let lesson=id==null?['Xem lý thuyết','show(2)']:['Học · '+safe(lessons[id].title),'intro('+id+')']
 let practice=id==null?['Luyện cấu trúc',`lab('patterns',${c*20},2)`]:['Luyện bài này',`intro(${id});start()`]
 if(source==='usage'){
  lesson=['Học · '+safe(quizGroup(i).name),`returnReference(${i})`]
  practice=['Luyện '+quizGroup(i).cards.length+' câu',`usageQuiz(${i})`]
 }else if(source==='exam'){
  const block=tests[i].sections[m].blocks[j]
  const part=isToe(i)?block.part-1:m?readingType(block.qs[+parts[4]]):5+block.part
  practice=['Luyện · '+safe(partGroups(i)[part]),`lab('parts',${i},${part})`]
 }else if(source==='band'){
  practice=['Luyện '+scoreBands[i].name+' · Bộ '+Math.ceil(m/3),`lab('scores',${i},${m})`]
 }else if(source==='pic'){
  const topic=picWords[i].t
  lesson=['Học · '+safe(picTopics[topic].title),`picTopic(${topic})`]
  practice=[picModes[m],`picStart(${topic},${m})`]
 }else if(source==='pattern'){
  const topic=deck[i].topic
  lesson=['Học · '+safe(topic.title),`lab('patterns',${topic.i})`]
  practice=[patternModes[m],`lab('patterns',${topic.i},${m})`]
 }else if(source==='zero'){
  lesson=['Học · '+safe(zeroLabel(i)),`zeroOpen(${i})`]
  practice=['Luyện bài này',`zeroStart(${i})`]
 }else if(source==='drill'||source==='ipa'){
  lesson=source==='ipa'?['Xem khẩu hình',`lab('ipa',${i})`]:['Học âm',`zeroTools(${i})`]
  practice=['Luyện nghe âm',`zeroDrill(${source==='ipa'?2:i})`]
 }else if(source==='clip'){
  lesson=clips[i].l.id==null?['Luyện nghe', 'dictate('+i+')']:['Học · '+safe(clips[i].l.title),`intro(${clips[i].l.id})`]
  practice=['Chép chính tả',`dictate(${i})`]
 }else if(['read','dialog','sentences','grammar'].includes(source)){
  practice=['Luyện · '+safe(row.questions[0].title),`lab('${source}',${i},${m})`]
 }
 return [lesson,practice]
}
function skillPlan(c,row){
 const links=skillTasks(c,row)
 if(row.pending)links.push(['Ôn '+row.pending+' câu sai',`mistakes(${c},'${row.skill}')`])
 return actions(links)
}
function skillOverview(){
 return '<h3>Kỹ năng cần ôn</h3>'+names.map((name,c)=>{
  const rows=skillRows(c)
  const top=rows.find(r=>r.weak||r.pending)
  const detail=top?top.skill+' · '+(top.attempts?Math.round(top.rate*100)+'% đúng · ':'')+top.pending+' câu chưa sửa':rows.length?'Xem thống kê và gợi ý luyện tập':'Bắt đầu đánh giá kỹ năng'
  return `<button class="item" onclick="lab('insights',${c})"><span><b>${name}</b><small>${detail}</small></span>${arrow}</button>`
 }).join('')
}
function insightPage(c=0){
 if(!names[c])c=0
 const rows=skillRows(c)
 const repeated=rows.flatMap(r=>r.questions).filter(q=>q.wrong>=2).sort((a,b)=>b.wrong-a.wrong||Number(b.pending)-Number(a.pending))
 const tabs='<div class="filters">'+names.map((name,i)=>`<button class="${i===c?'active':''}" aria-pressed="${i===c}" onclick="lab('insights',${i})">${name}</button>`).join('')+'</div>'
 if(!rows.length)return tabs+'<p>Chưa có kết quả cho khóa này. Làm một bài để nhận gợi ý theo kỹ năng.</p>'+btn('Chọn bài tập','course('+c+')')
 const priority=rows.find(r=>r.weak||r.pending)
 return tabs+`<section class="panel"><h3>${priority?'Ưu tiên ôn · '+priority.skill:'Tiếp tục luyện tập'}</h3>
 <p>${priority?priority.pending+' câu chưa sửa · '+safe(priority.questions[0].title):'Bạn đã sửa hết các lỗi đang lưu của khóa này.'}</p>
 ${skillPlan(c,priority||rows[0])}</section>
 <h3>Độ chính xác theo kỹ năng</h3>
 <small>Tính cả lượt ôn. Dưới 70% đúng sau ít nhất 5 lượt được gợi ý ôn thêm. Lỗi cũ chỉ biết số lần sai được tính vào danh sách bên dưới, không tính vào tỷ lệ.</small>
 ${rows.map(r=>`<details class="panel"><summary>${r.skill} · ${r.attempts?(r.attempts-r.misses)+'/'+r.attempts+' đúng · '+Math.round(r.rate*100)+'%':'Chưa có lượt mới'} · ${r.weak?'Cần ôn thêm':r.attempts<5?'Ít dữ liệu':'Đạt từ 70%'}</summary>
 ${track(4*(r.rate||0))}<p>${r.misses} lượt sai · ${r.pending} câu chưa sửa</p>${skillPlan(c,r)}</details>`).join('')}
 <h3>Câu hay sai · ${repeated.length}</h3>
 ${repeated.length?'<small>Từng sai từ hai lần, xếp theo số lần sai. Chọn câu để luyện lại.</small>':'<p>Chưa có câu nào sai từ hai lần.</p>'}
 ${repeated.map(q=>`<button class="item" onclick="practiceFrequent('${q.key}',${c})"><span><b>${q.skill} · Sai ${q.wrong} lần</b> · ${q.pending?'Cần sửa':'✓ Đã sửa'}<small>${safe(q.title)} · ${safe(q.prompt.slice(0,135))}</small></span>${arrow}</button>`).join('')}`
}
function practiceFrequent(key,c){
 bookKeys=[key]
 bookCourse=c
 bookSkill=''
 bookPage=0
 openError(0,true)
}

const menu=[
 ['insights','Thống kê kỹ năng','Câu hay sai và gợi ý ôn theo khóa'],
 ['scores','Luyện theo mốc điểm','TOEIC 350–900+ · IELTS 4.0–8.0'],
 ['patterns','Từ vựng và cấu trúc',(patternTopics.length*8).toLocaleString('vi-VN')+' cụm từ · '+patternTopics.length+' cấu trúc · luyện đặt câu'],
 ['shadow','Shadowing','Ghi âm và so sánh nhịp với '+clips.length.toLocaleString('vi-VN')+' đoạn mẫu'],
 ['chat','Hội thoại với AI','Luyện nói hoặc viết theo 20 tình huống'],
 ['tests','Kiểm tra cuối chương và cuối khóa','Làm bài tổng hợp rồi xem lời giải'],
 ['friends','Thử thách cùng bạn','Nhiệm vụ ngày và bảng xếp hạng nhóm'],
 ['admin','Quản trị','Học liệu và tài khoản'],
 ['plan','Kế hoạch 30, 60, 90 ngày','Chọn mục tiêu, trình độ và quỹ thời gian'],
 ['ipa','44 âm tiếng Anh','Khẩu hình · nghe mẫu · phân biệt âm'],
 ['grammar','Ghép câu từng bước','Sơ đồ · tìm lỗi sai · tự sửa'],
 ['dialog','100 hội thoại','Nghe từng lượt và luyện phản xạ'],
 ['read','100 bài đọc','Pre-A1 đến B1 · kiểm tra đọc hiểu'],
 ['sentences','10.000 mẫu câu','Dịch hai chiều · chép chính tả · xếp câu'],
 ['parts','Luyện từng phần thi','TOEIC 1–7 · IELTS theo dạng câu · phân tích lỗi'],
 ['writing','IELTS Writing và Speaking','Bài mẫu · phân tích · chủ đề nói'],
 ['awl','Từ học thuật','Tra cứu từ học thuật trong ngữ cảnh'],
 ['settings','Tùy chỉnh và tài khoản','Giao diện · nghe lặp · ngoại tuyến · đồng bộ']]
function activityGuide(k,m){
 const guides={
  '':['Chọn bài cho hôm nay','Mới học thì làm Kiểm tra đầu vào. Tiếp theo, mở Lộ trình để chọn mục tiêu, học một bài rồi làm bài luyện. Cuối buổi, vào Lỗi sai để ôn lại.'],
  chat:['Tập phản xạ hội thoại','Chọn tình huống, đọc lời mở đầu rồi tự trả lời bằng tiếng Anh. Có thể gõ câu hoặc dùng mic nếu trình duyệt hỗ trợ. Đọc góp ý rồi thử nói lại.'],
  friends:['Học cùng nhóm','Đăng nhập để dùng các tính năng nhóm. Chọn nhóm, xem nhiệm vụ và thời hạn rồi hoàn thành bài luyện được giao.'],
  admin:['Quản lý lớp học','Kiểm tra lớp và danh sách học viên trước khi giao bài. Xem kết quả theo từng học viên để chọn nội dung ôn tiếp.'],
  insights:['Tìm kỹ năng cần ôn','Chọn khóa học. Mở nhóm có nhiều câu sai, xem lại lời giải rồi làm bài được gợi ý.'],
  scores:['Chọn mốc điểm và bắt đầu','Chọn TOEIC hoặc IELTS, chọn điểm mục tiêu rồi mở một bộ. Làm từng phần và xem lại các câu sai trước khi chuyển bộ.'],
  patterns:['Luyện một cấu trúc','Chọn khóa, chủ đề và bài. Đọc câu mẫu trước, sau đó đổi chế độ để chọn cụm, viết câu, nghe chép hoặc xếp cụm.'],
  shadow:['Nghe và nhại lại','Nghe một lượt, sau đó đọc cùng nhịp với câu mẫu. Cho phép dùng mic nếu muốn thu và so sánh giọng của bạn.'],
  tests:['Làm bài tổng hợp','Chọn khóa và phạm vi ôn. Đọc yêu cầu, làm từng câu rồi xem lại những lỗi cần sửa trong phần kết quả.'],
  plan:['Lập lịch ôn tập','Chọn mục tiêu, số ngày và thời gian học mỗi ngày. Mở nhiệm vụ trong ngày và đánh dấu khi đã hoàn thành.'],
  ipa:['Phân biệt hai âm','Nghe từng từ mẫu và quan sát khẩu hình. Bấm Nghe và chọn, sau đó chọn từ vừa nghe.'],
  grammar:['Viết lại cả câu cho đúng','Tìm lỗi trong câu dưới sơ đồ. Gõ lại câu đã sửa, rồi bấm Kiểm tra để xem bản dịch và quy tắc.'],
  dialog:['Luyện hội thoại','Đọc các lượt lời, nghe hội thoại rồi chú ý cách người nói đáp lại. Trả lời câu hỏi dựa trên tình huống.'],
  read:['Đọc và tìm dẫn chứng','Đọc câu hỏi, tìm chi tiết trong bài rồi trả lời. Khi xem lời giải, đối chiếu với câu chứa thông tin đó.'],
  sentences:['Luyện mẫu câu',['Đọc câu tiếng Anh, nhập bản dịch tiếng Việt rồi bấm Đối chiếu. Có thể có nhiều cách dịch đúng.','Dịch câu tiếng Việt sang tiếng Anh. Bấm Đối chiếu và so sánh cách dùng từ với câu mẫu.','Bấm Nghe, gõ lại toàn bộ câu tiếng Anh rồi bấm Kiểm tra.','Chạm vào các từ theo thứ tự để tạo câu. Có thể sửa nội dung trong ô rồi bấm Kiểm tra.'][m%4]],
  parts:['Luyện từng phần thi','Chọn kỳ thi và dạng câu hỏi. Với bài nghe, phát âm thanh trước khi chọn. Xem lời giải và bẫy thường gặp sau mỗi câu.'],
  writing:['Luyện viết và nói','Đọc đề và tự làm trước khi mở bài mẫu. So sánh cách triển khai ý và ghi lại những cụm từ có thể dùng lại.'],
  awl:['Học từ học thuật','Đọc nghĩa và câu ví dụ. Chú ý từ đứng trước và sau từ mới, sau đó tự đặt một câu dùng cùng cấu trúc.'],
  settings:['Tùy chỉnh cách học','Điều chỉnh tốc độ, số lần lặp và giọng đọc. Thử nghe một câu trước khi quay lại bài.']
 }
 const examples={
  "ipa": "ship /ʃɪp/ là tàu, sheep /ʃiːp/ là cừu. Nghe kỹ nguyên âm ở giữa.",
  "grammar": "She go to school every day. → She goes to school every day. Nhập lại cả câu vì chủ ngữ she cần goes ở hiện tại đơn.",
  "read": "Nếu bài ghi The shop closes at six, câu hỏi What time does the shop close? có dẫn chứng là at six.",
  "patterns": "used to + động từ nguyên mẫu → I used to walk to school. (Trước đây tôi thường đi bộ đến trường.)",
  "shadow": "Nghe Can I have a glass of water? rồi nhại theo từng cụm Can I have / a glass of water trước khi nói liền câu.",
  "awl": "analyse data → phân tích dữ liệu. Thử đổi sang danh từ trong data analysis.",
  "writing": "Khi nói về đi xe buýt, nêu ý rồi giải thích như I take the bus because parking is expensive.",
  "dialog": "Nghe Would you like some tea? rồi thử đáp Yes, please. hoặc No, thanks.",
  "insights": "Nếu sai nhiều câu nghe giờ giấc, hãy luyện phân biệt thirteen và thirty trước khi làm lại.",
  "plan": "Nếu có 20 phút, dành 5 phút ôn từ, 10 phút luyện nghe và 5 phút sửa lỗi.",
  "parts": "Nghe Where is the meeting? thì tìm địa điểm như In Room 3. At three là thời gian."
}
 examples.sentences=['I am hungry. → Tôi đói.','Tôi đói. → I am hungry.','Nếu nghe I am hungry, gõ I am hungry thay vì dịch sang tiếng Việt.','hungry / I / am → chạm I, am, hungry.'][m%4]
 const info=guides[k]
 const tips={
  dialog:'Khi chép lời thoại, nghe từng lượt ngắn, gõ cả câu và kiểm tra trước khi nghe lượt kế tiếp.',
  plan:'Bỏ lỡ một ngày thì mở ngày chưa hoàn thành để học bù. Xem lại kỹ năng yếu khi chọn bài ôn.',
  grammar:'Ví dụ, với She go to school, hãy nhập She goes to school, không chỉ nhập goes.',
  ipa:'Che phần chữ khi nghe lần đầu. Sau đó tự phát âm hai từ xen kẽ và nghe lại mẫu để kiểm tra.',
  read:'Với câu suy luận, tìm các chi tiết liên quan trước khi kết luận. Khi lời giải có dẫn chứng, chạm vào đó để trở lại đoạn đọc.',
  parts:'Ở TOEIC Listening Part 1 và 2, các lựa chọn có thể chỉ hiện chữ cái. Hãy nghe nội dung từng lựa chọn trong bản ghi.',
  patterns:'Khi xếp câu, chạm lần lượt vào các cụm bên dưới. Chạm cụm đã chọn để bỏ ra nếu nhầm. Ghép đủ cụm rồi bấm Kiểm tra.',
  scores:'Nếu phải tự nhập, đọc kỹ số từ và gợi ý trên màn hình. Khi bàn phím che nút kiểm tra, ẩn bàn phím rồi cuộn xuống.',
  tests:'Kiểm tra lại các câu chưa chọn trước khi nộp. Sau khi chấm, xem giải thích từng câu rồi bấm Làm lại câu sai nếu còn lỗi.',
  shadow:'Nếu trình duyệt không cho dùng mic, hãy nghe một câu, tạm dừng rồi tự nhắc lại. Chú ý trọng âm và chỗ nối âm.',
  writing:'Với bài viết, dành ít phút lập dàn ý và soát lỗi cuối bài. Với bài nói, trả lời thành tiếng trước khi đọc gợi ý.'
 }
 if(!info)return ''
 const sample=Object.hasOwn(examples,k)?'<p class="guideSample"><strong>Ví dụ</strong> · '+safe(examples[k])+'</p>':''
 if(tips[k])return helpSteps('Hướng dẫn · '+info[0],[info[1],tips[k]]).replace('</details>',()=>sample+'</details>')
 return '<details class="activityGuide"><summary>Hướng dẫn · '+safe(info[0])+'</summary><p>'+safe(info[1])+'</p>'+sample+'</details>'
}
function lab(k='',n=k==='scores'?preferredBand():0,m=0){
 if(k==='sentences'&&arguments[1]===undefined){sentencePage.order=practiceOrder(wordData.pairs.map((_,j)=>j),'sentences');n=sentencePage.order[0]}
 const changingPattern=k==='patterns'&&!!main.querySelector('.patternNav')
 page=7
 const item=menu.find(x=>x[0]===k)
 const title=item?.[1]||'Bảng học tập'
 const lastLesson=k==='patterns'?patternTopics.length-1:k==='sentences'?wordData.pairs.length-1:k==='shadow'?clips.length-1:499
 n=Math.max(0,Math.min(lastLesson,Math.floor(+n)||0));m=Math.max(0,Math.min(99,Math.floor(+m)||0))
 visit('/hoc'+(item?'/'+k+'/'+n+'/'+m:''),title)
 const body=item?({insights:insightPage,scores:scorePage,patterns:patternPage,shadow,chat:voiceChat,tests:checkpoints,friends:socialPage,admin:manageSchool,plan,settings,ipa:ipaPage,grammar:grammarPage,dialog:storyPage,read:storyPage,sentences:sentencePage,parts:partPage,writing:writingPage,awl:academicPage})[k](n,m,k):
 (typeof lingoFeatures!=='undefined'?lingoFeatures.hubSwitcherHTML('lab'):'')+'<p class="small" style="margin:-6px 0 12px">Trung tâm bài học có cấu trúc: phát âm IPA, ngữ pháp, luyện theo mục tiêu điểm và bài viết.</p>'+todayPanel()+dashboard()+'<h3>Chọn nội dung học</h3><div class="studyGrid">'+menu.filter(([key])=>!(staticSite&&['admin','friends','chat'].includes(key))&&(key!=='admin'||account?.role==='admin')).map(([key,t,d])=>`<button class="item" onclick="lab('${key}')"><span>${t}<small>${d}</small></span>${arrow}</button>`).join('')+'</div>'+actions([['Ôn thẻ','flashHome()'],['Lỗi sai','mistakes()'],['Kiểm tra đầu vào','placement()']])
 if(['read','dialog','grammar','sentences','ipa'].includes(k)&&currentPlus){
  const count={read:100,dialog:100,grammar:grammarSteps.length,sentences:wordData.pairs.length,ipa:44}[k]
  currentPlus.errorKey=[k,n%count,k==='ipa'?contrasts[n%44].indexOf(currentPlus.target)+1:k==='grammar'?0:m].join(':')
 }
 render('<div class="quiz'+(item?'':' hubWide')+'">'+back(item?'lab()':'show(0)',item?'Bảng học tập':'Trang chủ')+heading(title)+activityGuide(k,m)+(k==='read'?link('Thêm 300 bài từ thư viện kỹ năng','desk.readShelf()'):k==='dialog'?link('200 bài nghe theo vai từ đề TOEIC','desk.conversation()'):'')+body+'</div>')
 if(k==='patterns'){
  bindPattern()
  if(changingPattern&&!restoring)main.querySelector('.patternNav')?.scrollIntoView({block:'start'})
 }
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
When does the shift start?|8:30/8:00/9:30/9:00|Eight thirty gồm giờ eight và phút thirty, tức 8:30. Chọn 8:00 sẽ bỏ mất phần phút, còn 9:30 sai giờ bắt đầu ca.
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
The library ___ two study rooms.|has/have/having/had been|The library là một thư viện nên dùng has. Two study rooms là tân ngữ số nhiều, không quyết định cách chia động từ.
I usually get there ___ bus.|by/on/with/at|By bus chỉ phương tiện, không có mạo từ sau by.
There are several ___ near the door.|chairs/chair/chairs are/chairing|Several cần danh từ đếm được số nhiều.
The reading room is ___ than the café.|quieter/quiet/quietest/quietly|Than nối hai nơi đang được so sánh. Quiet chuyển thành quieter để diễn tả phòng đọc yên tĩnh hơn quán cà phê.
!Hi, this is a reminder about your library visit on Tuesday. The tour starts at ten in the morning. Meet at the desk next to the lift. Please bring a pencil for the drawing activity.
Visit day (ONE WORD)|Tuesday|On Tuesday cho biết ngày trong tuần.
Where is the meeting desk?|Beside the lift/Outside the café/In the garden|Next to the lift diễn đạt lại bằng beside the lift. Cả hai đều chỉ vị trí sát thang máy chứ không phải ngoài quán cà phê.
What should visitors bring? (ONE WORD)|pencil|Bring a pencil. Chỉ điền tên vật, bỏ mạo từ để đủ một từ.
!West Library has a small garden behind the building. Families can read there in summer. The garden closes at four, two hours before the library. Books may be taken into the garden, but food must stay inside the café.
The garden is in front of the library.|False/True/Not Given|Behind nghĩa là phía sau, trái với in front of.
When does the library close?|6 p.m./4 p.m./2 p.m.|Vườn đóng lúc bốn giờ, thư viện đóng sau đó hai giờ.
The garden has wooden seats.|Not Given/True/False|Wooden khẳng định ghế làm bằng gỗ. Bài không xác nhận vật liệu cũng không nêu vật liệu khác, vì vậy chọn Not Given thay vì False.
#IELTS 4.5|Khóa học cuối tuần|Nghe thông tin được sửa lại. Phân biệt điều trái với văn bản và điều không được nhắc đến. Nối ý bằng because và but.|6,7,1,2,0,1,3
The course begins ___ September.|in/on/at/for|Dùng in trước tháng không kèm ngày.
We stayed indoors ___ it was raining.|because/despite/because of/during|Sau chỗ trống là mệnh đề có chủ ngữ và động từ.
I enjoy ___ with other students.|working/to work/work/worked|Enjoy đi với danh động từ khi nói về hoạt động mình thích. Working with other students là làm việc với các bạn khác, không dùng to work.
Each student needs ___ apron.|an/a/some/many|Apron chữ đầu từng từ là nguyên âm và là danh từ số ít.
!Your pottery class will meet on Saturday rather than Sunday. The usual studio is being painted, so come to the hall behind the museum. The course fee includes clay, but please bring a towel.
New class day (ONE WORD)|Saturday|Rather than Sunday nghĩa là thay vì Chủ nhật. Lớp chuyển sang thứ Bảy, nên chỉ điền Saturday để đúng giới hạn một từ.
Why has the class moved?|The studio is being painted/The museum has closed/The class has grown|The studio is being painted là nguyên nhân chuyển lớp. So giới thiệu kết quả phía sau, trong khi why yêu cầu lý do ở vế trước.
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
Where are bicycles issued?|The yard/The shop/The park|Issued ở đây nghĩa là được phát cho người sử dụng. Xe đạp được phát ở sân, còn cửa hàng là nơi nhận mũ nên không chọn the shop.
Cause of the route closure (ONE WORD)|flooding|Because of flooding nêu nguyên nhân.
What colour are the alternative route signs? (ONE WORD)|orange|Orange bổ nghĩa cho signs trên đường thay thế.
!A town offered free bicycle loans to commuters for a month. Although 400 people registered, only 260 borrowed a bike. Most users lived within five kilometres of work. When the trial ended, a third of the borrowers bought a bicycle.
All registered commuters borrowed a bicycle.|False/True/Not Given|Chỉ 260 trong 400 người đăng ký thực sự mượn xe.
Which group is the fraction based on?|Borrowers/All residents/Everyone who registered|A third of the borrowers chỉ người đã mượn.
Some participants received a discount when buying a bike.|Not Given/True/False|Có mua xe nhưng bài không nêu giá hay ưu đãi.
#IELTS 5.5|Nghiên cứu thực địa|Theo dõi hai bước trong quy trình và phân biệt ý chính với ví dụ. Khi nói, nêu lý do rồi đưa ví dụ cụ thể.|7,8,1,2,4,5,3
The equipment ___ kept in a dry room.|is/are/were/have|Equipment là danh từ không đếm được, dùng is.
The samples were collected ___ hand.|by/with/under/from|By hand là cụm cố định nghĩa là làm thủ công. By chỉ phương thức lấy mẫu, còn dịch từng từ theo nghĩa vị trí sẽ dẫn đến chọn sai giới từ.
Students ___ arrive late must contact the tutor.|who/whose/whom/where|Students chỉ người. Mệnh đề sau còn thiếu chủ ngữ cho arrive, nên dùng who. Không thể bỏ đại từ làm chủ ngữ này.
Despite ___ little time, the team finished the survey.|having/have/had/has|Despite theo sau bởi V-ing hoặc danh từ.
!For tomorrow's stream survey, meet at the bridge, not the car park shown on your map. We'll measure depth first. Temperature readings can wait until the afternoon, when both groups are present. Please record the figures in pencil as ink tends to run in the rain.
Meeting point (ONE WORD)|bridge|Not the car park bác bỏ thông tin trên bản đồ.
Which measurement is planned for the afternoon?|Temperature/Depth/Speed|Temperature readings được hoãn đến chiều.
Why is pencil preferred?|Water may blur ink/Pens are expensive/Results must be erased|Ink tends to run nghĩa là mực dễ nhòe khi ướt.
!In a trial of two soil sensors, both devices gave similar readings in dry conditions. After rain, the cheaper sensor consistently recorded higher moisture levels. No independent measurement was taken, so the team could establish a difference but could not say which instrument was closer to the true value.
Which title captures the sensor comparison?|A disagreement without a clear winner/Proof that price predicts accuracy/A method for preventing rain damage|Có chênh lệch nhưng thiếu phép đo chuẩn để xác định bên chính xác.
The cheaper sensor was more accurate after rain.|Not Given/False/True|Đo ra số cao hơn không chứng minh chính xác hơn hay kém hơn.
In dry weather, the readings were similar.|True/False/Not Given|Similar readings in dry conditions xác nhận trực tiếp.
#IELTS 6.0|Thói quen học tập|Nhận biết quan điểm thay đổi và giới hạn của kết quả. Phát triển đoạn văn theo nhận định, bằng chứng và giải thích.|8,7,2,4,5,1,3
A growing body of evidence ___ this view.|supports/support/supporting/have supported|A growing body of evidence nghĩa là một tập hợp bằng chứng ngày càng lớn. Chủ ngữ chính là body số ít nên động từ hiện tại phải là supports.
Students benefit ___ regular feedback.|from/of/for/with|Students benefit from regular feedback nghĩa là sinh viên được lợi nhờ phản hồi thường xuyên. Sau động từ benefit dùng from để chỉ nguồn mang lại lợi ích.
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
The findings should be interpreted ___ caution.|with/at/under/by|Interpret with caution nghĩa là diễn giải một cách thận trọng. With + danh từ caution mô tả cách làm, tương đương trạng từ cautiously.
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
Researchers controlled for age to avoid ___ the effect.|overestimating/to overestimate/overestimate/overestimated|To trong to avoid chỉ mục đích. Riêng động từ sau avoid phải ở dạng V-ing, nên dùng overestimating để chỉ việc đánh giá quá cao.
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
The distinction is subtle, ___ significant.|yet/despite/although it/nevertheless it|Subtle nghĩa là khó nhận thấy, significant là quan trọng. Yet nối trực tiếp hai tính từ để diễn tả tuy khó nhận thấy nhưng vẫn quan trọng.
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
function scoreCases(data,name){
 return data.split(/\r?\n/).map(row=>{
  const [text,...items]=row.split('|')
  const reason=items.pop()
  const questions=items.map(item=>{
   const [p,key]=item.split('=')
   const tf={T:'True',F:'False',N:'Not Given'}[key]
   const o=tf?['True','False','Not Given']:key.split('/')
   const a=tf||o[0]
   const e=reason+(tf?{T:' Nhận định khớp thông tin được nêu.',F:' Nhận định mâu thuẫn với dữ kiện trong bài.',N:' Thiếu dữ kiện để khẳng định hoặc bác bỏ nhận định.'}[key]:'')
   return {p,o,a,e}
  })
  return {name,text,questions}
 })
}
const businessAudio=scoreCases(`Good morning. This is Eva at the front desk. Your taxi is outside the hotel. The driver has a blue cap. Please meet him at the side door.|Who is calling?=A receptionist/A pilot/A driver|What is waiting outside?=A taxi/A bus/A train|Which exit should the guest use?=Side/Rear/Main|Eva nói front desk. Taxi đã đến và side door là cửa bên hông.
Please put the clean cups on the top shelf. The plates go below them. Leave the glasses on the table for lunch.|Where do cups belong?=Above the plates/On the table/In a box|Which items stay on the table?=Glasses/Cups/Plates|Which meal is coming up?=Lunch/Dinner/Breakfast|Below them nghĩa là đĩa nằm dưới cốc. Leave là giữ nguyên vị trí.
Sam, it's Jo. I'm at the station. My train leaves at six. Could you feed the cat tonight? The food is in the fridge.|Where is Jo now?=At a station/At home/On a plane|What happens at six?=Departure/Arrival/Dinner|What does Jo need Sam to do?=Feed a pet/Buy a ticket/Call a taxi|Leaves là giờ khởi hành. Could you diễn đạt lời nhờ chăm mèo.
I ordered two black pens but got three red ones. Keep the extra pen. I'll send the correct pair by bike this afternoon.|What went wrong with the pens?=Wrong colour/No ink/Late delivery|How many black pens are due?=Two/One/Three|How will the correction arrive?=By bicycle/By mail/By car|Three là số bút đỏ giao nhầm. Pair chỉ hai chiếc đúng màu.
The lift near the bank is out of order. For the cinema upstairs, take the stairs beside the florist. Tickets are still available online.|What is out of service near the bank?=A lift/A ticket machine/A light|Which shop is next to the stairs?=A flower shop/A shoe shop/A bakery|What can cinema customers buy online?=Tickets/Flowers/Drinks|Out of order nghĩa là hỏng. Florist là cửa hàng hoa, beside là bên cạnh.
My name tag says Lee, but that's my manager. I'm Kim from sales. Can you print another one before the tour starts at noon?|Whose name was printed in error?=Lee/Kim/No name|Which team does Kim belong to?=Sales/Design/Security|What starts at midday?=A tour/A meeting/A shift|But báo hiệu thông tin đính chính. Noon đồng nghĩa với midday.
For today's tasting, we have a local cheese and two imported ones. Start with the mild local variety. Please save questions for the farmer, who joins us after the break.|How many cheeses are on offer?=Three/Two/Four|Which cheese comes first?=Local/Imported/Strongest|When can guests speak to the farmer?=After the break/Immediately/Tomorrow|Cộng một loại địa phương và hai loại nhập. Save questions nghĩa là để dành câu hỏi.
The copier is working again, but the colour cartridge won't arrive until Friday. If the client needs those charts today, use the machine in accounting.|What can the repaired copier not yet do?=Print in colour/Copy text/Scan paper and send email|What is expected on Friday?=Ink/A client/Charts|Where can staff print the charts today?=Accounting/Reception/Legal|Máy đã hoạt động nhưng thiếu mực màu. Until Friday giới hạn thời gian chờ.
I left a scarf on the coach from Oxford. It's green with a white stripe. I was sitting right behind the driver, not at the back as I said earlier.|What is the caller trying to recover?=A scarf/A wallet/A coat|What colour is the stripe?=White/Green/Blue|Where should staff search first?=Near the front/In the luggage hold/At the back|White mô tả sọc. Người gọi sửa lại vị trí, ngay sau tài xế tức gần đầu xe.
I thought the balcony seats had sold out. They had, but a school just cancelled a block of ten. I can hold four for you until the box office closes at five.|Why are seats available again?=A group withdrew/A new show opened/The hall expanded|How many tickets can this caller reserve?=Four/Ten/Five|What ends at five?=The hold/The show/The school visit|Mười ghế được trả nhưng chỉ giữ bốn ghế cho khách đến khi quầy đóng cửa.
We've moved the interview online because the applicant is abroad. The link in yesterday's invitation still works. Please send a reminder with the time in Madrid as well as the local time.|Why is the meeting virtual?=The candidate is overseas/The office is closed/The link expired|What can be reused?=An access link/A recording/A résumé|What should the reminder clarify?=Time zones/Travel costs/Room numbers|Abroad chỉ ở nước ngoài. Still works xác nhận đường dẫn cũ, as well as yêu cầu ghi cả hai giờ.
The bakery can supply the bread by eight, provided someone collects it. Their van is being serviced. I'll open the cafe, so could you go on your way in?|What is under maintenance?=A delivery vehicle/An oven/A cash register|What condition applies to the eight o'clock supply?=Self-collection/Advance payment/A smaller order|Who will unlock the cafe?=The speaker/The baker/The listener|Provided nêu điều kiện tự lấy hàng. Người nói nhận mở quán nên nhờ người nghe đi lấy.
We nearly dropped the weekend shuttle when ticket sales fell. Then the hospital offered to cover fuel costs, so we'll keep Saturday runs but suspend the quieter Sunday service.|What put the route at risk?=Falling demand/Staff shortages/Roadworks|Which expense will a partner absorb?=Fuel/Wages/Repairs|What survives the timetable change?=Saturday trips/Sunday trips/Both days|Nearly cho biết chưa hủy cả tuyến. Hỗ trợ tiền nhiên liệu chỉ đủ giữ ngày thứ Bảy.
I wouldn't send the brochure to print just yet. The prices are fine, but that photograph shows last year's packaging. I've asked design for a replacement by lunch.|Which step is postponed because of the packaging image?=Printing/Production of boxes/Pricing approval|Which detail is obsolete?=A product image/A price/A phone number|What is design expected to deliver?=A revised photo/A cost estimate/Printed copies|Wouldn't là lời khuyên hoãn in. Replacement thay cho hình bao bì cũ, không liên quan giá.
We can waive the booking fee if you move your event to a weekday. Catering is billed separately either way. Would Thursday suit you, or should I leave Saturday in place?|What incentive is offered?=A fee waiver/Free meals/Extra seats|Which charge is unaffected?=Food service/Booking/Neither|What remains undecided?=The event date/The menu price/The venue address|Either way nghĩa là cả hai phương án đều tính ăn uống. Câu hỏi cuối chưa xác nhận đổi ngày.
I know the rush order looks profitable on paper. Once we factor in overtime, though, we'd barely break even. Could we ask whether the buyer would accept staggered deliveries before we turn it down?|What undermines the margin?=Extra labour costs/Lower prices/Import duties|What does barely break even imply?=Little gain/A substantial loss/Strong returns|Which option should be explored first?=Sending goods in stages/Declining immediately/Paying a penalty|On paper đối lập với chi phí thực. Staggered là chia nhiều đợt để tránh làm thêm.
The tenant hasn't withdrawn the complaint. She simply agreed to let us inspect the flat before involving the council. Make sure the plumber records the water pressure, not just the visible damage.|What is the status of the complaint?=Still open/Withdrawn/Settled in court|What has been deferred?=Contacting the council/Inspecting the flat/Admitting the plumber|What extra evidence is required?=A pressure reading/A rent receipt/A repair invoice|Simply giới hạn điều đã đồng ý. Before cho biết thứ tự, not just yêu cầu thêm số đo.
Our supplier says the panels meet the standard cited in the tender. That's reassuring, except the insurer adopted a stricter one in May. I'd get written clearance before authorising installation.|Which requirement is reportedly met?=The tender specification/The new insurance rule/Both standards|Why is compliance uncertain?=A later rule is tougher/The tender was lost/The supplier withdrew|What does the speaker advise obtaining?=Documented approval/A fresh tender/A refund|Tiêu chuẩn dự thầu khác tiêu chuẩn bảo hiểm mới. Written clearance là chấp thuận bằng văn bản.
We could call the trial a success if renewals were our only measure. Yet most extra renewals came from accounts receiving a credit that expires next quarter. I'd hold off on a permanent rollout until we've seen what those clients do at full price.|What qualifies the apparent gain?=A temporary incentive/A reporting delay/A fall in sales|Which behaviour would be most informative?=Renewing without a credit/Opening an account/Claiming an initial offer|How does the speaker view expansion?=Premature/Unavoidable/Already approved|If giới hạn tiêu chí. Chưa biết khách có gia hạn khi hết ưu đãi nên hold off là hoãn quyết định.
The museum will lend us the sketches on the understanding that no reproductions appear in the catalogue. That needn't rule out a cover image. The artist's estate controls the portrait we already own, and its licence expressly permits print use.|Which material is excluded from the catalogue?=Copies of borrowed sketches/All portraits/All cover art|Why might a cover still be possible?=Separate rights apply/The museum waived its condition/The loan was cancelled|What use is explicitly authorised?=Printing the portrait/Selling digital sketches/Transferring ownership|Điều kiện chỉ ràng buộc phác thảo mượn. Chân dung có giấy phép in riêng, không suy rộng sang bản số.
The contractor's estimate assumes uninterrupted access. Operations can offer that only overnight, when a premium applies. Unless we can isolate one production line during the day, treating the estimate as a ceiling would be optimistic.|What assumption underlies the quote?=Continuous access/Daytime closure/Free night work|What makes the guaranteed window costly?=An overnight surcharge/Idle machinery/Material waste|What does optimistic suggest about the figure?=It may be exceeded/It is legally binding/It includes every contingency|Ca đêm đáp ứng điều kiện nhưng phát sinh phụ phí. Unless nêu cách tránh, ceiling là mức trần chưa chắc giữ được.`,'Listening')
const scoreBusinessTexts=scoreCases(`Returns desk • Appliances opened for inspection may be returned within 14 days. Once connected to a power supply, they qualify for repair only, unless a safety recall applies. Customer email • I unpacked the kettle yesterday but never plugged it in.|Which act normally ends return eligibility?=Connecting the appliance/Opening the carton/Reading the manual|What can the kettle buyer request now?=A return/Repair only/A recall notice only|What overrides the usual restriction?=A safety recall/A missing box/A discount|Opened khác connected. Khách chưa cắm điện nên vẫn trong diện trả hàng. Unless nêu ngoại lệ an toàn.
Conference brief • Rooms A and B each seat 40. Removing the partition costs $90 and reduces combined capacity by six seats for a central aisle. Registration has closed with 76 delegates. All must attend the opening together.|How many can sit in the combined room?=74/80/76|What accounts for the lost space?=An aisle/A stage/A booth|Why is removing the partition insufficient?=Two more seats are needed/The fee exceeds the budget/Registration is ongoing|Hai phòng có 80 chỗ nhưng trừ 6 còn 74. Lối đi làm thiếu hai chỗ nếu cả 76 người cùng dự.
Service update • Visitors may park free for 90 minutes with a validated receipt. Each additional half hour or part thereof costs $2. A shopper enters at 10.10 and exits at 12.15 with validation.|What grants the initial exemption?=A validated receipt/A reservation/An annual pass|How many minutes fall outside the allowance?=35/25/45|What parking charge is payable?=$4/$2/$6|Tổng 125 phút trừ 90 còn 35. Part thereof làm tròn lên hai nửa giờ tính phí.
Memo • Payroll closes at noon on the 24th. Late claims move to the next cycle unless finance caused the delay. Reply • I submitted on the 23rd. Your team misplaced the receipt, which I resent on the 25th at your request.|Who appears responsible for the delay?=Finance/The claimant/The courier|Which date marks the first submission?=The 23rd/The 24th/The 25th|Which outcome does the exception support?=Processing this cycle/Rejecting the claim/Waiting a month|Misplaced nghĩa là làm thất lạc. Mốc gửi lại không thay ngày nộp đầu, lỗi của tài chính thuộc ngoại lệ.
Rental notice • A deposit of $80 secures a bicycle. Hire costs $12 per hour. On return we subtract the fee from the deposit and release the balance. Receipt • Collected 9 am, returned noon, no damage.|What is the purpose of the $80 payment?=Security/Purchase/Insurance only|What is the hire fee for this trip?=$36/$24/$48|What amount goes back to the rider?=$44/$36/$80|Ba giờ thuê nhân 12 là 36. Balance là số dư 80 trừ 36, không phải tiền thuê.
Training policy • The company funds one external course per employee per year. Mandatory safety training does not count towards the limit. Alex completed safety training in March and a voluntary language course in May.|What falls outside the annual quota?=Required safety training/Language study/All online courses|When did Alex use the allowance?=May/March/Not yet|Who normally pays for a second optional course this year?=Alex/The employer/The safety trainer|Mandatory là bắt buộc nên tháng Ba được loại trừ. Khóa tự chọn tháng Năm đã dùng hết suất tài trợ.
Delivery log • Three sealed cases arrived. The packing list showed four, but the supplier confirmed that two smaller cases had been consolidated. A count of individual parts matched the invoice.|What initially suggested a shortage?=The case count/The invoice total/A broken seal|How was the discrepancy explained?=Goods were repacked/A case was stolen/The order was cut|Which check resolved the concern?=Counting the contents/Weighing the truck/Checking prices|Consolidated là gộp hai kiện thành một. Số linh kiện thực tế khớp hóa đơn nên không thiếu hàng.
Membership email • Your plan renews on 1 July. Changes need five full days to take effect. We received your downgrade request on 29 June and will credit the difference on your August bill.|What did the member request?=A cheaper plan/Cancellation/A longer contract|Why will the July charge remain unchanged?=Insufficient notice/A price freeze/A system error|How will the difference be settled?=A later bill reduction/Cash on delivery/A free year|Ngày 29 tháng Sáu cách kỳ mới chưa đủ năm ngày. Credit ở đây là trừ tiền trên hóa đơn tháng Tám.
Site rules • Helmets are required beyond the yellow line, even when machinery is idle. Escorted guests may use the glazed walkway without helmets if they stay behind the line.|What does switching off machinery change?=Nothing about helmet rules/All entry restrictions/Walkway access only|Which group has an explicit walkway exemption?=Accompanied visitors/All contractors/Unaccompanied tourists|Where does the exemption stop?=At the yellow boundary/At reception/At the car park|Even when giữ nguyên quy định khi máy dừng. Escorted và stay behind là hai điều kiện đồng thời.
Vendor quote • The base rate includes translation but excludes layout. A revised quote lists a single higher fee under publication services. The footnote retains all exclusions in the original offer unless individually withdrawn.|What did the initial fee cover?=Translation only/Layout only/Both tasks|Why is the broader label inconclusive?=Earlier exclusions survive/The quote expired/The price fell|What should the buyer seek before commissioning layout?=An explicit inclusion/A new translator/A delivery address|Tên dịch vụ rộng hơn chưa xóa điều khoản cũ. Cần xác nhận riêng phần dàn trang trước khi đặt.
Quality report • Rejects fell from 60 in April to 48 in May. Output fell from 3,000 to 2,000 units over the same period. The supervisor credits a new inspection policy introduced in mid-May.|Which measure fell by a fifth?=Rejected units/Total output/Rejection rate|What was the May rejection rate?=2.4 percent/2 percent/1.6 percent|What weakens the claim of improvement?=A higher defect proportion/Greater production/No inspection changes|Số loại bỏ giảm 12 trên 60, nhưng tỷ lệ tăng từ 2% lên 48 trên 2.000 tức 2,4%. Không thể quy công từ số tuyệt đối.
Lease clause • Tenants may sublet with prior written consent. Consent cannot be unreasonably withheld. Correspondence • The landlord acknowledged receipt of the proposal but reserved a decision pending references.|What does the acknowledgement establish?=Receipt only/Permission/Refusal|What is outstanding?=References/Payment of rent/A signed sublease|Which action would be premature?=Handing over possession/Supplying references/Requesting an update|Acknowledged receipt chỉ xác nhận đã nhận. Reserved a decision nghĩa là chưa quyết định nên chưa đủ điều kiện cho thuê lại.
Press note • The new route will operate daily in July, subject to crew availability. The online calendar displays only weekends while weekday rosters are being finalised. Unlisted dates cannot yet be booked.|What explains the limited calendar?=Pending staff schedules/Low weekday demand/A shorter season|What does daily describe?=An intended frequency/A binding guarantee/Current bookable dates|What can travellers secure at present?=Listed weekend trips/Every July departure/Weekday seats only|Subject to là có điều kiện. Lịch trực chưa chốt nên kế hoạch hằng ngày chưa phải cam kết bán vé.
Tender scoring • Price carries 40 points, service 60. Firm A earned 38 and 42 respectively. Firm B earned 31 and 51. A minimum service score of 45 applies before totals are compared.|Which bidder leads on price points?=A/B/Neither|What is B's combined score?=82/80/89|What independently disqualifies A?=A service threshold/Its total score/A missing bid|Respectively giữ đúng thứ tự tiêu chí. B có 31 cộng 51. A chỉ đạt 42 dịch vụ, dưới ngưỡng 45 dù điểm giá tốt.
Hotel audit • Average spending per occupied room rose after complimentary stays were excluded from the calculation. The hotel retained the same tariffs and recorded identical cash receipts in both months.|Which input to the average changed?=Rooms counted/Published prices/Cash collected|Why might the reported average rise?=A smaller denominator/More paid upgrades/A rate increase|What remained flat in absolute terms?=Revenue received/Reported average/Rooms in the calculation|Loại phòng miễn phí làm mẫu số nhỏ hơn trong khi tiền thu giữ nguyên. Chỉ số tăng chưa phản ánh khách chi nhiều hơn.
Shipping terms • Risk passes when the carrier collects goods. Ownership transfers only upon full payment. Tracking shows collection on Tuesday. A storm damaged the shipment on Wednesday, two days before final payment.|When did risk transfer?=Tuesday/Wednesday/Friday|Who still held title during the storm?=The seller/The buyer/The carrier|Why do the two dates differ?=Separate transfer conditions/A delayed collection/A cancelled invoice|Risk theo lúc nhận vận chuyển, title theo lúc thanh toán đủ. Thứ Tư đã chuyển rủi ro nhưng chưa chuyển quyền sở hữu.
Staff circular • Remote work is the default on Fridays. Laboratory staff must attend in person whenever samples arrive. This week the Friday consignment was brought forward by one day. No other deliveries are scheduled.|When is the consignment now due?=Thursday/Saturday/Friday|What triggers compulsory attendance?=Sample arrival/A weekly meeting/A remote request|Which arrangement applies on Friday now?=Normal remote policy/Mandatory lab duty/An extra delivery|Brought forward là chuyển sớm hơn. Hàng đến thứ Năm nên thứ Sáu không còn lý do kích hoạt ngoại lệ.
Warranty reply • We will supply the component at no charge as a gesture of goodwill. Labour remains billable. This concession does not extend the expired warranty or establish a precedent for future claims.|What is being waived?=The part price/Installation cost/All repair costs|Which expense remains with the customer?=Labour/Replacement material/An extended warranty fee|How should the offer be interpreted?=A one-off exception/A renewed guarantee/An admission of liability|Goodwill là thiện chí riêng lần này. Billable vẫn phải trả, no precedent loại trừ việc mặc nhiên áp dụng về sau.
Board extract • Directors authorised management to negotiate an acquisition up to $4 million, reserving execution to the board. The seller accepted a non-binding outline at $3.8 million. A director subsequently described the purchase as complete.|What authority was delegated?=Negotiation/Signature/Final ratification|Why does the price alone not settle the matter?=Execution was reserved/The ceiling was exceeded/The currency changed|What best describes the director's remark?=It overstates progress/It understates the price/It cancels negotiations|Hạn mức chỉ dành cho thương lượng. Reserved execution và non-binding cùng cho thấy chưa có giao dịch hoàn tất.
Audit trail • An automated alert records the time an invoice is opened, not when it reaches the server. A supplier cites a Monday alert as proof of timely delivery before Tuesday's cutoff. The recipient says it may have arrived on Sunday.|What event does the alert directly document?=Opening/Transmission/Approval|Which inference does Monday's alert support?=Receipt by Monday/Arrival only on Monday/Approval before Tuesday|How does the Sunday claim relate to the alert?=Compatible but unproven/Directly contradicted/Conclusive proof of delay|Mở thứ Hai đòi hỏi đã nhận chậm nhất hôm đó. Thư có thể đến Chủ nhật, dấu thời gian không xác nhận chính xác lúc đến.
Performance clause • Service credits apply after more than four hours of unplanned downtime in a month. Planned outages are excluded only if announced 48 hours ahead. A two-hour maintenance window announced one day ahead coincided entirely with a three-hour fault. No other outages occurred.|Why is the maintenance exclusion unavailable?=Notice was too short/The fault was planned/The window was cancelled|How much distinct downtime occurred?=Three hours/Five hours/Two hours|Why is no credit triggered?=The intervals overlap/The maintenance was exempt/The month is incomplete|Báo trước 24 giờ chưa đủ 48. Hai giờ nằm trọn trong ba giờ nên không cộng chồng, tổng chưa vượt bốn.
Recruitment review • Internal candidates filled 60 percent of vacancies this year, up from 40 percent last year. Vacancies halved. The chief executive cited the figures as evidence that more employees had moved internally than before.|Which metric rose by 20 percentage points?=The internal share/Total vacancies/Internal appointments|If last year had 100 openings, how many were filled internally this year?=30/60/40|What error underlies the executive's claim?=Confusing shares with counts/Ignoring an unchanged workforce/Equating pay with promotion|Năm trước 40 trong 100, năm nay 60% của 50 là 30. Tỷ trọng tăng nhưng số lượng giảm.
Distribution agreement • Exclusivity covers sales initiated through the distributor's portal within the region. A regional customer requested a quote by telephone, then used the portal solely to pay. The distributor seeks commission on every payment it processes.|Which stage determines exclusivity?=Initiation/Settlement/Dispatch|What role did the portal play here?=Payment only/Generating the lead/Negotiating the price|Which broader right is absent from the clause?=Commission on all processed payments/Exclusivity for qualifying sales/A territorial limit|Initiated chỉ nơi bắt đầu giao dịch. Kênh thanh toán không tự tạo quyền hưởng hoa hồng trên mọi khoản.
Forecast note • The published range assumes both factories reopen in June. An appendix models a July restart at one site, holding demand constant. Orders have since fallen. Management proposes treating the appendix as the worst possible outcome.|What differs between the two scenarios?=Restart timing/Assumed demand/Number of sites owned|Which development falls outside both assumptions about demand?=Fewer orders/An earlier reopening/Stable sales|Why is the proposed floor questionable?=Joint risks were not modelled/The appendix predicts a boom/Both factories have reopened|Phụ lục chỉ đổi thời điểm, giữ cầu cố định. Rủi ro chậm mở và giảm đơn cùng lúc chưa được mô hình hóa.
Refund procedure • A customer may choose cash in lieu of store credit where the original method is unavailable. The payment processor is temporarily offline, but queued refunds will settle automatically tomorrow. The manual does not define unavailable.|What normally substitutes for store credit under the exception?=Cash/A new purchase/A discount code|Which fact makes interpretation difficult?=The interruption is temporary/The customer lost a receipt/The payment was anonymous|What needs clarification before promising cash?=Whether delay counts as unavailability/Whether refunds exist/Whether the store accepts orders|In lieu of nghĩa là thay cho. Có thể hoàn ngày mai nên chưa rõ gián đoạn tạm thời có đủ điều kiện ngoại lệ.
Compliance memo • Branches must archive the signed original or a certified copy. A scan may circulate for internal review pending certification. An auditor found a scan in the review folder but did not inspect the archive.|What may circulate provisionally?=An uncertified scan/Only a signed original/Only a certified copy|What would establish a breach?=Neither permitted record being archived/A scan being reviewed/A copy being certified|What limits the auditor's conclusion?=The archive was not examined/The review folder was empty/The policy prohibits originals|Quy định lưu trữ khác quy định lưu hành. Thấy bản quét ở thư mục duyệt không chứng minh thiếu cả hai loại hồ sơ hợp lệ.
Procurement appeal • Bids arriving after noon are rejected unless delay is attributable solely to the agency. A network fault at the agency lasted until 12.05. The bidder's own log shows its first submission attempt at 12.02, after an internal approval delay.|Which word sets the burden for the exception?=Solely/After/Until|What does the bidder's log undermine?=Exclusive agency responsibility/The existence of a fault/The published deadline|Why would a working network alone not have ensured timely filing?=The first attempt was already late/The agency closed early/The log omitted all times|Solely yêu cầu nguyên nhân duy nhất. Dù mạng hoạt động, lần gửi đầu 12 giờ 02 vẫn đã trễ do duyệt nội bộ.`,'Reading')
const academicReadingCases=scoreCases(`Before a glacier survey, volunteers placed numbered stakes in the ice. One disappeared during a storm. Instead of guessing its position, the team used a photograph taken from a fixed platform and aligned the remaining stakes with a ridge in the distance.|What distinguished individual stakes?=Numbers/Colours/Height|Why was the photograph useful?=It preserved spatial relationships/It predicted the storm/It measured temperature|What distant feature acted as a reference?=A ridge/A road/A platform|Numbered là đánh số. Ảnh từ vị trí cố định cho phép đối chiếu cọc còn lại với sống núi ở xa.
At the community bakery, apprentices practised shaping dough using clay before working with flour. Clay could be reused throughout the week. It did not stretch like real dough, however, so final assessment always involved baking a loaf.|What material reduced waste during practice?=Clay/Flour/Wood|Which property was poorly reproduced?=Elasticity/Weight/Colour|How was competence finally judged?=By making real bread/By drawing a loaf/By reusing materials|Reused giải thích lợi ích, stretch là khả năng co giãn. However chuyển sang hạn chế khiến học viên phải làm bánh thật.
A coastal radio station asked listeners to report the first swallows of spring. Most calls arrived from the town centre. When an ornithologist visited farms, she found nests already occupied, although few farmers had telephoned.|Which season was being monitored?=Spring/Autumn/Winter|Where were reports concentrated?=In town/On farms/At sea|What did the farm visits reveal?=Birds in rarely reported locations/Empty nests everywhere/A shortage of phones|Phân biệt nguồn cuộc gọi và vị trí có chim. Nests already occupied là bằng chứng chim đã ở nông trại.
Potters used ash from local trees to glaze bowls. In a kiln, minerals in the ash reacted with the clay. Two bowls coated from the same batch emerged in different colours because one stood close to the flame, where less oxygen was available.|The glaze came from imported timber.=F|What varied within the kiln?=Oxygen supply/Clay supplier/Tree species|The darker bowl was sold first.=N|Local trái với imported. Hai bát chung mẻ nhưng điều kiện nung khác. Không có thông tin về bán hàng.
A city offered free admission to its galleries on Wednesday evenings. Total weekly attendance barely changed, although the Wednesday figure doubled. Interviews suggested that regular visitors had moved their trips from Saturday to avoid crowds.|Wednesday evening visits increased.=T|What might explain the stable weekly total?=Redistributed visits/Shorter exhibitions/More tourists|The galleries stopped opening on Saturdays.=N|Doubled xác nhận mức tăng trong một khung giờ. Khách chuyển ngày có thể giữ tổng tuần ổn định, không có lịch đóng cửa.
In an experiment on word recall, one group drew each object while another copied its name. Both groups had exactly thirty seconds per item. The drawing group remembered more objects, even when judges rated the sketches as difficult to recognise.|The artists were given additional time.=F|What was tested after the activity?=Memory for objects/Handwriting speed/Artistic training|A benefit was observed even for unclear sketches.=T|Exactly thirty seconds áp dụng cho cả hai nhóm. Lợi ích về trí nhớ vẫn có khi hình vẽ khó nhận ra.
New railway platforms were fitted with textured strips. Engineers expected them to assist travellers with limited vision. Interviews also revealed that passengers looking at their phones noticed the change underfoot before they reached the edge.|Who was the intended beneficiary?=People with impaired sight/Phone manufacturers/Railway engineers|What alerted distracted travellers?=A surface change/A loudspeaker/A flashing sign|The strips eliminated every accident.=N|Expected nêu nhóm mục tiêu. Underfoot chỉ cảm giác dưới chân. Không có số liệu tai nạn để kết luận tuyệt đối.
In a valley without reliable refrigeration, milk was turned into hard cheese soon after collection. Transporting the cheese required fewer journeys because much of the liquid had been removed. The by-product fed pigs on nearby farms.|Which local constraint encouraged processing?=Unreliable cooling/Scarce cattle/Expensive grain|Why were fewer trips necessary?=Less liquid to carry/Shorter roads/Larger vehicles|All material left after processing was discarded.=F|Refrigeration là bảo quản lạnh. Tách chất lỏng giảm khối lượng vận chuyển, phụ phẩm được dùng làm thức ăn.
Local divers mapped a wreck by photographing overlapping sections. Cloudy water prevented a single photograph of the entire vessel. Software joined matching details from neighbouring images. A scale bar in each frame allowed distances to be calculated.|What prevented a complete single view?=Poor visibility/Lack of software/Excessive speed|Why did adjacent photographs overlap?=To identify matching features/To change water depth/To record tides|Each frame included a size reference.=T|Nước đục hạn chế tầm nhìn. Các điểm trùng giúp ghép ảnh còn thanh tỷ lệ dùng để tính khoảng cách.
The first printed edition of a travel diary silently replaced regional names with their capital-city equivalents. A later editor restored the original spellings but retained the earlier punctuation. A comparison of editions therefore reveals rather different editorial priorities.|The first editor explicitly marked each substitution.=F|Which feature remained consistent across editions?=Punctuation/Place names/Spelling of regional terms|The later editor had visited the region.=N|Silently là sửa mà không đánh dấu. Retained chỉ dấu câu được giữ lại. Không có tiểu sử biên tập viên.
A hospital introduced quieter wheels on supply trolleys. Corridor sound levels fell, yet patients reported no improvement in sleep. Interviews identified the irregular timing of deliveries, rather than their average volume, as the main disturbance.|Did measured noise and reported sleep improve together?=No/Yes/Neither was measured|What would best address the interviews?=Consolidating delivery times/Installing louder wheels/Increasing corridor length|Patients were woken at identical intervals.=F|Yet tách kết quả đo và cảm nhận. Irregular timing phủ định khoảng cách đều nhau và gợi ý gom lịch giao.
An island dictionary records six verbs translated as carry. The choice depends on whether an object rests on the head, shoulder or back, among other distinctions. Early translators collapsed these alternatives into one, making accounts of work less precise.|What information may the original verb encode?=How a load is supported/The worker’s age/The price charged|The early translations increased descriptive precision.=F|All six forms are still used by children.=N|Mỗi động từ gợi tư thế mang đồ. Gộp thành một làm mất chi tiết. Không có bằng chứng về người dùng hiện nay.
A tunnel diverted stream water around a construction site. Downstream flow returned to its previous volume, but the shaded tunnel kept the water cooler. Insects that depend on accumulated warmth emerged later than in neighbouring streams.|What recovered despite the diversion?=Water volume/Insect timing/Exposure to sunlight|How did shade affect development?=It slowed heat accumulation/It increased flow/It blocked insect movement|The neighbouring streams also passed through tunnels.=N|Lưu lượng phục hồi nhưng nhiệt độ thấp hơn làm côn trùng tích nhiệt chậm. Không mô tả hạ tầng của suối lân cận.
A publisher trialled larger type in a history textbook. Readers finished individual pages faster but took longer to complete the book because the same material occupied many more pages. Comprehension scores were unchanged.|Which unit gives the opposite impression to total reading time?=Time per page/Number of chapters/Test score|The larger edition contained additional historical material.=F|What remained stable in the trial?=Understanding of content/Book length/Completion time|Same material bác bỏ việc thêm kiến thức. Đổi đơn vị từ trang sang cả sách đảo kết luận về tốc độ, điểm hiểu bài không đổi.
During a drought, a vineyard irrigated alternate rows, switching sides each week. Roots on the dry side sent chemical signals that reduced water loss through leaves. Roots on the wet side continued to supply water. The method demanded precise control of soil moisture.|Did the same rows remain dry throughout?=No/Yes/All rows stayed wet|What mediated the reduction in water loss?=Signals from dry roots/Removal of leaves/Deeper rainfall|The method cost less to install than conventional irrigation.=N|Switching sides là đổi bên. Rễ khô phát tín hiệu, rễ ướt cấp nước. Yêu cầu kỹ thuật không cho biết chi phí lắp đặt.
A museum invited residents to identify unnamed people in photographs. Several contributors independently supplied the same surname. Subsequent interviews revealed that all had consulted a single annotated copy circulating in the neighbourhood.|What initially appeared to strengthen the identification?=Agreement among contributors/A dated receipt/A studio stamp|Why does the apparent corroboration weaken?=The information shares one source/The photographs were lost/The surname was misspelled|The common surname has been proved wrong.=N|Nhiều người trả lời nhưng cùng dựa một chú thích. Thiếu độc lập làm giảm sức chứng minh, chưa chứng minh tên sai.
A school allowed students to choose between a written and an oral examination. Oral candidates achieved higher marks. They also had substantially higher marks in the previous year, when everyone sat the same written paper.|What complicates attributing gains to assessment format?=Prior differences between groups/A shorter academic year/Random allocation|The earlier examination offered both formats.=F|Which design would better isolate the format effect?=Randomly assigning comparable students/Removing written tests/Publishing only top marks|Nhóm tự chọn đã khác từ trước. Năm trước cùng thi viết. Phân ngẫu nhiên giúp giảm thiên lệch do tự chọn.
The oldest charcoal in a hearth predates the surrounding pottery by centuries. The excavators note that builders reused beams from abandoned houses as fuel. A charcoal date may therefore reflect the growth of a tree rather than the last occasion on which the hearth was lit.|Which event might the date capture most directly?=Wood formation/Pottery firing/House abandonment|What could account for the chronological gap?=Reused timber/Modern plastic/Recent flooding|The pottery was certainly made before the trees grew.=F|Than có niên đại sớm hơn đồ gốm. Gỗ cũ có thể được đốt muộn hơn rất nhiều so với thời điểm hình thành.
A review of language apps found that users who enabled reminders practised more often. When reminders were assigned by lottery, however, practice frequency barely changed. Highly motivated learners may simply have been more inclined to activate the feature.|What does the lottery comparison call into question?=A strong causal effect/User access to phones/The existence of reminders|Which factor could explain both earlier behaviours?=Motivation/Screen size/Subscription price|The randomised comparison showed a large increase.=F|Quan sát ban đầu có thể bị nhiễu bởi động lực. Khi phân ngẫu nhiên, barely changed trái với mức tăng lớn.
An apparently anonymous pamphlet contains a phrase otherwise found only in a poet’s letters. Critics attributed the pamphlet to her until a printer’s ledger showed that the same compositor had set both texts and routinely standardised expressions.|What alternative source of similarity emerges?=Editorial habits of a typesetter/A shared birthplace/A common reader|Which record altered the attribution debate?=A commercial ledger/A private diary/A library catalogue|The ledger conclusively identifies the pamphlet’s author.=N|Compositor là thợ sắp chữ. Sổ in nêu một cơ chế tạo giống nhau, chưa xác định ai viết tác phẩm.
A conservation scheme paid landowners for nesting sites. Recorded nests rose sharply inside the scheme boundary. Tracking showed that many marked adults had moved from neighbouring land, where surveys had ceased when funding was redirected.|Which distinction matters for evaluating recovery?=Relocation versus population growth/Adults versus eggs only/Private versus public payment|Why is a regional estimate difficult?=Monitoring outside stopped/All birds lost their tags/Nests were counted twice by design|Some tracked birds changed location.=T|Chim được đánh dấu đã di chuyển. Ngừng khảo sát vùng lân cận khiến mức tăng trong ranh giới không đủ để suy ra tăng toàn vùng.
A trial compared handwritten notes with typed notes. Typists recorded more words and recalled more isolated facts immediately. A week later, writers performed better on questions requiring connections across topics. No delayed test of isolated facts was administered.|Which advantage was specifically observed after a delay?=Integrating ideas/Typing speed/Recording more words|The later assessment repeated every original task.=F|Which comparison remains unresolved?=Long-term factual recall/Immediate factual recall/Volume of notes|Hai thời điểm đo các năng lực khác nhau. Không kiểm tra lại dữ kiện rời nên không biết lợi thế đó còn kéo dài không.
An economic model assumes that commuters select the cheapest route. Its predictions improved when researchers added an arbitrary cost to changing trains. Interviews indicated that the inconvenience varied sharply with platform layout, suggesting that the fitted cost was absorbing several different influences.|What did the added cost approximate?=A transfer burden/A published fare/A fuel tax|Why might the fitted value travel poorly to another city?=Station designs differ/All travellers changed jobs/Tickets became free|The researchers measured an identical inconvenience at every station.=F|Hệ số gộp nhiều ảnh hưởng của việc chuyển tàu. Bố trí sân ga khác nhau làm mức bất tiện thay đổi, khó dùng chung giá trị.
Two translations use the same number of words for kinship, yet one systematically distinguishes relatives by age and the other by lineage. A catalogue ranking languages by the size of this vocabulary assigns them equal scores.|What is lost by the catalogue’s ranking?=The distinctions encoded/The number of entries/The fact that scores match|Which contrast is explicitly described?=Age versus descent/Speech versus writing/Family versus occupation|The equal scores establish equivalent social categories.=F|Đếm từ giữ được số lượng nhưng bỏ qua tiêu chí phân loại. Lineage là dòng dõi, khác với tuổi tác.
Archaeologists found imported shells far inland. Their distribution once suggested direct journeys to the coast. Yet the average size declined steadily with distance from the sea, consistent with repeated exchanges in which traders retained the largest specimens. Neither route has been independently documented.|Which mechanism could produce the size gradient?=Selective retention during exchange/Uniform sorting at every destination/Identical shells at origin|What does consistent with imply here?=Compatibility without proof/Definitive exclusion/Direct observation|There are independent records establishing the inland journeys.=F|Giữ vỏ lớn qua từng lần trao đổi giải thích kích thước giảm dần. Phù hợp không đồng nghĩa xác nhận, neither bác bỏ có ghi nhận độc lập.
A climate reconstruction combines two proxies. One responds to summer warmth, the other to winter rainfall. Agreement in a calibration period coincided with unusually warm summers following wet winters. Outside that interval the seasonal relationship may not have held.|What allowed distinct proxies to track one another?=Temporary seasonal coupling/A shared measuring instrument/Identical physical responses|What assumption is risky beyond calibration?=Stable seasonal relationships/Distinct seasonal sensitivity/The use of two records|The proxies respond to exactly the same environmental variable.=F|Một chỉ dấu phản ánh nhiệt, một phản ánh mưa. Chúng đồng biến trong giai đoạn hiệu chỉnh, chưa chắc ở thời kỳ khác.
A journal began requiring authors to register predictions before collecting data. The proportion of published studies reporting a positive result declined. Meanwhile, editors began accepting submissions on the strength of their methods alone, before outcomes were known.|Which concurrent reform complicates attribution?=Outcome-blind acceptance/A ban on registration/Reduced sample sizes|What population does the reported proportion describe?=Published studies/Every experiment attempted/Rejected manuscripts alone|The figures isolate the effect of registration alone.=F|Hai thay đổi diễn ra đồng thời, trong đó một thay đổi tiêu chí chọn bài. Tỷ lệ trong tập đã xuất bản không tách được tác động riêng.
In oral histories of a strike, workers recalled a unanimous vote. Contemporary minutes record three objections, all withdrawn after concessions. The historian argues that the accounts may differ chiefly in the moment each treats as decisive.|How can both records be accurate?=They describe different stages/All objections were invented/The vote never occurred|What preceded the withdrawal of objections?=Concessions/A second strike/An election|The historian treats the minutes as proof of deliberate deception.=F|Phản đối ban đầu có thể rút trước bỏ phiếu cuối. Tác giả giải thích bằng thời điểm chứ không cáo buộc cố ý lừa dối.
A model correctly predicts which districts will flood but consistently underestimates water depth. Officials defend its use for deciding where to send observers. Engineers object to its use for specifying barrier heights. Neither group disputes the underlying observations.|Why can the two evaluations coexist?=Different decisions require different accuracy/The parties dispute the data/Depth is irrelevant to both|Which output remains useful on the evidence given?=Spatial risk identification/Exact barrier dimensions/Precise flood depth|The engineers reject the observed measurements.=F|Định vị vùng ngập và ước tính độ sâu là hai nhiệm vụ. Mô hình đạt yêu cầu thứ nhất, còn hai bên thống nhất dữ liệu quan sát.
A historian compares wages expressed in loaves of bread. When millers began using finer flour, the price per loaf rose while weight remained constant. The series treats this as a fall in purchasing power, even though the product itself had changed.|What does a constant loaf weight fail to guarantee?=Constant quality/Stable mass/Identical units of weight|Which interpretation needs qualification?=The size of a real wage decline/The change in flour/The recorded price increase|Households unanimously preferred the finer flour.=N|Đơn vị có cùng khối lượng nhưng chất lượng thay đổi, nên so sức mua chưa hoàn toàn tương đương. Bài không khảo sát sở thích.
A legal corpus contains far more disputes about water than about grazing. Water agreements had to be filed centrally, whereas grazing arrangements were registered only when one party requested it. The author resists ranking the sources of conflict by document counts.|What is the principal obstacle to ranking disputes?=Unequal recording obligations/Identical registration rules/An absence of water contracts|Which arrangements allowed discretionary registration?=Grazing only/Water only/Both equally|Every grazing agreement had to be registered.=F|Hai loại hồ sơ có xác suất xuất hiện khác nhau. Chỉ thỏa thuận chăn thả đăng ký theo yêu cầu, nên chưa xác lập được tần suất thực.
A linguist trained a system on transcripts from a single courtroom. Accuracy dropped in another court using the same language. Restoring punctuation conventions from the first court recovered much, though not all, of the loss without altering a single spoken word.|What did the intervention hold constant?=Lexical content/Punctuation/Transcription conventions|Which dependency is exposed?=Sensitivity to editorial conventions/Dependence on a different language/Dependence on voice recordings alone|Punctuation explained the entire performance gap.=F|Chỉ đổi quy ước dấu câu, không đổi từ. Much, though not all giới hạn mức giải thích và để lại phần chênh lệch.
A philosopher distinguishes a rule that reliably selects good proposals from a rule that participants can verify was applied fairly. A confidential panel may satisfy the first condition while denying applicants the evidence needed to assess the second. The argument makes no claim that secrecy necessarily produces poor choices.|Which properties are treated as separable?=Decision quality and verifiability/Cost and speed/Privacy and anonymity|What might confidentiality prevent?=Independent assessment of fairness/Every sound decision/All applications|The author regards bad outcomes as inevitable under secrecy.=F|Độ tốt của kết quả khác khả năng kiểm chứng thủ tục. May nêu khả năng, câu cuối bác bỏ kết luận tất yếu.`,'Reading')
function fieldReadings(exams){
 const prompts=`Small tomatoes were typically grown for ___:salads|The shadow originated from climbing ___:beans|The misleading photographs were taken at ___:noon
Breeding was assessed only after ___:hatching|The busiest part of the beach was the ___:steepest|The previous reach of the sea is shown by marker ___:posts
Employees often held monthly ___:passes|Early departure was permitted during ___:storms|The bus sometimes filled before reaching the ___:hospital
Certain works had to stay inside the ___:building|At the school branch, demand peaked after the last ___:bell|Morning readers gathered near the railway ___:station
Kitchen staff wanted to omit fruit skins and ___:bones|Some pupils rushed to attend ___:football|A possible alternative to changing dishes is staggered lunch ___:breaks
Crews pruned trees under power ___:lines|At the crossing water flowed into a ___:drain|For better absorption the ground needs to remain ___:porous
The infrequent event was a ___:collision|Separation rules were based on users’ ___:speed|A possible meeting space would be located at ___:bends
Household habits could be obscured by a different ___:tariff|The former heater used ___:gas|Despite a rise in electricity use, total heating demand had ___:fallen
One trip might include six different ___:stalls|A late discount attracted regulars to a ___:baker|The survey must separate a rescheduled trip from an ___ visit:extra
Wet weather reduced the need for ___:irrigation|The nursery needed water every day for its ___:seedlings|The proposed sizing criterion is the rhythm of ___:demand
Some weekend riders drove to work on ___:Monday|The detour passed brightly illuminated ___:shops|A map might miss the point where cyclists ___ a route:abandon
Only meetings beyond organised ___ counted:activities|Some friendships began at a ___:sink|An alternative to formal introductions involves unfinished ___:tasks
Unintended viewing time might be caused by a ___:queue|A pause was designed to promote ___:observation|A short initial ___ could signal that the device works:sound
Some park users were simply taking a ___:shortcut|A low ___ obstructed the parents’ view:hedge|The proposed structure for shade is a ___:canopy
The final ___ could hide early dropout:concert|The novice rehearsed while travelling on a ___:bus|Between meetings a recognisable ___ may offer support:voice
Initial attendance might reflect only ___:curiosity|Walkers could meet inside a ___:bakery|Potential members also need directions to the ___:start
Readings were needed at varying levels of ___:depth|A solid barrier took the place of a ___:hedge|An extended drying time was noticed for the ___:washing
Rather than identifying insects, researchers logged each ___:landing|The crop was in bloom for a ___:fortnight|Seasonal variation could be displayed in a ___:calendar
The costlier waste consisted of unused ___:shellfish|The coach operator shared the number of ___:passengers|This allowed the kitchen to adjust its production of ___:bread
Output readings must cover identical ___:intervals|Only one roof corner lay in the new building’s ___:shadow|The scale of the loss reflected wiring in a single ___:chain
A writer could filter out noise from a ___:printer|Staff replaced phone calls with instant ___:messages|The policy must address pressure for an immediate ___:reply
Counting packages could mislead if buyers ___ a purchase:split|Two retailers reduced duplication by sharing a ___:driver|Coordinated deliveries could cut the costs of an idle ___:vehicle
Class totals hid how unequally speaking chances were ___:distributed|Only one partner had access to a ___:picture|Short answers gave way to requests for ___:clarification
The real commitment test came before a new ___:season|The change in attendance followed a job switch by the owner of a ___:minibus|Clubs could record journeys with spare ___:seats`.split(/\r?\n/)
 return exams.slice(2).flat().map((block,i)=>{
  const parts=block.body.split(/\n+/)
  const paragraphs=['B','F','I'].map(id=>parts.find(p=>p.startsWith(id+'. ')).slice(3).split('The measure finally chosen')[0].trim())
  const text=paragraphs.join('\n\n')
  const questions=prompts[i].split('|').map(item=>{
   const [p,a]=item.split(':')
   const sentence=text.split(/(?<=[.!?])\s+/).find(x=>x.toLowerCase().split(/[^a-z0-9]+/).includes(a.toLowerCase()))
   return {p:p+' (ONE WORD)',a,o:[],e:'Dẫn chứng “'+sentence+'” Câu hoàn chỉnh “'+p.replace('___',a)+'”. Chỉ điền một từ đúng theo đoạn văn.'}
  })
  return {name:'Reading',text,questions}
 })
}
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
 // Put everyday notices before charts and comparisons in the two introductory bands.
 if(!toe)short.sort((a,b)=>a.course-b.course||a.passage.length-b.passage.length)
 for(const l of short.slice(0,toe?9:18))add(l.passage,l.q.slice(0,3).map(([p,s,e])=>{
  const o=s.split('/')
  return {p,o,a:o[0],e}
 }),l.tip)
 const exams=tests.filter((_,i)=>isToe(i)===toe).map(t=>t.sections[1].blocks.filter(b=>!toe||b.part===7))
 if(toe){
  const prompts=[
   ['What is the gym inviting newcomers to try?','What footwear does Eastside require?','When can class members first get changed?'],
   ['Why is handling the archive restricted?','What proves eligibility for the library visit?','Where does the archive group assemble?'],
   ['Which document should applicants bring to River Hotel?','When do successful recruits begin work?','What paperwork will be handed out on recruitment day?'],
   ['What is Fresh Kitchen hosting?','Where will the chef demonstrate the recipes?','What distinguishes the ingredients?'],
   ['Who may accompany an employee to Elm Bank?','How should employees secure a seminar place?','What planning materials will the bank distribute?'],
   ['Which event has Hill Cycles confirmed?','Which maintenance skill will be demonstrated?','Where will riders meet the instructor?'],
   ['How should guests reply to Sky Travel?','Where will travellers hear about the new routes?','What does coastal imply about the destinations?'],
   ['What kind of meeting is Green Market announcing?','Who is authorised to sell food?','Where will traders gather?'],
   ['What is West College promoting?','What should visitors do on arrival at the college?','Who answers questions about degrees?'],
   ['What comes before sailing practice?','What footwear is compulsory at the pier?','Where does the sailing lesson begin?'],
   ['What must a potential bidder obtain?','Whose work is being auctioned?','What printed information will bidders receive?'],
   ['Who is the dental session designed for?','Where will patients be seated?','What will patients learn to arrange?'],
   ['What can visitors do in the orchard?','What protection should farm visitors provide themselves?','What will be supplied for carrying fruit?'],
   ['What performance is on the academy programme?','Who will perform at the recital?','Where are the musicians appearing?'],
   ['How must rail visitors prove their identity?','Where is the railway briefing held?','What does the updated timetable represent?'],
   ['What service is Design Hub offering applicants?','What belongs in the portfolio?','Where will candidates meet reviewers?']
  ]
  const copies=`Eastside Gym • Try a dance class this Wednesday at 7 am. We'll unlock the changing rooms twenty minutes before the start. Bring clean trainers to protect the dance floor. Water bottles are on us.
City Library • Please have your reader card ready at the history desk by 3 pm on Friday. Our archivist will turn the pages for you. Some documents are too fragile for visitors to handle.
River Hotel • Bring a printed CV to Monday's recruitment day in the ballroom. We'll have application forms ready when the doors open at nine. Successful candidates can expect a September start.
Fresh Kitchen • Join our chef on the garden terrace at four this Sunday for a cookery demonstration featuring vegetables from nearby farms. Tell us about any allergies and take home a recipe card.
Elm Bank • Thinking of retiring? Reserve a seat online for Thursday's seminar at 6 pm. Feel free to bring your partner. We'll provide planning worksheets for you both.
Hill Cycles • Got a flat tyre? Bring your bike round to the rear workshop this Saturday at ten. Our repair clinic starts with a demonstration of how to patch a puncture.
Sky Travel • Meet us in the departure lounge at five on Tuesday to hear about our two new coastal destinations. Email us to confirm you can make it and we'll put a route map aside for you.
Green Market • Friday's briefing for vendors starts in the market office at eight. Bring your licence to collect your stall number. We cannot allow unlicensed traders to sell food.
West College • Open day, Monday. Check in at reception before heading to the science block at ten. Our student ambassadors will be there to answer your questions about degree choices.
Lake Club • Your sailing lesson starts at the north pier on Thursday at one. Wear flat shoes. We'll supply life jackets and spend the first hour on safety before you take the boat out.
Union Hall • Local artists have donated paintings for Saturday's charity auction. Pick up a bidding number and a catalogue on your way into the banquet room. The first lot goes on sale at seven.
Star Dental • New to the practice? On Friday at nine our team will show new patients how to book visits. Take a seat in the waiting area and fill in the health form while you wait.
Blue Farm • Pack something to protect you from the sun for Sunday's orchard walk. Meet at the farm gate at two. Afterwards you can pick ripe pears to take home in the fruit baskets we provide.
Sound Academy • On Tuesday evening our final-year music students will give a piano recital in the concert hall. Please silence your phone before the first performance at seven.
North Rail • New drivers should report to the platform office at eight on Monday with an ID card. Your supervisor will walk you through the revised timetable before issuing uniforms.
Design Hub • Upload three samples ahead of Wednesday's portfolio review. At four in the meeting room, a senior designer will discuss the strongest piece in your selection and hand you a feedback sheet.`.split(/\r?\n/)
  const notes=`Try a dance class là buổi học thử. Cần giày sạch để bảo vệ sàn. Phòng thay đồ mở sớm 20 phút so với 7 giờ, tức 6 giờ 40.
Fragile nghĩa là dễ hỏng nên nhân viên lật trang. Khách xuất trình thẻ bạn đọc ở quầy lịch sử lúc 3 giờ.
Ứng viên tự mang CV giấy, khách sạn phát mẫu đơn. Monday là ngày tuyển dụng còn September mới là thời điểm nhận việc.
Chef trình diễn nấu ăn trên sân hiên ngoài vườn. Nearby farms là các trang trại lân cận, tức rau trồng tại địa phương.
Buổi hưu trí cần đặt chỗ trực tuyến. Partner là người đồng hành được mời và worksheets là tài liệu lập kế hoạch cho cả hai.
Repair clinic là buổi hướng dẫn sửa xe. Patch a puncture là vá lốp thủng tại xưởng phía sau.
Email để xác nhận có mặt. Departure lounge là phòng chờ khởi hành, coastal là ven biển.
Briefing for vendors dành cho người bán. Họ gặp ở văn phòng chợ và phải có giấy phép mới được bán thực phẩm.
Đây là ngày hội mở cửa. Check in tương ứng với register, student ambassadors là sinh viên đại diện giải đáp về ngành học.
Giờ đầu ở cầu tàu phía bắc dành cho an toàn. Người học tự mang giày đế bằng, câu lạc bộ cung cấp áo phao.
Nghệ sĩ địa phương tặng tranh. Người tham gia nhận số đấu giá và danh mục tác phẩm tại lối vào.
New patients là bệnh nhân mới. Buổi hướng dẫn ở khu chờ giải thích cách đặt lịch khám.
Sau chuyến đi có thể hái lê. Khách mang đồ chống nắng còn nông trại cấp giỏ đựng trái cây.
Recital là buổi biểu diễn piano ở phòng hòa nhạc. Final-year chỉ sinh viên sắp tốt nghiệp.
Nhân viên mới xuất trình thẻ nhận dạng tại văn phòng sân ga. Revised timetable là lịch chạy tàu đã điều chỉnh.
Portfolio là hồ sơ tác phẩm. Buổi nhận xét tại phòng họp tập trung vào bài tốt nhất trong ba mẫu.`.split(/\r?\n/)
  const notices=exams.slice(0,2).flatMap(list=>list.slice(2,10))
  const extras=exams[2].slice(2,13).map(b=>({...b,body:b.body.replace('Harbor Warehouse · ','')}))
  for(const i of [0,8,1,9,3,11,4,12,5,13,2,10,6,14,7,15]){
   const b=notices[i]
   add(copies[i],b.qs.slice(0,3).map((q,k)=>({...q,p:prompts[i][k],e:notes[i]})))
   if([1,11,5,2,6,15].includes(i)){
    const next=extras.shift()
    add(next.body,next.qs.slice(0,3))
   }
  }
  for(const b of extras){
   const ids=b.qs.length===3?[0,1,2]:b.qs.length===4?[0,1,3]:[0,3,4]
   add(b.body,ids.map(k=>b.qs[k]))
  }
  pool.push(...scoreBusinessTexts)
 }else{
  const field=fieldReadings(exams)
  for(let level=0;level<3;level++)pool.push(...field.slice(level*8,level*8+8),academicReadingCases[level])
  const extended=exams.slice(0,2).flat()
  for(let i=0;i<30;i++){
   pool.push(academicReadingCases[i+3])
   if(i%5===4){
    const b=extended.shift()
    add(b.body,i<15?[b.qs[1],b.qs[5],b.qs[8]]:b.qs.slice(-3))
   }
  }
 }
 return pool
}
const scoreGrammar=`remember/remembers/remembered~Câu yêu cầu sau please dùng nguyên mẫu.
we/us/our~Sau Shall cần đại từ chủ ngữ.
me/my/mine~Would you like + tân ngữ + to V là lời đề nghị làm giúp.
by noon/on noon/in noon~By đặt hạn chót. Với một thời điểm cụ thể không dùng on noon.
able/ability/ably~Sau be cần tính từ trong be able to.
calling/call/called~I'm + V-ing mô tả cuộc gọi đang diễn ra.
offers/offer/offering~Hotel là chủ ngữ số ít ở hiện tại đơn.
by email/on email/at email~By chỉ phương tiện gửi thông tin.
has been/have been/having been~Flight số ít, bị động hoàn thành cần has been + V3.
must be/must being/must to be~Sau động từ khuyết thiếu must dùng be.
times out/time out/timing out~Session số ít nên động từ hiện tại thêm s.
possible/possibly/possibility~It + be + tính từ + to V diễn tả khả năng.
told me/said me/told I~Tell nhận tân ngữ người, say cần to trước người nghe.
will take/will taking/will takes~It takes time to V, sau will dùng take.
ends/end/will ending~Sau until chỉ tương lai dùng hiện tại đơn với trial số ít.
children/childs/childrens~Children là số nhiều bất quy tắc của child.
your staff/you staff/yours staff~Trước cụm danh từ cần tính từ sở hữu.
arrives/arrive/arriving~Mệnh đề if nói khả năng thực dùng hiện tại đơn, shuttle số ít.
agreed/agree/agreeing~We've là we have, theo sau bằng quá khứ phân từ.
responsible for/responsible to/responsible of~Responsible for + V-ing chỉ việc chịu trách nhiệm.
are required/is required/are requiring to~Visitors số nhiều nhận yêu cầu nên dùng bị động với are.
In order to/In order that/So that~Theo sau là nguyên mẫu, không phải một mệnh đề đủ chủ vị.
may/may to/may be to~May diễn đạt quyền được phép và đi với V nguyên mẫu.
delighted/delight/delighting~Delighted mô tả cảm xúc của chủ thể khi thông báo.
experience in/experience to/experience at to~Experience in + V-ing chỉ kinh nghiệm thực hiện công việc.
cover/covers/covering~Does đã mang dấu hiệu ngôi thứ ba nên động từ chính giữ nguyên.
are advised/is advised/are advice~Passengers số nhiều. Advise là động từ, advice là danh từ.
Due to/Because/Although~Phía sau là cụm danh từ nêu nguyên nhân, không phải mệnh đề.
on track/in track/at track~On track to V cho biết tiến độ đúng kế hoạch.
advised us to/advised we to/advised us for~Advise + tân ngữ + to V để khuyên ai làm gì.
has been invited/has invited to/is invite~Firm nhận lời mời, cần hình thức bị động.
enables us to/enables we to/enabling us to~Budget số ít cần động từ chia và tân ngữ us.
in charge of/on charge of/in charge to~In charge of + V-ing diễn đạt phụ trách một việc.
has been hired/have been hired/has hiring~A contractor số ít được thuê, dùng has been + V3.
interested in/interesting in/interested to~Người có hứng thú dùng interested in + V-ing.
rely on/rely of/rely at~Rely on something to do something chỉ sự phụ thuộc.
reimbursement/reimburse/reimbursable~Claim cần danh từ chỉ khoản hoàn trả.
appreciate it if/appreciate if it/appreciating it if~Would appreciate it if + mệnh đề là cách nhờ lịch sự.
are entitled/is entitled/are entitlement~Holders số nhiều, be entitled to chỉ quyền được hưởng.
looking forward to/looking forward for/looked forward at~To trong look forward to là giới từ đi với V-ing.
is expected/is expecting to be/has expect~Committee được dự đoán sẽ hành động, dùng be expected to V.
arranged for/arranged to/arrange for~Have arranged for somebody to do something, for giới thiệu người thực hiện.
likely/likelihood/liking~Be likely to V chỉ khả năng xảy ra.
are permitted/are permission/is permitted~Administrators số nhiều, permit chuyển sang bị động.
due to/due for to/duly to~Be due to + V chỉ lịch dự kiến, khác due to + danh từ chỉ nguyên nhân.
Instead of raising/Instead of raise/Instead to raise~Instead of là cụm giới từ, theo sau bằng V-ing.
previous/previously/precede~Cần tính từ bổ nghĩa cho role, previously là trạng từ.
kindly/kindness/kindly to~Dùng trạng từ để bổ nghĩa cho ask trong lời yêu cầu trang trọng.
essential/essentially/essence~Sau is dùng tính từ đánh giá trước mệnh đề that.
is designed/is designing to/has design~Chương trình được thiết kế cho một mục đích, dùng bị động + to V.
makes it easier/make it easier/makes easier it~Cụm V-ing làm chủ ngữ số ít. Make + it + tính từ + to V.
been notified of/been notified to/being notify of~Have been notified of + danh từ là nhận thông báo về điều gì.
discourages staff from/discourages staff to/discourage staff from~Policy số ít. Discourage somebody from doing something.
were about to/was about to/were about doing~Be about to V diễn tả việc sắp xảy ra thì có sự kiện khác xen vào.
have my assistant/have my assistant to/having my assistant~Cấu trúc sai khiến chủ động have + người + V nguyên mẫu.
yet to/yet for/yet that~Have yet to V hàm ý đến nay việc đó vẫn chưa diễn ra.
is allowed/are allowed/is allowing to~No one mang nghĩa phủ định nhưng chia động từ số ít.
premature/prematurely/prematurity~It would be + tính từ + to V nhận định hành động là quá sớm.
had predicted/had predict/having predicted~Dự đoán có trước kết quả thực tế nên dùng had + V3 làm vị ngữ.
figures point to/figures points to/figures pointing to~Figures là danh từ số nhiều, point to dẫn bằng chứng về xu hướng.
attributed the dip in bonuses to/attributed the dip in bonuses from/attributed the dip in bonuses of~Attribute an outcome to a cause, to giới thiệu nguyên nhân được quy cho kết quả.
I was wondering if/I was wondering that/Was I wondering if~Lời nhờ gián tiếp dùng trật tự trần thuật với if.
no choice but to/no choice than to/no choice except for to~Have no choice but to V chỉ không còn phương án nào khác.
are full/is full/am full~Hands số nhiều đi với are.
I'd like/I'd likes/I'd liking~I'd là I would, theo sau bằng like nguyên mẫu.
within walking distance/within walk distance/within walked distance~Walking distance là khoảng có thể đi bộ được.
looking for/looking to for/look for~I'm + V-ing chỉ việc đang tìm kiếm.
forget/forgets/forgot~Sau don't dùng động từ nguyên mẫu.
going to/go to/going for to~Be going to + V diễn tả dự định.
you'll see/you'll seeing/you'll saw~Will đi với see nguyên mẫu.
does it cost/do it cost/does it costs~Chủ ngữ it dùng does và động từ chính cost không thêm s.
without waking/without wake/without to wake~Sau giới từ without dùng V-ing.
on rainy Sundays/in rainy Sundays/at rainy Sundays~Dùng on trước ngày trong tuần.
How about/How many/How does~How about + V-ing là lời đề nghị.
Have you ever/Has you ever/Do you ever have~Hỏi trải nghiệm bằng have you ever + V3.
used to/use to/used for to~Thói quen đã kết thúc dùng used to + nguyên mẫu.
Do you mind/Are you mind/Does you mind~Mind là động từ thường, chủ ngữ you dùng do.
good at/good on/good to~Good at + V-ing chỉ kỹ năng.
I was/I were/I did be~Chủ ngữ I dùng was trong quá khứ tiếp diễn.
I get/I gets/I getting~Sau as soon as chỉ tương lai dùng hiện tại đơn.
should/should to/should have to be~Sau should trong lời khuyên dùng nguyên mẫu.
What I like most/What do I like most/Which I likes most~Mệnh đề làm chủ ngữ dùng trật tự trần thuật.
If I had/If I would have/If I having~Điều kiện giả định hiện tại dùng if + quá khứ đơn.
get used to/get use to/get used for~Get used to + V-ing diễn tả dần quen với việc gì.
I'd rather/I'd rather to/I rather would to~Would rather + V nguyên mẫu + than + V.
interested in/interesting in/interested of~Interested in mô tả sở thích của người nói.
curious about/curiosity about/curiously about~Sau been dùng tính từ curious, theo sau bằng about.
turned out to be/turned out being to/turned out be~Turn out to be nêu kết quả thực tế khác kỳ vọng.
connecting/connects/to connecting~V-ing rút gọn mệnh đề chủ động bổ nghĩa cho tuyến kết nối.
There used to be/There used to have/There were used to be~There used to be diễn tả sự tồn tại trước đây.
can help/can helps/can helping~Sau can dùng help nguyên mẫu dù chủ ngữ là cả cụm V-ing.
is to/are to/is for to~Chủ ngữ chính là One way, cần vị ngữ số ít và nguyên mẫu có to.
allow employees to/allows employees to/allow employees for~Times số nhiều, allow + người + to V.
lack access to/lacks access to/lack of access to~Lack làm động từ chính đi thẳng với tân ngữ, không thêm of.
children's/childrens'/childrens~Children đã là số nhiều, thêm ’s để chỉ sở hữu.
myself/me self/mine~Chủ thể và người được hình dung là một nên dùng đại từ phản thân.
talked me into/talked me for/talked I into~Talk somebody into doing something là thuyết phục ai làm gì.
benefit from/benefits from/benefit of~Sau would dùng nguyên mẫu, benefit from chỉ điều đem lại lợi ích.
complain about/complaint about/complains about~People số nhiều cần động từ complain, complaint là danh từ.
shows/show/showing~The chart số ít cần động từ chia ở hiện tại.
rose by/raised by/rose with by~Rise là nội động từ. By nêu mức chênh lệch, to nêu giá trị cuối.
accounted for/accounted of/accounted to~Account for dùng để nêu tỷ trọng trong tổng thể.
than rural ones/as rural ones/than rural one~So sánh hơn dùng than, ones thay cho districts số nhiều.
tended to have/tended having to/tended have~Tend to V mô tả xu hướng chứ không khẳng định mọi cá nhân.
was widest/were widest/was most widest~Gap số ít. Widest đã là so sánh nhất nên không thêm most.
illustrates/illustrate/illustration~The graph là chủ ngữ số ít, cần vị ngữ chia ở hiện tại.
compares/compare/comparison~Table số ít, compare làm động từ chính.
had doubled/had double/have doubled~By 2020 đặt mốc quá khứ, dùng had + V3 để nhìn lại thay đổi.
lead to/leads to/lead for~Sau can dùng nguyên mẫu. Lead to + danh từ nêu kết quả.
depends partly on/depend partly on/depends partly of~Mệnh đề whether làm chủ ngữ số ít, depend đi với on.
set out to/set out for to/set up to have~Set out to V chỉ mục tiêu ban đầu của nhóm nghiên cứu.
By contrast/By contrasting/By contrasts~By contrast là cụm nối hai xu hướng đối lập.
Following a weak start/Followed a weak start/Following weakly a start~Following làm giới từ chỉ sau một giai đoạn, weak bổ nghĩa cho start.
fell/fallen/falling~Cần động từ quá khứ làm vị ngữ độc lập. Fall, fell, fallen.
substantially higher/substantial higher/substantially more higher~Trạng từ bổ nghĩa cho higher, không dùng hai dấu hiệu so sánh hơn.
focuses on/focus on/focuses at~The report số ít. Focus on dẫn trọng tâm nghiên cứu.
benefit from/benefits from/benefit for~Students số nhiều dùng benefit from để chỉ nguồn lợi ích.
may have been affected by/may have affected by/may been affected by~Suy đoán bị động về quá khứ dùng modal + have been + V3.
give priority to/give priority for/give priority of~Give priority to dùng to như giới từ để dẫn đối tượng được ưu tiên.
worth considering/worth to consider/worth consider~Be worth theo sau bằng danh từ hoặc V-ing.
were characterized by/was characterized by/were characterizing by~Six months số nhiều và nhận đặc điểm mô tả qua bị động.
it is unclear whether/it is unclearly whether/is it unclear whether~Mệnh đề trần thuật với chủ ngữ giả it cần tính từ sau be.
Despite/Although/Even though~Trước cụm danh từ the rail strike dùng giới từ nhượng bộ.
reluctant to/reluctance to/reluctantly to~Be reluctant to V diễn tả sự miễn cưỡng.
increasingly encouraged/increasing encouraged/increase encouraged~Trạng từ increasingly bổ nghĩa cho phân từ trong bị động.
sheds light on/shed light on/sheds light at~Article số ít, shed light on là làm sáng tỏ.
little evidence/few evidence/a few evidences~Evidence thường không đếm được, little nhấn bằng chứng ít ỏi.
argue that/argues that/argument that~Critics là chủ ngữ số nhiều, argue dẫn quan điểm qua that.
faster than/more faster than/faster as~Faster đã là so sánh hơn và đi với than.
have made it possible/has made it possible/have made possible it~Tools số nhiều. Make it possible to V dùng it làm tân ngữ giả.
is needed/are needed/is need~Work chỉ công việc nghiên cứu không đếm được, dùng bị động số ít.
has been paid to/have been paid to/has paid to~Attention không đếm được. Pay attention to chuyển sang bị động vẫn giữ to.
remains to be seen/remain to be seen/remains to see it~It remains to be seen whether nêu kết luận còn bỏ ngỏ.
and income/with income/than income~Between nối hai đối tượng bằng and.
warn against/warns against/warn to against~Opponents số nhiều, warn against + V-ing chỉ lời cảnh báo.
must take care/must takes care/must taking care~Động từ khuyết thiếu yêu cầu nguyên mẫu. Take care when chỉ sự thận trọng khi thực hiện.
were missed/was missed/were missing by~Households số nhiều bị bỏ sót, cần bị động trong mệnh đề nguyên nhân.
examines whether/examine whether/examining whether~Study số ít. Whether dẫn vấn đề cần kiểm chứng, không mặc định kết quả.
disagree about/disagrees about/disagreement about~Scientists số nhiều. Disagree about dẫn vấn đề còn tranh luận.
should not underestimate/should not underestimating/should not underestimates~Phủ định của modal đứng trước nguyên mẫu, nghĩa là không nên đánh giá thấp.
revolves around/revolve around/revolves of~Debate số ít, revolve around chỉ trọng tâm tranh luận.
remains controversial/remain controversial/remains controversially~Mệnh đề Whether to V làm chủ ngữ số ít, remain đi với tính từ.
coincided with/coincided to/coincidence with~Coincide with nói sự trùng thời điểm, không tự chứng minh quan hệ nhân quả.
attribute shorter response times to/attributes shorter response times to/attribute shorter response times for~Analysts số nhiều. Attribute X to Y là quy kết quả X cho nguyên nhân Y.`.split(/\r?\n/).map(row=>{
 const [options,why]=row.split('~')
 return {o:options.split('/'),why}
})
function scoreDrill(topic,slot,level,rule){
 const w=topic.words[slot]
 const other=topic.words.filter(v=>v!==w&&v.en!==w.en&&v.vi!==w.vi)
 const choices=key=>[w[key],...other.slice(-3).map(v=>v[key])]
 const e=w.example+' — '+w.translation+'\n'+w.en+' = '+w.vi+'. '+topic.tip
 const gap=w.frame.replace('~','___')
 const listen=slot>=4
 const base={e,words:topic.words,a:w.en,o:[],audio:listen?w.example:null}
 switch(slot){
  case 0:{
   const {o,why}=rule
   return {a:o[0],o,p:w.example.replace(o[0],'___'),e:why+' '+w.example+' — '+w.translation}
  }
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
  case 6:return {...base,p:'Chép lại câu nghe được · '+(level<3?w.translation:topic.title+' · '+w.vi),a:w.example,write:true}
 }
}
function scoreListening(toe,level,j){
 // Alternate short dictations with a complete conversation or talk.
 if(j%3!==2||(!toe&&level===0))return
 const group=Math.floor(j/3)
 const exams=tests.filter((_,i)=>isToe(i)===toe)
 if(toe)return businessAudio[level*3+group]
 const b=exams[(level-1)%2].sections[0].blocks[Math.floor((level-1)/2)]
 const cuts=[
  ['You’ll be on the water','What equipment'],
  ["It's dark green",'The driver is in'],
  ['Our first walk','People sometimes'],
  ['The room to the left','Moving upstairs'],
  ['We should show','Good idea. Should'],
  ['Perhaps using','I was thinking of presenting'],
  ['Several high-speed','The team then tested'],
  ['One early warning','We also examine']
 ][level-1]
 const raw=b.audio.replaceAll('|',' ')
 const boundaries=[0,...cuts.map(c=>raw.indexOf(c)),raw.length]
 const text=raw.slice(boundaries[group],boundaries[group+1]).trim()
 const start=[0,3,7][group]
 return {name:'Listening · Part '+b.part,text,note:b.body.split('\n')[0],questions:b.qs.slice(start,start+3)}
}
for(const toe of [true,false]){
 const readings=scoreReadings(toe)
 scoreBands.forEach((band,n)=>{
  if(band.toe!==toe)return
  const level=toe?n:n-7
  const topics=scoreTopics[n].map(i=>patternTopics[i])
  for(let j=0;j<9;j++){
   const drill=k=>scoreDrill(topics[(j+k)%9],k,level,scoreGrammar[n*9+j])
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
 link('Lập lịch học theo mục tiêu',"lab('plan');el('planSettings').open=true;el('goalPlus').value=scoreBands["+n+"].name")
}
const listeningTranslations={
 "Welcome to River Books. Your shift starts at eight thirty. Please leave your coat in the staff room and meet Alex at the front desk. He will give you a name tag.": "Chào mừng bạn đến với nhà sách River Books. Ca làm của bạn bắt đầu lúc tám giờ rưỡi. Bạn hãy để áo khoác trong phòng nhân viên rồi gặp Alex ở quầy lễ tân. Anh ấy sẽ đưa bạn thẻ tên.",
 "Good morning. This is Eva at the front desk. Your taxi is outside the hotel. The driver has a blue cap. Please meet him at the side door.": "Chào buổi sáng. Tôi là Eva ở quầy lễ tân. Taxi của quý khách đang đợi bên ngoài khách sạn. Tài xế đội mũ lưỡi trai màu xanh dương. Xin quý khách ra cửa bên gặp anh ấy.",
 "Please put the clean cups on the top shelf. The plates go below them. Leave the glasses on the table for lunch.": "Hãy đặt cốc sạch lên kệ trên cùng. Đĩa để ở kệ bên dưới. Cứ để ly trên bàn để dùng vào bữa trưa.",
 "Sam, it's Jo. I'm at the station. My train leaves at six. Could you feed the cat tonight? The food is in the fridge.": "Sam à, Jo đây. Mình đang ở ga. Tàu của mình khởi hành lúc sáu giờ. Tối nay bạn cho mèo ăn giúp mình nhé? Thức ăn ở trong tủ lạnh.",
 "Hello, this is Jo from Bright Furniture. We planned to deliver your chairs on Wednesday, but our truck needs repairs. We can bring them on Friday at ten instead. Please call before noon today if that time is a problem.": "Xin chào, tôi là Jo từ công ty nội thất Bright. Chúng tôi dự định giao ghế cho anh chị vào thứ Tư nhưng xe tải cần sửa chữa. Thay vào đó, chúng tôi có thể giao lúc mười giờ thứ Sáu. Nếu giờ đó bất tiện, xin gọi lại trước trưa nay.",
 "I ordered two black pens but got three red ones. Keep the extra pen. I'll send the correct pair by bike this afternoon.": "– Tôi đặt hai cây bút đen nhưng lại nhận được ba cây bút đỏ. – Anh chị cứ giữ cây bút thừa. Chiều nay tôi sẽ cho người đi xe đạp giao đúng hai cây bút đã đặt.",
 "The lift near the bank is out of order. For the cinema upstairs, take the stairs beside the florist. Tickets are still available online.": "Thang máy gần ngân hàng đang hỏng. Để đến rạp chiếu phim trên lầu, hãy đi cầu thang bộ cạnh cửa hàng hoa. Bạn vẫn có thể mua vé trực tuyến.",
 "My name tag says Lee, but that's my manager. I'm Kim from sales. Can you print another one before the tour starts at noon?": "Trên thẻ tên của tôi ghi Lee, nhưng đó là tên quản lý của tôi. Tôi là Kim bên bộ phận kinh doanh. Bạn in lại thẻ giúp tôi trước khi chuyến tham quan bắt đầu lúc mười hai giờ trưa được không?",
 "A quick update for everyone attending the photography workshop. We have moved from Room Twelve to the garden studio, which has larger windows. The demonstration still starts at two. Please bring your own camera. Tripods will be provided.": "Xin thông báo nhanh đến các bạn tham gia buổi thực hành nhiếp ảnh. Chúng ta đã chuyển từ phòng 12 sang phòng chụp ngoài vườn có cửa sổ lớn hơn. Phần trình diễn vẫn bắt đầu lúc hai giờ. Hãy mang theo máy ảnh riêng. Ban tổ chức sẽ chuẩn bị chân máy.",
 "For today's tasting, we have a local cheese and two imported ones. Start with the mild local variety. Please save questions for the farmer, who joins us after the break.": "Hôm nay chúng ta sẽ nếm thử một loại phô mai địa phương và hai loại nhập khẩu. Hãy bắt đầu với loại địa phương có vị nhẹ. Các bạn hãy dành câu hỏi cho người nông dân sẽ tham gia sau giờ giải lao.",
 "The copier is working again, but the colour cartridge won't arrive until Friday. If the client needs those charts today, use the machine in accounting.": "Máy photocopy hoạt động lại rồi nhưng phải đến thứ Sáu hộp mực màu mới về. Nếu khách hàng cần các biểu đồ đó hôm nay, hãy dùng máy bên phòng kế toán.",
 "I left a scarf on the coach from Oxford. It's green with a white stripe. I was sitting right behind the driver, not at the back as I said earlier.": "Tôi để quên khăn trên chuyến xe khách từ Oxford. Khăn màu xanh lá có một sọc trắng. Tôi ngồi ngay sau tài xế, chứ không phải cuối xe như tôi nói lúc trước.",
 "Sam, the client likes the cover, but the phone number on the back is wrong. I've emailed you the new one. Can you send a corrected file to Lee before lunch? He needs two hours to print a sample, and our client will be here at three.": "Sam này, khách hàng thích bìa trước nhưng số điện thoại ở mặt sau bị sai. Tôi đã gửi số mới qua email. Bạn gửi tệp đã sửa cho Lee trước bữa trưa được không? Anh ấy cần hai tiếng để in bản mẫu, mà khách hàng sẽ đến lúc ba giờ.",
 "I thought the balcony seats had sold out. They had, but a school just cancelled a block of ten. I can hold four for you until the box office closes at five.": "– Tôi tưởng vé khu vực ban công đã bán hết rồi. – Đúng vậy, nhưng một trường học vừa hủy đặt mười chỗ liền nhau. Tôi có thể giữ bốn chỗ cho bạn đến khi quầy vé đóng cửa lúc năm giờ.",
 "We've moved the interview online because the applicant is abroad. The link in yesterday's invitation still works. Please send a reminder with the time in Madrid as well as the local time.": "Chúng tôi đã chuyển buổi phỏng vấn sang hình thức trực tuyến vì ứng viên đang ở nước ngoài. Đường dẫn trong thư mời hôm qua vẫn dùng được. Hãy gửi lời nhắc ghi cả giờ Madrid lẫn giờ địa phương.",
 "The bakery can supply the bread by eight, provided someone collects it. Their van is being serviced. I'll open the cafe, so could you go on your way in?": "Tiệm bánh có thể chuẩn bị bánh mì xong trước hoặc đúng tám giờ, miễn là có người đến lấy. Xe giao hàng của họ đang được bảo dưỡng. Tôi sẽ mở cửa quán cà phê, bạn ghé lấy bánh trên đường đi làm được không?",
 "I'd been leaning toward West Office because their desks cost less. But they only deliver to the curb, and we'd have to pay someone to carry everything upstairs. North Supply includes installation. Unless West matches that service by tomorrow, I'll sign with North.": "Lúc đầu tôi nghiêng về West Office vì bàn của họ rẻ hơn. Nhưng họ chỉ giao đến lề đường, nên chúng ta phải thuê người mang tất cả lên lầu. North Supply bao gồm cả lắp đặt. Nếu đến ngày mai West vẫn chưa cung cấp dịch vụ tương đương, tôi sẽ ký với North.",
 "We nearly dropped the weekend shuttle when ticket sales fell. Then the hospital offered to cover fuel costs, so we'll keep Saturday runs but suspend the quieter Sunday service.": "Chúng tôi suýt ngừng xe đưa đón cuối tuần khi doanh số bán vé giảm. Sau đó bệnh viện đề nghị chi trả tiền nhiên liệu, nên chúng tôi sẽ giữ các chuyến thứ Bảy nhưng tạm ngừng các chuyến Chủ nhật ít khách hơn.",
 "I wouldn't send the brochure to print just yet. The prices are fine, but that photograph shows last year's packaging. I've asked design for a replacement by lunch.": "Theo tôi, chưa nên gửi tờ giới thiệu đi in. Giá cả đúng rồi nhưng bức ảnh lại cho thấy bao bì năm ngoái. Tôi đã nhờ bộ phận thiết kế gửi ảnh thay thế chậm nhất vào giờ ăn trưa.",
 "We can waive the booking fee if you move your event to a weekday. Catering is billed separately either way. Would Thursday suit you, or should I leave Saturday in place?": "Chúng tôi có thể miễn phí đặt chỗ nếu anh chị chuyển sự kiện sang một ngày trong tuần từ thứ Hai đến thứ Sáu. Dù chọn ngày nào thì dịch vụ ăn uống cũng tính riêng. Thứ Năm có tiện không, hay tôi giữ lịch thứ Bảy?",
 "We could have avoided the weekend shift had the inspection gone ahead on Thursday. The inspector is now due at noon on Friday. I've reserved a crew for Saturday, but please don't confirm their hours unless the report calls for repairs. We pay a cancellation charge after six on Friday.": "Nếu cuộc kiểm tra diễn ra vào thứ Năm như dự kiến thì chúng ta đã tránh được ca cuối tuần. Giờ thanh tra viên sẽ đến vào trưa thứ Sáu. Tôi đã đặt trước một đội cho thứ Bảy, nhưng chỉ xác nhận giờ làm nếu báo cáo yêu cầu sửa chữa. Sau sáu giờ chiều thứ Sáu, chúng ta sẽ phải trả phí nếu hủy.",
 "I know the rush order looks profitable on paper. Once we factor in overtime, though, we'd barely break even. Could we ask whether the buyer would accept staggered deliveries before we turn it down?": "Tôi biết trên giấy tờ thì đơn hàng gấp này có vẻ có lãi. Nhưng tính cả tiền làm thêm giờ thì chúng ta chỉ vừa đủ hòa vốn. Trước khi từ chối, ta thử hỏi xem bên mua có chấp nhận giao thành nhiều đợt không nhé?",
 "The tenant hasn't withdrawn the complaint. She simply agreed to let us inspect the flat before involving the council. Make sure the plumber records the water pressure, not just the visible damage.": "Người thuê nhà chưa rút đơn khiếu nại. Cô ấy chỉ đồng ý để chúng ta kiểm tra căn hộ trước khi báo chính quyền địa phương. Hãy đảm bảo thợ sửa ống nước ghi lại cả áp lực nước lẫn những hư hại nhìn thấy được.",
 "Our supplier says the panels meet the standard cited in the tender. That's reassuring, except the insurer adopted a stricter one in May. I'd get written clearance before authorising installation.": "Nhà cung cấp cho biết các tấm này đáp ứng tiêu chuẩn nêu trong hồ sơ mời thầu. Điều đó khá yên tâm, có điều từ tháng Năm công ty bảo hiểm đã áp dụng tiêu chuẩn khắt khe hơn. Nếu là tôi, tôi sẽ xin chấp thuận bằng văn bản trước khi cho phép lắp đặt.",
 "The landlord calls it a rent freeze. Technically, the base rate hasn't moved, but cleaning and security are now separate line items. I'd hold off on celebrating until we've put both years on the same footing. Ask Finance for last year's all-inclusive figure and a breakdown of the new charges.": "Chủ nhà nói là giữ nguyên tiền thuê. Đúng là giá cơ bản không đổi, nhưng giờ vệ sinh và an ninh được tính riêng. Tôi nghĩ nên đợi đến khi so sánh chi phí hai năm trên cùng một cơ sở rồi hẵng mừng. Hãy xin phòng tài chính tổng chi phí trọn gói năm ngoái và bảng chi tiết các khoản phí mới.",
 "We could call the trial a success if renewals were our only measure. Yet most extra renewals came from accounts receiving a credit that expires next quarter. I'd hold off on a permanent rollout until we've seen what those clients do at full price.": "Nếu chỉ xét số lượt gia hạn, ta có thể coi đợt thử nghiệm là thành công. Tuy nhiên, phần lớn số lượt gia hạn tăng thêm đến từ các tài khoản được trừ một khoản tiền mà ưu đãi này sẽ hết hạn vào quý tới. Tôi sẽ chờ xem những khách hàng đó làm gì khi phải trả đủ giá rồi mới triển khai lâu dài.",
 "The museum will lend us the sketches on the understanding that no reproductions appear in the catalogue. That needn't rule out a cover image. The artist's estate controls the portrait we already own, and its licence expressly permits print use.": "Bảo tàng sẽ cho chúng ta mượn các bản phác thảo với điều kiện không in bản sao nào trong cuốn danh mục. Điều đó không nhất thiết ngăn ta dùng ảnh bìa. Bên quản lý di sản của họa sĩ nắm quyền đối với bức chân dung chúng ta đã sở hữu, và giấy phép của họ cho phép rõ ràng việc sử dụng trên ấn phẩm in.",
 "The contractor's estimate assumes uninterrupted access. Operations can offer that only overnight, when a premium applies. Unless we can isolate one production line during the day, treating the estimate as a ceiling would be optimistic.": "Nhà thầu lập dự toán với giả định có thể liên tục tiếp cận khu vực thi công. Bộ phận vận hành chỉ có thể đáp ứng điều đó vào ban đêm, khi phải trả phụ phí. Nếu không thể tách riêng một dây chuyền sản xuất vào ban ngày thì coi dự toán là mức chi tối đa sẽ là quá lạc quan.",
 "Hi, this is a reminder about your library visit on Tuesday. The tour starts at ten in the morning. Meet at the desk next to the lift. Please bring a pencil for the drawing activity.": "Xin chào, xin nhắc bạn về buổi tham quan thư viện thứ Ba. Chuyến tham quan bắt đầu lúc mười giờ sáng. Hãy tập trung ở quầy cạnh thang máy và mang theo bút chì để tham gia hoạt động vẽ.",
 "Your pottery class will meet on Saturday rather than Sunday. The usual studio is being painted, so come to the hall behind the museum. The course fee includes clay, but please bring a towel.": "Lớp gốm của bạn sẽ học vào thứ Bảy thay vì Chủ nhật. Phòng học thường lệ đang được sơn lại nên bạn hãy đến hội trường phía sau bảo tàng. Học phí đã bao gồm đất sét nhưng bạn nhớ mang theo khăn.",
 "Hello. I'd like to join your beginner course. Is there still space? Yes. May I take your surname? It’s Bennett. That's B E N N E T T. The website mentions a class on Monday, but I'm working then. That one is full anyway. There's a new group on Thursday. Would that suit you? Yes. I finish at five. Is the starting time six? We used to start then. This year it's half an hour later, so 6.30.": "– Xin chào, tôi muốn đăng ký khóa dành cho người mới bắt đầu. Còn chỗ không ạ? – Còn. Cho tôi xin họ của bạn nhé? – Bennett, đánh vần là B E N N E T T. Trên trang web có lớp thứ Hai nhưng hôm đó tôi phải đi làm. – Lớp đó cũng đã đầy rồi. Có nhóm mới vào thứ Năm. Bạn thấy có tiện không? – Có, tôi tan làm lúc năm giờ. Lớp bắt đầu lúc sáu giờ phải không? – Trước đây là vậy. Năm nay muộn hơn nửa tiếng, tức sáu giờ rưỡi.",
 "You’ll be on the water for about 80 minutes. The rest is preparation. Do you need directions? Yes, I know the old boat house near the station. That's being rebuilt. Meet beside the bridge instead. There’s a small gate facing the river. If you drive, use the car park behind the library, not the one by the shops.": "– Bạn sẽ ở trên mặt nước khoảng 80 phút. Thời gian còn lại dành cho việc chuẩn bị. Bạn có cần chỉ đường không? – Có, tôi biết nhà thuyền cũ gần ga. – Chỗ đó đang được xây lại. Thay vào đó, hãy gặp nhau cạnh cầu. Có một cổng nhỏ hướng ra sông. Nếu lái xe, bạn hãy đỗ phía sau thư viện, đừng đỗ cạnh các cửa hàng.",
 "What equipment do I need to buy? We have life jackets and gloves. Bring a towel because you may get wet. No need for special shoes. Can you swim at least 50 metres without stopping? Yes, easily. How much will it cost? The full price is ninety pounds. As a student you'll pay 65. That includes insurance. To secure your place, please send us a copy of your student card by Friday. Great, I'll send it tonight.": "– Tôi cần mua dụng cụ gì? – Chúng tôi có áo phao và găng tay. Hãy mang theo khăn vì bạn có thể bị ướt. Không cần giày chuyên dụng. Bạn có thể bơi liên tục ít nhất 50 mét không? – Có, dễ thôi. Chi phí bao nhiêu? – Giá đầy đủ là 90 bảng. Là sinh viên, bạn chỉ phải trả 65 bảng, đã bao gồm bảo hiểm. Để giữ chỗ, hãy gửi bản sao thẻ sinh viên chậm nhất vào thứ Sáu. – Tuyệt, tối nay tôi sẽ gửi.",
 "Welcome to the cycle centre. Collect your helmet in the shop, then take your voucher to the yard for a bike. The riverside route is closed today because of flooding. Follow the orange signs through the park instead.": "Chào mừng bạn đến trung tâm xe đạp. Hãy nhận mũ bảo hiểm ở cửa hàng rồi mang phiếu ra sân lấy xe. Hôm nay đường ven sông bị đóng do ngập lụt. Hãy đi theo biển màu cam xuyên qua công viên.",
 "Good morning, city cycle repairs. Can I take your name? It's Helen Rowland. R O W L A N D. I'm calling about my bicycle. The brakes are fine now but the chain keeps slipping. Is it a mountain bike? No, it's a touring bike. I bought it two years ago.": "– Chào buổi sáng, đây là cửa hàng sửa xe đạp City. Cho tôi xin tên chị nhé? – Tôi là Helen Rowland, R O W L A N D. Tôi gọi về chiếc xe đạp của mình. Phanh đã ổn nhưng xích cứ bị trượt. – Xe đạp địa hình phải không? – Không, xe đạp đường trường dùng để đi du lịch. Tôi mua hai năm trước.",
 "It's dark green, with a black basket. We can collect from home or work. Which would you prefer? Home, please. Number 17, not seventy, on Willow Road. The entrance is round the corner, opposite the bakery.": "– Xe màu xanh lá đậm, giỏ màu đen. – Chúng tôi có thể đến nhận xe ở nhà hoặc nơi làm việc. Chị chọn chỗ nào? – Ở nhà nhé. Số 17, không phải 70, đường Willow. Lối vào ở ngay sau góc phố, đối diện tiệm bánh.",
 "The driver is in that area on Wednesday, but there’s no availability until Saturday. Can someone be there before lunch? I’ll be out until ten. Would 11 be possible? Yes, I'll book that. The collection fee is eight pounds. A basic service is another 35 pounds, excluding parts. We’ll call before doing anything extra. How do I pay? I won’t have cash at home. The driver doesn’t collect money. We’ll send a secure link by email once the bike is ready. That's perfect.": "– Tài xế có đến khu đó vào thứ Tư nhưng phải đến thứ Bảy mới còn lịch trống. Trước bữa trưa có ai ở nhà không? – Mười giờ tôi mới về. Mười một giờ được không? – Được, tôi sẽ đặt lịch. Phí đến lấy xe là 8 bảng. Bảo dưỡng cơ bản thêm 35 bảng, chưa gồm phụ tùng. Nếu cần làm gì thêm chúng tôi sẽ gọi trước. – Tôi thanh toán thế nào? Ở nhà tôi không có tiền mặt. – Tài xế không thu tiền. Khi xe xong chúng tôi sẽ gửi đường dẫn thanh toán an toàn qua email. – Tuyệt quá.",
 "For tomorrow's stream survey, meet at the bridge, not the car park shown on your map. We'll measure depth first. Temperature readings can wait until the afternoon, when both groups are present. Please record the figures in pencil as ink tends to run in the rain.": "Ngày mai đi khảo sát suối, hãy tập trung ở cầu thay vì bãi đỗ xe trên bản đồ. Chúng ta sẽ đo độ sâu trước. Có thể để đến chiều đo nhiệt độ, khi cả hai nhóm có mặt. Hãy ghi số liệu bằng bút chì vì mực dễ nhòe khi gặp mưa.",
 "Welcome to North Island. Many of you know this place for its beaches, but today we’re looking at the area that most visitors miss. The first settlers made their living by fishing. Farming only became common a century later. The building behind us was a warehouse before we took it over as a visitor centre. Inside you’ll see a collection of maps donated by a retired pilot. He drew several of them himself.": "Chào mừng các bạn đến đảo Bắc. Nhiều người biết nơi này nhờ những bãi biển, nhưng hôm nay chúng ta sẽ tìm hiểu khu vực mà hầu hết du khách bỏ lỡ. Những cư dân đầu tiên sống bằng nghề đánh cá. Một thế kỷ sau nông nghiệp mới phổ biến. Tòa nhà phía sau từng là nhà kho trước khi chúng tôi tiếp quản làm trung tâm đón khách. Bên trong có bộ sưu tập bản đồ do một phi công về hưu tặng. Chính ông đã vẽ vài tấm trong số đó.",
 "Our first walk starts at the eastern gate. The coastal path is closed because of erosion, so we’ll head inland. There’s a steep climb, but after about 20 minutes you’ll reach a wooden platform. Please avoid making noise there. In spring a colony of herons nests just below it.": "Chuyến đi bộ đầu tiên bắt đầu ở cổng phía đông. Đường ven biển đã đóng do xói lở nên chúng ta sẽ đi sâu vào trong đảo. Có một đoạn dốc đứng, nhưng sau khoảng 20 phút các bạn sẽ đến một sàn gỗ. Xin tránh gây tiếng động ở đó. Vào mùa xuân, một đàn diệc làm tổ ngay bên dưới.",
 "People sometimes ask about taking pictures. A camera is fine, but the use of drones is prohibited everywhere on the island. We’ll have lunch in the orchard. Drinks are provided, though you’ll need your own cup. After lunch, you can join a demonstration of traditional weaving. We used to offer pottery as well, but the kiln needs repairs. Finally remember that the last boat leaves at four. Please report to the harbour by 3.45 so we can check the passenger list.": "Đôi khi có người hỏi về việc chụp ảnh. Các bạn được dùng máy ảnh nhưng toàn đảo cấm thiết bị bay không người lái. Chúng ta sẽ ăn trưa trong vườn cây ăn quả. Có sẵn đồ uống nhưng các bạn cần tự mang cốc. Sau bữa trưa, các bạn có thể tham dự buổi trình diễn dệt truyền thống. Trước đây còn có làm gốm nhưng lò nung đang cần sửa. Cuối cùng, xin nhớ chuyến tàu cuối rời bến lúc bốn giờ. Hãy có mặt ở cảng chậm nhất lúc 3 giờ 45 để chúng tôi kiểm tra danh sách hành khách.",
 "At first I thought we should compare final grades. Then I realised the two classes sit different exams, so let's use the weekly quizzes they have in common. We can collect the scores in May. I'd leave the interviews until June, after the students have finished their projects.": "Ban đầu mình nghĩ nên so sánh điểm cuối kỳ. Sau đó mình nhận ra hai lớp thi đề khác nhau, nên hãy dùng các bài kiểm tra ngắn hằng tuần mà cả hai lớp cùng làm. Ta có thể thu thập điểm vào tháng Năm. Theo mình nên để đến tháng Sáu mới phỏng vấn, sau khi sinh viên hoàn thành dự án.",
 "Welcome to the centre. This building was once a factory producing equipment for ships. The council acquired it in 1998, though the first exhibition here didn’t open until 2003. Our main hall has an unusual roof. Its shape allows a steady supply of natural light, which is especially useful for painters.": "Chào mừng các bạn đến trung tâm. Tòa nhà này từng là nhà máy sản xuất thiết bị tàu thủy. Chính quyền địa phương mua lại vào năm 1998, nhưng mãi đến năm 2003 triển lãm đầu tiên ở đây mới khai mạc. Hội trường chính có mái rất đặc biệt. Hình dáng mái giúp duy trì nguồn sáng tự nhiên ổn định, rất hữu ích cho các họa sĩ.",
 "The room to the left is for ceramics. Children must be accompanied by an adult there if they are under 12. The opposite room is for music, and has recently been fitted with panels made of recycled wool to reduce noise. If you need to borrow instruments, leave your membership card at the desk. There's no charge except for drums, because these require regular maintenance.": "Phòng bên trái dành cho làm gốm. Trẻ dưới 12 tuổi phải có người lớn đi cùng khi vào đó. Phòng đối diện dành cho âm nhạc, gần đây được lắp các tấm làm từ len tái chế để giảm tiếng ồn. Muốn mượn nhạc cụ, hãy để thẻ thành viên tại quầy. Chỉ trống mới mất phí vì cần bảo dưỡng thường xuyên.",
 "Moving upstairs, you'll find a quiet room for reading. It’s also where the writing group meets every Monday. Please note that the cafe has moved to the courtyard. The old cafe space will become a photography studio next year. Our shop stocks work by local makers and stays open until seven in the evening. Finally, please complete the short questionnaire at the exit. This month we’re asking for ideas about improving access for people with limited mobility.": "Lên lầu, các bạn sẽ thấy một phòng đọc yên tĩnh. Đây cũng là nơi nhóm viết gặp nhau mỗi thứ Hai. Xin lưu ý quán cà phê đã chuyển ra sân trong. Năm tới chỗ cũ sẽ trở thành phòng chụp ảnh. Cửa hàng của chúng tôi bán sản phẩm của các nghệ nhân địa phương và mở đến bảy giờ tối. Cuối cùng, xin hãy điền phiếu khảo sát ngắn ở lối ra. Tháng này chúng tôi muốn xin ý kiến về cách giúp người hạn chế vận động tiếp cận nơi đây dễ dàng hơn.",
 "I'd planned to map every bench, but location alone tells us little about comfort. Let's record shade at midday as well. We can't interview everyone, so approach every fifth person who sits down. Leave out anyone involved in the design, since they may feel obliged to defend it.": "Mình từng định đánh dấu từng ghế dài trên bản đồ, nhưng chỉ biết vị trí thì khó đánh giá mức độ thoải mái. Hãy ghi nhận cả bóng râm lúc giữa trưa. Không thể phỏng vấn tất cả mọi người nên cứ năm người ngồi xuống thì tiếp cận người thứ năm. Hãy loại những ai tham gia thiết kế, vì họ có thể cảm thấy phải bảo vệ thiết kế đó.",
 "Have you read the tutor's comments on our packaging project? Yes. She thought the opening was good, but we need a clearer aim. We talked about costs, waste and customer satisfaction all at once. Let's concentrate on waste. I compared the plastic tray with a box made from cardboard. I expected the second one to be lighter, but there was almost no difference in weight. Did you measure the space each took up? Yes. The new design reduces the volume by nearly a third. That means we can transport more units per trip.": "– Bạn đọc nhận xét của giảng viên về dự án bao bì của chúng ta chưa? – Rồi. Cô khen phần mở đầu nhưng bảo ta cần xác định mục tiêu rõ hơn. Ta nói cùng lúc về chi phí, rác thải và sự hài lòng của khách hàng. Hãy tập trung vào rác thải. Mình đã so sánh khay nhựa với hộp bìa cứng. Mình tưởng hộp bìa nhẹ hơn nhưng trọng lượng gần như không khác. – Bạn có đo xem mỗi loại chiếm bao nhiêu chỗ không? – Có. Thiết kế mới giảm gần một phần ba thể tích. Như vậy mỗi chuyến ta có thể vận chuyển nhiều sản phẩm hơn.",
 "We should show that in a diagram rather than a table. People will understand the comparison more easily. How many shops did you visit? Eight, but two had stopped selling the product, so I've kept data from six. They all agreed that the main problem with the original package was the lid. It often came loose. I heard that too. Our interview questions were rather long, though. The tutor wants us to replace three of them with a single rating on a scale of one to ten.": "– Ta nên minh họa bằng sơ đồ thay vì bảng số liệu. Như vậy mọi người sẽ dễ so sánh hơn. Bạn đã đến bao nhiêu cửa hàng? – Tám, nhưng hai nơi đã ngừng bán sản phẩm nên mình chỉ giữ số liệu của sáu nơi. Tất cả đều cho rằng vấn đề lớn nhất của bao bì cũ là nắp hay bị bung. – Mình cũng nghe vậy. Có điều câu hỏi phỏng vấn hơi dài. Cô muốn thay ba câu bằng một mục đánh giá duy nhất theo thang điểm từ một đến mười.",
 "Good idea. Should we speak to customers again? Let's ask the drivers first. They handle the cartons daily and may have noticed damage. We also need to test how the material responds to moisture. The lab has a suitable chamber. I can reserve that for Wednesday. Could you finish the slides? Yes, and I'll send you a draft on Tuesday, before your test.": "– Ý hay đấy. Ta có nên hỏi lại khách hàng không? – Hãy hỏi các tài xế trước. Họ tiếp xúc với các thùng hàng hằng ngày nên có thể đã thấy hư hại. Ta cũng cần thử xem vật liệu phản ứng thế nào với độ ẩm. Phòng thí nghiệm có buồng thử phù hợp. Mình có thể đặt cho thứ Tư. Bạn hoàn thành các trang trình chiếu được không? – Được, mình sẽ gửi bản nháp vào thứ Ba trước buổi thử nghiệm của bạn.",
 "The first draft treated silence as a sign of agreement. That reading became hard to defend when the recordings were compared with private diaries. Several participants who had said nothing expressed strong reservations in writing. The revised analysis therefore codes silence separately instead of adding it to either side.": "Bản thảo đầu coi im lặng là dấu hiệu đồng tình. Cách hiểu đó trở nên khó bảo vệ khi đối chiếu bản ghi âm với nhật ký cá nhân. Một số người không nói gì lại bày tỏ nhiều lo ngại trong nhật ký. Vì vậy, bản phân tích sửa đổi mã hóa sự im lặng thành một nhóm riêng, không tính vào bên nào.",
 "How are you getting on with the transport project? I’ve finished the pilot. Originally I planned to study office workers, but it was easier to recruit nurses because my sister works at the hospital. Did you ask them to keep a diary? Yes, for 14 days. A week wouldn't capture the change in shifts. I gave them a paper version as well as an app. Most chose paper, surprisingly.": "– Dự án giao thông của bạn tiến triển thế nào? – Mình đã xong nghiên cứu thử nghiệm. Ban đầu mình định nghiên cứu nhân viên văn phòng nhưng tuyển điều dưỡng tham gia dễ hơn vì chị mình làm ở bệnh viện. – Bạn có yêu cầu họ ghi nhật ký không? – Có, trong 14 ngày. Một tuần không đủ để ghi nhận việc đổi ca. Mình đưa họ cả bản giấy lẫn ứng dụng. Ngạc nhiên là đa số chọn giấy.",
 "Perhaps using a phone during a shift is difficult. What did they have to record? Departure time and distance, plus their level of stress. I expected cost to matter most when choosing transport, but the most common answer was reliability. They couldn't risk arriving late. Did you compare the early and late shifts separately? Yes. On the late shift the lack of safe parking was a concern for drivers. Those on bicycles complained about poor lighting.": "– Có lẽ dùng điện thoại trong ca làm hơi khó. Họ phải ghi những gì? – Giờ khởi hành, quãng đường và mức độ căng thẳng. Mình nghĩ chi phí sẽ quan trọng nhất khi chọn phương tiện, nhưng câu trả lời phổ biến nhất là độ tin cậy. Họ không thể mạo hiểm đến muộn. – Bạn có so sánh riêng ca sớm và ca muộn không? – Có. Người lái xe ca muộn lo thiếu chỗ đỗ an toàn. Người đi xe đạp phàn nàn đường thiếu ánh sáng.",
 "I was thinking of presenting the journeys on a map. That sounds useful, but remove the home addresses to protect privacy. What about the limitations? We didn't include anyone travelling at the weekend. My supervisor also mentioned the unusually mild weather during the study. You should mention both. When do you present? The draft is due on Friday but I speak next Wednesday. Could we rehearse on Monday?": "– Mình định trình bày các hành trình trên bản đồ. – Nghe có vẻ hữu ích, nhưng nhớ bỏ địa chỉ nhà để bảo vệ quyền riêng tư. Còn hạn chế của nghiên cứu thì sao? – Chúng mình không khảo sát ai đi lại vào cuối tuần. Người hướng dẫn cũng nhắc đến thời tiết ôn hòa bất thường trong thời gian nghiên cứu. – Bạn nên đề cập cả hai. Khi nào bạn trình bày? – Hạn nộp bản nháp là thứ Sáu nhưng thứ Tư tuần tới mình mới thuyết trình. Thứ Hai ta tập thử được không?",
 "The headline figure, a ten percent fall in water use per household, initially struck us as impressive. Household size, however, had shrunk by nearly the same proportion. When we divided consumption by the number of residents rather than addresses, most of the apparent saving disappeared. That is the measure I would put on the opening slide.": "Ban đầu, con số nổi bật là lượng nước sử dụng mỗi hộ giảm 10% khiến chúng tôi khá ấn tượng. Tuy nhiên, số người mỗi hộ cũng giảm với tỷ lệ gần tương đương. Khi chia lượng tiêu thụ cho số cư dân thay vì số địa chỉ, phần lớn mức tiết kiệm tưởng có được đã biến mất. Tôi sẽ đưa chỉ số tính theo đầu người lên trang trình chiếu đầu tiên.",
 "Today I'd like to look at the consequences of artificial light for insects. Early accounts came not from scientists but from sailors, who noticed insects circling lamps on ships. For years the standard explanation was that insects mistook the lamp for the moon. This would make a simple navigational error seem quite plausible. More recent work has examined the orientation of the body itself. To record it, researchers placed tiny reflective markers on the insects’ backs.": "Hôm nay tôi muốn tìm hiểu tác động của ánh sáng nhân tạo đối với côn trùng. Những ghi nhận ban đầu đến từ các thủy thủ chứ không phải giới khoa học. Họ thấy côn trùng bay quanh đèn trên tàu. Suốt nhiều năm, cách giải thích phổ biến là côn trùng nhầm đèn với Mặt Trăng. Như vậy, giả thuyết chúng chỉ đơn giản định hướng sai nghe khá hợp lý. Các nghiên cứu gần đây xem xét hướng của chính cơ thể côn trùng. Để ghi nhận điều này, các nhà nghiên cứu gắn những dấu phản quang tí hon lên lưng chúng.",
 "Several high-speed cameras tracked each animal as it approached a light. Surprisingly, the animals did not always fly straight towards it. Some moved in circles, while others climbed and then suddenly lost speed. The key factor appeared to be the direction of the brightest part of the environment, normally the sky. Under natural conditions this helps the animal maintain balance. An artificial lamp below the animal can reverse that signal. A second experiment compared sources of different colours. In this particular experiment, blue lamps attracted more individuals than amber ones. This difference was greatest just after sunset, and much smaller by midnight.": "Nhiều máy quay tốc độ cao theo dõi từng con khi nó đến gần nguồn sáng. Điều bất ngờ là chúng không phải lúc nào cũng bay thẳng về phía ánh sáng. Một số bay vòng tròn, số khác bay lên cao rồi đột ngột giảm tốc. Yếu tố then chốt dường như là hướng của vùng sáng nhất xung quanh, thường là bầu trời. Trong tự nhiên, tín hiệu này giúp chúng giữ thăng bằng. Một chiếc đèn bên dưới có thể đảo ngược tín hiệu đó. Thí nghiệm thứ hai so sánh các nguồn sáng khác màu. Riêng trong thí nghiệm này, đèn xanh lam thu hút nhiều cá thể hơn đèn màu hổ phách. Chênh lệch lớn nhất ngay sau hoàng hôn và nhỏ hơn nhiều vào nửa đêm.",
 "The team then tested a simple shield made of metal. It directed light down towards the pavement rather than out into nearby vegetation. The total number of insects approaching each light fell by 40 percent. The researchers caution that these results come from a single town. Their next study will compare streets close to forests with those beside rivers, where the mix of species may be very different.": "Sau đó nhóm thử một tấm chắn kim loại đơn giản. Tấm chắn hướng ánh sáng xuống vỉa hè thay vì để ánh sáng chiếu ra cây cối xung quanh. Tổng số côn trùng đến gần mỗi đèn giảm 40%. Các nhà nghiên cứu lưu ý rằng kết quả này chỉ đến từ một thị trấn. Nghiên cứu tiếp theo sẽ so sánh đường phố gần rừng với đường phố ven sông, nơi thành phần loài có thể rất khác.",
 "A failure to replicate is often described as a verdict on the original claim. Here, though, the second team changed the interval between exposure and testing. If the effect decays rapidly, both sets of observations could be accurate. Rather than averaging them, I would vary the interval systematically and keep the other conditions fixed.": "Việc không tái lập được kết quả thường được coi là căn cứ để phán xét nhận định ban đầu. Tuy nhiên, ở đây nhóm thứ hai đã thay đổi khoảng thời gian từ khi tiếp xúc đến khi kiểm tra. Nếu tác động suy giảm nhanh, cả hai tập hợp quan sát đều có thể chính xác. Thay vì lấy trung bình, tôi sẽ thay đổi khoảng thời gian đó một cách có hệ thống và giữ nguyên các điều kiện khác.",
 "A book is a surprisingly complex object. Among the earliest materials used for pages was parchment, manufactured from animal skin. Later, European makers produced paper from old rags. These contained long fibres and could produce remarkably durable sheets. During the nineteenth century the demand for cheap reading material encouraged the use of wood instead. Some manufacturing processes left behind acids that continue to break down the fibres today.": "Sách là một vật thể phức tạp đến bất ngờ. Một trong những vật liệu làm trang sách sớm nhất là giấy da, được chế tạo từ da động vật. Sau đó, người châu Âu làm giấy từ giẻ cũ. Giẻ chứa những sợi dài, có thể tạo nên các tờ giấy đặc biệt bền. Trong thế kỷ 19, nhu cầu về tài liệu đọc giá rẻ thúc đẩy việc chuyển sang dùng gỗ. Một số quy trình sản xuất để lại axit vẫn tiếp tục phân hủy sợi giấy đến tận ngày nay.",
 "One early warning sign is a change in colour around the edges of a page. The paper eventually becomes brittle. In a library store the greatest threat is often not a high temperature on its own, but rapid changes in humidity. As pages absorb and release water, they expand and contract. This puts pressure on the binding. In our laboratory we measure these changes using small electronic sensors.": "Một dấu hiệu cảnh báo sớm là mép trang giấy đổi màu. Dần dần giấy trở nên giòn. Trong kho thư viện, mối đe dọa lớn nhất thường là độ ẩm thay đổi nhanh chứ không chỉ riêng nhiệt độ cao. Khi hấp thụ và nhả nước, các trang giấy giãn ra rồi co lại, gây áp lực lên phần đóng gáy. Trong phòng thí nghiệm, chúng tôi dùng các cảm biến điện tử nhỏ để đo những thay đổi này.",
 "We also examine books for evidence of insect activity. Tiny holes may indicate the presence of beetles. Suspect volumes are isolated before treatment. One method involves placing them in a sealed bag and lowering the temperature in a freezer. This avoids potentially harmful chemicals. When pages need physical support, conservators may use thin Japanese paper attached with a paste made from starch. Such repairs can be reversed if necessary. Digital imaging is another important tool, but it has limits. A scan rarely conveys the texture of the original paper, and that may be exactly what a historian wants to study.": "Chúng tôi cũng kiểm tra sách để tìm dấu vết côn trùng. Những lỗ nhỏ li ti có thể báo hiệu có bọ cánh cứng. Sách nghi bị côn trùng xâm nhập được cách ly trước khi xử lý. Một phương pháp là đặt sách vào túi kín rồi hạ nhiệt độ trong tủ đông. Cách này tránh dùng hóa chất có thể gây hại. Khi cần gia cố trang sách, chuyên gia bảo tồn có thể dùng giấy Nhật mỏng dán bằng hồ tinh bột. Nếu cần, có thể tháo bỏ phần gia cố. Ghi hình kỹ thuật số cũng là công cụ quan trọng nhưng có giới hạn. Bản quét hiếm khi truyền tải được kết cấu bề mặt giấy gốc, trong khi đó có thể chính là điều nhà sử học muốn nghiên cứu."
}
function scoreQuestion(){
 const {section,pos,n,m}=scoreRun,q=section.questions[pos]
 const text=m%3===2?link('▷ Nghe tiếng Anh','loopSpeak(scoreRun.section.questions[scoreRun.pos].audio||scoreRun.section.text)'):m%3===0?`<article id="scoreReading" style="white-space:pre-line" lang="en">${safe(section.text)}</article>`:''
 const clue=m===3&&section.text?section.text.split(/(?<=[.!?])\s+/).find(line=>line.toLowerCase().includes(q.a.toLowerCase())):null
 const task=taskPlus(q.a,q.e+(clue?' Đối chiếu “'+clue+'”':''),q.o)
 currentPlus.prompt=q.p
 if(m%3===2){
  currentPlus.source=q.audio||section.text
  if(!q.audio)currentPlus.excerpt=bandExcerpts.get(section.text.slice(0,42)+'|'+q.p)
  currentPlus.pending=q.audio?[]:section.questions.filter(x=>x!==q).map(x=>x.a)
  currentPlus.transcriptVi=q.audio?q.words?.find(w=>w.example===q.audio)?.translation:listeningTranslations[section.text]
 }
 currentPlus.errorKey=['band',n,m,scoreBands[n].sections[m-1].questions.indexOf(q)].join(':')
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
  if(last&&!run.retry){
   const results=learning.bandBest??={}
   const record=results[scoreBands[n].name]??={}
   record[m]=Math.max(record[m]||0,run.hits)
   saveLearning()
  }
  el('resultPlus').innerHTML+=btn(last?'Xem kết quả':'Câu tiếp theo','nextScoreQuestion()')
  if(m%3===0)addProof(el('scoreReading'),el('resultPlus'),q)
 }
 return `<small>Câu ${pos+1} / ${section.questions.length}</small>${section.note?`<article style="white-space:pre-line">${safe(section.note)}</article>`: ''}${text}<p lang="en">${safe(q.p)}</p>${task}`
}
function repeatScoreErrors(){
 const r=scoreRun
 scoreRun={...r,retry:true,section:{...r.section,questions:r.errors},pos:0,hits:0,errors:[]}
 el('bandTask').innerHTML=scoreQuestion()
 el('bandTask').scrollIntoView({block:'start'})
}
function nextScoreQuestion(){
 const run=scoreRun,root=el('bandTask')
 if(!run||!root||!currentPlus.done||run.pos>=run.section.questions.length)return
 stopPlayback()
 const {n,m,section,hits,errors}=run
 if(++run.pos<section.questions.length)root.innerHTML=scoreQuestion()
 else root.innerHTML=`<h3>Đúng ${hits}/${section.questions.length} câu</h3>${resultMarks(section.questions,errors)}
 ${m%3===2?section.questions[0].audio?section.questions.map(q=>spokenBlock(q.audio,q.words.find(w=>w.example===q.audio)?.translation,true)).join(''):spokenBlock(section.text):''}
 ${errors.length?btn('Làm lại câu sai','repeatScoreErrors()'):''}
 ${errors.map(q=>`<p class="bad">✗ ${safe(q.p)}<br><b class="answerRight">${safe(q.a)}</b> · ${safe(q.e)}</p>`).join('')}`+
 actions([['Làm lại',`lab('scores',${n},${m})`],[m<30?(m%3?'Phần tiếp theo':'Bộ tiếp theo'):'Xem tiến độ',`lab('scores',${n},${m===30?0:m+1})`]])
 if(m%3===0&&run.pos>=section.questions.length)readingRecap(root,section.text,section.questions)
 root.scrollIntoView({block:'start'})
}
function selectPlus(id,values,val){
 return `<select id="${id}">${values.map(x=>`<option ${x==val?'selected':''}>${x}</option>`).join('')}</select>`
}
// Store references, never rendered HTML or actions, for completed days.
let displayedPlanDay
function dayPriority(day,rows){
 const needs=rows.filter(r=>r.weak||r.pending)
 if(!needs.length)return null
 // Reserve every third day for the next skills without losing the main focus.
 const row=needs[needs.length>1&&day%3===0?1+(day/3-1)%(needs.length-1):0]
 const pool=row.questions.filter(q=>row.pending?q.pending:q.wrong)
 const q=pool[(day-1)%Math.min(pool.length,5)]
 return {key:q.key,attempts:row.attempts,misses:row.misses,pending:row.pending}
}
function dailyFocus(a,c,day,band){
 const finished=!!a.checked?.[day]
 const rows=skillRows(c)
 const ref=finished?a.focusDays?.[day]:dayPriority(day,rows)
 displayedPlanDay={a,day,ref}
 const stats=link('Xem thống kê '+names[c],`lab('insights',${c})`)
 const standard=finished?'Đã hoàn thành theo lịch cơ bản.':!rows.length?'Chưa có kết quả. Hãy làm bài theo lịch để nhận gợi ý cho khóa này.':
  rows.every(r=>r.attempts<5)?'Đang thu thập kết quả. Lịch hôm nay vẫn theo mục tiêu đã chọn.':'Không có kỹ năng cần ưu tiên. Tiếp tục theo lịch để duy trì kết quả.'
 const fallback={tasks:[],note:`<p>${standard}</p>${stats}`}
 if(!ref||!/^([a-z]+(:\d+)+|\d+-\d+)$/.test(ref.key))return fallback
 let q
 try{q=describeError(ref.key)}catch{return fallback}
 if(q.course!==c)return fallback
 const {attempts,misses,pending}=ref
 if(![attempts,misses,pending].every(Number.isSafeInteger))return fallback
 const skill=q.skill
 const tasks=skillTasks(c,{skill,questions:[q]},day)
 const index=['Ngữ pháp','Nghe','Đọc hiểu'].indexOf(skill)
 if(band&&index>=0&&(!ref.key.startsWith('exam:')||day%2===0)){
  // Practise the selected target even if the mistake came from another score band.
  const n=scoreBands.indexOf(band)
  const choices=band.sections.map((s,i)=>i+1).filter(m=>(m-1)%3===index)
  const best=learning.bandBest?.[band.name]||{}
  const cycle=choices.slice((day-1)%10).concat(choices.slice(0,(day-1)%10))
  const m=finished?ref.part:cycle.find(m=>best[m]==null)??cycle.slice().sort((x,y)=>best[x]-best[y])[0]
  if(choices.includes(m)){
   ref.part=m
   tasks[1]=[band.name+' · '+skill+' · Bộ '+Math.ceil(m/3),`lab('scores',${n},${m})`]
  }
 }
 if(pending)tasks.push([(finished?'Sổ câu sai · ':'Sửa '+pending+' câu · ')+skill,`mistakes(${c},'${skill}')`])
 const result=attempts?`${attempts-misses}/${attempts} lượt đúng (${Math.round(100*(attempts-misses)/attempts)}%)`:'Chưa có lượt mới'
 const reason=attempts>=5&&(1-misses/attempts)<.7?'Tỷ lệ đúng dưới 70%.':'Còn lỗi cần sửa.'
 return {tasks,note:`<section class="panel" id="dailyFocus"><small>${finished?'Đã học':'Ưu tiên hôm nay'} · ${names[c]}</small>
 <h3>${skill}</h3><p>${result} · ${pending} câu chưa sửa${finished?' khi hoàn thành':''}</p>
 <small>${reason} Gợi ý dựa trên ${safe(q.title)}.</small>${stats}</section>`}
}
function planCourse(target){
 const b=scoreBands[targets.indexOf(target)-2]
 return !b?0:b.toe?1:2
}
function activatePlan(next){
 const saved=learning.otherPlans??={}
 const current=learning.plan
 if(current&&planCourse(current.target)!==planCourse(next.target))saved[planCourse(current.target)]=current
 delete saved[planCourse(next.target)]
 learning.plan=next
 saveLearning()
 lab('plan')
}
function examPlanTask(course,day){
 if(!course)return null
 const recent=(desk.data.results||[]).filter(r=>r.bySkill&&tests[r.i]&&isToe(r.i)===(course===1)).slice(0,3)
 const stats=new Map()
 for(const r of recent)for(const [k,row] of Object.entries(r.bySkill)){
  if(!Array.isArray(row)||row.length!==3||!row.every(Number.isSafeInteger))continue
  const [n,ok,blank]=row
  if(blank<0||ok<0||ok+blank>n||n===blank)continue
  const id=Number(k)
  if(!Number.isInteger(id)||!partGroups(r.i)[id])continue
  const g=stats.get(id)||{id,n:0,ok:0}
  g.n+=n-blank;g.ok+=ok;stats.set(id,g)
 }
 const weak=[...stats.values()].filter(g=>g.n>=3&&g.ok<g.n).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n)[0]
 if(!weak)return null
 const m=weak.id
 const pool=tests.map((t,i)=>i).filter(i=>{
  if(i>=20&&i<40||isToe(i)!==(course===1))return false
  const si=course===1?Number(m>=4):Number(m>0&&m<6)
  return tests[i].sections[si].blocks.some(b=>course===1?b.part===m+1:m>=6?b.part===m-5:b.qs.some(q=>readingType(q)===m))
 })
 const fresh=pool.filter(i=>!recent.some(r=>r.i===i))
 const options=fresh.length?fresh:pool
 if(!options.length)return null
 const t=options[(day-1)%options.length]
 return ['Ôn '+partGroups(t)[m]+' · đúng '+weak.ok+'/'+weak.n+' câu đã làm trong '+recent.length+' lượt thi gần nhất',`lab('parts',${t},${m})`]
}
function plan(n){
 const placed=learning.placement.length===15?diagnostic.filter((q,i)=>q.a===learning.placement[i]).length:0
 const a=learning.plan||{target:targets[placed>=6?1:0],minutes:20,length:30,start:dayKey(),level:placed>=12?'Nâng cao':placed>=6?'Đã có nền':'Mới bắt đầu'}
 const idx=Math.max(0,targets.indexOf(a.target)),band=scoreBands[idx-2],c=!band?0:band.toe?1:2
 const today=Math.min(+a.length,Math.max(1,1+Math.round((Date.parse(dayKey())-Date.parse(a.start))/86400000)))
 const missed=Array.from({length:today-1},(_,i)=>i+1).find(i=>!a.checked?.[i])
 const day=Math.min(+a.length,n||missed||today)
 const completed=Object.values(a.checked||{}).filter(Boolean).length
 const stage=(day-1)/a.length
 const focus=stage<.34?'Xây nền':stage<.75?'Luyện theo kỹ năng':'Đánh giá và ôn lỗi'
 const topic=picTopics.map((_,i)=>i).filter(t=>picIn(t,[4,2,3][c]))[(day-1+idx*7)%100]
 const level=['Mới bắt đầu','Đã có nền','Nâng cao'].indexOf(a.level)
 const unit=Math.min(41,Math.floor(stage*42)+Math.max(0,level)*7)
 const tasks=[['Ôn '+picTopics[topic].title,'beginCards('+deck[picDeckKey(picTopics[topic].words[0].id)].t+')'],[zeroLabel(unit),'zeroOpen('+unit+')']]
 if(band){
  const part=(day-1)%band.sections.length
  tasks.push([band.name+' · Bộ '+(1+Math.floor(part/3))+' · '+band.sections[part].name,`lab('scores',${idx-2},${part+1})`])
 }
 if(c){
  const forms=tests.map((_,i)=>i).filter(i=>(i<20||i>=40)&&isToe(i)===(c===1))
  const j=band.route[(day-1)%7],t=forms[(Math.floor((day-1)/7)+(j>=4&&c===2?2:0))%forms.length]
  tasks[1]=[tests[t].name+' · '+partGroups(t)[j],`lab('parts',${t},${j})`]
 }else if(!idx&&day<=14)tasks.push(['Khẩu hình và âm mẫu',`lab('ipa',${(day-1)*3})`])
 if(c){
  const pool=patternTopics.filter(t=>t.course===c)
  const topicId=pool[(day-1+Math.max(0,level)*50)%pool.length].i
  if(+a.minutes>=20)tasks.push(['Cấu trúc · '+safe(patternTopics[topicId].title),`lab('patterns',${topicId},1)`])
  const clipsForCourse=clips.map((x,i)=>i).filter(i=>clips[i].l.course===c)
  if(+a.minutes>=40&&clipsForCourse.length)tasks.push(['Chép chính tả · '+names[c],`dictate(${clipsForCourse[(day-1)%clipsForCourse.length]})`])
 }else if(+a.minutes>=20)tasks.push([day%2?'Đọc hiểu':'Hội thoại',`lab("${day%2?'read':'dialog'}",${(day-1+level*25)%100})`])
 if(!c&&+a.minutes>=40)tasks.push(['Chính tả','lab("sentences",'+(day*3)+',2)'])
 if(+a.minutes>=60)tasks.push([c===2?'Viết và nói':c===1?'Luyện câu TOEIC':'Ngữ pháp từng bước',c===2?"lab('writing')":c===1?"lab('parts',1,4)":"lab('grammar',"+day+")"])
 if(day%7===0||stage>.75)tasks.push([c?'Thi thử':'Làm lại câu sai',c?'examHome()':'mistakes(0)'])
 if(c===1){
  const fieldIndex=Math.floor((day-1)*toeicFields.length/a.length)
  const field=toeicFields[fieldIndex]
  const firstDay=Math.ceil(fieldIndex*a.length/toeicFields.length)
  const k=(day-1-firstDay)%3
  const fieldTask=mode=>[field.title+' · '+fieldModes[mode],`usageQuiz(${field.field+mode})`]
  tasks.splice(3,0,tasks[0])
  tasks[0]=fieldTask(k)
  if(day===firstDay+2&&day===Math.ceil((fieldIndex+1)*a.length/toeicFields.length))tasks.splice(3,0,fieldTask(2))
 }
 const tailored=dailyFocus(a,c,day,band)
 const examTask=!a.checked?.[day]&&examPlanTask(c,day)
 if(examTask)tailored.tasks.splice(2,0,examTask)
 const ordered=tailored.tasks.length?[...tailored.tasks,...(band?[tasks[2],tasks[0],tasks[1],...tasks.slice(3)]:tasks)]:tasks
 const unique=ordered.filter(([,fn],i)=>ordered.findIndex(([,f])=>f===fn)===i)
 const limit=+a.minutes>=60?6:+a.minutes>=40?5:+a.minutes>=20?4:band?3:2
 const taskButton=([t,f],i)=>`<button class="item" onclick="${f.replaceAll('"','&quot;')}"><span>${i+1}. ${t}</span>${arrow}</button>`
 const alternatives=unique.slice(limit)
 const saved=Object.values(learning.otherPlans||{}).filter(p=>p&&targets.includes(p.target))
 return `${saved.length?'<small>Tiếp tục lộ trình khác</small>'+actions(saved.map(p=>[p.target+' · '+Object.keys(p.checked||{}).length+'/'+p.length+' ngày',`activatePlan(learning.otherPlans[${planCourse(p.target)}])`])):''}
 <details class="panel" id="planSettings" ${learning.plan?'':'open'}><summary>${learning.plan?safe(a.target)+' · '+a.minutes+' phút/ngày · Chỉnh lịch':'Thiết lập lộ trình'}</summary><div class="filters">${[['goalPlus',targets,a.target],['levelPlus',['Mới bắt đầu','Đã có nền','Nâng cao'],a.level],['minutesPlus',[10,20,40,60],a.minutes],['lengthPlus',[30,60,90],a.length]].map(([id,v,x],j)=>'<label>'+['Mục tiêu','Trình độ','Phút/ngày','Số ngày'][j]+' '+selectPlus(id,v,x)+'</label>').join('')}</div>
 ${btn(learning.plan?'Lưu lịch học':'Bắt đầu từ hôm nay','startPlan()')}<small>Đổi thời lượng hoặc trình độ vẫn giữ ngày bắt đầu. Đề thi thử cần buổi riêng.</small>${learning.plan?link('Bắt đầu lại từ hôm nay','startPlan(true)'):''}</details>
 <details><summary>Lịch học · ${Object.keys(a.checked||{}).length} ngày đã hoàn thành</summary>
 ${actions(Array.from({length:+a.length},(_,i)=>[(a.checked?.[i+1]?'✓ ':'')+(i+1),`goPlanDay(${i+1})`]))}</details>
 ${missed&&day===missed?link('Đang học bù · Chuyển tới ngày '+today,'goPlanDay('+today+')'):''}<h3 id="dayTitle">Ngày ${day}/${a.length} · ${focus}</h3><small>Đã hoàn thành ${completed}/${a.length} ngày${a.checked?.[day]?' · ✓ Đã học ngày này':''}</small>${track(4*completed/a.length)}
 ${tailored.note}
 <div id="dailyTasks">${unique.slice(0,limit).map(taskButton).join('')}</div>
 ${alternatives.length?'<details><summary>Luyện thêm · '+alternatives.length+' hoạt động</summary>'+alternatives.map(taskButton).join('')+'</details>':''}
 ${learning.plan?btn(a.checked?.[day]?'Bỏ đánh dấu hoàn thành':'Hoàn thành ngày '+day,`toggleDay(${day})`):''}
 ${actions([...(day>1?[['Ngày trước','goPlanDay('+(day-1)+')']]:[]),['Hôm nay','goPlanDay(0)'],...(day<a.length?[['Ngày sau','goPlanDay('+(day+1)+')']]:[])])}`
}
function goPlanDay(day){
 lab('plan',day)
 el('dayTitle').scrollIntoView({block:'start'})
}
function toggleDay(day){
 const checked=learning.plan.checked??={}
 const snapshots=learning.plan.focusDays??={}
 if(checked[day]){
  delete checked[day]
  delete snapshots[day]
 }else{
  checked[day]=true
  if(displayedPlanDay?.a===learning.plan&&displayedPlanDay.day===day&&displayedPlanDay.ref)snapshots[day]={...displayedPlanDay.ref}
 }
 saveLearning()
 goPlanDay(day)
}
function startPlan(restart=false){
 const next={target:el('goalPlus').value,level:el('levelPlus').value,minutes:+el('minutesPlus').value,length:+el('lengthPlus').value,start:dayKey()}
 const current=learning.plan
 const previous=current&&planCourse(current.target)===planCourse(next.target)?current:learning.otherPlans?.[planCourse(next.target)]
 if(!restart&&previous?.target===next.target){
  if(Object.keys(previous.checked||{}).some(d=>Number(d)>next.length)){
   alert('Có ngày đã hoàn thành nằm ngoài lịch mới. Hãy chọn thời gian dài hơn hoặc bắt đầu lại.')
   return
  }
  activatePlan({...previous,...next,start:previous.start})
  return
 }
 if(previous&&Object.keys(previous.checked||{}).length&&!confirm('Bắt đầu lại sẽ thay lịch và các ngày đã đánh dấu của khóa này. Tiếp tục?'))return
 activatePlan(next)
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
 <div class="dictSearch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="quick" aria-label="Tìm từ" oninput="findPlus(this.value)" placeholder="Nhập từ hoặc cụm từ" autocomplete="off"><button id="clearQuery" aria-label="Xóa từ tìm kiếm" onclick="el('quick').value='';findPlus('');el('quick').focus()">Xóa</button></div></header>${helpSteps('Cách tra và lưu từ',['Nhập từ hoặc cụm từ tiếng Anh vào ô tìm kiếm. Nếu không thấy từ, thử dạng nguyên mẫu hoặc số ít.','Khi có nút Nghe, chạm để nghe từ. Chạm câu ví dụ để nghe cả câu.','Nếu có biểu tượng sao, chạm để lưu từ vào bộ Đã lưu trong Ôn thẻ.'])}<div id="matches"></div>`
 el('quick').value=s
 popup.querySelector('.dictTitle button').autofocus=!!s
 popup.showModal()
 findPlus(s)
 if(!s)el('quick').focus()
}
function saveGloss(button){
 const area=button.closest('li')||button.closest('.entry')
 const en=button.closest('.entry').querySelector('h2').textContent.trim()
 const vi=area.querySelector('strong').textContent.trim()
 const s=area.querySelector('.sentenceBlock button')?.textContent||en
 if(!en||!vi)return
 const words=desk.data.words??={}
 if(!Object.hasOwn(words,en)){
  Object.defineProperty(words,en,{value:{en,vi,s,p:s.replace(en,'___')},enumerable:true,configurable:true,writable:true})
  desk.save()
 }else if(words[en].vi!==vi){
  if(!confirm('Thay nghĩa đã lưu của “'+en+'” bằng nghĩa này?'))return
  words[en]={en,vi,s,p:s.replace(en,'___')}
  desk.save()
 }
 button.textContent='★ Đã lưu vào Sổ tay'
}
function entryHTML(w){
 if(w.unit!=null&&w.local)return '<section class="entry">'+studyHub.phraseRow(w)+'</section>'
 if(w.local)return `<section class="entry"><div class="entryTop"><div><h2 lang="en">${safe(w.en)}</h2><strong>${safe(w.vi)}</strong></div></div>
 <div class="wordActions"><button onclick="speak(this.closest('.entry').querySelector('h2').textContent)">▷ Nghe từ</button><button onclick="saveGloss(this)">☆ Lưu từ</button><button onclick="lingoFeatures.saveToFsrs(this)">+ FSRS</button></div>
 ${w.example?`<div class="sentenceBlock"><button lang="en" onclick="speak(this.textContent)">${safe(w.example)}</button></div>`:''}
 ${lexDetails(w.en,true)}</section>`
 const id=w.photo
 const sound=id==null?`speak(deck[${w.key}].en)`:`picListen(${id})`
 const type=id==null?'':wordTypes(w.en)
 const audio=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/></svg>`
 return `<section class="entry"><div class="entryTop"><div><h2 lang="en">${safe(w.en)}</h2>
 <div class="phonetic">${w.ipa?'/'+safe(w.ipa)+'/':''} ${type}</div><strong>${safe(w.vi)}</strong></div>
 ${id==null?'':`<img src="${pictureArt[id]}" alt="${safe(w.vi)}">`}</div>
 <div class="wordActions"><button onclick="${sound}">${audio} Nghe</button>${starButton(w.key)}<button onclick="lingoFeatures.saveToFsrs(this)">+ FSRS</button></div>
 <div class="sentenceBlock"><button lang="en" onclick="${id==null?`speak(deck[${w.key}].example)`:`picListen(${id},'example')`}">${safe(w.example)} ${audio}</button>${id!=null?`<p>${safe(pictureTranslations[id])}</p>`:w.translation?`<p>${safe(w.translation)}</p>`:''}</div>
 ${w.topic.tip?safe(w.topic.tip):lexDetails(w.en,true)}
 ${id!=null?`<details><summary>Báo lỗi thẻ</summary>${actions([['Ảnh sai nghĩa','flagPic('+id+',0,this)'],['Dịch chưa chuẩn','flagPic('+id+',1,this)']])}</details>`:''}</section>`
}
// Local bilingual supplement. Each row pairs an English entry and a Vietnamese gloss.
const commonDictionary=`the|mạo từ xác định, chỉ người hoặc vật đã biết
a|một (trước âm phụ âm)
an|một (trước âm nguyên âm)
to|đến, tới, để (trước động từ)
I|tôi, mình
you|bạn, các bạn
he|anh ấy, cậu ấy
she|cô ấy, chị ấy
it|nó, điều đó
we|chúng tôi, chúng ta
they|họ, chúng
me|tôi (tân ngữ)
him|anh ấy (tân ngữ)
her|cô ấy, của cô ấy
us|chúng tôi, chúng ta (tân ngữ)
them|họ, chúng (tân ngữ)
my|của tôi
your|của bạn
his|của anh ấy
its|của nó
our|của chúng ta, của chúng tôi
their|của họ
mine|của tôi, mỏ
yours|của bạn
ours|của chúng ta
theirs|của họ
this|này, cái này
that|đó, kia, rằng
these|những cái này
those|những cái kia
who|ai, người mà
whom|ai (tân ngữ)
whose|của ai
which|cái nào, mà
what|gì, cái gì
where|ở đâu
when|khi nào, khi
why|tại sao
how|như thế nào
how much|bao nhiêu, giá bao nhiêu
how many|bao nhiêu (danh từ đếm được)
how long|bao lâu, dài bao nhiêu
how often|bao lâu một lần
be|là, thì, ở
am|là, ở (đi với I)
is|là, ở (ngôi thứ ba số ít)
are|là, ở (đi với you hoặc chủ ngữ số nhiều)
was|đã là, đã ở (quá khứ của am, is)
were|đã là, đã ở (quá khứ của are)
been|phân từ quá khứ của be
being|đang là, sự tồn tại
have|có, dùng làm trợ động từ trong thì hoàn thành
has|có (ngôi thứ ba số ít)
had|đã có (quá khứ và phân từ của have)
do|làm, trợ động từ trong câu hỏi và phủ định
does|làm (ngôi thứ ba số ít)
did|đã làm (quá khứ của do)
done|đã làm xong
can|có thể, lon
could|có thể, đã có thể, dùng khi nhờ vả lịch sự
would|sẽ (giả định), thường làm trong quá khứ
should|nên, lẽ ra nên
must|phải, chắc hẳn
might|có lẽ, có thể
may|có thể, được phép, tháng Năm
will|sẽ, ý chí
shall|sẽ, dùng khi đề nghị với I hoặc we
would like|muốn (cách nói lịch sự)
have to|phải làm gì
used to|đã từng, trước đây thường
be going to|dự định, sắp
in|trong, vào
of|của, thuộc về
for|cho, vì, trong khoảng
on|trên, vào (ngày)
before|trước, trước khi
after|sau, sau khi
at|tại, vào lúc
with|với, cùng với
about|về, khoảng
by|bởi, bằng, chậm nhất vào
from|từ
as|như, với tư cách là, khi
over|ở phía trên, hơn, đã kết thúc
under|bên dưới, dưới mức
during|trong suốt, trong thời gian
until|cho đến khi
without|không có, mà không
into|vào trong, thành
through|xuyên qua, thông qua
around|xung quanh, khoảng
between|giữa
behind|đằng sau
inside|bên trong
outside|bên ngoài
across|ngang qua, bên kia
along|dọc theo
out|ra ngoài
up|lên trên
down|xuống dưới
off|tắt, rời khỏi
and|và
or|hoặc
but|nhưng
if|nếu, liệu
whether|liệu có hay không
because|bởi vì
so|vì vậy, rất
while|trong khi
although|mặc dù
than|hơn, so với
not|không
no|không, không có
yes|vâng, có
there|ở đó
here|ở đây
more|nhiều hơn, thêm
most|hầu hết, nhiều nhất
some|một số, một ít
any|bất kỳ, chút nào
anyone|bất kỳ ai
everyone|mọi người
something|điều gì đó
much|nhiều (không đếm được)
many|nhiều (đếm được)
little|nhỏ, ít
few|ít, vài
every|mỗi, mọi
both|cả hai
all|tất cả
too|cũng, quá
only|chỉ, duy nhất
just|vừa mới, chỉ
still|vẫn, đứng yên
already|đã, rồi
now|bây giờ
today|hôm nay
yesterday|hôm qua
tomorrow|ngày mai
Friday|thứ Sáu
first|đầu tiên, trước hết
next|tiếp theo
last|cuối cùng, vừa qua, kéo dài
latest|mới nhất
early|sớm
soon|sớm, chẳng bao lâu
twice|hai lần
long|dài, lâu
short|ngắn, thấp
same|giống nhau, cùng
better|tốt hơn
sure|chắc chắn
local|thuộc địa phương
public|công cộng, công chúng
final|cuối cùng, trận chung kết
free|miễn phí, rảnh, tự do
time|thời gian, lần
home|nhà, về nhà
way|đường, cách thức
room|phòng, chỗ trống
staff|nhân viên, đội ngũ
problem|vấn đề, bài toán
plan|kế hoạch, lên kế hoạch
job|công việc
date|ngày tháng, cuộc hẹn
past|quá khứ, đã qua
project|dự án, dự kiến
opening|sự khai trương, vị trí còn trống
transport|vận tải, vận chuyển
role|vai trò
food|thức ăn
care|sự chăm sóc, quan tâm
form|biểu mẫu, hình thành
town|thị trấn
need|cần, nhu cầu
like|thích, giống như
take|lấy, mang đi, mất (thời gian)
get|nhận, lấy, trở nên
let|cho phép, để cho
see|nhìn thấy, hiểu
find|tìm thấy
ask|hỏi, yêu cầu
use|sử dụng, công dụng
make|làm, tạo ra
keep|giữ, tiếp tục
pay|trả tiền, tiền công
go|đi
stop|dừng lại, điểm dừng
put|đặt, để
spend|chi tiêu, dành thời gian
meet|gặp, đáp ứng
look|nhìn, trông có vẻ
start|bắt đầu
try|thử, cố gắng
teach|dạy
return|trở về, trả lại
turn|rẽ, xoay, lượt
think|nghĩ, cho rằng
watch|xem, đồng hồ đeo tay
come|đến
reduce|giảm
bring|mang đến
hear|nghe thấy
own|sở hữu, của riêng
know|biết, quen
include|bao gồm
expect|mong đợi, dự kiến
run|chạy, điều hành
eat|ăn
write|viết
read|đọc
speak|nói
buy|mua
give|cho, đưa
say|nói
tell|kể, bảo
leave|rời đi, để lại, nghỉ phép
feel|cảm thấy
understand|hiểu
hello|xin chào
thanks|cảm ơn
thank you|cảm ơn bạn
please|vui lòng
sorry|xin lỗi, lấy làm tiếc
goodbye|tạm biệt
how are you|bạn khỏe không
don't|không (viết tắt của do not)
doesn't|không (viết tắt của does not)
didn't|đã không (viết tắt của did not)
can't|không thể
won't|sẽ không
I'm|tôi là, tôi đang (viết tắt của I am)
it's|viết tắt của it is hoặc it has`.split('\n').map(row=>{
 const [en,vi]=row.split('|')
 return {en,vi,local:true}
})
const baseForms=new Map('went:go gone:go took:take taken:take got:get gotten:get found:find made:make spent:spend taught:teach saw:see seen:see met:meet paid:pay kept:keep thought:think came:come brought:bring heard:hear knew:know known:know ran:run ate:eat eaten:eat wrote:write written:write spoke:speak spoken:speak bought:buy gave:give given:give said:say told:tell left:leave felt:feel understood:understand children:child men:man women:woman feet:foot teeth:tooth mice:mouse'.split(' ').map(pair=>pair.split(':')))
function dictionaryRoots(q){
 const roots=[baseForms.get(q)]
 if(/ies$/.test(q))roots.push(q.slice(0,-3)+'y')
 if(/s$/.test(q))roots.push(q.slice(0,-1))
 if(/es$/.test(q))roots.push(q.slice(0,-2))
 if(/ied$/.test(q))roots.push(q.slice(0,-3)+'y')
 if(/(ing|ed)$/.test(q)){
  const stem=q.replace(/(ing|ed)$/,'')
  roots.push(stem,stem+'e')
  if(/(.)\1$/.test(stem))roots.push(stem.slice(0,-1))
 }
 return roots.filter(Boolean)
}
let dictionaryIndex
function getDictionary(){
 if(!dictionaryIndex){
  const phrases=usageGroups.flatMap(g=>g.cards.map(c=>({local:true,en:c.title,vi:c.form,example:c.example})))
  dictionaryIndex=[...deck,...commonDictionary,...phrases,...phraseUnits.flatMap(u=>u.words.map(w=>({...w,local:true})))].map(w=>({w,en:norm(w.en),vi:norm(w.vi)}))
 }
 return dictionaryIndex
}
const dictionaryFiles=new Map()
let lookupDelay
async function dictionaryFile(key){
 const letter=/^[a-z]/.test(key)?key[0]:'other'
 if(!dictionaryFiles.has(letter)){
  if(dictionaryFiles.size>=3)dictionaryFiles.delete(dictionaryFiles.keys().next().value)
  const request=fetch('dictionary/'+letter+'.json').then(r=>{
   if(!r.ok)throw Error(r.status)
   return r.json()
  }).catch(e=>{dictionaryFiles.delete(letter);throw e})
  dictionaryFiles.set(letter,request)
 }
 return dictionaryFiles.get(letter)
}
const dictionaryCredit=`<small class="dictCredit">Dữ liệu mở rộng · <a href="https://github.com/skypediacode/english-vietnamese-dictionary" target="_blank" rel="noopener">Skypedia</a> / MinhQND · <a href="dictionary/ATTRIBUTION.txt" target="_blank" rel="noopener">CC BY-SA 4.0 và nguồn</a></small>`
async function expandedLookup(node,key,hasHead){
 try{
  const group=await dictionaryFile(key)
  if(!node.isConnected)return
  let word=key
  if(!Object.hasOwn(group,key))word=dictionaryRoots(key).find(x=>Object.hasOwn(group,x))
  if(word){
   const [en,ipa,senses]=group[word]
   const body=`<section class="entry"><div class="entryTop"><div>${word===key?'':'<small>Dạng gốc có thể phù hợp</small>'}<h2 lang="en">${safe(en)}</h2><div class="phonetic">${safe(ipa)}</div></div></div>
    <div class="wordActions"><button onclick="speak(this.closest('.entry').querySelector('h2').textContent)">▷ Nghe từ</button></div>
    <ol>${senses.map(([vi,ex])=>`<li><strong>${safe(vi)}</strong> <button class="link" onclick="saveGloss(this)">Lưu nghĩa này</button>${ex?`<div class="sentenceBlock"><button lang="en" onclick="speak(this.textContent)">${safe(ex)}</button></div>`:''}</li>`).join('')}</ol>${dictionaryCredit}</section>`
   node.innerHTML=hasHead?`<details><summary>Thêm nghĩa và ví dụ · ${senses.length}</summary>${body}</details>`:body
   node.parentElement.querySelector('.dictMiss')?.remove()
  }else{
   const similar=Object.keys(group).filter(w=>w.startsWith(key)).slice(0,6)
   node.innerHTML=similar.length?`<div class="filters">${similar.map(w=>`<button onclick="el('quick').value=this.textContent;findPlus(this.textContent)">${safe(group[w][0])}</button>`).join('')}</div>${dictionaryCredit}`:''
  }
 }catch{
  node.textContent='Chưa tải được từ điển mở rộng. Kiểm tra mạng hoặc tải gói ngoại tuyến.'
 }
}

function findPlus(s){
 clearTimeout(lookupDelay)
 const raw=s.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/^[.,!?“”"()]+|[.,!?“”"()]+$/g,'').replace(/\s+/g,' ')
 const q=norm(raw),root=el('matches'),index=getDictionary()
 el('clearQuery').hidden=!s
 root.scrollTop=0
 if(!q){
  root.innerHTML='<p>Tra từ, cụm từ tiếng Anh hoặc nghĩa tiếng Việt, có thể gõ không dấu.</p><div class="filters">'+['over','went','take a break','cảm ơn'].map(t=>'<button onclick="el(\'quick\').value=this.textContent;findPlus(this.textContent)">'+t+'</button>').join('')+'</div><small>'+new Set(index.map(x=>x.en)).size.toLocaleString('vi-VN')+' mục trong kho học · Từ điển mở rộng 109.258 mục</small>'+dictionaryCredit
  return
 }
 const roots=dictionaryRoots(q)
 const rank=({en,vi,w})=>{
  const accented=raw!==q
  if(w.vi.toLowerCase()===raw&&accented)return 0
  if(en===q)return accented?2:0
  if(vi===q)return 1
  if(!accented&&roots.includes(en))return 3
  if(en.startsWith(q)||vi.startsWith(q))return 4
  return 5
 }
 const seen=new Set()
 const hits=index.filter(x=>x.en.includes(q)||x.vi.includes(q)||roots.includes(x.en))
 .map(x=>({...x,score:rank(x)})).sort((a,b)=>a.score-b.score||Number(b.w.photo!=null)-Number(a.w.photo!=null)||a.en.length-b.en.length)
 .filter(({w})=>{
  const key=[w.en,w.vi].join('|').toLowerCase()
  if(seen.has(key))return false
  seen.add(key)
  return true
 }).slice(0,10)
 const related=Object.hasOwn(wordData.lex,q)||wordData.awl.includes(q)
 let head=''
 if(hits[0]?.score<=3){
  const {w,score}=hits.shift()
  head=(score===3?'<small>Có thể bạn đang tìm dạng gốc</small>':'')+entryHTML(w)
 }else if(related)head='<h3>'+safe(q)+'</h3>'+link('Nghe từ',"loopSpeak(el('quick').value)")+lexDetails(q,true)
 else head='<p class="dictMiss">Chưa có mục khớp chính xác trong kho học.</p>'
 const hasHead=head.includes('class="entry"')
 const extra='<div id="dictExtra"><small>Đang tra từ điển mở rộng…</small></div>'
 root.innerHTML=(hasHead?head+extra:extra+head)+hits.map(({w})=>`<details><summary>${safe(w.en)} · ${safe(w.vi)}</summary>${entryHTML(w)}</details>`).join('')+`<a class="dictSource" href="https://dictionary.cambridge.org/dictionary/english-vietnamese/${encodeURIComponent(raw.replaceAll(' ','-'))}" target="_blank" rel="noopener">Tra Anh – Việt trên Cambridge ↗</a>`
 const node=el('dictExtra')
 lookupDelay=setTimeout(()=>expandedLookup(node,raw,hasHead),220)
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
 return `<section class="panel"><h3>Đọc và nghe</h3><button class="link" onclick="desk.home()">Cỡ chữ · Sao lưu và khôi phục</button>${actions([['Sáng / tối','setNight()']])}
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
var lingoPlaybackSession,voiceIndex
function clearVoiceState(){
 if(!lingoPlaybackSession)return
 clearTimeout(lingoPlaybackSession.timeout)
 lingoPlaybackSession.badge.remove()
 lingoPlaybackSession=null
}
const listeningTracks=new Set('232676fb 1000bc3a 41a205da 0d483183 7c877d95 168d34f3 55a33484 fdfbd17b fda80a0d 33b2df6b 9c3c5f1d 5d521b1f 196d341f 2ca53d48 1a96182c 7ff39b64 d5429806 c8279225 b9c5e0bd 432842c5 97886e64 624a1b89 5a357baf 23bee8a1 e7367b76 8de76b78 5440326a e1964061 b99380ae 6b3cd9e2 9004c541 fcd12258 cf7fe2c6 1ed86b85 e14ba003 aa4de017 da63c712 a6b6e4a1 1404673f a0c56f26 d6e5c1b2 13be54e4 2659cc83 eb2cfa5c 7b02386b 217b65e5 99895d8a 99c0915a 8b52835f a461c50e d958206a a7349898 cfb7133d 8b8c91a2 d4a9b71b fedf98ce 55e0e81b d3aceaed fbb2c1c2 e90847f5 f5456578 4050c212 c67fe63e 230cbf9e 760d9308 f8cb39ea 47916cd9 82774930 4dcbb6c0 288336b3 9a10b49e 37e9c058 fa115c08 8ac458a3 7ce3fb8d 8e75adf3 f2620a11 3bebfd2f ec4e5f76 95379039 c1b2d673 0f183bb9 431a97b9 906e49a2 31db140a d99c75fc 632ca80a 0ad93992 5deb2fb4 5cc6a789 32d38137 98d0503f aceb0bc0 b742e069 f89b1953 3b9b0b46 e028ceea c7db7100 2754a479 9a45b629 521ca8db 836c33da 49b59203 0076ee66 dcbd83c5 9ded7f2d b16fdb69 058a0a36 f613bc82 35cb1c7a b9a84fc2 7d516eda 8a980104 1be93cff 0435902f 2768abaf bbb0fece 0c52d71d 90871c5f 536372be 75f825e2 479da72c b6e2520f 02fe00df 90e1ad2d 12329952 6817dab5 91266c5e baed726b cffbd65f 34e75be6 14644506 5401ef1c 16e1a569 54ef99e2 e1fb7c59 e14cfc9e 27bc6090 23167ee0 28cb3e84 eef9061f 04d24666 1b270e8f b0c4d5eb 803a13ed 03d58c79 9824ce41 6a68e41d d184c597 de96da8a d7f049cd 6f54d905 b194171d 1dbf9887 737fd184 0c8647b3 8089cc5d 8cc7ce21 1a7ec5fa bac8c8be 55346b48 1ad64e6b 65846698 8c4e70ae 7b5e9e41 baa6717a 81e7ae61 bce4f5b6 cdc890f8 ca9c49b7 7dd98f43 8851a273 28610bd8 8810d4ca 34ddd0f7 8fa39bf8 fe42b071 4b7e41df c2c51201 ab91e1b8 df3e6290 7e104a3b aaa90b10 1109e31e 9dd1ebdd cc6cc3e7 11e5ad44 45619054 affbc51d 458fe9fc bdac95ba 8ce04db6 d5192008 8ab60e1d 4d5636d8 625d4639 60822081 1b8dcc21 986f46a1 01e72ef8 21241ce4 65a37b92 3417a137 8b658f06 5802bb74 6fb7a488 64827f73 0042357c a3c1f065 1f52e0ce f055e35d 4c7d15e1 7a34b024 eee7018b d9246c5c 2c28bd00 f582e68a 849db349 d37517fd 85e7a0f3 7ed60a52 414e87bf e478da05 3e488876 a9cfb6a7 8ea4ca6b ad26035b dd77bf10 8d8d4926 eec89d1c 032b2ae2 55a4b124 d6112c55 3c6b06bd e7c61b9c 570e067b d0393645 a9666d50 3e4c6212 c45677ca fa4b2e90 0fc49471 5f712720 71eb292e f0e88e89 13439083 b6eb6539 bdad1c66 d28efd0b db7f1ddf 21a1faa2 31ad9d54 b0726c13 641b19b8 3026b6d4 963d5864 c785a95a 96a12f3d 1b2326be f598dd55 6833bbf3 59225da1 24aa911f 8ae22dd6 89a5e115 09bde904 088ef85c 23152490 f5d1c105 44fd0f00 4656b0d2 8917868e 34ec4e50 07610524 1dc4ed60 b587c2d1 a8f584c9 2b26bf09 1c01f379 4266ae50 65bdfcf9 bead76da 2dd6db38 edeabc66 393b5ff9 69c46042 30b777b6 76be2427 1a974a8c c8471236 b5aaf734 cbe6eba7 cce3bd75 5f5272eb 64adc2fd b6113e1b 35ca1e6b d3306424 59c28182 fa5d1756 14a68373 b574c221 be5dd4b4 89ce752d 3ab681ba 89afabe6 7d1b339e f8f2463d 3f13bfd3 63ce6308 130c49ff 202e68a5 f9df7f89 c28f64eb 49c9e97c c83c7aa5 166e468a 12737bac b787cf69 e6cac8c7 c1700620 004bc113 3088c7ad 964a055d 69300e9a 82cf22b5 85c89519 4e91509e aadba80e 12e7cd7d 6d30dc19 9ab765dd 0362c475 1e1c599d 6665687c 22c5a12b 9d7cdca3 4ee2e1d5 98b785d0 877b8e0d 43c71f43 d2012568 733c0aae 75579c18 c41468ad ce253625 b4403890 b4191ab4 d9abd956 47b207db 468f4375 446db585 ac2053b4 4f550e67 4e7c9c49 eea0f50e 2697e51e 816553d6 e97dd80d eb976c36 fb807504 fa8b13cd 843f7ef3 25813893 d800c7fb 7a91065e ae51f6be 6c941b9a b0989b2d f3109cab 478f6112 6910b5e5 f9e0cf35 0f0670a5 94d6d838 84ffc3cf 61b5ae2b a1c25a6a 003d9faa 7e2344f2 34eeee24 8f82d815 6ed5e9c7 6ada82a8 ad41b006 fdcc7e1e 97ff31bb f74022ce f4c61d48 973519b4 eb3fb9d7 52cb1a49 6f77ec1e 035ee11f eb8e0909 da7e6dcd 46817ac5 59dae811 a5d3fc0c a8233235 00f657d3 2f7ea939 ef75e0a0 417a02fb e491b253 d8e93496 03623b7e 57cb100c 483846fc 239b8bfd a79c302b 38edc9f6 52485b53 e4ff5e77 49c7e9e6 a9f91931 a013aa75 a0d3afc1 59037f3a a9ba8930 78aedc7d 8a3c0e36 70c46560 1574ed70 6c609799 17a72733 a949766c 12abd353 689f571a 5bca03ac 332a5639 56a6426e 44522490 b66d2629 01709bbd c650c449 25b137aa 054c711b 876e42e9 fcfbbd37 28b2766c c5bd72b5 2da22bbb 3454169b ad7c0ac3 620b0338 0e6db616 e1ba9fbb b6354005 bbce0b01 3657fdea f5dd5fe5 53e4922d 64edd86d f2d937d0 1a3b8568 18d8c066 301c3c5f e238db31 2248acaf 12d874ed 8f9f3cdb 4bfdee84 7fa4aa59 d1052b6b 5a8bfe07 3f2a6378 ff24844f bb7cf9ab bd99d9f4 03d54bd6 9f7738a8 b3dddbdc 4c54c283 c94f84ab 1d700221 bc7325f2 79ea7aa1 eb920971 b8705e66 c25bc575 2d226eab 53382c95 db365a5c f4eb66ed 88b30481 7a5fc370 745950ca bf930dc9 475e1aa3 8be118b6 1287d06b 30de5125 4d9409ae 1254de6a ed6ac7d6 b5e342c0 4a6e35b5 c1c0bb8e f62ce734 853eacb8 61b69412 c9cfe473 51fd58a8 e9fdcc64 dc874b5d 82120383 5f415dbc a4fd173a 05de59e8 c85822b9 e7a8ffac 78c8f94d b1dcb35b 8bb9c0fd a5c3b8a1 cbd2b365 18adead2 0ae70708 0e28ff46 d84f5892 1f5396c1 d20bcfa5 eb17e933 18c25dd4 93fed3eb 57ca5cb7 60d33083 64ae4507 d0b7558f af5c029b 35c4a3d8 636a675b 49920651 2984b912 d4d37d85 c2d62378 2fd4b308 d800aa27 18cff548 6a28150e 4ff27b68 df5f3725 754bd971 ac032ee1 8d4f8ef4 fd30b441 c01cd013 293b6951 585fb8ee bfc4ecb4 72de1011 cacdf493 947a8e55 93a76fc4 f63ded57 52a56b93 7bcb9704 4d852fac 53b302c6 b5de38b6 3274466b 70d2a278 4c7ef4cc 52e01f72 31413238 b429fca9 e7a0b364 6594e38e 767c62c1 9d720fd1 fee79e3c ed4be310 1a84b600 e723c33b ded9f292 5d5ac463 2a581b4f 340891f7 53c57ac1 f8db3b7f df520c30 104cd206 5d16b4f4 3856431f 482178bc 71bd33b0 1bb83192 5b3fc10f 6bd9511c 9151dee0 b8a13a28 c046cda2 c5c83040 988a7844 ff7e39b9 eb833976 2b15e9a2 5223f7dd ec9b16e4 49868e7b ee06f4d6 8a60831c 3d602d38 943cc8db 2cb083bc 75eab7d4 aba6c209 69133bee a866d0f8 75bdca60 4dd7a607 c0c8804a f2c2ca22 c637ae21 d202daf3 a75b5265 54325766 df728662 564273ce 08a322b1 3914cd57 deffef9e 88f47a7b 256d145c b3b82ac4 a078316a 0a980d59 83912a6c 7aff62db a55805a7 ea6df319 fa5146d6 5dcd3142 4e7c549d 19689ac0 fbbeaa18 b1746f28 cbc42c9a 92ae5ec4 68b4ce99 2c741108 598621c5 928f887d 016966f4 c4a7f5d7 18b3eb54 9bd4951f f43b5512 c6751387 54c0aa19 912a75b7 2cf2be6c bbaddad0 aa09029e 1cdd1a43 aebd0995 48dded77 ebaa29a9 50c3c218 b70eceb0 6a274ab3 f5185190 baa226c6 20e2d5ba 8f5689cf d35d8201 dced3bd6 09693cf4 7d1bb5e6 d27e5ce6 844c4431 8829bb1d 1236702d ff2c2941 07c58559 926bce18 c09c2dd9 4541fff8 e5246b1a cc0f3bb3 9938fb97 4769c354 4b31b035 4cb0ad93 5a86cd6f d147b17d 41229ff8 730e2684 69965243 9f573642 34f1875e 89b568b3 c5f8effa 0781b275 f7a3b6a9 a4fe114b 36c8dd58 2a9767ec 71e6ff08 de33f06b 475411b0 6e0a91d5 69a93a32 9fbd02dc aabe171a 9419eb8a e87f8be5 3d9fdfab 6fde64c1 6eddec4d ec3845bd 88e8eb9b 7c512256 b61820bc 2a4372dc 72463abb 0a2664f3 a2fc9c45 7b4d3d4e f4467ccc ab2b5792 0607d81a 31850461 da4c221b 95641208 f92ce3dd 77bce8b1 402877ef eeeedc09 98fca170 c43d0bb2 332a3d47 0726e9ce e2d6f201 31fbbae3 81a29cf0 2714ee7b 537d6336 ec497613 fd38180f 17f969d9 aa39f481 8341d772 04c75c87 88af4e3d d62a9348 c2832367 4ac3ac7f 883b97d7 95f84139 3ead6f78 3361e168 1ef0fd43 748dd77e ae0349a4 53f26887 6abdd3ce 749cd639 b37bea6b a9b1dd4b b7d5deb5 ee6673ec e94441ff 1d23d46b e3cd8b3b 591715d5 06492e33 a470cedc f20ca5f7 34138f8a c90b06dc a4aa03ab 71ef33f2 8281d84d cff0ea8a 624f6fd4 2e4975c7 ec50b7ab aee45a55 cd0fdf3a b6b99b30 3a4d4fa8 39788f11 9c3c5813 6c3479c1 78e9a47b e290e8b6 71b8fb0e 704c70d1 32aada4e 8ba79d38 d5c35e2b c82eef8d 7ba0a051 9b77cab6 65872291 707f4643 1af5f779 d74517db 49c578e4 d85e0d83 bbb457b9 1b597561 13ce56d4 07aae657 583abc41 c09b8d40 507b0f8a fac6a862 320b2658 3976e1d3 f281d6b4 310ef31d 9fc38d3a fe3e264e d694a315 b4b83698 f100d748 a4744d0a e6f39933 cf615c07 0143b876 59e82e31 4d3cacf6 c996ba37 b3c54724 c2b56759 2dfbfd70 d4c02c6c 2a454a46 8991677d ffedb701 953230ad 453fd24c 915faf7e b4c9aaef 817c41dc 9b45f8da 4a9aa1b2 ffc4cb5f 45fcb011 1609ab25 1dc7b012 3bf6b885 2a9d2475 8a99b95d b7a530fe 3fe4e5a8 e85574ff f28b7aa5 9d1b29d7 dae412a8 b119d6e7 f01eb46d 2decfc01 1a749f77 610712a8 bd7f81cd da6701d3 b6b209cd f85cf128 a7b41b55 cf559ec2 ff583170 647c175a 60a5dcfd ed9a3456 5da734c0 6742a384 8ccefbe5 7d287b95 5b773343 9c122512 8e52eeb9 fde6dc8d 61c24479 afdf70c1 e0449391 f5598436 d96e0bcc 7cc61512 8bee1971 157d012e 704ec28c 85ab54b9 60cfbf99 a877f7a5 60b72e65 d43f292f c847dfeb abe99aa1 035cdf63 dfc490d2 e803bbc7 1c247ff7 d4b96206 c485ea1d 1607abaf d74dcc5e 2a4eaf62 2ec41c66 b60ee1af 0e885d4a b0332a69 2627a92f baeddd8f 6eb227a6 3de91297 2714362b 1ba980bb 825181ee ad390b3a 7da10bf9 53b7970b b50e909f 03dc8026 81a79a3d 53251fcb 67f55da5 39afc314 9c97eacf 7c64245a 65e53cd8 b60546f6 f03dfafb 378def20 1c61ff1b ad09398f 5a5a57ed a53f6ace cdb30697 84359e81 1182f60f 5eb86494 d130fc92 81464b58 2cadb6c6 7e1b63de 02a7fd35 5e469afa 84e00e47 ec7864c4 cbb37312 540142d3 d418082a fc5a90aa 6f1c0b96 18f0f8b5 418fe04b 9348dfa0 70a4636f 372776f2 aa6a8eac f491f019 98427f9c 5f35d89c 2f4d2e94 e7480e1b d1f44d0b 9279da24 3524f257 b8909bc4 3c87d32c e170ce6e 1865ab31 e9e5b853 886aa8d2 e6f102a1 1a6f688c 0af2a608 558eb96c 18e82977 1531f807 b570d23e b545891f f4e7393b ef7e3d55 45ceb91b 8a2b77c2 5c8d4b29 a09b41da c36d4946 4b5326d8 0d519f6f 3659909b 5fc85c76 4e092185 e65833d1 5b45d4e3 36e797d0 b547a52d d71f98e1 6a3c62ce 3c751469 78973dd9 7a22f503 a779bf44 faeca4d8 cd57a124 0a4bb896 60cd808a b2c6574d cd6ec51e d1decf54 9523408e 64b5f1df 2d9930d9 7c4a8d26 10b7adcf 612cd13a b1c86f2e 76ec9d5e 2c500343 38d96ff1 da5e7362 e2c91723 b67accc3 49656672 50893795 ffc9f0fd 774dbc22 318b7cbc 4163eb20 2a74b985 f4d04502 af881105 fa64ca29 587b3fb7 545a5de1 295c3934 26361e43 57d52aab 20ede54a 5152890a 06e6285b a0ce1e25 fc662799 4508bb54 93f2eefb e6de855d 1fef55eb bd7e86cd 4eddfc71 8999366f 7c5f8398 88016c7c 43dd4cdc ba67323b 3dc5b6fd 32d7259a ff4eae7f a3f8b1d5 b3e947e1 cc6aa044 08ddf4be b36e0b4d 154a0a86 6417395d 559d04ef 49c1d75f a0236af2 2c64e5ec cb840163 b74298f5 ac0b0312 bea43104 938112a0 13da3bd3 ea49b52d 004dd73a 7f9daf83 e96dbaaf 52516341 f515aa17 df1c9886 15eeebad 19c75fe4 aeca76d2 ff0b1fae 06dd0ec1 81624a6c 85808ee0 139ba5fe f8290658 29c6ffc7 20b22bcd f5c22a26 1cba4d12 9aaed5e8 01cc7d33 61052f40 a30ee95e c9eebcfe 993d8ccc b441931c cef3b499 cc7384b4 51b11968 53fda50c f14f2510 5acc1fb2 6ddcdff5 18f55cd2 c293713a 5688b61e 0c723c0b 6deb1dac dea73f16 9f8f9ab3 cc521d44 0640a0e2 7e5c2f60 62cb6615 99a4a4f3 d73c6d74 fe9c8997 0f26f44f 3d005c86 07d459b5 7fa7131d 2c7bb0eb f6bb1c4e 4f1b76da b1baaa03 68601c8a f3603cc7 f57a07c7 a5e0b995 7a4ee6f4 2a72b76c 9039e2f4 c6d92584 4dedab23 0f154229 516b6a35 98574d0e ec0a22f8 8013c767 6fac4686 c485457a a5e4ab76 b1469240 48b9144f 9aadd1bc b8cba7a5 2536f127 6324e449 799ff15b b1af7ca8 feef8c9a cc5e7b1b 5e519e01 59d399a1 971659fa 5c9a141f 227d9d77 2ef7eda1 44a6e423 22400957 355c1f4c db777da1 ba75ffb7 49279def dbedf96b c76b77eb c76a6cca ec67df43 b4a5edb1 548b404f 6e3ef2aa 0b7f2363 8106c307 119259fc 8aaae713 10b43eb5 0357bfd8 c986609e 1568407b e23d2edb f1a349ef 718977aa 442d052e 8cd2d7da aba6b725 ac848b46 24326e26 d8c02a5b fda6489b a61107f1 0695771f f624018c bbcba104 42d33254 cd8c3eff 60089d42 17fa2f83 842cf49f bc898bb2 07c2132b b15a4c19 008fe150 c69cb202 34465c6c bcde693f ab095cbe 13ac54ab 7ad04cad c562d489 23c05a09 0818ea18 4af9a40d 16543080 7da44f44 5157a685 af90b009 9a66b98a 537d8a8b 75fb8e9b 9311cb69 1bff6746 7aac6eab 34354b94 7305f14f 5cd055b9 8f0f430b 7f751988 c2d96277 f976f4b0 0949fa5b 2f996515 275db69f 76bc6bda 7821e1ef cfc0aa2b 549f21b9 1e979d36 f3d56526 590348e4 190d3257 51ba52a5 a144340d d1843ab5 83a7f81a 9ce6c632 4bff7a84 49c184c9 b8c58f0b 766502e1 9a39b88a 5bc00e8a 65983a9e 614d61ee 41bdd015 4aa5df72 a18f0681 c9a8df2d d6fe887e c646a93d 8a95a7a9 9621c60a 50cb93ac 89eaac61 be92b052 d15b1c39 cd0dbb6f 918219d2 688cd419 3944e936 4793d549 5fa8051a 8cffa5a4 67366543 dbc7ae1f 5f37f21f 76d7925d 27fceb04 476ac641 348caf4b 15b8364f 332697bf 92eaa980 b4601dd4 590f2a5d 0812ac2c fb675e42 6d3862a8 9184bf35 edfa4145 65d7ec28 3957aa55 f8c6de33 bc7ec152 4e50f181 891910e9 77443d71 a8ef5a01 49c53239 fa7bf92a acbcf471 23b8798e 4084d6c6 c40d6492 cfae9acd 98ddcc77 0d518115 db84844b e904b08c 4ba05288 c3f16a42 ac74c47f 4038d4fb 85b4227b cd431a78 489e7e30 5fa07688 7e43e6f0 e4d15e6d 0b2d4d34 d0a60299 8589e4a6 f1f01f80 9cbd2286 f8c46043 e5bacf33 8e23ccbc 76885680 557175e6 7f2e5cfc 014aeaa7 e3515a31 ec1febc1 e67905a1 c3f9958b 5c8dc7ff efe9db36 c00fb9fd 4df03f47 d21d56ed 04346b8b bd3588da 904c5f2b 0fa2dbd1 eae74765 2f0a1789 26c9c4b0 1cf56c22 98f90f95 b58422a6 b7a86df0 88dff60a 504481d9 4e4f659a b69537ae 638ebba2 e8cc0f3b 3d0a1857 e3384e31 f77f5464 2b9fc0eb 96da03c8 894aaeed 28ac0dfd 1f61e5c1 c7034505 ec96a0fc 0f2f781b e01e2ee3 93204e9e 858fabe4 d150fade 1338e997 459cfd1b 7a901d03 3e701d28 0abe1104 bae3d6e4 b8c468d9 68c6ca09 f5f1236f a1c26a19 01686c8c 98a25857 83544e7a 4ff98dff 567c64d4 3adb2453 2b01858f d61141a0 0222ebb8 41f9b677 f6c9e116 c1288d53 40394133 9e04eab8 b4ca95e7 06b88dd8 41f8b9d3 77ba7a1c 50786464 fdcd6f39 a5f1e6ed d2beb5c1 19ef7dce 7b8ff62c bdacb21c b8419f8b f44a51a3 d3d5c387 9549b042 bfa7f42a 1f47a97a 276cc130 c306db53 277db11d 165dd48a 4514ea6f 35793953 6cad2887 b287a1b4 66996bd2 b75dcc77 e6ed6625 324d83c1 d4aa7ddd ac67f974 ea7b39a4 f92e7930 ffa62c56 beb4871e 44089697 4cc12760 30af6338 7d14a952 79b925d2 05bf2b66 ad81cedd fb2daf82 75ed8f68 eb067efe 05929b7e 16f83d55 e4957dc9 7a28e30e c3948caf f40cff3d 1908a9f0 5adbe821 e1437554 479acf41 fa31bcee 04f91bc4 54b8fca1 b98d8d38 b88a333c 30d8d214 ef23164a c14a0726 37dc695d 8a60b184 149dc8fb d2ebc1f3 f9b17c3c f7a10c4b 5cc623e5 64d696d8 3255166d 8c7493eb d429a810 4467edad 759d7e1f 80cb8e4e 2661a233 e7296367 6303606e 50026c27 00a1c44c afd16944 99040e89 44cb7dc1 4414b9d8 db53195f 37931572 7e753094 5549fc7d 80c29381 37936188 45820547 cf22c61e 4c396832 79edd9e9 d5f158d6 92ced0cf bd270d4e 05827290 2dbbf560 93e9840f 7a3c4e18 ad250ba7 96d2de32 fd2c70f2 21cfced2 cb85d8c5 19545462 c28020fd 5d43f335 68e17544 220410fc dec753f6 0bb99cb3 ab0b35b7 700b22db 2677b33e a2f6e95f 3df18068 f412d8ca e7e801ab 89f6e164 c25f837a 8da8be96 2ce6f62c 755f400a ba13434b d497659e dd1e7d4d e2c82c19 d5f98bb2 df2e1623 09e8bb89 10856346 69914231 b2f396b5 f7b24b1c c4eb8443 810b831b a9029dfa 4c80d2d7 8bca04f3 caf73a7a 01dcd947 577212a0 ebf288d8 96c998ed 55b4de93 74403309 47d48bff 5a449cb1 3132a7d2 fe54169c b5ab7fc3 18480d9b f01301a9 a387d257 6718394a bbaa94fa b6f21846 3f233120 e0ac3840 d29c9c6d d7eb8d26 db408dc2 7e6127b6 95b6cce4 246e6ebd 66eab3c7 f49dedff ae61e8af 87a552e5 e303550c 3d10d3a9 e0776b45 87a9fa71 d13f0675 c2825e04 505f762e 17c738c1 b07f0aa9 30ffe26b 0aa90f41 23c554c0 af23f57a 905fb3b7 fe4a73f8 9845ee8c 2866d9cd e404d0f0 021ece86 a0d1806c ab2b9764 afca0582 9418fe8f a6d0b0c0 4b2ced33 9ad7cf8d ac92d98f 59156223 916220f4 c9020b2f d545dc86 c5b617b6 6ff0a3e7 48de58d4 30076ecc 3fb39473 fbe0f782 0772dc78 7e3e735d 3fb4c854 d0118dd6 e65adb0e 6fdca438 71d67021 ed08878b 15ec33bf d5fc0623 4c6582dc f3522d00 f607d417 72ac3399 6620cc03 9d1db8e1 831fa6aa 1bffa0b2 b8402810 c18ce4a6 2c7160d8 b85e7e08 9501991d 7441ee7b d617b751 eeb165d3 f0f2203d 62811a90 128ad5c3 fb8f9229 9e5a19d5 2661ceb1 d09d6fc2 f2b41282 7a9ca29d 4085c1fd 4259026d 7a51fcf5 9884378e 5780f40e 93198ff3 f358d53c 3a86c160 fe7a8471 6b820a2c 87819d7a f4c9cf1c 87162030 bc4ae6c0 947ff073 8c85fae2 9c31d804 c0827b27 89262c3a 4ea27127 5ed24c39 30e74833 c66c597d 01c4e46a 5b0f4a76 24cc034c de3d8c7b b5012f81 e8bcc653 81f39de6 9133f664 a04882d2 aec682b6 a9ef7689 86aa6898 b1cdbd8c 6619cd6b 52d99aae 189af103 322cacc7 226a19e0 033033ac 4ee6bf79 433ee2b6 6acde641 bc301701 d2dd8212 516a227f a999a32a 575611c8 51c8f2dc 39062a29 f13149df 48c2cfa9 59439387 c38ff9e3 79bd7394 e37781d5 cc772a3d af51faf7 f7d76d5d efb9c538 f4eada16 5d4c3d5d fdc26cc8 44af3542 405b152e 54b98719 d03900ed d82dd1a2 f4e80781 3a1b629d b1226bda bd035039 5fe08eef aba79d99 a7394cdf 155e3a71 d5bce258 5ee46b21 cb4b665f 002b2f66 601940be bc7962ec c53bcf79 2c6c1f8b 9f5d24c2 e4c55ec5 5b181f39 e2ae360d 8034b31a 87d60a4b b7ebb794 680c701b 24f9d08d cd09416b 64c767e1 9187cc93 b7410fa0 1c39a5a2 0b01ad47 adf30cc2 9389a050 dc204a6c 081ebcdb f82397f8 07a66f80 c6288c0d c20c3c2a f23e8b36 a7ec9633 167e98ee 36d57860 8cd23b39 23eca885 491f01ed b47d76a0 86e5da89 c187fba5 9e99e437 c9b3f454 180ec5c8 7e10e271 40e3f7a2 700f2b99 a10369f9 4e10da68 d66c15a1 9bdf1e22 c68c2b24 4a4c4ed7 54624f22 509fafce 4fa72684 e3cab703 23c4eb7f e8dea2c6 3097dff1 e4ddbd27 cf66bf41 7a2654bf 4abda81e 53c03876 8146d5d9 9519ee29 0423cae9 0f5a9208 8f6a220d 53dfdb8f dc759056 96e7eb08 48f35760 6f0fc973 5ee3946c 7464b9a8 fa8a93e2 fecbc6e2 5797017e 4ef80fdb cc937fe4 cec1abbd bac25eb2 3ef236f4 286f06f1 c1eefe93 04e5b883 973c3714 736fc447 bcf92c8f 72f81965 b9076cd4 2d0e6516 af3d535e 918892a3 856c5a9f 82bd546d b62db9aa 21438ae0 6ce24f9f eee66e58 7d218c16 ddfab49e d4e5e91b 3e6dd61a 4bfb22fe 35fbb1c9 db36094f f6707fe9 622ece77 4d1c94f0 681e8e1e c23af65c 8d9ad482 3de5fd2f 9a5ef137 3dea59db d5d7d0ae 275f9507 8d7d3663 0ea3f28c e0bb9aa6 7b4e4208 a4b4f307 2c7dc95a 9cee369f c15027e9 5a8491d6 f3f229d6 c3e094c5 d42fc66d 12e85b3c 7bce416f 9e8cfddb 66a29966 cd38804c 8aac9fba 2ae225e7 688aba30 37cc877c e51c3414 74732236 b20cc9be 11bf0f67 7356546a 358f9d3c 71106809 a2b0197f a96f9d0d feb1a062 9c703df1 d6df94d6 b87df859 b352d84c 84754900 830317f1 bf3a3ca8 3535ce81 55503be5 867f0767 55a1027b e77ce917 a9dcdb5b b0e14482 cdcb69eb c87fc465 03e632ce 5a0b0723 164dbfc7 e669dca3 46276fe2 70f4ce5a 496fead6 b138bdf0 273a7f04 d0147dc6 34604d19 180ddeff 0f5a8f20 d796cf0a 4f4a6a83 8a2ee7dd 96eb28e5 fc5b9f3b 9dc8bd0e 486872bb fd695605 2be180e2 900dad3e 4b736a18 42bb0ab9 368b3b5e c73dce3c 023d3bed ef902a89 69a74a6c 98e04be7 432b3ceb 18648595 a710df11 698fe540 0aec750d 65fb4f0e a25c2e80 4a24eba8 5e8d3306 6de2bdad 244ae18c e9a4b232 6a6a0340 90392db2 82b0e553 75b4159e d5458fee 77faaf3f 3f5b77e2 d8075e3e 4a1a2a60 c1c20233 ae75ba35 b6eb8835 28fc5f4d 8699096f dc8945e3 a5a4ebec 40208c54 8c3e5b4d cf9bb9d7 62c8fd82 94a41b2a 01c63588 13971b1e aee2d817 40ca03f4 c7963ba8 5be4e4e9 b0dd6db5 d5cd6e19 6820042a f3ca264f 5f223795 678fcd5b 509f4e73 b8fcbd76 d074793b 9740fe21 70b0dbf3 aabbff6f 2f2ca7c6 86558f17 5f356fd2 6e14a45e 4915bf56 d4abfc2c 3ecebed7 73b4d062 71cc9588 96c18130 c377a04d 108e3f83 051f8571 37591c5e 523300fd 59052ed2 74737bdd 951eebb0 90ff5694 4ab69c25 da840c64 c88de8fd f20785b1 9b103373 0c7572b7 530f5d0e b55d86db 36fbea35 e9e4fd43 d0b77e64 b0acba66 82569a18 e40c5887 afea5b12 39ba0262 e86796b3 2d520dce b41d638b d027594c 75bafd11 d85a3009 1673e94d 7ee97718 990040ef 4b44b257 ebbe7c03 92178914 23fdd06a 9573ea55 0e80cfe0 45c57b56 6eae04c9 b8700984 ccedb6da aaa15a16 4e6b963a 4a730f52 9cde7bcb 436875db 5694827d 51403a32 96f9fbc1 de687a66 58ae2ad8 f93509ae 14be08ea f2dd0197 28fdcd0b 75fa6999 5b120514 5dc0aad8 6dc2ea18 d1253ee9 d233e714 15ee4f73 4d5bd5dc a0db8845 65f1e7be 7e38b7ce 0d58be73 2f417b3a 98393283 23caea29 6ad9e45a 976905f2 62f2cadb b6237bbc ddac4f23 be60008d 911a53d7 1c8041db dc1bd411 2ddaec6c bb90909d 51525bbf bf03bfa4 25fe12f3 183587c6 dd3848bb 8f5ca817 44e43997 b9f3d8d0 e1fd53c9 34939a84 3e981478 0602f9ed 27ba2c6b 4d735f0f 23fbe032 83eb0d23 33de929b ac21c00a 839d596c 37f3f200 abaae541 fbf779e9 9a2db777 fca4847a 0c4811df e583c65a ecd834dd 5cf8108b 33fa8da1 f9d2df3d d3708dc8 3d4c4581 cdbcaf4a 626f3998 8f5816ee 5d4ce5aa ec5eed1f dcb366cb 1a0d8741 69454bd4 2201333e 19fb8cd8 b5487f0f 65f8ff69 90f58b33 f83ccf73 b505b6ed 286a647f 0b45f1a0 623928d6 3ddb0980 a0d9dcbc 59623259 0999fca5 e77c9c10 40416da6 96671a50 39fe1d06 39ab51c1 b6085beb eb9b0907 d648029d 9cc76a5c eb14eb61 c92fa0b7 0b7b10f8 df61a67b 4aac698a a4430859 404ca1ab 3613ccd9 089d54b4 41ea2243 99ab5838 ae3ad712 25d2c7c4 b300f279 3d2d074c 01d2214e b99cdc0e 1ed7a9c5 f7c136e3 e6108dd8 62332a13 757fcabf e4555d4a 71a481ab d542758b 08c46b19 4626eeb3 e51d361d e81ade83 c85ec33a 4b6258e5 18fa621f 228b32c9 a433b985 e298eb30 8452d7f3 de9e7172 962141c2 e165dd43 800f471e f2a10f5c 4e89eb39 0ed53200 b3f750fe d35d81ff b55898fe 7cec62e8 d28a2416 923599b6 b2ad18a1 30540507 08fc603a 1ef384e5 0ad8652b d2cf5726 1ef8fa0d 26e0a064 7f419cda 1c90b59f 9b2fd60b 59d908c9 c034bc1a c7207c72 41cb6054 542976c0 df3dfd8c c7ce4011 312a298e a6b82f3b 567e3b8b 5885d170 01425047 6b968c5a 66f4a0a9 ba7142f5 09961cdb ffe2a32f 7c8885d0 582c2b98 fda2b645 671c2286 365581fe d29aef17 e323ff38 a2d60d55 45ca2fc1 7f054256 43d6b4a8 49b94934 00b6e907 8513a82f 29da4c39 56541d61 5d8f55ae 45ea854a 1a06a8f6 d4c26368 26cddb3b fd5b0e79 c2a17105 755d46e3 ef973c4f d61a9968 d0caa90d 93956e82 22582052 c28b10cd 777d6dde c264c664 4c60317f d577579d 979f6103 867da1e9 1b6126b2 41125ee8 3011f471 24aaafb4 a1515b5a cfef5705 5475c958 9c914243 f780753d d39d21be 25ff4238 efaba9ef 42009520 4433df58 ffe7edf4 9e09f646 7fdda350 689b8dd7 60eefdbe 3fe3c815 c658c405 eb398a96 55535c47 9a97b3f4 08aec4d3 8efbe8ef b111808f a65b2f73 b673a0d9 f637fa8c e234460a bd6a458a 3a864681 419c1d5b 733848b3 c1711da1 5e40c172 8e0a036a 7dece2b9 282beb28 9458c18c 4d92148b fa2027a8 e1614fed f7d86fea 23801326 1731c8e6 4aed7fe4 9841adc3 025e53c5 1ed308ed dd65bed7 d41bee09 245eec64 55922297 b403222e 12255cc8 0cba39f1 65e9e6fc 0def582e 1e680a5a 7d65298f 77bb5174 e5908e23 1b75f0d3 e8fb9912 f47f3e5a ce679c22 e4141b1f 6a5dbfa7 55078a3b 3cde85c9 91ea6e3a b5f6b22c 39407bff d3550c70 90960032 38fa3af9 12d60e00 8cab36f5 d7759694 03ba0444 8c147d36 142f1b88 a67386d7 f5df5dc1 e2a23963 e0528ccf 66d70a75 962e0fb2 2fb5175b 56295294 72db9974 48f3d5b5 76424c96 5bcddfcb 38e4b00b 5469e2ec c7414ca4 e162762e d3acfd6b 5827082f 17d7c3ad 587fb3b9 68c25a88 c248e458 f1284893 67ab8f15 fd490ab8 775535b8 0bf2d600 c7ff486e f38255dc a93c8999 22b67970 8cf2ff9f 7de452cd 0d08bfe4 4994fdd7 cadf585a b1357c99 85481f3f a31af883 4b9414a5 e05da20b efc57008 999b2176 1edd237e bd57d1f7 5d712609 7803f1af d4beba8f d38443de 8d4838f4 01c33a7f c23404ea c73a59b6 3f115fcf 6f044510 23d45226 ae2cd6c5 340fea93 9d9de9bb 910a940d fadd6fce 8a8b8a6e 3ee2dbbe 4194d644 104fe330 c76f09e1 63a7250e c3c03de7 a3a634b7 afa02d8e f643cf91 c49aab92 298458db a65d1baf 9d4910af a9a6c791 45a22ed4 6e86a042 2da1c521 64360328 fdf6ac44 e6223525 6aeeebb8 ca69f2eb eec071ff 123f5d5a 283abb72 9a8c5afb 3590f0ae 2a9702d2 b4cb3bbe f4caa484 775c6fcc 3c359ca7 2ad00498 fb16f8d1 e89ba051 c339a722 67707ca7 65cd505c e46e4d57 dcd40f41 97a7dee9 74f32c26 cc623f75 852ec493 6c0814de 28535e0d 8f2677b3 a210c46e 7dc940d7 d8dda044 251b114a ef0507e1 67882cd3 eb563be7 6dff5d52 a8b24b8e dfda42e0 4ddf4f00 074df166 02782531 774ca592 5cad05ff a2cc075d 61b14260 9b1cbf2f 95767772 64b75f9f 4b8e6ff3 dba64fb1 cdf4488d 5ae1b93e 7b2ba854 08e57b32 2a85f4b4 01f5b1e3 660454d5 637d5fc9 9365486b ea611150 4877000c d20efec3 724d674e 5b35ccb8 14386f4f b3bf8622 287a6ad9 85f2138f e9a403f8 6861bfd4 b27813c8 96a1eae7 3403e2d9 45f79ced 9ad48297 ef49b745 d0254208 656ec233 3d5979ba 2ded7090 acf6238b a0c3ac16 b46f8b55 5a7d8f3c 6bec1e6c 26b22b68 6611bead 70128900 a3ba64a6 0dcc672a 7e54438d 5a6ea1be 08d47907 a99e4942 bd1c0d23 048172a5 0fea1328 3d6a26e1 9a1115e2 1c0544a8 ffa82457 1a93ef6f a6a635d5 f094a78f adfcb0ee 06f55755 330eb975 3d0d563c e4b3542f e03d70d1 bc7ff65b a68ddebe 4cc9b140 e2f6826a 2879789a 13ece464 46ebf43f 30c086b6 94106801 119b2bcd f8c4eafa 7feedf62 a0a55989 af09694e 04a61d63 9ea36d1b 136913d7 0a700fa8 f5cf05ec 9438c1df 887e8f56 0e579fb6 1109aae3 1d623dbc f767eeef 37bbb07b e2b6310c 4fc5a021 8f039967 2397f65d 16a94fe1 adfd5376 58e49485 b12b03e0 b060fbe2 f3209598 7af0b3d4 26170df9 25d960f9 46f1b45b ccfacaa6 2d9b0710 089ff963 9466ca1c ecb2bc36 cb15070a adac2c44 02b9a0d8 f2c975be fda165f9 7ae10dcb dcba991b 473ffa4f 8d9a7af4 a320c7f4 5b77036f 6cab332f a323e739 708d304c caa0e8dd 8f7d99a7 885b05ca eefc3021 edf9272d 5238b9c5 644a8e90 ff113f22 80ad7402 87323e14 bbea84c6 3ee2b439 898d3946 9c611e2f 9309fe9b bf51114c 13226716 8b3b9ca7 3c33e1dc c3596b21 e884095b a0fc9ac5 6350ae36 d36e7a22 efca2c27 400a0f14 35ba4f04 3aa0b739 c72dd930 91c0444a 09578cfb f5105967 6684efe7 b985a6a2 46d9c629 421a7560 39453106 8a362802 25aab064 e1d6ccaf f6b14576 3a1414c3 ae68598d e3bcdcc0 f3535cb1 61053f8c bee9101b a755d49d 03414a53 eecbec5c a8cb973d 2c9a14ea 5484fbd1 78bdcc7c f9c6562c 5c69f2a1 8519e04a 2393a455 c64c5921 e02e54b2 630f6b5c 2d79a55d 9562b992 d1e47617 5cd139a6 fd89f9eb 0950a831 84606da8 9f81dd2a 8760fcaa 0d7cd357 3649ce2c d552f37d c669bd0b 2c931521 a159250b c9d1fbb6 7c65b399 5e4db151 ff4247be 007a443c 7d258115 d6da8fb4 4754ca8a d5bb241a 27568687 21b4cff9 ff192f3b 82887864 d330989c d05514d6 4bcb1d9c 6958e357 9eb2aefe caca5195 7697f51d 288bd2ef 7ad8002c 2611c843 af0b6ebd 718e3a75 bfd75b26 3b228e9e b7d0fa28 2d0d708b df9381b7 013e07fa 2387132f 1491c153 108a246d 8f833c2a b81ad99a c1423eda 812fd199 ae0e0959 e32d4026 4322be27 1903ec01 dd7f44b0 3aafdef5 86043d92 72a69cbe dc47dd6a 7b678ae6 d0b23499 b2f1ecb8 3ba83146 3395d45b f8bff1b9 01854422 1445749f 6f773cab 9dc5511f a4e7c15d 637ec6c4 bfa0a961 eed2a11f 76e1432a a385c88d 1ef0d18a 823b2c58 f47897bc be40c9f4 4ef5d607 b454633a 0b7f84a6 2298fa10 33796e87 feee152c fd338dea 9138a2a5 612f446f f1e9715d 482d875a 03367b3c 7d07b232 deff1f79 e2ce7f42 a5fa98c7 fc4a27d2 31f215b3 2265342e 52b28174 a13d46b7 ca83ceaf 8c1ec9a9 d4ea7005 f72ef1c3 ccca8f9c bc33ac6b d1bde8d9 d054c1a1 29f057b9 e2e0375e 779c2ac3 d478b0a4 1dc152d4 03ea4051 078c8252 25644f90 4bac8a0b bfd194d0 108ddcdf 2bbe02f0 f75c9ec4 45d759b4 8b30b696 c57b2fc0 60f56a07 08828171 e3abeb29 06b37809 76343900 bac035b8 7597a36d 371cc59f f917d3b9 7eeb1891 1ae34596 de9663db 23a2cc34 c4fc88e3 495da727 4bfd42b9 611fd122 ade5d9d6 ae9cf2ca fe91b5fc b34068a8 7692f079 9e06be08 7de9faa8 3a378c72 e78c75ff 61df4541 a861f575 58d54500 9dace641 b7ed4e85 79268f3f bec97e06 998ee10c c2839f39 55c7ce02 169d22be bda07dd3 c7631ab0 5c1b1206 43501374 131fc1c9 cd9ec246 c0a78363 44ab33b1 26c8e90b 3f61a508 36358141 d78b4f0c 0340c17e ab863164 142051c4 7a101fa9 5e27f3f1 bdd15a93 7845fdb0 39060932 f1079c34 003ab212 f1cf06ac ffc3e193 7b4d6eb0 f9899033 b20e4e1c d86407b4 d0c81945 53bf3684 462d2365 f3efb30f 62067b64 61a37138 8b0ed48b b61a16ba 1d51ff6f ea1e02c8 82521ce5 bec5951c 815afdf1 1042c89b cad88c8f 55419f4a f88f1e1c 41622362 6ebeb772 ba76354e 9caa8503 ff1a8192 00764676 ce1f7c28 16d0d0d2 65d12eee 73b59ec6 7a489c11 5b8f667e 2e625f58 49ebe1ba edd63be5 6e572183 aad9ef5a 723e5f8b f216b757 d6c62596 64e9e1d9 c2b983c9 428429f7 ac491eda 86129476 b35537de 2fe71701 2de89c16 03895a90 27a3aeb2 7e79380a 6aef1efb 39ed4f18 9f199de3 f82cc135 dd1ddf3e a0244361 6d82a061 cc9745a8 0b02a2a4 c6ee590a 40e2901c 52468c1f 5610bba0 d9288cb1 412e526c caeb46aa 8cd6c195 aa717c24 03f41755 889aa4df 4b5cdbd4 182215f0 2c2de97b a63c07c0 fee7ba45 73ee18d3 06812e3d 8f067e14 0e9b0883 c5b9a863 9f602dea 49410b2a 07ace89f b56b9992 d0fa7529 409ebcc5 08be6c0c ccc712df 50b91397 c04f35fa 32bae05b 40971877 727f943f 1fcfe546 775c6ded d9f617e0 0f152378 04c4333a e8d6a7e5 0ff99a34 fbff11c3 e2a29f29 298edea2 f6d402c2 c3d0e345 a37f0a60 77f02fc2 e7210b0a d557f3ce 15e1fd98 8286e526 4e613963 6d37a597 b553aa05 10456174 12f86e19 417d4264 cddd5cb7 3af43dd5 d03b80b5 7d1b0e6a 37e5bf47 69f6b12e ae0e67c7 268835a2 ed90a4f4 66ca62aa e6668627 0b7d355b 2e4f05a9 71e65328 fb81214c 1d397608 2fa531db 7d900fa9 1607e665 c816cfbe 98e2399f 8da57b8a 45f50f42 7cdc5136 8ee1df21 ccbb769e 0513908c 4d12a95f 78e40ec7 3919fe7c fa6a5a79 f6f4b88c 8a4b4a00 dc04c75d da72954a fbc8dd32 18592e65 3f16a968 da6a3b58 3dd28fd0 46cef43b e4a0dc38 a213e439 5b9c6025 b9a29001 6176d89a f541faff f5781d2e 255a318e 0c13057b 5b0bc0d3 ac1b7728 79488687 76aab1ea 34456a45 cf50c416 52bf386d 38b23afe f2b3b488 e68e0b3f 19a518b2 de50f4dc ee76516c 40fce5ec 9d8dffaa b166ebbd 7ad078c4 48772392 ae5cf496 5578dac3 6377dbba 115a7da7 870a28c5 bae3e845 651848fc 08c943e0 af337c32 f0a4d48d 3f965873 61b5cdab f612b512 5d00e2ea 0abb7630 ced4cccd b7fe3eb2 2642fe36 19e44cf7 951fdd6a 5cb4d21a 0f788642 036e208f 757e6523 b372a706 88b48af0 40f1760c cc3e60b0 3199ae71 96bc9671 b7f18c61 a2090806 1f834194 0eedec2b 4688a8bf 5e8db74f e9fc32aa e1887add f307535c cd48a988 19785d22 7e098795 597c7738 2c3f48f3 7d681051 45684472 b563d29a 56005215 fedfb57c c90d07a1 69cbf9bc 606b4a5f 7c7de615 1e97eec7 8ecefbb0 0d29fbba da2400ff 71edac6f eac34799 1ff1ab0e 4f56bb8d 59a8e817 afbda18b 13a727e9 693960bd 3941e4cc 7ffb971a 6483e96c 9bbf9aed 2b530de6 952da8db 771ba59d 79ba131d 36bbf6d2 8980fe45 ad8ee20d e10485ab 53c872ec 28c96e88 14d4b620 5ead1ff1 c32d731b d2503162 f00f817d d17ab220 ee6efa75 1caf6687 076d7a00 4281aa41 c0da9191 cd1d1bc1 3385f38c da6ae092 5817e2c5 46143a3c 92f0c75b 65f68e29 602256cd 3b98e985 9f44b74b b5dac020 48d65f43 521e9a69 c136d416 ef2312f1 bb11ebfb 9a535334 40bdce2a e49ea934 8e6a160b 9c153ad8 10e5b89d 1d115a33 8d61a976 be7a44b5 02245852 e509beb2 0552ce3c 670d5f59 e802d843 84ca753a 4108193c 725783b2 db95d803 d5560f78 c8acf5f2 5304aa5e 6873755a 4c1c9b84 0ef0f0f2 4aa7a0b9 4c24ea6e 46bec08a 250a01f8 74130954 0711e43f ef07effe 75d3a778 61145246 cac8f0df 19d005a8 90c15b16 230fe371 40c937ce 63123adc f6fa7392 29d6ff68 c375c78e aa7c2d1c e58d6c18 7af81bf7 f6ae4b5f 911fa129 189f2298 b3fb51b1 32672cff 57c20d88 52188436 6fd53656 6ec9acee 25f47ed7 70777c85 c84d7ebf e4a0eda3 c10b7dc8 48c02d0b 80c5366b 9010bf7e 89350431 8495a703 e001c5be bc2dc0b2 01b0d450 459c66e3 7802fbf2 d7b54e55 3f048107 cdc99ea5 a97f8b69 28800a43 5d8a2898 04a073ab 7b357475 6fae889e bd860c1c c95d02a3 e82ffe9a 508493d2 5c936686 9851ab83 fe4e29d6 0a7176f5 546b90b2 b47add6c b1974486 3c4d648c f3b2b8b1 de673586 a64d7fdb 330cbdbd d13d4619 de713a72 af33c029 966b0ead dd4fa253 a348f18c 3b05d210 a4f07940 a8f3de51 b8814d0d 50b51bb3 2d26e101 a0eb6441 97d9ecf0 849cd25a 361219c1 422a4af9 fdbcffd4 0ef1d712 a6f0defa a67efae8 590c28f4 01a89b3c 237cfe1a cf1c5755 b12cde83 f10cefbc 6cd3101b 41956f84 0855bbce bf8387b9 4d17eb17 a024a81e 56b01c2e ab5fd527 0644a9ec 7f071d7f acf69206 38e54e8e 04f924d0 7adfa7a3 1a3ce741 eaefa213 7930bf25 a2848417 1e104514 547d2778 264017e5 e37edabb 2b269250 d7df4922 bf04e2f6 93abd145 4d662010 c04bb152 13892186 646740ca b5e03348 94113240 2d4546d8 bf69360c 23de7723 0bd2c68d 943843a2 17647338 f87838b5 3a8cfeae 6cea6b2b 0707189b 7c65ab37 9a9e2fa5 0df4dcef 4c6eae8d 1cb98e94 29a215b7 d66189c4 3fdeadc7 0505d98f 3c5e5942 fcacd8be 63b49d00 d19ff269 a0e59e96 a923e06f 18ca2f4e ad40c40b d0645f54 b25dd0e3 0bc4c97a 1a1f557f 0420825b 574ca347 07b53f61 5ce427ea 1c304ac3 f1ecd083 f37b8b51 a33bd632 a93ad2bc 635f93e0 2352d7a6 b529999a 26af32ec 23967444 1f94c04e a1cadafc 6fbb49d2 980dd72c ea9a7c19 6a681807 2a99ad67 53a5b296 30ec1a2a 4e208871 7362c0e7 60d97797 e0475439 68f67f33 eca80185 50109b5b 416460a9 8d0cce48 6f13ecb4 2c2e39d8 ebf88895 6fb49023 696d9cac f72f54a2 1c0286e3 e09383b5 2134a09c 722f662b d9e7de72 f8d81437 2cd1b5cc f61027ef fb2cf394 1d89910b 201dcf3d 9739a803 ee8a7123 1716da06 789e5308 64bd9ecf 332235a7 b5059fb6 6b414fc4 e7dc3814 8bec08f2 2c93ebae e5d0ae2a db1f6768 05df11a5 95b5fdad 7e307748 cf639ba1 e32881f8 7aeb1e90 b0042bb5 c3ef5161 13483f6a 23d3c274 9f544a9b 4c545f1a ee6218fb b074c394 f628b2be 3d6762ba 7eba8c5f 13474bb2 2d0cabf3 5efde9fd 403bd850 f5c8fc2c b98e08b1 125bad28 0953b5e3 cf9b172d 2543c982 586143a2 25f6e4e1 1612abdc 26591b25 11e879c9 362dc477 b606cebb 2c9bedf9 faf23a70 46a38b1c fc412e8f 6f38dbc5 09e90541 bdb15173 a8ba3412 6712f25a 0aa4c4df ea147517 87059d75 5cc81b8c 881913fa 7e65fca0 fc5fcd95 c525a714 98f97476 190da675 6108f3a9 398d96a6 b3c81c8f 552e722a d1f5db68 1e14d3cb 7c8de1cd 7ca72791 203941a3 b4eb6224 4620ca1c 7e159f71 04967923 08f10f40 90d12228 6f9a99b5 0028eae7 4019ee6a e27c0fb9 eb810684 4e6a5ada 74c8febe 3ff2d427 cd0d4bbe adee340d 9052331a 174081d2 44ea8485 b7b997a5 6c5aacbd dae2dbe6 67c28a8c 78075319 2a6392ab b52be51f 98d476d8 1964a318 734c7d2c 52132bdd 89a26145 054512f3 08ab0c4f 45c8656c 46252b4a 7d2e0612 dcdba005 1915c05d 866dd6b6 ea651c8c 8cc3f6a0 7d6a9408 ae3cbea9 8793de8d 8194b88e d0b1c482 b0025da9 4c35423c d3fde543 e6d6f5a9 1424185a 627fd2ec 8aaea042 e11462e3 b3fa67fe fa03a23e 5ec94dbc 586203ee 7a3e9bd2 dff836e3 2e99380d 3305abe8 a608e15c f797335a 0ee8565e 44e793db c24df475 1be52e6d 3d40c0a6 a1fb20fe cf8ba3c4 6a94de51 82ec1b67 2c41e477 a2cb5595 382750c0 2d2e8cd8 ee6725e5 1b941d47 cea555ab c1af7965 21ddc584 51e469ca b12b251f dc7620c6 c15e1b94 9a7db42d 891538a3 98e5610e 3b6b0ee5 120eb31e 13d130ce 52f94bfd 0815335b 7b48c220 ee8a4ee9 605d8b0c 9058d926 df21f082 9d84434d da657622 aaa6aade 2c19ff8f adfc4b31 3ab8b724 1c063857 4ee60e74 907e4ca0 1deaba5b bb48e445 015626d0 50ccd78b 9e23b561 d2eea264 4051c061 43add367 015e0d4e a473c416 6e32020f c79dbd7c 0a132a65 d4eef8e7 317d4114 291a9c7d 778d97d4 86d92ab5 c1a9166c 0fc2729f 16d0cffa d38a0cd2 a1525974 d739da2d d1bc8ae9 75d3bba8 3d10e3be 511afe9e 8cb431a8 5fa3df3d 58057ab1 261fb853 0ed3f4e7 30ba4b5b 7ef8a7ed d7653c6d 8788b4ee 70475f9c ef5863d8 8629a720 40b4c782 f46e0d79 6c7ca881 7f2eb05b 4b8f82db 5ce98714 45e134aa 101bfb04 1beecc94 32bbf0ac d62157fd 946f3f14 3c530edc 068ea7c3 e6591293 f99ee255 ae8397dd ea386b10 862332ee 02006f66 52a10754 6c931195 c07f981f 4806ad1b d8970de8 47cc32b3 b24e256d 27c94305 05fb0a8d a80de244 c718f316 9d4e2bf8 ccee3079 c0e1da91 ac1ede6a 62dce2d3 d40fe32e bc9423dc 2dc33956 0757071c 918cff51 c1473b74 92499f87 99af08bc cc9397a5 97a71d1b d2c34836 7c1bdafd e2a45c9e 02056318 4833538f 0dfa892e 0411208a be7a7c0d 6b7f891c 64e12223 6ea11f42 134ddfeb a262d2de 68a0acfd f831fa42 2fda874c 65d1e493 bee2ffe5 4479796a cbbdee80 549fffaa 285c8476 7567eb3f 802a5125 da005fe4 304636ab 0327f6a0 0bab4603 4c1b5d6c 49a0e715 b70d62f4 a995c8f4 e4739ed1 8294c2ba 912cc2e1 c72dd8ef 0c83a02d f26c0c39 3539c689 402208b6 dee02408 abcec546 df9fb66c dd28151e 2573fa2c 542940f6 9a77ae8c 9fa2bab9 8482ca3f 25cdcb81 7f20b279 4d793d14 5a4015e0 89a58c0a 0b9565d2 31a54911 441ba09b 4d656a97 4ae44bd9 e949bea7 e9d6cd79 72f6ab89 391c99e9 3bde4d30 80ef9717 babe7447 002d9041 6e797576 7c423f56 24b2e65c b3f9f820 50e14847 db716479 b373d1dd e0b6595f 85caa615 74d27ee9 aa1429ff 55cca2c6 ecbf29b2 6a430efc 04156c20 2d58bd7d 73163106 c5243f8a 16399359 27412e1c f34f3925 ea2efa14 671c8977 58f7efaa f20f96a7 b2e01fed a4d475cd 70af0390 2c46c6f7 91775e12 009c5f4f abe25dbe ed1754c7 0a53f713 8f47e81e ee859e80 050dccc6 5ae5e668 d6bb50f4 2a4fa9bb 32d1cd56 04a0272c d3211e8e 1a455230 ca2e2514 91d5aafc deee80ec dbecfa0b 0ef3641a 75ca14eb cbbf97bd b6f8c610 3207c2e1 55e31e59 088f8263 ed1c918a 497b940b d0b4a088 5c023041 2eeb3e4a a445222b 654839e3 05230800 361824fe dc198a66 d26920d4 c7df9139 992cf1f4 22d2f185 cf1a10f1 cf39ccd7 0ec4eadf a226d407 3512b7e1 c38941ad df9b76d4 e2e30157 7e3cdaff ea2d405d 16b64658 74e5f6b1 0fba14a3 09b38834 ab79194f d4842fe8 7847915b b9b7293a 2ac167db 5d70fae0 72eb3850 3b1b55b8 5853980b 2841029a 90e73551 52281386 9b4d8f43 993b68c8 1442a4d4 2f03d517 2f70683d 5b89cb37 4bfa0ee3 105cdb05 98d97b4e 561de8a9 a94761ab 4edb868f 5a9337e1 0cf83425 148dd063 a394fe33 520ac5ce b7ba8c73 5b0909f0 450d0cca 3bc563a7 1aa3c48a bf7e6b64 e19f0748 670bbcbb 5bd124b2 8c7c2223 8da709ba 69519dc1 8115d3f0 112a52d2 b1882206 2ecdac1e bb832848 be6eceee a2b09f97 bbb1d6f4 bae9d9b7 75dd937d 12abcd85 73e0d3ff ef20b029 78ca9977 512a790f 78624d74 80a4fea5 59e55753 52a40d2d 80e8dbad 57663d81 1ba3a2de 68d71724 5077b900 b67bf7b8 a27c1270 b40dd74a d757fcf6 9c70a090 e580e681 1d7dd028 d10115dc daae7dca 0e715a96 fffd9850 cc68226f 4001db2f bac9207a 379861cd bc19fe53 f9bde335 1f179e2a a740ffc3 79a061c6 176a1f35 dad8c0f8 854cca4b aadb09a5 77aab988 a347f893 552c2cd2 60fc2256 e9c5dd61 2b96da48 c9f82ae7 42483531 5d155f87 0e69a461 7a86029d 045ea31b 294c069f 61278de8 39fcc0b1 99671aa3 5563fd72 9dd2c730 635a14c4 a0df1b2c 35ece3c3 705cc738 639dbe29 ca001eee efdf5ed9 9c1dd4ba 0a5d772f 871c9101 75bb42a1 377d4444 ea306177 0d090f9e fb037554 9c1419e5 43d4436b 86873975 896a48e6 6e115ae2 55ce1e6c fa2f3884 55600158 e15c3dd3 0d2033dc 466cc3ba b5888b96 d131021c 9a3a615c 4a3d9848 5ee7c743 fcf2da64 0e873e9a cea715b5 18b8bdd9 5de954e6 b9e9679f 2f6b91f7 3fdfe4cf b07ee73c aa253415 138edf34 052f5e37 5b4ce384 8b864649 e5ddcfc9 0277041a 845675f5 f73aef34 10499eb3 4f0ea2b3 b1224073 44420819 b65605c6 e2278329 b047f156 81e3795f 20e3dd80 e3895b31 d49bcc31 1f465167 076659da 9ddd6844 6f1f0f53 7fcba2f4 7bccd798 62aaf573 0257edaa 147142d9 6199a87c 383bd7e9 b87ce67e 3c6b4f1f 4ad75e05 205558f1 a7742bee e0f26727 59a2ed68 fb3d8104 f3bfb4d5 cc88eadb 71b7c026 31ba5796 09f07317 7536519c 6c457d8f b5e50228 17d67b66 f42d7d8c 052a8b59 402b6966 6271919f 2549414c 5101b2f1 1fcc6133 c6ca03c3 5e35ad37 dee12744 ae065ec2 621a3dcb ec32bd50 b4251906 6ebb0564 19685fd3 540892a0 65471fd9 ac3047fa 11ea04b3 e2478670 d06e1726 d7cfd897 5fc10e48 120b16e4 e913eb34 6b1e8663 296ad8d4 e98e58c9 f7d658e5 4cba22f9 81a803fd 455d374f fec1544b ae75cfc1 85e5bc3c d2c50517 ea6d34cf 1a5f7774 04fac276 05c17b5f adfe4a30 f5777779 3f352a00 f241b0d9 2507e62f 92aeeedd 968ecc36 ef914713 87e2b7e4 ebfd886f 2788e248 44ce2775 bb9d23d3 76bef646 7c34889b 79461ec9 335bc011 71ef2c2b a1dce3be 94d7b3cf 24ae9f8d 14e82de3 1ea61929 bb1a249d e1c10307 77566181 ff49f730 20d8354f 870a615d 4bf1de0c 275adad8 9b4d9bc7 8c32ee9f 3ce30001 af077c66 f8c8d131 fee17594 28990ff5 a6319f4c f047b3bb d387abf3 dd0177c7 12b1c334 80b4579d 2f5897ac f5561e3e 92fce741 3fc21a53 805fc323 7afdeefd 6691aced 9727cfad 3fa8731d 0477b001 7db0e840 678e7da7 13fd4713 c6ef19f3 e58e441b 3c262ed1 a2019023 cedd6ff2 480b94a3 2529dcee b7197e0e 8fa3490e 1409432e 0a9c6160 ad6be9b1 ed2321e8 09c82fa8 73e624c0 ab973ac8 baa4e9c8 76cdeb0a f284d5a4 801aa5a5 17e27291 98d33def 05649ea8 e90291da 3d66d178 52af340b a7b95a96 a8d4dc7c 0f4be3ce 325930c4 a750c94a c43b0ff0 63468a92 fd8916dd 199ab3e6 8e3fa660 cf54d80f 98457009 19bd887e 3d07da0c 2ef22bbe aba9bceb ca625c10 de413c7b 557db998 3aaa9c5d 9f7cd5f0 410928b6 7b148718 e895af7d d083a7b4 b91efecb c4675e81 2e4001ae 86cdcde9 f7457499 737392cb b3fd969f f804f36f ac719ddd 2ac45883 68288bf0 349b4d3d a16de811 0a837d21 4aa1243d 745e946f 8a1f4e53 7b3927ac ba8f0613 d5096a43 0fbda6c7 88fdc84d c53bf71b f38ff17d 4e3251f0 3946e5d1 7f9fd5d5 2de9edb7 180d31ab 2e9207e3 5c7aaf47 288f7781 da20fa20 5c9afbc2 871bf8b8 8d832087 3f9da8fd 59ec36c1 a71907e0 8b756af1 b30f5e99 b0f259b5 cf298679 79837a7b 85803bf5 7023cb87 e69df2ca fc315ddd fa695d0d c05d1bfe 8ba80128 6b6f6826 0bd66af0 a5179e0e bd4abf42 e9d73dd7 d26fd3d4 326f4490 6f1f01ce ac38640c 649b9b6a 34a879bf 4fda0117 c27bc812 633bfe1f 25d13c28 8149b1d2 40586322 58d24c31 424ce552 472b068a 2b718473 ac9411f4 e9d8630c 99b382e5 e2e3ee68 98ea2a21 87cc844b 25e91911 1aae11d6 9f598bf7 53d4d9ac 5df181ad 35d54e74 916bc3b3 aff333a8 92c751a6 b6564e2d c47b6ebd a3ac6ebe a87555e4 508ae98e df5cab71 26b727ed a0d9a5b9 e965f7f8 511af96e d66527ea a9cd7aca b0799f12 f6ccac67 07e17d22 4dc13797 9f726bc3 c53baaea 30d44b5c 3673f842 dc99b7d8 79cda6cd 8dc4851b a2fb4c1c 2c4317c6 764b9505 4fedf27c a4c6a966 189efdc8 a25ebfb6 ff456f94 f9fecdca 8363c411 1c8e389a a6dfad52 9e1578a4 09db83d2 ad8bc978 e3053361 8c28703b 56c91664 166a8f01 7d1d5da6 cb04513c 3d32568f fbfd51d1 09a7644f eebaf796 6bc870da 016d4276 60e4d2e9 ce1bb423 9c496655 af9091a9 dea421e0 bd89c0e5 45724ba7 f1b623f1 671e3871 99175a97 02e92ebe 519608c4 d65af756 b4920e2f 6dd356df e1abdae4 dbb03d98 d3b7b047 ebd70cd4 b821ed82 e88f6177 167924ba 34381aea abb769c3 71f54650 23749955 9f670d60 c2f911b2 6e8bb6dc 3cdf612a 78f67339 2eeaeb27 5485f11a ed350691 4299e5da 2c80b570 5f410e59 506f1521 5e559f9c 48bf74ca 2e5e29ee 37332901 c1b73a24 37d12a4e 5e6c2a38 2d0d5d44 ef5b60bd 969c9150 eaa851ce 5237b990 9b6b077e 33df21dc a4c3ffbd d9963435 e64b6b68 103b0a89 699afbba e5e5ed64 34afe216 ce74046c 0bd3445e 49537581 d700faa7 191d23dd f3d50360 2e8f745c f9129e3c a264457c 8ab3124f 00bc56d4 ae94fb02 62abccaa c9213438 98d91dc0 0a493e1d c476fb12 01757262 ff52d827 2e4f15f8 ad5a3ed9 37a74ebc d38270f1 456cd1af 769513c6 4be5f154 86265007 3897b59c b2eba04d 08a220b6 3156d374 4e0d962d ba180540 f0983c52 8fb520bb 66f820c8 cb3d582d e0263bec fb3d65d9 084f879f 2eec2ff6 1ed45804 c480b6c9 b596e5cc ec56b51a ae477fe6 c39eaba3 53e56357 b265d5c6 4c3c547c 69c120c9 61c2d562 362b4bef 9c71f376 700da7cb 8775bcd5 6b945b2a 4be7153a 4242425a 3223fdea 0fef3c83 72ac1d94 e0f2afdf 7fc5dffc 558f1477 d2b9b671 590e5792 f53f93ef 454773d8 984d289b 853003fa 0ad24236 101c69b6 a4814afd 808d2552 1a270895 71b2c040 6323304f 8d62190e ad81f60a 3c634e7c d4c43907 e9d7bbf3 894173d5 7200fedf 25a7f829 46d351c0 9cbb8070 6ebf2a8c 36db076f 4dc94ffb d403441f 69293f2f 47b65759 88742085 3a8d32b9 c54ef37e 1237347e 6d24f98f 6d31bdb4 3bd32af6 c3d93de0 9f3ab481 b78fcc63 f181ccd0 239d2248 574409fd 62791e38 67b9f5c1 923807aa 4ee6fbd3 c1df03d0 a26e079f fb2b49e5 c4bd55c9 724eeaa3 e776c948 41674387 97d3078e cd8147a2 97af4c1f bcd67939 edad46fe cbe3c689 62d9a1e6 1a4d5b7b 877c48a0 dc3eb715 700ae9bf 784ae2fa b5a69a89 20004bd0 a6ef3445 9b7fc664 37b18d5d 5c7d6c17 7b8be70e 4083e7dc 70f3a3b7 d7ea9774 45425c77 afa4564e 2444e817 2500948c de576f46 7ae4b821 80e7f6df aa20b4ff 9ede01a1 4765f08b babf3a89 972bed26 0f99d47e 1dac2c2d c9086a8f cc8ecdc5 f6427f21 cb6c247f a750ac1c c5c07caa 05e9fc62 4e082aa7 45d7f987 5ff569f5 7d3145bd 591e7ac9 d6206171 016ff290 a4cf74d8 d915288f 339efcbf 2f35273f 4002c056 05f10279 2e58dab5 b73d4e0b b2123333 a26441c6 62d92f02 ee2a7171 f3a7ad8c ed15292f 186ca1df c217e8fe 617e4044 a85881a9 148962e1 a08df5b5 4c578212 fcad61ad c1035769 307f704a 33fecfaf 3b5751f9 be3ab0f3 cb2bd280 cd9827ab 7e22b636 f3455815 ac7e365d f19962ae 49dd70f4 500847a8 6acc9622 4d472e7f 69583fb2 76a44423 398ddd75 63a9b435 dd537724 fd685963 feed7ce7 2e967ca0 26c5e0a1 dd4426aa 8bad740c 1b59a6fa df6102cb 636aa914 3665175f 894149be aaf373a7 a2074a18 a35c9ead 08f7cfce a69cef6c 5d5d155b 0ba4240f b4c08970 44390739 9a383413 98f98db4 3f265a4b adf1a683 c3e48430 5bf0b1e7 8138cf8c 87e479bf d2cbb8e9 bb3ebf90 7eaa634c b7a29293 32028935 694db8aa 38fd0759 c541b2f4 61fff2b4 bbb8e45f d5a9fe69 949f82ba ce5224f4 a5222bf8 d6d76615 4a889cb8 672233ac b8ca398b 786d57bc 1b107046 77e502f6 741f90f1 9d1731b6 eea214af 09083758 b2eea37e 90551c27 a9e56d29 7ea2de97 8a560835 208cbf8c 8ea0e02d 43f12c44 6dcdb01d 3a573b71 1d7ea8bc 0fbe9159 a89e575f 85b1abb2 ac8bfd89 33046c1e 7e1324a4 6c5350a6 355e7bd3 e9456c9e 6bef7137 881061ec 05e6062f 9fd0884c 667afbec b0f124e0 fe82a027 77bf3afd 71adbf0e 30743810 54e6ca20 418933f5 4ec6876b ba312739 32ac22ee 06451a26 47b48764 2f680e4c 34164d44 cdce2d33 627fc1ce d3387c66 9c2ba085 8c8d9fa9 6ce3d7bc c96b19d5 69e1917a 8c8d0d72 363328a1 4463469f cc037ed0 c192a7a0 439b34e6 df41a219 73ac23d6 d4030b02 91eb7e50 64ec16b5 b6badc53 6b416355 9e24846a 8b68dbcd af1c5ab4 65347f2b d0d6b21f c9433498 b4e9e17a b41a99fe 29ddbbb8 0cb73cbd 6d3c3178 a9815a31 8594de2f bcb9545b b93d57df baf732e1 6d00b41c c9de0ed5 f7608a00 76bc416c b44214ae ee1fc37a 6fb6fa68 36c73384 be3e2022 85803b45 a8f2e1e7 7628ac17 b6ba6706 6c9aa2c0 943ffa1a fdacd151 af5dcec9 2bc42cef 9f9ee5df c05dcd65 25ebecdf e1220ed5 49dbce33 29533bd0 74df43d1 51bab0f3 a1b8e02e d671c83e 098d1354 db067a1a 3131d184 ae0e4897 606af24b 45c26922 14294911 693e6fae e7525e31 45baaf61 720a18bd f8bb2c2a 62207c4b 9cca2390 3125993c 398b2615 c5fc5c32 0873b013 93fd42a6 f610112b cf14e195 eece779e 6db15953 fda2db77 f4ab3e63 a99a5d3c d673f437 098564ea c5eafa1d af219fda c14447aa 1be69d6c 7ad2074d afc75d7c 42fc9f61 80f8c45c 27190abe 0a839472 30395202 ab52ab77 e1ac3320 d0482453 7c7ffd22 cab4abb9 140343b4 d10f4c40 b869ba2d 68fe57dc b36261d8 dec33451 aebb28a8 3b97a6e6 cc7ca07f 06429f9c 26b759cd 69c3baac e87404ed b63ad39c f1290e99 e384d631 72d8b64f 8cc20e3e cde47c40 2f68da31 cdbb0273 56db94a5 8d4e6ac3 5609617e b94c30f0 abd7365b 2d883d0c 908bf4df e6220baa bd02cfee b7c89024 aa879365 96b69646 48f8c8bb ab3f82bb cd6d54d2 0cc8a660 130ef456 750f4580 7ab166ea 52596497 dd5c4789 b6068ba5 3d1dfeb4 d775c1f5 4b242989 4760c7c1 eefb543d 6b33c677 ac248e7b 45a35508 a7c1adf9 b009190a b7eaa368 c8f8590e f862821e 76bbe2fd 5b566aae d0aab95b 0f01fadb 21f11e1b 4f366db3 1e07596f 1ba96537 e35fa115 e92fa85c a58dcc42 016caaec 2c625cbe d3ea5468 26f76162 bffc0a57 dc5b97b1 42064a6b b18f0b27 5a458c49 60cc4ff7 8402a8e9 f8d1462b 6fdfdb4e 720cece9 9492ff6f 53f3c986 d5207b5a ce2e5da0 85f1a3f7 50570d1a 3c172f45 ec04a7b0 260f1823 c7459621 b615d345 12d4a9d9 bd980d54 ebca16c6 2eb04b34 504dc87c 446e1adc d3664800 bf4efb44 b59d6b79 1db3c16f 79bf534d 370e043e f182259b baec75f0 20703df2 5887a597 e6585036 8b7afdea b2e793f7 5d3c2755 a56c4033 1496b3e0 c62b8283 5fcb2021 3311300a 474bdaf2 51a64c47 090eed9f d751d25f 173683b4 285041bf 286f4c48 2507d5cd a7f1732f cbae29b9 f24b8632 c7cfd8e3 2e54a699 e6b94c88 0a84756a 3b540f9f 9657dc49 2ce94c36 74cd7be4 82baa535 9adbf026 058bab36 add2860c a17e7c4b 8b2f234c 073c7a43 ac9a891c 34932c78 a0e1e5c6 064adde4 4c5117e7 afe676e4 352d0568 9e29cc99 6e5f67e8 1c217d57 b86125a7 4a8ac8a9 7dd1a80a 589c7084 1838b751 e76f4731 b6873945 563ad123 40946279 a7f132a2 b655d369 9310da45 405c21ce b88e8ab5 73702d3d d9d789ad 1bdfbbd8 019da64b e29ac2de c3ae8bfe f4494ed9 2a61679c a40fa9e8 0db792e6 4b1736a5 979b25ed 13a1ab10 443a7dce 60e8a8f0 62393dab 7fec80c1 39ff6361 58af2413 643e0db9 d26015c0 5c88123a cfcdd170 6c5b98ea c38d10fb cbf81044 8178276c 266bc3ee 31959527 553c1151 4f582874 0906d7a1 487da500 0b312999 eee2df2e 8e989589 c9d34220 6562d77e caeb894a 6d4d011d b52606db 86782664 9035184b a3a86607 aa770da4 6142ea47 e56391a1 96fbe162 ff080641 d66a0cd2 65d125de ebe2177c 3700b888 3ce4061c a2dbd5e7 e4c269ec 142f34c1 baa70083 dc8103ef 4efb435d 5f9c14cd f749b99c 776b13d1 408f549e af4b0a50 8e0b1a8e 7d8e1374 9c969437 b79c89b8 21593fde 75c14898 1593837a 46a9ec68 47f07c30 bad1acdf 241fff09 479d5ed8 9096527a 301af92a f5b10596 cbde6a7f 804c028f 2c8b8002 7351116d c89cdbe8 5b39a1dd b2d55402 64dec8cd f977263b 90464329 d197fc20 37caddbd 56fa3ffe bccf3518 a34dd83a 9f76eac2 e597a66d e179332b 59b8ff2b 0877f5aa a081ba90 4748b8ad f51ca7c4 f59e5e52 c5c1f8f3 e57716fc 97f499db 3d4c3433 66672bc4 92a4cd75 7402eab9 4056513f 23207626 3b5c3322 96c72dc7 09e1b69c e3c887af 99f09246 6c9d01da 43706179 867d08db cac7f0e5 581d918f 27915e1f 8495668d 00194186 a84baf2f e2a30630 dd37dc8e cc56976c ea4a9559 93da7d1f 047511a3 18440f40 4baaed8f 0d3fc35c f446429b 6d87ff20 f79064b5 18a39f1e 8aa02539 7e2df2d9 aff88a8d 7b253b23 fba324e8 bc212657 79beed1f 2ad07772 aff39dce 0702bb3f eb76b301 ee630ecd 96448e61 1fa7da5a 420f4681 4b96d2ca 90e78532 09e4ac1e b928b595 75eff4d1 20963b5a bf6515aa be9b6028 c4bd87ae 588702ab b996a71e c83363b7 918f656e 7e89afda 4c16adb2 6e67a814 9eb39f91 2709a984 575f4264 70f79c7f 7fe8a888 0767dabe e704bd88 013e36de d4b6cbb4 c8cd9f4f 774116b8 848aa698 97f61839 098dc1f7 bcbe0622 175f9430 7bfeb1fb 795c90ca e265cc65 53c638c4 d9c2152c 3e392f62 8e0366c1 f7ccdae3 2cdb8920 95dc480d 22648883 9862da59 842baa0f abc34cc3 079001bd 660265fd 4dca6ea1 dcaaa82e c3a1478a cf056671 8506ce83 60ed9ad5 9fd5aa85 23c31803 1a70346c bcee0624 7ddde54e 1bb821d8 a5cf74cf 62e458a8 7da0b5df 83918c5e 5490add2 66cf3d6a 547e9883 3c1192cf 9832c4e3 82640326 0cd2ca6d 865167aa 53f42a26 e8126997 fc1aec10 c8f10a66 20c5d8e7 dd5003ab d489abd3 4ee53700 d6436a95 ba0cb644 7ad17aed e5be6c47 0a336faf e7277222 1b9b559a 6d31b9de 3788aa24 a979c661 12f4dd0b a1fdf2ea ddb2ee4a 61637f9e a6006f5e f39b9c3e b53799ef 05d7770b 4ea00777 422d5310 29ebbf37 18fe7b37 ae242da0 ea221aaf 3728caf2 12c3213d 9eb8a665 2ef4f08f fcb29b3a 58675165 4f260544 1a4e1b1c cd794c84 e5a7644b 19aaaf2f 056c1b37 5927e857 8a80f232 29e668cf 63f4c0f6 9cb439b5 3ca6cec2 e5a915ec d656cd72 c2abc47b 984f0c9b c7303789 aa6f7b0e 1fc01fdb 643fd3e1 04fdfadc 64aa017b ee635f70 bd9063bd ccc64f6c edde37e0 a427670a bb0c6f65 40e4a13e af87214c 20b2da7a a9880e21 a7a42c20 4f4e9fb9 aa98b2a9 9b74b6ce 71c603a4 034eb89a a830a7b5 4295b9b6 ca843f8e c5ca82ba 3f754d35 159d5286 0c4476fd abd92dc3 db092e66 d82ca05c 604d53fe ad4a3e64 1d2fe7b7 8c343769 0bfe232c 119f0eec bde0f4fa e92e17ea 69d4c377 ece6b788 98134980 5707a6b7 a2b8ecde e6e1a6a3 ed802abb b4374421 1f01c09f bab34194 9437e1d7 237dc0f2 9508c0cd 37490a43 a9b24f1c 160ab45d b526ec40 b926f28c fa6031d8 3d5073c9 b323923e 3641595a 4c2dfe93 5d3c9be4 28b19af7 4220774b d2c8c28e 966dd8e3 a710dc3c 4249d707 7f9bc9f9 7cc7ca5b da2bd281 f8aa942a 927c3c2b 8b6fe763 9b47cc32 17c64e29 ddd42fdc 5c47afa9 f75fe6d2 18b8e7b0 db8846ef 13f261f7 b6f140c0 915ffd7b 06423fa5 474930a0 75468719 aeae06e2 508c2f8b dbece268 e6965ec8 0a24ecfc b6b28016 ad823640 e1cf599b 44992266 5e744dfb 234f6a13 a1df2b8b 17aae26e 4732a10d 0d8f71cf 433d09ac 37793502 ddea92df 27684112 8d31b723 5021e79a 0b2b83be afdae304 cc7ba65b 0a03daf2 db70f760 c57ba1c0 3b3b7c09 b6f9fd31 c6744275 b6f85ebe 3265e734 e411cfea 3b4b32ae b81a2452 5d4884af 985a261e 4e5b4f8c baaae9c6 51298f67 a65169ff 4d4a0944 91ef53b5 bd2dbad0 dd296991 2890692d 0001aab6 00075143 00152a49 00190c4a 0019efcd 001e07bb 004531dd 0052918b 0052d965 00628cf6 006ca3fc 007d80a3 007f342a 008407f0 0087579a 008c3322 008e3b5b 0096d9db 009bb572 00b06641 00b215fa 00b6ae68 00b9039f 00c03c4d 00cb2295 00cf4e15 00d3f8f2 00d51c70 00d86238 00ea05e9 00fed554 010c98c6 011b3cf5 0137d8bb 013945ce 01405913 0150108d 01516519 015be980 01623078 016de07f 01829cc6 019b7fb3 01a2ca9a 01a78933 01aedafe 01b68923 01c0353b 01c24df5 01cc85b0 01d78d95 01eff0e7 01f7a8fb 020161a2 02046cea 0204ec7e 02088f43 020edf54 02119eef 0218d4bf 0223a98a 022c34be 0246160b 024f13cb 0254fdd3 02620089 026258a7 026d2a95 027e68c9 0287feb1 0299cdbd 029c69cc 029c8e39 02a581bf 02b9cd30 02ba4bcb 02bc54d1 02cbbc4f 02cfab7a 02dbb01a 03077861 0324c163 03352190 0335bd3c 034cae5e 0360c776 037189a3 03732df4 03878c37 038c7b19 038fc0ef 03b93d98 03bc830b 03bd3727 03bfaed6 03c386f0 03d7eed8 03dcc2a8 03ee3acb 03f63380 040f8ab5 041f2ef2 0434f8ea 043c0d06 043f9ffe 0442658d 0445605e 044be80d 0480d305 048a689f 048d6821 048de36e 049e0ed6 04a47ef1 04ae1a0a 04b2f850 04bcdec3 04d6197d 04d6a830 04d8e53d 04e2034f 04ef6b9e 04fa1bcd 0501c131 052163b4 052a42fc 052cedfc 053791fa 05397d88 053dc333 05415390 055b9d8e 0560d12f 0567d4f0 056992f2 057bfc81 0586d0e8 05939b78 0595b489 05993a9d 05b1a953 05b54d00 05c5f7ce 05c6305a 05d9b444 05e754e3 05ea7ce1 05f6f7be 05fbf898 061bfb80 061d4707 0623fab9 062b2b2a 06322a71 0633c034 063ee3d3 0642f155 0649ba08 064a1a82 064e09a4 065c9d5c 0666ec0d 067c4316 067ef152 067f1dfa 0699535f 069982e1 069ba94c 06a2cb01 06a7835d 06a97533 06aa1db1 06ad023c 06b53295 06c423ec 06c4c6c2 06c7c4db 06ccb377 06cea1f6 06d2e347 06d3ca67 06d8a396 06dc6179 06e8a87a 0705328c 07094e4e 070a7069 071021a2 07148d0c 07166fa4 072de617 072e6617 075e074b 077148d9 07752cf5 078df339 079c2836 07a16f83 07a83080 07a91170 07ac2343 07ba5aa8 07bfdf14 07d29731 07eb87e0 0807f575 080dc1ab 08174705 0830c8f8 0836ef18 083e781a 083fe586 084422c7 084ce39e 0850175d 08534130 08572e91 0864d957 086ea416 089e6a5e 08ac8b3c 08b8a467 08b99fbe 08ba17e6 08c0c62c 08c77e0e 08d297a3 08d6b134 08d7872e 08ef3c47 08f6966f 09059ebf 0910f6f7 0939de38 094c3da5 094e7d72 095bc039 095e9c74 09754559 0977b125 097addff 097b8ea7 097c4179 0984fb7a 098cb0e5 09943645 09a1f08c 09a3af15 09aad0f0 09b0e056 09b78d28 09b7d37a 09bed83a 09d215d5 09d631f7 09e02aeb 09fb2a55 0a2378d3 0a34b8bb 0a3d9a68 0a47a7f6 0a4d61e8 0a514ed3 0a578b37 0a5a0f14 0a7388fd 0a800d50 0a8cd79d 0a918fda 0aa63dd2 0aa999a5 0ab6afec 0abc72a1 0ad73b25 0b12fda8 0b194918 0b1c34ab 0b24f11c 0b2ec642 0b36cea0 0b3746a6 0b4210f4 0b47fc36 0b4ee534 0b631525 0b707acb 0b75b94f 0b7d1577 0b8ba73b 0b9225fa 0ba33b50 0ba58778 0baa546c 0baabf9d 0baacfe4 0bc9da7f 0bd6cd4d 0bd8c3ac 0bdfbcda 0bec86bd 0bfcca2d 0bff204c 0c03e668 0c05cde1 0c08a57b 0c2540bf 0c3c1955 0c44298a 0c51132c 0c595421 0c5fe351 0c607e77 0c616977 0c645288 0c6f3707 0c6fe789 0c706eb2 0c8442c4 0c8bfae8 0c92d728 0c98fa88 0c9a8a9e 0c9e689b 0ca32ea5 0ca82ddb 0ca92f37 0ca9d766 0cb3c672 0cb710db 0cb90c03 0cc56eae 0ccaa26e 0cccbe02 0cd29ae1 0cdb0b50 0cdd50d4 0cecd9c5 0cf0c910 0cfcee38 0d0583ca 0d0979e6 0d09b411 0d0ef012 0d2d51a7 0d2ee9b6 0d367656 0d470764 0d4b14e2 0d5a1487 0d5ea0e2 0d5f8855 0d73f3a9 0d7ed8f3 0d953081 0dba8542 0dbedd81 0dbee065 0dcea7cf 0dda53e7 0dea619d 0debf9ff 0dedaccb 0def2cda 0df6423a 0dfaadf7 0dfb4480 0e00f2ca 0e097474 0e0d2f5e 0e10ce50 0e14de4a 0e1f3314 0e264f0d 0e398c8c 0e3a6c63 0e41939f 0e472cef 0e493ea3 0e55dc5c 0e56f447 0e64c84a 0e66584d 0e689e82 0e6b10c4 0e6e92cf 0e717252 0e8acaee 0e98d825 0e9d67fa 0e9dbe64 0e9e857c 0ea13c7a 0eaf39fc 0eb48a40 0ec139f7 0ed2a3d2 0edcaaa3 0ee0a754 0ee21bf7 0ee6dcb8 0ef4487b 0efcde27 0f015ea9 0f03f05b 0f14586d 0f3314bb 0f33d867 0f59f5a4 0f85191b 0f8c6648 0f8d993e 0f97da98 0f987b68 0fb66973 0fc64a51 0fc90f3b 0fcf6ad6 0fe629c8 0fe6d198 0fe7adaa 0fef0d0d 0ff17abd 0ffbf24c 1003f95a 100fd6b9 1012c39e 1022dfe2 1025571c 10272a6c 102822e0 1029ccc5 1042a325 1048f87d 104cae95 104ce94c 105f998d 1088a75c 1090040f 10a00b24 10a4232b 10ad93d8 10b0a73c 10b3187e 10bb8422 10c15cf9 10c88083 10fb0bc0 111dfd13 1126176a 1140afc0 1144c101 114fb8e8 11519ed7 11540fad 115bb27b 115ef7d0 116360a8 116c41ee 116f33ac 1180aa6e 118db16d 11979e6a 119b7fce 119d0e57 11a47767 11a68cbc 11a6abb3 11af65f1 11bd8273 11d5e222 11df26ae 11dfba3c 11f40875 11fc78d7 11ff27ec 122db3ba 12389328 124848d6 12567922 12599ae4 125e1c5b 126f203d 12779e3c 127a3d61 12827f89 1286cb43 12a3c453 12b545b8 12ba6643 12c54db6 12cab16e 12d2f72e 12d98958 12f53962 12fd291a 12ff2179 13089a5d 13096dbb 131c4731 1320a170 13254bc4 132cf9cf 13348b97 13360ec0 133b8606 1348a30e 136e7639 1377ebfc 13805864 13810981 138cedbd 138e2377 139b1921 139e71d5 13a93ef0 13b3f329 13bac58f 13cc5911 13cc6681 13d8f619 13da3650 13e45556 13e8198b 141686f8 142c3f12 142db681 1432228a 1438e148 143be54e 144417de 1456fe09 1459c1f2 145aeb77 145bf271 146fdcc1 14750947 1475a3c2 1498e3ec 149b6a3b 14a437cd 14b1e541 14c62f4b 14ca02d9 14d7b173 14de72b8 14dfd2db 14e5f9ff 14ed68a4 1501f4f1 1507eb89 151055bd 15155b06 15166a2d 153a2ed6 153c1983 1540bdb9 15485df7 15567304 155eb235 1562eff4 1568e722 157aa4d1 157b9f13 157ee0d2 15822aab 15996890 15c6109b 15d2aaba 15ecde6e 15f3b2d6 15f6fc99 160225ab 1602afea 1605fd98 160c0eca 160ec4ed 1637b157 163daae7 164549ef 164c4a3a 1659b6f4 1670c58a 1679cdff 167af8c5 167b6709 1684e0ea 168abad2 168cdf35 168d22dc 168f3e40 1699bcb5 16a7ba0e 16cb2c00 16cc4811 16cf2dc3 16dd2f4d 16e14207 16eb3e8f 16efc19a 16f0a91e 16ff636b 1725149e 17281725 172cc40c 17356ad4 17380ed0 173c39eb 17635afa 1767898d 176f01a1 17743250 177564b5 177d9a2f 178c4a7c 179c9801 179f0f35 17b5247a 17b958c3 17c3d68e 17d66aed 17f523f6 17fcb5a8 18020ad5 1808a5aa 18157311 181bc97b 1822c6bc 18233d02 182e52de 182fd075 184b0690 18547418 187e8300 18a094ae 18af09c6 18b3b725 18b52661 18b5d699 18bf069c 18d069a0 18d5350d 18da8ccf 18e603fa 18ee818a 18f8f964 18fb0fa0 18fb3a03 18fb7699 19012049 1902c9c8 19033dea 190be239 190cda9d 19293d5e 195377b4 196697a4 1972c87f 19795b2a 198076b1 1982d45d 198725c1 199c5d51 19a0dcaf 19a493db 19a4e2d0 19aa8eb7 19b7df8c 19bae50b 19d26a0c 19d52400 19eb2edd 19f139ff 19f2a970 19f2e852 1a02e858 1a128929 1a194cc8 1a1e328f 1a301631 1a43c7e6 1a4b5973 1a50b7a1 1a5a4203 1a5d3cec 1a5fb116 1a6505d8 1a68a279 1a6e569d 1a8ef2ab 1aa114ca 1aa3a96c 1ac5d63b 1ad1308f 1adbc413 1adea47a 1afa1f8e 1b04d76c 1b135f50 1b2497c2 1b25585c 1b2695c0 1b2f1bfb 1b33ca8f 1b3bd3e7 1b490c29 1b5426fe 1b5a61ca 1b5af47a 1b5b74fa 1b6a7ce0 1b6e7dc9 1b991bc8 1bb7faff 1bc22cfb 1bc7a23f 1bcf481f 1bd4103f 1bd51991 1bdac325 1be763e4 1bf0559f 1bf5a472 1bfb5f8a 1c07cd14 1c1145af 1c14349c 1c1a6e60 1c1b5ba4 1c1f7777 1c2e34f4 1c3b464a 1c50441b 1c538447 1c5c8222 1c5c98da 1c5ff2b2 1c618417 1c83c23e 1c8c2e33 1c8fc533 1c9a5b35 1c9c2763 1c9f9967 1ca6c4c3 1ca6d9ac 1cb51ba4 1cbc17f7 1cc7abfd 1ccedcbd 1ce2cb64 1ce66b6a 1cfbe62a 1d0dca81 1d13d734 1d24163b 1d2ff1d3 1d30fe8c 1d38aa26 1d3a31c6 1d414e50 1d46667a 1d599a9d 1d5b8e86 1d628805 1d639c67 1d7a90df 1d89751c 1d8c4d98 1d949b94 1d995b6d 1da26117 1dc364d6 1dc6303a 1dca2f81 1dd1d366 1de1910c 1de4c9c8 1de68b74 1de78591 1de9f82f 1dff1c19 1e19cf21 1e1a9cd5 1e1ad915 1e1b0241 1e1dc94d 1e2a16a2 1e354555 1e3a5d56 1e4c58f8 1e51bf3f 1e55e00d 1e584ba2 1e5a835e 1e5bc791 1e6532c6 1e665119 1e6c3f76 1e6d1e02 1e6ffbcb 1e701225 1e70e9df 1e7e03e6 1e7e341c 1e887f7c 1e8d79bd 1e960396 1ea5ca6b 1ec6b434 1ec7ca50 1ec8b431 1edac235 1edb72e7 1eea6906 1eeab105 1ef9ab93 1efb413a 1f03558e 1f125f5e 1f1d4994 1f1e51ca 1f2a70c7 1f398827 1f3e7c5a 1f40196f 1f594a17 1f6a999e 1f6ecf4c 1f7bc3a8 1f7fcef6 1f9ce254 1fa260a0 1fa855c1 1fac7334 1faf1932 1fafc29b 1fb49841 1fb9b429 1fbc1c04 1fbf689d 1fc472cc 1fc73221 1fd9955c 1fe85be0 201e5fd1 202ab1b9 203ebf8f 204326eb 205701a3 20637f06 206616f0 206ce38e 208cd5d5 20978a1f 20990f21 209918b0 209d6ff4 20a14333 20ab4c3c 20ba0971 20bd1669 20c10c9d 20c771ac 20cdf673 20d82f40 20e78882 20e8e704 20e9d7e8 20f17a6a 21122a97 21306e8c 213194bd 2132d750 213b65cb 21425c57 21445451 2145280a 2161fbd9 2163470f 2169e8f9 2174634f 2179dda1 217c65b8 2198523f 2198f076 21a9654c 21acd7e5 21afce7c 21bc80d7 21c9b6fd 21d05c2d 21e09712 21e43544 21e9d7a7 21edc195 21f3969f 21f3b96b 2202c8b7 2203c775 2203ff99 2204ca61 2209cb09 221c029c 22258b8c 22294c4a 223af101 22471ffc 224826e6 224831be 224d7848 224f199f 226a2c5e 227be46b 227feebe 22a373e1 22b38876 22b50f9a 22d9c34a 22de1a89 22ded493 22e4edfd 22e9e199 22f14ec0 22f39632 2300742d 2301c08b 2308e60c 2310bab4 23111f5c 23140961 232b080e 232ee0d9 232f143f 23454d19 2352bb95 235455a9 235ce410 2363736c 236aedfb 2370e41f 23742dca 23bc74f9 23c8a131 23d903d1 23e208fd 23ea0bdf 24024451 2405fb77 2407ae4d 240da653 2425d044 242f312d 242f655c 243011b8 24368abc 243b985a 2448c12b 244cefd0 24552ec5 245f20b3 2463d56e 2469ca79 24744bf8 248926f7 2490acb2 2494ed15 249f56b2 24b0a9a8 24b2bfbb 24b54bca 24c9c745 24cf440b 24d425f0 24db874a 25280fb1 252ca231 25407d52 254dba35 2576082f 2579482e 258518d7 2588fd75 25cc4fa6 25d875df 25d87e23 25e324c3 25e5f320 25f414d7 260a60e1 260be4c0 260f8e94 263282ac 263557c6 26387ef0 263b3ee0 263ca714 2640895d 265157d6 26522870 26575b09 265cc416 265ee659 2661e58c 2663115c 26724b78 267c7858 2682a2b2 269a7913 26a5045b 26b9f921 26c00729 26cc8574 26d7ab57 26ed024c 26edbc40 26eebea5 26ef09e9 26f0e792 26f7ae2f 26f823f5 27031607 27094aea 272ca457 2730f887 274526cc 2753736a 275b3053 275c71c4 27688527 276e8541 279e0219 27a614db 27aedbf8 27b4ef97 27b5914c 27bc643c 27c116f3 27c3ecce 27cb54c5 27cbd59a 27d39733 27dea72e 27e330dd 27e74be1 27e8027b 27e838cb 27fde259 28025f54 28290010 282d9fe1 28376a57 284832ab 28567852 2856abc1 28570e75 2868f42a 286b62bd 2877511c 2886f7b7 289c3869 28a0617f 28a15a2e 28a7d1af 28d33655 28dc2afd 28e09f4d 28e6c626 28eade30 28f1e4b1 28f84db6 29140bb1 2915ce15 2926e372 293b17f6 293c7560 2954738c 29672881 296b2821 296bde09 296c6bad 296e6102 297720b3 29899a3f 2991081f 29a2ca5b 29a788d7 29b25b4c 29bac92c 29d06690 29df93be 2a03d1ec 2a0a425c 2a16578a 2a177bbb 2a1a0668 2a38eccf 2a3f9f64 2a448e6a 2a5856a8 2a64f0dd 2a75195d 2a800021 2a82c7f0 2a866afc 2a959ab4 2a99540c 2aa02d92 2aa15bd7 2aab90ec 2ab5cf56 2af4678e 2af80333 2b0eb8d9 2b151b3d 2b20b062 2b27211e 2b2ca062 2b364e73 2b3953f5 2b3f5f47 2b44b426 2b4eb6b1 2b575696 2b5970d6 2b5d9e7f 2b5ec266 2b696a57 2b75d314 2b7c9e0d 2b90348d 2b943e77 2b97fad5 2ba0bec7 2bb09849 2bbd0657 2bcfc932 2be6335d 2bea4871 2bef6aaf 2bfae1e8 2c148424 2c168b0f 2c175ce0 2c1cd445 2c294ed9 2c31dd05 2c3453f0 2c41499c 2c4257ef 2c45e647 2c52b726 2c592068 2c66801e 2c69e978 2c6a97a3 2c8605d7 2c91145f 2c9d6564 2ca63c9c 2cb5ac5d 2cb6f69e 2cbaf7df 2ccad4be 2cd5903d 2ced801c 2cf87002 2d1408fe 2d29613a 2d381149 2d47143c 2d4a458b 2d55487a 2d5c9127 2d6199f7 2d743789 2d8bd764 2d8f9a9c 2d90bdbb 2dbc0b3d 2dbd6c3d 2dbf07af 2dbf8c73 2dc5979c 2dcfdeba 2dd2ef63 2dda1dd3 2ddaa96d 2de79bec 2ded443d 2df48a36 2e01f8d9 2e0f798e 2e11030b 2e2cea99 2e32bd41 2e3aee32 2e45d1e8 2e467a70 2e4e5ca1 2e521163 2e6b443b 2e714387 2e814b2e 2e93f6e7 2ea53a84 2eb4597d 2eb54d5b 2eb74079 2ec2de03 2ee7773f 2eeab147 2ef7e87d 2efdea77 2f1da1cc 2f263e8c 2f290559 2f2cfeaf 2f34862d 2f3d7cbe 2f41bacd 2f46009e 2f50e112 2f5cbf57 2f6236d9 2f63af37 2f6a7cf4 2f90964b 2f928b8f 2fb6202d 2fc4f634 2fc6da6b 2fcd3fd8 2fd96101 2fea3fc3 2feb65f4 3012cfe9 3012deb1 301f201b 3020138d 3029bdfb 302c3530 30459a22 304f785e 30522c20 3054aeda 306381a5 3064490c 30715e25 3076317e 3078b103 307fee0f 308327a2 308e2bb8 3092560a 309327d5 309337d7 30a290d8 30a7e255 30b414f3 30b52cea 30b9d9f8 30d1d7c0 30d25d6c 30dcc9f6 30dcfa67 30ecba5d 30fca6ba 31146169 311e510a 31250da5 31389e07 313b73d5 313d76b1 3140bf3a 314b09ff 31515ebf 315423d5 3158c13b 315bed32 315cb345 3161eb6f 317bf046 31951ed9 31981115 31a92688 31bdd5a3 31d1e2a1 31ddaa1e 31e46337 31fd2279 3200ade1 32055d0c 320e7497 321dd448 322903ce 32447bd5 32470179 3249b8be 3251f1e0 325c4376 32601ccc 3261d1c2 3263ca0f 326b7e85 326f1e43 3272efda 32735a31 328906e0 328d9300 3291cb8e 32b5e6be 32b64883 32b91cc2 32bff167 32df5f9f 32e34fa9 3312b744 3315c0f2 331ee452 332fec60 33324a17 3342ba7f 335f81d9 335f923f 3361bf04 336a9e8f 336ba708 33763900 337eb96e 33886745 338d0e5e 339c2952 33a57ab1 33a9a918 33beb20f 33cda8b1 33dd1035 33ee5609 33f3d745 33f57985 3407ecf5 34095c15 340b5639 341dcc0a 34232706 3433c2b2 34373088 3439a18b 344b2bc7 3465a447 346de056 347d8e45 348d823e 34957274 34997796 34a40ade 34b1ea7d 34b797ae 34c3d784 34c3ec17 34c6e18f 34c951a9 34ceda24 34d3e7f1 34d493cd 34e0ea7b 34e7756e 34e8ddd6 34fef33e 35007a81 35088b5a 35103649 352ee42c 3554d5e5 35668970 35691a1d 356ad979 356e5a03 357024fc 35865cfe 358d52e0 359d7416 359f69e6 35a3a53e 35aac92e 35b34d3b 35bb802a 35bd0d07 35cd3b64 35d2978f 35d5b3ee 35ed8a7a 35f0c426 35fbf558 3601cadb 360e6715 3615c5ab 3617c799 361da3a7 36309bae 363635fc 3638cc13 3639c98d 363ba253 36460cb3 364f6de9 3654b495 3656674d 365c1947 365f6d83 3661654a 3663980f 3670c7bd 367898a2 368883a0 368e3ea5 3694f7ac 369be7ed 36b71895 36b969ca 36c461ba 36c55823 36e2ab1e 37011ceb 370138dd 37018335 3705d3fb 370994d1 37137f08 37198969 37268267 37299aed 3733ebf6 3735172d 37431486 37458480 37497b71 3750c2d5 375bad95 376915e9 377961b4 377f032e 37844698 378a2373 37942e9d 379d2f0c 37ac7b15 37aef3a2 37b48284 37b6b4e8 37bc31e9 37c09588 37c92b11 37cad429 37d89f2c 37debd2f 37e19858 37f38a7c 37f8eb70 380227ff 3803af04 380ac236 3812f616 382a0c20 3832578b 38363076 38364b44 384c04e6 384d45d3 3851db78 385eebea 38663048 387e6fed 388f493a 3891632d 3899de4a 38a1a88c 38ae04c2 38b0baf1 38bafe0c 38c15de7 38c49645 38cc31a6 38d0d968 38dfed3d 38e240ef 38efc5db 38f84cfa 38f9b034 38fafea0 3900ce6a 39060c4b 390dcd6b 390de42c 391fafe9 3922cabd 3923527b 39325389 3934cd2b 393e22d8 39426c73 39489703 39542827 39637321 39732387 39757089 39806cb1 39820696 3986e780 399677c2 39ac4c9d 39b8eeaa 39b91532 39b9d12a 39bd8be8 39c40f02 39c865a1 39cfffb6 39e160f6 39e7c2c6 39ebe76f 39eff910 39f93138 39f9c83c 3a0897be 3a2e9f90 3a47a42f 3a4e8577 3a6f2adb 3a75f310 3a77680f 3a79ba29 3a79f5ab 3a9a73a2 3a9c8ba9 3a9ee957 3ad4c13b 3adbb2b0 3aea390d 3aec7f05 3af26a50 3b0201fc 3b05d88b 3b0bd896 3b16380c 3b16d8e5 3b1bf13e 3b26ec27 3b41b4ee 3b47de70 3b6333fc 3b6b259f 3b72a6ba 3b7897a2 3b79344a 3b84a5fc 3b8762f4 3b883934 3b98a77a 3bb62835 3bd312f2 3bd83f19 3be9e51e 3bed0f4d 3bfe7fb7 3bff0c47 3c084e8b 3c087307 3c092092 3c09b29e 3c0c1faf 3c2d5d33 3c4be2c0 3c4dcd3d 3c504a9e 3c587819 3c6b421d 3c72c5a4 3c758b44 3c879d0a 3c8a5dd3 3c90a09f 3c91051b 3c951164 3c965f7d 3c98d9ce 3c9c75e6 3ca4b2e4 3ca7862d 3cbd1fae 3cc9a6c6 3cce43a5 3cd9cc8e 3ce01f17 3ce76afd 3cea6071 3cef73de 3d0a7a3f 3d1cb236 3d1de44a 3d21913e 3d28195c 3d2a5cb9 3d3f4c32 3d44b1db 3d52bcd9 3d59a75c 3d5e9b2e 3d6cba5f 3d7a1af5 3d81430a 3d88b40e 3db7c00c 3dbad7c5 3dbbc707 3dc5165b 3dceef3b 3dd1e698 3dd91b1c 3ddeb840 3de13a9a 3deaf42d 3defd2d2 3dfeaa18 3dff097f 3dff4101 3dff4c22 3e00536a 3e02b0a4 3e14d649 3e178f07 3e1bd0b1 3e1e5da2 3e26e418 3e3b7ff5 3e4d2784 3e608264 3e627214 3e71beb0 3e78af1a 3e8e97da 3e956959 3e9ec510 3ea74194 3ef136eb 3ef85d1c 3f1414b1 3f4a704a 3f59ff61 3f5c6724 3f6e2158 3f745209 3f8288f1 3f852570 3f872fad 3f8fea48 3f952c79 3f957166 3f9c804b 3fabdbcc 3fac1ec6 3fb2b412 3fbef483 3fd7f368 3fe21c5a 3ff47863 40039871 40124ac5 4024e98b 40315358 4037d492 4044c0ef 4046f58d 40481b79 40556601 4058c694 405fcf9d 406f344d 406f996a 406fce30 407ccb6d 407e9923 4098acde 409cdf08 409cfb49 409f1f86 40afd3d4 40b1240b 40c58c29 40cb3d8b 40d521c3 40e117b3 40e62234 410dd132 410dde03 41100891 4121ae89 4124b832 412c71d1 412f0fc4 41326021 413ca457 413e4719 413efa49 413f34c0 4147aec5 4164b4f5 4166d827 416a0d4a 4171ef0a 417aa20c 418631fb 418f540b 41916dc2 41979e91 419e8c79 41ada108 41b40242 41b4400c 41ccc4b1 41f5bbc3 41f72db0 4212ad0f 421c73d8 422a05db 4233ad05 4239ea30 425e53a0 42608929 4279a9d0 427feebb 429084a6 42a155e7 42a7caba 42bb7003 42bbcee2 42c323f7 42c7b739 42d9e969 43028135 430dd3c6 430e3dc3 4321ba0b 432201d2 432534ff 43258fda 432669a8 432a2145 43518626 435afb57 4373a1c2 437e9c22 4397a4bc 43992453 43a18c5c 43b7c814 43b9a43c 43bddc57 43bfbfb3 43cf5c6e 43cfe580 43d8286f 43e18f7a 43f1237d 44117515 4418d314 44560a69 4456dca1 445aec05 446b8979 446dc897 447faf1f 4489c705 449cba84 44a19c1c 44a29e29 44a5f147 44b49822 44bc7817 44be9c3f 44c20c01 44cf5580 44eedd4a 44f8c01f 45061b16 450e0eef 451603d7 45166c4d 451a80e8 451d517b 45249bf1 453266c2 453788eb 453eb8fd 454e6a41 454fefe3 45508061 45560bf3 4558ebd5 456af2a9 456c25d3 456cbe30 457134bc 4584edbb 458b237a 458b3369 458d25fc 45903643 45afe178 45b39d6a 45b7db5b 45b85bc6 45c87ca2 45c93681 45fde10c 46070721 460b3de1 4626f6a5 4627d883 46413e1a 46489f82 465088b5 465288df 465f9eaa 467a06ea 469a59ac 469b5c78 469eaa80 46a203ac 46a8bd2e 46cdcf9d 46d6461a 46d73fda 46e603ce 46ebfd35 46fc7afb 471438ea 471c03b1 472c9b1d 4731fe14 47333bc2 47461c65 47566da9 4758ca24 475b4809 476644e8 47684a4e 4769316a 47870cad 478a6d78 4798dea0 47aa6dd4 47ade792 47b79c3e 47bcdc25 47bfb58f 47bfe93f 47c6dea5 47c75224 47cf1b5d 47d33224 47daf2e5 47e691d1 47e78314 47ebe44e 47fb34bd 47fffa92 4819ba47 4836c512 484f769e 486b6db2 487da391 4886f169 4896b49b 489eb0cb 48a2991b 48a67727 48ab0fce 48deeb6e 48e15b0b 48e64d85 48fcf9ee 4904aa25 490f0ef9 4913eeed 4922a097 492c9044 493d01f3 49481c8e 4949e5d9 4959ba3f 4966f09b 49730c41 49789529 499b57a5 49a5147d 49ba805f 49bc35d2 49c8ca65 49d67fb5 49e0fb8f 4a4fcdd8 4a52d67c 4a7e7da6 4a8bc680 4a9155c4 4aa01f3d 4aa3b8a0 4ab44222 4ac0b627 4addd019 4ae53eea 4af57224 4af82abe 4af85286 4af8b195 4b04880f 4b08ee72 4b0b8a4d 4b2719f2 4b2ba9dc 4b363639 4b3dd3d1 4b3f3051 4b505fdf 4b53807e 4b729114 4b7c0da5 4babeef7 4bb47fbd 4bb8b5a0 4bc67c4e 4bddc532 4be53523 4c011b6d 4c06cfe1 4c0a6ac2 4c1f8a83 4c228c27 4c25cdb4 4c2a1c66 4c2ef4cf 4c3cfaed 4c409014 4c4569d0 4c4688bc 4c4c414d 4c54d5ab 4c88f7cd 4c8b11fd 4c8c9d08 4c94eafa 4c96cda2 4c985eac 4ca95a00 4cb2a4d1 4cbddc44 4cd43f39 4cd749b0 4ce8eb3f 4cef4634 4cf196a3 4cf60e38 4d063c68 4d0f2c96 4d1cfd3b 4d349001 4d3ad1d8 4d4e0f7a 4d6071e5 4d62bdfa 4d6b0dd1 4d6bf1a6 4d6c6302 4d838391 4d896c4a 4d8a230c 4d8c3c1e 4db27dca 4dbaf8ef 4dbd7e44 4dc0b3b5 4dcec286 4e01f71e 4e057dfb 4e197ca6 4e1fe9c1 4e2f9b8b 4e3f7582 4e4c83d2 4e557ab7 4e5b09e9 4e6f2fbb 4e76a334 4e88f6e5 4e8aeaa6 4e8d6b57 4e9854f0 4e987d5b 4e9b0c90 4ea35cc3 4ea814fe 4ed2b914 4ed84d1c 4ee03307 4ef2e10b 4efefc83 4f0b3a45 4f0be23b 4f0c6e71 4f166185 4f172cd4 4f1e6a20 4f324909 4f34b63b 4f3a01d6 4f455cf6 4f4b7cea 4f55eeec 4f5c2916 4f60b914 4f80231e 4f8eff87 4fb50b4e 4fb646ee 4fb6fdb6 4fbb079c 4fc2865f 4fc7bb21 4fc91326 4fcfcc08 4fe7b767 4ff2a2bc 4ff50cd8 4fff2b78 50137b63 50173ea7 502b9065 502cd120 5033c30a 504a797d 504dc542 504eed5f 5055b06a 506b03fa 50726aa4 5080a5c0 5096eac0 5097774a 509ff7af 50b11cb0 50bf769a 50e21067 50e21918 50ea040b 50efc581 50f6912f 51009da9 510ae4a5 5114efeb 5129a0bf 512af930 5143cd81 515bb305 5163d043 5171fe05 517c6560 51898e97 51910746 519c312a 51a0424b 51ccd274 51cff5da 51d54dc8 51d90397 51ee13df 51eeccc6 51ef418c 51f2beb7 51f52b3d 5200cd2d 5200cfad 5208b4fd 520bab26 5223bf55 524083b0 52421e88 524a6e16 52562023 52597692 52619526 528d1b3c 528f396c 52983799 52a6aeaa 52a81025 52b126de 52b87512 52c8d372 52d17279 52dafe72 52de0750 52e122c9 52f2e4d7 530865dd 5312220c 5314aefc 531c32d8 532aa908 5332e6a0 533fe093 534ea7cb 5355d8e7 535f77d8 53758414 5378dc9e 5380447b 538506ee 538a8c54 538ab35d 53a714cf 53b8447e 53c378d1 53d07034 53df36a4 53e6daa9 53eaadac 53ebe6c2 53ed40b4 53f7d1b8 53fdabea 5401ddc8 540644e9 54099e9b 54102ce4 5417fd73 5419332f 541bd375 541e86e9 54358656 5437be84 544d669c 544f44f8 5450d2f2 5451a4dd 5457f62b 545aaa5f 545c935a 546a70c0 547ecb45 548166db 54895fa1 548cf4fb 5498a70a 54a75674 54b0bb15 54b6ec3d 54c703ef 54c8c188 54cae1f1 54cdae41 54d41f59 54e58e18 54e5c724 54eae15b 54ef001f 54ef3432 54ef8f9c 55010d5d 55013ddb 55047f73 5508f654 550e77b5 5511eaa6 5515cecf 552ab679 552af81b 552d67f4 55323f46 5533661c 5536fa84 55385285 5538766d 5540e1dc 5554382f 5565b7c6 55755ac9 557cf511 5587611e 55887534 559f4095 55bc4854 55c41574 55ca6546 55d0a50c 55dc5cbd 55ee2996 561ed9de 562a2c34 562b9467 562d8625 563230e5 563593f1 5649573f 564e1123 564ec8c3 5653f23e 565b2720 565c384b 5661b4da 56670380 566a1f70 5671c21f 567cdb21 5681c2e7 56836025 568dcad3 568ea4b0 56ad3d8b 56bcab2e 56c68adb 56c9f1f2 56dd9456 56e28a95 56f1b109 56f38492 56fa9170 570c26b1 570fe01e 57197c53 571bee37 571fb349 572414f9 573777e8 57377c6b 5748f836 574b64cc 57528f2a 5752a2e4 576f1d71 577999da 577c6104 5784c732 579533f8 579c1448 579c8f94 57b74a3b 57bd2e78 57d17448 57d1e081 57dd525a 57e344d1 57f02d59 57f384bc 57f90958 5814458e 581aad3c 581c3788 583004b1 5838ac99 58416360 58674b33 5870ccb3 5878994a 58831bf4 58852039 5892159e 589b2a10 58a0a4e1 58ad8059 58b506fe 58b83742 58de3fc3 58e2bd42 58e67732 58e8d64f 58f7b20d 58fbd52a 59007e17 59163d9c 591ca873 591f2ae2 59242846 59328fb0 5934c9e5 59356f69 5937ebc4 59459df3 5946baf3 595dc0e7 595e5c59 5962a52e 596ffb13 5979707f 5984b27e 59905e93 5994afb4 59abb80a 59da44bd 59e9798a 59f22ae8 59f56312 59fb2ae2 5a03c240 5a067ab0 5a11d2f1 5a19b26a 5a1da613 5a2285ac 5a232ca3 5a5a1057 5a5a1bbf 5a5dd836 5a5fb644 5a707447 5a777eee 5a81011d 5a87b5da 5a87ddb0 5a90d95d 5a9afc8a 5aa22e58 5ab6264f 5ab6fe01 5ab70875 5aca1288 5acad8be 5ad4d12a 5af5d845 5af9c002 5b05ae43 5b0a11e3 5b268fd3 5b3682b1 5b37eefd 5b43295a 5b44f56e 5b477247 5b496f1d 5b4e54e3 5b50bad0 5b5fbd08 5b61af02 5b629cd4 5b6d0bbf 5b71f19c 5b7d6a60 5b7ea2af 5b860d8e 5b88a39b 5b91f3c7 5b933f33 5b94679b 5bad7ba0 5baff8c9 5bb84f6e 5bc17e7a 5bce4a36 5be921f2 5bf471f5 5bf48018 5c056685 5c0bd8b6 5c101cd3 5c16518a 5c1c2483 5c44469c 5c4ec95b 5c581cfa 5c5f3b2f 5c714e81 5c7397a1 5c75e15a 5c7f579b 5c83bb41 5c891f12 5c8f92b0 5c9fb1b2 5ca31e0f 5ca92b0c 5cbd6d38 5cbeef86 5cc12710 5cc878dd 5ccbb9d9 5cd2dee1 5cd383ff 5cd8656c 5cdf5a44 5cf209d6 5cf8bfc0 5cf8ebe5 5cfe2be3 5d037d01 5d0a2cc9 5d0f50a4 5d146078 5d19dfc0 5d37d865 5d56d275 5d57fa7f 5d58b08b 5d5b1981 5d5d3dc4 5d5e6212 5d5fd663 5d6651a9 5d81ed13 5d835021 5d8641ad 5d961008 5da0daa6 5dbe6b82 5ddf2786 5de59c48 5ded9944 5e0eb99a 5e12ffb1 5e133a42 5e1fae44 5e227625 5e282cf9 5e2c7cbd 5e3ed9fc 5e49a4cf 5e4bb9d2 5e560689 5e5e1aff 5e700fa8 5e71094b 5e7b8937 5e7ec017 5e7f46dd 5e8545f9 5e87943f 5e885298 5e8893d9 5e9a8966 5e9ddaa2 5ea55c92 5ea70c96 5eac2475 5ebdabd0 5ecf269d 5eda8c6e 5edcfdef 5ede4de8 5ee15d22 5ef194ed 5f113787 5f1e57d5 5f21eeac 5f2d16e4 5f418394 5f4e0e6e 5f535187 5f538b66 5f82ae92 5f86def2 5f8af2cb 5f8b70ed 5f904bda 5faf69a6 5fb8b4c4 5fba1002 5fbf8e57 5fc2a698 5fceb5cb 5fd5eb69 5fe258cc 5ff6f086 60149e64 6017cac3 601b57e0 60210ed1 6023e67d 6026fedd 6029d195 602cf3e6 60636208 60685fde 6074520f 6074ef6a 607ebdd6 60802143 60853f6a 6096b456 60a1dfcc 60a9df42 60b4a3d6 60b75a78 60b7afe2 60bf5f27 60c5254d 60cfbfe5 60d6a652 61085ab9 610d4a69 6110a69e 61259243 61279791 6130eeb4 613a0353 613de561 613ee4cd 614371d1 614a5e63 616e9f7f 6171824b 617c99fc 618b5aa7 61912358 6197c39e 619b2ae6 61ae8d75 61c0cb7d 61c81d37 61cb226a 61d0d730 61d3c848 61dd8ecb 61ec2173 61fb9f07 61fbb6de 61fd806d 61fea216 6216c880 621d0ce0 6230631d 62358958 623706b5 623a5cad 623d0eec 624362d9 624b8d72 6251ec2f 62538330 6275cd69 627b9c0e 627c7e23 6285d95a 62a6e648 62ac79e3 62b16c69 62b90da3 62d8a08d 62d96173 62d9b40e 62dd23ae 62e05324 62e13ae4 62f61cb8 62fbfe25 630bb9e5 630cf9fe 63243463 632fdb6e 6340648e 634a8446 635b0571 63652ca2 63686ef6 637928b0 637ce707 637e01f9 638ad963 63980c0e 639b471d 63af2e4c 63af4a82 63bc39d1 63bc545a 63c17819 63ce98e5 63d1000f 63d603c8 63ec27fa 63fd91e5 642bda16 6435665b 64540ef6 64577479 64585139 645ab2cd 645c84a5 64693743 64697d21 647cfe06 64809865 6492a130 64950c8d 649ce25c 64a0b0fb 64c544ad 64d12dcc 64deb400 64e87182 64f6ec21 64fbeab0 64ff7b9f 65076c6d 6513566f 6523034f 65234be0 652ac5af 65353ecc 65388aeb 653d8dc2 653f6e5c 653f7336 6545d6e6 65469ea8 6564c5a0 656dc38c 656f6d06 65720681 6576b9c6 6577640d 657f4e16 657ffe1d 6585049f 6594c576 65ae67fb 65b21bc3 65b225da 65ba1e87 65bebd06 65c03c72 65d4e9bb 65d5ad5d 660014a9 66009277 660482c2 660a58de 660cb7cc 6611b8a2 66167bc9 6628fd90 662b0df0 663a168a 663b5d81 663d72c6 66453969 66600e61 666e78b9 666fad25 667d185a 6681e29a 66a0aa20 66a4165f 66aa0b6c 66c9e3ef 66e391ce 66f338b6 66f72669 66f863db 66fc802b 6704746a 6709090c 670d7008 67116dd5 671e9639 672531c6 673481a0 67373a40 6739cadb 674205a3 674abeb0 6756cc7e 6762b75a 6765f01d 6772a359 677b49e8 67847da5 6787de0b 678e158f 679c0006 67abe0d8 67b04414 67b60529 67ba4437 67bed9e5 67c177ee 67e13dd0 67e1eb7c 67e4e2ff 67ef3fd2 68059654 680b8ea2 680f1bde 681664b3 68239ff1 682c3de0 683aa7a6 68561647 6859053e 6859b59e 685e1ca9 68675087 68825385 6891b755 68bbd9a3 68c95836 68d00981 68e40e9f 68e58354 68f52b75 68ffb1ea 690056e4 6909af35 69310c70 69319abc 69344308 693f87e2 6948016e 695617da 6963509c 696a661c 696b7126 69848fd1 698aa9fb 69a0adc6 69a25dbe 69a28198 69aab8f4 69b367a3 69c72759 69cb0379 69cdba7d 69d224fe 69e8beb6 69eaa9ed 6a0040f8 6a0627da 6a0c0d42 6a2e42fb 6a32dbef 6a3de285 6a44e88d 6a549769 6a59b328 6a5bfb05 6a5e5080 6a605080 6a62704b 6a63d75e 6a6bf0d0 6a823e7e 6a86d025 6a8d6cae 6a8d8db5 6a9958fc 6a9fcda2 6aaa7641 6aafba62 6ab66690 6abe0063 6abe2e24 6acbe84f 6ae18c1c 6ae6a75e 6ae9e436 6af0b292 6afbfe54 6b12b867 6b12d831 6b238821 6b2e02dc 6b2e893e 6b47ae8e 6b4818b9 6b4f5403 6b5164a8 6b5efb5f 6b608e43 6b6930df 6b6cf3f7 6b74c9e4 6b89e894 6bb10768 6bbc211d 6bcc027f 6bcdaee1 6bf259c1 6bf6216b 6bf9e8ee 6bfa8799 6bfef88d 6c10fc10 6c11a3ff 6c1c119b 6c226454 6c231d17 6c30da35 6c348fba 6c37a355 6c43bc9d 6c51552a 6c516dc1 6c55f5f9 6c60bbd2 6c622581 6c643834 6c716dc9 6c7215b6 6c7bd450 6c80b6df 6c9250da 6c97732c 6c97bf35 6ca12a6a 6ca546ba 6caa16f1 6cb3e024 6cb69959 6cbb7c04 6cca4edd 6ccba585 6cd20a48 6cdc7f5a 6cdce8ef 6cdfdd1f 6ce07a3b 6cf52ddd 6cfb41fc 6d0947de 6d272575 6d281fae 6d2badf4 6d2c104d 6d375cd7 6d4681ab 6d4738dc 6d4f35dd 6d504d48 6d54b8cc 6d67e418 6d780e35 6d7f252c 6d7fff8c 6d862a2e 6d91c7bf 6d97e3fb 6d9f080e 6da57912 6da6b1bb 6daad1e1 6daf7d40 6db76eef 6dcad6c9 6dcce53f 6dd571a5 6dd58415 6de382ba 6de3ffe0 6ded5391 6df7078e 6df80f0e 6dfc4c63 6e006be8 6e027972 6e103510 6e12a817 6e194987 6e1a3407 6e3306c6 6e401239 6e42bc42 6e476c94 6e4cf6d9 6e52ed57 6e5ab5fe 6e6647a3 6e7d0224 6e80d97e 6e829c8d 6e8c52b3 6e95aaa6 6eab522a 6eb28417 6eb66e75 6ec73c0e 6ece464c 6ed72b4a 6edc1bf4 6ee3af79 6ee49276 6ee63c63 6ef8e450 6f2dadd6 6f2de396 6f2ff5df 6f363e89 6f4775bc 6f5e86f1 6f7a68db 6f7ac5e3 6f7f7c7b 6f8b9744 6f9deaee 6fa50754 6fb6fd0f 6fcad745 6fce318c 6fd085e5 6fd97ff2 6ff0160c 7010984a 703ff3d1 70459c3c 70474238 7047ddb3 704b6fa4 7054da09 70687624 70839e6b 70873b14 709a1831 70b3a19c 70bc88a8 70ca2187 70ee3b24 70ee8a45 70efae67 70f85efc 70f9a6e7 70fb0531 71041def 71135c1e 711f2bf3 711feac1 7138bdf2 7144c4de 7147ba3e 71610861 716cd949 716eb914 7175c928 717caa51 717cd46d 719572c8 719eb19d 71b24dd4 71b86598 71cbd3f8 71cc4bf6 71d90566 71d9c201 71db9f56 71e65b31 71f8f0fd 71fd6d7b 720152bb 72018754 7208018e 7217b287 721d5627 721e0717 7222dcc0 72393f8d 723c8bb8 72412581 72565c0b 7260a7fd 72682121 726c080c 726c584b 7271fb93 7271fe9f 72820652 72961a1a 72a8a6ed 72aeb510 72b6128d 72c63235 72c72c16 72cf51e0 72cfaf5f 72cfe7d4 72d76095 72df9a08 72e96f91 72fbb321 72fee781 7300f678 730c5098 7313523f 731c5429 7335ae05 733ffab6 7341fd28 7346fe00 734d8365 734e40f5 7357d0c8 735e72e9 7370c057 7372d08e 737b53ec 737c87e5 737fce26 73806ec1 739f3d6c 73a47f58 73acfd2d 73b8273b 73be6501 73c899f7 73cfefb8 73deed04 73e81e9c 73eb1003 73eb839e 74002387 740643ce 740657e5 7413a44a 74158caf 7419cdc0 74327ea7 7432b5f9 74342af2 743e8229 7445c236 7445cc97 744b4876 744fd71f 746e0fa1 7474da5b 748f6168 748f8b35 74958ece 74997360 74abc046 74ae083b 74bc76a9 74bea167 74cdc543 74d1ec6b 74d777dc 74d9ea62 74e135d4 74e5d979 74ea47c3 750ed143 751e2126 75247137 752617e9 7557490c 75637900 756cf462 75764ec2 7579916c 7579e988 757d8920 757e3415 759145e8 7592be7f 759532ed 75958971 759744a4 7599adc6 759eab82 75bbeeb7 75c014c9 75c03df8 75d3a7dc 75d500f7 75e0d974 75e376b5 75ec96be 76028654 760f493b 7626a044 762b1b4d 762f6771 764f2b8c 7652e5ad 76571f39 765b6cc3 765d2998 7661a779 7673a058 767c4b51 768c2a1b 7697e02a 769a1b97 769c7c5e 76aa4b2b 76b08789 76b22c67 76bc5501 76cb256d 76cba487 76cf4668 76e742c1 76e9f167 76eb9987 77036a10 770762a5 7717a51c 77368fc5 7736b733 7737bab5 774575f2 775b97f9 7784e3c7 77932c02 77a19dfb 77a6869e 77aecc68 77bbea12 77c49a4d 77c74e40 77ce554a 77ce569c 77d1b5dd 77e4ce75 77e69937 77e6fd70 77eab8c2 77eccf9a 77f90965 77f99db7 77ff3d30 780d55da 781a2e10 781bfdae 7822cce8 78312735 78381c5c 7841cfbc 784a2e92 785de38a 7860b187 786e21f4 7879f60a 787bd3e9 789a3ac8 78a1f909 78a5fcdf 78a6d353 78a9403c 78ad2fb6 78b430d4 78b6206c 78ba939d 78bd3334 78c5dc19 78e7abf6 78e9f2d5 78ed88a6 78eebe5d 78f98e0f 78fcc270 790c9561 790f07d7 791336a0 791c2407 7938bc2f 793e0bed 795a9197 795d7c6e 796ac478 797d89df 79865df1 79881126 79903e91 7992897c 79a58eb1 79c7d751 79cc6f0f 79d60aec 79e51fcf 79e6f2fb 79ef8190 79f75f4c 79fc96d8 79fd2eed 7a055036 7a1d5493 7a20c260 7a245083 7a27da89 7a2bf66c 7a41c3d0 7a428a6d 7a4423d4 7a7a408a 7a8e8eda 7aacd505 7ab2bcfe 7acb22f4 7ad9c014 7ae04758 7ae4b040 7aea8ab3 7aefd05d 7af261b9 7af4de39 7b08114f 7b0828c2 7b1212cd 7b197a5c 7b203c53 7b23d4e7 7b3561d9 7b49fd3b 7b54cd7d 7b5c9de1 7b865c9a 7b978ac9 7ba66995 7baa8020 7bb672fe 7bbadbfa 7bc5dd07 7bcc622c 7bcc9f61 7bd3bde0 7be20248 7bea3f7d 7bfa36da 7c1b37ea 7c1d547e 7c24ebed 7c35e7d9 7c37183c 7c376231 7c3edfb1 7c58a423 7c612737 7c6d9fb1 7c738a12 7c7eab99 7c84ea08 7c8506eb 7ca99eee 7cc3332c 7cd1852a 7cdcbe03 7cdf588a 7ce09c81 7ce5794a 7d037305 7d0941c3 7d102108 7d25947f 7d39a1fd 7d442a81 7d50a37e 7d50e888 7d5e74ab 7d6786c3 7d67d6de 7d6c61d6 7d72a4d5 7d79739f 7d7b7acc 7d7bd7ac 7d7de8d7 7d8ba5e1 7d972b6b 7da092b6 7dc2892c 7dc2f1d4 7dc81277 7dcc02ab 7dd10ab2 7dd84ba7 7e0f00ae 7e126a25 7e1e4f63 7e21e9ec 7e2771bc 7e2b634f 7e2dc4f5 7e2e8d54 7e480c92 7e4afd25 7e4ddf1a 7e4f3527 7e563474 7e5d0136 7e6796f4 7e6d88ad 7e795c47 7e826ae4 7e87799f 7e8e2a48 7e8ec66a 7e8fdbac 7e91bf13 7e9628fd 7e9991bd 7e9ca5a5 7ea6d0aa 7eb00eb6 7eb26f3b 7ec14b83 7ec5b0d6 7ec9ade9 7edb06c8 7edb64f1 7edd6ae9 7ee21bc6 7ee2ab98 7ef2f6eb 7ef578b1 7ef87120 7f083617 7f0f2472 7f1ab2d3 7f24ba89 7f255d99 7f2dfa9e 7f513d17 7f5a9668 7f5fbc06 7f699add 7f6a4987 7f6b8aba 7f7164e0 7f7e1110 7f8f1dd6 7f94f3bd 7f979115 7f9f47a0 7fa8e365 7fb3ec75 7fb9465b 7fba7b7a 7fbfc23a 7fc033e3 7fde6119 7febdd45 7ffc23b6 7ffe2b51 800a75f4 801128b0 801e0b3b 8035d2c7 803e5a84 8042e343 80439bd5 804a4fbb 804c9e52 8050f358 8063c86e 806cea2d 806f58c7 8073bbc6 80798d18 80941391 8095487b 80a2c271 80a9f623 80ae7a96 80bcae86 80becdd5 80dc8270 80e15048 80e4765e 80e769ef 80f64375 80f991f9 810334ff 811424fb 811707c3 811774cc 81253e77 8135ced5 8141a4c1 8141adaf 8143e9e0 8155bb96 81582ee9 81597224 8159ba56 8181fe43 81820461 81a7f0c5 81aa726e 81ac0d7d 81b29bb0 81b3bf30 81c50ac1 81c82cb4 81c86680 81d8cb48 81ea85cb 82065851 821cadbb 8221b989 822342d6 824a91db 82586c41 825fa5d3 827579be 8280d896 82824c66 82834743 828500cd 82893d8c 8298cd70 829b2ac7 829d2450 829f76c3 82a49afd 82ad4f48 82ae62e6 82c8532f 82ccaed7 82db4d21 82ee3ccb 82fa2305 82fd2024 82fee415 83055fc2 8306ad20 8306aff7 830e25d7 830fdfca 8311894c 831604f6 8323f7e3 8326dad6 8328f7f7 832e5691 8330d1e4 8334f158 833fa3a5 835cac6c 835fa45c 836a714e 837d5093 837e8542 838746a3 83982322 839b859c 83b66a01 83bcd0b2 83bf4ae3 83c913ff 83cc013b 83ccf2a7 83d43f0b 83d668d5 83d72613 83e72e84 83e9088f 83ed298b 83f33db5 83f34966 83fb3fe7 83fd29a4 83fe67e0 84049307 8406dc3b 840d69e9 8414ad59 841f3012 84232890 84293de2 842bf5fd 84329d7c 846baa8c 8476ebb5 84774549 847bb494 8485249f 8487fb3e 848ef6b5 84aa56a8 84af5589 84b3366e 84b68995 84b9d409 84bb2931 84cffbf8 84d88498 84e84647 84ede155 84efdb09 84f5dd0e 84f9408a 84f9fa2d 84fcba7e 8509fd99 8516d6ac 8517bc09 85202112 8527af8a 852f3c5c 852f7a90 8533dd30 8534f585 8540381b 854fa1da 856a51d9 856f7ffe 858c22e4 858f1eef 85938ee3 859731f5 85a0a654 85ad04bf 85bf0da4 85c5da9d 85c784e1 85c7d7d4 85da2667 85e432dc 85e7dbdf 85ec26b1 86039ab6 8605f62b 8606b6bd 86091a60 86097548 860c7789 86264f14 8628c6e4 86291669 862e99bb 86374cbd 863bb289 863ff026 864eb554 865396fe 8657d721 86687c47 866c56e6 868cf8f7 869275b0 8695ef0b 86a1c293 86ae6c7a 86b46909 86b47460 86bb75c0 86e97a09 86efb3d7 86f5aa63 86f5bb00 86f7934f 86fc8829 8700338b 8704f939 8721f515 87250c5b 8726b561 872cc94a 8738e4b1 8744275c 875adbe9 8762bdb1 8765d414 876b0da2 87757b02 877c83f6 8781f390 878b154c 87a3b019 87aabc28 87ba6de6 87c22eb3 87c5a111 87cc8e33 87d07a6d 87ea13fd 87ec701f 88071b16 880d8ac8 8822864d 8827a815 882b8dd7 882d7fa6 883b6e02 88446d95 8850743e 88523313 885445e2 8858bd6f 8876129e 88844833 88a8642f 88abac7e 88ba51a1 88ba8047 88bbdc57 88c68efa 88cb99e9 88ce390d 88cecc03 88d0a8cf 88da3fe0 88daf069 88e13291 88f38295 88fab7dc 89080d53 890f605f 891ae36b 891cb3d2 891d4e55 8924ccf7 8930e110 893138c7 8935ba0f 894253cf 8952b0d0 895ba783 895fba5f 896aa3d4 896b7cfc 896c9691 898eed74 899070e3 8991865a 89930468 8995754f 8997e379 89a4b89e 89a6c44a 89bd4884 89c0dcec 89d20b79 89e15aee 89e1f3a7 89e6247d 89e88620 89eb83d2 89eec167 8a047482 8a114d3e 8a1a8239 8a20bdec 8a2847fc 8a287b42 8a30b2a3 8a3c6450 8a3db20a 8a532584 8a5532cb 8a59b505 8a608296 8a65133c 8a6694e9 8a726958 8a7c170b 8a7e3b65 8a858fce 8a85c5a9 8a863443 8a8bf3c2 8aa76843 8aa955dc 8aa95a08 8ae48fda 8aee1f7a 8aefca76 8af0a60c 8b02bfec 8b037e1d 8b097ccc 8b34270c 8b3c7acd 8b3fe0d6 8b4309d8 8b4336b8 8b471cd5 8b615c0f 8b652e69 8b68d1a5 8b6d07ed 8b7902c3 8b7b7f5e 8b914cb4 8ba9de25 8bb4b1ea 8bb958b7 8bbd40c8 8bc2cd53 8bd72b91 8bd87e10 8be1be8d 8be5ffe9 8bed7d95 8bf9e1db 8c0df95c 8c16f614 8c1cd712 8c21037e 8c2283cc 8c243ab4 8c24f489 8c37ff21 8c3bdae8 8c3bf174 8c450bdc 8c462927 8c50de52 8c5cb95d 8c5f5c6c 8c60aac3 8c60cbd6 8c628254 8c64bb6c 8c711f84 8c76df19 8c7f2442 8c861133 8c8a2438 8c8cd815 8c941297 8c9b2194 8ca13e2a 8caa0516 8cabff9b 8cb624f7 8cb7524d 8cc5aa9e 8cc7364a 8ccada55 8cd09107 8cd2ce90 8cdbff6e 8cde70da 8ce2a4a2 8ce5d9d5 8d013903 8d041119 8d24cb41 8d47cece 8d4aa9e1 8d4e8445 8d591e77 8d6896de 8d7c4b00 8d7ef506 8d81aab1 8d994d06 8d9f4ce2 8da0f310 8dcb490c 8de43670 8de89ee7 8de9ab4b 8e02170a 8e2a1e0c 8e425ae9 8e4e8bf4 8e52ca3b 8e619a78 8e6ce697 8e6d7946 8e7f2dcb 8e831cf5 8e88aead 8e8b8e23 8e95863c 8e9caeff 8ea0377f 8ea96d5a 8eaadf2d 8ebec8a7 8ec166f1 8ec59bbe 8ec601f5 8ec935f4 8ecb738c 8edfed1d 8ee60ed9 8ee7bfa4 8eee7581 8f12f871 8f17f0f4 8f3a116d 8f3bf472 8f436961 8f5f9183 8f6334dd 8f63a91a 8f69c494 8f786179 8f798b8b 8f7ac84a 8f7f1413 8f882d1e 8fabb8aa 8fbb5be4 8fdd765d 8fe4800a 8ffc84e0 8ffd5a91 90007ee8 90013666 904d7f90 904e1c49 9052aab7 90656d86 906dc267 90779fdc 907a2dc8 90886d12 908a87d5 90972096 90ab508b 90bd904d 90be7687 90cb7295 90d72622 90eb4b1d 90f83dd2 910d8000 912f83b8 912fc923 9132ecb8 913b3409 913da8cf 9142cec7 91466ff3 914b2362 914c292f 914d360c 9156046c 915b1975 916cc126 917bf3e9 91802577 918f6f05 919fc908 91a26430 91a96925 91c4337a 91f91be2 91fd08cc 9204eb34 92067a15 9208df63 9209d067 920df765 920f048b 9211cba1 921a64be 92244c19 9230dc2d 9239c66d 923fc8c6 925c62e4 92939581 92953652 92ac84c9 92ad7d44 92b57807 92cfc988 92d7fe4c 92dfee8a 92fbc997 92fdb535 9309a42d 930fa665 9332d5ab 9337f12c 93426bd7 93449ad7 9364c5b7 93676971 93720c2a 9388bcbc 93990044 93ac5709 93b83eaf 93babf97 93bcacee 93cb9c2f 93d18d9d 93e83fbb 93ee0634 94153718 94260c8c 942a67fb 942d3c5e 94450666 944af1d4 944b368c 944ebe47 9455f9f8 94644c1c 94683fcd 9469880b 94735116 94761567 94814d11 9482e9e5 94b692b6 94beb281 94cc098b 94d52c26 94e08d73 94e588e1 94e9651c 94eb9cc2 94f8ae9d 950d607e 951109e6 95135275 951a192f 951fc0c5 95369d6b 954245c2 954c4708 954e7b21 95543404 955f061b 95786cb9 9585551b 95930041 95a24e65 95b9db11 95c19063 95ca02b2 95e49332 95ea33f2 95ed16a8 95fb3df1 95ff6935 960eb74d 96222564 9625faa2 96306977 9631c45c 96340068 9635dc8a 963e4c33 9646def1 964fba24 9652d9c3 965a1e8e 966aefc4 966c5e90 966d90e2 96787d30 96800d71 9687b82c 968e5986 96961a4a 9697c0cb 96a91a39 96b3d295 96b6031d 96c9a739 96d926a7 96e9f87d 96f148ce 970b1ee9 97176505 9722a3b3 97430d3a 9746ac2c 9754a4ca 975cf975 9768b932 976c2e8b 976ce45c 9774bb53 977a5257 97a6ab3e 97a97de4 97c2137b 97d376a2 97d8180e 97db99c7 97e43eb3 97e5bbf9 97e9f881 97ef9495 97f9326e 97fa8c9b 98016cb8 9801f555 98029588 98098f3c 981b85d6 981fe70e 982145a1 9822e761 9827f58e 982db6cb 982f9f46 9842ef91 98484f56 9848c3ee 9849e801 984a888f 986cb8b6 9889d88d 989f6d29 98af7c62 98b9fafe 98bc2ac1 98bca265 98d2af30 98edf968 99021e5a 99379f6b 993cbc9a 993fd2e9 996f3069 99747f16 997e89d0 9987fae5 999ad922 999d4e11 99a6e597 99aa93d4 99aca0bf 99bc55a2 99bc69c8 99d5bd2b 99da16da 99de4092 99e1c365 99e3747c 99fa1371 99fe3334 9a0286ee 9a10c035 9a15351b 9a1ded33 9a36acf6 9a39668a 9a3eea57 9a571f97 9a5946e6 9a60ea02 9a63d785 9a6c44cb 9a974b94 9a985819 9aa60b06 9ab18317 9ab4c970 9ad03e15 9ae910bb 9aee5613 9af909e3 9aff9180 9b008e3b 9b08624f 9b0b971a 9b145eaf 9b3af610 9b61dd00 9b8a8ea4 9ba39596 9ba5452d 9ba5a3bf 9ba72f89 9bbd9d30 9bc1b19a 9bc4b9da 9bcc79a2 9bd9aed2 9bd9df17 9be60376 9bf166d4 9bfe7a2f 9c0bf234 9c13a298 9c18833a 9c1a91e8 9c1d5ffe 9c271ad9 9c2a6467 9c31f987 9c3aaab5 9c3c5b1c 9c411b5a 9c470738 9c60951c 9c69bf62 9c6c0d65 9c7cbff9 9c826cc5 9c9194ab 9c94d184 9c9c439c 9ca9bcdf 9cda61df 9cf5a01e 9d016d77 9d0b617f 9d12b4b2 9d2d4e43 9d36070b 9d36b979 9d4ec49e 9d5d8abf 9da05b94 9db1ade2 9dbadef9 9ddc15bc 9ddc964d 9de46ed3 9de64e74 9deb4f75 9debbc00 9def4b77 9df4d29d 9e1569b6 9e195ce6 9e1f55d4 9e21aa6b 9e34fddc 9e55d0c4 9e5927ac 9e5fe4a5 9e6f45fd 9e7e4e8a 9e7ed6f1 9e7fb87f 9e8e1629 9e97f9cf 9e9b3d77 9ea11ce7 9ea178ed 9eacf342 9eb1e12c 9ec9a9db 9ed03b99 9edf4a8f 9eebeab4 9ef74541 9f0ede9d 9f2615d9 9f2dd7c9 9f3b5225 9f42db64 9f56fbce 9f67326a 9f68ac11 9f84d1f9 9f8e1c95 9fa374c0 9fa51e52 9fa7c7da 9fa9655e 9faa4d6a 9fb2b35b 9fb59c02 9fd17df3 9fdae881 9fe87d54 9fedd025 9ff4e90e 9ffa2063 9ffc7dd0 a00b23f1 a00d9897 a00e6780 a01e44aa a022b143 a026bdba a0331570 a0341c5a a049dfd7 a0551eb3 a05ec556 a06c431f a0700868 a07624ef a0788f38 a07f6ef3 a0a56731 a0a6822a a0a7d0f9 a0bb88ca a0c0914d a0ceabfd a0d07d09 a0ec1449 a0f7013a a0f7c2fd a0fa6db6 a0fa78e9 a1011791 a109103f a1096972 a111d20a a1183e50 a11b2e83 a11c1e3b a125ce09 a12d3a57 a138a322 a139ba27 a1409f6d a14200c4 a1559fd8 a16deba0 a183422a a1889026 a18b0705 a1945ab7 a196e49e a1a54128 a1ac9cc6 a1d03147 a1e16799 a1e3b706 a1f31a7c a1f9c557 a200379c a217a7f3 a21f535f a2215aa3 a22859e8 a229cb86 a23aebe6 a2406b0e a240ddbe a25324dc a272c570 a276125a a2890667 a289cda4 a2960baa a2ac9903 a2b25b86 a2b4cdf4 a2b4d87e a2b6c987 a2bbcb29 a2cf7ed5 a2d08c6b a2e1abdb a2e6a319 a2eafa9d a2f4cbc8 a2f5ac40 a2f9875f a2f98dd1 a3067c5c a31047d6 a327843c a3294038 a33c3c8d a33df795 a357fea4 a3616c4d a36ed424 a37f9008 a387f73b a3a50515 a3a8e054 a3ac70ec a3bd8ebe a3bff74b a3c023f5 a3c6b82e a3cdb061 a3d30356 a3d5f135 a3e4e368 a3f0f51a a3f130b4 a3fccf07 a4049adc a40710b1 a4079051 a40ae7f9 a41b000d a41e6e61 a42b5b9f a42c443d a4314bd2 a4495e22 a476086e a4772ce8 a480f03e a48978c0 a49655fb a49718a5 a4a65202 a4a680c3 a4a79c37 a4a803f2 a4ad0de1 a4bc0dda a4d50937 a4ffff05 a5006a39 a50361e1 a50929ae a54472fa a5477dd5 a548f39b a5633097 a568d116 a586887b a5880014 a5886cd4 a5a964ef a5a9b40e a5aa896c a5ad7463 a5ae5092 a5c03f15 a5c2b8f6 a5c3e698 a5df9a32 a5e1e1c1 a5ea8c16 a5ff40c4 a60600bd a631378b a63604fd a63a5c95 a6406094 a644df0b a65766c0 a6581182 a65a5f02 a66c811c a66dc869 a676f92f a68bfdac a691243f a691d542 a6986b7d a69a29fb a69a3d2c a69cd167 a6a680bc a6aaa3cd a6b18505 a6b30b3e a6b630e2 a6c6016d a6c904d6 a6d7273c a6e8f48c a6f19eb2 a7070e9d a7113ffe a714e905 a71f43cc a7234f0d a724101e a751f119 a760f32f a765aa3f a768e444 a769dfce a76b1464 a76cfb59 a76e2971 a76fd015 a7782a2e a77d07af a77d5ce0 a7890615 a7aac4ff a7ace0bb a7c2f221 a7c6abf3 a7c7dc54 a7c9a25e a7c9e70c a7e7dffd a7f6c1fc a7f74b2f a80280f8 a8029a0b a80fa5cf a80fd091 a81c8d9e a81d2eb5 a81f330b a8278d4f a8325f34 a832ebeb a841547b a84239a2 a843ff94 a845f3b4 a85b582d a86ea3af a87448f7 a89044aa a892fb35 a894441e a8be73bd a8c42c5d a8da4434 a8daab32 a8e3dc39 a8ec3eb7 a8ee52d5 a925dca7 a9269e4c a92c84c1 a9455d11 a951e4a0 a978da6f a984db07 a9910a0a a9a146ea a9a5b669 a9ab7d30 a9b5d772 a9bf2906 a9c21285 a9c38817 a9d179c0 a9f268d0 aa028d16 aa067ad2 aa0bc57a aa11ebc4 aa1b3f41 aa1c15b0 aa1d0b7a aa3946cc aa41baa4 aa49e40b aa4d701a aa576de9 aa6358fe aa6aa587 aa716e4c aa77f838 aa97fb17 aaa88d55 aaac452e aab41f0b aabda188 aadfacf6 aae33d60 aaed583d aaef215d aaf151db aaf3ffc2 ab0dbf13 ab1a365f ab20aab2 ab213ebe ab39364c ab3a0fe0 ab411623 ab57edf6 ab597fa4 ab6052cd ab61c025 ab628c8c ab8273b4 ab8be9a5 ab9adb8e aba3daaa aba8249d abab814b abaed2ea abb38a52 abb588c1 abb9e2e7 abd49614 abd8b5bd abdd2dbb abf0ccde ac098aa0 ac0f6aa2 ac2445ee ac279abe ac47c0ba ac4c74c3 ac601910 ac6071be ac73b99a ac813e2d ac940fad aca2122a acb4f047 acb8130e acba469b accb06db accbc8a5 ace356d9 acee3473 acf7b803 ad082298 ad0a834b ad0bcd38 ad262cb8 ad34b73e ad36cdf3 ad409d5e ad5700db ad68199c ad7a7f64 adaa3f53 adacab36 adb2e9f5 adb70d0b adccf0a4 adcda1f0 add5552e add93111 adde2735 ade21002 adea305c adea5576 adeb5964 adfe51ee ae037f70 ae0c4161 ae10c07d ae15bab8 ae1d4d21 ae235781 ae258c3e ae331da5 ae35f5ed ae409ef1 ae4883d4 ae53f55a ae544c1a ae5ec7f6 ae618a53 ae629bdf ae726b96 ae8dcc6b ae9bf4b7 aea1ff66 aec10f40 aec966aa aededf6d aee9c3f0 aef2d4b2 aef86f05 af04b761 af3774f9 af3c10f0 af413f08 af4c2989 af5352e1 af5a51ca af5ae4e9 af692402 af6a568a af76ff95 af77613b af844507 af96e2b2 afa391b8 afada7cf afbc9e9f aff3b981 aff6f1cd b00037c9 b01317cc b016d402 b0208651 b021187b b02506b4 b02cc35b b02e4ec7 b04375dc b04b3ce1 b04c9821 b061ffa3 b079ef63 b07da751 b07e0a2e b093f9fd b0b18582 b0b62edf b0c1b4d8 b0cc52bd b0d5b3d5 b0dba736 b0de6d10 b0e0070b b0e51a0f b0e7a4b6 b0ea4d12 b0efe17d b0f4905d b0f5d718 b101f429 b104f132 b112d5d8 b120cb5e b12d5e95 b13942fa b13dbde3 b141ac5a b15e65fd b16f1647 b17c5e0e b187a966 b18c9846 b1942c63 b19561c7 b195728f b1a867a3 b1aa12b6 b1aed78c b1b68c63 b1c2e96f b1d9e6ce b1dd2116 b1e6079c b1f0d0e3 b1f6e350 b1f737a2 b2027f1d b2149c18 b214c1a8 b219c41d b21d1e66 b21e5e7b b2269554 b2356fec b2403950 b248845c b24c753d b250841c b25800ea b28df88b b296e81d b2a75c00 b2ab6e01 b2bc1a91 b2c51bea b2cda100 b2d0cb62 b2d19fed b2dbacd4 b2dc1bb4 b2defb82 b2e756a5 b2fc90ea b2ff6179 b30d1b7e b30d2ce3 b3176618 b3182f99 b3187357 b31d6da6 b334dc84 b33c70e3 b3437728 b34686b6 b3476c93 b3481601 b34e2c89 b368b3cf b36e3e7d b36f1976 b393a818 b397d8c9 b3a53e71 b3acadca b3b71236 b3c6c21e b3cd72d5 b3cdd981 b3ce5bdf b3cee0ba b3d47b57 b3df0667 b3e1908d b3f80bc3 b40d45ba b421d645 b4231ce3 b42af1f2 b439b2ae b439efc2 b43d4938 b441a686 b4440952 b45a9a38 b46110a8 b463d28e b466f18f b46abcba b473ac37 b474e9d5 b47518af b482241c b492ca20 b4a1461c b4ab87c8 b4b234e2 b4b7fb91 b4c37749 b4ca9689 b4d1ce3e b4d26703 b4d4fb54 b4d62ebc b4fff5b3 b5044d5a b5097f04 b50b4888 b50d1d0d b518b6fa b5430d53 b5672dd9 b56fe01f b579a2f1 b57a2b58 b58231e7 b5823e4c b58ca3e4 b5973f98 b598ce61 b5aecb0f b5b4cddc b5ba671d b5d1c0ab b5d4f326 b6032a11 b603e1fc b60d1852 b60f76f4 b6140ee5 b615af81 b621dda1 b6285de0 b6298d27 b63266ce b636446c b639481d b63d4c53 b64173cd b6423cc1 b643424f b64786fb b6514d45 b66138d6 b66954d5 b671aa35 b67a5fa6 b67c356e b67f8625 b6a13668 b6b0a560 b6b561a5 b6bb5276 b6c1713b b6c7c15d b6cdaa49 b6d94026 b6dca315 b6e779cf b713fc58 b717fdc9 b719702c b749f8df b7554a12 b774ac48 b77b4523 b782eb01 b78c6f46 b7acb664 b7b01710 b7be61d8 b7cb78be b7de937f b7ebeb12 b7f1d6f0 b7f75e89 b7fa035d b802b5d8 b809d4bb b810e65c b81be8dc b81f2d83 b82e3ca9 b8332e9d b835cc20 b83df0f0 b842f1ee b844cd3c b84c80c7 b84df02e b853a85e b8704f85 b8835354 b8840ef2 b890ce49 b8a8a6bc b8c5e221 b8d15bee b8da7830 b8e46a2a b8ef7677 b8fb46d3 b8fb68d2 b8fbcf51 b9017a3f b908abf3 b913dfdc b91826f7 b9229b2e b92c7235 b9361049 b93b1229 b94aa9de b954677b b96a36bf b96e82e8 b97365c0 b979b268 b9886317 b9992a43 b999e744 b99b41f6 b9c0986a b9c348e3 b9c74529 b9d0c6cc b9e24d6a ba0635dc ba087f5b ba0d721c ba563acd ba577e08 ba5bc129 ba5e979f ba68a77a ba7646be ba85bdc4 ba905f7e ba999ddc baa6afe4 baba9909 babdafab babdb30e babf5e48 bac2b257 bae68759 baf0458f baf65548 bb2b65bf bb33dab3 bb33f79c bb3cf46d bb43db52 bb571558 bb581479 bb5d210f bb65f302 bb69ab6e bb7145f8 bb71aca1 bb787a6d bb8453e3 bb86e3c2 bba22fee bba9499e bbc866c1 bbd23c8c bbd34039 bbdb53b6 bbe0c74f bbfe01bd bbff1cb4 bc02a5b7 bc0e132a bc118bfd bc1cf546 bc1f73e6 bc209456 bc28c90c bc32a2e7 bc3603ee bc3782bd bc439774 bc43cb99 bc470550 bc6c649f bc7cb8e3 bc7cbbac bc84fa5a bc95db2f bc99a9ac bc9e1c8c bc9e5c54 bcadc830 bcb17fe8 bcc8fd8c bccc4b9b bcd4a9ab bcdb2096 bce1a252 bce78164 bcf11f55 bd057c78 bd0aeeb0 bd0d95ab bd147fd0 bd22a17a bd2788b5 bd3392f4 bd34be39 bd3c1861 bd3d924e bd43da93 bd53ad9a bd5fde36 bd68e90e bd6f750e bd76223f bd89d9f7 bd9d848a bdafa728 bdc10bb1 bdc4bbd2 bdc4ca7a bdc5e554 bdd14e54 bde5e407 bde981d3 bdec39c4 bdeec201 bdef5e9d bdf28679 bdf29544 bdf83b16 bdf9b683 bdfe6f12 bdfece4a bdffcd23 be048059 be08e53d be17f725 be183ccb be21cce0 be27245b be49364d be5fefa9 be70c80b be7e27cb be898910 be9416f0 be967532 be97fcf3 be9a4b8a beb5789d bed1f5aa bede5f00 bede8978 bee38ac3 bee7dca9 bef086ed bef43c50 bf0dd7c1 bf1cef4e bf47be39 bf4c54d6 bf4cb1b9 bf5b5f97 bf5d25ba bf77e3cc bf94d0cb bf953ac1 bf962536 bfa3cc74 bfa3eb24 bfa4208a bfb7433d bfb7f8c5 bfc5a502 bfced659 bfd34f0a bfe08332 bfe335ac bfe64336 bff14938 bff5a996 bff74e2a bfff4e9b c00db6d3 c014a083 c0203a23 c02483ab c035fdd4 c0555ca9 c055fec3 c0587cc3 c06688ff c068386d c06b8943 c0721032 c07c4af4 c08447fb c08c6c67 c0a1f14c c0a94606 c0a9ed08 c0d83332 c0d8d8f0 c0dc0142 c0ddfa36 c0df5256 c0e06b0c c0fa8b09 c0fc3fd0 c122def9 c130fb6b c13364f8 c135ff31 c142344e c142aaf8 c14bf5cd c14e2c10 c1615bf8 c162d360 c169703e c170f142 c17e97c3 c1823aae c183f03a c188d02d c192a066 c1a14710 c1a5a2aa c1a98a77 c1ba32d6 c1bf5c09 c1c7702d c1d24fbb c1dfb1ed c1e0f5fc c1f2f31c c2043f67 c20e9a11 c210e965 c2248fa9 c22a03de c22ffb13 c231cf62 c238b05c c24348ca c25374aa c2597640 c263ef64 c264d03e c271888b c27afe02 c28a9a06 c28e1479 c29df8f9 c2ab394b c2b2334c c2b80ded c2bdf235 c2bf9fc7 c2d3c66b c2e5ec4f c2eea6e1 c2f8f995 c2f9c30a c2fbfdb2 c301f8bf c30bbeba c3285e88 c32d9c06 c33e73ae c3420f22 c3432328 c34a5ed0 c350c2a2 c35386a7 c35536d2 c3584bff c35e243b c363fb59 c3686e57 c369b7c7 c377f160 c37e8221 c39e0f8a c39f0b93 c3b23791 c3b82ed7 c3b887f9 c3c7cfde c3d7e164 c3f28e5a c3f6bf87 c3fbb3e6 c403280f c40ff0cf c4103791 c411e807 c412cf7b c4154762 c41a7012 c41f9e2a c4240d6b c4245f7c c42863d1 c429df10 c42eea79 c4393cf6 c43c9ef5 c441f0e2 c4504174 c455f413 c4582387 c45bae42 c462e2c3 c46b6821 c46b9c3d c47c5014 c4879b16 c495eca3 c49ad0ff c49cfee8 c4a57a44 c4adda38 c4b55f5c c4cf5f56 c4d4703e c4ef26ea c4f1857d c5013c03 c509407e c5104bbb c5157dcd c516bbbf c51851b7 c51ba4aa c51bd902 c522cd0c c5250ab7 c52bb172 c52ceec2 c535b87f c5426f81 c542c3d0 c54372fa c54cd5f5 c55334fe c5540c3f c5604919 c5652db2 c5653637 c56f4187 c571449f c57b4018 c57d0e92 c5823a49 c587ba54 c5946431 c59c9abe c5a1d1cb c5a9f972 c5ace01a c5bb0e41 c5bd521e c5d6145f c5df7fec c5e4fb5e c5f2e4ba c60344da c603f25d c607c3a3 c60cf8a5 c60e269e c610c986 c6134cd6 c615d5a8 c62142c0 c63cf784 c643258a c6469f13 c646be07 c647355a c649f46f c665733c c6705660 c675ff14 c683e5f2 c6aec899 c6b4bd41 c6b72bcd c6c155e5 c6cbfe35 c6cdfb69 c6d6cdc0 c6e28fe6 c7050bc6 c706d8c1 c711db47 c713264b c7164947 c7168ee7 c71ad07d c7463d6d c74676dd c74fe589 c750f28d c75a7f44 c76febab c7786a28 c7812e94 c7817cf6 c7876695 c7942a86 c796cb33 c7989ffe c7a5c097 c7ac24a4 c7beb2a2 c7c463af c7cf2a52 c7efd841 c7f943c3 c802cb68 c80c537e c810ce53 c8126f53 c82e2d9b c8471a3c c84b19ae c84cc902 c8576d31 c8600a1f c86057bb c866c821 c86f1352 c87bc2ff c87fb469 c8812d0d c889f474 c8a993c6 c8ac139e c8b4a645 c8c48d29 c8dfec26 c8ecbfbc c8fa0068 c8fbdcc9 c9062fa7 c90ce920 c9164710 c91c7e60 c92b4ce3 c940c8c0 c9454cab c9584118 c9592275 c95fb1d8 c96400f8 c96afe89 c96b97c6 c96c25eb c974ca47 c97a3c41 c9881e1c c9b24083 c9ba2b6b ca04ad6d ca1616d3 ca1ba3fe ca1cbc30 ca30657a ca3f8068 ca4136c5 ca450674 ca46c03d ca48cc9f ca4e40b3 ca50079a ca50ef65 ca5a904b ca606910 ca6c2bba ca6e0cfb ca7a4d4b ca7e5f6c ca80c5f0 caaa11b0 caaf2571 caaf5ae6 cab3c4ab cab4c008 cad26b33 cad366c3 cadf69b5 cae3f9ec cae48384 caef0c82 caf2308e cafec03c cb02d67e cb13b0a2 cb1469ef cb18e24c cb198488 cb3865c6 cb3aa5f2 cb5cd892 cb5e5a9f cb6879bc cb6ce01c cb714271 cb75a95b cb75ecb6 cb764af5 cb76ec4c cb7753b8 cb810d34 cb9143d2 cba63acf cba91eaa cba985e8 cbb6f2b8 cbb76a98 cbbc93f8 cbbe360f cbc077ff cbc65b8d cbccde36 cbcfbaae cbd5aeaf cbe65f19 cbee04ce cc0ee465 cc1385ed cc2f2c29 cc2fe384 cc30b566 cc45dfce cc60043d cc63aac9 cc7fd9a9 cc810d25 cc85f365 cc8603d2 cc9c383b cca39586 cca65a3b ccb12f26 ccb6cec2 ccb919ab ccc01f49 ccc12a4c ccc35dc9 ccc77605 ccd1fc18 ccd69d69 ccf56919 ccf7e31e ccfb561c ccff7c21 ccffe9f4 cd0ead0f cd10a2fe cd15693f cd2260ba cd3a1a88 cd4136b8 cd465e30 cd515f86 cd53080c cd533a7d cd58ab65 cd598b24 cd5c3bc6 cd6a8525 cd6c0c00 cd78d747 cd88360a cd8839eb cd8d4529 cd90b7be cd9b5139 cda73a36 cdaf4341 cdb1e1e4 cdb52c48 cdb62d5d cdb6b4f9 cdbc383d cdcb4841 cdd165f4 cddee247 cdfa6c90 ce005812 ce052b52 ce228276 ce22ebd5 ce2bfbff ce2ed73d ce32146e ce4b3f20 ce7c27c9 ce93b89c ce94bbf5 ce9bca5f cea628b4 ceaa68f1 ceb1c5ad ceb2ace9 cebcd3bd cebe4c42 ceca026e cece44ae cececdee ced1a335 cef76d81 cefd3a2f ceff03ba cf101984 cf1020de cf119589 cf1eaaa8 cf396454 cf396936 cf3ce2bd cf43e499 cf46a553 cf4ad851 cf596383 cf5ae3b6 cf5bc80a cf627e42 cf72d957 cf85a730 cf972cce cfa632b2 cfc381cb cfcd3938 cfd98e81 cfdb6050 cfe126ff cfeba892 cff0ae65 cff81b01 d0004137 d011f9f0 d02036f7 d02bdbb5 d02c26fc d0351760 d0378a9f d056e93f d068f78b d06d1273 d074e540 d08bd384 d090af61 d093b0aa d0988b8f d0a18c41 d0ab4b8b d0ab589b d0acb6dc d0d1a6f0 d0dd70c6 d13a7ad0 d14b83cb d151da32 d1553b55 d155c747 d1645ad7 d1655d61 d16b356b d175ab6c d177e6f5 d179f583 d1823ea8 d184cd7e d18502f9 d1887afe d19d6704 d19dca45 d1ad9192 d1adcfd5 d1c10c51 d1e63ee6 d1ed026b d1f1528d d1f70a99 d1faafd1 d1fec00d d203646c d2203aa1 d26160da d26c2ceb d26ead7d d283376a d283d6ce d2878c30 d28eb081 d2929784 d2966a0d d29b8737 d2a2003e d2a8cd50 d2c5184e d2dd352e d2f77b74 d30b5dba d31fb763 d32d21f6 d337e1a6 d3427127 d345b89c d3499efc d35cc809 d3669277 d37796b1 d37eadf4 d39ce8eb d3a2808c d3a2cd08 d3a33304 d3a78989 d3d11e80 d3d6ac47 d3d791c8 d3e5b603 d3e66c53 d3f6de17 d3fe3260 d40470ea d413882b d416fb63 d417d413 d419d7cc d41d2d4f d41ea900 d41ff578 d427ea3a d42ccbb3 d44576d3 d4560674 d460dcc7 d464ef92 d46f6a28 d476f6fc d47ceb46 d4822851 d48994c9 d48f1306 d4918c1f d4bdc56c d4beef2e d4cd46ad d4ce553b d4dba89a d4e650dc d4edb997 d4f9c1c5 d4fe65fd d5049a28 d506c229 d51b6656 d521aa90 d5231ce9 d52606f4 d52cc8b9 d533d2ef d543d20c d5445789 d544ec59 d5492686 d55365a6 d560bfec d5629040 d56e72bf d57f36b4 d580d83b d583255a d5849492 d58dab14 d5900f3e d5964584 d5977cbe d5a023da d5a03ed2 d5ae3132 d5b565f3 d5c288c2 d5c31223 d5d21468 d5d5b897 d5d968eb d5dab363 d5e066fc d5e09092 d5e4ff3d d5eac505 d5f09f3d d5f5db59 d5fb204c d5fc54b2 d5fd9fd8 d5ffc5a7 d60179f9 d601a0f8 d601dbb9 d60988f7 d60c6e3f d61e0a34 d628bd25 d63596d6 d638726b d63c379f d65d5e84 d67238d2 d6771758 d682bc84 d6869e9f d687cf17 d68a4912 d6a2e186 d6b3a80d d6c5f465 d6cffb4a d6e181ca d6fa0c14 d6fa0d9a d6fbe386 d70236ec d7027170 d705dcc7 d718a5b6 d719455c d719b82c d72488e2 d72cbc3f d7342761 d742cc0d d7494ada d7549239 d775aee6 d77a0fc6 d77d0c89 d785dc41 d79fe015 d7a6f869 d7aadf93 d7adc5a2 d7afe590 d7b280b3 d7b4bdb6 d7c69ac4 d7d11c2b d7d3c96d d7e66ec9 d7ec9d2d d7f2f2cd d7f590da d7f8b9c8 d822d4ff d83aa2f7 d84a53a9 d85cd29a d88499c5 d8a8bd2e d8b05e02 d8bb352c d8bd736f d8c68e0c d8c700d1 d8c7900f d8ca5521 d8d06b8a d8ddea9a d8e48a27 d8eba42e d8ec77eb d8f728cd d9177be7 d91d582d d9204e0f d9229ba5 d9254bba d925a4bd d92920ce d939b3a7 d939d8ca d93eaeb9 d9489574 d95be82a d960bb2f d965ecdc d9665275 d975992f d97b4891 d98ca4c6 d98d0b16 d98f21bb d9a036ea d9a2bbd2 d9a823cc d9ab27d7 d9b2cee1 d9ba1051 d9ba858a d9bd2bdf d9c2eb8c d9cc8f8d d9ea091b d9eea089 d9f3bb4d d9f5ca23 d9fe7b6c da05cf92 da0cea05 da0f32c3 da131878 da1dbb51 da32c87b da342f10 da3cd14e da3ceb4c da40cf4a da412fa4 da511dd1 da55f065 da631e4a da63ce9c da67d2f2 da6e2138 da70ee31 da7fb4ea da87fc7c da8d1941 dab0a98e dab3a1a7 dabf85a0 dad709f1 dae0a1ea dae42f8e dae47e02 dae5d3bc dae65031 daf14f3c db0da18c db0f7846 db163ada db1f50a9 db2f3257 db31685a db3288de db3ff5fa db535799 db5b67e6 db7341ad db896e6b db8c971a dba05fcb dbb883b1 dbbba8fc dbc80453 dbc984a4 dbd262ec dbdc4cc6 dbe0adbb dbe19fd2 dbe3767a dbf68433 dc064cb7 dc13cabe dc17ed79 dc31f8ef dc35a5b8 dc3b21d0 dc56ce65 dc58ac99 dc782428 dc7b30ee dc82f0e3 dc8d0c2c dc9359ff dc9cfc46 dca0e34d dca37e6c dca7547a dcc9f9c7 dcd690e4 dcdc28b8 dcdf3091 dce9137e dce95013 dcf1fe97 dcf4d3b9 dd1fa2f9 dd4296e3 dd546999 dd67a91f dd6e6667 dd736ca5 dd74fc44 dd7a9b8b dd9cd5b6 dda6bcaa ddadb369 ddae5d13 ddc246dc ddd0c265 ddd3faa7 ddd4c622 dde2dcbb dde2f961 dde3d88e dde6ffbc ddf9d925 de028ddc de1d375f de34b3e7 de37776f de463df0 de5fd605 de604aeb de6ce6fb de702725 de8392ea de89a4a2 de98a481 de9cfff6 deaf7f47 deb421fd dee55b90 dee78f68 def2ee29 deff677f df001723 df028593 df102039 df136d28 df189c32 df1cb8f7 df28d46a df45d334 df483869 df5caf7f df6b9572 df73190d df802d26 df834eb5 df883731 df9037f9 df93a15c df943008 df954ae8 df9740b5 df991875 dfa60023 dfa84c8e dfb9fd85 dfc2b68e dfc54fc0 dfc793f2 dfcbdf30 dfd2aebc dfef121a dff11bb0 dff215e8 dff4828b e0084973 e0227151 e0302a4d e03dfe28 e041791d e043c792 e044fa06 e075f103 e07c4dc3 e08b5012 e091019b e0920d05 e09948d8 e09dc4ef e0a530e3 e0a90937 e0b8bbd4 e0cc39ec e0d30b45 e0e200c4 e0e3db91 e10e8ae1 e111d2a5 e1181bb2 e11e4d81 e1253eb3 e12f6ab0 e1340468 e1352a14 e1434999 e1499a23 e14f35b6 e15411e3 e160ebca e1654fe3 e16999c9 e1839704 e18dc53a e1984a10 e1a088fe e1ad67a3 e1ae3eca e1b16f37 e1b16fda e1b57bf3 e1c54c5f e1e51d38 e1e6e3ac e202bbfc e2086a61 e208db45 e2239160 e2254835 e2269da4 e2287385 e22cfd6f e2398254 e24ff26f e25bd16f e2686bab e26cfd72 e277766e e2794084 e2929a29 e292adab e2939c03 e293fdbb e29927f6 e2bdf8ee e2df70d4 e2e3c5db e2ec18a1 e2ed2a02 e2f14c70 e2f7e677 e310c03f e313695f e32c0d43 e32ee0e0 e32f2703 e332f4d0 e33b3f94 e34f09c9 e3568f3a e363384d e37b5c27 e392cc7b e3a1baf1 e3a2f5fd e3a545b2 e3a66eee e3b2471c e3b8b117 e3ba5978 e3bce517 e3cdfe2f e3da1c29 e3dfd52e e3e5091e e3fd0586 e3fe318e e407e2d1 e40fd7e5 e411862c e4169818 e41855f2 e41cbdbe e4200f8d e42326e5 e429d760 e4393342 e4396ee3 e4429b55 e46035df e462ff89 e463b3e3 e4699348 e46de4b9 e47720ef e48058aa e485232a e48886fd e48b7cd3 e48d247f e4924b9b e4931847 e4954958 e4964c44 e49d4231 e4a0b899 e4a3167d e4b89a67 e4c1f840 e4c31ce9 e4da056c e4e12487 e4f2f73a e4f4e45c e4f9f392 e5020a3e e522e976 e524f267 e52ba301 e531e5b4 e53770c5 e5405240 e5445ac1 e546355c e55e84f2 e56a1d42 e56d65a1 e576ab05 e57a180f e58400c3 e59868cc e5993d90 e59df1ae e5a6bf77 e5be762a e5ca1652 e5ccac36 e5cfb7c5 e5d250f5 e5d412e8 e5d5cad1 e5d6ed74 e60759e9 e6085142 e60bb8ba e60f5500 e6278202 e62eac91 e63776b3 e638adfc e6417c48 e64d8b0c e64f71e2 e65537fe e6583af0 e673a7ca e683afe2 e687f874 e68f394a e69c4c44 e69d934b e6a9b751 e6aec72f e6b08e5c e6b8e744 e6b9fffa e6bf91c3 e6e9cfaa e6f551ee e6fdb0c8 e710f0b8 e714c7b5 e73d3c4d e7424dfe e74a9121 e74e0b8f e75b49f5 e75cdb13 e761417d e762d839 e77f0be9 e78c2eaf e78e3a4c e78fe928 e793b0c2 e7983462 e7a3981f e7aa3e07 e7af3b02 e7b08007 e7b1b0d9 e7b6cc8f e7ba8e51 e7beb747 e7bfe567 e7c1dbad e7c23409 e7c88091 e7c98a4b e7de25fa e7debfa8 e7eaa645 e7ec4f8c e80a8370 e810265f e819bb9a e81e01ee e820214d e8257b01 e827bc73 e82f70a3 e8311664 e835b105 e83972b9 e84059bc e8445107 e855a62d e856de29 e85abe31 e862acf2 e870283e e880570b e880a5da e8979e7e e899c656 e89ec74c e8a5467a e8af97a2 e8b23e43 e8bdbecd e8cba75a e8d65e5d e8dc686a e8dd9040 e8df1c71 e8e62da5 e8ec19f1 e8ff99cd e8ffaf0d e900bb8b e907eead e916619a e9173ccd e92f246d e94fa2c5 e95286da e95e436d e962da8b e96c1a31 e973fe77 e977416b e993aaa2 e99a8d87 e99b4b8a e9a491e2 e9a9667f e9ab8589 e9b1da4d e9dcf6e2 e9e81bb0 e9e95d0e e9ea5763 e9fe297f ea00add8 ea02b4b9 ea0ccef7 ea12e3e0 ea178e7b ea1e11e9 ea23537b ea27a526 ea2a1773 ea5fb0ac ea71e1cc ea79f292 ea88c630 ea90e208 ea94dd65 ea956e2d eab13e38 eab48581 eab49019 eab4c2c4 eab591f7 eab9161f ead17edf ead7566b ead77098 eae949ae eaea9a67 eafaa33a eafabc30 eb060864 eb0eaab7 eb15b9db eb1aa9fc eb1e523c eb58799b eb59264a eb5beece eb66bda2 eb75c664 eb7e5f7d eb80e114 eb810c75 eb9278ee eb92ad2d eb9ad7c9 eb9ae390 eba311da eba927c6 ebaa963a ebb82715 ebb97403 ebc822a8 ebcb8ec7 ebef023e ec13991d ec18301d ec194564 ec197368 ec207e2c ec304066 ec33a67a ec34ae87 ec367b04 ec38d9a9 ec3aed3b ec3f6c3a ec654d70 ec66d793 ec66fb69 ec7f2fa5 ec92cf81 ec950bb5 ecb8223f ecbd6569 ecc557f8 ece1c1ac ece1cd67 ece41ed1 ecefe7a5 ecf9ce89 ed1339f9 ed17f47f ed1b4f33 ed21c4ee ed328749 ed494d4d ed5b9f63 ed5ff238 ed707c9e ed7715c8 ed8723ff eda66c6d eda98283 edae5e75 edbaf104 edd6a10a ede7e16e ee09a84f ee0a9873 ee1cdb67 ee2157a9 ee231922 ee25e3c0 ee277c61 ee3a07a9 ee49de49 ee51fd40 ee55cff6 ee579682 ee6c1ce0 ee71b15c ee7ff89a ee842022 ee861f61 eeaa4f70 eeafaa5b eebe3ef5 eec16447 eecf9950 eed0d2c8 eed87568 eee97f37 eef6aaf0 ef05080f ef094a10 ef0edc14 ef2f3ab6 ef380e95 ef4ab9cc ef55e159 ef65510c ef76b418 ef8016f1 ef8414c5 ef86835a ef941ff6 ef953ca4 ef980a14 efa47fd7 efa538ec efb154c7 efb711d7 efb80430 efbc2f93 efc98dc3 efd04c87 efd57bbf efec472b eff72b1a effc1286 f00083e3 f0061ffb f020f70a f025dabe f0392465 f03bbc07 f0554b93 f0693b12 f06e5c50 f07bc684 f086fbb8 f08b703a f0926ceb f0bc5cde f0e71501 f0e7e337 f0f82efe f1047ea9 f109730c f1179cc1 f12c92e8 f1332a83 f133712c f13ce147 f1425d76 f143ec94 f145112a f1485a43 f1487049 f1824860 f18dffc7 f196cd54 f19920a5 f1a16f72 f1a4db03 f1b8dcf7 f1ca21d1 f1e0d75d f1ef3a76 f1f5c5f3 f2004422 f20f2ec0 f210af61 f2189dd1 f22145e9 f222153d f23d6aa6 f23f94d8 f2675365 f26999fe f269f62c f286c9e3 f294c564 f2959c62 f2979bb6 f2a29d05 f2a616c4 f2ac7054 f2c41830 f2c91677 f2e8193b f3059c09 f30f827a f311e295 f333f921 f3423c8d f34d2ed2 f36a957a f36d6cec f371b9aa f37be07a f38334fd f3908bc7 f3938375 f39b1907 f3ab3d0d f3b3015e f3bdf37f f3c806a7 f3cd529e f3e5abcc f3f8f55e f40ed3c8 f4167884 f417739d f41b0b04 f4247274 f42ace16 f42e399f f4376800 f439bd68 f44c4ebd f44f163e f4592111 f45a19ec f469a9f5 f47f3f07 f4815044 f49c4ed0 f49f264f f4a27447 f4ac7a5e f4b6b758 f4c428d1 f4cd4457 f4dd262b f4e58d66 f4eb9404 f4f3674f f4f85444 f4fc07ac f5082604 f50b4adf f50d7898 f511f7f1 f515d76d f51cb563 f529b5f5 f543f6cb f54686c0 f546f9ea f54b0b76 f560ec1f f56cb87f f57cfbd4 f584fc07 f5853563 f58cf600 f5943e95 f59a1046 f5a47cf2 f5aa9421 f5ae4f4e f5b3b292 f5bafae9 f5be873c f5caa69a f5ce74f5 f5f361c9 f5f5a21a f600ee03 f6021061 f60cb634 f60f183e f6243b1c f6376455 f659928e f65facc3 f66aad5a f6722d4a f6732165 f675a5c7 f675e11a f67637e5 f67e97ec f6addb03 f6bad2e9 f6c63478 f6e0c58e f6f3f162 f6fcd898 f7055eac f71495ea f72cbb59 f730d9a5 f73fa6ca f753421a f753cc40 f765713d f7709b11 f774529f f7748c03 f785ce27 f78abf8c f78d2eed f795ee6f f79cde58 f7a66b0d f7a6e3bd f7ac55b1 f7b9a1c2 f7bb3b20 f7bf1fa1 f7dbde5c f7eca006 f7efa108 f81f4156 f820a719 f823c260 f824aee6 f8253704 f8277506 f828d56e f851e0db f85f69c1 f867c8b4 f86907c6 f8b785ae f8c524e9 f8c9f281 f8ceba9e f8d36fc8 f8d3d5e6 f8d551fa f8d702a8 f8d8eb7d f8d9449f f8e0bc23 f8e4acfb f8e7de10 f8eaec46 f8eda144 f9045af4 f90f3dbf f91f18fb f928d64b f933886d f9393ad4 f93ee4db f9570e49 f95a341c f961e93b f968b2b0 f9744790 f97a9ab7 f97b8200 f97d122e f98459eb f98bba94 f9979eb8 f9a416db f9ab1baa f9b03a58 f9b2debf f9b3c15e f9b997db f9dd769a f9dec141 f9e9cf94 fa116f0d fa1caefa fa1f9390 fa222730 fa2af447 fa3e8b9e fa55243f fa5a0e0d fa5dde83 fa64c4ae fa69f75c fa79c18b fa7f516b fa8de109 fa9a767f faa02e36 faa7aaa1 fab1acbc fab55b06 fac1e4bc fac24826 facb575b facd3182 face5b51 fadc6e60 faddbdfb faf3b3d5 faf5397d fafcbecc fb02425c fb0586c6 fb0e81fd fb30a1b8 fb3a4217 fb400deb fb54ce6f fb67dd6c fb67e97b fb7cca9f fb7e3c7f fb869540 fb896bfb fb8df0f0 fb8ea353 fb934f6c fbb8df69 fbba7de0 fbbb71c0 fbbc70f3 fbd9bb27 fbe0cab7 fbe512d7 fbe9659d fbece5d6 fbf518e8 fc10487f fc23b06d fc32a84e fc39e8ec fc432827 fc4ee3df fc516f2e fc6b6437 fc72f7cf fc7ad915 fc855019 fc8fe70b fc955e47 fc987448 fca6534a fcaa4827 fcaf2eab fcaf3a9d fcc13f62 fccf8275 fcd91ebf fcf369ea fcfc4c5f fcfca1af fd04c695 fd194fd7 fd1ce532 fd20163e fd250dbc fd2bd95d fd3696e0 fd4db0a2 fd5267ab fd563366 fd584302 fd5cf042 fd639af1 fd70c712 fd85f09a fd912551 fd9b3582 fda3f3d2 fdaadc9f fdbb0968 fdbcee01 fdc6bd45 fddfd86e fde0318b fde74043 fde851dd fde9c999 fdf560d5 fdf7266e fdff5e26 fe050756 fe059233 fe06aba2 fe0c5bd0 fe15b188 fe19184c fe210771 fe26c3d8 fe27b7c8 fe3f536a fe51e1cc fe53a3b1 fe597be5 fe63a1dd fe64af44 fe6b9145 fe6c54ea fe7880bb fe83a54c fe98d6f7 fea1c02f fead61cf feb64e0b fec3127c fec86f6f fed5ab88 feed53e9 feffdfd4 ff02d479 ff0c1285 ff14c24a ff1827cf ff219e65 ff2aa814 ff2b5b19 ff35ace0 ff5573ba ff5f252b ff73c84c ff79f913 ff882bbb ff90caff ff92c738 ff9863a2 ffad1bb2 ffb427e7 ffb49edd ffb5ba6e ffb62046 ffc35a02 ffca4dc7 ffd0db68 ffd3426f ffd367dd ffe40b14 ffe9703f fff9c387 fffd56bf'.split(' '))
function spokenPath(text){
 let hash=2166136261
 for(const ch of text.trim())hash=Math.imul(hash^ch.charCodeAt(0),16777619)
 return 'audio/say-'+(hash>>>0).toString(16).padStart(8,'0')+'.mp3'
}
function playExample(text){loopSpeak(text,1,learning.accent,spokenPath(text))}
function recordedVoice(text){
 if(!voiceIndex){
  voiceIndex=new Map()
  for(const w of deck)for(const field of ['en','example']){
   const value=w[field]?.trim()
   if(value)voiceIndex.set(value,w.photo!=null?'audio/pic-'+w.photo+'-'+field+'.mp3':spokenPath(value))
  }
  for(const c of clips)if(c.text)voiceIndex.set(c.text.trim(),c.path)
 }
 const path=spokenPath(text)
 return voiceIndex.get(text.trim())||(listeningTracks.has(path.slice(10,-4))?path:undefined)
}
function loopSpeak(text,rate=1,accent=learning.accent,src=recordedVoice(text),done){
 stopPlayback()
 const badge=document.createElement('div')
 badge.setAttribute('role','status')
 badge.style.cssText='position:fixed;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#183e39;color:white;border-radius:12px;padding:10px 16px;max-width:90vw;width:max-content;z-index:99999;pointer-events:none;font-size:15px'
 ;(document.querySelector('dialog[open]')||document.body).append(badge)
 const session=lingoPlaybackSession={badge}
 const current=()=>lingoPlaybackSession===session
 const status=(msg,ms)=>{
  if(!current())return
  clearTimeout(session.timeout)
  badge.textContent=msg
  if(ms)session.timeout=setTimeout(()=>{if(current())clearVoiceState()},ms)
 }
 const speed=rate*(learning.speed||1),uk=accent&&accent!=='en-US'
 let left=done?1:learning.repeat||1
 const again=play=>{if(current()){if(--left>0)play();else {status(badge.textContent,900);done?.()}}}
 const failed=()=>{status('Không phát được âm thanh. Kiểm tra mạng và giọng tiếng Anh của thiết bị.',5500);done?.(false)}
 function file(fallback=false){
  const audio=zeroAudio=new Audio(src)
  audio.playbackRate=speed
  audio.onplaying=()=>status(fallback?(accent==='en-GB'?'Thiếu giọng UK · Đang phát bản Mỹ (US)':'Đang dùng bản thu dự phòng (US)'):'Đang phát · Anh–Mỹ (US)')
  const play=()=>audio.play().catch(()=>{if(current())fallback?failed():tts(false)})
  audio.onended=()=>again(play)
  play()
 }
 function tts(canRetry){
  const synth=window.speechSynthesis
  const retry=()=>{if(current())canRetry&&src?file(true):failed()}
  if(!synth||!window.SpeechSynthesisUtterance)return retry()
  const voices=synth.getVoices(),lang=accent||'en-US'
  const voice=voices.find(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase())
  if(uk&&!voice&&src)return retry()
  function play(){
   const u=session.utterance=new SpeechSynthesisUtterance(text)
   u.lang=lang;u.rate=speed
   if(voice)u.voice=voice
   const watchdog=setTimeout(()=>{
    if(!current()||session.utterance!==u)return
    u.onerror=u.onend=null
    synth.cancel()
    retry()
   },5000)
   u.onstart=()=>{clearTimeout(watchdog);status('Đang đọc · '+(voice?voice.name:lang))}
   u.onend=()=>{clearTimeout(watchdog);again(play)}
   u.onerror=()=>{clearTimeout(watchdog);retry()}
   if(synth.paused)synth.resume()
   synth.speak(u)
  }
  play()
 }
 status('Đang tải âm thanh…')
 if(src&&!uk)file()
 else tts(true)
}
document.documentElement.classList.toggle('night',!!learning.night);themeState()

function accountUI(){
 if(staticSite)return '<p>Tiến độ lưu trên máy. Bạn có thể chuyển trực tiếp sang máy khác cùng Wi-Fi. Đăng nhập, đồng bộ tự động và chấm AI cần máy chủ Lingo.</p><button onclick="desk.pairDevices()">Đồng bộ hai thiết bị</button>'
 return `<section class="panel"><h3>Đồng bộ tiến độ</h3><small>Dùng cùng máy chủ Lingo. Đồng bộ điểm, thẻ, lộ trình và lỗi đã lưu. Đồng bộ cả bài thi đang làm và hạn nộp. Bản ghi âm chỉ ở máy này. Khi bật tự động, phiên được giữ trong tab sau khi tải lại. Đăng xuất vẫn giữ dữ liệu trình duyệt.</small>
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
  if(action==='push')body.data=snapshot()
  const res=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json',Authorization:account?.token||''},body:JSON.stringify(body)})
  if(!res.ok){
   if(res.status===401&&account){account=null;lab('settings');return}
   status.textContent=({409:'Tên đã dùng hoặc có bản mới trên máy chủ. Hãy đăng nhập lại và kiểm tra.',401:'Sai tài khoản hoặc mật khẩu.',429:'Thử lại sau một phút.'})[res.status]||'Kiểm tra thông tin đăng ký và kết nối máy chủ.';return
  }
  const result=await res.json()
  if(action==='pull'){
   if(!result.data){status.textContent='Chưa có bản lưu.';return}
   if(!confirm('Thay tiến độ và các bài thi đang làm trên trình duyệt bằng bản đã lưu? Hãy sao lưu trước nếu cần.'))return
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
if('serviceWorker' in navigator&&online&&navigator.serviceWorker.controller){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  const notice=document.createElement('button')
  notice.className='primary updateLingo'
  notice.textContent='Có bản mới · Tải lại khi học xong'
  notice.onclick=()=>{if(confirm('Tải lại trang? Hãy lưu bài đang làm trước.'))location.reload()}
  document.body.append(notice)
 },{once:true})
}
if('serviceWorker' in navigator&&online)navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).catch(()=>{})
const incomingStudyCode=location.hash.startsWith('#sync=')?location.hash:''
progressStore.start(()=>{
applyArt()
loadMaterials()
migrateErrors()
initSkillStats()
studyHub.mixForms()
appendStandalone21()
appendStandalone22()
desk.init()

if(incomingStudyCode)history.replaceState(null,'',location.href.split('#')[0])
boot()
if(incomingStudyCode)lingoFeatures.quickSync(incomingStudyCode)
})
