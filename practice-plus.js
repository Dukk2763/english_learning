function buildForms(){
 const previousSeed=seed
 for(let form=3;form<=10;form++)for(const base of [0,2]){
  const n=form-3
  seed=1701+form*101+base
  const sections=structuredClone(tests[base].sections)
  if(base){
   academicAudio(n,sections[0])
   newPrompts(sections,n)
   if(typeof academicReading==='function')academicReading(n,sections[1])
  }else{
   toeAudio(n,sections[0])
   businessQuestions(sections[1],n)
   if(typeof businessReading==='function')businessReading(n,sections[1])
  }
  sections[0].blocks.forEach((b,j)=>b.recording='set-'+tests.length+'-'+j)
  tests.push({name:(base?'IELTS Academic':'TOEIC L&R')+' · Luyện tổng hợp '+form,sections})
  examSlugs.push((base?'ielts-':'toeic-')+form)
 }
 seed=previousSeed
}
let currentPlus=null
function navPlus(key,i,max,mode=0){
 return actions([['← Trước',`lab('${key}',${(i+max-1)%max},${mode})`],[(i+1)+' / '+max+' · Đổi bài',`lab('${key}',Math.floor(Math.random()*${max}),${mode})`],['Tiếp →',`lab('${key}',${(i+1)%max},${mode})`]])+
 `<label>Đến bài <input type="number" style="width:95px" min="1" max="${max}" value="${i+1}" onchange="if(this.checkValidity())lab('${key}',this.value-1,${mode})"></label>`
}
function taskPlus(target,explanation,options=[],manual=false,prior=null){
 currentPlus={target,explanation,manual,options:mix([...new Set(options)]),done:false}
 if(Array.isArray(prior)&&JSON.stringify([...prior].sort())===JSON.stringify([...currentPlus.options].sort()))currentPlus.options=prior
 return `<div id="answerPlus">${options.length?currentPlus.options.map((x,i)=>`<button class="item" onclick="checkPlus(currentPlus.options[${i}])">${safe(x)}</button>`).join(''):
 `<form onsubmit="event.preventDefault();checkPlus(el('typedPlus').value)"><input id="typedPlus" aria-label="Câu trả lời" autocomplete="off" required placeholder="Nhập câu trả lời…">${btn(manual?'Đối chiếu':'Kiểm tra','void 0')}</form>`}</div><div id="resultPlus" role="status"></div>`
}
function checkPlus(value,replay=false){
 const a=currentPlus
 if(a.done)return
 const clean=s=>String(s).toLowerCase().replaceAll('’',"'").replace(/[.,!?“”"]/g,'').trim().replace(/\s+/g,' ')
 const ok=a.correct?a.correct(value):clean(value)===clean(a.target)
 if(currentPlus.errorKey?.startsWith('sentences:'))learning.practiceDate=dayKey()
 if(!replay&&!a.manual)recordError(a.errorKey,ok)
 a.done=true;if(!replay)saveLearning(true)
 el('answerPlus').hidden=true
 el('resultPlus').innerHTML=`<section class="panel ${ok?'good':a.manual?'':'bad'}"><b>${ok?'Chính xác':a.manual?'Bản dịch tham khảo':'Cần xem lại'}</b><p>Bạn viết · ${safe(value)}</p><p class="${a.manual?'':'answerRight'}">${safe(a.target)}</p>${safe(a.explanation)}</section>`
 if(a.log)a.log(ok,value,replay)
 const story=el('proofStory')
 if(story)addProof(story,el('resultPlus'),{a:a.target,anchor:a.explanation.split('“')[1]?.split('”')[0]})
 else if(!ok)el('resultPlus').innerHTML+=btn(a.manual?'Thử dịch lại':'Làm lại câu sai','repeatSingle()')
}
function sentencePage(i,m){
 m%=4
 const [en,vi,at]=wordData.pairs[i]
 const modes=['Dịch sang Việt','Dịch sang Anh','Chép chính tả','Xếp câu']
 const target=m===0?vi:en
 const order=m===3?`<div class="filters">${mix(en.split(' ')).map(x=>`<button onclick="el('typedPlus').value=(el('typedPlus').value+' '+this.textContent).trim();this.disabled=true">${safe(x)}</button>`).join('')}<button onclick="lab('sentences',${i},3)">Làm lại</button></div>`:''
 return actions(modes.map((x,k)=>[x,`lab('sentences',${i},${k})`]))+`<section class="panel"><small>Mẫu ${i+1} · ${modes[m]}</small><h3>${safe(m===2?'Nghe rồi viết lại câu':m?vi:en)}</h3>${m!==1?link('▶ Nghe',`loopSpeak(wordData.pairs[${i}][0])`):''}
 ${order}${taskPlus(target,m<2?'Có thể có nhiều cách dịch đúng.':vi,[],m<2)}
 <small>${safe(at)}</small></section>`+navPlus('sentences',i,wordData.pairs.length,m)
}
const ipaRows=`iː see sea 0|ɪ sit ship 0|e bed ten 0|æ cat bag 1|ɑː car park 1|ɒ hot dog 2|ɔː door four 2|ʊ book good 2|uː food blue 2|ʌ cup sun 1|ɜː bird nurse 3|ə about ago 3|eɪ day rain 4|aɪ my time 4|ɔɪ boy toy 4|aʊ now house 4|əʊ go home 4|ɪə here near 4|eə hair chair 4|ʊə tour pure 4|p pen park 5|b bed big 5|t tea top 6|d day dog 6|k key cat 7|ɡ go game 7|f fish food 8|v van voice 8|θ thin think 9|ð this those 9|s sun sit 10|z zoo zero 10|ʃ shoe shop 11|ʒ vision measure 11|h hat head 12|tʃ chair cheese 11|dʒ job juice 11|m man moon 5|n no nine 6|ŋ sing ring 7|l leg light 6|r red right 13|j yes yellow 0|w we water 2`.split('|').map(x=>x.split(' '))
const mouthTips=['Môi hơi giãn, nâng phần trước lưỡi.','Hạ hàm, mở miệng và thả lỏng.','Tròn môi, đưa môi ra trước.','Thả lỏng môi, đặt lưỡi giữa miệng.','Lướt liên tục từ âm đầu sang âm sau trong một nhịp.','Khép hai môi rồi mở ra.','Đầu lưỡi chạm lợi sau răng trên.','Nâng phần sau lưỡi chạm ngạc mềm.','Răng trên chạm nhẹ môi dưới, thổi hơi.','Đưa đầu lưỡi hơi ra giữa hai hàm răng và thổi nhẹ.','Lưỡi gần lợi, cho hơi qua khe hẹp.','Môi hơi chu, lưỡi lùi về sau lợi.','Thở hơi ra nhẹ như hà hơi lên kính.','Nâng đầu lưỡi, không chạm ngạc.']
const contrasts='sheep ship|sit seat|bed bad|pan pen|cart cat|cot caught|port pot|pull pool|fool full|cup cap|bird bed|balloon moon|late let|rice race|toy tie|town tone|coat caught|ear air|hair here|poor paw|pin bin|bat pat|ten den|day they|coat goat|gold cold|fan van|vine fine|thin tin|then den|sip zip|buzz bus|ship sip|pleasure pressure|heat eat|cheap sheep|jeep cheap|mat gnat|night light|sing sin|light right|road load|yet wet|west vest'.split('|').map(x=>x.split(' '))
function ipaPage(i,variant=0){
 i%=44
 const [sound,a,b,k]=ipaRows[i],pair=contrasts[i]
 const choice=pair[variant-1]||pair[Math.floor(Math.random()*2)]
 const h=i===20||i===21||i===37?1:[9,13,19,25,14,7,8,9,9,10,11,10,13,8][k]
 const hint=i>=37&&i<40?'Khí thoát qua mũi.':i>=20?([20,22,24,26,28,30,32,34,35].includes(i)?'Không rung dây thanh.':'Có rung dây thanh.'):'Dấu ː chỉ âm dài.'
 const html=`<section class="panel"><h2>/${sound}/ · ${a}, ${b}</h2><svg width="146" height="82" viewBox="0 0 146 82" role="img" aria-label="Sơ đồ độ mở môi"><ellipse cx="73" cy="41" rx="${k==2?26:59}" ry="${+h+8}" fill="#bf6171"/><ellipse cx="73" cy="41" rx="${k==2?17:50}" ry="${h}" fill="#562733"/>
 ${h>4?`<path d="M${k==2?62:40} ${41-h*.65} Q73 ${41-h*1.25} ${k==2?84:106} ${41-h*.65} Q73 ${41-h*.05} ${k==2?62:40} ${41-h*.65}" fill="ivory"/>`:''}<ellipse cx="73" cy="${k==9?48:41+Number(h)*.6}" rx="${h===1?0:k==2?11:24}" ry="${k==9?10:h*.3}" fill="#ffafb7"/></svg>
 <p>${mouthTips[k]} ${hint}</p><small>Hệ 44 âm Anh–Anh. Hình môi mang tính gợi ý. Giọng máy có thể gộp một số âm.</small>
 ${actions([[a,`ukVoice('${a}')`],[b,`ukVoice('${b}')`],['Nghe và chọn','ukVoice(currentPlus.target)'],['Thử lại',`lab('ipa',${i})`]])}
 ${taskPlus(choice,pair[0]+' có âm /'+sound+'/. Nghe lại từng mẫu để so sánh.',pair)}
 ${actions(pair.map(w=>[w,`ukVoice('${w}')`]))}</section>`
 return html+actions(ipaRows.map(([s],j)=>['/'+s+'/',`lab('ipa',${j})`]))
}
function ukVoice(t){loopSpeak(t,.85,'en-GB')}
const grammarSteps=`I am a student.|I is a student.|I → am → a student|I đi với am.
She is at home.|She are at home.|She → is → nơi chốn|She dùng is.
They are friends.|They is friends.|They → are → danh từ số nhiều|They đi với are.
He works here.|He work here.|He → động từ thêm s → here|Hiện tại đơn với he thêm s.
We play tennis.|We plays tennis.|We → động từ gốc → tân ngữ|We không thêm s.
Does she like tea?|Does she likes tea?|Does → she → động từ gốc → tea?|Sau does dùng nguyên mẫu.
I don't eat meat.|I doesn't eat meat.|I → do not → eat → meat|I dùng do.
She can swim.|She can swims.|She → can → động từ gốc|Can không đi với động từ thêm s.
There is a book.|There are a book.|There → is → một vật|A book là số ít.
I went home yesterday.|I go home yesterday.|I → went → home → yesterday|Yesterday chỉ quá khứ.
He is reading.|He reading.|He → is → V-ing|Tiếp diễn cần be.
I have lived here for two years.|I have lived here since two years.|I → have → V3 → for + khoảng thời gian|Since dùng với mốc thời gian.
I saw an owl.|I saw a owl.|I saw → an → owl|Owl bắt đầu bằng nguyên âm khi đọc.
She has two children.|She has two childs.|She has → two → children|Children là số nhiều bất quy tắc của child.
These are my keys.|This are my keys.|These → are → my keys|Nhiều vật ở gần dùng these.
That bag is mine.|That bag is my.|That bag → is → mine|Mine đứng độc lập thay cho my bag.
Please help me.|Please help I.|Please → help → me|Tân ngữ của help dùng me.
We met on Monday.|We met in Monday.|We met → on → Monday|Dùng on trước thứ.
I get up at six.|I get up in six.|I get up → at → six|Dùng at trước giờ.
It rains in July.|It rains on July.|It rains → in → July|Dùng in trước tháng.
Did you see him?|Did you saw him?|Did → you → see → him?|Did đã mang dấu quá khứ.
We were late.|We was late.|We → were → late|We đi với were.
He didn't call.|He didn't called.|He → did not → call|Sau did not dùng động từ nguyên mẫu.
I will call you.|I will to call you.|I → will → call you|Sau will không có to.
She wants to leave.|She wants leave.|She wants → to → leave|Want đi với to và động từ.
I enjoy cooking.|I enjoy to cook.|I enjoy → cooking|Sau enjoy dùng dạng V-ing.
She sings beautifully.|She sings beautiful.|She sings → beautifully|Beautifully bổ nghĩa cho động từ sings.
This car is faster.|This car is more faster.|This car → is → faster|Faster đã là so sánh hơn.
It is the best option.|It is the goodest option.|It is → the best → option|Good có dạng so sánh nhất là best.
How much rice is left?|How many rice is left?|How much → rice → is left?|Rice là danh từ không đếm được.
There are fewer cars.|There are less cars.|There are → fewer → cars|Trong văn viết chuẩn dùng fewer với danh từ đếm được.
I have never flown.|I have never flew.|I have → never → flown|Hoàn thành dùng phân từ quá khứ của fly.
The note was written.|The note was wrote.|The note → was → written|Bị động dùng be và phân từ quá khứ.
If it rains, I will stay home.|If it rain, I will stay home.|If → it rains → I will stay home|Điều kiện loại một dùng hiện tại đơn ở mệnh đề if.
She asked where I lived.|She asked where did I live.|She asked → where → I lived|Câu hỏi gián tiếp dùng trật tự chủ ngữ trước động từ.
I look forward to meeting you.|I look forward to meet you.|I look forward to → meeting you|To trong cụm này là giới từ nên theo sau là V-ing.`.split('\n').map(x=>x.split('|'))
function grammarPage(n){
 n%=grammarSteps.length
 const [ok,bad,steps,why]=grammarSteps[n]
 return `<section class="panel">${steps.split(' → ').map(s=>'<span class="step">'+s+'</span>').join(' → ')}<h3>Sửa câu sai</h3><p>${bad}</p>${taskPlus(ok,why)}<details><summary>Gợi ý</summary>${why}</details></section>`+navPlus('grammar',n,grammarSteps.length)+heading('36 bài từ đầu')+zeroUnits.map((x,i)=>`<button class="item" onclick="zeroOpen(${i})">${x.title}</button>`).join('')
}
const contexts=`Quán cà phê|the cafe|order a drink|coffee|tea|they have run out of coffee|the tea comes with a free biscuit
Thư viện|the library|borrow a book|a novel|a comic|the novel is on loan|the comic is easy to read
Ga tàu|the station|buy a ticket|a train to York|a bus to York|the train is full|the bus stops near the hotel
Chợ|the market|buy fruit|apples|pears|the apples are bruised|the pears smell sweet
Nhà hàng|the restaurant|order dinner|fish|chicken|the fish is sold out|the chicken comes with rice
Cửa hàng áo|the clothing store|buy a gift|a blue shirt|a green shirt|the blue shirt is too small|the green one is on sale
Rạp phim|the cinema|see a film|a comedy|a mystery|the comedy starts too late|the mystery has good reviews
Cửa hàng bánh|the bakery|pick up breakfast|bread|a bagel|the bread is still in the oven|the bagel is warm
Bưu điện|the post office|send a parcel|express delivery|standard delivery|express delivery costs too much|the parcel is not urgent
Khách sạn|the hotel|book a room|a suite|a single room|the suite is booked|the single room overlooks the sea
Cửa hàng hoa|the flower shop|buy flowers|roses|tulips|the roses are expensive|the tulips are fresh
Phòng tập|the gym|join a class|yoga|dance|the yoga teacher is away|the dance class is free
Bảo tàng|the museum|visit an exhibition|the dinosaur show|the space show|the dinosaur hall is closed|the space show includes a film
Cửa hàng xe|the bike shop|rent a bike|a mountain bike|a city bike|the mountain bike has a flat tire|the city bike has a basket
Hồ bơi|the sports center|go swimming|the outdoor pool|the indoor pool|it is raining|the indoor pool is heated
Lớp học|the language school|choose a course|a morning class|an evening class|the morning class is full|evenings fit the work schedule
Quán kem|the ice cream shop|get dessert|vanilla|chocolate|there is no vanilla left|the chocolate is homemade
Sân bay|the airport|find a ride|a taxi|a shuttle bus|the taxi queue is long|the shuttle leaves soon
Hiệu sách|the bookstore|buy a present|a dictionary|a travel guide|the dictionary is too heavy|the guide has useful maps
Công viên|the park|find a picnic spot|a table by the lake|a bench under a tree|the tables are taken|the tree provides shade`.split('\n').map(s=>s.split('|'))
const gradedStories=[
 [
  [
   "My cup is blue. It has a small ",
   "star",
   " on it.",
   "heart",
   "moon"
  ],
  [
   "Dad drinks coffee. I like ",
   "tea",
   " with milk.",
   "juice",
   "coffee"
  ],
  [
   "On Saturdays we sit by the ",
   "window",
   " and count red buses.",
   "door",
   "counter"
  ],
  [
   "One morning the waiter brought two identical cups, so I tied a ",
   "ribbon",
   " around mine.",
   "string",
   "sticker"
  ],
  [
   "When the café closed for good, the owner gave me that cup. It now holds ",
   "pencils",
   " on my desk, and every time I draw a bus I think of those mornings.",
   "coins",
   "flowers"
  ]
 ],
 [
  [
   "I have a new ",
   "card",
   ". It is green.",
   "bag",
   "notebook"
  ],
  [
   "I can take ",
   "three",
   " books home with it.",
   "two",
   "five"
  ],
  [
   "I choose a book about ",
   "whales",
   " because my brother loves the sea.",
   "sharks",
   "boats"
  ],
  [
   "A folded ",
   "map",
   " falls out as we turn the last page. Someone has marked a spot by the river.",
   "letter",
   "photo"
  ],
  [
   "We take our discovery to the librarian, who laughs and shows us a box of similar drawings. Apparently the children's ",
   "club",
   " used to hide clues in books for a summer treasure hunt.",
   "team",
   "library"
  ]
 ],
 [
  [
   "Our train is here. It is ",
   "long",
   " and red.",
   "short",
   "slow"
  ],
  [
   "Mum has our tickets in her ",
   "coat",
   ".",
   "bag",
   "pocket"
  ],
  [
   "We find two seats next to a man with a ",
   "guitar",
   ".",
   "drum",
   "violin"
  ],
  [
   "Halfway to York the train stops in a tunnel. A little boy starts to ",
   "cry",
   ".",
   "laugh",
   "sing"
  ],
  [
   "The musician plays a familiar tune and soon the whole carriage is singing. By the time we see ",
   "daylight",
   " again, even the boy is clapping along.",
   "stars",
   "rain"
  ]
 ],
 [
  [
   "I see yellow ",
   "pears",
   ". They smell good.",
   "apples",
   "bananas"
  ],
  [
   "A woman gives me one to ",
   "taste",
   ".",
   "buy",
   "keep"
  ],
  [
   "I buy a bag for my ",
   "grandmother",
   ", who makes lovely cakes.",
   "aunt",
   "sister"
  ],
  [
   "On the way home the bag tears, and two pears roll under a parked ",
   "van",
   ".",
   "bus",
   "car"
  ],
  [
   "A neighbour helps me rescue them. Although the fruit is too bruised to decorate a cake, it makes a wonderful ",
   "sauce",
   " to pour over ice cream.",
   "cake",
   "jam"
  ]
 ],
 [
  [
   "Ben is hungry. He wants ",
   "fish",
   ".",
   "rice",
   "beef"
  ],
  [
   "The waiter brings a menu and some ",
   "bread",
   ".",
   "water",
   "fruit"
  ],
  [
   "Ben cannot read the small words without his ",
   "glasses",
   ".",
   "phone",
   "hat"
  ],
  [
   "His daughter reads the specials aloud. The last dish sounds just like a ",
   "soup",
   " he had as a child.",
   "salad",
   "cake"
  ],
  [
   "When Ben asks for the recipe, the chef comes out to meet him. They discover that they grew up in the same ",
   "village",
   " and learnt to cook from the same woman.",
   "city",
   "street"
  ]
 ],
 [
  [
   "This shirt is too ",
   "big",
   ". I need a small one.",
   "small",
   "short"
  ],
  [
   "The shop has small shirts in ",
   "green",
   " only.",
   "blue",
   "red"
  ],
  [
   "Green is my sister's favourite colour, so I buy one for her ",
   "birthday",
   ".",
   "wedding",
   "graduation"
  ],
  [
   "At home I notice a small hole near the ",
   "pocket",
   ". The shop is already closed.",
   "collar",
   "sleeve"
  ],
  [
   "Rather than wait until morning, I sew a tiny yellow ",
   "flower",
   " over the hole. My sister likes it so much that she asks me to add another one to the sleeve.",
   "star",
   "bird"
  ]
 ],
 [
  [
   "It is dark. The film is about a ",
   "dog",
   ".",
   "cat",
   "horse"
  ],
  [
   "We sit in the last ",
   "row",
   " with our friends.",
   "seat",
   "room"
  ],
  [
   "The dog runs away when it hears a loud ",
   "noise",
   ".",
   "voice",
   "bell"
  ],
  [
   "Just as the animal finds its way home, the screen goes ",
   "black",
   ". Nobody moves.",
   "white",
   "blue"
  ],
  [
   "The manager offers us free tickets, but a child near the front has a better idea. He stands up and invents an ",
   "ending",
   " in which the dog runs the cinema.",
   "song",
   "title"
  ]
 ],
 [
  [
   "The bakery is ",
   "warm",
   ". I smell bread.",
   "cold",
   "dark"
  ],
  [
   "My uncle works here at ",
   "night",
   ".",
   "noon",
   "lunchtime"
  ],
  [
   "He shows me how to make a round loaf with ",
   "seeds",
   ".",
   "nuts",
   "cheese"
  ],
  [
   "I press too hard and the dough sticks to my ",
   "hands",
   ". My uncle gives me a little flour.",
   "shoes",
   "clothes"
  ],
  [
   "By sunrise the shelves are full. My first attempt looks more like a ",
   "stone",
   " than a loaf, yet a customer asks for it because she likes the extra crust.",
   "ball",
   "pancake"
  ]
 ],
 [
  [
   "I have a box. It is for my ",
   "aunt",
   ".",
   "uncle",
   "cousin"
  ],
  [
   "There is a red ",
   "scarf",
   " inside.",
   "hat",
   "shirt"
  ],
  [
   "The clerk puts the parcel on a ",
   "scale",
   " and checks the address.",
   "table",
   "chair"
  ],
  [
   "I have written the wrong postcode, so I call my cousin to get the right ",
   "number",
   ".",
   "street",
   "name"
  ],
  [
   "A week later a photograph arrives. My aunt is wearing the scarf on a snowy ",
   "beach",
   ", a place I had only ever seen in summer.",
   "hill",
   "bridge"
  ]
 ],
 [
  [
   "Our room has two ",
   "beds",
   ". I like mine.",
   "chairs",
   "windows"
  ],
  [
   "We can see the ",
   "sea",
   " from the balcony.",
   "pool",
   "town"
  ],
  [
   "Every morning a white bird waits outside for ",
   "food",
   ".",
   "water",
   "leaves"
  ],
  [
   "The hotel asks us not to feed the birds because they sometimes fly into open ",
   "rooms",
   ".",
   "cars",
   "kitchens"
  ],
  [
   "On our final morning we keep the doors shut and watch quietly. Without any help from us, the bird catches a ",
   "fish",
   " and carries it back to its young.",
   "crab",
   "worm"
  ]
 ],
 [
  [
   "These flowers are ",
   "pink",
   ". They are for Mum.",
   "red",
   "white"
  ],
  [
   "I have enough money for ",
   "five",
   " roses.",
   "six",
   "ten"
  ],
  [
   "The florist wraps them in brown ",
   "paper",
   " to keep them safe.",
   "cloth",
   "foil"
  ],
  [
   "Mum is still at work, so I leave them in a ",
   "jug",
   " beside the front door.",
   "cup",
   "vase"
  ],
  [
   "By the time she returns there is a note from our neighbour. He has mistaken our roses for a delivery and left a ",
   "coin",
   " to pay for one.",
   "note",
   "flower"
  ]
 ],
 [
  [
   "My shoes are ",
   "new",
   ". I can run fast.",
   "old",
   "white"
  ],
  [
   "My first class starts at ",
   "six",
   " in the evening.",
   "five",
   "seven"
  ],
  [
   "I forget to bring a ",
   "towel",
   ", but the gym has spare ones.",
   "bottle",
   "bag"
  ],
  [
   "After ten minutes I need a rest. The coach suggests that I ",
   "walk",
   " for a while.",
   "swim",
   "jump"
  ],
  [
   "I used to think that taking breaks meant I had failed. Now I keep a training ",
   "diary",
   " and can see how much further I travel each week.",
   "plan",
   "video"
  ]
 ],
 [
  [
   "Look at this ",
   "bone",
   ". It is very big.",
   "tooth",
   "tail"
  ],
  [
   "It comes from a dinosaur with a long ",
   "neck",
   ".",
   "leg",
   "nose"
  ],
  [
   "A guide lets us touch a plastic ",
   "copy",
   " of its foot.",
   "drawing",
   "model"
  ],
  [
   "We stand inside the outline of a footprint and discover that ",
   "four",
   " children can fit in it.",
   "two",
   "six"
  ],
  [
   "Back at school we try to work out how far the animal travelled in one step. Our teacher takes us to the ",
   "playground",
   " because the classroom is too small.",
   "library",
   "museum"
  ]
 ],
 [
  [
   "My bike is ",
   "old",
   ". It has a bell.",
   "red",
   "fast"
  ],
  [
   "I take it to a shop near the ",
   "bridge",
   ".",
   "river",
   "station"
  ],
  [
   "The mechanic finds a piece of ",
   "glass",
   " in the front tyre.",
   "metal",
   "wood"
  ],
  [
   "While I wait, she shows me how to use a bowl of ",
   "water",
   " to find a tiny hole.",
   "oil",
   "soap"
  ],
  [
   "Bubbles appear as soon as she lowers the tube into the bowl. I buy a repair ",
   "kit",
   " so that a flat tyre will no longer ruin a weekend ride.",
   "manual",
   "pump"
  ]
 ],
 [
  [
   "The pool is ",
   "busy",
   ". I see my friend.",
   "quiet",
   "empty"
  ],
  [
   "She wears a yellow swimming ",
   "cap",
   ".",
   "suit",
   "dress"
  ],
  [
   "We practise kicking while we hold the ",
   "edge",
   " of the pool.",
   "side",
   "bottom"
  ],
  [
   "I am afraid to put my face under the water until she lends me her ",
   "goggles",
   ".",
   "shoes",
   "gloves"
  ],
  [
   "Under the surface I notice a line of dark tiles. Following that line helps me swim ",
   "straight",
   " without stopping every few seconds to check where I am.",
   "quickly",
   "slowly"
  ]
 ],
 [
  [
   "I sit near the ",
   "door",
   ". My name is Linh.",
   "board",
   "window"
  ],
  [
   "Our teacher draws a ",
   "house",
   " on the board.",
   "garden",
   "tree"
  ],
  [
   "We learn the names of the rooms by playing a ",
   "game",
   ".",
   "song",
   "film"
  ],
  [
   "My partner describes a kitchen and I have to draw it without seeing her ",
   "picture",
   ".",
   "face",
   "book"
  ],
  [
   "When we compare our work, my fridge is on the ceiling. We both laugh, but I never confuse the words above and ",
   "below",
   " again.",
   "beside",
   "behind"
  ]
 ],
 [
  [
   "It is ",
   "hot",
   ". I want ice cream.",
   "cold",
   "sunny"
  ],
  [
   "My brother likes chocolate. I like ",
   "lemon",
   ".",
   "vanilla",
   "chocolate"
  ],
  [
   "We share a large cup with two wooden ",
   "spoons",
   ".",
   "sticks",
   "cups"
  ],
  [
   "Before we finish, a drop of chocolate lands on my white ",
   "dress",
   ".",
   "shirt",
   "skirt"
  ],
  [
   "A stranger offers a wet cloth, and the mark almost disappears. From then on I always carry a spare ",
   "napkin",
   " when we go out for dessert.",
   "towel",
   "spoon"
  ]
 ],
 [
  [
   "My plane is ",
   "late",
   ". I have a bag.",
   "early",
   "small"
  ],
  [
   "I wait near gate ",
   "nine",
   " with Dad.",
   "five",
   "ten"
  ],
  [
   "We hear our names over the airport ",
   "speakers",
   ".",
   "windows",
   "doors"
  ],
  [
   "A member of staff has found a small ",
   "camera",
   " that Dad left at the security desk.",
   "phone",
   "watch"
  ],
  [
   "We nearly miss the flight collecting it, but the pictures are worth the trouble. They include the only photograph of all our ",
   "cousins",
   " together.",
   "friends",
   "neighbours"
  ]
 ],
 [
  [
   "I like this book. It has a ",
   "horse",
   " on it.",
   "dog",
   "cat"
  ],
  [
   "It costs ten dollars. I have ",
   "seven",
   ".",
   "six",
   "ten"
  ],
  [
   "The bookseller shows me a cheaper copy on a low ",
   "shelf",
   ".",
   "desk",
   "counter"
  ],
  [
   "Someone has written a name inside the cover in purple ",
   "ink",
   ". I recognise the handwriting.",
   "paint",
   "pencil"
  ],
  [
   "It belonged to my older sister before she moved abroad. I send her a photo, and she replies with a list of other ",
   "stories",
   " she thinks I would enjoy.",
   "songs",
   "games"
  ]
 ],
 [
  [
   "The grass is ",
   "wet",
   ". We need a seat.",
   "dry",
   "green"
  ],
  [
   "There is a bench under a tall ",
   "tree",
   ".",
   "bridge",
   "wall"
  ],
  [
   "We put our sandwiches on a blue ",
   "blanket",
   " and watch the ducks.",
   "towel",
   "plate"
  ],
  [
   "A sudden gust blows my hat into the ",
   "lake",
   ". It floats just beyond my reach.",
   "pool",
   "river"
  ],
  [
   "A man in a rowing boat brings it back with a handful of weeds inside. I thank him and spend the rest of the picnic drying my hat in the ",
   "sun",
   ".",
   "wind",
   "shade"
  ]
 ]
]
const readingQuestions=[
 [
  "What shape is on the cup?",
  "Which drink does the child have with milk?",
  "Where do they sit to count buses?",
  "What helps the child recognise the right cup?",
  "What does the writer now keep in the cup?"
 ],
 [
  "What new green item does the child have?",
  "How many books can the child borrow at once?",
  "Which animals interest the younger brother?",
  "What falls out near the end of the book?",
  "Which group used to organise treasure hunts?"
 ],
 [
  "How does the child describe the red train?",
  "Where is Mum keeping the tickets?",
  "What instrument does their neighbour have?",
  "How does the boy react to the stop in the tunnel?",
  "What can the passengers see when they leave the tunnel?"
 ],
 [
  "Which fruit smells good at the market?",
  "What does the woman invite the child to do?",
  "Who is the bag of fruit for?",
  "Which vehicle do the pears roll under?",
  "What do they make to serve with ice cream?"
 ],
 [
  "What would Ben like to eat?",
  "What food arrives with the menu?",
  "What would help Ben read the small print?",
  "Which dish reminds Ben of childhood?",
  "Where did the chef and Ben both grow up?"
 ],
 [
  "What is wrong with the size of the shirt?",
  "Which colour is available in a smaller size?",
  "What occasion is the gift for?",
  "What part of the shirt is next to the hole?",
  "What design does the writer sew over it?"
 ],
 [
  "What animal is the film about?",
  "Complete the seating detail. They sit in the last ____.",
  "What frightens the animal?",
  "What colour does the screen turn?",
  "What part of the film does a child invent?"
 ],
 [
  "How does the bakery feel inside?",
  "When does the uncle work?",
  "What goes into the round loaf?",
  "What does the dough stick to?",
  "What does the first loaf resemble?"
 ],
 [
  "Who will receive the parcel?",
  "What red item is in the box?",
  "What does the clerk weigh the parcel on?",
  "What information does the cousin help correct?",
  "Where was the photograph taken?"
 ],
 [
  "What does the room have two of?",
  "What can they see from the balcony?",
  "What is the white bird waiting for?",
  "Where do the birds sometimes fly?",
  "What does the bird catch for its young?"
 ],
 [
  "What colour are the flowers?",
  "How many roses can the child afford?",
  "What material protects the flowers?",
  "What holds the roses while Mum is away?",
  "What does the neighbour leave as payment?"
 ],
 [
  "What does the writer say about the shoes?",
  "What time does the class begin?",
  "What does the gym lend the writer?",
  "How does the coach suggest slowing down?",
  "What does the writer use to track improvement?"
 ],
 [
  "What large object is on display?",
  "Which part of the dinosaur was long?",
  "What does the guide let them touch?",
  "How many children fit inside the outline?",
  "Where does the teacher take the class to measure a step?"
 ],
 [
  "Is the bicycle new or old?",
  "What landmark is near the repair shop?",
  "What has punctured the tyre?",
  "What liquid helps reveal the hole?",
  "What does the writer buy for future repairs?"
 ],
 [
  "How does the writer describe the pool?",
  "What yellow item is the friend wearing?",
  "What do the swimmers hold for support?",
  "What does the friend lend the writer?",
  "How does the line of tiles help the writer swim?"
 ],
 [
  "Where does Linh sit?",
  "What does the teacher draw?",
  "How does the class learn the room names?",
  "What must Linh avoid looking at while drawing?",
  "Which word is paired with above in the final sentence?"
 ],
 [
  "How does the weather feel?",
  "Which flavour does the narrator prefer?",
  "What do the children eat with?",
  "What gets stained by chocolate?",
  "What does the writer now carry to deal with spills?"
 ],
 [
  "What is wrong with the flight?",
  "At which gate are they waiting?",
  "What equipment broadcasts their names?",
  "Which object did Dad forget?",
  "Who appears together in the special photograph?"
 ],
 [
  "Which animal is on the cover?",
  "How many dollars does the child have?",
  "Where does the bookseller point out a cheaper copy?",
  "What was used to write the name?",
  "What does the older sister recommend reading next?"
 ],
 [
  "What is the grass like?",
  "What stands over the bench?",
  "What do they put their lunch on?",
  "Where does the wind blow the hat?",
  "What helps dry the hat during the picnic?"
 ]
]
function storyPage(i,m,key){
 i%=100
 const [title,place,goal,first,second,reason,benefit]=contexts[i%20]
 const j=Math.floor(i/20),person=['Mai','Noah','Kim','Lucas','Sam'][j],time=['nine','ten','eleven','two','four'][j]
 const conversations=[
 ['Where are you?','At '+place+'.','What do you want?',cap(first)+', please.'],
 ['Can we meet at '+place+'?','Sure. What time?','At '+time+'. I want to '+goal+'.','Great. See you there.'],
 ['Could I get '+first+'?','Sorry, '+reason+'.','How about '+second+'?','Good choice!'],
 ['Why did you choose '+second+'?','Well, '+reason+'.','Was that the only reason?','No, '+benefit+'.'],
 ['Did you manage to '+goal+'?','Yes, but I had to change my plans.','What happened?','I wanted '+first+', but '+reason+'.','So what did you choose?','I went with '+second+' instead.']]
 const sceneNotes=[
  ['Is there anything to go with my drink?','Try the biscuits by the till.'],
  ['Do I need my library card?','Yes, or you can show the app on your phone.'],
  ['Will I have to change on the way?','No, this service goes straight to York.'],
  ['Can you weigh these for me?','Of course. Would you like a bag?'],
  ['Could we sit outside?','Certainly. The table by the door is free.'],
  ['Can I get a gift receipt?','Sure. It will be inside the bag.'],
  ['Are there two seats together?','Yes, right at the back.'],
  ['Can you wrap that up for me?','Of course. Mind the hot tray.'],
  ['Do I need to write my address on the back?','Yes, just below the flap.'],
  ['Is breakfast included?','Yes, we serve it downstairs from seven.'],
  ['Could you put a card in with the flowers?','Yes. You can write a message here.'],
  ['Do I need any equipment?','Just bring a towel and a water bottle.'],
  ['Can I take photos inside?','Yes, but please turn off the flash.'],
  ['Does the price include a helmet?','Yes. Try this one for size.'],
  ['Where can I leave my shoes?','There are lockers by the showers.'],
  ['Is there a placement test?','Yes, you can take it online.'],
  ['Could I have a small cup?','Of course. Help yourself to a spoon.'],
  ['Where can I buy a ticket?','Use the machine by the exit.'],
  ['Could you take the price tag off?','Sure. Shall I wrap it as well?'],
  ['Can we stay until sunset?','Yes. The gates close at nine.']
 ][i%20]
 if(j===2)conversations[j].push(...sceneNotes)
 if(j===3)conversations[j].push('What did you ask next?',`I asked, “${sceneNotes[0]}”`)
 if(j===4)conversations[j].push('Did you have any other questions?',`I asked, “${sceneNotes[0]}” They said, “${sceneNotes[1]}”`)
 const isRead=key==='read'
 const story=gradedStories[i%20]
 const [left,word,right,...other]=story[j]
 const lines=isRead?story.slice(0,j+1).flatMap(row=>row.slice(0,3).join('').split(/(?<=\.) /)):conversations[j]
 if(m){
  const line=(m-1)%lines.length
  return `<section class="panel"><small>${title} · Chép chính tả ${line+1}/${lines.length}</small>
  ${actions([['Nghe','loopSpeak(currentPlus.target)'],['Nghe chậm','loopSpeak(currentPlus.target,.7)']])}
  ${taskPlus(lines[line],'Đọc theo câu mẫu, rồi nghe lại những từ còn thiếu.')}
  ${actions([['Câu trước',`lab('${key}',${i},${(line+lines.length-1)%lines.length+1})`],['Câu sau',`lab('${key}',${i},${(line+1)%lines.length+1})`],['Xem bài',`lab('${key}',${i})`]])}</section>`
 }
 const q=['What does '+person+' want?','When do they meet?','What is the alternative?','Why did the plan change?','What is the final choice?'][j]
 const answer=[first,time,second,reason,second][j]
 const opts=j===1?[time,'six','eight']:j===3?[reason,contexts[(i+1)%20][5],'the place is closed']:[first,second,'neither option']
 return `<section class="panel"><small>${['Pre-A1','A1','A1+','A2','B1'][j]} · ${title}${isRead?"":" · "+person}</small>${btn("Chép chính tả từng câu",`lab('${key}',${i},1)`)}
 ${!isRead?accentMenu()+actions([['Nghe cả đoạn',`speakScene([...document.querySelectorAll('.dialogLine')].map(x=>x.textContent))`]]):''}
 ${isRead?'<details open id="proofStory"><summary>Đọc bài rồi thu gọn để tự kiểm tra</summary>':''}
 ${lines.map((s,k)=>`<p lang="en" class="storyLine">${isRead?'':k%2?'B · ':'A · '}${s} <button class="link" onclick="loopSpeak(this.parentNode.querySelector('span').textContent)" aria-label="Nghe câu">▶</button><span hidden class="dialogLine">${s}</span></p>`).join('')}
 ${isRead?`</details><h3 lang="en">${readingQuestions[i%20][j]}</h3>${taskPlus(word,'Đối chiếu với câu trong bài “'+left+word+right+'”',[word,...other])}`:`<h3>${j===0&&!isRead?'What does speaker B want?':q}</h3>${taskPlus(answer,'Tìm chi tiết trực tiếp trong bài. '+['want diễn tả điều muốn có.','at + giờ chỉ thời điểm.','instead là thay vào đó.','Phân biệt lý do thay đổi và lợi ích đi kèm.','Lựa chọn cuối khác dự định ban đầu.'][j],opts)}`}</section>`+navPlus(key,i,100)+actions(['Pre-A1','A1','A1+','A2','B1'].map((s,i)=>[s,`lab('${key}',${20*i})`]))
}
let partRun
function partGroups(t){
 return isToe(t)?Array.from({length:7},(_,i)=>'Part '+(i+1)):['Listening · Điền từ','Reading · Điền từ','Reading · T/F/NG','Writing và Speaking','Reading · Trắc nghiệm','Reading · Ghép đoạn',...Array.from({length:4},(_,j)=>'Listening · Part '+(j+1))]
}
function readingType(q){
 if(!q.o.length)return 1
 if(q.o.some(x=>/^not given$/i.test(x)))return 2
 return /which (heading|section|paragraph)/i.test(q.p)?5:4
}
function partPage(t,m){
 t%=tests.length
 const groups=partGroups(t),toe=isToe(t),idx=m%groups.length
 const nav=`<label>Chọn đề <select style="max-width:100%" onchange="lab('parts',+this.value,0)">${tests.map((x,j)=>`<option value="${j}" ${j===t?'selected':''}>${x.name}</option>`).join('')}</select></label>`+actions(groups.map((x,j)=>[x,`lab('parts',${t},${j})`]))
 if(!toe&&idx===3)return nav+actions(['writing','speaking'].flatMap((k,i)=>tests[t].sections[2+i].blocks.map((_,j)=>[(i?'Speaking Part ':'Writing Task ')+(j+1),`studio('${k}',${t},${j})`])))
 const si=toe?Number(idx>=4):Number(idx>0&&idx<6)
 const qs=tests[t].sections[si].blocks.flatMap((b,j)=>b.qs.map(q=>({q,b,j}))).filter(({q,b})=>toe?b.part===idx+1:idx===0|| (idx>=6?b.part===idx-5:readingType(q)===idx))
 if(!qs.length)return nav+'<p>Đề này không có dạng câu đã chọn.</p>'+btn('Luyện với đề 3',`lab('parts',5,${idx})`)
 const key=t+'-'+idx
 const r=learning.parts?.[key]||{n:0,ok:0}
 const offset=r.n%qs.length
 partRun={qs:qs.slice(offset).concat(qs.slice(0,offset)),pos:0,miss:[],t,key,si}
 return nav+heading(groups[idx])+`<p>${qs.length} câu · Đã đúng ${r.ok}/${r.n} lượt</p><div id="partBody">${partQuestion()}</div>`
}
function partQuestion(){
 const {qs,pos,key}=partRun
 const {q,b,j,t=partRun.t,si=partRun.si}=qs[pos]
 const answer=b.hidden?letters[q.o.indexOf(q.a)]:q.a
 const task=taskPlus(answer,q.e,b.hidden?q.o.map((_,i)=>letters[i]):q.o)
 const traps=['Đối chiếu người, động tác và vị trí. Đừng chọn chỉ vì nghe đúng tên đồ vật.','Nghe từ hỏi và mục đích. Một câu trả lời gián tiếp vẫn có thể đúng.','Đánh dấu người nói và thông tin được sửa lại.','Phân biệt thông báo hiện tại với việc sắp làm.','Xác định từ loại còn thiếu trước khi dịch.','Đọc câu trước và sau để nhận ra từ nối và đại từ.','Tìm câu chứng minh, kiểm tra ngày giờ và đối tượng.']
 const tip=partRun.placement?'Đọc lại cấu trúc và đối chiếu với lời giải.':isToe(t)?traps[b.part-1]:si===0?'Nghe cả đoạn sửa thông tin, kiểm tra chính tả và số ít hoặc nhiều.':readingType(q)>=4?'Đọc toàn đoạn và loại phương án chỉ lặp từ khóa nhưng sai ý chính.':q.o.length?'False cần bằng chứng trái ngược. Thiếu bằng chứng thì chọn Not Given.':'Chép đúng từ trong bài và kiểm tra giới hạn từ.'
 currentPlus.errorKey=partRun.placement?'entry:'+diagnostic.indexOf(q):['exam',t,si,j,b.qs.indexOf(q)].join(':')
 currentPlus.correct=v=>b.hidden?v===answer:correct(q,v)
 currentPlus.log=ok=>{
  if(!ok)partRun.miss.push(qs[pos])
  if(!partRun.retry){
  learning.parts??={}
  const log=learning.parts[key]??={ok:0,n:0}
  log.n++;if(ok)log.ok++
  saveLearning()
  }
  el('resultPlus').innerHTML+='<article>'+safe(b.audio?.replaceAll('|',' '))+'</article><p><b>Bẫy thường gặp</b> · '+tip+'</p>'+btn(pos+1===qs.length?'Xem kết quả':'Câu tiếp theo','nextPart()')
  if(si===1&&b.body)addProof(el('resultPlus').closest('section.panel').querySelector('article'),el('resultPlus'),{...q,gap:b.qs.indexOf(q)+1})
 }
 return `<section class="panel"><small>Câu ${pos+1} / ${qs.length}</small>${stimulus(b,si)}
 ${b.audio?`<audio controls src="audio/${b.scene?'photo-':''}${b.recording||t+'-'+j}.mp3"></audio>${accentMenu()}${link('Nghe theo giọng đã chọn',"speakScene(partRun.qs[partRun.pos].b.audio.split('|'))")}`:''}<p>${safe(q.p)}</p>${task}</section>`
}

function academicPage(n){
 n%=10
 const list=picWords.filter(w=>w.t>=250&&w.t<274)
 return `<p>240 từ và cụm học thuật theo chủ đề. Xem danh sách AWL của Averil Coxhead tại <a href="https://www.wgtn.ac.nz/lals/resources/academicwordlist/awl-headwords" target="_blank" rel="noopener">Victoria University of Wellington</a>.</p>`+
 heading('AWL · Nhóm '+(n+1))+actions(Array.from({length:10},(_,i)=>['Nhóm '+(i+1),"lab('awl',"+i+")"]))+
 actions(wordData.awl.slice(60*n,60*n+60).map((word,i)=>[word,'lookupBox(wordData.awl['+(60*n+i)+'])']))+
 heading('Chuyên đề IELTS')+actions(list.map(w=>[w.en,'lookupBox(picWords['+w.id+'].en)']))
}
function writingPage(){
 const samples=[
 ['5','I think buses should be free. They are good for people. Many students have little money and the bus costs money. If buses are free, more students can use them.','Ý rõ nhưng lặp từ và lập luận còn ngắn. Thêm một tình huống cụ thể.'],
 ['6','Free public transport could help students who live far from school. For example, a family with three children could save money on tickets every week. However, the city would have to find another way to pay drivers, buy new vehicles and keep the existing routes running throughout the year.','Có ví dụ và phản biện. Phát triển thêm cách giải quyết chi phí.'],
 ['7','Removing fares would reduce the cost of education for families on low incomes, particularly in districts where children travel several kilometres to school. Yet a universal subsidy would also benefit commuters who can easily afford a ticket. A discounted student pass might therefore be a better use of limited funds.','Lập luận có điều kiện, đối chiếu hai giải pháp và kết luận hợp lý.'],
 ['8','Whether fare abolition improves access depends less on the price of a ticket than on the service it buys. In a rural district served by a single morning bus, waiving the fare does little for a student whose classes finish after the last return journey. Funding an extra evening service could remove a barrier that a universal subsidy would leave intact.','Phân biệt nguyên nhân và hệ quả qua một tình huống cụ thể. Mức band minh họa chưa được giám khảo xác nhận.']]
 return '<p>Should public transport be free? · Bài mẫu minh họa Task 2, mức tham khảo do ứng dụng tự biên soạn.</p>'+samples.map(([n,s,note],i)=>`<details class="panel"><summary>Band ${n} · Bài tham khảo</summary><article lang="en">${essayParts[i][0]}<br><br>${s}<br><br>${essayParts[i][1]}</article>${note}</details>`).join('')+'<h3>Chọn chủ đề để luyện nói và viết</h3>'+tests.map((t,id)=>isToe(id)?'':`<details class="panel"><summary>${t.name} · ${safe(t.sections[3].blocks[0].qs[0].p.slice(0,85))}</summary>${t.sections.slice(2).map((section,k)=>section.blocks.map((b,n)=>`<p lang="en">${safe(b.qs[0].p)}</p>${btn((k?'Speaking Part ':'Writing Task ')+(n+1),`studio('${k?'speaking':'writing'}',${id},${n})`)}`).join('')).join('')}</details>`).join('')
}

// Practice texts are original illustrations, not externally scored scripts.
const essayParts=[
 [`In many cities, people have to pay every time they travel by bus. Some people say that the government should pay for everyone. I think this is a good idea for some people, but it can also cause problems.`,
 `Another point is that cars are a problem in my city. In the morning there are many cars at the school gate. Parents take their children to school by car. If the bus is free, some parents might let their children go by bus. For example, my neighbours drive their two children to school every morning because four bus tickets a day cost more than the petrol for a short journey. Switching to buses could make the road less busy and the air cleaner.

However, there are some other problems. Buses cost money to buy and repair. If more people use them, there may not be enough seats. In my town the bus is already full in the morning. Sometimes I wait for the next bus and then I am late for my class. A free ticket will not help me if I cannot get on the bus.

In conclusion, free buses could help many families, especially families with children. I think the city should first buy more buses. Then it can make the tickets free for students and see if this is a good idea for other people too.`],
 [`Some local authorities are considering making public transport free for all passengers. Although this could reduce the cost of living, I think that cities should offer free travel to certain groups and keep charging other passengers.`,
 `Another advantage is that people might leave their cars at home. If their journey to work costs nothing, some drivers will choose the bus instead of paying for fuel and parking. This might reduce traffic near large offices, particularly in cities where parking is expensive. On the other hand, people will continue to drive if the bus takes much longer than the car.

There is also the question of how to pay for the service. A city that loses ticket income might have to spend less on other services or raise local taxes. In addition, a free service could become crowded, so more buses would be needed. In my opinion, it is better to spend some of the money on improving the timetable. For instance, an evening bus would help people who finish work late and currently have to pay for a taxi.

To conclude, I would support free travel for students and people on low incomes. Other passengers should pay a reasonable fare so that the city can continue to run a reliable service.`],
 [`Making buses and trains free is often presented as a way to reduce both inequality and congestion. While I support removing financial barriers to essential journeys, I doubt that abolishing fares for every passenger is the most effective way to achieve either aim.`,
 `The environmental case is less clear. A commuter who spends an hour driving to work may well prefer a free train if the journey takes half the time. But someone who can walk to the office in ten minutes might also start taking the bus. The first change removes a car from the road, whereas the second increases demand without reducing traffic. Passenger numbers alone would therefore be a poor measure of success.

Rather than replacing all fare revenue with taxation, local authorities could fund more frequent services on routes where commuters currently have little choice but to drive. They could also cap monthly fares so that workers with irregular schedules benefit from the same discounts as regular commuters. These measures would address both the cost and the convenience of public transport.

In short, free travel is justified where fares prevent people from reaching schools or workplaces. Elsewhere, I would give priority to reliable connections and judge the policy by the number of car journeys it replaces.`],
 [`Abolishing fares is an appealingly simple response to two distinct problems. Some households cannot afford the journeys they need to make, while many motorists see little reason to switch to public transport. I would subsidise the former directly and invest in better services for the latter.`,
 `In dense urban areas, the calculation is different. A bus network that already runs frequently may attract drivers if fares fall, particularly where parking is scarce. Yet the first passengers to respond may be pedestrians making short trips. Counting every additional boarding as a car journey avoided would exaggerate the environmental benefit and could conceal a deterioration in the service experienced by existing passengers.

A more useful experiment would combine an income-based fare cap with extra departures on routes where surveys identify long waits as the main reason for driving. The city could compare changes in traffic volumes, missed appointments and passenger waiting times with those on similar routes that retained their original schedules. Such evidence would help distinguish the effects of price from those of reliability.

I would therefore reserve free travel for people whose access to essential services is constrained by cost. For everyone else, a dependable journey at a modest price is likely to be worth more than a free journey that cannot be made when needed.`]
]
const examThemes=`ways of studying|In class|Online|With a tutor|Should universities replace lectures with recorded lessons?|So sánh khả năng xem lại bài với cơ hội đặt câu hỏi trực tiếp.|learning|a teacher who changed how you study|How should schools measure progress?
places to exercise|Gym|Park|Home|Should employers pay for sports facilities for their staff?|Cân nhắc chi phí cho doanh nghiệp nhỏ và khả năng tham gia của người làm ca.|exercise|a physical activity you enjoyed|How can cities encourage residents to exercise?
sources of news|Newspapers|Social media|Television|Should schools teach students how to assess the reliability of online news?|Phân biệt kiểm tra nguồn và kiểm soát quan điểm. Cho ví dụ về một tiêu đề gây hiểu nhầm.|news|a news story you remember|Who should be responsible for correcting false information?
holiday accommodation|Hotel|Rented apartment|Campsite|Should popular destinations limit the number of tourists each year?|Đối chiếu thu nhập địa phương với sức chứa của hạ tầng. Xem xét giới hạn theo mùa.|holidays|a place you would visit again|What can tourism do to protect local culture?
ways of buying food|Supermarket|Online|Local market|Should governments subsidise locally grown food?|So sánh thu nhập của nông dân, giá bán và sự phụ thuộc vào thời tiết.|food|a meal you shared with someone|How are shopping habits changing the way food is produced?
work arrangements|Office|Hybrid|Home|Should all employees have the right to request flexible working hours?|Tách quyền đề nghị khỏi nghĩa vụ chấp thuận. So sánh công việc văn phòng với dịch vụ trực tiếp.|work|a useful skill you learned from someone|How might automation affect training at work?
leisure activities|Watching TV|Gaming|Reading|Should parents set strict limits on the time teenagers spend playing video games?|Phân biệt giải trí, tương tác xã hội và ảnh hưởng lên giấc ngủ. Nêu ngoại lệ.|free time|an activity that helps you relax|Why do some hobbies become popular very quickly?
types of housing|Detached house|Apartment|Shared house|Should cities build taller apartment buildings rather than expand into rural areas?|Cân nhắc diện tích đất, giao thông và chất lượng không gian sống. Nêu điều kiện để xây cao hiệu quả.|housing|a home where you felt comfortable|How might housing needs change as people age?`.split('\n').map(x=>x.split('|'))
function newPrompts(sections,n){
 const [theme,a,b,c,p,h,topic,cue,discussion]=examThemes[n]
 const [x,y,overview]=[
  [[68,47,29],[7,26,53],'Học trực tuyến vượt học tại lớp vào năm cuối.'],
  [[32,44,38],[42,30,26],'Phòng tập đạt đỉnh ở giữa kỳ. Tỷ lệ tập ở nhà tăng mạnh sau 2015.'],
  [[55,30,10],[5,23,43],'Báo giấy giảm liên tục. Truyền hình đứng đầu trong hai năm sau.'],
  [[45,43,46],[20,35,41],'Khách sạn vẫn dẫn đầu, trong khi tỷ lệ cắm trại giảm.'],
  [[50,60,45],[5,15,30],'Siêu thị đạt đỉnh năm 2015. Chợ giữ nguyên tỷ lệ từ 2015 đến 2025.'],
  [[78,66,35],[12,19,45],'Làm việc kết hợp vượt văn phòng vào năm cuối.'],
  [[48,40,30],[15,32,30],'Hai hoạt động đầu bằng nhau vào năm cuối, đọc sách dẫn đầu.'],
  [[34,30,28],[38,48,54],'Căn hộ tăng đều và chiếm hơn một nửa vào năm cuối.']
 ][n]
 const table=[x,y,x.map((v,i)=>100-v-y[i])]
 sections[2].blocks[0].body=['Preferred option (%)|2005|2015|2025',...[a,b,c].map((name,i)=>[name,...table[i]].join('|'))].join('\n')
 sections[2].blocks[0].qs=[{p:'The table compares preferences for '+theme+' among adults surveyed in '+venues[n]+'. Summarise the main features and make relevant comparisons.',e:overview+' So sánh tỷ lệ đầu kỳ và cuối kỳ. '+[a,b,c].map((name,i)=>name+' '+table[i][0]+'% → '+table[i][2]+'%').join(', ')+'.',min:150,o:[]}]
 sections[2].blocks[1].qs=[{p:p+' Give reasons for your answer and include relevant examples from your knowledge or experience.',e:h+' Nêu lập trường, giải thích mối liên hệ giữa ví dụ và luận điểm rồi quay lại câu hỏi trong kết luận.',min:250,o:[]}]
 const prompts=[
  ['Let’s talk about '+topic+'. What role does it play in your daily life? What do your friends think about it? Has your attitude changed since childhood?','Nêu thói quen hiện tại, một ví dụ và điểm khác với trước đây.'],
  ['Describe '+cue+'. Say when it was, who was involved, what happened and why it mattered to you.','Ghi nhanh bốn từ khóa. Kể theo trình tự thời gian và dành phần cuối giải thích ý nghĩa.'],
  [discussion+' What changes have you noticed locally? Would your answer be different in other countries? Why?','Đưa nhận định chung, dẫn chứng tại địa phương và so sánh với một hoàn cảnh khác.']]
 prompts.forEach(([p,e],k)=>sections[3].blocks[k].qs=[{p,e,o:[]}])
}
const businessSets=`warehouse|inspect|the incoming goods|warehouse supervisor|delivery|delivery driver
hotel|prepare|the guest rooms|hotel manager|booking|receptionist
factory|test|the new equipment|production manager|shipment|technician
office|review|the expense reports|finance director|payment|accountant
store|update|the price tags|store manager|sale|sales assistant
clinic|confirm|the appointments|clinic director|appointment|nurse
restaurant|check|the reservations|restaurant owner|reservation|host
airport|scan|the boarding passes|gate supervisor|departure|gate agent`.split('\n').map(s=>s.split('|'))
const workplacePrompts=lines(`Before signing the receipt, drivers must ___ each crate for damage.|A notice by the loading bay asks us ___ the marked route.|Call dispatch ___ a seal is broken.|The supplier sent the missing customs forms ___ email.|The night shift needs three additional ___ to handle holiday orders.|The supervisor explained the new stacking limits ___.|Neither the driver nor the loaders ___ hurt when the ramp collapsed yesterday.|The inspector ___ spotted the leak stopped the unloading process.|Leave the pallet on the truck ___ a bay becomes available.|The first container from Busan is due ___ Monday morning.
Housekeeping must ___ a room for a guest arriving at dawn.|Several guests asked us ___ up on their missing luggage.|Dial zero ___ you need an extra blanket.|Would you prefer to receive your receipt ___ email?|During festival week the hotel takes on three additional ___.|At check-in, the clerk explained the late checkout policy ___.|Neither the bride nor her guests ___ charged for parking yesterday.|Visitors ___ book directly get breakfast at no extra cost.|We can store your bags ___ your train leaves.|The rooftop pool closes for repairs ___ Friday morning.
Operators must ___ the emergency brake at the start of each shift.|The safety officer asked us ___ the yellow line to the exit.|Press the red button ___ the belt jams.|Head office circulated the recall notice ___ email.|With a second assembly line opening, we need three additional ___.|The engineer explained the cause of the vibration ___.|Neither the motor nor its bearings ___ damaged in yesterday's test.|Anyone ___ enters the cutting room must wear goggles.|Keep the guard in place ___ the blade stops spinning.|A crew will install the replacement motor ___ Tuesday morning.
Before we reimburse you, we must ___ your receipts.|The auditors asked us ___ the new travel policy.|Attach a bank statement ___ you paid by wire transfer.|I normally submit my mileage log ___ email.|The payroll team added three additional ___ to the benefits plan.|Our accountant explained the discrepancy ___.|Neither the director nor the partners ___ in the office yesterday.|Staff members ___ travel frequently may request a corporate card.|Keep your receipts ___ the refund appears on your statement.|The budget committee meets ___ Wednesday morning.
Cashiers must ___ the display whenever a price changes.|The floor manager asked us ___ customers' instructions for gift wrapping.|Bring your receipt ___ you plan to exchange a sale item.|Shoppers can now receive discount codes ___ email.|Each outlet will recruit three additional ___ for the holiday rush.|The cashier explained the return policy ___.|Neither the sign nor the banners ___ visible from the road yesterday.|The assistant ___ helped me find a suit also arranged alterations.|Please keep the doors locked ___ the cash drawers are ready.|The winter clearance sale starts ___ Saturday morning.
Patients must ___ their appointments at least a day in advance.|My dentist asked me ___ a softer brushing technique.|Tell the nurse ___ you feel dizzy after the injection.|You can request a copy of the referral ___ email.|The clinic trained three additional ___ to use the booking system.|The nurse explained the preparation steps ___.|Neither the surgeon nor the interns ___ scheduled to work yesterday.|A patient ___ needs an interpreter should notify reception.|Stay seated ___ the nurse calls your name.|The mobile clinic visits our neighborhood ___ Thursday morning.
Servers must ___ each order for allergy warnings.|The chef asked us ___ the recipe exactly.|Let us know ___ anyone in your party needs a high chair.|Our fish supplier sends a daily price list ___ email.|The owner brought in three additional ___ for the wedding banquet.|The host explained the seating arrangements ___.|Neither the oven nor the grills ___ working yesterday.|Diners ___ order the tasting menu can watch the chef at work.|Let the bread cool ___ the crust feels firm.|Our first cooking class takes place ___ Sunday morning.
Gate agents must ___ each boarding pass separately.|An airport official asked us ___ the signs for connecting flights.|See a gate agent ___ your seat number is missing.|Passengers were notified of the gate change ___ email.|The airline assigned three additional ___ to the transfer desk.|The pilot explained the reason for the delay ___.|Neither the captain nor the flight attendants ___ on duty yesterday.|Travelers ___ have already checked in can go straight to security.|Remain behind the line ___ your boarding group is called.|The new nonstop service begins ___ Monday morning.`)
function businessQuestions(s,n){
 const v=businessSets[n][1]
 const stem=v.endsWith('e')?v.slice(0,-1):v==='scan'?'scann':v
 const grammar=[
 [`${v}/${v}s/${stem}ing/${stem}ed`,'Sau must dùng động từ nguyên mẫu.'],
 ['to follow/followed/follows/following','Ask someone to do something là yêu cầu ai làm gì.'],
 ['if/despite/during/unless','If diễn tả điều kiện để thực hiện hành động. Unless đảo nghĩa thành trừ khi.'],
 ['by/from/on/during','By email là qua thư điện tử.'],
 ['employees/employ/employed/employing','Sau three additional cần danh từ đếm được số nhiều.'],
 ['clearly/clear/clarity/clearing','Trạng từ bổ nghĩa cho động từ explained.'],
 ['were/was/is/has','Với neither…nor, chia theo danh từ số nhiều gần nhất. Yesterday yêu cầu quá khứ.'],
 ['who/whose/whom/where','Đại từ quan hệ làm chủ ngữ chỉ người dùng who.'],
 ['until/during/despite/within','Until đi với mệnh đề để nêu mốc kết thúc việc chờ.'],
 ['on/in/at/for','Dùng on trước buổi gắn với một ngày cụ thể.']]
 grammar.forEach(([o,e],j)=>{
  const p=workplacePrompts[n][j]
  const q=Q(p,o,e+' Câu hoàn chỉnh — '+p.replace('___',o.split('/')[0]))
  s.blocks[j]={...s.blocks[j],qs:[q]}
 })
}

buildForms()

function repeatSingle(){
 currentPlus.resetDraft?.()
 const box=el('answerPlus')
 currentPlus.done=false
 box.hidden=false
 el('resultPlus').replaceChildren()
 if(el('typedPlus')){
  el('typedPlus').value=''
  el('typedPlus').focus()
  if(currentPlus.errorKey?.startsWith('sentences:'))box.parentElement.querySelectorAll('.filters button').forEach(b=>b.disabled=false)
 }
}
function beginRemediation(items,backAction){
 if(!items.length)return
 partRun={qs:items,pos:0,miss:[],retry:true,backAction,placement:backAction==='placement()'}
 render('<h3>Ôn câu sai</h3><small>Lượt ôn không thay đổi điểm gốc.</small><div id="partBody">'+partQuestion()+'</div>'+link('Quay lại kết quả',backAction))
}
function repeatParts(){
 const r=partRun
 partRun={...r,qs:r.miss,pos:0,miss:[],retry:true}
 showPartStep()
}
function showPartStep(){
 const root=el('partBody')
 root.innerHTML=partQuestion()
 root.scrollIntoView({block:'start'})
}
function nextPart(){
 stopPlayback()
 const r=partRun
 if(++r.pos<r.qs.length)return showPartStep()
 const root=el('partBody')
 root.innerHTML='<h3>Đúng '+(r.qs.length-r.miss.length)+'/'+r.qs.length+' câu</h3>'+resultMarks(r.qs,r.miss)+
 (r.miss.length?btn('Làm lại câu sai ('+r.miss.length+')','repeatParts()'):'<p class="answerRight">✓ Không còn câu sai.</p>')
 const groups=new Map()
 for(const {b,q,si=r.si} of r.qs){
  if(si!==1||!b.body)continue
  if(!groups.has(b))groups.set(b,[])
  groups.get(b).push({...q,gap:b.qs.indexOf(q)+1})
 }
 for(const [b,questions] of groups)readingRecap(root,b.body,questions)
 root.scrollIntoView({block:'start'})
}
