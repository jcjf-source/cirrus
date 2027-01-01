// Four blind carvings in the flooded crypt. The big stone faces are
// part of the vault, with pale roots growing over the brows and veil.
import { at } from '../../hours/kit.js';
import { C, S, root } from '../flora.js';
import { path, upright } from './metalwork.js';

const {sin,abs,min,max,sqrt,exp,PI}=Math;
const square=x=>x*x;
const hill=(x,y)=>exp(-x*x-y*y);
const width=v=>(.071+.929*(4*v*(1-v))**.49)*(.80+.21*sin(min(v,.51)*3.08));

// Take sections from the bottom of the chin to the crown. Heights use
// the full length of the mask, widths the half span at the cheekbone.
// The bridge, sockets and lips are cut into a continuous stone surface.
function cut(x,v) {
  const t=abs(x),arc=sqrt(max(0,1-square(x/width(v))));
  const skull=.139+arc*(.646+.164*hill(0,(v-.625)/.418))-.172*(2*v-1)**8;
  const eyes=-.327*hill((t-.432)/.31,(v-.516)/.071);
  const brow=.154*hill((t-.396)/.409,(v-.593-.037*sin(4*t))/.058);
  const cheek=.157*hill((t-.519)/.224,(v-.393)/.111);
  const bridge=.259*hill(t/.128,(v-.443)/.174);
  const tip=.293*hill(t/.147,(v-.337)/.048);
  const nose=.198*hill((t-.164)/.084,(v-.321)/.032);
  const lips=.159*hill(t/.34,(v-.21)/.064)+.078*hill((t-.079)/.116,(v-.236)/.019)
    +.121*hill(t/.221,(v-.189)/.018)-.079*hill(t/.303,(v-.211)/.009);
  const chin=.174*hill(x/.39,(v-.073)/.063);
  return skull+eyes+brow+cheek+bridge+tip+nose+lips+chin;
}

function carving(k,point,stone) {
  const rows=84,cols=56;
  const face=(v,u)=>point((2*u-1)*width(v),v);
  k.sheet(path(rows,v=>path(cols,u=>face(v,u))),stone,{
    flip:true,uv:(i,j)=>[6*j/cols,9*i/rows],
    tone:(v,u)=>{
      const x=abs(2*u-1);
      return 1.28-.49*x**4-.52*hill((x-.431)/.312,(v-.519)/.071)
        -.34*hill(x/.26,(v-.291)/.033)-.19*hill(x/.26,(v-.162)/.019);
    },
  });
  const dark=k.paint('stone',0x211f24),gold=k.paint('metal',0xab8051);
  for(const s of S) {
    // Both eyes are hollow almonds, deep in the stone beneath the brow.
    const eye=(u,v)=>{
      const wave=sin(PI*u)**.82;
      return point(s*(.154+.572*u),.483+.029*u+v*(.003+.036*wave),.038);
    };
    k.sheet(path(21,u=>path(6,v=>eye(u,2*v-1))),dark,{flip:s<0});
    for(const e of S)k.tube(path(21,u=>eye(u,e)),u=>.019+.047*sin(PI*u),
      e>0?stone:k.paint('stone',0x938878),{n:6});
    k.tube(path(12,u=>point(s*(.07+.153*u),.298+.013*u+.013*sin(PI*u),.033)),
      t=>.017+.038*sin(PI*t),dark,{n:5});
    for(let j=0;j<3;j++){
      const line=path(22,t=>point(s*t*(.753-.206*j),
        .658+.052*j+.169*t+.024*sin(PI*t),.021));
      k.tube(line,j===1?.041:.033,j===1?gold:k.paint('stone',0x574d47),{n:5});
    }
    const seam=s>0?[[.45,.46],[.43,.40],[.51,.36],[.49,.32],[.56,.24],[.49,.16]]:
      [[.41,.46],[.49,.395],[.45,.331],[.54,.29],[.49,.241],[.57,.18]];
    k.tube(seam.map(([x,v])=>point(x*s,v,.026)),t=>.041-.026*t,dark,{n:5});
  }
  k.tube(path(26,t=>{
    const x=2*t-1;
    return point(.342*x,.211+.006*sin(PI*abs(x))-.008*x*x,.032);
  }),u=>.018+.063*sin(u*PI),dark,{n:6});
}

export function effigy(k,p,a,w,y,h) {
  const W=min(.755*w,.475*h),H=W*1.52,D=min(1.96,W*.31);
  const U=upright(k,p,a,y),base=h*.52-H/2,top=base+H;
  const point=(x,v,d=0)=>U(x*W/2,base+v*H,D*cut(x,v)+d);
  const stone=k.paint('stone',0xe3dcc9,1.17);
  const wind=sin(3*a)>0?1:-1;
  // A fluted veil falls the whole height of the arch behind the relief.
  const veil=(v,u)=>{
    const bow=u*(.35+.65*(1-v**6)),wave=sin(33*u+.84*sin(v*PI*1.51));
    return U(w*.474*bow,h*v,-.664+.442*bow*bow+.247*wave);
  };
  k.sheet(path(19,v=>path(48,u=>veil(v,2*u-1))),k.paint('stone',0x484551),
    {flip:true,tone:v=>.41+.61*v});
  carving(k,point,stone);
  for(const s of S) {
    // A rolled return joins the cheeks to the curtain of stone.
    k.sheet(path(84,v=>[point(s*width(v),v),point(s*width(v),v,-1.34)]),stone,
      {flip:s>0,tone:(_v,u)=>.71-.41*u});
    const vine=(stations,c)=>root(k,p,a,stations.map(([x,b,z,r])=>[x*w*s,b+y,z,r]),c);
    const lean=.049*s*wind;
    vine([[-lean,h-.07,.35,.589],[.04+lean,h-.51*(h-top),.82,.489],
      [.087,top-.05,1.16,.459],[.288,top-H*.124,1.16,.336],
      [.416,top-H*.304,1.13,.296],[.39,base+H*.376,.54,.24],
      [.432,base+.13,1.06,.148],[.31,.01,1.48,.083]],0xb8c3bb);
    vine([[.03+lean,h-.57*(h-top),.92,.294],[.171,top+.021*H,1.54,.25],
      [.228,top-H*.116,1.47,.206],[.249,top-H*.201,1.19,.147],
      [.344,top-H*.321,1.02,.088],[.331,base+H*.362,.09,.025]],0xeaf0e5);
    vine([[.081,top-.05,1.08,.204],[.038+lean,top-.051*H,1.59,.129],
      [.176,top-H*.128,1.78,.096],[.172,top-H*.187,1.76,.042],
      [.236,top-H*.246,1.51,.016]],C.bark);
    vine([[.389,base+H*.457,.41,.21],[.331,base+H*.262,.48,.126],
      [.366,base+.39,.63,.102],[.212,base-.91,.81,.046]],0xb2bcb0);
  }
  k.box(at(p,a,0,-.96),w*.43,1.24,y+base+.67,H*.82,0x423f3d,a);
}
