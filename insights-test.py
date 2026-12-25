import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':360,'height':780})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.evaluate('''()=>{
      function assert(x,msg){if(!x)throw Error(msg)}
      learning.errors={'0-0':{times:3}}
      delete learning.skillStats
      initSkillStats()
      assert(skillRows(lessons[0].course)[0].attempts===0,'legacy bias')
      for(let n=0;n<5;n++){
        lab('scores',2,2)
        checkPlus(n<2?'wrong':currentPlus.target)
        if(n===3)assert(!skillRows(1).find(r=>r.skill==='Nghe').weak,'sample')
      }
      const r=skillRows(1).find(r=>r.skill==='Nghe')
      assert(r.weak&&r.misses===2&&r.attempts===5&&!r.pending,'weak skill')
      lab('parts',2,1)
      checkPlus('wrong')
      assert(skillRows(2).find(r=>r.skill==='Đọc hiểu').pending===1,'exam skill')
      lab('insights',1)
      assert(document.documentElement.scrollWidth<=innerWidth,'mobile')
    }''')
    p.reload()
    p.get_by_text('Nghe · Sai 2 lần',exact=True).click(timeout=5000)
    p.evaluate('checkPlus(currentPlus.target)')
    p.locator('#bookNext').click()
    assert p.evaluate("skillRows(1).find(r=>r.skill==='Nghe').attempts===6")
    p.evaluate("lab('insights',2)")
    p.locator('section.panel .filters button').nth(1).click()
    assert p.evaluate('partRun.t===2&&partRun.si===1')
    p.evaluate("lab('insights',1)")
    p.locator('section.panel .filters button').first.click()
    assert p.evaluate('lessons[id].course===1')
    assert not errors,errors
    print('Insights OK')
