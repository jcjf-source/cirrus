// Run with node tools/armoury/build.mjs. The guide embeds its media and the
// game's own item, skill, chart and Sandbox rules for use without a server.
import fs from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATH_SETS } from '../../js/set_catalogue.js';
import { sealSource } from '../../js/path_art.js';
import { setSource } from '../../js/set_art.js';
import { PATHS } from '../../js/paths.js';
import { huntSite } from '../../js/set_hunts.js';
import { regalia } from '../../js/regalia.js';
import { itemsFor } from '../../js/items.js';
import { LAB_BOSSES,LAB_ENEMIES,LAB_SUNS,labPatronName } from '../../js/lab_targets.js';
import { LAB_WEAPON,LAB_CRITS } from '../../js/lab_hits.js';
import { PATRONS } from '../../js/roster.js';
import { labSetup } from '../../js/lab_model.js';
import { labSuit,labSlot,labOptions } from '../../js/lab_gear.js';
import { realmById } from '../../js/realms.js';
import { lessonFor } from '../../js/lab_lessons.js';
import { lessonGoal } from '../../js/path_coach.js';
import { labTargetName } from '../../js/lab_targets.js';
import { TRAITS,skillsFor } from '../../js/data.js';
import * as D from '../../js/data.js';
import { FRAGMENTS,compatible,fragmentInfo,omenName } from '../../js/fragments.js';
import { MILESTONES } from '../../js/paths.js';
import { STAR_LINKS,TALENTS,ARMS,starArm,starNear,starPath,starStep,starRefund } from '../../js/stars.js';
import { skillArt,formArt,itemArt,glyph } from '../../js/icons.js';
import { suggestedRoute,purchaseOrder } from '../../js/star_guides.js';
import { starCrest } from '../../js/star_preview.js';

