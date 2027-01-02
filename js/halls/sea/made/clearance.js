// Check proposed offshore scenery against the actual outline, including
// diagonal landings and bridge shoulders. The salt height grid is coarser
// than a gangway and is only used to find candidate positions.
export function offshore(lay, [x,z], radius) {
  if (lay.shapeOf(x,z)) return false;
  for (const {a,b} of lay.edges) {
    const u=b.x-a.x, v=b.y-a.y, dx=x-a.x, dz=z-a.y;
    const t=Math.max(0,Math.min(1,(dx*u+dz*v)/(u*u+v*v||1)));
    if((dx-u*t)**2+(dz-v*t)**2 < radius*radius) return false;
  }
  return true;
}
