// Fit the sketch without changing the editor file. Socket positions are
// fractions in a room’s own axes, even when its outline is asymmetric.
import { byId, isPath, origin, pin } from '../../editor/plan.js';
import { add, contains, expand, mix, mul, perp, polygon, sub, unit } from '../../editor/geometry.js';
import { levelFrom } from '../../plan_level.js';
import { angle, at } from '../hours/kit.js';

export const scoped=(map,folder,id)=>map?.[folder+'/'+id]??map?.[id];

// The editor uses a centre fallback when a pin falls outside an octagon.
// This can turn just one lane of a matched pair. Start on the drawn line
// and slide each end *along* that line until its full width lands inside.
function land(room,point,forward,half){
  const outline=polygon(room),offset=mul(perp(forward),half+.06);
  const fits=p=>contains(outline,p)&&contains(outline,add(p,offset))&&contains(outline,sub(p,offset));
  if(fits(point))return point;
  const limit=Math.hypot(room.w,room.h);
  for(let i=1;i*.1<limit;i++){
    const q=add(point,mul(forward,-i*.1));
    if(fits(q))return q;
  }
}

function crossing(q,index){
  const a=index.get(q.a.room),b=index.get(q.b.room);
  if(!a||!b)return q;
  const l=expand(a,q.a),r=expand(b,q.b),u=origin(a),v=origin(b);
  // A grazing line can miss the interior altogether. Move both sockets
  // towards their rooms by the same fraction before the next attempt.
  for(let j=0;j<=20;j++){
    const A=j?mix(l,u,j/20):l,B=j?mix(r,v,j/20):r,d=unit(sub(B,A));
    const p=land(a,A,d,q.width/2),t=land(b,B,mul(d,-1),q.width/2);
    if(!p||!t)continue;
    if(p===l&&t===r)return q;
    return {...q,a:pin(a,p),b:pin(b,t)};
  }
  throw Error('No full-width landing for '+q.id);
}

export function fittedPlan(doc,stage,edits){
  const items=doc.items.map(q=>{
    const edit=scoped(edits,stage.folder,q.id);
    // Replace a plan's coarse reserved rectangle with the built object's
    // actual foot. A room author can explicitly retain a zone if needed.
    const base=q.type==='zone'&&q.solid?{...q,solid:false}:q;
    return edit?{...base,...(typeof edit==='function'?edit(doc):edit)}:base;
  });
  const index=byId({items});
  const result={...doc,items:items.map(q=>isPath(q)?crossing(q,index):q)};
  const passage=levelFrom(result).B.find(b=>b.way==='secret');
  if(passage){
    const {A,C,s0,s1}=passage,rad=angle(A,C);
    const [x,y]=at(A,rad,s0+Math.min(3.8,(s1-s0)*.25));
    result.items=result.items.map(q=>q.type==='door'?{...q,x,y,angle:rad*180/Math.PI+90}:q);
  }
  return result;
}
