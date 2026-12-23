const version='lingo-study-v3'
const shell=['/','/offline-list.json','/app.webmanifest','/icon.svg','/exam.css',...['data','art','library','bank','ai','exam','learner','basics','picture-art','picture-extra','pictures','app','lexicon','extra-forms','practice-plus','plus'].map(x=>'/'+x+'.js')]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell))))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(u.origin!==location.origin||r.method!=='GET'||u.pathname.startsWith('/api/'))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  const key=r.mode==='navigate'?'/':u.pathname
  if(r.mode==='navigate'){
   const page=await c.match('/')
   if(page)return page
   return fetch(r)
  }
  if(shell.includes(key)){
   const cached=await c.match(key)
   if(cached&&!self.navigator.onLine)return cached
   try{
    const res=await fetch(r)
    if(!res.ok)return cached||res
    await c.put(key,res.clone())
    return res
   }catch{return cached||Response.error()}
  }
  const hit=await c.match(key)
  if(!hit)return fetch(r)
  const range=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range')||'')
  if(!range)return hit
  const buf=await hit.arrayBuffer(),start=+range[1],end=Math.min(buf.byteLength-1,range[2]?+range[2]:Infinity)
  if(start>end)return new Response(null,{status:416})
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':end-start+1,'Accept-Ranges':'bytes'}})
 })())
})
self.addEventListener('message',e=>{
 if(e.data!=='pack')return
 const send=(label,done=false)=>e.ports[0].postMessage({label,done})
 e.waitUntil((async()=>{
  const c=await caches.open(version),urls=await (await c.match('/offline-list.json')).json()
  for(let i=0;i<urls.length;i+=20){
   const batch=urls.slice(i,i+20)
   await Promise.all(batch.map(async url=>{if(!await c.match(url))await c.add(url)}))
   send('Đã tải '+Math.min(i+20,urls.length)+' / '+urls.length)
  }
  for(const key of shell){
   if(!(await c.match(key)))await c.add(key)
  }
  send('Đã lưu đầy đủ để học ngoại tuyến.',true)
 })().catch(()=>send('Tải chưa xong. Kiểm tra bộ nhớ và mạng rồi bấm tải lại.',true)))
})
