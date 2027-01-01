// The last landing is a second, deeper look into the spiral visible
// under the Witnesses. The room and the hidden descent share one axis.
import { H, at, rad, angle, polar, box2, lerp, rod, numeral } from './kit.js';
import { luminous } from './zenith-instruments.js';
import { race } from './zenith-works.js';
import { thresholdGlow } from './zenith-radiance.js';

const rim=6.52, steps=52, nosing=.72;

// Square on the outside, bored through to the bottom course on the
// inside. Stop each stone at the shaft wall, including the corner flags.
export function shaftBed(k){
  const room=k.part,p=[room.x,room.z],P=room.outline;
  k.fit?.decks.push({P,y:k.y});
  k.c.keel(k,p,P,26);
  const corner=(t,s=1)=>{
    const r=rad(t);
    return polar(p,22*s/Math.max(Math.abs(Math.cos(r)),Math.abs(Math.sin(r))),t);
  };
  const inner=t=>polar(p,rim,t);
  for(let j=0;j<72;j++){
    const a=j*5,b=a+5;
    for(const [low,high,y,h,c] of [[.75,.89,-13.82,8.32,H.slate],
      [.89,.978,-5.5,3.71,H.base],[.978,1,-1.79,.38,H.bronze],
      [1,.998,-1.41,.96,H.pale],[.998,1,-.45,.39,H.seam]]){
      const course=s=>[inner(a),corner(a,s),corner(b,s),inner(b)];
      k.slab(course(low),y,h,c,course(high));
    }
    const edge=(t,s)=>lerp(inner(t),corner(t),s);
    for(let i=0;i<4;i++){
      const q=(t,r)=>edge(t,(i+r)/4);
      k.slab([q(a,.001),q(a,.997),q(b-.029,.997),q(b-.029,.001)],
        -.062,.062,[H.marble,0xe2d9c7,0xdad1c1,0xe2d5bf][(i*3+j*7)%4]);
    }
  }
  k.drum(p,6.87,-14.06,.36,H.ink,48);
  race(k,p,rim+.08,.19,-13.81,13.71,H.shade,72);
  k.layer='crystal';
  k.drum(p,rim+.013,-.086,.086,0x8eadb9,72);
  k.layer='deck';
}

// A full turn of thirteen flights of four steps, then a final quarter
// disappearing under the first flight. The glow follows the tread faces.
function winding(k,p,start){
  const dt=360/steps,rise=.154,from=-.174;
  k.drum(p,1.716,-13.83,13.66,H.dark,32);
  // The ribs carry the outer edge of the flight. Small slits of light
  // in the reveals show its depth even when the brass nosings turn away.
  for(let j=0;j<13;j++){
    const t=start+(j+.5)*360/13,q=polar(p,6.37,t);
    k.slab(box2(q,.421,.27,rad(t)),-13.8,13.68,H.ink);
    k.slab(box2(q,.278,.34,rad(t)),-13.8,13.68,H.bronze);
    const h=Math.min(3.74,rise*(4*j+2)-.77);
    if(h>0)luminous(k,()=>k.slab(box2(q,.106,.356,rad(t)),-.73-h,h,0xffd986));
  }
  race(k,p,6.44,.31,-.53,.18,H.bronze,104);
  race(k,p,6.43,.316,-.41,.046,H.gold,104);
  race(k,p,6.44,.31,-4.84,.19,H.brass,104);
  for(let j=0;j<65;j++){
    const t=start+j*dt,y=from-rise*j;
    const pt=(r,u)=>polar(p,r,t+u*dt);
    k.ring(p,6.47,4.86,y-.313,.313,j%4?H.stone:H.pale,t,t+dt,2);
    k.bar(pt(1.75,.86),pt(6.38,.86),.091,y,.024,H.brass);
    // A bronze stringer winds around the central spindle. Tall lamps
    // only start where their caps fit completely under the cover.
    rod(k,pt(1.79,0),pt(1.79,1),y-.028,y-.028-rise,.17,H.bronze);
    if(j%4===0){
      luminous(k,()=>k.bar(pt(2.18,nosing),pt(6.36,nosing),.118,y+.001,.018,0xffdb83));
      if(j){
        const q=pt(1.986,.37);
        k.drum(q,.122,y,.469,H.bronze,10);
        luminous(k,()=>k.drum(q,.146,y+.465,.162,0xffdfa4,10));
      }
    }
    if(j>=5){
      k.drum(pt(1.79,0),.061,y,.782,H.brass,8);
      rod(k,pt(1.79,0),pt(1.79,1),y+.761,y+.761-rise,.092,H.brass);
    }
  }
}

