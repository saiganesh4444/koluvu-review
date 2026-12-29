import {reviewCommand} from '../../marketplace/review.js';

const key='koluvu-review-owner-v1';
export const starterID='00000000-0000-4000-9000-000000000000';
export const offerID='00000000-0000-4000-9000-000000000090';
function browserStore(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(key,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('review');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      resolve((name,value)=>new Promise((done,fail)=>{
        const tx=db.transaction('review',value===undefined?'readonly':'readwrite');
        const store=tx.objectStore('review');
        const op=value===undefined?store.get(name):value===null?store.delete(name):store.put(value,name);
        tx.oncomplete=()=>done(op.result);
        tx.onabort=tx.onerror=()=>fail(tx.error);
      }));
    };
  });
}
function database(sql) {
  const DB={
    prepare(query){
      let args=[];
      function queryRows(limit){
        const stmt=sql.prepare(query);
        try{
          stmt.bind(args);
          const items=[];
          while(stmt.step()){items.push(stmt.getAsObject());if(items.length===limit)break;}
          return items;
        }finally{stmt.free();}
      }
      return {bind(...values){args=values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);return this;},
        first:()=>queryRows(1)[0]||null,all:()=>({results:queryRows(Infinity)}),
        run(){sql.run(query,args);return {meta:{changes:sql.getRowsModified()}};}};
    },
    batch(commands){
      sql.run('BEGIN');
      try{const results=commands.map(cmd=>cmd.run());sql.run('COMMIT');return results;}
      catch(e){sql.run('ROLLBACK');throw e;}
    }
  };
  return {DB};
}
export async function openWorkspace(onMemory){
  const SQL=await window.initSqlJs({wasmBinary:Uint8Array.from(atob(OWNER_WASM),b=>b.charCodeAt(0))});
  let store,bytes;
  try{store=await browserStore();bytes=await store('work');}
  catch{onMemory();store=null;}
  const sql=bytes?new SQL.Database(bytes):new SQL.Database();
  const env=database(sql);
  async function persist(){
    if(!store)return;
    try{await store('work',sql.export());}
    catch{onMemory();store=null;}
  }
  if(!bytes){
    sql.run(OWNER_SCHEMA);
    await reviewCommand(env,'buyer',{action:'board'});
    await reviewCommand(env,'seller',{action:'quote',post:starterID,id:offerID,author:'Dev',terms:'A responsive portfolio with three data projects, two revisions, source files and a handover call.',price:2500,days:7});
    for(const [role,author] of [['buyer','Asha'],['seller','Dev']])
      await reviewCommand(env,role,{action:'seller',author});
    await persist();
  }
  let q=Promise.resolve();
  function send(who,cmd){
    const op=q.then(async()=>{
      const res=await reviewCommand(env,who,cmd);
      if(cmd.action!=='board'&&cmd.action!=='download')await persist();
      return res;
    });
    q=op.catch(()=>{});
    return op;
  }
  async function reset(){
    await q;
    if(store)await store('work',null);
    history.replaceState(null,'',location.href.split('#')[0]);
    location.reload();
  }
  return {send,reset};
}
