// Four stocks enter through the eye of the lantern. They run out
// under the main ribs, then double back at the spring of the dome.
// The longer white fingers hang over the outer leaves of the iris.
import { rad } from '../../hours/kit.js';
import { C, layer, root } from '../flora.js';

function pendant(k,p,t,b,depth,drop,s) {
  const a=rad(t);
  const stem=(points,colour=C.white)=>root(k,p,a,points,colour,11);
  // In the rib's vertical plane, r measures out from the oculus.
  const phase=1.47*a,scale=.87+.12*Math.cos(phase);
  const P=(x,y,r,w)=>[b+s*x*scale+.92*Math.sin(.46*y+phase),
    y+drop,-depth+r+.81*Math.cos(.36*y+phase),w*(.89+.091*Math.sin(phase+y*.26))];
  const turn=P(-1.51,17.21,.06,1.14),wrist=P(.69,13.71,.56,.987);
  layer(k,'canopy',()=>{
    stem([[0,32.92,-7.97,1.07],[s*1.36,30.95,-8.29,1.53],
      [s*1.67,28.24,-11.84,1.44],[b-1.13*s,26.87,-14.49,1.31],
      [b-1.96*s,24.57,-17.83,1.48],P(.71,20.86,2.42,1.34),turn]);
    // The shorter fork on the west side stays high so the clocks can
    // still be seen from the upper walkway.
    const tip=t>180?20.9:15.71+drop;
    stem([[s*1.73,28.14,-11.65,.66],[b-.29*s,26.26,-14.01,.84],
      [b+1.57*s,24.23,-14.5,.76],[b+3.68*s,23.46,-15.39,.58],
      [b+3.94*s,tip+1.86,-16.51,.34],[b+3.21*s,tip+.78,-15.72,.22],
      [b+2.74*s,tip,-14.42,.069]],C.bark);
    stem([[0,32.76,-7.98,.54],[-s*.46,29.8,-9.72,.76],
      [b-.48*s,27.96,-14.24,.98],[b-1.78*s,25.53,-16.15,.69],
      [b-1.09*s,23.31,-18.36,.53],P(.85,20.37,1.33,.69),
      P(1.07,18.18,-.41,.56),P(-.18,16.69,-.53,.47),P(.69,13.71,.56,.34)],C.bark);
  });
  // Keep the heel on the outside. The curved toe and the fine forks
  // frame the two instruments and leave the middle of the court clear.
  stem([P(-1.22,17.92,.37,.97),turn,P(-1.07,15.14,.87,1.18),wrist,
    P(1.02,11.67,.94,.895),P(.23,9.91,1.86,.67),P(-1.21,8.62,2.41,.59),
    P(-1.68,6.83,2.11,.437),P(-.78,5.36,1.51,.26),P(.69,4.84,1.77,.096)]);
  stem([P(-1.48,17.35,.13,.67),P(-.91,15.54,1.81,.79),
    P(.98,14.13,1.28,.76),P(2.1,12.51,.47,.66),P(2.14,10.71,-.13,.53),
    P(1.38,8.66,.76,.42),P(1.72,6.49,.89,.29),P(2.74,5.43,-.12,.153),
    P(2.96,4.95,-.74,.061)],C.bark);
  stem([P(.54,13.69,.58,.43),P(-1.08,12.41,.15,.69),
    P(-2.61,11.17,.67,.51),P(-3.63,9.26,1.88,.38),
    P(-3.42,7.17,2.31,.186),P(-4.21,6.28,2.18,.049)]);
  stem([P(.73,11.92,1.06,.47),P(.48,10.71,2.66,.47),
    P(-.27,9.71,3.31,.32),P(.27,8.23,3.19,.22),
    P(1.17,7.34,2.51,.149),P(1.08,6.02,2.14,.046)],C.shadow);
  stem([P(-1.17,8.63,2.38,.29),P(-1.87,7.51,2.74,.24),
    P(-2.42,6.03,2.37,.18),P(-2.21,4.96,1.32,.087),
    P(-2.64,4.19,.83,.035)],C.bark);
  stem([P(2.14,10.72,-.12,.32),P(3.39,9.07,.04,.24),
    P(4.47,8.38,.41,.16),P(4.96,7.32,.38,.092),
    P(4.57,6.27,.57,.033)]);
  // The thin feeders unravel from the plait, hanging under their own
  // weight. Keep each bundle a different length on the way round.
  for(const [x,y,r] of [[2.14,10.71,-.13],[-1.21,8.62,2.41],[-2.61,11.17,.67]]) {
    const m=Math.sin(phase+x),l=3.21+1.52*Math.cos(x+phase);
    stem([P(x,y,r,.16),P(x+.86*m,y-l*.32,r+.36,.14),
      P(x+1.37*m,y-l*.77,r-.16,.095),P(x+1.19*m,y-l,r-.36,.061),
      P(x+.93*m,y-l-.74,r-.29,.022)]);
  }
}

export function hangingRoots(k,p) {
  pendant(k,p,45,-2.26,25.56,.39,-1);
  pendant(k,p,135,2.87,25.11,2.21,1);
  pendant(k,p,225,4.31,24.47,1.81,-1);
  pendant(k,p,315,-2.44,23.59,.24,1);
}
