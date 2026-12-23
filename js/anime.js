// Pièces animées (nacelles, skieurs, wagonnets…) et lignes tendues entre deux points (remontées, digues, barrages, lignes électriques)

// --- satellites : petits éléments qui bougent autour d'un objet et disparaissent avec lui
const satN=(it,t,o={})=>{const s=mkItem({t,x:it.x,y:it.y,z:it.z,r:it.r,c:it.c,...o});s.own=it;pAdd(s);it.sat.push(s);return s};
// place un satellite dans le repère de son objet
function satP(it,s,x,y,z,r=0,bz=0,tx=0){const c=Math.cos(it.r),n=Math.sin(it.r);s.x=it.x+x*c+z*n;s.y=it.y+y;s.z=it.z-x*n+z*c;s.r=it.r+r;s.bz=bz;s.tx=tx;s.off=it.off;s.q=it.q;s.ds=s.cache?0:it.ds;writeM(s)}
function satCree(it){const d=DEF[it.t];it.sat=[];if(d.tend)tendre(it);if(d.masque){it.ds=0;writeM(it)}if(d.sats)for(const[t,o]of d.sats(it))satN(it,t,o);if(d.anim)d.anim(it,U.uT.value,0)}
function satFin(it,anim){for(const s of it.sat)if(anim&&!s.cache){s.die=true;active.add(s)}else{active.delete(s);pDel(s)}it.sat=null}
const qLoc=new THREE.Quaternion(),mLoc=new THREE.Matrix4(),vF=new THREE.Vector3(),vH=new THREE.Vector3(),vD=new THREE.Vector3();

// --- circuits : une courbe fermée [x, y, z, inclinaison] ; les boucles donnent leur « haut » explicitement
function circuit(P,n=220){const m=P.length,up=p=>p.length>4?[p[3],p[4],p[5]]:[0,1,0],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3),T=[];
  for(let i=0;i<m;i++){const g=k=>P[(i+k+m)%m],u=k=>up(g(k));for(let j=0;j<12;j++){const t=j/12,q=[0,1,2].map(c=>cr(g(-1)[c],g(0)[c],g(1)[c],g(2)[c],t)),v=[0,1,2].map(c=>cr(u(-1)[c],u(0)[c],u(1)[c],u(2)[c],t));T.push([...q,...v])}}
  let L=0;const S=[0];for(let i=0;i<T.length;i++){const a=T[i],b=T[(i+1)%T.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);S.push(L)}
  const at=s=>{s=((s%L)+L)%L;let i=0,j=T.length;while(j-i>1){const k=(i+j)>>1;S[k]<=s?i=k:j=k}const t=(s-S[i])/(S[i+1]-S[i]||1),a=T[i],b=T[(i+1)%T.length];return a.map((v,c)=>lerp(v,b[c],t))};
  return{L,at,haut:Math.max(...T.map(t=>t[1]))}}
// orientation le long du circuit
function cadre3(C,s,q,o){const a=C.at(s-.12),b=C.at(s+.12);vF.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();vH.set(a[3]+b[3],a[4]+b[4],a[5]+b[5]);vD.crossVectors(vF,vH).normalize();vH.crossVectors(vD,vF).normalize();q.setFromRotationMatrix(mLoc.makeBasis(vF,vH,vD));o[0]=(a[0]+b[0])/2;o[1]=(a[1]+b[1])/2;o[2]=(a[2]+b[2])/2}
const o3=[0,0,0],qTmp=new THREE.Quaternion(),e3=new THREE.Euler();
function voie3(b,C,o={}){const n=Math.round(C.L/(o.pas||.42)),w=o.w||.26,seg=C.L/n;for(let i=0;i<n;i++){cadre3(C,(i+.5)*seg,qTmp,o3);e3.setFromQuaternion(qTmp,'YXZ');const O={rx:e3.x,ry:e3.y,rz:e3.z,r:0},X=vD.clone(),Yv=vH.clone();
    for(const s of[-1,1])b.add(prim('v3'+seg.toFixed(3),()=>new THREE.BoxGeometry(seg*1.14,.08,.08)),o3[0]+X.x*s*w,o3[1]+X.y*s*w,o3[2]+X.z*s*w,o.c||WH,{t:o.t??1,...O});
    if(i%(o.tr||1)===0)b.add(prim('t3'+w,()=>new THREE.BoxGeometry(.1,.07,w*2.3)),o3[0]-Yv.x*.07,o3[1]-Yv.y*.07,o3[2]-Yv.z*.07,o.ct||'#fffaf2',O);
    if(i%(o.pil||5)===0&&Yv.y>.35&&o3[1]>.5)o.bois?(b.box(.1,o3[1],.1,o3[0]+X.x*.45,-.1,o3[2]+X.z*.45,W,{r:0}),b.box(.1,o3[1],.1,o3[0]-X.x*.45,-.1,o3[2]-X.z*.45,W,{r:0}),o3[1]>1.6&&b.box(.08,Math.min(1.5,o3[1]),.08,o3[0],o3[1]*.35,o3[2],WD,{rz:.6,r:0})):b.cyl(.07,.1,o3[1],o3[0]-Yv.x*.1,-.1,o3[2]-Yv.z*.1,o.cp||'#fffaf2',{n:7})}}
