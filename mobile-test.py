import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(viewport={'width':360,'height':760},is_mobile=True,has_touch=True)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.set_default_timeout(4000)
 p.goto(sys.argv[1] if len(sys.argv)>1 else "http://localhost:4388/")
 ev=p.evaluate
 for width,height in [(320,640),(375,812),(390,844),(430,932),(740,360),(768,1024),(844,390),(1280,800)]:
  p.set_viewport_size(dict(width=width,height=height))
  ev("show(0)")
  if width<=740 or height<=500 and width<=1024:
   assert p.locator('#mainNav').is_hidden()
   p.locator('#mobileMenu').tap()
   assert p.locator('#mainNav button').count()==8
   p.locator('#mainNav button').last.tap()
   assert p.locator('#mainNav').is_hidden() and ev('page===7')
   p.locator('#mobileMenu').tap()
   p.keyboard.press('Escape')
   assert p.locator('#mainNav').is_hidden()
   ev("lab('patterns',297)")
   p.locator('.patternModes select').select_option('4')
   p.locator('#tileBank button').first.tap()
   p.locator('#builtSentence button').first.tap()
   assert ev('patternRun.built.length===0')
   p.locator('.lessonSteps button').last.tap()
   assert ev('patternRun.topic.i===298 && patternRun.mode===4')
   p.locator('.lessonSteps button').first.tap()
   assert ev('patternRun.topic.i===297 && patternRun.mode===4')
   ev("lab()")
   assert ev("parseFloat(getComputedStyle(document.querySelector('.goalMeter select')).fontSize)>=16")
  else:
   assert p.locator('#mainNav').is_visible() and p.locator('#mobileMenu').is_hidden()
  for fn in [*[f'show({j})' for j in range(8)],"lab('patterns',297,1)","picTopic(0)","lab()","lab('settings')","lab('plan')","lab('ipa')","openExam(0,true);beginSection()"]:
   ev(fn)
   assert ev("document.documentElement.scrollWidth<=innerWidth"),(width,fn)
  assert ev("document.querySelector('.timerbar').offsetHeight<90")
  ev("haltExam();setNight()")
 assert not errors,errors
 print('Mobile OK')
