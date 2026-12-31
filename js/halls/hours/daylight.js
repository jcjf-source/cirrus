// Six o'clock to twelve. The sun, the shadow of each gnomon, and the sky
// in the review camera all follow the same bearing. Covered visits take
// their fill from blue clerestories. The thirteenth hour sees the sky
// only as reflected light and a shaft through the broken clock.
const open={
  sky:[0x244d7c,0xe5d6ba,0x89aabd],cloud:[0xf1e6ce,0xa4a3a1,0x485066],
  fog:0xc6c6bd,sun:0xffecd0,hemi:[0xc4d8f5,0x836f5d],
  shade:[.043,.041,.051],rock:[0x413736,0x766657],
};
const gallery={
  ...open,sky:[0x29496c,0xf3dfc2,0x8aa6c0],cloud:[0xffeac3,0x9599a6,0x39435c],
  fog:0xcdd4dc,sun:0xffdfb2,hemi:[0xa7c7ee,0x6d6270],
};
const crown={
  ...open,sky:[0x244d79,0xffecc6,0x98bad5],cloud:[0xfff6df,0xa2a6ad,0x526078],
  sun:0xfff0d1,hemi:[0xbcd9ff,0x95775b],
};
const under={
  ...gallery,sky:[0x202a47,0xb7bbc7,0x6a7489],cloud:[0xe0ccb5,0x76778d,0x23243c],
  fog:0x979eb1,hemi:[0x94b8f1,0x736272],shade:[.035,.048,.078],
};

// Colour family, direction to the sun, key and sky illuminance, exposure.
const watches={
  'first-dial':      [open,   [-28,21,  7],3.85,1.03,1.07],
  'borrowed-time':   [open,   [-27,24, 12],3.64,1.04,1.08],
  'keep-it-dark':    [gallery,[-19,18, 23],3.25, .88,1.09],
  'loan-office':     [gallery,[-25,22, 13],3.33,1.01,1.11],
  'clock-street':    [gallery,[  9,22,-29],3.56,1.01,1.09],
  'high-water':      [open,   [ 21,27,-18],3.39,1.05,1.06],
  'long-swing':      [gallery,[ 24,24, -9],3.42, .95,1.13],
  'noon-gate':       [crown,  [-15,29, 16],3.19,1.06,1.06],
  'citadel':         [crown,  [-12,32, 13],3.12,1.11,1.09],
  'warrant':         [open,   [-28,21,-12],3.69,1.06,1.06],
  'three-signs':     [gallery,[-24,24, 15],3.32,1.05,1.09],
  'behind-the-veil': [under,  [-18,27, 13],2.72, .91,1.14],
};
export function daylight(hour){
  if(!hour.art)return {tone:{expo:1,sat:.78,glow:.075}};
  const [palette,dir,sun,sky,expo]=watches[hour.slug];
  const lightFor=base=>({
    ...base,...palette,bright:palette===open||palette===crown,clear:true,
    orb:{...base.orb,dir,size:.044},light:{...base.light,dir,sun,sky}
  });
  return {lightFor, tone:{expo:expo*.812,sat:.91,glow:.089,con:1.113,ao:1.26}};
}
