// The sorting walks turn around their courts. The heavy arches follow
// chords between radial columns. The light marble rail and the nose of
// the gallery above them follow the tighter, continuous inner curve.
import { H, at, rad, polar, angle, len, lerp, rod, hoop, turn, clock, column } from './kit.js';
import { axes, archTop, course, pinnacle } from './east-frame.js';
import { rail } from './west-arcades.js';

const east=Math.PI/2;

// On the inner edge the handrail turns in three short lengths per bay.
// A square plinth, or the return rail at the end, closes every run.
function galleryEdge(k,point,i,y,depth){
  const rim=(u,d=depth-.29)=>point(i+u,d);
  for(let j=0;j<3;j++){
    const u=j/3,v=(j+1)/3;
    for(const [d,back,h,b,c] of [
      [depth-.52,-1.34,-.967,.464,H.stone],
      [depth-.34,-1.56,-.505,.137,H.brass],
      [depth,-1.62,-.369,.369,H.marble],
      [depth-.026,depth-.562,0,.173,H.stone],
      [depth-.076,depth-.508,1.09,.145,H.marble],
      [depth-.034,depth-.557,1.23,.074,H.white],
    ]){
      const p=rim(u,(d+back)/2),q=rim(v,(d+back)/2);
      k.slab([rim(u,d),rim(u,back),rim(v,back),rim(v,d)],y+h,b,c);
      k.record(lerp(p,q,.5),len(p,q),d-back,y+h,b,angle(p,q),c,'balcony');
    }
  }
  for(let j=1;j<10;j++){
    const p=rim(j/10),a=angle(rim((j-.5)/10),rim((j+.5)/10));
    turn(k,p,y,[[.17,.133,H.marble],[.304,.158,H.marble],[.657,.081,H.marble],
      [.921,.116,H.pale],[1.094,.146]],6,a);
  }
  rail(k,rim(0,-1.27),rim(1,-1.27),y,1.086);
}

// A set of shelf brackets under the projecting walk bears on the
// same capitals as the arches, directly below each messenger.
function cantilever(k,p,a,y,d){
  const f=axes(p,a);
  k.section(p,a+east,[[.37,y-3.62],[1.03,y-3.62],[1.28,y-2.98],
    [d-1.04,y-1.44],[d-.57,y-1.32],[d-.57,y-.92],[.37,y-.92]],.811,H.pale);
  rod(k,f(0,1.002),f(0,d-.837),y-3.231,y-1.306,.114,H.brass,.847);
  k.box(f(0,.94),1.11,.51,y-3.69,.285,H.white,a);
}

// Measure the four bases, the two vaults and the inside of the gallery
// from a single set of bearings. "upper" gives the springers that still
// carry a second arch. Past them the railing returns around the landing.
export function sortingWalk(k,{centre,radius,start,end,count,sill,depth,upper,figures},messenger){
  const step=(end-start)/count,bearing=i=>start+step*i;
  const point=(i,d=0)=>polar(centre,radius-d,bearing(i));
  const bays=[],head=sill+10.04;
  for(let i=0;i<=count;i++){
    const p=point(i),a=rad(bearing(i)),span=len(p,point(i+1));
    const roof=i>=upper[0]&&i<=upper[1];
    const shaft=sill-1.53-span*.434;
    column(k,p,shaft,.841,0,a);
    k.box(p,1.53,1.917,shaft,sill-shaft-.846,H.pale,a);
    cantilever(k,p,a,sill,depth);
    const front=point(i,depth-.29);
    k.box(front,.824,.764,sill-.183,1.438,H.marble,a);
    k.box(front,.94,.823,sill+1.249,.15,H.white,a);
    if(figures.includes(i)){
      const dir=figures[0]===i?1:-1;
      messenger(k,front,a+dir*.236,sill+1.399,dir);
    }else k.drum(front,.231,sill+1.399,.22,H.brass,8,.118,a);
    if(i===0||i===count)rail(k,front,point(i,-1.27),sill,1.186);
    if(roof){
      column(k,p,5.968,.536,sill,a);
      k.box(p,1.19,1.64,sill+5.963,4.105,H.pale,a);
      course(k,p,a,head-.135,1.873,2.215,.563);
      if(i===upper[0]||i===upper[1])pinnacle(k,p,head+.428,.9,a);
    }
    if(i===count)continue;
    const q=point(i+1),mid=lerp(p,q,.5),b=angle(p,q),f=axes(mid,b);
    const high=roof&&i<upper[1];
    archTop(k,mid,b,span,sill-.934,1.727,span*.434,1.682);
    galleryEdge(k,point,i,sill,depth);
    if(high){
      archTop(k,mid,b,span,head-.412,1.34,3.018,1.41);
      course(k,mid,b,head-.435,span+.269,1.974,.57);
    }
    bays.push({p:mid,f,a:b,span,high,head});
  }
  return bays;
}

// The watch hangs clear of the masonry from a fork projecting out of
// the keystone. The second eye is on the watch case, below the swivel.
export function departure(k,bay,top,drop,r,hour){
  const {f,a}=bay,arm=f(0,1.517),y=top-drop;
  rod(k,f(0,.19),arm,top-.278,top-.278,.181,H.bronze,.209);
  rod(k,f(0,.65),arm,top-.733,top-.278,.094,H.brass);
  k.box(arm,.327,.372,top-.442,.273,H.gold,a);
  rod(k,arm,arm,top-.423,y+r+.309,.098,H.bronze);
  hoop(k,arm,y+r+.162,.231,.083,.091,H.brass,a,0,360,12);
  k.box(arm,.284,.229,y+r-.13,.226,H.bronze,a);
  clock(k,arm,y,r,a,false,hour,165);
}
