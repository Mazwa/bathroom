import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood} from './cabinet-materials.js';
import {createHamperBay,createOutwardShirtRail} from './closet-accessories.js';
// Configuration 6: wood inspiration adapted to the user's storage schedule.
export function addWoodInspiredCloset(room,c){
 const wood=createReferenceWood();wood.name='Warm walnut inspired closet wood';wood.roughness=.4;
 const inset=wood.clone();inset.color.set('#c6ad96');
 const metal=new THREE.MeshStandardMaterial({color:'#b8b2a1',metalness:.92,roughness:.25});metal.userData.bathHardware=true;
 const lights=[],fronts=[],d=.3556,top=1.635-c.floor,inch=.0254,upperShelf=2.18,railHeight=82*inch;
 const glow=new THREE.MeshStandardMaterial({color:'#fff1d6',emissive:'#ffdfac',emissiveIntensity:2});
 function box(g,name,size,pos,mat=wood){const o=new THREE.Mesh(new RoundedBoxGeometry(...size,2,.002),mat);o.name=name;o.position.set(...pos);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
 function rail(g,name,a,b,r=.010,mat=metal){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.distanceTo(w),20),mat);o.name=name;o.position.copy(v).lerp(w,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),w.sub(v).normalize());g.add(o);return o;}
 function pull(g,y,width=.13){rail(g,'Bronze cabinet pull',[-width/2,y,.04],[width/2,y,.04],.004);for(const x of [-width/2,width/2])rail(g,'Cabinet pull foot',[x,y,.015],[x,y,.04],.003);}
 function framedFront(g,w,h,y,z,name){
  const front=new THREE.Group();front.name=name;front.position.set(0,y,z);g.add(front);fronts.push(front);
  box(front,'Recessed wood panel',[w-.065,h-.055,.016],[0,0,0],inset);
  for(const sign of [-1,1]){box(front,'Wood frame rail',[w,.027,.028],[0,sign*(h/2-.014),.006]);box(front,'Wood frame stile',[.028,h,.028],[sign*(w/2-.014),0,.006]);}
  pull(front,0,Math.min(.13,w-.06));return front;
 }
 function led(g,w,y,depth){box(g,'Warm illuminated upper shelf',[w-.06,.005,.012],[0,y,depth/2-.035],glow);const light=new THREE.RectAreaLight('#ffe2b6',65,w-.06,.018);light.position.set(0,y-.01,depth/2-.035);light.rotation.x=-Math.PI/2;g.add(light);lights.push(light);}
 function shell(w,depth,position,rotation,name,kind){
  const g=new THREE.Group();g.name=name;g.position.set(...position);g.rotation.y=rotation;g.userData={kind,widthMeters:w,depthMeters:depth,ceilingHeightMeters:top};room.add(g);
  box(g,'Walnut full-height cabinet backing',[w,top-.10,.018],[0,(top+.10)/2,-depth/2+.009]);
  for(const sign of [-1,1]){box(g,'Walnut ceiling-height stile',[.028,top-.10,depth],[sign*(w/2-.014),(top+.10)/2,0]);box(g,'Traditional front pilaster',[.035,top-.10,.024],[sign*(w/2-.018),(top+.10)/2,depth/2+.006]);}
  for(const y of [.2032,upperShelf])box(g,'Walnut structural shelf',[w-.035,.022,depth],[0,y,0]);
  box(g,'Recessed toe plinth',[w,.18,depth-.035],[0,.10,0]);
  box(g,'Ceiling crown lower molding',[w+.012,.035,depth+.018],[0,top-.0475,0]);box(g,'Ceiling crown upper molding',[w+.024,.03,depth+.03],[0,top-.015,0]);
  led(g,w,upperShelf-.022,depth);return g;
 }
 function pairedDoors(g,w,depth,bottom,end,name){
  const h=end-bottom,leaf=(w-.050)/2;
  for(const sign of [-1,1]){const f=framedFront(g,leaf,h-.006,(bottom+end)/2,depth/2+.018,name);f.position.x=sign*(leaf+.006)/2;}
 }
 function tower(g,w,depth){
  let y=.2032;for(const height of [8.5,8.5,8.5,6,6].map(v=>v*inch)){box(g,'Wood drawer box',[w-.06,height-.025,depth-.04],[0,y+height/2,0]);framedFront(g,w-.046,height-.006,y+height/2,depth/2+.018,'Framed walnut drawer front');y+=height;}
  box(g,'Shelf above five drawers',[w-.04,.022,depth],[0,y+.011,0]);pairedDoors(g,w,depth,y+.025,upperShelf-.014,'Framed walnut upper cabinet door');
  pairedDoors(g,w,depth,upperShelf+.015,top-.07,'Ceiling-height storage door');
 }
 function shirts(g,w){
  rail(g,'Single upper hanging rail',[-w/2+.04,railHeight,.06],[w/2-.04,railHeight,.06]);
  const shape=new THREE.Shape([[-.025,-.025],[-.14,-.09],[-.21,-.22],[-.14,-.25],[-.13,-.18],[-.13,-.58],[.13,-.58],[.13,-.18],[.14,-.25],[.21,-.22],[.14,-.09],[.025,-.025]].map(p=>new THREE.Vector2(...p)));
  for(let i=0;i<3;i++){const hanger=new THREE.Group();hanger.position.set(-w*.24+i*w*.24,railHeight-.025,.06);hanger.rotation.y=Math.PI/2;g.add(hanger);rail(hanger,'Wood garment hanger',[-.14,-.09,0],[.14,-.09,0],.005,wood);rail(hanger,'Garment hanger hook',[0,-.05,0],[0,.028,0],.003);const shirt=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:['#e4d9c8','#a7b8ba','#8a9b90'][i],roughness:.95,side:THREE.DoubleSide}));shirt.name='Walnut option example shirt';shirt.position.z=.006;hanger.add(shirt);}
 }
 function shoes(g,w,depth){
  const shoeMat=new THREE.MeshStandardMaterial({color:'#8d7965',roughness:.8});
  for(const y of [.23,.43,.63,.83]){box(g,'Lower shoe storage shelf',[w-.045,.018,depth-.015],[0,y,0]);for(const x of [-w*.19,w*.19])box(g,'Example shoe on lower shelf',[Math.min(.085,w*.19),.055,.23],[x,y+.037,0],shoeMat);}
 }
 const scale=c.runScale*inch,aTowerWidth=24*scale,bTowerWidth=30*scale,bMiddleWidth=28*scale,bFrontWidth=18*scale;
 const aTowerEnd=c.entryZ+aTowerWidth,aEnd=1.20,longWidth=.40,aMiddleWidth=aEnd-aTowerEnd-longWidth;
 const aX=c.planLeftWallX-d/2,bX=c.planRightWallX+d/2,bRearStart=c.entryZ+bFrontWidth+bMiddleWidth;
 function sideBay(side,label,start,w,kind){return shell(w,d,[side==='A'?aX:bX,c.floor,start+w/2],side==='A'?-Math.PI/2:Math.PI/2,'Wood inspiration '+label,kind);}
 const aTower=sideBay('A','front-left cabinet',c.entryZ,aTowerWidth,'drawer tower');tower(aTower,aTowerWidth,d);
 const aMiddle=sideBay('A','left shirts and lower shoes',aTowerEnd,aMiddleWidth,'single hang and shoes');shirts(aMiddle,aMiddleWidth);shoes(aMiddle,aMiddleWidth,d);
 const longBay=sideBay('A','narrow full-length hanging',aTowerEnd+aMiddleWidth,longWidth,'full length hang');
 rail(longBay,'Full-length upper hanging rail',[-longWidth/2+.04,railHeight,.06],[longWidth/2-.04,railHeight,.06]);
 longBay.userData.clearHangingHeightMeters=railHeight-(.2032+.011);longBay.userData.clearHangingWidthMeters=longWidth-.056;
 const dressShape=new THREE.Shape([[-.025,-.025],[-.13,-.08],[-.14,-.44],[-.19,-1.65],[.19,-1.65],[.14,-.44],[.13,-.08],[.025,-.025]].map(p=>new THREE.Vector2(...p)));
 const dress=new THREE.Mesh(new THREE.ShapeGeometry(dressShape),new THREE.MeshStandardMaterial({color:'#99aaa0',roughness:.95,side:THREE.DoubleSide}));dress.name='Full-length garment example';dress.position.set(0,railHeight-.025,.06);dress.rotation.y=Math.PI/2;longBay.add(dress);
 const bFront=sideBay('B','right-front shirts and lower shoes',c.entryZ,bFrontWidth,'single hang and shoes');shirts(bFront,bFrontWidth);shoes(bFront,bFrontWidth,d);
 const bMiddle=sideBay('B','right-middle hamper and worn clothes',c.entryZ+bFrontWidth,bMiddleWidth,'hamper and worn clothes');
 const hamper=createHamperBay(bMiddleWidth,d,wood,metal,false);hamper.name='Configuration 6 lower tilt-out hamper';bMiddle.add(hamper);room.userData.hamper=hamper;hamper.userData.setOpen(false);
 const worn=createOutwardShirtRail(bMiddleWidth,d,1.92,wood,metal);worn.name='Dedicated outward worn-clothes hanging';bMiddle.add(worn);
 const bTower=sideBay('B','back-right cabinet',bRearStart,bTowerWidth,'drawer tower');tower(bTower,bTowerWidth,d);
 const backWidth=.90,backDepth=.32,back=shell(backWidth,backDepth,[-2.615,c.floor,c.backZ-backDepth/2],Math.PI,'Wood inspiration recessed back shelves','folded storage');
 for(const y of [.52,.86,1.20,1.54,1.86])box(back,'Rear folded-storage shelf',[backWidth-.045,.022,backDepth],[0,y,0]);
 box(back,'Upper cubby divider',[.022,top-upperShelf-.07,backDepth],[0,(upperShelf+top-.07)/2,0]);
 const linen=new THREE.MeshStandardMaterial({color:'#d7c8b2',roughness:1});for(const y of [.86,1.20,1.54,1.86])for(let i=0;i<3;i++)box(back,'Folded linen on display',[.27,.035,.22],[-.20,y+.03+i*.038,0],linen);
 room.userData.setLEDLevel=value=>{const level=THREE.MathUtils.clamp(value,0,1.8);for(const light of lights)light.intensity=65*level;glow.emissiveIntensity=2*level;};
 let hidden=false;room.userData.toggleFronts=()=>{hidden=!hidden;for(const front of fronts)front.visible=!hidden;room.userData.frontsHidden=hidden;return hidden;};
 room.userData.aisleWidthMeters=c.rightX-c.leftX-2*d;
 room.userData.storagePlan={ceilingHeightMeters:top,leftCabinetWidthMeters:aTowerWidth,rightCabinetWidthMeters:bTowerWidth,longHangWidthMeters:longWidth,rearApproachMeters:c.backZ-backDepth-aEnd,lowestHangingRailMeters:1.92};
 room.userData.inspiration='https://www.belladomicile.com/custom-closet-system-madison-wi';return room;
}
