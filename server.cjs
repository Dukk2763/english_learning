const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const grading=require('./grading.cjs')
const types = {mjs:'text/javascript',txt:'text/plain; charset=utf-8',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',mp3:'audio/mpeg'}
const compressible = new Set(['js','mjs','css','json','txt','svg','webmanifest'])
const publicFile = /^\/(?:dictionary\/(?:[a-z]\.json|other\.json|ATTRIBUTION\.txt)|academic\.js|original-papers\.js|reading-sources\.js|thpt\.js|skills-bank\.js|word-groups\.json|practice-data\.js|study\.js|practice-reviews\.js|upgrade\.js|fsrs\.js|pdf(?:\.worker)?\.min\.mjs|(?:FSRS|PDF)-LICENSE\.txt|desk\.js|patterns\.js|workshop\.js|extra-forms\.js|spoken-vi\.js|offline-list\.json|plus\.js|features\.js|practice-plus\.js|lexicon\.js|sw\.js|icon-(?:192|512)\.png|icon\.svg|app\.webmanifest|pictures\.js|picture-art\.js|picture-extra\.js|basics\.js|ai\.js|learner\.js|app\.js|art\.js|bank\.js|data\.js|library\.js|exam\.(?:js|css)|audio\/[\w-]+\.mp3|photos\/[\w-]+\.jpg)$/
http.createServer((req,res)=>{
 const url=req.url.split('?')[0]
 res.setHeader('Cache-Control','no-cache')
 if(url==='/api/progress')return require('./accounts.cjs').handle(req,res)
 if(url==='/api/grade')return grading.handle(req,res)
 if(!publicFile.test(url)){
  if(url!='/index.html' && !/^\/[a-z0-9/-]*$/i.test(url))return res.writeHead(404).end()
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('<html lang="vi">','<html lang="vi"><base href="/">')
  return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
 }
 const file=path.join(__dirname,url.slice(1))
 const stat=fs.statSync(file,{throwIfNoEntry:false})
 if(!stat)return res.writeHead(404).end()
 const ext=path.extname(file).slice(1)
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
 if(!range&&compressible.has(ext)&&/\bgzip\b/i.test(req.headers['accept-encoding']||'')){
  res.writeHead(200,{'Content-Type':types[ext],'Content-Encoding':'gzip','Vary':'Accept-Encoding'})
  const stream=fs.createReadStream(file)
  const gz=zlib.createGzip()
  res.on('close',()=>{stream.destroy();gz.destroy()})
  return stream.on('error',()=>res.destroy()).pipe(gz).pipe(res)
 }
 const start=range?Number(range[1]):0,end=Math.min(range?.[2]?Number(range[2]):stat.size-1,stat.size-1)
 if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+stat.size}).end()
 res.setHeader('Content-Type',types[ext])
 res.setHeader('Content-Length',end-start+1)
 res.setHeader('Accept-Ranges','bytes')
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+stat.size)
 res.writeHead(range?206:200)
 const stream=fs.createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy())
 stream.on('error',()=>res.destroy()).pipe(res)
}).listen(Number(process.env.LINGO_PORT||4388),'127.0.0.1',function(){console.log('Lingo http://localhost:'+this.address().port)})
