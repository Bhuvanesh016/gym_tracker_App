// Offline smoke tests with isolated memory storage and a simulated REST service.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const readSource=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const script=['config.js','app.js','cloud.js'].map(readSource).join('\n;\n')
const el={close(){this.open=false},showModal(){this.open=true},querySelector(){return el},insertAdjacentHTML(){},dataset:{}}
const values=new Map()
const localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
const env={localStorage,assert,structuredClone,AbortSignal,console,window:{scrollTo(){},addEventListener(){}},
 document:{querySelector:s=>s==='#timer'?null:el,querySelectorAll:()=>[],addEventListener(){}},
 navigator:{onLine:true},setTimeout(){},setInterval(){},clearTimeout(){},confirm:()=>true,alert:msg=>{throw Error(msg)}}
const verify=async code=>await runInNewContext(script+'\n;(async()=>{'+code+'})()',{...env})
await verify(`
 assert(validate(db))
 assert.equal(page,'Home')
 db.goal=6;persist()
 const guest=read(key)
 assert.equal(guest.goal,6)
 const people=new Map()
 const pause=()=>new Promise(r=>{Promise.resolve().then(r)})
 const settle=async()=>{for(let i=0;i<40&&busy;i++)await pause();assert.equal(busy,false)}
 let loseRace=false,fail=false
 fetch=async(url,opts)=>{
  const user=opts.headers.Authorization?.split(' ')[1]
  let row=people.get(user)
  let response=row?[row]:[]
  if(fail)throw Error('network')
  if(url.includes('/logout'))return {ok:true,status:204}
  if(url.includes('grant_type=refresh_token'))return {ok:true,json:async()=>({user:{id:session.id,email:session.email},access_token:session.id,refresh_token:'next',expires_in:3600})}
  assert(url.includes('setflow_states'))
  if(opts.method==='POST'){
   const v=JSON.parse(opts.body)
   assert.equal(v.user_id,user);assert(!row)
   people.set(user,v);response=[v]
  }
  if(opts.method==='PATCH'){
   if(loseRace){row.revision++;loseRace=false}
   if(!url.endsWith('&revision=eq.'+row.revision))response=[]
   else Object.assign(row,JSON.parse(opts.body))
  }
  return {ok:true,json:async()=>structuredClone(response)}
 }
 const person=id=>({id,email:id+'@example.test',access:id,refresh:'x',expires:Date.now()+500000})
 openProfile(person('a'));await settle()
 assert.equal(db.goal,4)
 navigator.onLine=false
 start(db.routines[0]);db.active.items[0].sets[0].done=true;persist()
 assert(dirty);assert.equal(people.size,0)
 openProfile(person('a'));await settle()
 assert.equal(done(db.active).length,1)
 navigator.onLine=true;await sync()
 assert.equal(people.get('a').revision,1)
 assert.equal(dirty,false)
 db.goal=5;persist();fail=true;await sync();assert(dirty)
 fail=false;await sync();assert.equal(people.get('a').payload.goal,5)
 db.goal=8;persist();loseRace=true;await sync();await sync()
 assert(conflict);assert.equal(db.goal,8)
 adopt(conflict);assert.equal(db.goal,5)
 signOut();assert.equal(db.goal,6);assert(!read(stateKey('a')))
 openProfile(person('b'));await settle();assert.equal(db.active,null)
 db.goal=9;persist();await sync()
 assert.equal(people.get('b').payload.goal,9)
 assert.equal(people.get('a').payload.goal,5)
 signOut();openProfile(person('a'));await settle()
 assert.equal(db.goal,5);assert(db.active)
 session.expires=1;await sync();assert.equal(session.refresh,'next')
 account();assert(modal.innerHTML.includes('a@example.test'))
 assert(!validate({...db,goal:0}))
 console.log('PASS guest isolation, offline resume, reconnect, retry, concurrent save conflict, sign-out, account switching, cloud restore, refresh and validation')
`)
for(const file of readSource('sw.js').matchAll(/'\.\/([^']+)'/g))assert(readSource(file[1]).length)
console.log('PASS cached files present')
await verify(`
 const el=main
 const nodes={'#timer':{dataset:{},querySelector:()=>el},'#elapsed':{},'#countdown':{},'#rest':{},'#automatic':{}}
 document.querySelector=s=>s==='input:invalid'?null:nodes[s]||el
 const press=a=>document.onclick({target:{closest:()=>({dataset:{a}})}})
 let time=100000
 Date.now=()=>time
 db=emptyState();start(db.routines[0])
 press('tick:0:0')
 assert.equal(nodes['#countdown'].textContent,'01:00')
 time+=12000;press('extend')
 assert.equal(nodes['#countdown'].textContent,'01:03')
 time+=64000;tick()
 assert.equal(nodes['#timer'].dataset.state,'ready')
 press('restart');assert.equal(db.active.until,time+60000)
 press('skip');assert.equal(db.active.until,0)
 press('duration:90');press('saveRest');press('tick:0:1')
 assert.equal(nodes['#countdown'].textContent,'01:30')
 nodes['#automatic'].checked=false;press('saveRest');press('tick:0:2')
 assert.equal(db.active.until,0);assert.equal(db.lastRest,90)
 assert.equal(nodes['#timer'].dataset.state,'off')
 assert(validate(db))
 console.log('PASS timer, elapsed time, extension, completion, restart, skip, preset and off')
`)
await verify(`
 db=emptyState()
 assert.deepEqual([...catalog.values()].slice(0,30).map(x=>x.name),exercises.map(x=>x.name))
 expandLibrary(db)
 assert.equal(db.exercises.length,100)
 assert.equal(catalog.size,100)
 const find=(q,place='All',muscle='All muscles',gear='All equipment')=>{
  query=q;locationFilter=place;muscleFilter=muscle;gearFilter=gear
  return [...db.exercises].filter(e=>matchesExercise(e,exerciseInfo(e))).map(e=>e.name)
 }
 assert.deepEqual(find('adductors','Gym','Legs & hips','Machine'),['Hip adduction machine'])
 assert.deepEqual(find('outer thigh','Gym','Abductors','Machine'),['Hip abduction machine'])
 assert(find('inner thigh','Home').includes('Side-lying hip adduction'))
 assert(find('abductors','Home').includes('Banded hip abduction'))
 assert.equal(find('RDL').length,3)
 assert.equal(find('','All','Hamstrings','Machine').length,3)
 assert.equal(find('','All','Legs & hips').length>42,true)
 console.log('Lower body matches:',find('','All','Legs & hips').length)
 const old=emptyState()
 old.exercises.push({name:'Custom step',time:true,home:true},{name:'HIP ADDUCTION MACHINE',time:false,home:false})
 old.routines.push({name:'My legs',place:'Gym',ids:[31,30]})
 old.history.push({name:'Workout',start:0,end:5000,until:0,duration:5,items:[{id:30,sets:[{done:true,kg:0,n:5}]}]})
 assert(validate(old))
 adopt({payload:old,revision:3})
 assert.equal(db.exercises.length,101)
 assert.equal(db.exercises[db.history[0].items[0].id].name,'Custom step')
 assert.equal(db.exercises[db.routines.at(-1).ids[0]].name,'HIP ADDUCTION MACHINE')
 expandLibrary(db);assert.equal(db.exercises.length,101)
 document.body={scrollHeight:0}
 resetFilters();draft={ids:[]};library('pick');choose(31);assert.equal(draft.ids[0],31)
 mode='add';start({name:'Test',ids:[]});choose(31);assert.equal(db.active.items[0].id,31)
 assert(validate(db))
 console.log('PASS library search, filters, migration, custom indices, history, routines and live logging')
`)

