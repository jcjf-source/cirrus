// Rolled iron trusses and narrow sashes. The piers and the usable
// openings still belong to the drawing. All the brackets turn back
// upwards from the springing so they can't hang into a passage.
import { at,hoop,lerp,rod,angle,len } from '../../hours/kit.js';
import { C,S } from '../flora.js';
import { path,loop,stud,finial } from './metalwork.js';

const {PI,sin,cos,ceil,min,max}=Math;
const bronze=0x7a583d;
const stroke=(k,P,r,c,n=5)=>k.tube(P,r,k.paint('metal',c),{n,cap:false});

export function roof(k,p,q,a,r,b,w,col,j) {
  const far=k.layer==='surrounds', span=len(p,q), ribs=far?14:20;
  const divisions=max(2,ceil(span/(far?3.8:2.23))), D=span/divisions;
  const axis=(t,u,R=r)=>k.v(at(p,a,R*sin(t),u),b+R*cos(t));
  const iron=k.paint('metal',0x373435);
  // Each run of glass is laid in narrow panes. The glazing bars rise
  // to a raised ridge bevel. Their real thickness shows in the shadows.
  const glass=k.paint('glass',col);
  const ring=t=>path(ribs,f=>axis(PI*(f-.5),t));
  for(let i=0;i<divisions;i++){
    const u=i*D,v=(i+1)*D,P=ring(u),Q=ring(v);
    const pane=(start,end)=>k.sheet([P.slice(start,end),Q.slice(start,end)],glass,{along:true,
      tone:(row,z)=>.78+.225*sin(1.7*i+z*11+j*3)});
    // Three missing lights. A few triangular pieces still sit in the putty.
    if(k.part.id==='long-house'&&j%4===1&&i===2) {
      const gap=j===5?14:5;
      pane(0,gap+1);
      pane(gap+1);
      const tip=axis(PI*((gap+.61)/ribs-.5),u+D*.33);
      k.polygon([P[gap],P[gap+1],tip],glass);
      stroke(k,[P[gap],tip,P[gap+1]],.018,0xdce4cd,4);
    } else pane(0);
    if(i)hoop(k,at(p,a,0,u),b,r+.04,.104,.087,iron,a,-90,90,ribs);
  }
  for(let i=1;i<ribs;i++){
    const t=PI*(i/ribs-.5),s=i*2===ribs, thick=s?.29:i%2?.072:.115;
    const row=at(p,a,r*sin(t)),end=at(q,a,r*sin(t));
    k.bar(row,end,thick,b+r*cos(t)-thick*.44,thick,s?C.bronze:iron);
  }
  const top=b+r;
  for(const mid of j?[q]:[p,q]){
    if(far)k.drum(mid,.25,top,.92,C.brass,6,.039);
    else finial(k,mid,top,.83*w,a);
    // The second arch is a tie on the last two metres of each foot.
    // Two swept braces and a pierced rosette sit between the chords.
    for(const s of S){
      const H=min(.4*r,3.2*w),W=min(H*.62,.2*r);
      const U=(x,y)=>k.v(at(mid,a,s*(r-x)),b+y);
      const inside=v=>r-Math.sqrt(r*r-v*v);
      const curve=t=>U(W*(1-t)**2+inside(t*H),t*H);
      k.tube(path(8,curve),w*.083,iron,{n:5,cap:false});
      const A=H*.217, B=inside(A)+W*.312,R=min(.244*W,.146*H);
      k.tube(loop(12,t=>U(B+R*cos(t),A+R*sin(t))),.04*w,k.coat(C.bronze),{n:4,closed:true});
      if(!far)stroke(k,path(8,t=>U(W*(1-t)**2+inside(t*H)+.13*w,t*H)),.023*w,C.brass);
    }
  }
  if(far)return;
  // Ridge crest, cut out between uprights like the top of a fern leaf.
  const cap=(x,y)=>k.v(at(p,a,0,x),top+y);
  for(let i=0;i<divisions;i++){
    const m=D*(i+.5),h=min(D*.32,.31*w);
    for(const s of S)stroke(k,path(6,u=>cap(m+s*D*u*.5,h*(1-u*u)+.12)),.046,bronze,4);
    if(i%2===j%2)stud(k,cap(m,h+.13),.104,k.coat(C.brass),6);
  }
}

export function fanlight(k,p,a,r,h,w,foot) {
  const radius=Math.max(.1,r-.16*w);
  for(const s of S) {
    const q=at(p,a,s*r*.49);
    // Diamond quarrels in the lower lights and a fan of slender bars above.
    const panel=height=>k.v(q,h-height);
    if(h>foot+1.9) {
      const mid=(h-foot)*.53;
      stroke(k,[panel(.12),panel(h-foot)],.046*w,C.copper);
      for(const t of S){
        const U=(x,y)=>k.v(at(q,a,t*r*x),h-y*mid);
        stroke(k,[U(0,.08),U(.41,.86),U(.39,1),U(0,1.46)],.026*w,C.bronze);
      }
    }
    for(let j=1;j<=3;j++){
      const t=j*PI/8;
      rod(k,at(p,a,s*r*.34*sin(t)),at(p,a,s*radius*sin(t)),h+r*.51+.24*r*cos(t),h+radius*cos(t),.045*w,C.copper);
    }
  }
}

// In the round houses the narrow panes run from the eaves towards
// the oculus. A second, lighter rib divides each bay into quarters.
export function lanternRoof(k,u,hi,j,m,w,col,small) {
  const mid=(i,t)=>lerp(u(j,i),u(j+1,i),t);
  const count=small?2:4;
  for(let l=1;l<count;l++) {
    const t=l/count;
    const P=path(m,f=>k.v(mid(Math.round(m*f),t),hi(Math.round(m*f))));
    stroke(k,P,w*(l===2?.06:.034),l===2?C.bronze:0x493e38);
  }
  if(small){
    const rows=path(m,f=>{
      const i=Math.round(f*m);
      return [j,j+1].map(v=>k.v(u(v,i),hi(i)));
    });
    k.sheet(rows,k.paint('glass',col));
  }
  const P=mid(0,.5),a=angle(u(j,0),u(j+1,0)),r=len(P,u(j,0));
  const y=hi(0),h=Math.min(1.05*w,r*.57);
  if(!small) {
    k.drum(u(j,0),w*.195,y,.7*w,C.brass,8,w*.038);
    for(const s of S) {
      const v=at(P,a,r*s*.717);
      hoop(k,v,y+.42*h,.325*h,.066*h,.134*w,C.bronze,a,0,360,12);
      rod(k,at(P,a,r*s),v,y+.08*w,y+.7*h,w*.073,C.bronze);
    }
  }
}

// Cast radial keys join a narrow arch to its uprights.
export function archivolt(k,p,a,r,h,w) {
  for(const s of S) {
    const q=at(p,a,s*r);
    finial(k,q,h+.28*w,w*1.38,a);
    k.box(q,w*1.012,w*.99,h+.05*w,.186*w,C.chalk,a);
    for(const e of S) {
      const pt=(t,d)=>k.v(at(p,a,s*(r+d)*sin(t),e*w*.38),h+(r+d)*cos(t));
      stroke(k,path(18,u=>pt(u*PI/2,w*.14)),.055*w,C.copper);
      for(let j=1;j<=7;j++) {
        const t=PI*j/16;
        stroke(k,[pt(t,-.228*w),pt(t,.29*w)],.038*w,C.brass);
        if(j%2)stud(k,pt(t,.069*w),.089*w,k.coat(C.brass),6);
      }
    }
  }
}
