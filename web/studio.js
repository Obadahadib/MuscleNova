import {btn,esc} from './ui.js'

const options=(items,selected)=>items.map(([value,label])=>
  `<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(label)}</option>`).join('')
const hidden=(key,id)=>`<input type="hidden" name="${key}" value="${id}">`
const date=ts=>new Date(ts).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})
const send=label=>`<button class="primary">${label}</button>`
const requiredNote='<label>Message or goals<textarea name="body" placeholder="Use fictional details" required maxlength="2500"></textarea></label>'
const statusOptions=['New','Active','Paused','Closed']
const actions={Pending:['Accepted','Declined'],Accepted:['Completed','Cancelled']}
export function appointments(threads){
  return threads.filter(t=>t.kind==='appointment'&&actions[t.status]).sort((a,b)=>a.body.localeCompare(b.body))
}
export function localText(body){
  return body.replace(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z/,s=>date(Date.parse(s)))
}
export function replyForm(id,plans){
  return `<form data-f="contact">${hidden('client',id)}
    <label>Type<select name="kind"><option>reply</option><option>assignment</option><option>note</option></select></label>
    <label>Attach to assignment<select name="plan"><option value="">Text only</option>
    ${options(plans.map(p=>[p.id,p.name]))}</select></label>
    <small>Build plans in Workouts first. Assignments send an independent copy. A note is visible only to authorized staff.</small>
    ${requiredNote}${send('Save response')}</form>`
}
function clientPanel(c,s){
  const admin=s.user.role==='admin'
  const people=s.users.filter(u=>u.role!=='member'&&!u.suspended)
  return `<details class="line"><summary>${esc(c.name)} · #${c.client} · ${c.stage}</summary>
    <form data-f="client">${hidden('id',c.client)}
      <div class="row"><label>Status<select name="stage">${options(statusOptions.map(v=>[v,v]),c.stage)}</select></label>
      ${admin?`<label>Assigned staff<select name="trainer">${options([[null,'Local team'],...people.map(u=>[u.id,u.name+' · '+u.email])],c.trainer)}</select></label>`:hidden('trainer',c.trainer||'')}</div>
      ${send('Update client')}</form>
    ${c.sharing?`<h3>Shared training</h3><p>${esc([c.goal,c.experience,c.priority].filter(Boolean).join(' · ')||'No preferences saved')}</p>
      ${c.sessions.map(x=>`<details><summary>${esc(x.date)} · ${x.rows.length} movements</summary>
      ${x.rows.map(r=>'<p>'+esc(r.name+' · '+r.sets+' × '+r.reps+' · '+r.kg+' kg')+'</p>').join('')}</details>`).join('')||'<p>No sessions yet.</p>'}`:
      '<p>Training history is private.</p>'}
    ${btn('Respond or assign a plan','reply',c.client)}
  </details>`
}
function slots(s,staff){
  return `<section class="card"><h2>Available appointments</h2>
    <p>30 minutes · times on this computer · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p>
    ${staff?`<form data-f="slot"><label>Start time<input name="starts" type="datetime-local" required></label>${send('Open time slot')}</form>`:''}
    ${s.slots.map(x=>`<div class="line spread"><b>${esc(date(x.starts))} · ${esc(x.name)}</b>
      ${staff?btn('Withdraw','unslot',x.id,'plain bad'):btn('Reserve','book',x.id)}</div>`).join('')||'<p>No open times. Members can still suggest a time in a message.</p>'}
  </section>`
}
export function booking(s){
  return `<form data-f="contact">${hidden('slot',s.id)}${hidden('kind','appointment')}
    <b>${esc(date(s.starts))} · ${esc(s.name)}</b>
    <p>This reserves the time pending confirmation. Your conversation will be assigned to this staff account.</p>
    ${requiredNote}${send('Request appointment')}</form>`
}
export function trainer(s,t){
  const staff=s.user.role!=='member'
  const welcome=`<section class="card"><h2>${esc(t?.name||'Trainer')}</h2><p>${esc(t?.detail)}</p>
    ${staff?`<p>Administrators and assigned staff see conversations and notes. Unassigned clients are visible to the team.</p><h3>Clients · ${s.roster.length}</h3>
      ${s.roster.map(c=>clientPanel(c,s)).join('')||'<p>No clients yet.</p>'}`:
      `<form data-f="contact"><small>Shared with administrators and ${esc(s.assigned||'the local training team')}.</small>
       <label>Request<select name="kind"><option>message</option><option>consultation</option><option>plan request</option><option>appointment</option></select></label>
       <label>Preferred time for appointments (suggestion only)<input name="when" type="datetime-local"></label>
       ${requiredNote}${send('Send to local inbox')}</form>
       <hr><h3>Training privacy</h3><p>Share your goal, experience, priority and last 10 logged sessions with the staff who can read your conversation. Private check-ins and food logs stay private.</p>
       ${btn(s.sharing?'Stop sharing':'Share training history','sharing')}`}
    </section>`
  return `<div class="two">${welcome}${slots(s,staff)}</div>
    <div class="spread"><h2>Inbox · ${s.threads.length}</h2>${btn('Refresh','refresh')}</div>
    ${s.threads.map(x=>{
      const choices=x.kind==='appointment'&&actions[x.status]?(staff?actions[x.status]:['Cancelled']):[]
      return `<section class="card"><div class="spread"><span class="tag">${esc(x.kind)}${x.kind==='appointment'?' · '+esc(x.status):''}</span>
        <small>${staff?esc(x.name)+' · #'+x.client+' · ':''}${esc(date(x.created))}</small></div>
        <p class="bubble">${esc(localText(x.body))}</p>
        ${x.plan?`<h3>${esc(x.plan.name)}</h3><p>${x.plan.rows.length} movements</p>${staff?'':btn('Review in Workouts','importPlan',x.id,'primary')}`:''}
        <div class="row">${staff?btn('Respond','reply',x.client):''}${choices.map(v=>btn(v==='Cancelled'?'Cancel appointment':v,'decision',x.id+'-'+v)).join('')}</div></section>`
    }).join('')||'<section class="card">No coaching requests yet.</section>'}`
}

