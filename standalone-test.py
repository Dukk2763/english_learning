import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome")
 p=b.new_page(viewport={'width':340,'height':700},has_touch=True,is_mobile=True,service_workers='block')
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],timeout=90000)
 p.wait_for_function("typeof incomingStudyCode!=='undefined' && tests.length>=51",timeout=90000)
 ev=p.evaluate
 print(ev("""async()=>{
 const audio=[],seen=new Set(tests.slice(0,40).flatMap(t=>t.sections.flatMap(s=>s.blocks.map(b=>b.audio||b.body))).filter(Boolean))
 for(const t of tests.slice(40)){
  for(const [si,s] of t.sections.entries()){
   let n=0
   for(const b of s.blocks){
    if(n!==b.start||seen.has(b.audio||b.body))throw Error('repeated or misnumbered '+n)
    if(b.audio||b.body)seen.add(b.audio||b.body)
    if(b.audio&&!spokenTranslation(b.audio))throw Error('translation missing')
    if(b.audio)audio.push('audio/'+(b.scene?'photo-':'')+b.recording+'.mp3')
    if(b.scene){const img=new Image();img.src=b.scene;await img.decode()}
    for(const q of b.qs){
     if(!q.p||!q.e||si<2&&(!q.a||q.o.length&&(!q.o.includes(q.a)||new Set(q.o).size!==q.o.length)))throw Error('bad question '+q.p)
     if(b.hidden&&!q.o.every((v,i)=>b.audio.includes('ABCD'[i]+'. '+v)))throw Error('audio labels')
     n++
    }
   }
   if(n!==s.n)throw Error('total')
  }
 }
 if(audio.length!==294)throw Error('missing audio')
 const durations=[]
 for(let i=0;i<audio.length;i+=6)await Promise.all(audio.slice(i,i+6).map(url=>new Promise((resolve,reject)=>{
  const a=new Audio()
  a.onloadedmetadata=()=>{durations.push(a.duration);resolve()}
  a.onerror=()=>reject(Error(url))
  a.src=url
 })))
 if(!durations.every(d=>d>2))throw Error('empty media')
 return '294 audio tracks and 30 photos OK'
}"""))
 for i in (40,41,42,43,44,45,46,47,48,49,50):
  ev('examHome()')
  p.tap(f'[onclick="openExam({i})"] >> nth=0')
  p.tap('[onclick="beginSection()"]')
  assert p.url.endswith(f"{'toeic' if i in (40,42,46,48,50) else 'ielts'}-{25 if i==50 else 26 if i==49 else 24 if i==48 else 25 if i==47 else 23 if i==46 else 24 if i==45 else i//2+1}/listening/1"),p.url
  ev("el('listen').play()")
  p.wait_for_function("el('listen').currentTime>0")
  ev("session.answers[0][0]=current().blocks[0].qs[0].a;saveAttempt()")
  end=ev('session.end')
  p.reload(timeout=90000)
  assert ev("session.answers[0][0]===current().blocks[0].qs[0].a") and end==ev('session.end')
  print(ev("""()=>{window.confirm=()=>true
  for(let si=0;si<tests[examId].sections.length;si++){
   if(!session.end)beginSection()
   const s=current()
   for(const [j,b] of s.blocks.entries()){
    if(si!==3)jump(j)
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+si+' '+j)
    b.qs.forEach((q,k)=>session.answers[si][b.start+k]=si<2?q.a:'Practice response')
   }
   if(si<2&&mark(examId,session,si)!==s.n)throw Error('scoring')
   finishSection()
  }
  if(!session.done)throw Error('report')
  return summary(examId,session)
  }"""))
 assert not errors,errors
 print('Timed sections, scoring, mobile layout and recovery OK')
