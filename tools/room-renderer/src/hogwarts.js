// The Headmaster's Office: a round tower room seen three ways, the cabinet, the potion shelf and the items.
import {THREE,V,model,put,tint,pbr,brass,steel,paint,glow,mesh,box,cyl,torus,group,named,canvasTex,softEnv} from './kit.js';
import * as M from './magic.js';import {rng,drawSymbol,lathe,smooth} from './sculpt.js';
const cam=(a,fov,from,to)=>{const c=new THREE.PerspectiveCamera(fov,a,.02,60);c.position.set(...from);c.lookAt(...to);c.updateMatrixWorld();return c;};
const lamp=(c,i,x,y,z,r=.03)=>{const l=new THREE.PointLight(c,i);l.position.set(x,y,z);l.radius=r;return l;};
const area=(c,i,w,h,from,to)=>{const l=new THREE.RectAreaLight(c,i,w,h);l.position.set(...from);l.lookAt(...to);l.visibleToCameraRays=false;return l;};
const WARM=0xffa04d,COOL=0x5f8dff,R=5.2,CZ=2.6;
/** Where the round wall is at a given x, and the turn that makes a prop face the middle of the room. */
const wall=(x,off=0)=>{const a=Math.asin(x/R),r=R-off;return{x:r*Math.sin(a),z:CZ-r*Math.cos(a),ry:-a};};
const onWall=(o,x,y,off=0,k={})=>{const w=wall(x,off);return put(o,w.x,y,w.z,{ry:w.ry,...k});};
const stage=(e=.5)=>{const s=new THREE.Scene();s.background=new THREE.Color(0x020304);s.environment=softEnv();s.environmentIntensity=e;s.add(new THREE.AmbientLight(0xffffff,0));return s;};
const stoneMat=async(rx,ry,c=0x8b8a92,id='castle_wall_slates')=>pbr(id,rx,ry,{color:c});
const smoothStone=(rx=1,ry=1,c=0x9c9a9a)=>pbr('marble_01',rx,ry,{color:c,roughness:1});
const archPts=(w,h,y0=0,n=22)=>{const p=[[-w/2,y0],[w/2,y0],[w/2,y0+h]];for(let i=1;i<=n;i++){const a=i/n*Math.PI/3;p.push([-w/2+w*Math.cos(a),y0+h+w*Math.sin(a)]);}for(let i=n-1;i>=0;i--){const a=i/n*Math.PI/3;p.push([w/2-w*Math.cos(a),y0+h+w*Math.sin(a)]);}return p.map(q=>new THREE.Vector2(...q));};
const archHeight=(w,h)=>h+w*Math.sin(Math.PI/3);
const ring=(outer,inner,depth,m)=>{const o=[...outer.slice(1),outer[0]],i=[...inner.slice(1),inner[0]];i[0].y=i.at(-1).y=o[0].y;const s=new THREE.Shape([...o,...i.reverse()]);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:32});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.7,uv.getY(i)*.7);return new THREE.Mesh(g,m);};
async function tower({ribs=[-3.95,-1.7,1.62,3.98],arches=[]}={}){const g=group();const w=await stoneMat(17,2.4),t=await smoothStone(.8,.8),floor=await pbr('monastery_stone_floor',4.2,4.2,{color:0x8f8478});w.side=THREE.DoubleSide;
  g.add(mesh(new THREE.CylinderGeometry(R,R,4.6,160,1,true),w,0,2.3,CZ),mesh(new THREE.CircleGeometry(R,96),floor,0,0,CZ,{rx:-Math.PI/2}),mesh(new THREE.CircleGeometry(R,96),paint(0x14110f),0,4.6,CZ,{rx:Math.PI/2}));
  for(const[y,h,d]of[[.11,.22,.16],[.95,.07,.1],[3.42,.1,.14],[3.55,.1,.24]])g.add(put(new THREE.Mesh(new THREE.TorusGeometry(R-.01,h/2,14,160),t),0,y,CZ,{rx:Math.PI/2,s:[1,1,1.15]}));
  for(const x of ribs){const c=group(cyl(.1,3.1,t,0,1.75,0,{},.1),cyl(.17,.2,t,0,.3,0,{},.13),cyl(.12,.16,t,0,3.24,0,{},.19),box(.36,.14,.34,t,0,.13,0,.02),box(.4,.08,.36,t,0,3.36,0,.02));for(const s of[-1,1])c.add(cyl(.045,2.9,t,s*.13,1.75,-.04));g.add(onWall(c,x,0,.1));}
  for(const[x,ww,h]of arches){g.add(onWall(ring(archPts(ww+.26,h+.05),archPts(ww,h,-.01),.12,t),x,.02,.08));}
  return g;}
/** Adds floating candles. Flames go to the glow list. */
function candles(list,flames,i=26){const g=group();for(const[x,y,z,h,s=1]of list){const c=M.taper(h,i),o=group(c.body,c.flame);put(o,x,y,z,{s:s*1.5});flames.push(c.flame);g.add(o);}return g;}
const COLORS=[0x7a2f26,0x2f4d3a,0x6d5a35,0x2b3c5e,0x4e2f4a,0x5c3b22];
async function books(n,c,sx=1){const b=await model('book_encyclopedia_set_01');tint(b,c,/cover/);b.children.slice(n).forEach(k=>k.removeFromParent());b.scale.set(sx,1,1);return b;}
const scroll=(m,l=.3)=>group(cyl(.022,l,m,0,0,0,{rz:Math.PI/2}),torus(.022,.004,paint(0x7a1218),0,0,0,{ry:Math.PI/2}));

