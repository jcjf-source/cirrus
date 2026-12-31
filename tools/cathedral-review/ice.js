// The lake ice and the Garden's mirror pool share a single horizontal
// reflector per level. Skip the second camera during fast orbits.
import * as T from '../../js/three.js';
import { silver } from '../../js/halls/realms/mirror.js';
export function frozen(ice){
  const target=new T.WebGLRenderTarget(1,1);
  const flip=new T.PerspectiveCamera(),normal=new T.Vector3(0,1,0);
  const u={uMirror:{value:target.texture},uMirrorM:{value:new T.Matrix4()},uMirrorOn:{value:0}};
  ice.geometry.computeBoundingSphere();
  const {center,radius}=ice.geometry.boundingSphere;
  ice.geometry.computeBoundingBox();
  const level=ice.geometry.boundingBox.max.y;
  silver(ice.material,u);
  const reflect=(renderer,camera,world,sky,view)=>{
    u.uMirrorOn.value=0;
    if(view.cut||view.fast||view.radius>170||camera.position.y<=level+.28||
        center.distanceTo(view.target)>radius+view.radius*1.33)return;
    const {width,height}=renderer.domElement,s=Math.min(.57,870/width);
    target.setSize(Math.ceil(width*s),Math.ceil(height*s));
    flip.position.copy(camera.position);
    flip.position.y=2*level-camera.position.y;
    flip.up.set(0,1,0).transformDirection(camera.matrixWorld).reflect(normal);
    flip.lookAt(camera.getWorldDirection(new T.Vector3()).reflect(normal).add(flip.position));
    flip.updateMatrixWorld();
    flip.projectionMatrix.copy(camera.projectionMatrix);
    u.uMirrorM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
      .multiply(flip.projectionMatrix).multiply(flip.matrixWorldInverse);
    const plane=new T.Plane(normal.clone(),-level-.13).applyMatrix4(flip.matrixWorldInverse);
    const c=new T.Vector4(...plane.normal,plane.constant),e=flip.projectionMatrix.elements;
    const q=new T.Vector4(Math.sign(c.x)/e[0],Math.sign(c.y)/e[5],-1,(1+e[10])/e[14]);
    c.multiplyScalar(2/c.dot(q));
    e[2]=c.x;e[6]=c.y;e[10]=c.z+1;e[14]=c.w;
    flip.projectionMatrixInverse.copy(flip.projectionMatrix).invert();
    const old=renderer.getRenderTarget();
    ice.visible=false;
    sky.position.copy(flip.position);
    try{renderer.setRenderTarget(target);renderer.render(world,flip);}
    finally{renderer.setRenderTarget(old);sky.position.copy(camera.position);ice.visible=true;}
    u.uMirrorOn.value=1;
  };
  return {reflect,dispose(){target.dispose();}};
}
