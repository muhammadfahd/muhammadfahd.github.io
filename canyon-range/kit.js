// Modelling kit for the weapons: machined plates, lofted stocks and grips, turned barrels, optics, gloves.
// Coordinates everywhere: x = right, y = up, f = metres forward of the grip (three.js -z).
const Kit=(()=>{
const T=THREE,K={},hyp=Math.hypot,PI=Math.PI;
// smooth normals across gentle angles, keep hard edges
K.crease=(g,deg)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,c=Math.cos(deg*PI/180),F=new Float32Array(n),N=new Float32Array(n*3),m=new Map(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),fn=[];
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);d.fromBufferAttribute(p,i+2).sub(a);const x=b.clone().cross(d),l=x.length();fn.push(l?x.multiplyScalar(1/l):x,l);for(let k=0;k<3;k++){const q=Math.round(p.getX(i+k)*2e5)+'_'+Math.round(p.getY(i+k)*2e5)+'_'+Math.round(p.getZ(i+k)*2e5),t=m.get(q);t?t.push(i/3):m.set(q,[i/3]);F[i+k]=0}}

 for(let i=0;i<n;i++){const me=fn[(i/3|0)*2],l=m.get(Math.round(p.getX(i)*2e5)+'_'+Math.round(p.getY(i)*2e5)+'_'+Math.round(p.getZ(i)*2e5));let X=0,Y=0,Z=0;for(const t of l){const o=fn[t*2];if(o.dot(me)>=c){const w=fn[t*2+1];X+=o.x*w;Y+=o.y*w;Z+=o.z*w}}const q=hyp(X,Y,Z)||1;N[i*3]=X/q;N[i*3+1]=Y/q;N[i*3+2]=Z/q}
 g.setAttribute('normal',new T.BufferAttribute(N,3));g.userData.fn=fn;return g};
// aE marks chamfers, where the finish wears through
const edge=(g,ax)=>{const n=g.attributes.position.count,E=new Float32Array(n),fn=g.userData.fn;for(let i=0;i<n;i++){const v=Math.abs(fn[(i/3|0)*2][ax]);E[i]=v>.2&&v<.96?1:0}g.setAttribute('aE',new T.BufferAttribute(E,1));delete g.userData.fn;return g};
K.path=(pts,R,C)=>{const s=new C(),n=pts.length;for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],la=hyp(a[0]-p[0],a[1]-p[1]),lb=hyp(b[0]-p[0],b[1]-p[1]),r=Math.min(p[2]??R,la*.49,lb*.49),x=p[0]+(a[0]-p[0])/la*r,y=p[1]+(a[1]-p[1])/la*r;i?s.lineTo(x,y):s.moveTo(x,y);if(r>2e-5)s.quadraticCurveTo(p[0],p[1],p[0]+(b[0]-p[0])/lb*r,p[1]+(b[1]-p[1])/lb*r)}s.closePath();return s};
K.pill=(x,y,l,h,q=0)=>{const c=Math.cos(q),s=Math.sin(q),o=[],r=h/2,e=l/2-r;for(let i=0;i<=5;i++){const a=-PI/2+i/5*PI;o.push([e+Math.cos(a)*r,Math.sin(a)*r])}for(let i=0;i<=5;i++){const a=PI/2+i/5*PI;o.push([-e+Math.cos(a)*r,Math.sin(a)*r])}return o.map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c,0])};
// plate cut from an outline, with rounded chamfers
K.plate=(pts,w,o,hi)=>{const b=Math.min(o.b??.0012,w*.45),s=K.path(pts,o.R??.0018,T.Shape);if(hi||o.keep)for(const h of o.holes||[])s.holes.push(K.path(h,0,T.Path));
 let g=new T.ExtrudeGeometry(s,{depth:Math.max(.0002,w-2*b),bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:hi?(b>.002?3:2):1,curveSegments:hi?5:2});g.translate(0,0,-(w-2*b)/2);return edge(K.crease(g,hi?44:30),'z')};
