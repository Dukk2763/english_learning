import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(has_touch=True,service_workers='block')
    page.set_default_timeout(5000)
    page.goto(sys.argv[1],timeout=90000)
    ev=page.evaluate
    ev("show(0)")
    for n in range(3):
        page.locator('#learnTools button').filter(has_text='Phòng nghe').first.click()
        order=ev('upgrade.labOrder')
        assert sorted(order)==list(range(1000))
        assert not n or first!=order[0]
        first=order[0]
        if page.locator('#labBlank').count():
            page.fill('#labBlank','sample')
        ev('upgrade.move(1)')
        assert ev('upgrade.index')==order[1]
        ev('upgrade.move(-1)')
        assert ev('upgrade.index')==first
        if page.locator('#labBlank').count():
            assert page.input_value('#labBlank')=='sample'
        ev('upgrade.translatedClip();desk.dialog.close()')
    for op in ['intro(0);start();queue','zeroStart(0,null,true);zeroRun.order','picStart(0,1,true);picRun.order','beginCards(0);cardQueue.map(w=>w.key)']:
        a,b=ev(op),ev(op)
        assert sorted(a)==sorted(b) and a[0]!=b[0],op
    for w,h in [(320,568),(375,667),(667,375),(820,1180),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        ev('zeroOpen(0)')
        for j in range(2):
            page.locator('.lessonJump button').nth(j).tap()
            assert ev('document.activeElement.id')==['zeroListen','zeroCheck'][j]
        for op in ['examHome()','openExam(0,true);beginSection()','openExam(2,true);switchSection(1);beginSection()']:
            ev(op)
            assert ev('document.documentElement.scrollWidth<=innerWidth+1'),(op,w)
            assert ev("document.querySelector('.bar .avatar').getBoundingClientRect().top<45"),w
    print('Shuffle, drafts, lesson jumps and exam layout OK')
    for w,h in [(320,568),(640,360),(768,1024),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        ev("document.documentElement.classList.add('night');lab('sentences')")
        first=ev('sentencePage.order[0]')
        page.locator('.sentencePager>button').last.click()
        assert ev("document.querySelector('.sentenceMode small').innerText")=='Mẫu '+str(ev('sentencePage.order[1]')+1)
        page.locator('.sentencePager>button').first.click()
        assert ev("document.querySelector('.sentenceMode small').innerText")=='Mẫu '+str(first+1)
        for m in range(4):
            page.select_option('.sentenceMode select',str(m))
            assert ev('document.documentElement.scrollWidth<=innerWidth+1')
            assert ev("getComputedStyle(document.querySelector('.sentenceCard form button.primary')).color!='rgb(255, 255, 255)'")
            page.fill('#typedPlus',ev('currentPlus.target'))
            page.click('.sentenceCard form button.primary')
            assert ev('currentPlus.done')
        ev("lab('scores')")
        assert not page.locator('.breadcrumbs').is_visible()
    print('Sentence navigation, modes, submission and compact menus OK')
