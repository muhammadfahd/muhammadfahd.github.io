// Surfaces: procedural textures and small shader add-ons. Nothing is downloaded.
const Look=(()=>{
const T=THREE,L={};
T.ShaderChunk.fog_fragment='#ifdef USE_FOG\n float fogFactor=1.-exp(-max(0.,vFogDepth-fogNear)/fogFar);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);\n#endif';
const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,974711);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// tiling value noise, p = cells per tile
const vn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=((i%p)+p)%p,b=((j%p)+p)%p,c=(a+1)%p,d=(b+1)%p;return(hash(a,b,s)*(1-u)+hash(c,b,s)*u)*(1-v)+(hash(a,d,s)*(1-u)+hash(c,d,s)*u)*v};
L.fbm=(x,y,p,o,s)=>{let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*vn(x*p,y*p,p,s+i);n+=a;a*=.5;p*=2}return t/n};
const tx=(c,srgb,rep)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(...rep);return t};
// one height field gives colour and normal map
L.maps=(n,height,colour,bump,rep)=>{const h=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=height(x/n,y/n);
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');return[c,x,x.createImageData(n,n)]},[ca,xa,A]=mk(),[cb,xb,N]=mk();
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=i*4,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*bump,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*bump,l=1/Math.hypot(dx,dy,1),c=colour(h[i],x/n,y/n);
  A.data[k]=c[0];A.data[k+1]=c[1];A.data[k+2]=c[2];A.data[k+3]=255;N.data[k]=(-dx*l*.5+.5)*255;N.data[k+1]=(dy*l*.5+.5)*255;N.data[k+2]=(l*.5+.5)*255;N.data[k+3]=255}
 xa.putImageData(A,0,0);xb.putImageData(N,0,0);return{map:tx(ca,1,rep),normalMap:tx(cb,0,rep)}};
