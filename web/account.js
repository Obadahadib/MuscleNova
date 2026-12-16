import { btn, esc } from './ui.js'
import { days } from './planner.js'
import { trainingOptions, selectedDays } from './preferences.js'

const nameInput = name => `<label>First name
  <input name="name" value="${esc(name)}" required maxlength="60" autocomplete="given-name"></label>`
const emailInput = email => `<label>Email
  <input name="email" type="email" value="${esc(email)}" required maxlength="254"
    autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="alex@example.test"></label>`
const submit = text => `<button class="primary">${text}</button>`
const select = (name, label, options, value) => `<label>${label}
  <select name="${name}">${options.map(option =>
    `<option ${option === value ? 'selected' : ''}>${esc(option)}</option>`).join('')}</select></label>`

function secret(key, label, create = true) {
  return `<div><label for="secret-${key}">${label}</label>
    <div class="secret"><input id="secret-${key}" name="${key}" type="password"
      autocomplete="${create ? 'new-password' : 'current-password'}" required minlength="12" maxlength="128">
      <button type="button" class="plain" data-a="reveal" aria-controls="secret-${key}"
        aria-label="Show ${label.toLowerCase()}" aria-pressed="false">Show</button>
    </div></div>`
}

const guidance = '<small>Use 12–128 characters and a unique test password.</small>'
export function authForm(action, email = '') {
  const signup = action === 'register'
  const login = action === 'login'
  const recover = action === 'recover'
  const titles = { login:'Welcome back', register:'Join MuscleNova', recover:'Reset password', changePassword:'Change password' }
  const actionLabel = signup ? 'Create account' : login ? 'Sign in' : recover ? 'Reset password' : 'Change password'
  const help = signup ? 'Create a local account with fictional details.' :
    login ? 'Sign in to your local training workspace.' :
    recover ? 'Ask the trusted operator of this computer for a one-time code. It expires in 15 minutes. No email is sent.' :
    'Changing your password signs you out of every session, including this one.'
  return {
    title: titles[action],
    body: `<div class="account-form">
      <p>${help}</p>
      <form data-f="${action}">
        ${signup ? nameInput('') : ''}
        ${action === 'changePassword' ? secret('current','Current password',false) : emailInput(email)}
        ${recover ? '<label>One-time code<input name="code" type="password" maxlength="64" required autocomplete="one-time-code"></label>' : ''}
        ${secret('password', login || signup ? 'Password' : 'New password', !login)}
        ${login ? btn('Forgot password?', 'recover', '', 'plain forgot') : guidance}
        ${recover || action === 'changePassword' ? secret('confirm', 'Confirm new password') : ''}
        ${submit(actionLabel)}
      </form>
      ${login || signup ? `<div class="switch-account">${signup ? 'Already registered?' : 'New to MuscleNova?'}
        ${btn(signup ? 'Sign in' : 'Create account', signup ? 'login' : 'register','','plain')}</div>` : ''}
      ${recover ? `<details><summary>How to get a local code</summary>
        <p>In a second terminal, open the same project folder and use the registered email in place of the example.</p>
        <code>node recovery.js alex@example.test</code>
        <p>Keep the code private. A new code replaces the previous one. Resetting signs out all sessions for that account.</p>
      </details>${btn('Back to sign in','login','','plain')}` : ''}
    </div>`
  }
}

export function trainingFields(profile) {
  const labels = {goal:'Goal', experience:'Experience', split:'Split', priority:'Priority',
    equipment:'Available equipment', duration:'Minutes'}
  const chosen = selectedDays(profile)
  return `<div class="field-pairs">${Object.entries(trainingOptions).map(([key,values]) =>
    select(key, labels[key], values, profile[key])).join('')}</div>
    <fieldset class="training-days"><legend>Training days</legend>
      <div>${days.map(day => `<label><input type="checkbox" name="${day}" ${chosen.includes(day)?'checked':''}>
        <span>${day}</span></label>`).join('')}</div>
    </fieldset>
    ${select('place','Setting',['Gym or home','Home','Gym'],profile.place)}
    <label>Preferred movements (comma-separated names)<input name="prefer" maxlength="500" value="${esc(profile.prefer)}"></label>
    <details ${profile.split==='Custom'?'open':''}><summary>Schedule for the Custom split</summary>
      <div class="field-pairs">${days.map(day=>select('focus'+day,day,['All',...trainingOptions.priority],profile['focus'+day])).join('')}</div>
      <small>Choose Custom above to use these groups on your selected days.</small></details>
    <label>Movements to avoid (comma-separated names)
      <input name="avoid" maxlength="500" value="${esc(profile.avoid)}"></label>`
}

export function setupForm(user) {
  return `<form data-f="setup">${nameInput(user.name)}${trainingFields(user.profile)}
    <small>Sample plan, not medical guidance. Allow recovery days. Seek qualified supervision for new movements or training limitations.</small>
    ${submit('Generate and review')}</form>`
}

function section(title, hint, body) {
  return `<section class="card account-section"><h2>${title}</h2><p>${hint}</p>${body}</section>`
}

export function settings({user, session}, tab) {
  const p = user.profile
  const views = {
    Profile: () => section('Personal details', 'Use fictional details for this local account.',
      `<form data-f="profile">${nameInput(user.name)}
        <label>Food preferences (notes only)
          <textarea name="preferences" maxlength="500" rows="2" placeholder="Optional sample notes">${esc(p.preferences)}</textarea></label>
        ${select('updates','Show local updates',['Yes','No'],p.updates)}
        ${submit('Save changes')}</form>`),
    Training: () => section('Training preferences', 'These defaults apply to your next plan. Saved workouts stay as they are.',
      `<form data-f="training">${trainingFields(p)}${submit('Save preferences')}</form>`),
    Security: () => section('Sign-in sessions', 'Sessions last 24 hours. Refresh to check for other sign-ins.',
      `<div class="session-box"><strong>${session.count} active session${session.count===1?'':'s'}</strong>
        <p>This session expires ${esc(new Date(session.expires).toLocaleString())}.</p></div>
        <div class="row">${btn('Refresh sessions','refresh')}${session.count>1 ? btn('Sign out other sessions','logoutOthers','','primary') : ''}${btn('Sign out','logout')}</div>`) +
      section('Password', 'Changing your password ends all sessions and cancels outstanding recovery codes.',
        btn('Change password','changePassword')),
    Data: () => section('Your data', 'Save a local JSON copy of your profile, records and member conversations. Keep the file private.',
      btn('Export JSON','export')) +
      section('Delete account','Permanently remove your personal records and client conversations. You will need your password.',
        btn('Delete account','deleteAccount','','bad'))
  }
  return `<div class="settings stack">
    <section class="identity"><span class="monogram" aria-hidden="true">${esc(user.name[0].toUpperCase())}</span>
      <div><h2>${esc(user.name)}</h2><p>${esc(user.email)}</p></div><span class="tag">${esc(user.role)}</span>
    </section>
    <nav aria-label="Account sections">${Object.keys(views).map(key =>
      `<button data-a="section" data-v="${key}" ${tab===key?'aria-current="page" class="active"':''}>${key}</button>`).join('')}</nav>
    ${views[tab]()}
  </div>`
}
