import { DIES } from './set_crests.js';
import { regalia } from './regalia.js';
import { pathSet } from './set_catalogue.js';

const hex = n => '#' + n.toString(16).padStart(6,'0');
const cache = new Map();
const gold='url(#au)', enamel='url(#en)', steel='url(#fe)', black='#0b0c1a';
function line(d,c=gold,w=2) { return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; }
function plate(d,fill=steel,stroke=gold,w=1.7) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" fill-rule="evenodd"/>`;
}
function coin(x,y,r,fill,stroke=gold,w=1.8) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
}
const mirrored = shape => shape + `<g transform="translate(120 0) scale(-1 1)">${shape}</g>`;
const place = (x,y,r,shape) => `<g transform="translate(${x} ${y}) scale(${r/50}) translate(-50 -50)">${shape}</g>`;
const diamond = (x,y,r,fill) => plate(`M${x} ${y-r}l${r*.76} ${r} -${r*.76} ${r} -${r*.76} -${r}Z`,fill,black,1);
function arms(id,x,y,r,accent) {
  const [face,cut] = DIES[id];
  return place(x,y,r,plate(face,gold,black,5)+plate(face,gold,'#fff6d2',1.2)+plate(cut,accent,black,2));
}
function medal(id,x,y,r,accent) {
  return coin(x,y,r,'url(#sky)',gold,2) + arms(id,x,y,r*.94,accent);
}
function object(slot,id,colour) {
  const { job }=pathSet(id);
  const jewel = (x,y,r) => diamond(x,y,r+2,gold)+diamond(x,y,r,colour);
  const badge = (x,y,r) => medal(id,x,y,r,colour);
  const band = (d,c) => line(d,black,6)+line(d,c,3);
  if (slot==='helm') return plate('M21 55L25 34Q31 17 60 13Q89 17 95 34L99 55 90 97 71 108 60 94 49 108 30 97Z')+
    plate('M25 54L60 61 95 54 85 83 60 96 35 83Z',black)+
    mirrored(plate('M28 60L34 64 47 68 55 82 46 104 29 92Z',enamel)+
      plate('M28 50Q16 41 11 12L31 27 39 50Z',gold,black)+
      line('M14 21L26 41M24 42L34 50M36 75L45 92M44 74L49 84',gold,2.7)+
      plate('M30 58L50 62 55 67 36 65Z',colour,black,1))+
    plate('M60 6L69 30 68 76 60 93 52 76 51 30Z',enamel)+
    band('M18 49L60 59 102 49',gold)+badge(60,45,15);
  if (slot==='chest') return plate('M36 11Q60 32 84 11L105 39 90 72 84 96 60 111 36 96 30 72 15 39Z',enamel)+
    mirrored(plate('M10 51Q7 20 36 11L50 30 27 55Z')+plate('M10 38L27 42 42 22 26 27Z',gold,black)+
      plate('M30 45L57 30 57 83 33 70Z')+line('M33 55L52 67M34 64L53 76',black,2)+
      line('M36 77L57 88M37 86L57 98',gold,2.4)+jewel(20,36,5))+
    plate('M33 11L60 28 87 11 80 27 60 41 40 27Z',black)+badge(60,49,18)+jewel(60,92,6);
  if (slot==='gloves') return `<g transform="rotate(20 60 60)">`+
    plate('M27 56L25 25 33 20 41 37 40 12 49 7 57 33 58 8 67 8 74 36 77 16 86 20 87 53 99 33 107 40 95 65 82 76 88 103 46 112 42 81Z')+
    plate('M25 46L45 39 81 38 87 56 79 72 46 79Z',enamel)+
    line('M42 38L48 63M58 36L60 55M74 36L74 57M29 32L37 30M44 23L53 21M61 22L70 21M78 31L86 32',black,2.5)+
    plate('M36 76L85 68 94 100 48 115Z',enamel)+band('M41 84L87 76 M46 105L91 92',gold)+badge(66,62,16)+'</g>';
  if (slot==='boots') return `<g transform="translate(5 -4) rotate(13 60 60)">`+
    plate('M29 16L79 10 70 66 82 79 104 87 113 97 109 106H71L51 99 48 106H23L20 86 35 66Z',enamel)+
    plate('M25 14L80 9 74 47 54 71 32 53Z')+
    line('M33 29L56 40 73 25M36 40L54 54 72 37M39 53L54 64',gold,3)+
    plate('M22 87L33 73 72 62 79 79 110 89 114 101 73 99 44 91Z')+
    band('M21 97H45L73 103H110',gold)+badge(55,33,16)+jewel(57,82,8)+'</g>';
  if (slot==='ring') return `<g transform="rotate(-22 60 60)">`+
    coin(57,67,37,'none',black,20)+coin(57,67,37,'none',gold,15)+coin(57,67,36,'none',enamel,7)+
    plate('M16 67L30 69 52 33 86 71 99 62 85 26 55 13 26 29Z',steel)+
    band('M26 43L36 48M82 43L91 38',gold)+badge(55,34,25)+jewel(27,54,6)+jewel(85,53,6)+'</g>';
  if (slot==='amulet') return mirrored(line('M10 8Q25 44 58 51',black,8)+
    line('M10 8Q25 44 58 51',gold,5)+
    Array.from({length:7},(_,i)=>coin(12+4*i+i*i*.33,11+8.7*i-i*i*.45,3.3,black,gold,2)).join('')+
    plate('M60 41L21 34 35 56 18 55 28 74 42 86 60 96Z',enamel)+line('M29 43L45 59M23 60L38 70',gold,2.4))+
    jewel(60,98,14)+badge(60,61,28)+jewel(60,29,9);
  if (job==='huntsman') return '<g transform="rotate(38 60 60)">'+
    line('M74 0V120','#fff0c6',1.8)+
    plate('M80 0L71 19 56 20 44 44 48 58 43 81 56 101 71 101 80 120 58 111 30 94 35 68 27 60 35 52 30 26 58 9Z',enamel)+
    line('M40 46L39 32 52 18M40 76L39 89 53 102',gold,3)+
    plate('M38 58L90 57 82 47 111 60 82 73 90 63 38 62Z',steel)+
    badge(40,60,15)+jewel(60,15,6)+jewel(60,105,6)+'</g>';
  if (job==='penitent') return '<g transform="rotate(-18 60 60)">'+
    coin(60,20,13,'none',gold,6)+coin(60,93,11,gold)+
    plate('M15 86L26 72 31 42Q60 13 89 42L94 72 105 86Q60 107 15 86Z')+
    plate('M28 55Q60 68 92 55L96 77Q60 94 24 77Z',enamel)+
    band('M35 38Q60 49 85 38M23 82Q60 97 97 82',gold)+
    badge(60,62,20)+'</g>';
  return '<g transform="rotate(42 60 60) translate(0 -4)">'+
    plate('M60 -4L76 24 70 78 50 78 44 24Z')+plate('M60 5L68 29 60 76 52 29Z',enamel)+
    line('M60 5V75','#fffbd8',2)+plate('M52 78H68L66 119H54Z',enamel)+
    line('M53 94L67 88M53 103L67 97M53 112L67 106',gold,3)+
    plate('M19 57L42 68 60 65 78 68 101 57 93 79 73 80 60 90 47 80 27 79Z',enamel)+
    badge(60,76,16)+jewel(60,123,9)+'</g>';
}

