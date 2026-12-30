// Optional single-file export. Only the bundling step uses esbuild.
// With esbuild installed, run node tools/cathedral-review/pack.mjs <out.html> [stills-dir] [--finale | --sea].
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { inner, finale } from './levels.js';
import { sea } from './sea-levels.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const levels=process.argv.includes('--sea')?sea:process.argv.includes('--finale')?finale:inner;
const review=levels===sea?'sea':levels===finale?'finale':'inner';
const [target,folder]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const out=resolve(target??(levels===sea?'handover/Silent-Sea.html':levels===finale?'handover/Thousand-Lamps-Finale.html':'handover/Thousand-Lamps-Greybox.html'));
const stills=folder && resolve(folder),linked=process.argv.includes('--linked');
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
  const files=new Set(readdirSync(stills));
  const rows=levels.map(({rooms},i)=>rooms.map(({id},j)=>{
    const file=i+'-'+j+'-'+id+'.jpg';
    if(!files.has(file)) throw Error('Missing room image '+file);
    return linked?'Rooms/'+file:embed(resolve(stills,file),'image/jpeg');
  }));
  fallback='window.roomViews='+JSON.stringify(rows)+';';
  if(linked&&levels===sea) {
    // Keep full resolution for the non-WebGL fallback. A hosted
    // atlas can use smaller cover images and an optional still gallery.
    const covers=rows.map((r,i)=>r[levels[i].start].replace(/^Rooms\//,'Thumbs/'));
    if(covers.every(f=>existsSync(resolve(dirname(out),f))))
      fallback+='window.levelCovers='+JSON.stringify(covers)+';';
    if(existsSync(resolve(dirname(out),'Views/index.html')))fallback+='window.roomGallery=true;';
  }
}
const html=read('index.html').replace('<body>','<body data-review="'+review+'">')
  .replaceAll('The Thousand Lamps',levels===sea?'The Silent Sea':'The Thousand Lamps')
  .replace('Building the cathedral…',levels===sea?'Charting the shore…':'Building the cathedral…')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="viewer.js"></script>',()=>'<script>'+fallback+js+'</script>')
  .replace('</body>',()=>'<!--\n'+licences.map(read).join('\n')+'\n-->\n</body>');
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
