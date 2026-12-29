// All money in the database and at the gateway is integer paise.
export class StudioError extends Error {
  constructor(message, status=400) { super(message); this.status=status; }
}
export function check(ok,message,status) {
  if(!ok) throw new StudioError(message,status);
}
export const uuid = () => crypto.randomUUID();
export function text(value,min,max,label) {
  value=typeof value==='string'?value.trim():'';
  check(value.length>=min && value.length<=max && !/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(value),
    label+' must contain '+min+'–'+max+' characters.');
  return value;
}
export function link(value,required=false) {
  if(!value&&!required) return '';
  let url;
  try {url=new URL(value);} catch {}
  check(url?.protocol==='https:'&&!url.username&&!url.password&&url.href.length<=1500,'Use a valid HTTPS link.');
  return url.href;
}
export function integer(value,min,max,label) {
  check(Number.isSafeInteger(value)&&value>=min&&value<=max,label+' must be a whole number from '+min+' to '+max+'.');
  return value;
}
export function split(price) {
  const first=Math.round(price*0.30), review=Math.round(price*0.40);
  const fee=Math.round(price*8/100);
  const fees=[Math.round(first*8/100),Math.round(review*8/100)];
  fees.push(fee-fees[0]-fees[1]);
  return [first,review,price-first-review].map((amount,i)=>({amount,net:amount-fees[i],status:'unpaid'}));
}
export function event(state,by,kind,note='',url='') {
  check(state.history.length<500||kind!=='message','Message limit reached.');
  state.history.push({at:Date.now(),by,kind,note,url});
}
export async function order(db,id) {
  const row=await db.prepare('SELECT * FROM studio_orders WHERE id=?').bind(id).first();
  check(row,'Order not found.',404);
  return {...row,state:JSON.parse(row.state),summary:JSON.parse(row.summary)};
}
export async function save(db,o) {
  const result=await db.prepare('UPDATE studio_orders SET version=version+1,state=?,changed=? WHERE id=? AND version=?')
    .bind(JSON.stringify(o.state),Date.now(),o.id,o.version).run();
  check(result.meta.changes===1,'Order changed. Refresh and try again.',409);
  o.version++;
}
export function participant(o,user) {
  check(user&&(o.buyer===user||o.seller===user),'Order not found.',404);
  return user===o.buyer?'buyer':'seller';
}
export function view(o,user) {
  const role=participant(o,user);
  const {status,history,parts,mode}=o.state;
  return {id:o.id,post:o.post,role,price:o.price,summary:o.summary,version:o.version,changed:o.changed,
    status,mode,history,parts:parts.map(({amount,net,status,payment,gateway})=>({amount,net,status,payment,started:!!gateway}))};
}
export function advance(o,role,cmd) {
  const state=o.state;
  const is=(who,step)=>check(role===who&&state.status===step,'That action is not available at this stage.',409);
  const message=()=>text(cmd.note,2,1200,'Message');
  switch(cmd.action) {
    case 'message':
      event(state,role,'message',message(),link(cmd.url));break;
    case 'cancel':
      check(state.status==='deposit'&&!state.parts[0].gateway,'An order with an open checkout cannot be cancelled here.',409);
      state.status='cancelled'; event(state,role,'cancelled');break;
    case 'preview':
      is('seller','building');event(state,role,'preview',message(),link(cmd.url,true));state.status='review';break;
    case 'revision':
      is('buyer','review');check(!state.parts[1].gateway,'The preview checkout has already started.',409);event(state,role,'revision',message());state.status='building';break;
    case 'delivery':
      is('seller','delivery');event(state,role,'delivery',message(),link(cmd.url,true));state.status='handover';break;
    case 'dispute':
      check(!['completed','cancelled','disputed','releasing','refunded'].includes(state.status),'Cannot dispute this order here.',409);
      state.previous=state.status;state.status='disputed';state.raised=role;
      event(state,role,'dispute',message());break;
    case 'resolve':
      is(state.raised,'disputed');state.status=state.previous;delete state.previous;delete state.raised;
      event(state,role,'resolved',message());break;
    default: throw new StudioError('Unsupported order action.');
  }
}
export async function openOrder(db,user,cmd) {
  const post=await db.prepare('SELECT * FROM studio_posts WHERE id=? AND opened=1').bind(cmd.post).first();
  check(post,'This post is no longer open.',409);
  const brief=post.kind==='brief';
  check(brief?post.owner===user:post.owner!==user,'Only a buyer can place this order.',403);
  const q=brief?await db.prepare('SELECT * FROM studio_quotes WHERE post=? AND id=? AND active=1')
    .bind(post.id,cmd.quote||'').first():null;
  check(!brief||q,'This quote is no longer available.',409);
  const seller=q?q.seller:post.owner;
  const price=q?q.price:post.price;
  check(cmd.price===price,'Confirm the current price before ordering.',409);
  const summary={title:post.title,details:post.details,category:post.category,terms:q?.terms||post.details,
    author:q?.author||post.author,days:q?.days||post.days,buyer:text(cmd.author,2,70,'Buyer display name')};
  const state={parts:split(price),history:[],status:'deposit'};
  event(state,'buyer',q?'accepted':'ordered',text(cmd.note,0,1200,'Requirements'));
  const id=text(cmd.id,36,36,'Order reference');
  check(/^[a-f0-9-]{36}$/.test(id),'Invalid order reference.');
  // The INSERT rechecks the live offer and quote. UNIQUE(post) prevents two accepted makers.
  const insert=db.prepare(
    'INSERT OR IGNORE INTO studio_orders(id,post,quote,buyer,seller,price,summary,state,version,changed) '+
    'SELECT ?,?,?,?,?,?,?,?,1,? FROM studio_posts WHERE id=? AND opened=1 AND '+
    '(kind=? OR EXISTS (SELECT 1 FROM studio_quotes WHERE id=? AND post=? AND active=1))')
    .bind(id,post.id,q?.id||null,user,seller,price,JSON.stringify(summary),JSON.stringify(state),Date.now(),post.id,'listing',q?.id||'',post.id);
  const commands=[insert];
  if(brief) commands.push(db.prepare('UPDATE studio_posts SET opened=0 WHERE id=? AND EXISTS(SELECT 1 FROM studio_orders WHERE post=? AND id=?)').bind(post.id,post.id,id));
  const [result]=await db.batch(commands);
  if(!result.meta.changes) {
    const old=await db.prepare('SELECT id FROM studio_orders WHERE buyer=? AND id=? AND post=?').bind(user,id,post.id).first();
    check(old,'The listing or quote is no longer available.',409);
  }
  return {id};
}
