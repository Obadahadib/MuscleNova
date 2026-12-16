import {btn,esc} from './ui.js'

export const macros=['kcal','protein','carbs','fat']
export const fields=['Breakfast','Lunch','Dinner','Snack']
export function shopping(meals){
  const grams=new Map(),notes=[]
  for(const meal of meals){
    const portions=Number(meal.servings)||1
    for(const line of String(meal.ingredients||'').split('\n').map(l=>l.trim()).filter(Boolean)){
      const match=/^(\d{1,4}(?:\.\d{1,2})?)\s*g\s+(.+)$/i.exec(line)
      if(!match||!Number(match[1])){notes.push((portions>1?portions+' × ':'')+line);continue}
      const name=match[2].trim().toLowerCase()
      grams.set(name,(grams.get(name)||0)+Number(match[1])*portions)
    }
  }
  return {grams,notes}
}
export function nutrients(meal,foods){
  const {grams,notes}=shopping([meal])
  if(!grams.size||notes.length)return null
  const totals={grams:0,kcal:0,carbs:0,protein:0,fat:0}
  for(const [name,quantity] of grams){
    const matches=foods.filter(x=>x.name.toLowerCase()===name)
    if(matches.length!==1)return null
    totals.grams+=quantity
    for(const k of macros)totals[k]+=Number(matches[0][k])*quantity/100
  }
  return totals
}
const summary=x=>x?`${x.kcal.toFixed(1)} kcal · ${x.protein.toFixed(1)} g protein · ${x.carbs.toFixed(1)} g carbs · ${x.fat.toFixed(1)} g fat`:'Totals unavailable. Use grams and exact food names for each line.'
export function offset(date,n){
  const d=new Date(date+'T12:00Z')
  d.setUTCDate(d.getUTCDate()+n)
  return d.toISOString().slice(0,10)
}
export function monday(date){
  return offset(date,-((new Date(date+'T12:00Z').getUTCDay()+6)%7))
}
const nice=date=>new Date(date+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
export function mealForm(x,date){
  return `<form data-f="meal">
    ${x.date?`<input type="hidden" name="id" value="${x.id}">`:''}
    <div class="row"><label>Day<input name="date" type="date" required value="${esc(x.date||date)}"></label>
    <label>Meal<select name="meal">${fields.map(f=>'<option '+(x.meal===f?'selected':'')+'>'+f+'</option>').join('')}</select></label></div>
    <label>Meal idea<input required maxlength="200" name="name" value="${esc(x.name)}"></label>
    <label>Servings<input type="number" min="1" max="20" required name="servings" value="${esc(x.servings||1)}"></label>
    <label>Ingredients per serving<textarea name="ingredients" maxlength="2500" placeholder="60 g Blueberries, raw">${esc(x.ingredients)}</textarea></label>
    <small>Use one line per ingredient, for example “60 g Blueberries, raw”. Other lines appear as shopping notes.</small>
    <button class="primary">Save meal</button></form>`
}
export function calendar(date,meals,recipes,foods,profile){
  const start=monday(date)
  const week=Array.from({length:7},(_,i)=>offset(start,i))
  const planned=meals.filter(x=>week.includes(x.date))
  const {grams,notes}=shopping(planned)
  const items=[...Array.from(grams,([k,v])=>Number(v.toFixed(2))+' g '+k),...notes]
  const preferences=[profile.preferences,profile.allergies].filter(Boolean).join(' · ')
  return `<div class="spread"><h2>Meal planner</h2>${btn('+ Plan a meal','newMeal','','primary')}</div>
    <section class="card"><div class="spread">${btn('Previous week','week',offset(date,-7))}<b>${nice(start)} – ${nice(week[6])}</b>${btn('Next week','week',offset(date,7))}</div>
    <div class="meal-week">${week.map((d,i)=>`<button data-a="week" data-v="${d}" class="${date===d?'active':''}"><small>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small><b>${Number(d.slice(-2))}</b><small>${planned.filter(x=>x.date===d).length}×</small></button>`).join('')}</div>
    <p>Select a day to see its diary. Counts show planned meals.</p>
    ${planned.length?planned.sort((a,b)=>a.date.localeCompare(b.date)||fields.indexOf(a.meal)-fields.indexOf(b.meal)).map(x=>{
      const totals=nutrients(x,foods)
      return `<div class="line"><small>${nice(x.date)} · ${esc(x.meal||'Meal')} · ${esc(x.servings||1)} serving(s)</small>
        <h3>${esc(x.name)}</h3><p>${summary(totals)}</p><div class="row">
        ${totals?btn('Log planned portions','logMeal',x.id):''}${btn('Edit meal','editMeal',x.id)}${btn('Copy','copyMeal',x.id)}${btn('Delete','remove',x.id,'plain bad')}</div></div>`
    }).join(''):'<p>No meals scheduled for this week.</p>'}
    <hr><h3>Weekly shopping list</h3>${items.length?'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>Plan a recipe to combine ingredients here.</p>'}</section>
    <h2>Recipes</h2><p>Estimates per serving use the current food list. Check labels and ingredients yourself. No allergy screening.</p>
    ${preferences?'<div class="tip">'+esc(preferences)+'</div>':''}
    <div class="grid">${recipes.map(x=>`<section class="card"><h3>${esc(x.name)}</h3>
      <p>${summary(nutrients({...x,servings:1},foods))}</p><details><summary>Ingredients and method</summary>
      <p class="bubble">${esc(x.ingredients)}</p><p>${esc(x.detail)}</p></details>${btn('Plan recipe','newMeal',x.id)}</section>`).join('')}</div>
    <section class="card"><h2>Food preferences</h2>
      <form data-f="diet"><label>Preferences<input name="preferences" maxlength="500" value="${esc(profile.preferences)}"></label>
      <label>Allergy notes · fictional only<input name="allergies" maxlength="500" value="${esc(profile.allergies)}"></label>
      <button>Save food preferences</button></form><hr>
      <h3>Reading supplement claims</h3><p>Supplements add ingredients to a diet. Evidence varies by product and population. Adult studies cannot establish safety for younger athletes. Products can interact with medicines or contain undeclared ingredients. Talk with a qualified healthcare professional about concerns.</p>
      <a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/" target="_blank" rel="noreferrer">NIH evidence and risks ↗</a></section>`
}
