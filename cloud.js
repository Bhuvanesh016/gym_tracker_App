'use strict'
// Confirmation links may contain credentials. Require a fresh login in the installed app.
if(typeof location!=='undefined'&&location.hash.includes('access_token='))history.replaceState(null,'',location.pathname)
// One private snapshot per user. Only advance the revision if the server
// still holds the version on which this device based its edits.
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectURL)&&/^sb_publishable_[\w-]{16,}$/.test(publishableKey)
const prefix='setflow.2.'+projectURL+'.'
const authKey=prefix+'session'
const stateKey=id=>prefix+'state.'+id
const storage=()=>window.SetFlowNative?.store||localStorage
const read=k=>JSON.parse(storage().getItem(k)||'null')
const write=(k,v)=>storage().setItem(k,JSON.stringify(v))
let session=null,revision=0,dirty=false,conflict=null,busy=false,expired=false
let statusText='',tone='',syncTimer,edits=0,storageFailed=false
function paintStatus(){
 for(const el of document.querySelectorAll('#cloud,#syncLabel')){
  el.textContent=statusText
  el.dataset.state=tone
 }
}
function statusMessage(text,state=''){
 statusText=text;tone=state;paintStatus()
}
function cacheState(){
 try{
  if(session)write(stateKey(session.id),{revision,dirty,payload:db})
  else write(key,db)
  storageFailed=false
  return true
 }catch{
  storageFailed=true
  statusMessage('Storage full · export a backup','warn')
  alert('Could not save locally. Export a backup in Settings before closing.')
  return false
 }
}
function persist(){
 edits++
 if(session)dirty=true
 if(!cacheState())return false
 if(session){
  statusMessage(conflict?'Review sync conflict':expired?'Sign in again':navigator.onLine?'Changes pending':'Offline · saved on device','warn')
  schedule()
 }
 return true
}
function schedule(){
 clearTimeout(syncTimer)
 if(session&&!expired&&!conflict)syncTimer=setTimeout(sync,1600)
}
function openProfile(person){
 const cached=person?read(stateKey(person.id)):null
 const data=person?(cached?.payload||emptyState()):(read(key)||emptyState())
 if(!validate(data))throw Error('Invalid local data')
 if(person)write(authKey,person)
 session=person;db=data;revision=cached?.revision||0;dirty=!!cached?.dirty
 conflict=null;expired=false;storageFailed=false;edits=0
 draft=pending=undefined;filter='All'
 statusMessage(person?'Checking cloud…':window.SetFlowNativeStorageWarning?'Storage write pending · export backup':window.SetFlowNative?'Guest · saved on device':'Guest · sign in to sync',window.SetFlowNativeStorageWarning?'warn':'')
 go('Home')
 if(person)sync()
}
async function request(path,method='GET',body,token){
 const headers={apikey:publishableKey,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(path.startsWith('/rest/')&&method!=='GET')headers.Prefer='return=representation'
 const response=await fetch(projectURL+path,{method,headers,body:JSON.stringify(body),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)})
 if(!response.ok)throw Object.assign(Error('Request failed'),{code:response.status})
 return response.status===204?null:response.json()
}
function credentials(data){
 if(!data.user?.id||!data.access_token||!data.refresh_token)throw Error('Invalid login response')
 return {id:data.user.id,email:data.user.email,access:data.access_token,refresh:data.refresh_token,expires:Date.now()+data.expires_in*1000}
}
async function refresh(person){
 if(person.expires>Date.now()+90000)return
 try{
  const updated=credentials(await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:person.refresh}))
  if(person!==session||person.id!==updated.id)throw Error()
  Object.assign(person,updated);write(authKey,person)
 }catch(e){
  if([400,401,403].includes(e.code))expired=true
  throw e
 }
}
const table='/rest/v1/setflow_states'
async function latest(person){
 const rows=await request(table+'?select=payload,revision&user_id=eq.'+encodeURIComponent(person.id),'GET',undefined,person.access)
 if(!Array.isArray(rows)||rows.length>1)throw Error()
 const row=rows[0]
 if(row&&(!valid(row.revision,1,2147483647)||!validate(row.payload)))throw Error('Bad snapshot')
 return row
}
function noticeConflict(row){
 conflict=row
 statusMessage('Two versions · choose in Account','warn')
}
function adopt(row){
 db=row.payload;revision=row.revision;dirty=false;conflict=null
 if(cacheState())statusMessage('Synced','ok')
 go('Home')
}
async function sync(){
 const person=session
 if(!person||busy||expired||conflict||storageFailed)return
 if(!navigator.onLine)return statusMessage('Offline · saved on device','warn')
 busy=true
 statusMessage('Syncing…')
 try{
  await refresh(person)
  if(session!==person)return
  // Check before pulling. Never interrupt a live workout, form or modal.
  const row=await latest(person)
  if(session!==person||storageFailed)return
  if(!row&&revision)return statusMessage('Cloud copy missing · export backup','warn')
  if(row&&row.revision!==revision){
   if(dirty||page==='Live')return noticeConflict(row)
   if(modal.open)return statusMessage('Cloud update · close and sync','warn')
   return adopt(row)
  }
  if(!dirty)return statusMessage(row?'Synced':'Connected · no workouts yet','ok')
  const version=edits
  const payload=structuredClone(db)
  if(!validate(payload))throw Error('Invalid snapshot')
  const result=await request(row?table+'?user_id=eq.'+encodeURIComponent(person.id)+'&revision=eq.'+revision:table,
    row?'PATCH':'POST',row?{revision:revision+1,payload}:{user_id:person.id,revision:1,payload},person.access)
  if(session!==person)return
  if(!result?.length){schedule();return statusMessage('Rechecking changes…')}
  revision=result[0].revision
  dirty=edits!==version
  if(!cacheState())return
  statusMessage(dirty?'Changes pending':'Synced',dirty?'':'ok')
  if(dirty)schedule()
 }catch(e){
  if(session!==person)return
  if(e.code===401)expired=true
  if(e.code===409)schedule()
  statusMessage(expired?'Sign in again · changes kept':e.code===400?'Check cloud size or setup':'Sync pending · saved on device','warn')
 }finally{busy=false}
}
const actionButton=(name,text,cls='outline')=>'<button type="button" class="'+cls+'" data-cloud="'+name+'">'+text+'</button>'
function account(){
 const profile=session?esc(session.email):'Guest on this device'
 const desc=window.SetFlowNative?'Workouts stay in app storage. Export a backup to Files or another safe location. This preview does not sync between devices.':session?'Sync includes routines, settings and your active session. Use one device at a time.':'Guest workouts stay here. Export them in Settings before signing in, then import into an empty account.'
 let controls=''
 if(window.SetFlowNative)controls='<p>No account or network is needed for logging workouts.</p>'
 else if(!configured)controls='<p>Cloud sync is not configured. You can still train offline.</p>'
 else if(!session)controls=actionButton('login','Sign in','lime wide')+(allowRegistration?actionButton('register','Create account'):'')
 else{
  if(expired)controls=actionButton('login','Sign in again','lime wide')
  else if(conflict)controls='<h3>Choose one complete history</h3><p>This device has '+db.history.length+' workouts. Cloud has '+conflict.payload.history.length+'. Export both before replacing either copy. These options also replace routines and active sets.</p>'+btn('export','Export device backup','outline')+actionButton('download','Export cloud backup')+actionButton('pull','Use cloud copy')+actionButton('push','Use this device')
  else controls=actionButton('sync','Sync now','lime wide')+actionButton('password','Change password')
  controls+=actionButton('logout','Sign out of this device','wide danger')
 }
 show(window.SetFlowNative?'Local storage':'Account & sync','<section class="profile"><small>SETFLOW / 2.2</small><p>'+profile+'</p><div id="syncLabel"></div></section><p>'+desc+'</p>'+controls+btn('settings','Settings & backups','wide'))
 paintStatus()
}
function authForm(mode){
 const changing=mode==='password',signup=mode==='register'
 const title=changing?'Change password':signup?'Create account':'Sign in'
 const email=session?.email||''
 show(title,'<form id="cloudForm" method="post" data-mode="'+mode+'">'+
  '<label>Email<input type="email" name="email" required autocomplete="username" value="'+esc(email)+'" '+(email?'readonly':'')+'></label>'+
  '<label>'+(changing?'New password':'Password')+'<input type="password" name="password" required '+(changing||signup?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')+'></label>'+
  (changing||signup?'<p>Use at least 12 characters and a unique password.</p>':'')+
  '<div role="alert" id="accountError"></div><button class="lime wide" type="submit">'+title+'</button></form>'+actionButton('back','Back','wide'))
}
let signing=false
document.addEventListener('submit',async event=>{
 const form=event.target
 if(form.id!=='cloudForm')return
 event.preventDefault()
 if(signing||busy||!configured)return
 signing=true
 const submit=form.querySelector('button')
 submit.disabled=true
 const mode=form.dataset.mode
 const body=Object.fromEntries(new FormData(form))
 try{
  if(mode==='password'){
   if(!session)return
   await refresh(session)
   await request('/auth/v1/user','PUT',{password:body.password},session.access)
   account();toast('Password changed');return
  }
  const signup=mode==='register'&&allowRegistration
  const response=await request(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',body)
  if(signup&&!response.access_token){
   show('Check your email','<p>Follow the confirmation link, then return here and sign in.</p>'+actionButton('login','Sign in'));return
  }
  const person=credentials(response)
  if(session&&person.id!==session.id)throw Error()
  openProfile(person)
 }catch(e){
  const label=form.querySelector('#accountError')
  label.textContent=e.code===429?'Too many attempts. Try later.':mode==='password'?'Could not change password. Sign in again or try another password.':e.code===400?'Check your details and confirm your email if required.':'Could not connect. Check your connection and project settings.'
 }finally{signing=false;submit.disabled=false}
})
function signOut(){
 if(dirty||conflict||storageFailed)return alert('Sync or resolve changes first. Export a backup before removing any data.')
 if(!confirm('Remove this account’s saved copy from this device and sign out? Guest data stays here.'))return
 const person=session
 storage().removeItem(authKey)
 storage().removeItem(stateKey(person.id))
 openProfile(null)
 request('/auth/v1/logout?scope=local','POST',{},person.access).catch(()=>toast('Signed out locally only'))
}
document.addEventListener('click',event=>{
 const action=event.target.closest('[data-cloud]')?.dataset.cloud
 if(!action||signing)return
 if(action==='back')return account()
 if(busy)return toast('Please wait for sync')
 if(['login','register','password'].includes(action))return authForm(action)
 if(!session)return
 if(action==='logout')return signOut()
 if(action==='sync'){modal.close();return sync()}
 if(!conflict)return
 if(action==='download'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(conflict.payload)],{type:'application/json'}))
  a.download='SetFlow-cloud-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 if(action==='pull'&&confirm('Replace ALL data on this device for this account with the cloud version?'))adopt(conflict)
 if(action==='push'&&confirm('Replace ALL data in this cloud account with the version on this device?')){
  revision=conflict.revision;conflict=null;modal.close();if(persist())sync()
 }
})
window.addEventListener('online',sync)
window.addEventListener('offline',()=>{if(session&&!conflict)statusMessage('Offline · saved on device','warn')})
window.addEventListener('storage',e=>{
 if(e.key===authKey||e.key===(session?stateKey(session.id):key)||e.key===null)location.reload()
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
setInterval(()=>{if(!document.hidden&&dirty)sync()},60000)
function boot(){
 try{openProfile(configured?read(authKey):null)}
 catch{main.textContent='Unable to read saved data. Keep existing data until backed up.'}
}
if(window.SetFlowNativeReady){
 window.addEventListener('setflow-native-storage-status',()=>{
  statusMessage(window.SetFlowNativeStorageWarning?'Storage write pending · export backup':'Guest · saved on device',window.SetFlowNativeStorageWarning?'warn':'')
  if(window.SetFlowNativeStorageWarning)toast('Device storage write pending. Export a backup before closing.')
 })
 main.textContent='Opening local workout data…'
 window.SetFlowNativeReady.then(boot,()=>{main.textContent='Unable to open device storage. Do not uninstall or clear data. Restart the app and try again.'})
}else boot()
