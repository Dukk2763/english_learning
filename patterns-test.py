import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':375,'height':790})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4388/hoc/patterns/0/0',timeout=90000)
 ev=p.evaluate
 assert ev('patternTopics.length===900 && deck.length===11642')
 duplicates=ev("()=>{const seen=new Set(deck.slice(0,3360).map(w=>norm(w.en)));return deck.slice(3360).map(w=>norm(w.en)).filter(x=>seen.has(x)||!seen.add(x))}")
 assert not duplicates,duplicates
 ev("""()=>{
 if(patternScenes.length!==300||patternVariants.length!==300)throw Error('missing frames')
 for(const bank of [patternScenes,patternVariants])bank.forEach(([id,a,b],i)=>{
  if(+id!==i||a.split('~').length!==2||b.split('~').length!==2)throw Error(i)
 })
 if(patternText("I’ll call.")!==patternText("I will call")||patternText("I can")===patternText("I can't"))throw Error('contractions')
 if(new Set(patternTopics.flatMap(t=>t.words.map(w=>w.example))).size!==7200)throw Error('duplicate example')
 if(patternContexts.length!==300)throw Error('missing contexts')
 if(patternText("I'd like to try")!==patternText("I would like to try")||patternText("I'd better check")!==patternText("I had better check"))throw Error('modal expansion')
 for(const t of patternTopics.slice(348)){
  if(new Set(t.words.map(w=>w.frame)).size<3)throw Error('single frame '+t.i)
  for(const w of t.words){
   if(w.frame.replace('~',w.en)!==w.example||/[#~]|undefined/.test(w.translation))throw Error(w.example)
   for(let type=0;type<4;type++){
    const options=patternOptions(w,type)
    if(options.length!==4||!options.includes(w)||!options.some(o=>o.topic===t&&o!==w))throw Error('options '+w.en)
    if(options.some(o=>o.topic!==t&&similarActions.some(g=>g.includes(t.i)&&g.includes(o.topic.i))))throw Error('near synonym '+w.en)
    for(const key of ['en','vi','translation'])if(new Set(options.map(o=>patternText(o[key]))).size!==4)throw Error('repeated '+key)
   }
  }
 }
 for(const [short,long] of [["Let's organise a workshop.","Let us organize a workshop."],["It's been updated.","It has been updated."],["the rear tyre","the rear tire"],["a first-aid kit","a first aid kit"]]){
  if(patternText(short)!==patternText(long))throw Error(short)
 }
 if(patternText("We're not going")===patternText("We're going"))throw Error('negation lost')
 const frames=new Set()
 patternContexts.forEach(([id,...parts],i)=>{
  if(+id!==i||parts.length!==8||parts.some(f=>f.split('~').length!==2))throw Error(i)
  for(let j=0;j<8;j+=2)frames.add(parts[j])
 })
 if(frames.size!==1200)throw Error('repeated context')
 for(let course=0;course<3;course++){
  const lessons=patternTopics.filter(t=>t.course===course)
  if(lessons.length!==300||new Set(lessons.map(t=>t.en)).size!==300)throw Error(course)
  lab('patterns',lessons[19].i)
  document.querySelector('.patternNav button:last-child').click()
  if(!(location.hash||location.pathname).endsWith('/'+lessons[20].i+'/0'))throw Error('navigation')
  document.querySelector('.lessonSteps button').click()
  if(!(location.hash||location.pathname).endsWith('/'+lessons[19].i+'/0'))throw Error('previous lesson')
 }
 }""")
 # Yield between batches so Chrome can release detached quiz elements.
 for start in range(0,900,10):
  ev("""start=>{
 const save=saveLearning,scroll=Element.prototype.scrollIntoView,visitPage=visit
 // Avoid 28,800 storage writes and browser history throttling in the scoring sweep.
 saveLearning=()=>{}
 Element.prototype.scrollIntoView=()=>{}
 visit=()=>{}
 try{
 for(const topic of patternTopics.slice(start,start+10)){
  if(topic.words.length!==8||new Set(topic.words.map(x=>x.vi)).size!==8)throw Error(topic.title)
  for(const w of topic.words)if(!w.en||!w.vi||!norm(w.example).includes(norm(w.en))||!norm(w.translation).includes(norm(w.vi)))throw Error(w.en)
  for(let mode=0;mode<5;mode++){
   lab('patterns',topic.i,mode)
   if(document.documentElement.scrollWidth>innerWidth)throw Error(topic.title)
   if(!mode)continue
   if(patternRun.topic.i!==topic.i)throw Error('Wrong lesson '+topic.i)
   if(!patternRun.types.every(type=>patternRun.types.filter(t=>t===type).length===2))throw Error('unbalanced')
   for(const w of patternRun.queue){
    if(w.frame===topic.en||w.example.includes('~')||w.translation.includes('~'))throw Error(w.example)
    if(document.documentElement.scrollWidth>innerWidth)throw Error(w.example)
    if(mode===4){
     if(patternRun.tiles.join(' ')!==w.example)throw Error(w.example)
    }
    if(mode===1){
     const buttons=[...document.querySelectorAll('#patternQuiz .filters button')]
     const type=patternRun.types[patternRun.index]
     const key=type===3?w.translation:type===1?w.vi:w.en
     if(new Set(buttons.map(b=>b.textContent)).size!==4)throw Error('ambiguous options')
     if(type===1&&document.querySelector('#patternQuiz h3').textContent!==w.example)throw Error('mark')
     if(buttons.length!==4||buttons.filter(b=>b.textContent===key).length!==1)throw Error(key)
     buttons.find(b=>b.textContent===key).click()
    }else answerPattern(w.example)
    nextPattern()
   }
   if(patternRun.correct!==8)throw Error(topic.title)
  }
 }
 }finally{
  visit=visitPage
  Element.prototype.scrollIntoView=scroll
  saveLearning=save
  saveLearning()
 }
 }""",start)
 ev('''()=>{
 lab('patterns',299,4)
 const r=patternRun
 moveTile(0,false);moveTile(0,true)
 for(let i=0;i<r.tiles.length;i++)moveTile(r.bank.indexOf(i),false)
 document.querySelector('#patternTiles button.active').click()
 if(r.correct!==1)throw Error('tiles')
 }''')
 ev("lab('patterns',899,4)")
 p.reload()
 assert ev('patternRun.topic.i===899 && patternRun.mode===4')
 assert ev('Object.keys(learning.patternScores).length===900')
 ev("lab('patterns',59,2)")
 p.locator('#patternQuiz input').fill('   ')
 p.locator('#patternQuiz input').press('Enter')
 assert ev('!patternRun.locked && !patternRun.missed.length')
 p.locator('#patternQuiz input').fill('wrong')
 p.locator('#patternQuiz input').press('Enter')
 assert ev('patternRun.missed.length===1 && patternRun.correct===0')
 ev('lookupBox(deck[10931].en)')
 assert ev("el('matches').innerText.includes(deck[10931].translation)")
 p.locator('.wordActions button[aria-pressed]').first.click()
 assert ev('learning.stars[10931]')
 ev('popup.close();beginCards("saved")')
 assert ev('cardQueue[0].key===10931')
 assert not errors,errors
 print('Patterns OK')
