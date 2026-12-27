// сенсорный экран с «пальцевым» указателем; ноутбук с тачскрином и мышью остаётся в режиме ПК
const isTouch='ontouchstart' in window||navigator.maxTouchPoints>0,TOUCH=isTouch&&matchMedia('(pointer: coarse)').matches,joy={x:0,y:0};
const DEFAULT_SERVER = 'wss://salt-server-f94b' + '.onrender.com';

const $=id=>document.getElementById(id),R=Math.random,S=3;
const MAPS=[
{s:[3,12],n:'Солеварня',sky:0x9fc4cc,wall:0xffffff,ground:0xffffff,g:['#################','#AAA..#DDD#..BBB#','#AcA..#DDD#..BcB#','#AAA...DDD...BBB#','#..C....c....C..#','##.####.#.####.##','#..#....#....#..#','#..#.cC...c..#..#','#.....##.##.....#','#..#..#...#..#..#','#c.#....C....#.c#','#..####.#.####..#','#......c.c......#','##.###.....###.##','#....#.TTT.#....#','#..c...TTT...c..#','#################']},
{s:[11,13],n:'Промзона / Порт',sky:0x26384f,wall:0x8095a8,ground:0x6d7880,g:['#################','#BB...#...#...AA#','#BBc..#DDD#..cAA#','#.....#DDD#.....#','###.###D.D###.###','#.......C.......#','#.cC.##...##.Cc.#','#....#..c..#....#','##.###.###.###.##','#....#.....#....#','#.C.....C.....C.#','#....#.....#....#','##.#####.#####.##','#......c.c......#','#.cc..#...#..cc.#','#.....#TTT#.....#','#################']},
{s:[5,12],n:'Старый карьер',sky:0xe8b58a,wall:0xc9785a,ground:0xd9a577,g:['#################','#...c..DDD..c...#','#.AAA..DDD..BBB.#','#.AcA..###..BcB.#','#.AAA.......BBB.#','###..###C###..###','#....#.....#....#','#.##.#.c.c.#.##.#','#.#C...###...C#.#','#.##.#.c.c.#.##.#','#....#.....#....#','###.####.####.###','#...c.......c...#','#.#####.C.#####.#','#.......#.......#','#..cc..TTT..cc..#','#################']}];
let MAP=MAPS[0].g;
// name, price, damage, delay, mag, spread, kick, speed, auto, pellets, reward, slot, reload


let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){console.error(e);renderer={domElement:document.createElement('canvas'),shadowMap:{},capabilities:{getMaxAnisotropy:()=>1},setSize(){},setPixelRatio(){},render(){}}}renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.outputEncoding=THREE.sRGBEncoding;renderer.physicallyCorrectLights=true;renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4cc);scene.fog=new THREE.Fog(0x9fc4cc,30,90);
const cam=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.05,200);cam.rotation.order='YXZ';scene.add(cam);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};
scene.add(new THREE.HemisphereLight(0xdff6ff,0x51483e,1.05));
const sun=new THREE.DirectionalLight(0xffe2b2,2.0);sun.position.set(5,45,10);sun.target.position.set(25,0,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.00018;sun.shadow.normalBias=.025;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,far:100});scene.add(sun,sun.target);

function tex(base,kind){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
const blot=(n,col,r)=>{g.fillStyle=col;for(let i=0;i<n;i++){g.beginPath();g.arc(R()*512,R()*512,R()*r,0,7);g.fill()}};
blot(90,'#00000012',45);blot(60,'#ffffff14',35);blot(9000,'#0002',2);blot(6000,'#fff3',1.5);
g.strokeStyle='#0006';g.lineWidth=4;
if(kind==1){for(let y=0;y<8;y++)for(let x=-1;x<4;x++)g.strokeRect(x*128+(y%2)*64,y*64,128,64);for(let i=0;i<700;i++){g.fillStyle='#fffc';g.fillRect(R()*512,512-R()*R()*170,R()*6,R()*4)}
for(let i=0;i<9;i++){let x=R()*512,y=R()*512;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++)g.lineTo(x+=R()*30-15,y+=R()*25);g.lineWidth=1.5;g.stroke()}}
if(kind==2){for(let x=0;x<512;x+=64){g.strokeRect(x,0,64,512);for(let i=0;i<8;i++){g.beginPath();g.moveTo(x+R()*64,0);g.bezierCurveTo(x+R()*64,170,x+R()*64,340,x+R()*64,512);g.lineWidth=1;g.stroke()}}g.lineWidth=36;g.strokeStyle='#6b4220';g.strokeRect(18,18,476,476);g.beginPath();g.moveTo(30,30);g.lineTo(482,482);g.stroke();g.fillStyle='#333';for(const x of[20,492])for(const y of[20,492])g.fillRect(x-6,y-6,12,12)}
if(kind==3){blot(160,'#8a3f1a99',22);blot(300,'#c0702a66',8);for(let y=40;y<512;y+=110){g.fillStyle='#0005';g.fillRect(0,y,512,14)}}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const mat=o=>new THREE.MeshStandardMaterial(o);
const wallTex=tex('#c9b7a0',1),woodTex=tex('#9a6a39',2),sandTex=tex('#c8b48a',0);sandTex.repeat.set(17,17);
const wallM=mat({map:wallTex,bumpMap:wallTex,bumpScale:.08,roughnessMap:wallTex,roughness:1}),woodM=mat({map:woodTex,bumpMap:woodTex,bumpScale:.04});
const rustTex=tex('#66757a',3),rustM=new THREE.MeshStandardMaterial({map:rustTex,bumpMap:rustTex,bumpScale:.03,roughnessMap:rustTex,metalness:.6});
function mesh(w,h,d,m,x,y,z,p=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const boxes=[],spawns=[[],[]],sites={A:[],B:[]},world=new THREE.Group();scene.add(world);
const groundM=mat({map:sandTex}),trimM=mat({color:0x45535a}),darkM=mat({color:0x252a2e,metalness:.4}),skinM=mat({color:0xd8a47c});
function cyl(r,h,m,x,y,z,p,r2=r){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
function ball(r,m,x,y,z,p){const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
function loadMap(i){const d=MAPS[i];MAP=d.g;world.clear();boxes.length=spawns[0].length=spawns[1].length=sites.A.length=sites.B.length=0;
scene.background=new THREE.Color(d.sky);scene.fog.color.set(d.sky);wallM.color.set(d.wall);groundM.color.set(d.ground);
mesh(51,1,51,groundM,25.5,-.5,25.5,world);
MAP.forEach((row,r)=>[...row].forEach((ch,c)=>{const x=c*S+1.5,z=r*S+1.5;
if('#cC'.includes(ch)){const wall=ch=='#',w=wall?S:2,h=wall?4:ch=='c'?1.1:2.4;mesh(w,h,w,wall?wallM:woodM,x,h/2,z,world);boxes.push({a:[x-w/2,0,z-w/2],b:[x+w/2,h,z+w/2],wood:!wall});
if(wall){mesh(S+.15,.2,S+.15,trimM,x,4.1,z,world);mesh(S+.06,.35,S+.06,trimM,x,.17,z,world)}else[-1,1].forEach(k=>[-1,1].forEach(j=>mesh(.14,h+.04,.14,trimM,x+k,h/2,z+j,world)))}
if(ch=='T')spawns[0].push([x,z]);if(ch=='D')spawns[1].push([x,z]);
if(sites[ch]){sites[ch].push([x,z]);mesh(2.8,.02,2.8,mat({color:ch=='A'?0xd9822b:0x2b8fd9,transparent:true,opacity:.35}),x,.02,z,world)}}));
const[sc,sr]=d.s;
for(let i=0;i<12;i++){const h=i<4?.35*(i+1):i<8?1.4:.35*(12-i),x=sc*S+.375+i*.75,z=sr*S+1.5;mesh(.75,h,3,i>3&&i<8?woodM:wallM,x,h/2,z,world);boxes.push({a:[x-.375,0,z-1.5],b:[x+.375,h,z+1.5]});
if(i>3&&i<8)[-1.4,1.4].forEach(k=>{mesh(.75,.07,.07,rustM,x,h+.9,z+k,world);mesh(.07,.9,.07,rustM,x,h+.45,z+k,world)})}
MAP.forEach((row,r)=>[...row].forEach((ch,c)=>{const wx=row[c-1]=='#'?-1:row[c+1]=='#'?1:0,wz=MAP[r-1]?.[c]=='#'?-1:MAP[r+1]?.[c]=='#'?1:0;
if(ch!='.'||!wx||!wz||(r+c)%2||r==sr&&c>=sc&&c<sc+3)return;const x=c*S+1.5+wx,z=r*S+1.5+wz;cyl(.4,1.1,rustM,x,.55,z,world);[.2,.9].forEach(y=>cyl(.43,.07,darkM,x,y,z,world));boxes.push({a:[x-.4,0,z-.4],b:[x+.4,1.1,z+.4],metal:true})}));
for(const k in sites){const v=sites[k],cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.font='bold 110px Verdana';g.fillStyle='#fff';g.textAlign='center';g.fillText(k,64,104);
const q=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));q.rotation.x=-Math.PI/2;q.position.set(v[0][0]+3,.05,v[0][1]+3);world.add(q)}
for(let k=0;k<44;k++){const a=k/44*6.283,h=5+R()*14;mesh(4+R()*4,h,4,wallM,25.5+Math.cos(a)*44,h/2,25.5+Math.sin(a)*44,world)}decorateMap();}
loadMap(0);
let AC;function snd(f,dur,vol=.3,noise=0,pos){if(!AC)return;if(pos){vol*=Math.max(0,1-Math.hypot(pos.x-me.x,pos.z-me.z)/45);if(!vol)return}
const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(AC.destination);
const o=AC.createOscillator();o.type=noise?'triangle':'sine';o.frequency.setValueAtTime(f,t);if(noise)o.frequency.exponentialRampToValueAtTime(30,t+dur);o.connect(g);o.start(t);o.stop(t+dur);
if(noise){const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(R()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;s.connect(g);s.start(t)}}

// луч против прямоугольного параллелепипеда
function slab(o,d,a,b){let n=0,f=1e9;for(let i=0;i<3;i++){const v=d[i]||1e-9;let p=(a[i]-o[i])/v,q=(b[i]-o[i])/v;if(p>q)[p,q]=[q,p];n=Math.max(n,p);f=Math.min(f,q);if(n>f)return 1e9}return n}
const wallDist=(o,d,skipWood)=>boxes.reduce((m,x)=>x.glass||skipWood&&x.wood?m:Math.min(m,slab(o,d,x.a,x.b)),1e9);
const eye=p=>[p.x,p.y+(p.duck?1.1:1.65),p.z];
function sees(p,q){const a=eye(p),b=eye(q),v=b.map((n,i)=>n-a[i]),len=Math.hypot(...v),d=v.map(n=>n/len);if(wallDist(a,d)<len)return false;
return !smokes.some(s=>{const t=Math.max(0,Math.min(len,(s.x-a[0])*d[0]+((s.y||0)+1.5-a[1])*d[1]+(s.z-a[2])*d[2]));return Math.hypot(a[0]+d[0]*t-s.x,a[1]+d[1]*t-1.5-(s.y||0),a[2]+d[2]*t-s.z)<3})}

const actors=[];let me,side=0,score=[0,0],round=0,phase='menu',timer=0,bomb=null,carrier=null,prog=0,T=0;
const fx=[],nades=[],smokes=[],fires=[];
function makeActor(i){const a={name:i?(i<5?'Союзник '+i:'Соперник '+(i-4)):'Вы',squad:i<5?0:1,bot:i>0,money:800,k:0,d:0,as:0};
const g=a.mesh=new THREE.Group();a.skin=mat({color:0xffffff,roughness:.88});
const armor=mat({color:0x343d40,roughness:.92}),cloth=mat({color:0x596052,roughness:1}),strap=mat({color:0x171e20,roughness:.85}),visor=mat({color:0x111b20,metalness:.35,roughness:.28});
cyl(.3,.68,cloth,0,1.1,0,g,.23);mesh(.54,.46,.48,armor,0,1.2,0,g);mesh(.42,.25,.12,strap,0,1.18,-.27,g);
for(let x of [-.18,0,.18]){mesh(.1,.18,.08,strap,x,.99,-.29,g);mesh(.08,.1,.04,trimM,x,1.02,-.34,g)}
mesh(.37,.42,.2,armor,0,1.16,.32,g);mesh(.24,.25,.12,cloth,0,1.25,.44,g);
// helmet, balaclava and visor
ball(.18,skinM,0,1.64,0,g);ball(.22,cloth,0,1.72,.01,g).scale.y=.72;mesh(.31,.1,.28,armor,0,1.79,0,g);mesh(.27,.08,.08,visor,0,1.66,-.16,g);mesh(.34,.035,.12,trimM,0,1.58,-.13,g);
// shoulder pads and backpack
for(const k of [-1,1]){ball(.16,armor,k*.34,1.39,0,g);mesh(.12,.23,.13,trimM,k*.34,1.34,-.03,g)}
mesh(.34,.48,.2,strap,0,1.23,.34,g);mesh(.27,.26,.08,cloth,0,1.24,.46,g);
a.legs=[-.15,.15].map(x=>{const l=new THREE.Group();l.position.set(x,.78,0);g.add(l);cyl(.13,.68,cloth,0,-.34,0,l,.09);mesh(.22,.15,.35,armor,0,-.71,-.06,l);mesh(.19,.17,.12,strap,0,-.36,-.1,l);mesh(.22,.08,.24,trimM,0,-.56,-.03,l);return l});
a.arms=[];[-1,1].forEach(k=>{const arm=new THREE.Group();arm.position.set(k*.33,1.4,-.01);g.add(arm);ball(.14,armor,0,0,0,arm);const u=cyl(.09,.38,cloth,0,-.2,-.02,arm,.07);u.rotation.x=.45;const glove=ball(.09,strap,k*.02,-.43,-.13,arm);mesh(.1,.08,.08,trimM,0,-.43,-.2,arm);a.arms.push(arm)});
// team shoulder insignia
mesh(.09,.09,.025,mat({color:i<5?0xd28a2f:0x319bc4,emissive:i<5?0x321700:0x001a33}),-.35,1.42,-.06,g);
if(i)scene.add(g);return a}
for(let i=0;i<10;i++)actors.push(makeActor(i));me=actors[0];
const give=(p,w)=>{p.guns[W[w][11]]={id:w,mag:W[w][4],res:W[w][4]*4};p.slot=W[w][11]};
function reset(p){p.guns={};p.nades=[];p.armor=0;p.helmet=p.kit=false;give(p,0);give(p,1);p.alive=false;p.isDead=true;p.isDying=false;p.deathAnimProgress=0;p.fall=0;p.vx=0;p.vz=0;p.vy=0;p.work=0;p.tagged=0;p.tagSlow=1;p.headKick=0;p.stuck=0;p.path=[];p.target=null;p.heard=null;p.spray=0;p.mesh.rotation.set(0,p.yaw||0,0);p.mesh.scale.set(1,1,1);p.legs?.forEach(l=>l.rotation.set(0,0,0));p.arms?.forEach(a=>a.rotation.set(0,0,0));p.mesh.visible=false} 
function resetActorForSpawn(p,x,z,yaw){p.isDead=false;p.isDying=false;p.deathAnimProgress=0;p.fall=0;p.alive=true;p.hp=100;p.armor=0;p.helmet=false;p.kit=false;p.x=x;p.z=z;p.y=0;p.vx=0;p.vz=0;p.vy=0;p.cd=0;p.reload=0;p.blind=0;p.tagged=0;p.tagSlow=1;p.headKick=0;p.work=0;p.path=[];p.think=0;p.seen=0;p.hurt=new Set();p.target=null;p.heard=null;p.stuck=0;p.spray=0;p.duck=false;p.moving=false;p.yaw=yaw;p.pitch=0;p.mesh.visible=true;p.mesh.position.set(x,0,z);p.mesh.rotation.set(0,yaw,0);p.mesh.scale.set(1,1,1);p.legs?.forEach(l=>l.rotation.set(0,0,0));p.arms?.forEach(a=>a.rotation.set(0,0,0));p.skin.color.set(p.team?0x2a9db0:0xc98a2b)}

const vm=new THREE.Group();cam.add(vm);const muzzle=new THREE.PointLight(0xffaa33,0,8);muzzle.position.set(.2,-.15,-1);cam.add(muzzle);
let skin=0,mag=null,swx=0,swy=0,fp=false;
let equippedByWeapon={};




function startRound(){
if(round==4&&!net.match){side^=1;actors.forEach(p=>{reset(p);p.money=800})}
phase=selectedMode==='dm'?'live':'freeze';timer=selectedMode==='dm'?300:8;round++;bomb&&scene.remove(bomb.mesh);bomb=null;prog=0;
[...smokes,...fires].forEach(s=>scene.remove(s.mesh));smokes.length=fires.length=nades.length=0;
const n=[0,0],site=R()<.5?'A':'B';
actors.forEach((p,i)=>{p.team=side^p.squad;const k=n[p.team]++,sp=spawns[p.team][k%spawns[p.team].length];
let sx=sp[0]+(k>=spawns[p.team].length?.9:0),sz=sp[1];
// Resolve spawn overlap against geometry and other teammates before enabling movement.
const blocked=(x,z)=>boxes.some(b=>x+.42>b.a[0]&&x-.42<b.b[0]&&z+.42>b.a[2]&&z-.42<b.b[2]&&b.a[1]<1.8);
if(blocked(sx,sz)){for(let r=0;r<8;r++){const a=r*Math.PI/4,tx=sx+Math.cos(a)*.85,tz=sz+Math.sin(a)*.85;if(!blocked(tx,tz)){sx=tx;sz=tz;break}}}
resetActorForSpawn(p,sx,sz,p.team?Math.PI:0);p.goal=p.team?(i%2?'A':'B'):site;
Object.values(p.guns).forEach(g=>{g.mag=W[g.id][4];g.res=g.mag*4});
if(p.bot){const want=[5,3,4,6].find(w=>p.money>=W[w][1]+650);if(want&&!p.guns[1]){p.money-=W[want][1];give(p,want)}if(p.money>=650){p.money-=650;p.armor=100;p.helmet=true}if(p.team&&p.money>400){p.money-=400;p.kit=true}p.slot=p.guns[1]?1:2}
});
const at=actors.filter(p=>!p.team);carrier=selectedMode==='dm'?null:at[R()*at.length|0];select(me.guns[1]?1:2);say(selectedMode==='dm'?'БОЙ НАСМЕРТЬ · 5 МИНУТ':carrier==me?'Заряд у вас':'Закупка: B',3)}
let msgT=0;function say(s,t){$('msg').textContent=s;msgT=T+t}
function endRound(team,why){if(phase=='end')return;phase='end';timer=5;const sq=side^team;score[sq]++;
actors.forEach(p=>p.money=Math.min(16000,p.money+(p.team==team?3250:1900)));if(me.team===team){profile.credits+=250;profile.wins++;}else profile.credits+=75;saveProfile();refreshCredits();
say((team?'Лазурь':'Янтарь')+' берёт раунд: '+why,5);
if(score[sq]>4||round>=8){phase='over';if(!profileMatchPaid){profileMatchPaid=true;profile.matches++;const best= Math.max(...actors.map(p=>p.k));const isMvp=me.k>=best&&me.k>0;profile.credits+=isMvp?Math.max(300,me.k*20+me.as*10):100;if(isMvp)profile.mvp++;saveProfile();refreshCredits()}say(score[0]==score[1]?'Ничья 4:4':(score[0]>score[1]?'Победа!':'Поражение')+'  '+score.join(':')+'\nОбновите страницу для нового матча',1e9)}}

function damage(q,dmg,by,how,head){if(!q.alive||phase=='over')return;
if(q.armor>0&&(!head||q.helmet)){dmg*=.65;q.armor=Math.max(0,q.armor-dmg*.4)}
q.hp-=dmg;if(by&&by!=q)q.hurt.add(by);if(q==me){closeShop();snd(90,.15,.4,1)}
if(q.hp>0)return;q.alive=false;q.isDead=true;q.isDying=true;q.deathAnimProgress=0;q.respawnAt=selectedMode==='dm'?T+2.5:Infinity;q.d++;q.fall=1;q.mesh.rotation.z=0;q.mesh.rotation.x=.12;
if(by&&by.team!=q.team){by.k++;by.money=Math.min(16000,by.money+(how.reward||300));if(by===me){profile.credits+=35;profile.kills++;const wid=me.guns[me.slot]?.id;const equippedSkin=equippedByWeapon[wid];const tracked=profile.inventory.find(it=>it.weaponId===wid&&it.skin===equippedSkin&&it.statTrak);if(tracked)tracked.statTrak++;refreshCredits();saveProfile()}q.hurt.forEach(h=>h!=by&&h.as++)}
if(q==carrier&&!bomb){carrier=actors.find(p=>p.alive&&p.team==q.team)||null}
const f=$('feed');f.textContent=(f.textContent+`\n${by?by.name:''} [${{'Клинок':'🗡','П-9':'⌐','Молот':'⌐','Шершень':'╦╤','Картечь':'═╦','Вектор-К':'╦╤═','Игла':'⊕═'}[how.name]||'✹'} ${how.name}${head?' ◎ в голову':''}${how.wall?' ▥ прострел':''}${how.smoke?' ☁ сквозь дым':''}] ${q.name}`).split('\n').slice(-5).join('\n')}

function particle(x,y,z,color,n,v=3,life=.5,size=.06){for(let i=0;i<n;i++){const m=mesh(size,size,size,new THREE.MeshBasicMaterial({color}),x,y,z);m.castShadow=false;fx.push({m,life,v:[(R()-.5)*v,R()*v,(R()-.5)*v]})}}
const holes=[];


const flashMesh=new THREE.Mesh(new THREE.OctahedronGeometry(.06),new THREE.MeshBasicMaterial({color:0xffcc55,transparent:true,blending:THREE.AdditiveBlending}));cam.add(flashMesh);flashMesh.visible=false;




const inside=q=>q[1]<.1||boxes.some(b=>q.every((v,i)=>v>b.a[i]&&v<b.b[i]));


const free=(c,r)=>MAP[r]&&MAP[r][c]&&!'#cC'.includes(MAP[r][c]);
function route(p,tx,tz){const s=[p.x/S|0,p.z/S|0],e=[tx/S|0,tz/S|0],prev={[s]:0},q=[s];
for(const[c,r]of q){if(c==e[0]&&r==e[1])break;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c+a,r+b];if(free(...n)&&!(n in prev)){prev[n]=[c,r];q.push(n)}}}
const out=[];for(let c=e;prev[c];c=prev[c])out.unshift([c[0]*S+1.5,c[1]*S+1.5]);return out}
function move(p,dx,dz,dt){const hit=()=>boxes.find(b=>p.x+.35>b.a[0]&&p.x-.35<b.b[0]&&p.z+.35>b.a[2]&&p.z-.35<b.b[2]&&p.y<b.b[1]-.01&&p.y+1.6>b.a[1]);
[['x',dx],['z',dz]].forEach(([k,v])=>{const o=p[k];p[k]+=v;const b=hit();if(!b)return;const y=p.y;if(b.b[1]-y<=.4&&p.vy<=0){p.y=b.b[1];if(!hit())return;p.y=y}p[k]=o});
p.vy-=18*dt;const o=p.y;p.y+=p.vy*dt;const b=hit();if(b){p.y=p.vy<0?Math.min(o,b.b[1]):o;p.vy=0}if(p.y<0){p.y=0;p.vy=0}}
const siteAt=p=>Object.keys(sites).find(k=>sites[k].some(s=>Math.abs(p.x-s[0])<1.5&&Math.abs(p.z-s[1])<1.5));
function work(p,dt){ // установка и обезвреживание
let need=0;if(!bomb&&p==carrier&&siteAt(p))need=3.5;else if(bomb&&p.team&&Math.hypot(p.x-bomb.x,p.z-bomb.z)<2)need=p.kit?5:10;
if(!need)return false;p.work=(p.work||0)+dt;if((p.work*3|0)!=((p.work-dt)*3|0))snd(bomb?600:900,.08,.2,0,p);
if(p==me)prog=p.work/need;if(p.work>=need){p.work=0;p.money+=300;
if(bomb){bomb.done=true;endRound(1,'заряд обезврежен')}else{bomb={x:p.x,z:p.z,t:40,beep:0,mesh:mesh(.5,.25,.35,mat({color:0x222222,emissive:0x550000}),p.x,.13,p.z)};carrier=null;say('Заряд установлен',3)}}return true}
function bot(p,dt){if(p.blind>0){p.work=0;return}
p.think-=dt;if(p.think<0){p.think=.15;const t=actors.filter(q=>q.alive&&q.team!=p.team&&Math.cos(Math.atan2(p.x-q.x,p.z-q.z)-p.yaw)>.2&&sees(p,q)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
if(t!=p.target)p.seen=0;p.target=t;if(t&&!p.team==!me.team||t&&p.team==me.team)t.spot=T+1}
const q=p.target;p.moving=false;
if(q&&q.alive){p.work=0;p.seen+=dt;const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);p.yaw=Math.atan2(-dx,-dz);p.pitch=Math.atan2(q.y+(R()<.1?1.65:1.1)-eye(p)[1],dist);
const g=p.guns[p.slot];p.duck=dist>18;const burst=dist<10?14:dist<22?5:2;
if(p.seen>.45&&(p.spray||0)<burst){if(!g.mag)reload(p);else fire(p)}
if(p.reload>0||p.hp<40||(p.spray||0)>=burst){const k=(T+p.squad+dist)%2<1?1:-1;p.moving=true;move(p,Math.cos(p.yaw)*k*2.5*dt*(p.tagged?0.62:1),-Math.sin(p.yaw)*k*2.5*dt*(p.tagged?0.62:1),dt)}
if(R()<dt*.04&&dist>8)throwNade(p,R()*4|0);return}
p.duck=false;if(work(p,dt))return;p.work=0;
if(!p.path.length){let g;if(bomb)g=[bomb.x+(p.team?0:(R()-.5)*8),bomb.z];else if(p.heard){g=p.heard;p.heard=null}else{const s=sites[p.goal];g=s[R()*s.length|0];if(p!=carrier&&R()<.25)g=randomSpot()}
if(free(g[0]/S|0,g[1]/S|0))p.path=route(p,...g)}
const n=p.path[0];if(n){const dx=n[0]-p.x,dz=n[1]-p.z,d=Math.hypot(dx,dz);if(d<.4){if(Math.abs((n[2]??p.y)-p.y)<.48)p.path.shift();else if((n[2]??p.y)>p.y+.35&&p.vy<=0)p.vy=6;}else{p.yaw=Math.atan2(-dx,-dz);p.pitch=0;p.moving=true;const ox=p.x,oz=p.z;move(p,dx/d*3.6*dt*(p.tagged?0.62:1),dz/d*3.6*dt*(p.tagged?0.62:1),dt);p.stuck=Math.hypot(p.x-ox,p.z-oz)<dt?(p.stuck||0)+dt:0;if(p.stuck>.6){p.stuck=0;p.path=[];p.vy=6}
p.step=(p.step||0)-dt;if(p.step<0){p.step=.38;snd(110+R()*60,.07,.12,1,p)}}}else{p.yaw+=Math.sin(T+p.squad*3+p.x)*dt*1.5;move(p,0,0,dt)}}

