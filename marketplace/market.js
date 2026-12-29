import {check,event,order,openOrder,participant,save,view,advance,text,link,integer,uuid} from './core.js';
import {payments,mode,linked} from './payments.js';

const now=()=>Date.now();
const author=cmd=>text(cmd.author,2,70,'Display name');
const price=cmd=>100*integer(cmd.price,199,100000,'Price in INR');
const days=cmd=>integer(cmd.days,1,365,'Delivery days');
const ref=cmd=>text(cmd.id,36,36,'Reference');
async function rows(db,sql,...values) {
  return (await db.prepare(sql).bind(...values).all()).results;
}
async function board(env,user,cmd) {
  const db=env.DB;
  const search=text(cmd.search,0,90,'Search').toLowerCase();
  const category=['portfolio','project'].includes(cmd.category)?cmd.category:'';
  const kind=['brief','listing'].includes(cmd.kind)?cmd.kind:'';
  const offset=integer(cmd.offset??0,0,100000,'Page');
  const filter=' WHERE opened=1 AND (?="" OR category=?) AND (?="" OR kind=?) AND instr(lower(title||" "||details||" "||tags||" "||author),?)>0';
  const fields='id,kind,category,title,author,details,tags,price,days,sample,opened,created,owner';
  const list=await rows(db,'SELECT '+fields+' FROM studio_posts'+filter.replaceAll('"',"'")+
    ' ORDER BY created DESC LIMIT 25 OFFSET ?',category,category,kind,kind,search,offset);
  const clean=({owner,...post})=>({...post,mine:owner===user,ready:post.kind==='listing'&&Boolean(linked(env,owner))});
  const data={posts:list.slice(0,24).map(clean),more:list.length>24,mode:mode(env),signedIn:!!user};
  if(!user) return data;
  const own=await rows(db,'SELECT '+fields+' FROM studio_posts WHERE owner=? ORDER BY created DESC LIMIT 100',user);
  const quotes=await rows(db,'SELECT q.*,p.title,p.opened,p.owner FROM studio_quotes q JOIN studio_posts p ON q.post=p.id WHERE q.active=1 AND (q.seller=? OR p.owner=?) ORDER BY q.created DESC LIMIT 150',user,user);
  const orders=await rows(db,'SELECT * FROM studio_orders WHERE buyer=? OR seller=? ORDER BY changed DESC LIMIT 80',user,user);
  const seller=await db.prepare('SELECT display,sample FROM studio_sellers WHERE owner=?').bind(user).first();
  return {...data,owner:user,seller,linked:!!linked(env,user),mine:own.map(clean),
    quotes:quotes.map(({seller,owner,...q})=>({...q,mine:seller===user,ready:!!linked(env,seller)})),
    orders:orders.map(o=>({...view({...o,summary:JSON.parse(o.summary),state:JSON.parse(o.state)},user),ready:!!linked(env,o.seller)}))};
}

