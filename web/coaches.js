import {btn,esc} from './ui.js'

function portrait(group,style){
  const tone={Arms:'#bd7653',Chest:'#eda97b',Legs:'#925133',Shoulders:'#ce8960',Back:'#aa6744'}[group]
  const hair=style==='Mira'?'<circle cx="53" cy="21" r="13"/><path d="M22 64Q12 10 41 13Q75 11 63 65Z"/>':'<path d="M22 38Q15 9 40 14Q67 7 59 38Z"/>'
  return `<svg width="86" height="86" viewBox="0 0 84 84" aria-hidden="true">
   <rect width="84" height="84" rx="24" fill="#e1edff"/>
   <g fill="#132440">${hair}</g>
   <path fill="${tone}" d="M34 47H50V58L60 65H24L34 58Z"/>
   <path fill="#174fee" d="M6 77Q8 62 32 57Q42 70 52 57Q76 62 78 77L68 83H16Z"/>
   <path fill="#1039af" d="M17 83L21 66L28 83M66 83L63 66L56 83"/>
   <path fill="${tone}" d="M25 29Q39 29 46 21L59 31V39Q57 54 42 57Q25 54 25 36Z"/>
   <g fill="#122244"><circle cx="34" cy="36" r="1.8"/><circle cx="50" cy="36" r="1.8"/></g>
   <path d="M37 45Q42 49 47 45" stroke="#432e31" stroke-width="1.8" fill="none" stroke-linecap="round"/>
   <path stroke="#beff60" stroke-width="2.5" fill="none" d="M47 75L50 69L53 74L56 69L59 75"/></svg>`
}
export function coachPanel(coach,profile){
  const style=profile['avatar'+coach.group]||coach.avatar||'Mira'
  return `<div class="row">${portrait(coach.group,style)}<div><h2>${esc(coach.name)}</h2>
    <p>${esc(coach.focus)}</p></div></div><div class="row"><small>Portrait</small>
    ${['Mira','Theo'].map(v=>btn(v,'avatar',v,v===style?'active':'')).join('')}</div>
    <p>Local demo · predefined answers from the published catalog. No live AI.</p>
    <div class="row">${['Anatomy','Exercise options','Recovery','Research'].map(q=>btn(q,'suggest',q,'plain')).join('')}</div>`
}
