// Petit atelier : assemble des formes simples en une seule géométrie colorée
// soude les sommets identiques : deux à cinq fois moins de travail pour la carte graphique
function souder(g){const A=['position','normal','color','fx'].map(k=>g.attributes[k].array),n=g.attributes.position.count,M=new Map(),ix=new Uint32Array(n),keep=[];
  for(let i=0;i<n;i++){let k='';for(let q=0;q<4;q++){const a=A[q],m=q===1?40:q===0?2000:250;k+=String.fromCharCode((a[i*3]*m+32768)&65535,(a[i*3+1]*m+32768)&65535,(a[i*3+2]*m+32768)&65535)}let v=M.get(k);if(v===undefined){v=keep.length;M.set(k,v);keep.push(i)}ix[i]=v}
  const o=new THREE.BufferGeometry();['position','normal','color','fx'].forEach((k,q)=>{const s=A[q],byte=q===1,d=byte?new Int8Array(keep.length*4):new Float32Array(keep.length*3);keep.forEach((i,j)=>{for(let c=0;c<3;c++)d[j*(byte?4:3)+c]=byte?Math.round(clamp(s[i*3+c],-1,1)*127):s[i*3+c]});o.setAttribute(k,byte?new THREE.BufferAttribute(d,4,true):new THREE.BufferAttribute(d,3))});
  o.setIndex(new THREE.BufferAttribute(keep.length<65536?new Uint16Array(ix):ix,1));o.computeBoundingBox();return o}
const PRIM=new Map();
const prim=(k,f)=>{let g=PRIM.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();PRIM.set(k,g)}return g};
class Bld{
  // bas : version allégée pour la vue d'ensemble (arêtes vives, moins de facettes)
  constructor(bas=false){this.bas=bas;this.l=[];this.m=new THREE.Matrix4();this.st=[]}
  at(x,y,z,ry,fn,s=1){this.st.push(this.m);this.m=this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),new THREE.Vector3(s,s,s)));fn(this);this.m=this.st.pop();return this}
  add(geo,x,y,z,col,o={}){
    const g=geo.clone();g.deleteAttribute('uv');
    const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1));
    g.applyMatrix4(M);g.computeBoundingBox();const b=g.boundingBox,h=Math.max(.001,b.max.y-b.min.y),n=g.attributes.position.count,P=g.attributes.position,c=new THREE.Color(col),C=new Float32Array(n*3),F=new Float32Array(n*3),g0=o.g0??.86;
    for(let i=0;i<n;i++){const k=lerp(g0,1.04,(P.getY(i)-b.min.y)/h);C[i*3]=c.r*k;C[i*3+1]=c.g*k;C[i*3+2]=c.b*k;F[i*3]=o.t||0;F[i*3+1]=o.g||0;F[i*3+2]=o.w||0}
    g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('fx',new THREE.BufferAttribute(F,3));g.applyMatrix4(this.m);this.l.push(g);return this}
  box(w,h,d,x,y,z,c,o={}){const r=this.bas&&(o.r??.05)<=.08?0:Math.min(o.r??.05,w/2.1,h/2.1,d/2.1);return this.add(prim(`b${w},${h},${d},${r}`,()=>r<.025||Math.min(w,h,d)<.16?new THREE.BoxGeometry(w,h,d):new THREE.RoundedBoxGeometry(w,h,d,o.seg||1,r)),x,y+h/2,z,c,o)}
  cyl(a,b,h,x,y,z,c,o={}){if(this.bas&&Math.max(a,b)<.45){const n=o.n||12;if(n>5)o={...o,n:Math.max(5,Math.round(n*.6))}}if(Math.max(a,b)<.065&&(o.n||12)>6)o={...o,n:6};return this.add(prim(`c${a},${b},${h},${o.n||12}`,()=>new THREE.CylinderGeometry(a,b,h,o.n||12).translate(0,h/2,0)),x,y,z,c,o)}
  cone(r,h,x,y,z,c,o={}){return this.cyl(0,r,h,x,y,z,c,o)}
  ball(r,x,y,z,c,o={}){const R=r*Math.max(o.sx||1,o.sy||1,o.sz||1),D=Math.min(o.d??2,R<.09?0:R<.24?1:2)-(this.bas&&R<.8&&(o.d??2)>=0?1:0);return this.add(prim(`s${r},${D}`,()=>smoothIco(r,D,0,0)),x,y,z,c,o)}
  blob(r,x,y,z,c,o={}){const D=(o.d??2)-(this.bas&&r<.6&&(o.d??2)>1?1:0);return this.add(prim(`l${r},${D},${o.b??.14},${o.s||1}`,()=>smoothIco(r,D,o.b??.14,o.s||1)),x,y,z,c,{g0:.8,...o})}
  tor(R,r,x,y,z,c,o={}){const B=this.bas&&r<.14;return this.add(prim(`t${R},${r},${o.arc||7},${o.n},${B}`,()=>new THREE.TorusGeometry(R,r,B?3:r<.06?4:r<.12?6:8,o.n||(R<.3?12:18),o.arc||Math.PI*2)),x,y,z,c,o)}
  // prisme : section [[x,y],...] convexe, extrudée sur z
  poly(pts,d,x,y,z,c,o={}){const B=this.bas;return this.add(prim('p'+B+JSON.stringify(pts)+d,()=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));return B?new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8}).translate(0,0,-d/2):new THREE.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelOffset:-.03,bevelSegments:1,curveSegments:8}).translate(0,0,-d/2+.03)}),x,y,z,c,o)}
  // les plus grandes pièces d'abord : de loin, on ne dessine que le début de la liste
  build(){const L=this.l.map(q=>{const g=q.index?q.toNonIndexed():q;g.computeBoundingSphere();return g}).sort((a,b)=>b.boundingSphere.radius-a.boundingSphere.radius),g=souder(THREE.mergeGeometries(L));let c=0;g.userData.lod=L.map(q=>[q.boundingSphere.radius,c+=q.attributes.position.count]);return g}
}
function smoothIco(r,d,bump,seed){const g=d<0?new THREE.OctahedronGeometry(r,0):new THREE.IcosahedronGeometry(r,d),p=g.attributes.position,n=new Float32Array(p.count*3);
  const f=(x,y,z)=>1+bump*(Math.sin(x*3.1/r+seed*2)*Math.sin(y*2.9/r+seed)+Math.sin(z*3.3/r+seed*3)*.7)*.9;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=bump?f(x,y,z):1;p.setXYZ(i,x*k,y*k,z*k);n.set([x/r,y/r,z/r],i*3)}
  g.setAttribute('normal',new THREE.BufferAttribute(n,3));if(bump){const e=.05;for(let i=0;i<p.count;i++){let x=n[i*3],y=n[i*3+1],z=n[i*3+2];const q=(a,b,c)=>f(a*r,b*r,c*r),k=q(x,y,z);
      let a=x-(q(x+e,y,z)-k)/e*.8,b=y-(q(x,y+e,z)-k)/e*.8,c=z-(q(x,y,z+e)-k)/e*.8;const l=Math.hypot(a,b,c);n[i*3]=a/l;n[i*3+1]=b/l;n[i*3+2]=c/l}}
  return g}
