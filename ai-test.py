from pathlib import Path
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True,args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
 page=b.new_page(viewport={"width":390,"height":844})
 page.set_default_timeout(4000)
 errors=[]
 page.on("pageerror",lambda ex: errors.append(str(ex)))
 page.on("dialog",lambda d:d.accept())
 page.goto('http://localhost:4388/')
 ev=page.evaluate
 print(errors)
 def fit():
  assert ev('document.documentElement.scrollWidth<=innerWidth'),ev('[document.documentElement.scrollWidth,document.body.innerText.slice(0,80)]')
 fit()


 import base64
 page.goto('http://localhost:4388/cham-ai/writing/1/2')
 assert ev("!!el('essay')")
 page.fill('#essay','I has a car.')
 page.reload()
 assert ev("el('essay').value")=='I has a car.'
 mock={'scores':[6,6,5,5],'reasons':['reason']*4,'strength':'evidence','fixes':[{'before':'I has','after':'I have','why':'example','practice':'drill'}],'plan':['exercise'],'transcript':'sample'}
 seen=[]
 def intercept(route):
  if route.request.method=='GET':
   route.continue_()
   return
  data=route.request.post_data_json
  seen.append(data['kind'])
  if data['kind']!='writing':
   wav=base64.b64decode(data['audio'])
   assert wav[:4]==b'RIFF' and int.from_bytes(wav[24:28],'little')==24000
  route.fulfill(json=mock)
 page.route('**/api/grade',intercept)
 def grade():
  page.locator('button[onclick^=sendGrade]').first.click()
  page.wait_for_selector('.aiOutput .criterion')
  fit()
 def record(stop=True):
  page.click('#voiceButton')
  page.wait_for_function("voiceSession?.recorder?.state==='recording'")
  page.wait_for_timeout(1500)
  if stop:
   page.click('#voiceButton')
   page.wait_for_selector('#myVoice audio')
 grade()
 ev("studio('speaking',2,1)")
 record()
 grade()
 ev('dictate(0)')
 record()
 grade()
 ev("openExam(2);session.si=3;session.answers=[{},{},{0:'I has a car.',1:'I has a car.'}];beginSection()")
 record(False)
 ev('session.end=Date.now()+440000;tick()')
 page.wait_for_function('!!aiRecords.get(session)?.[0]')
 assert ev('session.bi')==1
 ev('finishSection();review(3)')
 grade()
 ev('review(2)')
 grade()
 assert ev('!!session.ai.writing0&&!!session.ai.speaking0')
 assert seen==['writing','speaking','pronunciation','speaking','writing']
 print('AI simulated:',seen,errors)
 assert not errors
 b.close()
