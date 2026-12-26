import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(6000)
    p.goto(sys.argv[1],timeout=60000)
    print(p.evaluate('''()=>{
      let count=0
      for(const [i,test] of tests.entries()){
        openExam(i,true)
        for(const [si,s] of test.sections.entries()){
          session.si=si
          session.end=0
          beginSection()
          if(!el('clock')||!el('q0'))throw Error(test.name+' '+s.name)
          if(si<2){
            if(main.querySelector('.answers').innerText.includes('✓ Đúng'))throw Error('premature grade')
            const q=s.blocks[0].qs[0]
            setAnswer(0,q.a)
            if(!el('map').children[0].classList.contains('filled'))throw Error('answer missing')
            setAnswer(0,'')
            if(el('map').children[0].classList.contains('filled'))throw Error('clear failed')
            jump(s.blocks.length-1)
            if(!el('q'+s.blocks.at(-1).start))throw Error('last block')
          }
          haltExam()
          count++
        }
      }
      openExam(0,true)
      return count+' sections opened'
    }'''))
    p.locator('main .primary').last.tap()
    p.locator('input[name=r0]').first.tap()
    p.locator('details:has(#map) summary').first.tap()
    p.locator('#map button').nth(1).tap()
    assert not p.locator('#map').is_visible()
    p.reload(timeout=60000)
    assert p.evaluate('session.bi===1 && !!session.answers[0][0]')
    p.evaluate('jump(0)')
    assert p.locator('input[name=r0]').first.is_checked()
    p.evaluate("lab('plan');startPlan();goPlanDay(30)")
    assert p.evaluate("el('dayTitle').nextElementSibling.textContent.includes('0/30')")
    p.evaluate('toggleDay(30)')
    assert p.evaluate("el('dayTitle').nextElementSibling.textContent.includes('1/30')")
    p.evaluate("recordError('band:0:2:0',false);recordError('band:0:1:0',false);saveLearning();mistakes(1,'Nghe')")
    p.reload(timeout=60000)
    assert p.evaluate("bookCourse===1&&bookSkill==='Nghe'&&bookKeys.length===1")
    p.evaluate("openError(0);checkPlus(currentPlus.target)")
    p.locator('#bookNext').tap()
    assert p.evaluate("bookSkill==='Nghe'&&bookKeys.length===0")
    assert not errors,errors
    print('UX OK')
