// Outils, caméra, interface et boucle principale
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
initDecor();
$('#tabs').innerHTML='<button id="tab-terre" data-tab="terre">Façonner</button>'+CATS.concat([['cata','Catastrophes']]).map(c=>`<button id="tab-${c[0]}" data-tab="${c[0]}">${c[1]}</button>`).join('');
const TOOLS=[
  ['pull','Étirer','raise','<path d="M4 26c6 0 6-12 12-12s6 12 12 12z" fill="#8fc97e"/><path d="M16 2l5 6h-3v5h-4V8h-3z" fill="#ef7b67"/><path d="M7 6v14M5 8l2-2 2 2M5 18l2 2 2-2" stroke="#33475f" stroke-width="2" fill="none"/>'],
  ['plateau','Plateau','flat','<path d="M3 26l4-13h18l4 13z" fill="#b3a5ae"/><path d="M7 13h18l1 4H6z" fill="#8fc97e"/>'],
  ['dry','Assécher','flat','<path d="M3 18h26v9H3z" fill="#d9b48a"/><path d="M16 4c5 6 5 11 0 11s-5-5 0-11z" fill="#5fc1cd"/><path d="M8 4l16 13" stroke="#ef7b67" stroke-width="3" stroke-linecap="round"/>'],
  ['raise','Élever','raise','<path d="M4 25c5 0 5-9 12-9s7 9 12 9z" fill="#8fc97e"/><path d="M16 4l5 6h-3v5h-4v-5h-3z" fill="#ef7b67"/>'],
  ['lower','Creuser','dig','<path d="M3 13h7c1 8 11 8 12 0h7v13H3z" fill="#d9b48a"/><path d="M16 17l5-6h-3V4h-4v7h-3z" fill="#ef7b67"/>'],
  ['mountain','Montagne','raise','<path d="M2 26L12 8l6 10 3-5 9 13z" fill="#a99cab"/><path d="M12 8l4 7-3-1-2 2-3-1z" fill="#fff"/>'],
  ['beach','Plage','flat','<path d="M2 18c8-6 18-6 28-2v10H2z" fill="#f2d7a2"/><path d="M2 22c4-3 6 2 10 0s6 2 10 0 6 1 8 0v5H2z" fill="#6cc9cf"/>'],
  ['river','Rivière','point','<path d="M3 5h26v22H3z" fill="#9acb7f"/><path d="M13 5c8 5-8 9 0 14 4 3 2 6 1 8h9c1-3 2-7-3-10-6-4 5-7 1-12z" fill="#5fc1cd"/>'],
  ['cave','Grotte','point','<path d="M3 27C3 6 29 6 29 27z" fill="#a99cab"/><path d="M10 27c0-13 12-13 12 0z" fill="#4c4360"/>'],
  ['snow','Enneiger','flat','<path d="M2 26L12 10l6 9 3-4 9 11z" fill="#a99cab"/><path d="M12 10l4 6 2 3 3-4 9 11h-6c-2-3-4 1-6-1s-4 2-6 0-4 1-10 1z" fill="#fff"/><path d="M24 3v8M20.500 5l7 4M27.500 5l-7 4" stroke="#4fa8c8" stroke-width="2" stroke-linecap="round"/>'],
  ['smooth','Lisser','flat','<path d="M3 24c7 0 7-8 13-8s6 8 13 8v3H3z" fill="#8fc97e"/><path d="M6 12c4-4 6 2 10-1s6 1 10-2" stroke="#ef7b67" stroke-width="3" fill="none" stroke-linecap="round"/>'],
  ['flatten','Aplanir','flat','<path d="M3 18h26v9H3z" fill="#8fc97e"/><path d="M5 12h22" stroke="#ef7b67" stroke-width="4" stroke-linecap="round"/>'],
  ['paint','Peindre','point','<path d="M4 24c4 5 15 3 14-3-1-5-7-4-8 0-1 3-3 3-6 3z" fill="#ef7b67"/><path d="M15 17L26 4l3 3-11 12z" fill="#c99a6c"/>']];
const MATS=[['Herbe','#93c67a',4],['Sable','#f1d8a6',0],['Sentier','#d6b183',1],['Roche','#ab9fac',3],['Neige','#f4f6ff',2],['Naturel','conic-gradient(#93c67a 0 33%,#f1d8a6 0 66%,#ab9fac 0)',5]];
const HINT={balade:'Clique sur un train, un manège, un bateau, un animal… pour monter à bord, ou sur le sol pour marcher.',tend:'Glisse d’un bout à l’autre, ou clique au départ puis à l’arrivée.',snow:'Peins la neige : le sol, les arbres et les toits blanchissent.',gab:'La pièce s’accroche au bout de la voie. R change de sens. Pose-la sur un rail existant pour le transformer.',net:'Glisse d’un point à l’autre, ou clique point après point : les virages et les croisements se font tout seuls. R plie dans l’autre sens.',run:'Approche-le d’une voie : il s’y pose et démarre tout seul.',rwy:'Clique ou glisse : les morceaux s’aimantent bout à bout, à la même hauteur. 3 suffisent aux petits avions, 5 aux avions de ligne.',fly:'Gare-le près d’une piste, ou au bout : il attend son tour et décolle. Les hélicoptères partent de partout.',copy:'Clique sur un élément pour en poser un autre pareil.',floors:'Clique sur un bâtiment pour changer sa hauteur, ou sur un train pour ses wagons.',pull:'Clique sur le sol, puis monte ou descends la souris pour régler la hauteur.',plateau:'Passe la souris pour former une terrasse à bords nets. La force règle sa hauteur.',dry:'Passe sur une rivière ou un haut-fond pour retirer l’eau.',raise:'Maintiens le clic pour soulever la terre. Maj pour creuser.',lower:'Maintiens le clic pour creuser. Sous le niveau de la mer, l’eau arrive.',mountain:'Maintiens pour faire pousser des crêtes, jusqu’à la neige.',beach:'Passe sur la côte pour étaler du sable, même au large.',river:'Trace du haut vers la mer : l’eau suit la pente et fait des cascades.',cave:'Clique sur un flanc de montagne, puis glisse pour prolonger le tunnel.',smooth:'Passe la main pour adoucir les reliefs.',flatten:'Le sol se met au niveau du point où tu cliques.',paint:'Choisis une matière et peins le sol.',
  block:'Clique pour poser, glisse pour aligner. Maintiens R et bouge la souris pour tourner.',spray:'Clique ou glisse pour semer. R tourne.',line:'Clique, puis glisse pour prolonger.',item:'Clique pour poser ; garde appuyé et glisse pour l’orienter. Ou maintiens R et bouge la souris.',grab:'Attrape un objet, emmène-le, relâche. Maintiens R sur un objet et bouge la souris pour le tourner.',erase:'Clique ou glisse sur les objets à retirer.'};

let steady=true;let mode={k:'sculpt',t:'raise'},tab='terre',size=6,force=.6,mat=4,rot=0,colorOf={},held=null,rnd={r:0,s:1};
const mouse={x:0,y:0,in:false,down:false,moved:0,shift:false},ray={o:new THREE.Vector3(),d:new THREE.Vector3()};
let W0=1,H0=1,dockH=215;new ResizeObserver(()=>dockH=$('#dock').offsetHeight).observe($('#dock'));
function resize(){W0=Math.max(1,innerWidth);H0=Math.max(1,innerHeight);if(!mouse.in){mouse.x=W0*.62;mouse.y=H0*.36}renderer.setSize(W0,H0,false)}addEventListener('resize',resize);resize();
function stepCam(dt){const k=1-Math.exp(-(calm?60:9)*dt);for(const a of['x','z','yaw','pitch','size'])view[a]=lerp(view[a],view['t'+a],k);
  const dk=dockH,off=document.body.classList.contains('photo')?0:Math.min(.16,dk/H0*.45),v=view.size/2,a=W0/H0,vv=a<1?v/Math.max(a,.62):v;
  cam.top=vv*(1-off*1.1);cam.bottom=-vv*(1+off*1.1);cam.left=-vv*a;cam.right=vv*a;cam.updateProjectionMatrix();
  const c=Math.cos(view.pitch);cam.position.set(view.x+Math.sin(view.yaw)*c*300,view.y+Math.sin(view.pitch)*300,view.z+Math.cos(view.yaw)*c*300);cam.lookAt(view.x,view.y,view.z);if(Cata.sec>.01&&!calm){const s=Math.min(1.4,Cata.sec)*view.size*.012,t=performance.now()/1000;cam.position.x+=Math.sin(t*47)*s;cam.position.y+=Math.sin(t*59+1)*s;cam.position.z+=Math.cos(t*53)*s}cam.updateMatrixWorld()}
