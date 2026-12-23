// La main géante
const Hand={root:new THREE.Group(),j:[],cur:{rx:-.3,rz:0,ry:.5,c:[.3,.3,.3,.3],th:.2,h:2},pos:new THREE.Vector3(MID,30,MID),vel:new THREE.Vector3(),
  POSE:{ // rx inclinaison, rz roulis, ry lacet, c flexion des doigts, th pouce, h hauteur, mk point de contact
    raise:{rx:.12,rz:Math.PI,ry:.55,c:[.26,.22,.24,.3],th:.1,h:1.3,mk:'up'},dig:{rx:-.5,rz:0,ry:.5,c:[.62,.6,.62,.66],th:.75,h:.9,mk:'claw'},
    flat:{rx:-.02,rz:0,ry:.6,c:[.04,.02,.04,.07],th:-.1,h:.5,mk:'flat'},point:{rx:-.62,rz:0,ry:.45,c:[.05,1.15,1.25,1.3],th:.95,h:.35,mk:'tip'},
    pinch:{rx:-.72,rz:.1,ry:.55,c:[.52,.42,.26,.16],th:.62,h:.4,mk:'pinch'},idle:{rx:-.25,rz:.1,ry:.5,c:[.22,.28,.34,.4],th:.25,h:2.2,mk:'flat'},grab:{rx:-.75,rz:0,ry:.5,c:[.4,.42,.4,.38],th:.4,h:1.6,mk:'claw'}},
  init(){const m=this.mat=new THREE.MeshLambertMaterial({color:'#ffe6d8',emissive:'#ff9f8f',emissiveIntensity:.07}),nail=new THREE.MeshLambertMaterial({color:'#ffd3cc'}),gold=new THREE.MeshLambertMaterial({color:'#ffd06b',emissive:'#ffb84a',emissiveIntensity:.25}),cl=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#dfe9ff',emissiveIntensity:.25});
    const mesh=(g,p,x,y,z,M=m)=>{const o=new THREE.Mesh(g,M);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
    const P=this.palm=new THREE.Group();this.root.add(P);
    mesh(new THREE.RoundedBoxGeometry(3.7,1.35,3.5,6,.66),P,0,0,0);mesh(new THREE.SphereGeometry(1,20,14),P,-1.05,-.32,.65).scale.set(1.05,.72,1.35);mesh(new THREE.SphereGeometry(1,20,14),P,1.1,-.3,.7).scale.set(.85,.62,1.3);
    mesh(new THREE.CapsuleGeometry(1.08,1.6,6,18).rotateX(HP),P,0,0,2.2).scale.set(1.12,.82,1);
    const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14).rotateX(HP).translate(0,0,-l/2);
    [[-1.36,.98],[-.46,1.12],[.45,1.04],[1.3,.82]].forEach(([x,k],i)=>{let p=P;const js=[];[1.35,1.02,.78].forEach((l,n)=>{l*=k;const g=new THREE.Group();g.position.set(n?0:x,n?0:.02,n?-js[n-1].L:-1.45-(i===1||i===2?.16:0));g.L=l;p.add(g);const r=.5-.045*n-(i===3?.05:0);mesh(cap(r,l),g,0,0,0);if(n===2){mesh(new THREE.SphereGeometry(r*.72,12,8),g,0,r*.42,-l-.02,nail).scale.set(.95,.72,1.15);const t=g.tip=new THREE.Object3D();t.position.set(0,-.1,-l-r);g.add(t)}js.push(g);p=g});this.j.push(js)});
    const tb=this.tb=new THREE.Group();tb.position.set(-1.45,-.18,.55);P.add(tb);mesh(cap(.6,1.3),tb,0,0,0);const t2=this.t2=new THREE.Group();t2.position.z=-1.3;tb.add(t2);mesh(cap(.5,.95),t2,0,0,0);mesh(new THREE.SphereGeometry(.36,12,8),t2,-.1,.24,-.98,nail).scale.set(.95,.7,1.15);this.tt=new THREE.Object3D();this.tt.position.z=-1.45;t2.add(this.tt);
    const br=mesh(new THREE.TorusGeometry(1.2,.17,10,30),P,0,0,2.95,gold);br.scale.y=.82;for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.2,10,8),P,Math.sin(-.9+i*.45)*1.32,Math.cos(-.9+i*.45)*1.1,2.95,i===2?cl:gold);
    this.cloud=new THREE.Group();this.cloud.position.z=4.1;P.add(this.cloud);for(let i=0;i<11;i++){const a=i*.571;mesh(new THREE.SphereGeometry(.85+(i%3)*.16,16,12),this.cloud,Math.cos(a)*1.25,Math.sin(a)*.95,(i%2)*.45,cl)}mesh(new THREE.SphereGeometry(1.35,16,12),this.cloud,0,0,.8,cl);
    const mk=(x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);P.add(o);return o};this.mk={flat:mk(0,-.72,-1.6),up:mk(0,.72,-1),claw:mk(-.1,-2.1,-2.3)};scene.add(this.root)},
  marker(k,o){if(k==='tip')return this.j[0][2].tip.getWorldPosition(o);if(k==='pinch'){this.j[0][2].tip.getWorldPosition(o);return o.add(this.tt.getWorldPosition(this._v)).multiplyScalar(.5)}return this.mk[k].getWorldPosition(o)},
  _v:new THREE.Vector3(),_o:new THREE.Vector3(),
  step(dt,T,pose,x,y,z,act){if(!isFinite(x+y+z))return;const p=this.POSE[pose],c=this.cur,k=1-Math.exp(-13*dt),w=act?1:0;c.w=lerp(c.w||0,w,k);
    let h=p.h,ox=0,oz=0,dr=0,cu=0;
    if(pose==='raise'){h+=c.w*Math.sin(T*7)*.8;cu=c.w*(Math.sin(T*7+.8)*.14+.05)}else if(pose==='dig'){h+=c.w*(Math.sin(T*9)*.6-.2);cu=c.w*Math.cos(T*9)*.24;dr=c.w*Math.sin(T*9)*.12}
    else if(pose==='flat'){ox=c.w*Math.cos(T*6)*1.1;oz=c.w*Math.sin(T*6)*1.1;h-=c.w*.3}else if(pose==='point')h-=c.w*.25;else if(pose==='grab'){cu=c.w*.3;h-=c.w*.6}
    if(pose==='pinch'){cu=-(this.open||0)*.35;this.open=Math.max(0,(this.open||0)-dt*3.2)}
    c.rx=lerp(c.rx,p.rx+dr,k);c.rz=lerp(c.rz,p.rz,k);c.ry=lerp(c.ry,p.ry,k);c.h=lerp(c.h,h,k);c.th=lerp(c.th,p.th-(pose==='pinch'?(this.open||0)*.5:0),k);for(let i=0;i<4;i++)c.c[i]=lerp(c.c[i],p.c[i]+cu,k);
    const br=Math.sin(T*1.6)*.03;
    this.j.forEach((js,i)=>{js.forEach((g,n)=>g.rotation.x=-(c.c[i]+br*(i+1)*.4)*(n?1.1:.9));js[0].rotation.y=[.1,.02,-.06,-.16][i]*(1-Math.min(1,c.c[i]))});
    this.tb.rotation.set(-c.th*.55,.95-c.th*.55,0);this.t2.rotation.set(-c.th*.3,-c.th*.75,0);this.cloud.scale.setScalar(1+Math.sin(T*2)*.025);
    const s=clamp(view.size/34,.6,1.9),tx=x+ox*s,ty=y+c.h*s+Math.sin(T*1.7)*.1*s,tz=z+oz*s,f=1-Math.exp(-24*dt);
    this.vel.set((tx-this.pos.x)*f/dt,0,(tz-this.pos.z)*f/dt);this.pos.x+=(tx-this.pos.x)*f;this.pos.y+=(ty-this.pos.y)*f;this.pos.z+=(tz-this.pos.z)*f;
    const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),vf=this.vel.x*sy+this.vel.z*cy,vr=this.vel.x*cy-this.vel.z*sy;
    this.root.scale.setScalar(s);this.root.rotation.set(0,view.yaw+c.ry,0);this.palm.rotation.set(c.rx+clamp(vf*.006,-.25,.25),0,c.rz+clamp(-vr*.006,-.25,.25),'YXZ');
    this.root.position.set(0,0,0);this.root.updateMatrixWorld(true);const o=this.marker(p.mk,this._o);this.off=this.off||o.clone();this.off.lerp(o,1-Math.exp(-20*dt));this.root.position.copy(this.pos).sub(this.off)}};
Hand.init();
