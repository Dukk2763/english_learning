const assert=require('node:assert/strict')
const http=require('node:http')
process.env.LINGO_DB=':memory:'
const server=http.createServer(require('./accounts.cjs').handle)
server.listen(0,'127.0.0.1',async()=>{
 try{
  const origin='http://127.0.0.1:'+server.address().port
  const request=(action,p={},token='')=>fetch(origin,{method:'POST',headers:{origin,authorization:token,'Content-Type':'application/json'},body:JSON.stringify({action,...p})})
  const profile={name:'test_user',password:'test-only-phrase'}
  const {token}=await (await request('signup',profile)).json()
  assert.ok(token)
  assert.equal((await request('login',{...profile,password:'incorrect123'})).status,401)
  const data=JSON.stringify(['{}',null,null,null])
  assert.equal((await request('push',{version:0,data},token)).status,200)
  assert.equal((await request('push',{version:0,data},token)).status,409)
  const other=await (await request('login',profile)).json()
  assert.equal((await (await request('pull',{},other.token)).json()).data,data)
  await request('logout',{},token)
  assert.equal((await request('pull',{},token)).status,401)
  console.log('Account sync OK')
 }finally{server.close()}
})