export async function market(env,user,cmd) {
  check(cmd&&typeof cmd==='object'&&!Array.isArray(cmd),'Missing request.');
  const db=env.DB;
  if(cmd.action==='board')return board(env,user,cmd);
  check(user,'Sign in to use Student Studio.',401);
  const t=now();
  const count=await db.prepare('INSERT INTO studio_limits(bucket,until_at,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN until_at<=? THEN 1 ELSE hits+1 END, until_at=CASE WHEN until_at<=? THEN ? ELSE until_at END RETURNING hits')
    .bind(user,t+60000,t,t,t+60000).first();
  check(count.hits<=45,'Please wait a minute before submitting more requests.',429);
  if(cmd.action==='seller'){
    await db.prepare('INSERT INTO studio_sellers(owner,display,sample,requested) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET display=excluded.display,sample=excluded.sample,requested=excluded.requested')
      .bind(user,author(cmd),link(cmd.sample),t).run();
    return {ok:true};
  }
  if(cmd.action==='publish'){
    check(['listing','brief'].includes(cmd.kind)&&['portfolio','project'].includes(cmd.category),'Choose a post type and category.');
    const id=ref(cmd);
    const result=await db.prepare('INSERT OR IGNORE INTO studio_posts(id,owner,kind,category,title,author,details,tags,price,days,sample,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id,user,cmd.kind,cmd.category,text(cmd.title,4,110,'Title'),author(cmd),text(cmd.details,15,2400,'Scope'),text(cmd.tags,0,140,'Skills'),price(cmd),days(cmd),link(cmd.sample),t).run();
    if(!result.meta.changes) check(await db.prepare('SELECT id FROM studio_posts WHERE id=? AND owner=?').bind(id,user).first(),'Duplicate post.',409);
    return {id};
  }
  if(cmd.action==='close'){
    const res=await db.prepare('UPDATE studio_posts SET opened=0 WHERE id=? AND owner=? AND opened=1').bind(ref(cmd),user).run();
    check(res.meta.changes,'Open post not found.',404);
    return {ok:true};
  }
  if(cmd.action==='quote'){
    const id=ref(cmd);
    const res=await db.prepare("INSERT OR IGNORE INTO studio_quotes(id,post,seller,author,terms,sample,price,days,created) SELECT ?,id,?,?,?,?,?,?,? FROM studio_posts WHERE id=? AND kind='brief' AND opened=1 AND owner<>?")
      .bind(id,user,author(cmd),text(cmd.terms,15,1800,'Deliverables'),link(cmd.sample),price(cmd),days(cmd),t,text(cmd.post,36,36,'Brief'),user).run();
    check(res.meta.changes,'You can send one active quote per open brief from another student.',409);
    return {id};
  }
  if(cmd.action==='withdraw'){
    const res=await db.prepare('UPDATE studio_quotes SET active=0 WHERE id=? AND seller=? AND active=1 AND NOT EXISTS(SELECT 1 FROM studio_orders WHERE quote=?)').bind(ref(cmd),user,cmd.id).run();
    check(res.meta.changes,'This quote is unavailable or was already accepted.',409);
    return {ok:true};
  }
  if(cmd.action==='order')return openOrder(db,user,cmd);
  const o=await order(db,ref(cmd));
  const role=participant(o,user);
  if(cmd.action==='download'){
    const file=await db.prepare('SELECT filename,type,payload FROM studio_files WHERE trade=? AND id=?').bind(o.id,text(cmd.file,36,36,'File')).first();
    check(file,'File not found.',404);
    const bytes=new Uint8Array(file.payload);
    let raw='';
    for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {name:file.filename,type:file.type,body:btoa(raw)};
  }
  check(o.version===cmd.version,'An order update arrived. Refresh and try again.',409);
  if(cmd.action==='attach'){
    check(!['cancelled','blocked'].includes(o.state.status),'Order is closed.',409);
    const name=text(cmd.name,1,115,'File name').replace(/[^\w .-]/g,'_');
    const type=cmd.type;
    const formats={'image/jpeg':[/\.jpe?g$/i,'\xff\xd8\xff'],'image/png':[/\.png$/i,'\x89PNG\r\n\x1a\n'],'application/pdf':[/\.pdf$/i,'%PDF-']};
    check(Object.hasOwn(formats,type)&&formats[type][0].test(name),'Choose a PNG, JPG or PDF file.');
    let binary;
    try {binary=atob(cmd.body);} catch {}
    check(binary?.startsWith(formats[type][1])&&binary.length<=1250000,'Invalid file or file larger than 1.25 MB.');
    const id=uuid();
    check(o.state.history.filter(e=>e.kind==='file').length<15,'This order already has 15 files.');
    event(o.state,role,'file',name);
    o.state.history.at(-1).file=id;
    const file=db.prepare('INSERT INTO studio_files(id,trade,author,filename,type,payload,created) SELECT ?,id,?,?,?,?,? FROM studio_orders WHERE id=? AND version=?')
      .bind(id,user,name,type,Uint8Array.from(binary,c=>c.charCodeAt(0)).buffer,t,o.id,o.version);
    const update=db.prepare('UPDATE studio_orders SET version=version+1,state=?,changed=? WHERE id=? AND version=?').bind(JSON.stringify(o.state),t,o.id,o.version);
    const result=await db.batch([file,update]);
    check(result[1].meta.changes===1,'Another change arrived. Refresh and retry.',409);
    return {id};
  }
  if(['checkout','sync','release'].includes(cmd.action)) return payments(env,o,role,cmd);
  advance(o,role,cmd);
  await save(db,o);
  return {ok:true};
}
