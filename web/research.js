import {btn,esc,empty} from './ui.js'

const topics=x=>(x.topics||'Resistance training').split(',').map(t=>t.trim()).filter(Boolean)
const menu=(key,label,values,current)=>`<label>${label}<select name="${key}">
  ${['All',...new Set(values.filter(Boolean))].map(x=>`<option ${current===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
const fits=(key,value)=>!key||key==='All'||key===value
export function papers(list,groups,f,saved,recent){
  const found=list.filter(x=>JSON.stringify(x).toLowerCase().includes((f.q||'').trim().toLowerCase())&&
    fits(f.type,x.type)&&(!x.group||x.group==='All'||fits(f.group,x.group))&&
    topics(x).some(topic=>fits(f.topic,topic))&&
    (fits(f.saved,'All')||(f.saved==='Saved'?saved.has(x.id):recent.includes(x.id))))
  if(f.saved==='Recent')found.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id))
  return `<section class="card"><h2>Explore the evidence</h2>
    <p>Read short editorial summaries, check the population and limitations, then open the original source. General studies appear in every muscle category.</p>
    <form data-f="filter"><label>Search research<input type="search" name="q" value="${esc(f.q)}" placeholder="Author, title, keyword or DOI"></label>
    <div class="field-pairs">${menu('topic','Topic',list.flatMap(topics).sort(),f.topic)}
    ${menu('group','Muscle category',groups,f.group)}${menu('type','Type',list.map(x=>x.type),f.type)}
    ${menu('saved','Collection',['Saved','Recent'],f.saved)}</div>
    <div class="row"><button class="primary">Apply filters</button>${btn('Reset','reset')}</div></form></section>
    <h2>${found.length} of ${list.length} sources</h2><div class="grid">
    ${empty(found.map(x=>`<article class="card paper"><span class="tag">${esc(x.type)}</span>
      <h2>${esc(x.name)}</h2><p>${esc(x.author)}</p>
      <small>${esc(topics(x).join(' · '))}</small>
      <div>${btn('View details →','detail',x.id,'plain')}${saved.has(x.id)?'★':''}</div></article>`).join(''),'No matches. Try another search.')}</div>`
}
export function article(x,list,exercises,coaches,saved){
  const links=items=>items.map(y=>btn(y.name,'detail',y.id)).join('')
  const related=list.filter(y=>y.id!==x.id&&topics(y).some(t=>topics(x).includes(t)))
  const scoped=group=>!x.group||x.group==='All'||x.group===group
  const linked=exercises.filter(e=>e.readingIds?.includes(x.id))
  const examples=linked.length?linked:coaches.filter(c=>scoped(c.group)).map(c=>exercises.find(e=>e.group===c.group)).filter(Boolean)
  const section=(title,body)=>body?`<section><h3>${title}</h3><p>${esc(body)}</p></section>`:''
  return `<div class="stack"><div class="spread"><span class="tag">${esc(x.type)}</span>${btn(saved?'★ Saved':'☆ Save','fav',x.id)}</div>
    <b>${esc(x.author)}</b><small>${esc(topics(x).join(' · '))}</small>
    ${section('Findings',x.detail)}${section('Limitations',x.limitations)}${section('In practice',x.application)}
    <div class="tip">A review combines results from selected studies. Consensus statements summarize expert judgment. Neither can predict your individual outcome.</div>
    <a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">Original publication ↗</a>
    ${x.doi?`<a target="_blank" rel="noopener noreferrer" href="https://doi.org/${esc(x.doi)}">DOI · ${esc(x.doi)} ↗</a>`:''}
    ${section('References',x.references)}
    ${related.length?'<h3>Related reading</h3><div class="row">'+links(related)+'</div>':''}
    <h3>${linked.length?'Linked movements':'Explore the exercise library'}</h3><div class="row">${links(examples)}</div>
    <div class="row">${coaches.filter(c=>scoped(c.group)).map(c=>btn(c.name,'coach',c.group)).join('')}</div></div>`
}
