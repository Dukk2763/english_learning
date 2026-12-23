from pathlib import Path
from exam_vocab import objects

actions=[('I promised to ~ before lunch.','Tôi đã hứa sẽ ~ trước bữa trưa.'),
 ('Is there enough time to ~?','Liệu có đủ thời gian để ~ không?'),
 ('We had to ~ at the last minute.','Chúng tôi phải ~ vào phút chót.'),
 ('Would it be possible to ~ this week?','Liệu tuần này có thể ~ được không?'),
 ('My first task was to ~.','Nhiệm vụ đầu tiên của tôi là ~.'),
 ("I'd rather ~ now than wait until tomorrow.",'Tôi muốn ~ ngay hơn là đợi đến ngày mai.'),
 ('She showed us how to ~.','Cô ấy chỉ chúng tôi cách ~.'),
 ('What made you decide to ~?','Điều gì khiến bạn quyết định ~?'),
 ('Please remind me to ~ after the meeting.','Họp xong nhớ nhắc tôi ~ nhé.'),
 ("Let's ~ while we're here.",'Nhân tiện ở đây mình hãy ~ nhé.')]
def update(items):
    scenes={}
    for row in Path('scenes.txt').read_text('utf-8-sig').splitlines():
        topics,*parts=row.split('|')
        assert len(parts)%2==0
        for group in topics.split():
            bounds=list(map(int,group.split('-')))
            for t in range(bounds[0],bounds[-1]+1):
                scenes[t]=list(zip(parts[::2],parts[1::2]))
    overrides={}
    for row in Path('examples-specific.txt').read_text('utf-8-sig').splitlines():
        word,en,vi=row.split('|')
        overrides[word]=(en,vi)
    for w in items:
        i,t,word,meaning=w['i'],w['t'],w['en'],w['vi']
        opts=scenes.get(t,actions)
        ex,tr=opts[(i+t)%len(opts)]
        if word in overrides:
            ex,tr=overrides.pop(word)
        elif t not in scenes:
            assert t>=120,t
            if word in objects:
                a,b=objects[word].split('/')
                word+=' '+a
                meaning+=' '+b
        ex=ex.replace('~',word).replace('@','an' if word[0].lower() in 'aeiou' else 'a')
        tr=tr.replace('~',meaning)
        assert w['en'].lower() in ex.lower() and ex!=w['example'],w
        w.update(example=ex[:1].upper()+ex[1:],translation=tr[:1].upper()+tr[1:])
    assert not overrides,overrides
