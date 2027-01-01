// The split runs from the two o'clock spoke to the cellar. The same
// broken spoke, fin and bronze staple identify it after the descent.
import {made} from './made/made.js';
import {W,at,point,rad,sides,rod,hoop,motion,solid,plinth,pier,finial,rib,bowl} from './stone.js';
import {shard} from './ice.js';

export const rose=made('rose',function rose(k,p,a,y,r,broken=true,warm=false){
  const rim=warm?W.gold:W.quartz;
  const face=(t,d)=>[Math.sin(rad(t))*d,y+Math.cos(rad(t))*d];
  const bar=(t,v,u,w,c,off=0)=>{
    const [x,h]=face(t,v),[X,H]=face(t,u);
    rod(k,at(p,a,x,off),at(p,a,X,off),h,H,w,c,.077*r);
  };
  for(const [R,w,d,c] of [[1,.13,.201,W.granite],[.99,.035,.23,W.snow],[.91,.031,.234,W.gold],
    [.81,.022,.11,rim],[.29,.046,.136,rim],[.175,.037,.127,W.bronze]]){
    hoop(k,p,y,r*R,r*w,r*d,c,a,0,360,48);
  }
  const petals=warm?18:12;
  for(let j=0;j<petals;j++){
    const t=j*360/petals,end=t+360/petals;
    const lost=broken&&j===2;
    if(!lost&&!warm){
      k.section(p,a,[face(t,r*.16),face(t,r*.91),face((t+end)*.5,r*.91),
        face(end,r*.91),face(end,r*.16)],r*.044,j%2?W.deep:W.blue);
    }
    if(!lost)bar(t,r*.15,r*.92,r*.028,rim);
    else{
      bar(t,r*.145,r*.372,r*.033,W.bronze,.052*r);
      bar(t,r*.743,r*.903,r*.032,W.bronze,.041*r);
    }
    if(warm||lost)continue;
    const [x,h]=face((t+end)*.5,r*.643);
    const q=at(p,a,x,.024*r);
    hoop(k,q,h,r*.159,r*.022,r*.073,rim,a,0,360,16);
    for(const s of sides){
      const [x1,y1]=face((t+end)*.5+13*s,.59*r),[x2,y2]=face((t+end)*.5,.255*r);
      rod(k,at(p,a,x1),at(p,a,x2),y1,y2,r*.019,rim,r*.088);
    }
  }
  const core=Array.from({length:24},(_,i)=>face(i*15,r*.144));
  k.section(p,a,core,r*.121,warm?W.fire:W.frost);
  if(broken){
    const [x,h]=face(60,r*.91);
    rod(k,at(p,a,x,.09*r),at(p,a,r*1.07,.09*r),h,h-.65,.19,W.bronze);
  }
});

// Front and rear piers form a real passage. Turning the church front
// to square with the exit keeps the route under the rose on both sides.
export const church=made('church',function church(k,p,a,route){
  const pt=point(p,a),h=15.7;
  for(const face of sides){
    const gate=pt(0,face*2.93);
    const v=s=>pt(s*7.78,face*2.93);
    if(route)k.fit?.openings.push({what:'Split entrance '+face,a:route.A,b:route.C,left:v(-1),right:v(1)});
    for(const s of sides){
      pier(k,v(s),a,h,3.02);
      finial(k,v(s),a,h,7.3,2.22);
      const abutment=pt(s*10.43,face*2.93);
      pier(k,abutment,a,9.87,2.77);
      finial(k,abutment,a,9.87,4.26,1.96);
      rod(k,abutment,v(s),9.9,14.3,1.14,W.quartz,1.81);
    }
    rib(k,gate,a,6.44,4.67,4.97,1.22,2.36);
    for(const s of sides)rod(k,v(s),gate,h-.28,22.61,.77,W.ash,2.63);
    rose(k,gate,face>0?a:a+Math.PI,16.74,6);
  }
  for(const s of sides){
    const q=pt(s*8.51);
    k.box(q,3.88,6.2,0,14.52,W.ash,a);
    k.box(q,4.2,6.2,14.5,.33,W.snow,a);
    solid(k,q,3.89,6.2,a);
    const g=pt(s*7.48);
    rod(k,pt(s*7.48,-3.61),pt(s*7.48,3.61),15.5,15.5,.72,W.quartz,.91);
    rod(k,g,p,15.37,22.59,.86,W.slate,6.11);
  }
  rib(k,p,a,6.7,4.6,5.05,1,5.8,{simple:true});
  k.box(p,14.8,5.84,10.18,.74,W.granite,a);
  k.box(p,1.37,6.66,22.41,.59,W.snow,a);
  rod(k,pt(7.2,4.42),pt(6.81,4.39),18.89,12.01,.23,W.bronze);
});

