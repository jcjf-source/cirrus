import { T, TAU } from '../../js/gfx.js';
import { basalt, cap, brass, marble, both, half, round } from './stone.js';
import { wax, ribbon, glow, amber, ember, flecks, flame } from './light.js';

const {PI,sin,cos,hypot}=Math;

function furnace(c,x,z,a,k){
  c.base(x,z,k*3.45,k*1.96,0,a);
  c.put('Furnace',x,z,a,k);
  const u=x+.29*k*sin(a),v=z+.29*k*cos(a);
  c.block(u,v,1.06*k,.12*k,.55*k,1.08*k,basalt,a);
  glow(c,u,v,k*1.45,ember,.91,k*1.02,true);
  glow(c,u,v,k*1.95,ember,.56);
  for(let j=-1;j<=1;j++)flame(c,u+j*.30*k*cos(a),v-j*.30*k*sin(a),k*.51,k*(.88-.19*Math.abs(j)),ember);
  c.w.smokes.push([x,k*1.72,z,k*.56,0x76503c]);
}

export function waxworks(c){
  const {put,P,track,line,block,solid,column,base,saint,ruin}=c;
  const ash=[];
  function pan(x,z,k,a=0,y=0){
    const aim=new T.Vector2(sin(a),cos(a));
    column(x,z,k*.94,y-11,10.61,basalt,k*.90);
    column(x,z,k*.98,y-.43,.39,cap,k*.96);
    put('Vat',x,z,a,k,y);
    solid(x,z,k*.734,k*1.16);
    wax(c,x,z,y+1.108*k,.481*k);
    wax(c,x,z,y+.191*k,.314*k);
    glow(c,x,z,k*.83,amber,.62,y+1.126*k,true);
    glow(c,x,z,k*1.28,ember,.64,y+.04);
    c.w.smokes.push([x,y+1.13*k,z,.33*k,0x90745e]);
    ash.push([x,z,y+1.1*k,k*.4,4,42]);
    // The casting kettle has a lip on local +Z. The stream curls over it
    // and drops directly into the heated gutter at the foot of the pan.
    const tap=(r,h)=>new T.Vector3(x+aim.x*r*k,y+h*k,z+aim.y*r*k);
    const flow=new T.CatmullRomCurve3([tap(.4,1.11),tap(.59,1.151),tap(.715,1.087),tap(.764,.94),tap(.826,.12),tap(.85,.02)]);
    c.add(new T.TubeGeometry(flow,16,.039*k,9,false),c.melt);
    c.w.glints.push([x+aim.x*.56*k,y+.6*k,z+aim.y*.56*k,1.6,0,0xff8241]);
    const p=tap(.85,.02);
    glow(c,p.x,p.z,3,ember,.6,y+.06);
  }
  pan(8.7,-37.16,6.32,-.42,-.1);
  pan(19.12,-37.19,5.68,.42,-.09);
  pan(-7.61,-24.76,5.75,half);
  pan(37.18,-42.5,6.54,-half);
  pan(-13.5,-54.3,5.7,half);
  pan(6.21,-78.5,6.14,-half);
  function channel(points){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      line(a,b,.73,.009,.024,basalt);
      both(s=>line(a,b,.091,.025,.026,brass,s*.324));
    }
    ribbon(c,points,.58,ember,1,1.6,.062);
  }
  channel([[-4.05,-24.76],[1.6,-24.76],[5.88,-29.04],[6.5,-31.96]]);
  channel([[21.1,-32.78],[21.48,-24],[31.7,-24],[31.7,-42.5]]);
  channel([[-8.56,-54.3],[2.4,-54.3],[2.4,-58.3],[-7,-58.3],[-7,-78.5],[1,-78.5]]);
  track(P.map(p=>[p.x,p.z]),1.64);
  for(const [u,v,axis] of [[5.9,-18,0],[7.1,-16.2,.17],[24,-16,0],[29,-16,0],
    [35,-54,-half],[35,-57,-half],[3,-46.1,.15],[-9,-47,.15],[-10,-83,half]]){
      block(u,v,2.7,1.3,0,.22,cap,axis);
      put('Moulds',u,v,axis,1.14,.22);
      solid(u,v,1.36);
  }
  // Casting bays, tall hoists and hearths sunk into the broken walls.
  ruin(-14.4,-17,half,1.22,1);
  ruin(43.8,-21,-half,1.06,1);ruin(44.2,-58,-half,1.13);
  ruin(26,-70.1,0,1.15);ruin(-19.7,-49.25,half,1.31);
  ruin(-22,-82.5,half,1.48,1);ruin(16.13,-83.8,-half,.97);
  saint(-15,-99.35,.3,1.35);
  furnace(c,-2,-97,.02,3.8);
  furnace(c,30,-66.7,0,2.92);
  furnace(c,13.24,-13.6,PI*.83,1.55);
  c.arcade(-.6,-101,5,0,2.16);
  put('Crane',-17.6,-39,.2,1.14,11.5);
  put('Crane',36,-64,2.58,1.45,10.5);
  for(const [x,z,a,k] of [[-9,-30.2,half,1.34],[37.7,-26,-half,1.35],[34.6,-61,-.23,1.45],[-14,-78,half,1.37]]){
    put('Wheel',x,z,a,k);solid(x,z,1.58*k,2.57*k);
    put('Casting',x+2.6*sin(a),z+2.6*cos(a),a,k);
    solid(x+2.6*sin(a),z+2.6*cos(a),k);
  }
  for(let i=0;i<4;i++){
    const x=20+i*5.2;
    base(x,-11.26,5.25,4.3);
    put('Braids',x,-11.26,PI,1.35);
  }
  c.portal(-3,-68.28,2.49);
  c.medal(-3,-83,6.04,2);
  flecks(c,ash,0xffbb67);
}

