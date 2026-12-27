"""Mobile listening continuity and review links on the static site."""
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(9000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    ev('openExam(0,true);beginSection()')
    p.locator('#q0 input').first.tap()
    end=ev('session.end')
    ev("el('listen').play()")
    p.wait_for_function("el('listen').currentTime>1")
    ev("el('listen').pause()")
    at=ev("el('listen').currentTime")
    ev('jump(1)')
    assert not ev("el('listen').currentTime || document.querySelector('#q1 input:checked')")
    ev('jump(0);')
    p.wait_for_function("el('listen').readyState>=1")
    assert abs(ev("el('listen').currentTime")-at)<.4
    ev('examHome();openExam(0)')
    p.reload(timeout=90000)
    p.wait_for_function("el('listen')?.readyState>=1")
    assert abs(ev("el('listen').currentTime")-at)<.4
    assert ev("el('listen').paused && document.querySelector('#q0 input').checked") and ev('session.end')==end
    ev('finishSection();beginSection();finishSection();review(0)')
    group=p.locator('#review details.panel').filter(has=p.locator('[data-proof-q="1"]')).first
    group.locator('summary').first.tap()
    row=group.locator('[data-proof-q="1"]')
    row.locator('.audioReturn').tap()
    assert ev("document.activeElement.tagName==='AUDIO'")
    p.set_viewport_size({'width':740,'height':320})
    group.locator('.audioReturn').first.tap()
    assert ev("document.activeElement.dataset.proofQ==='1'")
    audio=group.locator('audio').first
    audio.evaluate('a=>a.play()')
    group.locator('summary').first.tap()
    p.wait_for_function('a=>a.paused',arg=audio.element_handle())
    assert ev('document.documentElement.scrollWidth<=innerWidth+1')
    ev('openExam(2,true);beginSection()')
    ev("el('listen').play()")
    p.wait_for_function("el('listen').currentTime>.6")
    ev("el('listen').pause();goExamQuestion(1)")
    at=ev("el('listen').currentTime")
    ev("examHome();openExam(2)")
    p.wait_for_function("el('listen').readyState>=1")
    assert ev('session.lastQuestion===1') and abs(ev("el('listen').currentTime")-at)<.4
    ev('openExam(0,true);session.strict=true;beginSection()')
    p.locator('#once').tap()
    p.wait_for_function("el('listen').currentTime>.5")
    ev('examHome();openExam(0)')
    assert ev("el('once').disabled && el('listen').paused && !session.listenTimes")
    assert not errors,errors
    print('Listening position, answers, deadline and explanation links OK')
