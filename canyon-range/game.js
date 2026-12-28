{
const $=i=>document.getElementById(i),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('canyon.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('canyon.'+k,JSON.stringify(v))}catch(e){}}};
const canvas=$('c');let ren;
try{ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){$('menu').querySelector('p').textContent='This browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.';document.querySelectorAll('#menu button').forEach(b=>b.hidden=true);$('boot')?.remove();throw e}
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.95;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.autoClear=false;
let viewSun=null,viewFill=null,fx=null,tier=0,relight=null,shadowNow=3,shade=1;const cam=new T.PerspectiveCamera(68,1,.05,700),vcam=new T.PerspectiveCamera(56,1,.006,20),scam=new T.PerspectiveCamera(10,1,.3,700),vs=new T.Scene(),scene=World.scene;
// reflections for metal
{const e=new T.Scene();e.background=new T.Color(0x2c2e30);const p=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 p(0x9fd0da,2.6,14,9,0,8,-3);p(0xffd9ac,7,2.2,7,8,3,3);p(0xfff0dc,5,1.4,8,-7,2,-3);p(0xc9a583,.8,16,3,0,-1,-9);p(0x3a332c,.5,16,16,0,-7,0);p(0xdfe9ee,3.2,9,.8,0,5,6);
 const pm=new T.PMREMGenerator(ren),t=pm.fromScene(e,.03).texture;vs.environment=t;scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m.isMeshStandardMaterial&&m.envMapIntensity===1)m.envMapIntensity=.62});let last=null;relight=n=>{World.setSky(n);const q=pm.fromScene(World.bounce(),.02,1,900);scene.environment=q.texture;last?.dispose();last=q;shadowNow=3}}
{const a=new T.DirectionalLight(0xffdfb8,2.5);a.position.set(.6,.9,.25);a.castShadow=true;a.shadow.mapSize.set(1024,1024);Object.assign(a.shadow.camera,{left:-.75,right:.75,top:.75,bottom:-.75,near:.05,far:3});a.shadow.bias=-.0012;a.shadow.normalBias=.0025;a.target.position.set(0,-.1,-.5);vs.add(a.target);viewSun=a;const b=new T.DirectionalLight(0x9fd6e0,.9);b.position.set(-4,2,1);const front=new T.DirectionalLight(0xfff2e0,.85);front.position.set(.5,1,5);const hm=new T.HemisphereLight(0xdcecec,0x9a7a5c,.95);viewFill=hm;vs.add(a,b,hm,front)}
const veil=new T.Mesh(new T.PlaneGeometry(60,40),new T.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=512;c.height=340;const x=c.getContext('2d'),q=x.createRadialGradient(262,176,4,262,186,62);q.addColorStop(0,'#8a8376');q.addColorStop(.35,'#565650');q.addColorStop(1,'#1b1f20');x.fillStyle=q;x.fillRect(0,0,512,340);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),transparent:true,opacity:0,toneMapped:false}));veil.position.z=-4;veil.visible=false;vs.add(veil);
const rig=new T.Group(),rig2=new T.Group();vs.add(rig,rig2);let old=null,oldT=0;

/* ---------- guns and their state ---------- */
const guns=GUNS.map(d=>{let o=null;const mk=()=>{if(!o){o=makeGun(d);o.visible=false;o.traverse(m=>{if(m.isMesh){m.castShadow=!m.material.transparent&&!m.isInstancedMesh&&!m.userData.glass;m.receiveShadow=true;m.frustumCulled=false}});rig.add(o)}return o};return{d,get o(){return mk()},get P(){return mk().userData.P},get mats(){return mk().userData.mats},get cats(){return mk().userData.cats},get made(){return!!o},drop(){if(!o)return;o.traverse(m=>{if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose();if(m.isInstancedMesh)m.dispose()});for(const m of o.userData.mats)m.dispose();o.removeFromParent();o=null;this.ex={}},ex:{},

 s:{mag:0,magIn:false,ch:'empty',open:false,safe:true,mode:0,wheel:Array(6).fill('empty'),i:0,out:false,tube:0},
 act:0,lift:0,mt:1,cyc:0,lh:0,lt:'fore',crane:0,spin:0,ham:0,next:0,trig:0}});
// a running mission sets this: {hold, zMin, allow(i), shot(), hit(), tick(dt)}
let hook=null;
const set=Object.assign({sens:1,auto:true,shake:true,q:'auto',sky:'afternoon'},store.get('set',{}));if(!World.SKY[set.sky])set.sky='afternoon';
let cycling=false,tapAt=-9,tap=false,zi=0,heat=0,roll=0,punch=0,markT=0,help=false;
let gi=clamp(store.get('gun',0)|0,0,GUNS.length-1),g=guns[gi],busy=false,time=0,slow=false,quiet=false,xray=false,inspect=false,playing=false,aiming=false,trigger=false,muted=false;
const st={shots:0,hits:0,last:''};
// shots and hits with each gun, kept in this browser
const use=store.get('use',{});let useT=0;const count=(d,k)=>{(use[d.id]??={s:0,h:0})[k]++;clearTimeout(useT);useT=setTimeout(()=>store.set('use',use),900)};
const tweens=[];
const tw=(d,fn)=>new Promise(res=>tweens.push({t:0,d,fn,res}));
const ease=t=>t*t*(3-2*t),wait=d=>tw(d,()=>{});
const hand=(to,d=.16)=>{g.lt=to;const a=g.lh,b=1;return tw(d,t=>g.lh=mix(a,b,ease(t)))},back=(d=.18)=>{const q=g,a=q.lh;return tw(d,t=>q.lh=mix(a,0,ease(t)))};
let msgT=0;const say=(t,d=1.6)=>{$('msg').textContent=t;$('msg').hidden=false;msgT=d};
const tmp=V(),ZP=V(0,0,1),toWorld=(x,y,f)=>g.o.localToWorld(V(x,y,-f));

/* loose bits: cases, magazines, shards. Live in the world, or in the close-up while inspecting */
const bits=[],SHELL={};
function bit(mesh,pos,vel,o={}){const v=inspect&&!o.world;mesh.position.copy(pos);mesh.quaternion.copy(o.q||new T.Quaternion());
 if(!v&&!o.world){mesh.position.applyMatrix4(cam.matrixWorld);mesh.quaternion.premultiply(cam.quaternion);vel.applyQuaternion(cam.quaternion)}
 (v?vs:scene).add(mesh);bits.push({m:mesh,v:vel,w:V((Math.random()-.5)*26,(Math.random()-.5)*26,(Math.random()-.5)*26),life:o.life||7,view:v,snd:o.snd,h:o.h||.012,n:0,drag:o.drag||0});if(bits.length>150){const b=bits.shift();b.m.removeFromParent()}}
function eject(kind){const d=g.d,sh=d.sh,m=g.o.userData.round(...d.rd,sh);
 if(kind==='spent'){if(!sh)m.children[2].visible=false;}
 const q=g.o.getWorldQuaternion(new T.Quaternion());bit(m,toWorld(.024,d.port[0]+.006,d.port[1]),V(1.3+Math.random()*.7,1.2+Math.random()*.6,.3+Math.random()*.5).applyQuaternion(q),{q,snd:sh?'big':'brass'})}
function dropMag(){const m=g.P.mag.clone();const q=g.o.getWorldQuaternion(new T.Quaternion());bit(m,g.P.mag.getWorldPosition(V()),V(0,-.7,0).applyQuaternion(q),{q,snd:'mag',h:.03});bits[bits.length-1].w.multiplyScalar(.12)}

