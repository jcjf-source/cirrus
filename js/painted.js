// Skins cut from the concept paintings (art/boss/, by tools/saint.py, evensong.py, ignace.py, sorrel.py and florimond.py): fetching them, and laying them on.
import { T } from './gfx.js';

const got = {};
// resolves once the picture is here; sheet.now(src) hands it over after that
export function sheet(src, repeat) {
  return (got[src] ??= new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => {
      const t = new T.Texture(im);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      t.flipY = false;
      if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
      t.needsUpdate = true;
      got[src].tex = t;
      ok(t);
    };
    im.onerror = () => {
      delete got[src]; // so that it can be asked for again
      no(new Error(src + ' did not arrive'));
    };
    im.src = src;
  }));
}
sheet.now = (src) => got[src]?.tex;
export const PORCELAIN = 'art/boss/porcelain.webp'; // cracks that repeat, for wherever a painting does not reach

// For charMat with armour. The attribute `paint` holds a place on the sheet, how much of the painting shows there, and how much porcelain
export const PAINT = {
  vs: 'attribute vec4 paint; varying vec4 vPaint; varying vec3 vB; varying vec3 vBn;\n',
  vsMain: '#include <begin_vertex>\n vB=position; vBn=normal; vPaint=paint;',
  fs: '#define ART 1.15\nvarying vec3 vB; varying vec3 vBn; varying vec4 vPaint; uniform sampler2D uArt, uWeb;\n',
  // porcelain from three sides, then the painting over it. What is gold in the painting is gold to the light as well
  lay: `vec3 art=texture2D(uArt,vPaint.xy).rgb; float laid=vPaint.z, high=dot(art,vec3(.3,.59,.11));
          if(vPaint.w>.01){ vec3 n=pow(abs(vBn)+.01,vec3(4.)); n/=n.x+n.y+n.z; vec3 q=vB*.78;
            vec3 web=texture2D(uWeb,q.xy).rgb*n.z+texture2D(uWeb,q.zy+.37).rgb*n.x+texture2D(uWeb,q.xz+.61).rgb*n.y; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*web*1.5,vPaint.w); }
          diffuseColor.rgb=mix(diffuseColor.rgb,art*ART,laid);
          { vec3 c=diffuseColor.rgb; float g=smoothstep(.5,.72,(c.r-c.b)/max(c.r,.001))*smoothstep(.02,.1,dot(c,vec3(.3,.59,.11))), k=max(laid,vPaint.w); plate=mix(plate,g*.8,k); br=mix(br,g,k); }`,
};
