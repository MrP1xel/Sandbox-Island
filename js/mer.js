// Mer animée, rivières qui coulent, et niveau d'eau partagé avec les objets flottants
const v4=()=>new THREE.Vector4();
Object.assign(U,{uW:{value:null},uS:{value:null},uTs:{value:v4()},uTd:{value:v4()},uRi:{value:v4()},uV:{value:new THREE.Vector3(0,1,0)},uSl:{value:new THREE.Vector3(0,1,0)},uSc:{value:new THREE.Color()},uCi:{value:new THREE.Color()}});
U.uTd.value.set(1,0,MID,MID);
// ondulations répétables : pente en x, pente en z, hauteur
{const S=256,h=new Float32Array(S*S),d=new Uint16Array(S*S*4);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let w=0;w<46;w++){const a=R()*6.283,m=2+Math.pow(R(),1.6)*24,kx=Math.round(Math.cos(a)*m),kz=Math.round(Math.sin(a)*m),l=Math.hypot(kx,kz)||1,A=1/Math.pow(l,.95),p=R()*6.283;
    const cx=new Float32Array(S),sx=new Float32Array(S);for(let x=0;x<S;x++){const q=x/S*6.28318*kx+p;cx[x]=Math.cos(q);sx[x]=Math.sin(q)}
    for(let z=0;z<S;z++){const q=z/S*6.28318*kz,c=Math.cos(q),n=Math.sin(q);for(let x=0;x<S;x++)h[x+z*S]+=A*(sx[x]*c+cx[x]*n)}}
  let mx=0;for(const v of h)mx=Math.max(mx,Math.abs(v));for(let i=0;i<h.length;i++)h[i]/=mx;const H4=THREE.DataUtils.toHalfFloat;
  for(let z=0;z<S;z++)for(let x=0;x<S;x++){const i=(x+z*S)*4,g=(a,b)=>h[(a+S)%S+((b+S)%S)*S];d[i]=H4((g(x+1,z)-g(x-1,z))*6);d[i+1]=H4((g(x,z+1)-g(x,z-1))*6);d[i+2]=H4(h[x+z*S]);d[i+3]=H4(1)}
  const t=U.uW.value=new THREE.DataTexture(d,S,S,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true}
// distance au rivage : positive dans l'eau, négative sur terre
const COTE=new Float32Array(N*N),cTex=new THREE.DataTexture(new Uint16Array(N*N),N,N,THREE.RedFormat,THREE.HalfFloatType);cTex.magFilter=cTex.minFilter=THREE.LinearFilter;U.uS.value=cTex;
const dA=new Float32Array(N*N),dB=new Float32Array(N*N);
function rivage(){for(let i=0;i<N*N;i++){const e=H[i]<SEA;dA[i]=e?99:0;dB[i]=e?0:99}
  for(const d of[dA,dB]){const a=1/G,b=1.414/G;
    for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const i=x+N*z;d[i]=Math.min(d[i],d[i-1]+a,d[i-N]+a,d[i-N-1]+b,d[i-N+1]+b)}
    for(let z=N-2;z>0;z--)for(let x=N-2;x>0;x--){const i=x+N*z;d[i]=Math.min(d[i],d[i+1]+a,d[i+N]+a,d[i+N+1]+b,d[i+N-1]+b)}}
  const o=cTex.image.data;for(let z=0;z<N;z++)for(let x=0;x<N;x++){const i=x+N*z;if(!x||!z||x===N-1||z===N-1)COTE[i]=12;else{let s=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const q=i+k+j*N;s+=Math.min(dA[q],20)-Math.min(dB[q],20)}COTE[i]=s/9}o[i]=THREE.DataUtils.toHalfFloat(COTE[i])}cTex.needsUpdate=true}

