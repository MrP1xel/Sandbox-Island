// Objets posés : instances groupées par type, ressorts, animaux, particules
const POOL={},items=[],active=new Set(),occ=new Map();
const okey=(x,y,z)=>x+','+y+','+z;
const palCol=PAL.map(c=>new THREE.Color(c));
function pool(k){let p=POOL[k];if(p)return p;const d=ensureDef(k),b=new Bld();d.make(b);const geo=b.build(),bb=geo.boundingBox;
  d.bb=d.block?{x0:-d.block[0]/2,x1:d.block[0]/2,y0:0,y1:d.block[1]/2,z0:-d.block[2]/2,z1:d.block[2]/2}:{x0:bb.min.x,x1:bb.max.x,y0:Math.max(bb.min.y,-.5),y1:bb.max.y,z0:bb.min.z,z1:bb.max.z};
  if(d.box){const q=d.box;d.bb={x0:q[0],x1:q[1],y0:q[2],y1:q[3],z0:q[4],z1:q[5]}}
  if(d.dock)Object.assign(d.bb,{x0:-1,x1:1,z0:-1,z1:1,y1:Math.min(d.bb.y1,.05)});
  p=POOL[k]={d,geo,list:[],cap:0,mesh:null};
  if(d.part){const q=new Bld();d.part.make(q);p.part={geo:q.build(),mesh:null}}
  growPool(p,d.net||d.block?32:4);return p}
function growPool(p,cap){p.cap=cap;for(const q of[p,p.part]){if(!q)continue;const old=q.mesh;if(old){scene.remove(old);old.dispose()}
    q.geo.setAttribute('iTint',new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3));
    if(p.d.pente)q.geo.setAttribute('iPente',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));const m=q.mesh=new THREE.InstancedMesh(q.geo,p.d.pente?voieMat:itemMat,cap);m.frustumCulled=false;m.castShadow=!p.d.net;m.receiveShadow=true;m.count=0;m.visible=false;if(m.castShadow)lodOmbre(m);scene.add(m);q.M=new Float32Array(cap*16);q.C=new Float32Array(cap*3).fill(1);q.E=p.d.pente?new Float32Array(cap*4):null;q.V=new Uint32Array(cap);q.h=null;q.sale=q.saleC=true}
  p.list.forEach(it=>{setTint(it);writeM(it)});compte(p)}
const compte=p=>{for(const q of[p,p.part])if(q)q.sale=true};
function pAdd(it){const p=pool(it.t);if(p.list.length>=p.cap)growPool(p,p.cap*2);it.slot=p.list.length;p.list.push(it);compte(p);setTint(it);writeM(it)}
function pDel(it){const p=pool(it.t),l=p.list.pop();if(l!==it){p.list[it.slot]=l;l.slot=it.slot;setTint(l);writeM(l)}compte(p);it.slot=-1}
function setTint(it){const p=POOL[it.t],c=palCol[it.c]||palCol[0];for(const q of[p,p.part])if(q){const a=q.C,i=it.slot*3;a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;q.sale=q.saleC=true}if(p.E){const a=p.E,i=it.slot*4,e=it.pe;for(let j=0;j<4;j++)a[i+j]=e?e[j]:-99}}
const mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),qA=new THREE.Quaternion(),eA=new THREE.Euler(0,0,0,'YXZ'),vA3=new THREE.Vector3(),vB3=new THREE.Vector3();
function writeM(it){const p=POOL[it.t],k=it.delay>0?0:it.ds,q=it.q;
  if(it.dim)vB3.set(it.dim[0]*k*(1+q*.4),it.dim[2]??1,it.dim[1]*k*(1+q*.4));else vB3.set(it.s*k*(1+q*.55),it.s*k*(1-q),it.s*k*(1+q*.55));
  mA.compose(vA3.set(it.x,it.y+it.off+(it.cy||0),it.z),it.qu?qA.copy(it.qu):qA.setFromEuler(eA.set(it.tx,it.r+it.tw,it.tz+(it.bz||0))),vB3);mA.toArray(p.M,it.slot*16);p.sale=true;
  if(p.part){const o=p.d.part;{const a=it.pa??U.uT.value*o.sp+it.x;o.axis==='y'?mB.makeRotationY(a):o.axis==='x'?mB.makeRotationX(a):mB.makeRotationZ(a)}mB.setPosition(...o.at);mB.premultiply(mA);mB.toArray(p.part.M,it.slot*16);p.part.sale=true}}
