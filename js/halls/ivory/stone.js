// The gallery of the kneeling guard. Plan coordinates are [x,z] in metres,
// the front of an unturned fitting is south. All heights are local.
import { made } from './made/made.js';
import { at,angle,box2,len,lerp,polar,rad,rod as greyRod,hoop as greyHoop,solid } from '../hours/kit.js';
import { line,curve,roadFrame } from '../hours/west-arcades.js';
export { at,angle,box2,len,lerp,polar,rad,solid,line,curve,roadFrame };
export const rod=made('rod',greyRod),hoop=made('hoop',greyHoop);

export const C={
  bone:0xf3e6c7, chalk:0xe3ded1, white:0xfff2d9, ash:0xb9b6ad, stone:0x959699,
  grey:0x777983, slate:0x555761, depth:0x383842, ink:0x242630, iron:0x42434b,
  steel:0x737586, silver:0xb3b6bc, oak:0x695143, hide:0x433c3c,
  gilt:0xe2bc77, gold:0xb89763, bronze:0x85694b, brass:0xbc8b4e,
  red:0x90333f, velvet:0x712330, hem:0x974957, cloth:0x682736, shadow:0x461e2c,
  coal:0xdc603a, fire:0xffae53, light:0xffdf9a,
};
export const signs=[-1,1], pi=Math.PI;
export const loc=(p,a)=>(u=0,v=0)=>at(p,a,u,v);
export const centre=k=>[k.part.x,k.part.z];
export const mark=(k,id)=>{const q=k.c.lay.items.get(id);return [q.x,q.y];};

// A continuous plinth carries both the visible stone and the obstacle.
// Foot corners, not just the centre, have to stand on this landing.
export const base=made('base',function base(k,p,a,w,d,h=.8,y=0,tone=C.stone,stop=true) {
  const toe=Math.min(.27,h*.31),cap=Math.min(.18,h*.25);
  k.box(p,w,d,y,toe,C.slate,a,'foot');
  k.box(p,w*.96,d*.94,y+toe,h-toe-cap,tone,a);
  k.box(p,w,d,y+h-cap,cap,C.ash,a);
  if(!y&&stop) solid(k,p,w,d,a);
});

export const post=made('post',function post(k,p,a,h,w=3,y=0) {
  // Grouped shafts set into the four corners of a square load-bearing core.
  k.box(p,.67*w,.67*w,y,h,C.stone,a,'pier');
  for(const [b,t,r,c] of [[0,.15,1,C.slate],[.15,.18,.94,C.ash],[.33,.07,.88,C.bronze],
      [h/w-.47,.15,.83,C.ash],[h/w-.32,.085,.917,C.bronze],[h/w-.235,.235,1,C.chalk]])
    k.box(p,r*w,r*w,y+b*w,t*w,c,a);
  for(const s of signs)for(const v of signs) {
    const q=at(p,a,.316*w*s,.316*w*v);
    k.drum(q,.127*w,y+.32*w,h-.73*w,C.ash,8,.107*w,a);
    k.drum(q,.158*w,y+h-.56*w,.15*w,C.gold,8,.17*w,a);
  }
  if(!y)solid(k,p,w,w,a);
});

export const spike=made('spike',function spike(k,p,y,h,w,a=0) {
  k.box(p,w,w,y,.12*h,C.stone,a);
  k.box(p,w*1.09,w*1.09,y+.1*h,.067*h,C.ash,a);
  k.drum(p,.6*w,y+.166*h,h*.835,C.slate,6,.025*w,a);
  k.drum(p,.49*w,y+.235*h,.058*h,C.bronze,6,.47*w,a);
  k.drum(p,.101*w,y+.908*h,.135*h,C.gold,6,.02*w,a);
});

