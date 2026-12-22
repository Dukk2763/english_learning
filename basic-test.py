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


 page.locator('.zeroBanner .active').click()
 assert page.url.endswith('/mat-goc/bai-1')
 page.locator('.zero .filters button').first.click()
 page.wait_for_function('zeroAudio.currentTime>0')
 fit()
 page.locator('.zero .primary').click()
 ev('zeroCheck(zeroRun.options.findIndex(x=>x!==zeroRun.answer))')
 page.reload()
 assert ev('Object.keys(zeroProgress.errors).length')==1
 ev('zeroMistakes()')
 page.locator('.zero .item').click()
 ev('zeroCheck(zeroRun.options.indexOf(zeroRun.answer));zeroAdvance()')
 assert ev('Object.keys(zeroProgress.errors).length')==0
 ev('''()=>{
 for(let i=0;i<36;i++){
 zeroLesson(i)
 el('zeroWrite').value=zeroPatterns[i].at(-2)
 zeroWrite(i)
 if(!el('zeroHint').innerText.includes('Đúng'))throw Error(i)
 }
 for(let i=0;i<45;i++){
 if(i<42)zeroStart(i);else zeroDrill(i-42)
 const r=zeroRun
 for(let j=0;j<r.size;j++){
 if(r.mode==='sort'){
 const order=r.answer.split(' ')
 for(let word of order)zeroOrder(r.options.findIndex((w,k)=>w===word&&!r.picked.includes(k)))
 zeroCheck()
 }else{
 if(i<36&&j>=4&&!el('zeroChoices').parentNode.innerText.includes('___'))throw Error('missing blank '+i)
 if(new Set(r.options).size!==r.options.length)throw Error('options '+i)
 zeroCheck(r.options.indexOf(r.answer))
 }
 if(r.miss.length)throw Error(i+' '+j)
 zeroAdvance()
 }
 }
 }''')
 page.goto('http://localhost:4388/mat-goc')
 assert ev('zeroCount()')==42
 for w in (390,1040):
  page.set_viewport_size({'width':w,'height':800})
  for tab in ['zeroHome()','zeroTools(0)','zeroTools(1)','zeroTools(2)','zeroStart(36)','zeroLesson(12)','show(0)']:
   ev(tab)
   fit()
 assert not errors,errors
 print('Basics OK')
 b.close()
