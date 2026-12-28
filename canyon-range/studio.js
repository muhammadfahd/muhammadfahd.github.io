// Custom Target Studio: pictures become paper targets, for practice or a challenge of your own.
// Uses window.Range from game.js and shares the mission panel and results screen. Everything is kept in this browser.
{
const R=window.Range,W=R.World,$=i=>document.getElementById(i),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),uid=()=>Math.random().toString(36).slice(2,9);
const MAX=12,MOVES={still:'Still',slide:'Side to side',bob:'Up and down',pop:'Pop up'},SHAPES={square:['Square',1],tall:['Tall',.72],wide:['Wide',1.4],round:['Round',1]};
const num=(v,a,b,d)=>Number.isFinite(+v)?clamp(+v,a,b):d;

/* saved data */
let S={v:1,img:{},t:[],c:[]};
{const o=R.store.get('studio',null);if(o&&Array.isArray(o.t)){for(const k in o.img||{})if(/^data:image\/(jpeg|png);base64,/.test(o.img[k]))S.img[k]=o.img[k];
 S.t=o.t.filter(t=>S.img[t.i]).slice(0,MAX).map(t=>({id:String(t.id),name:String(t.name).slice(0,24),i:t.i,shape:SHAPES[t.shape]?t.shape:'square',s:num(t.s,.3,2,.9),x:num(t.x,-7,7,0),y:num(t.y,.3,4,1.6),d:num(t.d,6,100,10),move:MOVES[t.move]?t.move:'still',rings:t.rings!==false,last:t.last&&{h:num(t.last.h,0,1e6,0),a:num(t.last.a,0,10,0)}}));
 S.c=(o.c||[]).slice(0,12).map(c=>({id:String(c.id),name:String(c.name).slice(0,28),gun:num(c.gun,-1,GUNS.length-1,-1)|0,time:num(c.time,0,600,0),ammo:num(c.ammo,0,500,0),hits:num(c.hits,1,10,1)|0,t:(c.t||[]).map(String),best:num(c.best,0,1e9,0),won:!!c.won}))}}
function save(){const used=new Set(S.t.map(t=>t.i));for(const k in S.img)if(!used.has(k)){delete S.img[k];delete pics[k]}
 try{localStorage.setItem('canyon.studio',JSON.stringify(S));return true}catch(e){note('This browser could not save that, so it will be gone when you close the page. Deleting a target may free enough space.',1);return false}}
const pics={};const pic=k=>pics[k]??=(()=>{const i=new Image();i.onload=()=>{if(!$('studio').hidden)draw()};i.src=S.img[k];return i})();
const wide=t=>t.s*SHAPES[t.shape][1],VF=.9,fit=t=>{const m=Math.min(7,Math.floor(.47*(t.d+.9)/VF*10)/10);t.x=clamp(t.x,-m,m);t.y=clamp(t.y,t.s/2+.15,4);return t};
let sel=null,nT=0;const cur=()=>S.t.find(t=>t.id===sel);
function note(s,bad){$('sNote').textContent=s;$('sNote').className=bad?'bad':'';$('sNote').hidden=!s;if(s)$('sNote').scrollIntoView({block:'nearest'})}

/* screens */
function openStudio(){stop();Missions.show();$('missions').hidden=$('results').hidden=$('menu').hidden=true;$('studio').hidden=false;$('ed').hidden=true;$('sMain').hidden=false;for(const t of S.t)pic(t.i);if(!cur())sel=S.t[0]?.id;all()}
$('openS').onclick=()=>{note('');openStudio()};
$('sBack').onclick=()=>{$('studio').hidden=true;$('menu').hidden=false;$('go').textContent='Free Range'};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('studio').hidden)$('ed').hidden?$('sBack').click():$('eCancel').click()});
function all(){list();form();challenges();build();draw()}
function list(){$('sN').textContent=S.t.length?`${S.t.length} of ${MAX}`:'';$('empty').hidden=!!S.t.length;$('sPlay').disabled=!S.t.length;
 $('tList').innerHTML=S.t.map(t=>`<button data-t="${esc(t.id)}" aria-pressed="${t.id===sel}"><span><img class="${t.shape==='round'?'rd':''}" src="${S.img[t.i]}" alt=""></span><div>${esc(t.name)}<small>${t.d} m, ${MOVES[t.move].toLowerCase()}</small>${t.last?`<small>${t.last.h} hits, average ${t.last.a.toFixed(1)}</small>`:''}</div></button>`).join('')}
