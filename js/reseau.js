// Rails et routes qui se raccordent, trains, voitures, avions
const NET={rail:new Map(),road:new Map()},DX=[1,0,-1,0],DZ=[0,1,0,-1];
const cel=v=>Math.floor(v/2),ckey=(x,z)=>cel(x)+','+cel(z);
const nbr=(p,k)=>NET[DEF[p.t].net].get(ckey(p.x+DX[k]*2,p.z+DZ[k]*2));
// un lien existe quand les deux cases voisines pointent l'une vers l'autre
const lien=(p,k)=>{if(!(p.c>>k&1))return null;const n=nbr(p,k);return n&&(n.c>>((k+2)%4)&1)?n:null};
const liens=p=>{let m=0;for(let k=0;k<4;k++)if(lien(p,k))m|=1<<k;return m};
const nbits=m=>(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1);
// hauteur des quatre bords d'une case (null : bord fermé), puis surface continue entre ces bords
const croise=p=>{const o=autreNet(DEF[p.t].net,p.x,p.z);return o&&Math.abs(o.y-p.y)<.4};
const bords=p=>{const f=croise(p),e=[0,1,2,3].map(k=>{const n=lien(p,k);return n?f?p.y:croise(n)?n.y:(n.y+p.y)/2:null}),o=e.filter(v=>v!==null);if(o.length===1){const k=e.findIndex(v=>v!==null);e[(k+2)%4]=p.y}return e};
const EPS=.01;
function solVoie(p,x,z){const e=p.pb||(p.pb=bords(p)),X=clamp(x-p.x,-1,1),Z=clamp(z-p.z,-1,1),a=Math.abs(X),b=Math.abs(Z),u=e[X>0?0:2],v=e[Z>0?1:3];let c=0,n=0;for(const q of e)if(q!==null){c+=q;n++}c=n?c/n:p.y;
  const w=(1-a)*(1-b)+1e-6,wu=u===null?0:a*(1-b+EPS),wv=v===null?0:b*(1-a+EPS);return(c*w+(wu?u*wu:0)+(wv?v*wv:0))/(w+wu+wv)}
// c : liens (bits 0-3), forme voulue par la pièce posée (bits 4-7), butoir (bit 8)
const voulu=p=>p.c>>4&15,butoir=p=>p.c>>8&1;
const ouvre=p=>{const v=voulu(p),m=liens(p);return v?v&~m:nbits(m)<=1?15&~m:0};
function netShape(p){if(p.slot<0)return;const d=DEF[p.t],m=liens(p)|voulu(p),n=nbits(m);let s=0,r=Math.round(p.r/HP)*HP;p.bz=0;p.cy=0;p.pb=null;
  if(n===1&&butoir(p)){s=4;r=-[0,1,2,3].find(k=>m>>k&1)*HP}else
  if(n<=1||m===5||m===10){if(n)r=m&5?0:HP}
  else if(n===2){const k=[0,1,2,3].find(k=>m>>k&1&&m>>((k+1)%4)&1);s=1;r=-k*HP}
  else if(n===3){const q=[0,1,2,3].find(k=>!(m>>k&1));s=2;r=-(q-3)*HP}else s=3;
  p.r=r;p.pe=pente4(p,r);const t=d.nk+(s?'_'+s:'');if(t!==p.t){pDel(p);p.t=t;pAdd(p)}else{setTint(p);writeM(p)}pilier(p)}
// les mêmes bords, vus depuis la pièce tournée et relatifs à sa hauteur : la carte graphique incline la pièce
const pente4=(p,r)=>{const e=p.pb||(p.pb=bords(p)),n=((Math.round(-r/HP)%4)+4)%4;return[0,1,2,3].map(j=>{const v=e[(j+n)%4];return v===null?-99:v-p.y})};
function pilier(p){const w=p.y-hAt(p.x,p.z)>.75?(DEF[p.t].shape===1?'_deckC':(cel(p.x)+cel(p.z))&1?'_deck':'_pier'):null;
  if(p.sub&&p.sub.t!==w){pDel(p.sub);p.sub=null}if(w){if(!p.sub){p.sub=mkItem({t:w,x:p.x,y:p.y,z:p.z,r:p.r});pAdd(p.sub)}Object.assign(p.sub,{r:p.r,y:p.y,pe:p.pe||pente4(p,p.r)});setTint(p.sub);writeM(p.sub)}}
const autour=(p,seul)=>{netShape(p);for(let k=0;k<4;k++){const n=nbr(p,k);if(n)netShape(n)}const o=!seul&&autreNet(DEF[p.t].net,p.x,p.z);if(o)autour(o,1)};
const netAdd=p=>{NET[DEF[p.t].net].set(ckey(p.x,p.z),p);autour(p)};
const netDel=p=>{const M=NET[DEF[p.t].net],k=ckey(p.x,p.z);if(M.get(k)===p)M.delete(k);for(let k=0;k<4;k++){const n=nbr(p,k);if(n)netShape(n)}const o=autreNet(DEF[p.t].net,p.x,p.z);if(o)autour(o,1)};
const relie=(a,b)=>{for(let k=0;k<4;k++)if(Math.abs(a.x+DX[k]*2-b.x)<.1&&Math.abs(a.z+DZ[k]*2-b.z)<.1){a.c|=1<<k;b.c|=1<<((k+2)%4)}autour(a);autour(b)};
const autreNet=(net,x,z)=>NET[net==='rail'?'road':'rail'].get(ckey(x,z));
// --- tracé : un départ, une arrivée, et la voie se plie toute seule entre les deux
const CN=WS/2,dansV=(x,z)=>x>=2&&z>=2&&x<=CN-3&&z<=CN-3;
// cases d'un départ à une arrivée, avec un seul virage ; ax=0 commence en x, 1 en z
function coude(x0,z0,x1,z1,ax){const l=[[x0,z0]];let x=x0,z=z0;for(let p=0;p<2;p++)if((p+ax)%2===0)while(x!==x1)l.push([x+=Math.sign(x1-x),z]);else while(z!==z1)l.push([x,z+=Math.sign(z1-z)]);return l.filter(c=>dansV(c[0],c[1]))}
const dirDe=(a,b)=>b[0]>a[0]?0:b[1]>a[1]?1:b[0]<a[0]?2:3;
const batimentSur=(x,z)=>items.some(o=>{const d=DEF[o.t];if(d.net||d.walk||d.swim||d.run||d.fly||d.spray||d.float!==undefined||d.stop||o.t==='portail'||o.t==='passn'||o.t==='viad'||Math.abs(o.x-x)>9||Math.abs(o.z-z)>9)return false;const c=Math.cos(o.r),s=Math.sin(o.r),X=x-o.x,Z=z-o.z,u=X*c-Z*s,v=X*s+Z*c,b=d.bb;return u>b.x0-.7&&u<b.x1+.7&&v>b.z0-.7&&v<b.z1+.7});
// des deux façons de plier la voie, garde la plus naturelle ; flip prend l'autre
function meilleur(t,x0,z0,x1,z1,flip){const net=DEF[t].net,M=NET[net];if(x0===x1||z0===z1)return coude(x0,z0,x1,z1,x0===x1?1:0);
  const note=l=>{let n=0;const a=M.get(l[0].join()),b=M.get(l[l.length-1].join()),d0=dirDe(l[0],l[1]),d1=dirDe(l[l.length-2],l[l.length-1]);
    if(a){const m=liens(a)|voulu(a);n+=m>>d0&1?6:m>>((d0+2)%4)&1?-3:0}if(b){const m=liens(b)|voulu(b),e=(d1+2)%4;n+=m>>e&1&&!(ouvre(b)>>e&1)?6:m>>d1&1?-3:0}
    for(let i=1;i<l.length-1;i++){const[x,z]=l[i];if(M.has(x+','+z)&&M.has(l[i+1].join()))n+=3;if(batimentSur(x*2+1,z*2+1))n+=5}return n};
  const A=coude(x0,z0,x1,z1,0),B=coude(x0,z0,x1,z1,1),a=note(A),b=note(B),pre=Math.abs(x1-x0)>=Math.abs(z1-z0);return(a===b?pre:a<b)!==!!flip?A:B}
