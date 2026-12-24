// The people of the city, painted at true proportions: 32x48 cells, 4 facings x 8 poses a row.
// Everything that shares the street with them (vehicles, carts, doors) uses the same scale: real size x 1.3.
import {hex,TAU} from './util.js';
import {Px} from './art.js';
export const SCALE=1.3,FW=32,FH=48,NF=8,CELL=2.7; // CELL: height in metres of one 48 px cell; an adult fills 40 of them
const SK=['#8d5a3b','#a86f48','#c08a5e','#74452d'],HR=['#1d1613','#2b1f19','#3a2a20','#8b8680'];
// kind, top, bottom, accent, skin, hair, extras
export const FOLK=[
 ['m','#d9713a','#33415c','#f2e3c4',1,0,'kurta'],['f','#c2336b','#e8c14d','#f0a0b8',1,0,''],['m','#f1ead9','#e6dfcd','#8a5a2c',2,1,'long mus'],['s','#c0392b','#c0392b','#e8b83a',1,0,''],['s','#1f7a6d','#1f7a6d','#f0a53a',0,0,''],['f','#3f6fb0','#f3eee2','#e76f51',2,1,'braid'],
 ['t','#4a6fa5','#2e3440','#d2542c',2,0,'shirt'],['m','#6d8f5a','#4b4038','#c23b2e',0,0,'gamcha mus'],['k','#f5f3ec','#2d4a7a','#b3282d',1,0,'tie'],['p','#b59b6a','#a38a58','#5b2c1e',1,0,'mus'],['m','#e9e6dc','#7a6a55','#6b3f2a',3,3,'jacket spec mus'],['f','#7a4b9c','#2c2c38','#d9c2e8',0,0,'jhola'],
 ['s','#e08a1e','#e08a1e','#8a1c3a',3,3,''],['m','#2b2f3a','#20242e','#d7dbe0',2,0,'shirt spec'],['t','#efe7d6','#efe7d6','#1f7a6d',1,0,'long'],['f','#e9a23b','#7a2f55','#e9a23b',2,0,'braid'],['m','#ffffff','#5c3a28','#c0392b',0,0,'shirt mus'],['k','#f5f3ec','#6b2d2d','#e0b23a',2,0,'plait'],
 ['j','#e9e4da','#3d5a86','#d8306a',2,1,'jhola'],['d','#c8302a','#2a2d36','#1d1d24',1,0,'box'],['h','#5a7d8c','#2f3a48','#d9cdb8',1,0,''],['c','#f4efe2','#f4efe2','#ffffff',1,3,'long beard'],['v','#f0ece2','#4f7f9c','#d8402e',3,0,'gamcha mus'],['j','#2f8a7a','#23262f','#f0c030',0,0,'shirt']];
