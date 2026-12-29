// Small sculpting helpers: a signed-distance mesher (surface nets), feathers, and engraved symbols.
import {THREE,V} from './kit.js';
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;return(Math.sqrt(a*a+b*b+c*c)-1)*Math.min(rx,ry,rz);};
export const cap=(x,y,z,a,b,ra,rb)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];const t=Math.min(1,Math.max(0,(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz)));return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-(ra+(rb-ra)*t);};
export function sculpt(f,lo,hi,step,mat,uv=1){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/step)+1),[X,Y,Z]=n,d=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)d[id(i,j,k)]=f(lo[0]+i*step,lo[1]+j*step,lo[2]+k*step);
  const vi=new Int32Array(X*Y*Z).fill(-1),P=[];const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=C.map(c=>d[id(i+c[0],j+c[1],k+c[2])]);let s=0;v.forEach(q=>{if(q<0)s++});if(!s||s===8)continue;let p=[0,0,0],m=0;for(const[a,b]of E){if((v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)p[q]+=C[a][q]+(C[b][q]-C[a][q])*t;m++;}vi[id(i,j,k)]=P.length;P.push([lo[0]+(i+p[0]/m)*step,lo[1]+(j+p[1]/m)*step,lo[2]+(k+p[2]/m)*step]);}
  const tri=[];const quad=(a,b,c,e,fl)=>{if(a<0||b<0||c<0||e<0)return;fl?tri.push(a,c,b,a,e,c):tri.push(a,b,c,a,c,e);};
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=d[id(i,j,k)]<0;
    if(s!==d[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!s);
    if(s!==d[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!s);
    if(s!==d[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!s);}
  const e=step*.6,N=P.map(([x,y,z])=>{const g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=Math.hypot(...g)||1;return g.map(q=>q/l);});
  const pos=[],nor=[],uvs=[];for(let t=0;t<tri.length;t+=3){const q=[tri[t],tri[t+1],tri[t+2]],m=[0,1,2].map(a=>Math.abs(N[q[0]][a]+N[q[1]][a]+N[q[2]][a])),ax=m[0]>m[1]&&m[0]>m[2]?0:m[1]>m[2]?1:2;for(const w of q){const p=P[w];pos.push(...p);nor.push(...N[w]);uvs.push((ax===0?p[2]:p[0])*uv,(ax===1?p[2]:p[1])*uv);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));return new THREE.Mesh(g,mat);}
/** A feather that starts at the origin and points along -y, bending toward +z at the tip. */
export function feather(len,wid,bend=.1,tip=.9,thick=0){const g=new THREE.PlaneGeometry(1,1,6,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=.5-p.getY(i);const w=wid*.5*Math.pow(Math.sin(Math.PI*Math.min(1,.08+t*tip)),.55);p.setXYZ(i,u*w,-t*len,bend*t*t*len-Math.abs(u)*w*.35+thick);}g.computeVertexNormals();return g;}
/** Many feathers in a few draw calls: one mesh per colour. */
export class Plumage{constructor(){this.b=new Map();}
  add(geo,mat,pos,down,out){const y=down.clone().normalize().negate(),z=out.clone().addScaledVector(y,-out.dot(y)).normalize(),x=new THREE.Vector3().crossVectors(y,z);const m=new THREE.Matrix4().makeBasis(x,y,z).setPosition(pos);if(!this.b.has(mat))this.b.set(mat,[]);this.b.get(mat).push(geo.clone().applyMatrix4(m).toNonIndexed());}
  build(){const g=new THREE.Group();for(const[mat,l]of this.b){const o=new THREE.BufferGeometry();for(const[n,s]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(l.reduce((t,q)=>t+q.attributes[n].array.length,0));let k=0;for(const q of l){a.set(q.attributes[n].array,k);k+=q.attributes[n].array.length;}o.setAttribute(n,new THREE.BufferAttribute(a,s));}g.add(new THREE.Mesh(o,mat));}return g;}}
export const lathe=(pts,mat,seg=64)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat);
export const smooth=(pts,n=40)=>new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),false,'centripetal').getPoints(n).map(p=>[Math.max(0,p.x),p.y]);
export const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
/** Same drawings as src/ui/Glyph.tsx, in a 48 unit box. */
const mir=p=>p.map(([x,y])=>[48-x,y]).reverse();const poly=p=>'M'+p.map(q=>q.join(' ')).join('L')+'z';
const mane=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16-Math.PI/2,r=i%2?16.5:22.5;return[+(24+Math.cos(a)*r).toFixed(1),+(24+Math.sin(a)*r).toFixed(1)];});
const wing=[[27,14],[32,10],[43,5],[47,13],[43,14.5],[46.500,21],[41,21],[43,27.500],[37,26],[38,32.500],[32,29],[29,31],[30,36],[34,44],[28,42],[24,46.500]];
export const SYMBOL={
  lion:[poly(mane)+'M24 11.500a12.500 12.500 0 1 0 0 25 12.500 12.500 0 0 0 0-25z'+'M24 14c6 0 10 4.500 10 10 0 4-3 6-4.500 9-1 2-3 3-5.500 3s-4.500-1-5.500-3C17 30 14 28 14 24c0-5.500 4-10 10-10z'+'M17.500 21.500l5 2.500-4 1.500zM30.500 21.500l-5 2.500 4 1.500zM21 28h6l-2.200 3v1.800h-1.600V31z'],
  eagle:[poly([...wing,...mir(wing)])+'M24 2.500c4 0 5.500 3 5 6.500L28 15h-8l-1-4-6-1.500c1.500-4 5-7 11-7zM23 6.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z'],
  serpent:['M9 7.500c3-4 9-4.500 12-1.500 2 2 1.500 5-1 6-3 1.200-8 1-11.500-.5zM8.500 9.500L2 8l2.500 2L2 12.500z'],
  serpentStroke:'M18 9.500C30 5 41 9 40 16 39 24 13 20 11 29 9.500 38 24 42 33 39c5-2 8-5 11-3',
  boar:['M9 17L5 4l11 5 3-1 1.500-5 2 4L24 2l1.500 5 2-4L29 8l3 1L43 4l-4 13c1 7-3 12-5 16l-1 7c-1 4-5 6-9 6s-8-2-9-6l-1-7c-2-4-6-9-5-16zM14.500 20l7 4-5 1.500zM33.500 20l-7 4 5 1.500zM24 32.500c-4 0-7 2.200-7 5.200s3 5.300 7 5.300 7-2.300 7-5.300-3-5.200-7-5.200z'+'M12.500 41C7 40 4.500 34.500 6 28c1.500 4 3.500 6 7 7zM35.500 41c5.500-1 8-6.500 6.500-13-1.500 4-3.500 6-7 7z'],
  badger:['M24 5C13 5 8 12 8 19c0 8 6 12 9 18 1.500 4 4 7 7 7s5.500-3 7-7c3-6 9-10 9-18 0-7-5-14-16-14z'+'M15.500 11c-3 4-2.500 9 .5 14 2 3.500 3.500 7 4.500 10 .8-6-.5-10-1.500-14-.8-4-1.500-7-3.500-10zM32.500 11c3 4 2.500 9-.5 14-2 3.500-3.500 7-4.500 10-.8-6 .5-10 1.500-14 .8-4 1.500-7 3.500-10zM21.500 37h5L24 40.500z','M8 5a5 5 0 0 0-3 8l3 2c.5-4 2.500-6.500 5-8.500A5 5 0 0 0 8 5zM40 5a5 5 0 0 1 3 8l-3 2c-.5-4-2.500-6.500-5-8.500A5 5 0 0 1 40 5z']};
export function drawSymbol(g,name,x,y,size,color){g.save();g.translate(x-size/2,y-size/2);g.scale(size/48,size/48);g.fillStyle=g.strokeStyle=color;SYMBOL[name].forEach(p=>g.fill(new Path2D(p),'evenodd'));if(name==='serpent'){g.lineWidth=5.5;g.lineCap='round';g.stroke(new Path2D(SYMBOL.serpentStroke));}g.restore();}