// profil en long : pente douce partout, on creuse les bosses, on enjambe l'eau et on rejoint les voies existantes à leur hauteur
function profil(t,l){const d=DEF[t],g=d.grade,M=NET[d.net],n=l.length,h=[],lo=[],fx=[];
  for(const[cx,cz]of l){const x=cx*2+1,z=cz*2+1,w=waterAt(x,z),q=M.get(cx+','+cz);h.push(hAt(x,z)+.06);lo.push(w>0?w+.75:-9);fx.push(q?q.y:null)}
  const calc=()=>{const y=[];for(let i=0;i<n;i++){let U1=1e9,L1=-1e9,W=-1e9,a=-1e9,b=1e9,p=-1,q=-1;for(let j=0;j<n;j++){const e=g*Math.abs(i-j),v=Math.max(h[j],lo[j]);U1=Math.min(U1,v+e);L1=Math.max(L1,v-e);W=Math.max(W,lo[j]-e);if(fx[j]!==null){a=Math.max(a,fx[j]-e);b=Math.min(b,fx[j]+e);if(j<=i)p=j;if(j>=i&&q<0)q=j}}
      let v=Math.max(U1*.85+L1*.15,W);if(a>b)v=p<0?fx[q]:q<0||p===q?fx[p]:lerp(fx[p],fx[q],(i-p)/(q-p));else v=clamp(v,a,b);y.push(v)}return y};
  let y=calc(),re=false;
  // voie de l'autre réseau : passage à niveau si elle est à peu près à la même hauteur, sinon on passe dessus ou dessous
  l.forEach(([cx,cz],i)=>{if(fx[i]!==null)return;const o=autreNet(d.net,cx*2+1,cz*2+1);if(o&&Math.abs(o.y-y[i])<2){re=true;for(const j of[i-1,i,i+1])if(j>=0&&j<n&&fx[j]===null)fx[j]=o.y}});
  return re?calc():y}
const planVoie=(t,l)=>{const y=profil(t,l),M=NET[DEF[t].net];return l.map(([x,z],i)=>({x,z,y:y[i],q:M.get(x+','+z)||null,tun:hAt(x*2+1,z*2+1)-y[i]>2.9}))};
// arbres et buissons laissent la place
function degage(C){for(const o of[...items]){const d=DEF[o.t];if(d.spray&&C.some(c=>Math.abs(o.x-c.x*2-1)<1.35&&Math.abs(o.z-c.z*2-1)<1.35)){removeItem(o);if(cur){const i=cur.add.indexOf(o);i>=0?cur.add.splice(i,1):cur.rem.push(o)}}}}
function batir(t,P){const net=DEF[t].net,L=[];if(!P.length)return L;degage(P);P.forEach((c,i)=>{let q=NET[net].get(c.x+','+c.z);const p=L[i-1],x=c.x*2+1,z=c.z*2+1;if(!q){
      if(c.tun){const a=p||{x,y:c.y,z};for(const u of[.5,1])Sculpt.carve({x:lerp(a.x,x,u),y:lerp(a.y,c.y,u)+.95,z:lerp(a.z,z,u),net:1},1.55,Math.min(a.y,c.y)-.12)}
      q=mkItem({t,x,y:c.y,z,r:p?(p.x!==x?0:HP):Math.round(rot/HP)*HP,c:0});q.tun=c.tun;addItem(q,true);q.off=1.6;q.fall=true;q.delay=i*.022;writeM(q);if(cur)cur.add.push(q)}
    else if(q.tun===undefined)q.tun=hAt(x,z)-q.y>2.9;
    if(p&&p!==q){relie(p,q);if(!!p.tun!==!!q.tun&&!items.some(o=>o.t==='portail'&&Math.hypot(o.x-(p.x+x)/2,o.z-(p.z+z)/2)<.3)){const e=mkItem({t:'portail',x:(x+p.x)/2,y:(q.y+p.y)/2,z:(z+p.z)/2,r:p.x!==x?0:HP});addItem(e,true);e.vq=4;if(cur)cur.add.push(e)}}
    L.push(q)});
  // les deux bouts se raccordent à ce qui se trouve juste en face
  if(L.length>1)for(const[a,b]of[[L[0],L[1]],[L[L.length-1],L[L.length-2]]]){const n=NET[net].get(ckey(a.x*2-b.x,a.z*2-b.z));if(n&&!L.includes(n)&&nbits(liens(a))<2&&Math.abs(n.y-a.y)<1)relie(a,n)}
  else{const a=L[0];if(!liens(a)){boutLibre(a);if(!liens(a)){const v=[0,1,2,3].map(k=>nbr(a,k)).filter(n=>n&&Math.abs(n.y-a.y)<.7);if(v.length===1)relie(a,v[0])}}}
  talus(L);return L}
const boutLibre=q=>{for(let k=0;k<4;k++){const n=nbr(q,k);if(n&&!lien(q,k)&&ouvre(n)>>((k+2)%4)&1&&Math.abs(n.y-q.y)<.7&&DEF[n.t].nk===DEF[q.t].nk)relie(q,n)}};
// le sol épouse la voie : chaque point suit la case la plus proche, pour ne jamais recouvrir la voisine
function talus(L){const T=new Array(CN*CN);for(const k in NET)for(const p of NET[k].values()){const i=cel(p.x)+CN*cel(p.z);(T[i]||(T[i]=[])).push(p)}const vu=new Uint8Array(N*N),R=2.8;
  for(const p of L){const[x0,z0,x1,z1]=touch(p.x-R,p.z-R,p.x+R,p.z+R);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const a=x+N*z;if(vu[a])continue;vu[a]=1;const X=x/G,Z=z/G,cx=cel(X),cz=cel(Z);let b=null,e=1.75;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const l=cx+i>=0&&cx+i<CN&&T[cx+i+CN*(cz+j)];if(l)for(const q of l){const d=Math.max(Math.abs(X-q.x),Math.abs(Z-q.z))-1,D2=d<=0?0:Math.hypot(Math.max(0,Math.abs(X-q.x)-1),Math.max(0,Math.abs(Z-q.z)-1));if(D2<e||D2===e&&b&&q.y<b.y){e=D2;b=q}}}
      if(!b||b.tun)continue;const t=solVoie(b,X,Z)-.1,h=H[a],w=RW[a]>0?RW[a]:h<SEA?SEA:-9;if(h-t>3.4||t-h>1.6||w>t-.3)continue;
      if(e<.13)setH(x,z,t);else{const g=1-e/1.75;setH(x,z,lerp(h,t,g*g*(3-2*g)*.95))}}}
  for(const p of L)pilier(p)}