const mkItem=o=>({s:1,r:0,c:0,q:0,vq:0,off:0,vy:0,tx:0,tz:0,tw:0,ds:1,delay:0,fall:false,die:false,slot:-1,ph:Math.random()*6.28,...o});
const alive=d=>d.bob||d.walk||d.swim||d.part||d.smoke||d.spout||d.hover||d.run||d.fly||d.anim;

const bdim=(d,r)=>{const o=Math.abs(Math.round(r/HP))%2;return o?[d.block[2],d.block[1],d.block[0]]:d.block};
function cells(it,fn){const[w,h,l]=bdim(DEF[it.t],it.r),x=Math.round(it.x-w/2),z=Math.round(it.z-l/2),y=Math.round(it.y*2);for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<l;k++)if(fn(okey(x+i,y+j,z+k))===false)return false;return true}
const freeFor=it=>cells(it,k=>!occ.has(k));
function cover(it,v){const d=DEF[it.t],b=d.bb;if(v<0){if(it.cov)for(const a of it.cov){COVER[a]=Math.max(0,COVER[a]-1);decorAt(a%WS,a/WS|0)}it.cov=null;return}if(d.spray||d.walk||d.swim||d.run||d.fly||d.float!==undefined)return;const c=Math.abs(Math.cos(it.r)),s=Math.abs(Math.sin(it.r)),w=((b.x1-b.x0)*c+(b.z1-b.z0)*s)/2-.1,l=((b.x1-b.x0)*s+(b.z1-b.z0)*c)/2-.1;
  if(it.y>hAt(it.x,it.z)+1.5)return;it.cov=[];
  for(let z=Math.max(1,Math.round(it.z-l-.5));z<=Math.min(WS-3,it.z+l);z++)for(let x=Math.max(1,Math.round(it.x-w-.5));x<=Math.min(WS-3,it.x+w);x++){COVER[x+WS*z]++;it.cov.push(x+WS*z);decorAt(x,z)}}
function pilotis(it,anim){const b=DEF[it.t].bb;it.sub=mkItem({t:'_stilt',x:it.x,y:it.y,z:it.z,r:it.r,dim:[(b.x1-b.x0)*it.s+.9,(b.z1-b.z0)*it.s+.9],delay:0});pAdd(it.sub);if(anim){it.sub.ds=.01;it.sub.grow=1;active.add(it.sub)}}
// un morceau de piste a besoin de pilotis dès qu'un de ses coins est dans le vide
const demi=(d,r)=>{const b=d.bb,q=Math.abs(Math.cos(r))>.7;return q?[d.snap/2,d.larg/2]:[d.larg/2,d.snap/2]};
function surPilotis(p){const[a,b]=demi(DEF[p.t],p.r);for(const[u,v]of[[0,0],[a,b],[-a,b],[a,-b],[-a,-b]])if(hAt(p.x+u*.9,p.z+v*.9)<p.y-2.2)return true;return false}
function addItem(it,anim){grilOk=false;pool(it.t);items.push(it);it.die=false;it.ds=1;pAdd(it);const d=DEF[it.t];if(d.block)cells(it,k=>{occ.set(k,it)});cover(it,1);
  it.fy=it.home=it.rt=null;it.rev=false;if(d.fly){it.pa=0;it.bz=0}if(d.net)netAdd(it);
  if(d.wag){it.wag=d.wag.map(t=>{const w=mkItem({t,x:it.x,y:it.y,z:it.z,r:it.r,c:it.c});w.own=it;pAdd(w);return w});wagLigne(it,d)}if(d.run){it.rw=0;if(mettre(it,d))placer(it,d);if(it.wag)it.wag.forEach(writeM);majRoulants()}
  if(d.sats||d.tend)satCree(it);if(it.st)pilotis(it,anim);
  if(anim||alive(d))active.add(it);lampDirty=true}
