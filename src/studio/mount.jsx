import React, {useState, useEffect, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {StudentStudio} from './StudentStudio.jsx';
import {Catalog} from './Catalog.jsx';
import {INITIAL_MARKET_LISTINGS} from './listings.js';
import {INITIAL_VERIFIED_MAKERS, INITIAL_FINAL_YEAR_TRACKS, INITIAL_TEAM_REQUESTS, INITIAL_ESCROW_ORDERS, INITIAL_PORTFOLIO_BRIEFS} from '../lib/seedData.js';
import styles from 'studio:css';
import {Marketplace} from './Marketplace.jsx';

const sharedEnabled = false;
const starter = {
  marketListings: INITIAL_MARKET_LISTINGS,
  marketOrders: [],
  portfolioBriefs: INITIAL_PORTFOLIO_BRIEFS,
  teamRequests: INITIAL_TEAM_REQUESTS,
  escrowOrders: INITIAL_ESCROW_ORDERS,
};
const scope = new URL('../../', import.meta.url);
const image = path => {
  if (/^data:image\/(jpeg|png|webp|gif);base64,/i.test(path)) return path;
  if (!/^\.\/images\/[\w-]+\.jpg$/.test(path)) return undefined;
  return new URL(path, import.meta.url).href;
};

// The original demos were browser-local. Never merge device records into shared accounts.
const database = new Promise((resolve, reject) => {
  const req = indexedDB.open('koluvu-review:' + scope.pathname,1);
  req.onupgradeneeded = () => req.result.createObjectStore('studio');
  req.onsuccess = () => resolve(req.result);
  req.onerror = reject;
});
async function records(value) {
  const db = await database;
  return new Promise((resolve,reject)=>{
    const tx = db.transaction('studio', value ? 'readwrite' : 'readonly');
    const store=tx.objectStore('studio');
    const operation = value ? store.put(value,'work') : store.get('work');
    tx.oncomplete = () => resolve(operation.result);
    tx.onabort = tx.onerror = reject;
  });
}
function classic() {
  try {
    const data = {};
    for(const version of [2,3]) {
      const source = JSON.parse(localStorage.getItem('koluvu_review_web_state_v'+version) || '{}');
      for(const key of Object.keys(starter)) {
        if (Array.isArray(source?.[key])) data[key] = source[key].filter(record=>record?.id);
      }
    }
    return data;
  } catch { return {}; }
}
function Studio({saved,storageError}) {
  const [data, setData] = useState(saved || starter);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(storageError);
  const [epoch, reset] = useState(0);
  const [legacy] = useState(()=>Object.keys(classic()).length>0);
  const timer = useRef();
  function showToast(message) {
    setNotice(message);
    clearTimeout(timer.current);
    timer.current=setTimeout(()=>setNotice(''),3700);
  }
  const workspace = {candidate:{}, verifiedMakers:INITIAL_VERIFIED_MAKERS, finalYearTracks:INITIAL_FINAL_YEAR_TRACKS, showToast, ...data};
  for (const key of Object.keys(starter)) {
    workspace['set'+key[0].toUpperCase()+key.slice(1)] = change=>setData(current=>({
      ...current, [key]:typeof change==='function'?change(current[key]):change
    }));
  }
  useEffect(()=>{
    if (data === saved || (!saved && data === starter && !epoch)) return;
    records(data).then(()=>setError(false)).catch(()=>setError(true));
  },[data,epoch]);
  function restore() {
    const old = classic();
    const merged = {};
    for (const [key,arr] of Object.entries(data)) {
      const ids = new Set(arr.map(x=>x.id));
      const fresh = (old[key]||[]).filter(x=>!ids.has(x.id));
      // Replace untouched demo seeds with their previous versions, including accepted quotes.
      merged[key] = [...fresh,...arr.map(x=>{
        const original = starter[key].find(seed=>seed.id===x.id);
        if (!original || JSON.stringify(original)!==JSON.stringify(x)) return x;
        return old[key]?.find(y=>y.id===x.id) || x;
      })];
    }
    setData(merged);
    showToast('Copied available Classic Studio records. The originals are unchanged.');
  }
  return <>
    {error && <div role="alert" className="bg-crimson-tint text-crimson px-5 py-3 text-sm">Browser storage is unavailable. Changes may be lost on reload.</div>}
    <StudentStudio key={epoch} workspace={workspace} Catalog={Catalog} image={image}
      controls={scope.pathname==='/koluvu-review/' && (
        <a className="studio-guide" href={new URL('assets/Student-Studio-Review.html',scope).href}>
          Try the guided buyer and seller demo <span aria-hidden="true">↗</span>
        </a>
      )}
    />
    <div className="bg-canvas border-t border-line">
      <div className="studio-content py-6 flex flex-wrap gap-4 items-center justify-between text-sm text-ink-secondary">
        <p>Studio drafts and images stay in this browser and are visible to anyone using it.</p>
        <div className="flex gap-5 flex-wrap">
          {legacy && <button type="button" className="underline" onClick={restore}>Copy my Classic Studio work</button>}
          <button className="underline" type="button" onClick={()=>{
            if (!confirm('Clear the Studio work saved in this browser? This leaves your Classic site and account unchanged.')) return;
            setData(starter); reset(n=>n+1); showToast('Restored the sample Studio.');
          }}>Reset Studio demo</button>
        </div>
      </div>
    </div>
    <div role="status" aria-live="polite" className="notice">{notice}</div>
  </>;
}
async function start(){
  const main = document.querySelector('#main');
  const host=document.createElement('div');
  host.id='student-studio';
  const shadow=host.attachShadow({mode:'open'});
  const css=document.createElement('style');
  css.textContent=styles;
  const root=document.createElement('div');
  shadow.append(css,root);
  if (sharedEnabled && scope.pathname==='/koluvu-review/' && !scope.pathname.endsWith('/device/') && !new URLSearchParams(location.search).has('demo')
      && !main.querySelector('#list .form-success,#list [aria-invalid=true]') && location.hash!=='#list') {
    main.replaceChildren(host);
    document.title='Student Studio · Koluvu';
    createRoot(root).render(<Marketplace scope={scope} image={image}/>);
    return;
  }
  let saved,storageError=false;
  try {saved=await records();} catch {storageError=true;}
  const nodes = main.querySelectorAll('.page-hero,#escrow');
  const listing = main.querySelector('#list');
  const setCopy=(selector,copy)=>{const el=main.querySelector(selector); if(el) el.textContent=copy;};
  setCopy('#list .sec-title','Submit a listing for review');
  setCopy('#list .sec-lede','Send the details to this installation. To see a listing instantly on this device, use Sell your work in Buy & Sell.');
  setCopy('#list .form-success p','Your listing was saved. No email was sent.');
  setCopy('#how .sec-title','How listings work');
  setCopy('#how li:nth-child(2) h3','Compare the scope');
  setCopy('#how li:nth-child(2) p','Review the price, delivery time and included files. A demo booking stays on this browser.');
  setCopy('#how li:nth-child(3) h3','Try Payment Protect');
  setCopy('#how li:nth-child(3) p','Test a deposit, a staging review and a final handover. The demo shows an example fee of 5%.');
  if (!listing) return;
  main.prepend(host);
  createRoot(root).render(<Studio saved={saved} storageError={storageError}/>);
  for(const node of nodes) node.remove();
  document.title='Student Studio · Koluvu';
  if (listing.querySelector('.form-success,[aria-invalid=true]') || ['#list','#how'].includes(location.hash)) {
    requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector(location.hash==='#how'?'#how':'#list').scrollIntoView()));
  }
}
start();
