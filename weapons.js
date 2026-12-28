const W=[
['Клинок',0,40,.5,0,0,0,6.6,0,1,1500,3,0],
['П-9',200,28,.16,15,.012,.012,6,0,1,300,2,2],
['Молот',700,55,.35,7,.01,.05,5.6,0,1,300,2,2.2],
['Шершень',1250,26,.075,30,.025,.012,5.9,1,1,600,1,2.1],
['Картечь',1050,22,.85,8,.07,.05,5.4,0,8,900,1,3],
['Вектор-К',2700,36,.1,30,.012,.022,5.2,1,1,300,1,2.5],
['Игла',4750,115,1.4,5,.001,.07,4.8,0,1,100,1,3.4]
];

const NADES=[
['Осколочная',300],
['Дымовая',300],
['Световая',200],
['Зажигательная',500]
];

const SKINS=[
['Карбон','#15181b','#3c4248',.3,.45],
['Неон','#e8eef0','#ff5a1f',.2,.35],
['Золото','#e8b830','#fff0a0',1,.22],
['Камуфляж','#6d7a45','#2e3a20',.1,.9],
['Градиент','#7b2ff7','#22e0c0',.7,.25]
];

const skinCache={};

function skinMat(weaponId){
 const n=weaponId!=null&&equippedByWeapon[weaponId]!=null
  ?equippedByWeapon[weaponId]:skin;
 const[,a,b,metalness,roughness]=SKINS[n]||SKINS[0];

 if(!skinCache[n]){
  const make=()=>{
   const c=document.createElement('canvas');
   c.width=c.height=1024;
   return c;
  };

  const c=make(),d=make();
  const g=c.getContext('2d'),h=d.getContext('2d');

  g.fillStyle=a;
  g.fillRect(0,0,1024,1024);
  h.fillStyle='#999';
  h.fillRect(0,0,1024,1024);
  g.fillStyle=b;

  if(n===0){
   for(let y=0;y<64;y++)
    for(let x=0;x<64;x++)
     if((x+y)%2)g.fillRect(x*16,y*16,16,16);
  }

  if(n===1){
   for(let k=0;k<14;k++){
    g.fillStyle=k%3?b:'#14181c';
    g.beginPath();
    g.moveTo(R()*1024,R()*1024);
    g.lineTo(R()*1024,R()*1024);
    g.lineTo(R()*1024,R()*1024);
    g.fill();
   }
  }

  if(n===2||n===3){
   for(let k=0;k<(n===2?700:220);k++){
    g.beginPath();
    g.ellipse(
     R()*1024,
     R()*1024,
     n===2?10:25+R()*90,
     n===2?5:15+R()*50,
     R()*3,0,7
    );
    g.fill();
   }
  }

  if(n===4){
   const l=g.createLinearGradient(0,0,1024,1024);
   l.addColorStop(0,a);
   l.addColorStop(1,b);
   g.fillStyle=l;
   g.fillRect(0,0,1024,1024);
  }

  for(let k=0;k<900;k++){
   const x=R()*1024,y=R()*1024,len=4+R()*40;
   g.fillStyle=R()<.5?'#ffffff30':'#00000040';
   g.fillRect(x,y,len,1.5);
   h.fillStyle='#ddd';
   h.fillRect(x,y,len,2);
  }

  for(let x=64;x<1024;x+=224)
   for(let y=64;y<1024;y+=448){
    g.fillStyle=h.fillStyle='#222';
    for(const t of[g,h]){
     t.beginPath();
     t.arc(x,y,11,0,7);
     t.fill();
    }
   }

  skinCache[n]=[
   new THREE.CanvasTexture(c),
   new THREE.CanvasTexture(d)
  ];
 }

 const[map,rough]=skinCache[n];

 return mat({
  map,
  roughnessMap:rough,
  bumpMap:rough,
  bumpScale:.008,
  metalness,
  roughness:Math.min(1,roughness*1.6),
  emissive:n===2?0x332200:0
 });
}

function viewModel(){
 vm.clear();
 mag=null;
}

