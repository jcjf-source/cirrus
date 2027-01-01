// The two bearings are fixed. What changes on the upper and lower walks is
// the light coming back from the house, the foliage and the pools.
import { EVEN } from '../../../fxkit.js';
import { Color } from '../../../three.js';

const high = {
  sky:[0x182030,0xb9a58a,0x575266],cloud:[0xd2c2aa,0x646376,0x222338],
  fog:0xa09893,hemi:[0xcfd2e1,0x836a56],sun:2.42,pearl:1.41,fill:.87,
};
const low = {
  sky:[0x161e35,0x8c959e,0x41465d],cloud:[0xb3bdc8,0x5b6375,0x202236],
  fog:0x838c9a,hemi:[0xb4c9e4,0x466062],sun:1.83,pearl:1.87,fill:.72,
};
const meeting = {
  sky:[0x151c30,0xa99586,0x47465c],cloud:[0xc5bdba,0x646075,0x1f2032],
  fog:0x92929b,hemi:[0xbfcce5,0x76645f],sun:2.21,pearl:1.75,fill:.78,
};
const chapters = {
  'two-shadows':meeting,
  'the-hothouse':{...high,cloud:[0xe4c38f,0x7d6970,0x343044],fog:0xb69d7f},
  'keep-it-dark':{...high,fill:.65,sun:1.96,sky:low.sky,fog:0x838493},
  'the-sun-trap':{...high,pearl:1.72},
  'the-cuttings':low,
  'high-water':{...low,fill:.85,sky:meeting.sky},
  'grafting-beds':{...low,sun:2.11,fog:0x959398},
  'the-sundial':{...meeting,fill:.68,sun:2.46,pearl:2.04},
  'the-citadel':{...meeting,fill:.94,pearl:1.72},
  'the-warrant':{...high,fill:1.09,pearl:2.01},
  'three-signs':{...low,cloud:[0x85889c,0x45445b,0x202239],fog:0x676a80,fill:.72,sun:1.58,pearl:1.29},
  'behind-the-veil':{...low,sky:[0x141628,0x66627a,0x282d48],cloud:[0x747388,0x373652,0x161b29],
    fog:0x585e71,hemi:[0xbccbe2,0x68565b],sun:1.17,pearl:1.03,fill:.72},
};

export function light(view,folder) {
  const {lightFor}=view, {sky,cloud,fog,hemi,sun,pearl,fill}=chapters[folder];
  // The same rim response as the darker halls. Keep the cloak legible
  // over shadowed timber and, below the dome, over its own reflection.
  const edge=folder==='behind-the-veil'?3.2:folder==='the-cuttings'||folder==='keep-it-dark'?2.55:1.34;
  return {...view, minPitch:-.29, minRadius:5, sky:{...view.sky, pearl},
    tone:{expo:.8,sat:.91,glow:.122,con:1.13,ao:1.36,low:[.924,.983,1.08],high:[1.025,1,.966]},
    lightFor(base){
      const v=lightFor(base);
      return {...v,sky,cloud,fog,hemi,edge,away:[.079,.086,.119],light:{...v.light,sun,sky:fill}};
    }
  };
}

export const mistColour=w=>w.fog?.color??new Color(chapters[w.lay.visit.folder].fog);

export function weather(w) {
  if(!w.dome)return;
  const hidden=w.lay.visit.folder==='behind-the-veil';
  w.lay.view.sky.bodies=bodies;
  Object.assign(w.dome.material.uniforms,{
    vapour:EVEN,skyTime:w.time,cover:{value:hidden?.36:.84},gardenMist:{value:mistColour(w)},
  });
}

// The same distant cloud bank is seen below the sky and across the
// water. Evaluate it in eye space so the edge of the reflection plane
// and the far clip don't appear as a hard horizontal stripe.
export const cloudBank=`
uniform vec3 gardenMist;
vec3 gardensInMist(vec3 d,sampler2D noiseMap,float t) {
  vec2 p=d.xz*vec2(1.37,1.13)*(1.04+1.7*d.y)+vec2(.0011,-.00045)*t;
  float form=texture2D(noiseMap,p).r;
  float curl=texture2D(noiseMap,p*3.17+form*.47).r;
  float edge=texture2D(noiseMap,p*7.71+curl*.26).r;
  float wool=smoothstep(.34,.76,.57*form+.29*curl+.14*edge-.89*d.y);
  float amber=1.-smoothstep(-.56,.63,d.x);
  vec3 colour=mix(vec3(.77,.78,1.07),vec3(1.18,.975,.814),amber);
  vec3 cloud=mix(vec3(.52,.53,.6),colour*1.42,wool);
  return gardenMist*cloud*(.93+.21*edge);
}
`;

// A sharp, pearled inner rim, the flaring side of the eclipse and the
// further veil of light. The angle in the tangent plane keeps the corona
// attached to the sun as the camera turns.
const bodies=cloudBank+`
uniform vec3 towardSun,towardMoon;
uniform sampler2D vapour;
uniform float skyTime,cover;
vec3 corona(vec3 d,vec3 axis,float radius,vec3 hue,vec3 col) {
  vec3 l=normalize(axis), x=normalize(cross(l,vec3(0.,1.,0.)));
  vec2 p=vec2(dot(d,x),dot(d,cross(x,l)));
  float u=distance(d,l)-radius, w=max(.00036,fwidth(u));
  float a=atan(p.y,p.x+.000001);
  float ray=.49+.23*sin(19.*a+sin(7.*a))+.13*sin(a*63.)+.15*sin(a*117.);
  ray+=.54*(texture2D(vapour,normalize(p+.00001)*.57).r-.5);
  float bead=pow(.5+.5*cos(a+sign(axis.x)*.97),33.);
  float rim=(1.8+1.23*ray+3.8*bead)*exp(-abs(u)*183.);
  float stream=(.61+ray*.27+bead*.54)*exp(-abs(u)*(19.-6.*ray));
  vec3 eclipse=vec3(.006,.007,.015)+hue*(.012+.079*exp(-abs(u)*67.));
  vec3 light=hue*(.135*exp(-abs(u)*6.1)+stream+rim)+vec3(.65)*bead*rim;
  return mix(eclipse,col+light,smoothstep(-w,w,u));
}
vec3 bodies(vec3 d,vec3 col) {
  float cool=smoothstep(-.56,.63,d.x);
  vec2 sheet=d.xz/(.29+max(0.,d.y));
  vec2 wind=vec2(.0011,.0003)*skyTime;
  float a=texture2D(vapour,sheet*.097+wind).r;
  float b=texture2D(vapour,sheet*.29+a*.22+wind*.88).r;
  float c=texture2D(vapour,sheet*1.01+vec2(a,b)*.175+wind*1.3).r;
  float air=.53*a+.31*b+.16*c;
  float veil=smoothstep(.27,.69,air)*smoothstep(.01,.26,d.y);
  vec3 shade=mix(vec3(.052,.048,.062),vec3(.024,.033,.057),cool);
  col*=mix(vec3(.97,.9,.78),vec3(.64,.72,.93),cool);
  col=mix(col*cover,shade+col*.18*cover,veil*.79);
  col+=(.42+.58*cover)*vec3(.197,.188,.168)*smoothstep(.5,.74,air)*veil;
  col=mix(gardensInMist(d,vapour,skyTime),col,smoothstep(.002,.192,d.y));
  col=corona(d,towardSun,.079,vec3(1.,.52,.135),col);
  return corona(d,towardMoon,.067,vec3(.74,.637,1.),col);
}`;
