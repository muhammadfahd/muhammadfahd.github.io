// All sound is synthesised here, no recordings. Snd.rate slows everything in slow motion.
const Snd=(()=>{
let ac,out,verb,noise,muted=false;
const S={rate:1,init(){
  if(ac){ac.resume();return}
  try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){return}
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=5;comp.attack.value=.001;comp.release.value=.12;
  out=ac.createGain();out.gain.value=muted?0:.8;out.connect(comp);comp.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // canyon reverb: diffuse decay plus separate wall echoes
  const n=ac.sampleRate*2.6|0,ir=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const b=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate;let e=Math.exp(-t*3.2)*.35;
    for(const[at,g]of[[.19+c*.03,.8],[.42-c*.04,.55],[.78+c*.05,.3]])if(t>at)e+=g*Math.exp(-(t-at)*22);
    lp+=((Math.random()*2-1)-lp)*(.5*Math.exp(-t*1.3)+.04);b[i]=lp*e}}
  verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.9;verb.connect(vg);vg.connect(out);
  // wind
  const w=ac.createBufferSource();w.buffer=noise;w.loop=true;w.playbackRate.value=.4;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g=ac.createGain();g.gain.value=.03;const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.07;lg.gain.value=.018;lf.connect(lg);lg.connect(g.gain);lf.start();const lh=ac.createGain();lh.gain.value=90;lf.connect(lh);lh.connect(f.frequency);w.connect(f);f.connect(g);g.connect(out);w.start();S.live=1;setInterval(()=>{if(!muted&&!document.hidden&&ac.state==='running')try{ambient()}catch(e){}},1000);
},mute(m){muted=m;if(out)out.gain.value=m?0:.8}};
// small sounds of the place: grass, a flag, a bird, insects that change with the hour
let place='afternoon',tick_=0;S.scene=n=>place=n;
function ambient(){tick_++;const R=Math.random,p=(R()-.5);if(R()<.16)hiss('bandpass',2600+R()*1500,1500,1.1+R(),.010+R()*.008,0,.1,.6);if(R()<.10)for(let i=0;i<6;i++)hiss('lowpass',420+R()*260,160,.06,.028,i*(.09+R()*.05),.05);
 if(R()<.035){const g=.016;tone(2500,1750,.55,g,0,1.4);tone(2560,1720,.5,g*.5,.03,1.2)}if(R()<.03)tone(210+R()*60,180,.35,.012,0,.5,'triangle');
 if(place==='morning'&&R()<.34){const f=3000+R()*1600,n=2+R()*4|0;for(let i=0;i<n;i++)tone(f*(1+R()*.2),f*(.8+R()*.4),.07,.010,i*.13,.5)}
 if(place==='afternoon'&&R()<.12)for(let i=0;i<14;i++)hiss('bandpass',5400,5200,.05,.006,i*.075,.05,9);
 if(place==='sunset'&&tick_%2===0){const f=4300+p*200;for(let i=0;i<4;i++)tone(f,f,.045,.0075,i*.062+R()*.01,.15)}}
function hiss(type,f0,f1,dec,gain,at=0,wet=0,q=.7){
  const r=S.rate,t=ac.currentTime+at/r,D=dec/r,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=noise;s.loop=true;s.playbackRate.value=r;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0*r,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1*r),t+D);
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0004,t+D);
  s.connect(f);f.connect(g);g.connect(out);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb)}
  s.start(t,Math.random()*1.5);s.stop(t+D+.02)}
function tone(f0,f1,dec,gain,at=0,wet=0,type='sine'){
  const r=S.rate,t=ac.currentTime+at/r,D=dec/r,o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0*r,t);o.frequency.exponentialRampToValueAtTime(Math.max(18,f1*r),t+D);
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0004,t+D);o.connect(g);g.connect(out);
  if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb)}o.start(t);o.stop(t+D+.02)}
