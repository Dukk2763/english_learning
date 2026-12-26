import os,sys,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory(dir='.test-tools') as tmp, sync_playwright() as pw:
 env=dict(os.environ,LINGO_DB=str(Path(tmp).resolve()/'school.sqlite'),LINGO_PORT='0')
 server=subprocess.Popen(['node','server.cjs'],env=env,stdout=subprocess.PIPE,text=True)
 try:
  url=server.stdout.readline().strip().removeprefix('Lingo ')
  assert url.startswith('http://localhost:') and server.poll() is None
  b=pw.chromium.launch(channel='chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  errors=[]
  def tab():
   p=b.new_page(viewport={'width':390,'height':820})
   p.set_default_timeout(6000)
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('dialog',lambda d:d.accept())
   p.goto(url+'/hoc/settings')
   return p
  a=tab()
  def sign(p,mode,user):
   p.evaluate("lab('settings')")
   p.fill('#acct',user)
   p.fill('#pwd','workshop-test-2026')
   p.evaluate("syncPlus('"+mode+"')")
   assert p.evaluate('account?.name')==user
  sign(a,'signup','linh_test')
  a.evaluate("autoSync();")
  a.evaluate("learning.days[dayKey()]=15;saveLearning()")
  a.evaluate('autoSync()')
  p=tab()
  sign(p,'login','linh_test')
  p.evaluate("syncPlus('pull')")
  assert p.evaluate('learning.days[dayKey()]')==15
  p.evaluate('autoSync()')
  a.evaluate("learning.days[dayKey()]=16;saveLearning()")
  a.evaluate('autoSync()')
  p.evaluate('autoSync()')
  assert p.evaluate('learning.days[dayKey()]')==16
  a.evaluate('autoSync(false)')
  p.evaluate("syncPlus('logout')")
  sign(p,'signup','minh_test')
  assert p.evaluate("schoolAPI('admin').then(()=>false,()=>true)")
  a.evaluate("lab('friends');openRoom('createRoom')")
  code=a.locator('#roomMsg').inner_text().split()[1]
  p.evaluate("lab('friends');openRoom('joinRoom','"+code+"')")
  for page in (a,p):
   assert page.locator('#board select').count()==10
   page.evaluate("document.querySelectorAll('#board select').forEach(x=>x.value='1')")
   page.evaluate("openRoom('submitRound','"+code+"')")
  assert p.locator('#board li').count()==2
  subprocess.run(['node','community.cjs','linh_test'],env=env,check=True)
  a.evaluate("syncPlus('logout')")
  sign(a,'login','linh_test')
  a.evaluate("lab('admin')")
  a.wait_for_selector('#photoInput')
  a.fill('#meaningInput','táo thử')
  a.evaluate('editCard(0,false)')
  assert a.evaluate('picWords[0].vi')=='táo thử'
  a.evaluate("changeAccess('minh_test','blocked')")
  assert p.evaluate("schoolAPI('myRooms').then(()=>false,()=>true)")
  a.evaluate("""()=>{for(let c=0;c<3;c++)for(let j=0;j<testSets(c).length;j++){
   lab('tests',c);startCheck(c,j);
   checkpoint.items.forEach((q,i)=>document.querySelectorAll('input[name=check'+i+']')[q.options.indexOf(q.answer)].click())
   submitCheck()
   if(learning.checks[checkpoint.key].split('/')[0]!=checkpoint.items.length)throw Error(checkpoint.key)
  }}""")
  a.evaluate("""()=>{for(const [i,t] of tests.entries()){
   const a={answers:[{},{}]}
   if(scoreDetails(i,a).includes('NaN'))throw Error(i)
  }
  main.innerHTML=bandTool();main.querySelector('details').open=true
  ;[6,6.5,7,7.5].forEach((n,i)=>el('band'+i).value=n)
  overallBand()}""")
  assert a.locator('#overall').inner_text()=='Overall 7.0'
  a.evaluate("lab('shadow');shadowStart()")
  a.wait_for_timeout(1600)
  a.evaluate('recordVoice()')
  a.wait_for_selector('#myVoice audio')
  a.evaluate('compareRhythm()')
  assert 'giây' in a.locator('#rhythm').inner_text()
  a.route('**/api/grade',lambda route:route.fulfill(json={'reply':'What would you like?','feedback':'Good.'}))
  a.evaluate("lab('chat');el('chatText').value='Hello';chatTurn(0,false)")
  assert 'What would' in a.locator('#turns').inner_text()
  assert not errors,errors
  print('Workshop OK')
  b.close()
 finally:
  server.terminate()
  server.wait()