$('tList').onclick=e=>{const b=e.target.closest('button');if(b){sel=b.dataset.t;list();form();draw()}};
const SL=[['d','Distance',6,100,1,' m'],['x','Left and right',-7,7,.1,' m'],['y','Height of centre',.3,4,.05,' m'],['s','Size',.3,2,.05,' m']];
function form(){const t=cur();$('sForm').innerHTML=t?`<label>Name<input id="tn" type="text" maxlength="24" autocomplete="off" value="${esc(t.name)}"></label><label>Movement<select id="tm">${Object.entries(MOVES).map(([k,v])=>`<option value="${k}"${k===t.move?' selected':''}>${v}</option>`).join('')}</select></label>`+SL.map(s=>`<label>${s[1]}<output id="o-${s[0]}"></output><input id="f-${s[0]}" data-k="${s[0]}" type="range" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${t[s[0]]}"></label>`).join('')+`<div class="row" style="grid-column:1/-1"><button id="tCrop" class="w">Edit picture</button><button id="tCopy" class="w">Duplicate</button><button id="tReset" class="w">Reset position</button><button id="tDel" class="k">Delete</button></div>`:'';if(t)outs()}
function outs(){const t=cur();for(const s of SL){$('o-'+s[0]).textContent=s[0]==='x'&&t.x?Math.abs(t.x).toFixed(1)+' m '+(t.x<0?'left':'right'):(+t[s[0]]).toFixed(s[0]==='d'?0:s[0]==='x'?1:2)+s[5];if(document.activeElement!==$('f-'+s[0])||s[0]==='y'||s[0]==='x')$('f-'+s[0]).value=t[s[0]]}}
$('sForm').oninput=e=>{const t=cur(),k=e.target.dataset.k;if(k){t[k]=+e.target.value;fit(t);outs()}else if(e.target.id==='tn')t.name=e.target.value.trim()||'Target';else if(e.target.id==='tm')t.move=e.target.value;draw()};
$('sForm').onchange=()=>{save();list();build()};
$('sForm').onclick=e=>{const t=cur(),b=e.target.id;if(b==='tCopy'){if(S.t.length>=MAX)return note(`You can keep up to ${MAX} targets. Delete one first.`,1);const c=fit({...t,id:uid(),x:clamp(t.x+(t.x>5?-1.4:1.4),-7,7)});delete c.last;S.t.push(c);sel=c.id;save();all()}
 if(b==='tReset'){Object.assign(t,{x:0,d:10,y:1.6,s:.9,move:'still'});delete t.last;fit(t);save();all()}
 if(b==='tDel'){if(e.target.dataset.sure){S.t=S.t.filter(q=>q!==t);for(const c of S.c)c.t=c.t.filter(i=>i!==t.id);sel=S.t[0]?.id;save();all()}else{e.target.dataset.sure=1;e.target.textContent='Press again to delete'}}
 if(b==='tCrop'){const im=pic(t.i);edit(im,t.name,{t})}};

/* view from the bench: drag targets into place */
const V=$('view'),vx=V.getContext('2d');let drag=null;
const proj=t=>{const w=V.width,F=w*VF/(t.d+.9);return{F,x:w/2+t.x*F,y:w*.27-(t.y-1.65)*F,w:wide(t)*F,h:t.s*F}};
function draw(){const w=V.width=Math.round((V.clientWidth||600)*Math.min(2,devicePixelRatio||1)),h=V.height=Math.round(w/2),H=w*.27,c=vx;
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6fb0ba');g.addColorStop(1,'#f3cfa2');c.fillStyle=g;c.fillRect(0,0,w,H);
 const hill=(p,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,H);p.forEach((v,i)=>c.lineTo(i/(p.length-1)*w,H-v*w));c.lineTo(w,H);c.fill()};hill([.12,.15,.1,.13,.07,.05,.06,.1,.14,.11,.16],'#d98a55');hill([.2,.18,.09,.03,.01,.005,.01,.03,.08,.17,.19],'#b5562e');
 c.fillStyle='#dfa468';c.fillRect(0,H,w,h-H);c.font=`600 ${Math.max(11*(w/(V.clientWidth||600)),w*.016)}px Barlow,Arial`;c.textAlign='left';for(const d of[10,25,50,100]){const y=H+1.65*w*VF/(d+.9);c.strokeStyle='#7a4a2c55';c.lineWidth=w/500;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();if(d<50||d<100&&w>1.2*600*Math.min(2,devicePixelRatio||1)){c.fillStyle='#5a3218';c.fillText(d+' m',w*.012,y-w*.005)}}
 for(const t of[...S.t].sort((a,b)=>b.d-a.d)){const p=proj(t),im=pic(t.i),gy=H+1.65*p.F;c.strokeStyle='#4a3626';c.lineWidth=Math.max(1,.05*p.F);for(const s of[-.4,.4]){c.beginPath();c.moveTo(p.x+s*p.w,p.y);c.lineTo(p.x+s*p.w,gy);c.stroke()}
  if(t.move==='slide'||t.move==='bob'){c.setLineDash([w/130,w/130]);c.strokeStyle='#fff';c.lineWidth=w/320;c.beginPath();if(t.move==='slide'){c.moveTo(p.x-p.w/2-1.5*p.F,p.y);c.lineTo(p.x+p.w/2+1.5*p.F,p.y)}else{c.moveTo(p.x,p.y-p.h/2-.5*p.F);c.lineTo(p.x,p.y+p.h/2+.5*p.F)}c.stroke();c.setLineDash([])}
  c.save();c.beginPath();t.shape==='round'?c.ellipse(p.x,p.y,p.w/2,p.h/2,0,0,7):c.rect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);c.fillStyle='#f7efdd';c.fill();if(im.complete&&im.naturalWidth){c.clip();c.drawImage(im,p.x-p.w/2,p.y-p.h/2,p.w,p.h)}c.restore();
  if(t.id===sel){c.strokeStyle='#d8431f';c.lineWidth=w/210;const m=w/150,a=Math.max(p.w,w/40)+m,b=Math.max(p.h,w/40)+m;c.strokeRect(p.x-a/2,p.y-b/2,a,b)}}
 if(!S.t.length){c.fillStyle='#241d17';c.textAlign='center';c.font=`600 ${w*.026}px Barlow,Arial`;c.fillText('Your targets will stand here',w/2,h*.76)}}
