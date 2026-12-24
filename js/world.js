// Scène, lumière, matières, eau, herbe et petits décors automatiques
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2f8fae');
renderer.shadowMap.autoUpdate=false;
const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,700);
const view={x:MID,z:MID,y:SEA+2,yaw:.7,pitch:.66,size:78,tx:MID,tz:MID,tyaw:.7,tpitch:.66,tsize:78};
const U={uT:{value:0},uNight:{value:0},uCut:{value:99},uH:{value:null},uP:{value:null},uN:{value:null},uF:{value:null},uL:{value:null},uWe:{value:new THREE.Vector2()}};
{const d=new Uint8Array(65536);for(let i=0;i<65536;i++)d[i]=hash(i&255,i>>8,99)*255;const t=U.uN.value=new THREE.DataTexture(d,256,256,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
  // bruit fractal calculé une fois pour toutes : une seule lecture par pixel ensuite
  const S=1024,f=new Uint16Array(S*S),L=[[64,.55],[128,.3],[256,.15]].map(([p,w],o)=>{const g=new Float32Array(p*p);for(let i=0;i<p*p;i++)g[i]=hash(i%p,i/p|0,70+o)*w;const k=p/S,I=new Uint16Array(S),J=new Uint16Array(S),E=new Float32Array(S);for(let x=0;x<S;x++){const v=(x+.5)*k,i=v|0,u=v-i;I[x]=i%p;J[x]=(i+1)%p;E[x]=u*u*(3-2*u)}return{p,g,I,J,E}});
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=0;for(const{p,g,I,J,E}of L){const a=I[x],b=J[x],c=I[y]*p,e=J[y]*p,u=E[x],A=g[a+c],B=g[a+e],P=A+(g[b+c]-A)*u;v+=P+(B+(g[b+e]-B)*u-P)*E[y]}f[x+y*S]=THREE.DataUtils.toHalfFloat(v)}
  const q=U.uF.value=new THREE.DataTexture(f,S,S,THREE.RedFormat,THREE.HalfFloatType);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=q.minFilter=THREE.LinearFilter;q.needsUpdate=true}

const hemi=new THREE.HemisphereLight('#fff','#ccb',2),sun=new THREE.DirectionalLight('#fff',2.4);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-68,right:68,top:68,bottom:-68,near:10,far:260});
sun.shadow.bias=-.0009;sun.shadow.normalBias=.12;sun.shadow.radius=3;sun.target.position.set(MID,8,MID);scene.add(hemi,sun,sun.target);
const lamps=Array.from({length:4},()=>{const l=new THREE.PointLight('#ffb274',0,15,1.4);scene.add(l);return l});

// Le ciel selon l'heure
const SKY=[ // h, soleil, force, ciel, sol, force, nuit, fond
  [0,'#8fa6e8',.75,'#5a6cb8','#39406e',1.15,1,'#173a63'],[5,'#8fa6e8',.75,'#5a6cb8','#39406e',1.15,1,'#173a63'],
  [7,'#ffb98f',1.9,'#e9c3d4','#a58f9d',1.6,.25,'#5a97b4'],[10,'#fff0d2',2.7,'#dcefff','#c9b896',1.75,0,'#2f8fae'],
  [15,'#fff0d2',2.7,'#dcefff','#c9b896',1.75,0,'#2f8fae'],[18.3,'#ffa468',2.4,'#f2bcc0','#a07f92',1.5,.2,'#5788a8'],
  [20.5,'#a795e6',.9,'#7a74c4','#4a4577',1.25,.85,'#2a4a7c'],[24,'#8fa6e8',.75,'#5a6cb8','#39406e',1.15,1,'#173a63']];
const _c=new THREE.Color();
let hour=10.5,hourT=10.5;
function applySky(){let i=0;while(SKY[i+1][0]<hour)i++;const a=SKY[i],b=SKY[i+1],t=(hour-a[0])/(b[0]-a[0]);
  sun.color.set(a[1]).lerp(_c.set(b[1]),t);sun.intensity=lerp(a[2],b[2],t);hemi.color.set(a[3]).lerp(_c.set(b[3]),t);hemi.groundColor.set(a[4]).lerp(_c.set(b[4]),t);hemi.intensity=lerp(a[5],b[5],t);
  U.uNight.value=lerp(a[6],b[6],t);scene.background.set(a[7]).lerp(_c.set(b[7]),t);
  const d=clamp((hour-6)/13),e=hour>5.5&&hour<20?Math.sin(d*Math.PI)*.75+.38:.85,az=-.55+(d-.5)*.9;
  sun.position.set(MID+Math.sin(az)*Math.cos(e)*120,8+Math.sin(e)*120,MID+Math.cos(az)*Math.cos(e)*120)}

