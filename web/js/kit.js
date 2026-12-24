// Building blocks for monuments: walls with real arches, columns, kiosks, spires and balustrades in a turned local frame.
import {TAU} from './util.js';
const PI=Math.PI;
// how an opening is shaped: x runs -1..1 across it, the answer 0..1 is how high it rises
const ROUND=x=>Math.sqrt(Math.max(0,1-x*x)),POINT=x=>ROUND(x)*.7+(1-Math.abs(x))*.3;
export const SHAPES={round:ROUND,point:POINT,cusp:x=>Math.max(0,POINT(x)-.1*Math.abs(Math.sin(Math.acos(Math.max(-1,Math.min(1,x)))*4.5+PI/4))),flat:()=>1};
export function kit(g,x0,z0,r=0,y0=0){const c=Math.cos(r),s=Math.sin(r),P=(a,b)=>[x0+a*c-b*s,z0+a*s+b*c],V=([a,b,y])=>{const q=P(a,b);return[q[0],y0+y,q[1]]};
  const K={g,P,V,r,y0,
  // box standing on y, centred on a,b: width along a, height, depth along b
  B(a,b,y,w,h,d,t,l='plain',o={}){const[x,z]=P(a,b);g.box(x,y0+y,z,w,h,d,l,t,r+(o.r||0),o)},
  C(a,b,y,q,h,t,l='plain',n=12,o={}){const[x,z]=P(a,b);if(l==='plain'||q<1.2)return void g.cyl(x,y0+y,z,q,h,l,t,n,o);g.lathe(x,z,[[q,y0+y],[q,y0+y+h]],l,t,n,{rep:Math.max(1,Math.round(q*TAU/16))});g.cyl(x,y0+y+h-.02,z,q,.02,'plain',t,n,o)},
  D(a,b,y,q,h,t,l='dome',n=18,o={}){const[x,z]=P(a,b);g.dome(x,y0+y,z,q,h,t,l,n,o)},
  N(a,b,y,q,h,t,l='plain',n=8,rot=0){const[x,z]=P(a,b);g.cone(x,y0+y,z,q,h,t,l,n,rot)},
  L(a,b,pts,t,l='plain',n=14,o={}){const[x,z]=P(a,b);g.lathe(x,z,pts.map(([q,y])=>[q,y0+y]),l,t,n,o)},
  // upright prism with flat faces: n sides, one of them square to the front
  O(a,b,y,q,h,n,t,l='plain',o={}){const p=[];for(let i=0;i<n;i++){const e=(i+.5)/n*TAU;const k=P(a+Math.cos(e)*q,b+Math.sin(e)*q);p.push(...k)}g.prism(p,y0+y,y0+y+h,l,t,o.top||'plain',o.topTint||t,{bay:o.bay||4,floor:o.floor||3.5});if(o.bottom)g.ceil(p,null,y0+y,'plain',t)},
  // four corners in any order round the edge, turned to face n
  Q(p,n,t,l='plain',k=[0,0,1,1]){const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]],e=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=(-(e[0]*n[0]+e[1]*n[1]+e[2]*n[2])>0?p:[p[1],p[0],p[3],p[2]]).map(V);g.quad(...q,n[0]*c-n[1]*s,n[2],n[0]*s+n[1]*c,l,t,...k)},
  // a stretch of wall in the plane b, facing +b
  W(a0,a1,y1,y2,b,t,l='plain'){if(a1-a0<.01||y2-y1<.01)return;K.Q([[a0,b,y1],[a1,b,y1],[a1,b,y2],[a0,b,y2]],[0,1,0],t,l,[a0/16,y1/7,a1/16,y2/7])},
  // the same wall with an opening: w wide, straight up to y=sp, then rising by up
  A(a,b,y,W,H,w,sp,up,t,l='plain',o={}){const h=w/2,F=SHAPES[o.kind||'point'],n=o.n||(o.kind==='cusp'?18:10),top=y+H,S=y+sp,at=i=>{const e=PI*(1-i/n);return Math.cos(e)};
    const dp=o.deep||0,iv=o.inner||t,b0=b;if(o.back&&dp<1.2){b+=dp;K.Q([[a-W/2,b0,top],[a+W/2,b0,top],[a+W/2,b,top],[a-W/2,b,top]],[0,0,1],t);for(const e of[-1,1])K.Q([[a+e*W/2,b0,y],[a+e*W/2,b,y],[a+e*W/2,b,top],[a+e*W/2,b0,top]],[e,0,0],t)}K.W(a-W/2,a-h,y,top,b,t,l);K.W(a+h,a+W/2,y,top,b,t,l);
    for(let i=0;i<n;i++){const u0=at(i),u1=at(i+1),h0=S+F(u0)*up,h1=S+F(u1)*up,p=a+u0*h,q=a+u1*h;K.Q([[p,b,h0],[q,b,h1],[q,b,top],[p,b,top]],[0,1,0],t,l,[p/16,(h0+h1)/14,q/16,top/7]);
      if(dp){const L=Math.hypot(q-p,h1-h0)||1;K.Q([[p,b,h0],[q,b,h1],[q,b-dp,h1],[p,b-dp,h0]],[(h1-h0)/L,0,-(q-p)/L],iv)}
      if(o.band){const m=h+o.band,e=(up+o.band)/up;K.Q([[p,b+.1,h0],[q,b+.1,h1],[a+u1*m,b+.1,S+F(u1)*up*e],[a+u0*m,b+.1,S+F(u0)*up*e]],[0,1,0],o.trim||'#ffffff')}}
    if(o.band&&sp>.1)for(const e of[-1,1])K.Q([[a+e*h,b+.1,y],[a+e*(h+o.band),b+.1,y],[a+e*(h+o.band),b+.1,S],[a+e*h,b+.1,S]],[0,1,0],o.trim||'#ffffff');
    if(dp){for(const e of[-1,1])K.Q([[a+e*h,b,y],[a+e*h,b-dp,y],[a+e*h,b-dp,S],[a+e*h,b,S]],[-e,0,0],iv);if(o.back)K.Q([[a-h,b-dp,y],[a+h,b-dp,y],[a+h,b-dp,S+up],[a-h,b-dp,S+up]],[0,1,0],o.back,o.backL||'plain',[0,0,w/16,(sp+up)/7])}},
  // turned to face another way, standing at a,b: front is +b again
  face:(a,b,t=0,y=0)=>kit(g,...P(a,b),r+t,y0+y),
  // a sloping bar between two points
  S(p,q,w,t,x=0){if(x)[p,q]=[p.map((v,i)=>v+(p[i]-q[i])*x),q.map((v,i)=>v+(q[i]-p[i])*x)];const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1,d=[(q[0]-p[0])/L,(q[1]-p[1])/L,(q[2]-p[2])/L];let e=[d[1],-d[0],0];const m=Math.hypot(...e);e=m<.05?[1,0,0]:e.map(v=>v/m);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],h=w/2,at=(o,i,j)=>o.map((v,k)=>v+e[k]*i*h+f[k]*j*h);for(const[i,j,k,l,N]of[[1,-1,1,1,e],[-1,-1,-1,1,e.map(v=>-v)],[-1,1,1,1,f],[-1,-1,1,-1,f.map(v=>-v)]])K.Q([at(p,i,j),at(p,k,l),at(q,k,l),at(q,i,j)],N,t)},
  // classical column with a base and a cap
  col(a,b,y,q,h,t,cap=t,n=9){K.B(a,b,y,q*2.8,h*.05,q*2.8,cap);K.L(a,b,[[q*1.05,y+h*.05],[q,y+h*.4],[q*.86,y+h*.94]],t,'plain',n);K.B(a,b,y+h*.94,q*2.7,h*.06,q*2.7,cap)},
  // a run of columns
  cols(a0,a1,n,b,y,q,h,t,cap){for(let i=0;i<n;i++)K.col(a0+(a1-a0)*i/(n-1),b,y,q,h,t,cap)},
  rail(a,b,y,w,d,t,h=1){K.B(a,b,y,w,h,d,t,'rail',{bay:1,floor:h})},
  // battlements along a, each a slab with a small point
  merl(a0,a1,b,y,st,h,t,d=.5){const n=Math.max(1,Math.round((a1-a0)/st)),w=(a1-a0)/n;g.fine(1);for(let i=0;i<n;i++){const a=a0+(i+.5)*w;K.B(a,b,y,w*.74,h*.7,d,t);K.B(a,b,y+h*.7,w*.4,h*.3,d,t)}g.fine(0)},
  // open pillared kiosk with a wide eave and a dome
  kiosk(a,b,y,q,t,dome,o={}){const n=o.n||8,h=q*(o.h||1.7),m=o.n===4?PI/4:0;K.C(a,b,y,q*1.12,q*.16,t,'plain',n===4?4:12,{rot:r+m});for(let i=0;i<n;i++){const e=(i/n)*TAU+m;K.B(a+Math.cos(e)*q*.88,b+Math.sin(e)*q*.88,y+q*.16,q*.17,h,q*.17,o.post||t)}
    K.L(a,b,[[q*1.45,y+h+q*.08],[q*.95,y+h+q*.42]],o.eave||t,'plain',n===4?4:14,{rot:n===4?r+m:0});K.C(a,b,y+h+q*.02,q*1.44,q*.07,o.eave||t,'plain',n===4?4:14,{rot:n===4?r+m:0});if(o.under!==0){const p=[];for(let i=0;i<8;i++){const e=i/8*TAU;p.push(...P(a+Math.cos(e)*q,b+Math.sin(e)*q))}g.ceil(p,null,y0+y+h,'plain',t)}
    K.C(a,b,y+h+q*.4,q*.9,q*.22,o.drum||t,'plain',12);K.D(a,b,y+h+q*.6,q*.92,q*(o.dh||1.05),dome,o.layer||'dome',o.seg||14,{onion:o.onion??.12});K.N(a,b,y+h+q*(.55+(o.dh||1.05)),q*.12,q*.75,o.tip||'#f2bf3d','plain',6)},
  // curved temple tower on a square plan, with ribs down each side
  shikhar(a,b,y,q,h,t,t2,o={}){const n=o.n||12,cv=o.curve||2.4,f=u=>1-Math.pow(u,cv)*.74;for(let i=0;i<n;i++){const u=i/n,k=q*(f(u)+f((i+1)/n))/2,H=h/n+.03;K.B(a,b,y+h*u,k*1.7,H,k*1.7,t,o.layer||'rib',{bay:2,floor:3.5,top:'plain'});K.B(a,b,y+h*u,k*2,H,k*1.1,i%2?t:t2,o.layer||'rib',{bay:2,floor:3.5});K.B(a,b,y+h*u,k*1.1,H,k*2,i%2?t:t2,o.layer||'rib',{bay:2,floor:3.5});if(o.rib!==0){K.B(a,b,y+h*u,k*2.16,H*.8,k*.42,t2);K.B(a,b,y+h*u,k*.42,H*.8,k*2.16,t2)}}
    const e=q*.26;K.C(a,b,y+h,e*.8,e*.35,t,'plain',10);K.C(a,b,y+h+e*.35,e*1.35,e*.6,o.top||t2,'plain',12);K.L(a,b,[[e*.4,y+h+e*.95],[e*.75,y+h+e*1.5],[e*.3,y+h+e*2.1],[e*.12,y+h+e*2.5],[.03,y+h+e*3.6]],'#f2bf3d','plain',8)},
  mast(a,b,y,h,w,o={}){K.B(a,b,y,.22,h,.22,o.pole||'#e8e4da');if(o.saffron)K.B(a+w/2,b,y+h-w*.8,w,w*.62,.12,'#f08a2c');else{[['#f08a2c',2],['#fdf8ec',1],['#1d8a43',0]].forEach(([k,i])=>K.B(a+w/2,b,y+h-w*.7+i*w*.22,w,w*.22,.14,k));K.B(a+w/2,b,y+h-w*.44,w*.09,w*.14,.24,'#22409a')}},
  // painted name board, readable from +b
  sign(a,b,y,w,h,k,t){const v=k%2?0:.5;g.quad(V([a-w/2,b,y]),V([a+w/2,b,y]),V([a+w/2,b,y+h]),V([a-w/2,b,y+h]),-s,0,c,'board'+(k>>1),t,.0,v,1,v+.5,-2)},
  steps(a,b,w,n,rise,go,t,t2=t){for(let i=0;i<n;i++)K.B(a,b+go*(i+.5),0,w,rise*(n-i)/n,go,i%2?t2:t)}};
  return K}
// the wall between two corners as a kit: a runs along it from its middle, +b points away from the building
export function edge(g,x0,z0,x1,z1,ix,iz,y=0){const mx=(x0+x1)/2,mz=(z0+z1)/2;let r=Math.atan2(z1-z0,x1-x0);if((ix-mx)*-Math.sin(r)+(iz-mz)*Math.cos(r)>0)r+=PI;return kit(g,mx,mz,r,y)}
// points every st metres along a closed outline
export function along(p,st,f){const n=p.length;for(let i=0;i<n;i+=2){const j=(i+2)%n,dx=p[j]-p[i],dz=p[j+1]-p[i+1],L=Math.hypot(dx,dz);if(L<st*.6)continue;const m=Math.max(1,Math.round(L/st));for(let k=0;k<m;k++)f(p[i]+dx*k/m,p[i+1]+dz*k/m,Math.atan2(dz,dx),dz/L,-dx/L)}}
export const LION='#b98a3c';