// la même houle côté calcul et côté image, pour que les bateaux montent avec la vague
const HOULE=[[.21,.13,.9,.12],[-.12,.27,1.15,.085],[.43,-.31,1.7,.045],[.1,.62,2.1,.03]];
const f4=v=>{const s=v.toFixed(4);return v<0?`(${s})`:s};
const MER=`
uniform sampler2D uS,uW;uniform vec4 uTs,uTd,uRi;
float sFar(vec2 q){vec2 o=max(abs(q-${MID}.)-${MID}.,0.);return length(o);}
float dCote(vec2 q){return texture2D(uS,clamp((q*${G}.+.5)/${N}.,.003,.997)).r+sFar(q);}
float houle(vec2 q){return ${HOULE.map(w=>`${f4(w[3])}*sin(dot(q,vec2(${f4(w[0])},${f4(w[1])}))+uT*${f4(w[2])})`).join('+')};}
vec2 pente(vec2 q){return ${HOULE.map(w=>`vec2(${f4(w[0])},${f4(w[1])})*${f4(w[3])}*cos(dot(q,vec2(${f4(w[0])},${f4(w[1])}))+uT*${f4(w[2])})`).join('+')};}
float phi(vec2 q,float s){return fract((max(s,0.)+texture2D(uW,q/47.).z*1.7+uT*1.05)/6.5);}
float serie(vec2 q){return smoothstep(-.45,.35,texture2D(uW,q/71.+vec2(uT*.004,0.)).z);}
float tsB(vec2 q){return uTs.x-dot(q-uTd.zw,uTd.xy)+texture2D(uW,q/40.).z*1.6;}
float tsu(vec2 q){float b=tsB(q),v=abs(dot(q-uTd.zw,vec2(-uTd.y,uTd.x)));return uTs.y*smoothstep(94.,64.,v)*smoothstep(-.6,3.2,b)*(exp(-max(b,0.)/38.)+.3*exp(-(b-3.)*(b-3.)/6.));}
float onde(vec2 q){float d=length(q-uRi.xy)-uRi.z;return uRi.w*(exp(-d*d/5.)-.5*exp(-(d+4.)*(d+4.)/9.));}`;
const CI=[],CX0=[];{let v=-40;while(v<=152){CI.push(v);v+=.9}const a=[],b=[];for(const k of[4,12,30,70,160,340,620]){a.unshift(-40-k);b.push(CI[CI.length-1]+k)}CX0.push(...a,...CI,...b)}
const seaGeo=new THREE.BufferGeometry();{const n=CX0.length,p=new Float32Array(n*n*3),m=new Float32Array(n*n*3),ix=new Uint32Array((n-1)*(n-1)*6);let k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=(i+n*j)*3;p[a]=CX0[i];p[a+2]=CX0[j];m[a+1]=1;if(i<n-1&&j<n-1){const q=i+n*j;ix.set([q,q+n,q+1,q+1,q+n,q+n+1],k);k+=6}}
  seaGeo.setAttribute('position',new THREE.BufferAttribute(p,3));seaGeo.setAttribute('normal',new THREE.BufferAttribute(m,3));seaGeo.setIndex(new THREE.BufferAttribute(ix,1))}
// reflet du ciel et du soleil, ajouté après l'éclairage
const REFLET=s=>s.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(nW,0.)).xyz);').replace('#include <opaque_fragment>',`
  vec3 hv=normalize(uSl+uV);hv=normalize(vec3(hv.x*.42,hv.y,hv.z*.42));float sp0=max(dot(nW,hv),0.);float ecl=(pow(sp0,420.)*1.5+pow(sp0,70.)*.13)*(1.-mousse);
  float fr=pow(1.-max(dot(nW,uV),0.),3.);outgoingLight=mix(outgoingLight,uCi,clamp(fr*1.15,0.,.55)*(1.-mousse));outgoingLight+=uSc*ecl*(.35+.65*getShadowMaskW);
  #include <opaque_fragment>`);
