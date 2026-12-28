import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':320,'height':650},is_mobile=True,has_touch=True,service_workers='block')
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],timeout=90000)
 ev=p.evaluate
 assert not errors,errors
 assert ev("desk.shuffle([]).length===0&&desk.shuffle(['a'])[0]==='a'")
 assert ev("""()=>{
  const old=desk.data.words
  try{
   const w=phraseUnits[85].words[4]
   const en='invite friends to a walking tour'
   desk.data.words={[en]:{en,unit:85,slot:4}}
   studyHub.refreshSavedPhrases()
   return w.en==='invite friends to join us on a walking tour'&&desk.data.words[w.en]?.s===w.s&&!desk.data.words[en]
  }finally{desk.data.words=old}
 }""")
 assert [3000,3000,0]==ev("""()=>{const seen=new Set(deck.map(x=>norm(x.en)));let ws=phraseUnits.flatMap(u=>u.words);return [ws.length,new Set(ws.map(w=>w.en)).size,ws.filter(w=>!w.en.includes(' ')||seen.has(norm(w.en))).length]}""")
 assert ev("""()=>{
  const all=phraseUnits.flatMap(u=>u.words)
  if(!all.some(w=>w.en==='dice the apples'&&w.vi==='thái táo thành hạt lựu'))return false
  if(all.some(w=>/dự phòng phòng khi|hưởng nghỉ ốm hưởng|thái lát .* thật mỏng/.test(w.translation)))return false
  const shapes=ws=>new Set(ws.map(w=>w.s.replace(w.en,'___')))
  if(shapes(all).size<690||new Set(all.map(w=>w.s)).size!==3000)return false
  if(all.some(w=>!w.s.includes(w.en)||/[~#]|undefined/.test(w.s+w.translation)||!w.translation))return false
  if(phraseUnits.some(u=>shapes(u.words).size!==u.words.length))return false
  const original=desk.quiz
  let checked=0
  try{
   for(const u of phraseUnits){
    desk.quiz=qs=>{
     for(const q of qs){
      const w=u.words.find(x=>x.en===q.a||x.vi===q.a)
      if(!w||!q.e.includes(w.s)||!q.e.includes(w.translation))throw Error(q.p)
      if(q.p.includes('___')&&!q.p.replace('___',q.a).endsWith(w.s))throw Error('Gap: '+q.p)
      if(q.o.some(x=>x!==q.a&&(!q.phraseNotes[x]||q.phraseNotes[x].includes('undefined'))))throw Error(q.p)
      if(new Set(q.o.map(norm)).size!==4)throw Error(q.p)
      const options=q.o.map(o=>all.find(x=>x.en===o||x.vi===o))
      if(options.some((x,i)=>options.slice(i+1).some(y=>!distinctPhrase(x,y))))throw Error(q.p)
      checked++
     }
    }
    studyHub.unitTest(u.id)
   }
  }finally{desk.quiz=original}
  return checked===3000
 }""")
 assert ev("""()=>{
  const w=phraseUnits[36].words[0]
  const old=desk.data.words
  try{
    desk.data.words={[w.en]:{...w,s:'old'},manual:{en:'manual',vi:'thủ công',s:'My own note'}}
    const rows=studyHub.savedWords()
    return rows.some(x=>x.s===w.s)&&rows.some(x=>x.s==='My own note')
  }finally{desk.data.words=old}
 }""")
 assert ev("""()=>{const orig=desk.quiz;let n=0;try{desk.quiz=(qs,time)=>{if(time===180&&qs.length>=6&&qs.every(q=>q.o.includes(q.a)&&new Set(q.o).size===4&&Object.keys(q.phraseNotes).length===3&&q.e&&!q.e.includes('undefined')))n++};phraseUnits.forEach(u=>studyHub.unitTest(u.id));return n===324}finally{desk.quiz=orig}}""")
 assert ev("""()=>{
  const orig=desk.quiz, questions=[]
  try{
   desk.quiz=(qs,time)=>{if(time===120)questions.push(...qs)}
   for(let c=0;c<3;c++)for(let j=0;j<4;j++)frameTest(c,j)
   return questions.length===48&&questions.every(q=>q.p.includes('___')&&q.e.includes(q.p.split('\\n')[0].replace('___',q.a))&&new Set(q.o).size===4&&q.o.every(x=>x===q.a||q.phraseNotes[x]?.length>12))
  }finally{desk.quiz=orig}
 }""")
 ev("lookupBox('bus pass')")
 assert p.locator('#matches [data-phrase="0-0"]').count()==1
 ev("popup.close();vocabulary(-1,'bus pass')")
 p.locator('#results [data-phrase="0-0"] button').tap()
 ev("learning.stars[0]=true;studyHub.keep([['luggage tag','thẻ hành lý']])")
 p.goto(sys.argv[1],timeout=90000)
 ev('studyHub.notes()')
 assert ev('studyHub.bookRows.length')==3
 p.fill('#bookQuery','bus pass')
 p.tap('#bookLearn')
 assert not p.locator('#bookBack').is_visible()
 p.tap('#bookFlip')
 assert 'thẻ xe buýt' in p.inner_text('#bookBack')
 p.tap('#bookAgain')
 p.tap('#againWords')
 p.tap('#bookFlip')
 p.tap('#bookYes')
 ev("studyHub.notes()")
 assert ev('studyHub.unseen.length')==2
 assert ev('''[0,1,2].every(c=>phraseUnits.filter(u=>u.course===c).flatMap(u=>u.words).length===1000)''')
 ev("studyHub.units(2)")
 p.fill('#phraseSearch','oral histories')
 assert p.locator('#phraseList section').count()>0
 p.locator('#phraseList button').first.tap()
 assert 'oral histories' in p.inner_text('dialog.studyDrawer')
 p.locator('dialog.studyDrawer').get_by_text('← Chủ đề',exact=True).tap()
 assert p.input_value('#phraseSearch')=='oral histories'
 ev("studyHub.unit(0)")
 assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
 ev("studyHub.unitTest(0)")
 for i in range(6):
  p.locator('#quickForm button').first.tap()
  assert ' — ' in p.inner_text('#quickResult')
  assert p.locator('#quickResult .choiceReview li').count()==3
  p.locator('#quickResult button').last.tap()
 assert p.locator('dialog').get_by_text('Chọn đề khác').count()
 assert not errors,errors
 ev("desk.dialog.close();lookupBox('apple')")
 p.locator('#dictExtra .wordActions').first.wait_for(state='attached')
 ev("document.querySelector('#dictExtra li button.link').click();popup.close();studyHub.notes()")
 assert ev("studyHub.bookRows.some(w=>w.en==='apple'&&w.personal&&w.vi)")
 p.fill('#bookQuery','apple')
 p.once('dialog',lambda d:d.accept())
 p.locator('#bookList').get_by_text('Bỏ lưu').first.tap()
 assert ev("!Object.hasOwn(desk.data.words,'apple')")
 assert not errors,errors
 ev("popup.close();frameTest(1,2)")
 for _ in range(4):
  p.locator('#quickForm button').first.tap()
  p.locator('#quickResult .choiceReview summary').tap()
  assert p.locator('#quickResult .choiceReview li').count()==3
  assert ev('desk.dialog.scrollWidth<=desk.dialog.clientWidth+1')
  p.locator('#quickResult button').last.tap()
 assert p.locator('dialog .choiceReview').count()==4
 assert not errors,errors
 ev("""()=>{
  const orig=desk.quiz
  try{
   desk.quiz=(qs,seconds,title)=>orig.call(desk,qs,seconds,title,'',{key:'phrase-time-test',start:Date.now()-200000})
   studyHub.unitTest(37)
  }finally{desk.quiz=orig}
 }""")
 assert p.locator('dialog .choiceReview').count()==ev('phraseUnits[37].words.length')
 assert not errors,errors
 print('3,000 phrases, saved words, 324 topic tests and 12 grammar tests OK')

