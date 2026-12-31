// Meridian's floor. Keep the moving hands and teeth flush with the
// marble so the ruler can replay all eight strikes across one surface.
import { H, at, polar, rad, motion, numeral } from './kit.js';
import { both } from './east-frame.js';

function cog(k,p,teeth,pitch,phase) {
  const r=pitch*teeth,step=360/teeth;
  motion(k,p,.048,0,'turn',1.92/teeth*(teeth===42?1:-1),()=>{
    k.ring(p,r-.77*pitch,.12*r,.034,.007,H.bronze,0,360,teeth*2);
    k.ring(p,.86*r,.044*r,.041,.006,H.brass,0,360,teeth*2);
    for(let j=0;j<teeth;j++){
      const v=step*j,point=(f,h)=>polar(p,r+f*pitch,v+step*h);
      k.slab([point(-.92,-.21),point(.83,-.17),point(.83,.17),point(-.92,.21)],
        .034,.011,H.brass);
    }
    for(let i=0;i<6;i++){
      const a=i*60;
      k.bar(p,polar(p,.841*r,a),.093*r,.031,.009,H.bronze);
      k.bar(polar(p,.16*r,a),polar(p,.78*r,a),.039*r,.041,.006,H.brass);
    }
    k.drum(p,.251*r,.044,.012,H.bronze,16);
    k.drum(p,.163*r,.056,.008,H.iron,16);
    k.drum(p,.09*r,.064,.004,H.gold,12);
  },phase);
}

function hand(k,p,speed,a,len,tail,y) {
  const f=(x,z)=>at(p,rad(a),x,-z);
  motion(k,p,y,0,'turn',speed,()=>{
    // The counterpoise, shaft and open lozenge rotate together.
    k.slab([f(-.86,-tail),f(-.52,len-2),f(.52,len-2),f(.86,-tail)],y,.011,H.ink);
    k.slab([f(-.56,-tail),f(-.39,len-1.96),f(.39,len-1.96),f(.56,-tail)],y+.011,.009,H.brass);
    k.bar(f(0,-tail),f(0,len-.12),.17,y+.02,.006,H.gold);
    const end=f(0,-tail);
    k.ring(end,1.62,.56,y,.023,H.bronze,0,360,24);
    k.ring(end,1.48,.21,y+.023,.006,H.gold,0,360,24);
    const tip=f(0,len);
    for(const s of both){
      k.slab([f(0,len-2.47),f(1.68*s,len-3.7),tip],y+.013,.011,H.bronze);
      k.bar(f(1.56*s,len-3.59),tip,.29,y+.024,.009,H.gold);
    }
  });
}

export function meridianDial(k,p){
  // The dark recess is divided into eight equal paths. A half-pitch
  // offset on every follower puts a tooth opposite a gap at time zero.
  const pitch=.177;
  k.drum(p,14.22,.012,.007,0x423a35,96);
  k.ring(p,13.96,6.2,.02,.006,H.ink,0,360,96);
  cog(k,p,42,pitch,0);
  for(let i=0;i<8;i++){
    const a=22.5+45*i,theta=rad(a);
    const phase=(Math.PI-42*theta)/18-theta-Math.PI;
    cog(k,polar(p,60*pitch,a),18,pitch,phase);
  }
  // Leave a bright, continuous eight-point compass visible over the
  // teeth even when the hand happens to line up with a spoke.
  k.ring(p,14.49,.73,.068,.006,H.bronze,0,360,96);
  for(let i=0;i<8;i++){
    const a=i*45;
    for(const s of both){
      const q=at(p,rad(a),s*.46,-2.37);
      k.slab([p,q,polar(p,16,a)],.075,.005,s===1?H.gold:H.brass);
    }
    k.bar(polar(p,15.88,a),polar(p,16.72,a),.34,.075,.005,H.gold);
    k.ring(polar(p,14.12,a),.49,.19,.081,.005,H.gold,0,360,16);
  }
  for(let i=1;i<=12;i++)numeral(k,polar(p,19.13,30*i),i,2.71,rad(30*i),.031);
  for(const r of [15.35,16.62,17.39,21.52,22.47,23.16,30.42,31.71])
    k.ring(p,r,r===22.47?.51:.22,.028,.007,H.bronze,0,360,96);
  for(let i=0;i<24;i++){
    const a=i*15;
    const edge=(u,r)=>polar(p,r,a+u);
    const top=[edge(-7.3,23.29),edge(7.3,23.29),edge(7.3,29.94),edge(-7.3,29.94)];
    k.slab(top,.013,.006,i%2?H.marble:0xddd4c5);
    k.bar(edge(-7.5,23.16),edge(-7.5,30.25),.164,.02,.007,H.brass);
    if(i%3===0){
      k.bar(edge(0,23.16),edge(0,30.21),.69,.024,.006,H.bronze);
      k.bar(edge(0,23.16),edge(0,30.21),.24,.031,.006,H.brass);
    }
    for(let j=0;j<5;j++)
      k.box(edge(3*j,i%2?16.98:16.91),j===0?.21:.137,j===0?.64:.42,.03,.006,H.brass,rad(a+3*j));
  }
  hand(k,p,-.135,36,16,12.6,.089);
  hand(k,p,-.135/12,-74,10.8,4.09,.124);
  k.drum(p,2.35,.16,.014,H.bronze,36);
  k.drum(p,2.01,.174,.012,H.brass,36);
  k.drum(p,1.51,.186,.01,H.ink,32);
  k.drum(p,.95,.196,.009,H.gold,24);
}
