// SVG units are metres from the centre of the 40 m fighting circle.
export function attackMap(boss, step, proto) {
 const wet=boss==='undertow';
 const lane=wet?[5,5,0,0][step]:[5,0,-5,-5][step];
 const side=!wet&&step===1;
 const casting=wet?step===0||step===2:step!==3;
 const stroke='#082229',aqua='#8bffe4',ivory='#fff9df',brass='#ffd565';
 const path=(d,c,w,extra='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
 const dot=(x,z,r,c,s='none',w=.28)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const rect=(x,z,w,h,c,extra='')=>'<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+extra+'/>';
 const dash='stroke-dasharray="1.25 1.02"';
 const label=(x,z,str,colour=ivory,size=2.15,w=size*str.length*.55+4.4)=>rect(x-w/2,z-size*1.04,w,size*2,'#091b21eb','rx=".9"')+'<text x="'+x+'" y="'+(z+size*.35)+'" text-anchor="middle" fill="'+colour+'" font-size="'+size+'">'+str+'</text>';
 const arrow=(d)=>path(d,'#05232a',1.13)+path(d,ivory,.6,'marker-end="url(#head)"');
 const target=(x,z,on,open=false)=>dot(x,z,on?2.5:1.84,'#162a2e',on?'#5d3814':'#9a9983',.44)+dot(x,z,on?1.91:1.4,on?'#8d5b21':'#22363a',on?brass:'#b1b6a9',.48)+(on?dot(x,z,.8,open?'#fff8c7':brass):path('M'+(x-.65)+' '+z+'h1.3','#b1b6a9',.3));
 let out=dot(0,0,20.3,'#0b2128b3')+dot(0,0,20,'url(#units)');
 let plane='';
 if(casting||proto){
   plane+='<g clip-path="url(#inside)"><g transform="rotate('+(side?90:0)+')">';
   if(proto)plane+=rect(-21,-21,42,42,'url(#hatch)')+'<g clip-path="url(#proto)">';
   plane+=rect(-21,-21,42,42,'#762f2e',proto?'':'opacity=".79"')+rect(-21,-21,42,42,'url(#danger)');
   for(let i=-17.5;i<=17.5;i+=5)plane+=path('M'+i+' -20v40','#ffb59a',.18,'opacity=".7"');
   plane+=rect(lane-2.5,-21,5,42,'#11675d')+path('M'+(lane-2.5)+' -20v40 M'+(lane+2.5)+' -20v40',aqua,.42,dash);
   if(proto)plane+='</g>'+rect(-17.5,-16,35,32,'none','stroke="#ffea8a" stroke-width=".25"');
   plane+='</g></g>';
 }
 out+=plane+dot(0,0,20.15,'none',stroke,.86)+dot(0,0,20.1,'none',aqua,.35);
 for(let i=0;i<8;i++)out+=path('M0 -20.35v-.87',ivory,.23,'transform="rotate('+(i*45)+')"');
 out+=label(0,-35.5,wet?'Hanging hulk':'Stern gallery',ivory,2.25);
 if(proto){
   const text=side?'4 m at the sides':'4 m at the ends';
   out+=label(0,26.1,text,brass,2.2);
   out+=label(0,31.7,'Gold = outside attack',ivory,1.91);
   out+=side?path('M17 0H19.4M-17 0H-19.4',ivory,.4):path('M0 17V19.4M0-17V-19.4',ivory,.4);
 } else if(wet){
   const x=step>1?0:-5;
   const pipe=(s,t,active)=>{
     const d='M'+s*7+' -27 Q'+s*8.3+' -21 '+t+' -13';
     return path(d,'#261e18',1.9)+path(d,active?'#d8a557':'#879185',1.17)+path(d,active?'#ffe1a6':'#b5b7a5',.4,'stroke-dasharray=".32 .62"');
   };
   out+=pipe(-1,x,step===2)+pipe(1,5,step<2);
   out+=target(x,-13,step===2)+target(5,-13,step<2,step===1);
   if(step<3){
      const s=step<2?1:-1;
      const end=step<2?5:0;
      out+=path('M'+(s*21)+' -18.4L'+(end+2.05*s)+' -14.5',stroke,.68)+path('M'+(s*21)+' -18.4L'+(end+2.05*s)+' -14.5',brass,.32);
      out+=label(s*23,-20.2,step<2?'Right vent':'Left vent',brass,2.08);
   }
   if(casting){
      const s=step===0?1:-1;
      out+='<g transform="scale('+s+',1)">';
      for(let j=0;j<3;j++)for(const z of [-2,3,8])out+=path('M'+(-13+j*2.3)+' '+(z-1.25)+'l1.35 1.25 -1.35 1.25',aqua,.44);
      out+='</g>';
   }
   if(step===3){
     out+=path('M0 -24V-13','#a98046',1.3,dash)+target(0,-9,true,true);
     out+=label(-20,-19,'Mask drops',brass,2.15)+path('M-13.5 -17.7L-2.3 -10',brass,.39);
   }
   const [u,v,route]=[[0,1,'M0 1 Q4.7 -1 5 -5.5'],[5,-5.5,'M5 -5.5V-10.2'],[5,-8,'M5 -8 Q2.1 -6.4 .1 -9.5'],[0,-4,'M0 -4V-6.2']][step];
   out+=arrow(route)+dot(u,v,1.12,ivory,stroke,.41);
   out+=label(0,26.1,['Current  →','Vent open','←  Current','Stagger'][step],casting?aqua:brass,2.28);
 } else {
   const deck=(x,z,a=0)=>'<g transform="translate('+x+' '+z+') rotate('+a+')">'+path('M0 -.9V1.8','#541d12',1.25)+path('M0 -.9V1','#ffb477',.7)+dot(0,1.4,.47,ivory)+'</g>';
   if(!side&&casting)for(let i=-3;i<=3;i++)out+=i*5===lane?dot(lane,-23.3,.81,stroke,aqua,.31):deck(i*5,-23.9);
   if(side)for(const s of [-1,1])for(const z of s<0?[3,-5,-13]:[10,2,-6])out+=deck(29*s,z,90*s);
   if(step===3)out+=rect(-2.9,-24,5.8,9,'#ac7a46','stroke="#40261c" stroke-width=".4"')+path('M-2.62 -24v8.5M2.62 -24v8.5',brass,.3);
   if(step===3)out+=target(0,-15,true,true);
   if(side)out+=path('M-16 0H16','#3c2714',.94)+path('M-16 0H16','#ffc46a',.52);
   if(casting){
     const d=side?'M-16 0h32':'M'+lane+' -16v31';
     out+=path(d,side?'#ffe9ae':aqua,.22,'stroke-dasharray=".65 .87"');
   }
   const [u,v,route]=[[5,10,'M5 10V2.9'],[5,2.9,'M5 2.9 Q4.4 0 .4 0'],[0,0,'M0 0H-5'],[-5,0,'M-5 0Q-1 -4 0 -12']][step];
   out+=arrow(route)+dot(u,v,1.15,ivory,stroke,.41);
   out+=label(0,26.1,['5 m gap','Trip the helm line','Mirrored gap','Heart open'][step],casting?aqua:brass,2.23);
   if(step===3)out+=path('M-16 -17H-3.3',brass,.34)+label(-20,-17.1,'Heart',brass,2.15);
 }
 out+=rect(-38,-38,5.9,8.6,'#0e2128dd','rx="1"')+path('M-35 -36.7l-1.6 3.7 1.6-1.05 1.6 1.05Z',ivory,.27)+'<text x="-35" y="-30.7" fill="'+ivory+'" font-size="2.15" text-anchor="middle">N</text>';
 out+=rect(24,30,14,7.7,'#0d232adb','rx="1"')+path('M26 34.7v1.3h10v-1.3M31 35.3v.7',ivory,.31)+'<text x="31" y="33.6" text-anchor="middle" fill="'+ivory+'" font-size="2.08">10 m</text>';
 return out;
}
