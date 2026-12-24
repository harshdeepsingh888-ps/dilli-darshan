// Loads the city, indexes it by chunk and answers "what is here?" questions.
import {hash,hyp,inPoly,segDist,clamp} from './util.js';
import {fixRoad,dropArea,dropWall,POOLS,CROSS} from './indiagate.js';
export const CH=128;
export const key=(i,j)=>(i+500)*1000+(j+500);
export const W={names:[],roads:[],areas:[],buildings:[],chunks:new Map(),bounds:[]};
// paved grass park wood water pitch golf rail sand plaza cemetery pool campus
export const CP=[73,-975];
function unflat(a){const o=new Float32Array(a.length);let x=0,z=0;for(let i=0;i<a.length;i+=2){x+=a[i];z+=a[i+1];o[i]=x/10;o[i+1]=z/10}return o}
function box(p,m=0){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}return[a-m,b-m,c+m,d+m]}
export function chunk(i,j){const k=key(i,j);let c=W.chunks.get(k);if(!c){c={i,j,roads:[],areas:[],blds:[],hit:[],walls:[],rails:[],trees:[],pois:[],cross:[],lamps:[]};W.chunks.set(k,c)}return c}
function spread(b,f){for(let i=Math.floor(b[0]/CH);i<=Math.floor(b[2]/CH);i++)for(let j=Math.floor(b[1]/CH);j<=Math.floor(b[3]/CH);j++)f(chunk(i,j))}
const at=(x,z)=>chunk(Math.floor(x/CH),Math.floor(z/CH));
export async function loadWorld(progress,overrides={}){
  const res=await fetch('data/city.json');if(!res.ok)throw new Error('map '+res.status);
  const total=3400000,rd=res.body.getReader(),parts=[];let got=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;progress(Math.min(.98,got/total))}
  const D=JSON.parse(await new Blob(parts).text());
  W.names=D.names;W.bounds=D.bounds.map(v=>v/10);
  D.roads.forEach(([c,w,f,n,p],id)=>{const r={id,c,w:w/10,one:!!(f&1),bridge:!!(f&2),tunnel:!!(f&4),priv:!!(f&8),name:D.names[n],p:unflat(p)};r.kartavya=/Kartavya Path|Rajpath/.test(r.name);r.chowk=r.name==='Chandni Chowk'&&r.c<5;fixRoad(r);r.b=box(r.p,r.w/2+6);W.roads.push(r);if(!r.tunnel)spread(r.b,k=>k.roads.push(r))});
  D.areas.forEach(([k,a,p,h],i)=>{if(dropArea(i))return;const o={k,a,p:unflat(p),h:h.map(unflat)};o.b=box(o.p,1);W.areas.push(o);spread(o.b,c=>c.areas.push(o))});for(const p of POOLS){const o={k:4,a:0,p,h:[]};o.b=box(p,1);W.areas.push(o);spread(o.b,c=>c.areas.push(o))}
  for(const[id,s,h,n,p,hs]of D.buildings){const o={id,s,h:h/10,name:D.names[n],p:unflat(p),holes:hs.map(unflat)};Object.assign(o,overrides[id]||{});if(o.hide)continue;o.b=box(o.p,1);o.x=(o.b[0]+o.b[2])/2;o.z=(o.b[1]+o.b[3])/2;
    let A=0;const q=o.p;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)A+=q[j]*q[i+1]-q[i]*q[j+1];o.area=Math.abs(A/2);if(A<0){const r=new Float32Array(q.length);for(let i=0;i<q.length;i+=2){r[i]=q[q.length-2-i];r[i+1]=q[q.length-1-i]}o.p=r}
    W.buildings.push(o);at(o.x,o.z).blds.push(o);spread(o.b,c=>c.hit.push(o))}
  for(const c of W.chunks.values())for(const b of c.hit){if(b.dead||b.s===9)continue;for(const o of c.hit)if(o!==b&&!o.dead&&Math.abs(o.area-b.area)<2&&hyp(o.x-b.x,o.z-b.z)<1&&!overrides[b.id]){b.dead=1;break}else if(o!==b&&!o.dead&&o.s!==9&&o.area>b.area&&inPoly(b.x,b.z,o.p)&&!o.holes.some(h=>inPoly(b.x,b.z,h))&&(overrides[o.id]||b.area>o.area*.45||o.h>=b.h-1)){b.dead=1;break}for(const[x,z,r]of W.keepClear||[])if(hyp(b.x-x,b.z-z)<r&&!overrides[b.id])b.dead=1}
  for(const c of W.chunks.values()){c.blds=c.blds.filter(b=>!b.dead);c.hit=c.hit.filter(b=>!b.dead)}W.buildings=W.buildings.filter(b=>!b.dead);
  for(const q of W.roads)if(q.c===6&&!q.name&&[0,2].every(i=>{const n=i?q.p.length-2:0,d=hyp(q.p[n]-CP[0],q.p[n+1]-CP[1]);return d>90&&d<330}))q.faint=1;
  D.walls.forEach(([k,p],i)=>{if(dropWall(i))return;const o={k,p:unflat(p)};o.b=box(o.p,1);spread(o.b,c=>c.walls.push(o))});
  W.rails=D.rails.map(p=>{const o={p:unflat(p)};o.b=box(o.p,3);spread(o.b,c=>c.rails.push(o));return o});
  W.lines=D.lines.map(l=>({...l,seg:l.seg.map(([u,b,p])=>({under:!!u,bridge:!!b,p:unflat(p)}))}));
  W.stations=D.stations.map(([x,z,name,metro,hi])=>({x:x/10,z:z/10,name,metro:!!metro,hi}));
  W.entrances=D.entrances.map(([x,z,ref])=>({x:x/10,z:z/10,ref}));
  const pairs=(a,f)=>{for(let i=0;i<a.length;i+=2)f(a[i]/10,a[i+1]/10)};
  pairs(D.trees,(x,z)=>at(x,z).trees.push(x,z));pairs(D.crossings,(x,z)=>spread([x-9,z-9,x+9,z+9],c=>c.cross.push(x,z)));for(const[x,z]of CROSS)spread([x-9,z-9,x+9,z+9],c=>c.cross.push(x,z));pairs(D.lamps,(x,z)=>at(x,z).lamps.push(x,z));
  W.stops=D.stops.map(([x,z,n])=>({x:x/10,z:z/10,name:D.names[n]}));
  W.poiKinds=D.poiKinds;W.pois=D.pois.map(([k,x,z,n,s])=>{const o={k,kind:D.poiKinds[k],shop:s===undefined?'':D.shopKinds[s],x:x/10,z:z/10,name:D.names[n]};at(o.x,o.z).pois.push(o);return o});
  buildGraph();return W}
