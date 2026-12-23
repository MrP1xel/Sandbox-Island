// Catastrophes naturelles : chacune s'annule d'un seul Ctrl+Z
const CATA={
  tsunami:['Tsunami','<path d="M2 26c5-1 7-5 8-10C12 7 21 3 28 9c-6-1-9 3-7 7 1 3 5 3 8 2v9H2z" fill="#4fb4c6"/><path d="M28 9c-6-1-9 3-7 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M2 27c4-3 6 1 10-1s6 1 9 0 6 0 8 0v3H2z" fill="#e9fbfa"/>','Clique du côté d’où la vague doit venir. Les bateaux montent dessus, les hauteurs restent au sec.'],
  volcan:['Volcan','<path d="M2 28L12 11h8l10 17z" fill="#8d7a86"/><path d="M12 11h8l3 6c-2 1-3-1-4 2s-3 3-4 0-2 0-5-3z" fill="#ff8a3d"/><path d="M16 9V3M11 8L8 4M21 8l3-4" stroke="#ef5b3c" stroke-width="2.600" stroke-linecap="round"/>','Clique où il doit pousser, même en pleine mer. La lave coule, refroidit et agrandit l’île.'],
  meteore:['Météorite','<circle cx="11" cy="21" r="7" fill="#7d6a72"/><circle cx="9" cy="20" r="2" fill="#5d4d57"/><circle cx="14" cy="24" r="1.500" fill="#5d4d57"/><path d="M13 13L25 3M17 16L29 8M18 21l9-4" stroke="#ff9a45" stroke-width="3" stroke-linecap="round"/>','Clique sur la cible. À grande puissance, plusieurs tombent. Dans l’eau, elle lève une vague.'],
  seisme:['Séisme','<path d="M2 14h12l-3 5 5 3-3 6H2z" fill="#8fc97e"/><path d="M30 14H18l-2 4 5 4-3 6h12z" fill="#7cb46c"/><path d="M4 8l3-4 3 5 3-6 4 7 3-6 3 4 4-1" stroke="#ef7b67" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>','Clique au centre du séisme : le sol se fend et les plus hautes tours souffrent.']};
const Cata={on:null,rep:false,sec:0,ombre:0,rouge:0,ghosts:[],fini:null};
const HEAT=new Uint8Array(N*N),heatTex=new THREE.DataTexture(HEAT,N,N,THREE.RedFormat);heatTex.magFilter=heatTex.minFilter=THREE.LinearFilter;heatTex.needsUpdate=true;U.uL.value=heatTex;
let heatOn=false,heatT=0,heatU=0;
const feu=new THREE.PointLight('#ff7a2e',0,46,1.3);scene.add(feu);
// roches en feu
const RMAX=48,roches=[],rocMesh=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:'#6b4a45',emissive:'#ff5a1c',emissiveIntensity:.85}),RMAX);{const p=rocMesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=.82+hash(Math.round(p.getX(i)*50),Math.round(p.getY(i)*50),Math.round(p.getZ(i)*50))*.36;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}rocMesh.geometry.computeVertexNormals()}
rocMesh.frustumCulled=false;rocMesh.castShadow=true;rocMesh.count=0;scene.add(rocMesh);
const fumee=(x,y,z,k=1,c)=>puff(x+JIT()*k,y,z+JIT()*k,c||['#6d6470','#857b86','#a59ba3','#574f5b'][Math.random()*4|0],{v:.6*k,vy:3.4,g:-.5,s:.55*k,d:.32,dr:.5,vx:.7,gr:1.9});
const braise=(x,y,z,n=1,v=3)=>{for(let i=0;i<n;i++)puff(x,y,z,['#ffd45c','#ff9a35','#ff6a2c'][i%3],{v,vy:v*1.8,g:9,s:.17,d:1.1,dr:.6})};
const vapeur=(x,z,n=2)=>{for(let i=0;i<n;i++)puff(x+JIT(),SEA+.2,z+JIT(),'#f4f8f8',{v:.7,vy:2.4,g:-.2,s:.42,d:.55,dr:.6,vx:.5,gr:1.6})};
function heat(x,z,r,v=255){const x0=Math.max(1,Math.floor((x-r)*G)),x1=Math.min(N-2,Math.ceil((x+r)*G)),z0=Math.max(1,Math.floor((z-r)*G)),z1=Math.min(N-2,Math.ceil((z+r)*G));for(let k=z0;k<=z1;k++)for(let i=x0;i<=x1;i++){const f=1-Math.hypot(i/G-x,k/G-z)/r;if(f<=0)continue;const a=i+N*k,w=Math.min(v,v*f*2.2);if(w>HEAT[a])HEAT[a]=w}heatOn=true}
const heatAt=(x,z)=>{const i=Math.round(x*G),k=Math.round(z*G);return i>=0&&k>=0&&i<N&&k<N?HEAT[i+N*k]:0};
function froid(){HEAT.fill(0);heatOn=false;heatTex.needsUpdate=true}
function rocher(x,z,r,v=255){const x0=Math.max(1,Math.floor((x-r)*G)),x1=Math.min(N-2,Math.ceil((x+r)*G)),z0=Math.max(1,Math.floor((z-r)*G)),z1=Math.min(N-2,Math.ceil((z+r)*G));for(let k=z0;k<=z1;k++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i/G-x,k/G-z)+(vnoise(i*.35,k*.35,31)-.5)*r*.5;if(d<r){const a=i+N*k;for(let c=0;c<3;c++)PAINT[a*4+c]=0;PAINT[a*4+3]=Math.max(PAINT[a*4+3],v)}}paintDirty=true}

