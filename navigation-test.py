import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':320,'height':568},has_touch=True,is_mobile=True,service_workers='block')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    def fit():
        assert ev('document.documentElement.scrollWidth<=innerWidth+1'),p.url
    for c in range(3):
        ev(f'dictHome({c})')
        fit()
        p.locator('.stepLinks select').first.select_option('1')
        p.reload(timeout=90000)
        assert ev("document.querySelector('.stepLinks select').value==='1'"),p.url
        ids=ev(f'dictIds({c})')
        p.locator('main .item').first.tap()
        assert p.url.endswith('/'+str(ids[20]+1)),p.url
        fit()
        p.fill('#transcription','This is my draft.')
        p.locator('.stepLinks button').last.tap()
        assert p.url.endswith('/'+str(ids[21]+1))
        p.locator('.stepLinks button').first.tap()
        assert p.input_value('#transcription')=='This is my draft.'
        p.locator('.stepLinks button').nth(1).tap()
        assert ev("document.querySelector('.stepLinks select').value==='1'")
        ev(f'dictate({ids[-1]})')
        assert p.locator('.stepLinks button').count()==2
        edge=next((n for n in range(len(ids)-1) if ids[n+1]!=ids[n]+1),0)
        ev(f'dictate({ids[edge]})')
        p.locator('.stepLinks button').last.tap()
        assert p.url.endswith('/'+str(ids[edge+1]+1))
    ev("picHome(2)")
    p.locator('#picSearch').fill('a')
    p.locator('#picMore').tap()
    p.locator('.picWord .link').last.tap()
    p.locator('[onclick^="returnPicList"]').first.tap()
    assert p.input_value('#picSearch')=='a'
    assert p.locator('#picResults .picGrid > *').count()==48
    assert p.url.endswith('/toeic')
    fit()
    p.locator('#picSearch').fill('zzzzz123456')
    p.get_by_text('Xóa tìm kiếm và xem tất cả chủ đề',exact=True).tap()
    assert p.input_value('#picSearch')==''
    ev("flashHome(2);beginCards(flashTopics.findIndex(t=>t.course===2));deferCard()")
    queue=ev('cardQueue.map(w=>w.key)')
    p.reload(timeout=90000)
    assert ev('cardQueue.map(w=>w.key)')==queue
    ev("flashHome(2)")
    p.locator('button[onclick="flash()"]').tap()
    assert ev('cardQueue.map(w=>w.key)')==queue
    assert not errors,errors
    print('Mobile course boundaries, drafts, pagination, image filters OK')
