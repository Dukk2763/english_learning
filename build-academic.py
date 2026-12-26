"""Build compact listening and reading practice from Stanford SQuAD v1.1 train (CC BY-SA 4.0)."""
import json,re,sys
from pathlib import Path
data=json.loads(Path(sys.argv[1]).read_text('utf8'))['data']
used=set()
def candidates(lo,hi):
    for article in data:
        title=article['title'].replace('_',' ')
        if title in used:continue
        for p in article['paragraphs']:
            text=p['context']
            if not lo<=len(text.split())<=hi or re.search(r'[\[\]{}<>]|citation needed|https?:|\b(?:rape|porn|suicide|sex|murder|massacre|torture)\b',text,re.I):continue
            if not re.match('[A-Z]',text) or not text.endswith('.'):continue
            cards=[]
            for item in p['qas']:
                q=item['question'].strip()
                entry=item['answers'][0]
                a=entry['text'].strip()
                if not q.endswith('?') or not q[0].isupper() or len(q.split())<5:continue
                if len(a.split())>3 or not a or a.lower() in q.lower() or a.lower() in ('he','it','they','she'):continue
                if re.search(r'[^a-zA-Z0-9 ,’\'-]',a) or a[-1]==',':continue
                start=entry['answer_start']
                line=text[text.rfind('. ',0,start)+2 if '. ' in text[:start] else 0:].split('. ')[0]
                if a not in line or len(line)<22 or any(c['a'].lower()==a.lower() for c in cards):continue
                line=line.strip().rstrip('.')
                tip='Tìm tên người hoặc tổ chức' if q.startswith('Who') else 'Đối chiếu mốc thời gian' if re.search(r'when|year|century',q,re.I) else 'Xác định địa điểm' if q.startswith('Where') else 'Đối chiếu số lượng và đơn vị' if q.startswith('How many') else 'Đối chiếu chi tiết được hỏi'
                note=f'{tip} trong câu “{line}.” Phần cần điền là “{a}” ({len(a.split())} từ hoặc số). Chỉ lấy thông tin ứng với câu hỏi, không chép cả câu.'
                cards.append(dict(i=len(cards),p=q,a=a,example=a,note=note,o=[]))
                if len(cards)==3:break
            if len(cards)==3:
                used.add(title)
                yield dict(name=title,text=text,course=2,cards=cards,source=article['title'])
                break
import itertools
listening=list(itertools.islice(candidates(55,105),92))
reading=list(itertools.islice(candidates(115,220),100))
print(len(listening),len(reading))
assert len(listening)==92 and len(reading)==100
def review(t,index):
    text=t['text']
    for j,q in enumerate(t['cards']):
        if 'Saar Protectorate' in q['p']:
            q.update(p='In which year did the Saar Protectorate rejoin the Federal Republic?',a='1957',example='1957',
                     note='“In 1957, the Saar Protectorate rejoined the Federal Republic as the Saarland.” Đừng nhầm với năm 1990, mốc thống nhất nước Đức ở câu tiếp theo.')
            continue
        prompt=' '.join(q['p'].split())
        a=q['a']
        # Keep the sentence containing the selected source span, including abbreviated names.
        line=q['note'].split('“',1)[1].split('.” Phần')[0]
        if not line or line not in text or a not in line:raise ValueError(prompt)
        stop={'does','were','which','what','their','they','this','from','that','with','when','where','many','much','first','have','been','into','about','there','after','than','called','year','before','during','used','would','could','these','most','also','according','text','some','other','people'}
        anchors=[w for w in re.findall(r"[\w-]{4,}",prompt) if w.lower() not in stop and w.lower() in line.lower() and w.lower() not in a.lower()]
        anchors=list(dict.fromkeys(anchors))
        start=line.index(a)
        left=' '.join(line[:start].split()[-5:])
        right=' '.join(line[start+len(a):].split()[:5])
        excerpt=' '.join([left,a,right]).strip().replace(' ,',',').replace(' .','.')
        q['p']=prompt
        if not anchors or (j==1 and index%3!=0):
            # A gap with verbatim context is safer than a question weakly aligned to the source.
            q['p']=line.replace(a,'____',1)+'.'
            if left and right:
                detail=f'Giữa “{left}” và “{right}” là “{a}”.'
            elif left:detail=f'Sau cụm “{left}”, bài dùng “{a}” để hoàn thành ý.'
            else:detail=f'Phần mở đầu cần điền là “{a}”, ngay trước “{right}”.'
            q['note']=detail+' Đọc lại cả câu: “'+line+'.”'
        else:
            cue='” và “'.join(sorted(anchors,key=len,reverse=True)[:2])
            if re.search(r'\b(when|year|century|date)\b',prompt,re.I):
                dates=[v for v in re.findall(r'\b(?:1[0-9]{3}|20[0-9]{2})\b',text) if v not in a]
                reason=f'Mốc gắn với “{cue}” là “{a}”.'
                if dates and re.fullmatch(r'\d{4}',a):reason+=f' Mốc {dates[0]} cũng xuất hiện nhưng không trả lời câu hỏi này.'
            elif prompt.startswith(('How many','How much','What percentage')):
                reason=f'Đề hỏi lượng hoặc tỷ lệ liên quan đến “{cue}”. Đối chiếu “{excerpt}” để giữ đúng đơn vị và phạm vi.'
            elif prompt.startswith('Who'):
                reason=f'Tìm người hoặc nhóm gắn với “{cue}”. Đoạn “{excerpt}” xác định tên cần lấy là “{a}”.'
            elif prompt.startswith('Where'):
                reason=f'Câu hỏi yêu cầu địa điểm. Chi tiết “{cue}” nằm trong câu xác định vị trí “{a}”.'
            else:
                reason=[f'Dùng “{cue}” để định vị thông tin. Phần trả lời nằm trong cụm “{excerpt}”.',f'Đối chiếu “{cue}” trong câu hỏi với “{excerpt}”. Phần cần giữ lại là “{a}”.',f'Chi tiết quyết định là “{excerpt}”. Đề đã cho “{cue}”, nên chỉ cần viết “{a}”.'][index%3]
            q['note']=reason+' Bằng chứng: “'+line+'.”'
for index,t in enumerate(listening+reading):review(t,index)
Path('academic.js').write_text('// Stanford SQuAD v1.1 and Wikipedia contributors. Selection and annotated adaptation, CC BY-SA 4.0. https://rajpurkar.github.io/SQuAD-explorer/\nconst academicBank='+json.dumps([listening,reading],ensure_ascii=False,separators=(',',':'))+';\n','utf8')
