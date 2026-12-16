const test = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { startServer, launch, openPage, screenshot } = require('./browser-fixture.cjs')

const sizes = [
  { width: 1360, height: 850 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 }
]
const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const text = (scope, value) => scope.getByText(value, { exact: true })
const field = (scope, name) => scope.locator('[name="' + name + '"]')
const dialog = page => page.locator('dialog[open]')
const shown = locator => locator.waitFor({ state: 'visible' })
const hidden = locator => locator.waitFor({ state: 'hidden' })
const heading = (page, name) => shown(page.getByRole('heading', { name, exact: true }))

async function layout(page, screen) {
  const overflow = await page.evaluate(() => {
    const nodes = [document.documentElement, ...document.querySelectorAll('dialog[open], main, .card, .days')]
    return nodes.filter(el => el.scrollWidth > el.clientWidth + 1)
      .map(el => [el.className || el.tagName, el.scrollWidth, el.clientWidth])
  })
  assert.deepEqual(overflow, [], screen + ' overflows: ' + JSON.stringify(overflow))
}

async function go(page, name) {
  if (page.viewportSize().width <= 980) await button(page, '☰ Menu').tap()
  await button(page.locator('aside'), name).click()
  if (name === 'Overview') await shown(page.getByRole('heading', { name: /^Hi, / }))
  else await heading(page, name)
  await layout(page, name)
}

async function authenticate(page, account, register = true) {
  const trigger = register
    ? page.viewportSize().width <= 680 ? 'Build my plan →' : 'Get started'
    : 'Sign in'
  await button(page, trigger).click()
  const modal = dialog(page)
  await shown(modal)
  assert.ok(await modal.evaluate(el => el.contains(document.activeElement)), 'Focus enters dialog')
  if (register) await field(modal, 'name').fill(account.name)
  await field(modal, 'email').fill(account.email)
  await field(modal, 'password').fill(account.password)
  await layout(page, trigger)
  await button(modal, register ? 'Create account' : 'Sign in').click()
  await heading(page, 'Hi, ' + account.name)
  await layout(page, 'Dashboard')
}

async function logout(page) {
  if (page.viewportSize().width <= 980) await button(page, '☰ Menu').tap()
  await button(page.locator('aside'), 'Sign out').click()
  await shown(button(page, 'Sign in'))
  assert.equal(await page.locator('aside').count(), 0)
}

async function feedbackClear(page, target) {
  const toast = page.locator('#toast')
  assert.equal(await toast.evaluate(el => getComputedStyle(el).position), 'static')
  await target.scrollIntoViewIfNeeded()
  const clear = await target.evaluate(el => {
    const rect = el.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
    return el.contains(hit)
  })
  assert.ok(clear, 'The center of the control should be available')
}

async function retryStartup(page) {
  // A local response replaces one state request. No real network outage needed.
  await page.route('**/api', route => route.fulfill({ json: { error: 'Test failure' } }), { times: 1 })
  await page.reload()
  await heading(page, 'Unable to load MuscleNova')
  await screenshot(page, 'startup-error')
  await button(page, 'Try again').click()
  await shown(button(page, 'Sign in'))
}

