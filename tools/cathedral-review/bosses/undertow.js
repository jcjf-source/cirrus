// The Undertow. A fixed architectural study in metres, relative to the basin.
// The figurehead cantilevers from the broken gun deck over the north shelf.
// The lower bell is extended. The higher one is shuttered and out of reach.
export function undertow(T) {
  const V=T.Vector3, pi=Math.PI, tau=pi*2;
  const {sin,cos,sqrt,abs,min,max,pow}=Math;
  const vec=p=>p.isVector3?p.clone():new V(...p);
  const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
  const rotation=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(v,t)=>{
    const a=min(v.length-2,Math.floor(t*(v.length-1)));
    return mix(v[a],v[a+1],t*(v.length-1)-a);
  };
  const pigment=(name,color,metalness=.05,roughness=.79,emissive=0,intensity=0)=>{
    const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity,side:T.DoubleSide});
    m.name=name;return m;
  };
  const china=pigment('Fired ivory',0xeee3c9),lip=pigment('Ash glaze',0xc2a786);
  const white=pigment('Pale slip',0xffefce),curl=pigment('Pearl grey',0xb7b5a5);
  const stone=pigment('Storm glaze',0x707d7d),old=pigment('Smoked brass',0x885f38,.31,.56);
  const gilt=pigment('Worn gold',0xc89d57,.34,.48),edge=pigment('Polished edges',0xedd08a,.41,.43);
  const oak=pigment('Salted wood',0x51423a),iron=pigment('Iron',0x343f43,.25,.67);
  const dark=pigment('Hollows',0x10161b),sea=pigment('Verdigris',0x457f78,.26,.54);
  const deep=pigment('Oxidised bronze',0x235052,.32,.62),line=pigment('Crazing',0x514638);
  const hot=pigment('Live bronze',0xffad36,.12,.37,0xff8614,1.5);
  const fire=pigment('Open valve',0xffe6a6,.03,.3,0xffbe36,3.1);

  // Bake each material once, retaining vertex normals and indexed surfaces.
  // Even the little chain links share a single draw with their ironwork.
  const batches=new Map();
  let frame=new T.Matrix4();
  const compose=(p,q,s)=>new T.Matrix4().compose(vec(p),q??new T.Quaternion(),s?vec(s):new V(1,1,1));
  function local(p,q,build){
    const before=frame;frame=frame.clone().multiply(compose(p,q));build();frame=before;
  }
  function put(G,m,p,q,s){
    const matrix=p?frame.clone().multiply(compose(p,q,s)):frame;
    if(!G.attributes.normal)G.computeVertexNormals();
    G.applyMatrix4(matrix);
    if(!batches.has(m))batches.set(m,{P:[],N:[],I:[]});
    const {P,N,I}=batches.get(m),off=P.length/3;
    const {position,normal}=G.attributes;
    for(let i=0;i<position.array.length;i++){P.push(position.array[i]);N.push(normal.array[i]);}
    if(G.index)for(const i of G.index.array)I.push(off+i);
    else for(let i=0;i<position.count;i++)I.push(off+i);
    G.dispose();
  }
  function sheet(m,u,v,point,closed=false,flat=false){
    const P=[],I=[],cols=closed?u:u+1;
    for(let i=0;i<=v;i++)for(let j=0;j<cols;j++){
      const p=point(j/u,i/v,j,i);P.push(...(p.isVector3?p.toArray():p));
      if(i<v&&j<u){
        const a=i*cols+j,b=i*cols+(j+1)%cols;
        I.push(a,b,a+cols,b,b+cols,a+cols);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    put(flat?g.toNonIndexed():g,m);
  }
  const pebble=(p,r,m,rot,n=14)=>put(new T.SphereGeometry(1,n,Math.max(6,Math.floor(n*.62))),m,p,rot,r);
  const shaft=(a,b,r,m,r2=r,n=9)=>{
    const A=vec(a),B=vec(b),v=B.clone().sub(A);
    put(new T.CylinderGeometry(r2,r,v.length(),n),m,A.lerp(B,.5),new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
  };
  const aim=dir=>new T.Quaternion().setFromUnitVectors(Z,vec(dir).normalize());
  function ring(p,r,t,m,axis=Z,n=36){
    put(new T.TorusGeometry(r,t,7,n),m,p,aim(axis));
  }
  function knot(p,a,b,r,m,twist=0){
    const v=vec(b).sub(vec(a)).normalize();
    const q=new T.Quaternion().setFromUnitVectors(Y,v).multiply(rotation(0,twist,0));
    put(new T.TorusGeometry(r,r*.29,5,10),m,p,q,[.89,1.51,1]);
  }
  const path=P=>new T.CatmullRomCurve3(P.map(vec));
  function sweep(C,width,m,n=14,res=8,depth=1,face=Z){
    const centers=[],normals=[],sides=[];
    let normal=face.clone();
    for(let i=0;i<=n;i++){
      const t=i/n,v=C.getTangent(t);
      normal=normal.clone().addScaledVector(v,-normal.dot(v));
      if(normal.lengthSq()<.0001)normal.copy(X).cross(v);
      normal.normalize();normals.push(normal);sides.push(v.clone().cross(normal));
      centers.push(C.getPoint(t));
    }
    sheet(m,res,n,(u,t,j,i)=>{
      const r=Array.isArray(width)?ramp(width,t):width;
      return centers[i].clone().addScaledVector(normals[i],r*cos(u*tau)*depth).addScaledVector(sides[i],r*sin(u*tau));
    },true);
  }
  const strand=(P,w,m,n=14,s=7,d=1)=>sweep(path(P),w,m,n,s,d);
  function chain(P,r=.15){
    const C=path(P),N=Math.ceil(C.getLength()/(r*2.05));
    for(let i=0;i<N;i++){
      const t=(i+.5)/N,p=C.getPointAt(t);
      knot(p,C.getPointAt(i/N),C.getPointAt((i+1)/N),r,i%9===2?old:iron,i%2?.23:1.31);
    }
  }
  // Fracture lines are inlaid in the corresponding curved surface. Thin
  // forks taper away from the deep, open breaks in the glaze.
  function scar(P,surface,width=.052,m=line){
    const pts=[];
    for(let i=1;i<P.length;i++){
      const [x,y]=P[i-1],[X,Y]=P[i],n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/.08));
      for(let j=0;j<n;j++)pts.push([mix(x,X,j/n),mix(y,Y,j/n)]);
    }
    pts.push(P.at(-1));
    sheet(m,1,pts.length-1,(u,t,j,i)=>{
      const [x,y]=pts[i],[a,b]=pts[max(0,i-1)],[c,d]=pts[min(pts.length-1,i+1)];
      const f=width*(u-.5)*(.27+.8*sin(pi*t)**.45)/Math.hypot(c-a,d-b);
      return surface(x+(d-b)*f,y+(a-c)*f,.018);
    });
  }

  // A continuous carved surface from crown through the bridge of the
  // nose to the underside of the chin. Elliptical sections flatten above
  // the cheekbone so the inset eye sockets read even in a distant shot.
  function section(table,y){
    let i=1;while(i<table.length-1&&y>table[i][0])i++;
    const a=table[i-1],b=table[i],t=min(1,max(0,(y-a[0])/(b[0]-a[0])));
    return a.map((n,j)=>mix(n,b[j],t));
  }
  const skull=[
    [-2.53,.09,1.14,1.22,1],[-2.43,.6,1.08,1.54,.43],[-2.21,.91,.94,1.76,-.13],
    [-1.91,1.21,.67,1.79,-.63],[-1.45,1.51,.35,1.82,-1.08],[-1,1.69,.21,1.84,-1.38],
    [-.55,1.85,.1,1.85,-1.71],[.16,1.92,0,1.91,-1.94],[.62,1.94,-.03,1.97,-2.05],
    [1.23,1.89,-.05,1.95,-2.03],[1.74,1.72,-.05,1.76,-1.83],[2.12,1.39,-.04,1.43,-1.56],
    [2.5,.92,-.02,.92,-1.08],[2.69,.16,0,.14,-.17],
  ];
  const bell=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
  function face(x,y,lift=0){
    const [,R,a,front]=section(skull,y),d=abs(x),e=d-.825;
    const sculpt=
      -.315*bell(e,y-.11,.54,.37)+.17*bell(e+.06,y-.55+.15*e,.7,.18)
      +.16*bell(d-1.03,y+.52,.42,.31)-.12*bell(d-1.21,y+1.12,.38,.44)
      +.345*bell(x,y+.22,.233,.71)+.48*bell(x,y+.64,.258,.252)
      +.225*bell(d-.242,y+.76,.159,.16)+.044*bell(d-.089,y+.993,.05,.17)
      +.124*bell(x,y+1.26,.54,.25)-.101*bell(x,y+1.64,.51,.114)+.108*bell(x,y+1.97,.46,.23);
    return [x,y,a+(front-a)*pow(max(0,1-(x/R)**2),.405)+sculpt+lift];
  }
  function mask(){
    sheet(china,84,68,(u,t)=>{
      const y=mix(-2.53,2.69,t),[,R,a,,back]=section(skull,y),x=R*sin(tau*u);
      return cos(tau*u)>=0?face(x,y):[x,y,a+(a-back)*cos(tau*u)];
    },true);
    for(const s of [-1,1]){
      const eye=(w,k,z)=>{
        const x=.837+.512*w,cy=.064+.062*w;
        return face(s*x,cy+(k<0?.136:.214)*k*(1-w*w)**.76,z);
      };
      sheet(dark,18,6,(u,t)=>eye(.995*(u*2-1),t*2-1,.052+.081*sin(pi*t)*sin(pi*u)));
      for(const side of [1,-1]){
        const arc=Array.from({length:11},(_,j)=>eye(j/5-1,side,.074));
        strand(arc,[.021,side===1?.083:.051,.03],side===1?white:lip,19);
        if(side===1)strand(arc.map(([x,y,z])=>[x,y+.084,z-.008]),[.012,.039,.023],line,16);
      }
      const brow=[.34,.53,.87,1.19,1.47].map((x,i)=>face(s*x,[.403,.536,.607,.567,.45][i],.024));
      strand(brow,[.019,.067,.048,.006],lip,14);
      pebble(face(s*.215,-.795,.019),[.093,.048,.047],line,rotation(.12,s*.29,s*.22),10);
      pebble([s*1.84,-.31,-.01],[.3,.55,.32],lip,rotation(-.29,0,0));
      ring([s*1.91,-.93,.165],.187,.047,gilt);
      pebble([s*1.91,-1.204,.178],[.075,.19,.077],deep);
    }
    const mouth=(w,k)=>{
      const x=w*.595,cy=-1.316-.05*w*w+.029*sin(pi*abs(w));
      return face(x,cy+k*(1-w*w)*.1,.054+.028*(1-w*w));
    };
    sheet(dark,18,4,(u,t)=>mouth(.995*(u*2-1),t*2-1));
    for(const s of [-1,1]){
      const ridge=Array.from({length:13},(_,i)=>mouth(i/6-1,s));
      strand(ridge,[.009,.053,s>0?.064:.095,.052,.009],s>0?lip:china,18);
    }
    scar([[.73,1.97],[.62,1.53],[.38,1.29],[.49,.96],[.29,.72],[.32,.45],[.18,.24]],face,.072);
    scar([[-1.46,1.46],[-1.03,1.39],[-.82,1.22],[-.52,1.23],[-.32,.93],[.09,.83],[.45,.99]],face,.04);
    scar([[-.51,1.23],[-.74,.87],[-.61,.52],[-.78,.24]],face,.035);
    scar([[-.75,-.02],[-.82,-.383],[-1.05,-.595],[-1,-.85],[-1.2,-1.05],[-1.11,-1.48],[-.87,-1.94]],face,.055);
    scar([[-1.05,-.595],[-1.35,-.53],[-1.58,-.76]],face,.031);
    scar([[.97,.04],[1.08,-.38],[1.41,-.61],[1.32,-.81],[1.43,-1.21]],face,.054);
    scar([[1.74,-.37],[1.41,-.61],[1.18,-.79],[1.08,-1.28],[.91,-1.46]],face,.089);
    scar([[.13,-1.38],[.23,-1.635],[.13,-1.78],[.33,-2.04],[.12,-2.43]],face,.041);
    scar([[.37,.04],[.52,-.246],[.43,-.414]],face,.036);
    // Parted, wave-carved hair, continuing into the shoulder volutes.
    pebble([0,.45,-.97],[2.102,2.355,1.56],stone);
    // Overlapping scallops continue the centre parting across the crown.
    pebble([0,1.91,.015],[1.637,.878,1.629],curl,rotation(.023,0,0),19);
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const [y,z]=[[1.98,1.646],[2.359,1.32],[2.647,.901],[2.742,.435],[2.787,-.13]][j];
        const f=j*.25;
        const wave=[[s*.03,y,z],[s*.46,y+.122,z-.066],
          [s*1.037,y-.031-f*.175,z-.072],[s*1.571,y-.352-f*.34,z-.251],
          [s*1.83,y-.798-f*.45,z-.414],[s*2.037,y-1.13-f*.5,z-.67]];
        strand(wave,[.04,.215,.24,.164,.019],j<3?curl:stone,15);
        if(j===0||j===2)strand(wave.map(([x,y,z])=>[x,y+.153,z+.083]),[.01,.078,.058,.009],china,13);
      }
      for(let j=0;j<5;j++){
        const f=j/4,z=1.66-2.87*f,side=s*(1.96+.25*f);
        const lock=[[.035*s,1.75+.89*f,z+.21],[s*.67,2.04+.48*f,z+.018],
          [s*1.344,1.78+.41*f,z-.286],[s*(1.57+.32*f),1.21,z-.23],
          [side,.68+.26*f,z-.41],[side+s*.09,.08,z-.64],
          [side-s*.26,-.46,z-.76],[side+s*.07,-1.19,z-.91],
          [side+s*.32,-1.75,z-.89],[side+s*.13,-2.31,z-.98],
          [side+s*(.12+.5*f),-2.84,z-.72],[side+s*.74,-3.18,z-.46],[side+s*.921,-3.42,z-.75]];
        if(j===0)lock.splice(6,7,[s*1.93,-.39,.86],[s*2.05,-.93,.47],[s*1.78,-1.53,.31]);
        const radius=j===0?.254:.39;
        strand(lock,[.055,.307,radius,radius,radius*.64,.022],j===0||j===2?curl:stone,31,8);
        if(j<3)strand(lock.map(([x,y,z])=>[x+.071*s,y+.083,z+radius*.81]),[.02,.089,.082,.057,.017],j===0?china:curl,29);
      }
      // An outer spiral breaks free of the mass of the hair.
      strand([[s*1.17,2.31,.55],[s*2.01,1.94,.416],[s*2.39,1.22,.19],
        [s*2.29,.81,.32],[s*2.54,.123,.12],[s*2.37,-.45,-.23],[s*2.65,-.84,-.51],
        [s*2.41,-1.14,-.55],[s*2.23,-.81,-.51]],[.076,.186,.213,.119,.008],curl,30);
    }
  }

  function finish(){
    const group=new T.Group();
    group.name='The Undertow';
    for(const [material,{P,N,I}] of batches){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);
      const mesh=new T.Mesh(g,material);mesh.name=material.name;mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    return group;
  }
  const neck=[-.48,14.22,-19.96];
  local(neck,rotation(.245,-.133,.143),mask);

  // The face of a ship's compass, with a separate north star at the top.
  function crown(){
    ring([0,0,0],4.38,.189,old,Z,76);
    ring([0,0,.116],4.443,.083,edge,Z,80);
    ring([0,0,.108],4.28,.072,gilt,Z,80);
    ring([0,0,-.04],3.22,.117,gilt,Z,64);
    ring([0,0,-.07],2.51,.155,iron,Z,54);
    const rose=(a,r,z=.22)=>[r*sin(a),r*cos(a),z];
    function ray(a,a0,a1,w,z,m){
      const h=(a1-a0)*.45+a0;
      const f=(r,u,t)=>[r*sin(a)+u*cos(a),r*cos(a)-u*sin(a),z+t];
      const p=[f(a0,0,0),f(h,-w,0),f(a1,0,0),f(h,w,0),f(h,0,w*.59),f(h,0,-w*.59)];
      const g=new T.BufferGeometry();
      const ids=[0,4,1,1,4,2,2,4,3,3,4,0,0,1,5,1,2,5,2,3,5,3,0,5];
      g.setAttribute('position',new T.Float32BufferAttribute(ids.flatMap(i=>p[i]),3));put(g,m);
    }
    for(let i=0;i<16;i++){
      const a=i*pi/8,small=i%2,major=i%4===0;
      const tip=major?7.03:small?5.04:5.95;
      shaft(rose(a,2.23,-.02),rose(a,4.53,-.02),small?.11:.178,old,.085,7);
      ray(a,2.14,tip,major?.329:small?.13:.22,.26,small?gilt:edge);
      if(!small){
        const r=major?5.59:5.064;
        ray(a,r-.63,r+.61,major?.295:.21,.374,gilt);
        pebble(rose(a,r,.535),[.123,.123,.126],edge,null,9);
      }
      if(!small||i<7){
        for(const s of [-1,1]){
          const points=Array.from({length:13},(_,j)=>{
            const t=j/12,rad=.525-.432*t,b=t*tau*1.145-.16;
            const r=3.68+rad*sin(b);
            return rose(a+s*(.176-rad*cos(b)/3.64),r,.132);
          });
          strand(points,[.088,.066,.039],gilt,13,5);
        }
      }
      for(let k=1;k<=2;k++)pebble(rose(a+k*pi/24,4.36,.204),[.074,.074,.057],gilt,null,7);
    }
    local([0,4.85,.39],rotation(0,0,0),()=>{
      ring([0,0,0],.939,.075,old,Z,30);ring([0,0,.056],.964,.032,edge,Z,30);
      for(let i=0;i<8;i++)ray(i*pi/4,.024,i===0?1.975:i%2?1.11:1.47,i%2?.084:.158,.14,edge);
      pebble([0,0,.241],[.287,.287,.17],gilt);
      pebble([0,0,.37],[.156,.156,.137],edge);
    });
    for(const s of [-1,1]){
      chain([[s*5.59,0,.17],[s*5.03,-1.76,.41],[s*3.84,-2.13,.64],[s*2.71,-1.78,.37]],.138);
      chain([[s*5.84,.016,.34],[s*6.02,-1.39,.49],[s*5.84,-(s<0?3.28:2.13),.39]],.118);
    }
  }
  local([-.28,14.28,-22.44],rotation(.043,-.092,.168),crown);

  // Glazed figurehead and the broken cuirass below. The swept-back hem
  // exposes the dark metal ribs that carry the two bellows.
  const form=[
    [4.28,.44,1.46,-25.05],[5.25,1.68,2.67,-23.83],[6.44,2.54,2.77,-22.86],
    [7.43,3.23,2.55,-22.1],[8.18,3.74,2.58,-21.73],[9.05,4.21,2.63,-21.61],
    [9.87,4.34,2.17,-21.52],[10.53,3.84,1.87,-21.4],[10.99,2.79,1.67,-21.33],
    [11.5,1.59,1.5,-21.15],[12.61,1.25,1.24,-20.84],[13.83,1.36,1.28,-20.38],
  ];
  const torso=(x,y,lift=0)=>{
    const [,r,d,z]=section(form,y);
    return [x,y+x*.093,z+d*sqrt(max(0,1-(x/r)**2))+lift];
  };
  const panel=(m,y0,y1,w,offset=0)=>sheet(m,42,17,(u,t)=>{
    const a=tau*u,y=mix(y0+w(a),y1,t),[,r,d,z]=section(form,y),x=r*sin(a);
    return [x,y+x*.093,z+d*cos(a)+offset*cos(a)];
  },true);
  function bust(){
    const hem=a=>-.87*abs(sin(2*a))+.17*sin(7*a)+.08*sin(13*a);
    panel(deep,4.46,10.22,()=>0);
    panel(china,8.53,13.83,hem,.17);
    const glaze=(x,y,z)=>{const p=torso(x,y,z);p[2]+=.17*sqrt(max(0,1-(x/section(form,y)[1])**2));return p;};
    // Aperture in the centre of the broken breastplate.
    scar([[-2.89,10.8],[-2.22,10.42],[-2.16,9.94],[-1.38,10.02],[-.45,9.71],[.07,9.82],[.83,9.69],[1.27,10.16],[2.25,10.27],[2.47,10.74],[3.04,10.8]],glaze,.118);
    scar([[1.14,11.38],[.78,11.19],[.93,10.93],[.54,10.38],[.26,10.23],[.16,9.55],[.52,9.13],[.17,8.21]],glaze,.09);
    scar([[-1.15,11.34],[-.81,10.76],[-1.38,10.02],[-1.08,9.31],[-1.26,8.99],[-1.52,8.08]],glaze,.055);
    scar([[3.83,9.49],[3.11,9.55],[2.7,9.09],[1.98,9.23],[1.26,8.53],[1.42,8.16]],glaze,.083);
    const core=glaze(.049,9.58,.071);
    local(core,rotation(-.35,0,.16),()=>{
      pebble([0,0,0],[.727,.912,.17],dark,null,9);
      ring([0,0,.138],.534,.095,old);
      ring([0,0,.169],.421,.049,gilt);
      pebble([0,0,.196],[.32,.42,.144],sea,null,8);
      shaft([0,-.727,.32],[0,.746,.32],.057,edge,.068,5);
      shaft([-.53,0,.32],[.53,0,.32],.061,edge,.039,5);
    });
    for(const s of [-1,1]){
      const points=Array.from({length:14},(_,j)=>{
        const a=s*j/14*pi*.493,y=8.53+hem(a),[,R,d,z]=section(form,y),x=R*sin(a);
        return [x,y+x*.093,z+(d+.11)*cos(a)];
      });
      strand(points,.132,old,30);
      for(let i=0;i<4;i++){
        const yy=7.97-i*.634;
        const rib=Array.from({length:9},(_,j)=>{
          const a=s*(.092+j*.18),y=yy-.72*(1-j/8)**2;
          const [,R,d,z]=section(form,y),x=R*sin(a);
          return [x,y+x*.093,z+(d+.073)*cos(a)];
        });
        strand(rib,[.038,.184,.207,.154],i%2?sea:old,18,7);
      }
      // Shoulder caps from the snapped-off sleeves, ribbon and a row
      // of conical barnacles growing on the gold binding.
      const p=[s*3.69,9.71+s*.41,-21.62];
      pebble(p,[1.286,1.37,1.62],curl,rotation(-.23,0,s*.21),16);
      strand([[s*1.06,11.31,-20.154],[s*1.73,10.84+s*.107,-20.027],[s*2.42,10.59+s*.214,-19.974],
        [s*3.22,10.69+s*.31,-20.14],[s*3.74,10.39+s*.442,-20.167],
        [s*4.081,9.62+s*.46,-20.182],[s*4.39,8.39+s*.45,-20.764]],[.04,.136,.236,.19,.064],gilt,18);
      const n=vec([s*.308,.384,.89]).normalize();
      for(let j=0;j<11;j++){
        const th=j*2.4,r=.282-.014*j;
        const a=[s*(3.75+cos(th)*j*.067),10.325+s*.4+sin(th)*j*.061,-20.33-.096*sin(th)*j*.07];
        const b=vec(a).addScaledVector(n,r*1.05);
        shaft(a,b,r,old,r*.79,8);ring(b,r*.708,r*.174,gilt,n,9);
        shaft(b,vec(b).addScaledVector(n,.019),r*.538,dark,r*.553,7);
      }
      strand([[s*1.26,12.92,-21.52],[s*1.83,11.93,-20.492],[s*1.82,11.65,-19.97],
        [s*1.57,11.17,-19.64],[s*1.69,10.52,-19.332],[s*2.18,10.312,-19.514],
        [s*2.231,10.538,-19.422],[s*2.07,10.68,-19.417]],[.19,.29,.213,.081,.009],curl,21);
    }
  }
  bust();

  // Articulated brass valves. Each section follows the centreline's
  // tangent. The inner bore stays open between rim and pressure plate.
  function bellows(s){
    const live=s>0,y=live?1.6:5.3;
    const C=path([[s*2.46,7.24,-21.04],[s*3.78,7.772,-20.22],[s*5.33,7.92,-19.55],
      [s*6.324,live?6.31:7.66,-18.68],[s*6.55,live?4.05:6.28,-17.97],
      [s*6.07,y+.633,-17.18],[s*5.36,y-.027,-16.403],[s*5,y-.176,-15.31],[s*5,y-.094,-14.15]]);
    sweep(C,[1.177,1.108,.878,.824,.855,.96],deep,50,16,1,Y);
    const fit=(t,thick,r1,r2,m)=>{
      const u=C.getTangentAt(t),p=C.getPointAt(t);
      shaft(p.clone().addScaledVector(u,-thick/2),p.clone().addScaledVector(u,thick/2),r1,m,r2,16);
    };
    for(let j=0;j<=18;j++){
      const t=mix(.066,.973,j/18),b=j%6===0;
      const r=ramp([1.152,1.259,1.066,.996,1.025,1.207],t);
      fit(t,b?.297:.136,r,b?r*.98:r*.995,b?gilt:old);
      if(j%2===0)ring(C.getPointAt(t),r-.045,.071,b?edge:sea,C.getTangentAt(t),16);
    }
    for(let j=0;j<3;j++){
      const t=.095+j*.057;
      fit(t,.353,1.174,1.225,j===1?sea:old);
    }
    fit(.095,.137,1.38,1.403,gilt);fit(.231,.17,1.28,1.28,gilt);
    const rim=[s*5,y,-13];
    local(rim,rotation(-.092,s*-.064,0),()=>{
      const band=(z0,z1,r0,r1,m,n=28)=>sheet(m,n,1,(u,t)=>{
        const r=mix(r0,r1,t);
        return [r*cos(tau*u),r*sin(tau*u),mix(z0,z1,t)];
      },true);
      band(-2.07,-.65,1.1,1.257,sea);band(-.72,-.228,1.223,1.469,old);
      for(const [z,r,w,m] of [[-1.64,1.127,.093,old],[-1.412,1.136,.072,gilt],[-.81,1.234,.108,iron],
        [-.632,1.237,.082,gilt],[-.227,1.412,.116,old],[-.052,1.429,.136,gilt],[.057,1.238,.061,live?hot:old]]){
        ring([0,0,z],r,w,m);
      }
      band(-.059,.055,1.462,1.147,gilt);
      band(.055,-.861,1.147,.886,live?old:iron);
      shaft([0,0,-.893],[0,0,-.824],.94,dark,.939,28);
      ring([0,0,-.56],.979,.088,live?hot:dark);
      ring([0,0,-.788],.712,.078,live?fire:iron);
      for(let j=0;j<12;j++){
        const a=j*tau/12,c=cos(a),s=sin(a);
        shaft([c*1.395,s*1.395,.013],[c*1.395,s*1.395,.143],.081,iron,.08,6);
        if(j%3===0)put(new T.BoxGeometry(.263,.229,.79),old,[c*1.267,s*1.267,-1.038],rotation(0,0,a));
        const p=[c*.689,s*.689,-.756],q=[.386*cos(a+.306),.386*sin(a+.306),-.72];
        shaft(p,q,.083,live?old:deep,.115,5);
      }
      if(live){
        pebble([0,0,-.74],[.541,.541,.191],hot);
        pebble([0,0,-.568],[.353,.353,.099],fire);
        ring([0,0,-.197],1.076,.047,fire);
      }else{
        shaft([0,0,-.714],[0,0,-.649],.46,iron,.37,12);
        ring([0,0,-.665],.387,.064,old);
      }
    });
  }
  bellows(-1);bellows(1);

  // The cutwater and splayed shrouds travel back into the surviving
  // gun deck. Their underside never needs a prop in the combat circle.
  function rig(){
    for(const s of [-1,1]){
      const stern=[s*2.5,5.4,-27.54],bow=[s*5.78,9.34,-22.87];
      shaft(stern,bow,.563,oak,.43,7);
      shaft([s*1.17,4.62,-25.34],[s*3.77,8.48,-21.32],.473,iron,.522,7);
      const x=s>0?7.18:-7.92,H=s>0?19.47:17.55;
      const head=[x,H,-25.42],foot=[4.18*s,8.19,-26.96];
      const mast=t=>vec(foot).lerp(vec(head),t);
      shaft(foot,head,.324,oak,.086,9);
      for(const t of [.16,.23,.58,.77,.789,.947])shaft(mast(t),mast(t+.011),.396-.212*t,t>.6?iron:old);
      const spar=[s*8.19,s>0?13.904:12.74,-24.163];
      shaft([s*3.92,8.35,-23.49],spar,.24,iron,.124);
      shaft([s*5.444,8.38,-26.4],[s*8.43,11.16,-23.107],.214,oak,.113);
      const tip=vec(spar),xo=x+s*3.131;
      const yard=[xo,10.59,-26.42],shrouds=[];
      shaft(mast(.218),yard,.175,oak,.107,7);
      for(let j=0;j<3;j++){
        const q=vec(yard).lerp(mast(.218),.274-j*.118);
        const C=path([mast(.937),[mix(x,q.x,.484),mix(H,q.y,.44)-.743,-25.95],q]);
        sweep(C,.046,iron,12,5);shrouds.push(C);
      }
      for(let j=1;j<8;j++){
        const t=.353+.078*j;
        shaft(shrouds[0].getPoint(t),shrouds[2].getPoint(t),.038,iron,.036,5);
      }
      strand([mast(.916),[x+s*.09,H*.71,-24.84],tip],.059,iron,15);
      strand([mast(.38),[s*7.19,10.11,-23.65],tip],.083,iron);
      strand([tip,[s*9.624,10.75,-24.27],yard],.052,old);
      chain([spar,[s*7.697,10.706,-23.257],[s*6.271,9.874,-22.8],[s*5.408,10.661,-22.52]],.131);
      chain([[s*8.32,11,-23.101],[s*8.74,8.645,-23.17],[s*8.54,s>0?6.97:7.65,-22.917]],.146);
      // Sawn-off bows, cut through to the ribs behind the shoulder.
      const framePoint=(u,v)=>[s*(3.055+u*4.413+.94*v),5.63+u*1.74+v*(4.08-.28*u),
        -21.373-u*u*4.11-.23*v];
      for(const v of [0,.169,.458,.808,1]){
        const points=Array.from({length:9},(_,i)=>framePoint(i/8,v));
        strand(points,v===.808?.116:.199,v===1||v===.458?old:oak,14,6);
      }
      for(let i=0;i<=8;i++){
        const u=i/8;
        shaft(framePoint(u,.013),framePoint(u,1),.171,oak,.09,6);
        if(i%2===0)shaft(framePoint(u,.196),framePoint(u,.412),.195,sea,.15,6);
      }
    }
    shaft([0,5.71,-28.17],[0,9.39,-21.116],.83,oak,1.56,8);
  }
  rig();
  return finish();
}
