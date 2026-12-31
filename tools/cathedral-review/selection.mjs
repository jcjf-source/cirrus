import {readFileSync} from 'node:fs';
import {registers} from '../../js/halls/realms/stages.js';
import {catalogue} from './realms.js';

// The packer and the model writer use the same sequence as Explore.
export function selected(){
  const arg=process.argv.find(a=>a.startsWith('--realm='));
  if(!arg)return null;
  const id=arg.slice(8);
  if(!Object.hasOwn(registers,id))throw Error('Unknown realm '+id);
  const docs=registers[id].map(q=>JSON.parse(readFileSync(new URL('../../'+q.plan,import.meta.url),'utf8')));
  return catalogue(id,docs);
}

// Preserve the catalogue numbering when rendering or exporting a subset.
export function requestedLevels(levels){
  const names=process.argv.find(a=>a.startsWith('--levels='))?.slice(9).split(',');
  if(names?.some(v=>!levels.some(l=>l.hash===v)))throw Error('Use the level slugs from the review URL');
  return level=>!names||names.includes(level.hash);
}
