import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood} from './cabinet-materials.js';
export const CLOSET={backX:-6.02,entryX:-4.08,minZ:-1.61,maxZ:-.18,floor:-.812,top:1.50,aisleMinZ:-1.06,aisleMaxZ:-.42};
export function createFittedCloset(){
 const c=CLOSET,g=new THREE.Group();g.name='Fitted walk-in closet / vanity-matched wood';const wood=createReferenceWood(),metal=new THREE.MeshStandardMaterial({color:'#8c8b80',metalness:.92,roughness:.24}),paint=new THREE.MeshStandardMaterial({color:'#e9e6dd',roughness:.9}),dark=new THREE.MeshStandardMaterial({color:'#4b3523',roughness:.8}),hinges=[];
 function box(parent,name,size,pos,mat=wood,r=.003){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,2,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function rod(parent,name,a,b,r=.013,mat=wood){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),24),mat);m.name=name;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());parent.add(m);return m;}
 const height=c.top-c.floor;
 box(g,'Clean closet back wall',[.035,height+.15,1.47],[c.backX-.025,(c.top+c.floor)/2+.05,-.895],paint);
 for(const z of [c.minZ-.018,c.maxZ+.018])box(g,'Clean closet side wall',[1.98,height+.15,.035],[-5.05,(c.top+c.floor)/2+.05,z],paint);
 box(g,'Clean closet ceiling',[1.98,.03,1.47],[-5.05,1.64,-.895],paint);
 function cabinet(name,w,h,d,x,z,rotation=0){const m=new THREE.Group();m.name=name;m.position.set(x,c.floor,z);m.rotation.y=rotation;g.add(m);
  box(m,'Wood cabinet back',[w,h,.019],[0,h/2,-d/2]);
  for(const sign of [-1,1])box(m,'Wood cabinet side',[.023,h,d],[sign*(w/2-.0115),h/2,0]);
  for(const y of [.075,h-.015])box(m,'Wood cabinet shelf',[w-.025,.025,d],[0,y,0]);
  box(m,'Recessed wood toe kick',[w-.05,.075,d-.07],[0,.0375,.025]);
  return m;
 }
 function pull(parent,x,y,z,horizontal=false){const span=.10;rod(parent,'Matching brushed metal cabinet pull',[x-(horizontal?span/2:0),y-(horizontal?0:span/2),z],[x+(horizontal?span/2:0),y+(horizontal?0:span/2),z],.0035,metal);for(const sign of [-1,1])rod(parent,'Handle mounting',[x+(horizontal?sign*span/2:0),y+(horizontal?0:sign*span/2),z-.025],[x+(horizontal?sign*span/2:0),y+(horizontal?0:sign*span/2),z],.003,metal);}
 function door(m,name,width,bottom,h,d,center=0,sign=-1){const hinge=new THREE.Group();hinge.name=name+' hinge';hinge.position.set(center+sign*width/2,bottom,d/2+.008);m.add(hinge);box(hinge,name,[width-.004,h-.004,.022],[-sign*width/2,h/2,0]);pull(hinge,-sign*(width-.045),h*.62,.04);hinges.push({node:hinge,sign});return hinge;}
 const long=cabinet('Long-hang wardrobe',.69,height,.55,-4.495,-1.335);
 const double=cabinet('Double-hang wardrobe',.79,height,.55,-5.255,-1.335);
 for(const [m,w,type]of [[long,.69,'Long'],[double,.79,'Double']]){
  const d=.55;box(m,'Upper seasonal-storage shelf',[w-.04,.023,d-.02],[0,1.88,0]);
  door(m,'Upper wood storage door',w,1.90,height-1.90,d);
  door(m,type+' hanging wood door',w,.085,1.79,d);
  const levels=type==='Long'?[1.72]:[.87,1.72];for(const y of levels)rod(m,type+' hanging wood rod',[-w/2+.035,y,0],[w/2-.035,y,0],.014);
 }
 const shoes=cabinet('Shallow shoe cabinet',.74,height,.24,-4.52,-.30,Math.PI);
 for(let y=.12;y<1.62;y+=.235)box(shoes,'Angled wood shoe shelf',[.69,.018,.215],[0,y,0]);
 box(shoes,'Shoe cabinet upper divider',[.7,.024,.22],[0,1.88,0]);door(shoes,'Shoe storage door',.74,.085,1.79,.24);door(shoes,'Upper shoe storage door',.74,1.90,height-1.90,.24);
 const accessories=cabinet('Folded clothing and accessories',.72,height,.24,-5.28,-.30,Math.PI);
 for(let y=.30;y<1.83;y+=.31)box(accessories,'Adjustable folded-clothing shelf',[.67,.022,.22],[0,y,0]);
 door(accessories,'Folded clothing wood door',.72,.085,1.79,.24);door(accessories,'Upper accessories door',.72,1.90,height-1.90,.24);
 const back=cabinet('Back-wall drawer bank and hamper',.60,height,.32,-5.85,-.74,Math.PI/2);
 box(back,'Wood dressing counter',[.60,.025,.34],[0,.98,.012]);
 // A concealed tilt-out wood hamper below the drawers.
 door(back,'Concealed wood hamper front',.555,.09,.40,.32);
 box(back,'Wood hamper bin bottom',[.49,.018,.25],[0,.14,0]);
 for(let row=0;row<3;row++){const y=.57+row*.13;box(back,'Accessory drawer front',[.555,.122,.022],[0,y,.177]);pull(back,0,y,.215,true);}
 // Open display tray with small wooden dividers for watches, jewelry and glasses.
 box(back,'Wood jewelry tray base',[.54,.018,.28],[0,1.015,0]);
 for(const x of [-.27,-.09,.09,.27])box(back,'Jewelry tray divider',[.012,.035,.28],[x,1.04,0]);
 for(const z of [-.14,0,.14])box(back,'Jewelry tray divider',[.54,.035,.01],[0,1.04,z]);
 for(const y of [1.29,1.56,1.87])box(back,'Back-wall display shelf',[.55,.023,.28],[0,y,0]);
 door(back,'Upper back-wall wood door',.60,1.90,height-1.90,.32);
 // Small all-wood belt/scarf pegs and a retractable-style valet peg near entry.
 for(let i=0;i<4;i++)rod(g,'Wood belt and scarf peg',[-4.24,.20+i*.13,-.405],[-4.24,.20+i*.13,-.46],.012);
 rod(g,'Wood valet rod',[-4.17,.93,-1.05],[-4.17,.93,-.97],.014);
 for(const z of [-1.57,-.22])box(g,'Wood crown rail',[1.88,.055,.045],[-5.09,1.50,z]);
 const stripMat=new THREE.MeshStandardMaterial({color:'#ffe5bc',emissive:'#ffdc9b',emissiveIntensity:1.3});
 for(const z of [-1.035,-.44])box(g,'Warm integrated cabinet light',[1.48,.012,.012],[-4.90,1.35,z],stripMat,.002);
 const light=new THREE.RectAreaLight('#fff0d8',3.5,1.5,.65);light.position.set(-5.05,1.57,-.74);light.lookAt(-5.05,-.5,-.74);g.add(light);
 let open=false;g.userData.toggleDoors=()=>{open=!open;for(const h of hinges)h.node.visible=!open;return open;};g.userData.aisleWidthMeters=c.aisleMaxZ-c.aisleMinZ;g.userData.doorCount=hinges.length;
 return g;
}
