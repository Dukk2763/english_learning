sources.push(
['British Council','Từ vựng A1–A2 theo chủ đề','https://learnenglish.britishcouncil.org/free-resources/vocabulary/a1-a2'],
['VOA Learning English','Let’s Learn English · Level 1','https://learningenglish.voanews.com/p/5644.html'],
['British Council','Email và sắp xếp lịch hẹn','https://learnenglish.britishcouncil.org/free-resources/business/english-emails/unit-5-making-arrangements'],
['Cambridge Dictionary','Invoice · cách dùng trong kinh doanh','https://dictionary.cambridge.org/us/dictionary/english/invoice'],
['Victoria University of Wellington','Các nhóm từ học thuật AWL','https://www.wgtn.ac.nz/lals/resources/academicwordlist/sublists'],
['IDP IELTS','Từ vựng môi trường','https://ielts.idp.com/prepare/article-expand-your-ielts-vocabulary-environment'],
['IDP IELTS','Từ vựng giáo dục','https://ielts.idp.com/prepare/article-ielts-education-vocabulary'])
const raw=`
Gia đình|5|Dùng sở hữu cách ’s sau tên người để chỉ quan hệ, như Nam’s sister.
mother mẹ My _ is a doctor.
father bố My _ drives a taxi.
sister chị_em_gái Lan is my younger _.
brother anh_em_trai My older _ plays football.
aunt cô_hoặc_dì My _ is Mum’s sister.
uncle chú_hoặc_cậu My _ is Dad’s brother.
cousin anh_chị_em_họ My aunt’s son is my _.
parents bố_mẹ Both my _ work here.
Căn nhà|5|Dùng in với phòng và on với bề mặt như sàn nhà.
kitchen bếp We cook in the _.
bedroom phòng_ngủ My bed is in the _.
bathroom phòng_tắm The shower is in the _.
garden vườn Roses grow in our _.
roof mái_nhà Rain fell on the _.
stairs cầu_thang Take the _ to the second floor.
window cửa_sổ Open the _ for fresh air.
floor sàn_nhà The carpet covers the _.
Đồ dùng|5|Phân biệt đồ chứa với vật bên trong qua mẫu a glass of water.
chair ghế_đơn Sit on this _.
table bàn Dinner is on the _.
mirror gương Look at yourself in the _.
pillow gối Rest your head on the _.
blanket chăn I need a warm _.
lamp đèn Turn on the desk _.
shelf kệ Put the books on the _.
glass cốc_thủy_tinh Pour me a _ of water.
Bữa sáng|5|Bread và milk thường không đếm được. Dùng a slice of bread hoặc a glass of milk.
bread bánh_mì Cut a slice of _.
milk sữa Add some _ to my tea.
egg trứng Boil an _ for me.
butter bơ_sữa Spread _ on the toast.
honey mật_ong Bees make _.
cheese phô_mai Melt the _ on toast.
juice nước_ép I drink orange _.
rice cơm We eat _ with fish.
Rau quả|5|Dùng an trước âm nguyên âm như an apple hoặc an onion.
apple táo I ate a green _.
banana chuối Peel the yellow _.
grape quả_nho A raisin is a dried _.
lemon chanh_vàng Squeeze a _ into the tea.
carrot cà_rốt The rabbit ate an orange _.
onion hành_tây Cutting an _ makes me cry.
potato khoai_tây Bake a _ in the oven.
tomato cà_chua I like _ sauce with pasta.
Quần áo|5|Shoes và trousers dùng với a pair of khi nói về một đôi hoặc một chiếc quần.
shirt áo_sơ_mi Button your _.
skirt chân_váy She wore a long _.
trousers quần_dài I bought a pair of _.
shoes giày Take off your _ at the door.
hat mũ Put a _ on your head.
coat áo_khoác_dài Wear a warm _ outside.
scarf khăn_quàng Wrap a _ around your neck.
gloves găng_tay My _ keep my hands warm.
Thời tiết|5|Mô tả thời tiết bằng It’s cộng tính từ. Hỏi bằng What’s the weather like?
sunny có_nắng It’s _ and bright.
cloudy nhiều_mây It’s _ and grey.
windy có_gió It’s too _ for an umbrella.
rainy có_mưa Wear boots on _ days.
foggy có_sương_mù It’s too _ to see.
hot nóng The desert is very _.
cold lạnh Ice feels _.
dry khô The towels are now _.
Trong thành phố|6|Dùng at để nói về điểm hẹn và to sau go để chỉ đích đến.
bank ngân_hàng I get cash at the _.
library thư_viện Borrow books from the _.
hospital bệnh_viện The nurse works at a _.
market chợ We buy vegetables at the _.
cinema rạp_phim Let’s see a film at the _.
museum bảo_tàng See ancient coins at the _.
pharmacy hiệu_thuốc I get medicine at the _.
park công_viên We picnic in the _.
Đi lại|6|Dùng by trước phương tiện không có mạo từ, riêng đi bộ là on foot.
bus xe_buýt Wait at the _ stop.
train tàu_hỏa The _ runs on rails.
bicycle xe_đạp I ride my _ to school.
boat thuyền We crossed the lake by _.
plane máy_bay The _ flew above the clouds.
taxi taxi Call a _ to the hotel.
ticket vé Show your _ to the driver.
station nhà_ga Meet at the railway _.
Hỏi đường|6|Turn chỉ đổi hướng, go straight chỉ tiếp tục đi thẳng.
left bên_trái Turn _ at the lights.
right bên_phải The shop is on your _.
straight thẳng Go _ ahead.
opposite đối_diện The bank is _ the school.
between ở_giữa Sit _ Tom and Mai.
behind phía_sau Our yard is _ the house.
near ở_gần We live _ the beach.
across băng_qua Walk _ the bridge.
Lớp học|5|Dùng write on với bề mặt và write in với vở hoặc sách.
pencil bút_chì Sharpen your _.
eraser cục_tẩy Use an _ to remove pencil marks.
ruler thước_kẻ Draw a line with a _.
notebook vở Write in your _.
board bảng The teacher writes on the _.
lesson bài_học Our English _ starts at nine.
homework bài_tập_về_nhà Finish your _ before dinner.
classmate bạn_cùng_lớp My _ sits next to me.
Hoạt động mỗi ngày|5|Dùng hiện tại đơn với every day. Tách động từ và giới từ trong cụm wake up khi có tân ngữ như wake me up.
wake_up thức_dậy I _ at six.
brush chải I _ my teeth.
wash rửa I _ my hands.
get_dressed mặc_quần_áo I _ after my shower.
leave rời_đi I _ home at seven.
study học I _ English daily.
cook nấu I _ dinner for two.
sleep ngủ I _ eight hours a night.
Cảm xúc|6|Feel đi với tính từ mô tả trạng thái của người nói.
happy vui I feel _ when we meet.
sad buồn The ending made me _.
angry tức_giận He was _ about the delay.
tired mệt I feel _ after running.
hungry đói I’m _ before lunch.
thirsty khát I’m _ and need water.
nervous hồi_hộp I get _ before exams.
proud tự_hào We are _ of you.
Mua sắm|6|Dùng How much is…? cho một món và How much are…? cho nhiều món.
price giá What’s the _ of this bag?
cheap rẻ These socks are _.
expensive đắt This watch is too _.
size cỡ What _ do you wear?
cash tiền_mặt Can I pay in _?
change tiền_thừa Keep the _.
try_on thử_đồ Can I _ this dress?
buy mua I want to _ a hat.
Sở thích|6|Sau enjoy dùng động từ thêm ing. Sau can dùng động từ nguyên mẫu.
swim bơi I can _ in the lake.
dance nhảy We _ to music.
sing hát Can you _ this song?
draw vẽ_nét I _ with a pencil.
read đọc I _ a book every week.
run chạy I _ five kilometres daily.
play chơi We _ chess together.
collect sưu_tầm I _ old stamps.
Tuyển dụng|2|Apply for đi với vị trí, apply to đi với tổ chức. Phân biệt người ứng tuyển và hồ sơ.
vacancy vị_trí_trống We advertised a _ online.
applicant người_ứng_tuyển Each _ submitted a form.
résumé sơ_yếu_lý_lịch Attach your _ here.
interview phỏng_vấn Her _ lasted an hour.
qualification bằng_cấp A teaching _ is required.
experience kinh_nghiệm Prior sales _ is useful.
recruit tuyển_dụng We plan to _ engineers.
reference thư_giới_thiệu Please provide a professional _.
Phúc lợi nhân viên|2|Salary thường tính theo tháng hoặc năm. Overtime chỉ thời gian làm ngoài giờ.
salary lương_cố_định The annual _ is competitive.
bonus tiền_thưởng Staff received a holiday _.
overtime giờ_làm_thêm We worked _ last night.
insurance bảo_hiểm The company provides health _.
annual_leave nghỉ_phép_năm She is on _.
pension lương_hưu He receives a monthly _.
allowance phụ_cấp Staff get a travel _.
promotion thăng_chức Her _ made her a director.
Lên lịch họp|7|Dùng reschedule khi đổi lịch, postpone khi dời sang thời điểm muộn hơn.
schedule xếp_lịch Let’s _ a call.
postpone hoãn We must _ the launch until May.
confirm xác_nhận Please _ your attendance.
cancel hủy They decided to _ the event.
reschedule đổi_lịch Can we _ for Monday?
available rảnh Are you _ tomorrow?
appointment cuộc_hẹn My _ is at noon.
convenient thuận_tiện Is Friday _ for you?
Trong cuộc họp|7|Agenda liệt kê nội dung trước buổi họp. Minutes ghi lại các quyết định sau cuộc họp.
agenda chương_trình_họp The first item on the _ is sales.
minutes biên_bản_họp Please take _ today.
preside_over chủ_trì Kim will _ the meeting.
attend tham_dự All staff must _.
proposal đề_xuất The board accepted our _.
vote bỏ_phiếu Members will _ tomorrow.
consensus sự_đồng_thuận We reached a _.
participant người_tham_gia Each _ received a badge.
Email công việc|7|Phân biệt reply to a message và forward a message to someone.
attachment tệp_đính_kèm Open the PDF _.
recipient người_nhận Check the _ before sending.
subject_line dòng_tiêu_đề Keep the _ brief.
forward chuyển_tiếp Please _ the email to Lee.
reply trả_lời Please _ by Friday.
inbox hộp_thư_đến Check your _ for updates.
regards lời_chào_trân_trọng Best _ from our team.
reminder lời_nhắc We sent a payment _.
Hóa đơn|8|Invoice là yêu cầu thanh toán. Receipt xác nhận giao dịch đã thanh toán.
invoice hóa_đơn_yêu_cầu_thanh_toán Send the client an _.
receipt biên_lai Keep the _ after payment.
balance số_dư Check your account _.
due_date hạn_thanh_toán Pay before the _.
installment khoản_trả_góp The first _ is due.
overdue quá_hạn Your payment is _.
fee phí We charge a service _.
bill tính_phí We _ customers monthly.
Ngân sách|2|Phân biệt revenue là doanh thu và profit là phần còn lại sau chi phí.
budget ngân_sách We exceeded our _.
revenue doanh_thu Sales _ rose in June.
profit lợi_nhuận Net _ doubled.
expense chi_phí Rent is our largest _.
forecast dự_báo The sales _ looks promising.
deficit thâm_hụt The city faces a budget _.
funding nguồn_vốn We secured additional _.
allocate phân_bổ We must _ funds carefully.
Kho hàng|2|In stock là có sẵn hàng. Out of stock nghĩa là đã hết hàng.
warehouse nhà_kho Goods are stored in a _.
inventory hàng_tồn_kho We check _ weekly.
supplier nhà_cung_cấp Our _ delivers parts.
stock hàng_dự_trữ We have ten in _.
shortage tình_trạng_thiếu There is a material _.
restock bổ_sung_hàng Staff _ the shelves daily.
aisle lối_đi Boxes block the _.
label nhãn Read the barcode _.
Giao vận|2|Ship là gửi hàng đi, deliver là giao đến nơi nhận. Theo dõi lộ trình qua tracking number.
shipment lô_hàng The _ arrived intact.
courier nhân_viên_chuyển_phát The _ collected our parcel.
freight hàng_vận_chuyển The train carries _.
dispatch gửi_đi We _ orders daily.
tracking_number mã_theo_dõi Enter your _ online.
customs hải_quan Goods cleared _ yesterday.
destination điểm_đến Paris is the final _.
fragile dễ_vỡ Mark the glassware as _.
Chăm sóc khách hàng|2|Request a refund là yêu cầu hoàn tiền. Ask for a replacement là yêu cầu sản phẩm thay thế.
complaint khiếu_nại We received a written _.
refund khoản_hoàn_tiền We issued a full _.
replacement sản_phẩm_thay_thế We sent a free _.
warranty bảo_hành This laptop has a two-year _.
defective bị_lỗi Return any _ products.
resolve giải_quyết We aim to _ the issue.
apologize xin_lỗi We _ for the inconvenience.
feedback phản_hồi We welcome customer _.
Đi công tác|2|Phân biệt departure và arrival khi đọc bảng thông báo tại sân bay.
itinerary lịch_trình Your travel _ is attached.
departure khởi_hành Check the _ time.
arrival đến_nơi Call us upon _.
boarding_pass thẻ_lên_máy_bay Show your _ at the gate.
luggage hành_lý Collect your _ downstairs.
delay sự_chậm_trễ Fog caused a _.
terminal nhà_ga_sân_bay A shuttle connects each _.
round_trip chuyến_khứ_hồi The _ costs $300.
Khách sạn|2|Check in là làm thủ tục nhận phòng. Check out là làm thủ tục trả phòng.
reservation đặt_chỗ I have a _ under Lee.
reception quầy_lễ_tân Leave your key at _.
suite phòng_hạng_sang We booked a luxury _.
complimentary miễn_phí Enjoy a _ breakfast.
amenities tiện_nghi Hotel _ include a pool.
occupancy tỷ_lệ_lấp_đầy Room _ reached 90%.
check_in nhận_phòng Guests can _ after two.
check_out trả_phòng Please _ by noon.
Tiếp thị|2|Dùng launch với chiến dịch hoặc sản phẩm mới, target với nhóm khách hàng muốn tiếp cận.
campaign chiến_dịch Our advertising _ begins today.
brand thương_hiệu Customers trust our _.
audience công_chúng Our target _ is young adults.
launch ra_mắt We will _ a new phone.
survey khảo_sát Please complete our online _.
discount giảm_giá Members receive a 10% _.
brochure tờ_giới_thiệu Download our product _.
sponsor tài_trợ We will _ a local race.
Bảo trì thiết bị|2|Dùng out of order cho máy đang hỏng, under repair cho máy đang được sửa.
maintenance bảo_trì Routine _ prevents breakdowns.
repair sửa_chữa We can _ your printer.
inspect kiểm_tra Technicians _ every machine.
install lắp_đặt Please _ the new scanner.
upgrade nâng_cấp We should _ our software.
malfunction sự_cố A motor _ stopped production.
technician kỹ_thuật_viên A _ fixed the pump.
out_of_order bị_hỏng The elevator is _.
Hợp đồng|2|Sign là ký, renew là gia hạn và terminate là chấm dứt hợp đồng.
agreement thỏa_thuận Both parties signed the _.
clause điều_khoản Read the final _ carefully.
renew gia_hạn We plan to _ the lease.
expire hết_hạn Permits _ in June.
terminate chấm_dứt Either party may _ the contract.
signature chữ_ký Your _ is required.
obligation nghĩa_vụ Payment is a legal _.
negotiate đàm_phán We can _ better terms.
Nghiên cứu học thuật|9|Phân biệt động từ analyse và danh từ analysis. Dùng conduct với research hoặc a study.
analysis phân_tích The _ revealed a pattern.
approach cách_tiếp_cận We adopted a new _.
method phương_pháp This _ saves time.
evidence bằng_chứng Strong _ supports the claim.
hypothesis giả_thuyết Scientists tested the _.
data dữ_liệu We collected survey _.
sample mẫu The _ included 500 adults.
variable biến_số Age was the main _.
Đọc hiểu lập luận|9|Claim là điều được khẳng định, evidence là căn cứ. Tìm căn cứ trước khi kết luận.
assume giả_định We cannot _ equal access.
indicate cho_thấy Results _ a decline.
imply hàm_ý These findings _ a link.
infer suy_ra Readers can _ the cause.
justify biện_minh Can costs _ the change?
challenge phản_biện Critics _ this view.
conclude kết_luận We _ that demand fell.
assess đánh_giá Experts _ the risks.
Biểu đồ đường|3|Dùng động từ với trạng từ như rise sharply hoặc danh từ với tính từ như a sharp rise.
rise tăng Prices may _ again.
decline suy_giảm Sales began to _.
fluctuate dao_động Rates _ seasonally.
peak đạt_đỉnh Demand will _ in July.
plateau chững_lại Growth may _ soon.
recover phục_hồi Markets could _ gradually.
double tăng_gấp_đôi Output may _ by 2030.
plummet giảm_mạnh Temperatures can _ overnight.
So sánh số liệu|3|Respectively ghép các số với đối tượng theo đúng thứ tự đã nêu.
approximately xấp_xỉ It cost _ £50.
respectively lần_lượt A and B scored 6 and 8, _.
whereas trong_khi A rose _ B fell.
slightly hơi Sales fell _.
dramatically đáng_kể Costs increased _.
steadily đều_đặn Output climbed _.
proportion tỷ_lệ A large _ agreed.
majority đa_số The _ chose option B.
Hệ sinh thái|10|Biodiversity nói về tính đa dạng của sinh vật. Habitat là nơi sống của một loài.
ecosystem hệ_sinh_thái Pollution harms the marine _.
habitat môi_trường_sống Forests provide wildlife _.
biodiversity đa_dạng_sinh_học Wetlands support _.
species loài This _ is rare.
conservation bảo_tồn Parks promote wildlife _.
extinction tuyệt_chủng Many animals face _.
predator động_vật_săn_mồi The tiger is a _.
prey con_mồi Owls hunt their _.
Khí hậu|10|Emissions thường dùng ở số nhiều. Dùng reduce hoặc cut khi nói về cắt giảm khí thải.
emissions khí_thải Factories must reduce _.
drought hạn_hán Crops failed during the _.
flooding ngập_lụt Heavy rain caused _.
erosion xói_mòn Roots prevent soil _.
deforestation phá_rừng Logging accelerates _.
pollution ô_nhiễm Traffic causes air _.
mitigate giảm_nhẹ Trees help _ urban heat.
adapt thích_nghi Farmers must _ to change.
Năng lượng|10|Phân biệt renewable với reusable. Một nguồn có thể tái tạo, một vật có thể tái sử dụng.
renewable tái_tạo_được Wind is a _ resource.
solar thuộc_mặt_trời Rooftop _ panels generate power.
fossil_fuels nhiên_liệu_hóa_thạch Coal and oil are _.
consumption tiêu_thụ We monitor energy _.
efficiency hiệu_suất Insulation improves heating _.
sustainable bền_vững Cities need _ transport.
recycle tái_chế We _ paper locally.
waste chất_thải Hospitals produce medical _.
Hệ thống giáo dục|11|Curriculum bao quát chương trình học. Tuition fees chỉ số tiền phải trả cho việc học.
curriculum chương_trình_học Coding joined the _.
tuition_fees học_phí Students pay annual _.
scholarship học_bổng She won a merit _.
literacy khả_năng_đọc_viết Reading improves _.
enrolment số_lượng_nhập_học School _ rose sharply.
compulsory bắt_buộc Attendance is _.
vocational thuộc_đào_tạo_nghề Colleges offer _ training.
graduate tốt_nghiệp Students _ in June.
Kỹ năng học tập|11|Phân biệt assignment là nhiệm vụ học tập với assessment là quá trình đánh giá.
assignment bài_tập_được_giao Submit your _ online.
assessment đánh_giá Continuous _ replaces exams.
lecture bài_giảng The professor gave a _.
seminar hội_thảo_chuyên_đề We joined a research _.
tutorial buổi_hướng_dẫn Our weekly _ starts soon.
deadline hạn_chót We met the _.
plagiarism đạo_văn Proper citation prevents _.
collaboration hợp_tác Group work encourages _.
Xã hội|9|Equality là sự bình đẳng. Inequality có tiền tố in- mang nghĩa phủ định.
community cộng_đồng The local _ supports schools.
inequality bất_bình_đẳng Income _ has grown.
poverty nghèo_đói The programme reduces _.
diversity đa_dạng We value cultural _.
migration di_cư Jobs drive rural _.
generation thế_hệ Each _ faces new challenges.
welfare phúc_lợi The policy improves child _.
inclusion hòa_nhập Clubs foster social _.
Đô thị hóa|3|Trong bài mô tả bản đồ, phân biệt vùng trung tâm với outskirts là vùng ven.
infrastructure cơ_sở_hạ_tầng Cities invest in transport _.
congestion ùn_tắc Buses reduce traffic _.
suburb ngoại_ô We live in a quiet _.
outskirts vùng_ven The factory lies on the _.
density mật_độ Population _ is high.
housing nhà_ở Workers need affordable _.
pedestrian người_đi_bộ A _ crossed the street.
commute đi_làm_hằng_ngày They _ by rail.
Kinh tế|9|Economic mô tả điều liên quan đến kinh tế. Economical mô tả cách dùng ít tiền hoặc nhiên liệu.
economy nền_kinh_tế Tourism supports the local _.
investment đầu_tư Public _ creates jobs.
income thu_nhập Household _ varies widely.
export xuất_khẩu Farmers _ coffee.
import nhập_khẩu We _ oil from abroad.
sector lĩnh_vực The service _ expanded.
labour lao_động Farms rely on seasonal _.
productivity năng_suất Training boosts _.
Công nghệ|9|Access là danh từ đi với to nhưng khi dùng như động từ thì theo sau trực tiếp là tân ngữ.
innovation đổi_mới Competition drives _.
automation tự_động_hóa Factory _ changes jobs.
access quyền_tiếp_cận Students need _ to devices.
privacy quyền_riêng_tư Users value online _.
digital kỹ_thuật_số The archive stores _ copies.
network mạng The campus _ connects buildings.
device thiết_bị This _ measures distance.
reliable đáng_tin_cậy We need a _ connection.
Chính sách công|9|Dùng implement với chính sách đã được thông qua. Dùng enforce khi bảo đảm quy định được tuân thủ.
policy chính_sách The new _ supports families.
regulation quy_định A safety _ changed.
legislation luật_pháp Parliament passed new _.
authority cơ_quan_chức_năng The local _ manages roads.
implement triển_khai Schools will _ the plan.
enforce thực_thi Police _ traffic laws.
subsidy trợ_cấp Farmers receive a _.
incentive động_lực_khuyến_khích Tax relief offers an _.
Liên kết ý|3|However báo hiệu tương phản, therefore chỉ kết quả. Dùng dấu phẩy sau các từ này khi chúng đứng đầu câu.
however tuy_nhiên The plan is costly. It is, _, effective.
therefore do_đó Costs rose. We _ cut spending.
moreover hơn_nữa It saves time and, _, reduces costs.
although mặc_dù We walked _ it rained.
despite bất_chấp Sales rose _ the crisis.
consequently vì_thế The train broke down. We were _ late.
similarly tương_tự Neighbouring regions were _ affected.
instead thay_vào_đó We took the bus _.
`
const groups=[[],[],[]],topics=[]
lessons.forEach((l,i)=>{l.course=i>>2;groups[l.course].push(i)})
const clean=s=>s.replaceAll('_',' ')
for(const line of raw.trim().split('\n')){
 if(line.includes('|')){
 let [title,src,tip]=line.split('|')
 topics.push({title,src:+src,tip,course:Math.floor(topics.length/15),words:[]})
 }else{
 let [en,vi,...rest]=line.split(' ')
 topics.at(-1).words.push([clean(en),clean(vi),rest.join(' ')])
 }
}
const modes=['Chọn nghĩa','Điền từ','Nghe từ']
for(const t of topics){
 t.first=lessons.length
 modes.forEach((type,m)=>{
 const q=t.words.map(([en,vi,s],j)=>{
 const opts=[0,1+m,4,7-m].map(k=>t.words[(j+k)%8][m===1?0:1])
 return [[en+' nghĩa là gì?',s.replace('_','___')+' ('+vi+')','~'+en][m],opts.join('/'),en+' — '+vi+'. '+s.replace('_',en)+(en==='cold'?' · Nước đá tạo cảm giác lạnh. Sau feels dùng tính từ cold để tả cảm giác khi chạm vào.':en==='wash'?' · I wash my hands nghĩa là tôi rửa tay. My hands là vật được rửa nên cần động từ wash sau I.':'')]
 })
 groups[t.course].push(lessons.length)
 lessons.push({...t,type,q,mode:m})
 })
}
const texts=`0|1|Lịch bơi cuối tuần|Tìm giờ mở cửa riêng cho từng nhóm. Until chỉ thời điểm kết thúc.|West Pool opens at 8 on Saturday. From 8 to 10, only children can swim. Adults can swim from 10 until 5. Bring a towel. Lockers are free, but a swimming cap costs £3.
Who can swim at nine?|Children only/Adults only/Everyone|Khung 8–10 giờ chỉ dành cho trẻ em.
When must adults finish swimming?|5 pm/10 am/8 am|From 10 until 5 cho biết giờ bơi của người lớn. Finish hỏi mốc kết thúc là 5 giờ chiều. 10 giờ là lúc bắt đầu, còn 8 giờ là lúc hồ mở cửa.
What should swimmers bring?|A towel/A locker/A chair|Bring a towel là lời dặn mang theo khăn. Lockers là tủ có sẵn ở hồ, không phải đồ người đi bơi phải đem theo.
What costs £3?|A cap/A locker/A towel|Sau but, a swimming cap costs £3 xác định món phải trả tiền là mũ bơi. Tủ đồ miễn phí và khăn do khách tự mang.
#0|1|Tìm thú cưng|Tách đặc điểm nhận dạng khỏi thông tin liên lạc.|Lost cat! Pepper is small and black with white feet. She was last seen outside the bakery on Tuesday evening. She is afraid of dogs. If you see her, please text Ben. Do not call after 9 pm.
What colour are Pepper’s feet?|White/Black/Brown|Pepper có bộ lông đen nhưng with white feet chỉ riêng bốn chân màu trắng. Câu hỏi hỏi feet nên không chọn Black.
Where was Pepper last seen?|Near a bakery/In a park/At home|Outside the bakery là bên ngoài tiệm bánh.
What scares Pepper?|Dogs/Cars/People|What scares Pepper? hỏi điều khiến Pepper sợ. She is afraid of dogs diễn đạt cùng ý bằng cấu trúc be afraid of, nên chọn Dogs.
How should people contact Ben?|By text/By post/By email|Please text Ben yêu cầu nhắn tin điện thoại. Không có yêu cầu gửi thư hay email. Do not call after 9 pm chỉ giới hạn giờ gọi.
#0|1|Chuyến dã ngoại|Chú ý điều kiện bắt đầu bằng if và kế hoạch thay thế.|Class 2 will visit Hill Farm on Thursday. The bus leaves school at 8:30, so arrive fifteen minutes early. Lunch is included. Bring water and boots. If it rains, we will visit the science centre instead.
When should pupils arrive?|8:15/8:30/8:45|Đến sớm 15 phút so với 8 giờ 30.
Where does the bus leave from?|School/The farm/The science centre|The bus leaves school cho biết điểm khởi hành là trường. Hill Farm là nơi đến, còn trung tâm khoa học chỉ là phương án khi mưa.
What is provided?|Lunch/Boots/Water|Lunch is included cho biết bữa trưa đã được chuẩn bị. Water và boots đứng sau Bring nên học sinh phải tự mang.
Where will pupils go in wet weather?|The science centre/Hill Farm/The library|If it rains đưa ra phương án khi trời mưa.
#1|2|Thay đổi đơn hàng|So sánh số lượng đặt với số lượng có thể giao ngay.|Dear Ms Park, we can ship 36 of the 50 chairs you ordered today. The remaining chairs will leave our warehouse next Tuesday at no extra charge. If you prefer a single delivery, email us by noon today. Regards, Oak Furniture
How many chairs are unavailable today?|14/36/50/86|Đơn hàng có 50 ghế, hôm nay chỉ giao được 36. Unavailable hỏi phần chưa giao được nên lấy 50 trừ 36 bằng 14.
When will the rest be dispatched?|Next Tuesday/Today at noon/This Friday/Next month|Leave our warehouse là xuất kho.
What extra cost applies to the second shipment?|None/Half the total/A handling fee/A fixed tax|At no extra charge là không tính thêm phí.
Why might Ms Park write back?|To combine shipments/To request assembly/To change colour/To pay a fine|Single delivery nghĩa là nhận cả đơn một lần.
#1|2|Thông báo hội thảo|Phân biệt điều kiện đăng ký, địa điểm và đối tượng được miễn phí.|The design workshop has moved from Hall A to Studio C. Employees attend free with a staff badge. Guests pay $25 online. Registration closes on June 4, two days before the event. Laptops will be provided.
Where will the workshop be held?|Studio C/Hall A/Online/Hall C|Moved to Studio C cho biết nơi tổ chức sau thay đổi. Phải giữ cả loại phòng Studio và chữ C, không ghép thành Hall C.
What should employees show?|An ID badge/A receipt/A laptop/A passport|Staff badge là thẻ chứng minh tư cách nhân viên, tương đương an ID badge. Show yêu cầu xuất trình thẻ chứ không phải nộp lại.
When is the workshop?|June 6/June 2/June 4/June 8|Ngày 4 là hai ngày trước sự kiện.
Who must pay?|Guests/Employees/All attendees/Only designers|Câu hỏi hỏi nhóm phải trả tiền. Guests chỉ khách mời bên ngoài, không phải employees hay toàn bộ người dự.
#1|2|Chính sách hoàn hàng|Đọc kỹ ngoại lệ và điểm bắt đầu tính thời hạn.|Returns are accepted within 21 days of delivery. Keep the original packaging and include your order number. Custom items cannot be returned unless damaged. For faulty goods, contact support to obtain a prepaid shipping label.
When does the return period start?|On delivery/On payment/On dispatch/On registration|Of delivery tính từ khi nhận hàng.
Which detail must be included?|Order number/Bank balance/Staff name/Store code|Include the order number yêu cầu ghi mã đơn hàng để tra cứu. Đây là mã giao dịch cụ thể, khác mã cửa hàng hoặc tên nhân viên.
When can a custom item be returned?|When damaged/Whenever unwanted/Only on weekends/After 30 days|Unless damaged là ngoại lệ khi bị hư hỏng.
What can support supply?|A prepaid label/A new box/A membership card/A receipt book|Prepaid nghĩa là cước đã trả trước.
#2|4|Không gian xanh và trí nhớ|Phân biệt mối liên hệ quan sát được và kết luận nhân quả.|Researchers compared adults who regularly visited parks with those who rarely did. Frequent visitors scored higher on a memory task. Participants chose their own routines, so the team could not establish whether park visits caused the difference.
Only children took part.|False/True/Not Given|Only children nghĩa là toàn bộ người tham gia đều là trẻ em. Việc bài nêu người lớn tham gia trực tiếp bác bỏ từ only, nên chọn False.
Regular visitors performed better.|True/False/Not Given|Scored higher tương đương performed better.
The study lasted a year.|Not Given/False/True|A year là một khẳng định về thời lượng. Bài không nêu thời gian nghiên cứu nên không thể xác nhận hoặc bác bỏ một năm. Chọn Not Given.
Researchers assigned people to routines.|False/True/Not Given|Người tham gia tự chọn thói quen.
#2|4|Thí điểm giao thông|Đừng suy rộng kết quả của một tuyến xe sang cả thành phố.|During a six-month trial, fares on Route 8 were removed on weekdays. Weekend prices remained unchanged. Passenger numbers on the route rose by a fifth. The council did not collect data on car use.
The trial ran for half a year.|True/False/Not Given|Half a year bằng 12 chia 2, tức 6 tháng. Cụm này diễn đạt lại six months nên thông tin là True.
Saturday travel became free.|False/True/Not Given|Saturday thuộc cuối tuần. Giá cuối tuần giữ nguyên nên không có việc chuyển sang miễn phí vào thứ Bảy. Đây là False.
Ridership increased by 20%.|True/False/Not Given|An increase of a fifth là tăng thêm một phần năm mức cũ. Lấy 1 chia 5 được 0,2 tức 20%, nên hai cách diễn đạt tương đương.
Fewer people drove cars during the trial.|Not Given/False/True|Không có số liệu về ô tô để kết luận.
#2|3|Công nghệ trong lớp học|So sánh kết quả ở từng thời điểm thay vì gộp hai lần đo.|Two classes studied the same material. One used tablets and the other used printed notes. Both achieved similar results immediately afterwards. A month later, the print group recalled more details. The authors cautioned that the small sample limited generalisation.
What varied between groups?|Learning medium/Subject matter/Test language/School year|Khác biệt là thiết bị so với tài liệu in.
How did initial scores compare?|They were alike/Print scored much higher/Tablets scored much higher/No test was given|Initial hỏi kết quả lần đầu. Similar và alike đều chỉ gần tương đương, không nên dùng chênh lệch ở lần đo sau để trả lời.
Which group remembered more later?|Print users/Tablet users/Both equally/Neither group|A month later là thời điểm đánh giá sau.
What limits the findings?|Few participants/Missing notes/Expensive devices/Untrained teachers|Small sample nghĩa là số người tham gia ít. Kết quả từ một nhóm nhỏ khó đại diện cho cả dân số nên đây là hạn chế của nghiên cứu.`
for(let block of texts.split('#')){
 const [h,...rows]=block.trim().split('\n'),[c,src,title,tip,passage]=h.split('|')
 groups[c].splice(4,0,lessons.length)
 lessons.push({course:+c,src:+src,title,tip,passage,type:c==='1'?'Part 7':'Đọc hiểu',q:rows.map(x=>x.split('|'))})
}
