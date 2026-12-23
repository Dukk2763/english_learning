const assert=require('node:assert/strict')
const {build,validate,handle}=require('./grading.cjs')
const {Readable}=require('node:stream')
const essay={kind:'writing',part:2,prompt:'Discuss transport',text:'I has a car.'}
const wav=Buffer.alloc(48044)
wav.write('RIFF');wav.write('WAVE',8);wav.writeUInt32LE(24000,24);wav.writeUInt16LE(1,22);wav.writeUInt16LE(16,34)
const speaking={kind:'speaking',part:1,prompt:'Talk about your city',audio:wav.toString('base64')}
const mock={transcript:'My city',scores:[6,7,5,5],reasons:['a','b','c','d'],strength:'ok',fixes:[{before:'I has',after:'I have',why:'agreement',practice:'repeat'}],plan:['practice']}
assert.equal(build(speaking).contents[0].parts[1].inlineData.mimeType,'audio/wav')
assert.equal(build(essay).contents[0].parts.length,1)
assert.throws(()=>build({...speaking,audio:'bad'}))
assert.throws(()=>validate('invalid',essay))
assert.throws(()=>validate('{"reason":"No sound"}',speaking),/No sound/)
assert.throws(()=>validate(JSON.stringify({...mock,scores:[99,8,7,6]}),speaking))
assert.throws(()=>validate(JSON.stringify({...mock,scores:[6]}),essay))
assert.equal(validate(JSON.stringify(mock),{...essay,text:'Nothing else'}).fixes.length,0)
assert.equal(validate(JSON.stringify(mock),essay).fixes.length,1)
const chat={kind:'conversation',part:1,prompt:'At a coffee shop',text:'Can I have tea?',history:[]}
assert.ok(build(chat).systemInstruction.parts[0].text.includes('Role play'))
assert.equal(validate(JSON.stringify({reply:'Of course.',feedback:'Good.'}),chat).reply,'Of course.')
assert.throws(()=>build({...chat,history:['a'.repeat(1600)]}))
assert.throws(()=>validate('{}',chat))
process.env.GEMINI_API_KEY='fake-local-test'
global.fetch=async(url,options)=>{
 assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent')
 assert.equal(options.headers['x-goog-api-key'],'fake-local-test')
 assert.ok(!options.body.includes('fake-local-test'))
 return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(mock)}]}}]})}
}
async function test(d,origin='http://localhost:4388'){
 const req=Readable.from([Buffer.from(JSON.stringify(d))])
 req.method='POST';req.headers={origin,host:'localhost:4388','content-type':'application/json'}
 const res={writeHead(status){this.status=status;return this},end(b){this.body=JSON.parse(b)}}
 await handle(req,res)
 return res
}
;(async()=>{
 for(const d of [essay,speaking,{...speaking,kind:'pronunciation'}])assert.equal((await test(d)).status,200)
 assert.equal((await test(essay,'https://example.com')).status,403)
 global.fetch=async()=>({ok:false,status:401})
 assert.equal((await test(essay)).status,502)
 console.log('Server grading tests passed')
})()
