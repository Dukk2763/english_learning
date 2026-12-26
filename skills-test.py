import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    p=b.new_page(viewport=dict(width=320,height=568),is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    p.set_default_timeout(15000)
    ev=p.evaluate
    ev("lookupBox('aardvark')")
    p.locator('#dictExtra h2').first.wait_for()
    assert 'Lợn đất' in p.locator('#matches').inner_text()
    for q,en in [('went','go'),('running','run'),('break the ice','break the ice'),('over','over')]:
        p.fill('#quick',q)
        assert p.locator('#matches h2').first.inner_text().lower()==en
    p.fill('#quick','aardvark')
    p.fill('#quick','zebra')
    p.wait_for_function("document.querySelector('#dictExtra h2')?.textContent.toLowerCase()==='zebra'")
    assert ev("el('matches').scrollWidth<=el('matches').clientWidth")
    ev("popup.close()")
    print(ev("""()=>{
      const check=(v,m)=>{if(!v)throw Error(m)}
      check(shortTexts.length===24&&writingPrompts.length===36,'count')
      for(let g=100;g<148;g++){
        usageQuiz(g)
        const t=quizGroup(g)
        check(t.cards.length===3&&el('passageText'),'passage')
        check(document.documentElement.scrollWidth<=innerWidth,'wide '+g)
        for(const q of t.cards){
          const key=currentPlus.errorKey
          check(currentPlus.options.length===3,'options')
          checkPlus(q.i?q.a:q.o[1])
          if(!q.i)check(describeError(key).skill===t.skill,'skill')
          nextUsage()
        }
        usageQuiz(g,usageRun.errors)
        checkPlus(currentPlus.target);nextUsage()
      }
      for(let i=0;i<36;i++){
        writeTask(i)
        check(document.documentElement.scrollWidth<=innerWidth,'writing '+i)
      }
      return '48 modes, 36 prompts'
    }"""))
    p.fill('#essayText','The first draft.')
    p.reload(timeout=90000)
    assert p.locator('#essayText').input_value()=='The first draft.'
    ev("openExam(0,true);session.si=1;beginSection();jump(current().blocks.findIndex(b=>b.body&&b.qs.length>1))")
    p.locator('.examJump button').last.tap()
    p.locator('.answers section').nth(1).evaluate("e=>e.scrollIntoView()")
    p.locator('.examJump button').first.tap()
    p.locator('.examJump button').last.tap()
    assert ev("document.querySelector('.answers section:nth-child(2)').getBoundingClientRect().top>=100")
    assert not errors,errors
    print('Dictionary, drafts and navigation OK')