async function navigation(page) {
  const panel = page.locator('#navigation')
  const trigger = button(page, '☰ Menu')
  const focused = locator => locator.evaluate(el => el === document.activeElement)
  await heading(page, 'Plan your first week')
  if (page.viewportSize().width <= 980) {
    await trigger.focus()
    await page.keyboard.press('Enter')
    const close = button(panel, 'Close menu')
    await shown(close)
    assert.ok(await focused(close))
    assert.ok(await page.locator('.workspace').evaluate(el => el.inert))
    const overlay = await page.locator('.scrim').boundingBox()
    assert.deepEqual(overlay, { x: 0, y: 0, ...page.viewportSize() })
    await screenshot(page, 'menu', overlay)
    await page.keyboard.press('Shift+Tab')
    assert.ok(await focused(button(panel, 'Sign out')))
    await page.keyboard.press('Tab')
    assert.ok(await focused(close))
    await page.keyboard.press('Escape')
    await hidden(panel)
    assert.ok(await focused(trigger))
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    await trigger.tap()
    await page.locator('.scrim').tap({ position: { x: page.viewportSize().width - 10, y: 120 } })
    await hidden(panel)
    await trigger.tap()
    await close.tap()
    await hidden(panel)
  } else {
    await shown(panel)
    await hidden(trigger)
  }
  await screenshot(page, 'first-week')
  for (const [label, destination] of [
    ['Account settings','Settings'], ['Open notifications','Notifications'],
    [/Exercise library/, 'Exercises'], [/Trainer inbox/, 'Trainer'], [/Nutrition.*logged today/, 'Nutrition']
  ]) {
    await page.getByRole('button', { name: label }).click()
    await heading(page, destination)
    assert.ok(await focused(page.locator('main')))
    await go(page, 'Overview')
    assert.equal(await panel.locator('[aria-current=page]').getAttribute('data-v'), 'Overview')
  }
}

async function workout(page, account) {
  const modal = dialog(page)
  const title = 'Example week'
  await button(page, 'Create my plan →').click()
  await heading(page, 'Build your week')
  await layout(page, 'Onboarding')
  const selected = ['Mon', 'Wed', 'Fri'].map(day => field(modal, day))
  for (const day of selected) await day.uncheck()
  await button(modal, 'Generate and review').click()
  await shown(text(modal.getByRole('alert'), 'Choose at least one training day.'))
  for (const day of selected) await day.check()
  await button(modal, 'Generate and review').click()
  await heading(page, 'Review plan')
  await layout(page, 'Plan editor')
  assert.equal(await field(modal, 'exercise0').inputValue(), 'Wall triceps press')
  await field(modal, 'name').fill(title)
  const save = button(modal, 'Save plan')
  await save.scrollIntoViewIfNeeded()
  assert.ok(await modal.evaluate(el => el.scrollTop > 0), 'Long editor scrolls to save')
  await save.click()
  await heading(page, title)
  await button(page, 'Edit').click()
  await field(modal, 'reps0').fill('9')
  await save.click()
  await hidden(modal)
  await page.reload()
  await heading(page, 'Hi, ' + account.name)
  await go(page, 'Workouts')
  await heading(page, title)
  await shown(text(page, 'Wall triceps press · 1 × 9 · 90s rest'))
  await button(page, 'Log session').first().click()
  await heading(page, 'Record session')
  assert.equal(await field(modal, 'reps0').inputValue(), '9')
  await field(modal, 'reps0').fill('7')
  await layout(page, 'Log session')
  await button(modal, 'Save session').click()
  await hidden(modal)
  await go(page, 'Progress')
  await shown(text(page, 'Wall triceps press · 1 × 7 at 0 kg'))
  await shown(text(page, '✓ 1 day'))
  await shown(text(page, '5 days'))
  const note = 'Demo entry'
  await field(page.locator('form[data-f=measurement]'), 'name').fill(note)
  await shown(text(page.locator('#toast'), 'Saved'))
  await feedbackClear(page, button(page, 'Save check-in'))
  await button(page, 'Save check-in').click()
  const checkIn = page.locator('.line').filter({ hasText: note })
  await shown(checkIn)
  await page.evaluate(() => window.scrollTo(0,0))
  await screenshot(page, 'progress-saved')
  // Revisit after a reload for a stable view without transient save notices.
  await page.reload()
  await go(page, 'Progress')
  await shown(text(page, 'Wall triceps press · 1 × 7 at 0 kg'))
  await shown(checkIn)
  await screenshot(page, 'progress')
  await logout(page)
  await authenticate(page, account, false)
  await shown(text(page, 'Level 1 · 40 XP'))
  await shown(text(page.locator('#toast'), 'Welcome'))
  const statusBox = await page.locator('#toast').boundingBox()
  const weekBox = await page.locator('.days').boundingBox()
  assert.ok(statusBox.y + statusBox.height <= weekBox.y, 'Header status clears calendar')
  await screenshot(page, 'dashboard-welcome')
  await page.reload()
  await shown(text(page, 'Level 1 · 40 XP'))
  await layout(page, 'Restored dashboard')
  await screenshot(page, 'dashboard')
  await go(page, 'Workouts')
  await shown(text(page, 'Wall triceps press · 1 × 9 · 90s rest'))
  await go(page, 'Progress')
  await shown(text(page, 'Wall triceps press · 1 × 7 at 0 kg'))
}

