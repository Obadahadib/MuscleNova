// Local operator reset. Read from standard input so passwords stay out of argv.
import {one,run,password} from './db/store.js'
import {readFileSync} from 'node:fs'
const email=process.argv[2]?.toLowerCase()
const user=one('SELECT id FROM users WHERE email=?',email||'')
if(!user)throw Error('Provide a registered email address')
const value=readFileSync(0,'utf8').replace(/[\r\n]+$/,'')
if(value.length<12||value.length>128||!value.trim())throw Error('Use 12 to 128 characters')
run('DELETE FROM sessions WHERE user=?',user.id)
run('UPDATE users SET password=? WHERE id=?',password(value),user.id)
console.log('Password changed and sessions revoked')