function setRay(){const x=mouse.x/W0*2-1,y=1-mouse.y/H0*2;ray.o.set(x,y,-1).unproject(cam);cam.getWorldDirection(ray.d)}
const atY=(y)=>{const t=(y-ray.o.y)/ray.d.y;return{x:ray.o.x+ray.d.x*t,y,z:ray.o.z+ray.d.z*t,t}};
function rayGround(){const o=ray.o,d=ray.d,cut=Math.min(NY-2,U.uCut.value);let p=atY(cut),t=p.t,end=atY(0).t,s=.3;const f=t=>samp(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);
  if(f(t)>0){p.n=[0,1,0];return p}while(t<end&&f(t)<=0)t+=s;if(t>=end){p=atY(2);p.n=[0,1,0];return p}
  let a=t-s,b=t;for(let i=0;i<10;i++){const m=(a+b)/2;f(m)>0?b=m:a=m}p={x:o.x+d.x*a,y:o.y+d.y*a,z:o.z+d.z*a,t:a};p.n=normalAt(p.x,p.y,p.z,[0,1,0]);return p}
function rayItems(ok,maxT=1e9,list=items){let best=null;const o=ray.o,d=ray.d;for(const it of list){const e=DEF[it.t];if(!ok(it,e))continue;const c=Math.cos(it.r),s=Math.sin(it.r),X=o.x-it.x,Y=o.y-it.y-it.off,Z=o.z-it.z,O=[X*c-Z*s,Y,X*s+Z*c],V=[d.x*c-d.z*s,d.y,d.x*s+d.z*c],b=e.bb,k=it.s,m=e.block||e.dock?0:.05,lo=[b.x0*k-m,(e.net?-.1:b.y0)*k,b.z0*k-m],hi=[b.x1*k+m,b.y1*k,b.z1*k+m];
    let t0=-1e9,t1=1e9,ax=0;for(let i=0;i<3;i++){if(Math.abs(V[i])<1e-6){if(O[i]<lo[i]||O[i]>hi[i]){t0=1e9;break}continue}let a=(lo[i]-O[i])/V[i],q=(hi[i]-O[i])/V[i];if(a>q)[a,q]=[q,a];if(a>t0){t0=a;ax=i}t1=Math.min(t1,q)}
    if(t0>t1||t0>maxT||(best&&t0>=best.t))continue;if(o.y+d.y*t0>U.uCut.value+.1)continue;const n=[0,0,0];n[ax]=-Math.sign(V[ax]);best={it,t:t0,n:[n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c],x:o.x+d.x*t0,y:o.y+d.y*t0,z:o.z+d.z*t0}}return best}
// point visé : sol, eau ou construction
function cast(build){const g=rayGround();let h={...g,water:false};
  if(g.y<SEA){const p=atY(SEA);h={...p,n:[0,1,0],water:true}}
  else{const w=rwAt(g.x,g.z);if(w>g.y+.05&&w-g.y<6&&hAt(g.x,g.z)<w){const p=atY(w);h={...p,n:[0,1,0],water:true}}}
  if(build){const b=rayItems((i,e)=>e.block||e.solid!==undefined||e.dock,h.t+.05);if(b)return{...b,on:b.it,water:false}}return h}

// --- historique
const undoS=[],redoS=[];let cur=null;
const begin=()=>{cur={ch:new Map(),add:[],rem:[],mov:[]};stroke=cur.ch};
function commit(){stroke=null;if(cur&&(cur.ch.size||cur.add.length||cur.rem.length||cur.mov.length)){undoS.push(cur);let n=0;for(let i=undoS.length-1;i>=0;i--){n+=undoS[i].ch.size;if((n>320||undoS.length-i>60)&&i<undoS.length-1){undoS.splice(0,i+1);break}}redoS.length=0;saveSoon()}cur=null;btns()}
const st8=i=>i.home?{t:i.t,...i.home,st:i.st}:{t:i.t,...(i.e?{e:i.e}:{}),...(DEF[i.t].net?{c:i.c}:{}),x:i.x,y:i.ty??i.y,z:i.z,r:i.r,st:i.st};
function restate(it,s){removeItem(it,false);Object.assign(it,s,{off:0,tx:0,tz:0,tw:0,fall:false,ty:undefined,gx:undefined,hx:undefined,lp:0,sub:null});addItem(it,true);it.vq=3}
function flip(from,to){if(cur||!from.length)return;finTrace();finTend();const e=from.pop();stroke=null;if(heatOn)froid();
  const back=from===undoS;for(const it of back?e.add:e.rem)removeItem(it);
  if(e.ch.size){for(const[k,c]of e.ch){const n=grab(k%NC,k/NC|0);copyChunk(k%NC,k/NC|0,c,true);e.ch.set(k,n);const w=CS/G,a=(k%NC)*w,b=(k/NC|0)*w;touch(a,b,a+w-.5,b+w-.5)}riverDirty=paintDirty=true;flushTerrain();resettle(0,0,WS,WS)}
  for(const it of back?e.rem:e.add){Object.assign(it,it.home||{},{q:0,off:0,tx:0,tz:0,tw:0,fall:false,sub:null});if(it.slot>=0){active.delete(it);pDel(it)}addItem(it,true);it.vq=4}
  for(const m of e.mov)restate(m.it,back?m.a:m.b);to.push(e);Snd.pop();saveSoon();btns()}
const undo=()=>flip(undoS,redoS),redo=()=>flip(redoS,undoS),btns=()=>{$('#undo').disabled=!undoS.length;$('#redo').disabled=!redoS.length};

// --- pose d'objets
function newHeld(t){if(held){active.delete(held);pDel(held);held=null}if(!t)return;reroll(t);const d=DEF[t];pool(t);held=mkItem({t,x:Hand.pos.x,y:Hand.pos.y,z:Hand.pos.z,r:rot,c:colorOf[baseOf(t)]??d.c??0,ds:.01,held:true});held.s=d.rnd?rnd.s:1;pAdd(held)}
function reroll(t){const d=DEF[t];rnd=d.rnd?{r:Math.random()*6.28,s:.82+Math.random()*.4}:{r:0,s:1}}
const curR=d=>d.block||d.snap||d.net?Math.round(rot/HP)*HP:rot+(d.rnd?rnd.r:0);
function blockAt(d,r,x,z,y){const[w,,l]=bdim(d,r),x0=Math.round(x-w/2),z0=Math.round(z-l/2);return{x:x0+w/2,z:z0+l/2,y:Math.round(y*2)/2,r,st:false}}
function aim(t,lockY){const d=DEF[t],r=curR(d);pool(t);if(d.gab)return aimGab(d,cast(true));if(d.tend){const h=visT();return{x:h.x,y:h.y,z:h.z,r:rot,st:false}}if(d.net){const v=viseVoie(t),X=v.x*2+1,Z=v.z*2+1,q=v.q,w=waterAt(X,Z);return{x:X,z:Z,y:(q?q.y:v.mag?v.mag.y:Math.max(hAt(X,Z),w>0?w+.75:0))+.06,r:Math.round(rot/HP)*HP,st:false,mag:q||v.mag}}if(d.run&&aimant){const m=aimRoule(d,r);if(m)return m}
  if(d.block){if(lockY!==undefined){const p=atY(lockY);return{...blockAt(d,r,p.x,p.z,lockY),st:false}}
    const h=cast(true);if(h.on&&DEF[h.on.t].block){const n=h.n,[w,,l]=bdim(d,r);if(n[1]>.5)return blockAt(d,r,h.x,h.z,h.on.y+DEF[h.on.t].block[1]/2);if(n[1]<-.5)return blockAt(d,r,h.x,h.z,h.on.y-d.block[1]/2);
      return blockAt(d,r,h.x+Math.round(n[0])*(w/2+.02),h.z+Math.round(n[2])*(l/2+.02),h.on.y+Math.floor((h.y-h.on.y)*2+.01)/2*(d.block[1]<DEF[h.on.t].block[1]?1:0))}
    return blockAt(d,r,h.x,h.z,h.water?h.y+.15:h.on?h.y:Math.floor(h.y*2+.35)/2)}
  const h=cast(true);let{x,y,z}=h,st=false;
  if(aimant){const m=d.deck?aimPiste(t,r,x,z):d.stop?aimQuai(t,x,z):null;if(m){m.x=clamp(m.x,2,WS-3);m.z=clamp(m.z,2,WS-3);if(d.deck)m.st=surPilotis({t,...m});return m}}
  if(d.run){const q=voieProche(d.run,x,z,undefined,2.2);if(q&&Math.abs(q.y-y)<2.5){const a=liens(q)&5?0:HP;return{x:q.x,y:q.y+.08,z:q.z,r:a+(Math.cos(r-a)<-.01?Math.PI:0),st}}}
  x=clamp(x,2,WS-3);z=clamp(z,2,WS-3);
  if(d.snap){x=Math.round(x);z=Math.round(z);if(!h.on&&!h.water)y=groundAt(x,h.y,z)}
  if(d.dock){y=h.on&&DEF[h.on.t].dock?h.on.y:Math.max(SEA+DOCK,h.water?h.y+.8:Math.ceil(y*2)/2);return{x,y,z,r,st}}
  if(h.on){const o=DEF[h.on.t];y=o.block?h.y:h.on.y+(o.solid||0);if(o.block&&h.n[1]<.5)y=h.on.y+o.block[1]/2}
  else if(d.float!==undefined)y=h.water?h.y+d.float:y+(d.swim?0:.25);
  else if(h.water&&!(d.wet&&h.y-hAt(x,z)<1.6)){st=!d.hover;y+=d.hover?0:.9}else if(h.water)y=hAt(x,z);
  if(d.deck)st=surPilotis({t,x,y,z,r});
  return{x,y:y+(d.hover||0),z,r,st}}
