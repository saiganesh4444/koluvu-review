import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { sourceFingerprint } from './fingerprint.mjs';

const root = 'rust/browser';
const prefix = '/koluvu-review';
const out = 'dist';
const assets = join(out, 'assets');
const source = f => readFile(join(root,f), 'utf8');
const rust = ['build', '--release', '--locked', '--target', 'wasm32-wasip1', '--manifest-path', root+'/Cargo.toml'];
let binary = process.env.KOLUVU_WASM;
const release = JSON.parse(await source('release.json'));
if (!binary && release.source === await sourceFingerprint()) {
  binary = root + '/koluvu_pages.wasm';
  const digest = createHash('sha256').update(await readFile(binary)).digest('hex');
  if (digest !== release.binary) throw Error('The packaged Rust build is incomplete.');
}
if (!binary) {
  execFileSync('rustup',['target','add','wasm32-wasip1'],{stdio:'inherit'});
  execFileSync('cargo',rust,{stdio:'inherit'});
  binary = resolve(process.env.CARGO_TARGET_DIR || root+'/target','wasm32-wasip1/release/koluvu_pages.wasm');
}
const bytes = await readFile(binary);
const module = await WebAssembly.compile(bytes);
for (const item of WebAssembly.Module.imports(module)) {
  if (item.module !== 'wasi_snapshot_preview1') throw Error('Unexpected WebAssembly import '+item.module);
}
const file = 'rust-' + createHash('sha256').update(bytes).digest('hex').slice(0,16) + '.wasm';
await mkdir(assets,{recursive:true});
await writeFile(join(out,file),bytes);
await cp('rust/assets',assets,{recursive:true});
for (const f of await readdir(assets,{recursive:true})) {
  if (!/\.(css|js|webmanifest)$/.test(f)) continue;
  const path = join(assets,f);
  const content = await readFile(path,'utf8');
  const scoped = content.replace(/(["'\x60(])\/(?=(?:assets|api|dashboard|twinny|signin|signup|live|jobs|onboarding|hire|creators|students|signout|resume-job-description-matcher|ats-resume-checker|jobs-matching-my-resume)(?=[/?#"'&\x60) ]|$))/g,'$1'+prefix+'/');
  const output = f === 'app.js' ? scoped.replace("var page = destination.value.split('?')[0];", "var page = '"+prefix+"' + destination.value.split('?')[0];") : scoped;
  await writeFile(path,output);
}
for(const f of ['browser.js','browser.css']) await cp(join(root,f),join(assets,f));
const pdf = join(assets,'pdf');
await mkdir(pdf,{recursive:true});
for(const f of ['pdf','pdf.worker']) await cp('node_modules/pdfjs-dist/build/'+f+'.mjs',join(pdf,f+'.mjs'));
await cp('node_modules/pdfjs-dist/LICENSE',join(pdf,'LICENSE'));
const start = await source('start.html');
await writeFile(join(out,'index.html'),start);
await writeFile(join(out,'404.html'),start);
// Serve a successful initial document for direct links before the service worker takes control.
for(const page of ['students','hire','live','signup','signin','dashboard/twinny','dashboard/scout']){
  await mkdir(join(out,page),{recursive:true});
  await writeFile(join(out,page,'index.html'),start);
}
// Emit manifest.webmanifest, robots.txt and sitemap.xml so static hosting serves 200 instead of 404.
const rawManifest = JSON.parse(await readFile(join(assets, 'manifest.webmanifest'), 'utf8'));
rawManifest.start_url = prefix + '/';
rawManifest.scope = prefix + '/';
if (Array.isArray(rawManifest.icons)) {
  for (const ic of rawManifest.icons) {
    if (ic.src === '/favicon.ico' || ic.src === prefix + '/favicon.ico') ic.src = prefix + '/assets/favicon.svg';
  }
}
await writeFile(join(out, 'manifest.webmanifest'), JSON.stringify(rawManifest, null, 2));
const origin = 'https://saiganesh4444.github.io' + prefix;
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
const routes = ['/', '/live', '/jobs', '/twinny', '/students', '/hire', '/creators', '/ats-resume-checker', '/jobs-matching-my-resume', '/resume-job-description-matcher', '/about', '/contact', '/privacy', '/terms'];
const cities = ['bengaluru', 'hyderabad', 'pune', 'mumbai', 'delhi-ncr', 'chennai'];
const tracks = ['backend-engineering', 'frontend-ui', 'data-analytics', 'ai-ml', 'devops-cloud', 'security-sre', 'mobile-engineering', 'qa-testing', 'product-management', 'design-ux', 'systems-embedded', 'leadership'];
for (const c of cities) {
  routes.push(`/jobs/jobs-in-${c}`);
  for (const t of tracks) routes.push(`/jobs/jobs-in-${c}/${t}`);
}
for (const t of tracks) routes.push(`/jobs/role/${t}`);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(r => `  <url><loc>${origin}${r}</loc></url>`).join('\n')}\n</urlset>\n`;
await writeFile(join(out, 'sitemap.xml'), sitemap);
// The review has one browser-local workspace. Keep shared adapters dormant.
const worker = await Promise.all(['wasi.js','data.js','shared.js','worker.js'].map(source));
await writeFile(join(out,'sw.js'), 'const BINARY="'+file+'";\n'+'function mount(device, sharedEnabled) {\n'+worker.join('\n')+'\n}\nmount(true, false);');
console.log('Built Koluvu for GitHub Pages with',file,bytes.byteLength,'bytes');
