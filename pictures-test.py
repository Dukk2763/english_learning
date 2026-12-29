from pathlib import Path
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
import hashlib,json
photos=[Path(f'photos/{10000+i}.jpg') for i in range(3750)]
assert len({hashlib.sha256(p.read_bytes()).digest() for p in photos})==3750
sources=json.loads(Path('photo-sources.json').read_text('utf8'))
assert len(sources)==3750 and len({url for _,url,_ in sources})==3750
for i,(pid,url,_) in enumerate(sources):
 assert url.startswith(f'https://images.pexels.com/photos/{pid}/'),i
 assert Path(f'audio/pic-{i}-example.mp3').stat().st_size>2000,i
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True,args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
 page=b.new_page(viewport={"width":390,"height":844})
 page.set_default_timeout(30000)
 errors=[]
 page.on("pageerror",lambda ex: errors.append(str(ex)))
 page.on("dialog",lambda d:d.accept())
 page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4388/')
 ev=page.evaluate
 print(errors)
 def fit():
  assert ev('document.documentElement.scrollWidth<=innerWidth'),ev('[document.documentElement.scrollWidth,document.body.innerText.slice(0,80)]')
 fit()



 ev('show(4)')
 page.fill('#search','qua tao')
 page.locator('#results .item').first.click()
 assert page.locator('.picWord').count()>=1
 page.fill('#picSearch','')
 fit()
 assert page.locator('.picTopic').count()==24 and ev('picResultsList.length')==375
 page.fill('#picSearch','qua tao')
 page.fill('#picSearch','apple')
 page.locator('.picWord').first.locator('.remember').click()
 page.reload()
 assert ev('picProgress.known[0]')
 page.fill('#picSearch','')
 page.locator('.picTopic').first.click()
 page.locator('.picWord .filters button').first.click()
 page.wait_for_function('zeroAudio.currentTime>0')
 fit()
 ev('picStart(0,0)')
 page.locator('[data-pic]').first.wait_for()
 ev('picAnswer((picRun.order[0][0]+1)%10)')
 ev('picHome();picReview()')
 ev('picAnswer(picRun.order[0][0]);picNext()')
 assert ev('picErrors().length')==0
 ev('''async()=>{
 exerciseDraft('picture:0:0',null)
 if(picWords.some(w=>deck[picDeckKey(w.id)]?.photo!==w.id))throw Error('picture id')
 if(photoSources.length!==3750||new Set(photoSources).size!==3750)throw Error('photo sources')
 if(new Set(picWords.map(w=>w.example.toLowerCase())).size!==3750)throw Error('duplicate sentences')
 if(picWords.some(w=>!w.example.toLowerCase().includes(w.en.toLowerCase())))throw Error('missing target')
 if(pictureTranslations.length!==3750)throw Error('translations')
 for(let start=0;start<3750;start+=20)await Promise.all(pictureArt.slice(start,start+20).map(async src=>{const img=new Image();img.src=src;await img.decode()}))
 if(new Set(picWords.map(w=>w.en.toLowerCase())).size!==3750)throw Error('duplicates')
 if(picCourses.map(c=>c.length).join()!=='78,67,116,114')throw Error('course counts')
 if(picNextTopic(109)!==120||picNextTopic(119)!==210||picNextTopic(209)!==302||picNextTopic(303)!==346||picNextTopic(367)!==368||picNextTopic(368)!==369||picNextTopic(369)!==372||picNextTopic(372)!=null)throw Error('navigation')
 // Keep the bulk scoring loop independent of browser navigation throttling.
 const originalVisit=visit, originalScroll=Element.prototype.scrollIntoView
 visit=()=>{}
 Element.prototype.scrollIntoView=()=>{}
 for(let t=0;t<375;t++){
 if(t%5===0)await new Promise(resolve=>setTimeout(resolve,5))
 if(new Set(picTopics[t].words.map(w=>pictureArt[w.id])).size!==10)throw Error('duplicate images '+t)
 for(let m=0;m<4;m++){
 picStart(t,m)
 for(let i=0;i<10;i++){
 const id=picRun.order[i][0],w=picWords[id]
 if(m===2&&!el('picChoices').parentNode.innerText.includes('____'))throw Error(w.en)
 if(!w.vi||!w.ipa||!picGuide(w)||!pictureTranslations[id])throw Error(w.en)
 if(m!==3&&document.querySelectorAll('[data-pic]').length!==4)throw Error('options')
 picAnswer(m===3?w.en:id)
 picNext()
 }
 if(picProgress.best[t+'-'+m]!==10)throw Error('score '+t+' '+m)
 }
 }
 visit=originalVisit
 Element.prototype.scrollIntoView=originalScroll
 }''')
 for course,first in [('toeic',121),('ielts',211)]:
  page.goto((sys.argv[1]+'#/' if len(sys.argv)>1 else 'http://localhost:4388/')+'tu-vung-tranh/'+course,timeout=90000)
  assert page.locator('.picTopic').count()==24 and ev('picResultsList.length')==(116 if course=='toeic' else 114)
  page.locator('.picTopic').nth(9).click()
  page.get_by_text('Chủ đề tiếp theo',exact=False).last.click()
  assert page.url.endswith('/'+str(first))
  assert page.locator('.picWord').count()==10
 assert ev('Object.keys(picProgress.best).length')==1500
 for w in (360,768,1152):
  page.set_viewport_size({'width':w,'height':810})
  for cmd in ['picHome()','picTopic(29)','picTopic(120)','picTopic(210)','picTopic(299)','picStart(29,1)','picStart(1,3)','zeroHome()','show(4)']:
   ev(cmd)
   fit()
 print('Pictures OK',errors)
 assert not errors
 b.close()
