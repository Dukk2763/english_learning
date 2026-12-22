from pathlib import Path
import json,re,collections,zipfile,base64
data=Path('vocab.txt').read_text('utf-8-sig').strip().splitlines()
d={}
for line in open('cmu.dict',encoding='utf8'):
 key,*sounds=line.split('#')[0].split()
 d[key]=sounds
phones=dict(zip('AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(),'ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p r s ʃ t θ ʊ u v w j z ʒ'.split()))
custom={'arrival':'əˈraɪvəl','advertisement':'ˌædvɚˈtaɪzmənt','infrastructure':'ˈɪnfrəˌstrʌktʃɚ','flip-flops':'ˈflɪpˌflɑps','yo-yo':'ˈjoʊjoʊ','sandcastle':'ˈsændˌkæsəl','read':'rid','live':'lɪv','resume':'ˈrɛzəˌmeɪ','desert':'ˈdɛzɚt','record':'ˈrɛkɚd','use':'juz','close':'kloʊz','increase':'ˈɪnkris','present':'ˈprɛzənt','house':'haʊs','minute':'ˈmɪnət','either':'ˈiðɚ','address':'ˈædrɛs','update':'ʌpˈdeɪt','download':'ˈdaʊnˌloʊd','upload':'ʌpˈloʊd','refuse':'rɪˈfjuz','tear':'tɪr','refund':'ˈriˌfʌnd','contract':'ˈkɑntrækt','survey':'ˈsɝveɪ','discount':'ˈdɪskaʊnt','content':'ˈkɑntɛnt','object':'ˈɑbdʒɛkt','wind':'wɪnd','bow':'boʊ','dove':'dʌv','sow':'soʊ','lead':'lid','can':'kæn','our':'aʊr','my':'maɪ','the':'ðə','o\'clock':'əˈklɑk','grade':'ɡreɪd','bass':'beɪs','used':'juzd','orange':'ˈɔrɪndʒ','police':'pəˈlis','x-ray':'ˈɛksˌreɪ','violin':'ˌvaɪəˈlɪn','research':'ˈrisɝtʃ','produce':'prəˈdus','use':'juz','project':'ˈprɑdʒɛkt','child':'tʃaɪld','estimate':'ˈɛstəmət','recycling':'riˈsaɪklɪŋ','guitar':'ɡɪˈtɑr','separate':'ˈsɛpəreɪt','perfect':'ˈpɝfɪkt'}
def ipa(w):
 w=w.lower()
 if w in custom:return custom[w]
 a=d[w]
 vowels=[i for i,x in enumerate(a) if x[-1].isdigit()]
 out=[{'AH0':'ə','ER0':'ɚ'}.get(x,phones[x.rstrip('012')]) for x in a]
 if len(vowels)>1:
  for j,v in enumerate(vowels):
   if a[v][-1]=='0':continue
   start=0 if not j else max(vowels[j-1]+1,v-1)
   if j and start>vowels[j-1]+1 and ''.join(out[start-1:v]) in 'pr br tr dr kr ɡr pl bl kl ɡl fl fr θr ʃr sk sl sw sm sn sp st tw kw'.split():start-=1
   if j and start<v and out[start]=='ŋ':start+=1
   out[start]=('ˈ' if a[v][-1]=='1' else 'ˌ')+out[start]
 return ''.join(out)
patterns={}
def group(keys,templates):
 for key in keys.split():patterns[key]=[x.split('/') for x in templates.split('|')]
group('fruit animal pet nature street game home health','Look at the ~./Nhìn ~ kìa.|Can you see the ~?/Bạn có thấy ~ không?|I see the ~./Tôi thấy ~.|Where is the ~?/‌~ ở đâu?|Take a picture of the ~./Hãy chụp ảnh ~.')
group('food','I like ~./Tôi thích ~.|Do you want some ~?/Bạn muốn dùng chút ~ không?|We bought some ~./Chúng tôi đã mua một ít ~.|Would you like some ~?/Bạn có muốn dùng ~ không?|We have some ~./Chúng tôi có một ít ~.')
group('time','We meet at ~./Chúng tôi gặp nhau lúc ~.')
group('time2','Wait one ~./Hãy chờ một ~.')
group('weather','We talked about the ~./Chúng tôi nói về ~.')
group('adjday','It is ~ today./Hôm nay trời ~.|It was ~ yesterday./Hôm qua trời ~.')
group('people','Meet my ~./Hãy gặp ~ của tôi.|I called my ~./Tôi đã gọi cho ~ của mình.|I live near my ~./Tôi sống gần ~ của tôi.|This is a photo of my ~./Đây là ảnh ~ của tôi.|I miss my ~./Tôi nhớ ~ của mình.')
group('jobs','My sister is @ ~./Chị tôi là ~.|I want to be @ ~./Tôi muốn trở thành ~.|He works as @ ~./Anh ấy làm ~.|She became @ ~./Cô ấy đã trở thành ~.|We need @ ~./Chúng tôi cần một ~.')
group('body','Look at my ~./Nhìn ~ của tôi này.|This is my ~./Đây là ~ của tôi.')
group('feel','I feel ~./Tôi cảm thấy ~.|Do you feel ~?/Bạn có thấy ~ không?|I felt ~ yesterday./Hôm qua tôi thấy ~.|She looks ~./Cô ấy trông có vẻ ~.|He seems ~./Anh ấy có vẻ ~.')
group('person','My teacher is ~./Giáo viên của tôi ~.|She is very ~./Cô ấy rất ~.|My friend is ~./Bạn tôi ~.|He seems ~./Anh ấy có vẻ ~.')
group('wear','I like your ~./Tôi thích ~ của bạn.|She wears the ~./Cô ấy mặc ~.|Try on the ~./Thử ~ đi.|I bought the ~./Tôi đã mua ~.|Where did you get the ~?/Bạn mua ~ ở đâu?')
group('bring device','Bring the ~./Mang ~ theo.|Where is my ~?/‌~ của tôi ở đâu?|Do you need the ~?/Bạn cần ~ không?|I found the ~./Tôi đã tìm thấy ~.|Please check the ~./Vui lòng kiểm tra ~.')
group('room','They are in the ~./Họ đang ở trong ~.|I like the ~./Tôi thích ~.|We painted the ~./Chúng tôi đã sơn ~.|She is in the ~./Cô ấy đang ở trong ~.')
group('subjects','I study ~./Tôi học ~.|She teaches ~./Cô ấy dạy ~.|We have ~ today./Hôm nay chúng tôi học ~.|He enjoys ~./Anh ấy thích ~.|Do you like ~?/Bạn thích ~ không?')
group('school doc','Check the ~./Kiểm tra ~.|Please review the ~./Vui lòng xem lại ~.|I sent you the ~./Tôi đã gửi bạn ~.|We discussed the ~./Chúng tôi đã thảo luận về ~.|Have you seen the ~?/Bạn đã thấy ~ chưa?')
group('say','She said “~”./Cô ấy nói “~”.')
group('ability','I can ~./Tôi có thể ~.|Can you ~?/Bạn có thể ~ không?|I like to ~./Tôi thích ~.|We can ~ together./Chúng ta có thể cùng ~.|They can ~./Họ có thể ~.')
group('routine housework','I ~ every morning./Tôi ~ mỗi sáng.|We ~ together./Chúng tôi cùng ~.|I usually ~ at home./Tôi thường ~ ở nhà.|I need to ~./Tôi cần ~.|I often ~ after work./Tôi thường ~ sau giờ làm.')
group('hobby','I enjoy ~./Tôi thích ~.|We tried ~./Chúng tôi đã thử ~.|Do you like ~?/Bạn thích ~ không?|She loves ~./Cô ấy rất thích ~.|He is interested in ~./Anh ấy quan tâm đến ~.')
group('ent party sport','I like the ~./Tôi thích ~.|Look at the ~./Nhìn ~ kìa.|Tell me about the ~./Kể cho tôi về ~ đi.|I remember the ~./Tôi nhớ ~ đó.')
group('travel','We took the ~./Chúng tôi đã đi ~.|I saw the ~./Tôi đã thấy ~.|We waited for the ~./Chúng tôi đã chờ ~.|Look at the ~./Nhìn ~ kìa.')
group('shape','Draw @ ~./Vẽ một ~.|Can you draw @ ~?/Bạn có thể vẽ một ~ không?|I drew @ ~./Tôi đã vẽ một ~.')
group('hours',"It is ~./Bây giờ là ~.|We meet at ~./Chúng tôi gặp nhau lúc ~.|Come at ~./Hãy đến lúc ~.|The store opens at ~./Cửa hàng mở lúc ~.")
group('adj','It is ~./Nó ~.|This one is ~./Cái này ~.|It looks ~./Nó trông có vẻ ~.')
group('taste','This tastes ~./Món này có vị ~.|It is too ~./Món này quá ~.|The food is ~./Thức ăn ~.')
group('net read plan','Check the ~./Kiểm tra ~.|I read the ~./Tôi đã đọc ~.|Tell me about the ~./Kể cho tôi về ~ đi.|I remember the ~./Tôi nhớ ~ đó.|I missed the ~./Tôi đã bỏ lỡ ~.')
group('material','This is made of ~./Cái này làm bằng ~.|We use ~./Chúng tôi dùng ~.|We need more ~./Chúng tôi cần thêm ~.')
group('beach','I saw the ~./Tôi đã thấy ~.|Look at the ~./Nhìn ~ kìa.|Where is the ~?/‌~ ở đâu?')
group('life','We all need ~./Tất cả chúng ta đều cần ~.|She values ~./Cô ấy coi trọng ~.|We talked about ~./Chúng tôi đã nói về ~.')
group('finance','We reviewed the ~./Chúng tôi đã xem lại ~.|Please check the ~./Vui lòng kiểm tra ~.|Ask about the ~./Hãy hỏi về ~.|The ~ was higher than expected./‌~ cao hơn dự kiến.')
group('operation','We discussed ~ costs./Chúng tôi đã thảo luận chi phí ~.|The company pays for ~./Công ty chi trả cho việc ~.|We need a plan for ~./Chúng tôi cần kế hoạch ~.')
group('issue','Our research focuses on ~./Nghiên cứu của chúng tôi tập trung vào ~.|We debated the impact of ~./Chúng tôi tranh luận về tác động của ~.|The report examines ~./Báo cáo xem xét ~.|The students discussed ~./Sinh viên đã thảo luận về ~.|We collected data on ~./Chúng tôi đã thu thập dữ liệu về ~.')
group('research','The paper describes the ~./Bài nghiên cứu mô tả ~.|We repeated the ~./Chúng tôi đã lặp lại ~.|We checked the ~./Chúng tôi đã kiểm tra ~.|The team reviewed the ~./Nhóm đã xem xét lại ~.|We discussed the ~./Chúng tôi đã thảo luận về ~.')
group('trend','The chart shows the ~./Biểu đồ thể hiện ~.|We measured the ~./Chúng tôi đã đo ~.|The table highlights the ~./Bảng làm nổi bật ~.')
specific={}
def batch(key,entries):
 specific[key]=[x.split('/') for x in entries.split('|')]
batch('kitchen','~ the bread./Cắt bánh mì.|~ the onions./Thái nhỏ hành tây.|~ the banana./Bóc vỏ chuối.|~ an egg./Chiên một quả trứng.|~ the water./Đun sôi nước.|We ~ bread./Chúng tôi nướng bánh mì.|~ the fish./Nướng cá trên vỉ.|~ the flour and milk./Trộn bột với sữa.|~ some sugar./Thêm ít đường.|~ the tea./Rót trà.')
batch('action','~ the door./Mở cửa.|~ the window./Đóng cửa sổ.|~ the cart./Đẩy xe.|~ the rope./Kéo dây.|~ the box./Nhấc hộp lên.|I can ~ your bag./Tôi có thể mang túi giúp bạn.|~ my hand./Hãy cầm tay tôi.|~ me a minute./Cho tôi một phút.|Do not ~ the glass./Đừng làm rơi cốc.|Do not ~ the receipt./Đừng vứt biên lai.')
batch('basicverb','I want to ~ a ticket./Tôi muốn mua vé.|They ~ fruit./Họ bán trái cây.|We ~ English./Chúng tôi học tiếng Anh.|I ~ math./Tôi dạy toán.|Can you ~ me?/Bạn giúp tôi được không?|I cannot ~ my keys./Tôi không tìm thấy chìa khóa.|Please ~ here./Hãy đợi ở đây.|I need to ~ my bag./Tôi cần xếp đồ vào túi.|We ~ together./Chúng tôi làm việc cùng nhau.|They ~ houses./Họ xây nhà.')
batch('tech','~ for a word./Tìm một từ.|~ the app./Tải ứng dụng xuống.|~ a photo./Tải một ảnh lên.|~ your work./Lưu bài làm.|~ this page./In trang này.|~ the link./Sao chép đường dẫn.|~ the file./Xóa tệp.|~ me an email./Gửi cho tôi một email.|~ the software./Cập nhật phần mềm.|~ to the internet./Kết nối internet.')
batch('officeverb','Please ~ the date./Vui lòng xác nhận ngày.|Please ~ your resume./Vui lòng đính kèm hồ sơ.|Did you ~ my email?/Bạn đã nhận email của tôi chưa?|Please ~ by noon./Hãy trả lời trước buổi trưa.|We must ~ the budget./Chúng ta phải duyệt ngân sách.|I need to ~ my flight./Tôi cần hủy chuyến bay.|Can we ~ the meeting?/Chúng ta hoãn cuộc họp được không?|Please ~ the call./Vui lòng đổi lịch cuộc gọi.|~ your application online./Nộp đơn trực tuyến.|Please ~ the contract./Hãy xem lại hợp đồng.')
batch('time','I study in the ~./Tôi học vào buổi sáng.|We eat at ~./Chúng tôi ăn lúc trưa.|See you this ~./Chiều nay gặp nhé.|I cook every ~./Tôi nấu ăn mỗi tối.|Stars shine at ~./Sao tỏa sáng ban đêm.|It is ~./Bây giờ là nửa đêm.|Birds sing at ~./Chim hót lúc bình minh.|We arrived at ~./Chúng tôi đến lúc chạng vạng.|I make ~./Tôi làm bữa sáng.|We have ~ at six./Chúng tôi ăn tối lúc sáu giờ.')
batch('time2','Wait a ~./Đợi một giây.|Give me a ~./Cho tôi một phút.|It takes an ~./Việc đó mất một giờ.|I read every ~./Tôi đọc mỗi ngày.|See you next ~./Hẹn gặp tuần tới.|Rent is due each ~./Tiền thuê phải trả mỗi tháng.|We met last ~./Chúng tôi gặp nhau năm ngoái.|Enjoy your ~./Chúc bạn nghỉ lễ vui vẻ.|Have a good ~./Chúc bạn cuối tuần vui vẻ.|We eat ~ outside./Chúng tôi ăn trưa ở ngoài.')
batch('weather','Flowers bloom in ~./Hoa nở vào mùa xuân.|We swim in ~./Chúng tôi bơi vào mùa hè.|Leaves fall in ~./Lá rụng vào mùa thu.|It snows in ~./Tuyết rơi vào mùa đông.|The ~ is strong./Gió thổi mạnh.|A ~ is coming./Một cơn bão đang tới.|I hear ~./Tôi nghe tiếng sấm.|Plants need ~./Cây cần ánh nắng.|How is the ~?/Thời tiết thế nào?|The ~ is rising./Nhiệt độ đang tăng.')
batch('direction','Turn ~ here./Rẽ trái ở đây.|Turn ~ at the bank./Rẽ phải ở ngân hàng.|Look ~ at the sky./Nhìn lên trời.|Walk ~ the stairs./Đi xuống cầu thang.|We drove ~./Chúng tôi lái xe về đông bắc.|Head ~./Đi về phía đông nam.|The wind comes from the ~./Gió thổi từ tây bắc.|We live in the ~./Chúng tôi sống ở phía tây nam.|Come ~ soon./Hãy sớm quay lại.|Take one step ~./Tiến một bước về phía trước.')
batch('numbers','I have ~ sister./Tôi có một chị gái.|I need ~ tickets./Tôi cần hai vé.|We have ~ cats./Chúng tôi có ba con mèo.|A car has ~ wheels./Ô tô có bốn bánh.|Wait ~ minutes./Đợi năm phút.|We need ~ chairs./Chúng ta cần sáu ghế.|There are ~ days in a week./Một tuần có bảy ngày.|I am ~ years old./Tôi tám tuổi.|We have ~ eggs./Chúng tôi có chín quả trứng.|Count to ~./Đếm đến mười.')
batch('portion','I want a ~ of pizza./Tôi muốn một lát pizza.|Take a ~ of cake./Lấy một miếng bánh đi.|Buy a ~ of grapes./Mua một chùm nho.|We need a ~ of bread./Chúng ta cần một ổ bánh mì.|I bought a ~ of chocolate./Tôi đã mua một thanh sô cô la.|I drink a ~./Tôi uống một ly sữa.|I need a ~./Tôi cần một tách trà.|He ate a ~./Anh ấy ăn một bát cơm.|One ~ is enough./Một suất là đủ.|I want a ~./Tôi muốn một món ăn nhẹ.')
batch('net','I received your ~./Tôi đã nhận thư điện tử của bạn.|Read my ~./Đọc tin nhắn của tôi.|Send me the ~./Gửi tôi tấm ảnh.|Watch this ~./Xem video này.|Click the ~./Nhấn vào đường dẫn.|Change your ~./Đổi mật khẩu của bạn.|Open the ~./Mở tệp.|Visit our ~./Truy cập trang web của chúng tôi.|I missed your ~./Tôi đã nhỡ cuộc gọi của bạn.|Install the ~./Cài đặt ứng dụng.')
batch('plan','Check the ~ time./Kiểm tra giờ bay.|Enjoy your ~./Chúc bạn nghỉ vui vẻ.|We planned a ~./Chúng tôi lên kế hoạch cho chuyến đi.|The ~ starts at ten./Cuộc họp bắt đầu lúc mười giờ.|My ~ went well./Buổi phỏng vấn của tôi diễn ra tốt đẹp.|I have an ~./Tôi có một cuộc hẹn.|Our ~ starts soon./Lớp học sắp bắt đầu.|We had a ~./Chúng tôi đã đi dã ngoại.|They hosted a ~./Họ tổ chức tiệc tối.|Book a ~./Đặt một chuyến tham quan.')
batch('read','I wrote a ~./Tôi đã viết thư.|Watch the ~./Xem tin tức.|Tell me a ~./Kể tôi nghe một câu chuyện.|Read this ~./Đọc bài báo này.|I keep a ~./Tôi viết nhật ký.|Leave a ~./Để lại lời nhắn.|I read a ~./Tôi đọc một cuốn tiểu thuyết.|Read the first ~./Đọc chương đầu tiên.|Make a ~./Lập danh sách.|Read the ~./Đọc biển hiệu.')
batch('school','The ~ starts now./Bài học bắt đầu bây giờ.|Finish your ~./Làm xong bài tập về nhà.|We have a ~ today./Hôm nay chúng tôi có bài kiểm tra.|I got a good ~./Tôi được điểm tốt.|Ask a ~./Đặt một câu hỏi.|Check your ~./Kiểm tra câu trả lời của bạn.|I made a ~./Tôi đã mắc lỗi.|Turn the ~./Lật trang.|Sing the ~ song./Hát bài hát bảng chữ cái.|Choose a ~./Chọn một con số.')
batch('taste','The tea is ~./Trà có vị ngọt.|This lemon is ~./Quả chanh này chua.|The soup is ~./Súp cay.|These fries are ~./Khoai tây chiên này mặn.|The coffee tastes ~./Cà phê có vị đắng.|The fruit is ~./Trái cây tươi.|The cookies are ~./Bánh quy giòn.|The sauce is ~./Nước sốt béo ngậy.|The mango is ~./Quả xoài chín.|Dinner was ~./Bữa tối rất ngon.')
batch('body','Wash your ~./Rửa mặt đi.|Turn your ~./Quay đầu lại.|Comb your ~./Chải tóc đi.|Close your ~./Nhắm mắt lại.|One ~ is blocked./Một bên mũi bị nghẹt.|Raise your ~./Giơ cánh tay lên.|Move your ~./Cử động ngón cái.|Point with your ~./Dùng ngón tay chỉ đi.|My ~ hurts./Ngón chân tôi bị đau.|My ~ beats fast./Tim tôi đập nhanh.')
batch('research','The ~ took two years./Nghiên cứu kéo dài hai năm.|Repeat the ~./Lặp lại thí nghiệm.|We collected ~./Chúng tôi thu thập dữ liệu.|Our ~ revealed a trend./Phân tích cho thấy xu hướng.|The ~ was too small./Mẫu quá nhỏ.|We need more ~./Chúng ta cần thêm bằng chứng.|They tested a ~./Họ kiểm định một giả thuyết.|This ~ saves time./Phương pháp này tiết kiệm thời gian.|Check the ~./Kiểm tra phép tính.|The results support our ~./Kết quả củng cố kết luận của chúng tôi.')
batch('trend','There was a slight ~ in sales./Doanh số tăng nhẹ.|The chart shows a steady ~./Biểu đồ cho thấy sự suy giảm đều.|Output reached its ~./Sản lượng đạt mức đỉnh.|The table allows a direct ~./Bảng cho phép so sánh trực tiếp.|A large ~ agreed./Một tỷ lệ lớn đồng ý.|The ~ doubled./Tỷ lệ phần trăm tăng gấp đôi.|The ~ fell to six./Mức trung bình giảm xuống sáu.|We observed a small ~./Chúng tôi thấy một dao động nhỏ.|Economic ~ slowed./Tăng trưởng kinh tế chậm lại.|The ~ was significant./Sự khác biệt đáng kể.')
batch('travel','We took the ~./Chúng tôi đi tàu điện ngầm.|The ~ runs every hour./Xe điện chạy mỗi giờ.|We hired a ~./Chúng tôi thuê xe buýt nhỏ.|I caught the ~./Tôi đã bắt kịp tàu tốc hành.|The ~ leaves at noon./Phà khởi hành lúc trưa.|They hired a ~./Họ thuê ca nô cao tốc.|He owns a ~./Anh ấy sở hữu thuyền buồm.|I ride a ~./Tôi đi xe tay ga.|A ~ passed us./Một xe tải lớn vượt qua chúng tôi.|Take the ~./Hãy đi xe điện đường phố.')
batch('party','Today is my ~./Hôm nay là sinh nhật tôi.|We attended a ~./Chúng tôi dự đám cưới.|Come to my ~./Hãy đến bữa tiệc của tôi.|We celebrate ~ together./Chúng tôi đón Giáng sinh cùng nhau.|Children love ~./Trẻ em thích lễ Halloween.|We watched the ~./Chúng tôi xem pháo hoa.|Blow up the ~./Thổi bóng bay.|Light the ~./Thắp nến sinh nhật.|Send the ~./Gửi thiệp mời.|Join the ~./Tham gia lễ kỷ niệm.')
batch('ent','He plays the ~./Anh ấy chơi kèn saxophone.|She plays the ~./Cô ấy chơi đàn banjo.|I hear an ~./Tôi nghe tiếng đàn xếp.|Sing a ~./Hát một bài đi.|We saw a ~./Chúng tôi xem một vở kịch.|We went to the ~./Chúng tôi đã đến rạp xiếc.|Watch a ~./Xem một bộ phim.|Enjoy the ~./Chúc bạn xem biểu diễn vui vẻ.|The ~ begins soon./Buổi hòa nhạc sắp bắt đầu.|I loved the ~./Tôi rất thích màn biểu diễn.')
batch('business','Please confirm your ~ time./Vui lòng xác nhận giờ đến.|Our ~ was delayed./Giờ khởi hành của chúng tôi bị hoãn.|I made a ~./Tôi đã đặt chỗ.|The ~ is free./Xe đưa đón miễn phí.|Check the revised ~./Kiểm tra lịch trình đã sửa.|We received your ~./Chúng tôi đã nhận đơn đặt chỗ.|The ~ opens today./Hội nghị khai mạc hôm nay.|We arranged a ~./Chúng tôi đã sắp xếp chuyến thăm cơ sở.|The ~ is full./Buổi tập huấn đã kín chỗ.|Join us for the ~./Mời bạn đến tiệc đón tiếp.')
batch('finance','We exceeded our ~./Chúng tôi đã vượt ngân sách.|Is there a delivery ~?/Có phí giao hàng không?|We received your ~./Chúng tôi đã nhận khoản thanh toán.|The firm made a ~./Công ty có lãi.|The storm caused a ~./Cơn bão gây thiệt hại.|Her ~ increased./Lương cô ấy tăng.|The bank approved the ~./Ngân hàng đã duyệt khoản vay.|Travel is a major ~./Đi lại là khoản chi lớn.|We issued a full ~./Chúng tôi đã hoàn tiền đầy đủ.|Members get a ~./Thành viên được giảm giá.')
batch('say','Say ~ to Ben./Hãy chào Ben.|She said ~./Cô ấy chào tôi.|We said ~./Chúng tôi chào tạm biệt.|Tea, ~./Làm ơn cho tôi trà.|Many ~ for your help./Cảm ơn rất nhiều vì bạn đã giúp.|I am ~./Tôi xin lỗi.|~ , I can./Vâng, tôi có thể.|~ , thank you./Không, cảm ơn.|Is that ~?/Như vậy được không?|~ to our home!/Chào mừng bạn đến nhà chúng tôi!')
batch('contact','I called a ~./Tôi đã gọi cho khách hàng.|The ~ requested a refund./Khách hàng yêu cầu hoàn tiền.|We found a new ~./Chúng tôi tìm được nhà cung cấp mới.|The ~ repaired the roof./Nhà thầu đã sửa mái nhà.|The ~ signed the contract./Giám đốc đã ký hợp đồng.|Ask my ~./Hãy hỏi trợ lý của tôi.|Our ~ will call you./Đại diện của chúng tôi sẽ gọi cho bạn.|The ~ took questions./Người thuyết trình đã nhận câu hỏi.|My ~ pays for training./Công ty tôi trả phí đào tạo.|Each ~ has a badge./Mỗi nhân viên có một thẻ.')
batch('modern','The factory uses ~./Nhà máy sử dụng tự động hóa.|We study ~./Chúng tôi nghiên cứu trí tuệ nhân tạo.|Protect your ~ online./Hãy bảo vệ quyền riêng tư trên mạng.|Competition drives ~./Cạnh tranh thúc đẩy đổi mới.|This ~ measures heat./Thiết bị này đo nhiệt.|The ~ connects people./Internet kết nối mọi người.|Clear ~ saves time./Giao tiếp rõ ràng giúp tiết kiệm thời gian.|New ~ can reduce waste./Công nghệ mới có thể giảm rác thải.|Cloud ~ saves space./Lưu trữ đám mây tiết kiệm không gian.|Ships use ~./Tàu sử dụng định vị vệ tinh.')
batch('clinic','Everyone needs access to ~./Mọi người cần được tiếp cận chăm sóc sức khỏe.|Good ~ supports growth./Dinh dưỡng tốt hỗ trợ tăng trưởng.|Regular ~ helps me relax./Vận động thường xuyên giúp tôi thư giãn.|We measured ~./Chúng tôi đo chất lượng giấc ngủ.|The study examined ~./Nghiên cứu xem xét sức khỏe tinh thần.|The report discusses ~./Báo cáo bàn về tiêm chủng.|The ~ was expensive./Việc điều trị tốn kém.|We prepared for an ~./Chúng tôi chuẩn bị cho tình huống khẩn cấp.|The study tracked ~ rates./Nghiên cứu theo dõi tỷ lệ nhiễm trùng.|Music helps me manage ~./Âm nhạc giúp tôi kiểm soát căng thẳng.')
batch('home2','Turn on the ~./Bật quạt lên.|Ring the ~./Rung chuông.|Connect the ~./Kết nối loa.|Pull out the ~./Rút phích cắm.|Locate the ~./Tìm bình chữa cháy.|Hang it on the ~./Treo nó lên móc.|Use a ~./Dùng một chiếc ghim.|Press the ~./Nhấn chuông gọi.|Watch your ~./Cẩn thận bước chân.|This table is made of ~./Bàn này làm bằng gỗ.')
batch('operation','The lift needs ~./Thang máy cần bảo trì.|The ~ starts today./Việc kiểm tra bắt đầu hôm nay.|Road ~ takes months./Làm đường mất nhiều tháng.|The price includes ~./Giá đã gồm lắp đặt.|The factory increased ~./Nhà máy tăng sản lượng.|The office needs ~./Văn phòng cần được vệ sinh.|New staff receive ~./Nhân viên mới được đào tạo.|We reduced ~ costs./Chúng tôi giảm chi phí đóng gói.|The hotel improved ~./Khách sạn đã cải thiện an ninh.|We provide free ~./Chúng tôi cung cấp dịch vụ vận chuyển miễn phí.')
exceptions={'fruit':'I eat ~ daily./Tôi ăn trái cây hằng ngày.','cloud':'Look at the ~./Nhìn đám mây kìa.','gloves':'Wear your ~./Đeo găng tay vào.','hair':'Brush your ~./Chải tóc.','seed':'Plant the ~./Gieo hạt giống.','clean':'I ~ my room./Tôi dọn phòng.','eat':'We ~ at noon./Chúng tôi ăn lúc trưa.','drink':'I ~ water./Tôi uống nước.','lie down':'Please ~ here./Hãy nằm xuống đây.','sleep':'I ~ at night./Tôi ngủ vào ban đêm.','cry':'I sometimes ~./Thỉnh thoảng tôi khóc.','sigh':'I heard her ~./Tôi nghe cô ấy thở dài.','sneeze':'I sometimes ~./Đôi khi tôi hắt hơi.','grape':'Try a ~./Ăn thử một quả nho.','sleep quality':'We measured ~./Chúng tôi đo chất lượng giấc ngủ.','balcony':'We sat on the ~./Chúng tôi ngồi ngoài ban công.','garden':'We sat in the ~./Chúng tôi ngồi trong vườn.','children':'I love my ~./Tôi yêu các con tôi.','feet':'Wash your ~./Rửa chân đi.','can':'Open the ~./Mở lon đi.','straw':'I need a ~./Tôi cần ống hút.','uniform':'I wear a ~./Tôi mặc đồng phục.','skirt':'I like your ~./Tôi thích chân váy của bạn.','helmet':'Wear your ~./Đội mũ bảo hiểm.','glasses':'I wear ~./Tôi đeo kính.','balloon':'Blow up a ~./Thổi một quả bóng bay.','pillow':'I need a ~./Tôi cần một cái gối.','material':'Check the ~./Kiểm tra vật liệu.','jeans':'I wear ~./Tôi mặc quần bò.','frozen':'The lake is ~./Hồ đã đóng băng.','reply':'Please ~ by Friday./Hãy trả lời trước thứ Sáu.','internet':'We use the ~ daily./Chúng tôi dùng Internet hằng ngày.','blanket':'Take a ~./Lấy một chiếc chăn.','parents':'I love my ~./Tôi yêu bố mẹ tôi.','X-ray':'I need an ~./Tôi cần chụp X-quang.','purse':'I found my ~./Tôi tìm thấy ví.','drinkable':'It is ~./Có thể uống được.','English':'I speak ~./Tôi nói tiếng Anh.','sigh':'Do not ~./Đừng thở dài.','rest':'I ~ after lunch./Tôi nghỉ sau bữa trưa.','sweep':'We ~ the floor./Chúng tôi quét nhà.','mop':'We ~ the floor./Chúng tôi lau nhà.','scrub':'We ~ the sink./Chúng tôi cọ rửa bồn.','sit':'Please ~ here./Mời bạn ngồi đây.','hold':'Please ~ my hand./Hãy cầm tay tôi.','hug':'Can I ~ you?/Tôi ôm bạn được không?','point':'Please ~ to the door./Hãy chỉ vào cửa.','kiss':'I ~ my baby./Tôi hôn em bé của mình.','whisper':'I can ~./Tôi có thể nói thầm.','high heels':'She wears ~./Cô ấy đi giày cao gót.','sick':'I feel ~./Tôi thấy mệt.','proud':'I feel ~./Tôi thấy tự hào.','loved':'I feel ~./Tôi thấy mình được yêu thương.','shoe':'Try the ~./Thử giày.','shuttle':'The hotel provides a ~./Khách sạn có xe đưa đón.','floor':'Clean the ~./Lau sàn.','hurt':'I feel ~./Tôi thấy đau.','tissue':'I need a ~./Tôi cần một tờ khăn giấy.','roller skates':'I like my ~./Tôi thích đôi giày trượt patin của mình.','guide dog':'I saw a ~./Tôi thấy một chú chó dẫn đường.','pajamas':'I wear ~./Tôi mặc đồ ngủ.'}
for item in ['croissant','baguette','bagel','pretzel','waffle','donut','cupcake','hamburger','hot dog','taco','burrito']:
 exceptions[item]=['I ordered a ~./Tôi đã gọi một chiếc ~.','Would you like a ~?/Bạn có muốn một chiếc ~ không?','We shared a ~./Chúng tôi chia nhau một chiếc ~.'][len(item)%3]
exceptions.update({'picture':'Hang the ~ here./Treo bức tranh ở đây.','chess':'We play ~ after school./Chúng tôi chơi cờ vua sau giờ học.','understand':'I ~ the question./Tôi hiểu câu hỏi.','applicant':'Each ~ submits a form./Mỗi ứng viên nộp một mẫu đơn.','identification':'Please show your ~./Vui lòng xuất trình giấy tờ tùy thân.','parcel':'Please collect your ~./Vui lòng nhận bưu kiện.','scholarship':'She won a ~./Cô ấy đã giành được học bổng.','emergency':'Call for help in an ~./Hãy gọi trợ giúp trong tình huống khẩn cấp.','mask':'He wears a ~./Anh ấy đeo khẩu trang.','vaccine':'The clinic offers a free ~./Phòng khám cung cấp vắc xin miễn phí.','stethoscope':'The doctor uses a ~./Bác sĩ sử dụng ống nghe.','headquarters':'Our ~ is in London./Trụ sở chính của chúng tôi ở London.','melting':'The ice is ~ rapidly./Băng đang tan nhanh.','tongue':'Show your ~./Thè lưỡi ra.','brick':'We need one more ~./Chúng tôi cần thêm một viên gạch.','goal':'The ball hit the ~./Quả bóng đập vào khung thành.','football':'We watch American ~./Chúng tôi xem bóng bầu dục Mỹ.','half':'I ate ~./Tôi ăn một nửa.','baseball':'We play ~ on Sundays./Chúng tôi chơi bóng chày vào Chủ nhật.','bowling':'We went ~ yesterday./Hôm qua chúng tôi đi chơi bowling.','healthcare':'Everyone needs access to ~./Mọi người cần được tiếp cận dịch vụ y tế.'})
import subprocess
base=Path('pictures.js').read_text('utf-8-sig').split('for(const w of extraWords)')[0]
items=json.loads(subprocess.check_output(['node','-e',base+';console.log(JSON.stringify(picTopics.flatMap(t=>t.words)))']))
items[121].update(icon='🩶',en='gray',ipa='ɡreɪ',vi='xám',example='The sky is gray.')
items[236].update(icon='🌊',en='ocean',ipa='ˈoʊʃən',vi='đại dương',example='The ocean is deep.')
extra=[]
for g,row in enumerate(data[1::2]):
 title,key=data[2*g].split('|')
 assert len(row.split('|'))==10
 for j,entry in enumerate(row.split('|')):
  icon,en,vi=entry.split(' ',2)
  en=en.replace('_',' ')
  if en in exceptions:ex,tr=exceptions[en].split('/')
  elif key in specific:ex,tr=specific[key][j]
  else:
   opts=patterns[key]
   ex,tr=opts[(j+g)%len(opts)]
  ex=ex.replace('~',en).replace('@','an' if en[0].lower() in 'aeiou' else 'a').replace(' ,',',')
  tr=tr.replace('~',vi).replace('\u200c','')
  ex=ex[0].upper()+ex[1:]
  tr=tr[0].upper()+tr[1:]
  assert en.lower() in ex.lower(),(en,ex)
  w=dict(icon=icon,en=en,vi=vi,ipa=' '.join(ipa(k) for k in en.split()),example=ex,translation=tr,title=title,t=30+g,i=j,id=len(items))
  items.append(w);extra.append(w)
from exam_vocab import append_cards
append_cards(items,extra,ipa,custom)
assert len(set(w['en'].lower() for w in items))==len(items)==3000
z=zipfile.ZipFile('twemoji-art.zip')
files={x.split('/')[-1][:-4]:x for x in z.namelist() if '/svg/' in x and x.endswith('.svg')}
pics=[]
for w in items:
 k='-'.join(f'{ord(x):x}' for x in w['icon'])
 if w['en']=='gray':svg=b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle fill="#89909a" cx="18" cy="18" r="18"/></svg>'
 else:svg=z.read(files.get(k) or files[k.replace('-fe0f','')])
 pics.append('data:image/svg+xml;base64,'+base64.b64encode(svg).decode())
Path('picture-art.js').write_text('const pictureArt='+json.dumps(pics),'utf8')
Path('picture-data.json').write_text(json.dumps(items,ensure_ascii=False),'utf8')
Path('picture-extra.js').write_text('const extraWords='+json.dumps(extra,ensure_ascii=False,indent=1),'utf8')
print(len(items))
