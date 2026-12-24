// Turns the OSM cut-out plus the height raster into web/data/city.json. Units: decimetres, x east, z south.
import fs from 'fs';
const [,,SRC,HD,OUT]=process.argv;const D=JSON.parse(fs.readFileSync(SRC));
const O={lon:77.2190,lat:28.6240},KX=Math.cos(O.lat*Math.PI/180)*111320,KZ=110820;
const P=([a,b])=>[Math.round((a-O.lon)*KX*10),Math.round((O.lat-b)*KZ*10)];
const LL=(x,z)=>[O.lon+x/10/KX,O.lat-z/10/KZ];
const hj=JSON.parse(fs.readFileSync(HD+'/h.json')),hb=fs.readFileSync(HD+'/h.bin');
const rad=Math.PI/180;function utm(lon,lat){const a=6378137,f=1/298.257223563,k=.9996,e2=f*(2-f),ep=e2/(1-e2),p=lat*rad,l=(lon-75)*rad;const N=a/Math.sqrt(1-e2*Math.sin(p)**2),T=Math.tan(p)**2,C=ep*Math.cos(p)**2,A=l*Math.cos(p);const M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*p)-(35*e2**3/3072)*Math.sin(6*p));return[k*N*(A+(1-T+C)*A**3/6)+500000,k*(M+N*Math.tan(p)*(A*A/2+(5-T+9*C)*A**4/24))]}
const UB=640,ub=new Map();const uK=(i,j)=>{const k=(i+500)*2000+j+1000;let v=ub.get(k);if(!v)ub.set(k,v=utm(...LL(i*UB,j*UB)));return v}; // projected corners every 64 m, straight lines between
const hAt=(x,z)=>{const I=Math.floor(x/UB),J=Math.floor(z/UB),A=uK(I,J),Bx=uK(I+1,J),Cz=uK(I,J+1),fx=x/UB-I,fz=z/UB-J,e=A[0]+(Bx[0]-A[0])*fx+(Cz[0]-A[0])*fz,n=A[1]+(Bx[1]-A[1])*fx+(Cz[1]-A[1])*fz;const i=Math.floor((e-hj.b[0])/hj.step),j=Math.floor((hj.b[3]-n)/hj.step);return i>=0&&j>=0&&i<hj.W&&j<hj.H?hb[j*hj.W+i]/2:-1};
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c};
const area=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/200};
const cen=p=>{let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}return[x/p.length,z/p.length]};
const names=[''],ni=new Map([['',0]]);const N=t=>{let s=(t['name:en']||t.name||'').trim();if(!s||/[^\x20-\u024f’]/.test(s)&&!t['name:en'])s=/[^\x00-\u024f’]/.test(s)?'':s;if(!ni.has(s)){ni.set(s,names.length);names.push(s)}return ni.get(s)};
const wid=new Map(D.ways.map(w=>[w.id,w]));
function clean(p){const q=[];for(const a of p){const l=q[q.length-1];if(!l||a[0]!==l[0]||a[1]!==l[1])q.push(a)}return q}
function rings(rel,role){const seg=[];for(const[t,id,r]of rel.m){if(t!==1||(role==='inner')!==(r==='inner'))continue;const w=wid.get(id);if(w&&w.p.length>1)seg.push(clean(w.p.map(P)))}
 const out=[];while(seg.length){let c=seg.pop();for(let go=true;go;){go=false;const e=c[c.length-1];if(e[0]===c[0][0]&&e[1]===c[0][1]&&c.length>3)break;for(let i=0;i<seg.length;i++){const s=seg[i],a=s[0],b=s[s.length-1];if(a[0]===e[0]&&a[1]===e[1]){c=c.concat(s.slice(1));seg.splice(i,1);go=true;break}if(b[0]===e[0]&&b[1]===e[1]){c=c.concat(s.slice(0,-1).reverse());seg.splice(i,1);go=true;break}}}if(c.length>3)out.push(c)}return out}
