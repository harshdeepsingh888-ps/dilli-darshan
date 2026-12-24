// Life above the streets: pigeons circling in flocks, black kites gliding higher up, and paper kites over the old city.
import * as THREE from 'three';
import {R,U} from './render.js';
import {CP} from './world.js';
import {hash,TAU,smooth} from './util.js';
const NB=190,NK=9,SEG=9;let birds,phase,patang,strings,sp;
const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3(),s=new THREE.Vector3(),col=new THREE.Color();
export function initAir(){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.42,0,0,-.42,.95,0,-.16, 0,0,-.42,0,0,.42,-.95,0,-.16, 0,0,-.3,.16,0,-.75,-.16,0,-.75]),3));phase=new THREE.InstancedBufferAttribute(new Float32Array(NB*2),2);g.setAttribute('aP',phase);
  const bm=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});bm.onBeforeCompile=k=>{k.uniforms.uTime=U.uTime;k.vertexShader='attribute vec2 aP;uniform float uTime;\n'+k.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=abs(position.x)*(aP.y>.5?sin(uTime*13.+aP.x)*.75+.1:.22+sin(uTime*.9+aP.x)*.08);')};
  birds=new THREE.InstancedMesh(g,bm,NB);birds.frustumCulled=false;birds.castShadow=true;birds.count=0;for(let i=0;i<NB;i++)birds.setColorAt(i,col.set('#777'));
  const k=new THREE.BufferGeometry(),P=[0,1.15,0,-1,.1,0,0,-1.05,0, 0,1.15,0,0,-1.05,0,1,.1,0, 0,-.8,0,-.34,-1.5,0,.34,-1.5,0];k.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));k.setAttribute('color',new THREE.BufferAttribute(new Float32Array([...Array(9).fill(1),...Array(9).fill(.62),...Array(9).fill(.4)]),3));
  patang=new THREE.InstancedMesh(k,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}),NK);patang.frustumCulled=false;patang.count=0;for(let i=0;i<NK;i++)patang.setColorAt(i,col.set('#fff'));
  const l=new THREE.BufferGeometry();sp=new THREE.BufferAttribute(new Float32Array(NK*SEG*6),3);l.setAttribute('position',sp);strings=new THREE.LineSegments(l,new THREE.LineBasicMaterial({color:'#d8d2c4'}));strings.frustumCulled=false;R.above.add(birds,patang,strings)}