function select(s){
 if(s===4){
  if(!me.nades.length)return;
  me.ni=me.slot===4?(me.ni+1)%me.nades.length:0;
 }else if(!me.guns[s])return;

 me.slot=s;
 me.reload=0;
 zoom=0;
 viewModel();
}

function impact(o,d,t,mark){
 const b=boxes.find(b=>Math.abs(slab(o,d,b.a,b.b)-t)<.002);
 const h=o.map((v,j)=>v+d[j]*(t-.01));

 if(b?.metal){
  particle(...h,0xffcc44,8,5,.25,.03);
  snd(1450,.06,.12,1);
 }else if(b?.wood){
  particle(...h,0xa06a35,6,3,.45,.05);
  snd(230,.08,.12,1);
 }else{
  particle(...h,0xbbb3a0,4,2,.35,.05);
  snd(360,.07,.1,1);
 }

 if(mark){
  holes.push(mesh(
   .07,.07,.07,
   new THREE.MeshBasicMaterial({color:0x181818}),
   ...h
  ));
  if(holes.length>80)scene.remove(holes.shift());
 }
}

const PAT=[
 0,
 ()=>0,
 n=>.2,
 n=>Math.sin(n*.9)*.8,
 n=>0,
 n=>n<7?-.12:Math.sin((n-7)*.4)*1.2,
 n=>0
];

function fire(p){
 const g=p.guns[p.slot],w=W[g.id];

 if(p.cd>0||p.reload>0)return;
 if(g.id&&!g.mag){
  reload(p);
  return;
 }

 p.cd=w[3];
 if(g.id)g.mag--;

 const o=eye(p);
 const moving=p.moving?(p.walk?.015:.045):0;
 const air=p.y>.05&&p.vy?.1:0;

 let sp=w[5]+moving+air+(p.spray||0)*.004;

 if(p.duck)sp*=.6;
 if(g.id===6&&p===me&&!zoom)sp+=.08;
 if(p.bot)sp+=.025;
 if(!g.id)sp=0;

 for(let i=0;i<w[9];i++){
  const yaw=p.yaw+(R()-.5)*sp*2;
  const pit=p.pitch+(R()-.5)*sp*2;

  const d=[
   -Math.sin(yaw)*Math.cos(pit),
   Math.sin(pit),
   -Math.cos(yaw)*Math.cos(pit)
  ];

  let wd=wallDist(o,d,g.id>0);
  let best=g.id?wd:2.2;
  let hit,part;
  const through=g.id&&wd>wallDist(o,d);

  if(!g.id)best=Math.min(2.2,wd);

  for(const q of actors){
   if(q===p||!q.alive||q.team===p.team)continue;

   const h=q.duck?.5:0;

   [
    [.19,1.48-h,1.85-h,4],
    [.4,.75-h/2,1.48-h,1],
    [.33,0,.75-h/2,.75]
   ].forEach(([r,lo,hi,m])=>{
    const t=slab(
     o,d,
     [q.x-r,q.y+lo,q.z-r],
     [q.x+r,q.y+hi,q.z+r]
    );

    if(t<best){
     best=t;
     hit=q;
     part=m;
    }
   });
  }

  const pt=o.map((v,j)=>v+d[j]*best);

  if(hit){
   const head=part===4;
   const wall=best>wallDist(o,d);
   let dmg=w[2]*part*(wall?.5:1);

   if(!g.id&&p.heavy){
    dmg=Math.cos(p.yaw-hit.yaw)>.5?180:65;
   }

   particle(...pt,0xaa1111,6);

   if(head&&p===me)snd(2400,.25,.3);

   damage(
    hit,dmg,p,
    {
     name:w[0],
     reward:w[10],
     wall,
     smoke:through&&!sees(p,hit)
    },
    head
   );
  }else if(wd<60&&g.id){
   impact(o,d,wd-.001,true);
  }

  if(through){
   const w2=wallDist(o,d);
   if(w2<best)impact(o,d,w2,false);
  }
 }

 if(g.id)snd(70,.14,.25,0,p);

 snd(
  g.id?[0,320,180,380,120,220,90][g.id]:700,
  g.id===6?.6:g.id?.18:.07,
  .3,1,p
 );

 if(g.id){
  p.spray=Math.min(30,(p.spray||0)+1);

  actors.forEach(q=>{
   if(
    q.bot&&q.team!==p.team&&
    Math.hypot(q.x-p.x,q.z-p.z)<25&&
    R()<.3&&!bomb
   ){
    q.heard=[p.x,p.z];
    q.path=[];
   }
  });
 }

 if(p===me){
  muzzle.intensity=g.id?3:0;
  vm.position.z=.09;

  if(g.id){
   me.pitch+=w[6]*(p.spray<9?1:.25);
   me.yaw+=w[6]*PAT[g.id](p.spray);

   const sn=Math.sin(me.yaw),cs=Math.cos(me.yaw);

   particle(
    o[0]+cs*.22-sn*.5,
    o[1]-.15,
    o[2]-sn*.22-cs*.5,
    0xd4af37,1,2.5,.7,.025
   );

   fx[fx.length-1].m.scale.z=2.5;

   flashMesh.position.set(
    .22,-.2,
    -.55-[0,.24,.27,.4,.6,.62,.75][g.id]
   );

   flashMesh.scale.set(1+R(),1+R(),2.5);
   flashMesh.rotation.z=R()*3;
  }

  if(g.id===6)zoom=0;
 }
}