// programme : trace une voie par points (en cases), utile aux îles de départ
function tracer(t,pts){let L=[];for(let i=1;i<pts.length;i++)L=batir(t,planVoie(t,coude(...pts[i-1],...pts[i],0)));return L[L.length-1]}

// --- à la souris : glisser d'un point à l'autre, ou cliquer point après point
let trc=null; // {t, x, z} : départ de la ligne en cours
function viseVoie(t){const net=DEF[t].net,ech=trc!==null;let b=null,e=aimant?1.5:1;for(const q of NET[net].values()){const p=atY(q.y),c=Math.hypot(p.x-q.x,p.z-q.z),k=aimant&&ech&&ouvre(q)?c-.9:c;if(k<e&&!(ech&&trc.x===cel(q.x)&&trc.z===cel(q.z)&&c>1)){e=k;b=q}}if(b)return{x:cel(b.x),z:cel(b.z),q:b};
  if(aimant&&!ech){let g=null,f=1.9;for(const q of NET[net].values()){const o=ouvre(q);if(!o)continue;const p=atY(q.y);if(Math.hypot(p.x-q.x,p.z-q.z)>5)continue;for(let k=0;k<4;k++)if(o>>k&1){const x=cel(q.x)+DX[k],z=cel(q.z)+DZ[k],c=Math.hypot(p.x-x*2-1,p.z-z*2-1);if(c<f&&dansV(x,z)&&!NET[net].has(x+','+z)){f=c;g={x,z,mag:q}}}}if(g)return g}
  const h=cast();return{x:clamp(cel(h.x),2,CN-3),z:clamp(cel(h.z),2,CN-3)}}
const flipV=()=>!!(Math.round(rot/HP)&1);
let plc='',plP=null;
function planCourant(){const v=viseVoie(trc.t),k=[trc.x,trc.z,v.x,v.z,flipV(),items.length].join();if(k!==plc){plc=k;plP=planVoie(trc.t,meilleur(trc.t,trc.x,trc.z,v.x,v.z,flipV()))}return plP}
function finTrace(){trc=null;plc='';$('#o-fin').hidden=true}
function debutVoie(t){if(trc&&trc.t===t)return{k:'net',suite:1};const v=viseVoie(t);trc={t,x:v.x,z:v.z};return{k:'net'}}
function finVoie(a){if(!trc)return;const t=trc.t,P=planCourant(),e=P[P.length-1],seul=P.length<2,glisse=!a.suite&&!seul;if(!e){finTrace();return}
  if(seul&&a.suite){finTrace();Snd.ui();return}
  const L=batir(t,P);Hand.open=1;Snd.block(e.y);
  // un glissé termine la ligne ; un clic la laisse ouverte pour continuer
  if(glisse||a.suite&&P.length>1&&e.q)finTrace();else{trc={t,x:e.x,z:e.z};plc='';$('#o-fin').hidden=false}return L}

// aperçu en transparence, commun aux voies et aux lignes tendues
const APN=400,apG=new THREE.BoxGeometry(1,1,1),apM=new THREE.InstancedMesh(apG,new THREE.MeshBasicMaterial({transparent:true,opacity:.55,depthTest:false,depthWrite:false}),APN);apM.frustumCulled=false;apM.count=0;apM.renderOrder=8;apM.setColorAt(0,new THREE.Color());scene.add(apM);
const apB=new THREE.Matrix4(),apQ=new THREE.Quaternion(),apE=new THREE.Euler(),apP=new THREE.Vector3(),apS=new THREE.Vector3(),apC=new THREE.Color();let apN=0;
function boite(x,y,z,sx,sy,sz,c,ry=0,rz=0){if(apN>=APN)return;apB.compose(apP.set(x,y,z),apQ.setFromEuler(apE.set(0,ry,rz,'YXZ')),apS.set(sx,sy,sz));apM.setMatrixAt(apN,apB);apM.setColorAt(apN++,apC.set(c))}
function finApercu(){apM.count=apN;apM.visible=apN>0;if(apN){apM.instanceMatrix.needsUpdate=true;apM.instanceColor.needsUpdate=true}apN=0}
function apercuVoie(){const P=planCourant(),L=P.length,net=DEF[trc.t].net;let v=0,x=0,po=0,tu=0;P.forEach((c,i)=>{const a=P[i-1],b=P[i+1],eau=waterAt(c.x*2+1,c.z*2+1)>0,mur=!c.q&&batimentSur(c.x*2+1,c.z*2+1);if(a&&b&&a.x!==b.x&&a.z!==b.z)v++;const cr=c.q&&L>1||autreNet(net,c.x*2+1,c.z*2+1);if(cr)x++;if(c.tun)tu++;else if(c.y-hAt(c.x*2+1,c.z*2+1)>1.6)po++;
    boite(c.x*2+1,c.y+.25,c.z*2+1,cr?1.9:1.5,.16,cr?1.9:1.5,mur?'#ff8f7d':cr?'#6fe39a':c.tun?'#c9a7ee':eau?'#9fe3ff':'#ffffff')});
  const s=(n,m,p)=>n?`, ${n} ${n>1?p||m+'s':m}`:'';if(L>1)$('#hint').textContent=`${L} cases${s(v,'virage')}${s(x,'croisement')}${s(po,'case de pont','cases de pont')}${s(tu,'case de tunnel','cases de tunnel')}. ${v?'R plie dans l’autre sens. ':''}${act?'Relâche pour construire.':'Clique pour construire, clic droit pour finir.'}`;
  else if(!act)$('#hint').textContent='Avance la souris et clique : la voie te suit. Clic droit ou Échap pour finir.'}

