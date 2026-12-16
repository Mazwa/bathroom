import {createWallPaint} from './wall-paint.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Visual reconstruction based on Kohler K-5401 nominal dimensions, not a manufacturer CAD model.
export const VEIL={x:-.86,z:.65,floor:-.812,width:.438,length:.664,height:.543};
export function createVeilToilet(){
 const v=VEIL,g=new THREE.Group();g.name='Kohler Veil-style integrated bidet toilet';g.position.set(v.x,v.floor,v.z);g.rotation.y=Math.PI/2;
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#faf9f4',roughness:.14,clearcoat:.5,clearcoatRoughness:.17}),seat=new THREE.MeshPhysicalMaterial({color:'#f9f9f6',roughness:.21,clearcoat:.25}),seam=new THREE.MeshStandardMaterial({color:'#aeb1ad',roughness:.65}),chrome=new THREE.MeshStandardMaterial({color:'#bec2c1',metalness:.9,roughness:.2});
 function box(name,size,pos,mat,r=.015){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,5,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 // Smooth skirted shell, wider at the seat with a compact recessed base.
 const rings=[[.278,.424,.012,.053],[.305,.470,.045,.040],[.338,.536,.17,.025],[.405,.627,.32,.006],[v.width,v.length,.389,0],[.432,.653,.407,0]],n=128,ps=[],indices=[];
 const signed=a=>Math.sign(a)*Math.pow(Math.abs(a),.72);
 for(const [w,l,y,shift]of rings)for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;ps.push(w/2*signed(Math.cos(a)),y,l/2*signed(Math.sin(a))+shift);}
 for(let row=0;row<rings.length-1;row++)for(let j=0;j<n;j++){const a=row*(n+1)+j,b=a+n+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));geo.setIndex(indices);geo.computeVertexNormals();const shell=new THREE.Mesh(geo,porcelain);shell.name='Smooth tankless skirted porcelain body';shell.castShadow=shell.receiveShadow=true;g.add(shell);
 function oval(name,w,l,depth,y,z,mat){const shape=new THREE.Shape();for(let i=0;i<=128;i++){const a=i/128*Math.PI*2,x=w/2*signed(Math.cos(a)),q=l/2*signed(Math.sin(a));if(i===0)shape.moveTo(x,q);else shape.lineTo(x,q);}const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.004,bevelThickness:.004});geometry.rotateX(Math.PI/2);const m=new THREE.Mesh(geometry,mat);m.position.set(0,y,z);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 oval('Seat separation seam',.425,.638,.005,.414,0,seam);
 oval('Integrated heated bidet seat',.429,.640,.021,.438,-.003,seat);
 oval('Closed elongated soft-close lid',.429,.617,.022,.467,-.012,seat);
 box('Integrated rear cleansing and control housing',[.405,.122,.191],[0,.482,.225],porcelain,.06);
 box('Lid hinge cover',[.238,.023,.042],[0,.471,.205],seat,.01);
 const accent=box('Side flush control',[.004,.021,.039],[v.width/2-.002,.35,.174],chrome,.003);
 g.userData.dimensionsMeters={width:v.width,length:v.length,height:v.height};g.userData.reference='https://resources.kohler.com/onlinecatalog/pdf/K-5401_spec.pdf';
 return g;
}
export function createCleanToiletRoom(){
 const g=new THREE.Group();g.name='Clean toilet room walls and Veil bidet';
 const paint=createWallPaint(),trim=new THREE.MeshStandardMaterial({color:'#eeece4',roughness:.65});
 function panel(name,size,pos,mat=paint){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);m.position.set(...pos);m.name=name;m.receiveShadow=true;g.add(m);return m;}
 panel('Clean left toilet-room wall',[.028,2.45,2.08],[-2.085,.413,.73]);
 panel('Clean wall behind toilet',[.94,2.45,.028],[-.8575,.413,1.133]);
 panel('Clean toilet-room side wall',[.025,2.45,1.43],[-.405,.413,.417]);
 panel('Clean toilet-room ceiling',[1.68,.025,1.43],[-1.245,1.645,.417],new THREE.MeshStandardMaterial({color:'#e9e8e0',roughness:.9}));
 panel('Left room baseboard',[.018,.075,2.08],[-2.061,-.774,.73],trim);
 panel('Toilet back wall baseboard',[.94,.075,.018],[-.8575,-.774,1.109],trim);
 g.add(createVeilToilet(),createOpenToiletDoor());
 // Compact wall remote, separate from the toilet seat.
 const remote=new THREE.Mesh(new RoundedBoxGeometry(.015,.125,.065,3,.007),new THREE.MeshStandardMaterial({color:'#f4f4ef',roughness:.3}));remote.name='Bidet wall remote';remote.position.set(-.425,.12,.45);g.add(remote);
 const light=new THREE.RectAreaLight('#fff2df',2.3,.65,.6);light.position.set(-1.12,1.4,.35);light.lookAt(-.86,-.4,.73);g.add(light);
 return g;
}



