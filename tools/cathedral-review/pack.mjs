// Optional single-file export. Only the bundling step uses esbuild.
// With esbuild installed, run node tools/cathedral-review/pack.mjs <out.html> [stills-dir].
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const out=resolve(process.argv[2]??'handover/Thousand-Lamps-Greybox.html');
const stills=process.argv[3] && resolve(process.argv[3]);
const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(here,name),'utf8');
const embed=(name,type)=>'data:'+type+';base64,'+readFileSync(resolve(here,name)).toString('base64');
const {build}=createRequire(import.meta.url)('esbuild');
const {outputFiles}=await build({entryPoints:[resolve(here,'viewer.js')],bundle:true,write:false,minify:true,
  legalComments:'inline',format:'iife',target:'es2022',charset:'utf8'});
const js=outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=read('style.css').replace(/url\(([^)]+\.woff2)\)/g,(_,f)=>'url('+embed(f,'font/woff2')+')');
const licences=['../../js/vendor/three.LICENSE.txt','../../art/fonts/gowun-batang.OFL.txt','../../art/fonts/gowun-dodum.OFL.txt'];
let fallback='';
if(stills) {
  const files=readdirSync(stills).filter(f=>/^[01]-[0-7]-.*\.jpg$/.test(f)).sort();
  if(files.length!==16)throw Error('Expected one fallback image for each of 16 rooms');
  fallback='window.roomViews='+JSON.stringify(files.map(f=>embed(resolve(stills,f),'image/jpeg')))+';';
}
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="viewer.js"></script>',()=>'<script>'+fallback+js+'</script>')
  .replace('</body>',()=>'<!--\n'+licences.map(read).join('\n')+'\n-->\n</body>');
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
