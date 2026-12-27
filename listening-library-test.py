"""Exercise the static listening library with no SpeechSynthesis installed."""
import sys,json
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':340,'height':680},is_mobile=True,has_touch=True,service_workers='block')
    p.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:undefined})")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    p.set_default_timeout(15000)
    ev=p.evaluate
    assert ev('''()=>lessons.every(t=>t.q.every(q=>q[2])) &&
        [...listeningSet,...readingSet,...shortTexts].every(t=>t.cards.every(q=>q.note)) &&
        scoreBands.every(b=>b.sections.every(s=>s.questions.every(q=>q.e))) &&
        tests.every(t=>t.sections.slice(0,2).every(s=>s.blocks.every(b=>b.qs.every(q=>q.e))))''')
    paths=ev("""()=>{
      const items=[...listeningSet,...shortTexts].map(t=>t.text)
      items.push(...writingPrompts.map(t=>t.sample),...ipaRows.flatMap(t=>t.slice(1,3)))
      items.push(...lessons.flatMap(l=>l.q.filter(([x])=>x.startsWith('~')).map(([x])=>x.slice(1))),...desk.sounds.flat(),...contrasts.flat(),...wordData.pairs.map(x=>x[0]),...desk.conversations().flatMap(s=>[...s.lines,s.lines.join(' ')]))
      for(const key of ['dialog','read'])for(let i=0;i<100;i++){
        const d=document.createElement('div');d.innerHTML=storyPage(i,0,key)
        items.push(...Array.from(d.querySelectorAll('.dialogLine'),e=>e.textContent))
      }
      items.push(...scoreBands.flatMap(b=>b.sections.flatMap((s,i)=>i%3===1?s.questions.map(q=>q.audio||s.text):[])))
      const quiz=desk.quiz
      try{desk.quiz=qs=>items.push(...qs.map(q=>q.listen));desk.mapTest();desk.numbers()}finally{desk.quiz=quiz}
      const missing=items.filter(t=>!t||!recordedVoice(t))
      if(missing.length)throw Error(missing.length+' missing '+missing.slice(0,2))
      const exams=tests.flatMap((t,i)=>t.sections[0].blocks.map((b,j)=>'audio/'+(b.scene?'photo-':'')+(b.recording||i+'-'+j)+'.mp3'))
      return [...new Set([...items.map(recordedVoice),...exams,...lessons.filter(l=>l.sound).map(l=>l.sound)])]
    }""")
    offline=set(json.loads(Path('offline-list.json').read_text('utf8')))
    missing=[s for s in paths if '/'+s not in offline or not Path(s).is_file() or Path(s).stat().st_size<500]
    assert not missing, missing[:4]
    print(len(paths),'listening files OK',flush=True)
    for action,selector in [("writeTask(0);el('modelAnswer').open=true",'button[onclick*="loopSpeak(writingPrompts"]'),('desk.conversation(0)','button[onclick^="speakScene"]'),("lab('dialog',1)",'button[onclick^="speakScene"]'),('usageQuiz(1000)','button[onclick^="loopSpeak"]'),("lab('sentences',0,2)",'button[onclick^="loopSpeak"]'),('desk.reader(0)','button[onclick^="desk.readLine"]')]:
        ev(action)
        p.locator(selector).first.tap()
        p.wait_for_function('zeroAudio && zeroAudio.currentTime>0 && zeroAudio.duration>0')
        ev('stopPlayback()')
    assert ev("answerDetail('','We are here','We here','','',true).includes('Thiếu')")
    ev("show(0)")
    p.locator('#showToolNotes').tap()
    assert p.locator('#learnTools small').first.is_visible()
    assert not errors,errors
    print('Fallback playback, feedback, overview OK')
