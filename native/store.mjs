// A local journal protects the latest guest snapshot until SQLite commits it.
// No cloud credentials (or auth data) are stored by this adapter.
export const SNAPSHOT_KEY='setflow.1'
export const JOURNAL_KEY='setflow.native.pending.v1'
export const CREATE_SQL='CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER NOT NULL, value TEXT)'
export const SELECT_SQL='SELECT rev,value FROM snapshot WHERE id=1'
export const UPSERT_SQL='INSERT INTO snapshot(id,rev,value) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET rev=excluded.rev,value=excluded.value WHERE excluded.rev >= snapshot.rev'
function valid(row){return row&&Number.isSafeInteger(row.rev)&&row.rev>0&&(row.value===null||typeof row.value==='string')}
export async function createStore({journal,disk,onStatus=()=>{}}){
 const committed=await disk.read()
 if(committed!==null&&!valid(committed))throw Error('Invalid SQLite snapshot')
 const raw=journal.getItem(JOURNAL_KEY),pending=raw===null?null:JSON.parse(raw)
 if(pending!==null&&!valid(pending))throw Error('Invalid pending snapshot')
 let current=(!committed||(pending&&pending.rev>committed.rev))?pending:committed
 if(pending&&committed&&pending.rev===committed.rev&&pending.value!==committed.value)throw Error('Conflicting local snapshot')
 let queue=Promise.resolve(),failed=false
 function schedule(row){
  queue=queue.then(async()=>{
   try {
    await disk.write(row)
    const latest=journal.getItem(JOURNAL_KEY)
    if(latest&&JSON.parse(latest).rev===row.rev)journal.removeItem(JOURNAL_KEY)
    journal.removeItem(SNAPSHOT_KEY)
    failed=false;onStatus(false)
   }catch{
    // The journal remains intact; a subsequent save or next launch retries.
    failed=true;onStatus(true)
   }
  })
 }
 if(pending){
  if(!committed||pending.rev>committed.rev)schedule(pending)
  else journal.removeItem(JOURNAL_KEY)
 }else if(!committed){
  // Only import an old WebView snapshot if no durable SQLite snapshot exists.
  const legacy=journal.getItem(SNAPSHOT_KEY)
  if(legacy!==null){
   current={rev:1,value:legacy};journal.setItem(JOURNAL_KEY,JSON.stringify(current));schedule(current)
  }
 }
 function change(value){
  const next={rev:(current?.rev||0)+1,value}
  journal.setItem(JOURNAL_KEY,JSON.stringify(next))
  current=next;schedule(next)
 }
 return {
  getItem:k=>k===SNAPSHOT_KEY?current?.value??null:journal.getItem(k),
  setItem:(k,v)=>k===SNAPSHOT_KEY?change(String(v)):journal.setItem(k,v),
  removeItem:k=>k===SNAPSHOT_KEY?change(null):journal.removeItem(k),
  async flush(){await queue;return !failed},
  retry(){if(failed&&current)schedule(current)}
 }
}
