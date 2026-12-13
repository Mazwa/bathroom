import * as THREE from 'three';
export const MOKLEBA_TUB={length:47.25*.0254,width:27.55*.0254,height:25.98*.0254,baseLength:40.95*.0254,baseWidth:22.3*.0254,basinLength:37.4*.0254,basinWidth:17.32*.0254,interiorDepth:20.47*.0254,drainFromEnd:9.64*.0254,model:'BTHDEB67270'};

export function getFixtureLayout(metersPerUnit=1){
  return {
    // Previous visible head centers, shifted to the viewer's left on the shower wall.
    showerX:[.88-.4572/metersPerUnit,1.87-.1524/metersPerUnit],
    sideArmY:-.812+2.0574/metersPerUnit, // Wall pipe centerline: 81 inches above finished floor.
    halfWall:{left:.78-.6096/metersPerUnit,right:1.966,front:-1.425,back:-1.555,bottom:-.812,top:.622},
    wetFloor:{minX:-2.07,maxX:2.03,minZ:-3.09,maxZ:-1.46}
  };
}

export function getSideHeadPose(index,metersPerUnit=1){
  const layout=getFixtureLayout(metersPerUnit),x=index===2?(layout.showerX[0]+layout.showerX[1])/2:layout.showerX[index],armY=index===2?-.812+(2.1336-.16)/metersPerUnit:layout.sideArmY,center=new THREE.Vector3(x,armY-.1075/metersPerUnit,-2.7575);
  const direction=new THREE.Vector3(0,-.486,.874).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),(index===2?0:index===0?1:-1)*THREE.MathUtils.degToRad(12));
  const basisX=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize(),basisY=new THREE.Vector3().crossVectors(direction,basisX).normalize();
  return {center,direction,basisX,basisY,outlet:center.clone().addScaledVector(direction,.0315)};
}

export function getSpaLayout(metersPerUnit=1){
  const base=getFixtureLayout(metersPerUnit),floor=-.812,s=1/metersPerUnit;
  const centerX=(base.showerX[0]+base.showerX[1])/2;
  const width=MOKLEBA_TUB.width*s,length=MOKLEBA_TUB.length*s,gap=.05*s;
  return {floor,centerX,rainfall:{x:centerX,y:floor+2.1336*s,z:-2.47,radius:.1524*s},
    sprays:[.6096,.9144].map(height=>({x:centerX,y:floor+height*s,z:base.halfWall.back-.021*s,height})),
    tub:{width,length,height:MOKLEBA_TUB.height*s,x:-1.95+gap+width/2,z:-2.955+gap+length/2,floor},
    ceiling:{minX:-2.15,maxX:-.20,minZ:-3.10,maxZ:-1.35,y:1.59}};
}

