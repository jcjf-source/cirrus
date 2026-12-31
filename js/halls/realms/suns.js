// The directions belong to the world. Use the same vectors for the sky,
// for the shadow cameras and for the tips of the two garden gnomons.
export const gardenSuns={
  amber:[-.59,.45,-1],pearl:[.59,.45,-1],
  amberLight:[0xffd397,2.19],pearlLight:[0xe5d3ff,1.91],
};
const last={
  'the-last-bell':[.69,.45,-.72],
  'three-signs':[0,.61,-1],
  'behind-the-veil':[-.5,.115,-1],
};

export function suns(realm,folder){
  if(realm==='garden')return {bearing:gardenSuns.amber,second:gardenSuns.pearl,climate:3};
  if(realm==='unsetting')return {bearing:last[folder]??[-.25,.29,-1],climate:folder==='behind-the-veil'?5:4};
}

export function daylight(base,sky){
  if(!sky)return base;
  const {bearing,second,climate}=sky;
  return {...base,
    orb:{...base.orb,dir:bearing,size:.002},
    light:{...base.light,dir:bearing.map(v=>v*30),sun:second?gardenSuns.amberLight[1]:climate===5?1.93:base.light.sun},
    sun:second?gardenSuns.amberLight[0]:base.sun,
    ...(climate===5?{fog:0xb7909f,sky:[0x241840,0xfab26a,0x64415d],hemi:[0xbdc0ff,0x8c515e]}:{}),
  };
}

export const skyBodies=`
uniform vec3 towardSun;
uniform vec3 towardMoon;
uniform int climate;
vec3 eclipse(vec3 d,vec3 source,vec3 rim,float r,vec3 col){
  float u=length(d-normalize(source)),w=max(.0005,fwidth(u));
  float fade=1.-smoothstep(r-.0007,r+w,u);
  vec3 halo=rim*(.38*exp(-max(0.,u-r)*6.)+1.8*exp(-abs(u-r)*80.));
  return mix(col+halo,vec3(.029,.026,.04),fade);
}
vec3 evening(vec3 d,vec3 col){
  float h=smoothstep(-.05,.59,d.y);
  float dim=smoothstep(-.45,.42,d.x+.33*d.y);
  vec3 violet=mix(vec3(.23,.137,.32),vec3(.019,.008,.071),h);
  col=mix(col,violet,dim*smoothstep(-.54,.07,d.y));
  // Use world direction on the upper hemisphere. A star stays in
  // place when the viewer turns, including near the horizon.
  vec2 grid=d.xz/(max(d.y,.0)+.66)*56.;
  vec2 id=floor(grid);
  float seed=fract(sin(dot(id,vec2(34.32,78.679)))*40765.28);
  vec2 offset=.29*vec2(cos(392.*seed),sin(171.*seed));
  float size=length(fract(grid)-.5-offset);
  float point=1.-smoothstep(.013,.059+.027*seed,size);
  return col+vec3(.72,.68,1.)*point*step(.825,seed)*dim*smoothstep(.04,.19,d.y);
}
vec3 bodies(vec3 d,vec3 col){
  if(climate==3){
    col=eclipse(d,towardSun,vec3(1.,.59,.16),.132,col);
    col=eclipse(d,towardMoon,vec3(.84,.69,1.),.115,col);
  }
  if(climate==4||climate==5){
    if(climate==5)col=evening(d,col);
    float u=length(d-normalize(towardSun)),w=max(fwidth(u),.0007);
    float disc=1.-smoothstep(.081,.081+w,u);
    col+=vec3(1.,.53,.16)*(.46*exp(-u*2.3)+1.52*exp(-u*13.));
    col=mix(col,vec3(3.5,2.62,1.49),disc);
  }
  return col;
}`;