/* ---------- handling steps ---------- */
// Hd is where the gun wants to be while it is handled; springs carry it there. bump() is a knock.
const Hd={x:0,y:0,z:0,rx:0,ry:0,rz:0},hs={x:0,y:0,z:0,rx:0,ry:0,rz:0},hv={x:0,y:0,z:0,rx:0,ry:0,rz:0},rk={x:0,y:0,z:0,rx:0,ry:0,rz:0},rv={x:0,y:0,z:0,rx:0,ry:0,rz:0},AX=['x','y','z','rx','ry','rz'];
const jig=()=>.86+Math.random()*.28,pz=(o={})=>{for(const a of AX)Hd[a]=(o[a]||0)*(o[a]?jig():1)},bump=o=>{for(const a in o)hv[a]+=o[a]*jig()};
// how each gun is turned to get at its magazine
const HOW=d=>d.magDir&&d.magDir[1]>0?{x:-.03,y:-.035,z:-.03,rx:-.34,ry:.28,rz:.22}:d.rock>0?{x:-.13,y:.135,z:-.20,rx:.36,ry:.70,rz:-.40}:d.len<.4?{x:-.055,y:.055,z:-.045,rx:.42,ry:.34,rz:-.46}:d.rock?{x:-.05,y:.05,z:-.09,rx:.12,ry:.42,rz:-.62}:{x:-.06,y:.055,z:-.10,rx:.26,ry:.46,rz:-.44};
const A={
 async mag(){const s=g.s,h=g.d.heft;if(s.magIn){pz(HOW(g.d));await hand('magH',.15);Snd.magOut(h);bump({y:.25,rx:.9});await tw(.13,t=>g.mt=t*t*.5);dropMag();bump({y:.35,rz:-1.1});g.mt=1;s.magIn=false;s.mag=0;sync();await back(.12)}
  else{pz(HOW(g.d));s.mag=g.d.cap;sync();g.mt=1;g.lt='magH';const l0=g.lh;await tw(.36,t=>{g.lh=mix(l0,1,Math.min(1,t*1.6));g.mt=1-ease(t)*.84});Snd.magIn(h);const up=g.d.magDir[1]>0?-1:1;await tw(.06,t=>g.mt=.16*(1-t*t));g.mt=0;s.magIn=true;bump({y:.62*up,rx:1.7*up,rz:.9});sync();await wait(.05);await back(.15)}},
 async rack(){const s=g.s,h=g.d.heft,b=g.d.bolt,tube=g.d.type==='tube',slow_=cycling?.35:1,rt=g.d.rackH[0]>0;if(b)pz({x:-.012*slow_,y:.012*slow_,z:.01,rx:.03,ry:.10*slow_,rz:.16*slow_});else if(tube)pz({y:.012,z:.012,rx:.045*slow_,rz:.10*slow_});else pz(g.d.len<.4?{x:-.045,y:.05,z:-.02,rx:.22,ry:.30,rz:.24}:{x:-.035,y:.03,z:-.04,rx:.14,ry:.26,rz:rt?.34:-.24});if(!tube)await hand('rackH',b?.1:.14);
  if(s.open){s.open=false;g.act=1}
  else{if(b){Snd.click();await tw(.11,t=>g.lift=ease(t))}Snd.back(h);bump({z:.42*h*slow_,rx:-.5*slow_});await tw(tube?.13:.12,t=>g.act=1-(1-t)**2.4);if(s.ch!=='empty'){eject(s.ch);s.ch='empty';sync()}await wait(.05)}
  const src=tube?s.tube:s.magIn?s.mag:0;
  if(!src&&s.magIn&&g.d.hold){s.open=true;g.act=0;sync();say('Magazine empty: the action locks open');return back()}
  if(src){tube?s.tube--:s.mag--}
  Snd.fwd(h);bump({z:-.55*h*slow_,rx:.8*slow_});await tw(b?.11:tube?.12:.055,t=>g.act=1-t*t);g.act=0;if(src)s.ch='live';if(b)await tw(.1,t=>g.lift=1-ease(t));sync();if(!tube)await back()},
 async shell(){const s=g.s,p=g.P.shell;if(s.tube>=g.d.cap)return say('Tube is full');pz({x:-.05,y:.06,z:-.05,rx:.20,ry:.30,rz:-.74});await hand('magH',.12);p.visible=true;await tw(.17,t=>p.position.set(0,mix(-.05,.026,Math.min(1,t*1.5)),-mix(.07,.16,ease(t))));Snd.shell();bump({y:.22,rx:.5,rz:.35*(s.tube%2?1:-1)});p.visible=false;s.tube++;sync();await back(.1)},
 async crane(){const s=g.s;pz({x:-.045,y:.05,z:-.02,rx:.16,ry:.34,rz:.30});await hand('rackH',.13);if(s.out){const a=g.crane;await tw(.2,t=>g.crane=a*(1-ease(t)));Snd.magIn(1.1);bump({rz:-2.6,x:.12});s.out=false}else{Snd.click();bump({rz:1.8});s.out=true;await tw(.24,t=>g.crane=ease(t))}sync();await back()},
 async chamber(){const s=g.s;if(!s.out)await A.crane();const i=s.wheel.indexOf('empty');if(i<0)return say(s.wheel.includes('spent')?'Eject the fired cases first':'All six chambers are full');pz({x:-.05,y:.045,z:-.03,rx:-.24,ry:.38,rz:.34});await hand('magH',.1);const r=g.P.rounds[i],z=.0062;s.wheel[i]='live';sync();await tw(.13,t=>r.position.z=z+.07*(1-ease(t)));Snd.shell();bump({z:-.12,rx:-.35});await back(.07)},
 async dump(){const s=g.s;if(!s.out)await A.crane();if(s.wheel.every(c=>c==='empty'))return say('Cylinder is already empty');pz({x:-.04,y:.02,z:-.02,rx:.95,ry:.28,rz:.30});await hand('magH',.2);Snd.back(1.1);bump({y:-.5,rx:1.4});await tw(.1,t=>g.P.rounds.forEach(r=>r.position.z=.0062+.025*t));
  s.wheel.forEach((c,i)=>{if(c==='empty')return;const m=g.o.userData.round(.0054,.05);if(c==='spent')m.children[2].visible=false;const q=g.P.rounds[i].getWorldQuaternion(new T.Quaternion());bit(m,g.P.rounds[i].getWorldPosition(V()),V((Math.random()-.5)*.3,-.2,.5+Math.random()*.3).applyQuaternion(q),{q,snd:'brass'})});
  s.wheel.fill('empty');s.i=0;sync();g.P.rounds.forEach(r=>r.position.z=.0062);await back()},
 async safe(){bump({rz:.5});g.s.safe=!g.s.safe;Snd.click();sync();await wait(.08)},
 async mode(){g.s.mode=(g.s.mode+1)%g.d.modes.length;Snd.click();sync();say(g.d.modes[g.s.mode]+' fire');await wait(.08)},
 async reload(){const s=g.s,d=g.d;
  if(d.type==='wheel'){if(s.wheel.every(c=>c==='live'))return say('Already loaded');if(!s.out)await A.crane();if(s.wheel.includes('spent'))await A.dump();while(s.wheel.includes('empty'))await A.chamber();s.i=0;await A.crane()}
  else if(d.type==='tube'){while(s.tube<d.cap)await A.shell();if(s.ch!=='live')await A.rack()}
  else{if(s.magIn&&s.mag===d.cap&&s.ch==='live')return s.safe?A.safe():say('Already loaded');if(s.magIn&&s.mag<d.cap)await A.mag();if(!s.magIn)await A.mag();if(s.ch!=='live')await A.rack()}
  if(s.safe)await A.safe()},
 async unload(){const s=g.s,d=g.d;if(d.type==='wheel'){if(!s.out)await A.crane();if(s.wheel.some(c=>c!=='empty'))await A.dump();await A.crane()}
  else if(d.type==='tube'){while(s.tube||s.ch!=='empty')await A.rack()}
  else{if(s.magIn)await A.mag();if(s.open||s.ch!=='empty')await A.rack()}
  if(!s.safe)await A.safe();say('Unloaded, chamber clear, safety on',2.2)}};
async function run(k,auto){if(busy||!A[k]||(hook&&hook.hold))return;if(loose()){takeApart(false);return say('Putting it back together first')}busy=true;cycling=!!auto;Snd.init();try{await A[k]()}finally{busy=cycling=false;pz();sync()}}

function actions(){const s=g.s,d=g.d,a=[];
 if(d.type==='mag')a.push(['F',s.magIn?'Remove magazine':'Insert magazine','mag'],['C',s.open?'Release '+d.what:d.bolt?'Work the bolt':'Rack '+d.what,'rack']);
 if(d.type==='tube')a.push(['F',g.d.sh?'Load one shell':'Load one round','shell'],['C',''+(g.d.lever?'Work the lever':'Pump the action')+'','rack']);
 if(d.type==='wheel')a.push(['F',s.out?'Close cylinder':'Open cylinder','crane'],['C','Load one round','chamber'],['G','Eject cases','dump']);
 a.push(['X',s.safe?'Safety off':'Safety on','safe']);if(d.modes.length>1)a.push(['V','Switch to '+d.modes[1-s.mode].toLowerCase(),'mode']);
 a.push(['R','Quick load','reload'],['U','Unload and clear','unload']);return a}
function next(){const s=g.s,t=g.d.type;
 if(t==='wheel'){if(s.out){if(s.wheel.includes('spent'))return['G','Eject the fired cases'];if(s.wheel.includes('empty'))return['C','Load a round, '+s.wheel.filter(c=>c==='empty').length+' chambers empty'];return['F','Close the cylinder']}if(!s.wheel.includes('live'))return['F','Open the cylinder to load']}
 else{if(t==='tube'&&!s.tube&&s.ch!=='live')return['F',g.d.sh?'Load shells into the tube':'Load rounds into the tube'];if(t==='mag'&&s.ch!=='live'){if(!s.magIn)return['F','Insert a full magazine'];if(!s.mag)return['F','Magazine empty, remove it']}
  if(s.ch!=='live')return['C',s.ch==='spent'?'Cycle out the fired case':s.open?'Release the '+g.d.what:'Bring a round into the chamber']}
 if(s.safe)return['X','Take the safety off'];return[null,'Ready to fire']}
function sync(){const s=g.s,d=g.d,P=g.P,w=d.type==='wheel';
 $('name').textContent=d.name;$('kind').textContent=d.kind;
 $('pips').className=w?'big':'';$('pips').innerHTML=w?s.wheel.map(c=>`<i class="${c==='empty'?'o':c==='spent'?'s':''}"></i>`).join(''):Array.from({length:d.cap},(_,i)=>`<i class="${i<(d.type==='tube'?s.tube:s.mag)?'':'o'}"></i>`).join('');
 const R=w?[['Cylinder',s.out?'Open':'Closed'],['Live rounds',s.wheel.filter(c=>c==='live').length+' of 6']]:[[d.type==='tube'?'Tube':'Magazine',d.type==='tube'?s.tube+' of '+d.cap:s.magIn?s.mag+' of '+d.cap:'Out'],['Chamber',s.open?'Open, empty':{live:'Live round',spent:'Fired case',empty:'Empty'}[s.ch]]];
 R.push(['Safety',s.safe?'On':'Off']);if(d.modes.length>1)R.push(['Fire',d.modes[s.mode]]);
 $('rows').innerHTML=R.map(r=>`<span>${r[0]}</span><b>${r[1]}</b>`).join('');
 const[k,t]=next();$('hint').textContent=(k&&!document.body.classList.contains('touch')?k+'  ':'')+t;$('hint').className=k?'':'ok';
 const h=actions().map(a=>`<button data-a="${a[2]}" class="${a[0]===k?'n':''}"><b>${a[0]}</b>${a[1]}</button>`).join('');if($('acts').dataset.h!==h){$('acts').innerHTML=h;$('acts').dataset.h=h}
 {const h=CLS.map((c,k)=>{const l=byClass.filter(i=>GUNS[i].cls===k),i=GUNS[gi].cls===k?gi:lastIn[k];return `<button data-k="${k}" aria-pressed="${GUNS[gi].cls===k}" aria-label="${c}: ${GUNS[i].name}"${l.some(ok)?'':' disabled'}><b>${k+1}</b><span>${GUNS[i].name}</span></button>`}).join('');if($('guns').dataset.h!==h){$('guns').innerHTML=h;$('guns').dataset.h=h}}
 for(const[i,v]of[['bI',inspect],['bX',xray],['bS',slow],['bH',quiet&&!!d.quiet],['bM',!muted]])$(i).setAttribute('aria-pressed',v);$('bA').textContent=apart?'Put together':'Take apart';$('bH').disabled=!d.quiet;$('bH').style.opacity=d.quiet?1:.45;
 if(w)P.rounds.forEach((r,i)=>{r.visible=s.wheel[i]!=='empty';r.children[2].visible=s.wheel[i]==='live'});
 else{const n=d.type==='tube'?s.tube:s.mag;P.rounds.forEach((r,i)=>r.visible=i<n);if(P.stack)for(const I of P.stack)I.count=n;P.live.visible=s.ch!=='empty';if(!d.sh)P.live.children[2].visible=s.ch==='live'}
 if(P.can)P.can.visible=quiet;
 for(const m of g.mats){const see=xray;if(m.transparent!==see){m.transparent=see;m.opacity=see?.2:1;m.depthWrite=!see;m.needsUpdate=true}}
 World.racks.forEach((r,i)=>r.g.visible=i!==gi||!playing);
 $('sc').textContent=drill?drill.n+' hits':st.hits+(st.hits===1?' hit':' hits');$('sl').textContent=drill?'':`${st.shots} ${st.shots===1?'shot':'shots'}${st.last?' · '+st.last:''}`}
