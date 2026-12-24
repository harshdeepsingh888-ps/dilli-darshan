// India Gate and its surroundings: the arch, the loop round it, the oval with the canopy, and the lamps along Kartavya Path.
import {hyp,TAU} from './util.js';
const AX=.0467,ca=Math.cos(AX),sa=Math.sin(AX),OX=1017,OZ=1212;
// local frame: a runs east along the avenue, b runs south across it
export const P=(a,b)=>[OX+a*ca-b*sa,OZ+a*sa+b*ca];
const back=(x,z)=>[(x-OX)*ca+(z-OZ)*sa,-(x-OX)*sa+(z-OZ)*ca];
const GA=9.5,GB=14.4,CA=168,CB=16.4;
export const GATE=P(GA,GB),CANOPY=P(CA,CB);
const poly=l=>new Float32Array(l.flatMap(([a,b])=>P(a,b)));
const rect=(a0,b0,a1,b1)=>poly([[a0,b0],[a1,b0],[a1,b1],[a0,b1]]);
const LA=44.5,LB=26; // the loop, measured to the middle of the road
const ring=(ra,rb,n=48)=>Array.from({length:n},(_,i)=>{const t=i/n*TAU;return[GA+Math.cos(t)*ra,GB+Math.sin(t)*rb]});
// ---- the map stores these streets as narrow paths; here they are the asphalt avenues they were built as
const ROADS={309:{w:13,kartavya:true},22:{w:13,kartavya:true},310:{w:10,one:true,plain:1,bare:1},17:{w:11,one:true,plain:1,bare:1},3831:{w:11,one:true,plain:1,bare:1},18:{w:10},19:{w:10},20:{w:10},21:{w:10,bare:1},1498:{w:10},1503:{w:10},1504:{w:10}};
const RED=new Set([2815,2816,2817,2818,3828,3829]),DROP=new Set([133,692,693,770,777,790,797]);
export function fixRoad(r){const o=ROADS[r.id];if(RED.has(r.id))r.red=1;if(r.kartavya)r.foot=6;if(!o)return;Object.assign(r,o,{c:3,ig:1,foot:r.id===310||o.kartavya?6:5});
  if(r.id===310){const p=r.p,n=p.length;let w=0;for(let i=0;i<n;i+=2)if(back(p[i],p[i+1])[0]<back(p[w],p[w+1])[0])w=i;const q=[p[0],p[1]];for(let i=1;i<40;i++){if(i===20){q.push(p[w],p[w+1]);continue}const t=i/40*TAU;q.push(...P(GA+Math.cos(t)*LA,GB+Math.sin(t)*LB))}q.push(p[0],p[1]);r.p=new Float32Array(q)}}
export const dropArea=i=>DROP.has(i),dropWall=i=>i===245;
export const POOLS=[rect(154.5,-11,181.5,7.4),rect(154.5,25.4,181.5,44)];
export const CROSS=[P(-46,13),P(66,15.2)];
// the paved court inside the loop, and the lawn inside the oval
export function inCourt(x,z){const[a,b]=back(x,z);return((a-GA)/LA)**2+((b-GB)/LB)**2<1||((a-CA)/57)**2+((b-CB)/54)**2<.93}
// nothing tall may stand between the visitor and the arch
export function openLawn(x,z){const[a,b]=back(x,z);if(a<-2560||a>262)return false;if(a<112)return Math.abs(b-(a<-170?7+(a+170)*.0055:14))<33||((a-GA)/64)**2+((b-GB)/46)**2<1;return((a-CA)/72)**2+((b-CB)/70)**2<1}
export const paint={b:[...P(-60,-40),...P(240,100)],paint(q){
  const path=l=>{q.beginPath();l.forEach(([a,b],i)=>q[i?'lineTo':'moveTo'](...P(a,b)));q.closePath()},fill=(l,c)=>{path(l);q.fillStyle=c;q.fill()},line=(l,c,w)=>{path(l);q.strokeStyle=c;q.lineWidth=w;q.lineCap='butt';q.setLineDash([]);q.stroke()},R=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
  // paved court inside the loop
  fill(ring(LA-4.9,LB-4.9),'#aaa198');line(ring(LA-4.9,LB-4.9),'#f1ead8',.6);
  fill(R(GA-12,GB-20,GA+12,GB+20),'#cbbba6');line(R(GA-12,GB-20,GA+12,GB+20),'#c46f55',.8);
  // pool, pale coping and the red walk that leads to the canopy
  line(R(153,-12.5,183,45.5),'#e9d9bd',1.8);fill(R(151.5,7.4,184.5,25.4),'#c46f55');line(R(151.5,7.4,184.5,25.4),'#e9d9bd',.6);
  fill(R(118,13.4,153,19.4),'#c46f55');fill(R(183,13.4,218,19.4),'#c46f55')}};