async function library(page) {
  await go(page, 'Exercises')
  const modal = dialog(page)
  await field(page.locator('main'), 'group').selectOption({ label: 'Legs' })
  await field(page.locator('main'), 'q').fill('squat')
  await button(page, 'Apply filters').click()
  await heading(page, 'Chair squat')
  assert.equal(await button(page, 'View details →').count(), 1)
  await button(page, 'View details →').click()
  await button(modal, '☆ Save').click()
  await shown(button(modal, '★ Saved'))
  await layout(page, 'Exercise detail')
  await button(modal, 'Add to comparison').click()
  await page.reload()
  await go(page, 'Exercises')
  await field(page, 'saved').selectOption({ label: 'Saved' })
  await button(page, 'Apply filters').click()
  await heading(page, 'Chair squat')
  assert.equal(await button(page, 'View details →').count(), 1)
  await button(page, 'View details →').click()
  await button(modal, '★ Saved').click()
  await shown(button(modal, '☆ Save'))
  await page.keyboard.press('Escape')
  await hidden(modal)
  await shown(text(page, 'No matches. Try another search.'))
  await button(page, 'Reset').click()
  await heading(page, 'Hammer curl')
  for (const name of ['Hammer curl', 'Chair squat']) {
    await button(page.locator('.card').filter({ has: text(page, name) }), 'View details →').click()
    await button(modal, 'Add to comparison').click()
  }
  await button(page, 'Compare (2)').click()
  await shown(text(modal, 'Hammer curl'))
  await shown(text(modal, 'Chair squat'))
  await button(modal, 'Close').click()
}

async function coaching(page) {
  await go(page, 'Coaches')
  await button(page, 'Arms').click()
  const question = 'Chest exercises'
  await field(page, 'question').fill(question)
  await button(page, 'Ask coach').click()
  await button(page, 'Switch to Chest').click()
  await heading(page, 'Chest Coach')
  assert.equal(await text(page, question).count(), 0)
  for (const name of ['Shoulders', 'Back', 'Legs', 'Arms']) {
    await button(page, name).click()
    await heading(page, name + ' Coach')
  }
  await shown(text(page, question))
}

async function otherScreens(page) {
  await go(page, 'Nutrition')
  await button(page, 'Banana, raw').click()
  await button(page, 'Log food').click()
  await shown(text(page, '89.0'))
  await layout(page, 'Saved food')
  await go(page, 'Research')
  await field(page.locator('main'), 'q').fill('youth')
  await button(page, 'Apply filters').click()
  await heading(page, 'Position statement on youth resistance training')
  assert.equal(await button(page, 'View details →').count(), 1)
  await go(page, 'Anatomy')
  await button(page, 'Legs').click()
  await shown(button(page, 'Quadriceps'))
  await page.locator('[data-view="Back"]').click()
  await button(page, 'Reset').click()
  for (const screen of ['Trainer', 'Notifications', 'Settings', 'Overview']) await go(page, screen)
}

