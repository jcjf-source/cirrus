// Render the same room cameras used by the tablet viewer, including
// a whole-level image per stage. No live site or campaign save is needed.
import {mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {selected,requestedLevels} from './selection.mjs';

const review=selected();
if(!review)throw Error('Choose --realm=ivory, foundry, archive, winter, garden or unsetting');
const {id,levels}=review,here=dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2);
const output=resolve(args.find(a=>!a.startsWith('--'))??'handover/web/'+id+'/Rooms');
const include=requestedLevels(levels);
const required=createRequire(import.meta.url);
const {chromium}=required('playwright'),{build}=required('esbuild');
const {outputFiles}=await build({
  bundle:true,format:'iife',write:false,
  stdin:{resolveDir:here,contents:`
    import {studio,build,focus,whole} from './scene.js';
    import * as hall from '../../js/halls/${id}.js';
    const studioView=studio(document.querySelector('canvas'));
    studioView.resize();
    let model;
    window.load=doc=>{
      const previous=model;
      model=build(doc,true,hall);
      studioView.change(model);
      previous?.dispose();
    };
    window.capture=i=>{
      const view=i===null?{...whole(model,innerWidth/innerHeight),marker:null}:focus(model.lay.P[i]);
      studioView.draw({...view,time:1.34});
      return studioView.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
    };`},
});
mkdirSync(output,{recursive:true});
const chrome=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'};
const browser=await chromium.launch({...chrome,headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1280,height:760},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.setContent('<!doctype html><body style="margin:0"><canvas></canvas>');
  await page.addScriptTag({content:outputFiles[0].text});
  for(const [i,level] of levels.entries()){
    if(!include(level))continue;
    const {hash,doc,rooms}=level;
    await page.evaluate(doc=>window.load(doc),doc);
    for(const j of [...rooms.keys(),null]){
      const key=j===null?'overview-'+i:i+'-'+j+'-'+rooms[j].id;
      if(!/^[a-z0-9-]+$/.test(key))throw Error('Invalid room name');
      const jpeg=await page.evaluate(r=>window.capture(r),j);
      if(!jpeg||errors.length)throw Error(key+' failed '+errors.join(' '));
      writeFileSync(resolve(output,key+'.jpg'),Buffer.from(jpeg,'base64'));
      console.log(hash,key);
    }
  }
}finally{await browser.close();}
