import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {browserCommand} from '../start.js'

test('Desktop launcher opens only a local address and can start without opening a browser',async t=>{
  const url='http://127.0.0.1:3000'
  for(const [platform,executable] of [['darwin','open'],['win32','explorer.exe'],['linux','xdg-open']]){
    assert.deepEqual(browserCommand(platform,url),[executable,[url]])
  }
  assert.throws(()=>browserCommand('linux','https://example.test'))
  const child=spawn(process.execPath,[resolve('start.js'),'--no-browser'],{cwd:'tests',env:{...process.env,PORT:'0',DB:':memory:'}})
  t.after(()=>child.kill())
  const output=await Promise.race([
    once(child.stdout,'data').then(([data])=>String(data)),
    once(child,'exit').then(()=>{throw Error('Launcher failed')})
  ])
  const origin=output.match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  assert.equal((await fetch(origin)).status,200)
  const manifest=await fetch(origin+'/manifest.webmanifest')
  assert.match(manifest.headers.get('content-type'),/manifest\+json/)
  assert.equal((await manifest.json()).name,'MuscleNova')
})