// Surface codes at one metre: 0 open 1 building 2 low wall 3 water 4 road 5 footpath
const spans=(p,holes,x0,z0,fn)=>{for(let j=0;j<CH;j++){const z=z0+j+.5,xs=[];for(const q of[p,...holes])for(let i=0,n=q.length,k=n-2;i<n;k=i,i+=2){const b=q[i+1],v=q[k+1];if((b>z)!==(v>z))xs.push((q[k]-q[i])*(z-b)/(v-b)+q[i])}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const a=Math.max(0,Math.ceil(xs[i]-x0-.5)),b=Math.min(CH-1,Math.floor(xs[i+1]-x0-.5));for(let k=a;k<=b;k++)fn(j*CH+k)}}};
function ribbon(g,p,half,x0,z0,code,only){for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3];const a=Math.max(0,Math.floor(Math.min(ax,bx)-half-x0)),b=Math.min(CH-1,Math.ceil(Math.max(ax,bx)+half-x0)),c=Math.max(0,Math.floor(Math.min(az,bz)-half-z0)),d=Math.min(CH-1,Math.ceil(Math.max(az,bz)+half-z0));for(let j=c;j<=d;j++)for(let k=a;k<=b;k++){const q=j*CH+k;if(only&&!only(g[q]))continue;if(segDist(x0+k+.5,z0+j+.5,ax,az,bx,bz)[0]<=half)g[q]=code}}}
export const extraHits=[]; // landmark footprints: {p,holes}
export const hit=(p,code)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}extraHits.push({p,b:[a,b,c,d],code})};
export function grid(c){if(c.g)return c.g;const g=new Uint8Array(CH*CH),x0=c.i*CH,z0=c.j*CH;
  for(const a of c.areas)if(a.k===4||a.k===11)spans(a.p,a.h,x0,z0,q=>g[q]=3);
  for(const w of c.walls)if(w.k<4)ribbon(g,w.p,w.k===1?1.6:.6,x0,z0,w.k===1?1:2);
  for(const r of c.roads)if(r.c>=7)ribbon(g,r.p,Math.max(1.4,r.w/2),x0,z0,5);
  for(const r of c.roads)if(r.c<=4)ribbon(g,r.p,r.w/2+(r.foot||2.6),x0,z0,5,v=>v!==4);
  for(const r of c.roads)if(r.c<7)ribbon(g,r.p,r.w/2,x0,z0,4);
  for(const b of c.hit)if(b.s!==9)spans(b.p,b.holes,x0,z0,q=>{if(g[q]!==4||b.solid)g[q]=1});
  for(const e of extraHits)if(e.b[0]<x0+CH&&e.b[2]>x0&&e.b[1]<z0+CH&&e.b[3]>z0)spans(e.p,e.holes||[],x0,z0,q=>{g[q]=e.code??1});
  return c.g=g}
