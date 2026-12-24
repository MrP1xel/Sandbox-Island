// Moteur d'affichage : n'envoyer à la carte graphique que ce qui se voit
// Chaque groupe garde ses matrices complètes (M, C, E) ; avant l'image, seules les instances
// proches du champ de vision sont recopiées dans les tampons dessinés.
const fruT=new THREE.Frustum(),mVP=new THREE.Matrix4(),PL=new Float32Array(16),camS=new Float32Array(16);let camN=1,camPrec=null,pxU=9;
const matP=(it,m)=>m.fromArray(POOL[it.t].M,it.slot*16);
// détails trop petits pour être vus : les pièces sont rangées de la plus grande à la plus petite,
// il suffit donc de dessiner moins loin dans la liste
const coupeLod=(g,t)=>{const L=g.userData.lod;if(!L||t<=0)return Infinity;let n=0;for(const[r,c]of L){if(r<t)break;n=c}return n||L[0][1]};
const entier=g=>{const c=g.clone();c.setDrawRange(0,Infinity);return c};
const OMBRE_MIN=.2;
function lodOmbre(m){let d;m.onBeforeShadow=(r,o,c,s,g)=>{d=g.drawRange.count;g.drawRange.count=Math.min(d,g.userData.no??=coupeLod(g,OMBRE_MIN))};m.onAfterShadow=(r,o,c,s,g)=>{g.drawRange.count=d}}
// version allégée de chaque modèle, fabriquée au fil de l'eau et utilisée quand on voit l'île de loin
let loinV=false,budV=0;
function allege(q,make){if(q.gb===undefined){if(budV<=0)return q.geo;const t=performance.now(),b=new Bld(true);make(b);const g=b.build();budV-=performance.now()-t;q.gb=g.index.count<q.geo.index.count*.85?g:null}
  if(!q.gb)return q.geo;for(const k of['iTint','iPente'])if(q.geo.attributes[k]&&q.gb.attributes[k]!==q.geo.attributes[k])q.gb.setAttribute(k,q.geo.attributes[k]);return q.gb}
function envoie(a,n){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
function rangePool(q,p,t){const m=q.mesh,n=p.list.length,g=q.geo;if(!n){m.visible=false;return}
  const G=loinV?allege(q,q===p?p.d.make:p.d.part.make):g;if(m.geometry!==G)m.geometry=G;const L=G.userData;if(L.lt!==t){L.lt=t;L.ln=coupeLod(G,t)}G.drawRange.count=L.ln;if(!q.sale&&q.cn===camN)return;q.cn=camN;
  if(!g.boundingSphere)g.computeBoundingSphere();const S=g.boundingSphere,M=q.M,V=q.V;let v=0,h=0;const c=S.center,rad=S.radius,vol=p.d.fly||p.d.hover||!p.d.cat;
  for(let i=0;i<n;i++){const o=i*16,a=M[o],b=M[o+1],e=M[o+2],k=M[o+4],f=M[o+5],l=M[o+6],s=M[o+8],t=M[o+9],u=M[o+10];const K=Math.max(a*a+b*b+e*e,k*k+f*f+l*l,s*s+t*t+u*u);if(K<1e-6)continue;
    const x=M[o+12]+a*c.x+k*c.y+s*c.z,y=M[o+13]+b*c.x+f*c.y+t*c.z,z=M[o+14]+e*c.x+l*c.y+u*c.z,rk=rad*Math.sqrt(K),R=-rk-1-Math.min(26,(vol?Math.max(2*rk,y+rk-hAt(clamp(x,1,WS-2),clamp(z,1,WS-2))):2*rk)*cotS);let ok=true;
    for(let j=0;j<16;j+=4)if(PL[j]*x+PL[j+1]*y+PL[j+2]*z+PL[j+3]<R){ok=false;break}
    if(ok){V[v++]=i;h=(h*31+i+1)|0}}
  m.visible=v>0;m.count=v;if(!v){q.h=null;return}
  if(!q.sale&&q.h===h&&q.v===v)return;const ordre=q.h!==h||q.v!==v;q.h=h;q.v=v;
  const I=m.instanceMatrix,D=I.array;if(v===n)D.set(M.subarray(0,n*16));else for(let i=0;i<v;i++){const s=V[i]*16,d=i*16;for(let j=0;j<16;j++)D[d+j]=M[s+j]}envoie(I,v);
  if(ordre||q.saleC){const T=g.attributes.iTint,A=T.array,C=q.C;for(let i=0;i<v;i++){const s=V[i]*3,d=i*3;A[d]=C[s];A[d+1]=C[s+1];A[d+2]=C[s+2]}envoie(T,v);
    if(q.E){const P=g.attributes.iPente,B=P.array,E=q.E;for(let i=0;i<v;i++){const s=V[i]*4,d=i*4;for(let j=0;j<4;j++)B[d+j]=E[s+j]}envoie(P,v)}q.saleC=false}
  q.sale=false}
let cotS=1;
function prepRendu(c){c.updateMatrixWorld();mVP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);const e=mVP.elements;let ch=c!==camPrec;for(let i=0;i<16;i++)if(Math.abs(camS[i]-e[i])>1e-6){ch=true;break}
  if(ch){camPrec=c;camS.set(e);camN++;fruT.setFromProjectionMatrix(mVP);for(let i=0;i<4;i++){const p=fruT.planes[i];PL.set([p.normal.x,p.normal.y,p.normal.z,p.constant],i*4)}
    // les ombres longues d'objets hors champ restent visibles
    cotS=Math.hypot(sun.position.x-sun.target.position.x,sun.position.z-sun.target.position.z)/Math.max(1,sun.position.y-sun.target.position.y);
    pxU=c.isOrthographicCamera?H0*renderer.getPixelRatio()/((c.top-c.bottom)/c.zoom):99}
  const t=pxU>=22?0:.62/pxU; // rayon sous lequel une pièce fait moins d'un pixel et quart
  loinV=pxU<(loinV?30:27);budV=4;
  for(const k in POOL){const p=POOL[k];rangePool(p,p,t);if(p.part)rangePool(p.part,p,t)}
  packDecor(ch)}