const keys={};let zoom=0,down=false,paused=true,bob=0;
onkeydown=e=>{if(phase=='menu')return;e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code=='Escape'){togglePause();return}if(e.code=='KeyF'&&me.alive){inspectLeft=.95;inspectPhase=0;return}const n=+e.key;
if(buying&&n){buy(n);return}
if(e.code=='KeyB'){if(buying)closeShop();else if(me.alive&&(phase=='freeze'||phase=='live'&&timer>100)&&spawns[me.team].some(s=>Math.hypot(me.x-s[0],me.z-s[1])<8)){buying=true;down=false;for(const k in keys)keys[k]=false;shop();$('buy').style.display='block';document.exitPointerLock()}return}
if(n>0&&n<5&&me.alive)select(n);if(e.code=='KeyR'&&me.alive)reload(me)};
onkeyup=e=>keys[e.code]=false;
const items=()=>[...[1,2,3,4,5,6].map(i=>[W[i][0],W[i][1],()=>give(me,i),i]),['Броня и шлем',1000,()=>{me.armor=100;me.helmet=true}],['Набор сапёра',400,()=>me.kit=true],['4 гранаты',1300,()=>me.nades=[0,1,2,3]]];
const icon=i=>{const L=i?[0,30,36,50,70,80,94][i]:40;return`<svg viewBox="0 0 110 34">${i?`<path d="M${55-L/2} 8h${L}v7h-${L-22}l-4 15h-10l3-15h-${11}z"/>${i>2?'<path d="M55 15h9l3 17h-9z"/>':''}${i==6?'<rect x="35" y="1" width="34" height="5"/>':''}`:'<path d="M40 4h30v18q-15 14-30 0z"/>'}</svg>`};
let buying=false;
function shop(){$('buy').innerHTML=`<h2>Магазин  $${me.money}</h2><div class="row">`+items().map((v,i)=>`<button data-n="${i+1}" ${me.money<v[1]||(i==7&&!me.team)?'disabled':''}>${icon(v[3])}${i+1}. ${v[0]}<br><b>$${v[1]}</b></button>`).join('')+'</div><p>B — закрыть</p>';
$('buy').querySelectorAll('button').forEach(b=>b.onclick=()=>buy(+b.dataset.n))}
function buy(n){const v=items()[n-1];if(!v||me.money<v[1]||(n==8&&!me.team))return;me.money-=v[1];v[2]();viewModel();shop();snd(800,.1)}
function closeShop(){if(!buying)return;buying=false;$('buy').style.display='none';lock()}
const cv=renderer.domElement,lock=()=>cv.requestPointerLock();
let spec=0,mapId=0;
function pick(id,names,cur,fn){$(id).innerHTML='';names.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i==cur?'on':'';b.onclick=()=>{fn(i);pick(id,names,i,fn)};$(id).append(b)})}
document.onpointerlockchange=()=>{const locked=document.pointerLockElement==cv;if(locked){buying=false;$('buy').style.display='none'}paused=!locked&&!buying&&!pauseOpen;if(paused&&phase!='over'&&!pauseOpen)say('Пауза. Щёлкните, чтобы продолжить',1e9);else if(phase!='over')msgT=0};
cv.onmousedown=e=>{if(document.pointerLockElement!=cv){lock();return}if(!me.alive){if(e.button==2)fp=!fp;else spec++;return}if(e.button==2){if(me.slot==1&&me.guns[1].id==6)zoom=(zoom+1)%3;if(me.slot==3&&phase!='freeze'){me.heavy=true;fire(me);me.heavy=false}return}
down=true;if(me.slot==4){if(phase=='live'){throwNade(me,me.nades.splice(me.ni,1)[0]);select(me.guns[1]?1:2)}}else if(phase!='freeze')fire(me)};
onmouseup=()=>down=false;oncontextmenu=e=>e.preventDefault();
onmousemove=e=>{if(paused||buying)return;swx=Math.max(-.05,Math.min(.05,swx-e.movementX*.0002));swy=Math.max(-.04,Math.min(.04,swy+e.movementY*.0002));const s=.0022/(1+zoom*1.5);me.yaw-=e.movementX*s;me.pitch=Math.max(-1.5,Math.min(1.5,me.pitch-e.movementY*s))};


// === SALT FRONTIER: visual/audio/game-feel polish layer ===
let inspectLeft=0,inspectPhase=0,recoil=0,recoilVel=0,landKick=0,moveTilt=0,shotFlash=0;
let crossStyle='dynamic',crossSize=5,crossColor='#7fffd4',crossDot=false,pauseOpen=false;
function togglePause(){if(phase=='menu'||buying||!me.alive)return;pauseOpen=!pauseOpen;$('pausePanel').style.display=pauseOpen?'flex':'none';if(pauseOpen){paused=true;document.exitPointerLock()}else{paused=false;lock()}}
$('resume').onclick=()=>{pauseOpen=false;$('pausePanel').style.display='none';paused=false;lock()};$('pauseClose').onclick=()=>{$('pausePanel').style.display='none';pauseOpen=false;paused=false;lock()};
$('crossStyle').onchange=e=>crossStyle=e.target.value;$('crossColor').oninput=e=>crossColor=e.target.value;$('crossSize').oninput=e=>crossSize=+e.target.value;$('crossDot').onchange=e=>crossDot=e.target.checked;
function skyTexture(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#284c72');gr.addColorStop(.38,'#82b3c5');gr.addColorStop(.72,'#e4c9a0');gr.addColorStop(1,'#9b8b79');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
for(let i=0;i<170;i++){const x=R()*2048,y=100+R()*480,rx=35+R()*125,ry=9+R()*28;g.save();g.translate(x,y);g.scale(1,ry/rx);const cg=g.createRadialGradient(0,0,3,0,0,rx);cg.addColorStop(0,'#fff9');cg.addColorStop(.42,'#fff5');cg.addColorStop(1,'#fff0');g.fillStyle=cg;g.beginPath();g.arc(0,0,rx,0,Math.PI*2);g.fill();g.restore()}
const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return t}
const skyTex=skyTexture();scene.environment=skyTex;const skyBall=new THREE.Mesh(new THREE.SphereGeometry(180,48,24),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,depthWrite:false}));scene.add(skyBall);skyBall.renderOrder=-10;
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(4,24,16),new THREE.MeshBasicMaterial({color:0xfff0c9}));sunDisc.position.set(-65,70,-100);scene.add(sunDisc);const sunGlow=new THREE.PointLight(0xffdca0,1.1,180);sunGlow.position.copy(sunDisc.position);scene.add(sunGlow);
function dtSafe(){return Math.min(.05,Math.max(.008,(performance.now()-last)/1000||.016))}
function decorateMap(){
// Repeating architectural trim, lintels and pilasters along wall blocks.
for(const b of boxes){if(b.wood)continue;const cx=(b.a[0]+b.b[0])/2,cz=(b.a[2]+b.b[2])/2,w=b.b[0]-b.a[0],d=b.b[2]-b.a[2];
const stone=mat({color:0x8c8172,roughness:.95}),edge=mat({color:0x514e49,roughness:.9});mesh(w+.1,.12,d+.1,stone,cx,3.92,cz,world);mesh(w+.08,.1,d+.08,edge,cx,.12,cz,world);
if(w>=2.8&&d>=2.8){for(const k of [-1,1]){mesh(.16,3.65,.18,stone,cx+k*(w/2-.18),1.92,cz,world);mesh(w+.12,.14,.2,edge,cx,3.7,cz-d/2+.04,world)}}}
// pipes and overhead cables
for(let z=4;z<49;z+=12){cyl(.055,48,rustM,25.5,3.55,z,world).rotation.z=Math.PI/2;for(let x=5;x<48;x+=8){cyl(.1,.16,darkM,x,3.52,z,world);}}
for(let x=5;x<49;x+=8){const wire=cyl(.018,48,trimM,x,3.25,25.5,world);wire.rotation.x=Math.PI/2}
// crates, timber pallets, barrels and sandbag cover props outside important lanes
for(let i=0;i<16;i++){const c=2+(i*7%13),r=2+(i*11%13),ch=MAP[r]?.[c];if(!ch||ch!='.')continue;const x=c*S+1.5,z=r*S+1.5;if(i%4===0){cyl(.42,1.05,rustM,x,.53,z,world);cyl(.44,.08,darkM,x,.18,z,world);cyl(.44,.08,darkM,x,.9,z,world)}else if(i%4===1){for(let k=0;k<3;k++)mesh(.78,.13,.25,woodM,x,.18+k*.16,z+(k-1)*.28,world);for(let k of [-1,1])mesh(.1,.65,.12,trimM,x+k*.32,.34,z,world)}else if(i%4===2){for(let k=0;k<4;k++)mesh(.78,.2,.25,wallM,x,.1+k*.18,z+(k-1.5)*.2,world)}else{mesh(.95,.65,.8,woodM,x,.33,z,world);for(let k=0;k<5;k++)mesh(.035,.68,.04,trimM,x-.38+k*.19,.34,z-.42,world)}}
// painted lane markings and site borders
const paint=new THREE.MeshBasicMaterial({color:0xd9c28b,transparent:true,opacity:.42});for(let r=2;r<15;r+=3)for(let c=2;c<15;c+=1){if(MAP[r]?.[c]=='.'&&MAP[r]?.[c+1]=='.'){const m=mesh(.75,.012,.055,paint,c*S+1.5,.012,r*S+1.5,world);m.castShadow=false}}
for(const key of ['A','B'])for(const [x,z] of sites[key]){const ring=new THREE.Mesh(new THREE.RingGeometry(1.28,1.42,48),new THREE.MeshBasicMaterial({color:key==='A'?0xe59a36:0x3ca8e4,transparent:true,opacity:.65,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.035,z);world.add(ring)}
}
function layeredShot(id){if(!AC)return;const now=AC.currentTime;const mk=(freq,dur,gain,type='sine',detune=0)=>{const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.22),now+dur);o.detune.value=detune;v.gain.setValueAtTime(gain,now);v.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(v);v.connect(AC.destination);o.start(now);o.stop(now+dur)};
mk(id===6?48:75,.22,.22,'sine');mk(id===6?1450:850,.055,.11,'square');const n=AC.createBuffer(1,AC.sampleRate*.16|0,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length);const src=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();src.buffer=n;filter.type='highpass';filter.frequency.value=900;gain.gain.setValueAtTime(.12,now);gain.gain.exponentialRampToValueAtTime(.001,now+.16);src.connect(filter);filter.connect(gain);gain.connect(AC.destination);src.start(now);
}
function casing(){const m=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.075,8),new THREE.MeshStandardMaterial({color:0xc49a45,metalness:.8,roughness:.22}));m.rotation.z=Math.PI/2;m.position.copy(cam.position);m.position.add(new THREE.Vector3(.34,-.18,-.42).applyQuaternion(cam.quaternion));scene.add(m);fx.push({m,life:1.4,v:[(R()-.5)*2,1.8+R(),(R()-.5)*2],spin:true})}
// add recoil impulse, muzzle glow, ejecting casings and casing material response
const oldFire=fire;fire=function(p){const before=p.cd;oldFire(p);if(p===me&&p.cd!==before){const id=p.guns[p.slot]?.id||0;if(id){layeredShot(id);casing();recoilVel+=.055+(id===6?.08:0);shotFlash=.08;}}};
// Better hit response: brief hit confirmation, tagging and non-instant model fall.
const oldDamage=damage;damage=function(q,dmg,by,how,head){if(!q.alive)return;oldDamage(q,dmg,by,how,head);if(q!==me&&q.alive){q.tagged=.22;q.tagSlow=.62;q.hitPulse=.18;if(head){q.headKick=.24;particle(q.x,q.y+1.7,q.z,0xffc46b,8,2,.22,.035)}else particle(q.x,q.y+1.05,q.z,0xb7c8cf,4,1.2,.18,.025)}if(by===me&&how){$('msg').textContent=head?'✦ ПОПАДАНИЕ В ГОЛОВУ':'ПОПАДАНИЕ';msgT=T+.22;snd(head?1750:420,.09,.3,1,q)}};
// Rebuild the viewmodel with team accents after a skin/team change.
const oldSelect=select;select=function(s){oldSelect(s);if(me&&me.alive)viewModel()};
// Bomb urgency: escalating synthetic pulse in final ten seconds.
let lastBombBeep=0;const oldUpdate=update;update=function(dt){oldUpdate(dt);if(bomb&&!bomb.done&&bomb.t<=10&&bomb.t>0){const pulse=Math.max(.13,bomb.t/22);if(T-lastBombBeep>pulse){lastBombBeep=T;snd(1050+bomb.t*55,.12,.24,0,bomb);if(bomb.t<4)snd(95,.18,.12,0,bomb)}}if(inspectLeft>0)inspectLeft=Math.max(0,inspectLeft-dt);recoilVel*=Math.pow(.08,dt);recoil+=recoilVel;recoil*=Math.pow(.025,dt);landKick*=Math.pow(.04,dt)};