// --- circulation sur une voie
const segL=s=>(s.a+2)%4===s.b?2:HP;
const segP=(s,u,o)=>{const t=u/segL(s),p=s.p,ax=DX[s.a],az=DZ[s.a],bx=DX[s.b],bz=DZ[s.b];if((s.a+2)%4===s.b){o.x=p.x+lerp(ax,bx,t);o.z=p.z+lerp(az,bz,t)}else{const c=Math.cos(t*HP),i=Math.sin(t*HP);o.x=p.x+ax+bx-bx*c-ax*i;o.z=p.z+az+bz-bz*c-az*i}o.y=solVoie(p,o.x,o.z);return o};
const totL=r=>r.s.reduce((a,s)=>a+segL(s),0);
function surVoie(r,d,o){if(d<0){const s=r.s[0];segP(s,0,o);o.x-=DX[s.a]*d;o.z-=DZ[s.a]*d;return o}for(let i=0;i<r.s.length;i++){const l=segL(r.s[i]);if(d<=l||i===r.s.length-1)return segP(r.s[i],clamp(d,0,l),o);d-=l}return o}
function suite(s){const n=lien(s.p,s.b);if(!n)return null;const a=(s.b+2)%4,m=liens(n)&~(1<<a),op=[0,1,2,3].filter(k=>m>>k&1);if(!op.length){const v=voulu(n)&~(1<<a),k=v>>s.b&1?s.b:[0,1,2,3].find(k=>v>>k&1);return{p:n,a,b:k===undefined?s.b:k,fin:1}}return{p:n,a,b:op.includes(s.b)&&Math.random()<.62?s.b:op[Math.random()*op.length|0]}}
function voieProche(net,x,z,y,R=1.7){let b=null,e=R;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const p=NET[net].get((cel(x)+i)+','+(cel(z)+j));if(p&&(y===undefined||Math.abs(p.y-y)<1.3)){const q=Math.hypot(p.x-x,p.z-z);if(q<e){e=q;b=p}}}return b}
const longueur=(it,d)=>d.run==='rail'?d.len*((it.wag?it.wag.length:0)+1):0;
function mettre(it,d){const p=voieProche(d.run,it.x,it.z,it.y,d.run==='rail'?2.6:1.7);if(!p)return false;const m=liens(p)||voulu(p)||(Math.abs(Math.cos(p.r))>.7?5:10);
  let b=-1,e=-9;for(let k=0;k<4;k++)if(m>>k&1){const q=DX[k]*Math.cos(it.r)-DZ[k]*Math.sin(it.r);if(q>e){e=q;b=k}}
  let a=m>>((b+2)%4)&1?(b+2)%4:[0,1,2,3].find(k=>k!==b&&m>>k&1);if(a===undefined)a=(b+2)%4;const r=it.rt={s:[{p,a,b}],h:1,v:0,w:.3},L=longueur(it,d);it.rev=false;
  for(let i=0;i<24&&r.h<L+.5;i++){const f=r.s[0],n=lien(f.p,f.a);if(!n)break;const k=(f.a+2)%4,o=[0,1,2,3].filter(q=>q!==k&&liens(n)>>q&1),s={p:n,a:o.includes(f.a)?f.a:o.length?o[0]:f.a,b:k};r.s.unshift(s);r.h+=segL(s)}
  for(let i=0;i<24&&r.h<L;i++){const s=suite(r.s[r.s.length-1]);if(!s)break;r.s.push(s);r.h=Math.min(L,totL(r)-.2)}return true}
const g1={},g2={};
function poser(it,o,r,d,off,rev){surVoie(r,off+.5,g1);surVoie(r,off-.5,g2);let dx=g1.x-g2.x,dz=g1.z-g2.z,dy=g1.y-g2.y;if(rev){dx=-dx;dz=-dz;dy=-dy}const l=Math.hypot(dx,dz);o.x=(g1.x+g2.x)/2;o.z=(g1.z+g2.z)/2;o.y=(g1.y+g2.y)/2+.08;if(l>.05){o.r=Math.atan2(-dz,dx);o.bz=Math.atan2(dy,l)}}
function placer(it,d){const r=it.rt;if(!r)return;if(d.run==='rail'){const L=longueur(it,d),n=(it.wag?it.wag.length:0)+1;for(let i=0;i<n;i++){const c=(i+.5)*d.len;poser(it,i?it.wag[i-1]:it,r,d,r.h-(it.rev?L-c:c),it.rev)}}
  else{poser(it,g3,r,d,r.h,false);const la=DEF[r.s[0].p.t].nk==='chem'?.3:.43,tx=g3.x+Math.sin(g3.r)*la,tz=g3.z+Math.cos(g3.r)*la,k=r.neuf?r.k:1;it.x=lerp(it.x,tx,k);it.z=lerp(it.z,tz,k);it.y=lerp(it.y,g3.y,k);let e=g3.r-it.r;e=Math.atan2(Math.sin(e),Math.cos(e));it.r+=e*k;it.bz=g3.bz}}
const g3={};
function wagLigne(it,d){it.wag.forEach((w,i)=>{w.x=it.x-Math.cos(it.r)*(i+1)*d.len;w.z=it.z+Math.sin(it.r)*(i+1)*d.len;w.y=it.y;w.r=it.r;w.bz=0})}
function stepRun(it,d,dt){let r=it.rt;
  if(!r){it.rw=(it.rw||0)-dt;if(it.rw>0)return;it.rw=1;if(!mettre(it,d))return;r=it.rt}
  for(const s of r.s)if(s.p.slot<0){it.rt=null;it.rw=.4;return}
  const L=longueur(it,d);let goal=d.sp;if(r.w>0){r.w-=dt;goal=0}
  if(d.run==='road'){r.ck=(r.ck||0)-dt;if(r.ck<=0){r.ck=.12;r.bl=0;const c=Math.cos(it.r),s=-Math.sin(it.r);for(const o of roulants){if(o===it)continue;const e=DEF[o.t];if(!e.run&&!o.own)continue;const x=o.x-it.x,z=o.z-it.z,u=x*c+z*s,v=Math.abs(-x*s+z*c);if(Math.abs(o.y-it.y)>1)continue;if(e.run==='road'?(u>0&&u<(d.len+e.len)/2+.6&&v<.38&&Math.cos(o.r-it.r)>.2):(u>.3&&u<2.6&&v<1.1))r.bl=1}}if(r.bl)goal=0}
  r.v+=(goal-r.v)*Math.min(1,dt*(goal?1.6:3.5));if(r.v<.02&&!goal)r.v=0;r.h+=r.v*dt;
  let tot=totL(r),last=r.s[r.s.length-1];
  while(r.h>tot-1.2&&!last.fin){const n=suite(last);if(!n){last.fin=1;break}r.s.push(n);last=n;tot+=segL(n);if(d.run==='rail')gareIci(it,d,r,L)}
  // voie trop courte pour le train : il patiente et regarde si elle s'allonge
  if(d.run==='rail'&&last.fin&&tot<L+.5&&!lien(r.s[0].p,r.s[0].a)){r.v=0;r.h=Math.max(.6,tot-.3);placer(it,d);it.rw=(it.rw||0)-dt;if(it.rw<0){it.rw=1.5;mettre(it,d)}return}
  if(last.fin&&r.h>tot-(butoir(last.p)?.75:0)-(d.run==='rail'?.25:.7)){r.s=r.s.reverse().map(s=>({p:s.p,a:s.b,b:s.a}));r.h=Math.max(.1,tot-(r.h-L));r.v=0;r.w=d.run==='rail'?1.6:.2;it.rev=!it.rev;if(d.run==='road')it.rev=false}
  while(r.s.length>1&&r.h-L-segL(r.s[0])>1){r.h-=segL(r.s[0]);r.s.shift()}
  r.neuf=1;r.k=1-Math.exp(-dt*9);placer(it,d)}
function gareIci(it,d,r,L){surVoie(r,r.h-L/2,g3);if(it.arr&&Math.hypot(it.arr.x-g3.x,it.arr.z-g3.z)>10)it.arr=null;for(const o of items){const e=DEF[o.t];if(!e.stop||o===it.arr)continue;const c=Math.cos(o.r),s=Math.sin(o.r),x=g3.x-o.x,z=g3.z-o.z,lx=x*c-z*s,lz=x*s+z*c;if(Math.abs(lx)<1.6&&Math.abs(lz)<(e.bb.z1-e.bb.z0)/2+1.7&&Math.abs(o.y-g3.y)<1.5&&!(it.arr&&Math.hypot(it.arr.x-o.x,it.arr.z-o.z)<9)){it.arr=o;r.w=3.5;Snd.cloche&&Snd.cloche();return}}}
let roulants=[];const majRoulants=()=>{roulants=[];for(const i of items){if(DEF[i.t].run)roulants.push(i);if(i.wag)for(const w of i.wag)roulants.push(w)}};

