from pathlib import Path
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True,args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
 page=b.new_page(viewport={"width":390,"height":844})
 page.set_default_timeout(8000)
 page.set_default_navigation_timeout(90000)
 errors=[]
 page.on("pageerror",lambda ex: errors.append(str(ex)))
 page.on("dialog",lambda d:d.accept())
 page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4388/')
 ev=page.evaluate
 print(errors)
 def fit():
  assert ev('document.documentElement.scrollWidth<=innerWidth'),ev('[document.documentElement.scrollWidth,document.body.innerText.slice(0,80)]')
 fit()

 page.goto(sys.argv[1]+'#/tu-hoc' if len(sys.argv)>1 else 'http://localhost:4388/tu-hoc')
 assert ev('deck.length>=8532&&clips.length>=3000&&clips.length>=3000&&new Set(clips.map(x=>x.path)).size===clips.length')
 fit()
 ev('placement()')
 for k in range(15):
  if k==7:page.reload()
  page.locator('.placementOption').first.click()
 assert ev('learning.placement.length')==15
 ev('show(4)')
 page.locator('details').first.locator('summary').click()
 page.locator('.word button[aria-pressed]').first.click()
 page.reload()
 assert ev('learning.stars[0]')
 ev("flashHome();beginCards('saved')")
 page.locator('.flip').click()
 fit()
 page.locator('#meaning button').last.click()
 page.reload()
 assert ev('learning.cards[0].stage')==1
 ev('learning.errors={};intro(0);start();answer(1);mistakes()')
 page.reload()
 assert ev('Object.keys(learning.errors).length')==1
 page.locator('.item').first.click()
 page.locator('[data-index="0"]').click()
 assert ev('!Object.keys(learning.errors).length')
 ev('dictate(0)')
 ev("el('clip').play()")
 page.wait_for_function("el('clip').currentTime>0")
 page.locator('textarea').fill('wrong')
 ev('compareClip(0)')
 assert ev("!!document.querySelector('del')")
 page.locator('textarea').fill(ev('clips[0].text'))
 ev('compareClip(0)')
 page.reload()
 assert ev('learning.dict[0]')
 page.locator('details:has(#voiceButton) > summary').click()
 page.locator('#voiceButton').click()
 page.wait_for_function("voiceSession?.recorder?.state==='recording'")
 page.wait_for_timeout(550)
 page.locator('#voiceButton').click()
 page.wait_for_selector('#myVoice audio')
 ev('show(7)')
 assert ev('voiceSession===null')
 assert ev('learning.days[dayKey()]')==20  # 15 placement, one card, two quiz attempts, two dictations
 for w in [390,768,990,1200]:
  page.set_viewport_size({'width':w,'height':800})
  for path in ['show(0)','show(7)','flashHome()','dictHome()','placement()','mistakes()']:
   ev(path)
   fit()
 print('learner OK',errors)
 assert not errors
 b.close()
