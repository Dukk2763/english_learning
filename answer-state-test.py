import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for mobile in [False,True]:
        p=b.new_page(viewport={'width':375 if mobile else 1200,'height':820},is_mobile=mobile,has_touch=mobile)
        p.goto(sys.argv[1],timeout=60000)
        p.set_default_timeout(5000)
        for dark in [False,True]:
            p.evaluate("v=>document.documentElement.classList.toggle('night',v)",dark)
            for selector in ['.placementOption','#answerPlus button.item']:
                entry=selector.startswith('.')
                p.evaluate('resetPlacement()' if entry else 'usageQuiz(0)')
                opts=p.locator(selector)
                if mobile: opts.first.tap()
                else: opts.first.click()
                if not entry:
                    p.evaluate('nextUsage()')
                if not mobile: opts.first.hover()
                p.wait_for_timeout(300)
                styles=opts.evaluate_all("""nodes=>nodes.map(n=>{
                  const s=getComputedStyle(n)
                  return [s.color,s.backgroundColor,s.borderColor,s.boxShadow,s.outlineStyle,n.disabled,n.matches('.good,.bad,:focus')].join('/')
                })""")
                assert len(styles)>1 and len(set(styles))==1 and styles[0].endswith('/false/false'),(mobile,dark,selector,styles)
            p.evaluate('resetPlacement()')
            p.locator('.placementOption').first.focus()
            p.keyboard.press('Enter')
            assert p.evaluate('learning.placement.length===1 && !document.querySelector(".placementOption:focus")')
        p.close()
    print('OK mouse, tap, keyboard / light and dark')
