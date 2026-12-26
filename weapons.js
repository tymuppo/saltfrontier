const W=[['Клинок',0,40,.5,0,0,0,6.6,0,1,1500,3,0],['П-9',200,28,.16,15,.012,.012,6,0,1,300,2,2],['Молот',700,55,.35,7,.01,.05,5.6,0,1,300,2,2.2],['Шершень',1250,26,.075,30,.025,.012,5.9,1,1,600,1,2.1],['Картечь',1050,22,.85,8,.07,.05,5.4,0,8,900,1,3],['Вектор-К',2700,36,.1,30,.012,.022,5.2,1,1,300,1,2.5],['Игла',4750,115,1.4,5,.001,.07,4.8,0,1,100,1,3.4]];
const NADES=[['Осколочная',300],['Дымовая',300],['Световая',200],['Зажигательная',500]];
const SKINS=[['Карбон','#15181b','#3c4248',.3,.45],['Неон','#e8eef0','#ff5a1f',.2,.35],['Золото','#e8b830','#fff0a0',1,.22],['Камуфляж','#6d7a45','#2e3a20',.1,.9],['Градиент','#7b2ff7','#22e0c0',.7,.25]];
const skinCache={};
function skinMat(weaponId){const n=weaponId!=null&&equippedByWeapon[weaponId]!=null?equippedByWeapon[weaponId]:skin;const[,a,b,metalness,roughness]=SKINS[n]||SKINS[0];
if(!skinCache[n]){const make=()=>{const c=document.createElement('canvas');c.width=c.height=1024;return c},c=make(),d=make(),g=c.getContext('2d'),h=d.getContext('2d');g.fillStyle=a;g.fillRect(0,0,1024,1024);h.fillStyle='#999';h.fillRect(0,0,1024,1024);g.fillStyle=b;
if(n==0)for(let y=0;y<64;y++)for(let x=0;x<64;x++)(x+y)%2&&g.fillRect(x*16,y*16,16,16);
if(n==1){for(let k=0;k<14;k++){g.fillStyle=k%3?b:'#14181c';g.beginPath();g.moveTo(R()*1024,R()*1024);g.lineTo(R()*1024,R()*1024);g.lineTo(R()*1024,R()*1024);g.fill()}}
if(n==2||n==3)for(let k=0;k<(n==2?700:220);k++){g.beginPath();g.ellipse(R()*1024,R()*1024,n==2?10:25+R()*90,n==2?5:15+R()*50,R()*3,0,7);g.fill()}
if(n==4){const l=g.createLinearGradient(0,0,1024,1024);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,1024,1024)}
for(let k=0;k<900;k++){const x=R()*1024,y=R()*1024,len=4+R()*40;g.fillStyle=R()<.5?'#ffffff30':'#00000040';g.fillRect(x,y,len,1.5);h.fillStyle='#ddd';h.fillRect(x,y,len,2)}
for(let x=64;x<1024;x+=224)for(let y=64;y<1024;y+=448){g.fillStyle=h.fillStyle='#222';for(const t of[g,h]){t.beginPath();t.arc(x,y,11,0,7);t.fill()}}
skinCache[n]=[new THREE.CanvasTexture(c),new THREE.CanvasTexture(d)]}
const[map,rough]=skinCache[n];return mat({map,roughnessMap:rough,bumpMap:rough,bumpScale:.008,metalness,roughness:Math.min(1,roughness*1.6),emissive:n==2?0x332200:0})}

