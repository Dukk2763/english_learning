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
    print(ev(r"""()=>{
      const check=(v,m)=>{if(!v)throw Error(m)}
      check(shortTexts.length===24&&writingPrompts.length===300,'count')
      const unique=new Set(), questions=new Set()
      for(let c=0;c<3;c++)for(let k=0;k<3;k++){
       const rows=skillLibraryRows(c,k)
       check(rows.length===100,'count '+c+k)
       for(let pg=0;pg<10;pg++){
        skillsHome(c,k,pg)
        check(main.querySelectorAll('button.item').length===10,'pagination')
        check(document.documentElement.scrollWidth<=innerWidth,'list width')
       }
       for(const row of rows){
        const key=k===2?row.task:row.course===1&&k===1&&row.cards.length===3?row.cards.map(q=>q.p).join(' '):row.text
        check(!unique.has(key),'duplicate '+key.slice(0,40))
        unique.add(key)
        if(k===2)continue
        let g=row.id
        usageQuiz(g)
        const t=quizGroup(g)
        check(t.cards.length&&el('passageText'),'passage')
        check(document.documentElement.scrollWidth<=innerWidth,'wide '+g)
        for(const q of t.cards){
          const key=currentPlus.errorKey
          check(q.note&&q.a&&(!q.o.length||currentPlus.options.includes(q.a)),'options')
          check(new Set(q.o.map(norm)).size===q.o.length,'duplicate choice')
          if(t.source)check(t.text.includes(q.a),'evidence')
          if(q.p.includes('____')&&t.source)check(t.text.includes(q.p.replace('____',q.a).replace(/\.$/,'')),'gap '+q.p)
          questions.add(q.p+t.text)
          checkPlus(q.i?q.a:'__wrong__')
          if(!q.i)check(describeError(key).skill===t.skill,'skill')
          nextUsage()
        }
        usageQuiz(g,usageRun.errors)
        checkPlus(currentPlus.target);nextUsage()
        check(!learning.errors['usage:'+g+':0'],'retry')
       }
      }
      check(new Set(writingPrompts.map(t=>t.sample)).size===300,'samples')
      const sentences=writingPrompts.flatMap(t=>t.sample.split(/(?<=[.!?])\s+/))
      check(new Set(sentences).size===sentences.length,'repeated model sentences')
      const tables=writingPrompts.filter(x=>x.table)
      check(new Set(tables.map(x=>JSON.stringify(x.table.slice(1).map(r=>r.slice(1))))).size===tables.length,'duplicate data')
      for(let i=0;i<300;i++){
        writeTask(i)
        const t=writingPrompts[i]
        if(t.table){
          const values=t.table.slice(1).map(row=>row.slice(1).map(v=>parseInt(v)))
          const range=j=>Math.max(...values.map(v=>v[j]))-Math.min(...values.map(v=>v[j]))
          check(t.hint.includes(range(0)+' sang '+range(3)+' điểm'),'chart range '+i)
          check(!/undefined|NaN/.test(t.sample),'missing number')
        }
        check(wordCount(writingPrompts[i].sample)>=writingPrompts[i].goal,'short '+i)
        el('modelAnswer').open=true
        check(document.documentElement.scrollWidth<=innerWidth,'writing '+i)
      }
      return [unique.size,questions.size]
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
