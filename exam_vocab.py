from pathlib import Path

# Each row supplies ten cards. Keep the original 1200 IDs stable for saved progress.
templates = """
person|Please contact the ~.|Vui lòng liên hệ với ~.
hr|She asked about the ~.|Cô ấy hỏi về ~.
schedule|We discussed the ~ yesterday.|Hôm qua chúng tôi đã bàn về ~.
do|We need to ~.|Chúng ta cần ~.
adjp|Our new manager is ~.|Quản lý mới của chúng tôi rất ~.
dept|Please contact ~ for details.|Vui lòng liên hệ bộ phận ~ để biết chi tiết.
object|Please check the ~ before you leave.|Hãy kiểm tra ~ trước khi rời đi.
place|Meet me near the ~.|Gặp tôi gần ~ nhé.
doc|Have you checked the ~?|Bạn đã kiểm tra ~ chưa?
discussion|We discussed the ~ at our meeting.|Chúng tôi đã bàn về ~ trong cuộc họp.
adjs|The project is ~.|Dự án hiện ~.
bank|I called the bank about the ~.|Tôi gọi ngân hàng để hỏi về ~.
finance|The chart shows our ~.|Biểu đồ thể hiện ~ của chúng tôi.
shop|Ask the cashier about the ~.|Hãy hỏi thu ngân về ~.
adjitem|This model is ~.|Mẫu này ~.
marketing|Our team discussed the ~.|Nhóm chúng tôi đã thảo luận về ~.
property|Ask the agent about the ~.|Hãy hỏi người môi giới về ~.
shipping|We need details about the ~.|Chúng tôi cần thông tin chi tiết về ~.
travel|Please confirm the ~ by email.|Vui lòng xác nhận ~ qua email.
hotel|I asked the receptionist about the ~.|Tôi hỏi nhân viên lễ tân về ~.
food|Would you recommend the ~?|Bạn có gợi ý tôi chọn ~ không?
freq|We update the list ~.|Chúng tôi cập nhật danh sách ~.
adv|We discussed the matter ~.|Chúng tôi đã thảo luận vấn đề này ~.
study|The report examines ~.|Báo cáo phân tích về ~.
plural|The region has many ~.|Khu vực này có nhiều ~.
learn|I studied ~ in college.|Tôi đã học ~ ở đại học.
the|We discussed the ~ in class.|Chúng tôi đã thảo luận về ~ trên lớp.
trend|The graph shows a clear ~.|Biểu đồ cho thấy rõ ~.
value|Our community values ~.|Cộng đồng của chúng tôi coi trọng ~.
data|Researchers need to ~ the data.|Các nhà nghiên cứu cần ~ dữ liệu.
results|We should ~ the results.|Chúng ta nên ~ kết quả.
idea|Can you ~ this idea?|Bạn có thể ~ ý tưởng này không?
problem|We must ~ the problem.|Chúng ta phải ~ vấn đề này.
prices|Prices may ~ next year.|Giá có thể ~ vào năm sau.
manner|Sales rose ~ in May.|Doanh số tăng ~ trong tháng Năm.
often|I ~ study at home.|Tôi ~ học ở nhà.
time|Demand rose ~.|Nhu cầu tăng ~.
studyadj|We discussed the ~ study.|Chúng tôi thảo luận về nghiên cứu ~.
important|Education is ~.|Giáo dục ~.
plan|The plan seems ~.|Kế hoạch có vẻ ~.
delta|The change was ~.|Sự thay đổi này ~.
info|The information was ~.|Thông tin này ~.
area|They studied the ~ area.|Họ nghiên cứu khu vực ~.
issue|We discussed the ~ issue.|Chúng tôi đã bàn về vấn đề ~.
feel|I felt ~ before the interview.|Tôi cảm thấy ~ trước buổi phỏng vấn.
personadj|My cousin is very ~.|Anh họ tôi rất ~.
town|My hometown is ~.|Quê tôi ~.
trip|The trip was ~.|Chuyến đi này ~.
op|~ public transport should be free.|~ giao thông công cộng nên miễn phí.
join|~, cities need more parks.|~, các thành phố cần thêm công viên.
"""
patterns = {}
for row in templates.strip().splitlines():
    key, en, vi = row.split('|')
    patterns[key] = [(en, vi)]