// --- avions et hélicoptères
const posP=(p,u,v)=>({x:p.A.x+p.ux*u-p.uz*v,z:p.A.z+p.uz*u+p.ux*v}); // u : le long de la piste, v : de côté
const loc=(p,q)=>{const x=q.x-p.A.x,z=q.z-p.A.z;return[x*p.ux+z*p.uz,-x*p.uz+z*p.ux]};
// tous les morceaux alignés avec s, sans trou
function bande(s){const X=Math.abs(Math.cos(s.r))>.7,ux=X?1:0,uz=X?0:1,l=[];for(const o of items)if(DEF[o.t].rwy&&Math.abs(Math.sin(o.r-s.r))<.1&&Math.abs(o.y-s.y)<1){const x=o.x-s.x,z=o.z-s.z;if(Math.abs(z*ux-x*uz)<1.3)l.push([x*ux+z*uz,o])}
  l.sort((a,b)=>a[0]-b[0]);let i=l.findIndex(v=>v[1]===s),j=i;while(i>0&&l[i][0]-l[i-1][0]<4.7)i--;while(j<l.length-1&&l[j+1][0]-l[j][0]<4.7)j++;return{s,ux,uz,a:l[i][0],b:l[j][0],L:l[j][0]-l[i][0]+4,m:l.slice(i,j+1).map(v=>v[1])}}
const sec=(x,z,y)=>{const h=hAt(x,z);if(waterAt(x,z)<=h&&Math.abs(h-y)<1.5)return true;return items.some(o=>DEF[o.t].deck&&Math.abs(o.y-y)<.6&&Math.abs(o.x-x)<2.6&&Math.abs(o.z-z)<2.6)};
const coteOk=(p,s,u1)=>{for(let u=0;u<=Math.max(2,Math.min(u1,p.L));u+=2.5){const q=posP(p,u,s*5.6);if(!sec(q.x,q.z,p.y))return false}return true};
function piste(it,d,moi=it){const C=items.filter(o=>DEF[o.t].rwy).map(o=>[Math.hypot(o.x-it.x,o.z-it.z),o]).filter(c=>c[0]<32).sort((a,b)=>a[0]-b[0]),vu=new Set();
  for(const[,s]of C){if(vu.has(s))continue;const B=bande(s);B.m.forEach(o=>vu.add(o));if(B.L<(d.big?19:11))continue;
    const mk=g=>{const u=g>0?B.a-1.2:B.b+1.2;return{id:s,A:{x:s.x+B.ux*u,z:s.z+B.uz*u},ux:B.ux*g,uz:B.uz*g,L:B.L-2.4,y:s.y+.08}},P=mk(1),[u,v]=loc(P,it),nez=Math.cos(it.r)*B.ux-Math.sin(it.r)*B.uz,on=Math.abs(v)<3&&u>-2.5&&u<P.L+2.5&&Math.abs(it.y-P.y)<1.2;
    // tout le monde utilise la piste dans le même sens
    let g=0;for(const o of items)if(o!==moi&&o.fy&&o.fy.p&&o.fy.res&&!o.fy.p.eau&&conflit(P,o.fy.p)){const k=o.fy.p.ux*B.ux+o.fy.p.uz*B.uz;if(Math.abs(k)>.5){g=Math.sign(k);break}}
    // un avion déjà placé dans l'axe décide du sens : il part droit devant lui
    if(!g){let e=0;for(const o of items){if(DEF[o.t].fly!=='plane'||o!==moi&&o.fy&&o.fy.s&&o.fy.s!==14)continue;const q=o===moi?it:o,[a,b]=loc(P,q),n=Math.cos(q.r)*B.ux-Math.sin(q.r)*B.uz;if(Math.abs(b)>2.6||a<-2.5||a>P.L+2.5||Math.abs(q.y-P.y)>1.2||Math.abs(n)<.8)continue;const reste=n>0?P.L-a:a;if(reste>e){e=reste;g=Math.sign(n)}}}
    if(!g){const haut=q=>{const p=mk(q);let m=0;for(let k=1;k<34;k++)m=Math.max(m,hAt(p.A.x+p.ux*(p.L+k),p.A.z+p.uz*(p.L+k))-s.y-k*.3);return m},a=haut(1),b=haut(-1);g=Math.abs(a-b)>3?(a<b?1:-1):u<P.L/2?1:-1}
    const p=mk(g),[hu,hv]=loc(p,it);p.on=on;const c=hv<0?-1:1;p.side=coteOk(p,c,hu)?c:on&&coteOk(p,-c,hu)?-c:0;return p}
  return null}
function planEau(it){for(let k=0;k<8;k++){const a=it.r+k*Math.PI/4,ux=Math.cos(a),uz=-Math.sin(a);let ok=true;for(let u=0;u<24&&ok;u++)if(hAt(it.x+ux*u,it.z+uz*u)>SEA-.4)ok=false;if(ok)return{id:it,eau:1,on:1,side:0,A:{x:it.x,z:it.z},ux,uz,L:22,y:it.y}}return null}
// deux pistes se gênent si elles se confondent ou se croisent
function conflit(p,q){if(p.id===q.id)return true;for(let i=0;i<=10;i++){const c=posP(p,p.L*i/10,0),[u,v]=loc(q,c);if(Math.abs(v)<4&&u>-3&&u<q.L+3)return true}return false}
// la tour de contrôle : un seul avion à la fois sur la piste, et l'atterrissage passe en premier
function libre2(it,p,land,force){const mu=loc(p,it)[0];for(const o of items){const f=o.fy;if(!f||o===it)continue;if(f.res&&f.p&&conflit(p,f.p))return false;if(!land&&f.att&&!(it.fy&&it.fy.s===14)&&conflit(p,f.p))return false;
    if(!force&&!p.eau&&(f.s===0||f.s===14)&&Math.abs(o.y-p.y)<1.5){const[u,v]=loc(p,o);if(Math.abs(v)<2.8&&u>-1&&u<p.L+1.5&&(land||u>mu+.5))return false}}return true}
