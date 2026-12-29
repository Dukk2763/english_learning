import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':360,'height':780})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.evaluate('''()=>{
      const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
      const start=(target,length,minutes)=>activatePlan({target,length,minutes,level:'Đã có nền',start:dayKey()})
      start(targets[0],30,10)
      assert(!el('dailyFocus'),'cold start')
      const keys=['entry:0','band:0:2:0','band:7:3:0']
      for(const key of keys)for(let i=0;i<5;i++)recordError(key,i===0)
      const skills=['Ngữ pháp','Nghe','Đọc hiểu']
      for(const length of [30,60,90])for(const [i,target] of targets.entries()){
        start(target,length,[10,20,40,60][i%4])
        lab('plan',length)
        const c=planCourse(target)
        assert(el('dailyFocus').querySelector('h3').textContent===skills[c],target+' focus')
        if(c)assert(el('dailyTasks').children[1].textContent.includes(target),target+' level')
        assert(document.documentElement.scrollWidth<=innerWidth,target+' overflow')
      }
      start('TOEIC 650',60,20)
      const chosen=el('dailyTasks').children[1].textContent
      el('dailyTasks').children[1].click()
      assert(scoreRun.n===3&&scoreRun.m%3===2,'wrong exercise')
      lab('plan',1)
      toggleDay(1)
      for(let i=0;i<15;i++)recordError(keys[1],true)
      lab('plan',2)
      assert(!el('dailyFocus'),'should recover')
      lab('plan',1)
      assert(el('dailyTasks').children[1].textContent===chosen,'past changed')
      recordError('band:3:1:0',false)
      lab('plan',2)
      assert(el('dailyFocus').innerText.includes('Ngữ pháp'),'new weakness')
      start('IELTS 6.5',90,40)
      assert(learning.otherPlans[1].checked[1],'saved plan')
    }''')
    p.reload()

    p.get_by_text('TOEIC 650 · 1/60 ngày',exact=True).click(timeout=5000)
    assert p.evaluate("learning.plan.target==='TOEIC 650'&&learning.plan.checked[1]&&learning.otherPlans[2].length===90")
    p.evaluate("lab('plan',2)")
    p.locator('#dailyTasks button').first.click()
    assert p.evaluate("lessons[id].course===1")
    p.evaluate('''()=>{
      const check=(v,m)=>{if(!v)throw Error(m)}
      const times={'0-0':123,'0-99':4321,'1-0':543,'1-99':90}
      for(const result of [{i:42,times},{i:42,durations:packExamTimes(42,times)}])
       check(JSON.stringify(Object.fromEntries(reportTimes(result)))===JSON.stringify(times),'history compatibility')
      desk.data.results=[]
      studyHub.result(42,{answers:[{0:'?',1:'?',2:'?'},{}],times})
      check(examPlanTask(1,1)[0].includes('Part 1'),'TOEIC')
      check(!examPlanTask(2,1),'cross-course')
      studyHub.result(44,{answers:[{0:'?',1:'?',2:'?'},{}]})
      check(examPlanTask(2,1)[0].includes('Listening · Part 1'),'IELTS')
      for(const length of [30,60,90]){
       activatePlan({target:'IELTS 6.5',length,minutes:20,level:'Đã có nền',start:dayKey()})
       lab('plan',1)
       const button=[...el('dailyTasks').children].find(b=>b.textContent.includes('0/3'))
       check(button,'weak task');button.click()
       check(partRun.qs.length&&partRun.t!==44&&!isToe(partRun.t),'practice source')
      }
    }''')
    assert not errors,errors
    print('Adaptive plan OK, 18 targets x 3 durations')
