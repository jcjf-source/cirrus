// Optional developer checks with local Chrome and Playwright. No network assets.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { stages,site } from './plans.js';
import { server } from './serve.mjs';
import { sightlines } from './sight.mjs';
import { checkFirelight } from './firelight-check.mjs';
import { once } from 'node:events';

const args=process.argv.slice(2),flags=args.filter(q=>q.startsWith('--')),labels=args.filter(q=>!q.startsWith('--'));

const phone=flags.includes('--phone'),large=flags.includes('--large'),wide=flags.includes('--wide');
const low=flags.includes('--low');
const job=flags.includes('--penitent')?'penitent':flags.includes('--bow')?'huntsman':'gladiator';
const viewport=phone?{width:390,height:844}:wide?{width:844,height:390}:large?{width:1440,height:900}:{width:950,height:570};
const dest=fileURLToPath(new URL('../../handover/realm-layouts/lamps-walk/',import.meta.url));
mkdirSync(dest,{recursive:true});
const {chromium}=createRequire(import.meta.url)('playwright');
const chrome=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'};
const browser=await chromium.launch({...chrome,headless:true,args:['--enable-unsafe-swiftshader']});
let app;
try{
  let link=process.env.LAMP_PREVIEW;
  if(!link){
    app=server(0);
    await once(app,'listening');
    link='http://127.0.0.1:'+app.address().port+'/';
  }
  // On a software renderer, keep the layout but use the low picture preset.
  const page=await browser.newPage({viewport,isMobile:phone||wide,hasTouch:phone||wide,deviceScaleFactor:low ? 0.5 : 1});
  const timeout=low?240000:120000;
  page.setDefaultTimeout(timeout);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.warn(e.stack.slice(0,630))});
  page.on('console',e=>{
    if(e.type()==='error'){errors.push(e.text().slice(0,128));console.warn(e.text().slice(0,580))}
    if(e.type()==='warning'&&!/GPU stall|readPixels|preload|software WebGL/i.test(e.text()))console.warn(e.text().slice(0,160));
  });
  page.on('response',r=>{if(r.status()>=400)console.warn(r.status(),r.url().slice(0,123))});
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(low=>{
    localStorage.setItem('cirrus.sound',JSON.stringify({on:false,all:0,music:0,fx:0}));
    if(low)localStorage.setItem('cirrus.picture','0');
  },low);
  const tick=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  let s=site(labels.shift()||'arrival');
  const shot=async id=>{
    const file=resolve(dest,(phone?'phone-':wide?'wide-':'')+s.slug+'-'+id+'.jpg');
    await page.screenshot({path:file,type:'jpeg',quality:92});
  };
  const click=selector=>page.evaluate(q=>{const button=document.querySelector(q);if(!button)throw Error(q);button.click()},selector);
  const settled=async()=>{
    await page.waitForFunction(id=>{
      const g=window.cirrus?.game;
      return g&&g.mode==='play'&&!g.leaving&&g.s.node===id&&document.querySelector('#lamp-view')&&!document.querySelector('#walk-tools').hidden;
    },s.node.id);
    await page.waitForTimeout(875);
    await tick();
    const visit=await page.evaluate(()=>{
      const g=cirrus.game;
      return {job:g.s.job,prototype:!!g.world.lay.lampWalk,hall:g.s.hall,stage:new URLSearchParams(location.search).get('stage'),
        linkedJob:new URLSearchParams(location.search).get('class')||'gladiator'};
    });
    assert.deepEqual(visit,{job,prototype:s.id!=='ruler',hall:null,stage:s.slug,linkedJob:job});
    await page.evaluate(()=>{cirrus.game.testing=true});
    console.log(s.slug,await page.evaluate(()=>{
      const g=cirrus.game,w=g.world,p=g.p;
      return [g.s.boss||'-',w.lay.P.length,w.solids.length,w.wicks?.length??0,document.getElementById('lamp-view').textContent,+p.x.toFixed(1),+p.z.toFixed(1)].join(' ');
    }));
    if(errors.length)throw Error(errors[0]);
  };
  const jump=async st=>{
    if(!await page.locator('#walk-book').evaluate(b=>b.open))await click('#walk-name');
    s=st;
    await click('.lamp-grid [data-place="'+s.id+'"]');
    await settled();
  };
  let checkCount=0,sightCount=0,obstructions=0;
  async function testWalk(){
    const data=await page.evaluate(()=>{
      const g=cirrus.game,w=g.world,{P,B}=w.lay;
      let count=0,displaced=0,deepest=0,rim=0;
      const rejected=[];
      const probe=(x,z,tag)=>{
        const p=w.clampPos({x,z},.5);
        const d=Math.hypot(x-p.x,z-p.z);
        count++;
        if(d>.0001){
          deepest=Math.max(deepest,d);
          displaced++;
          if(!rejected.find(q=>q.tag===tag))rejected.push({tag,x,z});
        }
      };
      for(const [i,p] of P.entries()){
        probe(p.x,p.z+(p.boss?3.5:1.2),'map'+i);
        if(p.court)for(const r of [0,8,15.9999])for(let j=0;j<360;j++){
          const a=j*Math.PI/180;
          probe(p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,'court');
          rim++;
        }
      }
      for(const [i,b] of B.entries()){
        const a=P[b.a],c=P[b.b],n=Math.ceil(Math.hypot(a.x-c.x,a.z-c.z)*12);
        for(let j=0;j<=n;j++){
          const k=j/n;
          probe(a.x*(1-k)+c.x*k,a.z*(1-k)+c.z*k,'path'+i);
        }
      }
      return {count,rim,displaced,deepest,rejected,foes:g.foes.length,exploring:g.exploring};
    });
    checkCount+=data.count;
    assert.equal(data.exploring,true);assert.equal(data.foes,0);
    if(data.displaced)console.log('! blocked',JSON.stringify(data.rejected).slice(0,500));
    if(s.id!=='ruler')assert.equal(data.displaced,0);
    if(s.node.boss&&s.id!=='ruler')assert.equal(data.rim,1080);
  }
  async function action(key){
    if(key==='checks')return testWalk();
    if(key==='reload'){
      const url=page.url();
      await page.reload({waitUntil:'domcontentloaded'});
      await settled();
      assert.equal(page.url(),url);
      assert.equal(await page.evaluate(()=>cirrus.ui.walk.camera.active),new URL(url).searchParams.has('look'));
      return;
    }
    if(key==='sight'){
      if(s.id==='ruler')return;
      const mode=await page.locator('#lamp-view').textContent();
      if(mode!=='Vista')await action('walk');
      const all=await page.evaluate(sightlines);
      sightCount+=all.probes;
      if(Object.keys(all.hits).length){
        console.log(s.id,JSON.stringify(all).slice(0,650));
        for(const hit of Object.values(all.hits))obstructions+=hit.centre+hit.edge;
      }
      return;
    }
    if(key==='all'){
      for(const stage of stages) {
        if(stage!==s)await jump(stage);
        await testWalk();
        if(flags.includes('--sight'))await action('sight');
        if(flags.includes('--photos')){await action('vista');await action('plan');await action('walk')}
      }
      return;
    }
    if(key==='clean'||key==='ui'){
      await page.evaluate(k=>document.body.classList.toggle('walk-clear',k==='clean'),key);return;
    }
    if(key.startsWith('go-'))return jump(site(key.slice(3)));
    if(['vista','plan','walk'].includes(key)){
      await page.evaluate(k=>{
        const text={vista:'Plan',plan:'Walk',walk:'Vista'};
        const control=document.querySelector('#lamp-view');
        for(let j=0;j<3&&control.textContent!==text[k];j++)control.click();
      },key);
    }else if(['map','menu','wide','look','next'].includes(key)){
      await click(({map:'#walk-chart',menu:'#walk-name',wide:'#walk-view',look:'#walk-look',next:'#lamp-next'})[key]);
    }else if(key.startsWith('stop')){
      await click('#walk-chart');
      await click('#walk-pages button[data-step="'+Number(key.slice(4))+'"]');
    }else if(key.startsWith('at_')){
      const [x,z]=key.slice(3).split('_').map(Number);
      await page.evaluate(({x,z})=>{
        const g=cirrus.game;
        g.ui.walk.camera.reset();
        Object.assign(g.p,{x,z,moving:0});g.look.set(x,0,z-1.5);g.hero.root.position.set(x,0,z);
      },{x,z});
    }else if(key==='move'){
      await page.keyboard.down('w');
      await page.waitForFunction(()=>cirrus.game.p.z<-.72,null,{timeout:6000});
      await page.keyboard.up('w');await page.waitForTimeout(860);
      assert.equal(await page.locator('#lamp-view').textContent(),'Vista');
    }else if(key==='advance'){
      await page.evaluate(()=>{cirrus.game.time+=5});await tick();return;
    }else if(key!=='first')throw Error('Unknown action '+key);
    await tick();await shot(key);
    if(['map','menu'].includes(key))await click('#walk-close');
    if(errors.length)throw Error(errors[0]);
  }
  // Enter by both doors and use the same travel buttons as a player.
  // The picker can skip around. Problems here would strand a full walk.
  async function journey(){
    assert.equal(s.id,'arrival');
    const records=()=>page.evaluate(()=>JSON.stringify(cirrus.game.account.chart.records));
    const before=await records();
    const stop=async i=>{
      await click('#walk-chart');
      await click('#walk-pages button[data-step="'+i+'"]');
      await tick();
    };
    const go=async(id,i)=>{
      if(i!==undefined)await stop(i);
      const dest=site(id);
      await page.waitForFunction(q=>{
        const a=document.getElementById('lamp-next');
        return !a.hidden&&a.textContent.startsWith(q);
      },dest.title,{timeout:5000});
      await page.locator('#lamp-next').click({timeout:5000});
      s=dest;
      await settled();
      assert.equal(new URL(page.url()).searchParams.get('stage'),s.slug);
    };
    await go('west',3);await go('watch',5);
    await stop(3);await stop(2);
    assert.match(await page.locator('#walk-caption').textContent(),/Both fonts/);
    await go('a',4);await go('gate',3);
    await jump(site('arrival'));
    await go('east',5);await go('tide',5);await go('b',6);await go('gate',3);
    await go('ruler',4);
    assert.equal(await page.evaluate(()=>cirrus.game.world.lay.lampWalk),undefined);
    await click('#walk-chart');
    s=site('hunt');await click('#walk-pages button[data-place="hunt"]');await settled();
    await go('clue',2);
    await stop(2);
    assert.equal(await page.locator('#lamp-next').isVisible(),false);
    for(const x of [-27.9,-2.1,-15])await action('at_'+x+'_-42');
    await go('secret');
    await go('arrival',1);
    await click('#walk-name');
    assert.equal(await page.locator('.lamp-grid [data-visited]').count(),12);
    await click('#walk-close');
    assert.equal(await records(),before);
    console.log('Both branches, fonts, grille, ruler, bounty and all projection circles passed.');
  }
  async function walk(){
    await page.goto(link+'?explore=lamps&stage='+s.slug+'&class='+job+(flags.includes('--stages')?'&stages':''),{waitUntil:'domcontentloaded'});
    await settled();
    if(flags.includes('--stages')){
      await page.waitForSelector('#walk-book[open] .lamp-grid');
      assert.equal(await page.locator('.lamp-grid [data-place]').count(),12);
      await shot('menu');
      await click('#walk-close');
    }
    for(const k of labels)if(k==='journey')await journey();else await action(k);
    if(sightCount){console.log(sightCount+' sightlines');assert.equal(obstructions,0)}
    if(checkCount)console.log(checkCount+' floor samples');
  }
  try{
    if(flags.includes('--firelight'))await checkFirelight(page,link);
    else await walk();
    assert.deepEqual(errors,[]);
  }catch(e){
    console.warn((await page.locator('body').innerText()).slice(0,236));
    await shot('fail').catch(()=>{});throw e;
  }
}finally{
  await browser.close();
  app?.close();
}
