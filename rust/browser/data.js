const store = new Promise((resolve, reject) => {
  const req = indexedDB.open('koluvu-review-local-v1', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('site');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function record(key, value) {
  const db = await store;
  return new Promise((resolve, reject) => {
    const write = value !== undefined;
    const tx = db.transaction('site', write ? 'readwrite' : 'readonly');
    const data = tx.objectStore('site');
    const request = write ? data.put(value, key) : data.get(key);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

async function download(url, limit, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      credentials: 'omit', mode: 'cors', referrerPolicy: 'no-referrer',
      redirect: 'error', signal: controller.signal
    });
    if (!response.ok || Number(response.headers.get('content-length')) > limit) return '';
    let size = 0, result = '';
    const decoder = new TextDecoder();
    const stream = response.body.getReader();
    for (;;) {
      const part = await stream.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > limit) { await stream.cancel(); return ''; }
      result += decoder.decode(part.value, {stream:true});
    }
    return result + decoder.decode();
  } catch { return ''; }
  finally { clearTimeout(timer); }
}

async function portfolio(call, raw, crawl) {
  call(7, []);
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) ||
        /\.(localhost|internal|local|test)$/i.test(url.hostname)) return;
    const html = await download(url, 900000, 9000);
    if (!html) return;
    const pages = [[url.href, html]];
    const links = call(7, pages);
    if (!crawl) return;
    const more = await Promise.all(links.slice(0, 3).map(async link =>
      [link, new URL(link).origin === url.origin ? await download(link, 500000, 6000) : '']));
    const all=pages.concat(more.filter(([,body])=>body));
    call(7,all);
    return all;
  } catch { call(7, []); }
}

let loadedUntil = 0, loadedJobs = [];
async function loadJobs(call, boards) {
  if (loadedUntil > Date.now()) return loadedJobs;
  const cache = await record('boards-v3');
  if (cache && cache.until > Date.now()) {
    call(6, cache.rows);
    loadedUntil = cache.until;
    loadedJobs = cache.rows;
    return loadedJobs;
  }
  const queue = boards.slice(), rows = [];
  const india = /\b(india|hyderabad|bengaluru|bangalore|pune|chennai|mumbai|delhi|gurugram|gurgaon|noida|kolkata|ahmedabad|kochi|jaipur)\b/i;
  const deadline = Date.now() + 35000;
  async function collect() {
    while (queue.length && Date.now() < deadline) {
      const [key, name] = queue.shift();
      const ashby = key.startsWith('ashby-');
      const lever = key.startsWith('lever-');
      const sr = key.startsWith('sr-');
      if (sr) {
        const slug = key.slice(3);
        const collected = [];
        for (let offset = 0; offset < 600 && Date.now() < deadline; offset += 100) {
          const text = await download(
            `https://api.smartrecruiters.com/v1/companies/${slug}/postings?country=in&limit=100&offset=${offset}`,
            10000000,
            Math.min(deadline - Date.now(), 9000)
          );
          if (!text) break;
          let page;
          try { page = JSON.parse(text); } catch { break; }
          const items = page?.content;
          if (!Array.isArray(items) || !items.length) break;
          collected.push(...items);
          if (items.length < 100 || collected.length >= (page.totalFound || 0)) break;
        }
        if (collected.length) rows.push(...call(5, [key, name, { content: collected }]));
        continue;
      }
      const url = ashby ? 'https://api.ashbyhq.com/posting-api/job-board/' + key.slice(6)
        : lever ? 'https://api.lever.co/v0/postings/' + key.slice(6) + '?mode=json'
        : 'https://boards-api.greenhouse.io/v1/boards/' + key + '/jobs?content=true';
      const text = await download(url, 40000000, Math.min(deadline - Date.now(), 9000));
      if (!text) continue;
      let data;
      try { data = JSON.parse(text); } catch { continue; }
      const posts = lever ? data : data?.jobs;
      if (!Array.isArray(posts)) continue;
      const selected = posts.filter(r => {
        if (ashby) {
          if (r.isListed === false) return false;
          const locs = [r.location || ''].concat((r.secondaryLocations || []).map(s => s?.location || ''));
          return india.test(locs.join(' '));
        }
        return india.test(lever ? r.categories?.location : r.location?.name);
      });
      if (selected.length) rows.push(...call(5, [key, name, lever ? selected : {jobs:selected}]));
    }
  }
  await Promise.all(Array.from({length: 10}, collect));
  rows.sort((a,b) => String(b.updated).localeCompare(String(a.updated)) || a.url.localeCompare(b.url));
  const seen = new Set();
  const jobs = rows.filter(j => {
    const key = j.url.split('#')[0].replace(/\/$/, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  loadedUntil = Date.now() + (jobs.length ? 600000 : 30000);
  call(6, jobs);
  if (jobs.length) {
    try { await record('boards-v3', {until:loadedUntil, rows:jobs}); }
    catch { /* a full cache must not prevent live matches */ }
  }
  loadedJobs=jobs;
  return jobs;
}

async function hydrateSrJob(call, board, id) {
  if (!board?.startsWith('sr-') || !id) return;
  const idx = loadedJobs.findIndex(j => j.board === board && String(j.id) === String(id));
  if (idx < 0) return;
  const cur = loadedJobs[idx];
  if (!String(cur.description || '').includes('load the full SmartRecruiters description.')) return;
  const text = await download(
    `https://api.smartrecruiters.com/v1/companies/${board.slice(3)}/postings/${encodeURIComponent(String(id))}`,
    5000000,
    9000
  );
  if (!text) return;
  let detail;
  try { detail = JSON.parse(text); } catch { return; }
  if (!detail?.jobAd?.sections) return;
  if (!detail.location?.fullLocation && cur.location) {
    detail.location = { ...(detail.location || {}), fullLocation: cur.location };
  }
  const [hydrated] = call(5, [board, cur.company, { content: [detail] }]);
  if (!hydrated?.description) return;
  loadedJobs[idx] = { ...cur, ...hydrated };
  call(6, loadedJobs);
  if (loadedUntil > Date.now()) {
    try { await record('boards-v3', { until: loadedUntil, rows: loadedJobs }); } catch {}
  }
}
