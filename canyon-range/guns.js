// The invented guns: names, handling and sound. Their shapes are in models.js, the parts library in kit.js.
const T=THREE;
const GUNS=[
{id:'kite',name:'Kite 9',kind:'Semi-automatic pistol',type:'mag',cap:15,heft:1,modes:['Single'],rpm:480,v:350,zero:25,kick:.9,spread:.012,
 snd:{f:5200,dec:.17,low:190,crack:.75,body:1,thump:.8,tail:.6},sight:.079,eye:.5,len:.27,mid:[.04,-.01],travel:.042,quiet:1,muzzle:[.05,.175],port:[.05,.03],magDir:[0,-1,.3],hold:1,
 fore:[-.012,-.055,.012],magH:[-.01,-.16,-.06],rackH:[-.004,.085,-.02],what:'slide'},
{id:'marrow',name:'Marrow Six',kind:'Double-action revolver',type:'wheel',cap:6,heft:1.15,modes:['Single'],rpm:170,v:420,zero:25,kick:1.7,spread:.012,
 snd:{f:3900,dec:.26,low:140,crack:.95,body:1.25,thump:1.2,tail:.9},sight:.094,eye:.5,len:.34,mid:[.07,-.005],muzzle:[.06,.255],port:[.05,-.02],
 fore:[-.012,-.055,.01],rackH:[-.075,.02,.03],magH:[-.09,.03,-.05]},
{id:'wasp',name:'Wasp 32',kind:'Submachine gun',type:'mag',cap:32,heft:1.1,modes:['Auto','Single'],rpm:850,v:380,zero:25,kick:.5,spread:.02,
 snd:{f:4600,dec:.13,low:170,crack:.6,body:.85,thump:.7,tail:.5},sight:.127,eye:.4,len:.55,mid:[.02,-.02],travel:.045,quiet:1,muzzle:[.055,.3],port:[.055,.06],magDir:[0,-1,-.12],hold:1,
 fore:[0,-.01,.2],magH:[0,-.17,.1],rackH:[-.045,.065,.1],what:'charging handle'},
{id:'bramble',name:'Bramble 12',kind:'Pump-action shotgun',type:'tube',cap:6,heft:1.5,modes:['Single'],rpm:240,v:390,zero:25,kick:2.6,spread:.012,pellets:9,choke:.017,
 snd:{f:2700,dec:.36,low:105,crack:.9,body:1.5,thump:1.5,tail:1.2},sight:.1,eye:.42,len:1,mid:[.16,.0],travel:.085,muzzle:[.062,.66],port:[.05,.06],
 fore:[0,-.008,.33],magH:[-.005,-.04,.08],rackH:[0,-.008,.33],what:'pump'},
{id:'heron',name:'Heron 5',kind:'Service rifle',type:'mag',cap:30,heft:1.25,modes:['Single','Auto'],rpm:700,v:850,zero:50,kick:.75,spread:.018,
 snd:{f:6400,dec:.21,low:125,crack:1.15,body:1.15,thump:.95,tail:1},sight:.14,eye:.4,len:.86,mid:[.13,-.01],travel:.07,quiet:1,muzzle:[.062,.56],port:[.062,.07],magDir:[0,-1,-.15],hold:1,
 fore:[0,.012,.3],magH:[0,-.16,.12],rackH:[-.045,.08,.09],what:'charging handle'},
{id:'long',name:'Longreach',kind:'Bolt-action precision rifle',type:'mag',bolt:1,cap:5,heft:1.45,modes:['Single'],rpm:200,v:880,zero:100,kick:2.3,spread:.02,scope:1,
 snd:{f:4400,dec:.42,low:85,crack:1.3,body:1.45,thump:1.4,tail:1.7},sight:.125,eye:.4,len:1.18,mid:[.22,0],travel:.085,quiet:1,muzzle:[.06,.82],port:[.06,.06],magDir:[0,-1,0],
 fore:[0,.004,.3],magH:[0,-.1,.12],rackH:[.06,.05,-.03],what:'bolt'}];