let ticket=0;
const tourne=(it,a,m)=>{let e=a-it.r;e=Math.atan2(Math.sin(e),Math.cos(e));const k=clamp(e,-m,m);it.r+=k;return e};
const cap=(it,x,z)=>Math.atan2(-(z-it.z),x-it.x);
function stepFly(it,d,dt,T){const f=it.fy||(it.fy={s:0,t:2+Math.random()*5,v:0,e:0});it.pa=(it.pa||0)+dt*(d.part?d.part.sp:0)*f.e;
  const av=()=>{it.x+=Math.cos(it.r)*f.v*dt;it.z-=Math.sin(it.r)*f.v*dt};
  // au sol, on laisse sa distance à l'avion de devant
  const gene=()=>{if(f.ig>0){f.ig-=dt;return false}const c=Math.cos(it.r),s=-Math.sin(it.r);for(const o of items){if(o===it||!DEF[o.t].fly||Math.abs(o.y-it.y)>1.5||o.off>2)continue;const x=o.x-it.x,z=o.z-it.z,u=x*c+z*s;if(u>.4&&u<(d.big||DEF[o.t].big?6.5:3.7)&&Math.abs(z*c-x*s)<1.6){f.bl=(f.bl||0)+dt;if(f.bl>4){f.bl=0;f.ig=4}return true}}f.bl=0;return false};
  const sol=()=>{if(!f.p.eau){const y=topBelow(it.x,it.y+.3,it.z,it);it.y+=(y-it.y)*Math.min(1,dt*7)}};
  const roule=(q,R=.6)=>{const e=tourne(it,cap(it,q.x,q.z),dt*2.4),go=gene()?0:Math.abs(e)>.5?.5:2.6;f.v+=(go-f.v)*Math.min(1,dt*3.5);av();sol();return Math.hypot(q.x-it.x,q.z-it.z)<R};
  if(f.s===0){f.v=0;f.t-=dt;it.bz=(it.bz||0)*Math.exp(-dt*4);if(!(d.bob))it.tx=0;f.e=Math.max(0,f.e-dt*.6);
    if(f.t<0){const p=d.fly==='heli'?{id:it}:d.float!==undefined?planEau(it):piste(it,d);if(!p){f.t=3;return}f.p=p;it.home={x:it.x,y:it.y,z:it.z,r:it.r};f.s=d.fly==='heli'?10:p.on?14:1;f.q=++ticket;f.res=f.att=f.app=0;f.t=0;f.ck=0;it.off=0;it.tx=it.tz=0}return}
  f.e=Math.min(1,f.e+dt*.7);const p=f.p,H0=it.home;f.t+=dt;
  if((f.s<5||f.s===14)&&!p.eau&&p.id.slot<0){Object.assign(it,H0,{fy:null,home:null,bz:0});return}
  const rang2=()=>{let n=0;for(const o of items)if(o!==it&&o.fy&&(o.fy.s===1||o.fy.s===2)&&o.fy.q<f.q&&o.fy.p.side===p.side&&conflit(p,o.fy.p))n++;return n},attente=n=>posP(p,n*4.4,p.side*5.6),tic=()=>{f.ck-=dt;if(f.ck>0)return false;f.ck=.25;return true};
  // tant qu'il n'a pas la piste, un avion suit le sens en vigueur
  if((f.s===1||f.s===2||f.s===14)&&!p.eau&&(f.cs=(f.cs||0)-dt)<0){f.cs=1;const n=piste(it,d);if(n&&n.ux*p.ux+n.uz*p.uz<-.5){f.p=n;f.s=n.on?14:1;return}}
  if(f.s===1){if(!p.side||roule(attente(rang2()))||f.t>45){f.s=2;f.t=0;f.v=0}} // rejoint la file, au bord de la piste
  else if(f.s===2){f.v=0;sol();if(tic()){const n=rang2();if(p.side){const q=attente(n);if(Math.hypot(q.x-it.x,q.z-it.z)>1.6&&f.t<60){f.s=1;return}}if(!n&&libre2(it,p,false,f.t>40)){f.res=1;f.s=3;f.t=0}}if(p.side)tourne(it,Math.atan2(-p.ux*-p.side,p.uz*p.side),dt*1.5)}
  else if(f.s===14){f.v=0;if(tic()&&libre2(it,p,false,f.t>40)){f.res=1;f.t=0;f.y=0;const u=loc(p,it)[0],e=Math.atan2(-p.uz,p.ux)-it.r,ok=Math.abs(Math.atan2(Math.sin(e),Math.cos(e)))<.4;f.u0=Math.max(0,u);if(p.eau||u<p.L-(d.big?14:7.5)){f.s=ok?5:4}else f.s=3}}
  else if(f.s===3){f.ig=1;if(roule(p.A,.7)||f.t>30){f.s=4;f.u0=0}} // s'aligne au tout début de la piste
  else if(f.s===4){f.v=0;f.y=0;if(Math.abs(tourne(it,Math.atan2(-p.uz,p.ux),dt*2))<.02&&f.e>=1)f.s=5}
  else if(f.s===5){if(f.e<1&&!f.v)return;f.v=Math.min(d.sp,f.v+dt*3.6);const u=loc(p,it)[0],c=posP(p,u+7,0);tourne(it,cap(it,c.x,c.z),dt*1.4);av();if(u>Math.max(p.L*.62,(f.u0||0)+5.5)){f.y=Math.min(2.8,f.y+dt*2.4);it.y+=f.y*dt}else if(!p.eau)it.y+=(p.y-it.y)*Math.min(1,dt*8);it.bz=lerp(it.bz||0,Math.atan2(f.y,f.v||1),Math.min(1,dt*4));
    if(p.eau&&f.v>1.5&&f.y<=0&&Math.random()<dt*14)puff(it.x,SEA+.1,it.z,'#e9fbfa',{v:1,vy:.8,g:3,s:.14,d:1.4});
    if(it.y>p.y+4||u>p.L+18){f.s=6;f.res=0;f.g=((it.x-MID)*p.uz-(it.z-MID)*p.ux)>0?-1:1;f.a=Math.atan2(it.z-MID,it.x-MID);f.n=6+Math.random()*6|0;let k=0;while(items.some(o=>o!==it&&o.fy&&o.fy.s===6&&o.fy.et===k))k++;f.et=k;f.w=[];orbite(f)}}
  else if(f.s===6){f.tw=(f.tw||0)+dt;vole(it,d,f,dt,1.15+Math.max(0,f.tw-5)*.2);const w=f.w[0];if(Math.hypot(w[0]-it.x,w[2]-it.z)<(f.app&&f.w.length<2?3:5)){f.tw=0;f.w.shift();if(!f.w.length){if(f.app)f.s=7;else if(--f.n>0)orbite(f);
      else if(!p.eau&&(f.p=piste({...H0,t:it.t},d,it)||p,0));else if(libre2(it,f.p,true,f.n<-14)){const p=f.p;f.res=1;f.att=0;f.app=1;for(const[u,y]of[[-34,11],[-19,6]]){const q=posP(p,u,0);f.w.push([q.x,p.y+y,q.z])}}else{f.att=1;orbite(f)}}}}
  else if(f.s===7){const u=loc(p,it)[0],c=posP(p,Math.min(-1,u)+7,0);tourne(it,cap(it,c.x,c.z),dt*2);f.v+=(d.sp*.75-f.v)*Math.min(1,dt);av();it.tx=lerp(it.tx,0,Math.min(1,dt*3));const y=p.y+Math.max(0,-u-.5)*.3;it.y+=(y-it.y)*Math.min(1,dt*2.5);it.bz=lerp(it.bz,u>-4?.07:-.08,Math.min(1,dt*2));if(u>.5){it.y=p.y;f.s=8;p.eau?splash(it.x,SEA,it.z,14):puff(it.x,it.y+.2,it.z,'#efe9f0',{v:1,s:.3})}}
  else if(f.s===8){it.y+=(p.y-it.y)*Math.min(1,dt*8);it.bz*=Math.exp(-dt*3);it.tx*=Math.exp(-dt*6);tourne(it,Math.atan2(-p.uz,p.ux),dt*2);f.v=Math.max(2.2,f.v-dt*3.2);av();if(f.v<=2.25){f.s=9;f.t=0;f.app=0;const u=loc(p,it)[0],[hu,hv]=loc(p,H0);
      // un avion garé sur la piste ira stationner à côté, pour laisser la place
      if(!p.eau&&p.side&&Math.abs(hv)<3.4&&hu>-3&&hu<p.L+3)for(let k=0;k<9;k++){const q=posP(p,p.L*.5+(k&1?-1:1)*((k+1)>>1)*(d.big?8:4.6),p.side*(d.big?9.5:7.6));if(sec(q.x,q.z,p.y)&&!items.some(o=>o!==it&&!DEF[o.t].deck&&!DEF[o.t].spray&&!DEF[o.t].walk&&Math.hypot((o.home||o).x-q.x,(o.home||o).z-q.z)<(d.big?6:3.6))){it.home={x:q.x,z:q.z,y:topBelow(q.x,p.y+.3,q.z,it),r:Math.atan2(-p.ux*-p.side,p.uz*p.side)};break}}
      const h=it.home,nu=loc(p,h)[0];f.w=!p.side?[h]:[posP(p,u+3,p.side*6.6),...(Math.abs(nu-u-3)>5?[posP(p,nu,p.side*6.6)]:[]),h]}}
  else if(f.s===9){if(roule(f.w[0],f.w.length<2?.5:.9))f.w.shift();if(f.res&&(p.eau||Math.abs(loc(p,it)[1])>3.8))f.res=0;if(!f.w.length||f.t>50)f.s=13}
  else if(f.s===13){f.res=0;const k=Math.min(1,dt*3);it.x=lerp(it.x,H0.x,k);it.z=lerp(it.z,H0.z,k);it.y=lerp(it.y,H0.y,k);if(Math.abs(tourne(it,H0.r,dt*1.8))<.02&&Math.hypot(it.x-H0.x,it.z-H0.z)<.05)fini(it,f,H0)}
  // hélicoptère
  else if(f.s===10){if(f.e>=1)it.y+=Math.min(3,(f.v+=dt*2))*dt;if(it.y>H0.y+9){f.s=11;f.v=1;f.w=[];const a0=Math.atan2(it.z-MID,it.x-MID),h=Math.max(22,H0.y+9),n=6+Math.random()*6|0;for(let i=1;i<=n;i++)f.w.push([MID+Math.cos(a0+i*.7)*(20+Math.random()*16),h,MID+Math.sin(a0+i*.7)*(20+Math.random()*16)]);f.w.push([H0.x,H0.y+9,H0.z])}}
  else if(f.s===11){vole(it,d,f,dt,1.6,-.11);const w=f.w[0];if(Math.hypot(w[0]-it.x,w[2]-it.z)<(f.w.length<2?1.2:4)){f.w.shift();if(!f.w.length)f.s=12}}
  else if(f.s===12){it.x=lerp(it.x,H0.x,Math.min(1,dt*1.6));it.z=lerp(it.z,H0.z,Math.min(1,dt*1.6));it.bz*=Math.exp(-dt*3);it.tx*=Math.exp(-dt*3);tourne(it,H0.r,dt*1.2);it.y-=clamp((it.y-H0.y)*.8,.35,2.6)*dt;if(it.y<=H0.y+.02)fini(it,f,H0)}}
