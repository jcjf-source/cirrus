// Polished marble. A floor made with polish() has the world in it: on the best picture the scene is drawn once more from under the
// floor and laid into the stone, and on the others the stone is given a sky to shine with. Every tile is set a hair out of true,
// so that what is mirrored breaks at the joints and the light runs over the floor as he walks. Looks only, no rules.
import { T, EASY, REFLECTED } from './gfx.js';
import { rel } from './lift.js';
import { NOISE } from './fxkit.js';

const NEAR = 0.17, // the mirror sees nothing lower than this: marks, oil and the floor itself stay out of it
  blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
blank.needsUpdate = true;

const U = {
  uMirror: { value: blank },
  uMirrorM: { value: new T.Matrix4() },
  uMirrorOn: { value: 0 },
  uTop: { value: new T.Color() },
  uLow: { value: new T.Color() },
  uGleam: { value: new T.Color() },
  uVeil: NOISE,
};

// The sea samples the same reflection as glazed stone, with a different
// normal and a moving shoreline. Low graphics settings keep the sky only.
export const reflection = { uMirror: U.uMirror, uMirrorM: U.uMirrorM, uMirrorOn: U.uMirrorOn };

// tiles: how many of them the picture is wide, and how far the first is moved over
export function polish(m, tiles) {
  if (tiles) m.defines.TILES = `vec2(${tiles.map((v) => v.toFixed(4))})`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.fragmentShader =
      'uniform sampler2D uMirror, uVeil; uniform mat4 uMirrorM; uniform float uMirrorOn; uniform vec3 uTop, uLow, uGleam;\n' +
      s.fragmentShader
        .replace('#include <normal_fragment_begin>', 'gH*=.07; roughnessFactor=mix(roughnessFactor,.2,.8);\n#include <normal_fragment_begin>')
        .replace(
          '#include <opaque_fragment>',
          `#ifdef USE_FOG
          { vec3 look=normalize(cameraPosition-vFP), up=inverseTransformDirection(normal,viewMatrix);
            #ifdef TILES
              vec2 id=floor((vMapUv-.5)*TILES.x+TILES.y); up.xz+=(fract(sin(vec2(dot(id,vec2(12.9898,78.233)),dot(id,vec2(39.346,11.135))))*43758.5453)-.5)*.018;
            #endif
            up=normalize(up);
            // Let the veins and coloured inlays read from above. The
            // glaze still catches a full reflection at a grazing angle.
            float veil=texture2D(uVeil,vFP.xz*.05).r, away=1.-max(dot(up,look),0.), F=.22+.73*away*away*away;
            vec3 to=reflect(-look,up), seen=mix(uLow,uTop,smoothstep(.1,.9,to.y));
            float level=uMirrorOn*smoothstep(.16,.08,abs(vFP.y))*smoothstep(.8,.95,vGn.y);
            if(level>0.){ vec4 q=uMirrorM*vec4(vFP,1.); seen=mix(seen,min(textureLod(uMirror,q.xy/q.w+up.xz*.14,.05+veil).rgb,vec3(2.4)),level); }
            // white stone gives back a white sky, but keeps the colour of whatever stands on it
            float pale=dot(seen,vec3(.3,.59,.11)), hue=max(seen.r,max(seen.g,seen.b)); hue=(hue-min(seen.r,min(seen.g,seen.b)))/max(hue,.001); seen=mix(vec3(pale)*vec3(1.,.995,.98),seen,smoothstep(.12,.3,hue))*1.12;
            float gilt=max(metalnessFactor,smoothstep(.1,.42,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.001))); // gold mirrors in gold
            outgoingLight=mix(outgoingLight*(1.+.15*gilt),seen*mix(vec3(1.),vec3(1.05,.74,.3),gilt),F*(1.-.35*gilt));
            // two tall windows of light that are always somewhere ahead of him, broken by the tiles and by whatever is in the glaze
            float a=max(dot(to,normalize(vec3(-.42,.8,-.62))),0.), b=max(dot(to,normalize(vec3(.62,.7,-.5))),0.);
            outgoingLight+=uGleam*(pow(a,46.)*.5+pow(a,420.)*.5+pow(b,90.)*.3)*(.55+.9*veil)*smoothstep(.8,.95,vGn.y); }
          #endif
          #include <opaque_fragment>`,
        );
  };
  return m;
}

const V = () => new T.Vector3(),
  eye = V(),
  at = V(),
  up = V(),
  plane = new T.Plane(),
  clip = new T.Vector4(),
  q = new T.Vector4(),
  G = new T.Vector3(0, 1, 0);