const CLS=['Pistols','Revolvers','Submachine guns','Shotguns','Rifles','Sniper rifles','Marksman rifles'];
['pistol','revolver','smg','shotgun','rifle','sniper'].forEach((_,i)=>GUNS[i].cls=i);GUNS[3].sh=1;GUNS[5].zoom=[14,9,5.5];
GUNS.push(
{id:'tern',cls:0,name:'Tern 45',kind:'Heavy pistol',type:'mag',cap:8,heft:1.1,modes:['Single'],rpm:330,v:300,zero:25,kick:1.45,spread:.012,snd:{f:3600,dec:.23,low:120,crack:.7,body:1.2,thump:1.15,tail:.8},sight:.086,eye:.5,len:.3,mid:[.05,-.012],travel:.05,muzzle:[.054,.205],port:[.054,.03],magDir:[0,-1,.3],hold:1,fore:[-.012,-.058,.012],magH:[-.01,-.17,-.06],rackH:[-.004,.09,-.02],what:'slide',rr:1.25},
{id:'finch',cls:0,name:'Finch Auto',kind:'Machine pistol',type:'mag',cap:20,heft:.95,modes:['Auto','Single'],rpm:980,v:360,zero:25,kick:.62,spread:.02,snd:{f:6100,dec:.1,low:215,crack:.7,body:.75,thump:.55,tail:.45},sight:.087,eye:.48,len:.36,mid:[.07,-.02],travel:.03,quiet:1,muzzle:[.052,.255],port:[.056,.05],magDir:[0,-1,0],hold:1,fore:[-.012,-.055,.008],magH:[0,-.13,.09],rackH:[-.03,.075,-.03],what:'bolt knob'},
{id:'mesa',cls:1,name:'Old Mesa',kind:'Long-barrel revolver',type:'wheel',cap:6,heft:1.25,modes:['Single'],rpm:120,v:460,zero:50,kick:2.1,spread:.009,snd:{f:3300,dec:.32,low:115,crack:1.05,body:1.35,thump:1.35,tail:1.2},sight:.096,eye:.52,len:.44,mid:[.11,0],muzzle:[.06,.36],port:[.05,-.02],fore:[-.012,-.055,.01],rackH:[-.075,.02,.03],magH:[-.09,.03,-.05],rr:1.4},
{id:'locust',cls:2,name:'Locust 50',kind:'Top-fed submachine gun',type:'mag',cap:50,heft:1.05,modes:['Auto','Single'],rpm:1020,v:420,zero:25,kick:.42,spread:.019,snd:{f:6800,dec:.09,low:200,crack:.75,body:.7,thump:.5,tail:.45},sight:.148,eye:.38,len:.52,mid:[-.01,.02],travel:.03,quiet:1,muzzle:[.052,.22],port:[.045,-.09],magDir:[0,1,.25],hold:1,fore:[0,-.05,.1],magH:[0,.13,.02],rackH:[-.045,.055,.09],what:'charging handle'},
{id:'kestrel',cls:4,name:'Kestrel C',kind:'Compact rifle',type:'mag',cap:30,heft:1.15,modes:['Auto','Single'],rpm:820,v:800,zero:50,kick:.68,spread:.019,snd:{f:7000,dec:.17,low:140,crack:1.1,body:1,thump:.8,tail:.9},sight:.145,eye:.36,len:.66,mid:[-.02,0],travel:.05,quiet:1,muzzle:[.058,.33],port:[.062,-.14],magDir:[0,-1,.15],rock:.35,hold:1,fore:[0,-.012,.13],magH:[0,-.15,-.17],rackH:[-.045,.09,.1],what:'charging handle'},
{id:'drover',cls:4,name:'Drover 7',kind:'Battle rifle',type:'mag',cap:20,heft:1.4,modes:['Single','Auto'],rpm:520,v:820,zero:50,kick:1.35,spread:.017,snd:{f:5000,dec:.29,low:98,crack:1.25,body:1.35,thump:1.25,tail:1.35},sight:.108,eye:.42,len:1.02,mid:[.17,-.005],travel:.075,muzzle:[.062,.7],port:[.064,.07],magDir:[0,-1,-.1],rock:-.45,hold:1,fore:[0,.004,.32],magH:[0,-.13,.11],rackH:[.045,.07,.08],what:'bolt handle'},
{id:'mule',cls:3,name:'Mule 8',kind:'Box-fed shotgun',type:'mag',sh:1,cap:8,heft:1.45,modes:['Single'],rpm:210,v:380,zero:25,kick:2.2,spread:.014,pellets:9,choke:.02,snd:{f:2300,dec:.33,low:92,crack:.8,body:1.55,thump:1.6,tail:1.15},sight:.128,eye:.4,len:.88,mid:[.13,-.02],travel:.07,muzzle:[.062,.55],port:[.062,.07],magDir:[0,-1,-.1],hold:1,fore:[0,-.004,.31],magH:[0,-.19,.12],rackH:[-.045,.08,.12],what:'charging handle'},
{id:'farsight',cls:5,name:'Farsight',kind:'Heavy sniper rifle',type:'mag',bolt:1,cap:4,heft:1.75,modes:['Single'],rpm:120,v:940,zero:100,kick:3.1,spread:.024,scope:2,zoom:[12,7,4],snd:{f:3700,dec:.52,low:64,crack:1.45,body:1.7,thump:1.75,tail:2.1},sight:.142,eye:.4,len:1.36,mid:[.29,0],travel:.1,muzzle:[.066,1],port:[.066,.08],magDir:[0,-1,0],fore:[0,0,.3],magH:[0,-.12,.13],rackH:[.06,.055,-.04],what:'bolt'},
{id:'meridian',cls:6,name:'Meridian',kind:'Marksman rifle',type:'mag',cap:12,heft:1.35,modes:['Single'],rpm:260,v:860,zero:50,kick:1.5,spread:.018,scope:3,zoom:[24,15,9.5],snd:{f:5300,dec:.31,low:96,crack:1.3,body:1.25,thump:1.2,tail:1.5},sight:.136,eye:.4,len:1.06,mid:[.18,0],travel:.075,quiet:1,muzzle:[.062,.7],port:[.064,.07],magDir:[0,-1,-.1],hold:1,fore:[0,.004,.32],magH:[0,-.12,.12],rackH:[-.045,.085,.1],what:'charging handle'},
{id:'coyote',cls:6,name:'Coyote Lever',kind:'Lever-action rifle',type:'tube',lever:1,cap:8,heft:1.25,modes:['Single'],rpm:200,v:640,zero:50,kick:1.55,spread:.013,snd:{f:4200,dec:.3,low:108,crack:1.1,body:1.25,thump:1.2,tail:1.45},sight:.1,eye:.42,len:.98,mid:[.15,0],travel:.05,muzzle:[.066,.62],port:[.066,.05],fore:[0,.006,.3],magH:[-.005,-.03,.08],rackH:[0,.006,.3],what:'lever'},
{id:'brute',cls:1,name:'Brute',kind:'Snub revolver',type:'wheel',cap:6,heft:1,modes:['Single'],rpm:200,v:330,zero:25,kick:1.9,spread:.019,snd:{f:3000,dec:.22,low:130,crack:1.1,body:1.3,thump:1.2,tail:.8},sight:.092,eye:.48,len:.25,mid:[.03,-.01],muzzle:[.06,.155],port:[.05,-.02],fore:[-.012,-.055,.01],rackH:[-.075,.02,.03],magH:[-.09,.03,-.05],rr:1.5});
// calibre, and where a scope's eyepiece sits
{const R={kite:[.0047,.029],finch:[.0045,.027],tern:[.0058,.032],wasp:[.0046,.029],locust:[.0036,.022],marrow:[.0054,.05],mesa:[.0054,.05],brute:[.0054,.05],bramble:[.0095,.057],mule:[.0092,.056],heron:[.0047,.056],kestrel:[.0046,.05],drover:[.0058,.066],long:[.0064,.082],farsight:[.0086,.108],meridian:[.0056,.062],coyote:[.0062,.0405]},E={long:-.12,farsight:-.14,meridian:-.105};
for(const d of GUNS){d.rd=R[d.id];if(E[d.id]){d.oc=E[d.id];d.eye=.046-d.oc}}}
// what each part of the take-apart view is called, where it floats to, and one plain line about it
const PART_INFO={'Receiver':'The middle of the gun. Everything else fixes to it.','Barrel':'Longer barrels hold their aim better at distance in this game.','Fore-end':'Where the front hand rests.','Sights':'Line these up with the target when you aim.','Scope':'Magnifies the target. Scroll while aiming to change the zoom.','Stock':'Sits against the shoulder and steadies the kick.','Grip':'Where the firing hand holds on.','Magazine':'Holds the rounds. The amber pips on screen show what is left.','Cylinder':'Six chambers that turn one step with every shot.','Trigger':'Left click, Space or the Fire button.','Hammer':'Swings with every shot of a revolver.','Rounds':'What is still loaded.','Slide':'Snaps back and forward with every shot.','Pump':'Slides back and forward between shots.','Bolt':'Works between shots. The game does it for you unless you turn that off.','Lever':'Swings down and up between shots.','Charging handle':'Pulled once to ready the first round.','Bolt handle':'Pulled once to ready the first round.','Bolt knob':'Pulled once to ready the first round.'};