// un objet emporté : l'original part dans l'historique, un double vole en éclats
const posé=it=>it.slot>=0&&items.includes(it)&&!(it.home&&it.y>hAt(it.x,it.z)+2.5);
function detruire(it,vx,vy,vz,mode='vol'){if(!posé(it))return;const e=Cata.on.e,d=DEF[it.t];const o={t:it.t,x:it.x,y:it.y+it.off,z:it.z,r:it.r,s:it.s,c:it.c};if(d.block)Cata.on.trous.push(...clesDe(it));e.rem.push(it);removeItem(it,false);
  if(Cata.ghosts.length<170){const g=mkItem(o);pAdd(g);Cata.ghosts.push({g,vx,vy,vz,rx:JIT()*(mode==='chute'?1.6:5),rz:JIT()*(mode==='chute'?1.6:5),l:mode==='feu'?.9:2.6+Math.random()*2,mode})}
  const n=d.block?2:5;for(let i=0;i<n;i++)puff(o.x+JIT()*1.5,o.y+.6+Math.random(),o.z+JIT()*1.5,mode==='feu'?'#6d6470':i%2?'#e9dccb':'#cdbfb6',{v:2.4,vy:2.4,g:3,s:.3,d:.9})}
const clesDe=it=>{const l=[];cells(it,k=>{l.push(k)});return l};
function stepGhosts(dt,T){const L=Cata.ghosts;for(let i=L.length-1;i>=0;i--){const q=L[i],g=q.g;q.l-=dt;const w=(waterAt(g.x,g.z)>0||U.uTs.value.y>.3?SEA+flotteAt(g.x,g.z,T):-9),s=hAt(g.x,g.z);
    if(q.mode==='feu'){g.ds=Math.max(.01,q.l/.9);if(Math.random()<dt*20)fumee(g.x,g.y+1,g.z,.6)}
    else{q.vy-=20*dt;if(g.y<w-.2&&w>s){q.vy+=(w-g.y)*26*dt;const f=Math.exp(-3*dt);q.vy*=f;q.rx*=f;q.rz*=f;const a=U.uTs.value,d=U.uTd.value,v=a.y>1?11:0;q.vx+=(d.x*v-q.vx)*Math.min(1,dt*2);q.vz+=(d.y*v-q.vz)*Math.min(1,dt*2);if(Math.random()<dt*3)puff(g.x,w,g.z,'#f2fbfa',{v:1.4,vy:1.6,g:5,s:.2,d:1.2})}
      g.x+=q.vx*dt;g.z+=q.vz*dt;g.y+=q.vy*dt;g.tx+=q.rx*dt;g.tz+=q.rz*dt;if(g.y<s&&g.y>s-4){g.y=s;q.vy=Math.abs(q.vy)*.25;q.vx*=.6;q.vz*=.6;q.rx*=.4;q.rz*=.4}if(q.l<.6)g.ds=Math.max(.01,q.l/.6)}
    if(q.l<=0){pDel(g);L.splice(i,1)}else writeM(g)}}
