const {randomBytes}=require('node:crypto')
const day=()=>new Date().toISOString().slice(0,10)
function init(db){
 db.exec(`CREATE TABLE IF NOT EXISTS roles(name TEXT PRIMARY KEY, role TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS rooms(code TEXT, name TEXT, PRIMARY KEY(code,name));
 CREATE TABLE IF NOT EXISTS rounds(code TEXT, name TEXT, day TEXT, score INTEGER, PRIMARY KEY(code,name,day));
 CREATE TABLE IF NOT EXISTS edits(id INTEGER PRIMARY KEY, meaning TEXT, photo INTEGER)`)
}
function dailyQuiz(date){
 // The same public pool is used by all members. Answers are evaluated on the server.
 const rows=require('./daily.json')
 let seed=Number(date.replaceAll('-',''))
 function sample(n){seed=seed*16807%2147483647;return seed%n}
 function take(arr){return arr.splice(sample(arr.length),1)[0]}
 const pool=[...rows]
 return Array.from({length:10},()=>{
  const correct=take(pool),others=rows.filter(r=>r[1]!==correct[1])
  const options=[correct[1]]
  while(options.length<4){const v=take(others)[1];if(!options.includes(v))options.splice(sample(options.length+1),0,v)}
  return {word:correct[0],options,key:options.indexOf(correct[1])}
 })
}
function role(db,name){return db.prepare('SELECT role FROM roles WHERE name=?').get(name)?.role||'student'}
function handle(db,who,input,send){
 const {name}=who,{action,code,target}=input
 if(action==='createRoom'){
  if(db.prepare('SELECT COUNT(*) AS n FROM rooms WHERE name=?').get(name).n>=25)return send(400,{error:'Đã đạt giới hạn nhóm.'})
  const code=randomBytes(6).toString('hex')
  db.prepare('INSERT INTO rooms VALUES(?,?)').run(code,name)
  return send(200,{code})
 }
 if(action==='myRooms')return send(200,{rooms:db.prepare('SELECT code FROM rooms WHERE name=?').all(name)})
 if(['joinRoom','board','submitRound'].includes(action)){
  if(typeof code!=='string'||!/^[a-f0-9]{12}$/.test(code)||!db.prepare('SELECT 1 FROM rooms WHERE code=?').get(code))return send(404,{error:'Mã nhóm không đúng.'})
  if(action==='joinRoom')db.prepare('INSERT OR IGNORE INTO rooms VALUES(?,?)').run(code,name)
  if(!db.prepare('SELECT 1 FROM rooms WHERE code=? AND name=?').get(code,name))return send(403,{})
  const date=day(),quiz=dailyQuiz(date)
  if(action==='submitRound'){
   if(input.date!==date||!Array.isArray(input.choices)||input.choices.length!==10||!input.choices.every(x=>Number.isInteger(x)&&x>=0&&x<4))return send(400,{error:'Kiểm tra đủ 10 câu và ngày thi.'})
   const score=quiz.filter((q,i)=>q.key===input.choices[i]).length
   db.prepare('INSERT OR IGNORE INTO rounds VALUES(?,?,?,?)').run(code,name,date,score)
  }
  const board=db.prepare('SELECT name,score FROM rounds WHERE code=? AND day=? ORDER BY score DESC,name').all(code,date)
  const done=board.some(r=>r.name===name)
  return send(200,{code,date,board,done,quiz:done?quiz:quiz.map(({word,options})=>({word,options}))})
 }
 if(role(db,name)!=='admin')return send(403,{error:'Cần quyền quản trị.'})
 if(action==='admin'){
  return send(200,{users:db.prepare("SELECT p.name,p.version,COALESCE(r.role,'student') AS role FROM profiles p LEFT JOIN roles r ON p.name=r.name ORDER BY p.name").all(),edits:db.prepare('SELECT * FROM edits').all()})
 }
 if(action==='setAccess'){
  if(!['student','blocked'].includes(input.role)||!db.prepare('SELECT name FROM profiles WHERE name=?').get(target)||role(db,target)==='admin')return send(400,{})
  db.prepare('INSERT OR REPLACE INTO roles VALUES(?,?)').run(target,input.role)
  return send(200,{})
 }
 if(action==='editCard'){
  const {id,meaning,photo}=input
  const valid=x=>Number.isInteger(x)&&x>=0&&x<3000
  if(!valid(id)||!valid(photo)||typeof meaning!=='string'||!meaning.trim()||meaning.length>100||/[<>&"\x00-\x1f]/.test(meaning))return send(400,{error:'Kiểm tra lại nghĩa hoặc mã ảnh.'})
  if(input.reset)db.prepare('DELETE FROM edits WHERE id=?').run(id)
  else db.prepare('INSERT OR REPLACE INTO edits VALUES(?,?,?)').run(id,meaning.trim(),photo)
  return send(200,{})
 }
 send(400,{})
}
module.exports={init,handle,role,dailyQuiz}
if(require.main===module){
 const db=new (require('node:sqlite').DatabaseSync)(process.env.LINGO_DB||require('node:path').join(__dirname,'.progress.sqlite'))
 init(db)
 const name=process.argv[2]
 if(!name||!db.prepare('SELECT name FROM profiles WHERE name=?').get(name))throw Error('Đăng ký tài khoản trước rồi chạy node community.cjs ten_tai_khoan')
 db.prepare("INSERT OR REPLACE INTO roles VALUES(?,'admin')").run(name)
 console.log('Đã cấp quyền quản trị cho',name)
 db.close()
}
