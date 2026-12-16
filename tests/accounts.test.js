import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { startServer } from './server-fixture.cjs'

function client(origin) {
  let cookie = ''
  return async (action, params = {}, expected = 200) => {
    const response = await fetch(origin + '/api', {
      method: 'POST', headers: { origin, cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ action, ...params })
    })
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie
    assert.equal(response.status, expected, action)
    return response.json()
  }
}
const sample = () => ({ email: randomUUID()+'@example.test', password: randomUUID(), name: 'Alex' })

test('Version 1 upgrade keeps existing records and can reopen', t => {
  const dir = mkdtempSync(join(tmpdir(), 'nova-upgrade-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const env = { ...process.env, DB: join(dir, 'upgrade.sqlite') }
  const db = new DatabaseSync(env.DB)
  db.exec(readFileSync('db/001.sql', 'utf8'))
  db.exec("PRAGMA user_version=1; INSERT INTO users(email,name,password,created) VALUES('sample@example.test','Example','unused',1); INSERT INTO entries(owner,kind,data,created) VALUES(1,'recent','{}',1)")
  db.close()
  for (let i=0; i<2; i++) execFileSync(process.execPath, ['db/store.js'], { env })
  const updated = new DatabaseSync(env.DB)
  assert.equal(updated.prepare('PRAGMA user_version').get().user_version, 3)
  assert.equal(updated.prepare('SELECT name FROM users JOIN entries ON users.id=entries.owner').get().name, 'Example')
  assert.equal(updated.prepare('SELECT count(*) AS n FROM recovery_codes').get().n, 0)
  updated.close()
})

test('Profiles, saved days and sessions stay with the signed-in account', async t => {
  const { origin } = await startServer(t)
  const a = client(origin), b = client(origin), other = client(origin)
  const user = sample()
  await a('register', user)
  await b('register', sample())
  await other('login', user)
  const id = (await a('state')).user.id
  await b('profile', { expectedUser: id, data: { name: 'Wrong account' } }, 401)
  await a('profile', { data: { role: 'trainer' } }, 400)
  await a('profile', { data: { name: '  Sam  ', updates: 'No' } })
  const schedule = { split:'Full body', goal:'Consistency', experience:'Beginner',
    equipment:'Band', priority:'Legs', duration:'28', Tue:'on' }
  await a('profile', { data: { ...schedule, experience:'invalid' } }, 400)
  await a('profile', { data: { ...schedule, Tue:undefined } }, 400)
  await a('profile', { data: { ...schedule, Wed:'on' } })
  await a('profile', { data: schedule })
  assert.deepEqual((await other('state')).user.profile, { ...schedule, name:'Sam', updates:'No' })
  assert.deepEqual((await b('state')).user.profile, {})
  assert.equal((await a('session')).count, 2)
  await a('logoutOthers')
  assert.equal((await a('session')).count, 1)
  assert.deepEqual(await other('session'), {count:0})
  await other('profile', { data: {name:'Test'} }, 401)
  assert.equal((await b('session')).count, 1)
})

test('Password changes and both operator recovery paths invalidate sessions and codes', async t => {
  const { origin, issueCode, env } = await startServer(t)
  const a = client(origin), second = client(origin), b = client(origin)
  const user = sample(), separate = sample()
  const { email, password: current } = user
  const password = randomUUID()
  await a('register', user)
  await second('login', user)
  await b('register', separate)
  const first = issueCode(email)
  await a('changePassword', { current:randomUUID(), password }, 400)
  assert.equal((await second('session')).count, 2)
  await a('changePassword', { current, password })
  assert.deepEqual(await second('state'), {})
  await a('recover', { email, code:first, password }, 400)
  await a('login', user, 401)
  await a('login', { email, password })
  const old = issueCode(email)
  const code = issueCode(email)
  const next = randomUUID()
  await second('recover', { email, code:old, password:next }, 400)
  await second('recover', { email:separate.email, code, password:next }, 400)
  const db = new DatabaseSync(env.DB)
  t.after(() => db.close())
  assert.notEqual(db.prepare('SELECT hash FROM recovery_codes').get().hash, code)
  await second('recover', { email, code, password:next })
  assert.deepEqual(await a('state'), {})
  await second('recover', { email, code, password }, 400)
  await a('login', { email, password:next })
  const expired = issueCode(email)
  db.exec('UPDATE recovery_codes SET expires=0')
  await second('recover', { email, code:expired, password }, 400)
  issueCode(email)
  execFileSync(process.execPath, ['reset.js', email], { env, input:randomUUID() })
  assert.equal(db.prepare('SELECT count(*) AS n FROM recovery_codes').get().n, 0)
  assert.deepEqual(await a('state'), {})
  assert.equal((await b('session')).count, 1)
})