// Builds one gun from its model in models.js. The gun wall uses the light version (display = true).
const ROUND={};
function makeGun(def,display){
 const hi=!display,G=new T.Group(),P={},mats=[];let cur=G,TAG=null;
 const M=(color,metalness,roughness,o={})=>{const{kind,...x}=o,m=new T.MeshStandardMaterial({color,metalness,roughness,...x});if(hi&&kind!==0)Look.finish(m,kind||(metalness>.5?'metal':'poly'));mats.push(m);return m};
 const steel=M(0x63676b,1,.34),black=M(0x25272a,.75,.46),dark=M(0x08090a,.35,.8,{kind:0}),blued=M(0x2b3038,1,.27),
  brass=new T.MeshStandardMaterial({color:0xc9933a,metalness:1,roughness:.24}),lead=new T.MeshStandardMaterial({color:0xa8603c,metalness:1,roughness:.3}),red=new T.MeshStandardMaterial({color:0x9c2b18,roughness:.5}),spent=red;
 const add=(g,m)=>{const o=new T.Mesh(g,m);o.userData.tag=TAG;cur.add(o);return o},put=o=>{o.userData.tag=TAG;cur.add(o);return o};
 const k={G,P,M,hi,steel,black,dark,blued,brass,lead,add:put,tag(t){TAG=t},
  X(pts,w,m,o={}){const g=Kit.plate(pts,w,o,hi);g.rotateY(Math.PI/2);if(o.x)g.translate(o.x,0,0);return add(g,m)},
  // the same plate on both sides
  XX(pts,w,x,m,o={}){for(const s of[-1,1])k.X(pts,w,m,{...o,x:s*x})},
  L:(st,m,o={})=>add(Kit.loft(st,o,hi),m),
  U(pr,m,o={}){const g=Kit.turn(pr,o.n||30,hi);if(o.side){g.rotateY(o.side>0?-Math.PI/2:Math.PI/2)}if(o.vert)g.rotateX(Math.PI/2);g.translate(o.x||0,o.y||0,-(o.f||0));return add(g,m)},
  // outline in x,y pushed along the gun
  Z(pts,l,x,y,f,m,o={}){const g=Kit.plate(pts,l,o,hi);g.translate(x,y,-f);return add(g,m)},
  B(w,h,l,x,y,f,m,b=.0008){return k.X([[f-l/2,y-h/2],[f+l/2,y-h/2],[f+l/2,y+h/2],[f-l/2,y+h/2]],w,m,{x,b:Math.min(b,h*.3,l*.3),R:Math.min(.0008,h*.3)})},
  D(r,a,b,x,y,m,n=24){const c=Math.min(.0008,r*.3,(b-a)*.3);return k.U([[a,0],[a,r-c],[a+c,r],[b-c,r],[b,r-c],[b,0]],m,{x,y,n})},
  S(r,l,x,y,f,m,n=18){const c=Math.min(.0006,r*.3,l*.3);return k.U([[0,0],[0,r],[l-c,r],[l,r-c],[l,0]],m,{x,y,f,n,side:Math.sign(x)||1})},
  pin(y,f,w,r=.0027){for(const s of[-1,1])k.S(r,.0012,s*w,y,f,steel,14)},
  screw(x,y,f,r=.0036){k.S(r,.0016,x,y,f,steel,16);if(hi){const g=new T.CircleGeometry(r*.55,6).rotateY(Math.sign(x)*Math.PI/2);g.translate(x+Math.sign(x)*.00168,y,-f);add(g,dark)}},
  rail(y,a,b,w=.0205){if(!hi)return k.B(w,.008,b-a,0,y+.004,(a+b)/2,black);const p=[[a,y,0]],n=Math.floor((b-a-.004)/.01),s=(b-a)/n;p.push([b,y,0]);for(let i=n-1;i>=0;i--){const q=a+i*s;p.push([q+s,y+.0045,0],[q+s-.0006,y+.0085,.0005],[q+s*.48,y+.0085,.0005],[q+s*.45,y+.0045,0])}p.push([a,y+.0045,0]);k.X(p,w,black,{b:.0014,R:0});k.B(w*.74,.004,b-a,0,y-.001,(a+b)/2,black)},
  // slotted tube handguard, n flat faces, holes where rows says so
  hand(a,b,y,r,m,o={}){const n=o.n||8,t=.0026,w=2*r*Math.tan(Math.PI/n)+.0004;for(let i=0;i<n;i++){const q=i/n*Math.PI*2,h=[];if(!(o.solid||[]).includes(i)){const sl=o.sl||.032,gp=o.gap||.013,c=Math.floor((b-a-.02)/(sl+gp)),x0=(a+b)/2-(c-1)/2*(sl+gp);for(let j=0;j<c;j++)h.push(Kit.pill(x0+j*(sl+gp),0,sl,o.sh||.0085))}
    const g=Kit.plate([[a,-w/2],[b-(o.cut||0),-w/2],[b,w/2],[a,w/2]].map(p=>[p[0],p[1],0]),t,{b:.0007,holes:h,R:0},hi);g.rotateY(Math.PI/2);g.translate(r-t/2,0,0);g.rotateZ(q);g.translate(0,y,0);add(g,m)}
   if(hi)k.U([[a+.004,r*.5],[b-.006,r*.5]],dark,{y,n:20})},
  bore(y,f,r,R=r*1.7){k.U([[f-.0002,R*.2],[f-.0002,r]],dark,{y,n:20});if(hi){const g=new T.RingGeometry(r*.98,R,24);g.rotateY(Math.PI);g.rotateY(Math.PI);g.translate(0,y,-f-.0002);add(g.rotateY(0),steel)}},
  // pistol grip swept down a line
  grip(m,g2,o={}){const w=o.w||.0148,f=o.f||0,y=o.y||0,s=o.s||1,q=[[-.024,.012,w*.86,.0235,3],[-.029,-.012,w*.9,.0215,2.8],[-.036,-.036,w,.0205,2.6],[-.045,-.064,w*1.02,.021,2.6],[-.053,-.088,w*1.06,.0225,2.8],[-.056,-.098,w*1.1,.0238,3.4]].map(r=>[r[0]*s+f,r[1]*s+y,r[2],r[3]*s,r[4]]);k.L(q,m,{cap:.003});k.L(q.slice(1,5).map((r,i)=>[r[0],r[1]+(i===0?-.004:i===3?.004:0),r[2]*1.035,r[3]*.84,r[4]+1]),g2,{cap:.0012});if(hi&&!o.plain)for(const x of[-1,1])k.screw(x*w*.99,-.081*s+y,-.0505*s+f,.0032)},
  guard(a,b,y,d,m=black,w=.0052){k.L([[b,y+.002,w,.0014,5],[b+.001,y-d*.45,w,.0014,5],[b-.004,y-d*.86,w,.0014,5],[(a+b)/2,y-d,w,.0014,5],[a+.006,y-d*.9,w,.0014,5],[a-.001,y-d*.5,w,.0014,5],[a-.004,y,w,.0014,5]],m,{n:14,cap:.0004,cr:40})},
  part(n,fn){const g=new T.Group(),o=cur;o.add(g);cur=g;fn(g);cur=o;P[n]=g;g.userData.b=g.position.clone();return g},
  at(n,x,y,f){const g=P[n];g.position.set(x,y,-f);g.userData.b=g.position.clone()},
  trigger(f,y){k.part('trigger',()=>k.L([[f,y+.016,.0034,.0032,3],[f+.0002,y+.006,.0036,.0026,3],[f+.001,y-.003,.0038,.0021,3],[f+.0042,y-.0115,.0034,.0018,3]],steel,{n:14,cap:.001}))},
  round(r,l,sh){const g=new T.Group(),key=r+'_'+l+'_'+!!sh,R=ROUND[key]??=sh?[Kit.turn([[-l*.22,r*.97],[l*.44,r*.97],[l*.5,r*.8],[l*.485,0]],18,1),Kit.turn([[-l*.5,0],[-l*.5,r*1.1],[-l*.47,r*1.1],[-l*.465,r*1.01],[-l*.2,r*1.01],[-l*.2,r*.9]],18,1),Kit.turn([[-l*.503,0],[-l*.503,r*.3]],10,1)]
    :l>.045?[Kit.turn([[-l*.5,0],[-l*.5,r*1.02],[-l*.475,r*1.02],[-l*.465,r*.84],[-l*.45,r*.84],[-l*.435,r],[l*.08,r*.96],[l*.16,r*.62],[l*.25,r*.61],[l*.25,0]],18,1),Kit.turn([[-l*.503,0],[-l*.503,r*.38]],10,1),Kit.turn([[l*.2,r*.56],[l*.27,r*.56],[l*.36,r*.5],[l*.44,r*.33],[l*.5,r*.06]],16,1)]
    :[Kit.turn([[-l*.5,0],[-l*.5,r*1.04],[-l*.46,r*1.04],[-l*.45,r*.86],[-l*.42,r*.86],[-l*.39,r],[l*.18,r],[l*.18,0]],18,1),Kit.turn([[-l*.503,0],[-l*.503,r*.42]],10,1),Kit.turn([[l*.12,r*.92],[l*.24,r*.92],[l*.36,r*.76],[l*.45,r*.45],[l*.5,r*.08]],16,1)];
   for(const q of R)q.userData.shared=1;g.add(new T.Mesh(R[0],sh?red:brass),new T.Mesh(R[1],sh?brass:steel),new T.Mesh(R[2],sh?steel:lead));return g},
  // rounds in a magazine: drawn as two instanced meshes, so a full one costs two draw calls
  stack(n,at){P.rounds=[];if(!hi)return;const[r,l]=def.rd,t=k.round(r,l,def.sh),o=new T.Object3D();P.stack=[0,def.sh?1:2].map(j=>{const c=t.children[j],I=new T.InstancedMesh(c.geometry,c.material,n);for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);at(o,i);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.frustumCulled=false;cur.add(I);return I})},
  // curved box magazine along a line of [f, y], with ribs and a base
  mag(line,w,h,m,base,o={}){k.part('mag',()=>{k.L(line.map(p=>[p[0],p[1],w,h,9]),m,{n:28,cap:.0008,cr:30});const n=line.length,a=line[n-2],b=line[n-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l];
    k.L([[b[0]-t[0]*.004,b[1]-t[1]*.004,w*1.16,h*1.08,8],[b[0]+t[0]*.007,b[1]+t[1]*.007,w*1.18,h*1.1,8]],base||black,{cap:.0015,cr:30});
    if(hi){const c=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(p[0],p[1],0))),q=o.ribs||5;for(let i=0;i<q;i++){const u=.32+i/q*.6,s=c.getPoint(u),v=c.getTangent(u);k.L([[s.x-v.x*.0022,s.y-v.y*.0022,w*1.07,h*(o.rh||.72),9],[s.x+v.x*.0022,s.y+v.y*.0022,w*1.07,h*(o.rh||.72),9]],m,{n:20,sub:1,cap:.0006,cr:30})}}
    if(o.fill)o.fill()})},
  serr(n,f,df,y,h,x,m,lean=.25){for(let i=0;i<n;i++)k.XX([[f+df*i,y-h/2],[f+df*i+df*.5,y-h/2],[f+df*i+df*.5+h*lean,y+h/2],[f+df*i+h*lean,y+h/2]],.0012,x,m,{b:.0004,R:.0002})},
  port(f,y,l,h,x,m=dark){k.X(Kit.pill(f,y,l,h).filter((_,i)=>1),.0008,m,{x,b:.0001,R:0});},
  post(y,f,w=.0032){k.X([[f-.006,y-.012],[f+.005,y-.012],[f+.002,y,.0004],[f-.002,y,.0004]],w,black,{b:.0004})},
  ears(y,f,w=.009){k.XX([[f-.009,y-.022],[f+.009,y-.022],[f+.006,y+.002,.003],[f-.004,y+.004,.003]],.0024,w,black,{b:.0006});k.B(w*2+.002,.007,.02,0,y-.0215,f,black)},
  notch(y,f,w=.0195){const h=.011,g=Kit.plate([[-w/2,-h],[w/2,-h],[w/2,0,.002],[.0024,0,.0003],[.0024,-.0045,.0003],[-.0024,-.0045,.0003],[-.0024,0,.0003],[-w/2,0,.002]],.006,{b:.0005,R:.0002,keep:1},hi);g.translate(0,y,-f);add(g,black)},
  lens(shape,x,y,f,m){const o=new T.Mesh(shape,m);o.position.set(x,y,-f);o.userData.tag=TAG;o.userData.glass=1;cur.add(o);return o},
  // sights with glass
  tube(y,f,base,o={}){TAG='Sights';const r=o.r||.0195,l=o.l||.058;k.U([[f-l/2,r],[f-l/2,r+.0036],[f-l/2+.007,r+.0036],[f-l/2+.009,r+.0022],[f+l/2-.012,r+.0022],[f+l/2-.009,r+.004],[f+l/2,r+.004],[f+l/2,r]],black,{y,n:44});k.U([[f+l/2,r],[f+l/2-.001,r-.0004],[f-l/2+.001,r-.0004],[f-l/2,r]],dark,{y,n:44});
    k.X([[f-.022,base],[f+.022,base],[f+.016,y-r-.001,.004],[f-.016,y-r-.001,.004]],.019,black,{b:.002});k.B(.03,.009,.03,0,base+.005,f,black,.0015);k.screw(-.0152,base+.005,f,.0045);k.S(.0085,.009,r+.001,y,f-.004,black,22);if(hi)add(Kit.knurl(0,.005,.0092,22,.0008).rotateY(-Math.PI/2).translate(r+.009,y,-(f-.004)),black);
    if(hi){k.lens(new T.CircleGeometry(r,40),0,y,f+l/2-.008,Kit.dot(o.style||'dot'));}else k.lens(new T.CircleGeometry(r,16),0,y,f,k.M(0x24383a,.2,.1,{kind:0}))},
  holo(y,f,base,o={}){TAG='Sights';const w=.0195,h=.0165,q=(e)=>[[-w-e,-h-e,.004+e],[w+e,-h-e,.004+e],[w+e*.8,h+e,.007+e],[-w-e*.8,h+e,.007+e]];const g=Kit.plate(q(.0034),.021,{b:.0012,holes:[q(0).map(p=>[p[0],p[1],0])],keep:1},hi);g.translate(0,y,-(f+.012));add(g,black);
    k.X([[f-.038,base],[f+.036,base],[f+.036,y-h-.002,.002],[f-.004,y-h-.002,.002],[f-.038,y-h-.006,.005]],.034,black,{b:.003});k.X([[f+.03,y-h],[f+.036,y-h],[f+.036,y+h*.2,.003],[f+.028,y+h*.8,.004],[f+.02,y+h*.9]],.0026,black,{x:.0225,b:.0007});k.X([[f+.03,y-h],[f+.036,y-h],[f+.036,y+h*.2,.003],[f+.028,y+h*.8,.004],[f+.02,y+h*.9]],.0026,black,{x:-.0225,b:.0007});for(const i of[0,1])k.S(.0042,.002,-.0168,(base+y-h)/2-.001,f-.028+.012*i,steel,16);k.screw(.0168,(base+y-h)/2-.001,f+.012,.0045);
    k.lens(new T.PlaneGeometry(w*2,h*2),0,y,f+.012,hi?Kit.dot(o.style||'ring',0):k.M(0x24383a,.2,.1,{kind:0}))},
  // telescopic sight. oc = eyepiece, ob = front lens
  scope(y,oc,ob,base,o={}){TAG='Scope';const rt=o.rt||.0155,rc=o.rc||.0212,ro=o.ro||.027,re=.0186,m=o.m||black,le=o.le||.07,lo=o.lo||.085;
    k.U([[oc,re],[oc-.001,re+.0008],[oc,rc],[oc+.012,rc],[oc+.0135,rc-.0009],[oc+le*.62,rc-.0004],[oc+le*.75,rc-.002],[oc+le,rt],[ob-lo,rt],[ob-lo*.45,ro-.0012],[ob-.024,ro-.0004],[ob-.023,ro+.0006],[ob,ro+.0006],[ob+.0012,ro-.0004],[ob,ro-.0022]],m,{y,n:52});k.U([[ob,ro-.0022],[ob-.012,ro-.0028]].reverse().map(p=>[p[0],p[1]]),dark,{y,n:40});
    if(hi){add(Kit.knurl(oc+le*.64,oc+le*.80,rc+.0006,34,.0008).translate(0,y,0),m);}
    const c=(oc+le+ob-lo)/2+(o.tf||0);k.U([[c-.019,rt],[c-.015,rt+.0032],[c+.015,rt+.0032],[c+.019,rt]],m,{y,n:36});
    for(const[X,V]of[[0,1],[1,0],[-1,0]]){const h=X<0?.007:.017,g=[Kit.turn([[0,0],[0,.0098],[.006,.0098],[.0065,.009],[.0068,.0112],[h,.0112],[h+.001,.0104],[h+.001,0]],26,hi)];if(hi)g.push(Kit.knurl(.0085,h-.002,.0118,26,.0007));for(const q of g){if(V)q.rotateX(Math.PI/2);else q.rotateY(X>0?-Math.PI/2:Math.PI/2);q.translate(X*(rt+.0015),y+V*(rt+.0015),-c);add(q,m)}}
    for(const f of o.rings||[c-.042,c+.042]){k.U([[f-.0085,rt],[f-.0085,rt+.0042],[f+.0085,rt+.0042],[f+.0085,rt]],m,{y,n:36});k.X([[f-.012,base],[f+.012,base],[f+.0085,y-rt-.001,.002],[f-.0085,y-rt-.001,.002]],.022,m,{b:.0018});k.B(.034,.0085,.017,0,y,f,m,.0012);k.screw(-.0172,y,f,.0028);k.screw(-.0112,base+.006,f,.0042)}
    const L=o.coat||0x3b2a66;if(hi){k.lens(new T.SphereGeometry(ro*2.6,36,8,0,6.2832,0,.36).rotateX(-Math.PI/2).translate(0,0,ro*2.6),0,y,ob-.012+.003,new T.MeshStandardMaterial({color:L,metalness:1,roughness:.04,envMapIntensity:1.6}));P.lens=k.lens(new T.CircleGeometry(re,48),0,y,oc+.0015,Kit.scopeMat());P.lens.userData.r=re}else for(const[f,r]of[[ob-.003,ro-.003],[oc+.001,re]])k.lens(f>0?new T.CircleGeometry(r,18).rotateY(Math.PI):new T.CircleGeometry(r,18),0,y,f,k.M(0x2a2348,.9,.08,{kind:0}))},
  // engraved lettering
  mark(t,x,y,f,h,c='#c9c4b6',a=.62){if(!hi)return;const e=document.createElement('canvas');e.width=512;e.height=64;const q=e.getContext('2d');q.fillStyle=c;q.globalAlpha=a;q.font='700 46px "Barlow Condensed","Arial Narrow",sans-serif';q.textBaseline='middle';q.textAlign='center';q.fillText(t,256,34,500);const tx=new T.CanvasTexture(e);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;for(const s of x?[Math.sign(x)]:[1]){const g=new T.PlaneGeometry(h*8,h).rotateY(s*Math.PI/2);g.translate(x+s*.00025,y,-f);const o=add(g,new T.MeshStandardMaterial({map:tx,transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));o.userData.glass=1}},
  // six-shot cylinder on its swing-out arm
  drum(m,o={}){k.part('hammer',()=>{k.X([[-.008,-.014],[.005,-.014],[.007,.006,.003],[.002,.016,.003],[-.008,.024,.002],[-.026,.031,.002],[-.027,.026,.002],[-.013,.013,.006]],.008,steel,{b:.0012})});k.at('hammer',0,.052,-.05);
   k.part('crane',()=>{k.D(.0042,-.004,.062,0,0,steel);k.part('cyl',()=>{const p=[],N=hi?96:36,R=.0229;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos((a+Math.PI/6-Math.PI/2+Math.PI/6)*6)*.5+.5,r=R-(o.flute??.0036)*Math.pow(c,3.5);p.push([Math.cos(a)*r,Math.sin(a)*r,0])}
     const h=[];for(let i=0;i<6;i++){const a=Math.PI/2+i*Math.PI/3,q=[];for(let j=0;j<18;j++)q.push([Math.cos(a)*.0148+Math.cos(j/18*6.2832)*.0057,Math.sin(a)*.0148+Math.sin(j/18*6.2832)*.0057,0]);h.push(q)}k.Z(p,.046,0,0,.005,m,{b:.0009,holes:h,R:0});k.D(.0223,-.029,-.0175,0,0,m,40).scale.set(.985,.985,1);
     P.rounds=[];const w=cur;for(let i=0;i<6;i++){const a=Math.PI/2+i*Math.PI/3,r=k.round(.0054,.05);r.position.set(Math.cos(a)*.0148,Math.sin(a)*.0148,.0062);w.add(r);P.rounds.push(r)}k.D(.005,-.0335,-.028,0,0,steel)});k.at('cyl',0,.02,.0265);k.D(.0034,.05,.1,0,.02,steel)});k.at('crane',0,.025,0)}};
 k.gun=n=>k.mark(n,-1,0,0,0);
 const R=MODELS[def.id](k);TAG='Rounds';
 if(def.type!=='wheel'){P.live=k.round(...def.rd,def.sh);P.live.position.set(0,def.muzzle[0],-(def.port[1]+.03));G.add(P.live)}
 // sort every piece into the named groups that the take-apart view moves
 {const by={},bx=new T.Box3(),c=new T.Vector3(),cap=s=>s[0].toUpperCase()+s.slice(1),nm=new Map([[P.slide,def.what&&cap(def.what)],[P.lever,'Lever'],[P.mag,'Magazine'],[P.crane,'Cylinder'],[P.trigger,'Trigger'],[P.hammer,'Hammer'],[P.live,'Rounds'],[P.shell,'Rounds']]);if(def.lever)nm.set(P.slide,'Receiver');
 for(const o of[...G.children])(by[nm.get(o)||(P.rounds&&P.rounds.includes(o)?'Rounds':o.userData.tag||'Receiver')]??=[]).push(o);
 G.userData.cats=Object.entries(by).map(([n,l])=>{const g=new T.Group();g.add(...l);G.add(g);bx.setFromObject(g).getCenter(c);const s=def.len<.45?.62:1.15,q={Receiver:[0,0,0],Barrel:[0,.0,.15],'Fore-end':[0,-.075,.1],Sights:[0,.075,.02],Scope:[0,.09,.02],Stock:[0,0,-.13],Grip:[0,-.085,-.03],Magazine:[0,(def.magDir?.[1]>0?.12:-.15),.03],Cylinder:[-.11,.02,.02],Trigger:[0,-.075,.055],Hammer:[0,.07,-.06],Rounds:[0,-.05,.2],Slide:[0,.08,-.02],Pump:[0,-.1,.08],Bolt:[.05,.05,-.12],Lever:[0,-.09,-.02]}[n]||[-.09,.05,.02];
  if(hi){const keep=new Set();for(const p of Object.values(P))if(p&&p.isObject3D&&!p.isMesh)p.traverse(o=>keep.add(o));if(P.rounds)for(const r of P.rounds)r.traverse(o=>keep.add(o));Look.merge(g,o=>keep.has(o)||o.userData.glass)}
  return{n,g,c:c.clone(),d:new T.Vector3(q[0]*s,q[1]*s,-q[2]*s)}});
  // moving parts are merged inside themselves
  if(hi)for(const n of['slide','mag','cyl','lever','hammer','trigger','knob','crane'])if(P[n]){const keep=new Set();for(const c of['cyl','knob'])if(n!==c&&P[c])P[c].traverse(o=>keep.add(o));if(P.rounds)for(const r of P.rounds)r.traverse(o=>keep.add(o));const v=P[n].position.clone(),q=P[n].rotation.clone();P[n].position.set(0,0,0);Look.merge(P[n],o=>keep.has(o)||o.userData.glass);P[n].position.copy(v);P[n].rotation.copy(q)}}
 // quiet can
 if(def.quiet){P.can=new T.Group();cur=P.can;k.U([[-.012,.0098],[-.012,.0145],[-.004,.0152],[-.003,.0172],[.004,.0182],[.146,.0182],[.151,.0165],[.151,.0062],[.135,.006]],black,{n:40});if(hi)for(let i=0;i<4;i++)cur.add(new T.Mesh(Kit.knurl(.004+i*.007,.0085+i*.007,.0187,40,.0007),black));k.U([[.1495,0],[.1495,.0062]],dark);if(hi)Look.merge(P.can);cur=G;P.can.position.set(0,def.muzzle[0],-def.muzzle[1]);P.can.visible=false;G.add(P.can)}
 if(hi){const H=Kit.hands,two=def.type==='wheel'||def.len<.4,r=new T.Group();r.position.set(R[0],R[1],-R[2]);r.add(H.mesh('grip'));P.ix=new T.Group();P.ix.position.set(.026,.030,.012);const ix=H.mesh('index');ix.position.set(-.026,-.030,-.012);P.ix.add(ix);r.add(P.ix);G.add(r);P.rh=r;
  P.ra=H.arm();G.add(P.ra);P.la=H.arm();G.add(P.la);const l=new T.Group();P.lp={};for(const n of two?['wrap']:['cradle','wrap']){const m=H.mesh(n);if(n==='cradle'&&def.gw)m.scale.x=def.gw;l.add(m);P.lp[n]=m}G.add(l);P.lh=l;P.two=two;
  P.wr=H.pose('grip').w;P.wl={cradle:H.pose('cradle').w,wrap:H.pose('wrap').w}}
 Object.assign(G.userData,{P,mats,round:k.round,spent});return G}
