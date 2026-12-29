import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(has_touch=True,service_workers='block',viewport={'width':320,'height':650})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1],timeout=90000)
    ev=page.evaluate
    accept=True
    page.on('dialog',lambda d:d.accept() if accept else d.dismiss())
    print(ev('[clips.length,deck.length,picWords.length,patternTopics.length,tests.length,spokenVi.size,typeof lingoFeatures]'),errors)
    assert ev("clips.length>=3000 && new Set(clips.map(c=>c.path)).size===clips.length")
    def fits():
        assert ev("document.documentElement.scrollWidth<=innerWidth+1"),ev("location.hash")
    ev('show(0)')
    fits()
    ev("desk.data.words={apple:{en:'apple',vi:'quả táo',s:'Pick an apple.'}};lingoFeatures.handsFree('notebook')")
    assert ev("el('hfWord').textContent")== 'apple'
    fits()
    ev("""() => {
        for(let i=0;i<275;i++)learning.cards[i]={stage:i%6,day:dayKey()}
        upgrade.rate(8,0,false,0)
        learning.errors['0-0']={times:3}
        learning.history=['2026-12-01 · Test']
        learning.stars[5]=true
        saveLearning()
    }""")
    ev("lingoFeatures.quickSync()")
    fits()
    ev("window.code=el('syncOut').value")
    assert ev("(async()=>Object.keys((await lingoFeatures.decodeSyncPayload(code)).c).length)()")==275
    ev("el('syncIn').value='LINGO1:e30';lingoFeatures._applySync(false)")
    assert ev("Object.keys(learning.cards).length===275")
    accept=False
    ev("learning.cards[300]={stage:2,day:dayKey()};el('syncIn').value=code;lingoFeatures._applySync(false)")
    assert ev("learning.cards[300].stage===2")
    accept=True
    ev("learning.cards={};learning.errors={};learning.history=[];saveLearning();el('syncIn').value=code;lingoFeatures._applySync(false)")
    print(ev("el('syncInMsg').textContent"))
    assert ev("learning.cards[8]?.fs && Object.keys(learning.cards).length===275 && learning.errors['0-0'].times===3 && learning.history.length===1 && learning.stars[5] && learning.workspace.words.apple.en==='apple'")
    assert ev("""async()=>{const r=indexedDB.open('lingo-snapshot:'+location.pathname);return new Promise(resolve=>{r.onsuccess=()=>{const k=r.result.transaction('daily').objectStore('daily').getAllKeys();k.onsuccess=()=>resolve(k.result.some(x=>x.includes('trước khi nhập')))}})}""")
    ev("learning.cards[280]={stage:1,day:dayKey()};el('syncIn').value=code;lingoFeatures._applySync(true)")
    assert ev("!!learning.cards[280]")
    ev("lingoFeatures.dailySession()")
    fits()
    ev("lingoFeatures._answerSession(0)")
    assert ev("learning.smartDraft.pos===0 && learning.smartDraft.locked")
    recorded=ev("JSON.stringify(learning.days)")
    page.reload(timeout=90000)
    page.wait_for_selector('#smartSession')
    assert ev("el('smartSession').textContent.includes('Câu 1/') && !!el('sessionFeedback').textContent")
    assert ev("JSON.stringify(learning.days)")==recorded
    ev('lingoFeatures._nextSession()')
    assert ev("el('smartSession').textContent.includes('Câu 2/') && !el('sessionFeedback').textContent")
    for w,h in [(568,320),(768,1024),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h})
        fits()
    ev('''()=>{for(let i=1;i<10;i++){lingoFeatures._answerSession(0);lingoFeatures._nextSession()}}''')
    assert ev("!learning.smartDraft && !el('smartSession')")
    ev("lingoFeatures.pronounce();lingoFeatures.roleplay();show(3)")
    fits()
    assert ev("lingoFeatures.scorePronunciation('my green coat','my green coat').score===100")
    assert ev("new Set(clips.map(c=>norm(c.text))).size===clips.length")
    transfer=ev('lingoFeatures.encodeSyncPayload()')
    other=browser.new_page(service_workers='block')
    other.goto(sys.argv[1]+'#sync='+transfer,timeout=90000)
    other.wait_for_selector('#syncIn',timeout=10000)
    assert other.locator('#syncIn').input_value()=='#sync='+transfer
    assert not errors,errors
    print('Smart session, notebook, QR transfer, snapshot and mobile layouts OK')

