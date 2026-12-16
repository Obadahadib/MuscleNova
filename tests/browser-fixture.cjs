const { chromium } = require('playwright')
const { spawn, execFileSync } = require('node:child_process')
const { createServer } = require('node:net')
const { once } = require('node:events')
const { mkdtemp, mkdir, rm } = require('node:fs/promises')
const { join, resolve } = require('node:path')
const { tmpdir } = require('node:os')
const assert = require('node:assert/strict')

const root = resolve(__dirname, '..')

// Ask the OS for a local port. Only use it after our own process confirms
// it bound successfully. Never run tests against a pre-existing server.
async function availablePort() {
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const { port } = probe.address()
  await new Promise(resolve => probe.close(resolve))
  return port
}

async function startServer(t) {
  const port = await availablePort()
  const directory = await mkdtemp(join(tmpdir(), 'musclenova-test-'))
  const env = { ...process.env, DB: join(directory, 'test.sqlite'), PORT: String(port) }
  const origin = 'http://127.0.0.1:' + port
  const child = spawn(process.execPath, ['server.js'], {
    env, cwd: root, stdio: ['ignore', 'pipe', 'inherit']
  })
  const closed = new Promise(resolve => child.once('close', resolve))
  t.after(async () => {
    if (child.exitCode === null) child.kill()
    await closed
    await rm(directory, { recursive: true, force: true, maxRetries: 3 })
  })
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Local server startup timed out')), 15000)
    child.once('error', error => { clearTimeout(timer); reject(error) })
    child.once('exit', code => {
      clearTimeout(timer)
      reject(Error('Test server exited during startup: ' + code))
    })
    child.stdout.once('data', data => {
      clearTimeout(timer)
      if (data.toString().trim() === 'MuscleNova ' + origin) resolve()
      else reject(Error('Unexpected server startup message'))
    })
  })
  function promote(email) {
    execFileSync(process.execPath, ['role.js', email, 'admin'], { cwd: root, env })
  }
  return { origin, promote }
}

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
  await page.screenshot({
    path: join(output, name + '.png'), animations: 'disabled', fullPage: true, clip,
    mask: [page.locator('input[type=email],input[type=password]')]
  })
}

module.exports = { startServer, launch, openPage, screenshot }
