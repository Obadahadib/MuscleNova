export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const btn=(label,action,value='',cls='')=>`<button type="button" class="${cls}" data-a="${action}" data-v="${esc(value)}">${esc(label)}</button>`
const logo='<div class="logo"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="#174fee"/><path d="M5 25L13 10L18 21L24 10L31 25" stroke="white" fill="none" stroke-width="4"/><circle cx="27" cy="8" r="3" fill="#bcff67"/></svg>Muscle<span>Nova</span></div>'
const statusSlot = '<span class="status-slot"><span id="toast" role="status" aria-atomic="true"></span><small>Local edition</small></span>'
const icons = [
  'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'M2 9v6M6 5v14M6 12h12M18 5v14M22 9v6',
  'M3 4h7v16H3z M14 4h7v16h-7z',
  'M12 3v2M3 8h18M12 8v6L7 22M12 14l5 8',
  'M3 4h18v13H9l-6 4z M8 10h8',
  'M3 9h18Q20 21 12 21T3 9M12 8Q12 2 17 2',
  'M3 19V5L12 8L21 5V19L12 22zM12 8v14',
  'M3 20h18M5 16l5-6 4 3 6-9',
  'M5 21a7 7 0 0114 0M12 3a4 4 0 100 8 4 4 0 000-8',
  'M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 21h4',
  'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M9 16v4',
  'M3 21V3h18v18zM3 9h18M9 9v12'
]

const icon = (index, size = 21) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[index]}"/></svg>`
const tile = index => `<span class="tile">${icon(index)}</span>`
const arrow = '<span class="arrow" aria-hidden="true">→</span>'
const plural = (number, unit) => number + ' ' + unit + (number===1 ? '' : 's')

export function empty(content, message = 'Nothing here yet.') {
  return content || `<div class="empty">${icon(2,18)}<p>${esc(message)}</p></div>`
}

function spotlight(label, title, copy, action) {
  return `<section class="hero">
    <div class="hero-copy">
      <small class="over">${label}</small>
      ${title}
      <p>${esc(copy)}</p>
      ${action}
    </div>
    <img class="weight" src="weight.svg" alt="">
  </section>`
}

export function landing() {
  const benefits = [
    [1, 'Build your plan', 'Choose your training days and equipment. Swap movements and adjust sets and reps.'],
    [3, 'Learn each movement', 'Explore five muscle groups with exercise cues and local demo coaches.'],
    [7, 'Track your progress', 'Log each session and see your training history, milestones and personal records.']
  ]
  return `<main class="landing">
    <nav aria-label="Account">${logo}
      <div class="row">${statusSlot}${btn('Sign in','login','','plain')}${btn('Get started','register','','primary')}</div>
    </nav>
    ${spotlight('Strength training', '<h1>Plan your week.<br><span>Train your way.</span></h1>',
      'Create a workout that fits your schedule, learn how to move and track every session.',
      btn('Build my plan →','register','','green'))}
    <section class="benefits" aria-label="Training tools">
      ${benefits.map(([i,title,detail]) => `<article class="card">${tile(i)}<div><h2>${title}</h2><p>${detail}</p></div></article>`).join('')}
    </section>
  </main>`
}

export function workspace(user, views, current, body) {
  const links = views.map((view,i) => {
    const group = i===0 ? '<small>Training</small>' : i===8 ? '<small>Account</small>' : ''
    return `${group}<button data-a="go" data-v="${view}" ${view===current?'class="active" aria-current="page"':''}>${icon(i)}${view}</button>`
  }).join('')
  return `<aside id="navigation" aria-label="Main menu">
      <div class="spread">${logo}${btn('Close menu','dismiss','','mobile plain')}</div>
      <nav aria-label="Workspace">${links}</nav>
      ${btn('Sign out','logout')}
    </aside>
    <div class="scrim" data-a="dismiss" aria-hidden="true"></div>
    <div class="workspace">
      <header>
        <button class="mobile" data-a="menu" aria-expanded="false" aria-controls="navigation">☰ Menu</button>
        <form data-f="search" role="search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>
          <input type="search" name="q" placeholder="Search MuscleNova…" aria-label="Search MuscleNova" required>
        </form>
        <div class="row">
          ${statusSlot}
          <button data-a="go" data-v="Notifications" aria-label="Open notifications" class="bell">${icon(9)}</button>
          <button class="avatar" data-a="go" data-v="Settings" aria-label="Account settings">${esc(user.name[0].toUpperCase())}</button>
        </div>
      </header>
      <main class="stack" tabindex="-1">${current==='Overview'?'':'<h1>'+current+'</h1>'}${body}</main>
    </div>`
}

