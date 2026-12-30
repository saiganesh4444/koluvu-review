const base = new URL(device && sharedEnabled ? "device/" : "./",self.registration.scope);
const prefix = base.pathname.slice(0, -1);
let runtime, serial = Promise.resolve();
if (!device || !sharedEnabled) {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
}
async function init() {
  const call = await instantiateSite(new URL(BINARY,self.registration.scope), base.href.slice(0, -1));
  const boards = call(0, device ? await record('workspace') : undefined);
  return {call,boards};
}

const projectLink = '<a href="https://github.com/saiganesh4444/koluvu-review">GitHub repository</a>';
const browserPages = {
  '/privacy': ['Privacy in the browser workspace', 'Profiles, résumé text, saved jobs and Scout decisions are stored on this device. Anyone with access to this browser profile can inspect its storage. Clearing site data removes the workspace. The site fetches public listings and any portfolio URL you choose directly from their hosts.'],
  '/terms': ['Using the browser workspace', 'This independent project lets you practise job matching and recruiting with sample information. Check the employer’s original listing for current requirements and apply directly with the employer. Profiles and introductions are visible only within this browser.'],
  '/about': ['About this project', 'Twinny helps you describe your work, review matches and practise interviews. Scout lets you prepare a role brief, screen opted-in profiles and review introductions. The Rust application runs on your device through WebAssembly.'],
};
function formatPage(html,path,hasDeviceData,signedIn) {
  // Shared profiles can include absolute links generated for the original Pages mount.
  html=html.replaceAll('https://saiganesh4444.github.io/koluvu-web/',location.origin+prefix+'/');
  if(!device && path==='/dashboard/twinny' && hasDeviceData && signedIn) {
    html=html.replace('<div class="tw-consent">', '<details class="kv-copy"><summary>Copy work from this device</summary><div id="device-work"></div></details><div class="tw-consent">');
  }
  if (!device) {
    browserPages['/privacy']=['Your data and privacy','Your shared profile, résumé entries, application drafts and Scout decisions are stored in a shared database. Use a unique password. Your session stays on this device for up to seven days. Sign out on shared computers. Enabling Scout permits screening against job briefs. You control discovery and introductions. Publishing a named profile separately makes it available to anyone with its link. Clearing site storage signs you out and removes any earlier device-only data. Use Settings to delete a shared account.'];
    browserPages['/terms']=['Using Koluvu','This independent project supports job research and recruitment. Please provide accurate information and verify employers and job listings independently. Confirm applications with the employer. This site does not submit applications or charge a fee.'];
    browserPages['/about']=['About this project','Sign in from your phone or computer to use the same Twinny profile, messages and saved work. Scout screens candidates who opt in. Candidates approve each introduction before identifying evidence is shared.'];
  }
  if (Object.hasOwn(browserPages,path)) {
    const [title, copy] = browserPages[path];
    html = html.replace(/(<main[^>]*>)[\s\S]*?(<\/main>)/, '$1<section class="page-hero"><div class="wrap legal-wrap"><h1 class="page-title">'+title+'</h1><p class="page-lede">'+copy+'</p><p>'+projectLink+'</p></div></section>$2');
  }
  if (path==='/contact') {
    html = html.replace(/<div class="contact-card contact-card-office">[\s\S]*?<\/div>/, '<div class="contact-card"><strong>Project feedback</strong><p>'+projectLink+'</p></div>')
      .replace('A real person reads every message. We reply within one working day, Monday to Friday, IST.', 'This form saves a project note. Use the GitHub repository to contact the maintainer.')
      .replace('Thank you. We reply within one working day, Monday to Friday, IST. Check your spam folder if you do not hear from us.', 'Your project note has been saved.');
  }
  const switcher = !sharedEnabled ? '<a href="/assets/Student-Studio-Review.html">Studio review</a>' : device ? '<a data-shared-home href="/">Shared site</a>' :
    hasDeviceData ? '<a href="/device/">Previous local workspace</a>' : '';
  const mode=device ? 'Device workspace' : signedIn ? 'Shared workspace' : '';
  const notice = '<aside class="kv-browser">' + (mode ? '<span>'+mode+'</span>' : '') + '<nav aria-label="Workspaces">' +
    '<a href="/dashboard/twinny">Twinny</a><a href="/dashboard/scout">Scout</a>' +
    switcher+'</nav></aside>';
  const privacy = !device ? '<p class="kv-privacy">Use the same account on every device. '+(hasDeviceData?'Your previous profiles are available in the local workspace. You can copy your own skills and work examples after signing in.':'')+'</p>' : '<p class="kv-privacy">This workspace stays on this device. Use a unique password and sample details. ' +
    'People who use this browser can access its local data. To try Scout, switch between two profiles here. ' +
    'No invitations, emails or applications are sent outside this browser.</p>';
  return html
    .replace(/(<button\b[^>]*?\sdata-tour)\b/g, '$1 disabled')
    .replace('</head>', '<link rel="stylesheet" href="/assets/browser.css"><script src="/assets/browser.js"></script><script>document.addEventListener("DOMContentLoaded", () => { for (const button of document.querySelectorAll("button[data-tour]")) button.disabled = false; });</script></head>')
    .replace('</header>', '</header>' + notice)
    .replace(/(<div class="auth-main">)/, '$1' + privacy)
    .replace(/(<main id="main"[^>]*>)/, (match) => html.includes('class="legal-') ? match + privacy : match)
    .replaceAll('Server-rendered in Rust. No browser framework.', 'Rust · WebAssembly · Local review')
    .replaceAll('While the local server runs, Twinny checks employer boards every 15 minutes.', 'While your workspace is open, Twinny checks employer boards every 10 minutes.')
    .replaceAll('on this server', device?'in this browser':'on Koluvu')
    .replaceAll('on this installation', device?'in this browser':'on Koluvu')
    .replaceAll('in this installation', device?'in this browser':'on Koluvu')
    .replaceAll('Made in Bengaluru by Craftful Technologies LLP.', 'Independent review project.')
    .replaceAll('to anyone with the link',device?'to profiles in this browser':'to anyone with the link')
    .replaceAll('Employers can find it, and the page is kept out of search engines.', device?'Other profiles in this browser can open it.':'Anyone with the link can open it.')
    .replaceAll('© 2026 Craftful Technologies LLP · Bengaluru, India', 'Independent review project')
    .replace(/<a [^>]*href="mailto:[^"]*@koluvu\.ai"[^>]*>[^<]+<\/a>/gi,'<a href="https://github.com/saiganesh4444/koluvu-review">Project on GitHub</a>')
    .replace(/(\b(?:href|src|action|formaction|poster|data-full|xlink:href)=["'])(?:\/|&#x2f;)(?!(?:\/|&#x2f;))/gi, '$1'+prefix+'/')
    .replace('data-shared-home href="'+prefix+'/"','href="'+new URL(self.registration.scope).pathname+'"')
    .replace(/(url\(["']?)\/assets\//g, '$1'+prefix+'/assets/');
}

async function handle(req, path) {
  const write = req.method === 'POST';
  if (!write && req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, {status:405});
  if (write && (req.headers.get('origin') !== base.origin && req.referrer?.startsWith(base.href) !== true))
    return new Response('Open the form from Koluvu.', {status:403});
  if (!device && path==='/api/market') {
    if (!write || !req.headers.get('content-type')?.startsWith('application/json'))
      return Response.json({error:'Invalid request.'},{status:400});
    const key=await record('shared-key');
    const headers={'Content-Type':'application/json'};
    if (key) headers['X-Koluvu-Key']=key;
    try {
      const reply=await fetch('https://studio.example.invalid/market',{
        method:'POST',headers,body:await req.text(),cache:'no-store',credentials:'omit',redirect:'error',
        referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)
      });
      if (reply.status===401&&key) await record('shared-key','');
      if (!reply.headers.get('content-type')?.includes('application/json')) throw Error();
      return new Response(reply.body,{status:reply.status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store'}});
    } catch {
      return Response.json({error:'Student Studio is temporarily unavailable. Refresh before retrying.'},{status:503});
    }
  }
  const {call,boards} = await (runtime ||= init());
  const url = new URL(req.url);
  const type = req.headers.get('content-type') || '';
  const body = write ? new Uint8Array(await req.arrayBuffer()) : new Uint8Array();
  if (body.byteLength > 8500000) return new Response('File too large', {status:413});
  let data;
  if (write && type.startsWith('application/json')) {
    try { data = JSON.parse(new TextDecoder().decode(body)); } catch { /* Axum checks malformed requests. */ }
  }
  let head,output;
  const key=device?'':await record('shared-key');
  if (!device && !write && path==='/api/device-work') {
    if (!key) return new Response(null,{status:401});
    const snapshot=await record('workspace');
    if(!snapshot) return Response.json(null);
    const [old,token]=JSON.parse(decode.decode(snapshot));
    const session=old.sessions[token];
    const owner=session && session[1]>Date.now()/1000 ? old.users[session[0]] : null;
    return Response.json(owner ? {
      name:owner.name, skills:owner.tw.skills, lines:owner.twin.facts.map(f=>f.text)
    } : null,{headers:{'Cache-Control':'private, no-store'}});
  }
  if (!device) {
    ({head,output}=await sharedRequest(call,boards,{method:req.method,path:path+url.search,content_type:type},body,data,key));
  } else {
    if (path === '/api/twinny/inspect' && data?.action === 'url')
      await portfolio(call, data.url, data.context === 'site');
    if (path === '/api/applications' && ['scan','refresh-browser'].includes(data?.action)) {
      const prefs = call(8);
      const force = data.action === 'scan';
      if (!force && !prefs?.refresh && !prefs?.scan) return Response.json({ok:true});
      if (prefs?.jobs && (force || prefs.scan)) await loadJobs(call, boards);
      if (prefs?.url && (force || prefs.refresh)) await portfolio(call, prefs.url, true);
    } else if (path.startsWith('/api/live') || (path === '/api/applications' && data?.action === 'prepare') ||
        path === '/api/practice' || (path === '/api/match-resume' && !data?.job_description)) {
      await loadJobs(call, boards);
      if (path.startsWith('/api/live/sr-')) {
        const [, , , board, id] = path.split('/');
        if (board && id) await hydrateSrJob(call, board, id);
      } else if (data?.board?.startsWith?.('sr-') && data?.job) {
        await hydrateSrJob(call, data.board, data.job);
      }
    }
    call(1,body);
    head = call(2, {method:req.method,path:path+url.search,content_type:type});
    output = call(3,undefined,true);
    if (write) {
      if (head.status < 500) await record('workspace', call(4,undefined,true));
      else {runtime = null;loadedUntil = 0;}
    }
  }
  if (head.location) {
    if (!head.location.startsWith('/') || head.location.startsWith('//'))
      throw new Error('Unexpected external redirect');
    const target = new URL(base.origin + prefix + head.location);
    if (!target.href.startsWith(base.href)) throw new Error('Invalid redirect');
    return Response.redirect(target,head.status);
  }
  const headers = new Headers({'Content-Type': head.type || 'application/octet-stream',
    'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'same-origin','X-Frame-Options':'DENY'});
  if (head.disposition) headers.set('Content-Disposition',head.disposition);
  if (head.type.startsWith('text/html')) {
    output = formatPage(new TextDecoder().decode(output),path,Boolean(await record('workspace')),Boolean(key));
    headers.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  }
  return new Response(req.method === 'HEAD' || [204,304].includes(head.status) ? null : output,{status:head.status,headers});
}
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  let path = url.pathname.slice(prefix.length);
  if(!device && path.startsWith('/device/')) return;
  if (/^\/(assets\/|sw\.js$|rust-[a-f0-9]+\.wasm$|start\.js$)/.test(path)) return;
  if (path === '/index.html') path = '/';
  path = path.replace(/^(\/(?:students|hire|live|signup|signin|dashboard\/twinny|dashboard\/scout))\/(?:index\.html)?$/, '$1');
  const result = serial.then(() => handle(req,path)).catch(error => {
    runtime = null;
    loadedUntil = 0;
    console.error('Koluvu could not complete a request', error);
    const msg = device ? 'Check browser storage permissions and try again.' : 'Could not reach the shared workspace. Check your connection, then try again.';
    if (path.startsWith('/api/')) return Response.json({error:msg},{status:503});
    return new Response('<!doctype html><meta charset="utf-8"><title>Koluvu</title><p>' + msg +
      '</p><a href="'+base.href+'">Retry</a>',
      {status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
  });
  serial = result.then(() => {});
  event.respondWith(result);
});
