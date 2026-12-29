import {check,event,save,order,StudioError} from './core.js';
const stages=['deposit','review','handover'];
const next=['building','delivery','approval'];
const gateway=/^order_[A-Za-z0-9]+$/;
const moneyEnabled=(env)=>env.STUDIO_PAYMENTS==='live'||env.STUDIO_PAYMENTS==='test';
export function mode(env) {
  if(!moneyEnabled(env)||!env.RAZORPAY_KEY_ID?.startsWith('rzp_'+env.STUDIO_PAYMENTS+'_')||
     !env.RAZORPAY_KEY_SECRET||!env.RAZORPAY_WEBHOOK_SECRET)return 'off';
  return env.STUDIO_PAYMENTS;
}
export function linked(env,seller) {
  // Only the merchant can bind verified Route accounts. No browser can nominate a payout account.
  let map;
  try {map=JSON.parse(env.STUDIO_ROUTE_SELLERS||'{}');} catch {return null;}
  const account=map?.[seller];
  return /^acc_[a-zA-Z0-9]{8,40}$/.test(account||'') ? account : null;
}
async function api(env,path,method='GET',data) {
  const r=await fetch('https://api.razorpay.com/v1/'+path,{
    method,headers:{'Content-Type':'application/json',Authorization:'Basic '+btoa(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET)},
    body:data?JSON.stringify(data):undefined,redirect:'error',signal:AbortSignal.timeout(10000)
  });
  check(r.ok,'Razorpay could not confirm the transaction. Refresh its status before retrying.',502);
  return r.json();
}
const utf8=new TextEncoder();
async function key(secret){
  return crypto.subtle.importKey('raw',utf8.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function sign(secret,body){
  const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',await key(secret),utf8.encode(body)));
  return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
}
async function valid(secret,body,signature){
  return /^[a-f0-9]{64}$/i.test(signature||'')&&crypto.subtle.verify('HMAC',await key(secret),
    Uint8Array.from(signature.match(/../g),x=>parseInt(x,16)),utf8.encode(body));
}
function ensureMode(env,o){
  check(mode(env)!=='off','Payment Protect is waiting for merchant activation. No money was charged.',503);
  check(!o?.state.mode||o.state.mode===mode(env),'This order belongs to another payment environment.',409);
}
async function createCheckout(env,o){
  const state=o.state, step=stages.indexOf(state.status);
  check(step!==-1,'This milestone cannot be paid now.',409);
  const account=linked(env,o.seller);
  check(account&&(!state.account||state.account===account),'The seller needs an approved payout account.',409);
  const part=state.parts[step];
  check(part.status==='unpaid','A payment has already been recorded.',409);
  if(!part.gateway) {
    // Only the winning database version can issue a checkout ticket. Unpublished gateway
    // orders from concurrent calls have no usable checkout and cannot advance the order.
    const receipt=o.id.replaceAll('-','')+'-'+step;
    const created=await api(env,'orders','POST',{
      amount:part.amount,currency:'INR',receipt,partial_payment:false,
      notes:{trade:o.id,step:String(step)},
      transfers:[{account,amount:part.net,currency:'INR',on_hold:true,notes:{trade:o.id,step:String(step)}}]
    });
    check(gateway.test(created.id)&&created.amount===part.amount&&created.currency==='INR','Invalid gateway response.',502);
    part.gateway=created.id;
    state.mode=mode(env);state.account=account;
    event(state,'provider','checkout','Milestone '+(step+1));
    await save(env.DB,o);
  }
  await env.DB.prepare('INSERT OR IGNORE INTO studio_checkout(gateway_id,trade,step) VALUES (?,?,?)').bind(part.gateway,o.id,step).run();
  const exp=Date.now()+900000;
  const sig=await sign(env.RAZORPAY_KEY_SECRET,'studio:'+part.gateway+':'+exp);
  const latest=await order(env.DB,o.id);
  check(latest.version===o.version,'This order changed. Refresh its status.',409);
  return {checkout:'/pay?order='+part.gateway+'&exp='+exp+'&sig='+sig};
}
async function lookup(env,id){
  check(gateway.test(id),'Unknown payment.');
  const ref=await env.DB.prepare('SELECT trade,step FROM studio_checkout WHERE gateway_id=?').bind(id).first();
  check(ref,'Checkout not found.',404);
  const o=await order(env.DB,ref.trade);
  ensureMode(env,o);
  check(o.state.parts[ref.step]?.gateway===id,'Checkout mismatch.',409);
  return {o,step:ref.step};
}
export async function ticket(env,url){
  ensureMode(env);
  const exp=url.searchParams.get('exp'),id=url.searchParams.get('order');
  check(Number(exp)>Date.now()&&await valid(env.RAZORPAY_KEY_SECRET,'studio:'+id+':'+exp,url.searchParams.get('sig')),
    'This checkout link expired. Return to your order and reopen it.',403);
  const {o,step}=await lookup(env,id);
  check(stages[step]===o.state.status&&o.state.parts[step].status==='unpaid','Checkout is closed.',409);
  return {key:env.RAZORPAY_KEY_ID,order_id:id,amount:o.state.parts[step].amount,currency:'INR',
    name:'Koluvu Student Studio',description:'Milestone '+(step+1)+' of 3'};
}
function matchesTransfer(tr,part,state){
  return tr&&/^trf_[A-Za-z0-9]+$/.test(tr.id)&&tr.recipient===state.account&&tr.amount===part.net&&
    tr.currency==='INR'&&tr.amount_reversed===0&&tr.status==='processed';
}
async function capture(env,o,step,paymentId) {
  const s=o.state,part=s.parts[step];
  check(part?.gateway,'No checkout has been started.',409);
  const result=await api(env,'orders/'+part.gateway+'/payments');
  const pay=result.items?.find(p=>p.status==='captured'&&p.captured===true&&(!paymentId||p.id===paymentId));
  if(!pay) return {pending:true};
  check(/^pay_[a-zA-Z0-9]+$/.test(pay.id)&&pay.order_id===part.gateway&&pay.amount===part.amount&&
    pay.currency==='INR'&&pay.amount_refunded===0,'The payment did not match this order. Contact the merchant.',409);
  if(part.payment===pay.id&&part.status!=='processing')return {ok:true};
  const resultOrder=await api(env,'orders/'+part.gateway+'?expand[]=transfers');
  check(resultOrder.id===part.gateway&&resultOrder.status==='paid'&&resultOrder.amount_paid===part.amount&&
    resultOrder.currency==='INR','Order settlement is pending.',409);
  const transfers=resultOrder.transfers?.items||resultOrder.transfers;
  const tr=Array.isArray(transfers)&&transfers.length===1?transfers[0]:null;
  const held=matchesTransfer(tr,part,s)&&tr.on_hold===true&&!tr.on_hold_until;
  if(!part.payment) {
    const row=await env.DB.prepare('UPDATE studio_checkout SET payment_id=? WHERE gateway_id=? AND (payment_id IS NULL OR payment_id=?)').bind(pay.id,part.gateway,pay.id).run();
    check(row.meta.changes===1,'Payment already allocated.',409);
    part.payment=pay.id; part.status='processing';
    event(s,'provider','captured','Milestone '+(step+1));
  }
  if(held) {
    part.transfer=tr.id;part.status='held';
    event(s,'provider','held','Milestone '+(step+1));
    if(s.status===stages[step])s.status=next[step];
    else if(s.status==='disputed'&&s.previous===stages[step])s.previous=next[step];
  }
  await save(env.DB,o);
  return {ok:true,pending:!held};
}
async function release(env,o) {
  const s=o.state;
  check(['approval','releasing'].includes(s.status)&&s.parts.every(p=>['held','released'].includes(p.status)),
    'All three payments must be verified and undisputed before release.',409);
  // Recheck every transfer and the capture/refund state before starting the release.
  for(const p of s.parts) {
    const tr=await api(env,'transfers/'+p.transfer);
    const pay=await api(env,'payments/'+p.payment);
    check(matchesTransfer(tr,p,s)&&tr.id===p.transfer&&pay.id===p.payment&&pay.order_id===p.gateway&&
      pay.status==='captured'&&pay.amount===p.amount&&pay.amount_refunded===0&&
      (s.status==='releasing'||tr.on_hold===true),'Release blocked. Check payment, reversal and transfer status.',409);
  }
  if(s.status==='approval'){
    s.status='releasing';event(s,'buyer','approved');await save(env.DB,o);
  }
  for(const p of s.parts) {
    if(p.status==='released')continue;
    const result=await api(env,'transfers/'+p.transfer,'PATCH',{on_hold:false});
    check(result.id===p.transfer&&result.on_hold===false&&matchesTransfer(result,p,s),'Release confirmation pending. Retry from this order.',502);
    p.status='released';event(s,'provider','released',p.payment);await save(env.DB,o);
  }
  s.status='completed';event(s,'provider','completed');await save(env.DB,o);
  return {ok:true};
}
export async function payments(env,o,role,cmd) {
  ensureMode(env,o);
  if(cmd.action==='sync'){
    const step=o.state.parts.findIndex(p=>p.gateway&&!['held','released'].includes(p.status));
    check(step>=0,'There is no pending payment.',409);
    return capture(env,o,step);
  }
  check(role==='buyer','Only the buyer can authorize this action.',403);
  return cmd.action==='checkout'?createCheckout(env,o):release(env,o);
}
export async function callback(env,cmd) {
  const id=cmd.razorpay_order_id,pid=cmd.razorpay_payment_id;
  const {o,step}=await lookup(env,id);
  const signature=cmd.razorpay_signature;
  check(await valid(env.RAZORPAY_KEY_SECRET,o.state.parts[step].gateway+'|'+pid,signature),'Invalid checkout signature.',403);
  return capture(env,o,step,pid);
}
export async function webhook(env,raw,signature) {
  ensureMode(env);
  check(await valid(env.RAZORPAY_WEBHOOK_SECRET,raw,signature),'Invalid webhook signature.',403);
  const msg=JSON.parse(raw),p=msg.payload;
  const payment=p?.payment?.entity,transfer=p?.transfer?.entity;
  const paymentID=payment?.id||p?.refund?.entity?.payment_id||p?.dispute?.entity?.payment_id;
  let id=payment?.order_id;
  if(!id&&gateway.test(transfer?.source)) id=transfer.source;
  if(!id) id=(await env.DB.prepare('SELECT gateway_id FROM studio_checkout WHERE payment_id=?').bind(paymentID||transfer?.source||'').first())?.gateway_id;
  if(!id)return {ignored:true};
  let ref;
  try{ref=await lookup(env,id);}catch(e){if(e.status===404)return {ignored:true};throw e;}
  const {o,step}=ref;
  if(['payment.captured','order.paid','transfer.processed'].includes(msg.event))return capture(env,o,step,payment?.id);
  if(['payment.dispute.created','refund.processed','payment.refunded','transfer.reversed','transfer.failed'].includes(msg.event)){
    if(o.state.status==='blocked')return {ok:true};
    o.state.status='blocked';event(o.state,'provider','blocked',msg.event);
    await save(env.DB,o);
  }
  return {ok:true};
}
