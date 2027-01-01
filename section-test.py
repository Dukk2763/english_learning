import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport=dict(width=320,height=650),has_touch=True,is_mobile=True,service_workers='block')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.set_default_timeout(12000)
 url=sys.argv[1]
 p.route('**/academic.js',lambda r:r.abort(),times=1)
 p.route('**/skills-bank.js',lambda r:r.abort(),times=1)
 p.goto(url,timeout=90000)
 ev=p.evaluate
 for c in range(3):
  ev('c=>practicePage(c)',c)
  p.locator('.practiceLink').tap()
  p.get_by_text('Writing · 100',exact=True).wait_for()
  assert ev('location.href.includes("ky-nang/"+'+str(c)+')')
  p.get_by_text('Writing · 100',exact=True).tap()
  assert p.locator('main button.item').count()==10
 ev('vocabulary()')
 print(ev("el('results').innerText.split('\\n')[0]"))
 p.locator('#search').fill('flag down a taxi')
 assert p.locator('#results details').count()>=1
 ev('openExam(2,true)')
 def select(i):
  if p.locator('.switchPanel').count():p.locator('.switchPanel summary').tap()
  p.locator('[data-section="'+str(i)+'"]').tap()
 def start():
  p.locator('button[onclick="beginSection()"]').tap()
 select(1);start()
 ev("jump(1);setAnswer(current().blocks[1].start,'apple');flag(current().blocks[1].start);session.end-=85000;saveAttempt()")
 select(2)
 time=ev('session.paused[1].ms')
 start()
 p.locator('textarea').fill('A test draft.')
 p.reload(timeout=90000)
 assert p.locator('textarea').input_value()=='A test draft.'
 select(1);start()
 assert ev("session.bi===1&&session.answers[1][current().blocks[1].start]==='apple'&&session.flags['1-'+current().blocks[1].start]")
 assert abs(ev('session.end-Date.now()')-time)<5000
 select(2);start()
 assert p.locator('textarea').input_value()=='A test draft.'
 ev('finishSection()')
 assert ev('!session.done&&session.submitted[2]&&session.si===3')
 select(0);start()
 ev('finishSection()')
 assert ev('session.si===1&&!session.done')
 start();ev('finishSection()')
 assert ev('session.si===3&&!session.done')
 start();ev('finishSection()')
 assert ev('session.done')
 print(ev("""()=>{
  for(const [i,t] of tests.entries()){
   openExam(i,true)
   switchSection(1);beginSection();setAnswer(0,'test')
   switchSection(0);beginSection()
   session.end=Date.now()-1;tick()
   if(session.si!==1||!session.submitted[0])throw Error('time '+i)
   beginSection()
   if(session.answers[1][0]!=='test')throw Error('lost '+i)
   if(document.documentElement.scrollWidth>innerWidth)throw Error('wide '+i)
   haltExam()
  }
  return tests.length
 }"""))
 assert not errors,errors
 print('Navigation, recovery and timed exams OK')
 for path,count in [('thi-thpt/2026',40),('thi-thpt/2023',50),('thi-thpt/2019',50),('de-cum-tu/1',10)]:
  p.goto(url.split('#')[0]+'#/'+path)
  p.locator('#startSheet').tap()
  assert p.locator('.sheetRow').count()==count
  p.locator('.sheetRow button').first.tap()
  assert p.locator('.sheetRow .chosen').count()==1
  p.reload()
  p.locator('.sheetRow .chosen').wait_for()
  assert ev('document.documentElement.scrollWidth<=innerWidth'),path
  p.locator('#submitSheet').tap()
  assert p.locator('.sheetRow .right').count()==count
  assert p.locator('.sheetNote').count()==count
  p.locator('#resetSheet').tap()
 print(ev('''()=>{
  let total=0
  for(const [year,{key,items}] of Object.entries(thptPractice)){
   if(items.length!==(year<2025?50:40)||!/^[ABCD]+$/.test(key)||key.length!==items.length)throw Error(year)
   schoolPaper(+year)
   el('startSheet').click()
   if(main.querySelector('.sheetNote'))throw Error('early feedback')
   items.forEach(([q,options,note],i)=>{
    if(!q||new Set(options).size!==4||note.length<30)throw Error(year+' '+i)
    el('item'+i).querySelector('[value='+key[i]+']').click()
    total++
   })
   el('submitSheet').click()
   if(!main.innerText.includes('10.00/10')||main.querySelectorAll('.sheetNote').length!==items.length||document.documentElement.scrollWidth>innerWidth)throw Error(year+' scoring or layout')
   el('resetSheet').click()
  }
  return total
 }'''))
 assert ev("Object.values(schoolKeys).every(k=>k.length===50||k.length===40)")
 assert ev("flashTopics.slice(645,675).length===30 && flashTopics.slice(645,675).every(t=>new Set(t.words.map(w=>w.vi)).size===10)")
 assert not errors,errors
 print('THPT and phrase tests OK')
 ev('openExam(0,true);beginSection();jump(1)')
 assert p.locator('.spokenOption:visible').count()==4
 p.locator('#audioOnly').tap()
 assert p.locator('.spokenOption:visible').count()==0
 p.locator('#audioOnly').tap()
 p.locator('.spokenOption').nth(1).tap()
 ev('jump(6)')
 assert ev('session.answers[0][1]===tests[0].sections[0].blocks[1].qs[0].o[1]')
 assert p.locator('.spokenOption:visible').count()==3
 assert not errors,errors
 print('Listening choices OK')
 p.goto(url.split('#')[0]+'#/tu-hoc/toeic-linh-vuc')
 p.locator('#field0 summary').tap()
 assert p.locator('#field0 .word').count()==6
 print(ev(r"""()=>{
  let total=0
  for(const [id,g] of fieldQuizzes){
   usageQuiz(id)
   for(const q of g.cards){
    if(new Set(q.o).size!==4||!q.o.includes(q.a)||!q.note)throw Error(id)
    checkPlus(q.a)
    if(!el('resultPlus').querySelector('.good'))throw Error(id+' score')
    nextUsage()
    total++
   }
   if(document.documentElement.scrollWidth>innerWidth)throw Error(id+' width')
  }
  for(const length of [30,60,90]){
   learning.plan={length,target:targets[3],minutes:20,start:dayKey(),level:'Đã có nền'}
   const all=new Set()
   for(let i=1;i<=length;i++)for(const m of plan(i).matchAll(/usageQuiz\((30\d\d)\)/g))all.add(m[1])
   if(all.size!==36)throw Error(length+' schedule '+all.size)
  }
  return total
 }"""))
 p.goto(url.split('#')[0]+'#/thi-thpt/2020/goc')
 p.locator('#startSheet').tap()
 p.locator('#item0 [value="A"]').tap()
 p.locator('.sheetMap summary').tap()
 p.locator('[data-jump="49"]').tap()
 assert p.locator('#item49').is_visible()
 p.reload()
 p.locator('.sheetRow .chosen').wait_for()
 assert p.locator('#item0 .chosen').inner_text()=='A. expensive'
 p.locator('#submitSheet').tap()
 assert p.locator('.sheetRow .right').count()==50
 assert p.locator('#item0 .wrong').count()==1
 p.locator('#resetSheet').tap()
 print(ev(r"""()=>{
let counts=[0,0,0,0,0], hints=[];const root=document.createElement('div')
for(const deck of [originalPapers,thptPractice])for(const [year,{items}] of Object.entries(deck)){
 let n=0
 for(const [i,[q,a,,body]] of items.entries()){
 if(body){
 root.innerHTML=schoolReading(body,items,i)
 n=root.querySelectorAll('.readLabel').length
 if(n)counts[0]++
 if(body.includes('[I]'))hints.push([year,n,root.querySelector('.readHint')?.innerText?.slice(0,62),root.querySelectorAll('.insertSlot').length])
 }
 for(const m of q.matchAll(/paragraph ([1-9])/ig))if(+m[1]>n)throw Error(year+' '+i)
 }}
for(const t of tests)for(const b of t.sections[1].blocks)if(b.body){
 counts[1]++
 root.innerHTML=stimulus(b,1)
 if(root.querySelector('.readHint'))counts[2]++
 if(root.querySelector('.readLabel'))counts[3]++
 for(const q of b.qs)for(const m of q.p.matchAll(/paragraph ([A-Z])\b/g))if(!root.textContent.includes('Đoạn '+m[1]))throw Error(q.p)
}
for(const b of [...extraReading,...academicBank[1]])if(readingMarkup(b.text).includes('readHint'))counts[4]++
if(hints.length!==4||hints.some(([year,n,hint,k])=>k!==4||n!==(year==='2025'?3:4)||!hint.includes(year==='2025'?'câu 27':'câu 20')))throw Error(JSON.stringify(hints))
if(counts[0]!==24||counts[1]<553||counts[2]!==80||counts[3]<78||counts[4]!==10)throw Error(counts)
return counts
 }"""))
 print(ev("""()=>{
  let total=0, passages=0
  for(const [year,{key,items}] of Object.entries(originalPapers)){
   const n=year>=2025?40:50
   if(items.length!==n||key.length!==n||/[^ABCD]/.test(key))throw Error(year)
   schoolPaper(+year,false,true)
   el('startSheet').click()
   if(main.querySelector('img,iframe,.sheetNote,.examProof,a[target="_blank"]'))throw Error(year+' unexpected content')
   const blocks=main.querySelectorAll('.sheetText')
   if(blocks.length!==(n===50?3:5))throw Error(year+' missing passage')
   passages+=blocks.length
   for(const [i,[q,opts,cue]] of items.entries()){
    const elRow=el('item'+i)
    if(!elRow||(!q&&!cue)||opts.length!==4||new Set(opts).size!==4||opts.some(x=>!x.trim()))throw Error(year+' row '+i)
    if(elRow.querySelectorAll('button[data-row]').length!==4||/[{}]/.test(elRow.innerText))throw Error(year+' options '+i)
    elRow.querySelector('[value='+key[i]+']').click()
    total++
   }
   el('submitSheet').click()
   if(!main.innerText.includes('10.00/10')||main.querySelectorAll('.sheetNote').length!==n||document.documentElement.scrollWidth>innerWidth)throw Error(year+' result')
   for(const [i,[question,choices,,,note]] of items.entries()){
    const row=el('item'+i)
    if(!note || note.length<70 || !row.querySelector('.sheetNote').textContent.includes(note))
     throw Error(year+' missing explanation '+(i+1))
    if(row.querySelector('button.right').value!==key[i])throw Error(year+' marked answer '+(i+1))
    const proof=row.querySelector('.examProof')
    if(/^The (word|phrase) .+ in paragraph [0-9]/.test(question)&&!proof)
     throw Error(year+' missing paragraph evidence '+(i+1))
    if(proof&&proof.textContent.includes('______'))throw Error(year+' unfilled example '+(i+1))
   }
   el('resetSheet').click()
  }
  return [total,passages]
 }"""))
 assert not errors,errors
 print('TOEIC fields and original THPT text OK')
