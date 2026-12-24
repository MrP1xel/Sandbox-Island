// Îles de départ et sauvegarde
const noHist=()=>{stroke=null};
function spawn(t,x,z,o={}){const d=ensureDef(t);pool(t);let y=hAt(x,z),st=false;const w=waterAt(x,z);if(d.float!==undefined)y=w>0?w+d.float:y;else if(d.dock)y=SEA+DOCK;else if(w>0){y=w+.9;st=true}if(d.hover)y+=d.hover;
  const it=mkItem({t,x,y,z,r:0,s:1,c:d.c||0,st,...o});addItem(it,false);return it}
function scatter(n,seed,kinds,ok,gap=2.2){const pts=items.map(i=>[i.x,i.z,2.6]);for(let i=0;i<n*14&&n>0;i++){const x=8+hash(i,1,seed)*(WS-16),z=8+hash(i,2,seed)*(WS-16),h=hAt(x,z),sl=Math.hypot(hAt(x+1,z)-h,hAt(x,z+1)-h);
    if(waterAt(x,z)>0||rwAt(x+1,z)>0||rwAt(x-1,z)>0||rwAt(x,z+1)>0||rwAt(x,z-1)>0||!ok(h,sl,x,z)||pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<Math.max(gap,p[2])))continue;
    const k=kinds[hash(i,3,seed)*kinds.length|0];spawn(k,x,z,{r:hash(i,4,seed)*6.28,s:.8+hash(i,5,seed)*.42,c:DEF[k].tint?hash(i,6,seed)*9|0:0});pts.push([x,z,gap]);n--}}
