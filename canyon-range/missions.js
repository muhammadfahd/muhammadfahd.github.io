// Missions: ten challenges on top of the range. Uses only window.Range from game.js.
// To add one, append to LIST. A target is t(x, height, distance, radius, extras); extras:
//   move:'slide'|'bob'|'loop', amp, per (seconds a cycle)   at, up: pops up at `at` for `up` seconds
//   fly:[vx,vy]  clay thrown from x                          blue:1  costs points        wave:n  waits for earlier waves
{
const R=window.Range,W=R.World,$=i=>document.getElementById(i),t=(x,y,d,r,o={})=>({x,y,d,r,...o});
const DIFF={easy:{name:'Easy',size:1.3,speed:.7,time:1.35,need:.6,mult:1},medium:{name:'Medium',size:1,speed:1,time:1,need:.75,mult:1.5},hard:{name:'Hard',size:.75,speed:1.35,time:.8,need:.9,mult:2}};
const LIST=[
{name:'First light',guns:[0],text:'Eight big plates, no clock. Find your sights.',
 T:[t(-3.6,1.5,9,.36),t(-2,1.1,8,.34),t(-.7,1.7,10,.34),t(.6,1.2,9,.32),t(1.9,1.7,11,.36),t(3.2,1.2,10,.34),t(-3,1.9,13,.36),t(3.6,1.9,13,.36)]},
{name:'Small change',guns:[1],limit:70,text:'Ten small plates at mixed heights. Six shots, then reload.',
 T:[t(-4.2,1.4,12,.24),t(-2.6,1,10,.2),t(-1.4,1.9,14,.24),t(-.3,1.1,11,.18),t(.9,2.2,16,.26),t(1.9,1.2,12,.2),t(3.1,1.8,15,.24),t(4.4,1.1,13,.22),t(-3.6,2.4,20,.28),t(2.6,2.6,21,.28)]},
{name:'Cold start',guns:[0],limit:45,cold:1,text:'The gun starts empty with the safety on. Load it, then clear the plates.',
 T:[t(-4,1.5,12,.28),t(-2.5,1.2,9,.26),t(-1.1,1.8,14,.3),t(.2,1.2,10,.24),t(1.4,1.9,15,.3),t(2.6,1.2,11,.26),t(3.9,1.6,13,.28),t(0,2.5,18,.32)]},
{name:'Side to side',guns:[4],limit:50,text:'Eight plates ride the rails. Lead them a little.',
 T:[t(-3,1.3,11,.32,{move:'slide',amp:1.3,per:4.5}),t(2.6,1.3,12,.32,{move:'slide',amp:1.5,per:5}),t(0,1.9,15,.32,{move:'slide',amp:2.4,per:5}),t(-4,2.5,18,.34,{move:'slide',amp:1.8,per:4}),t(4,2.5,18.5,.34,{move:'slide',amp:1.8,per:4.4}),t(0,1.2,21,.36,{move:'bob',amp:.6,per:3.4,y0:1}),t(-3.4,3.2,24,.38,{move:'slide',amp:2.6,per:5}),t(3.4,3.2,24.5,.38,{move:'slide',amp:2.6,per:4.6})]},
{name:'Pop-up alley',guns:[2],text:'Fourteen plates spring up and drop again. Be quick.',
 T:[[-2,1.4,10],[2.4,1.3,11],[0,1.7,14],[-4,1.5,13],[3.8,1.7,15],[-1.2,1.2,9],[1.3,2,17],[4.6,1.3,12],[-3.2,2,19],[.4,1.3,10],[-4.6,1.3,12],[2.8,2.2,20],[-1.6,1.8,16],[1.8,1.4,11]].map((a,i)=>t(a[0],a[1],a[2],.32,{at:i*1.55,up:2.5}))},
{name:'Clay break',guns:[3],text:'Twelve clays cross the sky in two rounds. Top up the tube between them.',gap:5,need:{easy:.5,medium:.6,hard:.65},
 T:Array.from({length:12},(_,i)=>{const s=[1,-1,-1,1,-1,1][i%6];return t(-8.5*s,.6,15+i%3*2.5,.2,{fly:[s*(3.6+i%4*.5),7.6+i%3*.5],at:(i%6)*2.4,wave:i/6|0})})},
{name:'Long shadow',guns:[5],limit:95,text:'Eight plates from 45 to 104 m. Three of them drift.',
 T:[t(-3,1.7,45,.34),t(3.4,1.5,52,.34),t(-6,2.3,60,.38),t(1,2.2,68,.4,{move:'slide',amp:2.2,per:9}),t(6.5,2.2,76,.42),t(-4,3.2,86,.46,{move:'slide',amp:2.4,per:10}),t(3.4,3.4,95,.48),t(-1,4.6,104,.55,{move:'slide',amp:2.6,per:11})]},
{name:'Blue rule',guns:[4,2],text:'Hit the red. A blue plate marked X costs 150 points.',
 T:[...[[-2.4,1.4,12],[1.6,1.6,14],[4,1.4,13],[-3.8,1.9,17],[0,1.3,11],[2.8,2,19],[-1.4,1.8,16],[4.4,2,20],[-4.4,1.4,13],[.8,2.1,21],[-2.8,1.3,11],[3,1.4,14]].map((a,i)=>t(a[0],a[1],a[2],.32,{at:i*1.6,up:2.7,...(i>5?{move:'slide',amp:.7,per:3.5}:{})})),
  ...[[-1.3,1.5,12],[2.7,1.6,14],[-2.8,1.7,16],[1.1,1.4,12],[-.4,1.9,17],[3.2,1.9,19],[-3.4,1.5,13],[1.8,1.7,16]].map((a,i)=>t(a[0],a[1],a[2],.32,{at:.6+i*2.3,up:3,blue:1}))]},
{name:'Canyon run',guns:[2,0,4],limit:85,run:1,text:'Leave the bench. Twelve plates hide behind walls all the way to 55 m.',
 cover:[[-3,-10,3],[3.2,-16,3],[-2.6,-24,3.4],[3,-32,3.4],[-3,-41,3.4],[2.6,-49,3.4]],
 T:[t(-3.7,1.1,11.6,.3),t(-2.3,1.3,12.4,.28),t(2.6,1.1,17.6,.3),t(4,1.4,18.4,.28),t(-3.4,1.2,25.8,.3),t(-1.8,1.2,26.4,.28),t(2.2,1.2,33.8,.3),t(3.8,1.1,34.4,.28),t(-3.8,1.2,42.8,.3),t(-2.2,1.4,43.4,.28),t(2.6,1.2,51,.3,{move:'slide',amp:.8,per:3.5}),t(0,2.6,56,.45,{move:'slide',amp:2.4,per:5})]},
{name:'Last light',guns:GUNS.map((_,i)=>i),start:4,limit:110,gap:2.5,text:'Three waves, every gun ready: pop-ups, rails, then the far wall.',
 T:[...[[-2.6,1.4,11],[2.2,1.5,12],[0,1.8,15],[-4.2,1.6,14],[4,1.6,15],[.8,1.3,10]].map((a,i)=>t(a[0],a[1],a[2],.3,{at:i*1.5,up:3})),
  t(-3,1.4,15,.3,{wave:1,move:'slide',amp:1.8,per:4}),t(3,1.4,16,.3,{wave:1,move:'slide',amp:1.8,per:3.8}),t(0,2.4,20,.32,{wave:1,move:'loop',amp:1,per:4}),t(-4,3,25,.34,{wave:1,move:'slide',amp:2,per:4}),t(4,3,25.5,.34,{wave:1,move:'loop',amp:1.1,per:4.4}),
  t(-3.4,2,55,.42,{wave:2}),t(3,2.2,66,.45,{wave:2}),t(-2,3.2,80,.52,{wave:2,move:'slide',amp:2,per:9}),t(2,4.4,100,.62,{wave:2,move:'slide',amp:2.4,per:10})]}];

/* progress, kept in this browser */
let P=R.store.get('missions',null);if(!P||typeof P!=='object'||!P.m)P={v:1,diff:'easy',m:{}};if(!DIFF[P.diff])P.diff='easy';
const save=()=>R.store.set('missions',P),rec=(i,d)=>(P.m[i]||{})[d],done=i=>Object.keys(DIFF).some(d=>rec(i,d)?.stars),open=i=>i===0||done(i-1);
const stars=n=>`<span class="st" role="img" aria-label="${n} of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;

/* mission screen: each card's picture is drawn from its real targets */
function thumb(m){const k=190,H=66,c=[...m.T].sort((a,b)=>b.d-a.d).map(q=>{if(q.fly){const s=Math.sign(q.fly[0]);return q.at>7?'':`<path d="M${120-s*95} 88Q${120-s*20} ${-14+q.d*2} ${120+s*(30+q.at*9)} ${20+q.at*5}" fill="none" stroke="#fff" stroke-dasharray="2 5"/><ellipse cx="${120+s*(30+q.at*9)}" cy="${20+q.at*5}" rx="6" ry="4" fill="#d8431f"/>`}
  const f=k*(m.guns[0]===5?3.4:q.d>40?2.2:1)/q.d*1.25,x=120+q.x*f,y=H-(q.y-1.65)*f,r=Math.max(3.2,q.r*f*1.25),A=(q.amp||0)*f;return `<path d="M${x} ${y}V${H+1.65*f}" stroke="#4a3626" stroke-width="1.5"/>${q.move?`<path d="M${x-(q.move==='bob'?0:A)} ${y-(q.move==='bob'?A:0)}L${x+(q.move==='bob'?0:A)} ${y+(q.move==='bob'?A:0)}" stroke="#fff" stroke-dasharray="2 4"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${q.blue?'#1f6fae':'#fbf1dc'}"/><circle cx="${x}" cy="${y}" r="${r*.5}" fill="${q.blue?'#fff':'#d8431f'}"/>`}).join('');
 return `<svg viewBox="0 0 240 112" aria-hidden="true"><path fill="#8cc3c9" d="M0 0h240v112H0z"/><path fill="#d98a55" d="M0 34l30-12 34 6 22 18 38-7 30 9 28-20 36-8 22 10v60H0z"/><path fill="#b5562e" d="M0 26l22 4 20 22 30 12H0zM240 20l-26 8-16 24-34 12h76z"/><path fill="#e0a468" d="M0 64h240v48H0z"/>${(m.cover||[]).map(c=>{const f=237/-c[1];return `<path fill="#7a4a2c" d="M${120+(c[0]-c[2]/2)*f} ${H-.2*f}h${c[2]*f}v${1.8*f}h${-c[2]*f}z"/>`}).join('')}${c}</svg>`}