// ───────── the desk, the perch and the door
async function office(a,{ajar=false,orb=true}={}){const s=stage(),flames=[];s.add(await tower({ribs:[-1.86,1.66],arches:[]}));const wood=await pbr('dark_wooden_planks',1.2,.6,{color:0xa06a42}),panel=await pbr('dark_paneled_wood',.5,.6,{color:0x8a5636}),stone=await smoothStone(1,1),gd=M.gold();
  // door in a carved stone arch
  const d=await model('large_castle_door');tint(d,0xa47a56);const dw=group(put(d,0,0,.1,{s:[1.0,.98,1]}),mesh(new THREE.PlaneGeometry(1.8,2.6),paint(0x040404),0,1.4,.02));named('door',dw);s.add(onWall(dw,3.02,.02,.2));
  // the cabinet
  const cb=await model('GothicCabinet_01');tint(cb,0x5b4334);if(ajar)cb.traverse(o=>{if(/door1$|door3$/.test(o.name))o.rotation.y-=.9;if(/door2$|door4$/.test(o.name))o.rotation.y+=.9;});const cab=named('cabinet',group(put(cb,0,0,0,{s:.98})));if(ajar)cab.add(mesh(new THREE.PlaneGeometry(1.35,1.95),new THREE.MeshStandardMaterial({color:0,emissive:0x6fa8ff,emissiveIntensity:1.6,emissiveMap:canvasTex(128,192,(g,w,h)=>{const r=g.createRadialGradient(64,120,6,64,110,110);r.addColorStop(0,'#fff');r.addColorStop(.4,'#4a6ea8');r.addColorStop(1,'#05080f');g.fillStyle=r;g.fillRect(0,0,w,h);})}),0,1.2,.36));onWall(cab,-2.95,0,.62);
  if(ajar)s.add(lamp(0x8fbcff,5,-2.3,1.3,-.35,.15));
  // the hat on its bracket
  const lea=await pbr('brown_leather',1.4,1.4,{color:0x8a6242});const ht=named('hat',group(put(M.hat(lea),0,.05,0,{s:.98,ry:-.12})));const sh=group(box(.95,.05,.42,wood,0,0,0,.01),box(.05,.26,.3,wood,-.33,-.14,-.04,.02),box(.05,.26,.3,wood,.33,-.14,-.04,.02),ht);
  if(orb)sh.add(named('orb',mesh(new THREE.SphereGeometry(.046,32,24),glow(0xa4ccff,3),.29,.066,.15)));put(await books(5,COLORS[0]),-.4,.025,-.03,{s:.8});onWall(sh,-1.12,1.86,.24);s.add(sh);
  if(orb){const p=wall(-1.0,.5);s.add(lamp(0x9cc4ff,.35,p.x+.15,1.99,p.z+.05,.02));}
  // sleeping headmasters
  for(const[x,y,seed,w,h]of[[-1.12,2.86,3,.5,.62],[-.42,3.0,5,.42,.54],[-.4,2.18,11,.46,.6],[.28,2.86,8,.54,.68],[.98,3.02,14,.42,.54],[.96,2.24,20,.46,.58],[-1.98,3.12,23,.34,.42]])s.add(onWall(M.portrait(seed,w,h),x,y,.05,{}));
  // shelves of books behind the chair
  const th=M.throne(wood,await pbr('velour_velvet',1,1,{color:0x7a1f2a}),gd);s.add(put(th,.02,0,-1.05));
  // perch and phoenix
  const ph=group(put(M.perch(),0,0,0),named('fawkes',put(M.phoenix(),.0,1.52,0,{s:1.02,ry:.42})));put(ph,1.42,0,-1.0);
  // desk
  const lion=await model('lion_head');tint(lion,0xc89a55);const dk=group(M.desk(wood,panel,gd,lion));const T=.875;
  const par=(i)=>canvasTex(512,680,(g,w,h)=>{g.fillStyle='#dcc592';g.fillRect(0,0,w,h);const q=rng(i+2);for(let k=0;k<900;k++){g.fillStyle=`rgba(${90+q()*60},60,20,${q()*.07})`;g.beginPath();g.arc(q()*w,q()*h,q()*22,0,7);g.fill();}g.fillStyle='#38210f';g.font='italic 27px "Snell Roundhand",Georgia';for(let y=0;y<13;y++)g.fillText(['For whoever comes after me','boomslang, one vial','stir until it sulks','nine drops of luck','the lights know','lion, eagle, serpent','never trust a quiet cauldron'][(y+i)%7],54,110+y*42);if(i)drawSymbol(g,'eagle',w/2,560,120,'#6d3a1c');});
  const nt=named('notes',group());for(const[i,x,z,r]of[[0,-.1,0,.12],[1,.17,.02,-.1]])nt.add(mesh(new THREE.PlaneGeometry(.27,.36),new THREE.MeshPhysicalMaterial({map:par(i),roughness:.9,side:THREE.DoubleSide}),x,.052+i*.004,z,{rx:-Math.PI/2+.02,rz:r}));nt.add(box(.6,.045,.42,await pbr('brown_leather',.6,.5,{color:0x7c4a34}),.03,.024,0,.012));
  for(let i=0;i<4;i++)nt.add(mesh(new THREE.PlaneGeometry(.085,.113),new THREE.MeshPhysicalMaterial({map:M.cardTex(i),roughness:.3,clearcoat:.6}),-.44+i*.075,.012+i*.003,.12+.03*(i%2),{rx:-Math.PI/2,rz:.5-i*.3}));put(nt,.0,T,.12,{rx:.0});dk.add(nt);
  const sweets=named('sweets',group());const bowl=lathe(smooth([[0,0],[.05,0],[.03,.03],[.09,.05],[.12,.1],[.115,.102],[.08,.06],[0,.05]],40),M.silver());sweets.add(bowl);const q=rng(8);for(let i=0;i<22;i++)sweets.add(mesh(new THREE.SphereGeometry(.018,20,14),new THREE.MeshPhysicalMaterial({color:0xf6d84a,roughness:.15,clearcoat:1,emissive:0xc79a10,emissiveIntensity:.25}),(q()-.5)*.14,.075+q()*.045,(q()-.5)*.14,{s:[1.25,.9,.9]}));put(sweets,.56,T,.2,{s:1.15});dk.add(sweets);
  dk.add(put(M.instrument(0),-.55,T,-.1,{s:1.25}),put(M.instrument(2),-.8,T,.12,{s:1.05}),put(M.instrument(1),.82,T,-.12,{s:.95}));
  for(const[x,z,h]of[[-.62,-.26,.2],[.72,-.24,.24],[-.7,-.3,.15]]){const c=M.taper(h);dk.add(put(group(cyl(.045,.012,brass(),0,.006,0),cyl(.024,.03,brass(),0,.02,0),put(c.body,0,h+.03,0),group(c.flame).translateY(h+.03)),x,T,z,{s:1.25}));flames.push(c.flame);}
  const quill=group(mesh((await import('./sculpt.js')).feather(.34,.05,.12),new THREE.MeshPhysicalMaterial({color:0xb7261a,roughness:.6,side:THREE.DoubleSide}),0,.34,0),lathe([[0,0],[.035,0],[.04,.03],[.02,.05],[.018,.06]],M.silver()));put(quill.children[0],.06,.36,0,{rz:-.25});dk.add(put(quill,.38,T,-.1));const bk=await books(4,COLORS[3]);put(bk,-.5,T+.05,.27,{rz:-Math.PI/2,ry:.3,s:.9});
  const pile=group();for(let i=0;i<4;i++)pile.add(box(.25-.02*(i%2),.036,.18,paint(COLORS[i+1],{roughness:.6}),.0,.02+i*.038,0,.006,{ry:.2*(i%3-1)}),box(.24-.02*(i%2),.028,.17,paint(0xd3bf90),.006,.02+i*.038,.004,.003,{ry:.2*(i%3-1)}));put(pile,.86,T,.18);dk.add(pile);put(dk,0,0,.02);s.add(area(0xffc08a,6,1.6,.5,[0,1.7,3.6],[0,.4,.4]));
  // a round rug
  const rug=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#3d0f18';g.fillRect(0,0,w,w);g.strokeStyle='#b98a45';for(const[r,l]of[[490,14],[452,4],[330,8],[312,3],[150,8]]){g.lineWidth=l;g.beginPath();g.arc(w/2,w/2,r,0,7);g.stroke();}['lion','eagle','serpent','badger'].forEach((n,i)=>{const t=i*Math.PI/2+.785;drawSymbol(g,n,w/2+Math.cos(t)*240,w/2+Math.sin(t)*240,120,'#b98a45');});for(let i=0;i<24;i++){const t=i*Math.PI/12;g.save();g.translate(w/2+Math.cos(t)*392,w/2+Math.sin(t)*392);g.rotate(t);g.fillStyle='#b98a45';g.beginPath();g.ellipse(0,0,26,9,0,0,7);g.fill();g.restore();}for(let i=0;i<20000;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.18})`;g.fillRect(Math.random()*w,Math.random()*w,3,2);}});
  s.add(mesh(new THREE.CircleGeometry(1.9,96),new THREE.MeshPhysicalMaterial({map:rug,roughness:1,sheen:1,sheenRoughness:.6,sheenColor:new THREE.Color(0x553322)}),0,.008,.6,{rx:-Math.PI/2}));
  s.add(candles([[-2.15,2.95,-.9,.2],[-1.55,3.12,-.4,.16],[.62,3.2,-.7,.2],[1.95,3.05,-.9,.22],[2.1,2.7,-.2,.14],[-.75,3.28,-.1,.16],[3.0,3.15,-.2,.18],[-2.9,3.2,-.1,.15]],flames));
  s.add(lamp(WARM,5,-1.85,2.75,-.5,.08),lamp(WARM,5,1.9,2.85,-.6,.08),lamp(WARM,3,.55,3.0,-.3,.08),lamp(WARM,1.1,-.62,1.3,.0,.03),lamp(WARM,1.1,.75,1.35,.02,.03));
  const fg=group(candles([[-1.16,2.12,2.35,.22,1.1],[-.86,2.3,2.0,.17,1],[1.2,2.2,2.3,.2,1.1]],[],14),tint(put(await model('ArmChair_01'),1.18,-.1,2.45,{ry:-2.5,s:1.2}),0x4c1a24));s.add(fg);
  s.add(cab,dk,ph,area(COOL,8,3,2,[-3.4,3.4,3.6],[0,.8,-1.2]),area(0xffc590,1.6,4,2,[1,3.2,5],[0,1,-1]),area(0xffb878,7,.9,.9,[1.0,3.3,1.0],[3.0,1.2,-1.5]),area(0xffb878,6,.8,.8,[-1.4,3.3,1.0],[-2.9,1.2,-1.3]),area(0xffd2a0,9,.5,.5,[-.2,3.0,1.6],[0,.9,.3]),area(0xffd0a0,5,.35,.35,[2.3,2.7,.9],[1.42,1.55,-1]));
  return{scene:s,camera:cam(a,38,[0,1.6,4.35],[0,1.62,-2]),layers:{mid:{cabinet:cab,perch:ph,desk:dk},fg},glow:{flames:[flames,'#ffb45e',.9],orb:[orb?[ht.parent.getObjectByName('orb')??sh.children.find(o=>o.userData.hot==='orb')].filter(Boolean):[],'#8fc0ff',.9]},exposure:1.38};}

