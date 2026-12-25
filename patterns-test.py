import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':375,'height':790})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:4388/hoc/patterns/0/0')
 ev=p.evaluate
 assert ev('patternTopics.length===60 && deck.length===3840')
 duplicates=ev("deck.slice(3360).filter((w,i)=>deck.slice(0,3360+i).some(x=>norm(w.en)===norm(x.en))).map(w=>w.en)")
 assert not duplicates,duplicates
 ev("""()=>{
 for(const topic of patternTopics){
  if(topic.words.length!==8||new Set(topic.words.map(x=>x.vi)).size!==8)throw Error(topic.title)
  for(const w of topic.words)if(!w.en||!w.vi||!norm(w.example).includes(norm(w.en))||!norm(w.translation).includes(norm(w.vi)))throw Error(w.en)
  for(let mode=0;mode<4;mode++){
   lab('patterns',topic.i,mode)
   if(document.documentElement.scrollWidth>innerWidth)throw Error(topic.title)
   if(!mode)continue
   for(const w of patternRun.queue){
    answerPattern(mode===1?w.en:w.example)
    nextPattern()
   }
   if(patternRun.correct!==8)throw Error(topic.title)
  }
 }
 }""")
 p.reload()
 assert ev('Object.keys(learning.patternScores).length===60')
 ev("lab('patterns',59,2)")
 p.locator('#patternQuiz input').fill('wrong')
 p.locator('#patternQuiz input').press('Enter')
 assert ev('patternRun.missed.length===1 && patternRun.correct===0')
 ev('lookupBox(deck.at(-1).en)')
 assert ev("el('matches').innerText.includes(deck.at(-1).translation)")
 p.locator('.wordActions button[aria-pressed]').first.click()
 assert ev('learning.stars[3839]')
 ev('popup.close();beginCards("saved")')
 assert ev('cardQueue[0].key===3839')
 assert not errors,errors
 print('Patterns OK')