const at=e=>{const r=V.getBoundingClientRect(),k=V.width/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
V.onpointerdown=e=>{const[x,y]=at(e),m=V.width/36;const f=[...S.t].sort((a,b)=>a.d-b.d).find(t=>{const p=proj(t);return Math.abs(x-p.x)<Math.max(p.w/2,m)&&Math.abs(y-p.y)<Math.max(p.h/2,m)});if(!f)return;const p=proj(f);sel=f.id;drag={dx:x-p.x,dy:y-p.y,id:e.pointerId};V.setPointerCapture(e.pointerId);list();form();draw()};
V.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const t=cur(),[x,y]=at(e),F=proj(t).F;t.x=Math.round(clamp((x-drag.dx-V.width/2)/F,-7,7)*10)/10;t.y=Math.round((1.65-(y-drag.dy-V.width*.27)/F)*20)/20;fit(t);outs();draw()};
V.onpointerup=V.onpointercancel=()=>{if(drag){drag=null;save();list()}};
const viewRO=new ResizeObserver(()=>{if(!$('studio').hidden){$('sMain').hidden||draw();$('ed').hidden||paint()}});viewRO.observe(V);viewRO.observe($('crop'));

/* add a picture, then crop it */
let E=null;const C=$('crop'),cx=C.getContext('2d');
async function take(f){if(!f)return;note('');if(S.t.length>=MAX)return note(`You can keep up to ${MAX} targets. Delete one first.`,1);
 if(!/^image\/(png|jpe?g|webp|gif|bmp)$/.test(f.type))return note('That file is not a picture this page can open. Use a JPG, PNG, WebP, GIF or BMP.',1);if(f.size>25e6)return note('That picture is over 25 MB. Choose a smaller one.',1);
 const u=URL.createObjectURL(f),i=new Image();i.src=u;try{await i.decode();if(!i.naturalWidth)throw 0}catch(e){URL.revokeObjectURL(u);return note('That picture could not be opened. It may be damaged. Try another one.',1)}
 edit(i,f.name.replace(/\.\w+$/,'').replace(/[_-]+/g,' ').slice(0,24)||'Target',{});URL.revokeObjectURL(u);FaceCheck.load().catch(()=>{})}
$('add').onclick=()=>$('file').click();$('file').onchange=e=>{take(e.target.files[0]);e.target.value=''};
for(const n of['dragover','drop'])addEventListener(n,e=>{if($('studio').hidden)return;e.preventDefault();if(n==='drop'&&$('ed').hidden)take(e.dataTransfer.files[0])});
function edit(im,name,o){const k=Math.min(1,1400/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height)),s=document.createElement('canvas');s.width=Math.max(1,(im.naturalWidth||im.width)*k);s.height=Math.max(1,(im.naturalHeight||im.height)*k);s.getContext('2d').drawImage(im,0,0,s.width,s.height);
 const t=o.t;E={s,t,safe:!!o.sample,orig:!!t,x:0,y:0,z:1,shape:t?t.shape:'square',rings:t?t.rings:true,busy:false};
 note('');$('sMain').hidden=true;$('ed').hidden=false;$('eName').value=name;$('eZoom').value=33;$('eSize').value=t?t.s:.9;$('eOk').checked=!!(t||o.sample);$('eSave').textContent=t?'Save changes':'Add to range';E.z=zoom();shapes();paint();$('studio').scrollTop=0;$('eName').focus()}