function removeItem(it,anim=true){const i=items.indexOf(it);if(i<0)return;grilOk=false;items.splice(i,1);if(DEF[it.t].block)cells(it,k=>{if(occ.get(k)===it)occ.delete(k)});if(it.cov)cover(it,-1);if(DEF[it.t].net)netDel(it);
  if(it.wag){for(const w of it.wag)if(anim){w.die=true;active.add(w)}else{active.delete(w);pDel(w)}it.wag=null}if(DEF[it.t].run)majRoulants();
  if(it.sat)satFin(it,anim);if(it.sub){if(anim){it.sub.die=true;active.add(it.sub)}else{pDel(it.sub);active.delete(it.sub)}it.sub=null}
  if(anim){it.die=true;active.add(it)}else{active.delete(it);pDel(it)}lampDirty=true}
let lampDirty=true;

function topBelow(x,y,z,self){let best=groundAt(x,y,z);
  for(const o of autourDe(x,z,vT1)){const ax=o.x-x,az=o.z-z;if(o===self||ax>9||ax<-9||az>9||az<-9)continue;const d=DEF[o.t];let t;if(d.block)t=o.y+d.block[1]/2;else if(d.solid!==undefined)t=o.y+d.solid;else continue;if(t>y+.55||t<=best)continue;
    const c=Math.cos(o.r),s=Math.sin(o.r),dx=x-o.x,dz=z-o.z,lx=dx*c-dz*s,lz=dx*s+dz*c,b=d.bb;if(lx>b.x0&&lx<b.x1&&lz>b.z0&&lz<b.z1)best=t}return best}
// Après avoir remodelé le sol, chaque chose retrouve sa place en douceur
function resettle(x0,z0,x1,z1){for(const it of items){const d=DEF[it.t];if(d.net){if(!(it.x<x0||it.x>x1||it.z<z0||it.z>z1))pilier(it);continue}if(d.block||d.dock||d.tend||it.rt||it.home||it.x<x0||it.x>x1||it.z<z0||it.z>z1)continue;
    if(d.deck){const n=surPilotis(it);if(n!==!!it.st){it.st=n;if(it.sub){pDel(it.sub);active.delete(it.sub);it.sub=null}if(n)pilotis(it,true)}continue}
    let y=topBelow(it.x,it.y-(d.hover||0),it.z,it);if(d.float!==undefined){const w=waterAt(it.x,it.z);y=w>0&&w>y?w+d.float:y+(d.swim?0:.25)}else if(it.st)y=Math.max(y,SEA+.9);
    y+=d.hover||0;if(Math.abs(y-it.y)>(d.flat?.15:.01)){it.ty=y;active.add(it)}}}

