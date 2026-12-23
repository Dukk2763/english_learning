const community=require('./community.cjs')
const {DatabaseSync}=require('node:sqlite')
const {randomBytes,scrypt,timingSafeEqual}=require('node:crypto')
const {promisify}=require('node:util')
const derive=promisify(scrypt)
const sessions=new Map(),attempts=new Map()
let db
function database(){
 if(db)return db
 db=new DatabaseSync(process.env.LINGO_DB||require('node:path').join(__dirname,'.progress.sqlite'))
 db.exec('CREATE TABLE IF NOT EXISTS profiles(name TEXT PRIMARY KEY, salt TEXT, hash BLOB, data TEXT, version INTEGER DEFAULT 0)')
 community.init(db)
 return db
}
exports.handle=async(req,res)=>{
 const send=(code,x)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(x))}
 try{
  if(req.method!=='POST'||!['http://'+req.headers.host,'https://'+req.headers.host].includes(req.headers.origin)||req.headers['content-type']!=='application/json')return send(403,{})
  let raw=''
  req.setEncoding('utf8')
  for await(const chunk of req){raw+=chunk;if(raw.length>1500000)return send(413,{})}
  const input=JSON.parse(raw)
  const {action,name,password,data,version}=input
  if(action==='materials')return send(200,{edits:database().prepare('SELECT * FROM edits').all()})
  const token=req.headers.authorization
  const now=Date.now()
  for(const [key,s] of sessions)if(s.until<now)sessions.delete(key)
  if(action==='signup'||action==='login'){
   const ip=req.socket.remoteAddress
   const recent=(attempts.get(ip)||[]).filter(t=>now-t<60000)
   if(recent.length>=12)return send(429,{})
   attempts.set(ip,[...recent,now])
   if(typeof name!=='string'||!/^[a-z0-9_-]{3,32}$/.test(name)||typeof password!=='string'||password.length<10||password.length>128)return send(400,{})
   const user=database().prepare('SELECT salt,hash,version FROM profiles WHERE name=?').get(name)
   const salt=user?.salt||randomBytes(16).toString('hex')
   const hash=await derive(password,salt,64,{N:32768,maxmem:67108864})
   if(action==='signup'){
    if(!db.prepare('INSERT OR IGNORE INTO profiles(name,salt,hash) VALUES(?,?,?)').run(name,salt,hash).changes)return send(409,{})
   }else if(!user||!timingSafeEqual(hash,user.hash))return send(401,{})
   const role=community.role(db,name)
   if(role==='blocked')return send(403,{error:'Tài khoản bị khóa.'})
   const id=randomBytes(32).toString('hex')
   sessions.set(id,{name,until:now+3600000})
   return send(200,{token:id,role,version:user?.version||0})
  }
  const who=sessions.get(token)
  if(!who||community.role(db,who.name)==='blocked'){sessions.delete(token);return send(401,{})}
  if(action==='logout'){sessions.delete(token);return send(200,{})}
  if(action==='pull')return send(200,database().prepare('SELECT data,version FROM profiles WHERE name=?').get(who.name))
  if(action==='push'&&typeof data==='string'){
   JSON.parse(data)
   if(!database().prepare('UPDATE profiles SET data=?,version=version+1 WHERE name=? AND version=?').run(data,who.name,version).changes)return send(409,{})
   return send(200,{version:version+1})
  }
  return community.handle(db,who,input,send)
 }catch{send(400,{})}
}
