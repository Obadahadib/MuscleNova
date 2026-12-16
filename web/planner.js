export const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const splits={
  'Full body':['Legs Chest Back Shoulders Arms'],
  'Upper / lower':['Chest Back Shoulders Arms','Legs'],
  'Push / pull / legs':['Chest Shoulders Arms','Back Arms','Legs'],
  'Body part':['Chest','Back','Legs','Shoulders','Arms']
}
const focus={
  Strength:'Compound',Hypertrophy:'Isolation','General fitness':'Compound'
}
const reminders={
  Strength:'Compare technique at the same load before changing resistance.',
  Hypertrophy:'Review the weekly set distribution with a qualified coach before adding work.',
  Consistency:'Repeat a manageable schedule, leaving time for rest.',
  'General fitness':'Build familiarity with different movement patterns.',
  'Muscle maintenance':'Use your session history to keep familiar movements consistent.'
}
const names=s=>(s||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
export function candidates(profile,exercises){
  const avoid=names(profile.avoid),prefer=names(profile.prefer)
  const match=(list,x)=>list.some(s=>x.name.toLowerCase().includes(s))
  const score=x=>10*Number(match(prefer,x))+Number(x.type===focus[profile.goal])
  return exercises.filter(x=>(!profile.equipment||profile.equipment==='All'||x.equipment===profile.equipment||x.equipment==='Bodyweight')&&
    !(profile.place==='Home'&&x.equipment==='Machine')&&!match(avoid,x)&&
    (profile.experience!=='Beginner'||x.difficulty==='Beginner')).sort((a,b)=>score(b)-score(a))
}
export function generate(profile,exercises){
  const {split,priority,equipment,duration,experience}=profile
  const selected=days.filter(day=>profile[day])
  const available=candidates(profile,exercises)
  const rows=[]
  selected.forEach((day,i)=>{
    const parts=splits[split]||splits['Full body']
    const custom=profile['focus'+day]
    const rule=split==='Custom'?custom&&custom!=='All'?custom:splits['Full body'][0]:parts[i%parts.length]
    const pool=rule.split(' ').sort((a,b)=>Number(b===priority)-Number(a===priority))
    const choices=pool.flatMap(g=>{
      const group=available.filter(x=>x.group===g)
      const preferred=group.filter(x=>names(profile.prefer).some(n=>x.name.toLowerCase().includes(n)))
      const poolForDay=preferred.length?preferred:group
      return poolForDay.length?[poolForDay[i%poolForDay.length]]:[]
    })
    const list=[...new Set([...choices,...available.filter(x=>pool.includes(x.group))])].slice(0,Math.floor(+duration/7))
    if(!list.length)throw Error('No matching exercises for '+day+'. Adjust equipment or exclusions.')
    for(const x of list)rows.push({day,name:x.name,sets:experience==='Beginner'?1:2,reps:8,rest:90,kg:0})
  })
  if(!rows.length)throw Error('Choose at least one training day.')
  return {name:split+' · '+profile.goal,rows,reason:'Uses your selected days, '+equipment.toLowerCase()+' equipment and '+duration+' minute time budget. '+priority+' is listed first when available. '+(reminders[profile.goal]||'')+' Review this example with a qualified coach.'}
}