function menu(){const n=LIST.filter((_,i)=>done(i)).length,all=LIST.reduce((s,_,i)=>s+Math.max(0,...Object.keys(DIFF).map(d=>rec(i,d)?.stars||0)),0);
 $('mProg').textContent=`${n} of ${LIST.length} complete, ${all} of ${LIST.length*3} stars`;$('mBar').innerHTML=LIST.map((_,i)=>`<i class="${done(i)?'y':''}"></i>`).join('');
 $('mDiff').innerHTML=Object.entries(DIFF).map(([k,d])=>`<button id="d-${k}" data-d="${k}" aria-pressed="${P.diff===k}">${d.name}</button>`).join('');
 $('cards').innerHTML=LIST.map((m,i)=>{const r=rec(i,P.diff),o=open(i);return `<button id="m-${i}" data-m="${i}" ${o?'':'disabled'} class="${o&&!done(i)?'new':''}">${thumb(m)}<div><h2>${i+1}. ${m.name}</h2><p>${m.text}</p><div class="f"><span>${m.guns.length>3?'All guns':GUNS[m.start??m.guns[0]].name}</span><span>${m.limit?Math.round(m.limit*DIFF[P.diff].time)+' s':'No time limit'}</span></div><div class="f">${o?stars(r?.stars||0)+`<span>${r?.best?'Best '+r.best:'Not played'}</span>`:`<span>Locked: finish mission ${i} first</span>`}</div></div></button>`}).join('')}
