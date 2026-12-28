import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    a,c=[b.new_page(viewport={'width':340,'height':650},has_touch=True,is_mobile=True,service_workers='block') for _ in range(2)]
    errors=[]
    for p in (a,c):
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(16000)
        p.goto(sys.argv[1],timeout=90000)
        p.evaluate('desk.pairDevices()')
    a.evaluate("desk.data.quizNotes={test:'Sổ tay của mình'};desk.data.sample='abc'.repeat(35000)")
    a.evaluate("desk.data.words={pier:{en:'pier',vi:'cầu tàu',s:'At the pier',p:'At the ___'}}")
    c.evaluate("desk.data.quizNotes={test:'Giữ lại'};desk.data.words={bay:{en:'bay',vi:'vịnh'}}")
    a.tap('#pairSend')
    c.tap('#pairReceive')
    for x,y in [(a,c),(c,a)]:
        x.wait_for_selector('#pairOut textarea:visible')
        assert x.evaluate('desk.dialog.scrollWidth<=desk.dialog.clientWidth+1')
        y.fill('#pairIn textarea',x.input_value('#pairOut textarea'))
        y.tap('#pairConnect')
    a.tap('#pairPush')
    c.wait_for_selector('#pairApply:visible')
    assert c.evaluate('!desk.data.sample')
    c.evaluate('()=>{window.confirm=()=>{window.declined=true;return false}}')
    c.tap('#pairApply')
    assert c.evaluate('!desk.data.sample')
    c.wait_for_function('window.declined')
    c.evaluate('()=>{window.confirm=()=>true}')
    c.evaluate("window.alert=m=>window.lastMessage=m")
    c.tap('#pairMerge')
    c.wait_for_function("window.lastMessage?.startsWith('Đã gộp')")
    assert c.evaluate("()=>{const d=JSON.parse(localStorage.lingoPractice1).workspace;return d.words.pier&&d.words.bay&&d.quizNotes.test==='Giữ lại'&&!d.sample}")
    with c.expect_navigation(timeout=60000):
        c.tap('#pairApply')
    assert c.evaluate("desk.data.sample.length===105000&&desk.data.quizNotes.test==='Sổ tay của mình'")
    assert not errors,errors
    print('Pairing, chunked transfer, cancel and restore OK')
