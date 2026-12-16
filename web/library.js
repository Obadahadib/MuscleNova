import { variations } from './variations.js'
import { btn, esc, empty } from './ui.js'

const options = (values,current) => values.map(v =>
  `<option ${v===current?'selected':''}>${esc(v)}</option>`).join('')
const link = x => btn(x.name,'detail',x.id)
const unique = values => [...new Set(values.filter(Boolean))].sort()
const mode = x => ({Dumbbells:'Free weights',Barbell:'Free weights',Kettlebell:'Free weights',Band:'Resistance band'})[x.equipment] || x.equipment
const selected = v => v && v!=='All'
const plain = v => String(v ?? '').trim().toLowerCase().replace(/[-–]/g,' ')
const support = (x,muscles) => muscles.filter(m=>x.targets?.secondary.includes(m.id))
const references = (x,muscles) => muscles.filter(m=>x.targets?.related.includes(m.id))
const label = (title,value) => `<div><dt>${esc(title)}</dt><dd>${esc(value||'Unspecified')}</dd></div>`
const tags = values => `<div class="row">${values.filter(Boolean).map(v=>`<span class="tag">${esc(v)}</span>`).join('')}</div>`

export function filterExercises(list,muscles,filter,saved,recent) {
  const words=plain(filter.q).split(/\s+/)
  const result=list.filter(x=>{
    const others=support(x,muscles)
    const area=references(x,muscles)
    const text=plain([x.name,x.group,x.muscle,x.equipment,mode(x),x.pattern,x.goal,x.type,
      x.difficulty,x.detail,...others.map(m=>m.name),...area.map(m=>m.name)].join(' '))
    if (!words.every(word=>text.includes(word))) return false
    if (selected(filter.group) && x.group!==filter.group) return false
    if (selected(filter.muscle)) {
      const match=x.muscle===filter.muscle || others.some(m=>m.name===filter.muscle)
      if (!match && !area.some(m=>m.name===filter.muscle)) return false
    }
    if (selected(filter.mode) && filter.mode!==mode(x)) return false
    if (['equipment','difficulty','pattern','goal','type'].some(k=>selected(filter[k]) && x[k]!==filter[k])) return false
    if (filter.saved==='Saved' && !saved.has(x.id)) return false
    return filter.saved!=='Recent'||recent.includes(x.id)
  })
  if (filter.saved==='Recent') result.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id))
  else if (selected(filter.muscle)) {
    const order = x => x.muscle===filter.muscle ? 0 : support(x,muscles).some(m=>m.name===filter.muscle) ? 1 : 2
    result.sort((a,b)=>order(a)-order(b))
  }
  return result
}

const symbols={
  Bodyweight:'M6 17l5-8 7 3 6-5M4 23h22M12 9l-4 3M18 12l4 7',
  Dumbbells:'M3 13v6M7 9v14M7 16h18M25 9v14M29 13v6',
  Band:'M6 23C-3 14 13 5 21 5C32 5 32 17 20 24C14 28 9 28 6 23ZM7 23C10 12 23 8 26 12',
  Machine:'M5 26h22M8 26V6h16v6M19 12h10M11 13v7h9v6M8 10h3M8 15h3'
}

function movementCard(x,saved,compare,context) {
  const symbol=symbols[x.equipment]||symbols.Dumbbells
  return `<article class="card movement">
    <div class="spread"><span class="equipment-icon"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="${symbol}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <span class="tag">${esc(x.group)}</span></div>
    <h2>${esc(x.name)}</h2>
    <p>${esc(x.muscle)} · ${esc(x.equipment)}</p>
    <small>${esc([x.difficulty,x.type,x.pattern].filter(Boolean).join(' · '))}</small>
    ${context ? '<small class="context">'+esc(context)+'</small>' : ''}
    <div class="spread">${btn('View details →','detail',x.id,'plain')}
      ${saved.has(x.id)?'<span aria-label="Saved" role="img">★</span>':''}
      ${compare.includes(x.id)?'<small>✓ Comparing</small>':''}</div>
  </article>`
}