// chaque avion en vol a son étage, pour ne jamais se croiser
const orbite=f=>{f.a+=f.g*.62;f.w.push([MID+Math.cos(f.a)*41,21+f.et*3,MID+Math.sin(f.a)*41])};
const fini=(it,f,h)=>{Object.assign(it,h,{home:null,bz:0,tx:0});f.s=f.res=f.att=f.app=0;f.v=0;f.p=null;f.t=9+Math.random()*16};
function vole(it,d,f,dt,m,pen){const w=f.w[0],last=f.w.length<2,e=tourne(it,cap(it,w[0],w[2]),dt*m),D=Math.hypot(w[0]-it.x,w[2]-it.z),goal=pen!==undefined&&last?Math.min(d.sp,D*.9+.6):d.sp;f.v+=(goal-f.v)*Math.min(1,dt*1.2);it.x+=Math.cos(it.r)*f.v*dt;it.z-=Math.sin(it.r)*f.v*dt;
  const hy=Math.max(hAt(it.x,it.z),hAt(it.x+Math.cos(it.r)*6,it.z-Math.sin(it.r)*6))+3,ty=Math.max(w[1],hy),vy=clamp((ty-it.y)*.6,-2.6,3.2);it.y+=vy*dt;it.tx=lerp(it.tx,clamp(-e*.9,-.6,.6),Math.min(1,dt*2));it.bz=lerp(it.bz||0,pen!==undefined?pen*(f.v/d.sp):Math.atan2(vy,f.v||1)*.8,Math.min(1,dt*2))}

