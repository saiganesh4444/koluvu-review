import {build} from 'esbuild';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
process.env.OWNER_OFFLINE_BUILD='1';
const {css}=await import('../src/studio/build.mjs');
const sqlDir='node_modules/sql.js/';
const sql=await readFile(sqlDir+'dist/sql-wasm.js','utf8');
const sqlLicense=await readFile(sqlDir+'LICENSE','utf8');
const result=await build({
  entryPoints:['src/studio/owner.jsx'],write:false,platform:'browser',bundle:true,format:'iife',target:'es2020',
  minify:true,charset:'utf8',legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"',OWNER_WASM:JSON.stringify((await readFile(sqlDir+'dist/sql-wasm.wasm')).toString('base64')),
    OWNER_SCHEMA:JSON.stringify(await readFile('marketplace/schema.sql','utf8')),
    OWNER_PHOTO:JSON.stringify('data:image/jpeg;base64,'+(await readFile('public/images/market-studio.jpg')).toString('base64')),
    OWNER_STYLES:JSON.stringify(css+await readFile('src/studio/owner.css','utf8'))},
  plugins:[{name:'demo-only',setup(ctx){
    ctx.onResolve({filter:/\/payments\.js$/},()=>({path:'review-only',namespace:'safe'}));
    ctx.onLoad({filter:/.*/,namespace:'safe'},()=>({contents:
      "export const mode=()=> 'review', linked=()=>true, payments=async()=>{throw Error('Live payments are unavailable in this demo.')}"}));
  }}]
});
const start=result.outputFiles[0].text;
if(/api\.razorpay\.com|RAZORPAY_KEY|X-Koluvu-Key.{0,10}key/.test(start))throw Error('Unexpected live integration in demo');
const face=(await readFile('rust/assets/fonts/Manrope.woff2')).toString('base64');
const fontLicense=await readFile('rust/assets/fonts/Manrope-LICENSE','utf8');
const page='<!DOCTYPE html><html lang="en-IN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'wasm-unsafe-eval\'; img-src data:; font-src data:; style-src \'unsafe-inline\'; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'">'+
  '<meta name="referrer" content="no-referrer"><title>Koluvu Student Studio · Owner review</title><style>/* '+fontLicense.replaceAll('*/','* /')+' */@font-face{font-family:Manrope;font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,'+face+') format("woff2")}body{margin:0;background:#f7f7f5;color:#191a1f;font:16px/1.55 Manrope,system-ui,sans-serif}#start{max-width:520px;margin:15vh auto;padding:24px}</style>'+
  '<body><div id="start">Opening the Student Studio review…<noscript>Open this HTML file in Chrome or Edge with JavaScript enabled.</noscript></div><main id="review"></main>'+
  '<script>/* '+sqlLicense.replaceAll('*/','* /')+' */\n'+(sql+'\n;'+start).replace(/<\/script/ig,'<\\/script')+'</script></body></html>';
const dest=path.resolve(process.argv[2]||'dist-owner/Student-Studio-Review.html');
await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,page);console.log('Offline review',dest,page.length);
