import sys
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    p=b.new_page(viewport={"width":320,"height":600},is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(6000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    ev('studyHub.unitTest(54)')
    p.tap('#quickForm button')
    p.locator('dialog details').filter(has_text='Ghi chú hoặc báo lỗi').locator('summary').tap()
    p.fill('dialog textarea','Mẫu ghi chú')
    p.get_by_role('button',name='Lưu ghi chú',exact=True).tap()
    ev('desk.dialog.close()')
    p.reload(timeout=90000)
    ev('studyHub.resume(0)')
    assert ev("!!el('previousFeedback')&&!!el('quickClock').textContent")
    p.tap('#previousFeedback summary')
    assert ev("desk.data.practiceDays[dayKey()].total===1")
    ev("desk.dialog.close();studyHub.keep([['rain coat','áo mưa']]);studyHub.notes()")
    assert 'Mẫu ghi chú' in p.locator('dialog[open]').text_content()
    with p.expect_download() as dl:
        ev('studyHub.exportAnki()')
    assert 'rain coat\táo mưa' in Path(dl.value.path()).read_text(encoding='utf8')
    assert not errors,errors
    print('Feedback, saved notes, daily statistics and Anki export OK')
