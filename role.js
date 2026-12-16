import {run} from './db/store.js'
const [email,role]=process.argv.slice(2)
if(!['trainer','admin','member'].includes(role)||!run('UPDATE users SET role=? WHERE email=?',role,email?.toLowerCase()||'').changes)throw Error('Use node role.js registered@email role')
console.log('Role updated')