function drop(p,i=0,t=mode.t){const d=DEF[t],it=mkItem({t,x:p.x,y:p.y,z:p.z,r:p.r,s:d.rnd?rnd.s:1,c:colorOf[baseOf(t)]??d.c??0,st:p.st});
  if(d.block&&(!freeFor(it)||p.y<0))return null;
  addItem(it,true);const from=held&&i===0?Math.max(1.4,held.y-it.y):2.2+Math.random()*.5;it.off=Math.min(from,5);it.fall=true;it.delay=i*.03;auSol(it,d);if(held&&i===0){it.tx=held.tx;it.tz=held.tz}else{it.tx=(Math.random()-.5)*.3;it.tz=(Math.random()-.5)*.3}writeM(it);
  cur.add.push(it);Hand.open=1;reroll(t);if(held){held.ds=.01;held.s=d.rnd?rnd.s:1}return it}

let act=null; // action en cours
function down(){Snd.init();if(Snd.ctx&&Snd.ctx.state==='suspended')Snd.ctx.resume();$$('.pop').forEach(p=>p.hidden=true);if(act||Cata.on)return;if(mode.k==='cata'){lanceCata(mode.t,cast(),force);return}mouse.down=true;mouse.moved=0;begin();
  if(mode.k==='balade'){const it=choixBal(),h=cast();embarque(it,{x:h.x,y:h.water?h.y:hAt(h.x,h.z)>h.y+1?h.y:hAt(h.x,h.z),z:h.z});return}
  if(mode.k==='sculpt'){const h=cast(),t=mode.t;act={k:'sculpt',t,p:{x:h.x,y:h.y,z:h.z},mx:mouse.x,my:mouse.y,y0:h.water&&t!=='river'?Math.max(SEA-.8,hAt(h.x,h.z)):h.y,mat,T:0,dep:.5+force};
    if(t==='pull'){act.hs=heights(h,size);act.sy=mouse.y;act.dy=0;act.p.y=hAt(h.x,h.z)}if(t==='plateau')act.top=hAt(h.x,h.z)+.8+force*7;
    if(t==='cave'){const l=Math.hypot(h.n[0],h.n[2]);let ix=-h.n[0]/l,iz=-h.n[2]/l;if(l<.5){ix=-Math.sin(view.yaw);iz=-Math.cos(view.yaw)}const r=Math.max(1.7,size*.42);act.r=r;act.fl=Math.max(SEA-1.8,h.y-r*.35);act.tip={x:h.x,z:h.z};act.go={x:h.x+ix*r*2.6,z:h.z+iz*r*2.6}}}
  else if(mode.k==='place'&&DEF[mode.t].net)act=debutVoie(mode.t);
  else if(mode.k==='place'&&DEF[mode.t].tend)act=debutTend(mode.t);
  else if(mode.k==='place'&&DEF[mode.t].gab){const d=DEF[mode.t],p=aim(mode.t);act={k:'gab'};if(p.bad){Snd.pop();shake=.3}else poserGab(d,p)}
  else if(mode.k==='copy'){const b=pickAny();act={k:'copy'};if(b){const t=DEF[b.it.t].nk||b.it.t,B=baseOf(t);if(DEF[t].tint)colorOf[B]=b.it.c;rot=b.it.r;nOf[B]=flOf(t);Snd.ui();setTab(DEF[B].cat);setMode({k:'place',t})}}
  else if(mode.k==='floors'){const b=pickAny(i=>DEF[i.t].fl);act={k:'floors'};if(b)etager(b.it,(mouse.shift?-1:1)*sensFl)}
  else if(mode.k==='place'){const d=DEF[mode.t],p=aim(mode.t),it=drop(p);act={k:'place',last:p,y:p.y,y0:p.y,d,it,lx:p.axe,dir:p.axe===undefined?0:1,suite:[]};if(!it){Snd.pop();shake=.3}}
  else if(mode.k==='grab'){const b=pickAny(i=>!DEF[i.t]||!DEF[i.t].net&&!DEF[i.t].tend);act={k:'grab',it:null};if(b){const it=b.it;act.it=it;act.a=st8(it);removeItem(it,false);it.held=true;it.lp=0;it.fall=false;it.delay=0;it.off=0;pAdd(it);rot=it.r;Snd.pop();setMode({k:'grab',t:it.t},true)}}
  else if(mode.k==='erase'){act={k:'erase'};eraseAt()}}
let clic='',shake=0,sensFl=1;const nOf={};
// ajoute ou retire un étage (ou un wagon) à un élément posé
function etager(it,s){const d=DEF[it.t],B=baseOf(it.t),n=clamp(flOf(it.t)+s,d.fl[0],d.fl[1]);if(n===flOf(it.t)){Snd.pop();it.vq=2;active.add(it);return}const a=st8(it),b={...a,t:vk(B,n)};ensureDef(b.t);restate(it,b);it.vq=5;cur.mov.push({it,a,b});
  const h=DEF[it.t].bb.y1;for(let i=0;i<10;i++)puff(it.x+JIT()*3,it.y+h*.8,it.z+JIT()*3,'#fbf3e4',{v:2,s:.22,g:2});Snd.block(it.y+n*.7)}
const pickAny=f=>{const l=items.concat(roulants.filter(w=>w.own));for(const i of items)if(i.sat&&DEF[i.t].tend)for(const s of i.sat)if(!s.cache&&POOL[s.t].d.bb&&(!f||f(i)))l.push(s);const b=rayItems((i,e)=>i.own||!f||f(i,e),rayGround().t+1.2,l);if(b&&b.it.own)b.it=b.it.own;return b};
const auSol=(it,d)=>{if(!d.flat||!cur)return;if(d.deck){const[a,b]=demi(d,it.r);levelRect(it.x,it.z,a+.2,b+.2,0,it.y,2,14,it.st?0:4);return}if(it.st)return;const b=d.bb,h=hAt(it.x,it.z);if(Math.abs(h-it.y)>1.6||waterAt(it.x,it.z)>0)return;const c=Math.cos(it.r),s=Math.sin(it.r),X=(b.x0+b.x1)/2,Z=(b.z0+b.z1)/2;levelRect(it.x+X*c+Z*s,it.z-X*s+Z*c,(b.x1-b.x0)/2+.15,(b.z1-b.z0)/2+.15,it.r,it.y,1.5)};
function eraseAt(){const b=pickAny();if(b&&!cur.add.includes(b.it)){const it=b.it;cur.rem.push(it);removeItem(it);if(DEF[it.t].vide)DEF[it.t].vide(it);Snd.pop();for(let i=0;i<9;i++)puff(it.x,it.y+.6,it.z,i%2?'#ffffff':'#ffd9c9',{v:2.2,s:.24,g:1})}}
function up(){if(!act)return;mouse.down=false;const a=act;act=null;Snd.sculpt(0);
  if(a.or&&a.it.slot>=0){const i=a.it,r=i.r;i.r=a.r0;removeItem(i,false);i.r=r;addItem(i,true);auSol(i,a.d);if(!a.d.rnd)rot=r}
  if(a.k==='place'&&a.it&&a.it.t==='seuil'&&a.suite.length>1){const e=a.suite[a.suite.length-1],i=cur.add.indexOf(e);if(i>=0){const p=a.suite[a.suite.length-2];removeItem(e,false);const n=mkItem({t:'seuil',x:e.x,y:e.y,z:e.z,r:Math.atan2(-(p.z-e.z),p.x-e.x),st:e.st});addItem(n,true);n.vq=4;cur.add[i]=n}}
  if(a.k==='net')finVoie(a);if(a.k==='tend')finTendu(a);
  if(a.k==='grab'&&a.it){const it=a.it,p=aim(it.t);it.r=p.r;active.delete(it);pDel(it);it.held=false;let s={x:p.x,y:p.y,z:p.z,r:p.r,st:p.st};const d=DEF[it.t];if(d.block&&!freeFor(Object.assign(it,s)))s=a.a;
    const hy=it.hy||s.y+2;Object.assign(it,s,{ty:undefined,hx:undefined,gx:undefined,tx:it.tx,vy:0,q:0,vq:0,ds:1,sub:null});addItem(it,true);it.off=clamp(hy-s.y,.6,6);it.fall=true;auSol(it,d);cur.mov.push({it,a:a.a,b:s});Hand.open=1;mode={k:'grab'}}
  if(a.k==='sculpt'||(cur&&cur.ch.size))resettle(0,0,WS,WS);commit()}
