import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome')
 page=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,service_workers='block')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto(sys.argv[1],timeout=90000)
 def run(js):
  return page.evaluate('()=>{'+js+'}')
 assert len(run("""let out=[];function verify(name){let b=main.querySelector('.proofLink');if(!b)throw Error(name+' missing '+main.innerText.slice(-110));b.click();let mark=main.querySelector('mark.readProof');if(!mark)throw Error(name);out.push(name+' '+mark.textContent.slice(0,16));main.querySelector('.proofBack').click()}
for(let i of [0,99]){lab('read',i);checkPlus(currentPlus.target);verify('story'+i)}
for(let i of [0,15]){lab('scores',i,3);checkPlus(currentPlus.target);verify('band'+i)}
lab('parts',0,6);checkPlus(currentPlus.target);verify('part')
zeroStart(36);zeroCheck(0);verify('zero')
id=lessons.findIndex(l=>l.passage);start();answer(0);verify('lesson')
for(let i of [0,120,200]){usageQuiz(2000+i);checkPlus(currentPlus.target);verify('skill'+i)}
return out"""))==10
 sources=run(r"""const seen=new Set()
let missing=0,ng=0
function check(text,qs,html=readingMarkup(text)){
 const article=document.createElement('article')
 article.innerHTML=html
 const lines=evidenceLines(article)
 for(const q of qs){
  const found=reviewedEvidence(lines,q.p)
  if(q.e?.startsWith('Dẫn chứng “')&&q.p.endsWith('(ONE WORD)')&&!lines.some(x=>q.e.startsWith('Dẫn chứng “'+x.body+'”')))throw Error('Bad quote '+q.e)
  if(q.p.startsWith('Potential members also need directions')&&!evidenceMatch(lines,q).line.body.includes('to the start'))throw Error('Wrong start')
  if(q.p==='More popular channel?'&&!evidenceMatch(lines,q).line.body.includes('three to one'))throw Error('Missing ratio')
  if(found)seen.add(JSON.stringify([lines[0].body.slice(0,38),q.p]))
  if(/^(true|false|not given)$/i.test(q.a)&&!found)throw Error('Unreviewed: '+q.p)
  if(/^not given$/i.test(q.a)){
   ng++
   if(!found)throw Error('Not Given missing: '+q.p)
   const holder=document.createElement('div')
   addProof(article,holder,q)
   if(!holder.querySelector('.contextOnly'))throw Error('no caveat')
  }
 }
}
let remixed=0
tests.forEach((t,i)=>t.sections[1].blocks.forEach((b,j)=>{
 if(!b.body)return
 const before=ng
 check(b.body,b.qs.map((q,n)=>({...q,gap:n+1})))
 if(t.remix)remixed+=ng-before
}))
readingSet.forEach((g,i)=>{if(!g.text.startsWith('Choose the best word'))check(g.text,g.cards)})
lessons.forEach((l,i)=>{if(l.passage)check(l.passage,l.q.map(([p,o,e])=>({p,a:o.split('/')[0],e})))})
scoreBands.forEach((b,i)=>b.sections.forEach((s,j)=>{if(j%3===2)check(s.text,s.questions,escapeText(s.text))}))
for(let [i,g] of fieldQuizzes)if(!g.listen&&g.text)check(g.text,g.cards)
for(let [n,bank] of [originalPapers,thptPractice].entries())for(let [y,{items,key}] of Object.entries(bank)){let qs,go=()=>{};items.forEach(([p,opts,c,b,e],i)=>{if(b){go();qs=[];go=()=>check(b,qs,schoolReading(b,items,i))}if(qs)qs.push({p,a:opts['ABCD'.indexOf(key[i])],e:n?c:e,gap:i+1,anchor:n?'':schoolAnchors[(y-2000)*100+i+1]})});go()}

const errors=readingSources.filter(v=>!seen.has(JSON.stringify(v.slice(0,2))))
if(errors.length)throw Error(errors.length+' stale references '+JSON.stringify(errors.slice(0,2)))
return [seen.size,ng-remixed,remixed]""")
 assert sources[1:]==[59,34],sources
 print('Source anchors and Not Given:',sources)
 for original in (True,False):
  stats=run("""let out=[];for(let year=2017;year<=2026;year++){schoolPaper(year,false,ORIGINAL);el('startSheet').click();el('submitSheet').click();let links=[...main.querySelectorAll('.proofLink')];out.push([year,main.querySelectorAll('.sheetNote:has(.proofLink)').length]);for(const b of links){b.click();let mark=main.querySelector('mark.readProof');if(!mark)throw Error(year);main.querySelector('.proofBack').click()}}return out""".replace('ORIGINAL',str(original).lower()))
  assert [n for _,n in stats]==[20,20,18,17,17,17,17,17,35,35],stats
 print('THPT and skills OK')
 counts=run("""let stats=[],bad=[];for(let t=0;t<tests.length;t++){examId=t;session={answers:[{},{}],submitted:[true,true]};main.innerHTML='<div id="review"></div>';review(1);let links=[...main.querySelectorAll('.proofLink')];stats.push(main.querySelectorAll('.review:has(.proofLink)').length);for(let b of links){if(!b.textContent.includes('Đoạn'))throw Error(t);let det=b.closest('details');det.open=true;b.click();if(!det.querySelector('mark.readProof'))throw Error(t+' mark');det.querySelector('.proofBack').click();det.open=false}}return stats""")
 assert len(counts)==40 and sum(counts[:20])==1100 and sum(counts[20:])==1100,counts
 print('TOEIC and IELTS OK')
 run('localStorage.clear()')
 page.goto(sys.argv[1],timeout=90000)
 page.reload(timeout=90000)
 run('schoolPaper(2025,false,true);el("startSheet").click()')
 assert not page.locator('.proofLink').count()
 page.locator('#submitSheet').click()
 link=page.locator('#item26 .proofLink').first
 assert 'Đoạn 3' in link.inner_text()
 link.tap()
 page.locator('mark.readProof').first.wait_for()
 assert '[III]' in page.locator('mark.readProof').first.inner_text()
 assert page.locator('mark.readProof').first.bounding_box()['y']<568
 page.locator('.proofBack').tap()
 assert not page.locator('mark.readProof').count()
 assert run('return document.documentElement.scrollWidth<=innerWidth')
 run('schoolPaper(2022,false,true);el("startSheet").click()')
 page.locator('#submitSheet').click()
 links=page.locator('#item39 .proofLink')
 assert links.count()==2
 for i,phrase in enumerate(['These things, they argue','Many ‘real’ artists']):
  links.nth(i).tap()
  assert phrase in page.locator('mark.readProof').first.inner_text()
  page.locator('.proofBack').tap()
 assert not errors,errors
 print('Mobile highlight and return OK')
 browser.close()