patterns['study'] += [
    ('Our class learned about ~.', 'Lớp chúng tôi đã học về ~.'),
    ('We need more research on ~.', 'Chúng ta cần nghiên cứu thêm về ~.'),
    ('Her article focuses on ~.', 'Bài viết của cô ấy tập trung vào ~.'),
    ('What do we know about ~?', 'Chúng ta biết gì về ~?'),
]
patterns['do'] += [
    ('Can we ~ today?', 'Hôm nay chúng ta có thể ~ không?'),
    ('They plan to ~.', 'Họ dự định ~.'),
    ('We should ~ soon.', 'Chúng ta nên sớm ~.'),
]

objects = {
    'complete':'the form/mẫu đơn','proofread':'the report/báo cáo','revise':'the plan/kế hoạch',
    'promote':'our services/dịch vụ của chúng ta','renew':'the lease/hợp đồng thuê',
    'terminate':'the contract/hợp đồng','authorize':'the payment/khoản thanh toán',
    'renovate':'the office/văn phòng','repaint':'the walls/tường','measure':'the room/căn phòng',
    'repair':'the machine/máy','replace':'the filter/bộ lọc','unplug':'the printer/máy in',
    'adjust':'the settings/cài đặt','wrap':'the gift/món quà','dispatch':'the goods/hàng hóa',
    'reconfirm':'the date/ngày','serve':'lunch/bữa trưa','install':'the software/phần mềm',
    'restart':'the computer/máy tính','click':'the link/liên kết','paste':'the text/văn bản',
    'verify':'the details/chi tiết','design':'a logo/một biểu trưng','invent':'a new tool/một công cụ mới',
    'assemble':'the parts/các bộ phận','manufacture':'cars/ô tô','evaluate':'the results/kết quả',
    'deliver':'the package/bưu kiện','calculate':'the cost/chi phí',
}

def append_cards(items, extra, ipa, custom):
    custom.update({'thumbtack':'ˈθʌmˌtæk','outbox':'ˈaʊtˌbɑks','barcode':'ˈbɑrˌkoʊd',
        'check-in':'ˈtʃɛkˌɪn','user-friendly':'ˌjuːzɚˈfrɛndli','biofuel':'ˈbaɪoʊˌfjuəl',
        'cybercrime':'ˈsaɪbɚˌkraɪm','numeracy':'ˈnuːmərəsi','ecotourism':'ˈiːkoʊˌtʊrɪzəm',
        'counterargument':'ˈkaʊntɚˌɑrɡjəmənt','record':'rɪˈkɔrd','document':'ˈdɑkjəˌmɛnt',
        'import':'ˈɪmpɔrt','export':'ˈɛkspɔrt','permit':'ˈpɝmɪt','increase':'ɪnˈkriːs'})
    for course in ('toeic','ielts'):
        rows = Path(course+'.txt').read_text('utf-8-sig').splitlines()
        assert len(rows)==90
        for g,row in enumerate(rows):
            title,key,icons,entries=row.split('|')
            icons=icons.replace('\ufe0f','')
            assert len(icons)==len(set(icons))==len(entries.split(';'))==10
            for i,(icon,entry) in enumerate(zip(icons,entries.split(';'))):
                en,vi=entry.split(' ',1)
                en=en.replace('_',' ')
                opts=patterns[key]
                ex,tr=opts[(g+i)%len(opts)]
                if key=='freq' and (g==82 or i>=6):
                    ex,tr='We will meet ~.','Chúng ta sẽ gặp nhau ~.'
                if key=='op' and i<3:
                    ex,tr='~, public transport should be free.','~, giao thông công cộng nên miễn phí.'
                if en=='in recent years':
                    ex,tr='Demand has risen ~.','Nhu cầu đã tăng ~.'
                if en=='never':
                    tr='Tôi không bao giờ học ở nhà.'
                if en=='delivery address':
                    ex,tr='Please confirm the ~.','Vui lòng xác nhận ~.'
                a,b=objects[en].split('/') if en in objects else ('','')
                ex=ex.replace('~',(en+' '+a).strip())
                tr=tr.replace('~',(vi+' '+b).strip())
                card=dict(icon=icon,en=en,vi=vi,ipa=' '.join(ipa(k) for k in en.split()),
                    example=ex[0].upper()+ex[1:],translation=tr[0].upper()+tr[1:],
                    title=course.upper()+' · '+title,t=len(items)//10,i=i,id=len(items))
                items.append(card)
                extra.append(card)
