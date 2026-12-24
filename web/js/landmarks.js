// Hand-modelled Delhi: monuments on their real footprints, food stalls and the places in the passport.
import {CH,hit} from './world.js';
import {kit} from './kit.js';
import {ND_OVERRIDES,ND_SITES,memorialGround,chowkGround,banglaGround} from './newdelhi.js';
import {OLD_SITES,OLD_OVERRIDES,OLD_PLACES,OLD_FOOD,OLD_KEEP,OLD_CLEAR,oldTopping,height} from './olddelhi.js';
import {hyp,TAU} from './util.js';
import {PL_OVERRIDES,PL_SITES,PL_CLEAR,PL_KEEP,PL_GROUND,PL_PLACES} from './places.js';
import {GATE,CANOPY,HITS,paint,indiaGate,canopy} from './indiagate.js';
const AX=.0467; // the ceremonial axis runs 2.7 degrees off east
export const OVERRIDES={...OLD_OVERRIDES,...ND_OVERRIDES,...PL_OVERRIDES,1218426672:{hide:1},44187405:{hide:1},361709652:{hide:1},1024427218:{hide:1},359770137:{hide:1},500411689:{hide:1},17080654:{s:3,bare:0}};
export const PLACES=[
 ['India Gate','इंडिया गेट',...GATE,'42 metres of sandstone by Edwin Lutyens, finished in 1931 to honour Indian soldiers of the First World War.',44],
 ['Netaji Canopy','नेताजी की छतरी',...CANOPY,'Empty for decades after King George V was moved out in 1968. Netaji Subhas Chandra Bose has saluted here in granite since 2022.',44],
 ['Connaught Place','कनॉट प्लेस',73,-975,'Robert Tor Russell drew these white colonnades. The circles opened in the early 1930s.',95],
 ['Rashtrapati Bhavan','राष्ट्रपति भवन',-1800,1078,'The President’s house: 340 rooms under a dome inspired by the stupa at Sanchi.',70],
 ['Jantar Mantar','जंतर मंतर',-232,-345,'Maharaja Jai Singh II built these giant instruments in 1724 to read the sky by shadow.',60],
 ['Agrasen ki Baoli','अग्रसेन की बावली',588,-236,'A stepwell 60 metres long, with 108 steps hidden between office towers. Walk down it.',36],
 ['Gurudwara Bangla Sahib','गुरुद्वारा बंगला साहिब',-968,-250,'Guru Har Krishan stayed here in 1664. The kitchen serves free langar to everyone who comes.',62],
 ['National War Memorial','राष्ट्रीय समर स्मारक',1372,1246,'Opened in 2019. Rings of granite carry the names of soldiers who fell after Independence.',46],
 ['Samvidhan Sadan','संविधान सदन',-1057,755,'The old Parliament House of 1927, wrapped in a ring of 144 columns.',110],
 ['New Parliament House','संसद भवन',-858,762,'The triangular new home of Parliament, opened in 2023.',110],
 ['North Block','नॉर्थ ब्लॉक',-1290,985,'One of the twin Secretariats that Herbert Baker placed on Raisina Hill.',80],
 ['South Block','साउथ ब्लॉक',-1303,1222,'The southern twin of the Secretariat, facing its mirror across Kartavya Path.',80],
 ['Vijay Chowk','विजय चौक',-978,1121,'The Beating Retreat ceremony ends the Republic Day celebrations here on 29 January.',55],
 ['Hanuman Mandir','हनुमान मंदिर',-392,-706,'Devotees have kept up a continuous chant here since 1 August 1964.',34],
 ['Sacred Heart Cathedral','सेक्रेड हार्ट कैथेड्रल',-1190,-520,'Henry Medd’s Italianate cathedral of the 1930s, busiest on Christmas Eve.',50],
 ['Supreme Court','सर्वोच्च न्यायालय',1978,190,'The court moved into this domed building in 1958.',110],
 ['Bharat Mandapam','भारत मंडपम',2290,505,'The convention centre that hosted the G20 leaders in September 2023.',130],
 ['Purana Qila','पुराना किला',2262,1692,'Humayun began this fort in the 16th century and Sher Shah Suri carried it on.',120],
 ['National Museum','राष्ट्रीय संग्रहालय',42,1345,'Five thousand years under one roof, from the Dancing Girl of Mohenjo-daro onward.',70],
 ['New Delhi Station','नई दिल्ली रेलवे स्टेशन',210,-1950,'Sixteen platforms between Paharganj and Ajmeri Gate, awake all night.',90],
].map(([name,hi,x,z,fact,r])=>({name,hi,x,z,fact,r}));PLACES.unshift(...OLD_PLACES);PLACES.push(...PL_PLACES);
export const FOOD=[
 ['Ice cream cart','Mango kulfi',930,1262,'#e8752a'],['Bhel puri cart','Bhel puri',1108,1150,'#1f7a6d'],['Inner Circle patties','Hot veg patty',-38,-905,'#a8322a'],['Janpath momo stall','Steamed momos',28,-560,'#c0392b'],['Hanuman Mandir kachori','Kachori sabzi',-372,-672,'#e0a030'],['Bengali Market golgappe','Golgappe',1310,-590,'#d9568a'],['Paharganj chole bhature','Chole bhature',-180,-1840,'#c98a1f'],['Pandara Road kebabs','Seekh kebab',1130,1870,'#7b1f2a'],['Mandi House chai','Kulhad chai',1452,-200,'#8a5a2c'],['Supreme Court chai','Cutting chai',1880,20,'#8a5a2c'],['Khan Market chaat','Aloo tikki',1010,2360,'#1f6f5c'],['Gole Market jalebi','Hot jalebi',-1230,-1030,'#e8941f'],
].map(([name,dish,x,z,col])=>({name,dish,x,z,col}));FOOD.unshift(...OLD_FOOD);
export const clearings=[...OLD_CLEAR,...PL_CLEAR,[...GATE,46],[...CANOPY,24],[73,-975,112],[1372,1246,62],[-1680,1081,30],[-232,-345,56],[588,-236,34],[-978,1121,92],[-1057,755,112],[-1800,1078,80],[-1281,1034,34],[-1292,1168,34],[1978,240,60],[2230,590,80],[-1010,-290,60],[-1196,-470,34],[-392,-706,22],[2262,1692,40],[-46,1350,24]];
// ---- the stepwell is a real hole in the ground
const BA={x0:581.5,x1:593.5,z0:-268,z1:-206,d:12.5};
const rect=(x0,z0,x1,z1)=>new Float32Array([x0,z0,x1,z0,x1,z1,x0,z1]);
export const holes=[{b:[BA.x0,BA.z0,BA.x1,BA.z1],paint(q){q.clearRect(BA.x0,BA.z0,BA.x1-BA.x0,BA.z1-BA.z0)}},paint,memorialGround,chowkGround,banglaGround,...PL_GROUND];
hit(rect(-1684,1077,-1676,1085),1);
hit(rect(BA.x0-3,BA.z0-4,BA.x1+3,BA.z1),1);hit(rect(BA.x0+1.5,BA.z0+12,BA.x1-1.5,BA.z1+3),0);
export function heightAt(x,z){if(x>BA.x0&&x<BA.x1&&z>BA.z0&&z<BA.z1)return-Math.min(BA.d-1.2,Math.max(0,Math.floor((BA.z1-z)/1.15)*.32));if(hyp(x-73,z+975)<30)return .5;return height(x,z)}
for(const[p,k]of HITS)hit(p,k);
function jaipur(g,pool){const x=-1680,z=1081;g.box(x,0,z,9,1,9,'slab','#d9a585',AX);g.box(x,1,z,5,5,5,'stone','#c9714f',AX);g.lathe(x,z,[[1.7,6],[1.25,36]],'stone','#f0d6ae',12);g.cyl(x,36,z,2,1,'plain','#e8c48f',10);g.dome(x,37,z,1.5,2.2,'#c88a4a','plain',10);g.box(x,39.2,z,.3,2,.3,'plain','#e8c04a');g.box(x,41,z,1.8,.5,.3,'plain','#e8c04a',AX);g.box(x,40.2,z,.5,2,.3,'plain','#e8c04a',AX);pool(x+5,z,10,[1,.65,.3])}
function baoli(g,pool){const{x0,x1,z0,z1,d}=BA,S='#b7a78f',S2='#c6b69c',S3='#9c8c76';const n=Math.floor((z1-z0-12)/1.15);for(let i=0;i<n;i++){const z=z1-i*1.15,y=-Math.min(d-1.2,i*.32);g.quad([x0,y,z],[x1,y,z],[x1,y,z-1.15],[x0,y,z-1.15],0,1,0,'slab',i%8===7?'#a09078':S2,0,0,1.5,.14);g.quad([x0,y-.32,z-1.15],[x1,y-.32,z-1.15],[x1,y,z-1.15],[x0,y,z-1.15],0,0,-1,'plain','#7c6d5a')}
  g.quad([x0,-d+.6,z0+13],[x1,-d+.6,z0+13],[x1,-d+.6,z0],[x0,-d+.6,z0],0,1,0,'water','#ffffff',0,0,.5,.6);
  // three storeys of arched niches down both long walls, each with a ledge
  const T=[[-d,-8.4],[-8.4,-4.2],[-4.2,0]];for(const[y0,y1]of T){g.wall(x0,z0,x0,z1,y0,y1,'niche',S,3.6,0,.5,0,false);g.wall(x1,z1,x1,z0,y0,y1,'niche',S2,3.6,0,.5,0,false);g.wall(x1,z0,x0,z0,y0,y1,'rubble',S2,.8,0,.5,0,false);for(const[x,e]of[[x0,1],[x1,-1]]){g.box(x+e*.3,y1-.34,(z0+z1)/2,.6,.34,z1-z0,'plain',S2);for(let i=0;i<9;i++){const z=z0+3+i*(z1-z0-6)/8;g.box(x+e*.22,y0,z,.44,y1-y0-.3,.8,'rubble',S3)}}}
  // the end wall: big arches one above the other, and the round well behind
  const K=kit(g,(x0+x1)/2,z0,0,-d);for(let k=0;k<3;k++)K.A(0,.35,.4+k*4.1,12,4,5.4,1.7,1.8,S,'rubble',{deep:.3,back:k?'#54473a':'#33413f',band:.35,trim:S2});for(const s of[-1,1])for(let k=0;k<3;k++)K.A(s*4.5,.75,.9+k*4.1,2.4,3.1,1.3,1.2,.8,S,'rubble',{deep:.25,back:'#54473a',n:8});
  for(const s of[x0-1.6,x1+1.6]){g.box(s,0,(z0+z1)/2,3,1.5,z1-z0,'rubble',S);g.box(s,1.5,(z0+z1)/2,3.3,.25,z1-z0+.3,'plain',S2)}const H=kit(g,(x0+x1)/2,z0-2.4,0);H.B(0,0,0,19,6.6,4.8,S,'rubble');H.B(0,0,6.6,19.8,.4,5.6,S2);H.merl(-9.4,9.4,2.3,7,1.4,1.2,S);for(const a of[-6.4,0,6.4])H.A(a,2.45,.4,6,5.8,a?3:4,2.4,a?1.6:1.9,S2,'rubble',{deep:.4,back:'#54473a',band:.35,trim:S2});H.L(0,-6.4,[[5.4,0],[5,8]],S,'rubble',18,{rep:3});H.C(0,-6.4,8,5.2,.5,S2,'plain',18,{top:'plain',topTint:'#5a4e40'});
  const M=kit(g,x0-1.6,z0+6.4,PI/2);M.B(0,0,1.7,13,4,3,S2,'rubble');for(const a of[-4,0,4])M.A(a,1.55,1.8,3.8,3.6,2.2,1.4,1.1,S,'rubble',{deep:.4,back:'#54473a',band:.25,trim:S2});M.B(0,0,5.7,13.8,.35,3.8,S2);M.D(-4,0,6,1.6,1.3,S2,'rubble',12);
  for(const s of[-1,1])kit(g,(x0+x1)/2+s*7.6,z1-.6,0).B(0,0,0,3,3,2.4,S,'rubble');pool((x0+x1)/2,z1+5,10,[1,.65,.3]);pool((x0+x1)/2,z1-4,8,[1,.6,.25])}
