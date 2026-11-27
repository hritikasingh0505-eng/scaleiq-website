/* Three.js scene — golden energy island + abstract AI core. Exposes window.Scene */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=()=>innerWidth<980;
/* ---------- THREE: golden energy island (oil & gas · thermal · wind · solar · hydro · grid) ---------- */
const canvas = document.getElementById('bg'), glowEl = document.getElementById('glow'), hud = document.getElementById('hud');
let T = null;
if (window.THREE) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40,1,.1,100);
  const GOLD=0xD8B25A, GOLD_L=0xD8B25A, GOLD_D=0x16304B, NAVY=0x16304B, NAVY2=0x16304B, CREAM=0xFFFFFF, WATER=0x4075AD, PALE=0xD8B25A;
  const mats=[];
  const reg=(m,b)=>{m.transparent=true;m.userData.b=b;m.opacity=b;mats.push(m);return m};
  const edges=(geo,c=GOLD,op=.95,th=25)=>new THREE.LineSegments(new THREE.EdgesGeometry(geo,th),reg(new THREE.LineBasicMaterial({color:c}),op));
  const wf=(geo,c=GOLD,op=.5)=>new THREE.LineSegments(new THREE.WireframeGeometry(geo),reg(new THREE.LineBasicMaterial({color:c}),op));
  const solid=(geo,fill=CREAM,edge=GOLD,th=25,side=THREE.FrontSide)=>{const g=new THREE.Group();
    g.add(new THREE.Mesh(geo,reg(new THREE.MeshBasicMaterial({color:fill,side,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),1)));
    g.add(edges(geo,edge,.95,th));return g};
  const box=(w,h,d,fill,edge,x=0,y=0,z=0)=>{const g=solid(new THREE.BoxGeometry(w,h,d),fill,edge);g.position.set(x,y,z);return g};
  const cyl=(r1,r2,h,fill,edge,x=0,y=0,z=0,seg=24)=>{const g=solid(new THREE.CylinderGeometry(r1,r2,h,seg),fill,edge,40);g.position.set(x,y,z);return g};
  const polar=(deg,R)=>{const a=deg*Math.PI/180;return [Math.sin(a)*R,Math.cos(a)*R]};
  const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();

  const root=new THREE.Group(); scene.add(root);
  const world=new THREE.Group(); root.add(world);
  const GY=.15, anim=[]; // per-frame updaters

  /* island */
  world.add(solid(new THREE.CylinderGeometry(3.9,3.9,.3,80),CREAM,GOLD,10));
  const under=solid(new THREE.CylinderGeometry(3.9,1.1,1.7,80),NAVY,GOLD_L,10); under.position.y=-1; world.add(under);
  const pgrid=new THREE.PolarGridHelper(3.85,12,8,80,GOLD,GOLD); pgrid.position.y=GY+.004; reg(pgrid.material,.3); pgrid.visible = false; world.add(pgrid);   // V2: no grid lines anywhere

  /* ===== OIL & GAS (0°) ===== */
  const oil=new THREE.Group(); {const [x,z]=polar(0,2.1); oil.position.set(x,GY,z); world.add(oil);}
  const pj=new THREE.Group(); pj.position.set(.2,0,.35); oil.add(pj);
  pj.add(box(1.5,.1,.5,NAVY2,GOLD_L,0,.05,0));
  [-1,1].forEach(z=>[-1,1].forEach(s=>{const l=box(.06,1.3,.06,CREAM,GOLD,s*.16,.7,z*.15);l.rotation.z=-s*.24;pj.add(l)}));
  const beam=new THREE.Group(); beam.position.set(0,1.32,0); pj.add(beam);
  beam.add(box(1.9,.1,.2,NAVY,GOLD_L));
  const head=solid(new THREE.CylinderGeometry(.36,.36,.18,22,1,false,0,Math.PI),NAVY,GOLD_L,15,THREE.DoubleSide); head.rotation.set(Math.PI/2,0,Math.PI/2); head.position.set(-.95,-.02,0); beam.add(head);
  beam.add(box(.34,.42,.2,PALE,GOLD_D,.82,-.24,0));
  const crank=solid(new THREE.CylinderGeometry(.26,.26,.06,24),CREAM,GOLD_D,40); crank.rotation.x=Math.PI/2; crank.position.set(.62,.42,.27); pj.add(crank);
  pj.add(cyl(.04,.04,1.0,NAVY,GOLD,-.92,.5,0,10));
  anim.push((t)=>{beam.rotation.z=Math.sin(t*1.5)*.13;crank.rotation.y=t*1.5});
  const derrick=wf(new THREE.CylinderGeometry(.06,.5,3.1,4,8,true),GOLD_D,.95); derrick.rotation.y=Math.PI/4; derrick.position.set(-1.25,1.55,-.5); oil.add(derrick);
  oil.add(box(.2,.16,.2,NAVY,GOLD_L,-1.25,3.15,-.5));
  oil.add(cyl(.035,.05,1.9,NAVY,GOLD,1.3,.95,-.6,10));
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.13,.5,10),reg(new THREE.MeshBasicMaterial({color:0xD8B25A}),.95)); flame.position.set(1.3,2.15,-.6); oil.add(flame);
  anim.push((t)=>{const f=1+Math.sin(t*17)*.18+Math.sin(t*9.3)*.12;flame.scale.set(1/Math.sqrt(f),f,1/Math.sqrt(f))});
  oil.add(cyl(.38,.38,.5,CREAM,GOLD,1.05,.25,.7)); oil.add(cyl(.3,.3,.3,CREAM,GOLD,-.15,.15,-1.0)); oil.add(cyl(.3,.3,.3,CREAM,GOLD,.45,.15,-1.0));
  const oilAnchor=new THREE.Vector3(oil.position.x,2.9,oil.position.z);

  /* ===== THERMAL & POWER (72°) ===== */
  const th=new THREE.Group(); {const [x,z]=polar(72,2.5); th.position.set(x,GY,z); world.add(th);}
  const lp=[];for(let i=0;i<=12;i++){const y=i/12*2.3,k=(y-1.35)/1.35;lp.push(new THREE.Vector2(.58+.4*k*k,y))}
  const lg=new THREE.LatheGeometry(lp,30);
  const mkTower=(s,x,z)=>{const g=new THREE.Group();g.add(solid(lg,CREAM,GOLD,40,THREE.DoubleSide));g.add(wf(lg,GOLD,.28));g.scale.setScalar(s);g.position.set(x,0,z);th.add(g)};
  mkTower(1,0,0); mkTower(.72,1.45,.5);
  [0,1,2,3].forEach(i=>th.add(cyl(.1+.012*(3-i),.11+.012*(3-i),.65,i%2?CREAM:NAVY,GOLD,-1.2,.33+i*.65,-.3,16)));
  th.add(box(1.3,.55,.7,CREAM,GOLD,-.2,.28,1.05)); th.add(box(.85,.26,.5,NAVY2,GOLD_L,-.2,.68,1.05)); th.add(box(.3,.9,.3,CREAM,GOLD,-.85,.45,.9));
  const thAnchor=new THREE.Vector3(th.position.x,3.1,th.position.z);

  /* ===== WIND (144°) ===== */
  const wind=new THREE.Group(); {const [x,z]=polar(144,2.5); wind.position.set(x,GY,z); world.add(wind);}
  const blades=[];
  const turbine=(s,ox,oz)=>{const g=new THREE.Group();g.add(cyl(.035,.075,2.4,CREAM,GOLD,0,1.2,0,12));g.add(box(.34,.15,.17,NAVY,GOLD_L,0,2.42,0));
    const hub=new THREE.Group();hub.position.set(0,2.42,.2);g.add(hub);
    const bg=new THREE.Group();hub.add(bg);bg.add(solid(new THREE.SphereGeometry(.08,12,10),NAVY,GOLD_L,60));
    for(let k=0;k<3;k++){const p=new THREE.Group();p.rotation.z=k*Math.PI*2/3;p.add(box(.075,1.05,.014,CREAM,GOLD,0,.56,0));bg.add(p)}
    blades.push({bg,sp:1.1+Math.random()*.5});
    g.scale.setScalar(s);g.position.set(ox,0,oz);g.rotation.y=Math.PI*.7;wind.add(g)};
  turbine(1,-1.3,.0); turbine(.82,0,.5); turbine(.66,1.25,-.1);
  const windAnchor=new THREE.Vector3(wind.position.x,3.3,wind.position.z);
  anim.push((t,dt)=>blades.forEach(b=>b.bg.rotation.z-=dt*b.sp));

  /* ===== SOLAR (216°) ===== */
  const solar=new THREE.Group(); {const [x,z]=polar(216,2.5); solar.position.set(x,GY,z); world.add(solar);}
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const g=new THREE.Group();g.position.set((c-1)*.95,0,(r-1)*.78);
    g.add(box(.05,.34,.05,NAVY,GOLD,0,.17,0));
    const p=box(.78,.035,.52,NAVY2,GOLD_L,0,.4,0);p.rotation.x=-.55;g.add(p);
        [.26,0,-.26].forEach(zz=>{const l=new THREE.Mesh(new THREE.PlaneGeometry(.78,.006),reg(new THREE.MeshBasicMaterial({color:GOLD_L}),.7));l.rotation.x=-Math.PI/2;l.position.set(0,.025,zz);p.add(l)});
    solar.add(g)}
  const solarAnchor=new THREE.Vector3(solar.position.x,1.9,solar.position.z);

  /* sun (fixed in root, above the island) */
  const sun=new THREE.Group(); sun.position.set(-.6,5.6,-1.2); sun.visible=false;
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(.5,32,24),reg(new THREE.MeshBasicMaterial({color:0xD8B25A}),1)));
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(216,178,90,.9)');g.addColorStop(.4,'rgba(216,178,90,.28)');g.addColorStop(1,'rgba(216,178,90,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const spr=new THREE.Sprite(reg(new THREE.SpriteMaterial({map:glowTex,depthWrite:false}),.8)); spr.scale.set(4.2,4.2,1); sun.add(spr);
  const rp=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r0=.7,r1=i%2?1.0:1.25;rp.push(Math.cos(a)*r0,Math.sin(a)*r0,0,Math.cos(a)*r1,Math.sin(a)*r1,0)}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));
  const rays=new THREE.LineSegments(rg,reg(new THREE.LineBasicMaterial({color:GOLD}),.9)); sun.add(rays);
  anim.push((t)=>{rays.rotation.z=t*.12;sun.scale.setScalar(1+Math.sin(t*1.2)*.03)});

  /* ===== HYDRO (288°) ===== */
  const hy=new THREE.Group(); {const [x,z]=polar(288,2.5); hy.position.set(x,GY,z); hy.rotation.y=288*Math.PI/180; world.add(hy);}
  hy.add(box(2.3,1.05,.34,NAVY2,GOLD_L,0,.52,0));
  hy.add(box(2.4,.08,.46,CREAM,GOLD,0,1.07,0));
  [-.7,0,.7].forEach(x=>hy.add(box(.3,.5,.37,NAVY,GOLD_L,x,.8,0)));
  hy.add(box(.8,.4,.6,CREAM,GOLD,1.45,.2,.55)); hy.add(box(.3,.95,.3,NAVY,GOLD_L,1.45,.5,-.5));
  const mkWater=(w,d,sx,sz,y,z,op)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d,sx,sz),reg(new THREE.MeshBasicMaterial({color:WATER,wireframe:true}),op));
    m.rotation.x=-Math.PI/2;m.position.set(0,y,z);hy.add(m);
    const p=m.geometry.attributes.position;const o=Float32Array.from(p.array);
    anim.push((t)=>{for(let i=0;i<p.count;i++){const x=o[i*3],yy=o[i*3+1];p.array[i*3+2]=Math.sin(x*2.6+t*1.6)*.05+Math.cos(yy*3.2+t*1.2)*.04}p.needsUpdate=true});return m};
  mkWater(2.3,1.7,20,10,.98,-1.0,.8); mkWater(2.8,1.3,24,9,.04,1.0,.75);
  [-.7,0,.7].forEach(x=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(.2,.9),reg(new THREE.MeshBasicMaterial({color:WATER,side:THREE.DoubleSide}),.35));f.position.set(x,.5,.2);hy.add(f)});
  const hyAnchor=new THREE.Vector3(hy.position.x,2.2,hy.position.z);

  /* ===== GRID: pylons + lines + pulses ===== */
  const curves=[];
  const pyl=[36,108,180,252,324].map(d=>{const [x,z]=polar(d,3.25),a=d*Math.PI/180;
    const g=new THREE.Group();g.position.set(x,GY,z);g.rotation.y=a;
    const body=wf(new THREE.CylinderGeometry(.04,.28,1.9,4,5,true),GOLD_D,.9);body.rotation.y=Math.PI/4;body.position.y=.95;g.add(body);
    [[1.7,.9],[1.32,.7]].forEach(([y,w])=>{const arm=edges(new THREE.BoxGeometry(w,.035,.035),GOLD_D,1,10);arm.position.y=y;g.add(arm)});
    world.add(g);
    const tan=new THREE.Vector3(Math.cos(a),0,-Math.sin(a));
    return {pos:new THREE.Vector3(x,GY+1.7,z),tan}});
  const lineMat=reg(new THREE.LineBasicMaterial({color:GOLD_D}),.85);
  pyl.forEach((p,i)=>{const q=pyl[(i+1)%pyl.length];
    [-.45,.45].forEach((o,k)=>{const a=p.pos.clone().addScaledVector(p.tan,o),b=q.pos.clone().addScaledVector(q.tan,o),m=a.clone().add(b).multiplyScalar(.5);m.y-=.4;
      const c=new THREE.QuadraticBezierCurve3(a,m,b);
      world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(32)),lineMat));
      if(k===0)curves.push({c,n:2,sp:.16,ph:Math.random()})})});

  /* digital hub */
  const hub=new THREE.Group(); hub.position.set(0,0,0); world.add(hub);
  hub.add(box(1.0,.3,.6,NAVY2,GOLD_L,0,GY+.15,0)); hub.add(box(.5,.5,.4,CREAM,GOLD,0,GY+.55,0));
  const crystal=solid(new THREE.OctahedronGeometry(.52),0xD8B25A,GOLD_D,10); crystal.position.y=2.6; hub.add(crystal);
  const orb=[0,1].map(i=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(.95+i*.3,.011,6,90),reg(new THREE.MeshBasicMaterial({color:GOLD}),.85)));
    const s=new THREE.Mesh(new THREE.SphereGeometry(.06,12,12),reg(new THREE.MeshBasicMaterial({color:GOLD_D}),1));s.position.x=.95+i*.3;g.add(s);g.rotation.x=1.1+i*.5;g.rotation.y=i*1.2;g.position.y=2.6;hub.add(g);return g});
  anim.push((t)=>{crystal.rotation.y=t*.7;crystal.position.y=2.6+Math.sin(t*1.3)*.08;orb.forEach((g,i)=>{g.children[1].position.set(Math.cos(t*(1+i*.4))*(.95+i*.3),0,Math.sin(t*(1+i*.4))*(.95+i*.3))})});
  hub.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,GY+.8,0),new THREE.Vector3(0,2.2,0)]),reg(new THREE.LineBasicMaterial({color:GOLD}),.7)));
  // data arcs hub -> assets
  const hubTop=new THREE.Vector3(0,2.6,0);
  [oilAnchor,thAnchor,windAnchor,solarAnchor,hyAnchor].forEach(a=>{const m=hubTop.clone().add(a).multiplyScalar(.5);m.y+=1.1;
    const c=new THREE.QuadraticBezierCurve3(hubTop,m,a);
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(40)),reg(new THREE.LineDashedMaterial({color:GOLD,dashSize:.1,gapSize:.08}),.75));l.computeLineDistances();world.add(l);
    curves.push({c,n:2,sp:.22,ph:Math.random()});
    const nd=new THREE.Mesh(new THREE.SphereGeometry(.07,12,12),reg(new THREE.MeshBasicMaterial({color:GOLD}),1));nd.position.copy(a);world.add(nd)});
  // pulses
  const PN=curves.reduce((s,c)=>s+c.n,0),pPos=new Float32Array(PN*3),pGeo=new THREE.BufferGeometry();
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  const pulses=new THREE.Points(pGeo,reg(new THREE.PointsMaterial({size:.26,map:dotTex,color:0xD8B25A,depthWrite:false,alphaTest:.02}),1));pulses.frustumCulled=false;world.add(pulses);
  anim.push((t)=>{let k=0;curves.forEach(cv=>{for(let i=0;i<cv.n;i++){const p=cv.c.getPoint(((t*cv.sp)+i/cv.n+cv.ph)%1);pPos[k*3]=p.x;pPos[k*3+1]=p.y;pPos[k*3+2]=p.z;k++}});pGeo.attributes.position.needsUpdate=true});

  /* emitters: steam (thermal), embers (flare) */
  const tmp=new THREE.Color();
  function emitter(parent,bases,{n,rise,spread,size,c0,c1,speed,op}){
    const pos=new Float32Array(n*3),col=new Float32Array(n*3),sd=[];for(let i=0;i<n;i++)sd.push({b:bases[i%bases.length],ph:Math.random(),dx:(Math.random()-.5)*spread,dz:(Math.random()-.5)*spread});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const p=new THREE.Points(g,reg(new THREE.PointsMaterial({size,map:dotTex,vertexColors:true,depthWrite:false,sizeAttenuation:true}),op));p.frustumCulled=false;parent.add(p);
    const a=new THREE.Color(c0),b=new THREE.Color(c1);
    anim.push((t)=>{for(let i=0;i<n;i++){const s=sd[i],u=(t*speed+s.ph)%1;
      pos[i*3]=s.b.x+s.dx*(.3+u*1.6)+Math.sin(t*.8+s.ph*9)*.1*u;pos[i*3+1]=s.b.y+u*rise;pos[i*3+2]=s.b.z+s.dz*(.3+u*1.6);
      tmp.copy(a).lerp(b,u);col[i*3]=tmp.r;col[i*3+1]=tmp.g;col[i*3+2]=tmp.b}
      g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true})}
  emitter(th,[new THREE.Vector3(0,2.2,0),new THREE.Vector3(1.45,1.6,.5)],{n:70,rise:1.9,spread:.5,size:.55,c0:0x46586E,c1:0xFFFFFF,speed:.12,op:.9});
  emitter(th,[new THREE.Vector3(-1.2,2.7,-.3)],{n:24,rise:1.5,spread:.3,size:.35,c0:0x46586E,c1:0xFFFFFF,speed:.1,op:.8});
  emitter(oil,[new THREE.Vector3(1.3,2.35,-.6)],{n:26,rise:1.3,spread:.25,size:.16,c0:0xD8B25A,c1:0xFFFFFF,speed:.35,op:1});
  // far field dust
  const N=900,fp=new Float32Array(N*3);for(let i=0;i<N;i++){const r=6+Math.random()*10,a=Math.random()*6.283;fp[i*3]=Math.cos(a)*r;fp[i*3+1]=(Math.random()-.3)*9;fp[i*3+2]=Math.sin(a)*r-3}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
  const field=new THREE.Points(fg,new THREE.PointsMaterial({color:GOLD,size:.04,transparent:true,opacity:.55,depthWrite:false})); scene.add(field);

  /* HUD labels (desktop) */
  const hudDefs=[['OIL & GAS',oilAnchor],['THERMAL & POWER',thAnchor],['WIND',windAnchor],['SOLAR',solarAnchor],['HYDRO',hyAnchor]];
  const hudEls=hudDefs.map(([t,a])=>{const d=document.createElement('div');d.className='hud-l';d.innerHTML=`<i></i><b></b><span>${t}</span>`;hud.appendChild(d);return {d,a}});

  /* ===== ABSTRACT CORE (AI Enablement background) ===== */
  const coreMats=[];
  const regC=(m,b)=>{m.transparent=true;m.userData.b=b;m.opacity=b;coreMats.push(m);return m};
  const coreRoot=new THREE.Group(); scene.add(coreRoot);
  const icoG=new THREE.IcosahedronGeometry(1.9,2);
  const cWire=new THREE.LineSegments(new THREE.WireframeGeometry(icoG),regC(new THREE.LineBasicMaterial({color:GOLD}),.55)); coreRoot.add(cWire);
  const cVerts=new THREE.Points(icoG,regC(new THREE.PointsMaterial({color:GOLD_D,size:.05}),.95)); coreRoot.add(cVerts);
  const cCrystal=new THREE.Mesh(new THREE.OctahedronGeometry(.85,0),regC(new THREE.MeshBasicMaterial({color:0xD8B25A}),.4)); coreRoot.add(cCrystal);
  const cEdge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.15,0)),regC(new THREE.LineBasicMaterial({color:GOLD_D}),.8)); coreRoot.add(cEdge);
  const cRings=[[2.7,.7,.3],[3.2,-.5,1.1],[3.7,1.2,-.4]].map(([r,rx,rz],i)=>{const g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r,.008+.004*i,8,180),regC(new THREE.MeshBasicMaterial({color:i==1?GOLD_D:GOLD}),.7)));
    const sp=new THREE.Mesh(new THREE.SphereGeometry(.09+.03*i,16,16),regC(new THREE.MeshBasicMaterial({color:GOLD_L}),1));g.add(sp);
    g.rotation.x=rx;g.rotation.z=rz;g.userData={sp,r,s:.5+i*.25,ph:i*2};coreRoot.add(g);return g});
  coreRoot.add(new THREE.AmbientLight(0xffffff,.0));
  const cLight=new THREE.DirectionalLight(0xffffff,1.1); cLight.position.set(4,5,6); scene.add(cLight);
  scene.add(new THREE.AmbientLight(0xffffff,.0));
  anim.push((t)=>{
    cWire.rotation.y=cVerts.rotation.y=t*.18; cWire.rotation.x=cVerts.rotation.x=Math.sin(t*.3)*.2;
    cCrystal.rotation.y=-t*.6;cCrystal.rotation.x=t*.35;cEdge.rotation.y=t*.4;cEdge.rotation.z=t*.25;
    cRings.forEach((g,i)=>{const u=g.userData;g.rotation.y=t*.12*(i+1)*(i%2?-1:1);const a=t*u.s+u.ph;u.sp.position.set(Math.cos(a)*u.r,Math.sin(a)*u.r,0)})});

  /* state */
  const S={x:3.9,y:-.3,s:.62,ry:-.3,op:1,hud:1,glow:1,focusOn:false,focus:0,cop:0,cs:1,cx:0,cy:0};
  const PD={
    hero:{x:3.9,y:-.3,s:.62,ry:-.3,op:1,hud:1,glow:1},
    phero:{x:4.3,y:-.15,s:.54,op:1,hud:0,glow:.85},
    page:{x:5.3,y:2.4,s:.3,op:0,hud:0,glow:0},
    what:{x:4.9,y:2.1,s:.36,ry:.6,op:0,hud:0,glow:0},
    spectrum:{x:-3.8,y:-.3,s:.74,ry:0,op:1,hud:1,glow:.8},
    none:{op:0,hud:0,glow:0},
    core:{x:0,y:-1.1,s:.4,op:0,hud:0,glow:0}
  };
  const PM={
    hero:{x:0,y:1.55,s:.44,ry:-.3,op:1,hud:0,glow:.7},
    phero:{x:0,y:1.7,s:.4,op:1,hud:0,glow:.5},
    page:{x:0,y:2.6,s:.26,op:0,hud:0,glow:0},
    what:{x:0,y:2.5,s:.28,op:0,hud:0,glow:0},
    spectrum:{x:0,y:2.1,s:.44,op:.7,hud:0,glow:.3},
    none:{op:0,hud:0,glow:0},
    core:{x:0,y:0,s:.3,op:0,hud:0,glow:0}
  };
  const presets=()=> isMobile()?PM:PD;
  T={S,go(name,keepFocus){const p=presets()[name];if(!p)return;if(name!=='spectrum'&&!keepFocus)S.focusOn=false;
    gsap.to(S,{...p,duration:reduce?0:1.8,ease:'expo.out',overwrite:'auto'})},
    set(name){Object.assign(S,presets()[name]||{})},
    focus(deg){if(deg==null){S.focusOn=false;return}S.focusOn=true;S.focus=-deg*Math.PI/180}};
  Object.assign(S,presets().hero);

  const size=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  size(); addEventListener('resize',size);
  const ptr={x:0,y:0},cp={x:0,y:0};
  addEventListener('pointermove',e=>{ptr.x=(e.clientX/innerWidth-.5)*2;ptr.y=(e.clientY/innerHeight-.5)*2},{passive:true});
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const clock=new THREE.Clock(); let rotY=0,idle=0,lastY=scrollY,sv=0;
  const v=new THREE.Vector3();
  (function loop(){
    requestAnimationFrame(loop);
    const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
    const dy=scrollY-lastY;lastY=scrollY;sv+=(Math.max(-60,Math.min(60,dy))-sv)*.1;
    cp.x+=(ptr.x-cp.x)*.05;cp.y+=(ptr.y-cp.y)*.05;
    camera.position.set(cp.x*.9,6.4-cp.y*.5,11.5);camera.lookAt(0,.2,0);
    root.position.set(S.x,S.y,0);root.scale.setScalar(S.s);
    if(!S.focusOn&&!reduce)idle+=dt*.07;
    rotY+=wrap((S.focusOn?S.focus:S.ry+idle)-rotY)*Math.min(1,dt*(S.focusOn?3.5:2));
    world.rotation.y=rotY; world.rotation.x=sv*.002;
    anim.forEach(f=>f(t,dt));
    root.visible=S.op>.02;
    if(root.visible)mats.forEach(m=>m.opacity=m.userData.b*S.op);
    {const aip=document.getElementById('aipin');const cl=v=>Math.max(0,Math.min(1,v));
      if(aip){const r=aip.getBoundingClientRect(),nx=aip.nextElementSibling,nt=nx?nx.getBoundingClientRect().top:r.bottom;
        const fin=cl((innerHeight-r.top)/(innerHeight*.5)),fout=cl((nt-innerHeight*.15)/(innerHeight*.85));
        S.cop=(isMobile()?.2:.3)*fin*fout;S.cs=isMobile()?1.5:1.9;S.cx=0;S.cy=isMobile()?0:-.2}else S.cop=0}
    coreRoot.visible=S.cop>.02;
    if(coreRoot.visible){coreMats.forEach(m=>m.opacity=m.userData.b*S.cop);coreRoot.scale.setScalar(S.cs);coreRoot.position.set(S.cx+cp.x*.3,S.cy-cp.y*.2,0)}
    field.rotation.y=t*.02;field.position.y=scrollY*.0006;
    renderer.render(scene,camera);
    // glow + HUD
    root.updateMatrixWorld();
    v.set(0,.8,0).applyMatrix4(world.matrixWorld).project(camera);
    glowEl.style.opacity=S.glow*S.op;
    glowEl.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`;
    const cz=new THREE.Vector3(0,0,0).applyMatrix4(world.matrixWorld).z;
    hudEls.forEach(h=>{v.copy(h.a).applyMatrix4(world.matrixWorld);const front=v.z-cz;v.project(camera);
      const o=S.hud*S.op*Math.max(0,Math.min(1,(front+.3)/1.4));
      const px=(v.x*.5+.5)*innerWidth,fl=px>innerWidth-230;h.d.style.opacity=o;h.d.classList.toggle('flip',fl);h.d.style.transform=`translate(${px}px,${(-v.y*.5+.5)*innerHeight}px)${fl?' translateX(-100%)':''}`});
  })();
}


window.Scene=T;
})();