const hauteur=it=>{const d=DEF[it.t];return(d.bb.y1-Math.min(0,d.bb.y0))*it.s};
const solide=it=>{const d=DEF[it.t];return d.spray?.55:d.fl?1.25:d.net||d.deck?1.5:d.block?.9:.45+Math.min(.8,hauteur(it)*.09)};
// une tour touchée perd des étages au lieu de disparaître
function etete(it){const d=DEF[it.t],vus=Cata.on.vus;if(!d.fl||d.wag||vus.has(it))return false;const n=flOf(it.t),m=Math.max(d.fl[0],n-1-(Math.random()*2|0));if(m===n)return false;vus.add(it);const a=st8(it),b={...a,t:vk(baseOf(it.t),m)};ensureDef(b.t);const h=hauteur(it);restate(it,b);it.vq=4;Cata.on.e.mov.push({it,a,b});for(let i=0;i<12;i++)puff(it.x+JIT()*3,it.y+h*.85,it.z+JIT()*3,'#cdbfb6',{v:2.6,g:6,s:.32,d:.8});return true}
// les briques qui ne tiennent plus à rien tombent
function soutien(){const t=Cata.on.trous,vu=new Set();for(const k of t){const[x,y,z]=k.split(',').map(Number);for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const s=occ.get(okey(x+a,y+b,z+c));if(!s||vu.has(s))continue;const comp=[s];vu.add(s);let tient=false;
      for(let i=0;i<comp.length;i++){const it=comp[i];if(it.y<=topBelow(it.x,it.y,it.z,it)+.7&&!(occ.get(okey(Math.floor(it.x),Math.round(it.y*2)-1,Math.floor(it.z)))))tient=true;for(const q of clesDe(it)){const[u,v,w]=q.split(',').map(Number);for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const o=occ.get(okey(u+a,v+b,w+c));if(o&&!vu.has(o)){vu.add(o);comp.push(o)}}}}
      if(!tient)for(const it of comp)detruire(it,JIT()*2,0,JIT()*2,'chute')}}t.length=0}
function secoue(x,z,r,v){for(const it of items){if(it.held||it.fall)continue;const d=Math.hypot(it.x-x,it.z-z);if(d<r){it.vq+=v*(1-d/r)*(Math.random()*.6+.7);active.add(it)}}}
const proches=(x,z,r)=>items.filter(i=>Math.hypot(i.x-x,i.z-z)<r);
const loin=(it,x,z,v)=>{const a=Math.atan2(it.z-z,it.x-x);return[Math.cos(a)*v,Math.sin(a)*v]};

function lanceCata(t,p,f){if(Cata.on||cur)return;begin();const e=cur;Cata.on={t,e,f,T:0,vus:new Set(),trous:[]};Cata.on.pas=FAIRE[t](p,f);btns();$('#hint').textContent={tsunami:'La mer se retire, puis la vague arrive…',volcan:'La terre gronde, le volcan pousse…',meteore:'Quelque chose brille dans le ciel…',seisme:'Le sol tremble…'}[t]}
function finCata(ok=true){const c=Cata.on;if(!c)return;soutien();Cata.on=null;U.uTs.value.set(0,0,0,0);sea.material.depthWrite=false;
  if(ok){flushTerrain(T);resettle(0,0,WS,WS);cur=c.e;commit();setMode(mode,true);if(Cata.rep&&undoS.length&&undoS[undoS.length-1]===c.e)Cata.fini={t:3.2,e:c.e}}else{cur=null;stroke=null}}
function stopCata(){if(Cata.on)finCata(false);Cata.fini=null;for(const q of Cata.ghosts)pDel(q.g);Cata.ghosts.length=0;roches.length=0;rocMesh.count=0;froid();U.uRi.value.set(0,0,0,0);Cata.sec=0}

