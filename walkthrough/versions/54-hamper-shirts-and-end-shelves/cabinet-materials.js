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
 // V14 vanity reference: warm ivory with delicate branching beige/gold veins.
 const w=1024,h=512,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const path=y-x*.16-15*Math.sin(x*.010)-6*Math.sin(x*.033);
  const distance=Math.abs(Math.sin(path*.026));
  const main=Math.exp(-distance*125),halo=Math.exp(-distance*26);
  const branchPath=y+x*.23+13*Math.sin(x*.017+y*.008);
  const branch=Math.exp(-Math.abs(Math.sin(branchPath*.043))*145)*(.35+.65*Math.pow(Math.sin(x*.007),2));
  const vein=main*.8+branch*.32;
  const cloud=Math.sin(x*.014+y*.011)*1.4+Math.sin(x*.037-y*.020)*.6;
  const noise=Math.sin(x*13+y*7)*.65;
  const i=(y*w+x)*4;
  data[i]=239-26*vein-4*halo+cloud+noise;
  data[i+1]=229-34*vein-5*halo+cloud+noise;
  data[i+2]=211-39*vein-6*halo+cloud+noise;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,w,h);map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
 const mat=new THREE.MeshPhysicalMaterial({map,roughness:.25,clearcoat:.3,clearcoatRoughness:.2});mat.name='V14 warm ivory quartz with fine beige-gold veining';return mat;
}