function weekCalendar(days, weekday, today, rows, completed) {
  const dates = days.map((day,i) => {
    const date = new Date()
    date.setDate(date.getDate()+i-days.indexOf(weekday))
    const done = completed.has(today(date))
    const scheduled = rows.some(x=>x.day===day)
    const state = done?'Completed':scheduled?'Scheduled':'Rest'
    return `<div class="${done?'on':''} ${day===weekday?'today':''}" ${day===weekday?'aria-current="date"':''}>
      <small>${day}</small><strong>${date.getDate()}</strong>
      <span aria-label="${state}" role="img">${done?'✓':scheduled?'●':'–'}</span>
    </div>`
  })
  return `<section class="card calendar">
    <div class="spread"><h2>Your week</h2><small><b>●</b> Scheduled &nbsp; <b>✓</b> Completed</small></div>
    <div class="days">${dates.join('')}</div>
  </section>`
}

function shortcut(index, title, label, destination) {
  return `<button class="card shortcut" data-a="go" data-v="${destination}">
    ${tile(index)}<span><strong>${title}</strong><small>${esc(label)}</small></span>${arrow}
  </button>`
}

export function dashboard({user,groups,days,today,weekday,sessions,plan,foods,threads,exercises,articles}) {
  const completed = new Set(sessions.map(s=>s.date))
  const xp = completed.size * 40
  const rows = plan?.rows || []
  const scheduled = rows.filter(r=>r.day===weekday)
  const dayCount = new Set(rows.map(r=>r.day)).size
  const article = articles[0]
  const title = !plan ? 'Plan your first week' : scheduled.length ? 'Today’s workout' : 'Recovery day'
  const subtitle = !plan ? 'Choose your training days and available equipment.' :
    scheduled.length ? plural(scheduled.length,'movement')+' · '+plan.name : 'No workout scheduled today. Take time to recharge.'
  const date = new Date().toLocaleDateString('en-GB',{weekday:'long',month:'long',day:'numeric'})
  const action = !plan ? btn('Create my plan →','setup','','green') : btn('View workouts →','go','Workouts','green')
  return `<div class="spread welcome">
      <div><small>${date}</small><h1>Hi, ${esc(user.name)}</h1></div>
      <em>Level ${1+Math.floor(xp/200)} · ${xp} XP</em>
    </div>
    ${spotlight(plan ? 'Your plan · '+plural(dayCount,'day')+' a week' : 'Getting started',
      '<h2>'+title+'</h2>', subtitle, action)}
    <div class="week">
      ${weekCalendar(days, weekday, today, rows, completed)}
      <section class="card training">
        <div class="spread"><h2>Training days</h2>${icon(7)}</div>
        <strong class="stat">${completed.size}</strong>
        <progress aria-label="Level progress" value="${xp%200}" max="200"></progress>
        <small>${200-xp%200} XP to next level</small>
      </section>
    </div>
    <div class="shortcuts">
      ${shortcut(2,'Exercise library',plural(exercises.length,'movement'),'Exercises')}
      ${shortcut(5,'Nutrition',plural(foods.filter(x=>x.date===today()).length,'food')+' logged today','Nutrition')}
      ${shortcut(8,'Trainer inbox',plural(threads.length,'update'),'Trainer')}
    </div>
    <section class="card coaches">
      <div class="spread"><h2>Muscle coaches</h2><span class="tag">Local demo</span></div>
      <p>Choose a muscle group for predefined exercise and anatomy answers.</p>
      <div class="row">${groups.map(g=>btn(g,'coach',g)).join('')}</div>
    </section>
    ${article ? `<section class="card reading">
      <small class="over">From the research library</small>
      <h2>${esc(article.name)}</h2><p>${esc(article.author)}</p>
      ${btn('View details →','detail',article.id,'plain')}
    </section>` : ''}
  `
}
