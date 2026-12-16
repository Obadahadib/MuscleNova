import test from 'node:test'
import assert from 'node:assert/strict'
import {monday,offset,shopping,nutrients} from '../web/meals.js'
import {extras} from '../db/reading.js'
import {seed} from '../db/seed.js'

test('Weekly groceries, portions and missing ingredients',()=>{
  assert.equal(monday('2027-01-03'),'2026-12-28')
  assert.equal(offset('2028-02-28',1),'2028-02-29')
  const foods=[...seed,...extras].filter(([k])=>k==='food').map(x=>x[1])
  for(const [,recipe] of extras.filter(([k])=>k==='recipe'))assert.ok(nutrients(recipe,foods)?.protein>0)
  const meal={ingredients:'50 g Banana, raw',servings:2}
  const {grams,notes}=shopping([meal,{ingredients:'25 g banana, raw\nCinnamon'}])
  assert.equal(grams.get('banana, raw'),125)
  assert.deepEqual(notes,['Cinnamon'])
  assert.equal(nutrients(meal,foods).kcal,89)
  assert.equal(nutrients(meal,[]),null)
  assert.equal(nutrients(meal,[...foods,...foods]),null)
})
import {streak,totals} from '../web/insights.js'
import {generate} from '../web/planner.js'

test('Progress periods and streaks include rest days, handle a year boundary and isolate exercise totals',()=>{
 const rows=[{name:'Practice',sets:2,reps:4,kg:2},{name:'Other',sets:1,reps:3,kg:0}]
 const list=['2026-12-29','2026-12-30','2027-01-05'].map(date=>({date,rows}))
 assert.equal(streak(list,'2027-01-11'),2)
 assert.equal(streak(list,'2027-01-19'),0)
 assert.deepEqual(totals(list,'Practice','2026-12-29','2026-12-31'),{days:2,sets:4,reps:16,kg:32})
})
test('Custom plan honors priority, preferred exercise, setting and explicit exclusions',()=>{
 const profile={Mon:'on',Wed:'on',split:'Custom',focusMon:'Legs',focusWed:'Arms',place:'Home',equipment:'All',duration:21,prefer:'curl',avoid:'hammer'}
 const movements=seed.filter(([kind])=>kind==='exercise').map(x=>x[1])
 const {rows}=generate(profile,[...movements,{name:'Machine',group:'Legs',equipment:'Machine'}])
 assert.ok(rows.every(r=>movements.some(m=>m.name===r.name&&m.group===(r.day==='Mon'?'Legs':'Arms'))))
 assert.equal(rows.find(r=>r.day==='Wed').name,'Band curl')
 assert.ok(rows.every(r=>r.name!=='Hammer curl'))
})
import {landmark} from '../web/atlas.js'
import {anatomy} from '../db/anatomy.js'
test('Every starter anatomy entry has a schematic landmark',()=>{
  assert.equal(anatomy.length,49)
  for(const muscle of anatomy)assert.ok(landmark(muscle.name)?.every(Number.isFinite),muscle.name)
  assert.equal(landmark('Custom record'),null)
})
import {variations} from '../web/variations.js'
import {movements} from '../db/movements.js'
test('Variation controls use the editor override and omit unknown pattern defaults',()=>{
  for(const {data} of movements)assert.ok(variations(data).every(Boolean),data.pattern)
  assert.deepEqual(variations({pattern:'New',easier:'Reviewed'}),['Reviewed',undefined])
})