export function setSource(id, slot='') {
  const key = id + '/' + slot;
  if (cache.has(key)) return cache.get(key);
  const { cape, vein, trim } = regalia(id), light=hex(cape.light), ground=hex(cape.dark), edge=hex(trim), flash=hex(vein);
  const gradient = (key, colours) => `<linearGradient id="${key}" x1="0" x2=".75" y1="0" y2="1">${colours.map((c,i)=>`<stop offset="${i/(colours.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const defs=gradient('au',['#ffe9a7','#fffcdb',edge,'#95592f','#ffecaa',edge,'#704228'])+
    gradient('en',[edge,light,ground,light,ground])+
    gradient('fe',['#fffff2','#7c848d','#eef3ed','#73685d','#323340','#90827c'])+
    `<radialGradient id="sky" cx=".44" cy=".37" r=".69"><stop stop-color="${light}"/><stop offset=".54" stop-color="${ground}"/><stop offset="1" stop-color="${black}"/></radialGradient>`;
  const field = slot ? `<rect width="120" height="120" rx="13" fill="url(#sky)"/>`+
    `<rect x="3" y="3" width="114" height="114" rx="10" fill="none" stroke="${edge}" opacity=".6" stroke-width="1.5"/>`
      : coin(60,60,55,'url(#sky)',gold,4);
  const sun = Array.from({length:24},(_,i)=>`<g transform="rotate(${i*15} 60 60)">${line('M60 8L60 54',edge,i%3 ? .7 : 2.2)}</g>`).join('');
  const illustration = slot ? object(slot,id,flash) :
    coin(60,60,47,'none',edge,1.6)+arms(id,60,60,45,flash)+
      [0,90,180,270].map(a=>`<g transform="rotate(${a} 60 60)">${diamond(60,9,7,gold)+diamond(60,9,3,flash)}</g>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${field}<g opacity=".17">${sun}</g>${illustration}</svg>`;
  const url = 'data:image/svg+xml,' + encodeURIComponent(svg);
  cache.set(key,url);
  return url;
}
export const setArt = (id,slot='') => `<img src="${setSource(id,slot)}" class="set-art" draggable="false" alt="">`;
