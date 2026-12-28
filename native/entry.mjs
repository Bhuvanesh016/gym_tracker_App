import {Capacitor} from '@capacitor/core'
import {CapacitorSQLite,SQLiteConnection} from '@capacitor-community/sqlite'
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem'
import {Share} from '@capacitor/share'
import {createStore,CREATE_SQL,SELECT_SQL,UPSERT_SQL} from './store.mjs'
window.SetFlowNativeReady=(async()=>{
 if(!Capacitor.isNativePlatform())throw Error('The native package requires a device or emulator')
 const sqlite=new SQLiteConnection(CapacitorSQLite)
 await sqlite.checkConnectionsConsistency()
 const db=await sqlite.createConnection('setflow',false,'no-encryption',1,false)
 await db.open()
 await db.execute(CREATE_SQL)
 const disk={
  async read(){return (await db.query(SELECT_SQL)).values?.[0]??null},
  async write({rev,value}){
   await db.run(UPSERT_SQL,[rev,value])
  }
 }
 const store=await createStore({journal:localStorage,disk,onStatus:failed=>{
  window.SetFlowNativeStorageWarning=failed
  window.dispatchEvent(new Event('setflow-native-storage-status'))
 }})
 window.SetFlowNative={
  store,
  async shareBackup(value){
   const name='SetFlow-'+Date.now()+'.json'
   const file=await Filesystem.writeFile({path:name,data:value,directory:Directory.Cache,encoding:Encoding.UTF8})
   // Cache file kept for asynchronous share targets; OS may evict it.
   await Share.share({title:'SetFlow backup',files:[file.uri],dialogTitle:'Save or share backup'})
  }
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)store.retry();else void store.flush()})
})()
// Boot code handles rejection and prevents a new empty workout from being saved.
window.SetFlowNativeReady.catch(()=>{})
