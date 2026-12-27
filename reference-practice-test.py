import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    ev('show(2)')
    assert p.locator('#reference article button[onclick^="practiceReference"]').count()==36
    result=ev("""()=>{
      const original=desk.quiz,counts=[0,0,0],invalid=[]
      try {
        desk.quiz=qs=>{
          for(const q of qs){
            if(!q.p||!q.e||!q.a||!q.o.includes(q.a)||new Set(q.o.map(norm)).size!==q.o.length||q.e.includes('undefined'))invalid.push(q.p)
            counts[q.course]++
          }
        }
        practiceReference()
        patternTopics.forEach(t=>matchPatternMeaning(t.i))
      }finally{desk.quiz=original}
      return [counts,invalid]
    }""")
    print(result[0],len(result[1]),result[1][:3],flush=True)
    assert result==[[1672,1600,1600],[]]
    for action in ['practiceReference(0,0)','practiceReference(1)','practiceReference(2)','matchPatternMeaning(0)','matchPatternMeaning(100)','matchPatternMeaning(299)','matchPatternMeaning(599)']:
        ev(action)
        if action.startswith('match'):
            topic=int(action.split('(')[1][:-1])
            answer=p.evaluate('i=>patternTopics[i].words.find(w=>w.translation===el("quickForm").previousElementSibling.textContent).example',topic)
            buttons=p.locator('#quickForm button')
            buttons.nth(next(i for i,v in enumerate(buttons.all_text_contents()) if v!=answer)).tap()
            assert 'Câu bạn chọn có nghĩa là' in p.locator('#quickResult').inner_text()
        else:
            p.locator('#quickForm button').first.tap()
        assert len(p.locator('#quickResult p').last.inner_text())>30
        assert ev('desk.dialog.scrollWidth<=desk.dialog.clientWidth+1')
        p.locator('#quickResult button').last.tap()
        assert p.locator('#quickForm').is_visible()
        ev('desk.dialog.close()')
    assert not errors,errors
    print('Reference and meaning quizzes OK')