export const HITS=[];{const box=(a0,b0,a1,b1)=>HITS.push([rect(a0,b0,a1,b1),1]);for(const s of[-1,1])for(const e of[-1,1]){const b=[GB+s*4.95,GB+s*15.2].sort((p,q)=>p-q),a=[GA+e*2.2,GA+e*7.3].sort((p,q)=>p-q);box(a[0],b[0],a[1],b[1])}
  for(const s of[-3.6,3.6])for(const e of[-3.6,3.6])box(CA+s-1.2,CB+e-1.2,CA+s+1.2,CB+e+1.2);box(CA-1.8,CB-1.8,CA+1.8,CB+1.8)}
// ---- modelling helpers in a local frame centred on a0,b0
function kit(g,a0,b0){const V=([a,b,y])=>{const[x,z]=P(a0+a,b0+b);return[x,y,z]};
  const B=(a,b,y,w,h,d,t,l='ashlar',o={})=>{const[x,z]=P(a0+a,b0+b);g.box(x,y,z,w,h,d,l,t,AX,{bay:3,floor:2.6,...o})};
  // four corners in any turning order, facing n
  const Q=(p,n,t,l='ashlar',k=[0,0,1,1])=>{const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];const c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const same=-(c[0]*n[0]+c[1]*n[1]+c[2]*n[2])>0;const q=(same?p:[p[1],p[0],p[3],p[2]]).map(V);g.quad(...q,n[0]*ca-n[1]*sa,n[2],n[0]*sa+n[1]*ca,l,t,...k)};
  // wall with a round-headed opening. ax: 0 = faces along a, 1 = faces along b; at: the plane; s: which way it faces
  const arch=(ax,at,s,c,r,spring,top,tint,o={})=>{const n=o.n||14,pt=(u,y,d=0)=>ax?[c+u,at+s*d,y]:[at+s*d,c+u,y],N=ax?[0,s,0]:[s,0,0];
    for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),A=[Math.cos(t0),Math.sin(t0)],C=[Math.cos(t1),Math.sin(t1)];
      Q([pt(A[0]*r,spring+A[1]*r),pt(C[0]*r,spring+C[1]*r),pt(C[0]*r,top),pt(A[0]*r,top)],N,tint,'ashlar',[A[0]*r/12,(spring+Math.min(A[1],C[1])*r)/5.2,C[0]*r/12,top/5.2]);
      if(o.deep){const m=(t0+t1)/2,q=ax?[-Math.cos(m),0,-Math.sin(m)]:[0,-Math.cos(m),-Math.sin(m)];Q([pt(A[0]*r,spring+A[1]*r),pt(C[0]*r,spring+C[1]*r),pt(C[0]*r,spring+C[1]*r,-o.deep),pt(A[0]*r,spring+A[1]*r,-o.deep)],q,o.inner||tint,'plain')}
      if(o.band){const R=r+o.band;Q([pt(A[0]*r,spring+A[1]*r,.14),pt(C[0]*r,spring+C[1]*r,.14),pt(C[0]*R,spring+C[1]*R,.14),pt(A[0]*R,spring+A[1]*R,.14)],N,i%2?o.trim:o.trim2||o.trim,'plain')}}};
  return{B,Q,arch}}
