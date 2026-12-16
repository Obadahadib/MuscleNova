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
