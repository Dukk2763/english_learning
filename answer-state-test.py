import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for mobile in [False,True]:
        p=b.new_page(viewport={'width':375 if mobile else 1200,'height':820},is_mobile=mobile,has_touch=mobile)
        p.goto(sys.argv[1],timeout=60000)
        p.set_default_timeout(5000)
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
        p.close()
    print('OK mouse, tap, keyboard / light and dark')