async function permissions(page, promote, second) {
  await authenticate(page, second)
  assert.equal(await page.locator('aside [data-v=Admin]').count(), 0)
  await shown(text(page, 'Level 1 · 0 XP'))
  await go(page, 'Workouts')
  await shown(text(page, 'Generate your first plan, then edit exercises and log sessions.'))
  await go(page, 'Progress')
  await shown(text(page, 'Log a workout to see your history.'))
  await go(page, 'Coaches')
  assert.equal(await text(page, 'Chest exercises').count(), 0)
  await go(page, 'Nutrition')
  assert.equal(await text(page, '89.0').count(), 0)
  promote(second.email)
  await page.reload()
  await go(page, 'Admin')
  await heading(page, 'Manage content')
  await button(page, '+ Create').click()
  await heading(page, 'Edit article')
  const modal = dialog(page)
  await layout(page, 'Admin form')
  await field(modal, 'name').fill('Sample draft')
  await field(modal, 'author').fill('Test editor')
  await field(modal, 'type').fill('Example')
  await field(modal, 'detail').fill('Fictional test record')
  await field(modal, 'url').fill('https://example.test/fixture')
  assert.equal(await field(modal, 'status').inputValue(), 'Disabled / draft')
  await button(modal, 'Save content').click()
  await hidden(modal)
  const draft = page.locator('.line').filter({ hasText: 'Sample draft' })
  await shown(text(draft, 'Disabled / draft'))
}

test('MuscleNova browser baseline', async t => {
  const browser = await launch(t)
  for (const viewport of sizes) {
    await t.test(viewport.width + ' × ' + viewport.height, async view => {
      const { origin, promote } = await startServer(view)
      const member = { name: 'Alex', email: 'alex@example.test', password: randomUUID() }
      const second = { name: 'Jordan', email: 'jordan@example.test', password: randomUUID() }
      const page = await openPage(view, browser, origin, viewport)
      await shown(button(page, 'Sign in'))
      await view.test('Retry recovers a failed startup', () => retryStartup(page))
      await layout(page, 'Landing')
      await screenshot(page, 'landing')
      await button(page, 'Sign in').focus()
      await page.keyboard.press('Enter')
      await heading(page, 'Welcome back')
      await page.keyboard.press('Escape')
      await hidden(dialog(page))
      assert.ok(await button(page, 'Sign in').evaluate(el => el === document.activeElement))
      await authenticate(page, member)
      assert.equal(await page.locator('aside [data-v=Admin]').count(), 0)
      await view.test('Navigation, focus and dashboard shortcuts', () => navigation(page))
      await view.test('Create, edit, reload, log, sign out and verify after login', () => workout(page, member))
      await view.test('Exercise filters, persistent favorites and comparison', () => library(page))
      await view.test('Five coach tabs, handoff and history separation', () => coaching(page))
      await view.test('Food total, research filter, anatomy and navigation', () => otherScreens(page))
      await view.test('Separate member, private records and admin controls', async admin => {
        const other = await openPage(admin, browser, origin, viewport)
        await permissions(other, promote, second)
        await page.reload()
        await heading(page, 'Hi, Alex')
        assert.equal(await page.locator('aside [data-v=Admin]').count(), 0)
        await go(page, 'Research')
        await heading(page, 'Position statement on youth resistance training')
        assert.equal(await text(page, 'Sample draft').count(), 0)
      })
    })
  }
})

const section = (page, name) => button(page.locator('.settings nav'), name).click()
async function viewportShot(page, name) {
  // A phone may have scrolled to reach the button that opened the dialog.
  const offset = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }))
  await screenshot(page, name, { ...offset, ...page.viewportSize() })
}

async function loginForm(page, member) {
  const modal = dialog(page)
  await field(modal, 'email').fill(member.email)
  await field(modal, 'password').fill(member.password)
  await button(modal, 'Sign in').click()
  await heading(page, 'Hi, ' + member.name)
}