export function accountForm(person){
  return `<form data-f="manage">${hidden('id',person.id)}<b>${esc(person.email)}</b>
    <label>Account role<select name="role">${options(['member','trainer','admin'].map(v=>[v,v]),person.role)}</select></label>
    <label>Account status<select name="status">${options([[0,'Enabled'],[1,'Suspended']],person.suspended)}</select></label>
    <small>Staff can read shared coaching records. Saving ends this account’s sessions.</small>
    <label>Confirm your administrator password<input type="password" name="password" autocomplete="current-password" required maxlength="128"></label>
    ${send('Apply account change')}</form>`
}
export function adminPanel(s,q=''){
  const users=s.users.filter(u=>(u.name+' '+u.email+' '+u.role).toLowerCase().includes(q.toLowerCase()))
  return `<section class="card"><h2>Activity</h2><div class="row">
    <span class="tag">${s.users.filter(u=>u.active).length} signed in</span>
    <span class="tag">${s.users.filter(u=>Date.now()-u.created<7*86400000).length} joined in 7 days</span>
    <span class="tag">${s.roster.length} clients</span><span class="tag">${appointments(s.threads).length} open appointments</span>
    ${btn('Open trainer workspace','go','Trainer')}</div>
    <p>Local demo · ${s.usage.reduce((n,x)=>n+x.errors,0)} unavailable requests · 0 paid tokens · $0 spent</p></section>
    <section class="card"><h2>Accounts</h2><form data-f="accounts"><div class="row">
      <label>Name, email or role<input type="search" name="q" value="${esc(q)}"></label>${send('Find accounts')}</div></form>
      ${users.map(u=>`<div class="line spread"><span>${esc(u.email)} · ${esc(u.role)}${u.suspended?' · Suspended':''}</span>
      ${u.id===s.user.id?'Your account':btn('Manage','manage',u.id)}</div>`).join('')||'<p>No matching accounts.</p>'}</section>`
}
