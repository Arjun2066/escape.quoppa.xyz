import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
const gl=new GLTFLoader(), tl=new THREE.TextureLoader(), cache={};
export async function model(id){ cache[id]??=gl.loadAsync(`/a/models/${id}/model.gltf`).then(g=>g.scene); const s=(await cache[id]).clone(true); s.traverse(o=>{if(o.isMesh){o.material=o.material.clone();
  if(/glass|lense/i.test(o.material.name)){o.material=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.12,roughness:.05,metalness:0});}}}); return s;}
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function put(o,x,y,z,{ry=0,rx=0,rz=0,s=1}={}){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);return o;}
export const tint=(o,c,re=/./)=>{o.traverse(m=>{if(m.isMesh&&re.test(m.material.name))m.material.color.set(c)});return o;};
export async function pbr(id,rx,ry,extra={}){const t=async(n,srgb)=>{const x=await tl.loadAsync(`/a/tex/${id}/${n}.jpg`);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rx,ry);if(srgb)x.colorSpace=THREE.SRGBColorSpace;return x;};
  const[m,r,n]=await Promise.all([t('diff',1),t('rough'),t('nor')]);return new THREE.MeshPhysicalMaterial({map:m,roughnessMap:r,normalMap:n,roughness:1,metalness:0,...extra});}
export const brass=(o={})=>new THREE.MeshPhysicalMaterial({color:0xc08a3e,metalness:1,roughness:.28,...o});
export const steel=(o={})=>new THREE.MeshPhysicalMaterial({color:0x8d9299,metalness:1,roughness:.32,...o});
export const paint=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.6,...o});
export const glow=(c,i)=>new THREE.MeshStandardMaterial({color:0,emissive:c,emissiveIntensity:i,roughness:1});
export const mesh=(g,m,x=0,y=0,z=0,o={})=>put(new THREE.Mesh(g,m),x,y,z,o);
export const box=(w,h,d,m,x=0,y=0,z=0,r=.006,o={})=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),m,x,y,z,o);
export const cyl=(r,h,m,x=0,y=0,z=0,o={},r2=r,seg=48)=>mesh(new THREE.CylinderGeometry(r2,r,h,seg),m,x,y,z,o);
export const torus=(R,r,m,x=0,y=0,z=0,o={})=>mesh(new THREE.TorusGeometry(R,r,20,64),m,x,y,z,o);
export const group=(...c)=>{const g=new THREE.Group();if(c.length)g.add(...c);return g;};
export const named=(n,o)=>{o.userData.hot=n;return o;};
export function canvasTex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function damask(){return canvasTex(512,768,(g,w,h)=>{g.fillStyle='#0f2b25';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){g.fillStyle=`rgba(255,255,255,${i%8?.012:.0})`;g.fillRect(i,0,2,h);}
  const leaf=(x,y,r,l,wd)=>{g.save();g.translate(x,y);g.rotate(r);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(wd,-l*.3,wd*.8,-l*.75,0,-l);g.bezierCurveTo(-wd*.8,-l*.75,-wd,-l*.3,0,0);g.fill();g.restore();};
  const motif=(x,y)=>{g.save();g.translate(x,y);g.fillStyle='#1b4639';for(let i=-3;i<=3;i++)leaf(0,10,i*.42,150-Math.abs(i)*22,22);for(let i=-2;i<=2;i++)leaf(0,30,Math.PI+i*.45,110-Math.abs(i)*20,17);
    g.strokeStyle='#1b4639';g.lineWidth=7;for(const s of[1,-1]){g.save();g.scale(s,1);g.beginPath();g.moveTo(0,150);g.bezierCurveTo(70,120,128,60,118,-30);g.bezierCurveTo(112,-90,60,-88,66,-50);g.bezierCurveTo(70,-34,92,-38,88,-54);g.stroke();leaf(112,30,.9,46,11);leaf(96,74,1.2,46,11);leaf(118,-18,.4,44,10);g.restore();}
    g.fillStyle='#8a6a34';g.globalAlpha=.55;g.beginPath();g.ellipse(0,14,11,17,0,0,7);g.fill();g.globalAlpha=1;g.restore();};
  for(const[x,y]of[[128,192],[384,576],[384,-192],[128,960]])motif(x,y);motif(640,-192);motif(-128,576);});}
export function clipHole(geo,b){ // drop the part of the mesh inside box b, splitting triangles on its side planes
  const g=geo.index?geo.toNonIndexed():geo.clone(),names=['position','normal','uv'].filter(n=>g.attributes[n]),out={};names.forEach(n=>out[n]=[]);
  const get=i=>Object.fromEntries(names.map(n=>{const a=g.attributes[n];return[n,Array.from({length:a.itemSize},(_,k)=>a.getComponent(i,k))]}));
  const lerp=(p,q,t)=>Object.fromEntries(names.map(n=>[n,p[n].map((v,k)=>v+(q[n][k]-v)*t)]));
  const split=(poly,ax,val,sign)=>{const inn=[],o=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],dp=(p.position[ax]-val)*sign,dq=(q.position[ax]-val)*sign;(dp<=0?inn:o).push(p);if(dp*dq<0){const m=lerp(p,q,dp/(dp-dq));inn.push(m);o.push(m);}});return[inn,o];};
  const emit=p=>{for(let i=1;i+1<p.length;i++)for(const v of[p[0],p[i],p[i+1]])names.forEach(n=>out[n].push(...v[n]));};
  for(let i=0;i<g.attributes.position.count;i+=3){let poly=[get(i),get(i+1),get(i+2)];const parts=[];
    for(const[ax,val,s]of[[0,b.x1,1],[0,b.x0,-1],[1,b.y1,1],[1,b.y0,-1],[2,b.z1,1],[2,b.z0,-1]]){if(poly.length<3)break;const[a,o]=split(poly,ax,val,s);if(o.length>2)parts.push(o);poly=a;}
    if(poly.length>2)parts.forEach(emit);else emit([get(i),get(i+1),get(i+2)]);}
  const r=new THREE.BufferGeometry();names.forEach(n=>r.setAttribute(n,new THREE.Float32BufferAttribute(out[n],g.attributes[n].itemSize)));return r;}
export function shelves(obj,xr=.45){obj.updateMatrixWorld(true);const h={};const a=V(),b=V(),c=V(),n=V();obj.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,p=g.attributes.position;for(let i=0;i<p.count;i+=3){[a,b,c].forEach((v,k)=>v.fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld));n.crossVectors(b.clone().sub(a),c.clone().sub(a));const ar=n.length()/2;if(n.y/2/ar>.9){const y=((a.y+b.y+c.y)/3).toFixed(2);h[y]=(h[y]||0)+ar;}}});return Object.entries(h).filter(e=>e[1]>.12).map(e=>+e[0]).sort((x,y)=>x-y);}

export function softEnv(top=[.9,.62,.38],bot=[.08,.1,.16]){const w=64,h=32,d=new Float32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=y/h,i=(y*w+x)*4;const win=(x>38&&x<48&&y>14&&y<24)?3.2:0;const strip=(x>8&&x<20&&y>18&&y<24)?3.5:0;for(let c=0;c<3;c++)d[i+c]=.35*(bot[c]*(1-t)+top[c]*t)+win*[.55,.7,1][c]*.6+strip*top[c];d[i+3]=1;}const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.LinearSRGBColorSpace;t.needsUpdate=true;return t;}
