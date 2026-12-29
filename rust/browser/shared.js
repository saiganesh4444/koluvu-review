// The shared backend owns account data, session checks and all Scout decisions.
// The service worker holds only an opaque session key and the public job cache.
const service = 'https://accounts.example.invalid/v1';
const utf8 = new TextEncoder();
const decode = new TextDecoder();
async function sendShared(session, request) {
  const headers = {'Content-Type':'application/json'};
  if (session) headers['X-Koluvu-Key'] = session;
  const response = await fetch(service, {
    method:'POST', headers, body:JSON.stringify(request), credentials:'omit',
    referrerPolicy:'no-referrer', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(45000)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Shared workspace unavailable');
  if (Object.hasOwn(result,'session')) await record('shared-key',result.session);
  return result;
}
function getShared(session, path) {
  return sendShared(session,{method:'GET',path,type:'',body:''});
}

// Never copy the server database to a client. Give Rust the current user's
// matching fields only for the duration of a local ranking or portfolio review.
async function withMatchingProfile(call,session,action) {
  if (!session) return action();
  const {profile}=await getShared(session,'/matching-profile');
  if(!profile) return action();
  const id=profile.id;
  const user={...profile,name:'',email:'',slug:'',salt:'',hash:'',resume:'',resumes:[],job_state:{},
    prefs:{job_digest:false,reminders:false,employer_offers:false,recruiter_messages:false,interview_invites:false,product_updates:false},
    plan:'free',auto:{enabled:false,min_score:80,daily_cap:3},career:{
      phone:'',city:'',address:'',education:'',experience_years:'',current_company:'',current_role:'',
      skills:'',linkedin:'',github:'',portfolio:'',resume_headline:'',notice_period:'',expected_ctc:'',
      work_auth:'',willing_relocate:false},conversations:[],created:'',next_id:1};
  const [db]=call(4);
  db.users={[id]:user};
  db.sessions={preview:[id,Math.floor(Date.now()/1000)+60]};
  call(0,[db,'preview']);
  try { return await action(); }
  finally {call(0);}
}

function localRequest(call,head,body) {
  call(1,body);
  const metadata=call(2,head);
  return {head:metadata,output:call(3,undefined,true)};
}
async function applicationInputs(call,boards,session,data) {
  const inputs={};
  const prepare = data.action==='prepare';
  const scan = data.action==='scan';
  if(!prepare && !scan && data.action!=='refresh-browser') return inputs;
  const {prefs}=await getShared(session,'/scan-settings');
  if(!prepare && !scan && !prefs?.refresh && !prefs?.scan) return null;
  if(prepare || (prefs?.jobs && (scan || prefs.scan))) {
    const jobs=await loadJobs(call,boards);
    if (prepare) {
      inputs.jobs=jobs.filter(j=>j.board===data.board && String(j.id)===String(data.job)).slice(0,1);
    } else {
      const ranked=await withMatchingProfile(call,session,()=>localRequest(call,
        {method:'GET',path:'/api/live',content_type:''},new Uint8Array()));
      if(ranked.head.status===200) {
        const byUrl=new Map(jobs.map(j=>[j.url,j]));
        inputs.jobs=JSON.parse(decode.decode(ranked.output)).slice(0,100)
          .map(j=>byUrl.get(j.url)).filter(Boolean);
      }
    }
  }
  if(prefs?.url && (scan || prefs.refresh)) {
    inputs.pages=await portfolio(call,prefs.url,true);
  }
  return inputs;
}
async function sharedRequest(call,boards,head,body,data,session) {
  const path=head.path.split('?')[0];
  const publicTool=['/api/ats','/api/extract','/api/match-resume','/api/speak','/healthz'].includes(path);
  const localRead=head.method==='GET' && !session && !path.startsWith('/twinny/');
  if(publicTool || localRead || path.startsWith('/api/live/')) {
    if(path==='/api/match-resume' && !data?.job_description || path.startsWith('/api/live/'))
      await loadJobs(call,boards);
    return localRequest(call,head,body);
  }
  if(path==='/api/live'||path==='/api/twinny/inspect') {
    if(path==='/api/live') await loadJobs(call,boards);
    if(data?.action==='url') await portfolio(call,data.url,data.context==='site');
    return withMatchingProfile(call,session,()=>localRequest(call,head,body));
  }
  const extra = path==='/api/applications' && data ? await applicationInputs(call,boards,session,data) : {};
  if(!extra) return {head:{status:200,type:'application/json'},output:utf8.encode('{"ok":true}')};
  const result=await sendShared(session,{...extra,method:head.method,path:head.path,
    type:head.content_type.split(';')[0].trim(),body:decode.decode(body)});
  if (!result.head) throw Error('Unexpected workspace response');
  return {head:result.head,output:utf8.encode(result.body)};
}
