// The fleet has grounded beyond the playable shoals. Compose the
// silhouettes around each actual plan so even the long east-west views
// retain an open channel. Their layer can be hidden for a clean survey.
import { at, rad, len } from '../cathedral/blocks.js';
import { made } from './made/made.js';
import { S } from './kit.js';
import { flagship, hulk } from './vessels.js';

const islet=made('islet',(k,p,a,size,high)=>{
  const band=(w,h)=>Array.from({length:9},(_,i)=>{
    const theta=i*2*Math.PI/9;
    const [x,z]=at(p,a,Math.cos(theta)*size*w,Math.sin(theta)*size*.36*w);
    return [x,h*(.68+.32*Math.sin(3*theta+a)),z];
  });
  k.shell(band(1,-5),band(.94,high*.68),S.shoal);
  k.shell(band(.94,high*.68),band(.71,high),S.stone);
});

export function skyline(c,bench) {
  const {lay}=c,{folder,number}=lay.port;
  if(folder==='salt-harbour'||folder==='admiralty-pier'){
    const ship=bench(c,{id:'Vesper’s flagship'},0);
    ship.layer='surrounds';
    if(folder==='salt-harbour')flagship(ship,[-17,-23],0);
    else flagship(ship,[-24.39,-269],-1.05);
    if(c.finished)ship.reserveShoals();
    ship.flush();
  }
  const center=d=>{
    const pts=lay.P.flatMap(p=>p.outline.map(v=>v[d]));
    return (Math.max(...pts)+Math.min(...pts))/2;
  };
  const origin=[center(0),center(1)];
  for(let i=0;i<12;i++) {
    const a=rad(i*30+(number*11)%27);
    let d=376;
    for(;d>165;d-=7){
      const base=at(origin,a,d);
      if(lay.P.some(p=>len(base,[p.x,p.z])<p.bound+133))break;
    }
    const p=at(origin,a,d+19);
    const j=(i+Number(number))%7;
    const k=bench(c,{id:'Outer roadstead '+(i+1)},0);
    k.layer='surrounds';
    if(j!==1 && j!==5) {
      const heading=a+rad(66+j*11),s=.43+.076*j;
      hulk(k,p,heading,s);
    }
    if(j%3!==0)islet(k,at(p,a,41,j*23-76),a+1.71,69+11*(i%4),i%2?13:6);
    k.flush();
  }
}
