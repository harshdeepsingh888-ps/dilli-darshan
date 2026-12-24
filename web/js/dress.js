// What makes a shop look used: price cards, a working kitchen, steam, garlands, a till, the street at the door.
import * as THREE from 'three';
import {hyp,TAU} from './util.js';
import {fit,hindi} from './coach.js';
const OX=6000,OZ=6000,H=7.9;
const CO=['#d8402e','#1f7a53','#2f6fb5','#e8a020','#8a3a7a','#e8602c','#117a86','#f4e6c8'];
// ---- painted cards: every sign in one shop shares one picture
export function card(b,G,x,y,z,w,h,a,f,px=26){(b.cards||=[]).push({G,x,y,z,w,h,a,f,W:Math.max(8,Math.round(w*px)),H:Math.max(8,Math.round(h*px))})}
export function buildCards(b,group){if(!b.cards)return;const S=1024;let x=0,y=0,row=0;const l=[...b.cards].sort((a,c)=>c.H-a.H);for(const c of l){if(x+c.W+2>S){x=0;y+=row+2;row=0}c.u=x;c.v=y;x+=c.W+2;row=Math.max(row,c.H)}const T=Math.min(2048,2**Math.ceil(Math.log2(y+row+2)));const cv=document.createElement('canvas');cv.width=S;cv.height=T;const q=cv.getContext('2d');
 for(const c of l){q.save();q.translate(c.u,c.v);q.beginPath();q.rect(0,0,c.W,c.H);q.clip();q.textAlign='center';q.textBaseline='middle';c.f(q,c.W,c.H);q.restore()}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.18});b.cardMat=m;b.cardMesh={};
 const by={};for(const c of l)(by[c.G]||=[]).push(c);for(const k in by){const p=[],u=[],n=[],i=[];for(const c of by[k]){const cs=Math.cos(c.a)*c.w/2,sn=-Math.sin(c.a)*c.w/2,B=p.length/3,X=c.x+OX,Z=c.z+OZ;p.push(X-cs,c.y,Z-sn,X+cs,c.y,Z+sn,X+cs,c.y+c.h,Z+sn,X-cs,c.y+c.h,Z-sn);const u0=c.u/S,u1=(c.u+c.W)/S,v0=1-(c.v+c.H)/T,v1=1-c.v/T;u.push(u0,v0,u1,v0,u1,v1,u0,v1);for(let j=0;j<4;j++)n.push(Math.sin(c.a),0,Math.cos(c.a));i.push(B,B+1,B+2,B,B+2,B+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(i);const q=new THREE.Mesh(g,m);group.add(q);b.cardMesh[k]=q}}
const ink='#2a1a14';
export const tag=t=>(q,w,h)=>{q.fillStyle='#fbfaf2';q.fillRect(0,0,w,h);q.fillStyle='#b9b2a0';q.fillRect(0,h-1,w,1);q.fillStyle='#1b1a2a';fit(q,t,w/2,h/2+1,w-3,h)};
// a price card on a stick, facing the door
export const price=(b,x,y,z,t,w=.95)=>{b.box(x,y,z-.05,.06,.5,.06,'#c9c2b0');card(b,'O',x,y+.38,z,w,.56,0,tag(t),30)};
const wallAt=(b,q,p,o)=>{const[x,z]=b.at(q,p,o);return[x,z,q==='L'?Math.PI/2:q==='R'?-Math.PI/2:q==='F'?Math.PI:0]};
export function sign(b,q,p,y,w,h,f,o=.2){const[x,z,a]=wallAt(b,q,p,o);const[X,Z,A]=b.at(q,p,o-.07);b.box(X,y-.1,Z,w+.2,h+.2,.12,'#3a2820','plain',{},A,q);card(b,q,x,y,z,w,h,a,f)}
export function menu(b,q,p,y,w,h,title,list){sign(b,q,p,y,w,h,(c,W,H2)=>{c.fillStyle='#1d3029';c.fillRect(0,0,W,H2);c.strokeStyle='#e0b23a';c.strokeRect(3.5,3.5,W-7,H2-7);c.fillStyle='#f4bd3a';hindi(c,title,W/2,H2*.13,W*.8,H2*.16);const r=(H2*.74)/list.length;list.forEach(([n,p],i)=>{const Y=H2*.27+r*i;c.fillStyle='#f4ead8';c.textAlign='left';fit(c,n,9,Y,W*.68,Math.min(17,r*1.05));c.textAlign='right';c.fillStyle='#ffd45a';fit(c,'₹'+p,W-9,Y,W*.24,Math.min(17,r*1.05))});c.textAlign='center'})}
// ---- fire and steam
const fireMat=[new THREE.MeshBasicMaterial({color:0xff8a1e}),new THREE.MeshBasicMaterial({color:0xffd45a})],puffMat=new THREE.MeshBasicMaterial({color:0xfff6e6,transparent:true,opacity:.26,depthWrite:false}),cube=new THREE.BoxGeometry(1,1,1);cube.userData.keep=1;
export const steam=(b,x,y,z,n=4,s=1)=>(b.fx||=[]).push({k:1,x,y,z,n,s});export const fire=(b,x,y,z,s=1)=>(b.fx||=[]).push({k:0,x,y,z,n:5,s});
function buildFx(b,group){if(!b.fx)return;for(const f of b.fx){f.m=[];for(let i=0;i<f.n;i++){const m=new THREE.Mesh(cube,f.k?puffMat:fireMat[i&1]);m.position.set(OX+f.x,f.y,OZ+f.z);m.renderOrder=f.k?4:0;group.add(m);f.m.push(m)}}}
export function moveFx(b,dt){if(!b.fx)return;b.ft=(b.ft||0)+dt;for(const f of b.fx)f.m.forEach((m,i)=>{if(f.k){const u=(b.ft*.32+i/f.n)%1,s=(.18+u*.55)*f.s*Math.min(1,(1-u)*4);m.scale.setScalar(Math.max(.01,s));m.position.set(OX+f.x+Math.sin(i*2.4+u*4)*.28*f.s,f.y+u*2.3*f.s,OZ+f.z+Math.cos(i*1.7)*.16)}else{const h=(.25+.2*Math.abs(Math.sin(b.ft*9+i*2.1)))*f.s;m.scale.set(.2*f.s,h,.2*f.s);m.position.set(OX+f.x+Math.cos(i*TAU/5)*.34*f.s,f.y+h/2,OZ+f.z+Math.sin(i*TAU/5)*.34*f.s)}})}
// ---- things
const G=(b,x,y,z,prof,t,n=12)=>b.pot(x,y,z,prof,t,n);
// a big round-bellied cooking pot
export function deg(b,x,z,s=1,t='#b98a4a',lid=0,y=1.25){b.cyl(x,0,z,1.02*s,y*.86,'#4a423c',10);for(const a of[.6,2.6,4.6])b.box(x+Math.cos(a)*.8*s,y*.4,z+Math.sin(a)*.8*s,.35,.4,.35,'#2b2523');fire(b,x,y*.42,z+.72*s,1.2);G(b,x,y*.86,z,[[.35*s,0],[1*s,.32*s],[1.12*s,.75*s],[.86*s,1.2*s],[.74*s,1.32*s],[.92*s,1.46*s]],t);if(lid)b.g.O.dome(x+OX,y*.86+1.44*s,z+OZ,.9*s,.4*s,'#c9ccd0','plain',12);else{b.cyl(x,y*.86+1.38*s,z,.76*s,.05,lid===0?'#d9a23a':'#8a4a22',12);steam(b,x,y*.86+1.5*s,z,5,1.3*s)}b.solid(x,z,2.1*s,2.1*s)}
export function kadhai(b,x,z,full='#e8902a',y=1.7){b.box(x,0,z,2.7,y,2.4,'#5b5550');b.box(x,y*.35,z+1.21,1.6,.6,.06,'#1c1614');fire(b,x,y*.38,z+1.1,1.1);G(b,x,y-.1,z,[[.4,0],[1.05,.3],[1.35,.72],[1.42,.74]],'#2b2826',14);b.cyl(x,y+.5,z,1.22,.05,'#5b3a18',14);for(let i=0;i<8;i++){const a=i*TAU/8,r=i&1?.86:.5;b.cyl(x+Math.cos(a)*r,y+.54,z+Math.sin(a)*r,.24,.1,full,8);b.cyl(x+Math.cos(a)*r,y+.6,z+Math.sin(a)*r,.1,.07,'#8a4a12',6)}steam(b,x,y+.8,z,5,1.2);b.solid(x,z,2.7,2.4)}
export function tandoor(b,x,z){b.box(x,0,z,2.6,1.9,2.4,'#b86a44','brick');G(b,x,1.9,z,[[1.05,0],[.92,.5],[.66,.7],[.58,.7]],'#c97a50',14);b.cyl(x,2.58,z,.55,.03,'#ff8a2e',12);fire(b,x,2.3,z,.8);b.solid(x,z,2.6,2.4);for(const u of[-.5,.5])b.box(x+u,2.4,z-.5,.06,2.3,.06,'#8b9094')}
export function tawa(b,x,y,z,t='#e0a850'){b.cyl(x,y,z,.95,.12,'#24201f',14);b.cyl(x,y+.12,z,.62,.08,t,12);for(let i=0;i<5;i++)b.box(x-.3+(i%3)*.28,y+.2,z-.2+(i>>1)*.2,.12,.02,.12,'#8a4a1a');steam(b,x,y+.3,z,3,.8)}
export function sack(b,x,z,t,s=1,p){G(b,x,0,z,[[.72*s,0],[.86*s,.5*s],[.8*s,1.1*s],[.9*s,1.32*s],[.94*s,1.2*s]],'#e6dcc6',11);G(b,x,1.16*s,z,[[.84*s,0],[.5*s,.42*s],[.02,.72*s]],t,11);b.solid(x,z,1.35*s,1.35*s);if(p)price(b,x+.1,1.45*s,z+.62*s,p,1)}
// steel tray with a heap in it
export function heap(b,x,y,z,t,p,w=1.35,d=1.1){b.box(x,y,z,w,.2,d,'#c3c8cb');b.box(x,y+.2,z,w-.16,.14,d-.16,t);b.box(x,y+.34,z,w-.5,.16,d-.45,t);b.box(x,y+.5,z,w-.86,.12,d-.74,t);if(p)price(b,x+w*.18,y+.42,z+d*.3,p,.86)}
export function garland(b,x0,x1,y,z,drop=.5,G='O'){const n=Math.round(Math.abs(x1-x0)/.42);for(let i=0;i<=n;i++){const u=i/n,s=Math.sin(u*Math.PI*Math.max(1,Math.round((x1-x0)/4)))**2*drop;b.g[G].box(x0+(x1-x0)*u+OX,y-s,z+OZ,.34,.34,.34,'plain',i%4===3?'#f7d23a':i%4===1?'#f0a01e':'#f0761e')}}
// a folded garment pile and a hanging saree
export function saree(b,G,x,y,z,a,c,c2,h=3.8,w=1.5){const C=Math.cos(a),S=Math.sin(a);for(let i=0;i<5;i++){const o=(i-2)*w/5;b.box(x+C*o,y-h,z+S*o,w/5+.02,h,.1+(i&1)*.12,i&1?c:shade(c,.82),'plain',{},a,G)}b.box(x,y-h,z,w,.42,.26,c2,'plain',{},a,G);b.box(x,y-h+.6,z,w,.12,.26,c2,'plain',{},a,G);b.box(x,y-.12,z,w+.2,.12,.3,'#c9a24a','plain',{},a,G)}
const shade=(h,k)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
function till(b,x,y,z){b.box(x,y,z,1.15,.5,.9,'#4a4a52');b.box(x,y+.5,z-.2,1,.55,.14,'#2b2b33');card(b,'O',x,y+.56,z-.1,.8,.36,0,(q,w,h)=>{q.fillStyle='#123a2a';q.fillRect(0,0,w,h);q.fillStyle='#6fe08a';fit(q,'₹ 0.00',w/2,h/2+1,w-3,h)},30);
 // scan to pay
 b.box(x+1.25,y,z,.7,.08,.5,'#8b9094');b.box(x+1.25,y+.08,z-.05,.86,1.06,.08,'#ffffff');card(b,'O',x+1.25,y+.1,z+.01,.8,1,0,(q,w,h)=>{q.fillStyle='#ffffff';q.fillRect(0,0,w,h);q.fillStyle='#1f5fb5';q.fillRect(0,0,w,6);q.fillStyle='#111111';for(let i=0;i<7;i++)for(let j=0;j<7;j++)if((i*7+j*5+i*j)%3||i<2&&j<2)q.fillRect(4+i*2.4,9+j*2.4,2.4,2.4);q.fillStyle='#2f9a4e';q.fillRect(0,h-4,w,4)},28)}
function clock(b,q,p,y,hour){sign(b,q,p,y,1.3,1.3,(c,w,h)=>{c.fillStyle='#fbf6e6';c.fillRect(0,0,w,h);c.strokeStyle='#2a1a14';c.lineWidth=2;for(let i=0;i<12;i++){const a=i*TAU/12;c.beginPath();c.moveTo(w/2+Math.sin(a)*w*.4,h/2-Math.cos(a)*h*.4);c.lineTo(w/2+Math.sin(a)*w*.46,h/2-Math.cos(a)*h*.46);c.stroke()}for(const[a,l,k]of[[hour/12*TAU,.25,3],[(hour%1)*TAU,.38,2]]){c.lineWidth=k;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+Math.sin(a)*w*l,h/2-Math.cos(a)*h*l);c.stroke()}})}
const calendar=(q,w,h)=>{q.fillStyle='#fdfaf0';q.fillRect(0,0,w,h);q.fillStyle='#e8a86a';q.fillRect(0,0,w,h*.46);q.fillStyle='#c25a3a';q.beginPath();q.moveTo(w*.2,h*.46);q.lineTo(w*.2,h*.26);q.lineTo(w*.5,h*.1);q.lineTo(w*.8,h*.26);q.lineTo(w*.8,h*.46);q.fill();q.fillStyle='#c8302a';fit(q,'दिसंबर',w/2,h*.54,w*.8,h*.12,'Hind,sans-serif','600');q.fillStyle='#333333';for(let r=0;r<5;r++)for(let c=0;c<7;c++){if(c===0)q.fillStyle='#c8302a';else q.fillStyle='#55524c';q.fillRect(w*.1+c*w*.115,h*.64+r*h*.07,w*.06,h*.035)}};
const NOTE={food:'बैठकर खाइए',cafe:'उधार प्रेम की कैंची है',general:'आज नक़द, कल उधार',masala:'शुद्ध मसाले',sweet:'शुद्ध देसी घी',cloth:'एक दाम',shoe:'बदलाव 7 दिन में',jewel:'हॉलमार्क सोना',med:'दवा पर्ची साथ लाएँ',book:'पढ़ना मना नहीं है',paan:'थूकना मना है'};
// the usual fittings
export function common(b,hour){const{w,d,type}=b;const y=6.05;
 // tube lights, air conditioner, wires, switches
 for(const p of[-w*.3,w*.3]){const[x,z]=b.at('B',p,.16);b.box(x,H-.42,z,3.2,.16,.18,'#fffdf0','plain',{seed:-1},0,'B');b.box(x,H-.26,z-.05,3.4,.12,.14,'#c9c9c4','plain',{},0,'B')}
 {const[x,z,a]=b.at('L',-d/2+2.6,.55);b.box(x,6.2,z,3,1,1,'#f4f4f0','plain',{},a,'L');b.box(x+.5,6.25,z,.06,.24,2.6,'#8b9094','plain',{},0,'L');b.box(x+.52,6.9,z+1.1,.04,.12,.2,'#4fd06a','plain',{},0,'L')}
 {const[x,z,a]=b.at('L',d/2-1.2,.1);b.box(x,2.9,z,.9,.6,.12,'#f0ead8','plain',{},a,'L');for(const k of[-.2,.05,.3])b.box(x+.07,3.05,z+k,.05,.24,.14,'#8b8478','plain',{},0,'L');b.box(x,3.5,z,.08,H-3.6,.08,'#e2d8c0','plain',{},a,'L')}
 clock(b,'L',d/2-3.4,5.6,hour);sign(b,'L',d/2-1.6,4.3,1.3,1.9,calendar);
 if(NOTE[type])sign(b,'L',d/2-5.6,5.7,2.8,.95,(q,W,h)=>{q.fillStyle='#f7e7b0';q.fillRect(0,0,W,h);q.fillStyle='#a8322a';hindi(q,NOTE[type],W/2,h/2+1,W-8,h*.7)});
 // wall frieze and garland under the name
 for(const q of'BL'){const L=q==='B'?w:d,[x,z,a]=b.at(q,0,.03);b.box(x,H-.2,z,L,.2,.2,'#fff3d8','plain',{},a,q)}
 if(!['bank','med','tech','salon','travel'].includes(type))garland(b,(b.nameX||0)-4.8,(b.nameX||0)+4.8,H-2.2,-d/2+.62,.35,'B');
 // the doorstep: paving, a rolled shutter, lemon and chillies, shoes and a board on the footpath
 b.box(0,-.16,d/2+2,w+1,.14,3.5,'#c9bfae','slab');b.box(0,-.05,d/2+.35,4,.1,.5,'#8d8478');for(let i=0;i<3;i++)b.box(-w/2+1.4+i*.62,-.02,d/2+1+(i&1)*.4,.26,.16,.62,CO[(i+b.seed)%7]);
 if(type!=='bank'){const X=w/2-3,Z=d/2+1.8;b.box(X,-.02,Z,1.7,2.2,.1,'#5b3a28');card(b,'O',X,.2,Z+.07,1.5,1.85,0,(q,W,h)=>{q.fillStyle='#22342c';q.fillRect(0,0,W,h);q.fillStyle='#ffd45a';hindi(q,'आज का ख़ास',W/2,h*.17,W-6,h*.2);q.fillStyle='#f4ead8';const g=b.offer;if(g){fit(q,g[0],W/2,h*.48,W-6,h*.2);q.fillStyle='#ff9a6a';fit(q,'₹'+g[1],W/2,h*.76,W-6,h*.3)}else hindi(q,'स्वागत है',W/2,h*.6,W-6,h*.25)})}
 {b.box(-w/2+3.4,-.02,d/2+1.9,1.2,.9,1.2,'#b5562c');b.g.O.cone(-w/2+3.4+OX,.8,d/2+1.9+OZ,.8,1.7,'#3f8a46','plain',7)}
}
export function finishDress(b){buildCards(b,b.group);buildFx(b,b.group);const v=b.view.bind(b);b.view=(yaw,st)=>{v(yaw,st);if(b.cardMesh)for(const k in b.cardMesh)if(k!=='O'&&b.walls[k])b.cardMesh[k].visible=b.walls[k].visible};const u=b.update.bind(b);b.update=(dt,you)=>{u(dt,you);moveFx(b,dt)};const dd=b.dispose.bind(b);b.dispose=()=>{for(const f of b.fx||[])for(const m of f.m)m.removeFromParent();dd();b.cardMat?.map.dispose();b.cardMat?.dispose()}}
export {till};