const GL5={I:['111','010','010','010','111'],N:['10001','11001','10101','10011','10001'],D:['1110','1001','1001','1001','1110'],A:['0110','1001','1111','1001','1001']};
// Measured off a square-on photograph: 42 m high, 30 m wide, cornice at 26 m, arch 9.9 m wide and 21.8 m high.
export function indiaGate(g,pool){const{B,arch}=kit(g,GA,GB),c='#dfb99b',l='#eed2b6',d='#c29a7e',dd='#a67f62',W=29.8,H=4.95,D=7,pw=W/2-H,pc=H+pw/2;
  B(0,0,0,20,.3,36,'#d8c8b2','slab');B(0,0,.3,17.4,.35,32.6,'#e6d8c2','slab');
  for(const s of[-1,1]){for(const e of[-1,1]){B(e*4.6,s*pc,.6,4.8,11,pw,c);B(e*4.7,s*pc,.6,5.2,1.9,pw+.5,d);B(e*4.65,s*pc,2.5,5,.4,pw+.35,l,'plain')}
    B(0,s*pc,11.4,D*2,14.3,pw,c,'ashlar',{bottom:true});for(const e of[-1,1])arch(1,s*(e>0?W/2:H),s*e,0,2.2,9,11.5,c,{n:10,deep:e>0?pw:0,inner:d,band:.6,trim:l,trim2:'#e6c7a4'});
    // mouldings that run round each pier
    B(0,s*pc,11.6,D*2+.5,.5,pw+.5,l,'plain',{bottom:true});B(0,s*pc,16.4,D*2+.7,.35,pw+.7,d,'plain',{bottom:true});B(0,s*pc,16.75,D*2+1,.45,pw+1,l,'plain',{bottom:true});
    for(const e of[-1,1]){const F=e*D,R=(b,y,w,h,k,t)=>B(F,s*pc+b,y,k*2,h,w,t,'plain');R(0,13,5.8,2.8,.1,l);R(0,13.3,5.2,2.2,.16,d);R(0,13.55,4.7,1.7,.2,c);R(0,17.9,5.4,1.7,.1,l);R(0,18.15,4.9,1.2,.16,d);
      for(const[w,h]of[[1.3,3.1],[2.3,2.5],[2.9,1.7]])R(0,21.7-h/2,w,h,.12,d);for(const[w,h]of[[.9,2.3],[1.7,1.7],[2.2,1]])R(0,21.7-h/2,w,h,.2,l);R(0,21.4,.7,.6,.26,d)}
    // small windows on the end walls
    B(0,s*(W/2),13.2,3,2.6,.3,l,'plain');B(0,s*(W/2),13.5,2.3,2,.5,'#4a3a34','plain');B(0,s*(W/2),18.2,4.4,4.4,.24,l,'plain');B(0,s*(W/2),18.6,3.6,3.6,.4,d,'plain')}
  for(const e of[-1,1])arch(0,e*D,e,0,H,16.9,25.7,c,{n:20,deep:e>0?D*2:0,inner:'#d3ab88',band:.95,trim:l,trim2:'#e4c4a0'});
  for(const e of[-1,1]){B(e*(D+.1),0,21.6,.5,1.7,1.1,l,'plain');for(let i=0;i<30;i++)B(e*(D+.12),-14.2+i*.98,24.1,.24,.75,.5,i%2?l:d,'plain')}
  for(const s of[-1,1])for(let i=0;i<13;i++)B(-5.9+i*.98,s*(W/2+.12),24.1,.5,.75,.24,i%2?l:d,'plain');
  B(0,0,23.6,D*2+.4,.3,W+.4,l,'plain',{bottom:true});B(0,0,25.2,D*2+.6,.4,W+.6,d,'plain',{bottom:true});B(0,0,25.6,D*2+1.4,.5,W+1.4,l,'plain',{bottom:true});B(0,0,26.1,D*2+2.3,.75,W+2.3,l,'plain',{bottom:true});
  // the attic climbs in three steps
  B(0,0,26.8,D*2,3,W,c);B(0,0,29.6,D*2+.3,.35,W+.3,l,'plain',{bottom:true});B(0,0,29.9,12.8,2.5,28.2,c);B(0,0,32.1,13.1,.35,28.5,l,'plain',{bottom:true});B(0,0,32.4,10.6,5.6,23,c);B(0,0,37.9,11.1,.45,23.5,l,'plain',{bottom:true});
  for(const e of[-1,1]){const F=e*5.3;B(F,0,33.2,.16,3.4,11.4,l,'plain');B(F,0,33.45,.26,2.9,10.9,'#dbb692','plain');for(const s of[-1,1]){for(const[w,h]of[[1.2,2.7],[2,2.1],[2.6,1.3]])B(F,s*7.4,34.9-h/2,.24,h,w,d,'plain');for(const[w,h]of[[.8,1.7],[1.5,1]])B(F,s*7.4,34.9-h/2,.36,h,w,l,'plain')}
    const k=.4;let w=0;for(const L of'INDIA')w+=(GL5[L][0].length+1.4)*k;let o=-w/2+.35;for(const L of'INDIA'){const m=GL5[L];m.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='1')B(F,e*(o+(i+.5)*k)*-1,35.6-j*k,.44,k+.02,k+.02,'#5b3626','plain')}));o+=(m[0].length+1.4)*k}}
  const[x,z]=P(GA,GB);B(0,0,38.35,11.1,.55,13.6,'#d3ab8c','plain');g.cyl(x,38.9,z,5.45,.6,'plain',l,26);g.dome(x,39.5,z,5.2,2.55,'#dba884','plain',26);
  for(const s of[-1,1])for(const e of[-1,1]){const[u,v]=P(GA+s*13.5,GB+e*10);g.box(u,0,v,1.1,.7,1.1,'plain','#5b5450',AX);pool(u,v,13,[1,.62,.28])}
  for(const[i,col]of[[-1,[1,.45,.12]],[0,[.9,.9,.9]],[1,[.12,.75,.3]]])pool(...P(GA-10,GB+i*9),8,col)}
