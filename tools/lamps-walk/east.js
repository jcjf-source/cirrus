import { T, TAU } from '../../js/gfx.js';
import { prop } from '../../js/realmprops.js';
import { basalt,cap,brass,marble,both,round,half } from './stone.js';
import { amber,ember,ice,ribbon,glow,flecks,wax,flame } from './light.js';
const { PI,sin,cos }=Math;

// The same hooped lantern the procession carries. Two batches move through
// the cloister, each followed by small flames and pools of reflected light.
function procession(c,path,count){
  const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)),false,'catmullrom',.28);
  const source=prop('lampLantern').children[0];
  const lanterns=new T.InstancedMesh(source.geometry,source.material,count);
  lanterns.instanceMatrix.setUsage(T.DynamicDrawUsage);
  lanterns.frustumCulled=false;
  c.w.g.add(lanterns);
  const halo=c.own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 eyeUV;
      void main(){
        eyeUV=uv-.5;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        eye.xy+=position.xy;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 eyeUV;
      void main(){
        float d=length(eyeUV), light=exp(-170.*d*d)+.45*pow(max(0.,1.-2.*d),3.);
        gl_FragColor=vec4(1.43,.66,.19,light);
        #include <colorspace_fragment>
      }`}));
  const reflection=c.own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 shadow;
      void main(){shadow=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 shadow;
      void main(){
        gl_FragColor=vec4(1.,.42,.11,.4*pow(max(0.,1.-2.*length(shadow)),2.4));
        #include <colorspace_fragment>
      }`}));
  const sparks=new T.InstancedMesh(new T.PlaneGeometry(2.6,2.6),halo,count);
  const light=new T.InstancedMesh(new T.PlaneGeometry(4.2,4.2).rotateX(-half),reflection,count);
  for(const batch of [sparks,light]){
    batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    c.w.g.add(batch);
  }
  const v=new T.Vector3(),m=new T.Matrix4(),length=curve.getLength();
  c.live.push(({clock})=>{
    for(let i=0;i<count;i++){
      const t=(i/count+clock*2.4/length)%1;
      curve.getPointAt(t,v);
      const fade=Math.min(1,Math.min(t,1-t)*50);
      const y=.82+.186*sin(i*1.63+clock*2.41);
      m.makeScale(1.33*fade,1.33*fade,1.33*fade).setPosition(v.x,y,v.z);
      lanterns.setMatrixAt(i,m);
      sparks.setMatrixAt(i,m.makeTranslation(v.x,y+.39,v.z));
      light.setMatrixAt(i,m.makeTranslation(v.x,.081,v.z));
    }
    for(const batch of [lanterns,light,sparks])batch.instanceMatrix.needsUpdate=true;
  });
}