function show(){end();$('results').hidden=true;$('menu').hidden=true;$('missions').hidden=false;menu()}
$('openM').onclick=show;$('mBack').onclick=()=>{$('missions').hidden=true;$('menu').hidden=false;$('go').textContent='Free Range'};
$('mDiff').onclick=e=>{const b=e.target.closest('button');if(b){P.diff=b.dataset.d;save();menu();$('d-'+P.diff).focus()}};
$('cards').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)play(+b.dataset.m)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('missions').hidden)$('mBack').click()});

/* targets */
const face=blue=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),q=blue?['#1c5c90','#2a72aa','#1c5c90']:['#ece2cb','#b8441c','#ece2cb','#b8441c'];x.scale(2,2);q.forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.arc(128,128,128*(1-i/q.length),0,7);x.fill()});if(blue){x.strokeStyle='#fff';x.lineWidth=30;x.beginPath();x.moveTo(70,70);x.lineTo(186,186);x.moveTo(186,70);x.lineTo(70,186);x.stroke()}for(let i=0;i<520;i++){const a=Math.random()*6.283,q=128*Math.sqrt(Math.random());x.fillStyle=`rgba(${Math.random()<.6?'70,52,38':'255,250,238'},${Math.random()*.16})`;x.fillRect(128+Math.cos(a)*q,128+Math.sin(a)*q,1+Math.random()*7,.6+Math.random()*1.6)}for(let i=0;i<90;i++){const a=Math.random()*6.283,q=128*(.955+Math.random()*.045);x.fillStyle=Math.random()<.6?'#6a5a4c':'#7c4628';x.beginPath();x.arc(128+Math.cos(a)*q,128+Math.sin(a)*q,1+Math.random()*3.4,0,7);x.fill()}const g=new T.CanvasTexture(c);g.colorSpace=T.SRGBColorSpace;g.anisotropy=8;return new T.MeshStandardMaterial({map:g,roughness:.5,metalness:.35,envMapIntensity:.62})};
const red=face(0),blu=face(1),edge=W.M.iron,clay=new T.MeshStandardMaterial({color:0xff6a2a,roughness:.5,emissive:0x5a1800}),wallM=W.M.planks,trim=W.M.green,old=W.M.old;
const root=new T.Group();R.scene.add(root);const range=new T.Group();R.scene.add(range);for(const o of W.furniture)range.add(o);
let M=null,solidKeep=null,wallsKeep=0;
const mesh=(g,m,p)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
function build(q,D){const o={...q,r:q.r*(q.fly?1+(D.size-1)*.6:D.size),g:new T.Group(),k:0,live:false,state:'wait',ph:(q.x*1.7+q.d)%6.28,wave:q.wave||0,at:(q.at||0)/D.speed,up:q.up&&q.up/D.speed};root.add(o.g);
 if(q.fly){o.m=mesh(new T.CylinderGeometry(o.r*.72,o.r,o.r*.35,24).rotateX(.9),clay,o.g)}
 else{o.g.position.set(q.x,0,-q.d);const lift=q.move==='bob'||q.move==='loop'?q.amp:0,h=q.y+lift;const p=mesh(new T.BoxGeometry(.05,h,.05),edge,o.g);p.position.set(0,h/2,-.06);for(const y of o.r>.2?[-.45,.45]:[0]){const b=mesh(new T.CylinderGeometry(.016,.016,.05,6).rotateX(Math.PI/2),edge,o.g);b.position.set(0,q.y+y*o.r,-.03);b.userData.follow=y*o.r}
  // ground base: splayed feet, hinge and the box that throws the plate up
  const rail=q.move==='slide'||q.move==='loop',base=rail?o.g:root,bx=rail?0:q.x,bz=rail?0:-q.d;o.base=new T.Group();root.add(o.base);o.base.position.set(q.x,0,-q.d);const bp=(w,h,d,x,y,z,m)=>{const e=mesh(new T.BoxGeometry(w,h,d),m,o.base);e.position.set(x,y,z)};void base;void bx;void bz;bp(.62,.035,.05,0,.015,-.16,edge);bp(.62,.035,.05,0,.015,.10,edge);for(const k of[-1,1])bp(.05,.035,.34,k*.2,.02,-.03,edge);if(q.up||q.at)bp(.24,.16,.22,.19,.09,-.10,trim);
  o.m=mesh(new T.CylinderGeometry(o.r,o.r,.03,36).rotateX(Math.PI/2).rotateZ(Math.PI/2),[edge,q.blue?blu:red,q.blue?blu:red],o.g);o.m.position.y=q.y;
  if(q.move==='slide'||q.move==='loop'){for(const k of[-.09,.05]){const s=mesh(new T.BoxGeometry(q.amp*2+.8,.045,.03),edge,root);s.position.set(q.x,.055,-q.d+k)}for(let i=0,n=Math.ceil((q.amp*2+.8)/.55);i<=n;i++){const s=mesh(new T.BoxGeometry(.13,.05,.42),old,root);s.position.set(q.x+(i/n-.5)*(q.amp*2+.7),.012,-q.d-.02)}}}
 o.m.userData.mt=o;o.g.visible=false;return o}
