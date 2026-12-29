import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
const dir=resolve(process.argv[2]);
const manifest=join(dir,'.openai/hosting.json');
const config=JSON.parse(await readFile(manifest,'utf8'));
if(!config.project_id)throw Error('Select a review project first.');
config.d1='DB';
await writeFile(manifest,JSON.stringify(config,null,2)+'\n');
await mkdir(join(dir,'drizzle/meta'),{recursive:true});
await copyFile('marketplace/schema.sql',join(dir,'drizzle/0000_review.sql'));
await writeFile(join(dir,'drizzle/meta/_journal.json'),JSON.stringify({version:"7",dialect:"sqlite",entries:[{idx:0,version:'6',when:1798523533000,tag:'0000_review',breakpoints:true}]},null,2)+'\n');
await copyFile('public/images/market-studio.jpg',join(dir,'worker/studio.jpg'));
execFileSync(process.execPath,['src/studio/build.mjs'],{env:{...process.env,REVIEW_BUILD:join(dir,'worker/review.js')},stdio:'inherit'});
await build({entryPoints:['marketplace/review.js'],format:'esm',platform:'browser',target:'es2022',bundle:true,outfile:join(dir,'worker/index.js')});
await writeFile(join(dir,'README.md'),'# Koluvu owner review\n\nPrivate demonstration with two sample roles and its own D1 database. All payments are simulated. Never add payment credentials or publish this reviewer build as a live store.\n');
await writeFile(join(dir,'build.mjs'),[
"import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';",
"await mkdir('dist/server',{recursive:true});",
"await mkdir('dist/.openai',{recursive:true});",
"await copyFile('.openai/hosting.json','dist/.openai/hosting.json');",
"const js=await readFile('worker/review.js','utf8');",
"const jpg=(await readFile('worker/studio.jpg')).toString('base64');",
"await writeFile('dist/server/index.js','const REVIEW_CLIENT='+JSON.stringify(js)+';\\nconst REVIEW_IMAGE='+JSON.stringify(jpg)+';\\n'+await readFile('worker/index.js','utf8'));",
].join('\n')+'\n');
await writeFile(join(dir,'package.json'),JSON.stringify({private:true,type:'module',scripts:{build:'node build.mjs'}},null,2)+'\n');
