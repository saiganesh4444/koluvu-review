import {check,StudioError} from './core.js';
import {market} from './market.js';
import {webhook,ticket,callback} from './payments.js';
const origin='https://review.example.invalid';
const studio=origin+'/koluvu-review/students#orders';
const accounts='https://accounts.example.invalid/v1';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY','Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Koluvu-Key'};
const json=(data,status=200)=>Response.json(data,{headers,status});
async function identity(req) {
  const key=req.headers.get('X-Koluvu-Key');
  if(!key)return null;
  check(/^[a-z0-9]{40}$/.test(key),'Please sign in again.',401);
  // Validate against the original session on every request. Never store tokens or profile data.
  const response=await fetch(accounts,{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json','X-Koluvu-Key':key},
    body:JSON.stringify({path:'/api/workspace',method:'GET',body:'',type:''})});
  check(response.ok,'The login service is temporarily unavailable.',503);
  const result=await response.json();
  const id=JSON.parse(result.body||'{}').account;
  check(result.head?.status===200&&Number.isSafeInteger(id)&&id>0,'Please sign in again.',401);
  return 'student-'+id;
}
async function checkoutPage(env,url) {
  const data=await ticket(env,url);
  const nonce=crypto.randomUUID().replaceAll('-','');
  const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Payment Protect · Koluvu</title><style nonce="'+nonce+'">body{font:17px/1.5 system-ui;background:#eff2f6;color:#162535;padding:8vw 5vw}main{max-width:30em;margin:auto;background:white;border-radius:16px;padding:2em}button{font:inherit;color:white;background:#8c1d2c;border:0;border-radius:7px;padding:12px 20px;cursor:pointer}a{color:#8c1d2c}</style>'+
    '<main><b>Koluvu · Payment Protect</b><h1>'+data.description+'</h1><p>₹'+(data.amount/100).toLocaleString('en-IN')+
    ' including the 8% Studio fee.</p><p>This pays for one milestone. Your seller’s transfer stays on hold until final acceptance.</p>'+
    '<button id="pay" disabled>'+(env.STUDIO_PAYMENTS==='test'?'Open test checkout':'Pay with Razorpay')+'</button><p role="status" id="status">Opening secure checkout…</p>'+
    '<a href="'+studio+'">Return to my orders</a></main>'+
    '<script src="https://checkout.razorpay.com/v1/checkout.js"></script><script nonce="'+nonce+'">'+
    'const statusEl=document.querySelector("#status"),pay=document.querySelector("#pay");'+
    'const options='+JSON.stringify(data).replaceAll('<','\\u003c')+';'+
    'options.modal={ondismiss(){statusEl.textContent="Checkout closed. Refresh your order to check its status.";pay.disabled=false}};'+
    'options.handler=async result=>{statusEl.textContent="Verifying your payment…";try{const response=await fetch("/confirm",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(result)});'+
    'if(!response.ok)throw Error();location.replace('+JSON.stringify(studio)+')}catch{statusEl.textContent="Confirmation pending. Return to your order and refresh payment status before retrying."}};'+
    'if(window.Razorpay){pay.disabled=false;statusEl.textContent="";pay.onclick=()=>{pay.disabled=true;new Razorpay(options).open()}}else statusEl.textContent="Checkout could not load. Return to your order.";</script></html>';
  return new Response(html,{headers:{...headers,'Content-Type':'text/html;charset=utf-8','Content-Security-Policy':
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; script-src 'nonce-"+nonce+"' https://checkout.razorpay.com; style-src 'nonce-"+nonce+"'; connect-src 'self' https://*.razorpay.com; frame-src https://*.razorpay.com; img-src data: https://*.razorpay.com"}});
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    const path=url.pathname;
    try {
      if(path==='/healthz'||path==='/'){
        await env.DB.prepare('SELECT id FROM studio_posts LIMIT 1').first();
        return json({service:'Koluvu Student Studio',ready:true});
      }
      if(req.method==='GET'&&path==='/pay')return await checkoutPage(env,url);
      if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
      check(req.method==='POST','Unknown request.',404);
      const limit=path==='/market'?1800000:180000;
      check(Number(req.headers.get('content-length'))<=limit,'Request is too large.',413);
      const raw=await req.text();
      check(raw.length<=limit,'Request is too large.',413);
      if(path==='/payment-webhook')return json(await webhook(env,raw,req.headers.get('x-razorpay-signature')));
      check(req.headers.get('content-type')?.startsWith('application/json'),'Send JSON.',415);
      const cmd=JSON.parse(raw);
      if(path==='/confirm')return json(await callback(env,cmd));
      check(path==='/market','Unknown request.',404);
      check(!req.headers.get('Origin')||req.headers.get('Origin')===origin,'Use the Koluvu site.',403);
      const user=await identity(req);
      return json(await market(env,user,cmd));
    }catch(e){
      if(e instanceof StudioError)return json({error:e.message},e.status);
      if(e instanceof SyntaxError)return json({error:'Malformed request.'},400);
      return json({error:'The service could not confirm this request. Refresh before trying again.'},503);
    }
  }
};