const V=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const NOISE=`
uniform sampler2D uN;
float vn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(uN,(i+f*f*(3.-2.*f)+.5)/256.).r;}
uniform sampler2D uF;float fb(vec2 p){return texture2D(uF,p/64.).r;}
float stp(float a,float v){float w=fwidth(v)*.8+.012;return smoothstep(a-w,a+w,v);}`;

// textures partagées : hauteur du sol et peinture
const hTex=new THREE.DataTexture(new Uint16Array(N*N),N,N,THREE.RedFormat,THREE.HalfFloatType),pTex=new THREE.DataTexture(PAINT,N,N,THREE.RGBAFormat);
for(const t of[hTex,pTex]){t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true}U.uH.value=hTex;U.uP.value=pTex;
let patchN=0;const patch=(m,fn)=>{const cle='p'+patchN++;m.customProgramCacheKey=()=>cle;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);fn(s)};return m};

const terrainMat=patch(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying vec3 vP;varying vec3 vNo;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;vAo=ao;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;varying vec3 vNo;varying float vAo;uniform sampler2D uH,uP,uL;uniform vec2 uWe;uniform float uT,uCut,uNight,uGk,uSk,uRk,uNei;uniform vec3 uGr,uSa,uRo;${NOISE}`)
  .replace('#include <color_fragment>',`
  if(vP.y>uCut)discard;
  vec3 nn=normalize(vNo);vec2 q=vP.xz;float n=fb(q*.23),n2=fb(q*.9+20.),fine=vn(q*5.);
  float top=texture2D(uH,(q*${G}.+.5)/${N}.).r;float cave=smoothstep(1.2,2.4,top-vP.y);
  vec4 pt=texture2D(uP,(q*${G}.+.5)/${N}.);float jit=(n2-.5)*.7+(fine-.5)*.12;
  float hh=vP.y+(n-.5)*1.7+(n2-.5)*.5;
  vec3 sand=mix(${V('#f3dcae')},${V('#eccf9b')},stp(.55,n2));sand=mix(sand,${V('#f9e8c4')},stp(.8,fine)*.5);
  float rip=sin((q.x*.8+q.y*1.3+n2*4.)*2.6);sand*=1.-.035*stp(.75,rip);
  sand=mix(sand,sand*${V('#e2d3c8')},1.-stp(${(SEA+.32).toFixed(2)},vP.y+(n2-.5)*.25));
  vec3 grass=mix(${V('#9ccb7c')},${V('#8abf72')},stp(.5,n));grass=mix(grass,${V('#b4d987')},stp(.63,n2)*.75);grass=mix(grass,${V('#7cb46c')},stp(.72,vn(q*2.7+9.))*.35);
  grass=mix(grass,${V('#79ad7c')},smoothstep(17.,25.,vP.y)*.7);
  grass=mix(grass,uGr*dot(grass,vec3(.7,.9,.4)),uGk);sand=mix(sand,uSa*dot(sand,vec3(.45,.55,.3)),uSk);
  float st=vP.y*1.05+n*2.2+n2*.8;vec3 rock=mix(${V('#b3a5ae')},${V('#a39aa9')},stp(.5,fract(st*.5)));rock=mix(rock,${V('#c6b7b6')},stp(.8,fract(st*.5+.3)));
  rock*=1.-.16*stp(.93,fract(st));rock=mix(rock,${V('#93a585')},stp(.66,n2+nn.y*.22)*.55);
  rock=mix(rock,uRo*dot(rock,vec3(.8,1.,.8)),uRk);vec3 cf=mix(${V('#c9b39c')},${V('#b9a391')},stp(.5,n2));
  vec3 snow=mix(${V('#fbfaff')},${V('#e6ebfa')},stp(.56,n2));
  vec3 path=mix(${V('#dcbc8e')},${V('#cda878')},stp(.55,n2));path=mix(path,${V('#ead2a8')},stp(.78,fine)*.7);
  float isSand=1.-stp(${(SEA+1.75).toFixed(2)},hh);
  vec3 col=mix(grass,sand,isSand);
  col=mix(col,mix(col,${V('#c3cf83')},.6),(1.-stp(${(SEA+2.15).toFixed(2)},hh))*(1.-isSand));
  if(vP.y>${(SEA-1).toFixed(1)}){col=mix(col,grass,1.-stp(.22,pt.a+jit*.2));}
  float sn=stp(26.5,hh+nn.y);col=mix(col,snow,sn);
  col=mix(col,sand,stp(.5,pt.r+jit*.5)*(1.-sn));col=mix(col,path,stp(.5,pt.g+jit*.5));col=mix(col,snow,stp(.5,pt.b+jit*.5));
  float wn=smoothstep(.0,.14,uNei*1.2-(n2*.7+fine*.25))*smoothstep(${(SEA+.15).toFixed(2)},${(SEA+.7).toFixed(2)},vP.y+(n2-.5)*.4);col=mix(col,snow,wn);
  float steep=1.-stp(.66,nn.y+(n2-.5)*.22);steep*=1.-max(wn*.8,stp(.5,pt.b+jit*.5))*stp(.36,nn.y+(n2-.5)*.2);float under=1.-smoothstep(${(SEA-1.4).toFixed(1)},${(SEA-.2).toFixed(1)},vP.y);
  col=mix(col,rock,max(steep,stp(.76,pt.a+jit*.2)));col=mix(col,mix(rock,cf,stp(.72,nn.y)),cave);
  float ca=abs(sin(q.x*1.1+uT*.7+n2*5.)+sin(q.y*1.3-uT*.6+n*6.));col+=.16*under*(1.-smoothstep(.0,.35,ca))*(1.-uNight*.8);
  float mou=max(1.-smoothstep(${(SEA+.12).toFixed(2)},${(SEA+.5).toFixed(2)},vP.y+(n2-.5)*.3),uWe.y*(1.-smoothstep(uWe.x-1.5,uWe.x,vP.y+(n-.5)*2.)));col*=mix(vec3(1.),vec3(.8,.8,.84),mou*(1.-under));
  float ht=texture2D(uL,(q*${G}.+.5)/${N}.).r*(1.-cave);vec2 lq=q*.55+vec2(n2,n)*1.2;float cr=abs(vn(lq*2.2+vec2(uT*.05,uT*.03))-.5)*2.;float cha=smoothstep(.12,.32,ht);col=mix(col,mix(${V('#4a3f4a')},${V('#2f2833')},stp(.5,n2)),cha);
  float lave=smoothstep(ht*1.35-.32,ht*1.35-.62,cr)*smoothstep(.15,.4,ht);vec3 lavC=mix(vec3(.75,.09,.03),vec3(1.,.36,.06),smoothstep(.35,.8,ht+(.4-cr)*.5));lavC=mix(lavC,vec3(1.,.78,.25),smoothstep(.85,1.25,ht+(.45-cr)*.7));
  float ao=mix(.42,1.,vAo);diffuseColor.rgb=col*mix(vec3(ao)*mix(vec3(1.),vec3(.93,.92,1.08),1.-ao),vec3(1.),0.);`)
  .replace('#include <opaque_fragment>',`outgoingLight=mix(outgoingLight,lavC*1.15,lave);if(!gl_FrontFacing)outgoingLight=mix(${V('#8f7470')},${V('#7f6668')},stp(.5,fract(vP.y*.45+fb(vP.xz*.3))))*mix(1.,.45,uNight);\n#include <opaque_fragment>`)});
const terrain=new THREE.Group();scene.add(terrain);
const chunks=Array.from({length:NC*NC},()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),terrainMat);m.castShadow=m.receiveShadow=true;terrain.add(m);return m});

