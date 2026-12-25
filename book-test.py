import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':360,'height':760})
    p.on('dialog',lambda d:d.accept())
    p.goto(sys.argv[1])
    p.evaluate('''()=>{
      intro(4);start();answer(1)
      placeAnswer(0,diagnostic[0].o.findIndex(x=>x!==diagnostic[0].a))
      picStart(0,0);picAnswer((picRun.order[0][0]+1)%10)
      zeroStart(0,[0]);zeroCheck(zeroRun.options.findIndex(x=>x!==zeroRun.answer))
      zeroDrill(2);zeroCheck(zeroRun.options.findIndex(x=>x!==zeroRun.answer))
      lab('patterns',100,1);answerPattern('wrong')
      dictate(0);el('transcription').value='wrong';compareClip(0)
      for(const [k,i,m] of [['grammar',1,0],['read',5,0],['dialog',2,1],['ipa',3,0],['sentences',1,2],['scores',15,2],['parts',0,0]]){
        lab(k,i,m);checkPlus('wrong')
      }
      lab('tests',1);startCheck(1,0);submitCheck()
      for(const [t,test] of tests.entries()){
        for(let si=0;si<2;si++){
          const s=test.sections[si]
          const answers=Object.fromEntries(s.blocks.flatMap(b=>b.qs.map((q,j)=>[b.start+j,q.a])))
          delete answers[0]
          recordExam(t,si,answers)
        }
      }
      saveLearning()
      mistakes()
      if(bookKeys.length<54)throw Error(JSON.stringify(bookKeys))
    }''')
    p.reload()
    print(p.evaluate('''()=>{
      const n=Object.keys(learning.errors).length
      for(const c of [0,1,2]){
        mistakes(c)
        if(!bookKeys.length||bookKeys.some(key=>describeError(key).course!==c))throw Error('filter course')
      }
      mistakes(-1,'Nghe')
      if(!bookKeys.length||bookKeys.some(key=>describeError(key).skill!=='Nghe'))throw Error('filter skill')
      mistakes()
      if(bookKeys.length!==n)throw Error('missing '+JSON.stringify(Object.keys(learning.errors).filter(x=>!bookKeys.includes(x))))
      bookKeys.forEach((key,i)=>{
        openError(i)
        switch(key.split(':')[0]){
          case 'pic':picAnswer(picRun.order[0][0]);break
          case 'zero':case 'drill':zeroCheck(zeroRun.options.indexOf(zeroRun.answer));break
          case 'pattern':answerPattern(patternRun.queue[0].en);break
          case 'clip':el('transcription').value=clips[0].text;compareClip(0);break
          default:if(key.includes('-'))answer(0);else checkPlus(currentPlus.target)
        }
        if(learning.errors[key])throw Error('not cleared '+key)
      })
      if(Object.keys(learning.errors).length)throw Error('not empty')
      bookList()
      return n+' cleared'
    }'''))
    p.reload()
    assert p.evaluate('Object.keys(learning.errors).length===0')
    p.evaluate('''()=>{
      delete learning.bookVersion
      picProgress.errors={'0-1':true}
      zeroProgress.errors={'0-2':true}
      learning.placement=[]
      volatile[0]={done:true,answers:[{},{}]}
      migrateErrors()
      if(Object.keys(learning.errors).length!==202)throw Error('legacy')
      mistakes(1,'Nghe')
      openError(0)
      checkPlus(currentPlus.target)
    }''')
    p.locator('#resultPlus .primary').click(timeout=4000)
    assert p.evaluate('bookIndex===1 && !currentPlus.done')
    p.reload()
    assert p.evaluate('Object.keys(learning.errors).length===201')
