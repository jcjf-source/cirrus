export const $=id=>document.getElementById(id);
export const two=n=>String(n).padStart(2,'0');
export const height=y=>(y>0?'+':'')+Number(y.toFixed(1))+' m';
const icons={
  picture:'M3 4h18v16H3zM3 16l5-5 4 4 5-6 4 5M11 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  skyline:'M2 21h20M4 21V8l3-6 3 6v13m4 0V8l3-6 3 6v13m-16-9h6m4 0h6M7 9v1m10-1v1m-7 6a2 2 0 0 1 4 0',
  motion:'M3 5v14l10-7zM16 5v14m4-14v14',
  clock:'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M12 5v7l5 3',
  ship:'M2 15l3 4h14l3-5-8 1V3l-9 9h7M2 21q3-2 5 0t5 0q2-2 5 0t5 0M17 6v6h4z',
  water:'M2 7q2.5 2.8 5 0t5 0 5 0 5 0M2 12q2.5 2.8 5 0t5 0 5 0 5 0M2 17q2.5 2.8 5 0t5 0 5 0 5 0',
  open:'M6 9l6 6 6-6',
  help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.83q-1 .4-1 1.67v.5m0 3v.4',
  full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  close:'M5 5l14 14M5 19L19 5',
  whole:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
  cut:'M3 11V8l9-5 9 5v3M3 16l9 5 9-5M2 13h20M12 3v7',
  back:'M2 21h20M3 21V10l4-7 4 7v11M14 21V8l3-6 4 6v13M6 21v-6q1-4 2 0v6M17 21v-9h1v9',
  ruler:'M2 16L16 2l6 6L8 22zM6 12l2 2M9 9l3 3M12 6l2 2M15 3l3 3',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6M12 8v5l3 2',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  orbit:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M9 8C4 8-1 14 3 16s18-2 19-6q0-4-7-3',
  walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M4 13l3-4 5-2 4 5 4 1M12 7l-2 7 5 3 1 5M10 14l-2 5-4 3',
  show:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
export function controls(){
  for(const btn of document.querySelectorAll('[data-icon]')) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      'stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true})) svg.setAttribute(k,v);
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[btn.dataset.icon]);svg.append(path);btn.prepend(svg);
  }
  for(const close of document.querySelectorAll('[data-close]'))
    close.onclick=()=>close.closest('dialog').close();
  for(const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const {left,top,right,bottom}=dialog.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom) dialog.close();
    });
  }
}

