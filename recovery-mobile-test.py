import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 ctx=b.new_context(viewport=dict(width=320,height=670),has_touch=True,is_mobile=True,service_workers='block')
 errors=[]
 def start():
  page=ctx.new_page()
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.set_default_timeout(12000)
  page.goto(sys.argv[1],timeout=90000)
  page.wait_for_function("typeof incomingStudyCode!=='undefined' && tests.length>=51",timeout=90000)
  return page
 p=start()
 count=p.evaluate("clips.length")
 prefix='#/' if p.evaluate("staticSite") else '/'
 p.goto(sys.argv[1].rstrip('/')+prefix+'tu-hoc/chep-chinh-ta/'+str(count),timeout=90000)
 p.fill('#transcription','unfinished text')
 p.wait_for_function("el('draftNotice').textContent.includes('Đã lưu')")
 p.close()
 p=start()
 ev=p.evaluate
 ev('dictHome(clips.at(-1).l.course)')
 p.locator('details:has(button[onclick="dictate('+str(count-1)+')"]) summary').first.click()
 p.locator('details button[onclick="dictate('+str(count-1)+')"]').first.click()
 assert p.input_value('#transcription')=='unfinished text'
 ev('compareClip(clips.length-1)')
 p.tap('#comparison .filters button:first-child')
 assert ev("!!el('quick').value")
 ev('popup.close()')
 p.set_viewport_size(dict(width=640,height=320))
 assert ev("document.documentElement.scrollWidth<=innerWidth+1")
 p.fill('#transcription',ev('clips.at(-1).text'))
 ev('compareClip(clips.length-1)')
 p.reload(timeout=90000)
 assert not p.input_value('#transcription')
 ev("upgrade.snapshot(false,true)")
 ev("upgrade.snapshot(true)")
 p.wait_for_selector('[data-snapshot]')
 assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
 ev("desk.dialog.close();examHome();openExam(44);beginSection()")
 assert ev("""()=>{const original=Storage.prototype.setItem
 try{
  Storage.prototype.setItem=()=>{throw Error('quota')}
  session.answers[0][0]='Barton';saveAttempt()
  return JSON.parse(desk.backupText()).records[key(44)].answers[0][0]==='Barton'&&!!el('saving').querySelector('button')
 }finally{Storage.prototype.setItem=original;saveAttempt()}
 }""")
 assert ev('!storageFailed&&!unsavedExams.size')
 assert not errors,errors
 print('New tab, missing word lookup, landscape, draft clearance, snapshots and quota recovery OK')
 b.close()