export function exercises(list,muscles,groups,filter,saved,recent,compare) {
  const found=filterExercises(list,muscles,filter,saved,recent)
  const menus=[
    ['group','Primary category',groups],['muscle','Muscle or subdivision',unique([...muscles.map(m=>m.name),...list.map(x=>x.muscle)])],
    ['saved','Collection',['Saved','Recent']],['equipment','Equipment'],['difficulty','Difficulty'],['mode','Resistance',unique(list.map(mode))],
    ['type','Exercise type'],['pattern','Movement pattern'],['goal','Training goal']
  ]
  const controls=menus.map(([key,title,values])=>`<label>${title}<select name="${key}">
    ${options(['All',...(values||unique(list.map(x=>x[key])))],filter[key])}</select></label>`)
  const advanced=menus.slice(3).some(([key])=>selected(filter[key]))
  return `<section class="card library-tools">
    <form data-f="filter">
      <div class="query"><input type="search" name="q" aria-label="Search exercises" placeholder="Search movements or muscles" value="${esc(filter.q)}">
        <button class="primary">Apply filters</button>${btn('Reset','reset','','plain')}</div>
      <div class="filter-grid">${controls.slice(0,3).join('')}</div>
      <details class="advanced" ${advanced?'open':''}><summary>More filters</summary>
        <div class="filter-grid">${controls.slice(3).join('')}</div>
      </details>
    </form>
  </section>
  <div class="spread"><div><h2 class="count">${found.length} of ${list.length} exercises</h2>
    <small>Open a movement to save or compare it.</small></div>
    ${btn('Compare ('+compare.length+')','compare','',compare.length?'primary':'')}</div>
  <div class="grid movements">${empty(found.map(x=>{
    let context=selected(filter.muscle) ? 'Primary target' : ''
    if (selected(filter.muscle) && filter.muscle!==x.muscle) {
      context=(support(x,muscles).some(m=>m.name===filter.muscle)?'Also works · ':'Related anatomy · ')+filter.muscle
    }
    return movementCard(x,saved,compare,context)
  }).join(''),'No matches. Try another search.')}</div>`
}

const linked = (title, items) => items.length
  ? `<section><h3>${title}</h3><div class="row">${items.map(link).join('')}</div></section>` : ''
const reading = (papers,item) => linked('Linked research',papers.filter(p=>item.readingIds?.includes(p.id))) +
  linked('General training research',papers.filter(p=>
  !item.readingIds?.includes(p.id) && /10\.1136\/bjsports-2013-092952|pubmed\.ncbi\.nlm\.nih\.gov\/37414459/.test(p.url)))
const source = x => {
  const chapter=x.group==='Legs'?'11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs':
    x.name==='Erector spinae'?'11-3-axial-muscles-of-the-head-neck-and-back':'11-5-muscles-of-the-pectoral-girdle-and-upper-limbs'
  return `<a target="_blank" rel="noopener noreferrer" href="https://openstax.org/books/anatomy-and-physiology-2e/pages/${chapter}">Illustrated anatomy chapter · OpenStax</a>`
}
const star = (x,saved) => btn(saved?'★ Saved':'☆ Save','fav',x.id)
const coach = x => btn(x.group+' coach','coach',x.group,'primary')
export function musclePage(m,list,papers,saved) {
  const related=list.filter(x=>x.targets?.related.includes(m.id))
  const primary=list.filter(x=>x.targets?.primary===m.id)
  const secondary=list.filter(x=>x.targets?.secondary.includes(m.id))
  const examples=[...primary,...secondary,...related]
  return `<div class="spread">${btn('← Anatomy map','go','Anatomy')}${star(m,saved)}</div>
    <section class="muscle-banner"><small>${esc(m.group)} · ${esc(m.location)}</small>
      <h2>${esc(m.name)}</h2><p>${esc(m.detail)}</p></section>
    <section class="card"><h2>Movement and attachments</h2>
      <dl class="facts">${label('Main action',m.movement)}${label('Origin',m.origin)}${label('Insertion',m.insertion)}</dl>
      ${source(m)}</section>
    <section class="card stack"><h2>Explore exercises</h2>
      ${linked('Primary target',primary)}${linked('Supporting role',secondary)}
      ${linked('Related anatomy · no direct target implied',related)}
      ${examples.length ? `<div class="tip"><strong>Common mistake · ${esc(examples[0].name)}</strong><p>${esc(examples[0].mistake)}.</p></div>
      <div class="row">${btn('Open filtered library','browseMuscle',m.id)}${coach(m)}</div>` : '<p>No linked exercises yet.</p>'+coach(m)}
    </section>${reading(papers,m)}`
}