// body swept along the gun or down a grip. Rows: [f, y, half width, half height, squareness]
K.loft=(st,o,hi)=>{const N=hi?(o.n||28):12,S=hi?(o.sub||6):2,rows=[],n=st.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<n-1;i++){const a=st[Math.max(0,i-1)],b=st[i],c=st[i+1],d=st[Math.min(n-1,i+2)];for(let k=0;k<S;k++){const t=k/S;rows.push([0,1,2,3,4].map(j=>cr(a[j]??2.4,b[j]??2.4,c[j]??2.4,d[j]??2.4,t)))}}rows.push([0,1,2,3,4].map(j=>st[n-1][j]??2.4));
 const cap=o.cap??.004,R=[],tan=i=>{const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
 const end=(i,s)=>{const r=rows[i],t=tan(i),L=[];for(const[k,q]of[[.0,1],[.45,.93],[.8,.72],[1,.4],[1.02,.01]])L.push([r,t,s*cap*k,1-(1-q)*Math.min(1,cap/Math.min(r[2],r[3])*1.6),k>1?0:1]);return L};
 for(const e of end(0,-1).reverse())R.push(e);for(let i=1;i<rows.length-1;i++)R.push([rows[i],tan(i),0,1,1]);for(const e of end(rows.length-1,1))R.push(e);
 const P=[],I=[];for(const[r,t,off,q,live]of R)for(let j=0;j<N;j++){const a=j/N*PI*2,c=Math.cos(a),s=Math.sin(a),e=2/r[4],X=r[2]*q*live*Math.sign(c)*Math.abs(c)**e,Y=r[3]*q*live*Math.sign(s)*Math.abs(s)**e;P.push(X,r[1]+t[1]*off+t[0]*Y,-(r[0]+t[0]*off-t[1]*Y))}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=a+N,d=b+N;I.push(a,c,b,b,c,d)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);if(o.warp){const p=g.attributes.position;g.computeVertexNormals();const m=g.attributes.normal;for(let i=0;i<p.count;i++){const v=o.warp(p.getX(i),p.getY(i),-p.getZ(i));p.setXYZ(i,p.getX(i)+m.getX(i)*v,p.getY(i)+m.getY(i)*v,p.getZ(i)+m.getZ(i)*v)}}
 g=K.crease(g,o.cr??50);delete g.userData.fn;return g};