const HUES=['#e8322f','#f7bd2c','#2f8fe0','#e83f9a','#3fb55a','#f47a1e','#8a4fd0'];
const HOME=[[1552,-3560],[1413,-2940],[1026,1240],CP,[-1010,-212]]; // the squares everybody visits always have their pigeons
const PIG=['#6f7685','#8b93a3','#5a6070','#c9ccd2'];
// Everything hangs on fixed squares of the map, so flocks and kites stay where they were when you come back.
export function drawAir(px,pz){if(!birds)return;const t=R.post.uniforms.uWind.value,h=R.hour,day=smooth(5.6,6.4,h)*(1-smooth(18.4,19.2,h)),out=day>.4&&R.rain<.35;let n=0,kn=0;
  if(out){for(const[x,z]of HOME)if(Math.abs(x-px)<160&&Math.abs(z-pz)<160)for(let b=0;b<9;b++){const f=hash(b,x|0),o=t*.5-b*.1-f*.15,r=11+(f-.5)*5+Math.sin(t*.4+b)*1.5;put(n,x+Math.cos(o)*r+Math.sin(t*.1)*7,15+Math.sin(o*2)*2.2+f*3,z+Math.sin(o)*r*.8,Math.atan2(-Math.sin(o),Math.cos(o)*.8),-.35,1.1,PIG[(f*4)|0],f*TAU,Math.sin(t*.6+f*9)>-.55?1:0);n++}const S=72,I=Math.round(px/S),J=Math.round(pz/S);
    for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++){const a=hash(i*3+11,j*5+7);
      if(a<.8){const cx=(i+hash(i,j)-.5)*S,cz=(j+hash(j,i+4)-.5)*S,r0=8+hash(i+2,j)*9,y0=15+hash(i,j+9)*8,w=(.42+hash(i+5,j)*.2)*(a<.4?1:-1),c=5+(hash(i+1,j+3)*5|0);
        for(let b=0;b<c&&n<NB;b++){const f=hash(i*7+b,j*3),o=t*w-b*.075*Math.sign(w)-f*.12,r=r0+(hash(b,i+j)-.5)*6+Math.sin(t*.5+b)*1.2,x=cx+Math.cos(o)*r+Math.sin(t*.09+a*9)*16,z=cz+Math.sin(o)*r*.8+Math.cos(t*.07+a*7)*16,y=y0+Math.sin(o*2+a*9)*2.6+(f-.5)*3;
          put(n,x,y,z,Math.atan2(-Math.sin(o)*Math.sign(w),Math.cos(o)*.8*Math.sign(w)),-.35*Math.sign(w),.95,PIG[(f*4)|0],f*TAU,Math.sin(t*.6+f*9)>-.55?1:0);n++}}
      else if(a>.88&&n<NB){const o=t*.17*(a>.94?1:-1)+a*40,r=26+a*20,cx=i*S,cz=j*S,g=a>.94?1:-1;put(n,cx+Math.cos(o)*r,36+Math.sin(t*.2+a*9)*4,cz+Math.sin(o)*r,Math.atan2(-Math.sin(o)*g,Math.cos(o)*g),-.28*g,1.9,'#4a3426',a*50,0);n++}}
    // paper kites, flown from rooftops in the old city
    const old=pz<-1900,K=95,A=Math.round(px/K),B=Math.round(pz/K);if(old)for(let i=A-1;i<=A+1;i++)for(let j=B-1;j<=B+1;j++){const a=hash(i*13+5,j*17+3);if(a>.62||kn>=NK)continue;const bx=(i+hash(i,j+21)-.5)*K,bz=(j+hash(i+21,j)-.5)*K,y=33+a*22,x=bx+20+a*14+Math.sin(t*.45+a*20)*6+Math.sin(t*1.3+a*9)*1.6,z=bz+9+Math.cos(t*.37+a*30)*5,yy=y+Math.sin(t*.8+a*17)*2.4;
      q.copy(R.cam.quaternion);e.set(0,0,Math.sin(t*1.7+a*20)*.38+.15);q.multiply(new THREE.Quaternion().setFromEuler(e));patang.setMatrixAt(kn,m.compose(v.set(x,yy,z),q,s.setScalar(near(x,yy,z,24)?0:1.6)));patang.setColorAt(kn,col.set(HUES[(a*97|0)%HUES.length]));
      for(let k=0;k<SEG;k++)for(const u of[0,1]){const f=(k+u)/SEG,o=(kn*SEG*2+k*2+u)*3;sp.array[o]=bx+(x-bx)*f;sp.array[o+1]=9+(yy-9)*f-Math.sin(f*Math.PI)*4;sp.array[o+2]=bz+(z-bz)*f}kn++}}
  birds.count=n;patang.count=kn;strings.geometry.setDrawRange(0,kn*SEG*2);strings.visible=kn>0;if(n){birds.instanceMatrix.needsUpdate=birds.instanceColor.needsUpdate=phase.needsUpdate=true}if(kn){patang.instanceMatrix.needsUpdate=patang.instanceColor.needsUpdate=sp.needsUpdate=true}}
const near=(x,y,z,d)=>R.street&&R.cam.position.distanceToSquared(v.set(x,y,z))<d*d; // nothing flies right into the lens
function put(i,x,y,z,yaw,roll,k,c,ph,flap){if(near(x,y,z,13+k*9))k=0;q.setFromEuler(e.set(0,yaw,roll));birds.setMatrixAt(i,m.compose(v.set(x,y,z),q,s.setScalar(k)));birds.setColorAt(i,col.set(c));phase.setXY(i,ph,flap)}