const FAIRE={
  tsunami(p,f){const l=Math.hypot(MID-p.x,MID-p.z);let dx=(MID-p.x)/l,dz=(MID-p.z)/l;if(l<4){dx=-Math.sin(view.yaw);dz=-Math.cos(view.yaw)}U.uTd.value.set(dx,dz,MID,MID);const A=2.6+f*8,vu=new Set(),v=17;let bruit=0;
    return(dt,t)=>{const u=U.uTs.value;u.z=-1.5*smooth(0,2.2,t)*(1-smooth(3,5,t));u.x=-96+Math.max(0,t-1.2)*v;const fin=smooth(8.5,15,t);u.y=A*smooth(-92,-58,u.x)*(1-fin);sea.material.depthWrite=u.y>.2;Cata.ombre=smooth(0,2,t)*(1-fin)*.55;
      Cata.sec=Math.max(Cata.sec,u.y>1?.12*(1-fin)*smooth(-60,-20,u.x):0);Snd.gronde(Math.min(1,u.y/7)*.9);
      U.uWe.value.x=Math.max(U.uWe.value.x,0);
      for(const it of items.slice()){if(vu.has(it))continue;const b=u.x-((it.x-MID)*dx+(it.z-MID)*dz);if(b<1.2)continue;vu.add(it);const y=SEA+vagueAt(it.x,it.z),d=DEF[it.t],h=(y-it.y)*(1-derriere(it.x,it.z,dx,dz,y));if(d.digue){it.vq+=2;splash(it.x,y,it.z,8,1.3);continue}
        if(d.float!==undefined||d.swim||d.dive){if(!d.swim&&h>1.5&&Math.random()<.18+f*.3)detruire(it,dx*9,4,dz*9);else{it.vq+=2}continue}
        if(h<.35)continue;splash(it.x,y,it.z,5,1.1);const pr=clamp(h/(1.6+hauteur(it)*.3))*(.42+f*.75)/solide(it);if(Math.random()<pr){if(!(d.fl&&h<hauteur(it)*.35&&Math.random()<.5&&etete(it)))detruire(it,dx*(7+Math.random()*4),2+Math.random()*2,dz*(7+Math.random()*4))}else{it.vq+=4;active.add(it)}}
      // embruns sur le front
      if(u.y>1)for(let i=0;i<3;i++){const s=(Math.random()-.5)*96,x=MID+dx*u.x-dz*s,z=MID+dz*u.x+dx*s;if(x>1&&z>1&&x<WS-2&&z<WS-2){const y=SEA+u.y;if(hAt(x,z)<y)puff(x,y-.3,z,'#f4fcfb',{v:2,vy:3.5,g:8,s:.34,d:1,dr:.5,vx:dx*8,vz:dz*8});else if(hAt(x,z)<y+3)splash(x,y,z,3,1.6)}}
      if(t>4&&t-bruit>.6&&u.y>1){bruit=t;Snd.hiss(700,.9,.16,'lowpass')}
      U.uWe.value.set(SEA+A*.62,Math.max(U.uWe.value.y,smooth(-10,40,u.x)));
      return t>15}},
  volcan(p,f){const x=clamp(p.x,16,WS-17),z=clamp(p.z,16,WS-17),R=9+f*7,b0=hAt(x,z),rc=1.7+f*1.5,top=clamp(Math.max(b0+6+f*10,SEA+6+f*7),0,NY-7),base=b0,h0=H.slice(),hg=top-base,gr=6,er=8+f*7;let at=0,ab=0,ar=0,streams=null,ax=0;
    const but=(d,X,Z)=>{const n=(vnoise(X*.32,Z*.32,61)-.5)*2.4+(vnoise(X*.9,Z*.9,62)-.5)*.9;if(d<rc)return top-2.6*(1-(d/rc)**2)-.3;const k=clamp(1-(d-rc)/(R-rc));return base+hg*Math.pow(k,1.45)+n*k*(1-k)*3};
    const pousse=(g,k)=>{const[x0,z0,x1,z1]=touch(x-R,z-R,x+R,z+R);for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i/G-x,j/G-z);if(d>R)continue;const a=i+N*j,c=but(d,i/G,j/G),h=d<rc*1.25?lerp(h0[a],c,g):Math.max(h0[a],lerp(h0[a],c,g));setH(i,j,h);if(RW[a]>0&&H[a]>RW[a]+.3){RW[a]=-1;riverDirty=true}if(d<R*(.5+vnoise(i*.2,j*.2,63)*.45)*g){for(let q=0;q<3;q++)PAINT[a*4+q]=0;PAINT[a*4+3]=255}}paintDirty=true;
      for(const it of proches(x,z,R*.72*k))detruire(it,...(q=>[q[0],6+Math.random()*4,q[1]])(loin(it,x,z,6)))};
    return(dt,t)=>{const g=smooth(0,gr,t);if(t<gr+.1){at+=dt;if(at>.06){at=0;pousse(g,g);ab++;if(ab%5===0)resettle(x-R-2,z-R-2,x+R+2,z+R+2)}Cata.sec=Math.max(Cata.sec,.16+f*.14);Snd.gronde(.5+g*.4);secoue(x,z,R*2.4,dt*22);
        for(let i=0;i<2;i++){const a=Math.random()*6.28,d=Math.random()*R*g;dust(x+Math.cos(a)*d,hAt(x+Math.cos(a)*d,z+Math.sin(a)*d),z+Math.sin(a)*d,'#8d7f88',1)}}
      const y=top-2;Cata.ombre=smooth(2,gr+1,t)*(1-smooth(gr+er,gr+er+3,t))*.7;Cata.rouge=Cata.ombre;
      if(t>gr*.7&&t<gr+er+1.5){for(let i=0;i<2;i++)if(Math.random()<dt*34)fumee(x,y+1.5,z,1.3+f*1.2)}
      if(t>gr&&t<gr+er){if(!streams){Snd.boum(1);Cata.sec=.8+f*.7;braise(x,y+1,z,60,7+f*4);secoue(x,z,60,3);const n=3+Math.round(f*5),o=Math.random()*6.28;streams=Array.from({length:n},(_,i)=>{const a=o+i/n*6.283+JIT()*.5;return{x:x+Math.cos(a)*rc*.6,z:z+Math.sin(a)*rc*.6,vx:Math.cos(a),vz:Math.sin(a),d:i*.5,n:0,mer:0,b:0,on:true}})}
        heat(x,z,rc*1.15);if(Math.random()<dt*26)braise(x+JIT()*rc,y+.8,z+JIT()*rc,2,4+f*4);Snd.gronde(.75);Cata.sec=Math.max(Cata.sec,.09+f*.06);
        ar-=dt;if(ar<0){ar=.75-f*.5+Math.random()*.3;const a=Math.random()*6.28,v=5+Math.random()*(5+f*7);roches.push({x,y:y+2,z,vx:Math.cos(a)*v,vy:15+Math.random()*8,vz:Math.sin(a)*v,s:.28+Math.random()*.35*(1+f),g:18});Snd.boum(.25)}
        for(const s of streams){if(!s.on||(s.d-=dt)>0)continue;s.b+=dt*(3.6+f*2.4);while(s.b>.32&&s.on){s.b-=.32;if(s.x<4||s.z<4||s.x>WS-5||s.z>WS-5){s.on=false;break}
            let gx=hAt(s.x-1,s.z)-hAt(s.x+1,s.z),gz=hAt(s.x,s.z-1)-hAt(s.x,s.z+1);const dc=Math.hypot(s.x-x,s.z-z);if(dc<rc*1.5){gx=s.x-x;gz=s.z-z}const l=Math.hypot(gx,gz)||1,k=.35,mr0=s.mer>0;s.vx=lerp(s.vx,gx/l+JIT()*(mr0?2.2:.7),k);s.vz=lerp(s.vz,gz/l+JIT()*(mr0?2.2:.7),k);const m=Math.hypot(s.vx,s.vz)||1;s.vx/=m;s.vz/=m;s.x+=s.vx*.32;s.z+=s.vz*.32;
            const r=(.95+f*.55)*(1+Math.min(1,s.n*.004)),h=hAt(s.x,s.z),mer=h<SEA-.05;heat(s.x,s.z,r*1.15);
            if(dc>rc*1.1){const Y=mer?SEA+.45+Math.random()*.3:h+.1;if(mer||++s.n%2===0)eachIn(s.x,s.z,mer?r*2.1:r,(i,j,q,a)=>{const w=mer?Math.max(H[a],lerp(H[a],Y,Math.min(1,q*2.4))):H[a]+.16*q;setH(i,j,w);if(RW[a]>0){RW[a]=-1;riverDirty=true;vapeur(i/G,j/G,1)}},.3);rocher(s.x,s.z,r*1.3)}
            if(mer){vapeur(s.x,s.z,2);if(Math.random()<.2)Snd.hiss(2600,.5,.05);if(++s.mer>12+f*16)s.on=false}
            for(const it of proches(s.x,s.z,r+.7+1))if(Math.hypot(it.x-s.x,it.z-s.z)<r+.5+Math.min(1.6,(it.d||DEF[it.t].bb.x1)*.6)&&Math.abs(it.y-hAt(it.x,it.z))<2.5)detruire(it,0,0,0,'feu')}}}
      for(const it of t%.3<dt?items.slice():[])if(heatAt(it.x,it.z)>205&&Math.abs(it.y-hAt(it.x,it.z))<2)detruire(it,0,0,0,'feu');
      if(t>gr+er)Snd.gronde(.5*(1-smooth(gr+er,gr+er+2,t)));feu.position.set(x,top+3,z);Cata.feu=t>gr?(1-smooth(gr+er,gr+er+3,t))*(1+Math.sin(t*17)*.15):0;
      return t>gr+er+3&&!roches.length}},
  meteore(p,f){const L=[{x:p.x,z:p.z,d:.2,f}];if(f>.7)for(let i=0;i<Math.round((f-.7)*13)+1;i++){const a=Math.random()*6.28,r=9+Math.random()*16;L.push({x:clamp(p.x+Math.cos(a)*r,4,WS-5),z:clamp(p.z+Math.sin(a)*r,4,WS-5),d:1+i*.75+Math.random()*.4,f:.05+Math.random()*.3})}
    const fin=Math.max(...L.map(m=>m.d))+6;Snd.gronde(.2);
    return(dt,t)=>{for(const m of L){const u=(t-m.d)/1.7;if(u<0||m.fait)continue;const s=.8+m.f*2;if(!m.r){m.r={x:0,y:0,z:0,s,fixe:1};roches.push(m.r);Snd.tone(900,1.7,.05+m.f*.05,'sine',120)}const k=1-Math.min(1,u),h=Math.max(SEA,hAt(m.x,m.z));m.r.x=m.x-34*k;m.r.y=h+70*k;m.r.z=m.z-26*k;for(let i=0;i<3;i++)puff(m.r.x+JIT()*s,m.r.y+JIT()*s,m.r.z+JIT()*s,['#ffd45c','#ff9a35','#8a7d86'][i],{v:.8,vy:.6,g:-.4,s:.55*s*.7,d:1.25,dr:.6});
        feu.position.set(m.r.x,m.r.y+2,m.r.z);Cata.feu=.8;if(u>=1){m.fait=1;m.r.l=0;impact(m.x,m.z,m.f)}}
      Cata.ombre=smooth(0,1,t)*(1-smooth(fin-3,fin-1,t))*.45;Cata.feu=Math.max(0,(Cata.feu||0)-dt*1.2);Snd.gronde(0);return t>fin}},
  seisme(p,f){const D0=5+f*4,R=20+f*42,W=.8+f*1.1,ang=Math.random()*3.14,path=[],vu=new Set();for(const s of[1,-1]){let a=ang+(s<0?Math.PI:0),x=p.x,z=p.z;const n=Math.round(14+f*34);for(let i=0;i<n;i++){a+=JIT()*.75;a+=Math.atan2(Math.sin(ang+(s<0?Math.PI:0)-a),Math.cos(ang+(s<0?Math.PI:0)-a))*.15;x+=Math.cos(a)*.7;z+=Math.sin(a)*.7;if(x<5||z<5||x>WS-6||z>WS-6)break;path.push({x,z,w:W*(1-i/n*.75),t:.7+i/n*D0*.55})}}path.sort((a,b)=>a.t-b.t);let i=0,rt=0;const h0=H.slice(),n0=items.slice().sort(()=>JIT()),pas=n0.length/(D0*.75);let j=0;
    return(dt,t)=>{const k=smooth(0,.8,t)*(1-smooth(D0-1.5,D0+.5,t));Cata.sec=Math.max(Cata.sec,k*(.25+f*.6));Snd.gronde(k);
      while(i<path.length&&path[i].t<t){const c=path[i++],lo=[];eachIn(c.x,c.z,c.w+.7,(x,z,q,a,d)=>{const h=h0[a];if(h<SEA-.3)return;const deb=(2+f*4.5)*clamp(1.25-d/c.w),y=Math.max(h-deb,Math.min(h,SEA+.3));if(d<c.w*1.25&&y<H[a]){setH(x,z,y);if(RW[a]>0&&H[a]<RW[a]-2.5){RW[a]=-1;riverDirty=true}}},1);rocher(c.x,c.z,c.w*.95);if(hAt(c.x,c.z)>SEA)dust(c.x,h0[Math.round(c.x*G)+N*Math.round(c.z*G)]+.3,c.z,'#b9a796',3);
        for(const it of proches(c.x,c.z,c.w+.9))if(it.y<h0[Math.round(it.x*G)+N*Math.round(it.z*G)]+1.5&&DEF[it.t].float===undefined){vu.add(it);detruire(it,0,0,0,'chute')}if(i%4===0)Snd.hiss(500,.3,.1,'lowpass')}
      const fj=Math.min(n0.length,Math.max(0,t-.8)*pas);while(j<fj){const it=n0[j++],d=Math.hypot(it.x-p.x,it.z-p.z);if(d>R||!posé(it)||vu.has(it))continue;const q=DEF[it.t],pr=(1-d/R)*(.12+f*.75)*clamp(.25+hauteur(it)*.09,.2,1.15)*(q.net||q.deck?.25:q.block?.5:q.spray?.35:q.float!==undefined||q.walk||q.swim||q.fly?0:1);if(Math.random()<pr){if(!(q.fl&&Math.random()<.65&&etete(it)))detruire(it,JIT()*4,2,JIT()*4,'chute')}}
      rt-=dt;if(k>.2&&rt<0){rt=.09;secoue(p.x,p.z,R*1.2,(1.2+f*2)*k);for(let q=0;q<3;q++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*R*.8,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=hAt(x,z);if(h>SEA)puff(x,h+.2,z,h>18?'#b3a5ae':'#cbb79c',{v:1.5,vy:2,g:3,s:.32,d:1})}}
      return t>D0+1}}};