// === META PROFILE, CASES, INVENTORY AND 3D LOBBY ===
const SAVE_KEY='saltFrontier_profile_v1';
const RARITIES=[
 {id:'blue',name:'АРМЕЙСКОЕ',color:'#62a7ff',weight:50,value:90},
 {id:'purple',name:'ЗАПРЕЩЕННОЕ',color:'#b37aff',weight:30,value:180},
 {id:'pink',name:'ЗАСЕКРЕЧЕННОЕ',color:'#f06ab9',weight:14,value:420},
 {id:'red',name:'ТАЙНОЕ',color:'#ff5757',weight:5,value:950},
 {id:'gold',name:'РЕДКОЕ ОСОБОЕ',color:'#f2c75c',weight:1,value:2400}
];
const SKIN_POOL=[
 ['Пыльный след',0,1],['Сухой песок',1,1],['Солевой налёт',2,1],['Старая гравировка',3,1],['Полевой камуфляж',4,1],
 ['Янтарная линия',1,1],['Ржавый импульс',2,1],['Городской шум',3,1],['Лазурный разряд',4,1],['Северное сияние',4,2],
 ['Красная зона',2,2],['Глубокий космос',4,3],['Чёрный протокол',0,4],['Золотой рубеж',2,5],['Клинок «Соляной шторм»',4,6]
];
const CASES=[
 {id:'salt',name:'Соляной кейс',price:450,desc:'Базовая коллекция оперативника.'},
 {id:'amber',name:'Янтарный удар',price:900,desc:'Тёплые оттенки, агрессивные узоры.'},
 {id:'azure',name:'Лазурный шторм',price:1250,desc:'Холодные покрытия и электрические акценты.'},
 {id:'smuggle',name:'Контрабанда',price:1800,desc:'Редкие находки с закрытых складов.'}
];
let profile={credits:2500,inventory:[],matches:0,wins:0,kills:0,mvp:0};let activeCase=null,caseBusy=false,caseWinner=null,inventoryNewest=true,selectedMode='bomb',selectedSide=0,profileMatchPaid=false;
function loadProfile(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(d&&typeof d==='object'){profile={...profile,...d};if(!Array.isArray(profile.inventory))profile.inventory=[];if(!Number.isFinite(profile.credits))profile.credits=2500;if(d.equippedByWeapon&&typeof d.equippedByWeapon==='object')equippedByWeapon=d.equippedByWeapon}}catch(e){console.warn('Profile save could not be loaded',e)}}
function saveProfile(){try{profile.equippedByWeapon=equippedByWeapon;localStorage.setItem(SAVE_KEY,JSON.stringify(profile))}catch(e){console.warn('Profile save failed',e)}}
function refreshCredits(){ $('creditValue').textContent=profile.credits.toLocaleString('ru-RU');$('profileCredits').textContent=profile.credits.toLocaleString('ru-RU');$('profileItems').textContent=profile.inventory.length;$('profileMatches').textContent=profile.matches }
function ensureAudio(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}if(AC&&AC.state==='suspended')AC.resume()}
function uiTone(f=700,d=.06,v=.09){ensureAudio();if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(50,f*.55),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}
function showPage(id){document.querySelectorAll('.l-page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.l-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));if(id==='inventoryPage')renderInventory();if(id==='profilePage')refreshCredits();uiTone(560,.045)}
document.querySelectorAll('.l-tabs button').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
function buildLobbyMaps(){const host=$('lobbyMaps');host.innerHTML='';MAPS.forEach((m,i)=>{const b=document.createElement('button');b.className='l-btn secondary';b.textContent=m.n;b.style.borderColor=i===mapId?'#ff9d00':'';b.onclick=()=>{mapId=i;loadMap(i);$('chosenMapName').textContent=m.n;$('chosenMapDesc').textContent=['Узкие коридоры, центральный проход и две площадки.','Сложные прострелы, контейнеры и тёмные проходы.','Открытые линии огня и плотная сеть укрытий.'][i];buildLobbyMaps();uiTone(640)};host.append(b)})}
buildLobbyMaps();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{selectedMode=b.dataset.mode;document.querySelectorAll('[data-mode-card]').forEach(c=>c.classList.toggle('selected',c.dataset.modeCard===selectedMode));uiTone(620)});
document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{selectedSide=+b.dataset.side;$('chosenSideName').textContent=selectedSide?'Лазурь':'Янтарь';document.querySelectorAll('[data-side]').forEach(x=>x.classList.toggle('secondary',x!==b));previewTeam(selectedSide);uiTone(720)});
function rarityForRoll(){const n=R()*100;let a=0;for(const r of RARITIES){a+=r.weight;if(n<a)return r}return RARITIES[0]}
function chooseSkin(caseId,rarity){let pool=SKIN_POOL.filter(x=>caseId==='amber'?x[1]===1:caseId==='azure'?x[1]===2:caseId==='smuggle'?x[1]>=3:true);if(!pool.length)pool=SKIN_POOL;let item=pool[(R()*pool.length)|0];if(rarity.id==='gold')item=SKIN_POOL[14];else if(rarity.id==='red')item=SKIN_POOL[(R()*3|0)+11];else if(rarity.id==='pink')item=SKIN_POOL[(R()*3|0)+8];return item}
function wearName(){const a=['Прямо с завода','Немного поношенное','После полевых испытаний','Поношенное','Закалённое в боях'];return a[Math.min(4,Math.floor(Math.pow(R(),.72)*5))]}
function createDrop(caseId,forcedRarity){const rarity=forcedRarity||rarityForRoll(),skinData=chooseSkin(caseId,rarity),wear=wearName(),weapon=skinData[2]===6?'Клинок':(W[skinData[2]]?W[skinData[2]][0]:'П-9');return{id:'drop_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),name:skinData[0],skin:skinData[1],weapon:weapon,weaponId:skinData[2]===6?0:Math.max(1,Math.min(6,skinData[2]||1)),rarity:rarity.id,rarityName:rarity.name,rarityColor:rarity.color,wear,statTrak:R()<.12?Math.floor(R()*80)+1:0,created:Date.now(),sell:Math.max(35,Math.round(rarity.value*(.8+R()*.4)))} }
function renderCases(){const host=$('caseGrid');host.innerHTML='';CASES.forEach(c=>{const el=document.createElement('article');el.className='l-card l-case';el.innerHTML=`<div><div class="case-icon">▣</div><span class="l-pill">SUPPLY CASE</span><h3>${c.name}</h3><p>${c.desc}</p></div><div class="l-row"><b style="color:#ffc15c">${c.price.toLocaleString('ru-RU')} CR</b><button ${profile.credits<c.price?'disabled':''}>ОТКРЫТЬ</button></div>`;el.querySelector('button').onclick=()=>openCase(c.id);host.append(el)})}
function renderInventory(){const host=$('inventoryGrid');host.innerHTML='';const list=[...profile.inventory].sort((a,b)=>inventoryNewest?b.created-a.created:a.created-b.created);$('inventoryCount').textContent=`${list.length} ПРЕДМЕТОВ`;if(!list.length){host.innerHTML='<div class="l-empty">Инвентарь пока пуст. Открой первый кейс, чтобы получить свой первый скин.</div>';return}list.forEach(item=>{const el=document.createElement('article');el.className=`l-item rarity-${item.rarity}`;const equipped=equippedByWeapon[item.weaponId]===item.skin;el.innerHTML=`<div class="weapon-art">${item.weaponId===0?'✦':'⌁'}　${item.weapon}</div><span class="rarity-label" style="color:${item.rarityColor}">${item.rarityName}</span><h4>${item.name}</h4><small>${item.wear}${item.statTrak?' · StatTrak™ '+item.statTrak:''}</small><small>Оружие: ${item.weapon}</small><div class="l-row" style="margin-top:auto"><button class="l-btn ${equipped?'secondary':''}" ${equipped?'disabled':''}>${equipped?'ЭКИПИРОВАНО':'ЭКИПИРОВАТЬ'}</button><button class="l-btn secondary">ПРОДАТЬ · ${item.sell} CR</button></div>`;const [equipBtn,sellBtn]=el.querySelectorAll('button');equipBtn.onclick=()=>{equippedByWeapon[item.weaponId]=item.skin;skin=item.skin;saveProfile();renderInventory();viewModel();previewWeaponSkin();uiTone(900,.09)};sellBtn.onclick=()=>{profile.credits+=item.sell;profile.inventory=profile.inventory.filter(x=>x.id!==item.id);saveProfile();refreshCredits();renderInventory();renderCases();uiTone(360,.12)};host.append(el)})}
$('sortInventory').onclick=()=>{inventoryNewest=!inventoryNewest;$('sortInventory').textContent=inventoryNewest?'СНАЧАЛА НОВЫЕ':'СНАЧАЛА СТАРЫЕ';renderInventory()};
function renderCaseTrack(winner){const track=$('caseTrack');track.innerHTML='';const entries=[];for(let i=0;i<24;i++){const r=i===18?{id:winner.rarity,name:winner.rarityName,color:winner.rarityColor}:rarityForRoll(),skin=i===18?winner:chooseSkin(activeCase.id,r);entries.push({r,skin})}entries.forEach((x,i)=>{const cell=document.createElement('div');cell.className='case-cell';cell.style.borderColor=x.r.color;cell.innerHTML=`<span style="color:${x.r.color};font-size:9px">${x.r.name}</span><strong>${x.skin[0]||x.skin.name}</strong><small>${i===18?'':`#${String(i+1).padStart(2,'0')}`}</small>`;track.append(cell)});track.style.transition='none';track.style.transform='translateX(0px)';return track}
function openCase(id){const c=CASES.find(x=>x.id===id);if(!c||caseBusy||profile.credits<c.price)return;ensureAudio();profile.credits-=c.price;saveProfile();refreshCredits();activeCase=c;caseWinner=createDrop(id);rollCharm();$('caseModalTitle').textContent=c.name.toUpperCase();$('caseResult').textContent='';$('caseStatus').textContent='Контейнер запущен. Определяется содержимое…';$('caseOpenButton').disabled=true;$('caseOpenButton').textContent='ОТКРЫВАЕТСЯ…';$('caseModal').classList.add('open');caseBusy=true;const track=renderCaseTrack(caseWinner);requestAnimationFrame(()=>requestAnimationFrame(()=>{const cell=track.querySelectorAll('.case-cell')[18],wrap=$('caseTrack').parentElement,center=wrap.clientWidth/2,offset=cell.offsetLeft+cell.offsetWidth/2-center;track.style.transition='transform 6.2s cubic-bezier(.08,.72,.12,1)';track.style.transform=`translateX(${-offset}px)`;let clicks=0;const clickTimer=setInterval(()=>{if(!caseBusy){clearInterval(clickTimer);return}uiTone(420+(clicks%4)*90,.025,.035);clicks++},115);setTimeout(()=>{clearInterval(clickTimer);profile.inventory.unshift(caseWinner);profile.kills=profile.kills||0;saveProfile();refreshCredits();$('caseStatus').textContent='ПРЕДМЕТ ПОЛУЧЕН';$('caseResult').innerHTML=`<span style="color:${caseWinner.rarityColor}">${caseWinner.rarityName}</span> · ${caseWinner.name}`;$('caseOpenButton').disabled=false;$('caseOpenButton').textContent='ЕЩЁ ОДИН КЕЙС';caseBusy=false;renderCases();renderInventory();uiTone(1050,.2,.12)},6350)}))}
$('caseOpenButton').onclick=()=>{if(caseBusy)return;if(activeCase){$('caseModal').classList.remove('open');openCase(activeCase.id)}};$('caseCloseButton').onclick=()=>{if(caseBusy)return;$('caseModal').classList.remove('open');renderCases();uiTone(300,.05)};
// A small stage outside the playable map keeps the lobby operator clear of combat geometry.
const previewRoot=new THREE.Group();scene.add(previewRoot);const previewActor=makeActor(0);previewRoot.add(previewActor.mesh);previewRoot.position.set(90,0,90);previewActor.mesh.position.set(0,0,0);previewActor.mesh.rotation.y=-.35;previewActor.team=0;
const stage=new THREE.Mesh(new THREE.CylinderGeometry(1.8,2.1,.22,48),new THREE.MeshStandardMaterial({color:0x182b34,metalness:.65,roughness:.35}));stage.position.set(90,-.11,90);scene.add(stage);const stageRing=new THREE.Mesh(new THREE.TorusGeometry(1.92,.025,8,64),new THREE.MeshBasicMaterial({color:0xff9d00}));stageRing.rotation.x=Math.PI/2;stageRing.position.set(90,.02,90);scene.add(stageRing);
const previewGun=new THREE.Group();previewRoot.add(previewGun);function buildPreviewGun(){previewGun.clear();const metal=new THREE.MeshStandardMaterial({color:0x202a30,metalness:.8,roughness:.27}),paint=new THREE.MeshStandardMaterial({color:0xd18a31,metalness:.45,roughness:.32});const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.95),paint);body.position.set(.32,1.23,-.34);previewGun.add(body);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.62,12),metal);barrel.rotation.x=Math.PI/2;barrel.position.set(.32,1.24,-1.02);previewGun.add(barrel);const stock=new THREE.Mesh(new THREE.BoxGeometry(.14,.2,.32),metal);stock.position.set(.32,1.2,.28);previewGun.add(stock);const mag=new THREE.Mesh(new THREE.BoxGeometry(.12,.32,.16),metal);mag.position.set(.32,.98,-.35);mag.rotation.x=-.12;previewGun.add(mag);const optic=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.18),metal);optic.position.set(.32,1.38,-.32);previewGun.add(optic)}buildPreviewGun();
function previewTeam(team){previewActor.team=team;previewActor.skin.color.set(team?0x2a9db0:0xc98a2b);previewRoot.traverse(o=>{if(o.material&&o.material.color){const c=o.material.color.getHex();if(c===0xd18a31)o.material.color.set(team?0x258dc0:0xd18a31);if(c===0xd28a2f)o.material.color.set(team?0x319bc4:0xd28a2f)}});stageRing.material.color.set(team?0x00d2ff:0xff9d00)}
function previewWeaponSkin(){const sid=Object.values(equippedByWeapon)[0];if(sid==null)return;const palette=SKINS[sid]||SKINS[0];previewGun.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.position.y>1.1)o.material=new THREE.MeshStandardMaterial({color:palette[1],metalness:palette[3],roughness:palette[4]})})}
let previewYaw=-.35,previewDrag=false,previewLastX=0;$('lobby').addEventListener('pointerdown',e=>{if($('lobby').style.display==='none'||e.target.closest('button')||e.target.closest('.l-card'))return;previewDrag=true;previewLastX=e.clientX});window.addEventListener('pointerup',()=>previewDrag=false);window.addEventListener('pointermove',e=>{if(previewDrag){previewYaw+=(e.clientX-previewLastX)*.008;previewLastX=e.clientX;previewRoot.rotation.y=previewYaw}});let previewCameraRadius=6.2;
$('launchMatch').onclick=()=>{ensureAudio();side=selectedSide;AC=AC||new (window.AudioContext||window.webkitAudioContext)();$('lobby').style.display='none';$('lobbyPreviewHint').style.display='none';profileMatchPaid=false;saveProfile();actors.forEach(p=>{reset(p);p.money=800;p.k=0;p.d=0;p.as=0});round=0;score=[0,0];startRound();viewModel();paused=true;lock();uiTone(850,.12)};
loadProfile();refreshCredits();renderCases();renderInventory();
// The legacy start overlay is superseded by the release lobby, while remaining in the DOM for backwards compatibility.
phase='menu';paused=true;

let last=performance.now(),stepT=0;const rc=$('radar').getContext('2d');
function update(dt){T+=dt;timer-=dt;prog=0;
if(timer<0){if(phase=='freeze'){phase='live';timer=115;closeShop()}else if(phase=='live'&&!bomb)endRound(1,'время вышло');else if(phase=='end')startRound()}
actors.forEach(p=>{if(!p.alive){if(selectedMode==='dm'&&T>=(p.respawnAt||0)){const sp=spawns[p.team][(R()*spawns[p.team].length)|0];resetActorForSpawn(p,sp[0],sp[1],p.team?Math.PI:0);p.respawnAt=0;Object.values(p.guns).forEach(g=>{g.mag=W[g.id][4];g.res=g.mag*3})}else return}p.cd-=dt;p.blind-=dt;p.tagged=Math.max(0,(p.tagged||0)-dt);p.headKick=Math.max(0,(p.headKick||0)-dt);if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;const g=p.guns[p.slot],n=Math.min(W[g.id][4]-g.mag,g.res);g.mag+=n;g.res-=n}}
if(p.cd<-.15)p.spray=0;if(p.bot&&phase=='live')bot(p,dt)});
if(me.alive){me.duck=keys.KeyC||keys.ControlLeft;me.walk=keys.ShiftLeft;
let f=(keys.KeyW?1:0)-(keys.KeyS?1:0)+joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;if(phase=='freeze')f=r=0;
const base=(me.slot<4?W[me.guns[me.slot].id][7]:6)*(me.duck?.45:me.walk?.55:1),s=Math.sin(me.yaw),c=Math.cos(me.yaw),len=Math.max(1,Math.hypot(f,r)),tx=(-s*f+c*r)/len*base,tz=(-c*f-s*r)/len*base;me.vx=me.vx||0;me.vz=me.vz||0;const accel=(f||r)?(f*me.vx+r*me.vz<-.1?34:18):12;me.vx=THREE.MathUtils.damp(me.vx,tx,accel,dt);me.vz=THREE.MathUtils.damp(me.vz,tz,accel,dt);me.moving=Math.hypot(me.vx,me.vz)>.35;const wasY=me.y,wasVy=me.vy;move(me,me.vx*dt,me.vz*dt,dt);if(wasY>.15&&me.y===0&&wasVy<-.5)landKick=Math.min(.12,Math.abs(wasVy)*.012);if(keys.Space&&me.vy==0&&phase!='freeze')me.vy=6.4;
if(me.moving){bob+=dt*10;stepT-=dt;if(stepT<0&&!me.walk&&!me.duck){stepT=.35;const mark=MAP[me.z/S|0][me.x/S|0];const foot=mapId===1?[52,.09,.18,1]:mapId===2?[158,.075,.14,1]:('AB'.includes(mark)?[238,.065,.12,1]:[118,.075,.12,1]);snd(foot[0]+R()*18,foot[1],foot[2],foot[3],me);actors.forEach(q=>{if(q.bot&&q.team!=me.team&&!bomb&&Math.hypot(q.x-me.x,q.z-me.z)<12){q.heard=[me.x,me.z];q.path=[]}})}}
if(down&&me.slot<3&&me.guns[me.slot]&&W[me.guns[me.slot].id][8]&&phase!='freeze')fire(me);
if(phase=='live'&&keys.KeyE){if(!work(me,dt))me.work=0}else me.work=0}
if(bomb&&!bomb.done&&phase=='live'&&selectedMode!=='dm'){bomb.t-=dt;bomb.beep-=dt;if(bomb.beep<0){bomb.beep=Math.max(.12,bomb.t/40);snd(1500,.08,.25,0,bomb)}
if(bomb.t<0){bomb.done=true;particle(bomb.x,1,bomb.z,0xff7722,80,18,1.2,.3);snd(50,2,.8,1);actors.forEach(q=>{if(Math.hypot(q.x-bomb.x,q.z-bomb.z)<12)damage(q,200,null,{name:'Заряд'})});endRound(0,'заряд взорван')}}
if(phase=='live'&&selectedMode!=='dm'){const alive=t=>actors.some(p=>p.alive&&p.team==t);if(!alive(1))endRound(0,'защита уничтожена');else if(!alive(0)&&!bomb)endRound(1,'атака уничтожена')}
for(let i=nades.length;i--;){const n=nades[i];n.t-=dt;n.v[1]-=14*dt;for(let j=0;j<3;j++){const old=n.pos[j];n.pos[j]+=n.v[j]*dt;if(inside(n.pos)){n.pos[j]=old;n.v=n.v.map((v,k)=>k==j?-v*.45:v*.8)}}n.mesh.position.set(...n.pos);if(n.t<0){nades.splice(i,1);explode(n)}}
[smokes,fires].forEach((list,k)=>{for(let i=list.length;i--;){const s=list[i];s.life-=dt;if(k)actors.forEach(q=>{if(Math.abs(q.y-(s.y||0))<.8&&Math.hypot(q.x-s.x,q.z-s.z)<2.5)damage(q,22*dt,s.p,{name:'Огонь'})});if(s.life<0){scene.remove(s.mesh);list.splice(i,1)}}});
for(let i=fx.length;i--;){const f=fx[i];f.life-=dt;f.v[1]-=9*dt;f.m.rotation.x+=dt*14;f.m.rotation.z+=dt*9;['x','y','z'].forEach((a,j)=>f.m.position[a]+=f.v[j]*dt);if(f.life<0){scene.remove(f.m);fx.splice(i,1)}}}
const _scratchSpectate=new THREE.Vector3();
function draw(){const g=me.guns?.[me.slot]||me.guns?.[2]||{id:0,mag:0,res:0};
actors.forEach(p=>{p.mesh.visible=true;p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.y=p.yaw;p.mesh.rotation.z=p.fall?THREE.MathUtils.lerp(p.mesh.rotation.z,Math.PI/2,Math.min(1,dtSafe()*3)):0;p.mesh.scale.y=p.duck?.78:1;p.legs.forEach((l,i)=>l.rotation.x=p.moving&&p.alive?Math.sin(T*10+i*Math.PI)*.6:0);p.arms?.forEach((a,i)=>a.rotation.x=p.alive&&p.moving?Math.sin(T*9+i)*.08:0)});
if(me.alive){const y=me.y+(me.duck?1.1:1.65);me.camY=THREE.MathUtils.lerp(me.camY||y,y,.3);cam.position.set(me.x,me.camY,me.z);cam.rotation.set(me.pitch+recoil*.12,me.yaw,0);cam.rotation.z=moveTilt+recoil*.08;cam.position.y+=landKick+Math.sin(bob)*(.006+(me.duck?.004:0))}
else deathCamera();
const fov=[75,35,15][zoom];if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}
vm.visible=me.alive&&!zoom;vm.position.z*=.85;vm.position.x=me.moving?Math.sin(bob)*.018:0;vm.position.y=me.moving?Math.abs(Math.cos(bob))*.016:0;moveTilt=THREE.MathUtils.damp(moveTilt,((keys.KeyA?1:0)-(keys.KeyD?1:0))*.055+(me.duck?.035:0),8,1/60);vm.rotation.z+=moveTilt+recoil*.7;vm.rotation.x-=recoil*.9;vm.position.y-=recoil*.22;if(inspectLeft>0){inspectPhase+=.045;vm.rotation.z+=Math.sin(inspectPhase*2)*.18;vm.rotation.x+=Math.sin(inspectPhase)*.3;vm.position.y+=Math.sin(inspectPhase)*.08;vm.position.x+=Math.cos(inspectPhase*.7)*.08}swx*=.85;swy*=.85;const k=me.reload>0&&mag?Math.sin(Math.PI*(1-me.reload/W[me.guns[me.slot].id][12])):0;if(mag)mag.position.y=mag.y0-k*.3;
vm.position.x+=swx;vm.position.y+=swy;vm.rotation.set(-k*.35+vm.position.z*1.5,swx*2,k*.4);flashMesh.visible=vm.visible&&muzzle.intensity>1;muzzle.intensity*=.6;
$('flash').style.opacity=me.alive?Math.max(0,Math.min(1,me.blind/1.5)):0;
const gap=crossSize+(crossStyle==='dynamic'?(me.moving?Math.hypot(me.vx||0,me.vz||0)*1.2:0)+(me.spray||0)*1.8+(me.y>.05?5:0):0);[...$('cross').querySelectorAll('i')].forEach((e,i)=>{e.style.background=crossColor;e.style.width=i<2?'8px':'2px';e.style.height=i<2?'2px':'8px';e.style.margin=i<2?`-1px 0 0 ${i?gap:-gap-8}px`:`${i===2?-gap-8:gap}px 0 0 -1px`});$('crossDotEl').style.display=crossDot?'block':'none';$('crossDotEl').style.background=crossColor;
const t=Math.max(0,Math.ceil(bomb?bomb.t:timer)),icons=sq=>actors.filter(p=>p.squad==sq).map(p=>p.alive?'●':'○').join('');
$('top').textContent=`${icons(0)}  Мы ${score[0]}   ${bomb?'⚠ ':''}${t/60|0}:${String(t%60).padStart(2,'0')}   ${score[1]} Они  ${icons(1)}\nРаунд ${round}: вы за ${me.team?'Лазурь':'Янтарь'}`;
$('hp').textContent=`✚ ${Math.max(0,me.hp|0)}   ⛨ ${me.armor|0}${me.helmet?' шлем':''}${me.kit?' щипцы':''}\n$${me.money}${carrier==me?'  ▣ заряд':''}`;
$('gun').textContent=(me.slot==4?(NADES[me.nades?.[me.ni]]?.[0]||'Граната'):`${W[g.id][0]}  ${g.id?g.mag+' / '+g.res:'∞'}`)+`\n${[1,2,3].map(s=>me.guns[s]?s+' '+W[me.guns[s].id][0]:'').join('  ')}  4 ×${me.nades.length}`;
if(prog)say('▮'.repeat(prog*20|0).padEnd(20,'▯'),.1);if(T>msgT&&!paused)$('msg').textContent='';
$('tab').style.display=keys.Tab?'block':'none';if(keys.Tab)$('tab').textContent='Игрок            У / С / П     $      пинг\n'+[...actors].sort((a,b)=>a.squad-b.squad||b.k-a.k).map(p=>`${p.name.padEnd(14)} ${p.k} / ${p.d} / ${p.as}   ${p.squad?'—':'$'+p.money}   ${p.bot?'бот':0}`).join('\n');
rc.clearRect(0,0,200,200);rc.save();rc.beginPath();rc.arc(100,100,100,0,7);rc.clip();
const f=me.alive?me:{x:cam.position.x,z:cam.position.z,yaw:cam.rotation.y};rc.translate(100,100);rc.rotate(f.yaw);rc.scale(5,5);rc.translate(-f.x,-f.z);
MAP.forEach((row,r)=>[...row].forEach((ch,c)=>{rc.fillStyle=ch=='#'?'#60757c':'cC'.includes(ch)?'#a07a4c':ch=='h'?'#5c5038':ch=='A'?'#7a4a20':ch=='B'?'#20507a':'#1c3238';rc.fillRect(c*3,r*3,3.05,3.05)}));
const dot=(x,z,col,r=.8)=>{rc.fillStyle=col;rc.beginPath();rc.arc(x,z,r,0,7);rc.fill()};
actors.forEach(p=>{if(!p.alive||!(p.team==me.team||p.spot>T))return;const col=p==me?'#fff':p.team==me.team?'#5f8':'#f44';dot(p.x,p.z,col);rc.strokeStyle=col;rc.lineWidth=.3;rc.beginPath();rc.moveTo(p.x,p.z);rc.lineTo(p.x-Math.sin(p.yaw)*2,p.z-Math.cos(p.yaw)*2);rc.stroke()});
if(bomb)dot(bomb.x,bomb.z,'#ff0',1.1);
for(const k in sites){rc.save();rc.translate(sites[k][0][0]+1.5,sites[k][0][1]+1.5);rc.rotate(-f.yaw);rc.fillStyle='#fff';rc.font='bold 3.5px Verdana';rc.fillText(k,-1.2,1.2);rc.restore()}
rc.restore()}
reset(me);
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(phase!='menu'){if(!paused&&phase!='over')update(dt);draw()}else{previewRoot.position.set(90,0,90);previewRoot.rotation.y=previewYaw+Math.sin(now/2600)*.035;previewActor.mesh.position.y=Math.sin(now/900)*.018;previewActor.mesh.rotation.y=previewRoot.rotation.y;previewActor.mesh.rotation.x=0;previewActor.mesh.rotation.z=0;const a=now/10000;cam.position.set(90+Math.cos(a)*previewCameraRadius,3.0+Math.sin(now/2200)*.12,90+Math.sin(a)*previewCameraRadius);cam.lookAt(90,1.05,90);vm.visible=false}renderer.render(scene,cam)})(last);

installWeaponFixes();

