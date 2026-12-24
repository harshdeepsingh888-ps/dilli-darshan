// Riding the metro: trains come, open, close and go; you may walk on, sit, look out and get off anywhere.
import * as THREE from 'three';
import {R,U} from './render.js';
import {S,sfx} from './sound.js';
import {hash,clamp,hyp,TAU,angDiff,smooth} from './util.js';
import {ST,LINES,TERM,UPTOP,nextStop,gap,course,plan} from './metro.js';
import {Train,platform,tunnel,dropTrains,K,CL,NC,TL,DOORS,DW,PL,IN,TILE,mesh,planes,board,fit,hindi} from './coach.js';
import {Room,OX,OZ} from './rooms.js';
const VM=42,AC=7.5,RAIL=10.5,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const ROWS=[0,1,2,3,4,5,6,7,10,11,12,13,14,15,16,18,20,21,23],OLD=new Set([14]);
const TALK=['“Agla station kaunsa hai, bhaiya?”','“Metro na hoti toh Dilli ka kya hota.”','“Zara andar ho jaiye, bahut jagah hai.”','“Rajiv Chowk pe utarna ho toh abhi se gate pe khade ho jao.”','“AC full hai aaj. Shawl le aana chahiye tha.”','“Office late ho gaya. Bolunga metro ruk gayi thi.”','“Yeh meri seat hai na? Nahi? Achha.”','“Phone pe zor se baat mat karo, sab sun rahe hain.”','“Sarojini jaana hai. Kaunsi line?”','“Lal Qila ke liye Violet Line pakdo.”','“Ek token, do dost. Aise nahi chalta.”','“Subah wali bheed dekhi hai aapne?”'];
const shift=(l,dx,dz=0)=>{for(const p of l){p.x+=dx;p.z+=dz;if(p.path)for(const q of p.path){q[0]+=dx;q[1]+=dz}}};
// step somebody along their list of points; true when they get to the end
function go(p,dt,v=5.2){const q=p.path[0];if(!q)return true;if(p.wait>0){p.wait-=dt;p.moving=0;return false}const dx=q[0]-p.x,dz=q[1]-p.z,d=hyp(dx,dz),s=v*(p.sp||1)*dt;if(d<=s){p.x=q[0];p.z=q[1];p.path.shift();return!p.path.length}p.a=Math.atan2(dz,dx);p.x+=dx/d*s;p.z+=dz/d*s;p.ph+=dt*6;p.moving=1;return false}
const walker=(x,z,o={})=>({x,z,a:rnd(0,TAU),row:pick(ROWS),ph:rnd(0,9),y:0,still:1,moving:0,sp:rnd(.85,1.2),say:pick(TALK),...o});
export class Ride{constructor(ctx,name,line,d){Object.assign(this,{ctx,metro:true,line,group:new THREE.Group(),on:null,nx:null,sp:1,eye:0,shop:{name},type:'metro',spots:[],folk:[],t:0,rail:0,zoom:2,w:30,d:17});this.tun=tunnel();this.group.add(this.tun.g);this.tr={1:new Train(line,1),[-1]:new Train(line,-1)};for(const k of[1,-1]){const T=this.tr[k];this.group.add(T.g);T.g.visible=false;T.t=k===d?5:15;this.fill(T)}this.setP(platform(name,line));this.group.add(this.P.g);const e=this.P.up?this.P.exits.find(q=>q.x<0&&(q.z<0)===(d>0)):this.P.exits[0];this.start=[OX+e.x-Math.sign(e.x)*1.4,OZ+e.z+(this.P.up?0:0)];this.ctx.you.a=e.x>0?Math.PI:0}
 get up(){return this.P.up}
 // ---- people
 fill(T){T.folk=[];for(const s of T.seats)s.p=null;for(let i=0;i<T.seats.length;i++){const s=T.seats[i];if(Math.random()<.62)this.sit(T,s,walker(0,0,s.pr&&Math.random()<.4?{row:14}:{}))}for(let c=0;c<NC;c++)for(let i=0;i<7;i++){const x=(c-1.5)*CL+rnd(-15,15),z=rnd(-.9,.9);T.folk.push(walker(T.x+x,T.z+z,{T,stand:1,a:Math.random()<.5?Math.PI/2:-Math.PI/2}))}}
 sit(T,s,p){s.p=p;p.seat=s;p.T=T;p.x=T.x+s.x;p.z=T.z+s.z;p.a=s.a;p.y=-.72;p.moving=0;p.path=null;p.stand=0;if(!T.folk.includes(p))T.folk.push(p)}
 crowd(P,n){for(let i=0;i<n;i++)P.folk.push(this.waiting(P));if(P.up?0:1)for(let i=0;i<3;i++){const x=pick([-49,-7,7,49])+pick([-1.5,0,1.5]);if(!P.folk.some(p=>Math.abs(p.x-OX-P.ox-x)<1&&p.y))P.folk.push(walker(OX+P.ox+x,OZ+P.oz+.15,{a:Math.PI/2,y:-.72,bench:1}))}}
 waiting(P,from){const d=Math.random()<.5?1:-1,i=Math.random()*DOORS.length|0,e=P.edge(d),s=P.up?-d:d,x=OX+P.ox+DOORS[i]+(Math.random()<.5?-1.5:1.5)+rnd(-.2,.2),z=OZ+P.oz+e+s*(1.9+(Math.random()*3|0)*1.05);const p=walker(x,z,{want:d,door:i,a:-s*Math.PI/2});if(from){p.path=[[x,OZ+P.oz+e+s*4.4],[x,z]];p.x=OX+P.ox+from.x;p.z=OZ+P.oz+from.z}return p}
 setP(P){this.P=P;if(!P.folk.length)this.crowd(P,P.up?20:30);for(const k of[1,-1]){const T=this.tr[k];if(T===this.on)continue;T.z=OZ+P.oz+P.tz(k);T.side=P.up?-k:k}if(this.on)this.on.side=P.up?-this.on.d:this.on.d;P.g.position.set(OX+P.ox,0,OZ+P.oz);this.shop.name=P.name;this.mkSpots()}
 mkSpots(){const P=this.P;this.pspots=P.spots.map(s=>({...s,x:s.x+OX+P.ox,z:s.z+OZ+P.oz}))}
 // where feet may go
 docked(){for(const k of[1,-1]){const T=this.tr[k];if(T.st==='open'&&T.door>.6)return true}return false}
 inside(T,x,z,r=0){return Math.abs(x-T.x)<TL-.6+r&&Math.abs(z-T.z)<IN+r}
 free(x,z){const P=this.P,lx=x-OX-P.ox,lz=z-OZ-P.oz;for(const k of[1,-1]){const T=this.tr[k];if(T.st==='away'||!T.g.visible)continue;const tx=x-T.x,tz=z-T.z;if(Math.abs(tx)<TL-.6&&Math.abs(tz)<IN){const c=((tx+TL)%CL)-CL/2;if(Math.abs(c)>16.2)return Math.abs(tz)<.85;let nd=9;for(const d of DOORS)nd=Math.min(nd,Math.abs(tx-d));return Math.abs(tz)<(nd<1.35?2.15:1.2)||nd<DW/2-.2&&tz*T.side>0&&T.st==='open'&&T.door>.6}if(T.st==='open'&&T.door>.6&&tz*T.side>0&&Math.abs(tz)<4.6)for(const d of DOORS)if(Math.abs(tx-d)<DW/2-.2)return true}
  if(Math.abs(lx)>PL-1)return false;for(const[a,b]of P.zones)if(lz>a+.6&&lz<b-.5)return!P.rects.some(q=>lx>q[0]&&lx<q[2]&&lz>q[1]&&lz<q[3]);return false}
 // where the camera may float
 air(x,z){if(this.on){const t=x-this.on.x,c=((t+TL)%CL+CL)%CL-CL/2;return Math.abs(z-this.on.z)<(Math.abs(c)>16.1?.75:2)&&Math.abs(t)<TL-.8}for(const k of[1,-1]){const T=this.tr[k];if(T.st!=='away'&&this.inside(T,x,z,.3))return this.inside(T,x,z)&&this.inside(T,this.ctx.you.x,this.ctx.you.z)}const P=this.P,lz=z-OZ-P.oz;return Math.abs(x-OX-P.ox)<PL-1&&Math.abs(lz)<(P.up?13.6:14.6)}
 // ---- doors
 opened(T){T.st='open';T.t=0;T.v=0;T.dwell=this.on===T?11:12;const near=this.on===T||Math.abs(this.ctx.you.x-T.x)<200;if(near)sfx.door();const P=this.P,s=T.side,ez=OZ+P.oz+P.edge(T.d);let n=0;for(const p of[...T.folk]){if(p.path||Math.random()>.2||n>16)continue;n++;const i=DOORS.reduce((b,d,k)=>Math.abs(T.x+d-p.x)<Math.abs(T.x+DOORS[b]-p.x)?k:b,0),dx=T.x+DOORS[i]+rnd(-.4,.4);if(p.seat){p.seat.p=null;p.seat=null;p.y=0}p.stand=0;const e=P.exits.filter(q=>!P.up||(q.z>0)===(s>0)).sort((a,b)=>Math.abs(a.x+OX+P.ox-dx)-Math.abs(b.x+OX+P.ox-dx))[0];p.out=1;p.wait=rnd(.7,2.4);p.path=[[p.x,T.z+rnd(-.4,.4)],[dx,T.z+rnd(-.4,.4)],[dx,ez+s*rnd(2,4.5)],[OX+P.ox+e.x-Math.sign(e.x)*2,OZ+P.oz+e.z+rnd(-.6,.6)],[OX+P.ox+e.x+Math.sign(e.x)*1.4,OZ+P.oz+e.z]]}
  for(const p of P.folk)if(p.want===T.d&&!p.path&&Math.random()<.85){const dx=T.x+DOORS[p.door]+rnd(-.4,.4);const f=T.seats.filter(q=>!q.p&&!q.you&&Math.abs(q.x-DOORS[p.door])<13);const seat=Math.random()<.75?pick(f):null;p.wait=rnd(2.6,5.5);if(seat){seat.p=p;p.seat=seat}const tx=seat?T.x+seat.x:dx+rnd(-6,6);p.in=T;p.path=[[dx,ez+s*.6],[dx,T.z+rnd(-.3,.3)],[clamp(tx,T.x-TL+3,T.x+TL-3),T.z+rnd(-.5,.5)],...(seat?[[T.x+seat.x,T.z+seat.z]]:[])]}}
 cross(p,T){const i=this.P.folk.indexOf(p);if(i>=0)this.P.folk.splice(i,1);if(!T.folk.includes(p))T.folk.push(p);p.T=T}
 closing(T){T.st='close';sfx.door();for(const p of this.P.folk)if(p.in===T){if(this.inside(T,p.x,p.z,.1))continue;if(p.seat)p.seat.p=null;p.seat=p.in=null;p.path=null;const s=T.side;p.z=OZ+this.P.oz+this.P.edge(T.d)+s*2;p.a=-s*Math.PI/2}
  for(const p of[...T.folk])if(p.out&&!this.inside(T,p.x,p.z,.1)){T.folk.splice(T.folk.indexOf(p),1);p.T=null;this.P.folk.push(p)}else if(p.out){p.out=0;p.path=null;p.stand=1}
  // nobody gets caught in the doors
  const y=this.ctx.you;if(!this.inside(T,y.x,y.z)&&this.inside(T,y.x,y.z,2)){y.z=OZ+this.P.oz+this.P.edge(T.d)+T.side*1.6}else if(this.inside(T,y.x,y.z)&&Math.abs(y.z-T.z)>2.1)y.z=T.z+Math.sign(y.z-T.z)*2}
 next(T){return nextStop(this.line,this.P.name,T.d)}
 // ---- one step
 update(dt0,you){const dt=dt0*this.sp;this.t+=dt;let rail=0;for(const k of[1,-1]){const T=this.tr[k],P=this.P;const X0=OX+P.ox;
   if(T===this.on&&T.st==='ride'){this.riding(T,dt,you);rail=Math.max(rail,.25+T.v/VM*.75);T.place();continue}
   if(T.st==='pass'){T.x+=T.d*(VM+this.on.v)*dt;T.g.visible=true;rail=1;if(Math.abs(T.x-this.on.x)>330){T.st='away';T.t=6;T.g.visible=false}else T.place();continue}
   if(this.on&&this.on!==T&&this.on.st==='ride'&&T.st!=='away')shift(T.folk,0);
   switch(T.st){case'away':T.t-=dt;if(T.t<=0&&!(this.on&&this.on.st==='ride')){const pr=T.x;T.x=X0-T.d*250;T.z=OZ+P.oz+P.tz(T.d);T.side=P.up?-T.d:T.d;this.fill(T);T.st='in';T.v=VM;T.g.visible=true;T.said=0}break;
    case'in':{const rem=Math.abs(X0-T.x);T.v=Math.min(VM,Math.sqrt(2*AC*rem)+.5);const m=Math.min(rem,T.v*dt);T.x+=T.d*m;shift(T.folk,T.d*m);rail=Math.max(rail,(1-rem/300)*.7);if(!T.said&&rem<200){T.said=1;this.ctx.onArrive?.(T)}if(rem-m<.01){T.x=X0;this.opened(T)}break}
    case'open':T.t+=dt;T.door=Math.min(1,T.t/.9);if(T.t>T.dwell){this.closing(T);T.t=0}break;
    case'close':T.t+=dt;T.door=Math.max(0,1-T.t/.9);if(T.t>1.5){T.door=0;T.t=0;const me=this.inside(T,you.x,you.z);if(me&&!this.next(T)){this.kick(T,you)}if(me&&this.next(T))this.depart(T);else{T.st='out';T.v=0}}break;
    case'out':T.v=Math.min(VM,T.v+AC*dt);T.x+=T.d*T.v*dt;shift(T.folk,T.d*T.v*dt);rail=Math.max(rail,Math.min(.7,T.v/VM)*(1-Math.min(1,Math.abs(T.x-X0)/300)));if(Math.abs(T.x-X0)>260){T.st='away';T.t=rnd(9,17);T.g.visible=false}break}
   this.P.gate(T.d,T.st==='open'||T.st==='close'?T.door:0);T.place()}
  // everybody walks
  for(const T of[this.tr[1],this.tr[-1]])if(T.st!=='away')for(const p of[...T.folk]){if(!p.path){p.moving=0;continue}const end=go(p,dt);if(p.out&&T.st==='open'&&!this.inside(T,p.x,p.z,.1)){T.folk.splice(T.folk.indexOf(p),1);this.P.folk.push(p);p.T=null}else if(end&&!p.out){if(p.seat)this.sit(T,p.seat,p);else{p.path=null;p.stand=1;p.a=Math.random()<.5?Math.PI/2:-Math.PI/2}}}
  const P=this.P;for(const p of[...P.folk]){if(!p.path){p.moving=0;continue}const end=go(p,dt);if(p.in&&this.inside(p.in,p.x,p.z,.05)){const T=p.in;this.cross(p,T);p.in=null;if(end){if(p.seat)this.sit(T,p.seat,p);else p.path=null}}else if(end){if(p.out)P.folk.splice(P.folk.indexOf(p),1);else{p.path=null;const s=P.up?-p.want:p.want;p.a=-s*Math.PI/2}}}
  if(!this.on&&(this.nt=(this.nt||0)-dt)<0){this.nt=rnd(.8,2);const n=P.folk.filter(p=>p.want).length;if(n<(P.up?20:30)){const e=pick(P.exits),p=this.waiting(P,e);if(!P.up||(p.z>OZ+P.oz)===(e.z>0))P.folk.push(p)}}
  this.rail=rail;
  // are you on board?
  const was=this.on;let on=null;for(const k of[1,-1]){const T=this.tr[k];if(T.st!=='away'&&T.st!=='pass'&&this.inside(T,you.x,you.z))on=T}if(!(was&&was.st==='ride'))this.on=on;if(this.on!==was){if(this.on)this.ctx.onBoard?.(this.on);else this.ctx.onAlight?.(P)}
  // make room for you
  if(this.on)for(const p of this.on.folk)if(p.stand&&!p.path){const dx=p.x-you.x;if(Math.abs(p.z-you.z)<.9&&Math.abs(dx)<1.1)p.x+=(dx<0?-1:1)*dt0*2.4}
  // displays
  if((this.dt=(this.dt||0)-dt0)<0){this.dt=.12;this.led=(this.led||0)+4;for(const k of[1,-1]){const T=this.tr[k];if(T.st!=='away'&&T.g.visible)T.led.draw(T.words||'दिल्ली मेट्रो   Delhi Metro',this.led)}if((this.pt=(this.pt||0)-1)<0){this.pt=6;this.P.pids.draw([1,-1].map((k,i)=>{const T=this.tr[k],e=TERM[this.line.name][k>0?1:0];return[String(i+1),e?e[0]:'No service',!e?'':T.st==='in'?'ARR':T.st==='open'||T.st==='close'?'NOW':T.st==='away'?Math.max(1,Math.ceil(T.t/8))+' min':'3 min'].map(String)}));const T=this.on;if(T){const a=T.line.stops.indexOf(this.nx?this.nx.from:P.name),b=this.nx?T.line.stops.indexOf(this.nx.to):a;T.map.draw(a,b,this.nx?this.nx.trav/this.nx.D:0,T.d)}}}}
 kick(T,you){you.z=OZ+this.P.oz+this.P.edge(T.d)+T.side*1.8;you.y=0;this.sitting=null;this.on=null;this.ctx.toast('End of the map','This train goes on to '+(TERM[this.line.name][T.d>0?1:0]?.[0]||'the depot')+'. Your city stops here, so you stay on the platform.',5200)}
 depart(T){const to=this.next(T),from=this.P.name;const blue=this.line===LINES[0];let real=gap(from,to);if(blue){const c=course();real=Math.abs(c.at[to]-c.at[from])}const seen=blue&&(UPTOP.has(from)||UPTOP.has(to));const D=Math.round((seen?real:Math.min(real,760))*K/TILE)*TILE+PL*2-Math.floor(PL*2/TILE)*TILE;this.nx={from,to,D,trav:0,P:null,old:this.P,seen};T.st='ride';T.v=0;this.on=T;const O=this.tr[-T.d];if(O.st==='in'){O.st='away';O.t=9;O.g.visible=false}this.ctx.onDepart?.(T,to)}
 riding(T,dt,you){const n=this.nx,rem=n.D-n.trav;T.v=Math.min(VM*(n.seen?.86:1),T.v+AC*dt,Math.sqrt(2*AC*rem)+.6);const m=Math.min(rem,T.v*dt);n.trav+=m;const dx=-T.d*m,O=this.tr[-T.d];
  for(const P of[n.old,n.P])if(P){P.ox+=dx;shift(P.folk,dx);P.g.position.x=OX+P.ox}if(O.st!=='away'&&O.st!=='pass'){O.x+=dx;shift(O.folk,dx);O.g.position.x=O.x}
  if(n.old&&n.trav>330&&n.old!==this.P0){n.old.dispose();n.old=null;if(O.st!=='pass'){O.st='away';O.t=6;O.g.visible=false}}
  if(!n.P&&(n.trav>n.D-520||n.trav>345)&&(n.trav>200||n.trav>n.D*.4)){const P=n.P=platform(n.to,this.line);P.ox=T.x-OX+T.d*(n.D-n.trav);P.oz=T.z-OZ-P.tz(T.d);P.g.position.set(OX+P.ox,0,OZ+P.oz);this.crowd(P,P.up?18:28);this.group.add(P.g);this.ctx.onNear?.(T,n.to)}
  // another train on the other track
  if(!n.met&&n.seen&&n.trav>n.D*.42&&O.st==='away'&&!this.ground().under){n.met=1;O.st='pass';O.x=T.x+T.d*300;O.z=T.z+T.d*6.6;O.door=0;O.folk=[];O.side=0}
  if(rem-m<.01){n.trav=n.D;if(n.old){n.old.dispose();n.old=null}const P=n.P;P.ox=T.x-OX;this.nx=null;O.st='away';O.t=rnd(5,12);O.g.visible=false;this.setP(P);this.opened(T);this.ctx.onStop?.(T,P)}}
 // where the scene is in the real city, for the parts above ground
 ground(){if(this.line!==LINES[0])return{under:true};const c=course(),n=this.nx,P=this.P;let s,x,z;if(n&&this.on){s=c.at[n.from]+(c.at[n.to]-c.at[n.from])*n.trav/n.D;x=this.on.x;z=this.on.z+this.on.d*3.3}else{s=c.at[P.name];x=OX+P.ox;z=OZ+P.oz}const p=c.pose(s);p.lx=x;p.lz=z;if(!n)p.under=!P.up;return p}
 // ---- what is drawn
 view(yaw,all){const near=Math.cos(yaw)>=0?'p':'n';const n=this.nx,L=[this.P,n?.P,n?.old].filter((p,i,a)=>p&&a.indexOf(p)===i);for(const P of L){P.g.visible=Math.abs(P.ox-(this.on?this.on.x-OX:P.ox))<PL+(all?400:260);P.view(yaw,all)}
  for(const k of[1,-1]){const T=this.tr[k];if(!T.g.visible)continue;const mine=this.on===T,front=near==='p'?T.z>this.ctx.you.z+3:T.z<this.ctx.you.z-3;T.cut(all?null:mine||front?near:null)}
  // rings of tunnel wherever there is no station
  const g=this.ground(),l=[],cx=this.on?this.on.x:OX+this.P.ox,tz=[];const zs=this.on?[this.on.z]:[];const ps=n&&this.on?[n.old,n.P].filter(Boolean):[this.P];const c=n?.seen?course():null;
  const add=x=>{if(l.length<26&&!ps.some(P=>Math.abs(x-OX-P.ox)<PL+TILE/2-1)){if(c&&this.on){const s=c.at[n.from]+(c.at[n.to]-c.at[n.from])*(n.trav+(x-this.on.x)*this.on.d)/n.D;if(!c.spot(s)[2])return}l.push(x)}};
  if(this.on&&n){const d=this.on.d,x0=this.on.x-d*n.trav,a=Math.floor((n.trav-(all?120:110))/TILE);for(let i=0;i<28;i++){const u=PL+(a+i)*TILE+TILE/2-Math.floor(PL/TILE)*TILE;if(u-n.trav>(all?430:110))break;add(x0+d*u)}this.tun.set(l,this.on.z)}else if(!this.P.up){const out=[];for(const s of[-1,1])for(let i=0;i<5;i++)out.push(OX+this.P.ox+s*(PL+.3+TILE*(i+.5)));const T=this.on?this.on.d:this.ctx.you.z>OZ+this.P.oz?-1:1;this.tun.set(out,OZ+this.P.oz+this.P.tz(T))}else this.tun.set([],0);
  const m=this.tun.m;m.n.visible=all||near!=='n';m.p.visible=all||near!=='p';m.t.visible=!!all;return g}
 people(cam){const o=[],x=this.ctx.you.x,Y=this.ctx.you;const cx=cam?.x,cz=cam?.z,vx=Y.x-cx,vz=Y.z-cz,L=vx*vx+vz*vz;const clear=p=>{if(!cam)return true;const ax=p.x-cx,az=p.z-cz;if(ax*ax+az*az<5)return false;if(L<.5)return true;const t=(ax*vx+az*vz)/L;return t<0||t>1||Math.abs(ax*vz-az*vx)/Math.sqrt(L)>1.05};const n=this.nx;for(const l of[this.P.folk,n?.P?.folk,n?.old&&n.old!==this.P?n.old.folk:null,this.tr[1].g.visible?this.tr[1].folk:null,this.tr[-1].g.visible?this.tr[-1].folk:null])if(l)for(const p of l)if(Math.abs(p.x-x)<150&&clear(p))o.push(p);return this.folk=o}
 // things within reach
 near(){const y=this.ctx.you,T=this.on;let b=null,bd=2.4;if(T){if(this.sitting){const old=T.folk.find(p=>OLD.has(p.row)&&p.stand&&hyp(p.x-y.x,p.z-y.z)<4.5);return[['do','out0'],'Look out of the window',old]}
   if(Math.abs(y.x-(T.x+T.d*(TL-1.6)))<2.6)return[['do','cab'],'See what the driver sees'];
   if(!(T.st==='open'&&Math.abs(y.z-T.z)>1.9)){for(const s of T.seats)if(!s.p){const d=hyp(T.x+s.x-y.x,(T.z+s.z-y.z)*.8);if(d<bd){bd=d;b=[['do','sit',s],'Sit down']}}}}
  else for(const s of this.pspots){const d=hyp(s.x-y.x,s.z-y.z);if(d<s.r&&d<bd+.6){bd=d;b=[['do',s.f,s],s.t]}}
  if(!b||bd>1.7)for(const p of this.folk){const d=hyp(p.x-y.x,p.z-y.z);if(d<Math.min(bd,1.7)&&!p.moving){bd=d;b=[['talk',p],'Talk']}}return b}
 dispose(){for(const P of new Set([this.P,this.nx?.P,this.nx?.old]))P?.dispose();for(const k of[1,-1])this.tr[k].dispose();this.tun.dispose();this.group.removeFromParent();dropTrains()}}
