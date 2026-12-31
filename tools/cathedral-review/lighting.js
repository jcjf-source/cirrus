import {gardenSuns,skyBodies} from '../../js/halls/realms/suns.js';
// The geometry uses flat vertex colours. Keep the light legible on a
// phone, while preserving the time of day and temperature of each study.
export const light={
  ivory:{
    sky:[0x6d89aa,0xd4d9de,0x919ea9],mist:0xcbd4de,density:.0051,
    sun:[0xfff1e2,2.84],fill:[0xcbdfff,0x91909c,1.52],bounce:0xc7d3eb,
    bearing:[-.84,1,.66],cloud:.72,
  },
  foundry:{
    sky:[0x28303a,0x9ca0a1,0x4d3f39],mist:0x959599,density:.0055,
    sun:[0xffdfb7,2.24],fill:[0xaac6e7,0xf77d37,1.46],bounce:0xd99662,
    bearing:[-.8,1.1,.27],cloud:1,
  },
  archive:{
    sky:[0x080e17,0x322629,0x111b21],mist:0x33282a,density:.0082,
    sun:[0xffdaa0,2.03],fill:[0xb4c3dc,0x77402d,1.12],bounce:0xf0a958,
    bearing:[-.7,1.65,.48],cloud:0,
  },
  winter:{
    sky:[0x385a71,0xc5d3e0,0x708aa3],mist:0xbacddf,density:.0062,
    sun:[0xdeecff,2.59],fill:[0xd4eeff,0x769ab7,1.35],bounce:0xb2d9e9,
    bearing:[-.95,.86,-.43],cloud:.62,
  },
  garden:{
    sky:[0x474867,0xe5c6b5,0x6c6a7d],mist:0xc8b2af,density:.0046,
    sun:gardenSuns.amberLight,fill:[0xc4c5ec,0x7d826f,1.32],bounce:0xddc5ff,
    bearing:gardenSuns.amber,cloud:.55,
  },
  unsetting:{
    sky:[0xba4c32,0xffca6d,0x98513b],mist:0xe5a45d,density:.0052,
    sun:[0xffdc9c,3.33],fill:[0xffe3c6,0xbb6632,1.11],bounce:0xffbf83,
    bearing:[-.85,.73,.53],cloud:.84,
  },
};

export const atmosphere=`
uniform float clouds;
${skyBodies}
vec3 weathering(vec3 d,vec3 col){
  float h=abs(d.y);
  vec2 uv=d.xz/(h+.21)*vec2(.024,.038)+vec2(.31,.46);
  float n=weather(uv)+.65*weather(uv*.36);
  float rim=weather(uv+.003)-weather(uv);
  float lit=step(0.,d.y);
  float t=smoothstep(-.13,.34,n);
  vec3 vapour=mix(col*.43,edge*(1.08-.3*lit),t);
  vapour+=max(0.,rim)*(.6*edge+.12);
  col=mix(col,vapour,clouds*smoothstep(.0,.28,h));
  if(climate==1){
    float fall=max(0.,-d.y);
    col+=vec3(.38,.087,.016)*pow(fall,2.)*(.55+t);
  }
  if(climate==2){
    float lane=.35+.073*sin(d.x*7.+d.z*2.)+.026*sin(d.x*22.);
    float band=exp(-abs(d.y-lane)*16.)*smoothstep(.12,.48,d.y);
    col+=vec3(.018,.185,.139)*band*(.5+.45*t+.05*cos(d.x*110.));
  }
  return bodies(d,col);
}`;
