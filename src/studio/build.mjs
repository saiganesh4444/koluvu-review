import {build} from 'esbuild';
import tailwind from 'tailwindcss';
import postcss from 'postcss';
import {mkdir,readFile,copyFile} from 'node:fs/promises';
import config from '../../tailwind.config.js';

const dir='rust/assets/campus';
if(!process.env.OWNER_OFFLINE_BUILD){
await mkdir(dir+'/images',{recursive:true});
for(const file of ['hero-studio','market-studio','twinny-vault','city-bengaluru','city-hyderabad','city-chennai','city-delhi','city-pune','city-mumbai']){
  await copyFile('public/images/'+file+'.jpg',dir+'/images/'+file+'.jpg');
}
}
const palette=await readFile('src/index.css','utf8');
const styles = await readFile('src/studio/studio.css','utf8') + await readFile('src/studio/market.css','utf8');
const source=palette.slice(0,palette.indexOf("[data-template='petrol-pewter']")).replace(":root, [data-template='archive-crimson']",':host') + styles;
const {css}=await postcss([tailwind({...config,content:['src/studio/*.jsx','src/components/Modal.jsx']})]).process(source,{from:undefined});
export {css};
if (!process.env.OWNER_OFFLINE_BUILD) await build({
  entryPoints:[process.env.REVIEW_BUILD ? 'src/studio/review.jsx':'src/studio/mount.jsx'],bundle:true,format:'esm',target:'es2020',
  outfile:process.env.REVIEW_BUILD||dir+'/studio.js',minify:true,charset:'utf8',
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'studio-css',setup(ctx) {
    ctx.onResolve({filter:/^studio:css$/},()=>({path:'studio',namespace:'css'}));
    ctx.onLoad({filter:/.*/,namespace:'css'},()=>({contents:css,loader:'text'}));
  }}],
});