export function vigil(c){
  const {put,block,base,solid,track,medal,saint,arcade,ruin}=c;
  // A single U around the open sky, with a narrow cut across it where
  // the player can reach the approaching column before it arrives.
  const course=[[0,4],[0,-57],[3,-60],[39,-60],[42,-57],[42,4]];
  track(course,2.09);
  track([[0,-28],[42,-28]],1.43);
  both(s=>{
    const left=s*3.58,right=42-left,top=-60+left;
    procession(c,[[left,3],[left,-12],[left,-29],[left,-49],[left,top+5],[left+5,top],
      [18,top],[right-6,top],[right,top+6],[right,-47],[right,-29],[right,-13],[right,3]],s<0?45:38);
    const x=s<0?0:42;
    medal(x,-28,6.2,1);
    medal(x,-60,6.4,3);
    ruin(x+s*12.35,-43,-s*half,1.2);
    ruin(x+s*12.47,-9,-s*half,1.28);
    saint(x+s*12,-63,-s*.78,1.28);
    arcade(x-s*10.05,-43.17,3,-s*half,1.26);
    arcade(x-s*10.05,-10.44,4,-s*half,1.18);
    put('Arm',x+s*12.12,-40,s<0?0:PI,1.2,9.7);
    put('Chandelier',x+s*7.1,-40,0,1.26,9.7);
    for(let i=0;i<10;i++){
      const z=-1.21-6.36*i;
      for(const d of [-1,1]){
        const u=x+d*6.56;
        if((Math.abs(z+28)<4||i===9)&&d===-s)continue;
        put('Pier',u,z,0,1.09);solid(u,z,.51,2.78);
        put('Vigil',u,z-1.69,-d*half,1.61);
        put('Drift',u,z-3.73,-d*half,1.31,0,1.43);
      }
    }
    for(let i=0;i<5;i++){
      const u=12.75+i*4.1;
      put('Bridge',u,-28+3.7*s,s<0?PI:0,1,-.32);
      put('Anchor',u,-28+3.02*s,0,1.12);
    }
  });
  // A sunken garden of lights, visible over the inner rail.
  c.column(21,-44,7.6,-19,15.6,basalt,7.6);
  c.column(21,-44,7.85,-3.47,.36,brass);
  round(16,(a,i)=>{
    const x=21+6.42*sin(a),z=-44+6.42*cos(a);
    put('Votive',x,z,a,1.06,-3.14);
    if(i%2===0)put('Sconce',21+3.9*sin(a),-44+3.9*cos(a),a,1.53,-3.14);
  });
  put('Niche',21,-44,0,1.31,-3.2);
  ruin(8.8,-73.3,0,.94);
  ruin(33.2,-73.3,0,.94);
  base(21,-71.3,14,6.1);
  put('Shrine',21,-70.26,0,1.88);
  for(const x of [2.3,8.6,14.9,21.2,27.5,33.8,40.1]){
    put('Bank',x,-66,0,1.48);
    put('Drift',x+3,-66,0,1.16,0,1.6);
  }
  c.portal(42,-4.65,2.44);
  glow(c,21,-44,10,amber,.23,-2.91);
  flecks(c,[[21,-44,-3,7,16,90],[21,-67,.6,9,9,38]],0xffe1a0);
}


// Four winders pull two wicks through one another. The glow runs from
// drum to drum. These crossings demonstrate timing, without applying damage.
export function spindle(c){
  const {P,put,base,solid,tube,track,medal,ruin,saint,arcade,line,column}=c;
  const motes=[];
  track([[0,4],[0,-67]],2.64);
  medal(0,-33,10.8,2);
  c.circle(0,-33,4.83,.12);
  c.circle(0,-33,4.45,.037);
  for(const p of P.slice(2,6)){
    const {x,z}=p,s=Math.sign(x),d=Math.sign(z+33),a=Math.atan2(-x,-z-33);
    const u=x+5*s,v=z+3.4*d;
    base(u,v,11.5,6.62,0,a);
    put('Spindle',u,v,a,3.46);
    solid(u,v,2.84,5.79);
    const tx=u+3.41*Math.sin(a),tz=v+3.41*Math.cos(a);
    // Guide the loose end around a hot brass eye in front of each drum.
    tube([[u,4,v],[u-.74*s,4.5,v-.5*d],[u-1.95*s,3.68,v-1.32*d],[tx,.42,tz]],.19,marble);
    column(tx,tz,.62,.05,.37,brass,.49);
    glow(c,tx,tz,4.03,ember,.61,.44);
    motes.push([tx,tz,.21,.94,3.8,14]);

    const rx=x+s*9.65,rz=z+d*6.55;
    base(rx,rz,15.8,4.37,0,a);
    put('Braids',rx,rz,a,3.86);
    both(j=>{
      const m=rx+j*6.8*cos(a),n=rz-j*6.8*sin(a);
      put('Pier',m,n,a,3.89);
      put('Vigil',x+3.85*j*cos(a),z-3.85*j*sin(a),a,1.89);
      put('Moulds',x+5.6*j*cos(a),z-5.6*j*sin(a),a,1.31);
    });
    medal(x,z,3.4,1);
  }
  both(s=>{
    const start=[27.2*s,-14.504],end=[-27.2*s,-51.496];
    for(const side of [-1,1])line(start,end,.13,.068,.007,brass,.47*side);
    line(start,end,.78,.067,.006,basalt);
    ribbon(c,s<0?[start,end]:[end,start],2.74,s<0?ember:amber,2,s<0?9.6:13.34);
    ruin(43.5*s,-33,-s*half,1.14,1);
    arcade(24.25*s,-33,3,-s*half,1.19);
    for(const z of [-28.12,-33,-37.88]){
      const x=14.3*s;
      put('Wheel',x,z,-s*half,.96);
      solid(x,z,1,2.73);
      put('Vigil',x-s*1.63,z,-s*half,1.46);
    }
    for(const z of [-5,-55,-65]){
      const x=(z===-65?9:5.41)*s;
      put('Pier',x,z,0,1.68);
      solid(x,z,.87,4.18);
      put('Votive',x,z+1.5,0,1.18);
    }
    saint(13.55*s,-72,-s*.35,1.49);
    ruin(28*s,-79,-s*.12,1.17);
  });
  base(0,-78.11,18,10.3);
  put('Spindle',0,-77.71,0,5.11);
  put('Braids',0,-82,0,4.22);
  put('Bank',0,-73.1,0,2.2);
  motes.push([0,-33,.09,3,1.9,38],[0,-74,.63,6.9,9,58]);
  flecks(c,motes,0xff9950);
  glow(c,0,-33,4.4,ember,.26);
}