const solid=(o,on)=>{const i=W.solid.indexOf(o.m);if(on&&i<0)W.solid.push(o.m);if(!on&&i>=0)W.solid.splice(i,1)};
function clear(){for(const c of[...root.children]){c.traverse(o=>o.geometry&&o.geometry.dispose());root.remove(c)}}
function setup(m,D){solidKeep=W.solid.slice();const hid=new Set(W.furniture.flatMap(f=>{const a=[];f.traverse(o=>a.push(o));return a}));W.solid.splice(0,W.solid.length,...solidKeep.filter(o=>!hid.has(o)));range.visible=false;wallsKeep=W.walls.length;
 for(const[x,z,w]of m.cover||[]){const b=mesh(new T.BoxGeometry(w,1.85,.18),wallM,root);b.position.set(x,.925,z);b.userData.wood=1;W.solid.push(b);const c=mesh(new T.BoxGeometry(w+.1,.12,.26),trim,root);c.position.set(x,1.9,z);W.walls.push([x-w/2,x+w/2,z-.1,z+.1])}
 return m.T.map(q=>build(q,D))}

/* running a mission */
function play(i){end();const m=LIST[i],D=DIFF[P.diff];$('missions').hidden=$('results').hidden=true;R.tidy();
 const keep=R.gun;M={i,m,D,diff:P.diff,keep,state:'wait',c:3,time:0,limit:m.limit?m.limit*D.time:0,wave:0,wt:0,shots:0,good:0,hits:0,score:0,blue:0,ts:setup(m,D)};M.total=M.ts.filter(o=>!o.blue).length;M.need=Math.ceil(M.total*(m.need?m.need[P.diff]:D.need));
 document.body.classList.add('mission');$('mUI').hidden=false;$('mN').textContent=m.name;
 R.hook={get hold(){return M.state!=='run'||R.paused},zMin:m.run?-52:-1,allow:k=>m.guns.includes(k)||k===M.i0,shot(){if(M.state==='run')M.shots++},hit,tick};
 R.enter();$('count').innerHTML='';hud()}
