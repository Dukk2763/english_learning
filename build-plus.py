from pathlib import Path
from zipfile import ZipFile
import json,re,collections
root=Path('.test-tools')
cards=json.loads(Path('picture-data.json').read_text('utf8'))
words={w['en'].lower() for w in cards}
awl=(root/'awl.txt').read_text().splitlines()
assert len(set(awl))==570
words.update(awl)
wn=ZipFile(root/'wn.zip')
lex=collections.defaultdict(list)
files={k:wn.read('wordnet/data.'+v) for k,v in zip('nvar',['noun','verb','adj','adv'])}
files['s']=files['a']
for pos,part in zip('nvar',['noun','verb','adj','adv']):
    data=files[pos]
    for line in wn.read('wordnet/index.'+part).decode().splitlines():
        if line.startswith(' '):continue
        fields=line.split()
        word=fields[0].replace('_',' ')
        if word not in words:continue
        for rank,raw in enumerate(fields[-int(fields[2]):][:6]):
            offset=int(raw)
            body,gloss=data[offset:data.index(b'\n',offset)].decode().split('|',1)
            f=body.split()
            n=int(f[3],16)
            names=[f[j].replace('_',' ') for j in range(4,4+2*n,2)]
            opp=[];fam=[]
            for j in range(5+2*n,len(f)-3,4):
                if f[j] not in ('!','+') or f[j+2] not in files:continue
                source=int(f[j+3][:2],16)
                if not source or names[source-1].lower()!=word:continue
                start=int(f[j+1]);k=int(f[j+3][2:],16)
                linked=files[f[j+2]]
                related=linked[start:linked.index(b'\n',start)].decode().split()[2+2*k].replace('_',' ')
                (opp if f[j]=='!' else fam).append(related)
            if rank and not (opp or fam or len(names)>1):continue
            if sum(row[0]==part for row in lex[word])>=3:break
            lex[word].append([part,gloss.split(';')[0].strip(),[x for x in names if x.lower()!=word][:4],opp,fam])
examples=collections.defaultdict(list)
pairs=[]
phrases=collections.defaultdict(collections.Counter)
stop=set("i it its my your is are the this that you his her a an and or to at in be of he she me can did do was had have has it's their for as they our we not no what on there with him would if will so very from don't by when about".split())
blocked=re.compile(r'\b(kill|sex|suicide|rape|gun|naked|fuck|shit|bitch|hate|murder|drunk|die|dead|stupid|ugly|idiot|blood|shoot|drug|bomb|war|death|hell|ass|assault|slut|breast|nude|stab|died|damn|cancer|prison|fat|racist|hit|slave|abuse|alcohol)\w*\b',re.I)
for lang in ('vie','fra','deu'):
    for line in ZipFile(root/(lang+'.zip')).read(lang+'.txt').decode().splitlines():
        s,v,attr=line.split('\t')[:3]
        if len(s)>115 or len(s.split())<4 or blocked.search(s) or '<' in s:continue
        if lang=='vie' and 5<=len(s.split())<=10 and not re.search(r'\b(Tom|Mary|Boston|John)\b',s) and len(pairs)<3000:pairs.append([s,v,attr])
        tokens=re.findall("[a-z0-9'-]+",s.lower())
        for x,y in zip(tokens,tokens[1:]):
            if x in stop or y in stop or x+' '+y not in s.lower():continue
            for term in (x,y):
                if term in words:phrases[term][x+' '+y]+=1
        for j,k in enumerate(tokens):
            for end in range(j+1,min(len(tokens),j+5)+1):
                x=' '.join(tokens[j:end])
                if x not in words or x not in s.lower() or len(examples[x])>=2:continue
                if not examples[x] or examples[x][-1][0]!=s:examples[x].append([s,v if lang=='vie' else '',attr])
seen=set();selected=[]
for a in sorted(pairs,key=lambda p:len(p[0])):
    if a[0] not in seen and len(selected)<500:
        selected.append(a);seen.add(a[0])
assert len(selected)==500
# Reuse a different curated context for expressions missing from the corpus.
from card_examples import objects
scenes={}
for line in Path('scenes.txt').read_text('utf-8-sig').splitlines():
    groups,*parts=line.split('|')
    for group in groups.split():
        t=group.split('-')
        for idx in range(int(t[0]),int(t[-1])+1):scenes[idx]=parts[::2]
for w in cards:
    key=w['en'].lower()
    examples[key]=[x for x in examples[key] if x[0].lower()!=w['example'].lower()]
    if examples[key]:continue
    t=w['t']
    en=w['en']
    opts=scenes.get(t,['Could you ~ before we leave?','When would be a good time to ~?'])
    if t not in scenes and en in objects:en+=' '+objects[en].split('/')[0]
    for tmpl in reversed(opts):
        s=tmpl.replace('~',en).replace('@','an' if en[0].lower() in 'aeiou' else 'a')
        if s.lower()!=w['example'].lower() and 'in a urban' not in s and 'at evening' not in s:
            examples[key].append([s,'','Lingo · câu luyện theo mẫu']);break
    if not examples[key]:
        fallback={
            'statistical':'The report contains a statistical analysis of school attendance.',
            'gradual':'We noticed a gradual improvement in our listening skills.',
            'wooded':'We followed a path through a wooded valley.',
            'moreover':'The bus costs less. Moreover, it stops right outside the office.',
            'in conclusion':'In conclusion, the benefits outweigh the initial costs.'}
        examples[key].append([fallback[key],'','Lingo'])
# Contextual alternatives and phrase types for expressions outside WordNet.
for line in Path('context-lines.txt').read_text('utf-8-sig').splitlines():
    term,sentence=line.split('|')
    assert term in sentence.lower()
    examples[term]=[[sentence,'','Lingo']]
labels={}
for card in cards:
    k=card['en'].lower()
    if lex.get(k):continue
    t=card['t']
    label='Danh từ'
    if ' ' in k:
        label='Cụm danh từ'
        if t in (66,72,126,127,138,141,142,147,154,159,163,166,169,172,177,184,190,193,197,199,204,207,208,270,298,299) or 274<=t<=281:label='Cụm động từ'
        if t in (85,202,203,284,296,297):label='Cụm trạng ngữ'
        if t in (160,286) or k=='brand new':label='Cụm tính từ'
        if k=='on sale':label='Cụm giới từ'
    if k in ('crunchy','canceled'):label='Tính từ'
    labels[k]=label
usage={}
for row in Path('usage.txt').read_text(encoding='utf-8-sig').splitlines():
    term,line=row.split('|')
    before,rest=line.split('[')
    collocation,after=rest.split(']')
    assert term in collocation.lower()
    usage[term]=collocation
    examples[term]=[[before+collocation+after,'','Lingo']]
for row in Path('review-examples.txt').read_text('utf8').splitlines():
    term,line=row.split('|')
    assert term in words and term in line.lower()
    examples[term]=[[line,'','Lingo']]
relations={}
for row in Path('relations.txt').read_text(encoding='utf8').splitlines():
    term,near,opposite,family,phrase=row.split('|')
    assert term in words and term not in relations
    relations[term]=[near,opposite,family,phrase]
Path('lexicon.js').write_text('const wordData='+json.dumps(dict(relations=relations,usage=usage,labels=labels,awl=awl,phrases={k:[x for x,n in v.most_common(4) if n>=3] for k,v in phrases.items()},lex=lex,examples=examples,pairs=selected,license=wn.read('wordnet/LICENSE').decode()),ensure_ascii=False),'utf8')
print(len(lex),len(examples))