export function createSpaFixtures(metersPerUnit=1){
  const group=new THREE.Group();group.name='Center rainfall head and opposing body sprays';const layout=getSpaLayout(metersPerUnit),s=1/metersPerUnit;
  const chrome=new THREE.MeshStandardMaterial({color:'#d1d6d8',metalness:.95,roughness:.2,envMapIntensity:1.2});
  const dark=new THREE.MeshStandardMaterial({color:'#596365',metalness:.4,roughness:.42});
  function cylinder(name,a,b,r,mat=chrome){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),64),mat);mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
  const r=layout.rainfall;
  cylinder('Rainfall wall flange',[r.x,r.y+.075*s,-2.962],[r.x,r.y+.075*s,-2.94],.03*s);
  cylinder('Rainfall horizontal wall arm',[r.x,r.y+.075*s,-2.94],[r.x,r.y+.075*s,r.z],.012*s);
  cylinder('Rainfall drop connection',[r.x,r.y+.075*s,r.z],[r.x,r.y+.012*s,r.z],.012*s);
  cylinder('Center rainfall showerhead',[r.x,r.y+.009*s,r.z],[r.x,r.y-.009*s,r.z],r.radius);
  cylinder('Rainfall spray plate',[r.x,r.y-.009*s,r.z],[r.x,r.y-.012*s,r.z],r.radius-.006*s,dark);
  for(let ix=-6;ix<=6;ix++)for(let iz=-6;iz<=6;iz++){const dx=ix*.022*s,dz=iz*.022*s;if(dx*dx+dz*dz>(r.radius-.015*s)**2)continue;cylinder('Rainfall nozzle',[r.x+dx,r.y-.013*s,r.z+dz],[r.x+dx,r.y-.015*s,r.z+dz],.0017*s);}
  for(const p of layout.sprays){
    const name=`Body spray ${Math.round(p.height/.0254)} inches above floor`;
    cylinder(name+' flange',[p.x,p.y,p.z+.020*s],[p.x,p.y,p.z+.006*s],.043*s);
    const body=cylinder(name,[p.x,p.y,p.z+.006*s],[p.x,p.y,p.z-.016*s],.035*s);body.userData.heightAboveFloorMeters=p.height;body.userData.center=[p.x,p.y,p.z];
    cylinder(name+' face',[p.x,p.y,p.z-.016*s],[p.x,p.y,p.z-.019*s],.029*s,dark);
    for(let a=0;a<8;a++){const theta=a*Math.PI/4;cylinder('Body spray nozzle',[p.x+Math.cos(theta)*.017*s,p.y+Math.sin(theta)*.017*s,p.z-.019*s],[p.x+Math.cos(theta)*.017*s,p.y+Math.sin(theta)*.017*s,p.z-.021*s],.0015*s);}
  }
  return group;
}

export function createFixedShowerheads(metersPerUnit=1){
  const group=new THREE.Group();group.name='Fixed showerheads / no slide bars or hoses';
  const chrome=new THREE.MeshStandardMaterial({color:'#d1d6d8',metalness:.95,roughness:.22,envMapIntensity:1.2});
  const face=new THREE.MeshStandardMaterial({color:'#566267',metalness:.4,roughness:.42});
  function rod(name,a,b,r,mat=chrome){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),32),mat);mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
  for(const index of [0,1,2]){
    const xs=getFixtureLayout(metersPerUnit).showerX,x=index===2?(xs[0]+xs[1])/2:xs[index];
    const side=index===2?'Center':index===0?'Left':'Right',armY=index===2?getSpaLayout(metersPerUnit).rainfall.y-.16/metersPerUnit:getFixtureLayout(metersPerUnit).sideArmY;
    rod(`${side} wall flange`,[x,armY,-2.962],[x,armY,-2.940],.028);
    rod(`${side} short wall arm`,[x,armY,-2.94],[x,armY,-2.80],.011);
    const pose=getSideHeadPose(index,metersPerUnit),point=t=>pose.center.clone().addScaledVector(pose.direction,t).toArray();
    rod(`${side} angled connector`,[x,armY,-2.80],point(-.0257),.011);
    const head=rod(`${side} fixed showerhead`,point(-.0257),point(.0257),.052);head.userData.inwardAngleDegrees=index===2?0:12;
    rod(`${side} spray face`,point(.027),point(.0315),.045,face);
    // Small recessed spray nozzles give the fixed head a readable face up close.
    for(let ring=0;ring<3;ring++){const count=ring===0?1:ring*8;for(let j=0;j<count;j++){const angle=j/count*Math.PI*2,r=ring*.014,point=pose.outlet.clone().addScaledVector(pose.basisX,Math.cos(angle)*r).addScaledVector(pose.basisY,Math.sin(angle)*r);const jet=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,.002,6),chrome);jet.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),pose.direction);jet.position.copy(point);jet.name='Spray nozzle';group.add(jet);}}
  }
  return group;
}

// The shower-facing edge and aisle end of the former towel wall establish the threshold.
export const ENTRY_FLOOR_TRANSITION={z:-.3375,toiletEdgeX:-.39,aisleEdgeX:.77};
export function getEntryFloorOutline(){const t=ENTRY_FLOOR_TRANSITION;return [[-2.08,-1.46],[t.aisleEdgeX,-1.46],[t.aisleEdgeX,t.z],[t.toiletEdgeX,t.z],[t.toiletEdgeX,1.72],[-2.08,1.72]];}
