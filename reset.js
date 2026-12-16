// Local operator reset. Read from standard input so passwords stay out of argv.
import {one} from './db/store.js'
import {replacePassword} from './db/accounts.js'
import {readFileSync} from 'node:fs'
const email=process.argv[2]?.toLowerCase()
const user=one('SELECT id FROM users WHERE email=?',email||'')
if(!user)throw Error('Provide a registered email address')
const value=readFileSync(0,'utf8').replace(/[\r\n]+$/,'')
if(!replacePassword(user.id,value,()=>true))throw Error('Use 12 to 128 characters')
console.log('Password changed and sessions revoked')