// The canopy of 1936 with the granite Netaji who has stood under it since 2022, saluting towards the arch.
export function canopy(g,pool){const{B,arch}=kit(g,CA,CB),[x,z]=P(CA,CB),c='#e6c4a0',l='#f3dcbc',r='#c4694c',d='#b98a68';
  g.cyl(x,0,z,9.2,.5,'slab',r,8,{rot:TAU/16+AX});g.cyl(x,.5,z,8,.5,'slab','#d58a6a',8,{rot:TAU/16+AX});B(0,0,1,11.2,.9,11.2,c);B(0,0,1.8,11.6,.25,11.6,l,'plain');
  for(const s of[-1,1])for(const e of[-1,1]){B(s*3.7,e*3.7,2,2.8,1.1,2.8,l,'plain');for(const[p,q]of[[-.6,-.6],[.6,-.6],[.6,.6],[-.6,.6]]){const[u,v]=P(CA+s*3.7+p,CB+e*3.7+q);g.cyl(u,3.1,v,.5,7.6,'plain','#efcfab',8,{cap:false})}B(s*3.7,e*3.7,10.6,2.7,.7,2.7,l,'plain',{bottom:true});B(s*3.7,e*3.7,11.3,2.3,2.5,2.3,c)}
  for(const s of[-1,1]){arch(0,s*4.85,s,0,2.55,10.9,13.8,c,{n:10,deep:1.6,inner:d,band:.4,trim:l});arch(1,s*4.85,s,0,2.55,10.9,13.8,c,{n:10,deep:1.6,inner:d,band:.4,trim:l})}
  B(0,0,13.6,10,.4,10,d,'plain',{bottom:true});B(0,0,14,12.6,.45,12.6,r,'plain',{bottom:true});B(0,0,14.45,11.4,.35,11.4,'#d58a6a','plain');B(0,0,14.8,8.8,1.7,8.8,c);B(0,0,16.4,9.3,.35,9.3,l,'plain',{bottom:true});
  g.cyl(x,16.75,z,4.1,1.1,'plain',c,20);g.cyl(x,17.85,z,4.35,.3,'plain',l,20);g.dome(x,18.15,z,3.95,3.6,'#dba27e','plain',20);g.cyl(x,21.6,z,.8,.4,'plain',l,8);
  const S='#2f2b35',S2='#46414f',S3='#1d1a22',M=(a,b,y,w,h,q,t=S)=>B(a,b,y,w,h,q,t,'plain');B(0,0,2,3.4,.9,3.4,'#4a4048','plain');
  for(const s of[-1,1]){M(-.15,s*.5,2.9,1.1,.35,.75,S3);M(0,s*.48,3.2,.8,2.6,.72,S)}M(0,0,5.6,1.05,.9,1.75,S);M(0,0,6.4,1.1,2.1,1.95,S2);M(-.02,0,6.35,1.2,.22,2,S3);M(-.06,0,7.3,1.1,1,.12,S3);M(0,0,8.4,1,.35,2.3,S2);M(0,0,8.7,.55,.3,.6,S);M(0,0,8.95,.95,1.15,.85,S2);M(-.05,0,9.75,1.2,.3,1.05,S3);M(.05,0,10,.95,.28,.9,S);
  M(0,1.25,5.6,.55,3,.5,S);M(0,-1.45,8.05,.55,.5,.95,S);M(-.1,-1.75,8.2,.5,1.15,.5,S2);M(-.25,-1.15,9.35,.45,.3,1.1,S2);
  for(const s of[-1,1])pool(...P(CA+s*8,CB),11,[1,.7,.4]);pool(x,z,8,[1,.72,.45])}
