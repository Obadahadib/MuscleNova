import * as coachUI from './coaches.js'
import * as insights from './insights.js'
import * as research from './research.js'
import * as meals from './meals.js'
import * as studio from './studio.js'
import * as libraryUI from './library.js'
import * as account from './account.js'
import * as ui from './ui.js'
const {esc,btn,landing,empty}=ui
import {days,generate} from './planner.js'
import {atlas} from './atlas.js'
const $=s=>document.querySelector(s), root=$('#app'),modal=$('dialog')
const groups=['Arms','Shoulders','Chest','Back','Legs']
let S={},page='Overview',group='Arms',compare=[],draft,mode,filter={},noticeTimer
let muscleId=0,redrawMap

let settingsTab='Profile', sessionVersion=0
const today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const weekday=()=>days[(new Date().getDay()+6)%7]
const cat=k=>S.catalog.filter(x=>x.kind===k&&x.published).map(x=>({...x.data,id:x.id}))
const log=k=>S.entries.filter(x=>x.kind===k).map(x=>({...x.data,id:x.id,created:x.created}))
const item=id=>S.catalog.find(x=>x.id===+id)
const go=p=>btn(p,'go',p)
const primary=(label,action,value)=>btn(label,action,value,'primary')
const submit=t=>`<button class="primary">${esc(t)}</button>`
const field=(key,label,value='',type='text',extra='')=>`<label>${esc(label)}<input name="${key}" value="${esc(value)}" type="${type}" ${extra}></label>`
const area=(key,label,v='')=>`<label>${esc(label)}<textarea name="${key}">${esc(v)}</textarea></label>`
const select=(key,label,opts,v)=>`<label>${esc(label)}<select name="${key}">${opts.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
const card=s=>'<div class="card">'+s+'</div>',row=s=>'<div class="row">'+s+'</div>',grid=s=>'<div class="grid">'+s+'</div>',stack=s=>'<div class="stack">'+s+'</div>'
const tag=t=>'<span class="tag">'+esc(t)+'</span>'
const heading=(title,body='')=>`<h2>${esc(title)}</h2><p>${esc(body)}</p>`
const form=(a,html,t)=>`<form data-f="${a}">${html}${submit(t)}</form>`
function dialog(title,content){
 modal.innerHTML='<div class="spread"><h2 id="dialog-title">'+esc(title)+'</h2>'+btn('Close','close','','plain')+'</div>'+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}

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
  const version = sessionVersion
  const timeout = AbortSignal.timeout(15000)
  let response
  try {
    response = await fetch('/api', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...params, expectedUser: S.user?.id }), signal: timeout
    })
  } catch {
    throw Error('Connection interrupted. Check the local server and refresh before retrying.')
  }
  let data
  try { data = await response.json() }
  catch { throw Error('Unexpected server response. Refresh the page to try again.') }
  if (version !== sessionVersion) throw Error('Your session changed. Please sign in again.')
  if (response.status === 401 && S.user) signedOut('Session ended')
  if (data.error || !response.ok) throw Error(data.error || 'The request could not be completed.')
  return data
}

async function refresh() {
  const version = sessionVersion
  try {
    const next = await request('state')
    if (S.user && !next.user) {
      signedOut('Session ended')
      return false
    }
    S = next
  } catch {
    if (version !== sessionVersion) return false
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
  if (['logout','close','changePassword','recover'].includes(action)) {
    signedOut(message)
    return
  }
  modal.close()
  if (await refresh()) notice(message)
}
const save=(kind,data,id)=>change('save',{kind,data,id})
function signedOut(message) {
  sessionVersion++
  leaveMuscle()
  modal.close()
  modal.replaceChildren()
  S = {}
  page = 'Overview'
  group = 'Arms'
  settingsTab = 'Profile'
  compare = []
  filter = {}
  draft = mode = editing = undefined
  render()
  scrollTo(0,0)
  notice(message)
}

function auth(action) {
  const email = modal.open ? modal.querySelector('[name=email]')?.value : ''
  const { title, body } = account.authForm(action, email)
  dialog(title, body)
  modal.querySelector('input').focus()
}

// Check revocation without refreshing a form the member is editing.
async function checkSession() {
  if (!S.user) return
  if (Date.now() >= S.session.expires) return signedOut('Session expired')
  const session = await request('session')
  if (!session.count) return signedOut('Session ended')
  S.session = session
}

function backgroundCheck() {
  if (!document.hidden) {
    // A temporary connection failure should not erase an unfinished form.
    checkSession().catch(() => {})
  }
}
function toggleMenu(open){
 const panel=$('#navigation')
 if (!panel) return
 const trigger=$('[data-a="menu"]')
 panel.classList.toggle('open',open)
 trigger.setAttribute('aria-expanded',String(open))
 $('.workspace').inert=open
 if(open) {
   panel.setAttribute('role','dialog')
   panel.setAttribute('aria-modal','true')
   panel.querySelector('[data-a="dismiss"]').focus()
 } else {
   panel.removeAttribute('role')
   panel.removeAttribute('aria-modal')
   trigger.focus()
 }
}

function leaveMuscle(){
 if(muscleId)history.replaceState(null,'',location.pathname+location.search)
 muscleId=0
}
function showMuscle(id,push=true){
 const m=cat('muscle').find(x=>x.id===id)
 if(!m)return
 modal.close()
 if(push)history.pushState(null,'','#muscle-'+id)
 muscleId=id
 page='Anatomy'
 group=m.group
 filter={}
 render()
 scrollTo(0,0)
 $('main').focus({preventScroll:true})
}
function followLocation(){
 if(!S.user)return
 const id=Number(/^#muscle-(\d+)$/.exec(location.hash)?.[1])
 if(id)showMuscle(id,false)
 else if(muscleId)navigate('Anatomy')
}
function navigate(destination,nextFilter={}){
 leaveMuscle()
 modal.close()
 filter=nextFilter
 if(destination==='Settings')settingsTab='Profile'
 page=destination
 render()
 scrollTo(0,0)
 $('main').focus({preventScroll:true})
}

function render(){
 redrawMap=null
 if(!S.user){root.innerHTML=landing();return}
 const views={Overview:home,Workouts:workouts,Exercises:library,Anatomy:anatomy,Coaches:coaches,Nutrition:nutrition,Research:library,Progress:progress,Trainer:trainer,Notifications:notifications,Settings:settings}
 if(S.user.role==='admin')views.Admin=admin
 compare=compare.filter(id=>item(id)?.published)
 if(!views[page])page='Overview'
 // Keep the live status and its dismissal timer through in-app navigation.
 const status = $('header .status-slot')
 root.innerHTML=ui.workspace(S.user, Object.keys(views), page, views[page]())
 if(status) $('header .status-slot').replaceWith(status)
 if(page==='Anatomy'&&$('canvas')){
   const muscles=cat('muscle')
   redrawMap=atlas($('canvas'),group,g=>{group=g;$('#parts').innerHTML=parts()},muscles,showMuscle,muscles.find(m=>m.id===muscleId))
 }
}
function home(){
 return ui.dashboard({
   user:S.user, groups, days, today, weekday:weekday(), sessions:log('session'),
   plan:log('plan')[0], foods:log('food'), threads:S.threads,
   exercises:cat('exercise'), articles:cat('article').reverse()
 })+insights.widgets(S,log('session'),log('food'),cat('exercise'),today())
}
function results(items){return grid(empty(items.map(x=>card(tag(x.group||x.type||item(x.id).kind)+heading(x.name,x.equipment||x.author||x.location||'')+btn('View details →','detail',x.id,'plain'))).join(''),'No matches. Try another search.'))}
function library(){
 const saved=new Set(log('favorite').map(x=>x.ref))
 const recent=log('recent').map(x=>x.ref)
 if(page==='Exercises')return libraryUI.exercises(cat('exercise'),cat('muscle'),groups,filter,saved,recent,compare)
 return research.papers(cat('article'),groups,filter,saved,recent)
}
function details(id){
 const entry=item(id)
 if(!entry?.published)throw Error('This item is no longer available.')
 const {kind,data:x}=entry
 const fav=log('favorite').find(y=>y.ref===id)
 if(kind==='muscle')return showMuscle(id)
 if(kind==='coach'){group=x.group;return navigate('Coaches')}
 if(kind==='article')return dialog(x.name,research.article({...x,id},cat('article'),cat('exercise'),cat('coach'),fav))
 if(kind==='exercise')return dialog(x.name,libraryUI.exerciseDetail({...x,id},cat('exercise'),cat('muscle'),cat('article'),fav,compare))
 const related=cat('exercise').filter(y=>y.id!==id&&(!x.group||y.group===x.group))
 dialog(x.name,stack(row(tag(x.group||kind)+btn(fav?'★ Saved':'☆ Save','fav',id))+
 Object.entries(x).filter(([k])=>!['name','group','url','keywords','prompt'].includes(k)).map(([k,v])=>'<div><small class="over">'+esc(k)+'</small>'+esc(v)+'</div>').join('')+
 (x.url?.startsWith('https://')?'<a rel="noopener noreferrer" target="_blank" href="'+esc(x.url)+'">Original publication ↗</a>':'')+
 row((x.group?primary(x.group+' coach','coach',x.group):'')+go('Research')+go('Workouts'))+heading('Related exercises')+row(related.slice(0,4).map(y=>btn(y.name,'detail',y.id)).join(''))))
}
function parts(){
 const all=cat('muscle'), saved=new Set(log('favorite').map(x=>x.ref))
 const current=all.filter(x=>x.group===group)
 const favorites=all.filter(x=>saved.has(x.id))
 return heading(group,current.length+' anatomy entries')+
   row(groups.map(g=>btn(g,'group',g,g===group?'active':'')).join(''))+'<hr>'+
   row(current.map(x=>btn(x.name,'detail',x.id)).join(''))+
   (favorites.length?'<hr><h3>Saved muscles</h3>'+row(favorites.map(x=>btn('★ '+x.name,'detail',x.id)).join('')):'')
}
function anatomy(){
 const muscle=cat('muscle').find(m=>m.id===muscleId)
 const map=card(heading('Movement map','Schematic 3D model · approximate surface landmarks. Drag to rotate and move vertically. Shift-drag to pan.')+
   '<canvas aria-label="Rotating schematic. Use the category and muscle buttons for a text alternative."></canvas><output></output>'+
   row(['Front','Back','−','+','Reset'].map(v=>'<button data-view="'+v+'">'+v+'</button>').join('')))
 if(muscle)return libraryUI.musclePage(muscle,cat('exercise'),cat('article'),log('favorite').some(x=>x.ref===muscleId))+map
 return '<div class="two">'+map+'<div class="card" id="parts">'+parts()+'</div></div>'
}
function coaches(){
 const coach=cat('coach').find(x=>x.group===group)
 return row(groups.map(g=>btn(g,'coach',g,g===group?'active':'')).join(''))+card((coach?coachUI.coachPanel(coach,profile()):heading(group+' Coach'))+
 (coach?stack(form('chat',field('question','Ask about technique, anatomy, options or recovery','','text','required maxlength="700"'),'Ask coach')+
 row(go('Exercises')+go('Research')+go('Workouts'))+log('chat').filter(x=>x.group===group).map(x=>'<div class="line"><b>'+esc(x.question)+'</b><div class="bubble">'+esc(x.reply)+'</div>'+row((Array.isArray(x.refs)?x.refs.filter(r=>item(r)?.published).map(r=>btn(item(r).data.name,'detail',r)).join(''):'')+(x.route?btn('Switch to '+x.route,'coach',x.route):'')+remove(x.id))+'</div>').join('')):'Coach disabled.'))
}
const remove=id=>btn('Delete','remove',id,'plain bad')
const profile=()=>S.user.profile
function setup(){
 dialog('Build your week',account.setupForm(S.user))
}
function workouts(){
 return row(primary('Generate plan','setup')+go('Progress'))+empty(log('plan').map(p=>card(heading(p.name,p.reason)+insights.breakdown(p.rows,cat('exercise'))+row(btn('Edit','edit',p.id)+btn('Duplicate','duplicate',p.id)+remove(p.id))+days.map(day=>{
 const list=p.rows.filter(r=>r.day===day)
 return list.length?'<div class="line"><div class="spread"><b>'+day+'</b>'+btn('Log session','session',p.id+'-'+day)+'</div>'+list.map(r=>'<p>'+esc(r.name)+' · '+esc(r.sets)+' × '+esc(r.reps)+' · '+esc(r.rest)+'s rest</p>').join('')+'</div>':''
 }).join(''))).join(''),'Generate your first plan, then edit exercises and log sessions.')
}
function editor(){
 const names=cat('exercise').map(x=>x.name)
 dialog(mode==='plan'?'Review plan':'Record session',form('editor',field('name','Title',draft.name,'text','required')+(mode==='session'?field('date','Session date',draft.date,'date','required max="'+today()+'"'):'')+
 draft.rows.map((r,i)=>card(row(select('day'+i,'Day',days,r.day)+select('exercise'+i,'Movement',[...new Set([...names,r.name])],r.name))+
 row(...[ ['sets','reps','rest','kg'].map(k=>field(k+i,k==='rest'?'Rest (s)':k,r[k],'number','required min="'+(['sets','reps'].includes(k)?1:0)+'" max="1000" step="'+(k==='kg'?0.1:1)+'"')).join('') ])+(mode==='session'?btn('Separate sets','splitSets',i):'')+btn('Remove','drop',i,'plain bad'))).join('')+
 btn('+ Add exercise','add'),mode==='plan'?'Save plan':'Save session'))
}
function readEditor(){
 const f=new FormData(modal.querySelector('form'))
 draft.name=f.get('name')
 if(mode==='session')draft.date=f.get('date')
 draft.rows=draft.rows.map((r,i)=>({name:f.get('exercise'+i),day:f.get('day'+i),...Object.fromEntries(['sets','reps','rest','kg'].map(k=>[k,+f.get(k+i)]))}))
}
const macros=meals.macros
function nutrition(){
 const foods=[...cat('food'),...log('custom')],date=filter.date||today()
 const entries=log('food').filter(x=>x.date===date)
 const total=k=>entries.reduce((a,x)=>a+Number(x[k]),0).toFixed(1)
 return card(heading('Food diary','Estimated totals from portions logged. No individual intake targets.')+form('filter',field('date','View day',date,'date','required'),'View diary')+'<hr>'+grid(macros.map(k=>'<div>'+tag(k==='kcal'?k:k+' (g)')+'<strong class="stat">'+total(k)+'</strong></div>').join(''))+
 entries.map(x=>'<div class="spread line">'+esc(x.meal)+' · '+esc(x.name)+' · '+esc(x.grams)+' g'+remove(x.id)+'</div>').join(''))+
 card(heading('Log a food')+form('food',field('name','Food','','search','list="foods" required')+'<datalist id="foods">'+foods.map(x=>'<option value="'+esc(x.name)+'"></option>').join('')+'</datalist>'+row(select('meal','Meal',meals.fields)+field('grams','Grams',100,'number','min="1" max="3000" required'))+field('date','Date',date,'date','required'),'Log food')+'<br>'+btn('Create custom food','custom')+'<p>Starter values per 100 g · <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a>. Check product labels.</p>'+row(foods.map(x=>btn(x.name,'chooseFood',x.name)).join('')))+
 meals.calendar(date,log('meal'),cat('recipe'),foods,profile())
}
function rowOfRecords(best){
 const records=Object.entries(best).map(([k,v])=>tag(k+' · '+v+' kg'))
 return records.length?row(records.join('')):''
}
function progress(){
 const sessions=log('session').sort((a,b)=>b.date.localeCompare(a.date))
 const volume=x=>x.rows.reduce((t,r)=>t+r.sets*r.reps*r.kg,0)
 const max=Math.max(1,...sessions.map(volume))
 const best=Object.create(null)
 sessions.forEach(x=>x.rows.forEach(r=>best[r.name]=Math.max(best[r.name]||0,+r.kg)))
 const dates=new Set(sessions.map(s=>s.date))
 const milestones=[1,5,10,25,50].map(n=>{
   const label=n===1?'1 day':n+' days'
   return dates.size>=n?'<em>✓ '+label+'</em>':tag(label)
 }).join('')
 return card(heading('Milestones','40 XP per distinct training day. Rest days never subtract points.')+row(milestones))+
 insights.comparePeriods(sessions,today(),filter)+
 card(heading('Session history','External volume = sets × reps × load in kg. Bodyweight movements count as zero external load.')+empty(sessions.map(x=>'<div class="line"><div class="spread"><b>'+esc(x.date)+' · '+esc(x.name)+'</b>'+volume(x).toFixed(1)+' kg'+remove(x.id)+'</div><div class="bar" style="width:'+100*volume(x)/max+'%"></div>'+x.rows.map(r=>'<div>'+esc(r.name)+' · '+esc(r.sets)+' × '+esc(r.reps)+' at '+esc(r.kg)+' kg</div>').join('')+'</div>').join(''),'Log a workout to see your history.'))+
 card(heading('Heaviest recorded loads')+empty(rowOfRecords(best),'Log your first session to see recorded loads here.'))+
 card(heading('Private check-ins')+form('measurement',row(field('date','Date',today(),'date','required')+field('name','Measurement or training note','','text','required')),'Save check-in')+log('measurement').map(x=>'<div class="line spread">'+esc(x.date)+' · '+esc(x.name)+remove(x.id)+'</div>').join(''))
}
function trainer(){
 return studio.trainer(S,cat('trainer')[0])
}
function notifications(){
 if(profile().updates==='No')return card('Updates are disabled in Settings.')
 const last=log('read')[0]?.created||0
 const scheduled=log('plan')[0]?.rows.filter(r=>r.day===weekday())||[]
 const reminder=scheduled.length&&!log('session').some(x=>x.date===today())?card(heading('Today’s plan',scheduled.length+' movements scheduled. Adjust your plan if you need rest.')+go('Workouts')):''
 return reminder+card(heading('Local updates','Updates are refreshed when you reload.')+row(btn('Mark all read','read')+btn('Refresh','refresh'))+
 empty([...S.notices,...S.threads.map(x=>({...x,created:x.changed||x.created,body:(x.kind==='appointment'?x.status+' · ':'')+studio.localText(x.body)})),...log('session').map(x=>({...x,body:'Session recorded · '+x.name}))].sort((a,b)=>b.created-a.created).map(x=>'<div class="line">'+(x.created>last?tag('New'):'')+' '+esc(x.body)+'</div>').join('')))
}
function settings(){
 return account.settings(S,settingsTab)
}
const schemas={article:'name author type group topics detail limitations application references doi url',exercise:null,food:'name kcal protein carbs fat fiber source',recipe:'name ingredients detail',muscle:null,coach:'name group prompt keywords avatar',trainer:'name detail'}
function admin(){
 return card(heading('Local system','Demo AI only · billing disabled')+row([S.users.length+' accounts',cat('exercise').length+' exercises',cat('article').length+' articles',S.threads.length+' inbox records'].map(tag).join(''))+'<hr>'+row(S.usage.map(x=>tag(x.coach+' · '+x.total+' questions')).join('')))+
 studio.adminPanel(S,filter.accounts)+
 card(heading('Manage content')+form('filter',select('kind','Collection',Object.keys(schemas),filter.kind),'Open collection')+'<hr>'+(!['coach','trainer'].includes(filter.kind)?btn('+ Create','content',filter.kind||'article'):'')+S.catalog.filter(x=>x.kind===(filter.kind||'article')).map(x=>'<div class="line spread">'+esc(x.data.name)+tag(x.published?'Published':'Disabled / draft')+btn('Edit','content',x.id)+'</div>').join(''))
}
let editing
function content(v){
 editing=item(v)||{kind:v,data:{},published:0}
 const {kind,data:d,published}=editing
 const fields=['muscle','exercise'].includes(kind)
   ? libraryUI.editor(kind,d,S.catalog.filter(c=>c.kind==='muscle'),groups,S.catalog.filter(c=>c.published&&c.kind==='article'))
   : schemas[kind].split(' ').map(k=>k==='avatar'?select(k,'Default portrait',['Mira','Theo'],d[k]):k==='group'?select(k,k,kind==='article'?['All',...groups]:groups,d[k]):['detail','prompt','ingredients','limitations','application','references'].includes(k)?area(k,k,d[k]):field(k,k,d[k],macros.includes(k)?'number':'text',macros.includes(k)?'min="0" step="any" required':['topics','doi','fiber'].includes(k)?'':'required')).join('')
 dialog('Edit '+kind,form('content',fields+select('status','Visibility',['Published','Disabled / draft'],published?'Published':'Disabled / draft'),'Save content')+(editing.id&&!['coach','trainer'].includes(kind)?btn('Delete content','destroy','','bad'):''))
}
document.addEventListener('visibilitychange',backgroundCheck)
window.addEventListener('popstate',followLocation)
window.addEventListener('resize',()=>redrawMap?.())
window.addEventListener('pageshow',e=>{ if(e.persisted)backgroundCheck() })
setInterval(backgroundCheck,30000)
modal.addEventListener('close',()=>{ if(!modal.open)modal.replaceChildren() })
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,v}=b.dataset,id=+v
 try{
 switch(a){
 case 'retry':root.innerHTML='<main class="boot" role="status">Loading MuscleNova…</main>';await refresh();break
 case 'menu':toggleMenu(true);break
 case 'dismiss':toggleMenu(false);break
 case 'go':navigate(v);break
 case 'login':case 'register':case 'recover':case 'changePassword':auth(a);break
 case 'reveal':{
   const input=document.getElementById(b.getAttribute('aria-controls'))
   const show=input.type==='password'
   input.type=show?'text':'password'
   b.textContent=show?'Hide':'Show'
   b.setAttribute('aria-pressed',String(show))
   break
 }
 case 'section':
   if(v==='Security') {
     await checkSession()
     if(!S.user)return
   }
   settingsTab=v
   render()
   $('.settings nav [aria-current]').focus({preventScroll:true})
   break
 case 'logoutOthers':await change(a,{},'Other sessions ended');break
 case 'logout':if($('#navigation.open'))toggleMenu(false);await change(a,{},'Signed out');break
 case 'close':modal.close();break
 case 'reset':filter={};render();break
 case 'avatar':await change('profile',{data:{['avatar'+group]:v}});break
 case 'suggest':$('[name=question]').value=v;$('[name=question]').focus();break
 case 'coach':group=v;navigate('Coaches');break
 case 'group':group=v;render();break
 case 'browseMuscle':{
   const muscle=item(id)?.data.name
   navigate('Exercises',{muscle})
   break
 }
 case 'detail':
 await request('save',{kind:'recent',data:{ref:id}})
 if(await refresh())details(id)
 break
 case 'fav':{
 const old=log('favorite').find(x=>x.ref===id)
 if(old)await request('remove',{id:old.id});else await request('save',{kind:'favorite',data:{ref:id}})
 if(await refresh() && id!==muscleId)details(id);break}
 case 'pick':compare=compare.includes(id)?compare.filter(x=>x!==id):[...compare,id];modal.close();render();break
 case 'compare':dialog('Compare movements',libraryUI.comparison(compare.map(i=>({...item(i).data,id:i})),cat('muscle')));break
 case 'setup':setup();break
 case 'edit':case 'duplicate':case 'session':{
 const [ref,day]=v.split('-')
 draft=structuredClone(log('plan').find(x=>x.id===+ref))
 mode=a==='session'?'session':'plan'
 if(a!=='edit')delete draft.id
 if(a==='duplicate')draft.name+=' copy'
 if(day){draft.rows=draft.rows.filter(x=>x.day===day);draft.date=today()}
 editor();break}
 case 'compact':await change('profile',{data:{layout:profile().layout==='Compact'?'Full':'Compact'}});break
 case 'splitSets':{
   readEditor()
   const r=draft.rows[id]
   if(!Number.isInteger(r.sets)||r.sets<2||draft.rows.length+r.sets>81)throw Error('Enter two or more sets, with at most 80 rows in total.')
   draft.rows.splice(id,1,...Array.from({length:r.sets},()=>({...r,sets:1})))
   editor();break}
 case 'add':case 'drop':readEditor()
 if(a==='drop')draft.rows.splice(id,1)
 else draft.rows.push({name:cat('exercise')[0].name,day:draft.rows.at(-1)?.day||weekday(),sets:1,reps:8,rest:90,kg:0})
 editor();break
 case 'remove':if(confirm('Delete this record?'))await change('remove',{id},'Deleted');break
 case 'week':filter.date=v;render();break
 case 'newMeal':case 'editMeal':case 'copyMeal':{
   const x=a==='newMeal'?item(id)?.data||{}:{...log('meal').find(m=>m.id===id)}
   if(a==='copyMeal'){delete x.id;delete x.date}
   dialog('Plan a meal',meals.mealForm(x,filter.date||today()));break}
 case 'logMeal':{
   const x=log('meal').find(m=>m.id===id)
   const totals=meals.nutrients(x,[...cat('food'),...log('custom')])
   if(!totals)throw Error('Check ingredient names and quantities.')
   filter.date=x.date
   await save('food',{...totals,name:x.name,date:x.date,meal:x.meal||'Meal'});break}
 case 'chooseFood':$('[data-f="food"] input').value=v;break
 case 'custom':dialog('Custom food · per 100 g',form('custom',field('name','Name','','text','required')+macros.map(k=>field(k,k,'','number','required min="0" step="any"')).join(''),'Save food'));break
 case 'reply':dialog('Client response',studio.replyForm(id,log('plan')));break
 case 'manage':dialog('Manage account',studio.accountForm(S.users.find(u=>u.id===id)));break
 case 'book':dialog('Reserve appointment',studio.booking(S.slots.find(s=>s.id===id)));break
 case 'unslot':await change('slot',{id},'Time withdrawn');break
 case 'sharing':await change('sharing',{share:!S.sharing},S.sharing?'Sharing disabled':'Training history shared');break
 case 'importPlan':draft=structuredClone(S.threads.find(x=>x.id===id).plan);mode='plan';editor();break
 case 'decision':await change('decision',{id:+v.split('-')[0],status:v.split('-')[1]});break
 case 'content':content(v);break
 case 'destroy':if(confirm('Permanently delete this content?'))await change('content',{kind:editing.kind,id:editing.id,remove:true});break
 case 'read':await save('read',{});break
 case 'refresh':await refresh();break
 case 'deleteAccount':dialog('Delete account',form('close',field('password','Confirm password to permanently delete','','password','required'),'Permanently delete'));break
 case 'export':{
 const snapshot=await request('state')
 if(!snapshot.user){signedOut('Session ended');return}
 const { user, entries, threads } = snapshot
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({user,entries,threads:threads.filter(x=>x.client===user.id&&x.kind!=='note')},null,2)],{type:'application/json'}))
 link.download='MuscleNova.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);break}
 }
 }catch(err){showError(err.message)}
})
document.addEventListener('keydown',e=>{
 const panel=$('#navigation.open')
 if(!panel||modal.open)return
 if(e.key==='Escape')toggleMenu(false)
 if(e.key!=='Tab')return
 const controls=panel.querySelectorAll('button')
 const first=controls[0],last=controls[controls.length-1]
 if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus() }
 else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus() }
})
matchMedia('(max-width:980px)').addEventListener('change',()=>{
 if($('#navigation.open'))toggleMenu(false)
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
 case 'recover':case 'changePassword':
   if(d.confirm!==d.password)throw Error('The new passwords do not match.')
   delete d.confirm
   await change(f,d,'Password updated')
   auth('login')
   modal.querySelector('.account-form>p').textContent='Password updated. Sign in with your new password.'
   break
 case 'close':await change(f,d,'Account deleted');break
 case 'training':case 'profile':
   if(f==='training'&&!days.some(day=>d[day]))throw Error('Choose at least one training day.')
   await change('profile',{data:d},f==='training'?'Preferences saved':'Profile saved')
   scrollTo(0,0)
   break
 case 'search':{
   const exercises=libraryUI.filterExercises(cat('exercise'),cat('muscle'),{q:d.q})
   const other=S.catalog.filter(x=>x.published&&x.kind!=='exercise'&&JSON.stringify(x.data).toLowerCase().includes(d.q.toLowerCase()))
   dialog('Search results',results([...other.map(x=>({...x.data,id:x.id})),...exercises]))
   break
 }
 case 'filter':filter=d;render();break
 case 'chat':await save('chat',{group,...d});break
 case 'setup':draft=generate(d,cat('exercise'));mode='plan'
 await request('profile',{data:d});if(await refresh())editor();break
 case 'editor':readEditor();if(!draft.rows.length)throw Error('Add a movement first.')
 page='Workouts';await save(mode,draft,draft.id);break
 case 'food':{
 const x=[...cat('food'),...log('custom')].find(x=>x.name===d.name)
 if(!x)throw Error('Choose a listed food or create one first.')
 for(const k of macros)d[k]=Number(x[k])*Number(d.grams)/100
 filter.date=d.date;await save(f,d);break}
 case 'diet':await change('profile',{data:d});break
 case 'meal':{
   const id=+d.id||undefined
   delete d.id
   d.servings=+d.servings
   filter.date=d.date
   await save('meal',d,id);break}
 case 'measurement':case 'custom':await save(f,d);break
 case 'accounts':filter.accounts=d.q;render();break
 case 'slot':await change(f,{starts:new Date(d.starts).getTime()});break
 case 'client':await change(f,{id:+d.id,stage:d.stage,trainer:+d.trainer||null});break
 case 'manage':await change(f,{id:+d.id,role:d.role,suspended:d.status==='1',password:d.password});break
 case 'contact':{
   if(d.kind==='appointment'&&!d.when&&!d.slot)throw Error('Choose an appointment time.')
   if(d.plan&&d.kind!=='assignment')throw Error('Select assignment to attach a plan.')
   const plan=d.plan?log('plan').find(x=>x.id===+d.plan):undefined
   await change(f,{kind:d.kind,body:(d.when?new Date(d.when).toISOString()+' · ':'')+d.body,client:+d.client||null,slot:+d.slot||null,plan})
   break}
 case 'content':{
 const published=d.status==='Published';delete d.status
 let targets
 if(['muscle','exercise'].includes(editing.kind))d.readingIds=new FormData(e.target).getAll('readingIds').map(Number)
 if(editing.kind==='exercise'){
   const fields=new FormData(e.target)
   targets={primary:Number(d.primary),secondary:fields.getAll('secondary').map(Number),related:fields.getAll('related').map(Number)}
   delete d.primary
   delete d.secondary
   delete d.related
 }
 await change(f,{kind:editing.kind,id:editing.id,data:d,published,targets});break}
 }
 }catch(err){showError(err.message)}finally{
   if(button){button.disabled=false; button.removeAttribute('aria-busy')}
 }
})
refresh().then(followLocation).catch(e=>showError(e.message))
