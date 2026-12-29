import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(has_touch=True,service_workers='block',viewport={'width':320,'height':650})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1],timeout=90000)
    ev=page.evaluate
    def fits():
        assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
    assert ev("""()=>{const a=desk.combinations()
        return a.length===3000 && new Set(a.map(x=>norm(x[0]))).size===3000 &&
        [0,1,2].every(c=>a.filter(r=>r[3]===c).length===1000)}""")
    for k,n in [(3,1000),(4,3000)]:
        ev(f"desk.wordGroups({k})")
        assert ev("desk.activeGroup.length")==n
        fits()
        if k==4:
            page.select_option('#combCourse','2')
            assert ev("desk.activeGroup.every(x=>x[3]===2)")
        ev("desk.groupQuiz()")
        assert ev("Object.values(desk.data.quizzes).at(-1).qs.every(q=>q.o.includes(q.a))")
        ev("desk.dialog.close()")
    assert ev("""()=>{const targets=new Set(picWords.map(w=>w.en.toLowerCase()))
      return photoDetailsList.length===300 && new Set(photoDetailsList.map(r=>r[1])).size===300 &&
        photoDetailsList.every(([i,w,v])=>pictureArt[i]&&v&&!targets.has(w))}""")
    ev("picHome();photoDetails()")
    page.tap('#detailKnown')
    page.tap('#detailNext')
    fits()
    assert ev("desk.data.detailIndex===1")
    page.tap('#detailQuiz')
    assert ev("Object.values(desk.data.quizzes).at(-1).qs.length===10")
    ev("desk.dialog.close();pictureScenes()")
    fits()
    ev("""()=>{const run=desk.data.sceneRuns[-1]
      for(let i=0;i<run.order.length;i++)document.querySelector('[data-add="'+i+'"]').click()
      el('sceneCheck').click()}""")
    assert ev("desk.data.sceneRuns[-1].points===1")
    page.reload(timeout=90000)
    ev('pictureScenes()')
    page.tap('#sceneNext')
    assert ev("desk.data.sceneRuns[-1].index===1 && !desk.data.sceneRuns[-1].picks.length")
    page.set_viewport_size({'width':568,'height':320})
    fits()
    assert not errors,errors
    print("300 detail targets, picture sentences, 3,000 combinations, 1,000 idioms and mobile resume OK")
