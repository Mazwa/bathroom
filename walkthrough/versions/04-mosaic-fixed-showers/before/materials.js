import * as THREE from 'three';

export const TILE_REPEAT_METERS=[4.8768,1.8288];
export async function createStoneMaterial(metersPerUnit=1){
  const photo=await new THREE.TextureLoader().loadAsync('/walkthrough/sample-tile-texture.jpg');
  const W=3072,H=1152,tileW=384,tileH=192;
  const make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
  const albedo=make(),height=make(),roughness=make(),ac=albedo.getContext('2d'),hc=height.getContext('2d'),rc=roughness.getContext('2d');
  // A 2.4 mm grout joint, with gentle rolled tile edges rather than painted white lines.
  ac.fillStyle='#c2b8a6';ac.fillRect(0,0,W,H);hc.fillStyle='#4a4a4a';hc.fillRect(0,0,W,H);rc.fillStyle='#f5f5f5';rc.fillRect(0,0,W,H);
  let seed=1637;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let row=0;row<6;row++)for(let col=-1;col<9;col++){
    const x=col*tileW+(row%3)*tileW/3,y=row*tileH,inset=.76;
    const crop=.78+random()*.20,sx=random()*(1-crop)*photo.image.width,sy=random()*(1-crop)*photo.image.height;
    ac.save();ac.translate(x+tileW/2,y+tileH/2);if(random()>.5)ac.rotate(Math.PI);
    // Small per-tile exposure differences; no 90-degree rotations of the stone grain.
    ac.filter=`brightness(${1.10+random()*.045}) saturate(0.76)`;
    ac.drawImage(photo.image,sx,sy,photo.image.width*crop,photo.image.height*crop,-tileW/2+inset,-tileH/2+inset,tileW-inset*2,tileH-inset*2);ac.restore();
    hc.fillStyle='#929292';hc.fillRect(x+inset,y+inset,tileW-inset*2,tileH-inset*2);
    hc.fillStyle='#c0c0c0';hc.fillRect(x+inset+1.1,y+inset+1.1,tileW-inset*2-2.2,tileH-inset*2-2.2);
    const r=Math.floor(181+random()*14);rc.fillStyle=`rgb(${r},${r},${r})`;rc.fillRect(x+inset,y+inset,tileW-inset*2,tileH-inset*2);
  }
  // Microscopic surface variation is intentionally much quieter than the printed veins.
  const data=hc.getImageData(0,0,W,H),rd=rc.getImageData(0,0,W,H);
  for(let i=0;i<data.data.length;i+=4){const n=(random()-.5)*3;for(let k=0;k<3;k++){data.data[i+k]+=n;rd.data[i+k]+=n;}}
  hc.putImageData(data,0,0);rc.putImageData(rd,0,0);photo.dispose();
  function map(canvas,color=false){const t=new THREE.CanvasTexture(canvas);t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(metersPerUnit/TILE_REPEAT_METERS[0],metersPerUnit/TILE_REPEAT_METERS[1]);t.anisotropy=8;t.userData.bathroomTile=true;t.userData.repeatMeters=TILE_REPEAT_METERS;return t;}
  const material=new THREE.MeshStandardMaterial({map:map(albedo,true),bumpMap:map(height),bumpScale:.0022/metersPerUnit,roughnessMap:map(roughness),roughness:.9,metalness:0,envMapIntensity:.65,side:THREE.DoubleSide});
  material.name='Honed beige stone / 12 x 24 / one-third offset';
  // A small local ambient-occlusion approximation darkens wall/floor junctions.
  // It affects indirect light only; direct window light and moving shadows remain dynamic.
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vBathroomPosition; varying vec3 vBathroomNormal;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBathroomPosition=(modelMatrix*vec4(position,1.0)).xyz; vBathroomNormal=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader='varying vec3 vBathroomPosition; varying vec3 vBathroomNormal;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
      vec3 bp=vBathroomPosition; vec3 bn=abs(vBathroomNormal);
      float bd=bn.y>0.5 ? min(min(abs(bp.x+1.95),abs(bp.x-1.966)),abs(bp.z+2.955)) : (bn.z>0.5 ? min(abs(bp.y+0.812),min(abs(bp.x+1.95),abs(bp.x-1.966))) : min(abs(bp.y+0.812),abs(bp.z+2.955)));
      reflectedLight.indirectDiffuse *= 1.0-0.20*exp(-bd/0.12);
    `);
  };
  material.customProgramCacheKey=()=> 'bathroom-stone-contact-v1';
  return material;
}

export function updateTileScale(group,metersPerUnit){
  const textures=new Set();group.traverse(o=>{const materials=Array.isArray(o.material)?o.material:[o.material];for(const material of materials){if(!material)continue;for(const name of ['map','bumpMap','roughnessMap']){const t=material[name];if(t?.userData.bathroomTile&&!textures.has(t)){const repeat=t.userData.repeatMeters||TILE_REPEAT_METERS;t.repeat.set(metersPerUnit/repeat[0],metersPerUnit/repeat[1]);textures.add(t);}}if(material.bumpMap?.userData.bathroomTile)material.bumpScale=.0022/metersPerUnit;}});
}
