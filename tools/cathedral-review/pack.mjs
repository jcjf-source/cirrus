// Optional single-file export. Only the bundling step uses esbuild.
// With esbuild installed, run node tools/cathedral-review/pack.mjs <out.html> [stills-dir] [--finale | --sea | --hours | --realm=ivory] [--paintings].
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { inner, finale } from './levels.js';
import { sea } from './sea-levels.js';
import { hours } from './hours-levels.js';
import { levelPaintings, realmPaintings } from './references.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selected } from './selection.mjs';
const chosen=selected();
const levels=chosen?.levels??(process.argv.includes('--hours')?hours:process.argv.includes('--sea')?sea:process.argv.includes('--finale')?finale:inner);
const review=chosen?.id??(levels===hours?'hours':levels===sea?'sea':levels===finale?'finale':'inner');
const [target,folder]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const out=resolve(target??(chosen?'handover/'+chosen.id+'.html':levels===hours?'handover/Court-of-Hours.html':levels===sea?'handover/Silent-Sea.html':levels===finale?'handover/Thousand-Lamps-Finale.html':'handover/Thousand-Lamps-Greybox.html'));
const stills=folder && resolve(folder),linked=process.argv.includes('--linked');
const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(here,name),'utf8');
const embed=(name,type)=>'data:'+type+';base64,'+readFileSync(resolve(here,name)).toString('base64');
const {build}=createRequire(import.meta.url)('esbuild');
// Replace the source checkout's asynchronous loader. Keep all other
// realms out of this file, including their plans and mesh builders.
const hallId=chosen?.id??(levels===hours?'hours':levels===sea?'sea':null);
const geometry=hallId?`import * as hall from '../../js/halls/${hallId}.js'; export {hall};`:'export const hall=undefined;';
const source=`export const pair=${JSON.stringify(review)};`+geometry+(chosen?
  `import {catalogue} from './realms.js';
   export const collection=catalogue('${chosen.id}',${JSON.stringify(levels.map(l=>l.doc))},hall);`:
  'export const collection=null;');
const plugins=[{name:'selected-levels',setup(b){
  b.onLoad({filter:/[/\\]cathedral-review[/\\]source\.js$/},()=>({contents:source,resolveDir:here}));
}}];
const {outputFiles}=await build({entryPoints:[resolve(here,'viewer.js')],bundle:true,write:false,minify:true,plugins,
  legalComments:'inline',format:'iife',target:'es2022',charset:'utf8'});
const js=outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const css=read('style.css').replace(/url\(([^)]+\.woff2)\)/g,(_,f)=>'url('+embed(f,'font/woff2')+')')+'\n'+read('paintings.css');
const licences=['../../js/vendor/three.LICENSE.txt','../../art/fonts/gowun-batang.OFL.txt','../../art/fonts/gowun-dodum.OFL.txt'];
let fallback='';
if(levels===hours)fallback+='window.courtClouds='+JSON.stringify(
  ['clouds','vault','banks'].map(n=>embed(n+'.webp','image/webp')))+';';
if(stills) {
  const files=new Set(readdirSync(stills));
  const rows=levels.map(({rooms},i)=>rooms.map(({id},j)=>{
    const file=i+'-'+j+'-'+id+'.jpg';
    if(!files.has(file)) throw Error('Missing room image '+file);
    return linked?'Rooms/'+file:embed(resolve(stills,file),'image/jpeg');
  }));
  fallback+='window.roomViews='+JSON.stringify(rows)+';';
  if(levels===hours){
    // Optional detail stills follow the regular room fallback. Portable
    // exports embed them, so the close-up also works without WebGL.
    const details=levels.map(l=>'Details/'+l.hash+'.jpg');
    const locate=file=>resolve(linked?dirname(out):dirname(stills),file);
    if(details.every(f=>existsSync(locate(f)))){
      const views=linked?details:details.map(f=>embed(locate(f),'image/jpeg'));
      fallback+='window.detailViews='+JSON.stringify(views)+';';
    }
  }
  if(linked&&(levels===sea||levels===hours||chosen)) {
    // Keep full resolution for the non-WebGL fallback. A hosted
    // atlas can use smaller cover images and an optional still gallery.
    const covers=rows.map((r,i)=>r[levels[i].start].replace(/^Rooms\//,'Thumbs/'));
    if(covers.every(f=>existsSync(resolve(dirname(out),f))))
      fallback+='window.levelCovers='+JSON.stringify(covers)+';';
    if(levels===hours&&existsSync(resolve(dirname(out),'compare/index.html')))
      fallback+='window.roomComparison=true;';
    if(existsSync(resolve(dirname(out),'Views/index.html')))fallback+='window.roomGallery=true;';
  }
}
if(chosen&&linked&&process.argv.includes('--index'))fallback+='window.realmIndex=true;';
// Only an explicit private export gets paintings. Linked builds keep the
// source pixels. Portable builds carry display copies with a smaller footprint.
if(process.argv.includes('--paintings')){
  const sharp=createRequire(import.meta.url)('sharp'),art={};
  const root=resolve(here,'../..');
  const encode=async(file,width,quality)=>
    'data:image/webp;base64,'+(await sharp(file).resize({width,withoutEnlargement:true})
      .webp({quality,effort:3}).toBuffer()).toString('base64');
  const sets=[...levels.map(l=>[l.hash,levelPaintings(l)]),['realm',realmPaintings(levels[0])]];
  for(const [name,items] of sets){
    for(const {src,file} of items){
      const input=resolve(root,src);
      if(name==='realm'&&!existsSync(input))continue;
      let full;
      if(linked){
        full='Paintings/'+name+'/'+file;
        const target=resolve(dirname(out),full);
        mkdirSync(dirname(target),{recursive:true});
        copyFileSync(input,target);
      }else full=await encode(input,2048,85);
      art[src]=[full,await encode(input,288,77)];
    }
  }
  fallback+='window.reviewArt='+JSON.stringify(art)+';';
  console.log(Object.keys(art).length,'paintings');
}
const html=read('index.html').replace('<body>','<body data-review="'+review+'">')
  .replace('</head>',()=>'<link rel="icon" href="'+embed('../../art/ui/glyph-stars.webp','image/webp')+'"></head>')
  .replaceAll('The Thousand Lamps',chosen?.title??(levels===hours?'The Court of Hours':levels===sea?'The Silent Sea':'The Thousand Lamps'))
  .replace('Building the cathedral…',chosen?'Building the level…':levels===hours?'Assembling the dial…':levels===sea?'Charting the shore…':'Building the cathedral…')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<link rel="stylesheet" href="paintings.css">','')
  .replace('<script type="module" src="viewer.js"></script>',()=>'<script>'+fallback+js+'</script>')
  .replace('</body>',()=>'<!--\n'+licences.map(read).join('\n')+'\n-->\n</body>');
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
