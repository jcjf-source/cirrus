// On the low graphics setting there's no second scene render. Intersect
// the reflected sightline with the roof of the current chamber instead.
// These are static fittings only. Moving objects still need the desktop
// mirror. All distances are in room metres above the -18 m water.
export const ceiling = `
uniform vec3 courtCentre;
uniform vec2 domeCentre, clusterCentre, stillCentre;

float seam(float d, float w) {
  return 1.-smoothstep(w*.43,w,abs(d));
}

// Match irisLeaf's twelve curved plates, including the sweep at the hub.
vec3 diaphragm(vec2 q) {
  float d=length(q), t=clamp((d-2.03)/19.21,0.,1.);
  float a=degrees(atan(q.x,-q.y+.00001))-225.-71.*pow(1.-t,1.12);
  float s=mod(a,30.);
  vec3 plate=vec3(.054,.045,.054);
  if (mod(a,60.)<30.) {
    plate=mod(a,120.)<30.?vec3(.62,.326,.101):vec3(.31,.233,.476);
    plate*=(.58+.42*sin(.10472*s))*(1.-.74*t);
    plate*=1.-.69*max(seam(t-.4,.014),max(seam(t-.72,.014),seam(t-.91,.014)));
  }
  plate=mix(plate,vec3(.036,.024,.019),seam(s-3.2,4.));
  plate+=vec3(.121,.083,.047)*seam(s-3.8,1.61);
  float limb=mod(a+33.*t-4.,30.)-15.;
  plate=mix(plate,vec3(.121,.114,.108),seam(limb*d,.48*57.)*(1.-t));
  if (d<2.48) return vec3(.288,.137,.047)+vec3(1.,.58,.21)*seam(d,1.34);
  if (d>21.19) return vec3(.033,.031,.042)+vec3(.16,.112,.071)*seam(d-21.49,.38);
  return plate;
}

// Twenty-four ribs on a half ellipsoid with an open centre. Solve for
// the upper intersection, then locate the latitude of the brass hoop.
vec3 glassDome(vec3 sky, vec2 p, vec2 slope) {
  vec2 x=(p+21.06*slope)/19.88, v=slope*(10.8/19.88);
  float a=dot(v,v)+1.,b=dot(x,v),c=dot(x,x)-1.;
  if (c>=0.) return sky;
  float h=(sqrt(max(b*b-a*c,0.))-b)/a;
  if (h>.9781) return sky;
  vec2 q=x+v*h;
  float u=atan(q.y,q.x+.00001)*3.8197186;
  float lat=asin(h)*3.67377;
  vec3 glass=mod(u,3.)<1.?vec3(.76,.53,.263):
             mod(u,2.)<1.?vec3(.29,.563,.64):vec3(.391,.393,.697);
  float rib=max(seam(fract(u+.5)-.5,.084),seam(fract(lat+.5)-.5,.092));
  return mix(glass*(.26+.089*floor(lat)),vec3(.038,.028,.031),rib);
}

vec3 underGlass(vec3 sky, vec2 slope) {
  vec2 p=vGarden.xz-courtCentre.xz;
  if(dot(p,p)<530.){
    vec2 q=p+23.43*slope;
    if(length(q)<24.74)return diaphragm(q);
    // Lanterns in the surrounding bays, seen on a grazing ray.
    vec2 v=normalize(slope+vec2(.00001));
    float b=dot(p,v);
    float farWall=sqrt(b*b+765.-dot(p,p))-b;
    vec2 hit=p+farWall*v;
    float h=farWall/max(.01,length(slope));
    float bay=mod(atan(hit.x,-hit.y+.00001)*1.90986,12.);
    if((bay>1.&&bay<3.)||(bay>7.&&bay<9.)||bay>10.)return sky*.49;
    float x=(fract(bay)-.5)*14.;
    float arch=seam(length(vec2(x,max(0.,h-14.46)))-6.21,1.21);
    vec3 wall=vec3(.014,.013,.023)+vec3(.067,.052,.042)*arch;
    float cord=seam(x,.164)*smoothstep(10.,12.,h);
    float lamp=seam(length(vec2(x,h-10.)),1.15);
    float side=seam(length(vec2(abs(x)-1.57,h-12.47)),.59);
    wall+=vec3(.185,.12,.068)*cord+vec3(1.,.79,.41)*(lamp+side);
    return wall+vec3(.101,.072,.124)*seam(x-2.3,.31);
  }
  p=vGarden.xz-domeCentre;
  if(dot(p,p)<162.)return glassDome(sky,p,slope);
  p=vGarden.xz-clusterCentre;
  if(dot(p,p)<162.){
    vec2 sides=p+vec2(0.,9.82)+3.84*slope;
    float pair=seam(length(vec2(abs(sides.x)-8.,sides.y)),1.07);
    p.y+=11.5;
    float lamp=seam(length(p+5.63*slope),1.57);
    vec2 q=p+6.74*slope;
    float u=atan(q.y,q.x+.00001)*.95492966;
    float beads=seam(length(q)-4.35,.78)*seam(fract(u+.5)-.5,.167);
    float limb=seam(length(p+12.31*slope)-2.49,1.4);
    return sky*.54+vec3(.119,.101,.089)*limb+vec3(1.16,.88,.41)*(lamp+beads+pair)+
      vec3(.19,.117,.036)*seam(length(p+9.12*slope)-4.35,.247);
  }
  // The hexagonal well has straight radial seams and a violet rosette.
  vec2 q=vGarden.xz-stillCentre+20.*slope;
  float d=length(q),u=atan(q.y,q.x+.00001)*3.8197186;
  float ribs=seam(fract(u+.5)-.5,.083);
  vec3 glass=vec3(.074,.064,.099)*(1.-.57*ribs);
  glass+=vec3(.073,.042,.031)*seam(fract(d*.161+.5)-.5,.03);
  glass+=vec3(.5,.31,.77)*seam(d,1.62);
  for(int i=1;i<=3;i++)glass+=vec3(.22,.14,.056)*seam(d-1.66*float(i),.184);
  return mix(glass,sky,smoothstep(20.,25.,d));
}
`;
