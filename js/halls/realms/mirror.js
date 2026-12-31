// Reflections belong to the material. Keep the exported floor flat and
// avoid upside-down copies of the buildings under the arena.
export function silver(material,uniforms){
  const apply=material.onBeforeCompile.bind(material);
  material.onBeforeCompile=s=>{
    apply(s);
    Object.assign(s.uniforms,uniforms);
    s.vertexShader='varying vec3 silverPosition;\n'+s.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n silverPosition=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 silverPosition; uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform float uMirrorOn;\n'+
      s.fragmentShader.replace('#include <opaque_fragment>',`
        if(uMirrorOn>0.){
          vec4 pos=uMirrorM*vec4(silverPosition,1.);
          vec2 uv=pos.xy/pos.w;
          vec3 eye=normalize(cameraPosition-silverPosition);
          float weight=.31+.35*pow(1.-abs(eye.y),2.);
          float rim=smoothstep(0.,.037,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
          vec3 virtualImage=min(texture2D(uMirror,uv).rgb,vec3(1.46));
          outgoingLight=mix(outgoingLight,virtualImage*vec3(.77,.93,1.),weight*rim*uMirrorOn);
        }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=> 'mirror-ice';
}