const open=p=>{const a=p[0],b=p[p.length-1];return a[0]===b[0]&&a[1]===b[1]?p.slice(0,-1):p};
function simp(p,tol){if(p.length<5)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];while(st.length){const[a,b]=st.pop();let m=0,k=-1;for(let i=a+1;i<b;i++){const dx=p[b][0]-p[a][0],dz=p[b][1]-p[a][1],L=Math.hypot(dx,dz)||1,t=L===1?Math.hypot(p[i][0]-p[a][0],p[i][1]-p[a][1]):Math.abs((p[i][0]-p[a][0])*dz-(p[i][1]-p[a][1])*dx)/L;if(t>m){m=t;k=i}}if(m>tol){keep[k]=1;st.push([a,k],[k,b])}}return p.filter((_,i)=>keep[i])}
const X0=-32000,X1=32000,Z0=-44300,Z1=26500;const inB=p=>p.some(q=>q[0]>X0&&q[0]<X1&&q[1]>Z0&&q[1]<Z1);
const flat=p=>{const o=[];let a=0,b=0;for(const q of p){o.push(q[0]-a,q[1]-b);a=q[0];b=q[1]}return o};
// ---- roads
const CL=['trunk','primary','secondary','tertiary','residential','living_street','service','pedestrian','footway','steps','path','cycleway'];
const W={trunk:105,primary:105,secondary:100,tertiary:85,residential:60,living_street:50,service:42,pedestrian:60,footway:24,steps:30,path:18,cycleway:25};
const jn=new Map();for(const w of D.ways)if(w.t.highway)for(const n of w.n)jn.set(n,(jn.get(n)||0)+1);
const roads=[],plaz=[];
for(const w of D.ways){let h=w.t.highway;if(!h||w.p.length<2)continue;if(/corridor|elevator|proposed|construction|platform|bus_stop|raceway/.test(h)||w.t.indoor==='yes')continue;
 h=h.replace('_link','');if(h==='unclassified'||h==='road'||h==='busway')h='residential';if(h==='track')h='path';let c=CL.indexOf(h);if(c<0)continue;
 const p=clean(w.p.map(P));if(!inB(p))continue;const layer=+w.t.layer||0,tun=w.t.tunnel&&w.t.tunnel!=='no'||layer<0;
 if(tun&&c>=7)continue;
 if((w.t.area==='yes'||w.t.place==='square')&&p.length>3){plaz.push(p);continue}
 const one=w.t.oneway==='yes'||w.t.junction==='roundabout'||w.t.junction==='circular'?1:w.t.oneway==='-1'?2:0;const ln=parseInt(w.t.lanes);
 let wd=W[h];if(ln&&c<6)wd=Math.max(c<4?64:45,ln*33);else if(c===2&&!one)wd=125;if(/_link/.test(w.t.highway))wd=Math.min(wd,60);const mw=parseFloat(w.t.width);if(mw>1&&mw<40)wd=mw*10;if(w.t.service==='driveway'||w.t.service==='parking_aisle')wd=34;
 const q=one===2?p.reverse():p;roads.push([c,Math.round(wd),(one?1:0)|(w.t.bridge&&w.t.bridge!=='no'?2:0)|(tun?4:0)|(/private|no/.test(w.t.access||'')?8:0),N(w.t),flat(q)])}