;
// ===== Большие карты: здания в два этажа, стёкла, навигация по этажам =====
const N=29,LAYOUTS=[
{b:[[3,8,5,4],[12,8,5,4],[21,8,5,4],[3,17,5,4],[12,17,5,4],[21,17,5,4]],c:[[9,4],[19,4],[5,5],[23,4],[10,14],[18,14],[2,14],[26,14],[14,14],[7,23],[21,23],[14,5]]},
{b:[[3,8,6,5],[11,13,7,4],[20,8,6,5],[4,19,5,4],[20,19,5,4]],c:[[13,6],[15,6],[10,4],[18,4],[5,4],[23,5],[2,16],[26,16],[10,21],[18,21],[14,20],[14,9],[10,11],[18,11]]},
{b:[[4,9,5,4],[20,9,5,4],[7,17,5,4],[17,17,5,4]],c:[[13,8],[15,8],[14,11],[13,14],[14,14],[15,14],[2,9],[26,9],[3,22],[25,22],[10,6],[18,6],[5,4],[23,4],[14,21],[11,12],[17,12]]}];
const buckets=new Map(),glass=[],NAV=new Map();
;loadMap=function(i){const d=MAPS[i],L=LAYOUTS[i],g=[...Array(N)].map((_,r)=>[...Array(N)].map((_,c)=>!r||!c||r==N-1||c==N-1?'#':'.'));
const fill=(c,r,w,h,ch)=>{for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++)g[y][x]=ch};
L.b.forEach(b=>fill(b[0],b[1],b[2],b[3],'h'));L.c.forEach(([c,r],k)=>g[r][c]=k%3?'c':'C');
fill(3,2,4,3,'A');fill(22,2,4,3,'B');fill(13,2,3,2,'D');fill(13,25,3,2,'T');g[4][5]='c';g[3][23]='c';
world.clear();boxes.length=spawns[0].length=spawns[1].length=sites.A.length=sites.B.length=glass.length=0;
scene.background=new THREE.Color(d.sky);scene.fog.color.set(d.sky);scene.fog.near=45;scene.fog.far=160;wallM.color.set(d.wall);groundM.color.set(d.ground);
const batches=new Map(),add=(m,w,h,dp,x,y,z)=>{(batches.get(m)||batches.set(m,[]).get(m)).push([w,h,dp,x,y,z])};
const solid=(m,x0,y0,z0,x1,y1,z1,extra)=>{add(m,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);boxes.push({a:[x0,y0,z0],b:[x1,y1,z1],...extra})};
mesh(N*S,1,N*S,groundM,N*S/2,-.5,N*S/2,world);
g.forEach((row,r)=>row.forEach((ch,c)=>{const x=c*S+1.5,z=r*S+1.5;
if(ch=='#')solid(wallM,x-1.5,0,z-1.5,x+1.5,5,z+1.5);
if(ch=='c'||ch=='C'){const h=ch=='c'?1.1:2.2;solid(woodM,x-1,0,z-1,x+1,h,z+1,{wood:true});add(trimM,2.05,.12,2.05,x,h,z)}
if(ch=='T')spawns[0].push([x,z]);if(ch=='D')spawns[1].push([x,z]);if(sites[ch]){sites[ch].push([x,z]);mesh(2.8,.02,2.8,mat({color:ch=='A'?0xd9822b:0x2b8fd9,transparent:true,opacity:.35}),x,.02,z,world)}}));
const pane=new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.3,metalness:.5,roughness:.1,depthWrite:false});
// стена вдоль ребра клетки: t — вдоль, q — поперёк
const edge=(hor,x,z,y0,type)=>{const part=(m,t0,t1,a,b,th=.2,extra)=>hor?solid(m,x+t0,a,z-th,x+t1,b,z+th,extra):solid(m,x-th,a,z+t0,x+th,b,z+t1,extra);
if(type=='wall')return part(wallM,-1.5,1.5,y0,y0+3.4);
part(wallM,-1.5,-1.1,y0,y0+3.4);part(wallM,1.1,1.5,y0,y0+3.4);part(wallM,-1.1,1.1,y0+(type=='door'?2.7:2.4),y0+3.4);
if(type=='door')return;part(wallM,-1.1,1.1,y0,y0+1);
const v=new THREE.Mesh(new THREE.BoxGeometry(hor?2.2:.05,1.4,hor?.05:2.2),pane);v.position.set(x,y0+1.7,z);world.add(v);
const box={a:[hor?x-1.1:x-.05,y0+1,hor?z-.05:z-1.1],b:[hor?x+1.1:x+.05,y0+2.4,hor?z+.05:z+1.1],glass:true,mesh:v};box.a0=box.a[1];box.b0=box.b[1];boxes.push(box);glass.push(box)};
L.b.forEach(([c,r,w,h])=>{for(const y0 of[0,3.4]){
for(let k=0;k<w;k++){const x=(c+k)*S+1.5;edge(true,x,r*S,y0,y0&&k%2?'window':'wall');edge(true,x,(r+h)*S,y0,!y0&&(k==1||k==3)?'door':k%2==(y0?1:0)?'window':'wall')}
for(let k=0;k<h;k++){const z=(r+k)*S+1.5;edge(false,c*S,z,y0,!y0&&k==2?'door':k%2?'window':'wall');edge(false,(c+w)*S,z,y0,!y0&&k==1?'door':k%2==(y0?0:1)?'window':'wall')}}
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(c+x)*S,Z=(r+y)*S;if(!(y==0&&(x==1||x==2)))solid(trimM,X,3.2,Z,X+3,3.4,Z+3);solid(trimM,X,6.4,Z,X+3,6.6,Z+3)}
for(let k=0;k<10;k++){const X=(c+1)*S+k*.6;solid(woodM,X,0,r*S+.2,X+.6,.34*(k+1),r*S+3)}});
decorate(i,{solid,add,g});
for(const[m,list]of batches){const inst=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),m,list.length),o=new THREE.Object3D();
list.forEach(([w,h,dp,x,y,z],n)=>{o.position.set(x,y,z);o.scale.set(w,h,dp);o.updateMatrix();inst.setMatrixAt(n,o.matrix)});inst.castShadow=inst.receiveShadow=true;inst.frustumCulled=false;world.add(inst)}
for(const k in sites){const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d');q.font='bold 110px Verdana';q.fillStyle='#fff';q.textAlign='center';q.fillText(k,64,104);
const p=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));p.rotation.x=-Math.PI/2;p.position.set(sites[k][0][0]+4.5,.05,sites[k][0][1]+3);world.add(p)}
MAP=g.map(r=>r.join(''));
sun.position.set(20,70,25);sun.target.position.set(43,0,43);Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,far:160});sun.shadow.camera.updateProjectionMatrix();
buckets.clear();for(const b of boxes)for(let c=(b.a[0]-.35)/S|0;c<=((b.b[0]+.35)/S|0);c++)for(let r=(b.a[2]-.35)/S|0;r<=((b.b[2]+.35)/S|0);r++){const k=c*100+r;(buckets.get(k)||buckets.set(k,[]).get(k)).push(b)}
buildNav()}
function blockedAt(p){const l=buckets.get((p.x/S|0)*100+(p.z/S|0));if(l)for(let i=0;i<l.length;i++){const b=l[i];if(p.x+.35>b.a[0]&&p.x-.35<b.b[0]&&p.z+.35>b.a[2]&&p.z-.35<b.b[2]&&p.y<b.b[1]-.01&&p.y+1.6>b.a[1])return b}}
function moveAxis(p,k,v){const o=p[k];p[k]+=v;const b=blockedAt(p);if(!b)return;const y=p.y;if(b.b[1]-y<=.4&&p.vy<=0){p.y=b.b[1];if(!blockedAt(p))return;p.y=y}p[k]=o}
;move=function(p,dx,dz,dt){moveAxis(p,'x',dx);moveAxis(p,'z',dz);p.vy-=18*dt;const o=p.y;p.y+=p.vy*dt;const b=blockedAt(p);if(b){p.y=p.vy<0?Math.min(o,b.b[1]):o;p.vy=0}if(p.y<0){p.y=0;p.vy=0}}
// узлы находятся «прогулкой» по реальным коллизиям, поэтому лестницы и этажи учитываются сами
function buildNav(){NAV.clear();const node=(c,r,y)=>{const k=c+','+r+','+Math.round(y*2);let n=NAV.get(k);if(!n){n={c,r,y,x:c*S+1.5,z:r*S+1.5,to:[]};NAV.set(k,n);queue.push(n)}return n},queue=[],f={x:0,y:0,z:0,vy:0};
node(14,25,0);for(let i=0;i<queue.length;i++){const n=queue[i];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const tx=n.x+a*S,tz=n.z+b*S;f.x=n.x;f.z=n.z;f.y=n.y;f.vy=0;
for(let s=0;s<45;s++){const dx=tx-f.x,dz=tz-f.z;if(Math.abs(dx)+Math.abs(dz)<.15)break;move(f,Math.max(-.12,Math.min(.12,dx)),Math.max(-.12,Math.min(.12,dz)),.035)}
if(Math.abs(f.x-tx)+Math.abs(f.z-tz)>.2)continue;for(let s=0;s<30;s++)move(f,0,0,.035);n.to.push(node(n.c+a,n.r+b,f.y))}}}
;route=function(p,tx,tz){const c=p.x/S|0,r=p.z/S|0;let start,best=1e9;for(const n of NAV.values()){const d=Math.abs(n.c-c)+Math.abs(n.r-r)+Math.abs(n.y-p.y);if(d<best){best=d;start=n}}
const tc=tx/S|0,tr=tz/S|0,up=R()<.5,prev=new Map([[start,null]]),q=[start];let goal;
for(let i=0;i<q.length;i++){const n=q[i];if(n.c==tc&&n.r==tr){if(!goal||up&&n.y>goal.y)goal=n;if(!up)break}for(const m of n.to)if(!prev.has(m)){prev.set(m,n);q.push(m)}}
const out=[];for(let n=goal;n&&n!==start;n=prev.get(n))out.unshift([n.x,n.z,n.y]);return out}
const randomSpot=()=>{const all=[...NAV.values()],up=all.filter(n=>n.y>3),l=R()<.5&&up.length?up:all,n=l[R()*l.length|0];return[n.x,n.z]};

// стёкла бьются от выстрела и ножа
function breakGlass(p,range){const o=eye(p),d=[-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)],limit=Math.min(range,wallDist(o,d));
for(const b of glass){const t=b.mesh.visible?slab(o,d,b.a,b.b):1e9;if(t<limit){b.mesh.visible=false;b.a[1]=b.b[1]=-10;particle(...o.map((v,j)=>v+d[j]*t),0xbfefff,14,4,.8,.07);snd(3200,.25,.25,1,p);snd(2300,.35,.15,0,p)}}}
const fireBefore=fire;fire=function(p){const before=p.cd;fireBefore(p);const g=p.guns?.[p.slot];if(g&&p.cd!==before&&p.cd>0)breakGlass(p,g.id?80:2.3)};
const roundBefore=startRound;startRound=function(){for(const b of glass){b.mesh.visible=true;b.a[1]=b.a0;b.b[1]=b.b0}roundBefore()};
// внутри зданий звук получает два глухих отражения
const indoor=q=>q&&q.y<6&&MAP[q.z/S|0]?.[q.x/S|0]==='h';
const sndBefore=snd;snd=function(f,dur,vol=.3,noise=0,pos){sndBefore(f,dur,vol,noise,pos);if(vol>=.1&&indoor(pos||me)){setTimeout(()=>sndBefore(f*.6,dur*1.4,vol*.35,noise,pos),55);setTimeout(()=>sndBefore(f*.4,dur*1.8,vol*.18,noise,pos),125)}};
// ===== Реквизит, ориентиры точек и лестницы на крыши =====
function decorate(i,{solid,add,g}){const M=decorate.M||(decorate.M={red:mat({color:0xa83a2c,metalness:.5,roughness:.6}),blue:mat({color:0x2763a8,metalness:.5,roughness:.55}),rust:rustM,sand:mat({color:0x9c8a62,roughness:1}),salt:mat({color:0xf4f6f8,roughness:.7}),pole:mat({color:0x262d31,metalness:.7}),lamp:mat({color:0xffe0a0,emissive:0xffb347}),plank:woodM,water:mat({color:0x35566a,metalness:.9,roughness:.04,transparent:true,opacity:.75})});
const free_=(x,z)=>g[z/S|0]?.[x/S|0]==='.';
// контейнеры: синие у Б, красные и ржавые у А и на улицах
[[M.red,27,28],[M.blue,54,28],[M.blue,72,3],[M.rust,29,36],[M.rust,54,63]].forEach(([m,x,z])=>{if(!free_(x+3,z+1))return;solid(m,x,0,z,x+6,2.6,z+2.4,{metal:true});for(let k=1;k<12;k++)add(M.pole,.08,2.5,2.48,x+k*.5,1.3,z+1.2)});
// мешки с песком вокруг точек
[[10,17],[20,17],[64,17],[76,17],[39,62],[48,45]].forEach(([x,z])=>{for(let y=0;y<3;y++)for(let k=0;k<4-(y>1);k++)add(M.sand,.72,.3,.6,x+k*.75+(y%2)*.35,.15+y*.3,z);boxes.push({a:[x-.36,0,z-.3],b:[x+3,.9,z+.3]})});
// бочки и трубы
[[7,33],[8,34],[34,22],[52,23],[80,44],[79,45],[33,58],[61,76],[25,75],[45,39]].forEach(([x,z])=>{if(!free_(x,z))return;cyl(.45,1.15,M.rust,x,.58,z,world);cyl(.48,.08,M.pole,x,.9,z,world);boxes.push({a:[x-.45,0,z-.45],b:[x+.45,1.15,z+.45],metal:true})});
for(const z of[3.15,83.85])for(const y of[2.6,3])add(M.rust,81,.18,.18,43.5,y,z);
// фонари
for(const x of[6,27,57,81])for(const z of[20,43,66]){add(M.pole,.16,4.6,.16,x,2.3,z);add(M.pole,.9,.1,.1,x+.4,4.6,z);add(M.lamp,.4,.18,.3,x+.85,4.5,z)}
// строительные леса
for(const[x,z]of[[30,70],[55,18]]){for(const a of[0,3])for(const b of[0,1.6])add(M.pole,.1,5,.1,x+a,2.5,z+b);for(const y of[2.5,4.8])add(M.plank,3.2,.08,1.8,x+1.5,y,z+.8)}
// краны над А и свет точек
for(const[m,col,x,z,dir]of[[M.red,0xff3322,8,5,1],[M.blue,0x2277ff,79,5,-1]]){add(m,.5,12,.5,x,6,z);add(m,9,.4,.4,x+dir*4,11.8,z);add(M.pole,.06,4,.06,x+dir*8,9.8,z);add(m,1,.6,1,x+dir*8,7.6,z);
const l=new THREE.PointLight(col,1.6,26);l.position.set(x+dir*7,6,z+6);world.add(l);for(let k=0;k<3;k++)add(m,.5,.3,.5,x+dir*(2+k*4),.15,18.5)}
if(i==0)for(const[x,z,r]of[[5,48,2.4],[82,58,2],[36,80,3],[50,5,1.8]]){const c=new THREE.Mesh(new THREE.ConeGeometry(r,r*.9,9),M.salt);c.position.set(x,r*.45,z);c.castShadow=true;world.add(c);boxes.push({a:[x-r*.5,0,z-r*.5],b:[x+r*.5,r*.5,z+r*.5]})}
for(const[x,z,r]of[[27,46,1.8],[58,30,1.2],[43,68,2.2],[15,44,1],[70,70,1.6]]){const p=new THREE.Mesh(new THREE.CircleGeometry(r,18),M.water);p.rotation.x=-Math.PI/2;p.position.set(x,.015,z);p.scale.y=.6;world.add(p)}
// таблички
for(const[t,x,z]of[['← A',27,23.75],['B →',60,23.75],['← A',36,50.75],['B →',51,50.75]]){const c=document.createElement('canvas');c.width=256;c.height=96;const q=c.getContext('2d');q.fillStyle=t[0]=='B'?'#1d5fae':'#b23a28';q.fillRect(0,0,256,96);q.fillStyle='#fff';q.font='bold 70px Verdana';q.textAlign='center';q.fillText(t,128,72);
add(M.pole,.1,2.4,.1,x,1.2,z-.08);const s=new THREE.Mesh(new THREE.PlaneGeometry(2,.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));s.position.set(x,2.5,z);world.add(s)}
// наружные лестницы на крыши двух зданий
for(const n of[0,2]){const[c,r,w]=LAYOUTS[i].b[n],x0=c*S+.5,z1=r*S-.2;for(let k=0;k<20;k++){add(M.pole,.6,.14,2.4,x0+k*.6+.3,.33*(k+1)-.07,z1-1.2);boxes.push({a:[x0+k*.6,0,z1-2.4],b:[x0+k*.6+.6,.33*(k+1),z1]});add(M.plank,.56,.06,2.4,x0+k*.6+.3,.33*(k+1),z1-1.2)}
solid(M.pole,x0+12,6.4,z1-2.4,(c+w)*S,6.6,z1)}}
loadMap(mapId);
;
// ===== Отдача, трассеры, хитмаркер, гранаты на этажах, оповещения, боты =====
document.body.insertAdjacentHTML('beforeend','<div id="hm">✕</div><div id="ann"></div><style>#hm,#ann{position:fixed;left:50%;transform:translate(-50%,-50%);pointer-events:none;opacity:0;font-weight:bold;text-shadow:0 2px 6px #000;z-index:5}#hm{top:50%;font-size:34px;color:#fff}#ann{top:18%;font-size:26px;color:#ff9d00;background:#08161acc;padding:8px 22px;white-space:nowrap}#lobbyMaps{display:flex!important;flex-direction:column;gap:8px;visibility:visible!important}#lobbyMaps button{display:block!important;width:100%;text-align:left;padding:10px}#lobbyMaps small{display:block;opacity:.7}</style>');
const INFO=['Коридоры и открытый мид. Горы соли дают укрытие.','Пять зданий и длинный склад. Бой между контейнерами.','Широкие линии огня. Держите крыши и окна.'];
buildLobbyMaps=function(){const host=$('lobbyMaps');host.innerHTML='';MAPS.forEach((m,i)=>{const b=document.createElement('button');b.className='l-btn secondary';b.innerHTML=m.n+'<small>'+INFO[i]+'</small>';b.style.borderColor=i===mapId?'#ff9d00':'';b.onclick=()=>{mapId=i;loadMap(i);$('chosenMapName').textContent=m.n;$('chosenMapDesc').textContent=INFO[i];buildLobbyMaps()};host.append(b)})};buildLobbyMaps();
let punch=0,hmT=0,annT=0,hadBomb=false,lastOne=false,before=performance.now();
function announce(t){$('ann').textContent=t;annT=3;try{const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.rate=1.15;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
const tracers=[...Array(24)].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,1),new THREE.MeshBasicMaterial({color:0xffdd77,transparent:true,blending:THREE.AdditiveBlending}));m.visible=false;m.life=0;scene.add(m);return m});let next=0;const end=new THREE.Vector3();
const fire0=fire;fire=function(p){const cd=p.cd;fire0(p);const g=p.guns?.[p.slot];if(!g||!g.id||p.cd===cd||p.cd<=0)return;
const o=eye(p),x=-Math.sin(p.yaw)*Math.cos(p.pitch),y=Math.sin(p.pitch),z=-Math.cos(p.yaw)*Math.cos(p.pitch),d=Math.min(70,wallDist(o,[x,y,z])),side=p===me?.18:.08,m=tracers[next++%24],len=Math.min(d,7),at=1+R()*Math.max(0,d-len-1);
m.position.set(o[0]+x*(at+len/2)+Math.cos(p.yaw)*side,o[1]+y*(at+len/2)-.14,o[2]+z*(at+len/2)-Math.sin(p.yaw)*side);end.set(o[0]+x*d,o[1]+y*d,o[2]+z*d);m.lookAt(end);m.scale.z=len;m.visible=true;m.life=.06;if(p===me)punch=Math.min(.05,punch+(g.id===6?.045:g.id===2?.03:.012))};
const damage0=damage;damage=function(q,dmg,by,how,head){const hp=q.hp,live=q.alive;damage0(q,dmg,by,how,head);if(by===me&&q!==me&&live&&q.hp<hp){hmT=.18;$('hm').style.color=!q.alive?'#ff3b30':head?'#ffd000':'#fff';snd(head?3000:1500,.06,.25);if(head)setTimeout(()=>snd(2000,.2,.2),40)}};
// дым и огонь ложатся на пол под точкой взрыва
const explode0=explode;explode=function(n){const[x,y,z]=n.pos;let floor=0;for(const b of boxes)if(x>b.a[0]&&x<b.b[0]&&z>b.a[2]&&z<b.b[2]&&b.b[1]<=y+.15&&b.b[1]>floor)floor=b.b[1];explode0(n);const list=n.type===1?smokes:n.type===3?fires:null,s=list?.[list.length-1];if(s){s.y=floor;s.mesh.position.y=floor}};
const bot0=bot;bot=function(p,dt){if(!p.team&&!bomb&&p.threw!==round&&p.blind<=0){const s=sites[p.goal]?.[0];if(s){const dx=s[0]-p.x,dz=s[1]-p.z,d=Math.hypot(dx,dz);if(d>10&&d<22&&R()<dt*.6){p.threw=round;p.yaw=Math.atan2(-dx,-dz);p.pitch=.15;throwNade(p,R()<.6?1:2)}}}bot0(p,dt)};
const end0=endRound;endRound=function(team,why){const was=phase;end0(team,why);if(was!=='end'&&was!=='over')announce(team===me.team?'Раунд выигран':'Раунд проигран')};
const draw0=draw;draw=function(){const now=performance.now(),dt=Math.min(.05,(now-before)/1000);before=now;draw0();
if(me.alive)cam.rotation.x+=punch;punch*=Math.exp(-14*dt);$('hm').style.opacity=(hmT-=dt)>0?1:0;$('ann').style.opacity=(annT-=dt)>0?1:0;
for(const m of tracers)if(m.visible&&(m.life-=dt)<0)m.visible=false;
for(const p of actors){if(p.alive){p.fall=0;p.mesh.rotation.z=0}else if(p!==me&&p.fall!==undefined){p.fall=Math.min(1,p.fall+dt*2.5);p.mesh.visible=true;p.mesh.rotation.z=p.fall*p.fall*Math.PI/2;p.mesh.position.y=p.y+p.fall*.2}}
if(bomb&&!hadBomb)announce('Заряд установлен'+(siteAt(bomb)?' на '+siteAt(bomb):''));hadBomb=!!bomb;
let n=0;for(const p of actors)if(p.alive&&p.team!==me.team)n++;if(n===1&&!lastOne&&phase==='live')announce('Остался один противник');lastOne=n===1};
// дополнительные детали оружия поверх базовой модели
const view0=viewModel;viewModel=function(){view0();const root=vm.children[0],id=me.slot<4&&me.guns?.[me.slot]?me.guns[me.slot].id:-1;if(!root||id<0)return;
const steel=mat({color:0x1a1f23,metalness:.8,roughness:.35}),glove=mat({color:me.team?0x1f4e66:0x8a5a14,roughness:.9}),box=(w,h,d,x,y,z,m=steel)=>mesh(w,h,d,m,x,y,z,root);
for(let k=0;k<3;k++)box(.026,.024,.045,.188,-.265-k*.028,-.4,glove);box(.075,.03,.07,.22,-.255,-.4,glove);if(!id)return;
const L=[0,.24,.27,.4,.6,.62,.75][id];for(let k=0;k<L/.05;k++)box(.04,.012,.022,.22,-.132,-.36-k*.045);
box(.012,.016,.09,.22,-.262,-.47);box(.028,.028,.06,.22,-.2,-.5-L);box(.072,.02,.05,.22,-.2,-.34-L*.5,glove);
if(id>2&&id<6){box(.008,.05,.02,.195,-.1,-.45);box(.008,.05,.02,.245,-.1,-.45);box(.058,.008,.02,.22,-.075,-.45);box(.006,.006,.006,.22,-.1,-.45,new THREE.MeshBasicMaterial({color:0xff2222}));box(.04,.09,.05,.22,-.29,-.34-L*.75)}};
;
// ===== Прицел, выбор карты, три атмосферы, модели оружия =====
document.body.insertAdjacentHTML('beforeend','<div id="crosshair-container"><i></i><i></i><i></i><i></i><i></i></div><style>#cross,#crossDotEl{display:none!important}#crosshair-container{position:fixed;inset:0;pointer-events:none;z-index:50;display:none}#crosshair-container i{position:absolute;left:50%;top:50%;box-shadow:0 0 2px #000,0 0 1px #000}#lobbyMaps{flex-direction:row!important}#lobbyMaps button{flex:1 1 180px;width:auto}#lobbyMaps button.on{background:#ff9d00!important;color:#111!important}</style>');
const xh=$('crosshair-container'),bars=[...xh.children];let xhKey='';
function crosshair(){const id=me.slot<4?me.guns?.[me.slot]?.id:-1,show=phase!=='menu'&&$('lobby').style.display==='none'&&!pauseOpen&&!buying&&me.alive&&!(zoom>0&&id===6);
const s=crossSize,g=Math.round(crossStyle==='dynamic'?4+(me.moving?8:0)+(me.spray||0)*1.6:4),k=[show,s,g,crossColor,crossDot].join();if(k===xhKey)return;xhKey=k;xh.style.display=show?'block':'none';
bars.forEach((e,i)=>{const w=i<2?s+3:i<4?2:4,h=i<2?2:i<4?s+3:4,x=i==0?-g-w:i==1?g:-w/2,y=i==2?-g-h:i==3?g:-h/2;e.style.cssText=`width:${w}px;height:${h}px;margin:${y}px 0 0 ${x}px;background:${crossColor};display:${i<4||crossDot?'block':'none'}`})}
const draw3=draw;draw=function(){draw3();crosshair()};const upd3=update;update=function(dt){upd3(dt);crosshair()};setInterval(crosshair,150);
// карточка карты — наверх страницы «Играть»
const card=$('lobbyMaps').closest('.l-card'),page=$('playPage');card.style.cssText='margin-bottom:16px;min-height:0';page.prepend(card);
const maps3=buildLobbyMaps;buildLobbyMaps=function(){maps3();[...$('lobbyMaps').children].forEach((b,i)=>b.classList.toggle('on',i===mapId))};buildLobbyMaps();

