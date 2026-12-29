// Each generated arena owns its canvas. Leave the shared flags and the
// Lamplighter's original court alone. The marks stay in the albedo so they
// take shadow and light from the room, with no extra surface underfoot.
const {PI,cos,sin}=Math,TAU=2*PI;
export function inlay(material,id,r){
  const canvas=material.map.image,ctx=canvas.getContext('2d');
  const scale=canvas.width/(r*2.14);
  const cold=id==='hunt'||id==='secret';
  const edge=cold?'#1b1926cc':'#24141ccb';
  const metal=cold?'#b3afb789':'#c19967a6';
  const thin=cold?'#b7afbb69':'#edc0855c';
  ctx.save();
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  const cut=(p,w,colour=metal)=>{
    ctx.lineWidth=w+.092;ctx.strokeStyle=edge;ctx.stroke(p);
    ctx.lineWidth=w;ctx.strokeStyle=colour;ctx.stroke(p);
  };
  function run(n,process){
    ctx.save();
    for(let j=0;j<n;j++){process(j);ctx.rotate(TAU/n)}
    ctx.restore();
  }
  function ring(d,w,col){
    const p=new Path2D();p.arc(0,0,d,0,TAU);cut(p,w,col);
  }
  function gem(x,y,w,h,colour){
    ctx.fillStyle=colour;
    ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x+w,y);ctx.lineTo(x,y-h);ctx.lineTo(x-w,y);
    ctx.closePath();ctx.fill();
  }
  ring(15.32,.068);ring(14.98,.044,thin);
  if(id==='a'){
    // Follow each strand under the next one at alternating crossings.
    const point=(t,i)=>{
      const d=12.94+1.52*cos(9*t+TAU*i/3);
      return [sin(t)*d,cos(t)*d];
    };
    for(const lift of [false,true])for(let i=0;i<3;i++){
      const thread=new Path2D();let down=false;
      for(let j=0;j<=576;j++){
        const t=j*TAU/576,over=sin(9*t+TAU*i/3)>.26,p=point(t,i);
        if(lift&&!over){down=false;continue}
        if(down)thread.lineTo(...p);else thread.moveTo(...p);
        down=true;
      }
      cut(thread,.24,['#d6ba8996','#ba8c5fa6','#987960a2'][i]);
    }
    run(9,()=>{
      gem(0,-10.52,.36,.83,thin);
      cut(new Path2D('M0 -10 Q3.8 -8 0 -4.9 Q-3.8 -8 0 -10Z'),.09,thin);
      gem(0,-7.4,.38,1.27,metal);
    });
  }else if(id==='secret'){
    ring(12.64,.06,thin);ring(9.53,.076,thin);
    run(12,i=>{
      const g=new Path2D();g.arc(0,-12.67,1.28,0,TAU);cut(g,.11);
      ctx.save();ctx.translate(0,-12.67);ctx.rotate(i*PI/6);
      ctx.fillStyle=metal;ctx.fill(new Path2D('M0 -1 A1 1 0 1 0 0 1 Q-.97 0 0 -1'));
      ctx.restore();
      gem(0,-10.49,.16,.52,thin);
    });
    run(3,()=>{
      const eye=new Path2D('M0 -3 Q7 -6 8 -1.4 Q6 1.72 1.2 .62');
      cut(eye,.085,thin);
    });
  }else{
    // The same square seal on the Bailiff's die and in the cold belfry.
    const die=new Path2D('M-8.7 -10.1 H8.7 L10.1 -8.7 V8.7 L8.7 10.1 H-8.7 L-10.1 8.7 V-8.7Z');
    cut(die,.15);
    run(4,()=>{
      cut(new Path2D('M-7 -9.75 H7 M-6 -11.7 H6'),.06,thin);
      for(let i=-9;i<=9;i++){
        const p=new Path2D(),u=i*.635;
        p.moveTo(u,-11.6);p.lineTo(u,i%3?-11.22:-10.79);cut(p,.078);
      }
      gem(0,-13.5,1.15,1.04,metal);gem(0,-13.5,.77,.71,edge);
      gem(0,-13.5,.33,.3,metal);
      cut(new Path2D('M-7.1 -9.35 V-7.08 H-9.31'),.114);
    });
    if(id==='hunt'){
      const ash=ctx.createRadialGradient(0,4,1,0,4,21);
      ash.addColorStop(0,'#1715210f');ash.addColorStop(1,'#11172470');
      ctx.fillStyle=ash;ctx.fillRect(-17,-17,34,34);
    }
  }
  ctx.restore();material.map.needsUpdate=true;
}