const TETE=`uniform sampler2D uH;uniform float uT,uCut,uNight;uniform vec3 uV,uSl,uSc,uCi,uEa;uniform float uEk;${NOISE}${MER}\n#define getShadowMaskW 1.\n`;
const seaMat=patch(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vP;varying vec3 vM;uniform float uT;${MER}`).replace('#include <begin_vertex>',`
  vec2 q=position.xz;float s=dCote(q),far=sFar(q),near=smoothstep(70.,20.,far);float ph=phi(q,s),se=serie(q);
  float env=smoothstep(11.,4.5,s)*smoothstep(.1,1.7,s)*se;float bo=env*(exp(-ph*ph*34.)+exp(-(1.-ph)*(1.-ph)*110.))*step(.0,s);
  float sw=smoothstep(.0,.16,ph)*(1.-smoothstep(.16,1.,ph));
  float h=houle(q)*smoothstep(1.,12.,s)*near+bo*.42+(sw*.26*se-.07)*smoothstep(3.,.4,s)*near;
  h+=uTs.z+tsu(q)+onde(q);vM=vec3(s,ph,bo);
  vec3 transformed=vec3(position.x,${SEA.toFixed(1)}+h,position.z);vP=transformed;`);
  s.fragmentShader=REFLET(s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vP;varying vec3 vM;${TETE}`).replace('#include <color_fragment>',`
  vec2 q=vP.xz,uv=(q*${G}.+.5)/${N}.;float ex=max(abs(uv.x-.5),abs(uv.y-.5));float g=texture2D(uH,clamp(uv,.004,.996)).r;float dp=mix(8.,vP.y-g,1.-smoothstep(.46,.5,ex));float land=step(dp,-.9);
  float s=dCote(q),ph=phi(q,s),se=serie(q),t=uT;
  vec3 a=texture2D(uW,q/17.+vec2(t*.011,t*.007)).xyz,b=texture2D(uW,vec2(q.y,-q.x)/9.3+vec2(-t*.017,t*.012)).xyz,c=texture2D(uW,q/43.-vec2(t*.004,-t*.006)).xyz;
  vec2 gr=a.xy*.42+vec2(-b.y,b.x)*.3+c.xy*.4;float calme=smoothstep(0.,5.,s)*.7+.3;
  vec2 pe=pente(q)*3.2*smoothstep(1.,12.,s)+gr*.4*calme;vec3 nW=normalize(vec3(-pe.x,1.,-pe.y));
  float big=fb(q*.045+t*.006);float prof=dp+(big-.5)*2.6*smoothstep(1.5,5.,dp);
  vec3 col=mix(${V('#a5e6d6')},${V('#5ccbd0')},smoothstep(.0,2.2,prof));col=mix(col,${V('#35a5bf')},smoothstep(1.8,5.,prof));col=mix(col,${V('#2a87ab')},smoothstep(4.6,8.,prof));col=mix(col,${V('#2a83a6')},smoothstep(60.,150.,length(q-${MID}.)));
  col=mix(col,uEa*dot(col,vec3(.6,.9,.7)),uEk);  float cre=houle(q)*3.2+a.z*.35+b.z*.25;col*=1.+.1*cre*calme;col=mix(col,${V('#7fdcd6')},clamp(vM.z,0.,1.)*.5);
  // dentelle d'écume
  vec2 dq=q+gr*.55;float n1=texture2D(uW,dq/6.1+vec2(t*.013,-t*.01)).z,n2=texture2D(uW,dq/3.3-vec2(t*.012,t*.016)).z;float den=1.-min(abs(n1),abs(n2)*1.1)*3.2;float gros=vn(dq*2.6);den=clamp(den*.72+gros*.3,0.,1.);
  float env=smoothstep(11.,4.5,s)*smoothstep(-.2,.8,s)*se;
  float av=env*(smoothstep(.93,1.,ph)+exp(-ph*4.6));
  float bord=1.-smoothstep(.0,.24+.16*gros,dp);float res=smoothstep(2.6,.2,s)*exp(-ph*2.1)*.8*se;
  float mout=smoothstep(.62,1.05,cre)*smoothstep(.1,.5,big)*smoothstep(9.,16.,s)*.62;
  float tb=tsB(q),ta=clamp(uTs.y*.5,0.,1.)*step(-.8,tb);float te=ta*max(1.-smoothstep(1.5,5.,tb),.72*exp(-max(tb-4.,0.)/13.));
  col=mix(col,${V('#5fa8a4')},ta*.55*exp(-max(tb,0.)/50.));
  float dr=length(q-uRi.xy)-uRi.z;float ro=clamp(uRi.w,0.,1.)*exp(-dr*dr/7.);
  float fo=max(max(max(av,res),mout),max(te,ro));float mousse=smoothstep(1.02-fo,1.2-fo*.85,den+fo*.12)*step(.02,fo);mousse=max(mousse,max(bord*.85*(1.-land)*step(-.4,dp),smoothstep(.86,1.,fo)*.9));
  vec2 om=vec2(.35,.5);col=mix(col,vec3(.965,.99,.985)*(1.-.12*(1.-den)),mousse*(1.-land));
  float moon=stp(.9,vn(vec2((q.x-q.y)*.5,(q.x+q.y)*2.5)-t*.3))*uNight*smoothstep(28.,6.,abs(q.x-q.y+12.+big*8.));col+=moon*1.2;
  float al=mix(.34,.8,smoothstep(0.,2.4,dp));al=mix(al,1.,smoothstep(2.4,5.2,dp));al=max(al,mousse*.93);al=max(al,ta*smoothstep(.2,2.,dp)*.93);al*=smoothstep(-.02,.1,dp+land);if(land>.5){col=${V('#4fbecb')};al=.72;mousse=0.;}
  diffuseColor=vec4(col,al);`))});