// turned part. Profile: [f, radius] from back to front
K.turn=(pr,n,hi)=>{const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(Math.max(1e-5,p[1]),p[0])),hi?n:Math.max(8,n>>1));g.rotateX(-PI/2);return edge(K.crease(g,34),'z')};
K.knurl=(a,b,r,n,d)=>{const g=new T.LatheGeometry([[a,r*.9],[a,r],[b,r],[b,r*.9]].map(p=>new T.Vector2(p[1],p[0])),n*2),p=g.attributes.position;for(let i=0;i<p.count;i++){const j=Math.floor(i/4)%2;if(j){const x=p.getX(i),z=p.getZ(i),q=1-d/r;p.setX(i,x*q);p.setZ(i,z*q)}}g.rotateX(-PI/2);return edge(K.crease(g,20),'z')};
// glass: collimated sights are drawn by direction, so the dot stays on the aiming point wherever the eye is
K.ax={value:new T.Vector3(0,0,-1)};K.up={value:new T.Vector3(0,1,0)};K.rt={value:new T.Vector3(1,0,0)};
const LV='varying vec3 vP;varying vec2 vU;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}';
K.dot=(style,round=1)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{ax:K.ax,up:K.up,rt:K.rt},vertexShader:LV,fragmentShader:`varying vec3 vP;varying vec2 vU;uniform vec3 ax,up,rt;void main(){vec3 d=normalize(vP);vec2 a=vec2(dot(d,rt),dot(d,up));float r=length(a),px=fwidth(r)*1.2,m=step(0.,dot(d,ax)),g=0.;
 ${style==='ring'?'g=smoothstep(.0016+px,.0016,r)+.8*smoothstep(.0012+px,.0004,abs(r-.0165));float t=min(abs(a.x),abs(a.y));g+=.8*smoothstep(.0009+px,.0003,t)*step(.0165,r)*step(r,.0205);':style==='tri'?'vec2 q=a+vec2(0.,.0014);float e=max(abs(q.x)*1.7+q.y,-q.y-.0036);g=smoothstep(px,0.,e-.0012);':'g=smoothstep(.0021+px,.0017,r);g+=.10*smoothstep(.007,.0,r);'}
 vec2 c=vU*2.-1.;float ed=${round?'length(c)':'max(abs(c.x),abs(c.y))'};float sheen=smoothstep(.55,1.,ed)*.16+.10*smoothstep(.12,.0,abs(c.x*.8+c.y-.55))+.05;vec3 col=vec3(.30,.52,.50)*sheen*2.2+vec3(7.,.55,.16)*g*m;gl_FragColor=vec4(col,clamp(sheen+g*m,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
// scope eyepiece: shows the live zoomed picture with the reticle on the true aiming point
K.scopeU={map:{value:null},res:{value:new T.Vector2(1,1)},c:{value:new T.Vector2()},sh:{value:new T.Vector2()},rad:{value:.8},D:{value:.95},on:{value:0},ret:{value:1},lit:{value:1}};
K.scopeMat=()=>new T.ShaderMaterial({uniforms:K.scopeU,vertexShader:LV,fragmentShader:`varying vec3 vP;varying vec2 vU;uniform sampler2D map;uniform vec2 res,c,sh;uniform float rad,D,on,ret,lit;${Look.noise}
 float ln(float v,float w,float p){return smoothstep(w+p,w,abs(v));}
 void main(){vec2 q=vU*2.-1.;float e=length(q);vec3 idle=mix(vec3(.012,.02,.026),vec3(.10,.16,.2),smoothstep(.2,1.,q.y*.6+.3-e*.25))*.8;idle+=vec3(.5,.42,.3)*.16*smoothstep(.09,0.,abs(length(q-vec2(.25,-.5))-1.05));
 vec2 s=(gl_FragCoord.xy/res*2.-1.)*vec2(res.x/res.y,1.),u=s/D;float r=length(s-c)/rad,px=2./(res.y*D);vec2 k=u*.5;float f=.0025*r*r;
 vec3 v=vec3(texture2D(map,.5+k*(1.+f)).r,texture2D(map,.5+k).g,texture2D(map,.5+k*(1.-f)).b);v*=vec3(.97,1.,.985);
 float a=0.,h=0.;float x=abs(u.x),y=abs(u.y),R=length(u);
 if(ret<1.5){a=max(ln(u.x,.0011,px),ln(u.y,.0011,px))*step(.018,R);a=max(a,ln(u.y,.007,px)*step(.46,x));a=max(a,ln(u.x,.007,px)*step(.46,-u.y));float d=.1;vec2 m=vec2(abs(mod(x+d*.5,d)-d*.5),abs(mod(y+d*.5,d)-d*.5));a=max(a,smoothstep(.0062+px,.0062,length(vec2(m.x,u.y)))*step(.05,x)*step(x,.43));a=max(a,smoothstep(.0062+px,.0062,length(vec2(u.x,m.y)))*step(.05,y)*step(y,.43));h=smoothstep(.0042+px,.0042,R);}
 else if(ret<2.5){a=ln(u.y,.0011,px)*step(.05,x);a=max(a,ln(u.x,.0011,px)*step(.05,-u.y));a=max(a,ln(R-.21,.0016,px)*.9);float d=.07;float m=abs(mod(y+d*.5,d)-d*.5),n=floor(y/d+.5);a=max(a,ln(m,.0013,px)*step(x,.052-.007*n)*step(.05,-u.y)*step(y,.44));float m2=abs(mod(x+d*.5,d)-d*.5);a=max(a,ln(m2,.0013,px)*step(y,.013)*step(.05,x)*step(x,.52));h=smoothstep(.0048+px,.0048,R);}
 else{a=ln(u.y,.003,px)*step(.30,x);a=max(a,ln(u.x,.003,px)*step(.34,-u.y));for(int i=1;i<4;i++){float fi=float(i);a=max(a,ln(u.y+.062*fi+.02,.0014,px)*step(x,.046-.010*fi));}h=smoothstep(px,0.,abs(u.y+x*.95)-.0042)*step(x,.034);h=max(h,smoothstep(.0028+px,.0028,R)*.0);}
 v=mix(v,vec3(.006),a*.93);v=mix(v,vec3(2.6,.16,.05)*lit,h);
 float es=length(s-c-sh)/rad;v*=smoothstep(1.02,.80,es)*smoothstep(1.,.93,r);
 v+=vec3(.55,.42,.75)*.028*smoothstep(.1,0.,abs(length(s-c+vec2(.35,-.3)*rad)-rad*1.12)/rad)*smoothstep(1.,.7,r);v+=.010*smoothstep(.72,.9,n3(vec3(q*21.,2.)))*smoothstep(1.,.5,r);
 gl_FragColor=vec4(mix(idle,v,on),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});