const bump=(x,z,cx,cz,r)=>{const d=Math.hypot(x-cx,z-cz)/r;return d<1?(1-d*d)**2:0};
const shelf=(k)=>k<1?SEA+.25+2.7*smooth(1,.62,k):SEA+.25-7.4*smooth(1,1.55,k);
const bati=(t,x,z,o={})=>{ensureDef(t);pool(t);const d=DEF[t],b=d.bb,y=o.y??hAt(x,z),r=o.r||0,q=Math.abs(Math.sin(r))>.5;if(d.flat)levelRect(x,z,(q?b.z1-b.z0:b.x1-b.x0)/2+.2,(q?b.x1-b.x0:b.z1-b.z0)/2+.2,0,y,1.4);return spawn(t,x,z,{y:y+(d.hover||0),...o,r})};
const relie2=(t,a,b,c)=>poseTend(t,{x:a[0],z:a[1],y:solL(...a)},{x:b[0],z:b[1],y:solL(...b)},c);
const GEN={
  loisirs(){fromHeights((x,z)=>{const a=Math.atan2(z-MID,x-MID),d=Math.hypot(x-MID,z-MID),h=Math.min(SEA+2.9,shelf(d/(46+Math.sin(a*3+.4)*2+(fbm(x*.07,z*.07,24)-.5)*6))),rg=1-Math.abs(vnoise(x*.12,z*.12,18)*2-1);
      return h+bump(x,z,36,33,25)**.9*(17+rg*5)+bump(x,z,62,22,15)*9+(h>SEA+2?(fbm(x*.16,z*.16,22)-.5)*.3:0)});
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=i+N*j,x=i/G,z=j/G,h=H[a]+(fbm(x*.2,z*.2,9)-.5)*4;if(h>SEA+7.5&&x<58){paintAt(a,2,255);paintAt(a,3,128)}}
    const s={};for(let t=0;t<=1;t+=.02){const x=51+Math.sin(t*4)*2.5+t*16,z=30-t*22;Sculpt.river({x,z},1.6,1,s)}
    tracer('route',[[13,30],[43,30],[43,37],[35,37],[35,43],[13,43],[13,30]]);tracer('route',[[23,30],[23,43]]);tracer('route',[[35,30],[35,37]]);
    bati('entrp',57,64.5,{r:Math.PI,c:8});bati('russe',36,80,{r:Math.PI,c:0});bati('roueg~8',56,82,{c:5});bati('volan',66.5,79,{c:8});bati('pirat',39,69,{r:Math.PI,c:0});bati('tasse',50,71,{c:8});bati('pieuv',64,70,{c:7});bati('tourc',75,72.5,{c:6});bati('hante',76,80,{c:17});bati('chapi',50,92,{c:0});bati('glacs',57,71,{c:5});bati('barbe',57,75,{r:HP,c:8});bati('ballo',59.5,68);bati('feuar',66,90);bati('visit',55,68,{c:3});bati('visit',60,74,{c:6});bati('mascot',53,66.5,{c:1});
    bati('hotpa~4',66,57.3,{c:8});bati('parkg',52,57);bati('parkp',58,57);bati('imm~4',42,57,{c:1});bati('chalr',33,57.5,{c:0});bati('skiz',30,68,{r:HP,c:6});bati('patn',37,64.2,{c:5});bati('hotm~5',51,48,{c:3});bati('forf',42,47.5,{c:6});bati('cot',64,48,{r:Math.PI,c:2});bati('villa',77,57.5,{c:9});
    relie2('telecab',[32,53],[36,33],5);relie2('telesi',[42,53],[42,34],0);bati('refug',30.5,33,{r:.6,c:12});bati('bonh',38.5,50);bati('depis',40.5,29.5,{r:-.4,c:0});bati('canon',45,42,{r:-2.4,c:1});
    for(const[x,z]of[[84,30],[88,37],[79,24]])bati('eolien~4',x,z,{r:.3,c:0});for(const[x,z]of[[100,70],[103,80],[99,90]])spawn('eolmer',x,z,{r:.4,c:0});bati('solaf',80,42,{r:0});bati('trafo',78,35,{c:4});relie2('ligne',[80,45],[72,53]);
    for(const[t,x,z,c]of[['trtou',40,61,0],['auto',50,61,3],['bus',60,61,1],['chasn',47,53,1],['taxi',71,67,2]]){const v=voieProche('road',x,z);if(v)spawn(t,v.x??x,v.z??z,{c})}
    spawn('ferry',58,107,{r:.1,c:5});spawn('ball',74,30,{c:8});
    scatter(30,5,['pine','snowpine'],(h,s,x)=>h>SEA+7&&h<26&&s<1.4&&x<60,2.4);scatter(26,6,['oak','birch','cherry','hydr'],(h,s)=>h>SEA+2.2&&h<SEA+6&&s<.8,2.8);scatter(16,8,['palm','palm2'],(h,s)=>h>SEA+.6&&h<SEA+2.2&&s<.7,2.8)},
  bourg(){fromHeights((x,z)=>{const a=Math.atan2(z-MID,x-MID),d=Math.hypot((x-MID)*.92,z-MID),R=40+Math.sin(a*3+1)*2+(fbm(x*.07,z*.07,14)-.5)*7;let h=shelf(d/R);const rg=1-Math.abs(vnoise(x*.13,z*.13,8)*2-1);h+=bump(x,z,38,28,12.5)**.85*(13+rg*7);return h+(fbm(x*.16,z*.16,12)-.5)*.5*smooth(SEA,SEA+2,h)});
    tracer('rail',[[13,16],[34,16],[34,31],[13,31],[13,16]]);tracer('route',[[17,20],[30,20],[30,27],[17,27],[17,20]]);tracer('route',[[23,20],[23,27]]);
    const sol=(t,x,z,o={})=>{ensureDef(t);pool(t);const d=DEF[t],b=d.bb,y=o.y??hAt(x,z),r=o.r||0,q=Math.abs(Math.sin(r))>.5;if(d.flat)levelRect(x,z,(q?b.z1-b.z0:b.x1-b.x0)/2+.2,(q?b.x1-b.x0:b.z1-b.z0)/2+.2,0,y,1.4);return spawn(t,x,z,{y:y+(d.hover||0),...o,r})};
    sol('gare~2',50,66.6,{r:Math.PI,c:0});sol('mairie',41,46.6,{c:6});sol('hauss~5',53.4,46.6,{c:4});sol('boul~3',41.2,51.6,{r:Math.PI,c:1});sol('colo~3',38.6,57.8,{c:2});sol('cafe~2',43.4,57.8,{c:4});sol('fleu~2',50.5,57.8,{c:8});sol('imm~5',55.4,57.7,{c:5});sol('hotel~4',54,51,{r:Math.PI,c:7});sol('kiosq',43.5,48.8);sol('tower~4',64,28);
    for(let i=0;i<8;i++)sol(i===0||i===7?'seuil':'piste',76.5,35+i*4+.5,{r:HP,y:SEA+2.9});sol('hanga',83.5,40,{r:-HP,y:SEA+2.9,c:5});sol('ctrl~4',82.6,48,{r:-HP,y:SEA+2.9});sol('manche',81,53,{r:.5});sol('avion',81,44.5,{r:Math.PI,c:0,y:SEA+3});sol('heli',83.5,58,{y:SEA+2.9});sol('helic',83.5,58,{y:SEA+3,r:2,c:3});
    spawn('vapeur~4',61,63,{y:voieProche('rail',61,63).y,r:0,c:0});for(const[t,x,z,r,c]of[['auto',45,41,0,0],['bus',51,41,Math.PI,1],['camp',61,48,HP,4],['taxi',41,55,0,2]])spawn(t,x,z,{r,c});
    let qx=30;while(hAt(qx,72)>SEA+.4&&qx>6)qx-=.5;qx=Math.round(qx);for(let i=0;i<5;i++)spawn(i%2?'quaiL':'quaiP',qx-i*2,72,{r:HP});spawn('ferry',qx-7,76.4,{r:Math.PI,c:5});spawn('sousm',qx-8,64,{r:2.6,c:2});spawn('galion',84,92,{r:.5,c:9});spawn('jetsk',56,104,{r:0,c:7});
    let pz=70;while(hAt(56,pz)>SEA+1.3)pz+=.5;sol('cabl',52,pz-3);sol('sauv',59,pz-1,{c:0});sol('barp',65,pz-3,{c:1});for(let i=0;i<4;i++)sol('para2',49+i*2.6,pz,{c:i%2?5:0});sol('chsa',62,pz+1.2);
    scatter(26,5,['oak','birch','bush','hydr','cherry'],(h,s)=>h>SEA+2.2&&h<SEA+7&&s<.8,2.7);scatter(12,13,['pine'],(h,s)=>h>SEA+5&&h<26&&s<1.5,2.2);scatter(16,8,['palm','palm2'],(h,s)=>h>SEA+.6&&h<SEA+2.2&&s<.7,2.8);scatter(5,21,['sheep','cat','dog'],(h,s)=>h>SEA+2&&h<SEA+4&&s<.4,2)},
  deserte(){const mx=MID-10,mz=MID-13;
    fromHeights((x,z)=>{const a=Math.atan2(z-MID,x-MID),R=30+Math.sin(a*2+.6)*4+Math.sin(a*3+2)*3.4+(fbm(x*.07,z*.07,4)-.5)*10,h=shelf(Math.hypot(x-MID,z-MID)/R);
      const rg=1-Math.abs(vnoise(x*.13,z*.13,8)*2-1),m=bump(x,z,mx,mz,19);return h+m**.85*(11+rg*8)+bump(x,z,mx+9,mz-3,11)*4.5+bump(x,z,MID+19,MID-9,11)*3.6+(fbm(x*.16,z*.16,12)-.5)*1.1*smooth(SEA,SEA+2,h)+bump(x,z,MID+36,MID+25,8)*10});
    const s={},P=[[mx+2,mz+5],[mx+6,mz+9],[mx+7,mz+14],[MID+3,MID+3],[MID+9,MID+7],[MID+11,MID+13],[MID+8,MID+20],[MID+10,MID+27],[MID+14,MID+35]];
    for(let i=0;i<P.length-1;i++)for(let t=0;t<1;t+=.08){const g=j=>P[clamp(j,0,P.length-1)],cr=c=>{const a=g(i-1)[c],b=g(i)[c],e=g(i+1)[c],f=g(i+2)[c];return.5*(2*b+(e-a)*t+(2*a-5*b+4*e-f)*t*t+(3*b-a-3*e+f)*t**3)};Sculpt.river({x:cr(0),z:cr(1)},2.3,1,s)}
    // une grotte au pied de la montagne
    let cx=mx-6,cz=mz+22;while(hAt(cx,cz)<SEA+7&&cz>mz)cz-=.4;const fy=SEA+2.3;for(let i=0;i<13;i++)Sculpt.carve({x:cx+Math.sin(i*.5)*.7,y:fy+1.5,z:cz+3-i*.75},2.7+(i>7?.9:0),fy);
    spawn('chest',cx,cz-4,{r:.3,y:groundAt(cx,fy+.5,cz-4)});spawn('mush',cx-1.7,cz-2.8,{y:groundAt(cx-1.7,fy+.5,cz-2.8),c:7});spawn('lamp',cx+2,cz-3.4,{y:groundAt(cx+2,fy+.5,cz-3.4),s:.8});
    // un premier campement
    let px=MID+16;const pz=MID+4;while(hAt(px,pz)>SEA+.5)px+=.5;px=Math.round(px)-1;for(let i=0;i<5;i++)spawn(i===4?'pierL':'pier',px+i*2,pz,{r:HP});spawn('pier',px+8,pz+2,{r:HP});spawn('row',px+7,pz-2.3,{r:.15,c:5});spawn('sail',px+13,pz+6,{r:.7,c:0});spawn('barr',px+4,pz+.35,{s:.62,y:SEA+DOCK});
    spawn('hut',px-9,pz-6,{r:.75,c:5});spawn('fire',px-5.5,pz-2);spawn('para',px-2.5,pz-7,{r:.9,c:0});spawn('crab',px-2,pz+4);spawn('turt',px-3,pz+7);spawn('duckb',MID-8,MID+37,{r:2});spawn('dolph',MID+30,MID+33);
    scatter(17,5,['palm','palm2','palm'],(h,s)=>h>SEA+.7&&h<SEA+2.6&&s<.7,3.2);scatter(20,9,['oak','oak','birch','bush','hydr'],(h,s)=>h>SEA+2.8&&h<SEA+8&&s<.9,3);scatter(9,13,['pine'],(h,s)=>h>SEA+6&&h<25&&s<1.4,2.3);scatter(9,17,['rock','rock2','bush','tulip'],(h,s)=>h>SEA+.6&&h<SEA+7&&s<1,3)},
  atoll(){fromHeights((x,z)=>{const d=Math.hypot(x-MID,z-MID),a=Math.atan2(z-MID,x-MID),q=Math.abs(d-28-Math.sin(a*3)*2)/(6.5+fbm(x*.1,z*.1,3)*5+Math.sin(a*2+1)*2),gap=Math.exp(-((a-.8)**2)*9)*6;return Math.max(shelf(.62+q*.55)-gap,d<28?SEA-2.3+fbm(x*.12,z*.12,6)*1.4:0)+bump(x,z,MID,MID,8)*4.4});
    scatter(26,3,['palm','palm2','palm','rock','bush'],(h,s)=>h>SEA+.6&&s<.8,3);spawn('turt',MID,MID+1);spawn('dolph',MID+10,MID-8)},
  archipel(){const I=[[-20,-16,15,7],[14,-22,12,3],[22,8,14,9],[-6,12,13,2],[-28,20,9,4],[8,31,9,3]];fromHeights((x,z)=>{let h=2;for(const[a,b,r,m]of I){const k=Math.hypot(x-MID-a,z-MID-b)/(r+(fbm(x*.13,z*.13,a+90)-.5)*7);h=Math.max(h,shelf(k)+bump(x,z,MID+a,MID+b,r*.8)*m*1.3)}return h+(fbm(x*.2,z*.2,2)-.5)*.6});
    scatter(16,3,['palm','palm2'],(h,s)=>h>SEA+.6&&h<SEA+2.4&&s<.7,3);scatter(20,7,['cherry','oak','bush','rock','birch'],(h,s)=>h>SEA+2.8&&s<1,3);spawn('dolph',MID,MID-6)},
  montagne(){fromHeights((x,z)=>{const a=Math.atan2(z-MID,x-MID),d=Math.hypot(x-MID,z-MID),h=shelf(d/(36+Math.sin(a*4)*3+(fbm(x*.08,z*.08,5)-.5)*9)),r=1-Math.abs(vnoise(x*.11,z*.11,3)*2-1);return h+bump(x,z,MID-3,MID-4,29)*(17+r*11)+(fbm(x*.17,z*.17,9)-.5)*1.4*smooth(SEA,SEA+3,h)});
    scatter(24,3,['pine','pine','rock'],(h,s)=>h>SEA+3.5&&h<24&&s<1.6,2.2);scatter(8,5,['snowpine'],(h,s)=>h>=24&&s<1.8,2.2);scatter(8,7,['palm'],(h,s)=>h>SEA+.6&&h<SEA+2.4&&s<.7,3)},
  vide(){fromHeights((x,z)=>2.4+fbm(x*.07,z*.07,2)*1.6+bump(x,z,MID,MID,17)*8.2)}
};
function newWorld(k){for(const it of[...items])removeItem(it,false);noHist();COVER.fill(0);U.uCut.value=99;setDecor('ete',true);setMeteo('soleil');GEN[k]()}