async function editProfile(page, member) {
  await button(page, 'Sign in').click()
  const modal = dialog(page)
  await heading(page, 'Welcome back')
  await viewportShot(page, 'sign-in')
  await button(modal, 'Create account').click()
  await heading(page, 'Join MuscleNova')
  await viewportShot(page, 'register')
  await field(modal,'name').fill(member.name)
  await field(modal,'email').fill(member.email)
  await field(modal,'password').fill(member.password)
  const reveal = button(modal,'Show password')
  await reveal.click()
  assert.equal(await field(modal,'password').getAttribute('type'),'text')
  await reveal.click()
  assert.equal(await field(modal,'password').getAttribute('type'),'password')
  await button(modal,'Create account').click()
  await heading(page,'Hi, Alex')
  await go(page,'Settings')
  await field(page,'name').fill('Sam')
  await field(page,'preferences').fill('Example notes')
  await field(page,'updates').selectOption({label:'No'})
  await button(page,'Save changes').click()
  await heading(page,'Sam')
  member.name='Sam'
  await screenshot(page,'profile')
  await section(page,'Training')
  for(const day of ['Mon','Wed','Fri']) await field(page,day).uncheck()
  await button(page,'Save preferences').click()
  await shown(page.getByRole('alert'))
  for(const day of ['Tue','Thu']) await field(page,day).check()
  await field(page,'experience').selectOption({label:'Intermediate'})
  await field(page,'equipment').selectOption({label:'Band'})
  await field(page,'duration').selectOption({label:'28'})
  await field(page,'priority').selectOption({label:'Back'})
  await button(page,'Save preferences').click()
  await shown(text(page.locator('#toast'),'Preferences saved'))
  await layout(page,'Training settings')
  await screenshot(page,'training')
  await page.reload()
  await heading(page,'Hi, Sam')
  await button(page,'Create my plan →').click()
  assert.equal(await field(modal,'experience').inputValue(),'Intermediate')
  assert.equal(await field(modal,'equipment').inputValue(),'Band')
  assert.equal(await field(modal,'priority').inputValue(),'Back')
  assert.equal(await field(modal,'duration').inputValue(),'28')
  assert.deepEqual(await modal.locator('input:checked').evaluateAll(nodes=>nodes.map(el=>el.name)),['Tue','Thu'])
  await button(modal,'Generate and review').click()
  await heading(page,'Review plan')
  await button(modal,'Close').click()
  await go(page,'Notifications')
  await shown(text(page,'Updates are disabled in Settings.'))
  await go(page,'Settings')
  assert.equal(await field(page,'preferences').inputValue(),'Example notes')
}

async function sessions(page, other, member) {
  await authenticate(other,member,false)
  await section(page,'Security')
  await shown(text(page,'2 active sessions'))
  await layout(page,'Security settings')
  await screenshot(page,'security')
  await button(page,'Sign out other sessions').click()
  await shown(text(page,'1 active session'))
  // Opening Security requests the live session status without reloading the tab.
  await go(other,'Settings')
  await section(other,'Security')
  await shown(button(other,'Sign in'))
  assert.equal(await other.locator('.workspace').count(),0)
  await authenticate(other,member,false)
  await button(page,'Refresh sessions').click()
  await shown(text(page,'2 active sessions'))
  await button(page,'Change password').click()
  const modal = dialog(page)
  await viewportShot(page,'change-password')
  await field(modal,'current').fill(member.password)
  const next = randomUUID()
  await field(modal,'password').fill(next)
  await field(modal,'confirm').fill(randomUUID())
  await button(modal,'Change password').click()
  await shown(text(modal,'The new passwords do not match.'))
  await field(modal,'confirm').fill(next)
  await button(modal,'Change password').click()
  await heading(page,'Welcome back')
  await other.reload()
  await shown(button(other,'Sign in'))
  member.password=next
  await loginForm(page,member)
}

