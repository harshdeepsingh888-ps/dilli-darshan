// Small helpers shared by every module.
export const TAU=Math.PI*2;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const hyp=(x,z)=>Math.sqrt(x*x+z*z);
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export function hash(a,b=0){let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function rng(seed){let s=(seed|0)||1;return()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296}}
export function inPoly(x,z,p){let c=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2){const a=p[i],b=p[i+1],u=p[j],v=p[j+1];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
export function segDist(x,z,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);return[hyp(ax+dx*t-x,az+dz*t-z),t]}
const hc=new Map();
export function hex(c){let v=hc.get(c);if(!v){const n=parseInt(c.slice(1),16);v=[n>>16,n>>8&255,n&255];hc.set(c,v)}return v}
const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const lc=new Map();
export function hexLin(c){let v=lc.get(c);if(!v){v=hex(c).map(lin);lc.set(c,v)}return v}
export const store={get(k,d){try{const v=localStorage.getItem('dilli:'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('dilli:'+k,JSON.stringify(v))}catch{}}};