const JIT=()=>(Math.random()-.5);
function hold(dt){if(!act)return;const a=act;
  if(a.k==='sculpt'){let t=a.t;if(mouse.shift)t=t==='raise'||t==='mountain'?'lower':t==='lower'?'raise':t;const k=dt*(.35+force*1.5),r=size;
    if(t==='cave'){if(mouse.moved>6){const p=atY(a.fl+a.r*.5);a.go={x:p.x,z:p.z}}const dx=a.go.x-a.tip.x,dz=a.go.z-a.tip.z,l=Math.hypot(dx,dz),m=Math.min(l,dt*(5+force*9));if(l>.05||!a.once){a.once=1;if(l>0){a.tip.x+=dx/l*m;a.tip.z+=dz/l*m}Sculpt.carve({x:a.tip.x,y:a.fl+a.r*.55,z:a.tip.z},a.r,a.fl);Snd.sculpt(1);dust(a.tip.x,a.fl+1,a.tip.z,'#b7a8ae',1)}else Snd.sculpt(0);a.p={x:a.tip.x,y:a.fl+a.r*.5,z:a.tip.z}}
    else if(t==='pull'){a.dy=clamp((a.sy-mouse.y)*(cam.top-cam.bottom)/H0/Math.cos(view.pitch),-34,34);if(Math.abs(a.dy-(a.od||0))>.02){Sculpt.pull(a.p,r,k,a);a.od=a.dy;Snd.sculpt(1)}else Snd.sculpt(0)}
    else{if(['plateau','raise','lower','mountain','beach','flatten'].includes(t)){if(mouse.x!==a.mx||mouse.y!==a.my){const p=atY(a.y0),q=a.q0||(a.q0=atOld(a.mx,a.my,a.y0));a.p.x+=p.x-q.x;a.p.z+=p.z-q.z;a.q0=p;a.mx=mouse.x;a.my=mouse.y}else a.q0=atY(a.y0);a.p.y=hAt(a.p.x,a.p.z)}else{const h=cast(),e=1-Math.exp(-dt*(steady?7:60));a.p={x:lerp(a.p.x,h.x,e),y:h.y,z:lerp(a.p.z,h.z,e)}}
      const p=a.p,l=a.lp||p,n=Math.min(24,Math.max(1,Math.ceil(Math.hypot(p.x-l.x,p.z-l.z)/(r*.3))));for(let i=1;i<=n;i++)Sculpt[t]({x:lerp(l.x,p.x,i/n),z:lerp(l.z,p.z,i/n)},t==='river'?r*.5:r,t==='river'||t==='paint'||t==='snow'?k:k/n,a);a.lp={...p};
      Snd.sculpt(t==='river'?2:1);const w=waterAt(p.x,p.z);if(w>0)Math.random()<.5&&splash(p.x+JIT()*r,w,p.z+JIT()*r,1,.7);else if(t!=='paint'||Math.random()<.3)dust(p.x+JIT()*r*1.2,hAt(p.x,p.z),p.z+JIT()*r*1.2,p.y<SEA+2.5?'#f3dfb5':p.y>25?'#ffffff':p.y>18?'#c0b3ba':'#b9d99a',1)}
    a.T+=dt;if(a.T>.12){a.T=0;resettle(a.p.x-r-3,a.p.z-r-3,a.p.x+r+3,a.p.z+r+3)}}
  else if(a.k==='place'){const d=a.d;if(mouse.moved<5)return;
    if(d.block){ // murs droits : on suit un axe, et on tourne à angle droit si la souris s'écarte franchement
      const p=aim(mode.t,a.y),[w,,l]=bdim(d,p.r),D2=[p.x-a.last.x,p.z-a.last.z],S=[w,l];if(!a.ax){if(Math.abs(D2[0])<w&&Math.abs(D2[1])<l)return;a.ax=Math.abs(D2[0])/w>=Math.abs(D2[1])/l?'x':'z'}
      let c=0;for(let turn=0;turn<2;turn++){const i=a.ax==='x'?0:1,n=Math.min(40,Math.floor(Math.abs(D2[i])/S[i]+.01)),g=Math.sign(D2[i]);for(let k=0;k<n;k++){a.last={...a.last,[a.ax]:a.last[a.ax]+g*S[i]};if(drop(blockAt(d,p.r,a.last.x,a.last.z,a.y),c))c++}
        if(Math.abs(D2[1-i])>=S[1-i]*2)a.ax=i?'x':'z';else break}}
    else if(d.line){const G4=d.snap>3,p=G4?atY(a.y):aim(mode.t),dx=p.x-a.last.x,dz=p.z-a.last.z,X=G4&&a.lx!==undefined?a.lx:Math.abs(dx)>Math.abs(dz),n=Math.min(12,Math.floor((X?Math.abs(dx):Math.abs(dz))/d.snap+.25));if(n)a.lx=X;if(n&&a.it&&mode.t==='seuil'&&!a.dir){a.dir=1;removeItem(a.it,false);a.it.r=X?(dx>0?0:Math.PI):(dz>0?-HP:HP);a.it.st=surPilotis(a.it);addItem(a.it,true);auSol(a.it,d)}if(n&&a.it&&!a.dir){a.dir=1;const r=X===!d.dock?0:HP;if(Math.abs(Math.sin(a.it.r-r))>.5){removeItem(a.it,false);a.it.r=r;addItem(a.it,true);auSol(a.it,d)}}for(let i=0;i<n;i++){const q={x:a.last.x+(X?Math.sign(dx)*d.snap:0),z:a.last.z+(X?0:Math.sign(dz)*d.snap),r:X===!d.dock?0:HP,st:false};q.y=d.dock?a.y:waterAt(q.x,q.z)>0?waterAt(q.x,q.z)+.9:groundAt(q.x,a.last.y+.8,q.z);q.st=!d.dock&&waterAt(q.x,q.z)>0;if(d.flat){const w=waterAt(q.x,q.z);q.y=a.y;q.st=hAt(q.x,q.z)<q.y-1.6}
        if(d.deck){const u=mode.t==='seuil'?'piste':mode.t,[A,B]=demi(DEF[u],q.r);q.st=surPilotis({t:u,...q});a.last=q;if(q.x<3||q.z<3||q.x>WS-4||q.z>WS-4)continue;if(!items.some(o=>DEF[o.t].deck&&(()=>{const[c,e]=demi(DEF[o.t],o.r),l=X?Math.abs(o.x-q.x):Math.abs(o.z-q.z),v=X?Math.abs(o.z-q.z):Math.abs(o.x-q.x);return v<(X?B+e:A+c)-.1&&(l<.3||l<(X?A+c:B+e)-.1&&!(d.rwy&&DEF[o.t].rwy&&v<.3))})())){const k=drop(q,i,u);if(k)a.suite.push(k)}continue}
        if(!items.some(o=>o.t===mode.t&&Math.hypot(o.x-q.x,o.z-q.z)<d.snap*.45&&Math.abs(o.y-q.y)<.6))drop(q,i);a.last=q}if(n){rot=a.last.r}}
    else if(d.spray){const p=aim(mode.t),g=(d.foot||.6)*2+1;if(Math.hypot(p.x-a.last.x,p.z-a.last.z)>g){drop(p);a.last=p}}
    else if(a.it&&!d.run&&!d.stop&&mouse.moved>14){const i=a.it,p=atY(i.y),x=p.x-i.x,z=p.z-i.z;if(Math.hypot(x,z)>1.3){const nez=d.fly||d.float!==undefined||d.walk||d.swim;let r=nez?Math.atan2(-z,x):Math.atan2(x,z);if(pasDe(d))r=Math.round(r/HP)*HP;if(!a.or){a.or=1;a.r0=i.r}i.r=r;writeM(i);if(i.sub){i.sub.r=r;writeM(i.sub)}}}}
  else if(a.k==='erase')eraseAt()}
const atOld=(mx,my,y)=>{const x=mouse.x,z=mouse.y;mouse.x=mx;mouse.y=my;setRay();const p=atY(y);mouse.x=x;mouse.y=z;setRay();return p};
const dust=(x,y,z,c,n)=>{for(let i=0;i<n;i++)if(Math.random()<.6)puff(x,y+.2,z,c,{v:2.4,vy:2.6,g:7,s:.26})};

// --- anneau du pinceau et empreinte
const RN=72,brush=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthTest:false,side:THREE.DoubleSide}));brush.renderOrder=9;brush.frustumCulled=false;scene.add(brush);
{const ix=[];for(let i=0;i<RN;i++){const a=i*2,b=((i+1)%RN)*2;ix.push(a,b,a+1,a+1,b,b+1)}brush.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RN*6),3));brush.geometry.setIndex(ix)}
function drawBrush(x,y,z,r,flat){const p=brush.geometry.attributes.position,w=view.size*.0032;for(let i=0;i<RN;i++){const a=i/RN*6.2832,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<2;k++){const q=r+(k?w:-w),X=x+c*q,Z=z+s*q;p.setXYZ(i*2+k,X,flat?y:Math.max(hAt(X,Z),waterAt(X,Z))+.12,Z)}}p.needsUpdate=true}
const foot=new THREE.Mesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.26,depthWrite:false})),footE=new THREE.LineSegments(new THREE.EdgesGeometry(foot.geometry),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.9}));foot.add(footE);foot.renderOrder=5;scene.add(foot);