// un train qui prend de la vitesse dans les descentes et s'arrête en gare
function trainC(it,dt,C,o){let a=it.pc||(it.pc={s:o.s0||0,w:1+Math.random()*2,v:0});if(a.w>0){a.w-=dt;a.v=0}else{const y=C.at(a.s-o.n*o.e/2)[1],but=Math.max(o.min||1.3,Math.sqrt(Math.max(0,C.haut-y))*(o.g||2.6));a.v+=(but-a.v)*Math.min(1,dt*3);const s0=a.s;a.s+=a.v*dt;if(a.s>=C.L+(o.s0||0)){a.s-=C.L;a.w=o.halte||3}}
  it.sat.forEach((s,i)=>{if(i>=o.n)return;cadre3(C,a.s-i*o.e,qTmp,o3);s.qu=(s.qu||new THREE.Quaternion()).setFromAxisAngle(vH.set(0,1,0),it.r).multiply(qTmp);satP(it,s,o3[0],o3[1],o3[2])})}

// --- lignes tendues : it.e = [x, y, z] de l'autre bout
const LMAX=78,solL=(x,z)=>{const w=waterAt(x,z);return Math.max(hAt(x,z),w>0?w:0)};
function tendre(it){const d=DEF[it.t],e=it.e||(it.e=[it.x+10,it.y,it.z]);const dx=e[0]-it.x,dz=e[2]-it.z,L=Math.hypot(dx,dz)||1;it.r=Math.atan2(-dz,dx);it.L=L;it.ux=dx/L;it.uz=dz/L;d.tend(it,L)}
const surL=(it,u,v=0)=>[it.x+it.ux*u-it.uz*v,it.z+it.uz*u+it.ux*v];
// un trait tendu entre deux points : câble, passerelle…
function trait(it,t,x0,y0,z0,x1,y1,z1,o={}){const h=Math.hypot(x1-x0,z1-z0),l=Math.hypot(h,y1-y0);return satN(it,t,{x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,r:Math.atan2(-(z1-z0),x1-x0),bz:Math.atan2(y1-y0,h),dim:[l,1],fixe:1,...o})}
DEF._cable={k:'_cable',make:b=>b.box(1,.05,.05,0,-.025,0,'#4f5063',{r:0})};
// profil des pylônes : hauteur h au-dessus du sol, sans jamais frôler une bosse
function pylones(it,L,pas,h,bas){const n=Math.max(1,Math.round(L/pas)),P=[];for(let i=0;i<=n;i++){const u=L*i/n,[x,z]=surL(it,u);P.push({u,x,z,g:solL(x,z),y:0})}P[0].g=it.y;P[n].g=it.e[1];P.forEach((p,i)=>p.y=p.g+(i&&i<n?h:bas??h));
  for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=P[i],b=P[i+1];let m=0;for(let j=1;j<6;j++){const[x,z]=surL(it,lerp(a.u,b.u,j/6));m=Math.max(m,solL(x,z)+h*.55-lerp(a.y,b.y,j/6))}if(m>0){if(i)a.y+=m;if(i<n-1)b.y+=m}}return P}
