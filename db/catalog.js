import { all, one, run, decode, transaction } from './store.js'
import { groups } from './seed.js'

export function catalog() {
  const rows=all('SELECT * FROM catalog ORDER BY id').map(decode)
  const byId=new Map(rows.map(row=>[row.id,row]))
  for (const {exercise,muscle,role} of all('SELECT * FROM exercise_targets ORDER BY muscle')) {
    const data=byId.get(exercise).data
    data.targets ??= {secondary:[],related:[]}
    if (role==='primary') {
      data.targets.primary=muscle
      // Keep planner, demo coach and search labels current after a rename.
      data.muscle=byId.get(muscle).data.name
    } else data.targets[role].push(muscle)
  }
  return rows
}

function requireField(ok, message) {
  if (!ok) throw Object.assign(Error(message), {status:400})
}

export function editLibrary({id, kind, data, targets, remove, published}) {
  return transaction(() => {
    const old=id && one('SELECT * FROM catalog WHERE kind=? AND id=?',kind,id)
    if (id!=null) requireField(old,'That entry no longer exists.')
    const linked=kind==='muscle' && id && one('SELECT 1 FROM exercise_targets WHERE muscle=?',id)
    if (remove) {
      requireField(old && !linked,'Remove exercise links before deleting a muscle.')
      run('DELETE FROM catalog WHERE id=?',id)
      return {}
    }
    const keys=kind==='muscle'
      ? ['name','group','location','detail','origin','insertion','movement']
      : ['name','equipment','difficulty','type','pattern','goal','detail','mistake']
    const record={}
    for (const key of keys) {
      const value=data?.[key]
      requireField(typeof value==='string' && value.trim() && value.length<=500,'Check '+key+' (1–500 characters).')
      record[key]=value.trim()
    }
    requireField(!one("SELECT id FROM catalog WHERE kind=? AND id<>? AND lower(trim(json_extract(data,'$.name')))=lower(?)",
      kind,id||0,record.name),'That name is already in use.')
    const references=data.readingIds ?? []
    requireField(Array.isArray(references) && references.every(ref=>Number.isSafeInteger(ref) &&
      one("SELECT 1 FROM catalog WHERE kind='article' AND id=? AND published=1",ref)), 'Choose published articles.')
    record.readingIds=[...new Set(references)]
    const links=[]
    if (kind==='muscle') {
      requireField(groups.includes(record.group),'Choose one of the five categories.')
      if (linked) {
        requireField(JSON.parse(old.data).group===record.group,'Unlink exercises before moving a muscle.')
        if (!published) requireField(!one('SELECT 1 FROM exercise_targets JOIN catalog ON exercise=catalog.id WHERE muscle=? AND published=1',id),
          'A published exercise uses this muscle. Edit its links first.')
      }
    } else {
      for(const field of ['easier','progression','demo']){
        if(!data[field])continue
        requireField(typeof data[field]==='string'&&data[field].length<=500,'Check '+field)
        record[field]=data[field].trim()
      }
      if(record.demo)requireField(record.demo.startsWith('https://')&&URL.canParse(record.demo),'Use an HTTPS demonstration link.')
      requireField(Array.isArray(targets?.secondary) && Array.isArray(targets?.related),'Choose exercise links.')
      const seen=new Set()
      for (const [role,ids] of [['primary',[targets.primary]],['secondary',targets.secondary],['related',targets.related]]) {
        for (const ref of ids) {
          requireField(Number.isSafeInteger(ref) && !seen.has(ref),'Choose each muscle only once.')
          const muscle=one("SELECT * FROM catalog WHERE kind='muscle' AND id=?",ref)
          requireField(muscle && (!published || muscle.published),'Choose published muscles for a published exercise.')
          seen.add(ref)
          links.push([ref,role])
          if (role==='primary') {
            const {group,name}=JSON.parse(muscle.data)
            record.group=group
            record.muscle=name
          }
        }
      }
    }
    const json=JSON.stringify(record)
    let key=id
    if (old) run('UPDATE catalog SET data=?,published=? WHERE id=?',json,+!!published,id)
    else key=run('INSERT INTO catalog(kind,data,published) VALUES(?,?,?)',kind,json,+!!published).lastInsertRowid
    if (kind==='exercise') {
      run('DELETE FROM exercise_targets WHERE exercise=?',key)
      for (const [ref,role] of links) run('INSERT INTO exercise_targets VALUES(?,?,?)',key,ref,role)
    }
    return {id:key}
  })
}
