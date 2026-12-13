import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const CABINET={left:-2.025,right:-1.305,back:1.755,front:1.275,floor:-.812,counterTop:.0516};
export function createToiletCabinet(){
  const c=CABINET,group=new THREE.Group();group.name='Toilet room / lower cabinet, quartz and floating shelves';
  const pixels=new Uint8Array(128*512*4);for(let y=0;y<512;y++)for(let x=0;x<128;x++){const n=Math.sin(x*.33+Math.sin(y*.012)*1.2)*3+Math.sin(x*.82+y*.006)*1.4,i=(y*128+x)*4;pixels[i]=184+n;pixels[i+1]=143+n;pixels[i+2]=96+n;pixels[i+3]=255;}
  const texture=new THREE.DataTexture(pixels,128,512);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
  const oak=new THREE.MeshStandardMaterial({map:texture,roughness:.55}),paint=new THREE.MeshStandardMaterial({color:'#e9e8e0',roughness:.88}),metal=new THREE.MeshStandardMaterial({color:'#c8ccce',metalness:.9,roughness:.27});
  const qdata=new Uint8Array(512*256*4);for(let y=0;y<256;y++)for(let x=0;x<512;x++){const wave=Math.sin(x*.012+y*.009)+Math.sin(x*.006-y*.023)*.45;const vein=Math.pow(Math.max(0,1-Math.abs(wave-.38)*13),3)*11;const i=(y*512+x)*4;qdata[i]=239-vein;qdata[i+1]=238-vein;qdata[i+2]=233-vein;qdata[i+3]=255;}
  const qt=new THREE.DataTexture(qdata,512,256);qt.colorSpace=THREE.SRGBColorSpace;qt.needsUpdate=true;
  const quartz=new THREE.MeshPhysicalMaterial({map:qt,roughness:.25,clearcoat:.3,clearcoatRoughness:.3});
  function box(name,size,pos,mat,r=.008){const mesh=new THREE.Mesh(new RoundedBoxGeometry(...size,3,r),mat);mesh.position.set(...pos);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
  const x=(c.left+c.right)/2,w=c.right-c.left,d=c.back-c.front,top=c.counterTop-.028;
  box('Repaired painted alcove back',[w+.06,2.45,.025],[x,.405,1.785],paint,.002);
  for(const side of [-1,1])box('Repaired painted alcove side',[.026,2.45,.80],[side===-1?c.left-.028:c.right+.028,.405,1.39],paint,.002);
  box('Repaired painted alcove ceiling',[w+.06,.026,.80],[x,1.643,1.39],paint,.002);
  box('Cabinet carcass',[w,top-c.floor-.07,d],[x,(top+c.floor+.07)/2,(c.back+c.front)/2],oak);
  box('Recessed cabinet toe kick',[w-.08,.075,d-.07],[x,c.floor+.0375,(c.back+c.front)/2+.03],oak);
  for(const side of [-1,1]){
    const dw=(w-.018)/2,dx=x+side*(dw/2+.003),dh=top-c.floor-.10,dy=(top+c.floor+.07)/2;
    box('Shaker cabinet door',[dw,dh,.023],[dx,dy,c.front-.012],oak,.005);
    box('Recessed door panel',[dw-.07,dh-.085,.010],[dx,dy,c.front-.027],oak,.003);
    const pull=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.10,16),metal);pull.position.set(dx-side*.075,top-.13,c.front-.055);pull.name='Brushed metal cabinet pull';group.add(pull);
  }
  box('White quartz countertop',[w+.035,.028,d+.045],[x,c.counterTop-.014,(c.front+c.back)/2-.008],quartz,.007);
  box('Quartz backsplash',[w+.035,.075,.018],[x,c.counterTop+.0375,c.back-.006],quartz,.004);
  for(const y of [.38,.70,1.02])box('Floating oak shelf',[w,.035,.31],[x,y,c.back-.155],oak,.006);
  const light=new THREE.RectAreaLight('#fff1dd',3.0,.65,.55);light.name='Toilet alcove light';light.position.set(-1.65,1.45,.65);light.lookAt(-1.66,.10,1.5);group.add(light);
  return group;
}
