// Local feedback only. Each pin carries a surface location and its camera,
// so returning to the pin also restores the side of the detail being judged.
import { $, two } from './controls.js';
import { Vector3 } from '../../js/three.js';
const pos=q=>q.xyz.map(n=>n.toFixed(2)).join(', ')+' m';
const element=(tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;return el;
};
export function feedback({levels,key,realm="The Thousand Lamps",redraw,place,snapshot,restore}){
  let data=[],index,edit;
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(stored)) data=stored.filter(n=>n&&typeof n.note==='string'&&Number.isInteger(n.level)&&levels[n.level]
      && Number.isInteger(n.room)&&n.room>=0&&n.room<levels[n.level].rooms.length&&Array.isArray(n.xyz)&&n.xyz.length===3&&n.xyz.every(Number.isFinite)
      && Array.isArray(n.target)&&n.target.length===3&&n.target.every(Number.isFinite)&&
      [n.pitch,n.yaw,n.radius,n.fov,n.floor].every(Number.isFinite));
  } catch { /* Browser privacy settings can disable file storage. */ }
  const save=()=>{
    try { localStorage.setItem(key,JSON.stringify(data)); }
    catch { $('storage').textContent='This browser keeps notes for this session only. Export a copy before closing.'; }
    sync();
  };
  const show=(n,i)=>{
    index=i;edit=n;
    $('location').textContent=n.label+'  ·  '+pos(n);
    $('comment').value=n.note;
    $('editorTitle').textContent=i===-1?'Pin a note':'Review note '+two(i+1);
    $('delete').hidden=i<0;$('editor').showModal();$('comment').focus();
  };
  const sync=()=>{
    $('num').hidden=!data.length;$('num').textContent=data.length;
    $('noteList').replaceChildren();$('pins').replaceChildren();
    $('export').disabled=!data.length;
    if(!data.length) $('noteList').append(element('p','Place a pin on the model to flag a clearance, a sightline or a change to the room.'));
    data.forEach((n,i)=>{
      const b=element('button','');
      b.append(element('span',two(i+1)+'  ·  '+n.label),element('div',n.note));
      b.onclick=()=>{$('notes').close();restore(n);show(n,i);};
      $('noteList').append(b);
      const p=element('button',i+1);
      p.title=n.note;p.setAttribute('aria-label','Review note '+(i+1));
      p.onclick=()=>{if(Number.isFinite(n.time))restore(n);show(n,i);};
      $('pins').append(p);
    });
    redraw();
  };
  $('entry').onsubmit=e=>{
    e.preventDefault();
    const note=$('comment').value.trim();
    if(!note) return;
    const n={...edit,note};
    if(index===-1)data.push(n);else data[index]=n;
    $('editor').close();save();
  };
  $('delete').onclick=()=>{data.splice(index,1);$('editor').close();save();};
  $('add').onclick=()=>{$('notes').close();place();};
  $('export').onclick=()=>{
    const records=['Cirrus · '+realm+'\nGreybox review\nWorld coordinates in metres. X is east, Y is up, Z is south.'];
    for(const [i,n] of data.entries()) records.push(two(i+1)+' · '+n.label+'\n'+n.part+'\n'+pos(n)+'\n'+n.note);
    const url=URL.createObjectURL(new Blob([records.join('\n\n')+'\n'],{type:'text/plain;charset=UTF-8'}));
    const a=document.createElement('a');
    a.href=url;a.download=realm.replace(/^The /,'').replaceAll(' ','-')+'-feedback.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  sync();
  return {
    capture:hit=>show({...snapshot(),note:'',part:hit.object.name,xyz:hit.point.toArray()},-1),
    plot(level,cam,view){
      data.forEach((n,i)=>{
        const b=$('pins').children[i],p=new Vector3(...n.xyz);
        const active=n.level===level && (view.overview||p.distanceTo(cam.position)<Math.max(130,view.radius*2.5))
          && (!view.cut||p.y<=view.floor+3.81) && (n.part!=='Brine'||view.water!==false)
          && (!n.part?.endsWith(' / surrounds')||view.surrounds&&!view.cut);
        p.project(cam);
        b.hidden=!active||Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1;
        if(!b.hidden) { b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'; }
      });
    }
  };
}
