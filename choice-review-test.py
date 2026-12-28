"""Full coverage for diagnostic and Part 5, plus a touch test after grading."""
import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':320,'height':640},is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    report=ev("""()=>{
      const rows=tests.flatMap((t,i)=>isToe(i)?t.sections[1].blocks.filter(b=>+b.part===5).flatMap(b=>b.qs):[])
      const broken=[]
      for(const q of [...diagnostic,...rows]){
        const d=document.createElement('div'),wrong=q.o.filter(x=>x!==q.a)
        d.innerHTML=answerContext(q.p,q.a)+choiceReview(q.p,q.a,[...q.o].reverse(),wrong[0])
        if(!d.querySelector('[lang=vi]')||d.querySelectorAll('li').length!==wrong.length||
          !d.querySelector('small')||!wrong.every(x=>Array.from(d.querySelectorAll('li b')).some(b=>b.textContent===x)))broken.push(q.p)
      }
      return [diagnostic.length,rows.length,new Set(rows.map(q=>q.p)).size,broken]
    }""")
    print(report[:3],report[3][:6],flush=True)
    assert report==[15,630,330,[]]
    ev("openExam(40,true);beginSection();finishSection(true);beginSection();finishSection(true);review(1)")
    assert ev("""()=>{
      const items=tests[40].sections[1].blocks.filter(b=>+b.part===5).flatMap(b=>b.qs)
      return items.length===30 && items.every((q,i)=>{
        const row=document.querySelector('#review [data-question="'+(i+1)+'"]')
        const entry=reviewedChoices.get(q.p)
        return entry?.[0]===q.a && row?.querySelector('.answerContext [lang=vi]')?.textContent===entry[1]
          && row.textContent.includes(entry[4]) && row.querySelectorAll('.choiceReview li').length===3
          && q.o.filter(x=>x!==q.a).every(x=>entry[2][x]&&row.textContent.includes(entry[2][x]))
      })
    }""")
    assert ev("""lessons.slice(0,12).every(l=>l.q.every(([p,o])=>{
      const options=o.split('/'),a=options[0]
      return answerContext(p,a).includes('lang="vi"')&&choiceReview(p,a,options).includes('choiceReview')
    }))""")
    ev('intro(0);start();answer(1)')
    assert p.locator('#feedback .choiceReview').count()==1
    ev("learning.placement=diagnostic.map(q=>q.o.find(x=>x!==q.a));placement()")
    assert p.locator('.placementResult .choiceReview').count()==15
    p.locator('.placementResult>summary').first.tap()
    p.locator('.placementResult .choiceReview summary').first.tap()
    assert p.locator('.placementResult .choiceReview li').first.is_visible()
    assert ev('document.documentElement.scrollWidth<=innerWidth+1')
    ev("desk.toe(2)")
    p.locator('#quickForm button').first.tap()
    p.locator('#quickResult .choiceReview summary').tap()
    assert p.locator('#quickResult .choiceReview li').count()==3
    assert ev('desk.dialog.scrollWidth<=desk.dialog.clientWidth+1')
    p.locator('#quickResult button').tap()
    assert p.locator('#quickForm').is_visible()
    ev("desk.dialog.close();openExam(0,true);beginSection();finishSection(true);beginSection();finishSection(true);review(1)")
    assert p.locator('#review .choiceReview').count()>=30
    assert not errors,errors
    print('Placement, Part 5, shuffled choices and exam feedback OK')
    assert p.locator('#review .choiceReview').count()>=68
    for n,word in [(148,'tiểu thuyết'),(149,'trang phục'),(152,'giày'),(155,'thẻ bạn đọc')]:
        assert word in p.locator(f'#review [data-question="{n-100}"] .answerContext [lang=vi]').text_content()
    ev("""localStorage.setItem('lingo:/thi-thpt/2025/goc',JSON.stringify({done:true,end:Date.now(),answers:{0:'A'}}));schoolPaper(2025,false,true)""")
    assert p.locator('.sheetNote .choiceReview').count()==40
    assert p.locator('.sheetNote .answerContext [lang=vi]').count()==40
    assert p.locator('.sheetNote .choiceReview li').count()==120
    assert all('___' not in x for x in p.locator('.sheetNote .answerContext [lang=en]').all_text_contents())
    assert p.locator('#item0 .choiceReview small').count()==1
    assert p.locator('#item4 .answerContext [lang=en]').inner_text().startswith('There is evidence')
    ev("localStorage.setItem('lingo:/thi-thpt/2026/goc',JSON.stringify({done:true,end:Date.now(),answers:{}}));schoolPaper(2026,false,true)")
    assert p.locator('.sheetNote .answerContext [lang=vi]').count()>=16
    assert p.locator('.sheetNote .choiceReview li').count()>=48
    assert ev("""scoreBands.slice(0,5).flatMap(b=>b.sections.slice(0,3).flatMap(s=>s.questions)).every(q=>choiceReview(q.p,q.a,q.o)&&answerContext(q.p,q.a))""")
    ev("openExam(2,true);beginSection();finishSection(true);beginSection();finishSection(true);beginSection();finishSection(true);beginSection();finishSection(true);review(1)")
    assert p.locator('#review .choiceReview').count()>=19
    assert p.locator('#review .answerContext [lang=vi]').count()>=40
    assert p.locator('#review .answerContext').filter(has_text='Another occasionally').count()==1
    assert not errors,errors
    assert ev('''Array.from(document.querySelectorAll('#review [data-proof-block]')).filter(row=>row.textContent.includes('ONE WORD ONLY')).every(row=>{
      const lines=evidenceLines(row.closest('details.panel').querySelector('article'))
      const q=tests[2].sections[1].blocks[row.dataset.proofBlock].qs[row.dataset.proofQ]
      return evidenceMatch(lines,q).line.body.includes(reviewedChoices.get(q.p)[3].slice(0,-1))
    })''')
    ev('review(0)')
    assert p.locator('#review .answerContext [lang=vi]').count()>=30
    assert p.locator('#review .choiceReview').count()>=9
    assert p.locator('#review .answerContext').filter(has_text='Bennett').count()==1
    assert not errors,errors
    print('THPT, score drills and IELTS feedback OK')
