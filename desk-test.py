import sys, json
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':320,'height':760},service_workers='block')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4411/')
    ev=page.evaluate
    assert ev("wordData.pairs.length===10000 && new Set(wordData.pairs.map(x=>norm(x[0]))).size===10000")
    assert ev("desk.sounds.length===1000 && new Set(desk.sounds.map(x=>x.join(':'))).size===1000")
    assert all(Path(f).is_file() for f in ev("clips.map(c=>c.path)"))
    ev("intro(0);start();answer(1);show(0);desk.open(desk.data.recent[0])")
    assert ev("history.state.choice===1&&pos===0")
    ev("desk.notes();el('studyPin').checked=true;el('studyNote').value='Kiểm tra';el('studyKeep').click()")
    ev("desk.home();desk.search();el('studyQuery').value='apple';el('studyQuery').dispatchEvent(new Event('input'))")
    assert ev("desk.hits[0].title.toLowerCase()==='apple'")
    ev("desk.dialog.close();examHome();desk.examTab(2)")
    assert ev("main.querySelectorAll('[data-paper=\"2\"]:not([hidden])').length===tests.filter((_,i)=>!isToe(i)).length && tests.filter((_,i)=>!isToe(i)).length>=21")
    ev("desk.home();desk.chart();el('chartDraft').value='Draft in progress';el('chartDraft').oninput();desk.dialog.close()")
    ev("localStorage['lingo:/thi-thpt/2020:practice1']='{}';localStorage['lingo:/thi-thpt/2020/goc']='{}';localStorage.secret='secret'")
    with page.expect_download() as download:
        ev('desk.backup()')
    path=download.value.path()
    obj=json.loads(path.read_text('utf8'))
    assert 'secret' not in obj['records'] and len([k for k in obj['records'] if 'thi-thpt' in k])==2
    ev("desk.data.chart='Changed';desk.save()")
    page.on('dialog',lambda d:d.accept())
    with page.expect_navigation(wait_until='commit',timeout=60000):
        page.locator('main input[type=file]').set_input_files(str(path))
    page.wait_for_selector("#studyDock",state="attached",timeout=60000)
    assert ev("desk.data.chart==='Draft in progress' && Object.values(desk.data.notes).includes('Kiểm tra')")
    ev("desk.home();desk.truth();const ans=Object.values(desk.data.quizzes).at(-1).qs[0].a;[...el('quickForm').children].find(b=>b.textContent!==ans).click()")
    assert ev("Object.keys(desk.data.quickErrors).length===1")
    ev("desk.retry();const ans=Object.values(desk.data.quizzes).at(-1).qs[0].a;[...el('quickForm').children].find(b=>b.textContent===ans).click()")
    assert ev("Object.keys(desk.data.quickErrors).length===0")
    for case in ['desk.reader(199)','desk.foundation(77)','desk.home()','lab("sentences",1999)','lab("shadow",199)','desk.mapTest()','desk.part7()','desk.soundsQuiz(49)','desk.extra("x")']:
        ev(case)
        assert ev("document.documentElement.scrollWidth<=innerWidth"),case
    assert ev("desk.frames.length===20&&desk.frames.every(g=>g.rows.length===20)&&new Set(desk.frames.flatMap(g=>g.rows.map(r=>r.head+' '+g.form+' '+g.tail))).size===400")
    assert ev("desk.conversations().length===200")
    ev("desk.framesPage(19);desk.frameQuiz();desk.stages(6);desk.dialog.close()")
    for action in ['desk.essay(4)','desk.speaking(3)','desk.transform()','desk.catalogue()','desk.catalogue(true)','desk.relations(4)','desk.halves()']:
        ev(action)
        assert ev("document.documentElement.scrollWidth<=innerWidth"),action
    assert ev("desk.spellPairs().length===500")
    ev("desk.confuse(49);desk.match()")
    ev('''for(const x of document.querySelectorAll('#matchWords [data-side="0"]')){
        x.click()
        document.querySelector('#matchWords [data-side="1"][data-match="'+x.dataset.match+'"]').click()
    }''')
    assert ev("learning.history[0].includes('5 lượt')")
    ev("desk.wordGroups()")
    assert ev("desk.lexGroups.verbsVi.length===500 && desk.lexGroups.verbs.length===1000 && desk.lexGroups.expressions.length===1000 && Object.keys(desk.lexGroups.related).length>=2000")
    ev("desk.wordGroups(2);desk.groupQuiz()")
    ev("desk.workBank()")
    assert ev("desk.bank.length===5000 && new Set(desk.bank.map(x=>x[2])).size===5000")
    assert ev("el('setList').children.length===25")
    page.locator('#onlyEdited').check()
    assert ev("el('setCount').textContent.startsWith('55 ')")
    page.locator('#setSearch').fill('turnover')
    assert ev("el('setList').innerText.includes('Bộ 41')")
    page.locator('#setNumber').fill('41')
    page.locator('#openSet button').click()
    assert ev("el('quickForm').children.length===4&&Object.values(desk.data.quizzes).at(-1).qs.some(q=>q.p.includes('suggestion')||q.a==='suggestion')")
    ev("desk.workBank();desk.workSet(249,false)")
    assert ev("el('quickForm').children.length===4")
    ev("desk.workBank(true)")
    assert ev("desk.workRows.length>=400")
    ev("desk.workSet(0,true)")
    assert not errors,errors
    print('Personal workspace, mobile navigation, study and backup OK')
    browser.close()