const zoom=()=>{const v=+$('eZoom').value;return v<33?.5+v/33*.5:6**((v-33)/67)};
function shapes(){$('eShape').innerHTML=Object.entries(SHAPES).map(([k,v])=>`<button data-s="${k}" class="w" aria-pressed="${E.shape===k}">${v[0]}</button>`).join('');$('eRing').setAttribute('aria-pressed',E.rings);$('eSizeO').textContent=(+$('eSize').value).toFixed(2)+' m';$('eSave').disabled=!$('eOk').checked||E.busy}
$('eShape').onclick=e=>{const b=e.target.closest('button');if(b){E.shape=b.dataset.s;shapes();paint()}};$('eRing').onclick=()=>{E.rings=!E.rings;shapes();paint()};$('eSize').oninput=$('eOk').onchange=shapes;
$('eZoom').oninput=()=>{const z=zoom();E.x*=z/E.z;E.y*=z/E.z;E.z=z;paint()};
$('eRot').onclick=()=>{const o=E.s,s=document.createElement('canvas');s.width=o.height;s.height=o.width;const x=s.getContext('2d');x.translate(s.width,0);x.rotate(Math.PI/2);x.drawImage(o,0,0);E.s=s;[E.x,E.y]=[-E.y,E.x];paint()};
// E.x, E.y: picture offset from the frame centre, in frame heights
function place(x,fw,fh){const k=Math.max(fw/E.s.width,fh/E.s.height)*E.z,w=E.s.width*k,h=E.s.height*k,mx=Math.max(0,(w-fw)/2),my=Math.max(0,(h-fh)/2);E.x=clamp(E.x,-mx/fh,mx/fh);E.y=clamp(E.y,-my/fh,my/fh);x.imageSmoothingQuality='high';x.drawImage(E.s,-w/2+E.x*fh,-h/2+E.y*fh,w,h)}
function rings(x,w,h){const r=Math.min(w,h)/2,l=Math.max(1,r/130);for(let i=1;i<=10;i+=i===1?1:2){for(const[c,d]of[['#0009',l*2.4],['#fff',l]]){x.strokeStyle=c;x.lineWidth=d;x.beginPath();x.arc(0,0,r*i/10-l*1.5,0,7);x.stroke()}}}
function paint(){if(!E)return;const w=C.width=Math.round((C.clientWidth||500)*Math.min(2,devicePixelRatio||1)),h=C.height=Math.round(w*.75),a=SHAPES[E.shape][1],fh=Math.min(h*.86,w*.86/a),fw=fh*a,c=cx;E.fh=fh;
 c.fillStyle='#d9a56c';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.fillStyle='#f7efdd';c.fillRect(-fw/2,-fh/2,fw,fh);place(c,fw,fh);
 c.fillStyle='#f3e2c4d0';c.beginPath();c.rect(-w/2,-h/2,w,h);E.shape==='round'?c.ellipse(0,0,fw/2,fh/2,0,0,7):c.rect(-fw/2,-fh/2,fw,fh);c.fill('evenodd');if(E.rings)rings(c,fw,fh);c.strokeStyle='#d8431f';c.lineWidth=w/200;c.beginPath();E.shape==='round'?c.ellipse(0,0,fw/2,fh/2,0,0,7):c.rect(-fw/2,-fh/2,fw,fh);c.stroke();c.setTransform(1,0,0,1,0,0)}
let pan=null;C.onpointerdown=e=>{pan={x:e.clientX,y:e.clientY};C.setPointerCapture(e.pointerId)};C.onpointermove=e=>{if(!pan)return;const k=C.width/C.clientWidth/E.fh;E.x+=(e.clientX-pan.x)*k;E.y+=(e.clientY-pan.y)*k;pan={x:e.clientX,y:e.clientY};paint()};C.onpointerup=C.onpointercancel=()=>pan=null;
C.addEventListener('wheel',e=>{e.preventDefault();$('eZoom').value=+$('eZoom').value-Math.sign(e.deltaY)*4;$('eZoom').oninput()},{passive:false});
C.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();E.x+=d[0]*.03;E.y+=d[1]*.03;paint()}};
$('eCancel').onclick=()=>{E=null;$('ed').hidden=true;$('sMain').hidden=false;note('');draw()};
$('eSave').onclick=async()=>{const e=E;if(!e||e.busy||!$('eOk').checked)return;const a=SHAPES[e.shape][1],c=document.createElement('canvas');c.height=a>1?Math.round(512/a):512;c.width=a>1?512:Math.round(512*a);const x=c.getContext('2d');x.fillStyle='#f7efdd';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);place(x,c.width,c.height);
 if(!e.safe){e.busy=true;shapes();$('eSave').textContent='Checking the picture';note('Checking the picture for real faces. The first check can take a few seconds.');await new Promise(r=>setTimeout(r,30));let s;try{s=await FaceCheck.score(c)}catch(err){s=-1}
  e.busy=false;if(E!==e)return;$('eSave').textContent=e.t?'Save changes':'Add to range';shapes();
  if(s<0)return note('The face check could not load, so this picture was not added. Check your internet connection and try again.',1);
  if(s>=FaceCheck.limit)return note('This looks like a real face, so it can\'t be a target. Crop the face out, or choose a character or an object.',1)}
 const id=uid(),name=$('eName').value.trim()||'Target';S.img[id]=c.toDataURL('image/jpeg',.84);let t=e.t;if(t)Object.assign(t,{i:id,name,shape:e.shape,rings:e.rings,s:+$('eSize').value});
 else{const n=S.t.length;t={id:uid(),name,i:id,shape:e.shape,rings:e.rings,s:+$('eSize').value,x:[0,-2,2,-3.6,3.6,-1,1,-5,5,-2.8,2.8,0][n],y:1.6,d:[9,11,11,14,14,17,17,18,18,22,22,28][n],move:'still'};S.t.push(t)}
 fit(t);sel=t.id;E=null;$('ed').hidden=true;$('sMain').hidden=false;note('');if(save())note(`${name} is on the range. Drag it into place, or use the sliders.`);all()};
