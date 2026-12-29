// Where pixels of a painting (2576 x 1449) lie on a floor.  node tools/court/pixels.mjs yh,f,h,cx,cy[,yaw] [y=0] name:u,v ...
import { painted } from '../../js/hall_plan.js';
const [cam, ...rest] = process.argv.slice(2), [yh, f, h, cx, cy, yaw = 0] = cam.split(',').map(Number), at = painted({ yh, f, h, at: [cx, cy], yaw });
let y = 0; console.log('eye', at.eye, 'fov', at.fov.toFixed(1));
for (const r of rest) { if (r.startsWith('y=')) { y = +r.slice(2); continue; } const [n, p] = r.split(':'), [u, v] = p.split(',').map(Number), [x, z] = at.floor(u, v, y); console.log(n.padEnd(12), x.toFixed(1).padStart(7), z.toFixed(1).padStart(7), ' r', Math.hypot(x, z).toFixed(1), ' a', ((Math.atan2(x, -z) * 180) / Math.PI).toFixed(0), ' px/m', (1 / at.metre(x, z)).toFixed(1)); }
