// Refuses pictures that show a real face. Runs in the browser; the detector loads only when a picture is uploaded.
window.FaceCheck=(()=>{
let ready=null;const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'))};document.head.append(s)});
function load(){return ready??=(async()=>{await Promise.all([script('lib/face-api.js'),script('facecheck-model.js')]);const F=window.faceapi;
 let ok=false;try{ok=await F.tf.setBackend('webgl')}catch(e){}if(!ok)await F.tf.setBackend('cpu');await F.tf.ready();
 F.nets.tinyFaceDetector.loadFromWeightMap(F.tf.io.decodeWeights(Uint8Array.from(atob(window.FaceModel.b64),c=>c.charCodeAt(0)).buffer,window.FaceModel.specs))})().catch(e=>{ready=null;throw e})}
// [input size, picture scale, quarter turns]. Small scales catch blurry and tightly cropped faces, the large one catches small faces.
const PASS=[[224,.45,0],[224,.6,0],[224,.32,0],[416,1,0],[416,.62,0],...[1,2,3].flatMap(r=>[[224,.45,r],[416,.8,r]])];
async function score(src){await load();const F=window.faceapi,c=document.createElement('canvas'),x=c.getContext('2d');let best=0;
 for(const[n,k,r]of PASS){c.width=c.height=n;x.fillStyle='#8a8a8a';x.fillRect(0,0,n,n);x.imageSmoothingQuality='high';x.translate(n/2,n/2);x.rotate(r*Math.PI/2);const s=n*k/Math.max(src.width,src.height);x.drawImage(src,-src.width*s/2,-src.height*s/2,src.width*s,src.height*s);
  for(const f of await F.detectAllFaces(c,new F.TinyFaceDetectorOptions({inputSize:n,scoreThreshold:.3})))best=Math.max(best,f.score);if(best>=.55)break;await new Promise(r=>setTimeout(r))}
 return best}
return{load,score,limit:.55}})();