// A pair of side fonts can be lit in either order. The fuel runs along the
// arms of the transept. No cinematic or collision prevents an early visit.
export function taper(c){
  const {put,solid,saint,ruin,column,track,medal,base,block}=c;
  let lit=0;
  track([[0,4],[0,-61]],2.33);
  track([[-26,-36],[26,-36]],2.05);
  medal(0,-36,12.2,3);medal(0,-61,7.48,2);
  c.portal(0,-17.2,2.31);
  c.arcade(0,-74,6,0,2.54);
  base(0,-71.4,16.6,8);
  put('Halo',0,-71.8,0,2.45);
  const giant=c.has('Candle');
  if(giant){
    c.base(0,-68.2,9.95,10.22);
    put('Candle',0,-68.2,0,4.62,0,4.62,false);
    solid(0,-68.2,4.21,12);
  }else{
    const taper=[0x9c724d,0xffe7b6];
    column(0,-67.45,3.68,-.06,.55,brass,3.24);
    column(0,-67.45,2.79,.49,.54,marble,2.55);
    column(0,-67.45,1.54,1.02,10.25,taper,1.39);
    column(0,-67.45,1.69,1.02,.34,brass);
    column(0,-67.45,.12,11.23,.86,basalt);
    round(24,(a,i)=>{
      const d=1.35,r=.128+.091*cos(3*a)**2,h=1.6+3.49*sin(2.34*i)**2;
      column(sin(a)*d,-67.45+d*cos(a),r,11.35-h,h,taper,r+.08,9);
    });
    solid(0,-67.45,3.4,11);
  }
  const main=flame(c,0,giant?-68.2:-67.45,giant?11.39:11.66,4.6);
  const pool=glow(c,0,-64,11,amber,.58);
  const tail=ribbon(c,[[0,-36],[0,-64]],1.35,amber,2,5);
  both(s=>{
    ruin(11*s,-5,-s*half,.74);
    ruin(19*s,-11,-s*half,.62);
    saint(13*s,-66,-s*.42,1.26);
    ruin(37.6*s,-36,-s*half,1.08);
    c.arcade(26*s,-47.45,3,0,1.65);
    base(26*s,-44.6,12,4);
    put('Shrine',26*s,-44.64,0,1.54);
    const x=26*s;
    medal(x,-36,5.73,1);
    column(x,-40,1.55,-.01,.46,marble);
    put('Cradle',x,-40,0,2.04,.45,2.04,false);solid(x,-40,1.5);
    for(let i=-2;i<=2;i++)put('Bank',x+i*2.01,-42.8,0,1.21);
    const fire=flame(c,x,-40,2.1,2.03);
    const path=ribbon(c,[[x,-40],[x,-36],[0,-36]],1.03,amber,0,3);
    const floor=glow(c,x,-36,4.85,amber,.23);
    let on=false;
    c.live.push(({p,hint,clock})=>{
      if(!on&&hypot(p.x-x,p.z+36)<4.1){
        on=true;lit++;
        hint(lit===2?'Both fonts are alight. The Last Taper burns.':'One font alight · One remains');
      }
      path.visible=on;fire.set(on);
      floor.material.uniforms.power.value=on?.54:.19+.055*cos(clock*2);
    });
    for(let i=0;i<2;i++){
      const u=9*s,z=-21-i*8.38;
      put('Pier',u,z,0,1.43);solid(u,z,.73,3.6);
      put('Votive',u,z+1.63,-s*.6,1.15);
      solid(u,z+1.63,1.26);
    }
    for(let i=0;i<5;i++){
      const u=6.68*s,z=-53.45-i*2.93;
      block(u,z,2.84,2.97,-.05,.31,marble);
      const tall=i%2===0&&c.has('Candelabra');
      put(tall?'Candelabra':'Votive',u,z,-s*half,tall?1.52:1.12,.26);
      solid(u,z,tall?.78:1.31,tall?4.58:0);
    }
    for(let j=giant?2:0;j<4;j++){
      const u=s*(1.98+j*1.09);
      put('Tapers',u,-65.57,.21*j,1.6);solid(u,-65.57,.84);
    }
  });
  c.live.push(()=>{main.set(lit===2);pool.visible=tail.visible=lit===2});
  flecks(c,[[0,-67,1,3,13,78],[-26,-40,1,3,8,34],[26,-40,1,3,8,34]],0xffdb8c);
}