export const TOILET_DOOR={hingeX:-1.985,hingeZ:-.315,floor:-.812,width:.94,height:2.032,thickness:.0381,clearance:.0127,openAngle:-Math.PI/2};
export function createOpenToiletDoor(){
 const d=TOILET_DOOR,g=new THREE.Group();g.name='Restored toilet-room six-panel door / open against original wall';g.position.set(d.hingeX,d.floor+d.clearance,d.hingeZ);g.rotation.y=d.openAngle;
 const pixels=new Uint8Array(128*512*4);for(let y=0;y<512;y++)for(let x=0;x<128;x++){const n=Math.sin(x*.30+Math.sin(y*.014)*2)*3+Math.sin(x*.71+y*.003)*1.6,i=(y*128+x)*4;pixels[i]=181+n;pixels[i+1]=141+n;pixels[i+2]=90+n;pixels[i+3]=255;}
 const tex=new THREE.DataTexture(pixels,128,512);tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;
 const wood=new THREE.MeshStandardMaterial({map:tex,roughness:.46}),inset=new THREE.MeshStandardMaterial({map:tex,color:'#d7c09c',roughness:.5}),metal=new THREE.MeshStandardMaterial({color:'#c4c9cb',metalness:.94,roughness:.22});
 function box(name,size,pos,mat=wood,r=.003){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,3,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 function rod(name,a,b,r,mat=metal){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),24),mat);m.name=name;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());g.add(m);return m;}
 box('Toilet door solid wood leaf',[d.width,d.height,d.thickness],[d.width/2,d.height/2,0]);
 const panelW=(d.width-.22)/2;
 for(const side of [-1,1])for(const [bottom,top]of [[.115,.51],[.62,1.36],[1.47,1.93]])for(const column of [0,1]){
  const x=.075+panelW/2+column*(panelW+.07),y=(bottom+top)/2,h=top-bottom,z=side*(d.thickness/2+.001);
  box('Toilet door recessed panel',[panelW,h,.004],[x,y,z],inset,.002);
  for(const sign of [-1,1]){box('Toilet door panel moulding',[panelW+.018,.014,.009],[x,y+sign*(h+.008)/2,z+side*.004]);box('Toilet door panel moulding',[.014,h,.009],[x+sign*(panelW+.008)/2,y,z+side*.004]);}
 }
 for(const side of [-1,1]){
  const x=d.width-.09,y=.98,z=side*(d.thickness/2+.008);
  rod('Toilet door lever rosette',[x,y,z-side*.004],[x,y,z+side*.004],.025);
  rod('Toilet door lever neck',[x,y,z],[x,y,z+side*.032],.009);
  rod('Toilet door brushed lever',[x+.012,y,z+side*.032],[x-.075,y,z+side*.032],.008);
 }
 for(const y of [.22,1.02,1.81])rod('Toilet door hinge',[-.007,y-.035,0],[-.007,y+.035,0],.008);
 g.userData.openDegrees=90;g.userData.againstOriginalWall=true;
 return g;
}
