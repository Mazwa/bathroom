import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood} from './cabinet-materials.js';
// Inspired by the second, wood-finished closet on Bella Domicile's custom closet page.
export function addWoodInspiredCloset(room,c){
 const wood=createReferenceWood();wood.name='Warm walnut inspired closet wood';wood.roughness=.4;
 const inset=wood.clone();inset.color.set('#c6ad96');
 const metal=new THREE.MeshStandardMaterial({color:'#b8b2a1',metalness:.92,roughness:.25});metal.userData.bathHardware=true;
 const lights=[],fronts=[],d=.3556,top=2.18;
 const glow=new THREE.MeshStandardMaterial({color:'#fff1d6',emissive:'#ffdfac',emissiveIntensity:2});
 function box(g,name,size,pos,mat=wood){const o=new THREE.Mesh(new RoundedBoxGeometry(...size,2,.002),mat);o.name=name;o.position.set(...pos);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
 function rail(g,name,a,b,r=.010,mat=metal){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.distanceTo(w),20),mat);o.name=name;o.position.copy(v).lerp(w,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),w.sub(v).normalize());g.add(o);return o;}
 function led(g,w,y,depth){box(g,'Warm illuminated hanging shelf',[w-.06,.005,.012],[0,y,depth/2-.035],glow);const light=new THREE.RectAreaLight('#ffe2b6',65,w-.06,.018);light.position.set(0,y-.01,depth/2-.035);light.rotation.x=-Math.PI/2;g.add(light);lights.push(light);}
 function shell(w,depth,position,rotation,name){
  const g=new THREE.Group();g.name=name;g.position.set(...position);g.rotation.y=rotation;room.add(g);
  box(g,'Walnut cabinet backing',[w,top-.10,.018],[0,(top+.10)/2,-depth/2+.009]);
  for(const sign of [-1,1]){box(g,'Walnut full-height stile',[.028,top-.10,depth],[sign*(w/2-.014),(top+.10)/2,0]);box(g,'Traditional front pilaster',[.035,top-.10,.024],[sign*(w/2-.018),(top+.10)/2,depth/2+.006]);}
  for(const y of [.12,1.92,top])box(g,'Walnut shelf',[w-.035,.022,depth],[0,y,0]);
  box(g,'Recessed toe plinth',[w,.10,depth-.035],[0,.055,0]);
  box(g,'Stepped crown lower molding',[w+.018,.035,depth+.028],[0,top+.027,0]);box(g,'Stepped crown upper molding',[w+.035,.025,depth+.045],[0,top+.057,0]);
  led(g,w,1.90,depth);return g;
 }
 function drawer(g,w,depth,y,h){
  const front=new THREE.Group();front.name='Framed walnut drawer front';front.position.set(0,y,depth/2+.018);g.add(front);fronts.push(front);
  box(front,'Recessed wood drawer center',[w-.10,h-.055,.016],[0,0,0],inset);
  for(const sign of [-1,1]){box(front,'Drawer frame rail',[w-.04,.027,.028],[0,sign*(h/2-.018),.006]);box(front,'Drawer frame stile',[.028,h-.015,.028],[sign*(w/2-.034),0,.006]);}
  rail(front,'Bronze drawer pull',[-.065,0,.04],[.065,0,.04],.004);for(const x of [-.065,.065])rail(front,'Drawer pull foot',[x,0,.015],[x,0,.04],.003);
 }
 function shirts(g,w,y){
  rail(g,'Traditional hanging rail',[-w/2+.04,y,.06],[w/2-.04,y,.06]);
  const shape=new THREE.Shape([[-.025,-.025],[-.14,-.09],[-.21,-.22],[-.14,-.25],[-.13,-.18],[-.13,-.58],[.13,-.58],[.13,-.18],[.14,-.25],[.21,-.22],[.14,-.09],[.025,-.025]].map(p=>new THREE.Vector2(...p)));
  for(let i=0;i<4;i++){const hanger=new THREE.Group();hanger.position.set(-w*.27+i*w*.18,y-.025,.06);hanger.rotation.y=Math.PI/2;g.add(hanger);rail(hanger,'Wood garment hanger',[-.14,-.09,0],[.14,-.09,0],.005,wood);rail(hanger,'Garment hanger hook',[0,-.05,0],[0,.028,0],.003);const shirt=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:['#e4d9c8','#a7b8ba','#8a9b90','#d6c4ac'][i],roughness:.95,side:THREE.DoubleSide}));shirt.name='Walnut option example shirt';shirt.position.z=.006;hanger.add(shirt);}
 }
 const runEnd=1.53,width=(runEnd-c.entryZ)/3;
 for(const side of ['A','B'])for(let i=0;i<3;i++){
  const x=side==='A'?c.planLeftWallX-d/2:c.planRightWallX+d/2;
  const g=shell(width,d,[x,c.floor,c.entryZ+width*(i+.5)],side==='A'?-Math.PI/2:Math.PI/2,'Wood inspiration '+side+(i+1));
  if(i===0){for(let j=0;j<4;j++)drawer(g,width,d,.24+j*.19,.185);box(g,'Dresser top below shirts',[width-.03,.028,d+.018],[0,.94,.006]);shirts(g,width,1.82);}
  else if(i===1){box(g,'Double-hang middle shelf',[width-.035,.022,d],[0,1.08,0]);led(g,width,1.06,d);shirts(g,width,1.01);shirts(g,width,1.82);}
  else if(side==='A'){shirts(g,width,1.82);box(g,'Lower shoe shelf',[width-.04,.022,d],[0,.27,0]);}
  else for(const y of [.42,.73,1.04,1.35,1.65])box(g,'Open display and shoe shelf',[width-.04,.022,d],[0,y,0]);
 }
 const backWidth=.90,backDepth=.32,back=shell(backWidth,backDepth,[-2.615,c.floor,c.backZ-backDepth/2],Math.PI,'Wood inspiration recessed back dresser');
 for(let j=0;j<4;j++)drawer(back,backWidth,backDepth,.24+j*.19,.185);
 box(back,'Rear dresser wood countertop',[backWidth+.012,.03,backDepth+.02],[0,.94,.005]);
 for(const y of [1.24,1.56])box(back,'Rear display shelf',[backWidth-.04,.022,backDepth],[0,y,0]);
 box(back,'Upper cubby divider',[.022,.25,backDepth],[0,2.05,0]);
 const linen=new THREE.MeshStandardMaterial({color:'#d7c8b2',roughness:1});for(const y of [1.24,1.56])for(let i=0;i<3;i++)box(back,'Folded linen on display',[.27,.035,.22],[-.20,y+.03+i*.038,0],linen);
 room.userData.setLEDLevel=value=>{const level=THREE.MathUtils.clamp(value,0,1.8);for(const light of lights)light.intensity=65*level;glow.emissiveIntensity=2*level;};
 let hidden=false;room.userData.toggleFronts=()=>{hidden=!hidden;for(const front of fronts)front.visible=!hidden;room.userData.frontsHidden=hidden;return hidden;};
 room.userData.aisleWidthMeters=c.rightX-c.leftX-2*d;room.userData.inspiration='https://www.belladomicile.com/custom-closet-system-madison-wi';
 return room;
}
