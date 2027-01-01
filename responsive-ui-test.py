import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page = browser.new_page(has_touch=True, service_workers="block")
    page.goto(sys.argv[1], timeout=90000)
    page.evaluate("show(0)")
    for w,h in [(320,568),(568,320),(390,844),(768,1024),(1024,768),(1440,900),(1920,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        for night in (True,False):
            page.evaluate("dark=>document.documentElement.classList.toggle('night',dark)",night)
            for expanded in (True,False):
                page.locator("#showToolNotes").click()
                assert page.locator("#showToolNotes").get_attribute("aria-expanded")==str(expanded).lower()
                assert page.evaluate("""()=>{
                    const rect=s=>document.querySelector(s).getBoundingClientRect()
                    return rect('.opening').bottom<=rect('.panel.studyToday').top+1 &&
                        document.documentElement.scrollWidth<=innerWidth+1 &&
                        [...document.querySelectorAll('#learnTools button')].every(b=>
                            b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+2)
                }"""),(w,night,expanded)
    print("Tool guides, touch targets and home layout OK")