// Two circular arcs share a crown. Their centres lie on the springing
// line, so the intrados leaves each shaft vertically. For a full wall,
// carry the haunches up to the level of the balcony floor.
export const lancet=made('lancet',function lancet(k,l,r,y,rise,w=.8,d=1.32,top=0,tone=C.stone) {
  const m=lerp(l,r,.5),a=angle(l,r),half=len(l,r)/2;
  const run=half-w*.5;
  // A long, low gallery needs an elliptical section. Without this
  // vertical scale its two arcs rise above the deck before meeting.
  const lift=Math.max(rise,run*1.09),scale=rise/lift;
  const R=(run*run+lift*lift)/(2*run);
  const alpha=Math.atan2(lift,R-run),n=half>4?8:5;
  for(const s of signs) {
    const pt=(i,pad)=>{
      const radius=R+pad,phi=Math.acos((R-run)/radius)*i/n;
      return [s*(run-R+radius*Math.cos(phi)),y+scale*radius*Math.sin(phi)];
    };
    for(let j=0;j<n;j++) {
      const u=pt(j,0),v=pt(j+1,0),lo=pt(j,w),hi=pt(j+1,w);
      if(top)k.section(m,a,[u,v,[v[0],top],[u[0],top]],d*.82,C.grey);
      k.section(m,a,[u,v,hi,lo],d,j%3?tone:C.ash);
      k.section(m,a,[pt(j,w*.12),pt(j+1,w*.12),pt(j+1,w*.29),pt(j,w*.29)],d+.22,C.chalk);
      const end=t=>at(m,a,(t[0][0]+t[1][0])/2);
      const p=end([u,lo]),q=end([v,hi]);
      const dy=(v[1]+hi[1]-u[1]-lo[1])*.5,dx=len(p,q);
      k.record(lerp(p,q,.5),Math.hypot(dx,dy)+.03,d,(v[1]+hi[1]+u[1]+lo[1])*.25-w/2,w,
        angle(p,q),tone,'arch',Math.atan2(dy,dx));
    }
    if(top) {
      const pos=at(m,a,s*(half-.25*w));
      k.box(pos,w*.55,d*.82,y,top-y,C.grey,a);
    }
  }
  const crown=y+rise+w*scale/Math.sin(alpha);
  k.section(m,a,[[0,crown-1.52*w],[-.54*w,crown-.36*w],[0,crown+.21*w],[.54*w,crown-.36*w]],
    d+.39,C.ash);
  k.record(m,.85*w,d,crown-1.36*w,1.55*w,a,C.ash,'key');
});

// Cut stained-stone tracery from the open sky. Three lobes and a pair of
// subsidiary lancets leave the broad centre of a tall window unfilled.
export const tracery=made('tracery',function tracery(k,l,r,y,rise,w=.48) {
  const m=lerp(l,r,.5),a=angle(l,r),d=len(l,r);
  const high=rise*.52;
  k.box(m,w,1.08,y,high*.31,C.ash,a);
  for(const q of [l,r])lancet(k,m,q,y+high*.31,high,w,.81);
  const hub=y+rise*.807;
  const R=Math.min(d*.108,rise*.162);
  hoop(k,m,hub,R,w*.44,.94,C.chalk,a,0,360,16);
  rod(k,m,m,hub+R*.9,y+rise+.25,.21,C.ash);
  for(const s of signs)rod(k,at(m,a,s*d*.25),at(m,a,s*R*.72),
    y+high*1.32,hub-R*.61,.23,C.ash);
});

