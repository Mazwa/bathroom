import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood} from './cabinet-materials.js';
// Source: Walk-In 1, PDF pages 2-4. Horizontal bay proportions fitted to the uncalibrated scan.
export const WALK_IN_1={leftX:-4.04,rightX:-2.13,entryZ:-.28,backZ:1.94,floor:-.812,topInches:86,clearanceInches:8,depth:.3556,aWidthsInches:[24,24,24,24],bWidthsInches:[30,28,18],runScale:2.22/(96*.0254),planLeftWallX:-2.13,planRightWallX:-4.04};
export const FIXED_CLOSET_CORNER={minX:-4.18,maxX:-3.10,frontZ:1.62,backZ:1.96};
// Plan coordinates: vanity below page, entrance at depth 0, A at left and B at right.
export function closetPlanToWorld(rightward,depth){return new THREE.Vector3(WALK_IN_1.planLeftWallX-rightward,WALK_IN_1.floor,WALK_IN_1.entryZ+depth);}
export function createWalkInOne(){
 const c=WALK_IN_1,g=new THREE.Group();g.name='Walk In 1 / actual clothes closet beside toilet';
 const wood=createReferenceWood(),metal=new THREE.MeshStandardMaterial({color:'#a7aaab',metalness:.92,roughness:.25}),paint=new THREE.MeshStandardMaterial({color:'#eeeae0',roughness:.9}),fronts=[];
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
 box(g,'Clean actual closet ceiling',[c.rightX-c.leftX+.06,.03,c.backZ-c.entryZ+.05],[(c.rightX+c.leftX)/2,1.65,(c.backZ+c.entryZ)/2],paint);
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
   for(const h of [40,82])rod(m,'Double-hang chrome rod',[-width/2+.03,h*inch,.095],[width/2-.03,h*inch,.095]);
  }else if(kind==='long hang'){
   box(m,'Shelf above long hanging',[width-.025,.019,depth-.01],[0,66*inch,0]);rod(m,'Long-hang chrome rod',[-width/2+.03,64*inch,.095],[width/2-.03,64*inch,.095]);
  }else if(kind==='shelves'){
   for(const h of [8,24,40,56,71])box(m,'Adjustable wood shelf',[width-.025,.019,depth-.01],[0,h*inch,0]);
  }
  return width;
 }
 let z=c.entryZ;for(const [i,w]of c.aWidthsInches.entries())z+=module('A',i+1,w,z,['drawer tower','double hang','double hang','long hang'][i]);
 // B is viewed from the opposite side in the elevation: shelves at entry, drawer tower at the far end.
 z=c.entryZ;for(const i of [2,1,0])z+=module('B',i+1,c.bWidthsInches[i],z,['drawer tower','double hang','shelves'][i]);
 const light=new THREE.RectAreaLight('#fff0dc',3.5,1.10,1.8);light.position.set(-3.08,1.56,.65);light.lookAt(-3.08,-.5,.65);g.add(light);
 const diffuser=new THREE.Mesh(new RoundedBoxGeometry(.30,.025,.70,3,.012),new THREE.MeshStandardMaterial({color:'#fff4df',emissive:'#ffefd5',emissiveIntensity:.5}));diffuser.name='Closet ceiling light';diffuser.position.set(-3.08,1.61,.65);g.add(diffuser);
 let hidden=false;g.userData.toggleFronts=()=>{hidden=!hidden;for(const m of fronts)m.visible=!hidden;return hidden;};g.userData.nominalShelfDepthInches=14;g.userData.aisleWidthMeters=c.rightX-c.leftX-2*depth;g.userData.sourcePages=[2,3,4];
 return g;
}
