import sys
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    p=b.new_page(viewport={'width':340,'height':615},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(8000)
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    files=ev('[0,1,2].map(i=>desk.mediaFiles(i))')
    for f in files:
        print(len(f), f[:3],flush=True)
        assert all(Path('.test-tools/pages/english_learning'+x).is_file() for x in f)
    assert ev("""()=>{
      const orig=desk.quiz
      let n=0
      try{
       for(const mode of [2,3])for(const u of phraseUnits){
        desk.quiz=(qs,t)=>{
         if(t||!qs.every(q=>q.full&&!q.o.length&&u.words.some(w=>q.e.includes(w.translation)&&(mode===2?q.listen===w.s&&q.a===w.s:q.a===w.en&&q.p.replace('___',q.a).endsWith(w.s)))))throw Error(u.title)
         n+=qs.length
        }
        studyHub.unitTest(u.id,mode)
       }
       return n===6000
      }finally{desk.quiz=orig}
    }""")
    ev("studyHub.unitTest(78,2)")
    p.fill('#quickAnswer',ev("Object.values(desk.data.quizzes)[0].qs[0].a"))
    p.tap('#quickForm button')
    assert 'Đúng' in p.inner_text('#quickResult')
    ev("desk.dialog.close();desk.data.issues=[{note:'test',question:'q',date:dayKey()}];desk.issueBoard()")
    p.tap('[data-toggle]')
    assert ev('desk.data.issues[0].resolved')
    ev("desk.dialog.close()")
    ev('studyHub.daily(1)')
    assert p.locator('#scoreGoal option').count()==8
    ev("el('scoreGoal').value='2';el('goalDate').value=dayKey(4);studyHub.setGoal(1)")
    assert ev('desk.data.bandGoals[1]===2&&studyHub.dailyQs.length===15')
    ev("studyHub.daily(2)")
    assert p.locator('#scoreGoal option').count()==10
    ev("studyHub.library(true)")
    assert p.locator('dialog[open] button.item').count()==12
    ev('desk.dialog.close()')
    for i in (0,2):
        ev(f"openExam({i},true);session.answers=[{{}},{{}},{{}},{{}}];session.done=true;report()")
        print(ev("examGroups().map(g=>[g.label,g.items.length])"),flush=True)
        assert ev("examGroups().reduce((n,g)=>n+g.empty.length,0)===(isToe(examId)?200:80)")
        p.tap('#sectionBreakdown summary')
        p.locator('#sectionBreakdown button').first.tap()
        assert p.locator('#partBody').count()==1
    assert not errors,errors
    print('OK course media, 6000 writing and dictation prompts, reports, retries')
