import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':340,'height':680},service_workers='block')
 p.goto(sys.argv[1],timeout=90000)
 p.wait_for_function("typeof incomingStudyCode!=='undefined' && patternTopics.length===903")
 ev=p.evaluate
 ev("""async()=>{
 const cache=JSON.stringify([{id:0,photo:0,meaning:'test'}])
 localStorage.lingoMaterials=cache
 const save=largeStore
 try{
  largeStore=async()=>{throw Error('blocked')}
  await cachedMaterials()
  if(localStorage.lingoMaterials!==cache)throw Error('lost original')
 }finally{largeStore=save}
 await cachedMaterials()
 if(localStorage.lingoMaterials||JSON.stringify(await largeStore('get','materials'))!==cache)throw Error('migration')
 await largeStore('delete','materials')
 upgrade.reader()
 el('readInput').value='Read this sentence. '.repeat(35)
 upgrade.parse()
 upgrade.part(15)
 await upgrade.localText(0)
 }""")
 p.reload(timeout=90000)
 p.wait_for_function("typeof incomingStudyCode!=='undefined'")
 ev("async()=>{upgrade.reader();await upgrade.localText(1)}")
 assert ev("upgrade.readStart===15&&upgrade.lines.length===35&&desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
 ev("async()=>{window.confirm=()=>true;await upgrade.localText(2)}")
 assert ev("async()=>!(await largeStore('get','reading'))")
 assert ev("picWords.every(w=>deck[picDeckKey(w.id)].photo===w.id)")
 print('IndexedDB migration, failure retention, reader position and photo IDs OK')
 b.close()