export function cell(x,z){if(x<W.bounds[0]||z<W.bounds[1]||x>=W.bounds[2]||z>=W.bounds[3])return 1;const i=Math.floor(x/CH),j=Math.floor(z/CH),c=chunk(i,j),g=grid(c);return g[Math.floor(z-j*CH)*CH+Math.floor(x-i*CH)]}
// ---- road graph (drivable streets share nodes where their coordinates meet)
export const G={n:[],adj:[],e:[],grid:new Map()};
function buildGraph(){const use=new Map(),k=(x,z)=>Math.round(x*10)+','+Math.round(z*10);const dr=W.roads.filter(r=>r.c<7&&!r.priv);
  for(const r of dr)for(let i=0;i<r.p.length;i+=2){const q=k(r.p[i],r.p[i+1]);use.set(q,(use.get(q)||0)+(i===0||i===r.p.length-2?2:1))}
  const id=new Map(),node=(x,z)=>{const q=k(x,z);let n=id.get(q);if(n===undefined){n=G.n.length;id.set(q,n);G.n.push([x,z]);G.adj.push([])}return n};
  for(const r of dr){let s=0;for(let i=2;i<r.p.length;i+=2)if(use.get(k(r.p[i],r.p[i+1]))>1||i===r.p.length-2){const p=r.p.slice(s,i+2),a=node(p[0],p[1]),b=node(p[p.length-2],p[p.length-1]);let L=0;const cum=[0];for(let m=2;m<p.length;m+=2)cum.push(L+=hyp(p[m]-p[m-2],p[m+1]-p[m-1]));if(L>.5){const e={id:G.e.length,a,b,p,L,cum,r};G.e.push(e);G.adj[a].push(e.id);if(!r.one||true)G.adj[b].push(e.id);for(let q=0;q<=L;q+=20){const[x,z]=along(e,q);const g=Math.floor(x/40)*4096+Math.floor(z/40);let l=G.grid.get(g);if(!l)G.grid.set(g,l=[]);if(l[l.length-1]!==e)l.push(e)}}s=i}}
  // keep only the main connected network for traffic and routes
  const seen=new Int32Array(G.n.length).fill(-1);let best=0,bi=0;for(let i=0;i<seen.length;i++){if(seen[i]>=0)continue;let c=0;const st=[i];seen[i]=i;while(st.length){const a=st.pop();c++;for(const e of G.adj[a]){const o=G.e[e].a===a?G.e[e].b:G.e[e].a;if(seen[o]<0){seen[o]=i;st.push(o)}}}if(c>best){best=c;bi=i}}
  for(const e of G.e)e.main=seen[e.a]===bi}