function end(){if(!M)return;const k=M.keep;M=null;R.hook=null;W.solid.splice(0,W.solid.length,...solidKeep);W.walls.length=wallsKeep;range.visible=true;clear();document.body.classList.remove('mission');$('mUI').hidden=true;R.pick(k);if(R.playing)R.suspend()}
$('quit').onclick=show;
function resolve(o,how){o.state=how;o.live=false;solid(o,false)}
function hit(o,b,h,d){if(!M||!o.live||!(M.state==='run'||M.state==='end'))return;
 if(!b.shot.hit&&!o.blue){b.shot.hit=true;M.good++}
 Snd.steel(o.fly?.4:o.r/.3,d);
 if(o.blue){M.blue++;M.score-=150;R.say('Blue plate, minus 150');Snd.beep(240)}
 else{let pts=10;if(!o.fly){const l=o.m.worldToLocal(h.point.clone());pts=Math.max(1,10-Math.floor(Math.hypot(l.x,l.y)/o.r*9))}const s=Math.round(pts*10*(1+o.d/50)*M.D.mult/5)*5;M.hits++;M.score+=s;R.say(`${pts===10?'Bullseye':pts>6?'Good hit':'Hit'}, plus ${s}`,.9)}
 if(o.fly)R.puff(R.scene,h.point,new T.Vector3(0,.5,.4),0xe0a070,.3,.6,.7);
 if(o.fly){o.g.visible=false;for(let i=0;i<10;i++)R.bit(new T.Mesh(new T.TetrahedronGeometry(.03+Math.random()*.05),clay),h.point.clone(),new T.Vector3((Math.random()-.5)*5,Math.random()*3,-Math.random()*4),{world:1,life:1.6})}
 if(!o.fly)R.impact('steel',h.point,new T.Vector3(0,0,1),d);resolve(o,'hit');hud()}
