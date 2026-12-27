import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for mobile in [False,True]:
        p=b.new_page(viewport={'width':375 if mobile else 1200,'height':820},is_mobile=mobile,has_touch=mobile)
        p.goto(sys.argv[1],timeout=60000)
        p.set_default_timeout(5000)
        tools=p.locator('#learnTools button')
        assert tools.count()==12
        if not tools.first.locator('small').is_visible():
            p.locator('#showToolNotes').click()
        assert tools.first.locator('small').is_visible()
        for i in range(12):
            tool=tools.nth(i)
            assert tool.locator('small').is_visible()
            assert tool.evaluate('b=>b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=innerWidth')
            tool.tap() if mobile else tool.click()
            assert p.evaluate("desk.dialog.open")
            p.evaluate("desk.dialog.close()")
        for dark in [False,True]:
            p.evaluate("v=>document.documentElement.classList.toggle('night',v)",dark)
            for selector in ['.placementOption','#answerPlus button.item']:
                entry=selector.startswith('.')
                p.evaluate('resetPlacement()' if entry else 'usageQuiz(0)')
                opts=p.locator(selector)
                if mobile: opts.first.tap()
                else: opts.first.click()
                if not entry:
                    p.evaluate('nextUsage()')
                if not mobile: opts.first.hover()
                p.wait_for_timeout(300)
                styles=opts.evaluate_all("""nodes=>nodes.map(n=>{
                  const s=getComputedStyle(n)
                  return [s.color,s.backgroundColor,s.borderColor,s.boxShadow,s.outlineStyle,n.disabled,n.matches('.good,.bad,:focus')].join('/')
                })""")
                assert len(styles)>1 and len(set(styles))==1 and styles[0].endswith('/false/false'),(mobile,dark,selector,styles)
            ev=p.evaluate
            ev("desk.quiz([1,2].map(i=>({p:'Question '+i,o:['A','B','C'],a:'A',e:'Reason'})),0,'Quiz')")
            click=lambda selector: p.locator(selector).first.tap() if mobile else p.locator(selector).first.click()
            click('#quickForm button')
            click('#quickResult button')
            if not mobile:p.locator('#quickForm button').first.hover()
            p.wait_for_timeout(250)
            assert ev('''new Set([...el("quickForm").children].map(b=>{const s=getComputedStyle(b);return [s.color,s.backgroundColor,s.borderColor,s.boxShadow].join('/')})).size===1''')
            ev("desk.dialog.close();lab('parts',0,0)")
            assert p.locator('#answerPlus button').all_text_contents()==list('ABCD')
            ev('openExam(0,true);beginSection()')
            click('#q0 input')
            ev('jump(1)')
            assert ev("!main.querySelector('.answers input[type=radio]:checked') && el('map').querySelectorAll('.selected').length===1")
            ev('jump(0)')
            assert ev("!!main.querySelector('#q0 input:checked')")
            ev('openExam(2,true);switchSection(1);beginSection();goExamQuestion(2)')
            assert ev("el('map').querySelectorAll('.selected').length===1 && el('map').children[2].classList.contains('selected')")
            p.evaluate('resetPlacement()')
            p.locator('.placementOption').first.focus()
            p.keyboard.press('Enter')
            assert p.evaluate('learning.placement.length===1 && !document.querySelector(".placementOption:focus")')
        assert ev("lessons.flatMap(l=>l.q).filter(([p,o])=>p.includes('___')&&answerContext(p,o.split('/')[0])).length===500")
        assert ev("diagnostic.every(q=>answerContext(q.p,q.a))&&grammarSteps.every(([en])=>answerContext(en,en))")
        ev("intro(0);start();answer(0)")
        assert p.locator('#feedback .answerContext [lang=vi]').inner_text()=='Chào bạn, mình là Anna.'
        ev("lab('grammar',0);checkPlus('I am a student.')")
        assert 'Tôi là học sinh.' in p.locator('#resultPlus').inner_text()
        assert 'Thay' in p.locator('#resultPlus').inner_text()
        assert p.locator('.activityGuide').count()==1
        assert ev('''tests.every((t,i)=>!isToe(i)||t.sections[1].blocks.flatMap(b=>b.qs).slice(0,30).every(q=>
            answerContext(q.p,q.a).includes('lang="vi"') && answerReason(q.p,q.a,q.e).trim()))''')
        ev("main.innerHTML='<div id=checkpoint></div>';startCheck(0,0)")
        click('#checkpoint input')
        assert ev("document.querySelectorAll('#checkpoint input:checked').length===1")
        ev("showCheckItems(checkpoint.key,checkpoint.items.slice().reverse(),true)")
        assert not p.locator('#checkpoint input:checked').count()
        assert ev('''tests.every(t=>t.sections.slice(0,2).every(s=>{
          let keys=s.blocks.flatMap(b=>b.qs.map((_,j)=>b.start+j))
          return keys.length===s.n&&keys.every((k,i)=>i===k)
        }))''')
        assert ev("""practiceVietnamese["The region has experienced rural depopulation since 1990."].includes("dân số nông thôn") &&
            practiceVietnamese["The rate rose by one percentage point, from 6% to 7%."].includes("từ 6% lên 7%") &&
            practiceVietnamese["The museum waives the admission fee for children under six."].includes("miễn phí vào cửa")""")
        assert ev("""desk.makeBank().every(([a,,s,prep,r])=>{
            const translated=(p,v)=>answerContext(p,v).includes('lang="vi"')
            return translated(r?.p||s.replace(a,'___'),a)&&(!prep||translated(s.replace(prep,prep.split(' ')[0]+' ___'),prep.split(' ')[1]))
        })""")
        ev("""upgrade.daily();el('dailyStart').click()""")
        click('#quickForm button')
        assert p.locator('#quickResult [lang=vi]').inner_text().strip()
        ev("""desk.dialog.close();const row=desk.makeBank().find(x=>x[2].includes('passed its fire safety'))
        desk.quiz([{p:row[4].p,a:row[0],o:['inspect','inspection'],e:row[2]+' · '+row[4].why}],0,'Test')""")
        click('#quickForm button')
        assert 'phòng cháy chữa cháy' in p.locator('#quickResult [lang=vi]').inner_text()
        click('#quickResult button')
        assert 'phòng cháy chữa cháy' in p.locator('dialog[open] details [lang=vi]').first.text_content()
        ev('desk.dialog.close()')
        if mobile:
            ev('''tests.forEach((t,i)=>{
              openExam(i,true)
              for(const section of [0,1]){
                if(section)switchSection(section)
                beginSection()
                const blocks=current().blocks
                const j=blocks.findIndex((b,n)=>n+1<blocks.length&&b.qs.some(q=>q.o.length))
                if(j<0)continue
                jump(j)
                const radio=main.querySelector('.answers input[type=radio]')
                radio.click()
                const name=radio.name
                jump(j+1)
                if(main.querySelector('.answers input[type=radio]:checked')) throw Error(t.name+' carry-over')
                jump(j)
                if(main.querySelector('.answers input[type=radio]:checked')?.name!==name) throw Error(t.name+' missing')
              }
            })''')
        p.close()
    print('OK mouse, tap, keyboard / light and dark')