// Banners hang on an iron bar. A folded hem catches the light from either
// side. The two tails are cut to different lengths.
export const banner=made('banner',function banner(k,p,a,y,h=7,w=2.7,tone=C.velvet) {
  const pt=loc(p,a);
  k.box(p,w+.46,.22,y-.12,.22,C.bronze,a,'rail');
  const strip=(u,t,v=0)=>{
    const tail=Math.abs(u-.5)*1.6+(u>.64?.18:0);
    const [x,z]=pt((u-.5)*w+.081*t*t,Math.sin(u*6*pi)*.045*w+v+.28*t*t);
    return [x,k.y+y-t*h*(.82+.18*tail),z];
  };
  const face=(u,v,l,r,t,c)=>{
    const f=[strip(u,l,t),strip(u,r,t),strip(v,r,t),strip(v,l,t)];
    k.batch.face(f,c);k.batch.face(f.reverse(),c,.9);
  };
  const steps=[0,.05,.081,.17,.25,.34,.45,.48,.52,.55,.66,.75,.83,.919,.95,1];
  for(let i=1;i<steps.length;i++){
    const l=steps[i-1],r=steps[i];
    for(const [top,end] of [[0,.34],[.34,.64],[.64,1]])
      face(l,r,top,end,0,i===2||i===14?C.gold:tone);
    if(i>=5&&i<=11)face(l,r,.303,.329,.014,C.gold);
    if(i===8)face(l,r,.16,.34,.014,C.gold);
    if(i===8)face(l,r,.34,.64,.014,C.gold);
  }
});

export const bowl=made('bowl',function bowl(k,p,y,r=1.6) {
  for(const [t,h,R,T,c] of [[-.47,.15,.13,.36,C.gold],[-.32,.33,.37,1,C.iron],
      [0,.098,1.04,1,C.gold],[.09,.05,.88,.82,C.coal]])k.drum(p,r*R,y+t*r,r*h,c,12,r*T);
  const layer=k.layer;k.layer='light';
  for(let j=0;j<6;j++){
    const q=j?polar(p,r*.42,j*72):p;
    k.drum(q,(j?.26:.44)*r,y+.122*r,(j?.42+.36*(j%2):1.04)*r,j?C.fire:C.light,5,.014);
  }
  k.layer=layer;
});

export const brazier=made('brazier',function brazier(k,p,r=1.15,a=0) {
  base(k,p,a,2.08*r,2.08*r,.72*r);
  k.drum(p,.72*r,.69*r,.89*r,C.iron,8,.57*r,a);
  k.drum(p,.74*r,1.39*r,.28*r,C.bronze,8,.57*r,a);
  bowl(k,p,1.96*r,r);
});

export const lamp=made('lamp',function lamp(k,p,top,drop=6,r=1.38) {
  const y=top-drop,joint=y+r*2.18;
  rod(k,p,p,joint,top,.14,C.iron);
  for(let i=0;i<3;i++)rod(k,polar(p,r*.95,i*120),p,y,joint,.086,C.iron);
  k.drum(p,.216,joint-.18,.38,C.gold,8);
  bowl(k,p,y,r);
});

export const rail=made('rail',function rail(k,p,q,y,h=1.42) {
  const L=len(p,q),a=angle(p,q),n=Math.max(1,Math.floor(L/1.47));
  k.bar(p,q,.54,y,.23,C.ash);
  for(let j=0;j<=n;j++)k.box(lerp(p,q,j/n),.29,.36,y+.21,h-.34,C.stone,a);
  k.bar(p,q,.57,y+h-.15,.23,C.chalk);
});

// An upper gallery grows from the same grid as its ground arcade.
export const arcade=made('arcade',function arcade(k,pts,opts={}) {
  const {spring=12,rise=8,w=3,y=0,d=w*.72,balcony=false,lights=false,flags=false,
    fret=false,ends=true,peaks=false}=opts;
  const top=y+spring+rise+w*.63;
  const angleAt=i=>i===0?angle(pts[0],pts[1]):i===pts.length-1?angle(pts[i-1],pts[i]):angle(pts[i-1],pts[i+1]);
  for(const [i,p] of pts.entries()) {
    const a=angleAt(i);
    if(ends||i&&i<pts.length-1) {
      post(k,p,a,spring,w,y);
      if(flags && (i%2===0||pts.length===2)) {
        const offset=typeof flags==='number'?flags:1;
        const yaw=offset>0?a:a+pi;
        banner(k,at(p,yaw,0,w*.43),yaw,y+spring-.33,Math.min(spring*.73,9),w*.83);
      }
      if(peaks)spike(k,p,y+spring-.09,rise+5.5,w*.81,a);
    }
    if(!i)continue;
    const l=pts[i-1];
    lancet(k,l,p,y+spring,rise,w*.37,d,balcony?top:0);
    if(fret)tracery(k,l,p,y+spring,rise,Math.min(.49,w*.16));
    if(lights && (lights===true||i%2===1))lamp(k,lerp(l,p,.5),y+spring+rise+.27,Math.min(10,rise+.53));
    if(balcony) {
      k.bar(l,p,d+1.14,top-.31,.62,C.ash);
      k.bar(l,p,d+1.19,top-.49,.17,C.bronze);
      rail(k,l,p,top+.31);
    }
  }
  if(balcony)arcade(k,pts,{y:top+.31,spring:6,rise:rise*.82,w:w*.8,peaks,fret:true});
});