// the same people with their heads covered, for the gurdwara: rows 24 and up
export const COVER=FOLK.length,ALL=[...FOLK,...FOLK.map(f=>[...f.slice(0,6),f[6]+' ramal'])];
export const tallness=row=>ALL[row]?.[0]==='k'?.76:1;
const lums=new Map(),lum=(c,k)=>{const q=c+k;let v=lums.get(q);if(!v)lums.set(q,v=lum0(c,k));return v},lum0=(c,k)=>'#'+hex(c).map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('');
function person(cell,f,d,fr){const[kind,top,bot,acc,s,h,x]=f,skin=SK[s],hair=HR[h],has=k=>x.includes(k);
  const R=(a,b,w,q,c)=>{a=Math.round(a);b=Math.round(b);w=Math.round(w);q=Math.round(q);cell(d===3?32-a-w:a,b,w,q,c)};
  const limb=(x0,y0,x1,y1,w,c,c2)=>{const n=Math.max(1,Math.ceil(Math.abs(y1-y0)));for(let i=0;i<=n;i++){const u=i/n,q=x0+(x1-x0)*u;R(q-w/2,y0+(y1-y0)*u,w,1,c);if(c2)R(q+w/2-1,y0+(y1-y0)*u,1,1,c2)}};
  const side=d&1,back=d===2,walk=fr>1,ph=(fr-2)/6*TAU,S=walk?Math.sin(ph):0,C=walk?Math.cos(ph):0,b=walk&&Math.abs(S)>.8?1:0;
  const td=lum(top,.76),tl=lum(top,1.22),bd=lum(bot,.74),bl=lum(bot,1.14),sd=lum(skin,.78),ad=lum(acc,.76),shoe=kind==='p'||kind==='d'||has('shirt')?'#241d1e':'#5b3826',woman='fsjh'.includes(kind)&&!(kind==='j'&&has('shirt'));
  const sy=17+b,hy=29+b;
  // things carried on the back sit behind the body when we see the front
  if(has('box')){if(side)R(4,14+b,8,13,acc),R(4,14+b,8,1,'#3a3a44'),R(5,18+b,5,3,'#f0c030');else if(!back)R(9,15+b,14,12,acc)}
  if(kind==='k'){if(side)R(9,18+b,4,9,acc),R(9,18+b,1,9,ad);else if(!back)R(10,18+b,12,9,acc)}
  // legs
  const long=has('long'),saree=kind==='s',frock=kind==='f'||kind==='h';
  if(saree){for(let y=hy-1;y<45;y++){const u=(y-hy)/16,w=(side?8:10)+u*(side?2.4:2)+(side?Math.abs(S)*1.6*u:0),q=16-w/2+S*u*(side?.8:.5);R(q,y,w,1,bot);R(q+w-2.6,y,2.6,1,bd);R(q,y,1,1,bl);if(!back)R(q+w*.42+S*u,y,1,1,bd);R(q+w*.62,y,1,1,bd);if(y>42)R(q,y,w,1,acc);if(y===42)R(q,y,w,1,ad)}R(12+S*1.4,45,3.4,2,skin);R(17-S*1.4,45,3.4,2,sd)}
  else if(side)for(const g of[-1,1]){const a=g*S,lift=walk?Math.max(0,g*C)*3:0,fx=15.5+a*6+(walk?0:g*.8),fy=45-lift,kx=15.6+a*2.6+(lift>0?1.8:.3),ky=37+b*.5,c=g<0?bd:bot;limb(15.6,hy,kx,ky,kind==='m'||kind==='p'?5:4.4,c,bd);limb(kx,ky,fx,fy-1,kind==='h'||frock?3.2:4,c,bd);R(fx-1.8,fy,5.4,2,shoe);if(shoe==='#5b3826')R(fx+1.4,fy,1.6,1,skin)}
  else for(const g of[-1,1]){const lift=walk?Math.max(0,g*C)*2.2:0,q=g<0?11.4:16.6;R(q,hy,4.4,16-b-lift,bot);R(q+3.4,hy,1,16-b-lift,bd);if(g>0)R(q,hy,1,16-b-lift,bd);else R(q,hy,1,16-b-lift,bl);R(q-.3,45-lift,4.6,2,shoe);if(shoe==='#5b3826'&&!back)R(q+1,45-lift,2,1,skin)}
  if(kind==='v'){for(let y=hy-1;y<38;y++){const w=(side?8.6:10.6)+Math.abs(S);R(16-w/2,y,w,1,(y-hy)%4===2?'#e8e4d6':bot);R(16+w/2-2,y,2,1,bd)}for(let y=38;y<45;y++);if(side){}else{R(11.4,38,4.4,7,skin);R(16.6,38,4.4,7,sd)}}
  // body and the skirt of a kurta or kameez
  const hem=frock?39:long?39:has('kurta')||has('gamcha')&&kind==='m'?34:kind==='j'&&woman?32:30;const wT=side?7.4:woman?9.4:10.6;
  for(let y=sy;y<hem+(b?0:0);y++){const u=(y-sy)/12;let w=wT;if(y<sy+2)w-=(sy+2-y)*1.2;if(woman&&y>sy+4&&y<sy+10)w-=1;if(y>hy-1)w+=(y-hy)*(frock?.26:.12)+(side?Math.abs(S)*(y-hy)*.14:0);const q=16-w/2;R(q,y,w,1,top);R(q+w-(side?2:3),y,side?2:3,1,td);R(q,y,1,1,tl);if(y>hy&&(y&3)===1)R(q+3,y,1,2,td)}
  if(frock||has('kurta')||long){const w=wT+(hem-hy)*(frock?.26:.12)+(side?Math.abs(S)*1.2:0);R(16-w/2,hem-1,w,1,frock?acc:td);if(!side&&!back)R(16,sy+1,1,frock?6:9,frock?acc:td);if(side)R(15,hy+3,1,hem-hy-3,td)}
  if(has('shirt')||kind==='k'||kind==='p'||kind==='d'){R(16-wT/2,hy-1,wT,1,'#2a2024');if(!side&&!back){R(16,sy+1,1,hy-sy-2,td);R(16,hy-1,1,1,'#d8c070');R(18,sy+4,2.4,2,td)}}
  if(has('jacket')){if(!back){R(16-wT/2,sy,side?wT:3.4,12,acc);if(!side){R(17.8,sy,3.4,12,acc);R(20,sy,1.4,12,ad)}}else{R(16-wT/2,sy,wT,12,acc);R(19,sy,2.4,12,ad)}}
  if(saree){if(side){R(12,sy,4,13,acc);R(12,sy,1,20,ad);R(13,sy+13,3,7,acc);for(let y=0;y<20;y+=3)R(14,sy+y,1,1,lum(acc,1.4))}else if(back){R(11.4,sy,5,21,acc);R(11.4,sy+19,5,2,ad);for(let y=1;y<18;y+=3)R(13,sy+y,1,1,lum(acc,1.4));R(16.4,sy+6,4,3,skin)}else{for(let i=0;i<10;i++)R(11.2+i*.9,sy+i,3.4,1.6,acc),R(11.2+i*.9,sy+i+1,3.4,1,i&1?ad:lum(acc,1.35));R(12,sy+10,3,2,skin)}}
  if(kind==='p'){R(16-wT/2,hy-2,wT,2,acc);R(15.4,hy-2,2,2,'#d8b13a');if(!back&&!side){R(12,sy+3,2,1,'#d8402e');R(18,sy+3,2,2,'#e8dfc0')}R(16-wT/2,sy,2,1,'#d8402e')}
  if(kind==='h'&&!back&&!side)for(let y=0;y<6;y+=2)R(16,sy+7+y,1,1,acc);
  // arms
  const sleeve=has('shirt')||kind==='k'||kind==='j'||kind==='d'||kind==='v'||saree?5:kind==='f'?7:10,slv=saree?lum(top,.86):kind==='v'?skin:top,sld=saree?lum(top,.66):kind==='v'?sd:td;
  const arm=(ax,ay,ex,ey,hx,hy2,c,cd,sk)=>{const T=(u)=>u<.5?[ax+(ex-ax)*u*2,ay+(ey-ay)*u*2]:[ex+(hx-ex)*(u-.5)*2,ey+(hy2-ey)*(u-.5)*2];for(let i=0;i<=11;i++){const[q,w]=T(i/11);const on=i<sleeve;R(q-1.4,w,2.8,1.4,on?c:sk);R(q+.6,w,1,1.4,on?cd:sd)}R(hx-1.4,hy2,2.8,2.2,sk);if(woman)R(hx-1.4,hy2-1,2.8,1,'#f0c040')};
  if(side){const a=S;if(fr===1)arm(16,sy+1,15.4,sy+7,19.5,sy+4,sld,sld,skin);else arm(15.6,sy+1,15.2-a*2.2,sy+6.4,16-a*5+(walk?.8:.4),sy+11,sld,lum(slv,.62),skin)}
  else{const l=S*1.4,sw=woman?5.6:6.4;arm(16-sw,sy+1,16-sw-.8,sy+6,16-sw-.4,sy+10.6+l,slv,sld,skin);if(fr===1&&!back){arm(16+sw,sy+1,16+sw+1,sy+6,16+sw-2.4,sy+3.4,slv,sld,skin)}else arm(16+sw,sy+1,16+sw+.8,sy+6,16+sw+.4,sy+10.6-l,sld,lum(slv,.62),skin)}
  // scarves, bags and straps over the body
  if(kind==='f'){if(back){R(10.8,sy,2.2,14,acc);R(19,sy,2.2,14,ad);R(13,sy,6,2,acc)}else if(side){R(13,sy-1,3,3,acc);R(11.6,sy+1,2.2,15,acc);R(11.6,sy+15,2.2,1,ad)}else{R(11,sy,2,15,acc);R(19,sy,2,13,ad);R(12,sy,8,1,acc);R(13,sy+1,2,1,acc);R(17,sy+1,2,1,acc)}}
  if(has('gamcha')){if(side)R(13,sy-1,4,2,acc),R(12.4,sy+1,2.4,7,acc),R(12.4,sy+7,2.4,1,'#fff0d8');else{R(11.4,sy-1,2.6,9,acc);R(11.4,sy+6,2.6,1,'#fff0d8');R(12,sy-1,8,1.4,acc);R(18.4,sy-1,2.4,6,ad)}}
  if(has('jhola')){if(side)R(12.4,sy+9,6,6,acc),R(12.4,sy+9,6,1,lum(acc,1.3)),R(15,sy,1,9,ad);else{for(let i=0;i<10;i++)R((back?20:12)+(back?-1:1)*i*.8,sy+i,1,1.4,ad);R(back?9:19,sy+9,4.4,6,acc);R(back?9:19,sy+9,4.4,1,lum(acc,1.3))}}
  if(has('tie')&&!back){R(side?18:15.6,sy+1,side?1:1.4,8,acc)}
  if(kind==='k'&&back){R(11.4,sy+1,9.4,10,acc);R(11.4,sy+1,9.4,1,lum(acc,1.3));R(13,sy+5,6,4,ad);R(18.8,sy+1,2,10,ad)}else if(kind==='k'&&!side){R(11.6,sy,1.4,7,ad);R(19,sy,1.4,7,ad)}
  if(has('box')&&back){R(9.6,sy-3,12.8,13,acc);R(9.6,sy-3,12.8,1,'#4a4a56');R(12,sy+1,8,4,'#f0c030');R(13,sy+2,6,1,acc)}
  // head: neck, face, hair
  const hx=side?16.4:16,H=7+b;R(hx-1.6,H+8,3.2,2.4,sd);
  if(back){R(12.8,H,6.4,7.4,hair);R(12.8,H+1,1,5,lum(hair,1.25));R(12.2,H+3,1,2,skin);R(19,H+3,1,2,sd);if(woman)R(13.4,H+7,5.2,3,hair)}
  else if(side){R(hx-3,H+1,6,7.4,skin);R(hx+2.6,H+5,1,1.2,skin);R(hx-3,H+7,4,1.4,sd);R(hx-3.6,H,6.4,2.4,hair);R(hx-3.6,H+1,2.6,5,hair);R(hx-.8,H+4,1,2,sd);R(hx+1.4,H+4,1,1.2,'#1b1412');R(hx+1.2,H+3,1.6,.6,hair);R(hx+1.4,H+7,1.4,.6,'#7a3a30')}
  else{R(12.8,H+1,6.4,7.4,skin);R(18.2,H+2,1,6,sd);R(12.2,H+4,1,2,skin);R(19,H+4,1,2,sd);R(12.8,H,6.4,2.4,hair);R(12.8,H+2,1,1.4,hair);R(18.2,H+2,1,1.4,hair);R(14,H+4,1,1.2,'#1b1412');R(17,H+4,1,1.2,'#1b1412');R(15.6,H+5,1,1.2,sd);R(15,H+7,2.2,.6,'#8a4438')}
  if(woman&&kind!=='h'){if(side){R(hx-4,H+2,2.4,has('braid')?14:7,hair);R(hx+1.8,H+2.6,.6,.6,'#c8202a')}else if(back){if(has('braid')){R(14.8,H+7,2.4,14,hair);for(let y=9;y<20;y+=2)R(15.4,H+y,1,1,lum(hair,1.4));R(14.8,H+20,2.4,1,acc)}else if(saree){R(13.6,H+4,4.8,4,lum(hair,.8));R(13.6,H+7,4.8,1,'#fff2d8')}else R(12.8,H+6,6.4,6,hair)}else{R(12,H+2,1.2,6.5,hair);R(18.8,H+2,1.2,6.5,hair);R(15.6,H+3,1,.8,'#c8202a');R(12.2,H+7,1,1,'#f0c040');R(19,H+7,1,1,'#f0c040')}}
  if(has('plait')&&!side){R(11.4,H+4,1.6,6,hair);R(19,H+4,1.6,6,hair);R(11.4,H+8,1.6,1,acc);R(19,H+8,1.6,1,acc)}
  if(has('mus')&&!back)side?R(hx+1,H+6,2,1,hair):R(14.4,H+6,3.2,1,hair);
  if(has('spec')&&!back)side?(R(hx+1,H+3.6,2,2,'#26262c'),R(hx-2,H+4,3,.6,'#26262c')):(R(13.4,H+4,2.2,2,'#26262c'),R(16.6,H+4,2.2,2,'#26262c'),R(14,H+4,1,1,'#cfe2ea'),R(17,H+4,1,1,'#cfe2ea'));
  if(kind==='t'||has('beard')){const c=kind==='t'?HR[0]:hair;if(!back)side?(R(hx-1.6,H+6,4,3,c),R(hx-2,H+4,1.4,3,c)):(R(12.8,H+6,6.4,3,c),R(12.8,H+4,1,2,c),R(18.2,H+4,1,2,c),R(15,H+7,2,.6,'#8a4438'))}
  if(has('ramal')&&!'tch'.includes(kind)){if(kind==='s'||kind==='f'){const c=acc,e=ad;if(back){R(11.8,H-1,8.4,12,c);R(18,H-1,2.2,12,e)}else if(side){R(hx-4.2,H-1,6.6,3,c);R(hx-4.2,H,3,11,c);R(hx-4.2,H+1,1,10,e)}else{R(12,H-1,8,2.4,c);R(11.6,H,1.7,10.4,c);R(18.7,H,1.7,10.4,e)}}else{const c='#f08a1e',e='#c96a10';if(back){R(12.4,H-1,7.2,4.4,c);R(14.6,H+3,2.8,3.4,e);R(12.4,H+2.4,7.2,1,e)}else{R(side?hx-3.8:12.4,H-1,side?6.8:7.2,3,c);R(side?hx-3.8:12.4,H+1.6,side?6.8:7.2,.8,e);if(side)R(hx-5,H+2,2,3.4,e)}}}
  if(kind==='t'){R(hx-3.6,H-2,7.2,5,acc);R(hx-2.6,H-3,5.2,1,acc);R(hx-3.8,H+1,1,2,ad);for(let i=0;i<4;i++)R(hx-3.4+i*1.8,H-1+(i&1),2,.8,ad);R(hx+2,H-2,1.6,5,ad);if(!back)R(hx-.6,H+2,1.4,1,lum(acc,1.3))}
  if(kind==='c'){R(hx-3.2,H-1,6.4,2.8,acc);R(hx+1.4,H-1,1.8,2.8,'#d6d0c2')}
  if(kind==='p'){R(hx-3.6,H-2,7.4,3,top);R(hx-3.6,H+.6,7.4,1,acc);if(!back)R(side?hx+2:13.4,H+1.4,side?3:5.4,.8,'#2a1a14');if(d===0)R(15.6,H-1,1,1,'#f0d060')}
  if(kind==='h'){if(back){R(12,H-1,8,12,acc);R(18,H-1,2,12,ad)}else if(side){R(hx-4,H-1,6.4,3,acc);R(hx-4,H,3.4,10,acc);R(hx-3,H+8,5.4,3,acc);R(hx-4,H+1,1,9,ad)}else{R(12,H-1,8,2.6,acc);R(12,H,1.4,10,acc);R(18.6,H,1.4,10,ad);R(12.6,H+8,7,3.4,acc)}}
  if(kind==='d'){R(hx-3.4,H-1.4,6.8,3.4,acc);R(hx-3.4,H+1,6.8,1,'#f0c030');if(!back)R(side?hx+2:13.4,H+2,side?2.6:5.4,.8,'#17171c')}}