const lastIn=CLS.map((_,k)=>GUNS.findIndex(d=>d.cls===k)),byClass=GUNS.map((_,i)=>i).sort((a,b)=>GUNS[a].cls-GUNS[b].cls),ok=i=>!hook||hook.allow(i);
function pickClass(k){const l=byClass.filter(i=>GUNS[i].cls===k&&ok(i));if(!l.length)return say('Not in this mission');pick(GUNS[gi].cls===k?l[(l.indexOf(gi)+1)%l.length]:l.includes(lastIn[k])?lastIn[k]:l[0])}
// only the last few models stay in memory
const recent=[];function evict(){const i=recent.indexOf(g);if(i>=0)recent.splice(i,1);recent.push(g);if(recent.length>6){const q=recent.shift();if(q!==old)q.drop()}}
const showGun=()=>guns.forEach((q,k)=>{if(k===gi||q.made)q.o.visible=k===gi});
function pick(i){if(busy||i<0||i>=GUNS.length)return;if(hook&&!hook.allow(i))return say('This mission does not use the '+GUNS[i].name);together(1);const was=g;gi=i;lastIn[GUNS[i].cls]=i;aiming=false;zi=0;showGun();g=guns[i];store.set('gun',i);evict();if(playing&&!inspect&&was!==g&&was.made){if(old){rig.add(old.o);old.o.visible=false}old=was;oldT=0;rig2.position.copy(rig.position);rig2.quaternion.copy(rig.quaternion);rig2.add(was.o);was.o.visible=true}for(const a of AX)rk[a]=rv[a]=0;draw=0;Snd.back(1.4);orbit.z=1;sync()}
/* ---------- take-apart view: parts float out and back, one after another ---------- */
let apart=false,pSel='';const loose=()=>Object.values(g.ex).some(w=>w.to||w.v>.02);
function takeApart(on){if(busy)return;apart=on;document.body.classList.toggle('apart',on);const l=on?g.cats:[...g.cats].reverse();l.forEach((k,i)=>{const w=g.ex[k.n]??={v:0,to:0,hold:0};w.to=on&&k.n!=='Receiver'?1:0;w.hold=i*.16;if(k.n!=='Receiver')setTimeout(()=>{if(inspect)on?Snd.magOut(1.2):Snd.magIn(1.2)},(i*.16+(on?0:.3))*1000/(slow?.22:1))});pSel='';partInfo();sync()}
function together(now){if(!g)return;for(const k of g.made?g.cats:[]){const w=g.ex[k.n];if(w){w.to=0;w.hold=0;if(now){w.v=0;k.g.position.set(0,0,0)}}}apart=false;document.body.classList.remove('apart');pSel='';partInfo()}
function partInfo(){const e=$('pinfo');e.hidden=!(inspect&&(apart||pSel));if(!e.hidden)e.textContent=pSel?pSel+'. '+(PART_INFO[pSel]||''):'Tap a label to move that part on its own.'}
let plKey='';function partLabels(){const box=$('parts'),on=inspect&&loose();box.hidden=!on;if(!on){plKey='';return}const w=innerWidth,h=innerHeight,key=gi+'';if(plKey!==key){plKey=key;box.querySelectorAll('button').forEach(b=>b.remove());$('pl').innerHTML=g.cats.map(()=>'<line/><circle r="3"/>').join('');for(const k of g.cats){const b=document.createElement('button');b.textContent=k.n;b.dataset.n=k.n;b.onclick=()=>{const w=g.ex[k.n]??={v:0,to:0,hold:0};if(k.n!=='Receiver'){w.to=w.to?0:1;w.hold=0;w.to?Snd.magOut(1.2):Snd.magIn(1.2)}pSel=k.n;apart=Object.values(g.ex).some(q=>q.to);partInfo();sync();b.blur()};box.append(b)}}
 g.o.updateMatrixWorld(true);const mid=V(0,0,0),L=g.cats.map(k=>{const p=k.g.localToWorld(k.c.clone()).project(vcam);return{k,x:(p.x*.5+.5)*w,y:(-p.y*.5+.5)*h}}),cy=L.reduce((s,q)=>s+q.y,0)/L.length;for(const q of L){q.lx=clamp(q.x,64,w-64);q.ly=q.y+(q.y<cy?-46:46)}
 L.sort((a,b)=>a.ly-b.ly);for(let n=0;n<4;n++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.abs(a.lx-b.lx)<112&&Math.abs(a.ly-b.ly)<37){const m=(37-Math.abs(a.ly-b.ly))/2+.5;if(a.ly<=b.ly){a.ly-=m;b.ly+=m}else{a.ly+=m;b.ly-=m}}}
 const ln=$('pl').children,bs=box.querySelectorAll('button');for(const q of L){const i=g.cats.indexOf(q.k);q.ly=clamp(q.ly,touch?130:70,h-64);bs[i].style.left=q.lx+'px';bs[i].style.top=q.ly+'px';bs[i].setAttribute('aria-pressed',pSel===q.k.n);const a=ln[i*2],c=ln[i*2+1];a.setAttribute('x1',q.x);a.setAttribute('y1',q.y);a.setAttribute('x2',q.lx);a.setAttribute('y2',q.ly);c.setAttribute('cx',q.x);c.setAttribute('cy',q.y)}}
let draw=1;const orbit={x:.12,y:-1.15,z:1};

/* ---------- firing ---------- */
const flashT=Look.flash;
const puffT=Look.puff;
const flash=new T.Sprite(new T.SpriteMaterial({map:flashT,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));flash.visible=false;vs.add(flash);
const fl=new T.PointLight(0xffb060,0,14,1.6),fl2=new T.PointLight(0xffb060,0,3,1.6);scene.add(fl);vs.add(fl2);let flT=0;
const FXK=()=>[1,.75,.45,.3][tier];const puffs=[];function puff(sc,p,v,c,s,life,op=.5){const m=new T.Sprite(new T.SpriteMaterial({map:puffT,color:c,transparent:true,opacity:op,depthWrite:false}));m.position.copy(p);m.scale.setScalar(s);m.material.rotation=Math.random()*6;sc.add(m);puffs.push({m,v,s,life,t:0,op});if(puffs.length>90){const q=puffs.shift();q.m.removeFromParent();q.m.material.dispose()}}
// hot flecks off steel, and chips off everything else
const SPN=150,spP=new Float32Array(SPN*6),spC=new Float32Array(SPN*6),sparks=[],spG=new T.BufferGeometry();spG.setAttribute('position',new T.BufferAttribute(spP,3));spG.setAttribute('color',new T.BufferAttribute(spC,3));
const spM=new T.LineSegments(spG,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));spM.frustumCulled=false;spM.visible=false;scene.add(spM);
const spark=(p,n,k)=>{k=Math.ceil(k*FXK());for(let i=0;i<k&&sparks.length<SPN;i++){const t=.16+Math.random()**2*.5;sparks.push({p:p.clone(),v:V((Math.random()-.5)*7,Math.random()*4.5-.8,(Math.random()-.5)*7).addScaledVector(n,2.5+Math.random()*5),t,T:t})}};
const chipG=new T.TetrahedronGeometry(1),slivG=new T.TetrahedronGeometry(1).scale(.35,3.2,.35),bitG=new T.PlaneGeometry(2,1.4),chipM={};
// k pieces of colour c. shape: 0 grit, 1 splinters, 2 paper scraps that flutter down
const chips=(p,n,c,k,s=.014,shape=0)=>{const m=chipM[c+shape]??=new T.MeshStandardMaterial({color:c,roughness:1,side:shape===2?T.DoubleSide:T.FrontSide});k=Math.max(1,Math.round(k*FXK()));for(let i=0;i<k;i++){const q=new T.Mesh(shape===1?slivG:shape===2?bitG:chipG,m);q.scale.setScalar(s*(.5+Math.random()));q.castShadow=tier<1;const f=shape===2?.55:1;bit(q,p.clone(),V((Math.random()-.5)*2.4*f,(1+Math.random()*2.6)*f,(Math.random()-.5)*2.4*f).addScaledVector(n,(1+Math.random()*1.8)*f),{world:1,life:shape===2?3.4:1.8+Math.random()*1.6,h:.008,drag:shape===2?3.4:0})}};
const at_=(p,n,k)=>p.clone().addScaledVector(n,k);
// what a bullet does to each kind of surface
function impact(kind,p,n,d,few){const k=few?.35:1,q=c=>Math.max(1,c*k);
 if(kind==='steel'){spark(p,n,q(16));puff(scene,at_(p,n,.05),n.clone().multiplyScalar(.7),0xb9b2a6,.10,.45,.55);puff(scene,at_(p,n,.02),n.clone().multiplyScalar(1.6),0x8d867c,.05,.25,.6);if(!few)chips(p,n,0x6b6660,3,.006)}
 else if(kind==='paper'){chips(p,n,0xe6dac0,q(4),.0075,2);puff(scene,at_(p,n,.03),n.clone().multiplyScalar(.5),0xe9dfca,.06,.4,.32)}
 else if(kind==='wood'){chips(p,n,0xb98f5c,q(7),.0095,1);chips(p,n,0x6d4a2c,q(3),.010);puff(scene,at_(p,n,.04),n.clone().multiplyScalar(.6),0xb89468,.13,.8,.5)}
 else if(kind==='rock'){chips(p,n,0xa46a44,q(6),.016);puff(scene,at_(p,n,.05),n.clone().multiplyScalar(1.1),0xc7926a,.30,.9,.85);puff(scene,at_(p,n,.1),V(.35*World.gust,.35,.1),0xc09070,.5,2.1,.45);if(Math.random()<.25)spark(p,n,4)}
 else{// loose ground: a quick spout, a skirt of dust, and a haze the wind takes
  if(!few||Math.random()<.4){puff(scene,p,V((Math.random()-.5)*.3,3.1,(Math.random()-.5)*.3),0x9c6a42,.16,.5,1);puff(scene,p,V((Math.random()-.5)*.4,1.8,(Math.random()-.5)*.4),0xb58356,.32,.85,.95);puff(scene,at_(p,n,.1),V(.45+World.gust*.9,.42,.12),0xc79c72,.6,2.8,.42)}puff(scene,p,V((Math.random()-.5)*1.1,.5,(Math.random()-.5)*1.1),0xb98a62,.40,1.2,.65);chips(p,n,0x7d4f2f,q(11),.015);chips(p,n,0xa8764c,q(5),.026)}}