// ---- lampposts with glass lanterns, and the stone bollards at the edge of the red walks
export function avenue(g,c,pool,cell,CH){const x0=c.i*CH,z0=c.j*CH,inC=(x,z)=>x>=x0&&x<x0+CH&&z>=z0&&z<z0+CH,T='#26312f';
  for(const q of c.roads){if(!q.foot||q.bridge)continue;for(const[gap,off,lamp]of[[14,q.w/2+1.5,1],[2.8,q.w/2+q.foot-.3,0]]){if(!lamp)g.fine(1);let acc=0,s=gap*.6;for(let i=0;i+3<q.p.length;i+=2){const dx=q.p[i+2]-q.p[i],dz=q.p[i+3]-q.p[i+1],L=hyp(dx,dz)||1;for(;s<acc+L;s+=gap){const u=(s-acc)/L;for(const e of[-1,1]){const x=q.p[i]+dx*u-dz/L*off*e,z=q.p[i+1]+dz*u+dx/L*off*e;if(!inC(x,z)||cell(x,z)!==5&&cell(x,z)!==0||q.bare&&inCourt(x,z))continue;
      if(!lamp){if(q.id===310||q.id===17||q.id===3831||q.kartavya){let hitRoad=false;for(const[a,b]of[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])if(cell(x+a,z+b)===4)hitRoad=true;if(!hitRoad){g.box(x,0,z,.42,.75,.42,'plain','#e9d8bd',AX);g.box(x,.75,z,.5,.12,.5,'plain','#fbf1df',AX)}}continue}
      if(c.trunks0?.some(t=>hyp(t[0]-x,t[1]-z)<1))continue;g.cyl(x,0,z,.32,1,'plain',T,8);g.cyl(x,1,z,.13,4.7,'plain',T,6,{cap:false});g.cyl(x,1.05,z,.22,.2,'plain','#3d4a47',8);g.box(x,4.9,z,1.1,.1,.1,'plain',T,AX);g.cyl(x,5.6,z,.24,.18,'plain',T,6);g.lathe(x,z,[[.2,5.78],[.38,6.6]],'plain','#fff0cf',6,{seed:-1});g.cone(x,6.6,z,.48,.5,T,'plain',6);g.box(x,7.05,z,.08,.25,.08,'plain',T);pool(x,z,10.5,[1,.8,.5])}}acc+=L}if(!lamp)g.fine(0)}}}
