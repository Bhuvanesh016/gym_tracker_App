// Offline smoke tests with isolated memory storage and a simulated REST service.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const readSource=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const script=['config.js','movement.js','guides.js','warmups.js','app.js','cloud.js'].map(readSource).join('\n;\n')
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
 const dbBench=db.exercises.findIndex(e=>e.name==='Dumbbell bench press')
 openAlternatives(0,0);assert(substitute(0,dbBench));db.favorites=[0];persist();assert(validate(db))
 assert(dirty);assert.equal(people.size,0)
 openProfile(person('a'));await settle()
 assert.equal(done(db.active).length,1);assert(isFavorite(0));assert.equal(db.active.items[1].id,dbBench)
 navigator.onLine=true;await sync()
 assert.equal(people.get('a').revision,1)
 assert.equal(dirty,false)
 db.goal=5;persist();fail=true;await sync();assert(dirty)
 fail=false;await sync();assert.equal(people.get('a').payload.goal,5)
 db.goal=8;persist();loseRace=true;await sync();await sync()
 assert(conflict);assert.equal(db.goal,8)
 adopt(conflict);assert.equal(db.goal,5)
 signOut();assert.equal(db.goal,6);assert(!read(stateKey('a')))
 openProfile(person('b'));await settle();assert.equal(db.active,null);assert(!isFavorite(0))
 db.goal=9;persist();await sync()
 assert.equal(people.get('b').payload.goal,9)
 assert.equal(people.get('a').payload.goal,5)
 signOut();openProfile(person('a'));await settle()
 assert.equal(db.goal,5);assert(db.active);assert(isFavorite(0));assert.equal(db.active.items[1].id,dbBench)
 session.expires=1;await sync();assert.equal(session.refresh,'next')
 account();assert(modal.innerHTML.includes('a@example.test'))
 assert(!validate({...db,goal:0}))
 console.log('PASS guest isolation, offline resume, reconnect, retry, concurrent save conflict, sign-out, account switching, cloud restore, refresh and validation')
