import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':375,'height':800})
    p.on('dialog',lambda d:d.accept())
    p.on('pageerror',lambda e:print(e))
    p.goto(sys.argv[1])
    print(p.evaluate('''()=>{
      function assert(ok,label){if(!ok)throw Error(label)}
      intro(4);start()
      while(pos<queue.length){answer(pos===0?1:0);advance()}
      assert(document.querySelectorAll('.resultMarks .bad').length===1,'lessons')
      start(miss);assert(queue.length===1,'lesson redo')
      picStart(0,0)
      for(let n=0;n<10;n++){
        const id=picRun.order[n][0]
        picAnswer(n?id:(id+1)%10);picNext()
      }
      assert(document.querySelectorAll('.resultMarks .bad').length===1,'photo')
      picRepeat();assert(picRun.order.length===1,'photo redo')
      zeroDrill(2)
      for(let n=0;n<10;n++){
        const i=zeroRun.options.indexOf(zeroRun.answer)
        zeroCheck(n?i:1-i);zeroAdvance()
      }
      retryZeroMisses();assert(zeroRun.order.length===1,'ipa redo')
      lab('sentences',0,2);checkPlus('incorrect')
      repeatSingle();assert(!currentPlus.done&&!el('answerPlus').hidden,'sentence')
      learning.placement=diagnostic.map(q=>q.a)
      learning.placement[0]='wrong'
      placement()
      retryPlacement()
      assert(partRun.qs.length===1,'placement')
      checkPlus(currentPlus.target)
      nextPart()
      assert(learning.placement[0]==='wrong','changed score')
      lab('scores',2,1)
      for(let j=0;j<4;j++){checkPlus(j?currentPlus.target:'wrong');nextScoreQuestion()}
      repeatScoreErrors()
      assert(scoreRun.section.questions.length===1,'score')
      checkPlus(currentPlus.target);nextScoreQuestion()
      lab('patterns',0,1)
      for(let i=0;i<8;i++){answerPattern(i?patternRun.queue[i].en:'wrong');nextPattern()}
      retryPatterns()
      assert(patternRun.queue.length===1,'pattern')
      answerPattern(patternRun.queue[0].en);nextPattern()
      lab('tests',0);startCheck(0,0)
      checkpoint.items.forEach((q,i)=>{if(i)document.querySelector('input[name=check'+i+'][value="'+q.options.indexOf(q.answer)+'"]').checked=true})
      submitCheck()
      assert(checkpoint.miss.length===1,'check')
      showCheckItems(checkpoint.key,checkpoint.miss,true)
      assert(checkpoint.items.length===1,'check retry')
      lab('parts',0,0)
      for(let i=0;i<partRun.qs.length;i++){checkPlus(i?currentPlus.target:'wrong');nextPart()}
      repeatParts()
      assert(partRun.qs.length===1,'part')
      for(const [i,t] of tests.entries()){
       examId=i
       session={done:true,ratings:{},answers:t.sections.map((s,k)=>Object.fromEntries(s.blocks.flatMap(b=>b.qs.map((q,j)=>[b.start+j,q.a]))))}
       delete session.answers[0][0]
       session.answers[1][0]='wrong'
       const orig=JSON.stringify(session.answers)
       report('listening')
       assert(examMisses().length===2,'exam '+i)
       retryExamMisses()
       checkPlus('wrong');nextPart()
       checkPlus(currentPlus.target);nextPart()
       repeatParts()
       assert(partRun.qs.length===1,'exam second try')
       checkPlus(currentPlus.target);nextPart()
       assert(JSON.stringify(session.answers)===orig,'exam score')
      }
      return 'OK '+tests.length+' exams'
    }'''))
