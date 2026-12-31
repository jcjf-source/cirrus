// Steam above the hot metal troughs and the thawing apse.
export function plume(k,p,y,r=2.25,h=7,hot=false) {
  const old=k.layer;
  if(old==='surrounds')return;
  k.layer='steam';
  // Open contours let the background show through the steam without
  // stacked translucent caps. The split higher up follows the cross-draft.
  const n=8,dir=Math.sign(Math.cos(p[0]*.13+p[1]*.07))||1;
  const smoke=(scale,tilt,drift,phase)=>{
    const profile=[[0,.25],[.16,.31],[.32,.72],[.41,.78],[.58,.5],[.73,.68],[.91,.42],[1,.032]];
    const band=(u,s)=>Array.from({length:n},(_,i)=>{
      const v=2*Math.PI*i/n+phase*.31+u*.49;
      const d=r*scale*s*(.94+.19*Math.sin(v*3+u*8)+.11*Math.cos(v*5-u*9));
      const x=p[0]+d*Math.cos(v)+r*u*(tilt+dir*.37*Math.sin(u*8+phase));
      const z=p[1]+d*Math.sin(v)+r*u*(drift+.29*Math.cos(u*9+phase));
      return [x,k.y+y+h*u*(.66+.34*scale+.097*Math.cos(v+u*4)),z];
    });
    let low=band(...profile[0]);
    for(let j=1;j<profile.length;j++){
      const high=band(...profile[j]);
      for(let i=0;i<n;i++){
        const b=(i+1)%n;
        k.batch.face([low[i],high[i],high[b],low[b]],hot?(j===1?0xecab70:0x817773):0xbed3d4);
      }
      low=high;
    }
  };
  smoke(1,1.46,.32,.5);
  if(!hot)smoke(.59,.41,-.24,2.1);
  k.layer=old;
}