// --- mouettes, poissons, lucioles
const gulls=Array.from({length:7},(_,i)=>{const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#8899aa',emissiveIntensity:.25,side:THREE.DoubleSide}),b=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6).scale(1,.8,2.4),m);g.add(b);const w=[-1,1].map(s=>{const q=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.3,0,0,.25,s*.8,.12,-.1,s*.8,.12,-.1,0,0,.25,s*1.45,0,.3],3)),m);q.geometry.computeVertexNormals();q.castShadow=true;g.add(q);return q});scene.add(g);return{g,w,i,r:16+i*4.5,s:.16+i%3*.03,h:29+i%4*2.2,o:i*1.7}});
const fish=mkItem({t:'_fishjump',ds:0});pAdd(fish);let fishT=4,fu=-1;
function ambient(dt,T){for(const b of gulls){const a=T*b.s+b.o,x=MID+Math.cos(a)*b.r*1.3+Math.sin(T*.07+b.o)*9,z=MID+Math.sin(a)*b.r;b.g.position.set(x,b.h+Math.sin(T*.5+b.o)*1.2,z);b.g.rotation.set(0,-a,Math.sin(T*.4+b.o)*.12-.2);const f=Math.sin(T*6+b.o)*smooth(-.2,.6,Math.sin(T*.6+b.o));b.w[0].rotation.z=-f*.55;b.w[1].rotation.z=f*.55;b.g.visible=U.uNight.value<.7&&U.uCut.value>90}
  if(fu<0){fishT-=dt;if(fishT<0){const a=Math.random()*6.28,r=22+Math.random()*28,x=MID+Math.cos(a)*r,z=MID+Math.sin(a)*r;if(hAt(x,z)<SEA-2.2){fu=0;fish.x=x;fish.z=z;fish.r=Math.random()*6.28;splash(x,SEA,z,7,.7);fishT=2+Math.random()*5}}}
  else{fu+=dt/.9;fish.ds=fu<1?1:0;fish.y=SEA-.2+Math.sin(fu*Math.PI)*1.9;fish.tz=Math.cos(fu*Math.PI)*1.1;fish.x+=Math.cos(fish.r)*dt*2.4;fish.z-=Math.sin(fish.r)*dt*2.4;if(fu>=1){fu=-1;splash(fish.x,SEA,fish.z,9,.8)}writeM(fish)}
  if(U.uNight.value>.55&&Math.random()<dt*9){const x=20+Math.random()*72,z=20+Math.random()*72,h=hAt(x,z);if(h>SEA+2.5&&h<24)puff(x,h+.6+Math.random()*1.5,z,'#fff6a0',{v:.7,vy:.35,g:-.1,s:.12,d:.3,dr:.1})}}

// --- interface
const thumbs={};let tq=[],tR=null;
function thumb(k){const d=DEF[k];if(!tR){const c=document.createElement('canvas');tR=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});tR.setSize(168,136,false);tR.sc=new THREE.Scene();const l=new THREE.DirectionalLight('#fff4e0',2.6);l.position.set(1.2,3,2.4);tR.sc.add(new THREE.HemisphereLight('#e8f2ff','#d8c4ae',2),l);tR.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100)}
  const p=pool(k),g=entier(p.geo),col=palCol[colorOf[baseOf(k)]??d.c??0];g.setAttribute('iTint',new THREE.InstancedBufferAttribute(new Float32Array([col.r,col.g,col.b]),3));const G=new THREE.Group(),m=new THREE.InstancedMesh(g,itemMat,1);m.setMatrixAt(0,new THREE.Matrix4());m.frustumCulled=false;G.add(m);
  if(p.part){const q=entier(p.part.geo);q.setAttribute('iTint',g.attributes.iTint);const w=new THREE.InstancedMesh(q,itemMat,1);w.setMatrixAt(0,new THREE.Matrix4().makeRotationZ(.5).setPosition(...d.part.at));w.frustumCulled=false;G.add(w)}
  let S0=null;if(d.sats&&d.anim){const it=mkItem({t:k,x:0,y:0,z:0,ph:1});it.sat=[];for(const[t,o]of d.sats(it))satN(it,t,o);for(let i=0;i<3;i++)d.anim(it,3.3+i*.05,.05);S0=[];for(const s of it.sat){if(s.cache)continue;const P=POOL[s.t],q=entier(P.geo),cl=palCol[s.c]||palCol[0],M=new THREE.Matrix4();matP(s,M);q.setAttribute('iTint',new THREE.InstancedBufferAttribute(new Float32Array([cl.r,cl.g,cl.b]),3));const w=new THREE.InstancedMesh(q,itemMat,1);w.setMatrixAt(0,M);w.frustumCulled=false;G.add(w);S0.push([M.elements[12],M.elements[13],M.elements[14]])}for(const s of it.sat)pDel(s)}
  tR.sc.add(G);let b=d.bb;if(p.part){const q=p.part.geo.boundingBox,[X,Y,Z]=d.part.at;b={x0:Math.min(b.x0,X+q.min.x),x1:Math.max(b.x1,X+q.max.x),y0:Math.min(b.y0,Y+q.min.y),y1:Math.max(b.y1,Y+q.max.y),z0:Math.min(b.z0,Z+q.min.z),z1:Math.max(b.z1,Z+q.max.z)}}if(S0&&S0.length)b={x0:Math.min(b.x0,...S0.map(q=>q[0]-.4)),x1:Math.max(b.x1,...S0.map(q=>q[0]+.4)),y0:b.y0,y1:Math.max(b.y1,...S0.map(q=>q[1]+.3)),z0:Math.min(b.z0,...S0.map(q=>q[2]-.4)),z1:Math.max(b.z1,...S0.map(q=>q[2]+.4))};const y0=d.dock?-1.3:b.y0,cx=(b.x0+b.x1)/2,cy=(y0+b.y1)/2,cz=(b.z0+b.z1)/2,c=tR.cam;c.position.set(cx+12,cy+10,cz+15);c.lookAt(cx,cy,cz);c.updateMatrixWorld();let mx=0,my=0;const v=new THREE.Vector3();for(let i=0;i<8;i++){v.set(i&1?b.x0:b.x1,i&2?y0:b.y1,i&4?b.z0:b.z1).applyMatrix4(c.matrixWorldInverse);mx=Math.max(mx,Math.abs(v.x));my=Math.max(my,Math.abs(v.y))}
  const s=Math.max(mx/168,my/136)*1.08;c.left=-s*168;c.right=s*168;c.top=s*136;c.bottom=-s*136;c.updateProjectionMatrix();const n=U.uNight.value,u=U.uCut.value;U.uNight.value=0;U.uCut.value=99;tR.render(tR.sc,c);U.uNight.value=n;U.uCut.value=u;tR.sc.remove(G);g.dispose();return thumbs[k]=tR.domElement.toDataURL()}
const ordre=d=>d.net?3:d.gab||d.deck?2:d.run==='rail'||d.run&&d.cat==='rues'?1:0;
function setTab(t){tab=t;$$('#tabs [data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));const tr=$('#tray');tq=[];
  if(t==='terre')tr.innerHTML=TOOLS.map(q=>`<button class="tile tool" id="t-${q[0]}" data-tool="${q[0]}"><svg viewBox="0 0 32 32" aria-hidden="true">${q[3]}</svg><span>${q[1]}</span></button>`).join('');
  else if(t==='cata')tr.innerHTML=Object.entries(CATA).map(([k,q])=>`<button class="tile tool" id="c-${k}" data-cata="${k}"><svg viewBox="0 0 32 32" aria-hidden="true">${q[1]}</svg><span>${q[0]}</span></button>`).join('');
  else{const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),f=t==='?'?n($('#find').value.trim()):'',L=Object.values(DEF).filter(d=>t==='?'?d.cat&&((n(d.n)+' '+tagDe(d)).includes(f)||n((CATS.find(c=>c[0]===d.cat)||[])[1]||'').includes(f)):d.cat===t);if(t!=='?')L.sort((a,b)=>ordre(b)-ordre(a));if(!L.length)tr.innerHTML='<p class="rien">Rien à ce nom. Essaie « train », « bateau » ou « toit ».</p>';else tr.innerHTML=L.map(d=>`<button class="tile" id="i-${d.k}" data-item="${d.k}"><img alt="" ${thumbs[d.k]?`src="${thumbs[d.k]}"`:''}><span>${d.n}</span></button>`).join('');tq=L.filter(d=>!thumbs[d.k]).map(d=>d.k)}tr.scrollLeft=tr.scrollTop=0}
