const {chromium}=require('playwright')
;(async()=>{
let browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try{
const p=await browser.newPage({viewport:{width:1360,height:850}})
p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.log('ERROR',e))
const click=async text=>p.getByRole('button',{name:text,exact:true}).first().click()
const fill=(k,v)=>p.locator('dialog [name='+k+']').fill(v)
await p.goto('http://127.0.0.1:3190')
await click('Get started')
await fill('name','Alex');await fill('email',Date.now()+'@test.local');await fill('password','example-test-123')
await click('Create account')
await click('Create my plan →');await click('Generate and review');await click('Save plan');await click('Log session');await click('Save session')
await p.waitForSelector('dialog',{state:'hidden'})
for(const name of ['Progress','Nutrition','Research','Anatomy','Exercises','Coaches','Trainer','Notifications','Settings','Overview']){
await p.locator('aside [data-v="'+name+'"]').click()
console.log(name,await p.locator('main').innerText().then(x=>x.slice(0,40)))
if(name==='Exercises'){await click('View details →');await click('☆ Save');await click('★ Saved');await click('Add to comparison')}
if(name==='Coaches'){await p.fill('[name=question]','chest');await click('Ask coach');await click('Switch to Chest')}
if(name==='Nutrition'){await click('Banana, raw');await click('Log food');await p.getByText('89.0',{exact:true}).waitFor()}
}
await p.setViewportSize({width:390,height:844})
for(const name of ['Workouts','Progress','Nutrition','Research','Anatomy','Exercises','Coaches','Trainer','Notifications','Settings','Overview']){
await click('☰ Menu');await p.locator('aside [data-v="'+name+'"]').click()
if(await p.evaluate(()=>document.documentElement.scrollWidth>390))throw Error('Overflow '+name)
}
console.log('Mobile passed')
}finally{await browser.close()}
})()