export function wick(c){
  const {put,block,base,solid,tube,medal,saint,ruin}=c;
  const x=7,z=-69;
  const rope=[0x73523c,0xe0c793],tar=[0x2d1c24,0x735246];
  const route=[[0,5],[0,0],[-12,-19],[7,-36],[7,-52.85]];
  c.track(route,2.54);
  // Three separate threads leave the winding wheels. Their crossing order
  // is visible even in the normal walking camera.
  for(let i=0;i<3;i++){
    const twist=[];
    for(let j=1;j<route.length;j++){
      const [a,b]=route[j-1],[d,e]=route[j],len=hypot(d-a,e-b);
      const n=Math.ceil(len*2);
      for(let m=0;m<n;m++){
        const t=m/n,angle=TAU*(t*3+i/3),offset=.74*sin(angle)*Math.min(1,t*6,(1-t)*6);
        twist.push([a+(d-a)*t+(e-b)/len*offset,.091+.052*cos(angle),b+(e-b)*t-(d-a)/len*offset]);
      }
    }
    tube(twist,.082,i===1?brass:rope);
  }
  medal(-12,-19,5.68,2);medal(7,-36,5.18,2);
  for(const [u,v,a,k] of [[-18,-21,1.1,2.08],[-4.65,-14.8,-2.53,1.31],[13,-33,-1.13,1.89],[1,-42,.53,1.39]]){
    put('Spindle',u,v,a,k);
    solid(u,v,1.26*k,k*1.76);
  }
  ruin(-26,-21,half,.91);ruin(22,-30,-half,1.05);
  saint(-11,-38,.26,1.22);
  c.arcade(10,-20.4,3,0,1.19);
  c.arcade(4,-10,2,.65,1.34);
  both(s=>{
    const u=x+s*21.24;
    // A high drying loft beyond the ring. The fore edge remains entirely
    // clear so that Sister Wick's fire trail has the full thirty-three metres.
    base(u,z,8.4,28.2);
    ruin(x+s*29,z,-s*half,1.11);
    for(let j=0;j<4;j++){
      const v=z-9.6+6.15*j;
      put('Braids',u,v,-s*half,1.62);
      put('Drift',u-s*1.9,v,-s*half,1.33,0,2.35);
    }
    const d=x+s*11.95;
    base(d,z-20.3,12,9);
    put('Spindle',d,z-20,-s*.54,3.24);
    put('Crane',x+s*18,z-21,s<0?.75:PI-.75,.91,0);
    c.saint(x+s*22.3,z-23.45,-s*.6,1.19);
    for(const h of [0,1,2]){
      const angle=h*TAU/3;
      const points=[];
      for(let j=0;j<=36;j++){
        const k=j/36;
        points.push([d+s*(.56*sin(k*26+angle)-10.5*k),5+6.81*k+.56*cos(k*26+angle),z-20-4.3*k]);
      }
      tube(points,.27,h===1?tar:rope);
    }
    for(let j=0;j<=4;j++){
      const a=(.47+j*.48)*s;
      const u=x+18.1*sin(a),v=z-18.1*cos(a);
      put('Tapers',u,v,-a,1.46);
    }
  });
  base(x,z-25,18,9);
  put('Gate',x,z-26,0,3.15);
  put('Braids',x,z-24.18,0,3.15);
  put('Shrine',x,z-21.5,0,1.18);
  for(let j=-2;j<=2;j++)put('Bank',x+j*2.18,z-19.16,0,1.26);
  const loop=Array.from({length:90},(_,j)=>{
    const a=-PI+.475+j*(TAU-.95)/89;
    return [x+16.72*sin(a),z-16.72*cos(a)];
  });
  ribbon(c,loop,.81,amber,2,6.6,.102);
  flecks(c,[[-5,-88,1,5,11,32],[19,-88,1,5,11,32],[7,-90,0,5,9,33]]);
}