const toB64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)},fromB64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function rle(n,get){const o=[];let p=get(0),c=0;for(let i=0;i<n;i++){const v=get(i);if(v===p&&c<255)c++;else{o.push(c,p);p=v;c=1}}o.push(c,p);return toB64(new Uint8Array(o))}
function unrle(s,set){const a=fromB64(s);let k=0;for(let i=0;i<a.length;i+=2)for(let c=a[i];c>0;c--)set(k++,a[i+1])}
const R3=v=>Math.round(v*1000)/1000;
function serialize(){return JSON.stringify({v:2,hr:R3(hourT),de:Monde.d,me:Monde.m,cam:[view.tx,view.tz,view.tyaw,view.tpitch,view.tsize].map(R3),
  // ordre vertical : de longues plages identiques, donc très compact
  d:rle(N*N*NY,i=>{const y=i/(N*N)|0,r=i%(N*N);return Math.round(D[di(r%N,y,r/N|0)]*60)+128}),p:rle(N*N*4,i=>PAINT[(i%(N*N))*4+(i/(N*N)|0)]),
  w:rle(N*N*2,i=>{const v=Math.max(0,Math.round(RW[i%(N*N)]*200));return i<N*N?v>>8:v&255}),
  i:items.map(j=>{const i=j.home?{...j,...j.home,ty:undefined}:j;return i}).map(i=>[i.t,R3(i.hx!==undefined&&i.lp?i.hx:i.x),R3(i.ty??i.y),R3(i.lp?i.hz:i.z),R3(i.r),R3(i.s),i.c,i.st?1:0,...(i.e?[i.e.map(R3)]:[])])})}