const videos = new Map([
  ['Seated machine row','seated-row/vid-20084688'],
  ['Seated chest press','chest-press/vid-20084687']
])
export function exerciseDetail(x,list,muscles,papers,saved,compare) {
  const primary=muscles.filter(m=>m.id===x.targets?.primary)
  const alternatives=list.filter(y=>y.id!==x.id && y.group===x.group)
    .sort((a,b)=>Number(b.muscle===x.muscle)-Number(a.muscle===x.muscle))
  const [easier,progression]=variations(x)
  const similar=alternatives.filter(y=>y.pattern===x.pattern)
  const steps=x.detail?.split(/(?<=\.)\s+|\n/).filter(Boolean)||[]
  return `<div class="stack exercise-info">${tags([x.group,x.equipment,x.difficulty])}
    <div class="row">${star(x,saved)}${btn(compare.includes(x.id)?'Remove from comparison':'Add to comparison','pick',x.id)}</div>
    <dl class="facts">${label('Movement',x.pattern)}${label('Type',x.type)}${label('Goal',x.goal)}</dl>
    ${linked('Primary muscle',primary)||'<p>'+esc(x.muscle)+'</p>'}
    ${linked('Supporting muscles',support(x,muscles))}
    ${linked('Related anatomy',references(x,muscles))}
    <section><h3>How to move</h3><ol>${steps.map(step=>'<li>'+esc(step)+'</li>').join('')}</ol>
    <div class="tip"><strong>Common mistake</strong><p>${esc(x.mistake)}</p></div></section>
    ${x.equipment==='Machine' && videos.has(x.name) ? `<a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/${videos.get(x.name)}" target="_blank" rel="noopener noreferrer">Watch a demonstration on Mayo Clinic</a>` : ''}
    <p>Practice example · 1 set of 8 easy repetitions for repeated movements. Rest at least 90 seconds or longer as needed. Breathe freely and exhale during effort. Stop if anything hurts. Ask a qualified coach to check technique and equipment fit.</p>
    ${x.demo?.startsWith('https://')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(x.demo)+'">External demonstration ↗</a>':''}
    ${easier||progression?`<section class="tip"><h3>Variations to review with a coach</h3>
      ${easier?'<p><b>Simplify</b> · '+esc(easier)+'</p>':''}
      ${progression?'<p><b>Practice control</b> · '+esc(progression)+'</p>':''}</section>`:''}
    ${linked('Same movement pattern',similar.slice(0,4))}
    ${linked('Other movements in '+esc(x.group),alternatives.filter(y=>y.pattern!==x.pattern).slice(0,3))}
    ${reading(papers,x)}<div class="row">${coach(x)}${btn('Workouts','go','Workouts')}</div></div>`
}

export function comparison(items,muscles) {
  if (!items.length) return empty('','Open exercise details to add movements.')
  const rows=[
    ['Primary',x=>x.muscle],['Supporting',x=>support(x,muscles).map(m=>m.name).join(', ')],
    ['Equipment',x=>x.equipment],['Level',x=>x.difficulty],['Type',x=>x.type],
    ['Simpler version',x=>variations(x)[0]],['Pattern',x=>x.pattern],['Goal',x=>x.goal],['Technique',x=>x.detail],['Watch for',x=>x.mistake]
  ]
  return `<p>${items.length===1?'Add a second exercise to compare.':'Compare targets, equipment and technique. Scroll sideways to see more.'}</p>
    <div class="comparison" tabindex="0"><table><thead><tr><th>Exercise</th>${items.map(x=>'<th scope="col">'+esc(x.name)+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(([name,value])=>`<tr><th scope="row">${name}</th>${items.map(x=>'<td>'+esc(value(x)||'—')+'</td>').join('')}</tr>`).join('')}
    <tr><th>Selection</th>${items.map(x=>'<td>'+btn('Remove','pick',x.id)+'</td>').join('')}</tr></tbody></table></div>`
}

export function editor(kind,d,muscles,groups,articles) {
  const readingLinks=articles.length?`<details class="targets"><summary>Link research articles</summary><div>
    ${articles.map(a=>`<label><input type="checkbox" name="readingIds" value="${a.id}" ${d.readingIds?.includes(a.id)?'checked':''}>
      ${esc(a.data.name)}</label>`).join('')}</div></details>`:''

  const input=(key,title)=>`<label>${title}<input name="${key}" required maxlength="500" value="${esc(d[key])}"></label>`
  const menu=(key,title,values)=>`<label>${title}<select name="${key}">${options([...new Set([...values,d[key]].filter(Boolean))],d[key])}</select></label>`
  const description=`<label>${kind==='muscle'?'Function':'Instructions'}<textarea name="detail" maxlength="500" required>${esc(d.detail)}</textarea></label>`
  const name=input('name','Name')
  if(kind==='muscle')return name+menu('group','Primary category',groups)+input('location','Location')+description+
    input('movement','Main movement')+input('origin','Origin')+input('insertion','Insertion')+readingLinks
  const choices=muscles.map(m=>`<option value="${m.id}" ${d.targets?.primary===m.id?'selected':''}>${esc(m.data.group+' · '+m.data.name)}${m.published?'':' (draft)'}</option>`).join('')
  const checklist=(key,title)=>`<details class="targets"><summary>${title}</summary><div>
    ${muscles.map(m=>`<label><input type="checkbox" name="${key}" value="${m.id}" ${d.targets?.[key].includes(m.id)?'checked':''}>
      ${esc(m.data.name)}${m.published?'':' (draft)'}</label>`).join('')}</div></details>`
  return name+`<label>Primary muscle<select name="primary" required><option value="">Select a muscle</option>${choices}</select></label>
    <small>The primary muscle sets the category. Choose each muscle only once.</small>`+
    checklist('secondary','Supporting muscles')+checklist('related','Related anatomy')+
    menu('equipment','Equipment',['Bodyweight','Dumbbells','Band','Machine','Barbell','Kettlebell'])+
    menu('difficulty','Difficulty',['Beginner','Intermediate','Advanced'])+
    menu('type','Exercise type',['Compound','Isolation'])+input('pattern','Movement pattern')+
    menu('goal','Training goal',['Technique','Control','Strength'])+description+input('mistake','Common mistake')+
    `<details class="targets"><summary>Variations and demonstration</summary>
      <label>Simpler variation<input name="easier" maxlength="500" value="${esc(d.easier)}"></label>
      <label>Control progression<input name="progression" maxlength="500" value="${esc(d.progression)}"></label>
      <small>Leave blank to use the movement pattern’s examples when available.</small>
      <label>Reviewed demonstration link<input type="url" name="demo" placeholder="https://" maxlength="500" value="${esc(d.demo)}"></label>
    </details>`+readingLinks
}