// ---- areas
const AT=['paved','grass','park','wood','water','pitch','golf','rail','sand','plaza','cemetery','pool','campus'];
const at=t=>{if(t.building)return-1;if(t.natural==='water'||t.water||t.waterway==='riverbank'||t.amenity==='fountain')return 4;if(t.leisure==='swimming_pool')return 11;if(t.natural==='wood'||t.landuse==='forest')return 3;if(t.leisure==='pitch'||t.leisure==='track')return 5;if(t.leisure==='golf_course')return 6;if(t.leisure==='park'||t.leisure==='garden'||t.leisure==='dog_park')return 2;if(t.landuse==='grass'||t.natural==='grassland'||t.landuse==='meadow'||t.landuse==='recreation_ground'||t.leisure==='common'||t.leisure==='playground')return 1;if(t.landuse==='railway')return 7;if(t.landuse==='cemetery')return 10;if(t.landuse==='construction'||t.landuse==='brownfield')return 8;if(t.amenity==='parking'&&!/underground|multi/.test(t.parking||''))return 0;if(t.highway==='pedestrian'||t.railway==='platform')return 9;if(t.landuse==='commercial'||t.landuse==='retail')return 0;if(/institutional|education|religious|hospital|military/.test(t.landuse||'')||/school|college|university|place_of_worship/.test(t.amenity||''))return 12;return-1};
const areas=[];const addA=(k,p,hole)=>{p=simp(open(p),3);if(p.length>2&&inB(p))areas.push([k,Math.round(Math.abs(area(p))),flat(p),(hole||[]).map(h=>flat(simp(open(h),3)))])};
for(const p of plaz)addA(9,p);
for(const w of D.ways){const k=at(w.t);if(k<0||w.p.length<4)continue;const p=clean(w.p.map(P)),e=p[p.length-1];if(p[0][0]!==e[0]||p[0][1]!==e[1])continue;if(w.t.highway&&k===9&&w.t.area!=='yes')continue;addA(k,p)}
for(const r of D.rels){if(r.t.building||r.t.type!=='multipolygon')continue;const k=at(r.t);if(k<0)continue;const inn=rings(r,'inner');for(const o of rings(r,'outer'))addA(k,o,inn.filter(h=>inside(h[0][0],h[0][1],o)))}
areas.sort((a,b)=>b[1]-a[1]);
// ---- buildings
const CP=P([77.21975,28.63280]);const blds=[],bid={};
const RESERVE=new Set([361709652,1024427218,359770137,5354966,5507630,5507631,6087635,12737019,5492821,111695183,80926769,500411689,1248079205,839844477]);
function addB(id,t,p,holes){p=simp(open(p),2);if(p.length<3||!inB(p))return;const A=Math.abs(area(p));if(A<9)return;const[x,z]=cen(p);
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
 const hs=[],st=Math.max(20,Math.sqrt((x1-x0)*(z1-z0))/14);for(let a=x0+st/2;a<x1;a+=st)for(let b=z0+st/2;b<z1;b+=st)if(inside(a,b,p))hs.push(hAt(a,b));hs.sort((a,b)=>a-b);
 const r=hs.length?hs[Math.floor(hs.length*.8)]:hAt(x,z);const lv=parseFloat(t['building:levels']),ht=parseFloat(t.height);let h=ht>2?ht:lv>0?lv*3.6+.6:r<0?(A<60?6.8:[6.8,10.2,10.2,13.6,13.6,17][id%6]):r>2?Math.max(3.8,r):A<40?3.4:6.8;h=Math.min(h,130);
 const dcp=Math.hypot(x-CP[0],z-CP[1])/10,la=LL(x,z)[1],lo=LL(x,z)[0],k=t.building,nm=(t['name:en']||t.name||'').toLowerCase();let s;
 // styles 0 plaster 1 cp 2 bungalow 3 sandstone 4 glass 5 concrete 6 oldcity 7 temple 8 mosque 9 roof 10 shed 11 brick 12 hotel 13 church
 if(k==='roof'||t.man_made==='canopy')s=9;else if(/temple|hindu/.test(k+(t.religion||''))||/mandir/.test(nm))s=7;else if(k==='mosque'||t.religion==='muslim'||/masjid|mosque/.test(nm))s=8;else if(/church|cathedral/.test(k)||t.religion==='christian'&&A>150)s=13;
 else if(dcp<345&&h<26)s=1;else if(/hotel/.test(k+(t.tourism||''))&&h>14)s=12;else if(h>34)s=(id%5<3)?4:5;else if(h>17&&!/apartments|residential/.test(k))s=id%3?5:4;
 else if(/office|government|public|train_station/.test(k)||t.government||t.office==='government'||(la<28.6205&&la>28.606&&lo>77.197&&lo<77.243&&A>1500))s=3;else if(/school|college|university|hospital/.test(k)||/school|college|university/.test(t.amenity||''))s=11;
 else if(/industrial|shed|garage|hut|warehouse|service/.test(k)||(A<45&&h<5))s=10;else if(la>28.6365||(lo>77.2365&&la>28.632))s=6;else if(h<10.5&&A>120&&la<28.6335)s=2;else s=0;
 if(s===6&&x>18600&&x<25200&&z>-42700&&z<-30400)s=3; // colonial barracks inside the Red Fort
 bid[id]=blds.length;blds.push([id,s,Math.round(h*10),N(t),flat(p),holes.map(q=>flat(simp(open(q),3)))])}