export function along(e,s){s=clamp(s,0,e.L);let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const a=e.cum[i-1],t=(s-a)/(e.cum[i]-a||1),p=e.p,j=(i-1)*2,dx=p[j+2]-p[j],dz=p[j+3]-p[j+1],l=hyp(dx,dz)||1;return[p[j]+dx*t,p[j+1]+dz*t,dx/l,dz/l]}
export function nearEdge(x,z,maxC=6,R=2){let best=null,bd=1e9,bs=0;const gx=Math.floor(x/40),gz=Math.floor(z/40);for(let r=0;r<=R;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const l=G.grid.get((gx+i)*4096+gz+j);if(l)for(const e of l){if(!e.main||e.r.c>maxC)continue;for(let q=0;q+3<e.p.length;q+=2){const[d,t]=segDist(x,z,e.p[q],e.p[q+1],e.p[q+2],e.p[q+3]);if(d<bd){bd=d;best=e;bs=e.cum[q/2]+t*(e.cum[q/2+1]-e.cum[q/2])}}}}if(best&&bd<r*40)break}return best&&{e:best,d:bd,s:bs}}
export function route(x0,z0,x1,z1,car=true){const A=nearEdge(x0,z0,6,8),B=nearEdge(x1,z1,6,8);if(!A||!B)return null;const tx=x1,tz=z1,g=new Map(),from=new Map(),open=[];
  const push=(n,c,f)=>{if(c<(g.get(n)??1e9)){g.set(n,c);from.set(n,f);open.push([c+hyp(G.n[n][0]-tx,G.n[n][1]-tz)*.8,n,c]);let i=open.length-1;while(i>0){const p=i-1>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}}};
  const pop=()=>{const r=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=open.length)break;if(a+1<open.length&&open[a+1][0]<open[a][0])a++;if(open[a][0]>=open[i][0])break;[open[a],open[i]]=[open[i],open[a]];i=a}}return r};
  const wt=e=>e.L*[.8,.8,.85,.95,1.15,1.3,1.7][e.r.c];const back=car?6:1;
  const head=(e,s,rev)=>{const o=[];const pts=e.p;if(!rev){o.push(along(e,s).slice(0,2));for(let i=0;i<e.cum.length;i++)if(e.cum[i]>s)o.push([pts[i*2],pts[i*2+1]])}else{o.push(along(e,s).slice(0,2));for(let i=e.cum.length-1;i>=0;i--)if(e.cum[i]<s)o.push([pts[i*2],pts[i*2+1]])}return o};
  if(A.e===B.e&&(!A.e.r.one||B.s>=A.s||!car)){const f=B.s>=A.s,o=[along(A.e,A.s).slice(0,2)];if(f){for(let i=0;i<A.e.cum.length;i++)if(A.e.cum[i]>A.s&&A.e.cum[i]<B.s)o.push([A.e.p[i*2],A.e.p[i*2+1]])}else for(let i=A.e.cum.length-1;i>=0;i--)if(A.e.cum[i]<A.s&&A.e.cum[i]>B.s)o.push([A.e.p[i*2],A.e.p[i*2+1]]);o.push(along(B.e,B.s).slice(0,2));return o}
  push(A.e.b,(A.e.L-A.s),{start:head(A.e,A.s,false)});push(A.e.a,A.s*(A.e.r.one?back:1),{start:head(A.e,A.s,true)});
  let end=-1,ec=1e9,er=false;for(let it=0;open.length&&it<60000;it++){const[f,n,c]=pop();if(f>ec)break;if(c>g.get(n))continue;
    if(n===B.e.a&&c+B.s<ec){ec=c+B.s;end=n;er=false}if(n===B.e.b){const k=c+(B.e.L-B.s)*(B.e.r.one?back:1);if(k<ec){ec=k;end=n;er=true}}
    for(const i of G.adj[n]){const e=G.e[i],rev=e.b===n&&e.a!==n;push(rev?e.a:e.b,c+wt(e)*(rev&&e.r.one?back:1),{n,e,rev})}}
  if(end<0)return null;const segs=[];let n=end;for(;;){const f=from.get(n);if(f.start){segs.push(f.start);break}const p=[];if(!f.rev)for(let i=0;i<f.e.p.length;i+=2)p.push([f.e.p[i],f.e.p[i+1]]);else for(let i=f.e.p.length-2;i>=0;i-=2)p.push([f.e.p[i],f.e.p[i+1]]);segs.push(p);n=f.n}
  segs.reverse();const tail=[];if(!er){for(let i=0;i<B.e.cum.length;i++)if(B.e.cum[i]<B.s)tail.push([B.e.p[i*2],B.e.p[i*2+1]])}else for(let i=B.e.cum.length-1;i>=0;i--)if(B.e.cum[i]>B.s)tail.push([B.e.p[i*2],B.e.p[i*2+1]]);tail.push(along(B.e,B.s).slice(0,2));segs.push(tail);
  const o=[];for(const s of segs)for(const q of s){const l=o[o.length-1];if(!l||hyp(l[0]-q[0],l[1]-q[1])>.3)o.push(q)}return o}
export function freeSpot(x,z,ok=v=>v!==1&&v!==3&&v!==2){for(let r=0;r<90;r+=1.5)for(let a=0;a<Math.max(1,r*2);a++){const t=a/Math.max(1,r*2)*6.283,u=x+Math.cos(t)*r,v=z+Math.sin(t)*r;if(ok(cell(u,v)))return[u,v]}return[x,z]}
export function roadName(x,z){let bn='',bd=30;const c=chunk(Math.floor(x/CH),Math.floor(z/CH));for(const r of c.roads){if(!r.name||r.c>7)continue;for(let i=0;i+3<r.p.length;i+=2){const d=segDist(x,z,r.p[i],r.p[i+1],r.p[i+2],r.p[i+3])[0]-r.w/2+(r.c>3?4:0);if(d<bd){bd=d;bn=r.name}}}return bn}
