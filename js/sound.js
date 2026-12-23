// Tout le son est synthétisé : vagues, oiseaux, boîte à musique, blocs
const Snd={ctx:null,on:true,music:true,
  init(){if(this.ctx)return;try{const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.out=c.createGain();this.out.gain.value=this.on?.8:0;this.out.connect(c.destination);
    const b=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const dl=c.createDelay(1),fb=c.createGain();dl.delayTime.value=.38;fb.gain.value=.34;this.echo=c.createGain();this.echo.gain.value=.4;this.echo.connect(dl);dl.connect(fb).connect(dl);dl.connect(this.out);
    // vagues
    const w=this.loop('lowpass',420,.0),l=c.createOscillator(),lg=c.createGain();w.gain.gain.value=.055;l.frequency.value=.11;lg.gain.value=.035;l.connect(lg).connect(w.gain.gain);l.start();
    this.dig=this.loop('bandpass',300,0);this.wat=this.loop('bandpass',1100,0);this.casc=this.loop('bandpass',1500,0);this.gro=this.loop('lowpass',95,0);this.tick()}catch(e){this.ctx=null}},
  loop(t,f,g){const c=this.ctx,s=c.createBufferSource(),q=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;q.type=t;q.frequency.value=f;q.Q.value=.8;a.gain.value=g;s.connect(q).connect(a).connect(this.out);s.start();return{gain:a,f:q}},
  tone(f,d,v,type='sine',f2,echo,at=0){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(this.out);if(echo)g.connect(this.echo);o.start(t);o.stop(t+d+.05)},
  hiss(f,d,v,type='bandpass'){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f*.4,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(q).connect(g).connect(this.out);s.start(t,Math.random());s.stop(t+d+.02)},
  SC:[0,2,4,7,9],
  block(y){const n=Math.round((y-SEA)*1.5)+5,f=262*2**((Math.floor(n/5)*12+this.SC[((n%5)+5)%5])/12);this.tone(Math.min(f,1900),.35,.13,'triangle',0,true);this.tone(170,.09,.2,'sine',80);this.hiss(2300,.05,.12)},
  thud(r){this.tone(150-Math.min(60,r*14),.22,.32,'sine',55);this.hiss(900,.12,.14);this.tone(523,.4,.05,'triangle',0,true,.04)},
  gronde(v){if(!this.ctx)return;const t=this.ctx.currentTime;this.gro.gain.gain.setTargetAtTime(v*1.5,t,.25);this.gro.f.frequency.setTargetAtTime(70+v*70,t,.2)},
  boum(k){this.tone(95,1.4,.55*k,'sine',24);this.hiss(420,1.8,.5*k,'lowpass');this.hiss(1500,.35,.2*k)},
  splash(r){this.hiss(1500,.5,.22);this.tone(420,.2,.08,'sine',190)},
  pop(){this.tone(560,.13,.12,'sine',230);this.hiss(1800,.06,.06)},
  cloche(){this.tone(880,.9,.03,'sine',0,true);this.tone(1175,.9,.025,'sine',0,true,.22)},
  ui(){this.tone(740,.07,.045,'triangle',880)},
  sculpt(k){if(!this.ctx)return;const t=this.ctx.currentTime;this.dig.gain.gain.setTargetAtTime(k===1?.16:0,t,.07);this.dig.f.frequency.setTargetAtTime(240+Math.random()*200,t,.08);this.wat.gain.gain.setTargetAtTime(k===2?.09:0,t,.08)},
  tick(){const c=this.ctx;if(!c)return;if(this.on&&!document.hidden){
      if(this.music){const r=[0,-3,-7,-5][Math.floor(c.currentTime/9.6)%4],n=1+(Math.random()*3|0);for(let i=0;i<n;i++){const s=this.SC[Math.random()*5|0]+12*(Math.random()*2|0);this.tone(392*2**((s+(r===-7?0:r===-5?-5:0))/12),2.2,.035,'sine',0,true,i*.3)}if(Math.random()<.45)for(const s of[0,7,16])this.tone(196*2**((r+s)/12),6,.018,'triangle')}
      if(U.uNight.value<.4&&Math.random()<.3){const f=1900+Math.random()*1300;for(let i=0;i<2+Math.random()*3;i++)this.tone(f,.09,.014,'sine',f*1.25,true,i*.13)}
      if(U.uNight.value>.6)for(let i=0;i<5;i++)this.tone(3900,.035,.006,'sine',0,false,i*.07)}
    setTimeout(()=>this.tick(),1200)},
  toggle(){this.on=!this.on;if(this.ctx)this.out.gain.setTargetAtTime(this.on?.8:0,this.ctx.currentTime,.1)}};
