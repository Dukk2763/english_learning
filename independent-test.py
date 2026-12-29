import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport={'width':340,'height':680},is_mobile=True,has_touch=True,service_workers='block')
    p.set_default_timeout(6500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=90000)
    ev=p.evaluate
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9001)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9001:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9001:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9001].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 01 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9002)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9002:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9002:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9002].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 02 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9003)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9003:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9003:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9003].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 03 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9004)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9004:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9004:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9004].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 04 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9005)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9005:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9005:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9005].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 05 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9006)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9006:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9006:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9006].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 06 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9007)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9007:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9007:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9007].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 07 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9008)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9008:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9008:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9008].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 08 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9009)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9009:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9009:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9009].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 09 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9010)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9010:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9010:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9010].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 10 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9011)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9011:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9011:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9011].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 11 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9012)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9012:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9012:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9012].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 12 40/40, 9 paragraphs, reload, timing and feedback OK')
    ev("examHome()")
    p.tap('button[onclick="schoolPaper(9013)"]')
    p.tap('#startSheet')
    assert p.locator('.sheetRow').count()==40
    assert p.locator('#text30 .readLabel').count()==5
    assert p.locator('#text22 .readLabel').count()==4
    ev("document.querySelector('[data-row]').click()")
    start=ev("JSON.parse(localStorage['lingo:/thi-thpt/9013:practice1']).end")
    p.reload(timeout=90000)
    assert p.locator('#item0 .chosen').count()==1
    assert ev("JSON.parse(localStorage['lingo:/thi-thpt/9013:practice1']).end")==start
    ev("""()=>{window.confirm=()=>true
     Array.from(independentSheets[9013].key).forEach((a,i)=>document.querySelector('[data-row="'+i+'"][value="'+a+'"]').click())
     el('submitSheet').click()
    }""")
    assert '40/40' in p.inner_text('main')
    assert p.locator('.sheetNote').count()==40
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    assert not errors,errors
    p.tap('#schoolTerms')
    assert ev("()=>{const qs=Object.values(desk.data.quizzes).at(-1).qs;return qs.length===20&&qs.every(q=>q.body&&q.o.includes(q.a))}")
    print('THPT 13 40/40, 9 paragraphs, reload, timing and feedback OK')
    assert ev("lingoIndependentReading.slice(2,6).every(s=>s.terms.every(([w,v])=>w&&v&&s.text.toLowerCase().includes(w.toLowerCase())))")
    for i,n in [(0,20),(1,13),(2,20),(3,13),(4,10),(5,10),(6,30),(7,12),(8,12),(9,13)]:
        ev(f'examHome();extraPaper({i})')
        p.tap('#extraStart')
        if i==6:
            assert not p.locator('#extraLine0').count()
            assert ev("lingoIndependentReading[6].questions.every((q,i)=>q.o.length===4&&q.lines[0].toLowerCase().includes(partFiveRows[i][5]))")
        assert ev(f'lingoIndependentReading[{i}].questions.every(q=>q.lines[q.n]&&q.e&&(!q.o.length||q.o.includes(q.a)))')
        ev("document.querySelector('[name=extraOption]').click();el('extraNext').click();desk.dialog.close()")
        p.reload(timeout=90000)
        ev(f'extraPaper({i})')
        assert ev(f'desk.data.readingRuns[{i}].index===1&&!!desk.data.readingRuns[{i}].answers[0]')
        ev(f"""()=>{{
          const qs=lingoIndependentReading[{i}].questions
          el('extraPrev').click()
          for(const [j,q] of qs.entries()){{
           if(q.o.length)document.querySelectorAll('[name=extraOption]')[q.o.indexOf(q.a)].click()
           else{{el('extraInput').value=q.a;el('extraInput').dispatchEvent(new Event('input'))}}
           if(j+1<qs.length)el('extraNext').click()
          }}
          window.confirm=()=>true;el('extraSubmit').click()
        }}""")
        assert p.inner_text('#extraTime')==f'Đúng {n}/{n}'
        assert ev("desk.dialog.scrollWidth<=desk.dialog.clientWidth+1")
        ev("desk.dialog.querySelector('[data-save-term]').click();desk.dialog.close()")
        assert ev(f'!!desk.data.words[lingoIndependentReading[{i}].terms[0][0]]')
    assert not errors,errors
    ev("desk.data.readingRuns[0]={end:Date.now()-1,answers:{},index:0};extraPaper(0)")
    assert p.inner_text('#extraTime')=='Đúng 0/20'
    p.tap('#retryReading')
    assert ev("Object.values(desk.data.quizzes).at(-1).qs.length===20")
    ev("extraPaper(1);el('extraTerms').click()")
    assert ev("Object.values(desk.data.quizzes).at(-1).qs.length===28")
    assert not errors,errors
    print('TOEIC 92/92, THPT grammar 12/12 and IELTS 49/49, drafts, review and vocabulary OK')