const bullets=[],ray=new T.Raycaster();const rec={up:0,z:0,vz:0,r:0,vr:0,cp:0,cy:0};
const holeG=new T.PlaneGeometry(.07,.07),decal=map=>new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4}),holeM=decal(Look.hole),markM=decal(Look.splat),woodM=decal(Look.woodHole),dirtM=decal(Look.dirtMark),rockM=decal(Look.rockMark),holes=[];
const spread=()=>{const e=ease(aimT),d=g.d;return mix(d.spread*(1+heat*.9+going*.12),.0005+heat*.0012*(d.kick>1?.4:1),e)};
function pull(){const s=g.s,d=g.d;if(busy||time<g.next||playing&&(old||draw<.6))return;tap=false;Snd.init();if(loose()){trigger=false;return say('Put it back together first')}
 if(s.safe){Snd.click();g.next=time+.25;trigger=false;return say(touch?'The safety is on':'The safety is on. Press X')}
 if(s.open&&set.auto&&!s.out){trigger=false;Snd.dry();return void run('reload')}if(s.out||s.open){trigger=false;return say(s.out?'Close the cylinder first':'The action is open')}
 g.trig=1;g.next=time+60/d.rpm;
 if(d.type==='wheel'){g.ham=1;g.spin++;const c=s.wheel[s.i],i=s.i;s.i=(s.i+1)%6;if(c!=='live'){Snd.dry();trigger=false;if(set.auto&&!s.wheel.includes('live'))g.refill=time+.35;return sync()}s.wheel[i]='spent'}
 else{if(s.ch==='spent'){trigger=false;return run('rack')}
  if(s.ch!=='live'){Snd.dry();trigger=false;g.next=time+.25;if(set.auto)g.refill=time+.3;return sync()}
  if(d.bolt||d.type==='tube'){s.ch='spent';g.auto=time+.12}
  else{eject('spent');g.cyc=1;if(s.magIn&&s.mag>0)s.mag--;else{s.ch='empty';if(s.magIn)s.open=true}}}
 if(d.modes[s.mode]!=='Auto')trigger=false;
 const q=quiet&&d.quiet;Snd.shot(d.snd,q);
 const mz=toWorld(0,d.muzzle[0],d.muzzle[1]+(q?.16:.04));flash.position.copy(mz);flash.scale.setScalar((q?.05:.15+.06*Math.min(2,d.kick))*(.8+Math.random()*.5)*(1-aimT*.45));flash.material.color.setScalar(q?.6:3.2-aimT*1.4);flash.material.rotation=Math.random()*6;flash.visible=true;flT=.045;fl2.position.copy(mz);
 const dir=V(0,0,-1).applyQuaternion(cam.quaternion);fl.position.copy(cam.position).addScaledVector(dir,.8);
 for(let i=0;i<2;i++)puff(vs,mz,V((Math.random()-.5)*.16,.05+Math.random()*.12,-.45*Math.random()),0xd9d0c4,.05+i*.03,.55+i*.35,aimT>.7?.1:.2);
 {const j=()=>Math.random()*2-1,q=d.kick,r=d.rr||1,l=d.len<.4?1.25:1;rv.z+=1.35*q**.8;rv.y+=.10*q*l;rv.x+=j()*.10*q;rv.rx+=4.6*q**.85*r*l;rv.ry+=(j()*1.1+Math.sin(st.shots*1.3+q)*.7)*q*.8;rv.rz+=(j()*1.6+(st.shots%2?.5:-.5))*q}const k=mix(1,d.scope?.32:.6,aimT);if(!inspect){rec.cp+=.011*d.kick*k*(1+heat*.25);rec.cy+=((Math.random()-.5)*.009+Math.sin(st.shots*1.7+d.kick*3)*.003)*d.kick*k;if(set.shake){roll+=(Math.random()<.5?-1:1)*.006*d.kick*k;punch=Math.min(1,punch+.35*d.kick)}heat=Math.min(1,heat+.16*d.kick)}
 sync();if(inspect)return;
 const sp=spread(),n=d.pellets||1;const rise=.5*9.8*d.zero/(d.v*d.v);
 const right=V(1,0,0).applyQuaternion(cam.quaternion),up=V(0,1,0).applyQuaternion(cam.quaternion);const a0=Math.random()*7,r0=Math.sqrt(Math.random())*sp;const shot={hit:false,d};count(d,'s');hook?hook.shot(shot):st.shots++;
 for(let i=0;i<n;i++){const a=Math.random()*7,r=n>1?Math.sqrt(Math.random())*d.choke:0;const v=dir.clone().addScaledVector(right,Math.cos(a0)*r0+Math.cos(a)*r).addScaledVector(up,Math.sin(a0)*r0+Math.sin(a)*r+rise).normalize().multiplyScalar(d.v);bullets.push({p:cam.position.clone(),v,d:0,shot})}sync()}
function score(b,t,d){if(!b.shot.hit){b.shot.hit=true;st.hits++}st.last=t+' at '+Math.round(d)+' m'}
function land(b,h){const o=h.object,u=o.userData;if((u.plate||u.paper||u.prop||u.mt)&&!b.shot.mk){b.shot.mk=1;count(b.shot.d,'h');markT=.16;Snd.tick()}const d=cam.position.distanceTo(h.point),n=h.face?h.face.normal.clone().transformDirection(o.matrixWorld):V(0,0,1);if(n.dot(b.v)>0)n.negate();
 const few=!!g.d.pellets,mark=(m,s=1,up=.003,spin=1)=>{const k=new T.Mesh(holeG,m);k.scale.setScalar(s);k.position.copy(h.point).addScaledVector(n,up);k.lookAt(h.point.clone().add(n));if(spin)k.rotateZ(Math.random()*6);k.receiveShadow=true;scene.add(k);o.attach(k);holes.push(k);if(holes.length>140)holes.shift().removeFromParent()};
 if(u.mt){if(hook)hook.hit(u.mt,b,h,d)}
 else if(u.plate){const p=u.plate,l=o.worldToLocal(h.point.clone()),e=(.32+.34*g.d.kick)/(few?4:1)/Math.max(.55,p.size);p.v-=e*(3.4+Math.max(-1.2,-l.y/p.r)*1.4);p.tv+=e*l.x/p.r*7;if(!b.shot.rung){b.shot.rung=1;Snd.steel(p.size,d)}if(h.uv&&h.face.materialIndex===(p.sq?4:1))World.hitSteel(p,h.uv);impact('steel',h.point,n,d,few);score(b,'Steel',d);
  if(drill&&drill.p===p){drill.n++;Snd.beep(1320);lightNext()}}
 else if(u.paper){const pts=h.uv?World.hitPaper(u.paper,h.uv):0;Snd.paper(d);impact('paper',h.point,n,d,few);if(pts)score(b,pts+(pts===1?' point':' points'),d)}
 else if(u.prop){const p=u.prop;score(b,{can:'Can',bottle:'Bottle',melon:'Melon'}[p.ty],d);
  if(p.ty==='can'){Snd.steel(.35,d);p.v=b.v.clone().normalize().multiplyScalar(3+Math.random()*2).add(V((Math.random()-.5)*2,2.8,0));p.down=5}
  else{p.m.visible=false;p.down=5;const mel=p.ty==='melon',c=p.m.position;mel?Snd.thud(d*.3):Snd.glass(d);
   for(let i=0;i<(mel?20:15);i++){const s=mel?.02+Math.random()*.045:.012+Math.random()*.025,m=new T.Mesh(mel?new T.DodecahedronGeometry(s*.7):new T.TetrahedronGeometry(s),mel?(i%3?melIn:melOut):p.m.material);bit(m,V(c.x+(Math.random()-.5)*.1,c.y+Math.random()*.24,c.z),V((Math.random()-.5)*3.4,Math.random()*3.4,(Math.random()-.7)*3.4),{world:1,life:3.5,h:.01})}
   if(mel)puff(scene,c.clone().add(V(0,.14,0)),V(0,.3,0),0xe0452f,.5,.5,.6)}}
 else if(u.dust){if(n.y>.8)mark(dirtM,few?1.6:3.2,.035);impact('dirt',h.point,n,d,few);Snd.dirt(d)}
 else if(u.ring){mark(markM,1.1);impact('steel',h.point,n,d,few);Snd.steel(1.6,d)}
 else if(u.wood){mark(woodM,few?1.2:1.7,.003,0);impact('wood',h.point,n,d,few);Snd.wood(d)}
 else{mark(rockM,few?1.6:2.6,.01);impact('rock',h.point,n,d,few);Snd.dirt(d)}
 sync()}
const melIn=new T.MeshStandardMaterial({color:0xb8321f,roughness:.35}),melOut=new T.MeshStandardMaterial({color:0x3f7a30,roughness:.5});

/* ---------- 30 second drill ---------- */
let drill=null;
function lightNext(){for(const p of World.steel)p.fr.emissive.set(0);const c=World.steel.filter(p=>p.z>-60&&p!==drill.p);drill.p=c[Math.random()*c.length|0];drill.p.fr.emissive.set(0xff3a10)}
function toggleDrill(){if(drill){for(const p of World.steel)p.fr.emissive.set(0);drill=null;$('bD').textContent='Drill';return sync()}
 if(inspect)setInspect(false);drill={t:33,n:0,p:null};$('bD').textContent='Stop';say('Hit the glowing plate. Starting in 3',2.6);sync()}
function drillTick(dt){if(!drill)return;const a=drill.t;drill.t-=dt;if(a>30&&Math.ceil(a)!==Math.ceil(drill.t))Snd.beep(drill.t<=30?1300:760);if(a>30&&drill.t<=30)lightNext();
 $('sl').textContent=drill.t>30?'Get ready':Math.ceil(drill.t)+' s left';if(drill.t<=0){const n=drill.n,b=Math.max(n,store.get('best',0));store.set('best',b);Snd.beep(520);toggleDrill();say(`Time. ${n} plates hit, best ${b}`,5)}}