export const archway=made('archway',function archway(k,what,l,r,a,b,opts={}) {
  arcade(k,[l,r],opts);
  k.fit?.openings.push({what,a,b,left:l,right:r});
});
export function gate(k,id,atEnd=false,back=4,opts={}) {
  const b=k.c.lay.road(id),{a,pt,L}=roadFrame(b);
  const t=atEnd?L+back:-back,half=opts.span?opts.span/2:b.w+2.4;
  archway(k,id,pt(t,-half),pt(t,half),pt(t-4),pt(t+4),opts);
}

// A 6 m runner with narrow orphreys and worn edges. Shrink each
// ragged piece inwards from the selvage so nothing hangs over the deck.
export const runner=made('runner',function runner(k,p,q,width=6,y=.025,worn=true) {
  const d=len(p,q),a=angle(p,q),pt=loc(p,a),w=width*.5;
  const n=Math.max(3,Math.ceil(d/1.29));
  k.box(pt(d/2),d,2*w-.78,y,.006,C.red,a,'cloth');
  for(const s of signs) {
    const edge=i=>pt(i*d/n,s*(w-(worn&&i>0&&i<n?((i*373+s*9)%19===7?.368:(i*431+s*9)%13*.019):0)));
    const inside=i=>pt(i*d/n,s*(w-.39));
    for(let j=0;j<n;j++){
      const v=edge(j),b=edge(j+1),l=inside(j),r=inside(j+1);
      k.slab([l,r,b,v],y,.006,C.velvet);
      const tip=lerp(v,l,.71),end=lerp(b,r,.71);
      k.bar(tip,end,.082,y+.006,.004,C.gold);
    }
    k.bar(pt(0,(w-.56)*s),pt(d,(w-.56)*s),.1,y+.006,.004,C.hem);
  }
  for(let i=0;i<Math.floor(d/14);i++){
    const mid=(i+.5)*d/Math.floor(d/14);
    const ring=[pt(mid-1.37),pt(mid,-.74),pt(mid+1.37),pt(mid,.74)];
    for(let n=0;n<4;n++)k.bar(ring[n],ring[(n+1)%4],.088,y+.006,.004,C.hem);
  }
});

export const carpetBridge=made('carpetBridge',function carpetBridge(k,b) {
  k.run(b,0,6,C.red);
  for(const s of signs) {
    k.run(b,s*2.78,.41,C.velvet,.028);
    k.run(b,s*2.7,.097,C.gold,.034);
  }
});

export const grate=made('grate',function grate(k,p,a,w=4,d=3) {
  k.box(p,w,d,.022,.006,C.depth,a);
  const n=Math.floor(w/.36);
  for(let i=0;i<n;i++)k.box(at(p,a,((i+.5)/n-.5)*w),.117,d,.028,.006,C.grey,a);
  for(const s of signs) {
    k.box(at(p,a,s*w/2),.24,d+.26,.03,.007,C.iron,a);
    k.box(at(p,a,0,s*d/2),w,.24,.03,.007,C.iron,a);
  }
});
