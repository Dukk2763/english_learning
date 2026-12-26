# WordNet 3.0. See word-groups.json for the full licence. Rebuild with a local WordNet archive.
import json,zipfile,re
from pathlib import Path
z=zipfile.ZipFile('.test-tools/wn.zip')
verb={}
fixed={}
def records(pos):
 for line in z.read('wordnet/data.'+pos).decode().splitlines():
  if not line[0].isdigit():continue
  h,desc=line.split('|',1)
  cols=h.split()
  words=cols[4:4+2*int(cols[3],16):2]
  yield [x.replace('_',' ') for x in words],desc.strip()
for pos in ['verb','adv','adj','noun']:
 for words,desc in records(pos):
  for x in words:
   if not re.fullmatch('[a-z]+( [a-z]+){1,5}',x):continue
   if re.search(r'\b(sexual|sex|sexuality|vulgar|obscene|offensive|derogatory|vulva|penis|sperm|naked|fuck|shit|piss|bitch|slur|anus|negro|racial|cocaine|heroin|urine|alcoholic|prostitute|homosexual|testicles|genital|intercourse|idiot|suicide|murder)\b',x+' '+desc,re.I):continue
   gloss=desc.split(';"')[0].split('; "')[0]
   if len(gloss)>145 or len(gloss)<5 or x in gloss.lower():continue
   example=next((ex for ex in re.findall('"([^"]+)"',desc) if x in ex.lower()),'')
   if pos=='verb' and re.fullmatch('[a-z]+ (up|down|away|in|out|off|on|along|apart|over|about|through|back|around|across|aside|by|forth|together|forward|behind|after|ahead|under|round|past|into)( (of|on|to|for|with|at|from))?',x):
    verb.setdefault(x,[x,gloss,example])
   elif (pos in ['adv','adj'] and not x.startswith(('more ','less ','most ')) or pos=='verb' and len(x.split())>=3 and re.search(r'\b(the|a|an|one|ones|its|your)\b',x)):
    fixed.setdefault(x,[x,gloss,example])
vi={}
for f in Path('dictionary').glob('?.json'):
 for en,ipa,defs in json.loads(f.read_text('utf8')).values():
  if en in verb or en in fixed:
   vi[en]=defs[0][0]
def select(items):
 a=sorted(items.values(),key=lambda r:(not bool(r[2]),r[0] not in vi,-len(r[0].split()),r[0]))
 print(len(a),len(set(items)&set(vi)))
 return sorted(a[:1000])
a=select(verb)
b=select(fixed)
print(a[:1],b[:1])


assert len(a)==len(b)==1000
# Derivationally related forms (lexical pointer +).
targets={}
links=[]
for pos in ['verb','noun','adj','adv']:
 for line in z.read('wordnet/data.'+pos).decode().splitlines():
  if not line[0].isdigit():continue
  cols=line.split('|')[0].split()
  end=4+int(cols[3],16)*2
  words=cols[4:end:2]
  targets[(pos[0],cols[0])]=words
  for j in range(end+1,end+1+4*int(cols[end]),4):
   if cols[j]!='+':continue
   offset,kind,ids=cols[j+1:j+4]
   i,k=int(ids[:2],16),int(ids[2:],16)
   if i and k:links.append((words[i-1],offset,kind,k-1))
families={}
for w,offset,kind,k in links:
 dst=targets.get((kind,offset),[])
 if k>=len(dst):continue
 other=dst[k]
 if w!=other and w[:3]==other[:3] and all(re.fullmatch('[a-z]{4,15}',t) for t in [w,other]):
  families.setdefault(w,set()).add(other)
common=set()
for f in Path('dictionary').glob('?.json'):
 common.update(json.loads(f.read_text('utf8')).keys())
rel={w:sorted(forms) for w,forms in sorted(families.items()) if w in common and len(forms)>=2}
print(len(rel))
data={'license':z.read('wordnet/LICENSE').decode(),'verbs':a,'expressions':b,'related':rel}
Path('word-groups.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