/* ---------- input ---------- */
const keys={};let yaw=0,pitch=0,look=null,touch=matchMedia('(pointer:coarse)').matches,noLock=false;const pos=V(0,1.65,.9);const move={x:0,y:0};
const useTouch=()=>{touch=true;document.body.classList.add('touch');sync()};
const locked=()=>document.pointerLockElement===canvas;
function lock(){if(touch||noLock||inspect||help)return;try{const p=canvas.requestPointerLock();p&&p.catch&&p.catch(()=>{if(!locked()&&!hadLock){fails++;if(fails>1){noLock=true;useTouch();say('Drag to look, use the Fire button or Space',4)}}})}catch(e){noLock=true;useTouch()}}
let fails=0,hadLock=false;document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('locked',locked());if(locked()){hadLock=true;if(inspect||help||!playing)document.exitPointerLock()}});document.addEventListener('pointerlockerror',()=>{});
function setInspect(v){if(!v)together(1);inspect=v;document.body.classList.toggle('inspecting',v);if(v){orbit.auto=true;orbit.x=.14;orbit.y=-1.1;orbit.z=1}aiming=false;trigger=false;if(v){document.exitPointerLock&&document.exitPointerLock();say(touch?'Drag to turn the gun':'Drag to turn, scroll to zoom, O to take it apart',3)}else lock();sync()}
function start(){Snd.init();playing=true;$('menu').hidden=true;$('ui').hidden=false;if(touch)document.body.classList.add('touch');showGun();if(coll&&!hook){intro=1;inP.copy(cam.position);inQ.copy(cam.quaternion);draw=1}else draw=0;coll=false;lock();canvas.focus({preventScroll:true});sync()}
$('go').onclick=start;$('bQ').onclick=()=>{document.exitPointerLock&&document.exitPointerLock();playing=false;together(1);inspect=false;document.body.classList.remove('inspecting');aiming=trigger=false;$('menu').hidden=false;$('ui').hidden=true;$('go').textContent=hook?'Back to the mission':'Back to the range';sync()};
const T1={KeyO:()=>{if(!inspect)setInspect(true);takeApart(!apart)},KeyI:()=>setInspect(!inspect),KeyZ:()=>{xray=!xray;if(xray&&!inspect)setInspect(true);sync()},KeyN:()=>{slow=!slow;Snd.rate=slow?.3:1;sync()},KeyH:()=>{if(!g.d.quiet)return say('No quiet can fits this one');quiet=!quiet;Snd.magIn(1.3);sync()},KeyM:()=>{muted=!muted;Snd.mute(muted);sync()},KeyT:toggleDrill,KeyB:()=>{World.resetPaper();say('Fresh paper and paint')},KeyL:()=>{const k=Object.keys(World.SKY);set.sky=k[(k.indexOf(set.sky)+1)%k.length];store.set('set',set);sky_();say(World.now.name)}};
const sky_=()=>{relight(set.sky);Snd.scene(set.sky)};sky_();
for(const k of['KeyO','KeyI','KeyZ','KeyN','KeyT','KeyB']){const f=T1[k];T1[k]=()=>hook?say('Not during a mission'):f()}
for(const[b,k]of[['bA','KeyO'],['bI','KeyI'],['bX','KeyZ'],['bS','KeyN'],['bH','KeyH'],['bD','KeyT'],['bM','KeyM']])$(b).onclick=()=>{T1[k]();$(b).blur()};
$('guns').onclick=e=>{const b=e.target.closest('button');if(b){pickClass(+b.dataset.k);b.blur()}};$('acts').onclick=e=>{const b=e.target.closest('button');if(b)run(b.dataset.a)};
let near=-1;
addEventListener('keydown',e=>{if(!playing||help||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(c==='Space'){e.preventDefault();if(!e.repeat)press();return}if(e.repeat){keys[c]=1;return}keys[c]=1;
 if(/^Digit[1-7]$/.test(c))return pickClass(+c[5]-1);if(c==='KeyQ'&&!inspect){aiming=!aiming;wasAim=aiming;return}if(c==='KeyE'&&near>=0)return pick(near);if(T1[c])return T1[c]();const a=actions().find(a=>'Key'+a[0]===c);if(a)run(a[2])});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='Space')trigger=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;trigger=aiming=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(!playing||help)return;Snd.init();if(e.pointerType==='touch'&&!touch)useTouch();
 if(inspect||touch||noLock){look={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return}
 if(!locked())lock()});
// Buttons are read from mouse events: pointer events stay silent when a second button goes down.
let aimAt=0,wasAim=false;const press=()=>{trigger=tap=true;tapAt=time},aimDown=()=>{wasAim=aiming;aiming=true;aimAt=performance.now()},aimUp=()=>{if(wasAim||performance.now()-aimAt>260)aiming=false}; // hold to aim, or tap to stay aimed
addEventListener('pointerup',e=>{if(look&&look.id===e.pointerId)look=null;});addEventListener('pointercancel',()=>{look=null;trigger=false});
const FOV=()=>g.d.scope?(g.d.zoom||[14,9,5.5])[clamp(zi,0,2)]:g.d.ads||48,zoomBy=n=>{const z=clamp(zi+n,0,2);if(z!==zi){zi=z;Snd.click();say(Math.round(Math.tan(68*Math.PI/360)/Math.tan(FOV()*Math.PI/360))+'x',.7)}};
const turn=(dx,dy,k)=>{const s=k*efov/68;yaw-=dx*s;pitch=clamp(pitch-dy*s,-1.45,1.45)};
addEventListener('mousemove',e=>{if(locked()){if(Math.abs(e.movementX)+Math.abs(e.movementY)>500)return;turn(e.movementX,e.movementY,.0021*set.sens);swx+=e.movementX;swy+=e.movementY}});let swx=0,swy=0;
addEventListener('mousedown',e=>{if(!playing||help)return;if(locked()){if(e.button===2)aimDown();if(e.button===0)press()}else if(noLock&&!inspect&&e.target===canvas&&e.button===2)aimDown()});addEventListener('mouseup',e=>{if(e.button===2)aimUp();if(e.button===0)trigger=false});
canvas.addEventListener('pointermove',e=>{if(!look||look.id!==e.pointerId)return;const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;if(inspect){orbit.auto=false;orbit.y+=dx*.009;orbit.x=clamp(orbit.x+dy*.009,-1.5,1.5)}else turn(dx,dy,.0052)});
canvas.addEventListener('wheel',e=>{if(inspect){e.preventDefault();orbit.z=clamp(orbit.z*(1+Math.sign(e.deltaY)*.09),.4,1.7)}else if(g.d.scope&&aiming){e.preventDefault();zoomBy(e.deltaY>0?-1:1)}else if(playing&&!busy){const l=byClass.filter(ok);pick(l[(l.indexOf(gi)+(e.deltaY>0?1:l.length-1))%l.length])}},{passive:false});
{const f=$('fire');f.onpointerdown=e=>{e.preventDefault();f.setPointerCapture(e.pointerId);press()};f.onpointerup=f.onpointercancel=()=>trigger=false;$('aim').onclick=()=>aiming=!aiming;$('zoomB').onclick=()=>{if(zi>1){zi=-1}zoomBy(1)};
 const s=$('stick'),k=s.firstElementChild,mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.max(1,Math.hypot(x,y));move.x=x/l;move.y=y/l;k.style.transform=`translate(${move.x*34}px,${move.y*34}px)`};let on=null;
 s.onpointerdown=e=>{on=e.pointerId;s.setPointerCapture(on);mv(e)};s.onpointermove=e=>{if(e.pointerId===on)mv(e)};s.onpointerup=s.onpointercancel=()=>{on=null;move.x=move.y=0;k.style.transform=''}}

