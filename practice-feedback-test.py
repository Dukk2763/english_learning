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
    ev("""desk.dialog.close();studyHub.custom();el('practiceFeedback').selectedIndex=1;
       el('practiceType').selectedIndex=3;el('practiceN').value=2;studyHub.generate()""")
    p.tap('#quickForm button')
    assert 'Đã ghi nhận' in p.inner_text('#quickResult')
    assert not p.locator('#quickResult details').count()
    ev('desk.dialog.close()')
    p.reload(timeout=90000)
    ev('studyHub.resume(1)')
    assert not p.locator('#previousFeedback').count()
    p.tap('#quickForm button')
    p.tap('#quickAdvance')
    assert p.locator('dialog summary').filter(has_text='Giải thích câu').count()==2
    ev("""desk.dialog.close();desk.quiz([{p:'Spell it',a:'morning',o:[],listen:'morning'},
       {p:'Second',a:'night',o:[]}],0,'Nhập thử')""")
    p.fill('#quickAnswer','morn')
    for size in [(620,320),(320,580)]:
        p.set_viewport_size(dict(zip(['width','height'],size)))
        p.reload(timeout=90000)
        ev('studyHub.resume(1)')
        assert p.input_value('#quickAnswer')=='morn'
        assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
    p.fill('#quickAnswer','morning')
    p.tap('#quickForm button')
    p.tap('#quickAdvance')
    assert p.input_value('#quickAnswer')==''
    p.fill('#quickAnswer','   ')
    p.tap('#quickForm button')
    assert ev("!el('quickForm').hidden&&!el('quickAnswer').validity.valid")
    p.fill('#quickAnswer','night')
    p.press('#quickAnswer','Enter')
    assert p.inner_text('#quickAdvance')=='Xem kết quả'
    p.tap('#quickAdvance')
    ev('studyHub.unit(78)')
    p.get_by_role('button',name='Nghe chọn nghĩa').tap()
    assert p.locator('#quickForm button').count()==4
    assert p.get_by_role('button',name='Nghe chậm').is_visible()
    assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
    assert ev("""()=>{
     const quiz=desk.quiz
     let count=0
     try{
      for(const u of phraseUnits){
       desk.quiz=(qs,time)=>{
        if(time!==0||qs.some(q=>q.course!==u.course||q.skill!=='Nghe'||new Set(q.o).size!==4||
         !q.o.includes(q.a)||!u.words.some(w=>w.en===q.listen&&w.vi===q.a&&q.e.includes(w.translation))))throw Error(u.title)
        count+=qs.length
       }
       studyHub.unitTest(u.id,true)
      }
      return count===3000
     }finally{desk.quiz=quiz}
    }""")
    p.tap('#quickForm button')
    ev("desk.dialog.close()")
    p.reload(timeout=90000)
    ev("studyHub.resume(1)")
    assert ev("!!el('previousFeedback')")
    for _ in range(9):
        p.tap('#quickForm button')
        p.tap('#quickAdvance')
    p.get_by_role('button',name='Đề tiếp theo →').tap()
    assert ev("Object.values(desk.data.quizzes).at(-1).qs.every(q=>q.phraseUnit===79&&q.listen)")
    assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
    assert not errors,errors
    print('Feedback, saved notes, daily statistics and Anki export OK')