// --- aimants : pistes bout à bout, voies prolongées, quais le long des rails
let aimant=true;
const chevauche=(x,z,a,b)=>items.some(o=>{const e=DEF[o.t];if(!e.deck)return false;const[c,d]=demi(e,o.r);return Math.abs(o.x-x)<a+c-.1&&Math.abs(o.z-z)<b+d-.1});
function aimPiste(t,r,x,z){const d=DEF[t];let best=null,bd=1e9,ny=null,nd=15;
  for(const o of items){const e=DEF[o.t];if(!e.deck||Math.hypot(o.x-x,o.z-z)>26)continue;const p=atY(o.y),dx=p.x-o.x,dz=p.z-o.z,D=Math.hypot(dx,dz);if(D<nd){nd=D;ny=o.y}if(D>12)continue;
    const suit=d.rwy&&e.rwy,q=suit?Math.round(o.r/HP)*HP:r,[a,b]=demi(d,q),[f,g]=demi(e,o.r),ax=Math.abs(Math.cos(o.r))>.7;
    for(const[ux,uz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(suit&&(ux!==0)!==ax)continue;const X=o.x+ux*(a+f),Z=o.z+uz*(b+g),c=Math.hypot(p.x-X,p.z-Z);if(c>5||c>=bd||chevauche(X,Z,a,b))continue;bd=c;
      best={x:X,y:o.y,z:Z,r:t==='seuil'&&suit?Math.atan2(uz,-ux):q,mag:o,axe:suit?ax:undefined}}}
  if(best)return best;if(ny===null)return null;const p=atY(ny);return{x:Math.round(p.x),y:ny,z:Math.round(p.z),r}}
const libre=(net,cx,cz)=>!NET[net].has(cx+','+cz);
// gare ou quai : se range contre la voie, à sa hauteur
function aimQuai(t,x,z){const d=DEF[t],b=d.bb;let best=null,bd=4.5;for(const q of NET.rail.values()){const m=liens(q);if(m!==5&&m!==10&&nbits(m|voulu(q))>1)continue;const p=atY(q.y),dx=p.x-q.x,dz=p.z-q.z,ax=m?m===5||m===1||m===4:Math.abs(Math.cos(q.r))>.7,al=ax?dx:dz,la=ax?dz:dx;if(Math.abs(al)>1.05||Math.abs(la)>=bd)continue;bd=Math.abs(la);const s=la<0?-1:1,o=1.02-b.z0;let X,Z,r;
    // le côté quai (-z) regarde toujours les rails
    if(ax){X=Math.round(p.x);Z=q.z+s*o;r=s>0?0:Math.PI}else{Z=Math.round(p.z);X=q.x+s*o;r=s>0?HP:-HP}best={x:X,y:q.y,z:Z,r,st:false,mag:q,ax}}
  if(best&&d.snap)for(const o of items){if(!DEF[o.t].snap||!DEF[o.t].stop)continue;const u=best.ax?'x':'z',v=best.ax?'z':'x',e=best[u]-o[u];if(Math.abs(o[v]-best[v])<.2&&Math.abs(e)<5.5&&Math.abs(e)>.6){best[u]=o[u]+Math.sign(e)*d.snap;best.y=o.y}}return best}

// --- pièces de voie toutes faites : virage, aiguillage, butoir, boucles
const tourneM=(m,n)=>(m<<n|m>>(4-n))&15,tourneC=(x,z,n)=>{for(let i=0;i<n;i++)[x,z]=[-z,x];return[x,z]};
const casesGab=(g,n,ax,az)=>g.map(([x,z,m,b])=>{const[u,v]=tourneC(x,z,n);return{x:ax+u,z:az+v,m:tourneM(m,n),b:b?1:0}});
const bouts=g=>{const S=new Set(g.map(c=>c[0]+','+c[1])),l=[];for(const[x,z,m]of g)for(let k=0;k<4;k++)if(m>>k&1&&!S.has((x+DX[k])+','+(z+DZ[k])))l.push([x,z,k]);return l};
const dansL=c=>c.x>=2&&c.z>=2&&c.x<=WS/2-3&&c.z<=WS/2-3;
function aimGab(d,h){const g=d.gab,K=DEF[d.voie],net=K.net,nR=((-Math.round(rot/HP))%4+4)%4,cx=cel(h.x),cz=cel(h.z),fait=(C,y,o={})=>{const a=C[0];return{x:a.x*2+1,z:a.z*2+1,y,r:-o.n*HP,cells:C,bad:o.bad||!C.every(dansL),mag:o.mag}};
  // sur une voie existante, une pièce simple la transforme
  const ici=NET[net].get(cx+','+cz);if(ici&&g.length===1){const m=liens(ici),op=[],vu=new Set();for(let i=0;i<4;i++){const n=(nR+i)%4,C=casesGab(g,n,cx,cz);if((C[0].m&m)===m&&!vu.has(C[0].m)){vu.add(C[0].m);op.push([n,C])}}return op.length?fait(op[0][1],ici.y,{n:op[0][0],mag:ici}):fait(casesGab(g,nR,cx,cz),ici.y,{n:nR,bad:1})}
  if(aimant){let best=null,bd=3.8;for(const q of NET[net].values()){if(DEF[q.t].nk!==d.voie)continue;const o=ouvre(q);if(!o)continue;const p=atY(q.y),m=liens(q);if(Math.hypot(p.x-q.x,p.z-q.z)>6)continue;for(let k=0;k<4;k++)if(o>>k&1){const x=q.x+DX[k]*2,z=q.z+DZ[k]*2,c=Math.hypot(p.x-x,p.z-z)-(m>>((k+2)%4)&1?.7:0);if(c<bd&&libre(net,cel(x),cel(z))){bd=c;best={q,k,x:cel(x),z:cel(z)}}}}
    if(best){const op=[],vu=new Set(),opp=(best.k+2)%4;for(const[x,z,k]of bouts(g)){const n=(opp-k+4)%4,[u,v]=tourneC(x,z,n),C=casesGab(g,n,best.x-u,best.z-v),id=C.map(c=>c.x+'/'+c.z+'/'+c.m).sort().join();if(vu.has(id)||!C.every(c=>dansL(c)&&libre(net,c.x,c.z)))continue;vu.add(id);op.push([n,C])}
      if(op.length){const[n,C]=op[((Math.round(rot/HP)%op.length)+op.length)%op.length];return fait(C,best.q.y,{n,mag:best.q})}}}
  const C=casesGab(g,nR,cx,cz),x=cx*2+1,z=cz*2+1,w=waterAt(x,z);return fait(C,Math.max(hAt(x,z),w>0?w+.75:0)+.06,{n:nR,bad:!C.every(c=>libre(net,c.x,c.z))})}
function poserGab(d,p){const net=DEF[d.voie].net,L=[];degage(p.cells);p.cells.forEach((c,i)=>{const x=c.x*2+1,z=c.z*2+1;let q=NET[net].get(c.x+','+c.z);
    if(q){const a=st8(q);q.c|=c.m|c.m<<4|c.b<<8;autour(q);q.vq=4;active.add(q);cur.mov.push({it:q,a,b:st8(q)})}
    else{const h=hAt(x,z),y=p.y,tun=h-y>2.9;if(tun)for(const[u,v]of[[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]])if(!u&&!v||c.m>>(u>0?0:v>0?1:u<0?2:3)&1)Sculpt.carve({x:x+u,y:y+.95,z:z+v,net:1},1.55,y-.12);
      q=mkItem({t:d.voie,x,y,z,r:p.r,c:c.m|c.m<<4|c.b<<8});q.tun=tun;addItem(q,true);q.off=1.6;q.fall=true;q.delay=i*.03;writeM(q);cur.add.push(q)}L.push(q)});
  // on accroche tout ce qui se présente bien en face
  for(const q of L)for(let k=0;k<4;k++)if(voulu(q)>>k&1&&!lien(q,k)){const n=nbr(q,k);if(n&&DEF[n.t].nk===d.voie&&Math.abs(n.y-q.y)<.8&&ouvre(n)>>((k+2)%4)&1)relie(q,n)}
  for(const q of L){autour(q);for(let k=0;k<4;k++){const n=lien(q,k);if(n&&n.tun!==undefined&&q.tun!==undefined&&n.tun!==q.tun&&(!L.includes(n)||n.tun)){const e=mkItem({t:'portail',x:(q.x+n.x)/2,y:q.y,z:(q.z+n.z)/2,r:k&1?HP:0});addItem(e,true);cur.add.push(e)}}}
  talus(L);Hand.open=1;Snd.block(p.y)}
// train ou voiture : la voie sous le curseur l'attrape
function aimRoule(d,r){let best=null,bd=d.run==='rail'?4.5:1.9;for(const q of NET[d.run].values()){const p=atY(q.y+.3),c=Math.hypot(p.x-q.x,p.z-q.z);if(c<bd){bd=c;best=q}}if(!best)return null;const m=liens(best)||voulu(best)||(Math.abs(Math.cos(best.r))>.7?5:10),a=m&5&&(!(m&10)||Math.abs(Math.cos(r))>.7)?0:HP;return{x:best.x,y:best.y+.08,z:best.z,r:a+(Math.cos(r-a)<-.01?Math.PI:0),st:false,mag:best}}
