const { spawn, execFileSync } = require('node:child_process')
const { createServer } = require('node:net')
const { once } = require('node:events')
const { mkdtemp, rm } = require('node:fs/promises')
const { join, resolve } = require('node:path')
const { tmpdir } = require('node:os')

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
  function issueCode(email) {
    return execFileSync(process.execPath, ['recovery.js', email], { cwd: root, env, encoding: 'utf8' }).trim().split('\n').at(-1)
  }
  return { origin, promote, issueCode, env }
}

module.exports = { startServer }
