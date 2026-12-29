const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const paths={
 Home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
 Workouts:'M2 9v6m4-9v12m12-12v12m4-9v6M2 12h20',
 History:'M3 4v6h6M3 10a9 9 0 1 1 1 7m8-10v6l4 2',
 Progress:'M4 20v-6m8 6V5m8 15V9',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
 plus:'M5 12h14M12 5v14',back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',
 next:'m9 6 6 6-6 6',check:'m4 12 5 5L20 6',close:'M6 6l12 12M18 6 6 18',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 'Warm-ups':'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='')=>`<button data-a="${a}" class="${c}" ${label?'aria-label="'+label+'"':''}>${t}</button>`
const exercises=['Bench press','Incline dumbbell press','Shoulder press','Lateral raise','Triceps pushdown','Lat pulldown','Seated row','Dumbbell curl','Deadlift','Barbell squat','Leg press','Calf raise','Push-up','Bodyweight squat','Reverse lunge','Glute bridge','Mountain climber','Bicycle crunch','Plank','Burpee','Pull-up','Dumbbell row','Goblet squat','Jumping jack','Wall sit','Side plank','Superman','Hip thrust','Hammer curl','Dips'].map((name,i)=>({name,time:[18,24,25].includes(i),home:i>=12&&i<=26||i===29}))
// Entries are append-only. Saved routines and sets use indices into the user's own array.
const catalogText=`Bench press|Chest Triceps|Barbell|flat bench
Incline dumbbell press|Chest Shoulders|Dumbbells
Shoulder press|Shoulders Triceps|Dumbbells|overhead press ohp
Lateral raise|Shoulders|Dumbbells|side delts
Triceps pushdown|Triceps|Cable|pressdown
Lat pulldown|Back Biceps|Cable|lats
Seated row|Back Biceps|Cable
Dumbbell curl|Biceps|Dumbbells
Deadlift|Glutes Hamstrings Back|Barbell|conventional
Barbell squat|Quads Glutes|Barbell|back squat
Leg press|Quads Glutes|Machine
Calf raise|Calves|Machine|standing
Push-up|Chest Triceps|Bodyweight|pushup
Bodyweight squat|Quads Glutes|Bodyweight|air squat
Reverse lunge|Quads Glutes|Bodyweight|backward
Glute bridge|Glutes Hamstrings|Bodyweight
Mountain climber|Core Cardio|Bodyweight
Bicycle crunch|Core|Bodyweight
Plank|Core|Bodyweight
Burpee|Cardio|Bodyweight
Pull-up|Back Biceps|Bar|pullup
Dumbbell row|Back Biceps|Dumbbells
Goblet squat|Quads Glutes|Dumbbells
Jumping jack|Cardio|Bodyweight
Wall sit|Quads|Bodyweight
Side plank|Core|Bodyweight
Superman|Back Glutes|Bodyweight
Hip thrust|Glutes|Barbell
Hammer curl|Biceps|Dumbbells
Dips|Triceps Chest|Bars
Hip abduction machine|Abductors Glutes|Machine|seated hip abductor legs out
Hip adduction machine|Adductors|Machine|seated hip adductor legs in
Cable hip abduction|Abductors Glutes|Cable|standing
Cable hip adduction|Adductors|Cable|standing
Side-lying hip abduction|Abductors Glutes|Bodyweight|side leg raise
Side-lying hip adduction|Adductors|Bodyweight|inner leg lift
Banded hip abduction|Abductors Glutes|Band|seated
Lateral band walk|Abductors Glutes|Band|side steps crab walk
Clamshell|Abductors Glutes|Bodyweight|clam shell
Standing band hip adduction|Adductors|Band
Sumo squat|Quads Adductors Glutes|Dumbbells|wide stance
Lateral lunge|Quads Adductors Glutes|Bodyweight|side lunge
Leg extension|Quads|Machine|knee extension
Hack squat|Quads Glutes|Machine
Smith machine squat|Quads Glutes|Machine
Front squat|Quads Glutes|Barbell
Bulgarian split squat|Quads Glutes|Bench|rear foot elevated
Split squat|Quads Glutes|Bodyweight|static lunge
Forward lunge|Quads Glutes|Bodyweight
Walking lunge|Quads Glutes|Dumbbells
Step-up|Quads Glutes|Step|step up box
Single-leg press|Quads Glutes|Machine|unilateral
Seated leg curl|Hamstrings|Machine|hamstring curl
Lying leg curl|Hamstrings|Machine|prone hamstring curl
Standing leg curl|Hamstrings|Machine|single leg curl
Romanian deadlift|Hamstrings Glutes|Barbell|rdl
Dumbbell Romanian deadlift|Hamstrings Glutes|Dumbbells|rdl
Single-leg Romanian deadlift|Hamstrings Glutes|Dumbbells|rdl
Good morning|Hamstrings Glutes Back|Barbell
Sliding leg curl|Hamstrings Glutes|Sliders|towel hamstring curl
Banded leg curl|Hamstrings|Band|hamstring curl
Sumo deadlift|Glutes Adductors Hamstrings|Barbell
Cable glute kickback|Glutes|Cable|hip extension
Cable pull-through|Glutes Hamstrings|Cable
Single-leg glute bridge|Glutes Hamstrings|Bodyweight
Donkey kick|Glutes|Bodyweight|quadruped hip extension
Fire hydrant|Abductors Glutes|Bodyweight|quadruped hip abduction
Seated calf raise|Calves|Machine|soleus
Leg press calf raise|Calves|Machine
Single-leg calf raise|Calves|Bodyweight
Standing bodyweight calf raise|Calves|Bodyweight|heel raise
Tibialis raise|Shins|Bodyweight|toe raise
Dumbbell bench press|Chest Triceps|Dumbbells
Incline barbell bench press|Chest Triceps|Barbell
Chest press machine|Chest Triceps|Machine
Cable fly|Chest|Cable|crossover
Pec deck|Chest|Machine|chest fly
Incline push-up|Chest Triceps|Bench
Barbell row|Back Biceps|Barbell|bent over
Chin-up|Back Biceps|Bar|chinup
Face pull|Shoulders Back|Cable|rear delts
Reverse pec deck|Shoulders Back|Machine|rear delt fly
Band row|Back Biceps|Band
Back extension|Back Glutes|Bench|hyperextension
Barbell overhead press|Shoulders Triceps|Barbell|ohp military
Front raise|Shoulders|Dumbbells
Barbell curl|Biceps|Barbell
Preacher curl|Biceps|Machine
Cable curl|Biceps|Cable
Overhead triceps extension|Triceps|Dumbbells
Skull crusher|Triceps|Barbell|lying triceps extension
Bench dip|Triceps|Bench
Dead bug|Core|Bodyweight
Bird dog|Core Back|Bodyweight
Reverse crunch|Core|Bodyweight
Hanging knee raise|Core|Bar
Cable crunch|Core|Cable
Russian twist|Core|Bodyweight
Hollow hold|Core|Bodyweight
High knees|Cardio|Bodyweight`
const cleanName=s=>s.toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim()
const legGroups=['Quads','Hamstrings','Glutes','Abductors','Adductors','Calves','Shins']
const searchTerms={Quads:'quadriceps front thigh',Hamstrings:'back thigh hams',Abductors:'outer thigh outer hip abduction',Adductors:'inner thigh adduction',Calves:'calf',Shoulders:'delts',Core:'abs abdominals'}
const catalog=new Map(catalogText.split('\n').map((line,index)=>{
 const [name,groups,gear,aliases='']=line.split('|')
 const muscles=groups.split(' ')
 const legs=muscles.some(m=>legGroups.includes(m))
 const keywords=cleanName([name,groups,gear,aliases,legs?'legs lower body':'',...muscles.map(m=>searchTerms[m]||'')].join(' '))
 const home=index<30?exercises[index].home:!['Barbell','Machine','Cable'].includes(gear)
 return [cleanName(name),{name,muscles,gear,legs,keywords,home,time:['Hollow hold','High knees'].includes(name)}]
}))
const upgraded=new WeakSet()
function expandLibrary(data){
 if(upgraded.has(data))return
 const present=new Set(data.exercises.map(e=>cleanName(e.name)))
 for(const [key,{name,time,home}] of catalog){
  if(!present.has(key))data.exercises.push({name,time,home})
 }
 upgraded.add(data)
}
function exerciseInfo(e){
 const entry=catalog.get(cleanName(e.name))
 if(entry)return entry
 const muscles=e.muscle?[e.muscle]:[]
 return {muscles,legs:legGroups.includes(e.muscle),gear:'Custom',keywords:cleanName(e.name+' '+muscles.join(' ')+' custom')}
}
const muscleOptions=[...new Set([...legGroups,...[...catalog.values()].flatMap(e=>e.muscles)])]
const equipmentOptions=[...new Set([...catalog.values()].map(e=>e.gear))].sort()
function selectOptions(options,selected){
 return options.map(v=>'<option'+(v===selected?' selected':'')+'>'+v+'</option>').join('')
}
const presets=[
 ['Push Day','Gym',[0,1,2,3,4]],['Full Body','Home',[13,12,14,15,18]],['Pull Day','Gym',[8,5,6,7]],['Core Circuit','Home',[16,17,18,25]],['Leg Day','Gym',[9,10,27,11]],['Quick HIIT','Home',[23,19,16,13]]
].map(([name,place,ids])=>({name,place,ids}))
const key='setflow.1'
const emptyState=()=>structuredClone({exercises,routines:presets,history:[],active:null,rest:60,goal:4})
let db
let page='Home',filter='All',draft,noticeTimer,uid=0,warmupCategory=null
function toast(s){clearTimeout(noticeTimer);$('aside').textContent=s;noticeTimer=setTimeout(()=>$('aside').textContent='',3200)}
function save(){return persist()}
function art(kind=0){
 const id='g'+uid++
 const metal=`url(#${id})`,rim=`url(#${id}r)`
 const plate=(x,r,w)=>`<g transform="translate(${x} 0)"><rect x="${-w}" y="${-r}" width="${w}" height="${2*r}" fill="${metal}"/><ellipse cx="${-w}" rx="${r*.4}" ry="${r}" fill="${metal}"/><ellipse rx="${r*.4}" ry="${r}" fill="${rim}" stroke="#e2dcff" stroke-width=".9"/><ellipse rx="${r*.32}" ry="${r*.84}" fill="#211d38" stroke="#777395"/><ellipse rx="${r*.26}" ry="${r*.72}" fill="${rim}"/></g>`
 return `<svg class="art" viewBox="0 0 240 180" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#f7f4ff"/><stop offset=".1" stop-color="#948ac0"/><stop offset=".25" stop-color="#514774"/><stop offset=".5" stop-color="#1a1729"/><stop offset=".8" stop-color="#0e0d17"/><stop offset="1" stop-color="#625087"/></linearGradient><linearGradient id="${id}r" x2=".9" y2=".6"><stop stop-color="#c4b8fe"/><stop offset=".4" stop-color="#574f76"/><stop offset="1" stop-color="#161421"/></linearGradient></defs>
 <g transform="translate(120 90) rotate(-32)">${kind===1?`<rect x="-41" y="-72" width="82" height="82" rx="32" stroke="${metal}" stroke-width="19" fill="none"/><rect x="-64" y="-23" width="128" height="100" rx="44" fill="${rim}"/><circle cy="26" r="28" fill="#242137"/><path d="M-15 38 -5 14H4L-6 38M0 38 10 14H19L9 38" fill="#cdff57"/>`:kind===2?plate(16,82,34)+plate(24,28,8):`
 ${plate(-90,34,15)+plate(-70,52,19)+plate(-49,61,20)}
 <rect x="-48" y="-11" width="116" height="22" fill="${metal}"/>
 ${Array.from({length:20},(_,i)=>`<path d="M${-36+i*4} -10l-4 20" stroke="#aea7c6" opacity=".45"/>`).join('')}
 ${plate(67,61,20)+plate(87,52,19)+plate(103,34,15)+plate(114,15,11)}`}</g></svg>`
}
const day=d=>new Date(d).toDateString()
const dateText=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric'})
const clock=s=>[Math.floor(s/60),s%60].map(x=>String(x).padStart(2,'0')).join(':')
const elapsed=a=>Math.max(0,Math.floor((Date.now()-a.start)/1000))
const done=a=>a.items.flatMap(x=>x.sets.filter(s=>s.done))
const weight=a=>Math.round(a.items.reduce((v,x)=>v+(db.exercises[x.id].time?0:x.sets.reduce((t,s)=>t+s.kg*s.n,0)),0)*10)/10
function week(){
 let d=new Date(),today=day(d)
 d.setDate(d.getDate()-(d.getDay()+6)%7)
 let count=0,days=''
 for(let i=0;i<7;i++){
 let n=db.history.filter(h=>day(h.end)===day(d)).length
 count+=n
 days+=`<div class="${today===day(d)?'today':''}"><small>${'MTWTFSS'[i]}</small><b class="${n?'hit':''}">${n?icon('check'):d.getDate()}</b></div>`
 d.setDate(d.getDate()+1)
 }
 return `<div class="line"><h2>This week</h2><span>${count} / ${db.goal} workouts</span></div><section class="week">${days}</section>`
}
function routines(limit){
 return db.routines.map((r,i)=>({...r,i})).filter(r=>filter==='All'||r.place===filter).slice(0,limit).map(r=>btn('view:'+r.i,`<div class="tile t${r.i%4}">${art(r.place==='Home'?1:r.i%4===2?2:0)}</div><div>${esc(r.name)}<small>${r.place} &nbsp; · &nbsp; ${r.ids.length} exercises</small></div>${icon('next')}`,'row')).join('')||'<p>No routines here yet.</p>'
}
function home(){
 const a=db.active,i=db.history.length%db.routines.length,r=db.routines[i]
 return `<header><strong><i></i>SetFlow</strong>${btn('settings',icon('settings'),'round','Settings')}</header>
 ${week()}
 <section class="hero">${art()}<div class="tag">${icon('bolt')} ${a?'IN PROGRESS':'UP NEXT'}</div>
 <h1>${esc(a?a.name:r.name)}</h1>
 <div>${a?done(a).length+' sets logged':r.place+' &nbsp; · &nbsp; '+r.ids.length+' exercises'}</div>
 ${btn(a?'Live':'start:'+i,(a?'Resume':'Start workout')+icon('arrow'),'lime')}</section>
 <div class="line"><h2>My routines</h2>${btn('Workouts','View all '+icon('next'),'link')}</div>
 ${routines(3)}${btn('new',icon('plus')+'Create routine','outline')}`
}
function tabs(){return '<section class="tabs">'+['All','Gym','Home'].map(x=>btn('filter:'+x,x,x===filter?'selected':'')).join('')+'</section>'}
function previous(id){return db.history.flatMap(h=>h.items.filter(x=>x.id===id))[0]?.sets}
function setFor(id,index){
 const old=previous(id)?.[index]
 return {kg:old?.kg??0,n:old?.n??(db.exercises[id].time?30:10),done:false}
}
function item(id){return {id,sets:[0,1,2].map(i=>setFor(id,i))}}
function start(r){
 if(!db.active){
  const linked=db.routines.includes(r),items=r.ids.map((id,pos)=>linked?{...item(id),routineSlot:pos}:item(id))
  db.active={name:r.name,start:Date.now(),items,until:0}
  if(linked)db.active.routineLink={name:r.name,place:r.place,ids:[...r.ids]}
  save()
 }
 go('Live')
}
function live(){
 let a=db.active
 return `<header>${btn('Home',icon('back'),'round','Minimize workout')}<b id="elapsed"></b>${btn('finish','Finish','lime')}</header><h1>${esc(a.name)}</h1><div id="timer"></div>
 ${a.items.map(({id,sets},i)=>{
 let e=db.exercises[id],prev=previous(id)
 return `<section class="card"><div class="line"><h3>${esc(e.name)}</h3>${btn('remove:'+i,icon('close'),'','Remove exercise')}</div>
 <div class="grid"><small>Set</small><small>Last</small><small>${e.time?'':'kg'}</small><small>${e.time?'Sec':'Reps'}</small><span></span></div>
 ${sets.map((s,j)=>{
 const p=prev?.[j],k=i+':'+j
 const field=f=>`<input aria-label="Set ${j+1} ${f==='kg'?'kg':e.time?'seconds':'reps'}" type="number" step="any" min="0" inputmode="${f==='kg'?'decimal':'numeric'}" data-field="${k}:${f}" value="${s[f]}" ${s.done?'disabled':''}>`
 return `<div class="grid ${s.done?'completed':''}">${btn('drop:'+k,(j+1)+' ×','','Delete set '+(j+1))}<small>${p?(e.time?p.n+'s':p.kg+'×'+p.n):'–'}</small>${e.time?'<span></span>':field('kg')}${field('n')}${btn('tick:'+k,icon('check'),'box',s.done?'Undo set':'Complete set')}</div>`
 }).join('')}<div class="exerciseActions">${btn('set:'+i,'+ Add set','link')}${sets.some(s=>!s.done)&&rankAlternatives(id).length?btn('showSwap:'+i,'Find alternative','swapLink'):''}</div></section>`
 }).join('')}${btn('add','+ Add exercise','outline')}${btn('discard','Discard workout','danger wide')}`
}
function tick(){
 const a=db?.active
 if(!a||!$('#timer'))return
 $('#elapsed').textContent=clock(elapsed(a))
 const bar=$('#timer')
 const left=db.rest?Math.max(0,Math.ceil((a.until-Date.now())/1000)):0
 const state=!db.rest?'off':left?'running':a.until?'ready':'idle'
 if(bar.dataset.state!==state){
  bar.dataset.state=state
  const label={off:'Rest timer off',idle:'Rest '+clock(db.rest),ready:'Next set',running:'Rest'}[state]
  const controls=left?btn('extend','+15s')+btn('skip','Skip'):db.rest?btn('restart',a.until?'Restart':'Start'):''
  bar.innerHTML='<div class="rest">'+btn('restOptions',icon('time')+'<span role="status">'+label+'</span><b id="countdown"></b>','restOptions','Rest timer settings')+controls+'</div>'+(left?'<progress aria-label="Rest remaining"></progress>':'')
 }
 if(left){
  $('#countdown').textContent=clock(left)
  const meter=bar.querySelector('progress')
  meter.max=Math.max(db.rest,Number(a.restTotal)||0,left)
  meter.value=left
 }
}
setInterval(()=>{if(!document.hidden&&page==='Live')tick()},1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
function restControls(){
 const seconds=db.rest||db.lastRest||60
 return `<label class="autoRest">Auto-start after each set<input type="checkbox" id="automatic" role="switch" ${db.rest?'checked':''}></label>
 <div class="durations">${[30,60,90,120].map(n=>btn('duration:'+n,n+'s')).join('')}</div>
 <label>Rest in seconds<input id="rest" type="number" inputmode="numeric" min="1" max="3600" value="${seconds}"></label>`
}
function updateRest(){
 const seconds=Number($('#rest').value)
 const enabled=$('#automatic').checked
 if(enabled&&!valid(seconds,1,3600)){alert('Choose 1 to 3600 seconds.');return false}
 if(valid(seconds,1,3600))db.lastRest=seconds
 db.rest=enabled?seconds:0
 if(db.active&&!enabled)db.active.until=0
 return true
}
function beginRest(a){
 a.restTotal=db.rest
 a.until=db.rest?Date.now()+db.rest*1000:0
}
function historyView(){return db.history.map((a,i)=>btn('log:'+i,`<div>${esc(a.name)}<small>${new Date(a.end).toLocaleDateString()} · ${clock(a.duration)} · ${done(a).length} sets</small></div>${icon('next')}`,'row')).join('')||'<p>Finish a workout to see it here.</p>'}
function warmupsView(){
 const s=warmupRoutines.find(r=>r.id===warmupCategory)
 if(!s)return warmupRoutines.map(s=>btn('warmup:'+s.id,`<div>${esc(s.title)}<small>${esc(s.tag)} &nbsp; · &nbsp; ${s.items.length} warm-ups</small></div>${icon('next')}`,'row')).join('')
 return btn('warmupsBack',icon('back')+'All warm-ups','link')+`<div class="line"><h2>${esc(s.title)}</h2><span>${esc(s.tag)}</span></div>`+s.items.map(w=>`<div class="row warmupRow"><span class="warmupCheck" aria-hidden="true"></span><div>${esc(w.name)}<small>${esc(w.cue)}</small></div><b>${esc(w.target)}</b></div>`).join('')
}
function progress(){
 let records=new Map()
 for(const h of db.history)for(const x of h.items)for(const s of x.sets){
 const old=records.get(x.id)
 if(!old||s.kg>old.kg||s.kg===old.kg&&s.n>old.n)records.set(x.id,s)
 }
 const recent=db.history.slice(0,6).reverse()
 return week()+`<section class="card"><h3>Sets per session</h3><div class="chart">${recent.map(a=>`<div>${done(a).length}<b style="height:${95*done(a).length/Math.max(...recent.map(x=>done(x).length))}px"></b>${dateText(a.end)}</div>`).join('')||'Complete a session to start your chart.'}</div></section><h2>Personal records</h2>`+
 [...records].map(([id,s])=>`<div class="row">${esc(db.exercises[id].name)}<b>${db.exercises[id].time?s.n+' sec':(s.kg?s.kg+' kg × ':'')+s.n+' reps'}</b></div>`).join('')
}
function go(p){
 expandLibrary(db)
 modal.close()
 if(page!==p)window.scrollTo(0,0)
 page=p
 const title=`<header><h1>${p}</h1>${btn('settings',icon('settings'),'round','Settings')}</header>`
 main.innerHTML=p==='Home'?home():p==='Live'?live():title+(p==='Workouts'?`${db.active?btn('Live','Resume workout','lime wide'):btn('quick','Start empty workout','lime wide')}${tabs()}${routines()}${btn('new','+ Create routine','outline')}${btn('library','Exercise library','wide')}`:p==='History'?historyView():p==='Warm-ups'?warmupsView():progress())
 $('nav').innerHTML=p==='Live'?'':['Home','Workouts','Warm-ups','History','Progress'].map(k=>btn(k,icon(k)+k,k===p?'on':'')).join('')
 if(p==='Home')main.querySelector('header').insertAdjacentHTML('afterend','<button data-a="account" id="cloud"></button>')
 paintStatus()
 tick()
}
function show(title,body){
 modal.innerHTML=`<header><h2>${esc(title)}</h2>${btn('close',icon('close'),'round','Close')}</header>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function confirmAction(title,a,label){show(title,btn(a,label,'lime wide')+btn('close','Cancel','wide'))}
function builder(){
 show(draft.idx==null?'New routine':'Edit routine',`<label>Routine name<input id="name" maxlength="50" value="${esc(draft.name)}" placeholder="e.g. Monday strength"></label><label>Location<select id="place"><option>Gym</option><option ${draft.place==='Home'?'selected':''}>Home</option></select></label>
 ${draft.ids.map((id,i)=>`<div class="line">${esc(db.exercises[id].name)}${btn('omit:'+i,icon('close'),'','Remove')}</div>`).join('')}
 ${btn('pick','+ Add exercises ('+draft.ids.length+')','outline')}${btn('store','Save routine','lime wide')}`)
}
let mode,query='',locationFilter='All',muscleFilter='All muscles',gearFilter='All equipment',libraryScope='All'
function resetFilters(){
 query='';locationFilter='All';muscleFilter='All muscles';gearFilter='All equipment';libraryScope='All'
}
function library(m){
 mode=m
 show(m==='library'?'Exercise library':'Add exercises',`<input id="search" type="search" placeholder="Try inner thigh, RDL, leg curl…" aria-label="Search exercises" value="${esc(query)}">
 <div class="tabs">${['All','Gym','Home'].map(v=>btn('loc:'+v,v,v===locationFilter?'selected':'')).join('')}</div>
 ${m==='library'?'<div class="tabs scopeTabs">'+['All','Favorites','Recent'].map(v=>btn('scope:'+v,v,v===libraryScope?'selected':'')).join('')+'</div>':''}
 <div class="libraryFilters"><select id="muscles" aria-label="Muscle group">${selectOptions(['All muscles','Legs & hips',...muscleOptions],muscleFilter)}</select>
 <select id="gear" aria-label="Equipment">${selectOptions(['All equipment',...equipmentOptions,'Custom'],gearFilter)}</select></div>
 <div class="line"><span id="resultCount" role="status"></span>${btn('clearFilters','Reset','link')}${btn('create','+ Custom','link')}</div>
 <div id="list"></div>${mode==='pick'?btn('builder','Done','lime wide sticky'):''}`)
 list()
}
function matchesExercise(e,info){
 const locationOK=locationFilter==='All'||(locationFilter==='Home'?e.home:!e.home||['Bench','Dumbbells','Bar','Bars'].includes(info.gear))
 const muscleOK=muscleFilter==='All muscles'||(muscleFilter==='Legs & hips'?info.legs:info.muscles.includes(muscleFilter))
 return locationOK&&muscleOK&&(gearFilter==='All equipment'||info.gear===gearFilter)&&cleanName(query).split(' ').every(word=>info.keywords.includes(word))
}
function list(){
 let count=0
 const recent=recentIds()
 const ids=mode==='library'&&libraryScope==='Recent'?recent:db.exercises.map((_,i)=>i)
 $('#list').innerHTML=ids.map(i=>{
  const e=db.exercises[i],info=exerciseInfo(e)
  if(mode==='library'&&libraryScope==='Favorites'&&!isFavorite(i))return ''
  if(!matchesExercise(e,info))return ''
  count++
  const sub=[info.muscles.slice(0,2).join(' / '),info.gear==='Custom'?(e.home?'Home':'Gym'):info.gear,e.time?'Sec':'Reps'].filter(Boolean).join(' · ')
  const symbol=mode==='library'?'next':mode==='pick'&&draft.ids.includes(i)?'check':'plus'
  const guide=localExercise(e.name)===i?exerciseGuides.get(movementKey(e.name)):null
  return btn('choose:'+i,`${guide&&mode==='library'?'<img class="muscleThumb" src="'+esc(guide.image)+'" alt="" width="58" height="48" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">':''}<div>${esc(e.name)}<small>${esc(sub)}</small></div>${icon(symbol)}`,'row')
 }).join('')||'<p>No matches. Try resetting your filters.</p>'
 $('#resultCount').textContent=count+(count===1?' exercise':' exercises')
}
// All references resolve against the current user's append-only exercise IDs.
function localExercise(name){
 const key=movementKey(name), matches=db.exercises.map((e,id)=>({e,id})).filter(({e})=>movementKey(e.name)===key)
 return matches.length===1?matches[0].id:null
}
function rankAlternatives(id,place='All',gear='All equipment'){
 const e=db.exercises[id],source=e&&movementMeta.get(movementKey(e.name))
 if(!source||localExercise(e.name)!==id)return []
 const info=exerciseInfo(e),preferred=preferredSwaps.get(movementKey(e.name))||[],difficulties=['Beginner','Intermediate','Advanced']
 return [...movementMeta.values()].flatMap(candidate=>{
  const target=localExercise(candidate.name),entry=db.exercises[target],pattern=source.patterns.find(p=>candidate.patterns.includes(p))
  if(target===null||target===id||!entry||!pattern)return []
  const targetInfo=exerciseInfo(entry)
  if(place==='Home'&&!entry.home||gear!=='All equipment'&&targetInfo.gear!==gear)return []
  const priority=preferred.indexOf(candidate.name)
  // Rank close movement patterns and muscle overlap first, then similar difficulty.
  const shared=targetInfo.muscles.filter(m=>info.muscles.includes(m)).length
  const score=priority>=0?1000-priority:100-15*source.patterns.indexOf(pattern)-5*candidate.patterns.indexOf(pattern)+shared*3+(targetInfo.muscles[0]===info.muscles[0]?3:0)-2*Math.abs(difficulties.indexOf(source.difficulty)-difficulties.indexOf(candidate.difficulty))+(targetInfo.gear!==info.gear?1:0)
  return [{id:target,name:entry.name,info:targetInfo,pattern,score,note:candidate.note,difficulty:candidate.difficulty}]
 }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))
}
function isFavorite(id){return (db.favorites||[]).includes(id)}
function recentIds(){return [...new Set(db.history.flatMap(h=>h.items.filter(x=>x.sets.some(s=>s.done)).map(x=>x.id)))]}
function exerciseSessions(id){
 return db.history.map(h=>({date:h.end,sets:h.items.filter(x=>x.id===id).flatMap(x=>x.sets.filter(s=>s.done))})).filter(h=>h.sets.length)
}
function exerciseHistory(id){
 const e=db.exercises[id],sessions=exerciseSessions(id).slice(0,6)
 if(!sessions.length)return '<p>No sets logged yet.</p>'
 const unit=e.time?'seconds':sessions.some(h=>h.sets.some(s=>s.kg>0))?'kg':'reps'
 const points=sessions.slice().reverse().map(h=>({date:h.date,value:Math.max(...h.sets.map(s=>unit==='kg'?s.kg:s.n))}))
 const max=Math.max(1,...points.map(p=>p.value)),format=s=>e.time?s.n+' sec':s.kg+' kg × '+s.n
 return `<div class="exerciseChart"><small>Best ${unit==='kg'?'load':unit} per session · last ${points.length}</small><div class="chart">${points.map(p=>`<div><span>${p.value}</span><b aria-hidden="true" style="height:${Math.max(3,82*p.value/max)}px"></b>${dateText(p.date)}</div>`).join('')}</div></div>${sessions.map(h=>`<div class="historyLine"><b>${esc(dateText(h.date))} · ${h.sets.length} sets</b><p>${esc(h.sets.map(format).join(' · '))}</p></div>`).join('')}`
}
function exerciseDetail(id){
 const e=db.exercises[id],info=exerciseInfo(e),metadata=movementMeta.get(movementKey(e.name)),guide=localExercise(e.name)===id?exerciseGuides.get(movementKey(e.name)):null
 const alternatives=rankAlternatives(id)
 const cue=info.muscles[0]==='Abductors'?'Abduction moves the leg outward.':info.muscles[0]==='Adductors'?'Adduction moves the leg inward.':''
 const details=guide?`<section class="card movementGuide"><h3>Muscles involved</h3><img class="muscleMap" src="${esc(guide.image)}" width="420" height="344" alt="Front and back body maps highlighting the muscles listed below" onerror="this.style.display='none'"><div class="muscleLegend"><span class="primaryKey">Primary</span><span class="secondaryKey">Supporting</span></div><dl><dt>Primary muscles</dt><dd>${esc(guide.primary)}</dd><dt>Supporting muscles</dt><dd>${esc(guide.secondary)}</dd></dl><h3>How to do it</h3>${guide.motion?'<img class="motionMap" src="'+esc(guide.motion)+'" width="640" height="310" alt="Simplified start and finish positions for '+esc(e.name)+'" onerror="this.style.display=\'none\'">':''}<dl><dt>Setup</dt><dd>${esc(guide.setup)}</dd><dt>Execution</dt><dd>${esc(guide.execution)}</dd><dt>Common mistakes</dt><dd>${esc(guide.errors)}</dd><dt>Safety</dt><dd>${esc(guide.safety)}</dd></dl><a href="${esc(guide.source)}" target="_blank" rel="noopener noreferrer">${guide.sourceDirect?'Movement reference':'Exercise reference directory'}</a><p class="guideNote">Muscle map shows approximate regions; illustrated movement, where provided, is schematic. General guidance; adjust for your ability and equipment.</p></section>`:''
 return show(e.name,`<div class="detailMeta"><span>${esc(info.muscles.join(' · ')||'Custom exercise')}</span><small>${esc(info.gear)} · ${e.time?'Seconds':'Reps and optional weight'}${metadata?' · '+esc(metadata.difficulty):''}</small>${cue?'<p>'+cue+'</p>':''}</div>${btn('favorite:'+id,isFavorite(id)?'★ Favorited':'☆ Add to favorites','outline')}${details}${alternatives.length?btn('showAlternatives:'+id,'Find alternatives '+icon('arrow'),'outline'):''}<h3>Exercise history</h3>${exerciseHistory(id)}${btn('fromLibrary:'+id,db.active?'Add to current workout':'Start with this exercise','lime wide')}${btn('backLibrary','Back to results','wide')}`)
}
let swapContext
function openAlternatives(id,slot=null){
 swapContext={id,slot,place:'All',gear:'All equipment',start:db.active?.start,source:slot===null?null:db.active?.items[slot]}
 return renderAlternatives()
}
function availableSwaps(id,slot,place,gear){
 const candidates=rankAlternatives(id,place,gear)
 return slot===null?candidates:candidates.filter(({id})=>!db.active?.items.some((x,i)=>i!==slot&&x.id===id))
}
function renderAlternatives(){
 if(!swapContext)return
 const {id,slot,place,gear}=swapContext,e=db.exercises[id]
 if(!e)return
 const candidates=availableSwaps(id,slot,place,gear).slice(0,5)
 const back=slot===null?btn('backExercise:'+id,'Back to exercise','wide'):btn('close','Back to workout','wide')
 return show('Alternatives',`<p class="altIntro">Instead of <b>${esc(e.name)}</b>. These are related movements, not equivalent loads. Difficulty is an estimate; choose an exercise you know how to perform.</p><div class="libraryFilters"><select id="altPlace" aria-label="Location">${selectOptions(['All','Home'],place)}</select><select id="altGear" aria-label="Available equipment">${selectOptions(['All equipment',...equipmentOptions],gear)}</select></div><div class="line"><span>Suggested matches</span></div>${candidates.map(c=>btn(slot===null?'altDetail:'+c.id:'swapCandidate:'+slot+':'+c.id,`<div><b>${esc(c.name)}</b><small>${esc(c.info.gear)} · ${esc(c.difficulty)} · ${esc(c.info.muscles.join(' / '))}</small><small>${esc(c.note)}</small></div>${icon('next')}`,'row altRow')).join('')||'<p>No suitable matches with these filters. Try different equipment or add a custom exercise.</p>'}${back}`)
}
function sameRoutine(a,b){return a.name===b.name&&a.place===b.place&&a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i])}
function linkedRoutine(a,slot,target){
 const pos=a?.items[slot]?.routineSlot,link=a?.routineLink
 if(!link||!valid(pos,0,link.ids.length-1))return null
 const matches=db.routines.map((r,i)=>({r,i})).filter(({r})=>sameRoutine(r,link))
 if(matches.length!==1||matches[0].r.ids.some((id,i)=>id===target&&i!==pos))return null
 return {...matches[0],pos}
}
function validSwapContext(slot){return swapContext?.slot===slot&&swapContext.start===db.active?.start&&swapContext.source===db.active?.items[slot]}
function confirmSwap(slot,target){
 const a=db.active,source=a?.items[slot]
 if(!source||!validSwapContext(slot)||!availableSwaps(source.id,slot,'All','All equipment').some(c=>c.id===target))return
 const pending=source.sets.filter(s=>!s.done).length,logged=source.sets.length-pending
 if(!pending)return toast('All sets are completed. Add a new exercise instead.')
 const next=db.exercises[target],linked=linkedRoutine(a,slot,target)
 return show('Replace remaining sets',`<div class="swapSummary"><span>${esc(db.exercises[source.id].name)}</span>${icon('arrow')}<b>${esc(next.name)}</b></div><p>${pending} unfinished ${pending===1?'set':'sets'} will move to the alternative. ${logged?logged+' completed '+(logged===1?'set stays':'sets stay')+' under the original exercise. ':''}Weights reset to 0 kg; adjust the new sets before logging. ${db.exercises[source.id].time!==next.time?'The tracking unit will change. ':''}The rest timer is unchanged.</p>${btn('applySwap:'+slot+':'+target,'This workout only','lime wide')}${linked?btn('applyRoutineSwap:'+slot+':'+target,'Update saved routine too','outline'):'<p>Saved routines stay unchanged.</p>'}${btn('backSwap','Back to alternatives','wide')}`)
}
function substitute(slot,target,updateRoutine=false){
 const a=db.active,source=a?.items[slot]
 if(!source||!validSwapContext(slot)||!availableSwaps(source.id,slot,'All','All equipment').some(c=>c.id===target))return false
 const pending=source.sets.filter(s=>!s.done),completed=source.sets.filter(s=>s.done)
 if(!pending.length)return false
 const linked=updateRoutine?linkedRoutine(a,slot,target):null
 if(updateRoutine&&!linked)return false
 const e=db.exercises[target],sameUnit=db.exercises[source.id].time===e.time
 const replacement={id:target,sets:pending.map(s=>({kg:0,n:sameUnit?s.n:e.time?30:10,done:false}))}
 if(source.routineSlot!==undefined)replacement.routineSlot=source.routineSlot
 const before=db.active,beforeRoutines=db.routines,items=[...a.items]
 items.splice(slot,1,...(completed.length?[{id:source.id,sets:completed}]:[]),replacement)
 db.active={...a,items}
 if(linked){
  const ids=[...linked.r.ids];ids[linked.pos]=target
  db.routines=[...db.routines];db.routines[linked.i]={...linked.r,ids}
  db.active.routineLink={...a.routineLink,ids:[...ids]}
 }
 if(!save()){db.active=before;db.routines=beforeRoutines;return false}
 swapContext=null;go('Live');return true
}
function choose(id){
 if(mode==='library')return exerciseDetail(id)
 if(mode==='pick'){draft.ids=draft.ids.includes(id)?draft.ids.filter(x=>x!==id):[...draft.ids,id];list()}
 if(mode==='add'){db.active.items.push(item(id));save();go('Live');window.scrollTo(0,document.body.scrollHeight)}
}
function settings(){
 show('Settings',`<label>Weekly workout goal<input id="goal" type="number" value="${db.goal}"></label>${restControls()}${btn('prefs','Save settings','lime wide')}<h3>Data on this device</h3><p>Back up before ${window.SetFlowNative?'uninstalling, clearing app data':'clearing browser data'} or switching devices. Import replaces all local workouts.</p>${btn('export','Export backup','outline')}<label>Import backup<input type="file" id="backup" accept=".json"></label>`)
 modal.querySelector('header').insertAdjacentHTML('afterend',btn('account',window.SetFlowNative?'Local storage':'Account & sync','outline'))
}
const valid=(n,min=0,max=99999)=>Number.isInteger(n)&&n>=min&&n<=max
const good=s=>typeof s==='string'&&s.trim()&&s.length<=80
const validSet=s=>Number.isFinite(s.kg)&&s.kg>=0&&s.kg<=9999&&valid(s.n,1)
function validate(d){
 if(!Array.isArray(d.exercises)||d.exercises.some(e=>e.muscle!==undefined&&!muscleOptions.includes(e.muscle)))return false
 if(d.lastRest!==undefined&&!valid(d.lastRest,1,3600))return false
 const id=i=>valid(i,0,d.exercises.length-1)
 const arr=(xs,test)=>Array.isArray(xs)&&xs.every(test)
 if(d.favorites!==undefined&&(!arr(d.favorites,id)||new Set(d.favorites).size!==d.favorites.length))return false
 const routineShape=r=>r&&good(r.name)&&['Gym','Home'].includes(r.place)&&arr(r.ids,id)&&r.ids.length>0
 const linkValid=a=>{
  if(a.routineLink!==undefined&&!routineShape(a.routineLink))return false
  const slots=a.items.filter(x=>x.routineSlot!==undefined).map(x=>x.routineSlot)
  return (!slots.length||!!a.routineLink&&slots.every(slot=>valid(slot,0,a.routineLink.ids.length-1)))&&new Set(slots).size===slots.length
 }
 const session=a=>good(a.name)&&valid(a.start,0,9e15)&&valid(a.until,0,9e15)&&arr(a.items,x=>id(x.id)&&arr(x.sets,s=>validSet(s)&&typeof s.done==='boolean'))&&linkValid(a)
 return valid(d.goal,1,21)&&valid(d.rest,0,3600)&&arr(d.exercises,e=>good(e.name)&&typeof e.time==='boolean'&&typeof e.home==='boolean')&&arr(d.routines,r=>good(r.name)&&['Gym','Home'].includes(r.place)&&arr(r.ids,id)&&r.ids.length)&&d.routines.length&&arr(d.history,a=>session(a)&&valid(a.end,0,9e15)&&valid(a.duration,0,9e12)&&done(a).length&&a.items.every(x=>x.sets.every(s=>s.done)))&&(!d.active||session(d.active))
}
let pending
document.onchange=async ev=>{
 if(ev.target.id==='muscles'){muscleFilter=ev.target.value;return list()}
 if(ev.target.id==='gear'){gearFilter=ev.target.value;return list()}
 if(ev.target.id==='altPlace'){swapContext.place=ev.target.value;return renderAlternatives()}
 if(ev.target.id==='altGear'){swapContext.gear=ev.target.value;return renderAlternatives()}
 if(ev.target.id!=='backup')return
 try{
 const data=JSON.parse(await ev.target.files[0].text())
 if(!validate(data))throw Error()
 pending=data;confirmAction(session?'Replace this account’s data, including cloud history?':'Replace all guest data?', 'replace','Import backup')
 }catch{alert('Invalid SetFlow backup. No changes made.')}
}
document.oninput=({target:t})=>{
 if(t.id==='search'){query=t.value;list()}
 if(t.id==='name')draft.name=t.value
 if(t.id==='place')draft.place=t.value
 if(t.dataset.field){
 const [i,j,f]=t.dataset.field.split(':'),s=db.active.items[i].sets[j]
 const next={...s,[f]:t.value===''&&f==='n'?null:Number(t.value)}
 t.setCustomValidity(validSet(next)?'':'Use a positive whole count and 0–9999 kg.')
 if(validSet(next)){Object.assign(s,next);save()}
 }
}
document.onclick=({target})=>{
 const b=target.closest('button')
 if(!b?.dataset.a)return
 const [action,x,y]=b.dataset.a.split(':'),i=Number(x),j=Number(y),a=db.active,r=db.routines[i],h=db.history[i]
 const sets=a?.items[i]?.sets
 if(page==='Live'&&!modal.open&&$('input:invalid')&&action!=='discard')return $('input:invalid').reportValidity()
 switch(action){
 case 'account':return account()
 case 'Home':case 'Workouts':case 'Warm-ups':case 'History':case 'Progress':case 'Live':if(action==='Warm-ups')warmupCategory=null;return go(action)
 case 'warmup':warmupCategory=x;window.scrollTo(0,0);return go(page)
 case 'warmupsBack':warmupCategory=null;window.scrollTo(0,0);return go(page)
 case 'close':return modal.close()
 case 'settings':return settings()
 case 'restOptions':return show('Rest timer',restControls()+'<p>Changes apply to the next rest. Turning it off stops the current countdown.</p>'+btn('saveRest','Save timer','lime wide'))
 case 'duration':$('#rest').value=i;$('#automatic').checked=true;return
 case 'saveRest':if(!updateRest())return;modal.close();save();$('#timer').dataset.state='';return tick()
 case 'prefs':{
 const goal=Number($('#goal').value)
 if(!valid(goal,1,21))return alert('Choose 1–21 workouts.')
 if(!updateRest())return
 db.goal=goal;break}
 case 'export':{
 if(window.SetFlowNative?.shareBackup)return window.SetFlowNative.shareBackup(JSON.stringify(db)).catch(()=>alert('Could not share backup. Try again.'))
 const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));l.download='SetFlow-'+Date.now()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000);return}
 case 'replace':{const old=db;db=pending;if(!save())db=old;return go('Home')}
 case 'filter':filter=x;return go(page)
 case 'view':return show(r.name,r.ids.map(id=>`<p>${esc(db.exercises[id].name)}</p>`).join('')+btn('start:'+i,a?'Resume current workout':'Start workout','lime wide')+btn('edit:'+i,'Edit routine','wide'))
 case 'start':return start(r)
 case 'quick':return start({name:'Quick workout',ids:[]})
 case 'new':draft={name:'',ids:[],place:filter==='Home'?'Home':'Gym'};return builder()
 case 'edit':draft={...r,idx:i,ids:[...r.ids]};return builder()
 case 'omit':draft.ids.splice(i,1);return builder()
 case 'builder':return builder()
 case 'store':{
 if(!draft.name.trim()||!draft.ids.length)return alert('Name your routine and add an exercise.')
 const {idx,...routine}=draft
 if(idx==null)db.routines.unshift(routine);else db.routines[idx]=routine
 filter='All';save();return go('Workouts')}
 case 'library':case 'pick':case 'add':resetFilters();return library(action)
 case 'clearFilters':resetFilters();return library(mode)
 case 'scope':libraryScope=x;return library(mode)
 case 'favorite':{
  db.favorites=isFavorite(i)?db.favorites.filter(id=>id!==i):[...(db.favorites||[]),i];save();return exerciseDetail(i)}
 case 'showAlternatives':return openAlternatives(i)
 case 'showSwap':if(!a?.items[i])return;return openAlternatives(a.items[i].id,i)
 case 'altDetail':return exerciseDetail(i)
 case 'swapCandidate':return confirmSwap(i,j)
 case 'applySwap':case 'applyRoutineSwap':{
  if(!substitute(i,j,action==='applyRoutineSwap'))return toast('Exercise changed or alternative unavailable. Please reopen the workout.')
  return toast('Alternative added · completed sets kept')}
 case 'backSwap':return renderAlternatives()
 case 'backExercise':return exerciseDetail(i)
 case 'backLibrary':return library('library')
 case 'fromLibrary':if(!a)return start({name:db.exercises[i].name,ids:[i]});mode='add';return choose(i)
 case 'loc':locationFilter=x;return library(mode)
 case 'choose':return choose(i)
 case 'create':return show('Custom exercise',`<label>Name<input id="custom" maxlength="60" value="${esc(query.slice(0,60))}"></label><label>Muscle group<select id="customMuscle">${selectOptions(['Unspecified',...muscleOptions],muscleFilter)}</select></label><label>Track<select id="type"><option>Reps and optional kg</option><option>Seconds</option></select></label><label>Location<select id="where"><option>Gym</option><option ${locationFilter==='Home'?'selected':''}>Home</option></select></label>${btn('custom','Save exercise','lime wide')}`)
 case 'custom':{
 const name=$('#custom').value.trim()
 if(!name||db.exercises.some(e=>cleanName(e.name)===cleanName(name)))return alert('Choose a unique exercise name.')
 db.exercises.push({name,muscle:$('#customMuscle').selectedIndex?$('#customMuscle').value:undefined,time:!!$('#type').selectedIndex,home:!!$('#where').selectedIndex});save();resetFilters();library(mode);choose(db.exercises.length-1);if(mode==='pick')builder();return}
 case 'set':sets.push({...sets.at(-1)??setFor(a.items[i].id,0),done:false});break
 case 'tick':sets[j].done=!sets[j].done;if(sets[j].done)beginRest(a);else a.until=0;break
 case 'drop':if(sets[j].done&&!confirm('Delete completed set?'))return;sets.splice(j,1);break
 case 'remove':if(!confirm('Remove exercise and all its sets?'))return;a.items.splice(i,1);break
 case 'restart':beginRest(a);save();return tick()
 case 'extend':a.until=Math.max(Date.now(),a.until)+15000;a.restTotal=(Number(a.restTotal)||db.rest)+15;save();return tick()
 case 'skip':a.until=0;save();return tick()
 case 'discard':return confirmAction('Discard this workout?','clear','Discard')
 case 'clear':db.active=null;save();return go('Home')
 case 'finish':if(!done(a).length)return toast('Check off at least one set first.')
 return confirmAction('Save '+done(a).length+' completed sets?','save','Save workout')
 case 'save':delete a.routineLink;a.items=a.items.map(x=>({id:x.id,sets:x.sets.filter(s=>s.done)})).filter(x=>x.sets.length);db.history.unshift({...a,end:Date.now(),duration:elapsed(a)});db.active=null;save();go('History');return toast('Workout saved')
 case 'log':return show(h.name,`<p>${clock(h.duration)} · ${done(h).length} sets · ${weight(h)} kg lifted</p>`+h.items.map(({id,sets})=>`<h3>${esc(db.exercises[id].name)}</h3><p>${sets.map(s=>db.exercises[id].time?s.n+' sec':s.kg+' kg × '+s.n).join(' &nbsp; · &nbsp; ')}</p>`).join('')+btn('repeat:'+i,a?'Resume current workout':'Repeat workout','lime wide')+btn('delete:'+i,'Delete workout','danger wide'))
 case 'repeat':return start({name:h.name,ids:h.items.map(x=>x.id)})
 case 'delete':return confirmAction('Delete this workout?','erase:'+i,'Delete')
 case 'erase':db.history.splice(i,1);break
 }
 save();go(page)
}
if(!window.SetFlowNativeReady&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))