// ───────── potions and curiosities
async function shelfOf(rows,seed,w=1.24){const q=rng(seed),g=group(),C=[0x3fd46a,0x35a7ff,0xff5a36,0xb04cff,0xffc02e,0x27d8c4,0xff4f9a,0x9bd12f];for(const y of rows){let x=-w/2+.06;while(x<w/2-.04){const k=Math.floor(q()*6),sc=.72+q()*.42,p=M.potion(k,C[Math.floor(q()*C.length)],q()>.35?.12+q()*.22:.03);put(p,x,y,(q()-.5)*.14+.05,{s:sc,ry:(q()-.5)*.8});g.add(p);x+=[.24,.15,.26,.21,.2,.09][k]*sc+.015+q()*.03;}}return g;}
async function alcove(a,{stage:st=0}={}){const s=stage(.45),flames=[];s.add(await tower({ribs:[-1.66,1.66,3.98]}));const wood=await pbr('dark_wooden_planks',1.2,.6,{color:0x9a6a48}),stone=await smoothStone(.9,.9),rough=await stoneMat(.8,.8,0x8d857b),pewter=await pbr('metal_plate',1.6,.8,{color:0xd4d8e0,metalness:.8});
  // bookcase of potions
  const bc=await model('wooden_bookshelf_worn');tint(bc,0x6e4a34);const sh=named('shelves',group(put(bc,0,0,0,{s:1.32}),put(await shelfOf([.39,.67,.96,1.28,1.66].map(y=>y*1.32+.012),21,1.66),0,0,.04)));sh.add(put(await model('brass_vase_02'),-.55,2.72,0,{s:.9}),put(await model('concrete_cat_statue'),.15,2.72,.0,{s:.6}),put(await model('wooden_lantern_01'),.6,2.72,0,{s:1.0}));s.add(onWall(sh,-2.72,0,.5));
  // the hearth
  const h=group();const face=new THREE.Shape([[-1.12,0],[1.12,0],[1.12,2.02],[.82,2.2],[.82,4.4],[-.82,4.4],[-.82,2.2],[-1.12,2.02]].map(p=>new THREE.Vector2(...p)));face.holes.push(new THREE.Path(archPts(1.36,.6,.02)));const fg0=new THREE.ExtrudeGeometry(face,{depth:.5,bevelEnabled:false});h.add(new THREE.Mesh(fg0,rough));h.add(put(ring(archPts(1.54,.62),archPts(1.34,.6,-.01),.06,stone),0,0,.5),box(2.44,.11,.92,stone,0,2.08,.27,.02),box(2.3,.07,.82,stone,0,1.99,.27,.02),mesh(new THREE.PlaneGeometry(1.7,2.2),paint(0x17120f),0,1.1,-.12),box(2.5,.1,1.25,stone,0,.04,.45,.02));for(const x of[-.66,.66])h.add(box(.03,2,.6,paint(0x1c1613),x,1,.2));put(h,0,0,-2.42);s.add(h);
  for(const[o,x,sc]of[[await model('mantel_clock_01'),-.8,1.3],[await model('brass_vase_03'),.92,1.25],[await model('brass_vase_04'),.7,1.2]])s.add(put(o,x,2.135,-1.8,{s:sc}));s.add(put(await model('horse_statue_01'),-.45,2.135,-1.8,{s:1.2,ry:.3}));
  // cauldron over the fire
  const hot=st===2,liq=glow(hot?0xffd36a:st===1?0xffb020:0x39e06a,hot?7:st===1?2.6:1.5);const cd=M.cauldron(pewter,liq,{r:.42});const cg=group(put(cd.obj,0,.83,0));for(let i=0;i<3;i++){const t=i*2.094+.5;cg.add(cyl(.016,.62,steel({color:0x35332f,roughness:.6}),Math.cos(t)*.36,.33,Math.sin(t)*.36,{rx:Math.sin(t)*.12,rz:-Math.cos(t)*.12}));}cg.add(torus(.36,.016,steel({color:0x35332f,roughness:.6}),0,.52,0,{rx:Math.PI/2}));named('cauldron',cg);
  const log=paint(0x2a1a10,{roughness:.95});for(const[x,z,r]of[[-.12,.08,.4],[.14,.02,-.5],[0,-.1,1.4]])cg.add(cyl(.05,.6,log,x,.14,z,{rz:Math.PI/2,ry:r}));const fire=[];const q=rng(12);for(let i=0;i<17;i++){const f=M.flame(3.2+q()*3.4,i%3?13:20);f.material=glow(i%3?0xff7a1e:0xffb545,i%3?10:18);put(f,(q()-.5)*.56,.14,(q()-.5)*.34,{s:[2.6+q()*2,2.4+q()*3.0,2.6]});cg.add(f);fire.push(f);}
  const sparks=[],num=[];if(hot){const gm=glow(0xffcf5e,26),q2=rng(77);const pts=k=>{const an=q2()*6.283,v=.5+q2()*1.1,up=1.9+q2()*1.7;return t=>V(Math.cos(an)*v*t*.8,1.13+up*t-2.1*t*t,Math.abs(Math.sin(an))*v*t*.75);};
    for(let i=0;i<150;i++){const f=pts(i),t=.08+q2()*.9,p=f(t);if(p.y<.2)continue;const o=mesh(new THREE.SphereGeometry(.0065+q2()*.013,10,8),gm,p.x,p.y,p.z);cg.add(o);sparks.push(o);if(i%3===0){const c=new THREE.CatmullRomCurve3([f(Math.max(0,t-.16)),f(t-.08),f(t)]);const w=mesh(new THREE.TubeGeometry(c,8,.0036,5),gm);cg.add(w);sparks.push(w);}}
    const core=mesh(new THREE.SphereGeometry(.13,32,24),glow(0xfff2c4,20),0,1.24,0,{s:[1,1.35,1]});cg.add(core);sparks.push(core);
    const ng=glow(0xffc85a,12);const one=()=>group(box(.045,.42,.03,ng,0,0,0,.01),box(.12,.045,.03,ng,-.035,.165,0,.01,{rz:.6}),box(.16,.04,.03,ng,0,-.21,0,.01)),eight=()=>group(torus(.082,.0225,ng,0,.115,0),torus(.105,.0225,ng,0,-.105,0));
    const code=named('code',group(put(one(),-.52,0,0),put(eight(),-.18,0,0),put(eight(),.18,0,0),put(one(),.52,0,0)));put(code,0,2.72,-1.9+.42-.43+.02);cg.add(code);num.push(code);code.position.set(0,2.0,-.42);}
  put(cg,0,.1,-1.92+.45);if(hot){num[0].position.set(0,2.62,-.43);}
  // sword in its case, instruments on a table
  const cs=named('sword',group());const br=M.gold();cs.add(box(.62,.86,.5,await pbr('dark_paneled_wood',.5,.6,{color:0x70452f}),0,.43,0,.012),box(.7,.05,.58,wood,0,.88,0,.012),box(.6,.03,.48,paint(0x5a1018,{sheen:1,sheenColor:new THREE.Color(0xaa3344)}),0,.915,0,.01));for(const x of[-.28,.28])for(const z of[-.21,.21])cs.add(box(.02,1.34,.02,br,x,1.58,z,.004));for(const y of[.925,2.25])for(const z of[-.21,.21])cs.add(box(.58,.02,.02,br,0,y,z,.004));for(const y of[.925,2.25])for(const x of[-.28,.28])cs.add(box(.02,.02,.44,br,x,y,0,.004));
  const gl=M.glass(0xdfeaff,.07);cs.add(mesh(new THREE.PlaneGeometry(.56,1.3),gl,0,1.58,.212),box(.6,.03,.48,br,0,2.275,0,.01),put(M.sword(),0,1.92,.02,{s:1.06}));onWall(cs,2.98,0,.66);s.add(cs);
  const tb=named('instruments',group(put(await model('side_table_tall_01').catch(()=>new THREE.Group()),0,0,0,{s:1.15})));const top=new THREE.Box3().setFromObject(tb).max.y||.8;console.log('table',top);tb.add(put(M.instrument(3),-.13,top,.06,{s:1.35}),put(M.instrument(0),.12,top,-.02,{s:1.2}),put(M.instrument(1),.0,top,.13,{s:.85}));const smoke=group();const qs=rng(19);for(const[x,z]of[[-.13,.06],[.12,-.02],[0,.13]])for(let i=0;i<1;i++){const ph=qs()*6;const c=new THREE.CatmullRomCurve3(Array.from({length:9},(_,k)=>V(x+Math.sin(k*.9+ph)*.012*k,top+.42+k*.075,z)));const o=mesh(new THREE.TubeGeometry(c,40,.006+.004*i,8),paint(0));o.visible=false;o.userData.ghost=true;smoke.add(o);}tb.add(smoke);put(tb,1.86,0,-1.05);s.add(tb);
  s.add(onWall(M.portrait(31,.42,.54),1.95,2.75,.05),onWall(put(await model('kite_shield'),0,0,0),3.55,2.85,.06,{s:.6}));
  s.add(put(await model('wooden_bucket_02'),-1.32,0,-1.35,{s:1.0}),put(await model('brass_pot_01'),1.15,.09,-1.25,{s:1.0}),put(await model('brass_pan_01'),-1.02,.1,-1.0,{s:1.0,ry:.5}));
  s.add(candles([[-1.75,3.05,-.8,.2],[-.95,2.88,-.5,.15],[1.2,3.1,-.7,.2],[2.15,3.2,-.6,.16],[2.7,2.95,.1,.18],[-2.6,3.25,.0,.16]],flames));
  s.add(lamp(WARM,5,-1.6,2.8,-.5,.08),lamp(WARM,4.2,1.7,2.9,-.4,.08),lamp(0xff7a28,hot?6:9,0,.42,-1.2,.14),lamp(hot?0xffc65a:st?0xffae3a:0x4cf07a,hot?26:st?3:2.2,0,hot?1.65:1.42,-1.3,.12));if(hot)s.add(lamp(0xffc65a,4,0,2.7,-1.4,.1));
  const fg=group(candles([[-1.2,2.2,2.3,.22,1.1],[1.02,2.28,2.1,.18,1],[1.28,2.05,2.5,.2,1]],[],14));fg.add(put(await model('wooden_stool_01'),-1.3,0,2.35,{s:1.25}),put(M.potion(0,0x39e06a,1.2),-1.18,.56,2.3,{s:.9}),put(M.potion(3,0xb04cff,1.2),-1.36,.56,2.42,{s:.8}));s.add(fg);
  s.add(cg,area(COOL,8,3,2,[3.6,3.3,3.4],[0,.8,-1.2]),area(0xffc590,1.3,4,2,[-1,3.2,5],[0,1,-1]),area(0xffb878,6,.8,.8,[-1.5,3.2,1.0],[-2.7,1.3,-1.4]),area(0xcfe0ff,7,.5,.5,[2.0,3.2,1.0],[2.9,1.6,-1.2]),area(0xffc890,4,.7,.5,[0,3.1,1.4],[0,1.2,-1.5]));
  const gw={flames:[[...flames,...fire],'#ffa648',.85],smoke:[smoke.children,'#c4d2ee',.42],cauldron:[hot?[...sparks,...num]:[cd.liquid],hot?'#ffc552':st?'#ffb53a':'#55f088',hot?.62:.7]};
  return{scene:s,camera:cam(a,38,[0,1.6,4.35],[0,1.62,-2]),layers:{mid:{cauldron:cg},fg},glow:gw,exposure:1.38};}