`)
for(const file of readSource('sw.js').matchAll(/'\.\/([^']+)'/g))assert(readSource(file[1]).length)
console.log('PASS cached files present')
const sw=readSource('sw.js')
assert(sw.includes("const cacheName='setflow-v2-4-preview7'"))
assert(sw.includes('skipWaiting()'))
assert(sw.includes('clients.claim()'))
console.log('PASS service worker activates updates immediately')
assert((readSource('app.js').match(/onerror=/g)||[]).length>=3)
console.log('PASS exercise images hide gracefully when missing')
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

await verify(`
 db=emptyState();db.exercises.push({name:'Custom step',time:true,home:true});expandLibrary(db)
 const id=name=>db.exercises.findIndex(e=>cleanName(e.name)===cleanName(name))
 const names=id=>rankAlternatives(id).map(e=>e.name)
 assert.equal(catalog.size,100)
 const missing=[...catalog.values()].filter(e=>!movementMeta.has(movementKey(e.name))).map(e=>e.name)
 assert.equal(missing.length,0,missing.join(', '))
 for(const name of movementMeta.keys())assert(catalog.has(name),name)
 for(const [key,e] of catalog){
  const i=id(e.name),result=rankAlternatives(i)
  assert(result.every(x=>x.id!==i&&x.id>=0&&x.id<db.exercises.length),key)
  assert.equal(new Set(result.map(x=>x.id)).size,result.length,key)
 }
 assert(names(id('Leg press')).includes('Goblet squat'))
 assert.deepEqual(names(id('Hip abduction machine')).slice(0,4),['Cable hip abduction','Banded hip abduction','Side-lying hip abduction','Lateral band walk'])
 assert.deepEqual(names(id('Hip adduction machine')),['Cable hip adduction','Side-lying hip adduction','Standing band hip adduction'])
 assert(rankAlternatives(id('Hip adduction machine'),'Home').every(x=>db.exercises[x.id].home))
 assert(rankAlternatives(id('Hip abduction machine'),'All','Band').every(x=>x.info.gear==='Band'))
 assert.equal(rankAlternatives(30).length,0)
 assert.equal(rankAlternatives(id('Tibialis raise')).length,0)
 db.exercises.push({name:'CABLE HIP ADDUCTION',time:false,home:false})
 assert(!names(id('Hip adduction machine')).includes('Cable hip adduction'))
 db.exercises.pop()
 document.querySelector=s=>s==='#timer'||s==='input:invalid'?null:main
 const press=(a)=>document.onclick({target:{closest:()=>({dataset:{a}})}})
 const routine=db.routines.find(x=>x.name==='Leg Day'),original=[...routine.ids],source=id('Leg press'),goblet=id('Goblet squat'),slot=1
 start(routine);assert.equal(db.active.items[slot].id,source)
 db.active.items[slot].sets[0]={kg:105,n:8,done:true};beginRest(db.active)
 db.active.items[slot].sets[1]={kg:105,n:9,done:false}
 const rest=db.active.until;const snapshot=structuredClone(db)
 press('showSwap:'+slot);press('swapCandidate:'+slot+':'+goblet)
 assert(modal.innerHTML.includes('This workout only'));assert(modal.innerHTML.includes('Update saved routine too'))
 navigator.onLine=false
 press('applySwap:'+slot+':'+goblet)
 assert.equal(db.active.until,rest);assert.equal(JSON.stringify(routine.ids),JSON.stringify(original))
 assert.equal(JSON.stringify(db.active.items[slot]),JSON.stringify({id:source,sets:[{kg:105,n:8,done:true}]}))
 assert.equal(db.active.items[slot+1].id,goblet)
 assert.equal(JSON.stringify(db.active.items[slot+1].sets),JSON.stringify([{kg:0,n:9,done:false},{kg:0,n:10,done:false}]))
 assert(validate(db));const saved=read(key);assert.equal(saved.active.items[slot+1].id,goblet)
 db=saved;go('Live');assert(validate(db));assert.equal(db.active.until,rest)
 // Subsequent saved-routine replacement follows the original slot even after a split.
 const next=id('Barbell squat')
 // Barbell squat already exists in this active routine; no duplicate alternative.
 assert(!availableSwaps(goblet,slot+1,'All','All equipment').some(x=>x.id===next))
 const hack=id('Hack squat');openAlternatives(goblet,slot+1);assert(substitute(slot+1,hack,true))
 assert.equal(db.routines.find(x=>x.name==='Leg Day').ids[slot],hack);assert.equal(db.active.routineLink.ids[slot],hack)
 assert.equal(JSON.stringify(db.active.items[slot].sets),JSON.stringify([{kg:105,n:8,done:true}]));assert.equal(db.active.until,rest)
 assert(validate(db))
 // A changed or ambiguous saved routine cannot be updated.
 db=structuredClone(snapshot);db.routines.find(x=>x.name==='Leg Day').name='Changed';openAlternatives(source,slot)
 assert.equal(linkedRoutine(db.active,slot,goblet),null);assert(!substitute(slot,goblet,true));assert(substitute(slot,goblet,false))
 db=structuredClone(snapshot);db.routines.push(structuredClone(db.routines.find(x=>x.name==='Leg Day')));openAlternatives(source,slot)
 assert(!substitute(slot,goblet,true));assert(substitute(slot,goblet,false))
 // Old workouts without provenance are safely session-only; unit changes reset count.
 db=emptyState();expandLibrary(db);start({name:'Test',ids:[id('Leg extension')]});const ext=id('Leg extension'),wall=id('Wall sit')
 db.active.items[0].sets[0]={kg:80,n:12,done:true};openAlternatives(ext,0)
 assert(!substitute(0,wall,true));assert(substitute(0,wall));assert.equal(db.active.items[1].sets[0].n,30);assert.equal(db.active.items[1].sets[0].kg,0)
 db.active.items[1].sets[0].done=true;press('save');assert(validate(db));assert.equal(db.history[0].items[0].id,ext);assert.equal(db.history[0].items[1].id,wall)
 assert(exerciseHistory(ext).includes('80 kg'));assert(exerciseHistory(wall).includes('30 sec'));assert.equal(JSON.stringify(recentIds()),JSON.stringify([ext,wall]))
 mode='library';press('favorite:'+ext);assert(isFavorite(ext));assert(validate(db));assert(!validate({...db,favorites:[ext,ext]}));assert(!validate({...db,favorites:[9999]}))
 openProfile(null);assert(isFavorite(ext));assert(!isFavorite(wall));assert.equal(db.history.length,1)
 console.log('PASS movement metadata coverage, distinct hip movement alternatives, custom and ambiguous IDs, workout and saved-routine swaps, duplicates, completed-set preservation, timer, offline reopen, unit conversion, history and favorites')