const yCable=(P,u)=>{let i=0;while(i<P.length-2&&P[i+1].u<u)i++;const a=P[i],b=P[i+1];return lerp(a.y,b.y,clamp((u-a.u)/(b.u-a.u)))};

// outil : glisser d'un point à l'autre, ou deux clics
let tnd=null;
const visT=()=>{const h=cast();return{x:clamp(h.x,5,WS-6),y:h.water?h.y:hAt(h.x,h.z),z:clamp(h.z,5,WS-6)}};
function limT(a,b){const L=Math.hypot(b.x-a.x,b.z-a.z);if(L<=LMAX)return b;const k=LMAX/L,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;return{x,z,y:solL(x,z)}}
function finTend(){tnd=null}
function debutTend(t){if(tnd&&tnd.t===t)return{k:'tend',suite:1};tnd={t,...visT()};return{k:'tend'}}
const okT=(d,a,b)=>{const L=Math.hypot(b.x-a.x,b.z-a.z);return L>=(d.lmin||5)&&(!d.sec||waterAt(a.x,a.z)<0&&waterAt(b.x,b.z)<0)};
function finTendu(a){if(!tnd)return;const t=tnd.t,d=DEF[t];let p=limT(tnd,visT()),q=tnd;const court=Math.hypot(p.x-q.x,p.z-q.z)<(d.lmin||5)*.6;
  if(court&&!a.suite){if(d.auto){const r=d.auto(q);if(r){poseTend(t,r[0],r[1]);tnd=null;return}}return} // premier clic : on attend l'autre bout
  if(!okT(d,q,p)){Snd.pop();shake=.3;if(a.suite||!court)$('#hint').textContent=d.sec?'Les deux bouts doivent être sur la terre ferme, assez loin l’un de l’autre.':'C’est trop court : éloigne les deux bouts.';if(!a.suite)tnd=null;return}
  poseTend(t,q,p);tnd=null}
function poseTend(t,a,b,c){const d=DEF[t];if(d.pre)d.pre(a,b);const it=mkItem({t,x:a.x,y:a.y,z:a.z,c:c??colorOf[baseOf(t)]??d.c??0,e:[b.x,b.y,b.z]});if(d.sol)for(const q of[a,b])levelRect(q.x,q.z,d.sol,d.sol,0,q.y,1.6);if(cur){const C=[],L=Math.hypot(b.x-a.x,b.z-a.z);for(let u=0;u<=L;u+=1.5){const x=a.x+(b.x-a.x)*u/L,z=a.z+(b.z-a.z)*u/L;C.push({x:(x-1)/2,z:(z-1)/2});if(d.anim===animLift&&REM[t].pistes)for(const v of[2,4,6])C.push({x:(x+(b.z-a.z)/L*v-1)/2,z:(z-(b.x-a.x)/L*v-1)/2})}degage(C)}addItem(it,true);it.vq=4;if(cur)cur.add.push(it);if(d.post)d.post(it);Hand.open=1;Snd.block(b.y);ring(a.x,a.y+.2,a.z,'#fbf3e4',2,14);ring(b.x,b.y+.2,b.z,'#fbf3e4',2,14);return it}
function apercuTend(){const d=DEF[tnd.t],b=limT(tnd,visT()),L=Math.hypot(b.x-tnd.x,b.z-tnd.z),ok=okT(d,tnd,b),n=Math.max(2,Math.round(L/1.6)),r=Math.atan2(-(b.z-tnd.z),b.x-tnd.x),c=ok?'#ffffff':'#ff8f7d';for(let i=0;i<=n;i++){const t=i/n,x=lerp(tnd.x,b.x,t),z=lerp(tnd.z,b.z,t),bt=!i||i===n;boite(x,solL(x,z)+(bt?.9:.35),z,bt?1.6:1,bt?1.8:.18,bt?1.6:.3,bt&&ok?'#6fe39a':c,r)}
  $('#hint').textContent=L<2?(d.hint||'Clique à l’autre bout, ou garde appuyé et glisse.'):`${Math.round(L)} pas de long, ${Math.round(Math.abs(b.y-tnd.y))} de dénivelé. ${act?'Relâche':'Clique'} pour construire.`}
