import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(has_touch=True,service_workers='block')
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    for op in ['show('+str(i)+')' for i in range(8)]+['picHome()','picTopic(0)','picStart(0,1)','flashHome()','beginCards(0)','skillsHome(2,2)','writeTask(skillLibraryRows(2,2)[1].id)','desk.home()','upgrade.audio(200)','upgrade.daily()']:
        ev(op)
        for w,h in [(320,568),(390,844),(568,320),(768,1024),(1024,768),(1280,720),(1920,1080)]:
            p.set_viewport_size({'width':w,'height':h})
            assert ev("""document.documentElement.scrollWidth<=innerWidth+1 && [...document.querySelectorAll('.stepLinks,dialog[open],main,.filters,.picOptions')].every(x=>x.scrollWidth<=x.clientWidth+2)"""),(op,w)
    p.set_viewport_size({'width':360,'height':700})
    ev('desk.dialog.close();beginCards(0)')
    key=ev('cardQueue[0].key')
    p.locator('[onclick="deferCard()"]').tap()
    assert ev('cardQueue.at(-1).key')==key
    ev('cardQueue=cardQueue.slice(0,1);rateCard(true)')
    p.locator('.stepLinks button:last-child').tap()
    assert ev('cardQueue[0].t===1')
    ev('writeTask(skillLibraryRows(2,2)[1].id)')
    p.locator('#essayText').fill('A saved draft.')
    p.locator('.stepLinks button:last-child').tap()
    p.locator('.stepLinks button:first-child').tap()
    assert p.locator('#essayText').input_value()=='A saved draft.'
    ev('upgrade.audio(200)')
    p.locator('#labBlank').fill('wrong')
    p.locator('#labCheck').tap()
    p.locator('#labAgain').tap()
    p.wait_for_function("el('sampleLab').currentTime>0")
    p.locator('#labRetry').tap()
    assert p.locator('#labBlank').input_value()==''
    p.locator('#labBlank').fill('test')
    p.locator('#labCheck').tap()
    p.locator('#labSteps button:last-child').tap()
    assert ev('upgrade.index===201')
    assert not errors,errors
    print('Responsive pages, deferred cards, writing drafts and listening OK')
