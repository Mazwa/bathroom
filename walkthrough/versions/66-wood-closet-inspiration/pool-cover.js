import * as THREE from 'three';
// Apply only to the remodel clone; retain the cover's scanned folds and baked shading.
export function recolorPoolCover(scan){
 let triangles=0;
 scan.traverse(o=>{if(!o.isMesh)return;
  const source=o.geometry,g=source.index?source.toNonIndexed():source.clone(),p=g.attributes.position,mask=new Float32Array(p.count);
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),normal=new THREE.Vector3();let count=0;
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);normal.crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3;
   if(x>1.12&&x<3.95&&z>-1.16&&z<3.14&&y>-.41&&y<-.20&&Math.abs(normal.y)>.35){mask.fill(1,i,i+3);count++;}
  }
  if(!count){g.dispose();return;}triangles+=count;g.setAttribute('poolCoverMask',new THREE.BufferAttribute(mask,1));o.geometry=g;
  const originals=Array.isArray(o.material)?o.material:[o.material];
  const materials=originals.map(m=>{const mat=m.clone();mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float poolCoverMask; varying float vPoolCoverMask;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPoolCoverMask=poolCoverMask;');
   shader.fragmentShader='varying float vPoolCoverMask;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat coverShade=clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))/0.58,0.0,1.35);\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.0452,0.2664,0.5089)*coverShade,vPoolCoverMask);');
  };mat.customProgramCacheKey=()=> 'blue-pool-cover-v1';return mat;});
  o.material=Array.isArray(o.material)?materials:materials[0];
 });scan.userData.bluePoolCoverTriangles=triangles;return triangles;
}
