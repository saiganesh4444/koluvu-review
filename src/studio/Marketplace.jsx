import React,{useEffect,useState,useRef} from 'react';
import {ShoppingBag, FileUser,GraduationCap,ShieldCheck,MessagesSquare,Plus,Layers,RefreshCw} from 'lucide-react';
import {Modal} from '../components/Modal.jsx';
import {INITIAL_FINAL_YEAR_TRACKS as tracks} from '../lib/seedData.js';
const service='https://studio.example.invalid';
const money=p=>(p/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2});
const when=at=>new Date(at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
const names={portfolio:'Portfolio',project:'B.Tech project'};
const milestones=['Start work','Review a working preview','Accept delivery'];
const labels={deposit:'Deposit due',building:'Work in progress',review:'Preview ready',delivery:'Awaiting delivery',handover:'Delivery ready',approval:'Awaiting final approval',releasing:'Release in progress',completed:'Completed',blocked:'Payment under review',cancelled:'Cancelled',disputed:'Dispute open'};
const buttons={ordered:'Order placed',accepted:'Quote accepted',preview:'Shared a preview',revision:'Requested revisions',delivery:'Shared the final work',message:'Message',file:'Shared a file',checkout:'Opened checkout',held:'Seller transfer on hold',captured:'Payment confirmed',approved:'Approved release',released:'Transfer released',completed:'Order completed',dispute:'Raised a dispute',resolved:'Withdrew the dispute',blocked:'Payment paused',cancelled:'Cancelled the order'};
const hash=()=>location.hash.slice(1)||'market';
const actionName={listing:'Sell your work',brief:'Request a quote',quote:'Send your quote',order:'Confirm order',seller:'Seller profile',message:'Send message',preview:'Share preview',revision:'Request revisions',delivery:'Send delivery',dispute:'Open dispute',resolve:'Withdraw dispute',attach:'Share file',checkout:'Review payment',release:'Approve release',cancel:'Cancel order',withdraw:'Withdraw quote',close:'Close post'};
const blank={posts:[],mine:[],orders:[],quotes:[],mode:'off'};
const Link=({url,children})=>url?<a className="mk-link" href={url} target="_blank" rel="noopener noreferrer nofollow">{children}</a>:null;
function Price({value}){
 const amount=Math.max(0,Number(value)||0)*100,fee=Math.round(amount*.08);
 return <div className="mk-split"><div>Buyer pays<b>{money(amount)}</b></div><div>Studio fee · 8%<b>{money(fee)}</b></div><div>Seller receives<b>{money(amount-fee)}</b></div></div>;
}
function Field({label,name,multi=false,initial='',...props}){
 const Input=multi?'textarea':'input';
 return <label>{label}<Input name={name} required defaultValue={initial} {...props} /></label>;
}
function Form({form,save,close,busy,data,error}) {
 const {action:a,item:x={}}=form;
 const [price,setPrice]=useState(x.price?x.price/100:2500);
 const [id]=useState(()=>crypto.randomUUID());
 const post=['listing','brief'].includes(a);
 const publicForm=post||a==='quote'||a==='seller';
 const review=data.mode==='review';
 const part=x.parts?.find(p=>!['held','released'].includes(p.status));
 const message=['message','preview','revision','delivery','dispute','resolve'].includes(a);
 const submit=async e=>{
   e.preventDefault();
   const values=Object.fromEntries(new FormData(e.currentTarget));
   let cmd={action:a,id:x.id,version:x.version,...values};
   if(publicForm){
     if(post||a==='quote')cmd={...cmd,id,days:Number(values.days),price:Number(values.price)};
     if(post)cmd={...cmd,kind:a,action:'publish'};
     if(a==='quote')cmd.post=x.id;
   }
   if(a==='order')cmd={...cmd,id,price:x.price,quote:x.post?x.id:null,post:x.post||x.id};
   if(a==='attach'){
     const file=values.body;
     if(!file||file.size>1250000)return save(null,'Use a PNG, JPEG or PDF up to 1.25 MB.');
     const bytes=new Uint8Array(await file.arrayBuffer());
     let raw='';for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
     cmd={...cmd,name:file.name,type:file.type,body:btoa(raw)};
   }
   await save(cmd);
 };
 return <Modal open onClose={close} title={actionName[a]} description={x.title||x.summary?.title||''} wide={publicForm}>
   <form className="mk-form" onSubmit={submit}>
    {(publicForm||a==='order')&&<Field label={a==='order'?'Name visible to the seller':'Display name'} name="author" minLength={2} maxLength={70} initial={data.seller?.display||(form.offline?(form.who==='buyer'?'Asha':'Dev'):'')}/>}
    {post&&<>
      <label>Category<select name="category" defaultValue={x.category||'portfolio'}><option value="portfolio">Portfolio design & development</option><option value="project">B.Tech projects & mentoring</option></select></label>
      <Field label="Title" name="title" minLength={4} maxLength={110} initial={x.title} placeholder="Responsive developer portfolio"/>
      <Field label={a==='listing'?'What’s included?':'What do you need?'} name="details" multi rows={4} initial={x.details} minLength={15} maxLength={2400} placeholder="Describe the scope, files, revisions and delivery requirements."/>
      <Field label="Skills and tools (optional)" name="tags" maxLength={140} required={false} initial={x.tags} placeholder="React, Figma, Python"/>
    </>}
    {a==='quote'&&<Field label="Your deliverables and terms" name="terms" multi rows={4} minLength={15} maxLength={1800} placeholder="Describe the work, included files and revisions."/>}
    {publicForm&&<Field label="Public work sample or reference (optional)" type="url" name="sample" initial={data.seller?.sample||''} required={false} placeholder="https://" maxLength={1500}/>}
    {(post||a==='quote')&&<><div className="mk-pair"><Field label={a==='brief'?'Budget (₹)':'Your price (₹)'} name="price" type="number" min={199} max={100000} initial={price} onChange={e=>setPrice(e.target.value)}/><Field label="Delivery days" type="number" name="days" min={1} max={365} initial={x.days||7}/></div>
      <Price value={price}/>
      <p>{post?'Anyone can see this post. Leave out private files, contact details and credentials. ':'Only the requester will see your quote. '}Use projects as original reference material or mentorship. Follow your college’s academic integrity rules.</p></>}
    {a==='seller'&&<p>This profile is used to prefill offers. Your seller reference is <strong>{data.owner}</strong>. {review?'Payouts are simulated in this review.':'The site owner must verify your Razorpay linked account before paid orders. Keep bank details and keys out of this form.'}</p>}
    {a==='order'&&<><p>{x.terms||x.details}</p><strong>{x.author} · {x.days} days</strong><Price value={x.price/100}/>
       <Field name="note" label="Private requirements (optional)" multi rows={3} required={false} maxLength={1200}/>
       <p>Placing an order costs nothing. {review?'This is a review order. No money moves.':data.mode==='off'||!x.ready?'Checkout is unavailable until the merchant and seller are approved.':'The first payment is a 30% deposit.'}</p></>}
    {message&&<><Field label={a==='dispute'?'Describe the problem and the outcome you want':'Note'} name="note" initial={form.offline?({preview:'The responsive layout and three case studies are ready for review.',delivery:'The portfolio, source files and setup guide are ready for handover.',revision:'Please make the project descriptions easier to read on small screens.',dispute:'Please confirm the delivery includes the source files.',resolve:'The missing files have been supplied.'}[a]||''):''} multi rows={4} minLength={2} maxLength={1200}/>
      {['message','preview','delivery'].includes(a)&&<Field label={'HTTPS link'+(a==='message'?' (optional)':'')} name="url" type="url" initial={form.offline&&a!=='message'?'https://studio.example/'+a:''} required={a!=='message'} placeholder="https://" maxLength={1500}/>}
      {form.offline&&['preview','delivery'].includes(a)&&<p>The sample link opens the included portfolio offline.</p>}
      {a==='dispute'&&<p>This pauses new payment steps and release in Studio. It does not issue a refund. Discuss the issue in the order thread and contact the merchant if needed.</p>}</>}
    {a==='attach'&&<><Field name="body" label="PNG, JPEG or PDF up to 1.25 MB" type="file" accept="image/png,image/jpeg,application/pdf"/><p>Only the two people in the order can download this file. Remove sensitive information first.</p></>}
    {a==='checkout'&&<><h3>{review?'Simulate ':''}{money(part.amount)}</h3><p>{review?'Owner preview only. No funds move.':'Razorpay confirms this milestone before work continues. The seller’s transfer is held until you approve release. This is not a separate escrow account.'}</p>
      <div className="mk-split"><div>Payment<b>{money(part.amount)}</b></div><div>Studio fee<b>{money(part.amount-part.net)}</b></div><div>Seller<b>{money(part.net)}</b></div></div></>}
    {a==='release'&&<p>Confirm you have checked the final files and received everything agreed. {review?'This simulates release.':'This authorizes release of all three seller transfers. You cannot undo this here.'}</p>}
    {['close','withdraw','cancel'].includes(a)&&<p>Confirm this change. The previous record will remain in the database.</p>}
    {error&&<div className="mk-error" role="alert">{error}</div>}
    <div className="mk-actions"><button className="mk-btn" disabled={busy} type="submit">{busy?'Saving…':a==='checkout'?(review?'Simulate payment':data.mode==='test'?'Open test checkout':'Continue to Razorpay'):actionName[a]}</button><button type="button" className="mk-btn alt" onClick={close} disabled={busy}>Go back</button></div>
   </form>
 </Modal>;
}
function Order({o,open,run,mode,busy}){
 const buyer=o.role==='buyer', status=o.status;
 const current=o.parts.findIndex(p=>!['held','released'].includes(p.status));
 const part=o.parts[current];
 const button=(a,title,alt=false)=><button disabled={busy} className={'mk-btn'+(alt?' alt':'')} onClick={()=>open(a,o)}>{title||actionName[a]}</button>;
 const ready=mode!=='off'&&o.ready;
 return <article className="mk-order">
  <div className="mk-row"><div><small>{buyer?'Purchase from '+o.summary.author:'Sale to '+o.summary.buyer} · {o.summary.days} days</small>
    <h3>{o.summary.title}</h3></div><b className="mk-status">{labels[status]}</b></div>
  <p>{o.summary.terms}</p>
  <Price value={o.price/100}/>
  <div className="mk-parts">{o.parts.map((p,i)=><div className={p.status} key={i}><small>{[30,40,30][i]}% · {milestones[i]}</small><b>{money(p.amount)}</b>
    <span>{p.status==='unpaid'&&p.started?'Checkout opened':p.status}{p.payment?' · '+p.payment:''}</span></div>)}</div>
  {status==='disputed'&&<p className="mk-error">New payments and release are paused. Discuss the issue below. The person who opened it can withdraw the dispute.</p>}
  {status==='blocked'&&<p>Contact the merchant about this payment. Automatic progression is paused.</p>}
  {!ready&&status==='deposit'&&<p>Checkout is paused until the merchant and this seller are approved. No payment is due yet.</p>}
  <div className="mk-actions">
    {buyer&&ready&&['deposit','review','handover'].includes(status)&&part?.status==='unpaid'&&button('checkout',(mode==='review'?'Simulate ':'Pay ')+money(part.amount))}
    {part?.started&&<button className="mk-btn alt" disabled={busy} onClick={()=>run({id:o.id,action:'sync',version:o.version})}>Refresh payment status</button>}
    {!buyer&&status==='building'&&button('preview')}
    {buyer&&status==='review'&&!part?.started&&button('revision','Request revisions',true)}
    {!buyer&&status==='delivery'&&button('delivery')}
    {buyer&&['approval','releasing'].includes(status)&&button('release',status==='releasing'?'Retry release':'Approve release')}
    {status==='deposit'&&!part?.started&&button('cancel',null,true)}
    {!['completed','cancelled','blocked','disputed','releasing'].includes(status)&&button('dispute','Report a problem',true)}
    {status==='disputed'&&o.history.filter(h=>h.kind==='dispute').at(-1)?.by===o.role&&button('resolve',null,true)}
  </div>
  <section className="mk-history"><h4>Private order thread</h4>
    {o.history.map((e,i)=><div key={i}><small>{when(e.at)} · {e.by===o.role?'You':e.by} · {buttons[e.kind]||e.kind}</small>
      {e.note&&<p>{e.note}</p>}<Link url={e.url}>Open shared link</Link>
      {e.file&&<button type="button" className="mk-link" onClick={()=>run({action:'download',file:e.file,id:o.id})}>Download file</button>}</div>)}
    <div className="mk-actions">{button('message')}{!['blocked','cancelled'].includes(status)&&button('attach',null,true)}</div>
  </section>
  <small>Order {o.id}</small>
 </article>;
}


export function Marketplace({scope,image,review=false,offline}){
 const [tab,setTab]=useState(hash);
 const [info,setInfo]=useState(blank);
 const [form,setForm]=useState(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [ready,setReady]=useState(false);
 const [search,setSearch]=useState('');
 const [offset,setOffset]=useState(0);
 const [kind,setKind]=useState('');
 const [success,setSuccess]=useState('');
 const [amount,setAmount]=useState(2500);
 const [role,setRole]=useState('buyer');
 const nav=useRef(null);
 const seq=useRef(0);
 const category=tab==='portfolio'?'portfolio':tab==='final-year'?'project':'';
 const signed=info.signedIn;
 const url=path=>new URL(path,scope).href;
 const endpoint=url('api/market');
 const login=url('signin?next='+encodeURIComponent('/students'));
 const switchTab=t=>{
   setSearch('');setOffset(0);setKind('');setTab(t);
   if(location.hash!=='#'+t){try{history.pushState(null,'','#'+t)}catch{location.hash=t;}}
   requestAnimationFrame(()=>nav.current?.scrollIntoView({block:'start'}));
 };
 const send=async cmd=>{
   if(offline) return offline.send(role,cmd);
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(review?{'X-Review-Role':role}:{})},body:JSON.stringify(cmd),cache:'no-store'});
   const payload=await r.json();
   if(!r.ok||payload.error)throw Error(payload.error||'The request could not be completed.');
   return payload;
 };
 const refresh=async()=>{
   const n=++seq.current;
   try{
     const result=await send({action:'board',category,search,offset,kind});
     if(n===seq.current){setInfo({...blank,...result});setReady(true);setError('');}
   }catch(e){if(n===seq.current){setReady(true);setError(e.message);}}
 };
 useEffect(()=>{
   const onHash=()=>{setTab(hash());setOffset(0);setKind('');setSearch('')};
   window.addEventListener('hashchange',onHash);
   if(location.hash)requestAnimationFrame(()=>nav.current?.scrollIntoView());
   return ()=>window.removeEventListener('hashchange',onHash);
 },[]);
 useEffect(()=>{
   let timer=setTimeout(refresh,search?270:0);
   const wake=()=>{if(!form&&!busy&&!document.hidden)refresh()};
   const interval=setInterval(wake,30000);
   window.addEventListener('focus',wake);
   return ()=>{seq.current++;clearTimeout(timer);clearInterval(interval);window.removeEventListener('focus',wake)};
 },[tab,role,kind,offset,search,!!form,busy]);
 useEffect(()=>{if(!success)return;const timer=setTimeout(()=>setSuccess(''),4800);return ()=>clearTimeout(timer)},[success]);
 const open=(action,item)=>{
   if(!signed&&!review){location.assign(login);return;}
   setError('');setForm({action,item,offline:!!offline,who:role});
 };
 async function run(cmd,reason){
   if(reason)return setError(reason);
   if(busy)return;
   setBusy(true);setError('');
   try{
     const res=await send(cmd);
     if(res.checkout){
       const dest=new URL(res.checkout,service);
       if(dest.origin!==service||dest.pathname!=='/pay')throw Error('Invalid checkout location.');
       location.assign(dest.href);return;
     }
     if(cmd.action==='download'){
       const blob=new Blob([Uint8Array.from(atob(res.body),c=>c.charCodeAt(0))],{type:'application/octet-stream'});
       const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=res.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return;
     }
     setForm(null);
     const dest={order:'orders',publish:'mine',quote:'quotes',seller:'mine',release:'orders'}[cmd.action];
     if(dest)switchTab(dest);
     setSuccess(res.pending?'Payment confirmation pending. Refresh your payment status shortly.':({publish:'Post published.',quote:'Your quote is in the requester’s inbox.',order:'Order created. You can message the other student now.',checkout:'Review payment recorded. No money moved.',dispute:'Order paused.',release:'Release confirmed.',message:'Message saved.',attach:'File saved.'}[cmd.action]||'Changes saved.'));
     await refresh();
   }catch(e){setError(e.message);}
   finally{setBusy(false);}
 }
 const counts=info.quotes.filter(q=>!q.mine&&q.opened).length;
 const tabs=[['market','Buy & sell',ShoppingBag],['portfolio','Portfolios',FileUser],['final-year','B.Tech projects',GraduationCap],['mine','My posts',Layers],['quotes','Quotes'+(counts?' ('+counts+')':''),MessagesSquare],['orders','Orders ('+info.orders.length+')',ShoppingBag],['escrow','Payment Protect',ShieldCheck]];
 const card=(post,quote=false)=><article className="mk-card" key={post.id}>
   <div className="mk-row"><small>{quote?(post.mine?'Sent quote':'Received quote'):names[post.category]+' · '+(post.kind==='listing'?'For sale':'Brief')}</small>{!post.opened&&<small>Closed</small>}</div>
   <h3>{post.title}</h3>
   <p>{post.details||post.terms}</p>
   {post.tags&&<small>{post.tags}</small>}
   <Link url={post.sample}>View work sample</Link>
   <div className="mk-author">{post.author} · {post.days} days</div>
   <div className="mk-row"><b>{post.kind==='brief'?'Budget ':''}{money(post.price)}</b>
   {post.opened?post.mine
     ?<button className="mk-link" onClick={()=>open(quote?'withdraw':'close',post)}>{quote?'Withdraw':'Close post'}</button>
     :<button className="mk-btn" onClick={()=>open(post.kind==='brief'?'quote':'order',post)}>{quote?'Accept quote':post.kind==='brief'?'Send quote':'Place order'}</button>:null}</div>
   {post.opened&&!post.mine&&post.kind!=='brief'&&!post.ready&&<small>Payout setup pending</small>}
 </article>;
 const privateTab=['mine','quotes','orders'].includes(tab);
 const activeOrders=info.orders.filter(o=>!['completed','cancelled'].includes(o.status)).length;
 const current=Number(amount||0)*100;
 const toAccount=(who,destination)=>{setInfo(blank);setRole(who);setError('');setReady(false);setForm(null);setSuccess('');switchTab(destination||(who==='seller'?'market':'quotes'))};
 return <div className="mk">
   {offline&&<offline.Controls {...{role,info,tab,ready,busy,toAccount,switchTab,open}}/>}
   {review&&!offline&&<div className="review-bar"><div className="mk-row mk-wrap"><span><b>Private owner review</b> · Test accounts and simulated payments</span><div className="mk-actions">
    {['buyer','seller'].map(who=><button key={who} aria-pressed={role===who} className="mk-switch" onClick={()=>toAccount(who)}>{who==='buyer'?'Buyer':'Seller'}</button>)}</div></div></div>}
   <section className="mk-hero studio-hero" hidden={!!offline && tab!=='market'}><div className="mk-wrap studio-lead">
    <div><small className="studio-label">Koluvu Student Studio</small>
     <h1>Build a portfolio.<br/>Sell your student work.</h1>
     <p className="studio-intro">Find a maker, share a B.Tech project brief or sell your own work. Agree on the price and delivery before you pay.</p>
     <div className="mk-actions studio-actions">
       <button className="mk-btn" disabled={!ready} onClick={()=>open('listing',{category:category||'portfolio'})}>Sell your work</button>
       <button className="mk-btn alt" disabled={!ready} onClick={()=>open('brief',{category:category||'portfolio'})}>Request a quote</button>
       {!review&&<a href={url('students?demo=1')}>Original demo</a>}
     </div>
    </div>
    <img src={image('./images/market-studio.jpg')} alt="Sunlit student studio"/>
   </div></section>
   <div className="mk-wrap mk-body">
   <nav ref={nav} aria-label="Studio sections">{tabs.map(([id,name,Icon])=><button className={tab===id?'active':''} onClick={()=>switchTab(id)} key={id}><Icon size={17}/>{name}</button>)}</nav>
   <div className="mk-row mk-summary"><span>{offline?'Use sample data. All payments are simulated.':review?'Viewing as '+(role==='seller'?'seller':'buyer')+' · Switch roles above to review both sides.':!ready?'Loading Student Studio…':!signed?'Browse publicly. Sign in to sell, quote or order.':activeOrders+' active orders · '+counts+' incoming quotes'}</span>
    <div className="mk-actions">{!signed&&!review&&<a className="mk-link" href={login}>Sign in</a>}<button className="mk-link" onClick={refresh}><RefreshCw size={15}/> Refresh</button></div></div>
   {error&&!form&&<div className="mk-error" role="alert">{error}</div>}
   {ready&&info.mode==='off'&&!review&&<p className="mk-warn">Razorpay activation pending. You can arrange orders and exchange quotes. No payments are being collected.</p>}
   {ready&&info.mode==='test'&&<p className="mk-warn">Razorpay test mode. Use test payment details only.</p>}
   {privateTab&&!signed?<div className="mk-empty">{ready?<a href={login}>Sign in to see your workspace</a>:'Loading…'}</div>
   :tab==='orders'?<>
      <h2>Orders & deliveries</h2>
      {!info.orders.length&&<div className="mk-empty">Place an order or accept a quote to start a private order thread.</div>}
      {info.orders.map(o=><Order key={o.id} o={o} open={open} run={run} busy={busy} mode={info.mode}/>)}
    </>:tab==='mine'?<>
      <div className="mk-row"><h2>My posts</h2><button className="mk-btn alt" onClick={()=>open('seller')}>Seller profile</button></div>
      <p>{info.linked?'Payout account linked.':'Payout account pending. Open your seller profile for your reference.'}</p>
      {!info.mine.length&&<div className="mk-empty">Your listings and requests will appear here.</div>}
      <div className="mk-grid">{info.mine.map(p=>card(p))}</div>
    </>:tab==='quotes'?<>
      <h2>My quotes</h2>
      <p>Only the requester and the maker see a quote. Accepting one closes the brief.</p>
      {!info.quotes.length&&<div className="mk-empty">No quotes yet. Request a quote or respond to another student’s brief.</div>}
      <div className="mk-grid">{info.quotes.map(q=>card(q,true))}</div>
    </>:tab==='escrow'?<>
      <h2>Payment Protect</h2>
      <div className="mk-order">
       <h3>One price, three milestones</h3>
       <p>{review?'This review uses simulated payments. ':''}The buyer pays 30% to start, 40% after reviewing the preview and 30% after checking delivery. The seller’s transfers are held through Razorpay Route until the buyer approves release.</p>
       <label>Order price in ₹ <input type="number" min="199" max="100000" value={amount} onChange={e=>setAmount(Math.max(0,Math.min(100000,Math.round(Number(e.target.value)))))} /></label>
       <Price value={amount}/>
       <div className="mk-parts">{milestones.map((title,i)=><div key={title}><small>{[30,40,30][i]}% · {title}</small><b>{money(current*[.3,.4,.3][i])}</b></div>)}</div>
       <p>The 8% Studio commission is deducted from the seller’s price. The buyer pays the agreed total. A dispute pauses new payment steps and release in Studio. It does not reverse a payment or guarantee reimbursement.</p>
       <button type="button" className="mk-btn" onClick={()=>switchTab('orders')}>View my orders</button>
      </div>
    </>:<>
      <div className="mk-row"><h2>{category==='portfolio'?'Portfolio Studio':category==='project'?'B.Tech projects':'Student marketplace'}</h2>
       <div className="mk-actions">
        <button className="mk-link" onClick={()=>open('listing',{category:category||'portfolio'})}><Plus size={16}/> New listing</button>
        <button className="mk-link" onClick={()=>open('brief',{category:category||'portfolio'})}><Plus size={16}/> New brief</button>
       </div>
      </div>
      <div className="mk-filter"><input aria-label="Search marketplace" value={search} onChange={e=>{setSearch(e.target.value);setOffset(0)}} placeholder="Search topics, skills or makers"/>
       <select aria-label="Filter marketplace" value={kind} onChange={e=>{setKind(e.target.value);setOffset(0)}}><option value="">Listings and briefs</option><option value="listing">For sale</option><option value="brief">Looking for quotes</option></select></div>
      <div className="mk-grid">{info.posts.map(p=>card(p))}</div>
      {ready&&!info.posts.length&&<div className="mk-empty"><h3>{search||kind?'No matching posts':'No open posts yet'}</h3><p>Offer your work or share what you need so other students can quote.</p>
       <button type="button" className="mk-btn" onClick={()=>open('listing',{category:category||'portfolio'})}>Create a listing</button></div>}
      <div className="mk-actions">{offset>0&&<button className="mk-link" onClick={()=>setOffset(offset-24)}>Previous</button>}{info.more&&<button className="mk-link" onClick={()=>setOffset(offset+24)}>Next page</button>}</div>
      {category==='project'&&<><h2>Final-year project ideas</h2><p>Use an idea as a starting point for mentorship. Your team is responsible for original work.</p>
       <div className="mk-grid">{tracks.map(t=><article className="mk-card" key={t.id}><small>{t.domain} · {t.durationWeeks}</small><h3>{t.title}</h3><p>{t.novelty}</p><button className="mk-btn alt" onClick={()=>open('brief',{title:t.title,category:'project',details:t.novelty,tags:t.stack.join(', ')})}>Request a quote for this idea</button></article>)}</div></>}
    </>}
   </div>
   {form&&<Form form={form} data={info} busy={busy} save={run} close={()=>{if(!busy){setForm(null);setError('')}}} error={error}/>}
   <div className="notice" role="status">{success}</div>
 </div>
}
