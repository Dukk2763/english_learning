import sys
sys.path.insert(0,'.test-tools')
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(has_touch=True,service_workers='block')
    page.set_default_timeout(5000)
    page.goto(sys.argv[1],timeout=90000)
    ev=page.evaluate
    ev("show(0)")
    for n in range(3):
        page.locator('#learnTools button').filter(has_text='Phòng nghe').first.click()
        order=ev('upgrade.labOrder')
        assert len(order)>=3000 and sorted(order)==list(range(ev('clips.length')))
        assert not n or first!=order[0]
        first=order[0]
        if page.locator('#labBlank').count():
            page.fill('#labBlank','sample')
        ev('upgrade.move(1)')
        assert ev('upgrade.index')==order[1]
        ev('upgrade.move(-1)')
        assert ev('upgrade.index')==first
        if page.locator('#labBlank').count():
            assert page.input_value('#labBlank')=='sample'
        ev('upgrade.translatedClip();desk.dialog.close()')
    for op in ['intro(0);start();queue','zeroStart(0,null,true);zeroRun.order','picStart(0,1,true);picRun.order','beginCards(0);cardQueue.map(w=>w.key)']:
        a,b=ev(op),ev(op)
        assert sorted(a)==sorted(b) and a[0]!=b[0],op
    for w,h in [(320,568),(375,667),(667,375),(820,1180),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        ev('zeroOpen(0)')
        for j in range(2):
            page.locator('.lessonJump button').nth(j).tap()
            assert ev('document.activeElement.id')==['zeroListen','zeroCheck'][j]
        for op in ['examHome()','openExam(0,true);beginSection()','openExam(2,true);switchSection(1);beginSection()']:
            ev(op)
            assert ev('document.documentElement.scrollWidth<=innerWidth+1'),(op,w)
            assert ev("document.querySelector('.bar .avatar').getBoundingClientRect().top<45"),w
    print('Shuffle, drafts, lesson jumps and exam layout OK')
    for w,h in [(320,568),(640,360),(768,1024),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        ev("document.documentElement.classList.add('night');lab('sentences')")
        first=ev('sentencePage.order[0]')
        page.locator('.sentencePager>button').last.click()
        assert ev("document.querySelector('.sentenceMode small').innerText")=='Mẫu '+str(ev('sentencePage.order[1]')+1)
        page.locator('.sentencePager>button').first.click()
        assert ev("document.querySelector('.sentenceMode small').innerText")=='Mẫu '+str(first+1)
        for m in range(4):
            page.select_option('.sentenceMode select',str(m))
            assert ev('document.documentElement.scrollWidth<=innerWidth+1')
            assert ev("getComputedStyle(document.querySelector('.sentenceCard form button.primary')).color!='rgb(255, 255, 255)'")
            page.fill('#typedPlus',ev('currentPlus.target'))
            page.click('.sentenceCard form button.primary')
            assert ev('currentPlus.done')
        ev("lab('scores')")
        assert not page.locator('.breadcrumbs').is_visible()
    print('Sentence navigation, modes, submission and compact menus OK')
    page.set_viewport_size(dict(width=360,height=720))
    assert ev("""()=>{
        let count=0
        for(const [n,b] of scoreBands.entries()){
            for(const [i,s] of b.sections.entries()){
                if(i%3!==1)continue
                for(const q of s.questions){
                    const vi=q.audio?q.words?.find(w=>w.example===q.audio)?.translation:listeningTranslations[s.text]
                    if(!vi?.trim())throw Error(b.name+' '+i)
                    if(!q.audio){
                        const pair=bandExcerpts.get(s.text.slice(0,42)+'|'+q.p)
                        if(!pair?.[1]||!s.text.includes(pair[0])||pair[0]===s.text)throw Error(q.p)
                    }
                    count++
                }
            }
        }
        return count
    }""")==480
    ev("lab('scores',0,2)")
    for i,phrase in enumerate(['eight thirty','staff room','name tag']):
        assert not page.locator('#bandTask .spokenReview').count()
        ev("checkPlus('9:00')" if i<2 else "checkPlus(currentPlus.target)")
        text=page.locator('#bandTask .spokenReview [lang=en]').inner_text()
        assert phrase in text and 'Welcome' not in text and (i==2 or 'name tag' not in text)
        assert page.locator('#bandTask .spokenReview [lang=vi]').inner_text()
        ev('nextScoreQuestion()')
    assert 'Welcome' in page.locator('#bandTask .spokenReview').inner_text()
    assert ev("""tests.every(t=>t.sections[0].blocks.every(b=>spokenTranslation(b.audio))) &&
        clips.every(c=>spokenTranslation(c.text)) &&
        [0,1,2].every(c=>skillLibraryRows(c,0).every(x=>spokenTranslation(x.text)))""")
    for t in [0,2]:
        ev(f"openExam({t},true);beginSection()")
        assert not page.locator('.spokenReview').count()
        ev("finishSection(true);beginSection();finishSection(true)")
        if t==2:
            ev('beginSection();finishSection(true);beginSection();finishSection(true)')
        ev('review(0)')
        assert page.locator('#review .spokenReview [lang=vi]').count()==ev('tests[examId].sections[0].blocks.length')
    print('Listening coverage, group protection and submitted exam reviews OK')

    assert ev('''()=>{
        const samples=[
            ['The platform is deserted.', 'Sân ga'],
            ["It departs at ten past three.", '3 giờ 10'],
            ['A quarter past six.', 'Sáu giờ mười lăm'],
            ['The room is on the fourth floor, number four twelve.', '412'],
            ['I said fifteen, not fifty, pounds.', 'mười lăm bảng chứ không phải năm mươi'],
            ["As you're a returning customer, it's just fifteen per boat.",'mười lăm bảng'],
            ['Did the client accept our proposal?', 'đề xuất'],
            ['The shuttle is running late.', 'Xe đưa đón'],
            ['A double-decker bus is on the road.', 'xe buýt hai tầng'],
            ['Could we have the dressing on the side?', 'nước xốt'],
            ['The cloakroom used to be opposite the ticket desk.', 'phòng gửi đồ'],
            ['I watered them yesterday.', 'tưới cây'],
            ['Which route avoids the toll bridge?', 'cầu thu phí'],
            ['Willow Canoes.', 'xuồng chèo'],
            ['The camera moved forward to follow the car.', 'tiến về phía trước'],
            ["I've forwarded your email to customer service.", 'bộ phận chăm sóc khách hàng'],
            ['Which folder is ours?', 'Bìa hồ sơ'],
            ['The floor near reception is wet.', 'Sàn nhà'],
            ['The hotel offers a shuttle service between the airport and the convention centre.', 'xe đưa đón']
        ]
        return spokenVi.size===5809 && [...spokenVi.values()].every(v=>v.trim()&&!v.includes('▁'))
            && [...spokenVi.values()].every(v=>!/bộ phận bộ phận|về phía về phía/i.test(v))
            && ['green','blue','orange','yellow','purple','white','pink','red'].every(color=>
                spokenVi.get(`Use the ${color} folder for your team.`)?.includes('bìa hồ sơ'))
            && samples.every(([src,match])=>spokenVi.get(src)?.includes(match))
            && samples.every(([src,match])=>[...spokenVi].every(([en,vi])=>!en.includes(src)||vi.toLowerCase().includes(match.toLowerCase())))
            && tests[0].sections[0].blocks.some(b=>spokenTranslation(b.audio).includes('Sân ga vắng tanh'))
    }''')
    print('Time, price, room number and station translations OK')