const THEMES=[{top:'#2f7fd6',low:'#cfe9ff',fog:0xd9e6ee,near:60,far:190,sun:0xfff2d0,si:1.15,hs:0xdcefff,hg:0xc9a870,hi:.55,wall:0xfff3d6,ground:0xfff0cc,trim:0xb8966a,metal:0,rough:1,exp:1.45},
{top:'#111c2c',low:'#4d6478',fog:0x43576a,near:20,far:100,sun:0x8fa8c8,si:.45,hs:0x7f9bbd,hg:0x1c2630,hi:.6,wall:0x6d7f8e,ground:0x2c343b,trim:0x26333d,metal:.55,rough:.22,exp:1.15},
{top:'#4a2760',low:'#ff8a3c',fog:0xd9825a,near:40,far:150,sun:0xff9a4a,si:1.25,hs:0xffb083,hg:0x6b2f1c,hi:.5,wall:0xc4683f,ground:0xb8653c,trim:0x5a3320,metal:0,rough:1,exp:1.1}];
const skies=THEMES.map(t=>{const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,256);l.addColorStop(.1,t.top);l.addColorStop(.62,t.low);g.fillStyle=l;g.fillRect(0,0,16,256);return new THREE.CanvasTexture(c)});
const hemi=scene.children.find(o=>o.isHemisphereLight),cache={},paint=(c,o)=>cache[c+JSON.stringify(o||0)]||(cache[c+JSON.stringify(o||0)]=mat({color:c,...o}));
function theme(i){const t=THEMES[i];scene.traverse(o=>{if(o.geometry?.parameters?.radius>50)o.visible=false});scene.background=skies[i];scene.fog.color.set(t.fog);scene.fog.near=t.near;scene.fog.far=t.far;sun.color.set(t.sun);sun.intensity=t.si;hemi.color.set(t.hs);hemi.groundColor.set(t.hg);hemi.intensity=t.hi;renderer.toneMappingExposure=t.exp;
wallM.color.set(t.wall);trimM.color.set(t.trim);groundM.color.set(t.ground);groundM.metalness=t.metal;groundM.roughness=t.rough;
const box=(c,w,h,d,x,y,z)=>mesh(w,h,d,typeof c=='number'?paint(c):c,x,y,z,world),geo=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);world.add(o);return o};
box(t.ground,300,.2,300,43,-1.2,43);
if(i==0){for(let k=0;k<14;k++){const a=k*.45,x=43+Math.cos(a)*62,z=43+Math.sin(a)*62,r=6+k%4*2;geo(new THREE.ConeGeometry(r,r*1.1,10),paint(0xffffff),x,r*.55,z)}
for(const[x,z]of[[20,-14],[60,-14],[-14,30],[101,55]]){const h=geo(new THREE.CylinderGeometry(10,10,20,20,1,false,0,Math.PI),paint(0xd8bd8a,{side:2}),x,0,z);h.rotation.z=Math.PI/2;if(x<0||x>87)h.rotation.y=Math.PI/2}}
if(i==1){const C=[0xa8382c,0x22599c,0x2f7a4a];for(let k=0;k<64;k++){const side=k%4,u=(k>>2)*5.8,y=1.4+(k%3)*2.7,x=side<2?u:side==2?-5:92,z=side>1?u:side?92:-5;box(C[(k*7)%3],side<2?5.6:2.6,2.6,side<2?2.6:5.6,x,y,z)}
for(const x of[14,72]){for(const z of[-9,3])box(0xd9a520,1,22,1,x,11,z-6);box(0xd9a520,1.4,1.2,34,x,22,6);box(0x222222,.15,9,.15,x,17,20);box(C[0],2.5,2.4,5,x,12,20)}
for(const x of[15,72]){const l=new THREE.PointLight(0xffd24a,2.2,30);l.position.set(x,7,11);world.add(l);box(0x20282e,.3,8,.3,x,4,4);box(paint(0xffe27a,{emissive:0xffc21a}),1.4,.7,.5,x,8,4.4)}}
if(i==2){for(let k=0;k<30;k++){const a=k/30*6.283;for(let s=0;s<3;s++){const r=56+s*7,o=box([0xb4552f,0xc96b3b,0x9c4426][(k+s)%3],11,6+s*5+k%3*2,11,43+Math.cos(a)*r,3+s*2,43+Math.sin(a)*r);o.rotation.y=-a}}
for(const z of[21,45,66])for(const x of[30,57]){for(const d of[-4,4])box(0x6b4422,.45,7,.45,x+d,3.5,z);box(0x7a5028,9,.5,.6,x,7,z)}
for(let k=0;k<30;k++)box(0x8a5a2c,.9,.18,2.6,30+k*.95,8.6,33);for(const d of[-1.3,1.3])box(0x5a3a1c,28,.12,.12,43.5,9.6,33+d);
for(const[x,z,s]of[[-7,30,1],[94,60,-1]]){box(0x222222,7,1.4,4,x,.7,z);box(0xe8a317,4,3,3.4,x,2.9,z);const a=box(0xe8a317,9,.8,.8,x+s*5,6,z);a.rotation.z=s*.5;box(0x333333,2,1.8,2.6,x+s*10,7,z)}}}
const load3=loadMap,bgColor=new THREE.Color();loadMap=function(i){scene.background=bgColor;load3(i);theme(i)};

installWeaponModels();
loadMap(mapId);
;
// ===== Качество графики, Bloom, уникальные уровни, превью карт, попадания =====
const P0={b:[[28,41,7,5],[55,41,7,5]]},PLATS=[[[28,41],[55,41]],[[29,69],[55,75]],[[33,41],[57,45],[41,30]]];
const deco0=decorate;decorate=function(i,api){deco0(i,api);const m=[trimM,rustM,woodM][i];
PLATS[i].forEach(([x,z],n)=>{const h=i===2&&n===2?3.06:2.04,steps=Math.round(h/.34);for(let k=0;k<steps;k++)api.solid(m,x-(steps-k)*.55,0,z,x-(steps-k-1)*.55,.34*(k+1),z+3);
api.solid(m,x,h-.25,z,x+4,h,z+3);for(const dx of[0,3.8])for(const dz of[0,2.8])api.add(rustM,.2,h,.2,x+dx+.1,h/2,z+dz+.1);for(const dz of[0,3]){api.add(rustM,4,.08,.08,x+2,h+.95,z+dz);for(let k=0;k<5;k++)api.add(rustM,.06,.95,.06,x+k,h+.48,z+dz)}})};
const puff=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');for(let i=0;i<40;i++){const x=50+R()*156,y=55+R()*30,r=18+R()*28,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffffff55');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,256,128)}return new THREE.CanvasTexture(c)})();
const load4=loadMap;loadMap=function(i){load4(i);for(let k=0;k<18;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,fog:false,color:[0xffffff,0x8696aa,0xffc0a0][i],opacity:.85,depthWrite:false})),a=k*2.4,r=70+k%5*12;s.position.set(43+Math.cos(a)*r,36+k%4*7,43+Math.sin(a)*r);s.scale.set(34+k%3*10,16,1);world.add(s)}applyQuality()};
let quality='medium',composer=null,composing=false;try{quality=localStorage.getItem('saltQuality')||'medium'}catch(e){}
const draw5=renderer.render.bind(renderer),size=new THREE.Vector2();
try{composer=new THREE.EffectComposer(renderer);composer.addPass(new THREE.RenderPass(scene,cam));composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.55,.4,.86))}catch(e){console.warn('Bloom недоступен',e);composer=null}
renderer.render=function(s,c){if(composer&&quality==='ultra'&&!composing&&s===scene&&c===cam){composing=true;composer.render();composing=false}else draw5(s,c)};
function applyQuality(){renderer.setPixelRatio(Math.min(devicePixelRatio,{low:.75,medium:1,ultra:1.5}[quality]));renderer.setSize(innerWidth,innerHeight);if(composer){composer.setPixelRatio?.(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight)}
sun.castShadow=quality!=='low';const n=quality==='ultra'?2048:1024;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}}
addEventListener('resize',applyQuality);
$('crossDot').closest('label').insertAdjacentHTML('afterend','<label>Качество графики <select id="quality"><option value="low">Низкое</option><option value="medium">Среднее</option><option value="ultra">Ультра: тени 2048 и Bloom</option></select></label>');
$('quality').value=quality;$('quality').onchange=e=>{quality=e.target.value;try{localStorage.setItem('saltQuality',quality)}catch(x){}applyQuality()};
// попадание тормозит бегущего
const move5=move;move=function(p,dx,dz,dt){if(p.tag>T){dx*=.55;dz*=.55}move5(p,dx,dz,dt)};
const damage5=damage;damage=function(q,dmg,by,how,head){const hp=q.hp;damage5(q,dmg,by,how,head);if(q.hp<hp&&by&&by!==q)q.tag=T+.45};
const fire5=fire;fire=function(p){const cd=p.cd;fire5(p);const id=p.guns?.[p.slot]?.id;if(p===me&&id>0&&p.cd!==cd&&p.cd>0)setTimeout(()=>snd(4200+R()*600,.05,.05),420)};
// превью карт: вид сверху по реальной планировке
function preview(i){const c=document.createElement('canvas');c.width=c.height=116;const g=c.getContext('2d');g.fillStyle=['#dcc690','#2c3a46','#a9532f'][i];g.fillRect(0,0,116,116);g.fillStyle=['#8a6f45','#8095a8','#5a2c1c'][i];for(const[x,y,w,h]of LAYOUTS[i].b)g.fillRect(x*4,y*4,w*4,h*4);g.fillStyle=['#fff','#d04a3a','#e8a317'][i];for(const[x,z]of PLATS[i])g.fillRect(x/3*4,z/3*4,7,5);g.font='bold 16px Verdana';g.fillStyle='#ff9d00';g.fillText('A',18,20);g.fillStyle='#00d2ff';g.fillText('B',90,20);return c.toDataURL()}
const maps5=buildLobbyMaps;buildLobbyMaps=function(){maps5();[...$('lobbyMaps').children].forEach((b,i)=>{b.insertAdjacentHTML('afterbegin',`<img src="${preview(i)}" alt="" style="width:100%;height:84px;object-fit:cover;margin-bottom:6px">`);const pick=b.onclick;b.onclick=()=>{state.selectedMap=MAPS[i].n;pick()}})};
const state=window.state||(window.state={});state.selectedMap=MAPS[mapId].n;
loadMap(mapId);buildLobbyMaps();


// ============================================================================
// SALT FRONTIER — WORLD / AI / AUDIO / PERFORMANCE UPGRADE
// Additive engine layer. Public globals and weapon/lobby/case interfaces remain
// intact; this layer deliberately wraps the existing game systems.
// ============================================================================
(()=>{
'use strict';
const _clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const _mix=(a,b,t)=>a+(b-a)*t;
const _surfaceCache=new Map();

// ----- 1024² PBR surface authoring: albedo + roughness + height -----
function _surface(base,kind,seed){
 const size=1024,make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c};
 const al=make(),ro=make(),he=make(),a=al.getContext('2d'),r=ro.getContext('2d'),h=he.getContext('2d');
 let state=(seed||1)>>>0;const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
 a.fillStyle=base;a.fillRect(0,0,size,size);r.fillStyle=kind==='metal'?'#777':'#dddddd';r.fillRect(0,0,size,size);h.fillStyle='#808080';h.fillRect(0,0,size,size);
 const fleck=(ctx,n,colors,max)=>{for(let i=0;i<n;i++){ctx.fillStyle=colors[(rand()*colors.length)|0];const x=rand()*size,y=rand()*size,s=1+rand()*max;ctx.fillRect(x,y,s,s)}};
 if(kind==='concrete'||kind==='salt'||kind==='asphalt'){
  fleck(a,18000,kind==='salt'?['#ffffff55','#b8c2c655','#e7e9e955']:['#00000022','#ffffff18','#665e5544'],kind==='asphalt'?9:5);
  fleck(h,14000,['#555','#999','#777','#aaa'],kind==='salt'?8:12);
  fleck(r,12000,kind==='asphalt'?['#666','#888','#aaa']:['#aaa','#ccc','#ddd'],8);
  for(let i=0;i<140;i++){const x=rand()*size,y=rand()*size;a.strokeStyle=kind==='salt'?'#ffffff55':'#17171730';a.lineWidth=1+rand()*4;a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*90-45,y+rand()*55-27);a.stroke();h.strokeStyle='#b0b0b0';h.lineWidth=1;a.beginPath();h.moveTo(x,y);h.lineTo(x+rand()*90-45,y+rand()*55-27);h.stroke()}
  if(kind==='asphalt')for(let i=0;i<90;i++){const x=rand()*size,y=rand()*size;r.fillStyle='#333';r.beginPath();r.ellipse(x,y,5+rand()*24,2+rand()*8,rand()*3,0,Math.PI*2);r.fill();h.fillStyle='#555';h.fill()}
 }else if(kind==='wood'){
  for(let y=0;y<size;y+=128){a.fillStyle=rand()>.5?'#00000012':'#ffffff18';a.fillRect(0,y,size,4);for(let k=0;k<50;k++){const x=rand()*size;a.strokeStyle='#35200f44';a.lineWidth=1+rand()*3;a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x-18,y+28,x+24,y+70,x+rand()*10,y+125);a.stroke()}}
  fleck(h,10000,['#555','#999','#bbb'],5);fleck(r,7000,['#888','#aaa','#ccc'],4);
 }else if(kind==='metal'){
  for(let y=0;y<size;y+=128){a.fillStyle='#00000018';a.fillRect(0,y,size,5);a.fillStyle='#ffffff12';a.fillRect(0,y+7,size,2)}
  for(let x=20;x<size;x+=128)for(let y=20;y<size;y+=128){a.fillStyle='#202326';a.beginPath();a.arc(x,y,10,0,Math.PI*2);a.fill();a.fillStyle='#c2c5c4';a.beginPath();a.arc(x-2,y-2,5,0,Math.PI*2);a.fill();h.fillStyle='#e0e0e0';h.beginPath();h.arc(x,y,12,0,Math.PI*2);h.fill();r.fillStyle='#555';r.beginPath();r.arc(x,y,11,0,Math.PI*2);r.fill()}
  fleck(a,12000,['#7a3d24aa','#a85b2c88','#20202055','#d0b28a33'],18);fleck(h,11000,['#444','#888','#bbb'],8);fleck(r,9000,['#555','#777','#999'],8);
  for(let i=0;i<260;i++){const x=rand()*size,y=rand()*size;a.strokeStyle=rand()>.5?'#d5d5d544':'#160e0b88';a.lineWidth=1+rand()*3;a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*100,y+rand()*12-6);a.stroke()}
 }
 const tex=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities?.getMaxAnisotropy?.()||1);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
 return{map:tex(al),roughnessMap:tex(ro),bumpMap:tex(he)};
}
function _applyPbr(material,key,base,kind,seed,scale=1){if(_surfaceCache.has(key)){const q=_surfaceCache.get(key);material.map=q.map;material.roughnessMap=q.roughnessMap;material.bumpMap=q.bumpMap;material.bumpScale=kind==='metal'?.055:.085;material.needsUpdate=true;return}const q=_surface(base,kind,seed);_surfaceCache.set(key,q);material.map=q.map;material.roughnessMap=q.roughnessMap;material.bumpMap=q.bumpMap;material.bumpScale=kind==='metal'?.055:.085;if(material.map)material.map.repeat.set(scale,scale);if(material.roughnessMap)material.roughnessMap.repeat.set(scale,scale);if(material.bumpMap)material.bumpMap.repeat.set(scale,scale);material.needsUpdate=true}
_applyPbr(wallM,'saltfront_concrete','#b8b5ad','concrete',11,1.4);
_applyPbr(woodM,'saltfront_wood','#765033','wood',29,1.2);
_applyPbr(rustM,'saltfront_rust','#59636a','metal',47,1.5);
_applyPbr(groundM,'saltfront_asphalt','#5d6060','asphalt',73,18);
const _saltMat=mat({color:0xf5f7f8,roughness:.88});_applyPbr(_saltMat,'saltfront_salt','#e9eef0','salt',91,2.5);

// ----- Per-map lighting, sky and atmosphere -----
const _worldThemes=[
 {bg:0x8fc9ed,fog:0xc7e2ed,near:58,far:190,sun:0xffedc4,intensity:2.15,hemi:1.05,ground:0xb5c7ce,exposure:1.42,amb:0xffffff},
 {bg:0x14283d,fog:0x53697b,near:18,far:112,sun:0x8ba9d1,intensity:.72,hemi:.68,ground:0x202b37,exposure:1.16,amb:0x9bb7d4},
 {bg:0x9b4e32,fog:0xd38a62,near:34,far:150,sun:0xff9b55,intensity:1.65,hemi:.82,ground:0x573322,exposure:1.18,amb:0xffbd91}
];
const _hemi=scene.children.find(o=>o.isHemisphereLight);
const _mapLights=new THREE.Group();scene.add(_mapLights);
const _mapLightMaterials={white:new THREE.MeshBasicMaterial({color:0xffe7b0}),amber:new THREE.MeshBasicMaterial({color:0xffb347}),blue:new THREE.MeshBasicMaterial({color:0x82bfff})};
function _spot(x,y,z,color,power=180,angle=.58){const target=new THREE.Object3D();target.position.set(x,y-8,z+5);_mapLights.add(target);const l=new THREE.SpotLight(color,power,52,angle,.45,1.2);l.position.set(x,y,z);l.target=target;l.castShadow=quality!=='low';l.shadow.mapSize.set(512,512);l.shadow.bias=-.0004;_mapLights.add(l);const bulb=new THREE.Mesh(new THREE.BoxGeometry(.65,.22,.42),color===0x5caeff?_mapLightMaterials.blue:_mapLightMaterials.amber);bulb.position.set(x,y,z);_mapLights.add(bulb)}
function _mapTheme(i){const t=_worldThemes[i]||_worldThemes[0];scene.background=new THREE.Color(t.bg);scene.fog.color.set(t.fog);scene.fog.near=t.near;scene.fog.far=t.far;sun.color.set(t.sun);sun.intensity=t.intensity;sun.position.set(i===1?12:20,i===2?38:65,i===0?8:18);sun.target.position.set(43,0,43);_hemi.intensity=t.hemi;_hemi.groundColor.set(t.ground);_hemi.color.set(t.amb);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=t.exposure;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-68;sun.shadow.camera.right=68;sun.shadow.camera.top=68;sun.shadow.camera.bottom=-68;sun.shadow.camera.far=180;sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=3.5;sun.shadow.bias=-.00016;sun.shadow.normalBias=.025;_mapLights.clear();
 if(i===0){_spot(18,12,20,0xfff0c8,230,.55);_spot(68,12,20,0xfff0c8,230,.55);_spot(42,10,62,0xfff0c8,160,.7)}
 if(i===1){_spot(18,14,22,0xffd08a,260,.72);_spot(69,14,22,0xffd08a,260,.72);_spot(42,16,65,0x6aaaff,220,.62);const fogLight=new THREE.PointLight(0x527da6,1.4,70);fogLight.position.set(43,8,43);_mapLights.add(fogLight)}
 if(i===2){_spot(17,13,21,0xff9b54,180,.65);_spot(69,13,21,0xff9b54,180,.65);const glow=new THREE.PointLight(0xff6a36,1.5,60);glow.position.set(43,5,43);_mapLights.add(glow)}
}