const g=(v,k=1)=>{v=Math.max(0,Math.min(255,v*k));return[v,v,v]};
const cl=v=>v<0?0:v>1?1:v;
// cell distances on a tile: f1 nearest, f2 second, for cracks, gravel and pebbles
L.cell=(u,v,p,s)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=((i+m)%p+p)%p,Y=((j+n)%p+p)%p,dx=i+m+hash(X,Y,s)-x,dy=j+n+hash(X,Y,s+1)-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=hash(X,Y,s+2)}else if(d<b)b=d}return[Math.sqrt(a),Math.sqrt(b),id]};
L.sand=()=>L.maps(512,(u,v)=>{const r=.5+.5*Math.sin((v*8+L.fbm(u,v,3,3,3)*2.2)*Math.PI*2),q=L.cell(u,v,26,40),p=q[2]>.72?cl(1-q[0]*3.4)*.5*q[2]:0;return r*r*.13+L.fbm(u,v,6,6,1)*.55+L.fbm(u,v,150,1,5)*.13+p},h=>g(150+h*110),6);
// dry, cracked hardpan with gravel in it
L.pan=()=>L.maps(512,(u,v)=>{const wx=(L.fbm(u,v,5,3,61)-.5)*.10,wy=(L.fbm(u,v,5,3,66)-.5)*.10,c=L.cell(u+wx,v+wy,7,50),wn=L.fbm(u,v,4,4,63),e=1-(1-cl((c[1]-c[0])*(5+wn*13)))*cl((wn-.40)*6),d=L.cell(u,v,40,54),s=d[2]>.80?cl(1-d[0]*2.9)*.26*d[2]:0,k=L.cell(u,v,15,58),t=k[2]>.86?cl(1-k[0]*2.9)*.6:0;return e*.34+c[2]*.05+L.fbm(u,v,9,5,57)*.3+L.fbm(u,v,128,1,5)*.09+s+t},h=>g(112+h*150),8);
L.rock=()=>L.maps(512,(u,v)=>{const w=L.fbm(u,v,5,4,21),s=.5+.5*Math.sin((v*11+w*2.6)*Math.PI*2),c=L.cell(u+(w-.5)*.16,v*1+(L.fbm(u,v,6,3,29)-.5)*.16,6,70),k=cl((c[1]-c[0])*5),j=cl(Math.abs(L.fbm(u,v,4,5,33)-.5)*16);return s*.13+w*.34+k*.20+j*.16+L.fbm(u,v,48,3,8)*.24+c[2]*.08},h=>g(96+h*150),8);
L.plank=(rgb,n,rep,wear=1)=>L.maps(512,(u,v)=>{const k=Math.floor(v*n),f=v*n-k,e=Math.min(f,1-f)*18*n/16,gr=L.fbm(u*.5+hash(k,1,4),v*8%1,16,3,k+50);return Math.min(1,e*4)*(.6+gr*.4)},(h,u,v)=>{const k=Math.floor(v*n),f=v*n-k,t=.78+hash(k,3,7)*.36,gr=L.fbm((u*2)%1,(v*14)%1,10,4,k+9),st=L.fbm(u,v,4,4,80);let q=t*(.60+h*.45)*(1-wear*.28*(gr>.58?(gr-.58)*4:0))+(gr-.5)*.22;q*=.78+st*.42;const nu=Math.abs(((u*2+hash(k,9,2))%1)-.5),nv=Math.min(Math.abs(f-.2),Math.abs(f-.8))/n;if(nu*.5<.004&&nv<.0045)q*=.35;const gy=(rgb[0]+rgb[1]+rgb[2])/3*.18*wear*(st-.3);return[rgb[0]*q+gy,rgb[1]*q+gy,rgb[2]*q+gy*1.1]},5,rep);
// one squared timber, grain along u; one tile = 1.6 m by .4 m
L.timber=rgb=>L.maps(512,(u,v)=>{const w=L.fbm(u,v,3,3,90)*.22,r=.5+.5*Math.sin((v+w)*Math.PI*2*13),c=L.fbm((u*.5)%1,(v*6)%1,8,4,93);return r*.22+c*.5+cl(1-Math.abs(L.fbm(u*.999,v*3%1,4,3,97)-.5)*26)*-.35+L.fbm(u*.2,v,64,2,99)*.2},(h,u,v)=>{const st=L.fbm(u,v,4,4,101),q=(.52+h*.62)*(.76+st*.44);return[rgb[0]*q,rgb[1]*q,rgb[2]*q*(.94+st*.1)]},6);
L.concrete=()=>L.maps(512,(u,v)=>L.fbm(u,v,6,6,110)*.5+L.fbm(u,v,120,1,112)*.14+cl(1-Math.abs(L.fbm(u,v,3,5,114)-.5)*60)*-.3,(h,u,v)=>{const s=L.fbm(u,v,4,5,117),q=(.72+h*.42)*(.72+s*.5);return[158*q,146*q,128*q]},4);
// painted steel, worn to rust and bare metal
L.paint=(rgb,wear=.5)=>L.maps(256,(u,v)=>{const w=L.fbm(u,v,7,5,120);return(w>1-wear*.42?.35:.6)+L.fbm(u,v,64,2,122)*.12},(h,u,v)=>{const w=L.fbm(u,v,7,5,120),d=L.fbm(u,v,5,4,125),e=1-wear*.42;if(w>e+.045)return[84+d*40,80+d*36,76+d*32];if(w>e)return[96*(.6+d*.7),56*(.6+d*.7),34*(.6+d*.7)];const q=.78+d*.4;return[rgb[0]*q,rgb[1]*q,rgb[2]*q]},4);
L.weave=(rgb,n=60)=>L.maps(256,(u,v)=>.5+.25*Math.sin(u*Math.PI*2*n/4)+.25*Math.sin(v*Math.PI*2*n/4)+L.fbm(u,v,6,3,130)*.4,(h,u,v)=>{const q=.62+h*.3+L.fbm(u,v,3,3,131)*.25;return[rgb[0]*q,rgb[1]*q,rgb[2]*q]},3);
L.sheet=(rgb,rep)=>L.maps(256,(u,v)=>.5+L.fbm(u,v,9,4,73)*.3,(h,u,v)=>{const r=L.fbm(u,v,5,5,71),q=.66+h*.42;return r>.60?[116*q,68*q,40*q]:r>.55?[134*q,96*q,66*q]:[rgb[0]*q,rgb[1]*q,rgb[2]*q]},3,rep);
const N3=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}`;
L.noise=N3;
// shared clock and wind for everything that moves in the breeze
L.U={t:{value:0},gust:{value:.6}};
const WV=['#include <common>\nvarying vec3 vW;varying vec3 vWN;',`#include <begin_vertex>
 vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
 #endif
 vW=(modelMatrix*w_).xyz;vWN=normalize(mat3(modelMatrix)*n_);`];
// smooth noise baked once (four layers, 16 cells per tile), and the rock's colour by height. Far cheaper than working them out per pixel
const data=(w,h,f,mip)=>{const a=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){const c=f(i%w,i/w|0);for(let k=0;k<4;k++)a[i*4+k]=Math.max(0,Math.min(255,c[k]*255))}const t=new T.DataTexture(a,w,h);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!mip;t.needsUpdate=true;return t};
L.nz={value:data(256,256,(x,y)=>[0,1,2,3].map(k=>vn(x/16,y/16,16,200+k*7)),1)};
L.band={value:(()=>{const S=102.4,W=2048,n=(y,f,s)=>{const c=Math.round(f*S);return vn(y/S*c,0,c,s)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};return data(W,1,x=>{const y=x/W*S,b=n(y,.4,301)*.6+n(y,1.5,302)*.28+n(y,5.2,303)*.12;let c=mix([.30,.125,.068],[.53,.27,.15],ss(.26,.62,b));c=mix(c,[.70,.50,.33],ss(.62,.76,n(y,.62,304))*.8);c=mix(c,[.36,.20,.15],ss(.66,.74,n(y,2.6,305))*.45);return[...c.map(Math.sqrt),ss(.12,0,Math.abs((y*92/S)%1-.5))]},1)})()};
const NZ='\nuniform sampler2D nz,bandT;\n#define NT(v) texture2D(nz,(v)*.0625)\n',ZU=s=>{s.uniforms.nz=L.nz;s.uniforms.bandT=L.band};
// Low draws these surfaces with one texture read and no relief
const surf=[];L.lite=on=>{for(const m of surf)if(!!m.defines.LITE!==!!on){if(on)m.defines.LITE=1;else delete m.defines.LITE;m.needsUpdate=true}};
// canyon rock: textures projected from three sides, strata by height, upright joints, varnish, dust on the ledges
L.cliff=(m,o={})=>{const dust=o.dust??1,near=o.near??1;surf.push(m);m.defines=m.defines||{};m.onBeforeCompile=s=>{ZU(s);s.vertexShader=s.vertexShader.replace('#include <common>',WV[0]).replace('#include <begin_vertex>',WV[1]);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;'+NZ).replace('#include <map_fragment>',`
 vec3 bw=pow(abs(normalize(vWN)),vec3(5.));bw/=bw.x+bw.y+bw.z;float vd=length(vViewPosition),fn=1.-smoothstep(9.,34.,vd);
 {float d=0.;${near?`vec3 q=vW*.21;
 #ifdef LITE
 d=texture2D(map,bw.x>.5?q.zy:bw.y>.5?q.xz:q.xy).g;
 #else
 d=texture2D(map,q.zy).g*bw.x+texture2D(map,q.xz).g*bw.y+texture2D(map,q.xy).g*bw.z;vec3 r=vW*.052+.3;d=mix(d,texture2D(map,bw.x>.5?r.zy:bw.y>.5?r.xz:r.xy).g,.45);
 #endif`:'d=.42+.2*NT(vW.xz*.2+vW.y*.13).b;'}
 vec4 lo=NT(vec2(vW.x+vW.y*.2,vW.z-vW.y*.15)*.055),hi=NT(vec2(vW.x+vW.y*.3,vW.z)*.36);float y=vW.y+lo.r*4.2+hi.g*.9;vec4 B=texture2D(bandT,vec2(y/102.4,.5));vec3 c=B.rgb*B.rgb;
 float up=normalize(vWN).y,st=1.-smoothstep(.25,.6,abs(up));
 float jn=abs(NT(vW.xz*.42).b-.5);c*=1.-st*.42*smoothstep(.03,.0,jn)*smoothstep(.4,.7,lo.b);
 c*=1.-.24*B.a*st;
 c*=mix(.66,1.,smoothstep(.22,.5,hi.r));
 c*=.48+1.12*d;c=mix(c,vec3(.60,.40,.25)*(.72+.5*d),smoothstep(.42,.80,up)*${dust.toFixed(2)});diffuseColor.rgb*=c*1.18;}`)
 .replace('#include <normal_fragment_maps>',near?`
 #ifndef LITE
 {vec3 wn=inverseTransformDirection(normal,viewMatrix),q=vW*.21,r=vW*.052+.3;
 #define TN(uv) (texture2D(normalMap,uv).xy*2.-1.)
 vec2 a=TN(q.zy)*bw.x,b=TN(q.xz)*bw.y,c=TN(q.xy)*bw.z,k2=TN(bw.x>.5?r.zy:bw.y>.5?r.xz:r.xy),a2=k2*step(.5,bw.x),b2=k2*step(.5,bw.y),c2=k2*step(.5,bw.z);vec2 A=a*1.1+a2*1.5,B=b*1.1+b2*1.5,C=c*1.1+c2*1.5;
 if(fn>.01){vec3 u=vW*.9;vec2 k=(bw.x>.5?TN(u.zy):bw.y>.5?TN(u.xz):TN(u.xy))*fn*.8;A+=k*bw.x;B+=k*bw.y;C+=k*bw.z;}
 wn=normalize(wn+normalScale.x*(vec3(0.,A.y,A.x)+vec3(B.x,0.,-B.y)+vec3(C.x,C.y,0.)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}
 #endif`:'')};m.customProgramCacheKey=()=>'cliff4'+dust+near;return m};
// desert floor: loose sand over cracked hardpan, tyre tracks along the edge, a trodden line down the middle
L.ground=(m,pan)=>{surf.push(m);m.defines=m.defines||{};m.onBeforeCompile=s=>{ZU(s);s.uniforms.gM={value:pan.map};s.uniforms.gN={value:pan.normalMap};s.vertexShader=s.vertexShader.replace('#include <common>',WV[0]).replace('#include <begin_vertex>',WV[1]);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;uniform sampler2D gM,gN;float gK,gR;vec2 gA,gB,gC;'+NZ).replace('#include <map_fragment>',`
 {vec3 p=vec3(vW.x,0.,vW.z);float vd=length(vViewPosition);gA=vW.xz*.27;gB=vec2(vW.z,-vW.x)*.083+.37;gC=vW.xz*.36+.21;
 vec4 n1=NT(vW.xz*.075),n2=NT(vW.xz*.31),n4=NT(vW.xz*.15+3.);float a=n1.r*.62+n2.g*.38,s1=texture2D(map,gA).g,g1=texture2D(gM,gC).g;
 #ifdef LITE
 float sd=s1*.86,gd=g1*.9;
 #else
 float sd=mix(s1,texture2D(map,gB).g,.4),gd=mix(g1,texture2D(gM,gB*1.7).g,.35);
 #endif
 float mid=exp(-pow(abs(vW.x+sin(vW.z*.09)*1.4)/2.2,2.))*smoothstep(4.,-8.,vW.z);
 float tr=0.,cx=abs(abs(vW.x-10.9+sin(vW.z*.05)*.5)-.78);tr=smoothstep(.24,.10,cx)*smoothstep(-118.,-100.,vW.z);float tread=.5+.5*sin(vW.z*24.+abs(fract((vW.x)*3.)-.5)*9.);
 gK=smoothstep(.50,.68,a+(gd-sd)*.6);gK=mix(gK,.18,tr*.7);gR=tr*tread;
 vec3 sc=mix(vec3(.52,.315,.175),vec3(.66,.44,.265),smoothstep(.3,.7,n4.r))*(.52+.78*sd),gc=mix(vec3(.42,.25,.15),vec3(.52,.335,.21),n2.b)*(.60+.66*gd);vec3 c=mix(sc,gc,gK);
 c*=1.-tr*(.16+.16*tread);c*=.88+.24*NT(vW.xz*1.1).a;c=mix(c,c*vec3(.80,.74,.70),smoothstep(.62,.8,n4.b)*.5);diffuseColor.rgb*=c*1.12;}`)
 .replace('#include <normal_fragment_maps>',`
 #ifndef LITE
 {float vd=length(vViewPosition),f=1.-smoothstep(26.,80.,vd);vec2 a=texture2D(normalMap,gA).xy*2.-1.,b=texture2D(normalMap,gB).xy*2.-1.,c=texture2D(gN,gC).xy*2.-1.,k=mix(a*.9+vec2(-b.y,b.x)*.7,c*.85,gK)*mix(.45,1.,f);k.y+=gR*.0+cos(vW.z*24.)*.22*step(.01,gR)*f;vec3 wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(wn+vec3(k.x,0.,-k.y)*normalScale.x);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}
 #endif`)};m.customProgramCacheKey=()=>'ground4';return m};
// plants and cloth lean with the gusts; `bend` is metres at one metre up
L.wind=(m,bend=.05,flag=0)=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{s.uniforms.uT=L.U.t;s.uniforms.uG=L.U.gust;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uG;').replace('#include <begin_vertex>',flag?`#include <begin_vertex>
 {float k=uv.x,g=.45+uG;float a=k*7.5-uT*(5.+3.*uG),z=sin(a)*.16*k*g+sin(a*1.9+uv.y*3.)*.05*k*g;transformed.z+=z;transformed.y-=(1.-min(1.,g))*k*k*.38;}`:`#include <begin_vertex>
 {
 #ifdef USE_INSTANCING
 vec3 ip=instanceMatrix[3].xyz;
 #else
 vec3 ip=modelMatrix[3].xyz;
 #endif
 float h=max(0.,position.y),w=sin(uT*1.5+ip.x*.33+ip.z*.21)*.55+sin(uT*3.7+ip.x*1.7+position.x*4.)*.3+sin(uT*8.3+position.z*9.+ip.z)*.15;float b=${bend.toFixed(3)}*pow(h,1.4)*(uG*.9+w*(.35+uG));transformed.x+=b;transformed.z+=b*.45;}`)};m.customProgramCacheKey=()=>'wind'+bend+flag;return m};
// weapon finishes, computed from the part's own coordinates. vE = 1 on chamfers, where handling wears the finish away
const FIN={metal:`float s=n3(q*vec3(1100.,1100.,60.)),k=n3(q*64.),c=smoothstep(.86,.92,n3(q*vec3(520.,520.,22.)+7.));roughnessFactor=clamp(roughnessFactor+(s-.5)*.05*fade+(k-.5)*.07-c*.04,.1,1.);diffuseColor.rgb*=.96+.07*k;diffuseColor.rgb+=c*.015*fade;hB=s*.000006*fade;float w=vE*smoothstep(.34,.62,n3(q*48.)*.55+n3(q*260.)*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.54,.51),w*.72);metalnessFactor=mix(metalnessFactor,1.,w);roughnessFactor=mix(roughnessFactor,.3,w*.8);`,
 poly:`float s=n3(q*1500.),k=n3(q*52.);roughnessFactor=clamp(roughnessFactor+(k-.5)*.2+(s-.5)*.14*fade,.25,1.);diffuseColor.rgb*=.94+.1*k+(s-.5)*.1*fade;hB=s*.00005*fade;float w=vE*smoothstep(.36,.7,n3(q*60.)*.6+n3(q*300.)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.03,w*.6);roughnessFactor=mix(roughnessFactor,.42,w*.6);`,
 grip:`vec2 u=vec2(q.z+q.y,q.z-q.y)*760.;float d=max(abs(sin(u.x)),abs(sin(u.y))),k=n3(q*60.);diffuseColor.rgb*=(.62+.42*d*fade+.42*(1.-fade)*.7)*(.92+.14*k);roughnessFactor=clamp(roughnessFactor+(k-.5)*.15,.3,1.);hB=-smoothstep(.55,1.,d)*.00042*fade;`,
 wood:`float w0=n3(q*vec3(18.,18.,3.2))*4.6,r=n3(vec3(q.x*150.+w0,q.y*150.+w0,q.z*6.)),k=n3(vec3(q.x*760.,q.y*760.,q.z*26.)),b=n3(q*vec3(34.,34.,8.)+3.);diffuseColor.rgb*=mix(vec3(.42,.34,.28),vec3(1.32,1.22,1.1),smoothstep(.18,.82,r*.75+b*.25))*(.84+.28*k);roughnessFactor=clamp(roughnessFactor+(k-.5)*.2+(b-.5)*.18,.16,1.);hB=(r*.35+k)*.00005*fade;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5,vE*.4*b);`,
 glove:`float s=sin(q.x*3400.+q.z*900.)*sin(q.y*3400.-q.z*900.),k=n3(q*70.),e=n3(q*190.);diffuseColor.rgb*=(.78+.36*k)*(1.+s*.10*fade);roughnessFactor=clamp(roughnessFactor+(k-.5)*.25,.4,1.);hB=(e*.0011+k*.0012+s*.00010)*fade;`,
 camo:`float s=sin(q.y*2900.)*sin(q.x*2900.+q.z*2100.),a=n3(floor(q*vec3(230.,230.,190.))/230.*26.+n3(q*30.)),b=n3(floor(q*vec3(230.,230.,190.))/230.*44.+9.);vec3 c=mix(vec3(.215,.17,.112),vec3(.118,.105,.068),step(.5,a));c=mix(c,vec3(.32,.265,.18),step(.64,b));c=mix(c,vec3(.062,.056,.042),step(.74,n3(floor(q*vec3(230.,230.,190.))/230.*36.+21.)));diffuseColor.rgb*=c*(1.+s*.14*fade)*(.86+.28*n3(q*46.));hB=s*.00010*fade;`,
 cloth:`diffuseColor.rgb*=.8+.4*n3(q*38.);`};
L.finish=(m,kind)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aE;varying float vE;varying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;vE=aE;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;varying float vE;'+N3).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 float hB=0.;{vec3 q=vQ;float fade=1.-smoothstep(.0004,.0012,length(fwidth(q)));${FIN[kind]}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gd=sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2);normal=normalize(abs(dt)*normal-gd);}`)};m.customProgramCacheKey=()=>'fin2'+kind;return m};
// many small meshes to one per material, for things that never move
L.merge=(root,skip)=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),gone=[];root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||skip&&skip(o))return;for(let q=o;q&&q!==root;q=q.parent)if(!q.visible){gone.push(o);return}(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(o);gone.push(o)});
 const out=[];for(const[m,l]of by){let n=0;const G=l.map(o=>{const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));n+=q.attributes.position.count;return q}),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),E=new Float32Array(n);let k=0;for(const q of G){if(q.attributes.aE)E.set(q.attributes.aE.array,k);P.set(q.attributes.position.array,k*3);N.set(q.attributes.normal.array,k*3);if(q.attributes.uv)U.set(q.attributes.uv.array,k*2);k+=q.attributes.position.count;q.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aE',new T.BufferAttribute(E,1));const o=new T.Mesh(g,m);o.castShadow=l.some(o=>o.castShadow);o.receiveShadow=l.some(o=>o.receiveShadow);out.push(o)}
 for(const o of gone)o.removeFromParent();if(out.length)root.add(...out);return root};