// ───────── balcony window, telescope and griffin
const WIN={lw:.92,gap:.1,h:1.72};
function windowTex(lit){const W=3.2,H=3.7,K=460;return canvasTex(W*K,H*K,(g,w,h)=>{const X=x=>(x+W/2)*K,Y=y=>h-y*K;const q=rng(6);
  const sky=g.createLinearGradient(0,Y(3.6),0,Y(.55));sky.addColorStop(0,'#0a1636');sky.addColorStop(.6,'#23437f');sky.addColorStop(1,'#6f93c9');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){g.fillStyle=`rgba(230,240,255,${.2+q()*.8})`;g.beginPath();g.arc(q()*w,q()*h*.7,.8+q()*2.4,0,7);g.fill();}
  const mx=X(.72),my=Y(1.72);let m=g.createRadialGradient(mx,my,8,mx,my,430);m.addColorStop(0,'#fff');m.addColorStop(.17,'#eef4ff');m.addColorStop(.19,'rgba(190,212,255,.55)');m.addColorStop(1,'rgba(120,150,230,0)');g.fillStyle=m;g.fillRect(0,0,w,h);
  const hill=(y,a,c,s)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6)g.lineTo(x,Y(y)-(Math.sin(x*.004*s+s)*.5+Math.sin(x*.011*s)*.28+Math.sin(x*.031+s)*.08+.6)*a);g.lineTo(w,h);g.fill();};hill(.98,150,'#1b3462',1.3);hill(.92,90,'#122647',2.1);
  // the lake, with the moon laid across it
  const lk=g.createLinearGradient(0,Y(.92),0,h);lk.addColorStop(0,'#4d70a8');lk.addColorStop(.35,'#1a315c');lk.addColorStop(1,'#050b1a');g.fillStyle=lk;g.fillRect(0,Y(.92),w,h);for(let i=0;i<340;i++){const y=Y(.92)+Math.pow(q(),1.4)*(h-Y(.92)),d=(y-Y(.92))/(h-Y(.92));g.fillStyle=`rgba(225,236,255,${(.55-.35*d)*q()})`;const ww=(14+q()*70)*(1+d*2);g.fillRect(mx+(q()-.5)*(70+d*360)-ww/2,y,ww,1.5+d*3);}
  g.fillStyle='#060d1d';for(const[x,b,t]of[[-1.32,.11,1.28],[-1.2,.2,1.12],[-1.02,.09,1.42],[-.9,.14,1.16],[-.72,.08,1.3]]){g.fillRect(X(x),Y(t),b*K,Y(.88)-Y(t));g.beginPath();g.moveTo(X(x)-6,Y(t));g.lineTo(X(x+b/2),Y(t+.17));g.lineTo(X(x+b)+6,Y(t));g.fill();}g.fillStyle='#ffc56a';for(let i=0;i<20;i++)g.fillRect(X(-1.3+q()*.62),Y(.96+q()*.2),4,8);
  // coloured quarries: borders and tops
  const lead=(f,lw=9)=>{g.strokeStyle='#05070b';g.lineWidth=lw;g.beginPath();f();g.stroke();};const cols=['#7a1420','#c08a1e','#174a8a','#1a6a44','#5a2478'];
  [-1,0,1].forEach((n,li)=>{const cx=n*(WIN.lw+WIN.gap),x0=cx-WIN.lw/2,b=.085;for(let y=.02,k=0;y<2.6;y+=.17,k++)for(const x of[x0,x0+WIN.lw-b]){g.globalAlpha=.86;g.fillStyle=cols[(k+li*2)%5];g.fillRect(X(x),Y(y+.17),b*K,.17*K);g.globalAlpha=1;lead(()=>g.rect(X(x),Y(y+.17),b*K,.17*K),6);}
    g.globalAlpha=.8;for(let k=0;k<12;k++){const a0=k*Math.PI/6;g.fillStyle=cols[(k*2+li)%5];g.beginPath();g.moveTo(X(cx),Y(2.0));g.arc(X(cx),Y(2.0),.44*K,a0,a0+Math.PI/6);g.fill();}g.globalAlpha=1;for(let k=0;k<12;k++){const a0=k*Math.PI/6;lead(()=>{g.moveTo(X(cx)+Math.cos(a0)*.29*K,Y(2.0)+Math.sin(a0)*.29*K);g.lineTo(X(cx)+Math.cos(a0)*.44*K,Y(2.0)+Math.sin(a0)*.44*K);},6);}lead(()=>g.arc(X(cx),Y(2.0),.44*K,0,7));
    const md=g.createRadialGradient(X(cx),Y(2.0),10,X(cx),Y(2.0),.3*K);if(lit){md.addColorStop(0,'#6a4208');md.addColorStop(1,'#2a1503');}else{md.addColorStop(0,'#2b3958');md.addColorStop(1,'#141c30');}g.fillStyle=md;g.beginPath();g.arc(X(cx),Y(2.0),.29*K,0,7);g.fill();lead(()=>g.arc(X(cx),Y(2.0),.29*K,0,7),11);
    if(lit){g.shadowColor='#ffb52e';g.shadowBlur=46;drawSymbol(g,['lion','eagle','serpent'][li],X(cx),Y(2.0),.45*K,'#ffe08a');drawSymbol(g,['lion','eagle','serpent'][li],X(cx),Y(2.0),.45*K,'#fff0b8');g.shadowBlur=0;}
    g.globalAlpha=.75;for(let k=0;k<4;k++){g.fillStyle=cols[(k+li)%5];g.beginPath();g.moveTo(X(cx),Y(2.55));g.lineTo(X(cx-.4+k*.2),Y(3.0));g.lineTo(X(cx-.2+k*.2),Y(3.0));g.fill();}g.globalAlpha=1;
    for(let y=.3;y<1.5;y+=.3)lead(()=>{g.moveTo(X(x0+b),Y(y));g.lineTo(X(x0+WIN.lw-b),Y(y));},5);lead(()=>{g.moveTo(X(cx),Y(0));g.lineTo(X(cx),Y(1.56));},5);});});}
