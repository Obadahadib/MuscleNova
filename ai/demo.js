export function answer(catalog,group,question){
 const list=k=>catalog.filter(c=>c.kind===k&&c.published).map(c=>c.data)
 const coach=list('coach').find(c=>c.group===group)
 if(!coach)throw Error('Coach unavailable')
 const q=question.toLowerCase()
 if(/pain|hurt|injur|dizz|medical|ache/.test(q))return {reply:'Stop the activity and consult a qualified healthcare professional. I cannot diagnose symptoms.'}
 const route=list('coach').find(c=>c.group!==group&&c.keywords.split('|').some(w=>q.includes(w)))
 if(route)return {reply:'That topic belongs with the '+route.name+'. You can switch below.',route:route.group}
 const select=k=>list(k).filter(c=>c.group===group)
 const ex=select('exercise'), muscles=select('muscle')
 const relevant=arr=>arr.find(x=>q.includes(x.name.toLowerCase()))||arr[0]
 const m=relevant(muscles),e=relevant(ex)
 if(/recover|rest/.test(q))return {reply:'Allow recovery between sessions. If still tired, take an extra rest day. Prioritize sleep and regular meals.'}
 if(/anatom|function|muscle/.test(q)&&m)return {reply:m.name+' · '+m.location+'. '+m.detail+'.'}
 if(/compare|list|option/.test(q))return {reply:ex.map(x=>x.name+' — '+x.muscle+' ('+x.equipment+')').join('\n')}
 return {reply:e?e.name+' · '+e.muscle+'\n'+e.detail+' Watch for this common mistake: '+e.mistake+'.':'No matching exercise available.'}
}