// herbes et fleurs : par carrés de 8 cases, ceux qui se voient seulement
const DB=8,DN=Math.ceil(WS/DB),dVu=new Uint8Array(DN*DN);
function packDecor(ch){if(!ch&&!decDirty)return;let dif=decDirty;
  for(let z=0;z<DN;z++)for(let x=0;x<DN;x++){const X=(x+.5)*DB,Z=(z+.5)*DB,Y=clamp(hAt(Math.min(X,WS-2),Math.min(Z,WS-2)),0,60);let ok=1;for(let j=0;j<16;j+=4)if(PL[j]*X+PL[j+1]*Y+PL[j+2]*Z+PL[j+3]<-6.4){ok=0;break}const i=x+DN*z;if(dVu[i]!==ok){dVu[i]=ok;dif=true}}
  if(!dif)return;decDirty=false;
  for(const d of DEC){const M=d.mesh.instanceMatrix,t=d.mesh.geometry.attributes.iTint,A=M.array,B=t.array;let n=0;
    for(let bz=0;bz<DN;bz++)for(let bx=0;bx<DN;bx++){if(!dVu[bx+DN*bz])continue;for(let z=bz*DB,z1=Math.min(WS,z+DB);z<z1;z++)for(let a=bx*DB+WS*z,a1=Math.min(WS,bx*DB+DB)+WS*z;a<a1;a++)if(d.on[a]){const s=a*16,o=n*16;for(let j=0;j<16;j++)A[o+j]=d.all[s+j];B[n*3]=d.tint[a*3];B[n*3+1]=d.tint[a*3+1];B[n*3+2]=d.tint[a*3+2];n++}}
    d.mesh.count=n;d.mesh.visible=n>0;if(n){envoie(M,n);envoie(t,n)}}}
// voisinage : retrouver vite les objets fixes autour d'un point
const GR=10,gril=new Map();let grilOk=false;
function autourDe(x,z,out){if(!grilOk){gril.clear();grilOk=true;for(const o of items){const e=DEF[o.t];if(e.walk||e.swim||e.run||e.fly||e.net)continue;const k=Math.floor(o.x/GR)*512+Math.floor(o.z/GR);const l=gril.get(k);l?l.push(o):gril.set(k,[o])}}
  out.length=0;const a=Math.floor(x/GR),b=Math.floor(z/GR);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const l=gril.get(i*512+j);if(l)for(const o of l)out.push(o)}return out}
const vT1=[],vT2=[];
