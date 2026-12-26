import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport={'width':320,'height':680},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],timeout=60000)
    p.set_default_timeout(5000)
    p.locator('#refQuery').fill('qua khu don')
    assert p.evaluate("document.querySelector('#ref-0-4').offsetTop<document.querySelector('#ref-0-2').offsetTop")
    p.locator('#refQuery').fill('make a decision')
    p.locator('#usageGroup0 .primary').tap()
    p.go_back()
    assert p.locator('#refQuery').input_value()=='make a decision'
    print(p.evaluate('''()=>{
      const assert=(v,msg)=>{if(!v)throw Error(msg)}
      filterReference('')
      document.querySelectorAll('#reference details').forEach(d=>d.open=true)
      assert(document.documentElement.scrollWidth<=innerWidth,'overflow')
      const seen=new Set()
      usageGroups.forEach(({cards,course},g)=>{
        usageQuiz(g)
        for(const q of cards){
          assert(!seen.has(q.p)&&q.p.includes('___')&&q.note&&q.example.includes(q.a),'content '+q.p)
          seen.add(q.p)
          const key=currentPlus.errorKey
          assert(currentPlus.options.length===3&&currentPlus.options.includes(q.a),'options')
          checkPlus(q.o[1])
          assert(learning.errors[key]&&describeError(key).course===course,'book')
          nextUsage()
        }
        usageQuiz(g,usageRun.errors)
        for(const q of cards){
          const key=currentPlus.errorKey
          checkPlus(q.a)
          assert(!learning.errors[key],'remove')
          nextUsage()
        }
      })
      usageQuiz(1);checkPlus('wrong')
      mistakes(1);openError(0);checkPlus(currentPlus.target)
      assert(!Object.keys(learning.errors).length,'review')
      return seen.size
    }'''))
    assert not errors,errors