function tick(dt){if(!M)return;
 if(M.state==='wait'){if(R.busy)return;M.i0=null;R.arm(M.m.guns,!M.m.cold);R.pick(M.m.start??M.m.guns[0]);R.place(0,M.m.run?-2.6:.9);R.sync();M.state='count'}
 if(R.paused){$('count').innerHTML='<b style="font-size:64px">Paused</b><span>Click the range to go on</span>';return}
 if(M.state==='count'){const a=Math.ceil(M.c);M.c-=dt;const n=Math.ceil(M.c);if(n!==a||!$('count').innerHTML||$('count').innerHTML.includes('Paused')){if(n!==a)Snd.beep(n?760:1300);$('count').innerHTML=n>0?`<b>${n}</b><span>${M.m.cold?'Gun is empty. ':''}Hit ${M.need} of ${M.total} to pass</span>`:''}if(M.c<=0)M.state='run'}
 else if($('count').innerHTML)$('count').innerHTML='';
 if(M.state==='run'){M.time+=dt;M.wt+=dt;if(M.limit&&M.time>=M.limit){M.time=M.limit;finish('time')}}
 const on=M.state==='run'||M.state==='end';let left=0;
 for(const o of M.ts){
  const here=o.wave<=M.wave,due=here&&(o.wave<M.wave||M.wt>=o.at);
  if(o.state==='wait'&&(M.state==='run'||!o.at&&!o.up&&!o.wave)&&due){o.state='up';o.t=0;o.g.visible=true;o.ok=M.state==='run'}
  if(o.state==='up'){o.t+=dt;
   if(o.fly){const G=5.2,sp=Math.sqrt(M.D.speed),s=o.t*sp;o.g.position.set(o.x+o.fly[0]*s,o.y+o.fly[1]*s-.5*G*s*s,-o.d-s*.8);o.g.rotation.y+=dt*9;if(o.t>.2&&o.g.position.y<.1){o.g.visible=false;resolve(o,'gone')}else if(!o.live){o.live=true;solid(o,true)}}
   else{o.k=Math.min(1,o.k+dt*5);if(o.k>.6&&!o.live){o.live=true;solid(o,true)}
    if(o.up&&o.t>o.up)resolve(o,'gone')}}
  else if(o.state!=='wait'&&!o.fly){o.k=Math.max(0,o.k-dt*5);if(!o.k)o.g.visible=false}
  if(!o.fly){{const down=o.state!=='up',j=down?(o.k>0&&o.k<.3?Math.sin(o.k/.3*Math.PI)*.10:0):(o.t>.2?Math.sin((o.t-.2)*26)*Math.exp(-(o.t-.2)*6)*.07:0);o.g.rotation.x=-(1-o.k*o.k)*Math.PI/2*.98+j}if(o.move){const a=(o.t||0)*Math.PI*2/o.per*M.D.speed+o.ph,s=Math.sin(a)*o.amp;if(o.state==='up'){if(o.move!=='bob')o.g.position.x=o.x+s;if(o.move==='bob')o.m.position.y=o.y+s;if(o.move==='loop')o.m.position.y=o.y+Math.cos(a)*o.amp;if(o.move!=='slide')for(const c of o.g.children)if('follow'in c.userData)c.position.y=o.m.position.y+c.userData.follow}o.base.position.x=o.g.position.x}}
  o.g.updateMatrixWorld(true);
  if(!o.blue&&here&&(o.state==='wait'||o.state==='up'))left++}
 if(M.state==='run'&&!left){if(M.ts.some(o=>o.wave>M.wave)){M.wave++;M.wt=-(M.m.gap||2);R.say(M.m.guns[0]===3?'Round two coming. Top up the tube':'Next wave',2)}else finish('clear')}
 if(M.state==='end'&&(M.c-=dt)<=0)return results();
 hud(1)}
