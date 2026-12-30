import { closeArea } from '../pack.js';
import { forge } from '../waxworks/forge.js';

// Keep the signature pieces together for a turntable view and a triangle
// count. All their materials and their survey still belong to the hall.
export function model(c,title,yaw,draw) {
  const {S,X}=c.area(title);
  const M=forge(c,S,title);
  const result=draw(S,X,M);
  const n=c.w.g.children.length;
  M.flush();
  closeArea(c,title);
  for(const m of c.w.g.children.slice(n)) m.userData.turnaround={ title,yaw };
  return result;
}