/* gloves: a soft union of finger bones, skinned with surface nets, so palm and fingers flow into each other */
const H={},smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// each finger is a list of points with radii; `palm` bones share one soft mass
const POSE={
 grip:{w:[.019,-.012,-.086],k:[[.026,.030,-.012],[.030,.009,-.014],[.030,-.012,-.017],[.026,-.031,-.022]],th:[[.008,.026,-.044,.0165],[-.017,.040,-.024,.0122],[-.0245,.041,.006,.0102],[-.0235,.039,.022,.0086]],f:[1,2,3].map(i=>{const y=[0,.009,-.012,-.031][i],g=[0,0,-.002,-.005][i];return[[.029,y,.012+g,.0112],[.012,y-.002,.030+g,.0108],[-.014,y-.004,.0265+g,.0101],[-.0255,y-.005,.009+g,.0089]]})},
 index:{solo:1,w:[.026,.030,-.013],k:[],f:[[[.026,.030,-.012,.0112],[.0275,.036,.016,.0106],[.022,.041,.038,.0098],[.006,.0425,.0525,.0088],[-.001,.042,.0535,.0078]]]},
 cradle:{w:[-.032,-.050,-.080],k:[0,1,2,3].map(i=>[.010-.002*i,-.037,.036-.0215*i]),th:[[-.029,-.036,-.028,.0155],[-.0385,-.014,.0,.0118],[-.0365,.006,.021,.01],[-.034,.014,.029,.0084]],f:[0,1,2,3].map(i=>{const f=.037-.0215*i;return[[.031,-.030,f,.0113],[.0415,-.008,f+.001,.0106],[.0385,.013,f+.002,.0097],[.033,.021,f+.002,.0084]]})},
 wrap:{w:[-.043,-.020,-.080],k:[0,1,2,3].map(i=>[-.041,.022-.0195*i,.002-.003*i]),th:[[-.036,.020,-.046,.0155],[-.0325,.041,-.016,.0118],[-.0295,.047,.013,.01],[-.028,.047,.025,.0084]],f:[0,1,2,3].map(i=>{const y=.021-.0195*i,g=-.0035*i;return[[-.031,y-.002,.032+g,.0109],[-.004,y-.004,.0475+g,.0104],[.024,y-.006,.0385+g,.0096],[.0365,y-.007,.018+g,.0084]]})}};
function hand(name){const p=POSE[name],B=[],W=p.w,add=(a,b,ra,rb,id,g)=>B.push([a[0],a[1],-a[2],b[0]-a[0],b[1]-a[1],a[2]-b[2],ra,rb,id,g]);
 if(!p.solo){p.k.forEach((k,i)=>{add([W[0],W[1]-.004*i+.006,W[2]],k,.0185,.0135-.0004*i,0,0)});add(W,p.th[0],.019,.0165,0,0)}
 p.f.forEach((f,i)=>{let a=p.solo?f[0]:[...p.k[p.k.length-p.f.length+i],.0132];(p.solo?f.slice(1):f).forEach((b,j)=>{add(a,b,a[3],b[3],j+1,i+1);a=b})});
 if(p.th)p.th.slice(1).reduce((a,b,j)=>{add(a,b,a[3],b[3],j+2,9);return b},p.th[0]);
 const n=B.length,q=new Float64Array(n);let id=0;
 const dist=(x,y,z)=>{let palm=9,best=9;const fing=[];id=0;for(let i=0;i<n;i++){const b=B[i],px=x-b[0],py=y-b[1],pz=z-b[2],l=b[3]*b[3]+b[4]*b[4]+b[5]*b[5],h=Math.max(0,Math.min(1,(px*b[3]+py*b[4]+pz*b[5])/l)),d=hyp(px-b[3]*h,py-b[4]*h,pz-b[5]*h)-(b[6]+(b[7]-b[6])*h);if(d<best){best=d;id=b[8]+h*.999}if(b[9]===0)palm=smin(palm,d,.013);else fing[b[9]]=fing[b[9]]===undefined?d:smin(fing[b[9]],d,.0035)}let r=palm;for(const f of fing)if(f!==undefined)r=smin(r,f,r===9?.001:.0065);return r};
 const lo=[9,9,9],hi=[-9,-9,-9];for(const b of B)for(const[x,y,z]of[[b[0],b[1],b[2]],[b[0]+b[3],b[1]+b[4],b[2]+b[5]]])[x,y,z].forEach((v,i)=>{lo[i]=Math.min(lo[i],v-.023);hi[i]=Math.max(hi[i],v+.023)});
 const s=.0026,N=lo.map((v,i)=>Math.ceil((hi[i]-v)/s)+1),[nx,ny,nz]=N,D=new Float32Array(nx*ny*nz),C=4;
 for(let k=0;k<nz;k+=C)for(let j=0;j<ny;j+=C)for(let i=0;i<nx;i+=C){const m=dist(lo[0]+(i+1.5)*s,lo[1]+(j+1.5)*s,lo[2]+(k+1.5)*s),far=Math.abs(m)>s*C*1.25;for(let c=k;c<Math.min(nz,k+C);c++)for(let b=j;b<Math.min(ny,j+C);b++)for(let a=i;a<Math.min(nx,i+C);a++)D[(c*ny+b)*nx+a]=far?m:dist(lo[0]+a*s,lo[1]+b*s,lo[2]+c*s)}
 const V=[],NO=[],CO=[],I=[],ix=new Int32Array(nx*ny*nz).fill(-1),at=(a,b,c)=>D[(c*ny+b)*nx+a],e=.0008;
 for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){let m=0,X=0,Y=0,Z=0,t=0;const v=[];for(let g=0;g<8;g++){const d=at(a+(g&1),b+(g>>1&1),c+(g>>2));v[g]=d;if(d<0)m|=1<<g}if(m===0||m===255)continue;
  for(let g=0;g<8;g++)for(const u of[1,2,4])if(!(g&u)){const w=g|u;if((v[g]<0)!==(v[w]<0)){const h=v[g]/(v[g]-v[w]);X+=(g&1)+(u===1?h:0);Y+=(g>>1&1)+(u===2?h:0);Z+=(g>>2)+(u===4?h:0);t++}}
  const x=lo[0]+(a+X/t)*s,y=lo[1]+(b+Y/t)*s,z=lo[2]+(c+Z/t)*s;ix[(c*ny+b)*nx+a]=V.length/3;V.push(x,y,z);const gx=dist(x+e,y,z)-dist(x-e,y,z),gy=dist(x,y+e,z)-dist(x,y-e,z),gz=dist(x,y,z+e)-dist(x,y,z-e),l=hyp(gx,gy,gz)||1;NO.push(gx/l,gy/l,gz/l);dist(x,y,z);
  const j=Math.floor(id),h=id-j,seam=j>0&&(h<.10||h>.93)?.62:1,pad=j>=3?[.020,.020,.021]:j>0?[.044,.044,.037]:[.062,.052,.036];CO.push(pad[0]*seam,pad[1]*seam,pad[2]*seam)}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)},id3=(a,b,c)=>ix[(c*ny+b)*nx+a];
 for(let c=1;c<nz-1;c++)for(let b=1;b<ny-1;b++)for(let a=1;a<nx-1;a++){const d=at(a,b,c)<0;if(d!==at(a+1,b,c)<0)quad(id3(a,b-1,c-1),id3(a,b,c-1),id3(a,b,c),id3(a,b-1,c),d);if(d!==at(a,b+1,c)<0)quad(id3(a-1,b,c-1),id3(a-1,b,c),id3(a,b,c),id3(a,b,c-1),d);if(d!==at(a,b,c+1)<0)quad(id3(a-1,b-1,c),id3(a,b-1,c),id3(a,b,c),id3(a-1,b,c),d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.Float32BufferAttribute(NO,3));g.setAttribute('color',new T.Float32BufferAttribute(CO,3));g.setIndex(I);return g}
