import * as THREE from 'three';

export function createReferenceWood(){
 const w=256,h=1024,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const bend=Math.sin(y*.005)*7+Math.sin(y*.013+x*.009)*3;
  const grain=Math.sin((x+bend)*.22)*2.5+Math.sin((x+bend)*.69)*1.1+Math.sin(x*.051+Math.sin(y*.003)*1.4)*4;
  const knot=Math.sin(Math.sqrt((x-158)**2+((y-620)*.13)**2)*.28)*Math.exp(-((x-158)**2/1300+(y-620)**2/22000))*3;
  const i=(y*w+x)*4;data[i]=120+grain+knot;data[i+1]=91+grain+knot;data[i+2]=63+grain+knot;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,w,h);map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;map.wrapS=map.wrapT=THREE.RepeatWrapping;
 const material=new THREE.MeshStandardMaterial({map,roughness:.48});material.name='Reference vanity warm medium-brown wood';return material;
}
export function createReferenceQuartz(){
 const w=512,h=256,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const path=y-x*.30-26*Math.sin(x*.012)-12*Math.sin(x*.035),distance=Math.abs(Math.sin(path*.045));
  const vein=Math.exp(-distance*55)*38+Math.exp(-distance*12)*8,noise=Math.sin(x*13+y*7)*1.3;
  const i=(y*w+x)*4;data[i]=201-vein*.36+noise;data[i+1]=186-vein*.34+noise;data[i+2]=162-vein*.30+noise;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,w,h);map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
 const mat=new THREE.MeshPhysicalMaterial({map,roughness:.22,clearcoat:.35});mat.name='Warm beige quartz coordinated with floor tile';return mat;
}
