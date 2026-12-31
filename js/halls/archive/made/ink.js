// How the black ink looks. The sea of it, the ink under a grating and the damp on a floor all mirror the same flames.
export const WATER = -5; // where the ink stands
export const FIRE_HUE = 'vec3(1.,.52,.19)';
// Follows a mirrored ray up to a height where candles stand and reads the picture of all the fires there (choir/light.js).
// Needs: fireGlow, fireGlowBox
export const SEEN = `vec3 seen(vec3 p, vec3 r, float h){ vec2 q=p.xz+r.xz*(h/r.y); vec4 f=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); if(f.z<.01) return vec3(0.); float y=f.w/f.z-p.y, k=smoothstep(.01,.5,f.z); return ${FIRE_HUE}*k*k*exp(-pow((y-h)/2.6,2.)); }\n`;
// The same on a dull floor, where a flame has no edge: it swells slowly and never fills up
export const GLIMMER = `vec3 glimmer(vec3 p, vec3 r, float h){ vec2 q=p.xz+r.xz*(h/r.y); vec4 f=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); if(f.z<.0001) return vec3(0.); float y=f.w/f.z-p.y; return ${FIRE_HUE}*f.z*f.z/(f.z*f.z+1.1*f.z+.5)*exp(-pow((y-h)/3.,2.)); }\n`;
// Ink in a small pool: the flames beside it are too near and too few for the ray above. The picture of the fires knows how far it is to them
// from any place, so the spot is found where each cluster is mirrored, drawn out a little by the ripple and broken across. Needs: grain
export const DASHES = `vec3 dashes(vec3 P, vec3 e, float t){ vec2 v=normalize(e.xz+vec2(1e-4)), s=vec2(-v.y,v.x); float slope=max(.2,-e.y/max(length(e.xz),.05)), sum=0.; vec2 w=texture2D(grain,P.xz*.21+vec2(.006,-.009)*t).rg-.5; float wob=w.r;
  for(int i=0;i<3;i++){ vec2 q=P.xz+v*1.6*float(i); vec4 f=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); if(f.z<.02) continue; vec2 d=q+f.xy/f.z-P.xz; float off=(dot(d,s)+wob*1.1)/.9, far=(dot(d,v)-(f.w/f.z-P.y)/slope)/2.8; sum=max(sum,smoothstep(.02,.3,f.z)*exp(-off*off-far*far)); }
  return ${FIRE_HUE}*sum*(.06+smoothstep(.52,.7,texture2D(grain,P.xz*vec2(.4,.78)+w*.16+vec2(.004,.013)*t).g)); }\n`;
// The colour of the ink at P, seen along e from d metres away. Needs also: grain, dusk (the colour of the hall over it)
export const INK_LOOK = SEEN + `// the lamps that hang high over the ink, one here and there, and the pale light between the beams
vec3 aloft(vec3 p, vec3 r){ vec2 q=(p.xz+r.xz*(24./r.y))/15., c=floor(q), h=fract(sin(vec2(dot(c,vec2(12.99,78.23)),dot(c,vec2(39.35,11.14))))*vec2(4375.5,2351.7)); float l=length(q-c-.25-.5*h); return ${FIRE_HUE}*step(.35,h.x)*(smoothstep(.2,.02,l)*.62+smoothstep(.42,.05,l)*.07); }
vec3 inkLook(vec3 P, vec3 e, float d, float t){
  float calm=1./(1.+d*.014);
  vec2 p=P.xz, a=texture2D(grain,p*.043+vec2(.011,.007)*t).rg-.5, b=texture2D(grain,p*.13-vec2(.017,.013)*t+a*.2).gr-.5, f=texture2D(grain,p*vec2(.27,.66)+vec2(-.02,.03)*t).rg-.5;
  vec2 s=(a*.2+b*.24+f*.17*calm)*.66; vec3 n=normalize(vec3(s.x,1.,s.y)), r=reflect(e,n); r.y=max(r.y,.07); r=normalize(r);
  float fres=.05+.95*pow(1.-max(0.,dot(-e,n)),4.);
  float crest=smoothstep(.03,.34,b.y*.8+f.x*.75*calm+a.x*.3), line=smoothstep(.16,.36,b.x*.7+f.y*.7*calm);
  vec3 col=vec3(.0058,.0068,.0074)+dusk*((.22+.7*fres)*(.4+1.9*crest)+line*(.5+.6*fres));
  vec3 fire=seen(P,r,1.)+seen(P,r,5.)+seen(P,r,9.)+seen(P,r,14.);
  vec3 glow=(fire*(.6+1.6*fres)+aloft(P,r)*(.5+fres))*.8*(.015+2.4*pow(smoothstep(-.04,.46,f.y+b.x*.75+a.y*.3),2.6)); return col+glow/(1.+3.6*glow.r);
}\n`;
