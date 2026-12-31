import { $ } from './controls.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));

// The split is independent in portrait and landscape. Give pointer and
// keyboard users the same bounds, including a usable width for the model.
export function divider(){
  const grip=$('splitter'), sizes={};
  let vertical=false,span,lo,hi,kind,dragging=false;
  function set(size,remember=true){
    const n=clamp(Math.round(size),lo,hi);
    if(remember)sizes[kind]=n/span;
    document.body.style.setProperty('--art-size',n+'px');
    grip.setAttribute('aria-valuenow',Math.round(n/span*100));
    grip.setAttribute('aria-valuetext','Painting panel '+Math.round(n/span*100)+'%');
  }
  function layout(){
    const w=innerWidth,h=innerHeight;
    vertical=h>w||w<940&&h>Math.max(490,w*.8);
    document.body.classList.toggle('stacked',vertical);
    kind=vertical?'stack':'side';
    span=vertical?h:w;
    hi=Math.round(Math.max(span*.4,Math.min(span*.65,span-(vertical?318:328))));
    lo=Math.round(Math.min(hi,vertical?218:Math.min(324,span*.39)));
    grip.setAttribute('aria-orientation',vertical?'horizontal':'vertical');
    grip.setAttribute('aria-valuemin',Math.round(lo/span*100));
    grip.setAttribute('aria-valuemax',Math.round(hi/span*100));
    set(span*(sizes[kind]??.43),false);
  }
  grip.onpointerdown=e=>{
    if(e.button!==0)return;
    grip.setPointerCapture(e.pointerId);dragging=true;
  };
  grip.onpointermove=e=>{
    if(dragging&&grip.hasPointerCapture(e.pointerId))set(span-(vertical?e.clientY:e.clientX));
  };
  grip.onlostpointercapture=()=>{dragging=false;};
  grip.ondblclick=()=>set(span*.43);
  grip.onkeydown=e=>{
    const n=vertical?$('paintings').offsetHeight:$('paintings').offsetWidth;
    if(e.key===(vertical?'ArrowUp':'ArrowLeft'))set(n+24);
    else if(e.key===(vertical?'ArrowDown':'ArrowRight'))set(n-24);
    else if(e.key==='Home')set(lo);
    else if(e.key==='End')set(hi);
    else if(e.key==='Enter')set(span*.43);
    else return;
    e.preventDefault();
  };
  addEventListener('resize',layout);
  layout();
}

// Painting gestures never reach the orbit, walking or measuring controls.
// Scale around the pointer, then constrain the pan to the displayed image.
export function magnifier(img,step){
  const frame=$('artFrame'),pointers=new Map();
  let scale=1,x=0,y=0,start;
  function apply(){
    const {clientWidth:w,clientHeight:h}=frame;
    const ratio=img.naturalWidth/img.naturalHeight||16/9;
    const rx=Math.max(0,(Math.min(w,h*ratio)*scale-w)/2);
    const ry=Math.max(0,(Math.min(h,w/ratio)*scale-h)/2);
    x=clamp(x,-rx,rx);y=clamp(y,-ry,ry);
    img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    frame.classList.toggle('magnified',scale>1);
    $('artOut').disabled=scale===1;
    $('artIn').disabled=scale===6;
    $('artFit').textContent=Number(scale.toFixed(1))+'×';
  }
  function zoom(next,cx,cy,dx=0,dy=0){
    const rect=frame.getBoundingClientRect(),n=clamp(next,1,6);
    const a=cx===undefined?0:cx-rect.left-rect.width/2;
    const b=cy===undefined?0:cy-rect.top-rect.height/2;
    x=a-(a-dx-x)*n/scale;
    y=b-(b-dy-y)*n/scale;
    scale=n;apply();
  }
  function reset(){
    pointers.clear();start=null;scale=1;x=y=0;apply();
  }
  $('artFit').onclick=reset;
  $('artOut').onclick=()=>zoom(scale/1.5);
  $('artIn').onclick=()=>zoom(scale*1.5);
  frame.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(scale*Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1)*.0025,-.55,.55)),e.clientX,e.clientY);
  },{passive:false});
  // This surface handles swipes and pinches itself. Suppress the browser's
  // fling gesture so it won't consume the first toolbar tap after a swipe.
  frame.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  frame.ondblclick=e=>zoom(scale>1?1:2.5,e.clientX,e.clientY);
  frame.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    frame.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    start=pointers.size===1&&scale===1?[e.clientX,e.clientY]:null;
  };
  frame.onpointermove=e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    const dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(pointers.size===2){
      const other=[...pointers.values()].find(q=>q!==p);
      const old=Math.hypot(p[0]-other[0],p[1]-other[1]);
      const dist=Math.hypot(e.clientX-other[0],e.clientY-other[1]);
      if(old>0)zoom(scale*dist/old,(e.clientX+other[0])/2,(e.clientY+other[1])/2,dx/2,dy/2);
    }else if(scale>1){x+=dx;y+=dy;apply();}
    p[0]=e.clientX;p[1]=e.clientY;
  };
  frame.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(start&&Math.abs(e.clientX-start[0])>50&&Math.abs(e.clientY-start[1])<35)
      step(e.clientX<start[0]?1:-1);
    start=null;
  };
  frame.onlostpointercapture=e=>{pointers.delete(e.pointerId);start=null;};
  frame.onkeydown=e=>{
    const pan={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];
    if(pan&&scale>1){x+=pan[0];y+=pan[1];apply();}
    else if(e.key==='+'||e.key==='=')zoom(scale*1.5);
    else if(e.key==='-')zoom(scale/1.5);
    else if(e.key==='Enter')zoom(scale>1?1:2.5);
    else return;
    e.preventDefault();
  };
  new ResizeObserver(apply).observe(frame);
  return reset;
}