// --- particules
const PN=1300,parts=[];let pMesh;
{const g=new THREE.IcosahedronGeometry(1,1);pMesh=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({emissive:'#fff',emissiveIntensity:.12}),PN);pMesh.frustumCulled=false;pMesh.count=0;pMesh.setColorAt(0,new THREE.Color('#fff'));scene.add(pMesh)}
const pc={};const pcol=c=>pc[c]||(pc[c]=new THREE.Color(c));
function puff(x,y,z,c,o={}){if(parts.length>=PN)return;const a=Math.random()*6.28,v=(o.v??2)*(.6+Math.random()*.6);parts.push({x,y,z,vx:Math.cos(a)*v+(o.vx||0),vy:(o.vy??1.5)*(.6+Math.random()*.7),vz:Math.sin(a)*v+(o.vz||0),g:o.g??5,s:(o.s??.22)*(.6+Math.random()*.7),l:1,d:(o.d??1.4)*(.8+Math.random()*.4),c:pcol(c),dr:o.dr??2.5,gr:o.gr||0})}
function ring(x,y,z,c,r,n){for(let i=0;i<n;i++){const a=i/n*6.28;parts.length<PN&&parts.push({x:x+Math.cos(a)*r,y:y+.1,z:z+Math.sin(a)*r,vx:Math.cos(a)*3,vy:.8+Math.random(),vz:Math.sin(a)*3,g:1.5,s:.13+Math.random()*.11,l:1,d:1.9,c:pcol(c),dr:4,gr:0})}}
function splash(x,y,z,n=14,k=1){for(let i=0;i<n;i++)puff(x,y,z,i%2?'#e9fbfa':'#a9e6e2',{v:2*k,vy:5*k,g:13,s:.15*k,d:1.5,dr:.6})}
function stepParts(dt){let n=0;for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l-=dt*p.d;if(p.l<=0){parts[i]=parts[parts.length-1];parts.pop()}}
  for(const p of parts){const f=Math.exp(-p.dr*dt);p.vx*=f;p.vz*=f;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const s=p.s*Math.min(1,p.l*2.2)*Math.min(1,(1-p.l)*8+.3)*(1+p.gr*(1-p.l));mA.makeScale(s,s,s);mA.setPosition(p.x,p.y,p.z);pMesh.setMatrixAt(n,mA);pMesh.setColorAt(n++,p.c)}
  pMesh.count=n;pMesh.visible=n>0;if(n){envoie(pMesh.instanceMatrix,n);envoie(pMesh.instanceColor,n)}}

// --- vie des objets
function land(it){const d=DEF[it.t];if(d.pose)d.pose(it);const b=d.bb,r=Math.max(b.x1-b.x0,b.z1-b.z0)/2*it.s,w=waterAt(it.x,it.z);it.vq=d.block?6.5:d.spray?5.5:4.6;
  if(d.float!==undefined&&w>0){splash(it.x,it.y,it.z,12+r*5,.8+r*.15);Snd.splash(r)}else{ring(it.x,it.y,it.z,w>0&&it.y<w+.3?'#dff6f4':'#fbf3e4',Math.min(r,2.6),d.block?8:Math.min(20,8+r*5|0));if(d.block)Snd.block(it.y);else Snd.thud(r)}
  if(d.spray)for(let i=0;i<5;i++)puff(it.x,it.y+1.5+Math.random(),it.z,'#b9dd96',{v:1.6,g:3,s:.13});
  // onde de choc toute douce chez les voisins
  const R=d.block?2.6:r+2.2;for(const o of items){if(o===it||o.fall)continue;const e=Math.hypot(o.x-it.x,(o.y-it.y)*.6,o.z-it.z);if(e<R){const f=1-e/R;(rip.push({o,t:e*.035,v:f*(d.block?2.4:1.9)}))}}}
