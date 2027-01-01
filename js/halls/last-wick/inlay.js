// The brass grooves let into the courts of The Last Wick.
import { steel, bronze } from '../waxworks/forge.js';

const { ceil }=Math;
const rubbed=[.452,.324,.195], dark=[.202,.164,.127];

// Twin channels and bronze fishplates. Use these only on level runs,
// ending the line where the flags change course.
export function groove(M,[x,z],[X,Z],y,w=.427,offset=0) {
  const L=Math.hypot(x-X,z-Z), n=ceil(L/2.514);
  const F=M.child([(x+X)/2,y,(z+Z)/2],Math.atan2(X-x,Z-z));
  F.box([offset,.018,0],[w+.287,.029,L],dark,0,.006);
  F.box([offset,.033,0],[w,.017,L],bronze,0,.005);
  for(const s of [-1,1]) F.box([offset+s*(w*.5+.043),.034,0],[.077,.061,L],rubbed,0,.012);
  for(let i=1;i<n;i++) {
    const a=(i/n-.5)*L;
    F.box([offset,.045,a],[w+.222,.061,.143],steel,0,.02);
    for(const s of [-1,1]) F.rod([offset+s*w*.46,.061,a],[offset+s*w*.46,.088,a],.043,bronze,7);
  }
}