for(const w of D.ways){const t=w.t;if(!t.building||t.building==='no'||t['building:part']||w.p.length<4||+t.layer<0||t.location==='underground'||/construction|ruins/.test(t.building))continue;addB(w.id,t,clean(w.p.map(P)),[])}
for(const r of D.rels){if(r.id===5354966)r.t.building='government';if(!r.t.building||r.t.type!=='multipolygon'||+r.t.layer<0)continue;const inn=rings(r,'inner');rings(r,'outer').forEach((o,i)=>addB(i?r.id*10+i:r.id,r.t,o,inn.filter(h=>inside(h[0][0],h[0][1],o))))}
const rails=[];for(const w of D.ways)if(w.t.railway==='rail'&&!w.t.tunnel){const p=clean(w.p.map(P));if(p.length>1&&inB(p))rails.push(flat(simp(p,1)))}
// ---- infill: the height raster shows houses that nobody has drawn in OSM yet; stand simple plots on them
const GW=(X1-X0)/10,GH=(Z1-Z0)/10,occ=new Uint8Array(GW*GH);
const fillP=(rs,v)=>{let z0=1e9,z1=-1e9;for(const q of rs[0]){z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}for(let j=Math.max(0,Math.floor((z0-Z0)/10));j<=Math.min(GH-1,Math.floor((z1-Z0)/10));j++){const z=Z0+j*10+5,xs=[];for(const p of rs)for(let i=0,k=p.length-1;i<p.length;k=i++){const[a,b]=p[i],[c,d]=p[k];if((b>z)!==(d>z))xs.push((c-a)*(z-b)/(d-b)+a)}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil((xs[i]-X0)/10-.5));x<=Math.min(GW-1,Math.floor((xs[i+1]-X0)/10-.5));x++)occ[j*GW+x]=v}};
const unf=f=>{const o=[];let a=0,b=0;for(let i=0;i<f.length;i+=2){a+=f[i];b+=f[i+1];o.push([a,b])}return o};
const band=(p,h,v)=>{for(let i=0;i+1<p.length;i++){const[a,b]=p[i],[c,d]=p[i+1],L=Math.hypot(c-a,d-b)||1,n=Math.ceil(L/Math.max(8,h*.5));for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n;for(let u=-h;u<=h;u+=8)for(let w=-h;w<=h;w+=8)if(u*u+w*w<=h*h){const X=Math.floor((x+u-X0)/10),Z=Math.floor((z+w-Z0)/10);if(X>=0&&Z>=0&&X<GW&&Z<GH)occ[Z*GW+X]=v}}}};
for(const[k,,p,h]of areas)if(k>=1&&k<=11&&k!==8)fillP([unf(p),...h.map(unf)],2);
for(const[c,w,f,,p]of roads)if(!(f&4))band(unf(p),w/2+(c<=3?34:c===4||c===5?9:6),3);
for(const p of rails)band(unf(p),35,3);for(const b of blds)fillP([unf(b[4]),...b[5].map(unf)],1);
const KEEPOUT=[[17300,-42700,25200,-29700],[13000,-30750,15350,-28400],[3050,-36700,4050,-35750],[16530,-35420,16940,-34920],[16120,-35400,16440,-35060],[12680,-35660,13540,-35180],[7830,-37440,8830,-36080]];
for(const[a,b,c,d]of KEEPOUT)fillP([[[a,b],[c,b],[c,d],[a,d]]],2);
const OK=(cx,cz,ux,uz,w,d)=>{for(const[a,b]of[[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){const x=cx+ux*a*(w/2-6)-uz*b*(d/2-6),z=cz+uz*a*(w/2-6)+ux*b*(d/2-6),X=Math.floor((x-X0)/10),Z=Math.floor((z-Z0)/10);if(X<0||Z<0||X>=GW||Z>=GH||occ[Z*GW+X])return false}return hAt(cx,cz)>1.5};
const dirs=new Map();let inf=0;const zone=(x,z)=>z<-13300||z<-5600&&(x>17000||x<-16000)||x>21000&&z<0;
const lot=(cx,cz,ux,uz,w,d,need)=>{if(!OK(cx,cz,ux,uz,w,d))return false;const s=[];for(let a=-w/2+5;a<=w/2-4;a+=10)for(let b=-d/2+5;b<=d/2-4;b+=10){const x=cx+ux*a-uz*b,z=cz+uz*a+ux*b,X=Math.floor((x-X0)/10),Z=Math.floor((z-Z0)/10);if(X<0||Z<0||X>=GW||Z>=GH||occ[Z*GW+X])return false;s.push(hAt(x,z))}s.sort((a,b)=>a-b);const h=s[Math.floor(s.length*.6)];if(!(h>need))return false;
 const q=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[Math.round(cx+ux*a-uz*b),Math.round(cz+uz*a+ux*b)]);fillP([q],1);const n=9e9+inf++;blds.push([n,6,Math.round(Math.min(18,Math.max(3.8,h+((n*7919)%5)*.55))*10),0,flat(q),[]]);dirs.set(Math.floor(cx/320)+','+Math.floor(cz/320),[ux,uz]);return true};
const rnd=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
for(const[c,w,f,,fp]of roads){if(c<2||c>8||f&6)continue;const p=unf(fp);for(let i=0;i+1<p.length;i++){const[a,b]=p[i],[e,g]=p[i+1],L=Math.hypot(e-a,g-b);if(L<50)continue;const ux=(e-a)/L,uz=(g-b)/L;for(const sd of[-1,1])for(let s=8;s<L-30;){const v=rnd(a+s*3,b*sd+i),wd=Math.min(L-s-2,68+v*70);if(wd<44)break;const cx0=a+ux*(s+wd/2),cz0=b+uz*(s+wd/2);if(!zone(cx0,cz0)){s+=wd+3;continue}const off=w/2+(c<=3?36:c<=5?11:8);let done=false;for(const d of[140+v*60,95]){const o=(off+d/2)*sd;if(lot(cx0-uz*o,cz0+ux*o,ux,uz,wd-2,d,2.2)){done=true;break}}s+=done?wd:20}}}
const front=inf;for(let z=Z0+60;z<Z1-60;z+=40)for(let x=X0+60;x<X1-60;x+=40){if(!(x>-3000&&z<-22000||zone(x,z)&&z<-13300&&x>-14000&&x<6000)||occ[Math.floor((z-Z0)/10)*GW+Math.floor((x-X0)/10)])continue;const u=dirs.get(Math.floor(x/320)+','+Math.floor(z/320))||[1,0],v=rnd(x,z);for(const[w,d]of[[210+v*60,170],[140+v*40,125],[95,85]])if(lot(x,z,u[0],u[1],w,d,2.6))break}
console.log('infill',front,'on streets',inf-front,'inside blocks');
// ---- the rest
const walls=[],lines=[];
for(const w of D.ways){const p=clean(w.p.map(P));if(p.length<2||!inB(p))continue;const b=w.t.barrier;if(/^(wall|city_wall|fence|hedge|retaining_wall)$/.test(b||''))walls.push([{wall:0,city_wall:1,fence:2,hedge:3,retaining_wall:0}[b],flat(simp(p,2))]);
 if(w.t.natural==='tree_row')walls.push([4,flat(p)])}
const LN={Blue:[0,'#2f6fd0'],Yellow:[1,'#f5c518'],Violet:[2,'#7a4fa3'],Airport:[3,'#f08a24']};const seen=new Set();
for(const r of D.rels){if(r.t.route!=='subway')continue;const k=Object.keys(LN).find(q=>r.t.name.startsWith(q));if(!k||seen.has(k))continue;seen.add(k);const seg=[];for(const[t,id,ro]of r.m){const w=wid.get(id);if(t===1&&w&&w.t.railway==='subway'&&w.p.length>1&&!/platform/.test(ro)){const p=clean(w.p.map(P));if(inB(p))seg.push([w.t.tunnel||+w.t.layer<0?1:0,w.t.bridge||+w.t.layer>0?1:0,flat(simp(p,3))])}}lines.push({name:k+(k==='Airport'?' Express':'')+' Line',color:LN[k][1],seg})}
const sts=[],ent=[];for(const p of D.pois){if((p.t.railway==='station'||p.t.station==='subway')){const[x,z]=P(p.c);sts.push([x,z,(p.t['name:en']||p.t.name).replace('Bazaar','Bazar'),p.t.station==='subway'||/Metro|Violet/.test((p.t.network||'')+(p.t.line||''))?1:0,p.t['name:hi']||''])}if(p.t.railway==='subway_entrance'){const[x,z]=P(p.c);ent.push([x,z,p.t.ref||p.t.name||''])}}
if(!sts.some(s=>s[2]==='Jama Masjid'))sts.push([18260,-28860,'Jama Masjid',1,'जामा मस्जिद']);const cross=[],trees=[],lamps=[],stops=[],sig=[],pois=[];
const SK=[];const K=['restaurant','fast_food','cafe','bar','bank','atm','hotel','place_of_worship','museum','attraction','artwork','cinema','theatre','hospital','police','fuel','library','post_office','embassy','school','toilets','drinking_water','fountain','shop','office','bus','other'];
for(const o of [...D.pois,...D.ways.filter(w=>w.p.length>3&&(w.t.name||w.t['name:en'])).map(w=>({t:w.t,c:w.p.reduce((a,q)=>[a[0]+q[0]/w.p.length,a[1]+q[1]/w.p.length],[0,0])}))]){const t=o.t,[x,z]=P(o.c);if(x<X0||x>X1||z<Z0||z>Z1)continue;
 if(t.natural==='tree'){trees.push(x,z);continue}if(t.highway==='street_lamp'){lamps.push(x,z);continue}if(t.highway==='crossing'){cross.push(x,z);continue}if(t.highway==='traffic_signals'){sig.push(x,z);continue}if(t.highway==='bus_stop'){stops.push([x,z,N(t)]);continue}
 if(t.highway||t.railway||t.landuse||t.boundary||t.waterway)continue;let k=K.indexOf(t.amenity);if(k<0)k=K.indexOf(t.tourism==='gallery'?'museum':t.tourism);if(k<0&&/embassy|diplomatic/.test((t.office||'')+(t.diplomatic||'')))k=18;if(k<0&&(t.historic))k=9;if(k<0&&/guest_house|hostel/.test(t.tourism||''))k=6;if(k<0&&t.shop)k=23;if(k<0&&t.office)k=24;if(k<0&&(t.leisure==='park'||t.leisure==='stadium'||t.leisure==='garden'))k=26;if(k<0&&t.building)k=26;if(k<0)continue;const n=N(t);if(!n&&k!==20&&k!==21&&k!==22)continue;const q=[k,x,z,n];if(k===23&&t.shop){let i=SK.indexOf(t.shop);if(i<0)i=SK.push(t.shop)-1;q.push(i)}pois.push(q)}
// report the exact outlines of landmarks modelled by hand
const lm={};for(const b of blds)if(RESERVE.has(b[0])){let x=0,z=0;const p=[];for(let i=0;i<b[4].length;i+=2){x+=b[4][i];z+=b[4][i+1];p.push([x/10,z/10])}const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);lm[b[0]]=[names[b[3]],[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)].map(Math.round),b[2]/10,p.length]}
const J={v:1,origin:O,bounds:[X0,Z0,X1,Z1],names,roads,areas,buildings:blds,walls,rails,lines,stations:sts,entrances:ent,trees,lamps,signals:sig,crossings:cross,stops,poiKinds:K,shopKinds:SK,pois};
fs.writeFileSync(OUT,'{\n'+Object.entries(J).map(([k,v])=>JSON.stringify(k)+':'+(Array.isArray(v)&&typeof v[0]==='object'?'[\n'+v.map(r=>JSON.stringify(r)).join(',\n')+'\n]':JSON.stringify(v))).join(',\n')+'\n}\n');
console.log('MB',(fs.statSync(OUT).size/1e6).toFixed(2),'roads',roads.length,'areas',areas.length,'bld',blds.length,'walls',walls.length,'rails',rails.length,'trees',trees.length/2,'pois',pois.length,'names',names.length);
console.log('styles',blds.reduce((a,b)=>(a[b[1]]=(a[b[1]]||0)+1,a),{}),'tall',blds.filter(b=>b[2]>600).map(b=>names[b[3]]+':'+b[2]/10+'@'+LL(b[4][0],b[4][1]).map(v=>v.toFixed(4))).join('; '));
console.log(lm);console.log('lines',lines.map(l=>[l.name,l.seg.length,'under',l.seg.filter(s=>s[0]).length,'bridge',l.seg.filter(s=>s[1]).length]));
for(const n of ['India Gate','Jantar Mantar','Agrasen ki Baoli','Supreme Court of India','Statesman House','Gurdwara Bangla Sahib','National Museum'])console.log(n,pois.filter(p=>names[p[3]].startsWith(n)).slice(0,2).map(p=>[p[1]/10,p[2]/10]));
for(const id of [223456559,165,164675825,58719250,839844477,839844482])if(wid.get(id)){const p=wid.get(id).p.map(P);console.log(id,wid.get(id).t.name,Math.min(...p.map(q=>q[0]))/10,Math.min(...p.map(q=>q[1]))/10,Math.max(...p.map(q=>q[0]))/10,Math.max(...p.map(q=>q[1]))/10)}
