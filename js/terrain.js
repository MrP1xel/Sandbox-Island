// Terrain volumétrique : champ de densité (D > 0 = plein) + maillage « surface nets », donc vraies grottes.
// Le monde mesure WS unités ; la grille a G points par unité, pour des tracés fins.
const G=2, WS=112, N=WS*G, NY=44, SEA=9.5, LIM=2, CS=32, NC=N/CS, MID=WS/2;
const D=new Float32Array(N*NY*N), H=new Float32Array(N*N), RW=new Float32Array(N*N).fill(-1), PAINT=new Uint8Array(N*N*4);
const di=(x,y,z)=>x+N*(y+NY*z), clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const hash=(x,z,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)+Math.imul(s|0,974634777)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vnoise=(x,z,s=0)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(hash(i,j,s),hash(i+1,j,s),u),lerp(hash(i,j+1,s),hash(i+1,j+1,s),u),v)};
const fbm=(x,z,s=0)=>vnoise(x,z,s)*.55+vnoise(x*2.1,z*2.1,s+1)*.3+vnoise(x*4.3,z*4.3,s+2)*.15;

function samp(x,y,z){ x*=G;z*=G;
  if(!(x>=0&&z>=0&&x<N-1&&z<N-1))return clamp(2-y,-LIM,LIM);
  if(y<0)return LIM; if(y>=NY-1)return -LIM;
  const i=x|0,j=y|0,k=z|0,u=x-i,v=y-j,w=z-k,a=i+N*(j+NY*k),A=N,B=N*NY;
  const p=D[a]+(D[a+1]-D[a])*u,q=D[a+A]+(D[a+A+1]-D[a+A])*u,r=D[a+B]+(D[a+B+1]-D[a+B])*u,s=D[a+A+B]+(D[a+A+B+1]-D[a+A+B])*u;
  const e=p+(q-p)*v,f=r+(s-r)*v;return e+(f-e)*w;
}
function normalAt(x,y,z,o=[0,1,0]){const e=.55;
  const a=samp(x-e,y,z)-samp(x+e,y,z),b=samp(x,y-e,z)-samp(x,y+e,z),c=samp(x,y,z-e)-samp(x,y,z+e),l=Math.hypot(a,b,c)||1;
  o[0]=a/l;o[1]=b/l;o[2]=c/l;return o}
function gAt(A,x,z){x*=G;z*=G;if(!(x>=0&&z>=0&&x<N-1&&z<N-1))return 2;const i=x|0,k=z|0,u=x-i,w=z-k,a=i+N*k,p=A[a]+(A[a+1]-A[a])*u,q=A[a+N]+(A[a+N+1]-A[a+N])*u;return p+(q-p)*w}
const hAt=(x,z)=>gAt(H,x,z);
function topScan(x,z){for(let y=NY-2;y>=0;y--){const a=D[di(x,y,z)];if(a>0){const b=D[di(x,y+1,z)];return y+a/(a-b)}}return 0}
// sol le plus proche sous (ou au-dessus de) un point, fonctionne aussi dans les grottes
function groundAt(x,y,z){let q=y+1.2;
  if(samp(x,q,z)>0){while(samp(x,q,z)>0&&q<NY)q+=.4}else while(samp(x,q,z)<=0&&q>0)q-=.4;
  let lo=q-.4,hi=q+.4;for(let i=0;i<9;i++){const m=(lo+hi)/2;samp(x,m,z)>0?lo=m:hi=m}return(lo+hi)/2}
// niveau d'eau visible au-dessus du sol, ou -1
function waterAt(x,z){const h=hAt(x,z),r=rwAt(x,z);if(r>h&&r>SEA)return r;return h<SEA?SEA:-1}
function rwAt(x,z){const i=Math.round(x*G),k=Math.round(z*G);return i>=0&&k>=0&&i<N&&k<N?RW[i+N*k]:-1}

const dirty=new Set(); let texDirty=true, paintDirty=true, riverDirty=true, texR=[0,N-1];
let stroke=null; // sauvegarde des morceaux touchés, pour annuler
const Q16=16000;
function grab(cx,cz){const c={d:new Int16Array(CS*CS*NY),h:new Float32Array(CS*CS),w:new Float32Array(CS*CS),p:new Uint8Array(CS*CS*4)};copyChunk(cx,cz,c,false);return c}
function copyChunk(cx,cz,c,write){let n=0,m=0;
  for(let z=0;z<CS;z++){for(let y=0;y<NY;y++){const a=di(cx*CS,y,cz*CS+z);if(write)for(let i=0;i<CS;i++)D[a+i]=c.d[n+i]/Q16;else for(let i=0;i<CS;i++)c.d[n+i]=D[a+i]*Q16;n+=CS}
    const a=cx*CS+N*(cz*CS+z);
    if(write){H.set(c.h.subarray(m,m+CS),a);RW.set(c.w.subarray(m,m+CS),a);PAINT.set(c.p.subarray(m*4,(m+CS)*4),a*4)}
    else{c.h.set(H.subarray(a,a+CS),m);c.w.set(RW.subarray(a,a+CS),m);c.p.set(PAINT.subarray(a*4,(a+CS)*4),m*4)}m+=CS}}
