// Where to stand to see each place at its best.
// name: [centre x, centre z, height to look at, half width, distance, camera bearing in degrees (0 south, 90 east), climb in degrees]
import {CH,chunk} from './world.js';
import {hyp,inPoly} from './util.js';
import {GATE,CANOPY,P} from './indiagate.js';
import {PL_VIEWS} from './places.js';
export const VIEWS={
 'Red Fort':[1930,-3535,15,34,128,-52,15],
 'Jama Masjid':[1405,-2957,15,62,150,72,21],
 'Chandni Chowk':[1110,-3575,4,8,74,87,15],
 'Lal Jain Mandir':[1672,-3517,15,20,86,158,13],
 'Gurudwara Sis Ganj Sahib':[1311,-3541,12,36,108,158,17],
 'Fatehpuri Masjid':[355,-3620,9,36,92,78,18],
 'Town Hall':[832,-3655,11,40,118,18,10],
 'Old Delhi Station':[855,-4090,10,60,150,12,16],
 'India Gate':[...GATE,17,24,128,-92.7,9],
 'Netaji Canopy':[...P(122,15.5),9,70,196,87.3,21],
 'Connaught Place':[52,-1128,9,46,132,24,12],
 'Rashtrapati Bhavan':[-1872,1071,21,72,190,84,10],
 'Jantar Mantar':[-234,-332,8,34,84,-58,19],
 'Agrasen ki Baoli':[587.5,-248,-3,15,48,0,27],
 'Gurudwara Bangla Sahib':[-978,-262,14,30,104,-112,13],
 'National War Memorial':[1372,1246,4,36,92,-62,24],
 'Samvidhan Sadan':[-1057,755,10,90,215,30,19],
 'New Parliament House':[-858,762,12,85,205,40,21],
 'North Block':[-1280,1000,19,60,165,14,12],
 'South Block':[-1292,1200,19,60,165,166,12],
 'Vijay Chowk':[-985,1121,10,56,150,84,13],
 'Hanuman Mandir':[-392,-706,14,15,58,-137,12],
 'Sacred Heart Cathedral':[-1190,-520,16,28,104,14,12],
 'Supreme Court':[1980,205,16,56,150,-12,13],
 'Bharat Mandapam':[2268,532,15,86,232,-38,14],
 'Purana Qila':[2273,1682,11,30,92,-60,9],
 'National Museum':[10,1348,9,50,140,-78,15],
 'New Delhi Station':[12,-2105,9,46,120,-70,14],
 ...PL_VIEWS,
};
// tallest building over a spot
function roof(x,z){let h=0;for(const b of chunk(Math.floor(x/CH),Math.floor(z/CH)).hit)if(b.h>h&&x>b.b[0]&&x<b.b[2]&&z>b.b[1]&&z<b.b[3]&&inPoly(x,z,b.p))h=b.h;return h}
// the lowest climb, from the one asked for, that sees over the houses in front
export function climb(v,el){const s=Math.sin(v.a),c=Math.cos(v.a);for(let e=el;e<1.05;e+=.05){const H=v.y+Math.sin(e)*v.d,D=Math.cos(e)*v.d;let ok=true;for(let t=0;t<=1&&ok;t+=.09){const q=D+(v.R-D)*t,y=H+(v.y*.5-H)*t*(1-v.R/v.d*.3);if(D<=v.R)break;if(roof(v.x+s*q,v.z+c*q)+(t<.1?5:.5)>y)ok=false}if(ok)return e}return 1.05}
export const viewOf=(p,o={})=>{const q=VIEWS[p.name]||[p.x,p.z,10,p.r*.5,Math.max(70,p.r*1.6),40,20];return{p,x:q[0],z:q[1],y:q[2],R:q[3],d0:q[4],d:q[4],a:q[5]*Math.PI/180,e:q[6]*Math.PI/180,zoom:1,t:0,...o}};