/* two drawings to try, made here */
function sample(k){if(S.t.length>=MAX)return note(`You can keep up to ${MAX} targets. Delete one first.`,1);const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d'),r=(a,b,w,h,q,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,q);x.fill()},o=(a,b,w,h,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,w,h,0,0,7);x.fill()};
 if(k){x.fillStyle='#22505a';x.fillRect(0,0,600,600);o(300,560,240,34,'#143840');for(const[a,w]of[[150,100],[450,100],[215,110],[385,110],[300,105]])o(a,350,w,185,a===300?'#f39a34':a===215||a===385?'#e5822a':'#cf6a1f');r(276,110,48,90,14,'#5d7a35');x.fillStyle='#3b1c0c';for(const s of[-1,1]){x.beginPath();x.moveTo(300+s*50,320);x.lineTo(300+s*145,320);x.lineTo(300+s*95,235);x.fill()}x.beginPath();x.moveTo(150,395);x.lineTo(215,425);x.lineTo(245,400);x.lineTo(280,435);x.lineTo(320,435);x.lineTo(355,400);x.lineTo(385,425);x.lineTo(450,395);x.quadraticCurveTo(300,560,150,395);x.fill()}
 else{x.fillStyle='#f0c98d';x.fillRect(0,0,600,600);r(292,40,16,70,4,'#4a3a30');o(300,40,20,20,'#d8431f');r(160,100,280,210,26,'#0d5560');r(190,140,220,90,14,'#0a2d33');r(215,165,50,40,6,'#ffd27a');r(335,165,50,40,6,'#ffd27a');r(230,255,140,24,6,'#f3e2c4');for(let i=0;i<5;i++)r(246+i*26,255,5,24,0,'#0d5560');r(130,330,340,220,22,'#17707d');r(70,345,46,170,20,'#0d5560');r(484,345,46,170,20,'#0d5560');o(300,440,72,72,'#f3e2c4');o(300,440,50,50,'#d8431f');o(300,440,24,24,'#f3e2c4');r(190,555,70,45,6,'#0a2d33');r(340,555,70,45,6,'#0a2d33')}
 edit(c,k?'Pumpkin':'Tin robot',{sample:1})}
$('s1').onclick=()=>sample(0);$('s2').onclick=()=>sample(1);