async function recovery(page, other, member, issueCode) {
  await button(other,'Sign in').click()
  const modal=dialog(other)
  await button(modal,'Forgot password?').click()
  await heading(other,'Reset password')
  await layout(other,'Recovery form')
  await viewportShot(other,'recovery')
  const next=randomUUID()
  await field(modal,'email').fill(member.email)
  await field(modal,'code').fill(issueCode(member.email))
  await field(modal,'password').fill(next)
  await field(modal,'confirm').fill(next)
  await button(modal,'Reset password').click()
  await heading(other,'Welcome back')
  member.password=next
  await loginForm(other,member)
  await page.reload()
  await shown(button(page,'Sign in'))
  await go(other,'Settings')
  assert.equal(await field(other,'preferences').inputValue(),'Example notes')
  await section(other,'Data')
  const download=other.waitForEvent('download')
  await button(other,'Export JSON').click()
  const file=await download
  const exported=JSON.parse(await require('node:fs/promises').readFile(await file.path(),'utf8'))
  assert.equal(exported.user.name,member.name)
  assert.equal(exported.user.password,undefined)
  assert.equal(exported.session,undefined)
  await button(other,'Delete account').click()
  await field(modal,'password').fill(next)
  await button(modal,'Permanently delete').click()
  await shown(button(other,'Sign in'))
}

test('Account workflows',async t=>{
  const browser=await launch(t)
  for(const viewport of sizes) {
    await t.test(viewport.width+' × '+viewport.height,async view=>{
      const {origin,issueCode}=await startServer(view)
      const member={name:'Alex',email:'alex@example.test',password:randomUUID()}
      const page=await openPage(view,browser,origin,viewport)
      const other=await openPage(view,browser,origin,viewport)
      await view.test('Edit profile, persist schedule and reuse it in planning',()=>editProfile(page,member))
      await view.test('Revoke other sessions and change password',()=>sessions(page,other,member))
      await view.test('Recover account, export own records and delete test account',()=>recovery(page,other,member,issueCode))
    })
  }
})