export function folkAtlas(){const W=FW*NF*4,p=new Px(W,FH*(ALL.length+2)),D=p.d,P32=new Uint32Array(D.buffer,D.byteOffset,D.length>>2),ink=new Map();ALL.forEach((f,row)=>{for(let d=0;d<4;d++)for(let fr=0;fr<NF;fr++){const X=(d*NF+fr)*FW,Y=row*FH;person((x,y,w,h,c)=>{let v=ink.get(c);if(v===undefined){const[a,b,e]=hex(c);ink.set(c,v=(255<<24|e<<16|b<<8|a)>>>0)}const x0=Math.max(0,x),x1=Math.min(FW,x+w);if(x1<=x0)return;for(let j=Math.max(0,y),J=Math.min(FH,y+h);j<J;j++){const o=(Y+j)*W+X;P32.fill(v,o+x0,o+x1)}},f,d,fr);
    const on=new Uint8Array(FW*FH);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++)on[y*FW+x]=D[((Y+y)*W+X+x)*4+3]?1:0;const at=(x,y)=>x>=0&&y>=0&&x<FW&&y<FH&&on[y*FW+x];for(let y=0;y<FH;y++)for(let x=0;x<FW;x++)if(!at(x,y)&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))p.p(X+x,Y+y,'#1c1420')}});
  // umbrellas, 64 x 48, in the last row
  const oy=(ALL.length+1)*FH;['#2b2b33','#c0392b','#1f7a6d','#e0a030','#3f6fb0','#7a4b9c'].forEach((c,i)=>{const ox=i*64;for(let y=0;y<16;y++){const w=Math.round(Math.sqrt(1-(1-y/16)**2)*28);p.r(ox+32-w,oy+y+3,w*2,1,c);for(const[u,k]of[[-.55,1.12],[.1,.9],[.55,.72]])p.r(ox+32+Math.round(u*w),oy+y+3,Math.max(1,Math.round(w*.45)),1,lum(c,k));p.p(ox+32-w,oy+y+3,'#1c1420');p.p(ox+31+w,oy+y+3,'#1c1420')}for(let x=0;x<56;x+=14)p.r(ox+4+x+4,oy+18,6,1,'#1c1420');p.r(ox+31,oy+19,2,24,'#d9d2c4');p.r(ox+31,oy,2,3,'#d9d2c4')});return p}
