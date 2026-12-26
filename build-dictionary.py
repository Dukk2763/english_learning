"""Convert Skypedia's dictionary_en_vi.db to per-letter CC BY-SA 4.0 JSON files."""
import json, sqlite3, sys
from pathlib import Path
from collections import defaultdict
db=sqlite3.connect(Path(sys.argv[1]).resolve().as_uri()+'?immutable=1',uri=True)
db.execute('pragma trusted_schema=off')
out=Path('dictionary')
out.mkdir(exist_ok=True)
ipa={}
for i,v in db.execute('select word_id,ipa from pronunciations order by id'):
    ipa.setdefault(i,v)
groups=defaultdict(dict)
for i,en,vi,ex in db.execute("""select w.id,w.word,d.definition,wd.example
 from words w join word_definitions wd on w.id=wd.word_id
 join definitions d on d.id=wd.definition_id
 where w.lang_code='en' and d.definition_lang='vi' order by wd.id"""):
    key=' '.join(en.lower().replace('’',"'").split())
    if not key or not vi.strip(): continue
    group=groups[key[0] if 'a'<=key[0]<='z' else 'other']
    entry=group.setdefault(key,[en,ipa.get(i,''),[]])
    if key=='abandon' and vi.strip()=='Bộm (nhiếp ảnh)': continue
    pair=[vi.strip(),ex or '']
    if pair not in entry[2]: entry[2].append(pair)
for name,group in groups.items():
    (out/(name+'.json')).write_text(json.dumps(group,sort_keys=True,ensure_ascii=False,separators=(',',':')),'utf8')
print(sum(map(len,groups.values())),sum(len(e[2]) for g in groups.values() for e in g.values()),len(groups))