function runes(){const g=group(),m=glow(0xffc95a,9),q=rng(41);for(const n of[-1,0,1]){const cx=n*(WIN.lw+WIN.gap);for(let i=0;i<18;i++){const a=i/18*6.283,r=group();for(let k=0;k<3;k++)r.add(box(.008,.028+q()*.03,.006,m,(q()-.5)*.034,(q()-.5)*.026,0,.002,{rz:[0,.7,-.7,1.57][Math.floor(q()*4)]}));put(r,cx+Math.cos(a)*.365,2.0+Math.sin(a)*.365,.02,{rz:a-1.571});g.add(r);}}return g;}
async function balcony(a,{lit=false,open=false,wand=true}={}){const s=stage(lit?.3:.4),flames=[];s.add(await tower({ribs:[-1.98,1.98]}));const t=await smoothStone(.8,.8,0x9a948c),gst=await smoothStone(2,2,0x8c8a86),gd=M.gold({color:0xc08f36});
  // tracery
  const win=named('window',group());const pane=mesh(new THREE.PlaneGeometry(3.2,3.7),new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:windowTex(lit),emissiveIntensity:lit?1.15:1.0}),0,1.85,0);
  const outer=archPts(3.42,1.62,-.06,40),sh=new THREE.Shape(outer);for(const n of[-1,0,1])sh.holes.push(new THREE.Path(archPts(WIN.lw,WIN.h,.0,30).map(p=>new THREE.Vector2(p.x+n*(WIN.lw+WIN.gap),p.y))));for(const[x,y,r]of[[-.51,2.98,.2],[.51,2.98,.2]])sh.holes.push(new THREE.Path().absarc(x,y,r,0,Math.PI*2,true));sh.holes.push(new THREE.Path().absarc(0,3.55,.34,0,Math.PI*2,true));
  const eg=new THREE.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:36});const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.7,uv.getY(i)*.7);win.add(new THREE.Mesh(eg,t),put(pane,0,1.85,.03),put(ring(archPts(3.74,1.66,-.06,40),archPts(3.42,1.62,-.07,40),.2,t),0,0,-.02),box(3.9,.12,.5,t,0,-.1,.12,.02));const rn=runes();if(lit){put(rn,0,0,.05);win.add(rn);}put(win,0,.52,-2.42);
  const mx=-2.42+.2;s.add(area(COOL,lit?5:7.5,2.8,2.6,[0,2.0,mx+.1],[0,.2,3]));
  if(lit)for(const n of[-1,0,1])s.add(lamp(0xffc255,2.4,n*1.02,2.52,-1.98,.12));
  // stray lights
  const orbs=[];const og=group();if(!lit)for(const[x,y,z,r]of[[-.98,2.62,-1.6,.085],[.05,2.42,-1.45,.1],[1.02,2.66,-1.6,.085],[-.45,1.72,-1.1,.06],[.62,1.55,-1.0,.065],[-1.5,1.9,-.9,.055],[1.42,3.2,-1.3,.06],[-.3,3.25,-1.5,.055]]){const o=mesh(new THREE.SphereGeometry(r*.6,32,24),glow(0xffe6b8,16),x,y,z);orbs.push(o);og.add(o);if(r>.08)s.add(lamp(0xffd9a0,2.2,x,y,z+.02,.09));}named('lights',og);
  // telescope
  const wood=await pbr('dark_wooden_planks',.4,1,{color:0x9a6a48});const tel=named('telescope',M.telescope(wood));put(tel,-2.35,0,-.75,{s:1.12,ry:-.35});s.add(tel);
  // griffin
  const gr=named('griffin',group(M.plinth(gst,gd,open,wand),put(M.griffin(gst),0,.83,-.05,{s:1.0,ry:0})));put(gr,2.22,0,-.98,{ry:-.4,s:.93});
  if(open&&wand)s.add(lamp(0xffd9a0,1.0,2.0,.7,.1,.04));
  // globe, star charts, parapet
  s.add(put(await model('treasure_chest'),-3.15,0,-.35,{s:.85,ry:.75}),put(await model('brass_vase_01'),-1.55,.0,-1.75,{s:.8}));const pap=await pbr('brown_leather',.5,.5,{color:0xd9bd8a});for(let i=0;i<5;i++)s.add(put(scroll(paint(0xd8c292,{roughness:.9}),.42),-3.05+.07*i,.62+.03*(i%2),-.32+.04*i,{ry:.5+i*.25}));
  s.add(candles([[-2.75,2.85,-.6,.2],[-2.0,3.15,-.5,.16],[2.3,3.2,-.4,.18],[3.0,2.95,-.1,.2]],flames,lit?16:20));s.add(lamp(WARM,lit?2:2.8,-2.4,2.6,-.2,.08),lamp(WARM,lit?2.4:2.8,2.75,2.75,.1,.08));
  const fg=group(candles([[-1.2,2.24,2.3,.22,1.1],[1.16,2.16,2.35,.2,1.1]],[],12));fg.add(box(.24,.13,.4,t,-1.62,.62,2.2,.02),lathe(smooth([[0,0],[.09,0],[.05,.08],[.1,.25],[.05,.42],[.09,.5],[0,.5]],40),t).translateX(-1.62).translateY(.06).translateZ(2.2));s.add(fg);
  s.add(win,og,gr,area(0xffc590,lit?1.1:1.7,4,2,[1,3.2,5],[0,1,-1]),area(0xffcf9a,lit?6:7,.7,.7,[1.0,3.0,1.5],[2.4,1.4,-.9]),area(COOL,5,.5,.5,[3.4,2.6,-.2],[2.4,1.6,-.95]),area(0xffcf9a,5,.6,.6,[-1.2,3.0,1.3],[-2.35,1.2,-.75]));
  const gw={flames:[flames,'#ffb45e',.85]};if(lit)gw.runes=[[rn],'#ffc04a',.7];else gw.lights=[[og],'#ffd79a',1.25];
  const mids={window:win,griffin:gr};if(!lit)mids.lights=og;
  return{scene:s,camera:cam(a,38,[0,1.6,4.35],[0,1.62,-2]),layers:{mid:mids,fg},glow:gw,exposure:1.38};}