// la mer est découpée en dalles qui partagent les mêmes sommets : hors champ, elles ne coûtent rien
const sea=new THREE.Group();{const n=CX0.length-1,K=5,I=seaGeo.index.array;for(let v=0;v<K;v++)for(let u=0;u<K;u++){const i0=u*n/K|0,i1=(u+1)*n/K|0,j0=v*n/K|0,j1=(v+1)*n/K|0,ix=new Uint32Array((i1-i0)*(j1-j0)*6);let k=0;for(let j=j0;j<j1;j++){ix.set(I.subarray((i0+n*j)*6,(i1+n*j)*6),k);k+=(i1-i0)*6}
  const g=new THREE.BufferGeometry();g.setAttribute('position',seaGeo.attributes.position);g.setAttribute('normal',seaGeo.attributes.normal);g.setIndex(new THREE.BufferAttribute(ix,1));const x=(CX0[i0]+CX0[i1])/2,z=(CX0[j0]+CX0[j1])/2;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,SEA,z),Math.hypot(CX0[i1]-x,CX0[j1]-z)+14);const m=new THREE.Mesh(g,seaMat);m.receiveShadow=true;m.renderOrder=2;sea.add(m)}}scene.add(sea);

const houleJS=(x,z,t)=>{let h=0;for(const w of HOULE)h+=w[3]*Math.sin(x*w[0]+z*w[1]+t*w[2]);return h};
const coteAt=(x,z)=>{const i=Math.round(x*G),k=Math.round(z*G);return i>=0&&k>=0&&i<N&&k<N?COTE[i+N*k]:14};
function vagueAt(x,z){const a=U.uTs.value,d=U.uTd.value,r=U.uRi.value;let h=a.z;if(a.y>0){const u=(x-d.z)*d.x+(z-d.w)*d.y,v=Math.abs((z-d.w)*d.x-(x-d.z)*d.y),b=a.x-u;h+=a.y*(1-smooth(64,94,v))*smooth(-.6,3.2,b)*(Math.exp(-Math.max(b,0)/38)+.3*Math.exp(-((b-3)**2)/6))}
  if(r.w){const e=Math.hypot(x-r.x,z-r.y)-r.z;h+=r.w*(Math.exp(-e*e/5)-.5*Math.exp(-((e+4)**2)/9))}return h}
const flotteAt=(x,z,t)=>houleJS(x,z,t)*smooth(1,12,coteAt(x,z))+vagueAt(x,z);

