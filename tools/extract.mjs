// Minimal OSM PBF reader: cuts a bounding box out of a city extract.
// usage: node extract.mjs in.osm.pbf out.json
import fs from 'fs';import zlib from 'zlib';
const [,,IN,OUT]=process.argv;
const B={s:28.600,w:77.186,n:28.664,e:77.252};
const buf=fs.readFileSync(IN);
class R{constructor(b,p=0,e=b.length){this.b=b;this.p=p;this.e=e}
 v(){let r=0,m=1,c;do{c=this.b[this.p++];r+=(c&127)*m;m*=128}while(c&128);return r}
 z(){const n=this.v();return n%2?-(n+1)/2:n/2}
 sub(){const l=this.v(),r=new R(this.b,this.p,this.p+l);this.p+=l;return r}
 skip(t){if(t===0)this.v();else if(t===2){const l=this.v();this.p+=l}else if(t===5)this.p+=4;else this.p+=8}
 each(f){while(this.p<this.e){const k=this.v(),t=k&7,q=this.p;if(f(k>>>3,t)!==true){this.p=q;this.skip(t)}}}}
const list=(r,f='v')=>{const a=[];while(r.p<r.e)a.push(r[f]());return a};
function*blocks(){let p=0;while(p<buf.length){const n=buf.readUInt32BE(p);p+=4;const h=new R(buf,p,p+n);p+=n;let type,size;
 h.each((f,t)=>{if(f===1){const s=h.sub();type=buf.toString('latin1',s.p,s.e);return true}if(f===3){size=h.v();return true}});
 const b=new R(buf,p,p+size);p+=size;let d;b.each(f=>{if(f===3){const s=b.sub();d=zlib.inflateSync(buf.subarray(s.p,s.e));return true}if(f===1){const s=b.sub();d=buf.subarray(s.p,s.e);return true}});
 if(type==='OSMData')yield d}}
const nodes=new Map(),pois=[],ways=[],rels=[];const need=new Set();
function parse(d,want){const r=new R(d);let st=[];const gs=[];let gran=100,la0=0,lo0=0;
 r.each(f=>{if(f===1){const s=r.sub();s.each(g=>{if(g===1){const q=s.sub();st.push(d.toString('utf8',q.p,q.e));return true}});return true}
  if(f===2){gs.push(r.sub());return true}if(f===17){gran=r.v();return true}if(f===19){la0=r.v();return true}if(f===20){lo0=r.v();return true}});
 for(const g of gs)g.each(f=>{
  if(f===2&&want==='n'){const s=g.sub();let id,la,lo,kv=[];s.each(k=>{if(k===1){id=list(s.sub(),'z');return true}if(k===8){la=list(s.sub(),'z');return true}if(k===9){lo=list(s.sub(),'z');return true}if(k===10){kv=list(s.sub());return true}});
   let a=0,b=0,c=0,q=0;for(let i=0;i<id.length;i++){a+=id[i];b+=la[i];c+=lo[i];const L=(la0+gran*b)/1e9,O=(lo0+gran*c)/1e9;let t=null;
    while(q<kv.length&&kv[q]!==0){(t||={})[st[kv[q]]]=st[kv[q+1]];q+=2}q++;
    const ins=L>=B.s&&L<=B.n&&O>=B.w&&O<=B.e;if(ins||need.has(a))nodes.set(a,[O,L]);if(ins&&t)pois.push({id:a,c:[O,L],t})}return true}
  if(f===3&&want==='w'){const s=g.sub();let id,k=[],v=[],n=[];s.each(q=>{if(q===1){id=s.v();return true}if(q===2){k=list(s.sub());return true}if(q===3){v=list(s.sub());return true}if(q===8){let a=0;n=list(s.sub(),'z').map(x=>a+=x);return true}});
   const t={};k.forEach((x,i)=>t[st[x]]=st[v[i]]);if(needW.has(id)||n.some(x=>nodes.has(x)))ways.push({id,t,n});return true}
  if(f===4&&want==='r'){const s=g.sub();let id,k=[],v=[],ro=[],m=[],ty=[];s.each(q=>{if(q===1){id=s.v();return true}if(q===2){k=list(s.sub());return true}if(q===3){v=list(s.sub());return true}if(q===8){ro=list(s.sub());return true}if(q===9){let a=0;m=list(s.sub(),'z').map(x=>a+=x);return true}if(q===10){ty=list(s.sub());return true}});
   const t={};k.forEach((x,i)=>t[st[x]]=st[v[i]]);if(t.type==='multipolygon'||t.type==='building'||t.route==='subway')rels.push({id,t,m:m.map((x,i)=>[ty[i],x,st[ro[i]]])});return true}})}
const needW=new Set();const all=[...blocks()];
for(const d of all)parse(d,'n');for(const d of all)parse(d,'w');for(const d of all)parse(d,'r');
const have=new Set(ways.map(w=>w.id));
const keep=rels.filter(r=>r.m.some(m=>m[0]===1&&have.has(m[1])));
for(const r of keep)for(const m of r.m)if(m[0]===1&&!have.has(m[1]))needW.add(m[1]);
ways.length=0;for(const d of all)parse(d,'w');
for(const w of ways)for(const n of w.n)if(!nodes.has(n))need.add(n);
pois.length=0;for(const d of all)parse(d,'n');
const W=ways.map(w=>({id:w.id,t:w.t,p:w.n.filter(n=>nodes.has(n)).map(n=>nodes.get(n)),n:w.n}));
fs.writeFileSync(OUT,JSON.stringify({pois,ways:W,rels:keep}));
const c=(o,k)=>{const m={};for(const x of o)if(x.t[k])m[x.t[k]]=(m[x.t[k]]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,30).map(e=>e.join(':')).join(' ')};
console.log('pois',pois.length,'ways',W.length,'rels',keep.length);
for(const k of['highway','building','railway','natural','leisure','landuse','barrier'])console.log(k,'|',c(W,k));
for(const k of['railway','amenity','shop','tourism','natural','highway'])console.log('node',k,'|',c(pois,k));
console.log('SUBWAY rels',keep.filter(r=>r.t.route==='subway').map(r=>r.t.name+' '+(r.t.colour||'')).join(' ; '));
console.log('STATIONS',pois.filter(p=>p.t.railway==='station'||p.t.station==='subway').map(p=>p.t.name+'@'+p.c.map(v=>v.toFixed(4))+' '+(p.t.line||p.t.network||'')).join(' ; '));
const nm=/India Gate|Rashtrapati Bhavan|Parliament|North Block|South Block|Jantar|Agrasen|Bangla Sahib|War Memorial|Supreme Court|Hanuman M|Sacred Heart|National Museum|Bharat Mandapam|Palika|Central Park|Jaipur Column|Canopy|Hyderabad House|Jeevan Bharati|Statesman|Cathedral|Vijay Chowk|New Delhi Railway|National Gallery|Rail|Pragati|Cottage|Regal|Mosque|Masjid|Purana|Sunder/i;
for(const o of [...W,...keep,...pois])if(nm.test(o.t['name:en']||o.t.name||'')&&(o.t.building||o.t.tourism||o.t.historic||o.t.leisure||o.t.amenity||o.t['building:part']))console.log((o.p?'way':o.m?'rel':'node'),o.id,o.t['name:en']||o.t.name,'|',o.t.building||'',o.t.historic||'',o.t.tourism||'',o.t.height||'',o.t['building:levels']||'',(o.p?.[0]||o.c||[]).map(v=>v.toFixed(5)).join(','));
