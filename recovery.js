// Run only on the trusted local computer. Never expose code issuance over HTTP.
import { one, run, token, digest } from './db/store.js'

const email = process.argv[2]?.trim().toLowerCase()
const user = one('SELECT id FROM users WHERE email=?', email || '')
if (!user) {
  console.error('Use node recovery.js followed by the registered email address.')
  process.exitCode = 1
} else {
  const code = token()
  run('INSERT OR REPLACE INTO recovery_codes(user,hash,expires) VALUES(?,?,?)',
    user.id, digest(code), Date.now() + 15 * 60 * 1000)
  console.log('Private one-time code for Sign in → Forgot password? Expires in 15 minutes.')
  console.log(code)
}
