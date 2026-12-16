import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {startServer} from './server-fixture.cjs'

test('Trainer scheduling, permissions, consent, assignments and suspension',async t=>{
  const {origin,promote}=await startServer(t)
  const password=randomUUID()
  async function create(name){
    let cookie=''
    const email=name+'@example.test'
    const send=async(action,body={},expected=200)=>{
      const r=await fetch(origin+'/api',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify({action,...body})})
      cookie=r.headers.get('set-cookie')?.split(';')[0]??cookie
      const result=await r.json()
      assert.equal(r.status,expected,action+' '+(result.error||''))
      return result
    }
    await send('register',{name,email,password})
    send.id=(await send('state')).user.id
    send.login=expected=>send('login',{email,password},expected)
    return send
  }
  const admin=await create('Admin'), a=await create('Client'), b=await create('Second'), coach=await create('Trainer'), other=await create('Other')
  promote('Admin@example.test')
  for(const person of [coach,other]){
    const params={id:person.id,role:'trainer',suspended:false,password}
    if(person===coach)await a('manage',params,403)
    if(person===coach)await admin('manage',{...params,password:'incorrect'},400)
    await admin('manage',params)
    assert.deepEqual(await person('state'),{})
    await person.login()
  }
  const starts=Math.ceil(Date.now()/60000)*60000+86400000
  await a('slot',{starts},403)
  await coach('slot',{starts})
  await other('slot',{starts:starts+60000},409)
  const slot=(await a('state')).slots[0].id
  const booking={slot,kind:'appointment',body:'Practice'}
  await a('contact',booking)
  await b('contact',booking,409)
  const id=(await a('state')).threads[0].id
  await b('decision',{id,status:'Cancelled'},403)
  await other('decision',{id,status:'Accepted'},403)
  await coach('decision',{id,status:'Accepted'})
  await coach('decision',{id,status:'Completed'},409)
  const plan={name:'Practice',rows:[{name:'Chair squat',day:'Tue',sets:1,reps:5,kg:0,rest:90}]}
  await a('save',{kind:'session',data:{...plan,date:'2026-01-01'}})
  const assignment={client:a.id,kind:'assignment',plan,body:'Review'}
  await other('contact',assignment,403)
  await coach('contact',assignment)
  await coach('contact',{client:a.id,kind:'note',body:'Private'})
  assert.equal((await a('state')).threads.length,2)
  assert.deepEqual((await a('state')).threads[0].plan,plan)
  assert.equal((await other('state')).threads.length,0)
  assert.equal((await coach('state')).roster[0].sessions,undefined)
  await a('sharing',{share:true})
  assert.equal((await coach('state')).roster[0].sessions.length,1)
  await a('sharing',{share:false})
  assert.equal((await admin('state')).roster[0].sessions,undefined)
  await a('decision',{id,status:'Cancelled'})
  assert.equal((await b('state')).slots[0].id,slot)
  await admin('manage',{password,id:a.id,role:'member',suspended:true})
  assert.deepEqual(await a('state'),{})
  await a.login(401)
  await admin('manage',{password,id:a.id,role:'member',suspended:false})
  await a.login()
  await a('save',{kind:'chat',data:{group:'Back',question:'How does Infraspinatus work?',tokens:999,costMicros:999,route:'Arms'}})
  const answer=(await a('state')).entries[0].data
  assert.equal(answer.route,'Shoulders')
  assert.equal(answer.costMicros,0)
  assert.equal((await admin('state')).usage[0].tokens,0)
})
