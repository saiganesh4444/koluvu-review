// Owner-only build. No payment provider connection, integration keys or real accounts.
// This entry point is intentionally separate from the production service.
import {market} from './market.js';
import {advance,participant,event,order,save,check,StudioError} from './core.js';
const headers={'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const result=(data,status=200)=>Response.json(data,{status,headers});
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Koluvu · Private Studio review</title><style>body{margin:0;background:#f4f6f8}</style></head><body><main id="review"></main><script type="module" src="/review.js"></script></body></html>';
async function examples(env){
  const seed=[
    ['buyer','brief','portfolio','Portfolio for a data analyst','Asha · Buyer','Three case studies, a project gallery and a mobile layout. Please include two revisions.','Figma, React',250000,7],
    ['seller','listing','project','IoT water quality reference kit','Dev · Seller','A documented sensor prototype, annotated source code and one walkthrough for your team.','C++, Arduino',400000,12],
    ['seller','listing','portfolio','Developer portfolio with case studies','Dev · Seller','A responsive portfolio for three engineering projects, a résumé page and a guided handover.','HTML, CSS, React',300000,8]
  ];
  await env.DB.batch(seed.map((x,i)=>env.DB.prepare('INSERT OR IGNORE INTO studio_posts(id,owner,kind,category,title,author,details,tags,price,days,sample,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind('00000000-0000-4000-9000-00000000000'+i,'review-'+x[0],...x.slice(1),'',Date.now()-i)));
}
export async function reviewCommand(env,who,cmd){
  const user='review-'+who;
  check(['buyer','seller'].includes(who),'Select a test account.');
  if(cmd.action==='board'){
    const hasSeed=await env.DB.prepare('SELECT id FROM studio_posts LIMIT 1').first();
    if(!hasSeed)await examples(env);
    const info=await market(env,user,cmd);
    info.mode='review';info.linked=true;
    for(const list of [info.posts,info.orders,info.quotes,info.mine])for(const item of list)item.ready=true;
    return info;
  }
  if(cmd.action==='checkout'||cmd.action==='release'){
    const o=await order(env.DB,cmd.id);
    check(o.version===cmd.version&&participant(o,user)==='buyer','Only the buyer can approve the current step.',409);
    const state=o.state;
    if(cmd.action==='checkout'){
      const n=['deposit','review','handover'].indexOf(state.status);
      check(n!==-1&&state.parts[n].status==='unpaid','No payment is due.',409);
      state.parts[n].status='held';
      state.status=['building','delivery','approval'][n];
      event(state,'buyer','held','Simulation · milestone '+(n+1));
    }else{
      check(state.status==='approval'&&state.parts.every(p=>p.status==='held'),'Payment is incomplete.',409);
      state.parts.forEach(p=>p.status='released');state.status='completed';
      event(state,'buyer','completed','Simulation only. No money moved.');
    }
    await save(env.DB,o);return {ok:true};
  }
  check(cmd.action!=='sync','Payment processing is simulated.');
  return market(env,user,cmd);
}
export default {
  async fetch(req,env){
    const url=new URL(req.url);
    try{
      if(url.pathname==='/')return new Response(html,{headers:{...headers,'Content-Type':'text/html;charset=utf-8',
        'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'"}});
      if(url.pathname==='/review.js')return new Response(REVIEW_CLIENT,{headers:{...headers,'Content-Type':'text/javascript;charset=utf-8'}});
      if(url.pathname==='/studio.jpg')return new Response(Uint8Array.from(atob(REVIEW_IMAGE),b=>b.charCodeAt(0)),{headers:{...headers,'Content-Type':'image/jpeg'}});
      if(url.pathname==='/healthz')return result({ready:true,mode:'review'});
      check(req.method==='POST'&&url.pathname==='/api/market','Unknown request.',404);
      check(req.headers.get('Origin')===url.origin&&req.headers.get('Content-Type')?.startsWith('application/json'),'Use the private review page.',403);
      const raw=await req.text();
      check(raw.length<=1800000,'File too large.',413);
      const who=req.headers.get('X-Review-Role');
      return result(await reviewCommand({DB:env.DB},who,JSON.parse(raw)));
    }catch(e){return result({error:e instanceof StudioError?e.message:'Could not save this change. Please refresh.'},e.status||503)}
  }
};