function deserialize(s){const o=JSON.parse(s);if(o.v!==1&&o.v!==2)throw 0;for(const it of[...items])removeItem(it,false);COVER.fill(0);
  // les îles de la première version avaient une grille deux fois plus large : on les affine
  const n=o.v===1?112:N,k=n*n,d=new Uint8Array(k*NY),pa=new Uint8Array(k*4),hi=new Uint8Array(k),w=new Float32Array(k);
  unrle(o.d,(i,v)=>{d[i]=v});unrle(o.p,(i,v)=>{pa[i]=v});unrle(o.w,(i,v)=>{if(i<k)hi[i]=v;else{const q=hi[i-k]*256+v;w[i-k]=q?q/200:-1}});
  const f=N/n;for(let z=0;z<N;z++)for(let x=0;x<N;x++){const X=Math.min(n-1,x/f),Z=Math.min(n-1,z/f),i=X|0,j=Z|0,i1=Math.min(n-1,i+1),j1=Math.min(n-1,j+1),u=X-i,q=Z-j,a=i+n*j,b=i1+n*j,c=i+n*j1,e=i1+n*j1,g=x+N*z;
    const mix=(A,o)=>f===1?A[o+a]:lerp(lerp(A[o+a],A[o+b],u),lerp(A[o+c],A[o+e],u),q);
    for(let y=0;y<NY;y++)D[di(x,y,z)]=(mix(d,k*y)-128)/60;H[g]=topScan(x,z);for(let c=0;c<4;c++)PAINT[g*4+c]=mix(pa,k*c);
    let t=0,m=0;for(const h of[a,b,c,e])if(w[h]>0){t+=w[h];m++}RW[g]=w[a]>0&&f===1?w[a]:f!==1&&m>1?t/m:-1}
  for(const[t,x,y,z,r,sc,c,st,e]of o.i)if(ensureDef(t))addItem(mkItem({t,x,y,z,r,s:sc,c,st:!!st,...(e?{e}:{})}),false);
  setDecor(o.de||'ete',true);setMeteo('soleil');Monde.k.arc=0;hour=hourT=o.hr;if(o.me)setMeteo(o.me);[view.tx,view.tz,view.tyaw,view.tpitch,view.tsize]=o.cam;allDirty()}