const PI=Math.PI;
function centralPark(g,pool){const x=73,z=-975;g.cyl(x,0,z,30,.5,'slab','#d8c7a4',36);for(const[r,h]of[[29.5,.5],[24,.35]])for(let i=0;i<32;i++){if(i%8===0)continue;const a=i/32*TAU;g.box(x+Math.cos(a)*r,.5,z+Math.sin(a)*r,1,h+.5,TAU*r/32*.92,'plain','#c98565',a)}
  g.cyl(x,.5,z,4,1,'slab','#c98565',12);g.lathe(x,z,[[.75,1.5],[.35,62]],'plain','#dfe3e2',8);g.dome(x,62,z,.7,.8,'#e0b23a','plain',8);
  const fw=18,fh=12;for(let i=0;i<18;i++){const o=Math.sin(i*.6)*.9*(i/18)-i*.05;[['#1d8a43',0],['#fbf8ef',1],['#f08a2c',2]].forEach(([c,k])=>g.box(x+.6+i*fw/18+fw/36,49+k*fh/3+o,z+Math.sin(i*.6)*.12,fw/18+.05,fh/3,.3,'plain',c))}for(let i=0;i<10;i++){const a=i/10*TAU;g.box(x+.6+fw/2+Math.cos(a)*1.5,54.8+Math.sin(a)*1.5,z,.75,.75,.62,'plain','#22409a')}
  for(let i=0;i<8;i++){const a=i/8*TAU+.4;pool(x+Math.cos(a)*27,z+Math.sin(a)*27,9,i%2?[1,.6,.25]:[.3,.7,1])}}