function setMode(m,keep){mode=m;if(!keep){finTrace();finTend();newHeld(m.k==='place'?m.t:null)}
  if(m.k==='sculpt'&&tab!=='terre')setTab('terre');
  $$('#tray .tile').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.tool===m.t&&m.k==='sculpt')||(b.dataset.cata===m.t&&m.k==='cata')||(b.dataset.item===(m.t&&DEF[m.t]&&baseOf(m.t))&&m.k==='place')));
  for(const[q,k]of[['#bal','balade'],['#grab','grab'],['#copy','copy'],['#floors','floors'],['#erase','erase']])$(q).setAttribute('aria-pressed',m.k===k);const fd=m.k==='place'&&DEF[m.t].fl;$('#o-fl').hidden=!fd;if(fd){$('#l-fl').textContent=DEF[m.t].flN||'Étages';$('#n-fl').textContent=flOf(m.t);$('#flm').disabled=flOf(m.t)<=fd[0];$('#flp').disabled=flOf(m.t)>=fd[1]}$('#o-sens').hidden=m.k!=='floors';
  const d=m.k==='place'&&DEF[m.t],s=m.k==='sculpt';$('#o-size').hidden=!s;$('#o-rep').hidden=m.k!=='cata';$('#o-force').hidden=m.k!=='cata'&&!s||['paint','pull','dry','smooth','snow'].includes(m.t);$('#o-edge').hidden=!s||['river','cave','mountain'].includes(m.t);$('#o-steady').hidden=!s||!['river','paint','smooth','dry','snow'].includes(m.t);$('#l-force').textContent=m.t==='river'?'Profondeur':m.t==='plateau'?'Hauteur':m.k==='cata'?'Puissance':'Force';$('#l-size').textContent=m.t==='river'?'Largeur':'Taille';$('#o-mat').hidden=!(s&&m.t==='paint');$('#o-col').hidden=!(d&&d.tint);$('#o-rot').hidden=!(d||m.k==='grab');$('#o-mag').hidden=!(d&&(d.net||d.deck||d.stop||d.gab||d.run));
  if(d&&d.tint)$$('#cols button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(colorOf[baseOf(m.t)]??d.c??0)));
  $('#hint').textContent=m.k==='cata'?CATA[m.t][2]:s?HINT[m.t]:d?HINT[d.tend?'tend':d.gab?'gab':d.net?'net':d.run?'run':d.rwy?'rwy':d.fly?'fly':d.block?'block':d.line?'line':d.spray?'spray':'item']:HINT[m.k]}
const changeN=s=>{const d=mode.k==='place'&&DEF[mode.t];if(!d||!d.fl)return;const B=baseOf(mode.t),n=clamp(flOf(mode.t)+s,d.fl[0],d.fl[1]);if(n===flOf(mode.t))return;nOf[B]=n;const t=vk(B,n);ensureDef(t);Snd.block(SEA+n*.7);setMode({k:'place',t})};
// R + souris : fait pivoter la pièce tenue, ou l'objet sous la main
let tour=null;
const pasDe=d=>d.block||d.snap||d.net||d.gab||d.stop;
function debutTour(){if(mode.k==='place'&&DEF[mode.t].net){turn(1);return}if(tour||Cata.on||mode.k==='sculpt'||mode.k==='cata')return;const tenu=mode.k==='place'||act&&act.it;let it=null;if(!tenu){const b=pickAny(i=>!DEF[i.t].net&&!DEF[i.t].tend);if(!b||b.it.home||act)return;it=b.it}tour={x:mouse.x,mv:0,r0:it?it.r:rot,it,a:it&&st8(it),q:0}}
function bougeTour(x){const t=tour,dx=x-t.x;t.mv=Math.max(t.mv,Math.abs(dx));if(t.mv<6)return;const k=dx*.012,q=Math.round(k/HP);if(!t.it){rot=t.r0+k;if(act&&act.it)act.it.r=curR(DEF[act.it.t])}else if(!t.it.rt){t.it.r=pasDe(DEF[t.it.t])?t.r0+q*HP:t.r0+k;writeM(t.it);if(t.it.sub){t.it.sub.r=t.it.r;writeM(t.it.sub)}}if(q!==t.q){t.q=q;Snd.ui()}}
function finTour(){const t=tour;tour=null;if(!t)return;if(!t.it){if(t.mv<6)turn(1);else if(pasDe(DEF[mode.t]||{}))rot=Math.round(rot/HP)*HP;return}
  if(t.it.slot<0||act)return;const d=DEF[t.it.t],r=t.it.rt?t.r0+Math.PI:t.mv<6?t.r0+(pasDe(d)||d.flat?HP:Math.PI/8):t.it.r;pivote(t.it,t.a,r)}
function pivote(it,a,r){if(Cata.on)return;const d=DEF[it.t];it.r=a.r;begin();let b={...a,r};removeItem(it,false);
  if(d.block){Object.assign(b,blockAt(d,r,a.x,a.z,a.y),{st:a.st});if(!freeFor({...it,...b})){b=a;Snd.pop()}}
  restate(it,b);if(b!==a){auSol(it,d);cur.mov.push({it,a,b});Snd.ui()}commit()}
function turn(k){const d=DEF[mode.t];rot+=(d&&(d.block||d.snap||d.net||d.flat)?HP:Math.PI/8)*k;if(act&&act.it)act.it.r=rot;Snd.ui()}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;Snd.init();Snd.ui();setTab(b.dataset.tab);const f=$('#tray .tile');$('#find').value='';if(tab==='terre')setMode({k:'sculpt',t:'raise'});else if(tab==='cata')setMode({k:'cata',t:'tsunami'});else choisir(f.dataset.item)});
const tagDe=d=>(d.tag?d.tag+' ':'')+(d.cat==='port'&&d.float!==undefined?'bateau navire ':'')+(d.dive?'sous-marin ':'')+(d.fly==='plane'?'avion ':'')+(d.fly==='heli'?'helicoptere ':'')+(d.run==='road'?'voiture vehicule ':'')+(d.run==='rail'?'train locomotive ':'')+(d.gab?'rail voie chemin de fer route ':'')+(d.fl?'etage batiment ':'')+(d.block?'brique lego bloc ':'')+(d.cat==='nature'?'plante ':'');
const choisir=k=>{const d=DEF[k],t=d.fl&&nOf[k]!==undefined?vk(k,nOf[k]):k;ensureDef(t);setMode({k:'place',t})};
$('#flm').onclick=()=>changeN(-1);$('#flp').onclick=()=>changeN(1);const sens=s=>{sensFl=s;$('#sem').setAttribute('aria-pressed',s<0);$('#sep').setAttribute('aria-pressed',s>0)};$('#sem').onclick=()=>{sens(-1);Snd.ui()};$('#sep').onclick=()=>{sens(1);Snd.ui()};sens(1);
$('#find').oninput=()=>{if($('#find').value.trim()){setTab('?')}else setTab('blocs');setMode(mode,true)};
$('#more').onclick=()=>{const o=$('#dock').classList.toggle('grand');$('#more').setAttribute('aria-expanded',o);$('#more').textContent=o?'Réduire':'Tout voir';Snd.ui()};
$('#tray').addEventListener('click',e=>{const b=e.target.closest('.tile');if(!b)return;Snd.init();Snd.ui();b.dataset.cata?setMode({k:'cata',t:b.dataset.cata}):b.dataset.tool?setMode({k:'sculpt',t:b.dataset.tool}):choisir(b.dataset.item)});
$('#tray').addEventListener('wheel',e=>{if(!$('#dock').classList.contains('grand')&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('#tray').scrollLeft+=e.deltaY}},{passive:false});
$('#copy').onclick=()=>{Snd.ui();setMode({k:'copy'})};$('#floors').onclick=()=>{Snd.ui();setMode({k:'floors'})};$('#bal').onclick=()=>{Snd.ui();setMode({k:'balade'})};$('#baldes').onclick=descend;$('#balvue').onclick=()=>{Bal.vue^=1;Bal.neuf=1;Snd.ui()};$('#grab').onclick=()=>{Snd.ui();setMode({k:'grab'})};$('#erase').onclick=()=>{Snd.ui();setMode({k:'erase'})};
$('#cols').innerHTML=PAL.map((c,i)=>`<button id="col-${i}" aria-label="Couleur ${i+1}" style="--c:${c}"></button>`).join('');$('#cols').onclick=e=>{const i=$$('#cols button').indexOf(e.target);if(i<0)return;colorOf[baseOf(mode.t)]=i;if(held){held.c=i;setTint(held)}const im=$(`#i-${mode.t} img`);if(im)im.src=thumb(baseOf(mode.t));Snd.ui();setMode(mode,true)};
$('#mats').innerHTML=MATS.map((m,i)=>`<button id="mat-${i}" aria-label="${m[0]}" title="${m[0]}" style="--c:${m[1]}"></button>`).join('');const pm=()=>$$('#mats button').forEach((b,i)=>b.setAttribute('aria-pressed',MATS[i][2]===mat));$('#mats').onclick=e=>{const i=$$('#mats button').indexOf(e.target);if(i>=0){mat=MATS[i][2];pm();Snd.ui()}};pm();
$('#edge').oninput=e=>edge=+e.target.value;$('#rep').onchange=e=>Cata.rep=e.target.checked;$('#mag').onchange=e=>aimant=e.target.checked;$('#steady').onchange=e=>steady=e.target.checked;$('#size').oninput=e=>size=+e.target.value;$('#force').oninput=e=>force=+e.target.value;$('#rot').onclick=()=>turn(1);
$('#o-fin').onclick=()=>{finTrace();setMode(mode,true);Snd.ui()};$('#undo').onclick=undo;$('#redo').onclick=redo;
const pop=(b,p)=>$(b).onclick=()=>{const q=$(p),h=q.hidden;$$('.pop').forEach(x=>x.hidden=true);q.hidden=!h;Snd.init();Snd.ui()};pop('#b-amb','#amb');pop('#b-new','#new');pop('#b-help','#help');$('#decors').innerHTML=Object.entries(DECOR).map(([k,d])=>`<button data-d="${k}" aria-pressed="false">${d.n}</button>`).join('');$('#meteos').innerHTML=Object.entries(METEO).map(([k,n])=>`<button data-m="${k}" aria-pressed="false">${n}</button>`).join('');$('#decors').onclick=e=>{const d=e.target.dataset.d;if(d){setDecor(d);Snd.ui();saveSoon()}};$('#meteos').onclick=e=>{const m=e.target.dataset.m;if(m){Monde.auto=$('#mauto').checked=false;setMeteo(m);Snd.ui();saveSoon()}};$('#mauto').onchange=e=>{Monde.auto=e.target.checked;Monde.ta=1};pressM();initCarnet();
$('#hour').oninput=e=>{hourT=+e.target.value;$('#cycle').checked=false;saveSoon()};$('#snd').onchange=()=>Snd.toggle();$('#mus').onchange=e=>Snd.music=e.target.checked;
$('#b-cut').onclick=()=>{const on=U.uCut.value>90;U.uCut.value=on?+$('#cut').value:99;$('#b-cut').setAttribute('aria-pressed',on);$('#cutbox').hidden=!on;chunks.forEach((c,k)=>{c.castShadow=!on&&c.geometry.boundingSphere.center.y*2>SEA+.5});sun.castShadow=!on;Snd.ui()};$('#cut').oninput=e=>U.uCut.value=+e.target.value;
const photo=()=>{const on=document.body.classList.toggle('photo');$('#unphoto').hidden=!on};$('#b-photo').onclick=photo;$('#unphoto').onclick=photo;
$('#new').addEventListener('click',e=>{const b=e.target.closest('[data-gen]');if(!b)return;if(U.uCut.value<90)$('#b-cut').click();stopCata();newWorld(b.dataset.gen);undoS.length=redoS.length=0;btns();Object.assign(view,{tx:MID,tz:MID,tsize:b.dataset.gen==='bourg'?66:b.dataset.gen==='loisirs'?84:78});$('#new').hidden=true;Snd.splash();saveSoon()});

