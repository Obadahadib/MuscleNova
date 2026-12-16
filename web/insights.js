import {btn,esc} from './ui.js'
import {monday,offset} from './meals.js'
import {appointments,localText} from './studio.js'
import {candidates} from './planner.js'

export function streak(sessions,date){
  const weeks=new Set(sessions.filter(s=>s.date<=date).map(s=>monday(s.date)))
  let current=monday(date),count=0
  if(!weeks.has(current))current=offset(current,-7)
  while(weeks.has(current)){count++;current=offset(current,-7)}
  return count
}
export function breakdown(rows,exercises){
  const total=new Map()
  for(const row of rows){
    const group=exercises.find(x=>x.name===row.name)?.group||'Other'
    total.set(group,(total.get(group)||0)+Number(row.sets))
  }
  return '<div class="row">'+Array.from(total,([k,v])=>`<span class="tag">${esc(k)} · ${v} sets</span>`).join('')+'</div>'
}
export function widgets(s,sessions,foods,exercises,date){
  const p=s.user.profile,latest=sessions[0]
  const food=foods.filter(x=>x.date===date)
  const sum=k=>food.reduce((t,x)=>t+Number(x[k]),0).toFixed(1)
  const upcoming=appointments(s.threads)[0]
  const message=s.threads.find(x=>x.kind!=='note'&&x.kind!=='appointment')
  const compact=p.layout==='Compact'
  const recommended=candidates(p,exercises).sort((a,b)=>Number(b.group===p.priority)-Number(a.group===p.priority)).slice(0,3)
  return `<section class="card"><div class="spread"><h2>At a glance</h2>${btn(compact?'Show more':'Compact view','compact','','plain')}</div>
    <p>${esc([p.goal,p.priority,p.experience].filter(Boolean).join(' · ')||'Training overview')}</p>
    <div class="grid"><div class="insight"><small>Active weeks in a row</small><strong>${streak(sessions,date)}</strong>
    <small>One logged day counts for the week. Rest days are welcome.</small></div>
    <div class="insight"><small>Last recorded session</small><strong>${esc(latest?.date||'—')}</strong><small>${esc(latest?.name||'Your session summary will appear here.')}</small></div>
    ${compact?'':`<div class="insight"><small>Logged today</small><strong>${sum('kcal')} kcal</strong>
    <small>${sum('protein')} g protein · ${sum('carbs')} g carbs · ${sum('fat')} g fat</small></div>`}</div>
    ${compact?'':`<hr><h3>Explore movements</h3><div class="row">${recommended.map(x=>btn(x.name,'detail',x.id)).join('')||'No matches for your training settings.'}</div>
    ${message||upcoming?'<hr><h3>Trainer updates</h3>':''}
    ${upcoming?'<p>'+esc(upcoming.status+' · '+localText(upcoming.body))+'</p>':''}
    ${message?'<p>'+esc(message.body.slice(0,180))+'</p>':''}`}
    </section>`
}
export function totals(sessions,name,from,to){
  let sets=0,reps=0,kg=0,days=new Set()
  for(const s of sessions){
    if(s.date<from||s.date>to)continue
    for(const r of s.rows){
      if(name&&name!==r.name)continue
      days.add(s.date)
      sets+=Number(r.sets)
      reps+=r.sets*r.reps
      kg+=r.sets*r.reps*r.kg
    }
  }
  return {days:days.size,sets,reps,kg}
}
export function comparePeriods(sessions,date,filter){
  const period=Number(filter.period)||7
  const end=filter.end||date
  const title=filter.movement||''
  const names=[...new Set(sessions.flatMap(s=>s.rows.map(r=>r.name)))].sort()
  const periods=[0,1,2,3].map(i=>{
    const from=offset(end,1-(i+1)*period),to=offset(end,-i*period)
    return {from,to,...totals(sessions,title,from,to)}
  })
  const max=Math.max(1,...periods.map(p=>p.reps))
  return `<section class="card"><h2>Compare performance</h2><p>Four consecutive periods ending on the date you choose. Bars show completed repetitions, including bodyweight work.</p>
    <form data-f="filter"><div class="row">
      <label>Movement<select name="movement"><option value="">All movements</option>${names.map(n=>'<option '+(title===n?'selected':'')+'>'+esc(n)+'</option>').join('')}</select></label>
      <label>Period<select name="period">${[7,30,90].map(n=>`<option value="${n}" ${n===period?'selected':''}>${n} days</option>`).join('')}</select></label>
      <label>Ending<input type="date" name="end" value="${esc(end)}" max="${date}" min="1901-01-01" required></label></div><button>Compare periods</button></form>
    ${periods.map(x=>`<div class="line"><div class="spread"><b>${esc(x.from)} – ${esc(x.to)}</b>
      <small>${x.days} active days · ${x.sets} sets · ${x.reps} reps · ${x.kg.toFixed(1)} kg volume</small></div>
      <progress value="${x.reps}" max="${max}"></progress></div>`).join('')}</section>`
}