const rip=[];
function stepItems(dt,T){
  for(let i=rip.length-1;i>=0;i--){const r=rip[i];r.t-=dt;if(r.t<=0){r.o.vq+=r.v;active.add(r.o);rip.splice(i,1)}}
  for(const it of active){const d=DEF[it.t];let keep=!!alive(d);
    if(it.slot<0){active.delete(it);continue}
    if(it.delay>0){it.delay-=dt;writeM(it);continue}
    if(it.die){it.ds-=dt*5.5;it.tw+=dt*5;it.off+=dt*2.5;if(it.ds<=0){active.delete(it);pDel(it);continue}writeM(it);continue}
    if(it.grow){it.ds=Math.min(1,it.ds+dt*4);keep=keep||it.ds<1;if(it.ds>=1)it.grow=0}
    if(it.fall){it.vy-=34*dt;it.off+=it.vy*dt;it.tx*=Math.exp(-9*dt);it.tz*=Math.exp(-9*dt);it.tw*=Math.exp(-9*dt);keep=true;if(it.off<=0){it.off=0;it.vy=0;it.fall=false;it.tx=it.tz=it.tw=0;land(it)}}
    if(it.ty!==undefined){const e=it.ty-it.y;it.y+=e*Math.min(1,dt*9);if(Math.abs(e)<.012){it.y=it.ty;delete it.ty}keep=true;if(it.sub){it.sub.y=it.y;writeM(it.sub)}}
    it.vq+=(-250*it.q-13*it.vq)*dt;it.q=clamp(it.q+it.vq*dt,-.4,.4);if(Math.abs(it.q)>.002||Math.abs(it.vq)>.05)keep=true;else it.q=it.vq=0;
    if(!it.fall&&!it.held){
      if(d.bob&&!it.lp&&!it.home){const w=waterAt(it.x,it.z);if(d.float!==undefined&&w>it.y-1||d.hover){const k=d.bob||.6;it.off=d.hover?Math.sin(T*1.3+it.ph)*.07*k:flotteAt(it.x,it.z,T)+Math.sin(T*1.3+it.ph)*.025*k;it.tx=Math.sin(T*1.1+it.ph)*.05*k;it.tz=Math.sin(T*.9+it.ph*1.7)*.035*k}else{it.off=0;it.tx=.1;it.tz=0}}
      if(d.hover){it.off=Math.sin(T*.6+it.ph)*.35;it.tz=Math.sin(T*.5+it.ph)*.04}
      if(d.run)stepRun(it,d,dt);if(d.fly)stepFly(it,d,dt,T);
      if(d.walk||d.swim)wander(it,d,dt,T);
      if(d.dive){const h=waterAt(it.x,it.z)-hAt(it.x,it.z),k=smooth(.05,.65,Math.sin(T*.17+it.ph));it.off-=k*clamp(h-1.7,0,2.6);if(k>.02&&k<.98&&Math.random()<dt*9)puff(it.x+JIT(),SEA+.05,it.z+JIT(),'#e9fbfa',{v:.4,vy:.5,g:0,s:.13,d:1.3})}
      if(d.smoke&&Math.random()<dt*2.2){const p=d.smoke,c=Math.cos(it.r),s=Math.sin(it.r);puff(it.x+(p[0]*c+p[2]*s)*it.s,it.y+p[1]*it.s,it.z+(-p[0]*s+p[2]*c)*it.s,'#fbf7f5',{v:.3,vy:1.25,g:-.1,s:.19,d:.36,dr:.15,vx:.55,gr:1.5})}
      if(d.spout&&(!d.swim||Math.sin(T*.8+it.ph)>.75)&&Math.random()<dt*34){const p=d.spout,c=Math.cos(it.r),s=Math.sin(it.r);puff(it.x+p[0]*c*it.s,it.y+p[1]*it.s,it.z-p[0]*s*it.s,'#d8f4f4',{v:.8,vy:3.4,g:9,s:.11,d:1.3,dr:.2})}}
    if(d.anim)d.anim(it,T,dt);if(it.wag)for(const w of it.wag){w.off=it.off;w.ds=it.ds;w.q=it.q;writeM(w)}
    writeM(it);if(!keep)active.delete(it)}}