function impact(x,z,f){const eau=waterAt(x,z)>0&&hAt(x,z)<SEA-1,R=2.3+f*4.4,h=hAt(x,z),h0=H.slice();Snd.boum(.5+f*.5);Cata.sec=Math.max(Cata.sec,.5+f*1.1);Cata.feu=eau?.5:1.8;
  eachIn(x,z,R*1.7,(i,j,q,a,d)=>{const e=d/R,n=(vnoise(i*.4,j*.4,71)-.5)*.5;let y;if(e<1)y=lerp(h-R*.55*(1-e*e),h0[a],smooth(.75,1,e))+(e>.7?R*.12*smooth(.7,1,e):0);else y=h0[a]+R*.13*(1-smooth(1,1.65,e))*(1+n);y=Math.max(y,2);if(e<1)y=Math.min(y,h0[a]+R*.13);setH(i,j,y);if(RW[a]>0&&(e<1||H[a]>RW[a])){RW[a]=-1;riverDirty=true}},0);
  rocher(x,z,R*1.15);if(!eau)heat(x,z,R*.95,235);
  for(const it of proches(x,z,R*3)){const d=Math.hypot(it.x-x,it.z-z),q=loin(it,x,z,8+f*8);if(d<R*1.25||Math.random()<(1-d/(R*3))*.75/solide(it)){if(d>R*1.6&&etete(it))continue;detruire(it,q[0],7+Math.random()*6,q[1])}}
  secoue(x,z,R*8,6);const y=Math.max(h,SEA);if(eau){U.uRi.value.set(x,z,1,.9+f*2);splash(x,SEA,z,60,2+f*1.2);vapeur(x,z,10)}else{braise(x,y+.5,z,46,6+f*5);for(let i=0;i<26;i++)fumee(x+JIT()*R,y+.6,z+JIT()*R,1+f);ring(x,y+.3,z,'#f3e3cf',R,36)}
  for(let i=0;i<5+f*8;i++){const a=Math.random()*6.28,v=6+Math.random()*7;if(!eau)roches.push({x,y:y+1,z,vx:Math.cos(a)*v,vy:8+Math.random()*7,vz:Math.sin(a)*v,s:.18+Math.random()*.25,g:18,doux:1})}}