// ----- Dense map dressing; repeated crates / barriers use InstancedMesh -----
const _detailRoot=new THREE.Group();world.add(_detailRoot);
function _boxInstanced(material,items){if(!items.length)return;const geo=new THREE.BoxGeometry(1,1,1),inst=new THREE.InstancedMesh(geo,material,items.length),dummy=new THREE.Object3D();items.forEach((v,i)=>{dummy.position.set(v[0],v[1],v[2]);dummy.rotation.set(0,v[3]||0,0);dummy.scale.set(v[4],v[5],v[6]);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});inst.castShadow=true;inst.receiveShadow=true;inst.instanceMatrix.needsUpdate=true;_detailRoot.add(inst)}
function _freeCell(c,r){return MAP[r]?.[c]==='.'}
function _dressMap(i){_detailRoot.traverse(o=>{if(o.geometry)o.geometry.dispose()});_detailRoot.clear();world.add(_detailRoot);const crates=[],sandbags=[],poles=[],portContainers=[];const _bagMat=_surfaceCache.get('saltfront_bag')||mat({color:0x9d8967,roughness:1});
 // Sand refinery: salt berms, corrugated sheds, conveyor trestles and A/B floodlights.
 if(i===0){for(const [x,z,rad,h] of [[8,52,4.8,2.8],[76,58,6.5,4.2],[53,8,4,2.5]]){const mound=new THREE.Mesh(new THREE.ConeGeometry(rad,h,12,3),_saltMat);mound.position.set(x,h*.42,z);mound.scale.y=.78;mound.castShadow=true;_detailRoot.add(mound);boxes.push({a:[x-rad*.65,0,z-rad*.65],b:[x+rad*.65,h*.65,z+rad*.65],salt:true})}
  for(const [x,z] of [[18,18],[67,18]]){const shed=mat({color:0xe1e5e5,metalness:.42,roughness:.55});mesh(9,5,7,shed,x,2.5,z,_detailRoot);for(let k=-3;k<=3;k+=2)mesh(.12,5.2,7,trimM,x+k,2.6,z,_detailRoot);mesh(9,.22,7,trimM,x,5.1,z,_detailRoot);for(const y of[1.1,2.4,3.7])mesh(8.8,.08,.08,trimM,x,y,z-3.55,_detailRoot)}
  for(const z of[31,56]){for(let x=10;x<78;x+=5){cyl(.12,4,trimM,x,2,z,_detailRoot);cyl(.12,4,trimM,x,2,z+1.2,_detailRoot);mesh(5,.12,.12,rustM,x+2.5,4,z+.6,_detailRoot)}}
 }
 // Port: ISO container stacks, gantry crane frames, wet-road reflections and pipes.
 if(i===1){const colors=[0x873d31,0x315b7b,0x5b695d,0x8c713f];for(let k=0;k<24;k++){const c=2+(k*5)%24,r=2+(k*9)%24;if(!_freeCell(c,r))continue;const x=c*S+1.5,z=r*S+1.5,col=colors[k%colors.length];portContainers.push([x,1.25,z,(k%2)*.08,2.8,2.5,2.5,col]);for(let q=0;q<5;q++)poles.push([x-1.25+q*.62,1.25,z-1.27,0,.045,2.45,.04]);boxes.push({a:[x-1.4,0,z-1.25],b:[x+1.4,2.5,z+1.25],metal:true})}
  const crane=mat({color:0x394751,metalness:.72,roughness:.38});for(const x of[12,73]){mesh(.55,15,.55,crane,x,7.5,15,_detailRoot);mesh(.55,15,.55,crane,x+8,7.5,15,_detailRoot);mesh(9,.65,.65,crane,x+4,15,15,_detailRoot);mesh(.2,5,.2,rustM,x+4,12,15,_detailRoot);mesh(2,.2,.2,rustM,x+4,9.5,15,_detailRoot);for(let k=0;k<4;k++)mesh(.08,3,.08,crane,x+1+k*2,13.5,15,_detailRoot)}
  for(let k=0;k<15;k++){const x=5+k*5.4,z=43+(k%3)*1.4;const wet=new THREE.Mesh(new THREE.PlaneGeometry(4.5,1.3),new THREE.MeshBasicMaterial({color:0x6b91a8,metalness:.85,roughness:.12,transparent:true,opacity:.28,depthWrite:false}));wet.rotation.x=-Math.PI/2;wet.position.set(x,.014,z);_detailRoot.add(wet)}
  for(const x of[10,42,75]){cyl(.11,48,rustM,x,3,43,_detailRoot).rotation.z=Math.PI/2;for(let z=20;z<80;z+=8)mesh(.3,.3,.3,trimM,x,3,z,_detailRoot)}
 }
 // Quarry: stepped rock faces, mine adits, timber catwalks and excavator silhouettes.
 if(i===2){for(let k=0;k<26;k++){const a=k/26*Math.PI*2,r=38+(k%4)*4,x=43+Math.cos(a)*r,z=43+Math.sin(a)*r,h=5+(k%5)*2.1;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(3+(k%3),1),mat({color:[0x78422e,0x9b5437,0x633b2c,0xb36a45][k%4],roughness:1}));rock.position.set(x,h*.35,z);rock.scale.set(1.8,.8+((k%3)*.25),1.2);rock.castShadow=true;_detailRoot.add(rock)}
  for(const [x,z] of[[15,35],[70,35],[43,69]]){const dark=mat({color:0x17191b,roughness:1});mesh(7,4,1.2,dark,x,2,z,_detailRoot);for(let k=-3;k<=3;k++){mesh(.18,4.4,.18,woodM,x+k,2,z-.65,_detailRoot)}for(let y=.5;y<4;y+=.65)mesh(7,.16,.18,woodM,x,y,z-.65,_detailRoot)}
  for(const z of[28,49,67]){for(let x=22;x<65;x+=1.2)mesh(1.1,.16,.35,woodM,x,4.2,z,_detailRoot);for(const x of[22,64])mesh(.18,2.4,.18,rustM,x,3,z,_detailRoot)}
  for(const [x,z] of[[12,66],[73,58]]){mesh(4,1.4,2.4,0x30363a,x,.7,z,_detailRoot);mesh(2.4,1.8,1.8,0xd08a24,x,2.2,z,_detailRoot);mesh(5,.35,.35,0x202528,x+2.4,3.15,z,_detailRoot);mesh(.35,1.7,.35,0x202528,x+4.5,2.4,z,_detailRoot);for(const dx of[-1.2,1.2])cyl(.58,.22,darkM,x+dx,.22,z+1.15,_detailRoot)}
 }
 // All maps: columns, lamps, timber pallets, barrels, sandbag walls, signboards.
 for(let k=0;k<24;k++){const c=2+(k*7)%25,r=2+(k*11)%25;if(!_freeCell(c,r))continue;const x=c*S+1.5,z=r*S+1.5;if(k%4===0){crates.push([x,.55,z,0,.95,1.1,.95]);boxes.push({a:[x-.48,0,z-.48],b:[x+.48,1.1,z+.48],wood:true})}else if(k%4===1){for(let q=0;q<4;q++)sandbags.push([x+(q%2)*.48,.22+(q>>1)*.42,z,0,.55,.38,.5]);boxes.push({a:[x-.3,0,z-.3],b:[x+.9,.8,z+.3],wood:true})}else if(k%4===2){cyl(.42,1.05,rustM,x,.53,z,_detailRoot);cyl(.44,.07,darkM,x,.18,z,_detailRoot);cyl(.44,.07,darkM,x,.9,z,_detailRoot);boxes.push({a:[x-.42,0,z-.42],b:[x+.42,1.05,z+.42],metal:true})}else{mesh(.95,.65,.8,woodM,x,.33,z,_detailRoot);for(let q=0;q<5;q++)mesh(.035,.68,.04,trimM,x-.38+q*.19,.34,z-.42,_detailRoot);boxes.push({a:[x-.48,0,z-.4],b:[x+.48,.65,z+.4],wood:true})}}
 _boxInstanced(woodM,crates);_boxInstanced(_bagMat,sandbags);_boxInstanced(trimM,poles);if(portContainers.length){for(const col of[0x873d31,0x315b7b,0x5b695d,0x8c713f]){const group=portContainers.filter(v=>v[7]===col).map(v=>v.slice(0,7));_boxInstanced(mat({color:col,metalness:.58,roughness:.52}),group)}}
 // Structural pilasters and exposed utility runs along street edges.
 for(const [x,z] of[[9,10],[78,10],[9,78],[78,78],[43,10],[43,78]]){mesh(.32,4.8,.32,trimM,x,2.4,z,_detailRoot);mesh(.55,.18,.55,rustM,x,4.85,z,_detailRoot);mesh(.55,.18,.55,rustM,x,.1,z,_detailRoot)}
 // High-contrast A/B signs are actual emissive geometry, readable from mid.
 for(const [key,arr] of Object.entries(sites)){for(const [x,z] of arr.slice(0,2)){const signMat=new THREE.MeshStandardMaterial({color:key==='A'?0xffa52e:0x42bfff,emissive:key==='A'?0x9a3d00:0x004b85,emissiveIntensity:1.1,roughness:.35});mesh(1.2,.12,.12,signMat,x,3.35,z,_detailRoot);mesh(.12,1.1,.12,trimM,x-.48,2.8,z,_detailRoot);mesh(.12,1.1,.12,trimM,x+.48,2.8,z,_detailRoot)}}
 // Rebuild the collision broadphase after adding new world props.
 buckets.clear();for(const b of boxes)for(let c=(b.a[0]-.35)/S|0;c<=((b.b[0]+.35)/S|0);c++)for(let r=(b.a[2]-.35)/S|0;r<=((b.b[2]+.35)/S|0);r++){const key=c*100+r;(buckets.get(key)||buckets.set(key,[]).get(key)).push(b)}buildNav();
}
const _loadMapWorld=loadMap;
loadMap=function(i){_loadMapWorld(i);_mapTheme(i);_dressMap(i)};
_mapTheme(mapId);_dressMap(mapId);

// ----- Reusable particle / casing pools. Existing fx update owns lifetimes. -----
const _particleGeometry=new THREE.BoxGeometry(.06,.06,.06),_particleMaterials=new Map(),_particleFree=[],_particleActive=new Set();
function _particleMaterial(color){if(!_particleMaterials.has(color))_particleMaterials.set(color,new THREE.MeshBasicMaterial({color}));return _particleMaterials.get(color)}
const _particleLegacy=particle;
particle=function(x,y,z,color,count,v=3,life=.5,size=.06){const n=Math.min(36,count|0);for(let i=0;i<n;i++){const m=_particleFree.pop()||new THREE.Mesh(_particleGeometry,_particleMaterial(color));m.material=_particleMaterial(color);m.scale.setScalar(size/.06);m.position.set(x,y,z);m.rotation.set(0,0,0);m.visible=true;scene.add(m);const rec={m,life:life*(.65+R()*.7),v:[(R()-.5)*v,R()*v,(R()-.5)*v],_poolTag:true};fx.push(rec);_particleActive.add(rec)}};
const _shellGeo=new THREE.CylinderGeometry(.018,.018,.075,8),_shellMat=new THREE.MeshStandardMaterial({color:0xc49a45,metalness:.82,roughness:.2}),_shellFree=[],_shellActive=new Set();
const _casingLegacy=casing;
casing=function(){const m=_shellFree.pop()||new THREE.Mesh(_shellGeo,_shellMat);m.visible=true;m.rotation.set(Math.PI/2,R()*6.28,Math.PI/2);m.position.copy(cam.position);m.position.add(_shellOffset.copy(_shellLocal).applyQuaternion(cam.quaternion));scene.add(m);const rec={m,life:1.4,v:[(R()-.5)*2,1.8+R(),(R()-.5)*2],spin:true,_shellTag:true};fx.push(rec);_shellActive.add(rec)};
const _shellLocal=new THREE.Vector3(.34,-.18,-.42),_shellOffset=new THREE.Vector3();
const _updatePoolBase=update;
update=function(dt){_updatePoolBase(dt);for(const rec of _particleActive){if(!fx.includes(rec)){rec.m.visible=false;scene.remove(rec.m);_particleFree.push(rec.m);_particleActive.delete(rec)}}for(const rec of _shellActive){if(!fx.includes(rec)){rec.m.visible=false;scene.remove(rec.m);_shellFree.push(rec.m);_shellActive.delete(rec)}}};

// ----- Better bot combat: settle before rifle shots, lateral strafe, vertical awareness -----
const _botLegacy=bot;
bot=function(p,dt){const beforeTarget=p.target;_botLegacy(p,dt);const q=p.target;if(!p.alive||!q?.alive)return;const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);p._strafeClock=(p._strafeClock||0)-dt;p._strafeDir=p._strafeDir||1;if(p._strafeClock<=0){p._strafeClock=.65+R()*.75;p._strafeDir=R()<.5?-1:1}
 const g=p.guns?.[p.slot],rifle=g&&[3,5,6].includes(g.id),aimReady=(p.seen||0)>.4&&sees(p,q);p._fireHold=!!(rifle&&aimReady&&g.mag>0&&p.reload<=0&&dist>8&&dist<55);
 if(p._fireHold){p.vx=0;p.vz=0;p.moving=false;return}
 if(dist>4&&dist<24&&p.reload<=0&&p.hp>25){const speed=(dist<8?1.2:1.65)*dt*p._strafeDir,sideX=Math.cos(p.yaw)*speed,sideZ=-Math.sin(p.yaw)*speed;const ox=p.x,oz=p.z;move(p,sideX,sideZ,dt);if(Math.hypot(p.x-ox,p.z-oz)<.01)p._strafeDir*=-1;else p.moving=true}
 // If the next navigation waypoint is above the bot, hop onto the stair tread.
 const n=p.path?.[0];if(n&&n[2]!=null&&n[2]>p.y+.38&&Math.hypot(n[0]-p.x,n[1]-p.z)<1.25&&p.vy<=0)p.vy=5.8;
};
const _resetSpawnLegacy=resetActorForSpawn;
resetActorForSpawn=function(p,x,z,yaw){_resetSpawnLegacy(p,x,z,yaw);p.deathAnimProgress=0;p.fall=0;p.isDying=false;p.isDead=false;p.vx=p.vz=p.vy=0;p.work=0;p.path=[];p.target=null;p.heard=null;p.spray=0;p.mesh.rotation.set(0,yaw,0);p.mesh.scale.set(1,1,1);for(const l of p.legs||[])l.rotation.set(0,0,0);for(const a of p.arms||[])a.rotation.set(0,0,0)};
const _roundLegacy=startRound;
startRound=function(){actors.forEach(p=>{p.fall=0;p.deathAnimProgress=0;p.isDying=false;p.isDead=false;p.mesh.rotation.set(0,p.yaw||0,0);p.mesh.scale.set(1,1,1);p.legs?.forEach(l=>l.rotation.set(0,0,0));p.arms?.forEach(a=>a.rotation.set(0,0,0))});_roundLegacy();};

// ----- Layered spatial audio: surface footsteps, indoor slapback, bomb pulse -----
let _lastSurfaceStep=0;
const _sndLegacy=snd;
snd=function(freq,dur,vol=.3,noise=0,pos){_sndLegacy(freq,dur,vol,noise,pos);if(!AC||!pos||vol<.08)return;const cell=MAP[Math.max(0,Math.min(MAP.length-1,(pos.z/S)|0))]?.[Math.max(0,Math.min((MAP[0]?.length||1)-1,(pos.x/S)|0))];const indoor=cell==='h';if(indoor){const t=AC.currentTime,delay=AC.createDelay(.35),gain=AC.createGain(),src=AC.createOscillator(),g=AC.createGain();src.type='triangle';src.frequency.setValueAtTime(Math.max(70,freq*.48),t);g.gain.setValueAtTime(vol*.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);src.connect(g);g.connect(delay);delay.delayTime.value=.085;delay.connect(gain);gain.gain.value=.28;gain.connect(AC.destination);src.start(t);src.stop(t+.29);setTimeout(()=>{try{delay.disconnect();gain.disconnect()}catch(e){}},450)}};
function _surfaceFootstep(p){const c=MAP[p.z/S|0]?.[p.x/S|0]||'.';if(c==='h')return[72,.095,.18,1];if(mapId===1)return[48,.085,.16,1];if(mapId===2)return[155,.075,.14,1];if(c==='A'||c==='B')return[235,.065,.12,1];return[115,.075,.12,1]}

// ----- Decal / tracer pools and low-allocation render path -----
const _scratchSpectate=new THREE.Vector3(),_scratchTracerA=new THREE.Vector3(),_scratchTracerB=new THREE.Vector3();
const _drawLegacy=draw;
draw=function(){_drawLegacy();for(const p of actors){if(!p.alive&&p.isDying){p.deathAnimProgress=Math.min(1,(p.deathAnimProgress||0)+.016);const k=p.deathAnimProgress;p.mesh.rotation.z=_mix(p.mesh.rotation.z,Math.PI/2,k*.08);p.mesh.rotation.x=_mix(p.mesh.rotation.x,.18,k*.04);p.legs?.forEach((l,i)=>{l.rotation.x=_mix(l.rotation.x,i===0?-.9:.65,k*.045);l.rotation.z=_mix(l.rotation.z,i===0?-.2:.2,k*.025)});p.arms?.forEach((a,i)=>{a.rotation.x=_mix(a.rotation.x,i===0?-.8:.55,k*.04);a.rotation.z=_mix(a.rotation.z,i===0?-.55:.55,k*.04)})}}};

// Fix the only per-frame temporary Vector3 in the legacy spectator camera.
// The source line is patched by the build step below to use _scratchSpectate.

// ----- Small physical details: emissive windows, vents, glass fragments, labels -----
const _oldBreakGlass=breakGlass;
breakGlass=function(p,range){_oldBreakGlass(p,range)};

// Keep all user-facing panels and the existing HUD untouched.
})();

// ===== Смерть, наблюдатель, респавн =====
const _death={on:false,at:0,x:0,y:0,z:0,yaw:0};
document.body.insertAdjacentHTML('beforeend','<div id="deathVignette" style="position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:radial-gradient(ellipse,transparent 45%,#a3000099 100%)"></div>');
function _placeCam(x,y,z,pitch,yaw,roll,k){if(![x,y,z,pitch,yaw,roll].every(Number.isFinite))return;_scratchSpectate.set(x,y,z);
if(!Number.isFinite(cam.position.x+cam.position.y+cam.position.z))cam.position.copy(_scratchSpectate);else cam.position.lerp(_scratchSpectate,k);cam.rotation.set(pitch,yaw,roll)}
function _enterDeath(){const d=_death;d.on=true;d.at=T;d.x=me.x||0;d.y=me.y||0;d.z=me.z||0;d.yaw=me.yaw||0;spec=0;down=false;zoom=0;for(const k in keys)delete keys[k];closeShop()}
function deathCamera(){const d=_death;if(!d.on)_enterDeath();const k=Math.max(0,Math.min(1,(T-d.at)/1.2)),vig=$('deathVignette');vig.style.opacity=k<1?1-k*.5:.2;
if(k<1){_placeCam(d.x,d.y+1.65-1.3*k*k,d.z,-.25*k,d.yaw,.45*k,1);return}
let list=actors.filter(p=>p.alive&&p!==me&&p.team===me.team);if(!list.length)list=actors.filter(p=>p.alive&&p!==me);
if(!list.length){_placeCam(d.x,d.y+1.5,d.z,-.7,d.yaw,0,.08);return}
const t=list[spec%list.length],dir=[Math.sin(t.yaw),.3,Math.cos(t.yaw)],o=[t.x,t.y+(fp?(t.duck?1.1:1.65):1.7),t.z];let r=fp?0:Math.max(.3,Math.min(2.8,wallDist(o,dir)-.3));if(!Number.isFinite(r))r=.3;
_placeCam(o[0]+dir[0]*r,o[1]+dir[1]*r,o[2]+dir[2]*r,fp?t.pitch||0:-.25,t.yaw,0,fp?.5:.15);if(fp)t.mesh.visible=false;
if(phase==='live'){const w=W[t.guns?.[t.slot]?.id];$('msg').textContent=`${t.name}  ✚${Math.max(0,t.hp|0)}  ${w?w[0]:'Граната'}\nЛКМ — следующий, ПКМ — вид от ${fp?'третьего':'первого'} лица`;msgT=T+.1}}
function _revive(){_death.on=false;$('deathVignette').style.opacity=0;me.isDead=false;me.fall=0;me.blind=0;me.camY=0;zoom=0;down=false;select(me.guns?.[1]?1:2)}
const _drawDeath=draw;draw=function(){if(me.alive&&_death.on)_revive();_drawDeath()};
const _roundDeath=startRound;startRound=function(){_death.on=false;$('deathVignette').style.opacity=0;_roundDeath();prog=0;zoom=0;me.camY=0;for(const p of actors){p.blind=0;p.fall=0}$('flash').style.opacity=0};
// старая модель в руках освобождает память перед сборкой новой
const _viewDeath=viewModel;viewModel=function(){vm.traverse(o=>{o.geometry?.dispose()});_viewDeath()};

// ===== Аккаунты, звания, контракт обмена, меню и онлайн =====
const RANKS=[[0,'Серебро I','#aab7c4'],[1050,'Серебро Элита','#d5e0ea'],[1150,'Золотая Звезда','#f2c75c'],[1300,'Мастер-Страж','#62a7ff'],[1500,'Беркут','#b37aff'],[1750,'Хранитель Соли','#f06ab9'],[2000,'Легенда Рубежа','#ff5757']];
const rankOf=e=>[...RANKS].reverse().find(r=>e>=r[0])||RANKS[0];
const badge=e=>{const r=rankOf(e);return`<span class="rank" style="color:${r[2]}">★ ${r[1]} · ${e}</span>`};
if(!Number.isFinite(profile.elo))profile.elo=1000;
let user=null,authWait=false,syncT=0;const net={ws:null,match:null,server:false,sent:{},q:0};
const send=d=>{if(net.ws?.readyState===1)net.ws.send(JSON.stringify(d))};
const save0=saveProfile;saveProfile=function(){save0();if(user){clearTimeout(syncT);syncT=setTimeout(()=>send({type:'sync_profile',profile}),300)}};
function paintAccount(){const h=badge(profile.elo)+(user?` <b></b> <button data-act="logout">Выйти</button>`:' <button data-act="auth">ВОЙТИ / РЕГИСТРАЦИЯ</button>');for(const id of['accBar','accProfile']){$(id).innerHTML=h;const b=$(id).querySelector('b');if(b)b.textContent=user}}
function applyProfile(p){profile={credits:2500,inventory:[],matches:0,wins:0,kills:0,mvp:0,elo:1000,...p};equippedByWeapon=profile.equippedByWeapon||{};save0();refreshCredits();renderCases();renderInventory();paintAccount()}
function logout(){if(!user)return;user=null;let g=null;try{g=JSON.parse(localStorage.getItem('saltGuest'))}catch(e){}applyProfile(g||{})}
// автоматический вход
let pendingAuth=null,authRetries=0;
const savedAuth=()=>{try{const a=JSON.parse(localStorage.getItem('saltAuth'));return a?.login&&a?.password?a:null}catch(e){return null}};
const forgetAuth=()=>{pendingAuth=null;try{localStorage.removeItem('saltAuth')}catch(e){}};
function autoLogin(){const a=savedAuth();if(a&&!user&&!authWait){pendingAuth={...a,auto:true};send({type:'login',login:a.login,password:a.password})}}
function retryLogin(){authWait=false;if(savedAuth()&&authRetries++<10)setTimeout(()=>{if(!user&&!net.match)connect()},8000)}
function connect(then){const url=($('wsUrl').value.trim()||DEFAULT_SERVER).replace(/^https:\/\//,'wss://');try{localStorage.setItem('saltServer',url)}catch(e){}
if(net.ws&&net.ws.url.replace(/\/$/,'')===url.replace(/\/$/,'')){if(net.ws.readyState===1)return then?.();if(net.ws.readyState===0){net.ws.addEventListener('open',()=>then?.(),{once:true});return}}
if(net.ws){net.ws.onclose=null;net.ws.close();logout()}
let ws;try{ws=net.ws=new WebSocket(url)}catch(e){return fail('Неверный адрес сервера')}
ws.onopen=()=>{status(true);autoLogin();then?.()};ws.onclose=()=>{status(false);logout();$('queueModal').classList.remove('open');fail('Нет связи с сервером');if(net.match)exitToMenu();retryLogin()};
ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}try{on[m.type]?.(m)}catch(x){console.error(x)}}}
function status(ok){$('wsState').textContent=ok?'● Онлайн':'● Офлайн';$('wsState').style.color=ok?'#5f8':'#f66'}
function fail(t){$('authMsg').textContent=t;$('netMsg').textContent=t}
function auth(type){const login=$('authLogin').value.trim(),password=$('authPass').value;fail('Подключение…');authWait=true;connect(()=>{authWait=false;pendingAuth={login,password};if(!user){save0();try{localStorage.setItem('saltGuest',JSON.stringify(profile))}catch(e){}}send({type,login,password,...(type==='register'?{profile}:{})})})}