function wander(it,d,dt,T){
  if(it.hx===undefined){it.hx=it.x;it.hz=it.z;it.wt=Math.random()*3}
  if(d.leap){if(it.lp){it.lp+=dt/1.15;const u=it.lp;it.off=Math.sin(u*Math.PI)*2.3;it.tz=Math.cos(u*Math.PI)*.8;it.x+=Math.cos(it.r)*dt*3;it.z-=Math.sin(it.r)*dt*3;if(u>=1){it.lp=0;splash(it.x,SEA,it.z,14);it.tz=0}return}
    if(it.gx!==undefined&&Math.random()<dt*.22&&Math.hypot(it.gx-it.x,it.gz-it.z)>3.6&&hAt(it.x+Math.cos(it.r)*4,it.z-Math.sin(it.r)*4)<SEA-1.5){it.lp=.001;splash(it.x,SEA,it.z,9);return}}
  if(it.gx===undefined){it.wt-=dt;if(it.wt<0){const R=d.wide||(d.swim?9:5),a=Math.random()*6.28,q=Math.random()*R,x=clamp(it.hx+Math.cos(a)*q,4,WS-5),z=clamp(it.hz+Math.sin(a)*q,4,WS-5);if(okStep(it,d,x,z)){it.gx=x;it.gz=z}else it.wt=.2}return}
  const dx=it.gx-it.x,dz=it.gz-it.z,l=Math.hypot(dx,dz),sp=(d.sp||.8)*(d.swim?1:1.1);
  if(l<(d.wide?1.2:.15)){it.gx=undefined;it.wt=1+Math.random()*5;if(!d.bob)it.off=0;return}
  const g=Math.atan2(-dz,dx)+(d.side?HP:0);let e=g-it.r;e=Math.atan2(Math.sin(e),Math.cos(e));if(d.wide){it.r+=clamp(e,-dt*1.1,dt*1.1);const v=sp*Math.max(.25,Math.cos(e))*dt,x=it.x+Math.cos(it.r)*v,z=it.z-Math.sin(it.r)*v;if(okStep(it,d,x+Math.cos(it.r)*1.6,z-Math.sin(it.r)*1.6)){it.x=x;it.z=z;if(Math.random()<dt*4)puff(it.x-Math.cos(it.r),SEA+.05,it.z+Math.sin(it.r),'#e9fbfa',{v:.5,vy:.3,g:0,s:.14,d:1.1})}else{it.r+=dt*1.4;it.wt2=(it.wt2||0)+dt;if(it.wt2>3){it.wt2=0;it.gx=undefined;it.wt=.3}}return}it.r+=e*Math.min(1,dt*6);
  const nx=it.x+dx/l*sp*dt,nz=it.z+dz/l*sp*dt;if(!okStep(it,d,it.x+dx/l*.6,it.z+dz/l*.6)){it.gx=undefined;it.wt=.4;return}
  it.x=nx;it.z=nz;
  if(d.swim){if(Math.random()<dt*1.6)puff(it.x,SEA+.05,it.z,'#e9fbfa',{v:.5,vy:.3,g:0,s:.12,d:1.2})}
  else{const y=topBelow(nx,it.y,nz,it);it.y+=(y-it.y)*Math.min(1,dt*12);const h=d.hop?.28:.09;it.off=Math.abs(Math.sin(T*(d.hop?6:8)*Math.sqrt(sp)+it.ph))*h}}
function okStep(it,d,x,z){const h=hAt(x,z),w=waterAt(x,z);if(d.swim){if(w<0||w-h<(d.k==='duck'?.35:d.k==='pedal'?1:1.9))return false}else{const y=topBelow(x,it.y,z,it);if(Math.abs(y-it.y)>.85)return false;if(w>0&&y<w-(d.wet?.45:-.1)&&y<w)return false}
  for(const o of occ.size?[occ.get(okey(Math.floor(x),Math.floor(it.y*2+.6),Math.floor(z)))]:[])if(o)return false;
  for(const o of autourDe(x,z,vT2)){const e=DEF[o.t];if(o===it||e.walk||e.swim||e.run||e.fly||e.net||e.block||e.dock||e.solid!==undefined)continue;const r=(e.foot||Math.min(e.bb.x1-e.bb.x0,e.bb.z1-e.bb.z0)*.5)+.3;if(Math.hypot(o.x-x,o.z-z)<r&&Math.hypot(o.x-it.x,o.z-it.z)>Math.hypot(o.x-x,o.z-z))return false}return true}

let lampT=0;function stepLamps(dt,T){lampT-=dt;if(lampT<0||lampDirty){lampT=.5;lampDirty=false;const l=items.filter(i=>DEF[i.t].light).sort((a,b)=>Math.hypot(a.x-view.x,a.z-view.z)-Math.hypot(b.x-view.x,b.z-view.z));
    lamps.forEach((p,i)=>{const it=l[i];p.userData.k=0;if(it){const o=DEF[it.t].light,c=Math.cos(it.r),s=Math.sin(it.r);p.position.set(it.x+o[0]*c+o[2]*s,it.y+o[1]+.3,it.z-o[0]*s+o[2]*c);p.userData.k=o[3];p.userData.f=it.t==='fire'}})}
  for(const p of lamps){p.visible=U.uNight.value>.02;p.intensity=(p.userData.k||0)*27*U.uNight.value*(p.userData.f?1+Math.sin(T*11)*.12+Math.sin(T*17)*.08:1)}}