// Both visits end at this same belfry. On the return visit the press
// handles have been taken away and the two extinguishers are in their place.
function bellCourt(c){
  const {P,put,base,block,column,ruin,saint,arcade,dark}=c;
  const {x,z}=P.at(-1);
  base(x,z-23.65,34,13.4);
  for(let i=0;i<4;i++)block(x,z-24.93,22-i,13-i*1.26,.3*i,.34,i===3?brass:cap);
  put('Gate',x,z-28.14,0,4.85,1.31);
  put('Bell',x,z-23.62,0,3.92,1.31);
  const clouds=[];
  both(s=>{
    const u=x+20.95*s;
    ruin(x+s*27.84,z,-s*half,1.42);
    saint(x+s*18.25,z-21.12,-s*.71,1.81);
    arcade(x+s*21.9,z+4.68,4,-s*half,1.55);
    base(u,z-6.53,10.1,22);
    for(let j=0;j<2;j++){
      const v=z-12.63+10.61*j;
      const px=u+s*(j?0:-2);
      const a=-s*(j?1.4:1.04);
      column(px,v,4.75,-.03,.53,basalt,4.43);
      column(px,v,4.47,.5,.2,brass,4.53);
      put(dark?'Hood':'Press',px,v,a,2.08,.71);
      put(dark?'Remains':'Bank',px-s*2.15,v+1.22,a,1.64,.71);
      if(dark)c.w.smokes.push([px-s*2.15,1.19,v+1.22,2.2,0xbcc7ef]);
      else clouds.push([px-s*1.89,v+1.63,1.41,1.04,4,32]);
    }
    for(let j=0;j<7;j++){
      const a=.17+j*.36,u=x+18.93*s*sin(a),v=z-18.93*cos(a);
      put(dark?'Remains':'Bank',u,v,-s*a,1.32);
      if(!(j%2))put('Tapers',x+19.5*s*sin(a+.18),z-19.5*cos(a+.18),-s*(a+.18),1.58);
    }
    const u2=x+s*12.35;
    put('Pier',u2,z-23.84,0,3.57);
    put('Bowl',u2,z-23.84,0,1.83,8.69);
    if(dark)c.w.smokes.push([u2,8.65,z-23.84,2.83,0x8892af]);
    else clouds.push([u2,z-23.84,8.7,1.24,9.4,42]);
  });
  if(!dark){
    const v=z-19.83;
    for(let j=-3;j<=3;j++)put('Vigil',x+j*1.64,v,0,1.5,.67);
    flecks(c,clouds,amber);
    return;
  }
  // One surviving flame is held above the rail, past the playable radius.
  const v=z-17.88;
  column(x,v,1.18,0,.91,basalt,1.01);
  column(x,v,1.09,.91,.23,brass);
  put('Cradle',x,v,0,2.41,1.14);
  flame(c,x,v,2.54,1.97);
  glow(c,x,v,6.44,amber,.6);
  glow(c,x,v,4.24,amber,.62,2.78,true);
  c.w.wicks=[[x,2.73,v,.32]];
  c.w.lamps.push([x,2.87,v+.44,1.78,0,0xffb556]);
  flecks(c,[[x,v,2.74,.78,6.46,29]]);
  flecks(c,[[x,z,15,23,15,258],[10,-16,10,16,10,100]],0xa1c1e9,-1);
}

