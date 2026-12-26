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
Path('academic.js').write_text('// Stanford SQuAD v1.1 and Wikipedia contributors. Selection and annotated adaptation, CC BY-SA 4.0. https://rajpurkar.github.io/SQuAD-explorer/\nconst academicBank='+json.dumps([listening,reading],ensure_ascii=False,separators=(',',':'))+';\n','utf8')