// сетевой матч
const byId=id=>actors.find(p=>p.netId===id);
function fromServer(fn){net.server=true;try{fn()}finally{net.server=false}}
function netRound(){fromServer(()=>startRound());for(const p of actors)if(!p.netId){p.alive=false;p.mesh.visible=false}
const at=actors.filter(p=>p.netId&&!p.team).sort((a,b)=>a.netId-b.netId);carrier=at[0]||null;net.sent={};for(const p of actors){p.tx=null;p.pending=0}}
const on={
auth_success:m=>{user=m.login;authRetries=0;if(pendingAuth){try{localStorage.setItem('saltAuth',JSON.stringify({login:pendingAuth.login,password:pendingAuth.password}))}catch(e){}pendingAuth=null}applyProfile(m.profile||{});$('authModal').classList.remove('open');fail('')},
auth_error:m=>{fail(m.message);if(pendingAuth?.auto){if(m.message==='Неверный логин или пароль')forgetAuth();else retryLogin()}pendingAuth=null},
queue_status:m=>{$('queueFound').textContent=`Найдено: ${m.found} из ${m.needed}`},
queue_cancelled:()=>$('queueModal').classList.remove('open'),
match_found:m=>{enterMatchScreen();$('queueModal').classList.remove('open');$('caseModal').classList.remove('open');ensureAudio();AC=AC||new AudioContext();net.match=m;selectedMode='bomb';mapId=m.mapId;loadMap(mapId);side=m.yourTeam;
const others=m.players.filter(p=>p.id!==m.yourId);
actors.forEach((p,i)=>{const d=i?others[i-1]:{id:m.yourId,team:side,name:user||'Вы',elo:profile.elo};reset(p);Object.assign(p,{netId:d?d.id:0,bot:false,squad:d&&d.team!==side?1:0,name:d?d.name:'—',elo:d?.elo||1000,money:800,k:0,d:0,as:0})});
score=[0,0];round=0;profileMatchPaid=false;$('lobby').style.display='none';$('lobbyPreviewHint').style.display='none';netRound();viewModel();paused=false;lock();say('Матч найден. Щёлкните для захвата мыши',6)},
player_state:m=>{const p=byId(m.id);if(!p||![m.x,m.y,m.z,m.yaw].every(Number.isFinite))return;if(p.tx===null){p.x=m.x;p.y=m.y;p.z=m.z}p.tx=m.x;p.ty=m.y;p.tz=m.z;p.tyaw=m.yaw;p.pitch=+m.pitch||0;p.duck=m.duck;p.moving=m.moving;
if(W[m.weapon]&&p.guns[p.slot]?.id!==m.weapon)give(p,m.weapon)},
player_shoot:m=>{const p=byId(m.id);if(!p||!Number.isFinite(m.ox))return;snd(m.weapon===6?90:200,.16,.3,1,p);particle(m.ox+m.dx*.8,m.oy+m.dy*.8-.1,m.oz+m.dz*.8,0xffcc55,3,1,.08,.08)},
took_damage:m=>{showArc(byId(m.fromId));me.hp=Math.max(1,me.hp-m.dmg);snd(90,.15,.4,1)},
player_killed:m=>{const q=byId(m.victimId),by=byId(m.killerId);if(q)fromServer(()=>{q.armor=0;damage(q,1e5,by,{name:String(m.weapon),reward:300},m.head);q.hp=0})},
round_start:()=>{if(net.match&&phase!=='over')netRound()},
round_end:m=>{if(!net.match)return;fromServer(()=>endRound(m.winner,m.reason));score=[m.score[side],m.score[1-side]];if(phase==='over')send({type:'leave_match'})},
bomb_planted:m=>{if(bomb||!net.match)return;net.sent.plant=1;bomb={x:m.x,z:m.z,t:40,beep:0,mesh:mesh(.5,.25,.35,mat({color:0x222222,emissive:0x550000}),m.x,(m.y||0)+.13,m.z)};carrier=null;say('Заряд установлен',3)},
player_left:m=>{const p=byId(m.id);if(p){p.alive=false;p.netId=0;p.mesh.visible=false;say(p.name+' покинул матч',3)}},
match_over:m=>{if(phase==='over')return;say(m.reason,5);phase='over';setTimeout(()=>{if(net.match)exitToMenu()},4000)}};
const round0=startRound;startRound=function(){if(net.match&&!net.server){timer=999;return}round0()};
const end1=endRound;endRound=function(team,why){
if(net.match&&!net.server){const t={'заряд обезврежен':'bomb_defused','заряд взорван':'bomb_exploded','время вышло':'time_up'}[why];if(t&&!net.sent[t]){net.sent[t]=1;send({type:t})}return}
const was=phase;end1(team,why);
if(phase==='over'&&was!=='over'){const win=score[0]>score[1],mvp=me.k>0&&me.k>=Math.max(...actors.map(p=>p.k));if(score[0]!==score[1])profile.elo=Math.max(0,profile.elo+(win?25:-15)+(mvp?5:0));saveProfile();paintAccount();say((score[0]===score[1]?'Ничья':win?'Победа!':'Поражение')+'  '+score.join(':')+'\nESC — в главное меню',1e9)}};
const dmg1=damage;damage=function(q,dmg,by,how,head){if(!net.match||net.server)return dmg1(q,dmg,by,how,head);
// в сети урон решает сервер: локально только отправляем свои попадания
if(by!==me||q===me||!q.netId||!q.alive||phase!=='live')return;q.pending=(q.pending||0)+dmg;if(q.pending<5)return;send({type:'hit',targetId:q.netId,dmg:Math.round(q.pending),head:!!head,weapon:how.name});q.pending=0;particle(q.x,q.y+(head?1.65:1.1),q.z,0xaa1111,5);snd(head?3000:1500,.06,.25)};
const fire1=fire;fire=function(p){const cd=p.cd;fire1(p);if(net.match&&p===me&&p.cd!==cd&&p.cd>0){const o=eye(p),c=Math.cos(p.pitch);send({type:'shoot',weapon:p.guns[p.slot]?.id,ox:o[0],oy:o[1],oz:o[2],dx:-Math.sin(p.yaw)*c,dy:Math.sin(p.pitch),dz:-Math.cos(p.yaw)*c})}};
const upd1=update;update=function(dt){if(net.match){const k=1-Math.exp(-15*dt);for(const p of actors)if(p!==me&&p.netId&&p.alive&&p.tx!=null){p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;p.z+=(p.tz-p.z)*k;p.yaw+=Math.atan2(Math.sin(p.tyaw-p.yaw),Math.cos(p.tyaw-p.yaw))*k}}
upd1(dt);if(net.match&&bomb&&!net.sent.plant){net.sent.plant=1;send({type:'bomb_planted',x:bomb.x,z:bomb.z,y:me.y,site:siteAt(bomb)||'A'})}};
setInterval(()=>{if(net.match&&me.alive&&phase!=='menu')send({type:'state',x:me.x,y:me.y,z:me.z,yaw:me.yaw,pitch:me.pitch,duck:!!me.duck,moving:!!me.moving,weapon:me.guns[me.slot]?.id??0,skin:0})},50);
const drawN=draw;draw=function(){drawN();if(net.match)for(const p of actors)if(!p.netId)p.mesh.visible=false;
if(keys.Tab)$('tab').textContent='Игрок            У / С / П    Звание\n'+actors.filter(p=>!net.match||p.netId).sort((a,b)=>a.squad-b.squad||b.k-a.k).map(p=>`${String(p.name).padEnd(14)} ${p.k} / ${p.d} / ${p.as}    ${p===me?rankOf(profile.elo)[1]:p.bot?'бот':rankOf(p.elo)[1]}`).join('\n')};

// выход в меню и пауза
function exitToMenu(){leaveMatchScreen();if(net.match){send({type:'leave_match'});net.match=null}
phase='menu';paused=true;pauseOpen=false;buying=false;down=false;zoom=0;for(const k in keys)delete keys[k];document.exitPointerLock();
for(const id of['pausePanel','buy','tab','scope'])$(id).style.display='none';for(const id of['top','hp','gun','msg','feed'])$(id).textContent='';$('deathVignette').style.opacity=0;$('flash').style.opacity=0;_death.on=false;
if(bomb){scene.remove(bomb.mesh);bomb=null}for(const s of[...smokes,...fires])scene.remove(s.mesh);smokes.length=fires.length=nades.length=0;vm.clear();
actors.forEach((p,i)=>{Object.assign(p,{netId:0,squad:i<5?0:1,bot:i>0,name:i?(i<5?'Союзник '+i:'Соперник '+(i-4)):'Вы'})});$('radar').getContext('2d').clearRect(0,0,200,200);
$('lobby').style.display='';$('lobbyPreviewHint').style.display='';loadMap(mapId);paintAccount()}
const pause0=togglePause;togglePause=function(){if(phase!=='menu'&&(!me.alive||phase==='over')){pauseOpen=!pauseOpen;$('pausePanel').style.display=pauseOpen?'flex':'none';pauseOpen?document.exitPointerLock():lock()}else pause0();if(net.match)paused=false};
const lockChange=document.onpointerlockchange;document.onpointerlockchange=function(e){lockChange?.call(this,e);if(net.match)paused=false};

// контракт обмена 5 → 1
let picked=[];
function tradeList(){const host=$('tradeGrid');host.innerHTML='';profile.inventory.filter(i=>['blue','purple','pink'].includes(i.rarity)&&i.weaponId!==0).forEach(i=>{const b=document.createElement('button');b.className=`l-item rarity-${i.rarity}`+(picked.includes(i)?' picked':'');b.textContent=`${i.weapon} · ${i.name} (${i.rarityName})`;b.disabled=!picked.includes(i)&&(picked.length>=5||picked.length>0&&picked[0].rarity!==i.rarity);b.onclick=()=>{picked=picked.includes(i)?picked.filter(x=>x!==i):[...picked,i];tradeList()};host.append(b)});$('tradeGo').disabled=picked.length!==5;$('tradeInfo').textContent=`Выбрано ${picked.length} из 5`}
function trade(){if(picked.length!==5)return;const next={blue:'purple',purple:'pink',pink:'red'}[picked[0].rarity];let item=null;for(let k=0;k<5000;k++){const d=createDrop('salt');if(d&&d.rarity===next&&d.weaponId!==0){item=d;break}}if(!item)return;
profile.inventory=profile.inventory.filter(i=>!picked.includes(i));for(const i of picked)if(equippedByWeapon[i.weaponId]===i.skin&&!profile.inventory.some(x=>x.weaponId===i.weaponId&&x.skin===i.skin))delete equippedByWeapon[i.weaponId];
profile.inventory.unshift(item);picked=[];saveProfile();renderInventory();$('tradeGo').disabled=true;$('tradeGrid').innerHTML='<div class="spin">✦</div>';$('tradeInfo').textContent='Контракт выполняется…';uiTone(500,.3);
setTimeout(()=>{$('tradeGrid').innerHTML='';const r=document.createElement('div');r.className=`l-item rarity-${item.rarity}`;r.textContent=`Получено: ${item.weapon} · ${item.name} (${item.rarityName})`;$('tradeGrid').append(r);$('tradeInfo').textContent='Готово';uiTone(900,.4)},1600)}

$('accBar').onclick=$('accProfile').onclick=e=>{const a=e.target.dataset.act;if(a==='auth')$('authModal').classList.add('open');if(a==='logout'){forgetAuth();send({type:'sync_profile',profile});net.ws.onclose=null;net.ws.close();net.ws=null;status(false);logout()}};
$('authIn').onclick=()=>auth('login');$('authReg').onclick=()=>auth('register');$('authClose').onclick=()=>$('authModal').classList.remove('open');
$('toMenu').onclick=exitToMenu;$('tradeOpen').onclick=()=>{picked=[];tradeList();$('tradeModal').classList.add('open')};$('tradeGo').onclick=trade;$('tradeClose').onclick=()=>$('tradeModal').classList.remove('open');
$('netSwitch').onclick=e=>{const v=e.target.dataset.net;if(v===undefined)return;const onl=v==='1';$('playPage').classList.toggle('net-on',onl);for(const b of $('netSwitch').children)b.classList.toggle('secondary',b!==e.target);if(onl)connect()};
let qTimer=0;$('netPanel').onclick=e=>{const mode=e.target.dataset.queue;if(!mode)return;fail('');connect(()=>{send({type:'find_match',mode,name:user||'Гость',skin:0});net.q=Date.now();$('queueFound').textContent='Найдено: …';$('queueTime').textContent='00:00';$('queueModal').classList.add('open');clearInterval(qTimer);qTimer=setInterval(()=>{const s=(Date.now()-net.q)/1000|0;$('queueTime').textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500)})};
$('queueCancel').onclick=()=>{send({type:'cancel_queue'});$('queueModal').classList.remove('open');clearInterval(qTimer)};
try{const v=localStorage.getItem('saltServer');$('wsUrl').value=v&&!v.includes('//https')?v:DEFAULT_SERVER}catch(e){$('wsUrl').value=DEFAULT_SERVER}
paintAccount();

// ===== Сенсорное управление =====
if(TOUCH){
document.body.classList.add('touch');
// Pointer Lock на телефонах нет: считаем курсор «захваченным», чтобы работали прежние обработчики
Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cv});
cv.requestPointerLock=()=>{paused=pauseOpen};document.exitPointerLock=()=>{};
addEventListener('click',e=>{const t=e.target.closest('#launchMatch,#resume,[data-queue],#queueCancel');if(!t)return;
if(t.id==='launchMatch'||t.id==='resume')enterMatchScreen();else if(t.id==='queueCancel')leaveMatchScreen();else requestFull()},true);
document.body.insertAdjacentHTML('beforeend',`<div id="mobileHud"><div id="lookZone"></div><div id="joyZone"><div id="joyBase"><div id="joyKnob"></div></div></div>
<button class="tb" id="tFire">ОГОНЬ</button><button class="tb" id="tJump" data-hold="Space">Прыжок</button><button class="tb" id="tDuck">Присед</button><button class="tb" id="tReload" data-hold="KeyR">R</button><button class="tb" id="tAlt">Зум / Нож</button><button class="tb" id="tUse" data-hold="KeyE">E</button><button class="tb" id="tSlot">1–4</button><button class="tb" id="tBuy" data-hold="KeyB">B</button><button class="tb" id="tTab" data-hold="Tab">Счёт</button><button class="tb" id="tMenu">ESC</button><button class="tb" id="tRadio" data-hold="KeyZ">Z</button><button class="tb" id="tDrop" data-hold="KeyG">G</button><button class="tb" id="tSpray" data-hold="KeyT">T</button><div id="rotate">Поверните устройство горизонтально</div></div>`);
const hud=$('mobileHud'),key=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,key:code.startsWith('Digit')?code[5]:code.startsWith('Key')?code[3].toLowerCase():code,bubbles:true})),mouse=(el,type,button)=>el.dispatchEvent(new MouseEvent(type,{button,bubbles:true}));
const releases=[];let shown=false;
function turn(dx,dy){if(!me.alive||pauseOpen||buying)return;const s=.0052/(1+zoom*1.5);me.yaw-=dx*s;me.pitch=Math.max(-1.5,Math.min(1.5,me.pitch-dy*s))}
// один палец на элемент; разные элементы работают одновременно
function touch(el,start,move,end){let id=null,x=0,y=0;const stop=()=>{if(id===null)return;id=null;el.classList.remove('down');end?.()};releases.push(stop);
el.addEventListener('touchstart',e=>{e.preventDefault();if(id!==null)return;const t=e.changedTouches[0];id=t.identifier;x=t.clientX;y=t.clientY;el.classList.add('down');start?.(t)},{passive:false});
el.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===id){move?.(t,t.clientX-x,t.clientY-y);x=t.clientX;y=t.clientY}},{passive:false});
for(const n of['touchend','touchcancel'])el.addEventListener(n,e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===id)stop()},{passive:false})}
const knob=$('joyKnob'),base=$('joyBase');let cx=0,cy=0;
const stick=t=>{let dx=(t.clientX-cx)/50,dy=(t.clientY-cy)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const dead=Math.hypot(dx,dy)<.15;joy.x=dead?0:dx;joy.y=dead?0:-dy;knob.style.transform=`translate(${dx*40}px,${dy*40}px)`};
touch($('joyZone'),t=>{const r=base.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;stick(t)},stick,()=>{joy.x=joy.y=0;knob.style.transform=''});
touch($('lookZone'),null,(t,dx,dy)=>turn(dx,dy));
touch($('tFire'),()=>mouse(cv,'mousedown',0),(t,dx,dy)=>turn(dx,dy),()=>{mouse(window,'mouseup',0);down=false});
touch($('tAlt'),()=>mouse(cv,'mousedown',2),(t,dx,dy)=>turn(dx,dy));
for(const b of hud.querySelectorAll('[data-hold]'))touch(b,()=>key('keydown',b.dataset.hold),null,()=>key('keyup',b.dataset.hold));
let crouch=false;touch($('tDuck'),()=>{crouch=!crouch;key(crouch?'keydown':'keyup','KeyC');$('tDuck').classList.toggle('on',crouch)});
touch($('tSlot'),()=>{const list=[1,2,3,4].filter(n=>n===4?me.nades.length:me.guns?.[n]);if(me.alive&&list.length)select(list[(list.indexOf(me.slot)+1)%list.length])});
touch($('tMenu'),null,null,()=>togglePause());
const shop1=shop;shop=function(){shop1();const b=document.createElement('button');b.textContent='✕ Закрыть магазин';b.onclick=()=>closeShop();$('buy').prepend(b)};
function sync(){const show=phase!=='menu'&&!pauseOpen&&!buying&&$('lobby').style.display==='none';if(crouch&&(!me.alive||!show)){crouch=false;delete keys.KeyC;$('tDuck').classList.remove('on')}
if(show===shown)return;shown=show;hud.style.display=show?'block':'none';if(!show){for(const r of releases)r();down=false;joy.x=joy.y=0}else if(crouch)keys.KeyC=true}
const drawT=draw;draw=function(){drawT();sync()};setInterval(sync,200);
addEventListener('contextmenu',e=>e.preventDefault());
let saved=null;try{saved=localStorage.getItem('saltQuality')}catch(e){}if(!saved){quality='low';$('quality').value='low';applyQuality()}
}

// ===== Ориентация экрана: матч горизонтально, лобби свободно (обычно вертикально) =====
function requestFull(){if(!TOUCH||document.fullscreenElement)return Promise.resolve();try{return Promise.resolve(document.documentElement.requestFullscreen?.()).catch(()=>{})}catch(e){return Promise.resolve()}}
function lockLandscape(){try{screen.orientation?.lock?.('landscape')?.catch(()=>{})}catch(e){}}
function enterMatchScreen(){if(!TOUCH)return;cam.clearViewOffset();requestFull().then(lockLandscape)}
function leaveMatchScreen(){if(!TOUCH)return;try{screen.orientation?.unlock?.()}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen?.()?.catch(()=>{})}catch(e){}}
// на вертикальном экране поднимаем 3D-стенд в свободную область над карточками
let standShifted=false;
function placeStand(){const up=TOUCH&&phase==='menu'&&innerWidth<=768&&innerHeight>innerWidth&&$('playPage').classList.contains('active');
if(up)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.17,innerWidth,innerHeight);else if(standShifted)cam.clearViewOffset();standShifted=up}
addEventListener('resize',placeStand);addEventListener('click',()=>setTimeout(placeStand,0));setInterval(placeStand,250);

