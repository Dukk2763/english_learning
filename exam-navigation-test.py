import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,service_workers='block')
    errors=[];dialogs=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:(dialogs.append(d.message),d.dismiss()))
    p.set_default_timeout(6000)
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    def tap(css):p.locator(css).first.tap()
    def fit():assert ev('document.documentElement.scrollWidth<=innerWidth+1'),p.url
    ev('intro(0);start()')
    options=p.locator('[data-index]').all_text_contents()
    tap('[data-index="1"]')
    tap('#feedback .primary')
    tap('#previousPractice summary')
    assert ev('pos===1 && points===0 && miss.length===1')
    p.go_back()
    p.locator('#feedback .primary').wait_for()
    assert p.locator('[data-index]').all_text_contents()==options
    assert ev('miss.length===1')
    for width,height in [(320,568),(740,320)]:
        p.set_viewport_size({'width':width,'height':height})
        ev('openExam(0,true);beginSection()')
        assert p.locator('label:has(#auto)').bounding_box()['height']>=44
        tap('.examTools [aria-pressed=false]')
        tap('#q0 .choice input')
        assert ev("!!document.querySelector('#q0 .cutChoice') && !session.answers[0][0]")
        tap('#q0 .choice')
        assert not ev("document.querySelector('#q0 .cutChoice')!==null")
        tap('.examTools [aria-pressed=true]')
        tap('#q0 .choice input')
        assert ev("!!session.answers[0][0]")
        tap('.examTools [aria-pressed=false]')
        tap('#q0 .choice input')
        assert ev("!!session.answers[0][0] && !document.querySelector('#q0 .cutChoice')")
        fit()
    p.set_viewport_size({'width':320,'height':568})
    for i in (0,2):
        ev(f'openExam({i},true);switchSection(1);beginSection();jump(current().blocks.findIndex(b=>b.qs.length>1))')
        first=ev('current().blocks[session.bi].start')
        ev("setAnswer(current().blocks[session.bi].start,'test')")
        tap(f'#q{first} .questionNav button:last-child')
        assert ev('upgrade.k')==first+1
        tap(f'#q{first+1} .questionNav button:first-child')
        assert ev('upgrade.k')==first
        assert ev('session.answers[1][current().blocks[session.bi].start]')=='test'
        tap('#examBlank')
        assert ev('upgrade.k')==(0 if first else 1)
        tap('.timerbar button')
        assert 'bỏ trống' in dialogs[-1] and ev('session.end>0')
        fit()
    for args in ('2025,false,true','2020','1,true'):
        ev('schoolPaper('+args+')')
        tap('#startSheet')
        tap('#item0 [data-row]')
        tap('#firstBlank')
        assert ev("document.activeElement.id==='item1'")
        tap('#item1 [data-step="0"]')
        assert ev("el('item0').querySelector('.chosen')!==null")
        if p.locator('[data-passage]').count():
            row=p.locator('[data-passage]').first.get_attribute('data-return')
            tap('[data-passage]')
            tap('#returnToQuestion')
            assert ev('document.activeElement.id')=='item'+row
        tap('.sheetMap summary')
        tap('[data-jump="3"]')
        assert ev('document.activeElement.id')=='item3'
        fit()
        tap('#submitBottom')
        assert 'bỏ trống' in dialogs[-1] and ev("!!el('submitSheet')")
        ev("(()=>{const ask=window.confirm;window.confirm=()=>true;el('submitSheet').click();window.confirm=ask})()")
        assert ev("!!el('resetSheet') && !el('submitSheet')")
    assert not errors,errors
    print('Mobile practice, previous answers, exam jumps and submissions OK')