// ───────── inside the cabinet
async function vault(a,{open=false}={}){const s=stage(.4);const wood=await pbr('dark_paneled_wood',1.1,.9,{color:0x5f3f2e}),pl=await pbr('dark_wooden_planks',1.4,.4,{color:0x80553a}),stone=await smoothStone(1.4,1.4,0xa39d95),gd=M.gold();
  s.add(box(3.4,2.4,.04,wood,0,.9,-.72,.01),box(3.4,.08,1.6,pl,0,-.04,0,.012));for(const x of[-1.34,1.34])s.add(box(.12,2.4,1.4,pl,x,.9,-.05,.02));const aw=t=>ring(archPts(1.18,.72,0),archPts(1.06,.7,-.01),.05,t);s.add(put(aw(gd),-.62,.12,-.7),put(aw(gd),.66,.12,-.7));
  const P=M.pensieve(stone,glow(0x9cc8ff,2.4));named('pensieve',P.obj);put(P.obj,-.62,.0,-.06,{s:1.02});s.add(P.obj,lamp(0x9cc6ff,3.4,-.62,1.12,.02,.16));
  // memories in phials
  for(let i=0;i<6;i++){const c=group(put(M.potion(5,0x5c9dff,.7,false),0,0,0,{s:.9}));put(c,-1.17+i*.085+(i>2?.86:0),i%2?.0:.0,-.48+.03*(i%2));s.add(c);}s.add(box(2.4,.03,.2,pl,0,1.5,-.6,.006));for(let i=0;i<13;i++)s.add(put(M.potion(5,[0x5c9dff,0x7f8cff,0x4fc8ff][i%3],i%4?.7:.2,false),-1.1+i*.183,1.515,-.6,{s:.95}));
  const ch=await model('treasure_chest');ch.traverse(o=>{if(/lid$/.test(o.name)&&open)o.rotation.x-=1.75;if(/lock$/.test(o.name)&&open)o.visible=false;});tint(ch,0xb08868);const cg=group(put(ch,0,0,0,{s:.98}));
  const kp=named('keypad',group(box(.2,.155,.024,gd,0,0,0,.012),mesh(new THREE.PlaneGeometry(.165,.05),new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveIntensity:1.5,emissiveMap:canvasTex(512,156,(g,w,h)=>{g.fillStyle='#160800';g.fillRect(0,0,w,h);g.fillStyle=open?'#9fd2ff':'#ffae48';g.font='bold 104px Georgia';g.textAlign='center';g.fillText(open?'1 8 8 1':'· · · ·',w/2,114);})}),0,.038,.014)));for(let i=0;i<4;i++)kp.add(cyl(.0165,.014,M.gold({roughness:.4,color:0x8a5f22}),-.063+i*.042,-.036,.015,{rx:Math.PI/2}));if(!open)cg.add(put(kp,0,.33,.29));else cg.add(put(kp,0,.24,.272));
  let cup=null;const gl=[P.light];if(open){cup=named('cup',M.cup(.5));put(cup,0,.12,-.04,{s:.46});cg.add(cup,box(.84,.06,.42,paint(0x1a2548,{sheen:1,sheenColor:new THREE.Color(0x5577cc)}),0,.12,0,.03));s.add(lamp(0x2f7dff,.9,.66,1.02,.25,.1));}named('chest',cg);put(cg,.66,0,-.08,{ry:-.12});s.add(cg);
  const flames=[];for(const[x,z,h]of[[-1.12,.3,.22],[1.18,.32,.18],[.08,-.35,.26]]){const c=M.taper(h);s.add(put(group(cyl(.05,.012,brass(),0,.006,0),cyl(.024,.03,brass(),0,.02,0),put(c.body,0,h+.03,0),group(c.flame).translateY(h+.03)),x,0,z,{s:1.3}));flames.push(c.flame);}
  s.add(lamp(WARM,.8,-1.1,.5,.36,.03),lamp(WARM,.8,1.12,.48,.4,.03),lamp(WARM,.7,.08,.62,-.3,.03),area(0xffc48a,4.5,.9,.6,[.2,1.9,1.6],[.5,.3,0]),area(COOL,3,.6,.8,[-1.7,1.2,1.5],[-.5,.6,0]));
  const g={flames:[flames,'#ffb45e',.8],pool:[gl,'#8fc2ff',.8]};if(cup)g.cup=[[cup],'#2f7dff',.5];
  return{scene:s,camera:cam(a,35,[.02,1.12,2.5],[.02,.6,-.1]),glow:g,bake:true,exposure:1.38};}

