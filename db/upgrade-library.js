import { anatomy } from './anatomy.js'
import { movements } from './movements.js'

// Run once for both fresh installations and upgrades. Never recreate deleted
// original rows, replace operator text, or guess between duplicate names.
export function upgradeLibrary({all, run, decode}) {
  const rows = all("SELECT * FROM catalog WHERE kind IN ('muscle','exercise')").map(decode)
  const find = (kind,name) => rows.filter(r => r.kind===kind && r.data.name===name)
  function add(kind,data) {
    const id = run('INSERT INTO catalog(kind,data) VALUES(?,?)',kind,JSON.stringify(data)).lastInsertRowid
    const row = {kind,data,id,published:1}
    rows.push(row)
    return row
  }
  function enrich(row, fields) {
    row.data = {...fields,...row.data}
    run('UPDATE catalog SET data=? WHERE id=?', JSON.stringify(row.data), row.id)
  }
  for (const muscle of anatomy) {
    const matches = find('muscle', muscle.name)
    if (!matches.length && muscle.location) add('muscle',muscle)
    else if (matches.length===1 && matches[0].data.group===muscle.group) {
      const {origin,insertion,movement}=muscle
      enrich(matches[0],{origin,insertion,movement})
    }
  }
  const muscle = name => {
    const matches=find('muscle',name)
    return matches.length===1 ? matches[0] : null
  }
  for (const {data} of movements) {
    const target=muscle(data.muscle)
    if (data.detail && target?.published && !find('exercise',data.name).length) {
      add('exercise',{...data,group:target.data.group})
    }
  }
  for (const row of rows.filter(r=>r.kind==='exercise')) {
    const primary=muscle(row.data.muscle)
    if (!primary || primary.data.group!==row.data.group || (row.published && !primary.published)) continue
    const link=(target,role)=>{
      if (target && (target.published || !row.published)) {
        run('INSERT INTO exercise_targets VALUES(?,?,?)',row.id,target.id,role)
      }
    }
    link(primary,'primary')
    const match=movements.find(m=>m.data.name===row.data.name && m.data.muscle===primary.data.name)
    if (!match) continue
    enrich(row,{pattern:match.data.pattern,goal:match.data.goal})
    for (const name of match.support) link(muscle(name),'secondary')
    for (const name of match.related) link(muscle(name),'related')
  }
}
