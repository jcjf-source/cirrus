import { T, TAU } from '../../js/gfx.js';
import { basalt,cap,brass,half,both,round } from './stone.js';
import { amber,ice,glow,flecks,ribbon } from './light.js';
const {PI,sin,cos,min,max,hypot,atan2}=Math;
const pale=0xffcf89;
const fit=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const a=fit(t);return a*a*(3-2*a)};

// One pivot for the lens, the shaft and its target. Translate the moving
// head in its own coordinates, as the regular workshop machinery does.
function lantern(c,x,z,k,y,color,radius){
  const group=c.loose('Projector',x,z,0,k,y),head=group.getObjectByName('head');
  const hub=new T.Vector3(x,y+k*1.5,z);
  const lens=glow(c,x,z,k*1.8,color,1,hub.y,true);
  const shaft=c.own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(color)},power:{value:0}},
    vertexShader:`varying vec2 v;varying vec3 eye,n;
      void main(){
        v=uv;vec4 view=modelViewMatrix*vec4(position,1.);
        eye=view.xyz;n=normalMatrix*normal;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`varying vec2 v; varying vec3 eye,n; uniform vec3 tint;uniform float power;
      void main(){
        float face=abs(dot(normalize(n),normalize(eye)));
        float stripe=.82+.1*cos(v.x*119.38)+.08*cos(v.x*62.832);
        float soft=smoothstep(.0,.21,face)*(.22+.78*face);
        gl_FragColor=vec4(tint,power*soft*stripe*(.29+.71*(1.-v.y)*(1.-v.y)));
        #include <colorspace_fragment>
      }`
  }));
  const tube=c.add(new T.CylinderGeometry(radius,.35*k,1,48,1,true),shaft);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3();
  return (u,h,v,power)=>{
    dir.set(u,h,v).sub(hub);
    const length=dir.length(),lead=.56*k;
    group.rotation.y=atan2(dir.x,dir.z);
    head.rotation.x=-atan2(dir.y,hypot(dir.x,dir.z));
    dir.normalize();
    lens.position.copy(hub).addScaledVector(dir,lead);
    lens.material.uniforms.power.value=power;
    tube.position.copy(hub).addScaledVector(dir,.5*(length+lead));
    tube.scale.y=length-lead;
    tube.quaternion.setFromUnitVectors(up,dir);
    shaft.uniforms.power.value=power*.155;
  };
}

// A small cut-paper shadow thrown onto the taut centre of the wax cloth.
// Two pilgrims keep vigil. When the shutters line up, a third shadow
// steps into the pool that should have held only a single candle.
function projection(c,x,z,k,side,y=0){
  const paper=document.createElement('canvas');
  paper.width=1024;paper.height=512;
  const ctx=paper.getContext('2d');
  ctx.translate(512,256);
  const wash=ctx.createRadialGradient(0,0,0,0,0,246);
  wash.addColorStop(0,'#fff7c1');wash.addColorStop(.57,'#ffcc70');
  wash.addColorStop(.93,'#e89738');wash.addColorStop(1,'#d2792600');
  ctx.scale(1.4,1);ctx.fillStyle=wash;ctx.fillRect(-250,-250,500,500);ctx.scale(1/1.4,1);
  ctx.strokeStyle='#682e198a';
  for(const r of [187,196]){
    ctx.lineWidth=r===187?4:2;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
  }
  ctx.fillStyle='#542013ab';
  for(let j=0;j<48;j++){
    ctx.rotate(TAU/48);
    ctx.beginPath();ctx.moveTo(0,-181);ctx.lineTo(4,-176);
    ctx.lineTo(0,j%4?-165:-149);ctx.lineTo(-4,-176);ctx.closePath();ctx.fill();
  }
  ctx.fillStyle='#241824';
  if(side>0)ctx.scale(-1,1);
  function fill(path){ctx.fill(new Path2D(path))}
  if(side){
    fill('M-105 134 Q-90 96 -83 68 Q-104 1 -85 -41 Q-82 -103 -40 -126 Q-3 -132 23 -72 L13 -67 L4 -36 L-14 -35 L-3 -14 Q29 20 59 9 L82 27 L72 45 Q53 50 34 48 L46 138 Q-19 167 -105 134Z');
    fill('M69 112 L70 -33 L60 -38 L60 -47 L89 -47 L89 -38 L78 -33 L80 112Z');
    ctx.fillStyle='#ffc278';
    fill('M-42 -83 Q-18 -97 5 -69 L-3 -44 Q-7 -72 -27 -73 L-45 -50Z');
    fill('M-79 96 Q-40 46 -66 -15 Q-26 11 -57 78 L-49 49Z');
    fill('M-22 -7 Q-4 27 34 28 Q6 40 -22 -7Z');
    ctx.fillStyle='#fffbe4';fill('M74 -52 Q49 -55 78 -109 Q71 -91 85 -80 Q98 -59 74 -52Z');
  }else{
    fill('M-60 129 Q-42 105 -38 77 L-38 -6 L-25 -63 L0 -126 L25 -63 L38 -6 L38 77 Q42 105 60 129 Q0 160 -60 129Z');
    ctx.fillStyle='#ffdb84';fill('M-19 -42 Q-9 -70 0 -73 Q9 -70 19 -42 L0 -14Z');
    ctx.fillStyle='#241824';fill('M-13 -41 Q0 -62 13 -41 L0 -21Z');
    ctx.fillStyle='#fff9dc';fill('M0 62 Q-35 49 0 -2 Q-7 18 12 30 Q31 56 0 62Z');
  }
  const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;
  const mat=c.own(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false}));
  const image=c.add(new T.PlaneGeometry(2.43*k,1.21*k),mat,x,y+1.89*k,z+.084*k);
  image.renderOrder=3;
  return (v,clock)=>{
    mat.opacity=v;
    image.position.x=x+.052*k*sin(clock*1.24+side);
    image.scale.y=1+.02*cos(clock*1.66);
  };
}


export function theatre(c){
  const {put,solid,base,medal,saint,ruin,track,arcade}=c;
  const x=-15,z=-42,back=-56,k=3.12;
  track([[0,1],[-15,-17],[-15,-41]],1.86);
  medal(x,-17,5.26,1);
  both(s=>{
    put('Tapers',s*6.8,1.42,0,1.41);
    put('Cradle',s*4.88,-4,0,1.72);
    put('Screen',x+s*8,-17,-s*half,1.63);
    for(let j=-1;j<=1;j++)solid(x+s*8,-17+j*2.25,1,5.49);
    put('Bank',x+s*6.73,-17,-s*half,1.58);
    ruin(x+s*27,-43,-s*half,1.47);
    saint(x+s*22,-58,-s*.39,1.43);
    arcade(x+s*21,-33,3,-s*half,1.4);
    for(let i=0;i<5;i++){
      const v=-31-i*5;
      put('Votive',x+s*18.55,v,-s*half,1.24);
      put('Drift',x+s*18.72,v-2.54,-s*half,1.5,0,2);
    }
  });
  // The aisle and the darkroom are still open before the puzzle is solved.
  // Its exit appears at any of the focusing marks once all three are lit.
  const stations=[],gates=c.w.lay.gates;
  const step=12.9;
  gates[0].locked=true;
  for(const side of [-1,0,1]){
    const u=x+step*side;
    base(u,back-5.3,13.55,6.17);
    put('Gate',u,back-5,0,2.53);
    put('Screen',u,back,0,k);
    for(let j=-2;j<=2;j++){
      solid(u+j*2.53,back,1.52,10.3);
      put('Vigil',u+j*2.25,back+1.91,0,1.99);
    }
    const source=u+(side>0?-4.52:4.52),v=z+8.2;
    const aim=lantern(c,source,v,1.87,0,pale,3.15);
    const shadow=projection(c,u,back,k,side);
    solid(source,v,1.32,4.15);
    c.circle(source,v,2,.082);
    medal(u,z,3.84,3);
    c.circle(u,z,2.74,.13);
    const pool=glow(c,u,z,6.03,amber,.42);
    const ring=Array.from({length:73},(_,j)=>[u+sin(TAU*j/72)*2.75,z+cos(TAU*j/72)*2.75]);
    const tracer=ribbon(c,ring,.97,amber,0);
    const spill=glow(c,u,back+2,6.7,pale,.2);
    if(side!==0)gates.push({i:2,id:'secret',x:u,z,locked:true});
    stations.push({u,side,pool,tracer,spill,aim,shadow,on:false});
  }
  flecks(c,stations.map(({u})=>[u,-48,.28,5.9,8,64]),pale);
  const focus=new T.Vector3(),turn=new T.Quaternion();
  let solved=false;
  c.live.push(({p,mode,camera,manual,hint,clock,t,steady})=>{
    for(const slot of stations){
      if(!slot.on&&mode==='walk'&&hypot(p.x-slot.u,p.z-z)<2.81){
        slot.on=true;
        slot.since=t;
        const n=stations.filter(s=>s.on).length;
        solved=n===3;
        if(solved){
          for(const g of gates)g.locked=false;
          hint('A third shadow. Pass behind the screen.');
        }else hint(n===1?'One lantern focused. Two to go.':'Two lanterns focused. One to go.');
      }
      const {u,side,shadow,aim,pool,spill,tracer}=slot;
      const power=slot.on?(steady?1:smooth((t-slot.since)*1.62)):0;
      const sway=1-power;
      const tilt=sin(clock*.86+side*2.1);
      aim(u+1.55*sway*tilt,1.89*k+1.4*sway*cos(clock+side),back+.33,.43+.64*power);
      pool.material.uniforms.power.value=.24+power*.57;
      tracer.material.uniforms.power.value=slot.on?.19:.82;
      spill.material.uniforms.power.value=.23+power*.3;
      shadow(power*(side||solved?1:.045),clock);
    }
    // Lower the view gently while the shutters are in reach so the player
    // can see the screen and the floor mark together. Never take over orbit.
    if(manual||mode!=='walk'||steady)return;
    const height=smooth((-p.z-30)/10)*smooth((p.z+54)/8);
    if(height===0)return;
    focus.set(p.x,8.38,p.z+15.94);
    camera.position.lerp(focus,height);
    turn.copy(camera.quaternion);
    camera.lookAt(p.x,2.24,p.z-7.53);
    camera.quaternion.slerp(turn,1-height);
    camera.fov+=(52-camera.fov)*height;
    camera.updateProjectionMatrix();
  });
}

// Behind the projection booth, the same frames face inward. The cold
// lights search the outer pavement. Only the gold pool reveals a shadow.
export function soul(c){
  const {put,loose,base,column,medal,track,saint,ruin,cutaway}=c;
  const z=-36;
  medal(0,0,5.43,3);
  track([[0,3],[0,z+17.38]],1.15);
  both(s=>{
    base(s*9.52,-10.4,9.15,5.22);
    put('Pier',s*12.63,-9.8,0,3.62);
    put('Remains',s*5.9,-3.5,0,2.15);
    put('Votive',s*6.3,2,0,1.4);
    const frame=loose('Screen',s*3.95,-10.35,0,1.9);
    cutaway(frame,s*5.4,-10.35,5.72,6.47);
    c.live.push(({p})=>{
      frame.position.x=s*(3.95+5.41*smooth((-p.z-1)/7.76));
    });
    for(let i=0;i<5;i++){
      put('Remains',s*4.93,-10.22-i*2.19,-s*half,1.32);
      if(i%2===0)glow(c,s*4.93,-10.22-i*2.19,2.84,ice,.38);
    }
    saint(17.92*s,-8.98,-s*.64,.61);
    ruin(29.6*s,z,-s*half,1.36);
    ruin(19.08*s,z-25.23,-s*.58,1.1);
  });
  base(0,z-28.42,22,8.03);
  put('Gate',0,z-28.55,0,4.72);
  put('Halo',0,z-26.16,0,2.84);
  // A gallery of blank screens. Leave the near edge open for the camera.
  for(let j=-4;j<=4;j++){
    const a=j*.48,x=21.52*sin(a),v=z-21.52*cos(a);
    base(x,v,10.86,6.9,0,-a);
    if(j%3===0)continue;
    put('Screen',x,v,-a,2.46);
    put('Remains',x-.88*sin(a),v+.88*cos(a),-a,2.28);
    glow(c,x-.38*sin(a),v+.38*cos(a),6.9,ice,.25,4.72,true);
  }
  const gold=new T.Color(pale),blue=new T.Color(ice);
  const clouds=[];
  let seen=false;
  for(const side of [-1,1,0]){
    const a=side*1.44,u=21.4*sin(a),v=z-21.4*cos(a);
    column(u,v,3.7,-.02,4.86,basalt,3.24,12);
    for(let i=0;i<3;i++)column(u,v,3.54+i*.08,4.8+i*.32,.32,i===1?cap:brass);
    put('Remains',u-2.28*sin(a),v+2.28*cos(a),-a,2.68,5.76);
    const k=side?2.34:2.95,colour=side?ice:pale;
    const aim=lantern(c,u,v,k,5.76,colour,side?2.78:3.16);
    const halo=glow(c,0,z,side?5.24:6.58,colour,side?.43:.98);
    const mat=c.own(new T.MeshBasicMaterial({color:side?blue:gold,transparent:true,
      blending:T.AdditiveBlending,opacity:side?.11:.26,depthWrite:false}));
    const spot=c.disk(0,z,side?2.7:3.18,mat,.087);
    const lip=c.circle(0,z,side?2.72:3.18,.044,mat,.089);
    const shade=!side&&projection(c,0,z-26,2.54,0,10.87);
    if(shade){
      base(0,z-26.12,12.5,4.32,10.87);
      put('Screen',0,z-26,0,2.54,10.87);
    }
    clouds.push([u,v,6.5,3.42,8.7,42]);
    c.live.push(({clock,p,hint})=>{
      const x=side?side*(8.87+2.13*sin(.64*clock+side)):4.1*sin(.57*clock);
      const d=side?z+6.6*cos(.71*clock+side):z+1.15+3.06*cos(.5*clock);
      const inside=hypot(p.x-x,p.z-d)<3.18;
      for(const item of [spot,halo,lip]){item.position.x=x;item.position.z=d}
      aim(x,0,d,side?.53:inside?1.54:1.13);
      if(!side){
        halo.material.uniforms.power.value=inside?1.43:.92;
        if(!seen&&inside){seen=true;hint('The light has found its shadow.')}
        shade(seen?1:0,clock);
      }
    });
  }
  flecks(c,clouds,ice);
  flecks(c,[[0,z,10,16,10,155]],0xafaade,-1);
}
