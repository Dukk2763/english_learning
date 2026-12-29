import sys,zipfile,io
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(service_workers='block',viewport={'width':320,'height':700})
 p.set_default_timeout(6000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('requestfailed',lambda r:errors.append(r.url+' '+str(r.failure)))
 p.goto(sys.argv[1],timeout=60000)
 ev=p.evaluate
 assert ev('tests.length===45 && examSlugs.length===45'),(errors,ev('[tests.length,examSlugs.length]'))
 files=ev("""()=>tests.slice(20,40).flatMap(t=>t.sections.flatMap((s,si)=>s.blocks.map((b,j)=>{
 if(!b.origin||b.originId>=20)throw Error('Missing source')
 const source=tests[b.originId].sections[si].blocks[j]
 if(source.body!==b.body||source.qs!==b.qs||source.audio!==b.audio)throw Error('Source changed')
 return b.audio?'audio/'+(b.scene?'photo-':'')+b.recording+'.mp3':''
 })))""")
 assert all(Path(x).is_file() for x in files if x)
 assert ev("studyHub.readings.length===36 && studyHub.readings.every(r=>r.lines.length===3&&r.meta.length===8) && new Set(patternTopics.slice(0,600).flatMap(t=>[t.words[0].frame,t.words[1].frame])).size===1200")
 assert ev("desk.bank=desk.makeBank();desk.bank.length===5000&&desk.bank.slice(0,1100).every(x=>x[4])&&upgrade.edits.size+practiceReviews.size===1100")
 ev("""()=>{const original=desk.quiz;let count=0,reviewed=0;const prompts=new Set();desk.quiz=(qs)=>{for(const q of qs){
 if(q.o.length!==4||new Set(q.o).size!==4||!q.p.includes('___')||!q.o.includes(q.a))throw Error(q.p)
 if(!q.preps){
  if(prompts.has(q.p.toLowerCase()))throw Error('Duplicate '+q.p)
  prompts.add(q.p.toLowerCase())
 }
 if(!q.e||q.e.length<50||!q.e.includes(q.p.replace('___',q.a)))throw Error(q.p);if(q.reviewed){if(!q.e.includes(' — ')||q.p.split('___').length!==2)throw Error(q.p);reviewed++}
 count++}}
 for(const prep of [false,true]){
 desk.workRows=desk.bank.filter(q=>!prep||q[3])
 for(let j=0;j<Math.ceil(desk.workRows.length/20);j++)desk.workSet(j,prep)
 }
 if(count<7000||prompts.size!==5000||reviewed!==upgrade.edits.size+practiceReviews.size)throw Error([count,prompts.size,reviewed])
 desk.quiz=original}""")
 ev('desk.home();studyHub.school()')
 assert ev("studyHub.schoolSets.flat().length===480 && studyHub.schoolSets.flat().every(q=>q.o.includes(q.a))")
 ev("desk.dialog.close();studyHub.custom();el('practiceType').selectedIndex=3;studyHub.generate()")
 p.locator('#quickForm button').first.click()
 ev('desk.dialog.close()')
 p.reload(timeout=60000)
 ev('studyHub.resume(0)')
 assert '2 / 10' in p.locator('.studyDrawer').inner_text()
 # Exercise the current shuffled question, not a fixed prompt or answer position.
 ev("desk.dialog.close();desk.truth()")
 q=ev("Object.values(desk.data.quizzes).at(-1).qs[0]")
 wrong=next(i for i,v in enumerate(q['o']) if v!=q['a'])
 p.locator('#quickForm button').nth(wrong).click()
 ev('desk.dialog.close();mistakes()')
 index=ev("prompt=>bookKeys.findIndex(k=>k.startsWith('quick:')&&describeError(k).prompt.includes(prompt))",q['p'])
 assert index>=0
 ev(f"openError({index})")
 p.locator('#quickForm button').filter(has_text=q['a']).first.click()
 assert ev("prompt=>!Object.keys(learning.errors).some(k=>describeError(k).prompt.includes(prompt))",q['p'])
 ev("desk.dialog.close();studyHub.notes()")
 buf=io.BytesIO()
 with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
  z.writestr('xl/worksheets/sheet1.xml','<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>station</t></is></c><c r="B1" t="inlineStr"><is><t>nhà ga</t></is></c></row></sheetData></worksheet>')
 p.locator('.studyDrawer input[type=file]').set_input_files({'name':'words.xlsx','mimeType':'application/octet-stream','buffer':buf.getvalue()})
 p.wait_for_function("desk.data.words?.station?.vi==='nhà ga'")
 ev("desk.dialog.close()")
 for cmd in ['studyHub.language(1)','studyHub.reading(11)','studyHub.syntax(599)','studyHub.frames()','studyHub.daily(2)','studyHub.stats()','studyHub.options()','studyHub.checkReading(0)','studyHub.build(2)','studyHub.custom()']:
  ev(cmd)
  assert ev('document.documentElement.scrollWidth<=innerWidth'),cmd
 assert not errors,errors
 print('OK study tools, answer keys, 45 papers, quick review, XLSX, mobile and recovery')
 b.close()