const wrap=f=>(...a)=>{if(ac)try{f(...a)}catch(e){}};
const j=()=>.94+Math.random()*.12;
S.shot=wrap((p,quiet)=>{const k=j();
  if(quiet){hiss('lowpass',1500*k,240,.13,.5,0,.25);tone(150*k,50,.09,.35);hiss('bandpass',3200,1800,.03,.18);return}
  tone(p.low*.62*k,24,p.dec*1.5,p.thump*.75,.004,.1);hiss('bandpass',p.f*.8*k,p.f*.3,.05,p.body*.5,.002,.3,.6);if(p.act!==0){hiss('bandpass',2900*k,1900,.03,.16,.045,.05,3);hiss('bandpass',1700*k,1200,.035,.14,.08,.05,3)}
  hiss('highpass',2600*k,1400,.028,p.crack,0,.5);
  hiss('lowpass',p.f*k,170,p.dec,p.body,0,.55);
  hiss('bandpass',p.f*.32*k,260,p.dec*.7,p.body*.7,.004,.4,1.1);
  tone(p.low*k,32,p.dec*.85,p.thump,0,.3);
  hiss('lowpass',700,110,p.tail,p.body*.16,.05,.6)});
const clk=(f,g,at=0,d=.035)=>{hiss('bandpass',f*j(),f*.7,d,g,at,.04,2.5);tone(f*1.31,f*1.28,d*1.6,g*.13,at);tone(f*2.17,f*2.1,d,g*.07,at)};
S.tick=wrap(()=>{tone(2300,2100,.035,.1);tone(3400,3300,.02,.05,.01)});
S.click=wrap(()=>clk(3400,.35));
S.dry=wrap(()=>{clk(2600,.45);clk(1500,.2,.012)});
S.magOut=wrap(h=>{clk(2100/h,.4);hiss('bandpass',1300/h,800/h,.11,.22,.04,0,1.5)});
S.magIn=wrap(h=>{hiss('bandpass',900/h,1500/h,.09,.2,0,0,1.5);clk(1050/h,.95,.09,.055);clk(2500/h,.4,.105)});
S.back=wrap(h=>{hiss('bandpass',1500/h,2600/h,.08,.4,0,.04,1.2);clk(1700/h,.65,.075,.05)});
S.fwd=wrap(h=>{hiss('bandpass',2400/h,1400/h,.045,.35,0,.04,1.2);clk(1250/h,1,.035,.06);clk(3100/h,.35,.045)});
S.shell=wrap(()=>{clk(1500,.4);clk(2300,.35,.07)});
S.brass=wrap((v,big)=>{const f=big?1500:3900+Math.random()*1500;tone(f,f*.99,big?.05:.16,.07*v,0,.1);tone(f*1.52,f*1.5,.09,.04*v);if(big)hiss('bandpass',900,500,.04,.25*v)});
S.clunk=wrap(()=>{clk(520,.7,0,.08);clk(900,.3,.05)});
S.steel=wrap((size,dist)=>{const at=dist/343*S.rate,g=.34/(1+dist*.022),b=620/size;hiss('bandpass',4200,2500,.02,g,at,.3);[1,1.59,2.14,2.65,3.52].forEach((m,i)=>tone(b*m*j(),b*m*.995,(1.5-.24*i)*size**.4,g*[.6,.5,.35,.25,.15][i],at,.35))});
S.glass=wrap(dist=>{const at=dist/343*S.rate;hiss('highpass',4500,3000,.12,.4,at,.3);for(let i=0;i<9;i++)tone(2600+Math.random()*4500,2500,.05+Math.random()*.12,.07,at+Math.random()*.22,.2)});
S.thud=wrap(dist=>{const g=1/(1+dist*.05);hiss('lowpass',900,150,.09,.5*g,dist/343*S.rate,.1)});
const far=d=>[1/(1+d*.04),d/343*S.rate];
S.dirt=wrap(d=>{const[g,at]=far(d);hiss('lowpass',1500*j(),180,.12,.5*g,at,.15);hiss('highpass',3800,2600,.07,.1*g,at+.02,.05);if(Math.random()<.18)tone(2600+Math.random()*900,900,.35,.045*g,at,.6)});
S.wood=wrap(d=>{const[g,at]=far(d);hiss('bandpass',900*j(),420,.06,.7*g,at,.15,1.6);tone(260*j(),190,.07,.4*g,at,.1)});
S.paper=wrap(d=>{const[g,at]=far(d);hiss('bandpass',2300*j(),1200,.035,.55*g,at,.1,1);hiss('lowpass',500,200,.05,.3*g,at)});
S.step=wrap(wood=>{hiss('lowpass',wood?480:1100,140,wood?.07:.1,.16)});
S.beep=wrap(f=>tone(f,f,.16,.16,0,.1,'triangle'));
return S})();
