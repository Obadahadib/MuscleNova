// Fixed local content. No model or remote requests.
export const specialties={
  Arms:{focus:'Elbow and wrist control',cue:'Keep the wrist aligned and the upper arm steady during curls.',topics:['triceps','biceps','forearm','elbow','wrist']},
  Shoulders:{focus:'Shoulder blade mechanics',cue:'Let the shoulder blade move with the arm. Avoid shrugging during raises.',topics:['cuff','scapular','scaption','deltoid']},
  Chest:{focus:'Pressing patterns',cue:'Use a comfortable pressing path and keep the trunk steady.',topics:['pecs','chest press','pushup','push up']},
  Back:{focus:'Pulling and trunk control',cue:'Move through the shoulders and elbows during rows without rocking the torso.',topics:['lats','rhomboid','pulldown','spine']},
  Legs:{focus:'Knee, ankle and hip coordination',cue:'Use stable support for standing drills and control the return.',topics:['hamstring','adductor','thigh','knee','calves','heel','lunge']}
}
const clean=s=>String(s||'').toLowerCase().replace(/[-‐‑]/g,' ').trim()
export function answer(catalog,group,question,profile={}){
  const list=k=>catalog.filter(c=>c.kind===k&&c.published)
  const coaches=list('coach'),coach=coaches.find(c=>c.data.group===group)
  if(!coach)throw Error('Coach unavailable')
  const q=clean(question)
  if(/pain|hurt|injur|dizz|medical|ache\b|numb|sore|swol|symptom|diagnos|fractur|strain\b|sprain|surgery|sharp|faint|medication|tendonitis|rehab/.test(q))
    return {reply:'Stop the activity and consult a qualified healthcare professional. I cannot diagnose symptoms.'}
  const items=[...list('exercise'),...list('muscle')].sort((a,b)=>b.data.name.length-a.data.name.length)
  const named=items.filter(c=>q.includes(clean(c.data.name)))
  const matches=c=>[...specialties[c.data.group].topics,...c.data.keywords.split('|')].some(w=>clean(w)&&q.split(/[^a-z]+/).some((_,i,a)=>a.slice(i).join(' ').startsWith(clean(w))))
  const topic=named[0]?.data.group||(matches(coach)?group:coaches.find(matches)?.data.group)
  if(topic&&topic!==group){
    const target=coaches.find(c=>c.data.group===topic)
    return target?{reply:'That topic belongs with the '+target.data.name+'. You can switch below.',route:topic}:{reply:'The '+topic+' Coach is currently unavailable.'}
  }
  const spec=specialties[group],inScope=c=>c.data.group===group
  const allowed=list('exercise').filter(inScope).filter(({data:x})=>!profile.equipment||profile.equipment==='All'||x.equipment===profile.equipment||x.equipment==='Bodyweight')
    .filter(({data:x})=>!clean(profile.avoid).split(',').some(s=>s.trim()&&clean(x.name).includes(s.trim())))
    .filter(({data:x})=>profile.experience!=='Beginner'||x.difficulty==='Beginner')
  const muscle=named.find(c=>c.kind==='muscle'&&inScope(c))
  const explicit=named.filter(c=>c.kind==='exercise'&&inScope(c))
  const exercises=explicit.length?explicit:allowed.sort((a,b)=>Number(b.data.muscle===muscle?.data.name)-Number(a.data.muscle===muscle?.data.name))
  const e=exercises[0],m=muscle||list('muscle').find(inScope)
  const articles=list('article').filter(c=>!c.data.group||['All',group].includes(c.data.group))
  const paper=articles.find(c=>clean(c.data.topics).split(',').some(t=>t.trim()&&q.includes(t.trim())))||articles[0]
  if(/study|studies|research|paper|evidence/.test(q)&&paper)return {reply:paper.data.name+' · '+paper.data.detail,refs:[paper.id]}
  if(/recover|rest|sleep/.test(q))return {reply:'Allow recovery between sessions. If still tired, take an extra rest day. Prioritize sleep and regular meals.',refs:articles.filter(c=>c.data.topics?.includes('Recovery')).map(c=>c.id)}
  if((/anatom|function|muscle/.test(q)||muscle&&!/exercise|technique|list|compare/.test(q))&&m)return {reply:m.data.name+' · '+m.data.location+'. '+m.data.detail+'.',refs:[m.id]}
  if(!e)return {reply:'No matching movement for your saved equipment and preferences.'}
  if(/compare|list|option/.test(q)){
    const picks=exercises.slice(0,5)
    return {reply:picks.map(({data:x})=>x.name+' — '+x.muscle+' ('+x.equipment+', '+x.difficulty+')').join('\n'),refs:picks.map(x=>x.id)}
  }
  if(/overload|progress|hypertrophy|program|plan/.test(q))return {reply:'Progressive overload means gradually changing a training demand as technique improves. '+spec.cue+' Review one change at a time with a qualified coach. Your current focus is '+(profile.goal||'technique')+'.',refs:[e.id]}
  return {reply:e.data.name+' · '+e.data.muscle+'\n'+e.data.detail+' Watch for this common mistake: '+e.data.mistake+'. '+spec.cue,refs:[e.id]}
}
