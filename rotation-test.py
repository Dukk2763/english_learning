import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome")
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(6000)
 p.goto(sys.argv[1],timeout=90000)
 ev=p.evaluate
 def size(w,h):
  p.set_viewport_size({'width':w,'height':h})
  p.wait_for_timeout(250)
  assert ev("document.documentElement.scrollWidth<=innerWidth+1"),(p.url,w,h)
 def visible():
  info=ev("""()=>{const f=document.activeElement,r=f.getBoundingClientRect();return [f.tagName,r.top,r.bottom,document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)===f]}""")
  assert info[1]>=-1 and info[2]<=ev('visualViewport.height')+1 and info[3],(p.url,info)
 ev("lab('patterns',2,2)")
 field=p.locator('#patternQuiz input')
 field.fill('unfinished')
 size(844,390)
 size(844,185)
 visible()
 size(844,390)
 p.locator('.lessonSteps button').last.tap()
 p.locator('.lessonSteps button').first.tap()
 assert field.input_value()=='unfinished'
 field.press('Enter')
 assert ev('patternRun.locked && patternRun.missed.length===1')
 p.reload(timeout=90000)
 assert ev('patternRun.locked && patternRun.missed.length===1')
 ev('nextPattern()')
 assert field.input_value()==''
 ev("lab('patterns',297,4);moveTile(0,false)")
 tiles=ev('[patternRun.bank,patternRun.built,patternRun.queue[0].key]')
 p.locator('.lessonSteps button').last.tap()
 p.locator('.lessonSteps button').first.tap()
 assert ev('[patternRun.bank,patternRun.built,patternRun.queue[0].key]')==tiles
 size(390,844)
 ev('openExam(2,true);switchSection(1);beginSection();goExamQuestion(2)')
 inp=p.locator('#q2 input').first
 inp.fill('library')
 end=ev('session.end')
 for w,h in [(844,390),(844,184),(390,430),(390,844),(740,360),(568,220),(568,320)]:
  size(w,h)
  visible()
  assert ev("session.answers[1][2]==='library'&&session.lastQuestion===2") and end==ev('session.end')
 ev("show(7);upgrade.audio(200)")
 p.locator('#labBlank').fill('apple')
 size(844,195)
 visible()
 size(390,844)
 assert p.locator('#labBlank').input_value()=='apple'
 ev('upgrade.move(1)')
 assert p.locator('#labBlank').input_value()==''
 ev('upgrade.move(-1)')
 assert p.locator('#labBlank').input_value()=='apple'
 ev("desk.dialog.close();lookupBox('test')")
 p.locator('#quick').fill('example')
 size(844,195)
 visible()
 size(844,390)
 assert p.locator('#quick').input_value()=='example'
 ev('popup.close();writeTask(skillLibraryRows(2,2)[0].id)')
 p.locator('#essayText').fill('My first paragraph.')
 size(844,190)
 visible()
 size(360,740)
 assert p.locator('#essayText').input_value()=='My first paragraph.'
 # Simulate an overlay keyboard without resizing the CSS layout viewport.
 size(844,390)
 ev('''()=>{Object.defineProperty(visualViewport,'height',{configurable:true,value:182});visualViewport.dispatchEvent(new Event('resize'))}''')
 p.wait_for_timeout(220)
 visible()
 assert ev("innerHeight===390 && document.documentElement.classList.contains('typingMobile')")
 ev('delete visualViewport.height;visualViewport.dispatchEvent(new Event("resize"))')
 assert not errors,errors
 print('Rotation, reduced keyboard viewport, mode switching and draft recovery OK')
