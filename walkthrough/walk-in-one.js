import {addWoodInspiredCloset} from './wood-closet.js';
import {createWallPaint} from './wall-paint.js';
import {createHamperBay,createRewearBay,createBackCornerStorage,createOutwardShirtRail} from './closet-accessories.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood} from './cabinet-materials.js';
// Source: Walk-In 1, PDF pages 2-4. Horizontal bay proportions fitted to the uncalibrated scan.
export const WALK_IN_1={leftX:-4.04,rightX:-2.13,entryZ:-.28,backZ:1.94+8*.0254,floor:-.812,topInches:86,clearanceInches:8,depth:.3556,aWidthsInches:[24,24,24,24],bWidthsInches:[30,28,18],runScale:2.22/(96*.0254),planLeftWallX:-2.13,planRightWallX:-4.04};
export const FIXED_CLOSET_CORNER={minX:-4.18,maxX:-3.10,frontZ:1.62,backZ:1.96};
// Plan coordinates: vanity below page, entrance at depth 0, A at left and B at right.
export function closetPlanToWorld(rightward,depth){return new THREE.Vector3(WALK_IN_1.planLeftWallX-rightward,WALK_IN_1.floor,WALK_IN_1.entryZ+depth);}
export function createWalkInOne(configuration=1){
 const c=WALK_IN_1,g=new THREE.Group();g.name=configuration===6?'Closet configuration 6 / wood inspiration':configuration===5?'Closet configuration 5 / bare room':configuration===4?'Closet configuration 4 / outward shirt rails':configuration>=3?'Closet configuration 3 / L-shaped corner storage':configuration===2?'Closet configuration 2 / wear-again and hamper':'Walk In 1 / actual clothes closet beside toilet';g.userData.configuration=configuration;
 const wood=createReferenceWood(),metal=new THREE.MeshStandardMaterial({color:'#a7aaab',metalness:.92,roughness:.25}),paint=createWallPaint(),fronts=[];
 metal.userData.bathHardware=true;
 // Reduce environment fill locally so warm cabinet lights produce readable pools and gradients.
 const ceilingPaint=new THREE.MeshStandardMaterial({color:'#eeeae0',roughness:.9});
 for(const mat of configuration>=5?[]:[wood,paint,ceilingPaint]){mat.envMapIntensity=.16;mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= 0.22;');};mat.customProgramCacheKey=()=> 'closet-led-local-fill-v1';}
 const ledLights=[],ledMaterial=new THREE.MeshStandardMaterial({color:'#fff1d6',emissive:'#ffdfac',emissiveIntensity:2.5,roughness:.35});
 function led(parent,name,width,y,z,intensity=95){
  const strip=new THREE.Mesh(new THREE.BoxGeometry(width,.005,.012),ledMaterial);strip.name=name+' diffuser';strip.position.set(0,y,z);parent.add(strip);
  const light=new THREE.RectAreaLight('#ffe2b6',intensity,width,.018);light.name=name+' light';light.position.set(0,y-.006,z);light.rotation.x=-Math.PI/2;light.userData.baseIntensity=intensity;parent.add(light);ledLights.push(light);
 }
 const inch=.0254,top=c.topInches*inch,base=c.clearanceInches*inch,depth=c.depth;
 function box(parent,name,size,pos,mat=wood,r=.002){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,2,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function rod(parent,name,a,b,r=.012,mat=metal){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),24),mat);m.name=name;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());parent.add(m);return m;}
 function pull(parent,x,y,z,horizontal){const half=.05;rod(parent,'Vanity-style brushed metal pull',[x-(horizontal?half:0),y-(horizontal?0:half),z],[x+(horizontal?half:0),y+(horizontal?0:half),z],.0035);for(const sign of [-1,1])rod(parent,'Pull mounting',[x+(horizontal?sign*half:0),y+(horizontal?0:sign*half),z-.023],[x+(horizontal?sign*half:0),y+(horizontal?0:sign*half),z],.003);}
 const bLength=c.bWidthsInches.reduce((a,b)=>a+b)*inch*c.runScale,bBack=c.entryZ+bLength;
 // Clean shell follows the room and its stepped end, not the mirrored scan area used previously.
 box(g,'Actual closet wall A',[.028,2.46,c.backZ-c.entryZ+.04],[c.planLeftWallX+.02,.418,(c.backZ+c.entryZ)/2],paint);
 box(g,'Actual closet wall B',[.028,2.46,FIXED_CLOSET_CORNER.frontZ-c.entryZ+.04],[c.planRightWallX-.02,.418,(FIXED_CLOSET_CORNER.frontZ+c.entryZ)/2],paint);
 const corner=FIXED_CLOSET_CORNER;
 box(g,'Actual closet back wall',[c.planLeftWallX-corner.maxX+.03,2.46,.028],[(c.planLeftWallX+corner.maxX)/2,.418,c.backZ+.02],paint);
 const fixedWall=box(g,'Fixed original back-right closet wall',[corner.maxX-corner.minX,2.46,corner.backZ-corner.frontZ],[(corner.minX+corner.maxX)/2,.418,(corner.frontZ+corner.backZ)/2],paint);
 fixedWall.userData.fixedExistingWall=true;
 box(g,'Extended return beside deeper back-left recess',[.028,2.46,c.backZ+.02-corner.backZ],[corner.maxX-.014,.418,(c.backZ+.02+corner.backZ)/2],paint);
 // Back-right fixed corner wall, facing the closet entrance (negative Z).
 if(configuration<5||configuration===6){
 const mirrorWidth=20*.0254,mirrorHeight=66*.0254,mirrorX=-3.38,mirrorY=c.floor+.15+mirrorHeight/2;
 box(g,'Full-length closet mirror slim backing',[mirrorWidth+.018,mirrorHeight+.018,.008],[mirrorX,mirrorY,corner.frontZ-.009],metal);
 const fullMirror=new THREE.Mesh(new THREE.PlaneGeometry(mirrorWidth,mirrorHeight),new THREE.MeshBasicMaterial({color:'#91999d'}));
 fullMirror.name='Full-length gray mirror / back-right closet wall';fullMirror.position.set(mirrorX,mirrorY,corner.frontZ-.015);fullMirror.rotation.y=Math.PI;g.add(fullMirror);
 }
 box(g,'Clean actual closet ceiling',[c.rightX-c.leftX+.06,.03,c.backZ-c.entryZ+.05],[(c.rightX+c.leftX)/2,1.65,(c.backZ+c.entryZ)/2],ceilingPaint);
 if(configuration>=5){
  const light=new THREE.RectAreaLight('#fff0dc',3,1.10,1.8);light.name='Bare closet overhead light';light.position.set(-3.08,1.56,.65);light.lookAt(-3.08,-.5,.65);g.add(light);
  const diffuser=new THREE.Mesh(new RoundedBoxGeometry(.30,.025,.70,3,.012),new THREE.MeshStandardMaterial({color:'#fff4df',emissive:'#ffefd5',emissiveIntensity:.12}));diffuser.name='Closet ceiling light';diffuser.position.set(-3.08,1.61,.65);g.add(diffuser);
  g.userData.setLEDLevel=()=>{};g.userData.toggleFronts=()=>false;g.userData.frontsHidden=false;
  g.userData.aisleWidthMeters=c.rightX-c.leftX;g.userData.sourcePages=[2,3,4];return configuration===6?addWoodInspiredCloset(g,c):g;
 }
 function module(side,index,widthInches,startZ,kind){const width=widthInches*inch*c.runScale,m=new THREE.Group();m.name=`Walk In 1 ${side}${index} / ${kind}`;m.position.set(side==='A'?c.planLeftWallX-depth/2:c.planRightWallX+depth/2,c.floor,startZ+width/2);m.rotation.y=side==='A'?-Math.PI/2:Math.PI/2;g.add(m);
  const low=kind==='long hang'?64*inch:base;
  box(m,'Wood backing',[width,top-low,.019],[0,(top+low)/2,-depth/2]);
  for(const sign of [-1,1])box(m,'Wood side panel',[.019,top-low,depth],[sign*(width/2-.0095),(top+low)/2,0]);
  box(m,'Continuous 86-inch top shelf',[width,.019,depth],[0,top-.0095,0]);
  m.userData={side,index,nominalWidthInches:widthInches,depthMeters:depth,kind};
  if(kind==='drawer tower'){
   const heights=[8.5,8.5,8.5,6,6];let y=base;
   for(let i=0;i<heights.length;i++){const h=heights[i]*inch;box(m,'Wood drawer box',[width-.055,h-.025,depth-.035],[0,y+h/2,0]);const front=box(m,'Drawer front '+(i+1),[width-.023,h-.004,.022],[0,y+h/2,depth/2+.008]);fronts.push(front);pull(m,0,y+h/2,depth/2+.044,true);y+=h;}
   box(m,'Shelf above five drawers',[width-.025,.019,depth-.02],[0,y+.0095,0]);
   const doorHeight=top-y-.025;
   for(const sign of [-1,1]){const front=box(m,'Upper flat wood door',[width/2-.014,doorHeight,.022],[sign*width/4,y+.018+doorHeight/2,depth/2+.008]);fronts.push(front);pull(m,sign*.024,y+.20,depth/2+.044,false);}
   box(m,'Adjustable shelf behind doors',[width-.04,.019,depth-.03],[0,y+.48,0]);
  }else if(kind==='double hang'){
   box(m,'Double-hang dividing shelf',[width-.027,.019,depth-.01],[0,43*inch,0]);
   led(m,'Hanging upper-shelf LED',width-.07,top-.025,depth/2-.045,90);
   led(m,'Hanging divider-shelf LED',width-.07,43*inch-.018,depth/2-.045,75);
   for(const h of [40,82]){if(configuration===4)m.add(createOutwardShirtRail(width,depth,h*inch,wood,metal));else rod(m,'Double-hang chrome rod',[-width/2+.03,h*inch,.095],[width/2-.03,h*inch,.095]);}
  }else if(kind==='long hang'){
   box(m,'Shelf above long hanging',[width-.025,.019,depth-.01],[0,66*inch,0]);led(m,'Long-hang undershelf LED',width-.07,66*inch-.018,depth/2-.045,95);rod(m,'Long-hang chrome rod',[-width/2+.03,64*inch,.095],[width/2-.03,64*inch,.095]);
  }else if(kind==='rewear'){
   m.add(createRewearBay(width,depth,wood,metal,configuration===4));led(m,'Wear-again upper LED',width-.07,top-.025,depth/2-.045,90);
  }else if(kind==='hamper'){
   const shirtsAbove=configuration>=3;
   const hamper=createHamperBay(width,depth,wood,metal,!shirtsAbove);m.add(hamper);g.userData.hamper=hamper;
   if(shirtsAbove){if(configuration===4)m.add(createOutwardShirtRail(width,depth,82*inch,wood,metal));else rod(m,'Shirt hanging rod above hamper',[-width/2+.03,82*inch,.095],[width/2-.03,82*inch,.095]);led(m,'Hamper shirt-hanging upper LED',width-.07,top-.025,depth/2-.045,90);}
   else led(m,'Hamper folded-storage LED',width-.07,1.65-.018,depth/2-.045,70);
  }else if(kind==='shelves'){
   for(const h of [8,24,40,56,71])box(m,'Adjustable wood shelf',[width-.025,.019,depth-.01],[0,h*inch,0]);
   for(const h of [40,71])led(m,'Display undershelf LED',width-.07,h*inch-.018,depth/2-.045,70);
  }
  return width;
 }
 // Configuration 2 stops the side bays 420mm before the back shelf fronts.
 // That clear approach is deliberate: the back unit must be reachable across its full width.
 const aEnd=configuration!==1?1.20:1.94;
 let z=c.entryZ;
 if(configuration!==1){
  z+=module('A',1,24,z,'drawer tower');
  const movableWidth=(aEnd-z)/2/(inch*c.runScale);
  z+=module('A',2,movableWidth,z,'double hang');
  z+=module('A',3,movableWidth,z,'rewear');
 }else for(const [i,w]of c.aWidthsInches.entries())z+=module('A',i+1,w,z,['drawer tower','double hang','double hang','long hang'][i]);
 // B is viewed from the opposite side in the elevation: shelves at entry, drawer tower at the far end.
 z=c.entryZ;for(const i of [2,1,0])z+=module('B',i+1,c.bWidthsInches[i],z,(configuration>=3?['drawer tower','hamper','shelves']:configuration===2?['drawer tower','double hang','hamper']:['drawer tower','double hang','shelves'])[i]);
 if(configuration!==1){
  const backStorage=createBackCornerStorage(wood,metal,configuration>=3);g.add(backStorage);
  const strip=new THREE.Mesh(new THREE.BoxGeometry(.85,.005,.012),ledMaterial);strip.name='Back storage upper LED diffuser';strip.position.set(-2.615,1.34,1.65);g.add(strip);
  const backLight=new THREE.RectAreaLight('#ffe2b6',65,.85,.018);backLight.name='Back storage upper LED light';backLight.position.set(-2.615,1.33,1.65);backLight.rotation.x=-Math.PI/2;backLight.userData.baseIntensity=65;g.add(backLight);ledLights.push(backLight);
 }
 // Continuous recessed floor-wash channels below the two cabinet runs.
 for(const [side,wallX,length]of [['A',c.planLeftWallX,aEnd-c.entryZ],['B',c.planRightWallX,bLength]]){
  const sign=side==='A'?-1:1,x=wallX+sign*(depth-.027),z=c.entryZ+length/2,y=c.floor+.15;
  const mount=box(g,'Concealed toe LED channel',[.018,.012,length-.045],[x,y+.008,z],metal);mount.castShadow=false;
  const strip=new THREE.Mesh(new THREE.BoxGeometry(.012,.005,length-.05),ledMaterial);strip.name='Floor wash LED '+side+' diffuser';strip.position.set(x,y,z);g.add(strip);
  const light=new THREE.RectAreaLight('#ffe2b6',135,length-.05,.02);light.name='Floor wash LED '+side+' light';light.position.set(x,y-.007,z);light.lookAt(x+sign*.09,c.floor,z);light.userData.baseIntensity=135;g.add(light);ledLights.push(light);
 }
 const light=new THREE.RectAreaLight('#fff0dc',.18,1.10,1.8);light.name='Dimmed closet overhead fill';light.position.set(-3.08,1.56,.65);light.lookAt(-3.08,-.5,.65);g.add(light);
 const diffuser=new THREE.Mesh(new RoundedBoxGeometry(.30,.025,.70,3,.012),new THREE.MeshStandardMaterial({color:'#fff4df',emissive:'#ffefd5',emissiveIntensity:.06}));diffuser.name='Closet ceiling light';diffuser.position.set(-3.08,1.61,.65);g.add(diffuser);
 g.userData.setLEDLevel=value=>{const level=THREE.MathUtils.clamp(value,0,1.8);for(const light of ledLights){light.intensity=light.userData.baseIntensity*level;light.visible=level>0;}ledMaterial.emissiveIntensity=2.5*level;g.userData.ledLevel=level;};g.userData.setLEDLevel(1);g.userData.ledLightCount=ledLights.length;
 let hidden=false;g.userData.toggleFronts=()=>{hidden=!hidden;g.userData.frontsHidden=hidden;for(const m of fronts)m.visible=!hidden;return hidden;};g.userData.nominalShelfDepthInches=14;g.userData.aisleWidthMeters=c.rightX-c.leftX-2*depth;g.userData.sourcePages=[2,3,4];
 return g;
}
