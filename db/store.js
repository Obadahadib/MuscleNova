import {upgradeLibrary} from './upgrade-library.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto'
import {seed} from './seed.js'
const db=new DatabaseSync(process.env.DB||'nova.sqlite')
db.exec('PRAGMA foreign_keys=ON;PRAGMA busy_timeout=3000;')
export const one=(q,...a)=>db.prepare(q).get(...a)
export const all=(q,...a)=>db.prepare(q).all(...a)
export const run=(q,...a)=>db.prepare(q).run(...a)
if(!one('pragma user_version').user_version){
 db.exec('BEGIN;'+readFileSync(new URL('001.sql',import.meta.url),'utf8'))
 for(const [kind,data] of seed)run('INSERT INTO catalog(kind,data) VALUES(?,?)',kind,JSON.stringify(data))
 db.exec('PRAGMA user_version=1; COMMIT')
}
export const token=()=>randomBytes(32).toString('hex')
export const digest=s=>createHash('sha256').update(s).digest('hex')
export function password(s,salt=token()){return salt+':'+scryptSync(s,salt,64,{N:32768,maxmem:67108864}).toString('hex')}
export function match(s,p){return timingSafeEqual(Buffer.from(password(s,p.split(':')[0])),Buffer.from(p))}
export const decode=r=>({...r,data:JSON.parse(r.data)})

// Synchronous operations only. Password replacement and session revocation
// must succeed together, even when the operator is using a second process.
export function transaction(work) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = work()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

if (one('PRAGMA user_version').user_version === 1) {
  transaction(() => {
    db.exec(readFileSync(new URL('002.sql', import.meta.url), 'utf8'))
    db.exec('PRAGMA user_version=2')
  })
}

if (one('PRAGMA user_version').user_version === 2) {
  transaction(() => {
    if (one('PRAGMA user_version').user_version !== 2) return
    db.exec(readFileSync(new URL('003.sql', import.meta.url), 'utf8'))
    upgradeLibrary({all, run, decode})
    db.exec('PRAGMA user_version=3')
  })
}

import { expand } from './expansion.js'
import { extras } from './reading.js'
if (one('PRAGMA user_version').user_version === 3) {
  transaction(() => {
    if (one('PRAGMA user_version').user_version !== 3) return
    db.exec(readFileSync(new URL('004.sql',import.meta.url),'utf8'))
    expand({all,run,decode},extras)
    db.exec('PRAGMA user_version=4')
  })
}
