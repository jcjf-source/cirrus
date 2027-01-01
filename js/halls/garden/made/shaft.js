// The floor above the buried iris is still walkable. Look through its
// glass at the lining of the shaft, the four ledges and finally the
// lamps below. Intersect each course in metres so the view down moves
// with the player, including when the camera passes directly overhead.
export const shaftHead=`
uniform vec2 shaftCentre;
`;

export const shaft=`
{
vec2 start=vGarden.xz-shaftCentre;
vec2 slope=(vGarden.xz-cameraPosition.xz)/max(.05,cameraPosition.y-vGarden.y);
float b=dot(start,slope),a=max(.000001,dot(slope,slope));
float height=(sqrt(max(0.,b*b+a*(9.61*9.61-dot(start,start))))-b)/a;
height=clamp(height,0.,24.);
vec2 wall=start+slope*height;
float theta=atan(wall.y,wall.x+.00001);
float bay=theta*1.9098593;
float depth=height/5.5;
float grit=weather(vec3(wall.x,-height,wall.y));
float stone=.32+1.13*grit;
vec2 ashlar=vec2(bay*2.+.5*floor(depth*6.),depth*6.);
vec2 joint=abs(fract(ashlar)-.5);
stone*=1.-.52*smoothstep(.458,.496,max(joint.x,joint.y));
float row=abs(fract(depth-.16)-.5);
float rib=abs(fract(bay)-.5);
float shade=.34*exp(-height*.173);
vec3 pit=mix(vec3(.375,.33,.295),vec3(.24,.29,.327),grit)*stone*shade;
pit*=.39+.61*smoothstep(.11,.28,row);
pit*=.41+.59*smoothstep(.03,.26,rib);
float flange=1.-smoothstep(.039,.079,row);
pit=mix(pit,vec3(.43,.24,.12)*shade*(.5+row*14.),flange);
// Brass lanterns at the head of each arch, cold stone below them.
vec2 delta=vec2(rib*5.,(row-.314)*5.5);
float halo=dot(delta,delta);
vec3 lamp=mix(vec3(1.,.54,.194),vec3(.42,.37,.97),step(.5,fract(bay*.5)));
pit+=lamp*(.035/(.044+halo)+.75*exp(-153.*halo))*exp(-height*.08);
// A white root turns around the lining. Shade the inner flank of
// each strand where it curves away from the light.
float curl=theta*4.+.291*height+.529*sin(theta*5.+height*.59)+.214*sin(1.68*height);
float root=sin(curl);
float bark=(1.-smoothstep(.142,.18,abs(root)))*step(0.,cos(curl));
pit=mix(pit,vec3(.86,.79,.64)*(.78+2.9*root+.13*sin(root*109.))*stone*shade*2.,bark);
if(height>=23.99){
  float r=length(wall);
  float spokes=cos(12.*theta-.48*r);
  float iris=smoothstep(.07,.24,spokes)*(1.-smoothstep(3.8,6.75,r));
  pit=vec3(.027,.049,.074)*stone+vec3(.046,.033,.062)*iris;
  pit+=vec3(.19,.157,.26)*exp(-.12*r*r)+vec3(.093,.063,.041)*exp(-4.7*abs(r-6.9));
  pit+=vec3(.28,.144,.041)*smoothstep(.51,.97,spokes)*exp(-4.*abs(r-4.8));
}
// Annular stone balconies with bronze nosings and transverse joints.
for(int i=3;i>=0;i--){
  float level=3.63+float(i)*5.5;
  vec2 ledge=start+slope*level;
  float reach=length(ledge);
  if(level<height&&reach>8.12){
    float bond=abs(sin(16.*atan(ledge.y,ledge.x)));
    vec3 rim=mix(vec3(.74,.428,.167),vec3(.361,.328,.269),smoothstep(8.25,8.33,reach));
    float fleck=grainAt(ledge*.49);
    pit=rim*(.43+.86*fleck)*exp(-level*.143)*(.35+.65*smoothstep(.04,.12,bond))*(1.2-.58*(reach-8.12));
  }
}
vec3 eye=normalize(cameraPosition-vGarden);
float shine=pow(1.-abs(eye.y),3.);
vec3 glassSky=vec3(.15,.155,.21)+flash(reflect(-eye,vec3(0.,1.,0.)),38.)*.81;
float haze=.022+.14*weather(vGarden);
outgoingLight=pit+outgoingLight*.062+glassSky*(haze+.51*shine);
}
`;
