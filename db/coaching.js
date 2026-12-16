import {all,one,run,transaction,match,decode} from './store.js'

function requireThat(ok,message='Access denied',status=403){
  if(!ok)throw Object.assign(Error(message),{status})
}
export function notify(owner,body){
  run('INSERT INTO notices(owner,body,created) VALUES(?,?,?)',owner,body,Date.now())
}
const halfHour=1800000
const staffFor=(user,client)=>user.role==='admin'||(user.role==='trainer'&&client&&(!client.trainer||client.trainer===user.id))
const account=id=>one('SELECT id,name,role,suspended FROM users WHERE id=?',id)
const relationship=id=>one('SELECT * FROM clients WHERE client=?',id)
const publicSlot='SELECT a.id,a.starts,a.staff,u.name FROM availability a JOIN users u ON a.staff=u.id'
export function workspace(user){
  const admin=user.role==='admin',staff=admin||user.role==='trainer'
  const own=relationship(user.id)
  const roster=staff?all('SELECT c.*,u.name FROM clients c JOIN users u ON u.id=c.client WHERE u.role=?','member')
    .filter(c=>staffFor(user,c)).map(c=>{
      if(!c.sharing)return c
      const {goal,experience,priority}=JSON.parse(one('SELECT profile FROM users WHERE id=?',c.client).profile)
      const sessions=all("SELECT data FROM entries WHERE kind='session' AND owner=? ORDER BY created DESC LIMIT 10",c.client)
        .map(decode).map(({data})=>({date:data.date,rows:data.rows.map(({name,sets,reps,kg})=>({name,sets,reps,kg}))}))
      return {...c,goal,experience,priority,sessions}
    }):[]
  const visible=new Set(roster.map(c=>c.client))
  const threads=(staff?all('SELECT c.*,u.name FROM coaching c JOIN users u ON u.id=c.client ORDER BY c.id DESC')
    .filter(t=>visible.has(t.client)):all("SELECT * FROM coaching WHERE client=? AND kind!='note' ORDER BY id DESC",user.id))
    .map(t=>({...t,plan:t.plan?JSON.parse(t.plan):null}))
  const slots=all(publicSlot+" WHERE a.starts>? AND a.booking IS NULL AND u.suspended=0 AND u.role!='member' ORDER BY starts",Date.now())
    .filter(s=>staff?admin||s.staff===user.id:!own?.trainer||s.staff===own.trainer)
  const notices=all('SELECT * FROM notices WHERE owner=? OR owner IS NULL ORDER BY id DESC LIMIT 50',user.id)
  return {threads,slots,roster,notices,sharing:!!own?.sharing,assigned:own?.trainer?account(own.trainer)?.name:''}
}
export function manageAccount(user,b){
  requireThat(user.role==='admin'&&user.id!==b.id&&account(b.id))
  requireThat(typeof b.password==='string' && b.password.length<=128 &&
    match(b.password,one('SELECT password FROM users WHERE id=?',user.id).password),'Confirm your administrator password.',400)
  requireThat(['trainer','admin','member'].includes(b.role)&&typeof b.suspended==='boolean')
  return transaction(()=>{
    const target=account(b.id)
    if(target.role!==b.role||b.suspended){
      requireThat(!one('SELECT 1 FROM clients WHERE trainer=?',b.id),'Reassign linked clients first.',409)
      requireThat(!one('SELECT 1 FROM availability WHERE staff=? AND starts>?',b.id,Date.now()),'Resolve future availability first.',409)
      requireThat(target.role!=='member'||b.role==='member'||!relationship(b.id),'Keep client and staff accounts separate.',409)
    }
    run('UPDATE users SET role=?,suspended=? WHERE id=?',b.role,+b.suspended,b.id)
    run('DELETE FROM sessions WHERE user=?',b.id)
    notify(b.id,'An administrator updated your account. Role · '+b.role)
    return {}
  })
}
export function coaching(user,b,validPlan){
  return transaction(()=>{
    const {action,kind,body,id,status}=b,now=Date.now(),staff=user.role!=='member'
    function ensure(client){
      requireThat(account(client)?.role==='member')
      run('INSERT OR IGNORE INTO clients(client) VALUES(?)',client)
      return relationship(client)
    }
    if(action==='slot'){
      requireThat(staff)
      if(id){
        requireThat(run('DELETE FROM availability WHERE id=? AND booking IS NULL AND (staff=? OR ?)',id,user.id,+(user.role==='admin')).changes,'Slot no longer available.',409)
      }else{
        requireThat(Number.isSafeInteger(b.starts)&&b.starts>now&&b.starts<now+366*86400000&&b.starts%60000===0,'Choose a future time within one year.',400)
        requireThat(!one('SELECT 1 FROM availability WHERE abs(starts-?)<?',b.starts,halfHour),'Choose a free 30-minute period.',409)
        run('INSERT INTO availability(staff,starts) VALUES(?,?)',user.id,b.starts)
      }
    }else if(action==='sharing'){
      requireThat(!staff&&typeof b.share==='boolean')
      ensure(user.id)
      run('UPDATE clients SET sharing=? WHERE client=?',+b.share,user.id)
    }else if(action==='client'){
      requireThat(staffFor(user,relationship(id))&&relationship(id))
      requireThat(['New','Active','Paused','Closed'].includes(b.stage),'Choose a client status.',400)
      const next=b.trainer||null
      if(next!==relationship(id).trainer){
        requireThat(user.role==='admin')
        requireThat(!next||(['admin','trainer'].includes(account(next)?.role)&&!account(next).suspended))
        requireThat(!one('SELECT 1 FROM availability a JOIN coaching c ON c.id=a.booking WHERE c.client=? AND a.starts>? AND a.staff IS NOT ?',id,now,next),'Resolve existing appointments first.',409)
      }
      run('UPDATE clients SET stage=?,trainer=? WHERE client=?',b.stage,next,id)
      notify(id,'Coaching status · '+b.stage+' · '+(next?account(next).name:'Local team'))
    }else if(action==='decision'){
      const appointment=one("SELECT * FROM coaching WHERE id=? AND kind='appointment'",id)
      requireThat(appointment)
      const cancel=status==='Cancelled' && appointment.client===user.id
      requireThat(cancel || (staffFor(user,relationship(appointment.client))&&['Accepted','Declined','Completed','Cancelled'].includes(status)))
      const allowed={Pending:['Accepted','Declined','Cancelled'],Accepted:['Completed','Cancelled']}
      requireThat(allowed[appointment.status]?.includes(status),'That appointment has already changed.',409)
      const slot=one('SELECT starts FROM availability WHERE booking=?',id)
      requireThat(!slot||status!=='Completed'||slot.starts<=now,'This appointment has not started yet.',409)
      if(['Declined','Cancelled'].includes(status))run('UPDATE availability SET booking=NULL WHERE booking=?',id)
      run('UPDATE coaching SET status=?,changed=? WHERE id=?',status,now,id)
    }else{
      requireThat(action==='contact'&&typeof body==='string'&&body.trim()&&body.length<=2500,'Add a message of up to 2,500 characters.',400)
      const client=staff?b.client:user.id
      const relation=staff?relationship(client):ensure(client)
      requireThat(staff?relation&&staffFor(user,relation)&&['reply','note','assignment'].includes(kind):['message','consultation','plan request','appointment'].includes(kind))
      let message=body.trim(),trainer=staff?user.id:null,plan=null
      if(b.plan){
        requireThat(staff&&kind==='assignment'&&validPlan(b.plan),'Check the assigned plan.',400)
        const rows=b.plan.rows.map(({name,day,sets,reps,kg,rest})=>({name,day,sets,reps,kg,rest}))
        plan=JSON.stringify({name:b.plan.name,rows})
      }
      if(b.slot){
        const slot=one(publicSlot+" WHERE a.id=? AND a.booking IS NULL AND a.starts>? AND u.suspended=0 AND u.role!='member'",b.slot,now)
        requireThat(!staff&&kind==='appointment'&&slot&&(!relation.trainer||relation.trainer===slot.staff),'Time no longer available. Refresh to see open times.',409)
        trainer=slot.staff
        message=new Date(slot.starts).toISOString()+' · '+slot.name+' · '+message
        run('UPDATE clients SET trainer=? WHERE client=?',trainer,client)
      }
      const result=run('INSERT INTO coaching(client,staff,kind,body,created,plan) VALUES(?,?,?,?,?,?)',client,trainer,kind,message,now,plan)
      if(b.slot)run('UPDATE availability SET booking=? WHERE id=?',result.lastInsertRowid,b.slot)
    }
    return {}
  })
}