// The map reads the same floor polygons and endpoints as collision.
// Numbers identify review stations. They do not impose a route order.
export function plan(lay,room,visit,eye) {
  $('planTitle').textContent=lay.name;
  const svg=$('diagram'), list=$('stops');
  const {P,B}=lay,points=P.flatMap(p=>p.outline);
  const ext=i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))];
  const [x,X]=ext(0),[z,Z]=ext(1), dx=X-x,dz=Z-z;
  svg.setAttribute('viewBox',[x-28,z-23,dx+56,dz+51].join(' '));
  svg.replaceChildren();list.replaceChildren();
  function shape(name,attrs,parent=svg,txt) {
    const el=document.createElementNS(svg.namespaceURI,name);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if(txt) el.textContent=txt;
    parent.append(el);return el;
  }
  $('branch').textContent=B.some(b=>b.way==='side')?'Side route':'Shortcut';
  const grey='#94a5b6',gold='#ebca93',colour={main:gold,secret:'#dab3c8',shortcut:'#87acc7',side:'#87acc7'};
  const line=(a,b,stroke,w,attr={})=>shape('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke,'stroke-width':w,...attr});
  for(const q of lay.floor.roads) shape('polygon',{points:q.poly.map(p=>[p.x,p.y].join(',')).join(' '),fill:'#394652'});
  for(const b of B) line(b.A,b.C,colour[b.way]??grey,2.4,{'stroke-dasharray':b.way==='secret'?'5 4':'none'});
  for(const [i,p] of P.entries()){
    const active=i===room,g=shape('g',{class:'region'+(active?' selected':'')});
    shape('title',{},g,p.called);
    shape('polygon',{points:p.outline.map(pt=>pt.join(',')).join(' '),fill:active?'#604f39':'#263542',stroke:active?gold:grey,'stroke-width':1.6},g);
    const q=lay.items.get(p.id);
    if(q.clear)for(const [cx,cy] of q.clearAt??[[p.x,p.z]])
      shape('circle',{cx,cy,r:q.clear/2,stroke:'#e7d9c388','stroke-dasharray':'2 2',fill:'none'},g);
    shape('circle',{cx:p.x,cy:p.z,r:12.5,fill:active?gold:'#121d28',stroke:active?gold:'#91a3b5','stroke-width':1.33},g);
    shape('text',{x:p.x,y:p.z+4.3},g,two(i+1));
    const btn=document.createElement('button');
    btn.classList.toggle('here',active);
    const id=document.createElement('b'),label=document.createElement('span'),level=document.createElement('small');
    id.textContent=two(i+1);label.textContent=p.called;level.textContent=height(p.y);
    btn.append(id,label,level);list.append(btn);
    btn.onclick=g.onclick=()=>{$('plan').close();visit(i);};
  }
  if(eye) shape('circle',{cx:eye.x,cy:eye.z,r:3.9,fill:'#fff',stroke:'#263542','stroke-width':1.6});
  const tip=[x-8,z+7];
  shape('text',{x:tip[0],y:z-1,class:'north'},svg,'N');
  shape('path',{d:'M'+tip.join(' ')+'l-5 16 5-4 5 4z',fill:gold});
  const a=x-9,b=Z+11;
  line([a,b],[a+50,b],grey,1.7);
  for(const s of [0,25,50]) line([a+s,b-4],[a+s,b+4],grey,1.7);
  shape('text',{x:a+75,y:b+4},svg,'50 m');
  $('plan').showModal();$('plan').scrollTop=0;
}

// A pair of touch points or a mouse pointer. Keep coordinates in CSS
// pixels, independent of the render resolution and device pixel ratio.
export function gestures(canvas,{turn,pan,zoom,select,centre,stick}) {
  const pointers=new Map();
  let tap;
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    tap=null;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,move:0,pan:e.button===1||e.button===2,primary:e.button===0});
    if(pointers.size>1) for(const p of pointers.values()) p.move=100;
  };
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.move+=Math.hypot(dx,dy);
    const other=[...pointers.values()].find(q=>q!==p);
    if(other) {
      const a=Math.hypot(p.x-other.x,p.y-other.y),b=Math.hypot(e.clientX-other.x,e.clientY-other.y);
      if(a>4&&b>4) zoom(a/b);
      pan(dx*.5,dy*.5);
    } else if(p.pan||e.shiftKey&&!document.body.classList.contains('walking')) pan(dx,dy);
    else if(p.move>3) turn(dx,dy);
    p.x=e.clientX;p.y=e.clientY;
  };
  canvas.onpointerup=e=>{
    const p=pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    tap=p?.move<5&&p.primary?[e.clientX,e.clientY]:null;
  };
  // A touch produces a click after pointerup. If the editor opens
  // on release, that same click can hit its backdrop and close it.
  canvas.onclick=()=>{
    const point=tap;
    tap=null;
    if(point)select(...point);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.ondblclick=e=>centre(e.clientX,e.clientY);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*Math.min(.55,Math.abs(e.deltaY)*(e.deltaMode===1?.06:.0013))));
  },{passive:false});
  const pad=canvas.ownerDocument.getElementById('pad');
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e);};
  pad.onpointermove=e=>{
    if(!pad.hasPointerCapture(e.pointerId)) return;
    const box=pad.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
    const size=box.width*.34,f=Math.max(size,Math.hypot(x,y));
    pad.firstElementChild.style.transform='translate('+x/f*size+'px,'+y/f*size+'px)';
    stick(x/f,-y/f);
  };
  pad.onlostpointercapture=pad.onpointercancel=()=>{pad.firstElementChild.style.transform='';stick(0,0);};
}