// --- rivières : le courant va vers la mer même à plat, ralentit sur les bords et accélère en pente
const riverMat=patch(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;attribute vec3 flow;varying vec3 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vF=flow;');
  s.fragmentShader=REFLET(s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vP;varying vec3 vF;${TETE}
float tz(vec2 p){return texture2D(uW,p).z;}
float fil(vec2 p,vec2 d){return (tz(p)*1.4+tz(p+d)+tz(p-d)+tz(p+d*2.)*.7+tz(p-d*2.)*.7)/4.8;}`).replace('#include <color_fragment>',`
  if(vP.y>uCut)discard;vec2 q=vP.xz;float g=texture2D(uH,(q*${G}.+.5)/${N}.).r,dp=vP.y-g;
  float v=length(vF.xy);vec2 dir=v>.02?vF.xy/v:vec2(0.);float ch=smoothstep(.75,1.7,vF.z),vit=clamp(v,0.,2.6);
  float p1=fract(uT*.42),p2=fract(uT*.42+.5),m=abs(p1*2.-1.);vec2 o1=dir*(p1-.5)*vit*3.2,o2=dir*(p2-.5)*vit*3.2+vec2(3.7,1.9);
  vec3 a=mix(texture2D(uW,(q-o1)/7.5).xyz,texture2D(uW,(q-o2)/7.5).xyz,m),b=mix(texture2D(uW,(q.yx-o1.yx)/3.4).xyz,texture2D(uW,(q.yx-o2.yx)/3.4).xyz,m);
  vec2 dl=dir*mix(.035,.075,ch);float fa=mix(fil((q-o1)/3.6,dl),fil((q-o2)/3.6,dl),m),fb1=mix(fil((q-o1)/1.7,dl*1.6),fil((q-o2)/1.7,dl*1.6),m);float fi=fa*.65+fb1*.5;
  vec2 pe=(a.xy*.2+b.yx*.12)*(.45+vit*.5)+dir*fi*.45;vec3 nW=normalize(vec3(-pe.x,1.,-pe.y));
  vec3 col=mix(${V('#a2e2d6')},${V('#58c3cc')},smoothstep(.0,.9,dp));col=mix(col,${V('#3aa3bb')},smoothstep(.7,2.2,dp));
  col=mix(col,uEa*dot(col,vec3(.6,.9,.7)),uEk);  col*=1.+fi*.62*clamp(vit*1.4,.3,1.);col=mix(col,vec3(.9,.98,.97),smoothstep(.3,.62,fi+b.z*.18)*smoothstep(.1,.4,vit)*.55);col=mix(col,${V('#dff6f3')},ch*.5);
  float raf=smoothstep(.55,1.3,vit)*.5+ch*.42;float bouil=fi*1.1+b.z*.35;
  float mousse=smoothstep(.62-raf,.86-raf*.8,bouil)*smoothstep(.12,.5,vit);
  float bo=(1.-smoothstep(.02,.2+.12*b.z,dp))*(.35+.5*clamp(vit,0.,1.));mousse=clamp(max(mousse,bo),0.,1.);
  col=mix(col,vec3(.965,.99,.985),mousse*.92);
  float al=mix(.5,.86,smoothstep(0.,1.5,dp));al=max(al,max(mousse*.93,ch*.92));al*=smoothstep(-.04,.05,dp);al*=1.-smoothstep(-.4,2.6,dCote(q)+a.z*.8)*(1.-smoothstep(${(SEA+.25).toFixed(2)},${(SEA+.6).toFixed(2)},vP.y));
  diffuseColor=vec4(col,al);`))});
const river=new THREE.Mesh(new THREE.BufferGeometry(),riverMat);river.receiveShadow=true;river.renderOrder=3;river.frustumCulled=false;scene.add(river);
const rD=new Float32Array(N*N),rId=new Int32Array(N*N),CASC=[];
function rebuildRiver(){const L=[],p=[],f=[],nn=[],ix=[];rId.fill(-1);
  for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const a=x+N*z;if(RW[a]>0){rId[a]=L.length;L.push(a)}}
  // distance à l'embouchure, de proche en proche
  let Q0=[];for(const a of L){rD[a]=1e9;if(RW[a]<SEA+.3&&(H[a]<SEA&&COTE[a]>.4||[1,-1,N,-N].some(o=>rId[a+o]<0&&H[a+o]<SEA-.05))){rD[a]=0;Q0.push(a)}}
  const V8=[[1,1],[-1,1],[N,1],[-N,1],[N+1,1.41],[N-1,1.41],[1-N,1.41],[-1-N,1.41]];
  while(Q0.length){const n=[];for(const a of Q0)for(const[o,c]of V8){const b=a+o;if(rId[b]<0)continue;const d=rD[a]+c;if(d<rD[b]-.01){rD[b]=d;n.push(b)}}Q0=n}
  const n=L.length,F=new Float32Array(n*3),F2=new Float32Array(n*3);
  L.forEach((a,i)=>{const w=o=>rId[a+o]>=0?RW[a+o]:RW[a],e=o=>rId[a+o]>=0&&rD[a+o]<1e8?rD[a+o]:rD[a];let gx=(e(-1)-e(1)),gz=(e(-N)-e(N));const l=Math.hypot(gx,gz);if(l>.01&&rD[a]<1e8){gx/=l;gz/=l}else gx=gz=0;
    const sx=(w(-1)-w(1))/2*G,sz=(w(-N)-w(N))/2*G;let c=0;for(const o of[2,-2,2*N,-2*N,3,-3,3*N,-3*N])if(rId[a+o]>=0)c++;const k=.35+.65*c/8,lent=RW[a]<SEA+.1?.55:1;F[i*3]=(gx*.55*lent+sx*1.1)*k;F[i*3+1]=(gz*.55*lent+sz*1.1)*k;F[i*3+2]=Math.hypot(sx,sz)});
  for(let r=0;r<2;r++){const A=r?F2:F,B=r?F:F2;L.forEach((a,i)=>{for(let c=0;c<3;c++){let s=A[i*3+c]*2,m=2;for(const o of[1,-1,N,-N]){const j=rId[a+o];if(j>=0){s+=A[j*3+c];m++}}B[i*3+c]=s/m}})}
  CASC.length=0;L.forEach((a,i)=>{const x=a%N,z=a/N|0;p.push(x/G,RW[a],z/G);nn.push(0,1,0);if(F[i*3+2]>.95){const l=Math.hypot(F[i*3],F[i*3+1])||1;CASC.push([x/G,RW[a],z/G,F[i*3]/l,F[i*3+1]/l,F[i*3+2]])}
    const b=rId[a+1],c=rId[a+N],d=rId[a+N+1];if(b>=0&&c>=0&&d>=0&&x<N-2&&z<N-2)ix.push(i,c,b,b,c,d)});
  river.geometry.dispose();const g=river.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('flow',new THREE.BufferAttribute(F,3));g.setIndex(ix);river.visible=ix.length>0}
// embruns au pied des chutes, écume le long du courant
let cascT=0;function stepEau(dt,T){sun.getWorldPosition(U.uSl.value).sub(sun.target.position).normalize();cam.getWorldDirection(U.uV.value).negate();U.uSc.value.copy(sun.color).multiplyScalar(sun.intensity*.55);U.uCi.value.copy(hemi.color).multiplyScalar(.42+.12*hemi.intensity);
  if(CASC.length&&U.uCut.value>90){cascT+=dt*Math.min(16,3+CASC.length*.12);while(cascT>1){cascT--;const c=CASC[Math.random()*CASC.length|0],l=Math.random()*.9;puff(c[0]+c[3]*l,c[1]-l*c[5]*.6+.1,c[2]+c[4]*l,Math.random()<.5?'#ffffff':'#dcf5f3',{v:.45,vy:1.3,vx:c[3]*1.2,vz:c[4]*1.2,g:2.6,s:.12,d:1.2,dr:.8,gr:.6})}}
  let e=0;for(let i=0;i<CASC.length;i+=6){const c=CASC[i],d=Math.hypot(c[0]-view.x,c[2]-view.z);e=Math.max(e,1-d/(view.size*.7))}if(Snd.ctx)Snd.casc.gain.gain.setTargetAtTime(Math.max(0,e)*.075*Math.min(1,40/view.size),Snd.ctx.currentTime,.3)}
