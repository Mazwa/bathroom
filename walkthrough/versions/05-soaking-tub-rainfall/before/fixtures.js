import * as THREE from 'three';

export function getFixtureLayout(metersPerUnit=1){
  return {
    // Previous visible head centers, shifted to the viewer's left on the shower wall.
    showerX:[.88-.4572/metersPerUnit,1.87-.1524/metersPerUnit],
    halfWall:{left:.78-.6096/metersPerUnit,right:1.966,front:-1.425,back:-1.555,bottom:-.812,top:.66},
    wetFloor:{minX:-2.07,maxX:2.03,minZ:-3.09,maxZ:-1.46}
  };
}

export function createFixedShowerheads(metersPerUnit=1){
  const group=new THREE.Group();group.name='Fixed showerheads / no slide bars or hoses';
  const chrome=new THREE.MeshStandardMaterial({color:'#d1d6d8',metalness:.95,roughness:.22,envMapIntensity:1.2});
  const face=new THREE.MeshStandardMaterial({color:'#566267',metalness:.4,roughness:.42});
  function rod(name,a,b,r,mat=chrome){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),32),mat);mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
  for(const [index,x] of getFixtureLayout(metersPerUnit).showerX.entries()){
    const side=index===0?'Left':'Right';
    rod(`${side} wall flange`,[x,1.02,-2.962],[x,1.02,-2.940],.028);
    rod(`${side} short wall arm`,[x,1.02,-2.94],[x,1.02,-2.80],.011);
    rod(`${side} angled connector`,[x,1.02,-2.80],[x,.925,-2.77],.011);
    rod(`${side} fixed showerhead`,[x,.925,-2.78],[x,.9,-2.735],.052);
    rod(`${side} spray face`,[x,.9,-2.734],[x,.897,-2.729],.045,face);
    // Small recessed spray nozzles give the fixed head a readable face up close.
    const center=new THREE.Vector3(x,.8955,-2.726),axis=new THREE.Vector3(0,-.486,.874),basisY=new THREE.Vector3(0,.874,.486);
    for(let ring=0;ring<3;ring++){const count=ring===0?1:ring*8;for(let j=0;j<count;j++){const angle=j/count*Math.PI*2,r=ring*.014,point=center.clone().add(new THREE.Vector3(Math.cos(angle)*r,0,0)).addScaledVector(basisY,Math.sin(angle)*r);const jet=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,.002,6),chrome);jet.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis);jet.position.copy(point);jet.name='Spray nozzle';group.add(jet);}}
  }
  return group;
}
