import * as coachUI from '../web/coaches.js'
import * as insights from '../web/insights.js'
import * as research from '../web/research.js'
import * as meals from '../web/meals.js'
import * as studio from '../web/studio.js'
import * as libraryUI from '../web/library.js'
import * as account from '../web/account.js'
import * as ui from '../web/ui.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {generate} from '../web/planner.js'
import {seed,groups} from '../db/seed.js'
import {answer} from '../ai/demo.js'
const exercises=seed.filter(([k])=>k==='exercise').map(x=>x[1])
const profile={Mon:'on',Wed:'on',duration:'21',equipment:'Bodyweight',goal:'Consistency',experience:'Beginner',split:'Full body',avoid:'squat'}
const plan=generate(profile,exercises)
test('schedule respects equipment, exclusions and days',()=>{
 assert.equal(plan.rows.length,6)
 assert(plan.rows.every(x=>['Mon','Wed'].includes(x.day)&&!x.name.includes('squat')&&exercises.find(e=>e.name===x.name).equipment==='Bodyweight'))
 assert.throws(()=>generate({},exercises))
})
test('all five coaches answer in scope and redirect pain',()=>{
 const c=seed.map(([kind,data])=>({kind,data,published:1}))
 for(const g of groups){
 assert(answer(c,g,'options').reply.includes(exercises.find(e=>e.group===g).name))
 assert.match(answer(c,g,'pain').reply,/healthcare/)
 }
})
test('local HTTP integration',async t=>{
 const dir=mkdtempSync('./qa-'),env={...process.env,PORT:'3189',DB:dir+'/data.sqlite'}
 const server=spawn(process.execPath,['server.js'],{env})
 t.after(()=>{server.kill();rmSync(dir,{recursive:true,force:true})})
 await new Promise((ok,fail)=>{server.stdout.once('data',ok);server.once('exit',()=>fail(Error('Server failed')))})
 const origin='http://127.0.0.1:3189'
 function client(){
 let cookie=''
 return async(action,args={},status=200,site=origin)=>{
 const r=await fetch(origin+'/api',{method:'POST',headers:{cookie,origin:site,'content-type':'application/json'},body:JSON.stringify({action,...args})})
 cookie=r.headers.get('set-cookie')?.split(';')[0]??cookie
 const v=await r.json();assert.equal(r.status,status,JSON.stringify(v).slice(0,200));return v
 }}
 const a=client(),b=client(),staff=client(),password='sample-pass-1122'
 const user={name:'Alex',email:'a@test.dev',password}
 await t.test('assets, authentication, session revocation and origin check',async()=>{
 for(const f of ['/','/app.js','/atlas.js','/planner.js','/styles.css','/summit.svg','/weight.svg','/ui.js','/account.js','/preferences.js','/library.js'])assert.equal((await fetch(origin+f)).status,200)
 await a('save',{},401);await a('register',user,403,'https://invalid.example')
 await a('register',{...user,role:'admin'});assert.equal((await a('state')).user.role,'member')
 await a('logout');assert.deepEqual(await a('state'),{});await a('login',user)
 await b('register',{...user,email:'b@test.dev'});await staff('register',{...user,email:'staff@test.dev'})
 })
 await t.test('plans, logs, nutrition and owner isolation',async()=>{
 await a('save',{kind:'plan',data:plan})
 const id=(await a('state')).entries[0].id
 await b('remove',{id},404);await b('save',{kind:'plan',data:plan,id},400)
 await a('save',{kind:'plan',id,data:{...plan,name:'Changed'}})
 await a('save',{kind:'session',data:{...plan,date:'2026-01-01'}})
 await a('save',{kind:'food',data:{name:'Banana',protein:1.09,fat:0.33,carbs:22.84,kcal:89,date:'2026-01-01'}})
 await a('save',{kind:'favorite',data:{ref:1}})
 assert.equal((await b('state')).entries.length,0)
 assert.equal((await a('state')).entries.at(-1).data.name,'Changed')
 })
 await t.test('specialist routing and chat isolation',async()=>{
 for(const group of groups)await a('save',{kind:'chat',data:{group,question:'chest'}})
 const chats=(await a('state')).entries.filter(x=>x.kind==='chat')
 assert.equal(chats.length,5);assert.equal(chats.filter(x=>x.data.route==='Chest').length,4)
 assert.equal((await b('state')).entries.length,0)
 })
 await t.test('staff decisions and confidential notes',async()=>{
 await a('contact',{kind:'appointment',body:'Tuesday'})
 const {id,client}=(await a('state')).threads[0]
 await a('decision',{id,status:'Accepted'},403)
 execFileSync(process.execPath,['role.js','staff@test.dev','trainer'],{env})
 await staff('decision',{id,status:'Accepted'})
 await staff('contact',{client,kind:'note',body:'private'})
 await staff('contact',{client,kind:'reply',body:'confirmed'})
 assert.equal((await a('state')).threads.length,2)
 assert.equal((await b('state')).threads.length,0)
 assert.equal((await a('state')).threads.at(-1).status,'Accepted')
 })
 await t.test('role enforcement and draft publishing',async()=>{
 const article={kind:'article',data:{name:'Review',url:'https://example.org'}}
 await a('content',article,403);await staff('content',article,403)
 execFileSync(process.execPath,['role.js','staff@test.dev','admin'],{env})
 await staff('content',article)
 const id=(await staff('state')).catalog.at(-1).id
 assert(!(await a('state')).catalog.some(x=>x.id===id))
 await staff('content',{...article,id,published:true})
 assert((await a('state')).catalog.some(x=>x.id===id))
 await staff('content',{...article,id,remove:true})
 })
 await t.test('all screen templates render with persisted data',async()=>{
 const src=readFileSync('web/app.js','utf8').replace(/^import .*$/gm,'').split('document.addEventListener')[0]
 const render=new Function('document','days','data','ui','account','libraryUI','studio','meals','research','insights','coachUI',src+'\n S=data;return [landing,home,workouts,library,anatomy,coaches,nutrition,progress,trainer,notifications,settings,'+( '()=>S.users?admin():"member"')+'].map(f=>f())')
 for(const client of [a,staff]){
 const html=render({querySelector:()=>({})},['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],await client('state'),ui,account,libraryUI,studio,meals,research,insights,coachUI)
 assert(html.every(x=>x.length>0))
 }
 })
 await t.test('account deletion',async()=>{
 await a('close',{password:'invalid'},400);await a('close',{password});assert.deepEqual(await a('state'),{})
 assert.equal((await staff('state')).threads.length,0)
 })
})
import {route} from '../ai/provider.js'
test('live mode cannot run without provider and budget',()=>{
 const c=seed.map(([kind,data])=>({kind,data,published:1}))
 assert.equal(route(c,'Arms','anatomy',{},{}).provider,'demo')
 assert.throws(()=>route(c,'Arms','anatomy',{calls:0,spend:0},{live:true,enabledGroups:['Arms']}))
 const provider={complete:()=>{throw Error('Unexpected provider call')}}
 assert.throws(()=>route(c,'Arms','options',{calls:0,spend:90},{live:true,enabledGroups:['Arms'],maxRequests:2,maxMicros:100,reserveMicros:20},provider),/budget/)
})