function viewModel(){vm.clear();mag=null;const id=me.slot<4&&me.guns[me.slot]?me.guns[me.slot].id:-1,m=skinMat(id),glove=mat({color:0x20292c,roughness:.9}),sleeve=mat({color:me.team?0x174e68:0x70451f,roughness:1}),accent=mat({color:me.team?0x258dc0:0xe28a24,metalness:.25,roughness:.42}),gunmetal=mat({color:0x20272b,metalness:.82,roughness:.3}),rubber=mat({color:0x101619,roughness:.95});
const arm=(x,y,z,side)=>{const a=new THREE.Group();a.position.set(x,y,z);vm.add(a);cyl(.075,.42,sleeve,0,-.12,.08,a,.09).rotation.x=1.15;ball(.09,glove,0,-.3,-.04,a);mesh(.17,.055,.19,accent,0,-.23,-.08,a);for(let j=0;j<3;j++)mesh(.13,.018,.035,glove,0,-.29+j*.035,-.13,a);return a};
arm(.28,-.31,-.34,1);arm(-.02,-.34,-.48,-1);
if(id==0){mesh(.04,.07,.35,m,.22,-.24,-.6,vm);mesh(.06,.08,.15,gunmetal,.22,-.28,-.42,vm);return}
if(id<0){ball(.08,m,.22,-.23,-.42,vm);return}
const L=[0,.28,.32,.43,.62,.68,.82][id],baseZ=-.37-L/2;
// receiver and handguard
mesh(.09,.12,L,m,.22,-.22,baseZ,vm);mesh(.075,.035,L*.94,gunmetal,.22,-.15,baseZ,vm);mesh(.07,.035,L*.8,rubber,.22,-.29,baseZ,vm);
// top picatinny rail with repeated slots
mesh(.075,.025,L*.9,gunmetal,.22,-.135,baseZ,vm);for(let j=0;j<Math.floor(L*34);j++)mesh(.082,.012,.018,trimM,.22,-.115,baseZ-L*.42+j*.027,vm);
// barrel, muzzle and optional suppressor
cyl(.026,.34,gunmetal,.22,-.21,-.62-L,vm).rotation.x=1.57;cyl(.04,.1,rubber,.22,-.21,-.82-L,vm).rotation.x=1.57;
if(id==3||id==5||id==6){cyl(.045,.28,gunmetal,.22,-.21,-.9-L,vm).rotation.x=1.57;for(let z=0;z<4;z++)mesh(.084,.012,.018,trimM,.22,-.21,-.82-L-z*.055,vm)}
// magazine, grip and trigger guard
mag=mesh(.055,id>2?.22:.13,.09,gunmetal,.22,id>2?-.34:-.35,baseZ+.08,vm);mag.y0=mag.position.y;mesh(.07,.17,.1,rubber,.22,-.31,-.32,vm);mesh(.085,.025,.12,trimM,.22,-.39,-.42,vm);
// reflex sight with glass and glowing reticle
if(id>=3){mesh(.11,.035,.11,gunmetal,.22,-.105,baseZ+.05,vm);mesh(.025,.13,.035,gunmetal,.22,-.04,baseZ+.05,vm);const lens=new THREE.Mesh(new THREE.BoxGeometry(.105,.095,.018),new THREE.MeshPhysicalMaterial({color:0x6eabb4,transparent:true,opacity:.35,roughness:.08,metalness:.2}));lens.position.set(.22,.025,baseZ+.05);vm.add(lens);ball(.012,mat({color:0xff3333,emissive:0xff1111}),.22,.03,baseZ-.005,vm)}
// team colored glove plate and detailed knuckles
mesh(.18,.08,.2,glove,.29,-.32,-.43,vm);mesh(.12,.035,.08,accent,.29,-.27,-.51,vm);for(let j=0;j<4;j++)ball(.025,trimM,.23+j*.035,-.31,-.57,vm);
if(id==4){for(let j=0;j<5;j++)mesh(.11,.012,.018,gunmetal,.22,-.1,baseZ-.25+j*.05,vm)}
if(id==6){cyl(.055,.28,gunmetal,.22,-.08,-.72,vm).rotation.x=1.57;ball(.04,mat({color:0x78d9ff,emissive:0x164a66}),.22,-.08,-.56,vm)}
}
function select(s){if(s==4){if(!me.nades.length)return;me.ni=me.slot==4?(me.ni+1)%me.nades.length:0}else if(!me.guns[s])return;me.slot=s;me.reload=0;zoom=0;viewModel()}
function impact(o,d,t,mark){const b=boxes.find(b=>Math.abs(slab(o,d,b.a,b.b)-t)<.002),h=o.map((v,j)=>v+d[j]*(t-.01));
if(b?.metal){particle(...h,0xffcc44,8,5,.25,.03);snd(1450,.06,.12,1)}else if(b?.wood){particle(...h,0xa06a35,6,3,.45,.05);snd(230,.08,.12,1)}else{particle(...h,0xbbb3a0,4,2,.35,.05);snd(360,.07,.1,1)}
if(mark){holes.push(mesh(.07,.07,.07,new THREE.MeshBasicMaterial({color:0x181818}),...h));if(holes.length>80)scene.remove(holes.shift())}}
const PAT=[0,()=>0,n=>.2,n=>Math.sin(n*.9)*.8,n=>0,n=>n<7?-.12:Math.sin((n-7)*.4)*1.2,n=>0];
function fire(p){const g=p.guns[p.slot],w=W[g.id];if(p.cd>0||p.reload>0)return;
if(g.id&&!g.mag){reload(p);return}p.cd=w[3];if(g.id)g.mag--;
const o=eye(p),moving=p.moving?(p.walk?.015:.045):0,air=p.y>.05&&p.vy?.1:0;
let sp=w[5]+moving+air+(p.spray||0)*.004;if(p.duck)sp*=.6;if(g.id==6&&p==me&&!zoom)sp+=.08;if(p.bot)sp+=.025;if(!g.id)sp=0;
for(let i=0;i<w[9];i++){const yaw=p.yaw+(R()-.5)*sp*2,pit=p.pitch+(R()-.5)*sp*2,d=[-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];
let wd=wallDist(o,d,g.id>0),best=g.id?wd:2.2,hit,part;const through=g.id&&wd>wallDist(o,d);
if(!g.id)best=Math.min(2.2,wd);
for(const q of actors){if(q==p||!q.alive||q.team==p.team)continue;const h=q.duck?.5:0;
[[.19,1.48-h,1.85-h,4],[.4,.75-h/2,1.48-h,1],[.33,0,.75-h/2,.75]].forEach(([r,lo,hi,m])=>{const t=slab(o,d,[q.x-r,q.y+lo,q.z-r],[q.x+r,q.y+hi,q.z+r]);if(t<best){best=t;hit=q;part=m}})}
const pt=o.map((v,j)=>v+d[j]*best);
if(hit){const head=part==4,wall=best>wallDist(o,d);let dmg=w[2]*part*(wall?.5:1);
if(!g.id&&p.heavy)dmg=Math.cos(p.yaw-hit.yaw)>.5?180:65;
particle(...pt,0xaa1111,6);if(head&&p==me)snd(2400,.25,.3);
damage(hit,dmg,p,{name:w[0],reward:w[10],wall,smoke:through&&!sees(p,hit)},head)}
else if(wd<60&&g.id)impact(o,d,wd-.001,true);
if(through){const w2=wallDist(o,d);if(w2<best)impact(o,d,w2,false)}}
if(g.id)snd(70,.14,.25,0,p);snd(g.id?[0,320,180,380,120,220,90][g.id]:700,g.id==6?.6:g.id?.18:.07,.3,1,p);
if(g.id){p.spray=Math.min(30,(p.spray||0)+1);actors.forEach(q=>{if(q.bot&&q.team!=p.team&&Math.hypot(q.x-p.x,q.z-p.z)<25&&R()<.3&&!bomb){q.heard=[p.x,p.z];q.path=[]}})}
if(p==me){muzzle.intensity=g.id?3:0;vm.position.z=.09;if(g.id){me.pitch+=w[6]*(p.spray<9?1:.25);me.yaw+=w[6]*PAT[g.id](p.spray);
const sn=Math.sin(me.yaw),cs=Math.cos(me.yaw);particle(o[0]+cs*.22-sn*.5,o[1]-.15,o[2]-sn*.22-cs*.5,0xd4af37,1,2.5,.7,.025);fx[fx.length-1].m.scale.z=2.5;
flashMesh.position.set(.22,-.2,-.55-[0,.24,.27,.4,.6,.62,.75][g.id]);flashMesh.scale.set(1+R(),1+R(),2.5);flashMesh.rotation.z=R()*3}if(g.id==6)zoom=0}}
function reload(p){const g=p.guns[p.slot];if(g&&g.id&&!p.reload&&g.res&&g.mag<W[g.id][4]){p.reload=W[g.id][12];snd(500,.1,.2,1,p);setTimeout(()=>snd(900,.06,.2,1,p),W[g.id][12]*600);setTimeout(()=>snd(1400,.05,.2,1,p),W[g.id][12]*900)}}
function throwNade(p,type){const d=[-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch)+.2,-Math.cos(p.yaw)*Math.cos(p.pitch)];
nades.push({type,p,t:1.6,pos:eye(p),v:d.map(n=>n*14),mesh:mesh(.18,.18,.18,mat({color:[0x335533,0x888888,0xeeeeee,0xcc4411][type]}),...eye(p))})}
function explode(n){const[x,y,z]=n.pos,s={x,z,p:n.p,life:n.type==1?15:7};scene.remove(n.mesh);snd(n.type==2?3000:70,n.type==2?.5:1,.6,n.type!=2,s);
const at={x,z,y:Math.max(0,y-1),duck:true};
if(n.type==0){particle(x,y,z,0xffaa22,40,10,.6,.15);actors.forEach(q=>{const r=Math.hypot(q.x-x,q.z-z);if(r<7&&sees(at,q))damage(q,95*(1-r/7),n.p,{name:'Осколочная'})})}
if(n.type==2)actors.forEach(q=>{if(!q.alive||!sees(at,q))return;const dx=x-q.x,dz=z-q.z,dot=(-Math.sin(q.yaw)*dx-Math.cos(q.yaw)*dz)/(Math.hypot(dx,dz)||1);if(dot>.3){q.blind=3;if(q==me)snd(4000,3,.08)}});
if(n.type==1||n.type==3){const g=s.mesh=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:n.type==1?0xbfc5c8:0xff6611,transparent:true,opacity:n.type==1?.93:.6,side:THREE.DoubleSide});
for(let i=0;i<40;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(n.type==1?1.1:.35,1),m);b.position.set(x+(R()-.5)*4,n.type==1?R()*2.6:.2,z+(R()-.5)*4);g.add(b)}scene.add(g);(n.type==1?smokes:fires).push(s);
if(n.type==1)fires.forEach(f=>{if(Math.hypot(f.x-x,f.z-z)<4)f.life=0})}}