// ---- the concourse: tickets, bag check, gates, and the way to each platform
export function makeHall(ctx,name,from){const s=ST[name],b=new Room({name,x:s.x});b.metro=b.hall=true;b.type='hall';b.w=60;b.d=34;b.ctx=ctx;const c=s.lines[0].color;b.shell('granite','#d2cdc2','#ece6d8','#8fa2a5');const bd=[],Z=[];const pl=(o,l)=>{bd.push(o);const m=planes(o.m,l);Z.push(m);return m};
 const txt=(w,h,bg,rows)=>board(w,h,(q)=>{q.fillStyle=bg;q.fillRect(0,0,w,h);for(const[t,x,y,m,f,col,al,hi]of rows){q.fillStyle=col||'#fff';q.textAlign=al||'center';(hi?hindi:fit)(q,t,x,y,m,f)}}).draw();
 // station name over the back wall, picture beside it
 b.spots=[];b.fl=[];
 // ways down to the trains
 const ways=[];for(const l of s.lines){if(UPTOP.has(name)&&l===LINES[0])for(const d of[1,-1]){ways.push([l,d])}else ways.push([l,0])}const n=ways.length,W0=-27,step=Math.min(12,40/n);b.ways=ways.map(([l,d],i)=>{const x=W0+step*(i+.5),z=-15.2;const up=UPTOP.has(name)&&l===LINES[0];
  b.box(x,0,-16.6,7.2,6.4,.5,'#2b2b30');b.box(x,.1,-16.3,6.2,5,.2,'#14141a');for(let k=0;k<6;k++){b.box(x,up?k*.42:Math.max(.02,.1-k*.02),-13.6-k*.45,5.6,up?.42:.05,.46,k&1?'#7b8286':'#8f979a');}for(const e of[-3.1,0,3.1])b.box(x+e,0,-14.7,.16,1.3+(up?1:0),3.6,'#a9c3c8');for(const e of[-3.5,3.5])b.box(x+e,0,-16,.7,6.4,1.6,'#d9d4c8','plain',{},0,'B');b.box(x,5,-15.4,7.7,1.9,.4,l.color,'plain',{},0,'B');b.solid(x,-15.8,8,2.6);
  const tm=TERM[l.name],T=d?[tm[d>0?1:0]]:[tm[1],tm[0]];const o=txt(320,76,'#17315f',[[l.hi,160,15,300,19,'#fff','center',1],[l.name+(up?' · Platform '+(d>0?1:2):' · Platforms 1, 2'),160,37,300,23],['Towards '+T.filter(Boolean).map(t=>t[0]).join(' / '),160,60,306,20,'#ffd45a']]);bd.push(o);b.wayM=b.wayM||[];b.wayM.push(planes(o.m,[[x,5.05,-15.17,7.4,1.8,0]]));b.cyl(x-2.5,0,-12.4,.08,2.3,'#6b7072',6);
  b.spot(x,-13,up?`Up to platform ${d>0?1:2}`:`Down to the ${l.name}`,'way',3.4);b.spots.at(-1).way=[l,d||0];return{x,z:-13.4,l,d}});
 // gates
 b.lanes=[];const GZ=-1;for(let i=0;i<6;i++){const x=-8.75+3.5*i;b.lanes.push({x,o:0,t:0})}for(let i=0;i<=6;i++){const x=-10.5+3.5*i;b.box(x,0,GZ,.9,2,3.8,'#c3cacc','metro');b.box(x,2,GZ,1,.16,3.9,'#22252a');b.box(x,2.16,GZ+1.4,.55,.1,.6,'#2f6fd0','plain',{seed:-1});b.box(x,2.16,GZ-1.4,.55,.1,.6,'#2f6fd0','plain',{seed:-1});for(const e of[-1,1]){b.box(x,1.2,GZ+e*1.93,.4,.4,.06,(i+e)%3?'#3fbf5a':'#e8402e','plain',{seed:-1})}b.solid(x,GZ,.3,3.6)}
 for(const s of[-1,1]){const x=s*(10.95+(29.8-10.95)/2),w=29.8-10.95;b.box(x,0,GZ,w,.3,.2,'#8b9094');b.box(x,.3,GZ,w,2,.08,'#a9ccd2');b.box(x,2.3,GZ,w,.12,.2,'#8b9094');for(let k=0;k<6;k++)b.box(s*(11.2+k*3.6),0,GZ,.16,2.4,.24,'#8b9094');b.solid(x,GZ,w,.4)}
 // over the gates: signs on a beam
 for(const x of[-10.6,10.6])b.box(x,2.1,GZ,.3,3.9,.3,'#8b9094','plain',{},0,'C');b.box(0,5.1,GZ,21.6,1.5,.4,'#17315f','plain',{},0,'C');{const o=txt(512,36,'#17315f',[['ट्रेनों की ओर',84,18,150,22,'#fff','center',1],['To trains',210,19,120,27],['✕',300,18,30,24,'#ff6a4a'],['No entry',390,19,150,27]]);bd.push(o);b.gateM=planes(o.m,[[0,5.15,GZ+.24,21,1.4,0]])}
 // bag check: a scanner with rollers and a door frame that beeps
 b.box(6.2,0,8.6,6,1.1,2.4,'#5b6266');b.box(6.2,1.1,8.6,2.6,1.9,2.6,'#d9dcdd','metro');b.box(6.2,1.3,8.6,2.7,1.2,2,'#1b1a17');b.box(6.2,3,8.6,1.2,.7,.9,'#2b2b30');b.box(6.2,3.1,9.07,.9,.45,.04,'#7fd08a','plain',{seed:-1});for(let i=0;i<9;i++)b.box(3.5+i*.66,1.1,8.6,.12,.06,2,'#b9c0c3');for(const[x,t]of[[4,'#c2336b'],[8.4,'#2f6fb5']]){b.box(x,1.16,8.6,.9,.7,1,t);b.box(x,1.86,8.6,.4,.16,.1,'#22252a')}b.solid(6.2,8.6,6,2.4);
 for(const e of[-1.35,1.35])b.box(e,0,8.6,.36,4.2,.9,'#c9ced0');b.box(0,4.2,8.6,3.06,.5,.9,'#4a5054');b.box(0,4.3,9.07,1,.26,.04,'#3fbf5a','plain',{seed:-1});for(const e of[-1.35,1.35])b.solid(e,8.6,.2,.8);b.person(-2.9,8.2,0,{row:13,fix:1,say:'“Bag scanner mein daaliye. Haath upar.”'});b.person(9.9,8.6,Math.PI,{row:16,fix:1,say:'“Bag mein kya hai? Tiffin? Theek hai.”'});for(const x of[-4.4,-8]){b.cyl(x,0,8.6,.12,1.9,'#e0b23a',6);b.cyl(x,1.9,8.6,.2,.12,'#e0b23a',6)}b.box(-6.2,1.6,8.6,3.6,.12,.08,'#a8322a');
 // token machines, painted like the real ones
 for(let i=0;i<4;i++){const z=4+i*3.1,x=-29;b.box(x,0,z,1.8,5,2.5,'#2b2b30');b.box(x+.06,0,z,1.8,1.5,2.3,'#2f55a8');b.box(x+.07,1.5,z,1.8,2.9,2.3,i&1?'#7fb0c4':'#e8893a');b.box(x+.09,1.55,z+.75,1.8,1.7,.7,'#e8d24a');b.box(x+.11,2.7,z-.3,1.8,1.3,1.3,'#e6f4f4','plain',{seed:-1});b.box(x+.13,2.8,z-.45,1.8,.16,.8,'#2f6fd0');b.box(x+.13,3.2,z-.35,1.8,.5,.9,'#8fc4d8');b.box(x+.12,4.45,z,1.8,.4,2,'#1b0f0c');b.box(x+.14,4.56,z,1.8,.18,1.5,'#ff4a2e','plain',{seed:-1});b.box(x+.12,1.9,z-.4,1.8,.35,.9,'#22252a');b.solid(x,z,1.9,2.4);b.spot(-26.9,z,'Buy a token','ticket',2)}
 {const o=txt(320,40,'#17315f',[['टोकन   Tokens and smart cards',160,20,300,26]]);bd.push(o);b.tvM=planes(o.m,[[-29.7,5.5,8.65,12,1.5,Math.PI/2]])}
 // customer care
 const y=b.counter(18.5,7.6,11,'#17315f',{h:2.1,face:'#dfe6ea'});for(let i=0;i<4;i++)b.box(13.4+i*3.4,y,7.6,.14,2.6,.14,'#b9c0c3');b.box(18.5,y+.5,7.6,10.4,1.9,.06,'#b9dbe2');b.box(18.5,4.8,7.6,11,.3,.5,'#8b9094');b.staff=-99;b.keeper(16.4,5.6,Math.PI/2,{say:'“Smart card recharge? Exact change ho toh accha.”'});b.keeper(20.6,5.6,Math.PI/2);{const o=txt(300,38,'#17315f',[['ग्राहक सेवा   Customer care',150,19,280,25]]);bd.push(o);b.ccM=planes(o.m,[[18.5,5,7.88,10.6,1.35,0]])}b.box(18.5,4.95,7.6,10.8,1.45,.4,'#17315f');b.spot(18.5,9.6,'Smart card','card',4.6);b.solid(18.5,5.4,11,3.4);b.box(24,0,5.6,.2,3,4,'#b9dbe2');b.box(13,0,5.6,.2,3,4,'#b9dbe2');
 // snacks inside the gates
 {const y=b.counter(20.5,-9.4,12,'#8a3f2e',{h:1.9,face:'#f4bd3a'});b.shelf('B',20.5,13,5,5.6);b.keeper(18,-11.6);b.keeper(23,-11.6);b.trays(17,y,-9.4,3,['#e8a040','#c8302a','#f4ead8']);b.box(22.2,y,-9.4,1.3,1.1,1,'#c9ccd0');b.box(24.6,y,-9.4,2,1,1.2,'#dfeef0');for(let i=0;i<4;i++)b.box(24+i*.4,y+.1,-9.4,.3,.5,.8,CO4[i]);b.box(20.5,5.3,-9.4,12.6,1.3,.5,'#c8302a','plain',{},0,'C');for(const e of[-6,6])b.box(20.5+e,0,-9.4,.3,5.3,.3,'#8b9094');const o=txt(320,34,'#c8302a',[['Chai · Samosa · Patties',160,17,300,26,'#fff6df']]);bd.push(o);b.snM=planes(o.m,[[20.5,5.35,-9.12,12.2,1.2,0]]);b.spot(20.5,-7.6,'Buy a snack','snack',4.4)}
 // route map, columns, benches, cash machine
 {const o=board(420,300,(q)=>ctx.map({getContext:()=>q,width:420,height:300}));o.draw();bd.push(o);b.rmM=planes(o.m,[[29.88,1.3,-6,7.4,5.2,-Math.PI/2]])}b.box(29.9,1.1,-6,.1,5.6,7.8,'#17315f','plain',{},0,'R');b.spot(27.4,-6,'Read the metro map','map',3.2);
 for(const[x,z]of[[-14.5,4.4],[14.5,1.6],[-14.5,-7.6],[12,-7.6]]){b.cyl(x,0,z,.85,2.5,'#c9c2b4',14);b.cyl(x,1,z,.9,.5,c,14);b.g.C.cyl(x+OX,2.5,z+OZ,.85,5.4,'plain','#c9c2b4',14,{cap:false});b.solid(x,z,1.3,1.3)}
 for(const x of[-5,3]){b.box(x,.55,-7.6,5,.14,1.3,'#9fb0b2');b.box(x,.7,-7.1,5,.75,.12,'#8fa2a5');b.box(x,0,-7.6,4,.55,.6,'#4a5054');b.solid(x,-7.6,5,1.2)}b.person(-6,-7.75,-Math.PI/2,{sit:1,say:pick(TALK)});b.person(3.6,-7.75,-Math.PI/2,{sit:1,say:pick(TALK)});
 b.box(29,0,13.6,1.8,4.6,2.2,'#1f7a53');b.box(28.06,2.2,13.6,.1,1.2,1.3,'#e6f4f4','plain',{seed:-1});b.solid(29,13.6,1.8,2.2);
 for(const p of[-20,-11,11,20])b.poster('F',p,2.2,p&1);{const o=board(520,104,()=>{});}
 // ceiling lights and hanging signs
 for(const z of[-11,-4,4,11])for(const x of[-20,0,20])b.g.C.box(x+OX,7.6,z+OZ,14,.16,.7,'plain','#fff8e2',0,{seed:-1,bottom:true});
 b.nameX=0;b.finish();b.name.visible=false;
 const nm=board(420,60,(q,w,h)=>{q.fillStyle='#ffffff';q.fillRect(0,0,w,h);q.fillStyle=c;q.fillRect(0,h-7,w,7);q.fillStyle='#d8281e';q.beginPath();q.arc(34,27,20,0,7);q.fill();q.fillStyle='#fff';q.fillRect(10,21,48,12);q.fillStyle='#20386e';hindi(q,s.hi||name,w*.33+16,28,w*.38,30);fit(q,name,w*.74,29,w*.44,34)}).draw();bd.push(nm);b.nmM=planes(nm.m,[[-.5,7.95-1.45,-16.94,9.6,1.35,0]]);
 
 b.extra=[];const put=(m,side)=>{m.position.set(OX,0,OZ);m.userData.side=side;b.group.add(m);b.extra.push(m)};for(const m of b.wayM)put(m,'B');put(b.gateM,'C');put(b.tvM,'L');put(b.ccM,'O');put(b.snM,'C');put(b.rmM,'R');put(b.nmM,'B');
 // flaps
 const {Geo}=ctx;b.flapM=[];for(const L of b.lanes)for(const e of[-1,1]){const g=new Geo();g.box(e*.65,.7,0,1.25,1.1,.12,'plain','#e8402e');g.box(e*.65,1.05,0,1.2,.3,.14,'plain','#f7d468');const m=mesh(g);m.position.set(OX+L.x,0,OZ+GZ);m.userData={L,e};b.group.add(m);b.flapM.push(m)}
 const v0=b.view.bind(b);b.view=(yaw,st)=>{v0(yaw,st);b.name.visible=false;const w=b.walls;for(const m of b.extra){const k=m.userData.side;m.visible=!!(st||k==='O'||(k==='C'?false:w[k]?.visible))}};
 const f0=b.free.bind(b);b.free=(x,z)=>{if(!f0(x,z))return false;const lz=z-OZ-GZ,lx=x-OX;if(Math.abs(lz)<.7){const L=b.lanes.find(l=>Math.abs(l.x-lx)<1.5);return!!L&&L.o>.6}return true};
 b.tap=x=>{const L=b.lanes.reduce((a,l)=>Math.abs(l.x+OX-x)<Math.abs(a.x+OX-x)?l:a);L.t=3.2;sfx.ok();return L};
 // travellers come and go
 b.pass=[];const spawn=(k=0)=>{const w=pick(b.ways),L=pick(b.lanes),inn=Math.random()<.5;const x=L.x+rnd(-.2,.2);const p=walker(0,0,{sp:rnd(.9,1.3)});const tv=Math.random()<.25?[[OX-26.6,OZ+pick([4,7.1,10.2,13.3])]]:[];const l=inn?[[rnd(-.8,.8),16.4],[rnd(-.4,.4),10.4],[rnd(-.4,.4),7],...tv.map(([a,b])=>[a-OX,b-OZ]),[x,3.4],[x,-4.4],[w.x+rnd(-1.6,1.6),-12],[w.x+rnd(-1.6,1.6),-14.2]]:[[w.x+rnd(-1.6,1.6),-14],[w.x+rnd(-1.6,1.6),-11],[x,-5],[x,2.6],[rnd(-12,-5),11.5],[rnd(-.8,.8),15.4],[rnd(-.5,.5),17]];p.path=l.map(([a,z])=>[a+OX,z+OZ]);p.L=L;[p.x,p.z]=p.path.shift();for(let i=0;i<k&&p.path.length>1;i++)[p.x,p.z]=p.path.shift();b.pass.push(p);b.folk.push(p)};for(let i=0;i<16;i++)spawn(Math.random()*5|0);
 const u0=b.update.bind(b);b.update=(dt,you)=>{const ps=b.pass;b.folk=b.folk.filter(p=>!ps.includes(p));u0(dt,you);b.folk.push(...ps);for(const p of[...ps]){const dz=p.z-OZ-GZ;if(Math.abs(dz)<2.6&&Math.abs(p.x-OX-p.L.x)<1)p.L.t=Math.max(p.L.t,.9);if(go(p,dt)){ps.splice(ps.indexOf(p),1);b.folk.splice(b.folk.indexOf(p),1)}}if((b.nt=(b.nt||0)-dt)<0){b.nt=rnd(.5,1.5);if(ps.length<24)spawn()}for(const L of b.lanes){L.t-=dt;L.o=clamp(L.o+(L.t>0?dt*5:-dt*4),0,1)}for(const m of b.flapM)m.position.x=OX+m.userData.L.x+m.userData.e*m.userData.L.o*1.2};
 b.near=()=>{const y=ctx.you;let r=null,d0=3;const lz=y.z-OZ-GZ,lx=y.x-OX;if(Math.abs(lz)<4.6&&Math.abs(lx)<11){const L=b.lanes.reduce((a,l)=>Math.abs(l.x-lx)<Math.abs(a.x-lx)?l:a);if(Math.abs(L.x-lx)<1.9&&L.t<=0)return[['do','tap'],lz>0?'Tap to go in':'Tap to go out']}for(const s of b.spots){const d=hyp(s.x-y.x,s.z-y.z);if(d<s.r&&d<d0+.8){d0=d;r=[['do',s.f,s],s.t]}}if(!r||d0>1.8)for(const p of b.folk){const d=hyp(p.x-y.x,p.z-y.z);if(p.say&&d<Math.min(d0,1.9)){d0=d;r=[['talk',p],'Talk']}}return r};
 const d0=b.dispose.bind(b);b.dispose=()=>{for(const m of b.extra)m.geometry.dispose();for(const m of b.flapM)m.geometry.dispose();for(const o of bd)o.free();d0()};
 if(from){const w=b.ways.find(q=>q.l===from.line&&(!q.d||q.d===from.d))||b.ways[0];b.start0=[OX+w.x,OZ-11.4]}b.inPaid=()=>ctx.you.z<OZ+GZ;return b}
