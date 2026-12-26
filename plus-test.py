import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:4388/hoc')
 print(errors,flush=True)
 ev=p.evaluate
 print(ev('[tests.length,deck.length,menu.length,document.body.innerText.slice(0,70)]'))
 for k in ev('menu.map(x=>x[0])'):
  ev('lab("'+k+'")')
  print(k,ev('document.documentElement.scrollWidth'))
  assert ev('document.documentElement.scrollWidth<=innerWidth'),k
 assert ev("wordData.awl.length===570&&picWords.every(w=>wordData.examples[w.en.toLowerCase()]?.length)")
 ev("lab('writing')")
 assert ev("Array.from(document.querySelectorAll('article')).every(a=>wordCount(a.textContent)>=250)")
 assert ev("picWords.every(w=>{const k=w.en.toLowerCase();return (wordData.labels[k]||wordData.lex[k]?.length)&&wordData.examples[k].some(x=>x[0].toLowerCase()!==w.example.toLowerCase())})")
 ev('''()=>{for(let i=0;i<44;i++){ipaPage(i);if(!currentPlus.options.includes(currentPlus.target))throw Error(i)}
 for(let target of targets){learning.plan={target,minutes:40,length:90,level:'Đã có nền',start:dayKey()};for(let i=1;i<=90;i++)plan(i)}
 toggleDay(90);if(!learning.plan.checked[90])throw Error('plan')
 lab('dialog',99,1);checkPlus(currentPlus.target)
 lab('parts',18,0);checkPlus(currentPlus.target)
 studio('speaking',19,2)}''')
 p.reload()
 assert 'Speaking' in p.locator('main').inner_text()
 ev('flashHome(1);beginCards(145);rateCard(true);lookupBox("apple")')
 assert p.locator('#matches').inner_text()
 p.locator('#quick').click()
 assert ev('popup.open && getComputedStyle(document.querySelector(".dictHead>div")).display==="flex"')
 p.mouse.click(2,5)
 assert not ev('popup.open')
 ev('lookupBox("candy")')
 assert 44<=ev('el("clearQuery").offsetHeight')<=48
 p.locator('#clearQuery').click()
 assert ev('popup.open && !el("quick").value')
 p.locator('.dictTitle button').click()
 assert not ev('popup.open')
 ev('lab("sentences",499,3);checkPlus(currentPlus.target)')
 assert 'Chính xác' in p.locator('#resultPlus').inner_text()
 ev('''()=>{for(let i=0;i<100;i++)for(const k of ['read','dialog']){
 storyPage(i,0,k); if(currentPlus.options.length!==3)throw Error(i)}
 for(let t=0;t<20;t++)for(let j=0;j<partGroups(t).length;j++){if(!isToe(t)&&j===3)continue;partRun=null;partPage(t,j);if(!partRun&&(isToe(t)||t>=4||j<3))throw Error(t)}
 for(const [i,t] of tests.entries()){
 const a={answers:[]}
 for(const [si,s] of t.sections.entries()){
 let count=0; a.answers[si]={}
 for(const b of s.blocks){
 if((b.originId??i)>=4&&si===1&&!isToe(i))for(const q of b.qs)if(!q.o.length&&!b.body.toLowerCase().includes(q.a.toLowerCase()))throw Error(q.p)
 if(b.start!==count)throw Error('index')
 if(b.audio&&b.recording){
 const src=b.originId??i; if(b.recording!==(src>=4?'set-':'')+src+'-'+s.blocks.indexOf(b))throw Error('audio '+i)}
 b.qs.forEach(q=>{if(si<2&&q.o.length&&(!q.o.includes(q.a)||new Set(q.o).size!==q.o.length))throw Error([i,q.p,q.o]);a.answers[si][count++]=q.a})
 }
 if(count!==s.n||si<2&&mark(i,a,si)!==count)throw Error('score')
 }
 }
 }''')
 assert ev('new Set(tests.filter((_,i)=>!isToe(i)).map(t=>t.sections[2].blocks[1].qs[0].p)).size===10')
 assert ev('new Set(tests.slice(4,20).filter(t=>t.sections.length===2).flatMap(t=>t.sections[1].blocks.slice(0,30).map(b=>b.qs[0].p))).size===240')
 for i in (4,5,18,19,20,21,38,39):
  ev('openExam('+str(i)+',true);beginSection()')
  assert p.locator('#listen').count()
  ev('haltExam()')
 p.goto('http://localhost:4388/hoc/settings/0/0')
 ev('navigator.serviceWorker.ready.then(()=>true)')
 p.context.set_offline(True)
 p.goto('http://localhost:4388/hoc/grammar/1/0')
 assert 'Sửa câu sai' in p.locator('main').inner_text()
 assert not errors,errors
 print('Plus OK')
 b.close()
