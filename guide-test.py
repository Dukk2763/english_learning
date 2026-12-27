"""Smoke-test the guide on real mobile routes without answering or starting timers by opening help."""
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(is_mobile=True,has_touch=True,viewport={'width':360,'height':740},service_workers='block')
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    assert ev("""readerWords("Don't re-enter & wait.").split('<button').length-1""")==3
    drawers=ev("Array.from(document.querySelectorAll('#learnTools button'),b=>b.getAttribute('onclick'))")
    assert len(drawers)==12
    def check(scope):
        guide=p.locator(scope+' .activityGuide')
        assert guide.count()==1,(scope,p.url,guide.count(),errors)
        toggle=guide.locator(':scope > summary,:scope > button')
        assert toggle.bounding_box()['height']>=43,(p.url,toggle.bounding_box())
        toggle.tap()
        body=guide.locator(':scope > ol,:scope > p').first
        assert body.is_visible() and len(body.inner_text())>38,(p.url,body.inner_text())
        assert guide.evaluate('g=>g.scrollWidth<=g.clientWidth+2 && g.getBoundingClientRect().right<=innerWidth+1'),p.url
        toggle.tap()
        assert not body.is_visible()
    for action in drawers:
        ev(action)
        check('dialog[open]')
        ev('desk.dialog.close()')
    ev("lookupBox('apple')")
    check('dialog[open]')
    ev("popup.close()")
    routes=['studyHub.syntax(0)','studyHub.reading(0)','desk.speaking(0)','desk.essay(0)','show(1)','show(2)','show(3)','show(4)','show(5)','show(6)','course(0)','intro(0)','start()','zeroHome()','zeroOpen(0)','zeroStart(0)','picHome()','picTopic(0)','picStart(0,0)','learnHome()','flashHome()','beginCards(0)','mistakes()','dictHome(0)','dictate(0)','placement()','skillsHome()','writeTask(0)','usageQuiz(0)','fieldHome(0)','studio()','desk.home()','desk.framesPage(0)','desk.conversation(0)','desk.reader(0)','desk.foundation(0)','lab()']+["lab('"+key+"',0)" for key in "insights scores patterns shadow tests plan ipa grammar dialog read sentences parts writing awl settings".split()]+['schoolPaper(2025,false,true)','openExam(0,true)','beginSection()','switchSection(1);beginSection()']
    for w,h in [(320,620),(740,360)]:
        p.set_viewport_size({'width':w,'height':h})
        ev("document.documentElement.classList.toggle('night',innerWidth>400)")
        for action in routes:
            ev(action)
            if action=='writeTask(0)':
                p.locator('#essayText').fill('My draft is still here.')
            if action=='beginSection()':
                radio=p.locator('main input[type=radio]').first
                radio.check()
                state='[session.si,session.bi,session.answers,session.end]'
                before=ev(state)
            check('main')
            assert ev('document.documentElement.scrollWidth<=innerWidth+1'),action
            if action in ['desk.reader(0)','picTopic(0)']:
                selector='#parallelText p button' if action.startswith('desk') else '.picWord .remember'
                assert p.locator(selector).first.bounding_box()['height']>=44
            if action.startswith("lab('sentences") or action.startswith("lab('ipa"):
                assert 'Ví dụ' in p.locator('.guideSample').text_content()
            if action=='beginSection()':
                assert radio.is_checked() and before==ev(state)
            if action=='writeTask(0)':
                assert p.locator('#essayText').input_value()=='My draft is still here.'
            assert not errors,(action,errors)
        print(w,len(routes),'guides OK',flush=True)