// tranche pleine de la vue en coupe
const capTex=new THREE.DataTexture(new Uint8Array(N*N),N,N,THREE.RedFormat);capTex.magFilter=capTex.minFilter=THREE.LinearFilter;let capAt0=-1;
const capMesh=new THREE.Mesh(new THREE.PlaneGeometry(WS,WS).rotateX(-Math.PI/2),patch(new THREE.MeshLambertMaterial(),s=>{s.uniforms.uK={value:capTex};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vP;uniform sampler2D uK;${NOISE}`).replace('#include <color_fragment>',`float k=texture2D(uK,(vP.xz*${G}.+.5)/${N}.).r;if(k<.5)discard;float n=fb(vP.xz*.35);
  diffuseColor.rgb=mix(${V('#a98a80')},${V('#9a7c76')},stp(.5,n));diffuseColor.rgb=mix(diffuseColor.rgb,${V('#c2a596')},stp(.84,vn(vP.xz*1.7)));diffuseColor.rgb=mix(${V('#d9bfa6')},diffuseColor.rgb,stp(.66,k));`)}));
capMesh.position.set(MID,0,MID);capMesh.visible=false;scene.add(capMesh);
function updateCap(){const y=U.uCut.value,on=y<90;capMesh.visible=on;if(!on){capAt0=-1;return}if(capAt0===y)return;capAt0=y;capMesh.position.y=y-.02;const d=capTex.image.data;for(let z=0;z<N;z++)for(let x=0;x<N;x++)d[x+N*z]=127.5+clamp(samp(Math.min(x,N-1.01)/G,y,Math.min(z,N-1.01)/G),-1,1)*127;capTex.needsUpdate=true}
let coteT=-1,coteD=false,coteR=false;let decorQ=new Set(),decorT=0,shadowDirty=true;
function flushTerrain(now=0){if(dirty.size)capAt0=-1;updateCap();
  if(dirty.size){let lim=Cata.on?3:1e9;for(const k of dirty){if(lim--<=0)break;dirty.delete(k);const cx=k%NC,cz=k/NC|0,c=meshChunk(cx,cz),m=chunks[k];m.geometry.dispose();const g=m.geometry=new THREE.BufferGeometry(),w=CS/G;
      g.setAttribute('position',new THREE.BufferAttribute(c.p,3));g.setAttribute('normal',new THREE.BufferAttribute(c.n,3));g.setAttribute('ao',new THREE.BufferAttribute(c.a,1));g.setIndex(new THREE.BufferAttribute(c.i,1));
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3((cx+.5)*w,c.top/2,(cz+.5)*w),Math.hypot(w*.75,w*.75,c.top/2+1));m.castShadow=c.top>SEA+.5&&U.uCut.value>90;m.visible=c.i.length>0;decorQ.add(k)}
    shadowDirty=true}
  if(texDirty){coteD=true;coteR=coteR||riverDirty}if(coteD&&(now-coteT>.12||now<=coteT)){coteT=now;coteD=false;rivage();riverDirty=riverDirty||coteR;coteR=false}
  if(texDirty){const d=hTex.image.data;for(let i=texR[0]*N,e=(texR[1]+1)*N;i<e;i++)d[i]=THREE.DataUtils.toHalfFloat(H[i]);hTex.needsUpdate=true;texDirty=false;texR=[N,0]}
  if(paintDirty){pTex.needsUpdate=true;paintDirty=false}
  if(riverDirty){rebuildRiver();riverDirty=false}
  // l'herbe suit le pinceau quelques fois par seconde, cela suffit
  if(decorQ.size&&now-decorT>.1){decorT=now;const w=CS/G;for(const k of decorQ){const X=(k%NC)*w,Z=(k/NC|0)*w;for(let z=Z;z<Z+w;z++)for(let x=X;x<X+w;x++)decorAt(x,z)}decorQ.clear()}
  packDecor()}

// --- matière des objets : couleur par sommet, teinte, lueur nocturne, balancement au vent
// pente : les pièces de voie s'inclinent d'un bord à l'autre ; neige : ce qui regarde le ciel blanchit sur un sol enneigé
const PENTE=`attribute vec4 iPente;float penteH(vec2 p){p=clamp(p,-1.,1.);vec4 k=step(-50.,iPente);float n=dot(k,vec4(1.)),c=n>0.?dot(k*iPente,vec4(1.))/n:0.;vec2 a=abs(p);float w=(1.-a.x)*(1.-a.y)+1e-6;
  vec2 u=p.x>0.?vec2(iPente.x,k.x):vec2(iPente.z,k.z),v=p.y>0.?vec2(iPente.y,k.y):vec2(iPente.w,k.w);float wu=u.y*a.x*(1.-a.y+.01),wv=v.y*a.y*(1.-a.x+.01);return(c*w+u.x*wu+v.x*wv)/(w+wu+wv);}`;
const faitMat=voie=>patch(new THREE.MeshLambertMaterial({vertexColors:true}),s=>{
  if(voie)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+PENTE).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
  {vec2 q=clamp(position.xz,-.95,.95);float h0=penteH(q);objectNormal=normalize(objectNormal-vec3(penteH(q+vec2(.05,0.))-h0,0.,penteH(q+vec2(0.,.05))-h0)*20.*objectNormal.y);}`);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec3 fx;attribute vec3 iTint;uniform float uT,uNei;uniform sampler2D uP;varying float vNe;varying vec2 vFo;varying float vG;varying float vWy;varying vec3 vTi;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
  ${voie?'transformed.y+=penteH(position.xz);':''}vNe=0.;vFo=vec2(step(.05,fx.z)*(1.-fx.x*.6),0.);vG=fx.y;vTi=mix(vec3(1.),iTint,fx.x);
  #ifdef USE_INSTANCING
  float phs=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;vec4 wq=instanceMatrix*vec4(transformed,1.);vWy=wq.y;
  ${voie?'':`vFo.y=fract(sin(phs*7.31)*43.7);float ng=max(max(texture2D(uP,(instanceMatrix[3].xz*${G}.+.5)/${N}.).b,smoothstep(25.5,27.,instanceMatrix[3].y)),smoothstep(.15,.75,uNei));vNe=smoothstep(.4,.7,ng)*smoothstep(.45,.8,normal.y)*step(fx.y,.5);`}
  #else
  float phs=0.;vWy=transformed.y;
  #endif
  transformed.x+=fx.z*(sin(uT*1.5+phs+position.y*.5)*.07+sin(uT*3.7+phs*3.+position.z)*.02);transformed.z+=fx.z*cos(uT*1.2+phs+position.y*.4)*.05;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vG;varying float vWy;varying float vNe;varying vec2 vFo;varying vec3 vTi;uniform float uNight,uCut,uFk;uniform vec3 uFe,uFe2;')
  .replace('#include <color_fragment>','if(vWy>uCut+.05)discard;\n#include <color_fragment>\ndiffuseColor.rgb*=vTi;{float ve=vFo.x*smoothstep(.0,.1,diffuseColor.g-max(diffuseColor.r*.96,diffuseColor.b))*uFk;diffuseColor.rgb=mix(diffuseColor.rgb,mix(uFe,uFe2,vFo.y)*min(1.25,dot(diffuseColor.rgb,vec3(.7,1.15,.5))+.12),ve);}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,1.),smoothstep(.35,.6,vNe));')
  .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,mix(diffuseColor.rgb*1.35,vec3(1.,.74,.36)*1.15,uNight*step(.95,vG)*step(vG,1.45)*.85),vG*max(uNight,step(1.5,vG)*.8));\n#include <opaque_fragment>')});
const itemMat=faitMat(false),voieMat=faitMat(true);

// --- herbes, fleurs, galets, coquillages, algues : une place par case du terrain
const COVER=new Uint8Array(WS*WS),DEC=[];
function initDecor(){
  const mk=(b,ch,s0,s1,seed,kind,tints)=>{const g=b.build(),m=new THREE.InstancedMesh(g,itemMat,WS*WS);const t=new Float32Array(WS*WS*3),nr=g.attributes.normal;if(kind!=='pebble'&&kind!=='shell')for(let i=0;i<nr.count;i++)nr.setXYZ(i,nr.getX(i)*.25,1,nr.getZ(i)*.25);
    for(let i=0;i<WS*WS;i++){_c.set(tints[hash(i,1,seed)*tints.length|0]);t.set([_c.r,_c.g,_c.b],i*3)}
    g.setAttribute('iTint',new THREE.InstancedBufferAttribute(t,3));m.frustumCulled=false;m.receiveShadow=true;m.count=0;scene.add(m);DEC.push({mesh:m,ch,s0,s1,seed,kind,all:new Float32Array(WS*WS*16),on:new Uint8Array(WS*WS),tint:t.slice()})};
  const b=new Bld();for(let i=0;i<5;i++){const a=i*1.26;b.cone(.075,.42+hash(i,2)*.3,Math.cos(a)*.12,0,Math.sin(a)*.12,'#a9d583',{n:3,rx:Math.sin(a)*.35,rz:-Math.cos(a)*.35,w:.6,t:1,g0:.72})}
  mk(b,.85,.6,1.15,11,'grass',['#ffffff','#e6f7d8','#fff7cf','#d3ecd0']);
  const f=new Bld();for(let k=0;k<3;k++){const x=[0,.32,-.2][k],z=[0,.14,.3][k],h=[.42,.3,.34][k];f.cyl(.018,.022,h,x,0,z,'#7fb56a',{n:3,w:.5});for(let i=0;i<5;i++){const a=i*1.257;f.ball(.075,x+Math.cos(a)*.085,h,z+Math.sin(a)*.085,'#ffffff',{d:-1,sy:.55,t:1,w:.5})}f.ball(.06,x,h+.03,z,'#ffd36b',{d:-1,w:.5})}
  mk(f,.055,.75,1.25,23,'flower',['#ffffff','#ff9fae','#ffc4d6','#c9a7ee','#ffd97a','#8fb7f2']);
  const p=new Bld();p.ball(.16,0,.03,0,'#c3b7bd',{sy:.6,d:0});p.ball(.1,.22,.02,.1,'#d9cdc9',{sy:.6,d:0});p.ball(.07,-.12,.02,.2,'#a89ea9',{sy:.6,d:0});
  mk(p,.05,.7,1.6,37,'pebble',['#fff']);
  const s=new Bld();for(let i=0;i<5;i++){const a=-1+i*.5;s.ball(.075,Math.sin(a)*.12,.03,-Math.cos(a)*.12,'#fff',{d:0,sy:.5,sz:1.5,ry:-a,t:1})}
  mk(s,.045,.8,1.5,41,'shell',['#ffc9bd','#fff0df','#f7b2b2','#e7cdee']);
  const w=new Bld();for(let i=0;i<5;i++){const a=i*1.3;w.cone(.09,.9+hash(i,5)*.8,Math.cos(a)*.2,0,Math.sin(a)*.2,'#ffffff',{n:4,w:1.6,t:1,rx:Math.sin(a)*.2,rz:-Math.cos(a)*.2})}
  mk(w,.09,.6,1.2,53,'weed',['#5fae8e','#76bd86','#4f9f94','#e58f9a']);
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_e=new THREE.Euler();
function decorAt(x,z){const a=x+WS*z,h0=hAt(x,z),gi=x*G+N*z*G;
  for(const d of DEC){let on=hash(x,z,d.seed)<d.ch*(d.kind==='flower'?vnoise(x*.12,z*.12,77)*3.2-.5:1)&&!COVER[a]&&x<WS-2&&z<WS-2;
    if(on){const X=x+hash(x,z,d.seed+1)*.9,Z=z+hash(x,z,d.seed+2)*.9,h=hAt(X,Z),P=gi*4,sl=Math.abs(hAt(x+1,z)-h0)+Math.abs(hAt(x,z+1)-h0),pr=PAINT[P]>70,pg=PAINT[P+1]>70,ps=PAINT[P+2]>70,gr=PAINT[P+3]<70,wet=rwAt(X,Z)>h||h<SEA+.1;
      const grass=!wet&&!pr&&!pg&&!ps&&sl<1.35&&h<24&&PAINT[P+3]<175&&(h>SEA+2.6||gr);
      if(d.kind==='grass'||d.kind==='flower')on=grass&&(d.kind==='grass'||sl<.9);
      else if(d.kind==='pebble')on=sl<1.3&&h>SEA-2&&h<24;
      else if(d.kind==='shell')on=!grass&&!wet&&h<SEA+1.3&&sl<.8;
      else on=h<SEA-1.5&&h>2.6&&sl<1.6;
      if(on){const sc=lerp(d.s0,d.s1,hash(x,z,d.seed+3));_m.compose(_p.set(X,h-.04,Z),_q.setFromAxisAngle(_s.set(0,1,0),hash(x,z,d.seed+4)*6.28),_s.set(sc,sc,sc))}}
    d.on[a]=on?1:0;if(on)_m.toArray(d.all,a*16)}decDirty=true}
let decDirty=false;
// ne dessiner que les places occupées
function packDecor(){if(!decDirty)return;decDirty=false;for(const d of DEC){const M=d.mesh.instanceMatrix,t=d.mesh.geometry.attributes.iTint;let n=0;for(let a=0;a<WS*WS;a++)if(d.on[a]){M.array.set(d.all.subarray(a*16,a*16+16),n*16);t.array.set(d.tint.subarray(a*3,a*3+3),n*3);n++}d.mesh.count=n;M.needsUpdate=t.needsUpdate=true}}