/* challenges */
let D=null;const fresh=()=>({id:null,name:'My challenge',gun:0,time:60,ammo:0,hits:1,t:S.t.map(t=>t.id)}),opt=(l,v)=>l.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${n}</option>`).join('');
function challenges(){$('cList').innerHTML=S.c.length?S.c.map(c=>{const n=c.t.length;return `<article><h3>${esc(c.name)}</h3><p>${n?`${n} ${n===1?'target':'targets'}, ${c.hits} ${c.hits===1?'hit':'hits'} each`:'Its targets were deleted'}, ${c.gun<0?'any gun':GUNS[c.gun].name}, ${c.time?c.time+' s':'no time limit'}${c.ammo?`, ${c.ammo} shots`:''}</p><p>${c.best?`Best ${c.best}${c.won?', cleared':''}`:'Not played yet'}</p><div class="row"><button class="p" data-c="play" data-i="${esc(c.id)}" ${n?'':'disabled'}>Play</button><button class="w" data-c="edit" data-i="${esc(c.id)}">Edit</button><button class="w" data-c="del" data-i="${esc(c.id)}">Delete</button></div></article>`}).join(''):'<p style="font-weight:500;margin:0">None yet. Pick your targets and rules, then save.</p>'}
$('cList').onclick=e=>{const b=e.target.closest('button'),c=b&&S.c.find(c=>c.id===b.dataset.i);if(!c)return;if(b.dataset.c==='play')play(c);if(b.dataset.c==='edit'){D={...c,t:[...c.t]};build();$('cName').focus()}
 if(b.dataset.c==='del'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Press again to delete';return}S.c=S.c.filter(q=>q!==c);if(D?.id===c.id)D=null;save();challenges();build()}};
function build(){if(!D)D=fresh();if(!D.id&&!D.touched)D.t=S.t.map(t=>t.id);D.t=D.t.filter(i=>S.t.some(t=>t.id===i));$('cHead').textContent=D.id?'Edit challenge':'Build a challenge';
 $('cForm').innerHTML=`<label class="all">Name<input id="cName" type="text" maxlength="28" autocomplete="off" value="${esc(D.name)}"></label><label>Gun<select id="cGun">${opt([[-1,'Any gun'],...GUNS.map((g,i)=>[i,g.name])],D.gun)}</select></label><label>Hits to drop each target<select id="cHits">${opt([1,2,3,5,10].map(n=>[n,n]),D.hits)}</select></label><label>Time<select id="cTime">${opt([[0,'No limit'],...[20,30,45,60,90,120].map(n=>[n,n+' seconds'])],D.time)}</select></label><label>Shots allowed<select id="cAmmo">${opt([[0,'No limit'],...[5,10,20,30,60].map(n=>[n,n])],D.ammo)}</select></label><div class="all">Targets<div id="cPick">${S.t.map(t=>`<label><input type="checkbox" id="c-${esc(t.id)}" value="${esc(t.id)}"${D.t.includes(t.id)?' checked':''}>${esc(t.name)}</label>`).join('')||'<span style="font-weight:500">Add a target first.</span>'}</div></div><div class="row all" style="margin:0"><button id="cSave" type="submit" class="q">${D.id?'Save changes':'Save challenge'}</button>${D.id?'<button id="cNew" type="button" class="w">Cancel</button>':''}<span id="cWhy" style="align-self:center;font-weight:500"></span></div>`;why()}
function why(){const need=D.t.length*D.hits,m=!D.t.length?(S.t.length?'Choose at least one target.':''):D.ammo&&D.ammo<need?`These targets need at least ${need} shots.`:'';$('cWhy').textContent=m;$('cSave').disabled=!D.t.length||!!m}
$('cForm').oninput=()=>{D.touched=1;Object.assign(D,{name:$('cName').value,gun:+$('cGun').value,hits:+$('cHits').value,time:+$('cTime').value,ammo:+$('cAmmo').value,t:[...document.querySelectorAll('#cPick input:checked')].map(i=>i.value)});why()};
$('cForm').onclick=e=>{if(e.target.id==='cNew'){D=null;build()}};
$('cForm').onsubmit=e=>{e.preventDefault();if($('cSave').disabled)return;const c={id:D.id||uid(),name:D.name.trim()||'My challenge',gun:D.gun,time:D.time,ammo:D.ammo,hits:D.hits,t:D.t,best:0,won:false},i=S.c.findIndex(q=>q.id===c.id);if(i<0&&S.c.length>=12)return note('You can keep up to 12 challenges. Delete one first.',1);i<0?S.c.push(c):S.c[i]=c;D=null;if(save())note(`${c.name} is saved. Press Play to try it.`);challenges();build()};

/* on the range */
const root=new T.Group();R.scene.add(root);const board=W.M.card,wood=W.M.wood,rail=W.M.iron,old=W.M.old;
let G=null,keepSolid=null,quitWas=null;const range=W.furniture[0].parent;
function face(o){const x=o.c.getContext('2d'),w=o.c.width,h=o.c.height;x.setTransform(1,0,0,1,0,0);x.drawImage(pic(o.t.i),0,0,w,h);if(o.t.rings){x.translate(w/2,h/2);rings(x,w,h);x.setTransform(1,0,0,1,0,0)}o.tex.needsUpdate=true}
function make(t){const o={t,w:wide(t),h:t.s,g:new T.Group(),k:1,hits:0,sum:0,live:false,down:false,ph:(t.x*1.7+t.d)%6.28},a=SHAPES[t.shape][1];o.c=document.createElement('canvas');o.c.width=a>1?512:Math.round(512*a);o.c.height=a>1?Math.round(512/a):512;o.tex=new T.CanvasTexture(o.c);o.tex.colorSpace=T.SRGBColorSpace;o.tex.anisotropy=8;face(o);
 const add=(g,m,p)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;p.add(q);return q},rd=t.shape==='round';o.b=new T.Group();o.b.position.y=t.y;o.g.add(o.b);
 o.m=add(rd?new T.CircleGeometry(o.h/2,48):new T.PlaneGeometry(o.w,o.h),new T.MeshStandardMaterial({map:o.tex,roughness:.95}),o.b);o.m.position.z=.016;o.m.userData.mt=o;
 add(rd?new T.CylinderGeometry(o.h/2+.02,o.h/2+.02,.026,48).rotateX(Math.PI/2):new T.BoxGeometry(o.w+.04,o.h+.04,.026),board,o.b);
 const top=t.y+(t.move==='bob'?.5:0)+(rd?0:t.s*.4);for(const s of[-1,1]){const X=s*o.w*(rd?.3:.4);add(new T.BoxGeometry(.05,top,.04),wood,o.g).position.set(X,top/2,-.04);o.feet??=(()=>{const f=new T.Group();root.add(f);return f})();add(new T.BoxGeometry(.05,.045,.9),old,o.feet).position.set(X,.01,-.03);for(const e of[-1,1]){const b=add(new T.BoxGeometry(.032,.032,.6),old,o.g);b.position.set(X,.23,-.04+e*.2);b.rotation.x=e*.8}}o.feet.position.set(t.x,0,-t.d);
 if(t.move==='slide')for(const k of[-.10,.05])add(new T.BoxGeometry(3.4+o.w,.045,.03),rail,root).position.set(t.x,.05,-t.d+k);o.g.position.set(t.x,0,-t.d);root.add(o.g);return o}
const solid=(o,on)=>{const i=W.solid.indexOf(o.m);if(on&&i<0)W.solid.push(o.m);if(!on&&i>=0)W.solid.splice(i,1);o.live=on};
async function play(c){stop();const ts=c?S.t.filter(t=>c.t.includes(t.id)):S.t;if(!ts.length)return;$('studio').hidden=$('results').hidden=true;R.tidy();
 keepSolid=W.solid.slice();const hid=new Set();for(const f of W.furniture)f.traverse(o=>hid.add(o));W.solid.splice(0,W.solid.length,...keepSolid.filter(o=>!hid.has(o)));range.visible=false;
 G={c,keep:R.gun,state:'wait',cd:c?3:0,time:0,shots:0,good:0,score:0,ts:ts.map(make)};for(const o of G.ts)solid(o,true);const guns=c&&c.gun>=0?[c.gun]:GUNS.map((_,i)=>i);G.guns=guns;
 document.body.classList.add('mission');$('mUI').hidden=false;$('mN').textContent=c?c.name:'Practice';quitWas=$('quit').onclick;$('quit').onclick=leave;$('quit').textContent='Back to studio';$('mReset').hidden=!!c;
 R.hook={get hold(){return G.state!=='run'||R.paused||!!(c&&c.ammo&&G.shots>=c.ammo)},zMin:c?-1:-112,allow:k=>guns.includes(k)||k===G.any,shot(){G.shots++;hud()},hit,tick};R.enter();$('count').innerHTML='';hud()}
function stop(){if(!G)return;const g=G;if(!g.c&&g.shots)for(const o of g.ts)o.t.last={h:o.hits,a:o.hits?o.sum/o.hits:0};if(!g.c&&g.shots)save();G=null;R.hook=null;W.solid.splice(0,W.solid.length,...keepSolid);range.visible=true;
 for(const q of[...root.children]){q.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map){o.material.map.dispose();o.material.dispose()}}});root.remove(q)}
 document.body.classList.remove('mission');$('mUI').hidden=true;$('mR').innerHTML='';$('quit').onclick=quitWas;$('quit').textContent='Quit mission';$('mReset').hidden=true;R.pick(g.keep);if(R.playing)R.suspend()}
function leave(){const g=G;stop();openStudio();if(g&&!g.c&&g.shots)note(`Last practice: ${g.score} points, ${g.good} of ${g.shots} shots hit, ${Math.round(g.good/g.shots*100)}% accuracy.`);else note('')}
$('openM').addEventListener('click',()=>{if(G){stop();$('missions').hidden=false;$('menu').hidden=true}});
function reset(){if(!G||G.c)return;G.shots=G.good=G.score=G.time=0;for(const o of G.ts){o.hits=o.sum=0;face(o)}hud();R.say('Fresh targets')}
$('mReset').onclick=()=>{reset();$('mReset').blur()};addEventListener('keydown',e=>{if(e.code==='KeyB'&&G&&!G.c&&R.playing&&!e.repeat)reset()});
const worth=(p,d)=>p?Math.round(p*2*(1+d/50))*5:0;
function hit(o,b,h,d){if(!G||!o.live||(G.state!=='run'&&G.state!=='end'))return;const l=o.m.worldToLocal(h.point.clone()),r=Math.hypot(l.x,l.y)/(Math.min(o.w,o.h)/2),pts=Math.max(1,10-Math.floor(r*10)),x=o.c.getContext('2d'),X=(l.x/o.w+.5)*o.c.width,Y=(.5-l.y/o.h)*o.c.height,q=clamp(.013/o.h*o.c.height,3,14);
 Look.tear(x,X,Y,q);o.tex.needsUpdate=true;o.jv=(o.jv||0)-.4;
 // a shotgun blast is one hit: its best pellet counts
 const m=b.shot.m??=new Map(),was=m.get(o)||0;if(!b.shot.hit){b.shot.hit=true;G.good++}if(!was){o.hits++;Snd.thud(d);R.impact('paper',h.point,new T.Vector3(0,0,1),d)}
 if(pts>was){m.set(o,pts);o.sum+=pts-was;const s=worth(pts,d);G.score+=s-worth(was,d);R.say(`${pts===10?'Bullseye':'Ring '+pts}, plus ${s}`,.9)}
 if(G.c&&o.hits>=G.c.hits&&!o.down){o.down=true;Snd.beep(1040);setTimeout(()=>{if(G&&G.ts.includes(o))solid(o,false)},60)}hud()}
function tick(dt){if(!G)return;const c=G.c;
 if(G.state==='wait'){if(R.busy)return;R.arm(G.guns,true);G.any=c&&c.gun>=0?c.gun:G.keep;R.pick(G.any);G.any=null;R.place(0,.9);R.sync();G.state=c?'count':'run'}
 if(R.paused){$('count').innerHTML='<b style="font-size:64px">Paused</b><span>Click the range to go on</span>';return}
 if(G.state==='count'){const a=Math.ceil(G.cd);G.cd-=dt;const n=Math.ceil(G.cd);if(n!==a)Snd.beep(n>0?760:1300);$('count').innerHTML=n>0?`<b>${n}</b><span>Drop ${G.ts.length===1?'the target':`all ${G.ts.length} targets`}, ${c.hits} ${c.hits===1?'hit':'hits'} each</span>`:'';if(G.cd<=0)G.state='run'}else if($('count').innerHTML)$('count').innerHTML='';
 if(G.state==='run'){G.time+=dt;if(c){if(G.ts.every(o=>o.down))fin('clear');else if(c.time&&G.time>=c.time){G.time=c.time;fin('time')}else if(c.ammo&&G.shots>=c.ammo)fin('ammo')}}
 for(const o of G.ts){const t=o.t,a=G.time*Math.PI*2/4.5+o.ph;let up=1;if(o.down)up=0;else if(t.move==='pop'){up=(G.time+o.ph)%4.8<2.9?1:0;if(up!==+o.live&&!o.down)solid(o,!!up)}
  o.k=clamp(o.k+Math.sign(up-o.k)*dt*5,0,1);if(Math.abs(up-o.k)<dt*5)o.k=up;o.jv=((o.jv||0)-(o.ja||0)*420*dt)*Math.exp(-7*dt);o.ja=(o.ja||0)+o.jv*dt;o.g.rotation.x=-(1-o.k*o.k)*Math.PI/2*.98+o.ja;if(!o.down){if(t.move==='slide')o.feet.position.x=o.g.position.x=t.x+Math.sin(a)*1.5;if(t.move==='bob')o.b.position.y=Math.max(t.s/2+.05,t.y+Math.sin(a)*.5)}o.g.updateMatrixWorld(true)}
 if(G.state==='end'&&(G.cd-=dt)<=0)return done();hud()}
function fin(w){G.state='end';G.why=w;G.cd=1;Snd.beep(w==='clear'?1040:420)}
const pct=()=>G.shots?Math.round(G.good/G.shots*100):0;let hs='';
function hud(){const c=G.c,l=c&&c.time?Math.max(0,c.time-G.time):G.time,low=c&&c.time&&l<10,s=low?l.toFixed(1):Math.floor(l/60)+':'+String(Math.floor(l%60)).padStart(2,'0');if($('mt').textContent!==s)$('mt').textContent=s;$('mt').className='d'+(low?' low':'');const hits=G.ts.reduce((n,o)=>n+o.hits,0),sum=G.ts.reduce((n,o)=>n+o.sum,0);
 const r=[['Score',G.score],...(c?[['Down',`${G.ts.filter(o=>o.down).length} of ${G.ts.length}`]]:[['Average',hits?(sum/hits).toFixed(1):'0']]),['Shots',c&&c.ammo?`${G.shots} of ${c.ammo}`:G.shots],['Accuracy',pct()+'%']].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('');if(r!==hs||!$('mR').innerHTML)$('mR').innerHTML=hs=r}
function done(){const g=G,c=g.c,a=pct(),n=g.ts.filter(o=>o.down).length,win=n===g.ts.length,ba=win?a*5:0,bt=win&&c.time?Math.round((c.time-g.time)*10):0,total=g.score+ba+bt,old=c.best,hits=g.ts.reduce((n,o)=>n+o.hits,0),sum=g.ts.reduce((n,o)=>n+o.sum,0);c.best=Math.max(old,total);c.won=c.won||win;save();stop();Snd.beep(win?1320:300);
 $('rT').textContent=win?'Challenge cleared':'Not this time';$('rWhy').textContent=`${c.name}. `+(win?'Every target is down.':`${g.why==='ammo'?'Out of shots. ':'Time ran out. '}${n} of ${g.ts.length} targets went down.`);$('rScore').innerHTML=`<b>${total}</b>`;
 $('rRows').innerHTML=[['Targets down',`${n} of ${g.ts.length}`],['Accuracy',`${a}% (${g.good} of ${g.shots} shots)`],['Average ring',hits?(sum/hits).toFixed(1):'0'],['Time',g.time.toFixed(1)+' s'],['Target points',g.score],['Accuracy bonus',ba],...(c.time?[['Time bonus',bt]]:[]),['Personal best',total>old?`${total}, new best`:old]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
 $('rBtn').innerHTML='<button id="rAgain" class="p">Play again</button><button id="rStudio">Back to studio</button>';$('rAgain').onclick=()=>play(c);$('rStudio').onclick=()=>{note('');openStudio()};for(const b of $('rBtn').children){b.disabled=true;setTimeout(()=>b.disabled=false,600)}$('missions').hidden=$('menu').hidden=true;$('results').hidden=false;$('rT').focus()}
$('sPlay').onclick=()=>play(null);
window.Studio={get data(){return S},get run(){return G},play,open:openStudio};
}
