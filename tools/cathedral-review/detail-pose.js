// Keep the same horizontal coverage beside the paintings and on phones.
export function detailPose(details,id,aspect){
  if(!Object.hasOwn(details,id))return null;
  const [,azimuth,elevation,target,radius,angle]=details[id];
  const rad=Math.PI/180,fit=Math.max(1,16/(9*aspect));
  const fov=Math.min(98,2*Math.atan(Math.tan(angle*rad/2)*fit)/rad);
  return {target,yaw:azimuth*rad,pitch:elevation*rad,radius,fov};
}
