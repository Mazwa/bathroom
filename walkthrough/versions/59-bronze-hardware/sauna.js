import {createShowerControl} from './shower-control.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {getSpaLayout} from './fixtures.js';
export const SAUNA={wallX:1.966,door:{minZ:-2.20,maxZ:-1.61,bottom:-.69,top:1.105},window:{minZ:-2.8892,maxZ:-2.2776,bottom:.5292,top:1.1108}};
export function createSauna(revealMaterial=new THREE.MeshStandardMaterial({color:'#c9b89e',roughness:.7})){
 const g=new THREE.Group();g.name='Clean glazed sauna door, window and pale wood interior';
 const pixels=new Uint8Array(128*512*4);for(let y=0;y<512;y++)for(let x=0;x<128;x++){const grain=Math.sin(x*.43+Math.sin(y*.009)*2)*3+Math.sin(x*.12)*5,i=(y*128+x)*4;pixels[i]=213+grain;pixels[i+1]=184+grain;pixels[i+2]=139+grain;pixels[i+3]=255;}
 const texture=new THREE.DataTexture(pixels,128,512);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
 const wood=new THREE.MeshStandardMaterial({map:texture,roughness:.6}),end=new THREE.MeshStandardMaterial({color:'#c7a978',roughness:.7}),gap=new THREE.MeshStandardMaterial({color:'#9d8055',roughness:.9}),metal=new THREE.MeshStandardMaterial({color:'#b8bfc1',metalness:.9,roughness:.24});
 metal.userData.bathHardware=true;
 const glass=new THREE.MeshPhysicalMaterial({color:'#eff3e8',roughness:.035,transmission:1,thickness:.006,ior:1.5,side:THREE.DoubleSide,envMapIntensity:.25});
 function box(name,size,pos,mat=wood,r=0){const geo=r?new RoundedBoxGeometry(...size,3,r):new THREE.BoxGeometry(...size);const m=new THREE.Mesh(geo,mat);m.name=name;m.position.set(...pos);m.castShadow=mat!==glass;m.receiveShadow=true;g.add(m);return m;}
 const x=SAUNA.wallX;
 function glazedOpening(label,o){const z=(o.minZ+o.maxZ)/2,y=(o.bottom+o.top)/2,w=o.maxZ-o.minZ,h=o.top-o.bottom;
  // Tile-lined opening depth, flush with the wall; no surface-applied casing or frame.
  for(const side of [-1,1]){
   box(label+' flush tiled side reveal',[.11,h,.003],[x+.055,y,z+side*(w+.003)/2],revealMaterial);
   box(label+' flush tiled horizontal reveal',[.11,.003,w],[x+.055,y+side*(h+.003)/2,z],revealMaterial);
  }
  box(label+' clear glass',[.006,h-.006,w-.006],[x+.017,y,z],glass);
 }
 glazedOpening('Sauna door',SAUNA.door);glazedOpening('Eye-level sauna window',SAUNA.window);
 const dz=SAUNA.door.minZ+.10;
 box('Sauna door minimal metal pull',[.018,.24,.018],[x-.058,.23,dz],metal,.007);
 for(const y of [.125,.335])box('Sauna pull mounting',[.07,.022,.025],[x-.025,y,dz],metal,.004);
 for(const y of [-.37,.78])box('Sauna door hinge',[.04,.065,.035],[x-.037,y,SAUNA.door.maxZ-.042],metal,.004);
 // Actual room geometry behind the glass, with narrow-board cedar lining and slatted benches.
 const minX=2.03,maxX=3.70,minZ=-3.12,maxZ=-1.54,bottom=-.812,top=1.46;
 box('Sauna floor',[maxX-minX,.04,maxZ-minZ],[(minX+maxX)/2,bottom-.02,(minZ+maxZ)/2],end);
 for(let z=minZ+.05;z<maxZ;z+=.10)box('Sauna floor board',[maxX-minX,.008,.096],[(minX+maxX)/2,bottom+.004,z]);
 box('Sauna back wall shadow gaps',[.04,top-bottom,maxZ-minZ],[maxX,(top+bottom)/2,(minZ+maxZ)/2],gap);
 for(let z=minZ+.049;z<maxZ;z+=.10)box('Vertical light-wood sauna lining',[.035,top-bottom,.096],[maxX-.025,(top+bottom)/2,z]);
 for(const z of [minZ,maxZ]){box('Sauna side wall',[maxX-minX,top-bottom,.035],[(minX+maxX)/2,(top+bottom)/2,z],gap);for(let px=minX+.045;px<maxX;px+=.10)box('Sauna side-wall board',[.096,top-bottom,.024],[px,(top+bottom)/2,z+(z===minZ?.025:-.025)]);}
 box('Sauna ceiling',[maxX-minX,.04,maxZ-minZ],[(minX+maxX)/2,top,(minZ+maxZ)/2]);
 for(const [height,startX] of [[-.30,3.12],[-.56,2.78]]){
  for(let px=startX;px<3.65;px+=.075)box('Sauna bench slat',[.067,.035,1.43],[px,height,-2.27],wood,.005);
  for(const z of [-2.84,-1.68])box('Sauna bench support',[.06,height-bottom,.06],[3.33,(height+bottom)/2,z],end);
 }
 for(const y of [.0,.16,.32])box('Sauna backrest slat',[.04,.12,1.43],[3.64,y,-2.27],wood,.006);
 const light=new THREE.PointLight('#ffe2b0',7,4,2);light.position.set(3.26,1.16,-2.27);g.add(light);
 const glow=new THREE.Mesh(new THREE.BoxGeometry(.04,.16,.38),new THREE.MeshStandardMaterial({color:'#ffe7bc',emissive:'#ffd18a',emissiveIntensity:1.5}));glow.name='Warm sauna wall light';glow.position.set(3.64,1.14,-2.26);g.add(glow);
 return g;
}
export function getTubFillerLayout(){
 const tub=getSpaLayout().tub,windowEdgeZ=-2.4125,windowGap=3*.0254,flangeRadius=.042,outletRadius=.019;
 return {x:-1.95,y:.11,z:windowEdgeZ+windowGap+flangeRadius,windowEdgeZ,windowGap,flangeRadius,outletRadius,outletX:tub.x-tub.width/2+.024+outletRadius+.00635};
}
export function createTubFiller(){
 const g=new THREE.Group();g.name='Wall-mounted tub filler';
 const chrome=new THREE.MeshStandardMaterial({color:'#c7ced0',metalness:.97,roughness:.18});
 chrome.userData.bathHardware=true;
 function pipe(name,a,b,r){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),40),chrome);m.name=name;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 const {x,y,z,outletX}=getTubFillerLayout();
 pipe('Tub filler wall flange',[x-.004,y,z],[x+.018,y,z],.042);
 pipe('Tub filler wall spout',[x+.018,y,z],[outletX,y,z],.018);
 pipe('Tub filler downturned outlet',[outletX,y+.005,z],[outletX,y-.048,z],.019);
 pipe('Tub mixer escutcheon',[x-.004,y,z+.19],[x+.015,y,z+.19],.05);
 pipe('Tub mixer body',[x+.015,y,z+.19],[x+.047,y,z+.19],.022);
 pipe('Tub mixer lever',[x+.052,y-.025,z+.19],[x+.052,y+.065,z+.19],.006);
 // Facing the faucet wall (-X), left is +Z. Keep clear of the mixer lever.
 const ringZ=z+.43,ringY=y+.035,ringRadius=.0712;
 pipe('Hand towel ring wall mount',[x-.004,ringY+ringRadius,ringZ],[x+.018,ringY+ringRadius,ringZ],.024);
 pipe('Hand towel ring standoff',[x+.018,ringY+ringRadius,ringZ],[x+.060,ringY+ringRadius,ringZ],.009);
 const towelRing=new THREE.Mesh(new THREE.TorusGeometry(ringRadius,.005,12,64),chrome);
 towelRing.name='Small hand towel ring left of tub faucet';towelRing.rotation.y=Math.PI/2;
 towelRing.position.set(x+.060,ringY,ringZ);towelRing.castShadow=towelRing.receiveShadow=true;g.add(towelRing);
 const panel=createShowerControl();panel.name='Tub control panel above wall faucet';panel.position.set(x+.018,y+.25,z);panel.rotation.y=Math.PI/2;
 panel.traverse(o=>{delete o.userData.showerControl;});panel.userData.setRunning(true);g.add(panel);
 return g;
}
