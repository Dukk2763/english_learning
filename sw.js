const basePath=new URL(self.registration.scope).pathname.slice(0,-1)
const version='lingo-shell-v126'+basePath
const media='lingo-study-v3'+basePath
const revisedExamples=new Set([21, 23, 25, 27, 29, 32, 36, 38, 131, 133, 139, 141, 145, 150, 154, 163, 169, 172, 178, 181, 187, 211, 213, 215, 217, 219, 250, 254, 272, 278, 281, 287, 310, 312, 314, 316, 318, 330, 332, 334, 336, 338, 480, 482, 484, 486, 488, 491, 493, 495, 497, 499, 563, 569, 590, 596, 605, 609, 614, 618, 623, 627, 763, 769, 890, 896, 2504, 2509, 2513, 2518, 2522, 2527, 2540, 2545, 2554, 2559, 2563, 2568, 2572, 2577, 2581, 2586, 2590, 2595])
const refreshed=new Set([...[16, 39, 43, 66, 79, 88, 94, 115, 148, 165, 167, 182, 215, 228, 250, 252, 265, 274, 303, 307, 314, 325, 326, 342, 349, 370, 376, 386, 508, 518, 567, 607, 621, 693, 713, 915, 916, 964, 1011, 1102, 1253, 1331, 1332, 1334, 1342, 1351, 1374, 1398, 1413, 1557, 1598, 1612, 1644, 1719, 1721, 1728, 1754, 1773, 1775, 1805, 1839, 1979, 1987, 2117, 2138, 2174, 2184, 2201, 2256, 2347, 2357, 2396, 2406, 2414, 2495, 2546, 2547, 2604, 2674, 2680, 2833, 2970].map(i=>'/audio/pic-'+i+'-example.mp3'),...[43, 66, 79, 94, 115, 165, 182, 215, 252, 265, 274, 303, 307, 314, 370, 376, 508, 518, 567, 621, 693, 713, 964, 1253, 1331, 1334, 1342, 1398, 1612, 1644, 1719, 1775, 1839, 2406, 2495].map(i=>'/photos/'+(10000+i)+'.jpg')])
const mediaKey=path=>refreshed.has(path)?path+'?revision=5':revisedExamples.has(Number(/^\/audio\/pic-(\d+)-example\.mp3$/.exec(path)?.[1]))?path+'?revision=4':path.includes('set-')?path+'?revision=3':/^\/audio\/pic-24[0-5]\d-example\.mp3$/.test(path)?path+'?revision=2':path
const shell=['/','/offline-list.json','/app.webmanifest','/icon.svg','/icon-192.png','/icon-512.png','/exam.css','/word-groups.json',...['academic','skills-bank','data','art','library','bank','ai','original-papers','reading-sources','thpt','exam','learner','basics','picture-art','picture-extra','pictures','app','lexicon','extra-forms','spoken-vi','practice-plus','workshop','patterns','desk','practice-data','study','fsrs','practice-reviews','upgrade','plus','features'].map(x=>'/'+x+'.js')]
const lazyPrecache=new Set(['/reading-sources.js','/spoken-vi.js','/lexicon.js','/picture-extra.js','/extra-forms.js','/patterns.js','/practice-reviews.js','/practice-data.js'])
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(async c=>{
 const request=path=>new Request(basePath+path,{cache:'reload'})
 await c.addAll(shell.filter(path=>!lazyPrecache.has(path)).map(request))
 // Warm heavy secondary data bundles without blocking SW activation on slow networks.
 Promise.allSettled([...lazyPrecache].map(path=>c.add(request(path)))).catch(()=>{})
}).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^lingo-shell-v[0-9]+(.*)$/.exec(k)?.[1]===basePath&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(!u.pathname.startsWith(basePath+'/')||u.origin!==location.origin||r.method!=='GET'||u.pathname.startsWith(basePath+'/api/'))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  const key=r.mode==='navigate'?'/':u.pathname.slice(basePath.length)
  if(r.mode==='navigate'){
   const page=await c.match(basePath+'/')
   if(page)return page
   return fetch(r)
  }
  if(shell.includes(key)){
   const cached=await c.match(basePath+key)
   if(cached)return cached
   try{
    const res=await fetch(r)
    if(!res.ok)return cached||res
    await c.put(basePath+key,res.clone())
    return res
   }catch{return cached||Response.error()}
  }
  const hit=await (await caches.open(media)).match(basePath+mediaKey(key))
  if(!hit)return fetch(r)
  const range=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range')||'')
  if(!range)return hit
  const buf=await hit.arrayBuffer(),start=+range[1],end=Math.min(buf.byteLength-1,range[2]?+range[2]:Infinity)
  if(start>end)return new Response(null,{status:416})
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':end-start+1,'Accept-Ranges':'bytes'}})
 })())
})
self.addEventListener('message',e=>{
 if(e.data?.kind==='course'){
  const port=e.ports[0]
  if(!port)return
  let stop=false
  port.onmessage=({data})=>{if(data==='stop')stop=true}
  const send=(label,done=false)=>port.postMessage({label,done})
  e.waitUntil((async()=>{
   const urls=[...new Set(e.data.urls)]
   if(!urls.length||urls.length>4000||urls.some(p=>!/^\/(audio\/pic-\d+-(en|example)\.mp3|photos\/[\w-]+\.(jpg|webp|png))$/.test(p)))throw Error()
   const pack=await caches.open(media)
   let failed=0
   for(let n=0;n<urls.length;n+=6){
    if(stop)return send('Đã dừng. Chọn lại khóa để tiếp tục từ các tệp đã lưu.',true)
    const results=await Promise.allSettled(urls.slice(n,n+6).map(async path=>{
     const key=basePath+mediaKey(path)
     if(!await pack.match(key))await pack.add(key)
    }))
    failed+=results.filter(r=>r.status==='rejected').length
    if(failed>=6)throw Error()
    send('Đã lưu '+(Math.min(n+6,urls.length)-failed)+' / '+urls.length+' tệp')
   }
   send(failed?'Còn '+failed+' tệp chưa tải. Chọn lại khóa để thử lại.':'Đã lưu '+urls.length+' tệp hình và âm thanh của khóa.',true)
  })().catch(()=>send('Gói chưa hoàn tất. Kiểm tra mạng và dung lượng rồi chọn lại khóa.',true)))
  return
 }
 if(e.data!=='pack')return
 const send=(label,done=false)=>e.ports[0].postMessage({label,done})
 e.waitUntil((async()=>{
  const c=await caches.open(version),pack=await caches.open(media),urls=await (await c.match(basePath+'/offline-list.json')).json()
  for(let i=0;i<urls.length;i+=20){
   const batch=urls.slice(i,i+20)
   await Promise.all(batch.map(async url=>{const key=basePath+mediaKey(url);if(!await pack.match(key))await pack.add(key)}))
   send('Đã tải '+Math.min(i+20,urls.length)+' / '+urls.length)
  }
  for(const key of shell){
   if(!(await c.match(basePath+key)))await c.add(basePath+key)
  }
  await c.put(basePath+'/pack-ready',new Response(String(urls.length)))
  send('Đã lưu đầy đủ để học ngoại tuyến.',true)
 })().catch(()=>send('Tải chưa xong. Kiểm tra bộ nhớ và mạng rồi bấm tải lại.',true)))
})
