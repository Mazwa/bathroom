import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {getSpaLayout} from './fixtures.js';

export function createSoakingTub(metersPerUnit=1){
  const layout=getSpaLayout(metersPerUnit).tub,s=1/metersPerUnit;
  const group=new THREE.Group();group.name='Japanese-style soaking tub / 57 x 38 inches / 30 inches high';group.position.set(layout.x,layout.floor,layout.z);
  const white=new THREE.MeshPhysicalMaterial({color:'#f7f6f1',roughness:.24,metalness:0,clearcoat:.4,clearcoatRoughness:.25,envMapIntensity:.75});
  const chrome=new THREE.MeshStandardMaterial({color:'#bfc6c9',metalness:.95,roughness:.24});
  const w=layout.width,l=layout.length,h=layout.height;
  // The profile travels up the exterior, over the rolled rim and down the hollow interior.
  const rings=[
    [.87*w,.90*l,.025*s],[.91*w,.93*l,.045*s],[.97*w,.98*l,.18*s],
    [w,l,h-.045*s],[w,l,h-.016*s],[w-.012*s,l-.012*s,h-.003*s],
    [w-.045*s,l-.045*s,h],[w-.083*s,l-.083*s,h-.006*s],
    [w-.108*s,l-.108*s,h-.025*s],[w-.12*s,l-.12*s,h-.07*s],
    [w-.18*s,l-.19*s,.22*s],[w-.23*s,l-.25*s,.16*s],
    [w-.28*s,l-.30*s,.145*s]
  ];
  const segments=128,positions=[],indices=[];
  const signed=(n)=>Math.sign(n)*Math.sqrt(Math.abs(n));
  for(const [rw,rl,y]of rings)for(let j=0;j<=segments;j++){const theta=j/segments*Math.PI*2;positions.push(rw/2*signed(Math.cos(theta)),y,rl/2*signed(Math.sin(theta)));}
  for(let row=0;row<rings.length-1;row++)for(let j=0;j<segments;j++){const a=row*(segments+1)+j,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1);}
  const center=positions.length/3;positions.push(0,.145*s,0);const last=(rings.length-1)*(segments+1);
  for(let j=0;j<segments;j++)indices.push(last+j,center,last+j+1);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  // Weld the normals across the parameter seam without changing the exact outer footprint.
  const normals=geometry.attributes.normal;for(let row=0;row<rings.length;row++){const a=row*(segments+1),b=a+segments;const n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);}
  const shell=new THREE.Mesh(geometry,white);shell.name='Hollow freestanding soaking tub shell';shell.castShadow=shell.receiveShadow=true;group.add(shell);
  const seat=new THREE.Mesh(new RoundedBoxGeometry(w-.30*s,.15*s,.25*s,4,.035*s),white);seat.position.set(0,.215*s,-l/2+.27*s);seat.name='Integrated soaking seat';seat.castShadow=seat.receiveShadow=true;group.add(seat);
  const foot=new THREE.Mesh(new RoundedBoxGeometry(w*.72,.03*s,l*.78,3,.01*s),white);foot.position.y=.015*s;foot.name='Recessed floor-contact base';foot.castShadow=foot.receiveShadow=true;group.add(foot);
  const drain=new THREE.Mesh(new THREE.CylinderGeometry(.022*s,.022*s,.003*s,40),chrome);drain.position.set(0,.147*s,l*.21);drain.name='Interior drain';group.add(drain);
  group.userData.dimensionsMeters={length:1.4478,width:.9652,height:.762};group.userData.rotatedFromOriginalDegrees=90;
  return group;
}

export function createCleanTubCeiling(){
  const c=getSpaLayout().ceiling,mesh=new THREE.Mesh(new THREE.PlaneGeometry(c.maxX-c.minX,c.maxZ-c.minZ),new THREE.MeshStandardMaterial({color:'#f3f0e9',roughness:.92,side:THREE.DoubleSide}));
  mesh.name='Clean plaster ceiling above former tub / old bars removed';mesh.rotation.x=Math.PI/2;mesh.position.set((c.minX+c.maxX)/2,c.y,(c.minZ+c.maxZ)/2);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}
