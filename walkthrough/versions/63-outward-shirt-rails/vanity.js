import {createWallPaint} from './wall-paint.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {createReferenceWood,createReferenceQuartz} from './cabinet-materials.js';
let reflectionDepth=0;
export const VANITY={left:-4.08,right:-2.13,back:-2.12,front:-1.50,floor:-.812,top:.102};
export function createReferenceVanity({reflection=true}={}){
 const v=VANITY,g=new THREE.Group();g.name='Double vanity matched to vanity.png';
 const wood=createReferenceWood(),stone=createReferenceQuartz(),white=new THREE.MeshPhysicalMaterial({color:'#faf9f4',roughness:.16,clearcoat:.4,side:THREE.DoubleSide}),metal=new THREE.MeshStandardMaterial({color:'#8c8b80',metalness:.95,roughness:.22}),paint=createWallPaint();
 metal.userData.bathHardware=true;
 const cx=(v.left+v.right)/2,w=v.right-v.left;
 function box(name,size,pos,mat,r=.004){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,3,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 function rod(name,a,b,r=.004,mat=metal){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),20),mat);m.name=name;m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());g.add(m);return m;}
 function pull(x,y,horizontal){const z=v.front+.051,span=horizontal?.10:.10;rod('Cabinet pull',[x-(horizontal?span/2:0),y-(horizontal?0:span/2),z],[x+(horizontal?span/2:0),y+(horizontal?0:span/2),z]);for(const sign of [-1,1])rod('Pull mount',[x+(horizontal?sign*span/2:0),y+(horizontal?0:sign*span/2),v.front+.025],[x+(horizontal?sign*span/2:0),y+(horizontal?0:sign*span/2),z],.003);}
 // Painted wall is rebuilt only behind the vanity and below the existing upper window.
 box('Vanity painted backing',[w+.06,1.96,.035],[cx,.17,v.back-.015],paint);
 box('Recessed vanity plinth',[w-.08,.075,.51],[cx,v.floor+.0375,-1.82],wood);
 box('Vanity cabinet bottom',[w,.028,.57],[cx,-.73,-1.815],wood);
 for(const side of [-1,1])box('Vanity cabinet side',[.025,.75,.57],[cx+side*(w/2-.0125),-.355,-1.815],wood);
 const centerWidth=.46,sideWidth=(w-centerWidth)/2,doorWidth=sideWidth/2,doorH=.729;
 for(const side of [-1,1])for(const leaf of [-1,1]){const sx=cx+side*(centerWidth/2+sideWidth/2),x=sx+leaf*doorWidth/2;
  box('Flat wood vanity door',[doorWidth-.004,doorH,.024],[x,-.357,v.front+.012],wood);
  pull(sx+leaf*.023,-.095,false);
 }
 for(let row=0;row<4;row++){const height=[.16,.15,.20,.20][row],y=[-.067,-.224,-.402,-.605][row];box('Center drawer '+(row+1),[centerWidth-.006,height,.025],[cx,y,v.front+.014],wood);pull(cx,y,true);}
 function roundRect(x,z,width,depth,r){const s=new THREE.Shape();s.moveTo(x-width/2+r,z-depth/2);s.lineTo(x+width/2-r,z-depth/2);s.quadraticCurveTo(x+width/2,z-depth/2,x+width/2,z-depth/2+r);s.lineTo(x+width/2,z+depth/2-r);s.quadraticCurveTo(x+width/2,z+depth/2,x+width/2-r,z+depth/2);s.lineTo(x-width/2+r,z+depth/2);s.quadraticCurveTo(x-width/2,z+depth/2,x-width/2,z+depth/2-r);s.lineTo(x-width/2,z-depth/2+r);s.quadraticCurveTo(x-width/2,z-depth/2,x-width/2+r,z-depth/2);return s;}
 const centers=[cx-.53,cx+.53],sinkZ=-1.785,top=roundRect(cx,-1.81,w+.035,.65,.006);
 for(const x of centers){const shape=roundRect(x,sinkZ,.43,.285,.065);const hole=new THREE.Path(shape.getPoints(48));top.holes.push(hole);}
 const cg=new THREE.ExtrudeGeometry(top,{depth:.032,bevelEnabled:false});const p=cg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i),height=p.getZ(i);p.setXYZ(i,x,v.top-height,z);}cg.computeVertexNormals();const uv=cg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-v.left)/(w+.035),(p.getZ(i)-v.back)/.65);const counter=new THREE.Mesh(cg,stone);counter.name='Veined stone counter with two real sink openings';counter.receiveShadow=true;g.add(counter);
 box('Stone backsplash',[w+.035,.092,.018],[cx,v.top+.046,v.back+.018],stone);
 for(const sign of [-1,1])box('Stone side splash',[.018,.092,.62],[cx+sign*w/2,v.top+.046,-1.80],stone);
 for(const x of centers){
  const pts=[],ix=[],count=96,rings=18;
  for(let row=0;row<=rings;row++){const t=row/rings,scale=1-.80*t,y=v.top-.007-.14*Math.sin(t*Math.PI/2);for(let j=0;j<=count;j++){const a=j/count*Math.PI*2,sp=n=>Math.sign(n)*Math.pow(Math.abs(n),.5);pts.push(x+.218*scale*sp(Math.cos(a)),y,sinkZ+.146*scale*sp(Math.sin(a)));}}
  for(let row=0;row<rings;row++)for(let j=0;j<count;j++){const a=row*(count+1)+j,b=a+count+1;ix.push(a,a+1,b,a+1,b+1,b);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals();const bowl=new THREE.Mesh(geo,white);bowl.name='White undermount basin';g.add(bowl);
  box('Basin bottom',[.09,.012,.055],[x,v.top-.147,sinkZ],white,.015);
  const drain=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.003,32),metal);drain.position.set(x,v.top-.139,sinkZ);g.add(drain);
  box('Square faucet base',[.05,.008,.05],[x,v.top+.004,-2.025],metal);
  box('Square single-lever faucet body',[.042,.12,.042],[x,v.top+.065,-2.025],metal);
  box('Faucet spout',[.044,.018,.11],[x,v.top+.117,-1.988],metal);
  box('Faucet lever',[.058,.009,.063],[x,v.top+.137,-2.025],metal);
 }
 const mirrorW=w-.10,mirrorH=.81,mirrorY=.665,mirrorZ=v.back+.045;
 function addMirror(name,width,height,position,angle=0,liveReflection=reflection){
  const backing=box(name+' backing',[width,height,.012],position,metal,.002);backing.rotation.y=angle;
  let mirror;
  if(liveReflection){
   mirror=new Reflector(new THREE.PlaneGeometry(width,height),{textureWidth:1024,textureHeight:512,color:0xc4c7ca,multisample:2});
   // Bound mirror-to-mirror reflection passes; deeper bounces reuse the previous texture.
   const render=mirror.onBeforeRender;
   mirror.onBeforeRender=function(renderer,scene,camera,...args){if(this.userData.liveReflectionDisabled||reflectionDepth>=2)return;reflectionDepth++;try{render.call(this,renderer,scene,camera,...args);}finally{reflectionDepth--;}};
  }else mirror=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({color:'#91999d'}));
  mirror.name=name;mirror.position.set(...position);mirror.position.add(new THREE.Vector3(0,0,.009).applyAxisAngle(new THREE.Vector3(0,1,0),angle));mirror.rotation.y=angle;g.add(mirror);return mirror;
 }
 addMirror('Single reflective vanity mirror',mirrorW,mirrorH,[cx,mirrorY,mirrorZ]);
 for(const sign of [-1,1]){
  box('Brushed metal mirror frame',[mirrorW+.06,.033,.035],[cx,mirrorY+sign*(mirrorH+.033)/2,mirrorZ+.01],metal);
  box('Brushed metal mirror frame',[.033,mirrorH,.035],[cx+sign*(mirrorW+.033)/2,mirrorY,mirrorZ+.01],metal);
  const x=sign<0?v.left+.012:v.right-.012;
  box('Vanity painted side wall',[.025,1.96,.65],[x,.17,-1.805],paint);
  addMirror(sign<0?'Left vanity side-wall mirror':'Right vanity side-wall mirror',.55,mirrorH,[x-sign*.022,mirrorY,-1.805],-sign*Math.PI/2,false);
 }
 // Extend the cabinet fronts and side panels upward; keep the plinth at floor level.
 const cabinetRise=v.top-.052,cabinetBase=-.73,cabinetStretch=(.052-cabinetBase+cabinetRise)/(.052-cabinetBase);
 for(const o of g.children){
  if(o.name==='Vanity cabinet side'||o.name==='Flat wood vanity door'||o.name.startsWith('Center drawer ')){
   o.position.y=cabinetBase+(o.position.y-cabinetBase)*cabinetStretch;o.scale.y*=cabinetStretch;
  }else if(o.name==='Cabinet pull'||o.name==='Pull mount')o.position.y=cabinetBase+(o.position.y-cabinetBase)*cabinetStretch;
 }
 // Restore the two entry returns opposite the vanity; leave the center walk-through open.
 for(const [side,x]of [['Left',v.left+.6096/2],['Right',v.right-.6096/2]]){
  box(side+' restored closet-entry wall',[.6096,2.402,.10],[x,.389,-.35],paint);
  box(side+' closet-entry baseboard',[.6096,.075,.018],[x,-.774,-.409],new THREE.MeshStandardMaterial({color:'#e8e8e0',roughness:.9}));
  addMirror(side+' small closet-entry mirror',.40,.75,[x,.63,-.409],Math.PI,false);
  const barY=.12,barZ=-.485,barWidth=.3556;
  for(const sign of [-1,1]){
   rod(side+' entry towel bar wall rosette',[x+sign*barWidth/2,barY,-.402],[x+sign*barWidth/2,barY,-.418],.022);
   rod(side+' entry towel bar standoff',[x+sign*barWidth/2,barY,-.418],[x+sign*barWidth/2,barY,barZ],.006);
  }
  rod(side+' restored small towel bar',[x-barWidth/2-.008,barY,barZ],[x+barWidth/2+.008,barY,barZ],.007);

 }
 const light=new THREE.RectAreaLight('#fff4e4',2.4,1.6,.18);light.position.set(cx,1.13,-1.58);light.lookAt(cx,-.25,-2.1);g.add(light);
 return g;
}