async function muscleFlow(page) {
  await go(page,'Anatomy')
  await button(page,'Shoulders').click()
  await shown(button(page,'Infraspinatus'))
  await screenshot(page,'anatomy')
  await button(page,'Infraspinatus').click()
  await heading(page,'Infraspinatus')
  assert.match(page.url(),/#muscle-\d+$/)
  await page.reload()
  await heading(page,'Infraspinatus')
  await shown(text(page,'Shoulder external rotation'))
  await layout(page,'Muscle page')
  await screenshot(page,'muscle')
  await button(page,'☆ Save').click()
  await shown(button(page,'★ Saved'))
  await button(page,'← Anatomy map').click()
  await button(page,'★ Infraspinatus').click()
  await heading(page,'Infraspinatus')
  await button(page,'Open filtered library').click()
  await heading(page,'Band external rotation')
  await heading(page,'Prone W')
  await shown(text(page.locator('.movement').first(),'Band external rotation'))
  assert.equal(await field(page,'muscle').inputValue(),'Infraspinatus')
  await layout(page,'Muscle library')
  await screenshot(page,'linked')
  await button(page,'Reset').click()
  await text(page,'More filters').click()
  for (const [key,label] of Object.entries({
    group:'Back', muscle:'Biceps brachii', equipment:'Machine', mode:'Machine',
    type:'Compound', difficulty:'Intermediate', goal:'Strength', pattern:'Horizontal pull'
  })) await field(page,key).selectOption({label})
  await page.getByRole('searchbox',{name:'Search exercises'}).fill('row')
  await button(page,'Apply filters').click()
  await heading(page,'Seated machine row')
  assert.equal(await page.locator('.movement').count(),1)
  await button(page,'View details →').click()
  await shown(button(dialog(page),'Biceps brachii'))
  await layout(page,'Exercise dialog')
  await viewportShot(page,'movement')
  await button(dialog(page),'Biceps brachii').click()
  await heading(page,'Biceps brachii')
  await button(page,'Arms coach').click()
  await heading(page,'Arms Coach')
}

async function compareFlow(page) {
  await go(page,'Exercises')
  await viewportShot(page,'exercises')
  for(const name of ['Hammer curl','Band curl','Palms-up curl']) {
    await button(page.locator('.movement').filter({has:text(page,name)}),'View details →').click()
    await button(dialog(page),'Add to comparison').click()
  }
  await button(page,'Compare (3)').click()
  const modal=dialog(page)
  assert.equal(await modal.locator('thead th').count(),4)
  await shown(text(modal,'Supporting'))
  await layout(page,'Comparison')
  await viewportShot(page,'comparison')
  await button(modal,'Remove').first().click()
  await shown(button(page,'Compare (2)'))
  await button(page.locator('.movement').filter({has:text(page,'Hammer curl')}),'View details →').click()
  await button(modal,'Close').click()
  await field(page,'saved').selectOption({label:'Recent'})
  await button(page,'Apply filters').click()
  await shown(text(page.locator('.movement').first(),'Hammer curl'))
  assert.equal(await page.locator('.movement').filter({has:text(page,'Hammer curl')}).count(),1)
}

async function libraryAdmin(admin,member) {
  await go(admin,'Admin')
  const modal=dialog(admin)
  const open=async label=>{
    await field(admin,'kind').selectOption({label})
    await button(admin,'Open collection').click()
    await button(admin,'+ Create').click()
    await heading(admin,'Edit '+label)
  }
  const save=async ()=>{
    await button(modal,'Save content').click()
    await hidden(modal)
  }
  await open('muscle')
  for(const key of ['name','location','origin','insertion','movement','detail']) {
    await field(modal,key).fill(key==='name'?'Example muscle':'Example '+key)
  }
  await text(modal,'Link research articles').click()
  await field(modal,'readingIds').first().check()
  await field(modal,'status').selectOption({label:'Published'})
  await save()
  await open('exercise')
  await field(modal,'name').fill('Example exercise')
  await field(modal,'primary').selectOption({label:'Arms · Example muscle'})
  await text(modal,'Supporting muscles').click()
  await modal.locator('details').filter({hasText:'Supporting muscles'}).getByLabel('Brachialis',{exact:true}).check()
  await text(modal,'Supporting muscles').click()
  for (const key of ['pattern','detail','mistake']) await field(modal,key).fill('Example '+key)
  await layout(admin,'Exercise editor')
  await modal.evaluate(el=>el.scrollTop=0)
  await viewportShot(admin,'editor')
  await save()
  await member.reload()
  await go(member,'Exercises')
  assert.equal(await text(member,'Example exercise').count(),0)
  const row=admin.locator('.line').filter({hasText:'Example exercise'})
  await button(row,'Edit').click()
  assert.ok(await modal.locator('details').filter({hasText:'Supporting muscles'}).getByLabel('Brachialis',{exact:true}).isChecked())
  await field(modal,'status').selectOption({label:'Published'})
  await save()
  await member.reload()
  await go(member,'Anatomy')
  await button(member,'Example muscle').click()
  await heading(member,'Linked research')
  await button(member,'Example exercise').click()
  await shown(button(dialog(member),'Brachialis'))
}

test('Anatomy and exercise library',async t=>{
  const browser=await launch(t)
  for(const viewport of sizes) {
    await t.test(viewport.width+' × '+viewport.height,async view=>{
      const {origin,promote}=await startServer(view)
      const page=await openPage(view,browser,origin,viewport)
      await authenticate(page,{name:'Alex',email:'alex@example.test',password:randomUUID()})
      await view.test('Follow muscle links and combine filters',()=>muscleFlow(page))
      await view.test('Compare three exercises and refresh recency',()=>compareFlow(page))
      await view.test('Create anatomy and exercise links and publish a draft',async scope=>{
        const admin=await openPage(scope,browser,origin,viewport)
        await authenticate(admin,{name:'Jordan',email:'editor@example.test',password:randomUUID()})
        promote('editor@example.test')
        await admin.reload()
        await heading(admin,'Hi, Jordan')
        await libraryAdmin(admin,page)
      })
    })
  }
})
