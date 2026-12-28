import sys,uuid
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 a,c=[b.new_page(service_workers='block') for _ in range(2)]
 name='test_'+uuid.uuid4().hex[:12]
 for p in (a,c):
  p.goto(sys.argv[1])
  p.evaluate('''async ([name,action])=>{account={name,...await schoolAPI(action,{name,password:name+'-temporary'})};lab('settings');window.alert=()=>{}}''',[name,'signup' if p==a else 'login'])
 a.evaluate('''async()=>{localStorage['lingo:/thi-thpt/9002:practice1']=JSON.stringify({end:123,answers:['B']});await autoSync()}''')
 assert a.evaluate('account.version===1')
 c.evaluate('''async()=>{const r=await schoolAPI('pull');restoreProgress(r.data);await autoSync()}''')
 assert c.evaluate("JSON.parse(localStorage['lingo:/thi-thpt/9002:practice1']).answers[0]==='B'")
 c.evaluate("async()=>{localStorage['lingo.exam.2.0']=JSON.stringify({bi:2,end:456});await autoSync()}")
 a.evaluate('autoSync()')
 assert a.evaluate("JSON.parse(localStorage['lingo.exam.2.0']).end===456")
 a.reload()

 a.wait_for_function('account?.version>=2&&autoState&&!autoState.busy',timeout=6000)
 a.evaluate("async()=>{localStorage['lingo.exam.2.0']=JSON.stringify({bi:3});await autoSync()}")
 c.evaluate("async()=>{localStorage['lingo.exam.2.0']=JSON.stringify({bi:4});await autoSync()}")
 assert c.evaluate("!autoState&&JSON.parse(localStorage['lingo.exam.2.0']).bi===4")
 assert c.evaluate("()=>{restoreProgress(JSON.stringify(JSON.parse(snapshot()).slice(0,4)));return JSON.parse(localStorage['lingo.exam.2.0']).bi===4}")
 print('Login, two-way sync, exam deadlines, reload and conflict protection OK')
