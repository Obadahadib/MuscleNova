import {variations} from '../web/variations.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { startServer } from './server-fixture.cjs'

test('Upgrade preserves edited exercises, favorites, drafts and deleted original rows', t=>{
  const dir=mkdtempSync(join(tmpdir(),'nova-catalog-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const env={...process.env,DB:join(dir,'upgrade.sqlite')}
  const db=new DatabaseSync(env.DB)
  db.exec(readFileSync('db/001.sql','utf8')+readFileSync('db/002.sql','utf8')+'PRAGMA user_version=2')
  db.exec("INSERT INTO users(email,name,password,created) VALUES('test@example.test','A','unused',1)")
  const add=db.prepare('INSERT INTO catalog(kind,data,published) VALUES(?,?,?)')
  add.run('muscle',JSON.stringify({name:'Brachioradialis',group:'Arms',detail:'Edited'}),1)
  add.run('exercise',JSON.stringify({name:'Hammer curl',group:'Arms',muscle:'Brachioradialis',detail:'Custom'}),1)
  add.run('exercise',JSON.stringify({name:'Front raise',group:'Shoulders',muscle:'Old label'}),0)
  db.prepare("INSERT INTO entries(owner,kind,data,created) VALUES(1,'favorite',?,1)").run('{"ref":2}')
  db.close()
  for(let n=0;n<2;n++)execFileSync(process.execPath,['db/store.js'],{env})
  const after=new DatabaseSync(env.DB)
  t.after(()=>after.close())
  const rows=after.prepare('SELECT * FROM catalog').all()
  assert.equal(JSON.parse(rows[0].data).detail,'Edited')
  assert.equal(JSON.parse(rows[1].data).detail,'Custom')
  assert.equal(rows[2].published,0)
  assert.equal(rows.filter(x=>JSON.parse(x.data).name==='Front raise').length,1)
  assert.ok(!rows.some(x=>JSON.parse(x.data).name==='Chair squat'))
  assert.equal(after.prepare('SELECT muscle FROM exercise_targets WHERE exercise=2').get().muscle,1)
  assert.equal(JSON.parse(after.prepare('SELECT data FROM entries').get().data).ref,2)
  assert.deepEqual(after.prepare('PRAGMA foreign_key_check').all(),[])
})

test('All starter links resolve and admin changes respect member access and stable IDs', async t=>{
  const {origin,promote}=await startServer(t)
  async function client(email) {
    let cookie=''
    async function post(action,params={},expected=200) {
      const response=await fetch(origin+'/api',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},
        body:JSON.stringify({action,...params})})
      assert.equal(response.status,expected,action)
      cookie=response.headers.get('set-cookie')?.split(';')[0]??cookie
      return response.json()
    }
    await post('register',{email,password:randomUUID(),name:'Test'})
    return post
  }
  const member=await client('member@example.test'), admin=await client('staff@example.test')
  promote('staff@example.test')
  const rows=(await member('state')).catalog
  const muscles=rows.filter(x=>x.kind==='muscle')
  const exercises=rows.filter(x=>x.kind==='exercise')
  assert.deepEqual([...new Set(muscles.map(x=>x.data.group))],['Arms','Shoulders','Chest','Back','Legs'])
  assert.equal(muscles.length,49)
  assert.equal(exercises.length,60)
  const linked=new Set()
  for(const {data} of exercises) {
    const {primary,secondary,related}=data.targets
    assert.ok(data.pattern && data.goal && data.mistake && data.detail)
    assert.ok(variations(data).every(Boolean),data.name)
    assert.equal(muscles.find(m=>m.id===primary).data.group,data.group)
    for(const id of [primary,...secondary,...related]){
      assert.ok(muscles.some(m=>m.id===id))
      linked.add(id)
    }
  }
  assert.ok(muscles.every(m=>linked.has(m.id)&&m.data.origin&&m.data.insertion&&m.data.movement))
  const curl=exercises.find(x=>x.data.name==='Hammer curl')
  const muscle=muscles.find(x=>x.id===curl.data.targets.primary)
  const update={kind:'muscle',id:muscle.id,data:{...muscle.data,name:'Renamed muscle'},published:true}
  await member('content',update,403)
  await admin('content',{...update,remove:true},400)
  await admin('content',{...update,published:false},400)
  await admin('content',update)
  assert.equal((await member('state')).catalog.find(x=>x.id===curl.id).data.muscle,'Renamed muscle')
  const create={kind:'exercise',data:{...curl.data,name:'Test curl'},targets:curl.data.targets,published:false}
  const {id}=await admin('content',create)
  assert.ok(!(await member('state')).catalog.some(x=>x.id===id))
  await admin('content',{...create,id,published:true,targets:{...create.targets,secondary:[muscle.id]}},400)
  await admin('content',{...create,id,published:true,targets:{...create.targets,primary:curl.id}},400)
  await admin('content',{...create,id,published:true})
  assert.ok((await member('state')).catalog.some(x=>x.id===id))
  await admin('content',{kind:'exercise',id,remove:true})
  assert.ok(!(await member('state')).catalog.some(x=>x.id===id))
})