process.chdir(dirname(fileURLToPath(import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const data=(f,mime='image/webp')=>'data:'+mime+';base64,'+fs.readFileSync(f).toString('base64');
const art=f=>data('../../art/'+f);
const font=f=>data('../../art/fonts/gowun-'+f+'-normal.woff2','font/woff2');
const classes={gladiator:'Gladiator',huntsman:'Huntsman',penitent:'Penitent'};
const names={castellan:['Guard the keep','Carry the lance'],bloodletter:['Shatter a rose','Harvest with a swing'],revenant:['Time the eclipse','Lead the lanterns'],gaoler:['Brand a captive','Aim the return'],marksman:['Shoot from afar','Fight up close'],falconer:['Pin a flight path','Raise a perch'],cantor:['Ring a third chord','Sing on the move'],martyr:['Recall the shards','Roll through the relic'],inquisitor:['Pass sentence','Collect at range']};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const roster=Object.entries(PATHS).flatMap(([job,paths])=>Object.entries(paths).map(([path,p])=>{
 const pair=PATH_SETS.filter(s=>s.path===path);
 const kit=itemsFor({job});
 return {path,job,seal:sealSource(path),name:p.name.replace(/^The /,''),summary:p.summary,opening:p.opening,main:p.tip,
   overlap:kit.SLOTS[pair[0].pieces.find(a=>pair[1].pieces.some(b=>a.slot===b.slot)).slot],
   pair:pair.map((s,i)=>{
     const art=angle=>data('outfits/'+s.id+'-'+angle+'.webp');
     const {cape,trim,vein}=regalia(s.id);
     const template=mix=>labSetup({build:{path,level:40,il:23,recipes:labSuit({job},s.id,23,mix)},target:{type:'pack',tier:7}});
     const primary=template(false);
     const drill=lessonFor(s.id), aim=drill.setup.target;
     const school=skillsFor(s), namesOfMoves={attack:job==='gladiator'?'Swing':job==='huntsman'?'Shoot':'Swing bell',move:'Move',dodge:'Roll'};
     const lesson={setup:drill.setup,enemy:labTargetName(aim),goal:lessonGoal(s.id),
       steps:drill.steps.map(([k,text])=>[namesOfMoves[k] || school[k].name,text])};
     return {lesson,id:s.id,name:s.name,headline:names[path][i],hint:s.hint,metric:s.metric,four:s.four,variant:s.variant,rows:s.rows,crest:setSource(s.id),
       tones:[cape.dark,cape.light,trim,vein].map(hex),back:art('back'),front:art('front'),setup:primary,mix:template(true).build.recipes,
       pieces:s.pieces.map(item=>({name:item.name,slot:kit.SLOTS[item.slot],icon:setSource(s.id,item.slot),
         shelf:huntSite(s,item,'shelf').name,orchards:huntSite(s,item,'orchards').name}))};
   })};
}));
const bosses=LAB_BOSSES.map(b=>({id:b.id,name:b.name,realm:realmById[b.node.realm].name}));
const enemies=LAB_ENEMIES.map(({id,name,champion})=>({id,name,champion}));
const traits=TRAITS.map(({id,name})=>({id,name}));
// The benchmark snapshot uses comma-free IDs, metric labels and numbers.
// Reject an unexpected format instead of quietly shifting the columns.
const [header,...rows]=read('../../docs/playtest/field-tests.csv').trim().split(/\r?\n/);
const columns=header.split(',');
const results=rows.map((row,i)=>{
 const fields=row.split(',');
 if(fields.length!==columns.length||row.includes('"'))throw Error('Unexpected benchmark row '+(i+2));
 const r=Object.fromEntries(columns.map((key,j)=>[key,fields[j]]));
 const encounters={pascal_extended:'long',pascal_mortal:'risk'};
 const activations=['one','two'].filter(k=>r['Set_'+k]).map(k=>[r['Set_'+k],Number(r['Activations_'+k])]);
 return {
   full:r.Complete_set||undefined, count:r.Four_piece_count===''?null:Number(r.Four_piece_count),
   first:r.First_effect_seconds===''?null:Number(r.First_effect_seconds),
   path:r.Path,l:Number(r.Level),t:encounters[r.Encounter]||r.Encounter,b:r.Outfit,
   seed:Number(r.Seed),dps:Number(r.DPS),time:Number(r.Seconds),result:r.Result,activations,
 };
});
if(results.length!==1278)throw Error('Expected the 1,278-run playtest snapshot');
const images=['new-720','labgear','labboss','lab-pascal','play-marksman','lab-empty','labpreview','labskills','statslab','labmanual','play-compared','play-timeline','topic-first-keys','labstars','labscale','paced-pascal','play-hit-log','play-lesson-timeline'].map(s=>data('screens/'+s+'.webp'));
const patrons=Object.entries(PATRONS).map(([id,text])=>[id,labPatronName(id),text]);
const suns=Object.entries(LAB_SUNS).slice(0,4);
const embeddedSrc=src=>src.startsWith('data:')?src:data('../../'+src);
const atlas={links:STAR_LINKS,order:D.ORDER,levels:MILESTONES,keys:D.ORDER.map(x=>D.SKILLS[x].key),books:{},paths:{},near:Object.fromEntries(Object.keys(TALENTS).map(k=>[k,starNear(k)]))};
for(const [job,group] of Object.entries(PATHS)){
 D.selectClass({job});
 const nodes=Object.fromEntries(Object.entries(TALENTS).map(([k,n])=>[k,{
  x:n.x,y:n.y,name:n.name,text:n.text,crown:!!n.crown,key:!!n.key,
  kind:n.crown?'Crown':n.key?'Keystone':n.big?'Bright star':k==='root'?'Centre':'Star',
  arm:ARMS[starArm(k)]||'',art:n.crown?embeddedSrc(starCrest(k)):null
 }]));
 const skills=Object.fromEntries(D.ORDER.map(slot=>{
  const s=D.SKILLS[slot];
  const forms=[{id:'',name:'Original',text:s.text},...s.mods].map(m=>{
    const src=((m.id&&formArt(m.id)) || skillArt(slot,{job,mods:m.id?{[slot]:m.id}:{}})).match(/src="([^"]+)"/)[1];
    return {id:m.id,name:m.name,text:m.text,tech:!!m.technique,icon:embeddedSrc(src),tip:m.tip||''};
  });
  return [slot,{name:s.name,level:s.lvl,forms}];
 }));
 const gems=Object.keys(FRAGMENTS).map(id=>({id,name:omenName(id),...fragmentInfo({job},id),slots:D.ORDER.filter(slot=>compatible(id,slot,{job}))}));
 atlas.books[job]={nodes,skills,gems};
 for(const [key,p] of Object.entries(group))atlas.paths[key]={route:suggestedRoute(key),talents:p.talents};
}
D.selectClass();
const core=[starPath,starStep,starRefund,purchaseOrder].map(f=>f.toString()).join('\n');
console.log('Skills',atlas.keys,'forms',Object.values(atlas.books).map(b=>Object.values(b.skills).reduce((n,s)=>n+s.forms.length,0)));
const gearArt={};
const addIcon=markup=>{
 const src=markup.match(/src="([^"]+)"/)?.[1];
 if(src&&!src.startsWith('data:')&&!gearArt[src])gearArt[src]=embeddedSrc(src);
};
addIcon(glyph('gear'));
for(const job of Object.keys(PATHS)){
 D.selectClass({job});
 for(const slot of Object.keys(D.SLOTS))for(const option of labOptions({job},slot)){
  const {item}=labSlot({job},slot,{key:option.key,il:23});
  if(item)addIcon(itemArt(slot,item.base,item.rarity===3&&item.myth,item.set));
 }
}
D.selectClass();
console.log('Embedded',Object.keys(gearArt).length,'additional item illustrations.');
const database={gearArt,atlas,classes,roster,bosses,enemies,traits,results,images,patrons,suns,weapons:LAB_WEAPON,crits:LAB_CRITS};
// Import only Cirrus's rules and item tables. Give every dependency a local
// module specifier, so the browser needs no network, bundler or service worker.
const scripts={};
function takeRules(name){
 const key='cirrus/'+name;
 if(!(key in scripts)){
  scripts[key]='';
  if(!/^[a-z_]+\.js$/.test(name))throw Error(name);
  const module=read('../../js/'+name).replace(/(\bfrom\s*['"])\.\/([a-z_]+\.js)(['"])/g,(_,start,dep,end)=>start+takeRules(dep)+end);
  if(/\bfrom\s*['"]\.\//.test(module))throw Error(name);
  scripts[key]='data:text/javascript;base64,'+Buffer.from(module).toString('base64');
 }
 return key;
}
takeRules('lab_exchange.js');
takeRules('lab_model.js');
takeRules('lab_rolls.js');
const ruleMap=JSON.stringify({imports:scripts});
const loader=[
 'import {labSetup,labSheet,inLabBook} from "cirrus/lab_model.js";',
 'import {labOptions,labSlot,labRoll} from "cirrus/lab_gear.js";',
 'import {itemsFor,TEMPER_MAX,RARITY} from "cirrus/items.js";',
 'import {readSetup} from "cirrus/lab_exchange.js";',
 'import {rollPanel,editRoll,updateRoll} from "cirrus/lab_rolls.js";',
 'loadGameRules({labSetup,labSheet,labOptions,labSlot,labRoll,itemsFor,TEMPER_MAX,RARITY,readSetup,rollPanel,editRoll,updateRoll,inLabBook});'
].join('\n');
const styles=read('folio.css').replace('FONT_TITLE',font('batang-latin-700')).replace('FONT_COPY',font('dodum-latin-400')).replace('STONE',art('ui/marble.webp')).replace('SKY',art('veil-voyage.webp'));
const legal=['gowun-batang','gowun-dodum'].map(name=>'\n/*! '+read('../../art/fonts/'+name+'.OFL.txt').replaceAll('*/','* /')+' */\n').join('');
const page=read('folio.html').replace('GAME_LOGO',art('ui/logo.webp')).replace('STYLE_HERE',()=>styles+read('forge.css')+read('skills-page.css').replace('VAULT',art('ui/star-vault.webp'))+legal)
 .replace('MAP_HERE',()=>ruleMap).replace('LOADER_HERE',()=>loader).replace('DATA_HERE',()=>JSON.stringify(database).replaceAll('<','\\u003c')).replace('SCRIPT_HERE',()=>read('folio.js').replace('ATLAS_MODULE',()=>core+'\n'+read('skills-page.js')+'\n'+read('forge.js')));
const out='../../Cirrus-armoury.html';
fs.writeFileSync(out,page);
console.log('Built Cirrus-armoury.html with',results.length,'runs.');