// rectangle en unités du monde -> indices de grille
function touch(x0,z0,x1,z1){
  x0=clamp(Math.floor(x0*G),0,N-1);z0=clamp(Math.floor(z0*G),0,N-1);x1=clamp(Math.ceil(x1*G),0,N-1);z1=clamp(Math.ceil(z1*G),0,N-1);
  if(stroke)for(let c=x0>>5;c<=x1>>5;c++)for(let d=z0>>5;d<=z1>>5;d++){const k=c+NC*d;if(!stroke.has(k))stroke.set(k,grab(c,d))}
  for(let c=Math.max(0,x0-2)>>5;c<=Math.min(N-1,x1+2)>>5;c++)for(let d=Math.max(0,z0-2)>>5;d<=Math.min(N-1,z1+2)>>5;d++)dirty.add(c+NC*d);
  texDirty=true;texR[0]=Math.min(texR[0],z0);texR[1]=Math.max(texR[1],z1);return[x0,z0,x1,z1]}
const capAt=(x,z)=>{const e=Math.min(x,z,N-1-x,N-1-z)/G;return e>=14?NY-5:2+(e/14)**2*(NY-7)};
function setH(x,z,h){const a=x+N*z,o=H[a];h=clamp(h,1.5,Math.max(1.5,capAt(x,z)));if(h===o)return;
  if(h>o){for(let y=Math.max(0,Math.floor(o)-1);y<Math.min(NY,h+3);y++){const i=di(x,y,z),t=clamp(h-y,-LIM,LIM);if(t>D[i])D[i]=t}H[a]=h}
  else{for(let y=Math.max(0,Math.floor(h)-2);y<Math.min(NY,o+4);y++){const i=di(x,y,z),t=clamp(h-y,-LIM,LIM);if(t<D[i])D[i]=t}
    const f=Math.floor(h);H[a]=D[di(x,f,z)]>0?h:topScan(x,z)}}
// bord du pinceau : 0 = très doux, 1 = net
let edge=.3;
function eachIn(px,pz,r,fn,hd=edge){const[x0,z0,x1,z1]=touch(px-r,pz-r,px+r,pz+r),w=1-hd*.9;
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x/G-px,z/G-pz);if(d<r){const t=Math.min(1,(1-d/r)/w);fn(x,z,t*t*(3-2*t),x+N*z,d,x/G,z/G)}}}
const paintAt=(a,ch,v)=>{const i=a*4+ch;PAINT[i]=clamp(v,0,255)};
const dryIf=a=>{if(RW[a]>0&&H[a]>RW[a]+.6){RW[a]=-1;riverDirty=true}};
function heights(p,r){const l=[];eachIn(p.x,p.z,r,(x,z,f,a)=>l.push([x,z,H[a],f]));return l}