export const topping=(g,b,y)=>oldTopping(g,b,y);
function stall(g,s,pool){const{x,z,col}=s;g.box(x,.5,z,2.8,1,1.4,'plain',col);g.box(x,1.5,z,3,.12,1.6,'plain','#e9dcc3');for(const a of[-1.1,1.1]){g.cyl(x+a,.02,z+.75,.42,.12,'plain','#2b2b33',8);g.box(x+a*1.18,1.6,z-.6,.09,1.5,.09,'plain','#6a5a48');g.box(x+a*1.18,1.6,z+.6,.09,1.5,.09,'plain','#6a5a48')}for(let i=0;i<6;i++)g.box(x-1.6+i*.64,3+(i%2)*.02,z,.64,.16,2.4,'plain',i%2?'#fff3dc':col,0,{bottom:true});for(let i=0;i<5;i++)g.box(x-1+i*.5,1.62,z+(i%2)*.3-.15,.34,.35,.34,'plain',['#e8b83a','#c0392b','#e9dcc3','#5e8a4a','#e8752a'][i]);g.box(x,2.7,z,.3,.3,.3,'plain','#ffd9a0',0,{seed:-1});pool(x,z,7,[1,.62,.25])}
const SITES=[...OLD_SITES,[...GATE,indiaGate],[...CANOPY,canopy],...ND_SITES,...PL_SITES,[-1680,1081,jaipur],[588,-236,baoli],[73,-975,centralPark]];
export function landmarksIn(g,c,pool){const here=(x,z)=>Math.floor(x/CH)===c.i&&Math.floor(z/CH)===c.j;for(const[x,z,f]of SITES)if(here(x,z))f(g,pool);for(const s of FOOD)if(here(s.x,s.z))stall(g,s,pool)}
export const KEEP=[...OLD_KEEP,...PL_KEEP,[...GATE,24],[...CANOPY,14],[1372,1246,26],[-1680,1081,10],[587,-236,18],[73,-975,40],[-978,1121,24],[-392,-706,13]];
export function settleFood(freeSpot,cell){for(const s of FOOD){const ok=v=>v===0||v===5;[s.x,s.z]=freeSpot(s.x,s.z,ok);hit(rect(s.x-1.7,s.z-1,s.x+1.7,s.z+1),1)}}
