import {createTrueOfuroTub} from './true-ofuro-tub.js';
import {createOfuroNanoTub} from './ofuro-nano-tub.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {getSpaLayout,MOKLEBA_TUB} from './fixtures.js';

export function createSoakingTub(metersPerUnit=1,option=1){
 if(option===7)return createTrueOfuroTub(metersPerUnit);
 if(option===6)return createOfuroNanoTub(metersPerUnit);
 const s=1/metersPerUnit,spec=option===5?{...MOKLEBA_TUB,length:MOKLEBA_TUB.length+5*.0254,width:MOKLEBA_TUB.width+4*.0254,baseLength:MOKLEBA_TUB.baseLength+5*.0254,baseWidth:MOKLEBA_TUB.baseWidth+4*.0254,basinLength:MOKLEBA_TUB.basinLength+5*.0254,basinWidth:MOKLEBA_TUB.basinWidth+4*.0254}:MOKLEBA_TUB;
 const layout={...getSpaLayout(metersPerUnit).tub,width:spec.width*s,length:spec.length*s};
 const angle=(option===1||option===3||option===5)?0:option===4?Math.PI*7/4:Math.PI/2;
 const footprintX=Math.abs(Math.cos(angle))*layout.width+Math.abs(Math.sin(angle))*layout.length,footprintZ=Math.abs(Math.cos(angle))*layout.length+Math.abs(Math.sin(angle))*layout.width;
 layout.x=-1.95+.05*s+footprintX/2;layout.z=-2.955+.05*s+footprintZ/2;
 if(option===3)layout.x+=7*.0254*s;
 const group=new THREE.Group();group.name='Mokleba BTHDEB67270 / 47.25 x 27.55 x 25.98 inches';group.position.set(layout.x,layout.floor,layout.z);group.rotation.y=angle;group.userData.tubOption=option;if(option!==1)group.name='Tub option '+option+' / '+(option===3?'current tub shifted 7 inches right':option===4?'current tub across corner between walls':'current tub rotated 90 degrees');
 if(option===5)group.name='Tub 5 / oval 52.25 x 31.55 inches, lengthwise as Tub 1';
 const white=new THREE.MeshPhysicalMaterial({color:'#fbfbf8',roughness:.16,metalness:0,clearcoat:.48,clearcoatRoughness:.16,envMapIntensity:.85});
 const chrome=new THREE.MeshStandardMaterial({color:'#c9d0d3',metalness:.97,roughness:.17});
 chrome.userData.bathHardware=true;
 const dark=new THREE.MeshStandardMaterial({color:'#293238',roughness:.44});
 const w=layout.width,l=layout.length,h=layout.height,bw=spec.baseWidth*s,bl=spec.baseLength*s,fw=spec.basinWidth*s,fl=spec.basinLength*s,fy=h-spec.interiorDepth*s;
 // Profile follows outer taper, thin softened rim and sloped seatless basin into a flat floor.
 const rings=[
  [bw,bl,.006*s,.072*s],[bw+.004*s,bl+.004*s,.025*s,.073*s],
  [bw+.035*s,bl+.035*s,.17*s,.080*s],
  [w-.010*s,l-.010*s,h-.035*s,.105*s],
  [w,l,h-.006*s,.108*s],[w-.005*s,l-.005*s,h,.107*s],
  [w-.027*s,l-.027*s,h-.002*s,.098*s],[w-.041*s,l-.041*s,h-.008*s,.092*s],
  [w-.048*s,l-.048*s,h-.033*s,.09*s],
  [fw+.065*s,fl+.055*s,fy+.075*s,.073*s],
  [fw+.020*s,fl+.018*s,fy+.018*s,.060*s],
  [fw,fl,fy,.054*s],[fw-.025*s,fl-.025*s,fy,.050*s]
 ];
 const segments=128,positions=[],indices=[];
 function roundedPoint(rw,rl,r,j){const t=j/segments*4,k=Math.min(3,Math.floor(t)),a=(k+(t-k))*Math.PI/2;const centers=[[rw/2-r,rl/2-r],[-rw/2+r,rl/2-r],[-rw/2+r,-rl/2+r],[rw/2-r,-rl/2+r]];const c=centers[k];return [c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];}
 for(const [rw,rl,y,r]of rings)for(let j=0;j<=segments;j++){const a=j/segments*Math.PI*2;const [x,z]=option===5?[rw/2*Math.cos(a),rl/2*Math.sin(a)]:roundedPoint(rw,rl,r,j===segments?0:j);positions.push(x,y,z);}
 for(let row=0;row<rings.length-1;row++)for(let j=0;j<segments;j++){const a=row*(segments+1)+j,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const center=positions.length/3;positions.push(0,fy,0);const last=(rings.length-1)*(segments+1);for(let j=0;j<segments;j++)indices.push(last+j,center,last+j+1);
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const normals=geometry.attributes.normal;for(let row=0;row<rings.length;row++){const a=row*(segments+1),b=a+segments;const n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);}
 const shell=new THREE.Mesh(geometry,white);shell.name='Hollow freestanding soaking tub shell';shell.castShadow=shell.receiveShadow=true;group.add(shell);
 const baseGeometry=option===5?new THREE.CylinderGeometry(1,1,.015*s,96):new RoundedBoxGeometry(bw-.035*s,.015*s,bl-.035*s,3,.006*s);
 if(option===5)baseGeometry.scale((bw-.035*s)/2,1,(bl-.035*s)/2);
 const base=new THREE.Mesh(baseGeometry,white);base.name='Concealed flatbottom support';base.position.y=.0075*s;base.castShadow=base.receiveShadow=true;group.add(base);
 const drainZ=l/2-spec.drainFromEnd*s;
 const drain=new THREE.Mesh(new THREE.CylinderGeometry(.0264*s,.0264*s,.004*s,48),chrome);drain.position.set(0,fy+.0025*s,drainZ);drain.name='Right-end chrome pop-up drain';group.add(drain);
 const plug=new THREE.Mesh(new THREE.CylinderGeometry(.0225*s,.0225*s,.002*s,48),chrome);plug.position.set(0,fy+.005*s,drainZ);plug.name='Chrome drain stopper';group.add(plug);
 // Slot in the short-end interior wall, represented by a dark recess within a thin chrome surround.
 const oy=h-.087*s,oz=l/2-.034*s;
 const rim=new THREE.Mesh(new RoundedBoxGeometry(.114*s,.011*s,.004*s,3,.003*s),chrome);rim.position.set(0,oy,oz);rim.rotation.x=-.12;rim.name='Chrome slotted overflow trim';group.add(rim);
 const slot=new THREE.Mesh(new RoundedBoxGeometry(.103*s,.004*s,.001*s,3,.001*s),dark);slot.position.set(0,oy,oz-.003*s);slot.name='Dark recessed overflow slot';group.add(slot);
 group.userData.dimensionsMeters={length:spec.length,width:spec.width,height:spec.height};group.userData.rotatedFromOriginalDegrees=90;group.userData.seatless=true;group.userData.model=spec.model;group.userData.reference='https://www.homedepot.com/p/325888420';
 if(option===5){group.userData.model='Oval concept';group.userData.shape='oval';delete group.userData.reference;}
 if(option===4){group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group,true);group.position.x+=-1.95+.05*s-bounds.min.x;group.position.z+=-2.955+.05*s-bounds.min.z;}
 return group;
}
export function createCleanTubCeiling(){
 const c=getSpaLayout().ceiling,mesh=new THREE.Mesh(new THREE.PlaneGeometry(c.maxX-c.minX,c.maxZ-c.minZ),new THREE.MeshStandardMaterial({color:'#f3f0e9',roughness:.92,side:THREE.DoubleSide}));
 mesh.name='Clean plaster ceiling above former tub / old bars removed';mesh.rotation.x=Math.PI/2;mesh.position.set((c.minX+c.maxX)/2,c.y,(c.minZ+c.maxZ)/2);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}

export function createTubOptions(metersPerUnit=1){
 const g=new THREE.Group();g.name='Selectable tub options';
 for(let option=1;option<=7;option++)g.add(createSoakingTub(metersPerUnit,option));
 g.userData.select=option=>{const selected=[1,2,3,4,5,6,7].includes(Number(option))?Number(option):1;for(const tub of g.children)tub.visible=tub.userData.tubOption===selected;g.userData.selected=selected;};
 g.userData.select(1);return g;
}