// appelé à chaque image, même hors catastrophe : refroidissement, débris, onde
function stepCata(dt,T){Cata.sec*=Math.exp(-2.6*dt);if(!Cata.on){Cata.ombre*=Math.exp(-1.2*dt);Cata.rouge*=Math.exp(-1.2*dt);Cata.feu=(Cata.feu||0)*Math.exp(-2*dt)}else if(Cata.on.t!=='volcan')Cata.rouge*=Math.exp(-dt);
  const w=U.uWe.value;if(!Cata.on||Cata.on.t!=='tsunami')w.y=Math.max(0,w.y-dt*.09);
  const r=U.uRi.value;if(r.w){r.z+=dt*9;r.w*=Math.exp(-.55*dt);if(r.w<.03)r.w=0;if(Math.random()<dt*20){const a=Math.random()*6.28,x=r.x+Math.cos(a)*r.z,z=r.y+Math.sin(a)*r.z;if(hAt(x,z)<SEA)splash(x,SEA+r.w,z,2,.7)}}
  if(Cata.on){const c=Cata.on;c.T+=dt;if(c.pas(dt,c.T))finCata()}
  else if(Cata.fini){const q=Cata.fini;if(undoS[undoS.length-1]!==q.e)Cata.fini=null;else if(!act&&!cur&&(q.t-=dt)<0){Cata.fini=null;undo()}}
  if(!Cata.on)Snd.gronde(0);
  let n=0;for(let i=roches.length-1;i>=0;i--){const q=roches[i];if(!q.fixe){q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(Math.random()<dt*24)puff(q.x,q.y,q.z,Math.random()<.5?'#ff9a35':'#857b86',{v:.4,vy:.4,g:-.3,s:q.s*.7,d:1.4});const h=Math.max(hAt(q.x,q.z),SEA);if(q.y<h&&q.vy<0){q.l=0;if(hAt(q.x,q.z)<SEA){splash(q.x,SEA,q.z,8,1);vapeur(q.x,q.z,2)}else{braise(q.x,h+.2,q.z,5,2.6);if(!q.doux&&Cata.on){heat(q.x,q.z,1+q.s,200);for(const it of proches(q.x,q.z,1.5))if(Math.random()<.6)detruire(it,JIT()*6,5,JIT()*6)}}}}
    if(q.l===0){roches.splice(i,1);continue}}
  for(const q of roches){if(n>=RMAX)break;mB.makeRotationY(T*3+q.s*9);mA.makeRotationX(T*4).multiply(mB);mA.scale(vA3.set(q.s,q.s,q.s));mA.setPosition(q.x,q.y,q.z);rocMesh.setMatrixAt(n++,mA)}rocMesh.count=n;if(n)rocMesh.instanceMatrix.needsUpdate=true;
  stepGhosts(dt,T);feu.intensity=(Cata.feu||0)*190;
  if(heatOn){heatT+=dt;heatU+=dt;const vol=Cata.on&&Cata.on.t==='volcan'&&Cata.on.T<6.1+8+Cata.on.f*7;if(heatT>.12){const k=Math.round(heatT*(vol?0:13));if(k||heatT>.4){heatT=0;if(!vol){let m=0;for(let i=0;i<HEAT.length;i++)if(HEAT[i]){const v=HEAT[i]=Math.max(0,HEAT[i]-k);if(v)m=1}if(!m)heatOn=false}}}if(heatU>.09){heatU=0;heatTex.needsUpdate=true}
    if(Math.random()<dt*10){const i=Math.random()*N*N|0;for(let k=0;k<4000;k++){const a=(i+k*37)%(N*N);if(HEAT[a]>90){fumee(a%N/G,H[a]+.2,(a/N|0)/G,.5);break}}}}
  if(Cata.on||Cata.ghosts.length||heatOn)shadowDirty=true}