function finish(why){M.state='end';M.why=why;M.c=1;Snd.beep(why==='clear'?1040:420)}
const acc=()=>M.shots?Math.round(M.good/M.shots*100):0;let hs='';
function hud(){const l=M.limit?Math.max(0,M.limit-M.time):M.time,s=l<10&&M.limit?l.toFixed(1):Math.floor(l/60)+':'+String(Math.floor(l%60)).padStart(2,'0');if($('mt').textContent!==s)$('mt').textContent=s;$('mt').className='d'+(M.limit&&l<10?' low':'');
 const r=[['Score',M.score],['Targets',`${M.hits} of ${M.total}`],['To pass',M.need],['Accuracy',M.shots?acc()+'%':'0%']].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('');if(r!==hs||!$('mR').innerHTML)$('mR').innerHTML=hs=r}
function results(){const x=M,a=acc(),pass=x.hits>=x.need,clean=x.hits===x.total,bonusA=pass?Math.round(a*5*x.D.mult):0,bonusT=pass&&clean&&x.limit?Math.round((x.limit-x.time)*10*x.D.mult):0;
 const total=Math.max(0,x.score+bonusA+bonusT),n=pass?1+(a>=70)+(clean&&!x.blue):0;
 const was=rec(x.i,x.diff),old=was?.best||0,fresh=total>old;(P.m[x.i]??={})[x.diff]={best:Math.max(old,total),stars:Math.max(was?.stars||0,n),acc:Math.max(was?.acc||0,a)};const opened=pass&&x.i<LIST.length-1&&!done(x.i+1);save();
 end();Snd.beep(pass?1320:300);
 $('rT').textContent=pass?(x.i===LIST.length-1?'Last mission complete':'Mission complete'):'Not this time';
 $('rWhy').textContent=`${x.i+1}. ${x.m.name}, ${x.D.name}. `+(pass?(opened?`Mission ${x.i+2}, ${LIST[x.i+1].name}, is open.`:'Well shot.'):`${x.why==='time'?'Time ran out. ':''}You hit ${x.hits}, and needed ${x.need}.`);
 $('rScore').innerHTML=`<b>${total}</b>${stars(n)}`;
 $('rRows').innerHTML=[['Targets hit',`${x.hits} of ${x.total}`],['Accuracy',`${a}% (${x.good} of ${x.shots} shots)`],['Time',x.time.toFixed(1)+' s'],['Target points',x.score],...(x.blue?[['Blue plates hit',x.blue]]:[]),['Accuracy bonus',bonusA],...(x.limit?[['Time bonus',bonusT]]:[]),['Personal best',fresh?`${total}, new best`:old]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')+`<dt>Stars</dt><dd>pass, 70% accuracy, every target${x.m.name==='Blue rule'?' with no blue':''}</dd>`;
 const next=pass&&x.i<LIST.length-1;$('rBtn').innerHTML=(next?'<button id="rNext" class="p">Next mission</button>':'')+`<button id="rAgain" class="${next?'':'p'}">Play again</button><button id="rAll">All missions</button>`;
 if(next)$('rNext').onclick=()=>play(x.i+1);$('rAgain').onclick=()=>play(x.i);$('rAll').onclick=show;
 // a shot fired as the screen appears must not press a button
 for(const b of $('rBtn').children){b.disabled=true;setTimeout(()=>b.disabled=false,600)}$('missions').hidden=$('menu').hidden=true;$('results').hidden=false;$('rT').focus()}
window.Missions={LIST,DIFF,play,show,get run(){return M},get progress(){return P}};
}