// ===== Обновление 2.0: тир, задания, серии, дуга урона, MVP, граффити, дубликаты =====
document.body.insertAdjacentHTML('beforeend','<div id="streak"></div><div id="dmgArc"></div><div id="mvp"></div><div id="aimHud"></div>');
const flashUi=(id,html,ms)=>{const e=$(id);e.innerHTML=html;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('show'),ms)};
// --- задания
const QUESTS=[['kills','Сделать 10 убийств',10,350],['heads','Попасть 3 раза в голову',3,450],['wins','Выиграть 1 матч',1,600]];
function daily(){const d=new Date().toDateString();if(profile.daily?.date!==d)profile.daily={date:d,kills:0,heads:0,wins:0,claimed:[]};return profile.daily}
function paintQuests(){const d=daily(),h='<span class="l-kicker">ЕЖЕДНЕВНЫЕ ЗАДАНИЯ</span>'+QUESTS.map(([k,n,need,cr])=>`<div class="quest"><span>${n} · ${Math.min(need,d[k])}/${need} · +${cr} CR</span><progress max="${need}" value="${d[k]}"></progress>${d.claimed.includes(k)?'<b>✓ Получено</b>':d[k]>=need?`<button class="l-btn" data-claim="${k}">ЗАБРАТЬ НАГРАДУ</button>`:''}</div>`).join('');$('questHome').innerHTML=$('questProfile').innerHTML=h}
function quest(k){daily()[k]++;saveProfile();paintQuests()}
addEventListener('click',e=>{const k=e.target.dataset?.claim;if(!k)return;const d=daily(),q=QUESTS.find(x=>x[0]===k);if(d.claimed.includes(k)||d[k]<q[2])return;d.claimed.push(k);profile.credits+=q[3];saveProfile();refreshCredits();renderCases();paintQuests();uiTone(900,.2)});
const apply2=applyProfile;applyProfile=function(p){apply2(p);paintQuests()};
// --- серии, дуга урона, MVP
let roundKills=new Map(),planter=null,defuser=null;
function showArc(by){if(!by||by===me)return;const dx=by.x-me.x,dz=by.z-me.z,c=Math.cos(me.yaw),s=Math.sin(me.yaw);$('dmgArc').style.transform=`translate(-50%,-50%) rotate(${Math.atan2(dx*c-dz*s,-dx*s-dz*c)}rad)`;flashUi('dmgArc','',600)}
const dmg2=damage;damage=function(q,dmg,by,how,head){const alive=q.alive,hp=q.hp;dmg2(q,dmg,by,how,head);
if(q===me&&q.hp<hp)showArc(by);
if(by===me&&q!==me&&head&&(q.hp<hp||net.match&&!net.server&&q.netId&&alive))quest('heads');
if(!alive||q.alive||!by||by.team===q.team)return;const n=(roundKills.get(by)||0)+1;roundKills.set(by,n);
if(by===me){quest('kills');if(n>1){flashUi('streak',['ДВОЙНОЕ УБИЙСТВО','ТРОЙНОЕ УБИЙСТВО','УЛЬТРА-СЕРИЯ','ЭЙС!'][Math.min(n,5)-2],2000);for(let i=0;i<n;i++)setTimeout(()=>snd(350+n*90+i*140,.18,.22),i*90)}}};
const work2=work;work=function(p,dt){const had=bomb,done=bomb?.done,r=work2(p,dt);if(!had&&bomb)planter=p;if(had&&!done&&had.done)defuser=p;return r};
function showMvp(why){const hero=why.includes('обезврежен')?defuser:why.includes('взорван')?planter:null;let best=hero;if(!best){let top=0;for(const[p,n]of roundKills)if(n>top){top=n;best=p}}
if(!best||phase==='menu')return;const n=roundKills.get(best)||0;flashUi('mvp',`★ MVP РАУНДА: <b></b><br><small>${hero?(why.includes('взорван')?'установка заряда':'обезвреживание заряда'):'убийств: '+n}</small>`,3800);$('mvp').querySelector('b').textContent=best.name}
const end2=endRound;endRound=function(team,why){if(selectedMode==='aim'&&!net.match)return;const was=phase,over=profileMatchPaid;end2(team,why);if(was==='end'||was==='over'||phase===was)return;setTimeout(()=>showMvp(why),0);
if(phase==='over'&&!over&&score[0]>score[1])quest('wins')};
// --- тир
const range=new THREE.Group();range.visible=false;scene.add(range);
const put=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);range.add(o);return o};
const flat=c=>new THREE.MeshBasicMaterial({color:c});
put(new THREE.BoxGeometry(34,.4,46),mat({color:0x3a474d,roughness:.9}),150,-.2,42);for(const x of[133,167])put(new THREE.BoxGeometry(.5,3,46),mat({color:0x5b6a70}),x,1.5,42);put(new THREE.BoxGeometry(34,8,.5),mat({color:0x26343a}),150,4,19);
const targets=[...Array(5)].map(()=>{const t=put(new THREE.CircleGeometry(.55,28),flat(0xe0302a),0,0,0);for(const[r,c,z]of[[.36,0xffffff,.01],[.17,0xe0302a,.02]]){const i=new THREE.Mesh(new THREE.CircleGeometry(r,24),flat(c));i.position.z=z;t.add(i)}return t});
const moveTarget=t=>t.position.set(138+R()*24,.9+R()*4,24+R()*26);
let aim={shots:0,hits:0,end:0};
const resetAim=()=>{aim={shots:0,hits:0,end:0};targets.forEach(moveTarget)};
const round2=startRound;startRound=function(){roundKills=new Map();planter=defuser=null;const isAim=selectedMode==='aim'&&!net.match;range.visible=isAim;
if(!isAim)return round2();selectedMode='dm';try{round2()}finally{selectedMode='aim'}
phase='live';timer=1e9;for(const p of actors)if(p!==me){p.alive=false;p.mesh.visible=false;p.respawnAt=Infinity}Object.assign(me,{x:150,y:0,z:60,yaw:0,pitch:0});give(me,5);select(1);resetAim();say('Тир: 60 секунд с первого выстрела. 1–3 — оружие',4)};
const fire2=fire;fire=function(p){if(selectedMode!=='aim'||net.match||p!==me)return fire2(p);const o=eye(p),c=Math.cos(p.pitch),d=[-Math.sin(p.yaw)*c,Math.sin(p.pitch),-Math.cos(p.yaw)*c],cd=p.cd;fire2(p);if(p.cd===cd||p.cd<=0)return;
const g=p.guns[p.slot];if(g.id)g.mag=W[g.id][4];if(!aim.end)aim.end=T+60;aim.shots++;
let best=null,bt=g.id?99:2.4;for(const t of targets){const v=t.position,dx=v.x-o[0],dy=v.y-o[1],dz=v.z-o[2],k=dx*d[0]+dy*d[1]+dz*d[2];if(k>0&&k<bt&&Math.hypot(dx-d[0]*k,dy-d[1]*k,dz-d[2]*k)<.55){bt=k;best=t}}
if(best){aim.hits++;particle(best.position.x,best.position.y,best.position.z,0xffcc33,18,5,.5,.09);snd(2600,.18,.3);moveTarget(best)}};
const upd2=update;update=function(dt){upd2(dt);if(selectedMode!=='aim'||net.match)return;me.x=Math.max(134,Math.min(166,me.x));me.z=Math.max(50,Math.min(64,me.z));
if(aim.end&&T>=aim.end){const rec=profile.aimBest||0;say(`Время! Попаданий: ${aim.hits}`+(aim.hits>rec?' — новый рекорд':''),4);if(aim.hits>rec){profile.aimBest=aim.hits;saveProfile()}resetAim()}};
const draw2=draw;draw=function(){draw2();const on=selectedMode==='aim'&&!net.match&&phase!=='menu';$('aimHud').style.display=on?'block':'none';$('radar').style.visibility=on?'hidden':'';
if(on){for(const p of actors)if(p!==me)p.mesh.visible=false;const t=`Попаданий: ${aim.hits}  Точность: ${aim.shots?Math.round(aim.hits/aim.shots*100):0}%  Рекорд: ${profile.aimBest||0}  ⏱ ${aim.end?Math.max(0,Math.ceil(aim.end-T)):60}`;$('aimHud').textContent=t;$('top').textContent=''}};
const exit2=exitToMenu;exitToMenu=function(){exit2();range.visible=false;$('aimHud').style.display='none';$('radar').style.visibility=''};$('toMenu').onclick=()=>exitToMenu();
// --- граффити
const tag=document.createElement('canvas');tag.width=tag.height=256;{const g=tag.getContext('2d');g.translate(128,128);g.rotate(-.12);g.strokeStyle='#ff9d00';g.lineWidth=18;g.beginPath();g.moveTo(0,-108);g.lineTo(108,0);g.lineTo(0,108);g.lineTo(-108,0);g.closePath();g.stroke();g.fillStyle='#00d2ff';g.font='bold 88px Arial';g.textAlign='center';g.fillText('СР',0,30);for(let i=0;i<500;i++){g.fillStyle=i%2?'#ff9d00':'#00d2ff';const a=R()*7,r=90+R()*35;g.fillRect(Math.cos(a)*r,Math.sin(a)*r,3,3)}}
const tagMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(tag),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),tagGeo=new THREE.PlaneGeometry(1.4,1.4),tags=[];let sprayAt=-1e9;
function spray(){if(phase==='menu'||phase==='over'||!me.alive||buying||pauseOpen)return;if(T-sprayAt<10&&T>=sprayAt){say(`Баллончик: ещё ${Math.ceil(10-T+sprayAt)} с`,1.5);return}
const o=eye(me),c=Math.cos(me.pitch),d=[-Math.sin(me.yaw)*c,Math.sin(me.pitch),-Math.cos(me.yaw)*c];let t=wallDist(o,d);if(d[1]<0)t=Math.min(t,-o[1]/d[1]);if(t>4){say('Подойдите ближе к стене',1.5);return}
const h=o.map((v,i)=>v+d[i]*t),n=[0,1,0],b=boxes.find(b=>Math.abs(slab(o,d,b.a,b.b)-t)<.002);if(b)for(let i=0;i<3;i++)if(Math.abs(h[i]-b.a[i])<.01||Math.abs(h[i]-b.b[i])<.01){n.fill(0);n[i]=d[i]>0?-1:1;break}
const m=new THREE.Mesh(tagGeo,tagMat);m.position.set(h[0]+n[0]*.02,h[1]+n[1]*.02,h[2]+n[2]*.02);m.lookAt(h[0]+n[0],h[1]+n[1],h[2]+n[2]);scene.add(m);tags.push(m);if(tags.length>8)scene.remove(tags.shift());sprayAt=T;
for(let i=0;i<6;i++)setTimeout(()=>snd(3000+R()*2000,.12,.06,1),i*70)}
addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat)spray()});
const map2=loadMap;loadMap=function(i){for(const m of tags.splice(0))scene.remove(m);map2(i)};
// --- продажа дубликатов
$('sellDupes').onclick=()=>{const seen=new Set(),sell=new Set();for(const it of[...profile.inventory].sort((a,b)=>(b.sell||0)-(a.sell||0))){const k=it.weaponId+'|'+it.skin;seen.has(k)?sell.add(it):seen.add(k)}
if(!sell.size){$('inventoryCount').textContent='ДУБЛИКАТОВ НЕТ';return}const sum=[...sell].reduce((a,i)=>a+(i.sell||0),0);if($('sellDupes').dataset.ok!=='1'){$('sellDupes').dataset.ok='1';$('sellDupes').textContent=`ПОДТВЕРДИТЬ: ${sell.size} шт. за ${sum} CR`;setTimeout(()=>{$('sellDupes').dataset.ok='';$('sellDupes').textContent='ПРОДАТЬ ДУБЛИКАТЫ'},4000);return}
profile.inventory=profile.inventory.filter(i=>!sell.has(i));profile.credits+=sum;$('sellDupes').dataset.ok='';$('sellDupes').textContent='ПРОДАТЬ ДУБЛИКАТЫ';saveProfile();refreshCredits();renderInventory();renderCases();uiTone(500,.2)};
paintQuests();

// ===== 3.0: комнаты, рация, топ-10, дроп оружия, брелоки, killcam, промокоды =====
// --- приватные комнаты
const privSend=d=>connect(()=>send({name:user||'Гость',skin:0,...d}));
$('mkRoom').onclick=()=>privSend({type:'create_private'});
$('joinRoom').onclick=()=>{const code=$('roomCode').value.trim();if(!/^\d{4}$/.test(code))return fail('Нужен код из 4 цифр');privSend({type:'join_private',code})};
$('roomLeave').onclick=()=>{send({type:'cancel_queue'});$('roomBox').hidden=true};
$('roomStart').onclick=()=>send({type:'start_private'});
$('roomMap').onchange=$('roomMode').onchange=()=>send({type:'private_settings',mapId:+$('roomMap').value,mode:$('roomMode').value});
on.private_lobby=m=>{fail('');$('roomBox').hidden=false;$('roomTitle').textContent='Код комнаты: '+m.code;$('roomList').textContent=m.players.join(', ');$('roomMap').value=m.mapId;$('roomMode').value=m.mode;$('roomMap').disabled=$('roomMode').disabled=!m.host;$('roomStart').hidden=!m.host};
on.private_error=m=>fail(m.message);
on.queue_cancelled=()=>{$('queueModal').classList.remove('open');$('roomBox').hidden=true};
const found3=on.match_found;on.match_found=m=>{$('roomBox').hidden=true;found3(m)};
// --- рация
const PHRASES=['Иду на А','Иду на Б','Нужна помощь!','Враг замечен!','Хорошая игра!'];
document.body.insertAdjacentHTML('beforeend','<div id="radioMenu"></div><div id="chat"></div><div id="pickHint"></div><div id="killcam"></div>');
$('radioMenu').innerHTML=PHRASES.map((t,i)=>`<button data-radio="${i}">${i+1}. ${t}</button>`).join('');
const radioOpen=v=>$('radioMenu').classList.toggle('open',v);
function radioShow(name,i){if(!PHRASES[i])return;const line=document.createElement('div');line.textContent=`[Рация] ${name}: ${PHRASES[i]}`;$('chat').append(line);setTimeout(()=>line.remove(),6000);while($('chat').children.length>5)$('chat').firstChild.remove();snd(1100,.07,.2);setTimeout(()=>snd(1500,.07,.2),80);
try{const u=new SpeechSynthesisUtterance(PHRASES[i]);u.lang='ru-RU';u.rate=1.2;speechSynthesis.speak(u)}catch(e){}}
let radioAt=0;function radio(i){radioOpen(false);if(Date.now()-radioAt<1500)return;radioAt=Date.now();radioShow(user||'Вы',i);if(net.match)send({type:'radio_msg',i})}
on.radio_msg=m=>radioShow(byId(m.id)?.name||'Союзник',m.i);
$('radioMenu').onclick=e=>{if(e.target.dataset.radio!==undefined)radio(+e.target.dataset.radio)};
addEventListener('keydown',e=>{if(phase==='menu')return;const open=$('radioMenu').classList.contains('open');
if(e.code==='KeyZ'&&!e.repeat)radioOpen(!open);else if(open&&/^Digit[1-5]$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();radio(+e.code[5]-1)}else if(e.code==='KeyG'&&!e.repeat)useG()},true);
// --- брошенное оружие
const droppedGuns=[];
function dropGun(p,slot,keep){const g=p.guns?.[slot];if(!g)return false;const m=new THREE.Group(),dark=mat({color:0x2b3238,metalness:.7,roughness:.35}),accent=mat({color:slot===1?0x8a5a2c:0x6d7a82});
const L=slot===1?.9:.4;mesh(L,.14,.09,dark,0,0,0,m);mesh(L*.5,.05,.05,dark,L*.7,.03,0,m);mesh(.1,.24,.08,accent,0,-.16,0,m);if(slot===1)mesh(.3,.15,.08,accent,-L*.6,-.03,0,m);
const a=R()*6.28,x=p.x+Math.cos(a)*.6,z=p.z+Math.sin(a)*.6,free=wallDist([p.x,p.y+.5,p.z],[Math.cos(a),0,Math.sin(a)])>.7,d={mesh:m,id:g.id,mag:g.mag,res:g.res,slot,x:free?x:p.x,y:p.y,z:free?z:p.z,at:T};
m.position.set(d.x,d.y+.45,d.z);scene.add(m);droppedGuns.push(d);if(droppedGuns.length>16)scene.remove(droppedGuns.shift().mesh);
if(!keep){if(!p.guns[3])give(p,0);const next=slot!==2&&p.guns[2]?2:slot!==1&&p.guns[1]?1:3;if(p.slot===slot){if(p===me)select(next);else p.slot=next}delete p.guns[slot];if(p===me)viewModel()}return true}
const nearGun=()=>droppedGuns.find(d=>Math.hypot(d.x-me.x,d.z-me.z)<2&&Math.abs(d.y-me.y)<1.5&&T-d.at>.4);
function useG(){if(!me.alive||phase==='menu'||phase==='over'||buying||pauseOpen)return;const d=nearGun();
if(d){if(me.guns[d.slot])dropGun(me,d.slot);droppedGuns.splice(droppedGuns.indexOf(d),1);scene.remove(d.mesh);me.guns[d.slot]={id:d.id,mag:d.mag,res:d.res};select(d.slot);snd(700,.1,.25)}
else if(me.slot===1||me.slot===2){dropGun(me,me.slot);snd(250,.12,.25,1)}}
const clearDrops=()=>{for(const d of droppedGuns.splice(0))scene.remove(d.mesh)};
// --- killcam
let killer=null;
const dmg3=damage;damage=function(q,dmg,by,how,head){const alive=q.alive;dmg3(q,dmg,by,how,head);if(!alive||q.alive)return;
if(q===me)killer=by&&by!==me?{actor:by,weapon:how.name,hp:Math.max(0,Math.round((net.match?by.shownHp??100:by.hp)))}:null;
if(!dropGun(q,1,true))dropGun(q,2,true)};
const cam3=deathCamera;deathCamera=function(){if(!_death.on)_enterDeath();const d=_death,e=T-d.at,box=$('killcam');
if(!killer||e>=1.8){box.style.display='none';return cam3()}
const k=killer.actor,dx=k.x-d.x,dz=k.z-d.z,dy=k.y+1.3-d.y-.9,turn=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-d.yaw),Math.cos(Math.atan2(-dx,-dz)-d.yaw)),s=Math.min(1,e/.8),ease=s*s*(3-2*s);
_placeCam(d.x,d.y+1.65-.8*Math.min(1,e/1.2),d.z,Math.atan2(dy,Math.hypot(dx,dz))*ease,d.yaw+turn*ease,0,1);$('deathVignette').style.opacity=.45;
box.style.display='block';box.textContent=`Вас устранил: ${k.name} · Оружие: ${killer.weapon} · Осталось HP: ${killer.hp}`};
const state3=on.player_state;on.player_state=m=>{const p=byId(m.id);if(p&&Number.isFinite(m.hp))p.shownHp=m.hp;state3(m)};
setInterval(()=>{if(net.match&&me.alive)send({type:'hp',hp:Math.max(0,me.hp|0)})},500);
on.hp=m=>{const p=byId(m.id);if(p)p.shownHp=+m.hp||0};
// --- брелоки
const CHARMS={shell:['Золотая гильза',0xe8b830],salt:['Кристалл соли',0xdff6ff],skull:['Череп рубежа',0xd9d2bd],amber:['Янтарный куб',0xff9d00]};
let pivot=null,swing={x:0,z:0,vx:0,vz:0},lastCd=0;
function rollCharm(){if(R()>=.15)return;const keys_=Object.keys(CHARMS),k=keys_[R()*keys_.length|0];profile.charms=profile.charms||[];const fresh=!profile.charms.includes(k);if(fresh)profile.charms.push(k);else profile.credits+=100;saveProfile();
setTimeout(()=>{flashUi('mvp',fresh?`🔗 Брелок: <b>${CHARMS[k][0]}</b>`:`Повторный брелок: +100 CR`,3500);paintCharms();refreshCredits()},5200)}
function paintCharms(){const own=profile.charms||[];$('charmBar').innerHTML='<span class="l-pill">БРЕЛОКИ (15% из кейсов)</span>'+[['','Без брелока'],...own.map(k=>[k,CHARMS[k]?.[0]])].map(([k,n])=>`<button class="l-btn ${(profile.charm||'')===k?'':'secondary'}" data-charm="${k}">${n}</button>`).join('')}
$('charmBar').onclick=e=>{const k=e.target.dataset.charm;if(k===undefined)return;profile.charm=k;saveProfile();paintCharms()};
const view3c=viewModel;viewModel=function(){view3c();pivot=null;const root=vm.children[0],c=CHARMS[profile.charm];if(!root||!c||me.slot>2)return;
pivot=new THREE.Group();pivot.position.set(.17,-.22,-.45);root.add(pivot);const m=mat({color:c[1],metalness:.8,roughness:.25,emissive:c[1],emissiveIntensity:.18}),dark=mat({color:0x111111});
const add=(geo,mt,x,y,z)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);pivot.add(o);return o};
add(new THREE.CylinderGeometry(.004,.004,.07,6),m,0,-.035,0);const k=profile.charm;
if(k==='shell'){add(new THREE.CylinderGeometry(.018,.018,.065,12),m,0,-.1,0);add(new THREE.ConeGeometry(.018,.028,12),m,0,-.147,0).rotation.z=Math.PI}
else if(k==='salt'){add(new THREE.OctahedronGeometry(.035),m,0,-.105,0).scale.y=1.5}
else if(k==='skull'){add(new THREE.SphereGeometry(.032,14,10),m,0,-.1,0);add(new THREE.BoxGeometry(.034,.022,.034),m,0,-.133,0);for(const z of[-.012,.012])add(new THREE.SphereGeometry(.008,8,8),dark,-.028,-.098,z)}
else add(new THREE.BoxGeometry(.05,.05,.05),m,0,-.1,0).rotation.set(.5,.6,0)};
const draw3b=draw;let tPrev=performance.now();draw=function(){draw3b();const now=performance.now(),dt=Math.min(.033,(now-tPrev)/1000);tPrev=now;
if(pivot){if(me.cd>lastCd+.01){swing.vx+=2.5;swing.vz+=R()-.5}const walk=me.moving?Math.sin(bob)*14:0;swing.vz+=(-45*swing.z-3*swing.vz+walk)*dt;swing.vx+=(-45*swing.x-3*swing.vx)*dt;swing.z+=swing.vz*dt;swing.x+=swing.vx*dt;pivot.rotation.set(swing.x,0,swing.z)}lastCd=me.cd;
for(const d of droppedGuns){d.mesh.rotation.y+=dt*2;d.mesh.position.y=d.y+.45+Math.sin(T*3+d.x)*.06}
const d=me.alive&&phase!=='menu'?nearGun():null;$('pickHint').style.display=d?'block':'none';if(d)$('pickHint').textContent=`[G] Подобрать ${W[d.id][0]}`;
if(me.alive||phase==='menu')$('killcam').style.display='none';if(phase==='menu'){radioOpen(false);$('pickHint').style.display='none'}};
const round3=startRound;startRound=function(){clearDrops();killer=null;radioOpen(false);round3();if(phase==='live'||phase==='freeze')for(const p of actors)if(p.alive&&!p.guns[2])give(p,1)};
const map3=loadMap;loadMap=function(i){clearDrops();map3(i)};
const exit3=exitToMenu;exitToMenu=function(){exit3();clearDrops();$('chat').textContent=''};
// --- топ-10
on.leaderboard=m=>{const host=$('leaders');host.textContent='';m.top.forEach((p,i)=>{const r=document.createElement('div');r.className='lead';for(const t of[i+1,p.name,rankOf(p.elo)[1],p.elo+' ELO',p.kills+' убийств']){const s=document.createElement('span');s.textContent=t;r.append(s)}host.append(r)});if(!m.top.length)host.textContent='Пока нет игроков'};
const askTop=()=>{$('leaders').textContent='Загрузка…';connect(()=>send({type:'get_leaderboard'}))};
document.querySelector('[data-page="profilePage"]').addEventListener('click',askTop);$('leadRefresh').onclick=askTop;
// --- промокоды
const CODES={SALT2026:[1000,0],FRONTIER:[1500,0],PROAIM:[500,25]};
$('promoGo').onclick=()=>{const code=$('promo').value.trim().toUpperCase(),c=CODES[code],say_=t=>$('promoMsg').textContent=t;if(!Object.hasOwn(CODES,code))return say_('Такого кода нет');profile.usedCodes=profile.usedCodes||[];if(profile.usedCodes.includes(code))return say_('Код уже использован');
profile.usedCodes.push(code);profile.credits+=c[0];profile.elo+=c[1];saveProfile();refreshCredits();renderCases();paintAccount();$('promo').value='';say_(`+${c[0]} CR${c[1]?` и +${c[1]} ELO`:''}`)};
const apply3=applyProfile;applyProfile=function(p){apply3(p);paintCharms()};
paintCharms();
// вход сразу после загрузки страницы, если он был сохранён
if(savedAuth())connect();