const CO4=['#2f6fb5','#e8a020','#c8302a','#1f7a53'];
// put the city around the coach: same matrix for buildings, ground and lamps
export function cityAt(p){for(const g of[R.above,R.ground,R.glow]){if(!p){g.position.set(0,0,0);g.rotation.y=0;g.scale.set(1,1,1);continue}const c=Math.cos(p.a),s=Math.sin(p.a);g.scale.set(K,K,K);g.rotation.y=p.a;const X=(p.x*c+p.z*s)*K,Z=(-p.x*s+p.z*c)*K;g.position.set(p.lx-X,-RAIL*K,p.lz-Z)}R.turn=p?p.a:0}
// spoken announcements, if this device has a voice for them
let voice=null;export function speak(hi,en){if(!S.on||!speak.on||!('speechSynthesis'in window))return;try{const s=speechSynthesis;s.cancel();const v=s.getVoices(),say=(t,l)=>{const m=v.find(q=>q.lang.replace('_','-').startsWith(l));if(!m)return;const u=new SpeechSynthesisUtterance(t);u.voice=m;u.lang=m.lang;u.rate=.95;u.volume=.75;s.speak(u)};say(hi,'hi');say(en,'en-IN')}catch{}}
speak.on=true;speak.stop=()=>{try{speechSynthesis.cancel()}catch{}};