const Sculpt={
  raise(p,r,k){eachIn(p.x,p.z,r,(x,z,f,a)=>{setH(x,z,H[a]+f*k*8);dryIf(a)})},
  lower(p,r,k){eachIn(p.x,p.z,r,(x,z,f,a)=>setH(x,z,H[a]-f*k*8));spill(p,r)},
  // étirer : la zone saisie suit la souris vers le haut ou le bas
  pull(p,r,k,s){touch(p.x-r,p.z-r,p.x+r,p.z+r);for(const[x,z,h,f]of s.hs){setH(x,z,h+f*s.dy);dryIf(x+N*z)}if(s.dy<0)spill(p,r)},
  plateau(p,r,k,s){eachIn(p.x,p.z,r,(x,z,f,a)=>{if(H[a]<s.top)setH(x,z,Math.min(s.top,Math.max(H[a],lerp(H[a],s.top,Math.min(1,f*k*9)))));dryIf(a)},Math.max(edge,.55))},
  mountain(p,r,k){eachIn(p.x,p.z,r,(x,z,f,a,d,X,Z)=>{const n=1-Math.abs(vnoise(X*.17,Z*.17,7)*2-1),m=vnoise(X*.45,Z*.45,9),e=vnoise(X*1.1,Z*1.1,4);
    setH(x,z,H[a]+f**1.4*k*14*(.25+n*n*1.05+m*.25+e*.12));dryIf(a)},0)},
  smooth(p,r,k){const t=[],s=Math.max(1,Math.round(r*G/7));eachIn(p.x,p.z,r,(x,z,f)=>{let h=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)h+=H[clamp(x+i*s,0,N-1)+N*clamp(z+j*s,0,N-1)];t.push([x,z,h/25,f])});
    for(const[x,z,h,f]of t)setH(x,z,lerp(H[x+N*z],h,Math.min(1,f*k*12)))},
  flatten(p,r,k,s){eachIn(p.x,p.z,r,(x,z,f,a)=>setH(x,z,lerp(H[a],s.y0,Math.min(1,f*k*11))));spill(p,r)},
  beach(p,r,k){paintDirty=true;eachIn(p.x,p.z,r,(x,z,f,a,d,X,Z)=>{const h=H[a],n=vnoise(X*.3,Z*.3,3);
      const t=h<SEA+.5?SEA-1.1+2*Math.sqrt(f)+n*.3:SEA+.6+n*.7;setH(x,z,lerp(h,t,Math.min(1,f*k*8)));
      paintAt(a,0,PAINT[a*4]+f*k*1400);paintAt(a,1,PAINT[a*4+1]*(1-f*k*4));paintAt(a,2,PAINT[a*4+2]*(1-f*k*4));paintAt(a,3,lerp(PAINT[a*4+3],128,Math.min(1,f*k*6)))});spill(p,r)},
  paint(p,r,k,s){paintDirty=true;eachIn(p.x,p.z,r,(x,z,f,a)=>{const g=Math.min(1,f*k*22),m=s.mat;
      for(let c=0;c<3;c++)paintAt(a,c,lerp(PAINT[a*4+c],m===c?255:0,g));paintAt(a,3,lerp(PAINT[a*4+3],m===3?255:m===4?0:128,g))},Math.max(edge,.6))},
  snow(p,r,k){paintDirty=true;eachIn(p.x,p.z,r,(x,z,f,a)=>{const g=Math.min(1,f*k*20);paintAt(a,0,lerp(PAINT[a*4],0,g));paintAt(a,1,lerp(PAINT[a*4+1],0,g));paintAt(a,2,lerp(PAINT[a*4+2],255,g));paintAt(a,3,lerp(PAINT[a*4+3],128,g))},Math.max(edge,.5))},
  // r = demi-largeur du lit, s.dep = profondeur
  river(p,r,k,s){
    if(!s.best){s.best=new Float32Array(N*N).fill(1e9);s.h0=H.slice();s.w0=RW.slice()}
    const st=Math.max(.5,r*.5);let sum=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=clamp(p.x+i*st,1,WS-2),Z=clamp(p.z+j*st,1,WS-2),a=Math.round(X*G)+N*Math.round(Z*G);sum+=s.w0[a]>s.h0[a]?s.w0[a]+.3:s.h0[a]}
    let L=Math.max(sum/25-.3,SEA-.2);
    // une rivière commencée en haut ne remonte jamais
    if(s.L0===undefined)s.L0=s.L=L;else{if(!s.dir&&Math.abs(L-s.L0)>.35)s.dir=L<s.L0?-1:1;if(s.dir===-1)L=Math.min(L,s.L);s.L=L}
    const dep=(s.dep||1)*(.7+Math.min(r,4)*.32),bk=1.5+r*.35,R=r+bk;
    eachIn(p.x,p.z,R,(x,z,f,a,d)=>{if(d<s.best[a]){s.best[a]=d;if(d<r+.9)RW[a]=L}
      const lv=RW[a];if(lv<0){return}
      if(d<r){const b=lv-dep*(1-(d/r)**2)-.05;if(H[a]>b)setH(x,z,b)}
      else if(s.best[a]<r)return;
      else if(H[a]>lv+(d-r)*1.7+.3)setH(x,z,lerp(H[a],lv+(d-r)*1.7+.3,Math.min(1,k*14)))});
    eachIn(p.x,p.z,R,(x,z,f,a)=>{if(RW[a]<0)return;let t=0,m=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const w=RW[clamp(x+i,0,N-1)+N*clamp(z+j,0,N-1)];if(w>0){t+=w;m++}}RW[a]=t/m});
    // les berges restent toujours au-dessus de l'eau
    eachIn(p.x,p.z,r+1.6,(x,z,f,a)=>{if(RW[a]>SEA&&s.best[a]>=r*.97&&H[a]<RW[a]+.16)setH(x,z,RW[a]+.16)});
    riverDirty=true},
  dry(p,r,k){eachIn(p.x,p.z,r,(x,z,f,a)=>{if(RW[a]>0){if(H[a]<RW[a])setH(x,z,RW[a]+.1);RW[a]=-1;riverDirty=true}else if(H[a]<SEA+.6)setH(x,z,lerp(H[a],SEA+.7,Math.min(1,f*k*8)))})},
  carve(c,r,floor){const[x0,z0,x1,z1]=touch(c.x-r-1.2,c.z-r-1.2,c.x+r+1.2,c.z+r+1.2);
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){let ch=false;const X=x/G,Z=z/G;
      for(let y=Math.max(2,Math.floor(c.y-r-2));y<=Math.min(NY-2,c.y+r+2);y++){
        const w=c.net?0:(vnoise(X*.7+y*.5,Z*.7-y*.4,5)-.5)*.7,s=clamp(Math.max(Math.hypot(X-c.x,y-c.y,Z-c.z)-r+w,floor-y),-LIM,LIM),i=di(x,y,z);if(s<D[i]){D[i]=s;ch=true}}
      if(ch){const a=x+N*z;H[a]=topScan(x,z);if(RW[a]>0&&H[a]<RW[a]-3){RW[a]=-1;riverDirty=true}}}}
};
// terrasse nette sous une route, un rail ou un bâtiment (rectangle tourné)
function levelRect(px,pz,hw,hd,ang,y,soft=1.4,up=4,dn=4){const R=Math.hypot(hw,hd)+soft,c=Math.cos(ang),s=Math.sin(ang);
  eachIn(px,pz,R,(x,z,f,a,d,X,Z)=>{const dx=X-px,dz=Z-pz,lx=Math.abs(dx*c-dz*s)-hw,lz=Math.abs(dx*s+dz*c)-hd,o=Math.max(0,lx,lz);if(o>soft)return;const t=y-.06;
    if(o<.02){if(H[a]-t<up&&t-H[a]<dn)setH(x,z,t);if(RW[a]>t){RW[a]=-1;riverDirty=true}}else{const g=1-o/soft,h=H[a];if(h-t<up&&t-h<dn)setH(x,z,lerp(h,t,g*g*(3-2*g)*.9))}})}
