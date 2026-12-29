import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {RotateCcw,ClipboardCheck,Download,BookOpen,ArrowLeft} from 'lucide-react';
import {Modal} from '../components/Modal.jsx';
import {Marketplace} from './Marketplace.jsx';
import {openWorkspace,starterID,offerID} from './owner-db.js';

const money=p=>p.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const board=document.getElementById('review').attachShadow({mode:'open'});
const root=document.createElement('div');
const styles=document.createElement('style');
styles.textContent=OWNER_STYLES;
board.append(styles,root);
const view=createRoot(root);
let store;
const assessment=[
  'Student listings, briefs and quotes',
  'Project originality and seller eligibility',
  '8% seller commission, no buyer surcharge',
  '30% deposit, 40% preview, 30% handover',
  'Support, disputes and refund handling'
];
const options=['Pending','Accept proposal','Request changes'];
const notesKey='koluvu.review.owner.notes.v1';
function previousNotes(){
 try{return JSON.parse(localStorage.getItem(notesKey))||{};}catch{return {};}
}
function Feedback({notes,onEdit,onClose}){
 const [downloaded,setDownloaded]=useState(false);
 function change(k,v){onEdit({...notes,[k]:v});setDownloaded(false);}
 function download(){
   const lines=['Koluvu Student Studio','Owner feedback on the private demonstration',new Date().toLocaleDateString('en-IN'),'',
    ...assessment.map((s,i)=>s+' — '+(notes[i]||'Pending')),'','Feedback',notes.comment||'No additional feedback.','',
    'For discussion only. This file does not authorize publication, fund collection or seller payouts.'];
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
   a.download='Studio-owner-feedback.txt';a.click();setDownloaded(true);setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 return <Modal open wide onClose={onClose} title="Owner feedback" description="Review the proposal and download a copy of your comments. Nothing is sent automatically.">
  <div className="owner-feedback">
   <div className="owner-example"><h3>Proposed split on a ₹2,500 sale</h3>
    <div className="mk-split"><div>Seller receives<b>₹2,300</b></div><div>Studio fee · 8%<b>₹200</b></div><div>Estimated site earnings<b>{money(200-1.18*(50+2300*.0025))}</b></div></div>
    <p>Estimate uses 2% for the gateway, 0.25% for the seller transfer and 18% GST on those fees. Actual rates may vary. Other costs and taxes are excluded.</p>
   </div>
   {assessment.map((s,i)=><label key={s}>{s}<select value={notes[i]||'Pending'} onChange={e=>change(i,e.target.value)}>{options.map(x=><option key={x}>{x}</option>)}</select></label>)}
   <label>Comments<textarea rows={3} maxLength={3000} value={notes.comment||''} onChange={e=>change('comment',e.target.value)} placeholder="What needs to change before students can use this?"/></label>
   <p>These comments stay in this browser. Download the file to keep or share your feedback. Your selections do not publish the marketplace or activate payments.</p>
   <div className="mk-actions"><button className="mk-btn" onClick={download}><Download size={16}/> Save feedback file</button><button className="mk-btn alt" onClick={onClose}>Close</button></div>
   {downloaded&&<p role="status">Your feedback file is ready in Downloads.</p>}
  </div>
 </Modal>;
}
function Portfolio({close,delivery}){
 return <Modal open wide title={delivery?'Final handover':'Working preview'} description="Sample portfolio supplied with the offline review." onClose={close}>
 <div className="owner-sample"><div className="sample-intro"><small>ASHA RAO · DATA ANALYST</small><h3>I turn business questions into clear reports.</h3><p>SQL · Python · Power BI</p></div>
   {[['Retail demand','Compared weekly demand across stores and flagged stock shortages.'],['Customer retention','Built a cohort report to identify where new users drop off.'],['Dispatch times','Charted delivery times across regions to compare fulfilment delays.']].map(([title,copy])=><div className="sample-project" key={title}><strong>{title}</strong><p>{copy}</p></div>)}
   {delivery&&<><h4>Handover checklist</h4><p>The sample includes a mobile layout, three project summaries and a handover note. In a real order, verify the source files and permissions before approving release.</p></>}
   <button className="mk-btn" onClick={close}>Back to order</button>
 </div></Modal>;
}
function Tools({role,info,ready,busy,tab,switchTab,toAccount,open}){
 const [menu,setMenu]=useState('');
 const [notes,setNotes]=useState(previousNotes);
 const [resetError,setResetError]=useState('');
 const close=()=>setMenu('');
 const mine=info.orders.find(o=>o.post===starterID);
 const offer=info.quotes.find(q=>q.id===offerID&&q.opened);
 const status=mine?.status;
 const stages=['deposit','building','review','delivery','handover','approval','completed'];
 const flows={
   deposit:['buyer','Pay the sample deposit','The first ₹750 starts work on the portfolio.','checkout','Simulate ₹750'],
   building:['seller','Share a working preview','Dev sends the first version to Asha for review.','preview','Share preview'],
   review:['buyer','Review the work','Check the portfolio, then request changes or simulate the second payment.','checkout','Simulate ₹1,000'],
   delivery:['seller','Hand over the final work','Dev shares the finished portfolio with Asha.','delivery','Send delivery'],
   handover:['buyer','Check the final files','Asha can review the delivery before the last ₹750.','checkout','Simulate ₹750'],
   approval:['buyer','Confirm the handover','Approve the simulated release of ₹2,300 to Dev.','release','Review release'],
   completed:['buyer','Sample order completed','Dev receives ₹2,300 in the simulation. Studio’s proposed fee is ₹200.','feedback','Review proposal'],
   disputed:[mine?.history?.filter(h=>h.kind==='dispute')?.at(-1)?.by||'buyer','The order is paused','Keep the dispute open or withdraw it after the issue is resolved.','resolve','Review dispute']
 };
 const [who,title,copy,action,button]=flows[status]||(!mine&&offer?
  ['buyer','Try a portfolio order','Asha has received a ₹2,500 quote from Dev. Review the work and price to begin.','order','Review quote']:
  ['buyer','Explore the marketplace','Create another order, try a project brief or reset to repeat the guided example.','reset','Reset example']);
 const guidance=()=>{
   if(action==='feedback'||action==='reset')return setMenu(action);
   if(who!==role){toAccount(who,mine?'orders':'quotes');return;}
   if(!mine&&tab!=='quotes'){switchTab('quotes');return;}
   if(mine&&tab!=='orders')switchTab('orders');
   open(action,mine||offer);
 };
 useEffect(()=>{
   const handler=e=>{
     const a=e.target.closest('a[href]');
     if(!a)return;
     e.preventDefault();
     const sample=/^https:\/\/studio\.example\/(preview|delivery)$/.exec(a.href);
     setMenu(sample?sample[1]:'offline');
   };
   board.addEventListener('click',handler);
   return ()=>board.removeEventListener('click',handler);
 },[]);
 function edit(value){
   setNotes(value);
   try{localStorage.setItem(notesKey,JSON.stringify(value));}catch{}
 }
 function choose(next){
   if(next!==role)toAccount(next,tab==='orders'?'orders':next==='buyer'?'quotes':'market');
 }
 const waiting=busy||!ready||!info.signedIn;
 return <>
   <header className="owner-head">
     <div className="mk-wrap owner-top">
      <div className="owner-identity">
       {/^https?:$/.test(location.protocol) && location.pathname.endsWith('/koluvu-review/assets/Student-Studio-Review.html') &&
         <button type="button" className="owner-back" aria-label="Back to Student Studio" title="Back to Student Studio" onClick={()=>location.assign('../students/')}><ArrowLeft size={20}/></button>}
       <button onClick={()=>{switchTab('market');requestAnimationFrame(()=>window.scrollTo(0,0));}} aria-label="Studio home" className="owner-logo">koluvu<span>.</span></button><span>Owner preview</span></div>
      <div className="owner-roles" aria-label="Sample accounts">{['buyer','seller'].map(w=><button key={w} disabled={waiting} onClick={()=>choose(w)} aria-pressed={role===w}>{w==='buyer'?'Buyer':'Seller'}<span>{w==='buyer'?' · Asha':' · Dev'}</span></button>)}</div>
      <div className="owner-util">
       <button aria-label="Guide" onClick={()=>setMenu('guide')}><BookOpen size={17}/><span>Guide</span></button>
       <button onClick={()=>setMenu('feedback')}><ClipboardCheck size={17}/>Feedback</button>
       <button disabled={busy} aria-label="Reset demo" title="Reset demo" onClick={()=>setMenu('reset')}><RotateCcw size={17}/></button>
      </div>
     </div>
   </header>
   <div className="owner-banner"><div className="mk-wrap owner-help">
     <div><small>SIMULATED PAYMENTS · {status==='completed'?'FINISHED':status==='disputed'?'DISPUTED':'STEP '+Math.max(1,stages.indexOf(status)+2)+' OF 7'}</small><strong>{title}</strong><p>{copy}</p></div>
     <div className="mk-actions">
      {['review','handover'].includes(status)&&<button className="mk-link" onClick={()=>setMenu(status==='review'?'preview':'delivery')}>Inspect {status==='review'?'preview':'delivery'}</button>}
      <button className="mk-btn" disabled={waiting} onClick={guidance}>{waiting?'Loading…':who!==role&&!['reset','feedback'].includes(action)?'Switch to '+who:!mine&&offer&&tab!=='quotes'?'View sample quote':button}</button>
     </div>
   </div></div>
   {menu==='feedback'&&<Feedback notes={notes} onEdit={edit} onClose={close}/>}
   {['preview','delivery'].includes(menu)&&<Portfolio close={close} delivery={menu==='delivery'}/>}
   {menu==='guide'&&<Modal open title="How to review Student Studio" onClose={close}><div className="owner-text">
     <p>This copy runs offline. Both sample accounts belong to you. The shared order history is stored in this browser.</p>
     <ol><li>As Asha, review Dev’s quote, accept it and simulate the deposit.</li><li>Switch to Dev and share the sample preview. Return to Asha to check it and approve the second milestone or ask for revisions.</li><li>As Dev, send delivery. As Asha, inspect the final work and confirm the last payment and release.</li><li>Try a B.Tech project order or a dispute. Open Feedback to record comments and download them.</li></ol>
     <p>Use sample files only. The offline copy cannot send messages outside the demo, collect payments or publish changes. Reset clears sample activity on this device.</p>
     <button className="mk-btn" onClick={close}>Explore Studio</button></div></Modal>}
   {menu==='offline'&&<Modal open title="External link disabled" onClose={close}><p>This offline demonstration keeps external websites closed.</p><button className="mk-btn" onClick={close}>Back to review</button></Modal>}
   {menu==='reset'&&<Modal open title="Reset the sample marketplace?" onClose={close}><div className="owner-text"><p>This clears the demo’s posts, orders, files and messages in this browser. Your feedback stays available unless you choose to clear it.</p>
     <form onSubmit={async e=>{e.preventDefault();try{if(e.currentTarget.elements.clearNotes.checked){try{localStorage.removeItem(notesKey)}catch{}}await store.reset()}catch{setResetError('Could not reset this session. Close and reopen the file.')}}}>
     <label className="owner-clear"><input type="checkbox" name="clearNotes"/> Also clear feedback</label>
     <div className="mk-actions"><button type="submit" className="mk-btn">Reset example</button><button type="button" className="mk-btn alt" onClick={close}>Cancel</button></div>
     {resetError&&<p role="alert">{resetError}</p>}</form></div></Modal>}
 </>;
}
async function boot(){
 let ephemeral=false;
 function warn(){
   ephemeral=true;
   document.getElementById('start').textContent='Temporary session. This browser cannot save the review after closing. Download your feedback before leaving.';
 }
 store=await openWorkspace(warn);
 if(!ephemeral)document.getElementById('start').hidden=true;
 view.render(<Marketplace review offline={{send:store.send,Controls:Tools}} image={()=>OWNER_PHOTO} scope={new URL('https://studio.example/')}/>);
}
boot().catch(e=>{
 document.getElementById('start').hidden=false;
 document.getElementById('start').textContent='The offline review could not open. Save the HTML file and open it directly in a current Chrome or Edge window.';
 console.error(e.message);
});
