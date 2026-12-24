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
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='')=>`<button data-a="${a}" class="${c}" ${label?'aria-label="'+label+'"':''}>${t}</button>`
const exercises=['Bench press','Incline dumbbell press','Shoulder press','Lateral raise','Triceps pushdown','Lat pulldown','Seated row','Dumbbell curl','Deadlift','Barbell squat','Leg press','Calf raise','Push-up','Bodyweight squat','Reverse lunge','Glute bridge','Mountain climber','Bicycle crunch','Plank','Burpee','Pull-up','Dumbbell row','Goblet squat','Jumping jack','Wall sit','Side plank','Superman','Hip thrust','Hammer curl','Dips'].map((name,i)=>({name,time:[18,24,25].includes(i),home:i>=12&&i<=26||i===29}))
const presets=[
 ['Push Day','Gym',[0,1,2,3,4]],['Full Body','Home',[13,12,14,15,18]],['Pull Day','Gym',[8,5,6,7]],['Core Circuit','Home',[16,17,18,25]],['Leg Day','Gym',[9,10,27,11]],['Quick HIIT','Home',[23,19,16,13]]
].map(([name,place,ids])=>({name,place,ids}))
const key='setflow.1'
const emptyState=()=>structuredClone({exercises,routines:presets,history:[],active:null,rest:60,goal:4})
let db
let page='Home',filter='All',draft,noticeTimer,uid=0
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
 if(!db.active){db.active={name:r.name,start:Date.now(),items:r.ids.map(item),until:0};save()}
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
 }).join('')}${btn('set:'+i,'+ Add set','link')}</section>`
 }).join('')}${btn('add','+ Add exercise','outline')}${btn('discard','Discard workout','danger wide')}`
}
function tick(){
 const a=db.active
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
 modal.close()
 if(page!==p)window.scrollTo(0,0)
 page=p
 const title=`<header><h1>${p}</h1>${btn('settings',icon('settings'),'round','Settings')}</header>`
 main.innerHTML=p==='Home'?home():p==='Live'?live():title+(p==='Workouts'?`${db.active?btn('Live','Resume workout','lime wide'):btn('quick','Start empty workout','lime wide')}${tabs()}${routines()}${btn('new','+ Create routine','outline')}${btn('library','Exercise library','wide')}`:p==='History'?historyView():progress())
 $('nav').innerHTML=p==='Live'?'':['Home','Workouts','History','Progress'].map(k=>btn(k,icon(k)+k,k===p?'on':'')).join('')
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
let mode,query='',locationFilter='All'
function library(m){
 mode=m
 show(m==='library'?'Exercise library':'Add exercises',`<input id="search" placeholder="Search exercises" aria-label="Search exercises" value="${esc(query)}">
 <div class="tabs">${['All','Gym','Home'].map(v=>btn('loc:'+v,v,v===locationFilter?'selected':'')).join('')}</div>
 ${btn('create','+ Custom exercise','link')}<div id="list"></div>${mode==='pick'?btn('builder','Done','lime wide sticky'):''}`)
 list()
}
function list(){
 $('#list').innerHTML=db.exercises.map((e,i)=>e.name.toLowerCase().includes(query.toLowerCase())&&(locationFilter==='All'||e.home===(locationFilter==='Home'))?btn('choose:'+i,`<div>${esc(e.name)}<small>${e.home?'Home':'Gym'} · ${e.time?'Seconds':'Reps'}</small></div>${mode==='library'?'':icon(mode==='pick'&&draft.ids.includes(i)?'check':'plus')}`,'row'):'').join('')||'<p>No matches</p>'
}
function choose(id){
 if(mode==='pick'){draft.ids=draft.ids.includes(id)?draft.ids.filter(x=>x!==id):[...draft.ids,id];list()}
 if(mode==='add'){db.active.items.push(item(id));save();go('Live');window.scrollTo(0,document.body.scrollHeight)}
}
function settings(){
 show('Settings',`<label>Weekly workout goal<input id="goal" type="number" value="${db.goal}"></label>${restControls()}${btn('prefs','Save settings','lime wide')}<h3>Data on this device</h3><p>Back up before clearing browser data or switching devices. Import replaces all local workouts.</p>${btn('export','Export backup','outline')}<label>Import backup<input type="file" id="backup" accept=".json"></label>`)
 modal.querySelector('header').insertAdjacentHTML('afterend',btn('account','Account & sync','outline'))
}
const valid=(n,min=0,max=99999)=>Number.isInteger(n)&&n>=min&&n<=max
const good=s=>typeof s==='string'&&s.trim()&&s.length<=80
const validSet=s=>Number.isFinite(s.kg)&&s.kg>=0&&s.kg<=9999&&valid(s.n,1)
function validate(d){
 if(d.lastRest!==undefined&&!valid(d.lastRest,1,3600))return false
 const id=i=>valid(i,0,d.exercises.length-1)
 const arr=(xs,test)=>Array.isArray(xs)&&xs.every(test)
 const session=a=>good(a.name)&&valid(a.start,0,9e15)&&valid(a.until,0,9e15)&&arr(a.items,x=>id(x.id)&&arr(x.sets,s=>validSet(s)&&typeof s.done==='boolean'))
 return valid(d.goal,1,21)&&valid(d.rest,0,3600)&&arr(d.exercises,e=>good(e.name)&&typeof e.time==='boolean'&&typeof e.home==='boolean')&&arr(d.routines,r=>good(r.name)&&['Gym','Home'].includes(r.place)&&arr(r.ids,id)&&r.ids.length)&&d.routines.length&&arr(d.history,a=>session(a)&&valid(a.end,0,9e15)&&valid(a.duration,0,9e12)&&done(a).length&&a.items.every(x=>x.sets.every(s=>s.done)))&&(!d.active||session(d.active))
}
let pending
document.onchange=async ev=>{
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
 case 'Home':case 'Workouts':case 'History':case 'Progress':case 'Live':return go(action)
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
 case 'library':case 'pick':case 'add':query='';locationFilter='All';return library(action)
 case 'loc':locationFilter=x;return library(mode)
 case 'choose':return choose(i)
 case 'create':return show('Custom exercise',`<label>Name<input id="custom" maxlength="60" value="${esc(query.slice(0,60))}"></label><label>Track<select id="type"><option>Reps and optional kg</option><option>Seconds</option></select></label><label>Location<select id="where"><option>Gym</option><option ${locationFilter==='Home'?'selected':''}>Home</option></select></label>${btn('custom','Save exercise','lime wide')}`)
 case 'custom':{
 const name=$('#custom').value.trim()
 if(!name||db.exercises.some(e=>e.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique exercise name.')
 db.exercises.push({name,time:!!$('#type').selectedIndex,home:!!$('#where').selectedIndex});save();query='';locationFilter='All';library(mode);choose(db.exercises.length-1);if(mode==='pick')builder();return}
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
 case 'save':a.items=a.items.map(x=>({...x,sets:x.sets.filter(s=>s.done)})).filter(x=>x.sets.length);db.history.unshift({...a,end:Date.now(),duration:elapsed(a)});db.active=null;save();go('History');return toast('Workout saved')
 case 'log':return show(h.name,`<p>${clock(h.duration)} · ${done(h).length} sets · ${weight(h)} kg lifted</p>`+h.items.map(({id,sets})=>`<h3>${esc(db.exercises[id].name)}</h3><p>${sets.map(s=>db.exercises[id].time?s.n+' sec':s.kg+' kg × '+s.n).join(' &nbsp; · &nbsp; ')}</p>`).join('')+btn('repeat:'+i,a?'Resume current workout':'Repeat workout','lime wide')+btn('delete:'+i,'Delete workout','danger wide'))
 case 'repeat':return start({name:h.name,ids:h.items.map(x=>x.id)})
 case 'delete':return confirmAction('Delete this workout?','erase:'+i,'Delete')
 case 'erase':db.history.splice(i,1);break
 }
 save();go(page)
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))