/* ---------- frame ---------- */
function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);if(fx){const b=ren.getDrawingBufferSize(new T.Vector2());fx.size(b.x,b.y)}for(const c of[cam,vcam]){c.aspect=w/h;c.updateProjectionMatrix()}}addEventListener('resize',size);size();
const cur={p:V(.16,-.2,-.4),q:new T.Quaternion(),o:V()},eu=new T.Euler(0,0,0,'YXZ'),tq=new T.Quaternion();let runT=0,apT=0,efov=68,intro=0,strafe=0,scT=0,fing=1,coll=false;const inP=V(),inQ=new T.Quaternion(),corb={x:.12,y:-1.05,z:1,auto:true};let zf=48,going=0,lagX=0,lagY=0;let bob=0,stepAt=0,tilt=0,aimT=0,frame=0;
const hitWall=(x,z)=>World.walls.some(w=>x>w[0]-.3&&x<w[1]+.3&&z>w[2]-.3&&z<w[3]+.3);
function step(real){const dt=Math.min(real,.05)*(slow?.22:1),rd=Math.min(real,.05);time+=dt;frame++;
 for(let i=tweens.length;i--;){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.d);t.fn(k);if(k>=1){tweens.splice(i,1);t.res()}}
 if(msgT>0&&(msgT-=rd)<=0)$('msg').hidden=true;
 if(playing){drillTick(rd);if(hook)hook.tick(rd);}
 // walk
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+move.x,mz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+move.y;const l=Math.hypot(mx,mz);going=0;
 if(l>.1&&playing&&!inspect){const k=Math.max(1,l),sp=(keys.ShiftLeft||keys.ShiftRight?6.5:3.2)*(aiming?.5:1);going=sp;mx/=k;mz/=k;const s=Math.sin(yaw),c=Math.cos(yaw),dx=(mx*c+mz*s)*sp*rd,dz=(-mx*s+mz*c)*sp*rd;const nx=clamp(pos.x+dx,-12.5,12.5),nz=clamp(pos.z+dz,hook?hook.zMin:-112,7.6);if(!hitWall(nx,pos.z))pos.x=nx;if(!hitWall(pos.x,nz))pos.z=nz;bob+=sp*rd*2.1;if(bob>stepAt){stepAt=bob+Math.PI;Snd.step(pos.z>-1.6&&Math.abs(pos.x)<9.5)}}
 // camera
 const d=g.d;{const to=aiming&&playing&&!inspect&&(!busy||cycling)?1:0,sp=rd/(.13+.07*d.heft);aimT=clamp(aimT+Math.sign(to-aimT)*Math.min(sp,Math.abs(to-aimT)),0,1)}const scoped=d.scope&&aimT>.92;heat=Math.max(0,heat-dt*1.9);roll*=Math.exp(-rd*9);punch*=Math.exp(-rd*11);
 {const k=rec.cp*(1-Math.exp(-rd*36)),r=rec.up*(1-Math.exp(-rd*5));rec.cp-=k;rec.up+=k*.85-r;pitch=clamp(pitch+k-r,-1.45,1.45);yaw+=rec.cy}rec.cy=0;
 cam.position.copy(pos);cam.position.y+=Math.sin(bob*1)*.022*(going?1:0);const sw=aimT*(d.scope?.0006:.0011)*(inspect?0:1);eu.set(pitch+Math.sin(time*1.3)*sw,yaw+Math.sin(time*.9+1)*sw,roll);cam.quaternion.setFromEuler(eu);
 if(!playing){{const m=time*.05;eu.set(.05+Math.sin(m*1.3)*.02,.12+Math.sin(m)*.16,0);cam.position.set(1.4-Math.sin(m)*2.4,1.7+Math.sin(m*.8)*.25,-3.4-Math.sin(m*.6)*2)}cam.quaternion.setFromEuler(eu)}
 if(playing&&intro>0){intro=Math.max(0,intro-rd/.95);const e=1-ease(intro);cam.position.lerpVectors(inP,cam.position.clone(),e);cam.quaternion.slerpQuaternions(inQ,cam.quaternion.clone(),e)}
 zf+=(FOV()-zf)*(1-Math.exp(-rd*14));efov=68*(zf/68)**ease(aimT);const pip=!!(d.oc&&fx.rt),fov=(pip?68*(54/68)**ease(aimT):efov)*(1+punch*.018*(1-aimT*.6));if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
 if(playing&&!help&&!(hook&&hook.hold)){if(trigger||tap&&time-tapAt<.45)pull();else tap=false;if(g.refill&&time>g.refill&&!busy){g.refill=0;run('reload')}if(g.auto&&time>g.auto&&!busy){g.auto=0;if(set.auto&&g.s.ch==='spent')run('rack',1)}}
 {const e=clamp((aimT-.62)/.3,0,1),s=$('scope');s.hidden=!(d.scope&&e>0&&playing)||pip;s.dataset.r=d.scope===true?1:d.scope||1;s.style.opacity=e;const c=$('cross');c.hidden=aimT>.45||inspect||busy||!playing||intro>0;if(!c.hidden){const r=Math.round(12+spread()/Math.tan(cam.fov*Math.PI/360)*innerHeight);c.style.width=c.style.height=r+'px';c.style.margin=-r/2+'px';c.style.opacity=1-aimT*2}
  markT-=rd;$('hitm').hidden=markT<=0}
 // weapon pose
 // the old gun drops away before the next one comes up
 if(old){oldT+=dt/.15;const e=Math.min(1,oldT)**1.6;old.o.position.set(0,-.30*e,.05*e);old.o.rotation.x=-.75*e;old.o.rotation.z=.25*e;if(oldT>=1||!playing){old.o.visible=false;old.o.position.set(0,0,0);old.o.rotation.set(0,0,0);rig.add(old.o);old=null;draw=0}else draw=0}
 g.o.visible=!old;
 {const was=draw;draw=Math.min(1,draw+dt*(3.4-d.heft*.55));if(was<.8&&draw>=.8&&playing&&!inspect)bump({y:-.16,rx:.75,rz:.5})}
 const sub=Math.max(1,Math.ceil(dt/.009)),h_=dt/sub;for(let n=0;n<sub;n++)for(const a of AX){const r=a[0]==='r';hv[a]+=((Hd[a]-hs[a])*165-hv[a]*21)*h_;hs[a]+=hv[a]*h_;rv[a]+=(-rk[a]*(r?235:330)-rv[a]*(r?19:25))*h_;rk[a]+=rv[a]*h_}
 apT+=((apart?1:0)-apT)*(1-Math.exp(-rd*4));const long=d.len>.4;let tp,ko=1-Math.exp(-rd*10);const pipOn=pip&&aimT>.05&&playing;scT=pipOn?ease(clamp((aimT-.5)/.45,0,1)):0;
 if(inspect||!playing){const show=!playing,a=vcam.aspect,h=Math.tan(vcam.fov*Math.PI/360),dist=Math.max(d.len*.62/(h*Math.min(a,1.9)),d.len*.62,.3)*(show?1.15:orbit.z*(1+apT*.45));const wide=a>1.05,cl=innerWidth>700?Math.min(330,innerWidth*.4)/innerWidth:0,cd=Math.max(d.len*.54/(h*a*(1-cl)),d.len*.42,.2)*corb.z,ob=show?corb:orbit;
  if(ob.auto&&!look&&!(apart&&!show))ob.y+=rd*(show?.32:.22);
  tp=show?(coll?V(h*cd*a*cl,h*cd*(cl?.26:.50),-cd):wide?V(h*dist*a*.44,-.02*dist,-dist):V(0,-h*dist*.72,-dist*1.1)):V(0,.07*dist,-dist-.02);if(show&&!coll)eu.set(.16,-.95+Math.sin(time*.35)*.35,.0);else eu.set(ob.x,ob.y,0,'XYZ');tq.setFromEuler(eu);eu.order='YXZ';cur.o.lerp(V(0,-d.mid[1]-.02,d.mid[0]),ko);cur.p.lerp(tp,ko);cur.q.slerp(tq,look?1-Math.exp(-rd*30):ko);rig.position.copy(cur.p);rig.quaternion.copy(cur.q)}
 else{const e=ease(aimT),dr=1-draw,de=dr*dr*(3-2*dr),mid_=Math.sin(aimT*Math.PI)*(aiming?1:.6),eye=d.oc?.0+(d.eye+d.oc)*Math.max(1,.86/vcam.aspect)-d.oc:d.eye;
  tp=V(mix(long?.108:.092,0,e),mix(long?-.150:-.128,-d.sight,e),mix(long?-.335:-.43,-eye,e));
  // breathing, steps, sway from looking and strafing, sprint
  const calm=1-e*.93,w=going?1:0;tp.x+=(Math.cos(bob*.5)*.0075*w+Math.sin(time*.71)*.0011)*calm;tp.y+=(-Math.abs(Math.sin(bob*.5))*.0085*w+Math.sin(time*1.45)*.0017)*calm-de*.27;tp.z+=de*.05;
  lagX=mix(lagX,clamp(swx*.00045,-.034,.034),1-Math.exp(-rd*11));lagY=mix(lagY,clamp(swy*.00045,-.028,.028),1-Math.exp(-rd*11));swx=swy=0;strafe=mix(strafe,going?clamp(mx,-1,1):0,1-Math.exp(-rd*7));const lg=1-e*.86;tp.x-=lagX*lg+strafe*.006*calm;tp.y+=lagY*lg;
  const run=going>5&&!aiming&&!busy?1:0;runT=mix(runT,run,1-Math.exp(-rd*8));tp.x-=runT*.045;tp.y-=runT*(.02+Math.abs(Math.sin(bob*.5))*.016);tp.z+=runT*.03;tp.y-=mid_*.010;tp.z-=mid_*.012;
  const hq=1-e*(d.scope?.93:.72);tp.x+=hs.x*hq;tp.y+=hs.y*hq;tp.z+=hs.z*hq;
  eu.set(hs.rx*hq-de*1.05-runT*.30+lagY*1.3*lg+Math.sin(bob)*.006*w*calm,mix(.045,0,e)+hs.ry*hq+runT*.72-lagX*1.7*lg+Math.cos(bob*.5)*.008*w*calm+de*.35,hs.rz*hq+lagX*1.25*lg-strafe*.055*calm-mid_*.11+runT*.14-de*.42);tq.setFromEuler(eu);
  const k=1-Math.exp(-rd*(aimT>.02?26:17)*(1-intro*.8));cur.o.lerp(V(),intro>0?ko:Math.max(ko,.35));cur.p.lerp(tp,k);cur.q.slerp(tq,k);rig.position.copy(cur.p);rig.quaternion.copy(cur.q)}
 {const e=ease(aimT)*(playing&&!inspect?1:0),kr=mix(1,d.scope?.10:.34,e),kp=mix(1,d.scope?.30:.72,e);if(!old)g.o.position.set(cur.o.x+rk.x*kp,cur.o.y+rk.y*kp,cur.o.z+rk.z*kp);g.o.rotation.set(rk.rx*kr,rk.ry*kr,rk.rz*kr)}
 rig.visible=!(scoped&&!pip);{const t=$('zoomB');if(t)t.hidden=!scoped}veil.visible=veil.material.opacity>.01||inspect||coll;veil.material.opacity=mix(veil.material.opacity,inspect?1:coll&&!playing?.985:0,ko);
 // moving parts
 const P=g.P;g.cyc=Math.max(0,g.cyc-dt*(d.rpm/60)*1.35);const a=Math.max(g.s.open?1:0,g.act,g.cyc>0?Math.sin(Math.min(1,g.cyc)*Math.PI):0);
 if(P.slide)P.slide.position.z=P.slide.userData.b.z+a*d.travel;if(P.lever)P.lever.rotation.x=a*.95;if(P.knob)P.slide.rotation.z=g.lift*1.15;if(P.live&&P.slide&&g.s.ch!=='empty')P.live.position.z=-(d.port[1]+.03)+g.act*.03;
 if(P.mag){P.mag.visible=g.s.magIn||g.mt<1;const m=d.magDir;P.mag.position.set(m[0]*g.mt*.2,m[1]*g.mt*.2,m[2]*g.mt*.2);if(d.rock)P.mag.rotation.x=d.rock*Math.min(1,g.mt*2.2)}
 g.trig=Math.max(0,g.trig-dt*8);if(P.trigger)P.trigger.position.z=g.trig*.005;
 if(d.type==='wheel'){P.crane.rotation.z=g.crane*1.5;const to=g.spin*Math.PI/3;g.sp=mix(g.sp||0,to,1-Math.exp(-dt*32));P.cyl.rotation.z=-g.sp;g.ham=Math.max(0,g.ham-dt*5);P.hammer.rotation.x=(1-g.ham)*.0+(g.ham>.75?.1:Math.sin(Math.min(1,g.ham*1.3)*Math.PI)*.5)}
 for(const k of g.cats){const w=g.ex[k.n];if(w){w.v+=clamp(w.to-w.v,-dt*2.6,dt*2.6)*(w.hold>0?0:1);w.hold-=dt;const q=ease(w.v);k.g.position.copy(k.d).multiplyScalar(q+Math.sin(w.v*Math.PI)*.05);k.g.position.y+=Math.sin(w.v*Math.PI)*.006}}partLabels();
 // hands: each goes to the part it is working, and the forearms follow from the elbows
 if(P.lh){const show=playing&&!inspect;P.lh.visible=P.rh.visible=P.la.visible=P.ra.visible=show;if(show){const f=d.fore,L=g.lh,rk_=g.lt==='rackH',right=rk_&&d.rackH[0]>0&&d.type!=='wheel',t=right?f:d[g.lt]||f,sl=d.type==='tube'&&!d.lever?a*d.travel:0,mg=g.lt==='magH'&&d.type==='mag'?g.mt:0,m=d.magDir||[0,0,0],arc=Math.sin(L*Math.PI)*.022;
  P.lh.position.set(mix(f[0],t[0]+m[0]*mg*.2,L)-arc*.6,mix(f[1],t[1]+m[1]*mg*.2,L)-arc,-mix(f[2]-sl,t[2]-m[2]*mg*.2-(rk_&&!d.lever&&!right?a*(d.travel||0):0),L));
  const top=m[1]>0&&g.lt==='magH',over=rk_&&!right&&(d.len<.4&&d.type==='mag');P.lh.rotation.set(top?0:g.lt==='magH'&&d.len<.4?-.3*L:0,0,(over?-1.25:top?-2.3:rk_&&!right&&long?-.55:0)*L);
  if(P.lp.cradle){const c=L<.45||right||d.type==='tube'&&rk_;P.lp.cradle.visible=c;P.lp.wrap.visible=!c}
  const R=P.r0??=P.rh.position.clone(),q=right?L:0;P.rh.position.set(mix(R.x,d.rackH[0]+.004,q),mix(R.y,d.rackH[1]+g.lift*.03,q),mix(R.z,-d.rackH[2]+a*(d.travel||0),q));P.rh.rotation.set(0,0,q*-.9);if(d.lever){P.rh.position.y-=a*.036;P.rh.position.z-=a*.040;P.rh.rotation.x=a*.62}
  fing=mix(fing,g.s.safe||busy&&!cycling||runT>.4?1:0,1-Math.exp(-rd*12));P.ix.rotation.set(fing*.20,-fing*.16+g.trig*.13,0);
  for(const[h,arm,w,e]of[[P.lh,P.la,P.lp.cradle&&P.lp.cradle.visible?P.wl.cradle:P.wl.wrap,long?[-.20,-.30,.26]:[-.19,-.25,.30]],[P.rh,P.ra,P.wr,long?[.17,-.27,.30]:[.16,-.24,.34]]]){tmp.set(w[0],w[1],-w[2]).applyQuaternion(h.quaternion).add(h.position);arm.position.copy(tmp);tmp.set(e[0],e[1],e[2]).sub(arm.position).normalize();arm.quaternion.setFromUnitVectors(ZP,tmp)}}}
 // the same sun lights the gun: it swings round as you turn, and dims under the roof
 {const P=World.now,roof=playing&&!inspect&&Math.abs(pos.x)<10&&pos.z>-1.9,free=playing&&!inspect;shade=mix(shade,roof?.42:1,1-Math.exp(-rd*4));if(free){tmp.set(...P.sun).normalize().applyQuaternion(tq.copy(cam.quaternion).invert());tmp.y=Math.max(.25,tmp.y);tmp.z=Math.max(-.25,tmp.z);tmp.normalize()}else tmp.set(.55,.8,.23);viewSun.position.lerp(tmp.multiplyScalar(1.15).add(viewSun.target.position),1-Math.exp(-rd*9));viewSun.color.set(P.sc);viewSun.intensity=free?P.si*.72*shade*P.view:2.5;viewFill.intensity=free?(.62+shade*.45)*P.view:.95}
 // sights and scope follow the gun
 rig.updateMatrixWorld(true);g.o.getWorldQuaternion(tq);Kit.ax.value.set(0,0,-1).applyQuaternion(tq);Kit.up.value.set(0,1,0).applyQuaternion(tq);Kit.rt.value.set(1,0,0).applyQuaternion(tq);
 if(P.lens){const U=Kit.scopeU,th=Math.tan(vcam.fov*Math.PI/360);P.lens.getWorldPosition(tmp);const z=Math.max(.012,-tmp.z);U.c.value.set(tmp.x/z/th,tmp.y/z/th);U.rad.value=P.lens.userData.r/z/th;U.on.value=scT;U.ret.value=d.scope===true?1:d.scope;U.sh.value.set(-U.c.value.x*.9+lagX*5,-U.c.value.y*.9-lagY*5+rk.z*1.5)}
 // effects
 flT-=dt;flash.visible=flT>0;if(flash.visible)flash.position.copy(toWorld(0,d.muzzle[0],d.muzzle[1]+(quiet&&d.quiet?.16:.03)));fl.intensity=.3*(flT>0&&!quiet?22:0);fl2.intensity=flT>0?1.5:0;
 for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt/p.life;if(p.t>=1){p.m.removeFromParent();p.m.material.dispose();puffs.splice(i,1);continue}p.m.position.addScaledVector(p.v,dt);p.m.scale.setScalar(p.s*(1+p.t*2.2));p.m.material.opacity=p.op*(1-p.t)}
 spM.visible=sparks.length>0;if(spM.visible){for(let i=sparks.length;i--;){const p=sparks[i];p.t-=dt;if(p.t<0){sparks.splice(i,1);continue}p.v.y-=9.8*dt;p.p.addScaledVector(p.v,dt);if(p.p.y<.0&&p.v.y<0){p.p.y=0;p.v.y*=-.45;p.v.x*=.6;p.v.z*=.6}}sparks.forEach((p,i)=>{const j=i*6,q=p.t/p.T,k=.016;spP[j]=p.p.x;spP[j+1]=p.p.y;spP[j+2]=p.p.z;spP[j+3]=p.p.x-p.v.x*k;spP[j+4]=p.p.y-p.v.y*k;spP[j+5]=p.p.z-p.v.z*k;spC[j]=9*q;spC[j+1]=5.2*q*q;spC[j+2]=1.8*q*q*q;spC[j+3]=1.4*q;spC[j+4]=.4*q;spC[j+5]=0});spG.setDrawRange(0,sparks.length*2);spG.attributes.position.needsUpdate=spG.attributes.color.needsUpdate=true}
 for(let i=bullets.length;i--;){const b=bullets[i];b.v.y-=9.8*dt;const sl=b.v.length(),seg=sl*dt;ray.set(b.p,tmp.copy(b.v).divideScalar(sl));ray.near=0;ray.far=seg;const h=ray.intersectObjects(World.solid,false).find(h=>h.object.visible);if(h){land(b,h);bullets.splice(i,1);continue}b.p.addScaledVector(b.v,dt);b.d+=seg;if(b.d>330)bullets.splice(i,1)}
 for(let i=bits.length;i--;){const b=bits[i];b.life-=dt;if(b.life<0){b.m.removeFromParent();bits.splice(i,1);continue}if(b.rest)continue;b.v.y-=9.8*dt*(b.view?.45:b.drag?.32:1);if(b.drag){b.v.multiplyScalar(Math.exp(-b.drag*dt));b.v.x+=(World.gust*2.2+Math.sin(time*7+i)*1.2)*dt;b.w.multiplyScalar(Math.exp(-dt*.6))}b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.w.x*dt;b.m.rotation.y+=b.w.y*dt;b.m.rotation.z+=b.w.z*dt;
  if(!b.view){const p=b.m.position,fy=(Math.abs(p.x)<7&&p.z>-1.12&&p.z<-.38&&p.y>.9?1.04:Math.abs(p.x)<9.5&&p.z>-1.6?.03:-.02)+b.h;if(p.y<fy&&b.v.y<0){p.y=fy;const sp=-b.v.y;b.v.y*=-.36;b.v.x*=.55;b.v.z*=.55;b.w.multiplyScalar(.5);if(b.n++<3&&b.snd)b.snd==='mag'?Snd.clunk():Snd.brass(Math.min(1,sp*.4),b.snd==='big');if(sp<.5){b.rest=1;b.m.rotation.x=0;b.m.rotation.z=b.snd==='mag'?Math.PI/2:0}}}else if(b.m.position.y<-1.5)b.life=0}
 for(const p of World.steel){if(Math.abs(p.a)+Math.abs(p.v)+Math.abs(p.tw)+Math.abs(p.tv)<.0004)continue;p.v+=(-Math.sin(p.a)*34/Math.max(.7,p.size)-p.v*.85)*dt;p.v=clamp(p.v,-9,9);p.a=clamp(p.a+p.v*dt,-1.25,1.25);p.tv+=(-p.tw*70-p.tv*1.7)*dt;p.tw=clamp(p.tw+p.tv*dt,-.7,.7);p.piv.rotation.set(-p.a,p.tw,p.tw*.10)}
 for(const p of World.paper){p.v+=(-p.a*420-p.v*7+World.gust*.35*Math.sin(time*5+p.z))*dt;p.a+=p.v*dt;p.g.rotation.x=p.a}
 for(const p of World.props){if(p.down<=0)continue;p.down-=dt;if(p.v){p.v.y-=9.8*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x-=9*dt;if(p.m.position.y<.03){p.m.position.y=.03;p.v.set(p.v.x*.5,Math.abs(p.v.y)*.3,p.v.z*.5);if(p.v.length()<.5)p.v.set(0,0,0)}}if(p.down<=0){p.v=null;p.m.visible=true;p.m.position.copy(p.home);p.m.rotation.set(0,0,0)}}
 // gun wall
 near=-1;if(playing&&!hook&&!inspect&&pos.z>4.6&&Math.abs(Math.cos(yaw)+1)<.8){let b=1.2;const ds=(8.1-pos.z)/-Math.cos(yaw),ax=pos.x-Math.sin(yaw)*ds,ay=1.65+Math.tan(pitch)*Math.abs(ds);World.racks.forEach((r,i)=>{const q=Math.hypot((r.x-ax)/1.05,(r.y-ay)/.62);if(q<b){b=q;near=i}});if(near===gi)near=-1;if(near>=0&&!busy&&msgT<.2)say(touch?'Tap here to take the '+GUNS[near].name:'E  Take the '+GUNS[near].name,.3)}
 if(playing&&!help&&!inspect&&!touch&&!locked()&&!noLock&&msgT<=0)say('Click the range to take control',.3);
}
const TIER=[{px:1.75,hdr:4,sh:[3072,2048],ev:2,ao:1},{px:1.25,hdr:4,sh:[2048,1408],ev:3},{px:1,hdr:0,sh:[1024,704],ev:5},{px:.72,hdr:0,sh:[1024,704],ev:10}];// Automatic begins at a level the graphics chip should manage, then steps down if it can't
const firstTier=(()=>{let n='';try{const c=ren.getContext(),e=c.getExtension('WEBGL_debug_renderer_info');n=String(c.getParameter(e?e.UNMASKED_RENDERER_WEBGL:c.RENDERER))}catch(e){}if(/swiftshader|llvmpipe|basic render|mali|powervr|adreno|intel(?!.*(arc|iris|xe))/i.test(n))return 2;return touch||/iris|xe|apple gpu|radeon\(tm\) graphics|vega/i.test(n)?1:0})();
tier=set.q==='auto'?clamp(store.get('tier',firstTier),firstTier,3):{high:0,medium:1,low:2}[set.q]??1;
const canHDR=ren.capabilities.isWebGL2&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float'));
function quality(n){tier=clamp(n,0,3);const q=TIER[tier];ren.setPixelRatio(Math.min(devicePixelRatio,q.px));World.setLevel(tier);shadowNow=3;if(World.sun.shadow.mapSize.x!==q.sh[0]){World.sun.shadow.mapSize.set(...q.sh);World.sun.shadow.map?.dispose();World.sun.shadow.map=null}viewSun.castShadow=tier<2;size()}
{const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,un)=>new T.ShaderMaterial({vertexShader:v,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}),U=x=>({value:x}),q=new T.Mesh(new T.PlaneGeometry(2,2),null);q.frustumCulled=false;const s=new T.Scene();s.add(q);const o=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const down=M('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);c+=min(texture2D(a,u+d*p).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}',{a:U(null),p:U(new T.Vector2())}),
 blur=M('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.316;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:U(null),p:U(new T.Vector2())}),
 out=M(`uniform sampler2D a,b;uniform float t,v,asp;uniform vec4 fo;uniform float fr;vec3 aces(vec3 x){x*=.86;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 d=(u-.5)*vec2(asp,1.);vec3 c=texture2D(a,u).rgb;float m=fo.x*smoothstep(fr,fr*1.32+.1,length(d*2.-fo.yz));if(m>.02){float w=1.;for(int i=0;i<14;i++){float j=float(i)+.5,q=j*2.39996,k=sqrt(j/14.)*m*fo.w;c+=min(texture2D(a,u+vec2(cos(q)/asp,sin(q))*k).rgb,vec3(6.));w+=1.;}c/=w;}c+=texture2D(b,u).rgb*.42;c*=1.-v*smoothstep(.35,1.1,length(d));c=aces(c);float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.04);c=mix(c*vec3(.95,1.,1.06),c*vec3(1.04,1.,.95),smoothstep(.1,.7,l));c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(u+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{a:U(null),b:U(null),t:U(0),v:U(.34),asp:U(1),fo:U(new T.Vector4()),fr:U(1)});
 // contact shading (High): darkens creases, corners and the foot of everything that stands on the ground
 const aoU={dep:U(null),px:U(new T.Vector2()),tn:U(new T.Vector2()),nf:U(new T.Vector2())},ao=M(`uniform sampler2D dep;uniform vec2 px,tn,nf;float Z(vec2 q){return nf.x*nf.y/(nf.y-texture2D(dep,q).r*(nf.y-nf.x));}vec3 P(vec2 q){q=(floor(q*2./px+.01)+.5)*px*.5;float z=Z(q);return vec3((q*2.-1.)*tn*z,-z);}
 void main(){vec3 p=P(u);float z=-p.z;if(z>75.){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float R=.34+z*.022,sr=min(.16,R/(tn.y*2.*z)),h=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*6.283,s=0.;for(int i=0;i<12;i++){float a=(float(i)+.5)/12.,g=float(i)*2.39996+h;vec2 uu=u+vec2(cos(g)*tn.y/tn.x,sin(g))*sr*a;if(uu.x<0.||uu.y<0.||uu.x>1.||uu.y>1.)continue;vec3 v=P(uu)-p;float vv=dot(v,v),f=max(0.,R*R-vv);s+=f*f*f*max(0.,(dot(v,n)-.004-z*.0022)/(vv+.0006*z+.001));}
 float o=max(0.,1.-s*1.25/(R*R*R*R*R*R)*R*5./12.);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,75.,z)),z,0.,1.);}`,aoU),
 aoB=M('uniform sampler2D a;uniform vec2 p;void main(){vec2 c=texture2D(a,u).rg;float s=c.r,w=1.;for(int i=-3;i<4;i++)if(i!=0){vec2 q=texture2D(a,u+p*float(i)).rg;float k=step(abs(q.g-c.g),.05+c.g*.03);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}',{a:U(null),p:U(new T.Vector2())}),
 aoM=M('uniform sampler2D a;void main(){float o=texture2D(a,u).r;gl_FragColor=vec4(mix(vec3(.16,.13,.13),vec3(1.),o),1.);}',{a:U(null)});aoM.blending=T.MultiplyBlending;aoM.transparent=true;
 fx={rt:null,A:null,B:null,S:null,N:null,O:null,occ(){const go=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(s,o)},w=fx.N.width,h=fx.N.height,th=Math.tan(cam.fov*Math.PI/360);aoU.dep.value=fx.rt.depthTexture;aoU.px.value.set(1/w,1/h);aoU.tn.value.set(th*cam.aspect,th);aoU.nf.value.set(cam.near,cam.far);go(ao,fx.N);aoB.uniforms.a.value=fx.N.texture;aoB.uniforms.p.value.set(1/w,0);go(aoB,fx.O);aoB.uniforms.a.value=fx.O.texture;aoB.uniforms.p.value.set(0,1/h);go(aoB,fx.N);aoM.uniforms.a.value=fx.N.texture;go(aoM,fx.rt)},
 size(w,h){fx.rt?.depthTexture?.dispose();for(const k of['rt','A','B','S','N','O'])fx[k]?.dispose();fx.rt=fx.S=fx.N=fx.O=null;Kit.scopeU.res.value.set(w,h);if(!TIER[tier].hdr||!canHDR)return;const o={type:T.HalfFloatType,depthBuffer:false};fx.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:TIER[tier].hdr});if(TIER[tier].ao){fx.rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);fx.N=new T.WebGLRenderTarget(w>>1,h>>1,o);fx.O=new T.WebGLRenderTarget(w>>1,h>>1,o)}fx.A=new T.WebGLRenderTarget(w>>2,h>>2,o);fx.B=new T.WebGLRenderTarget(w>>2,h>>2,o);out.uniforms.asp.value=w/h;const z=Math.min(tier?512:896,h);fx.S=new T.WebGLRenderTarget(z,z,{type:T.HalfFloatType,samples:tier?2:4});Kit.scopeU.map.value=fx.S.texture},
 run(){const go=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(s,o)},w=fx.A.width,h=fx.A.height;down.uniforms.a.value=fx.rt.texture;down.uniforms.p.value.set(.25/w,.25/h);go(down,fx.A);blur.uniforms.a.value=fx.A.texture;blur.uniforms.p.value.set(1/w,0);go(blur,fx.B);blur.uniforms.a.value=fx.B.texture;blur.uniforms.p.value.set(0,1/h);go(blur,fx.A);blur.uniforms.a.value=fx.A.texture;blur.uniforms.p.value.set(2.4/w,0);go(blur,fx.B);blur.uniforms.a.value=fx.B.texture;blur.uniforms.p.value.set(0,2.4/h);go(blur,fx.A);out.uniforms.a.value=fx.rt.texture;out.uniforms.b.value=fx.A.texture;out.uniforms.t.value=time%7;out.uniforms.v.value=.34+aimT*.25;{const U=Kit.scopeU,e=ease(aimT)*(playing&&!inspect?1:0);if(scT>0){out.uniforms.fo.value.set(scT,U.c.value.x,U.c.value.y,.020);out.uniforms.fr.value=U.rad.value*1.12}else{out.uniforms.fo.value.set(e*.7,0,.05,.008);out.uniforms.fr.value=.78}}go(out,null)}}}
quality(tier);
let ft=16,ftN=0;let ftT=0;function pace(ms){if(set.q!=='auto'||document.hidden)return;ftT+=Math.min(ms,400);ftN++;if(ftT<2500)return;ft=ftT/ftN;ftT=ftN=0;if(ft>25&&tier<3){quality(ft>50?Math.max(2,tier+1):tier+1);store.set('tier',tier)}}
function render(){World.tick(time,cam.position,ren.domElement.height);const h=fx.rt;if(frame%TIER[tier].ev===1||shadowNow>0){ren.shadowMap.needsUpdate=true;shadowNow--}
 if(h&&scT>0){scam.position.copy(cam.position);scam.quaternion.copy(cam.quaternion);const f=2*Math.atan(Math.tan(efov*Math.PI/360)*Kit.scopeU.D.value)*180/Math.PI;if(Math.abs(scam.fov-f)>.002){scam.fov=f;scam.updateProjectionMatrix()}ren.setRenderTarget(fx.S);ren.clear();ren.render(scene,scam)}
 ren.setRenderTarget(h);ren.clear();ren.render(scene,cam);if(h&&fx.N){fx.occ();ren.setRenderTarget(h)}ren.clearDepth();if(rig.visible||old||flash.visible||puffs.length){if(tier<2)ren.shadowMap.needsUpdate=true;ren.render(vs,vcam)}if(h)fx.run()}
let lastT=0,stop=false,awake=0;for(const e of['pointermove','pointerdown','keydown','focus','touchstart'])addEventListener(e,()=>awake=performance.now(),{passive:true,capture:true});
// a copy left open behind another window or pane only ticks over, so it doesn't slow the computer down
function loop(t){if(stop)return;requestAnimationFrame(loop);const idle=!document.hasFocus()&&t-awake>4000;if(idle&&t-lastT<350)return;if(idle){lastT=t;step(.05);return render()}const dt=(t-lastT)/1000;lastT=t;pace(dt*1000);step(Math.max(0,dt));render()}
{const keep=gi;gi=4;g=guns[4];guns[4].o.visible=true;sync();$('go').addEventListener('click',()=>{if(!start.done){start.done=1;gi=clamp(store.get('gun',keep)|0,0,GUNS.length-1);g=guns[gi];showGun();if(!(intro>0))draw=0;sync()}})}
requestAnimationFrame(loop);
// what missions.js may use
window.Range={impact,sky(n){set.sky=n;store.set('set',set);sky_()},spin(dx,dy,z){corb.auto=false;corb.y+=dx*.009;corb.x=clamp(corb.x+dy*.009,-1.4,1.4);if(z)corb.z=clamp(corb.z*z,.45,1.5)},showcase(v){coll=v;corb.auto=true;corb.x=.12;corb.y=-1.25;corb.z=1},get use(){return use},set,saveSet(q){store.set('set',set);if(q){if(set.q==='auto')store.set('tier',firstTier);quality(set.q==='auto'?firstTier:{high:0,medium:1,low:2}[set.q])}},inspect(){setInspect(true)},help(on){help=on;trigger=aiming=false;for(const k in keys)keys[k]=0;if(on)document.exitPointerLock&&document.exitPointerLock();else if(playing)lock()},say,puff,bit,pick,sync,store,scene,World,get gun(){return gi},get busy(){return busy},get playing(){return playing},get touch(){return touch},
 get paused(){return help||!touch&&!noLock&&!locked()},set hook(h){hook=h;sync()},get hook(){return hook},enter(){$('go').click()},
 suspend(){document.exitPointerLock&&document.exitPointerLock();playing=false;together(1);inspect=false;document.body.classList.remove('inspecting');aiming=trigger=false;$('ui').hidden=true;sync()},
 tidy(){if(slow)T1.KeyN();xray=false;if(drill)toggleDrill()},
 place(x,z){pos.x=x;pos.z=z;yaw=pitch=0;rec.up=rec.cp=0},
 arm(list,full){for(const i of list){const q=guns[i],s=q.s,c=q.d.cap;Object.assign(s,{magIn:full&&q.d.type==='mag',mag:full&&q.d.type==='mag'?c:0,tube:full&&q.d.type==='tube'?c:0,ch:full&&q.d.type!=='wheel'?'live':'empty',open:false,safe:!full,i:0,out:false});s.wheel.fill(full?'live':'empty');q.mt=s.magIn?0:1;q.act=q.crane=q.lift=q.cyc=0}sync()}};
window.rangeDebug={get sparks(){return sparks},get puffs(){return puffs},get bits(){return bits},relight:n=>{set.sky=n;sky_()},get cur(){return cur},get old(){return old},get scT(){return scT},get efov(){return efov},quality,info:()=>({calls:ren.info.render.calls,tris:ren.info.render.triangles}),get tier(){return tier},cam,vcam,ren,scene,vs,guns,set,get aimT(){return aimT},get aiming(){return aiming},get bullets(){return bullets},step,render,run,pick,halt(){stop=true},set(o){if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch;if('aim'in o)aiming=o.aim;if('fire'in o)trigger=o.fire;if('x'in o)pos.x=o.x;if('z'in o)pos.z=o.z},get g(){return g},get busy(){return busy},st,key:k=>T1[k](),orbit};
}