function reload(p){
 const g=p.guns[p.slot];

 if(
  g&&g.id&&!p.reload&&g.res&&
  g.mag<W[g.id][4]
 ){
  p.reload=W[g.id][12];
  snd(500,.1,.2,1,p);

  setTimeout(()=>snd(900,.06,.2,1,p),W[g.id][12]*600);
  setTimeout(()=>snd(1400,.05,.2,1,p),W[g.id][12]*900);
 }
}

function throwNade(p,type){
 const d=[
  -Math.sin(p.yaw)*Math.cos(p.pitch),
  Math.sin(p.pitch)+.2,
  -Math.cos(p.yaw)*Math.cos(p.pitch)
 ];

 nades.push({
  type,p,t:1.6,
  pos:eye(p),
  v:d.map(n=>n*14),
  mesh:mesh(
   .18,.18,.18,
   mat({color:[0x335533,0x888888,0xeeeeee,0xcc4411][type]}),
   ...eye(p)
  )
 });
}

function explode(n){
 const[x,y,z]=n.pos;
 const s={
  x,z,p:n.p,
  life:n.type===1?15:7
 };

 scene.remove(n.mesh);
 snd(n.type===2?3000:70,n.type===2?.5:1,.6,n.type!==2,s);

 const at={x,z,y:Math.max(0,y-1),duck:true};

 if(n.type===0){
  particle(x,y,z,0xffaa22,40,10,.6,.15);

  actors.forEach(q=>{
   const r=Math.hypot(q.x-x,q.z-z);

   if(r<7&&sees(at,q)){
    damage(q,95*(1-r/7),n.p,{name:'Осколочная'});
   }
  });
 }

 if(n.type===2){
  actors.forEach(q=>{
   if(!q.alive||!sees(at,q))return;

   const dx=x-q.x,dz=z-q.z;
   const dot=(
    -Math.sin(q.yaw)*dx-Math.cos(q.yaw)*dz
   )/(Math.hypot(dx,dz)||1);

   if(dot>.3){
    q.blind=3;
    if(q===me)snd(4000,3,.08);
   }
  });
 }

 if(n.type===1||n.type===3){
  const g=s.mesh=new THREE.Group();

  const m=new THREE.MeshBasicMaterial({
   color:n.type===1?0xbfc5c8:0xff6611,
   transparent:true,
   opacity:n.type===1?.93:.6,
   side:THREE.DoubleSide
  });

  for(let i=0;i<40;i++){
   const b=new THREE.Mesh(
    new THREE.IcosahedronGeometry(n.type===1?1.1:.35,1),
    m
   );

   b.position.set(
    x+(R()-.5)*4,
    n.type===1?R()*2.6:.2,
    z+(R()-.5)*4
   );

   g.add(b);
  }

  scene.add(g);
  (n.type===1?smokes:fires).push(s);

  if(n.type===1){
   fires.forEach(f=>{
    if(Math.hypot(f.x-x,f.z-z)<4)f.life=0;
   });
  }
}

['melee','pistol','pistol','rifle','rifle','rifle','sniper']
 .forEach((t,i)=>W[i].type=t);

function installWeaponFixes(){
 const S_=.52;
 const held=()=>me.slot<4&&me.guns?.[me.slot]?me.guns[me.slot].id:-1;

 let swing=0,heavySwing=false,kick=0,muzzleZ=-1,root=null;
 let then=performance.now();

 const build=viewModel;

 viewModel=function(){
  build();
  swing=kick=0;
  root=new THREE.Group();

  while(vm.children.length){
   root.add(vm.children[0]);
  }

  vm.add(root);

  muzzleZ=root.children.reduce(
   (z,c)=>Math.min(z,c.position.z),0
  );

  root.scale.setScalar(S_);
  root.position.set(-.23*S_,.22*S_,.5*S_);
 };

 function knife(p){
  if(p.cd>0)return;

  const heavy=!!p.heavy;
  p.cd=heavy?1:.45;
  p.spray=0;

  if(p===me){
   swing=1;
   heavySwing=heavy;
   inspectLeft=0;
  }

  snd(heavy?420:700,heavy?.18:.1,.2,1,p);

  const o=eye(p);
  const d=[
   -Math.sin(p.yaw)*Math.cos(p.pitch),
   Math.sin(p.pitch),
   -Math.cos(p.yaw)*Math.cos(p.pitch)
  ];

  let best=Math.min(2.3,wallDist(o,d));
  let hit=null;
  const wall=best<2.3;

  for(const q of actors){
   if(q===p||!q.alive||q.team===p.team)continue;

   const t=slab(
    o,d,
    [q.x-.45,q.y,q.z-.45],
    [q.x+.45,q.y+(q.duck?1.4:1.9),q.z+.45]
   );

   if(t<best){
    best=t;
    hit=q;
   }
  }

  if(hit){
   const back=Math.cos(p.yaw-hit.yaw)>.5;
   snd(160,.14,.4,1,hit);

   damage(
    hit,
    heavy?(back?200:85):(back?180:55),
    p,
    {name:'Клинок',reward:W[0][10]},
    false
   );
  }else if(wall){
   snd(2100,.08,.18,1,p);
  }
 }

 const shoot=fire;

 fire=function(p){
  if(!p?.alive||!p.guns?.[p.slot])return;

  if(W[p.guns[p.slot].id].type==='melee'){
   return knife(p);
  }

  const before=p.cd;
  shoot(p);

  if(p===me&&p.cd!==before&&p.cd>0)kick=1;
 };

 const base=draw;

 draw=function(){
  base();

  const now=performance.now();
  const dt=Math.min(.05,(now-then)/1000);
  then=now;

  const id=held();
  const scoped=zoom>0&&id===6&&me.alive;

  vm.visible=me.alive&&!scoped;
  $('scope').style.display=scoped?'block':'none';

  kick=Math.max(0,kick-dt*7);
  swing=Math.max(0,swing-dt/(heavySwing?.6:.28));

  const m=me.moving?1:0;
  const s=Math.sin(Math.PI*(1-swing));

  const r=me.reload>0&&id>0
   ?Math.sin(Math.PI*(1-me.reload/W[id][12])):0;

  const look=inspectLeft>0
   ?Math.sin(Math.PI*(1-inspectLeft/.95)):0;

  vm.position.set(
   Math.min(.24,.2*cam.aspect)+Math.sin(bob)*.008*m+swx*.5,
   -.22+Math.abs(Math.cos(bob))*.007*m+swy*.5-r*.04,
   -.48+kick*.035
  );

  vm.rotation.set(
   kick*.07-r*.35+(id>0?look*.25:0),
   swx+(id>0?look*.65:0),
   r*.3+(id>0?-look*.35:0)
  );

  if(swing>0){
   vm.position.z-=s*(heavySwing?.16:.12);
   vm.position.x-=s*.09;

   if(heavySwing){
    vm.rotation.x+=swing>.6?.5:-s*.6;
   }else{
    vm.rotation.y+=s*.7;
    vm.rotation.z+=s*.6;
   }
  }

  flashMesh.visible=vm.visible&&id>0&&muzzle.intensity>1;

  if(flashMesh.visible){
   flashMesh.position.set(
    vm.position.x,
    vm.position.y+.02*S_,
    vm.position.z+(muzzleZ+.42)*S_
   );
  }

  if(id<=0)muzzle.intensity=0;
 };

 addEventListener('keydown',e=>{
  if(
   phase!=='menu'&&
   (
    e.code==='KeyC'||
    e.code==='KeyA'&&keys.KeyD||
    e.code==='KeyD'&&keys.KeyA
   )
  ){
   me.spray=0;
  }
 });
}

let _vmBolt=null;
let _vmBoltZ=0;
let _vmKnifeSpin=null;

function installWeaponModels(){
 const steel=mat({color:0x22282d,metalness:.88,roughness:.24});
 const darkSteel=mat({color:0x13171a,metalness:.85,roughness:.35});
 const polymer=mat({color:0x181c20,metalness:.18,roughness:.75});
 const wood=mat({color:0x8a481d,roughness:.52,map:woodTex});
 const olive=mat({color:0x4b5c34,roughness:.58});
 const lens=mat({color:0x4ec4ff,metalness:.92,roughness:.04,transparent:true,opacity:.42});
 const dot=new THREE.MeshBasicMaterial({color:0xff2424});
 const chrome=mat({color:0xedf2f7,metalness:.95,roughness:.12});

 const buildCS2=function(){
  const root=vm.children[0];
  const id=me.slot<4&&me.guns?.[me.slot]?me.guns[me.slot].id:-1;

  if(!root||id<0)return;

  root.clear();
  mag=null;
  _vmBolt=null;
  _vmKnifeSpin=null;

  const skinned=skinMat(id);

  const put=(g,m,f,u,x=0,p=root)=>{
   const o=new THREE.Mesh(g,m);
   o.position.set(.22+x,-.2+u,-.3-f);
   p.add(o);
   return o;
  };

  const prof=(coords,w,m,p=root,x=0,bv=.005)=>{
   const s=new THREE.Shape();

   for(let i=0;i<coords.length;i+=2){
    if(i)s.lineTo(coords[i],coords[i+1]);
    else s.moveTo(coords[i],coords[i+1]);
   }

   const g=new THREE.ExtrudeGeometry(s,{
    depth:w,
    bevelEnabled:true,
    bevelThickness:bv,
    bevelSize:bv,
    bevelSegments:2
   });

   g.translate(0,0,-w/2);
   g.rotateY(Math.PI/2);

   return put(g,m,0,0,x,p);
  };

  const tube=(r,a,b,u,m=steel,x=0,r2=r,p=root)=>{
   const o=put(
    new THREE.CylinderGeometry(r,r2,b-a,18),
    m,(a+b)/2,u,x,p
   );

   o.rotation.x=-Math.PI/2;
   return o;
  };

  const B=(w,h,d,f,u,m=steel,x=0,p=root)=>
   put(new THREE.BoxGeometry(w,h,d),m,f,u,x,p);

  const rail=(a,b,u)=>{
   B(.024,.007,b-a,(a+b)/2,u,darkSteel);

   for(let f=a;f<b;f+=.024){
    B(.032,.01,.012,f,u+.007,darkSteel);
   }
  };

  const hand=(f,u,x)=>{
   const glove=mat({
    color:me.team?0x1b4760:0x6e4314,
    roughness:.88
   });

   const cuff=mat({
    color:me.team?0x277aa6:0xd48322,
    metalness:.2,
    roughness:.5
   });

   const palm=mat({color:0x1b2024,roughness:.95});
   const g=new THREE.Group();

   root.add(g);

   put(new THREE.SphereGeometry(.044,16,12),glove,f,u,x,g)
    .scale.set(.95,.82,1.25);

   put(new THREE.SphereGeometry(.038,14,10),palm,f+.01,u-.006,
    x-Math.sign(x||1)*.014,g)
    .scale.set(.85,.78,1.1);

   for(let k=0;k<4;k++){
    const kz=f+.036-k*.022;
    const ky=u+.016-k*.002;
    const kx=x-Math.sign(x||1)*.022;

    put(new THREE.SphereGeometry(.012,10,8),
     darkSteel,kz,ky+.006,kx,g);

    const f1=put(
     new THREE.CylinderGeometry(.01,.011,.045,10),
     glove,kz,ky-.006,
     kx-Math.sign(x||1)*.022,g
    );

    f1.rotation.z=Math.PI/2.2*Math.sign(x||1);

    const f2=put(
     new THREE.CylinderGeometry(.009,.01,.038,10),
     glove,kz,ky-.028,
     kx-Math.sign(x||1)*.036,g
    );

    f2.rotation.z=Math.PI/6*Math.sign(x||1);
   }

   const thumb=put(
    new THREE.CylinderGeometry(.011,.013,.055,10),
    glove,f+.032,u+.024,
    x-Math.sign(x||1)*.028,g
   );

   thumb.rotation.set(.7,0,Math.sign(x||1)*.5);

   const cuffRing=put(
    new THREE.TorusGeometry(.044,.011,10,20),
    cuff,f-.055,u-.025,
    x+Math.sign(x||1)*.012,g
   );

   cuffRing.rotation.set(1.05,0,x<0?-.35:.3);

   const arm=put(
    new THREE.CylinderGeometry(.043,.065,.42,16),
    glove,f-.2,u-.14,
    x+(x<0?-.09:.085),g
   );

   arm.rotation.set(-1.05,0,x<0?-.42:.34);
  };

  const trigger=(f,u)=>{
   const t=put(
    new THREE.TorusGeometry(.03,.0055,10,18,Math.PI),
    darkSteel,f,u
   );

   t.rotation.set(Math.PI,Math.PI/2,0);

   const trig=put(
    new THREE.CylinderGeometry(.004,.003,.026,8),
    chrome,f+.004,u-.01
   );

   trig.rotation.x=.35;
  };

  const collimator=(f,u)=>{
   B(.044,.016,.065,f,u,darkSteel);

   const hood=put(
    new THREE.CylinderGeometry(.032,.034,.048,22,1,true,0,Math.PI*1.35),
    darkSteel,f,u+.036
   );

   hood.rotation.set(Math.PI/2,0,Math.PI*.825);

   put(new THREE.CircleGeometry(.03,24),lens,f,u+.036);
   put(new THREE.SphereGeometry(.0035,8,8),dot,f,u+.036);
  };

  const magazine=coords=>{
   mag=new THREE.Group();
   root.add(mag);
   prof(coords,.036,polymer,mag,0,.003);
   mag.y0=0;
  };

  if(id===0){
   const blade=skin||equippedByWeapon[0]!=null?skinned.clone():chrome;
   blade.metalness=.92;
   blade.roughness=.14;

   const g=new THREE.Group();
   g.position.set(.22,-.2,-.42);
   g.rotation.set(.38,.12,-.22);
   root.add(g);

   const spin=new THREE.Group();
   spin.position.set(0,-.01,.08);
   g.add(spin);
   _vmKnifeSpin=spin;

   const part=(coords,w,m,bv=.004)=>{
    const o=prof(coords,w,m,spin,0,bv);
    o.position.set(0,0,-.08);
    return o;
   };

   part(
    [.01,-.015,.14,-.032,.25,-.006,.31,.048,.22,.022,.01,.022],
    .006,blade,.002
   );

   part(
    [.03,.006,.21,.005,.18,.015,.03,.015],
    .01,darkSteel,.001
   );

   part(
    [-.14,-.026,-.01,-.018,.015,-.038,.025,-.032,
     .012,.042,-.01,.024,-.14,.018,-.16,-.004],
    .028,polymer,.005
   );

   const ring=put(
    new THREE.TorusGeometry(.024,.0065,12,24),
    darkSteel,-.168,-.004,0,spin
   );

   ring.position.set(0,-.004,.088);
   ring.rotation.y=Math.PI/2;

   hand(-.02,-.035,.01);
   return;
  }

  if(id===1||id===2){
   const big=id===2?1.2:1;
   const L=.27*big;

   prof(
    [.01,-.028,L-.015,-.028,L-.015,.002,.01,.002],
    .042*big,polymer,root,0,.004
   );

   prof(
    [0,-.022,.082,-.022,.048,-.165,-.035,-.16],
    .04*big,polymer,root,0,.005
   );

   for(let k=0;k<5;k++){
    B(.046*big,.005,.046*big,.012-k*.008,-.058-k*.021,darkSteel);
   }

   const slide=new THREE.Group();
   root.add(slide);
   _vmBolt=slide;
   _vmBoltZ=0;

   prof(
    [0,.002,L,.002,L,.044*big,L-.018,.06*big,.014,.06*big,0,.044*big],
    .046*big,skinned,slide,0,.005
   );

   B(.012,.022,.055,L*.52,.038*big,darkSteel,.02*big,slide);

   for(let k=0;k<5;k++){
    B(.05*big,.032,.005,.024+k*.013,.028*big,darkSteel,0,slide);
   }

   B(.007,.016,.012,L-.018,.072*big,darkSteel,0,slide);
   B(.009,.016,.015,.028,.072*big,darkSteel,-.013*big,slide);
   B(.009,.016,.015,.028,.072*big,darkSteel,.013*big,slide);

   prof(
    [-.024,.028,0,.018,0,.05,-.018,.06],
    .014,steel,root,0,.002
   );

   tube(.013*big,L-.01,L+.026,.028*big,darkSteel);
   tube(.009*big,L+.01,L+.028,.028*big,polymer);

   trigger(.105,-.028);

   magazine([-.028,-.165,.048,-.17,.048,-.185,-.028,-.18]);

   hand(.015,-.085,.012);
   hand(.038,-.115,-.032);
   return;
  }

  const rifle=id===5;
  const sniper=id===6;
  const body=sniper
   ?(equippedByWeapon[6]!=null?skinned:olive)
   :skinned;

  prof(
   [0,-.034,.34,-.034,.34,.024,.3,.038,.02,.038,0,.02],
   .056,body,root,0,.005
  );

  trigger(.1,-.044);

  prof(
   [.02,-.03,.084,-.03,.044,-.168,-.025,-.158],
   .036,rifle?wood:polymer,root,0,.005
  );

  prof(
   [0,.028,-.09,.022,-.27,0,-.28,-.11,-.23,-.12,
    -.09,-.05,0,-.034],
   .038,rifle?wood:sniper?body:polymer,root,0,.006
  );

  B(.046,.125,.018,-.284,-.055,polymer);
  hand(.02,-.09,.012);

  if(rifle){
   magazine([
    .15,-.034,.23,-.034,.265,-.13,.34,-.22,.27,-.25,.19,-.16
   ]);

   for(let f=.04;f<.31;f+=.045){
    tube(.031,f,f+.012,.028,darkSteel);
   }

   const boltGrp=new THREE.Group();
   root.add(boltGrp);
   _vmBolt=boltGrp;
   _vmBoltZ=0;

   B(.008,.018,.075,.21,.014,chrome,.032,boltGrp);
   tube(.006,.21,.225,.014,chrome,.044,boltGrp);

   prof(
    [.35,-.034,.56,-.026,.56,.008,.35,.012],
    .054,wood,root,0,.005
   );

   prof(
    [.36,.028,.53,.028,.53,.056,.36,.056],
    .034,wood,root,0,.004
   );

   tube(.012,.53,.67,.042,steel);
   tube(.014,.34,.86,0,darkSteel);
   tube(.022,.83,.91,0,darkSteel);

   B(.009,.082,.018,.77,.038,darkSteel);
   B(.038,.018,.048,.3,.048,darkSteel);
   B(.007,.016,.018,.3,.065,darkSteel,-.011);
   B(.007,.016,.018,.3,.065,darkSteel,.011);

   hand(.45,-.05,-.02);
  }else if(id===3){
   magazine([.17,-.034,.225,-.034,.225,-.25,.17,-.25]);

   prof(
    [.34,-.028,.49,-.024,.49,.024,.34,.028],
    .05,polymer,root,0,.005
   );

   rail(.04,.47,.045);

   for(let k=0;k<4;k++){
    B(.054,.011,.016,.36+k*.03,0,darkSteel);
   }

   const boltGrp=new THREE.Group();
   root.add(boltGrp);
   _vmBolt=boltGrp;
   _vmBoltZ=0;

   B(.008,.014,.05,.24,.02,steel,.029,boltGrp);

   tube(.014,.47,.54,0,steel);
   tube(.031,.52,.82,0,darkSteel);

   for(let k=0;k<4;k++){
    tube(.033,.55+k*.07,.562+k*.07,0,steel);
   }

   collimator(.17,.055);
   hand(.41,-.06,-.02);
  }else if(sniper){
   magazine([.16,-.034,.25,-.034,.25,-.125,.16,-.125]);

   prof(
    [.34,-.044,.61,-.024,.61,.01,.34,.02],
    .06,body,root,0,.006
   );

   tube(.018,.34,1.12,0,steel,0,.023);
   tube(.032,1.1,1.21,0,darkSteel);

   for(let k=0;k<3;k++){
    tube(.037,1.12+k*.028,1.132+k*.028,0,steel);
   }

   tube(.026,.02,.34,.108,darkSteel);
   tube(.044,.34,.46,.108,darkSteel,0,.028);
   tube(.034,-.055,.02,.108,darkSteel,0,.04);

   put(new THREE.CircleGeometry(.038,24),lens,-.057,.108);

   for(const f of[.07,.27]){
    tube(.032,f,f+.024,.108,steel);
    B(.02,.058,.024,f+.012,.064,steel);
   }

   tube(.013,.16,.2,.146,steel);

   const boltGrp=new THREE.Group();
   root.add(boltGrp);
   _vmBolt=boltGrp;
   _vmBoltZ=0;

   tube(.011,.15,.27,.005,chrome,.034,boltGrp);
   tube(.005,.18,.195,-.012,chrome,.052,boltGrp);

   put(
    new THREE.SphereGeometry(.013,12,10),
    darkSteel,.185,-.032,.065,boltGrp
   );

   for(const x of[-.024,.024]){
    tube(.0065,.46,.76,-.044,darkSteel,x);
   }

   hand(.45,-.07,-.02);
  }else{
   tube(.02,.34,.84,.014,steel);
   tube(.022,.34,.74,-.028,darkSteel);

   const pumpGrp=new THREE.Group();
   root.add(pumpGrp);
   _vmBolt=pumpGrp;
   _vmBoltZ=0;

   prof(
    [.41,-.06,.59,-.06,.59,-.008,.41,-.008],
    .056,wood,pumpGrp,0,.005
   );

   for(let k=0;k<6;k++){
    B(.064,.046,.007,.43+k*.028,-.034,darkSteel,0,pumpGrp);
   }

   B(.008,.02,.012,.82,.042,chrome);
   rail(.05,.32,.045);
   hand(.49,-.075,-.02);
  }
 };

 setTimeout(()=>{
  const prev=viewModel;

  viewModel=function(){
   prev();
   buildCS2();
  };

  const dPrev=draw;

  draw=function(){
   dPrev();

   const id=me.slot<4&&me.guns?.[me.slot]
    ?me.guns[me.slot].id:-1;

   if(_vmKnifeSpin&&id===0){
    _vmKnifeSpin.rotation.x=inspectLeft>0
     ?(1-inspectLeft/.95)*Math.PI/4:0;
   }

   if(_vmBolt&&id>0){
    const p=Math.min(
     1,
     Math.max(0,me.cd/(W[id][3]||1))
    );

    const k=id===4||id===6?Math.sin(Math.PI*p):p;

    _vmBolt.position.z=_vmBoltZ+k*(
     id===4?.11:id===6?.09:.055
    );

    if(id===6)_vmBolt.rotation.z=k*.65;
   }
  };

   if(me?.alive)viewModel();
  },0);
 }




