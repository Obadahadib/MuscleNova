import {days,generate} from './planner.js'
import {atlas} from './atlas.js'
const $=s=>document.querySelector(s), root=$('#app'),modal=$('dialog')
const groups=['Arms','Shoulders','Chest','Back','Legs']
let S={},page='Overview',group='Arms',compare=[],draft,mode,filter={},noticeTimer
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const weekday=()=>days[(new Date().getDay()+6)%7]
const cat=k=>S.catalog.filter(x=>x.kind===k&&x.published).map(x=>({...x.data,id:x.id}))
const log=k=>S.entries.filter(x=>x.kind===k).map(x=>({...x.data,id:x.id,created:x.created}))
const item=id=>S.catalog.find(x=>x.id===+id)
const btn=(label,action,value='',cls='')=>`<button type="button" class="${cls}" data-a="${action}" data-v="${esc(value)}">${esc(label)}</button>`
const go=p=>btn(p,'go',p)
const primary=(label,action,value)=>btn(label,action,value,'primary')
const submit=t=>`<button class="primary">${esc(t)}</button>`
const field=(key,label,value='',type='text',extra='')=>`<label>${esc(label)}<input name="${key}" value="${esc(value)}" type="${type}" ${extra}></label>`
const area=(key,label,v='')=>`<label>${esc(label)}<textarea name="${key}">${esc(v)}</textarea></label>`
const select=(key,label,opts,v)=>`<label>${esc(label)}<select name="${key}">${opts.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
const card=s=>'<div class="card">'+s+'</div>',row=s=>'<div class="row">'+s+'</div>',grid=s=>'<div class="grid">'+s+'</div>',stack=s=>'<div class="stack">'+s+'</div>'
const empty=(v,t='Nothing here yet.')=>v||'<p>'+t+'</p>'
const tag=t=>'<span class="tag">'+esc(t)+'</span>'
const heading=(title,body='')=>`<h2>${esc(title)}</h2><p>${esc(body)}</p>`
const form=(a,html,t)=>`<form data-f="${a}">${html}${submit(t)}</form>`
const logo='<div class="logo"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="#174fee"/><path d="M5 25L13 10L18 21L24 10L31 25" stroke="white" fill="none" stroke-width="4"/><circle cx="27" cy="8" r="3" fill="#bcff67"/></svg>Muscle<span>Nova</span></div>'
function dialog(title,content){
 modal.innerHTML='<div class="spread"><h2 id="dialog-title">'+esc(title)+'</h2>'+btn('Close','close','','plain')+'</div>'+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const statusSlot = '<span class="status-slot"><span id="toast" role="status" aria-atomic="true"></span><small>Local edition</small></span>'

function notice(msg) {
  clearTimeout(noticeTimer)
  const el = $('#toast')
  if (!el) return
  el.textContent = msg
  noticeTimer = setTimeout(() => { el.textContent = '' }, 3500)
}

function showError(message) {
  const parent = modal.open ? modal : $('main')
  let alert = parent.querySelector('.error')
  if (!alert) {
    alert = document.createElement('p')
    alert.className = 'error'
    alert.setAttribute('role', 'alert')
    parent.prepend(alert)
  }
  alert.textContent = message
  alert.scrollIntoView({ block: 'nearest' })
}

async function request(action, params = {}) {
  const timeout = AbortSignal.timeout(15000)
  let response
  try {
    response = await fetch('/api', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...params }), signal: timeout
    })
  } catch {
    throw Error('Connection interrupted. Check the local server and refresh before retrying.')
  }
  let data
  try { data = await response.json() }
  catch { throw Error('Unexpected server response. Refresh the page to try again.') }
  if (data.error || !response.ok) throw Error(data.error || 'The request could not be completed.')
  return data
}

async function refresh() {
  try {
    S = await request('state')
  } catch {
    root.innerHTML = '<main class="boot"><h1>Unable to load MuscleNova</h1>' +
      '<p role="alert">Check that your local server is running. Your last change may have been saved.</p>' +
      primary('Try again', 'retry') + '</main>'
    return false
  }
  render()
  return true
}

async function change(action, data, message = 'Saved') {
  await request(action, data)
  modal.close()
  if (await refresh()) notice(message)
}
const save=(kind,data,id)=>change('save',{kind,data,id})
function auth(register){
 dialog(register?'Join MuscleNova':'Welcome back',form(register?'register':'login',(register?field('name','First name','','text','required maxlength="60"'):'')+field('email','Email','','email','required')+field('password','Password · 12 characters minimum','','password','required minlength="12" maxlength="128"'),register?'Create account':'Sign in')+'<p>Local development account. Use sample information and a unique password.</p>')
}
function landing(){
 return `<main class="landing"><nav>${logo}${statusSlot}${row(btn('Sign in','login')+primary('Get started','register'))}</nav>
 <section class="hero"><small class="over">TRAINING • SCIENCE • PROGRESS</small><h1>Make every<br>session count.</h1><p>Build your week, learn how your muscles move, and track your training in one place.</p>${btn('Build my plan →','register','','green')}</section><br>`+grid([['01','Plan your week','Choose your equipment, schedule and priorities. Edit every session.'],['02','Learn the movements','Explore five muscle groups with exercise cues and local demo coaches.'],['03','See your progress','Review sessions, training volume and milestones over time.']].map(([n,t,p])=>card(tag(n)+'<br><br>'+heading(t,p))).join(''))+'</main>'
}
const icons=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M2 9v6M6 5v14M6 12h12M18 5v14M22 9v6','M3 4h7v16H3z M14 4h7v16h-7z','M12 3v2M3 8h18M12 8v6L7 22M12 14l5 8','M3 4h18v13H9l-6 4z M8 10h8','M3 9h18Q20 21 12 21T3 9M12 8Q12 2 17 2','M3 19V5L12 8L21 5V19L12 22zM12 8v14','M3 20h18M5 16l5-6 4 3 6-9','M5 21a7 7 0 0114 0M12 3a4 4 0 100 8 4 4 0 000-8','M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 21h4','M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M9 16v4','M3 21V3h18v18zM3 9h18M9 9v12']
function render(){
 if(!S.user){root.innerHTML=landing();return}
 const views={Overview:home,Workouts:workouts,Exercises:library,Anatomy:anatomy,Coaches:coaches,Nutrition:nutrition,Research:library,Progress:progress,Trainer:trainer,Notifications:notifications,Settings:settings}
 if(S.user.role==='admin')views.Admin=admin
 if(!views[page])page='Overview'
 root.innerHTML=`<aside>${logo}${Object.keys(views).map((p,i)=>(i===0?'<small>Workspace</small>':i===8?'<small>Account</small>':'')+`<button data-a="go" data-v="${p}" class="${page===p?'active':''}"><svg width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${p}</button>`).join('')}${btn('Sign out','logout')}</aside><div><header>${btn('☰ Menu','menu','','mobile')}<form data-f="search"><input type="search" name="q" placeholder="Search MuscleNova…" aria-label="Search MuscleNova" required></form>${row(statusSlot+btn(S.user.name[0].toUpperCase(),'go','Settings','avatar'))}</header><main class="stack">${page==='Overview'?'':'<h1>'+page+'</h1>'}${views[page]()}</main></div>`
 if(page==='Anatomy')atlas($('canvas'),group,g=>{group=g;$('#parts').innerHTML=parts()})
}
function home(){
 const sessions=log('session'), plan=log('plan')[0],done=[...new Set(sessions.map(x=>x.date))]
 const xp=done.length*40,week=days.map((day,i)=>{let d=new Date();d.setDate(d.getDate()+i-days.indexOf(weekday()));return `<div class="${done.includes(today(d))?'on ':''}${day===weekday()?'today':''}"><small>${day}</small><strong>${d.getDate()}</strong>${done.includes(today(d))?'✓':plan?.rows.some(x=>x.day===day)?'●':'–'}</div>`}).join('')
 const scheduled=plan?.rows.filter(x=>x.day===weekday())||[]
 return '<div class="spread"><div><small class="over">'+new Date().toLocaleDateString('en-GB',{weekday:'long',month:'long',day:'numeric'})+'</small><h1>Hi, '+esc(S.user.name)+'</h1></div><em>Level '+(1+Math.floor(xp/200))+' · '+xp+' XP</em></div>'+
 `<section class="hero"><small class="over">Your training • ${weekday()}</small><h2>${!plan?'Plan your first week':scheduled.length?'Today’s workout':'Recovery day'}</h2><p>${!plan?'Choose a schedule that fits your life.':scheduled.length?scheduled.length+' movements · '+esc(plan.name):'No session scheduled. Take time to recharge.'}</p>${!plan?btn('Create my plan →','setup','','green'):btn('View workouts →','go','Workouts','green')}</section>`+
 '<div class="two">'+card(heading('Your week','● Scheduled · ✓ Completed')+'<div class="days">'+week+'</div>')+card(heading('Training days')+'<strong class="stat">'+done.length+'</strong><progress value="'+xp%200+'" max="200"></progress><small>'+ (200-xp%200)+' XP to next level</small>')+'</div>'+
 grid([['Exercise library',cat('exercise').length+' movements','Exercises'],['Nutrition',log('food').filter(x=>x.date===today()).length+' foods logged today','Nutrition'],['Trainer inbox',S.threads.length+' updates','Trainer']].map(([t,p,v])=>card(heading(t,p)+go(v))).join(''))+heading('Explore your coaches','Local demo · predefined guidance')+row(groups.map(g=>btn(g,'coach',g)).join(''))+results(cat('article').slice(0,1))
}
function results(items){return grid(empty(items.map(x=>card(tag(x.group||x.type||item(x.id).kind)+'<br><br>'+heading(x.name,x.equipment||x.author||x.location||'')+btn('View details →','detail',x.id,'plain'))).join(''),'No matches. Try another search.'))}
function library(){
 const ex=page==='Exercises', list=cat(ex?'exercise':'article')
 const keys=ex?['group','muscle','equipment','difficulty','type']:['type']
 return card(form('filter',field('q','Search '+page.toLowerCase(),filter.q,'search')+row(keys.map(k=>select(k,k,['All',...new Set(list.map(x=>x[k]))],filter[k])).join('')+select('saved','Collection',['All','Saved','Recent'],filter.saved)),'Apply filters'))+
 row(btn('Reset','reset')+(ex?btn('Compare ('+compare.length+')','compare'):'') )+
 results(list.filter(x=>JSON.stringify(x).toLowerCase().includes((filter.q||'').toLowerCase())&&keys.every(k=>!filter[k]||filter[k]==='All'||x[k]===filter[k])&&(!filter.saved||filter.saved==='All'||log(filter.saved==='Saved'?'favorite':'recent').some(v=>v.ref===x.id))))
}
function details(id){
 const {kind,data:x}=item(id)
 const fav=log('favorite').find(y=>y.ref===id)
 const ex=kind==='exercise'
 const related=cat('exercise').filter(y=>y.id!==id&&(!x.group||y.group===x.group))
 dialog(x.name,stack(row(tag(x.group||kind)+btn(fav?'★ Saved':'☆ Save','fav',id)+(ex?btn(compare.includes(id)?'Remove from comparison':'Add to comparison','pick',id):''))+
 Object.entries(x).filter(([k])=>!['name','group','url','keywords','prompt'].includes(k)).map(([k,v])=>'<div><small class="over">'+esc(k)+'</small>'+esc(v)+'</div>').join('')+
 (ex?'<p>Practice example · 1 set of 8 easy repetitions, then rest 90 seconds or longer as needed. Breathe freely and exhale during effort. Stop if anything hurts. Ask a qualified coach to check technique.</p>':'')+
 (x.url?.startsWith('https://')?'<a rel="noopener noreferrer" target="_blank" href="'+esc(x.url)+'">Original publication ↗</a>':'')+
 row((x.group?primary(x.group+' coach','coach',x.group):'')+go('Research')+go('Workouts'))+heading('Related exercises')+row(related.slice(0,4).map(y=>btn(y.name,'detail',y.id)).join(''))))
}
function parts(){return heading(group)+row(groups.map(g=>btn(g,'group',g,g===group?'active':'')).join(''))+'<hr>'+row(cat('muscle').filter(x=>x.group===group).map(x=>btn(x.name,'detail',x.id)).join(''))}
function anatomy(){return '<div class="two">'+card(heading('Movement map','Schematic 3D placeholder · drag to rotate or pan vertically. Select a region.')+'<canvas></canvas><br>'+row(['Front','Back','−','+','Reset'].map(v=>'<button data-view="'+v+'">'+v+'</button>').join('')))+ '<div class="card" id="parts">'+parts()+'</div></div>'}
function coaches(){
 const coach=cat('coach').find(x=>x.group===group)
 return row(groups.map(g=>btn(g,'coach',g,g===group?'active':'')).join(''))+card(heading(group+' Coach','Local demo · keyword matching and predefined answers. No live AI.')+
 (coach?stack(form('chat',field('question','Ask about technique, anatomy, options or recovery','','text','required maxlength="700"'),'Ask coach')+
 row(go('Exercises')+go('Research')+go('Workouts'))+log('chat').filter(x=>x.group===group).map(x=>'<div class="line"><b>'+esc(x.question)+'</b><div class="bubble">'+esc(x.reply)+'</div>'+row((x.route?btn('Switch to '+x.route,'coach',x.route):'')+remove(x.id))+'</div>').join('')):'Coach disabled.'))
}
const remove=id=>btn('Delete','remove',id,'plain bad')
const profile=()=>S.user.profile
function setup(){
 const p=profile()
 dialog('Build your week',form('setup',field('name','Name',S.user.name,'text','required')+row(select('goal','Goal',['Consistency','General fitness','Strength','Muscle maintenance','Hypertrophy'],p.goal)+select('experience','Experience',['Beginner','Intermediate'],p.experience))+
 row(select('split','Split',['Full body','Upper / lower','Push / pull / legs','Body part'],p.split)+select('priority','Priority',groups,p.priority))+
 row(select('equipment','Available equipment',['Bodyweight','Band','Dumbbells','All'],p.equipment)+select('duration','Minutes',['21','28','35','42'],p.duration))+
 '<b>Training days</b>'+row(days.map(d=>'<label><input style="width:auto" type="checkbox" name="'+d+'" '+((p.split?p[d]:['Mon','Wed','Fri'].includes(d))?'checked':'')+'> '+d+'</label>').join(''))+field('avoid','Avoid movements (comma-separated names)',p.avoid)+'<small>Sample plan, not medical guidance. Allow recovery days. Seek qualified supervision for new movements or training limitations.</small>','Generate and review'))
}
function workouts(){
 return row(primary('Generate plan','setup')+go('Progress'))+empty(log('plan').map(p=>card(heading(p.name,p.reason)+row(btn('Edit','edit',p.id)+btn('Duplicate','duplicate',p.id)+remove(p.id))+days.map(day=>{
 const list=p.rows.filter(r=>r.day===day)
 return list.length?'<div class="line"><div class="spread"><b>'+day+'</b>'+btn('Log session','session',p.id+'-'+day)+'</div>'+list.map(r=>'<p>'+esc(r.name)+' · '+esc(r.sets)+' × '+esc(r.reps)+' · '+esc(r.rest)+'s rest</p>').join('')+'</div>':''
 }).join(''))).join(''),'Generate your first plan, then edit exercises and log sessions.')
}
function editor(){
 const names=cat('exercise').map(x=>x.name)
 dialog(mode==='plan'?'Review plan':'Record session',form('editor',field('name','Title',draft.name,'text','required')+(mode==='session'?field('date','Session date',draft.date,'date','required max="'+today()+'"'):'')+
 draft.rows.map((r,i)=>card(row(select('day'+i,'Day',days,r.day)+select('exercise'+i,'Movement',[...new Set([...names,r.name])],r.name))+
 row(...[ ['sets','reps','rest','kg'].map(k=>field(k+i,k==='rest'?'Rest (s)':k,r[k],'number','required min="'+(['sets','reps'].includes(k)?1:0)+'" max="1000" step="'+(k==='kg'?0.1:1)+'"')).join('') ])+btn('Remove','drop',i,'plain bad'))).join('')+
 btn('+ Add exercise','add'),mode==='plan'?'Save plan':'Save session'))
}
function readEditor(){
 const f=new FormData(modal.querySelector('form'))
 draft.name=f.get('name')
 if(mode==='session')draft.date=f.get('date')
 draft.rows=draft.rows.map((r,i)=>({name:f.get('exercise'+i),day:f.get('day'+i),...Object.fromEntries(['sets','reps','rest','kg'].map(k=>[k,+f.get(k+i)]))}))
}
const macros=['kcal','protein','carbs','fat']
function nutrition(){
 const foods=[...cat('food'),...log('custom')],date=filter.date||today()
 const entries=log('food').filter(x=>x.date===date)
 const total=k=>entries.reduce((a,x)=>a+Number(x[k]),0).toFixed(1)
 return card(heading('Food diary','Estimated totals from portions logged. No individual intake targets.')+form('filter',field('date','View day',date,'date','required'),'View diary')+'<hr>'+grid(macros.map(k=>'<div>'+tag(k==='kcal'?k:k+' (g)')+'<strong class="stat">'+total(k)+'</strong></div>').join(''))+
 entries.map(x=>'<div class="spread line">'+esc(x.meal)+' · '+esc(x.name)+' · '+esc(x.grams)+' g'+remove(x.id)+'</div>').join(''))+
 '<div class="two">'+card(heading('Log a food')+form('food',field('name','Food','','search','list="foods" required')+'<datalist id="foods">'+foods.map(x=>'<option value="'+esc(x.name)+'"></option>').join('')+'</datalist>'+row(select('meal','Meal',['Breakfast','Lunch','Dinner','Snack'])+field('grams','Grams',100,'number','min="1" max="3000" required'))+field('date','Date',date,'date','required'),'Log food')+'<br>'+btn('Create custom food','custom')+'<p>Starter values per 100 g · <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a>. Check product labels.</p>'+row(foods.map(x=>btn(x.name,'chooseFood',x.name)).join('')))+
 card(heading('Meal calendar')+form('meal',field('date','Day',date,'date','required')+field('name','Meal idea','','text','required')+field('ingredients','Shopping list'),'Add meal')+log('meal').sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<div class="line">'+esc(x.date)+' · '+esc(x.name)+'<p>'+esc(x.ingredients)+'</p>'+remove(x.id)+'</div>').join(''))+'</div>'+heading('Recipes')+results(cat('recipe'))
}
function progress(){
 const sessions=log('session').sort((a,b)=>b.date.localeCompare(a.date))
 const volume=x=>x.rows.reduce((t,r)=>t+r.sets*r.reps*r.kg,0)
 const max=Math.max(1,...sessions.map(volume))
 const best={}
 sessions.forEach(x=>x.rows.forEach(r=>best[r.name]=Math.max(best[r.name]||0,+r.kg)))
 const dates=new Set(sessions.map(s=>s.date))
 const milestones=[1,5,10,25,50].map(n=>{
   const label=n===1?'1 day':n+' days'
   return dates.size>=n?'<em>✓ '+label+'</em>':tag(label)
 }).join('')
 return card(heading('Milestones','40 XP per distinct training day. Rest days never subtract points.')+row(milestones))+
 card(heading('Session history','External volume = sets × reps × load in kg. Bodyweight movements count as zero external load.')+empty(sessions.map(x=>'<div class="line"><div class="spread"><b>'+esc(x.date)+' · '+esc(x.name)+'</b>'+volume(x).toFixed(1)+' kg'+remove(x.id)+'</div><div class="bar" style="width:'+100*volume(x)/max+'%"></div>'+x.rows.map(r=>'<div>'+esc(r.name)+' · '+esc(r.sets)+' × '+esc(r.reps)+' at '+esc(r.kg)+' kg</div>').join('')+'</div>').join(''),'Log a workout to see your history.'))+
 card(heading('Heaviest recorded loads')+row(Object.entries(best).map(([k,v])=>tag(k+' · '+v+' kg')).join('')))+
 card(heading('Private check-ins')+form('measurement',row(field('date','Date',today(),'date','required')+field('name','Measurement or training note','','text','required')),'Save check-in')+log('measurement').map(x=>'<div class="line spread">'+esc(x.date)+' · '+esc(x.name)+remove(x.id)+'</div>').join(''))
}
function trainer(){
 const staff=S.user.role!=='member',t=cat('trainer')[0]
 return card(heading(t?.name||'Trainer',t?.detail)+ (staff?'<p>Staff workspace · all authorized staff share this inbox.</p>':form('contact',select('kind','Request',['message','consultation','plan request','appointment'])+field('when','Preferred time for appointments (local)','','datetime-local')+area('body','Message or goals'),'Send to local inbox')))+
 empty(S.threads.map(x=>card(row(tag(x.kind)+(x.kind==='appointment'?tag(x.status):'')+'<small>'+esc(x.name)+' · '+new Date(x.created).toLocaleString()+'</small>')+'<p class="bubble">'+esc(x.body)+'</p>'+(staff?row(btn('Respond','reply',x.client)+(x.kind==='appointment'?['Accepted','Declined','Completed'].map(s=>btn(s,'decision',x.id+'-'+s)).join(''):'')):''))).join(''),'No coaching requests yet.')
}
function notifications(){
 if(profile().updates==='No')return card('Updates are disabled in Settings.')
 const last=log('read')[0]?.created||0
 return card(heading('Local updates','Updates are refreshed when you reload.')+row(btn('Mark all read','read')+btn('Refresh','refresh'))+
 empty([...S.threads,...log('session').map(x=>({...x,body:'Session recorded · '+x.name}))].sort((a,b)=>b.created-a.created).map(x=>'<div class="line">'+(x.created>last?tag('New'):'')+' '+esc(x.body)+'</div>').join('')))
}
function settings(){
 return card(heading('Profile',S.user.email+' · '+S.user.role)+form('profile',field('name','Name',S.user.name,'text','required')+field('preferences','Dietary preferences and allergies (notes only)',profile().preferences)+select('updates','Show local updates',['Yes','No'],profile().updates),'Save changes'))+card(heading('Your data','Account deletion permanently removes your personal records and client conversations.')+row(btn('Export JSON','export')+btn('Sign out','logout')+btn('Delete account','deleteAccount','','bad')))
}
const schemas={article:'name author type detail url',exercise:'name group muscle equipment difficulty type detail mistake',food:'name kcal protein carbs fat source',recipe:'name ingredients detail',muscle:'name group location detail',coach:'name group prompt keywords',trainer:'name detail'}
function admin(){
 return card(heading('Local system','Demo AI only · billing disabled')+row([S.users.length+' accounts',cat('exercise').length+' exercises',cat('article').length+' articles',S.threads.length+' inbox records'].map(tag).join(''))+'<hr>'+row(S.usage.map(x=>tag(x.coach+' · '+x.total+' questions')).join('')))+
 card(heading('Accounts','Roles are assigned using the local maintenance command.')+S.users.map(x=>'<div class="line">'+esc(x.email)+' · '+esc(x.role)+'</div>').join(''))+
 card(heading('Manage content')+form('filter',select('kind','Collection',Object.keys(schemas),filter.kind),'Open collection')+'<hr>'+(!['coach','trainer'].includes(filter.kind)?btn('+ Create','content',filter.kind||'article'):'')+S.catalog.filter(x=>x.kind===(filter.kind||'article')).map(x=>'<div class="line spread">'+esc(x.data.name)+tag(x.published?'Published':'Disabled / draft')+btn('Edit','content',x.id)+'</div>').join(''))
}
let editing
function content(v){
 editing=item(v)||{kind:v,data:{},published:0}
 const {kind,data:d,published}=editing
 dialog('Edit '+kind,form('content',schemas[kind].split(' ').map(k=>k==='group'?select(k,k,groups,d[k]):['detail','prompt'].includes(k)?area(k,k,d[k]):field(k,k,d[k],macros.includes(k)?'number':'text',macros.includes(k)?'min="0" step="any" required':'required')).join('')+select('status','Visibility',['Published','Disabled / draft'],published?'Published':'Disabled / draft'),'Save content')+(editing.id&&!['coach','trainer'].includes(kind)?btn('Delete content','destroy','','bad'):''))
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,v}=b.dataset,id=+v
 try{
 switch(a){
 case 'retry':root.innerHTML='<main class="boot" role="status">Loading MuscleNova…</main>';await refresh();break
 case 'menu':$('aside').classList.toggle('open');break
 case 'go':modal.close();filter={};page=v;render();scrollTo(0,0);break
 case 'login':case 'register':auth(a==='register');break
 case 'logout':page='Overview';compare=[];filter={};await change(a,{},'Signed out');break
 case 'close':modal.close();break
 case 'reset':filter={};render();break
 case 'coach':modal.close();group=v;page='Coaches';render();scrollTo(0,0);break
 case 'group':group=v;render();break
 case 'detail':
 if(!log('recent').some(x=>x.ref===id)){await request('save',{kind:'recent',data:{ref:id}});S=await request('state')}
 details(id);break
 case 'fav':{
 const old=log('favorite').find(x=>x.ref===id)
 if(old)await request('remove',{id:old.id});else await request('save',{kind:'favorite',data:{ref:id}})
 if(await refresh())details(id);break}
 case 'pick':compare=compare.includes(id)?compare.filter(x=>x!==id):[...compare,id];modal.close();render();break
 case 'compare':dialog('Compare movements',empty(compare.map(i=>item(i)?.data).filter(Boolean).map(x=>card(heading(x.name,x.muscle+' · '+x.difficulty)+row(tag(x.equipment)+tag(x.type))+'<p>'+esc(x.detail)+'</p>'+btn('Remove','pick',S.catalog.find(c=>c.data===x).id))).join(''),'Open exercise details to add movements.'));break
 case 'setup':setup();break
 case 'edit':case 'duplicate':case 'session':{
 const [ref,day]=v.split('-')
 draft=structuredClone(log('plan').find(x=>x.id===+ref))
 mode=a==='session'?'session':'plan'
 if(a!=='edit')delete draft.id
 if(a==='duplicate')draft.name+=' copy'
 if(day){draft.rows=draft.rows.filter(x=>x.day===day);draft.date=today()}
 editor();break}
 case 'add':case 'drop':readEditor()
 if(a==='drop')draft.rows.splice(id,1)
 else draft.rows.push({name:cat('exercise')[0].name,day:draft.rows.at(-1)?.day||weekday(),sets:1,reps:8,rest:90,kg:0})
 editor();break
 case 'remove':if(confirm('Delete this record?'))await change('remove',{id},'Deleted');break
 case 'chooseFood':$('[data-f="food"] input').value=v;break
 case 'custom':dialog('Custom food · per 100 g',form('custom',field('name','Name','','text','required')+macros.map(k=>field(k,k,'','number','required min="0" step="any"')).join(''),'Save food'));break
 case 'reply':dialog('Client response',form('contact',field('client','',id,'hidden')+select('kind','Type',['reply','assignment','note'])+area('body','Message, plan or staff-only note'),'Save'));break
 case 'decision':await change('decision',{id:+v.split('-')[0],status:v.split('-')[1]});break
 case 'content':content(v);break
 case 'destroy':if(confirm('Permanently delete this content?'))await change('content',{kind:editing.kind,id:editing.id,remove:true});break
 case 'read':await save('read',{});break
 case 'refresh':await refresh();break
 case 'deleteAccount':dialog('Delete account',form('close',field('password','Confirm password to permanently delete','','password','required'),'Permanently delete'));break
 case 'export':{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({user:S.user,entries:S.entries,threads:S.threads.filter(x=>x.client===S.user.id&&x.kind!=='note')},null,2)],{type:'application/json'}))
 link.download='MuscleNova.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);break}
 }
 }catch(err){showError(err.message)}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target.dataset.f,d=Object.fromEntries(new FormData(e.target))
 const button=e.submitter
 e.target.closest('dialog, main, header')?.querySelector('.error')?.remove()
 if (button) {
   button.disabled=true
   button.setAttribute('aria-busy','true')
 }
 try{
 switch(f){
 case 'register':case 'login':page='Overview';await change(f,d,'Welcome');break
 case 'close':page='Overview';compare=[];filter={};await change(f,d,'Account deleted');break
 case 'profile':await change(f,{data:{...profile(),...d}});break
 case 'search':dialog('Search results',results(S.catalog.filter(x=>x.published&&JSON.stringify(x.data).toLowerCase().includes(d.q.toLowerCase())).map(x=>({...x.data,id:x.id}))));break
 case 'filter':filter=d;render();break
 case 'chat':await save('chat',{group,...d});break
 case 'setup':draft=generate(d,cat('exercise'));mode='plan'
 await request('profile',{data:{...d,preferences:profile().preferences||'',updates:profile().updates||'Yes'}});S=await request('state');editor();break
 case 'editor':readEditor();if(!draft.rows.length)throw Error('Add a movement first.')
 page='Workouts';await save(mode,draft,draft.id);break
 case 'food':{
 const x=[...cat('food'),...log('custom')].find(x=>x.name===d.name)
 if(!x)throw Error('Choose a listed food or create one first.')
 for(const k of macros)d[k]=Number(x[k])*Number(d.grams)/100
 filter.date=d.date;await save(f,d);break}
 case 'measurement':case 'custom':case 'meal':await save(f,d);break
 case 'contact':if(d.kind==='appointment'&&!d.when)throw Error('Choose an appointment time.')
 await change(f,{kind:d.kind,body:(d.when?d.when+' · ':'')+d.body,client:+d.client||null});break
 case 'content':{
 const published=d.status==='Published';delete d.status
 await change(f,{kind:editing.kind,id:editing.id,data:d,published});break}
 }
 }catch(err){showError(err.message)}finally{
   if(button){button.disabled=false; button.removeAttribute('aria-busy')}
 }
})
refresh().catch(e=>showError(e.message))
