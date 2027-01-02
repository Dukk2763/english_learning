"""Test actual media playback with browser voices disabled, including mobile taps."""
import json,sys
from pathlib import Path
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':360,'height':720},has_touch=True,service_workers='block')
    page.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:undefined})")
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1],timeout=90000)
    page.set_default_timeout(6000)
    ev=page.evaluate
    ev('show(2)')
    paths=ev("""()=>{
      const refs=[...document.querySelectorAll('#reference article p[lang=en]')]
      if(refs.length!==216)throw Error('reference list')
      return [...new Set([...refs.map(x=>spokenPath(x.textContent)),...deck.flatMap(w=>['en','example'].map(f=>w.photo!=null?'audio/pic-'+w.photo+'-'+f+'.mp3':(w.frame||w._domain)?null:spokenPath(w[f]))).filter(Boolean),...clips.map(c=>c.path),...interviewTopics.flatMap(t=>t.slice(1,7).map(recordedVoice)),...lingoIndependentReading.slice(6,8).flatMap(s=>[...s.questions.map(q=>recordedVoice(q.lines[0])),...s.terms.map(t=>recordedVoice(t[0]))])])]
    }""")
    files=set(json.loads(Path('offline-list.json').read_text('utf8')))
    missing=[path for path in paths if not path or '/'+path not in files or not Path(path).is_file()]
    assert not missing,missing[:5]
    def play(selector,pattern):
        ev('stopPlayback()')
        page.locator(selector).first.tap()
        page.wait_for_function("zeroAudio && zeroAudio.currentTime>0 && zeroAudio.duration>0")
        assert pattern in ev('zeroAudio.src')
    ev("el('ref-0-0').closest('details').open=true")
    play('#ref-0-0 button','say-')
    ev('cardQueue=[deck[0]];cardCount=1;flash()')
    play('[onclick="cardAudio(false)"]','say-')
    play('[onclick="cardAudio(true)"]','say-')
    ev('render(picControls(0))')
    play('button:has-text("UK · Anh")','pic-0-en')
    assert 'Thiếu giọng UK' in ev('lingoPlaybackSession.badge.textContent')
    play('button:has-text("US · Mỹ")','pic-0-en')
    play('button:has-text("Chậm")','pic-0-en')
    assert ev('zeroAudio.playbackRate<1')
    for mode in range(4):
        ev(f'picStart(109,{mode});picRun.pos=9;picNext()')
        page.locator('button[onclick="picStart(120,'+str(mode)+')"]').tap()
        assert ev(f'picRun.t===120 && picRun.m==={mode} && picRun.pos===0')
    ev('picStart(0,1);picRun.wrong=[picRun.order[0]];picRepeat();picNext()')
    page.locator('button[onclick="picStart(1,1)"]').tap()
    assert ev('picRun.t===1 && picRun.m===1')
    ev('picStart(303,1);picRun.pos=9;picNext()')
    page.locator('button[onclick="picStart(346,1)"]').tap()
    assert ev('picRun.t===346 && picRun.pos===0')
    ev('picStart(picCourses[2].at(-1),1);picRun.pos=9;picNext()')
    assert not page.get_by_text('Chủ đề tiếp theo',exact=False).count()
    page.get_by_text('Chọn chủ đề khác',exact=True).tap()
    assert ev("!!el('picResults')")
    for i in (6,7):
        ev(f'examHome();gapListening({i})')
        play('dialog button:has-text("Nghe chậm")','say-')
        page.fill('#quickAnswer',ev('Object.values(desk.data.quizzes).at(-1).qs[0].a'))
        page.tap('#quickForm button')
        assert 'Đúng' in page.inner_text('#quickResult')
        ev('desk.dialog.close()')
    ev('interview(1,1)')
    play('#hearQuestion','say-')
    assert not errors,errors
    print('Verified paths',len(paths),'and mobile playback')