// Half of what the camera finds lies on the floor or under it and could never show in it: lawns, joints, rings, the sea of clouds.
// While the mirror is drawn nothing gets past that does not reach above the floor. Whatever moves by its own shader is left be.
let easy = false, cutoff = NEAR;
{
  const F = T.Frustum.prototype,
    sees = F.intersectsObject,
    b = new T.Vector3(),
    low = (o) => {
      const g = o.geometry;
      if (!g || o.isInstancedMesh || o.isSkinnedMesh || o.isSprite) return false;
      if (!g.boundingBox) g.computeBoundingBox();
      const { min, max } = g.boundingBox,
        e = o.matrixWorld.elements,
        wide = Math.max(max.x - min.x, max.z - min.z);
      if (o.material.isShaderMaterial) return wide > 400 && max.y + e[13] < 5;
      b.addVectors(min, max).multiplyScalar(0.5);
      if (e[13] + e[1] * b.x + e[5] * b.y + e[9] * b.z + (Math.abs(e[1]) * (max.x - min.x) + Math.abs(e[5]) * (max.y - min.y) + Math.abs(e[9]) * (max.z - min.z)) / 2 >= cutoff) return false;
      // nor may the stairs carry any corner of it up into sight (lift.js)
      for (const x of [min.x, b.x, max.x])
        for (const z of [min.z, b.z, max.z]) if (rel(e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]) > 0.1) return false;
      return true;
    };
  F.intersectsObject = function (o) {
    return !(easy && low(o)) && sees.call(this, o);
  };
}

export class Mirror {
  constructor(hdr) {
    this.hdr = hdr;
    this.cam = new T.PerspectiveCamera();
    this.cam.layers.enable(REFLECTED);
    this.on = false;
  }
  // the sky of a new island
  light(pal, gain = 1, sharp = false) {
    if (this.sharp !== sharp) {
      this.sharp = sharp;
      if (this.want) this.target();
    }
    U.uTop.value.set(pal.sky[0]).multiplyScalar(gain);
    U.uLow.value.set(pal.sky[1]).multiplyScalar(gain);
    U.uGleam.value.set(pal.sun);
  }
  size(w, h, quality) {
    this.want = quality > 1 && this.hdr;
    if (!this.want) {
      this.rt?.dispose();
      this.rt = null;
      U.uMirror.value = blank;
      U.uMirrorOn.value = 0;
      return;
    }
    this.width = w;
    this.height = h;
    this.target();
  }
  target() {
    // Glaze scatters the reflected image. Still water below the iris
    // needs the fine bars and tracery of the roof to stay continuous.
    const scale = this.sharp ? Math.min(.85, 1440 / Math.max(this.width, this.height)) : 1 / 3;
    const w = Math.max(2, Math.round(this.width * scale));
    const h = Math.max(2, Math.round(this.height * scale));
    if (this.rt) this.rt.setSize(w, h);
    else {
      this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
      U.uMirror.value = this.rt.texture;
    }
  }
  // hide: what must not be seen in the floor
  draw(r, scene, cam, hide = [], level = 0) {
    U.uMirrorOn.value = 0;
    if (!this.rt || !this.on) return;
    cam.updateMatrixWorld();
    const c = this.cam;
    eye.setFromMatrixPosition(cam.matrixWorld);
    if (eye.y < level + 0.5) return;
    // Reflect about the actual surface. The ink lies a storey below
    // the press, while polished tile lies on the floor itself.
    at.set(0, 0, -1).transformDirection(cam.matrixWorld).add(eye);
    up.set(0, 1, 0).transformDirection(cam.matrixWorld).reflect(G);
    c.position.set(eye.x, 2 * level - eye.y, eye.z);
    c.up.copy(up);
    c.lookAt(at.x, 2 * level - at.y, at.z);
    c.near = cam.near;
    c.far = cam.far;
    c.updateMatrixWorld();
    c.projectionMatrix.copy(cam.projectionMatrix);
    U.uMirrorM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // everything under the floor is cut away by leaning the near plane onto it (Lengyel)
    cutoff = level + NEAR;
    plane.setFromNormalAndCoplanarPoint(G, up.set(0, cutoff, 0)).applyMatrix4(c.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = c.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1;
    e[14] = clip.w;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const was = r.getRenderTarget(),
      shade = r.shadowMap.autoUpdate,
      seen = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    r.shadowMap.autoUpdate = false;
    U.uMirror.value = blank; // the floor is drawn here too, if only from behind, and may not look at what it is drawn into
    r.setRenderTarget(this.rt);
    easy = true;
    EASY.x = 1;
    r.render(scene, c);
    easy = false;
    EASY.x = 0;
    // The picture itself is drawn next, from the same moment: three.js need not work out again where everything stands, nor
    // send every bone and every instance to the card a second time. It goes by the number of the frame
    r.info.render.frame--;
    scene.matrixWorldAutoUpdate = false;
    scene.onAfterRender = () => (scene.matrixWorldAutoUpdate = true);
    U.uMirror.value = this.rt.texture;
    r.setRenderTarget(was);
    r.shadowMap.autoUpdate = shade;
    hide.forEach((o, i) => (o.visible = seen[i]));
    U.uMirrorOn.value = 1;
  }
}
