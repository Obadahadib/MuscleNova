import {catalog,editLibrary} from './db/catalog.js'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {one,all,run,decode,token,digest,password,match} from './db/store.js'
import {route} from './ai/provider.js'
import {changePassword,recoverPassword,sessionInfo,validPassword} from './db/accounts.js'
import {updateProfile} from './web/preferences.js'
import {groups} from './db/seed.js'
const port=Number(process.env.PORT||3000)
const files=['index.html','styles.css','app.js','planner.js','atlas.js','summit.svg','ui.js','weight.svg','preferences.js','account.js','library.js']
const limits=new Map()
function check(ok,message='Invalid request',status=400){if(!ok)throw Object.assign(Error(message),{status})}
const str=(v,n=500)=>typeof v==='string'&&v.trim().length&&v.length<=n

const history=id=>all('SELECT * FROM entries WHERE owner=? ORDER BY id DESC',id).map(decode)
const getUser=hash=>one('SELECT id,email,name,role,profile,expires FROM users JOIN sessions ON users.id=sessions.user WHERE hash=? AND expires>?',hash,Date.now())
function api(b,hash,res){
 const {action:a,kind:k,id,data:d}=b, now=Date.now()
 const cookie=(s,age)=>res.setHeader('Set-Cookie','nova='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age)
 if(a==='recover'){
   check(validPassword(b.password),'Use a password of 12–128 characters.')
   check(recoverPassword(String(b.email).trim().toLowerCase(),b.code,b.password),'Invalid or expired recovery code. Request a new code from the local operator.')
   return {}
 }
 if(a==='login'||a==='register'){
 const email=String(b.email).trim().toLowerCase()
 check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&email.length<255&&validPassword(b.password),'Enter a valid email and a password of 12–128 characters.')
 let u=one('SELECT * FROM users WHERE email=?',email)
 if(a==='register'){
 check(!u&&str(b.name,60),'Check your name or try signing in.')
 run('INSERT INTO users(email,name,password,created) VALUES(?,?,?,?)',email,b.name.trim(),password(b.password),now)
 u=one('SELECT * FROM users WHERE email=?',email)
 }else check(u&&match(b.password,u.password),'Invalid credentials',401)
 const s=token()
 run('DELETE FROM sessions WHERE hash=? OR expires<=?',hash,now)
 check(run('INSERT INTO sessions SELECT ?,id,? FROM users WHERE id=? AND password=?',
   digest(s),now+86400000,u.id,u.password).changes,'Please sign in again.',401)
 cookie(s,86400)
 return {}
 }
 const u=getUser(hash), admin=u?.role==='admin', staff=u&&u.role!=='member'
 if(a==='state'&&!u)return {}
 if(a==='session'&&(!u||('expectedUser' in b&&b.expectedUser!==u.id)))return {count:0}
 check(u,'Please sign in',401)
 const uid=u.id
 // A different tab can replace the cookie while an old form is still open.
 if('expectedUser' in b)check(b.expectedUser===uid,'Account changed. Please reload.',401)
 const expires=u.expires
 delete u.expires
 if(a==='session')return sessionInfo(uid,expires)
 if(a==='logoutOthers'){
   run('DELETE FROM sessions WHERE user=? AND hash<>?',uid,hash)
   return {}
 }
 if(a==='changePassword'){
   check(validPassword(b.password)&&b.password!==b.current,'Choose a different password of 12–128 characters.')
   check(changePassword(uid,b.current,b.password),'Incorrect current password.')
   cookie('',0)
   return {}
 }
 if(a==='state'){
 const threads=staff?all('SELECT coaching.*,users.name FROM coaching JOIN users ON users.id=client ORDER BY coaching.id DESC'):all("SELECT * FROM coaching WHERE client=? AND kind!='note' ORDER BY id DESC",uid)
 return {session:sessionInfo(uid,expires),user:{...u,profile:JSON.parse(u.profile)},catalog:catalog().filter(c=>admin||c.published).map(c=>{
 if(c.kind==='coach'&&!admin)delete c.data.prompt
 return c}),entries:history(uid),threads,users:admin?all('SELECT id,name,email,role,created FROM users'):[],usage:admin?all("SELECT json_extract(data,'$.group') AS coach,count(*) AS total FROM entries WHERE kind='chat' GROUP BY coach"):[]}
 }
 if(a==='logout'||a==='close'){
 if(a==='close'){
 check(match(String(b.password),one('SELECT password FROM users WHERE id=?',uid).password),'Incorrect password')
 run('DELETE FROM users WHERE id=?',uid)
 }
 run('DELETE FROM sessions WHERE hash=?',hash);cookie('',0);return {}
 }
 if(a==='profile'){
 const profile=updateProfile(u,d)
 check(profile,'Check your name, training days and preferences.')
 run('UPDATE users SET name=?,profile=? WHERE id=?',profile.name,JSON.stringify(profile),uid)
 }else if(a==='remove'){
 check(run('DELETE FROM entries WHERE id=? AND owner=?',id,uid).changes,'Record unavailable',404)
 }else if(a==='save'){
 check(['plan','session','food','meal','favorite','chat','measurement','custom','recent','read'].includes(k))
 check(d&&typeof d==='object'&&!Array.isArray(d))
 if(k==='recent'||k==='favorite'){
   check(Number.isSafeInteger(d.ref)&&one('SELECT 1 FROM catalog WHERE id=? AND published=1',d.ref),'Unavailable item')
   const duplicate=one("SELECT id FROM entries WHERE owner=? AND kind=? AND json_extract(data,'$.ref')=?",uid,k,d.ref)
   if(duplicate && k==='favorite')return {}
   if(duplicate)run("DELETE FROM entries WHERE owner=? AND kind=? AND json_extract(data,'$.ref')=?",uid,k,d.ref)
 }
 if(k==='plan'||k==='session'){
 check(str(d.name)&&Array.isArray(d.rows)&&d.rows.length>0&&d.rows.length<=80&&d.rows.every(r=>str(r.name)&&str(r.day)&&['sets','reps','rest','kg'].every(f=>Number.isFinite(+r[f])&&+r[f]>=0&&+r[f]<=1000)&&r.sets>0&&r.reps>0),'Check exercises, sets and repetitions.')
 }
 if(k==='food'||k==='custom')check(str(d.name)&&['protein','fat','kcal','carbs'].every(f=>Number.isFinite(+d[f])&&+d[f]>=0&&+d[f]<10000),'Check food values.')
 if(k==='chat'){
 check(str(d.question,700)&&groups.includes(d.group))
 Object.assign(d,route(catalog(),d.group,d.question,{calls:0,spend:0},{live:false}))
 }
 if(id){
 check(k==='plan'&&run("UPDATE entries SET data=? WHERE owner=? AND kind='plan' AND id=?",JSON.stringify(d),uid,id).changes)
 }else run('INSERT INTO entries(owner,kind,data,created) VALUES(?,?,?,?)',uid,k,JSON.stringify(d),now)
 }else if(a==='contact'){
 check(str(b.body,2500))
 const client=staff?b.client:uid
 check(staff?['reply','note','assignment'].includes(k):['message','appointment','consultation','plan request'].includes(k),'Access denied',403)
 check(one('SELECT id FROM users WHERE id=?',client)&&(!staff||one('SELECT id FROM coaching WHERE client=?',client)))
 run('INSERT INTO coaching(client,staff,kind,body,created) VALUES(?,?,?,?,?)',client,staff?uid:null,k,b.body,now)
 }else if(a==='decision'){
 check(staff,'Access denied',403)
 check(['Accepted','Declined','Completed'].includes(b.status))
 check(run("UPDATE coaching SET status=? WHERE id=? AND kind='appointment'",b.status,id).changes)
 }else if(a==='content'){
 check(admin,'Access denied',403)
 check(['article','coach','exercise','muscle','food','recipe','trainer'].includes(k))
 if(k==='exercise'||k==='muscle')return editLibrary(b)
 if(b.remove){check(!['coach','trainer'].includes(k));run('DELETE FROM catalog WHERE kind=? AND id=?',k,id)}
 else{
 check(str(d.name)&&Object.values(d).every(v=>typeof v==='string'||typeof v==='number'))
 if(k==='coach')check(groups.includes(d.group))
 if(k==='coach')check(str(d.keywords)&&catalog().some(c=>c.id===id&&c.kind===k&&c.data.group===d.group))
 if(k==='article')check(/^https:\/\//.test(d.url),'Use an HTTPS source.')
 if(id)check(run('UPDATE catalog SET data=?,published=? WHERE kind=? AND id=?',JSON.stringify(d),+!!b.published,k,id).changes)
 else{check(!['coach','trainer'].includes(k));run('INSERT INTO catalog(kind,data,published) VALUES(?,?,?)',k,JSON.stringify(d),+!!b.published)}
 }
 }else check(false,'Unknown action')
 return {}
}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 try{
 const host=req.headers.host
 check(['localhost:'+port,'127.0.0.1:'+port].includes(host),'Local connections only',403)
 if(req.method==='GET'){
 const file=req.url==='/'?'index.html':req.url.slice(1)
 check(files.includes(file),'Missing file',404)
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','svg':'image/svg+xml'})[file.split('.').pop()]+'; charset=utf-8')
 return res.end(readFileSync('web/'+file))
 }
 check(req.method==='POST'&&req.url==='/api'&&req.headers.origin==='http://'+host&&req.headers['content-type']==='application/json','Invalid origin or content type',403)
 let raw=''
 req.setEncoding('utf8')
 for await(const part of req){raw+=part;check(raw.length<64000,'Request too large',413)}
 let b
 try{b=JSON.parse(raw)}catch{check(false)}
 check(b&&typeof b.action==='string')
 if(['register','login','close','recover','changePassword'].includes(b.action)){
 const key=req.socket.remoteAddress, hits=(limits.get(key)||[]).filter(t=>t>Date.now()-60000)
 check(hits.length<15,'Try again in one minute',429);limits.set(key,[...hits,Date.now()])
 }
 const h=digest(req.headers.cookie?.match(/(?:^|; )nova=([a-f0-9]{64})/)?.[1]||'')
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify(api(b,h,res)))
 }catch(e){res.statusCode=e.status||400;res.end(JSON.stringify({error:e.status?e.message:'Unable to process request'}))}
}).listen(port,'127.0.0.1',()=>console.log('MuscleNova http://127.0.0.1:'+port))