// smooth normals on a faceted solid
L.weld=g=>{const p=g.attributes.position,m=new Map(),key=i=>Math.round(p.getX(i)*1e3)+','+Math.round(p.getY(i)*1e3)+','+Math.round(p.getZ(i)*1e3);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=key(i),v=m.get(k)||m.set(k,[0,0,0]).get(k);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const v=m.get(key(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g};
const spr=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=f((i+.5)/n*2-1,(j+.5)/n*2-1),k=(j*n+i)*4;d.data.set(v,k)}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
L.puff=spr(128,(x,y)=>{const r=Math.hypot(x,y),n=L.fbm(x*.5+.5,y*.5+.5,4,4,12),a=ss(1,.15,r+(n-.5)*.9)*(.55+n*.7);return[255,255,255,Math.min(255,a*225)]});
L.flash=spr(128,(x,y)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),p=Math.pow(Math.abs(Math.cos(a*2.5+.6)),5)*.62+Math.pow(Math.abs(Math.cos(a*1.5)),9)*.38,e=ss(1,0,r/(.3+p*.7)),c=ss(.42,0,r),v=Math.min(1,e*.8+c);return[255,170+85*Math.min(1,c+e*.3),70+185*c,v*255]});
L.hole=spr(64,(x,y)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),j=.12*Math.sin(a*5+1)+.08*Math.sin(a*9),k=r+j*r,c=ss(.42,.3,k);return c>.02?[12,9,7,255*c+ss(.9,.4,k)*90]:[26,18,12,ss(.95,.35,k)*150]});
L.splat=spr(64,(x,y)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),k=r*(1.25-.35*Math.abs(Math.sin(a*6+1))-.2*Math.abs(Math.sin(a*11)));const c=ss(.5,.2,r);return[70+90*c,68+88*c,66+84*c,ss(.95,.45,k)*235]});
L.ss=ss;
// scars left by bullets
L.woodHole=spr(64,(x,y)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),e=.10*Math.sin(a*7+1)+.07*Math.sin(a*13),lng=Math.abs(y)*3.2+Math.abs(x)*.75+e*1.4;const c=ss(.24,.15,r+e*.4),s=ss(.72,.34,lng);return c>.03?[14,9,6,255*c+s*200*(1-c)]:[196,152,98,s*215]});
L.dirtMark=spr(64,(x,y)=>{const r=Math.hypot(x,y),n=L.fbm(x*.5+.5,y*.5+.5,6,4,77),c=ss(.42,.1,r+(n-.5)*.4),o=ss(1,.4,r+(n-.5)*.8);return c>.1?[58,38,24,c*210]:[122,84,54,o*130]});
L.rockMark=spr(64,(x,y)=>{const r=Math.hypot(x,y),n=L.fbm(x*.5+.5,y*.5+.5,7,3,79),c=ss(.26,.12,r),o=ss(.8,.35,r+(n-.5)*.7);return c>.1?[60,38,28,c*235]:[206,166,130,o*170]});
// a bullet through paper: ragged hole, white torn fibres bent outward, grey ring where it wiped
let ts=1;const tr=()=>(ts=(ts*16807)%2147483647)/2147483647;
L.tear=(x,X,Y,r,wild=1)=>{x.save();x.translate(X,Y);let q=x.createRadialGradient(0,0,r*.7,0,0,r*1.9);q.addColorStop(0,'rgba(40,34,28,.55)');q.addColorStop(1,'rgba(40,34,28,0)');x.fillStyle=q;x.beginPath();x.arc(0,0,r*1.9,0,7);x.fill();
 const n=9+(tr()*4|0),pt=(k,j)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*6.283+tr()*.12,R=r*(i%2?k*(1+tr()*j):k*.86);x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.closePath()};x.fillStyle='#f4ead6';pt(1.35,.5*wild);x.fill();x.fillStyle='#b8a88c';pt(1.12,.25);x.fill();x.fillStyle='#0e0a08';pt(.96,.18);x.fill();
 for(let i=0;i<2+tr()*3*wild;i++){const a=tr()*6.283,l=r*(1.5+tr()*1.6);x.strokeStyle='rgba(60,48,38,.55)';x.lineWidth=Math.max(1,r*.16);x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);x.lineTo(Math.cos(a+.15)*l,Math.sin(a+.15)*l);x.stroke()}x.restore()};
// lead on painted steel: paint blown off, bright smear in the middle
L.lead=(x,X,Y,r)=>{x.save();x.translate(X,Y);for(let i=0;i<20;i++){const a=tr()*6.283,l=r*(1.3+tr()*2.2);x.strokeStyle=`rgba(${58+tr()*30},${56+tr()*28},${54+tr()*26},${.25+tr()*.4})`;x.lineWidth=r*(.12+tr()*.22);x.beginPath();x.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);x.lineTo(Math.cos(a)*l,Math.sin(a)*l);x.stroke()}x.fillStyle='#4a4845';x.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,R=r*(.95+tr()*.5);x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.fill();const q=x.createRadialGradient(-r*.15,-r*.15,0,0,0,r);q.addColorStop(0,'#c9c6c0');q.addColorStop(.55,'#8d8a85');q.addColorStop(1,'#55524e');x.fillStyle=q;x.beginPath();x.arc(0,0,r*.72,0,7);x.fill();x.restore()};
return L})();
