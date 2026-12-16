export const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
export function generate(profile,exercises){
 const {split,priority,equipment,avoid,duration,experience}=profile
 const selected=days.filter(day=>profile[day])
 const pools={'Full body':['Legs Chest Back Shoulders Arms'],'Upper / lower':['Chest Back Shoulders Arms','Legs'],'Push / pull / legs':['Chest Shoulders Arms','Back Arms','Legs'],'Body part':['Chest','Back','Legs','Shoulders','Arms']}
 const parts=pools[split]||pools['Full body']
 const excluded=(avoid||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
 const available=exercises.filter(x=>(equipment==='All'||x.equipment===equipment||x.equipment==='Bodyweight')&&!excluded.some(s=>x.name.toLowerCase().includes(s))&&(experience!=='Beginner'||x.difficulty==='Beginner'))
 const rows=[]
 selected.forEach((day,i)=>{
 const pool=parts[i%parts.length].split(' ').sort((a,b)=>Number(b===priority)-Number(a===priority))
 const choices=pool.flatMap(g=>available.filter(x=>x.group===g).slice(i%Math.max(1,available.filter(x=>x.group===g).length)).slice(0,1))
 const list=[...new Set([...choices,...available.filter(x=>pool.includes(x.group))])].slice(0,Math.floor(+duration/7))
 if(!list.length)throw Error('No matching exercises for '+day+'. Adjust equipment or exclusions.')
 for(const x of list)rows.push({day,name:x.name,sets:experience==='Beginner'?1:2,reps:8,rest:90,kg:0})
 })
 if(!rows.length)throw Error('Choose at least one training day.')
 return {name:split+' · '+profile.goal,rows,reason:'Uses your selected days, '+equipment.toLowerCase()+' equipment and '+duration+' minute time budget. '+priority+' is listed first when available. Start with technique and review the plan with a qualified coach.'}
}