test('Search distinguishes equipment, supporting targets, related anatomy and personal collections', async ()=>{
  const {filterExercises}=await import('../web/library.js')
  const muscles=[{id:1,name:'Primary'},{id:2,name:'Helper'},{id:3,name:'Neighbor'}]
  const list=['Dumbbells','Machine','Bodyweight','Band'].map((equipment,index)=>({
    id:index+4, name:'Test press', equipment, muscle:'Primary',group:'Chest',
    targets:{primary:1,secondary:index===1?[2]:[],related:index===0?[2,3]:[]}
  }))
  const ids=filters=>filterExercises(list,muscles,filters,new Set([5]),[4,5]).map(x=>x.id)
  assert.deepEqual(ids({mode:'Free weights'}),[4])
  assert.deepEqual(ids({mode:'Bodyweight'}),[6])
  assert.deepEqual(ids({mode:'Resistance band'}),[7])
  assert.deepEqual(ids({muscle:'Helper'}),[5,4])
  assert.deepEqual(ids({muscle:'Helper',saved:'Recent'}),[4,5])
  assert.deepEqual(ids({q:'  HELPER   press ',saved:'Saved'}),[5])
  assert.deepEqual(ids({muscle:'Neighbor',mode:'Machine'}),[])
  assert.deepEqual(ids({q:'unrelated'}),[])
})

test('Version 3 upgrade preserves local content and private coaching history across restarts',t=>{
  const dir=mkdtempSync(join(tmpdir(),'nova-v3-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const env={...process.env,DB:join(dir,'copy.sqlite')}
  const db=new DatabaseSync(env.DB)
  for(const n of [1,2,3])db.exec(readFileSync('db/00'+n+'.sql','utf8'))
  db.exec(`PRAGMA user_version=3;
    INSERT INTO users(email,name,password,created) VALUES('sample@example.test','Example','unused',1);
    INSERT INTO coaching(client,kind,body,created) VALUES(1,'note','Fictional note',2);
    INSERT INTO catalog(kind,data,published) VALUES('recipe','{"name":"Berry porridge","detail":"My draft"}',0);
    INSERT INTO entries(owner,kind,data,created) VALUES(1,'meal','{"name":"Local meal","date":"2026-01-05"}',3);`)
  db.close()
  for(let i=0;i<2;i++)execFileSync(process.execPath,['db/store.js'],{env})
  const result=new DatabaseSync(env.DB)
  t.after(()=>result.close())
  assert.equal(result.prepare('PRAGMA user_version').get().user_version,4)
  assert.equal(result.prepare('SELECT client FROM clients').get().client,1)
  assert.equal(result.prepare('SELECT sharing FROM clients').get().sharing,0)
  assert.equal(result.prepare("SELECT body FROM coaching WHERE kind='note'").get().body,'Fictional note')
  assert.equal(JSON.parse(result.prepare('SELECT data FROM catalog WHERE published=0').get().data).detail,'My draft')
  assert.equal(result.prepare("SELECT count(*) AS n FROM catalog WHERE json_extract(data,'$.name')='Berry porridge'").get().n,1)
  assert.equal(JSON.parse(result.prepare('SELECT data FROM entries').get().data).name,'Local meal')
  assert.deepEqual(result.prepare('PRAGMA foreign_key_check').all(),[])
})