// l'eau d'une rivière dont on abaisse la berge s'écoule
function spill(p,r){eachIn(p.x,p.z,r+1,(x,z,f,a)=>{if(RW[a]<0||H[a]>RW[a]-.25)return;
  for(const b of[a-1,a+1,a-N,a+N])if(RW[b]!==undefined&&RW[b]<0&&H[b]<RW[a]-.2){RW[a]=Math.max(SEA-.2,Math.min(RW[a],H[a]+.2));riverDirty=true;break}})}

function fromHeights(fn){for(let z=0;z<N;z++)for(let x=0;x<N;x++){const h=clamp(fn(x/G,z/G),1.5,Math.max(1.5,capAt(x,z)));H[x+N*z]=h;for(let y=0;y<NY;y++)D[di(x,y,z)]=clamp(h-y,-LIM,LIM)}
  RW.fill(-1);for(let i=0;i<PAINT.length;i++)PAINT[i]=i%4===3?128:0;allDirty()}
function allDirty(){for(let i=0;i<NC*NC;i++)dirty.add(i);texDirty=paintDirty=riverDirty=true;texR=[0,N-1]}

// --- maillage : on ne visite, colonne par colonne, que les cellules proches de la surface
const cS=CS+1,cellV=new Int32Array(cS*cS*NY),MAXV=60000,bP=new Float32Array(MAXV*3),bN=new Float32Array(MAXV*3),bA=new Float32Array(MAXV),bI=new Uint32Array(MAXV*6);
const cLo=new Int16Array((CS+2)*(CS+2)),cHi=new Int16Array((CS+2)*(CS+2)),gg=new Float32Array(8);
const FOND=SEA-5.5;
const EA=[0,2,4,6,0,1,4,5,0,1,2,3],EB=[1,3,5,7,2,3,6,7,4,5,6,7];
function meshChunk(cx,cz){
  const x0=cx*CS,z0=cz*CS,B=N*NY,W=CS+2,nn=[0,0,0];cellV.fill(-1);let nv=0,ni=0,yT=0;
  for(let z=0;z<W;z++)for(let x=0;x<W;x++){const X=clamp(x0-1+x,0,N-1),Z=clamp(z0-1+z,0,N-1),b=X+B*Z;let lo=1;while(lo<NY-1&&D[b+N*lo]>0)lo++;cLo[x+W*z]=lo;const hi=Math.min(NY-2,Math.ceil(H[X+N*Z])+1);cHi[x+W*z]=hi;if(hi>yT)yT=hi}
  for(let z=Math.max(0,z0-1);z<Math.min(N-1,z0+CS);z++)for(let x=Math.max(0,x0-1);x<Math.min(N-1,x0+CS);x++){
    const c=x-x0+1+W*(z-z0+1),y0=Math.max(0,Math.min(cLo[c],cLo[c+1],cLo[c+W],cLo[c+W+1])-1),y1=Math.min(NY-2,Math.max(cHi[c],cHi[c+1],cHi[c+W],cHi[c+W+1]));
    for(let y=y0;y<=y1;y++){const a=di(x,y,z);
      gg[0]=D[a];gg[1]=D[a+1];gg[2]=D[a+N];gg[3]=D[a+N+1];gg[4]=D[a+B];gg[5]=D[a+B+1];gg[6]=D[a+B+N];gg[7]=D[a+B+N+1];
      let m=0;for(let i=0;i<8;i++)if(gg[i]>0)m|=1<<i;if(m===0||m===255||nv>=MAXV)continue;
      let sx=0,sy=0,sz=0,n=0;
      for(let e=0;e<12;e++){const i=EA[e],j=EB[e];if(!((m>>i^m>>j)&1))continue;const t=gg[i]/(gg[i]-gg[j]);
        sx+=(i&1)+((j&1)-(i&1))*t;sy+=(i>>1&1)+((j>>1&1)-(i>>1&1))*t;sz+=(i>>2)+((j>>2)-(i>>2))*t;n++}
      const X=(x+sx/n)/G,Y=y+sy/n,Z=(z+sz/n)/G;normalAt(X,Y,Z,nn);const p=nn[0],q=nn[1],r=nn[2];
      let o=clamp((samp(X+p*1.2,Y+q*1.2,Z+r*1.2)+1.2)/2.6)*.26+clamp((samp(X+p*2.6,Y+q*2.6,Z+r*2.6)+2)/2.6)*.3;
      if(y<cHi[c]-2){if(samp(X+p,Y+q+2.5,Z+r)>0)o+=.16;if(samp(X+p,Y+q+6,Z+r)>0)o+=.24}
      cellV[(x-x0+1)+cS*(y+NY*(z-z0+1))]=nv;const v=nv*3;bP[v]=X;bP[v+1]=Y;bP[v+2]=Z;bN[v]=p;bN[v+1]=q;bN[v+2]=r;bA[nv++]=1-Math.min(.72,o)}}
  const cv=(x,y,z)=>cellV[(x-x0+1)+cS*(y+NY*(z-z0+1))];
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;
    // le fond sous l'eau opaque ne se voit jamais
    if(bP[a*3+1]<FOND&&bP[b*3+1]<FOND&&bP[c*3+1]<FOND&&bP[d*3+1]<FOND)return;if(f){bI[ni]=a;bI[ni+1]=b;bI[ni+2]=c;bI[ni+3]=a;bI[ni+4]=c;bI[ni+5]=d}else{bI[ni]=a;bI[ni+1]=c;bI[ni+2]=b;bI[ni+3]=a;bI[ni+4]=d;bI[ni+5]=c}ni+=6};
  for(let z=z0;z<z0+CS;z++)for(let x=x0;x<x0+CS;x++){if(x>=N-1||z>=N-1)continue;const c=x-x0+1+W*(z-z0+1),y0=Math.max(1,Math.min(cLo[c],cLo[c+1],cLo[c+W])-1),y1=Math.min(NY-2,Math.max(cHi[c],cHi[c+1],cHi[c+W]));
    for(let y=y0;y<=y1;y++){const a=di(x,y,z),s=D[a]>0;
      if(z>0&&s!==D[a+1]>0)quad(cv(x,y-1,z-1),cv(x,y,z-1),cv(x,y,z),cv(x,y-1,z),s);
      if(x>0&&z>0&&s!==D[a+N]>0)quad(cv(x-1,y,z-1),cv(x-1,y,z),cv(x,y,z),cv(x,y,z-1),s);
      if(x>0&&s!==D[a+B]>0)quad(cv(x-1,y-1,z),cv(x,y-1,z),cv(x,y,z),cv(x-1,y,z),s)}}
  return{p:bP.slice(0,nv*3),n:bN.slice(0,nv*3),a:bA.slice(0,nv),i:bI.slice(0,ni),top:yT}}