// ───────── the shelf to search
async function potionshelf(a){const s=stage(.45);const w=await pbr('dark_wooden_planks',1.4,.3,{color:0xa87654}),back=await pbr('dark_paneled_wood',1.2,1,{color:0x6d4938});
  s.add(box(2.3,1.4,.03,back,0,.55,-.3));for(const y of[-.02,.47,.98])s.add(box(2.3,.04,.62,w,0,y,0));for(const x of[-1.02,1.02])s.add(box(.05,1.4,.62,w,x,.5,0));
  const add=async(o,x,y,z,k={},n)=>{const m=put(typeof o==='string'?await model(o):o,x,y+(k.dy??0),z,k);if(n)named(n,m);s.add(m);return m;};const y1=0,y2=.49;const C=[0x3fd46a,0x35a7ff,0xff5a36,0xb04cff,0xffc02e,0x27d8c4,0xff4f9a,0x9bd12f];
  const q=rng(34);for(const[y,x0,x1]of[[y1,-.95,.95],[y2,-.95,.95]]){let x=x0;while(x<x1){const k=Math.floor(q()*6),sc=1.05+q()*.42;await add(M.potion(k,C[Math.floor(q()*8)],q()>.3?.05+q()*.12:.02),x,y,-.17+(q()-.5)*.06,{s:sc,ry:(q()-.5)});x+=[.25,.16,.27,.22,.2,.1][k]*sc+.01;}}
  const mid=[[y1,-.8,0,2],[y1,-.12,3,0],[y1,.78,1,5],[y2,-.38,4,6],[y2,.86,2,3],[y2,-.9,5,1]];for(const[y,x,k,c]of mid)await add(M.potion(k,C[c],.13),x,y,.05,{s:.95,ry:.2});
  await add('concrete_cat_statue',.34,y2,.03,{s:.52,ry:-.35});await add('brass_vase_03',-.6,y2,.08,{s:1.1});await add('brass_pot_02',.42,y1,-.02,{s:.92});await add('marble_bust_01',-.1,y2,-.06,{s:.62,ry:.3});await add('ornate_medieval_dagger',.58,y1,.22,{rz:0,rx:-Math.PI/2,ry:0,s:.6,dy:.012});await add('seadogs_compass',-.36,y1,.2,{s:1.2,ry:.5});await add('round_spectacles',.12,y1,.24,{s:.9,dy:.022,ry:.3});await add('magnifying_glass_01',.68,y2,.17,{rx:-.2,rz:-.4,s:.6,dy:.015});await add(M.instrument(0),-.68,y1,.12,{s:.85});await add(M.instrument(3),.58,y2,.02,{s:1.05});await add(M.instrument(2),.98-.12,y1,.16,{s:.8});await add('wooden_candlestick',-.25,y2,.14,{s:.85});
  await add(M.boomslang(),-.56,y1,.17,{s:.17,ry:.15},'boomslang');await add(M.felix(),.14,y2,.18,{s:.155,ry:-.1},'felix');await add(M.deluminator(false),.27,y1,.18,{s:.125,dy:.02,rx:-.95,ry:-.25,rz:.35},'deluminator');
  s.add(lamp(WARM,.9,-.9,.9,.36,.03),area(0xffc48a,8,.9,.5,[-.7,1.35,1.4],[0,.4,0]),area(COOL,3.4,.6,.8,[1.5,.7,1.1],[.2,.3,0]),area(0xffd0a0,5,1.4,.4,[.2,.3,1.7],[0,.12,0]));
  return{scene:s,camera:cam(a,35.5,[0,.56,1.82],[0,.41,0]),exposure:1.5};}