// souris, doigts, clavier
let camDrag=null;const touches=new Map();let pinch0=null;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const setM=e=>{if(tour&&!camDrag){mouse.shift=e.shiftKey;bougeTour(e.clientX);return}mouse.moved+=Math.abs(e.clientX-mouse.x)+Math.abs(e.clientY-mouse.y);mouse.x=e.clientX;mouse.y=e.clientY;mouse.shift=e.shiftKey;mouse.in=true};
let space=false;
canvas.addEventListener('pointerdown',e=>{try{canvas.setPointerCapture(e.pointerId)}catch{}if(document.activeElement!==document.body)document.activeElement.blur();
  if(e.pointerType==='touch'){touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){if(act&&(trc||tnd)){act=null;mouse.down=false;finTrace();finTend();commit()}else if(act){if(act.k!=='grab'){up();if(mouse.moved<12)undo()}else up()}pinch0=pinch();return}if(touches.size>2)return}
  if(Bal.on){camDrag={b:'bal',x:e.clientX,y:e.clientY,mv:0};return}setM(e);if(e.button===2||e.button===1||space){e.preventDefault();camDrag={b:e.button===2?'rot':'pan',x:e.clientX,y:e.clientY,mv:0};return}if(e.button===0){setRay();down()}});
const pinch=()=>{const[a,b]=[...touches.values()];return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
function pan(dx,dy){const k=(cam.top-cam.bottom)/H0,c=Math.cos(view.yaw),s=Math.sin(view.yaw),f=dy*k/Math.sin(view.pitch),r=dx*k;view.tx=clamp(view.tx-r*c-f*s,6,WS-6);view.tz=clamp(view.tz+r*s-f*c,6,WS-6)}
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touches.has(e.pointerId)){touches.set(e.pointerId,[e.clientX,e.clientY]);if(pinch0&&touches.size===2){const p=pinch();pan(p.x-pinch0.x,p.y-pinch0.y);view.tsize=clamp(view.tsize*pinch0.d/p.d,14,120);let a=p.a-pinch0.a;a=Math.atan2(Math.sin(a),Math.cos(a));view.tyaw+=a;pinch0=p;return}}
  if(camDrag){const dx=e.clientX-camDrag.x,dy=e.clientY-camDrag.y;camDrag.x=e.clientX;camDrag.y=e.clientY;camDrag.mv+=Math.abs(dx)+Math.abs(dy);if(camDrag.b==='bal'){Bal.lx=(Bal.lx+dx*.005);Bal.ly=clamp(Bal.ly+dy*.004,-1.2,1.2);return}if(camDrag.b==='rot'){view.tyaw-=dx*.006;view.tpitch=clamp(view.tpitch+dy*.004,.24,1.3)}else pan(dx,dy)}setM(e)});
const pend=e=>{if(e.pointerType==='touch'){touches.delete(e.pointerId);if(touches.size<2)pinch0=null}if(camDrag){const c=camDrag;camDrag=null;if(c.b==='bal')return;if(c.b==='rot'&&c.mv<5&&(trc||tnd)){finTrace();finTend();setMode(mode,true);Snd.ui()}saveSoon();return}up()};canvas.addEventListener('pointerup',pend);canvas.addEventListener('pointercancel',pend);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(Bal.on)return;if(e.shiftKey){const s=Math.sign(e.deltaY||e.deltaX),t=mode.k==='place'||act&&act.it||mode.k==='sculpt';setRay();const b=t?null:pickAny(i=>!DEF[i.t].net&&!DEF[i.t].tend);if(b&&!b.it.home&&!act){const d=DEF[b.it.t];pivote(b.it,st8(b.it),b.it.r+(b.it.rt?Math.PI:pasDe(d)?HP:Math.PI/8)*s)}else turn(s);return}const f=Math.exp(clamp(e.deltaY,-120,120)*.0014),o=view.tsize;view.tsize=clamp(o*f,14,120);const k=1-view.tsize/o;setRay();const p=atY(SEA+2);if(k>0){view.tx=clamp(view.tx+(p.x-view.tx)*k,6,WS-6);view.tz=clamp(view.tz+(p.z-view.tz)*k,6,WS-6)}},{passive:false});
const keys=new Set();
addEventListener('keydown',e=>{if(e.target.matches('input[type=search]')){if(e.key==='Escape'||e.key==='Enter')e.target.blur();return}if(e.target.matches('input[type=range]')&&/Arrow/.test(e.key))return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();k==='y'||e.shiftKey?redo():undo();return}if(e.ctrlKey||e.metaKey||e.altKey)return;keys.add(e.code);mouse.shift=e.shiftKey;if(e.code==='Space'){space=true;if(!e.target.matches('button'))e.preventDefault()}
  if(Bal.on){if(k==='escape')descend();else if(k==='v'&&Bal.it){Bal.vue^=1;Bal.neuf=1}else if(k==='h')photo();return}
  if(k==='b')setMode({k:'balade'});else if(k==='r'){if(e.shiftKey)turn(-1);else if(!e.repeat)debutTour()}else if(k==='h'||(k==='escape'&&document.body.classList.contains('photo')))photo();else if(k==='c')$('#b-cut').click();else if(k==='x'||k==='delete')setMode({k:'erase'});else if(k==='g')setMode({k:'grab'});else if(k==='v')setMode({k:'copy'});else if(k==='f')setMode({k:'floors'});else if(k==='pageup'){e.preventDefault();changeN(1)}else if(k==='pagedown'){e.preventDefault();changeN(-1)}else if(k==='+'||k===']')$('#size').value=size=Math.min(14,size+.5);else if(k==='-'||k==='[')$('#size').value=size=Math.max(.8,size-.5);else if(k==='escape'){$$('.pop').forEach(p=>p.hidden=true);if((trc||tnd)&&!act){finTrace();finTend();setMode(mode,true)}}});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.key.toLowerCase()==='r')finTour();mouse.shift=e.shiftKey;if(e.code==='Space')space=false});addEventListener('blur',()=>{keys.clear();finTour();space=false;up()});
function keyCam(dt){const s=view.tsize*dt*14,h=(a,b)=>keys.has(a)||keys.has(b);let x=0,y=0;if(h('KeyA','ArrowLeft'))x++;if(h('KeyD','ArrowRight'))x--;if(h('KeyW','ArrowUp'))y++;if(h('KeyS','ArrowDown'))y--;if(x||y)pan(x*s*.9,y*s*.9);if(keys.has('KeyQ'))view.tyaw-=dt*1.8;if(keys.has('KeyE'))view.tyaw+=dt*1.8}

