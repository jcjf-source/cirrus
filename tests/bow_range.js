import * as D from '../js/data.js';
import { fresh } from '../js/saves.js';
import { bowSlot, HUNT } from '../js/hunting_skills.js';
import { Falconry } from '../js/falconry.js';

export const ground = { clampPos(p) { return p; } };
export const origin = {x:0,z:0};
export const foe = (x,z) => ({x,z,r:.45,kind:'mob'});
// Exercise actual casts, movement and flight resolution without a renderer.
export function range(...targets) {
  D.selectClass({job:'huntsman'});
  const hits=[], events=[], marks=[];
  const s=fresh('huntsman'), p={x:0,z:0,combo:0,comboT:0,um:70,inv:0,leaps:2,cds:{}};
  const g={
    s, p, st:D.statsOf(s.gear,s.talents,8), world:ground, time:0, foes:targets,
    in:{touch:false,ground:{x:0,z:8},mx:0,my:0}, hero:{face:0,drawBow(){}},
    fx:{ring(){}, sparks(){}, star(){}, dashAway(){}}, shake(){},
    near(x,z,r,fn) {for (const e of targets) if (Math.hypot(e.x-x,e.z-z)<r+e.r) fn(e);},
    hit(e,mult,options){hits.push({e,mult,...options});return true;},
    pay(){}, cdOf(id){return HUNT[id].cd;}, onSkill(){}, onCaught(){}, onFire(){},
    onLand(){events.push('land');}, bleed(e){e.bleeding=true;}, worn(){return false;},
  };
  const q = new Falconry(g, {clear(){},draw(){}}, {swingTargets:()=>targets,strikeScenery:(_,x,z)=>marks.push({x,z})});
  const tick = (dt=.4) => {g.time+=dt;q.update(dt);};
  const fire = (action,mod) => {
    const slot=bowSlot(action);
    if (mod) s.mods[slot]=mod;
    q.start(slot,1,false);
    const a=p.act;
    a.fired=true;
    q.fire(a);
    return a;
  };
  return {s,p,q,g,hits,events,marks,tick,fire};
}
