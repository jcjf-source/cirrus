// Repaint the Court viewer's lighting maps after changing cloudscape.
// Pass storm for the Silent Sea's overcast sky, lit and seeded as in sky.js.
// These are data (sun, ambient, height or shafts, optical thickness).
// Keep row zero at the bottom in WebGL. No colour space conversion.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright'),{build}=require('esbuild'),sharp=require('sharp');
const here=fileURLToPath(new URL('.',import.meta.url));
const brine=process.argv[2]==='storm'?(await import('../../js/data.js')).PALETTES.brine:null;
const storm=brine&&{dir:brine.orb.dir,seed:(((brine.sky[0]^brine.sun^brine.fog)>>>0)%97)*.37};
const {outputFiles}=await build({bundle:true,write:false,format:'iife',
  stdin:{resolveDir:here,contents:`
    import * as T from '../../js/three.js';
    import {HIGH,seaTile,skyPicture,puffSheet,bakeSea,bakeSky,bakePuffs} from '../../js/cloudscape.js';
    const r=new T.WebGLRenderer(),storm=${JSON.stringify(storm)};
    window.bake=which=>{
      const target=which==='clouds'?seaTile(false):which==='banks'?puffSheet(false):skyPicture(false);
      if(which==='clouds')bakeSea(r);
      else if(which==='banks')bakePuffs(r);
      else if(which==='storm')bakeSky(r,target,new T.Vector3(...storm.dir).normalize(),{seed:storm.seed});
      else bakeSky(r,target,HIGH,{seed:10.73});
      const {width,height}=target,bytes=new Uint8Array(width*height*4);
      r.readRenderTargetPixels(target,0,0,width,height,bytes);
      let data='';
      for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
      return {width,height,base64:btoa(data)};
    };
  `}});
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addScriptTag({content:outputFiles[0].text});
  for(const name of storm?['storm']:['clouds','vault','banks']){
    if(process.argv[2]&&name!==process.argv[2])continue;
    const {width,height,base64}=await page.evaluate(n=>window.bake(n),name);
    if(errors.length)throw Error(errors.join('\n'));
    const raw=Buffer.from(base64,'base64');
    if(!raw.some(Boolean))throw Error('Empty '+name);
    const path=here+name+'.webp';
    const {size}=await sharp(raw,{raw:{width,height,channels:4}})
      .webp({quality:94,alphaQuality:92,effort:5}).toFile(path);
    console.log(path,width,height,size);
  }
}finally{
  await browser.close();
}
