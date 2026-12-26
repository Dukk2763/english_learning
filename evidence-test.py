import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome')
 page=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,service_workers='block')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto(sys.argv[1],timeout=90000)
 def run(js):
  return page.evaluate('()=>{'+js+'}')
 assert len(run("""let out=[];function verify(name){let b=main.querySelector('.proofLink');if(!b)throw Error(name+' missing '+main.innerText.slice(-110));b.click();let mark=main.querySelector('mark.readProof');if(!mark)throw Error(name);out.push(name+' '+mark.textContent.slice(0,16));main.querySelector('.proofBack').click()}
for(let i of [0,99]){lab('read',i);checkPlus(currentPlus.target);verify('story'+i)}
for(let i of [0,15]){lab('scores',i,3);checkPlus(currentPlus.target);verify('band'+i)}
lab('parts',0,6);checkPlus(currentPlus.target);verify('part')
zeroStart(36);zeroCheck(0);verify('zero')
id=lessons.findIndex(l=>l.passage);start();answer(0);verify('lesson')
for(let i of [0,120,200]){usageQuiz(2000+i);checkPlus(currentPlus.target);verify('skill'+i)}
return out"""))==10
 for original in (True,False):
  stats=run("""let out=[];for(let year=2017;year<=2026;year++){schoolPaper(year,false,ORIGINAL);el('startSheet').click();el('submitSheet').click();let links=[...main.querySelectorAll('.proofLink')];out.push([year,links.length]);for(const b of links){b.click();let mark=main.querySelector('mark.readProof');if(!mark)throw Error(year);main.querySelector('.proofBack').click()}}return out""".replace('ORIGINAL',str(original).lower()))
  assert [n for _,n in stats]==[20,20,18,17,17,17,17,17,35,35],stats
 print('THPT and skills OK')
 counts=run("""let stats=[],bad=[];for(let t=0;t<tests.length;t++){examId=t;session={answers:[{},{}],submitted:[true,true]};main.innerHTML='<div id="review"></div>';review(1);let links=[...main.querySelectorAll('.proofLink')];stats.push(main.querySelectorAll('.review:has(.proofLink)').length);for(let b of links){if(!b.textContent.includes('Đoạn'))throw Error(t);let det=b.closest('details');det.open=true;b.click();if(!det.querySelector('mark.readProof'))throw Error(t+' mark');det.querySelector('.proofBack').click();det.open=false}}return stats""")
 assert sum(counts)==1100,counts
 print('TOEIC and IELTS OK')
 run('localStorage.clear()')
 page.goto(sys.argv[1],timeout=90000)
 page.reload(timeout=90000)
 run('schoolPaper(2025,false,true);el("startSheet").click()')
 assert not page.locator('.proofLink').count()
 page.locator('#submitSheet').click()
 link=page.locator('#item26 .proofLink')
 assert 'Đoạn 3' in link.inner_text()
 link.tap()
 page.locator('mark.readProof').first.wait_for()
 assert '[III]' in page.locator('mark.readProof').first.inner_text()
 assert page.locator('mark.readProof').first.bounding_box()['y']<568
 page.locator('.proofBack').tap()
 assert not page.locator('mark.readProof').count()
 assert run('return document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('Mobile highlight and return OK')
 browser.close()
