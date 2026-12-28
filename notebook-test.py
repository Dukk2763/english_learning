import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':320,'height':650},is_mobile=True,has_touch=True,service_workers='block')
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],timeout=90000)
 ev=p.evaluate
 assert not errors,errors
 assert [216,216,0]==ev("""()=>{let ws=phraseUnits.flatMap(u=>u.words);return [ws.length,new Set(ws.map(w=>w.en)).size,ws.filter(w=>deck.some(x=>norm(x.en)===norm(w.en))).length]}""")
 assert ev("""()=>{const orig=desk.quiz;let n=0;try{desk.quiz=(qs,time)=>{if(time===180&&qs.length===6&&qs.every(q=>q.o.includes(q.a)&&new Set(q.o).size===4&&q.e&&!q.e.includes('undefined')))n++};phraseUnits.forEach(u=>studyHub.unitTest(u.id));return n===36}finally{desk.quiz=orig}}""")
 ev("lookupBox('bus pass')")
 assert p.locator('#matches [data-phrase="0-0"]').count()==1
 ev("popup.close();vocabulary(-1,'bus pass')")
 p.locator('#results [data-phrase="0-0"] button').tap()
 ev("learning.stars[0]=true;studyHub.keep([['luggage tag','thẻ hành lý']])")
 p.goto(sys.argv[1],timeout=90000)
 ev('studyHub.notes()')
 assert ev('studyHub.bookRows.length')==3
 p.fill('#bookQuery','bus pass')
 p.tap('#bookLearn')
 assert not p.locator('#bookBack').is_visible()
 p.tap('#bookFlip')
 assert 'thẻ xe buýt' in p.inner_text('#bookBack')
 p.tap('#bookAgain')
 p.tap('#againWords')
 p.tap('#bookFlip')
 p.tap('#bookYes')
 ev("studyHub.notes()")
 assert ev('studyHub.unseen.length')==2
 ev("studyHub.unit(0)")
 assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
 ev("studyHub.unitTest(0)")
 for i in range(6):
  p.locator('#quickForm button').first.tap()
  assert ' — ' in p.inner_text('#quickResult')
  p.locator('#quickResult button').last.tap()
 assert p.locator('dialog').get_by_text('Chọn đề khác').count()
 assert not errors,errors
 ev("desk.dialog.close();lookupBox('apple')")
 p.locator('#dictExtra .wordActions').first.wait_for(state='attached')
 ev("document.querySelector('#dictExtra li button.link').click();popup.close();studyHub.notes()")
 assert ev("studyHub.bookRows.some(w=>w.en==='apple'&&w.personal&&w.vi)")
 p.fill('#bookQuery','apple')
 p.once('dialog',lambda d:d.accept())
 p.locator('#bookList').get_by_text('Bỏ lưu').first.tap()
 assert ev("!Object.hasOwn(desk.data.words,'apple')")
 assert not errors,errors
 print('Notebook, persistence, 36 quizzes and mobile controls OK')

