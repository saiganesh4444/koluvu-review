import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {database} from './sqlite.mjs';
import {market} from './market.js';
import {split,order,uuid} from './core.js';
import {webhook,callback,ticket} from './payments.js';
import service from './worker.js';
const newEnv=()=>({DB:database()});
const makePost=(kind='listing')=>({action:'publish',id:uuid(),kind,category:'project',author:'Test student',title:'B.Tech support',
  details:'Original reference material and project guidance',tags:'React',days:5,price:2500});
const create=async(env)=>{
 const post=makePost();
 await market(env,'seller',post);
 const cmd={action:'order',id:uuid(),author:'Buyer',post:post.id,price:250000};
 await market(env,'buyer',cmd);
 const doAs=async(user,action,extra={})=>market(env,user,{id:cmd.id,action,version:(await order(env.DB,cmd.id)).version,...extra});
 return {cmd,id:cmd.id,doAs,read:()=>order(env.DB,cmd.id)};
};
test('8% commission and 30/40/30 always reconcile in paise',()=>{
 for(let rupees=199;rupees<=100000;rupees++){
   const parts=split(rupees*100);
   assert.equal(parts.reduce((n,p)=>n+p.amount,0),rupees*100);
   assert.equal(parts.reduce((n,p)=>n+p.net,0),rupees*92);
 }
});
test('quotes are private, cannot be forged, repriced or accepted twice',async()=>{
 const env=newEnv();
 const post=makePost('brief');
 await market(env,'buyer',post);
 const q={action:'quote',id:uuid(),post:post.id,author:'Maker',terms:'Source, report and expert guidance',days:7,price:2250};
 await assert.rejects(market(env,'buyer',q));
 await market(env,'maker',q);
 await market(env,'other',{...q,id:uuid()});
 const board=user=>market(env,user,{action:'board'});
 assert.equal((await board('viewer')).quotes.length,0);
 assert.equal((await board('buyer')).quotes.length,2);
 assert.equal((await board('maker')).quotes.length,1);
 assert.equal((await board(null)).posts[0].owner,undefined);
 const cmd={action:'order',post:q.post,quote:q.id,price:225000,author:'Test buyer',id:uuid()};
 await assert.rejects(market(env,'viewer',cmd));
 await assert.rejects(market(env,'buyer',{...cmd,price:10}));
 await market(env,'buyer',cmd);
 await assert.rejects(market(env,'buyer',{...cmd,id:uuid()}));
 assert.equal((await board('buyer')).orders.length,1);
 assert.equal((await board('other')).orders.length,0);
 await assert.rejects(market(env,'maker',{action:'withdraw',id:q.id}));
});
test('separate seller and buyer privileges, private attachments and dispute',async()=>{
 const env=newEnv();
 const {id,cmd,doAs,read}=await create(env);
 await assert.rejects(market(env,'seller',{...cmd,id:uuid()}));
 await assert.rejects(doAs('seller','preview',{url:'https://example.com'}));
 await assert.rejects(doAs('buyer','checkout'),/merchant activation/);
 await assert.rejects(doAs('buyer','message',{note:'bad link',url:'javascript:alert(1)'}));
 const body=btoa('%PDF-test-only');
 const file=await doAs('seller','attach',{name:'scope.pdf',type:'application/pdf',body});
 assert.equal((await doAs('buyer','download',{file:file.id})).body,body);
 await assert.rejects(doAs('outsider','download',{file:file.id}));
 await assert.rejects(doAs('buyer','message',{note:'stale',version:1}));
 await doAs('buyer','dispute',{note:'something wrong'});
 await assert.rejects(doAs('seller','resolve',{note:'No'}));
 await doAs('buyer','resolve',{note:'scope clarified'});
 assert.equal((await read()).state.status,'deposit');
 await doAs('seller','cancel');
 assert.equal((await read()).state.status,'cancelled');
 assert.equal(id,cmd.id);
});
test('worker ignores browser claims of identity and uses the trusted session service',async()=>{
 const env=newEnv(),real=globalThis.fetch;
 const req=(key)=>new Request('https://test.invalid/market',{method:'POST',headers:{'content-type':'application/json',...(key?{'x-koluvu-key':key}:{})},body:JSON.stringify({...makePost(),owner:'someone-else'})});
 try{
   globalThis.fetch=async(url,init)=>{
     assert.ok(url.endsWith('/v1'));assert.equal(JSON.parse(init.body).path,'/api/workspace');
     return Response.json({head:{status:200},body:JSON.stringify({account:init.headers['X-Koluvu-Key']==='a'.repeat(40)?7:null})});
   };
   assert.equal((await service.fetch(req(),env)).status,401);
   assert.equal((await service.fetch(req('b'.repeat(40)),env)).status,401);
   assert.equal((await service.fetch(req('a'.repeat(40)),env)).status,200);
   assert.equal(env.DB.prepare('SELECT owner FROM studio_posts').first().owner,'student-7');
 } finally{globalThis.fetch=real}
});
test('mock provider enforces signatures, capture, holds, duplicates, disputes and final release',async()=>{
 const real=globalThis.fetch;
 const env={...newEnv(),STUDIO_PAYMENTS:'test',RAZORPAY_KEY_ID:'rzp_test_fixture',RAZORPAY_KEY_SECRET:uuid(),
   RAZORPAY_WEBHOOK_SECRET:uuid(),STUDIO_ROUTE_SELLERS:'{"seller":"acc_ExampleMaker"}'};
 const records=[];
 const hmac=(secret,body)=>createHmac('sha256',secret).update(body).digest('hex');
 try{
   globalThis.fetch=async(url,init)=>{
     const path=url.split('/v1/')[1];
     if(path==='orders'){
       const args=JSON.parse(init.body);
       const i=records.length+1;
       const tr=args.transfers[0];
       assert.equal(tr.account,'acc_ExampleMaker');assert.equal(tr.on_hold,true);
       const id='order_'+i;
       const pay={id:'pay_'+i,order_id:id,currency:'INR',amount:args.amount,status:'captured',captured:true,amount_refunded:0};
       const transfer={id:'trf_'+i,amount:tr.amount,currency:'INR',recipient:tr.account,amount_reversed:0,on_hold:true,status:'processed'};
       records.push({pay,transfer});
       return Response.json({id,currency:'INR',amount:args.amount});
     }
     const record=records[Number(path.split('_')[1].match(/^\d+/)[0])-1];
     const {transfer,pay}=record;
     if(path.startsWith('transfers/')){
       if(init.method==='PATCH')transfer.on_hold=JSON.parse(init.body).on_hold;
       return Response.json(transfer);
     }
     if(path.startsWith('payments/'))return Response.json(pay);
     if(path.endsWith('/payments'))return Response.json({items:[pay]});
     return Response.json({id:pay.order_id,status:'paid',currency:'INR',amount_paid:pay.amount,transfers:{items:[transfer]}});
   };
   const {doAs,read}=await create(env);
   await assert.rejects(doAs('seller','checkout'));
   await assert.rejects(doAs('buyer','release'));
   for(let i=1;i<=3;i++){
     const opened=await doAs('buyer','checkout');
     await doAs('buyer','checkout');assert.equal(records.length,i);
     const url=new URL(opened.checkout,'https://example.org');
     const options=await ticket(env,url);
     assert.equal(options.amount,i===2?100000:75000);
     const {pay}=records[i-1];
     const good={razorpay_order_id:pay.order_id,razorpay_payment_id:pay.id,razorpay_signature:hmac(env.RAZORPAY_KEY_SECRET,pay.order_id+'|'+pay.id)};
     await assert.rejects(callback(env,{...good,razorpay_signature:'0'.repeat(64)}));
     pay.amount++;await assert.rejects(callback(env,good));pay.amount--;
     const body=JSON.stringify({event:'payment.captured',payload:{payment:{entity:pay}}});
     await assert.rejects(webhook(env,body,'invalid'));
     await callback(env,good);const v=(await read()).version;
     await webhook(env,body,hmac(env.RAZORPAY_WEBHOOK_SECRET,body));
     assert.equal((await read()).version,v);
     if(i===1) await doAs('seller','preview',{note:'Review the working version.',url:'https://example.org/demo'});
     if(i===2) await doAs('seller','delivery',{note:'Ready for handover.',url:'https://example.org/delivery'});
   }
   await doAs('buyer','dispute',{note:'Need documentation'});
   await assert.rejects(doAs('buyer','release'));
   await doAs('buyer','resolve',{note:'Documentation received'});
   await assert.rejects(doAs('seller','release'));
   await doAs('buyer','release');
   assert.ok(records.every(r=>r.transfer.on_hold===false));
   assert.equal((await read()).state.status,'completed');
   await assert.rejects(doAs('buyer','release'));
 }finally{globalThis.fetch=real}
});