`)

const guideCatalog=runInNewContext(readSource('movement.js')+'\n'+readSource('guides.js')+'\n;[...exerciseGuides.entries()]')
assert.equal(guideCatalog.length,100)
const mapAssets=runInNewContext(readSource('muscle-assets.js')+'\n;muscleAssets')
assert.equal(mapAssets.length,100)
for(const [key,g] of guideCatalog){
 assert(g.name&&g.setup&&g.execution&&g.errors&&g.safety&&g.primary&&g.secondary,key)
 assert(g.primaryRegions.length&&g.secondaryRegions.length,key)
 assert(g.primaryRegions.every(m=>!g.secondaryRegions.includes(m)),key)
 const bytes=readFileSync(new URL(g.image,import.meta.url))
 assert.equal(bytes.subarray(0,4).toString(),'RIFF')
 assert.equal(bytes.subarray(8,12).toString(),'WEBP')
 assert(mapAssets.includes('./'+g.image),key)
}
await verify(`
 assert.equal(exerciseGuides.size,movementMeta.size)
 for(const [key,g] of exerciseGuides){assert(movementMeta.has(key));assert(![...g.primaryRegions,...g.secondaryRegions].some(r=>!muscleLabels[r]))}
 assert(exerciseGuides.get('hip abduction machine').primaryRegions.includes('abductors'))
 assert(exerciseGuides.get('hip adduction machine').primaryRegions.includes('adductors'))
 db=emptyState();expandLibrary(db)
 for(const g of exerciseGuides.values()){
  const id=localExercise(g.name);assert(id!==null,g.name)
  exerciseDetail(id);assert(modal.innerHTML.includes(g.image));assert(modal.innerHTML.includes('onerror'));assert(modal.innerHTML.includes('How to do it'))
 }
 db.exercises.push({name:'Custom movement sample',time:false,home:true})
 exerciseDetail(db.exercises.length-1);assert(!modal.innerHTML.includes('muscleMap'))
`)
console.log('PASS all 100 exercise guides, distinct muscle targets, local WebP assets, offline manifest, detail screens and custom fallback')
const motionPaths=runInNewContext(readSource('muscle-assets.js')+'\n;motionAssets')
assert.equal(motionPaths.length,3)
assert.equal(guideCatalog.filter(([,g])=>g.motion).length,3)
for(const [,g] of guideCatalog.filter(([,g])=>g.motion)){
 assert(motionPaths.includes('./'+g.motion))
 assert.equal(readFileSync(new URL(g.motion,import.meta.url)).subarray(8,12).toString(),'WEBP')
}
console.log('PASS three local pilot start/finish illustration assets')
const warmups=runInNewContext(readSource('warmups.js')+'\n;warmupRoutines')
assert.equal(warmups.length,6)
assert.equal([...warmups.map(s=>s.title)].join(','),'Running,Bouldering,Upper body,Lower body,Volleyball,Cricket')
assert.equal(warmups[0].items.length,12)
assert.equal(warmups[1].items.length,11)
assert.equal(warmups[2].items.length,12)
assert.equal(warmups[3].items.length,11)
assert.equal(warmups[4].items.length,12)
assert.equal(warmups[5].items.length,12)
for(const s of warmups)for(const w of s.items){
 assert(w.name&&w.cue&&w.target,w.name)
 assert(/reps|sec|min|steps|catches|each/.test(w.target),w.name)
}
assert(!/trey/i.test(script))
console.log('PASS warm-ups data: six routines, targets on every item, no stray references')
await verify(`
 db=emptyState();go('Warm-ups')
 const press=a=>document.onclick({target:{closest:()=>({dataset:{a}})}})
 // Category list: all six routines with counts, no detail items yet.
 assert(warmupsView().includes('Running'))
 assert(warmupsView().includes('Bouldering'))
 assert(warmupsView().includes('Upper body'))
 assert(warmupsView().includes('Lower body'))
 assert(warmupsView().includes('Volleyball'))
 assert(warmupsView().includes('Cricket'))
 assert(warmupsView().includes('12 warm-ups'))
 assert(warmupsView().includes('11 warm-ups'))
 assert(!warmupsView().includes('High knees'))
 assert(main.innerHTML.includes('Warm-ups'))
 // Drill into Running: full item list with targets, plus a back control.
 press('warmup:running')
 assert(warmupsView().includes('High knees'))
 assert(warmupsView().includes('10–15 reps'))
 assert(warmupsView().includes('5 min'))
 assert(warmupsView().includes('All warm-ups'))
 assert(!warmupsView().includes('Bouldering'))
 // Back returns to the category list.
 press('warmupsBack')
 assert(warmupsView().includes('Running'))
 assert(!warmupsView().includes('High knees'))
 // Bouldering detail shows its own items only.
 press('warmup:bouldering')
 assert(warmupsView().includes('Finger hangs'))
 assert(warmupsView().includes('30 sec'))
 assert(!warmupsView().includes('High knees'))
 // New categories drill into their own lists.
 press('warmupsBack')
 press('warmup:volleyball')
 assert(warmupsView().includes('Approach jumps without a ball'))
 assert(warmupsView().includes('Light passing against a wall'))
 assert(!warmupsView().includes('Finger hangs'))
 press('warmupsBack')
 press('warmup:cricket')
 assert(warmupsView().includes('Torso twists'))
 assert(warmupsView().includes('Light catching practice'))
 assert(!warmupsView().includes('Approach jumps without a ball'))
 press('warmupsBack')
 // Re-entering the tab from the nav resets to the category list.
 press('Warm-ups')
 assert(warmupsView().includes('Running'))
 assert(!warmupsView().includes('Finger hangs'))
 console.log('PASS warm-ups category list, detail views, back navigation and nav reset')
`)