// --- sauvegarde automatique
const KEY='petite-ile-1';let saveT=null,last=null;
const saveNow=()=>{saveT=null;if(act||Cata.on)return saveSoon();try{last=serialize();localStorage.setItem(KEY,last)}catch{}};
function saveSoon(){clearTimeout(saveT);saveT=setTimeout(saveNow,1500)}
addEventListener('pagehide',()=>{if(saveT)saveNow()});
window.claude?.hot?.snapshot?.(()=>({ile:last}));

// --- boucle
let T0=performance.now(),T=0;
// la finesse s'adapte à la machine pour rester fluide
let Q=0,qu=0,fn=0,qs=0,qn=0;const base=Math.min(devicePixelRatio||1,1.5),QR=[base,Math.min(base,1.25),Math.min(base,1),.8,.66];
// on ne baisse la finesse que si cela aide vraiment ; sinon on la rétablit
let qv=0,qk=0;const setQ=q=>{Q=q;renderer.setPixelRatio(QR[Q]);resize()};
function quality(ms){if(document.hidden||ms>400||T<3||T<qk)return;qs+=ms;if(++qn<50)return;const a=qs/qn;qs=qn=0;
  if(qv){const v=qv;qv=0;if(a>v.a*.88){setQ(v.q);qk=T+90;return}}
  if(a<14&&Q>0&&qu<2){qu++;setQ(Q-1)}else if(a>27&&Q<4){const q=Q;let n=Q;do n++;while(n<4&&QR[n]===QR[n-1]);if(QR[n]<QR[q]){qv={a,q};setQ(n)}}}
function frame(t){requestAnimationFrame(frame);const rt=t-T0,dt=Math.min(.033,Math.max(.001,(t-T0)/1000));T0=t;T+=dt;U.uT.value=T;
  if($('#cycle').checked){hourT=(hourT+dt*.12)%24;hour=hourT;$('#hour').value=hourT}else if(hourT-hour)hour+=(hourT-hour)*Math.min(1,dt*4);applySky();if(Cata.ombre>.01){const o=Cata.ombre;sun.intensity*=1-.55*o;hemi.intensity*=1-.25*o;sun.color.lerp(_c.set('#ff9a6a'),Cata.rouge*.55);hemi.color.lerp(_c.set('#c98f8a'),Cata.rouge*.35)}stepMonde(dt,T);
  if(!Bal.on)keyCam(dt);stepCam(dt);setRay();hold(Math.min(.09,Math.max(.001,rt/1000)));flushTerrain(T);
  // main
  let pose='idle',h,x,y,z,acting=!!act;brush.visible=foot.visible=false;
  if(mode.k==='sculpt'){const tl=TOOLS.find(q=>q[0]===(mouse.shift&&(mode.t==='raise'||mode.t==='mountain')?'lower':mode.t));pose=tl[2];h=act?act.p:cast();({x,y,z}=h);const top=act&&mode.t!=='cave'?Math.max(hAt(x,z),y):y;y=top;brush.visible=mouse.in&&!camDrag;
    if(mode.t==='cave'){drawBrush(x,y,z,Math.max(1.7,size*.42),true)}else drawBrush(x,y,z,mode.t==='river'?size*.5:size)}
  else if(mode.k==='cata'){pose='point';({x,y,z}=cast());const f=force;brush.visible=mouse.in&&!camDrag&&!Cata.on;if(brush.visible)drawBrush(x,y,z,mode.t==='meteore'?2.3+f*4.4:mode.t==='volcan'?9+f*7:mode.t==='seisme'?20+f*42:3)}
  else{const t=mode.t,it=act&&act.k==='grab'?act.it:held;
    if(t&&it){pose='pinch';const p=act&&act.k==='place'&&act.d.block&&mouse.moved>5?(act.ax?act.last:aim(t,act.y)):aim(t),d=DEF[t],b=d.bb;x=p.x;z=p.z;const e=1-Math.exp(-20*dt),hh=(b.y1-Math.min(0,b.y0))*it.s,lift=1.5+Math.sin(T*2.2)*.14+view.size*.008,px=it.x,pz=it.z;
      it.ds=Math.min(1,it.ds+dt*4.5);it.x=lerp(it.x,p.x,e);it.z=lerp(it.z,p.z,e);it.y=lerp(it.y,p.y+lift,e);it.hy=it.y;let dr=p.r-it.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));it.r+=dr*Math.min(1,dt*14);it.tx=lerp(it.tx,clamp((it.z-pz)*.35,-.3,.3)+Math.sin(T*1.9)*.03,e*.5);it.tz=lerp(it.tz,clamp(-(it.x-px)*.35,-.3,.3)+Math.cos(T*1.5)*.03,e*.5);it.off=0;it.q=0;writeM(it);y=it.y+hh-.1;
      foot.visible=mouse.in;const g=it.s;foot.position.set(p.x,p.y+.02,p.z);foot.rotation.y=p.r;foot.scale.set((b.x1-b.x0)*g,d.block?b.y1:.12,(b.z1-b.z0)*g);if(!d.block)foot.position.add(vA3.set((b.x0+b.x1)/2*g,0,(b.z0+b.z1)/2*g).applyAxisAngle(vB3.set(0,1,0),p.r));
      const bad=p.bad||d.block&&!freeFor({t,x:p.x,y:p.y,z:p.z,r:p.r});foot.material.color.set(bad?'#ff8f7d':p.mag?'#8ff0b0':'#ffffff');footE.material.color.set(p.mag?'#4fd58a':'#ffffff');const mg=p.mag?p.x+'/'+p.z:'';if(mg!==clic){clic=mg;if(mg&&!act&&mouse.in){it.q=0;it.vq=2.5;Snd.ui()}}if(act&&act.or&&it===held){it.ds=.01;writeM(it);foot.visible=false}}
    else{footE.material.color.set('#ffffff');h=cast(true);const b=pickAny(mode.k==='floors'?i=>DEF[i.t].fl:mode.k==='grab'?i=>!DEF[i.t].net:null);pose=mode.k==='grab'?'grab':'point';({x,y,z}=h);if(b){const d=DEF[b.it.t],k=b.it.s,q=d.bb;x=b.it.x;z=b.it.z;y=b.it.y+q.y1*k;foot.visible=true;foot.material.color.set(mode.k==='erase'?'#ff8f7d':'#fff');foot.position.set(b.it.x,b.it.y+b.it.off,b.it.z).add(vA3.set((q.x0+q.x1)/2*k,q.y0*k,(q.z0+q.z1)/2*k).applyAxisAngle(vB3.set(0,1,0),b.it.r));foot.rotation.y=b.it.r;foot.scale.set((q.x1-q.x0)*k+.1,(q.y1-q.y0)*k+.1,(q.z1-q.z0)*k+.1)}}}
  if(document.body.classList.contains('photo')&&!act)brush.visible=foot.visible=false;
  if(trc&&mouse.in&&!camDrag)apercuVoie();if(tnd&&mouse.in&&!camDrag)apercuTend();finApercu();
  if(shake>0){shake-=dt;x+=Math.sin(T*60)*shake}
  Hand.root.visible=!Bal.on&&!(document.body.classList.contains('photo')&&!act)&&(mouse.in||!touchOnly);if(held)held.ds=Hand.root.visible?held.ds:0;
  if(U.uCut.value<90)y=Math.min(y,U.uCut.value+1);
  Hand.step(dt,T,pose,x,y,z,acting);
  grilOk=false;stepItems(dt,T);stepParts(dt);stepCata(dt,T);stepLamps(dt,T);ambient(dt,T);stepEau(dt,T);
  quality(rt);if(++fn%(Cata.on?4:act||shadowDirty?2:Q>1?5:4)===0){renderer.shadowMap.needsUpdate=true;shadowDirty=false}
  if(Bal.on)stepBal(dt,T);const C=Bal.on?Bal.cam:cam;prepRendu(C);renderer.render(scene,C);
  if(tq.length&&!act){const k=tq.shift(),im=$(`#i-${k} img`);if(im)im.src=thumb(k)}}
const touchOnly=matchMedia('(hover:none)').matches;

function start(d){let ok=false;const tr=s=>{if(!s||ok)return;try{deserialize(s);ok=true}catch{}};tr(d&&d.ile);try{tr(localStorage.getItem(KEY))}catch{}
  if(!ok)newWorld('deserte');last=null;if(ok)last=serialize();
  if(ok)Object.assign(view,{x:view.tx,z:view.tz,yaw:view.tyaw,pitch:view.tpitch,size:view.tsize});$('#hour').value=hourT;applySky();
  setTab('terre');setMode({k:'sculpt',t:'raise'});btns();mouse.x=W0*.62;mouse.y=H0*.36;Hand.pos.set(MID,40,MID);
  if(!ok&&!calm){view.size=118;view.yaw=.1}
  requestAnimationFrame(t=>{T0=t;frame(t);document.body.classList.add('pret')})}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