export const shrine=made('shrine',function shrine(k,p,a,y=0,lit=true){
  const pt=point(p,a);
  plinth(k,p,4.4,3.9,a,.55,y);
  k.box(p,3.68,3.1,y+.55,.24,W.gold,a);
  k.box(p,3.85,3.32,y+.79,.28,W.granite,a);
  for(const s of sides){
    const v=pt(s*1.43,-.26);
    shard(k,v,a,.99,1.78,s<0?2.78:3.76,y+1.07,s*.16,W.blue);
    k.box(v,1.17,1.88,y+2.37,.18,W.bronze,a);
    k.box(pt(s*1.48,1.28),.23,.28,y+1.06,2.85,W.gold,a);
    finial(k,pt(s*1.48,1.28),a,y+3.91,1.29,.45);
    rod(k,pt(s*1.48,1.28),pt(0,1.28),y+3.56,y+4.68,.17,W.bronze);
  }
  k.box(pt(0,-1.22),2.87,.27,y+1.02,1.92,W.deep,a);
  if(lit)bowl(k,p,a,1.01,y+1.07,.48);
  else k.drum(p,.72,y+1.07,.86,W.bronze,10,1.04);
  hoop(k,pt(0,-.82),y+2.88,1.25,.14,.26,W.gold,a,0,360,24);
});

export const singer=made('singer',function singer(k,p,a,h=5,y=0,wings=false){
  const pt=(x,z=0)=>at(p,a,x*h,z*h);
  const foot=.36*h;
  plinth(k,p,foot,.97*foot,a,h*.17,y);
  const ring=(z,w,d,b)=>{
    const o=pt(0,z);
    return [[-w,-.66*d],[-w*.72,-d],[w*.72,-d],[w,-.66*d],[w,.66*d],[w*.72,d],[-w*.72,d],[-w,.66*d]]
      .map(([u,v])=>at(o,a,h*u,h*v));
  };
  const toe=ring(0,.155,.14),waist=ring(-.014,.084,.078),shoulder=ring(0,.131,.084);
  k.slab(toe,y+.17*h,.442*h,W.ash,waist);
  k.slab(waist,y+.61*h,.162*h,W.quartz,shoulder);
  k.slab(shoulder,y+.77*h,.074*h,W.snow,ring(.014,.065,.056));
  k.record(p,.18*h,.15*h,y+.17*h,.674*h,a,W.ash,'choir robe');
  // Vertical pleats meet under the clasp. The face looks down at a book.
  for(const s of [-2,-1,0,1,2]){
    rod(k,pt(.055*s,.14),pt(.028*s,.067),y+.195*h,y+.624*h,.022*h,W.quartz);
  }
  k.drum(pt(0,.013),.094*h,y+.81*h,.16*h,W.ash,9,.078*h,a);
  k.drum(pt(0,.013),.078*h,y+.97*h,.03*h,W.snow,9,.031*h,a);
  k.box(pt(0,.101),.083*h,.029*h,y+.826*h,.089*h,W.slate,a);
  hoop(k,pt(0,-.071),y+.898*h,.154*h,.018*h,.026*h,W.gold,a,0,360,20);
  for(const s of sides){
    const elbow=pt(.136*s,.06),page=pt(.075*s,.135);
    rod(k,pt(.095*s,.028),elbow,y+.752*h,y+.569*h,.076*h,W.ash);
    rod(k,elbow,page,y+.57*h,y+.643*h,.062*h,W.quartz);
    k.box(page,.148*h,.075*h,y+.626*h,.121*h,W.bronze,a-s*rad(11));
    if(wings) {
      k.section(pt(0,-.067),a,[[.04,.51],[.31,.69],[.414,.99],[.076,.74]]
        .map(([u,v])=>[s*u*h,y+v*h]),.111*h,W.ash);
      for(let i=0;i<4;i++)rod(k,pt(s*.14,-.01),pt(s*(.39-.026*i),-.01),
        y+(.587+.032*i)*h,y+(.951-.066*i)*h,.023*h,W.snow);
    }
  }
});

export const censer=made('censer',function censer(k,p,a,y,drop=5){
  const end=y-drop;
  motion(k,p,y,a,'swing',.64,()=>{
    rod(k,p,p,y,end,.094,W.bronze);
    for(const s of sides)rod(k,p,at(p,a,s*.85),end+1.33,end,.086,W.gold);
    k.drum(p,.42,end-.68,.68,W.bronze,10,.99,a);
    k.drum(p,1.03,end-.12,.19,W.gold,10,1.02,a);
    k.drum(p,.59,end+.04,.98,W.fire,8,.07,a);
  },p[0]*.12,.071);
});