['melee','pistol','pistol','rifle','rifle','rifle','sniper'].forEach((t,i)=>W[i].type=t);
// Ближний бой и положение оружия в кадре. Вызывается из game.js после создания движка.
function installWeaponFixes(){
const S_=.5,held=()=>me.slot<4&&me.guns?.[me.slot]?me.guns[me.slot].id:-1;let swing=0,heavySwing=false,kick=0,muzzleZ=-1,root=null,then=performance.now();
const build=viewModel;viewModel=function(){build();swing=kick=0;root=new THREE.Group();while(vm.children.length)root.add(vm.children[0]);vm.add(root);
muzzleZ=root.children.reduce((z,c)=>Math.min(z,c.position.z),0);root.scale.setScalar(S_);root.position.set(-.23*S_,.22*S_,.5*S_)};
function knife(p){if(p.cd>0)return;const heavy=!!p.heavy;p.cd=heavy?1:.45;p.spray=0;if(p===me){swing=1;heavySwing=heavy;inspectLeft=0}snd(heavy?420:700,heavy?.18:.1,.2,1,p);
const o=eye(p),d=[-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)];let best=Math.min(2.3,wallDist(o,d)),hit=null;const wall=best<2.3;
for(const q of actors){if(q===p||!q.alive||q.team===p.team)continue;const t=slab(o,d,[q.x-.45,q.y,q.z-.45],[q.x+.45,q.y+(q.duck?1.4:1.9),q.z+.45]);if(t<best){best=t;hit=q}}
if(hit){const back=Math.cos(p.yaw-hit.yaw)>.5;snd(160,.14,.4,1,hit);damage(hit,heavy?(back?200:85):(back?180:55),p,{name:'Клинок',reward:W[0][10]},false)}else if(wall)snd(2100,.08,.18,1,p)}
const shoot=fire;fire=function(p){if(!p?.alive||!p.guns?.[p.slot])return;if(W[p.guns[p.slot].id].type==='melee')return knife(p);const before=p.cd;shoot(p);if(p===me&&p.cd!==before&&p.cd>0)kick=1};
const base=draw;draw=function(){base();const now=performance.now(),dt=Math.min(.05,(now-then)/1000);then=now;const id=held(),scoped=zoom>0&&id===6&&me.alive;
vm.visible=me.alive&&!scoped;$('scope').style.display=scoped?'block':'none';kick=Math.max(0,kick-dt*7);swing=Math.max(0,swing-dt/(heavySwing?.6:.28));
const m=me.moving?1:0,s=Math.sin(Math.PI*(1-swing)),r=me.reload>0&&id>0?Math.sin(Math.PI*(1-me.reload/W[id][12])):0,look=inspectLeft>0?Math.sin(inspectPhase):0;
vm.position.set(Math.min(.24,.2*cam.aspect)+Math.sin(bob)*.008*m+swx*.5,-.22+Math.abs(Math.cos(bob))*.007*m+swy*.5-r*.04,-.48+kick*.035);vm.rotation.set(kick*.07-r*.35+look*.3,swx+look*.6,r*.3);
if(swing>0){vm.position.z-=s*(heavySwing?.16:.12);vm.position.x-=s*.09;if(heavySwing)vm.rotation.x+=swing>.6?.5:-s*.6;else{vm.rotation.y+=s*.7;vm.rotation.z+=s*.6}}
flashMesh.visible=vm.visible&&id>0&&muzzle.intensity>1;if(flashMesh.visible)flashMesh.position.set(vm.position.x,vm.position.y+.02*S_,vm.position.z+(muzzleZ+.42)*S_);if(id<=0)muzzle.intensity=0};
// приседание и встречные клавиши A/D сбрасывают накопленный разброс
addEventListener('keydown',e=>{if(phase!=='menu'&&(e.code==='KeyC'||e.code==='KeyA'&&keys.KeyD||e.code==='KeyD'&&keys.KeyA))me.spray=0});
}

