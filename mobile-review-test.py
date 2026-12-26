import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':320,'height':640},is_mobile=True,has_touch=True)
 p.on('pageerror',lambda e:print(e))
 p.goto(sys.argv[1],timeout=60000)
 p.set_default_timeout(5000)
 p.evaluate("vocabulary(1)")
 p.locator('#search').fill('office')
 p.reload(timeout=60000)
 assert p.locator('#search').input_value()=='office'
 p.evaluate("picHome()")
 p.locator('#picSearch').fill('a')
 assert p.locator('#picResults .picGrid > *').count()==24
 p.locator('#picMore').tap()
 assert p.locator('#picResults .picGrid > *').count()==48
 p.locator('#picSearch').fill('apple')
 assert p.locator('.picWord h3').first.inner_text().lower()=='apple'
 p.locator('.picWord .link').last.tap()
 p.go_back()
 assert p.locator('#picSearch').input_value()=='apple'
 p.evaluate("lookupBox('over')")
 assert p.locator('#matches h2').first.inner_text()=='over'
 p.locator('#quick').fill('apple')
 assert p.locator('#matches h2').first.inner_text().lower()=='apple'
 p.touchscreen.tap(2,2)
 assert not p.locator('dialog.lookup').is_visible()
 p.evaluate("lab('plan');startPlan();toggleDay(1)")
 p.locator('#planSettings summary').tap()
 p.locator('#minutesPlus').select_option('40')
 p.locator('#planSettings .primary').tap()
 assert p.evaluate("learning.plan.checked[1]&&learning.plan.minutes===40")
 print("Mobile interactions OK")
