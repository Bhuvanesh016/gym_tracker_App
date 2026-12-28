import test from 'node:test'
import assert from 'node:assert/strict'
import {createStore,SNAPSHOT_KEY,JOURNAL_KEY} from './store.mjs'
function fixture(initial=null){
 const map=new Map();let row=initial,fail=false
 const journal={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
 const disk={read:async()=>row,write:async value=>{if(fail)throw Error('disk unavailable');if(!row||row.rev<=value.rev)row={...value}}}
 return {journal,disk,row:()=>row,fail:v=>fail=v}
}
test('restarts use SQLite after queued saves and journal cleanup',async()=>{
 const f=fixture(),s=await createStore(f)
 s.setItem(SNAPSHOT_KEY,'{"workout":1}');s.setItem(SNAPSHOT_KEY,'{"workout":2}')
 assert.equal(s.getItem(SNAPSHOT_KEY),'{"workout":2}')
 assert.equal(await s.flush(),true);assert.equal(f.journal.getItem(JOURNAL_KEY),null)
 assert.deepEqual(f.row(),{rev:2,value:'{"workout":2}'})
 assert.equal((await createStore(f)).getItem(SNAPSHOT_KEY),'{"workout":2}')
})
test('SQLite failure preserves pending workout, recovered on relaunch',async()=>{
 const f=fixture({rev:1,value:'old'}),statuses=[],s=await createStore({...f,onStatus:v=>statuses.push(v)})
 f.fail(true);s.setItem(SNAPSHOT_KEY,'new');assert.equal(await s.flush(),false)
 assert.equal(f.row().value,'old');assert.equal(JSON.parse(f.journal.getItem(JOURNAL_KEY)).value,'new')
 assert.equal(statuses.at(-1),true);f.fail(false)
 const restored=await createStore(f);assert.equal(restored.getItem(SNAPSHOT_KEY),'new')
 await restored.flush();assert.equal(f.row().value,'new');assert.equal(f.journal.getItem(JOURNAL_KEY),null)
})
test('retry succeeds, tombstones prevent old data resurrection, unrelated data stays outside SQLite',async()=>{
 const f=fixture(),s=await createStore(f)
 s.setItem('unrelated','private');assert.equal(f.journal.getItem('unrelated'),'private');assert.equal(f.row(),null)
 f.fail(true);s.setItem(SNAPSHOT_KEY,'data');await s.flush();f.fail(false);s.retry();assert.equal(await s.flush(),true)
 s.removeItem(SNAPSHOT_KEY);await s.flush();assert.equal(f.row().value,null)
 f.journal.setItem(SNAPSHOT_KEY,'legacy')
 assert.equal((await createStore(f)).getItem(SNAPSHOT_KEY),null)
})
test('legacy data is imported once; stale journal is ignored',async()=>{
 const f=fixture();f.journal.setItem(SNAPSHOT_KEY,'legacy')
 const s=await createStore(f);assert.equal(s.getItem(SNAPSHOT_KEY),'legacy');await s.flush()
 s.setItem(SNAPSHOT_KEY,'later');await s.flush()
 f.journal.setItem(JOURNAL_KEY,JSON.stringify({rev:1,value:'legacy'}))
 assert.equal((await createStore(f)).getItem(SNAPSHOT_KEY),'later')
})
test('invalid, conflicting, or unreadable durable records fail closed',async()=>{
 for(const row of [{rev:0,value:''},{rev:1,value:5}]){
  await assert.rejects(createStore(fixture(row)),/Invalid SQLite/)
 }
 const f=fixture({rev:2,value:'old'});f.journal.setItem(JOURNAL_KEY,JSON.stringify({rev:2,value:'different'}))
 await assert.rejects(createStore(f),/Conflicting/)
 await assert.rejects(createStore({...f,disk:{read:async()=>{throw Error('unavailable')}}}),/unavailable/)
})
test('journal failure does not advance in-memory state or erase committed data',async()=>{
 const f=fixture({rev:1,value:'saved'})
 const s=await createStore({...f,journal:{...f.journal,setItem:()=>{throw Error('quota')}}})
 assert.throws(()=>s.setItem(SNAPSHOT_KEY,'unsaved'),/quota/)
 assert.equal(s.getItem(SNAPSHOT_KEY),'saved');assert.equal(f.row().value,'saved')
})
test('actual SQLite file: queued snapshots and deletion survive closing and reopening the database',async()=>{
 const {DatabaseSync}=await import('node:sqlite')
 const {mkdtempSync,rmSync}=await import('node:fs')
 const {tmpdir}=await import('node:os')
 const {join}=await import('node:path')
 const {CREATE_SQL,SELECT_SQL,UPSERT_SQL}=await import('./store.mjs')
 const folder=mkdtempSync(join(tmpdir(),'setflow-store-')),path=join(folder,'guest.sqlite')
 const f=fixture()
 function open(){
  const db=new DatabaseSync(path);db.exec(CREATE_SQL)
  return {db,disk:{read:async()=>db.prepare(SELECT_SQL).get()??null,write:async({rev,value})=>db.prepare(UPSERT_SQL).run(rev,value)}}
 }
 try{
  let a=open(),s=await createStore({journal:f.journal,disk:a.disk})
  s.setItem(SNAPSHOT_KEY,'{"sets":[1,2,3]}');assert(await s.flush());a.db.close()
  a=open();s=await createStore({journal:f.journal,disk:a.disk});assert.equal(s.getItem(SNAPSHOT_KEY),'{"sets":[1,2,3]}')
  s.removeItem(SNAPSHOT_KEY);assert(await s.flush());a.db.close()
  a=open();assert.equal((await createStore({journal:f.journal,disk:a.disk})).getItem(SNAPSHOT_KEY),null);a.db.close()
 }finally{rmSync(folder,{recursive:true,force:true})}
})
