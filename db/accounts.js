import { one, run, password, match, transaction, digest } from './store.js'

export function validPassword(value) {
  return typeof value === 'string' && value.length >= 12 && value.length <= 128 && !!value.trim()
}

export function sessionInfo(user, expires) {
  const { count } = one('SELECT count(*) AS count FROM sessions WHERE user=? AND expires>?', user, Date.now())
  return { count, expires }
}

// Authorize the reset and invalidate the code in the same write transaction.
// The operator's existing standard-input command uses the same replacement path.
export function replacePassword(user, value, authorize) {
  if (!validPassword(value)) return false
  return transaction(() => {
    if (!authorize()) return false
    run('UPDATE users SET password=? WHERE id=?', password(value), user)
    run('DELETE FROM recovery_codes WHERE user=?', user)
    run('DELETE FROM sessions WHERE user=?', user)
    return true
  })
}

export function changePassword(user, current, value) {
  return validPassword(current) && replacePassword(user, value, () =>
    match(current, one('SELECT password FROM users WHERE id=?', user).password))
}

export function recoverPassword(email, code, value) {
  if (typeof code !== 'string' || !/^[a-f0-9]{64}$/.test(code.trim())) return false
  const user = one('SELECT id FROM users WHERE email=?', email)
  return !!user && replacePassword(user.id, value, () =>
    one('SELECT 1 FROM recovery_codes WHERE user=? AND hash=? AND expires>?',
      user.id, digest(code.trim()), Date.now()))
}
