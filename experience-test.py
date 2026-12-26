import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://localhost:4388/hoc')
 ev=p.evaluate
 ev("navigator.serviceWorker.ready.then(()=>true)")
 for mode in ['day','night']:
  ev('lab()')
  p.screenshot(path='.test-tools/'+mode+'.png')
  assert ev('document.documentElement.scrollWidth<=innerWidth')
  p.locator('#themeSwitch').click()
 ev('setNight()')
 p.goto('http://localhost:4388/tu-vung-tranh/241')
 p.locator('.picWord').first.wait_for()
 p.screenshot(path='.test-tools/card.png')
 assert ev("document.documentElement.classList.contains('night')")
 p.on('dialog',lambda d:d.accept('Ảnh cần kiểm tra'))
 p.locator('.picTurn').first.click()
 p.locator('.reportCard summary').first.click()
 p.get_by_text('Ảnh sai nghĩa',exact=True).first.click()
 assert ev("reports()[0].note==='Ảnh cần kiểm tra'")
 ev("lab('settings')")
 p.get_by_text('Phản hồi đã lưu',exact=True).click()
 p.get_by_text('Gỡ báo cáo',exact=True).click()
 assert ev('reports().length===0')
 assert ev("""picWords.every(w=>{
 const k=w.en.toLowerCase(), rows=wordData.examples[k]
 return rows.length>=1&&rows.length<=2&&new Set([w.example,...rows.map(x=>x[0])].map(x=>x.toLowerCase())).size===rows.length+1&&wordTypes(w.en).length>0})""")
 ev('show(0)')
 p.screenshot(path='.test-tools/home.png')
 assert not errors,errors
 print('Experience OK')
 b.close()
