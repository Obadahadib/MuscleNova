const { chromium } = require('playwright')
const { mkdir } = require('node:fs/promises')
const { join, resolve } = require('node:path')
const assert = require('node:assert/strict')
const { startServer } = require('./server-fixture.cjs')
const root = resolve(__dirname, '..')

async function launch(t) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
  t.after(() => browser.close())
  t.diagnostic('Chromium ' + browser.version())
  return browser
}

async function openPage(t, browser, origin, viewport) {
  const context = await browser.newContext({
    viewport, hasTouch: viewport.width <= 768, serviceWorkers: 'block'
  })
  const page = await context.newPage()
  const errors = []
  t.after(async () => {
    await context.close()
    assert.deepEqual(errors, [], 'Browser errors: ' + errors.join('\n'))
  })
  // Keep the entire run local even when a future change adds outbound requests.
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === origin) return route.continue()
    errors.push('Unexpected request outside the test server')
    return route.abort()
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', req => errors.push(req.method() + ' ' + req.failure()?.errorText))
  page.on('response', res => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + new URL(res.url()).pathname)
  })
  page.setDefaultTimeout(7500)
  await page.goto(origin)
  return page
}

async function screenshot(page, name, clip) {
  const output = join(root, 'test-results', String(page.viewportSize().width))
  await mkdir(output, { recursive: true })
  // Never capture populated credentials, even when Show password is on.
  const secrets = page.locator('input[type=email],input[type=password],input[autocomplete$=password],input[name=code]')
  assert.ok(await secrets.evaluateAll(inputs => inputs.every(el => !el.value)), 'Clear credentials before taking a screenshot')
  await page.screenshot({
    path: join(output, name + '.png'), animations: 'disabled', fullPage: true, clip
  })
}

module.exports = { startServer, launch, openPage, screenshot }
