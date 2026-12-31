// Offsets from the player's platform centre in plan metres. Keep the
// camera inside a vaulted hall, looking out through the cutaway side.
export function shot(x,z,direction,yaw,pitch,radius,height=6,dx=0,dz=0,fov=54,reach=11) {
  return p=>[[x,z,direction,8,Math.min(reach,.74*p.r)],
    [yaw,pitch,[p.x+dx,p.y+height,p.z+dz],radius,fov]];
}
