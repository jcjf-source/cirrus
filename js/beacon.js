// A pair of opposed lights rakes the water behind the arena. The fog
// cones and glints on the sea share one bearing. Neither touches the deck.
import { T } from './gfx.js';

export function beaconLight(w, x, y, z, scale, sweep) {
  const tower = new T.Group();
  tower.position.set(x, y, z);
  tower.scale.setScalar(scale);
  w.g.add(tower);
  const glass = new T.ShaderMaterial({
    side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec3 sight, side;
      varying float run;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        sight=-p.xyz;
        side=normalMatrix*normal;
        run=uv.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 sight, side;
      varying float run;
      void main(){
        float breadth=abs(dot(normalize(sight),normalize(side)));
        float end=1.-smoothstep(.2,1.,run);
        float f=pow(breadth,.68)*end*(.086+.52*exp(-run*6.));
        f*=1.-smoothstep(33.,101.,length(sight));
        gl_FragColor=vec4(vec3(1.,.821,.523),f);
        #include <colorspace_fragment>
      }`,
  });
  const cone = new T.CylinderGeometry(5.81, .717, 40, 24, 1, true);
  cone.translate(0, 20, 0);
  cone.rotateX(Math.PI / 2);
  for (const a of [0, Math.PI]) {
    const m = new T.Mesh(cone, glass);
    m.rotation.set(.286, a, 0, 'YXZ');
    tower.add(m);
  }
  function turn(t, steady) {
    const a = Math.PI / 2 + .429 * Math.sin(.44 * (steady ? 0 : t) + .6);
    tower.rotation.y = a;
    sweep.set(x, z, Math.sin(a), Math.cos(a));
  }
  turn(0);
  w.anim.push(turn);
  return glass;
}