const center=o=>{const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V()),z=b.getSize(V()).length();o.position.sub(c);const g=group(o);g.scale.setScalar(2.0/z);return group(g);};
const item=(make,tilt=0,z=3.4)=>async()=>{const s=new THREE.Scene();const{RoomEnvironment}=await import('three/examples/jsm/environments/RoomEnvironment.js');s.environment=new THREE.PMREMGenerator(globalThis.__renderer).fromScene(new RoomEnvironment()).texture;const c=center(make());const g=group(c);if(tilt)c.rotation.z=tilt;s.add(g);const k=new THREE.DirectionalLight(0xffdca8,3);k.position.set(2,3,4);const r=new THREE.DirectionalLight(0x7aa0ff,2);r.position.set(-3,1,-2);s.add(k,r);s.environmentIntensity=.8;return{scene:s,camera:cam(1,36,[0,.25,z],[0,0,0]),spin:g,exposure:1.15};};
/** A single prop on a plain ground, for checking models quickly. */
const look=(make,z=2.4,y=.6,h=.5)=>async a=>{const s=stage(1);s.add(await make(),area(0xffd2a0,9,1,1,[1.5,2.6,2.2],[0,y,0]),area(COOL,6,1,1,[-2,1.5,1],[0,y,0]),mesh(new THREE.CircleGeometry(4,48),paint(0x4a4540),0,0,0,{rx:-Math.PI/2}));return{scene:s,camera:cam(a,34,[0,y+h,z],[0,y,0]),exposure:1.5};};
export const scenes={hwOffice:a=>office(a),hwOfficeB:a=>office(a,{orb:false}),hwOfficeC:a=>office(a,{orb:false,ajar:true}),hwOfficeD:a=>office(a,{ajar:true}),hwAlcove:a=>alcove(a),hwAlcoveB:a=>alcove(a,{stage:1}),hwAlcoveC:a=>alcove(a,{stage:2}),
  hwBalcony:a=>balcony(a),hwBalconyB:a=>balcony(a,{lit:true}),hwBalconyC:a=>balcony(a,{lit:true,open:true}),hwBalconyD:a=>balcony(a,{lit:true,open:true,wand:false}),hwVault:a=>vault(a),hwVaultB:a=>vault(a,{open:true}),hwShelf:potionshelf,
  lookGriffin:look(async()=>put(group(M.plinth(await smoothStone(2,2,0x8c8a86),M.gold(),true,true),put(M.griffin(await smoothStone(2,2,0x8c8a86)),0,.83,-.05)),0,0,0,{ry:-.4}),4.6,1.15),lookPhoenix:look(async()=>group(M.perch(),put(M.phoenix(),0,1.52,0,{ry:.4})),2.3,1.4,.15),
  lookSmall:look(async()=>{const g=group(put(M.hat(await pbr('brown_leather',1.4,1.4,{color:0x8a6242})),-.95,.0,0,{s:1}),put(M.pensieve(await smoothStone(1.4,1.4),glow(0x9cc8ff,2)).obj,.0,0,-.3,{s:.7}),put(M.sword(),.75,.95,0),put(M.cup(),1.15,0,0,{s:.45}));const c=M.cauldron(await pbr('metal_plate',1.6,.8,{color:0xd4d8e0,metalness:.8}),glow(0x39e06a,1.5));g.add(put(c.obj,-.45,.35,.35,{s:.7}));for(let i=0;i<4;i++)g.add(put(M.instrument(i),.2+i*.14,0,.5,{s:.9}));for(let i=0;i<6;i++)g.add(put(M.potion(i,[0x3fd46a,0x35a7ff,0xff5a36,0xb04cff,0xffc02e,0xcfe4ff][i]),-.2+i*.17,0,.8,{s:.7}));return g;},3,.45,.35),
  item_vial:item(()=>M.boomslang()),item_felix:item(()=>M.felix()),item_delumbroken:item(()=>M.deluminator(false)),item_delum:item(()=>M.deluminator(true)),item_orb:item(()=>M.orbShard()),item_wand:item(()=>M.elderWand(),-.75,2.6),item_cup:item(()=>M.cup(.9))};
