import sys
sys.path.insert(0, '.test-tools')
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4388/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page(viewport={'width':360,'height':760})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+'hoc/scores/0/0')
    p.evaluate("""()=>{
      if(scoreBands.length!==16)throw Error('bands')
      const prompts=new Set()
      for(const [n,band] of scoreBands.entries()){
        lab('scores',n)
        if(!main.innerText.includes(band.name))throw Error(band.name)
        if(band.sections.length!==30)throw Error('sets')
        for(const [j,section] of band.sections.entries()){
          lab('scores',n,j+1)
          if(section.questions.length!==(j%3?3:4))throw Error(section.name)
          for(const q of section.questions){
            if(currentPlus.target!==q.a||!q.e||prompts.has((q.audio||section.text||"")+q.p))throw Error(q.p)
            if(q.o.length&&(!currentPlus.options.includes(q.a)||new Set(q.o).size!==q.o.length))throw Error(q.a)
            if(j<3&&!q.o.length&&q.a!=="2020"&&!section.text.toLowerCase().includes(q.a.toLowerCase()))throw Error(q.a)
            prompts.add((q.audio||section.text||"")+q.p)
            checkPlus(q.a)
            if(!currentPlus.done||!document.querySelector('#resultPlus .good'))throw Error(q.p)
            if(document.documentElement.scrollWidth>innerWidth)throw Error(q.p)
            nextScoreQuestion()
          }
          if(learning.bandBest[band.name][j+1]!==section.questions.length)throw Error('grading')
        }
      }
      if(prompts.size!==1600)throw Error('count')
      lab('scores',15,1)
      for(let i=0;i<4;i++){checkPlus('wrong');nextScoreQuestion()}
      if(scoreRun.hits||learning.bandBest['IELTS 8.0'][1]!==4)throw Error('best')
    }""")
    p.reload()
    assert p.evaluate("scoreRun.n===15&&scoreRun.m===1&&Object.keys(learning.bandBest).length===16")
    p.evaluate("lab('scores',10)")
    p.get_by_text('Lập lịch học theo mục tiêu').click()
    assert p.locator('#goalPlus').input_value()=='IELTS 5.5'
    assert not errors,errors
    print('Scores OK',base)
