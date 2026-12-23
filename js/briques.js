// Briques supplémentaires, façon jeu de construction. Dimensions : largeur, hauteur (en demi-briques), profondeur
const TI={t:1},spx=(b,pts,w,x=0,z=0,c=WH)=>b.poly(pts,w-.02,x,0,z,c,{t:1,ry:-HP}); // profil vu de côté, avant = +z
const plain=(k,n,w,h,d,o)=>block(k,n,w,h,d,b=>{bk(b,w,h/2,d);studs(b,w,d,h/2)},o);
for(const[w,d]of[[3,1],[4,1],[6,1],[8,1],[3,2],[4,2],[6,2],[3,3],[4,4]])plain(`br${w}${d}`,`Brique ${w}×${d}`,w,2,d);
plain('brt','Brique haute',1,4,1);plain('brt2','Mur 2×1 haut',2,4,1);plain('brt4','Mur 4×1 haut',4,4,1);plain('brp','Pilier très haut',1,8,1);
for(const[w,d]of[[3,1],[4,1],[6,1],[8,1],[2,2],[4,2],[6,2],[3,3],[6,4],[6,6],[8,8]])plain(`pq${w}${d}`,`Plaque ${w}×${d}`,w,1,d);
for(const[w,d]of[[1,1],[2,1],[4,1],[2,2],[4,2],[4,4]])block(`ls${w}${d}`,`Lisse ${w}×${d}`,w,1,d,b=>{bk(b,w,.5,d);if(w*d>1)for(let i=1;i<w;i++)b.box(.025,.01,d-.08,-w/2+i,.498,0,'#e2d9d6',{t:1,r:0})});
// pentes
const PT=[[-.49,0],[.49,0],[.49,.12],[-.4,1],[-.49,1]];
for(const w of[2,3,4])block('sl'+w,`Pente ${w}×1`,w,2,1,b=>spx(b,PT,w),{c:0});
block('slg','Grande pente 4×2',4,2,2,b=>{spx(b,[[-.99,0],[.99,0],[.99,.14],[-.9,1],[-.99,1]],4);for(let i=0;i<3;i++)b.box(3.9,.05,.08,0,.28+i*.24,.72-i*.5,'#f3ecec',{t:1,rx:.44,r:0})},{c:0});
block('sld','Pente raide',1,4,1,b=>spx(b,[[-.49,0],[.49,0],[.49,.14],[-.38,2],[-.49,2]],1),{c:0});
block('sli','Pente inversée',1,2,1,b=>{spx(b,[[-.49,0],[-.38,0],[.49,.88],[.49,1],[-.49,1]],1);studs(b,1,1,1)});
block('sli2','Pente inversée 2×1',2,2,1,b=>{spx(b,[[-.49,0],[-.38,0],[.49,.88],[.49,1],[-.49,1]],2);studs(b,2,1,1)});
block('slb','Petit biseau',1,1,1,b=>spx(b,[[-.49,0],[.49,0],[.49,.08],[-.44,.5],[-.49,.5]],1),{c:0});
block('slb2','Petit biseau 2×1',2,1,1,b=>spx(b,[[-.49,0],[.49,0],[.49,.08],[-.44,.5],[-.49,.5]],2),{c:0});
const wedge=(k,n,f,o)=>block(k,n,1,2,1,b=>{const g=new THREE.BoxGeometry(.98,1,.98,6,1,6).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.5)p.setY(i,Math.max(.1,Math.min(1,f(p.getX(i)+.49,p.getZ(i)+.49))));const q=g.toNonIndexed();q.computeVertexNormals();b.add(q,0,0,0,WH,TI)},o);
wedge('slc','Angle de toit',(x,z)=>1-.9*Math.max(x,z),{c:0});wedge('sln','Creux de toit',(x,z)=>1-.9*Math.min(x,z),{c:0});
const arcP=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*HP));
block('slr','Pente arrondie',1,2,1,b=>spx(b,[[-.49,0],...arcP(8,a=>[-.49+Math.cos(a)*.98,Math.sin(a)*.98])],1),{c:5});
block('slr2','Pente arrondie 2×1',2,2,1,b=>spx(b,[[-.49,0],...arcP(8,a=>[-.49+Math.cos(a)*.98,Math.sin(a)*.98])],2),{c:5});
block('slh','Demi-tonneau 2×2',2,2,2,b=>b.add(prim('dton',()=>new THREE.CylinderGeometry(.98,.98,1.98,24,1,false,0,Math.PI).rotateZ(HP)),0,0,0,WH,TI),{c:5});
for(const w of[2,4])block('rf'+w,`Faîtage ${w}×1`,w,2,1,b=>spx(b,[[-.49,0],[.49,0],[.49,.1],[.05,.85],[-.05,.85],[-.49,.1]],w),{c:0});
block('rfg','Pignon 2×1',2,2,1,b=>b.poly([[-.99,0],[.99,0],[.05,.97],[-.05,.97]],.98,0,0,0,WH,TI),{c:9});
block('tui','Tuiles',2,2,2,b=>{for(let r=0;r<4;r++)for(let i=0;i<4;i++)b.box(.5,.13,.6,-.75+i*.5,.12+r*.24+(i%2)*.015,.74-r*.5,(r+i)%3?WH:'#ece2e2',{t:1,rx:.44,r:.05});spx(b,[[-.99,0],[.95,0],[-.99,.86]],1.96,0,0,'#e8dcdc')},{c:0});
block('pyr','Pyramide 2×2',2,2,2,b=>b.cyl(.04,1.38,1,0,0,0,WH,{t:1,n:4,ry:Math.PI/4}),{c:0});
block('pyr4','Pyramide 4×4',4,4,4,b=>b.cyl(.04,2.79,2,0,0,0,WH,{t:1,n:4,ry:Math.PI/4}),{c:0});
// rondes
block('cy2','Cylindre 2×2',2,2,2,b=>{b.cyl(.98,.98,1,0,0,0,WH,{t:1,n:28,g0:.92});for(const x of[-.5,.5])for(const z of[-.5,.5])b.cyl(.2,.2,.1,x*.9,.99,z*.9,WH,{t:1,n:10})});
block('cyp','Disque 2×2',2,1,2,b=>{b.cyl(.98,.98,.5,0,0,0,WH,{t:1,n:28,g0:.92});b.cyl(.2,.2,.1,0,.49,0,WH,{t:1,n:10})});
block('cyp4','Disque 4×4',4,1,4,b=>{b.cyl(1.98,1.98,.5,0,0,0,WH,{t:1,n:36,g0:.92})});
block('cot2','Tour ronde 2×2',2,4,2,b=>{b.cyl(.98,.98,2,0,0,0,WH,{t:1,n:28,g0:.9});for(const y of[.6,1.3])b.tor(.98,.025,0,y,0,'#e6dcda',{t:1,rx:HP,n:28})},{c:11});
block('cn1','Cône',1,2,1,b=>{b.cyl(.14,.47,1,0,0,0,WH,{t:1,n:20});b.cyl(.14,.14,.1,0,1,0,WH,TI)},{c:0});
block('cn2','Toit conique 2×2',2,4,2,b=>{b.cyl(.04,1.08,2,0,0,0,WH,{t:1,n:24});b.ball(.1,0,2,0,'#ffd97a',{d:1})},{c:0});
block('cn4','Toit conique 4×4',4,6,4,b=>{for(let i=0;i<3;i++)b.cyl(1.35-i*.65,2.05-i*.65,1.02,0,i,0,WH,{t:1,n:28,g0:.78});b.ball(.13,0,3.02,0,'#ffd97a',{d:1})},{c:0});
block('sph','Boule',1,2,1,b=>b.ball(.49,0,.49,0,WH,TI),{c:2});
block('dm4','Dôme 4×4',4,4,4,b=>{b.add(prim('dome4',()=>new THREE.SphereGeometry(1.97,32,12,0,7,0,HP)),0,0,0,WH,TI);b.ball(.16,0,2,0,'#ffd97a',{d:1})},{c:5});
block('col3','Grande colonne',1,6,1,b=>{b.cyl(.27,.32,2.6,0,.2,0,WH,{t:1,n:16});for(let i=0;i<8;i++)b.box(.05,2.5,.05,Math.cos(i*.785)*.29,.25,Math.sin(i*.785)*.29,'#ece4e0',{t:1,r:0});for(const y of[0,2.8]){b.box(.86,.2,.86,0,y,0,WH,TI)}},{c:9});
block('tub','Tuyau',1,2,1,b=>{b.cyl(.3,.3,1,0,0,0,WH,{t:1,n:14});for(const y of[0,.86])b.cyl(.4,.4,.14,0,y,0,'#e9e2e2',{t:1,n:14})},{c:11});
block('tuh','Tuyau couché',1,2,1,b=>{b.cyl(.3,.3,1,0,.5,-.5,WH,{t:1,n:14,rx:HP});for(const z of[-.5,.36])b.cyl(.4,.4,.14,0,.5,z,'#e9e2e2',{t:1,n:14,rx:HP})},{c:11});
// arches
const arch=(k,n,w,h,r,sp)=>block(k,n,w,h,1,b=>{const s=new THREE.Shape(),W2=w/2-.01,T=h/2-.02;s.moveTo(-W2,0);s.lineTo(-W2,T);s.lineTo(W2,T);s.lineTo(W2,0);s.lineTo(r,0);s.lineTo(r,sp);s.absarc(0,sp,r,0,Math.PI,false);s.lineTo(-r,0);s.closePath();b.add(new THREE.ExtrudeGeometry(s,{depth:.98,bevelEnabled:false,curveSegments:14}).translate(0,0,-.49),0,0,0,WH,TI);studs(b,w,1,h/2)});
arch('ar2','Petite arche',2,2,.68,.05);arch('ar4','Arche large',4,4,1.55,.2);arch('ar5','Grande arche',5,6,1.95,.75);arch('arp','Porche',2,4,.72,1);
// ouvertures
const cadre=(b,w,h,f)=>{b.box(w-.02,.12,.4,0,0,0,WH,TI);b.box(w-.02,.12,.4,0,h-.12,0,WH,TI);for(const q of[-1,1])b.box(.12,h,.4,q*(w/2-.07),0,0,WH,TI);f&&f()};
const pane=(b,w,h,x,y,c=GL)=>b.box(w,h,.08,x,y,0,c,{g:1,g0:.96,r:0});
block('wi2','Fenêtre 2×1',2,2,1,b=>cadre(b,2,1,()=>{pane(b,1.76,.78,0,.11);for(const x of[-.45,0,.45])b.box(.05,.78,.12,x,.11,0,WH,{r:0});b.box(1.9,.08,.62,0,.02,.02,WL)}),{c:9});
block('wit','Fenêtre haute',1,4,1,b=>cadre(b,1,2,()=>{pane(b,.76,1.78,0,.11);b.box(.05,1.78,.12,0,.11,0,WH,{r:0});for(const y of[.6,1.2])b.box(.76,.05,.12,0,y,0,WH,{r:0})}),{c:9});
block('wig','Baie vitrée 2×2',2,4,1,b=>cadre(b,2,2,()=>{pane(b,1.76,1.78,0,.11);b.box(.06,1.78,.14,0,.11,0,WH,{r:0})}),{c:9});
block('wiv','Fenêtre à volets',1,2,1,b=>{bk(b,1,1,.4);for(const s of[1,-1]){pane(b,.4,.56,0,.24);b.box(.46,.62,.42,0,.21,0,WH,{r:0});b.box(.38,.54,.45,0,.25,0,GL,{g:1,r:0});for(const q of[-1,1])b.box(.2,.62,.06,q*.35,.21,s*.22,'#8fb7a8',{r:.02})}},{c:9});
block('wir','Hublot',1,2,1,b=>{bk(b,1,1,.4);b.cyl(.34,.34,.46,0,.5,-.23,WH,{rx:HP,n:18});b.cyl(.26,.26,.5,0,.5,-.25,GL,{rx:HP,n:18,g:1})},{c:0});
block('wif','Fenêtre fleurie',1,2,1,b=>{cadre(b,1,1,()=>pane(b,.76,.78,0,.11));for(const s of[1]){b.box(.94,.2,.26,0,.02,.33,WD);for(let i=0;i<6;i++)b.ball(.1,-.38+i*.15,.27,.33+(i%2)*.06,['#ff9fae','#ffffff','#ffd97a'][i%3],{d:0})}},{c:9});
block('do2','Porte double',2,4,1,b=>cadre(b,2,2,()=>{for(const q of[-1,1]){b.box(.84,1.82,.16,q*.44,0,0,'#7cc0b4');b.box(.5,.7,.18,q*.44,.95,0,GL,{g:1,r:0});b.ball(.05,q*.12,.8,.12,'#ffd36b',{d:1})}}),{c:9});
block('dor','Porte ronde',1,4,1,b=>{const s=new THREE.Shape();s.moveTo(-.49,0);s.lineTo(-.49,1.98);s.lineTo(.49,1.98);s.lineTo(.49,0);s.lineTo(.36,0);s.lineTo(.36,1.3);s.absarc(0,1.3,.36,0,Math.PI,false);s.lineTo(-.36,0);s.closePath();b.add(new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false}).translate(0,0,-.2),0,0,0,WH,TI);b.box(.72,1.3,.14,0,0,0,'#d98f72');b.cyl(.36,.36,.14,0,1.3,-.07,'#d98f72',{rx:HP,n:18});b.ball(.05,.22,.8,.1,'#ffd36b',{d:1})},{c:9});
block('gar','Porte de garage',3,4,1,b=>cadre(b,3,2,()=>{for(let i=0;i<6;i++)b.box(2.74,.29,.14,0,.02+i*.305,0,i%2?'#f4efe8':'#e4dcd4',{r:.03})}),{c:9});
block('vit','Vitrine 3×2',3,4,1,b=>cadre(b,3,2,()=>{pane(b,2.76,1.5,0,.38);b.box(2.8,.3,.3,0,.1,0,WL);for(let i=0;i<5;i++)b.box(.56,.08,.6,-1.12+i*.56,1.72,.42,i%2?WH:'#fffaf2',{rx:.45,t:i%2,r:0})}),{c:0});
block('gl2','Verre 2×1',2,2,1,b=>{b.box(1.94,.98,.94,0,.01,0,'#c9ecf1',{g:.8,g0:.95,r:.08})},{tint:0});
block('glp','Vitre fine',2,4,1,b=>{b.box(1.98,1.98,.1,0,0,0,'#c9ecf1',{g:.8,g0:.95,r:0});for(const y of[0,1.92])b.box(1.98,.07,.16,0,y,0,WH,{t:1,r:0})},{c:9});
block('gls','Toit de verre',1,2,1,b=>{b.poly(PT,.96,0,0,0,'#c9ecf1',{ry:-HP,g:.7});for(const q of[-1,1])b.box(.05,.05,1.25,q*.46,.55,.03,WH,{t:1,rx:.8,r:0})},{c:9});
block('glc','Brique translucide',1,2,1,b=>{b.box(.97,1,.97,0,0,0,WH,{t:1,g:.9,r:.06,g0:.96});studs(b,1,1,1)},{c:5});
// escaliers, garde-corps
block('stl','Escalier large',2,2,1,b=>{for(let i=0;i<4;i++)b.box(1.98,.25*(i+1),.25,0,0,.375-i*.25,WH,{t:1,r:.03})},{c:9});
block('stt','Escalier tournant',2,4,2,b=>{b.cyl(.1,.1,2,0,0,0,WH,{t:1,n:8});for(let i=0;i<7;i++){const a=i*.7;b.box(.9,.1,.42,Math.cos(a)*.5,.14+i*.25,Math.sin(a)*.5,WH,{t:1,ry:-a,r:.03});b.cyl(.025,.025,.5,Math.cos(a)*.9,.2+i*.25,Math.sin(a)*.9,IR,{n:5})}},{c:10});
block('lad','Échelle',1,4,1,b=>{for(const q of[-1,1])b.box(.09,2,.09,q*.3,0,-.4,WH,TI);for(let i=0;i<6;i++)b.box(.6,.06,.06,0,.18+i*.33,-.4,WH,TI)},{c:10});
block('ram','Rampe 2×2',2,2,2,b=>{spx(b,[[-.99,0],[.99,0],[.99,.05],[-.99,.98]],2);for(let i=0;i<6;i++)b.box(1.8,.03,.06,0,.16+i*.15,.72-i*.32,'#e7dedb',{t:1,rx:.44,r:0})},{c:11});
block('rai','Garde-corps',1,2,1,b=>{b.box(1,.07,.07,0,.74,.44,WH,TI);b.box(1,.05,.05,0,.08,.44,WH,TI);for(let i=0;i<5;i++)b.box(.04,.7,.04,-.4+i*.2,.06,.44,WH,{t:1,r:0})},{c:11});
block('ra2','Garde-corps 2×1',2,2,1,b=>{b.box(2,.07,.07,0,.74,.44,WH,TI);b.box(2,.05,.05,0,.08,.44,WH,TI);for(let i=0;i<9;i++)b.box(.04,.7,.04,-.88+i*.22,.06,.44,WH,{t:1,r:0})},{c:11});
block('bal','Balcon 2×1',2,2,1,b=>{b.box(1.98,.14,.98,0,0,0,WH,TI);b.box(1.98,.07,.07,0,.78,.44,WH,TI);for(const q of[-1,1])b.box(.07,.07,.9,q*.94,.78,0,WH,TI);for(let i=0;i<9;i++)b.box(.05,.66,.05,-.92+i*.23,.13,.44,WH,{t:1,r:0});b.box(1.5,.16,.2,0,.5,.56,WD);for(let i=0;i<7;i++)b.ball(.1,-.66+i*.22,.7,.56,['#ff9fae','#fff','#ffd97a'][i%3],{d:0})},{c:9});
block('tre','Treillis',1,2,1,b=>{for(let i=-2;i<3;i++)for(const s of[-1,1])b.box(.05,Math.min(1.25,1.3-Math.abs(i)*.3),.04,i*.18,.5-Math.min(1.25,1.3-Math.abs(i)*.3)/2,s*.02,WH,{t:1,rz:s*.75,r:0});for(const y of[0,.92])b.box(1,.08,.12,0,y,0,WH,TI);for(const q of[-1,1])b.box(.08,1,.12,q*.46,0,0,WH,TI)},{c:9});
block('auv','Store rayé 2×1',2,2,1,b=>{for(let i=0;i<6;i++){b.box(.33,.07,1.05,-.83+i*.332,.42,0,i%2?WH:'#fffaf2',{t:i%2,rx:.5,r:0});b.box(.33,.16,.05,-.83+i*.332,.06,.47,i%2?WH:'#fffaf2',{t:i%2,r:0})}},{c:0});
// matières
block('brm','Mur de briquettes',2,2,1,b=>{b.box(1.92,.96,.9,0,.02,0,'#f3e9e2',{r:0});for(let r=0;r<4;r++)for(let i=0;i<4;i++){const o=r%2?.12:-.12;b.box(.44,.2,.98,-.75+i*.5+(i===0&&r%2?0:o)*.5,.025+r*.25,0,(i+r)%3?WH:'#eadfdf',{t:1,r:.03})}},{c:0});
block('pie','Pierre de taille',2,2,1,b=>{for(const[x,y,w,h]of[[-.5,0,.98,.5],[.5,0,.98,.5],[-.75,.5,.48,.5],[0,.5,.98,.5],[.75,.5,.48,.5]])b.box(w,h-.02,.98,x,y,0,[ST,'#cfc4c8',SD][Math.round((x+2)*4+y*2)%3],{r:.06})},{tint:0});
block('col','Colombage',2,4,1,b=>{b.box(1.9,1.96,.8,0,.02,0,CR,{r:0});for(const y of[0,.92,1.84])b.box(1.98,.16,.94,0,y,0,WH,TI);for(const x of[-.91,.91])b.box(.16,2,.94,x,0,0,WH,TI);for(const q of[-1,1])b.box(.14,1.1,.9,q*.45,.98-.05,0,WH,{t:1,rz:q*.72})},{c:10});
block('ron','Rondins 2×1',2,2,1,b=>{for(let i=0;i<3;i++)b.cyl(.18,.18,2.04,1.02,.17+i*.33,0,i%2?W:TR,{rz:HP,n:9});b.box(1.9,.9,.3,0,.05,0,WD)},{tint:0});
block('ron4','Rondins 4×1',4,2,1,b=>{for(let i=0;i<3;i++)b.cyl(.18,.18,4.04,2.02,.17+i*.33,0,i%2?W:TR,{rz:HP,n:9});b.box(3.9,.9,.3,0,.05,0,WD)},{tint:0});
block('pla','Bardage 2×2',2,4,1,b=>{for(let i=0;i<8;i++)b.box(1.98,.27,.5,0,i*.25,0,i%2?WH:'#f0e8e6',{t:1,rx:-.06,r:.02})},{c:5});
block('dam','Damier 4×4',4,1,4,b=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)b.box(.98,.5,.98,-1.5+i,0,-1.5+j,(i+j)%2?'#fffaf2':WH,{t:(i+j)%2?0:1,r:.03})},{c:11});
block('her','Plaque de gazon 4×4',4,1,4,b=>{b.box(3.98,.42,3.98,0,0,0,'#9ace82');for(let i=0;i<26;i++)b.cone(.05,.2,Math.sin(i*2.4)*1.75,.4,Math.cos(i*3.7)*1.75,i%2?'#86bf70':'#abd98f',{n:4,w:.4});for(let i=0;i<8;i++)b.ball(.07,Math.sin(i*4.1)*1.6,.48,Math.cos(i*2.9)*1.6,['#fff','#ffd97a','#ff9fae'][i%3],{d:0})},{tint:0});
block('pis','Bassin 4×4',4,1,4,b=>{b.box(3.98,.2,3.98,0,0,0,WH,TI);for(const q of[-1,1]){b.box(3.98,.5,.4,0,0,q*1.79,WH,TI);b.box(.4,.5,3.98,q*1.79,0,0,WH,TI)}b.box(3.2,.2,3.2,0,.18,0,'#7fd2d6',{g:.2,r:0})},{c:9});
block('hai','Haie taillée',1,2,1,b=>{b.box(.94,.96,.9,0,0,0,'#86bf78',{r:.14});for(let i=0;i<10;i++)b.ball(.12,Math.sin(i*2.4)*.38,.25+(i*.13)%.7,Math.cos(i*2.4)*.4,i%2?'#97cd84':'#79b36c',{d:0})},{tint:0});
block('arb','Arbre en briques',2,6,2,b=>{b.cyl(.2,.26,1.2,0,0,0,TR,{n:8});b.box(1.6,.9,1.6,0,1,0,WH,{t:1,r:.12});b.box(1.1,.6,1.1,0,1.9,0,WH,{t:1,r:.12});b.box(.6,.45,.6,0,2.5,0,WH,{t:1,r:.1})},{c:3});
block('fle','Fleur en briques',1,2,1,b=>{b.cyl(.05,.05,.65,0,0,0,'#7fb56a',{n:6});for(let i=0;i<5;i++)b.cyl(.17,.17,.12,Math.cos(i*1.257)*.24,.68,Math.sin(i*1.257)*.24,WH,{t:1,n:10});b.cyl(.14,.14,.2,0,.66,0,'#ffd97a',{n:10})},{c:8});
// pièces spéciales
block('lum','Brique lumineuse',1,2,1,b=>{b.box(.98,1,.98,0,0,0,'#ffe9b5',{g:1.7,g0:.96});studs(b,1,1,1,'#fff3d6')},{tint:0,light:[0,.7,0,1]});
block('lan','Lanterne',1,2,1,b=>{b.box(.6,.1,.6,0,0,0,IR);b.box(.44,.6,.44,0,.1,0,'#ffe6a8',{g:1.6});b.cone(.46,.25,0,.7,0,IR,{n:4,ry:.785})},{tint:0,light:[0,.6,0,.9]});
block('rou','Roue',1,2,1,b=>{b.cyl(.49,.49,.4,0,.5,-.2,'#575365',{rx:HP,n:20});b.cyl(.28,.28,.46,0,.5,-.23,WH,{t:1,rx:HP,n:16});b.cyl(.08,.08,.5,0,.5,-.25,'#ffd97a',{rx:HP,n:8})},{c:9});
block('ess','Essieu 2×1',2,2,1,b=>{b.box(1.5,.4,.6,0,.55,0,WH,TI);for(const q of[-1,1])for(const x of[-.55,.55]){b.cyl(.32,.32,.22,x,.32,q*.39-.11,'#575365',{rx:HP,n:16});b.cyl(.15,.15,.26,x,.32,q*.39-.13,WH,{rx:HP,n:12})}},{c:0});
block('vol','Tableau de bord',1,2,1,b=>{spx(b,[[-.49,0],[.3,0],[.1,.7],[-.49,.7]],1);b.tor(.22,.04,0,.8,.12,IR,{rx:-.5});for(let i=0;i<3;i++)b.cyl(.07,.07,.05,-.28+i*.28,.7,-.25,['#f4856f','#ffd97a','#a9d48a'][i],{g:.8,n:9})},{c:11});
block('par','Pare-brise 2×1',2,2,1,b=>{b.poly([[-.49,0],[.3,0],[-.3,1],[-.49,1]],1.92,0,0,0,'#c9ecf1',{ry:-HP,g:.7});b.box(1.98,.1,.9,0,0,-.04,WH,TI);b.box(1.98,.08,.24,0,.92,-.38,WH,TI)},{c:0});
block('aig','Aile',4,1,2,b=>{b.poly([[-1.98,-.9],[1.6,-.3],[1.98,.3],[1.98,.9],[-1.98,.9]],.24,0,.26,0,WH,{t:1,rx:HP})},{c:9});
block('ant','Antenne',1,4,1,b=>{b.cyl(.2,.3,.2,0,0,0,WH,TI);b.cyl(.035,.05,1.7,0,.15,0,IR,{n:6});b.box(.5,.05,.05,0,1.2,0,IR);b.box(.34,.05,.05,0,1.45,0,IR);b.ball(.1,0,1.88,0,'#ff8d7a',{g:1.6,d:1})},{c:11});
block('par2','Parabole',1,2,1,b=>{b.cyl(.07,.1,.5,0,0,0,IR,{n:7});b.add(prim('parab',()=>{const g=new THREE.SphereGeometry(.45,16,6,0,7,0,1.1);return g.rotateX(Math.PI).translate(0,.45,0)}),0,.5,0,WH,{t:1,rx:.7});b.add(prim('parab2',()=>new THREE.CylinderGeometry(.4,.02,.15,16)),0,.62,.02,'#f4eeee',{rx:.7});b.cyl(.02,.02,.4,0,.6,0,IR,{rx:.7,n:5})},{c:9});
block('dra','Fanion',1,4,1,b=>{b.cyl(.04,.05,2,0,0,0,'#fffaf2',{n:7});for(let i=0;i<3;i++)b.box(.24,.6,.04,.13+i*.22,1.32-i*.03,Math.sin(i)*.05,WH,{t:1,w:i*.6,r:0})},{c:0});
block('coe','Cœur',1,2,1,b=>{for(const q of[-1,1])b.cyl(.27,.27,.4,q*.21,.66,-.2,WH,{t:1,rx:HP,n:18});b.box(.5,.5,.4,0,.24,0,WH,{t:1,rz:.785,r:.03});},{c:8});
block('eto','Étoile',1,2,1,b=>{const p=[];for(let i=0;i<10;i++){const a=i*.6283+HP,r=i%2?.22:.5;p.push([Math.cos(a)*r,.48+Math.sin(a)*r])}b.poly(p,.3,0,0,0,WH,TI)},{c:2});
block('coi','Coin rond',1,2,1,b=>b.poly([[-.49,-.49],...arcP(8,a=>[-.49+Math.cos(a)*.97,-.49+Math.sin(a)*.97])],1,0,.5,0,WH,{t:1,rx:HP}));
