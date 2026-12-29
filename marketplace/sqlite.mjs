import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function database(path=':memory:'){
  const db=new DatabaseSync(path);
  if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='studio_posts'").get())db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
  return {
    prepare(sql){
      const st=db.prepare(sql);let args=[];
      return {bind(...values){args=values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);return this},
        first(){return st.get(...args)},all(){return {results:st.all(...args)}},run(){return {meta:st.run(...args)}}};
    },
    batch(commands){db.exec('BEGIN');try{const rows=commands.map(c=>c.run());db.exec('COMMIT');return rows}catch(e){db.exec('ROLLBACK');throw e}}
  };
}