let gm=null,sm,km,ag,cg;K.hands={pose:n=>POSE[n],mesh(n){gm??=Look.finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),'glove');const q=H[n]??=hand(n);q.userData.shared=1;const m=new T.Mesh(q,gm);return m},
 // forearm runs along +z from the wrist; the game points it at the elbow every frame
 arm(){if(!ag){sm=Look.finish(new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),'camo');km=Look.finish(new T.MeshStandardMaterial({color:0x17181a,roughness:.7}),'poly');
  const fold=(x,y,f)=>{const a=Math.atan2(y,x),t=Math.sin(f*150+Math.sin(a*2+f*20)*2.2+a)*.5+Math.sin(f*83-a*2)*.5;return t*.0024*Math.min(1,Math.max(0,(f-.045)*18))+(Look.fbm((a/6.283+1)%1,(f*2)%1,7,3,5)-.5)*.007*Math.min(1,f*9)};
  ag=K.loft([[.028,0,.0265,.0235,2.2],[.05,0,.0335,.031,2.1],[.085,-.001,.0375,.035,2.1],[.16,-.002,.044,.041,2.1],[.27,-.004,.051,.048,2.1],[.42,-.006,.059,.055,2.1],[.6,-.006,.064,.06,2.1]],{n:36,sub:9,warp:fold,cr:70},1);ag.rotateY(PI);
  cg=K.loft([[-.012,0,.0215,.0195,2.2],[.006,0,.0225,.020,2.2],[.024,0,.0245,.0215,2.2],[.040,0,.0275,.0245,2.2]],{n:26,cap:.002},1);cg.rotateY(PI);ag.userData.shared=cg.userData.shared=1}
  const g=new T.Group();g.add(new T.Mesh(ag,sm),new T.Mesh(cg,gm));const st=new T.Mesh(K.turn([[0,.0236],[.001,.0252],[.013,.0258],[.014,.0243]],30,1).rotateY(PI),km);st.position.z=.010;st.scale.set(1,.9,1);g.add(st);return g}};
return K})();
