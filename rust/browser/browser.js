(() => {
  const root = new URL('../', document.currentScript.src);
  const send = window.fetch.bind(window);
  const extract = new URL('api/extract',root).href;
  const child = path => new URL(path, root).href;
  document.addEventListener('DOMContentLoaded', () => {
    const panel = document.querySelector('.kv-copy');
    if (!panel) return;
    const area = document.getElementById('device-work');
    panel.addEventListener('toggle', async () => {
      if (!panel.open || area.childElementCount) return;
      const old = await send(child('api/device-work')).then(r=>r.json()).catch(()=>null);
      const intro=document.createElement('p');
      area.append(intro);
      if(!old) {
        intro.textContent='Sign into your earlier workspace here, then return to this page to choose what to copy. ';
        const link=document.createElement('a');
        link.href=child('device/signin');
        link.className='text-link';
        link.textContent='Open previous workspace';
        intro.append(link);
        return;
      }
      intro.textContent='Select skills and work examples from '+old.name+' to add to your signed-in account. Your current sharing settings apply to anything you copy.';
      const form=document.createElement('form');
      for(const name of ['skills','lines']) {
        for(const entry of old[name]) {
          const label=document.createElement('label');
          const box=document.createElement('input');
          box.type='checkbox';
          box.name=name;
          box.value=entry;
          label.append(box,document.createTextNode(entry));
          form.append(label);
        }
      }
      if (!form.childElementCount) {
        intro.textContent='This local profile has no saved skills or examples yet.';
        return;
      }
      const go=document.createElement('button');
      go.textContent='Copy selected items';
      go.className='btn btn-ink';
      const status=document.createElement('p');
      status.setAttribute('role','status');
      form.append(go,status);
      area.append(form);
      form.onsubmit=async event=>{
        event.preventDefault();
        const choices=new FormData(form);
        const skills=choices.getAll('skills'), lines=choices.getAll('lines');
        if(!(skills.length+lines.length) || skills.length>30 || lines.length>40) {
          status.textContent='Select at least one item, up to 30 skills and 40 work examples at a time.';
          return;
        }
        go.disabled=true;
        try {
          const response=await send(child('api/twinny/learn'),{
            method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({action:'import',skills,lines})
          });
          if(!response.ok) throw Error((await response.json()).error || 'Check your selection and try again.');
          location.replace(child('dashboard/twinny?notice=saved#memory'));
        } catch(error) {status.textContent=error.message;go.disabled=false;}
      };
    });
  });
  // A few workspace controls build links from route paths returned by Rust.
  // Include the Pages project path when following those links.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.origin !== root.origin || link.pathname.startsWith(root.pathname)) return;
    if (/^\/(?:jobs|dashboard|twinny|live)(?:\/|$)/.test(link.pathname))
      link.href = child(link.pathname.slice(1)+link.search+link.hash);
  },true);

  async function readPdf(file) {
    if (file.size > 5000000) throw Error('Choose a file smaller than 5 MB.');
    const pdf = await import(child('assets/pdf/pdf.mjs'));
    pdf.GlobalWorkerOptions.workerSrc = child('assets/pdf/pdf.worker.mjs');
    const loader = pdf.getDocument({data: await file.arrayBuffer(), isEvalSupported:false,
      useWasm:false, disableFontFace:true, stopAtErrors:false});
    try {
      const doc = await loader.promise;
      let text = '';
      for(let i=1; i<=Math.min(doc.numPages,60) && text.length<30000; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('') + '\n';
        page.cleanup();
      }
      return text.slice(0,30000);
    } finally { await loader.destroy(); }
  }

  window.fetch = async (url, options) => {
    const file = options?.body instanceof FormData && options.body.get('file');
    if (file && /\.pdf$/i.test(file.name) && new URL(url,location.href).href === extract) {
      try {
        const data = new FormData();
        data.set('file',new File([await readPdf(file)], 'resume.txt', {type:'text/plain'}));
        return send(url,{...options,body:data});
      } catch {
        return Response.json({error:'Use a readable PDF under 5 MB, or paste the résumé text.'},{status:400});
      }
    }
    return send(url,options);
  };

  const tick = () => {
    if (!document.hidden && location.href.startsWith(child('dashboard')))
      send(child('api/applications'),{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({action:'refresh-browser'})}).catch(() => {});
  };
  setTimeout(tick, 5000);
  setInterval(tick, 900000);
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();