export function shaftFace(k,p,door,a){
  const towards=90+angle(p,door)*180/Math.PI;
  // Centre the first luminous nosing on the door slit and its sill.
  winding(k,p,towards-nosing*360/steps);
  // The gold dashes in the chapter line up with the lighting ribs below.
  // Recess the two broad bands beneath the fine circles of brass.
  race(k,p,6.82,.46,.009,.011,H.bronze,104);
  race(k,p,9.48,2.31,.009,.011,H.shade,104);
  for(const [r,w,c] of [[6.71,.117,H.gold],[7.04,.093,H.brass],[9.58,.26,H.brass],
    [9.84,.084,H.bronze],[10.12,.079,H.brass],[10.93,.089,H.bronze]])
    race(k,p,r,w,.019,.011,c,104);
  for(let j=0;j<13;j++){
    const t=towards+j*360/13;
    const pt=(u,r)=>at(p,rad(t),u,-r);
    if(j===0){
      // The exit socket is the junction of the sill and the first step.
      k.bar(pt(0,6.48),pt(0,10.87),.38,.028,.01,H.bronze);
      luminous(k,()=>k.bar(pt(0,6.48),pt(0,10.87),.161,.038,.009,0xffdf92));
      for(const s of [-1,1])for(const d of [0,1.17]){
        k.bar(pt(s*.99,8.09+d),pt(s*.13,7.41+d),.178,.032,.009,H.gold);
      }
      continue;
    }
    for(const s of [-1,1]){
      k.slab([pt(0,7.26),pt(s*.61,8.33),pt(0,9.21)],.034,.009,s<0?H.brass:H.bronze);
      k.box(pt(s*.97,8.36),.183,1.09,.032,.009,H.brass,rad(t));
    }
    k.drum(pt(0,8.33),.194,.042,.018,H.ink,12);
    luminous(k,()=>k.drum(pt(0,8.33),.107,.059,.012,0xffdf8b,12));
    for(let b=-2;b<=2;b++){
      const deg=t+b*360/65;
      k.box(polar(p,10.47,deg),b?.092:.194,b?.337:.721,.027,.01,H.bronze,rad(deg));
    }
  }
  // Clear glass between five narrow radial braces. A small boss keeps
  // the numeral upright when approached along the flight from the dial.
  for(let i=0;i<5;i++){
    const t=towards+(i+.5)*72;
    k.bar(polar(p,1.79,t),polar(p,6.53,t),.133,.009,.028,H.bronze);
    k.bar(polar(p,1.79,t),polar(p,6.53,t),.052,.037,.009,H.brass);
  }
  k.drum(p,2.07,.002,.052,H.bronze,40);
  k.drum(p,1.91,.054,.022,H.ink,40);
  race(k,p,1.85,.067,.077,.009,H.brass,40);
  numeral(k,p,13,1.28,a,.082,H.gold);
  // The crack in the lock lights a tapered threshold up to the dial.
  const edge=(u,v)=>at(door,a,u,v);
  const panel=w=>[edge(-w,.41),edge(w,.41),edge(w*.559,4.33),edge(-w*.559,4.33)];
  k.slab(panel(5.18),.003,.009,H.brass);
  k.slab(panel(4.91),.013,.009,H.shade);
  for(const s of [-1,1]){
    k.bar(edge(s*3.96,.47),edge(s*2.21,4.29),.118,.023,.01,H.brass);
    for(let i=0;i<3;i++)k.bar(edge(s*2.94,1.29+i*.92),edge(s*.43,2.08+i*.92),.114,.023,.01,H.brass);
  }
  luminous(k,()=>k.bar(edge(0,.28),polar(p,10.87,towards),.161,.038,.009,0xffdf92));
  thresholdGlow(k,edge(0,1.31),.051,a,3.4);
  thresholdGlow(k,polar(p,6.49,towards),.056,a,2.21);
}

// Pick out the mouth of the real staircase at the rim of the upper
// clock. Bright nosings distinguish the treads from the landings.
export function shaftRunner(k,b) {
  const a=angle(b.A,b.C),facing=a+Math.PI/2;
  const [[l,r,y],[start,end,top,base]]=b.parts;
  const q=(x,t)=>at(b.A,a,t,x),centre=q(0,(l+r)*.5);
  for(const s of [-1,1]){
    k.run(b,s*3.45,.984,H.shade);
    for(const w of [2.96,3.94])k.run(b,s*w,.104,H.brass,.031);
    k.run(b,s*3.46,.075,H.gold,.031);
  }
  k.drum(centre,2.846,y+.006,.013,H.bronze,40);
  k.drum(centre,2.684,y+.019,.008,H.ink,40);
  race(k,centre,2.562,.077,y+.027,.009,H.gold,40);
  numeral(k,centre,13,1.983,facing,y+.029,H.gold);
  for(const s of [-1,1]){
    for(const d of [-1,1])k.bar(q(s*1.81,r-1.18+d*.168),q(0,r-.53+d*.168),.129,y+.012,.011,H.bronze);
  }
  for(let j=0;j<b.steps;j+=5){
    const t=start+(end-start)*(j+.688)/b.steps;
    const level=top+(base-top)*(j+.5)/b.steps;
    luminous(k,()=>k.bar(q(-2.91,t),q(2.91,t),.091,level+.007,.012,0xffd982));
  }
  // A sight line between the two descending margins resumes on the
  // flat lower bridge and passes exactly under the three gate pivots.
  k.bar(q(0,end),q(0,b.s1),.309,base+.003,.01,H.bronze);
  k.bar(q(0,end),q(0,b.s1),.103,base+.013,.008,H.gold);
}