function installWeaponModels(){
// модели оружия: скошенные боковые профили и цилиндры
const steel=mat({color:0x20262b,metalness:.85,roughness:.32}),black=mat({color:0x0e1113,metalness:.3,roughness:.6}),wood=mat({color:0x8a4a1f,roughness:.55,map:woodTex}),olive=mat({color:0x4d5c33,roughness:.6}),lens=mat({color:0x55bbff,metalness:.9,roughness:.05,transparent:true,opacity:.35}),dot=new THREE.MeshBasicMaterial({color:0xff2020}),chrome=mat({color:0xe8eef2,metalness:.9,roughness:.15});
const view3=viewModel;viewModel=function(){view3();const root=vm.children[0],id=me.slot<4&&me.guns?.[me.slot]?me.guns[me.slot].id:-1;if(!root||id<0)return;root.clear();mag=null;
const skinned=skinMat(id),put=(g,m,f,u,x=0,p=root)=>{const o=new THREE.Mesh(g,m);o.position.set(.22+x,-.2+u,-.3-f);p.add(o);return o};
const prof=(pts,w,m,p=root,x=0)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return put(g,m,0,0,x,p)};
const tube=(r,a,b,u,m=steel,x=0,r2=r)=>{const o=put(new THREE.CylinderGeometry(r,r2,b-a,16),m,(a+b)/2,u,x);o.rotation.x=-Math.PI/2;return o};
const B=(w,h,d,f,u,m=steel,x=0)=>put(new THREE.BoxGeometry(w,h,d),m,f,u,x);
const rail=(a,b,u)=>{B(.026,.008,b-a,(a+b)/2,u,black);for(let f=a;f<b;f+=.028)B(.036,.012,.014,f,u+.008,black)};
const hand=(f,u,x)=>{const glove=paint(me.team?0x1d4a63:0x7a4d12,{roughness:.9}),skinTone=paint(0x2a3136,{roughness:1});put(new THREE.SphereGeometry(.043,14,10),glove,f,u,x).scale.set(1,.85,1.25);
for(let k=0;k<4;k++){const c=put(new THREE.CylinderGeometry(.011,.012,.075,8),glove,f+.035-k*.023,u+.012,x-Math.sign(x||1)*.028);c.rotation.z=Math.PI/2}
const a=put(new THREE.CylinderGeometry(.038,.062,.42,14),skinTone,f-.17,u-.13,x+(x<0?-.09:.08));a.rotation.set(-1.05,0,x<0?-.45:.35)};
const trigger=(f,u)=>{const t=put(new THREE.TorusGeometry(.032,.006,8,16,Math.PI),black,f,u);t.rotation.set(Math.PI,Math.PI/2,0);B(.008,.032,.01,f,u-.012,chrome)};
const collimator=(f,u)=>{const r=put(new THREE.TorusGeometry(.036,.009,12,24),black,f,u+.045);put(new THREE.CircleGeometry(.033,24),lens,f,u+.045);put(new THREE.SphereGeometry(.004,8,8),dot,f,u+.045);B(.05,.022,.07,f,u,black)};
const magazine=pts=>{mag=new THREE.Group();root.add(mag);prof(pts,.038,black,mag);mag.y0=0};
if(id===0){const blade=skin||equippedByWeapon[0]!=null?skinned.clone():chrome;blade.metalness=.9;blade.roughness=.15;const g=new THREE.Group();g.position.set(.22,-.2,-.4);g.rotation.set(.45,.1,-.25);root.add(g);const old=root;
const part=(pts,w,m)=>{const o=prof(pts,w,m,g);o.position.set(0,0,0)};part([[0,-.022],[.2,-.034],[.31,-.005],[.36,.05],[.25,.026],[0,.026]],.007,blade);part([[.02,.008],[.24,.008],[.2,.018],[.02,.018]],.012,steel);part([[-.018,-.06],[.012,-.06],[.012,.055],[-.018,.055]],.04,steel);part([[-.16,-.028],[-.02,-.022],[-.02,.026],[-.16,.02],[-.18,-.004]],.032,black);hand(.0,-.03,.0);return}
if(id===1||id===2){const big=id===2?1.18:1,L=.27*big;prof([[0,0],[L,0],[L,.045*big],[L-.02,.062*big],[.015,.062*big],[0,.045]],.048*big,skinned);prof([[.01,-.03],[L-.02,-.03],[L-.02,0],[.01,0]],.04,steel);
prof([[0,-.025],[.085,-.025],[.05,-.17],[-.035,-.165]],.042,black);for(let k=0;k<5;k++)B(.05,.006,.05,.012-k*.008,-.06-k*.022,steel);B(.004,.026,.07,L*.55,.04*big,black,.028*big);prof([[-.028,.03],[0,.02],[0,.055],[-.02,.065]],.016,steel);for(let k=0;k<5;k++)B(.053*big,.034,.006,.025+k*.014,.028,black);
B(.008,.018,.012,L-.02,.075*big,black);B(.01,.018,.016,.03,.075*big,black,-.014);B(.01,.018,.016,.03,.075*big,black,.014);tube(.012*big,L,L+.025,.028,black);trigger(.11,-.03);magazine([[-.03,-.17],[.05,-.175],[.05,-.19],[-.03,-.185]]);hand(.015,-.085,.012);hand(.04,-.12,-.035);return}
const rifle=id===5,sniper=id===6,body=sniper?(equippedByWeapon[6]!=null?skinned:olive):skinned;
prof([[0,-.035],[.34,-.035],[.34,.025],[.3,.04],[.02,.04],[0,.02]],.06,body);trigger(.1,-.045);prof([[.02,-.03],[.085,-.03],[.045,-.17],[-.025,-.16]],.038,rifle?wood:black);
prof([[0,.028],[-.09,.022],[-.27,.0],[-.28,-.11],[-.23,-.12],[-.09,-.05],[0,-.035]],.04,rifle?wood:sniper?body:black);B(.05,.13,.02,-.285,-.055,black);hand(.02,-.09,.012);
if(rifle){magazine([[.15,-.035],[.23,-.035],[.265,-.13],[.34,-.22],[.27,-.25],[.19,-.16]]);for(let f=.04;f<.31;f+=.04)tube(.033,f,f+.014,.028,steel);
prof([[.35,-.035],[.55,-.028],[.55,.008],[.35,.012]],.058,wood);prof([[.36,.028],[.52,.028],[.52,.058],[.36,.058]],.036,wood);tube(.012,.52,.66,.043);tube(.013,.34,.86,.0);tube(.02,.82,.9,0,black);B(.01,.085,.02,.76,.04,black);B(.04,.02,.05,.3,.05,black);B(.008,.018,.02,.3,.067,black,-.012);B(.008,.018,.02,.3,.067,black,.012);B(.004,.022,.08,.2,.012,black,.034);hand(.45,-.05,-.02)}
else if(id===3){magazine([[.17,-.035],[.23,-.035],[.23,-.25],[.17,-.25]]);prof([[.34,-.03],[.48,-.025],[.48,.025],[.34,.03]],.054,black);rail(.04,.46,.046);for(let k=0;k<4;k++)B(.058,.012,.018,.36+k*.03,0,steel);tube(.014,.46,.54,0);tube(.033,.52,.82,0,black);for(let k=0;k<3;k++)tube(.035,.56+k*.09,.57+k*.09,0,steel);collimator(.17,.075);hand(.41,-.06,-.02)}
else if(sniper){magazine([[.16,-.035],[.25,-.035],[.25,-.13],[.16,-.13]]);prof([[.34,-.045],[.6,-.025],[.6,.01],[.34,.02]],.064,body);tube(.017,.34,1.12,0,steel,0,.022);tube(.03,1.1,1.2,0,black);for(let k=0;k<3;k++)tube(.036,1.12+k*.028,1.132+k*.028,0,steel);
tube(.028,.02,.34,.11,black);tube(.046,.34,.45,.11,black,0,.03);tube(.035,-.05,.02,.11,black,0,.042);put(new THREE.CircleGeometry(.04,20),lens,-.052,.11);for(const f of[.07,.27]){tube(.034,f,f+.025,.11,steel);B(.022,.06,.025,f+.012,.065,steel)}tube(.014,.16,.2,.15,steel);tube(.009,.18,.27,-.005,chrome,.055);for(const x of[-.025,.025])tube(.006,.45,.75,-.045,black,x);hand(.45,-.07,-.02)}
else{tube(.019,.34,.82,.012);tube(.022,.34,.72,-.03);prof([[.4,-.062],[.58,-.062],[.58,-.01],[.4,-.01]],.06,wood);for(let k=0;k<6;k++)B(.07,.05,.008,.42+k*.028,-.036,black);B(.008,.022,.012,.8,.04,chrome);rail(.05,.3,.046);hand(.49,-.075,-.02)}};
}
