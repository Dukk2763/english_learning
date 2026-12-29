import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(service_workers='block',viewport=dict(width=360,height=680))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],timeout=90000)
 wait=lambda:p.wait_for_function("typeof tests!=='undefined'&&tests.length===47",timeout=90000)
 wait()
 ev=p.evaluate
 ev("""()=>{
  learning.workspace.longNote='x'.repeat(220000)
  saveLearning()
  progressStore.set(key(44),JSON.stringify({answers:[{0:'Barton'}, {}, {0:'a'.repeat(36000)}],si:2,bi:0,end:Date.now()+100000}))
 }""")
 p.wait_for_function("localStorage.lingoPractice1.startsWith('@lingo-db:')&&localStorage[key(44)].startsWith('@lingo-db:')")
 p.reload(timeout=90000)
 wait()
 assert ev("learning.workspace.longNote.length===220000&&readAttempt(44).answers[0][0]==='Barton'")
 assert ev("JSON.parse(desk.backupText()).records[key(44)].answers[2][0].length===36000")
 assert ev("""()=>{
 const old=localStorage.lingoPractice1
 try{progressStore.replace([['lingoPractice1','t'.repeat(7000000)]],desk.keys());return false}catch{}
 return old===localStorage.lingoPractice1&&JSON.parse(progressStore.get('lingoPractice1')).workspace.longNote.length===220000
 }""")
 ev("learning.workspace.longNote='updated';saveLearning()")
 p.reload(timeout=90000)
 wait()
 assert ev("learning.workspace.longNote==='updated'")
 assert not errors,errors
 print('IndexedDB progress and exam hydration, backup, quota rollback and immediate reload OK')
 b.close()