export function bailiff(c){
  const {put,base,solid,block,line,ruin,saint,track,medal}=c;
  // The weight of each offering is stamped into a slab along this L.
  const aisle=[[0,4],[0,-24],[30,-24],[30,-41.8]];
  track(aisle,3.4);
  for(const [x,z,a,n] of [[0,3,0,6],[3,-24,-half,6],[30,-27,0,3]]){
    for(let j=0;j<n;j++){
      const u=x-sin(a)*j*4.48,v=z-cos(a)*j*4.48;
      block(u,v,5.73,4.4,.001,.008,brass,a,'vein');
      block(u,v,5.62,4.29,.009,.004,j%2?basalt:cap,a);
      block(u,v,.44,.44,.013,.005,brass,PI*.25);
    }
  }
  medal(0,-24,6.5,1);
  medal(30,-24,6.5,1);
  for(const [x,z,a,k] of [[-7.3,.1,half,1.69],[7.3,.1,-half,1.69],[-8.32,-24,half,2.21],[0,-32.27,0,1.67],
    [30,-16.2,PI,.93],[39.07,-24,-half,1.96]]){
    put('Press',x,z,a,k);solid(x,z,k*1.1,k*3.93);
    put('Moulds',x+k*1.31*sin(a),z+k*1.31*cos(a),a,1.04);
    glow(c,x+k*.71*sin(a),z+k*.71*cos(a),4,ember,.36,.086);
  }
  both(s=>{
    const z=-24+s*6.02;
    base(15,z,12,4.6);
    for(let i=0;i<3;i++){
      const x=11.5+i*3.5;
      put('Casting',x,z,s<0?0:PI,1.47);
      put('Vigil',x+1.45,z,s<0?0:PI,1.6);
    }
    const course=[[5.63,z],[24.37,z]];
    line(...course,1.02,.013,.023,basalt);
    ribbon(c,course,.52,amber,1,1.68);
    ruin(15*s,1,-s*half,.62);
    saint(30+13.98*s,-32.32,-s*.65,.51);
  });
  ruin(-15,-26.28,half,1.1);ruin(-1,-40.81,0,1.12);
  ruin(46.32,-24,-half,1.02);
  c.portal(30,-33.42,2.91);
  bellCourt(c);
}

export function snuffer(c){
  const {put,solid,ruin,saint,track,medal}=c;
  track([[-3,3],[16,-18],[16,-31.42]],1.32);
  medal(16,-18,5.8,2);
  both(s=>{
    for(let j=0;j<6;j++){
      const x=2.72*j+s*2.66,z=-3.06*j+s*2.36;
      put('Remains',x,z,-.726,1.21);
      if(j%2===1)c.w.smokes.push([x,.36,z,.87,0x9297ae]);
    }
    const x=16+5.72*s;
    put('Hood',x,-18,-s*half,1.51);
    solid(x,-18,1.4,5.61);
    put('Remains',x-s*1.65,-18,-s*half,1.6);
    for(let i=0;i<4;i++){
      const u=16+4.25*s,v=-23-i*2.48;
      put('Vigil',u,v,-s*half,1.83);
    }
    glow(c,x,-18,6.28,ice,.29);
    saint(16+s*13.27,-21.6,-s*.65,.53);
  });
  ruin(-5,-13,half-.68,.87);
  ruin(28,-8,-half,.92);
  bellCourt(c);
}
